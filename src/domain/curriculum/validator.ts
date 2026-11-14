import {
  CurriculumSchema,
  CompetencyRegistrySchema,
  GlossaryRegistrySchema,
} from './schema';
import type {
  Curriculum,
  SourceCurriculum,
  BlockId,
  Lesson,
  PublicationRecord,
  Pillar,
} from './types';

export const EXPECTED_BLOCK_RANGES: Record<
  BlockId,
  { min: number; max: number; count: number; title: string }
> = {
  KHOI_I: { min: 1, max: 11, count: 11, title: 'KHỐI I - NỀN TẢNG DỮ LIỆU VÀ THỐNG KÊ' },
  KHOI_II: { min: 12, max: 29, count: 18, title: 'KHỐI II - FEATURE ENGINEERING VÀ MACHINE LEARNING' },
  KHOI_III: { min: 30, max: 42, count: 13, title: 'KHỐI III - ENGINEERING VÀ MLOPS CƠ BẢN' },
  KHOI_IV: { min: 43, max: 58, count: 16, title: 'KHỐI IV - TOÁN, THỐNG KÊ VÀ RISK NÂNG CAO' },
  KHOI_V: { min: 59, max: 67, count: 9, title: 'KHỐI V - BUSINESS VÀ SPECIALIZED DATA SCIENCE' },
  KHOI_VI: { min: 68, max: 78, count: 11, title: 'KHỐI VI - DATA ENGINEERING VÀ SOFTWARE PRACTICE' },
  KHOI_VII: { min: 79, max: 83, count: 5, title: 'KHỐI VII - MODEL DIAGNOSTICS NÂNG CAO' },
  KHOI_VIII: { min: 84, max: 90, count: 7, title: 'KHỐI VIII - LLM, EMBEDDINGS VÀ RAG' },
  KHOI_IX: { min: 91, max: 100, count: 10, title: 'KHỐI IX - COMMUNICATION, EXPERIMENT VÀ SYSTEM DESIGN' },
};

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface CurriculumValidationOptions {
  expectedSourceSha256?: string;
  canonicalSource?: SourceCurriculum;
  publishedLessons?: Map<string, Lesson>;
  publicationRecords?: Map<string, PublicationRecord>;
}

/**
 * Strict route-ID parser handling route parameter strings and numbers.
 * Strictly accepts 1..100, '1'..'100', '01'..'09'.
 * Rejects permissive inputs like '7abc', '7.5', '0', '101', non-finite, etc.
 */
export function parseStrictRouteId(input: unknown): number | null {
  if (typeof input === 'number') {
    if (Number.isInteger(input) && input >= 1 && input <= 100) {
      return input;
    }
    return null;
  }

  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (trimmed !== input || trimmed.length === 0) {
      return null;
    }
    // Strictly: '1'..'9', '01'..'09', '10'..'99', '100'
    const routeRegex = /^(?:0?[1-9]|[1-9][0-9]|100)$/;
    if (!routeRegex.test(trimmed)) {
      return null;
    }
    const parsed = parseInt(trimmed, 10);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 100) {
      return parsed;
    }
    return null;
  }

  return null;
}

/**
 * Deep semantic equality comparison between runtime curriculum and canonical source.
 * Verifies that block titles, topic IDs, codes, titles, priorities, anchors,
 * and all 6 sections with their exact wording are 100% identical.
 */
