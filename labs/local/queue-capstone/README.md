# Queue triage · bài 75–80 và 93

## Quyết định và dữ liệu

Đội hỗ trợ cần chọn ticket để xem sớm ngay lúc tiếp nhận. Mỗi dòng là một ticket. Nhãn breach xuất hiện sau khi có kết quả SLA. Hai feature backlog và priority có sẵn tại lúc chọn. CSV gồm 14 ticket do nhóm bài tập tạo riêng cho mô phỏng. CSV cùng mã ví dụ được cung cấp để thực hành trong repository này.

## Chạy lại

Dùng Python 3.11 trở lên. Gói vận hành bằng thư viện chuẩn. Từ thư mục này, dùng tên tệp đầu ra riêng của bạn.

```text
python -m queue_lab.train queue-model.local.json
python -m unittest discover -s tests -v
python -m queue_lab.api queue-model.local.json
```

Gửi POST tới `http://127.0.0.1:8765/predict` với JSON `{"backlog": 4, "priority": 1}` để nhận `{"review": true}`. GET `/monitor` trả số yêu cầu hợp lệ, bị từ chối và chênh mean score so với train. Dừng server bằng Ctrl+C. Kiểm thử tích hợp tự mở một cổng loopback tạm thời.

## Cấu trúc

| Vị trí | Vai trò |
|---|---|
| `queue_lab/data.py` | Đọc và kiểm CSV, trả dòng theo thứ tự thời gian |
| `queue_lab/features.py` | Biến đổi intake chung giữa train và predict |
| `queue_lab/train.py` và `evaluate.py` | Fit threshold, đối chiếu baseline và báo FP/FN theo kênh |
| `queue_lab/predict.py` và `api.py` | Xác thực, predict, log request ID và mô phỏng monitoring |
| `configs/`, `data/`, `tests/` | Cấu hình tái chạy, dữ liệu tổng hợp và phép kiểm |

## Kết quả và giới hạn

Chi phí giữ riêng = FP + 3 × FN. Dummy lớp đa số đạt 9, quy tắc vận hành đạt 6 và threshold học từ train đạt 4. Kênh email còn một FN. Kích thước chỉ sáu ticket giữ riêng, nên kết quả thuộc phạm vi minh họa. Theo dõi thêm hiệu quả theo kênh và nhãn đến trễ trước khi áp dụng vào quy trình thật. Tín hiệu mean score chỉ báo thay đổi đầu vào.
