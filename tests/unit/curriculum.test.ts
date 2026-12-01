import { describe, it, expect } from 'vitest';
import runtimeCurriculum from '@/data/curriculum.json';
import { lessonRegistry } from '@/data/lessons/registry';
import compData from '@/data/competencies.json';
import glossData from '@/data/glossary.vi.json';
import draftLessonData from '../../docs/examples/topic-02.micro-lab.json';
import { CurriculumRepository } from '@/repositories/curriculum-repository';
import {
  CurriculumSchema,
  CompetencyRegistrySchema,
  GlossaryRegistrySchema,
  LessonSchema,
  GameConfigSchema,
} from '@/domain/curriculum/schema';
import { parseStrictRouteId } from '@/domain/curriculum/validator';
import type { GameConfig } from '@/domain/curriculum/types';

describe('DATA-01 Curriculum Schema and Contract Verification', () => {
  it('validates runtime curriculum JSON conforms strictly to CurriculumSchema', () => {
    const parseResult = CurriculumSchema.safeParse(runtimeCurriculum);
    expect(parseResult.success).toBe(true);
  });

  it('contains exactly 100 topics with continuous IDs 1..100', () => {
    expect(runtimeCurriculum.topics.length).toBe(100);
    const ids = runtimeCurriculum.topics.map((t) => t.id);
    const expectedIds = Array.from({ length: 100 }, (_, i) => i + 1);
    expect(ids).toEqual(expectedIds);
  });

  it('contains immutable source hash matching 9bfd93ee...', () => {
    expect(runtimeCurriculum.sourceSha256).toBe(
      '9bfd93ee0acaababdabed3d448b56abf032b55858b7a83b627a581d9b6d2074a'
    );
  });

  it('has exactly 9 blocks with unique IDs and matching topic boundaries', () => {
    expect(runtimeCurriculum.blocks.length).toBe(9);
    const blockIds = new Set(runtimeCurriculum.blocks.map((b) => b.id));
    expect(blockIds.size).toBe(9);

    const counts: Record<string, number> = {};
    for (const topic of runtimeCurriculum.topics) {
      counts[topic.blockId] = (counts[topic.blockId] || 0) + 1;
    }

    expect(counts['KHOI_I']).toBe(11);
    expect(counts['KHOI_II']).toBe(18);
    expect(counts['KHOI_III']).toBe(13);
    expect(counts['KHOI_IV']).toBe(16);
    expect(counts['KHOI_V']).toBe(9);
    expect(counts['KHOI_VI']).toBe(11);
    expect(counts['KHOI_VII']).toBe(5);
    expect(counts['KHOI_VIII']).toBe(7);
    expect(counts['KHOI_IX']).toBe(10);
  });

  it('preserves exact source priority distribution: 41 Bắt buộc, 33 Nên biết, 26 Nâng cao', () => {
    const priorityCounts: Record<string, number> = {};
    for (const topic of runtimeCurriculum.topics) {
      priorityCounts[topic.priority] = (priorityCounts[topic.priority] || 0) + 1;
    }

    expect(priorityCounts['Bắt buộc']).toBe(41);
    expect(priorityCounts['Nên biết']).toBe(33);
    expect(priorityCounts['Nâng cao']).toBe(26);
  });

  it('represents authored pilot lessons and keeps unauthored topics planned', () => {
    const authored = runtimeCurriculum.topics.filter(topic => topic.content.lessonRef !== null);
    expect(authored.map(topic => topic.id)).toEqual([...lessonRegistry.byTopic.keys()].sort((a, b) => a - b));
    expect(authored.filter(topic => topic.priority === 'Bắt buộc')).toHaveLength(41);
    expect(authored.find(topic => topic.id === 7)).toMatchObject({ id: 7, content: { status: 'review', lessonRef: 'topic.07', revision: 2 } });
    for (const topic of runtimeCurriculum.topics.filter(topic => !authored.includes(topic))) {
      expect(topic.content).toMatchObject({ status: 'planned', lessonRef: null, revision: 1 });
      expect(topic.prerequisites).toEqual([]);
    }
  });

  it('ensures all 6 sections exist and are non-empty for every topic', () => {
    for (const topic of runtimeCurriculum.topics) {
      expect(topic.sections.objective.length).toBeGreaterThan(0);
      expect(topic.sections.coreConcepts.length).toBeGreaterThan(0);
      expect(topic.sections.commandsAndTools.length).toBeGreaterThan(0);
      expect(topic.sections.minimumPractices.length).toBeGreaterThan(0);
      expect(topic.sections.commonPitfalls.length).toBeGreaterThan(0);
      expect(topic.sections.doneCriteria.length).toBeGreaterThan(0);
    }
  });

  it('validates the authored competency and glossary registries', () => {
    const compParse = CompetencyRegistrySchema.safeParse(compData);
    expect(compParse.success).toBe(true);
    expect([...new Set(compData.competencies.map(item => item.firstTeachingTopicId))].sort((a, b) => a - b)).toEqual([...lessonRegistry.byTopic.keys()].sort((a, b) => a - b));

    const glossParse = GlossaryRegistrySchema.safeParse(glossData);
    expect(glossParse.success).toBe(true);
    expect(glossData.entries).toHaveLength(5);
  });

  it('validates real draft lesson example docs/examples/topic-02.micro-lab.json', () => {
    const parseResult = LessonSchema.safeParse(draftLessonData);
    expect(parseResult.success).toBe(true);
  });

  it('rejects extra executable field in game config', () => {
    const mutated = JSON.parse(JSON.stringify(draftLessonData));
    mutated.game.executablePayload = 'import os; os.system("echo bad")';
    const parseResult = LessonSchema.safeParse(mutated);
    expect(parseResult.success).toBe(false);
  });

  it('rejects lesson with fewer than 4 challenges or empty challenges', () => {
    const mutatedEmpty = JSON.parse(JSON.stringify(draftLessonData));
    mutatedEmpty.challenges = [];
    expect(LessonSchema.safeParse(mutatedEmpty).success).toBe(false);

    const mutatedThree = JSON.parse(JSON.stringify(draftLessonData));
    mutatedThree.challenges = mutatedThree.challenges.slice(0, 3);
    expect(LessonSchema.safeParse(mutatedThree).success).toBe(false);
  });

  it('rejects duplicate or non-unique requiredPillars', () => {
    const mutated = JSON.parse(JSON.stringify(draftLessonData));
    mutated.passPolicy.requiredPillars = ['essence', 'essence', 'tooling', 'pitfall'];
    expect(LessonSchema.safeParse(mutated).success).toBe(false);
  });

  it('rejects invalid maxNodes range in PIPELINE_ARCHITECT game config', () => {
    const invalidPipeline: GameConfig = {
      type: 'PIPELINE_ARCHITECT',
      scenarioRef: 'pipeline-1',
      paletteNodeTypes: ['source', 'sink'],
      maxNodes: 1, // min is 2
    };
    expect(GameConfigSchema.safeParse(invalidPipeline).success).toBe(false);

    const overPipeline: GameConfig = {
      type: 'PIPELINE_ARCHITECT',
      scenarioRef: 'pipeline-1',
      paletteNodeTypes: ['source', 'sink'],
      maxNodes: 101, // max is 100
    };
    expect(GameConfigSchema.safeParse(overPipeline).success).toBe(false);
  });
});

