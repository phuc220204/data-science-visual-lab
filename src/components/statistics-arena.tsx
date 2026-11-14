'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowLeft, BookOpen, Check, Play, RotateCcw, Lightbulb, ChevronRight, Info } from 'lucide-react';
import type { StatisticsPreview } from '@/domain/preview';
import type { TopicSummary } from '@/domain/curriculum/types';
import { checkEstimate, summarize } from '@/lib/learning-ui';
import copy from '@/data/lab-ui.vi.json';
import { LabDialog } from './lab-dialog';

const text = copy.arena;
const format = (value: number) => Number.isInteger(value) ? String(value) : value.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');

export function StatisticsArena({ topic, config }: { topic: TopicSummary; config: StatisticsPreview }) {
  const [tab, setTab] = useState<StatisticsPreview['tabs'][number]['id']>('practice');
  const [value, setValue] = useState(config.control.initial);
  const [input, setInput] = useState(String(config.control.initial));
  const [mean, setMean] = useState('');
  const [median, setMedian] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [estimate, setEstimate] = useState<ReturnType<typeof checkEstimate> | null>(null);
  const [trap, setTrap] = useState('');
  const [trapChecked, setTrapChecked] = useState(false);
  const [tool, setTool] = useState('');
  const [toolChecked, setToolChecked] = useState(false);
  const [explained, setExplained] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [drawer, setDrawer] = useState<'goals' | 'sources' | null>(null);
  const baseline = summarize(config.baseline);
  const values = [...config.baseline.slice(0, -1), value];
  const current = summarize(values);
  const active = config.tabs.find(item => item.id === tab) ?? config.tabs[0];
  function changeValue(next: number) {
    if (!Number.isFinite(next)) return;
    const clamped = Math.max(config.control.min, Math.min(config.control.max, Math.round(next)));
    setValue(clamped); setInput(String(clamped)); setEstimate(null); setSubmitted(false); setExplained(false);
  }
  function evaluateEstimate() {
    const result = checkEstimate(mean, median, values);
    setEstimate(result);
    if (result === 'correct' || result === 'incorrect') setRevealed(true);
    return result;
  }
  function reset() {
    setValue(config.control.initial); setInput(String(config.control.initial)); setMean(''); setMedian(''); setRevealed(false); setEstimate(null); setTrap(''); setTrapChecked(false); setTool(''); setToolChecked(false); setExplained(false); setSubmitted(false);
  }
  function metrics(stats: ReturnType<typeof summarize>, hidden = false) {
    return <div className="compare-metrics">{(['n', 'mean', 'median', 'sd'] as const).map(key => <div key={key}><small>{text.labels[key]}</small><strong>{hidden && key !== 'n' ? '—' : format(stats[key])}</strong></div>)}</div>;
  }
  const prediction = <div className="note-area"><h3>{active.prompt}</h3>{revealed && <p>{text.observed}</p>}<div className="predict-row"><label><span className="field-label">{text.predictMean}</span><input className="number-field" inputMode="decimal" value={mean} onChange={event => { setMean(event.target.value); setEstimate(null); setSubmitted(false); }} /></label><label><span className="field-label">{text.predictMedian}</span><input className="number-field" inputMode="decimal" value={median} onChange={event => { setMedian(event.target.value); setEstimate(null); setSubmitted(false); }} /></label></div><button className="button tint full top-gap" onClick={evaluateEstimate}><Check size={15} />{text.predict}</button><div aria-live="polite">{estimate && <div className={`callout ${estimate === 'correct' ? 'green' : 'rose'}`}>{text.feedback[estimate]}</div>}</div></div>;
  const trapQuestion = <fieldset className="trap-card"><legend>{config.trap.question}</legend>{config.trap.options.map(option => <label className="trap-option" key={option.id}><input type="radio" name="pitfall" value={option.id} checked={trap === option.id} onChange={() => { setTrap(option.id); setTrapChecked(false); setSubmitted(false); }} /><span>{option.label}</span></label>)}<button className="button small top-gap" onClick={() => setTrapChecked(true)}>{text.toolCheck}</button><div aria-live="polite">{trapChecked && <div className={`callout ${trap === config.trap.correctId ? 'green' : 'rose'}`}>{!trap ? text.feedback.trapMissing : trap === config.trap.correctId ? text.feedback.trapCorrect : text.feedback.trapWrong}</div>}</div></fieldset>;

  return <section aria-labelledby="arena-title"><nav className="breadcrumb" aria-label={copy.nav.roadmap}><Link href="/">{copy.nav.roadmap}</Link><ChevronRight size={12} aria-hidden="true" /><span>{topic.code}. {topic.title}</span></nav>
    <div className="arena-intro"><div><div className="arena-title-line"><h1 id="arena-title">{topic.code}. {topic.title}</h1><span className="tag amber">{topic.priority}</span></div><p>{topic.shortObjective}</p><span className="tag blue preview-tag">{text.preview}</span></div><div className="arena-actions"><button className="button" onClick={() => setDrawer('goals')}><BookOpen size={15} />{text.objective}</button><button className="button" onClick={() => setDrawer('sources')}><Info size={15} />{copy.drawer.sources}</button></div></div>
    <div className="card pillars"><div className="total-progress"><strong>{text.progress}</strong><span className="small-note">{text.progressNote}</span><span className="tag mint self-start">{text.notDone}</span></div>{config.tabs.map(item => <div className="pillar incomplete" key={item.id}><span className="state-dot"><span aria-hidden="true">○</span></span><div><strong>{item.label}</strong><small>—</small></div></div>)}</div>
    <div className="arena-layout"><div className="card guide"><div className="tabbar" role="tablist" aria-label={text.progress}>{config.tabs.map((item, index) => <button key={item.id} id={`tab-${item.id}`} className={`tab ${tab === item.id ? 'active' : ''}`} role="tab" aria-selected={tab === item.id} aria-controls={`panel-${item.id}`} tabIndex={tab === item.id ? 0 : -1} onClick={() => setTab(item.id)} onKeyDown={event => { const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0; const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? config.tabs.length - 1 : (index + direction + config.tabs.length) % config.tabs.length; if (direction || event.key === 'Home' || event.key === 'End') { event.preventDefault(); setTab(config.tabs[nextIndex].id); document.getElementById(`tab-${config.tabs[nextIndex].id}`)?.focus(); } }}>{item.label}</button>)}</div>
      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0}><div className="instruction"><span className="state-dot"><Play size={10} aria-hidden="true" /></span><div>{active.instruction}</div></div><div className="note-area"><h2>{active.title}</h2><p>{active.body}</p></div>
      {(tab === 'essence' || tab === 'practice') && prediction}
      {tab === 'tooling' && <div className="note-area"><label className="field-label" htmlFor="tool-choice">{active.prompt}</label><select className="number-field" id="tool-choice" value={tool} onChange={event => { setTool(event.target.value); setToolChecked(false); }}><option value="">{text.toolPlaceholder}</option>{config.tools.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}</select><button className="button tint full top-gap" onClick={() => setToolChecked(true)}>{text.toolCheck}</button><div aria-live="polite">{toolChecked && <div className={`callout ${tool === config.correctToolId ? 'green' : 'rose'}`}>{tool === config.correctToolId ? text.feedback.toolCorrect : text.feedback.toolWrong}</div>}</div></div>}
      {(tab === 'pitfall' || tab === 'practice') && trapQuestion}
      </div><div className="guide-bottom"><button className="button primary" onClick={() => { if (tab === 'tooling') setToolChecked(true); else if (tab === 'pitfall') setTrapChecked(true); else { evaluateEstimate(); if (tab === 'practice') setTrapChecked(true); } setSubmitted(true); }}><Check size={15} />{text.submit}</button><button className="button ghost" onClick={reset}><RotateCcw size={14} />{text.reset}</button></div><p className="small-note">{text.noCredit}</p><div aria-live="polite">{submitted && <div className="callout blue">{text.feedback.submitted}</div>}</div>
    </div><div className="card sim"><div className="sim-header"><h2>{text.simulation}</h2><span className="eyebrow"><span className="state-dot ready"><Play size={9} /></span>{text.preview}</span></div><div className="comparison"><div className="compare-card"><span className="compare-title">{text.before}</span><div className="data-line">[{config.baseline.join(', ')}]</div>{metrics(baseline)}</div><div className="change-arrow" aria-hidden="true"><ArrowRight size={22} /></div><div className="compare-card after"><span className="compare-title">{text.after}</span><div className="data-line">[{values.join(', ')}]</div>{metrics(current, !revealed)}</div></div>
      <div className="control-row"><label htmlFor="last-value">{text.control}</label><div className="range-wrap"><input id="last-value" type="range" min={config.control.min} max={config.control.max} step={1} value={value} onChange={event => changeValue(Number(event.target.value))} /><div className="range-ends"><span>{config.control.min}</span><span>{config.control.max}</span></div></div><input className="number-field" aria-label={text.control} inputMode="numeric" type="number" min={config.control.min} max={config.control.max} step={1} value={input} onChange={event => { setInput(event.target.value); const number = Number(event.target.value); if (event.target.value !== '' && Number.isFinite(number) && number >= config.control.min && number <= config.control.max && Number.isInteger(number)) changeValue(number); }} onBlur={() => { if (input.trim() === '' || !Number.isFinite(Number(input))) setInput(String(value)); else changeValue(Number(input)); }} /></div>
      {!revealed && <div className="reveal-row"><p>{text.hidden}</p><button className="button tint" onClick={() => setRevealed(true)}><Play size={13} />{text.reveal}</button></div>}
      <div className="chart-box"><div className="chart-head"><strong>{text.chart}</strong><div className="chart-legend"><span className="legend-chip"><span className="legend-color" />{text.labels.mean}</span><span className="legend-chip"><span className="legend-color med" />{text.labels.median}</span></div></div><svg className="chart-svg" viewBox="0 0 760 255" role="img" aria-label={`${text.chart}: ${values.join(', ')}${revealed ? `; mean ${format(current.mean)}, median ${format(current.median)}` : ''}`}>
      {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map(tick => <g key={tick}><line x1={58 + tick / 90 * 678} x2={58 + tick / 90 * 678} y1="37" y2="206" stroke="#EDF1EF" /><text x={58 + tick / 90 * 678} y="227" textAnchor="middle" fill="#667571" fontSize="12">{tick}</text></g>)}<line x1="58" x2="736" y1="206" y2="206" stroke="#BCCFC7" />
      {values.map((number, index) => { const level = values.slice(0, index).filter(item => Math.abs(item - number) < 3).length; return <g key={index}><circle cx={58 + number / 90 * 678} cy={187 - level * 22} r="8" fill={index === values.length - 1 ? '#0F766E' : '#79C7AC'} stroke="white" strokeWidth="2" /><text x={58 + number / 90 * 678 + (index < values.length - 1 ? -13 : 0)} y={190 - level * 22} textAnchor="end" fill="#49675D" fontSize="11">{number}</text></g>; })}
      {revealed && <><line x1={58 + current.mean / 90 * 678} x2={58 + current.mean / 90 * 678} y1="40" y2="206" stroke="#0F766E" strokeDasharray="5 4" strokeWidth="2" /><text x={58 + current.mean / 90 * 678 + 7} y="47" fill="#0F766E" fontSize="12" fontWeight="700">{text.labels.mean} {format(current.mean)}</text><line x1={58 + current.median / 90 * 678} x2={58 + current.median / 90 * 678} y1="76" y2="206" stroke="#188F58" strokeDasharray="3 4" strokeWidth="2" /><text x={58 + current.median / 90 * 678 + 7} y="81" fill="#188F58" fontSize="12" fontWeight="700">{text.labels.median} {format(current.median)}</text></>}
      </svg><div className="raw-values nums" aria-label={text.chart}>{values.map((number, index) => <span key={index}>{number}</span>)}</div></div>
      <div className="sim-lower"><div className="table-card"><h3>{text.table}</h3><div className="table-scroll"><table><caption className="sr-only">{config.convention}</caption><thead><tr><th scope="col">{text.metric}</th><th scope="col">{text.before}</th><th scope="col">{text.after}</th></tr></thead><tbody>{(['n', 'mean', 'median', 'sd', 'min', 'max'] as const).map(key => <tr key={key}><th scope="row">{text.labels[key]}</th><td>{format(baseline[key])}</td><td><strong>{revealed || ['n', 'min', 'max'].includes(key) ? format(current[key]) : '—'}</strong></td></tr>)}</tbody></table></div></div><div className="insight-card"><h3><Lightbulb size={15} />{text.insight}</h3><p>{revealed ? config.tabs[0].body : text.hidden}</p><button className="button small full" disabled={!revealed} onClick={() => setExplained(!explained)}>{explained ? text.hideExplain : text.explain}</button>{explained && <div className="callout green">{config.explanation}</div>}<p className="small-note top-gap">{text.resetHint}</p></div></div><div className="footer-note">{config.convention}</div>
    </div></div><Link className="back-link" href="/"><ArrowLeft size={14} />{copy.nav.roadmap}</Link>
    <LabDialog open={drawer !== null} title={drawer === 'goals' ? text.objective : copy.drawer.sources} onClose={() => setDrawer(null)}><div className="drawer-note">{drawer === 'goals' ? topic.shortObjective : copy.drawer.sourceNote}</div><h3>{config.sourceLabel}</h3><p>{text.noCredit}</p>{config.tabs.map(item => <div key={item.id}><h3>{item.label}</h3><p>{item.body}</p></div>)}<p>{config.convention}</p></LabDialog>
  </section>;
}
