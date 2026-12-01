import { describe, expect, it } from 'vitest';
import { evaluateAttempt, submissionFor } from '@/domain/assessment';
import { createLessonRegistry, variantSet } from '@/domain/lesson-content';
import { MAX_PROGRESS_BYTES, advanceReview, deserializeProgress, emptyProgress, planImport, reconcileProgress, selectProgress, type Draft } from '@/domain/progress';
import { createProgressController } from '@/repositories/progress-controller';
import { lessonRegistry } from '@/data/lessons/registry';

const identity = { curriculumVersion: '1.0.0', sourceSha256: 'f'.repeat(64) };
const review = lessonRegistry.byTopic.get(7)!;
const bundle = { ...review, lesson: { ...review.lesson, status: 'published' as const } };
const registry = createLessonRegistry([bundle], [{
  lessonId: bundle.lesson.id, lessonRevision: bundle.lesson.revision, decision: 'approved', coverageApproved: true,
  reviewedBy: 'Test fixture', reviewedOn: '2026-11-24',
  evidenceRefs: ['fixture'], competencyInventoryRef: 'fixture',
}]);
const at = '2026-11-24T12:00:00.000Z';
const evidence = bundle.lesson.challenges.map((challenge, index) => {
  const variant = variantSet(bundle, challenge.variantSetId)!.variants[0];
  const answer = Object.fromEntries(variant.fields.map(field => [field.id, String(field.expected)]));
  return evaluateAttempt(bundle, submissionFor(bundle, challenge, variant.id, answer, false, `try.${index}`, at), []).evidence!;
});
const draft: Draft = {
  lessonId: bundle.lesson.id, lessonRevision: bundle.lesson.revision, challengeId: 'stats.center',
  variantId: 'stats.center.a', answer: { mean: '6' }, updatedAt: at,
};

function setup(initial: string | null = null) {
  let current = initial;
  let backup: string | null = null;
  let quota = false;
  const controller = createProgressController({
    read: async () => current,
    compareAndSet: async (expected, value, saved) => {
      if (quota) throw new Error('Quota exceeded');
      if (expected !== current) return false;
      if (saved !== undefined) backup = saved;
      current = value;
      return true;
    },
  }, async () => registry);
  return {
    controller,
    raw: () => current,
    backup: () => backup,
    setQuota: () => { quota = true; },
    external: (raw: string) => { current = raw; void controller.onExternalChange(); },
  };
}

