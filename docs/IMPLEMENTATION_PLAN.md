# Kế hoạch thực thi và điều phối

> **24/11/2026:** Chủ sản phẩm giao Codex trực tiếp triển khai trọn M1. Quy trình phê duyệt độc lập để xuất bản bài vẫn áp dụng. Xem [STATUS](STATUS.md) cho tiến độ và kết quả chạy kiểm thử hiện hành.

## 1. Phân vai

**Codex/harness:** giữ spec, chọn ticket, viết task packet, review diff và chạy kiểm chứng độc lập; quyết định accepted/changes_requested/blocked bằng evidence. **Gemini 3.8 Flash trong Antigravity:** thiết kế hoặc implement đúng ticket được giao, tự kiểm trước và bàn giao. Implementer không tự nghiệm thu công việc của mình.

Tài liệu chính được hoàn thành trước khi dispatch. Thực thi lần lượt các ticket có dependency; không giao “build toàn bộ app” một lần. UX/UI, FE, content và BE là workstream với trách nhiệm rõ, không đồng nghĩa phải chạy nhiều agent song song. Chỉ một bên sửa cùng module ở một thời điểm.

## 2. Quy tắc qua cổng

Mỗi ticket có scope, allowed paths, inputs, output, acceptance và check commands. Chưa đạt check bắt buộc thì giữ changes_requested. Sau tạo/sửa component: `npm run typecheck` và `npm run lint` trước task tiếp theo. Phase boundary thêm `npm run build` và E2E liên quan. Docs-only trước scaffold dùng `scripts/verify_docs.py`; chưa có app thì không ghi npm checks đã pass.

## 3. D0 — bộ tài liệu chính (hiện tại)

Đầu ra: PRD, kiến trúc, schema, pedagogy, UX/game, source pipeline, assessment, curriculum map, tests, playbook và source extraction. Kiểm bằng `python -X utf8 scripts/verify_docs.py`, kiểm anchor/hash/100 ID/600 phần, JSON examples và link local. App vẫn chưa triển khai. Bản Gemini giữ trong archive.

## 4. M0 — UX và nền tảng

| Ticket / vai trò | Dependency | Scope và đầu ra | Điều kiện đạt |
|---|---|---|---|
| UX-01 / UX/UI | D0 accepted | Flow, IA, dashboard + Arena + error states, wireframe 360/768/1440, tokens/component-state matrix; lưu `docs/ux/` | Map FR-01..15, keyboard alternatives, planned/done khác nhau; harness review thiết kế trước FE |
| FE-00 / FE | UX-01 | Scaffold Next/React19/TS strict/Tailwind/shadcn; npm scripts thật, lockfile, shell tối thiểu, CI | typecheck, lint, build đều pass; trang chạy, không có progress/dataset giả |
| DATA-01 / FE-domain | FE-00 | Zod/type/registry, generated runtime catalog từ source, content validator; default all planned | 100 ID, 9 khối, 41/33/26; detect invalid refs/cycle/empty pillar; test negatives |
| BE-00 / architecture review | D0 | Ghi rõ backend chưa cần, boundary repositories/evaluator và threat limits; không dựng server mới | Xác nhận FE không lệ thuộc cloud/API key, không learner code server |

BE-00 là review boundary, không lý do trì hoãn FE hoặc cài Supabase. Khi UX-01 được giao, không cài package hoặc viết app code trong cùng ticket.

## 5. M1 — vòng học hoàn chỉnh topic 07

