'use client';

import { useId, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, Line, LineChart, Pie, PieChart, ReferenceLine, ResponsiveContainer,
  Scatter, ScatterChart, Tooltip, XAxis, YAxis,
} from 'recharts';
import { analyzeDecision, type DecisionArtifact, type DecisionCase, type StudyChart } from '@/domain/decision-lab';
import copy from '@/data/m3-ui.vi.json';
import retail from '@/data/retail-study.json';

const t = copy.decision;
const decimal = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 4 });
const display = (value: string | number | null) =>
  value === null ? t.undefined : typeof value === 'number' ? decimal.format(value) : value;
const teal = '#0f766e';
const colors = ['#0f766e', '#c2410c', '#0369a1', '#8e4490', '#476412', '#933c24', '#486180'];
const heat = (value: string | number | null) => typeof value === 'number' ? `hsl(168 47% ${98 - value * 25}%)` : undefined;

function AccessibleChart({ value }: { value: StudyChart }) {
  const { kind, title, x, y, points, identityLine } = value;
  const domain = identityLine ? [0, 1] as const : undefined;
  return <figure className="study-figure">
    <figcaption><strong>{title}</strong><span>{x} · {y}</span></figcaption>
    {points.length ? <div aria-hidden="true">
      <ResponsiveContainer width="100%" height={210}>
        {kind === 'scatter' ? <ScatterChart>
          <CartesianGrid strokeDasharray="3 5" /><XAxis dataKey="x" type="number" name={x} domain={domain} />
          <YAxis dataKey="y" type="number" width={42} name={y} domain={domain} /><Tooltip />
          {identityLine && <ReferenceLine segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]} stroke="#607770" strokeDasharray="4 4" />}
          <Scatter data={points} fill={teal} isAnimationActive={false} />
        </ScatterChart> : kind === 'pie' ? <PieChart>
          <Pie data={points.map((point, index) => ({ ...point, fill: colors[index % colors.length] }))}
            dataKey="y" nameKey="label" innerRadius={36} outerRadius={77} isAnimationActive={false} /><Tooltip />
        </PieChart> : kind === 'line' ? <LineChart data={points}>
          <CartesianGrid strokeDasharray="3 5" /><XAxis dataKey="label" /><YAxis width={42} /><Tooltip />
          <Line dataKey="y" stroke={teal} strokeWidth={2} isAnimationActive={false} />
        </LineChart> : <BarChart data={points}>
          <CartesianGrid strokeDasharray="3 5" /><XAxis dataKey="label" /><YAxis width={42} /><Tooltip />
          <Bar dataKey="y" fill={teal} isAnimationActive={false} />
        </BarChart>}
      </ResponsiveContainer>
    </div> : <p>{t.empty}</p>}
    <details><summary>{t.data}</summary>
      <div className="workbench-scroll" role="region" aria-label={title} tabIndex={0}>
        <table className="lesson-data"><caption>{title}</caption>
          <thead><tr><th scope="col">{x}</th><th scope="col">{y}</th></tr></thead>
          <tbody>{points.map((point, index) => <tr key={index}>
            <td>{kind === 'scatter' ? display(point.x) : point.label}</td><td>{display(point.y)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </details>
  </figure>;
}

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, value =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[value] ?? value));
function exportChart(chart: StudyChart) {
  const { points, kind } = chart;
  if (points.length === 0) return '';
  const bound = chart.identityLine ? 1 : Math.max(...points.map(point => point.y), 1);
  const lowest = Math.min(...points.map(point => point.y), 0);
  const xMin = chart.identityLine ? 0 : Math.min(...points.map(point => point.x));
  const xMax = chart.identityLine ? 1 : Math.max(...points.map(point => point.x));
  const px = (value: number) => 31 + 300 * (value - xMin) / (xMax - xMin || 1);
  const py = (value: number) => 141 - 122 * (value - lowest) / (bound - lowest || 1);
  let marks: string;
  if (kind === 'line') marks = `<polyline fill="none" stroke="${teal}" stroke-width="2" points="${points.map(p => `${px(p.x)},${py(p.y)}`).join(' ')}"/>`;
  else if (kind === 'scatter') marks = points.map(p => `<circle cx="${px(p.x)}" cy="${py(p.y)}" r="3" fill="${teal}"/>`).join('');
  else if (kind === 'pie') {
    const sum = points.reduce((total, p) => total + p.y, 0);
    let offset = 0;
    marks = points.map((p, i) => {
      const length = sum ? p.y / sum * 100 : 0;
      const mark = `<circle cx="180" cy="80" r="53" pathLength="100" fill="none" stroke="${colors[i % colors.length]}"
        stroke-width="25" stroke-dasharray="${length} ${100 - length}" stroke-dashoffset="${-offset}"/>`;
      offset += length;
      return mark;
    }).join('');
  } else {
    const width = 300 / points.length;
    marks = points.map((p, i) => `<rect x="${31 + i * width}" y="${py(p.y)}" width="${Math.max(1, width - 4)}"
      height="${Math.max(0, py(0) - py(p.y))}" fill="${teal}"/>`).join('');
  }
  return `<figure><figcaption>${escapeHtml(chart.title)} · ${escapeHtml(chart.x)} / ${escapeHtml(chart.y)}</figcaption>
    <svg viewBox="0 0 360 160" width="360" role="img" aria-label="${escapeHtml(chart.title)}">${chart.identityLine ? '<line x1="31" x2="331" y1="141" y2="19" stroke="#607770" stroke-dasharray="4 4"/>' : ''}${marks}</svg>
    <table><tbody>${points.map(p => `<tr><th scope="row">${escapeHtml(kind === 'scatter' ? display(p.x) : p.label)}</th><td>${display(p.y)}</td></tr>`).join('')}</tbody></table></figure>`;
}

