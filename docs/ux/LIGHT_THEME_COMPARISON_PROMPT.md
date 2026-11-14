# Prompt so sánh UI — Light theme / Be Vietnam Pro

Copy toàn bộ prompt bên dưới sang ChatGPT. Đây là phương án concept để so sánh, chưa thay theme của app đang triển khai.

```text
Bạn là Senior Product Designer và Frontend Designer. Hãy thiết kế một phương án UI mới cho “DS-100 Visual Lab”: ứng dụng tiếng Việt học Data Science bằng mô phỏng, thao tác dữ liệu và mini-game. Tôi cần ảnh concept và một HTML mockup chạy được để so sánh thiết kế.

MỤC TIÊU TRẢI NGHIỆM
Người học được dẫn qua một mạch kiến thức đã tổng hợp: hiểu vấn đề → dự đoán → thao tác → quan sát kết quả → giải thích → áp dụng. Mỗi màn hình giúp họ biết cần làm gì tiếp theo. Tài liệu tham khảo nằm trong drawer tùy chọn; việc học chính diễn ra ngay trong app.

HƯỚNG MỸ THUẬT
- Light theme, sáng, thoáng, tinh tế, chuyên nghiệp nhưng gần gũi; cảm giác một phòng thí nghiệm học tập hiện đại.
- Font chính: Be Vietnam Pro, hỗ trợ đầy đủ dấu tiếng Việt; HTML phải nạp font thật, font-weight 400/500/600/700. Chỉ số và bảng dùng tabular numbers.
- Nền #F6F8F7, surface trắng #FFFFFF, border #E2E8E4, chữ chính #172A28, chữ phụ #667571.
- Teal #0F766E làm màu hành động chính, mint #E6F5F0 cho vùng nhấn; xanh lá cho đạt, amber cho ưu tiên cốt lõi, rose cho cảnh báo sai kiến thức.
- Grid rõ ràng, nhiều khoảng thở, radius 12–16px, bóng nhẹ và viền mảnh. Typography có hierarchy, body dễ đọc. Chart và dữ liệu là điểm nhấn chính.
- Thiết kế như một sản phẩm học dùng hằng ngày: header gọn, workspace nổi bật, hạn chế chiều cao phần giới thiệu để nội dung thực hành xuất hiện sớm.

THIẾT KẾ HAI MÀN HÌNH CÙNG DESIGN SYSTEM

1. DASHBOARD — LỘ TRÌNH HỌC
- Sidebar gọn: Lộ trình, Phòng thực hành, Ôn tập, Tiến độ; header có tìm kiếm và hồ sơ nhỏ.
- Một thẻ hành động chính: “Tiếp tục bài học”, giới thiệu bài đang học và phần còn thiếu.
- Chỉ số phân biệt rõ: đã vững /100, cốt lõi /41, số bài đã phát hành. Số minh họa trong concept phải nhất quán và được đánh dấu dữ liệu demo.
- Bộ lọc: Cốt lõi (41), Mở rộng (74), Toàn bộ (100); tìm kiếm và đổi Bản đồ/Danh sách.
- Skill map chia chín khối, có node/thẻ và đường nối nhẹ. Trạng thái đọc được bằng chữ và icon: Đang biên soạn, Có thể học, Đang học, Đã vững.
- Hiển thị một nhóm bài thật: 02 NumPy; 03 Pandas và Data Wrangling; 04 Data Cleaning và EDA; 06 SQL; 07 Thống kê mô tả; 08 Xác suất; 09 Thống kê suy luận; 11 A/B Testing. Bài 11 là Nên biết; các bài còn lại trong nhóm này là Bắt buộc.
- Dùng đúng chín khối: I Nền tảng dữ liệu và thống kê (01–11); II Feature Engineering và Machine Learning (12–29); III Engineering và MLOps cơ bản (30–42); IV Toán, Thống kê và Risk nâng cao (43–58); V Business và Specialized Data Science (59–67); VI Data Engineering và Software Practice (68–78); VII Model Diagnostics nâng cao (79–83); VIII LLM, Embeddings và RAG (84–90); IX Communication, Experiment và System Design (91–100).
- Bài đang biên soạn có hành động “Xem mục tiêu”; chỉ bài có nội dung sẵn mới có hành động học.

2. TOPIC ARENA — “07. THỐNG KÊ MÔ TẢ”
- Header có breadcrumb, tên bài, badge Bắt buộc và mục tiêu ngắn gọn.
- Desktop chia khoảng 35% hướng dẫn, 65% mô phỏng; bên hướng dẫn có Bản chất / Công cụ / Bẫy lỗi / Thực hành.
- Sân mô phỏng nổi bật: dot plot hoặc histogram, mean/median markers, dữ liệu đầu vào, slider kèm ô nhập số và bảng kết quả dễ đối chiếu.
- Ví dụ chính xác: [2,3,3,4,8], thay giá trị cuối 8 thành 80, giữ N=5. Mean đổi 4→18.4; median giữ 3. Nếu hiển thị sample standard deviation: 2.345→34.443 với ddof=1.
- Lời hướng dẫn: “Thay đổi giá trị cuối và quan sát trung bình, trung vị”. Cho phép dự đoán trước khi hiện lời giải thích.
- Một ví dụ bẫy: dùng mean cho dữ liệu lệch mạnh mà bỏ qua phân phối; người học chọn vấn đề và cách xử lý, thấy feedback cụ thể.
- Thanh tiến độ gồm bốn trụ cột: Bản chất, Công cụ, Bắt lỗi, Thực hành. Mỗi trụ cột có thể có nhiều thử thách; ví dụ ba trụ cột đầu đã đủ 3/3, 2/2, 2/2, thực hành còn 0/2 thì tổng vẫn 3/4, chưa DONE.
- Nút “Nộp lời giải” kiểm tra bài làm. DONE chỉ xuất hiện tự động khi đủ toàn bộ thử thách và điều kiện của chủ đề. Phần chơi thử không tự cấp tiến độ.
- Drawer “Nguồn và học sâu” mặc định đóng. Nội dung learner-facing dùng tiếng Việt ngắn gọn, rõ nghĩa; metadata kỹ thuật dành cho phần chi tiết tùy chọn.

RESPONSIVE VÀ TƯƠNG TÁC
- Thiết kế desktop 1440px và mobile 390px; HTML vẫn dùng được ở 360px.
- Mobile chuyển một cột, chart/controls đọc được, nút thao tác khoảng 44px, thanh điều hướng không che nội dung.
- Bàn phím có focus rõ; slider có numeric input; biểu đồ có bảng dữ liệu; hỗ trợ reduced motion.
- Thể hiện được ít nhất trạng thái đang học, trả lời sai có gợi ý, đang biên soạn và hoàn thành.

ĐẦU RA
A. Dùng công cụ tạo ảnh để tạo hai ảnh UI high-fidelity riêng: một Dashboard, một Topic Arena, cùng visual language. Thể hiện màn hình ứng dụng thực tế, chữ tiếng Việt ngắn và dễ đọc; mockup phẳng, rõ bố cục, đủ sắc nét để đánh giá thiết kế. Ảnh chỉ thể hiện UI, không đưa mã HTML vào ảnh.
B. Dựng một file index.html tự chứa CSS và JavaScript để mở trực tiếp trong browser, bám sát các ảnh concept. Dùng Be Vietnam Pro qua Google Fonts với fallback sans-serif, icon SVG và chart SVG/HTML. Có thể chuyển Dashboard/Arena, đổi filter, mở drawer và kéo slider làm chart/mean/median cập nhật đúng. Không cần backend hoặc build tool.
C. Giải thích ngắn tối đa 5 quyết định thiết kế. Phân biệt rõ dữ liệu demo trong mockup với tiến độ thật của một ứng dụng đã triển khai.

Hãy tự chốt chi tiết còn thiếu theo mục tiêu trên. Ưu tiên tạo sản phẩm trực quan có thể đánh giá và tương tác; bắt đầu bằng ảnh concept, sau đó dựng HTML theo cùng thiết kế.
```
