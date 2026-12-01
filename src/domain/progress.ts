import { z } from 'zod';
import { IdSchema, PriorityTierSchema } from './curriculum/schema';
import { fieldsOf, isArtifactAnswer, isTopicDone, PassEvidenceSchema, resolveVariant, revalidateEvidence, StructuredAnswerSchema, type PassEvidence } from './assessment';
import { lessonMeta, type LessonRegistry } from './lesson-content';
import { validArtifactDraft } from './lab-exercise';

export const MAX_PROGRESS_BYTES = 32 * 1024 * 1024;
const IdentitySchema = z.object({
  curriculumVersion: z.string().min(1).max(80), sourceSha256: z.string().regex(/^[a-f0-9]{64}$/),
}).strict();
export type ProgressIdentity = z.infer<typeof IdentitySchema>;

const VariantAddressSchema = z.object({
  lessonId: IdSchema, lessonRevision: z.int().positive(), challengeId: IdSchema, variantId: IdSchema,
}).strict();
const DraftSchema = VariantAddressSchema.extend({ answer: StructuredAnswerSchema, updatedAt: z.iso.datetime() });
const RevealSchema = VariantAddressSchema.extend({ revealedAt: z.iso.datetime() });

const ReviewSchema = z.object({
  topicId: z.int().min(1).max(100), lessonRevision: z.int().positive(),
  dueAt: z.iso.datetime(), intervalDays: z.union([z.literal(1), z.literal(3), z.literal(7), z.literal(14)]),
  lastReviewedAt: z.iso.datetime(),
}).strict();
const MistakeSchema = VariantAddressSchema.extend({
  attemptId: IdSchema, occurredAt: z.iso.datetime(), criteria: z.array(IdSchema).min(1).max(20),
  preview: z.boolean(),
});
const V1ProgressSchema = IdentitySchema.extend({
  schemaVersion: z.literal(1),
  exportedAt: z.iso.datetime().nullable(),
  revision: z.int().nonnegative().max(Number.MAX_SAFE_INTEGER - 1),
  evidence: z.array(PassEvidenceSchema).max(500),
  drafts: z.array(DraftSchema).max(500),
  reveals: z.array(RevealSchema).max(1000),
  review: z.array(z.object({
    topicId: z.int().min(1).max(100), dueAt: z.iso.datetime(), intervalDays: z.int().positive(),
    lastReviewedAt: z.iso.datetime().nullable(),
  }).strict()).max(100),
  preferences: z.object({ priority: z.array(PriorityTierSchema).max(3), reducedMotion: z.boolean() }).strict(),
});

const V2ProgressSchema = V1ProgressSchema.extend({
  schemaVersion: z.literal(2),
  review: z.array(ReviewSchema).max(100),
  mistakes: z.array(MistakeSchema).max(300),
}).strict();

export const ProgressSchema = V2ProgressSchema.extend({
  schemaVersion: z.literal(3),
  evidence: z.array(PassEvidenceSchema),
  drafts: z.array(DraftSchema),
  reveals: z.array(RevealSchema),
  scope: z.object({ topicIds: z.array(z.int().min(1).max(100)).min(1).max(100) }).strict().optional(),
}).strict();

export type Review = z.infer<typeof ReviewSchema>;
export type Mistake = z.infer<typeof MistakeSchema>;
export type VariantAddress = z.infer<typeof VariantAddressSchema>;
export type Draft = z.infer<typeof DraftSchema>;
export type Reveal = z.infer<typeof RevealSchema>;
export type Progress = z.infer<typeof ProgressSchema>;

export function emptyProgress(identity: ProgressIdentity): Progress {
  return {
    ...identity, schemaVersion: 3, exportedAt: null, revision: 0,
    evidence: [], drafts: [], reveals: [], review: [], mistakes: [],
    preferences: { priority: ['Bắt buộc'], reducedMotion: false },
  };
}

export function variantKey(address: VariantAddress): string {
  return [address.lessonId, address.lessonRevision, address.challengeId, address.variantId].join('|');
}

export function byteLength(raw: string): number {
  return new TextEncoder().encode(raw).length;
}

