import { z } from 'zod';

export const MAX_ARRAY_CELLS = 400;
const sizeOf = (shape: readonly number[]) => shape.reduce((size, dimension) => size * dimension, 1);
const Shape = z.array(z.int().min(0).max(MAX_ARRAY_CELLS)).max(3);
const Cell = z.number().nullable();

export const ArrayValueSchema = z.object({
  shape: Shape, cells: z.array(Cell).max(MAX_ARRAY_CELLS),
  dtype: z.enum(['int64', 'float64', 'bool']),
}).strict().refine(value => sizeOf(value.shape) === value.cells.length &&
  value.cells.every(cell => value.dtype === 'float64' || (cell !== null && Number.isSafeInteger(cell) &&
    (value.dtype !== 'bool' || cell === 0 || cell === 1))));

export type ArrayValue = z.infer<typeof ArrayValueSchema>;
const Axis = z.int().min(0).max(2);
const Scalar = z.number().min(-1e9).max(1e9);
const Index = z.int().min(-MAX_ARRAY_CELLS).max(MAX_ARRAY_CELLS);

export const MatrixActionSchema = z.discriminatedUnion('op', [
  z.object({ op: z.literal('array'), value: ArrayValueSchema }).strict(),
  z.object({ op: z.literal('reshape'), shape: z.array(z.int().min(-1).max(MAX_ARRAY_CELLS)).max(3) }).strict(),
  z.object({ op: z.literal('transpose') }).strict(),
  z.object({ op: z.literal('slice'), axis: Axis, start: Index, stop: Index }).strict(),
  z.object({ op: z.literal('index'), axis: Axis, index: Index }).strict(),
  z.object({ op: z.literal('mask'), comparison: z.enum(['ge', 'lt', 'eq']), value: Scalar }).strict(),
  z.object({ op: z.literal('where'), atLeast: Scalar, yes: Scalar, no: Scalar }).strict(),
  z.object({ op: z.literal('select'), cutoffs: z.tuple([Scalar, Scalar]), outputs: z.tuple([Scalar, Scalar, Scalar]) }).strict(),
  z.object({ op: z.literal('isnan') }).strict(),
  z.object({ op: z.literal('order'), mode: z.enum(['sort', 'argsort', 'unique']) }).strict(),
  z.object({ op: z.literal('add'), right: ArrayValueSchema }).strict(),
  z.object({ op: z.literal('reduce'), metric: z.enum(['sum', 'mean', 'median', 'var', 'std', 'quantile']),
    axis: Axis.optional(), skipMissing: z.boolean().optional(), q: z.number().min(0).max(1).optional() }).strict(),
  z.object({ op: z.literal('combine'), mode: z.enum(['concat', 'stack']), axis: Axis, right: ArrayValueSchema }).strict(),
  z.object({ op: z.literal('fill'), shape: Shape, value: Scalar }).strict(),
  z.object({ op: z.literal('range'), start: Scalar, stop: Scalar, step: Scalar }).strict(),
  z.object({ op: z.literal('linspace'), start: Scalar, stop: Scalar, count: z.int().min(1).max(MAX_ARRAY_CELLS) }).strict(),
  z.object({ op: z.literal('algebra'), mode: z.enum(['dot', 'matmul', 'norm', 'inv', 'eig', 'svd', 'solve']),
    right: ArrayValueSchema.optional() }).strict(),
  z.object({ op: z.literal('sample'), distribution: z.enum(['normal', 'binomial', 'uniform', 'integers', 'choice']),
    seed: z.int().min(0).max(0xffffffff), n: z.int().min(2).max(10000) }).strict(),
]);
export type MatrixAction = z.infer<typeof MatrixActionSchema>;

function array(shape: number[], cells: (number | null)[], dtype: ArrayValue['dtype'] = 'float64'): ArrayValue {
  return ArrayValueSchema.parse({ shape, cells, dtype });
}

function newArray(shape: number[], read: (coordinates: number[], index: number) => number | null, dtype: ArrayValue['dtype'] = 'float64') {
  const size = sizeOf(shape);
  if (size > MAX_ARRAY_CELLS) throw new Error('Kết quả vượt giới hạn 400 phần tử.');
  return array(shape, Array.from({ length: size }, (_, index) => {
    let offset = index;
    const coords = [...shape].reverse().map(dim => {
      const coord = offset % dim;
      offset = Math.floor(offset / dim);
      return coord;
    }).reverse();
    return read(coords, index);
  }), dtype);
}

