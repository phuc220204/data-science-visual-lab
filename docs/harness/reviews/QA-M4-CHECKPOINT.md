# DS-100 · Điểm bàn giao M4 ngày 26/11/2026

**36/100 bài ở trạng thái review, gồm 34/41 bài bắt buộc.** Có 176 thử thách bắt buộc, 352 biến thể và 617 mục nguồn được ánh xạ. Catalog còn 64 bài planned. Publication hiện có 0 bài.

## Phạm vi đã triển khai

| Bài mới | Sản phẩm và cách kiểm |
|---|---|
| 12, 15–19, 21–23 | Feature engineering, thiết kế ML, hồi quy, phân lớp, đo lỗi và cross-validation. Python với scikit-learn và các bảng/biểu đồ tương tác. |
| 30, 31, 35, 41, 42 | Quy trình Git, xử lý log, nạp Pipeline, test bắt lỗi trên các phiên bản có chủ đích và nhật ký quyết định. |
| 54, 55, 57, 59, 60 | Lấy mẫu có trọng số, 10 rule dữ liệu, rà soát quyền riêng tư, problem framing và sáu KPI bằng SQLite. |
| 73 | Tái lập bootstrap Python theo run ID, kiểm checksum và tải manifest JSON. |
| 91, 92, 98 | Tóm tắt điều hành, biên bản intake và độ lớn/CI/tác động của thử nghiệm. |

Học trong Arena tại `/topic/{code}?review=1`. Ví dụ, [bài 91](http://127.0.0.1:3000/topic/91?review=1) mở tình huống giao hàng và cho xuất bản tóm tắt. [Bài 07](http://127.0.0.1:3000/topic/07?review=1) giải thích trung bình và trung vị cạnh mô phỏng ngoại lệ. [Gói local Git, Bash và lưu mô hình](../../../labs/local/workflow-basics/README.md) chạy trên fixture riêng.

## Trải nghiệm và kiểm thử

- Tab **Khám phá** mở đầu bằng **Lý thuyết**, mục đầu tự mở, rồi chỉ rõ thao tác nên thử. Trên điện thoại nội dung này đứng trước mô phỏng. Nút bắt đầu đưa tiêu điểm bàn phím đến tab Bản chất.
- Tiến độ v3 lưu IndexedDB, đọc bản v1/v2 và xuất sao lưu theo khối. Bản sao theo khối nhập theo cơ chế gộp. LocalStorage cũ được lưu lại khi di chuyển.
- Bản 27 bài đạt 64/64 Playwright, gồm Arena có đủ bốn trụ cột, test cô lập sau khi nhập backup và kiểm xung đột giữa hai tab. Đã tái hiện timeout 5 giây khi cold start scikit-learn. Tăng ngân sách cho scikit-learn/SciPy và chạy lại đạt. Gói chuẩn giữ mốc 5 giây cho mã người học.
- Bản 35 bài đạt 127/127 Vitest, typecheck, lint, sinh catalog và kiểm nội dung. Playwright bổ sung đạt 20/20 trên 8 bài mới, giao diện responsive và chuyển bản lưu v2. Kiểm riêng bài 91 ở 360/768/1440 px xác nhận thứ tự hiển thị, chiều rộng và tiêu điểm bàn phím của nút bắt đầu. Kiểm tài liệu đạt 6/6 nhóm.
- Bản 36 bài đạt 128/128 Vitest, typecheck, lint, build production và kiểm nội dung. Bài 73 đạt 2/2 Playwright, đồng thời đã đối chiếu tệp manifest tải về tại 360 px. Có thể tải tệp JSON của bài có hợp đồng xuất tệp sau khi chạy thử.
- Git tạo conflict thật, sửa bằng rule kết hợp, test rồi push vào remote local. Bash ghi nối 2 và 3 lỗi, giữ dòng cũ. Pipeline phân lớp đã lưu cho kết quả [1, 0] trong cả hai tiến trình Pyodide độc lập.

## Tiếp tục trong workspace này

Đọc [STATUS](../../STATUS.md), [kế hoạch](../../IMPLEMENTATION_PLAN.md) và [hướng dẫn bàn giao](../../PROJECT_HANDOFF.md). Hoàn thiện bảy bài cốt lõi 75–80 và 93, rồi triển khai 31 bài Nên biết và 26 bài Nâng cao còn thiếu. Sau mỗi nhóm, sinh lại nội dung, kiểm sáu phần nguồn, chạy typecheck/lint/unit và Playwright theo phạm vi. Giữ review cho Claude Max duyệt từng revision. Gói local của các bài phụ thuộc Spark, Docker, CI và các môi trường tương tự còn phải biên soạn và thử chạy.
