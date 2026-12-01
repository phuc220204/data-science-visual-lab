import { z } from 'zod';
import { IdSchema, TextSchema } from './curriculum/schema';

const ids = z.array(IdSchema).max(40);
export const PIPELINE_NODES = ['source', 'select', 'rename', 'split', 'fit', 'transform', 'resample', 'train', 'predict', 'evaluate'] as const;
const nodeHeader = z.object({ id: IdSchema, label: TextSchema });
const NodeSchema = z.discriminatedUnion('op', [
  nodeHeader.extend({ op: z.literal('source') }).strict(),
  nodeHeader.extend({ op: z.literal('select'), features: ids.min(1) }).strict(),
  nodeHeader.extend({ op: z.literal('rename') }).strict(),
  nodeHeader.extend({ op: z.literal('split'), plan: IdSchema }).strict(),
  nodeHeader.extend({ op: z.literal('fit'), method: z.enum(['impute', 'scale', 'select', 'encode']) }).strict(),
  nodeHeader.extend({ op: z.literal('transform') }).strict(),
  nodeHeader.extend({ op: z.literal('resample') }).strict(),
  nodeHeader.extend({ op: z.literal('train') }).strict(),
  nodeHeader.extend({ op: z.literal('predict') }).strict(),
  nodeHeader.extend({ op: z.literal('evaluate') }).strict(),
]);

const EdgeSchema = z.object({ from: IdSchema, fromPort: IdSchema, to: IdSchema, toPort: IdSchema }).strict();
export const PipelineArtifactSchema = z.object({
  kind: z.literal('pipeline'), nodes: ids.max(32), edges: z.array(EdgeSchema).max(64),
}).strict();
export type PipelineArtifact = z.infer<typeof PipelineArtifactSchema>;
export type PipelineEdge = z.infer<typeof EdgeSchema>;
export type PipelineNode = z.infer<typeof NodeSchema>;

const FoldSchema = z.object({ train: ids.min(1), held: ids.min(1) }).strict();
export const PipelineCaseSchema = z.object({
  kind: z.literal('pipeline'), id: IdSchema, title: TextSchema, description: TextSchema,
  nodes: z.array(NodeSchema).min(4).max(32),
  rows: z.array(z.object({ id: IdSchema, entity: IdSchema, at: z.int() }).strict()).min(4).max(40),
  features: z.array(z.object({
    id: IdSchema, label: TextSchema, readyAt: z.int(), role: z.enum(['feature', 'target']),
  }).strict()).min(1).max(12),
  predictionAt: z.int(),
  splits: z.array(z.object({ id: IdSchema, folds: z.array(FoldSchema).min(1).max(5) }).strict()).min(1).max(12),
  rules: z.object({
    grouped: z.boolean(), temporal: z.boolean(), minFolds: z.int().min(1).max(5),
    requireFit: z.boolean(), requireResampling: z.boolean(),
  }).strict(),
  initial: PipelineArtifactSchema,
  benchmark: z.object({
    risky: z.number().min(0).max(1), held: z.number().min(0).max(1), explanation: TextSchema,
  }).strict().optional(),
}).strict();
export type PipelineCase = z.infer<typeof PipelineCaseSchema>;

type Port = 'data' | 'state' | 'model' | 'predictions';
export const pipelinePorts = {
  source: { inputs: {}, outputs: { data: 'data' } },
  select: { inputs: { data: 'data' }, outputs: { data: 'data' } },
  rename: { inputs: { data: 'data' }, outputs: { data: 'data' } },
  split: { inputs: { data: 'data' }, outputs: { train: 'data', held: 'data' } },
  fit: { inputs: { data: 'data' }, outputs: { state: 'state' } },
  transform: { inputs: { data: 'data', state: 'state' }, outputs: { data: 'data' } },
  resample: { inputs: { data: 'data' }, outputs: { data: 'data' } },
  train: { inputs: { data: 'data' }, outputs: { model: 'model' } },
  predict: { inputs: { data: 'data', model: 'model' }, outputs: { predictions: 'predictions' } },
  evaluate: { inputs: { predictions: 'predictions' }, outputs: {} },
} satisfies Record<PipelineNode['op'], { inputs: Record<string, Port>; outputs: Record<string, Port> }>;