export default function DecisionLab({ lab, artifact, onChange }: {
  lab: DecisionCase; artifact?: DecisionArtifact; onChange?: (next: DecisionArtifact) => void;
}) {
  const prefix = useId();
  const empty: DecisionArtifact = { kind: 'decision', choices: {} };
  const [local, setLocal] = useState<DecisionArtifact>(empty);
  const answer = artifact ?? (onChange ? empty : local);
  const output = analyzeDecision(lab, answer);
  const selected = lab.stages.map(stage => stage.options.find(option => option.id === answer.choices[stage.id]));
  function save(next: DecisionArtifact) {
    if (onChange) onChange(next);
    else setLocal(next);
  }
  function download() {
    const entries = lab.stages.map((stage, index) => {
      const option = selected[index];
      return option ? `<li><strong>${escapeHtml(stage.label)}</strong> ${escapeHtml(option.label)}
        <p>${escapeHtml(option.note)}</p></li>` : '';
    });
    const table = output ? `<table><thead><tr>${output.headings.map(label => `<th>${escapeHtml(label)}</th>`).join('')}</tr></thead>
      <tbody>${output.rows.map(row => `<tr>${row.map((value, column) => {
        const color = output.heatColumns?.includes(column) ? heat(value) : undefined;
        return `<td${color ? ` style="background:${color}"` : ''}>${escapeHtml(display(value))}</td>`;
      }).join('')}</tr>`).join('')}</tbody></table>` : '';
    const sections = lab.exportSections?.map(section => {
      const grouped = section.stageIds.map(id => {
        const index = lab.stages.findIndex(stage => stage.id === id);
        const effect = selected[index]?.effect;
        const graph = effect?.kind === 'chart' ? output?.charts.find(item => item.kind === effect.chart) : undefined;
        return graph ? `${entries[index]?.replace('</li>', '') ?? '<li>'}${exportChart(graph)}</li>` : entries[index] ?? '';
      });
      return `<section><h2>${escapeHtml(section.title)}</h2><ul>${grouped.join('')}</ul></section>`;
    }).join('');
    const attribution = lab.analysis?.kind === 'retail'
      ? `<footer><p><a href="${escapeHtml(retail.source)}">Online Retail</a> · ${escapeHtml(retail.creator)} ·
        <a href="https://creativecommons.org/licenses/by/4.0/">${escapeHtml(retail.license)}</a>.
        ${escapeHtml(t.retailSample)}</p></footer>` : '';
    const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
      <title>${escapeHtml(lab.exportTitle ?? lab.title)}</title><style>body{font:16px system-ui;margin:2rem;max-width:72ch;color:#142d29}
      td,th{padding:.35rem .7rem;text-align:left;border-bottom:1px solid #cde0d9}figure{margin:2rem 0}
      svg{max-width:100%;background:#f3faf7}li{margin-block:.5rem}</style>
      <h1>${escapeHtml(lab.exportTitle ?? lab.title)}</h1><p>${escapeHtml(lab.description)}</p>
      ${sections ?? `<ol>${entries.join('')}</ol>${output?.charts.map(exportChart).join('') ?? ''}`}${table}${attribution}</html>`;
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${lab.id}.html`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <section className="workbench" aria-label={lab.title}>
    <h3>{lab.title}</h3><p>{lab.description}</p>
    <div className="lesson-answer-grid">
      {lab.stages.map((stage, index) => <div key={stage.id} className="lesson-field">
        <label htmlFor={`${prefix}-${stage.id}`}>{stage.label}</label>
        <select id={`${prefix}-${stage.id}`} value={answer.choices[stage.id] ?? ''}
          aria-describedby={selected[index] ? `${prefix}-${stage.id}-note` : undefined} onChange={event => {
          const choices = { ...answer.choices };
          if (event.target.value) choices[stage.id] = event.target.value;
          else delete choices[stage.id];
          save({ ...answer, choices });
        }}>
          <option value="">{t.select}</option>
          {stage.options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
        </select>
        {selected[index] && <small id={`${prefix}-${stage.id}-note`}>{selected[index].note}</small>}
      </div>)}
    </div>
    {output && <div className="study-output" aria-live="polite">
      <details open={output.charts.length === 0 || undefined}><summary>{t.metrics}</summary>
        <div className="workbench-scroll" role="region" aria-label={t.metrics} tabIndex={0}>
          <table className="lesson-data"><caption>{t.metrics}</caption>
            <thead><tr>{output.headings.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
            <tbody>{output.rows.map((row, index) => <tr key={index}>
              {row.map((entry, column) => column === 0
                ? <th key={column} scope="row">{display(entry)}</th> : <td key={column} style={output.heatColumns?.includes(column) ? { background: heat(entry) } : undefined}>{display(entry)}</td>)}
            </tr>)}</tbody>
          </table>
        </div>
      </details>
      {output.charts.map((value, index) => <AccessibleChart key={`${value.title}-${index}`} value={value} />)}
    </div>}
    <div className="lesson-actions">
      <button type="button" className="button" disabled={!Object.keys(answer.choices).length} onClick={() => save(empty)}>{t.reset}</button>
      {lab.exportTitle && <button type="button" className="button tint" disabled={selected.some(option => !option)}
        onClick={download}>{t.export}</button>}
    </div>
  </section>;
}
