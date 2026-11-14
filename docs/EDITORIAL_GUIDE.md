# Biên tập kiến thức thành một trải nghiệm học thống nhất

## 1. Yêu cầu của chủ sản phẩm

**“Output sản phẩm cuối cùng là việc học được tổng hợp, không bị lấy quá nhiều nguồn làm rối, khó học.”** Đây là nguyên tắc bắt buộc cho sản phẩm, không chỉ là yêu cầu viết tài liệu.

DS-100 không là kho liên kết hay trình đọc gom nhiều khóa học. Người học được dẫn qua một lộ trình đã biên tập: mục tiêu rõ, một cách giải thích chính, ví dụ nhất quán, tương tác đo được và bài chuyển ngữ cảnh. Nguồn internet dùng để kiểm chứng/biên soạn, không chuyển gánh nặng tổng hợp sang người học.

## 2. Hai lớp khác nhau

| Lớp | Có thể chứa | Người dùng chính |
|---|---|---|
| Research/provenance nội bộ | Nhiều nguồn chính thức, so sánh phiên bản, ghi bất đồng, evidence số học | Agent, tác giả, reviewer |
| Learning product | Một narrative đã thống nhất, một lesson sequence chính, feedback cùng cách diễn đạt | Người học |

Giữ provenance đầy đủ để tin cậy và tra cứu. Không đẩy toàn bộ SOURCES.md vào mỗi lesson. Link nguồn không phải yêu cầu bắt người học mở tab ngoài để hiểu khái niệm hoặc hoàn thành assessment.

## 3. Một đơn vị bài học chuẩn

Mỗi competency có một canonical explanation tiếng Việt, một visual mechanism, một ví dụ xuyên suốt và một câu hỏi kiểm chứng. Đi theo thứ tự:

1. **Vấn đề:** cần giải quyết gì và khi nào gặp.
2. **Bản chất:** quan hệ input–operation–output, giả định quan trọng.
3. **Thử:** dự đoán, thao tác trên visual, quan sát số liệu.
4. **Dùng đúng:** chọn tool và đọc output.
5. **Tránh sai:** một counterexample có hậu quả rõ, có thể sửa.
6. **Tự áp dụng:** input mới và rubric, liên kết với bài tiếp.

Đây là cách trình bày, không thay sáu phần nguồn hay bốn pillar. Không nhồi tất cả biến thể API/công thức vào lần đầu; mở rộng “Tìm hiểu sâu” khi người học cần. Hạn chế tải nhận thức bằng thứ tự, không cắt bỏ assumptions để làm bài có vẻ dễ.

## 4. Mặc định ít lựa chọn, có hướng dẫn

Dashboard ưu tiên **một hành động đề xuất tiếp theo** dựa trên bài đang học, prerequisite và priority. Preset mặc định “Cốt lõi”; map 100 bài và các nhánh vẫn xem được qua thao tác chủ động. Không đưa đồng thời 5 lộ trình nghề và 10 playlist để người mới phải tự quyết.

Arena mặc định một lesson sequence và một giải thích chính. Drawer “Nguồn và học sâu” chỉ mở theo yêu cầu; gợi tối đa 1–2 nguồn thực sự liên quan ở tầng đầu, “Xem tất cả nguồn” ở tầng tiếp. Đây là giới hạn hiển thị, không giới hạn việc ghi đầy đủ attribution bắt buộc.

Người học hoàn tất flow chính trong app mà không cần tài khoản nguồn bên ngoài, video trả phí, đăng ký thêm hoặc lựa chọn đọc nguồn A hay B. Người nâng cao vẫn được xem full source/provenance và phân tích khác biệt khi cần.

## 5. Kiến thức dùng chung và tránh lặp

Khi triển khai, tạo competency/glossary registry canonical gồm `id`, tên Việt/Anh, notation/units/convention, definition, prerequisites, firstTeachingTopicId và deepeningTopicIds. Topic reference cùng competency thay vì copy lời giải thích khác nhau. Đây là metadata biên tập, không tự suy mastery giữa các topic.

