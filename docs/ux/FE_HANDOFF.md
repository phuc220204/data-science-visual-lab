> **Chuẩn hiện hành — 14/11/2026:** người dùng đã duyệt HTML light theme + Be Vietnam Pro. Áp dụng [LIGHT_UI_HANDOFF](LIGHT_UI_HANDOFF.md); các phần dark/cyberpunk và số liệu storyboard bên dưới là lịch sử, không dùng để triển khai UI mới. Quy tắc nội dung/chấm bài vẫn giữ nguyên.

# Hướng dẫn bàn giao cho Kỹ sư Frontend — DS-100 Visual Lab (FE Handoff)

Tài liệu bàn giao kỹ thuật từ nhóm Thiết kế UX/UI cho các kỹ sư triển khai Frontend (các ticket từ `FE-00` đến `FE-06`). Tài liệu quy định chi tiết cấu trúc bố cục, phân quyền quản lý trạng thái (State Ownership), ma trận đối chiếu yêu cầu (FR/AT Mapping), các quyết định kỹ thuật đã chốt và các ranh giới cấm kỵ bắt buộc phải tuân thủ.

---

## 1. Quy chuẩn bố cục & Khung nhìn thích ứng (Layout & Responsive Rules)

Giao diện ứng dụng phải được xây dựng dựa trên hệ thống khung nhìn linh hoạt nhưng kiểm soát chặt chẽ điểm tràn màn hình (Zero Horizontal Scroll Guarantee).

### 1.1. Hệ thống điểm ngắt (Breakpoints)
- **Desktop (`>= 1280px`, chuẩn kiểm thử `1440 × 900 px`):**
  - Chiều rộng tối đa khung chứa nội dung: `max-w-[1600px] mx-auto px-6`.
  - Arena sử dụng bố cục chia đôi cố định tỷ lệ lý tưởng: `Knowledge Deck (~35% chiều rộng, tối thiểu 320px)` và `Interactive Stage (~65% chiều rộng, tối thiểu 500px)`.
  - Thanh nộp bài (Submit Bar) và điều hướng 4 Trụ cột ghim cố định ở đáy màn hình hoặc nằm ngay dưới vùng Stage tùy kích thước dọc.
- **Tablet (`768px – 1279px`, chuẩn kiểm thử `768 × 1024 px`):**
  - Chuyển sang bố cục linh hoạt: Knowledge Deck có thể thu gọn thành thanh tiêu đề (Accordion/Collapsible) cao `44px` để nhường toàn bộ chiều dọc cho Interactive Stage.
  - Các bảng số liệu có từ 3 cột trở lên tự động xuống hàng hoặc cho phép cuộn ngang trong vùng chứa nội bộ có nhãn.
- **Mobile (`360px – 767px`, chuẩn kiểm thử `360 × 800 px`):**
  - **Quy chuẩn chống tràn trang (No Global Clipping):** KHÔNG dùng `overflow-x: hidden` trên toàn bộ thẻ `body` hoặc `main` để che giấu lỗi tràn bố cục (vì sẽ cắt mất tiêu điểm bàn phím và nội dung cần thiết). Thay vào đó, ngăn cuộn ngang trang bằng cách: gán `min-width: 0` cho các phần tử con trong CSS Grid/Flexbox, dùng `flex-wrap`, và đặt các bảng/biểu đồ rộng vào vùng cuộn nội bộ có nhãn rõ ràng (`overflow-x: auto`), bảo đảm kiểm tra `scrollWidth === clientWidth`.
  - Toàn bộ giao diện dồn thành **một cột duy nhất (Single Column)**.
  - Chuyển đổi giữa Knowledge Deck, Interactive Stage và Bảng kiểm tra bằng hệ thống Tab bấm to bản (chiều cao tab ≥ 44px).
  - Thanh nộp bài (Pillar Navigation & Submit Bar) được ghim cố định ở đáy màn hình (`fixed bottom-0 left-0 right-0 z-30`). Phía dưới cùng của nội dung chính phải có một khoảng đệm an toàn (`pb-28`) để nội dung không bao giờ bị thanh nộp bài che khuất.
  - Biểu đồ Dot Plot hoặc ma trận dữ liệu nếu vượt quá 320px phải được đặt trong vùng chứa cuộn nội bộ có chỉ báo cuộn: `overflow-x-auto border border-slate-800 rounded-md p-2`.

