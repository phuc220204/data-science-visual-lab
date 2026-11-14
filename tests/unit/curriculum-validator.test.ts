import { describe, it, expect } from 'vitest';
import runtimeCurriculum from '@/data/curriculum.json';
import canonicalSource from '../../raw_docs/curriculum.source.json';
import {
  validateCurriculum,
  verifySourceParity,
  validateCompetencies,
  validateGlossary,
} from '@/domain/curriculum/validator';
import { CurriculumPlanSchema } from '@/domain/curriculum/schema';
import type {
  Curriculum,
  SourceCurriculum,
  Lesson,
  PublicationRecord,
  CompetencyRegistry,
  GlossaryRegistry,
} from '@/domain/curriculum/types';

function cloneCurriculum(): Curriculum {
  return JSON.parse(JSON.stringify(runtimeCurriculum));
}

describe('Curriculum Semantic Validator & Source Parity', () => {
  it('passes on canonical runtime curriculum with source parity', () => {
    const res = validateCurriculum(runtimeCurriculum, {
      expectedSourceSha256: runtimeCurriculum.sourceSha256,
      canonicalSource: canonicalSource as SourceCurriculum,
    });
    expect(res.valid).toBe(true);
    expect(res.errors).toHaveLength(0);
  });

  it('rejects altered source title even when claimed hash is unchanged', () => {
    const curr = cloneCurriculum();
    curr.topics[0].title = 'Python căn bản (Altered Title)';
    const res = verifySourceParity(curr, canonicalSource as SourceCurriculum);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('title mismatch'))).toBe(true);
  });

  it('rejects altered priority even when claimed hash is unchanged', () => {
    const curr = cloneCurriculum();
    curr.topics[0].priority = 'Nâng cao'; // was Bắt buộc
    const res = verifySourceParity(curr, canonicalSource as SourceCurriculum);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('priority mismatch'))).toBe(true);
  });

  it('rejects altered section text even when claimed hash is unchanged', () => {
    const curr = cloneCurriculum();
    curr.topics[0].sections.objective = ['Altered objective text'];
    const res = verifySourceParity(curr, canonicalSource as SourceCurriculum);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes("section 'objective' item 0 mismatch"))).toBe(true);
  });

  it('rejects altered source anchor paragraph', () => {
    const curr = cloneCurriculum();
    curr.topics[0].sourceAnchor.paragraph = 9999;
    const res = verifySourceParity(curr, canonicalSource as SourceCurriculum);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('anchor mismatch'))).toBe(true);
  });

  it('rejects altered block title', () => {
    const curr = cloneCurriculum();
    curr.blocks[0].title = 'KHỐI I - SỬA ĐỔI TIÊU ĐỀ';
    const res = verifySourceParity(curr, canonicalSource as SourceCurriculum);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('Block 0 mismatch'))).toBe(true);
  });

  it('detects duplicate block metadata entries', () => {
    const curr = cloneCurriculum();
    curr.blocks[1].id = curr.blocks[0].id; // Duplicated block ID
    const res = validateCurriculum(curr);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('9 unique block metadata entries'))).toBe(true);
  });

  it('detects duplicate topic IDs', () => {
    const curr = cloneCurriculum();
    curr.topics[1].id = 1;
    const res = validateCurriculum(curr);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('[DuplicateID]'))).toBe(true);
  });

  it('detects missing topic IDs and invalid count', () => {
    const curr = cloneCurriculum();
    curr.topics.pop(); // 99 topics
    const res = validateCurriculum(curr);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('[TopicCount]'))).toBe(true);
    expect(res.errors.some((e) => e.includes('[MissingID]'))).toBe(true);
  });

  it('detects code mismatch with topic ID', () => {
    const curr = cloneCurriculum();
    curr.topics[0].code = '99';
    const res = validateCurriculum(curr);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('[CodeMismatch]'))).toBe(true);
  });

  it('detects wrong block range assignment', () => {
    const curr = cloneCurriculum();
    curr.topics[0].blockId = 'KHOI_II'; // topic 1 placed in block 2 (valid range 12..29)
    const res = validateCurriculum(curr);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('[WrongBlockRange]'))).toBe(true);
    expect(res.errors.some((e) => e.includes('[BlockCountMismatch]'))).toBe(true);
  });

  it('detects empty section and whitespace section items', () => {
    const currEmpty = cloneCurriculum();
    currEmpty.topics[0].sections.objective = [];
    const resEmpty = validateCurriculum(currEmpty);
    expect(resEmpty.valid).toBe(false);

    const currBlank = cloneCurriculum();
    currBlank.topics[0].sections.objective = ['   '];
    const resBlank = validateCurriculum(currBlank);
    expect(resBlank.valid).toBe(false);
    expect(resBlank.errors.some((e) => e.includes('[EmptySectionItem]'))).toBe(true);
  });

  it('detects self-referencing prerequisite', () => {
    const curr = cloneCurriculum();
    curr.topics[0].prerequisites = [
      { topicId: 1, kind: 'recommended', reason: 'Self dependency', reviewed: true },
    ];
    const res = validateCurriculum(curr);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('[SelfPrerequisite]'))).toBe(true);
  });

  it('detects unknown prerequisite ID', () => {
    const curr = cloneCurriculum();
    curr.topics[0].prerequisites = [
      { topicId: 999, kind: 'recommended', reason: 'Missing 999', reviewed: true },
    ];
    const res = validateCurriculum(curr);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('[UnknownPrerequisite]'))).toBe(true);
  });

  it('detects cyclic dependencies in prerequisites', () => {
    const curr = cloneCurriculum();
    curr.topics[0].prerequisites = [
      { topicId: 2, kind: 'recommended', reason: 'Step 1->2', reviewed: true },
    ];
    curr.topics[1].prerequisites = [
      { topicId: 3, kind: 'recommended', reason: 'Step 2->3', reviewed: true },
    ];
    curr.topics[2].prerequisites = [
      { topicId: 1, kind: 'recommended', reason: 'Step 3->1', reviewed: true },
    ];
    const res = validateCurriculum(curr);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('[CyclicPrerequisite]'))).toBe(true);
  });

  it('detects unreviewed required prerequisite', () => {
    const curr = cloneCurriculum();
    curr.topics[1].prerequisites = [
      { topicId: 1, kind: 'required', reason: 'Core dependency', reviewed: false },
    ];
    const res = validateCurriculum(curr);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('[UnreviewedRequiredPrerequisite]'))).toBe(true);

    curr.topics[1].prerequisites[0].reviewed = true;
    const resReviewed = validateCurriculum(curr);
    expect(resReviewed.valid).toBe(true);
  });
});

