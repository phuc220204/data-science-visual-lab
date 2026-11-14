> **Chuẩn hiện hành — 14/11/2026:** người dùng đã duyệt HTML light theme + Be Vietnam Pro. Áp dụng [LIGHT_UI_HANDOFF](LIGHT_UI_HANDOFF.md); các phần dark/cyberpunk và số liệu storyboard bên dưới là lịch sử, không dùng để triển khai UI mới. Quy tắc nội dung/chấm bài vẫn giữ nguyên.

# Bản vẽ khung giao diện — DS-100 Visual Lab (Wireframes)

Tài liệu thiết kế Wireframes cho 3 màn hình cốt lõi trên 3 độ phân giải tiêu chuẩn:
1. **Desktop (1440 × 900 px)** — Môi trường học tập chính, chia cột chuyên sâu.
2. **Tablet (768 × 1024 px)** — Bố cục linh hoạt, bảng điều khiển có thể thu gọn.
3. **Mobile (360 × 800 px)** — Thiết kế dồn cột dọc (Single Column), đảm bảo **không cuộn ngang trang (zero horizontal scroll)**, vùng chạm tối thiểu 44 × 44 CSS px, không bị che khuất thanh nộp bài hoặc phản hồi.

Các màn hình được đặc tả:
- **Screen 1:** Trang chủ & Bản đồ lộ trình (`/` Dashboard)
- **Screen 2:** Phòng thí nghiệm trực quan (`/topic/07` Arena: Thống kê mô tả)
- **Screen 3:** Cài đặt, Trợ năng & Sao lưu/Khôi phục (`/settings`)

---

## 1. Màn hình 1: Dashboard (`/`)

### 1.0. Trạng thái khởi đầu tươi mới (M0 Fresh-Launch State — Hiện tại)
Trạng thái thực tế khi hệ thống vừa khởi chạy ở M0: chưa phát hành bài học nào, toàn bộ 100 chủ đề đang ở trạng thái kế hoạch (`planned`), không có số liệu hoàn thành giả mạo.

```text
+---------------------------------------------------------------------------------------------------------------------------------------------------+
|  [Logo] DS-100 VISUAL LAB   |  Tìm kiếm chủ đề... [Ctrl+K]                       |  [Ôn tập: 0]  [Cài đặt / Sao lưu]  [Giao diện: Tối]             |
+---------------------------------------------------------------------------------------------------------------------------------------------------+
|  BẢNG ĐIỀU KHIỂN TIẾN ĐỘ TỰ HỌC (MASTERY HUD)                                                                                                     |
|  +---------------------------+  +---------------------------+  +---------------------------+  +---------------------------+                   |
|  | Đã vững (Toàn bộ)         |  | Kiến thức Cốt lõi         |  | Bài đã phát hành          |  | Đang học dở dang          |                   |
|  | [slate] 0 / 100           |  | [slate] 0 / 41            |  | [slate] 0 Bài học         |  | [slate] 0 Bài học         |                   |
|  | Tiến độ: 0%               |  | Tiến độ: 0%               |  | Giai đoạn M0 (Chuẩn bị)   |  | 0 bản nháp                |                   |
|  +---------------------------+  +---------------------------+  +---------------------------+  +---------------------------+                   |
+---------------------------------------------------------------------------------------------------------------------------------------------------+
|  THÔNG BÁO LỘ TRÌNH                                                                                                                               |
|  +---------------------------------------------------------------------------------------------------------------------------------------------+  |
|  | [Khởi động M0] Toàn bộ 100 chủ đề đang trong quá trình biên soạn và kiểm thử độc lập. Bài học đầu tiên (Topic 07) sẽ ra mắt ở M1.            |  |
|  | Bạn có thể duyệt trước danh mục 9 Khối và xem mục tiêu chi tiết của từng chủ đề bên dưới.                                                    |  |
|  +---------------------------------------------------------------------------------------------------------------------------------------------+  |
+---------------------------------------------------------------------------------------------------------------------------------------------------+
|  BỘ LỌC LỘ TRÌNH:  [ (x) Cốt lõi (41 Bắt buộc) ]   [ ( ) Mở rộng (74 Bắt buộc + Nên biết) ]   [ ( ) Toàn bộ (100 Chủ đề) ]                       |
+---------------------------------------------------------------------------------------------------------------------------------------------------+
|  KHỐI I: NỀN TẢNG DỮ LIỆU VÀ THỐNG KÊ (11 Chủ đề | 10 Bắt buộc | 1 Nên biết)                                                                      |
|  +-----------------------------+  +-----------------------------+  +-----------------------------+  +-----------------------------+               |
|  | 01. Python thực chiến       |  | 02. NumPy                   |  | 03. Pandas & Wrangling      |  | 04. Data Cleaning & EDA     |               |
|  | [Badge: Bắt buộc]           |  | [Badge: Bắt buộc]           |  | [Badge: Bắt buộc]           |  | [Badge: Bắt buộc]           |               |
|  | Trạng thái: Đang biên soạn  |  | Trạng thái: Đang biên soạn  |  | Trạng thái: Đang biên soạn  |  | Trạng thái: Đang biên soạn  |               |
|  | Tiến độ: Chưa mở            |  | Tiến độ: Chưa mở            |  | Tiến độ: Chưa mở            |  | Tiến độ: Chưa mở            |               |
|  | [ Xem mục tiêu bài học ]    |  | [ Xem mục tiêu bài học ]    |  | [ Xem mục tiêu bài học ]    |  | [ Xem mục tiêu bài học ]    |               |
|  +-----------------------------+  +-----------------------------+  +-----------------------------+  +-----------------------------+               |
+---------------------------------------------------------------------------------------------------------------------------------------------------+
```

