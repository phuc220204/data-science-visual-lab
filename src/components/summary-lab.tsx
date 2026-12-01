'use client';

import { useReducer, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { applySummary, frequencies, initialSummary, ordinalMiddle, reduceSummary, summaryStatistics } from '@/domain/summary-statistics';
import type { SummaryLessonBundle } from '@/domain/lesson-content';
import type { SliderControl } from '@/domain/curriculum/types';
import copy from '@/data/lesson-ui.vi.json';

const { explore: ui, metrics } = copy;
const format = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 3 });
const print = (value: number | null) => value === null ? ui.undefined : format.format(value);

function DotPlot({ before, after, min, max }: { before: number[]; after: number[]; min: number; max: number }) {
  const rows = [frequencies(before), frequencies(after)];
  const maxCount = Math.max(...rows.flatMap(row => row.map(entry => entry.count)));
  const x = (v: number) => 72 + 389 * (v - min) / (max - min);
  const ticks = Array.from({ length: 5 }, (_, i) => min + i * (max - min) / 4);
  return (
    <svg className="lesson-dotplot" viewBox="0 0 500 172" role="img"
      aria-label={`${ui.distribution}. ${ui.before}: ${before.join(', ')}. ${ui.after}: ${after.join(', ')}.`}>
      {ticks.map(tick => <g key={tick}>
        <line x1={x(tick)} x2={x(tick)} y1="16" y2="139" stroke="#dce8e3" />
        <text x={x(tick)} y="156" textAnchor="middle">{print(tick)}</text>
      </g>)}
      {rows.map((row, rowIndex) => {
        const y = rowIndex === 0 ? 67 : 129;
        return <g key={y}>
          <text x="10" y={y + 3}>{rowIndex === 0 ? ui.before : ui.after}</text>
          <line x1="66" x2="470" y1={y + 5} y2={y + 5} stroke="#a6beb5" />
          {row.map(({ value, count }) => Array.from({ length: Math.min(count, 18) }, (_, i) => (
            <circle key={`${value}:${i}`} cx={x(value)} cy={y - 6 - i * Math.min(11, 36 / maxCount)}
              r={maxCount < 6 ? 4.3 : 2.6} fill={rowIndex === 0 ? '#4d746a' : '#067369'} />
          )))}
        </g>;
      })}
    </svg>
  );
}

const numericMetrics = ['n', 'mean', 'median', 'modes', 'range', 'variance', 'sd', 'q1', 'q3', 'iqr', 'skew', 'kurtosis'] as const;
type Stats = NonNullable<ReturnType<typeof summaryStatistics>>;
const metricValue = (stats: Stats, key: typeof numericMetrics[number]) => key === 'modes'
  ? stats.modes.map(print).join(', ') || ui.noMode : print(stats[key]);

function ToolOutput({ bundle, values }: { bundle: SummaryLessonBundle; values: number[] }) {
  const [tool, setTool] = useState(bundle.guide.toolExamples[0].metric);
  const example = bundle.guide.toolExamples.find(item => item.metric === tool) ?? bundle.guide.toolExamples[0];
  const sample = summaryStatistics(values, 1);
  const population = summaryStatistics(values, 0);
  if (!sample || !population) return null;
  const outputs = { median: sample.median, mean: sample.mean, sample_sd: sample.sd, population_variance: population.variance, q3: sample.q3 };
  const nominal = frequencies(bundle.guide.nominalValues).sort((a, b) => b.count - a.count);
  return <section className="lesson-tool-preview">
    <label className="lesson-field"><span>{ui.tool}</span>
      <select value={example.metric} onChange={event => {
        const selected = bundle.guide.toolExamples.find(item => item.metric === event.target.value);
        if (selected) setTool(selected.metric);
      }}>
        {bundle.guide.toolExamples.map(item => <option key={item.metric} value={item.metric}>{item.label}</option>)}
      </select>
    </label>
    <p>{example.explanation}</p>
    <div aria-live="polite">
      {example.metric === 'describe' ? <table className="lesson-data">
        <caption>{ui.table}</caption>
        <thead><tr><th scope="col">{ui.metric}</th><th scope="col">{bundle.guide.numeric}</th><th scope="col">{bundle.guide.nominal}</th></tr></thead>
        <tbody>
          <tr><th scope="row">count</th><td>{sample.n}</td><td>{bundle.guide.nominalValues.length}</td></tr>
          <tr><th scope="row">mean</th><td>{print(sample.mean)}</td><td>—</td></tr>
          <tr><th scope="row">std</th><td>{print(sample.sd)}</td><td>—</td></tr>
          <tr><th scope="row">min</th><td>{print(sample.min)}</td><td>—</td></tr>
          <tr><th scope="row">25%</th><td>{print(sample.q1)}</td><td>—</td></tr>
          <tr><th scope="row">50%</th><td>{print(sample.median)}</td><td>—</td></tr>
          <tr><th scope="row">75%</th><td>{print(sample.q3)}</td><td>—</td></tr>
          <tr><th scope="row">max</th><td>{print(sample.max)}</td><td>—</td></tr>
          <tr><th scope="row">unique</th><td>—</td><td>{nominal.length}</td></tr>
          <tr><th scope="row">top</th><td>—</td><td>{nominal[0].value}</td></tr>
          <tr><th scope="row">freq</th><td>—</td><td>{nominal[0].count}</td></tr>
        </tbody>
      </table> : <output className="lesson-output">{ui.toolOutput} <strong>{print(outputs[example.metric])}</strong></output>}
    </div>
    <details><summary>{ui.toolHelp}</summary>{bundle.guide.toolNotes.map(note => <p key={note}>{note}</p>)}</details>
  </section>;
}

