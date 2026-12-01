import { z } from 'zod';

const Column = z.string().min(1).max(60);
const Cell = z.union([z.number(), z.string().max(500), z.null()]);
type Cell = z.infer<typeof Cell>;
const MAX_ROWS = 200;

export const CsvDatasetSchema = z.object({ id: Column, csv: z.string().min(1).max(64 * 1024) }).strict();
export type CsvDataset = z.infer<typeof CsvDatasetSchema>;
export type TableValue = { columns: string[]; rows: Cell[][]; lineage: string[][] };
const TableMetric = z.enum(['size', 'count', 'sum', 'mean']);
const Predicate = z.object({
  column: Column, op: z.enum(['eq', 'gte', 'missing']), value: Cell,
}).strict();

export const TableActionSchema = z.discriminatedUnion('op', [
  z.object({ op: z.literal('select'), columns: z.array(Column).min(1).max(12),
    start: z.int().min(0).max(199).optional(), stop: z.int().min(1).max(200).optional(),
    labels: z.object({ key: Column, values: z.array(Cell).min(1).max(20) }).strict().optional() }).strict(),
  z.object({ op: z.literal('inspect'), mode: z.enum(['schema', 'head', 'sample', 'describe']) }).strict(),
  z.object({ op: z.literal('filter'), conditions: z.array(Predicate).min(1).max(4) }).strict(),
  z.object({ op: z.literal('sort'), column: Column, descending: z.boolean() }).strict(),
  z.object({ op: z.literal('convert'), column: Column, mode: z.enum(['number', 'lower', 'date', 'month']) }).strict(),
  z.object({ op: z.literal('group'), keys: z.array(Column).min(1).max(4), value: Column, metric: TableMetric }).strict(),
  z.object({ op: z.literal('transform'), key: Column, value: Column }).strict(),
  z.object({ op: z.literal('merge'), right: Column, key: Column, how: z.enum(['inner', 'left']),
    validate: z.enum(['one_to_one', 'one_to_many', 'many_to_one', 'many_to_many']).optional() }).strict(),
  z.object({ op: z.literal('concat'), right: Column }).strict(),
  z.object({ op: z.literal('pivot'), index: Column, column: Column, value: Column, aggregate: z.boolean() }).strict(),
  z.object({ op: z.literal('melt'), key: Column, values: z.array(Column).min(1).max(10) }).strict(),
  z.object({ op: z.literal('window'), value: Column, mode: z.enum(['rolling', 'expanding']),
    width: z.int().min(1).max(20) }).strict(),
  z.object({ op: z.literal('resample'), date: Column, value: Column }).strict(),
  z.object({ op: z.literal('revenue_part'), dimension: z.enum(['month', 'customer', 'product']), key: Column, value: Column }).strict(),
]);
export type TableAction = z.infer<typeof TableActionSchema>;

function table(columns: string[], rows: Cell[][], lineage?: string[][]): TableValue {
  if (!columns.length || columns.length > 24 || new Set(columns).size !== columns.length ||
      rows.length > MAX_ROWS || rows.some(row => row.length !== columns.length)) {
    throw new Error('Bảng vượt giới hạn hoặc có schema không hợp lệ.');
  }
  return { columns, rows, lineage: lineage ?? rows.map(() => []) };
}

function csvRows(csv: string): string[][] {
  const result: string[][] = [];
  let row: string[] = [];
  let cell = '', quoted = false, closed = false;
  const input = csv.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  function pushCell() { row.push(cell); cell = ''; closed = false; }
  function pushRow() {
    pushCell();
    if (!(row.length === 1 && row[0] === '')) result.push(row);
    row = [];
  }
  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') { cell += '"'; i += 1; }
      else if (char === '"') { quoted = false; closed = true; }
      else cell += char;
      continue;
    }
    if (char === '\n') pushRow();
    else if (char === ',') pushCell();
    else if (char === '"' && cell === '' && !closed) quoted = true;
    else if (char === '"' || closed) throw new Error('Dấu ngoặc kép trong CSV không hợp lệ.');
    else cell += char;
  }
  if (quoted) throw new Error('CSV thiếu dấu đóng ngoặc kép.');
  if (row.length || cell || closed) pushRow();
  return result;
}

export function readCsv(dataset: CsvDataset): TableValue {
  const [headers, ...rows] = csvRows(dataset.csv);
  if (!headers?.length || headers.some(name => !name || name.length > 60) || rows.some(row => row.some(cell => cell.length > 500))) {
    throw new Error('CSV cần tiêu đề cột và giá trị trong giới hạn của bài.');
  }
  const parsed = rows.map(row => row.map(value => {
    if (value === '') return null;
    if (!/^[+-]?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value)) return value;
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : value;
  }));
  return table(headers, parsed, rows.map((_, index) => [`${dataset.id}#${index + 1}`]));
}

function col(value: TableValue, name: string) {
  const index = value.columns.indexOf(name);
  if (index < 0) throw new Error(`Cột "${name}" chưa có trong bảng.`);
  return index;
}

function numeric(value: Cell): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('Cần chuyển cột sang kiểu số trước.');
  return value;
}

