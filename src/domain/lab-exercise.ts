import { z } from 'zod';
import { IdSchema, TextSchema } from './curriculum/schema';
import { applyMatrix, ArrayValueSchema, MatrixActionSchema, type ArrayValue } from './matrix-lab';
import { applyTable, CsvDatasetSchema, readCsv, TableActionSchema, type TableValue } from './table-lab';
import { auditPipeline, checkGraph, inspectPipeline, PipelineArtifactSchema, PipelineCaseSchema } from './pipeline-lab';
import { auditThreshold, meetsThresholdGoal, ThresholdArtifactSchema, ThresholdCaseSchema, ThresholdGoalSchema } from './threshold-lab';

import { auditCodeCase, CodeArtifactSchema, CodeCaseSchema, CodeExerciseSchema, meetsCodeGoal } from './code-lab';

import { assessDecision, auditDecision, DecisionArtifactSchema, DecisionCaseSchema, DecisionExerciseSchema,
  validDecisionDraft } from './decision-lab';

const LabHeader = z.object({ id: IdSchema, title: TextSchema, description: TextSchema });
const StepHeader = z.object({ id: IdSchema, label: TextSchema, code: TextSchema, detail: TextSchema });
const MatrixCase = LabHeader.extend({
  kind: z.literal('matrix'), input: ArrayValueSchema,
  steps: z.array(StepHeader.extend({ action: MatrixActionSchema }).strict()).min(1).max(24),
}).strict();
const TableCase = LabHeader.extend({
  kind: z.literal('table'), input: z.string().min(1), datasets: z.array(CsvDatasetSchema).min(1).max(8),
  steps: z.array(StepHeader.extend({ action: TableActionSchema }).strict()).min(1).max(24),
}).strict();
export const LabCaseSchema = z.union([MatrixCase, TableCase, PipelineCaseSchema, ThresholdCaseSchema, CodeCaseSchema, DecisionCaseSchema]);

const ActionSequence = z.array(IdSchema).max(16);
const ExpectedTable = z.object({
  columns: z.array(z.string().min(1)).min(1).max(24),
  rows: z.array(z.array(z.union([z.number(), z.string(), z.null()])).max(24)).max(200),
  ignoreRowOrder: z.boolean().optional(), ignoreColumnOrder: z.boolean().optional(),
}).strict().refine(value => value.rows.every(row => row.length === value.columns.length));

const TaskHeader = z.object({ feedback: TextSchema });
const SequenceTaskHeader = TaskHeader.extend({ requiredSteps: z.array(IdSchema).min(1).max(16).optional() });
export const LabExerciseSchema = z.union([
  SequenceTaskHeader.extend({
    kind: z.literal('matrix'), lab: MatrixCase, expected: ArrayValueSchema,
    tolerance: z.number().min(0).max(1).default(1e-8), solution: ActionSequence.min(1),
  }).strict(),
  SequenceTaskHeader.extend({
    kind: z.literal('table'), lab: TableCase, expected: ExpectedTable, solution: ActionSequence.min(1),
  }).strict(),
  TaskHeader.extend({ kind: z.literal('pipeline'), lab: PipelineCaseSchema, solution: PipelineArtifactSchema }).strict(),
  TaskHeader.extend({ kind: z.literal('threshold'), lab: ThresholdCaseSchema, goal: ThresholdGoalSchema, solution: ThresholdArtifactSchema }).strict(),
  CodeExerciseSchema,
  DecisionExerciseSchema,
]);

const SequenceArtifactSchema = z.object({ kind: z.literal('sequence'), steps: ActionSequence }).strict();
export const ArtifactSchema = z.discriminatedUnion('kind', [SequenceArtifactSchema, PipelineArtifactSchema, ThresholdArtifactSchema, CodeArtifactSchema, DecisionArtifactSchema]);
export type Artifact = z.infer<typeof ArtifactSchema>;
export type LabCase = z.infer<typeof LabCaseSchema>;
export type LabExercise = z.infer<typeof LabExerciseSchema>;
export type SequenceCase = Extract<LabCase, { kind: 'matrix' | 'table' }>;
export type SequenceArtifact = z.infer<typeof SequenceArtifactSchema>;
export type SequenceOutput =
  | { kind: 'matrix'; value: ArrayValue }
  | { kind: 'table'; value: TableValue };

export function runSequence(lab: SequenceCase, steps: readonly string[]): SequenceOutput {
  if (lab.kind === 'matrix') {
    const value = steps.reduce((previous, id) => {
      const step = lab.steps.find(item => item.id === id);
      if (!step) throw new Error('Thao tác mảng không có trong bài này.');
      return applyMatrix(previous, step.action);
    }, lab.input);
    return { kind: 'matrix', value };
  }
  const input = lab.datasets.find(dataset => dataset.id === lab.input);
  if (!input) throw new Error('Thiếu tệp CSV đầu vào.');
  const original = readCsv(input);
  const value = steps.reduce((previous, id) => {
    const step = lab.steps.find(item => item.id === id);
    if (!step) throw new Error('Thao tác bảng không có trong bài này.');
    return applyTable(previous, step.action, lab.datasets, original);
  }, original);
  return { kind: 'table', value };
}

