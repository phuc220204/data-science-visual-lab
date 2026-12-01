import { z } from 'zod';
import { IdSchema, PillarSchema } from './curriculum/schema';
import type { Challenge, PublicationRecord, TopicContentMeta } from './curriculum/types';
import { variantSet, type Field, type LessonBundle, type Variant } from './lesson-content';
import { ArtifactSchema, assessArtifact } from './lab-exercise';
import { RuntimeResponseSchema, type RuntimeSuccess } from './code-lab';

const FieldsAnswerSchema = z.record(IdSchema, z.string().max(120))
  .refine(answer => Object.keys(answer).length <= 20);
const ArtifactAnswerSchema = z.object({
  kind: z.literal('artifact'), fields: FieldsAnswerSchema, artifact: ArtifactSchema,
}).strict();
export const StructuredAnswerSchema = z.union([ArtifactAnswerSchema, FieldsAnswerSchema]);
export type StructuredAnswer = z.infer<typeof StructuredAnswerSchema>;
type FieldsAnswer = z.infer<typeof FieldsAnswerSchema>;
type ArtifactAnswer = z.infer<typeof ArtifactAnswerSchema>;

export function isArtifactAnswer(answer: StructuredAnswer): answer is ArtifactAnswer {
  return answer.kind === 'artifact' && typeof answer.artifact === 'object';
}

export function fieldsOf(answer: StructuredAnswer): FieldsAnswer {
  return isArtifactAnswer(answer) ? answer.fields : answer;
}

export const EvaluationRequestSchema = z.object({
  attemptId: IdSchema.max(100), lessonId: IdSchema, lessonRevision: z.int().positive(),
  challengeId: IdSchema, variantId: IdSchema, validatorId: IdSchema,
  validatorVersion: z.int().positive(), submittedAt: z.iso.datetime(),
  solutionRevealed: z.boolean(), answer: StructuredAnswerSchema,
}).strict();
export type EvaluationRequest = z.infer<typeof EvaluationRequestSchema>;

const CriteriaSchema = z.object({
  id: IdSchema, passed: z.boolean(), critical: z.literal(true),
  earned: z.int().min(0).max(1), possible: z.literal(1), feedback: z.string(),
}).strict();
const ScoredResultSchema = z.object({
  status: z.enum(['passed', 'failed']), attemptId: IdSchema, challengeId: IdSchema,
  criteria: z.array(CriteriaSchema).min(1).max(20), score: z.int().nonnegative(),
  maxScore: z.int().positive(), validatorVersion: z.int().positive(),
}).strict();

export const PassEvidenceSchema = z.object({
  id: IdSchema, attemptId: IdSchema, lessonId: IdSchema, lessonRevision: z.int().positive(),
  challengeId: IdSchema, variantId: IdSchema, validatorId: IdSchema,
  validatorVersion: z.int().positive(), result: ScoredResultSchema,
  request: EvaluationRequestSchema,
  provenance: z.enum(['local', 'imported_unverified', 'imported_revalidated']),
}).strict();

type Criterion = z.infer<typeof CriteriaSchema>;
type ScoredResult = z.infer<typeof ScoredResultSchema>;
export type PassEvidence = z.infer<typeof PassEvidenceSchema>;
export type EvaluationResult = ScoredResult | {
  status: 'error'; attemptId: string;
  code: 'INVALID_INPUT' | 'UNSUPPORTED' | 'TIMEOUT' | 'STALE' | 'INTERNAL';
  message: string;
};

const errors = {
  INVALID_INPUT: 'Hãy nhập đủ các giá trị hợp lệ rồi thử lại.',
  UNSUPPORTED: 'Thử thách hoặc bộ chấm này chưa được hỗ trợ.',
  STALE: 'Phiên bản thử thách đã thay đổi. Hãy mở lại bài.',
  TIMEOUT: 'Chấm bài quá thời gian. Hãy thử lại.',
  INTERNAL: 'Bộ chấm gặp lỗi. Câu trả lời vẫn có thể nộp lại.',
} as const;

function error(attemptId: string, code: keyof typeof errors): EvaluationResult {
  return { status: 'error', attemptId, code, message: errors[code] };
}

export function resolveVariant(bundle: LessonBundle, challenge: Challenge, variantId: string) {
  const set = variantSet(bundle, challenge.variantSetId);
  if (set?.fixtureRef !== challenge.validator.fixtureRef) return undefined;
  return set?.variants.find(variant => variant.id === variantId);
}

