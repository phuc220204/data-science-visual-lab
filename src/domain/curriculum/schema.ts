import { z } from 'zod';

/* ==========================================================================
   Primitive and Identifier Schemas
   ========================================================================== */

export const IdSchema = z
  .string()
  .min(1)
  .max(120)
  .regex(/^[a-zA-Z0-9_.-]+$/, {
    message: 'ID must contain only alphanumeric characters, underscores, dots, or hyphens',
  });

export const TextSchema = z.string().min(1).max(8000);

export const IdsSchema = z
  .array(IdSchema)
  .min(1)
  .refine((items) => new Set(items).size === items.length, {
    message: 'IDs must be unique',
  });

export const PriorityTierSchema = z.enum(['Bắt buộc', 'Nên biết', 'Nâng cao']);

export const BlockIdSchema = z.enum([
  'KHOI_I',
  'KHOI_II',
  'KHOI_III',
  'KHOI_IV',
  'KHOI_V',
  'KHOI_VI',
  'KHOI_VII',
  'KHOI_VIII',
  'KHOI_IX',
]);

export const SourceSectionSchema = z.enum([
  'objective',
  'coreConcepts',
  'commandsAndTools',
  'minimumPractices',
  'commonPitfalls',
  'doneCriteria',
]);

export const ContentStatusSchema = z.enum([
  'planned',
  'draft',
  'review',
  'published',
]);

export const PillarSchema = z.enum(['essence', 'tooling', 'pitfall', 'practice']);

export const EngineSchema = z.enum([
  'MATRIX_SHAPER',
  'PARAMETER_SIMULATOR',
  'PIPELINE_ARCHITECT',
  'CODE_REFACTOR_LAB',
  'DECISION_SCENARIO',
]);

/* ==========================================================================
   Source and Curriculum Schemas
   ========================================================================== */

export const SourceAnchorSchema = z
  .object({
    paragraph: z.number().int().positive(),
  })
  .strict();

export const SourceSectionsSchema = z
  .object({
    objective: z.array(z.string().min(1)).min(1),
    coreConcepts: z.array(z.string().min(1)).min(1),
    commandsAndTools: z.array(z.string().min(1)).min(1),
    minimumPractices: z.array(z.string().min(1)).min(1),
    commonPitfalls: z.array(z.string().min(1)).min(1),
    doneCriteria: z.array(z.string().min(1)).min(1),
  })
  .strict();

export const SourceTopicSchema = z
  .object({
    id: z.number().int().min(1).max(100),
    code: z.string().regex(/^([0-9]{2}|100)$/),
    title: z.string().min(1),
    blockId: BlockIdSchema,
    priority: PriorityTierSchema,
    sourceAnchor: SourceAnchorSchema,
    sections: SourceSectionsSchema,
  })
  .strict();

export const SourceBlockSchema = z
  .object({
    id: BlockIdSchema,
    title: z.string().min(1),
  })
  .strict();

export const SourceCurriculumSchema = z
  .object({
    schemaVersion: z.literal(1),
    sourceFile: z.string().min(1),
    sourceSha256: z.string().length(64),
    extractedOn: z.string().min(1),
    blocks: z.array(SourceBlockSchema),
    topics: z.array(SourceTopicSchema),
  })
  .strict();

export const CurriculumPlanTopicSchema = z
  .object({
    topicId: z.number().int().min(1).max(100),
    engine: EngineSchema,
    activity: z.string().min(1),
    status: ContentStatusSchema,
  })
  .strict();

export const CurriculumPlanSchema = z
  .object({
    schemaVersion: z.literal(1),
    sourceSha256: z.string().length(64),
    note: z.string().optional(),
    topics: z
      .array(CurriculumPlanTopicSchema)
      .length(100)
      .refine(
        (topics) => new Set(topics.map((t) => t.topicId)).size === 100,
        { message: 'CurriculumPlan must contain exactly 100 unique topicId entries' }
      ),
  })
  .strict();

export const TopicPrerequisiteSchema = z
  .object({
    topicId: z.number().int().positive(),
    kind: z.enum(['required', 'recommended']),
    reason: z.string().min(1),
    reviewed: z.boolean(),
  })
  .strict();

