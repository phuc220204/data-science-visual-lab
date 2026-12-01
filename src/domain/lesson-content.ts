import { z } from 'zod';
import {
  IdSchema, LessonSchema, PublicationRecordSchema, TextSchema,
} from './curriculum/schema';
import type { CanonicalCompetency, SourceTopic, TopicContentMeta, TopicRecord } from './curriculum/types';
import { assessArtifact, auditLab, LabCaseSchema, LabExerciseSchema, referenceArtifact, type LabCase } from './lab-exercise';

const ChoiceSchema = z.object({ id: IdSchema, label: TextSchema }).strict();
export const FieldSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('number'), id: IdSchema, label: TextSchema, expected: z.number(),
    tolerance: z.number().min(0).max(1), feedback: TextSchema,
  }).strict(),
  z.object({
    kind: z.literal('choice'), id: IdSchema, label: TextSchema, expected: IdSchema,
    options: z.array(ChoiceSchema).min(2).max(12), feedback: TextSchema,
  }).strict(),
]);

const TableSchema = z.object({
  label: TextSchema,
  columns: z.array(TextSchema).min(1).max(12),
  rows: z.array(z.array(TextSchema).min(1).max(12)).min(1).max(200),
}).strict().refine(table => table.rows.every(row => row.length === table.columns.length));

const VariantSchema = z.object({
  id: IdSchema, context: TextSchema, solution: TextSchema, table: TableSchema.optional(),
  fields: z.array(FieldSchema).max(20), exercise: LabExerciseSchema.optional(),
}).strict().refine(value => value.exercise ? value.fields.length <= 19 : value.fields.length > 0);

const SourceSchema = z.object({
  id: IdSchema, title: TextSchema, publisher: TextSchema,
  url: z.url({ protocol: /^https$/ }), purpose: TextSchema, versionScope: TextSchema,
  retrievedOn: z.iso.date(), topicIds: z.array(z.int().min(1).max(100)).min(1),
  licenseStatus: z.literal('reference_link_only_no_copied_assets'),
  attribution: TextSchema, notes: TextSchema,
}).strict();

const GuideSchema = z.object({
  intro: TextSchema, next: TextSchema,
  methods: z.array(z.object({ label: TextSchema, description: TextSchema }).strict()).min(1).max(12),
});

const BundleSchema = z.object({
  lesson: LessonSchema,
  sources: z.array(SourceSchema).min(1),
  variantSets: z.array(z.object({
    id: IdSchema, fixtureRef: IdSchema, variants: z.array(VariantSchema).min(2).max(10),
  }).strict()).min(4),
});

const SummaryLessonBundleSchema = BundleSchema.extend({
  dataset: z.object({
    id: IdSchema, revision: z.int().positive(), kind: z.literal('numeric_series'),
    label: TextSchema, unit: TextSchema, grain: TextSchema, license: TextSchema,
    sha256: z.string().regex(/^[0-9a-f]{64}$/), sizeBytes: z.int().positive(),
    values: z.array(z.number().min(0).max(10000)).min(1).max(200),
  }).strict(),
  guide: GuideSchema.extend({
    numeric: TextSchema, nominal: TextSchema, ordinal: TextSchema,
    nominalValues: z.array(TextSchema).min(1).max(200),
    ordinalLevels: z.array(TextSchema).min(2).max(12),
    ordinalValues: z.array(TextSchema).min(1).max(200),
    toolNotes: z.array(TextSchema).min(1),
    toolExamples: z.array(z.object({
      label: TextSchema, explanation: TextSchema,
      metric: z.enum(['median', 'mean', 'sample_sd', 'population_variance', 'q3', 'describe']),
    }).strict()).min(1),
  }).strict(),
}).strict();

const PilotLessonBundleSchema = BundleSchema.extend({
  guide: GuideSchema.strict(),
  labs: z.array(LabCaseSchema).min(1).max(12),
  integrity: z.object({ sha256: z.string().regex(/^[0-9a-f]{64}$/), sizeBytes: z.int().positive() }).strict(),
}).strict();

export const LessonBundleSchema = z.union([SummaryLessonBundleSchema, PilotLessonBundleSchema]);
export type SummaryLessonBundle = z.infer<typeof SummaryLessonBundleSchema>;

export const PublicationRecordsSchema = z.array(PublicationRecordSchema);

export type Field = z.infer<typeof FieldSchema>;
export type Variant = z.infer<typeof VariantSchema>;
export type LessonBundle = z.infer<typeof LessonBundleSchema>;
export type LessonRegistry = ReturnType<typeof createLessonRegistry>;