### 1.1. Storyboard tương lai M1 (Sau khi Topic 07 đã phát hành và hoàn thành — 1440 × 900 px)

```text
+---------------------------------------------------------------------------------------------------------------------------------------------------+
|  [Logo] DS-100 VISUAL LAB   |  Tìm kiếm chủ đề... [Ctrl+K]                       |  [Ôn tập: 0 due]  [Cài đặt / Sao lưu]  [Giao diện: Tối]         |
+---------------------------------------------------------------------------------------------------------------------------------------------------+
|  MASTERY HUD BẢNG ĐIỀU KHIỂN TIẾN TRÌNH                                                                                                           |
|  +---------------------------+  +---------------------------+  +---------------------------+  +---------------------------+                   |
|  | Đã vững (Toàn bộ)         |  | Kiến thức Cốt lõi         |  | Bài đã phát hành          |  | Đang học dở dang          |                   |
|  | [emerald] 1 / 100         |  | [amber] 1 / 41            |  | [cyan] 1 Bài học          |  | [slate] 0 Bài học         |                   |
|  | Tiến độ: 1% (chuẩn xác)   |  | Tiến độ: 2.4% (chuẩn xác) |  | M1 Khởi động (Topic 07)   |  | 0 bản nháp lưu cục bộ     |                   |
|  +---------------------------+  +---------------------------+  +---------------------------+  +---------------------------+                   |
+---------------------------------------------------------------------------------------------------------------------------------------------------+
|  THẺ HÀNH ĐỘNG TIẾP THEO (RECOMMENDED NEXT ACTION - THEO YÊU CẦU EDITORIAL_GUIDE)                                                                  |
|  +---------------------------------------------------------------------------------------------------------------------------------------------+  |
|  | [Badge: HOÀN THÀNH TOPIC 07]  Chủ đề: Thống kê mô tả                                                                                        |  |
|  | Năng lực: Tóm tắt đúng trung tâm, độ phân tán và hình dạng phân phối dữ liệu qua mô phỏng ngoại lai trực quan                                  |  |
|  | Trạng thái: 4/4 Pillar Đạt (DONE)  |  Hành động: [ Xem mục tiêu Topic 08: Xác suất (Đang biên soạn) ]  hoặc  [ Ôn tập lại bài tương tự ]      |  |
|  +---------------------------------------------------------------------------------------------------------------------------------------------+  |
+---------------------------------------------------------------------------------------------------------------------------------------------------+
|  BỘ LỌC LỘ TRÌNH:  [ (x) Cốt lõi (41 Bắt buộc) ]   [ ( ) Mở rộng (74 Bắt buộc + Nên biết) ]   [ ( ) Toàn bộ (100 Chủ đề) ]                       |
+---------------------------------------------------------------------------------------------------------------------------------------------------+
|  KHỐI I: NỀN TẢNG DỮ LIỆU VÀ THỐNG KÊ (11 Chủ đề | 10 Bắt buộc | 1 Nên biết)                                                                      |
|  +-----------------------------+  +-----------------------------+  +-----------------------------+  +-----------------------------+               |
|  | 01. Python thực chiến       |  | 02. NumPy                   |  | 03. Pandas & Wrangling      |  | 04. Data Cleaning & EDA     |               |
|  | [Badge: Bắt buộc]           |  | [Badge: Bắt buộc]           |  | [Badge: Bắt buộc]           |  | [Badge: Bắt buộc]           |               |
|  | Trạng thái: Đang biên soạn  |  | Trạng thái: Đang biên soạn  |  | Trạng thái: Đang biên soạn  |  | Trạng thái: Đang biên soạn  |               |
|  | [ Xem mục tiêu bài học ]    |  | [ Xem mục tiêu bài học ]    |  | [ Xem mục tiêu bài học ]    |  | [ Xem mục tiêu bài học ]    |               |
|  +-----------------------------+  +-----------------------------+  +-----------------------------+  +-----------------------------+               |
|  +-----------------------------+  +-----------------------------+  +-----------------------------+  +-----------------------------+               |
|  | 05. Data Visualization      |  | 06. SQL                     |  | 07. Thống kê mô tả          |  | 08. Xác suất                |               |
|  | [Badge: Bắt buộc]           |  | [Badge: Bắt buộc]           |  | [Badge: Bắt buộc]           |  | [Badge: Bắt buộc]           |               |
|  | Trạng thái: Đang biên soạn  |  | Trạng thái: Đang biên soạn  |  | Trạng thái: ĐÃ PHÁT HÀNH    |  | Trạng thái: Đang biên soạn  |               |
|  | [ Xem mục tiêu bài học ]    |  | [ Xem mục tiêu bài học ]    |  | [DONE] Đạt 4/4 Pillar       |  | [ Xem mục tiêu bài học ]    |               |
|  |                             |  |                             |  | [ VÀO PHÒNG THÍ NGHIỆM -> ] |  | (Không có nút bắt đầu giả)  |               |
|  +-----------------------------+  +-----------------------------+  +-----------------------------+  +-----------------------------+               |
+---------------------------------------------------------------------------------------------------------------------------------------------------+
```

