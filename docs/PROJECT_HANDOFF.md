# Bàn giao dự án DS-100 Visual Lab

Cập nhật ngày 24/11/2026. Mốc mã nguồn ứng dụng là `378f5d7` trên nhánh `main`. [CI của mốc này](https://github.com/phuc220204/data-science-visual-lab/actions/runs/43596942670) đã pass. Tài liệu này là điểm bắt đầu khi chuyển máy hoặc mở chat mới.

## Mục tiêu và phạm vi sản phẩm

**Người dùng:** người học Data Science bằng tiếng Việt, ưu tiên hiểu bản chất qua mô phỏng, thử thách và phản hồi.

**Trải nghiệm cốt lõi:** trình bày một mạch kiến thức đã tổng hợp, cho người học một bước tiếp theo rõ ràng và để nguồn đọc sâu ở phần tùy chọn. Giữ thuật ngữ và quy ước nhất quán giữa các bài.

| Hạng mục | Trạng thái tại mốc bàn giao |
|---|---|
| Dashboard `/` | 100 chủ đề, 9 khối, lọc 41/74/100, tìm kiếm không dấu, bản đồ/danh sách và drawer mục tiêu |
| Arena `/topics/07/preview` | Sân thử Thống kê mô tả với bốn tab, slider, biểu đồ, bảng số và phản hồi tự kiểm tra |
| Nội dung và tiến độ | 100 chủ đề đang biên soạn. Bài 07 đầy đủ, chấm có bằng chứng và lưu tiến độ vẫn thuộc các task tiếp theo |
| Giao diện | Light theme trắng/mint/teal và Be Vietnam Pro theo HTML đã duyệt |
| Production | URL deploy chưa được xác minh tại thời điểm bàn giao |

## Nguồn chuẩn để ra quyết định

1. [PRD](PRD.md), [Acceptance Tests](ACCEPTANCE_TESTS.md) và [Editorial Guide](EDITORIAL_GUIDE.md) quy định trải nghiệm và tiêu chí nghiệm thu. Đặc biệt, FR-15 và AT-31/32 yêu cầu học và làm bài được trong app với một mạch giải thích chính.
2. [Architecture](ARCHITECTURE.md), [Data Schema](DATA_SCHEMA.md) và [Assessment & Progress](ASSESSMENT_PROGRESS.md) quy định ranh giới kỹ thuật. Giữ ID, tiêu đề, ưu tiên và sáu phần từ [nguồn giáo trình](../raw_docs/curriculum.source.json). Chỉ cấp DONE khi mọi thử thách bắt buộc ở cả bốn trụ cột có bằng chứng hợp lệ. Sân thử chỉ cho phản hồi tự kiểm tra.
3. [Light UI Handoff](ux/LIGHT_UI_HANDOFF.md) và [HTML tham chiếu](ux/reference/approved-light.html) mô tả giao diện hiện hành. **Liquid Glass là yêu cầu thiết kế đang chờ.** Khi có task riêng, dùng kính mờ ở điều hướng và điều khiển, giữ vùng chữ, bảng và biểu đồ đủ đặc để đọc. Giữ Be Vietnam Pro, bố cục, nội dung, tương tác và luồng UX. Nếu đã có HTML concept mới ở ngoài repo, mang file đó sang PC mới để đối chiếu.
4. [Status](STATUS.md) và [Implementation Plan](IMPLEMENTATION_PLAN.md) ghi lịch sử và thứ tự làm việc. Antigravity nhận task trực tiếp từ chủ sản phẩm và tự kiểm tra. Codex review độc lập khi được yêu cầu. Các đoạn cũ mô tả Codex làm trung gian là lịch sử.

## Cài và kiểm tra trên PC mới

Cài Git, Node.js **24.x** và npm **11+**, rồi mở PowerShell trong thư mục cha bạn muốn dùng.

```powershell
git clone https://github.com/phuc220204/data-science-visual-lab.git
cd data-science-visual-lab
git status --short --branch
git log -1 --oneline

npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run dev
```

Build tự chạy kiểm tra curriculum. Ở mốc bàn giao, kỳ vọng 55 test pass. Tại [Dashboard](http://localhost:3000), tìm `thong ke mo ta` và kiểm tra kết quả có topic 07. Tại [Arena](http://localhost:3000/topics/07/preview), đặt giá trị cuối là 80 rồi mở kết quả. Kỳ vọng mean **18.4**, median **3**, độ lệch chuẩn mẫu khoảng **34.443**. Đường dẫn `/topics/7abc/preview` phải trả 404.

Bản local hiện tại dùng dữ liệu trong repo, không cần database hay biến môi trường. Dùng `npm ci` để tạo lại dependencies. Các thư mục `node_modules`, `.next` và log agent là dữ liệu phát sinh trên từng máy.

## Task tiếp theo

**DATA-01 đã hoàn tất.** Khi chủ sản phẩm giao phần nội dung, bắt đầu **CONTENT-07**. Soạn bài Thống kê mô tả bao phủ nguồn, có tình huống thực hành, đáp án kiểm chứng được và hai biến thể tương đương mỗi thử thách. Giữ trạng thái review cho đến khi đạt điều kiện phát hành.

Sau CONTENT-07, làm **FE-01** cho evaluator và evidence, sau đó làm simulator và tích hợp Arena thật (**FE-02, FE-04**), rồi lưu tiến độ (**FE-05**). Nếu chủ sản phẩm giao Liquid Glass trước, xử lý thành task giao diện riêng và chạy lại các luồng Dashboard/Arena.

Khi kết thúc mỗi task, ghi commit, file đã đổi, bằng chứng kiểm tra, giới hạn còn lại và task kế tiếp trong bàn giao.
