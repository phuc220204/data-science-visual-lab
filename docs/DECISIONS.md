# Quyết định kiến trúc và sản phẩm

Các quyết định này là baseline triển khai, thay đổi cần ghi ngày, lý do, impact và migration nếu có. Không xem ví dụ thư viện trên web là quyết định tự động nâng version.

## ADR-001 — Giữ Next.js, module theo domain

**Chọn:** Next App Router, React 19, TypeScript strict, một repo/app. **Lý do:** phù hợp harness, routing/topic bundles rõ, có đường mở rộng backend nếu cần. **Trade-off:** simulator vẫn là client code, phải quản lý hydration và bundle. React/Vite là lựa chọn hợp lý cho SPA nhưng chưa đủ lý do đổi framework của dự án.

## ADR-002 — Local-first, backend sau

**Chọn:** Zustand + repository persist localStorage, JSON backup. **Lý do:** học cá nhân không cần account/network, giảm scope/chi phí. **Giới hạn:** quota/corruption, xóa browser mất dữ liệu, không đa thiết bị hoặc chống gian lận. Có banner/export/migration; Supabase chỉ khi chọn cloud sync. Không dùng local storage làm bằng chứng chứng chỉ.

## ADR-003 — Builder trước, Python runtime sau

**Chọn:** structured operations và deterministic validation trong MVP. **Lý do:** xây vòng học có chấm trước, tránh tải runtime lớn và giả lập bảo mật. **Trade-off:** chưa chứng minh viết arbitrary Python; UI phải nói rõ. Monaco/Pyodide worker là enhancement, cần timeout/isolation/compatibility spike trước integration.

## ADR-004 — Năm engine, assessment dùng chung

**Chọn:** enum năm engine khớp schema; Tooling/Pitfall dùng chung; DONE Gate là domain selector. **Lý do:** bản trước PRD mô tả một danh sách engine khác schema/plan. **Impact:** không build “Boss Gate engine” riêng hoặc copy game component theo topic.

## ADR-005 — Source, lesson và evidence tách nhau

**Chọn:** source nguyên văn + lesson biên soạn + progress evidence. **Lý do:** parser không thể tự suy đáp án/rubric đúng; nội dung gốc phải audit được. **Impact:** runtime catalog generated từ source + planning metadata; UI không import raw Word/markdown.

## ADR-006 — DONE tự suy ra và versioned

**Chọn:** mọi required challenge của bốn pillar cần valid evidence, full topic coverage review. **Lý do:** bốn boolean tự cập nhật từ UI dễ tạo mastery giả; source DONE thường nhiều mệnh đề. **Trade-off:** cần authoring/review kỹ hơn và migration. Micro-lab completion không là topic DONE.

## ADR-007 — Catalog 100 khác playable 100

**Chọn:** source/catalog đủ 100 từ đầu; bài học release theo M1/M2/M3. **Lý do:** 100 game cấu hình sơ sài không đảm bảo hiểu. **Impact:** content readiness riêng, planned có metadata; denominator done luôn 100/core41, published count riêng. Bắt đầu 07, pilot 02/03/20/51 rồi Block I.

## ADR-008 — Motion và visualization tối thiểu đủ dùng

**Chọn:** giữ Framer Motion theo harness; Recharts, React/SVG grids, React Flow lazy-loaded. Official docs hiện giới thiệu Motion qua [motion.dev](https://motion.dev/docs/react), nhưng không tự thay package trong lúc scaffold. **Impact:** nếu chọn package `motion`/`motion/react`, phải sửa stack/AGENTS nhất quán qua ADR; không cài hai package vô ý. Không thêm D3/3D chỉ vì aesthetic.

## ADR-009 — Không chấm judgment bằng regex/LLM

**Chọn:** closed/structured tasks với declared rubrics; multiple valid solutions khi phù hợp. **Lý do:** một câu trả lời được model khen không chứng minh criterion thật. **Trade-off:** essay/case study rộng có thể cần reviewer; chỉ published khi đường đánh giá thực tồn tại, không human-review checkbox do learner tự bấm.

## ADR-010 — Codex giữ harness, Gemini triển khai sau docs

**Chọn:** bộ tài liệu chính do Codex hoàn thành. Sau review docs, Gemini 3.8 Flash qua Antigravity làm từng task UX/UI/FE/BE; Codex kiểm độc lập. **Lý do:** yêu cầu rõ của người dùng, giữ phân biệt implementer với reviewer. **Impact:** task packet và review record trước chuyển task; chưa dispatch app trong giai đoạn tài liệu.

## ADR-011 — Tổng hợp kiến thức, giảm phân mảnh nguồn

**Chọn:** canonical explanation/glossary, số ít họ dataset, một path/next action chính; nguồn và deep dive tùy chọn. **Lý do:** chủ sản phẩm yêu cầu việc học được tổng hợp, tránh quá nhiều nguồn gây rối. **Impact:** content pipeline có synthesis/editorial review, UX không dùng source list làm nội dung chính; FR-15 và AT-31/32 là gate nghiệm thu.

## Đối chiếu bộ Gemini

| Trước | Baseline mới |
|---|---|
| Không có audit file nguồn trong repo | Word local + hash + 100 source records + 600 sections |
| Tiêu chí DONE trong bảng dễ bị bỏ | Extractor đọc toàn body paragraphs kể cả tables |
| Enum game PRD/schema khác nhau | Năm engine đồng nhất, hai cơ chế assessment dùng chung |
| Config `Record<string, unknown>` | Game discriminated union + schema + registry validation |
| Bốn flags pass không có căn cứ | Result/evidence/variant/version/assistance và current mastery selector |
| Placeholder topic có thể trông như bài thật | planned/draft/review/published, no fake CTA hoặc DONE |
| Bắt đầu tích hợp nhiều thứ trước khi có learning loop | Lát cắt 07, pilot đa engine, Block I rồi mở rộng |
| Backend/Python tùy chọn nhưng scope chưa rõ | Explicit phase gates và interface adapter |
| Thiếu error/accessibility/acceptance | UX states, keyboard alternatives, 32 AT cases, gồm editorial quality |

Archive giữ nguyên bản cũ; không đọc archive như spec cạnh tranh.

## ADR-012 — HTML light theme được duyệt làm chuẩn UI

Ngày14/11/2026, chủ sản phẩm duyệt HTML tại Downloads/index.html và plan chuyển cả Dashboard/Arena. **Chọn:** light theme + Be Vietnam Pro thay dark-first; giữ Next/React19/TS/Tailwind/Framer, trích CSS và dựng React components thay nhúng HTML. Chuẩn chi tiết: [LIGHT_UI_HANDOFF](ux/LIGHT_UI_HANDOFF.md). Các chỉ số demo/pillar giả không phải yêu cầu production. Codex trực tiếp làm UI-02, Antigravity thực hiện các ticket sau. Arena preview có deterministic feedback nhưng không lesson publication/evidence/mastery. UI changes không thay các gate học tập, nguồn hoặc yêu cầu biên tập.
