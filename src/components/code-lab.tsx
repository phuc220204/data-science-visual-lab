'use client';

import { useEffect, useRef, useState } from 'react';
import { type CodeArtifact, type CodeCase, type RuntimeSuccess } from '@/domain/code-lab';
import { runCode } from '@/lib/code-runtime';
import ui from '@/data/m3-ui.vi.json';
import { MonacoCode } from './monaco-code';

export default function CodeLab({ lab, artifact, onChange }: {
  lab: CodeCase; artifact?: CodeArtifact; onChange?: (next: CodeArtifact) => void;
}) {
  const [local, setLocal] = useState(lab.starter);
  const [advanced, setAdvanced] = useState(false);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState<RuntimeSuccess>();
  const active = useRef<AbortController | null>(null);
  const source = artifact?.source ?? (onChange ? lab.starter : local);
  const t = ui.code;
  const result = output?.outputs[0];
  const artifactName = lab.language === 'python' && lab.contract.output === 'file' ? lab.contract.filename : undefined;
  useEffect(() => () => { active.current?.abort(); }, []);

  function update(source: string) {
    active.current?.abort();
    if (onChange) onChange({ kind: 'code', source });
    else setLocal(source);
    setOutput(undefined);
  }
  async function preview() {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setOutput(undefined);
    setStatus(t.loading);
    try {
      const result = await runCode(lab, source, false, controller.signal, () => setStatus(t.running));
      setOutput(result);
      setStatus(t.ran);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : t.error);
    } finally {
      active.current = null;
      setBusy(false);
    }
  }
  function download(text: string, filename: string, type: string) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <section className="workbench" aria-label={lab.title}>
    <h3>{lab.title}</h3><p>{lab.description}</p>
    <p className="lesson-muted">{lab.language === 'sql' ? t.sql : t.python}</p>
    <div className="lesson-actions">
      <button type="button" className="button" onClick={() => setAdvanced(value => !value)}
        aria-expanded={advanced}>{advanced ? t.simple : t.editor}</button>
      <button type="button" className="button" onClick={() => download(source,
        lab.language === 'sql' ? 'solution.sql' : 'solution.py', 'text/plain;charset=utf-8')}>{t.download}</button>
    </div>
    <label className="lesson-field"><span>{t.input}</span>
      <textarea className="workbench-code" maxLength={32000} value={source} rows={10}
        onChange={event => update(event.target.value)} spellCheck={false} />
    </label>
    {advanced && <MonacoCode language={lab.language} source={source} onChange={update} />}
    <details><summary>{t.sample}</summary>
      {lab.fixtures[0].files.map(file => <button type="button" key={file.name} className="button"
        onClick={() => download(file.text, file.name, 'text/plain;charset=utf-8')}>{file.name}</button>)}
      <pre className="workbench-code">{JSON.stringify(lab.language === 'sql' ? lab.fixtures[0].tables : lab.fixtures[0].files, null, 2)}</pre>
    </details>
    <div className="lesson-actions">
      <button type="button" className="button tint" disabled={busy || !source.trim()} onClick={() => { void preview(); }}>{t.run}</button>
      <button type="button" className="button" disabled={!busy} onClick={() => active.current?.abort()}>{t.cancel}</button>
      <button type="button" className="button" onClick={() => { active.current?.abort(); update(lab.starter); }}>{t.reset}</button>
    </div>
    {status && <p role="status" className="callout">{status}</p>}
    {result && <div className="workbench-output" aria-label={t.output}>
      <h4>{t.output}</h4>
      {artifactName && <button type="button" className="button" onClick={() => download(
        JSON.stringify(result.value, null, 2), artifactName, 'application/json;charset=utf-8',
      )}>{t.downloadOutput} {artifactName}</button>}
      {result.columns && Array.isArray(result.value) ?
        <div className="workbench-scroll" role="region" aria-label={t.sqlRows} tabIndex={0}>
          <table className="lesson-data"><caption>{t.sqlRows}</caption>
            <thead><tr>{result.columns.map((column, index) => <th scope="col" key={index}>{column}</th>)}</tr></thead>
            <tbody>{result.value.map((row, index) => Array.isArray(row) && <tr key={index}>
              {row.map((cell, column) => <td key={column}>{cell === null ? 'NULL' :
                typeof cell === 'string' || typeof cell === 'number' ? cell : JSON.stringify(cell)}</td>)}
            </tr>)}</tbody>
          </table>
        </div> : <pre className="workbench-code">{JSON.stringify(result.value, null, 2)}</pre>}
      {output?.stdout && <pre className="workbench-code">{output.stdout}</pre>}
    </div>}
  </section>;
}
