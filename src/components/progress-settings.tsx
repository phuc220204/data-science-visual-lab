'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Download, FileUp, HardDrive } from 'lucide-react';
import { MAX_PROGRESS_BYTES, type ImportPlan } from '@/domain/progress';
import { progressController, useProgress } from '@/lib/browser-progress';
import copy from '@/data/lesson-ui.vi.json';

const ui = copy.storage;

function download(raw: string, filename: string) {
  const url = URL.createObjectURL(new Blob([raw], { type: 'application/json;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ProgressSettings({ blocks }: { blocks: { id: string; title: string; topicIds: number[] }[] }) {
  const [blockId, setBlock] = useState('');
  const state = useProgress(value => value);
  const [preview, setPreview] = useState<{ plan: ImportPlan; generation: number } | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error: boolean } | null>(null);
  const input = useRef<HTMLInputElement>(null);

  function cleanSelection() {
    setFile(null);
    setPreview(null);
    if (input.current) input.current.value = '';
  }

  async function inspect() {
    if (!file || busy) return;
    setFeedback(null);
    setPreview(null);
    if (file.size > MAX_PROGRESS_BYTES) {
      setFeedback({ text: ui.size, error: true });
      return;
    }
    setBusy(true);
    try {
      setPreview(await progressController.prepare(await file.text()));
    } catch (error) {
      setFeedback({ text: error instanceof Error && error.message === 'size' ? ui.size : ui.invalid, error: true });
    } finally {
      setBusy(false);
    }
  }

  async function commit(method: 'merge' | 'replace') {
    if (!preview || busy) return;
    if (preview.generation !== state.generation) {
      setFeedback({ text: ui.changed, error: true });
      setPreview(null);
      return;
    }
    setBusy(true);
    try {
      const result = await progressController.commit(preview.plan, preview.generation, method);
      setFeedback({ text: result ? ui.confirmed : ui.aborted, error: !result });
      if (result) cleanSelection();
    } finally {
      setBusy(false);
    }
  }

  function exportProgress() {
    try {
      const raw = progressController.export(blocks.find(block => block.id === blockId)?.topicIds);
      if (raw) download(raw, blockId ? `ds100-progress-${blockId}.json` : 'ds100-progress.json');
    } catch (error) {
      setFeedback({ text: error instanceof Error && error.message === 'size' ? ui.exportSize : ui.aborted, error: true });
    }
  }

  const loading = state.mode === 'loading';
  const importReady = state.mode === 'saved' || state.mode === 'corrupt';
  const storageLabel = state.mode === 'saved' && state.dirty ? ui.saving : ui[state.mode];

  return <section aria-labelledby="settings-title">
    <Link className="back-link" href="/">{copy.route.back}</Link>
    <header className="arena-intro lesson-intro"><div><h1 id="settings-title">{ui.title}</h1><p>{ui.intro}</p></div></header>
    <div className="settings-grid">
      <section className="card lesson-task">
        <div className="lesson-card-header"><h2>{ui.current}</h2><HardDrive size={20} aria-hidden="true" /></div>
        <p role="status" className={state.mode === 'saved' || loading ? 'lesson-muted' : 'lesson-review-note'}>{storageLabel}</p>
        {!loading && <dl className="settings-stats">
          <div><dt>{ui.finish}</dt><dd>{state.summary.done.length}</dd></div>
          <div><dt>{ui.active}</dt><dd>{state.summary.active.length}</dd></div>
        </dl>}
        <div className="lesson-field">
          <label htmlFor="backup-scope">{ui.exportScope}</label>
          <select id="backup-scope" value={blockId} onChange={event => setBlock(event.target.value)}>
            <option value="">{ui.exportAll}</option>
            {blocks.map(block => <option key={block.id} value={block.id}>{block.title}</option>)}
          </select>
        </div>
        <div className="lesson-actions">
          <button className="button primary" type="button" disabled={loading} onClick={exportProgress}>
            <Download size={16} aria-hidden="true" />{ui.export}
          </button>
          {state.rawBackup !== null && <button className="button" type="button" onClick={() =>
            download(state.rawBackup ?? '', 'ds100-progress-recovery.json')}>{ui.raw}</button>}
          {state.mode === 'conflict' && <button className="button" type="button" onClick={() => {
            cleanSelection(); setFeedback(null); void progressController.reload();
          }}>{ui.reload}</button>}
        </div>
      </section>
      <section className="card lesson-task">
        <div className="lesson-card-header"><h2>{ui.preview}</h2><FileUp size={20} aria-hidden="true" /></div>
        <form onSubmit={event => { event.preventDefault(); void inspect(); }}>
          <label className="lesson-field"><span>{ui.file}</span>
            <input ref={input} type="file" accept="application/json,.json" disabled={loading || busy}
              onChange={event => { setFile(event.target.files?.[0] ?? null); setPreview(null); setFeedback(null); }} />
          </label>
          <button className="button tint top-gap" type="submit" disabled={!file || loading || busy}>{ui.inspect}</button>
        </form>
        {preview && <div className="settings-preview">
          {preview.plan.partial && <p className="lesson-review-note">{ui.partial}</p>}
          {preview.plan.different && <p className="lesson-review-note">{ui.different}</p>}
          <dl>
            <div><dt>{ui.verified}</dt><dd>{preview.plan.verified}</dd></div>
            <div><dt>{ui.unverified}</dt><dd>{preview.plan.unverified}</dd></div>
            <div><dt>{ui.duplicate}</dt><dd>{preview.plan.duplicates}</dd></div>
            <div><dt>{ui.drafts}</dt><dd>{preview.plan.changedDrafts}</dd></div>
            {preview.plan.skippedDrafts > 0 && <div><dt>{ui.skippedDrafts}</dt><dd>{preview.plan.skippedDrafts}</dd></div>}
          </dl>
          {preview.plan.conflicts > 0 && <p className="lesson-review-note">{ui.collision}</p>}
          <div className="lesson-actions">
            <button className="button primary" type="button" disabled={state.mode !== 'saved' || !preview.plan.merge || busy}
              onClick={() => { void commit('merge'); }}>{ui.merge}</button>
            <button className="button" type="button" disabled={!importReady || busy || !preview.plan.replace} onClick={() => { void commit('replace'); }}>{ui.replace}</button>
            <button className="button ghost" type="button" disabled={busy} onClick={() => { cleanSelection(); setFeedback(null); }}>{ui.cancel}</button>
          </div>
        </div>}
        <div role="status">
          {feedback && <p className={`callout ${feedback.error ? 'rose' : 'green'}`}>{feedback.text}</p>}
        </div>
      </section>
    </div>
  </section>;
}