### 1.2. Mobile Wireframe (360 × 800 px)

```text
+------------------------------------+
| [=] DS-100 LAB        [Settings]   |
+------------------------------------+
| MASTERY HUD                        |
| +--------------------------------+ |
| | Da vung: 1/100  | Cot loi: 1/41| |
| | Phat hanh: 1    | Dang hoc: 0  | |
| +--------------------------------+ |
|                                    |
| HANH DONG TIEP THEO                |
| +--------------------------------+ |
| | [DONE] Topic 07: Thong ke mo ta| |
| | Da dat 4/4 Pillar              | |
| | [ On tap lai bien the ] (>=44px)| |
| +--------------------------------+ |
|                                    |
| BO LOC TIEN TRINH                  |
| [(x) Cot loi 41] [Mo rong] [Tat ca]|
|                                    |
| [Tim kiem chu de...              ] |
|                                    |
| KHOI I: NEN TANG DU LIEU (11 BAI)  |
| +--------------------------------+ |
| | 07. Thong ke mo ta             | |
| | [Bat buoc] [DA PHAT HANH]      | |
| | Tien do: [v] 4/4 Pillar (DONE) | |
| | [ VAO PHONG THI NGHIEM -> ]    | |
| | (Chieu cao nut: 48px - Dat Chuan)|
| +--------------------------------+ |
| +--------------------------------+ |
| | 01. Python thuc chien          | |
| | [Bat buoc] [Dang bien soan]    | |
| | Tien do: Chua mo khoa          | |
| | [ Xem muc tieu ] (Chieu cao:48px)|
| +--------------------------------+ |
| +--------------------------------+ |
| | 02. NumPy                      | |
| | [Bat buoc] [Dang bien soan]    | |
| | [ Xem muc tieu ]               | |
| +--------------------------------+ |
| (Cuon doc muot ma, khong tran ngang)
+------------------------------------+
```