export function deserializeProgress(raw: string, local = false): Progress {
  if (!local && (raw.length > MAX_PROGRESS_BYTES || byteLength(raw) > MAX_PROGRESS_BYTES)) throw new Error('size');
  const candidate: unknown = JSON.parse(raw);
  const version = candidate && typeof candidate === 'object' && 'schemaVersion' in candidate
    ? candidate.schemaVersion : undefined;
  // V1 had no scheduling workflow and no revision-specific review record.
  const migrated = version === 1
    ? { ...V1ProgressSchema.parse(candidate), schemaVersion: 3, review: [], mistakes: [] }
    : version === 2 ? { ...V2ProgressSchema.parse(candidate), schemaVersion: 3 } : candidate;
  const progress = ProgressSchema.parse(migrated);
  if (progress.scope) {
    const allowed = new Set(progress.scope.topicIds.map(id => `topic.${String(id).padStart(2, '0')}`));
    if ([progress.evidence, progress.drafts, progress.reveals, progress.mistakes].some(rows =>
      rows.some(item => !allowed.has(item.lessonId))) || progress.review.some(item => !progress.scope!.topicIds.includes(item.topicId))) {
      throw new Error('record outside backup scope');
    }
  }
  const distinct = (keys: readonly string[]) => new Set(keys).size === keys.length;
  if (!distinct(progress.evidence.map(item => item.id)) || !distinct(progress.evidence.map(item => item.attemptId)) ||
      !distinct(progress.reveals.map(variantKey)) || !distinct(progress.drafts.map(variantKey)) ||
      !distinct(progress.review.map(item => String(item.topicId))) || !distinct(progress.mistakes.map(item => item.attemptId))) {
    throw new Error('duplicate progress records');
  }
  return progress;
}

export function serializeProgress(data: Progress): string {
  return JSON.stringify(ProgressSchema.parse(data));
}

function currentVariant(registry: LessonRegistry, address: VariantAddress) {
  const bundle = registry.byId.get(address.lessonId);
  if (!bundle || bundle.lesson.revision !== address.lessonRevision) return undefined;
  const challenge = bundle.lesson.challenges.find(item => item.id === address.challengeId);
  return challenge ? resolveVariant(bundle, challenge, address.variantId) : undefined;
}

function validDraft(registry: LessonRegistry, draft: Draft): boolean {
  const variant = currentVariant(registry, draft);
  if (!variant) return false;
  if (isArtifactAnswer(draft.answer) && (!variant.exercise || !validArtifactDraft(variant.exercise, draft.answer.artifact))) return false;
  return Object.entries(fieldsOf(draft.answer)).every(([id, value]) => {
    const field = variant.fields.find(item => item.id === id);
    return field?.kind === 'number' || (field?.kind === 'choice' &&
      (value === '' || field.options.some(option => option.id === value)));
  });
}

export function reconcileProgress(
  progress: Progress, registry: LessonRegistry, identity: ProgressIdentity, imported: boolean,
) {
  const reveals = progress.reveals.filter(reveal => currentVariant(registry, reveal));
  const revealedAt = new Map(reveals.map(reveal => [variantKey(reveal), Date.parse(reveal.revealedAt)]));
  let verified = 0;
  const evidence = progress.evidence.map((candidate): PassEvidence => {
    const bundle = registry.byId.get(candidate.lessonId);
    const earliestReveal = revealedAt.get(variantKey(candidate)) ?? Infinity;
    const valid = bundle && Date.parse(candidate.request.submittedAt) < earliestReveal
      ? revalidateEvidence(bundle, candidate, imported) : null;
    if (valid) {
      verified += 1;
      return valid;
    }
    return { ...candidate, provenance: 'imported_unverified' };
  });
  const drafts = progress.drafts.filter(draft => validDraft(registry, draft));
  const mistakes = progress.mistakes.filter(item => {
    const variant = currentVariant(registry, item);
    const bundle = registry.byId.get(item.lessonId);
    return Boolean(variant && bundle && item.preview === (bundle.lesson.status !== 'published') &&
      item.criteria.every(id => variant.fields.some(field => field.id === id) || (id === 'lab-artifact' && variant.exercise)));
  });
  const current = { ...progress, curriculumVersion: identity.curriculumVersion, sourceSha256: identity.sourceSha256,
    evidence, drafts, reveals, mistakes };
  const done = new Set(selectProgress(current, registry).done);
  const review = progress.review.filter(item => done.has(item.topicId) &&
    registry.byTopic.get(item.topicId)?.lesson.revision === item.lessonRevision);
  return {
    data: { ...current, review },
    verified, unverified: evidence.length - verified,
    skippedDrafts: progress.drafts.length - drafts.length + progress.reveals.length - reveals.length,
    different: progress.curriculumVersion !== identity.curriculumVersion || progress.sourceSha256 !== identity.sourceSha256,
  };
}