| Ticket | Dependency | Scope / allowed module chính | Điều kiện đạt và check bổ sung |
|---|---|---|---|
| CONTENT-07 | DATA-01 | Lesson 07 đầy đủ source coverage, fixtures, hai variant/challenge, transfer, sources; `src/data/` | Content validation; reference numeric results; review độc lập; có thể giữ review trong dev |
| FE-01 | DATA-01 | Domain evaluator, criterion results, evidence validity, mastery selectors | Unit pass: 3/4 không DONE, empty pillar không pass, stale/reveal/replay không cấp credit |
| FE-02 | CONTENT-07, FE-01 | Summary statistics simulator/reducer, controls và output table/chart | Mean/median/variance/ddof/quantile đúng; wrong input; keyboard; targeted tests |
| FE-03 | UX-01, DATA-01 | Dashboard/map/list/search/priority filter, topic metadata | Core filter=41; planned CTA đúng; URL invalid handled; no Python/Flow initial load |
| FE-04 | FE-02, FE-03 | Arena + tooling + pitfall + practice + pillar rail | Không hardcode topic; full learn→submit→feedback loop; fails không tăng progress |
| FE-05 | FE-01, FE-04 | Progress adapter/store/hydration/drafts | Reload đúng; corrupted/quota/multi-tab conflict có states; targeted storage tests |
| FE-06 | FE-05 | Export/import preview, atomic validate/re-evaluate/merge | Invalid/canceled giữ bản cũ; forged boolean không DONE; ≤1MB và versions handled |
| QA-M1 / harness | Tất cả M1 | Chạy acceptance flow thật, review source coverage và accessibility | typecheck/lint/content/tests/build/E2E; screenshot ba viewport; không claim published nếu thiếu reviewer |

CONTENT-07 không publish chỉ vì code engine đã chạy. Nếu chưa đủ review, dev có thể chạy draft ở preview nhưng dashboard người học không báo published/DONE. Chốt pilot nội bộ trước khi mở cho người học.

## 6. M2 — pilot nhiều họ tương tác

| Ticket | Dependency | Đầu ra | Acceptance trọng yếu |
|---|---|---|---|
| FE-07 | QA-M1 | Matrix engine và fixtures 02/03 | Shape, axis, broadcast, merge cardinality đúng; keyboard tương đương |
| FE-08 | QA-M1 | Pipeline editor + domain lineage validator | Không chấm tọa độ; fit scope/partition đúng; cycle/ports sai bị chặn |
| CONTENT-02 | FE-07 | Toàn NumPy coverage, không chỉ axis demo | Mask/broadcast/linalg và source practice đều có evidence |
| CONTENT-03 | FE-07 | Pandas lesson, sales joins/groupby và source tools | Row count/cardinality/missing semantics đúng |
| CONTENT-20 | FE-08 | Leakage lesson đủ bốn loại bẫy và feature audit | Temporal/entity/SMOTE/CV contamination được test |
| CONTENT-51 | FE-02 | Threshold validation-set lab, cost tradeoff, transfer | Counts đúng, denominator-zero rõ, không tune test set |
| QA-M2 / harness | Các ticket M2 | Review pilot 5 topic: 07/02/03/20/51 | FR-01..15 pass, coverage/editorial reviewed, error/performance evidence |

Từng content ticket tự kiểm và cần được duyệt độc lập trước publication theo revision.

Ngày 25/11/2026, chủ sản phẩm giao Codex triển khai trọn pilot dựa trên kết quả kỹ thuật M1. Cả năm bài chờ Claude Max duyệt. [QA-M2](harness/reviews/QA-M2.md).

## 7. M3 — MVP Block I

Ngày 26/11/2026, chủ sản phẩm chọn thực hành Python và SQL thật trong bản chờ duyệt, Codex trực tiếp triển khai. RUNTIME-01 chuyển lên đầu M3. Thực hành 02/03 tăng revision theo yêu cầu chạy mã. [QA-M3](harness/reviews/QA-M3.md).

Thêm CODE_REFACTOR_LAB và DECISION_SCENARIO khi lesson 01/04/05/06/08/09/10/11 cần; hoàn thiện topic theo DATA_SCHEMA/GAME_SPECS. Không code engine tổng quát mọi ngôn ngữ. Thêm review queue, search không dấu, continue và error notebook theo P1. Kiểm đủ 01–11 + 20/51 trước gọi MVP Block I.