---

## 2. Màn hình 2: Arena Topic 07 (`/topic/07` Thống kê mô tả)

### 2.1. Desktop Wireframe (1440 × 900 px — Split 35% / 65%)

```text
+---------------------------------------------------------------------------------------------------------------------------------------------------+
|  [<- Về Dashboard]  |  Khối I > Topic 07: Thống kê mô tả  |  [Badge: Bắt buộc]  |  [Lưu cục bộ: Đã lưu v]  [Tài liệu đọc thêm (2) >]               |
+---------------------------------------------------------------------------------------------------------------------------------------------------+
|  NHIỆM VỤ: Nhận diện độ lệch phân phối, so sánh Mean/Median khi có ngoại lai, và chọn quy ước độ phân tán mẫu (ddof=1) chính xác                 |
+-------------------------------------------------------------------+-------------------------------------------------------------------------------+
|  KNOWLEDGE DECK (~35% Chiều rộng - Min 320px)                     |  INTERACTIVE LAB STAGE (~65% Chiều rộng - Min 500px)                          |
|  +-------------------------------------------------------------+  |  MÔ PHỎNG PHÂN PHỐI & NGOẠI LAI (PARAMETER_SIMULATOR)                          |
|  | Tab: [Bản chất]  [Công cụ]  [Bẫy lỗi]  [Thực hành]          |  |  +-------------------------------------------------------------------------+  |
|  +-------------------------------------------------------------+  |  | BIỂU ĐỒ DOT PLOT & HISTOGRAM (Cập nhật thời gian thực)                      |  |
|  | NGUYÊN TẮC TRUNG TÂM & ĐỘ LỆCH                                |  |  |   Dữ liệu gốc: [ 2, 3, 3, 4, 8 ]  -> Thay thế phần tử 8 thành 80:          |  |
|  |                                                             |  |  |   Tập mới (N vẫn là 5): [ 2, 3, 3, 4, 80 ]                                  |  |
|  | 1. Mean (Trung bình): Nhạy cảm vì tính tổng tất cả giá trị. |  |  |   .    :    .    .                                                  *      |  |
|  |                                                             |  |  |  +----+----+----+----+----+------------------------------------------+----+  |  |
|  | 2. Median (Trung vị): Vững vàng (robust) vì dựa vào vị trí  |  |  |  0    10   20   30   40                                         80   90 |  |
|  |    chính giữa sau sắp xếp, không bị kéo bởi giá trị cực đoan.|  |  |  [Trực quan: Mean vọt lên 18.4 lệch phải; Median giữ nguyên 3.0 tại chỗ]   |  |
|  |                                                             |  |  +-------------------------------------------------------------------------+  |
|  | 3. Quy ước ddof cho độ phân tán:                            |  |  BẢNG SỐ LIỆU ĐỐI CHIẾU (ACCESSIBLE DATA TABLE)                                |
|  |    - Mẫu (Sample std s): ddof=1 (mẫu số N - 1 hiệu chỉnh)   |  |  +----------------+----------------+----------------+---------------------+  |
|  |    - Tổng thể (Pop std σ): ddof=0 (mẫu số N)                |  |  | Chỉ số thống kê| Trước biến đổi | Sau khi đổi 80 | Biến thiên          |  |
|  |                                                             |  |  +----------------+----------------+----------------+---------------------+  |
|  | VÍ DỤ CHUẨN:                                                |  |  | Cỡ mẫu (N)     | 5              | 5              | Giữ nguyên 5 mẫu    |  |
|  | Gốc: [2, 3, 3, 4, 8]  -> Mean = 4.0, Median = 3.0           |  |  | Mean (TB)      | 4.000          | 18.400         | +14.400 (Tăng mạnh) |  |
|  | Sau đổi 80:           -> Mean = 18.4, Median = 3.0          |  |  | Median (TV)    | 3.000          | 3.000          | 0.000 (Vững vàng)   |  |
|  |                                                             |  |  | Phương sai s²  | 5.500 (ddof=1) | 1186.300(ddof=1| +1180.800 (Rất lớn)|  |
|  | [Toán học] ddof=1 dùng mẫu số N-1 cho phương sai mẫu;       |  |  | Std mẫu (s)    | 2.345 (ddof=1) | 34.443 (ddof=1)| +32.098 (s=sqrt(s²))|  |
|  | độ lệch chuẩn mẫu s = sqrt(s²), không là ước lượng không chệch|  |  +----------------+----------------+----------------+---------------------+  |
|  |                                                             |  |  ĐIỀU KHIỂN THAM SỐ (HỖ TRỢ Ô NHẬP SỐ BÀN PHÍM)                                |
|  | [!] Khám phá xong, người học sẽ làm câu hỏi đánh giá độc lập|  |  Giá trị ngoại lai (thay thế phần tử cuối):                                    |
|  |     trên bộ dữ liệu mới để nhận điểm Bản chất.              |  |  [ Thanh trượt: ---------o--------- ]  Ô nhập số: [ 80 ]                       |
|  |                                                             |  |  Chế độ phương sai:  (x) Mẫu (ddof=1)    ( ) Tổng thể (ddof=0)                 |
|  |                                                             |  |  [ Đặt lại mặc định ]   [ Hoàn tác ]                                           |
+-------------------------------------------------------------------+-------------------------------------------------------------------------------+
|  THANH ĐIỀU HƯỚNG TRỤ CỘT VÀ NỘP BÀI (PILLAR PROGRESSION RAIL & SUBMIT BAR)                                                                       |
|  [v] 1. Bản chất (3/3)  [v] 2. Công cụ (2/2)  [v] 3. Bẫy lỗi (2/2)  [ ] 4. Thực hành (0/2) | Tiến độ: 3/4 Trụ cột đạt (Chưa DONE)                |
|  [ Thông báo: Đã đạt 3/4 Trụ cột. Cần vượt qua 2 thử thách Thực hành để hoàn thành chủ đề. ]        | [ NỘP BÀI THỰC HÀNH HIỆN TẠI -> ]            |
+---------------------------------------------------------------------------------------------------------------------------------------------------+
|  [CỔNG BAO PHỦ NGUỒN] Topic 07 chỉ DONE khi bao phủ đủ: Mode, Variance, Std, Sample/Pop, Quantile, IQR, Skew, Kurtosis, Thang đo & Thực hành.     |
+---------------------------------------------------------------------------------------------------------------------------------------------------+
```

