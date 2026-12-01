# Trạng thái bàn giao

## 27/11/2026 · M4 · Đủ 100 Arena chờ duyệt

Catalog có **100/100 bài review**, gồm **41 Bắt buộc, 33 Nên biết và 26 Nâng cao**. Còn 0 planned và 0 published. Tổng cộng 433 thử thách, 866 biến thể và 1.545 mục nguồn được ánh xạ. [Hồ sơ Claude Max và link từng bài](harness/reviews/REVIEW-100.md).

- Đợt cuối bổ sung orchestration, streaming, point-in-time features, LLM/RAG, multiple testing, missing data, data contract và system design. Các gói local có Prefect, PySpark, Docker, MLflow, PyTorch, UMAP, SHAP, GeoPandas, NetworkX, lifelines và Qdrant.
- Kiểm thử đạt 192/192 Vitest và 210/210 Playwright Chromium ở 360, 768 và 1440 px. Typecheck, lint, kiểm tài liệu và nguồn, kiểm nội dung runtime và build production đều đạt.
- Bản sao 2.737.158 byte giữ đủ 866 bản nháp qua nhập, tải lại và xuất. Production giữ 0 hồ sơ phê duyệt. Cổng DONE được kiểm trong bản build cô lập có phê duyệt thử.
- Mô hình sinh nhỏ trong gói RAG local đạt 0/5 theo định dạng kiểm chứng. Cả năm câu trả lời dùng kết quả trích xuất từ tài liệu và khớp nguồn kỳ vọng. Claude Max còn duyệt 100 revision trước khi phát hành.

## 27/11/2026 · M4 · Đủ Bắt buộc và Nên biết

**74/100 Arena chờ duyệt (74%)**, gồm **41/41 Bắt buộc** và **33/33 Nên biết**. Còn 26 bài Nâng cao planned và 0 published. [Hồ sơ kiểm thử đợt 65–74](harness/reviews/QA-M4-RECOMMENDED.md).

- **Kiểm chứng** 12/12 Playwright nhóm đại số, calibration, chi phí, cohort, funnel và RFM. Nhóm cuối 12 ca đạt lần đầu, 6 ca đạt khi chạy lại sau sửa tràn màn hình và thêm dependency VIF. Tệp chính là `src/data/lessons/`, `src/components/decision-lab.tsx`, `src/domain/decision-lab.ts` và gói local.
- **Tiếp theo** nhóm Nâng cao, bắt đầu từ 44–49, 53, 56 và 58. Bản duyệt hiện có giữ trạng thái review cho Claude Max.

## 27/11/2026 · M4 · Vận hành và mở rộng ML

Mốc kiểm thử gần nhất có **59/100 Arena chờ duyệt**, gồm **41/41 Bắt buộc** và **18/33 Nên biết**, 41 planned, 0 published. Mười hai bài 26–29, 32–34 và 36–40 bổ sung thực hành SHAP/PyTorch, dự báo chuỗi thời gian, API, SQLAlchemy, Spark, Docker, MLflow và CI. [Hồ sơ kiểm thử và gói chạy local](harness/reviews/QA-M4-OPS.md).

- **Kiểm chứng** typecheck, lint, kiểm nội dung, 151/151 Vitest, Playwright 8/8 cho 26–29 và 16/16 cho 32–40. Tệp chính là `src/data/lessons/`, `public/runtime-assets/worker.js`, `labs/local/model-practice/` và `labs/local/ops-basics/`.
- **Đang kiểm tra** các bài 43, 50, 52 và 61–63, cùng biểu đồ reliability và heatmap cohort. Sau đó triển khai 68–69, 74, 81–83, 89, 94 và 97.

## M4 · Đủ 41 bài bắt buộc

Đã triển khai **47/100 Arena chờ duyệt (47%)**, gồm **41/41 Bắt buộc** và **6/33 Nên biết**. Còn 53 bài planned và 0 published. Các bài 75–80, 93, 13–14, 24–25 đã có lý thuyết, thao tác tương tác và bài tập qua bốn trụ cột. [Hồ sơ kiểm thử đợt này](harness/reviews/QA-M4-CORE.md).

- **Thực hành local** có gói queue capstone với dữ liệu giả lập, train, đánh giá, API loopback và monitoring. Đã chạy Ruff và 3/3 unittest. [Gói capstone](../labs/local/queue-capstone/README.md).
- **Kiểm chứng** typecheck, lint, build nội dung, kiểm nội dung, 139/139 Vitest, Playwright 14/14 cho bảy bài bắt buộc và 9/9 cho bốn bài ML cùng điều hướng. Tệp chính là `src/data/lessons/`, `labs/local/queue-capstone/`, catalog và kiểm thử.
- **Tiếp theo** 26–29, rồi 32–40 và nhóm phân tích. Claude Max còn duyệt các revision trước khi phát hành.