export function inputPorts(node: PipelineNode): Record<string, Port> { return pipelinePorts[node.op].inputs; }
export function outputPorts(node: PipelineNode): Record<string, Port> { return pipelinePorts[node.op].outputs; }
export const edgeKey = (edge: PipelineEdge) => [edge.from, edge.fromPort, edge.to, edge.toPort].join(':');

type Issue = { node: string; code: string; message: string };
type GraphCheck = { order: PipelineNode[]; issues: Issue[]; finish?: PipelineNode };

export function checkGraph(lab: PipelineCase, artifact: PipelineArtifact): GraphCheck {
  const issues: Issue[] = [];
  const add = (node: string, code: string, message: string) => issues.push({ node, code, message });
  const catalog = new Map(lab.nodes.map(node => [node.id, node]));
  const nodes = artifact.nodes.flatMap(id => {
    const node = catalog.get(id);
    if (!node) add(id, 'node', 'Nút này không có trong bảng thao tác.');
    return node ? [node] : [];
  });
  const active = new Map(nodes.map(node => [node.id, node]));
  if (active.size !== nodes.length) add('graph', 'duplicate', 'Có nút trùng trong pipeline.');

  const incoming = new Set<string>();
  const validEdges = artifact.edges.filter(edge => {
    const from = active.get(edge.from), to = active.get(edge.to);
    const output = from && outputPorts(from)[edge.fromPort];
    const input = to && inputPorts(to)[edge.toPort];
    const destination = `${edge.to}:${edge.toPort}`;
    if (!output || !input || input !== output || edge.from === edge.to) {
      add(edge.to, 'port', 'Nối hai cổng cùng kiểu và khác nút.');
      return false;
    }
    if (incoming.has(destination)) {
      add(edge.to, 'port', 'Mỗi cổng đầu vào chỉ nhận một kết nối.');
      return false;
    }
    incoming.add(destination);
    return true;
  });
  const finishes = nodes.filter(node => node.op === 'evaluate');
  const finish = finishes[0];
  if (finishes.length !== 1) add('graph', 'evaluate', 'Pipeline cần đúng một bước đánh giá.');
  if (nodes.filter(node => node.op === 'source').length !== 1) add('graph', 'source', 'Dùng một nguồn dữ liệu.');
  if (nodes.filter(node => node.op === 'split').length !== 1) add('graph', 'split', 'Dùng một bước chia dữ liệu.');
  for (const node of nodes) {
    if (Object.keys(inputPorts(node)).some(port => !incoming.has(`${node.id}:${port}`))) {
      add(node.id, 'missing', 'Có cổng đầu vào chưa được nối.');
    }
  }
  const pending = new Map([...active.keys()].map(id => [id, validEdges.filter(edge => edge.to === id).length]));
  const order: PipelineNode[] = [];
  while (pending.size) {
    const next = [...pending].find(([, count]) => count === 0);
    if (!next) {
      add('graph', 'cycle', 'Đồ thị có chu trình. Hãy bỏ kết nối quay ngược.');
      break;
    }
    const [id] = next;
    pending.delete(id);
    order.push(active.get(id)!);
    for (const edge of validEdges.filter(item => item.from === id)) pending.set(edge.to, pending.get(edge.to)! - 1);
  }
  if (finish && !issues.length) {
    const ancestors = new Set([finish.id]);
    for (const node of [...order].reverse()) {
      if (!ancestors.has(node.id)) continue;
      for (const edge of validEdges.filter(item => item.to === node.id)) ancestors.add(edge.from);
    }
    if (nodes.some(node => !ancestors.has(node.id))) add('graph', 'unused', 'Có nút nằm ngoài quy trình đánh giá.');
  }
  return { order, issues, finish };
}

