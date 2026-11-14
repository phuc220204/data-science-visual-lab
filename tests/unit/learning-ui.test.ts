import { describe, expect, it } from 'vitest';
import { checkEstimate, filterTopics, summarize } from '@/lib/learning-ui';
import { CurriculumSchema } from '@/domain/curriculum/schema';
import catalog from '@/data/curriculum.json';
import { PreviewSchema, statisticsPreview } from '@/domain/preview';

describe('learning UI behavior', () => {
  const data = CurriculumSchema.parse(catalog);
  const topics = data.topics.map(topic => ({ ...topic, shortObjective: topic.sections.objective[0] }));
  it('filters the actual 100-topic catalog into 41/74/100', () => {
    expect(filterTopics(topics, 'core', '')).toHaveLength(41);
    expect(filterTopics(topics, 'extended', '')).toHaveLength(74);
    expect(filterTopics(topics, 'all', '')).toHaveLength(100);
  });
  it('searches Vietnamese without accents and combines priority filtering', () => {
    expect(filterTopics(topics, 'all', 'thong ke mo ta').map(topic => topic.id)).toEqual([7]);
    expect(filterTopics(topics, 'all', 'not-a-topic')).toEqual([]);
    expect(filterTopics(topics, 'core', 'A/B Testing')).toEqual([]);
  });
  it('computes sample statistics for replacement rather than append', () => {
    const before = summarize([2, 3, 3, 4, 8]);
    const after = summarize([2, 3, 3, 4, 80]);
    expect(before.mean).toBe(4);
    expect(before.sd).toBeCloseTo(2.3452078799);
    expect(after).toMatchObject({ n: 5, mean: 18.4, median: 3 });
    expect(after.sd).toBeCloseTo(34.4427060493);
    expect(summarize([2, 3, 3, 4, 8, 80]).median).toBe(3.5);
  });
  it('checks user answers and never passes missing/nonfinite input', () => {
    const values = [2, 3, 3, 4, 80];
    expect(checkEstimate('', '', values)).toBe('missing');
    expect(checkEstimate('Infinity', '3', values)).toBe('invalid');
    expect(checkEstimate('18,4', '3', values)).toBe('correct');
    expect(checkEstimate('4', '3', values)).toBe('incorrect');
    expect(checkEstimate('18.4', '3', [2, 3, 3, 4, 8])).toBe('incorrect');
  });
  it('rejects invalid preview configuration and untrusted executable fields', () => {
    expect(PreviewSchema.safeParse({ ...statisticsPreview, executablePayload: 'code' }).success).toBe(false);
    expect(PreviewSchema.safeParse({ ...statisticsPreview, control: { min: 80, max: 8, initial: 40 } }).success).toBe(false);
    expect(() => summarize([NaN, 3])).toThrow();
  });
});
