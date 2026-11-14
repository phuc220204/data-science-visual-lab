> **Chuẩn hiện hành — 14/11/2026:** người dùng đã duyệt HTML light theme + Be Vietnam Pro. Áp dụng [LIGHT_UI_HANDOFF](LIGHT_UI_HANDOFF.md); các phần dark/cyberpunk và số liệu storyboard bên dưới là lịch sử, không dùng để triển khai UI mới. Quy tắc nội dung/chấm bài vẫn giữ nguyên.

# Luồng người dùng — DS-100 Visual Lab (User Flows)

Tài liệu thiết kế chi tiết các luồng trải nghiệm người học (User Flows) cho DS-100 Visual Lab, tuân thủ nghiêm ngặt triết lý sư phạm trong [LEARNING_DESIGN](../LEARNING_DESIGN.md), [EDITORIAL_GUIDE](../EDITORIAL_GUIDE.md), [UX_SPEC](../UX_SPEC.md) và các yêu cầu chức năng FR-01 đến FR-15 trong [PRD](../PRD.md).

---

## Danh mục luồng trải nghiệm

1. **Flow 1: Happy Path — Từ Dashboard đến Topic 07 DONE (Đầy đủ 4 Trụ cột)**
2. **Flow 2: Wrong Answer & Solution Reveal Flow (Xử lý khi giải sai, Hint 3 cấp độ và cấp biến thể mới)**
3. **Flow 3: Planned Topic Navigation Flow (Khám phá bài học đang biên soạn — Không tạo tương tác giả)**
4. **Flow 4: Prerequisite & Dependency Flow (Xử lý bài học bị khóa điều kiện nền & Mini-recap)**
5. **Flow 5: Persistence & Storage Error Flow (Xử lý sự cố lưu trữ cục bộ, Quota Exceeded & Memory-Only)**
6. **Flow 6: Import / Export & Progress Recovery Flow (Sao lưu, kiểm thử lại độc lập & Hợp nhất tiến độ)**
7. **Flow 7: Editorial Synthesis & Consistency Flow (AT-31: Học khép kín trong app; AT-32: Thống nhất thuật ngữ, ký hiệu và quy ước; Drawer Nguồn tùy chọn)**

---

## Flow 1: Happy Path — Từ Dashboard đến Topic 07 DONE

Luồng học chuẩn khi người học bắt đầu từ Dashboard, chọn bài học hạt nhân đầu tiên (Topic 07 - Thống kê mô tả), vượt qua các thử thách bắt buộc tương ứng với 4 Pillar và đạt trạng thái hoàn thành tự học `DONE` dựa trên bằng chứng kiểm tra hợp lệ.

> [!NOTE] Cổng bao phủ toàn bộ chủ đề (Topic Coverage Gate)
> Bốn câu hỏi ví dụ bên dưới là một lát cắt minh họa (micro-lab slice). Toàn bộ Topic 07 nguồn yêu cầu bao phủ đầy đủ: Mode, Variance, Std, Sample vs Population, Quantile, IQR, Skew, Kurtosis, Thang đo dữ liệu và Thực hành tối thiểu. Mỗi Pillar có thể gồm nhiều thử thách con bắt buộc (ví dụ: Bản chất 1/3, Công cụ 1/2, Bẫy lỗi 1/2, Thực hành 1/2). Chủ đề chỉ tự động chuyển `DONE` khi vượt qua **toàn bộ** thử thách bắt buộc và đạt thẩm định bao phủ nguồn.

