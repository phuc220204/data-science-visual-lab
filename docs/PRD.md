> **UI hiện hành:** Light theme + Be Vietnam Pro theo [bàn giao đã duyệt](ux/LIGHT_UI_HANDOFF.md). Chuẩn này thay dark-first trước đây; các gate học tập và DONE giữ nguyên.

# PRD — DS-100 Visual Lab

Version 1.0 · 14/11/2026 · đặc tả đề xuất để triển khai. Nguồn phạm vi: Word người dùng, đã trích xuất 100/100 topic. Chỉ số sử dụng bên dưới là **giả thuyết cần đo**, chưa là kết quả nghiên cứu người dùng.

## 1. Vấn đề và người học

Người tự học có thể nhớ tên hàm hoặc xem hết video nhưng vẫn nhầm axis, cardinality, validation và leakage khi gặp dữ liệu khác. Checklist đọc xong không chứng minh được khả năng áp dụng. Sản phẩm cần làm cho nguyên nhân–hậu quả quan sát được và yêu cầu bằng chứng thực hành trước khi công nhận tiến độ.

Người dùng chính: người Việt học Data Science Fresher/Junior, có kiến thức máy tính cơ bản, đọc được tên API tiếng Anh, chủ yếu dùng laptop trong phiên 15–30 phút. Người dùng thứ hai: người đi làm muốn ôn lỗ hổng hoặc học một nhánh chuyên sâu. Đây là giả định thiết kế ban đầu cần kiểm tra trong pilot.

Lời hứa: **Dự đoán → thao tác → quan sát → giải thích → áp dụng tình huống mới.** Sau một topic, người học giải thích khi nào dùng, chọn đúng công cụ, nhận ra lỗi và hoàn thành bài có chấm.

**Yêu cầu chủ sản phẩm:** việc học phải được tổng hợp thành một mạch thống nhất, tránh lấy quá nhiều nguồn gây rối và khó học. App chịu trách nhiệm biên tập kiến thức; người học không phải tự ghép các tài liệu. Mỗi competency có một giải thích chính, thuật ngữ và ví dụ nhất quán; nguồn tham khảo/giải thích thay thế là tùy chọn. Xem [EDITORIAL_GUIDE](EDITORIAL_GUIDE.md).

## 2. Phạm vi và các mốc

| Mốc | Nội dung thật | Kỹ thuật |
|---|---|---|
| M0 — nền tảng | Catalog đủ 100 topic/9 khối/sáu phần, tất cả planned | Scaffold, schema, content validator, repository |
| M1 — lát cắt đầu | Topic 07 hoàn chỉnh, bốn pillar, bài transfer | Map/list, Arena, simulator, persistence, import/export |
| M2 — pilot | Thêm 02, 03, 20, 51, mỗi topic đủ source coverage mới publish | Matrix, pipeline, tooling/pitfall dùng chung |
| M3 — MVP Block I | 01–11 reviewed và published, giữ 20/51 từ pilot | Code/decision engine khi cần, search, review queue |
| M4 — mở rộng | 41 Bắt buộc → 33 Nên biết → 26 Nâng cao | Python thật, cloud sync theo nhu cầu đã kiểm chứng |

Python/runtime có thể được kéo lên sau pilot và trước publication các bài Block I cần bằng chứng thực thi thật. M3 chỉ được gọi hoàn tất khi đủ source coverage; structured demo không tự thay thế phần source DONE chưa kiểm chứng.

M2 là pilot đầu tiên, M3 là MVP Block I. 100 topic hiện ở catalog nhưng planned không mở Arena giả. Topic chỉ publish khi lesson scope `topic`, đủ coverage và đã review. Một demo NumPy không đồng nghĩa master toàn NumPy.

## 3. Mục tiêu và chỉ số

