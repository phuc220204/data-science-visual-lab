> **Chuẩn hiện hành — 14/11/2026:** người dùng đã duyệt HTML light theme + Be Vietnam Pro. Áp dụng [LIGHT_UI_HANDOFF](LIGHT_UI_HANDOFF.md); các phần dark/cyberpunk và số liệu storyboard bên dưới là lịch sử, không dùng để triển khai UI mới. Quy tắc nội dung/chấm bài vẫn giữ nguyên.

# Danh mục và trạng thái thành phần giao diện — DS-100 Visual Lab (Component States)

Tài liệu kiểm kê chi tiết toàn bộ các thành phần giao diện (UI Inventory), ma trận trạng thái (State Matrix) từ lúc tải trang, thao tác, giải sai, gợi ý đến khi hoàn thành, cùng hướng dẫn tương tác bàn phím (Keyboard/ARIA) và cảm ứng (Touch) cho DS-100 Visual Lab.

---

## Danh mục thành phần (UI Inventory)

1. **Header & Mastery HUD:** Thanh điều hướng trên cùng & Bảng điều khiển năng lực tổng thể.
2. **Continue Learning Card:** Thẻ hành động đề xuất tiếp theo (Recommended Next Action).
3. **Filter & Search Bar:** Bộ lọc 3 tầng ưu tiên (`Bắt buộc`, `Nên biết`, `Nâng cao`) và ô tìm kiếm.
4. **Topic Card (Map / List View):** Thẻ bài học đại diện cho từng chủ đề trong 9 Khối kiến thức.
5. **Knowledge Deck:** Bảng lý thuyết tổng hợp bên trái Arena (Bản chất, Công cụ, Bẫy lỗi, Thực hành).
6. **Parameter Simulator Stage (Topic 07):** Sân chơi mô phỏng thống kê, phân phối và ngoại lai (Outlier).
7. **Tooling Builder:** Bộ ghép thẻ hàm, tham số và xem trước kết quả dữ liệu.
8. **Pitfall Detective:** Bảng chẩn đoán bẫy thực chiến, tìm dòng sai, giải thích nguyên nhân và sửa lỗi.
9. **Minimum Practice Workspace:** Khu vực thực hành chuyển giao (Transfer Task) và chạy thẩm định.
10. **Pillar Navigation Rail & Submit Bar:** Thanh theo dõi 4 trụ cột và nút nộp lời giải snapshot.
11. **Reference & Deep Dive Drawer (AT-31/32):** Ngăn trượt tra cứu tài liệu học sâu và nguồn quy chiếu.
12. **Persistence Warning Banner & Storage Diagnostics:** Cảnh báo chế độ bộ nhớ tạm & lỗi lưu trữ.
13. **Import/Export Modal & Merge Preview:** Hộp thoại sao lưu, kiểm tra độc lập và hợp nhất tiến trình.

---

## Ma trận trạng thái chi tiết theo thành phần

### 1. Header & Mastery HUD

Thành phần hiển thị danh tính hệ thống, tìm kiếm nhanh và bảng chỉ số năng lực cốt lõi.

| Trạng thái | Biểu hiện giao diện (Visual & Styling) | Phản hồi hành vi & Kỹ thuật | Trợ năng (ARIA / Keyboard) |
|---|---|---|---|
| **Loading / Skeleton** | Các ô HUD hiển thị khung xám nhấp nháy nhẹ (`animate-pulse bg-slate-800 rounded-md`), chiều cao 48px cố định. | Tuyệt đối không hiển thị số giả (như `0/100` hay `--%`) trước khi Zustand store hydrate xong từ `localStorage`. | `aria-busy="true"`, `aria-label="Đang tải dữ liệu tiến độ"` |
| **Hydrated / Idle** | Hiển thị 4 chỉ số sắc nét: `Đã vững: X/100` (Emerald-400), `Cốt lõi: Y/41` (Amber-400), `Đã phát hành: N` (Cyan-400), `Đang học: Z` (Slate-300). | Đọc dữ liệu từ selector thuần; không làm tròn bừa bãi. | `role="region"`, `aria-label="Thống kê tiến độ học tập"` |
| **Memory-only Mode** | Thêm huy hiệu cảnh báo màu Vàng (`bg-yellow-950/60 text-yellow-400 border border-yellow-500`): "Chế độ bộ nhớ tạm". | Kích hoạt khi `isStorageAvailable === false` hoặc gặp `QuotaExceededError`. | `aria-live="polite"`, cảnh báo bằng giọng đọc hỗ trợ màn hình |
| **Search Active** | Ô tìm kiếm mở rộng nhẹ viền Cyan-400 khi bấm `Ctrl+K` hoặc click chuột. | Lọc kết quả theo thời gian thực (debounce 150ms). | `aria-expanded="true"`, `role="combobox"` |

