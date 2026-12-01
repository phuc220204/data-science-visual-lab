# Bản đồ curriculum 100 chủ đề

Tên, ID, block và priority bên dưới lấy trực tiếp từ Word. **Engine và hoạt động là đề xuất thiết kế**, không phải nội dung nguyên văn. Mỗi hàng là blueprint, chưa phải lesson playable/published.

Nguồn đã kiểm: 100 topic / 9 khối / 600 phần; 41 Bắt buộc, 33 Nên biết, 26 Nâng cao. Bảng tĩnh thể hiện đề xuất, trạng thái thực của từng bài nằm trong catalog sinh từ nguồn và STATUS. Không có prerequisite cứng nào đã được công bố; author/reviewer phải xây DAG trước khi khóa assessment.

Mốc: M1 topic 07; M2 thêm 02, 03, 20, 51; M3 đủ 01–11; sau đó ưu tiên 41 core trên toàn 9 khối. Mẫu số tiến độ toàn curriculum luôn 100, core luôn 41.

Mỗi topic vẫn phải qua bốn pillar. Một hoạt động gợi ý dưới đây không đủ để tự hoàn thành source DONE; xem LEARNING_DESIGN và CONTENT_PIPELINE.

## KHỐI I - NỀN TẢNG DỮ LIỆU VÀ THỐNG KÊ

11 topic; Bắt buộc: 10, Nên biết: 1, Nâng cao: 0.

| Mã / chủ đề | Ưu tiên nguồn | Engine đề xuất | Hoạt động đề xuất | Anchor |
|---|---|---|---|---|
| 01. Python thực chiến | Bắt buộc | CODE_REFACTOR_LAB | Viết và chạy Python trên tệp JSON, tách load/clean/summarize | p0141 |
| 02. NumPy | Bắt buộc | MATRIX_SHAPER | Đổi shape/axis/mask/broadcast và chạy bài thực hành NumPy | p0173 |
| 03. Pandas và Data Wrangling | Bắt buộc | MATRIX_SHAPER | Ghép customer/order/product và tổng hợp doanh thu bằng pandas | p0205 |
| 04. Data Cleaning và EDA | Bắt buộc | DECISION_SCENARIO | Phân tích mẫu bán lẻ thật, xuất báo cáo EDA và bảng vi phạm | p0240 |
| 05. Data Visualization | Bắt buộc | DECISION_SCENARIO | Dựng năm biểu đồ và ghép trang dashboard tĩnh | p0268 |
| 06. SQL | Bắt buộc | CODE_REFACTOR_LAB | Chạy JOIN/CTE/window trong SQLite và kiểm grain, NULL, số dòng | p0295 |
| 07. Thống kê mô tả | Bắt buộc | PARAMETER_SIMULATOR | Thêm outlier, so summary theo segment và sample/population | p0331 |
| 08. Xác suất | Bắt buộc | DECISION_SCENARIO | Lọc sample space, mô phỏng coin/dice và đảo điều kiện Bayes | p0357 |
| 09. Thống kê suy luận | Bắt buộc | DECISION_SCENARIO | So Welch và Mann–Whitney, báo p-value, CI và effect size | p0383 |
| 10. Correlation | Bắt buộc | DECISION_SCENARIO | Biến đổi scatterplot, so Pearson/Spearman và counterexample causal | p0413 |
| 11. A/B Testing | Nên biết | DECISION_SCENARIO | Chọn randomization unit/metric/stopping rule, so CI/lift và peeking | p0437 |

## KHỐI II - FEATURE ENGINEERING VÀ MACHINE LEARNING

18 topic; Bắt buộc: 10, Nên biết: 8, Nâng cao: 0.