export const TopicContentMetaSchema = z
  .object({
    status: ContentStatusSchema,
    lessonRef: IdSchema.nullable(),
    primaryArchetype: EngineSchema,
    revision: z.number().int().positive(),
  })
  .strict();

export const TopicRecordSchema = z
  .object({
    id: z.number().int().min(1).max(100),
    code: z.string().regex(/^([0-9]{2}|100)$/),
    title: z.string().min(1),
    blockId: BlockIdSchema,
    priority: PriorityTierSchema,
    sourceAnchor: SourceAnchorSchema,
    sections: SourceSectionsSchema,
    content: TopicContentMetaSchema,
    prerequisites: z.array(TopicPrerequisiteSchema),
  })
  .strict();

export const CurriculumSchema = z
  .object({
    schemaVersion: z.literal(1),
    curriculumVersion: z.string().min(1),
    sourceSha256: z.string().length(64),
    blocks: z.array(SourceBlockSchema),
    topics: z.array(TopicRecordSchema),
  })
  .strict();

export const TopicSummarySchema = z
  .object({
    id: z.number().int().min(1).max(100),
    code: z.string().regex(/^([0-9]{2}|100)$/),
    title: z.string().min(1),
    blockId: BlockIdSchema,
    priority: PriorityTierSchema,
    content: z
      .object({
        status: ContentStatusSchema,
        primaryArchetype: EngineSchema,
        revision: z.number().int().positive(),
      })
      .strict(),
    shortObjective: z.string().min(1),
  })
  .strict();

/* ==========================================================================
   Authoritative Lesson Schemas (parity with docs/contracts/lesson.schema.json)
   ========================================================================== */

export const SliderControlSchema = z
  .object({
    id: IdSchema,
    label: TextSchema,
    min: z.number(),
    max: z.number(),
    step: z.number().positive(),
    initial: z.number(),
  })
  .strict();

export const MatrixShaperConfigSchema = z
  .object({
    type: z.literal('MATRIX_SHAPER'),
    datasetRef: IdSchema,
    mode: z.enum([
      'reshape',
      'reduce_axis',
      'mask',
      'broadcast',
      'join',
      'groupby',
    ]),
    allowedOperations: IdsSchema,
    showShapes: z.boolean(),
  })
  .strict();

export const ParameterSimulatorConfigSchema = z
  .object({
    type: z.literal('PARAMETER_SIMULATOR'),
    datasetRef: IdSchema,
    simulationId: z.enum([
      'summary_statistics',
      'threshold_cost',
      'sampling',
      'regression',
      'learning_curve',
      'ab_test',
    ]),
    controls: z.array(SliderControlSchema).min(1),
  })
  .strict();

export const PipelineArchitectConfigSchema = z
  .object({
    type: z.literal('PIPELINE_ARCHITECT'),
    scenarioRef: IdSchema,
    paletteNodeTypes: IdsSchema,
    maxNodes: z.number().int().min(2).max(100),
  })
  .strict();

export const CodeRefactorLabConfigSchema = z
  .object({
    type: z.literal('CODE_REFACTOR_LAB'),
    language: z.enum(['python', 'sql', 'shell']),
    mode: z.enum(['structured', 'runtime']),
    starterRef: IdSchema,
    allowedCommandIds: IdsSchema,
  })
  .strict();

export const DecisionScenarioConfigSchema = z
  .object({
    type: z.literal('DECISION_SCENARIO'),
    scenarioRef: IdSchema,
    objectiveMetricIds: IdsSchema,
    allowMultipleSolutions: z.boolean(),
  })
  .strict();

export const GameConfigSchema = z.discriminatedUnion('type', [
  MatrixShaperConfigSchema,
  ParameterSimulatorConfigSchema,
  PipelineArchitectConfigSchema,
  CodeRefactorLabConfigSchema,
  DecisionScenarioConfigSchema,
]);

export const SourceRefSchema = z
  .object({
    section: SourceSectionSchema,
    itemIndex: z.number().int().nonnegative(),
  })
  .strict();