### 2.2. Tablet Wireframe (768 × 1024 px — Panel Collapse Mode)

```text
+-----------------------------------------------------------------------------+
| [<- Dashboard] | Topic 07: Thống kê mô tả | [Bắt buộc] | [Tài liệu đọc >]   |
+-----------------------------------------------------------------------------+
| [v] KNOWLEDGE DECK: Bản chất Mean vs Median (Nhấn để thu gọn / mở rộng)     |
| (Khi thu gọn chỉ chiếm 44px chiều cao, nhường không gian cho Stage)         |
+-----------------------------------------------------------------------------+
| INTERACTIVE LAB STAGE                                                       |
| +-------------------------------------------------------------------------+ |
| | HISTOGRAM & DOT PLOT                                                    | |
| | Tập gốc: [ 2, 3, 3, 4, 8 ] -> Đổi phần tử cuối thành: [ 80 ] (N=5)      | |
| |   .  :  .  .                                                        *   | |
| +-------------------------------------------------------------------------+ |
| BẢNG SỐ LIỆU ĐỐI CHIẾU                                                      |
| +--------------------+--------------------+--------------------+            |
| | Chỉ số             | Trước đổi          | Sau khi đổi 80     |            |
| +--------------------+--------------------+--------------------+            |
| | Mean (Trung bình)  | 4.000              | 18.400             |            |
| | Median (Trung vị)  | 3.000              | 3.000              |            |
| | Std mẫu (ddof=1)   | 2.345              | 34.443             |            |
| +--------------------+--------------------+--------------------+            |
|                                                                             |
| ĐIỀU KHIỂN THAM SỐ                                                          |
| Kéo Outlier: [ ------o----- ]  Nhập số: [ 80 ]  | Quy ước: [(x) Mẫu ddof=1] |
| [ Đặt lại mặc định ]   [ Hoàn tác ]                                         |
+-----------------------------------------------------------------------------+
| THANH TRỤ CỘT NỘP BÀI (STICKY BOTTOM)                                       |
| Trụ cột: [v] Bản chất (3/3) [v] Công cụ (2/2) [v] Bẫy (2/2) [ ] Thực hành(0/2) | Tiến độ: 3/4 Đạt |
| [ NỘP BÀI THỰC HÀNH (Chiều cao 48px, Toàn màn hình) -> ]                    |
+-----------------------------------------------------------------------------+
```