---

### 2. Continue Learning Card (Thẻ hành động đề xuất tiếp theo)

Thực thi yêu cầu của [EDITORIAL_GUIDE](../EDITORIAL_GUIDE.md): giảm tải nhận thức bằng cách luôn đưa ra **một hành động tốt nhất tiếp theo**, không để người học bối rối giữa hàng chục lựa chọn.

| Trạng thái | Biểu hiện giao diện | Phản hồi hành vi | Trợ năng / Tương tác |
|---|---|---|---|
| **Empty (Người mới bắt đầu)** | Hiển thị lời chào: "Bắt đầu hành trình Data Science". Thẻ đề xuất duy nhất: **Topic 07: Thống kê mô tả** (Bài học nền tảng đã phát hành trong M1). | Nút CTA to bản: "Bắt đầu bài học đầu tiên (Topic 07) ->". | Tiêu điểm tự động khi dùng bàn phím duyệt trang chủ. |
| **In Progress (Đang học dở)** | Hiển thị bài học tương tác gần nhất: "Đang học: Topic 07". Tiến độ cụ thể: `3/4 Thử thách đạt`. Nút CTA: "Tiếp tục bài thực hành ->". | Bấm nút sẽ chuyển thẳng vào `/topic/07?pillar=practice`. | Nhãn nút nêu rõ đích đến cụ thể. |
| **All Available Done** | Khi đã hoàn thành toàn bộ bài đã phát hành (Topic 07 DONE): Thẻ chúc mừng nhẹ nhàng, nút CTA đề xuất: "Ôn tập biến thể mới Topic 07" hoặc "Xem mục tiêu Topic 08". | Giữ động lực học tập, không hiển thị trạng thái cụt (dead-end). | `aria-live="polite"` |
| **Stale Revision Alert** | Nếu cấu trúc bài học vừa được cập nhật phiên bản mới: Thẻ hiển thị ghi chú: "Topic 07 vừa cập nhật bài kiểm tra. Bạn có thể làm lại phần Thực hành để cập nhật bằng chứng mới." | Cho phép bắt đầu lại biến thể mới mà không xóa lịch sử cũ. | Cảnh báo rõ ràng lý do yêu cầu làm lại. |

---

### 3. Filter & Search Bar (Bộ lọc 3 tầng & Tìm kiếm)

| Trạng thái | Biểu hiện giao diện | Phản hồi hành vi | Trợ năng / Tương tác |
|---|---|---|---|
| **Preset "Cốt lõi" (Mặc định)** | Nút chip `[ (x) Cốt lõi (41) ]` sáng màu Amber-400 nền `bg-amber-950/40`. Danh sách chỉ hiện 41 bài Bắt buộc. | Lọc tức thì trên client. Cập nhật URL query `?tier=core`. | Phím Mũi tên trái/phải để chuyển qua lại giữa các chip (`role="radiogroup"`). |
| **Preset "Mở rộng"** | Chip `[ (x) Mở rộng (74) ]` sáng màu Sky-400. Danh sách hiện 41 Bắt buộc + 33 Nên biết. | Cập nhật URL query `?tier=expand`. | `aria-checked="true"` |
| **Preset "Toàn bộ"** | Chip `[ (x) Toàn bộ (100) ]` sáng màu Slate-100. Hiển thị đủ 100 chủ đề qua 9 Khối. | Cập nhật URL query `?tier=all`. | `aria-checked="true"` |
| **Empty Search Results** | Khung hiển thị: "Không tìm thấy chủ đề nào khớp với từ khóa '[từ_khóa]' trong bộ lọc hiện tại." | Cung cấp nút bấm ngay dưới: "Xóa tìm kiếm và hiện lại danh sách". | Focus chuyển đến nút xóa khi kết quả rỗng. |

