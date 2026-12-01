'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { TopicSummary } from '@/domain/curriculum/types';
import type { Review } from '@/domain/progress';
import { getRecall, scoreRecall, type RecallPrompt } from '@/domain/recall';
import { progressController, useProgress } from '@/lib/browser-progress';
import copy from '@/data/m3-ui.vi.json';

const t = copy.review;
type ReviewLesson = {
  topicId: number; revision: number; lessonId: string;
  challenges: { id: string; title: string; variants: { id: string; feedback: Record<string, string> }[] }[];
};

function RecallForm({ prompt, entry, onFinish }: { prompt: RecallPrompt; entry?: Review; onFinish: (message: string) => void }) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<string>();
  const [busy, setBusy] = useState(false);
  const variant = prompt.variants[entry && (entry.intervalDays === 3 || entry.intervalDays === 14) ? 1 : 0];
  const field = variant.field;

  async function submit() {
    if (busy) return;
    setBusy(true);
    try {
      const pass = entry
        ? await progressController.submitRecall(prompt, variant.id, input, new Date())
        : scoreRecall(prompt, variant.id, input);
      if (pass === true) onFinish(entry ? t.success : t.previewSuccess);
      else setResult(pass === false ? field.feedback : t.invalid);
    } catch {
      setResult(t.invalid);
    } finally {
      setBusy(false);
    }
  }

  return <section className="card lesson-task" aria-labelledby="recall-title">
    <h2 id="recall-title">{variant.title}</h2>
    <form onSubmit={event => { event.preventDefault(); void submit(); }}>
      <label className="lesson-field" htmlFor="recall-answer">{field.label}</label>
      {field.kind === 'number'
        ? <input className="recall-answer" id="recall-answer" value={input} onChange={event => setInput(event.target.value)}
          inputMode="decimal" maxLength={120} required />
        : <select className="recall-answer" id="recall-answer" value={input} onChange={event => setInput(event.target.value)} required>
          <option value="">{t.choose}</option>
          {field.options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
        </select>}
      <div className="lesson-actions">
        <button className="button primary" type="submit" disabled={busy}>{t.submit}</button>
        <button className="button" type="button" onClick={() => onFinish('')}>{t.close}</button>
      </div>
    </form>
    {result && <p className="callout rose" role="status">{result}</p>}
  </section>;
}

export function ReviewWorkspace({ preview, showPreview, topics, lessons }: {
  preview: boolean; showPreview: boolean; topics: readonly TopicSummary[]; lessons: ReviewLesson[];
}) {
  const data = useProgress(state => state.data);
  const schedule = useProgress(state => state.summary.schedule);
  const [selected, setSelected] = useState<number>();
  const [feedback, setFeedback] = useState('');
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const initial = window.setTimeout(tick, 0);
    const refresh = window.setInterval(tick, 30000);
    window.addEventListener('focus', tick);
    return () => { window.clearTimeout(initial); window.clearInterval(refresh); window.removeEventListener('focus', tick); };
  }, []);
  const available = lessons.flatMap(lesson => {
    const prompt = getRecall(lesson.topicId, lesson.revision);
    const topic = topics.find(item => item.id === lesson.topicId);
    if (!topic || !prompt) return [];
    const entry = schedule.find(item => item.topicId === lesson.topicId);
    return preview || entry ? [{ topic, prompt, entry }] : [];
  });
  available.sort((a, b) => (a.entry?.dueAt ?? '').localeCompare(b.entry?.dueAt ?? '') || a.topic.id - b.topic.id);
  const current = available.find(item => item.topic.id === selected);
  const date = (timestamp: string) => new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(timestamp));
  const notes = (data?.mistakes ?? []).filter(note => note.preview === preview).flatMap(note => {
    const lesson = lessons.find(item => item.lessonId === note.lessonId && item.revision === note.lessonRevision);
    const challenge = lesson?.challenges.find(item => item.id === note.challengeId);
    const variant = challenge?.variants.find(item => item.id === note.variantId);
    const topic = topics.find(item => item.id === lesson?.topicId);
    return topic && challenge && variant ? [{ note, topic, challenge, variant }] : [];
  }).sort((a, b) => Date.parse(b.note.occurredAt) - Date.parse(a.note.occurredAt));

  return <section aria-labelledby="review-title">
    <header className="arena-intro lesson-intro"><div><h1 id="review-title">{t.title}</h1>
      <p>{preview ? t.previewIntro : t.intro}</p></div>
      {showPreview && <Link className="button" href={preview ? '/review' : '/review?review=1'}>
        {preview ? t.official : t.preview}
      </Link>}
    </header>
    {feedback && <p className="callout green" role="status">{feedback}</p>}
    {current && <RecallForm key={current.topic.id} prompt={current.prompt} entry={preview ? undefined : current.entry}
      onFinish={message => { setFeedback(message); setSelected(undefined); }} />}
    <div className="settings-grid">
      <section className="card lesson-task" aria-labelledby="schedule-title">
        <h2 id="schedule-title">{t.queue}</h2>
        {!data ? <p role="status">{t.loading}</p> : !available.length ? <p>{t.noSchedule}</p> :
          <ul className="review-list">
            {available.map(({ topic, entry }) => {
              const due = preview || Boolean(entry && Date.parse(entry.dueAt) <= now);
              return <li key={topic.id}><div><strong>{topic.code}. {topic.title}</strong>
                {entry && !preview && <p>{due ? t.due : t.upcoming} · <time dateTime={entry.dueAt}>{date(entry.dueAt)}</time></p>}</div>
                {due && <button type="button" className="button tint" onClick={() => { setSelected(topic.id); setFeedback(''); }}>
                  {t.start}
                </button>}
              </li>;
            })}
          </ul>}
      </section>
      <section className="card lesson-task" aria-labelledby="notes-title">
        <h2 id="notes-title">{t.notes}</h2>
        {!notes.length ? <p>{t.noNotes}</p> :
          <ul className="review-list">
            {notes.map(({ note, topic, challenge, variant }) => <li key={note.attemptId}>
              <div><strong>{topic.code}. {challenge.title}</strong>
                <p><time dateTime={note.occurredAt}>{date(note.occurredAt)}</time></p>
                <ul>{note.criteria.map(id => variant.feedback[id] && <li key={id}>{variant.feedback[id]}</li>)}</ul>
                <Link href={`/topic/${topic.code}?challenge=${encodeURIComponent(challenge.id)}&variant=${encodeURIComponent(variant.id)}${preview ? '&review=1' : ''}`}>{t.retry}</Link>
              </div>
            </li>)}
          </ul>}
      </section>
    </div>
  </section>;
}