### 2.3. Mobile Wireframe (360 × 800 px — Single Column, Sticky Submit)

```text
+------------------------------------+
| [<-] Topic 07: Thống kê   [Docs(2)]|
+------------------------------------+
| NHIỆM VỤ                           |
| Phân biệt Mean/Median khi có       |
| outlier & chọn ddof=1 cho mẫu.     |
+------------------------------------+
| TAB: [Deck] [(x) Stage] [Pillars]  |
+------------------------------------+
| PHÒNG THÍ NGHIỆM TRỰC QUAN         |
| DOT PLOT (Khu vực cuộn có nhãn)    |
| <- [ . : . .                   * ]->|
|                                    |
| SỐ LIỆU ĐỐI CHIẾU (N=5)            |
| +-------------+-------+-------+    |
| | Chỉ số      | Gốc   | Đổi 80|    |
| +-------------+-------+-------+    |
| | Mean (TB)   | 4.0   | 18.4  |    |
| | Median (TV) | 3.0   | 3.0   |    |
| | Std (ddof=1)| 2.35  | 34.44 |    |
| +-------------+-------+-------+    |
|                                    |
| ĐIỀU KHIỂN (Vùng chạm >= 44px)     |
| Thay đổi giá trị ngoại lai:        |
| [ - 10 ]  [ 80 ] (nhập số) [ + 10 ]|
| Quy ước phân tán mẫu:              |
| [ (x) Mẫu ddof=1 ]  [ ( ) Tổng thể]|
|                                    |
| [ Đặt lại ]        [ Hoàn tác ]    |
|                                    |
| (Khoảng đệm an toàn pb-28 đáy trang)|
+------------------------------------+
| THANH NỘP BÀI GHIM ĐÁY CỐ ĐỊNH     |
| Trụ cột: [v]3/3 [v]2/2 [v]2/2 [ ]0/2 |
| [ NỘP BÀI THỰC HÀNH (Cao 48px) -> ]|
+------------------------------------+
```

---

## 3. Màn hình 3: Drawer "Nguồn & Học sâu" (FR-11/15) — Đối chiếu AT-31/32

