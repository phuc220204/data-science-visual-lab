# Agent Playbook — Codex điều phối, Gemini thực hiện

## 1. Quy ước điều phối

Theo yêu cầu người dùng: **Codex hoàn thành tài liệu chính trước**; sau đó Gemini 3.8 Flash trong Antigravity nhận từng task UX/UI, FE hoặc BE. Codex giữ vai trò harness, kiểm thử lại và nghiệm thu. Chưa có task app nào được dispatch trong giai đoạn soạn tài liệu.

Không dùng một prompt “đọc hết rồi build toàn app”. Mỗi lượt đọc AGENTS, STATUS, ticket và đúng tài liệu liên quan. Không tự nhận ticket kế tiếp khi ticket hiện tại chưa được harness accepted. Người dùng không phải chuyển lời giữa hai agent nếu CLI hiện có thể chạy được.

## 2. Antigravity CLI đã xác minh

Ngày 14/11/2026: máy có `C:\Users\Admin\AppData\Local\agy\bin\agy.exe`, version **1.5.9**. `agy models` đã trả về `gemini-3.8-flash-high`, `gemini-3.8-flash-medium`, `gemini-3.8-flash-low`. Chọn model theo task; mặc định High cho thiết kế/contract phức tạp, không tự chuyển nhà cung cấp. PATH hiện chưa nhận `agy`, dùng absolute path.

[CLI reference](https://antigravity.google/docs/cli/reference/) và [headless mode](https://antigravity.google/docs/cli/headless/) là nguồn lệnh. Phiên cài thực tế có `--settings` session-only, nên kiểm `--help` trước dùng thay vì suy ra tất cả flag từ ví dụ.

Ví dụ **khi bắt đầu điều phối sau khi docs accepted**, lệnh đọc task đã lưu:

```powershell
Set-Location -LiteralPath 'C:\Users\Admin\Desktop\data-science-visual-lab'
& 'C:\Users\Admin\AppData\Local\agy\bin\agy.exe' `
  --model gemini-3.8-flash-high `
  --mode accept-edits `
  --output-format json `
  --print-timeout 15m `
  -p 'Read AGENTS.md, docs/STATUS.md and docs/harness/tasks/UX-01.md. Execute only UX-01, write deliverables to the allowed paths, and stop for harness review.'
```

Đây là ví dụ vận hành, **chưa phải bằng chứng đã chạy task**. `accept-edits` chỉ xử lý phần edits; lệnh shell vẫn theo permissions. Không dùng `--dangerously-skip-permissions` để khỏi phải phân loại quyền. Khi cần chạy command, dùng permissions allow hẹp theo task và chế độ sandbox hỗ trợ thực tế; không thay settings toàn máy một cách âm thầm.

Lần kiểm trong Codex sandbox không truy cập được keyring/log ngoài workspace; chạy `agy models` với quyền phù hợp đã thành công. Không kết luận mất đăng nhập từ lỗi sandbox đó. Đối với triển khai sau này, harness phải xử lý escalation đúng công cụ và chỉ chạy trong workspace được giao.

## 3. Task packet mẫu

```text
TASK: <ID> — <goal>
Role: UX/UI | FE | content | BE
Read first: AGENTS.md, STATUS.md, <specific specs>
Dependencies: <accepted task IDs>
Allowed paths: <explicit directories/files>
Goal and observable behavior: ...
Required deliverables: ...
Acceptance: <FR/AT IDs and concrete fixture results>
Forbidden scope: ...
Checks: <actual scripts applicable to current repo>
Stop: finish this ticket, report blockers/checks, wait for Codex review.
Handoff: changed files, exact command/results, visual evidence if applicable,
limitations, decisions and suggested next ticket. Do not self-accept.
```

Task đầu UX-01 đã soạn ở [harness/tasks/UX-01.md](harness/tasks/UX-01.md), trạng thái chưa dispatch. FE/BE packets phải được cụ thể hóa theo kết quả UX accepted, không giao baseline chưa duyệt rồi gọi đó là implementation-ready.

Mọi packet UX/content nạp thêm EDITORIAL_GUIDE và FR-15/AT-31/32. Implementer phải tổng hợp nhiều nguồn thành một narrative dễ học; không nghiệm thu việc liệt kê link hoặc copy các giải thích trùng nhau.

## 4. Các prompt chuyên biệt

### UX/UI

```text
Thiết kế theo PRD và UX_SPEC. Giao user flow, IA, wireframe dashboard/Arena,
component-state matrix, tokens và keyboard/touch alternatives ở ba viewport.
Thể hiện planned, locked, wrong answer, loading, save error và DONE bằng evidence.
Không sửa source curriculum, không scaffold app, không tự giảm required behavior.
Gắn từng quyết định với FR-ID. Dừng sau artifact để Codex review.
```

### FE

```text
Implement chỉ ticket FE-XX đã accepted design. Đọc DATA_SCHEMA/ASSESSMENT_PROGRESS.
UI qua repository, engine qua registry, evaluator thuần. Không hardcode topic prose,
không setDone, không chấm bằng substring code. Sau mỗi component change chạy
typecheck và lint. Tự chạy targeted checks; báo evidence rồi dừng cho harness review.
```

### Content

```text
Biên soạn topic XX từ sáu source sections đã trích xuất. Tách competency/sourceRefs,
đề xuất game, required challenges mỗi pillar, variants/transfer, rubric và dataset.
Đối chiếu reference answers với nguồn chính thức. Giữ draft/review nếu chưa có review
độc lập hoặc thiếu engine. Không tự publish hàng loạt, không đổi source priority/title.
```

### BE (khi phase cho phép)

```text
Đọc ADR và ticket BE-XX. MVP hiện không cần backend. Nếu ticket là review boundary,
chỉ giao ADR/API contracts và không tạo service. Nếu cloud sync đã được chọn, giao
schema/RLS/migration/merge và tests hai user theo spec, không đưa service role key
vào browser, không chạy arbitrary learner code trên server.
```

## 5. Nhận kết quả và kiểm độc lập

Lưu run response/metadata trong `docs/harness/runs/` nếu tạo khi thực thi, tránh đưa secrets vào log. Đọc cả `status/error/conversation_id` và stderr: headless có thể exit 0 dù tool bị soft-denied. Resume đúng `--conversation <id>` khi sửa cùng task; không dùng `--continue` mù nếu người dùng có phiên CLI khác.

Harness kiểm file diff thực, check phạm vi thay đổi và constraints; chạy lại lệnh, đọc numerical fixtures, thử UI và negative cases. Model nói “đã test” không đủ. Lỗi phải có file/behavior/repro/expected để giao sửa. Hai lần sửa cùng lỗi không tiến bộ thì chia ticket nhỏ hoặc sửa contract.

Review template:

```text
Task: ... | Implementer/model: ... | Run/conversation: ...
Decision: accepted | changes_requested | blocked
Scope review: ...
Checks independently run: command, result, evidence path
Behavior tested: happy, wrong, edge, reload/keyboard as relevant
Findings: severity, file/behavior, reproduce, expected
Remaining limits: ...
Next authorized task: ...
```

## 6. Duy trì context

STATUS là tình trạng thực tế, không duplicate toàn PRD. Handoff ghi đang ở ticket nào, file thay đổi, check thật, vấn đề và việc tiếp. Sau compaction/session mới đọc STATUS + review gần nhất, không chạy lại từ đầu hoặc assume mọi task check green. Quy tắc portable nằm AGENTS; CLAUDE/GEMINI chỉ dẫn vào đó, không khẳng định mọi phiên bản Antigravity tự nạp cùng filename.