**Dependency runtime có điều kiện:** task nguồn yêu cầu viết/chạy script hoặc artifact thật mà structured builder chưa kiểm chứng được thì không publish toàn topic bằng bản mô phỏng. Kéo RUNTIME-01 lên sau M2/trước publication của topic cần nó, hoặc thiết kế đường nhận artifact có independent review thật. Giữ micro-lab/review nếu chưa có đường kiểm tra. Mốc MVP Block I phụ thuộc đủ coverage/evidence, không ép lịch M3 để hạ chuẩn DONE.

Bài A/B source 11 là **Nên biết**; không tự chuyển Bắt buộc vì nằm Block I. Review treatment randomization/unit, peeking/stopping rule, CI/lift và practical impact. Core progression không đồng nghĩa chỉ Block I.

## 8. M4 — mở rộng và BE thật

Phạm vi đợt hiện tại là đủ 100 bài review và thực hành chạy thật trong trình duyệt hoặc gói local. Đã có 100 Arena chờ duyệt, đủ cả ba mức ưu tiên. Kiểm thử toàn catalog và duyệt nội dung dùng hồ sơ 100 bài. Các ticket BE dưới đây chỉ được mở khi có quyết định dùng đa thiết bị hoặc đánh giá từ xa. [Hồ sơ duyệt 100 bài](harness/reviews/REVIEW-100.md).

- CONTENT-CORE: hoàn thiện các topic còn lại thuộc 41 core, theo dependency/coverage.
- RUNTIME-01: spike Monaco/Pyodide worker, compatibility, CSP/isolation, timeout/cancel, reference tests; chỉ integrate sau spike có evidence.
- BE-01: khi người dùng chọn multi-device, thiết kế Supabase schema/RLS/merge/deletion; migration và threat model reviewed trước implement.
- BE-02: sync adapter với offline pending/conflict, E2E hai user/two device; không thay self-study bằng certified claims.
- BE-03 chỉ khi cần assessment đáng tin từ xa: server evaluation, quota/isolation và auth riêng; không server chạy arbitrary Python trực tiếp.

## 9. Task packet và review record

Mỗi task lưu `docs/harness/tasks/<ID>.md`: goal, prerequisites, allowed paths, forbidden scope, FR/AT IDs, outputs, checks, stop conditions. Implementer bàn giao changed files + actual checks + limitations + unresolved decisions. Harness lưu `docs/harness/reviews/<ID>.md`: findings theo severity, commands/result, visual observations, decision và next task. Không dựa vào exit 0 của agent để coi task pass.

Mọi content/UX ticket đọc EDITORIAL_GUIDE và kiểm AT-31/32: nhiều nguồn nội bộ phải được biên tập thành một trải nghiệm thống nhất. Không nghiệm thu bài học chỉ vì đầy đủ link hoặc dài hơn.

Nếu hai lượt sửa không khắc phục cùng một lỗi, harness phân tích nguyên nhân/contract và viết task repair nhỏ hơn; không vòng lặp prompt chung “làm tốt hơn”. Dependency thiếu, model quota/auth lỗi hoặc network blocked phải ghi blocker cụ thể, không lén chuyển model/framework.

## Điều chỉnh đã duyệt — UI-02

Chủ sản phẩm đã duyệt HTML light theme + Be Vietnam Pro và yêu cầu Codex trực tiếp chuyển hai màn hình trước. UI-02 bao gồm Dashboard FE-03 ở mức catalog/filter/search/map/list và Arena07 preview có slider/chart/feedback, không thay FE-01/CONTENT-07/FE-04 production. Theo [LIGHT_UI_HANDOFF](ux/LIGHT_UI_HANDOFF.md), thay dark-first và các số liệu storyboard bằng trạng thái thật. Sau UI-02, Antigravity nhận [POST-UI-02](harness/tasks/POST-UI-02.md): hoàn tất repository integrity trước CONTENT-07 → assessment → persistence. Codex trở lại vai trò harness/reviewer/tester; không giao Antigravity tự nghiệm thu hoặc đổi thiết kế.