export function parseDecimal(input: string): number | null {
  const normalized = input.trim().replace(',', '.');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

export function matchField(field: Field, input: string): boolean | null {
  if (field.kind === 'choice') {
    return field.options.some(option => option.id === input) ? input === field.expected : null;
  }
  const value = parseDecimal(input);
  return value === null ? null : Math.abs(value - field.expected) <= field.tolerance + 1e-12;
}

function evaluateFields(variant: Variant, answer: FieldsAnswer): Criterion[] | null {
  if (Object.keys(answer).length !== variant.fields.length) return null;
  const criteria: Criterion[] = [];
  for (const field of variant.fields) {
    if (!Object.hasOwn(answer, field.id)) return null;
    const passed = matchField(field, answer[field.id]);
    if (passed === null) return null;
    criteria.push({
      id: field.id, passed, earned: passed ? 1 : 0, possible: 1, critical: true,
      feedback: passed ? 'Đạt.' : field.feedback,
    });
  }
  return criteria;
}

type Validator = (variant: Variant, answer: StructuredAnswer) => Criterion[] | null;

const scoreArtifact: Validator = (variant, answer) => {
  if (!isArtifactAnswer(answer) || !variant.exercise) return null;
  const fields = evaluateFields(variant, answer.fields);
  if (!fields) return null;
  const passed = assessArtifact(variant.exercise, answer.artifact);
  return [...fields, {
    id: 'lab-artifact', passed, critical: true, earned: passed ? 1 : 0, possible: 1,
    feedback: passed ? 'Kết quả đạt yêu cầu.' : variant.exercise.feedback,
  }];
};

const validators = new Map<string, Validator>([
  ['structured.fields:1', (variant, answer) =>
    !isArtifactAnswer(answer) && !variant.exercise ? evaluateFields(variant, answer) : null],
  ['engine.artifact:1', (variant, answer) => variant.exercise?.kind === 'code' ? null : scoreArtifact(variant, answer)],
  ['runtime.code:1', (variant, answer) => variant.exercise?.kind === 'code' ? scoreArtifact(variant, answer) : null],
]);

export function evaluate(bundle: LessonBundle, input: unknown): EvaluationResult {
  const parsed = EvaluationRequestSchema.safeParse(input);
  if (!parsed.success) return error('', 'INVALID_INPUT');
  const request = parsed.data;
  const { attemptId, challengeId, validatorVersion } = request;
  if (request.lessonId !== bundle.lesson.id || request.lessonRevision !== bundle.lesson.revision) {
    return error(attemptId, 'STALE');
  }
  const challenge = bundle.lesson.challenges.find(item => item.id === challengeId);
  if (!challenge) return error(attemptId, 'UNSUPPORTED');
  if (challenge.validator.version !== validatorVersion || challenge.validator.id !== request.validatorId) {
    return error(attemptId, 'STALE');
  }
  const variant = resolveVariant(bundle, challenge, request.variantId);
  if (!variant) return error(attemptId, 'STALE');
  const key = `${request.validatorId}:${validatorVersion}`;
  const validator = validators.get(key);
  if (!validator) return error(attemptId, 'UNSUPPORTED');
  try {
    const criteria = validator(variant, request.answer);
    if (!criteria) return error(attemptId, 'INVALID_INPUT');
    return {
      status: criteria.every(item => item.passed) ? 'passed' : 'failed',
      attemptId, challengeId, validatorVersion, criteria,
      score: criteria.reduce((sum, item) => sum + item.earned, 0), maxScore: criteria.length,
    };
  } catch {
    return error(attemptId, 'INTERNAL');
  }
}

export function submissionFor(
  bundle: LessonBundle, challenge: Challenge, variantId: string,
  answer: StructuredAnswer, revealed: boolean, attemptId: string, submittedAt: string,
): EvaluationRequest {
  return {
    attemptId, lessonId: bundle.lesson.id, lessonRevision: bundle.lesson.revision,
    challengeId: challenge.id, variantId, validatorId: challenge.validator.id,
    validatorVersion: challenge.validator.version, solutionRevealed: revealed,
    submittedAt, answer: structuredClone(answer),
  };
}

function evidenceFor(
  request: EvaluationRequest, result: ScoredResult, provenance: PassEvidence['provenance'],
): PassEvidence {
  const { attemptId, lessonId, lessonRevision, challengeId, variantId, validatorId, validatorVersion } = request;
  return {
    id: `pass.${attemptId}`, attemptId, lessonId, lessonRevision, challengeId, variantId,
    validatorId, validatorVersion, result, request, provenance,
  };
}

export function evaluateAttempt(bundle: LessonBundle, request: EvaluationRequest, existing: readonly PassEvidence[], runtime?: RuntimeSuccess) {
  if (existing.some(item => item.attemptId === request.attemptId)) {
    return { result: error(request.attemptId, 'STALE'), evidence: null };
  }
  if (request.validatorId === 'runtime.code') {
    const response = RuntimeResponseSchema.safeParse(runtime);
    const challenge = bundle.lesson.challenges.find(item => item.id === request.challengeId);
    const exercise = challenge && resolveVariant(bundle, challenge, request.variantId)?.exercise;
    if (!response.success || response.data.status !== 'success' || response.data.id !== request.attemptId ||
        exercise?.kind !== 'code' || !isArtifactAnswer(request.answer) || request.answer.artifact.kind !== 'code') {
      return { result: error(request.attemptId, 'INVALID_INPUT'), evidence: null };
    }
    request = { ...request, answer: { ...request.answer, artifact: {
      kind: 'code', source: request.answer.artifact.source, report: { caseId: exercise.lab.id, outputs: response.data.outputs },
    } } };
  }
  const result = evaluate(bundle, request);
  const evidence = result.status === 'passed' && !request.solutionRevealed && bundle.lesson.status === 'published'
    ? evidenceFor(request, result, 'local') : null;
  return { result, evidence };
}

export function matchesCurrentEvidence(bundle: LessonBundle, evidence: PassEvidence): boolean {
  const { request } = evidence;
  const challenge = bundle.lesson.challenges.find(item => item.id === evidence.challengeId);
  return evidence.id === `pass.${request.attemptId}` && evidence.attemptId === request.attemptId &&
    evidence.lessonId === request.lessonId && evidence.lessonId === bundle.lesson.id &&
    evidence.lessonRevision === request.lessonRevision && evidence.lessonRevision === bundle.lesson.revision &&
    evidence.challengeId === request.challengeId && evidence.variantId === request.variantId &&
    evidence.validatorId === request.validatorId && evidence.validatorId === challenge?.validator.id &&
    evidence.validatorVersion === request.validatorVersion && evidence.validatorVersion === challenge?.validator.version &&
    !request.solutionRevealed && Boolean(challenge && resolveVariant(bundle, challenge, evidence.variantId));
}

export function revalidateEvidence(bundle: LessonBundle, candidate: PassEvidence, imported: boolean): PassEvidence | null {
  if (!matchesCurrentEvidence(bundle, candidate) || candidate.provenance === 'imported_unverified' ||
      bundle.lesson.status !== 'published') return null;
  const { request } = candidate;
  if (imported && request.validatorId === 'runtime.code') return null;
  const result = evaluate(bundle, request);
  if (result.status !== 'passed') return null;
  return evidenceFor(request, result, imported ? 'imported_revalidated' : candidate.provenance);
}

export function countsFor(bundle: LessonBundle, evidence: readonly PassEvidence[]) {
  const passed = new Set(evidence.filter(item =>
    item.provenance !== 'imported_unverified' && matchesCurrentEvidence(bundle, item) &&
    item.result.status === 'passed' && item.result.attemptId === item.attemptId &&
    item.result.challengeId === item.challengeId && item.result.validatorVersion === item.validatorVersion &&
    item.result.criteria.length > 0 && item.result.criteria.every(entry => entry.passed) &&
    evaluate(bundle, item.request).status === 'passed',
  ).map(item => item.challengeId));
  return PillarSchema.options.map(pillar => {
    const required = bundle.lesson.challenges.filter(challenge => challenge.pillar === pillar && challenge.required);
    const count = required.filter(challenge => passed.has(challenge.id)).length;
    return { pillar, required: required.length, passed: count, complete: required.length > 0 && count === required.length };
  });
}

export function isTopicDone(
  bundle: LessonBundle, topic: TopicContentMeta, record: PublicationRecord | undefined,
  evidence: readonly PassEvidence[],
): boolean {
  const { lesson } = bundle;
  return lesson.scope === 'topic' && lesson.status === 'published' &&
    topic.status === 'published' && topic.lessonRef === lesson.id && topic.revision === lesson.revision &&
    record?.lessonId === lesson.id && record.lessonRevision === lesson.revision && record.decision === 'approved' &&
    record.coverageApproved && record.evidenceRefs.length > 0 &&
    countsFor(bundle, evidence).every(pillar => pillar.complete);
}
