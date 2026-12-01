# Data contract — source, catalog, lesson và evidence

Contract v1. Mọi trường dưới đây là thiết kế runtime cần được triển khai, không hàm ý các file `src/` đã tồn tại. Ví dụ JSON đi kèm là draft. `raw_docs/curriculum.source.json` đã được trích xuất thực tế bằng script Python.

## 1. Ba lớp dữ liệu

1. **Source:** nguyên văn sáu phần, ID/title/priority/block và anchor Word; không chứa lời giải do agent suy diễn.
2. **Catalog + authored lesson:** trạng thái nội dung, engine, dependency, objective tương tác, challenge và coverage được biên soạn. Runtime catalog ở `src/data/curriculum.json` kết hợp source với metadata authored, không sửa nội dung gốc.
3. **Learner evidence:** submission/result/version/assistance; mastery suy ra từ bằng chứng. Không lưu một boolean DONE độc lập rồi tin nó.

## 2. Source và runtime catalog

```typescript
type PriorityTier = 'Bắt buộc' | 'Nên biết' | 'Nâng cao';
type BlockId = 'KHOI_I' | 'KHOI_II' | 'KHOI_III' | 'KHOI_IV' |
  'KHOI_V' | 'KHOI_VI' | 'KHOI_VII' | 'KHOI_VIII' | 'KHOI_IX';
type SourceSection = 'objective' | 'coreConcepts' | 'commandsAndTools' |
  'minimumPractices' | 'commonPitfalls' | 'doneCriteria';
type ContentStatus = 'planned' | 'draft' | 'review' | 'published';
type Pillar = 'essence' | 'tooling' | 'pitfall' | 'practice';
type Engine = 'MATRIX_SHAPER' | 'PARAMETER_SIMULATOR' |
  'PIPELINE_ARCHITECT' | 'CODE_REFACTOR_LAB' | 'DECISION_SCENARIO';

interface SourceTopic {
  id: number;                     // integer 1..100
  code: string;                   // 01..99, 100
  title: string;
  blockId: BlockId;
  priority: PriorityTier;
  sourceAnchor: { paragraph: number }; // 1-based XML paragraph, including tables
  sections: Record<SourceSection, string[]>;
}
interface SourceCurriculum {
  schemaVersion: 1;
  sourceFile: string;
  sourceSha256: string;
  extractedOn: string;             // YYYY-MM-DD
  blocks: { id: BlockId; title: string }[];
  topics: SourceTopic[];
}
interface TopicRecord extends SourceTopic {
  content: {
    status: ContentStatus;
    lessonRef: string | null;
    primaryArchetype: Engine;
    revision: number;
  };
  prerequisites: { topicId: number; kind: 'required' | 'recommended';
    reason: string; reviewed: boolean }[];
}
interface Curriculum {
  schemaVersion: 2;
  curriculumVersion: string;
  sourceSha256: string;
  blocks: { id: BlockId; title: string }[];
  topics: TopicRecord[];
}
```

Source array giữ thứ tự nguyên bản. `itemIndex` 0-based tham chiếu từng dòng trong section; `sourceAnchor.paragraph` 1-based theo XML toàn file. Khi source hash đổi, re-audit mọi anchor; không dùng paragraph như ID bền qua biên tập Word.

Catalog validator kiểm tra đúng 100 ID liên tục, đúng block ranges và priority nguồn, code khớp ID, đủ sáu phần non-empty, dependency không tự trỏ/ID lạ/cycle. `required` phải `reviewed=true`. Published phải có `lessonRef`, lesson published scope topic, đủ coverage và engine hỗ trợ. Planned mặc định `lessonRef=null`, vẫn có metadata để hiển thị.

## 3. Lesson và game discriminated union