---

### 4. Topic Card (Thẻ chủ đề trên bản đồ 9 Khối)

| Trạng thái | Biểu hiện giao diện | Phản hồi hành vi | Trợ năng / Tương tác |
|---|---|---|---|
| **Published & Not Started** | Viền Slate-700, Badge `Đã phát hành` màu Cyan, Badge `Bắt buộc` màu Amber. Nút bấm: "Vào phòng thí nghiệm ->". | Click mở trang Arena `/topic/[id]`. | Nhấn phím Enter/Space để kích hoạt. |
| **Published & In Progress** | Viền Cyan-500/50, Thanh tiến độ hiện rõ: `X / 4 Thử thách đạt`. Nút bấm: "Học tiếp bài này ->". | Giữ nguyên bản nháp người học đang làm dở. | Đọc rõ số pillar còn thiếu: "Đã đạt X trên 4". |
| **Published & DONE** | Viền Emerald-500/60, Nền `bg-emerald-950/20`, Icon check tròn màu Emerald-400, Huy hiệu `[DONE] 4/4 Pillar`. | Nút bấm đổi thành: "Ôn tập lại biến thể mới". Không cho phép bấm nút để toggle bỏ DONE. | Thông báo trạng thái: "Đã hoàn thành chủ đề". |
| **Planned (Đang biên soạn)** | Viền Slate-800 mờ, Badge xám `Đang biên soạn`, Icon `Hammer`. Nút bấm: "Xem mục tiêu bài học". | Tuyệt đối KHÔNG có nút "Bắt đầu học" hoặc mở game rỗng. Bấm mở Drawer xem mục tiêu nguồn XML. | Đọc rõ: "Bài học đang biên soạn, xem trước mục tiêu". |
| **Prerequisite Locked** | Viền Slate-800, Icon Khóa `Lock` màu Slate-400, Huy hiệu `prerequisite_locked`. | Bấm vào mở Thông báo điều kiện nền, nêu rõ tên bài cần học trước và lý do sư phạm. | `aria-disabled="true"`, giải thích lý do khóa qua `aria-describedby`. |

---

### 5. Knowledge Deck (Bảng lý thuyết tích hợp ~35% Arena)

| Trạng thái | Biểu hiện giao diện | Phản hồi hành vi | Trợ năng / Tương tác |
|---|---|---|---|
| **Tab Bản chất (Essence)** | Hiển thị cơ chế toán học cốt lõi, ví dụ số chuẩn `[2,3,3,4,8]`, giải thích Mean vs Median. | Thao tác chọn concept làm đổi tiêu điểm minh họa trên Stage mà không làm mất bài làm. | Phím Mũi tên để duyệt qua lại giữa các tab (`role="tablist"`). |
| **Tab Công cụ (Tooling)** | Hiển thị các thẻ hàm: `Series.median()`, `Series.std(ddof=1)`. Kèm giải thích tham số và ví dụ input/output. | Cho phép click hoặc kéo thẻ vào Stage khi ở thử thách Tooling. | Thẻ hàm có thể kích hoạt bằng bàn phím. |
| **Tab Bẫy lỗi (Pitfall)** | Trình bày tình huống sai lầm kinh điển: "Áp dụng quy tắc 68-95-99.7 cho dữ liệu lệch" kèm đồ thị phản ví dụ. | Nút "Thử kịch bản sai" đẩy dữ liệu mẫu vào Stage để người học tự quan sát hậu quả. | Đọc rõ cảnh báo bẫy thực chiến. |
| **Tab Thực hành (Practice)** | Mô tả nhiệm vụ thực hành tối thiểu trích xuất từ nguồn và tiêu chuẩn chấm (Rubric). | Không bao giờ lộ đáp án giải sẵn trong phần mô tả. | Bố cục dạng danh sách tiêu chí rõ ràng. |
| **Collapsed (Trên Tablet)** | Thu gọn thành thanh ngang cao 44px có tiêu đề và nút mũi tên mở rộng. | Nhấp hoặc nhấn Space để trượt mở rộng bảng đọc mà không làm che mất khu vực thực hành. | `aria-expanded="false/true"`, hỗ trợ phím Escape để thu gọn. |