| Mã / chủ đề | Ưu tiên nguồn | Engine đề xuất | Hoạt động đề xuất | Anchor |
|---|---|---|---|---|
| 12. Feature Engineering | Bắt buộc | CODE_REFACTOR_LAB | Lắp feature từ ngày/ratio/missing, kiểm availability và fit scope | p0466 |
| 13. Feature Selection | Nên biết | CODE_REFACTOR_LAB | Chọn feature trong fold, so stability và validation score | p0493 |
| 14. Dimensionality Reduction | Nên biết | CODE_REFACTOR_LAB | Xoay PCA projection, chọn variance budget và phát hiện fit trước split | p0518 |
| 15. Machine Learning Fundamentals | Bắt buộc | DECISION_SCENARIO | Chọn target/unit/split/baseline trước khi mở model | p0542 |
| 16. Regression | Bắt buộc | PARAMETER_SIMULATOR | Điều chỉnh coefficient/regularization, đọc residual và MAE/RMSE | p0567 |
| 17. Classification | Bắt buộc | PARAMETER_SIMULATOR | Thay decision boundary/threshold, đối chiếu score với nhãn | p0590 |
| 18. Model Evaluation | Bắt buộc | PARAMETER_SIMULATOR | Gán metrics theo cost/segment, kiểm confusion và PR/ROC | p0616 |
| 19. Cross-Validation | Bắt buộc | PARAMETER_SIMULATOR | Chia fold theo row/entity/time và xem generalization estimate | p0641 |
| 20. Data Leakage | Bắt buộc | PIPELINE_ARCHITECT | Audit lineage, temporal/entity leakage, fit scope và SMOTE trong CV | p0665 |
| 21. Pipeline và ColumnTransformer | Bắt buộc | CODE_REFACTOR_LAB | Nối numeric/categorical branches và persist nguyên pipeline | p0691 |
| 22. Hyperparameter Tuning | Bắt buộc | CODE_REFACTOR_LAB | Chọn search space/budget/CV, khóa test khỏi tuning | p0720 |
| 23. Imbalanced Data | Bắt buộc | CODE_REFACTOR_LAB | Đổi class ratio, resampling/class weight/threshold và đọc PR | p0746 |
| 24. Unsupervised Learning | Nên biết | CODE_REFACTOR_LAB | Đổi k/eps trên cluster toy, so objective và interpretation | p0773 |
| 25. Anomaly Detection | Nên biết | CODE_REFACTOR_LAB | Đổi contamination/cutoff, audit false alarm trên anomaly fixture | p0796 |
| 26. Model Interpretability | Nên biết | CODE_REFACTOR_LAB | So feature effects/importance với correlated features và limitations | p0819 |
| 27. Time Series | Nên biết | PARAMETER_SIMULATOR | Kéo time window/lag, split theo thời gian và thử future leakage | p0845 |
| 28. NLP | Nên biết | CODE_REFACTOR_LAB | Xây tokenization/TF-IDF/text pipeline và sửa train-test preprocessing | p0872 |
| 29. Deep Learning và PyTorch | Nên biết | CODE_REFACTOR_LAB | Thay learning rate/batch/model capacity trên training simulation | p0901 |

## KHỐI III - ENGINEERING VÀ MLOPS CƠ BẢN

13 topic; Bắt buộc: 5, Nên biết: 8, Nâng cao: 0.

| Mã / chủ đề | Ưu tiên nguồn | Engine đề xuất | Hoạt động đề xuất | Anchor |
|---|---|---|---|---|
| 30. Git | Bắt buộc | DECISION_SCENARIO | Kiểm staging, lập nhật ký hợp nhất và xử lý conflict trong repository local | p0935 |
| 31. Linux và Terminal | Bắt buộc | DECISION_SCENARIO | Lập pipeline lọc log, chạy Bash trên fixture và bảo toàn báo cáo | p0960 |
| 32. API và Data Collection | Nên biết | CODE_REFACTOR_LAB | Nối API pagination/retry/rate limit/schema checks trong luồng thu thập | p0988 |
| 33. Database Connection từ Python | Nên biết | CODE_REFACTOR_LAB | Ghép query parameter với schema và sửa SQL string interpolation | p1014 |
| 34. Spark Basics | Nên biết | DECISION_SCENARIO | Chia partitions, so shuffle/groupby/join và memory trên bảng toy | p1037 |
| 35. Save/Load Model | Bắt buộc | CODE_REFACTOR_LAB | Lưu Pipeline, kiểm schema/phiên bản và dự đoán lại trong process mới | p1064 |
| 36. FastAPI | Nên biết | DECISION_SCENARIO | Xây request-validation-predict-response với invalid input/failure | p1088 |
| 37. Docker | Nên biết | DECISION_SCENARIO | Xếp Dockerfile layers/config/artifacts, phát hiện secret trong image | p1116 |
| 38. MLflow | Nên biết | DECISION_SCENARIO | Liên kết run/params/metrics/artifact và chọn model bằng validation | p1143 |
| 39. Model Monitoring | Nên biết | CODE_REFACTOR_LAB | Nối data/prediction/label signals với drift/performance alerts | p1167 |
| 40. CI/CD cho ML | Nên biết | DECISION_SCENARIO | Lắp checks/test/build/approval/deploy và chặn failed quality gate | p1191 |
| 41. Testing | Bắt buộc | CODE_REFACTOR_LAB | Viết unit test và test handler, chạy trên fixture cùng ba phiên bản lỗi | p1216 |
| 42. Workflow dự án Data Science | Bắt buộc | DECISION_SCENARIO | Đối chiếu MAE với baseline và xuất decision log đến kế hoạch giám sát | p1242 |

