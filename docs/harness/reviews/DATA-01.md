# DATA-01 — Codex review in progress

Decision: **changes_requested**. Implementer Gemini3.8FlashHigh, conversation `1ff7b056-44d8-4685-8043-9fbd96f3cb71`.

Initial implementer tests: 30 pass across2 test files. Codex independently reproduced five missing negative checks:

1. `LessonSchema.safeParse` accepted `game.executablePayload`, contrary to versioned strict JSON Schema.
2. `LessonSchema.safeParse` accepted `challenges=[]`.
3. `validateCurriculum` accepted an altered runtime source title with unchanged claimed source hash.
4. `validateCurriculum` accepted a published `micro_lab` with a nominal approved record.
5. `curriculumRepository.getTopic('7abc')` returned topic7.

Code inspection also found duplicated handwritten interfaces beside Zod schemas, no server-only boundary for full-source repository, missing block metadata/source equality guards, and a build script casting JSON.parse rather than parsing source/plan schemas.

Repair packet: `docs/harness/tasks/DATA-01-REPAIR.md`. No source or UI edits authorized. Agent is repairing; original30 test pass is not acceptance. Exact obsolete Vitest config deletion granted only for the file this task created; replacement .mts already exists. Parent Codex will run checks and independent mutations again.

## Final corrections review — 14/11/2026, sau UI-02

Decision: ACCEPTED ở phạm vi data-foundation corrections đã yêu cầu. Gemini3.8FlashHigh sửa repository deep freeze và isolated output clone, thêm4 regression consumer mutations; Codex đọc implementation/test và chạy độc lập typecheck/lint/55tests/validate-content/productionbuild, tất cảPASS. Các negative tests source parity, strict unknown properties, publication micro_lab rejection và strict route IDs vẫnPASS; browser routes7abc/101 trả404. Runtime vẫn100planned, no authored lesson/published/mastery. SafeClone chỉ áp dụng cấu trúc JSON đã Zod validate, không dùng làm bộ thực thi hoặc trust boundary certification. Handover DATA-01-FINAL tổng hợp cả các lượt repair trước, không hiểu toàn bộ file trong danh sách là mới đổi ở lượt cuối.

Hai lượt headless dừng vì thiếu allow-rule cho npm test và git status --short; chỉ là default runner policy, không có người dùng từ chối. Codex thêm grants đúng các lệnh đọc/kiểm tra này trong settings riêng và resume để hoàn tất handover, không skip toàn bộ permissions. Không dùng exitSUCCESS với response rỗng làm bằng chứng nghiệm thu. UI-02 được giữ nguyên.

Tiếp theo CONTENT-07 theo IMPLEMENTATION_PLAN; cần packet riêng, full source coverage + deterministic challenges + editorial review, không dùng sân thử thay full-topic publication.
