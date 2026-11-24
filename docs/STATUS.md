# Trạng thái bàn giao

> **24/11/2026:** [Bàn giao dự án](PROJECT_HANDOFF.md) có hướng dẫn chuyển PC và ngữ cảnh PRD hiện hành. Các ghi chú trước về Git và cách điều phối là lịch sử.

Ngày14/11/2026. **UI-02 đã triển khai trực tiếp bởi Codex** theo HTML và plan người dùng duyệt. Từ các task sau, Gemini3.8Flash/Antigravity implement; Codex làm harness, review và kiểm thử.

## App local hiện hành

- [Dashboard](http://localhost:3000): light theme + Be Vietnam Pro, hero/3KPI/sidebar/mobile nav, catalog100/chín khối, filter41/74/100, search không dấu, map/list, accordion và drawer mục tiêu thật. Không có tiến độ hoặc publication giả.
- [Arena07 preview](http://localhost:3000/topics/07/preview): bốn tab, slider/ô nhập8–80, dot plot, bảng, mean/median/sample SD, dự đoán, tooling choice và pitfall feedback/retry. Kết quả ban đầu ẩn; mở kết quả chuyển sang tự kiểm tra. Reset ẩn lại. Không Python execution, evidence, DONE hoặc persistence.
- Server được khởi động lại trong lượt UI-02 vì port3000 không còn listener. Next dev bind127.0.0.1:3000; không deploy hoặc mở network public.
- HTML gốc tại Downloads được copy byte-for-byte sang docs/ux/reference/approved-light.html; SHA256 471c031b6ec55e91237f2f79ccbf2dbee40f206fd6c5be11ed5c55a2ecc17064. CSS được trích, chuyển React và chỉnh accessibility/trạng thái thật. [LIGHT_UI_HANDOFF](ux/LIGHT_UI_HANDOFF.md) là chuẩn hiện hành thay dark-first; ADR-012 và AGENTS đã ghi quyết định.

## Kiểm chứng UI-02

- npm run typecheck PASS; npm run lint PASS; npm test55/55 PASS (51 trước task cache, thêm4 regression sau Antigravity); npm run validate-content PASS; npm run build PASS sau thay đổi cuối.
- HTTP: / và /topics/07/preview200; /topics/7abc/preview, /topics/101/preview và /topics/02/preview404.
- Browser thực: viewport CSS360/390/768/1440; document scrollWidth bằng clientWidth, không overflow toàn trang. Viewport override phải hiệu chỉnh theo zoom đang có (288 requested→360 CSS, 312→390, 614→768, 1152→1440), không lấy kích thước requested làm bằng chứng.
- Đã thao tác filters74/100, search không dấu ra topic07, empty state và reset, list100, objective drawer/Escape/return focus, modal Tab/Shift+Tab trap, tab arrow/Home/End logic, range Home/End và numeric input, thiếu/sai/đúng answer, tooling đúng, pitfall đúng và submit không tăng progress.
- Số học browser: thay80→8 trở lại mean4/median3/sampleSD2.345; End về80 cho mean18.4/median3/sampleSD34.443. Header font computed là Be Vietnam Pro thật.
- [Review UI-02](harness/reviews/UI-02.md), screenshot trong harness/screenshots. Trình duyệt chặn file:// nên chưa có pixel-diff screenshot HTML gốc; đối chiếu bằng source CSS/markup, không tuyên bố pixel-perfect100% hoặc WCAG audit đầy đủ.

## Task Antigravity tiếp theo

Đã dispatch [POST-UI-02](harness/tasks/POST-UI-02.md), chỉ DATA-01 final repository integrity. Conversation1ff7b056-44d8-4685-8043-9fbd96f3cb71, Gemini3.8FlashHigh, log harness/runs/DATA-01-final.jsonl. Scope domain/repository/tests, không UI/source/theme; sửa nested cache mutation và regression. Antigravity đã hoàn thành deep freeze + isolated clones và4 regression; Codex đọc code/test, chạy độc lập typecheck/lint/55tests/content/build và accepted data-foundation corrections. Handover ở harness/handovers/DATA-01-FINAL.md; review cập nhật ở harness/reviews/DATA-01.md. Không có tiến trình agent còn làm ticket này.

Sau data gate: CONTENT-07 → FE-01 assessment → nối Arena production → persistence theo IMPLEMENTATION_PLAN, từng task có packet/review riêng. UI-02 không thay full-topic content coverage và validator evidence.

Document verification cuối: **6/6 nhóm PASS**, 74 local links hợp lệ; source hash/100topic/600sections, JSON Schema và numerical oracles giữ nguyên.

## Tài liệu và nguồn

D0 đã hoàn thành PRD/architecture/schema/editorial/game/assessment/agent harness, map100 và source100/chín khối/600sections/priority41-33-26. UX-01 và FE-00 là các mốc trước; UX dark storyboard hiện là lịch sử. Word nguồn đang ở raw_docs, hash vẫn 9bfd93ee0acaababdabed3d448b56abf032b55858b7a83b627a581d9b6d2074a; script kiểm chứng/extractor hỗ trợ vị trí hiện tại mà không bỏ hash check hoặc thay nội dung.

## Chưa có

Chưa lesson published, full topic07 DONE loop, assessment evidence/version/reveal gate, storage/import/export, backend/account hoặc deploy. Ôn tập/Tiến độ hiển thị Sắp có. Không có chứng nhận job-readiness hoặc pilot learner effectiveness.

## Kiểm tra sau đổi tên folder — 14/11/2026

Workspace hiện tại: `C:/Users/Admin/Desktop/data-science-visual-lab`. Đồng bộ package.json và hai root identity entries của package-lock.json; cập nhật đường dẫn vận hành trong AGENT_PLAYBOOK. Tên hiển thị DS-100 Visual Lab giữ nguyên. Không còn tên folder cũ trong source/config/docs hiện hành ngoài logs lịch sử bị loại khỏi Git.

Bổ sung .gitignore cho .env/.env.* (cho phép .env.example), docs/harness/runs và *.log; CI thêm npm test. Không thay dependency versions, nội dung học hoặc UI. Chưa init Git, tạo remote, commit hay push.

Kiểm chứng tại workspace mới: typecheck PASS, lint PASS, 55/55 unit tests PASS, validate-content PASS, production build PASS, document verifier6/6 PASS với74 local links. Production smoke test trên127.0.0.1:3100: Dashboard200 và đúng nội dung, Arena07preview200 và đúng nội dung, invalid7abc404. Server kiểm tra đã được dừng sau kiểm chứng, port3100 không được giữ làm preview lâu dài.
