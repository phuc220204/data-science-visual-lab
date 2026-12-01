import { createStore } from 'zustand/vanilla';
import type { PassEvidence } from '@/domain/assessment';
import type { RecallPrompt } from '@/domain/recall';
import type { LessonRegistry } from '@/domain/lesson-content';
import {
  advanceReview, appendMistake, byteLength, deserializeProgress, MAX_PROGRESS_BYTES, emptyProgress, markReveal, planImport, reconcileProgress, selectProgress,
  serializeProgress, updateDraft, type Draft, type ImportPlan, type Mistake, type Progress, type ProgressIdentity, type Reveal,
} from '@/domain/progress';

export const PROGRESS_KEY = 'ds100.progress.v1';
export const BACKUP_KEY = 'ds100.progress.backup';
export type StorageMode = 'loading' | 'saved' | 'memory' | 'conflict' | 'corrupt';

export interface ProgressStorage {
  read(): Promise<string | null>;
  compareAndSet(expected: string | null, next: string, backup?: string): Promise<boolean>;
}

export interface ProgressState {
  data: Progress | null;
  mode: StorageMode;
  dirty: boolean;
  rawBackup: string | null;
  generation: number;
  summary: ReturnType<typeof selectProgress>;
}
const emptySummary: ProgressState['summary'] = { done: [], active: [], latest: undefined, latestPreview: undefined, nextChallenges: {}, schedule: [] };

