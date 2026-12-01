'use client';

import { useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Scatter, ScatterChart, XAxis, YAxis } from 'recharts';
import { reportSlices, scoreAt, thresholdCandidates, type ThresholdArtifact, type ThresholdCase } from '@/domain/threshold-lab';
import ui from '@/data/game-ui.vi.json';

type ChartKind = 'cost' | 'pr' | 'roc';
const decimal = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 4 });
const format = (value: number | null) => value === null ? ui.threshold.undefined : decimal.format(value);

type Metrics = ReturnType<typeof scoreAt>;
const ratios = ['precision', 'recall', 'specificity', 'f1', 'expectedCost'] as const;

function MetricsTable({ caption, metrics }: { caption: string; metrics: Metrics }) {
  return <table className="lesson-data">
    <caption>{caption}</caption>
    <thead><tr><th scope="col">TP</th><th scope="col">FP</th><th scope="col">FN</th><th scope="col">TN</th></tr></thead>
    <tbody><tr><td>{metrics.tp}</td><td>{metrics.fp}</td><td>{metrics.fn}</td><td>{metrics.tn}</td></tr></tbody>
  </table>;
}
function ThresholdChart({ kind, records }: { kind: ChartKind; records: Metrics[] }) {
  if (kind === 'cost') return <ResponsiveContainer width="100%" height={205}>
    <LineChart data={records} margin={{ top: 10, right: 18, left: 0, bottom: 10 }}>
      <CartesianGrid strokeDasharray="3 5" /><XAxis type="number" dataKey="threshold" domain={[0, 1]} />
      <YAxis width={34} /><Line type="linear" dataKey="cost" stroke="#0f766e" isAnimationActive={false} />
    </LineChart>
  </ResponsiveContainer>;
  const points = records.map(row => ({
    x: kind === 'pr' ? row.recall : row.fpr, y: kind === 'pr' ? row.precision : row.recall,
  })).filter(row => row.x !== null && row.y !== null);
  return <ResponsiveContainer width="100%" height={205}>
    <ScatterChart margin={{ top: 10, right: 18, left: 0, bottom: 10 }}>
      <CartesianGrid strokeDasharray="3 5" /><XAxis type="number" dataKey="x" domain={[0, 1]} />
      <YAxis type="number" dataKey="y" domain={[0, 1]} width={34} />
      <Scatter data={points} fill="#0f766e" isAnimationActive={false} />
    </ScatterChart>
  </ResponsiveContainer>;
}

