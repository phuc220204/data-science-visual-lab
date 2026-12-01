import { describe, expect, it } from 'vitest';
import { lessonRegistry } from '@/data/lessons/registry';
import { countsFor, evaluate, evaluateAttempt, isTopicDone, revalidateEvidence, submissionFor, type PassEvidence } from '@/domain/assessment';
import { lessonMeta, variantSet } from '@/domain/lesson-content';

const review = lessonRegistry.byTopic.get(7)!;
const bundle = { ...review, lesson: { ...review.lesson, status: 'published' as const } };
const record = {
  lessonId: bundle.lesson.id, lessonRevision: bundle.lesson.revision, decision: 'approved' as const,
  coverageApproved: true, reviewedBy: 'Test fixture', reviewedOn: '2026-11-24',
  evidenceRefs: ['fixture'], competencyInventoryRef: 'fixture',
};

const requestFor = (index: number, variantIndex = 0, revealed = false) => {
  const challenge = bundle.lesson.challenges[index];
  const variant = variantSet(bundle, challenge.variantSetId)!.variants[variantIndex];
  const answer = Object.fromEntries(variant.fields.map(field => [field.id, String(field.expected)]));
  return submissionFor(bundle, challenge, variant.id, answer, revealed, `attempt.${index}.${variantIndex}`, '2026-11-24T12:00:00.000Z');
};
const pass = (index: number) => evaluateAttempt(bundle, requestFor(index), []).evidence!;

describe('deterministic assessment evidence', () => {
  it('accepts both verified variants for each required challenge', () => {
    for (let i = 0; i < bundle.lesson.challenges.length; i += 1) {
      for (const variant of [0, 1]) expect(evaluate(bundle, requestFor(i, variant)).status).toBe('passed');
    }
  });

  it.each([
    { variant: 0, q1: '3', q3: '9', range: '10', sample: '14', sampleSD: '3.42', mean: '15', count: '6' },
    { variant: 1, q1: '4', q3: '12', range: '16', sample: '33,2', sampleSD: '5.26', mean: '23', count: '6' },
  ])('revision 2 catches new-rubric misconceptions in variant $variant', testCase => {
    const mistakes = [
      { challenge: 1, field: 'q1', value: testCase.q1 },
      { challenge: 1, field: 'q3', value: testCase.q3 },
      { challenge: 1, field: 'iqr', value: testCase.range },
      { challenge: 1, field: 'population-variance', value: testCase.sample },
      { challenge: 1, field: 'sd', value: testCase.sampleSD },
      { challenge: 2, field: 'representative', value: 'mean-robust' },
      { challenge: 3, field: 'read-median', value: testCase.mean },
      { challenge: 3, field: 'read-frequency', value: testCase.count },
    ];
    for (const { challenge, field, value } of mistakes) {
      const request = requestFor(challenge, testCase.variant);
      expect(evaluate(bundle, { ...request, answer: { ...request.answer, [field]: value } })).toMatchObject({
        status: 'failed', criteria: expect.arrayContaining([{ id: field, passed: false,
          critical: true, earned: 0, possible: 1, feedback: expect.any(String) }]),
      });
    }
  });

  it('returns criterion-level failure and rejects incomplete values', () => {
    const request = requestFor(0);
    expect(evaluate(bundle, { ...request, answer: { ...request.answer, mean: '5,5' } })).toMatchObject({
      status: 'failed', score: 2,
    });
    expect(evaluate(bundle, { ...request, answer: { ...request.answer, mean: '0x6' } })).toMatchObject({
      status: 'error', code: 'INVALID_INPUT',
    });
  });

  it('rejects stale versions, foreign variants and repeated attempts', () => {
    const request = requestFor(0);
    expect(evaluate(bundle, { ...request, lessonRevision: 1 })).toMatchObject({ status: 'error', code: 'STALE' });
    expect(evaluate(bundle, { ...request, validatorVersion: 2 })).toMatchObject({ status: 'error', code: 'STALE' });
    expect(evaluate(bundle, { ...request, variantId: 'stats.spread.a' })).toMatchObject({ status: 'error', code: 'STALE' });
    expect(evaluateAttempt(bundle, request, [pass(0)]).evidence).toBeNull();
  });

  it('allows self-check after reveal and gives credit only on an unrevealed variant', () => {
    const assisted = evaluateAttempt(bundle, requestFor(0, 0, true), []);
    expect(assisted.result.status).toBe('passed');
    expect(assisted.evidence).toBeNull();
    expect(evaluateAttempt(bundle, requestFor(0, 1), []).evidence).not.toBeNull();
    expect(evaluateAttempt(review, requestFor(0), []).evidence).toBeNull();
  });

  it('requires all required challenges, all pillars and an approved current topic', () => {
    const evidence = bundle.lesson.challenges.map((_, index) => pass(index));
    const meta = lessonMeta(bundle, 'PARAMETER_SIMULATOR');
    expect(countsFor(bundle, evidence.slice(0, -1)).filter(pillar => pillar.complete)).toHaveLength(3);
    expect(isTopicDone(bundle, meta, record, evidence.slice(0, -1))).toBe(false);
    expect(isTopicDone(bundle, meta, record, evidence)).toBe(true);
    expect(isTopicDone(bundle, meta, undefined, evidence)).toBe(false);
    expect(isTopicDone(review, meta, record, evidence)).toBe(false);
    expect(isTopicDone({ ...bundle, lesson: { ...bundle.lesson, scope: 'micro_lab' } }, meta, record, evidence)).toBe(false);
    const emptyPillar = { ...bundle, lesson: { ...bundle.lesson, challenges: bundle.lesson.challenges.slice(0, 5) } };
    expect(isTopicDone(emptyPillar, meta, record, evidence)).toBe(false);
  });

  it('re-evaluates the stored answer before trusting a pass', () => {
    const evidence = pass(0);
    const forged: PassEvidence = { ...evidence, request: { ...evidence.request, answer: { ...evidence.request.answer, mean: '0' } } };
    expect(revalidateEvidence(bundle, forged, true)).toBeNull();
    expect(revalidateEvidence(bundle, { ...evidence, variantId: 'stats.center.b' }, true)).toBeNull();
    expect(revalidateEvidence(bundle, evidence, true)?.provenance).toBe('imported_revalidated');
  });
});
