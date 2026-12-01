import { z } from 'zod';
import { IdSchema, TextSchema } from './curriculum/schema';
import { FieldSchema } from './lesson-content';
import { matchField } from './assessment';
import data from '@/data/recall.vi.json';

const PromptSchema = z.object({
  topicId: z.int().min(1).max(100), lessonRevision: z.int().positive(),
  variants: z.tuple([z.object({ id: IdSchema, title: TextSchema, field: FieldSchema }).strict(),
    z.object({ id: IdSchema, title: TextSchema, field: FieldSchema }).strict()]),
}).strict().refine(value => value.variants[0].id !== value.variants[1].id &&
  value.variants.every(({ field }) => field.kind === 'number' || field.options.some(option => option.id === field.expected)));
export type RecallPrompt = z.infer<typeof PromptSchema>;
const prompts = z.array(PromptSchema).parse(data);

export function getRecall(topicId: number, lessonRevision: number) {
  return prompts.find(item => item.topicId === topicId && item.lessonRevision === lessonRevision);
}

export function scoreRecall(prompt: RecallPrompt, variantId: string, input: string) {
  const variant = prompt.variants.find(item => item.id === variantId);
  return variant && input.length <= 120 ? matchField(variant.field, input) : null;
}
