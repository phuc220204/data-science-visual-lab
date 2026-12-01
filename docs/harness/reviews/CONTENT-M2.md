# M2 · Hồ sơ duyệt nội dung 02, 03, 20 và 51

Ngày 25/11/2026. Bốn bài revision 1 chờ duyệt độc lập. [Bài 07 revision 2](CONTENT-07-R2.md) có hồ sơ riêng. [Nguồn giáo trình](../../../raw_docs/curriculum.source.json) · [Bằng chứng kỹ thuật M2](QA-M2.md).

Chạy `npm run dev`, mở Arena của từng bài và bắt đầu ở **Khám phá**. Làm cả bốn trụ cột. Để thử B, mở lời giải của A rồi chọn **Thử biến thể mới**. Các đáp án dưới đây dành cho người duyệt.

Đối chiếu từng mục nguồn với thao tác, câu hỏi và phản hồi thực tế. Kiểm tra biến thể A/B có độ khó tương đương, ví dụ dùng thuật ngữ nhất quán và đầu ra được diễn giải theo ngữ cảnh. Ghi riêng cho mỗi bài người duyệt, ngày, revision, kết luận và các mục cần sửa.

## 02 · NumPy

[Mở Arena](http://127.0.0.1:3000/topic/02?review=1) · [Fixture và rubric](../../../src/data/lessons/topic-02.json)

11 thử thách bắt buộc, 22 biến thể và 23 mục nguồn. SHA-256 của tệp bài `3393673ef9d9c85fbc6fe5d4f17750b1515b8df052d634cbad5e7b8f4e5692ee`.

### Ánh xạ giáo trình

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu · 1 | Hiểu và thao tác dữ liệu số dưới dạng mảng hiệu quả, làm nền cho ML và scientific computing. | `np.center`, `np.grades` |
| Bản chất · 1 | ndarray, shape, ndim, size, dtype | `np.center` |
| Bản chất · 2 | Indexing/slicing và boolean masking | `np.geometry`, `np.mask` |
| Bản chất · 3 | Vectorization và broadcasting | `np.broadcast`, `np.grades` |
| Bản chất · 4 | Reshape, transpose, concatenate/stack | `np.geometry`, `np.conditions` |
| Bản chất · 5 | Thống kê trên mảng và xử lý NaN | `np.missing` |
| Bản chất · 6 | Random number generation có seed/reproducibility | `np.normal`, `np.binomial` |
| Bản chất · 7 | Đại số tuyến tính cơ bản: dot product, matrix multiplication, norm, eig, SVD | `np.algebra` |
| Lệnh và công cụ · 1 | np.array(), zeros(), ones(), full(), arange(), linspace() | `np.center` |
| Lệnh và công cụ · 2 | arr.shape, ndim, size, dtype, reshape(), ravel(), T | `np.geometry`, `np.center` |
| Lệnh và công cụ · 3 | np.where(), np.select(), np.unique(), np.sort(), np.argsort() | `np.conditions` |
| Lệnh và công cụ · 4 | np.mean(), median(), std(), var(), quantile(), percentile(), sum() | `np.missing` |
| Lệnh và công cụ · 5 | np.isnan(), nanmean(), nanmedian() | `np.missing` |
| Lệnh và công cụ · 6 | np.random.default_rng(), rng.normal(), uniform(), integers(), choice() | `np.normal`, `np.binomial` |
| Lệnh và công cụ · 7 | np.concatenate(), vstack(), hstack(), stack() | `np.geometry`, `np.conditions` |
| Lệnh và công cụ · 8 | np.dot(), A @ B, np.linalg.norm(), inv(), eig(), svd() | `np.algebra`, `np.pitfall` |
| Thực hành tối thiểu · 1 | Tạo ma trận điểm sinh viên, tính trung bình từng môn bằng vectorization. | `np.grades` |
| Thực hành tối thiểu · 2 | Mô phỏng 10.000 quan sát từ Normal/Binomial và kiểm tra mean/std. | `np.normal`, `np.binomial` |
| Lỗi thường gặp · 1 | Loop Python cho phép toán có thể vectorize. | `np.pitfall` |
| Lỗi thường gặp · 2 | Nhầm axis=0 và axis=1. | `np.pitfall`, `np.grades` |
| Lỗi thường gặp · 3 | Broadcasting chạy được nhưng logic sai. | `np.pitfall`, `np.broadcast` |
| Lỗi thường gặp · 4 | Dùng inverse ma trận một cách máy móc khi bài toán có cách ổn định hơn. | `np.pitfall`, `np.algebra` |
| Tiêu chí DONE · 1 | Đọc được shape của mảng, viết được boolean mask, vectorize phép tính, hiểu broadcasting và dùng được các phép linalg cơ bản. | `np.center`, `np.mask`, `np.grades`, `np.broadcast`, `np.algebra` |

### Đáp án tham chiếu

**Tạo mảng từ yêu cầu** · Bản chất · `np.center`

- **A.** Có hai trục, sáu phần tử và kiểu số nguyên. Các bước Tạo mảng 0, shape 2×3. Số chiều = 2 · Số phần tử = 6.
- **B.** Có hai trục, sáu phần tử và kiểu số nguyên. Các bước Tạo mảng 7, shape 3×2. Số chiều = 2 · Số phần tử = 6.

**Đổi hình và kiểm thứ tự** · Bản chất · `np.geometry`

- **A.** Ma trận sau hai bước có hàng (1, 3, 5) và (2, 4, 6). Các bước Đổi shape thành 3×2 → Hoán vị trục. Số phần tử sau biến đổi = 6.
- **B.** Vector sau hai bước là 1, 4, 2, 5, 3, 6. Các bước Hoán vị trục → Trải thành vector. Số phần tử sau biến đổi = 6.

**Viết điều kiện lọc điểm** · Bản chất · `np.mask`

- **A.** Kết quả là 10, 8 và 9. Các bước Giữ điểm ≥ 8. Số phần tử còn lại = 3.
- **B.** Kết quả là 2 và 3. Các bước Giữ điểm < 5. Số phần tử còn lại = 2.

**Cộng theo chiều đúng** · Bản chất · `np.broadcast`

- **A.** Dùng shape (3,) để các giá trị đi theo cột. Các bước Cộng theo từng cột. Quy tắc giải thích kết quả = Căn từ phải, chiều phải bằng nhau hoặc có chiều bằng 1.
- **B.** Dùng shape (2,1) để mỗi giá trị được áp theo hàng. Các bước Cộng theo từng hàng. Quy tắc giải thích kết quả = Căn từ phải, chiều phải bằng nhau hoặc có chiều bằng 1.

**Tính thống kê khi thiếu điểm** · Công cụ · `np.missing`

- **A.** Mean của 8 và 12 là 10. Các bước Mean bỏ qua NaN. Cách nhận diện NaN = np.isnan(a).
- **B.** Median của 4, 8, 18 là 8. Các bước Median bỏ qua NaN. Cách nhận diện NaN = np.isnan(a).

**Chọn hàm biến đổi và sắp xếp** · Công cụ · `np.conditions`

- **A.** Các nhãn là 1, 0, 1, 0, 1; unique lấy các giá trị khác nhau. Các bước Đạt hoặc chưa đạt. Hàm phục vụ yêu cầu thứ hai = np.unique(a) · Hàm tạo thêm một trục mới = np.stack((a, b)).
- **B.** Các nhãn là 2, 0, 2, 0, 2; argsort trả chỉ số gốc. Các bước Xếp ba mức. Hàm phục vụ yêu cầu thứ hai = np.argsort(a) · Hàm tạo thêm một trục mới = np.stack((a, b)).

**Đọc kết quả đại số tuyến tính** · Bản chất · `np.algebra`

- **A.** Singular values là 3 và 1. Các bước Đọc singular values. Tích vô hướng của [1,2] và [3,4] = 11 · Chuẩn Euclid của [3,4] = 5 · Biểu thức nhân hai ma trận = A @ B.
- **B.** Trị riêng là 4 và 2. Các bước Đọc trị riêng. Tích vô hướng của [1,2] và [3,4] = 11 · Chuẩn Euclid của [3,4] = 5 · Biểu thức nhân hai ma trận = A @ B.

**Sửa bốn lỗi khi thao tác mảng** · Bắt lỗi · `np.pitfall`

- **A.** Chọn phép vector hóa, gộp qua hàng, kiểm ý nghĩa của shape và giải hệ trực tiếp. Cách xử lý từng phần tử = Dùng phép toán mảng theo mask · Trục cho mean theo môn = axis=0 vì cần gộp các hàng sinh viên · Kiểm tra vector số cộng = So độ dài và xác nhận mỗi phần tử ứng với môn hay sinh viên · Cách giải Ax=b = np.linalg.solve(A, b) khi hệ vuông có nghiệm duy nhất.
- **B.** Chọn phép vector hóa, gộp qua hàng, kiểm ý nghĩa của shape và giải hệ trực tiếp. Cách xử lý từng phần tử = Dùng phép toán mảng theo mask · Trục cho mean theo môn = axis=0 vì cần gộp các hàng sinh viên · Kiểm tra vector số cộng = So độ dài và xác nhận mỗi phần tử ứng với môn hay sinh viên · Cách giải Ax=b = np.linalg.solve(A, b) khi hệ vuông có nghiệm duy nhất.

**Tính trung bình từng môn** · Thực hành · `np.grades`

- **A.** Ba môn có mean 6, 7, 6. Các bước Tạo ma trận điểm theo hàng → Gộp hàng theo từng môn. Số môn trong kết quả = 3.
- **B.** Ba môn có mean 7, 7, 7. Các bước Tạo ma trận điểm theo hàng → Gộp hàng theo từng môn. Số môn trong kết quả = 3.

**Mô phỏng Normal 10.000 lượt** · Thực hành · `np.normal`

- **A.** Kỳ vọng là 0 và SD là 1. Mẫu hữu hạn cho kết quả gần các giá trị này. Các bước Lấy 10.000 quan sát với seed đã cho. Mean lý thuyết = 0 · SD lý thuyết = 1.
- **B.** Kỳ vọng là 0 và SD là 1. Mẫu hữu hạn cho kết quả gần các giá trị này. Các bước Lấy 10.000 quan sát với seed đã cho. Mean lý thuyết = 0 · SD lý thuyết = 1.

**Mô phỏng Binomial 10.000 lượt** · Thực hành · `np.binomial`

- **A.** Kỳ vọng là 12×0,25=3. SD là căn của 12×0,25×0,75, bằng 1,5. Các bước Lấy 10.000 quan sát với seed đã cho. Mean lý thuyết = 3 · SD lý thuyết = 1.5.
- **B.** Kỳ vọng là 12×0,25=3. SD là căn của 12×0,25×0,75, bằng 1,5. Các bước Lấy 10.000 quan sát với seed đã cho. Mean lý thuyết = 3 · SD lý thuyết = 1.5.


## 03 · Pandas và Data Wrangling

[Mở Arena](http://127.0.0.1:3000/topic/03?review=1) · [Fixture và rubric](../../../src/data/lessons/topic-03.json)

10 thử thách bắt buộc, 20 biến thể và 26 mục nguồn. SHA-256 của tệp bài `acab3340ce14dc85e7da5d7cd655957ffcda66651fc8d9f78f89882463c90d1c`.

### Ánh xạ giáo trình

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu · 1 | Đọc, kiểm tra, biến đổi, ghép và tổng hợp dữ liệu tabular thành thạo. | `pd.schema`, `pd.join`, `pd.revenue` |
| Bản chất · 1 | Series và DataFrame; index và column | `pd.schema`, `pd.filter` |
| Bản chất · 2 | Đọc/ghi CSV, Excel, JSON, SQL, Parquet | `pd.io` |
| Bản chất · 3 | Khám phá schema và chất lượng dữ liệu | `pd.schema`, `pd.clean` |
| Bản chất · 4 | Chọn cột/hàng với loc/iloc; filter nhiều điều kiện | `pd.filter` |
| Bản chất · 5 | Sort, dtype conversion, string và datetime operations | `pd.clean` |
| Bản chất · 6 | GroupBy: split-apply-combine, agg, transform | `pd.group`, `pd.revenue` |
| Bản chất · 7 | Merge/join và cardinality one-to-one/one-to-many/many-to-many | `pd.join`, `pd.pitfall` |
| Bản chất · 8 | Concat, pivot, pivot_table, melt | `pd.reshape` |
| Bản chất · 9 | Rolling, expanding, resample cho dữ liệu thời gian | `pd.time` |
| Lệnh và công cụ · 1 | pd.read_csv(), read_excel(), read_json(), read_sql(), read_parquet() | `pd.io` |
| Lệnh và công cụ · 2 | df.to_csv(), to_excel(), to_parquet() | `pd.io` |
| Lệnh và công cụ · 3 | df.head(), sample(), info(), describe(), shape, dtypes, nunique() | `pd.schema` |
| Lệnh và công cụ · 4 | df.loc[], df.iloc[], isin(), between(), query() | `pd.filter` |
| Lệnh và công cụ · 5 | sort_values(), astype(), pd.to_numeric(), pd.to_datetime() | `pd.clean` |
| Lệnh và công cụ · 6 | groupby(), agg(), transform(), size(), count() | `pd.group` |
| Lệnh và công cụ · 7 | pd.merge(), df.merge(), pd.concat() | `pd.join`, `pd.reshape` |
| Lệnh và công cụ · 8 | pivot(), pivot_table(), melt() | `pd.reshape` |
| Lệnh và công cụ · 9 | rolling(), expanding(), resample() | `pd.time` |
| Thực hành tối thiểu · 1 | Từ file bán hàng, tính doanh thu theo tháng, khách hàng và sản phẩm. | `pd.revenue` |
| Thực hành tối thiểu · 2 | Ghép customer + order + product và kiểm tra row count trước/sau merge. | `pd.join` |
| Lỗi thường gặp · 1 | Merge làm nhân số dòng nhưng không kiểm tra cardinality. | `pd.pitfall`, `pd.join` |
| Lỗi thường gặp · 2 | Lạm dụng apply() thay vì vectorized operation. | `pd.pitfall` |
| Lỗi thường gặp · 3 | Nhầm count() với size() khi có NaN. | `pd.pitfall`, `pd.group` |
| Lỗi thường gặp · 4 | Reset/index không đúng làm mất khóa dữ liệu. | `pd.pitfall`, `pd.filter` |
| Tiêu chí DONE · 1 | Có thể biến dữ liệu thô thành bảng phân tích hoàn chỉnh và giải thích được từng bước merge/groupby/reshape. | `pd.revenue`, `pd.join`, `pd.reshape` |

### Đáp án tham chiếu

**Kiểm schema trước khi xử lý** · Bản chất · `pd.schema`

- **A.** Bốn dòng nêu ba khách phân biệt. Revenue có một ô thiếu và ba giá trị hợp lệ. Các bước Kiểm cột và giá trị thiếu. Số ô revenue bị thiếu = 1 · Số khách phân biệt = 3.
- **B.** Bốn dòng nêu ba khách phân biệt. Revenue có một ô thiếu và ba giá trị hợp lệ. Các bước Kiểm cột và giá trị thiếu. Số ô revenue bị thiếu = 1 · Số khách phân biệt = 3.

**Chọn hàm đọc và ghi theo định dạng** · Công cụ · `pd.io`

- **A.** Đọc bằng cặp API tương ứng từng định dạng. Ghi bảng chia sẻ bằng to_excel. Đọc tệp CSV = pd.read_csv() · Đọc workbook Excel = pd.read_excel() · Đọc JSON = pd.read_json() · Đọc kết quả truy vấn qua kết nối SQL = pd.read_sql() · Đọc Parquet = pd.read_parquet() · Ghi báo cáo sang Excel = df.to_excel().
- **B.** Đọc bằng cặp API tương ứng từng định dạng. Ghi cột phân tích qua to_parquet. Đọc tệp CSV = pd.read_csv() · Đọc workbook Excel = pd.read_excel() · Đọc JSON = pd.read_json() · Đọc kết quả truy vấn qua kết nối SQL = pd.read_sql() · Đọc Parquet = pd.read_parquet() · Ghi báo cáo sang Parquet = df.to_parquet().

**Lọc theo hai điều kiện** · Bản chất · `pd.filter`

- **A.** Đơn o2 thỏa cả hai điều kiện. loc dùng nhãn hoặc mask, còn iloc dùng vị trí. Các bước Lọc khách c1 và doanh thu đạt ngưỡng → Chỉ giữ hai cột báo cáo. Số dòng hợp lệ = 1 · Chọn API lấy hàng theo vị trí = df.iloc[].
- **B.** Đơn o2 thỏa cả hai điều kiện. loc dùng nhãn hoặc mask, còn iloc dùng vị trí. Các bước Lọc khách c1 và doanh thu đạt ngưỡng → Chỉ giữ hai cột báo cáo. Số dòng hợp lệ = 1 · Chọn API lấy hàng theo vị trí = df.iloc[].

**Đổi kiểu trước khi sắp xếp** · Bản chất · `pd.clean`

- **A.** Chuyển bằng to_numeric. Sắp sau khi chuyển để số được so theo giá trị. Các bước Đổi amount sang số → Sắp từ nhỏ đến lớn. Hàm dùng để đọc date = pd.to_datetime() · Thao tác chuẩn hóa vùng = df.region.str.lower().
- **B.** Chuyển bằng to_numeric. Sắp sau khi chuyển để số được so theo giá trị. Các bước Đổi amount sang số → Sắp từ nhỏ đến lớn. Hàm dùng để đọc date = pd.to_datetime() · Thao tác chuẩn hóa vùng = df.region.str.lower().

**So size, count và transform** · Bản chất · `pd.group`

- **A.** Count đếm Bắc 1 và Nam 2. Các bước Đếm ô doanh thu hợp lệ. Cách gắn mean nhóm trở lại từng dòng = groupby(...).transform("mean").
- **B.** Size đếm Bắc 2 và Nam 2. Các bước Đếm mọi dòng theo vùng. Cách gắn mean nhóm trở lại từng dòng = groupby(...).transform("mean").

**Dựng pivot và đọc cách đổi chiều** · Công cụ · `pd.reshape`

- **A.** Bắc có tổng 12 vào tháng 01. Nam có tổng 8 vào tháng 02. Các ô còn lại thiếu dữ liệu. Các bước Dựng pivot_table bằng sum. Đổi từ bảng rộng về dạng dài = df.melt() · Nối thêm các dòng bảng cùng schema = pd.concat().
- **B.** Bắc có tổng 12 vào tháng 01. Nam có tổng 6 vào tháng 02. Các ô còn lại thiếu dữ liệu. Các bước Dựng pivot_table bằng sum. Đổi từ bảng rộng về dạng dài = df.melt() · Nối thêm các dòng bảng cùng schema = pd.concat().

**Chọn cửa sổ theo câu hỏi thời gian** · Bản chất · `pd.time`

- **A.** Chưa đủ hai lượt ở đầu. Hai mean sau là 3 và 5. Các bước Mean hai lượt gần nhất. Cách tổng hợp thành một hàng mỗi tháng = df.resample("MS").sum().
- **B.** Các mean lần lượt là 4, 5, 6. Các bước Mean cộng dồn. Cách tổng hợp thành một hàng mỗi tháng = df.resample("MS").sum().

**Ngăn bốn lỗi wrangling** · Bắt lỗi · `pd.pitfall`

- **A.** Dùng validate, áp dụng toán tử vector hóa theo cột, chọn size hoặc count đúng mục đích và chuyển khóa ra cột trước khi reset. Cách ngăn bảng khách nhân dòng = Kiểm khóa trùng và dùng validate trước khi cộng tổng · Cách chuẩn hóa cột chuỗi = Dùng thao tác .str theo cột · Đếm tất cả đơn khi doanh thu thiếu = size vì cần đếm dòng · Giữ lại khóa đang nằm trên index = Đưa nhãn khóa về cột trước khi đổi index.
- **B.** Dùng validate, áp dụng toán tử vector hóa theo cột, chọn size hoặc count đúng mục đích và chuyển khóa ra cột trước khi reset. Cách ngăn bảng khách nhân dòng = Kiểm khóa trùng và dùng validate trước khi cộng tổng · Cách chuẩn hóa cột chuỗi = Dùng thao tác .str theo cột · Đếm tất cả đơn khi doanh thu thiếu = size vì cần đếm dòng · Giữ lại khóa đang nằm trên index = Đưa nhãn khóa về cột trước khi đổi index.

**Lập báo cáo doanh thu từ CSV** · Thực hành · `pd.revenue`

- **A.** Tổng toàn tệp là 50. Hai tháng là 30 và 20. Các bước Thêm báo cáo theo tháng → Thêm báo cáo theo khách → Thêm báo cáo theo sản phẩm. Tổng doanh thu toàn tệp = 50.
- **B.** Tổng toàn tệp là 40. Hai tháng là 22 và 18. Các bước Thêm báo cáo theo tháng → Thêm báo cáo theo khách → Thêm báo cáo theo sản phẩm. Tổng doanh thu toàn tệp = 40.

**Ghép customer, order và product** · Thực hành · `pd.join`

- **A.** Cả hai bảng tra cứu có khóa duy nhất. Hai lần many-to-one giữ bốn đơn. Các bước Ghép bảng khách theo customer → Ghép danh mục theo product. Số dòng trước khi ghép = 4 · Số dòng sau hai lần ghép = 4 · Cardinality cần cho mỗi lần ghép = Nhiều đơn → một bản ghi tra cứu.
- **B.** Cả hai bảng tra cứu có khóa duy nhất. Hai lần many-to-one giữ bốn đơn. Các bước Ghép bảng khách theo customer → Ghép danh mục theo product. Số dòng trước khi ghép = 4 · Số dòng sau hai lần ghép = 4 · Cardinality cần cho mỗi lần ghép = Nhiều đơn → một bản ghi tra cứu.


## 20 · Data Leakage

[Mở Arena](http://127.0.0.1:3000/topic/20?review=1) · [Fixture và rubric](../../../src/data/lessons/topic-20.json)

5 thử thách bắt buộc, 10 biến thể và 17 mục nguồn. SHA-256 của tệp bài `ab80472eeef18def3fa63de49522246a8f76eb5f6fe9810d4d4af80cfa06728d`.

### Ánh xạ giáo trình

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu · 1 | Nhận diện và ngăn mọi thông tin không hợp lệ từ validation/test/future lọt vào training. | `leak.features`, `leak.repair`, `leak.audit` |
| Bản chất · 1 | Target leakage | `leak.features` |
| Bản chất · 2 | Train-test contamination | `leak.tooling`, `leak.repair` |
| Bản chất · 3 | Temporal leakage | `leak.features`, `leak.repair` |
| Bản chất · 4 | Entity leakage | `leak.repair` |
| Bản chất · 5 | Feature availability at inference time | `leak.features`, `leak.audit` |
| Bản chất · 6 | Leakage qua scaling/imputation/selection/target encoding/SMOTE | `leak.tooling`, `leak.smote` |
| Bản chất · 7 | Leakage qua cross-validation sai cấu trúc | `leak.repair`, `leak.smote` |
| Lệnh và công cụ · 1 | Pipeline(), ColumnTransformer() | `leak.tooling` |
| Lệnh và công cụ · 2 | Fit preprocessing trên X_train/fold; chỉ transform validation/test | `leak.tooling`, `leak.smote` |
| Thực hành tối thiểu · 1 | Tạo một ví dụ leakage làm CV cao bất thường rồi sửa bằng pipeline/split đúng. | `leak.repair` |
| Thực hành tối thiểu · 2 | Audit từng feature: thời điểm tạo và availability khi dự đoán. | `leak.audit` |
| Lỗi thường gặp · 1 | Scale/impute/select trên toàn data trước split. | `leak.tooling`, `leak.smote` |
| Lỗi thường gặp · 2 | SMOTE trước CV. | `leak.smote` |
| Lỗi thường gặp · 3 | Feature chứa outcome tương lai. | `leak.features`, `leak.audit` |
| Lỗi thường gặp · 4 | Customer cùng xuất hiện cả train và test. | `leak.repair` |
| Tiêu chí DONE · 1 | Có checklist leakage và giải thích được vì sao từng bước preprocessing phải được fit trong training fold. | `leak.audit`, `leak.repair`, `leak.tooling` |

### Đáp án tham chiếu

**Ngăn cột mục tiêu và feature tương lai** · Bản chất · `leak.features`

- **A.** Nối nguồn qua bước chọn feature có sẵn rồi mới chia dữ liệu. Cột outcome và trạng thái xuất hiện sau dự đoán bị loại. Các cạnh `source:data → safe:data`, `safe:data → split:data`, `split:train → train:data`, `split:held → predict:data`, `train:model → predict:model`, `predict:predictions → evaluate:predictions`. Vai trò của cột outcome = Nhãn mục tiêu, giữ ở đường chấm · Lý do loại trạng thái sau dự đoán = Thông tin chưa tồn tại lúc dự đoán.
- **B.** Nối nguồn qua bước chọn feature có sẵn rồi mới chia dữ liệu. Cột outcome và trạng thái xuất hiện sau dự đoán bị loại. Các cạnh `source:data → safe:data`, `safe:data → split:data`, `split:train → train:data`, `split:held → predict:data`, `train:model → predict:model`, `predict:predictions → evaluate:predictions`. Vai trò của cột outcome = Nhãn mục tiêu, giữ ở đường chấm · Lý do loại trạng thái sau dự đoán = Thông tin chưa tồn tại lúc dự đoán.

**Nối đúng fit và transform** · Công cụ · `leak.tooling`

- **A.** Nối train đến cổng fit. Giữ hai cổng transform dùng cùng tham số đã học từ train. Các cạnh `source:data → safe:data`, `safe:data → split:data`, `split:train → fit:data`, `split:train → train-transform:data`, `split:held → held-transform:data`, `fit:state → train-transform:state`, `fit:state → held-transform:state`, `train-transform:data → train:data`, `held-transform:data → predict:data`, `train:model → predict:model`, `predict:predictions → evaluate:predictions`. Ghép các bước tiền xử lý và mô hình = Pipeline() · Xử lý cột số và cột nhãn riêng = ColumnTransformer() · Thao tác trên validation/test = transform() với tham số đã fit.
- **B.** Nối train đến cổng fit. Giữ hai cổng transform dùng cùng tham số đã học từ train. Các cạnh `source:data → safe:data`, `safe:data → split:data`, `split:train → fit:data`, `split:train → train-transform:data`, `split:held → held-transform:data`, `fit:state → train-transform:state`, `fit:state → held-transform:state`, `train-transform:data → train:data`, `held-transform:data → predict:data`, `train:model → predict:model`, `predict:predictions → evaluate:predictions`. Ghép các bước tiền xử lý và mô hình = Pipeline() · Xử lý cột số và cột nhãn riêng = ColumnTransformer() · Thao tác trên validation/test = transform() với tham số đã fit.

**Sửa leakage do tiền xử lý và SMOTE** · Bắt lỗi · `leak.smote`

- **A.** Chuyển SMOTE sang nhánh train sau split. Rà fit cho scaler, imputer, selection và encoder trong từng fold. Các cạnh `source:data → safe:data`, `safe:data → split:data`, `split:train → smote:data`, `smote:data → train:data`, `split:held → predict:data`, `train:model → predict:model`, `predict:predictions → evaluate:predictions`. Tại sao SMOTE trước CV gây leakage = Mẫu tổng hợp có thể dùng láng giềng từ phần giữ riêng · Phạm vi học của scaler, imputer và selector = Chỉ phần train mỗi fold · Phạm vi học của target encoding = Train của fold, kiểm cả nhãn dùng để học mã hóa.
- **B.** Chuyển SMOTE sang nhánh train sau split. Rà fit cho scaler, imputer, selection và encoder trong từng fold. Các cạnh `source:data → safe:data`, `safe:data → split:data`, `split:train → smote:data`, `smote:data → train:data`, `split:held → predict:data`, `train:model → predict:model`, `predict:predictions → evaluate:predictions`. Tại sao SMOTE trước CV gây leakage = Mẫu tổng hợp có thể dùng láng giềng từ phần giữ riêng · Phạm vi học của scaler, imputer và selector = Chỉ phần train mỗi fold · Phạm vi học của target encoding = Train của fold, kiểm cả nhãn dùng để học mã hóa.

**Tạo và sửa ví dụ CV bị rò rỉ** · Thực hành · `leak.repair`

- **A.** Thay bộ chia hiện tại bằng bộ chia theo thực thể/thời gian, nối lại fit, transform và đánh giá. Điểm 100% khi dùng outcome không đo khả năng dự đoán. Các cạnh `source:data → safe:data`, `safe:data → split:data`, `split:train → fit:data`, `split:train → train-transform:data`, `split:held → held-transform:data`, `fit:state → train-transform:state`, `fit:state → held-transform:state`, `train-transform:data → train:data`, `held-transform:data → predict:data`, `train:model → predict:model`, `predict:predictions → evaluate:predictions`. Độ chính xác mốc giữ riêng (%) = 50 · Cách tránh học lại cùng một khách = Để mỗi mã khách nằm một phía trong từng fold · Cách tránh nhìn tương lai = Chia train trước, phần giữ riêng sau theo thời gian.
- **B.** Thay bộ chia hiện tại bằng bộ chia theo thực thể/thời gian, nối lại fit, transform và đánh giá. Điểm 100% khi dùng outcome không đo khả năng dự đoán. Các cạnh `source:data → safe:data`, `safe:data → split:data`, `split:train → fit:data`, `split:train → train-transform:data`, `split:held → held-transform:data`, `fit:state → train-transform:state`, `fit:state → held-transform:state`, `train-transform:data → train:data`, `held-transform:data → predict:data`, `train:model → predict:model`, `predict:predictions → evaluate:predictions`. Độ chính xác mốc giữ riêng (%) = 50 · Cách tránh học lại cùng một khách = Để mỗi mã khách nằm một phía trong từng fold · Cách tránh nhìn tương lai = Chia train trước, phần giữ riêng sau theo thời gian.

**Lập checklist feature và fold** · Thực hành · `leak.audit`

- **A.** Giữ dữ liệu lịch sử và dữ liệu hiện tại. Loại trường xuất hiện sau dự đoán khỏi feature, giữ outcome là nhãn. Kiểm thời điểm, mã khách và phạm vi fit. Dữ liệu lịch sử = Dùng được · Giá trị giao dịch tại thời điểm 0 = Dùng được · Trạng thái sau khi xử lý = Chỉ có sau dự đoán · Kết quả thực tế = Nhãn mục tiêu · Checklist trước khi chấm = Kiểm thời gian, thực thể, feature và phạm vi fit trong mỗi fold.
- **B.** Giữ dữ liệu lịch sử và dữ liệu hiện tại. Loại trường xuất hiện sau dự đoán khỏi feature, giữ outcome là nhãn. Kiểm thời điểm, mã khách và phạm vi fit. Dữ liệu lịch sử = Dùng được · Giá trị giao dịch tại thời điểm 0 = Dùng được · Trạng thái sau khi xử lý = Chỉ có sau dự đoán · Kết quả thực tế = Nhãn mục tiêu · Checklist trước khi chấm = Kiểm thời gian, thực thể, feature và phạm vi fit trong mỗi fold.


## 51 · Threshold Tuning

[Mở Arena](http://127.0.0.1:3000/topic/51?review=1) · [Fixture và rubric](../../../src/data/lessons/topic-51.json)

4 thử thách bắt buộc, 8 biến thể và 15 mục nguồn. SHA-256 của tệp bài `604f8894a249728ee67474ea36146683d5be9dd77c3931904e504bb28e57d1a7`.

### Ánh xạ giáo trình

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu · 1 | Chọn ngưỡng classification theo trade-off business thay vì mặc định 0.5. | `threshold.boundary`, `threshold.cost` |
| Bản chất · 1 | Decision threshold | `threshold.boundary` |
| Bản chất · 2 | Precision-recall trade-off | `threshold.boundary`, `threshold.curves` |
| Bản chất · 3 | Sensitivity/specificity | `threshold.boundary` |
| Bản chất · 4 | Cost matrix | `threshold.cost` |
| Bản chất · 5 | Expected utility/cost | `threshold.cost` |
| Bản chất · 6 | Threshold theo capacity/quota | `threshold.cost`, `threshold.pitfall` |
| Bản chất · 7 | Threshold stability theo segment/time | `threshold.pitfall`, `threshold.cost` |
| Lệnh và công cụ · 1 | predict_proba() | `threshold.curves` |
| Lệnh và công cụ · 2 | precision_recall_curve(), roc_curve() | `threshold.curves` |
| Lệnh và công cụ · 3 | y_pred=(y_prob>=t).astype(int) | `threshold.curves`, `threshold.boundary` |
| Thực hành tối thiểu · 1 | Chọn threshold cho fraud với cost FN > FP và lập bảng cost theo t. | `threshold.cost` |
| Lỗi thường gặp · 1 | Tune threshold trên test. | `threshold.pitfall` |
| Lỗi thường gặp · 2 | Chọn threshold chỉ tối đa F1 khi business cost khác. | `threshold.pitfall`, `threshold.cost` |
| Tiêu chí DONE · 1 | Có threshold selection rule dựa validation + business constraint và báo metrics tại threshold đó. | `threshold.cost`, `threshold.boundary`, `threshold.pitfall` |

### Đáp án tham chiếu

**Đọc ma trận nhầm lẫn tại ngưỡng** · Bản chất · `threshold.boundary`

- **A.** Validation có TP=2, FP=1, FN=1, TN=2. Ba tỷ lệ đều xấp xỉ 0,67. Khóa ngưỡng 0,5. TP trên validation = 2 · FP trên validation = 1 · FN trên validation = 1 · TN trên validation = 2 · Precision trên validation = 0.67 · Sensitivity trên validation = 0.67 · Specificity trên validation = 0.67.
- **B.** Validation có TP=2, FP=2, FN=2, TN=2. Ba tỷ lệ đều là 0,50. Khóa ngưỡng 0,55. TP trên validation = 2 · FP trên validation = 2 · FN trên validation = 2 · TN trên validation = 2 · Precision trên validation = 0.5 · Sensitivity trên validation = 0.5 · Specificity trên validation = 0.5.

**Đọc xác suất và hai họ đường cong** · Công cụ · `threshold.curves`

- **A.** Đọc xác suất cột dương, dùng đúng họ đường cong và áp quy tắc >= để xuất nhãn. Lấy xác suất lớp dương = predict_proba() và chọn cột của lớp dương · Hàm tạo điểm precision-recall = precision_recall_curve() · Hàm tạo TPR/FPR = roc_curve() · Quy tắc tạo nhãn trong lab = (y_prob >= t).astype(int).
- **B.** Đọc xác suất cột dương, dùng đúng họ đường cong và áp quy tắc >= để xuất nhãn. Lấy xác suất lớp dương = predict_proba() và chọn cột của lớp dương · Hàm tạo điểm precision-recall = precision_recall_curve() · Hàm tạo TPR/FPR = roc_curve() · Quy tắc tạo nhãn trong lab = (y_prob >= t).astype(int).

**Tách chọn ngưỡng khỏi đánh giá cuối** · Bắt lỗi · `threshold.pitfall`

- **A.** Dùng validation để chọn theo quota và chi phí. Khóa ngưỡng để đọc test. Đọc chỉ số thiếu mẫu số một cách trung thực. Dùng tập nào để chọn ngưỡng = Validation, giữ test cho báo cáo cuối · Cách chọn khi FN đắt hơn FP và quota hạn chế = Loại ngưỡng vượt quota, rồi so chi phí trong số còn lại · Precision khi không có cảnh báo = Không xác định vì TP+FP bằng 0 · Đo độ ổn định khi phân bố thay đổi = Giữ ngưỡng, so chỉ số theo nhóm/thời gian và xem cỡ mẫu.
- **B.** Dùng validation để chọn theo quota và chi phí. Khóa ngưỡng để đọc test. Đọc chỉ số thiếu mẫu số một cách trung thực. Dùng tập nào để chọn ngưỡng = Validation, giữ test cho báo cáo cuối · Cách chọn khi FN đắt hơn FP và quota hạn chế = Loại ngưỡng vượt quota, rồi so chi phí trong số còn lại · Precision khi không có cảnh báo = Không xác định vì TP+FP bằng 0 · Đo độ ổn định khi phân bố thay đổi = Giữ ngưỡng, so chỉ số theo nhóm/thời gian và xem cỡ mẫu.

**Chọn ngưỡng fraud theo chi phí và quota** · Thực hành · `threshold.cost`

- **A.** Ngưỡng 0,70 có 3 cảnh báo trên validation và chi phí 6. Test giữ nguyên ngưỡng có TP=1, FP=2, FN=2 nên chi phí 12. Khóa ngưỡng 0,7. Chi phí validation tại ngưỡng tối ưu = 6 · Số FN trên test giữ riêng = 2 · Chi phí trên test giữ riêng = 12 · Báo cáo khi một kỳ có rất ít giao dịch = Ghi số giao dịch và tỷ lệ theo cùng ngưỡng.
- **B.** Ngưỡng 0,35 có 5 cảnh báo trên validation và chi phí 7. Test giữ nguyên ngưỡng có TP=3, FP=2, FN=1 nên chi phí 7. Khóa ngưỡng 0,35. Chi phí validation tại ngưỡng tối ưu = 7 · Số FN trên test giữ riêng = 1 · Chi phí trên test giữ riêng = 7 · Báo cáo khi một kỳ có rất ít giao dịch = Ghi số giao dịch và tỷ lệ theo cùng ngưỡng.