---

### 6. Parameter Simulator Stage (Topic 07: Thống kê mô tả)

| Trạng thái | Biểu hiện giao diện | Phản hồi hành vi | Trợ năng / Tương tác |
|---|---|---|---|
| **Initial / Default State** | Dữ liệu gốc: `[2, 3, 3, 4, 8]` (N=5). Dot Plot hiển thị 5 điểm tập trung. Bảng số liệu: Mean=4.0, Median=3.0, Phương sai mẫu s²=5.5 (mẫu số N-1=4), Std mẫu s=2.345 (s=sqrt(s²)). | Sẵn sàng tiếp nhận thao tác thay thế phần tử cuối từ người học. | Bảng số liệu có cấu trúc `<table>` ngữ nghĩa đầy đủ. |
| **Slider Active / Dragging** | Thay thế phần tử cuối 8 thành 80: tập `[2, 3, 3, 4, 80]` (N vẫn là 5 quan sát). Dot Plot dãn rộng. Mean vọt lên 18.4, Median giữ nguyên 3.0, Phương sai mẫu s² vọt lên 1186.3, Std mẫu s vọt lên 34.443. | Số liệu trên Bảng thay đổi đồng bộ theo thời gian thực (tabular-nums). ddof=1 dùng mẫu số N-1 cho phương sai mẫu; độ lệch chuẩn là căn bậc hai của phương sai mẫu, không khẳng định std là không chệch. | Ô nhập số bên cạnh nhận giá trị đồng thời; thông báo tóm tắt qua `aria-live`. |
| **Keyboard Direct Input** | Ô nhập số nhận giá trị trực tiếp: `[ 80 ]`. Phím mũi tên lên/xuống tăng giảm từng bước 1 đơn vị. | Cập nhật đồ thị và bảng số liệu ngay khi rời ô (blur) hoặc nhấn Enter. | Ô input có nhãn `aria-label="Giá trị ngoại lai Outlier"`. |
| **Ddof Toggle State** | Người học chuyển giữa `(x) Mẫu (ddof=1)` và `( ) Tổng thể (ddof=0)`. | Bảng số liệu cập nhật tức thì: Std đổi giữa 34.443 (chia N-1) và 30.803 (chia N cho tổng thể). | `role="radiogroup"`, thông báo rõ sự khác biệt của công thức. |
| **Reset / Undo** | Nút "Đặt lại" đưa dữ liệu về `[2, 3, 3, 4, 8]`. Nút "Hoàn tác" quay lại bước thao tác trước đó. | Khôi phục trạng thái mô phỏng; KHÔNG xóa các bằng chứng thử thách đã hoàn thành trước đó! | Phím tắt: `Ctrl+Z` cho hoàn tác. |
| **Explore vs Assess Gate** | Thao tác kéo slider ở phần hướng dẫn giúp trực quan hóa cơ chế, KHÔNG tự cấp điểm pass. | Sau khi quan sát, người học phải hoàn thành một câu hỏi đánh giá độc lập với bộ dữ liệu mới để nhận bằng chứng Bản chất. | Tiêu điểm tự động dẫn đến bài đánh giá độc lập. |

---

### 7. Tooling Builder (Bộ ghép công cụ theo ngữ cảnh)