> [!NOTE] Phân định vai trò
> Drawer tra cứu học liệu là tính năng hỗ trợ **FR-11** (Gợi ý và nguồn tra cứu) và **FR-15** (Kiến thức tổng hợp, không gây rối vì nguồn ngoài). Yêu cầu **AT-31** quy định toàn bộ bài học có thể hoàn thành khép kín trong ứng dụng mà không cần mở nguồn ngoài. Yêu cầu **AT-32** quy định tính nhất quán về thuật ngữ, ký hiệu, đơn vị và quy ước đo lường (như ddof) xuyên suốt toàn bộ các chủ đề theo Registry dùng chung.

### 3.1. Drawer Wireframe khi mở từ góc phải màn hình Desktop/Tablet

```text
+---------------------------------------------------------------+
|  NGUON QUY CHIEU VA DOC SAU                           [Dong X]|
+---------------------------------------------------------------+
|  [Badge: HOC LIEU MO RONG - TUY CHON]                         |
|  Ban da co du kien thuc trong bai de hoan thanh 4 Pillar.     |
|  Tai lieu duoi day danh cho nguoi muon tim hieu sau them.   |
|                                                               |
|  TANG 1: TAI LIEU CHON LOC PHU HOP NHAT (TOI DA 1-2 NGUON)    |
|  +---------------------------------------------------------+  |
|  | [Icon Web] NumPy Official Reference: np.std & ddof      |  |
|  | Nguon: numpy.org (Phien ban 1.26 / 2.x)                 |  |
|  | Ly do doc: Giai thich tai sao mac dinh cua NumPy la     |  |
|  | ddof=0 trong khi pandas mac dinh la ddof=1.             |  |
|  | [ Mo tai lieu NumPy trong tab moi -> ]                  |  |
|  +---------------------------------------------------------+  |
|  +---------------------------------------------------------+  |
|  | [Icon Web] NIST Engineering Statistics: Robust Measures |  |
|  | Nguon: itl.nist.gov                                     |  |
|  | Ly do doc: So sanh toan hoc giua Median, Trimmed Mean   |  |
|  | va IQR khi du lieu bi lech nang (skewed).               |  |
|  | [ Mo tai lieu NIST trong tab moi -> ]                   |  |
|  +---------------------------------------------------------+  |
|                                                               |
|  TANG 2: NGUON GOC VA ATTRIBUTION                             |
|  [v] Nhan de xem nguon goc bien soan giao trinh               |
|  - Tai lieu goc: Lo trinh Data Science 100 muc chi tiet       |
|  - Vi tri quy chieu XML: paragraph p0331                      |
|  - Muc uu tien nguon: Bat buoc (Fresher/Junior Core)          |
|  - Ban quyen & Dinh danh: DS-100 Internal Curated Corpus      |
+---------------------------------------------------------------+
```

---

## 4. Màn hình 4: Cài đặt, Trợ năng & Sao lưu (`/settings`)

### 4.1. Desktop Wireframe (1440 × 900 px)

