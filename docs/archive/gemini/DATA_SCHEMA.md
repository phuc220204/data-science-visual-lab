# DATA_SCHEMA.md — Curriculum & Game Data Contract

All 100 topics from the source document must be parsed into `src/data/curriculum.json` strictly following these TypeScript interfaces.

```typescript
export type PriorityTier = 'Bắt buộc' | 'Nên biết' | 'Nâng cao';

export type BlockId =
  | 'KHOI_I'    // 01-11: Nền tảng dữ liệu và thống kê
  | 'KHOI_II'   // 12-29: Feature Engineering và Machine Learning
  | 'KHOI_III'  // 30-42: Engineering và MLOps cơ bản
  | 'KHOI_IV'   // 43-58: Toán, Thống kê và Risk nâng cao
  | 'KHOI_V'    // 59-67: Business và Specialized Data Science
  | 'KHOI_VI'   // 68-78: Data Engineering và Software Practice
  | 'KHOI_VII'  // 79-83: Model Diagnostics nâng cao
  | 'KHOI_VIII' // 84-90: LLM, Embeddings và RAG
  | 'KHOI_IX';  // 91-100: Communication, Experiment và System Design

export type GameArchetype =
  | 'MATRIX_SHAPER'        // Visual array/dataframe grid manipulation
  | 'PARAMETER_SIMULATOR'  // Interactive charts, sliders, distributions
  | 'PIPELINE_ARCHITECT'   // Node-based drag-and-drop workflow builder
  | 'CODE_REFACTOR_LAB'    // Interactive code modularization & terminal simulator
  | 'DECISION_SCENARIO';   // Business metrics, experiment design & tradeoff simulator

export interface PitfallChallenge {
  id: string;
  description: string;        // Từ mục "Lỗi thường gặp / điểm cần cảnh giác"
  badCodeOrScenario: string;  // Đoạn code lỗi hoặc thiết kế sai
  bugLineOrNodeId?: number | string;
  explanation: string;        // Tại sao lại nguy hiểm trong thực tế
  fixedCodeOrSolution: string;// Cách sửa chuẩn
}

export interface PracticeTask {
  id: string;
  prompt: string;             // Từ mục "Thực hành tối thiểu"
  starterCode: string;
  expectedBehavior: string;
  validationHints: string[];
}

export interface TopicItem {
  id: number;                 // 1 -> 100
  code: string;               // "01" -> "100"
  title: string;              // VD: "Python thực chiến", "NumPy"
  blockId: BlockId;
  priority: PriorityTier;     // "Bắt buộc" | "Nên biết" | "Nâng cao"

  // 6 phần cốt lõi từ tài liệu gốc:
  objective: string;          // 1. Mục tiêu
  coreConcepts: string[];     // 2. Kiến thức phải học
  commandsAndTools: {         // 3. Lệnh / hàm / công cụ cần biết
    category?: string;
    items: string[];
  }[];
  minimumPractices: PracticeTask[]; // 4. Thực hành tối thiểu
  commonPitfalls: PitfallChallenge[]; // 5. Lỗi thường gặp / điểm cần cảnh giác
  doneCriteria: {             // 6. Tiêu chí DONE
    summary: string;
    verificationChecklist: [string, string, string, string]; // 4 trụ cột kiểm tra
  };

  // Cấu hình Visual Game cho chủ đề này:
  visualGame: {
    primaryArchetype: GameArchetype;
    title: string;
    instructions: string;
    configPayload: Record<string, unknown>; // Tham số riêng cho từng engine
  };
}