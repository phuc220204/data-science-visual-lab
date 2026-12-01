import { describe, expect, it } from 'vitest';
import { lessonRegistry } from '@/data/lessons/registry';
import { inspectPipeline, type PipelineArtifact } from '@/domain/pipeline-lab';

const lesson = lessonRegistry.byTopic.get(20)!;
const tasks = lesson.variantSets.flatMap(set => set.variants).flatMap(variant =>
  variant.exercise?.kind === 'pipeline' ? [variant.exercise] : []);

const task = (name: string) => tasks.find(item => item.lab.id === name)!;
const codes = (name: string, answer?: PipelineArtifact) => {
  const item = task(name);
  return inspectPipeline(item.lab, answer ?? item.lab.initial).map(issue => issue.code);
};

describe('typed pipeline lineage', () => {
  it('detects future features, fit on the wrong partition and resampling before split', () => {
    expect(codes('leak-future-0')).toContain('feature');
    expect(codes('leak-fit-0')).toContain('fit-scope');
    expect(codes('leak-fit-1')).toContain('fit-scope');
    expect(codes('leak-smote-0')).toContain('resampling');
    expect(codes('leak-split-0')).toEqual(expect.arrayContaining(['entity', 'time']));
  });

  it('accepts a harmless rename and checks folds of all reference repairs', () => {
    for (const item of tasks) expect(inspectPipeline(item.lab, item.solution)).toEqual([]);
    const { solution } = task('leak-fit-0');
    const renamed: PipelineArtifact = { ...solution, nodes: [...solution.nodes, 'rename'],
      edges: [...solution.edges.filter(edge => edge.from !== 'source'), 
        { from: 'source', fromPort: 'data', to: 'rename', toPort: 'data' },
        { from: 'rename', fromPort: 'data', to: 'safe', toPort: 'data' }] };
    expect(codes('leak-fit-0', renamed)).toEqual([]);
  });

  it('rejects typed port mismatches and dependency cycles before evaluating data', () => {
    const { solution } = task('leak-fit-0');
    const mismatch: PipelineArtifact = { ...solution,
      edges: solution.edges.map(edge => edge.toPort === 'state' ? { ...edge, from: 'source', fromPort: 'data' } : edge) };
    expect(codes('leak-fit-0', mismatch)).toContain('port');
    const cyclic: PipelineArtifact = { ...solution,
      edges: solution.edges.map(edge => edge.to === 'split' ? { ...edge, from: 'train-transform', fromPort: 'data' } : edge) };
    expect(codes('leak-fit-0', cyclic)).toContain('cycle');
  });
});