describe('Publication Gate Strict Enforcement', () => {
  function createMockTopicLesson(scope: 'micro_lab' | 'topic' = 'topic'): Lesson {
    return {
      schemaVersion: 1,
      id: 'lesson-topic-01',
      topicId: 1,
      scope,
      status: 'published',
      revision: 1,
      title: 'Python thực chiến',
      objectives: [{ id: 'obj-1', text: 'Master Python' }],
      sourceRefs: [{ section: 'objective', itemIndex: 0 }],
      sources: ['source-1'],
      game: {
        type: 'CODE_REFACTOR_LAB',
        language: 'python',
        mode: 'structured',
        starterRef: 'starter-1',
        allowedCommandIds: ['cmd-1'],
      },
      challenges: [
        {
          id: 'ch-essence',
          pillar: 'essence',
          required: true,
          prompt: 'P1 prompt',
          variantSetId: 'v-1',
          validator: { id: 'val-1', version: 1, fixtureRef: 'fix-1' },
          hints: ['h1', 'h2', 'h3'],
        },
        {
          id: 'ch-tooling',
          pillar: 'tooling',
          required: true,
          prompt: 'P2 prompt',
          variantSetId: 'v-2',
          validator: { id: 'val-2', version: 1, fixtureRef: 'fix-2' },
          hints: ['h1', 'h2', 'h3'],
        },
        {
          id: 'ch-pitfall',
          pillar: 'pitfall',
          required: true,
          prompt: 'P3 prompt',
          variantSetId: 'v-3',
          validator: { id: 'val-3', version: 1, fixtureRef: 'fix-3' },
          hints: ['h1', 'h2', 'h3'],
        },
        {
          id: 'ch-practice',
          pillar: 'practice',
          required: true,
          prompt: 'P4 prompt',
          variantSetId: 'v-4',
          validator: { id: 'val-4', version: 1, fixtureRef: 'fix-4' },
          hints: ['h1', 'h2', 'h3'],
        },
      ],
      coverage: [
        {
          section: 'objective',
          itemIndex: 0,
          competencyId: 'comp-1',
          challengeIds: ['ch-essence', 'ch-tooling', 'ch-pitfall', 'ch-practice'],
        },
      ],
      passPolicy: { requiredPillars: ['essence', 'tooling', 'pitfall', 'practice'] },
    };
  }

  function createMockReviewRecord(): PublicationRecord {
    return {
      lessonId: 'lesson-topic-01',
      lessonRevision: 1,
      decision: 'approved',
      coverageApproved: true,
      reviewedBy: 'Codex',
      reviewedOn: '2026-11-14',
      evidenceRefs: ['ev-01'],
      competencyInventoryRef: 'inv-01',
    };
  }

  it('rejects publishing a topic with scope micro_lab', () => {
    const curr = cloneCurriculum();
    curr.topics[0].content.status = 'published';
    curr.topics[0].content.lessonRef = 'lesson-topic-01';

    const microLabLesson = createMockTopicLesson('micro_lab');
    const publishedLessons = new Map<string, Lesson>([['lesson-topic-01', microLabLesson]]);
    const publicationRecords = new Map<string, PublicationRecord>([
      ['lesson-topic-01', createMockReviewRecord()],
    ]);

    const res = validateCurriculum(curr, { publishedLessons, publicationRecords });
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('[PublishedMicroLabRejected]'))).toBe(true);
  });

  it('rejects published topic when lesson topicId does not match topic.id', () => {
    const curr = cloneCurriculum();
    curr.topics[0].content.status = 'published';
    curr.topics[0].content.lessonRef = 'lesson-topic-01';

    const lesson = createMockTopicLesson('topic');
    lesson.topicId = 2; // Mismatch: topic is 1, lesson says 2
    const publishedLessons = new Map<string, Lesson>([['lesson-topic-01', lesson]]);
    const publicationRecords = new Map<string, PublicationRecord>([
      ['lesson-topic-01', createMockReviewRecord()],
    ]);

    const res = validateCurriculum(curr, { publishedLessons, publicationRecords });
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('[LessonTopicIdMismatch]'))).toBe(true);
  });

  it('rejects published topic when lesson revision does not match catalog content revision', () => {
    const curr = cloneCurriculum();
    curr.topics[0].content.status = 'published';
    curr.topics[0].content.lessonRef = 'lesson-topic-01';
    curr.topics[0].content.revision = 2; // Mismatch

    const lesson = createMockTopicLesson('topic'); // revision 1
    const publishedLessons = new Map<string, Lesson>([['lesson-topic-01', lesson]]);
    const publicationRecords = new Map<string, PublicationRecord>([
      ['lesson-topic-01', createMockReviewRecord()],
    ]);

    const res = validateCurriculum(curr, { publishedLessons, publicationRecords });
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('[LessonRevisionMismatch]'))).toBe(true);
  });

  it('rejects published topic when a required pillar lacks a required challenge', () => {
    const curr = cloneCurriculum();
    curr.topics[0].content.status = 'published';
    curr.topics[0].content.lessonRef = 'lesson-topic-01';

    const lesson = createMockTopicLesson('topic');
    lesson.challenges[3].required = false; // practice challenge is optional now
    const publishedLessons = new Map<string, Lesson>([['lesson-topic-01', lesson]]);
    const publicationRecords = new Map<string, PublicationRecord>([
      ['lesson-topic-01', createMockReviewRecord()],
    ]);

    const res = validateCurriculum(curr, { publishedLessons, publicationRecords });
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('[MissingRequiredChallengeForPillar]'))).toBe(true);
  });

  it('rejects published topic when coverage references non-existent challenge or sourceRef', () => {
    const curr = cloneCurriculum();
    curr.topics[0].content.status = 'published';
    curr.topics[0].content.lessonRef = 'lesson-topic-01';

    const lesson = createMockTopicLesson('topic');
    lesson.coverage[0].challengeIds = ['unknown-ch-id'];
    const publishedLessons = new Map<string, Lesson>([['lesson-topic-01', lesson]]);
    const publicationRecords = new Map<string, PublicationRecord>([
      ['lesson-topic-01', createMockReviewRecord()],
    ]);

    const res = validateCurriculum(curr, { publishedLessons, publicationRecords });
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('[InvalidCoverageChallengeRef]'))).toBe(true);
  });

  it('accepts fully valid published topic when all 4 pillars, topic scope, and review evidence match', () => {
    const curr = cloneCurriculum();
    curr.topics[0].content.status = 'published';
    curr.topics[0].content.lessonRef = 'lesson-topic-01';

    const lesson = createMockTopicLesson('topic');
    const publishedLessons = new Map<string, Lesson>([['lesson-topic-01', lesson]]);
    const publicationRecords = new Map<string, PublicationRecord>([
      ['lesson-topic-01', createMockReviewRecord()],
    ]);

    const res = validateCurriculum(curr, { publishedLessons, publicationRecords });
    expect(res.valid).toBe(true);
    expect(res.errors).toHaveLength(0);
  });
});

