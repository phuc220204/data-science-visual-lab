import { z } from 'zod';
import retail from '@/data/retail-study.json';
import { IdSchema, TextSchema } from './curriculum/schema';
import { association, compareConversion, mannWhitney, screenTest, seeded, simulateDice, welch } from './study-statistics';
import { frequencies, summaryStatistics } from './summary-statistics';
import { analyzeModel, modelAnalyses, modelEffects, type ModelEffect } from './model-analysis';

const ChartType = z.enum(['line', 'bar', 'histogram', 'scatter', 'pie']);
const shape = z.enum(['linear', 'monotonic', 'parabola', 'independent']);
const Effect = z.discriminatedUnion('kind', [
  ...modelEffects,
  z.object({ kind: z.literal('chart'), chart: ChartType }).strict(),
  z.object({ kind: z.literal('prevalence'), value: z.number().min(0).max(1) }).strict(),
  z.object({ kind: z.literal('dice'), sides: z.union([z.literal(2), z.literal(6)]), rolls: z.int().min(1).max(10000) }).strict(),
  z.object({ kind: z.literal('test'), value: z.enum(['welch', 'rank']) }).strict(),
  z.object({ kind: z.literal('shape'), value: shape }).strict(),
  z.object({ kind: z.literal('outlier'), value: z.boolean() }).strict(),
  z.object({ kind: z.literal('snapshot'), value: z.enum(['early', 'final']) }).strict(),
]);
const Option = z.object({ id: IdSchema, label: TextSchema, note: TextSchema, effect: Effect.optional() }).strict();
const Stage = z.object({
  id: IdSchema, label: TextSchema, options: z.array(Option).min(2).max(12),
}).strict();
const Probability = z.number().min(0).max(1);
const Sample = z.array(z.number().min(-100000).max(100000)).min(2).max(9);
const Arms = z.tuple([z.int().nonnegative(), z.int().positive(), z.int().nonnegative(), z.int().positive()])
  .refine(([a, n, b, m]) => a <= n && b <= m);
const Table = z.object({
  kind: z.literal('table'), columns: z.array(TextSchema).min(1).max(12),
  rows: z.array(z.array(z.union([TextSchema, z.number(), z.null()])).min(1).max(12)).min(1).max(60),
  heatColumns: z.array(z.int().min(1).max(11)).min(1).max(11).optional(),
  reliability: z.object({ title: TextSchema, predicted: z.int().min(0).max(11), observed: z.int().min(0).max(11) }).strict().optional(),
}).strict().refine(table => {
  const heat = table.heatColumns ?? [];
  const plot = table.reliability;
  if (new Set(heat).size !== heat.length || (plot && plot.predicted === plot.observed)) return false;
  const rate = (value: unknown) => typeof value === 'number' && value >= 0 && value <= 1;
  return table.rows.every(row => row.length === table.columns.length &&
    heat.every(column => row[column] === null || rate(row[column])) &&
    (!plot || (rate(row[plot.predicted]) && rate(row[plot.observed]))));
});
const Analysis = z.discriminatedUnion('kind', [
  Table,
  ...modelAnalyses,
  z.object({ kind: z.literal('retail'), months: z.array(z.string().regex(/^\d{4}-\d{2}$/)).min(1).max(3),
    cleaned: z.boolean().default(false) }).strict(),
  z.object({ kind: z.literal('bayes'), prevalence: Probability, sensitivity: Probability, falsePositive: Probability,
    sides: z.union([z.literal(2), z.literal(6)]), rolls: z.int().min(1).max(10000), seed: z.int(),
  }).strict(),
  z.object({ kind: z.literal('inference'), control: Sample, treatment: Sample }).strict(),
  z.object({ kind: z.literal('association'), shape, outlier: z.boolean().default(false), scale: z.number().positive().max(8) }).strict(),
  z.object({ kind: z.literal('experiment'), early: Arms, final: Arms }).strict(),
]);
export const DecisionCaseSchema = z.object({
  kind: z.literal('decision'), id: IdSchema, title: TextSchema, description: TextSchema,
  stages: z.array(Stage).min(1).max(12), analysis: Analysis.optional(),
  exportTitle: TextSchema.optional(),
  exportSections: z.array(z.object({ title: TextSchema, stageIds: z.array(IdSchema).min(1).max(12) }).strict()).max(6).optional(),
}).strict();
export const DecisionArtifactSchema = z.object({
  kind: z.literal('decision'), choices: z.record(IdSchema, IdSchema).refine(value => Object.keys(value).length <= 12),
}).strict();
export const DecisionExerciseSchema = z.object({
  kind: z.literal('decision'), lab: DecisionCaseSchema, feedback: TextSchema,
  accepted: z.record(IdSchema, z.array(IdSchema).min(1).max(12)),
  solution: DecisionArtifactSchema,
}).strict();