---

## 2. Phân định quyền sở hữu trạng thái (State Ownership Architecture)

Để đảm bảo nguyên tắc kiến trúc tách biệt trong [ARCHITECTURE](../ARCHITECTURE.md) và [ASSESSMENT_PROGRESS](../ASSESSMENT_PROGRESS.md), trạng thái trong ứng dụng được phân định nghiêm ngặt thành 4 tầng:

```mermaid
flowchart TD
    subgraph UI_Local [Tầng 1: Trạng thái Cục bộ Component]
        A[Hover tooltip / Menu open]
        B[Text đang gõ trong Search Input]
        C[Tab đang active trong Knowledge Deck]
    end

    subgraph Stage_State [Tầng 2: Trạng thái Sân chơi Game Stage]
        D[Vị trí thanh trượt Outlier: 80]
        E[Chế độ ddof: 1 hoặc 0]
        F[Các thẻ Tool Card đang được chọn]
        G[Dữ liệu snapshot chuẩn bị nộp bài]
    end

    subgraph Domain_Evaluator [Tầng 3: Bộ thẩm định Độc lập Pure TS]
        H[Kiểm tra Snapshot với Fixture]
        I[Xác thực Invariants]
        J[Cấp Evidence Record kèm hash]
    end

    subgraph Zustand_Store [Tầng 4: Bộ lưu trữ Tiến trình Bền vững]
        K[Danh sách Valid Evidence]
        L[Bản nháp Draft State theo Variant]
        M[Trạng thái Hydration & Storage Mode]
        N[Cờ isMemoryOnly khi lỗi bộ nhớ]
    end

    subgraph Derived_Selectors [Tầng 5: Bộ chọn Suy diễn Read-only]
        O[pillarPassed: boolean]
        P[topicDone: boolean]
        Q[HUD Counts: 1/100, 1/41]
    end

    Stage_State -->|Gửi Snapshot| Domain_Evaluator
    Domain_Evaluator -->|Evidence hợp lệ| Zustand_Store
    Zustand_Store --> Derived_Selectors
    Derived_Selectors -.->|Cập nhật giao diện| UI_Local
```

### 2.1. Quy tắc sở hữu cụ thể:
1. **Local Component State (`useState`):**
   - Chỉ dùng cho hiệu ứng phù du: đóng/mở Drawer học sâu, tab lý thuyết đang xem, trạng thái hover của chuột, văn bản đang gõ dở trong ô tìm kiếm trước khi debounce.
2. **Game Stage State (`useReducer` chuyên biệt theo Engine):**
   - Quản lý trạng thái mô phỏng tức thời: vị trí slider outlier, tham số `ddof`, danh sách dòng code đang được bôi vàng trong Pitfall.
   - Stage state **không quyết định** việc người học có pass hay không. Nó chỉ có nhiệm vụ sinh ra một bản `snapshot` dữ liệu chuẩn khi người học bấm nút nộp bài.
3. **Zustand Progress Store (`src/features/progress/`):**
   - Lưu trữ danh sách các bằng chứng hợp lệ (`Evidence[]`), các bản nháp chưa nộp (`Drafts`), và thông tin phiên bản schema.
   - Kết nối với adapter `localStorage` có bọc cơ chế bắt lỗi `QuotaExceededError` và migration.
4. **Derived / Selector State (Hàm tính toán thuần túy - Tuyệt đối không lưu vào Database/Storage):**
   - Trạng thái `pillarPassed(p)`: Được tính bằng cách kiểm tra xem mọi thử thách bắt buộc của trụ cột `p` có bằng chứng hợp lệ hay không.
   - Trạng thái `topicDone`: Chỉ trả về `true` khi cả 4 trụ cột đều thỏa mãn `pillarPassed === true` VÀ bài học có trạng thái `published` VÀ độ bao phủ nội dung đã được thẩm định.
   - Các con số trên HUD (`doneCount/100`, `coreCount/41`): Được tính toán động từ danh sách topic ID duy nhất đã đạt chuẩn `topicDone`. **Tuyệt đối không lưu một biến số `isDone: true` độc lập vào storage!**

---

## 3. Ma trận đối chiếu yêu cầu (FR & AT Traceability Matrix)