describe('versioned progress and atomic import', () => {
  it('validates size, versions, duplicates and rejects a standalone DONE flag', () => {
    const current = emptyProgress(identity);
    for (const item of ['{', JSON.stringify({ ...current, schemaVersion: 4 }),
      JSON.stringify({ ...current, isDone: true }), JSON.stringify({ ...current, drafts: [draft, draft] }),
      'x'.repeat(MAX_PROGRESS_BYTES + 1)]) {
      expect(() => deserializeProgress(item)).toThrow();
    }
  });

  it('migrates V1 and seats a due schedule only after valid completion', () => {
    const { mistakes, ...current } = { ...emptyProgress(identity), evidence };
    expect(mistakes).toEqual([]);
    const migrated = deserializeProgress(JSON.stringify({ ...current, schemaVersion: 1 }));
    expect(migrated).toMatchObject({ schemaVersion: 3, review: [], mistakes: [] });
    const initial = selectProgress(migrated, registry).schedule[0];
    expect(initial).toMatchObject({ topicId: 7, lessonRevision: 2, intervalDays: 1 });
    expect(selectProgress({ ...migrated, evidence: evidence.slice(1) }, registry).schedule).toEqual([]);
    expect(advanceReview(migrated, initial, at)).toBe(migrated);
    let data = migrated;
    let entry = initial;
    for (const intervalDays of [3, 7, 14, 14]) {
      data = advanceReview(data, entry, entry.dueAt);
      entry = selectProgress(data, registry).schedule[0];
      expect(entry.intervalDays).toBe(intervalDays);
      expect(selectProgress(data, registry).done).toEqual([7]);
    }
  });

  it('archives stale, revealed and tampered answers before selecting mastery', () => {
    const data = emptyProgress(identity);
    const tampered = { ...evidence[0], request: { ...evidence[0].request, answer: { ...evidence[0].request.answer, mean: '0' } } };
    const stale = { ...evidence[1], validatorVersion: 2 };
    const reveal = {
      lessonId: evidence[2].lessonId, lessonRevision: bundle.lesson.revision, challengeId: evidence[2].challengeId,
      variantId: evidence[2].variantId, revealedAt: '2026-11-24T11:59:59.999Z',
    };
    const invalid = reconcileProgress({
      ...data, evidence: [tampered, stale, evidence[2], ...evidence.slice(3)], reveals: [reveal],
      drafts: [{ ...draft, lessonRevision: 1 }],
    }, registry, identity, true);
    expect(invalid.unverified).toBe(3);
    expect(invalid.skippedDrafts).toBe(1);
    expect(selectProgress(invalid.data, registry).done).toEqual([]);
    expect(selectProgress(reconcileProgress({ ...data, evidence }, registry, identity, true).data, registry).done).toEqual([7]);
  });

  it('archives a genuine revision 1 pass and does not complete revision 2 with it', () => {
    const previousBundle = { ...bundle, lesson: { ...bundle.lesson, revision: 1 } };
    const challenge = previousBundle.lesson.challenges.find(item => item.id === 'stats.center')!;
    const oldRequest = submissionFor(previousBundle, challenge, 'stats.center.a',
      { mean: '6', median: '4', mode: '3' }, false, 'legacy.center', at);
    const oldPass = evaluateAttempt(previousBundle, oldRequest, []).evidence;
    expect(oldPass?.lessonRevision).toBe(1);

    const current = emptyProgress(identity);
    const importPlan = planImport(current, JSON.stringify({
      ...current, evidence: [oldPass, ...evidence.slice(1)],
      drafts: [{ ...draft, lessonRevision: 1 }],
    }), registry);
    expect(importPlan).toMatchObject({ verified: 6, unverified: 1, skippedDrafts: 1 });
    expect(importPlan.merge?.evidence[0]).toMatchObject({ lessonRevision: 1, provenance: 'imported_unverified' });
    expect(selectProgress(importPlan.merge!, registry).done).toEqual([]);
  });

  it('merges idempotently and refuses an equal ID with a different request', () => {
    const current = { ...emptyProgress(identity), evidence };
    const plan = planImport(current, JSON.stringify(current), registry);
    expect(plan).toMatchObject({ duplicates: evidence.length, conflicts: 0 });
    expect(plan.merge?.evidence).toHaveLength(evidence.length);
    const conflict = { ...evidence[0], request: { ...evidence[0].request, submittedAt: '2026-11-24T12:01:00.000Z' } };
    expect(planImport(current, JSON.stringify({ ...current, evidence: [conflict] }), registry)).toMatchObject({
      conflicts: 1, merge: null,
    });
  });

  it('rehydrates drafts and quarantines a stale tab without clobbering its successor', async () => {
    const env = setup();
    const { controller } = env;
    await controller.start(identity);
    controller.saveDraft(draft);
    await controller.flush();
    const reopened = setup(env.raw());
    await reopened.controller.start(identity);
    expect(reopened.controller.store.getState().data?.drafts).toEqual([draft]);
    const raw = JSON.stringify({ ...emptyProgress(identity), revision: 2 });
    env.external(raw);
    controller.saveDraft({ ...draft, answer: { mean: '7' } });
    await controller.flush();
    expect(controller.store.getState().mode).toBe('conflict');
    expect(env.raw()).toBe(raw);
    await controller.reload();
    expect(controller.store.getState().data?.drafts).toEqual([]);
  });

  it('keeps the corrupt payload and the quota-failed draft recoverable', async () => {
    const env = setup('{');
    await env.controller.start(identity);
    expect(env.controller.store.getState()).toMatchObject({ mode: 'corrupt', rawBackup: '{' });
    const raw = JSON.stringify(emptyProgress(identity));
    const prepared = await env.controller.prepare(raw);
    expect(await env.controller.commit(prepared.plan, prepared.generation, 'merge')).toBe(false);
    expect(env.raw()).toBe('{');
    expect(await env.controller.commit(prepared.plan, prepared.generation, 'replace')).toBe(true);
    expect(env.backup()).toBe('{');
    env.setQuota();
    env.controller.saveDraft(draft);
    await env.controller.flush();
    expect(env.controller.store.getState().mode).toBe('memory');
    expect(deserializeProgress(env.controller.export()!).drafts).toEqual([draft]);
    expect(deserializeProgress(env.raw()!).drafts).toEqual([]);
  });

  it('changes nothing before confirmation and rejects an out-of-date preview', async () => {
    const env = setup();
    await env.controller.start(identity);
    const raw = JSON.stringify({ ...emptyProgress(identity), evidence });
    const preview = await env.controller.prepare(raw);
    expect(env.raw()).toBeNull();
    expect(env.controller.store.getState().summary.done).toEqual([]);
    env.controller.saveDraft(draft);
    await env.controller.flush();
    expect(await env.controller.commit(preview.plan, preview.generation, 'merge')).toBe(false);
    const fresh = await env.controller.prepare(raw);
    expect(await env.controller.commit(fresh.plan, fresh.generation, 'merge')).toBe(true);
    expect(env.controller.store.getState().summary.done).toEqual([7]);
  });
});