## 26/11/2026 · M4 và UI cho người mới

Đã triển khai **36/100 Arena chờ duyệt (36%)**, gồm **34/41 bài bắt buộc**. Còn 64 bài planned và 0 published. 36 bài có lý thuyết tiếng Việt trong tab Khám phá, mô phỏng hoặc thao tác ngay tại bài và xác minh bốn trụ cột. Trên điện thoại, phần Lý thuyết đứng trước mô phỏng. [Điểm bàn giao và kết quả kiểm thử](harness/reviews/QA-M4-CHECKPOINT.md).

- **Nền tảng** gồm tiến độ IndexedDB v3, đọc bản v1/v2, xuất sao lưu theo khối và runtime scikit-learn/SciPy có giới hạn tải/chạy riêng. [Gói thực hành local 30/31/35](../labs/local/workflow-basics/README.md).
- **Tệp chính** gồm `src/data/lessons/`, `src/domain/model-analysis.ts`, `src/domain/decision-lab.ts`, `src/components/lesson-arena.tsx`, `src/lib/progress-storage.ts`, `src/repositories/progress-controller.ts` và các kiểm thử.
- **Kiểm chứng** 128/128 Vitest, typecheck, lint, build production, kiểm nội dung và 6/6 nhóm kiểm tài liệu. Playwright đạt 64/64 ở mốc 27 bài và 22/22 bổ sung theo phạm vi cho 9 bài mới và UI. Bài 91 đã kiểm thứ tự nội dung và bàn phím ở 360/768/1440 px.
- **Cổng tiếp theo** viết 75–80 và 93 để đủ 41 bài bắt buộc, sau đó viết 57 bài còn lại thuộc hai mức ưu tiên sau. Claude Max duyệt từng revision khi có hồ sơ.

## 26/11/2026 · Block I M3

**Đã triển khai trọn Block I để duyệt.** Codex trực tiếp hoàn thành 8 Arena và nâng cấp bài 02/03 lên revision 2. Cùng 07, 20, 51, bản dev có **13 bài review, 87 planned và 0 published**. Tổng cộng có 81 thử thách bắt buộc, 162 biến thể và 255 mục nguồn được ánh xạ. [Hồ sơ kiểm thử, link Arena và sản phẩm mẫu](harness/reviews/QA-M3.md).

- **Thực hành mã** chạy Python, NumPy, pandas và SQLite thật qua Pyodide trong worker. Có chạy thử, chấm nhiều fixture, dừng và timeout. Bài SQL xem được bảng kết quả. Bộ chấm kiểm artifact, cấu trúc và phiên bản.
- **Trải nghiệm Block I** có báo cáo EDA, dashboard tĩnh năm biểu đồ, mô phỏng xác suất/thống kê, so sánh tương quan và experiment memo. Báo cáo, dashboard và memo xuất HTML. Dữ liệu bán lẻ là mẫu có ghi tác giả, giấy phép và cách trích.
- **Tiến độ v2** giữ bản lưu v1, học tiếp đích danh biến thể, sổ lỗi và lịch ôn 1–3–7–14. Kết quả xem thử tách khỏi tiến độ chính thức. Nhập backup giữ mã nháp và yêu cầu nộp lại các thử thách mã để tái xác minh.
- **Tệp chính** là `src/domain/code-lab.ts`, `src/domain/decision-lab.ts`, `public/runtime-assets/`, dữ liệu bài và recall, route `/review`, controller tiến độ và các test.
- **Kiểm chứng** 104/104 Vitest, 35/35 Playwright, build production, kiểm nội dung và ba bộ đối chiếu Python. Đã đối chiếu bài Python 01 trên venv Windows mới. 13 route review trong production chỉ trả metadata.
- **Mốc tiếp theo** Claude Max duyệt nội dung, sản phẩm mở và rubric theo revision. Việc thử với người học, đánh giá screen reader và phê duyệt publication còn chờ. [Ma trận nguồn và đáp án](harness/reviews/CONTENT-M3.md).


## 25/11/2026 · Pilot M2

**Đã triển khai bản review cho 5 bài pilot.** Codex thực hiện trực tiếp FE-07, FE-08, CONTENT-02/03/20/51 và QA-M2. Bài 07 giữ revision 2. Catalog sinh từ nguồn có **5 review, 95 planned và 0 published**. [Hồ sơ kiểm thử M2](harness/reviews/QA-M2.md).