## KHỐI IV - TOÁN, THỐNG KÊ VÀ RISK NÂNG CAO

16 topic; Bắt buộc: 3, Nên biết: 4, Nâng cao: 9.

| Mã / chủ đề | Ưu tiên nguồn | Engine đề xuất | Hoạt động đề xuất | Anchor |
|---|---|---|---|---|
| 43. Toán cho Machine Learning: Đại số tuyến tính | Nên biết | CODE_REFACTOR_LAB | Biến đổi vector/matrix, quan sát dot/projection/norm và SVD | p1273 |
| 44. Calculus cho Machine Learning | Nâng cao | CODE_REFACTOR_LAB | Dịch điểm trên loss curve, ước lượng derivative/gradient | p1298 |
| 45. Optimization | Nâng cao | CODE_REFACTOR_LAB | Điều chỉnh step size, so convergence/divergence và local minima | p1321 |
| 46. Information Theory | Nâng cao | CODE_REFACTOR_LAB | Thay distribution, so entropy/cross-entropy/KL với convention rõ | p1345 |
| 47. Bayesian Statistics | Nâng cao | CODE_REFACTOR_LAB | Đổi prior/likelihood, quan sát posterior và uncertainty | p1368 |
| 48. Monte Carlo và Simulation | Nâng cao | CODE_REFACTOR_LAB | Tăng sample/budget, so Monte Carlo estimate với analytical result | p1391 |
| 49. Causal Inference | Nâng cao | CODE_REFACTOR_LAB | Thêm confounder/intervention, phân biệt association và causal effect | p1415 |
| 50. Model Calibration | Nên biết | CODE_REFACTOR_LAB | Thay calibration bins/map, so reliability diagram/Brier và ranking | p1441 |
| 51. Threshold Tuning | Nên biết | PARAMETER_SIMULATOR | Đổi threshold trên validation, tính confusion/cost và khóa test | p1464 |
| 52. Cost-Sensitive Learning | Nên biết | CODE_REFACTOR_LAB | Điều chỉnh cost FP/FN, chọn operating point theo constraints | p1488 |
| 53. Uncertainty | Nâng cao | CODE_REFACTOR_LAB | Thay noise/sample/model, phân biệt predictive và parameter uncertainty | p1510 |
| 54. Data Sampling | Bắt buộc | PARAMETER_SIMULATOR | Chọn frame, phân tầng theo vùng và kiểm trọng số dân số bằng pandas | p1533 |
| 55. Data Validation | Bắt buộc | CODE_REFACTOR_LAB | Chạy 10 rule pandas cho đơn hàng, báo dòng lỗi và fail/quarantine | p1554 |
| 56. Data Governance | Nâng cao | DECISION_SCENARIO | Phân vai owner/access/retention và xử lý request dữ liệu có audit | p1577 |
| 57. Privacy và Data Ethics | Bắt buộc | DECISION_SCENARIO | Chọn minimization/consent/de-identification theo tình huống mô phỏng | p1599 |
| 58. Fairness và Bias | Nâng cao | CODE_REFACTOR_LAB | Thay group thresholds, quan sát fairness metrics và trade-off | p1623 |

## KHỐI V - BUSINESS VÀ SPECIALIZED DATA SCIENCE

9 topic; Bắt buộc: 2, Nên biết: 3, Nâng cao: 4.