```text
+---------------------------------------------------------------------------------------------------------------------------------------------------+
|  [<- Ve Dashboard]  |  CAI DAT, TRO NANG & QUAN LY TIEN TRINH                                                                                    |
+---------------------------------------------------------------------------------------------------------------------------------------------------+
|  1. THIET LAP TRO NANG & GIAO DIEN (ACCESSIBILITY & DISPLAY)                                                                                      |
|  +---------------------------------------------------------------------------------------------------------------------------------------------+  |
|  | Che do giam chuyen dong (Reduced Motion):     [ (x) Tu dong theo he dieu hanh ]  [ ( ) Bat ]  [ ( ) Tat ]                                    |  |
|  | Che do hien thi bang so lieu kem bieu do:     [ (x) Luon hien thi bang du lieu chi tiet duoi bieu do ]                                      |  |
|  | Kich thuoc chu & Do tuong phan cao:           [ (x) Mac dinh WCAG AA (Toi thieu 4.5:1) ]  [ ( ) Tuong phan sieu cao 7:1 ]                     |  |
|  +---------------------------------------------------------------------------------------------------------------------------------------------+  |
|                                                                                                                                                   |
|  2. TRANG THAI BO NHO CUC BO (STORAGE DIAGNOSTICS)                                                                                                |
|  +---------------------------------------------------------------------------------------------------------------------------------------------+  |
|  | Trang thai luu tru: [emerald] HOAT DONG TOT (localStorage kha dung)                                                                        |  |
|  | Dung lượng sử dụng: Tùy trình duyệt (Hiện dùng ~14.2 KB)  |  Số bằng chứng: 4 bằng chứng hợp lệ                              |  |
|  | Bài hoàn thành: 1 chủ đề (Topic 07)  |  Phiên bản Schema: v1  |  Mã phiên bản giáo trình: [Hiển thị khi nạp dữ liệu]           |  |
|  +---------------------------------------------------------------------------------------------------------------------------------------------+  |
|                                                                                                                                                   |
|  3. SAO LUU & KHOI PHUC TIEN DO (BACKUP & RESTORE - FR-09)                                                                                        |
|  +---------------------------------------------------------------------+  +-------------------------------------------------------------------+  |
|  | XUAT FILE SAO LUU (EXPORT)                                          |  | NHAP FILE KHOI PHUC (IMPORT)                                      |  |
|  | Tai toan bo tien trinh va bang chung hoc tap ra file JSON an toan. |  | Keo tha file ds100_progress_*.json vao day de phuc hoi tien do.   |  |
|  | File khong chua secret, ma doc hoac thong tin nhay cam.             |  | Gioi han kich thuoc: Toi da 1 MB. Tu dong kiem thu lai doc lap.   |  |
|  |                                                                     |  |                                                                   |  |
|  | [ XUAT TIEN DO (JSON EXPORT) -> ]                                   |  | [ CHON FILE TU MAY TINH... ]                                      |  |
|  +---------------------------------------------------------------------+  +-------------------------------------------------------------------+  |
+---------------------------------------------------------------------------------------------------------------------------------------------------+
```

### 4.2. Modal Wireframe: Xem trước Hợp nhất Tiến độ (Merge Preview Modal)

```text
+---------------------------------------------------------------------------------------------+
|  XAC NHAN KHOI PHUC TIEN DO HOC TAP (IMPORT PREVIEW)                                [Huỷ X] |
+---------------------------------------------------------------------------------------------+
|  Thong tin file nhan duoc: ds100_progress_20261114.json (Kich thuoc: 18.4 KB - Hop le)      |
|                                                                                             |
|  KET QUA KIEM THU LAI DOC LAP (RE-EVALUATION AUDIT):                                        |
|  +-------------------------------------+-------------------------------------------------+  |
|  | Chi muc kiem tra                    | Ket qua danh gia                                |  |
|  +-------------------------------------+-------------------------------------------------+  |
|  | Phien ban Schema & Hash giao trinh  | [v] Tuong thich hoan toan voi ban cai dat       |  |
|  | Bang chung hop le duoc xac thuc     | [v] 4 / 4 Evidence pass qua Evaluator doc lap   |  |
|  | Chu de dat chuan DONE sau danh gia  | [v] 1 Chu de: Topic 07 (Thong ke mo ta)         |  |
|  | Truong isDone tu y ghi them         | [!] 0 (He thong bo qua toan bo cờ tu phong)     |  |
|  | Xung dot ban nhap (Draft conflicts) | Khong co xung dot                               |  |
|  +-------------------------------------+-------------------------------------------------+  |
|                                                                                             |
|  CHON PHUONG THUC HOP NHAT:                                                                 |
|  (x) Hop nhat an toan (Atomic Union Merge - Khuyen nghi):                                   |
|      Gop bang chung moi vao tien do hien tai, giu nguyen cac bai da hoc tren may nay.       |
|  ( ) Ghi de hoan toan (Clean Replace):                                                      |
|      Thay the toan bo tien trinh may nay bang du lieu tu file sao luu.                      |
|                                                                                             |
|  [ Huỷ bo - Khong thay doi ]                  [ XAC NHAN HOP NHAT VA KHOI PHUC TIEN DO -> ] |
+---------------------------------------------------------------------------------------------+
```
