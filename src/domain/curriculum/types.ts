import { z } from 'zod';
import {
  PriorityTierSchema,
  BlockIdSchema,
  SourceSectionSchema,
  ContentStatusSchema,
  PillarSchema,
  EngineSchema,
  SourceAnchorSchema,
  SourceSectionsSchema,
  SourceTopicSchema,
  SourceBlockSchema,
  SourceCurriculumSchema,
  CurriculumPlanTopicSchema,
  CurriculumPlanSchema,
  TopicPrerequisiteSchema,
  TopicContentMetaSchema,
  TopicRecordSchema,
  CurriculumSchema,
  TopicSummarySchema,
  SliderControlSchema,
  MatrixShaperConfigSchema,
  ParameterSimulatorConfigSchema,
  PipelineArchitectConfigSchema,
  CodeRefactorLabConfigSchema,
  DecisionScenarioConfigSchema,
  GameConfigSchema,
  SourceRefSchema,
  ChallengeValidatorSchema,
  ChallengeSchema,
  LessonCoverageSchema,
  LessonPassPolicySchema,
  LessonObjectiveSchema,
  LessonSchema,
  PublicationRecordSchema,
  CanonicalCompetencySchema,
  CompetencyRegistrySchema,
  GlossaryEntrySchema,
  GlossaryRegistrySchema,
} from './schema';

/* ==========================================================================
   Inferred Domain Types (Single Type Authority from Zod Schemas)
   ========================================================================== */

export type PriorityTier = z.infer<typeof PriorityTierSchema>;
export type BlockId = z.infer<typeof BlockIdSchema>;
export type SourceSection = z.infer<typeof SourceSectionSchema>;
export type ContentStatus = z.infer<typeof ContentStatusSchema>;
export type Pillar = z.infer<typeof PillarSchema>;
export type Engine = z.infer<typeof EngineSchema>;

export type SourceAnchor = z.infer<typeof SourceAnchorSchema>;
export type SourceSections = z.infer<typeof SourceSectionsSchema>;
export type SourceTopic = z.infer<typeof SourceTopicSchema>;
export type SourceBlock = z.infer<typeof SourceBlockSchema>;
export type SourceCurriculum = z.infer<typeof SourceCurriculumSchema>;

export type CurriculumPlanTopic = z.infer<typeof CurriculumPlanTopicSchema>;
export type CurriculumPlan = z.infer<typeof CurriculumPlanSchema>;

export type TopicPrerequisite = z.infer<typeof TopicPrerequisiteSchema>;
export type TopicContentMeta = z.infer<typeof TopicContentMetaSchema>;
export type TopicRecord = z.infer<typeof TopicRecordSchema>;
export type Curriculum = z.infer<typeof CurriculumSchema>;
export type TopicSummary = z.infer<typeof TopicSummarySchema>;

export type SliderControl = z.infer<typeof SliderControlSchema>;
export type MatrixShaperConfig = z.infer<typeof MatrixShaperConfigSchema>;
export type ParameterSimulatorConfig = z.infer<typeof ParameterSimulatorConfigSchema>;
export type PipelineArchitectConfig = z.infer<typeof PipelineArchitectConfigSchema>;
export type CodeRefactorLabConfig = z.infer<typeof CodeRefactorLabConfigSchema>;
export type DecisionScenarioConfig = z.infer<typeof DecisionScenarioConfigSchema>;
export type GameConfig = z.infer<typeof GameConfigSchema>;

export type SourceRef = z.infer<typeof SourceRefSchema>;
export type ChallengeValidator = z.infer<typeof ChallengeValidatorSchema>;
export type Challenge = z.infer<typeof ChallengeSchema>;
export type LessonCoverage = z.infer<typeof LessonCoverageSchema>;
export type LessonPassPolicy = z.infer<typeof LessonPassPolicySchema>;
export type LessonObjective = z.infer<typeof LessonObjectiveSchema>;
export type Lesson = z.infer<typeof LessonSchema>;
export type PublicationRecord = z.infer<typeof PublicationRecordSchema>;

export type CanonicalCompetency = z.infer<typeof CanonicalCompetencySchema>;
export type CompetencyRegistry = z.infer<typeof CompetencyRegistrySchema>;
export type GlossaryEntry = z.infer<typeof GlossaryEntrySchema>;
export type GlossaryRegistry = z.infer<typeof GlossaryRegistrySchema>;

/* ==========================================================================
   Learner Access & Mastery Types (Strictly separated from content status)
   ========================================================================== */

export type AccessState = 'locked' | 'unlocked' | 'in_progress';

export interface LearnerTopicMastery {
  topicId: number;
  isDone: boolean;
  verifiedPillars: Pillar[];
  lastPassAt: string | null;
}