```mermaid
flowchart TD
    A[Mở Dashboard /] --> B[Quan sát Mastery HUD\nĐã vững: 0/100 | Cốt lõi: 0/41\nPhát hành: 1 | Đang học: 0]
    B --> C[Bấm filter 'Cốt lõi'\nDanh sách lọc còn 41 bài Bắt buộc]
    C --> D[Chọn Card Topic 07\nThống kê mô tả - Bắt buộc - Đã phát hành]
    D --> E[Vào Arena /topic/07\nĐọc Nhiệm vụ cốt lõi & Bối cảnh cửa hàng]
    
    subgraph Pillar1 [Pillar 1: Bản chất - Khám phá rồi Đánh giá độc lập]
        E --> F[Bước 1a - Khám phá: Kéo slider đổi 8 -> 80\nTập 5 phần tử: 2, 3, 3, 4, 8 đổi thành 2, 3, 3, 4, 80\nN vẫn là 5 quan sát]
        F --> G[Quan sát số liệu: Mean vọt từ 4.0 lên 18.4, Median giữ nguyên 3.0\nPhương sai mẫu s² vọt từ 5.5 lên 1186.3, Sample Std s vọt từ 2.345 lên 34.443]
        G --> H[Bước 1b - Thử thách đánh giá độc lập trên bộ dữ liệu mới:\nDự đoán & giải thích tác động ngoại lai trên tập dữ liệu chưa xem trước]
        H --> I[Nộp bài thử thách Bản chất -> Nhận Bằng chứng hợp lệ 1\nTiến độ Pillar: 1/4 - Topic vẫn in_progress]
    end

    subgraph Pillar2 [Pillar 2: Công cụ - Tooling]
        I --> J[Chuyển Tab 'Công cụ'\nNhiệm vụ: Tóm tắt mức điển hình dữ liệu lệch & độ phân tán mẫu]
        J --> K[Chọn thẻ hàm phù hợp từ bảng công cụ:\nSeries.median + Series.std với tham số ddof=1]
        K --> L[Quan sát bảng xem trước kết quả áp dụng]
        L --> M[Bấm 'Thực thi kiểm tra' -> Nhận Bằng chứng hợp lệ 2\nTiến độ Pillar: 2/4 - Topic vẫn in_progress]
    end

    subgraph Pillar3 [Pillar 3: Bẫy thực chiến - Pitfall Detective]
        M --> N[Chuyển Tab 'Bẫy thực chiến'\nKịch bản: Báo cáo dùng quy tắc 68-95-99.7 trên dữ liệu thu nhập lệch mạnh]
        N --> O[Chọn vùng vi phạm: Giả định phân phối chuẩn không thỏa mãn]
        O --> P[Chọn phương án sửa: Thay bằng Quantile / IQR Boxplot & nêu rõ độ lệch]
        P --> Q[Bấm 'Nộp phân tích bẫy' -> Nhận Bằng chứng hợp lệ 3\nTiến độ Pillar: 3/4 - Topic vẫn in_progress!]
    end

    subgraph Pillar4 [Pillar 4: Thực hành tối thiểu - Minimum Practice]
        Q --> R[Chuyển Tab 'Thực hành'\nNhận tập dữ liệu chuyển giao mới: Năng suất 2 ca làm việc chi nhánh]
        R --> S[Thao tác tính toán tóm tắt: So sánh Mean/Median theo từng ca]
        S --> T[Nhận diện ca có ngoại lai và đưa ra kết luận trung tâm đúng tiêu chí]
        T --> U[Bấm 'Nộp bài thực hành'\nEvaluator kiểm tra các tiêu chí bắt buộc]
    end

    U --> V{Evaluator trả kết quả?}
    V -- Đạt điểm rubric >= 80% & Tiêu chí bắt buộc đạt --> W[Lưu bằng chứng hợp lệ cho thử thách thực hành]
    W --> Gate{CỔNG ĐIỀU KIỆN HOÀN THÀNH CHỦ ĐỀ (Full Coverage Gate)\n1. Mọi thử thách con bắt buộc của cả 4 Pillar đều có valid evidence (3/3, 2/2, 2/2, 2/2)\n2. Phạm vi bài học là 'topic' và trạng thái 'published'\n3. Đã duyệt thẩm định bao phủ đầy đủ tiêu chí nguồn}
    Gate -- Chưa đủ toàn bộ thử thách con hoặc chưa duyệt bao phủ --> InProgress[Cập nhật tiến độ thành phần\nTrạng thái vẫn là in_progress\nChưa mở khóa DONE]
    Gate -- Thỏa mãn toàn bộ điều kiện cổng --> X[Domain Selector kích hoạt: TOPIC 07 TỰ ĐỘNG CHUYỂN 'DONE']
    X --> Y[Hiển thị Thông báo chúc mừng nhẹ nhàng\nThanh Pillar: 4/4 HOÀN THÀNH\nMastery HUD: Đã vững 1/100, Cốt lõi 1/41]
    Y --> Z[Hành động đề xuất kế tiếp:\n'Xem mục tiêu Topic 08: Xác suất (Đang biên soạn)' hoặc 'Ôn tập lại bài tương tự']
```

