'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Play, Check, Star, Layers3, Search, LayoutGrid, List, ChevronDown, Circle, Clock3, BookOpen, Sparkles } from 'lucide-react';
import type { SourceBlock, TopicSummary } from '@/domain/curriculum/types';
import { filterTopics, type PriorityFilter } from '@/lib/learning-ui';
import copy from '@/data/lab-ui.vi.json';
import lessonCopy from '@/data/lesson-ui.vi.json';
import m3 from '@/data/m3-ui.vi.json';
import { useProgress } from '@/lib/browser-progress';
import { LabDialog } from './lab-dialog';

export function RoadmapDashboard({ topics, blocks, previewHref, initialQuery = '', preview }: { topics: readonly TopicSummary[]; blocks: readonly SourceBlock[]; previewHref: string; initialQuery?: string; preview: boolean }) {
  const [filter, setFilter] = useState<PriorityFilter>(initialQuery ? 'all' : 'core');
  const [query, setQuery] = useState(initialQuery);
  const [mode, setMode] = useState<'map' | 'list'>('map');
  const [expanded, setExpanded] = useState<string>(blocks[0]?.id ?? '');
  const [selected, setSelected] = useState<TopicSummary | null>(null);
  const { summary, mode: storageMode } = useProgress(state => state);
  const loading = storageMode === 'loading';
  const done = new Set(summary.done);
  const active = new Set(summary.active);
  const [now, setNow] = useState(0);
  useEffect(() => {
    const timer = window.setTimeout(() => setNow(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, []);
  const due = summary.schedule.filter(item => Date.parse(item.dueAt) <= now).length;
  const latest = summary.latest ?? (preview ? summary.latestPreview : undefined);
  const resume = latest ? topics.find(topic => topic.id === latest.topicId &&
    (topic.content.status === 'published' || (preview && topic.content.status === 'review'))) : undefined;
  const priority = { 'Bắt buộc': 0, 'Nên biết': 1, 'Nâng cao': 2 };
  const recommended = resume ?? topics.filter(topic => topic.content.status === 'published' && !done.has(topic.id))
    .sort((a, b) => priority[a.priority] - priority[b.priority] || a.id - b.id)[0];
  const queryForNext = new URLSearchParams();
  if (resume && latest) {
    queryForNext.set('challenge', latest.draft.challengeId);
    queryForNext.set('variant', latest.draft.variantId);
    if (resume.content.status === 'review') queryForNext.set('review', '1');
  } else if (recommended && summary.nextChallenges[recommended.id]) {
    queryForNext.set('challenge', summary.nextChallenges[recommended.id]);
  }
  const nextHref = recommended
    ? `/topic/${recommended.code}${queryForNext.size ? `?${queryForNext}` : ''}` : previewHref;
  const visible = filterTopics(topics, filter, query);
  const counts = { core: topics.filter(topic => topic.priority === 'Bắt buộc').length, extended: topics.filter(topic => topic.priority !== 'Nâng cao').length, all: topics.length };
  const published = topics.filter(topic => topic.content.status === 'published').length;
  return <section aria-labelledby="dashboard-title">
    <div className="dashboard-top">
      <article className="hero card"><div className="hero-art" aria-hidden="true"><svg viewBox="0 0 100 100"><rect x="10" y="19" width="80" height="58" rx="8" fill="#fff" stroke="#5DB5A2" strokeWidth="3" /><path d="M22 65h55" stroke="#A4C7C0" strokeWidth="2" /><path d="M28 60V44M42 60V34M56 60V48" stroke="#35B477" strokeWidth="10" /><circle cx="72" cy="39" r="11" fill="#DBF4E6" /><path d="M72 39V28A11 11 0 0 1 83 39Z" fill="#0F766E" /><path d="M72 39 65 48" stroke="#84CBB5" strokeWidth="3" /><path d="M35 82h30" stroke="#477A6D" strokeWidth="4" strokeLinecap="round" /></svg></div><div className="hero-copy"><span className="eyebrow"><Play size={14} aria-hidden="true" />{copy.hero.eyebrow}</span><h1 id="dashboard-title">{copy.hero.title}</h1><p>{copy.hero.description}</p><div className="hero-note">{copy.hero.note}</div><Link className="button primary" href={nextHref}><Play size={14} aria-hidden="true" />{resume?.content.status === 'review' ? m3.review.resumePreview : resume ? lessonCopy.route.continue : recommended ? lessonCopy.route.start : copy.hero.action}</Link></div></article>
      <article className="card kpi"><span className="kpi-icon green"><Check size={18} aria-hidden="true" /></span><span className="kpi-label">{copy.kpi.mastery}</span><div className="kpi-number" aria-busy={loading}>{loading ? '—' : done.size} <small>/ {topics.length}</small></div>{!loading && <div className="meter" role="progressbar" aria-label={copy.kpi.mastery} aria-valuenow={done.size} aria-valuemin={0} aria-valuemax={topics.length}><span style={{ width: `${done.size / topics.length * 100}%` }} /></div>}<span className="kpi-note">{copy.kpi.masteryNote}</span></article>
      <article className="card kpi"><span className="kpi-icon amber"><Star size={17} aria-hidden="true" /></span><span className="kpi-label">{copy.kpi.core}</span><div className="kpi-number amber-text" aria-busy={loading}>{loading ? '—' : topics.filter(topic => topic.priority === 'Bắt buộc' && done.has(topic.id)).length} <small>/ {counts.core}</small></div><span className="kpi-note">{copy.kpi.coreNote}</span></article>
      <article className="card kpi"><span className="kpi-icon"><Layers3 size={18} aria-hidden="true" /></span><span className="kpi-label">{copy.kpi.published}</span><div className="kpi-number">{published}</div><span className="kpi-note">{copy.kpi.publishedNote}</span>{due > 0 && <Link href="/review">{due} {m3.review.dueCount}</Link>}</article>
    </div>
    <div className="section-tools"><div className="seg-group" aria-label={copy.nav.roadmap}>{(['core', 'extended', 'all'] as const).map(value => <button key={value} className={`seg ${filter === value ? 'active' : ''}`} aria-pressed={filter === value} onClick={() => setFilter(value)}>{copy.filters[value]} ({counts[value]})</button>)}</div><label className="search-inline"><Search size={15} aria-hidden="true" /><input type="search" aria-label={copy.filters.search} placeholder={copy.filters.search} value={query} onChange={event => setQuery(event.target.value)} /></label><div className="view-switch">{(['map', 'list'] as const).map(value => <button key={value} className={`seg view-button ${mode === value ? 'active' : ''}`} aria-pressed={mode === value} onClick={() => setMode(value)}>{value === 'map' ? <LayoutGrid size={14} aria-hidden="true" /> : <List size={14} aria-hidden="true" />}<span>{copy.filters[value]}</span></button>)}</div></div>
    <div className="roadmap-layout"><div className="roadmap-stack" aria-live="polite"><p className="result-count">{visible.length} / {topics.length} {copy.topicNoun}</p>
      {blocks.map((block, index) => {
        const items = visible.filter(topic => topic.blockId === block.id);
        if (!items.length) return null;
        const open = mode === 'list' || Boolean(query.trim()) || expanded === block.id;
        const roman = block.id.replace('KHOI_', '');
        return <section key={block.id} className={`block-card ${open ? 'expanded' : ''}`}><h2><button className="block-title" aria-expanded={open} aria-controls={`block-${block.id}`} onClick={() => setExpanded(open ? '' : block.id)} disabled={mode === 'list' || Boolean(query.trim())}><span className="block-symbol" aria-hidden="true">{['◎', '◇', '☁', 'Σ', '▥', '▤', '⌁', '▣', '◈'][index]}</span><span className="block-name">{roman}. {block.title.replace(/^KHỐI [IVX]+\s*-\s*/, '')}<small>{items.length} {copy.topicNoun}</small></span><span className="block-count">{loading ? '—' : items.filter(topic => done.has(topic.id)).length} / {items.length}</span><ChevronDown size={17} className={open ? 'chevron rotated' : 'chevron'} aria-hidden="true" /></button></h2><div id={`block-${block.id}`} hidden={!open} className={mode === 'list' ? 'topic-list' : 'node-grid'}>{items.map(topic => <article className="node" key={topic.id}><div className="node-top"><h3 className="node-title">{topic.code}. {topic.title}</h3></div><span className={`tag self-start ${topic.priority === 'Bắt buộc' ? 'amber' : topic.priority === 'Nên biết' ? 'mint' : 'blue'}`}>{topic.priority}</span><div className="node-state"><span className={`state-dot ${done.has(topic.id) ? 'done' : active.has(topic.id) ? 'learning' : topic.content.status === 'published' ? 'ready' : 'draft'}`}>{done.has(topic.id) ? <Check size={11} aria-hidden="true" /> : <Circle size={10} aria-hidden="true" />}</span>{done.has(topic.id) ? copy.state.done : active.has(topic.id) ? copy.state.learning : topic.content.status === 'published' ? copy.state.published : topic.content.status === 'review' ? lessonCopy.route.review : topic.content.status === 'draft' ? lessonCopy.route.draft : copy.state.planned}</div><button className="button small" onClick={() => setSelected(topic)}>{copy.state.goals}<ArrowRight size={12} aria-hidden="true" /></button></article>)}</div></section>;
      })}
      {!visible.length && <div className="card empty-state"><Search size={25} aria-hidden="true" /><p>{copy.filters.empty}</p><button className="button" onClick={() => { setQuery(''); setFilter('all'); }}>{copy.filters.clear}</button></div>}<p className="status-digest">{copy.catalogNote}</p>
    </div><aside className="right-aside"><section className="card aside-card"><div className="aside-head"><h2>{copy.legend.title}</h2><BookOpen size={16} aria-hidden="true" /></div>{(['done', 'learning', 'published', 'planned'] as const).map((state, index) => <div className="legend-row" key={state}><span className={`state-dot ${['done', 'learning', 'ready', 'draft'][index]}`}>{index === 0 ? <Check size={12} /> : index === 1 ? <Play size={10} /> : <Circle size={10} />}</span><div><strong>{copy.state[state]}</strong><small>{copy.legend[state]}</small></div></div>)}</section><section className="card aside-card"><div className="aside-head"><h2>{copy.weekly.title}</h2><Clock3 size={16} aria-hidden="true" /></div><div className="weekly-empty"><span className="weekly-number">{loading ? '—' : active.size || copy.weekly.number}</span><p>{active.size ? lessonCopy.dashboard.active : copy.weekly.note}</p><Link href="/settings" className="button small top-gap">{lessonCopy.route.settings}</Link></div><div className="aside-hint"><Sparkles size={15} aria-hidden="true" />{copy.weekly.hint}</div></section></aside></div>
    <LabDialog open={selected !== null} title={selected ? `${selected.code}. ${selected.title}` : ''} onClose={() => setSelected(null)}>{selected && <><span className="tag amber">{selected.priority}</span><h3>{copy.drawer.objective}</h3><p>{selected.shortObjective}</p><Link href={`/topic/${selected.code}`} className="button tint drawer-preview-link">{selected.content.status === 'published' ? lessonCopy.route.start : lessonCopy.route.details}<ArrowRight size={14} /></Link></>}</LabDialog>
  </section>;
}
