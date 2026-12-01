import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { loadPyodide, version } from 'pyodide';

const [mode, directory] = process.argv.slice(2);
if (!['train', 'restore'].includes(mode) || !directory) {
  throw new Error('Usage: node labs/local/workflow-basics/artifact.mjs train|restore ARTIFACT_DIRECTORY');
}

const output = resolve(directory);
if (mode === 'train') await mkdir(output);
const indexURL = resolve(import.meta.dirname, '../../../public/runtime-assets', version);
const py = await loadPyodide({ indexURL, packageBaseUrl: indexURL });
await py.loadPackage('scikit-learn');
py.FS.mkdir('/artifact');
py.FS.mount(py.FS.filesystems.NODEFS, { root: output }, '/artifact');
const scope = py.runPython('dict()');
scope.set('mode', mode);
try {
  py.runPython(await readFile(new URL('./artifact.py', import.meta.url), 'utf8'),
    { globals: scope, filename: 'artifact.py' });
} finally {
  scope.destroy();
  py.FS.unmount('/artifact');
}
