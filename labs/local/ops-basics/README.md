# API, database và vận hành ML

Dùng một virtual environment Python 3.13. Cài bộ dependency bằng `python -m pip install -r requirements.txt`. Chạy lệnh từ thư mục gói. Chọn tên riêng cho tệp và thư mục đầu ra.

| Bài | Lệnh | Bằng chứng |
| --- | --- | --- |
| 32 | `python collector.py release-sample --pages 2` | Tải trang release công khai của pandas qua GitHub REST, ghi tệp raw và CSV chuẩn hóa. Bài mô phỏng trong trình duyệt kiểm retry trên dữ liệu cố định. |
| 33 | `python stage_orders.py --demo` | SQLAlchemy và pandas ghi staging, kết quả east 250 và west 200. Tùy chọn dùng DB demo riêng qua biến `DS100_DEMO_DATABASE_URL`. |
| 34 | `python spark_compare.py` | Java 17 và PySpark local đọc CSV có schema, in kế hoạch, so kết quả Spark với pandas. |
| 36 | `python -m unittest -v test_service` | Gọi API với payload hợp lệ và ngoài hợp đồng. OpenAPI có đường predict. |
| 37 | Xem đoạn Docker dưới đây | Build image có base digest cố định rồi gọi /predict từ host. |
| 38 | `python track.py mlruns-demo` | Theo dõi 10 runs, kiểm file metrics của ứng viên đứng đầu. |
| 39 | Chạy bài trong trình duyệt và tải `monitor.json` | Báo cáo tuần giữ mẫu số labeled, missing và prediction rate riêng. |
| 70 | `python orchestrate.py dag-run-local` | Prefect local chạy DAG, retry lỗi nguồn giả lập và đối chiếu sản phẩm khi chạy lại. |
| 74 | `python config_example.py config.example.yaml --seed 9` | Đọc YAML an toàn, đối chiếu schema và thứ tự CLI > env > file > defaults. |
| 40 | Xem `workflow.example.yml` | Mẫu CI để học trigger PR và điều kiện build main. Các lệnh lint, test và build có thể chạy local. |

Để chạy Uvicorn trực tiếp, tạo artifact local rồi dùng mặc định `model.joblib` trong cùng thư mục. Người học có thể đặt `DS100_MODEL_PATH` trỏ đến artifact mình vừa tạo.

```text
python service.py model.joblib
python -m uvicorn service:app --host 127.0.0.1 --port 8000
```

Chạy Docker trên máy có daemon đang hoạt động:

```text
docker build -t ds100-lab-model:demo .
docker run --name ds100-lab-model --rm -p 127.0.0.1:8080:8000 ds100-lab-model:demo
```

Tại host, kiểm GET `/health` và POST `/predict` với JSON `{"backlog":8,"priority":2}`, dự kiến nhận `{"review":true,"model_version":"triage-1"}`. Kiểm `/docs` và dừng container khi hoàn thành.

Đối chiếu bước verify trong workflow bằng `ruff check service.py test_service.py`, `ruff format --check service.py test_service.py` và `python -m unittest -v test_service`. Workflow mẫu được lưu trong thư mục bài tập. Việc build tại máy và chạy trên GitHub Actions có bằng chứng riêng.
