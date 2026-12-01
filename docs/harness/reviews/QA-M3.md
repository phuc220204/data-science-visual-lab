# M3 · Kiểm thử Block I và bàn giao duyệt

Ngày 26/11/2026. Bản review có **13 Arena, 81 thử thách bắt buộc, 162 biến thể và 255 mục nguồn được ánh xạ**. Catalog giữ đủ 100 chủ đề với 87 bài planned và 0 published. [Đáp án A/B và ánh xạ nguồn](CONTENT-M3.md) · [Trạng thái dự án](../../STATUS.md).

Chạy `npm ci` rồi `npm run dev` từ repo. Lần đầu tool chuẩn bị runtime, wheel NumPy/pandas và Monaco. Sau khi chuẩn bị, trình duyệt nhận các tài sản từ localhost khi cần chạy bài hoặc mở editor. [Dashboard](http://127.0.0.1:3000/) · [Ôn tập và sổ lỗi thử](http://127.0.0.1:3000/review?review=1) · [Sao lưu tiến độ](http://127.0.0.1:3000/settings).

| Arena | Revision | Thao tác chính để kiểm |
|---|---:|---|
| [01 · Python thực chiến](http://127.0.0.1:3000/topic/01?review=1) | 1 | Chạy mã đọc và ghi JSON. Tách ba hàm và thử bản ghi lỗi. Tải mã và dữ liệu mẫu. |
| [02 · NumPy](http://127.0.0.1:3000/topic/02?review=1) | 2 | Đọc shape và axis rồi viết mã vector hóa. Kiểm tái lập của hai phép lấy mẫu 10.000 lượt. |
| [03 · Pandas và Data Wrangling](http://127.0.0.1:3000/topic/03?review=1) | 2 | Chạy ba phép tổng hợp doanh thu và hai bước ghép. Giữ grain khi dimension thiếu khóa. |
| [04 · Data Cleaning và EDA](http://127.0.0.1:3000/topic/04?review=1) | 1 | Lập báo cáo 10 phát hiện và bảng vi phạm trên mẫu Online Retail. |
| [05 · Data Visualization](http://127.0.0.1:3000/topic/05?review=1) | 1 | Dựng năm biểu đồ, kiểm baseline và xuất dashboard HTML có bốn phần. |
| [06 · SQL](http://127.0.0.1:3000/topic/06?review=1) | 1 | Chạy SQLite cho sales, MoM, retention và kiểm số dòng JOIN. |
| [07 · Thống kê mô tả](http://127.0.0.1:3000/topic/07?review=1) | 2 | Đổi ngoại lệ, đọc `describe()` và phân vị. |
| [08 · Xác suất](http://127.0.0.1:3000/topic/08?review=1) | 1 | Đổi tỷ lệ nền, tính Bayes và so tần suất mô phỏng với lý thuyết. |
| [09 · Thống kê suy luận](http://127.0.0.1:3000/topic/09?review=1) | 1 | So Welch với Mann–Whitney, kiểm p-value, CI và effect size. |
| [10 · Correlation](http://127.0.0.1:3000/topic/10?review=1) | 1 | Tạo bốn dạng scatterplot và kiểm Pearson, Spearman, Kendall. |
| [11 · A/B Testing](http://127.0.0.1:3000/topic/11?review=1) | 1 | Đọc lift/CI, so với MDE và xuất experiment memo. |
| [20 · Data Leakage](http://127.0.0.1:3000/topic/20?review=1) | 1 | Sửa pipeline và kiểm lineage, split, feature và phạm vi fit. |
| [51 · Threshold Tuning](http://127.0.0.1:3000/topic/51?review=1) | 1 | Chọn ngưỡng theo chi phí và quota trên validation, khóa rồi mở test. |

## Bằng chứng kỹ thuật

| Kiểm tra | Kết quả |
|---|---|
| Typecheck, lint, build, sinh và kiểm nội dung | Đạt trên Node 24, Next.js 16.4.6. |
| Vitest | **104/104**. Bao gồm rubric A/B, provenance và tuổi thọ bằng chứng, migration V1, lịch 1–3–7–14, Bayes, thống kê và báo cáo bán lẻ. |
| Đối chiếu số liệu | `verify_m3.py`, `verify_m2.py` và `verify_topic07.py` đối chiếu đáp án qua phép tính độc lập. |
| Chromium production | Với profile sạch, Dashboard tải 12 tệp JS với tổng 725.953 byte trước nén. Không tải runtime, Monaco, React Flow, Recharts hoặc tải catalog bài chờ duyệt. Năm mẫu LCP không throttle ở 1440×900 là 120, 136, 156, 120 và 140 ms. Cả 13 route có `review=1` trả metadata. |
| Chromium review và bản sao publication | **35/35** qua các luồng Arena, DONE, lưu/khôi phục, nộp lại mã sau nhập, ôn tập, sổ lỗi, timeout/cancel, Monaco và xuất HTML. Bản sao publication dùng riêng cho E2E. |
| SQLite và mẫu tương quan | SQLite từ chối lệnh thay đổi dữ liệu và hiện tiêu đề cột cho truy vấn chỉ đọc. Dạng không xu thế trong bài 10 hiển thị 24 điểm từ bộ sinh có seed. |
| Terminal Windows | Tạo venv mới, chạy chương trình tham chiếu 01 với input JSON, kiểm output JSON và ghi `requirements.txt` bằng `pip freeze`. Chương trình chỉ dùng thư viện chuẩn. |
| Tài liệu và schema | **6/6 nhóm** với `verify_docs.py --require-schema`. |

Các test dùng đáp án và fixture thực của ứng dụng. [E2E Arena](../../../tests/e2e/pilot.spec.ts) · [Kiểm lỗi runtime và sản phẩm HTML](../../../tests/e2e/m3-edge.spec.ts) · [Oracle Python](../../../scripts/verify_m3.py).

## Sản phẩm và ảnh

- Bản HTML tải từ Arena. [Báo cáo EDA](../samples/M3-04.html) · [Dashboard tĩnh](../samples/M3-05.html) · [Experiment memo](../samples/M3-11.html).
- Hình kiểm tra responsive. [Python 360 px](../screenshots/M3-code-01-360.jpg) · [SQLite 768 px](../screenshots/M3-code-06-768.jpg) · [Biểu đồ 1440 px](../screenshots/M3-charts-1440.jpg).

## Giới hạn và bước duyệt

- Bài 01 chạy Python thật trên tệp ảo. Dùng mã và đầu vào tải từ Arena để duyệt thao tác terminal, venv và khai báo dependencies. Worker chạy tự học, cô lập origin và giới hạn tài sản qua CSP. Đánh giá khả năng cô lập trước khi mở cho mã của bên thứ ba. Bản backup giữ mã dưới dạng nháp, bằng chứng runtime nhập từ tệp cần nộp lại.
- Bài 04/05 dùng 96 dòng Online Retail, lấy 20 dòng thường và 12 dòng cần kiểm mỗi tháng trong ba tháng. Mã hóa lại định danh hóa đơn/khách. Tỷ lệ và biểu đồ mô tả mẫu có chủ đích. Tác giả dữ liệu là Daqing Chen, UCI Machine Learning Repository, giấy phép CC BY 4.0. [Dataset](https://archive.ics.uci.edu/dataset/352/online+retail) · [Trình tái tạo mẫu](../../../scripts/slice_online_retail.py).
- Các báo cáo và memo HTML chấm các tiêu chí có thể kiểm từ dữ kiện, cấu hình hoặc số liệu. Claude Max duyệt diễn giải mở và đối chiếu mức bao phủ theo từng revision. Bài 07, 20 và 51 giữ phạm vi và revision trước.
- Số đo tải dùng Chromium trên máy hiện tại. INP, CLS, p95 của từng thao tác, đánh giá screen reader với người dùng và thử nghiệm học với người thật còn chờ đo. Kết quả này phục vụ quyết định duyệt M3.
