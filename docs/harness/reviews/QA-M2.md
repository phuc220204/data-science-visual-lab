# M2 · Kiểm thử và hồ sơ bàn giao

Ngày 25/11/2026. Pilot kỹ thuật có **5 bài review, 95 bài planned và 0 bài published**. Catalog giữ 100 chủ đề, 9 khối và ưu tiên gốc. Năm bài có tổng cộng 37 thử thách bắt buộc, 74 biến thể và 98 mục nguồn được ánh xạ. [Tiến độ dự án](../../STATUS.md) · [Rubric và đáp án 02, 03, 20, 51](CONTENT-M2.md) · [Hồ sơ 07 revision 2](CONTENT-07-R2.md).

| Ticket | Đầu ra kiểm được | Mở Arena trong dev |
|---|---|---|
| FE-07 / CONTENT-02 | Ma trận có thao tác theo trục, broadcasting, mask, NaN và bài thực hành nhiều bước. Có bộ sinh tái lập và đối chiếu mean, SD với Python. | [02 · NumPy](http://127.0.0.1:3000/topic/02?review=1) |
| FE-07 / CONTENT-03 | Bảng có CSV, chọn hàng, nhóm, xử lý thiếu, cửa sổ thời gian, ghép và theo dõi dòng nguồn. Bài thực hành xác minh ba bảng doanh thu và hai bước ghép. | [03 · pandas](http://127.0.0.1:3000/topic/03?review=1) |
| CONTENT-07 | Thống kê mô tả với 7 thử thách, dữ liệu ngoại lệ và bảng tóm tắt theo nhóm. Giữ revision 2 đã kiểm ở M1. | [07 · Thống kê mô tả](http://127.0.0.1:3000/topic/07?review=1) |
| FE-08 / CONTENT-20 | Chỉnh đồ thị React Flow hoặc dùng bộ điều khiển bàn phím. Bộ chấm kiểm kiểu cổng, chu trình, nhánh fit/transform, SMOTE, nguồn feature, thời điểm và thực thể. | [20 · Data Leakage](http://127.0.0.1:3000/topic/20?review=1) |
| CONTENT-51 | Chỉnh ngưỡng, đọc ma trận và đường cong, lọc theo quota, khóa ngưỡng rồi xem test và các bảng theo nhóm hoặc thời gian. | [51 · Threshold Tuning](http://127.0.0.1:3000/topic/51?review=1) |

Thử khám phá trước khi làm các thử thách. Mở lời giải A rồi làm đúng B để kiểm tra cơ chế biến thể. Để chạy bản review bằng local dev, dùng `npm run dev`. [Các bước chạy lại](../../PROJECT_HANDOFF.md).

## Bằng chứng kỹ thuật

| Kiểm tra | Kết quả |
|---|---|
| `npm run typecheck`, `npm run lint`, `npm run build` | Đạt. Build kiểm tra curriculum trước khi biên dịch Next.js. |
| `npm run build:content`, `npm run validate-content` | Đạt. So khớp tên, ưu tiên và 600 phần nguồn. Kiểm schema, tham chiếu, fixture đáp án và checksum nội dung. |
| `npm test` | **91/91 test trong 10 tệp**. Chấm tất cả biến thể A/B của bốn bài mới. Có hồi quy cho mảng, bảng, sai cổng/chu trình, rò rỉ, ngưỡng, khóa ngưỡng và artifact bị sửa khi nhập tiến độ. |
| `python -X utf8 scripts/verify_m2.py`, `python -X utf8 scripts/verify_topic07.py` | Hai phép đối chiếu độc lập đạt. Kiểm đầu ra ma trận/bảng, moment của mẫu 10.000 quan sát, số minh họa CV, confusion matrix, chi phí và đáp án số bài 07. |
| `npm run test:e2e` | **16/16 Chromium**. Mỗi Arena hoàn thành bốn trụ cột ở bản review với 0 bằng chứng chính thức và ở bản sao production có phê duyệt giả lập. Kiểm DONE sau reload, xuất và nhập lại trên hồ sơ sạch, biến thể thay thế sau mở lời giải, xung đột tab, thao tác bàn phím và chiều rộng 360/768/1440 với reduced motion. |
| Production HTTP | Query `review=1` trên 5 route trả metadata. Publication dùng cho E2E chỉ được tạo trong thư mục tạm. |
| Phục hồi khi tải mô phỏng lỗi | Chặn tệp script React Flow trong Chromium làm Arena 20 hiện thông báo và nút tải lại. Gỡ chặn rồi bấm tải lại, đồ thị mở được. |
| Kiểm tài liệu và schema | **6/6 nhóm** với `verify_docs.py --require-schema`, bao gồm parity nguồn và liên kết Markdown nội bộ. |
| Mẫu tải Dashboard | Chromium 159, Intel Core i5-12600KF, local production ở 1440×900, reduced motion, 5 lượt mở với ngữ cảnh sạch và không throttle. LCP 104/84/140/120/124 ms. 11 tệp script với tổng 678.635 byte trước nén. Không tìm thấy mã runtime React Flow, Recharts, Monaco hoặc Pyodide trong các script đã tải. |

Nguồn kiểm chứng trong repo. [Bộ test Playwright pilot](../../../tests/e2e/pilot.spec.ts) · [Kiểm rubric và replay](../../../tests/unit/pilot-rubrics.test.ts) · [Oracle Python](../../../scripts/verify_m2.py) · [Registry publication](../../../src/data/lessons/publications.json).

Ảnh Chromium ở các viewport đã kiểm tra. [02 · Reshape 360 px](../screenshots/M2-arena-02-360.jpg) · [03 · Bảng CSV 768 px](../screenshots/M2-arena-03-768.jpg) · [20 · Đồ thị 1440 px](../screenshots/M2-arena-20-1440.jpg) · [51 · Ma trận 360 px](../screenshots/M2-arena-51-360.jpg).

## Điều kiện cần xác nhận trước khi mở cho người học

- Hồ sơ nội dung và rubric chờ Claude Max duyệt theo từng revision. Bộ chấm review chạy đủ trong ứng dụng. Việc dùng các bài với người học thật và phê duyệt publication vẫn đang chờ.
- Bài 02 và 03 chạy thao tác có cấu trúc trên dữ liệu nhỏ. CSV có parser riêng và phần mở rộng định dạng Excel, JSON, SQL, Parquet được kiểm bằng chọn công cụ. NumPy giới hạn đại số tuyến tính ở fixture nhỏ và dùng Mulberry32 cho mẫu tái lập. Nếu duyệt yêu cầu người học tự viết và thực thi API Python, áp dụng điều kiện runtime trong kế hoạch trước khi phát hành các bài cần nó. [Kế hoạch M3 và runtime](../../IMPLEMENTATION_PLAN.md).
- Bài 20 dùng lineage và cấu trúc pipeline để kiểm fit đúng phạm vi. Điểm CV minh họa lấy từ các hàng dữ liệu tổng hợp cố định. Bài 51 dùng xác suất tổng hợp để so sánh phương án trên validation rồi báo cáo test.
- Mẫu LCP local chỉ mô tả lần kiểm thử trên máy phát triển. INP, CLS, độ trễ p95 của từng thao tác, zoom 200%, kiểm thử với người học và đánh giá bằng screen reader thực tế còn cần đo. Phạm vi QA này bao gồm pilot, trong khi nghiệm thu phát hành theo PRD còn phụ thuộc duyệt nội dung và các điều kiện trên. [PRD](../../PRD.md) · [Tiêu chí nghiệm thu](../../ACCEPTANCE_TESTS.md).
