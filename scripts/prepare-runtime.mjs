import { createHash } from 'node:crypto';
import { copyFile, cp, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const base = resolve(import.meta.dirname, '..');
const modulePath = join(base, 'node_modules', 'pyodide');
const { version } = JSON.parse(await readFile(join(modulePath, 'package.json'), 'utf8'));
const assets = join(base, 'public', 'runtime-assets', version);
const files = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'];
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

await mkdir(assets, { recursive: true });
const monaco = join(base, 'public', 'runtime-assets', 'monaco');
await cp(join(base, 'node_modules', 'monaco-editor', 'min', 'vs'), join(monaco, 'vs'), { recursive: true });
await copyFile(join(base, 'node_modules', 'monaco-editor', 'LICENSE'), join(monaco, 'LICENSE'));
await Promise.all(files.map(file => copyFile(join(modulePath, file), join(assets, file))));
const lock = JSON.parse(await readFile(join(modulePath, 'pyodide-lock.json'), 'utf8'));
const packages = new Set();
function include(name) {
  if (packages.has(name)) return;
  const entry = lock.packages[name];
  if (!entry || !/^[a-zA-Z0-9._-]+\.whl$/.test(entry.file_name) || !/^[a-f0-9]{64}$/.test(entry.sha256)) {
    throw new Error(`Invalid pinned wheel: ${name}`);
  }
  packages.add(name);
  entry.depends.forEach(include);
}
['numpy', 'pandas', 'scipy', 'scikit-learn', 'statsmodels'].forEach(include);
await Promise.all([...packages].map(async name => {
  const entry = lock.packages[name];
  const dest = join(assets, entry.file_name);
  const cached = await readFile(dest).catch(() => null);
  if (cached && digest(cached) === entry.sha256) return;
  const response = await fetch(`https://cdn.jsdelivr.net/pyodide/v${version}/full/${entry.file_name}`, {
    signal: AbortSignal.timeout(45000),
  });
  if (!response.ok) throw new Error(`Failed to obtain ${name}: ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (digest(bytes) !== entry.sha256) throw new Error(`Integrity check failed: ${name}`);
  const pending = `${dest}.${process.pid}.tmp`;
  await writeFile(pending, bytes);
  await rename(pending, dest);
}));
console.log(`[runtime] Prepared Pyodide ${version}, SQLite and ${packages.size} pinned wheels.`);