| Trạng thái | Biểu hiện giao diện | Phản hồi hành vi | Trợ năng / Tương tác |
|---|---|---|---|
| **Palette Idle** | Danh sách thẻ hàm có sẵn: `Series.mean()`, `Series.median()`, `Series.std()`, `df.describe()`. | Người học có thể dùng chuột kéo hoặc dùng phím bấm chọn thẻ để đưa vào vùng thực thi. | Mỗi thẻ là một button độc lập với phím Tab. |
| **Card Selected / In Slot** | Thẻ được đưa vào ô lựa chọn. Hiển thị ô cấu hình tham số: ví dụ chọn tham số `ddof = [ 1 v ]`. | Khu vực Preview hiển thị bảng dữ liệu trước và sau khi áp dụng hàm. | Phím Space để nhấc thẻ, phím Mũi tên để di chuyển vào slot. |
| **Context Mismatch Error** | Chọn sai hàm (ví dụ chọn `Series.mean()` cho dữ liệu có Outlier nặng khi bài yêu cầu tóm tắt trung tâm điển hình). | Thẻ viền đỏ Rose-500, hiện thông báo chẩn đoán: "Hàm mean() bị lệch mạnh bởi giá trị 80. Hãy chọn hàm đo lường vững vàng hơn." | Phản hồi lỗi cụ thể, không chỉ báo sai bằng màu sắc đơn thuần. |

---

### 8. Pitfall Detective (Chẩn đoán bẫy thực chiến)

| Trạng thái | Biểu hiện giao diện | Phản hồi hành vi | Trợ năng / Tương tác |
|---|---|---|---|
| **Scenario Presented** | Hiển thị đoạn mã hoặc báo cáo phân tích áp dụng quy tắc 68-95-99.7 cho phân phối lệch. | Người học có thể dùng chuột hoặc phím chọn dòng nghi ngờ có vấn đề. | Các dòng có thể chọn nhận focus (`tabindex="0"`). |
| **Single Line Selected** | Dòng mã được viền vàng Amber. Tuyệt đối CHƯA cấp pass cho người học! | Hiển thị tiếp 2 câu hỏi trắc nghiệm chẩn đoán: (1) Bản chất sai phạm là gì? (2) Phương án sửa đúng là gì? | Phải thỏa mãn cả 3 yếu tố mới tính là phát hiện bẫy thành công. |
| **Incomplete Submission** | Người học chỉ chọn dòng mà không chọn phương án sửa hoặc chọn sai lý do. | Báo lỗi: "Bạn đã định vị đúng vị trí nhưng lý do chẩn đoán chưa chính xác. Hãy kiểm tra lại giả định phân phối chuẩn." | Phản hồi mang tính hướng dẫn, cho phép thử lại tức thì. |
| **Pitfall Solved** | Chọn đúng dòng + Chọn đúng lý thuyết không thỏa + Chọn đúng phương án thay thế (Quantile / IQR). | Đoạn mã hiển thị so sánh Before / After trực quan. Bằng chứng Pillar 3 được cấp. | Đọc thông báo: "Đã khắc phục bẫy lỗi thành công". |

---

### 9. Minimum Practice Workspace (Thực hành tối thiểu & Chuyển giao)

| Trạng thái | Biểu hiện giao diện | Phản hồi hành vi | Trợ năng / Tương tác |
|---|---|---|---|
| **Transfer Dataset Loaded** | Tải dataset mới: Năng suất 2 ca làm việc chi nhánh (Ca 1: đều đặn, Ca 2: có 1 cá nhân năng suất đột biến 120 sp). | Đảm bảo người học không học vẹt kết quả từ ví dụ tutorial ban đầu. | Bảng dữ liệu có tiêu đề cột và định dạng rõ ràng. |
| **Evaluating Snapshot** | Nút nộp bài hiển thị vòng xoay tải `Đang chấm điểm...`, vô hiệu hóa click lặp lại (debounce). | Snapshot dữ liệu được chuyển đến Evaluator thuần TypeScript chạy độc lập. | `aria-busy="true"`, thông báo đang thẩm định lời giải. |
| **Critical Invariant Failed** | Người học kết luận Ca 2 có năng suất điển hình cao hơn Ca 1 chỉ dựa vào Mean mà bỏ qua Median. | Hiển thị thông báo thất bại màu Rose-500: "Tiêu chí quan trọng chưa đạt: Median của Ca 1 (45) cao hơn Ca 2 (30). Ca 2 bị kéo ảo bởi 1 cá nhân ngoại lệ." | Nêu rõ tiêu chí thất bại và hậu quả nghiệp vụ thực tế. |
| **Practice Passed** | Thỏa mãn toàn bộ các điều kiện bất biến (Critical Invariants) và đạt điểm rubric ≥ 80%. | Cấp bằng chứng hợp lệ thứ 4. Hệ thống tự động kích hoạt chuyển Topic sang trạng thái `DONE`. | `aria-live="assertive"`, phát thông báo hoàn thành chủ đề. |

