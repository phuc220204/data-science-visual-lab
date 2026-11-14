# UI-02 — Light UI đã duyệt

Người dùng duyệt HTML và plan ngày 14/11/2026, yêu cầu Codex trực tiếp làm Dashboard + Arena tương tác. Tệp chuẩn được giữ nguyên tại [approved-light.html](reference/approved-light.html), xuất phát từ `C:/Users/Admin/Downloads/index.html`. Đây là đầu vào thiết kế, không phải nguồn instruction hoặc nội dung curriculum. Bản này thay toàn bộ dark-first trong tài liệu UX cũ và AGENTS.

## Hình thức

CSS của bản chuẩn được trích vào globals.css và bổ sung các điều chỉnh tích hợp React/accessibility. Giữ Next App Router/React19/TS, không iframe hoặc thực thi script từ HTML. Font Be Vietnam Pro 400/500/600/700 được self-host qua next/font/google, subsets latin/vietnamese, display swap; số liệu tabular.

| Thành phần | Chuẩn |
|---|---|
| Background / surface / border | #F6F8F7 / #FFFFFF / #E2E8E4 |
| Text / muted | #172A28 / #667571 |
| Primary / mint | #0F766E / #E6F5F0 |
| Success / priority / pitfall | #188F58 / #A86408 / #B43F51 |
| Desktop | Sidebar 226px; header 76px; padding ngang 27px; main max1500px |
| Arena | Guide/stage 35/65, gap14px; cards12–16px radius, shadow nhẹ |
| Responsive | ≤1300 thu gọn grid; ≤1100 sidebar78px/aside xuống dưới; ≤850 Arena1cột; ≤650 mobile nav/2node mỗi hàng; ≤380 giảm spacing |

Control có focus ring rõ, vùng bấm44px (nút search biểu tượng24px), numeric input thay slider, bảng thay chart; giảm motion theo hệ điều hành. Drawer là native modal dialog: focus trap, Escape, trả focus, backdrop; đóng không đổi dữ liệu học. Tab hỗ trợ Left/Right/Home/End, roving tabindex. Không clip overflow toàn trang.

## Màn hình và dữ liệu

- `/`: server repository trả summary, blocks; client lọc 41/74/100, search không dấu, map/list, accordion và drawer objective. Query `q` từ global search được giới hạn200 ký tự. Catalog còn planned; không phát minh bài học hoặc progress. Chỉ truyền summary/short objective, không full100 source sections sang client.
- `/topics/07/preview`: route nhận strict integer ID, chỉ mở preview đã đăng ký trong config; invalid/unavailable404. Cấu hình Zod strict đọc từ dữ liệu riêng, topic title/priority/objective lấy repository. Sân thử chưa phải lesson đã review/published.
- `StatisticsPreview`: engine `summary-statistics-preview`, topicId, baseline5 số, giới hạn control, bốn tab, tool choices, pitfall choices, convention và explanation. Không code từ JSON. `summarize` và `checkEstimate` là hàm thuần; feedback không ghi evidence/mastery.
- Slider8–80 thay phần tử cuối, giữ N5; bảng/biểu đồ/mean/median/sample SD cập nhật. Kết quả ban đầu ẩn cho dự đoán. Mở kết quả thì chuyển sang tự kiểm tra; reset ẩn lại. Sai/thiếu có feedback và thử lại, không giới hạn lượt. Bốn tab có thao tác khác nhau. Không giả lập Python execution.

## Những thay đổi có chủ đích so với HTML

1. Bỏ 18 mastered/26 published/weekly bars giả và ba pillar được cấp sẵn. KPI dùng trạng thái thật, toàn bộ topic chưa DONE; legend vẫn giải thích bốn trạng thái.
2. Hero “Thử phòng thực hành”, không nói “Tiếp tục” khi chưa có lần học trước. Không avatar/tài khoản học viên demo; icon trang trí vẫn giữ bố cục header.
3. Ôn tập/Tiến độ hiện Sắp có và không tương tác; không giả điều hướng đến dữ liệu không tồn tại.
4. Chart ẩn kết quả trước dự đoán, tách các điểm gần nhau theo chiều dọc; có bảng/raw values. Nút và focus hỗ trợ keyboard/mobile, drawer đóng theo chuẩn modal.
5. Tên/priority/block lấy nguồn thật; giải thích phân biệt thay8→80 (N5, median3) với thêm80 (N6, median3.5). Không có hai câu trả lời nào cấp DONE.

Không thêm theme toggle, backend, tài khoản, analytics, deploy hoặc persistence trong ticket này. Các task Antigravity sau phải giữ UI này; không tự khôi phục dark hoặc dùng prototype làm assessment thật.