export function selectProgress(data: Progress, registry: LessonRegistry) {
  const done: number[] = [];
  const active: number[] = [];
  let latest: { topicId: number; draft: Draft } | undefined;
  let latestPreview: { topicId: number; draft: Draft } | undefined;
  const nextChallenges: Record<number, string> = {};
  const schedule: Review[] = [];
  for (const bundle of registry.byTopic.values()) {
    const { lesson } = bundle;
    if (lesson.status !== 'published') {
      if (lesson.status === 'review' || lesson.status === 'draft') {
        for (const draft of data.drafts.filter(draft => draft.lessonId === lesson.id && validDraft(registry, draft))) {
          if (!latestPreview || Date.parse(draft.updatedAt) > Date.parse(latestPreview.draft.updatedAt)) latestPreview = { topicId: lesson.topicId, draft };
        }
      }
      continue;
    }
    const record = registry.publicationRecords.get(lesson.id);
    if (isTopicDone(bundle, lessonMeta(bundle, lesson.game.type), record, data.evidence)) {
      done.push(lesson.topicId);
      const completed = data.evidence.filter(item => item.lessonId === lesson.id && item.lessonRevision === lesson.revision &&
        item.provenance !== 'imported_unverified').map(item => item.request.submittedAt).sort().at(-1);
      const reviewed = data.review.find(item => item.topicId === lesson.topicId && item.lessonRevision === lesson.revision &&
        completed && Date.parse(item.lastReviewedAt) >= Date.parse(completed));
      if (reviewed) schedule.push(reviewed);
      else if (completed) schedule.push({ topicId: lesson.topicId, lessonRevision: lesson.revision,
        intervalDays: 1, dueAt: afterLocalDays(completed, 1), lastReviewedAt: completed });
    } else {
      const currentEvidence = data.evidence.filter(item => item.lessonId === lesson.id && item.lessonRevision === lesson.revision &&
        item.provenance !== 'imported_unverified');
      const passed = new Set(currentEvidence.map(item => item.challengeId));
      const next = lesson.challenges.find(item => item.required && !passed.has(item.id));
      if (next) nextChallenges[lesson.topicId] = next.id;
      const drafts = data.drafts.filter(draft => draft.lessonId === lesson.id && validDraft(registry, draft) &&
        !data.reveals.some(reveal => variantKey(reveal) === variantKey(draft)));
      if (drafts.length || currentEvidence.length) active.push(lesson.topicId);
      for (const draft of drafts.filter(draft => !passed.has(draft.challengeId))) {
        if (!latest || Date.parse(draft.updatedAt) > Date.parse(latest.draft.updatedAt)) latest = { topicId: lesson.topicId, draft };
      }
    }
  }
  return { done, active, latest, latestPreview, nextChallenges, schedule: schedule.sort((a, b) => a.dueAt.localeCompare(b.dueAt)) };
}

function afterLocalDays(iso: string, days: number) {
  const due = new Date(iso);
  due.setDate(due.getDate() + days);
  return due.toISOString();
}

export function advanceReview(data: Progress, current: Review, completedAt: string): Progress {
  if (Date.parse(completedAt) < Date.parse(current.dueAt)) return data;
  const intervalDays = current.intervalDays === 1 ? 3 : current.intervalDays === 3 ? 7 : 14;
  const next = ReviewSchema.parse({ ...current, intervalDays, lastReviewedAt: completedAt,
    dueAt: afterLocalDays(completedAt, intervalDays) });
  return { ...data, review: [...data.review.filter(item => item.topicId !== next.topicId), next] };
}