export type DecisionCase = z.infer<typeof DecisionCaseSchema>;
export type DecisionArtifact = z.infer<typeof DecisionArtifactSchema>;
export type ChartKind = z.infer<typeof ChartType>;
export type DecisionExercise = z.infer<typeof DecisionExerciseSchema>;
type Cell = string | number | null;
type Point = { label: string; x: number; y: number };
export type StudyChart = { kind: ChartKind; title: string; x: string; y: string; points: Point[]; identityLine?: boolean };
export type StudyOutput = { headings: string[]; rows: Cell[][]; charts: StudyChart[]; heatColumns?: number[] };

export function validDecisionDraft(lab: DecisionCase, answer: DecisionArtifact) {
  return Object.entries(answer.choices).every(([id, selected]) =>
    lab.stages.find(stage => stage.id === id)?.options.some(option => option.id === selected));
}
export function assessDecision(task: DecisionExercise, answer: DecisionArtifact) {
  return validDecisionDraft(task.lab, answer) &&
    task.lab.stages.every(stage => task.accepted[stage.id]?.includes(answer.choices[stage.id]));
}
export function auditDecision(lab: DecisionCase) {
  const unique = (ids: string[]) => new Set(ids).size === ids.length;
  if (!unique(lab.stages.map(stage => stage.id)) ||
      lab.stages.some(stage => !unique(stage.options.map(option => option.id)))) return [`${lab.id}: duplicate decision IDs`];
  if (lab.exportSections?.some(section => section.stageIds.some(id => !lab.stages.some(stage => stage.id === id)))) {
    return [`${lab.id}: export section refers to an unknown stage`];
  }
  if (lab.analysis?.kind === 'retail') {
    const months = lab.analysis.months;
    if (months.some(month => !retail.rows.some(row => typeof row[4] === 'string' && row[4].startsWith(month)))) {
      return [`${lab.id}: retail month has no data`];
    }
  }
  return [];
}

const chart = (kind: ChartKind, title: string, x: string, y: string, points: Point[]): StudyChart => ({ kind, title, x, y, points });
const points = (records: readonly (readonly [string, number])[]) =>
  records.map(([label, y], x) => ({ label, x, y }));
const metricOutput = (rows: Cell[][], charts: StudyChart[] = []): StudyOutput =>
  ({ headings: ['Chỉ số', 'Giá trị'], rows, charts });

const RetailSchema = z.object({
  rows: z.array(z.tuple([z.int(), z.boolean(), z.string(), z.int(), z.iso.date(), z.number(), z.int().nullable(), z.string()])),
}).passthrough();
const dataset = RetailSchema.parse(retail);