export function referenceArtifact(exercise: LabExercise): Artifact {
  if (exercise.kind === 'pipeline' || exercise.kind === 'threshold' || exercise.kind === 'decision') return exercise.solution;
  if (exercise.kind === 'code') return { kind: 'code', source: exercise.solution,
    report: { caseId: exercise.lab.id, outputs: exercise.lab.fixtures.map((fixture, index) => ({
      id: fixture.id, value: exercise.expected[index], structure: true,
    })) } };
  return { kind: 'sequence', steps: exercise.solution };
}

export function assessArtifact(exercise: LabExercise, artifact: Artifact): boolean {
  if (exercise.kind === 'decision') return artifact.kind === 'decision' && assessDecision(exercise, artifact);
  if (exercise.kind === 'code') return artifact.kind === 'code' && meetsCodeGoal(exercise, artifact);
  if (exercise.kind === 'pipeline') return artifact.kind === 'pipeline' && inspectPipeline(exercise.lab, artifact).length === 0;
  if (exercise.kind === 'threshold') return artifact.kind === 'threshold' && meetsThresholdGoal(exercise.lab, exercise.goal, artifact);
  if (artifact.kind !== 'sequence' || !artifact.steps.length || exercise.requiredSteps?.some(step => !artifact.steps.includes(step))) return false;
  try {
    const result = runSequence(exercise.lab, artifact.steps);
    if (exercise.kind === 'matrix' && result.kind === 'matrix') {
      const { expected, tolerance } = exercise;
      const { shape, cells, dtype } = result.value;
      return dtype === expected.dtype && JSON.stringify(shape) === JSON.stringify(expected.shape) &&
        cells.every((cell, i) => {
          const expectedCell = expected.cells[i];
          return cell === null || expectedCell === null ? cell === expectedCell :
            Math.abs(cell - expectedCell) <= tolerance + Number.EPSILON;
        });
    }
    if (exercise.kind === 'table' && result.kind === 'table') {
      const { expected } = exercise;
      const indices = expected.columns.map(column => result.value.columns.indexOf(column));
      if (result.value.columns.length !== expected.columns.length || indices.includes(-1) ||
        (!expected.ignoreColumnOrder && indices.some((value, index) => value !== index))) return false;
      const rows = result.value.rows.map(row => JSON.stringify(indices.map(index => row[index])));
      const targets = expected.rows.map(row => JSON.stringify(row));
      if (expected.ignoreRowOrder) { rows.sort(); targets.sort(); }
      return rows.length === targets.length && rows.every((row, index) => row === targets[index]);
    }
    return false;
  } catch {
    return false;
  }
}

export function validArtifactDraft(exercise: LabExercise, artifact: Artifact): boolean {
  const { lab } = exercise;
  if (lab.kind === 'decision') return artifact.kind === 'decision' && validDecisionDraft(lab, artifact);
  if (lab.kind === 'code') return artifact.kind === 'code' && !artifact.report;
  if (lab.kind === 'threshold') return artifact.kind === 'threshold';
  if (lab.kind === 'pipeline') {
    return artifact.kind === 'pipeline' && checkGraph(lab, artifact).issues.every(issue =>
      issue.code !== 'node' && issue.code !== 'port' && issue.code !== 'duplicate' && issue.code !== 'cycle');
  }
  return artifact.kind === 'sequence' && artifact.steps.every(id => lab.steps.some(step => step.id === id));
}

export function auditLab(lab: LabCase): string[] {
  if (lab.kind === 'decision') return auditDecision(lab);
  if (lab.kind === 'code') return auditCodeCase(lab);
  if (lab.kind === 'pipeline') return auditPipeline(lab);
  if (lab.kind === 'threshold') return auditThreshold(lab);
  const errors: string[] = [];
  if (new Set(lab.steps.map(step => step.id)).size !== lab.steps.length) errors.push('duplicate step ID');
  if (lab.kind === 'table') {
    const ids = new Set(lab.datasets.map(item => item.id));
    if (ids.size !== lab.datasets.length || !ids.has(lab.input)) errors.push('missing or duplicate CSV dataset');
    for (const dataset of lab.datasets) {
      try { readCsv(dataset); } catch { errors.push(`invalid CSV ${dataset.id}`); }
    }
    if (lab.steps.some(step => (step.action.op === 'merge' || step.action.op === 'concat') && !ids.has(step.action.right))) {
      errors.push('table step references a missing CSV');
    }
  }
  return errors.map(error => `${lab.id}: ${error}`);
}