describe('CurriculumRepository (Server-Only, Promise-based facade)', () => {
  const repo = CurriculumRepository.getInstance(runtimeCurriculum);

  it('lists summaries asynchronously with concise fields without bundling full text', async () => {
    const summaries = await repo.listTopics();
    expect(summaries.length).toBe(100);
    const first = summaries[0];
    expect(first.id).toBe(1);
    expect(first.code).toBe('01');
    expect(first.title).toBe('Python thực chiến');
    expect(first.blockId).toBe('KHOI_I');
    expect(first.priority).toBe('Bắt buộc');
    expect(first.content.status).toBe('review');
    expect(first.content.primaryArchetype).toBe('CODE_REFACTOR_LAB');
    expect(first.shortObjective).toBe(
      'Viết được script xử lý dữ liệu có cấu trúc, không phụ thuộc hoàn toàn vào notebook.'
    );
  });

  it('retrieves source-backed topic record by strict route ID', async () => {
    const topic = await repo.getTopic(2);
    expect(topic).not.toBeNull();
    expect(topic?.title).toBe('NumPy');
    expect(topic?.blockId).toBe('KHOI_I');
    expect(topic?.sections.coreConcepts.length).toBeGreaterThan(0);

    // Formatted zero-padded string route '02' and string '2'
    const topic02 = await repo.getTopic('02');
    expect(topic02?.id).toBe(2);

    const topic7 = await repo.getTopic('7');
    expect(topic7?.id).toBe(7);

    const topic07 = await repo.getTopic('07');
    expect(topic07?.id).toBe(7);
  });

  it('rejects permissive / malformed IDs strictly (e.g. 7abc returns null)', async () => {
    expect(await repo.getTopic('7abc')).toBeNull();
    expect(await repo.getTopic('abc')).toBeNull();
    expect(await repo.getTopic('7.5')).toBeNull();
    expect(await repo.getTopic(0)).toBeNull();
    expect(await repo.getTopic(101)).toBeNull();
    expect(await repo.getTopic(-5)).toBeNull();
    expect(await repo.getTopic(Infinity)).toBeNull();
    expect(await repo.getTopic(NaN)).toBeNull();
  });

  it('strict route-ID parser handles boundary cases correctly', () => {
    expect(parseStrictRouteId(1)).toBe(1);
    expect(parseStrictRouteId(100)).toBe(100);
    expect(parseStrictRouteId('01')).toBe(1);
    expect(parseStrictRouteId('09')).toBe(9);
    expect(parseStrictRouteId('10')).toBe(10);
    expect(parseStrictRouteId('100')).toBe(100);
    expect(parseStrictRouteId('7abc')).toBeNull();
    expect(parseStrictRouteId('0')).toBeNull();
    expect(parseStrictRouteId('101')).toBeNull();
    expect(parseStrictRouteId(' 07 ')).toBeNull();
    expect(parseStrictRouteId(null)).toBeNull();
    expect(parseStrictRouteId(undefined)).toBeNull();
    expect(parseStrictRouteId({})).toBeNull();
  });

  it('resolves the reviewed lesson by topic and lesson ID without leaking mutable references', async () => {
    const bundle = await repo.getLessonBundle('07');
    expect(bundle?.lesson).toMatchObject({ id: 'topic.07', status: 'review' });
    if (!bundle || !('dataset' in bundle)) throw new Error('Missing summary dataset');
    bundle.dataset.values.push(999);
    const fresh = await repo.getLessonBundle('topic.07');
    expect(fresh && 'dataset' in fresh ? fresh.dataset.values : undefined).not.toContain(999);
    expect(await repo.getLesson('topic.07')).toEqual(bundle?.lesson);
  });

  it('returns null for getLesson on planned topics without fake lessons', async () => {
    const planned = runtimeCurriculum.topics.find(topic => topic.content.status === 'planned');
    expect(await repo.getLesson(planned?.id ?? 101)).toBeNull();
    expect(await repo.getLesson('any-id')).toBeNull();
  });

  it('retrieves blocks and block-filtered topics', async () => {
    const blocks = await repo.getBlocks();
    expect(blocks.length).toBe(9);

    const block1Topics = await repo.getBlockTopics('KHOI_I');
    expect(block1Topics.length).toBe(11);
    expect(block1Topics.map((t) => t.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });

  it('provides curriculum metadata', async () => {
    const meta = await repo.getMetadata();
    expect(meta.schemaVersion).toBe(1);
    expect(meta.curriculumVersion).toBe('1.0.0');
    expect(meta.totalTopics).toBe(100);
    expect(meta.sourceSha256).toBe(
      '9bfd93ee0acaababdabed3d448b56abf032b55858b7a83b627a581d9b6d2074a'
    );
  });

  describe('Proven Deep Immutability & Anti-Corruption Boundary', () => {
    it('prevents nested consumer mutations in getTopic from altering cached catalog', async () => {
      const topic = await repo.getTopic(1);
      expect(topic).not.toBeNull();
      const originalTitle = topic!.title;
      const originalObjLength = topic!.sections.objective.length;
      const originalObjFirst = topic!.sections.objective[0];

      // Consumer aggressively mutates nested arrays and properties
      (topic as Record<string, unknown>).title = 'ALTERED_TITLE';
      (topic!.sections.objective as string[]).push('MALICIOUS_INJECTION');
      (topic!.sections.objective as string[])[0] = 'CORRUPTED_LINE';
      (topic!.prerequisites as unknown[]).push({
        topicId: 99,
        kind: 'required',
        reason: 'fake',
        reviewed: true,
      });

      // Subsequent query must return untouched original data from cache
      const freshTopic = await repo.getTopic(1);
      expect(freshTopic).not.toBeNull();
      expect(freshTopic!.title).toBe(originalTitle);
      expect(freshTopic!.sections.objective.length).toBe(originalObjLength);
      expect(freshTopic!.sections.objective[0]).toBe(originalObjFirst);
      expect(freshTopic!.sections.objective).not.toContain('MALICIOUS_INJECTION');
      expect(freshTopic!.prerequisites).toEqual([]);
    });

    it('prevents consumer mutations in listTopics from altering cached catalog', async () => {
      const summaries = await repo.listTopics();
      expect(summaries.length).toBe(100);
      const originalFirstTitle = summaries[0].title;

      // Consumer mutates returned array and summary item
      (summaries as unknown[]).push({ id: 999, title: 'FAKE' });
      (summaries[0] as Record<string, unknown>).title = 'ALTERED_FIRST';

      // Subsequent query returns pristine 100 summaries
      const freshSummaries = await repo.listTopics();
      expect(freshSummaries.length).toBe(100);
      expect(freshSummaries[0].title).toBe(originalFirstTitle);
    });

    it('prevents consumer mutations in getBlocks from altering cached catalog', async () => {
      const blocks = await repo.getBlocks();
      expect(blocks.length).toBe(9);
      const originalBlockTitle = blocks[0].title;

      // Consumer mutates returned blocks
      (blocks as unknown[]).push({ id: 'KHOI_X', title: 'FAKE_BLOCK' });
      (blocks[0] as Record<string, unknown>).title = 'ALTERED_BLOCK';

      // Subsequent query returns pristine 9 blocks
      const freshBlocks = await repo.getBlocks();
      expect(freshBlocks.length).toBe(9);
      expect(freshBlocks[0].title).toBe(originalBlockTitle);
    });

    it('prevents consumer mutations in getBlockTopics from altering cached catalog', async () => {
      const blockTopics = await repo.getBlockTopics('KHOI_I');
      expect(blockTopics.length).toBe(11);
      const originalTopicTitle = blockTopics[0].title;

      // Consumer mutates returned block topics
      (blockTopics as unknown[]).push({ id: 999, title: 'FAKE' });
      (blockTopics[0] as Record<string, unknown>).title = 'ALTERED';

      // Subsequent query returns pristine 11 topics
      const freshBlockTopics = await repo.getBlockTopics('KHOI_I');
      expect(freshBlockTopics.length).toBe(11);
      expect(freshBlockTopics[0].title).toBe(originalTopicTitle);
    });
  });

  it('throws on semantic failure in repository constructor', () => {
    const corrupted = JSON.parse(JSON.stringify(runtimeCurriculum));
    corrupted.topics[1].id = 1; // Duplicate ID
    expect(() => new CurriculumRepository(corrupted)).toThrow();
  });
});