describe('Plan, Competencies, and Glossary Schema Validation', () => {
  it('rejects curriculum plan with duplicate topicId', () => {
    const invalidPlan = {
      schemaVersion: 1,
      sourceSha256: '9bfd93ee0acaababdabed3d448b56abf032b55858b7a83b627a581d9b6d2074a',
      topics: Array.from({ length: 100 }, (_, i) => ({
        topicId: i === 1 ? 1 : i + 1, // Duplicate 1
        engine: 'MATRIX_SHAPER',
        activity: 'activity',
        status: 'planned',
      })),
    };
    expect(CurriculumPlanSchema.safeParse(invalidPlan).success).toBe(false);
  });

  it('detects duplicate competency ID', () => {
    const invalidComp: CompetencyRegistry = {
      schemaVersion: 1,
      competencies: [
        {
          id: 'comp-dup',
          nameVi: 'Kỹ năng A',
          nameEn: 'Skill A',
          definitionVi: 'Định nghĩa A',
          firstTeachingTopicId: 1,
          deepeningTopicIds: [],
          prerequisiteCompetencyIds: [],
        },
        {
          id: 'comp-dup',
          nameVi: 'Kỹ năng B',
          nameEn: 'Skill B',
          definitionVi: 'Định nghĩa B',
          firstTeachingTopicId: 2,
          deepeningTopicIds: [],
          prerequisiteCompetencyIds: [],
        },
      ],
    };
    const res = validateCompetencies(invalidComp);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('Competency IDs must be unique'))).toBe(true);
  });

  it('detects duplicate glossary ID', () => {
    const invalidGloss: GlossaryRegistry = {
      schemaVersion: 1,
      entries: [
        {
          id: 'gloss-dup',
          termVi: 'Thuật ngữ A',
          termEn: 'Term A',
          definitionVi: 'Định nghĩa',
          contextTopicIds: [1],
        },
        {
          id: 'gloss-dup',
          termVi: 'Thuật ngữ B',
          termEn: 'Term B',
          definitionVi: 'Định nghĩa',
          contextTopicIds: [2],
        },
      ],
    };
    const res = validateGlossary(invalidGloss);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('Glossary entry IDs must be unique'))).toBe(true);
  });
});