Ví dụ:

- Split/validation được giới thiệu ở 15, ứng dụng ở 19/20/21, không mỗi bài định nghĩa khác.
- Threshold xuất hiện ở 17/18; 51 đào sâu operating point, 52 gắn business cost. Không coi là ba bài lặp một slider.
- Missing được giới thiệu ở 04/12; 96 bổ sung MCAR/MAR/MNAR. Không đưa toàn lý thuyết thiếu dữ liệu vào lần đầu học cleaning.
- Mean/std và ddof dùng một convention có nhãn rõ; NumPy/pandas khác mặc định phải giải thích có chủ đích, không trộn kết quả.

Khi prerequisite chưa phát hành, mini-recap trong app giải thích đúng phần cần dùng; không đẩy người học đi tìm từ khóa ngoài rồi mới quay lại.

## 6. Ví dụ và dataset có liên kết

Dùng số ít họ dữ liệu được quản lý thống nhất: matrix số nhỏ cho bản chất; bán hàng/khách hàng hư cấu cho wrangling/SQL/metrics/engineering; scores/labels cho ML; bộ tài liệu nội bộ hư cấu cho RAG. Có thể nối thành bối cảnh một cửa hàng giả định khi phù hợp. Giữ dictionary, grain, tên cột, unit và positive-class convention nhất quán giữa bài.

Không ép mọi môn dùng một dataset nếu làm méo khái niệm. Ví dụ mới phải có lý do sư phạm và giới thiệu rõ, không thay dataset/chủ đề kinh doanh trong mỗi màn hình. Transfer dùng data khác tutorial để kiểm hiểu, nhưng ngữ cảnh được giải thích đủ, không đánh đố domain knowledge.

## 7. Quy trình tổng hợp trước authoring

1. Lấy sáu phần nguồn làm ranh giới năng lực.
2. Đọc reference chính thức đủ để giải đáp khái niệm/assumptions và kiểm đáp án; không thu thập link vô hạn.
3. Viết bản tổng hợp do dự án sở hữu: thuật ngữ, notation, flow, ví dụ và các ý cần đánh giá.
4. Đối chiếu glossary và các bài liền trước/sau để bỏ trùng và sửa mâu thuẫn.
5. Chọn một giải thích chính cho cấp độ này; các cách khác thành optional deep dive.
6. Reviewer kiểm cả tính đúng **và** sự liền mạch của trải nghiệm, sau đó mới publish.

Nguồn bất đồng: tác giả nêu assumption/version/context khác nhau trong authoring notes, chọn convention cho simulator, giải thích sự khác biệt ngắn khi ảnh hưởng kết quả. Không đặt hai kết luận mâu thuẫn cạnh nhau và để người mới tự phân xử.

## 8. Editorial acceptance

- Người mới biết thao tác tiếp theo, không phải chọn nguồn học trước khi bắt đầu.
- Mỗi bài có một narrative chính, không nhiều bản định nghĩa trùng nhau.
- Có thể hiểu và làm required challenges trong app, external links là tùy chọn.
- Thuật ngữ/notation/units/grain nhất quán với registry và các bài liên quan.
- Mọi interactive objective nối được với mục tiêu chung; không thêm game chỉ để trang trí.
- Deep dive không chặn flow cốt lõi; thông tin nguồn vẫn đầy đủ và truy cập được.
- Pilot quan sát người học có bị rối vì nhiều hướng dẫn/nguồn hay không; nếu có, sửa narrative và navigation trước khi thêm nội dung.

Reviewer có thể yêu cầu sửa một bài toán đúng về kỹ thuật nếu nó vẫn là tập hợp rời rạc nhiều nguồn. “Đúng kiến thức” và “học được theo một mạch” đều là điều kiện đạt.
