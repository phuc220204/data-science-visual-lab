# AGENTS.md — Agent Harness for DS-100 Visual Learning Lab

## 1. Project Identity & Core Philosophy
You are building **DS-100 Visual Lab**, an interactive, game-based learning platform that transforms a 100-topic Data Science curriculum (organized into 9 Blocks) into visual simulations, interactive sandboxes, and debugging mini-games.

### Core Pedagogical Rules (Strict Enforcement)
1. **No Wall-of-Text Passive Reading:** Never render a topic as a plain static article. Every concept MUST be paired with an interactive visual widget, node flow, array grid, or live parameter slider.
2. **Strict "DONE" Gate (4-Pillar Verification):** A user CANNOT manually toggle a topic to `DONE` with a single click. The `DONE` status only unlocks when the user passes 4 mini-challenges derived from each topic's 6 sections:
   - **Pillar 1 (Essence):** Visual Concept Simulator / Interactive Quiz.
   - **Pillar 2 (Tooling):** Command & Function Builder (matching the right syntax/API to the right context without rote memorization).
   - **Pillar 3 (Pitfall Hunter):** Identifying the bug/anti-pattern from "Lỗi thường gặp".
   - **Pillar 4 (Minimum Practice):** Completing the hands-on mini-task ("Thực hành tối thiểu").
3. **Priority-Driven Progression:** Support filtering and pathfinding by the 3 priority tiers: `Bắt buộc` (Fresher/Junior Core), `Nên biết` (Practical Expansion), and `Nâng cao` (Deep/Domain Specific).

## 2. Tech Stack & Libraries
- **Framework:** Next.js (App Router), React 19, TypeScript (Strict mode).
- **Styling & Motion:** Tailwind CSS + Framer Motion (for smooth array reshaping, node connections, and state transitions) + Shadcn UI + Lucide Icons.
- **Visualizations & Canvas:**
  - `@xyflow/react` (React Flow) for ML Pipelines, ETL/ELT, and RAG architecture games.
  - `recharts` or `d3` / HTML5 Canvas for interactive distributions, A/B testing, regression boundaries, and learning curves.
- **Code Execution / Sandbox:** Monaco Editor (`@monaco-editor/react`) + Pyodide (WebAssembly Python runtime for running real Python/NumPy/Pandas snippets in-browser) or deterministic AST/output validators.
- **State & Persistence:** Zustand with `localStorage` persistence (and optional Supabase sync) to track mastery across all 100 topics.

## 3. Agent Execution Protocol (How You Work)
- **Step-by-Step Verification:** After creating or modifying any component, run `npm run typecheck` and `npm run lint` before proceeding to the next task.
- **Data-Driven Components:** Never hardcode curriculum text inside UI components. Always read from `src/data/curriculum.json` conforming to `docs/DATA_SCHEMA.md`.
- **Visual Polish:** Use a modern Dark-First "Data Cyberpunk / Interactive Lab" aesthetic (slate-950 backgrounds, emerald-400 for `DONE`, amber-400 for `Bắt buộc`, cyan-400 for interactive sliders, rose-500 for Pitfall/Data Leakage alerts).