---

### 10. Pillar Navigation Rail & Submit Bar (Thanh nộp bài & Điều hướng 4 Trụ cột)

| Trạng thái | Biểu hiện giao diện | Phản hồi hành vi | Trợ năng / Tương tác |
|---|---|---|---|
| **0/4 đến 2/4 Pillar** | Các nốt pillar hiển thị rõ tiến độ thử thách con bắt buộc (ví dụ: Bản chất 1/3, Công cụ 1/2, Bẫy lỗi 1/2). Nút nộp bài: "Kiểm tra thử thách hiện tại ->". | Cho phép nộp snapshot của từng thử thách nhỏ đang làm để nhận bằng chứng thành phần. | `aria-valuemin="0"`, `aria-valuemax="4"`, `aria-valuenow="X"`. |
| **3/4 Pillar Achieved** | Hiển thị rõ các thử thách con hoàn thành: [v] Bản chất 3/3, [v] Công cụ 2/2, [v] Bẫy lỗi 2/2, [ ] Thực hành 0/2 (3/4 Trụ cột đạt). Nút nộp bài: "Nộp bài thực hành ->". | Tuyệt đối KHÔNG có nút "Đánh dấu hoàn thành" hoặc "Bỏ qua thực hành". | Cảnh báo rõ người học còn thiếu các thử thách thực hành (0/2) để đạt điều kiện mở khóa. |
| **4/4 Pillar Passed (DONE)** | Toàn bộ 4 nốt pillar chuyển sang màu xanh Emerald-400 kèm icon Check. Nút nộp bài đổi thành: "Hoàn tất chủ đề - Xem mục tiêu bài tiếp theo ->". | Domain selector cập nhật `isDone: true` chỉ khi đã hoàn thành toàn bộ thử thách bắt buộc và đạt cổng bao phủ nguồn. | Kích hoạt vùng thông báo hoàn thành nhẹ nhàng. |
| **Solution Revealed State** | Khi người học từng bấm "Xem lời giải" ở thử thách này: Nút nộp bài bị thay bằng: "Làm bài tương tự để nhận tiến độ ->". | Ngăn chặn việc nộp lại đáp án vừa chép; hệ thống chuyển sang biến thể hợp lệ từ tập biến thể tiền kiểm (Prevalidated Variants). | Nêu rõ lý do cần làm bài trên biến thể chưa xem lời giải. |

---

### 11. Reference & Deep Dive Drawer (FR-11/15: Ngăn trượt học sâu tùy chọn)

| Trạng thái | Biểu hiện giao diện | Phản hồi hành vi | Trợ năng / Tương tác |
|---|---|---|---|
| **Closed (Mặc định)** | Nằm ẩn ngoài mép phải màn hình (`translateX(100%)`). Nút mở trên Header hiển thị: `[ Tài liệu đọc thêm (2) > ]`. | Người học không bị phân tâm bởi các tài liệu bên ngoài; toàn bộ vòng học hoàn tất trong app (AT-31). | `aria-hidden="true"`. |
| **Opened (Tầng 1 - Chọn lọc)** | Trượt ra từ mép phải (chiếm 380px trên desktop, toàn màn hình trên mobile). Hiển thị tối đa 1-2 nguồn chính thức thích hợp nhất kèm lý do đọc. | Tiêu điểm bàn phím tự động chuyển vào nút "Đóng" của Drawer. Khóa cuộn trang chính bên dưới. Quy ước và thuật ngữ thống nhất với toàn giáo trình theo Registry (AT-32). Drawer là tiện ích mở rộng tùy chọn theo FR-11/15. | `role="dialog"`, `aria-modal="true"`, `aria-label="Tài liệu tham khảo chuyên sâu"`. |
| **Opened (Tầng 2 - Toàn bộ)** | Nhấp vào "Xem toàn bộ nguồn quy chiếu và bản quyền": Mở rộng danh sách trích dẫn đầy đủ (Mã đoạn Word XML p0331, bản quyền dữ liệu). | Giữ tính minh bạch nguồn gốc học liệu mà không làm rối người học cơ bản. | Phím Tab duyệt tuần tự qua các liên kết tài liệu. |
| **Dismissed / Closed** | Bấm nút X, bấm ra ngoài vùng mờ (backdrop), hoặc nhấn phím `Escape`. | Drawer trượt ẩn về bên phải. Tiêu điểm bàn phím lập tức trả về đúng nút bấm mở ban đầu. | Focus restoration chính xác 100%. |