Bảng đối chiếu toàn diện giữa các yêu cầu chức năng (FR-01 đến FR-15), yêu cầu nghiệm thu (AT-31, AT-32) và thành phần giao diện cụ thể:

| Mã Yêu cầu | Tên Yêu cầu cốt lõi | Thành phần UI đảm nhiệm | Hành vi giao diện được kiểm chứng |
|---|---|---|---|
| **FR-01** | Catalog đúng nguồn Word | `Topic Card`, `Curriculum Map` | Hiển thị chính xác 100 ID, 9 Khối, 41 Bắt buộc / 33 Nên biết / 26 Nâng cao, giữ nguyên văn 6 phần nguồn, trích dẫn mã XML paragraph pNNNN. |
| **FR-02** | Map & List đồng bộ dữ liệu | `Filter Bar`, `HUD` | Bộ lọc "Cốt lõi" lọc đúng 41 chủ đề. Chủ đề `planned` hiển thị huy hiệu "Đang biên soạn" và nút "Xem mục tiêu", không có nút học. |
| **FR-03** | Arena tương tác trực quan | `Interactive Stage`, `Controls` | Mọi mục tiêu đều điều khiển được (kéo Outlier đổi phần tử 8 -> 80 trong `[2,3,3,4,8] -> [2,3,3,4,80]` với N=5 làm đổi ngay Dot Plot, Mean vọt lên 18.4, Median giữ nguyên 3.0, phương sai mẫu 1186.3, std mẫu 34.443). Có nút Đặt lại (Reset) và Hoàn tác (Undo). |
| **FR-04** | Ghép công cụ theo ngữ cảnh | `Tooling Builder` | Người học chọn `Series.median()` và `Series.std(ddof=1)` qua thẻ hàm. Xem trước được kết quả biến đổi bảng. Không chấm điểm bằng chuỗi code rập khuôn. |
| **FR-05** | Chẩn đoán bẫy thực chiến | `Pitfall Detective` | Người học chọn dòng vi phạm + chọn lý do phân phối chuẩn không thỏa mãn + chọn phương án sửa (Quantile/IQR). Bấm dòng lỗi đơn lẻ KHÔNG được pass. |
| **FR-06** | Thực hành có thẩm định | `Minimum Practice Workspace` | Tải dataset chuyển giao mới (Năng suất ca làm việc). Evaluator chạy kiểm tra các tiêu chí bắt buộc (Critical Invariants). Không có nút tự xác nhận đã làm. |
| **FR-07** | Cổng 4 Trụ cột nghiêm ngặt | `Pillar Rail`, `Submit Bar` | Hoàn thành 3/4 trụ cột trạng thái vẫn là `in_progress`. Chỉ khi vượt qua toàn bộ thử thách bắt buộc và đạt cổng bao phủ nguồn, hệ thống mới tự động chuyển sang `DONE`. Không có nút tự bấm DONE. |
| **FR-08** | Khôi phục tiến độ an toàn | `Header`, `Persistence Adapter` | Tải lại trang (F5) giữ nguyên toàn bộ bằng chứng hợp lệ. Khi bộ nhớ bị khóa hoặc đầy quota, bật Banner cảnh báo chế độ bộ nhớ tạm và cung cấp nút xuất JSON khẩn cấp. |
| **FR-09** | Sao lưu & Khôi phục JSON | `/settings`, `Merge Preview` | Xuất file JSON chuẩn schema. Khi nhập file: kiểm tra dung lượng ≤ 1MB, chạy kiểm định độc lập, loại bỏ cờ tự chế, hiển thị bảng xem trước hợp nhất trước khi commit. |
| **FR-10** | Ràng buộc Tiên quyết (DAG) | `Topic Card`, `Prerequisite Sheet` | Hiển thị biểu tượng Khóa cho các bài thiếu điều kiện nền. Nêu rõ tên bài cần học trước và lý do sư phạm. Hỗ trợ Mini-recap nếu bài nền đang biên soạn. |
| **FR-11** | Hệ thống Gợi ý & Tiết lộ | `Hint System`, `Attempt Controller` | Cung cấp gợi ý 3 cấp độ không phạt điểm. Bấm "Xem lời giải" đánh dấu bài là `assisted`; bắt buộc phải hoàn thành một bài tập tương tự từ tập biến thể tiền kiểm (Prevalidated Variants) để nhận tiến độ. |
| **FR-12** | Tiếp cận toàn diện (A11y) | Toàn bộ ứng dụng | Hỗ trợ 3 viewport 360/768/1440px. Bàn phím thay thế hoàn toàn chuột/kéo-thả. Ô nhập số đi kèm thanh trượt. Bảng dữ liệu đi kèm biểu đồ. Chế độ giảm chuyển động. Không dùng `overflow-x:hidden` toàn cục làm che khuất nội dung. |
| **FR-13** | Bằng chứng bao phủ nội dung | `Domain Progress Selectors` | Chủ đề chỉ đạt DONE khi bao phủ toàn bộ tiêu chí nguồn (ví dụ Topic 07 cần 9 nhóm năng lực: Mode, Var, Std, Sample/Pop, Quantile, IQR, Skew, Kurtosis, Thang đo). Bài tập nhỏ (micro-lab) chỉ ghi nhận tiến độ kỹ năng thành phần. |
| **FR-14** | Báo lỗi kỹ thuật trung thực | `Error Boundary`, `Submit Bar` | Khi thiếu file cấu hình hoặc lỗi kết nối bộ chấm điểm: hiển thị thông báo lỗi kỹ thuật và nút thử lại; tuyệt đối không tự động chúc mừng vượt qua. |
| **FR-15** | Kiến thức tổng hợp thống nhất | `Knowledge Deck`, `Next Action Card` | Toàn bộ bài học được biên tập thành một mạch giải thích duy nhất; quy chuẩn thuật ngữ và ví dụ nhất quán; người học không phải tự tổng hợp từ nhiều nguồn ngoài. |
| **AT-31** | Hoàn thành khép kín trong app | `Knowledge Deck`, `Stage` | Người học hoàn thành toàn bộ vòng học và 4 pillar của bài học hoàn toàn trong ứng dụng mà không bắt buộc phải mở bất kỳ đường dẫn hay tài khoản bên ngoài nào. |
| **AT-32** | Thống nhất thuật ngữ & quy ước | `Competency & Glossary Registry` | Toàn bộ thuật ngữ, ký hiệu, đơn vị và quy ước đo lường (như `ddof=1 cho Mẫu` vs `ddof=0 cho Tổng thể`) phải thống nhất xuyên suốt giữa các bài học theo Registry dùng chung, không định nghĩa mâu thuẫn. (Drawer tài liệu là mở rộng tùy chọn theo FR-11/15, không thay thế AT-32). |