function month(value: Cell) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Ngày cần ở dạng YYYY-MM-DD.');
  const date = new Date(value + 'T00:00:00.000Z');
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new Error('Ngày không hợp lệ.');
  return value.slice(0, 7);
}

function measure(cells: Cell[], metric: z.infer<typeof TableMetric>): Cell {
  if (metric === 'size') return cells.length;
  const valid = cells.filter(cell => cell !== null);
  if (metric === 'count') return valid.length;
  const sum = valid.reduce<number>((total, cell) => total + numeric(cell), 0);
  return metric === 'sum' ? sum : valid.length ? sum / valid.length : null;
}

function group(value: TableValue, keys: string[], name: string, metric: z.infer<typeof TableMetric>) {
  const indexes = keys.map(key => col(value, key));
  const at = col(value, name);
  const groups = new Map<string, { key: Cell[]; cells: Cell[]; lineage: string[] }>();
  value.rows.forEach((row, index) => {
    const key = indexes.map(i => row[i]);
    if (key.includes(null)) return; // pandas groupby default dropna=True.
    const id = JSON.stringify(key);
    const entry = groups.get(id) ?? { key, cells: [], lineage: [] };
    entry.cells.push(row[at]);
    entry.lineage.push(...value.lineage[index]);
    groups.set(id, entry);
  });
  const entries = [...groups.values()];
  return table([...keys, metric], entries.map(item => [...item.key, measure(item.cells, metric)]),
    entries.map(item => item.lineage));
}

export function joinTables(left: TableValue, right: TableValue, action: Extract<TableAction, { op: 'merge' }>) {
  const leftKey = col(left, action.key), rightKey = col(right, action.key);
  const unique = (source: TableValue, index: number) => new Set(source.rows.map(row => row[index])).size === source.rows.length;
  if ((action.validate === 'one_to_many' || action.validate === 'one_to_one') && !unique(left, leftKey)) {
    throw new Error('Khóa ở bảng trái bị trùng. Kiểm tra cardinality trước khi ghép.');
  }
  if ((action.validate === 'many_to_one' || action.validate === 'one_to_one') && !unique(right, rightKey)) {
    throw new Error('Khóa ở bảng phải bị trùng. Kiểm tra cardinality trước khi ghép.');
  }

  const rightIndexes = right.columns.map((_, i) => i).filter(i => i !== rightKey);
  const rightNames = rightIndexes.map(i => right.columns[i]);
  const names = left.columns.map(name => name !== action.key && rightNames.includes(name) ? name + '_x' : name)
    .concat(rightNames.map(name => left.columns.includes(name) ? name + '_y' : name));
  const rows: Cell[][] = [];
  const lineage: string[][] = [];
  left.rows.forEach((row, i) => {
    const matches = right.rows.map((other, j) => other[rightKey] === row[leftKey] ? j : -1).filter(j => j >= 0);
    if (!matches.length && action.how === 'left') matches.push(-1);
    for (const j of matches) {
      if (rows.length >= MAX_ROWS) throw new Error('Kết quả merge vượt 200 dòng.');
      rows.push([...row, ...rightIndexes.map(column => j === -1 ? null : right.rows[j][column])]);
      lineage.push([...left.lineage[i], ...(right.lineage[j] ?? [])]);
    }
  });
  return table(names, rows, lineage);
}

function subset(value: TableValue, indices: number[], columns = value.columns) {
  const positions = columns.map(name => col(value, name));
  return table(columns, indices.map(i => positions.map(j => value.rows[i][j])), indices.map(i => value.lineage[i]));
}

function pivot(value: TableValue, action: Extract<TableAction, { op: 'pivot' }>) {
  const index = col(value, action.index), column = col(value, action.column), at = col(value, action.value);
  const rowKeys = [...new Set(value.rows.map(row => row[index]))].filter(key => key !== null);
  const colKeys = [...new Set(value.rows.map(row => row[column]))].filter(key => key !== null);
  const lineage = rowKeys.map((): string[] => []);
  const rows = rowKeys.map((key, row) => [key, ...colKeys.map(label => {
    const matches = value.rows.flatMap((entry, i) => entry[index] === key && entry[column] === label ? [i] : []);
    lineage[row].push(...matches.flatMap(i => value.lineage[i]));
    if (!matches.length) return null;
    if (!action.aggregate && matches.length > 1) throw new Error('Pivot có cặp khóa trùng. Chọn pivot_table với hàm tổng hợp.');
    return action.aggregate ? measure(matches.map(i => value.rows[i][at]), 'sum') : value.rows[matches[0]][at];
  })]);
  return table([action.index, ...colKeys.map(String)], rows, lineage);
}