export function retailAnalysis(months: string[], cleaned: boolean) {
  const rows = dataset.rows.filter(row => months.includes(row[4].slice(0, 7)));
  const sale = rows.filter(row => !row[1] && row[3] > 0 && row[5] > 0);
  const input = cleaned ? sale : rows;
  const revenue = (selected: typeof rows) => selected.reduce((sum, row) => sum + row[3] * row[5], 0);
  const amounts = input.map(row => row[3] * row[5]);
  const metrics = summaryStatistics(amounts, 0);
  const duplicates = input.length - new Set(input.map(row => JSON.stringify(row))).size;
  const saleAmounts = sale.map(row => row[3] * row[5]);
  const distribution = frequencies(saleAmounts.map(value => Math.min(4, Math.floor(value / 10))));
  const products = [...new Set(sale.map(row => row[2]))].map(stock => [stock, revenue(sale.filter(row => row[2] === stock))] as const)
    .sort((a, b) => b[1] - a[1]).slice(0, 7);
  const countries = [...new Set(sale.map(row => row[7]))].map(country =>
    [country, revenue(sale.filter(row => row[7] === country))] as const);
  return {
    metrics: [
      ['Dòng giao dịch', input.length], ['Hóa đơn phân biệt', new Set(input.map(row => row[0])).size],
      ['Hóa đơn bị hủy', new Set(input.filter(row => row[1]).map(row => row[0])).size],
      ['Dòng thiếu khách hàng', input.filter(row => row[6] === null).length],
      ['Số lượng không dương', input.filter(row => row[3] <= 0).length],
      ['Đơn giá không dương', input.filter(row => row[5] <= 0).length],
      ['Dòng trùng mọi cột', duplicates], ['Mặt hàng phân biệt', new Set(input.map(row => row[2])).size],
      ['Trung vị giá trị dòng (GBP)', metrics?.median ?? null], ['Tổng giá trị dòng (GBP)', revenue(input)],
      ['Độ lệch phân phối', metrics?.skew ?? null], ['Độ nhọn dư', metrics?.kurtosis ?? null],
      ['Ngoại lệ IQR', metrics ? amounts.filter(value => value < metrics.q1 - 1.5 * metrics.iqr ||
        value > metrics.q3 + 1.5 * metrics.iqr).length : 0],
      ['Quốc gia phân biệt', new Set(input.map(row => row[7])).size],
    ] satisfies Cell[][],
    charts: {
      line: chart('line', 'Doanh thu gộp theo tháng', 'Tháng', 'GBP', points(months.map(month => [month, revenue(sale.filter(row => row[4].startsWith(month)))]))),
      bar: chart('bar', 'Doanh thu gộp theo mặt hàng', 'Mã mặt hàng', 'GBP', points(products)),
      histogram: chart('histogram', 'Phân phối giá trị dòng bán', 'Khoảng GBP', 'Dòng', points(
        distribution.sort((a, b) => a.value - b.value).map(({ value, count }) => [value === 4 ? '≥40' : `${value * 10}–<${(value + 1) * 10}`, count]))),
      scatter: chart('scatter', 'Số lượng và đơn giá', 'Số lượng', 'GBP/đơn vị', sale.map(row => ({ label: row[2], x: row[3], y: row[5] }))),
      pie: chart('pie', 'Cơ cấu doanh thu theo quốc gia', 'Quốc gia', 'GBP', points(countries)),
    },
  };
}

export function associatedPoints(form: z.infer<typeof shape>, scale: number, outlier: boolean): [number, number][] {
  const random = seeded(73);
  const values: [number, number][] = form === 'independent'
    ? Array.from({ length: 24 }, (_, index) => [index - 11.5, (random() - 0.5) * 12 * scale])
    : Array.from({ length: 9 }, (_, index) => {
      const x = index - 4;
      const y = form === 'linear' ? 2 * x : form === 'monotonic' ? x ** 3 : x ** 2;
      return [x, scale * y];
    });
  if (outlier) values.push([7, -32 * scale]);
  return values;
}