type Rows = {
  type: 'data'; ids: string[]; features: string[]; partition: 'raw' | 'train' | 'held';
  via: string[]; fitted: boolean; resampled: boolean;
};
type State = { type: 'state'; train: Rows };
type Model = { type: 'model'; train: Rows };
type Predictions = { type: 'predictions'; train: Rows; held: Rows };
type Flow = Rows | State | Model | Predictions;

function rowSubset(rows: Rows, ids: string[], partition: Rows['partition'], via: string[]): Rows {
  return { ...rows, ids: rows.ids.filter(id => ids.includes(id)), partition, via };
}

function inspectFold(lab: PipelineCase, graph: GraphCheck, artifact: PipelineArtifact, fold: z.infer<typeof FoldSchema>) {
  const issues: Issue[] = [];
  const values = new Map<string, Flow>();
  const rows = new Map(lab.rows.map(row => [row.id, row]));
  const features = new Map(lab.features.map(feature => [feature.id, feature]));

  for (const node of graph.order) {
    const issue = (code: string, message: string, data?: Rows) => {
      const path = data ? ` (${[...data.via, node.id].join(' → ')})` : '';
      issues.push({ node: node.id, code, message: message + path });
    };
    const input = (port: string): Flow | undefined => {
      const edge = artifact.edges.find(link => link.to === node.id && link.toPort === port);
      return edge && values.get(`${edge.from}:${edge.fromPort}`);
    };
    const write = (port: string, value: Flow) => values.set(`${node.id}:${port}`, value);
    const data = input('data');
    const via = data?.type === 'data' ? [...data.via, node.id] : [node.id];
    const checkFeatures = (portion: Rows) => {
      for (const id of portion.features) {
        const feature = features.get(id);
        if (!feature || feature.role === 'target' || feature.readyAt > lab.predictionAt) {
          issue('feature', `Feature "${feature?.label ?? id}" chưa có lúc dự đoán hoặc mang nhãn mục tiêu.`, portion);
        }
      }
    };

    switch (node.op) {
      case 'source':
        write('data', { type: 'data', ids: lab.rows.map(row => row.id), features: lab.features.map(feature => feature.id),
          partition: 'raw', fitted: false, resampled: false, via });
        break;
      case 'select':
        if (data?.type === 'data') {
          const selected = data.features.filter(id => node.features.includes(id));
          if (selected.length !== node.features.length) issue('feature', 'Cột được chọn chưa có trong dữ liệu.', data);
          write('data', { ...data, features: selected, via });
        }
        break;
      case 'rename':
        if (data?.type === 'data') write('data', { ...data, via });
        break;
      case 'split':
        if (data?.type === 'data') {
          write('train', rowSubset(data, fold.train, 'train', via));
          write('held', rowSubset(data, fold.held, 'held', via));
        }
        break;
      case 'fit':
      case 'resample':
        if (data?.type === 'data') {
          if (data.partition !== 'train') issue(
            node.op === 'fit' ? 'fit-scope' : 'resampling',
            node.op === 'fit' ? 'Fit chỉ được dùng phần train của fold.' : 'SMOTE chỉ áp dụng sau split, trong train của mỗi fold.',
            data,
          );
          checkFeatures(data);
          if (node.op === 'fit') write('state', { type: 'state', train: { ...data, via } });
          else write('data', { ...data, resampled: true, via });
        }
        break;
      case 'transform': {
        const state = input('state');
        if (data?.type === 'data' && state?.type === 'state') {
          if (state.train.partition !== 'train') issue('fit-scope', 'Transform đang dùng tham số fit bên ngoài train.', data);
          if (JSON.stringify(state.train.features) !== JSON.stringify(data.features)) {
            issue('feature-schema', 'Schema đầu vào phải khớp với schema khi fit.', data);
          }
          write('data', { ...data, fitted: true, via });
        }
        break;
      }
      case 'train':
        if (data?.type === 'data') {
          if (data.partition !== 'train') issue('train-scope', 'Chỉ train mô hình bằng phần train của fold.', data);
          checkFeatures(data);
          write('model', { type: 'model', train: { ...data, via } });
        }
        break;
      case 'predict': {
        const model = input('model');
        if (data?.type === 'data' && model?.type === 'model') {
          checkFeatures(data);
          if (JSON.stringify(model.train.features) !== JSON.stringify(data.features)) {
            issue('feature-schema', 'Dự đoán và train phải dùng cùng tập feature theo cùng thứ tự.', data);
          }
          write('predictions', { type: 'predictions', train: model.train, held: { ...data, via } });
        }
        break;
      }
      case 'evaluate': {
        const result = input('predictions');
        if (result?.type !== 'predictions') {
          issue('evaluation', 'Bước đánh giá cần đầu ra dự đoán.');
          break;
        }
        const train = result.train, held = result.held;
        if (held.partition !== 'held' || !held.ids.length || train.ids.some(id => held.ids.includes(id))) {
          issue('partition', 'Đánh giá dùng các dòng giữ riêng, tách khỏi train.', held);
        }
        if (lab.rules.requireFit && (!train.fitted || !held.fitted)) {
          issue('preprocessing', 'Dùng tham số fit trên train khi transform cả train lẫn phần giữ riêng.', held);
        }
        if (lab.rules.requireResampling && !train.resampled) issue('resampling', 'Pipeline cần SMOTE trong train của fold.', train);
        if (held.resampled) issue('resampling', 'Phần giữ riêng phải giữ phân bố gốc.', held);

        const trainRows = train.ids.flatMap(id => rows.get(id) ?? []);
        const heldRows = held.ids.flatMap(id => rows.get(id) ?? []);
        const trainEntities = new Set(trainRows.map(row => row.entity));
        if (lab.rules.grouped && heldRows.some(row => trainEntities.has(row.entity))) {
          issue('entity', 'Cùng thực thể xuất hiện trong cả train và dữ liệu giữ riêng.', held);
        }
        if (lab.rules.temporal && Math.max(...trainRows.map(row => row.at)) >= Math.min(...heldRows.map(row => row.at))) {
          issue('time', 'Các dòng train phải diễn ra trước các dòng giữ riêng.', held);
        }
        break;
      }
    }
  }
  return issues;
}