export const ChallengeValidatorSchema = z
  .object({
    id: IdSchema,
    version: z.number().int().min(1),
    fixtureRef: IdSchema,
  })
  .strict();

export const ChallengeSchema = z
  .object({
    id: IdSchema,
    pillar: PillarSchema,
    required: z.boolean(),
    prompt: TextSchema,
    variantSetId: IdSchema,
    validator: ChallengeValidatorSchema,
    hints: z.tuple([TextSchema, TextSchema, TextSchema]),
  })
  .strict();

export const LessonCoverageSchema = z
  .object({
    section: SourceSectionSchema,
    itemIndex: z.number().int().nonnegative(),
    competencyId: IdSchema,
    challengeIds: IdsSchema,
  })
  .strict();

export const LessonPassPolicySchema = z
  .object({
    requiredPillars: z
      .array(PillarSchema)
      .length(4)
      .refine(
        (pillars) => new Set(pillars).size === 4,
        { message: 'requiredPillars must contain exactly 4 unique pillars' }
      ),
  })
  .strict();

export const LessonObjectiveSchema = z
  .object({
    id: IdSchema,
    text: TextSchema,
  })
  .strict();

export const LessonSchema = z
  .object({
    schemaVersion: z.literal(1),
    id: IdSchema,
    topicId: z.number().int().min(1).max(100),
    scope: z.enum(['micro_lab', 'topic']),
    status: ContentStatusSchema,
    revision: z.number().int().min(1),
    title: TextSchema,
    objectives: z.array(LessonObjectiveSchema).min(1),
    sourceRefs: z
      .array(SourceRefSchema)
      .min(1)
      .refine(
        (refs) => new Set(refs.map((r) => `${r.section}:${r.itemIndex}`)).size === refs.length,
        { message: 'sourceRefs items must be unique' }
      ),
    sources: IdsSchema,
    game: GameConfigSchema,
    challenges: z.array(ChallengeSchema).min(4),
    coverage: z.array(LessonCoverageSchema).min(1),
    passPolicy: LessonPassPolicySchema,
  })
  .strict();

export const PublicationRecordSchema = z
  .object({
    lessonId: IdSchema,
    lessonRevision: z.number().int().min(1),
    decision: z.enum(['approved', 'changes_requested']),
    coverageApproved: z.boolean(),
    reviewedBy: z.string().min(1),
    reviewedOn: z.string().min(1),
    evidenceRefs: IdsSchema,
    competencyInventoryRef: IdSchema,
  })
  .strict();

/* ==========================================================================
   Competency & Glossary Schemas
   ========================================================================== */

export const CanonicalCompetencySchema = z
  .object({
    id: IdSchema,
    nameVi: z.string().min(1),
    nameEn: z.string().min(1),
    definitionVi: z.string().min(1),
    notation: z.string().optional(),
    conventionNotes: z.string().optional(),
    firstTeachingTopicId: z.number().int().min(1).max(100),
    deepeningTopicIds: z.array(z.number().int().min(1).max(100)),
    prerequisiteCompetencyIds: z.array(IdSchema),
  })
  .strict();

export const CompetencyRegistrySchema = z
  .object({
    schemaVersion: z.literal(1),
    competencies: z
      .array(CanonicalCompetencySchema)
      .refine(
        (items) => new Set(items.map((i) => i.id)).size === items.length,
        { message: 'Competency IDs must be unique' }
      ),
  })
  .strict();

export const GlossaryEntrySchema = z
  .object({
    id: IdSchema,
    termVi: z.string().min(1),
    termEn: z.string().min(1),
    definitionVi: z.string().min(1),
    contextTopicIds: z.array(z.number().int().min(1).max(100)),
  })
  .strict();

export const GlossaryRegistrySchema = z
  .object({
    schemaVersion: z.literal(1),
    entries: z
      .array(GlossaryEntrySchema)
      .refine(
        (items) => new Set(items.map((i) => i.id)).size === items.length,
        { message: 'Glossary entry IDs must be unique' }
      ),
  })
  .strict();