- **NumPy, pandas** có mô phỏng mảng và bảng, thực hành qua nhiều bước và bộ chấm kiểm đầu ra. **Data Leakage** có trình chỉnh đồ thị và bộ chấm lineage. **Threshold Tuning** có ma trận, đường cong và bài chọn ngưỡng theo chi phí và quota trên validation.
- **Arena và tiến độ** dùng chung bộ chấm artifact có kiểu. Bộ chấm xác minh lại thao tác hoặc đầu ra khi nhập bằng chứng, phân biệt kết quả review với DONE và xét revision, biến thể và trạng thái đã mở lời giải.
- **Tệp chính** gồm engine trong `src/domain/`, giao diện trong `src/components/`, bốn lesson revision 1 trong `src/data/lessons/`, trình sinh catalog, các test và oracle Python.
- **Kiểm thử** Typecheck, lint, build production, kiểm nội dung, **91/91 Vitest**, **16/16 Playwright**, **6/6 nhóm kiểm tài liệu** và hai bộ đối chiếu Python đều đạt. Cả năm bài hoàn tất bốn trụ cột ở chế độ review với 0 bằng chứng chính thức. Bản sao E2E xác nhận DONE, reload, sao lưu và khôi phục đúng.
- **Mốc duyệt** Claude Max duyệt lần lượt năm bài và rubric. Các bài dùng thao tác có cấu trúc và dữ liệu mô phỏng. Việc chạy Python thật ở các bài cần đánh giá code và việc thử với người học tiếp tục là điều kiện cần xác nhận trước publication. [Đáp án và ánh xạ nguồn 02, 03, 20, 51](harness/reviews/CONTENT-M2.md) · [Bài 07 revision 2](harness/reviews/CONTENT-07-R2.md).

## 25/11/2026 · Bài 07 revision 2

**Hồ sơ đã sẵn sàng để duyệt độc lập.** Codex cập nhật bài 07 và metadata sinh từ nguồn, bổ sung đáp án đối chiếu bằng Python và regression cho rubric, bản lưu cũ và luồng Arena. Bài giữ 7 thử thách bắt buộc, 14 biến thể và ánh xạ đủ 17 mục nguồn.

- Cả hai biến thể đều kiểm tra nội suy Q1/Q3, IQR, mẫu so với tổng thể, khả năng chọn chỉ số đại diện khi lệch và đọc bảng `describe()` có dữ liệu cụ thể. Hai bài thêm ngoại lệ đều dùng dãy khác phần hướng dẫn.
- Typecheck, lint, kiểm tra nội dung, đáp án số, build production, **74/74 Vitest** và **8/8 Playwright** đều đạt. Bản review hoàn tất cả bốn trụ cột với 0 bằng chứng chính thức. Bản lưu revision 1 không cấp DONE cho revision 2.
- Catalog còn **1 bài review, 99 planned và 0 published**. Cổng tiếp theo là xác nhận độc lập đúng revision. [Hồ sơ duyệt, rubric và bằng chứng](harness/reviews/CONTENT-07-R2.md).

## 24/11/2026 · M1

**Đã triển khai trọn phạm vi kỹ thuật M1.** Codex thực hiện trực tiếp theo phân công mới của chủ sản phẩm. Catalog hiện có **1 bài review, 99 planned và 0 published**. Mốc Git trước khi triển khai là `b28958e`.

