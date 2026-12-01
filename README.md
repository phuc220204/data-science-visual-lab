# DS-100 Visual Lab — Bộ tài liệu để coding agent triển khai

Đặc tả **1.0 — 14/11/2026**. Sản phẩm dùng tiếng Việt, giữ tên API/thuật ngữ tiếng Anh khi cần.

Repo hiện có **100 Arena chờ duyệt**, gồm 41 Bắt buộc, 33 Nên biết và 26 Nâng cao. Publication hiện có 0 bài. Tab Khám phá có lý thuyết tiếng Việt và thao tác tương tác. Python, NumPy, pandas, scikit-learn và SQLite chạy trên các bài thực hành tương ứng. Mở [hồ sơ duyệt 100 bài](docs/harness/reviews/REVIEW-100.md) để xem các Arena, [Ôn tập](http://localhost:3000/review?review=1) để thử câu ôn và [Tiến độ](http://localhost:3000/settings) để sao lưu JSON.

Chạy trên máy có Node24.22.2/npm11+:

```powershell
npm ci
npm run dev
```

Codex trực tiếp triển khai từ M1 đến mốc 100 bài của M4. Xem [STATUS](docs/STATUS.md) để đối chiếu chức năng đã triển khai, kiểm thử và cổng phát hành.

> **Chuyển PC hoặc mở chat mới:** đọc [Bàn giao dự án](docs/PROJECT_HANDOFF.md) để lấy ngữ cảnh PRD, cách cài, kiểm tra và task tiếp theo.

## Bắt đầu

1. Đọc [PRD](docs/PRD.md) để hiểu sản phẩm và phạm vi.
2. Đọc [kiến trúc](docs/ARCHITECTURE.md), [data contract](docs/DATA_SCHEMA.md), [chấm bài và tiến độ](docs/ASSESSMENT_PROGRESS.md).
3. Chọn prompt trong [Agent Playbook](docs/AGENT_PLAYBOOK.md).
4. Làm lần lượt ticket trong [kế hoạch](docs/IMPLEMENTATION_PLAN.md); cập nhật [STATUS](docs/STATUS.md) bằng bằng chứng thật.

Prompt khởi động:

```text
Đọc AGENTS.md, docs/STATUS.md và docs/AGENT_PLAYBOOK.md.
Đọc docs/PROJECT_HANDOFF.md để xác định mốc hiện tại và triển khai task chủ sản phẩm giao.
Đọc các tài liệu liên quan mà ticket chỉ định. Hoàn thành một ticket có thể kiểm chứng,
chạy đúng các check, cập nhật STATUS.md với bằng chứng và việc còn thiếu.
Không tự mở rộng scope, không tạo tiến độ DONE giả, không sinh 100 bài bằng template chung.
```

## Danh mục

| File | Vai trò |
|---|---|
| [AGENTS.md](AGENTS.md) | Harness chung: sư phạm, stack, dữ liệu, verification |
| [CLAUDE.md](CLAUDE.md), [GEMINI.md](GEMINI.md) | Dẫn về harness chung, không duy trì quy tắc khác nhau |
| [PRD](docs/PRD.md) | Người học, yêu cầu có mã, scope và acceptance |
| [LEARNING_DESIGN](docs/LEARNING_DESIGN.md) | Sáu phần giáo trình → trải nghiệm → bốn trụ cột |
| [EDITORIAL_GUIDE](docs/EDITORIAL_GUIDE.md) | Tổng hợp nhiều nguồn thành một mạch học, tránh rối và trùng |
| [UX_SPEC](docs/UX_SPEC.md) | Màn hình, luồng, responsive, lỗi, accessibility |
| [GAME_SPECS](docs/GAME_SPECS.md) | Năm engine, cơ chế dùng chung, ví dụ và validator |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Stack, thư mục, boundary, runtime và triển khai |
| [DATA_SCHEMA](docs/DATA_SCHEMA.md) | Source/catalog/lesson/result contracts |
| [ASSESSMENT_PROGRESS](docs/ASSESSMENT_PROGRESS.md) | DONE, evidence, versioning và import/export |
| [CONTENT_PIPELINE](docs/CONTENT_PIPELINE.md) | Ingest → biên soạn → kiểm chứng → publish |
| [CURRICULUM_MAP](docs/CURRICULUM_MAP.md) | 100 topic đúng tên/ưu tiên nguồn, engine đề xuất |
| [IMPLEMENTATION_PLAN](docs/IMPLEMENTATION_PLAN.md) | Ticket, dependency, đầu ra và lệnh check |
| [ACCEPTANCE_TESTS](docs/ACCEPTANCE_TESTS.md) | Ma trận nghiệm thu sản phẩm, logic và nội dung |
| [AGENT_PLAYBOOK](docs/AGENT_PLAYBOOK.md) | Prompt làm từng việc, bàn giao, phục hồi context |
| [DECISIONS](docs/DECISIONS.md) | Quyết định, trade-off và sửa thiếu sót bản trước |
| [SOURCES](docs/SOURCES.md) | Nguồn chính thức đã tham khảo và nguồn cần dùng tiếp |
| [STATUS](docs/STATUS.md) | Tình trạng bàn giao thật |

## Dữ liệu và ví dụ

- [Word gốc](raw_docs/Lo_trinh_Data_Science_100_muc_chi_tiet.docx): nguồn phạm vi curriculum, giữ nguyên.
- [Bản trích xuất có anchor](raw_docs/lo_trinh_ds_100.md): bao gồm các đoạn trong 101 bảng Word.
- [100 topic, sáu phần nguyên văn](raw_docs/curriculum.source.json): 41 Bắt buộc, 33 Nên biết, 26 Nâng cao, có SHA-256 nguồn.
- [Lesson NumPy minh họa](docs/examples/topic-02.micro-lab.json): draft, scope **micro_lab**, không cấp DONE toàn NumPy.
- [JSON Schema](docs/contracts/lesson.schema.json): contract kiểm tra được cho lesson và năm loại game.
- [Bản Gemini lưu lại](docs/archive/gemini/): lịch sử đối chiếu, không là spec hiện hành.

Tạo lại và kiểm tra tài liệu (Python 3.10+):

```powershell
python -X utf8 scripts/extract_curriculum.py
python -X utf8 scripts/build_curriculum_map.py
python -X utf8 scripts/verify_docs.py
```

`verify_docs.py` dùng `jsonschema` nếu có; nếu thiếu sẽ báo schema chưa kiểm tra, không báo pass giả. Kiểm tra tài liệu không thay thế kiểm tra app sau scaffold.

Để yêu cầu schema validation đầy đủ trên máy có Python:

```powershell
python -m pip install -r scripts/requirements-docs.txt
python -X utf8 scripts/verify_docs.py --require-schema
```

Chạy kiểm thử trình duyệt bằng `npx playwright install chromium` và `npm run test:e2e`. Tác vụ tự chuẩn bị tài sản runtime cùng các wheel đã ghim. Lần đầu cần mạng để tải wheel và kiểm SHA-256. Chạy `python -X utf8 scripts/verify_m3.py` để đối chiếu các đáp án mới, cùng `verify_m2.py` và `verify_topic07.py` cho các fixture trước đó.

Bằng chứng kiểm tra tài liệu: [D0 review](docs/harness/reviews/D0.md); scaffold: [FE-00 review](docs/harness/reviews/FE-00.md). Các domain/game/cloud được mô tả trong spec chỉ được xem là đã có khi STATUS và review tương ứng xác nhận.
