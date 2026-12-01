import { expect, it } from 'vitest';
import { lessonRegistry } from '@/data/lessons/registry';
import { evaluateAttempt, submissionFor, evaluate, revalidateEvidence } from '@/domain/assessment';
import { referenceArtifact } from '@/domain/lab-exercise';
import { variantSet } from '@/domain/lesson-content';

const timestamp = '2026-11-25T12:00:00Z';

it.each([...lessonRegistry.byTopic.keys()])('tests every required variant and review gate of topic %i', topic => {
  const bundle = lessonRegistry.byTopic.get(topic)!;
  for (const challenge of bundle.lesson.challenges) {
    for (const variant of variantSet(bundle, challenge.variantSetId)!.variants) {
      const fields = Object.fromEntries(variant.fields.map(field => [field.id, String(field.expected)]));
      const answer = variant.exercise ? { kind: 'artifact' as const, fields, artifact: referenceArtifact(variant.exercise) } : fields;
      const request = submissionFor(bundle, challenge, variant.id, answer, false, variant.id, timestamp);
      expect(evaluate(bundle, request), variant.id).toMatchObject({ status: 'passed' });
      expect(evaluateAttempt(bundle, request, []).evidence).toBeNull();
      if (variant.exercise) {
        expect(evaluate(bundle, { ...request, answer: fields }), variant.id).toMatchObject({ status: 'error', code: 'INVALID_INPUT' });
      }
    }
  }
});

it('binds runtime outcomes to a live attempt and archives them on import without running code', () => {
  const review = lessonRegistry.byTopic.get(1)!;
  const bundle = { ...review, lesson: { ...review.lesson, status: 'published' as const } };
  const challenge = bundle.lesson.challenges.find(challenge => challenge.validator.id === 'runtime.code')!;
  const variant = variantSet(bundle, challenge.variantSetId)!.variants[0];
  if (variant.exercise?.kind !== 'code') throw new Error('fixture');
  const artifact = referenceArtifact(variant.exercise);
  if (artifact.kind !== 'code' || !artifact.report) throw new Error('fixture');
  const request = submissionFor(bundle, challenge, variant.id, { kind: 'artifact', fields: {}, artifact },
    false, 'runtime.current', timestamp);
  expect(evaluateAttempt(bundle, request, []).evidence).toBeNull();
  expect(evaluateAttempt(bundle, request, [], { id: 'runtime.stale', status: 'success',
    outputs: artifact.report.outputs, stdout: '' }).evidence).toBeNull();
  const evidence = evaluateAttempt(bundle, request, [], {
    id: request.attemptId, status: 'success', outputs: artifact.report.outputs, stdout: '',
  }).evidence!;
  expect(revalidateEvidence(bundle, evidence, false)?.provenance).toBe('local');
  expect(revalidateEvidence(bundle, evidence, true)).toBeNull();
});

it('cannot revalidate verified output after the stored graph is replaced with the risky starter', () => {
  const raw = lessonRegistry.byTopic.get(20)!;
  const lesson = { ...raw, lesson: { ...raw.lesson, status: 'published' as const } };
  const challenge = lesson.lesson.challenges[0];
  const variant = variantSet(lesson, challenge.variantSetId)!.variants[0];
  if (variant.exercise?.kind !== 'pipeline') throw new Error('Expected pipeline task');
  const fields = Object.fromEntries(variant.fields.map(field => [field.id, String(field.expected)]));
  const request = submissionFor(lesson, challenge, variant.id,
    { kind: 'artifact', fields, artifact: variant.exercise.solution }, false, 'trial.graph', timestamp);
  const pass = evaluateAttempt(lesson, request, []).evidence!;
  expect(revalidateEvidence(lesson, pass, true)?.provenance).toBe('imported_revalidated');
  expect(revalidateEvidence(lesson, { ...pass, request: {
    ...request, answer: { kind: 'artifact', fields, artifact: variant.exercise.lab.initial },
  } }, true)).toBeNull();
});