function offset(shape: readonly number[], coordinates: readonly number[]) {
  return shape.reduce((index, dimension, axis) => index * dimension + coordinates[axis], 0);
}

function checkAxis(value: ArrayValue, axis: number) {
  if (axis >= value.shape.length) throw new Error('Trục không tồn tại trong shape hiện tại.');
  return value.shape[axis];
}

function normalizeIndex(index: number, size: number) { return index < 0 ? index + size : index; }

function reshape(value: ArrayValue, requested: number[]) {
  const inferAt = requested.indexOf(-1);
  const known = sizeOf(requested.filter(dim => dim !== -1));
  if (requested.filter(dim => dim === -1).length > 1 ||
      (inferAt >= 0 && (known === 0 || value.cells.length % known))) {
    throw new Error('Chỉ suy ra một chiều khi kích thước chia hết.');
  }
  const shape = requested.map(dim => dim === -1 ? value.cells.length / known : dim);
  if (sizeOf(shape) !== value.cells.length) throw new Error('Reshape phải giữ nguyên tổng số phần tử.');
  return array(shape, value.cells, value.dtype);
}

function broadcast(left: ArrayValue, right: ArrayValue) {
  const rank = Math.max(left.shape.length, right.shape.length);
  const pad = (shape: number[]) => [...Array<number>(rank - shape.length).fill(1), ...shape];
  const a = pad(left.shape), b = pad(right.shape);
  const shape = a.map((dimension, i) => {
    if (dimension === 1) return b[i];
    if (b[i] === 1 || dimension === b[i]) return dimension;
    throw new Error('Broadcasting cần hai chiều bằng nhau hoặc một chiều bằng 1, căn từ phải.');
  });
  return newArray(shape, coordinates => {
    const x = left.cells[offset(a, coordinates.map((n, i) => a[i] === 1 ? 0 : n))];
    const y = right.cells[offset(b, coordinates.map((n, i) => b[i] === 1 ? 0 : n))];
    return x === null || y === null ? null : x + y;
  }, left.dtype === 'int64' && right.dtype === 'int64' ? 'int64' : 'float64');
}

function reduce(value: ArrayValue, action: Extract<MatrixAction, { op: 'reduce' }>) {
  const measure = (cells: (number | null)[]) => {
    const numbers = cells.filter((item): item is number => item !== null);
    if ((!action.skipMissing && numbers.length !== cells.length) || (numbers.length === 0 && action.metric !== 'sum')) return null;
    const sum = numbers.reduce((total, n) => total + n, 0);
    const mean = sum / numbers.length;
    switch (action.metric) {
      case 'sum': return sum;
      case 'mean': return mean;
      case 'std':
      case 'var': {
        const variance = numbers.reduce((total, n) => total + (n - mean) ** 2, 0) / numbers.length;
        return action.metric === 'std' ? Math.sqrt(variance) : variance;
      }
      case 'median':
      case 'quantile': {
        numbers.sort((a, b) => a - b);
        const position = (numbers.length - 1) * (action.metric === 'median' ? 0.5 : action.q ?? 0.5);
        const low = Math.floor(position), high = Math.ceil(position);
        return numbers[low] + (position - low) * (numbers[high] - numbers[low]);
      }
    }
  };
  const axis = action.axis;
  if (axis === undefined) return array([], [measure(value.cells)]);
  const count = checkAxis(value, axis);
  const outputShape = value.shape.filter((_, i) => i !== axis);
  return newArray(outputShape, coordinates => measure(Array.from({ length: count }, (_, i) => {
    const position = [...coordinates];
    position.splice(axis, 0, i);
    return value.cells[offset(value.shape, position)];
  })));
}

