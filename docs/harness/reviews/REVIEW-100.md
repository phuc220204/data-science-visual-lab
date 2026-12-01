# Hồ sơ Claude Max · 100 bài DS-100

Catalog có **100 review, 0 planned, 0 published**. Toàn bộ 41 bài Bắt buộc, 33 bài Nên biết và 26 bài Nâng cao có Arena mở được trong chế độ review. Tổng số hiện tại là **433 thử thách bắt buộc, 866 biến thể, 1.545 mục nguồn**.

## Cách duyệt

1. Mở Arena tại `http://127.0.0.1:3000`, vào đường dẫn của đúng revision trong bảng. Đọc Lý thuyết, thao tác trong Khám phá và đối chiếu bước tiếp theo.
2. Mở bundle JSON, đối chiếu từng mục với [nguồn giáo trình](../../../raw_docs/curriculum.source.json) và [hướng dẫn biên tập](../../EDITORIAL_GUIDE.md). `lesson.coverage` ánh xạ mục nguồn sang năng lực và thử thách. `variantSets` chứa fixture, lời giải tham chiếu và kiểu chấm.
3. Làm một biến thể, mở lời giải, và kiểm lại cơ chế dùng biến thể khác. Với bài mã, chạy lời giải và xem output trên fixture khác. Với bài xuất sản phẩm, đọc tệp HTML/JSON hoặc script chạy local.
4. Ghi kết quả theo lesson ID và revision. Chỉ đề xuất phê duyệt khi coverage, lý thuyết, bài thực hành và rubric đã kiểm. Tiến độ learner ở Arena review là tự kiểm tra.

## Gói chạy tái lập

- [Workflow cơ bản](../../../labs/local/workflow-basics/README.md) cho Git, Bash và lưu/nạp mô hình.
- [Queue capstone](../../../labs/local/queue-capstone/README.md) cho module, logging, API, đánh giá, baseline, tài liệu và monitoring cuối luồng.
- [Vận hành ML](../../../labs/local/ops-basics/README.md) cho API collection, SQLAlchemy, Spark, FastAPI, Docker, MLflow, Prefect và YAML.
- [Mô hình và RAG local](../../../labs/local/model-practice/README.md) cho projection, SHAP, PyTorch, learning curves, survival, NetworkX, GeoPandas và retrieval/generation. Số đo đi kèm dữ liệu tổng hợp để tái hiện. Khi model sinh không đạt kiểm chứng, pipeline giữ log và sử dụng câu trả lời trích từ evidence nếu có.
- [Hồ sơ M3](QA-M3.md), [bài bắt buộc](QA-M4-CORE.md), [vận hành](QA-M4-OPS.md) và [nhóm Nên biết](QA-M4-RECOMMENDED.md) giữ bằng chứng từng đợt.

## Kiểm thử bản bàn giao

- 192/192 Vitest và 210/210 Playwright đạt. Playwright chạy 109 ca review và 101 ca với hồ sơ phê duyệt thử trong Chromium, dùng các viewport 360, 768 và 1440 px. Typecheck, lint, kiểm schema/nguồn, kiểm nội dung runtime và build production đạt.
- Chromium đã nhập, gộp, tải lại và xuất đủ 866 bản nháp dùng đủ 100 ID. Tệp thử có 2.737.158 byte. Không phát sinh bằng chứng DONE từ bản sao thử.
- Production thật chỉ trả thông tin giới thiệu của bài chờ duyệt. Catalog API trả danh sách bundle và phê duyệt rỗng khi được hỏi đủ 100 ID. Bộ E2E dùng bản production cô lập có hồ sơ phê duyệt thử để kiểm DONE chính thức.
- Gói RAG local truy xuất đúng trong top 3 ở 50/50 câu hỏi tổng hợp. 0/5 câu sinh thử đạt định dạng gồm số và ID nguồn. Cả 5 câu dùng kết quả trích xuất, khớp giá trị và nguồn kỳ vọng.

## Bảng duyệt từng bài

