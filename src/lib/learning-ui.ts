import type { TopicSummary } from '@/domain/curriculum/types';

export type PriorityFilter = 'core' | 'extended' | 'all';
export function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
}
export function filterTopics(topics: readonly TopicSummary[], filter: PriorityFilter, query: string): TopicSummary[] {
  const needle = normalizeSearch(query);
  return topics.filter(topic => (filter !== 'core' || topic.priority === 'Bắt buộc') &&
    (filter !== 'extended' || topic.priority !== 'Nâng cao') &&
    normalizeSearch(`${topic.code} ${topic.title} ${topic.priority}`).includes(needle));
}

export function summarize(values: readonly number[]) {
  if (values.length < 2 || values.some(value => !Number.isFinite(value))) throw new Error('Expected at least two finite observations');
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const mean = values.reduce((sum, value) => sum + value, 0) / n;
  const median = n % 2 ? sorted[Math.floor(n / 2)] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  return { n, mean, median, min: sorted[0], max: sorted[n - 1], sd: Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (n - 1)) };
}

export function checkEstimate(mean: string, median: string, values: readonly number[]): 'missing' | 'invalid' | 'correct' | 'incorrect' {
  if (!mean.trim() || !median.trim()) return 'missing';
  const a = Number(mean.replace(',', '.')), b = Number(median.replace(',', '.'));
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 'invalid';
  const stats = summarize(values);
  return Math.abs(a - stats.mean) <= 0.05 && Math.abs(b - stats.median) <= 0.001 ? 'correct' : 'incorrect';
}