export function inspectPipeline(lab: PipelineCase, artifact: PipelineArtifact): Issue[] {
  const graph = checkGraph(lab, artifact);
  if (graph.issues.length) return graph.issues;
  const split = graph.order.find(node => node.op === 'split');
  const plan = split && lab.splits.find(item => item.id === split.plan);
  if (!plan || plan.folds.length < lab.rules.minFolds) {
    return [{ node: split?.id ?? 'graph', code: 'folds', message: 'Bộ chia chưa đáp ứng số fold yêu cầu.' }];
  }
  const findings = plan.folds.flatMap(fold => inspectFold(lab, graph, artifact, fold));
  return [...new Map(findings.map(issue => [`${issue.node}:${issue.code}:${issue.message}`, issue])).values()];
}

export function auditPipeline(lab: PipelineCase): string[] {
  const errors: string[] = [];
  const unique = (ids: string[]) => ids.length === new Set(ids).size;
  if (![lab.nodes, lab.rows, lab.features, lab.splits].every(items => unique(items.map(item => item.id)))) {
    errors.push('duplicate pipeline configuration ID');
  }
  const rows = new Set(lab.rows.map(row => row.id));
  const features = new Set(lab.features.map(feature => feature.id));
  if (!lab.splits.every(plan => plan.folds.every(fold => unique(fold.train) && unique(fold.held) &&
      [...fold.train, ...fold.held].every(id => rows.has(id)))) ||
      lab.nodes.some(node => node.op === 'split' && !lab.splits.some(item => item.id === node.plan) ||
        node.op === 'select' && (!unique(node.features) || !node.features.every(id => features.has(id))))) {
    errors.push('invalid fold, row or feature reference');
  }
  if (checkGraph(lab, lab.initial).issues.some(issue => ['node', 'duplicate', 'port', 'cycle'].includes(issue.code))) {
    errors.push('invalid starter graph');
  }
  return errors.map(error => `${lab.id}: ${error}`);
}