function combine(left: ArrayValue, action: Extract<MatrixAction, { op: 'combine' }>) {
  const { right, axis, mode } = action;
  const rank = left.shape.length + (mode === 'stack' ? 1 : 0);
  if (axis >= rank || left.shape.length !== right.shape.length ||
      left.shape.some((n, i) => n !== right.shape[i] && (mode === 'stack' || i !== axis))) {
    throw new Error('Shape hoặc trục không tương thích để ghép.');
  }
  const shape = [...left.shape];
  if (mode === 'stack') shape.splice(axis, 0, 2);
  else shape[axis] += right.shape[axis];
  return newArray(shape, coords => {
    const position = coords[axis];
    if (mode === 'stack') {
      coords.splice(axis, 1);
      const input = position === 0 ? left : right;
      return input.cells[offset(input.shape, coords)];
    }
    if (position < left.shape[axis]) return left.cells[offset(left.shape, coords)];
    coords[axis] -= left.shape[axis];
    return right.cells[offset(right.shape, coords)];
  }, left.dtype === right.dtype ? left.dtype : 'float64');
}

function finiteCells(value: ArrayValue) {
  if (value.cells.some(cell => cell === null)) throw new Error('Đại số tuyến tính cần dữ liệu số đầy đủ.');
  return value.cells as number[];
}

function algebra(value: ArrayValue, action: Extract<MatrixAction, { op: 'algebra' }>) {
  const x = finiteCells(value);
  const right = action.right;
  const y = right ? finiteCells(right) : [];
  const [a, b, c, d] = x;
  switch (action.mode) {
    case 'norm': return array([], [Math.hypot(...x)]);
    case 'dot':
      if (value.shape.length !== 1 || right?.shape.length !== 1 || y.length !== x.length) throw new Error('Dot cần hai vector cùng độ dài.');
      return array([], [x.reduce((sum, n, i) => sum + n * y[i], 0)]);
    case 'matmul': {
      if (value.shape.length !== 2 || right?.shape.length !== 2 || value.shape[1] !== right.shape[0]) {
        throw new Error('Số cột của A phải bằng số hàng của B.');
      }
      return newArray([value.shape[0], right.shape[1]], ([row, col]) => {
        let total = 0;
        for (let i = 0; i < value.shape[1]; i += 1) total += x[row * value.shape[1] + i] * y[i * right.shape[1] + col];
        return total;
      });
    }
  }
  if (value.shape.length !== 2 || value.shape[0] !== 2 || value.shape[1] !== 2) {
    throw new Error('Bài này dùng ma trận 2×2 cho thao tác đã chọn.');
  }
  const determinant = a * d - b * c;
  if (action.mode === 'svd') {
    const trace = a * a + b * b + c * c + d * d;
    const large = (trace + Math.sqrt(Math.max(0, trace ** 2 - 4 * determinant ** 2))) / 2;
    return array([2], [Math.sqrt(large), large ? Math.abs(determinant) / Math.sqrt(large) : 0]);
  }
  if (action.mode === 'eig') {
    if (b !== c) throw new Error('Chọn ma trận đối xứng 2×2 để đọc hai trị riêng thực.');
    const gap = Math.hypot(a - d, 2 * b);
    return array([2], [(a + d + gap) / 2, (a + d - gap) / 2]);
  }
  if (Math.abs(determinant) <= Number.EPSILON * Math.max(Math.abs(a * d), Math.abs(b * c))) {
    throw new Error('Ma trận suy biến nên không có nghiệm duy nhất.');
  }
  if (action.mode === 'inv') return array([2, 2], [d, -b, -c, a].map(n => n / determinant));
  if (right?.shape.length !== 1 || y.length !== 2) throw new Error('Hệ 2×2 cần vế phải là vector hai phần tử.');
  // Eliminate with a row pivot, avoiding an explicitly computed inverse.
  const swap = Math.abs(a) < Math.abs(c);
  const [p, q, r, s, u, v] = swap ? [c, d, a, b, y[1], y[0]] : [a, b, c, d, y[0], y[1]];
  const factor = r / p;
  const second = (v - factor * u) / (s - factor * q);
  return array([2], [(u - q * second) / p, second]);
}