| Arena | Ưu tiên | Revision | Thử thách | Mục nguồn | Rubric và đáp án |
| --- | --- | ---: | ---: | ---: | --- |
| [01 · Python thực chiến](http://127.0.0.1:3000/topic/01?review=1) | Bắt buộc | 1 | 6 | 23 | [Bundle 01](../../../src/data/lessons/topic-01.json) |
| [02 · NumPy](http://127.0.0.1:3000/topic/02?review=1) | Bắt buộc | 2 | 11 | 23 | [Bundle 02](../../../src/data/lessons/topic-02.json) |
| [03 · Pandas và Data Wrangling](http://127.0.0.1:3000/topic/03?review=1) | Bắt buộc | 2 | 10 | 26 | [Bundle 03](../../../src/data/lessons/topic-03.json) |
| [04 · Data Cleaning và EDA](http://127.0.0.1:3000/topic/04?review=1) | Bắt buộc | 1 | 6 | 19 | [Bundle 04](../../../src/data/lessons/topic-04.json) |
| [05 · Data Visualization](http://127.0.0.1:3000/topic/05?review=1) | Bắt buộc | 1 | 5 | 18 | [Bundle 05](../../../src/data/lessons/topic-05.json) |
| [06 · SQL](http://127.0.0.1:3000/topic/06?review=1) | Bắt buộc | 1 | 8 | 27 | [Bundle 06](../../../src/data/lessons/topic-06.json) |
| [07 · Thống kê mô tả](http://127.0.0.1:3000/topic/07?review=1) | Bắt buộc | 2 | 7 | 17 | [Bundle 07](../../../src/data/lessons/topic-07.json) |
| [08 · Xác suất](http://127.0.0.1:3000/topic/08?review=1) | Bắt buộc | 1 | 5 | 17 | [Bundle 08](../../../src/data/lessons/topic-08.json) |
| [09 · Thống kê suy luận](http://127.0.0.1:3000/topic/09?review=1) | Bắt buộc | 1 | 5 | 21 | [Bundle 09](../../../src/data/lessons/topic-09.json) |
| [10 · Correlation](http://127.0.0.1:3000/topic/10?review=1) | Bắt buộc | 1 | 4 | 15 | [Bundle 10](../../../src/data/lessons/topic-10.json) |
| [11 · A/B Testing](http://127.0.0.1:3000/topic/11?review=1) | Nên biết | 1 | 5 | 17 | [Bundle 11](../../../src/data/lessons/topic-11.json) |
| [12 · Feature Engineering](http://127.0.0.1:3000/topic/12?review=1) | Bắt buộc | 1 | 5 | 18 | [Bundle 12](../../../src/data/lessons/topic-12.json) |
| [13 · Feature Selection](http://127.0.0.1:3000/topic/13?review=1) | Nên biết | 1 | 4 | 16 | [Bundle 13](../../../src/data/lessons/topic-13.json) |
| [14 · Dimensionality Reduction](http://127.0.0.1:3000/topic/14?review=1) | Nên biết | 1 | 4 | 15 | [Bundle 14](../../../src/data/lessons/topic-14.json) |
| [15 · Machine Learning Fundamentals](http://127.0.0.1:3000/topic/15?review=1) | Bắt buộc | 1 | 4 | 16 | [Bundle 15](../../../src/data/lessons/topic-15.json) |
| [16 · Regression](http://127.0.0.1:3000/topic/16?review=1) | Bắt buộc | 1 | 4 | 14 | [Bundle 16](../../../src/data/lessons/topic-16.json) |
| [17 · Classification](http://127.0.0.1:3000/topic/17?review=1) | Bắt buộc | 1 | 4 | 17 | [Bundle 17](../../../src/data/lessons/topic-17.json) |
| [18 · Model Evaluation](http://127.0.0.1:3000/topic/18?review=1) | Bắt buộc | 1 | 4 | 16 | [Bundle 18](../../../src/data/lessons/topic-18.json) |
| [19 · Cross-Validation](http://127.0.0.1:3000/topic/19?review=1) | Bắt buộc | 1 | 4 | 15 | [Bundle 19](../../../src/data/lessons/topic-19.json) |
| [20 · Data Leakage](http://127.0.0.1:3000/topic/20?review=1) | Bắt buộc | 1 | 5 | 17 | [Bundle 20](../../../src/data/lessons/topic-20.json) |
| [21 · Pipeline và ColumnTransformer](http://127.0.0.1:3000/topic/21?review=1) | Bắt buộc | 1 | 5 | 20 | [Bundle 21](../../../src/data/lessons/topic-21.json) |
| [22 · Hyperparameter Tuning](http://127.0.0.1:3000/topic/22?review=1) | Bắt buộc | 1 | 4 | 17 | [Bundle 22](../../../src/data/lessons/topic-22.json) |
| [23 · Imbalanced Data](http://127.0.0.1:3000/topic/23?review=1) | Bắt buộc | 1 | 4 | 18 | [Bundle 23](../../../src/data/lessons/topic-23.json) |
| [24 · Unsupervised Learning](http://127.0.0.1:3000/topic/24?review=1) | Nên biết | 1 | 4 | 14 | [Bundle 24](../../../src/data/lessons/topic-24.json) |
| [25 · Anomaly Detection](http://127.0.0.1:3000/topic/25?review=1) | Nên biết | 1 | 4 | 14 | [Bundle 25](../../../src/data/lessons/topic-25.json) |
| [26 · Model Interpretability](http://127.0.0.1:3000/topic/26?review=1) | Nên biết | 1 | 4 | 17 | [Bundle 26](../../../src/data/lessons/topic-26.json) |
| [27 · Time Series](http://127.0.0.1:3000/topic/27?review=1) | Nên biết | 1 | 4 | 18 | [Bundle 27](../../../src/data/lessons/topic-27.json) |
| [28 · NLP](http://127.0.0.1:3000/topic/28?review=1) | Nên biết | 1 | 4 | 20 | [Bundle 28](../../../src/data/lessons/topic-28.json) |
| [29 · Deep Learning và PyTorch](http://127.0.0.1:3000/topic/29?review=1) | Nên biết | 1 | 4 | 22 | [Bundle 29](../../../src/data/lessons/topic-29.json) |
| [30 · Git](http://127.0.0.1:3000/topic/30?review=1) | Bắt buộc | 1 | 4 | 16 | [Bundle 30](../../../src/data/lessons/topic-30.json) |
| [31 · Linux và Terminal](http://127.0.0.1:3000/topic/31?review=1) | Bắt buộc | 1 | 4 | 19 | [Bundle 31](../../../src/data/lessons/topic-31.json) |
| [32 · API và Data Collection](http://127.0.0.1:3000/topic/32?review=1) | Nên biết | 1 | 4 | 17 | [Bundle 32](../../../src/data/lessons/topic-32.json) |
| [33 · Database Connection từ Python](http://127.0.0.1:3000/topic/33?review=1) | Nên biết | 1 | 4 | 14 | [Bundle 33](../../../src/data/lessons/topic-33.json) |
| [34 · Spark Basics](http://127.0.0.1:3000/topic/34?review=1) | Nên biết | 1 | 4 | 18 | [Bundle 34](../../../src/data/lessons/topic-34.json) |
| [35 · Save/Load Model](http://127.0.0.1:3000/topic/35?review=1) | Bắt buộc | 1 | 4 | 15 | [Bundle 35](../../../src/data/lessons/topic-35.json) |
| [36 · FastAPI](http://127.0.0.1:3000/topic/36?review=1) | Nên biết | 1 | 4 | 19 | [Bundle 36](../../../src/data/lessons/topic-36.json) |
| [37 · Docker](http://127.0.0.1:3000/topic/37?review=1) | Nên biết | 1 | 4 | 18 | [Bundle 37](../../../src/data/lessons/topic-37.json) |
| [38 · MLflow](http://127.0.0.1:3000/topic/38?review=1) | Nên biết | 1 | 4 | 15 | [Bundle 38](../../../src/data/lessons/topic-38.json) |
| [39 · Model Monitoring](http://127.0.0.1:3000/topic/39?review=1) | Nên biết | 1 | 4 | 15 | [Bundle 39](../../../src/data/lessons/topic-39.json) |
| [40 · CI/CD cho ML](http://127.0.0.1:3000/topic/40?review=1) | Nên biết | 1 | 4 | 16 | [Bundle 40](../../../src/data/lessons/topic-40.json) |
| [41 · Testing](http://127.0.0.1:3000/topic/41?review=1) | Bắt buộc | 1 | 4 | 17 | [Bundle 41](../../../src/data/lessons/topic-41.json) |
| [42 · Workflow dự án Data Science](http://127.0.0.1:3000/topic/42?review=1) | Bắt buộc | 1 | 4 | 19 | [Bundle 42](../../../src/data/lessons/topic-42.json) |
| [43 · Toán cho Machine Learning: Đại số tuyến tính](http://127.0.0.1:3000/topic/43?review=1) | Nên biết | 1 | 4 | 16 | [Bundle 43](../../../src/data/lessons/topic-43.json) |
| [44 · Calculus cho Machine Learning](http://127.0.0.1:3000/topic/44?review=1) | Nâng cao | 1 | 4 | 14 | [Bundle 44](../../../src/data/lessons/topic-44.json) |
| [45 · Optimization](http://127.0.0.1:3000/topic/45?review=1) | Nâng cao | 1 | 4 | 15 | [Bundle 45](../../../src/data/lessons/topic-45.json) |
| [46 · Information Theory](http://127.0.0.1:3000/topic/46?review=1) | Nâng cao | 1 | 4 | 14 | [Bundle 46](../../../src/data/lessons/topic-46.json) |
| [47 · Bayesian Statistics](http://127.0.0.1:3000/topic/47?review=1) | Nâng cao | 1 | 4 | 14 | [Bundle 47](../../../src/data/lessons/topic-47.json) |
| [48 · Monte Carlo và Simulation](http://127.0.0.1:3000/topic/48?review=1) | Nâng cao | 1 | 4 | 15 | [Bundle 48](../../../src/data/lessons/topic-48.json) |
| [49 · Causal Inference](http://127.0.0.1:3000/topic/49?review=1) | Nâng cao | 1 | 4 | 17 | [Bundle 49](../../../src/data/lessons/topic-49.json) |
| [50 · Model Calibration](http://127.0.0.1:3000/topic/50?review=1) | Nên biết | 1 | 4 | 14 | [Bundle 50](../../../src/data/lessons/topic-50.json) |
| [51 · Threshold Tuning](http://127.0.0.1:3000/topic/51?review=1) | Nên biết | 1 | 4 | 15 | [Bundle 51](../../../src/data/lessons/topic-51.json) |
| [52 · Cost-Sensitive Learning](http://127.0.0.1:3000/topic/52?review=1) | Nên biết | 1 | 4 | 13 | [Bundle 52](../../../src/data/lessons/topic-52.json) |
| [53 · Uncertainty](http://127.0.0.1:3000/topic/53?review=1) | Nâng cao | 1 | 4 | 14 | [Bundle 53](../../../src/data/lessons/topic-53.json) |
| [54 · Data Sampling](http://127.0.0.1:3000/topic/54?review=1) | Bắt buộc | 1 | 4 | 12 | [Bundle 54](../../../src/data/lessons/topic-54.json) |
| [55 · Data Validation](http://127.0.0.1:3000/topic/55?review=1) | Bắt buộc | 1 | 4 | 14 | [Bundle 55](../../../src/data/lessons/topic-55.json) |
| [56 · Data Governance](http://127.0.0.1:3000/topic/56?review=1) | Nâng cao | 1 | 4 | 13 | [Bundle 56](../../../src/data/lessons/topic-56.json) |
| [57 · Privacy và Data Ethics](http://127.0.0.1:3000/topic/57?review=1) | Bắt buộc | 1 | 4 | 15 | [Bundle 57](../../../src/data/lessons/topic-57.json) |
| [58 · Fairness và Bias](http://127.0.0.1:3000/topic/58?review=1) | Nâng cao | 1 | 4 | 12 | [Bundle 58](../../../src/data/lessons/topic-58.json) |
| [59 · Business Understanding](http://127.0.0.1:3000/topic/59?review=1) | Bắt buộc | 1 | 4 | 14 | [Bundle 59](../../../src/data/lessons/topic-59.json) |
| [60 · KPI và Metrics Design](http://127.0.0.1:3000/topic/60?review=1) | Bắt buộc | 1 | 5 | 15 | [Bundle 60](../../../src/data/lessons/topic-60.json) |
| [61 · Cohort Analysis](http://127.0.0.1:3000/topic/61?review=1) | Nên biết | 1 | 4 | 11 | [Bundle 61](../../../src/data/lessons/topic-61.json) |
| [62 · Funnel Analysis](http://127.0.0.1:3000/topic/62?review=1) | Nên biết | 1 | 4 | 12 | [Bundle 62](../../../src/data/lessons/topic-62.json) |
| [63 · Customer Analytics](http://127.0.0.1:3000/topic/63?review=1) | Nên biết | 1 | 4 | 14 | [Bundle 63](../../../src/data/lessons/topic-63.json) |
| [64 · Survival Analysis](http://127.0.0.1:3000/topic/64?review=1) | Nâng cao | 1 | 4 | 15 | [Bundle 64](../../../src/data/lessons/topic-64.json) |
| [65 · Recommender Systems](http://127.0.0.1:3000/topic/65?review=1) | Nâng cao | 1 | 4 | 16 | [Bundle 65](../../../src/data/lessons/topic-65.json) |
| [66 · Graph Data và Graph ML](http://127.0.0.1:3000/topic/66?review=1) | Nâng cao | 1 | 4 | 13 | [Bundle 66](../../../src/data/lessons/topic-66.json) |
| [67 · Geospatial Data](http://127.0.0.1:3000/topic/67?review=1) | Nâng cao | 1 | 4 | 15 | [Bundle 67](../../../src/data/lessons/topic-67.json) |
| [68 · Data Warehouse và Data Modeling](http://127.0.0.1:3000/topic/68?review=1) | Nên biết | 1 | 4 | 14 | [Bundle 68](../../../src/data/lessons/topic-68.json) |
| [69 · ETL và ELT](http://127.0.0.1:3000/topic/69?review=1) | Nên biết | 1 | 4 | 14 | [Bundle 69](../../../src/data/lessons/topic-69.json) |
| [70 · Workflow Orchestration](http://127.0.0.1:3000/topic/70?review=1) | Nâng cao | 1 | 4 | 15 | [Bundle 70](../../../src/data/lessons/topic-70.json) |
| [71 · Batch vs Streaming](http://127.0.0.1:3000/topic/71?review=1) | Nâng cao | 1 | 4 | 13 | [Bundle 71](../../../src/data/lessons/topic-71.json) |
| [72 · Feature Store](http://127.0.0.1:3000/topic/72?review=1) | Nâng cao | 1 | 4 | 12 | [Bundle 72](../../../src/data/lessons/topic-72.json) |
| [73 · Experiment Reproducibility](http://127.0.0.1:3000/topic/73?review=1) | Bắt buộc | 1 | 4 | 16 | [Bundle 73](../../../src/data/lessons/topic-73.json) |
| [74 · Configuration Management](http://127.0.0.1:3000/topic/74?review=1) | Nên biết | 1 | 4 | 14 | [Bundle 74](../../../src/data/lessons/topic-74.json) |
| [75 · Logging](http://127.0.0.1:3000/topic/75?review=1) | Bắt buộc | 1 | 4 | 14 | [Bundle 75](../../../src/data/lessons/topic-75.json) |
| [76 · Python Project Structure](http://127.0.0.1:3000/topic/76?review=1) | Bắt buộc | 1 | 4 | 13 | [Bundle 76](../../../src/data/lessons/topic-76.json) |
| [77 · Code Quality](http://127.0.0.1:3000/topic/77?review=1) | Bắt buộc | 1 | 4 | 15 | [Bundle 77](../../../src/data/lessons/topic-77.json) |
| [78 · Documentation](http://127.0.0.1:3000/topic/78?review=1) | Bắt buộc | 1 | 4 | 13 | [Bundle 78](../../../src/data/lessons/topic-78.json) |
| [79 · Error Analysis](http://127.0.0.1:3000/topic/79?review=1) | Bắt buộc | 1 | 4 | 14 | [Bundle 79](../../../src/data/lessons/topic-79.json) |
| [80 · Baseline Model](http://127.0.0.1:3000/topic/80?review=1) | Bắt buộc | 1 | 4 | 11 | [Bundle 80](../../../src/data/lessons/topic-80.json) |
| [81 · Learning Curve](http://127.0.0.1:3000/topic/81?review=1) | Nên biết | 1 | 4 | 10 | [Bundle 81](../../../src/data/lessons/topic-81.json) |
| [82 · Validation Curve](http://127.0.0.1:3000/topic/82?review=1) | Nên biết | 1 | 4 | 9 | [Bundle 82](../../../src/data/lessons/topic-82.json) |
| [83 · Explainability vs Predictive Performance](http://127.0.0.1:3000/topic/83?review=1) | Nên biết | 1 | 4 | 11 | [Bundle 83](../../../src/data/lessons/topic-83.json) |
| [84 · LLM và Generative AI](http://127.0.0.1:3000/topic/84?review=1) | Nâng cao | 1 | 4 | 15 | [Bundle 84](../../../src/data/lessons/topic-84.json) |
| [85 · Embeddings](http://127.0.0.1:3000/topic/85?review=1) | Nâng cao | 1 | 4 | 14 | [Bundle 85](../../../src/data/lessons/topic-85.json) |
| [86 · Vector Database](http://127.0.0.1:3000/topic/86?review=1) | Nâng cao | 1 | 4 | 13 | [Bundle 86](../../../src/data/lessons/topic-86.json) |
| [87 · RAG](http://127.0.0.1:3000/topic/87?review=1) | Nâng cao | 1 | 4 | 17 | [Bundle 87](../../../src/data/lessons/topic-87.json) |
| [88 · RAG Evaluation](http://127.0.0.1:3000/topic/88?review=1) | Nâng cao | 1 | 4 | 13 | [Bundle 88](../../../src/data/lessons/topic-88.json) |
| [89 · Prompt Engineering](http://127.0.0.1:3000/topic/89?review=1) | Nên biết | 1 | 4 | 14 | [Bundle 89](../../../src/data/lessons/topic-89.json) |
| [90 · LLM Application Safety](http://127.0.0.1:3000/topic/90?review=1) | Nâng cao | 1 | 4 | 14 | [Bundle 90](../../../src/data/lessons/topic-90.json) |
| [91 · Communication và Data Storytelling](http://127.0.0.1:3000/topic/91?review=1) | Bắt buộc | 1 | 4 | 13 | [Bundle 91](../../../src/data/lessons/topic-91.json) |
| [92 · Stakeholder Communication](http://127.0.0.1:3000/topic/92?review=1) | Bắt buộc | 1 | 4 | 13 | [Bundle 92](../../../src/data/lessons/topic-92.json) |
| [93 · Project Design](http://127.0.0.1:3000/topic/93?review=1) | Bắt buộc | 1 | 4 | 15 | [Bundle 93](../../../src/data/lessons/topic-93.json) |
| [94 · Experiment Design](http://127.0.0.1:3000/topic/94?review=1) | Nên biết | 1 | 5 | 15 | [Bundle 94](../../../src/data/lessons/topic-94.json) |
| [95 · Multiple Hypothesis Testing](http://127.0.0.1:3000/topic/95?review=1) | Nâng cao | 1 | 4 | 11 | [Bundle 95](../../../src/data/lessons/topic-95.json) |
| [96 · Missing Data Theory](http://127.0.0.1:3000/topic/96?review=1) | Nâng cao | 1 | 4 | 13 | [Bundle 96](../../../src/data/lessons/topic-96.json) |
| [97 · Multicollinearity](http://127.0.0.1:3000/topic/97?review=1) | Nên biết | 1 | 4 | 13 | [Bundle 97](../../../src/data/lessons/topic-97.json) |
| [98 · Statistical vs Practical Significance](http://127.0.0.1:3000/topic/98?review=1) | Bắt buộc | 1 | 4 | 13 | [Bundle 98](../../../src/data/lessons/topic-98.json) |
| [99 · Data Contract](http://127.0.0.1:3000/topic/99?review=1) | Nâng cao | 1 | 4 | 15 | [Bundle 99](../../../src/data/lessons/topic-99.json) |
| [100 · System Design cho Machine Learning](http://127.0.0.1:3000/topic/100?review=1) | Nâng cao | 1 | 4 | 19 | [Bundle 100](../../../src/data/lessons/topic-100.json) |
