import 'server-only';
import rawCurriculum from '../data/curriculum.json';
import { lessonRegistry } from '../data/lessons/registry';
import { catalogLessonMatches, type LessonBundle } from '../domain/lesson-content';
import { CurriculumSchema } from '../domain/curriculum/schema';
import {
  validateCurriculum,
  parseStrictRouteId,
} from '../domain/curriculum/validator';
import type {
  Curriculum,
  TopicRecord,
  TopicSummary,
  Lesson,
  BlockId,
  SourceBlock,
} from '../domain/curriculum/types';

/**
 * Recursively deep-freezes an object graph to prevent in-memory mutation.
 */
function deepFreeze<T>(obj: T): Readonly<T> {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  Object.freeze(obj);
  for (const key of Object.keys(obj)) {
    const prop = (obj as Record<string, unknown>)[key];
    if (prop !== null && typeof prop === 'object' && !Object.isFrozen(prop)) {
      deepFreeze(prop);
    }
  }
  return obj;
}

/**
 * Creates an isolated deep clone so that consumer modifications to returned
 * nested structures cannot corrupt repository state.
 */
function safeClone<T>(data: T): T {
  return JSON.parse(JSON.stringify(data));
}

export class CurriculumRepository {
  private static instance: CurriculumRepository | null = null;
  private curriculum: Readonly<Curriculum>;
  private topicMap: Map<number, Readonly<TopicRecord>>;
  private summaryList: readonly TopicSummary[];

  public constructor(data: unknown = rawCurriculum) {
    // 1. Zod schema parse
    const parseResult = CurriculumSchema.safeParse(data);
    if (!parseResult.success) {
      throw new Error(
        `Failed to parse runtime curriculum: ${parseResult.error.issues.map((i) => i.message).join(', ')}`
      );
    }

    // 2. Full semantic validation (duplicate IDs, cyclic DAG, block ranges, sections)
    const validation = validateCurriculum(parseResult.data, lessonRegistry);
    if (!validation.valid) {
      throw new Error(
        `Curriculum semantic validation failed in repository:\n${validation.errors.join('\n')}`
      );
    }

    // 3. Deep freeze / store proven immutable internal structures
    this.curriculum = deepFreeze(JSON.parse(JSON.stringify(parseResult.data)));
    this.topicMap = new Map();

    const summaries: TopicSummary[] = [];

    for (const topic of this.curriculum.topics) {
      if (!catalogLessonMatches(topic, lessonRegistry.byTopic.get(topic.id))) {
        throw new Error(`Topic ${topic.id} lesson metadata is out of sync`);
      }
      this.topicMap.set(topic.id, topic);

      const shortObjective =
        topic.sections.objective.length > 0
          ? topic.sections.objective[0]
          : topic.title;

      summaries.push({
        id: topic.id,
        code: topic.code,
        title: topic.title,
        blockId: topic.blockId,
        priority: topic.priority,
        content: {
          status: topic.content.status,
          primaryArchetype: topic.content.primaryArchetype,
          revision: topic.content.revision,
        },
        shortObjective,
      });
    }

    this.summaryList = deepFreeze(summaries);
  }

  public static getInstance(data?: unknown): CurriculumRepository {
    if (!CurriculumRepository.instance || data !== undefined) {
      CurriculumRepository.instance = new CurriculumRepository(data ?? rawCurriculum);
    }
    return CurriculumRepository.instance;
  }

  /**
   * Returns a concise summary list of all topics with isolated copies.
   */
  public async listTopics(): Promise<readonly TopicSummary[]> {
    return safeClone(this.summaryList);
  }

  /**
   * Retrieves a full source-backed topic record by strict route ID.
   * Returns an isolated safe clone to protect cached nested structures.
   */
  public async getTopic(id: number | string): Promise<Readonly<TopicRecord> | null> {
    const validId = parseStrictRouteId(id);
    if (validId === null) {
      return null;
    }
    const topic = this.topicMap.get(validId);
    if (!topic) {
      return null;
    }
    return safeClone(topic);
  }

  public async getLesson(topicIdOrLessonId: number | string): Promise<Readonly<Lesson> | null> {
    const bundle = await this.getLessonBundle(topicIdOrLessonId);
    return bundle?.lesson ?? null;
  }

  public async getLessonBundle(topicIdOrLessonId: number | string): Promise<LessonBundle | null> {
    const topicId = parseStrictRouteId(topicIdOrLessonId);
    const bundle = topicId === null
      ? lessonRegistry.byId.get(String(topicIdOrLessonId))
      : lessonRegistry.byTopic.get(topicId);
    if (!bundle || this.topicMap.get(bundle.lesson.topicId)?.content.lessonRef !== bundle.lesson.id) return null;
    return safeClone(bundle);
  }

  /**
   * Retrieves block definitions with isolated copies.
   */
  public async getBlocks(): Promise<readonly SourceBlock[]> {
    return safeClone(this.curriculum.blocks);
  }

  /**
   * Retrieves topics for a given block with isolated copies.
   */
  public async getBlockTopics(blockId: BlockId): Promise<readonly TopicSummary[]> {
    const filtered = this.summaryList.filter((t) => t.blockId === blockId);
    return safeClone(filtered);
  }

  public async getMetadata(): Promise<{
    schemaVersion: number;
    curriculumVersion: string;
    sourceSha256: string;
    totalTopics: number;
  }> {
    return {
      schemaVersion: this.curriculum.schemaVersion,
      curriculumVersion: this.curriculum.curriculumVersion,
      sourceSha256: this.curriculum.sourceSha256,
      totalTopics: this.curriculum.topics.length,
    };
  }
}

export const curriculumRepository = CurriculumRepository.getInstance();