export default function ThresholdLab({ lab, artifact, onChange }: {
  lab: ThresholdCase; artifact?: ThresholdArtifact; onChange?: (artifact: ThresholdArtifact) => void;
}) {
  const initial: ThresholdArtifact = { kind: 'threshold', value: lab.initial, locked: false };
  const [local, setLocal] = useState(initial);
  const [chart, setChart] = useState<ChartKind>('cost');
  const [slice, setSlice] = useState<'segment' | 'period'>('segment');
  const value = artifact ?? (onChange ? initial : local);
  const records = thresholdCandidates(lab);
  const partition = value.locked ? 'test' : 'validation';
  const validation = scoreAt(lab.validation, value.value, lab.costs);
  const report = scoreAt(lab[partition], value.value, lab.costs);
  const slices = reportSlices(lab, value.value, partition, slice);
  const t = ui.threshold;

  function save(next: ThresholdArtifact) {
    if (onChange) onChange(next);
    else setLocal(next);
  }

  return <section className="workbench" aria-label={lab.title}>
    <h3>{lab.title}</h3><p>{lab.description}</p>
    <p className="lesson-muted">{t.rule} · {t.costs} FP={lab.costs.fp}, FN={lab.costs.fn} · {t.quota} {lab.capacity}</p>
    <label className="lesson-field"><span>{t.slider} {format(value.value)}</span>
      <input type="range" min={0} max={1} step={0.01} value={value.value} disabled={value.locked}
        onChange={event => save({ ...value, value: event.target.valueAsNumber })} />
    </label>
    <label className="lesson-field"><span>{t.candidates}</span>
      <select value={records.some(item => item.threshold === value.value) ? String(value.value) : ''}
        disabled={value.locked} onChange={event => {
          if (event.target.value !== '') save({ ...value, value: Number(event.target.value) });
        }}>
        <option value="">{t.manual}</option>
        {records.map(item => <option key={item.threshold} value={item.threshold}>{format(item.threshold)}</option>)}
      </select></label>
    <div className="lesson-actions">
      <button type="button" className="button tint" disabled={value.locked}
        onClick={() => save({ ...value, locked: true })}>{t.lock}</button>
      <button type="button" className="button ghost" onClick={() => save(initial)}>{ui.reset}</button>
    </div>
    <div role="status" className={`callout ${validation.capacity > lab.capacity ? 'rose' : 'green'}`}>
      {value.locked ? t.locked : t.validation} · {t.alerts} {validation.capacity}/{lab.capacity} · {t.totalCost} {validation.cost}
    </div>
    <details><summary>{value.locked ? t.test : t.validation} · {t.raw}</summary>
      <div className="workbench-scroll" tabIndex={0} role="region" aria-label={t.raw}>
        <table className="lesson-data workbench-table">
          <thead><tr><th scope="col">{t.id}</th><th scope="col">Score</th><th scope="col">{t.actual}</th>
            <th scope="col">{t.predicted}</th><th scope="col">{t.segment}</th><th scope="col">{t.period}</th></tr></thead>
          <tbody>{lab[partition].map(row => <tr key={row.id}><th scope="row">{row.id}</th>
            <td>{format(row.score)}</td><td>{row.actual}</td><td>{Number(row.score >= value.value)}</td>
            <td>{row.segment}</td><td>{row.period}</td></tr>)}</tbody>
        </table>
      </div>
    </details>
    <MetricsTable caption={value.locked ? t.testMatrix : t.validationMatrix} metrics={report} />
    <div className="lesson-highlight">
      {ratios.map(key => <div key={key}><span>{t[key]}</span><strong>{format(report[key])}</strong></div>)}
    </div>
    <label className="lesson-field"><span>{t.chart}</span>
      <select value={chart} onChange={event => {
        const kind = event.target.value;
        if (kind === 'cost' || kind === 'pr' || kind === 'roc') setChart(kind);
      }}><option value="cost">{t.costChart}</option><option value="pr">{t.prChart}</option><option value="roc">{t.rocChart}</option></select>
    </label>
    <div className="pipeline-controls" aria-hidden="true"><ThresholdChart kind={chart} records={records} /></div>
    <div className="workbench-scroll" tabIndex={0} role="region" aria-label={t.costTable}>
      <table className="lesson-data workbench-table"><caption>{t.costTable}</caption>
        <thead><tr>{[t.threshold, 'TP', 'FP', 'FN', 'TN', t.precision, t.recall, t.fpr, t.alerts, t.totalCost].map(label =>
          <th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{records.map(record => <tr key={record.threshold}><th scope="row">{format(record.threshold)}</th>
          <td>{record.tp}</td><td>{record.fp}</td><td>{record.fn}</td><td>{record.tn}</td>
          <td>{format(record.precision)}</td><td>{format(record.recall)}</td><td>{format(record.fpr)}</td>
          <td>{record.capacity}</td><td>{record.cost}</td></tr>)}</tbody>
      </table>
    </div>
    <label className="lesson-field"><span>{t.stability}</span><select value={slice}
      onChange={event => setSlice(event.target.value === 'period' ? 'period' : 'segment')}>
      <option value="segment">{t.segment}</option><option value="period">{t.period}</option>
    </select></label>
    <table className="lesson-data"><caption>{value.locked ? t.test : t.validation} · {t.stability}</caption>
      <thead><tr>{[t.group, ui.rows, t.recall, t.precision, t.totalCost].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>{slices.map(row => <tr key={row.label}><th scope="row">{row.label}</th><td>{row.count}</td>
        <td>{format(row.recall)}</td><td>{format(row.precision)}</td><td>{row.cost}</td></tr>)}</tbody>
    </table>
  </section>;
}
