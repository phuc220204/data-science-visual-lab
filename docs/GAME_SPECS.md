# Đặc tả engine và các bài học mẫu

## 1. Thống nhất thuật ngữ

Có **năm engine trình bày/tương tác**: MATRIX_SHAPER, PARAMETER_SIMULATOR, PIPELINE_ARCHITECT, CODE_REFACTOR_LAB, DECISION_SCENARIO. Có **hai cơ chế assessment dùng chung**: Tooling Builder và Pitfall Detective. Boss Gate là bộ tổng hợp evidence, không phải game engine thứ sáu. Mọi topic có một primary engine và có thể ghép engine khác nếu objective cần.

Contract chung: `initialState(config, variant)`, `reduce(state, action)`, `simulate(state, fixture)`, `serializeAnswer(state)`. Renderer nhận output và callback action, không cấp pass. Evaluator riêng nhận answer snapshot. Tất cả phép tính đúng trước khi thêm motion. State/config JSON được parse; renderer registry từ `game.type`, không `if(topicId===...)`.

## 2. MATRIX_SHAPER

**Học:** shape/axis/broadcast/mask, grain/merge/groupby. **Tương tác:** chọn phép toán, cấu hình chiều/trục/keys, dự đoán output, chạy, trace màu từng phần tử/dòng. Có nút và select thay cho drag. Thay row/column label giúp người học biết ý nghĩa trục.

**Hiển thị:** input/output song song, shape trước/sau, legend row provenance, breadcrumb thao tác, undo/reset. Không animate toàn bộ tensor 3D; dùng grid 2D và slice selector. Tối đa 400 cell, lớn hơn dùng summary/window.

**Semantics kiểm chứng được:**

