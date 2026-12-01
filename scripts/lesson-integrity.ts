import { createHash } from 'node:crypto';
import type { CanonicalCompetency, SourceTopic } from '../src/domain/curriculum/types';
import { auditLesson, type LessonBundle } from '../src/domain/lesson-content';

function canonicalJson(value: unknown): string {
  return JSON.stringify(value, (_, item: unknown) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return item;
    return Object.fromEntries(Object.entries(item).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
  });
}

export function auditLessonFiles(bundle: LessonBundle, topic: SourceTopic, competencies: CanonicalCompetency[]) {
  const errors = auditLesson(bundle, topic, competencies);
  const data = 'dataset' in bundle ? bundle.dataset.values : { labs: bundle.labs, variants: bundle.variantSets };
  const integrity = 'dataset' in bundle ? bundle.dataset : bundle.integrity;
  const payload = Buffer.from('dataset' in bundle ? JSON.stringify(data) : canonicalJson(data), 'utf8');
  if (payload.length !== integrity.sizeBytes ||
      createHash('sha256').update(payload).digest('hex') !== integrity.sha256) {
    errors.push(`${bundle.lesson.id}: dataset size or checksum mismatch`);
  }
  return errors;
}
