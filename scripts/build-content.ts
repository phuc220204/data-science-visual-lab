import fs from 'node:fs';
import path from 'node:path';
import {
  SourceCurriculumSchema,
  CurriculumPlanSchema,
} from '../src/domain/curriculum/schema';
import type {
  Curriculum,
  TopicRecord,
} from '../src/domain/curriculum/types';
import { validateCurriculum } from '../src/domain/curriculum/validator';
import { CompetencyRegistrySchema } from '../src/domain/curriculum/schema';
import { lessonMeta } from '../src/domain/lesson-content';
import { auditLessonFiles } from './lesson-integrity';
import { lessonRegistry } from '../src/data/lessons/registry';

function runBuild(): void {
  const rootDir = process.cwd();
  const sourcePath = path.join(rootDir, 'raw_docs', 'curriculum.source.json');
  const planPath = path.join(rootDir, 'docs', 'curriculum.plan.json');
  const outputPath = path.join(rootDir, 'src', 'data', 'curriculum.json');
  const compPath = path.join(rootDir, 'src', 'data', 'competencies.json');
  const glossPath = path.join(rootDir, 'src', 'data', 'glossary.vi.json');

  console.log('[build-content] Prebuild validation: checking source and plan integrity...');

  if (!fs.existsSync(sourcePath)) {
    console.error(`[build-content] Source file missing: ${sourcePath}`);
    process.exit(1);
  }
  const sourceRaw = JSON.parse(fs.readFileSync(sourcePath, 'utf-8'));
  const sourceParse = SourceCurriculumSchema.safeParse(sourceRaw);
  if (!sourceParse.success) {
    console.error('[build-content] Source schema validation failed:');
    for (const issue of sourceParse.error.issues) {
      console.error(` - ${issue.path.join('.')}: ${issue.message}`);
    }
    process.exit(1);
  }
  const sourceData = sourceParse.data;
  const competencies = fs.existsSync(compPath)
    ? CompetencyRegistrySchema.parse(JSON.parse(fs.readFileSync(compPath, 'utf-8'))).competencies
    : [];
  for (const bundle of lessonRegistry.byTopic.values()) {
    const topic = sourceData.topics.find(item => item.id === bundle.lesson.topicId);
    if (!topic) throw new Error(`Unknown lesson topic: ${bundle.lesson.topicId}`);
    const errors = auditLessonFiles(bundle, topic, competencies);
    if (errors.length) throw new Error(errors.join('\n'));
  }

  if (!fs.existsSync(planPath)) {
    console.error(`[build-content] Plan file missing: ${planPath}`);
    process.exit(1);
  }
  const planRaw = JSON.parse(fs.readFileSync(planPath, 'utf-8'));
  const planParse = CurriculumPlanSchema.safeParse(planRaw);
  if (!planParse.success) {
    console.error('[build-content] Curriculum plan schema validation failed:');
    for (const issue of planParse.error.issues) {
      console.error(` - ${issue.path.join('.')}: ${issue.message}`);
    }
    process.exit(1);
  }
  const planData = planParse.data;

  // Validate source SHA256 match between source and plan
  if (sourceData.sourceSha256 !== planData.sourceSha256) {
    console.error(
      `[build-content] SHA-256 mismatch between source (${sourceData.sourceSha256}) and plan (${planData.sourceSha256})`
    );
    process.exit(1);
  }

  // Create plan lookup
  const planMap = new Map<number, (typeof planData.topics)[number]>();
  for (const item of planData.topics) {
    planMap.set(item.topicId, item);
  }

  const runtimeTopics: TopicRecord[] = [];

  for (const sourceTopic of sourceData.topics) {
    const planItem = planMap.get(sourceTopic.id);
    if (!planItem) {
      console.error(`[build-content] Topic ID ${sourceTopic.id} missing from curriculum plan`);
      process.exit(1);
    }

    const authored = lessonRegistry.byTopic.get(sourceTopic.id);
    if (authored && authored.lesson.game.type !== planItem.engine) {
      throw new Error(`Lesson engine differs from curriculum plan for topic ${sourceTopic.id}`);
    }
    const record: TopicRecord = {
      id: sourceTopic.id,
      code: sourceTopic.code,
      title: sourceTopic.title,
      blockId: sourceTopic.blockId,
      priority: sourceTopic.priority,
      sourceAnchor: {
        paragraph: sourceTopic.sourceAnchor.paragraph,
      },
      sections: {
        objective: [...sourceTopic.sections.objective],
        coreConcepts: [...sourceTopic.sections.coreConcepts],
        commandsAndTools: [...sourceTopic.sections.commandsAndTools],
        minimumPractices: [...sourceTopic.sections.minimumPractices],
        commonPitfalls: [...sourceTopic.sections.commonPitfalls],
        doneCriteria: [...sourceTopic.sections.doneCriteria],
      },
      content: authored ? lessonMeta(authored, planItem.engine) : {
        status: 'planned',
        lessonRef: null,
        primaryArchetype: planItem.engine,
        revision: 1,
      },
      prerequisites: [],
    };

    runtimeTopics.push(record);
  }

  const runtimeCurriculum: Curriculum = {
    schemaVersion: 1,
    curriculumVersion: '1.0.0',
    sourceSha256: sourceData.sourceSha256,
    blocks: sourceData.blocks,
    topics: runtimeTopics,
  };

  // Semantic and source parity validation before writing
  console.log('[build-content] Validating generated runtime curriculum with source parity...');
  const validation = validateCurriculum(runtimeCurriculum, {
    expectedSourceSha256: sourceData.sourceSha256,
    canonicalSource: sourceData,
    ...lessonRegistry,
  });

  if (!validation.valid) {
    console.error('[build-content] Prebuild validation failed:');
    for (const err of validation.errors) {
      console.error(' -', err);
    }
    process.exit(1);
  }

  // Write curriculum.json
  const outDir = path.dirname(outputPath);
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  fs.writeFileSync(outputPath, JSON.stringify(runtimeCurriculum, null, 2) + '\n', 'utf-8');
  console.log(`[build-content] Written: ${outputPath} (${runtimeCurriculum.topics.length} topics)`);

  // Write initial competencies.json if missing
  if (!fs.existsSync(compPath)) {
    const initialCompetencies = {
      schemaVersion: 1,
      competencies: [],
    };
    fs.writeFileSync(compPath, JSON.stringify(initialCompetencies, null, 2) + '\n', 'utf-8');
    console.log(`[build-content] Initialized empty: ${compPath}`);
  }

  // Write initial glossary.vi.json if missing
  if (!fs.existsSync(glossPath)) {
    const initialGlossary = {
      schemaVersion: 1,
      entries: [],
    };
    fs.writeFileSync(glossPath, JSON.stringify(initialGlossary, null, 2) + '\n', 'utf-8');
    console.log(`[build-content] Initialized empty: ${glossPath}`);
  }

  console.log('[build-content] Content build completed successfully.');
}

runBuild();
