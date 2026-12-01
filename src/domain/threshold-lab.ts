import { z } from 'zod';
import { IdSchema, TextSchema } from './curriculum/schema';

const Probability = z.number().min(0).max(1);
const ScoreSchema = z.object({
  id: IdSchema, score: Probability, actual: z.union([z.literal(0), z.literal(1)]),
  segment: TextSchema, period: TextSchema,
}).strict();
export type Score = z.infer<typeof ScoreSchema>;

export const ThresholdCaseSchema = z.object({
  kind: z.literal('threshold'), id: IdSchema, title: TextSchema, description: TextSchema,
  validation: z.array(ScoreSchema).min(2).max(120),
  test: z.array(ScoreSchema).min(2).max(120),
  capacity: z.int().min(1).max(120),
  costs: z.object({ fp: z.int().positive().max(1000), fn: z.int().positive().max(1000) }).strict(),
  initial: Probability,
}).strict();
export type ThresholdCase = z.infer<typeof ThresholdCaseSchema>;

export const ThresholdArtifactSchema = z.object({
  kind: z.literal('threshold'), value: Probability, locked: z.boolean(),
}).strict();
export type ThresholdArtifact = z.infer<typeof ThresholdArtifactSchema>;

export const ThresholdGoalSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('report'), anchor: Probability }).strict(),
  z.object({ kind: z.literal('cost') }).strict(),
]);
export type ThresholdGoal = z.infer<typeof ThresholdGoalSchema>;
const rate = (part: number, whole: number) => whole === 0 ? null : part / whole;

export function scoreAt(rows: readonly Score[], threshold: number, costs: ThresholdCase['costs']) {
  let tp = 0, fp = 0, fn = 0, tn = 0;
  for (const { score, actual } of rows) {
    if (score >= threshold) {
      if (actual === 1) tp += 1;
      else fp += 1;
    } else if (actual === 1) fn += 1;
    else tn += 1;
  }
  const cost = costs.fp * fp + costs.fn * fn;
  return {
    threshold, tp, fp, fn, tn, capacity: tp + fp, cost, expectedCost: rate(cost, rows.length),
    precision: rate(tp, tp + fp), recall: rate(tp, tp + fn),
    specificity: rate(tn, fp + tn), fpr: rate(fp, fp + tn),
    f1: rate(2 * tp, 2 * tp + fp + fn),
  };
}

export function thresholdCandidates(lab: Pick<ThresholdCase, 'validation' | 'costs'>) {
  return [...new Set([0, 1, ...lab.validation.map(row => row.score)])]
    .sort((a, b) => a - b).map(value => scoreAt(lab.validation, value, lab.costs));
}

export function reportSlices(lab: ThresholdCase, threshold: number, partition: 'test' | 'validation', column: 'segment' | 'period') {
  const rows = lab[partition];
  return [...new Set(rows.map(row => row[column]))].map(label => {
    const subset = rows.filter(row => row[column] === label);
    return { label, count: subset.length, ...scoreAt(subset, threshold, lab.costs) };
  });
}

export function meetsThresholdGoal(lab: ThresholdCase, goal: ThresholdGoal, answer: ThresholdArtifact): boolean {
  if (!answer.locked) return false;
  if (goal.kind === 'report') {
    // Equivalent thresholds must keep predictions unchanged on both displayed splits.
    return [...lab.validation, ...lab.test].every(row =>
      (row.score >= answer.value) === (row.score >= goal.anchor));
  }
  const cost = scoreAt(lab.validation, answer.value, lab.costs);
  const best = Math.min(...thresholdCandidates(lab).filter(item => item.capacity <= lab.capacity).map(item => item.cost));
  return cost.capacity <= lab.capacity && cost.cost === best;
}

export function auditThreshold(lab: ThresholdCase): string[] {
  const errors: string[] = [];
  const rows = [...lab.validation, ...lab.test];
  if (new Set(rows.map(row => row.id)).size !== rows.length) errors.push('score row appears in both splits or repeats');
  if (lab.capacity > lab.validation.length) errors.push('capacity exceeds validation count');
  if (!thresholdCandidates(lab).some(record => record.capacity <= lab.capacity)) errors.push('no feasible threshold');
  return errors.map(error => `${lab.id}: ${error}`);
}