```typescript
interface SliderControl {
  id: string; label: string; min: number; max: number; step: number; initial: number;
}
type GameConfig =
  | { type: 'MATRIX_SHAPER'; datasetRef: string;
      mode: 'reshape' | 'reduce_axis' | 'mask' | 'broadcast' | 'join' | 'groupby';
      allowedOperations: string[]; showShapes: boolean }
  | { type: 'PARAMETER_SIMULATOR'; datasetRef: string;
      simulationId: 'summary_statistics' | 'threshold_cost' | 'sampling' |
        'regression' | 'learning_curve' | 'ab_test';
      controls: SliderControl[] }
  | { type: 'PIPELINE_ARCHITECT'; scenarioRef: string;
      paletteNodeTypes: string[]; maxNodes: number }
  | { type: 'CODE_REFACTOR_LAB'; language: 'python' | 'sql' | 'shell';
      mode: 'structured' | 'runtime'; starterRef: string; allowedCommandIds: string[] }
  | { type: 'DECISION_SCENARIO'; scenarioRef: string;
      objectiveMetricIds: string[]; allowMultipleSolutions: boolean };

interface SourceRef { section: SourceSection; itemIndex: number }
interface Challenge {
  id: string;
  pillar: Pillar;
  required: boolean;
  prompt: string;
  variantSetId: string;
  validator: { id: string; version: number; fixtureRef: string };
  hints: [string, string, string];
}
interface Lesson {
  schemaVersion: 1;
  id: string;
  topicId: number;
  scope: 'micro_lab' | 'topic';
  status: ContentStatus;
  revision: number;               // positive integer, assessment revision
  title: string;
  objectives: { id: string; text: string }[];
  sourceRefs: SourceRef[];
  sources: string[];              // source registry IDs
  game: GameConfig;
  challenges: Challenge[];
  coverage: (SourceRef & { competencyId: string; challengeIds: string[] })[];
  passPolicy: { requiredPillars: Pillar[] };
}
```

JSON Schema tương ứng: [lesson.schema.json](contracts/lesson.schema.json). Schema kiểm tra cấu trúc; **semantic validation vẫn bắt buộc**: registry ID tồn tại, allowed operation đúng mode, dataset đúng kind, controls hợp lệ, variant đủ, coverage không gắn challenge lạ, mọi pillar có challenge required. Revision `1` không có nghĩa đã review.

Không dùng `Record<string, unknown>` cho config game rồi cast trong renderer. Các `allowedOperations`, node/metric/command IDs được kiểm tra với registry theo engine. Thêm mode cần mở rộng type, schema, validator và engine có kiểm thử trước khi publish nội dung dùng mode đó.

Publication review là record tách biệt do harness quản lý, không để learner hoặc component sửa:

```typescript
interface PublicationRecord {
  lessonId: string;
  lessonRevision: number;
  decision: 'approved' | 'changes_requested';
  coverageApproved: boolean;
  reviewedBy: string;
  reviewedOn: string;
  evidenceRefs: string[];
  competencyInventoryRef: string;
}
```

Build chỉ cho `TopicRecord.content.status=published` khi record approved khớp lesson/revision, coverageApproved và evidence tồn tại. Competency inventory tách mọi mệnh đề cần kiểm khỏi source lines; reviewer đối chiếu inventory với source. Draft example chưa có record approved nên không thể publish chỉ bằng sửa một flag.

## 4. Dataset và rubric

Metadata biên tập canonical triển khai cùng content registry: `CanonicalCompetency` có `id`, `nameVi`, `nameEn`, `definitionVi`, `notation`, `conventionNotes`, `firstTeachingTopicId`, `deepeningTopicIds`, `prerequisiteCompetencyIds`. `Lesson.objectives[].id` tham chiếu registry này trong runtime content; source refs vẫn giữ để audit. Ví dụ draft hiện chỉ khai báo local objective IDs và sẽ được chuẩn hóa khi DATA-01 implement registry. Registry giảm định nghĩa lặp, không tự cấp mastery cho topic khác.

Dataset registry hỗ trợ envelope có `id`, `revision`, `kind`, `license/sourceIds`, `sha256`, `path`, `sizeBytes` và schema cụ thể:

| kind | Payload bắt buộc | Semantic validation |
|---|---|---|
| `numeric_series` | `values: number[]`, nhãn, đơn vị, grain | Dãy hữu hạn có giới hạn, kiểm checksum và số byte của mảng JSON UTF-8 |
| `matrix` | `values: number[][]`, `rowLabels`, `columnLabels` | Rectangular, finite, shape khớp labels; missing dùng null theo mode riêng |
| `tables` | Danh sách table, column schema, rows, primary key/grain | Khóa/reference tồn tại; duplicate intentional có annotation |
| `scores` | `[{id, score, label}]`, optional segment | Score trong [0,1], label 0/1, ID duy nhất |
| `scenario` | Assumptions, node/choice definitions, budgets, metric definitions | ID referenced tồn tại, cost/SLO có đơn vị |

Source topic NumPy có NaN nhưng JSON không hỗ trợ NaN; dùng `null` với missing policy rõ, không serialized `NaN`/Infinity. Fixture evaluator tách khỏi learner prompt để tránh reveal vô tình, nhưng cả hai vẫn có thể xem trong self-study client. Không gọi đó là hidden test bảo mật.