const unique = (ids: readonly string[]) => new Set(ids).size === ids.length;
const refKey = (ref: { section: string; itemIndex: number }) => `${ref.section}:${ref.itemIndex}`;

export function variantSet(bundle: LessonBundle, id: string) {
  return bundle.variantSets.find(set => set.id === id);
}

export function createLessonRegistry(entries: readonly unknown[], publicationData: unknown) {
  const bundles = entries.map(entry => LessonBundleSchema.parse(entry));
  const records = PublicationRecordsSchema.parse(publicationData);
  if (!unique(bundles.map(bundle => bundle.lesson.id)) ||
      new Set(bundles.map(bundle => bundle.lesson.topicId)).size !== bundles.length ||
      !unique(records.map(record => record.lessonId))) {
    throw new Error('Duplicate lesson or publication record');
  }
  return {
    byTopic: new Map(bundles.map(bundle => [bundle.lesson.topicId, bundle])),
    byId: new Map(bundles.map(bundle => [bundle.lesson.id, bundle])),
    publishedLessons: new Map(bundles.map(bundle => [bundle.lesson.id, bundle.lesson])),
    publicationRecords: new Map(records.map(record => [record.lessonId, record])),
  };
}

export function lessonMeta(bundle: LessonBundle, primaryArchetype: TopicContentMeta['primaryArchetype']): TopicContentMeta {
  return {
    status: bundle.lesson.status, lessonRef: bundle.lesson.id,
    primaryArchetype, revision: bundle.lesson.revision,
  };
}

export function catalogLessonMatches(topic: TopicRecord, bundle?: LessonBundle): boolean {
  const expected = bundle && lessonMeta(bundle, topic.content.primaryArchetype);
  return expected
    ? topic.content.lessonRef === expected.lessonRef && topic.content.revision === expected.revision &&
      topic.content.status === expected.status && topic.content.primaryArchetype === bundle.lesson.game.type
    : topic.content.status === 'planned' && topic.content.lessonRef === null;
}

function gameSupports(game: LessonBundle['lesson']['game'], lab: LabCase) {
  if (lab.kind === 'decision') return game.type !== 'PIPELINE_ARCHITECT';
  if (lab.kind === 'code') return game.type === 'CODE_REFACTOR_LAB'
    ? game.mode === 'runtime' && game.language === lab.language
    : lab.language === 'python' && ['MATRIX_SHAPER', 'PARAMETER_SIMULATOR', 'PIPELINE_ARCHITECT', 'DECISION_SCENARIO'].includes(game.type);
  if (lab.kind === 'pipeline') {
    return game.type === 'PIPELINE_ARCHITECT' && lab.nodes.length <= game.maxNodes &&
      lab.nodes.every(node => game.paletteNodeTypes.includes(node.op));
  }
  if (lab.kind === 'threshold') {
    return game.type === 'PARAMETER_SIMULATOR' && game.simulationId === 'threshold_cost' && game.controls.length === 1 &&
      game.controls.every(control => control.min === 0 && control.max === 1 && control.initial >= 0 && control.initial <= 1);
  }
  return game.type === 'MATRIX_SHAPER' && lab.steps.every(step => game.allowedOperations.includes(step.action.op));
}

