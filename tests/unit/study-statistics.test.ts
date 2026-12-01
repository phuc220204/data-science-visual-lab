import { expect, it } from 'vitest';
import { analyzeDecision, associatedPoints, retailAnalysis } from '@/domain/decision-lab';
import { association, compareConversion, mannWhitney, screenTest, simulateDice, welch } from '@/domain/study-statistics';
import { lessonRegistry } from '@/data/lessons/registry';
import { variantSet } from '@/domain/lesson-content';

it('matches independent reference results for Welch, ranks and two proportions', () => {
  const observed = welch([6, 8, 9, 10, 12], [8, 9, 12, 13, 14]);
  expect(observed.t).toBeCloseTo(1.438184991, 8);
  expect(observed.p).toBeCloseTo(0.189101084, 6);
  expect(observed.low).toBeCloseTo(-1.340513, 5);
  expect(observed.high).toBeCloseTo(5.740513, 5);
  expect(welch([1, 1], [2, 2]).p).toBeNull();
  expect(mannWhitney([5, 5, 6, 7, 18], [2, 3, 3, 4, 20])).toMatchObject({ u: 20, p: 36 / 252 });
  const result = compareConversion(120, 2000, 152, 2000);
  expect(result.p).toBeCloseTo(0.04444981, 6);
  expect(result.diff).toBeCloseTo(0.016, 8);
  expect(result.high).toBeCloseTo(0.031709789, 7);
  expect(compareConversion(0, 10, 0, 10).lift).toBeNull();
});

it('keeps simulation reproducible and distinguishes nonlinear association', () => {
  expect(screenTest(.01, .9, .05).posterior).toBeCloseTo(90 / 585, 10);
  expect(screenTest(0, 0, 0).posterior).toBeNull();
  const sample = simulateDice(6, 1000, 72);
  expect(sample).toEqual(simulateDice(6, 1000, 72));
  expect(sample.counts.reduce((a, b) => a + b, 0)).toBe(1000);
  expect(association(associatedPoints('parabola', 1, false)).pearson).toBeCloseTo(0, 10);
  expect(association(associatedPoints('monotonic', 1, false)).spearman).toBeCloseTo(1, 10);
  const independent = associatedPoints('independent', 1, false);
  expect(independent).toHaveLength(24);
  expect(association(independent).pearson).toBeCloseTo(0.01273093, 6);
  expect(association([[1, 1], [1, 2], [1, 3]]).kendall).toBeNull();
});

it('preserves actual retail sample findings and displays all required charts', () => {
  const report = retailAnalysis(['2010-12', '2011-01', '2011-02'], false);
  expect(Object.fromEntries(report.metrics)).toMatchObject({
    'Dòng giao dịch': 96, 'Dòng thiếu khách hàng': 10, 'Đơn giá không dương': 10,
  });
  const bundle = lessonRegistry.byTopic.get(5)!;
  const challenge = bundle.lesson.challenges.find(item => item.id === 'viz.five')!;
  const variant = variantSet(bundle, challenge.variantSetId)!.variants[0];
  if (variant.exercise?.kind !== 'decision') throw new Error('fixture');
  expect(analyzeDecision(variant.exercise.lab, variant.exercise.solution)?.charts.map(chart => chart.kind))
    .toEqual(['line', 'bar', 'histogram', 'scatter', 'pie']);
});