- **CONTENT-07** có bài Thống kê mô tả bao phủ 17 mục của sáu phần nguồn, với 7 thử thách bắt buộc và 14 biến thể. Catalog sinh metadata từ bài đã biên soạn. Phạm vi, tiêu đề và ưu tiên nguồn được kiểm tra tự động.
- **FE-01/02/03/04** có Arena với mô phỏng, thử API, phản hồi từng tiêu chí và bốn trụ cột. Bộ chấm kiểm phiên bản và biến thể, giữ điều kiện publication và bằng chứng trước khi suy ra DONE. Dashboard lấy chỉ số từ catalog và tiến độ thực.
- **FE-05/06** lưu bản nháp, dấu mở lời giải và bằng chứng cục bộ bằng Zustand. Màn hình [Tiến độ](http://127.0.0.1:3000/settings) có xuất JSON, xem trước khi gộp hoặc thay thế, xác minh lại đáp án, giữ bản gốc lỗi và cảnh báo xung đột tab.
- **QA-M1** đạt typecheck, lint, **71/71 Vitest**, kiểm tra nội dung và checksum dữ liệu, đối chiếu số học Python, build production và **7/7 Playwright**. Kiểm tra HTTP production xác nhận query `review=1` chỉ hiện metadata. [Bằng chứng kiểm thử và ảnh](harness/reviews/M1.md).

Mở [Arena bài 07 chờ duyệt](http://127.0.0.1:3000/topic/07?review=1) khi chạy dev. [Sân thử UI-02](http://127.0.0.1:3000/topics/07/preview) tiếp tục dành cho tự kiểm tra. Record phê duyệt giả lập chỉ dùng trong bản sao E2E. **Cổng tiếp theo là phê duyệt độc lập nội dung và rubric bài 07**, sau đó mới phát hành và sang pilot M2. Xem [Bàn giao dự án](PROJECT_HANDOFF.md) để chạy lại.

## Lịch sử UI-02 và DATA-01

Các ghi chú dưới đây ghi lại mốc 14/11/2026.

Ngày14/11/2026. **UI-02 đã triển khai trực tiếp bởi Codex** theo HTML và plan người dùng duyệt. Từ các task sau, Gemini3.8Flash/Antigravity implement; Codex làm harness, review và kiểm thử.

### App local tại mốc UI-02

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

### DATA-01 tại mốc UI-02

Đã dispatch [POST-UI-02](harness/tasks/POST-UI-02.md), chỉ DATA-01 final repository integrity. Conversation1ff7b056-44d8-4685-8043-9fbd96f3cb71, Gemini3.8FlashHigh, log harness/runs/DATA-01-final.jsonl. Scope domain/repository/tests, không UI/source/theme; sửa nested cache mutation và regression. Antigravity đã hoàn thành deep freeze + isolated clones và4 regression; Codex đọc code/test, chạy độc lập typecheck/lint/55tests/content/build và accepted data-foundation corrections. Handover ở harness/handovers/DATA-01-FINAL.md; review cập nhật ở harness/reviews/DATA-01.md. Không có tiến trình agent còn làm ticket này.

Sau data gate: CONTENT-07 → FE-01 assessment → nối Arena production → persistence theo IMPLEMENTATION_PLAN, từng task có packet/review riêng. UI-02 không thay full-topic content coverage và validator evidence.

Document verification cuối: **6/6 nhóm PASS**, 74 local links hợp lệ; source hash/100topic/600sections, JSON Schema và numerical oracles giữ nguyên.

## Tài liệu và nguồn

D0 đã hoàn thành PRD/architecture/schema/editorial/game/assessment/agent harness, map100 và source100/chín khối/600sections/priority41-33-26. UX-01 và FE-00 là các mốc trước; UX dark storyboard hiện là lịch sử. Word nguồn đang ở raw_docs, hash vẫn 9bfd93ee0acaababdabed3d448b56abf032b55858b7a83b627a581d9b6d2074a; script kiểm chứng/extractor hỗ trợ vị trí hiện tại mà không bỏ hash check hoặc thay nội dung.

### Phạm vi còn thiếu tại mốc UI-02

Tại mốc UI-02 chưa có lesson published, full topic07 DONE loop, assessment evidence/version/reveal gate, storage/import/export, backend/account hoặc deploy. Ôn tập/Tiến độ hiển thị Sắp có. Không có chứng nhận job-readiness hoặc pilot learner effectiveness.

## Kiểm tra sau đổi tên folder — 14/11/2026

Workspace hiện tại: `C:/Users/Admin/Desktop/data-science-visual-lab`. Đồng bộ package.json và hai root identity entries của package-lock.json; cập nhật đường dẫn vận hành trong AGENT_PLAYBOOK. Tên hiển thị DS-100 Visual Lab giữ nguyên. Không còn tên folder cũ trong source/config/docs hiện hành ngoài logs lịch sử bị loại khỏi Git.

Bổ sung .gitignore cho .env/.env.* (cho phép .env.example), docs/harness/runs và *.log; CI thêm npm test. Không thay dependency versions, nội dung học hoặc UI. Chưa init Git, tạo remote, commit hay push.

Kiểm chứng tại workspace mới: typecheck PASS, lint PASS, 55/55 unit tests PASS, validate-content PASS, production build PASS, document verifier6/6 PASS với74 local links. Production smoke test trên127.0.0.1:3100: Dashboard200 và đúng nội dung, Arena07preview200 và đúng nội dung, invalid7abc404. Server kiểm tra đã được dừng sau kiểm chứng, port3100 không được giữ làm preview lâu dài.