---

## 4. Các quyết định kỹ thuật đã chốt (Resolved Design Decisions)

1. **Thí nghiệm ngoại lai Topic 07 (Outlier Replacement Case):**
   - Thí nghiệm thực hiện **thay thế phần tử cuối 8 thành 80** trong tập `[2, 3, 3, 4, 8]` thành `[2, 3, 3, 4, 80]` (Cỡ mẫu N vẫn là 5 quan sát, KHÔNG bổ sung phần tử thứ 6).
   - Trước biến đổi: Mean=4.000, Median=3.000, Phương sai mẫu s²=5.500 (mẫu số N-1=4), Độ lệch chuẩn mẫu s=2.345 (s=sqrt(s²)).
   - Sau khi đổi 80: Mean=18.400, Median=3.000, Phương sai mẫu s²=1186.300 (mẫu số N-1=4), Độ lệch chuẩn mẫu s=34.443.
   - Giao diện giải thích rõ ràng sự khác biệt toán học: ddof=1 dùng mẫu số N-1 cho phương sai mẫu (hiệu chỉnh Bessel cho phương sai); Độ lệch chuẩn mẫu s là căn bậc hai của phương sai mẫu, không khẳng định std là ước lượng không chệch.
2. **Kèm ô nhập số trực tiếp bên cạnh thanh trượt (Slider):**
   - Mọi thanh trượt bắt buộc phải có một ô `<input type="number">` đồng bộ hai chiều ngay bên cạnh. Điều này đảm bảo người dùng dùng bàn phím hoặc gặp khó khăn vận động tinh vẫn nhập số chính xác.
