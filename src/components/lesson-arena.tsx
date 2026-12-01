'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, Check, Info, Lightbulb } from 'lucide-react';
import type { Pillar, PriorityTier, PublicationRecord, TopicContentMeta } from '@/domain/curriculum/types';
import { PillarSchema } from '@/domain/curriculum/schema';
import { countsFor, evaluateAttempt, fieldsOf, isArtifactAnswer, isTopicDone, submissionFor, type EvaluationResult, type StructuredAnswer } from '@/domain/assessment';
import { variantSet, type LessonBundle } from '@/domain/lesson-content';
import { variantKey } from '@/domain/progress';
import { progressController, useProgress } from '@/lib/browser-progress';
import copy from '@/data/lesson-ui.vi.json';
import m3 from '@/data/m3-ui.vi.json';
import { runCode } from '@/lib/code-runtime';
import { LabDialog } from './lab-dialog';
import { SummaryLab } from './summary-lab';
import { ExploreLabs, GameLab } from './game-lab';
import type { Artifact } from '@/domain/lab-exercise';

const ui = copy.assessment;
const tabs = ['explore', ...PillarSchema.options] as const;
type Tab = typeof tabs[number];

export function LessonArena({ bundle, meta, record, preview, initialTab, initialChallenge, initialVariant, prerequisites, topicCode, priority }: {
  bundle: LessonBundle; meta: TopicContentMeta; record?: PublicationRecord; preview: boolean;
  initialTab?: Pillar; initialChallenge?: string; initialVariant?: string;
  prerequisites: { id: number; code: string; title: string; reason: string }[];
  topicCode: string; priority: PriorityTier;
}) {
  const { lesson, guide } = bundle;
  const [selectedTab, setTab] = useState<Tab>(initialTab ?? 'explore');
  const [challengeId, setChallengeId] = useState(initialChallenge);
  const [variantId, setVariantId] = useState<string | undefined>(initialVariant);
  const data = useProgress(state => state.data);
  const summary = useProgress(state => state.summary);
  const storageMode = useProgress(state => state.mode);
  const locked = preview ? [] : prerequisites.filter(item => !summary.done.includes(item.id));
  const tab = locked.length ? 'explore' : selectedTab;
  const evidence = data?.evidence.filter(item => item.lessonId === lesson.id && item.lessonRevision === lesson.revision &&
    item.provenance !== 'imported_unverified') ?? [];
  const revealed = data?.reveals.filter(item => item.lessonId === lesson.id &&
    item.lessonRevision === lesson.revision).map(item => item.variantId) ?? [];
  const [reviewPasses, setReviewPasses] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<EvaluationResult | null>(null);
  const [hint, setHint] = useState(0);
  const [drawer, setDrawer] = useState<'objectives' | 'sources' | null>(null);
  const panelHeading = useRef<HTMLHeadingElement>(null);
  const submitInFlight = useRef(false);
  const running = useRef<AbortController | null>(null);
  const [grading, setGrading] = useState(false);
  useEffect(() => () => { running.current?.abort(); }, []);
  const pillarCounts = countsFor(bundle, evidence).map(item => {
    if (!preview) return item;
    const count = lesson.challenges.filter(challenge => challenge.required && challenge.pillar === item.pillar &&
      reviewPasses.includes(challenge.id)).length;
    return { ...item, passed: count, complete: item.required > 0 && count === item.required };
  });
  const done = isTopicDone(bundle, meta, record, evidence);
  const challenges = lesson.challenges.filter(challenge => challenge.pillar === tab);
  const challenge = challenges.find(item => item.id === challengeId) ?? challenges[0];
  const variants = challenge ? variantSet(bundle, challenge.variantSetId)?.variants ?? [] : [];
  const variant = variants.find(item => item.id === variantId) ??
    variants.find(item => !revealed.includes(item.id)) ?? variants[0];
  const hasSolution = Boolean(variant && revealed.includes(variant.id));
  const address = variant && challenge ? {
    lessonId: lesson.id, lessonRevision: lesson.revision, challengeId: challenge.id, variantId: variant.id,
  } : null;
  const draft = address && data?.drafts.find(item => variantKey(item) === variantKey(address));
  const answer: StructuredAnswer = draft ? draft.answer : {};
  const fields = fieldsOf(answer);
  const artifact = isArtifactAnswer(answer) ? answer.artifact : undefined;
  const passed = new Set(evidence.map(item => item.challengeId));

  function selectTab(next: Tab, selectedChallenge?: string) {
    if (locked.length && next !== 'explore') return;
    running.current?.abort();
    setTab(next);
    setChallengeId(selectedChallenge);
    setVariantId(undefined);
    setFeedback(null);
    setHint(0);
  }

  function saveDraft(next: StructuredAnswer) {
    if (!address) return;
    running.current?.abort();
    progressController.saveDraft({ ...address, answer: next, updatedAt: new Date().toISOString() });
    setFeedback(null);
  }

  function saveInput(id: string, value: string) {
    const next = { ...fields, [id]: value };
    saveDraft(artifact ? { kind: 'artifact', fields: next, artifact } : next);
  }

  function saveArtifact(next: Artifact) {
    saveDraft({ kind: 'artifact', fields, artifact: next });
  }

  async function submit() {
    if (!challenge || !variant || submitInFlight.current) return;
    submitInFlight.current = true;
    const attemptId = crypto.randomUUID();
    const controller = new AbortController();
    try {
      const exercise = variant.exercise;
      let submitted = answer;
      if (exercise?.kind === 'code') {
        const source = artifact?.kind === 'code' ? artifact.source : exercise.lab.starter;
        submitted = { kind: 'artifact', fields, artifact: { kind: 'code', source } };
      }
      const request = submissionFor(bundle, challenge, variant.id, submitted, hasSolution,
        attemptId, new Date().toISOString());
      let runtime;
      if (exercise?.kind === 'code' && isArtifactAnswer(submitted) && submitted.artifact.kind === 'code') {
        setFeedback(null);
        setGrading(true);
        running.current = controller;
        runtime = await runCode(exercise.lab, submitted.artifact.source, true, controller.signal, undefined, attemptId);
        if (controller.signal.aborted) return;
      }
      const outcome = evaluateAttempt(bundle, request, evidence, runtime);
      setFeedback(outcome.result);
      if (address && outcome.result.status === 'failed') progressController.logMistake({
        ...address, attemptId, occurredAt: request.submittedAt, preview,
        criteria: outcome.result.criteria.filter(item => !item.passed).map(item => item.id),
      });
      const pass = outcome.evidence;
      if (pass && !passed.has(challenge.id)) progressController.saveEvidence(pass);
      if (preview && outcome.result.status === 'passed' && !hasSolution) {
        setReviewPasses(previous => [...new Set([...previous, challenge.id])]);
      }
    } catch (error) {
      if (!controller.signal.aborted) setFeedback({ status: 'error', attemptId, code: 'INTERNAL',
        message: error instanceof Error ? error.message : m3.code.error });
    } finally {
      running.current = null;
      setGrading(false);
      submitInFlight.current = false;
    }
  }

  const alternative = variants.find(item => item.id !== variant?.id && !revealed.includes(item.id));
  const nextChallenge = lesson.challenges.find(item => item.required && item.id !== challenge?.id &&
    !passed.has(item.id) && !reviewPasses.includes(item.id));
  const accepted = feedback?.status === 'passed' && !hasSolution;
  const doneInPreview = preview && lesson.challenges.filter(item => item.required).every(item => reviewPasses.includes(item.id));
  const fieldFeedback = feedback?.status === 'failed' ? new Map(feedback.criteria.map(result => [result.id, result])) : null;

  if (!data || storageMode === 'loading') return <p role="status">{copy.storage.loading}</p>;

  return <section aria-labelledby="lesson-title">
    <div className="breadcrumb lesson-breadcrumb"><Link href="/"><ArrowLeft size={14} aria-hidden="true" /> {copy.route.back}</Link><span aria-hidden="true">/</span><span>{lesson.title}</span></div>
    <header className="arena-intro lesson-intro">
      <div><div className="arena-title-line"><h1 id="lesson-title">{topicCode}. {lesson.title}</h1><span className="tag amber">{priority}</span></div><p>{guide.intro}</p></div>
      <div className="arena-actions">
        <button type="button" className="button" onClick={() => setDrawer('objectives')}><BookOpen size={16} aria-hidden="true" />{ui.objectives}</button>
        <button type="button" className="button" onClick={() => setDrawer('sources')}><Info size={16} aria-hidden="true" />{ui.sources}</button>
      </div>
    </header>
    {preview && <p className="lesson-review-note">{copy.route.reviewBanner}</p>}
    {locked.length > 0 && <div className="lesson-review-note"><p>{copy.route.locked}</p><ul>
      {locked.map(item => <li key={item.id}><Link href={`/topic/${item.code}`}>{item.title}</Link> · {item.reason}</li>)}
    </ul></div>}
    {storageMode !== 'saved' && <p className="lesson-review-note" role="status">{copy.storage[storageMode]} <Link href="/settings">{copy.route.settings}</Link></p>}
    <section className="card lesson-pillars" aria-label={ui.progress} aria-live="polite">
      {pillarCounts.map(item => <div key={item.pillar} className={item.complete ? 'lesson-pillar complete' : 'lesson-pillar'}>
        {item.complete && <Check size={16} aria-hidden="true" />}
        <div><strong>{copy.pillars[item.pillar]}</strong><span>{item.passed}/{item.required} {ui.count}</span></div>
      </div>)}
      {(done || doneInPreview) && <span className="tag green lesson-complete">{done ? ui.done : ui.reviewPass}</span>}
    </section>
    <div className="card lesson-tabs" role="tablist" aria-label={ui.title}>
      {tabs.map((item, index) => <button type="button" key={item} id={`lesson-tab-${item}`} tabIndex={tab === item ? 0 : -1}
        role="tab" disabled={locked.length > 0 && item !== 'explore'} aria-selected={tab === item} aria-controls={`lesson-panel-${item}`}
        onClick={() => selectTab(item)}
        onKeyDown={event => {
          if (locked.length) return;
          const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
          if (!direction && event.key !== 'Home' && event.key !== 'End') return;
          event.preventDefault();
          const next = tabs[event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + direction + tabs.length) % tabs.length];
          selectTab(next);
          document.getElementById(`lesson-tab-${next}`)?.focus();
        }}>{item === 'explore' ? ui.explore : copy.pillars[item]}</button>)}
    </div>
    {tabs.filter(item => item !== tab).map(item => <div key={item} role="tabpanel" hidden
      id={`lesson-panel-${item}`} aria-labelledby={`lesson-tab-${item}`} />)}
    <section key={tab} role="tabpanel" id={`lesson-panel-${tab}`} aria-labelledby={`lesson-tab-${tab}`} tabIndex={0}>
      {tab === 'explore' ? <div className="lesson-stage lesson-exploration">
        <aside className="card lesson-guide" aria-labelledby="lesson-theory-title">
          <h2 className="eyebrow" id="lesson-theory-title"><Lightbulb size={16} aria-hidden="true" />{ui.theory}</h2>
          {guide.methods.map((step, index) => <details key={step.label} open={index === 0 || undefined}>
            <summary>{step.label}</summary><p>{step.description}</p>
          </details>)}
          <p className="lesson-next-step"><strong>{ui.tryNext}</strong> {guide.next}</p>
          {locked.length === 0 && <button type="button" className="button primary" onClick={() => {
            selectTab('essence');
            document.getElementById('lesson-tab-essence')?.focus();
          }}>{ui.startEssence}<ArrowRight size={15} aria-hidden="true" /></button>}
        </aside>
        {'dataset' in bundle ? <SummaryLab bundle={bundle} /> : <ExploreLabs labs={bundle.labs} />}
      </div> : challenge && variant && <div className="lesson-stage">
        <aside className="card lesson-guide">
          <h2>{copy.pillars[tab]}</h2>
          <div className="lesson-challenges">
            {challenges.map(item => <button type="button" className="button" key={item.id}
              aria-pressed={item.id === challenge.id} onClick={() => selectTab(tab, item.id)}>
              {(passed.has(item.id) || reviewPasses.includes(item.id)) && <Check size={15} aria-label={ui.correct} />}
              {item.prompt}
            </button>)}
          </div>
          <div className="lesson-hints">
            {hint < challenge.hints.length && <button type="button" className="button small" onClick={() => setHint(hint + 1)}>
              <Lightbulb size={15} aria-hidden="true" />{ui.hint} {hint + 1}/{challenge.hints.length}
            </button>}
            <ul>{challenge.hints.slice(0, hint).map(text => <li key={text}>{text}</li>)}</ul>
          </div>
        </aside>
        <section className="card lesson-task" aria-labelledby="lesson-task-title">
          <div className="lesson-card-header">
            <h2 ref={panelHeading} id="lesson-task-title" tabIndex={-1}>{challenge.prompt}</h2>
            <span className="tag mint">{ui.variant} {variants.indexOf(variant) + 1}</span>
          </div>
          <p>{variant.context}</p>
          {variant.table && <table className="lesson-data">
            <caption>{variant.table.label}</caption>
            <thead><tr>{variant.table.columns.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
            <tbody>{variant.table.rows.map((row, index) => <tr key={index}>
              {row.map((value, i) => <td key={i}>{value}</td>)}
            </tr>)}</tbody>
          </table>}
          <form onSubmit={event => { event.preventDefault(); void submit(); }}>
            {variant.exercise && <GameLab key={variant.id} lab={variant.exercise.lab} artifact={artifact} onChange={saveArtifact} />}
            {fieldFeedback?.get('lab-artifact')?.passed === false && <p className="lesson-field-error" role="status">{fieldFeedback.get('lab-artifact')?.feedback}</p>}
            <div className="lesson-answer-grid">
              {variant.fields.map(field => {
                const invalid = fieldFeedback?.get(field.id)?.passed === false;
                const inputId = `answer-${field.id}`;
                const feedbackId = `feedback-${field.id}`;
                return <div className="lesson-field" key={field.id}><label htmlFor={inputId}>{field.label}</label>
                  {field.kind === 'number'
                    ? <input id={inputId} type="text" inputMode="decimal" maxLength={120} required value={fields[field.id] ?? ''}
                        aria-invalid={invalid || undefined} aria-describedby={invalid ? feedbackId : undefined}
                        onChange={event => saveInput(field.id, event.target.value)} onBlur={() => { void progressController.flush(); }} />
                    : <select id={inputId} required value={fields[field.id] ?? ''}
                        aria-invalid={invalid || undefined} aria-describedby={invalid ? feedbackId : undefined}
                        onChange={event => saveInput(field.id, event.target.value)} onBlur={() => { void progressController.flush(); }}>
                        <option value="">{ui.select}</option>
                        {field.options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
                      </select>}
                  {invalid && <small id={feedbackId} className="lesson-field-error">{field.feedback}</small>}
                </div>;
              })}
            </div>
            <div className="lesson-actions">
              <button className="button primary" type="submit" disabled={grading}>{ui.submit}</button>
              {grading && <button type="button" className="button" onClick={() => running.current?.abort()}>{m3.code.submitCancel}</button>}
              {!hasSolution && <button className="button" type="button" onClick={() => {
                running.current?.abort();
                setVariantId(variant.id);
                if (address) progressController.reveal({ ...address, revealedAt: new Date().toISOString() });
                setFeedback(null);
              }}>{ui.reveal}</button>}
            </div>
          </form>
          <div role="status">
            {grading && <p>{m3.code.submitRunning}</p>}
            {feedback && <p className={feedback.status === 'passed' ? 'callout green' : 'callout rose'}>{
              feedback.status === 'error' ? feedback.message :
                feedback.status === 'failed' ? ui.wrong : hasSolution ? ui.assisted : ui.correct
            }</p>}
          </div>
          {hasSolution && <div className="callout lesson-solution">
            <p>{ui.revealNotice}</p><p><strong>{variant.solution}</strong></p>
            {variant.exercise?.kind === 'code' && <pre className="workbench-code">{variant.exercise.solution}</pre>}
            {alternative ? <button className="button tint" type="button" onClick={() => {
              setVariantId(alternative.id); setFeedback(null); setHint(0); panelHeading.current?.focus();
            }}>{ui.nextVariant}</button> : <p>{ui.noVariant}</p>}
          </div>}
          {accepted && nextChallenge && <button className="button tint" type="button" onClick={() => {
            selectTab(nextChallenge.pillar, nextChallenge.id);
            document.getElementById(`lesson-tab-${nextChallenge.pillar}`)?.focus();
          }}>{ui.next}<ArrowRight size={15} aria-hidden="true" /></button>}
          {(done || doneInPreview) && <Link className="button tint" href="/">{copy.route.next}<ArrowRight size={15} aria-hidden="true" /></Link>}
        </section>
      </div>}
    </section>
    <LabDialog open={drawer !== null} title={drawer === 'sources' ? ui.sources : ui.objectives} onClose={() => setDrawer(null)}>
      {drawer === 'sources' ? <>
        <p>{ui.source}</p>
        <ul>{bundle.sources.slice(0, 2).map(source => <li key={source.id}><a href={source.url}>{source.title}</a> · {source.purpose}</li>)}</ul>
        {bundle.sources.length > 2 && <details><summary>{ui.allSources}</summary><ul>
          {bundle.sources.slice(2).map(source => <li key={source.id}><a href={source.url}>{source.title}</a> · {source.purpose}</li>)}
        </ul></details>}
      </> : <ul>{lesson.objectives.map(objective => <li key={objective.id}>{objective.text}</li>)}</ul>}
    </LabDialog>
  </section>;
}
