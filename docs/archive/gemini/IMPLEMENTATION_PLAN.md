# IMPLEMENTATION_PLAN.md — Phased Execution Roadmap for Coding Agents

Execute this project in 5 sequential phases. Do NOT jump to the next phase until the current phase builds cleanly (`npm run build`) and passes typechecks.

## Phase 1: Curriculum Parser & Data Seeding
- [ ] Create `src/types/curriculum.ts` implementing the interfaces in `docs/DATA_SCHEMA.md`.
- [ ] Build a Node.js ingestion script (`scripts/parse-curriculum.ts`) that reads the raw curriculum text (`raw_docs/lo_trinh_ds_100.md`) and generates `src/data/curriculum.json` with all 9 Blocks and 100 Topics.
- [ ] Generate rich interactive game configurations (`visualGame`, `commonPitfalls` detective challenges, and `doneCriteria` checklists) for **Block I (Topics 01–11)** first as the Gold Standard reference, and structural placeholders/configs for Topics 12–100.

## Phase 2: App Shell, Zustand Store & 9-Block Skill Tree Map
- [ ] Initialize Next.js App Router with Tailwind CSS, Framer Motion, and Lucide Icons in Dark Lab theme.
- [ ] Build `src/store/useProgressStore.ts` (Zustand + `localStorage`) tracking:
  - Per-topic pillar completion (`conceptPassed`, `syntaxPassed`, `pitfallPassed`, `practicePassed`).
  - Automatic unlock of `isDone` ONLY when all 4 pillars are `true`.
  - Filter states (`All`, `Bắt buộc`, `Nên biết`, `Nâng cao`) and search query.
- [ ] Build the Main Dashboard (`src/app/page.tsx`):
  - Top Mastery HUD (Overall progress bar, Fresher/Junior Readiness Score based on `Bắt buộc` topics, Streak/XP).
  - Interactive 9-Block Skill Tree Map where users can click any of the 100 nodes to enter its Topic Arena.

## Phase 3: The Topic Arena (Split-Screen Interactive Workspace)
- [ ] Create `src/app/topic/[id]/page.tsx` with the Split-Screen layout specified in `docs/PRD.md`.
- [ ] Left Pane: Interactive tabs for **Kiến thức phải học**, **Lệnh/hàm cần biết** (interactive chip explorer), and **Lỗi thường gặp** (Pitfall Radar).
- [ ] Bottom/Header Status Bar: Visual 4-step **"Tiêu chí DONE" Gatekeeper** showing real-time progress toward completing the topic.

## Phase 4: The Visual Mini-Game Engines
- [ ] Build `MatrixShaperEngine.tsx`: Interactive 2D grid visualizer for NumPy shapes, slicing, boolean masking, `axis=0` vs `axis=1`, broadcasting, and Pandas DataFrame operations.
- [ ] Build `ParameterSimulatorEngine.tsx`: Live chart canvas for Probability distributions, A/B testing p-values, Regression/Classification boundaries, Threshold tuning, and Learning Curves.
- [ ] Build `PipelineArchitectEngine.tsx`: Drag-and-drop workflow builder with real-time "Data Leakage" and architectural anti-pattern detection.
- [ ] Build `PitfallDetectiveModal.tsx`: Spot-the-bug interactive challenge powered by each topic's "Lỗi thường gặp" section.

## Phase 5: In-Browser Practice Sandbox & Export/Import Progress
- [ ] Integrate code challenge editor for the "Thực hành tối thiểu" section with instant feedback.
- [ ] Add JSON Progress Export/Import so learners can back up their 100-topic mastery portfolio.