export function auditLesson(bundle: LessonBundle, topic: SourceTopic, competencies: readonly CanonicalCompetency[]): string[] {
  const errors: string[] = [];
  const { lesson, sources, variantSets } = bundle;
  const require = (condition: boolean, message: string) => {
    if (!condition) errors.push(`${lesson.id}: ${message}`);
  };

  require(lesson.topicId === topic.id && lesson.title === topic.title, 'topic ID/title must match source');
  require(['draft', 'review', 'published'].includes(lesson.status), 'authored lesson must be draft, review or published');
  if ('dataset' in bundle) {
    const { dataset, guide } = bundle;
    require(lesson.game.type === 'PARAMETER_SIMULATOR' &&
      lesson.game.simulationId === 'summary_statistics' && lesson.game.datasetRef === dataset.id &&
      lesson.game.controls.length === 1 && lesson.game.controls.every(control => control.min < control.max &&
        control.initial >= control.min && control.initial <= control.max), 'unsupported simulator configuration');
    require(unique(guide.toolExamples.map(example => example.metric)), 'tool examples must use distinct output metrics');
    require(unique(guide.ordinalLevels) && guide.ordinalValues.every(value => guide.ordinalLevels.includes(value)),
      'ordinal data must match unique declared levels');
  } else {
    require(unique(bundle.labs.map(lab => lab.id)), 'duplicate lab IDs');
    const game = lesson.game;
    const inputRef = game.type === 'MATRIX_SHAPER' || game.type === 'PARAMETER_SIMULATOR' ? game.datasetRef :
      game.type === 'PIPELINE_ARCHITECT' || game.type === 'DECISION_SCENARIO' ? game.scenarioRef : game.starterRef;
    const allowedLabs = bundle.labs.some(lab => lab.id === inputRef) &&
      bundle.labs.every(lab => gameSupports(game, lab));
    require(allowedLabs, 'lab kind, required input or operation does not match game configuration');
    for (const lab of bundle.labs) errors.push(...auditLab(lab));
  }
  require(unique(sources.map(source => source.id)) &&
    sources.every(source => source.topicIds.includes(topic.id)) &&
    lesson.sources.length === sources.length &&
    lesson.sources.every(id => sources.some(source => source.id === id)), 'source references must resolve');
  require(unique(lesson.challenges.map(challenge => challenge.id)) &&
    unique(lesson.objectives.map(objective => objective.id)) &&
    unique(variantSets.map(set => set.id)) && unique(variantSets.map(set => set.fixtureRef)) &&
    unique(variantSets.flatMap(set => set.variants.map(variant => variant.id))), 'duplicate lesson entities');

  const competencyIds = new Set(competencies.map(item => item.id));
  require(lesson.objectives.every(objective => competencyIds.has(objective.id)), 'unknown objective competency');
  const sourceRefs = new Set(lesson.sourceRefs.map(refKey));
  const covered = new Set(lesson.coverage.map(refKey));
  require(lesson.sourceRefs.every(ref => ref.itemIndex < topic.sections[ref.section].length), 'source reference out of range');
  require(lesson.coverage.every(entry => sourceRefs.has(refKey(entry)) &&
    competencyIds.has(entry.competencyId) &&
    entry.challengeIds.every(id => lesson.challenges.some(challenge => challenge.id === id && challenge.required))),
  'coverage must refer to a known source item, competency and required challenge');
  if (lesson.scope === 'topic') {
    require(Object.entries(topic.sections).every(([section, items]) =>
      items.every((_, itemIndex) => covered.has(refKey({ section, itemIndex })))),
    'full topic must cover every source item');
  }
  require(lesson.passPolicy.requiredPillars.every(pillar =>
    lesson.challenges.some(challenge => challenge.pillar === pillar && challenge.required)),
  'all four pillars need a required challenge');

  require(variantSets.length === lesson.challenges.length &&
    unique(lesson.challenges.map(challenge => challenge.variantSetId)), 'each challenge needs a distinct variant set');
  for (const challenge of lesson.challenges) {
    const set = variantSet(bundle, challenge.variantSetId);
    const validator = set?.variants[0]?.exercise?.kind === 'code' ? 'runtime.code' :
      set?.variants[0]?.exercise ? 'engine.artifact' : 'structured.fields';
    require(challenge.validator.id === validator && challenge.validator.version === 1 &&
      set?.fixtureRef === challenge.validator.fixtureRef, `unsupported validator or fixture for ${challenge.id}`);
    const first = set?.variants[0];
    for (const variant of set?.variants ?? []) {
      require(Boolean(variant.exercise) === Boolean(first?.exercise) && variant.exercise?.kind === first?.exercise?.kind,
        'variants must require equivalent artifacts');
      if (variant.exercise) {
        const task = variant.exercise;
        errors.push(...auditLab(task.lab));
        require(gameSupports(lesson.game, task.lab), 'assessment lab must use supported operations');
        if (task.kind === 'decision') require(task.lab.stages.length === Object.keys(task.accepted).length &&
          task.lab.stages.every(stage => task.accepted[stage.id]?.every(id => stage.options.some(option => option.id === id))),
        'decision rubric must refer to available options');
        if (task.kind === 'code') require(task.expected.length === task.lab.fixtures.length, 'runtime outputs must cover all fixtures');
        require(assessArtifact(task, referenceArtifact(task)), `invalid solution fixture for ${variant.id}`);
      }
      require(unique(variant.fields.map(field => field.id)) && !variant.fields.some(field => field.id === 'lab-artifact'), `duplicate fields in ${variant.id}`);
      require(variant.fields.length === first?.fields.length && variant.fields.every((field, index) =>
        field.id === first.fields[index].id && field.kind === first.fields[index].kind), `incompatible variant ${variant.id}`);
      require(variant.fields.every(field => field.kind === 'number' ||
        (unique(field.options.map(option => option.id)) && field.options.some(option => option.id === field.expected))),
      `invalid choices in ${variant.id}`);
    }
  }
  return errors;
}