### Các bước chi tiết và Nguyên tắc hệ thống:
1. **Khởi đầu (Dashboard):** Người học quan sát thấy rõ `Đã vững: 0/100`, `Cốt lõi: 0/41` và `Bài đã phát hành: 1`. Số liệu phản ánh sự thật (chỉ có Topic 07 đã phát hành trong M1).
2. **Tách biệt Khám phá và Đánh giá (Explore vs Assess):** Thao tác kéo slider ở phần hướng dẫn giúp trực quan hóa cơ chế, nhưng KHÔNG tự cấp điểm pass. Người học phải hoàn thành một câu hỏi/thử thách độc lập với số liệu mới để chứng minh năng lực.
3. **Cột mốc 3/4 Pillar:** Khi hoàn thành 3 Pillar đầu tiên (Bản chất 3/3, Công cụ 2/2, Bẫy lỗi 2/2), trạng thái tuyệt đối vẫn là `in_progress`. Giao diện hiển thị rõ badge `3/4 Trụ cột đạt - Cần hoàn thành toàn bộ thử thách Thực hành (0/2) để mở khóa DONE`.
4. **Cổng mở khóa DONE tự động (Full Coverage Gate):** Vượt qua một thử thách thực hành đơn lẻ chưa đủ để chuyển DONE. Trạng thái `topicDone` CHỈ tự động kích hoạt khi thỏa mãn đồng thời: (a) Mọi thử thách con bắt buộc của cả 4 pillar đều có bằng chứng hợp lệ hiện hành (3/3, 2/2, 2/2, 2/2); (b) Bài học có phạm vi `topic` đầy đủ và trạng thái `published`; (c) Đã qua thẩm định bao phủ toàn bộ 9 nhóm năng lực nguồn (Mode, Var, Std, Sample/Pop, Quantiles, IQR, Skew, Kurtosis, Thang đo). Nếu thiếu bất kỳ điều kiện nào, hệ thống chỉ ghi nhận tiến độ thành phần và giữ nguyên `in_progress`. Tiến trình tự học này không thay thế chứng chỉ pháp lý.

---

## Flow 2: Wrong Answer & Solution Reveal Flow (Xử lý khi giải sai & Gợi ý / Tiết lộ đáp án)

Luồng đảm bảo việc giải sai không bị trừng phạt bằng "mất mạng" hay "chờ thời gian", mà biến thành cơ hội học tập qua phản hồi chẩn đoán chi tiết và phân định rạch ròi giữa việc "tự làm" với "xem lời giải".

```mermaid
flowchart TD
    A[Người học nộp bài thử thách] --> B{Evaluator chấm snapshot}
    B -- Không đạt tiêu chí --> C[Giao diện giữ nguyên Input của người học\nHiển thị Banner phản hồi lỗi màu Rose-500]
    C --> D[Phân tích cụ thể: Tiêu chí nào chưa đạt?\nVí dụ: 'Bạn chọn ddof=0 (Độ lệch chuẩn tổng thể), trong khi dữ liệu là mẫu đại diện 50 khách hàng']
    D --> E[Gợi ý thao tác: 'Thử chuyển ddof=1 (dùng mẫu số N-1 cho phương sai mẫu; độ lệch chuẩn là căn bậc hai của phương sai mẫu)']
    
    E --> F{Người học muốn làm gì?}
    F -- Tự điều chỉnh --> G[Thay đổi tham số/thao tác trên Simulator]
    G --> A

    F -- Cần trợ giúp --> H[Bấm 'Gợi ý' (Hint System)]
    H --> I[Cấp 1: Nhắc lại khái niệm lý thuyết cốt lõi]
    I --> J{Vẫn chưa giải được?}
    J -- Cần thêm gợi ý --> K[Cấp 2: Hướng dẫn cách quan sát dữ liệu input]
    K --> L{Vẫn chưa giải được?}
    L -- Cần thêm gợi ý --> M[Cấp 3: Minh họa một ví dụ tương đương với số liệu khác]
    M --> G

    F -- Bế tắc hoàn toàn --> N[Bấm nút 'Xem lời giải mẫu' (Reveal Solution)]
    N --> O[Hộp thoại xác nhận cảnh báo:\n'Xem lời giải sẽ đánh dấu bài làm hiện tại là Hỗ trợ (Assisted).\nBạn cần hoàn thành một bài tập tương tự chưa xem lời giải để tính điểm hoàn thành.']
    O --> P{Xác nhận xem?}
    P -- Hủy --> G
    P -- Đồng ý xem --> Q[Hiển thị chi tiết đáp án mẫu & lời giải thích toán học\nCờ solutionRevealed = true được gán vào lần thử này\nTiến độ bài học KHÔNG được tăng]
    Q --> R[Nút hành động đổi thành: 'Làm bài tương tự' (Chuyển sang biến thể chưa xem lời giải)]
    R --> S[Chọn biến thể hợp lệ từ tập biến thể đã thẩm định trước (Prevalidated Variants)\nSố liệu mới, cùng cấu trúc và chuẩn đánh giá]
    S --> T[Bắt đầu bài làm mới trên biến thể tương đương\nsolutionRevealed = false\nNgười học tự làm lại từ đầu]
    T --> A
```