| Mã / chủ đề | Ưu tiên nguồn | Engine đề xuất | Hoạt động đề xuất | Anchor |
|---|---|---|---|---|
| 59. Business Understanding | Bắt buộc | DECISION_SCENARIO | Chuyển business pain thành target/unit/success/constraint/baseline | p1647 |
| 60. KPI và Metrics Design | Bắt buộc | CODE_REFACTOR_LAB | Viết từ điển KPI, kiểm sáu metric trên SQLite và xử lý mẫu số 0 | p1670 |
| 61. Cohort Analysis | Nên biết | CODE_REFACTOR_LAB | Đổi cohort/window, đọc retention matrix và tránh cohort mixing | p1694 |
| 62. Funnel Analysis | Nên biết | CODE_REFACTOR_LAB | Sắp bước funnel, kiểm denominator/dropoff theo segment | p1714 |
| 63. Customer Analytics | Nên biết | CODE_REFACTOR_LAB | Tạo RFM/segment/CLV assumptions từ transactions và audit leakage | p1735 |
| 64. Survival Analysis | Nâng cao | CODE_REFACTOR_LAB | Thay censoring/event, quan sát survival curves và assumptions | p1758 |
| 65. Recommender Systems | Nâng cao | CODE_REFACTOR_LAB | Chọn user-item candidates/ranking, split đúng và cold-start fallback | p1782 |
| 66. Graph Data và Graph ML | Nâng cao | CODE_REFACTOR_LAB | Tạo node/edge/feature, phân biệt graph relation và label leakage | p1807 |
| 67. Geospatial Data | Nâng cao | CODE_REFACTOR_LAB | Đổi coordinate/projection/radius và kiểm spatial join/units | p1829 |

## KHỐI VI - DATA ENGINEERING VÀ SOFTWARE PRACTICE

11 topic; Bắt buộc: 5, Nên biết: 3, Nâng cao: 3.

| Mã / chủ đề | Ưu tiên nguồn | Engine đề xuất | Hoạt động đề xuất | Anchor |
|---|---|---|---|---|
| 68. Data Warehouse và Data Modeling | Nên biết | CODE_REFACTOR_LAB | Xếp fact/dimension với grain/key, phát hiện double-counting | p1856 |
| 69. ETL và ELT | Nên biết | CODE_REFACTOR_LAB | Nối ETL/ELT và kiểm idempotency/backfill trên data lineage | p1879 |
| 70. Workflow Orchestration | Nâng cao | CODE_REFACTOR_LAB | Tạo DAG dependencies/retry/SLA và xử lý task failure | p1902 |
| 71. Batch vs Streaming | Nâng cao | CODE_REFACTOR_LAB | Nối event-time/window/watermark, so batch và streaming trade-off | p1926 |
| 72. Feature Store | Nâng cao | CODE_REFACTOR_LAB | Nối offline/online features, audit point-in-time correctness | p1948 |
| 73. Experiment Reproducibility | Bắt buộc | CODE_REFACTOR_LAB | Tái chạy bootstrap có seed và xuất run manifest với checksum | p1969 |
| 74. Configuration Management | Nên biết | CODE_REFACTOR_LAB | Tách config/env khỏi code, sửa hardcoded secret/path | p1994 |
| 75. Logging | Bắt buộc | CODE_REFACTOR_LAB | Thêm structured logs/context/level, tránh log sensitive data | p2017 |
| 76. Python Project Structure | Bắt buộc | CODE_REFACTOR_LAB | Tách module/package/tests/config trong project tree | p2040 |
| 77. Code Quality | Bắt buộc | CODE_REFACTOR_LAB | Refactor function/types/lint issue và kiểm behavior còn đúng | p2062 |
| 78. Documentation | Bắt buộc | DECISION_SCENARIO | Ghép README/data dictionary/model card/runbook theo người đọc | p2086 |

## KHỐI VII - MODEL DIAGNOSTICS NÂNG CAO

5 topic; Bắt buộc: 2, Nên biết: 3, Nâng cao: 0.

| Mã / chủ đề | Ưu tiên nguồn | Engine đề xuất | Hoạt động đề xuất | Anchor |
|---|---|---|---|---|
| 79. Error Analysis | Bắt buộc | CODE_REFACTOR_LAB | Lọc error slices, chọn next action theo pattern thay overall score | p2111 |
| 80. Baseline Model | Bắt buộc | CODE_REFACTOR_LAB | So dummy/simple baseline với model phức tạp theo cost/metric | p2134 |
| 81. Learning Curve | Nên biết | CODE_REFACTOR_LAB | Tăng training size, đọc train-validation gap và learning curve | p2154 |
| 82. Validation Curve | Nên biết | CODE_REFACTOR_LAB | Đổi hyperparameter, đọc validation curve mà không tune test | p2173 |
| 83. Explainability vs Predictive Performance | Nên biết | DECISION_SCENARIO | So interpretability/performance/latency constraints, nêu limitation | p2191 |

