import { describe, expect, it } from 'vitest';
import { applyMatrix, ArrayValueSchema, sampleArray } from '@/domain/matrix-lab';
import { applyTable, joinTables, readCsv } from '@/domain/table-lab';

const matrix = { shape: [2, 3], dtype: 'int64' as const, cells: [1, 2, 3, 4, 5, 6] };

describe('M2 array engine', () => {
  it('reduces each axis with its NumPy shape and value oracle', () => {
    expect(applyMatrix(matrix, { op: 'reduce', axis: 0, metric: 'mean' }))
      .toMatchObject({ shape: [3], cells: [2.5, 3.5, 4.5] });
    expect(applyMatrix(matrix, { op: 'reduce', axis: 1, metric: 'mean' }))
      .toMatchObject({ shape: [2], cells: [2, 5] });
    expect(() => applyMatrix(matrix, { op: 'reduce', axis: 2, metric: 'mean' })).toThrow();
  });

  it('reshapes in row order and rejects incompatible broadcast without changing input', () => {
    expect(applyMatrix(matrix, { op: 'reshape', shape: [3, -1] }))
      .toMatchObject({ shape: [3, 2], cells: [1, 2, 3, 4, 5, 6] });
    expect(() => applyMatrix(matrix, { op: 'reshape', shape: [4, 2] })).toThrow();
    expect(() => applyMatrix(matrix, { op: 'add', right: { shape: [2], dtype: 'int64', cells: [1, 2] } })).toThrow();
    expect(applyMatrix(matrix, { op: 'add', right: { shape: [2, 1], dtype: 'int64', cells: [10, 20] } }).cells)
      .toEqual([11, 12, 13, 24, 25, 26]);
    expect(matrix.cells).toEqual([1, 2, 3, 4, 5, 6]);
    expect(ArrayValueSchema.safeParse({ ...matrix, cells: [1, 2] }).success).toBe(false);
  });

  it('preserves missing behavior and checks bounded seeded sampling against a Python oracle', () => {
    const series = { shape: [3], dtype: 'float64' as const, cells: [2, null, 4] };
    expect(applyMatrix(series, { op: 'reduce', metric: 'mean' }).cells).toEqual([null]);
    expect(applyMatrix(series, { op: 'reduce', metric: 'mean', skipMissing: true }).cells).toEqual([3]);
    const normal = sampleArray({ op: 'sample', distribution: 'normal', seed: 19, n: 10000 }).cells;
    const binomial = sampleArray({ op: 'sample', distribution: 'binomial', seed: 53, n: 10000 }).cells;
    expect(normal[0]).toBeCloseTo(-0.014375525433147598, 11);
    expect(normal[1]).toBeCloseTo(1.0036653963257698, 11);
    expect(binomial[0]).toBeCloseTo(2.9851, 11);
    expect(binomial[1]).toBeCloseTo(1.4842095505689215, 11);
  });

  it('checks matrix algebra by reconstruction or independent hand calculation', () => {
    const a = { shape: [2, 2], dtype: 'int64' as const, cells: [2, 1, 1, 2] };
    const b = { shape: [2], dtype: 'int64' as const, cells: [5, 4] };
    expect(applyMatrix(a, { op: 'algebra', mode: 'solve', right: b }).cells).toEqual([2, 1]);
    const inverse = applyMatrix(a, { op: 'algebra', mode: 'inv' });
    expect(applyMatrix(a, { op: 'algebra', mode: 'matmul', right: inverse }).cells)
      .toEqual([1, 0, 0, 1]);
    expect(applyMatrix(a, { op: 'algebra', mode: 'svd' }).cells).toEqual([3, 1]);
    expect(() => applyMatrix({ ...a, cells: [1, 1, 1, 1] }, { op: 'algebra', mode: 'inv' })).toThrow();
  });
});

describe('M2 table engine', () => {
  it('parses quoted commas and missing values without stripping code padding', () => {
    const input = readCsv({ id: 'contract', csv: '\uFEFFid,name,total\r\n001,"Nội, Ngoại",4\r\n002,"Nói ""có""",\r\n' });
    expect(input.rows).toEqual([['001', 'Nội, Ngoại', 4], ['002', 'Nói "có"', null]]);
    expect(() => readCsv({ id: 'broken', csv: 'id,name\n1,"without ending' })).toThrow();
  });

  it('traces duplicate merge inflation and enforces declared cardinality', () => {
    const left = readCsv({ id: 'orders', csv: 'customer,revenue\nc1,10\nc1,20\nc2,5\n' });
    const right = readCsv({ id: 'customers', csv: 'customer,region\nc1,A\nc1,Z\nc2,B\n' });
    const joined = joinTables(left, right, { op: 'merge', right: 'customers', key: 'customer', how: 'left' });
    expect(joined.rows).toHaveLength(5);
    expect(joined.rows.reduce((sum, row) => sum + Number(row[1]), 0)).toBe(65);
    expect(joined.lineage[1]).toEqual(['orders#1', 'customers#2']);
    expect(() => joinTables(left, right, {
      op: 'merge', right: 'customers', key: 'customer', how: 'left', validate: 'many_to_one',
    })).toThrow('trùng');
  });

  it('matches null keys in pandas mode and distinguishes count from size', () => {
    const left = readCsv({ id: 'orders', csv: 'customer,revenue\n,10\nc2,\nc2,4\n' });
    const right = readCsv({ id: 'customers', csv: 'customer,region\n,A\nc2,B\n' });
    const joined = joinTables(left, right, { op: 'merge', right: 'customers', key: 'customer', how: 'inner' });
    expect(joined.rows[0]).toEqual([null, 10, 'A']);
    expect(applyTable(joined, { op: 'group', keys: ['region'], value: 'revenue', metric: 'size' }, []).rows)
      .toEqual([['A', 1], ['B', 2]]);
    expect(applyTable(joined, { op: 'group', keys: ['region'], value: 'revenue', metric: 'count' }, []).rows)
      .toEqual([['A', 1], ['B', 1]]);
  });
});