### Các quy tắc nghiệm thu (Acceptance Rules):
- **Không trừng phạt:** Không giới hạn số lần thử lại; không có đồng hồ đếm ngược ép buộc.
- **Tính toàn vẹn của bằng chứng (Evidence Integrity):** Khi `solutionRevealed === true`, kể cả người học bấm nộp đúng ngay sau đó, kết quả chỉ được ghi nhận là `assisted`. Bằng chứng này không đủ điều kiện để kích hoạt `pillarPassed`. Chỉ khi vượt qua một biến thể mới chưa từng bị reveal (được lấy từ danh mục biến thể đã thẩm định trước), bằng chứng `passed` hợp lệ mới được cấp.
- **Bộ biến thể tiền kiểm (Prevalidated Variant Pool):** Các bài tập tương tự phải được chọn từ tập biến thể có sẵn đã được kiểm thử trước (hoặc bộ sinh tất định đã qua kiểm thử), không dùng seed ngẫu nhiên tùy ý để tránh sai lệch tiêu chuẩn chấm.

---

## Flow 3: Planned Topic Navigation Flow (Khám phá bài học đang biên soạn)

Đảm bảo người học nhận biết minh bạch giữa bài học đã phát hành (`published`) và bài học đang trong kế hoạch (`planned`), không gây ngộ nhận hoặc tạo ra các màn hình tương tác giả mạo.

```mermaid
flowchart TD
    A[Dashboard: Người học duyệt qua 9 Khối kiến thức] --> B[Nhìn thấy Card Topic 01: Python thực chiến]
    B --> C[Card hiển thị trực quan:\n- Badge xám: 'Đang biên soạn' (Planned)\n- Mức ưu tiên: 'Bắt buộc'\n- Không có nút 'Bắt đầu học'\n- Nút khả dụng duy nhất: 'Xem mục tiêu']
    C --> D[Bấm 'Xem mục tiêu']
    D --> E[Mở Drawer/Modal Chi tiết Kế hoạch bài học]
    E --> F[Hiển thị đầy đủ 6 phần mục tiêu nguồn trích xuất:\n1. Mục tiêu năng lực thực chiến\n2. Khung kiến thức chuẩn bị triển khai\n3. Lệnh/hàm cốt lõi dự kiến\n4. Thao tác thực hành tối thiểu\n5. Bẫy lỗi thường gặp\n6. Tiêu chí hoàn thành]
    F --> G[Hiển thị Mã quy chiếu nguồn XML: paragraph p0141]
    G --> H[Khu vực tương tác hiển thị thông điệp trung thực:\n'Phòng thí nghiệm trực quan cho chủ đề này đang được đội ngũ biên soạn và kiểm thử độc lập.\nBạn có thể đọc trước mục tiêu để định hướng học tập.']
    H --> I[Nút hành động đề xuất: 'Đến bài đã phát hành gần nhất (Topic 07)' hoặc 'Đóng']
```

---

## Flow 4: Prerequisite & Dependency Flow (Xử lý điều kiện tiên quyết & Mini-recap)

Giải quyết tình huống một bài học yêu cầu kiến thức nền tảng từ bài học trước mà bài học đó chưa được hoàn thành hoặc chưa được phát hành.