Validator registry mỗi entry khai báo input schema, fixture schema, output schema, tính toán thuần và version. Fixture gồm criterion IDs, expected invariants, threshold, tolerances, critical flags, feedback message IDs. Không đưa executable JavaScript/Python tùy ý trong JSON.

Ví dụ `matrix.axis_mean` v1 nhận `{axis:0|1, operation:'mean', output:number[]}`; fixture gồm rectangular matrix và `expectedAxis`. Evaluator tính output độc lập, so độ dài và từng phần tử bằng `abs(actual-expected) <= atol + rtol*abs(expected)` với `atol=1e-8`, `rtol=1e-6`, chặn nonfinite. Không chấm từ output string hay chỉ `axis===0`.

## 5. Submission và result

```typescript
interface EvaluationRequest {
  attemptId: string;
  lessonId: string;
  lessonRevision: number;
  challengeId: string;
  variantId: string;
  validatorId: string;
  validatorVersion: number;
  submittedAt: string;             // ISO timestamp, local self-study clock
  solutionRevealed: boolean;
  answer: unknown;                // parse immediately with validator's input schema
}
type EvaluationResult =
  | { status: 'passed' | 'failed'; attemptId: string; challengeId: string;
      criteria: { id: string; passed: boolean; critical: boolean;
        earned: number; possible: number; feedback: string }[];
      score: number; maxScore: number; validatorVersion: number }
  | { status: 'error'; attemptId: string;
      code: 'INVALID_INPUT' | 'UNSUPPORTED' | 'TIMEOUT' | 'STALE' | 'INTERNAL';
      message: string };
interface PassEvidence {
  id: string;
  attemptId: string;
  lessonId: string;
  lessonRevision: number;
  challengeId: string;
  variantId: string;
  validatorId: string;
  validatorVersion: number;
  result: Extract<EvaluationResult, { status: 'passed' | 'failed' }>;
  request: EvaluationRequest;      // enough for deterministic revalidation on import
  provenance: 'local' | 'imported_unverified' | 'imported_revalidated';
}
```

`answer: unknown` là ranh giới input không tin cậy duy nhất; parse trước dùng. Request validator IDs phải khớp challenge registry, không để client chọn validator dễ hơn. Result từ worker còn phải kiểm tra ID/revision; domain controller tạo evidence, component không tự đúc evidence từ event UI. Chỉ result passed và chưa reveal mới đủ điều kiện.

## 6. Progress envelope

```typescript
interface ProgressEnvelope {
  schemaVersion: 2;
  curriculumVersion: string;
  sourceSha256: string;
  exportedAt: string | null;
  revision: number;                // local optimistic concurrency
  evidence: PassEvidence[];
  drafts: { lessonId: string; lessonRevision: number; challengeId: string;
    variantId: string; answer: unknown; updatedAt: string }[];
  reveals: { lessonId: string; lessonRevision: number; challengeId: string;
    variantId: string; revealedAt: string }[];
  review: { topicId: number; lessonRevision: number; dueAt: string;
    intervalDays: 1 | 3 | 7 | 14; lastReviewedAt: string }[];
  mistakes: { lessonId: string; lessonRevision: number; challengeId: string;
    variantId: string; attemptId: string; occurredAt: string; criteria: string[]; preview: boolean }[];
  preferences: { priority: PriorityTier[]; reducedMotion: boolean };
}
```

M3 đọc được schemaVersion 1 và chuyển sang v2 khi lưu. V2 bổ sung lịch ôn theo revision và lỗi theo tiêu chí. `reveals` giữ dấu mở lời giải qua reload và import; phiên bản không hỗ trợ giữ tệp gốc để khôi phục. Persisted data parse from `unknown`; arrays capped, IDs validated, strings/bytes bounded. Không tin `isDone`, `score`, `exportedAt` hoặc `provenance` do file import tự khai. Hash giúp nhận diện fixture/source thay đổi, không chống giả mạo. Review và UI filter không cấp bằng chứng mastery.

## 7. Contract ownership và thay đổi

Thay field/enum/schema: cập nhật type + Zod + JSON Schema + fixture + migration + docs trong cùng ticket. Content text correction không làm mất mastery nếu rubric không đổi; đổi năng lực/rubric/fixture semantics tăng lesson/validator revision và có compatibility decision rõ. Chạy `validate-content` để kiểm cấu trúc lẫn references/coverage; typecheck không kiểm chứng JSON hoặc tính đúng đáp án.
