# Bài 07 · Hồ sơ duyệt revision 2

**Ngày chuẩn bị** 25/11/2026  
**Trạng thái** Chờ duyệt độc lập  
**SHA-256 của tệp bài** `76e533b3109ac5c662467d4c65bf42d6c20d2a2b830473e8b5f95a0bd5a3261d`  
**Đối tượng** Người tự học Data Science ở mức Fresher/Junior

Mở [Arena bài 07 ở chế độ dev](http://127.0.0.1:3000/topic/07?review=1). Trong **Khám phá**, thử thay rồi thêm một lượt giao, đổi giữa tổng thể và mẫu, rồi chuyển qua dãy số, kênh đặt hàng và mức hài lòng. Làm các thử thách trong bốn trụ cột. Để kiểm tra biến thể B, mở lời giải của A và chọn **Thử biến thể mới**. Phần đáp án dưới đây dành cho người duyệt.

## Phạm vi từ giáo trình

| Phần nguồn | Mục cần đối chiếu | Thử thách làm bằng chứng |
|---|---|---|
| Mục tiêu | Tóm tắt trung tâm, độ phân tán và hình dạng | Trung tâm, độ phân tán, hình dạng, tóm tắt theo hai kênh |
| Bản chất | Mean, median, mode | Trung tâm |
| Bản chất | Variance, standard deviation, range, IQR | Độ phân tán |
| Bản chất | Quartile và percentile | Độ phân tán, lắp quy trình tóm tắt |
| Bản chất | Skewness và kurtosis | Hình dạng và đuôi |
| Bản chất | Thống kê bền vững khi có ngoại lệ | Thêm ngoại lệ, tóm tắt theo hai kênh |
| Bản chất | Mối quan hệ giữa chỉ số và thang đo | Lắp quy trình tóm tắt, sửa kết luận sai |
| Bản chất | Chỉ số mẫu và tổng thể | Độ phân tán, lắp quy trình tóm tắt |
| Lệnh và công cụ | Các phép thống kê của pandas Series | Trung tâm, độ phân tán, hình dạng, lắp quy trình; ghi chú API trong Arena |
| Lệnh và công cụ | Các phép thống kê NumPy | Trung tâm, độ phân tán, lắp quy trình; ghi chú API trong Arena |
| Lệnh và công cụ | `df.describe(include='all')` | Chọn API và đọc hai ô thuộc hai kiểu cột |
| Thực hành tối thiểu | So sánh mean/median trước và sau khi thêm ngoại lệ | Thêm ngoại lệ trên dữ liệu mới |
| Thực hành tối thiểu | Tạo bảng theo phân khúc và giải thích | Tóm tắt theo hai kênh |
| Lỗi thường gặp | Dùng quy tắc 68–95–99,7 khi phân phối không gần Normal | Sửa kết luận sai |
| Lỗi thường gặp | Tính mean cho mã định danh hoặc mã thứ bậc không có khoảng cách phù hợp | Sửa kết luận sai |
| Lỗi thường gặp | Kết luận từ một chỉ số và bỏ qua phân bố | Sửa kết luận sai, tóm tắt theo hai kênh |
| Tiêu chí DONE | Chọn chỉ số phù hợp, giải thích ảnh hưởng của ngoại lệ và độ lệch, đọc `describe()` | Hình dạng, công cụ, bắt lỗi và cả hai bài thực hành |

[Trích xuất nguồn giáo trình](../../../raw_docs/curriculum.source.json) · [Bài, fixture và ánh xạ chi tiết theo ID](../../../src/data/lessons/topic-07.json)

## Đáp án và lý do

Các bộ dữ liệu mô phỏng đều dùng tình huống thời gian giao hàng. Trong dữ liệu thời gian, mỗi quan sát là số phút của một lượt giao. Phương sai dùng phút². Hai biến thể của mỗi thử thách có cùng số tiêu chí và cùng kiểu thao tác.

| Thử thách | Biến thể A | Biến thể B | Điều cần thấy trong lời giải |
|---|---|---|---|
| Trung tâm | Mean 6, median 4, mode 3 | Mean 8, median 6, mode 5 | Mean chia tổng cho số lượt. Median lấy trung bình hai điểm giữa sau khi sắp xếp. Mode lấy giá trị có tần số cao nhất. |
| Độ phân tán | Range 10, Q1 3,5, Q3 8,5, IQR 5, phương sai mẫu 14, phương sai tổng thể ≈11,67, SD mẫu ≈3,74 | Range 16, Q1 5, Q3 11,5, IQR 6,5, phương sai mẫu 33,2, phương sai tổng thể ≈27,67, SD mẫu ≈5,76 | Với sáu điểm, Q1 và Q3 nằm ở vị trí 1,25 và 3,75 nếu đếm từ 0. IQR là Q3 trừ Q1. Cùng tổng bình phương độ lệch chia cho 5 khi lấy mẫu hoặc 6 khi coi dãy là tổng thể. |
| Hình dạng và đuôi | Lệch phải. Lượt 28 phút kéo mean lên ≈8,17, median là 4,5 | Lệch trái. Lượt 2 phút kéo mean xuống 21,5, median là 25 | Chọn median để mô tả mức điển hình khi muốn giảm ảnh hưởng của điểm ở đuôi. Kurtosis nhạy với các điểm xa trung tâm. |
| Lắp quy trình tóm tắt | `Series.median()`, `np.std(x, ddof=1)`, `np.quantile(x, 0.75, method='linear')`, `df.describe(include='all')`. Median 14 phút, kênh Ứng dụng có 4 lượt | `Series.mode()`, `np.var(x, ddof=0)`, `np.percentile(x, 25, method='linear')`, `df.describe(include='all')`. Median 22 phút, kênh Điện thoại có 3 lượt | Đọc `50%` ở cột phút và `freq` ở cột kênh. `count` đếm mọi lượt có giá trị hợp lệ trong cột. |
| Sửa kết luận sai | Kiểm phân bố hoặc dùng phân vị. Tóm tắt kênh bằng tần số/mode. So biểu đồ và mức phân tán | Kiểm phân bố hoặc dùng phân vị. Tóm tắt mức hài lòng bằng tần số và mức giữa theo thứ tự. So biểu đồ và mức phân tán | Nhận ra giả định gần Normal, ý nghĩa của thang đo và giới hạn khi kết luận từ một chỉ số. |
| Thêm ngoại lệ | Dãy 2, 4, 4, 6, 9 thêm 35. Mean 5 → 10, median 4 → 5 | Dãy 4, 5, 5, 7, 9 thêm 48. Mean 6 → 13, median 5 → 6 | Đếm đủ sáu điểm sau khi thêm. So độ thay đổi của mean và median. Cả hai dãy gốc khác dãy hướng dẫn 2, 3, 3, 4, 8. |
| Lập bảng theo hai kênh | Ứng dụng có 4 lượt, mean 7, median 7. Điện thoại có 4 lượt, mean 15, median 7 | Ứng dụng có 4 lượt, mean 8, median 8. Điện thoại có 4 lượt, mean 15, median 8 | Chia theo kênh trước khi tính. Một lượt dài ở Điện thoại kéo mean lên dù median hai kênh bằng nhau. |

Tài liệu đối chiếu quy ước tính toán và cách đọc đầu ra. [NumPy quantile](https://numpy.org/doc/stable/reference/generated/numpy.quantile.html) · [NumPy var](https://numpy.org/doc/stable/reference/generated/numpy.var.html) · [pandas describe](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.describe.html)

## Bằng chứng kiểm thử revision 2

| Kiểm tra | Kết quả ngày 25/11/2026 |
|---|---|
| Typecheck, lint, kiểm nội dung, build production | Đạt cả bốn lệnh. Catalog sinh lại từ nguồn với bài 07 revision 2. |
| Đối chiếu số liệu | `scripts/verify_topic07.py` xác nhận các đáp án số, dấu moment bậc ba của hai dãy lệch và hai bảng `describe()` từ dữ liệu tham chiếu riêng. |
| Vitest | **74/74**. Hai biến thể đều đạt với đáp án đúng. Test trượt khi đổi phân vị thành một điểm kề, lấy range thay IQR, dùng sai `ddof`, chọn mean vì hiểu sai ảnh hưởng của đuôi hoặc đọc nhầm `mean`/`count` trong bảng. |
| Playwright | **8/8**. Tại 360 px, bảng `describe()` và biểu mẫu không tràn ngang. Nộp sau reveal chỉ cho tự kiểm tra; làm đúng biến thể mới mới tăng trụ cột. Hoàn thành bốn trụ cột ở bản review tạo 0 bằng chứng chính thức và Dashboard vẫn ghi 0 DONE. Luồng DONE và khôi phục dữ liệu chạy trong bản sao có phê duyệt chỉ dùng cho E2E. |
| Tương thích tiến độ | Test nhập bản sao có một bằng chứng revision 1 và sáu bằng chứng hiện hành. Bằng chứng cũ được giữ ở dạng chưa xác minh, bản nháp cũ không khôi phục vào revision 2 và chủ đề không chuyển DONE. Thuật toán chấm vẫn dùng validator v1. |

## Điều người duyệt cần xác nhận

- [ ] Hai biến thể đều có cùng yêu cầu tối thiểu, số học đúng, tình huống rõ và phản hồi giải thích được lỗi thường gặp.
- [ ] Phân vị, `ddof`, độ lệch và chỉ số đại diện được diễn giải nhất quán giữa phần khám phá, bài tập và lời giải.
- [ ] Bảng `describe()` đủ để đọc các ô được hỏi. Hai bài thực hành buộc dùng dữ liệu mới và tự giải thích kết quả theo ngữ cảnh.
- [ ] Mỗi mục nguồn trong ma trận có bằng chứng đủ để chấp nhận rubric ở phạm vi cả chủ đề.
- [ ] Có thể hoàn thành từ Arena bằng bàn phím và ở viewport hẹp. Mở lời giải yêu cầu làm biến thể khác để ghi nhận kết quả của trụ cột trong bản review.

**Quyết định của người duyệt** Chưa có. Ghi tên, ngày duyệt, revision, kết luận và bằng chứng hoặc mục cần sửa tại đây. Hồ sơ này dùng cho quyết định duyệt nội dung và rubric bài 07.
