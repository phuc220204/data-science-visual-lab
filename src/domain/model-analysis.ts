import { z } from 'zod';
import { IdSchema, TextSchema } from './curriculum/schema';
import { scoreAt, thresholdCandidates, type Score } from './threshold-lab';

const values = z.array(z.number().min(-1e8).max(1e8)).min(2).max(100);
const NamedSeries = z.object({ id: IdSchema, label: TextSchema, values }).strict();
const Regression = z.object({
  kind: z.literal('regression-audit'), actual: values, predictions: z.array(NamedSeries).min(2).max(8),
}).strict().refine(lab => lab.predictions.every(series => series.values.length === lab.actual.length) &&
  new Set(lab.predictions.map(series => series.id)).size === lab.predictions.length);
const ScoreSchema = z.object({
  id: IdSchema, score: z.number().min(0).max(1), actual: z.union([z.literal(0), z.literal(1)]),
  segment: TextSchema, period: TextSchema,
}).strict();
const Classification = z.object({
  kind: z.literal('classification-audit'), rows: z.array(ScoreSchema).min(3).max(100),
  costs: z.object({ fp: z.int().positive().max(1000), fn: z.int().positive().max(1000) }).strict(),
}).strict().refine(lab => new Set(lab.rows.map(row => row.id)).size === lab.rows.length);
const Fold = z.object({ train: z.array(IdSchema).min(1), held: z.array(IdSchema).min(1) }).strict();
const Partition = z.object({
  id: IdSchema, label: TextSchema, folds: z.array(Fold).min(2).max(8),
}).strict();
const CrossValidation = z.object({
  kind: z.literal('fold-audit'), rows: z.array(z.object({
    id: IdSchema, label: z.union([z.literal(0), z.literal(1)]), entity: IdSchema, time: z.int(),
  }).strict()).min(4).max(80),
  splits: z.array(Partition).min(2).max(8),
}).strict().refine(lab => {
  const ids = new Set(lab.rows.map(row => row.id));
  return ids.size === lab.rows.length && lab.splits.every(split => split.folds.every(fold => {
    const all = [...fold.train, ...fold.held];
    return new Set(all).size === all.length && all.every(id => ids.has(id));
  }));
});

export const modelAnalyses = [Regression, Classification, CrossValidation] as const;
export const modelEffects = [
  z.object({ kind: z.literal('inspect-model'), id: IdSchema }).strict(),
  z.object({ kind: z.literal('score-cut'), value: z.number().min(0).max(1) }).strict(),
] as const;

type ModelAnalysis = z.infer<(typeof modelAnalyses)[number]>;
export type ModelEffect = z.infer<(typeof modelEffects)[number]>;
type Point = { x: number; y: number; label: string };
type Chart = { kind: 'bar' | 'line' | 'scatter'; title: string; x: string; y: string; points: Point[] };
type Output = { headings: string[]; rows: (string | number | null)[][]; charts: Chart[] };
const mean = (items: readonly number[]) => items.reduce((sum, item) => sum + item, 0) / items.length;

export function regressionErrors(actual: readonly number[], predictions: readonly number[]) {
  const residuals = actual.map((target, index) => target - predictions[index]);
  const sse = residuals.reduce((sum, value) => sum + value ** 2, 0);
  const center = mean(actual);
  const sst = actual.reduce((sum, value) => sum + (value - center) ** 2, 0);
  return {
    residuals, mae: mean(residuals.map(Math.abs)), mse: sse / actual.length, rmse: Math.sqrt(sse / actual.length),
    r2: sst > 0 ? 1 - sse / sst : null,
    mape: actual.every(value => value !== 0) ? mean(residuals.map((value, index) => Math.abs(value / actual[index]))) : null,
  };
}