---

### 12. Persistence Warning Banner & Storage Diagnostics

| Trạng thái | Biểu hiện giao diện | Phản hồi hành vi | Trợ năng / Tương tác |
|---|---|---|---|
| **Storage Healthy (Bình thường)** | Biểu tượng tick xanh nhỏ trên thanh Header: `Đã lưu cục bộ`. Chẩn đoán: Dung lượng tùy trình duyệt (hiện dùng ~14.2 KB). | Âm thầm tự động lưu mỗi khi có bằng chứng mới được phê duyệt. Không bịa đặt hạn mức 5MB cố định. | Tooltip đọc: "Dữ liệu được lưu an toàn trên trình duyệt này". |
| **Storage Error / Quota Exceeded** | Banner màu Vàng/Amber ghim cố định ở đầu màn hình: "CẢNH BÁO: Bộ nhớ trình duyệt bị khóa hoặc đã đầy. Dữ liệu sẽ mất khi đóng tab!" | Cung cấp nút bấm khẩn cấp ngay trên banner: `[ Xuất file sao lưu (JSON) ngay ]`. | `role="alert"`, giọng đọc màn hình thông báo tức thì. |
| **Multi-tab Conflict Modal** | Hộp thoại cảnh báo xuất hiện giữa màn hình: "Phát hiện tiến trình học tập vừa được cập nhật từ một cửa sổ khác." | Cho phép người học chọn: (1) "Tải lại để lấy dữ liệu mới nhất", hoặc (2) "Lưu bản nháp hiện tại ra file riêng". | Ngăn chặn việc ghi đè âm thầm làm mất bài làm dở. |

---

### 13. Import/Export Modal & Merge Preview Dialog

| Trạng thái | Biểu hiện giao diện | Phản hồi hành vi | Trợ năng / Tương tác |
|---|---|---|---|
| **File Drag & Drop Zone** | Vùng viền nét đứt Cyan-400 nhấp nháy nhẹ khi kéo file JSON vào: "Thả file ds100_progress_*.json vào đây". | Giới hạn dung lượng tối đa 1 MB. Kiểm tra phần mở rộng file trước khi đọc. | Cho phép chọn file qua phím bấm (`<input type="file">` ẩn có nhãn). |
| **Invalid File Error** | Banner đỏ: "File không hợp lệ: Sai cấu trúc dữ liệu tại dòng 14 hoặc mã băm không khớp. Tiến độ hiện tại được giữ nguyên 100%." | Tuyệt đối không xóa hay làm hỏng dữ liệu đang có trong store. | Đọc thông báo lỗi chi tiết cho người khiếm thị. |
| **Merge Preview Screen** | Hiển thị bảng kiểm định: (1) Số bằng chứng hợp lệ, (2) Số bài đạt chuẩn DONE thực sự (bỏ qua cờ tự chế), (3) Các bản nháp bị xung đột. | Cung cấp 2 lựa chọn: Hợp nhất an toàn (Atomic Union Merge) hoặc Ghi đè sạch (Clean Replace). | Nút "Xác nhận hợp nhất" chỉ sáng khi việc kiểm thử lại hoàn tất. |
| **Merge Success Notification** | Thông báo thành công màu xanh Emerald: "Đã khôi phục thành công 4 bằng chứng và 1 bài học DONE!" | Tự động làm mới giao diện và các chỉ số trên Mastery HUD ngay lập tức. | `aria-live="polite"`. |
