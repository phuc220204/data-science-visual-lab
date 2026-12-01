'use client';

import { useState } from 'react';
import type { SequenceArtifact, SequenceCase, SequenceOutput } from '@/domain/lab-exercise';
import { runSequence } from '@/domain/lab-exercise';
import ui from '@/data/game-ui.vi.json';

const format = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 5 });

function ValueView({ output, title }: { output: SequenceOutput; title: string }) {
  const [slice, setSlice] = useState(0);
  if (output.kind === 'table') {
    const { rows, columns, lineage } = output.value;
    return <div>
      <p className="lesson-muted">{ui.rows} {rows.length}</p>
      <div className="workbench-scroll" tabIndex={0} role="region" aria-label={title}>
        <table className="lesson-data workbench-table">
          <caption>{title}</caption>
          <thead><tr>{columns.map(column => <th scope="col" key={column}>{column}</th>)}
            <th scope="col">{ui.lineage}</th></tr></thead>
          <tbody>{rows.map((row, index) => <tr key={index}>
            {row.map((value, column) => <td key={column}>{value === null ? ui.missing : value}</td>)}
            <td>{lineage[index].length ? <details><summary>{lineage[index].length}</summary>{lineage[index].join(' · ')}</details> : '—'}</td>
          </tr>)}</tbody>
        </table>
        {!rows.length && <p>{ui.empty}</p>}
      </div>
    </div>;
  }

  const { shape, dtype, cells } = output.value;
  const columns = shape.at(-1) ?? 1;
  const rows = shape.length >= 2 ? shape[shape.length - 2] : 1;
  const selected = Math.min(slice, Math.max(0, (shape[0] ?? 1) - 1));
  const start = shape.length === 3 ? selected * rows * columns : 0;
  const shown = cells.slice(start, start + rows * columns);
  const cellText = (value: number | null) => value === null ? ui.missing :
    dtype === 'bool' ? value ? 'True' : 'False' : format.format(value);
  return <div>
    <p className="lesson-muted">{ui.shape} ({shape.join(', ')}) · {ui.rank} {shape.length} · {ui.size} {cells.length} · {ui.dtype} {dtype}</p>
    {shape.length === 3 && <label className="lesson-field"><span>{ui.slice}</span>
      <select value={selected} onChange={event => setSlice(Number(event.target.value))}>
        {Array.from({ length: shape[0] }, (_, index) => <option key={index} value={index}>{index}</option>)}
      </select>
    </label>}
    <div className="workbench-scroll" tabIndex={0} role="region" aria-label={title}>
      <table className="lesson-data workbench-table"><caption>{title}</caption>
        <tbody>{Array.from({ length: rows }, (_, row) => shown.slice(row * columns, (row + 1) * columns))
          .filter(values => values.length > 0)
          .map((values, row) => <tr key={row}>{values.map((value, col) => <td key={col}>{cellText(value)}</td>)}</tr>)}</tbody>
      </table>
      {!shown.length && <p>{ui.empty}</p>}
    </div>
  </div>;
}

export function SequenceLab({ lab, artifact, onChange }: {
  lab: SequenceCase; artifact?: SequenceArtifact; onChange?: (artifact: SequenceArtifact) => void;
}) {
  const [history, setHistory] = useState<string[]>([]);
  const [selected, setSelected] = useState(lab.steps[0].id);
  const [error, setError] = useState<string>();
  const steps = artifact?.kind === 'sequence' ? artifact.steps : onChange ? [] : history;
  const selectedStep = lab.steps.find(step => step.id === selected);
  const initial = runSequence(lab, []);
  let output = initial;
  try { output = runSequence(lab, steps); } catch { /* A stale local draft displays the input until reset. */ }

  function setSteps(next: string[]) {
    try {
      runSequence(lab, next);
      if (onChange) onChange({ kind: 'sequence', steps: next });
      else setHistory(next);
      setError(undefined);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : ui.invalid);
    }
  }

  return <section className="workbench" aria-label={lab.title}>
    <h3>{lab.title}</h3>
    <p>{lab.description}</p>
    <div className="workbench-results">
      <ValueView output={initial} title={ui.before} />
      <ValueView output={output} title={ui.after} />
    </div>
    <label className="lesson-field"><span>{ui.action}</span>
      <select value={selected} onChange={event => { setSelected(event.target.value); setError(undefined); }}>
        {lab.steps.map(step => <option key={step.id} value={step.id}>{step.label}</option>)}
      </select>
    </label>
    {selectedStep && <div className="workbench-code">
      <p className="lesson-muted">{ui.simulated}</p><code>{selectedStep.code}</code><p>{selectedStep.detail}</p>
    </div>}
    <div className="lesson-actions">
      <button className="button tint" type="button" disabled={steps.length >= 16 || !selectedStep}
        onClick={() => setSteps([...steps, selected])}>{ui.run}</button>
      <button className="button" type="button" disabled={!steps.length} onClick={() => setSteps(steps.slice(0, -1))}>{ui.undo}</button>
      <button className="button ghost" type="button" disabled={!steps.length && !error} onClick={() => setSteps([])}>{ui.reset}</button>
    </div>
    {steps.length > 0 && <details className="workbench-history"><summary>{ui.history} ({steps.length})</summary>
      <ol>{steps.map((id, i) => <li key={i}>{lab.steps.find(step => step.id === id)?.label ?? id}</li>)}</ol>
    </details>}
    {steps.length >= 16 && <p>{ui.limit}</p>}
    {error && <p className="callout rose" role="alert">{error}</p>}
  </section>;
}