export function sampleArray(action: Extract<MatrixAction, { op: 'sample' }>) {
  // Mulberry32 is the reproducible lab generator. NumPy uses its own generator.
  let state = action.seed;
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let x = Math.imul(state ^ (state >>> 15), state | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const draw = () => {
    switch (action.distribution) {
      case 'normal': return Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
      case 'binomial': {
        let successes = 0;
        for (let i = 0; i < 12; i += 1) if (random() < 0.25) successes += 1;
        return successes;
      }
      case 'uniform': return random();
      case 'integers': return Math.floor(random() * 10);
      case 'choice': return [2, 4, 8][Math.floor(random() * 3)];
    }
  };
  let mean = 0, m2 = 0;
  for (let i = 1; i <= action.n; i += 1) {
    const value = draw();
    const delta = value - mean;
    mean += delta / i;
    m2 += delta * (value - mean);
  }
  return array([2], [mean, Math.sqrt(m2 / action.n)]);
}

export function applyMatrix(value: ArrayValue, action: MatrixAction): ArrayValue {
  switch (action.op) {
    case 'array': return action.value;
    case 'reshape': return reshape(value, action.shape);
    case 'transpose': return newArray([...value.shape].reverse(), coords =>
      value.cells[offset(value.shape, coords.reverse())], value.dtype);
    case 'slice':
    case 'index': {
      const axis = action.axis, length = checkAxis(value, axis);
      const shape = [...value.shape];
      if (action.op === 'index') {
        const index = normalizeIndex(action.index, length);
        if (index < 0 || index >= length) throw new Error('Chỉ số nằm ngoài dãy.');
        shape.splice(axis, 1);
        return newArray(shape, coords => {
          coords.splice(axis, 0, index);
          return value.cells[offset(value.shape, coords)];
        }, value.dtype);
      }
      const limit = (n: number) => Math.max(0, Math.min(length, normalizeIndex(n, length)));
      const start = limit(action.start);
      shape[axis] = Math.max(0, limit(action.stop) - start);
      return newArray(shape, coords => {
        coords[axis] += start;
        return value.cells[offset(value.shape, coords)];
      }, value.dtype);
    }
    case 'mask': {
      const cells = value.cells.filter(cell => cell !== null &&
        (action.comparison === 'ge' ? cell >= action.value : action.comparison === 'lt' ? cell < action.value : cell === action.value));
      return array([cells.length], cells, value.dtype);
    }
    case 'where': return array(value.shape, value.cells.map(cell => cell !== null && cell >= action.atLeast ? action.yes : action.no),
      [action.yes, action.no].every(Number.isSafeInteger) ? 'int64' : 'float64');
    case 'select':
      if (action.cutoffs[0] < action.cutoffs[1]) throw new Error('Đặt ngưỡng cao trước ngưỡng thấp.');
      return array(value.shape, value.cells.map(cell => cell === null ? action.outputs[2] :
        cell >= action.cutoffs[0] ? action.outputs[0] : cell >= action.cutoffs[1] ? action.outputs[1] : action.outputs[2]),
        action.outputs.every(Number.isSafeInteger) ? 'int64' : 'float64');
    case 'isnan': return array(value.shape, value.cells.map(cell => Number(cell === null)), 'bool');
    case 'order': {
      if (value.shape.length !== 1) throw new Error('Thử thao tác sắp xếp trên vector một chiều.');
      const sorted = value.cells.map((cell, index) => ({ cell, index })).sort((a, b) =>
        a.cell === null ? Number(b.cell !== null) : b.cell === null ? -1 : a.cell - b.cell);
      if (action.mode === 'argsort') return array(value.shape, sorted.map(item => item.index), 'int64');
      const cells = sorted.map(item => item.cell);
      const result = action.mode === 'unique' ? [...new Set(cells)] : cells;
      return array([result.length], result, value.dtype);
    }
    case 'add': return broadcast(value, action.right);
    case 'reduce': return reduce(value, action);
    case 'combine': return combine(value, action);
    case 'fill': return newArray(action.shape, () => action.value, Number.isInteger(action.value) ? 'int64' : 'float64');
    case 'range': {
      if (!action.step) throw new Error('Bước nhảy phải khác 0.');
      const length = Math.max(0, Math.ceil((action.stop - action.start) / action.step));
      return newArray([length], (_, index) => action.start + index * action.step,
        Number.isInteger(action.start) && Number.isInteger(action.step) ? 'int64' : 'float64');
    }
    case 'linspace': return newArray([action.count], (_, i) =>
      action.count === 1 ? action.start : action.start + i * (action.stop - action.start) / (action.count - 1));
    case 'algebra': return algebra(value, action);
    case 'sample': return sampleArray(action);
  }
}
