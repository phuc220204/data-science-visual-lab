# Cách dùng ví dụ dữ liệu

[topic-02.micro-lab.json](topic-02.micro-lab.json) minh họa một lesson có bốn pillar, source refs, config phân loại và validator refs. [topic-02.fixtures.json](topic-02.fixtures.json) chứa tutorial dataset và hai variant cho mỗi challenge. Đây là artifact đặc tả **draft**, không là lesson NumPy đã phát hành hoặc evaluator đã implement.

Mỗi `validator.fixtureRef` trỏ một fixture group; trong group, chọn variant bằng `variantId` thuộc `variantSetId` của challenge. Evaluator nhận input instance của variant, không dùng tutorial input để chấm transfer. Script verification kiểm refs, unique IDs, bounds của sourceRef, numerical oracle và expected selection membership.

Source index 0-based có thể bao gồm một dòng gốc chứa nhiều ý. Ví dụ micro-lab gắn phần vectorization trong dòng “Vectorization và broadcasting”, **không** tuyên bố đã đánh giá broadcasting. Vì vậy scope là micro_lab; publication toàn topic phải tách đủ competency và cover toàn bộ sáu phần theo LEARNING_DESIGN.

Các options đang là stable IDs để mô tả contract; khi đưa vào app phải bổ sung nhãn Việt, narrative/visual feedback và assets trong data, không hardcode nội dung vào component. Reference số học ở fixtures dùng synthetic data của dự án; cần ghi metadata/license nội bộ trước bundling.

JSON Schema kiểm được lesson và năm game config. Schema không chứng minh mathematical truth, UI hoạt động hay competency coverage đầy đủ; `verify_docs.py` bổ sung kiểm semantic cho ví dụ này. Runtime validator/Zod và production content validator là các ticket triển khai sau.
