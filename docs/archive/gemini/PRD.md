# PRD: DS-100 Visual Lab — Ứng Dụng Học Data Science Qua Trò Chơi Trực Quan

## 1. Mục tiêu Sản phẩm
Biến lộ trình 100 chủ đề Data Science (từ Python, NumPy, Pandas, Thống kê, ML, MLOps, Data Engineering đến LLM/RAG) thành một phòng thí nghiệm trực quan (Interactive Visual Lab). Người học không học vẹt cú pháp mà hiểu sâu bản chất thông qua thao tác kéo-thả, điều chỉnh tham số thời gian thực, bắt lỗi thực chiến và vượt qua cổng kiểm tra "Tiêu chí DONE".

## 2. Kiến trúc Giao diện Chính (Core Screens)

### 2.1. Màn hình 1: Bản đồ Kỹ năng 9 Vùng Đất (9-Block Skill Tree)
Hiển thị 100 chủ đề dưới dạng **Interactive Skill Tree / मेट्रो Map** chia thành 9 Khối lớn:
- **Khối I:** Nền tảng Dữ liệu & Thống kê (Mục 01–11)
- **Khối II:** Feature Engineering & Machine Learning (Mục 12–29)
- **Khối III:** Engineering & MLOps Cơ bản (Mục 30–42)
- **Khối IV:** Toán, Thống kê & Risk Nâng cao (Mục 43–58)
- **Khối V:** Business & Specialized Data Science (Mục 59–67)
- **Khối VI:** Data Engineering & Software Practice (Mục 68–78)
- **Khối VII:** Model Diagnostics Nâng cao (Mục 79–83)
- **Khối VIII:** LLM, Embeddings & RAG (Mục 84–90)
- **Khối IX:** Communication, Experiment & System Design (Mục 91–100)

**Tính năng trên Bản đồ:**
- **Bộ lọc Lộ trình (Role/Priority Filter):**
  - Chế độ *"Fresher/Junior Sprint"*: Chỉ làm sáng các node có mức ưu tiên `Bắt buộc`.
  - Chế độ *"Thực chiến mở rộng"*: Hiển thị `Bắt buộc` + `Nên biết`.
  - Chế độ *"Full 100 Master"*: Hiển thị toàn bộ 100 node bao gồm `Nâng cao`.
- **Trạng thái Node:** `Locked` (Chưa mở) -> `In Progress` (Đang thực hành, hiển thị tiến độ 0/4 trụ cột) -> `Mastered / DONE` (Phát sáng màu xanh ngọc khi vượt qua Tiêu chí DONE).

### 2.2. Màn hình 2: Phòng Thí Nghiệm Chủ Đề (Topic Arena)
Khi click vào 1 trong 100 chủ đề, màn hình chia làm 2 cột (Split-Screen Workspace):
- **Cột Trái (40% - Interactive Knowledge Deck):**
  - **Header:** Tên chủ đề, Badge mức ưu tiên (`Bắt buộc` / `Nên biết` / `Nâng cao`) và **Mục tiêu** cốt lõi.
  - **Tab 1 - Bản chất (Kiến thức phải học):** Các thẻ Flashcard tương tác gắn liền với Canvas bên phải (click vào khái niệm nào, hình minh họa bên phải biến đổi theo khái niệm đó).
  - **Tab 2 - Hộp công cụ (Lệnh / Hàm cần biết):** Bảng tra cứu tương tác. Khi hover vào từng hàm (ví dụ `np.reshape()`, `df.groupby()`, `ColumnTransformer`), hiển thị trực quan Input -> Output.
  - **Tab 3 - Radar Cảnh Giác (Lỗi thường gặp):** Danh sách các bẫy (anti-patterns) đi kèm nút *"Xem hậu quả"* để mô phỏng lỗi đó trên màn hình.
- **Cột Phải (60% - Visual Game & Sandbox Stage):**
  - Không gian hiển thị trò chơi tương tác và thử thách thực hành để mở khóa **Tiêu chí DONE**.

## 3. Hệ thống 5 Cơ chế Trò chơi Trực quan (Visual Game Archetypes)

Mỗi chủ đề trong 100 mục sẽ được gán với ít nhất 1 trong 5 Game Engine dưới đây:

### Game Engine 1: Matrix & Data Shaper (Dành cho NumPy, Pandas, SQL, Data Cleaning)
- **Áp dụng:** Mục 02 (NumPy), 03 (Pandas), 04 (Data Cleaning), 06 (SQL), 12 (Feature Engineering).
- **Cách chơi:** Hiển thị các khối ô vuông 2D/3D đại diện cho `ndarray` hoặc bảng `DataFrame`.
  - Ở mục **NumPy (02)**: Người chơi kéo thanh trượt hoặc chọn phép toán để thấy hiệu ứng chuyển động của `reshape()`, `T` (transpose), `axis=0` (gộp dọc) vs `axis=1` (gộp ngang), và cách **Broadcasting** tự động nhân bản chiều của mảng. Nếu chiều không tương thích, khối mảng rung lên và báo lỗi Shape Mismatch.
  - Ở mục **Pandas (03) & SQL (06)**: Trò chơi ghép hình `Join/Merge` và `GroupBy` trực quan các dòng dữ liệu có màu sắc khác nhau.

### Game Engine 2: Live Parameter & Distribution Simulator (Dành cho Thống kê, ML, Diagnostics)
- **Áp dụng:** Mục 07–11 (Thống kê, A/B Testing), 15–19 (Regression, Classification, Evaluation, CV), 43–53 (Toán, Bayesian, Monte Carlo, Threshold Tuning), 79–83 (Learning/Validation Curve).
- **Cách chơi:** Biểu đồ tương tác thời gian thực.
  - Người chơi kéo thanh trượt `Threshold` (Mục 51) để thấy sự đánh đổi trực tiếp giữa Precision/Recall và False Positive/False Negative cùng chi phí kinh doanh (Mục 52).
  - Kéo độ phức tạp mô hình hoặc kích thước tập mẫu để quan sát hiện tượng Overfitting/Underfitting trên `Learning Curve` (Mục 81).

### Game Engine 3: Node Pipeline & System Architect (Dành cho ML Pipeline, MLOps, DE, RAG)
- **Áp dụng:** Mục 20–21 (Data Leakage, Pipeline), 36–42 (FastAPI, Docker, MLflow, CI/CD), 68–72 (ETL/ELT, Orchestration, Feature Store), 84–90 (RAG, Vector DB), 100 (ML System Design).
- **Cách chơi:** Kéo-thả các khối Node và nối dây luồng dữ liệu.
  - Ví dụ ở **Mục 20 (Data Leakage) & 21 (Pipeline)**: Nếu người chơi đặt khối `StandardScaler.fit()` hoặc `TargetEncoder` **trước** khối `train_test_split`, luồng dữ liệu màu đỏ ("Rò rỉ thông tin từ tập Test!") sẽ tràn ngược về tập Train và phát nổ cảnh báo.

### Game Engine 4: Pitfall Detective - "Bắt Lỗi Thực Chiến" (Áp dụng cho cả 100 mục)
- **Nguồn dữ liệu:** Trích xuất trực tiếp từ mục **"Lỗi thường gặp / điểm cần cảnh giác"** của từng chủ đề.
- **Cách chơi:** Hiển thị một đoạn code hoặc một tình huống thiết kế thực tế có chứa bẫy ngầm.
  - Ví dụ **Mục 01 (Python thực chiến)**: Phát hiện lỗi dùng `except: pass` làm nuốt lỗi, hard-code đường dẫn/secret, hoặc truyền biến mutable làm default argument.
  - Ví dụ **Mục 02 (NumPy)**: Phát hiện đoạn code dùng vòng lặp `for` thuần Python trên mảng lớn thay vì vectorization, hoặc nhầm `axis=0` với `axis=1`.
  - Người chơi phải click đúng dòng code bị lỗi và chọn phương án refactor chuẩn.

### Game Engine 5: Boss Gate — Thử Thách "Tiêu Chí DONE"
- Để nút **Đánh dấu DONE** chuyển sang trạng thái hoàn thành, người học phải vượt qua bài kiểm tra tổng hợp 4 bước:
  1. **Hiểu bản chất (Concept Check):** Trả lời câu hỏi tình huống *"Khi nào dùng công cụ này và tại sao?"*.
  2. **Lệnh/Hàm đúng ngữ cảnh (Syntax Puzzle):** Kéo thả đúng hàm/lệnh vào chỗ trống để giải quyết bài toán.
  3. **Bắt lỗi (Spot the Pitfall):** Vượt qua thử thách của Game Engine 4.
  4. **Thực hành tối thiểu (Mini Sandbox):** Hoàn thành bài tập code hoặc thiết kế luồng trong mục *"Thực hành tối thiểu"*.