# Thiết kế học tập

## 1. Một learning objective

Mọi thiết kế học tuân theo [EDITORIAL_GUIDE](EDITORIAL_GUIDE.md): tổng hợp thành một mạch, không liệt kê nhiều nguồn cho người học tự chọn. Nhiều reference nội bộ phải trở thành một giải thích chính dễ theo dõi, kèm optional deep dive.

Khái niệm bắt đầu bằng câu hỏi có thể kiểm chứng: “Thêm một outlier thì mean và median thay đổi thế nào?”. Người học dự đoán, tác động dữ liệu, quan sát hình và số, giải thích hệ quả rồi làm input khác. Đồ thị tự chạy hay flashcard chỉ hỗ trợ; không chứng minh hiểu.

Mỗi lượt tập trung một ý. Hướng dẫn ngắn, progressive disclosure cho diễn giải cần chi tiết. Không biến Arena thành bài viết dài chia tab. Mọi visual phải chỉ ra biến nào đổi, đại lượng nào giữ cố định và giả định đang dùng.

## 2. Sáu phần nguồn → trải nghiệm

| Phần nguồn | Trải nghiệm | Bằng chứng |
|---|---|---|
| Mục tiêu | Mission card, năng lực quan sát được | Rubric của topic |
| Kiến thức phải học | Simulator, predict-before-run, counterexample | Essence và transfer |
| Lệnh/hàm/công cụ | Input → chọn thao tác → output | Tooling, cho phép tra documentation |
| Thực hành tối thiểu | Artifact trên dataset mới | Practice đủ task nguồn hoặc tương đương có giải trình |
| Lỗi thường gặp | Trường hợp lỗi → hậu quả → sửa | Pitfall, chọn lỗi và lý do/cách sửa |
| Tiêu chí DONE | Coverage map các năng lực cần chứng minh | Tổng hợp evidence, không hạ tiêu chí nguồn |

Một pillar có thể có nhiều challenge. NumPy gồm shape, masking, broadcasting và linalg; một quiz reshape không đủ DONE cả NumPy. Học từng micro-lab rồi tổng hợp các bằng chứng ở cấp topic.

## 3. Bốn trụ cột

| Pillar | Hành vi bắt buộc | Chưa đủ |
|---|---|---|
| `essence` | Dự đoán và giải thích/chọn lý do trên biến thể mới | Kéo slider tới con số được chỉ sẵn |
| `tooling` | Chọn công cụ, cấu hình và đọc output đúng ngữ cảnh | Nhớ tên hàm đứng riêng |
| `pitfall` | Phát hiện, sửa và chỉ ra tác hại | Click dòng màu đỏ |
| `practice` | Kết quả/luồng/quyết định thỏa rubric với input mới | Tự xác nhận hoàn thành hoặc substring code |

Pass khi tất cả challenge required của pillar đạt ngưỡng khai báo, mọi criterion critical đạt. Bài đáp án đóng mặc định phải đúng toàn bộ điều kiện. Rubric nhiều ý có thể dùng ngưỡng 80% nếu tác giả khai báo, vẫn phải đạt critical invariants.

## 4. Hint và sai

Hint 1 nhắc khái niệm, hint 2 gợi cách đọc input, hint 3 cho ví dụ khác. Không trừ tiến độ vì dùng hint. “Xem lời giải” đặt cờ `solutionRevealed` cho attempt/variant; credit phải lấy qua variant tương đương chưa reveal. Feedback sai chỉ rõ quan sát sai, nguyên nhân và thao tác nên thử; cho retry không phạt lives hoặc chờ thời gian.

Reset simulator không xóa evidence đã pass. Làm lại assessment tạo attempt mới. Review queue dùng biến thể khác; lịch 1–3–7–14 ngày là heuristic sản phẩm, không khẳng định tối ưu trí nhớ.

## 5. Transfer và coverage

Mỗi topic published có ít nhất một practice không dùng nguyên input tutorial. Tutorial điểm sinh viên, transfer có thể là chất lượng máy: người học phải xác định hàng là quan sát, cột là feature. Decision scenario thay cost/SLO/grain để tránh học thuộc đáp án.

Coverage ghi `section` + `itemIndex` 0-based + `competencyId` được tác giả tách, liên kết challenge và criterion. Một câu DONE nhiều mệnh đề phải tách đủ năng lực, không gắn cả câu vào một quiz ngắn rồi coi đủ.

`micro_lab` chỉ cần coverage phần đã khai báo, hiện rõ “Kỹ năng nhỏ trong chủ đề”. `topic` trước publish cần bao phủ objective, core concepts và tools ở mức học; toàn bộ minimum practices/DONE ở mức đánh giá; toàn bộ pitfalls bằng counterexample hoặc assessment. Ngoại lệ phải có curriculum change request, không tự bỏ yêu cầu khó.

Builder mô phỏng có thể chứng minh thao tác/ý nghĩa trong phạm vi đã hỗ trợ. Nếu source yêu cầu thực thi script hoặc artifact mà mô phỏng chưa chứng minh được, giữ scope micro_lab hoặc bổ sung runtime/independent artifact review trước full-topic publication. Không nói người học đã chạy Python thật/tạo virtualenv thật từ việc ghép command cards.

## 6. Các điểm phải dạy đúng

- Reduce `axis=0` loại trục hàng, trả kết quả theo cột; `axis=1` loại trục cột. Luôn hiện input/output shape, tránh khẩu quyết dọc/ngang thiếu ngữ cảnh.
- Broadcasting căn chiều từ phải; hình “nhân bản” là ẩn dụ, không nói NumPy luôn copy dữ liệu. [NumPy](https://numpy.org/doc/stable/user/basics.broadcasting.html).
- Leakage phụ thuộc thao tác học từ dữ liệu và phạm vi fit; rename cột hoặc parse ngày không tự thành leakage. [scikit-learn](https://scikit-learn.org/stable/common_pitfalls.html).
- Threshold đổi predicted labels, không tự đổi model scores/ROC-AUC. Precision trên tập hữu hạn không luôn đơn điệu. [Google ML](https://developers.google.com/machine-learning/crash-course/classification/thresholding).
- p-value không là xác suất H0 đúng; correlation không là nhân quả; statistical significance không là practical significance. Buộc kiểm tra qua tình huống.

## 7. Review trước publish

Reviewer chạy lời giải đúng, hai cách sai thường gặp, boundary case và transfer. Kiểm tra visual đúng toán học, đề đủ dữ kiện và feedback chỉ đúng lỗi. Scenario không có đáp án duy nhất phải công bố assumptions/rubric. Chưa có review độc lập thì giữ `review`, không ghi đã được chuyên gia xác thực.