3. **Bảng số liệu đi kèm biểu đồ (Data Table Companion):**
   - Mọi biểu đồ trực quan (Dot Plot, Histogram) đều có một bảng số liệu HTML ngữ nghĩa (`<table>`) hiển thị các giá trị trước/sau và độ biến thiên để phục vụ cả thị giác và bộ đọc màn hình.
4. **Cơ chế cấp Bài tập tương tự sau khi xem Lời giải (Prevalidated Variant Pool):**
   - Khi cờ `solutionRevealed === true`, nút nộp bài thông thường biến mất, thay bằng nút: `[ Làm bài tập tương tự -> ]`.
   - Bài tập tương tự được lấy từ **danh mục biến thể đã thẩm định trước (Prevalidated Variant Pool)** hoặc bộ sinh tất định đã qua kiểm thử riêng, KHÔNG dùng seed ngẫu nhiên tùy ý để tránh làm lệch chuẩn rubric.
5. **Ngôn ngữ người học thuần Việt (Learner-Facing Plain Language):**
   - Giao diện mặc định của người học sử dụng tiếng Việt tự nhiên: dùng "Bài tương tự" (thay cho "Variant B"), "Tiêu chí bắt buộc" (thay cho "Critical Invariants"), "Thử thách" (thay cho "Challenge").
   - Các siêu dữ liệu phục vụ biên tập (như mã đoạn XML pNNNN, mã băm sha256, schema version, internal evidence IDs) chỉ được hiển thị trong ngăn mở rộng nâng cao cho tác giả/người học chuyên sâu, không làm rối màn hình học chính.

---

## 5. Ranh giới cấm kỵ kỹ thuật cho Frontend (Strict Guardrails)

> [!CAUTION]
> Các kỹ sư Frontend khi viết mã nguồn ứng dụng (kể từ ticket FE-00) **TUYỆT ĐỐI KHÔNG ĐƯỢC VI PHẠM** các điều cấm kỵ sau đây. Mọi vi phạm sẽ bị harness từ chối nghiệm thu ngay lập tức:

1. **CẤM tạo hàm `setDone(true)` hoặc nút bấm cho phép người học tự đánh dấu hoàn thành:**
   - Trạng thái DONE là giá trị suy diễn (derived selector) từ toàn bộ bằng chứng hợp lệ trong cơ sở dữ liệu. Không tồn tại bất kỳ API nào cho phép client tự cập nhật trạng thái này bằng một thao tác click đơn lẻ.
2. **CẤM tuyên bố chứng nhận hay chống gian lận pháp lý:**
   - Tiến độ lưu trên trình duyệt là bằng chứng tự học (self-study completion backed by evidence), không phải chứng chỉ chống gian lận hay bảo đảm tuyển dụng. Mã băm dùng để định danh phiên bản nội dung, không chứng thực danh tính người học.
3. **CẤM hardcode văn bản giáo trình hoặc logic theo Topic ID trong component giao diện:**
   - Không được viết `if (topicId === 7) { renderTopic07() }`.
   - Toàn bộ giao diện phải đọc dữ liệu từ `curriculum.json` và cấu hình bài học `lesson.json` thông qua Game Registry (`MATRIX_SHAPER`, `PARAMETER_SIMULATOR`,...).
4. **CẤM tải các thư viện nặng (Monaco Editor, Pyodide, React Flow) trên trang Dashboard (`/`):**
   - Trang chủ Dashboard chỉ được tải các thành phần nhẹ (Tailwind, Lucide icons, biểu đồ cơ bản nếu có). React Flow chỉ được tải động (`next/dynamic`) khi người học mở một bài học thuộc họ `PIPELINE_ARCHITECT`.
5. **CẤM gây lỗi Hydration Mismatch khi đọc `localStorage`:**
   - Khi render phía server (SSR), giao diện phải hiển thị khung xương (Skeleton) cho khu vực HUD. Chỉ sau khi component đã mount trên client (`useEffect` hoặc Zustand hydration callback), dữ liệu tiến trình thực mới được hiển thị.
6. **CẤM sử dụng `any`, `@ts-ignore` hoặc bỏ qua kiểm tra kiểu:**
   - Dự án chạy TypeScript ở chế độ nghiêm ngặt nhất (`strict: true`). Mọi payload dữ liệu, sự kiện và cấu hình bài học đều phải được định kiểu chặt chẽ thông qua schema Zod.