```mermaid
flowchart TD
    A[Người học chọn Topic 20: Data Leakage] --> B{Hệ thống kiểm tra Prerequisite DAG}
    B -- Thiếu điều kiện tiên quyết (Topic 15 chưa DONE) --> C[Topic Card hiển thị biểu tượng Khóa & Trạng thái: prerequisite_locked]
    C --> D[Người học bấm vào Topic 20]
    D --> E[Mở Thông báo Điều kiện tiên quyết (Prerequisite Sheet)]
    E --> F[Giải thích lý do sư phạm rõ ràng:\n'Chủ đề này đòi hỏi nắm vững cách chia Train/Test Split (Topic 15)\nđể không đưa nhầm thông tin tương lai vào mô hình.']
    
    F --> G{Trạng thái bài học tiên quyết?}
    G -- Topic 15 đã phát hành nhưng chưa học --> H[Hiển thị nút CTA: 'Học bài nền tảng Topic 15 ngay']
    H --> I[Chuyển hướng người học sang Topic 15]

    G -- Topic 15 đang biên soạn (Planned) --> J[Kích hoạt cơ chế Mini-Recap trong bài:\n'Bài học nền tảng đang biên soạn. DS-100 cung cấp bản tóm tắt kiến thức cốt lõi ngay dưới đây để bạn không bị gián đoạn.']
    J --> K[Hiển thị khối kiến thức cô đọng (Bridging Note) về Data Split ngay trong Knowledge Deck của Topic 20]
    K --> L[Mở khóa quyền truy cập Arena để người học thực hành bình thường]
```

---

## Flow 5: Persistence & Storage Error Flow (Xử lý lỗi lưu trữ & Chế độ Bộ nhớ tạm)

Đảm bảo người học luôn được cảnh báo trung thực nếu trình duyệt không lưu được dữ liệu (chặn cookie, quota đầy, duyệt web ẩn danh), không bao giờ lừa dối người học bằng thông báo "Đã lưu".

```mermaid
flowchart TD
    A[Người học hoàn thành một thử thách] --> B[Zustand Store gọi LocalProgressRepository để lưu]
    B --> C{Kiểm tra ghi vào localStorage}
    
    C -- Ghi thành công --> D[Cập nhật trạng thái Header: 'Đã lưu cục bộ' với icon tick xanh]
    
    C -- Lỗi: QuotaExceededError hoặc Storage Disabled --> E[Bắt lỗi lưu trữ tại Storage Adapter]
    E --> F[Chuyển cờ ứng dụng sang: isMemoryOnly = true]
    F --> G[Bật Banner cảnh báo cố định màu Vàng/Amber ở đầu trang:\n'CẢNH BÁO: Không thể lưu tiến độ vào trình duyệt (Bộ nhớ đầy hoặc chế độ Ẩn danh).\nDữ liệu sẽ mất khi bạn làm mới trang!']
    G --> H[Cung cấp nút hành động khẩn cấp ngay trên Banner: 'Xuất file sao lưu (JSON) ngay']
    H --> I[Người học bấm Xuất file -> Tải ngay file ds100_backup_emergency.json về máy]
    
    subgraph MultiTabConflict [Xung đột nhiều Tab]
        J[Phát hiện storage event từ Tab trình duyệt khác] --> K[Mở Modal Cảnh báo Xung đột:\n'Phát hiện tiến độ bài học vừa thay đổi ở một tab khác.']
        K --> L[Lựa chọn: 'Tải lại dữ liệu mới nhất từ bộ nhớ' hoặc 'Giữ bản nháp hiện tại và xuất bản sao']
    end
```

---

## Flow 6: Import / Export & Progress Recovery Flow (Sao lưu & Khôi phục tiến độ)

Quy trình sao lưu file JSON và khôi phục tiến độ trên máy mới, kiểm tra tính toàn vẹn độc lập (re-evaluation) và ngăn chặn việc gian lận bằng cách chỉnh sửa file thô.

