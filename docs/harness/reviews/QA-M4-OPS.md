# DS-100 · Vận hành và mở rộng thực hành ML

## Mốc 59 bài

**59/100 Arena chờ duyệt**, gồm 41 Bắt buộc và 18 Nên biết. Có 268 thử thách bắt buộc, 536 biến thể và 980 mục nguồn được ánh xạ. Catalog có 41 planned và 0 published ở mốc này.

| Bài | Bằng chứng chạy |
|---|---|
| 14, 26–29 | Pyodide chạy PCA, t-SNE, ARIMA, TF-IDF và bước SGD. [Gói local](../../../labs/local/model-practice/README.md) chạy UMAP, kiểm exact SHAP, pretrain và fine-tune tiny BERT, huấn luyện MLP và nạp checkpoint. BERT và baseline cùng đạt macro F1 1 trên sáu ví dụ giả lập. MLP đạt 95% trên holdout mô phỏng, so dummy 50%. |
| 32–34 | Collector nhận hai trang và bốn bản ghi từ API công khai. SQLAlchemy/pandas ghi staging east 250, west 200. Spark trên Java 17 đọc CSV, in Exchange và khớp pandas với East 20, North 40. |
| 36–40 | FastAPI đạt hai test route và schema. Image Docker chạy trên cổng loopback, host nhận review=true và model_version=triage-1. MLflow lưu 10 run và xác minh artifact. Arena tạo báo cáo tuần với nhãn trễ và luyện cấu hình cổng CI. [Gói vận hành local](../../../labs/local/ops-basics/README.md). |

Typecheck, lint, kiểm nội dung và 151/151 Vitest đạt tại mốc 59. Playwright theo phạm vi đạt 8/8 cho 26–29 và 16/16 cho 32–40. Workflow CI nằm trong gói bài tập và các lệnh kiểm/build tương đương đã chạy local. Việc duyệt nội dung và chạy GitHub Actions hosted là các bước độc lập.