export function rankingMetrics(rows: readonly Score[]) {
  const positives = rows.filter(row => row.actual === 1);
  const negatives = rows.filter(row => row.actual === 0);
  const win = positives.reduce((total, pos) => total + negatives.reduce((count, neg) =>
    count + (pos.score > neg.score ? 1 : pos.score === neg.score ? 0.5 : 0), 0), 0);
  const atScores = thresholdCandidates({ validation: [...rows], costs: { fp: 1, fn: 1 } });
  let lastRecall = 0, ap = 0;
  for (const point of atScores.reverse()) {
    if (point.recall === null || point.precision === null) continue;
    ap += (point.recall - lastRecall) * point.precision;
    lastRecall = point.recall;
  }
  return { rocAuc: positives.length && negatives.length ? win / (positives.length * negatives.length) : null,
    averagePrecision: positives.length > 0 ? ap : null };
}

export function analyzeModel(lab: ModelAnalysis, effects: readonly ModelEffect[]): Output {
  const active = effects[0];
  const id = active?.kind === 'inspect-model' ? active.id : undefined;
  if (lab.kind === 'regression-audit') {
    const selected = lab.predictions.find(model => model.id === id) ?? lab.predictions[0];
    const rows = lab.predictions.map(model => {
      const metrics = regressionErrors(lab.actual, model.values);
      return [model.label, metrics.mae, metrics.mse, metrics.rmse, metrics.r2, metrics.mape];
    });
    return { headings: ['Mô hình', 'MAE', 'MSE', 'RMSE', 'R²', 'MAPE'], rows, charts: [{
      kind: 'scatter', title: `Residual theo dự đoán · ${selected.label}`, x: 'Giá trị dự đoán', y: 'Thực tế − dự đoán',
      points: regressionErrors(lab.actual, selected.values).residuals.map((y, index) => ({ x: selected.values[index], y, label: String(index + 1) })),
    }] };
  }
  if (lab.kind === 'classification-audit') {
    const value = active?.kind === 'score-cut' ? active.value : 0.5;
    const total = scoreAt(lab.rows, value, lab.costs);
    const slices = [...new Set(lab.rows.map(row => row.segment))].map(label => ({ label,
      ...scoreAt(lab.rows.filter(row => row.segment === label), value, lab.costs),
    }));
    const { rocAuc, averagePrecision } = rankingMetrics(lab.rows);
    return {
      headings: ['Nhóm', 'TP', 'FP', 'FN', 'TN', 'Precision', 'Recall', 'F1', 'Chi phí', 'ROC-AUC', 'AP'],
      rows: [['Toàn bộ', total.tp, total.fp, total.fn, total.tn, total.precision, total.recall, total.f1, total.cost, rocAuc, averagePrecision],
        ...slices.map(row => [row.label, row.tp, row.fp, row.fn, row.tn, row.precision, row.recall, row.f1, row.cost, null, null])],
      charts: [{ kind: 'bar', title: `Ma trận nhầm lẫn · ngưỡng ${value}`, x: 'Kết quả', y: 'Số dòng',
        points: [['TP', total.tp], ['FP', total.fp], ['FN', total.fn], ['TN', total.tn]].map(([label, count], x) => ({
          x, label: String(label), y: Number(count),
        })) }],
    };
  }
  const selected = lab.splits.find(split => split.id === id) ?? lab.splits[0];
  const rows = selected.folds.map((fold, index) => {
    const train = lab.rows.filter(row => fold.train.includes(row.id));
    const held = lab.rows.filter(row => fold.held.includes(row.id));
    const overlap = new Set(held.filter(row => train.some(other => row.entity === other.entity)).map(row => row.entity));
    return [index + 1, fold.train.join(', '), fold.held.join(', '), mean(held.map(row => row.label)), overlap.size,
      Math.max(...train.map(row => row.time)) < Math.min(...held.map(row => row.time)) ? 'Có' : 'Không'];
  });
  return {
    headings: ['Fold', 'Train', 'Giữ lại', 'Tỷ lệ dương giữ lại', 'Thực thể trùng', 'Train trước giữ lại'],
    rows, charts: [{ kind: 'bar', title: `Tỷ lệ dương · ${selected.label}`, x: 'Fold', y: '%',
      points: rows.map((row, x) => ({ x, y: Number(row[3]) * 100, label: String(x + 1) })) }],
  };
}