```mermaid
flowchart TD
    A[Người học mở trang /settings] --> B[Chọn khu vực Quản lý tiến độ học tập]
    
    subgraph ExportFlow [Luồng Xuất dữ liệu - Export]
        B --> C[Bấm nút 'Sao lưu tiến độ ra máy']
        C --> D[Hệ thống đóng gói payload chuẩn:\n- schemaVersion: 1\n- curriculumVersion & sourceSha256\n- Danh sách Valid Evidence (kèm hash, variantId, criteria passed)\n- Trạng thái bản nháp (Drafts)]
        D --> E[Tải về máy file: ds100_progress_YYYYMMDD_HHMM.json]
    end

    subgraph ImportFlow [Luồng Nhập dữ liệu - Import]
        B --> F[Kéo thả hoặc chọn file JSON tải lên]
        F --> G{Kiểm tra kích thước file <= 1MB?}
        G -- Vượt quá 1MB --> H[Báo lỗi ngay: 'File quá lớn. Vui lòng chọn file sao lưu hợp lệ.']
        G -- Hợp lệ --> I[Parse JSON & Validate schema bằng Zod]
        I -- Sai cấu trúc dữ liệu --> J[Báo lỗi chi tiết vị trí sai. Giữ nguyên 100% dữ liệu hiện tại.]
        I -- Cấu trúc hợp lệ --> K[Chạy Bộ kiểm thử lại độc lập (Re-evaluator):\nKiểm tra lại từng bằng chứng theo Fixture hiện hành.\nLOẠI BỎ TOÀN BỘ CÁC TRƯỜNG 'isDone: true' TỰ CHẾ!]
        K --> L[Hiển thị Bảng xem trước hợp nhất (Merge Preview Modal):\n- Bằng chứng hợp lệ được công nhận: X mục\n- Số topic thực sự đạt chuẩn DONE: Y topic\n- Số bản nháp có xung đột cần giải quyết: Z mục]
        L --> M{Người học bấm xác nhận?}
        M -- Hủy bỏ --> N[Đóng Modal, giữ nguyên trạng thái cũ]
        M -- Xác nhận hợp nhất (Merge) --> O[Commit Atomic vào Zustand Store\nLưu vào localStorage\nĐồng bộ lại toàn bộ HUD và huy hiệu bài học]
    end
```

---

## Flow 7: Editorial Synthesis & Consistency Flow (AT-31: Học khép kín trong app; AT-32: Thống nhất thuật ngữ, ký hiệu và quy ước)

Thể hiện cam kết sản phẩm cốt lõi: người học được dẫn dắt trong một mạch kiến thức duy nhất đã tổng hợp, không phải tự nhảy qua nhiều link internet để hoàn thành bài tập (AT-31) và thuật ngữ/quy ước được thống nhất chuẩn mực xuyên suốt (AT-32).

```mermaid
flowchart TD
    A[Người học học tại Arena Topic 07] --> B[Mọi định nghĩa, công thức, ví dụ tóm tắt đều có sẵn trong Knowledge Deck bên trái\n(Tuân thủ AT-31: Toàn bộ vòng học hoàn tất trong app)]
    B --> C[Quy ước đo lường nhất quán: Ghi rõ 'ddof=1 cho Mẫu' và 'ddof=0 cho Tổng thể'\n(Tuân thủ AT-32: Thuật ngữ, đơn vị, ký hiệu thống nhất theo Registry dùng chung)]
    C --> D[Người học hoàn thành cả 4 Pillar mà KHÔNG CẦN mở bất kỳ đường link ngoài nào]
    
    subgraph OptionalDeepDive [FR-11/15: Khám phá nâng cao & Nguồn quy chiếu tùy chọn]
        D -. Người học tò mò muốn đào sâu .-> E[Bấm nút 'Tài liệu đọc thêm' tại góc phải thanh Nhiệm vụ]
        E --> F[Drawer trượt nhẹ từ cạnh phải màn hình\nKhông làm che khuất khu vực thực hành]
        F --> G[Tầng 1: Hiển thị tối đa 1-2 tài liệu chọn lọc nhất\nVí dụ: Hướng dẫn chính thức NumPy về ddof trong np.std\nKèm chú thích lý do tại sao nên đọc tài liệu này]
        G --> H[Tầng 2: Nút bấm 'Xem toàn bộ nguồn quy chiếu và bản quyền'\nHiển thị nguồn gốc biên soạn giáo trình và bản quyền dữ liệu]
        H --> I[Người học đóng Drawer bằng phím Escape hoặc nút X\nTiêu điểm bàn phím trả về đúng nút bấm ban đầu\nTiếp tục mạch học mà không bị xao nhãng]
    end
```