export function createProgressController(storage: ProgressStorage, loadRegistry: (lessonIds: readonly string[]) => Promise<LessonRegistry>) {
  const store = createStore<ProgressState>(() => ({
    data: null, mode: 'loading', dirty: false, rawBackup: null, generation: 0, summary: emptySummary,
  }));
  let registry: LessonRegistry | undefined;
  let loadingRegistry: Promise<unknown> = Promise.resolve();
  let writes: Promise<unknown> = Promise.resolve();
  const known = new Set<string>();
  let identity: ProgressIdentity | undefined;
  let rawSnapshot: string | null = null;
  let init: Promise<void> | undefined;
  let writeTimer: ReturnType<typeof setTimeout> | undefined;

  function referenced(data: Progress) {
    return [...new Set([data.drafts, data.evidence, data.reveals, data.mistakes].flatMap(rows =>
      rows.map(item => item.lessonId)))];
  }
  function catalog(ids: readonly string[]) {
    const pending = loadingRegistry.then(async () => {
      const missing = [...new Set(ids.filter(id => !known.has(id)))];
      if (!registry || missing.length) {
        const next = await loadRegistry(missing);
        if (!registry) registry = next;
        else {
          for (const [id, lesson] of next.byId) registry.byId.set(id, lesson);
          for (const [id, lesson] of next.byTopic) registry.byTopic.set(id, lesson);
          for (const [id, lesson] of next.publishedLessons) registry.publishedLessons.set(id, lesson);
          for (const [id, record] of next.publicationRecords) registry.publicationRecords.set(id, record);
        }
        for (const id of missing) known.add(id);
      }
      return registry;
    });
    loadingRegistry = pending.catch(() => {});
    return pending;
  }
  function queue<T>(work: () => Promise<T>) {
    const pending = writes.then(work);
    writes = pending.catch(() => {});
    return pending;
  }
  const summary = (data: Progress) => registry ? selectProgress(data, registry) : emptySummary;

  function cancelDebounce() {
    if (writeTimer !== undefined) clearTimeout(writeTimer);
    writeTimer = undefined;
  }

  async function hydrate(nextIdentity: ProgressIdentity, replace: boolean) {
    identity = nextIdentity;
    cancelDebounce();
    const current = store.getState();
    const data = replace || !current.data ? emptyProgress(nextIdentity) : current.data;
    let raw: string | null;
    try {
      raw = await storage.read();
    } catch {
      store.setState({ data, mode: 'memory', dirty: false, summary: summary(data), generation: current.generation + 1 });
      return;
    }
    rawSnapshot = raw;
    if (raw === null) {
      store.setState({ data, mode: 'saved', dirty: false, rawBackup: null, summary: summary(data), generation: current.generation + 1 });
      return;
    }
    let parsed: Progress;
    try {
      parsed = deserializeProgress(raw, true);
    } catch {
      store.setState({ data, mode: 'corrupt', rawBackup: raw, dirty: false, summary: summary(data), generation: current.generation + 1 });
      return;
    }
    try {
      const restored = reconcileProgress(parsed, await catalog(referenced(parsed)), nextIdentity, false).data;
      const mode = raw === await storage.read() ? 'saved' : 'conflict';
      store.setState({
        data: restored, mode, dirty: false, rawBackup: null,
        summary: summary(restored), generation: current.generation + 1,
      });
    } catch {
      store.setState({ data, mode: 'memory', rawBackup: raw, dirty: false, summary: summary(data), generation: current.generation + 1 });
    }
  }

  function start(nextIdentity: ProgressIdentity) {
    return init ??= hydrate(nextIdentity, false);
  }

  function onExternalChange() {
    return queue(async () => {
      if (store.getState().mode === 'loading') return;
      try {
        if (await storage.read() === rawSnapshot) return;
        cancelDebounce();
        store.setState({ mode: 'conflict' });
      } catch {
        store.setState({ mode: 'memory' });
      }
    });
  }

  async function savePending() {
    const current = store.getState();
    if (current.mode !== 'saved' || !current.dirty || !current.data) return;
    const data = { ...current.data, revision: current.data.revision + 1 };
    const raw = serializeProgress(data);
    if (!await storage.compareAndSet(rawSnapshot, raw)) {
      store.setState({ mode: 'conflict' });
      return;
    }
    rawSnapshot = raw;
    const latest = store.getState();
    if (latest.generation === current.generation) store.setState({ data, dirty: false });
    else if (latest.data) store.setState({ data: { ...latest.data, revision: data.revision } });
  }

  async function flush() {
    cancelDebounce();
    try {
      await queue(savePending);
    } catch {
      store.setState({ mode: 'memory' });
    }
  }

  function change(update: (data: Progress) => Progress, critical: boolean) {
    const current = store.getState();
    if (!current.data || current.mode === 'loading') return;
    const data = update(current.data);
    if (data === current.data) return;
    store.setState({ data, dirty: true, generation: current.generation + 1, summary: summary(data) });
    const pending = referenced(data).filter(id => !known.has(id));
    if (pending.length) void catalog(pending).then(() => {
      const active = store.getState().data;
      if (active) store.setState({ summary: summary(active) });
    }).catch(() => {});
    cancelDebounce();
    if (critical) void flush();
    else writeTimer = setTimeout(() => { void flush(); }, 300);
  }

  function saveEvidence(evidence: PassEvidence) {
    change(data => data.evidence.some(item => item.attemptId === evidence.attemptId ||
      (item.lessonId === evidence.lessonId && item.lessonRevision === evidence.lessonRevision &&
        item.validatorVersion === evidence.validatorVersion && item.challengeId === evidence.challengeId &&
        item.provenance !== 'imported_unverified'))
      ? data : { ...data, evidence: [...data.evidence, evidence] }, true);
  }

  async function prepare(raw: string) {
    const { data, generation } = store.getState();
    if (!data) throw new Error('not hydrated');
    const incoming = deserializeProgress(raw);
    return { plan: planImport(data, raw, await catalog([...referenced(data), ...referenced(incoming)])), generation };
  }

  async function commit(plan: ImportPlan, generation: number, method: 'merge' | 'replace') {
    try {
      return await queue(async () => {
        const current = store.getState();
        const candidate = plan[method];
        if (!candidate || !current.data || current.generation !== generation ||
            (current.mode !== 'saved' && !(current.mode === 'corrupt' && method === 'replace'))) return false;
        const data = { ...candidate, revision: current.data.revision + 1 };
        const next = serializeProgress(data);
        if (!await storage.compareAndSet(rawSnapshot, next, rawSnapshot ?? undefined)) {
          store.setState({ mode: 'conflict' });
          return false;
        }
        cancelDebounce();
        rawSnapshot = next;
        store.setState({
          data, mode: 'saved', dirty: false, rawBackup: null,
          summary: summary(data), generation: current.generation + 1,
        });
        return true;
      });
    } catch {
      return false;
    }
  }

  return {
    store, start, onExternalChange, flush, prepare, commit,
    async reload() {
      if (!identity) return;
      store.setState({ mode: 'loading' });
      await hydrate(identity, true);
    },
    saveDraft(draft: Draft) { change(data => updateDraft(data, draft), false); },
    reveal(value: Reveal) { change(data => markReveal(data, value), true); },
    saveEvidence,
    logMistake(value: Mistake) { change(data => appendMistake(data, value), true); },
    async submitRecall(prompt: RecallPrompt, variantId: string, input: string, date: Date) {
      const { scoreRecall, getRecall } = await import('@/domain/recall');
      const canonical = getRecall(prompt.topicId, prompt.lessonRevision);
      const passed = canonical ? scoreRecall(canonical, variantId, input) : null;
      if (passed !== true) return passed;
      const lessons = await catalog([`topic.${String(prompt.topicId).padStart(2, '0')}`]);
      const now = date.toISOString();
      let advanced = false;
      change(data => {
        const entry = selectProgress(data, lessons).schedule.find(item => item.topicId === prompt.topicId &&
          item.lessonRevision === prompt.lessonRevision && Date.parse(item.dueAt) <= date.getTime());
        const candidate = entry && canonical?.variants[(entry.intervalDays === 3 || entry.intervalDays === 14) ? 1 : 0].id === variantId
          ? advanceReview(data, entry, now) : data;
        advanced = candidate !== data;
        return candidate;
      }, true);
      return advanced;
    },
    export(topicIds?: number[]) {
      const { data } = store.getState();
      if (!data) return null;
      const exportedAt = new Date().toISOString();
      let snapshot = { ...data, exportedAt };
      if (topicIds) {
        const ids = new Set(topicIds.map(id => `topic.${String(id).padStart(2, '0')}`));
        snapshot = { ...snapshot, scope: { topicIds },
          evidence: data.evidence.filter(item => ids.has(item.lessonId)),
          drafts: data.drafts.filter(item => ids.has(item.lessonId)),
          reveals: data.reveals.filter(item => ids.has(item.lessonId)),
          mistakes: data.mistakes.filter(item => ids.has(item.lessonId)),
          review: data.review.filter(item => topicIds.includes(item.topicId)),
        };
      }
      const raw = serializeProgress(snapshot);
      if (byteLength(raw) > MAX_PROGRESS_BYTES) throw new Error('size');
      return raw;
    },
  };
}