export function analyzeDecision(lab: DecisionCase, answer: DecisionArtifact): StudyOutput | undefined {
  const { analysis } = lab;
  if (!analysis) return;
  if (analysis.kind === 'table') {
    const plot = analysis.reliability;
    const charts: StudyChart[] = plot ? [{
      kind: 'scatter', title: plot.title, x: analysis.columns[plot.predicted], y: analysis.columns[plot.observed],
      points: analysis.rows.map((row, index) => ({
        label: String(index + 1), x: Number(row[plot.predicted]), y: Number(row[plot.observed]),
      })), identityLine: true,
    }] : [];
    return { headings: analysis.columns, rows: analysis.rows, charts, heatColumns: analysis.heatColumns };
  }
  const effects = lab.stages.flatMap(stage => {
    const effect = stage.options.find(option => option.id === answer.choices[stage.id])?.effect;
    return effect ? [effect] : [];
  });
  if (analysis.kind === 'retail') {
    const data = retailAnalysis(analysis.months, analysis.cleaned);
    const chosen = effects.filter(effect => effect.kind === 'chart').map(effect => data.charts[effect.chart]);
    return metricOutput(data.metrics, chosen);
  }
  if (analysis.kind === 'bayes') {
    const prevalence = effects.find(effect => effect.kind === 'prevalence')?.value ?? analysis.prevalence;
    const dice = effects.find(effect => effect.kind === 'dice') ?? analysis;
    const { tp, fp, posterior } = screenTest(prevalence, analysis.sensitivity, analysis.falsePositive);
    const { counts, expectation, variance } = simulateDice(dice.sides, dice.rolls, analysis.seed);
    return metricOutput([
      ['P(Bệnh)', prevalence], ['P(dương tính | bệnh)', analysis.sensitivity],
      ['P(dương tính | không bệnh)', analysis.falsePositive], ['Dương đúng trên 10.000', tp * 10000],
      ['Dương sai trên 10.000', fp * 10000], ['P(Bệnh | dương tính)', posterior], ['E(X)', expectation],
      ['Var(X)', variance], ['Tần suất quan sát mặt 1', counts[0] / dice.rolls], ['P(mặt 1)', 1 / dice.sides],
    ], [chart('bar', 'Kết quả mô phỏng có seed', 'Mặt', 'Số lượt',
      points(counts.map((count, i) => [String(i + 1), count])))]);
  }
  if (analysis.kind === 'inference') {
    const { control, treatment } = analysis;
    const kind = effects.find(effect => effect.kind === 'test')?.value ?? 'welch';
    const samples = [chart('scatter', 'Hai mẫu quan sát', 'Nhóm (1 và 2)', 'Giá trị', [
      ...control.map((y, i) => ({ label: `A${i + 1}`, x: 1, y })),
      ...treatment.map((y, i) => ({ label: `B${i + 1}`, x: 2, y })),
    ])];
    if (kind === 'rank') {
      const { u, p, rankBiserial } = mannWhitney(treatment, control);
      return metricOutput([['Mann–Whitney U (B)', u], ['p hai phía (hoán vị)', p], ['Rank-biserial (B so với A)', rankBiserial]], samples);
    }
    const result = welch(control, treatment);
    return metricOutput([
      ['Chênh mean (B − A)', result.diff], ['Sai số chuẩn', result.se], ['Welch t', result.t],
      ['p hai phía', result.p], ['CI 95% · dưới', result.low], ['CI 95% · trên', result.high], ['Cohen d (SD gộp)', result.d],
    ], samples);
  }
  if (analysis.kind === 'association') {
    const selectedShapes = effects.filter(effect => effect.kind === 'shape').map(effect => effect.value);
    const forms = selectedShapes.length ? [...new Set(selectedShapes)] : [analysis.shape];
    const outlier = effects.find(effect => effect.kind === 'outlier')?.value ?? analysis.outlier;
    const labels = { linear: 'Tuyến tính', monotonic: 'Đơn điệu phi tuyến', parabola: 'Parabolic', independent: 'Không xu thế' };
    const datasets = forms.map(form => ({ form, pairs: associatedPoints(form, analysis.scale, outlier) }));
    return {
      headings: ['Hình dạng', 'Pearson r', 'Spearman ρ', 'Kendall τ-b'],
      rows: datasets.map(({ form, pairs }) => {
        const result = association(pairs);
        return [labels[form], result.pearson, result.spearman, result.kendall];
      }),
      charts: datasets.map(({ form, pairs }) => chart('scatter', labels[form], 'Biến X', 'Biến Y',
        pairs.map(([x, y], i) => ({ label: String(i + 1), x, y })))),
    };
  }
  if (analysis.kind === 'regression-audit' || analysis.kind === 'classification-audit' || analysis.kind === 'fold-audit') {
    return analyzeModel(analysis, effects.filter((effect): effect is ModelEffect =>
      effect.kind === 'inspect-model' || effect.kind === 'score-cut'));
  }
  const snapshot = effects.find(effect => effect.kind === 'snapshot')?.value ?? 'final';
  const result = compareConversion(...analysis[snapshot]);
  return metricOutput([
    ['Conversion nhóm kiểm soát', result.control], ['Conversion nhóm thử nghiệm', result.treatment],
    ['Chênh lệch (điểm %)', result.diff * 100], ['Lift tương đối (%)', result.lift === null ? null : result.lift * 100],
    ['p hai phía (z gộp)', result.p], ['CI Newcombe 95% · dưới (điểm %)', result.low * 100],
    ['CI Newcombe 95% · trên (điểm %)', result.high * 100],
  ], [chart('bar', 'Conversion theo nhóm', 'Nhóm', '%',
    points([['Kiểm soát', result.control * 100], ['Thử nghiệm', result.treatment * 100]]))]);
}