export function applyTable(value: TableValue, action: TableAction, datasets: readonly CsvDataset[], origin = value): TableValue {
  const right = (id: string) => {
    const dataset = datasets.find(item => item.id === id);
    if (!dataset) throw new Error('Không tìm thấy bảng để ghép.');
    return readCsv(dataset);
  };
  switch (action.op) {
    case 'select': {
      const positions = value.rows.map((_, i) => i);
      if (!action.labels) return subset(value, positions.slice(action.start, action.stop), action.columns);
      const { key, values } = action.labels;
      const index = col(value, key);
      return subset(value, positions.filter(i => values.includes(value.rows[i][index])), action.columns);
    }
    case 'inspect': {
      if (action.mode === 'head') return subset(value, value.rows.map((_, i) => i).slice(0, 3));
      if (action.mode === 'sample') return subset(value, value.rows.map((_, i) => i).filter(i => i % 2 === 1).slice(0, 3));
      return table(['column', 'type', 'valid', 'missing', 'unique', ...(action.mode === 'describe' ? ['mean'] : [])],
        value.columns.map((name, i) => {
          const cells = value.rows.map(row => row[i]);
          const valid = cells.filter(cell => cell !== null);
          const isNumeric = valid.length > 0 && valid.every(cell => typeof cell === 'number');
          return [name, isNumeric ? 'number' : 'object', valid.length, cells.length - valid.length, new Set(valid).size,
            ...(action.mode === 'describe' ? [isNumeric ? measure(cells, 'mean') : null] : [])];
        }));
    }
    case 'filter': {
      const conditions = action.conditions.map(item => ({ ...item, i: col(value, item.column) }));
      return subset(value, value.rows.flatMap((row, index) => conditions.every(item => {
        const current = row[item.i];
        if (item.op === 'eq') return current === item.value;
        if (item.op === 'missing') return current === null;
        return typeof current === 'number' && typeof item.value === 'number' && current >= item.value;
      }) ? [index] : []));
    }
    case 'sort': {
      const index = col(value, action.column);
      const sign = action.descending ? -1 : 1;
      return subset(value, value.rows.map((_, i) => i).sort((a, b) => {
        const x = value.rows[a][index], y = value.rows[b][index];
        if (x === null) return y === null ? 0 : 1;
        if (y === null) return -1;
        return sign * (typeof x === 'number' && typeof y === 'number' ? x - y :
          String(x) < String(y) ? -1 : String(x) > String(y) ? 1 : 0);
      }));
    }
    case 'convert': {
      const index = col(value, action.column);
      return table(value.columns, value.rows.map(row => row.map((cell, i) => {
        if (i !== index || cell === null) return cell;
        switch (action.mode) {
          case 'number': {
            const parsed = Number(cell);
            return String(cell).trim().length && Number.isFinite(parsed) ? parsed : null;
          }
          case 'lower': return String(cell).toLocaleLowerCase('vi-VN');
          case 'date': month(cell); return cell;
          case 'month': return month(cell);
        }
      })), value.lineage);
    }
    case 'group': return group(value, action.keys, action.value, action.metric);
    case 'transform': {
      const key = col(value, action.key);
      const means = group(value, [action.key], action.value, 'mean');
      return table([...value.columns, 'group_mean'],
        value.rows.map(row => [...row, means.rows.find(item => item[0] === row[key])?.[1] ?? null]), value.lineage);
    }
    case 'merge': return joinTables(value, right(action.right), action);
    case 'concat': {
      const other = right(action.right);
      const columns = [...new Set([...value.columns, ...other.columns])];
      const align = (input: TableValue) => input.rows.map(row => columns.map(name => row[input.columns.indexOf(name)] ?? null));
      return table(columns, [...align(value), ...align(other)], [...value.lineage, ...other.lineage]);
    }
    case 'pivot': return pivot(value, action);
    case 'melt': {
      const key = col(value, action.key);
      const indexes = action.values.map(name => col(value, name));
      return table([action.key, 'variable', 'value'],
        indexes.flatMap(i => value.rows.map(row => [row[key], value.columns[i], row[i]])),
        indexes.flatMap(() => value.lineage));
    }
    case 'window': {
      const at = col(value, action.value);
      return table([...value.columns, action.mode], value.rows.map((row, index) => {
        const start = action.mode === 'expanding' ? 0 : Math.max(0, index + 1 - action.width);
        const window = value.rows.slice(start, index + 1).map(item => item[at]);
        const complete = action.mode === 'expanding' || window.length === action.width && !window.includes(null);
        return [...row, complete ? measure(window, 'mean') : null];
      }), value.lineage);
    }
    case 'resample': {
      const at = col(value, action.date);
      const normalized = table(value.columns, value.rows.map(row => row.map((cell, i) => i === at ? month(cell) : cell)), value.lineage);
      return group(normalized, [action.date], action.value, 'sum');
    }
    case 'revenue_part': {
      const columns = ['dimension', 'key', 'revenue'];
      const result = action.dimension === 'month'
        ? applyTable(origin, { op: 'resample', date: action.key, value: action.value }, datasets)
        : group(origin, [action.key], action.value, 'sum');
      const prior = value.columns.length === columns.length && columns.every((column, index) => value.columns[index] === column)
        ? value.rows.flatMap((row, index) => row[0] === action.dimension ? [] : [index])
        : [];
      return table(columns, [...prior.map(index => value.rows[index]), ...result.rows.map(row => [action.dimension, ...row])],
        [...prior.map(index => value.lineage[index]), ...result.lineage]);
    }
  }
}
