const VERSION = '314.0.8';
const PACKAGES = { standard: [], numpy: ['numpy'], pandas: ['pandas'], sklearn: ['scikit-learn'], scipy: ['scipy'], statsmodels: ['statsmodels', 'scikit-learn'] };
const identifier = /^[a-z][a-z0-9_]*$/;
const types = new Set(['INTEGER', 'REAL', 'TEXT']);
const scalar = value => value === null || ['number', 'string', 'boolean'].includes(typeof value);

function validFixture(lab, fixture) {
  if (!fixture || typeof fixture.id !== 'string' || !Array.isArray(fixture.files) || !Array.isArray(fixture.tables)) return false;
  if (lab.language === 'python') return fixture.tables.length === 0 && fixture.files.length <= 8 &&
    fixture.files.every(file => typeof file?.name === 'string' && /^[a-z0-9_-]+\.(json|csv|txt)$/.test(file.name) && typeof file.text === 'string' && file.text.length <= 64000);
  return fixture.files.length === 0 && fixture.tables.length > 0 && fixture.tables.length <= 6 &&
    fixture.tables.every(table => typeof table?.name === 'string' && identifier.test(table.name) && Array.isArray(table.columns) &&
      table.columns.length > 0 && table.columns.length <= 16 &&
      table.columns.every(column => typeof column?.name === 'string' && identifier.test(column.name) && types.has(column.type)) &&
      Array.isArray(table.rows) && table.rows.length <= 200 && table.rows.every(row =>
        Array.isArray(row) && row.length === table.columns.length && row.every(scalar)));
}

self.onmessage = async function run({ data }) {
  self.onmessage = null;
  const { assets, request } = data ?? {};
  if (typeof assets !== 'string' || !request || typeof request !== 'object') return;
  const { id, source, lab, all } = request;
  if (!lab?.contract || typeof lab.contract !== 'object') return;
  if (typeof id !== 'string' || !/^[a-z0-9.-]+$/i.test(id) || typeof source !== 'string' || !source.trim() || source.length > 32000 ||
      typeof all !== 'boolean' || lab?.kind !== 'code' || !Array.isArray(lab.fixtures) ||
      lab.fixtures.length < 2 || lab.fixtures.length > 4 || !['python', 'sql'].includes(lab.language) ||
      (lab.language === 'python' && !Object.hasOwn(PACKAGES, lab.packages)) ||
      !lab.fixtures.every(fixture => validFixture(lab, fixture))) return;
  let stdout = '';
  const append = chunk => { stdout = (stdout + chunk + '\n').slice(0, 64000); };
  const send = self.postMessage.bind(self);
  let scope;

  try {
    const indexURL = new URL(VERSION + '/', assets).href;
    const { loadPyodide } = await import(indexURL + 'pyodide.mjs');
    const py = await loadPyodide({ indexURL, packageBaseUrl: indexURL, stdout: append, stderr: append });
    const packages = lab.language === 'python' ? PACKAGES[lab.packages] : [];
    if (packages.length) await py.loadPackage(packages);
    stdout = '';
    const harness = await fetch(new URL('harness.py', assets), { credentials: 'omit' });
    if (!harness.ok) throw new Error('Thiếu bộ kiểm tra bài tập.');
    const script = await harness.text();
    scope = py.runPython('dict()');
    scope.set('payload', JSON.stringify({ source, lab, all }));
    send({ id, status: 'ready' });
    const raw = py.runPython(script, { globals: scope, filename: 'ds100_harness.py' });
    if (typeof raw !== 'string' || raw.length > 256000) throw new Error('Kết quả vượt giới hạn.');
    send({ id, status: 'success', outputs: JSON.parse(raw), stdout });
  } catch (error) {
    send({ id, status: 'error', message: String(error).slice(0, 16000) });
  } finally {
    scope?.destroy();
  }
};