export function SummaryLab({ bundle }: { bundle: SummaryLessonBundle }) {
  const { lesson } = bundle;
  const control = lesson.game.type === 'PARAMETER_SIMULATOR' ? lesson.game.controls[0] : null;
  return control ? <SummaryControls key={lesson.id} bundle={bundle} control={control} /> : null;
}

function SummaryControls({ bundle, control }: { bundle: SummaryLessonBundle; control: SliderControl }) {
  const { dataset, guide } = bundle;
  const [mode, setMode] = useState<'numeric' | 'nominal' | 'ordinal'>('numeric');
  const [state, dispatch] = useReducer(
    (current: ReturnType<typeof initialSummary>, action: Parameters<typeof reduceSummary>[1]) => reduceSummary(current, action, control),
    control, initialSummary,
  );
  const series = applySummary(dataset.values, state);
  const before = summaryStatistics(dataset.values, state.ddof);
  const after = summaryStatistics(series, state.ddof);
  const categorical = mode === 'ordinal' ? guide.ordinalValues : guide.nominalValues;
  const counts = frequencies(categorical);
  const maxFrequency = Math.max(...counts.map(item => item.count));
  if (!before || !after) return null;
  return (
    <section className="card lesson-sim" aria-labelledby="sim-title">
      <div className="lesson-card-header">
        <div><h2 id="sim-title">{ui.title}</h2><p>{dataset.label}</p></div>
        <button type="button" className="button small" onClick={() => { dispatch({ type: 'reset' }); setMode('numeric'); }}>
          <RotateCcw size={15} aria-hidden="true" />{ui.reset}
        </button>
      </div>
      <label className="lesson-field"><span>{ui.mode}</span>
        <select value={mode} onChange={event => {
          const value = event.target.value;
          if (value === 'numeric' || value === 'nominal' || value === 'ordinal') setMode(value);
        }}><option value="numeric">{guide.numeric}</option><option value="nominal">{guide.nominal}</option><option value="ordinal">{guide.ordinal}</option></select>
      </label>
      {mode === 'numeric' ? <>
        <div className="lesson-controls">
          <label className="lesson-field"><span>{ui.operation}</span><select value={state.operation}
            onChange={event => dispatch({ type: 'operation', operation: event.target.value === 'append' ? 'append' : 'replace' })}>
            <option value="replace">{ui.replace}</option><option value="append">{ui.append}</option>
          </select></label>
          <label className="lesson-field"><span>{ui.ddof}</span><select value={state.ddof}
            onChange={event => dispatch({ type: 'ddof', ddof: event.target.value === '1' ? 1 : 0 })}>
            <option value="1">{ui.sample}</option><option value="0">{ui.population}</option>
          </select></label>
        </div>
        <div className="lesson-range">
          <label htmlFor="lesson-value">{control.label}</label><output htmlFor="lesson-value">{state.value} {dataset.unit}</output>
          <input id="lesson-value" type="range" min={control.min} max={control.max} step={control.step} value={state.value}
            onChange={event => dispatch({ type: 'value', value: event.target.valueAsNumber })} />
        </div>
        <figure className="lesson-figure">
          <figcaption>{ui.distribution} · {dataset.unit}</figcaption>
          <DotPlot before={dataset.values} after={series}
            min={Math.min(control.min, before.min)} max={Math.max(control.max, before.max)} />
        </figure>
        <div className="lesson-highlight" aria-live="polite">
          {(['mean', 'median', 'sd'] as const).map(key => <div key={key}>
            <span>{metrics[key]}</span><strong>{print(before[key])} → {print(after[key])}</strong>
          </div>)}
        </div>
        <table className="lesson-data">
          <caption>{ui.table} · {dataset.grain}</caption>
          <thead><tr><th scope="col">{ui.metric}</th><th scope="col">{ui.before}</th><th scope="col">{ui.after}</th></tr></thead>
          <tbody>
            <tr><th scope="row">{ui.values}</th><td>{dataset.values.join(', ')}</td><td>{series.join(', ')}</td></tr>
            {numericMetrics.map(key => <tr key={key}><th scope="row">{metrics[key]}</th>
              <td>{metricValue(before, key)}</td><td>{metricValue(after, key)}</td></tr>)}
          </tbody>
        </table>
        <p className="lesson-muted">{ui.units}</p>
        <ToolOutput bundle={bundle} values={series} />
      </> : <div className="lesson-category">
        <table className="lesson-data">
          <caption>{ui.frequency} · {mode === 'ordinal' ? guide.ordinal : guide.nominal}</caption>
          <thead><tr><th scope="col">{ui.value}</th><th scope="col">{ui.count}</th></tr></thead>
          <tbody>{counts.map(({ value, count }) => <tr key={value}><th scope="row">{value}</th>
            <td><meter value={count} max={categorical.length} aria-label={`${value}: ${count}`} /> {count}</td></tr>)}</tbody>
        </table>
        <p><strong>{metrics.modes}</strong> {counts.filter(item => item.count === maxFrequency).map(item => item.value).join(', ')}</p>
        {mode === 'ordinal' && <p><strong>{ui.ordinal}</strong> {ordinalMiddle(categorical, guide.ordinalLevels).join(' – ')}</p>}
      </div>}
    </section>
  );
}
