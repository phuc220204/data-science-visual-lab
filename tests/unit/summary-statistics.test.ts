import { describe, expect, it } from 'vitest';
import { applySummary, initialSummary, ordinalMiddle, reduceSummary, summaryStatistics } from '@/domain/summary-statistics';

describe('summary statistics simulator', () => {
  const baseline = [2, 3, 3, 4, 8];
  const control = { min: 0, max: 80, step: 1, initial: 8 };

  it('matches the independent lesson oracles for quartiles, scale and sample/population', () => {
    expect(summaryStatistics(baseline, 1)).toMatchObject({
      mean: 4, median: 3, modes: [3], variance: 5.5, range: 6, q1: 3, q3: 4, iqr: 1,
    });
    expect(summaryStatistics(baseline, 0)?.variance).toBeCloseTo(4.4);
    expect(summaryStatistics([3, 4, 4, 5, 5, 28], 1)?.skew).toBeGreaterThan(0);
    expect(summaryStatistics([2, 24, 25, 25, 26, 27], 1)?.skew).toBeLessThan(0);
    expect(summaryStatistics([1, 2, 3, 4, 5], 1)?.kurtosis).toBeCloseTo(-1.2);
  });

  it('keeps replacement and addition distinct and rejects out-of-range values', () => {
    const state = initialSummary(control);
    expect(reduceSummary(state, { type: 'value', value: 80.5 }, control)).toBe(state);
    const replace = reduceSummary(state, { type: 'value', value: 80 }, control);
    expect(summaryStatistics(applySummary(baseline, replace), 1)).toMatchObject({ n: 5, mean: 18.4, median: 3 });
    const append = reduceSummary(replace, { type: 'operation', operation: 'append' }, control);
    expect(summaryStatistics(applySummary(baseline, append), 1)).toMatchObject({ n: 6, median: 3.5 });
    expect(baseline).toEqual([2, 3, 3, 4, 8]);
  });

  it('distinguishes unavailable statistics, constant series and tied modes', () => {
    expect(summaryStatistics([], 1)).toBeNull();
    expect(summaryStatistics([1, Infinity], 1)).toBeNull();
    expect(summaryStatistics([1], 1)).toMatchObject({ variance: null, skew: null, kurtosis: null });
    expect(summaryStatistics([2, 2, 2, 2], 1)).toMatchObject({ sd: 0, kurtosis: null, modes: [2] });
    expect(summaryStatistics([3, 1, 1, 3], 1)?.modes).toEqual([1, 3]);
    expect(ordinalMiddle(['Cao', 'Thấp', 'Vừa', 'Cao'], ['Thấp', 'Vừa', 'Cao'])).toEqual(['Vừa', 'Cao']);
  });
});
