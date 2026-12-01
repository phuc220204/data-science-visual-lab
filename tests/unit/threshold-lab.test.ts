import { describe, expect, it } from 'vitest';
import { lessonRegistry } from '@/data/lessons/registry';
import { meetsThresholdGoal, reportSlices, scoreAt, thresholdCandidates } from '@/domain/threshold-lab';

const pilot = lessonRegistry.byTopic.get(51)!;
if (!('labs' in pilot)) throw new Error('Missing pilot threshold cases');
const lab = pilot.labs[0];
if (lab.kind !== 'threshold') throw new Error('Wrong lab kind');

describe('threshold validation metrics and cost', () => {
  it('uses inclusive boundaries and metrics with independent oracles', () => {
    expect(scoreAt(lab.validation, 0.5, lab.costs)).toMatchObject({ tp: 2, fp: 1, fn: 1, tn: 2, cost: 6 });
    expect(scoreAt(lab.validation, 0.3, lab.costs)).toMatchObject({ tp: 3, fp: 2, fn: 0, tn: 1, cost: 2 });
    expect(scoreAt(lab.validation, 0.9, lab.costs)).toMatchObject({ tp: 1, fp: 0, fn: 2, tn: 3, cost: 10 });
    expect(scoreAt(lab.validation, 1, lab.costs).precision).toBeNull();
    expect(scoreAt(lab.validation.filter(row => row.actual === 1), 0, lab.costs).specificity).toBeNull();
  });

  it('accepts equivalent minima, rejects over-quota and uses test only for final reporting', () => {
    const answer = { kind: 'threshold' as const, value: 0.7, locked: true };
    const goal = { kind: 'cost' as const };
    expect(meetsThresholdGoal(lab, goal, answer)).toBe(true);
    expect(meetsThresholdGoal(lab, goal, { ...answer, value: 0.5 })).toBe(true);
    expect(meetsThresholdGoal(lab, goal, { ...answer, value: 0.3 })).toBe(false);
    expect(meetsThresholdGoal(lab, goal, { ...answer, locked: false })).toBe(false);
    expect(meetsThresholdGoal({ ...lab, test: lab.test.map(row => ({ ...row, actual: 1 })) }, goal, answer)).toBe(true);
    expect(thresholdCandidates(lab).every(row => row.tp + row.fp + row.fn + row.tn === lab.validation.length)).toBe(true);
    expect(reportSlices(lab, 0.7, 'test', 'segment').reduce((sum, row) => sum + row.cost, 0)).toBe(12);
  });
});