export function verifySourceParity(
  curriculum: Curriculum,
  canonicalSource: SourceCurriculum
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (curriculum.sourceSha256 !== canonicalSource.sourceSha256) {
    errors.push(
      `[SourceParity] Source SHA256 mismatch: curriculum has '${curriculum.sourceSha256}', canonical has '${canonicalSource.sourceSha256}'`
    );
  }

  // Verify Blocks
  if (curriculum.blocks.length !== canonicalSource.blocks.length) {
    errors.push(
      `[SourceParity] Block count mismatch: curriculum has ${curriculum.blocks.length}, canonical has ${canonicalSource.blocks.length}`
    );
  } else {
    for (let i = 0; i < canonicalSource.blocks.length; i++) {
      const curBlock = curriculum.blocks[i];
      const srcBlock = canonicalSource.blocks[i];
      if (curBlock.id !== srcBlock.id || curBlock.title !== srcBlock.title) {
        errors.push(
          `[SourceParity] Block ${i} mismatch: curriculum '${curBlock.id} - ${curBlock.title}', canonical '${srcBlock.id} - ${srcBlock.title}'`
        );
      }
    }
  }

  // Verify Topics
  if (curriculum.topics.length !== canonicalSource.topics.length) {
    errors.push(
      `[SourceParity] Topic count mismatch: curriculum has ${curriculum.topics.length}, canonical has ${canonicalSource.topics.length}`
    );
    return { valid: false, errors, warnings };
  }

  const srcTopicMap = new Map<number, (typeof canonicalSource.topics)[number]>();
  for (const srcT of canonicalSource.topics) {
    srcTopicMap.set(srcT.id, srcT);
  }

  for (const curTopic of curriculum.topics) {
    const srcTopic = srcTopicMap.get(curTopic.id);
    if (!srcTopic) {
      errors.push(`[SourceParity] Topic id ${curTopic.id} does not exist in canonical source`);
      continue;
    }

    if (curTopic.code !== srcTopic.code) {
      errors.push(
        `[SourceParity] Topic id ${curTopic.id} code mismatch: '${curTopic.code}' vs canonical '${srcTopic.code}'`
      );
    }
    if (curTopic.title !== srcTopic.title) {
      errors.push(
        `[SourceParity] Topic id ${curTopic.id} title mismatch: '${curTopic.title}' vs canonical '${srcTopic.title}'`
      );
    }
    if (curTopic.blockId !== srcTopic.blockId) {
      errors.push(
        `[SourceParity] Topic id ${curTopic.id} blockId mismatch: '${curTopic.blockId}' vs canonical '${srcTopic.blockId}'`
      );
    }
    if (curTopic.priority !== srcTopic.priority) {
      errors.push(
        `[SourceParity] Topic id ${curTopic.id} priority mismatch: '${curTopic.priority}' vs canonical '${srcTopic.priority}'`
      );
    }
    if (curTopic.sourceAnchor.paragraph !== srcTopic.sourceAnchor.paragraph) {
      errors.push(
        `[SourceParity] Topic id ${curTopic.id} anchor mismatch: paragraph ${curTopic.sourceAnchor.paragraph} vs canonical ${srcTopic.sourceAnchor.paragraph}`
      );
    }

    // Check all 6 sections
    const sectionKeys: (keyof typeof curTopic.sections)[] = [
      'objective',
      'coreConcepts',
      'commandsAndTools',
      'minimumPractices',
      'commonPitfalls',
      'doneCriteria',
    ];

    for (const secKey of sectionKeys) {
      const curSec = curTopic.sections[secKey] || [];
      const srcSec = srcTopic.sections[secKey] || [];

      if (curSec.length !== srcSec.length) {
        errors.push(
          `[SourceParity] Topic id ${curTopic.id} section '${secKey}' length mismatch: ${curSec.length} vs canonical ${srcSec.length}`
        );
      } else {
        for (let sIdx = 0; sIdx < curSec.length; sIdx++) {
          if (curSec[sIdx] !== srcSec[sIdx]) {
            errors.push(
              `[SourceParity] Topic id ${curTopic.id} section '${secKey}' item ${sIdx} mismatch: '${curSec[sIdx]}' vs canonical '${srcSec[sIdx]}'`
            );
          }
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function validateCurriculum(
  data: unknown,
  options: CurriculumValidationOptions = {}
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // 1. Zod Schema parse
  const parseResult = CurriculumSchema.safeParse(data);
  if (!parseResult.success) {
    for (const issue of parseResult.error.issues) {
      errors.push(`[Schema] ${issue.path.join('.')}: ${issue.message}`);
    }
    return { valid: false, errors, warnings };
  }

  const curriculum = parseResult.data as Curriculum;

  // 2. Source SHA256 check
  if (
    options.expectedSourceSha256 &&
    curriculum.sourceSha256 !== options.expectedSourceSha256
  ) {
    errors.push(
      `[SourceHash] Mismatch: curriculum sourceSha256 (${curriculum.sourceSha256}) does not match expected (${options.expectedSourceSha256})`
    );
  }

  // 3. Optional canonical source parity check
  if (options.canonicalSource) {
    const parityResult = verifySourceParity(curriculum, options.canonicalSource);
    if (!parityResult.valid) {
      errors.push(...parityResult.errors);
    }
  }

  // 4. Exactly 9 unique block metadata entries
  if (curriculum.blocks.length !== 9) {
    errors.push(`[BlockMetadataCount] Expected exactly 9 blocks, found ${curriculum.blocks.length}`);
  }
  const seenBlockIds = new Set<string>();
  for (const block of curriculum.blocks) {
    if (seenBlockIds.has(block.id)) {
      errors.push(`[DuplicateBlockMetadata] Block id '${block.id}' is duplicated in blocks metadata`);
    } else {
      seenBlockIds.add(block.id);
    }
  }
  if (seenBlockIds.size !== 9) {
    errors.push(`[BlockMetadataCount] Must contain exactly 9 unique block metadata entries, found ${seenBlockIds.size}`);
  }

  // 5. Exactly 100 topics, contiguous 1..100, no duplicates
  if (curriculum.topics.length !== 100) {
    errors.push(
      `[TopicCount] Expected exactly 100 topics, received ${curriculum.topics.length}`
    );
  }

  const seenIds = new Set<number>();
  const topicMap = new Map<number, (typeof curriculum.topics)[number]>();

  for (let i = 0; i < curriculum.topics.length; i++) {
    const topic = curriculum.topics[i];
    if (seenIds.has(topic.id)) {
      errors.push(`[DuplicateID] Topic id ${topic.id} is duplicated`);
    } else {
      seenIds.add(topic.id);
      topicMap.set(topic.id, topic);
    }

    const expectedCode = topic.id < 100 ? topic.id.toString().padStart(2, '0') : '100';
    if (topic.code !== expectedCode) {
      errors.push(
        `[CodeMismatch] Topic id ${topic.id} has code '${topic.code}', expected '${expectedCode}'`
      );
    }
  }

  for (let id = 1; id <= 100; id++) {
    if (!seenIds.has(id)) {
      errors.push(`[MissingID] Topic id ${id} is missing from curriculum`);
    }
  }

  // 5. Block ranges validation
  for (const topic of curriculum.topics) {
    const range = EXPECTED_BLOCK_RANGES[topic.blockId];
    if (!range) {
      errors.push(`[UnknownBlock] Topic id ${topic.id} has unknown blockId '${topic.blockId}'`);
      continue;
    }
    if (topic.id < range.min || topic.id > range.max) {
      errors.push(
        `[WrongBlockRange] Topic id ${topic.id} is assigned to block '${topic.blockId}' (allowed range ${range.min}..${range.max})`
      );
    }
  }

  const blockCounts = new Map<BlockId, number>();
  for (const topic of curriculum.topics) {
    blockCounts.set(topic.blockId, (blockCounts.get(topic.blockId) || 0) + 1);
  }
  for (const [blockId, range] of Object.entries(EXPECTED_BLOCK_RANGES) as [
    BlockId,
    { min: number; max: number; count: number; title: string },
  ][]) {
    const count = blockCounts.get(blockId) || 0;
    if (count !== range.count) {
      errors.push(
        `[BlockCountMismatch] Block '${blockId}' expected ${range.count} topics, found ${count}`
      );
    }
  }

  // 6. Sections non-empty strings validation
  for (const topic of curriculum.topics) {
    const sectionKeys: (keyof typeof topic.sections)[] = [
      'objective',
      'coreConcepts',
      'commandsAndTools',
      'minimumPractices',
      'commonPitfalls',
      'doneCriteria',
    ];

    for (const key of sectionKeys) {
      const items = topic.sections[key];
      if (!items || items.length === 0) {
        errors.push(`[EmptySection] Topic id ${topic.id} has empty section '${key}'`);
        continue;
      }
      for (let idx = 0; idx < items.length; idx++) {
        if (!items[idx] || items[idx].trim().length === 0) {
          errors.push(
            `[EmptySectionItem] Topic id ${topic.id} section '${key}' item ${idx} is blank or whitespace`
          );
        }
      }
    }
  }

  // 7. Prerequisites validation: self, unknown, unreviewed required, cycle
  const adj = new Map<number, number[]>();
  for (const topic of curriculum.topics) {
    adj.set(topic.id, []);
    for (const prereq of topic.prerequisites) {
      if (prereq.topicId === topic.id) {
        errors.push(`[SelfPrerequisite] Topic id ${topic.id} lists itself as a prerequisite`);
      }
      if (!topicMap.has(prereq.topicId)) {
        errors.push(
          `[UnknownPrerequisite] Topic id ${topic.id} references non-existent topic id ${prereq.topicId}`
        );
      } else {
        adj.get(topic.id)!.push(prereq.topicId);
      }
      if (prereq.kind === 'required' && !prereq.reviewed) {
        errors.push(
          `[UnreviewedRequiredPrerequisite] Topic id ${topic.id} has required prerequisite ${prereq.topicId} with reviewed=false`
        );
      }
    }
  }

  // Cycle detection via DFS
  const visited = new Set<number>();
  const inStack = new Set<number>();
  let cycleDetected = false;

  function dfsCycle(node: number, path: number[]): void {
    if (cycleDetected) return;
    visited.add(node);
    inStack.add(node);

    const neighbors = adj.get(node) || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        dfsCycle(neighbor, [...path, neighbor]);
      } else if (inStack.has(neighbor)) {
        cycleDetected = true;
        const cyclePath = [...path, neighbor].join(' -> ');
        errors.push(`[CyclicPrerequisite] Cycle detected in prerequisites: ${cyclePath}`);
        return;
      }
    }
    inStack.delete(node);
  }

  for (const topic of curriculum.topics) {
    if (!visited.has(topic.id)) {
      dfsCycle(topic.id, [topic.id]);
    }
  }

  // 8. Strict Publication Gate
  for (const topic of curriculum.topics) {
    if (topic.content.status === 'published') {
      if (!topic.content.lessonRef) {
        errors.push(
          `[PublishedWithoutLessonRef] Topic id ${topic.id} is 'published' but lessonRef is null or empty`
        );
        continue;
      }

      const lesson = options.publishedLessons?.get(topic.content.lessonRef);
      const reviewRecord = options.publicationRecords?.get(topic.content.lessonRef);

      if (!lesson) {
        errors.push(
          `[PublishedWithoutLesson] Topic id ${topic.id} references lesson '${topic.content.lessonRef}' which does not exist in published registry`
        );
        continue;
      }

      // STRICT SCOPE: Only 'topic' scope lessons can publish a curriculum topic!
      if (lesson.scope !== 'topic') {
        errors.push(
          `[PublishedMicroLabRejected] Topic id ${topic.id} cannot be published with scope '${lesson.scope}'. A micro_lab proves only a subset, not a full topic.`
        );
      }

      if (lesson.status !== 'published') {
        errors.push(
          `[PublishedWithUnpublishedLesson] Topic id ${topic.id} is published but lesson '${lesson.id}' status is '${lesson.status}'`
        );
      }

      if (lesson.topicId !== topic.id) {
        errors.push(
          `[LessonTopicIdMismatch] Topic id ${topic.id} references lesson '${lesson.id}' with topicId ${lesson.topicId}`
        );
      }

      if (lesson.revision !== topic.content.revision) {
        errors.push(
          `[LessonRevisionMismatch] Topic id ${topic.id} revision ${topic.content.revision} does not match lesson '${lesson.id}' revision ${lesson.revision}`
        );
      }

      // Check all 4 required pillars are present in passPolicy
      const requiredPillars = new Set<Pillar>(lesson.passPolicy.requiredPillars);
      const allPillars: Pillar[] = ['essence', 'tooling', 'pitfall', 'practice'];
      for (const pillar of allPillars) {
        if (!requiredPillars.has(pillar)) {
          errors.push(
            `[MissingPassPolicyPillar] Lesson '${lesson.id}' passPolicy does not include required pillar '${pillar}'`
          );
        }
        // At least one required challenge for this pillar
        const hasReqChallenge = lesson.challenges.some(
          (c) => c.pillar === pillar && c.required
        );
        if (!hasReqChallenge) {
          errors.push(
            `[MissingRequiredChallengeForPillar] Lesson '${lesson.id}' lacks a required challenge for pillar '${pillar}'`
          );
        }
      }

      // Check coverage challengeIds and sourceRefs
      const validChallengeIds = new Set(lesson.challenges.map((c) => c.id));
      const validSourceRefKeys = new Set(
        lesson.sourceRefs.map((r) => `${r.section}:${r.itemIndex}`)
      );

      for (const cov of lesson.coverage) {
        const refKey = `${cov.section}:${cov.itemIndex}`;
        if (!validSourceRefKeys.has(refKey)) {
          errors.push(
            `[InvalidCoverageSourceRef] Lesson '${lesson.id}' coverage references sourceRef '${refKey}' not declared in lesson.sourceRefs`
          );
        }
        for (const chId of cov.challengeIds) {
          if (!validChallengeIds.has(chId)) {
            errors.push(
              `[InvalidCoverageChallengeRef] Lesson '${lesson.id}' coverage references challengeId '${chId}' not in lesson.challenges`
            );
          }
        }
      }

      // Review record verification
      if (!reviewRecord) {
        errors.push(
          `[PublishedWithoutReviewEvidence] Topic id ${topic.id} lacks approved publication review record for lesson '${topic.content.lessonRef}'`
        );
      } else {
        if (reviewRecord.lessonRevision !== lesson.revision) {
          errors.push(
            `[ReviewRevisionMismatch] Review record revision ${reviewRecord.lessonRevision} does not match lesson revision ${lesson.revision}`
          );
        }
        if (reviewRecord.decision !== 'approved') {
          errors.push(
            `[UnapprovedPublicationRecord] Review record decision for '${lesson.id}' is '${reviewRecord.decision}', not 'approved'`
          );
        }
        if (!reviewRecord.coverageApproved) {
          errors.push(
            `[UnapprovedCoverage] Review record for '${lesson.id}' has coverageApproved=false`
          );
        }
        if (!reviewRecord.evidenceRefs || reviewRecord.evidenceRefs.length === 0) {
          errors.push(
            `[MissingPublicationEvidence] Review record for '${lesson.id}' has empty evidenceRefs`
          );
        }
        if (!reviewRecord.competencyInventoryRef || reviewRecord.competencyInventoryRef.trim().length === 0) {
          errors.push(
            `[MissingCompetencyInventoryRef] Review record for '${lesson.id}' has empty competencyInventoryRef`
          );
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function validateCompetencies(data: unknown): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const parseResult = CompetencyRegistrySchema.safeParse(data);
  if (!parseResult.success) {
    for (const issue of parseResult.error.issues) {
      errors.push(`[CompetencySchema] ${issue.path.join('.')}: ${issue.message}`);
    }
    return { valid: false, errors, warnings };
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function validateGlossary(data: unknown): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const parseResult = GlossaryRegistrySchema.safeParse(data);
  if (!parseResult.success) {
    for (const issue of parseResult.error.issues) {
      errors.push(`[GlossarySchema] ${issue.path.join('.')}: ${issue.message}`);
    }
    return { valid: false, errors, warnings };
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
