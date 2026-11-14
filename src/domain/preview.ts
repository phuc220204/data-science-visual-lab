import { z } from 'zod';
import previewData from '@/data/statistics-preview.json';

const option = z.object({ id: z.string().min(1), label: z.string().min(1) }).strict();
export const PreviewSchema = z.object({
  topicId: z.number().int().positive(), engine: z.literal('summary-statistics-preview'),
  baseline: z.array(z.number().finite()).length(5),
  control: z.object({ min: z.number().finite(), max: z.number().finite(), initial: z.number().finite() }).strict(),
  tabs: z.array(z.object({ id: z.enum(['essence', 'tooling', 'pitfall', 'practice']), label: z.string(), title: z.string(), instruction: z.string(), body: z.string(), prompt: z.string() }).strict()).length(4),
  tools: z.array(option).min(2), correctToolId: z.string(),
  trap: z.object({ question: z.string(), options: z.array(option).min(2), correctId: z.string() }).strict(),
  explanation: z.string(), sourceLabel: z.string(), convention: z.string(),
}).strict().superRefine((data, ctx) => {
  if (data.control.min >= data.control.max || data.control.initial < data.control.min || data.control.initial > data.control.max || new Set(data.tabs.map(tab => tab.id)).size !== 4 || !data.tools.some(tool => tool.id === data.correctToolId) || !data.trap.options.some(option => option.id === data.trap.correctId)) {
    ctx.addIssue({ code: 'custom', message: 'Invalid preview configuration' });
  }
});
export type StatisticsPreview = z.infer<typeof PreviewSchema>;
export const statisticsPreview = PreviewSchema.parse(previewData);