| Giả thuyết | Định nghĩa đo | Ngưỡng pilot đề xuất |
|---|---|---|
| Thấy giá trị sớm | Mở app → một tương tác có feedback | ≥80% người thử trong 3 phút |
| Tự áp dụng | Bài transfer input mới, chưa reveal | ≥70% người hoàn tất topic đạt ≥80% rubric |
| Còn nhớ sau phiên | Review biến thể sau 3–7 ngày | ≥60% pass lần đầu, báo cả cỡ mẫu |
| DONE có căn cứ | Chuyển DONE thiếu bốn evidence hợp lệ | 0 trong acceptance tests |
| Tiến độ bền | Reload/import đúng không mất evidence hiện hành | 100% kịch bản bắt buộc |

Pilot 5–8 người, quan sát và log cục bộ có thể export; không diễn giải mẫu nhỏ thành hiệu quả khoa học. Event lưu loại, topic/challenge/variant, thời lượng và hint; không mặc định gửi code/telemetry ra ngoài. Xem lại thiết kế sau 2 tuần pilot. Chưa có deadline thương mại.

## 4. User stories

- **US-01:** Người mới muốn thấy lộ trình Bắt buộc và kiến thức nền để chọn bài mà không ngợp.
- **US-02:** Người học muốn thay dữ liệu/tham số, thấy cả hình và số đổi để giải thích kết quả.
- **US-03:** Người hay quên cú pháp muốn ghép công cụ với ngữ cảnh và đọc input/output.
- **US-04:** Người luyện thực chiến muốn tìm lỗi, sửa và so hậu quả trước/sau.
- **US-05:** Người quay lại muốn tiếp tục đúng bài và ôn tình huống khác.
- **US-06:** Người dùng bàn phím/điện thoại muốn hoàn thành cùng nhiệm vụ qua nút/select.
- **US-07:** Người học trên máy cá nhân muốn backup và biết lúc trình duyệt không lưu được.

## 5. P0 — cần để phát hành pilot M2

| ID | Yêu cầu | Acceptance criteria |
|---|---|---|
| FR-01 | Catalog đúng nguồn | ID 1–100 duy nhất; priority 41/33/26; đủ sáu phần; tìm NumPy ra 02 |
| FR-02 | Map/list cùng dữ liệu | Filter core trả 41 topic; planned/draft có badge, không có CTA bắt đầu học |
| FR-03 | Arena tương tác | Mọi objective published nối tới thao tác và hệ quả; có Reset/Undo khi phù hợp |
| FR-04 | Tooling theo ngữ cảnh | Chọn hàm đổi input/output; sai có giải thích; không chấm bằng substring code |
| FR-05 | Pitfall Detective | Chọn lỗi và cách sửa/lý do; thấy hậu quả trước/sau; click dòng lỗi đơn lẻ chưa pass |
| FR-06 | Thực hành có validator | Input mới, expected invariant và feedback; không có nút tự xác nhận đã làm |
| FR-07 | Four-pillar gate | 3/4 chưa DONE; pass pillar cuối tự DONE; fail không tăng tiến độ |
| FR-08 | Khôi phục tiến độ | Reload giữ evidence đúng revision; storage lỗi có banner/export |
| FR-09 | Import/export | Validate, preview và atomic merge; file sai giữ nguyên trạng thái cũ |
| FR-10 | Path/prerequisite | Dependency cứng là DAG đã review; thấy lý do khóa; filter không bỏ điều kiện nền |
| FR-11 | Hint và nguồn | Hint ba mức, source xem được; reveal cần variant mới để lấy pass |
| FR-12 | Accessibility | 360/768/1440 px; hoàn thành bằng bàn phím; nhãn ngoài màu; reduced motion |
| FR-13 | Coverage có chứng cứ | Topic publish map đủ source DONE/minimum practice; micro-lab không tăng DONE topic |
| FR-14 | Error trung thực | Missing config/runtime/validator error có báo lỗi và retry; không tự thành công |
| FR-15 | Kiến thức tổng hợp, không gây rối vì nhiều nguồn | Flow chính học và làm bài trong app; một narrative và next action chính; nguồn học sâu tùy chọn, thuật ngữ/convention nhất quán giữa bài |

