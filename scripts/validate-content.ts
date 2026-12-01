import fs from 'node:fs';
import path from 'node:path';
import {
  validateCurriculum,
  validateCompetencies,
  validateGlossary,
} from '../src/domain/curriculum/validator';
import { CompetencyRegistrySchema, CurriculumSchema, SourceCurriculumSchema } from '../src/domain/curriculum/schema';
import { catalogLessonMatches } from '../src/domain/lesson-content';
import { auditLessonFiles } from './lesson-integrity';
import { lessonRegistry } from '../src/data/lessons/registry';

function runValidation(): void {
  const rootDir = process.cwd();
  const curriculumPath = path.join(rootDir, 'src', 'data', 'curriculum.json');
  const sourcePath = path.join(rootDir, 'raw_docs', 'curriculum.source.json');
  const compPath = path.join(rootDir, 'src', 'data', 'competencies.json');
  const glossPath = path.join(rootDir, 'src', 'data', 'glossary.vi.json');

  console.log('[validate-content] Starting curriculum content validation...');

  // 1. Verify and parse canonical source
  if (!fs.existsSync(sourcePath)) {
    console.error(`[validate-content] CRITICAL: Canonical source file missing at ${sourcePath}`);
    console.error('Cannot verify curriculum integrity without canonical source.');
    process.exit(1);
  }

  const sourceRaw = JSON.parse(fs.readFileSync(sourcePath, 'utf-8'));
  const sourceParse = SourceCurriculumSchema.safeParse(sourceRaw);
  if (!sourceParse.success) {
    console.error('[validate-content] CRITICAL: Canonical source failed schema validation:');
    for (const issue of sourceParse.error.issues) {
      console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
    }
    process.exit(1);
  }
  const canonicalSource = sourceParse.data;

  // 2. Verify runtime curriculum
  if (!fs.existsSync(curriculumPath)) {
    console.error(`[validate-content] Missing runtime file: ${curriculumPath}`);
    console.error('Run `npm run build:content` first.');
    process.exit(1);
  }

  const curriculumRaw = JSON.parse(fs.readFileSync(curriculumPath, 'utf-8'));

  // Run deep validation with canonical source parity
  const curriculumResult = validateCurriculum(curriculumRaw, {
    expectedSourceSha256: canonicalSource.sourceSha256,
    canonicalSource,
    ...lessonRegistry,
  });

  // 3. Validate Competencies
  let compResult = { valid: true, errors: [] as string[], warnings: [] as string[] };
  if (fs.existsSync(compPath)) {
    const compRaw = JSON.parse(fs.readFileSync(compPath, 'utf-8'));
    compResult = validateCompetencies(compRaw);
  } else {
    compResult = {
      valid: false,
      errors: [`[MissingFile] Competencies file missing at ${compPath}`],
      warnings: [],
    };
  }

  // 4. Validate Glossary
  let glossResult = { valid: true, errors: [] as string[], warnings: [] as string[] };
  if (fs.existsSync(glossPath)) {
    const glossRaw = JSON.parse(fs.readFileSync(glossPath, 'utf-8'));
    glossResult = validateGlossary(glossRaw);
  } else {
    glossResult = {
      valid: false,
      errors: [`[MissingFile] Glossary file missing at ${glossPath}`],
      warnings: [],
    };
  }

  const lessonErrors: string[] = [];
  if (curriculumResult.valid && compResult.valid) {
    const catalog = CurriculumSchema.parse(curriculumRaw);
    const competencies = CompetencyRegistrySchema.parse(JSON.parse(fs.readFileSync(compPath, 'utf-8'))).competencies;
    for (const topic of catalog.topics) {
      const bundle = lessonRegistry.byTopic.get(topic.id);
      if (!catalogLessonMatches(topic, bundle)) {
        lessonErrors.push(`Topic ${topic.id} metadata out of sync. Run npm run build:content.`);
      }
      if (bundle) lessonErrors.push(...auditLessonFiles(bundle, topic, competencies));
    }
  }

  const allErrors = [
    ...lessonErrors,
    ...curriculumResult.errors,
    ...compResult.errors,
    ...glossResult.errors,
  ];

  const allWarnings = [
    ...curriculumResult.warnings,
    ...compResult.warnings,
    ...glossResult.warnings,
  ];

  if (allWarnings.length > 0) {
    console.warn('\n[validate-content] Warnings:');
    for (const w of allWarnings) {
      console.warn('  [WARN]', w);
    }
  }

  if (allErrors.length > 0) {
    console.error('\n[validate-content] Validation FAILED with errors:');
    for (const err of allErrors) {
      console.error('  [ERROR]', err);
    }
    process.exit(1);
  }

  console.log(
    `[validate-content] OK: Runtime curriculum (${curriculumRaw.topics?.length} topics) passed schema, semantic, source parity and authored lesson checks.`
  );
}

runValidation();