export function appendMistake(data: Progress, value: Mistake): Progress {
  if (data.mistakes.some(item => item.attemptId === value.attemptId)) return data;
  const same = data.mistakes.filter(item => item.lessonId === value.lessonId && item.challengeId === value.challengeId);
  const oldest = same.length >= 20 ? same[0].attemptId : undefined;
  return { ...data, mistakes: [...data.mistakes.filter(item => item.attemptId !== oldest), MistakeSchema.parse(value)].slice(-300) };
}

export function updateDraft(data: Progress, value: Draft): Progress {
  const key = variantKey(value);
  const drafts = data.drafts.filter(draft => variantKey(draft) !== key);
  return { ...data, drafts: [...drafts, DraftSchema.parse(value)] };
}

export function markReveal(data: Progress, value: Reveal): Progress {
  const key = variantKey(value);
  if (data.reveals.some(reveal => variantKey(reveal) === key)) return data;
  return { ...data, reveals: [...data.reveals, RevealSchema.parse(value)] };
}

function equalPass(a: PassEvidence, b: PassEvidence): boolean {
  const { answer: aa, ...ar } = a.request;
  const { answer: ba, ...br } = b.request;
  const af = fieldsOf(aa), bf = fieldsOf(ba);
  const artifactA = isArtifactAnswer(aa) ? JSON.stringify(aa.artifact) : null;
  const artifactB = isArtifactAnswer(ba) ? JSON.stringify(ba.artifact) : null;
  return a.id === b.id && Object.entries(ar).every(([key, value]) => value === br[key as keyof typeof br]) &&
    artifactA === artifactB &&
    Object.keys(af).length === Object.keys(bf).length && Object.entries(af).every(([key, value]) => value === bf[key]);
}

export function planImport(current: Progress, raw: string, registry: LessonRegistry) {
  const parsed = deserializeProgress(raw);
  const incoming = reconcileProgress(parsed, registry, current, true);
  const evidence = new Map(current.evidence.map(item => [item.id, item]));
  const attempts = new Set(current.evidence.map(item => item.attemptId));
  let conflicts = 0;
  let duplicates = 0;
  for (const item of incoming.data.evidence) {
    const present = evidence.get(item.id);
    if (present) {
      if (equalPass(present, item)) duplicates += 1;
      else conflicts += 1;
      continue;
    }
    if (attempts.has(item.attemptId)) conflicts += 1;
    else {
      evidence.set(item.id, item);
      attempts.add(item.attemptId);
    }
  }
  const drafts = new Map(current.drafts.map(draft => [variantKey(draft), draft]));
  let changedDrafts = 0;
  for (const draft of incoming.data.drafts) {
    const key = variantKey(draft);
    const saved = drafts.get(key);
    if (!saved || Date.parse(draft.updatedAt) > Date.parse(saved.updatedAt)) {
      drafts.set(key, draft);
      changedDrafts += 1;
    }
  }
  const reveals = new Map(current.reveals.map(reveal => [variantKey(reveal), reveal]));
  for (const reveal of incoming.data.reveals) {
    const key = variantKey(reveal);
    const saved = reveals.get(key);
    if (!saved || Date.parse(reveal.revealedAt) < Date.parse(saved.revealedAt)) reveals.set(key, reveal);
  }
  const reviews = new Map(current.review.map(item => [item.topicId, item]));
  for (const item of incoming.data.review) {
    const previous = reviews.get(item.topicId);
    if (!previous || Date.parse(item.lastReviewedAt) > Date.parse(previous.lastReviewedAt)) reviews.set(item.topicId, item);
  }
  let candidate = {
    ...current, evidence: [...evidence.values()], drafts: [...drafts.values()], reveals: [...reveals.values()], review: [...reviews.values()],
  };
  for (const mistake of incoming.data.mistakes) candidate = appendMistake(candidate, mistake);
  const merged = conflicts ? null : reconcileProgress(candidate, registry, current, false).data;
  return {
    verified: incoming.verified, unverified: incoming.unverified, different: incoming.different,
    skippedDrafts: incoming.skippedDrafts, changedDrafts, conflicts, duplicates,
    merge: merged, replace: parsed.scope ? null : { ...incoming.data, exportedAt: null },
    partial: Boolean(parsed.scope),
  };
}

export type ImportPlan = ReturnType<typeof planImport>;
