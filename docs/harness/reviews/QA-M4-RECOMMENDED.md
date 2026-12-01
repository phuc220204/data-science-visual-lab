# DS-100 · Hoàn thành hai mức ưu tiên đầu

Mốc **74/100 Arena chờ duyệt** gồm 41 Bắt buộc và 33 Nên biết, với 329 thử thách bắt buộc, 658 biến thể và 1.174 mục nguồn được ánh xạ. 26 bài Nâng cao còn planned. Publication đang trống.

- 43, 50, 52, 61–63 đã qua 12/12 Playwright. Có phép tính SVD, reliability diagram kèm bảng, expected cost, heatmap retention, strict funnel SQLite và RFM theo cutoff.
- 68–69, 74, 81–83, 89, 94, 97 có query star-schema, replay incremental, config overrides, learning/validation curves, memo trade-off, bộ kiểm 30 output trích dữ liệu, experiment plan và VIF.
- 12 ca Playwright đầu đạt. Sáu ca responsive và VIF ban đầu thất bại vì chuỗi code làm giãn grid và profile statsmodels thiếu scikit-learn. Sửa CSS và runtime package, rồi chạy lại 6/6 đạt. Bộ kiểm unit, typecheck, lint và kiểm nội dung cũng đạt.
- [Gói model local](../../../labs/local/model-practice/README.md) đã sinh ảnh learning/validation curves. [Gói cấu hình](../../../labs/local/ops-basics/README.md) đã chạy YAML + env + CLI với đầu ra seed 9, depth 4.
- 89 kiểm 30 output mẫu bằng schema và phép so semantic, trong môi trường offline. Việc chấm chất lượng của một model cụ thể là phép kiểm riêng.

Tiếp tục 26 bài Nâng cao. Claude Max còn duyệt từng revision và mức độ bao phủ mục tiêu thực hành.
