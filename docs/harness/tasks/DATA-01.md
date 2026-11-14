# DATA-01 — Runtime curriculum, schema và repository

Status: WAITING_FOR_FE-00. Implementer: Gemini 3.8 Flash High. Reviewer: Codex.

Đọc AGENTS, DATA_SCHEMA, CONTENT_PIPELINE, EDITORIAL_GUIDE và FE-00 handover. Chỉ bắt đầu khi Codex dispatch.

## Phạm vi

Allowed: src/domain/curriculum/, src/repositories/curriculum-repository.ts, src/data/curriculum.json, src/data/competencies.json, src/data/glossary.vi.json, scripts/build-content.ts, scripts/validate-content.ts, tests/unit/curriculum*, vitest config, package.json/lockfile (Zod/Vitest/tsx/server-only, config contract-test dependency if required), docs/harness/handovers/DATA-01.md. Không thay components/app UI, source Word/raw_docs, core specs hoặc publish topic.

## Deliverables

- Zod schemas/types cho SourceTopic/Curriculum/TopicRecord theo DATA_SCHEMA, lesson discriminated union cho năm game families; status/access/mastery không gộp. IDs, code, range và source sections validated.
- Build script đọc raw_docs/curriculum.source.json + docs/curriculum.plan.json, sinh runtime src/data/curriculum.json đúng contract; content all planned, lessonRef null, revision1, prerequisites empty (không tự invent hard gates). Giữ nguyên mọi source title/priority/section.
- Repository server-side parse runtime JSON một lần; listTopics trả summary gọn (id/code/title/block/priority/content/short objective), getTopic trả source-backed record, getLesson không tạo fake lesson nếu chưa tồn tại. Không đưa toàn source100 vào browser bundle.
- Validation phát hiện duplicate/missing IDs, wrong block ranges, source hash mismatch, empty sections, unknown/self/cyclic prerequisites và required prerequisite chưa reviewed. Published topic thiếu lesson/review evidence phải bị chặn; planned topic vẫn hợp lệ.
- Competency/glossary registry ban đầu có cấu trúc được khai báo và empty records, chưa giả đã có canonical curriculum toàn bộ. Empty registry chưa publish không lỗi; lesson published có refs phải validate đầy đủ trong content tickets sau.
- Real npm scripts build:content, validate-content, test (Vitest run); không stub test. Meaningful unit fixtures positive source100 và negative duplicate IDs/empty section/invalid ref/cycle/unreviewed required/published-without-lesson.

## Gate

Chạy build:content, validate-content, typecheck, lint, targeted tests. File generated phải reproducible. Không tạo/sửa component trong ticket này. Đọc dữ liệu source, không generate game/answer bằng parser. Handover exact checks/files/limitations. Dừng chờ Codex review.