- `A=[[1,2,3],[4,5,6]]`: `mean(axis=0)=[2.5,3.5,4.5]`, `mean(axis=1)=[2,5]`; output shape `(3,)` và `(2,)`.
- Reshape C-order `(2,3)→(3,2)` cho `[[1,2],[3,4],[5,6]]`, giữ size=6. Yêu cầu `(4,2)` lỗi, giữ nguyên state hợp lệ trước đó và giải thích 8≠6. Nếu hỗ trợ `-1`, chỉ một chiều và phải chia hết.
- Broadcast `(2,3)+(3,)` hợp lệ; `(2,3)+(2,)` không hợp lệ; `(2,1)+(1,3)` ra `(2,3)`. Logic căn phải từ [NumPy](https://numpy.org/doc/stable/user/basics.broadcasting.html); chuyển động copy chỉ là ẩn dụ.
- Merge khách `{c1:A,c2:B}` với orders `{o1:c1:10,o2:c1:20,o3:c2:5}` có 3 dòng, doanh thu A=30/B=5. Thêm duplicate customer c1 làm số dòng join=5, tổng=65 thay vì 35; highlight cặp duplicate, không dùng DISTINCT để che lỗi.
- `size` đếm dòng, `count(column)` bỏ missing theo semantics đã khai báo. Date/NaN/dtype cần fixture rõ; MVP không giả lập mọi API pandas.

**Chấm:** output shape/values, operation/axis đúng ý nghĩa, row count/grain/cardinality và invariants. Cho nhiều chuỗi thao tác tương đương. Wrong answer feedback chỉ rõ đang reduce trục nào hoặc khóa nào nhân dòng, không chỉ báo đỏ.

**Boundary tests:** empty matrix, ragged rows, nonfinite, mismatch labels, broadcast incompatibility, duplicate/missing keys, null key semantics. Pandas join null có thể khác SQL; mỗi mode nêu rõ, không dùng một kết quả cho hai ngôn ngữ mà không xét khác biệt.

## 3. PARAMETER_SIMULATOR

**Học:** thống kê, probability, sampling, regression, threshold/cost, learning curves, A/B. **Tương tác:** người học dự đoán, đổi đúng một/thêm vài biến có kiểm soát, quan sát chart + metric + bảng raw. Display rõ “mô phỏng” khi curve dựng sẵn, không nói model vừa được train.

Registry simulation tách biệt; mỗi simulation có mathematical definition và fixture riêng. Không một hàm chung giả lập mọi thống kê bằng đường sin. RNG seeded; seed và sample size có trong answer khi rubric cần tái lập.

**Mẫu topic 07 — Summary lab (lát cắt đầu):**

- Data `[2,3,3,4,8]`: mean=4, median=3, mode=3, range=6. Population variance=4.4, population std≈2.0976177; sample variance=5.5, sample std≈2.3452079. UI có selector population/sample và hiện `ddof`; không trộn mặc định NumPy và pandas.
- Thay 8→80: mean=18.4, median=3. Người học dự đoán metric nhạy với outlier, kéo outlier, đọc histogram/dot plot rồi giải thích chọn mean/median theo bối cảnh.
- Quantile ghi phương pháp `linear` interpolation và kiểm thử n nhỏ. Skew/kurtosis chọn convention rõ, không giả tương đương mọi thư viện. Mẫu categorical/ordinal buộc chọn summary phù hợp; không tính trung bình màu áo.
- Tooling: ghép yêu cầu “tóm tắt mức điển hình khi lệch mạnh” với median; “mức độ phân tán của sample” với std ddof=1; cấu hình rồi xem input/output.
- Pitfall: áp quy tắc 68–95–99.7 lên data skewed; phải phát hiện giả định Normal không thỏa và chọn quantile/histogram để kiểm tra.
- Practice nguồn: so mean/median trước/sau outlier, tạo summary theo hai segment và giải thích khác biệt. Transfer dataset mới, tiêu chí gồm tính đúng, lựa chọn statistic, sample/population và distribution caution.
- Để publish toàn 07, coverage còn phải chứa quartiles/IQR, skew/kurtosis, scale categorical/ordinal và core/source tools; không được DONE chỉ qua bài outlier demo.

**Mẫu topic 51 — Threshold/cost lab:**

Toy scores: `(0.9,1),(0.8,0),(0.7,1),(0.4,0),(0.3,1),(0.1,0)`. Quy ước prediction positive khi `score>=threshold`.

| Threshold | TP | FP | FN | TN | Precision | Recall | Cost FP×1+FN×5 |
|---|---:|---:|---:|---:|---:|---:|---:|
| 0.5 | 2 | 1 | 1 | 2 | 2/3 | 2/3 | 6 |
| 0.3 | 3 | 2 | 0 | 1 | 3/5 | 1 | 2 |
| 0.9 | 1 | 0 | 2 | 3 | 1 | 1/3 | 10 |

Không có predicted positive → precision hiển thị “không xác định”, không tự biến thành 1. Validator có policy rõ cho denominator=0. Tìm optimal cost trong tập candidate hữu hạn theo score boundaries, không so slider gần một số cố định nếu nhiều threshold cho cùng labels. Threshold chọn trên validation, giữ test để báo cáo cuối. Minimize cost theo giả định toy, không khẳng định threshold đó hợp production.

**Boundary tests:** threshold 0/1, score bằng threshold, toàn một lớp, sample n=1 với ddof=1, variance âm do rounding, missing, seeded simulation. Reference threshold: [Google ML](https://developers.google.com/machine-learning/crash-course/classification/thresholding).

## 4. PIPELINE_ARCHITECT

**Học:** training/inference, fit scope, ETL/ELT, orchestration, RAG/system architecture. React Flow chỉ là editor; domain graph có node type, typed ports, operation và data lineage. Vị trí x/y không có ý nghĩa correctness.

**Mẫu topic 20 — Leakage lab:** palette input, split, fit_imputer, fit_scaler, transform, model_fit, predict, evaluate, passthrough/rename, entity/time split. Mỗi artifact mang partition `train/validation/test`, entity/time boundaries. `fit_*` có learnedFrom lineage. Nếu preprocessing fit dùng test/validation, hoặc target/future feature đi vào train, evaluator báo đường lineage vi phạm. `transform` validation bằng scaler fit train là hợp lệ.

Không chấm đơn giản “node scaler đứng trước split trên canvas”. Nhánh graph có thể nối đúng dù tọa độ ngược; rename trước split không là contamination. Cycle, port sai, disconnected required node và thiếu evaluate đều là structural errors. Chỉ sau graph hợp lệ mới tính semantic errors. Reference [scikit-learn pitfalls](https://scikit-learn.org/stable/common_pitfalls.html).

Người học phải sửa ít nhất bốn loại lỗi nguồn 20: preprocessing toàn data, SMOTE trước CV, future outcome feature, entity xuất hiện train/test. Practice audit feature availability có bảng `availableAt`, `predictionTime`, `allowedForTraining`; giải thích bằng lựa chọn nguyên nhân có cấu trúc.

**Mẫu RAG về sau:** doc → chunk → embedding → index → retrieve → context → answer → evaluation, có source provenance. Nếu vector similarity cao không đồng nghĩa answer grounded, cho counterexample. Không gọi LLM API thật trong pilot. System design có budgets và failure modes, nhiều solution hợp rubric.

**Action:** add/remove/connect/disconnect, update scope, run audit, undo/reset; form chọn source-port→target-port cho keyboard/touch. **Chấm:** DAG/ports/coverage + lineage + constraints; không so exact edge list duy nhất khi có nhiều kiến trúc tương đương.

## 5. CODE_REFACTOR_LAB

**Học:** Python thực chiến, Git/Linux/API/testing/config/logging. MVP là command/function builder hoặc sắp xếp khối code, với virtual file tree/terminal transcript. Hiển thị rõ “mô phỏng thao tác”; không gửi shell learner command ra máy thật.

Mỗi task có starter artifact, operations whitelist, expected outputs/AST invariants và negative cases. Ví dụ Python `except: pass` → chọn exception cụ thể, log/raise phù hợp, input lỗi hiện lỗi hữu ích; tách load/clean/summarize có functions/call graph đúng. Chấm hành vi trên nhiều fixture, không dựa tên function một mình.

Shell/Git sử dụng virtual repository state: working tree/staging/commit; không chạy `rm`, `git reset` hay mạng thật để dạy thao tác. SQL builder xử lý grain/join/window trong tập semantics đã công bố. Nếu phase sau thêm SQL runtime, chọn dialect rõ và kiểm tương thích; không bắt cài DuckDB/Pyodide cùng lúc ở MVP.

Khi dùng real Python sau pilot: parse syntax + functional tests + AST rule cho yêu cầu structural (ví dụ không loop cho task vectorization) theo policy khai báo. Không cấm mọi loop nếu task không yêu cầu vectorize. Các lời giải tương đương phải được chấp nhận.

## 6. DECISION_SCENARIO

**Học:** business framing, metrics, experiment design, ethics/privacy, stakeholder/storytelling và system trade-off. Input là tình huống với dữ kiện đủ, constraints/cost/assumptions; người học chọn action và thấy metrics/affected groups đổi.

Ví dụ topic 60: chọn primary metric conversion có denominator, guardrail refund rate, time window và unit user. Revenue tăng nhưng margin giảm là counterexample. Topic 91: kéo chart vào thứ tự claim→evidence→limitation→recommendation; phải chọn chart không cắt baseline gây hiểu nhầm và nêu uncertainty. Không biến kỹ năng giao tiếp thành đoán một câu văn duy nhất.

Rubric có critical constraints và nhiều solution chấp nhận. Nếu expert judgment không thể chấm tự động đáng tin, task cần structured artifact/rubric hoặc human review thật; không để model chấm essay tự do cấp DONE.

## 7. Tooling Builder và Pitfall Detective

Tooling schema gồm context, input, allowed function/parameter cards, preview và rubric. Chọn sai phải thấy kết quả sai có ý nghĩa, không chỉ icon. Có command search và link docs; việc tra không bị phạt.

Pitfall schema gồm code/scenario, selectable lines/nodes, fix options, reason options và before/after output. Pillar pass đòi đúng cả detection và fix/reason. Nếu nhiều dòng liên quan, lưu tập acceptable evidence; không bắt duy nhất một dòng tùy hứng.

## 8. Checklist một engine hoàn chỉnh

- Reducer/simulator/evaluator độc lập, input/output schema và fixture deterministic.
- Hình và số agree, output shape/grain/units hiện rõ.
- Wrong answer, invalid input, reset và stale submit có behavior rõ.
- Pointer, keyboard, touch cùng năng lực; reduced motion không bỏ mất thông tin.
- Cấu hình topic khác chạy qua cùng registry, không copy component theo topic.
- Unit fixture đúng/sai/boundary và một E2E đi đủ vòng học thật.
