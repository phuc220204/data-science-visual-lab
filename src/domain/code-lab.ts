import { z } from 'zod';
import { IdSchema, TextSchema } from './curriculum/schema';

export const RuntimeLanguage = z.enum(['python', 'sql']);
const Code = z.string().max(32000);
const Bytes = z.string().max(64000);
const Scalar = z.union([z.string().max(4096), z.number(), z.boolean(), z.null()]);
const SqlTable = z.object({
  name: z.string().regex(/^[a-z][a-z0-9_]*$/),
  columns: z.array(z.object({
    name: z.string().regex(/^[a-z][a-z0-9_]*$/),
    type: z.enum(['INTEGER', 'REAL', 'TEXT']),
  }).strict()).min(1).max(16),
  rows: z.array(z.array(Scalar).max(16)).max(200),
}).strict().refine(table => table.rows.every(row => row.length === table.columns.length) &&
  new Set(table.columns.map(column => column.name)).size === table.columns.length);
const FixtureFile = z.object({ name: z.string().regex(/^[a-z0-9_-]+\.(json|csv|txt)$/), text: Bytes }).strict();
const Fixture = z.object({
  id: IdSchema,
  files: z.array(FixtureFile).max(8).default([]),
  tables: z.array(SqlTable).max(6).default([]),
}).strict().refine(value => new Set(value.files.map(file => file.name)).size === value.files.length &&
  new Set(value.tables.map(table => table.name)).size === value.tables.length);
const JsonValue = z.json().refine(value => JSON.stringify(value).length <= 64000);
const PyContract = z.discriminatedUnion('output', [
  z.object({ output: z.literal('file'), filename: z.string().regex(/^[a-z0-9_-]+\.json$/),
    functions: z.array(z.string().regex(/^[a-z_][a-z0-9_]*$/)).max(8), vectorized: z.boolean().default(false) }).strict(),
  z.object({ output: z.literal('result'), functions: z.array(z.string().regex(/^[a-z_][a-z0-9_]*$/)).max(8),
    vectorized: z.boolean().default(false) }).strict(),
]);
const SqlContract = z.object({ withWindow: z.boolean().default(false), ordered: z.boolean().default(true) }).strict();
const CodeCaseBase = z.object({
  kind: z.literal('code'), id: IdSchema, title: TextSchema, description: TextSchema,
  starter: Code, fixtures: z.array(Fixture).min(2).max(4),
});
export const CodeCaseSchema = z.discriminatedUnion('language', [
  CodeCaseBase.extend({ language: z.literal('python'), packages: z.enum(['standard', 'numpy', 'pandas', 'sklearn', 'scipy', 'statsmodels']), contract: PyContract }).strict(),
  CodeCaseBase.extend({ language: z.literal('sql'), contract: SqlContract }).strict(),
]);

const ResultRecord = z.object({ id: IdSchema, value: JsonValue, structure: z.boolean(),
  columns: z.array(z.string().max(400)).min(1).max(16).optional(),
}).strict().refine(result => !result.columns || (Array.isArray(result.value) && result.value.every(row =>
  Array.isArray(row) && row.length === result.columns?.length)));
export const RuntimeResponseSchema = z.discriminatedUnion('status', [
  z.object({ id: IdSchema, status: z.literal('ready') }).strict(),
  z.object({ id: IdSchema, status: z.literal('success'), outputs: z.array(ResultRecord).min(1).max(4), stdout: Bytes }).strict(),
  z.object({ id: IdSchema, status: z.literal('error'), message: Bytes }).strict(),
]);
export const RuntimeRequestSchema = z.object({
  id: IdSchema, source: Code.min(1), lab: CodeCaseSchema, all: z.boolean(),
}).strict().refine(value => new TextEncoder().encode(JSON.stringify(value)).length <= 262144);
export const CodeArtifactSchema = z.object({
  kind: z.literal('code'), source: Code,
  report: z.object({ caseId: IdSchema, outputs: z.array(ResultRecord).min(2).max(4) }).strict().optional(),
}).strict();
export const CodeExerciseSchema = z.object({
  kind: z.literal('code'), lab: CodeCaseSchema, feedback: TextSchema,
  expected: z.array(JsonValue).min(2).max(4), tolerance: z.number().min(0).max(1).default(1e-8),
  solution: Code.min(1),
}).strict();

export type CodeCase = z.infer<typeof CodeCaseSchema>;
export type CodeArtifact = z.infer<typeof CodeArtifactSchema>;
export type CodeExercise = z.infer<typeof CodeExerciseSchema>;
export type RuntimeSuccess = Extract<z.infer<typeof RuntimeResponseSchema>, { status: 'success' }>;
export type RuntimeRequest = z.infer<typeof RuntimeRequestSchema>;

function equivalent(expected: z.infer<typeof JsonValue>, actual: z.infer<typeof JsonValue>, tolerance: number): boolean {
  if (typeof expected === 'number' && typeof actual === 'number') return Math.abs(expected - actual) <= tolerance;
  if (Array.isArray(expected) && Array.isArray(actual)) {
    return expected.length === actual.length && expected.every((cell, index) => equivalent(cell, actual[index], tolerance));
  }
  if (expected && actual && typeof expected === 'object' && typeof actual === 'object' &&
      !Array.isArray(expected) && !Array.isArray(actual)) {
    return Object.keys(expected).length === Object.keys(actual).length && Object.entries(expected)
      .every(([key, value]) => Object.hasOwn(actual, key) && equivalent(value, actual[key], tolerance));
  }
  return expected === actual;
}

export function meetsCodeGoal(exercise: CodeExercise, answer: CodeArtifact): boolean {
  const { lab, expected, tolerance } = exercise;
  const report = answer.report;
  if (!answer.source.trim() || report?.caseId !== lab.id || report.outputs.length !== lab.fixtures.length) return false;
  return lab.fixtures.every((fixture, index) => {
    const actual = report.outputs[index];
    const target = expected[index];
    if (!actual.structure || actual.id !== fixture.id) return false;
    if (lab.language === 'sql' && !lab.contract.ordered && Array.isArray(target) && Array.isArray(actual.value)) {
      const remaining = [...actual.value];
      return target.length === remaining.length && target.every(row => {
        const i = remaining.findIndex(other => equivalent(row, other, tolerance));
        if (i === -1) return false;
        remaining.splice(i, 1);
        return true;
      });
    }
    return equivalent(target, actual.value, tolerance);
  });
}

export function auditCodeCase(lab: CodeCase) {
  const errors: string[] = [];
  if (new Set(lab.fixtures.map(fixture => fixture.id)).size !== lab.fixtures.length) errors.push('duplicate runtime fixture');
  if (lab.fixtures.some(fixture => lab.language === 'sql'
    ? !fixture.tables.length || fixture.files.length > 0
    : fixture.tables.length > 0)) errors.push('fixture input does not match runtime language');
  if (!RuntimeRequestSchema.safeParse({ id: lab.id, source: lab.starter || ' ', lab, all: true }).success) {
    errors.push('runtime input exceeds its limit');
  }
  return errors.map(error => `${lab.id}: ${error}`);
}