Given topic 07 có 3/4 pillar, khi mở tab thực hành nhưng chưa nộp lời giải hợp lệ, tiến độ giữ 3/4. Khi validator pass lời giải cuối với revision hiện hành, lưu evidence, tự chuyển DONE và reload vẫn còn.

## 6. P1, P2 và ngoài phạm vi

P1 tại M3: review queue theo heuristic 1–3–7–14 ngày, tìm kiếm không dấu, tiếp tục bài gần nhất, ghi lại lỗi cá nhân, Block I đầy đủ. XP nếu thêm chỉ cấp một lần/milestone, không thay thế skill. Mã Python tương đương có thể hiện trước khi runtime thật ra mắt.

P2: Supabase auth/sync, nhiều thiết bị, nhánh nghề, project tổng hợp, teacher dashboard nếu có nhu cầu. LLM tutor chỉ gợi ý có nguồn, không quyết định DONE. Chưa làm payment, leaderboard, chứng chỉ, IDE đầy đủ, arbitrary Python server, multiplayer hay microservices.

## 7. Tiến độ và đường học

Catalog readiness (`planned/draft/review/published`), mastery (`not_started/in_progress/done`) và access (`available/prerequisite_locked/unavailable`) độc lập. `needs_review` là cờ riêng, không xóa DONE chỉ vì đến ngày ôn. Revision đổi năng lực đánh giá có thể khiến evidence cũ không đủ cho DONE hiện hành; phải giải thích trên UI.

Mẫu số toàn curriculum là 100; core là 41. Đồng thời hiện “Bài đã phát hành: N”; không quảng cáo `done/N` thành phần trăm của 100 chủ đề. Tên “cốt lõi Fresher/Junior” mô tả ưu tiên của nguồn, không chứng nhận khả năng tuyển dụng.

Nội dung published luôn xem trước được; prerequisite cứng chỉ khóa assessment. Planned chỉ hiện metadata/objective/nguồn. Prerequisite chưa phát hành không được vô tình khóa pilot: cung cấp mini-prerequisite reviewed hoặc giữ recommended dependency có cảnh báo.

## 8. Yêu cầu phi chức năng

- Không cần đăng nhập/API key. Không fetch dataset ngoài lúc đang chơi. Offline toàn app chưa là MVP; chỉ kỳ vọng route/dataset đã tải có thể tiếp tục.
- Ngân sách mục tiêu: tương tác nhỏ ≤100ms p95 trên máy reference ghi rõ; LCP ≤2,5s, INP ≤200ms, CLS ≤0,1 trong profile test công bố. Chưa là kết quả đã đo.
- Dashboard không tải Monaco/Pyodide/React Flow; engine có error boundary riêng.
- Import/hydrate/migrate lỗi không ghi đè bản cũ; có export dự phòng.
- Local assessment là self-study, có thể sửa bằng DevTools; chứng nhận thật cần assessment server-side ở phase khác.

## 9. Câu hỏi mở và mặc định

| Câu hỏi | Chủ quyết định | Mặc định để tiếp tục |
|---|---|---|
| Nhánh nghề sau core? | Người dùng | Thứ tự nguồn + filter priority |
| Sync nhiều máy? | Người dùng | Local-only + JSON backup |
| Hosting? | Người dùng khi phát hành | Production build local, chưa deploy |
| Python thật ngay? | Pilot | Structured builder trước, gọi đúng tên |
| Ai review chuyên môn? | Chủ dự án | Reviewer độc lập/chuyên gia trước publish; chưa có thì giữ review |

Trước publish phải có source coverage, lời giải đúng/sai đã kiểm chứng, license cho dataset bundle và đủ bốn pillar chạy được. Không cần đợi quyết định P2 để xây M0/M1.