## KHỐI VIII - LLM, EMBEDDINGS VÀ RAG

7 topic; Bắt buộc: 0, Nên biết: 1, Nâng cao: 6.

| Mã / chủ đề | Ưu tiên nguồn | Engine đề xuất | Hoạt động đề xuất | Anchor |
|---|---|---|---|---|
| 84. LLM và Generative AI | Nâng cao | DECISION_SCENARIO | Nối tokens/context/model/output, quan sát limitations/cost mô phỏng | p2214 |
| 85. Embeddings | Nâng cao | CODE_REFACTOR_LAB | Dịch embedding vectors, so cosine/dot/distance đúng normalization | p2238 |
| 86. Vector Database | Nâng cao | CODE_REFACTOR_LAB | Lập vector index/query/filter và so recall-latency toy | p2261 |
| 87. RAG | Nâng cao | CODE_REFACTOR_LAB | Nối ingest/chunk/embed/retrieve/context/answer với provenance | p2283 |
| 88. RAG Evaluation | Nâng cao | CODE_REFACTOR_LAB | Tách retrieval/answer evaluation, bắt unsupported claims bằng evidence | p2309 |
| 89. Prompt Engineering | Nên biết | CODE_REFACTOR_LAB | Xây prompt gồm task/context/constraints/examples và thử injection | p2331 |
| 90. LLM Application Safety | Nâng cao | CODE_REFACTOR_LAB | Nối untrusted input/tool boundary/output checks và escalation | p2354 |

## KHỐI IX - COMMUNICATION, EXPERIMENT VÀ SYSTEM DESIGN

10 topic; Bắt buộc: 4, Nên biết: 2, Nâng cao: 4.

| Mã / chủ đề | Ưu tiên nguồn | Engine đề xuất | Hoạt động đề xuất | Anchor |
|---|---|---|---|---|
| 91. Communication và Data Storytelling | Bắt buộc | DECISION_SCENARIO | Sắp claim-evidence-limitation-action bằng chart đúng scale | p2380 |
| 92. Stakeholder Communication | Bắt buộc | DECISION_SCENARIO | Chọn thông điệp/chi tiết theo audience và xử lý uncertainty | p2402 |
| 93. Project Design | Bắt buộc | DECISION_SCENARIO | Thiết kế problem/baseline/split/metric/risk/delivery trong project brief | p2424 |
| 94. Experiment Design | Nên biết | CODE_REFACTOR_LAB | Đổi unit/randomization/guardrail và kiểm contamination | p2448 |
| 95. Multiple Hypothesis Testing | Nâng cao | CODE_REFACTOR_LAB | Tăng số hypotheses, quan sát false discoveries và correction | p2472 |
| 96. Missing Data Theory | Nâng cao | CODE_REFACTOR_LAB | Tạo MCAR/MAR/MNAR patterns và so missing handling assumptions | p2492 |
| 97. Multicollinearity | Nên biết | PARAMETER_SIMULATOR | Tăng correlated features, xem coefficient stability/VIF với caveats | p2514 |
| 98. Statistical vs Practical Significance | Bắt buộc | PARAMETER_SIMULATOR | Đổi n/effect, so p-value với business impact và CI | p2536 |
| 99. Data Contract | Nâng cao | CODE_REFACTOR_LAB | Đổi schema/semantic/freshness contract và bắt breaking change | p2558 |
| 100. System Design cho Machine Learning | Nâng cao | DECISION_SCENARIO | Thiết kế batch churn/online fraud theo SLO/cost/fallback/monitoring | p2582 |

## Trước khi thay mapping

Đọc sáu source sections của đúng topic, kiểm engine có biểu diễn được practice/DONE; đổi mapping có rationale trong decision record, không đổi source title/priority. Bảng sinh bằng `scripts/build_curriculum_map.py`; sửa đề xuất trong script rồi tạo lại để JSON/Markdown nhất quán.
