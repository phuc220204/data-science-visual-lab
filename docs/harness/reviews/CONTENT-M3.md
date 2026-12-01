# M3 · Ma trận nguồn và đáp án để duyệt

Ngày 26/11/2026. Hồ sơ dành cho Claude Max và chủ sản phẩm. Đối chiếu mục nguồn với thao tác, lời giải, phản hồi, đầu ra thực và khả năng chuyển sang biến thể mới. Ghi kết luận theo revision. [Nguồn giáo trình](../../../raw_docs/curriculum.source.json) · [Kiểm thử và sản phẩm](QA-M3.md).

Mở Arena ở chế độ dev, thử **Khám phá** rồi hoàn thành bốn trụ cột. Trong mỗi thử thách, **Mở lời giải** và **Thử biến thể mới** mở dữ liệu B. Để đối chiếu bài mã, dùng **Chạy thử** với fixture mẫu rồi **Nộp lời giải** để chạy đủ fixture. Bài SQL dùng dialect SQLite.

## 01 · Python thực chiến

Revision 1 · 6 thử thách · 12 biến thể · 23 mục nguồn.
SHA-256 `bb4d9e5cb928cc553a320de872f4b8250eb724d937d7e9ef070773418612b52b`. [Arena](http://127.0.0.1:3000/topic/01?review=1) · [Bài và fixture](../../../src/data/lessons/topic-01.json).

<details><summary>Ánh xạ sáu phần giáo trình</summary>

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu 1 | Viết được script xử lý dữ liệu có cấu trúc, không phụ thuộc hoàn toàn vào notebook. | `py.write`, `py.refactor`, `py.debug`, `py.structure` |
| Bản chất 1 | Kiểu dữ liệu: int, float, str, bool, None, list, tuple, set, dict | `py.types` |
| Bản chất 2 | Indexing, slicing, list/dict comprehension | `py.types`, `py.tooling` |
| Bản chất 3 | Điều kiện if/elif/else; vòng lặp for/while | `py.types`, `py.refactor` |
| Bản chất 4 | Function: parameter, return, default argument, *args, **kwargs, scope | `py.structure`, `py.refactor` |
| Bản chất 5 | Module/package, import, __name__ == "__main__" | `py.structure` |
| Bản chất 6 | Exception handling và đọc traceback | `py.debug` |
| Bản chất 7 | File text/JSON, pathlib, môi trường ảo và quản lý dependency | `py.write`, `py.structure` |
| Lệnh và công cụ 1 | type(), isinstance(), len() | `py.tooling`, `py.types` |
| Lệnh và công cụ 2 | range(), enumerate(), zip(), sorted() | `py.tooling` |
| Lệnh và công cụ 3 | str.lower(), strip(), replace(), split(), join() | `py.tooling`, `py.write` |
| Lệnh và công cụ 4 | list.append(), extend(), pop(); dict.get(), items(), update() | `py.tooling` |
| Lệnh và công cụ 5 | def, return, lambda, *args, **kwargs | `py.structure`, `py.refactor` |
| Lệnh và công cụ 6 | try/except/else/finally | `py.debug` |
| Lệnh và công cụ 7 | open(), json.load(), json.dump(), pathlib.Path | `py.write` |
| Lệnh và công cụ 8 | python -m venv .venv; pip install; pip freeze > requirements.txt | `py.structure` |
| Thực hành tối thiểu 1 | Viết script đọc một file JSON, kiểm tra dữ liệu, chuyển thành cấu trúc Python và lưu kết quả. | `py.write` |
| Thực hành tối thiểu 2 | Tách một notebook đơn giản thành các function: load_data(), clean_data(), summarize_data(). | `py.refactor` |
| Lỗi thường gặp 1 | Nhét toàn bộ logic vào một cell hoặc một function quá dài. | `py.refactor` |
| Lỗi thường gặp 2 | Dùng except: pass làm mất lỗi. | `py.debug` |
| Lỗi thường gặp 3 | Hard-code đường dẫn và secret vào code. | `py.debug` |
| Lỗi thường gặp 4 | Không hiểu mutable/immutable dẫn đến sửa dữ liệu ngoài ý muốn. | `py.debug` |
| Tiêu chí DONE 1 | Tự viết được script chạy từ terminal; biết tổ chức function/module; đọc được traceback; tạo được virtual environment và requirements.txt. | `py.write`, `py.refactor`, `py.debug`, `py.structure` |

</details>

<details><summary>Đáp án và lý do theo biến thể</summary>

**Đọc kiểu và cấu trúc dữ liệu** · Bản chất · `py.types`

- **A.** Slice lấy 8, None, 5. None là thiếu, tập {8,5} giữ hai giá trị. Số điểm khác nhau = 2 · Xử lý None = Kiểm tra is None trước khi tính.
- **B.** Phần được cắt còn 12, None, 12. Chỉ còn một giá trị phân biệt. Số điểm khác nhau = 1 · Xử lý None = Chỉ tính những giá trị hiện diện.

**Lắp công cụ cho vòng xử lý** · Công cụ · `py.tooling`

- **A.** Kiểm kiểu trước, làm sạch chuỗi, ghép các hàng đã thẳng thứ tự. Kiểm kiểu = isinstance(x, dict) · Cặp hai dãy đã cùng thứ tự = zip(left, right) · Chuỗi nhãn có khoảng trắng = text.strip().lower() · Khóa có thể vắng = record.get(key).
- **B.** Kiểm kiểu trước, làm sạch chuỗi, ghép các hàng đã thẳng thứ tự. Kiểm kiểu = isinstance(x, list) · Cặp hai dãy đã cùng thứ tự = zip(left, right) · Chuỗi nhãn có khoảng trắng = text.strip().lower() · Khóa có thể vắng = record.get(key).

**Tách giao diện terminal khỏi logic** · Công cụ · `py.structure`

- **A.** Dùng return và tham số rõ. Đặt phần gọi chính sau guard. Biên bản kiểm ngoài trình duyệt gồm lệnh chạy và dependencies. Khi import module = if __name__ == "__main__": main() · Chuẩn bị môi trường = python -m venv .venv rồi cài dependencies trong .venv · Truyền tham số linh hoạt = *args nhận đối số vị trí, **kwargs nhận đối số tên · Tham số danh sách tùy chọn = Mặc định None rồi tạo list trong hàm.
- **B.** Dùng return và tham số rõ. Đặt phần gọi chính sau guard. Biên bản kiểm ngoài trình duyệt gồm lệnh chạy và dependencies. Khi import module = if __name__ == "__main__": main() · Chuẩn bị môi trường = python -m venv .venv rồi cài dependencies trong .venv · Truyền tham số linh hoạt = *args nhận đối số vị trí, **kwargs nhận đối số tên · Tham số danh sách tùy chọn = Mặc định None rồi tạo list trong hàm.

**Sửa lỗi bị giấu và tác dụng phụ** · Bắt lỗi · `py.debug`

- **A.** Bắt lỗi dự kiến có thông báo, truyền Path từ ngoài và không sửa cấu trúc gốc. Xử lý ngoại lệ = Hiện thông báo đi kèm dòng gây lỗi · Đường dẫn và cấu hình = Truyền Path từ tham số hoặc cấu hình · Giữ dữ liệu gốc = Tạo danh sách hoặc bản ghi mới.
- **B.** Bắt lỗi dự kiến có thông báo, truyền Path từ ngoài và không sửa cấu trúc gốc. Xử lý ngoại lệ = Hiện thông báo đi kèm dòng gây lỗi · Đường dẫn và cấu hình = Truyền Path từ tham số hoặc cấu hình · Giữ dữ liệu gốc = Tạo danh sách hoặc bản ghi mới.

**Viết script JSON đầu vào và đầu ra** · Thực hành · `py.write`

- **A.** Đọc JSON UTF-8, kiểm kiểu trước khi so sánh, rồi ghi mảng bản ghi đã làm sạch. Đầu ra theo thứ tự fixture `[[{"name":"Mai","score":8},{"name":"An","score":6}],[{"name":"Lan","score":9}]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.
- **B.** Đọc JSON UTF-8, kiểm kiểu trước khi so sánh, rồi ghi mảng bản ghi đã làm sạch. Đầu ra theo thứ tự fixture `[[{"name":"Linh","score":5},{"name":"Bảo","score":7}],[{"name":"Di","score":10},{"name":"Khôi","score":4}]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.

**Refactor quy trình thành ba hàm** · Thực hành · `py.refactor`

- **A.** load_data đọc tệp, clean_data chọn các số trong miền, summarize_data trả count/mean với mean bằng None khi rỗng. Đầu ra theo thứ tự fixture `[{"count":2,"mean":5},{"count":2,"mean":3}]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.
- **B.** load_data đọc tệp, clean_data chọn các số trong miền, summarize_data trả count/mean với mean bằng None khi rỗng. Đầu ra theo thứ tự fixture `[{"count":2,"mean":9.5},{"count":0,"mean":null}]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.

</details>

## 02 · NumPy

Revision 2 · 11 thử thách · 22 biến thể · 23 mục nguồn.
SHA-256 `64a031150b6f34a9724e4548c4a0f901fa448c0a2afb07047bafb26c4be1e4bd`. [Arena](http://127.0.0.1:3000/topic/02?review=1) · [Bài và fixture](../../../src/data/lessons/topic-02.json).

<details><summary>Ánh xạ sáu phần giáo trình</summary>

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu 1 | Hiểu và thao tác dữ liệu số dưới dạng mảng hiệu quả, làm nền cho ML và scientific computing. | `np.center`, `np.grades` |
| Bản chất 1 | ndarray, shape, ndim, size, dtype | `np.center` |
| Bản chất 2 | Indexing/slicing và boolean masking | `np.geometry`, `np.mask` |
| Bản chất 3 | Vectorization và broadcasting | `np.broadcast`, `np.grades` |
| Bản chất 4 | Reshape, transpose, concatenate/stack | `np.geometry`, `np.conditions` |
| Bản chất 5 | Thống kê trên mảng và xử lý NaN | `np.missing` |
| Bản chất 6 | Random number generation có seed/reproducibility | `np.normal`, `np.binomial` |
| Bản chất 7 | Đại số tuyến tính cơ bản: dot product, matrix multiplication, norm, eig, SVD | `np.algebra` |
| Lệnh và công cụ 1 | np.array(), zeros(), ones(), full(), arange(), linspace() | `np.center` |
| Lệnh và công cụ 2 | arr.shape, ndim, size, dtype, reshape(), ravel(), T | `np.geometry`, `np.center` |
| Lệnh và công cụ 3 | np.where(), np.select(), np.unique(), np.sort(), np.argsort() | `np.conditions` |
| Lệnh và công cụ 4 | np.mean(), median(), std(), var(), quantile(), percentile(), sum() | `np.missing` |
| Lệnh và công cụ 5 | np.isnan(), nanmean(), nanmedian() | `np.missing` |
| Lệnh và công cụ 6 | np.random.default_rng(), rng.normal(), uniform(), integers(), choice() | `np.normal`, `np.binomial` |
| Lệnh và công cụ 7 | np.concatenate(), vstack(), hstack(), stack() | `np.geometry`, `np.conditions` |
| Lệnh và công cụ 8 | np.dot(), A @ B, np.linalg.norm(), inv(), eig(), svd() | `np.algebra`, `np.pitfall` |
| Thực hành tối thiểu 1 | Tạo ma trận điểm sinh viên, tính trung bình từng môn bằng vectorization. | `np.grades` |
| Thực hành tối thiểu 2 | Mô phỏng 10.000 quan sát từ Normal/Binomial và kiểm tra mean/std. | `np.normal`, `np.binomial` |
| Lỗi thường gặp 1 | Loop Python cho phép toán có thể vectorize. | `np.pitfall` |
| Lỗi thường gặp 2 | Nhầm axis=0 và axis=1. | `np.pitfall`, `np.grades` |
| Lỗi thường gặp 3 | Broadcasting chạy được nhưng logic sai. | `np.pitfall`, `np.broadcast` |
| Lỗi thường gặp 4 | Dùng inverse ma trận một cách máy móc khi bài toán có cách ổn định hơn. | `np.pitfall`, `np.algebra` |
| Tiêu chí DONE 1 | Đọc được shape của mảng, viết được boolean mask, vectorize phép tính, hiểu broadcasting và dùng được các phép linalg cơ bản. | `np.center`, `np.mask`, `np.grades`, `np.broadcast`, `np.algebra` |

</details>

<details><summary>Đáp án và lý do theo biến thể</summary>

**Tạo mảng từ yêu cầu** · Bản chất · `np.center`

- **A.** Có hai trục, sáu phần tử và kiểu số nguyên. Thao tác Tạo mảng 0, shape 2×3. Số chiều = 2 · Số phần tử = 6.
- **B.** Có hai trục, sáu phần tử và kiểu số nguyên. Thao tác Tạo mảng 7, shape 3×2. Số chiều = 2 · Số phần tử = 6.

**Đổi hình và kiểm thứ tự** · Bản chất · `np.geometry`

- **A.** Ma trận sau hai bước có hàng (1, 3, 5) và (2, 4, 6). Thao tác Đổi shape thành 3×2 → Hoán vị trục. Số phần tử sau biến đổi = 6.
- **B.** Vector sau hai bước là 1, 4, 2, 5, 3, 6. Thao tác Hoán vị trục → Trải thành vector. Số phần tử sau biến đổi = 6.

**Viết điều kiện lọc điểm** · Bản chất · `np.mask`

- **A.** Kết quả là 10, 8 và 9. Thao tác Giữ điểm ≥ 8. Số phần tử còn lại = 3.
- **B.** Kết quả là 2 và 3. Thao tác Giữ điểm < 5. Số phần tử còn lại = 2.

**Cộng theo chiều đúng** · Bản chất · `np.broadcast`

- **A.** Dùng shape (3,) để các giá trị đi theo cột. Thao tác Cộng theo từng cột. Quy tắc giải thích kết quả = Căn từ phải, chiều phải bằng nhau hoặc có chiều bằng 1.
- **B.** Dùng shape (2,1) để mỗi giá trị được áp theo hàng. Thao tác Cộng theo từng hàng. Quy tắc giải thích kết quả = Căn từ phải, chiều phải bằng nhau hoặc có chiều bằng 1.

**Tính thống kê khi thiếu điểm** · Công cụ · `np.missing`

- **A.** Mean của 8 và 12 là 10. Thao tác Mean bỏ qua NaN. Cách nhận diện NaN = np.isnan(a).
- **B.** Median của 4, 8, 18 là 8. Thao tác Median bỏ qua NaN. Cách nhận diện NaN = np.isnan(a).

**Chọn hàm biến đổi và sắp xếp** · Công cụ · `np.conditions`

- **A.** Các nhãn là 1, 0, 1, 0, 1; unique lấy các giá trị khác nhau. Thao tác Đạt hoặc chưa đạt. Hàm phục vụ yêu cầu thứ hai = np.unique(a) · Hàm tạo thêm một trục mới = np.stack((a, b)).
- **B.** Các nhãn là 2, 0, 2, 0, 2; argsort trả chỉ số gốc. Thao tác Xếp ba mức. Hàm phục vụ yêu cầu thứ hai = np.argsort(a) · Hàm tạo thêm một trục mới = np.stack((a, b)).

**Đọc kết quả đại số tuyến tính** · Bản chất · `np.algebra`

- **A.** Singular values là 3 và 1. Thao tác Đọc singular values. Tích vô hướng của [1,2] và [3,4] = 11 · Chuẩn Euclid của [3,4] = 5 · Biểu thức nhân hai ma trận = A @ B.
- **B.** Trị riêng là 4 và 2. Thao tác Đọc trị riêng. Tích vô hướng của [1,2] và [3,4] = 11 · Chuẩn Euclid của [3,4] = 5 · Biểu thức nhân hai ma trận = A @ B.

**Sửa bốn lỗi khi thao tác mảng** · Bắt lỗi · `np.pitfall`

- **A.** Chọn phép vector hóa, gộp qua hàng, kiểm ý nghĩa của shape và giải hệ trực tiếp. Cách xử lý từng phần tử = Dùng phép toán mảng theo mask · Trục cho mean theo môn = axis=0 vì cần gộp các hàng sinh viên · Kiểm tra vector số cộng = So độ dài và xác nhận mỗi phần tử ứng với môn hay sinh viên · Cách giải Ax=b = np.linalg.solve(A, b) khi hệ vuông có nghiệm duy nhất.
- **B.** Chọn phép vector hóa, gộp qua hàng, kiểm ý nghĩa của shape và giải hệ trực tiếp. Cách xử lý từng phần tử = Dùng phép toán mảng theo mask · Trục cho mean theo môn = axis=0 vì cần gộp các hàng sinh viên · Kiểm tra vector số cộng = So độ dài và xác nhận mỗi phần tử ứng với môn hay sinh viên · Cách giải Ax=b = np.linalg.solve(A, b) khi hệ vuông có nghiệm duy nhất.

**Tính trung bình từng môn** · Thực hành · `np.grades`

- **A.** Dùng np.array và mean(axis=0). Vector đầu ra có một phần tử cho mỗi môn. Đầu ra theo thứ tự fixture `[[6,8,9],[3,6]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.
- **B.** Dùng np.array và mean(axis=0). Vector đầu ra có một phần tử cho mỗi môn. Đầu ra theo thứ tự fixture `[[5,6.5,7,7.5],[6.333333333333333,5]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.

**Mô phỏng Normal 10.000 lượt** · Thực hành · `np.normal`

- **A.** Tạo RNG bằng default_rng(seed), lấy 10.000 quan sát và tính mean, SD tổng thể. Kết quả dao động quanh tham số lý thuyết. Đầu ra theo thứ tự fixture `[[-0.012317886491504948,0.9942754003760429],[-0.0018841796247894527,1.0010663120864813]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.
- **B.** Tạo RNG bằng default_rng(seed), lấy 10.000 quan sát và tính mean, SD tổng thể. Kết quả dao động quanh tham số lý thuyết. Đầu ra theo thứ tự fixture `[[-0.00599864685311618,0.9984946923750893],[-0.001606964438608037,0.9976978375500738]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.

**Mô phỏng Binomial 10.000 lượt** · Thực hành · `np.binomial`

- **A.** Tạo RNG bằng default_rng(seed), lấy 10.000 quan sát và tính mean, SD tổng thể. Kết quả dao động quanh tham số lý thuyết. Đầu ra theo thứ tự fixture `[[2.9773,1.4413135363271934],[3.0004,1.433666572115009]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.
- **B.** Tạo RNG bằng default_rng(seed), lấy 10.000 quan sát và tính mean, SD tổng thể. Kết quả dao động quanh tham số lý thuyết. Đầu ra theo thứ tự fixture `[[2.9926,1.4533221391006195],[3.0096,1.444890251887665]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.

</details>

## 03 · Pandas và Data Wrangling

Revision 2 · 10 thử thách · 20 biến thể · 26 mục nguồn.
SHA-256 `042c9771980bc324e5903a891fffa5f03e489cb99c4724ec47b55a1bfce241bc`. [Arena](http://127.0.0.1:3000/topic/03?review=1) · [Bài và fixture](../../../src/data/lessons/topic-03.json).

<details><summary>Ánh xạ sáu phần giáo trình</summary>

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu 1 | Đọc, kiểm tra, biến đổi, ghép và tổng hợp dữ liệu tabular thành thạo. | `pd.schema`, `pd.join`, `pd.revenue` |
| Bản chất 1 | Series và DataFrame; index và column | `pd.schema`, `pd.filter` |
| Bản chất 2 | Đọc/ghi CSV, Excel, JSON, SQL, Parquet | `pd.io` |
| Bản chất 3 | Khám phá schema và chất lượng dữ liệu | `pd.schema`, `pd.clean` |
| Bản chất 4 | Chọn cột/hàng với loc/iloc; filter nhiều điều kiện | `pd.filter` |
| Bản chất 5 | Sort, dtype conversion, string và datetime operations | `pd.clean` |
| Bản chất 6 | GroupBy: split-apply-combine, agg, transform | `pd.group`, `pd.revenue` |
| Bản chất 7 | Merge/join và cardinality one-to-one/one-to-many/many-to-many | `pd.join`, `pd.pitfall` |
| Bản chất 8 | Concat, pivot, pivot_table, melt | `pd.reshape` |
| Bản chất 9 | Rolling, expanding, resample cho dữ liệu thời gian | `pd.time` |
| Lệnh và công cụ 1 | pd.read_csv(), read_excel(), read_json(), read_sql(), read_parquet() | `pd.io` |
| Lệnh và công cụ 2 | df.to_csv(), to_excel(), to_parquet() | `pd.io` |
| Lệnh và công cụ 3 | df.head(), sample(), info(), describe(), shape, dtypes, nunique() | `pd.schema` |
| Lệnh và công cụ 4 | df.loc[], df.iloc[], isin(), between(), query() | `pd.filter` |
| Lệnh và công cụ 5 | sort_values(), astype(), pd.to_numeric(), pd.to_datetime() | `pd.clean` |
| Lệnh và công cụ 6 | groupby(), agg(), transform(), size(), count() | `pd.group` |
| Lệnh và công cụ 7 | pd.merge(), df.merge(), pd.concat() | `pd.join`, `pd.reshape` |
| Lệnh và công cụ 8 | pivot(), pivot_table(), melt() | `pd.reshape` |
| Lệnh và công cụ 9 | rolling(), expanding(), resample() | `pd.time` |
| Thực hành tối thiểu 1 | Từ file bán hàng, tính doanh thu theo tháng, khách hàng và sản phẩm. | `pd.revenue` |
| Thực hành tối thiểu 2 | Ghép customer + order + product và kiểm tra row count trước/sau merge. | `pd.join` |
| Lỗi thường gặp 1 | Merge làm nhân số dòng nhưng không kiểm tra cardinality. | `pd.pitfall`, `pd.join` |
| Lỗi thường gặp 2 | Lạm dụng apply() thay vì vectorized operation. | `pd.pitfall` |
| Lỗi thường gặp 3 | Nhầm count() với size() khi có NaN. | `pd.pitfall`, `pd.group` |
| Lỗi thường gặp 4 | Reset/index không đúng làm mất khóa dữ liệu. | `pd.pitfall`, `pd.filter` |
| Tiêu chí DONE 1 | Có thể biến dữ liệu thô thành bảng phân tích hoàn chỉnh và giải thích được từng bước merge/groupby/reshape. | `pd.revenue`, `pd.join`, `pd.reshape` |

</details>

<details><summary>Đáp án và lý do theo biến thể</summary>

**Kiểm schema trước khi xử lý** · Bản chất · `pd.schema`

- **A.** Bốn dòng nêu ba khách phân biệt. Revenue có một ô thiếu và ba giá trị hợp lệ. Thao tác Kiểm cột và giá trị thiếu. Số ô revenue bị thiếu = 1 · Số khách phân biệt = 3.
- **B.** Bốn dòng nêu ba khách phân biệt. Revenue có một ô thiếu và ba giá trị hợp lệ. Thao tác Kiểm cột và giá trị thiếu. Số ô revenue bị thiếu = 1 · Số khách phân biệt = 3.

**Chọn hàm đọc và ghi theo định dạng** · Công cụ · `pd.io`

- **A.** Đọc bằng cặp API tương ứng từng định dạng. Ghi bảng chia sẻ bằng to_excel. Đọc tệp CSV = pd.read_csv() · Đọc workbook Excel = pd.read_excel() · Đọc JSON = pd.read_json() · Đọc kết quả truy vấn qua kết nối SQL = pd.read_sql() · Đọc Parquet = pd.read_parquet() · Ghi báo cáo sang Excel = df.to_excel().
- **B.** Đọc bằng cặp API tương ứng từng định dạng. Ghi cột phân tích qua to_parquet. Đọc tệp CSV = pd.read_csv() · Đọc workbook Excel = pd.read_excel() · Đọc JSON = pd.read_json() · Đọc kết quả truy vấn qua kết nối SQL = pd.read_sql() · Đọc Parquet = pd.read_parquet() · Ghi báo cáo sang Parquet = df.to_parquet().

**Lọc theo hai điều kiện** · Bản chất · `pd.filter`

- **A.** Đơn o2 thỏa cả hai điều kiện. loc dùng nhãn hoặc mask, còn iloc dùng vị trí. Thao tác Lọc khách c1 và doanh thu đạt ngưỡng → Chỉ giữ hai cột báo cáo. Số dòng hợp lệ = 1 · Chọn API lấy hàng theo vị trí = df.iloc[].
- **B.** Đơn o2 thỏa cả hai điều kiện. loc dùng nhãn hoặc mask, còn iloc dùng vị trí. Thao tác Lọc khách c1 và doanh thu đạt ngưỡng → Chỉ giữ hai cột báo cáo. Số dòng hợp lệ = 1 · Chọn API lấy hàng theo vị trí = df.iloc[].

**Đổi kiểu trước khi sắp xếp** · Bản chất · `pd.clean`

- **A.** Chuyển bằng to_numeric. Sắp sau khi chuyển để số được so theo giá trị. Thao tác Đổi amount sang số → Sắp từ nhỏ đến lớn. Hàm dùng để đọc date = pd.to_datetime() · Thao tác chuẩn hóa vùng = df.region.str.lower().
- **B.** Chuyển bằng to_numeric. Sắp sau khi chuyển để số được so theo giá trị. Thao tác Đổi amount sang số → Sắp từ nhỏ đến lớn. Hàm dùng để đọc date = pd.to_datetime() · Thao tác chuẩn hóa vùng = df.region.str.lower().

**So size, count và transform** · Bản chất · `pd.group`

- **A.** Count đếm Bắc 1 và Nam 2. Thao tác Đếm ô doanh thu hợp lệ. Cách gắn mean nhóm trở lại từng dòng = groupby(...).transform("mean").
- **B.** Size đếm Bắc 2 và Nam 2. Thao tác Đếm mọi dòng theo vùng. Cách gắn mean nhóm trở lại từng dòng = groupby(...).transform("mean").

**Dựng pivot và đọc cách đổi chiều** · Công cụ · `pd.reshape`

- **A.** Bắc có tổng 12 vào tháng 01. Nam có tổng 8 vào tháng 02. Các ô còn lại thiếu dữ liệu. Thao tác Dựng pivot_table bằng sum. Đổi từ bảng rộng về dạng dài = df.melt() · Nối thêm các dòng bảng cùng schema = pd.concat().
- **B.** Bắc có tổng 12 vào tháng 01. Nam có tổng 6 vào tháng 02. Các ô còn lại thiếu dữ liệu. Thao tác Dựng pivot_table bằng sum. Đổi từ bảng rộng về dạng dài = df.melt() · Nối thêm các dòng bảng cùng schema = pd.concat().

**Chọn cửa sổ theo câu hỏi thời gian** · Bản chất · `pd.time`

- **A.** Chưa đủ hai lượt ở đầu. Hai mean sau là 3 và 5. Thao tác Mean hai lượt gần nhất. Cách tổng hợp thành một hàng mỗi tháng = df.resample("MS").sum().
- **B.** Các mean lần lượt là 4, 5, 6. Thao tác Mean cộng dồn. Cách tổng hợp thành một hàng mỗi tháng = df.resample("MS").sum().

**Ngăn bốn lỗi wrangling** · Bắt lỗi · `pd.pitfall`

- **A.** Dùng validate, áp dụng toán tử vector hóa theo cột, chọn size hoặc count đúng mục đích và chuyển khóa ra cột trước khi reset. Cách ngăn bảng khách nhân dòng = Kiểm khóa trùng và dùng validate trước khi cộng tổng · Cách chuẩn hóa cột chuỗi = Dùng thao tác .str theo cột · Đếm tất cả đơn khi doanh thu thiếu = size vì cần đếm dòng · Giữ lại khóa đang nằm trên index = Đưa nhãn khóa về cột trước khi đổi index.
- **B.** Dùng validate, áp dụng toán tử vector hóa theo cột, chọn size hoặc count đúng mục đích và chuyển khóa ra cột trước khi reset. Cách ngăn bảng khách nhân dòng = Kiểm khóa trùng và dùng validate trước khi cộng tổng · Cách chuẩn hóa cột chuỗi = Dùng thao tác .str theo cột · Đếm tất cả đơn khi doanh thu thiếu = size vì cần đếm dòng · Giữ lại khóa đang nằm trên index = Đưa nhãn khóa về cột trước khi đổi index.

**Lập báo cáo doanh thu từ CSV** · Thực hành · `pd.revenue`

- **A.** Đọc CSV, đổi date sang ngày, tạo YYYY-MM rồi groupby cho ba chiều. Đầu ra theo thứ tự fixture `[{"month":{"2026-01":10,"2026-02":50},"customer":{"c1":30,"c2":30},"product":{"p1":40,"p2":20}},{"month":{"2026-02":4,"2026-03":14},"customer":{"c3":7,"c4":11},"product":{"p1":7,"p3":11}}]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.
- **B.** Đọc CSV, đổi date sang ngày, tạo YYYY-MM rồi groupby cho ba chiều. Đầu ra theo thứ tự fixture `[{"month":{"2026-01":40,"2026-03":7},"customer":{"c1":40,"c2":7},"product":{"p2":40,"p1":7}},{"month":{"2026-02":15,"2026-03":10},"customer":{"c4":17,"c2":8},"product":{"p4":15,"p2":10}}]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.

**Ghép customer, order và product** · Thực hành · `pd.join`

- **A.** LEFT JOIN theo khóa, validate many_to_one. Báo số dòng đầu vào, sau ghép customer và sau ghép product. Đầu ra theo thứ tự fixture `[{"counts":[3,3,3],"rows":[["o1","tier0","category0"],["o2","tier0",""],["o3","tier1","category0"]]},{"counts":[3,3,3],"rows":[["j1","tier0","category0"],["j2","tier0","category0"],["j3","",""]]}]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.
- **B.** LEFT JOIN theo khóa, validate many_to_one. Báo số dòng đầu vào, sau ghép customer và sau ghép product. Đầu ra theo thứ tự fixture `[{"counts":[3,3,3],"rows":[["z1","tier0","category0"],["z2","tier0","category0"],["z3","tier1",""]]},{"counts":[3,3,3],"rows":[["q1","tier0","category0"],["q2","tier0",""],["q3","",""]]}]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.

</details>

## 04 · Data Cleaning và EDA

Revision 1 · 6 thử thách · 12 biến thể · 19 mục nguồn.
SHA-256 `855bf2220210f495dfc3638ca9da2f3a0373e9199e9ab4875c9778e66b3ad6ca`. [Arena](http://127.0.0.1:3000/topic/04?review=1) · [Bài và fixture](../../../src/data/lessons/topic-04.json).

<details><summary>Ánh xạ sáu phần giáo trình</summary>

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu 1 | Phát hiện vấn đề dữ liệu, hiểu phân phối và mối quan hệ trước khi modeling. | `eda.report`, `eda.rules`, `eda.pitfall` |
| Bản chất 1 | Data quality: schema, missing, duplicate, uniqueness, range, category, unit, business rule | `eda.quality`, `eda.rules` |
| Bản chất 2 | Phân biệt duplicate kỹ thuật và nhiều giao dịch hợp lệ | `eda.quality`, `eda.rules` |
| Bản chất 3 | Missing pattern và quyết định drop/impute/giữ missing indicator | `eda.quality`, `eda.pitfall` |
| Bản chất 4 | Outlier: IQR, z-score, robust methods, domain rule | `eda.distribution` |
| Bản chất 5 | EDA đơn biến, hai biến, đa biến | `eda.distribution`, `eda.report` |
| Bản chất 6 | Phân phối, skewness, kurtosis, segment analysis | `eda.distribution`, `eda.report` |
| Bản chất 7 | Data leakage sơ bộ và bất thường theo thời gian | `eda.distribution`, `eda.pitfall` |
| Lệnh và công cụ 1 | df.info(), describe(include="all"), isna().sum(), duplicated().sum(), nunique() | `eda.tooling`, `eda.rules` |
| Lệnh và công cụ 2 | value_counts(dropna=False), quantile() | `eda.tooling` |
| Lệnh và công cụ 3 | scipy.stats.zscore() | `eda.tooling`, `eda.distribution` |
| Lệnh và công cụ 4 | sns.histplot(), boxplot(), countplot(), scatterplot(), heatmap(), pairplot() | `eda.tooling`, `eda.distribution` |
| Thực hành tối thiểu 1 | Viết một EDA report cho dataset thật với 10 phát hiện có bằng chứng. | `eda.report` |
| Thực hành tối thiểu 2 | Tạo bảng kiểm tra business rule và liệt kê số bản ghi vi phạm từng rule. | `eda.rules` |
| Lỗi thường gặp 1 | Thấy outlier là xóa. | `eda.distribution`, `eda.pitfall` |
| Lỗi thường gặp 2 | Chỉ xem biểu đồ tổng thể, không phân tích theo segment/time. | `eda.pitfall` |
| Lỗi thường gặp 3 | Dùng test set để ra quyết định feature/model. | `eda.pitfall` |
| Lỗi thường gặp 4 | Đánh đồng missing với lỗi dữ liệu. | `eda.quality`, `eda.pitfall` |
| Tiêu chí DONE 1 | Tự tạo được checklist chất lượng, tìm được vấn đề quan trọng và đề xuất cách xử lý có lý do nghiệp vụ/thống kê. | `eda.report`, `eda.rules`, `eda.pitfall` |

</details>

<details><summary>Đáp án và lý do theo biến thể</summary>

**Phân biệt grain, thiếu dữ liệu và trùng lặp** · Bản chất · `eda.quality`

- **A.** Không khử trùng chỉ theo hóa đơn. Kiểm null theo nhóm/time, xác nhận schema và giữ mã khách dạng định danh. Hai dòng cùng hóa đơn = Có thể là hai mặt hàng hợp lệ · Mã khách thiếu = Tách theo tháng/nhóm và ghi missing · Đơn giá và số lượng âm = Xác minh cờ hủy và quy tắc nghiệp vụ.
- **B.** Không khử trùng chỉ theo hóa đơn. Kiểm null theo nhóm/time, xác nhận schema và giữ mã khách dạng định danh. Hai dòng cùng hóa đơn = Có thể là hai mặt hàng hợp lệ · Mã khách thiếu = Tách theo tháng/nhóm và ghi missing · Đơn giá và số lượng âm = Xác minh cờ hủy và quy tắc nghiệp vụ.

**Kiểm ngoại lệ và các phân khúc** · Bản chất · `eda.distribution`

- **A.** Dùng IQR để gắn cờ, so nhóm và xác minh dòng lớn. Chỉ dùng thông tin sẵn có tại thời điểm dự đoán. Dòng cực trị = So IQR và quy tắc nghiệp vụ · Đuôi dài về phải = Xem histogram và median theo nhóm · Thông tin sau ngày dự báo = Để ngoài bộ feature khi phân tích trước dự báo.
- **B.** Dùng IQR để gắn cờ, so nhóm và xác minh dòng lớn. Chỉ dùng thông tin sẵn có tại thời điểm dự đoán. Dòng cực trị = So IQR và quy tắc nghiệp vụ · Đuôi dài về phải = Xem histogram và median theo nhóm · Thông tin sau ngày dự báo = Để ngoài bộ feature khi phân tích trước dự báo.

**Chọn thao tác kiểm chất lượng** · Công cụ · `eda.tooling`

- **A.** Kiểm schema, khóa, missing và phân vị. Mỗi biểu đồ phục vụ một loại biến và câu hỏi. Kiểu và giá trị thiếu = df.info(), df.isna().sum() · Tần suất có nhóm thiếu = value_counts(dropna=False) · Ngưỡng dựa trên phân vị = quantile() lấy Q1 và Q3 · Hai biến số lượng và đơn giá = sns.scatterplot().
- **B.** Kiểm schema, khóa, missing và phân vị. Mỗi biểu đồ phục vụ một loại biến và câu hỏi. Kiểu và giá trị thiếu = df.info(), df.isna().sum() · Tần suất có nhóm thiếu = value_counts(dropna=False) · Ngưỡng dựa trên phân vị = quantile() lấy Q1 và Q3 · Hai biến số lượng và đơn giá = sns.scatterplot().

**Chặn kết luận EDA sai** · Bắt lỗi · `eda.pitfall`

- **A.** Khoanh vùng theo nghiệp vụ, kiểm từng nhóm/tháng và giải quyết trên train. Chọn feature = Chỉ dùng train hoặc validation theo thiết kế · So phân phối = Đối chiếu trong từng nhóm và thời gian · Xử lý khách hàng vắng = Xác minh quy trình ghi và cân nhắc cờ missing.
- **B.** Khoanh vùng theo nghiệp vụ, kiểm từng nhóm/tháng và giải quyết trên train. Chọn feature = Chỉ dùng train hoặc validation theo thiết kế · So phân phối = Đối chiếu trong từng nhóm và thời gian · Xử lý khách hàng vắng = Xác minh quy trình ghi và cân nhắc cờ missing.

**Viết báo cáo 10 phát hiện có bằng chứng** · Thực hành · `eda.report`

- **A.** Dùng đúng bảng của biến thể, giữ riêng grain hóa đơn, dòng và mặt hàng. Báo cáo chỉ mô tả mẫu đã chọn. Số dòng giao dịch = 96 · Số hóa đơn phân biệt = 27 · Số hóa đơn hủy = 10 · Dòng thiếu mã khách = 10 · Dòng số lượng không dương = 31 · Dòng đơn giá không dương = 10 · Dòng trùng tất cả cột = 0 · Số mặt hàng phân biệt = 93 · Số quốc gia phân biệt = 3 · Trung vị giá trị dòng (GBP) = 13.73.
- **B.** Dùng đúng bảng của biến thể, giữ riêng grain hóa đơn, dòng và mặt hàng. Báo cáo chỉ mô tả mẫu đã chọn. Số dòng giao dịch = 64 · Số hóa đơn phân biệt = 18 · Số hóa đơn hủy = 5 · Dòng thiếu mã khách = 9 · Dòng số lượng không dương = 20 · Dòng đơn giá không dương = 9 · Dòng trùng tất cả cột = 0 · Số mặt hàng phân biệt = 63 · Số quốc gia phân biệt = 3 · Trung vị giá trị dòng (GBP) = 14.93.

**Lập bảng đếm vi phạm nghiệp vụ** · Thực hành · `eda.rules`

- **A.** Đếm điều kiện độc lập và ghi khác biệt giữa nghiệp vụ hủy, dữ liệu thiếu và lỗi schema. Dòng thiếu mã khách = 10 · Dòng số lượng không dương = 31 · Dòng đơn giá không dương = 10 · Dòng trùng tất cả cột = 0.
- **B.** Đếm điều kiện độc lập và ghi khác biệt giữa nghiệp vụ hủy, dữ liệu thiếu và lỗi schema. Dòng thiếu mã khách = 9 · Dòng số lượng không dương = 20 · Dòng đơn giá không dương = 9 · Dòng trùng tất cả cột = 0.

</details>

## 05 · Data Visualization

Revision 1 · 5 thử thách · 10 biến thể · 18 mục nguồn.
SHA-256 `11f9947fe2bfeb6120f37e11c72317df668e0306858f4f81b6b3bef71c66f231`. [Arena](http://127.0.0.1:3000/topic/05?review=1) · [Bài và fixture](../../../src/data/lessons/topic-05.json).

<details><summary>Ánh xạ sáu phần giáo trình</summary>

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu 1 | Chọn đúng biểu đồ và truyền đạt insight rõ, không gây hiểu nhầm. | `viz.five`, `viz.story`, `viz.tooling` |
| Bản chất 1 | Nguyên tắc mapping biến -> chart | `viz.mapping`, `viz.five` |
| Bản chất 2 | Distribution, comparison, relationship, time trend, composition | `viz.mapping`, `viz.five` |
| Bản chất 3 | Scale tuyến tính/log, axis, baseline, sorting | `viz.pitfall` |
| Bản chất 4 | Color/annotation có mục đích; tránh clutter | `viz.pitfall`, `viz.story` |
| Bản chất 5 | Matplotlib object-oriented API | `viz.tooling` |
| Bản chất 6 | Seaborn statistical plots | `viz.tooling` |
| Bản chất 7 | Biểu đồ cho uncertainty và distribution chứ không chỉ mean | `viz.pitfall`, `viz.tooling` |
| Lệnh và công cụ 1 | plt.subplots(), ax.plot(), scatter(), bar(), hist(), boxplot() | `viz.tooling`, `viz.five` |
| Lệnh và công cụ 2 | ax.set_title(), set_xlabel(), set_ylabel(), legend(), grid() | `viz.tooling`, `viz.story` |
| Lệnh và công cụ 3 | sns.histplot(), kdeplot(), boxplot(), violinplot(), countplot(), barplot(), scatterplot(), lineplot(), heatmap(), pairplot() | `viz.tooling`, `viz.five` |
| Thực hành tối thiểu 1 | Tạo 5 biểu đồ cho cùng dataset và giải thích vì sao mỗi chart phù hợp. | `viz.five` |
| Thực hành tối thiểu 2 | Viết một trang dashboard tĩnh kể câu chuyện từ overview -> driver -> segment -> recommendation. | `viz.story` |
| Lỗi thường gặp 1 | Cắt trục y gây phóng đại khác biệt. | `viz.pitfall` |
| Lỗi thường gặp 2 | Dùng pie chart quá nhiều category. | `viz.pitfall` |
| Lỗi thường gặp 3 | Chỉ trang trí mà không có thông điệp. | `viz.story`, `viz.pitfall` |
| Lỗi thường gặp 4 | Dùng mean barplot khi distribution rất lệch mà không thể hiện uncertainty. | `viz.pitfall`, `viz.story` |
| Tiêu chí DONE 1 | Nhìn câu hỏi phân tích và tự chọn được chart; mỗi chart có title, axis, unit và thông điệp rõ. | `viz.five`, `viz.story`, `viz.tooling` |

</details>

<details><summary>Đáp án và lý do theo biến thể</summary>

**Ghép câu hỏi với biểu đồ** · Bản chất · `viz.mapping`

- **A.** Chọn biểu đồ theo câu hỏi, đọc đơn vị, rồi kiểm ý nghĩa trên bảng trước khi khuyến nghị. Doanh thu theo tháng = Đường thời gian · So sánh doanh thu các mặt hàng = Thanh theo danh mục.
- **B.** Chọn biểu đồ theo câu hỏi, đọc đơn vị, rồi kiểm ý nghĩa trên bảng trước khi khuyến nghị. Doanh thu theo tháng = Đường thời gian · So sánh doanh thu các mặt hàng = Thanh theo danh mục.

**Chọn API vẽ và đặt nhãn** · Công cụ · `viz.tooling`

- **A.** Dùng API đúng cho cặp biến và ghi labels trên Axes. Khởi tạo figure và axes = fig, ax = plt.subplots() · Đọc phân phối và đuôi = sns.histplot() hoặc sns.violinplot() theo dữ liệu · Ghi tên và đơn vị = ax.set_title(), ax.set_xlabel(), ax.set_ylabel() · Đọc nhiều cặp biến và tương quan = sns.pairplot() hoặc heatmap ma trận.
- **B.** Dùng API đúng cho cặp biến và ghi labels trên Axes. Khởi tạo figure và axes = fig, ax = plt.subplots() · Đọc phân phối và đuôi = sns.histplot() hoặc sns.violinplot() theo dữ liệu · Ghi tên và đơn vị = ax.set_title(), ax.set_xlabel(), ax.set_ylabel() · Đọc nhiều cặp biến và tương quan = sns.pairplot() hoặc heatmap ma trận.

**Phát hiện mã hóa gây hiểu nhầm** · Bắt lỗi · `viz.pitfall`

- **A.** Chọn biểu đồ theo câu hỏi, đọc đơn vị, rồi kiểm ý nghĩa trên bảng trước khi khuyến nghị. Bar so 40 và 42 = Baseline 0 và ghi đơn vị · Cơ cấu 24 mặt hàng = Dùng bar sắp xếp hoặc top + nhóm còn lại · Doanh thu lệch phải = Thêm histogram hoặc boxplot và nêu độ phân tán.
- **B.** Chọn biểu đồ theo câu hỏi, đọc đơn vị, rồi kiểm ý nghĩa trên bảng trước khi khuyến nghị. Bar so 40 và 42 = Baseline 0 và ghi đơn vị · Cơ cấu 24 mặt hàng = Dùng bar sắp xếp hoặc top + nhóm còn lại · Doanh thu lệch phải = Thêm histogram hoặc boxplot và nêu độ phân tán.

**Tạo năm biểu đồ cùng dữ liệu** · Thực hành · `viz.five`

- **A.** Chọn biểu đồ theo câu hỏi, đọc đơn vị, rồi kiểm ý nghĩa trên bảng trước khi khuyến nghị. Doanh thu theo tháng = Đường thời gian · So sánh doanh thu các mặt hàng = Thanh theo danh mục · Phân phối giá trị dòng = Histogram · Quan hệ số lượng với đơn giá = Scatterplot · Cơ cấu doanh thu theo quốc gia = Cơ cấu hình vòng.
- **B.** Chọn biểu đồ theo câu hỏi, đọc đơn vị, rồi kiểm ý nghĩa trên bảng trước khi khuyến nghị. Doanh thu theo tháng = Đường thời gian · So sánh doanh thu các mặt hàng = Thanh theo danh mục · Phân phối giá trị dòng = Histogram · Quan hệ số lượng với đơn giá = Scatterplot · Cơ cấu doanh thu theo quốc gia = Cơ cấu hình vòng.

**Ghép trang dashboard tĩnh** · Thực hành · `viz.story`

- **A.** Chọn biểu đồ theo câu hỏi, đọc đơn vị, rồi kiểm ý nghĩa trên bảng trước khi khuyến nghị. Doanh thu theo tháng = Đường thời gian · So sánh doanh thu các mặt hàng = Thanh theo danh mục · Phân phối giá trị dòng = Histogram · Quan hệ số lượng với đơn giá = Scatterplot · Cơ cấu doanh thu theo quốc gia = Cơ cấu hình vòng · Thứ tự kể chuyện = Tổng quan → yếu tố chính → phân khúc → khuyến nghị · Tiêu đề và trục = Câu hỏi cụ thể, đơn vị ở trục và phạm vi mẫu · Khuyến nghị = Kiểm độ bền theo tháng và mặt hàng trước hành động.
- **B.** Chọn biểu đồ theo câu hỏi, đọc đơn vị, rồi kiểm ý nghĩa trên bảng trước khi khuyến nghị. Doanh thu theo tháng = Đường thời gian · So sánh doanh thu các mặt hàng = Thanh theo danh mục · Phân phối giá trị dòng = Histogram · Quan hệ số lượng với đơn giá = Scatterplot · Cơ cấu doanh thu theo quốc gia = Cơ cấu hình vòng · Thứ tự kể chuyện = Tổng quan → yếu tố chính → phân khúc → khuyến nghị · Tiêu đề và trục = Câu hỏi cụ thể, đơn vị ở trục và phạm vi mẫu · Khuyến nghị = Kiểm độ bền theo tháng và mặt hàng trước hành động.

</details>

## 06 · SQL

Revision 1 · 8 thử thách · 16 biến thể · 27 mục nguồn.
SHA-256 `6d66dec220e483e8a0984bb1c3363a7433695350895357dda4cf10f6ddfbff37`. [Arena](http://127.0.0.1:3000/topic/06?review=1) · [Bài và fixture](../../../src/data/lessons/topic-06.json).

<details><summary>Ánh xạ sáu phần giáo trình</summary>

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu 1 | Truy vấn dữ liệu nghiệp vụ từ database và xây bảng phân tích chính xác. | `sql.month`, `sql.top`, `sql.mom`, `sql.retention`, `sql.join`, `sql.debug` |
| Bản chất 1 | SELECT/FROM/WHERE; logic AND/OR/NOT | `sql.conditions` |
| Bản chất 2 | IN, BETWEEN, LIKE, NULL semantics | `sql.conditions` |
| Bản chất 3 | Aggregate và GROUP BY/HAVING | `sql.conditions`, `sql.month` |
| Bản chất 4 | CASE WHEN và conditional aggregation | `sql.conditions` |
| Bản chất 5 | JOIN và cardinality | `sql.join`, `sql.debug` |
| Bản chất 6 | Subquery và CTE | `sql.mom`, `sql.retention` |
| Bản chất 7 | Window functions và thứ tự xử lý SQL | `sql.tools`, `sql.mom`, `sql.retention` |
| Bản chất 8 | Date/string functions tùy hệ quản trị | `sql.tools` |
| Bản chất 9 | Query readability và kiểm tra duplicate sau join | `sql.debug`, `sql.join` |
| Lệnh và công cụ 1 | SELECT, DISTINCT, WHERE, ORDER BY, LIMIT/TOP | `sql.conditions`, `sql.top` |
| Lệnh và công cụ 2 | COUNT(), SUM(), AVG(), MIN(), MAX() | `sql.conditions`, `sql.month` |
| Lệnh và công cụ 3 | GROUP BY, HAVING | `sql.conditions` |
| Lệnh và công cụ 4 | CASE WHEN ... THEN ... ELSE ... END | `sql.conditions` |
| Lệnh và công cụ 5 | INNER/LEFT/RIGHT/FULL JOIN | `sql.join` |
| Lệnh và công cụ 6 | WITH ... AS (...) | `sql.retention` |
| Lệnh và công cụ 7 | ROW_NUMBER(), RANK(), DENSE_RANK(), LAG(), LEAD() | `sql.tools`, `sql.mom` |
| Lệnh và công cụ 8 | SUM() OVER(), AVG() OVER(), COUNT() OVER() | `sql.tools` |
| Lệnh và công cụ 9 | COALESCE(), NULLIF(), CAST(), CONVERT() | `sql.tools`, `sql.mom` |
| Thực hành tối thiểu 1 | Viết query tính doanh thu theo tháng, top khách hàng và tăng trưởng MoM. | `sql.month`, `sql.top`, `sql.mom` |
| Thực hành tối thiểu 2 | Giải bài retention bằng CTE + window function. | `sql.retention` |
| Thực hành tối thiểu 3 | Chứng minh một JOIN có/không làm tăng row count ngoài ý muốn. | `sql.join` |
| Lỗi thường gặp 1 | Dùng DISTINCT để che lỗi join. | `sql.debug` |
| Lỗi thường gặp 2 | Nhầm WHERE và HAVING. | `sql.conditions` |
| Lỗi thường gặp 3 | COUNT(column) bỏ NULL nhưng tưởng là số row. | `sql.debug` |
| Lỗi thường gặp 4 | Không xác định grain của bảng trước khi aggregate. | `sql.debug`, `sql.join` |
| Tiêu chí DONE 1 | Viết được query nhiều bảng có CTE/window; giải thích grain và row count; tự debug query sai logic. | `sql.month`, `sql.top`, `sql.mom`, `sql.retention`, `sql.join`, `sql.debug` |

</details>

<details><summary>Đáp án và lý do theo biến thể</summary>

**Đọc kết quả lọc và aggregate** · Bản chất · `sql.conditions`

- **A.** Dùng IS NULL để phát hiện NULL, WHERE trước GROUP BY và HAVING với điều kiện trên SUM. Giá trị thiếu = customer IS NULL · Nhóm tổng > 100 = HAVING SUM(amount) > 100 · Cộng chỉ đơn dương = SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END).
- **B.** Dùng IS NULL để phát hiện NULL, WHERE trước GROUP BY và HAVING với điều kiện trên SUM. Giá trị thiếu = customer IS NULL · Nhóm tổng > 100 = HAVING SUM(amount) > 100 · Cộng chỉ đơn dương = SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END).

**Chọn hàm theo dialect và grain** · Công cụ · `sql.tools`

- **A.** strftime dành cho ngày SQLite. ROW_NUMBER và RANK có mục đích khác. OVER giữ số dòng. Lấy tháng từ cột day dạng ISO = strftime('%Y-%m', day) · Cùng hạng rồi bỏ hạng kế tiếp = RANK() OVER (ORDER BY revenue DESC) · Tổng theo nhóm và giữ từng dòng = SUM(amount) OVER (PARTITION BY customer) · Mẫu số 0 thành NULL = NULLIF(previous, 0).
- **B.** strftime dành cho ngày SQLite. ROW_NUMBER và RANK có mục đích khác. OVER giữ số dòng. Lấy tháng từ cột day dạng ISO = strftime('%Y-%m', day) · Cùng hạng rồi bỏ hạng kế tiếp = RANK() OVER (ORDER BY revenue DESC) · Tổng theo nhóm và giữ từng dòng = SUM(amount) OVER (PARTITION BY customer) · Mẫu số 0 thành NULL = NULLIF(previous, 0).

**Tìm nguyên nhân số dòng tăng** · Bắt lỗi · `sql.debug`

- **A.** Đếm và xử lý grain phía dimension. Chỉ dùng DISTINCT nếu nghiệp vụ yêu cầu hàng phân biệt. Điều tra đầu tiên = GROUP BY khóa ở dimension, kiểm COUNT(*) > 1 · Đếm số bản ghi = COUNT(*) · Một dòng sau khi gom = Đúng theo khóa đã GROUP BY.
- **B.** Đếm và xử lý grain phía dimension. Chỉ dùng DISTINCT nếu nghiệp vụ yêu cầu hàng phân biệt. Điều tra đầu tiên = GROUP BY khóa ở dimension, kiểm COUNT(*) > 1 · Đếm số bản ghi = COUNT(*) · Một dòng sau khi gom = Đúng theo khóa đã GROUP BY.

**Tính doanh thu theo tháng** · Thực hành · `sql.month`

- **A.** Xác định grain đầu ra trước. Dùng bộ dữ liệu mẫu để kiểm thứ tự và trường hợp biên. Đầu ra theo thứ tự fixture `[[[1,40],[2,60],[3,30]],[[1,0],[2,30],[3,20]]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.
- **B.** Xác định grain đầu ra trước. Dùng bộ dữ liệu mẫu để kiểm thứ tự và trường hợp biên. Đầu ra theo thứ tự fixture `[[[1,10],[2,20],[4,44]],[[2,50],[3,50],[4,45]]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.

**Tìm hai khách doanh thu cao nhất** · Thực hành · `sql.top`

- **A.** Xác định grain đầu ra trước. Dùng bộ dữ liệu mẫu để kiểm thứ tự và trường hợp biên. Đầu ra theo thứ tự fixture `[[["c2",75],["c1",40]],[["c2",37],["c1",8]]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.
- **B.** Xác định grain đầu ra trước. Dùng bộ dữ liệu mẫu để kiểm thứ tự và trường hợp biên. Đầu ra theo thứ tự fixture `[[["c1",34],["c3",30]],[["c3",75],["c1",50]]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.

**Tính tăng trưởng MoM có tháng trống** · Thực hành · `sql.mom`

- **A.** Xác định grain đầu ra trước. Dùng bộ dữ liệu mẫu để kiểm thứ tự và trường hợp biên. Đầu ra theo thứ tự fixture `[[[1,40,null],[2,60,0.5],[3,30,-0.5]],[[1,0,null],[2,30,null],[3,20,-0.3333333333333333]]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.
- **B.** Xác định grain đầu ra trước. Dùng bộ dữ liệu mẫu để kiểm thứ tự và trường hợp biên. Đầu ra theo thứ tự fixture `[[[1,10,null],[2,20,1],[4,44,null]],[[2,50,null],[3,50,0],[4,45,-0.1]]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.

**Tính retention bằng CTE và window** · Thực hành · `sql.retention`

- **A.** Xác định grain đầu ra trước. Dùng bộ dữ liệu mẫu để kiểm thứ tự và trường hợp biên. Đầu ra theo thứ tự fixture `[[[1,2,1],[2,2,1]],[[1,2,2],[2,2,0]]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.
- **B.** Xác định grain đầu ra trước. Dùng bộ dữ liệu mẫu để kiểm thứ tự và trường hợp biên. Đầu ra theo thứ tự fixture `[[[1,2,0],[3,2,2]],[[2,2,1],[3,2,1]]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.

**Kiểm số dòng sau khi ghép** · Thực hành · `sql.join`

- **A.** Đếm đầu vào độc lập. Một đơn khớp hai dòng dimension sẽ tạo hai dòng kết quả. Đầu ra theo thứ tự fixture `[[[5,5]],[[5,6]]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.
- **B.** Đếm đầu vào độc lập. Một đơn khớp hai dòng dimension sẽ tạo hai dòng kết quả. Đầu ra theo thứ tự fixture `[[[5,5]],[[5,7]]]`. Mã tham chiếu nằm ở `exercise.solution` trong tệp bài.

</details>

## 07 · Thống kê mô tả

Revision 2 · 7 thử thách · 14 biến thể · 17 mục nguồn.
SHA-256 `76e533b3109ac5c662467d4c65bf42d6c20d2a2b830473e8b5f95a0bd5a3261d`. [Arena](http://127.0.0.1:3000/topic/07?review=1) · [Bài và fixture](../../../src/data/lessons/topic-07.json).

<details><summary>Ánh xạ sáu phần giáo trình</summary>

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu 1 | Tóm tắt đúng trung tâm, độ phân tán và hình dạng phân phối của dữ liệu. | `stats.center`, `stats.spread`, `stats.shape`, `stats.segments` |
| Bản chất 1 | Mean, median, mode | `stats.center` |
| Bản chất 2 | Variance, standard deviation, range, IQR | `stats.spread` |
| Bản chất 3 | Quartile/percentile | `stats.spread`, `stats.tooling` |
| Bản chất 4 | Skewness và kurtosis | `stats.shape` |
| Bản chất 5 | Robust statistics khi có outlier | `stats.outlier`, `stats.segments` |
| Bản chất 6 | Mối quan hệ giữa summary statistic và loại thang đo | `stats.pitfall`, `stats.tooling` |
| Bản chất 7 | Sample vs population statistic | `stats.spread`, `stats.tooling` |
| Lệnh và công cụ 1 | Series.mean(), median(), mode(), var(), std(), quantile(), skew(), kurtosis() | `stats.center`, `stats.spread`, `stats.shape`, `stats.tooling` |
| Lệnh và công cụ 2 | np.mean(), median(), std(), var(), quantile(), percentile() | `stats.center`, `stats.spread`, `stats.tooling` |
| Lệnh và công cụ 3 | df.describe(include="all") | `stats.tooling` |
| Thực hành tối thiểu 1 | So sánh mean/median trước và sau khi thêm outlier. | `stats.outlier` |
| Thực hành tối thiểu 2 | Tạo bảng summary theo segment và giải thích sự khác nhau. | `stats.segments` |
| Lỗi thường gặp 1 | Quy tắc 68-95-99.7 chỉ áp dụng gần Normal nhưng dùng cho mọi dữ liệu. | `stats.pitfall` |
| Lỗi thường gặp 2 | Dùng mean cho biến categorical/ordinal không phù hợp. | `stats.pitfall` |
| Lỗi thường gặp 3 | Kết luận chỉ từ một statistic mà bỏ distribution. | `stats.pitfall`, `stats.segments` |
| Tiêu chí DONE 1 | Biết chọn statistic phù hợp, giải thích ảnh hưởng outlier/skew và đọc đúng describe(). | `stats.tooling`, `stats.pitfall`, `stats.outlier`, `stats.segments`, `stats.shape` |

</details>

<details><summary>Đáp án và lý do theo biến thể</summary>

**Tìm ba cách đo trung tâm** · Bản chất · `stats.center`

- **A.** Mean 6, median 4, mode 3. Mean dùng độ lớn, median dùng vị trí và mode dùng tần số. Mean (phút) = 6 · Median (phút) = 4 · Mode (phút) = 3.
- **B.** Mean 8, median 6, mode 5. Mean dùng độ lớn, median dùng vị trí và mode dùng tần số. Mean (phút) = 8 · Median (phút) = 6 · Mode (phút) = 5.

**Đo độ phân tán** · Bản chất · `stats.spread`

- **A.** Q1 = 3,5 nằm giữa 3 và 5. Q3 = 8,5 nằm giữa 7 và 9. IQR là 5 và range là 10 phút. Cùng tổng bình phương 70, chia 5 cho phương sai mẫu 14 và chia 6 cho phương sai tổng thể khoảng 11,67. Độ lệch chuẩn mẫu khoảng 3,74 phút. Range (phút) = 10 · Q1 · phân vị 25% (phút) = 3.5 · Q3 · phân vị 75% (phút) = 8.5 · IQR (phút) = 5 · Phương sai mẫu · ddof=1 (phút²) = 14 · Phương sai tổng thể · ddof=0 (phút²) = 11.67 · Độ lệch chuẩn mẫu (phút) = 3.74.
- **B.** Q1 = 5 nằm giữa 4 và 8. Q3 = 11,5 nằm giữa 10 và 12. IQR là 6,5 và range là 16 phút. Cùng tổng bình phương 166, chia 5 cho phương sai mẫu 33,2 và chia 6 cho phương sai tổng thể khoảng 27,67. Độ lệch chuẩn mẫu khoảng 5,76 phút. Range (phút) = 16 · Q1 · phân vị 25% (phút) = 5 · Q3 · phân vị 75% (phút) = 11.5 · IQR (phút) = 6.5 · Phương sai mẫu · ddof=1 (phút²) = 33.2 · Phương sai tổng thể · ddof=0 (phút²) = 27.67 · Độ lệch chuẩn mẫu (phút) = 5.76.

**Đọc hình dạng và đuôi** · Bản chất · `stats.shape`

- **A.** Đuôi dài về phía giá trị lớn. Lượt 28 phút kéo mean lên khoảng 8,17 phút, trong khi median là 4,5 phút. Median mô tả thời gian điển hình khi cần hạn chế ảnh hưởng của đuôi. Kurtosis nhạy với các điểm xa trung tâm. Hướng lệch = Lệch phải · Thước đo đại diện và lý do = Median, vì thứ tự ít nhạy hơn với độ lớn của điểm ở đuôi · Kurtosis phản ánh mạnh = Giá trị ở đuôi xa.
- **B.** Đuôi dài về phía giá trị nhỏ. Lượt 2 phút kéo mean xuống 21,5 phút, trong khi median là 25 phút. Median mô tả thời gian điển hình khi cần hạn chế ảnh hưởng của đuôi. Kurtosis nhạy với các điểm xa trung tâm. Hướng lệch = Lệch trái · Thước đo đại diện và lý do = Median, vì thứ tự ít nhạy hơn với độ lớn của điểm ở đuôi · Kurtosis phản ánh mạnh = Giá trị ở đuôi xa.

**Lắp quy trình tóm tắt** · Công cụ · `stats.tooling`

- **A.** Chọn median, SD mẫu với ddof=1, quantile 0,75 và describe(include='all'). Dòng 50% cho median 14 phút. Dòng freq cho biết trong 6 lượt có 4 lượt từ kênh Ứng dụng. Trung tâm khi có lượt rất dài = Series.median() · Độ lệch chuẩn mẫu = np.std(x, ddof=1) · Phân vị 75% = np.quantile(x, 0.75, method='linear') · Tóm tắt cả số và nhãn = df.describe(include='all') · Median từ bảng (phút) = 14 · Số lượt của kênh xuất hiện nhiều nhất = 4.
- **B.** Chọn mode, phương sai tổng thể với ddof=0, percentile 25 và describe(include='all'). Dòng 50% cho median 22 phút. Dòng freq cho biết trong 6 lượt có 3 lượt từ kênh Điện thoại. Tìm nhãn kênh phổ biến nhất = Series.mode() · Phương sai tổng thể = np.var(x, ddof=0) · Phân vị 25% = np.percentile(x, 25, method='linear') · Tóm tắt cả số và nhãn = df.describe(include='all') · Median từ bảng (phút) = 22 · Số lượt của kênh xuất hiện nhiều nhất = 3.

**Sửa ba kết luận sai** · Bắt lỗi · `stats.pitfall`

- **A.** Kiểm giả định về phân bố, giữ ý nghĩa của thang đo và đối chiếu trung tâm với phân tán. Sửa giả định về phân bố = Kiểm tra hình dạng và dùng tỷ lệ thực tế hoặc phân vị · Sửa cách tóm tắt nhãn = Dùng tần số và mode của kênh · Sửa kết luận về hai ca = Kết hợp biểu đồ và thước đo phân tán.
- **B.** Kiểm giả định về phân bố, giữ ý nghĩa của thang đo và đối chiếu trung tâm với phân tán. Sửa giả định về phân bố = Kiểm tra hình dạng và dùng tỷ lệ thực tế hoặc phân vị · Sửa cách tóm tắt nhãn = Dùng tần số và đọc mức giữa theo thứ tự · Sửa kết luận về hai ca = Kết hợp biểu đồ và thước đo phân tán.

**So sánh trước và sau khi thêm ngoại lệ** · Thực hành · `stats.outlier`

- **A.** Mean từ 5 lên 10 phút. Median từ 4 lên 5 phút. Lượt 35 phút làm mean tăng 5 phút, còn median tăng 1 phút. Mean trước (phút) = 5 · Median trước (phút) = 4 · Mean sau (phút) = 10 · Median sau (phút) = 5 · Chỉ số thay đổi nhiều hơn = Mean.
- **B.** Mean từ 6 lên 13. Median từ 5 lên 6. Mean thay đổi nhiều hơn. Mean trước (phút) = 6 · Median trước (phút) = 5 · Mean sau (phút) = 13 · Median sau (phút) = 6 · Chỉ số thay đổi nhiều hơn = Mean.

**Lập bảng theo hai kênh** · Thực hành · `stats.segments`

- **A.** Hai kênh cùng median 7. Lượt dài ở Điện thoại kéo mean lên 15, so với 7 ở Ứng dụng. Ứng dụng · n = 4 · Ứng dụng · mean (phút) = 7 · Ứng dụng · median (phút) = 7 · Điện thoại · n = 4 · Điện thoại · mean (phút) = 15 · Điện thoại · median (phút) = 7 · Diễn giải hai kênh = Cùng median, một lượt Điện thoại dài kéo mean lên.
- **B.** Hai kênh cùng median 8. Lượt dài ở Điện thoại kéo mean lên 15, so với 8 ở Ứng dụng. Ứng dụng · n = 4 · Ứng dụng · mean (phút) = 8 · Ứng dụng · median (phút) = 8 · Điện thoại · n = 4 · Điện thoại · mean (phút) = 15 · Điện thoại · median (phút) = 8 · Diễn giải hai kênh = Cùng median, một lượt Điện thoại dài kéo mean lên.

</details>

## 08 · Xác suất

Revision 1 · 5 thử thách · 10 biến thể · 17 mục nguồn.
SHA-256 `f242c563afcda706c75219c14a7f78e0415d2b0e989cc6ecb87e292de561e3ba`. [Arena](http://127.0.0.1:3000/topic/08?review=1) · [Bài và fixture](../../../src/data/lessons/topic-08.json).

<details><summary>Ánh xạ sáu phần giáo trình</summary>

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu 1 | Hiểu ngôn ngữ xác suất làm nền cho thống kê, Bayes và ML. | `prob.events`, `prob.bayes`, `prob.sim` |
| Bản chất 1 | Sample space, event, complement, union, intersection | `prob.events` |
| Bản chất 2 | Conditional probability P(A&#124;B) | `prob.events`, `prob.bayes` |
| Bản chất 3 | Independence | `prob.events`, `prob.pitfall` |
| Bản chất 4 | Law of total probability | `prob.bayes` |
| Bản chất 5 | Bayes theorem | `prob.bayes` |
| Bản chất 6 | Random variable: discrete/continuous | `prob.distribution`, `prob.sim` |
| Bản chất 7 | Expected value, variance | `prob.sim` |
| Bản chất 8 | Probability mass/density/cumulative distribution | `prob.distribution` |
| Lệnh và công cụ 1 | Quy ước P(A), P(A&#124;B), P(A∩B), P(A∪B) | `prob.events`, `prob.bayes` |
| Lệnh và công cụ 2 | scipy.stats.*.pmf(), pdf(), cdf(), ppf() | `prob.distribution` |
| Thực hành tối thiểu 1 | Giải bài test bệnh bằng Bayes theorem. | `prob.bayes` |
| Thực hành tối thiểu 2 | Mô phỏng coin/dice để đối chiếu probability lý thuyết và empirical. | `prob.sim` |
| Lỗi thường gặp 1 | Nhầm P(A&#124;B) với P(B&#124;A). | `prob.pitfall`, `prob.bayes` |
| Lỗi thường gặp 2 | Nhầm density với probability tại một điểm cho biến liên tục. | `prob.pitfall` |
| Lỗi thường gặp 3 | Đánh đồng independence với mutually exclusive. | `prob.pitfall`, `prob.events` |
| Tiêu chí DONE 1 | Tính được conditional/Bayes cơ bản và giải thích được random variable, expectation, variance. | `prob.events`, `prob.bayes`, `prob.sim` |

</details>

<details><summary>Đáp án và lý do theo biến thể</summary>

**Lắp biến cố từ không gian mẫu** · Bản chất · `prob.events`

- **A.** P(A)=1/2. Đếm giao và dùng cộng trừ phần giao cho hợp. P(A ∩ B) = 0.3333333333333333 · P(A ∪ B) = 0.6666666666666666 · A, B có độc lập? = Không vì P(A∩B) khác P(A)P(B).
- **B.** P(A)=1/2. Đếm giao và dùng cộng trừ phần giao cho hợp. P(A ∩ B) = 0 · P(A ∪ B) = 1 · A, B có độc lập? = Không vì P(A∩B) khác P(A)P(B).

**Chọn PMF, PDF, CDF hoặc phân vị** · Công cụ · `prob.distribution`

- **A.** PMF cho giá trị rời rạc. PDF mô tả mật độ. PPF đọc ngưỡng từ xác suất tích lũy. Xác suất xúc xắc bằng 3 = pmf(3) · Xác suất nhỏ hơn hoặc bằng x = cdf(x) · Mốc phân vị 90% = ppf(0.9).
- **B.** PMF cho giá trị rời rạc. PDF mô tả mật độ. PPF đọc ngưỡng từ xác suất tích lũy. Xác suất xúc xắc bằng 3 = pmf(3) · Xác suất nhỏ hơn hoặc bằng x = cdf(x) · Mốc phân vị 90% = ppf(0.9).

**Sửa ba lỗi diễn giải xác suất** · Bắt lỗi · `prob.pitfall`

- **A.** Xác định mẫu số trước, dùng khoảng cho biến liên tục và kiểm tích để xét độc lập. P(Bệnh | dương) và P(dương | Bệnh) = Hai mẫu số khác nhau · Xác suất đúng một điểm liên tục = Bằng 0 cho phân phối liên tục · A, B loại trừ và có xác suất dương = Phụ thuộc vì giao bằng 0 còn tích dương.
- **B.** Xác định mẫu số trước, dùng khoảng cho biến liên tục và kiểm tích để xét độc lập. P(Bệnh | dương) và P(dương | Bệnh) = Hai mẫu số khác nhau · Xác suất đúng một điểm liên tục = Bằng 0 cho phân phối liên tục · A, B loại trừ và có xác suất dương = Phụ thuộc vì giao bằng 0 còn tích dương.

**Tính xác suất mắc bệnh sau test dương** · Thực hành · `prob.bayes`

- **A.** 90 / (90 + 495) ≈ 0,1538. Biến cố dùng làm mẫu số = Mọi người có kết quả dương tính · Số dương đúng và dương sai trên 10.000 = 90 và 495. P(Bệnh | dương), dạng thập phân = 0.15384615384615385.
- **B.** 160 / (160 + 392) ≈ 0,2899. Biến cố dùng làm mẫu số = Mọi người có kết quả dương tính · Số dương đúng và dương sai trên 10.000 = 160 và 392. P(Bệnh | dương), dạng thập phân = 0.2898550724637681.

**Đối chiếu đồng xu hoặc xúc xắc với lý thuyết** · Thực hành · `prob.sim`

- **A.** Chọn lần chạy dài, đọc tần suất thực nghiệm và tính mômen theo số mặt. Số lượt mô phỏng = 1.000 lượt · Giải thích độ lệch = Mẫu ngẫu nhiên vẫn có sai khác. Kỳ vọng của số mặt = 3.5 · Phương sai = 2.9166666666666665.
- **B.** Chọn lần chạy dài, đọc tần suất thực nghiệm và tính mômen theo số mặt. Số lượt mô phỏng = 1.000 lượt · Giải thích độ lệch = Mẫu ngẫu nhiên vẫn có sai khác. Kỳ vọng của số mặt = 1.5 · Phương sai = 0.25.

</details>

## 09 · Thống kê suy luận

Revision 1 · 5 thử thách · 10 biến thể · 21 mục nguồn.
SHA-256 `1b499aabcee3e1646f1f9b188f0d5fe83cf6ec0b567c01700abdd913e3450368`. [Arena](http://127.0.0.1:3000/topic/09?review=1) · [Bài và fixture](../../../src/data/lessons/topic-09.json).

<details><summary>Ánh xạ sáu phần giáo trình</summary>

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu 1 | Suy luận từ sample sang population và kiểm định giả thuyết đúng quy trình. | `inf.report`, `inf.compare`, `inf.tooling` |
| Bản chất 1 | Population, sample, parameter, statistic | `inf.sampling` |
| Bản chất 2 | Sampling distribution và standard error | `inf.sampling` |
| Bản chất 3 | Central Limit Theorem | `inf.sampling` |
| Bản chất 4 | Confidence interval | `inf.report` |
| Bản chất 5 | H0/H1, significance level, test statistic, p-value | `inf.report`, `inf.pitfall` |
| Bản chất 6 | Type I/II error, statistical power, effect size | `inf.sampling`, `inf.pitfall`, `inf.report` |
| Bản chất 7 | Assumption của parametric tests | `inf.tooling`, `inf.compare` |
| Bản chất 8 | Parametric vs non-parametric tests | `inf.compare` |
| Lệnh và công cụ 1 | scipy.stats.sem(), t.interval() | `inf.sampling`, `inf.report` |
| Lệnh và công cụ 2 | ttest_1samp(), ttest_ind(), ttest_rel() | `inf.tooling`, `inf.report` |
| Lệnh và công cụ 3 | chi2_contingency(), f_oneway() | `inf.tooling` |
| Lệnh và công cụ 4 | mannwhitneyu(), wilcoxon(), kruskal() | `inf.tooling`, `inf.compare` |
| Lệnh và công cụ 5 | shapiro(), levene() | `inf.tooling`, `inf.pitfall` |
| Thực hành tối thiểu 1 | Thực hiện một hypothesis test end-to-end và viết kết luận không lạm dụng p-value. | `inf.report` |
| Thực hành tối thiểu 2 | So sánh parametric/non-parametric trên dữ liệu lệch. | `inf.compare` |
| Lỗi thường gặp 1 | p-value không phải xác suất H0 đúng. | `inf.pitfall` |
| Lỗi thường gặp 2 | p<0.05 không đồng nghĩa effect quan trọng. | `inf.pitfall`, `inf.report` |
| Lỗi thường gặp 3 | Test nhiều giả thuyết nhưng không điều chỉnh false positives. | `inf.pitfall` |
| Lỗi thường gặp 4 | Máy móc dùng normality test mà không xem sample size/plot. | `inf.pitfall`, `inf.compare` |
| Tiêu chí DONE 1 | Tự chọn được test phù hợp, kiểm tra assumption, báo p-value + CI + effect size và kết luận đúng ngữ cảnh. | `inf.report`, `inf.compare`, `inf.tooling` |

</details>

<details><summary>Đáp án và lý do theo biến thể</summary>

**Phân biệt mẫu, tổng thể và sai số chuẩn** · Bản chất · `inf.sampling`

- **A.** Mean mẫu là statistic. Tăng n gấp bốn giảm SE còn một nửa nếu độ phân tán giữ ổn định. SE khi n = 16 = 2 · CLT nói về điều gì = Phân phối của trung bình mẫu khi n đủ lớn · Hạ alpha khi thiết kế giữ nguyên = Giảm type I, có thể tăng type II.
- **B.** Mean mẫu là statistic. Tăng n gấp bốn giảm SE còn một nửa nếu độ phân tán giữ ổn định. SE khi n = 16 = 3 · CLT nói về điều gì = Phân phối của trung bình mẫu khi n đủ lớn · Hạ alpha khi thiết kế giữ nguyên = Giảm type I, có thể tăng type II.

**Chọn phép kiểm theo thiết kế** · Công cụ · `inf.tooling`

- **A.** Chọn test theo nhóm, loại biến và giả định. Trước/sau trên cùng người = ttest_rel() hoặc wilcoxon() · Một mean so với mốc = ttest_1samp() · So mean của ba nhóm độc lập = f_oneway() nếu giả định phù hợp · Độc lập giữa hai biến phân loại = chi2_contingency() · Kiểm phương sai giữa các nhóm = levene() · So nhiều nhóm độc lập bằng hạng = kruskal().
- **B.** Chọn test theo nhóm, loại biến và giả định. Trước/sau trên cùng người = ttest_rel() hoặc wilcoxon() · Một mean so với mốc = ttest_1samp() · So mean của ba nhóm độc lập = f_oneway() nếu giả định phù hợp · Độc lập giữa hai biến phân loại = chi2_contingency() · Kiểm phương sai giữa các nhóm = levene() · So nhiều nhóm độc lập bằng hạng = kruskal().

**Sửa bốn diễn giải sai khi kiểm định** · Bắt lỗi · `inf.pitfall`

- **A.** Nêu p-value theo H0, đọc effect size, điều chỉnh nhiều test và kiểm phân phối lẫn thiết kế. p = 0,04 nghĩa là gì = Nếu H0 và giả định đúng, xác suất kết quả cực đoan ít nhất như quan sát là khoảng 4% · p nhỏ và hiệu ứng dưới mức hữu ích = Báo cả CI và effect size · Thử nhiều giả thuyết = Xác định họ kiểm định và kiểm soát sai số phù hợp · Shapiro không bác bỏ = Đối chiếu plot, cỡ mẫu và thiết kế.
- **B.** Nêu p-value theo H0, đọc effect size, điều chỉnh nhiều test và kiểm phân phối lẫn thiết kế. p = 0,04 nghĩa là gì = Nếu H0 và giả định đúng, xác suất kết quả cực đoan ít nhất như quan sát là khoảng 4% · p nhỏ và hiệu ứng dưới mức hữu ích = Báo cả CI và effect size · Thử nhiều giả thuyết = Xác định họ kiểm định và kiểm soát sai số phù hợp · Shapiro không bác bỏ = Đối chiếu plot, cỡ mẫu và thiết kế.

**Lập báo cáo kiểm định end-to-end** · Thực hành · `inf.report`

- **A.** Báo chênh mean B − A, CI 95% đi qua 0 và effect size. Chưa đủ bằng chứng chênh mean ở mức 5%. Phép kiểm định = Welch t-test · Kết luận ở alpha = 0,05 = Chưa đủ bằng chứng chênh mean. p-value = 0.189101 · Cận dưới CI 95% = -1.3405 · Cận trên CI 95% = 5.7405 · Cohen d = 0.909588.
- **B.** Báo chênh mean B − A, CI 95% đi qua 0 và effect size. Chưa đủ bằng chứng chênh mean ở mức 5%. Phép kiểm định = Welch t-test · Kết luận ở alpha = 0,05 = Chưa đủ bằng chứng chênh mean. p-value = 0.22994 · Cận dưới CI 95% = -2.1696 · Cận trên CI 95% = 7.7696 · Cohen d = 0.822108.

**So phép kiểm thường và phép kiểm hạng** · Thực hành · `inf.compare`

- **A.** Welch kiểm mean. Mann–Whitney dùng thứ hạng. Hai p-value khác nhau vì câu hỏi và độ nhạy khác. Phép kiểm định = Mann–Whitney U · Điều phép kiểm hạng cung cấp = Bằng chứng theo hạng, diễn giải cùng shape. Thống kê U của nhóm B = 20 · p hai phía từ hoán vị = 0.14286.
- **B.** Welch kiểm mean. Mann–Whitney dùng thứ hạng. Hai p-value khác nhau vì câu hỏi và độ nhạy khác. Phép kiểm định = Mann–Whitney U · Điều phép kiểm hạng cung cấp = Bằng chứng theo hạng, diễn giải cùng shape. Thống kê U của nhóm B = 19.5 · p hai phía từ hoán vị = 0.18254.

</details>

## 10 · Correlation

Revision 1 · 4 thử thách · 8 biến thể · 15 mục nguồn.
SHA-256 `fcf8ab4f68947da5e5bc52cbea3a489cbc28ef9fca20eb6a88156e874a0f1ec7`. [Arena](http://127.0.0.1:3000/topic/10?review=1) · [Bài và fixture](../../../src/data/lessons/topic-10.json).

<details><summary>Ánh xạ sáu phần giáo trình</summary>

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu 1 | Đo quan hệ giữa biến mà không nhầm tương quan với nhân quả. | `corr.shape`, `corr.tools`, `corr.pitfall`, `corr.make` |
| Bản chất 1 | Pearson: tuyến tính, numeric, nhạy outlier | `corr.shape`, `corr.make` |
| Bản chất 2 | Spearman/Kendall: rank, monotonic | `corr.tools`, `corr.make` |
| Bản chất 3 | Correlation matrix | `corr.tools` |
| Bản chất 4 | Confounding, reverse causality, spurious correlation | `corr.pitfall` |
| Bản chất 5 | Non-linear relationship có thể correlation thấp | `corr.shape`, `corr.make` |
| Bản chất 6 | Correlation với multicollinearity không hoàn toàn giống nhau | `corr.tools` |
| Lệnh và công cụ 1 | stats.pearsonr(), spearmanr(), kendalltau() | `corr.tools` |
| Lệnh và công cụ 2 | df.corr(method="pearson"/"spearman") | `corr.tools` |
| Lệnh và công cụ 3 | sns.heatmap() | `corr.tools` |
| Thực hành tối thiểu 1 | Tạo 4 dạng quan hệ: tuyến tính, đơn điệu phi tuyến, parabolic, không quan hệ và so sánh Pearson/Spearman. | `corr.make` |
| Lỗi thường gặp 1 | Dùng ngưỡng &#124;r&#124;>0.7 như luật universal. | `corr.pitfall` |
| Lỗi thường gặp 2 | Correlation cao -> causal. | `corr.pitfall` |
| Lỗi thường gặp 3 | Không nhìn scatterplot trước khi tin coefficient. | `corr.shape`, `corr.pitfall` |
| Tiêu chí DONE 1 | Biết chọn Pearson/Spearman/Kendall, luôn xem plot, và diễn đạt “association” thay vì causal nếu chưa có thiết kế nhân quả. | `corr.shape`, `corr.tools`, `corr.pitfall`, `corr.make` |

</details>

<details><summary>Đáp án và lý do theo biến thể</summary>

**Đọc hệ số cùng hình dạng** · Bản chất · `corr.shape`

- **A.** Chọn parabolic đối xứng và đọc hình. r gần 0 không loại trừ quan hệ phi tuyến. Chọn hình đối xứng có r gần 0 = Parabolic đối xứng.
- **B.** Chọn parabolic đối xứng và đọc hình. r gần 0 không loại trừ quan hệ phi tuyến. Chọn hình đối xứng có r gần 0 = Parabolic đối xứng.

**Chọn hệ số và biểu diễn ma trận** · Công cụ · `corr.tools`

- **A.** Đo cặp số với pearsonr. Khi cần hạng dùng spearmanr/kendalltau. Dùng ma trận với thang màu nhất quán. Quan hệ đơn điệu có ngoại lệ = spearmanr() hoặc kendalltau() · Ma trận tương quan theo thứ hạng = df.corr(method="spearman") rồi sns.heatmap() · Nghi ngờ multicollinearity = Kiểm thêm phối hợp nhiều biến hoặc VIF.
- **B.** Đo cặp số với pearsonr. Khi cần hạng dùng spearmanr/kendalltau. Dùng ma trận với thang màu nhất quán. Quan hệ đơn điệu có ngoại lệ = spearmanr() hoặc kendalltau() · Ma trận tương quan theo thứ hạng = df.corr(method="spearman") rồi sns.heatmap() · Nghi ngờ multicollinearity = Kiểm thêm phối hợp nhiều biến hoặc VIF.

**Sửa diễn giải nhân quả** · Bắt lỗi · `corr.pitfall`

- **A.** Nêu liên hệ và các giả thuyết cạnh tranh. Kiểm thời gian, biến nhiễu và thiết kế trước khi suy nhân quả. Cách báo cáo hệ số cao = Báo association và nêu biến nhiễu khả dĩ · Ngưỡng tuyệt đối r > 0,7 = Báo ngữ cảnh, hình dạng và độ bất định · Khả năng đảo chiều tác động = Xem thứ tự thời gian và giả thuyết Y → X.
- **B.** Nêu liên hệ và các giả thuyết cạnh tranh. Kiểm thời gian, biến nhiễu và thiết kế trước khi suy nhân quả. Cách báo cáo hệ số cao = Báo association và nêu biến nhiễu khả dĩ · Ngưỡng tuyệt đối r > 0,7 = Báo ngữ cảnh, hình dạng và độ bất định · Khả năng đảo chiều tác động = Xem thứ tự thời gian và giả thuyết Y → X.

**Tạo và so bốn dạng quan hệ** · Thực hành · `corr.make`

- **A.** Tuyến tính gần 1; đơn điệu phi tuyến có Spearman 1; parabolic có Pearson 0 dù thấy quan hệ; kiểm plot của dạng không xu thế. Dữ liệu cho tuyến tính = Tuyến tính · Dữ liệu cho đơn điệu phi tuyến = Đơn điệu phi tuyến · Dữ liệu cho parabolic đối xứng = Parabolic đối xứng · Dữ liệu cho không có xu thế tuyến tính = Không có xu thế tuyến tính. Pearson của parabolic đối xứng = 0 · Spearman của đơn điệu phi tuyến = 1.
- **B.** Tuyến tính gần 1; đơn điệu phi tuyến có Spearman 1; parabolic có Pearson 0 dù thấy quan hệ; kiểm plot của dạng không xu thế. Dữ liệu cho tuyến tính = Tuyến tính · Dữ liệu cho đơn điệu phi tuyến = Đơn điệu phi tuyến · Dữ liệu cho parabolic đối xứng = Parabolic đối xứng · Dữ liệu cho không có xu thế tuyến tính = Không có xu thế tuyến tính. Pearson của parabolic đối xứng = 0 · Spearman của đơn điệu phi tuyến = 1.

</details>

## 11 · A/B Testing

Revision 1 · 5 thử thách · 10 biến thể · 17 mục nguồn.
SHA-256 `34ac95b344d7ae60470a44b973a9e1d8544b9275da4c24712f45fce387be9cab`. [Arena](http://127.0.0.1:3000/topic/11?review=1) · [Bài và fixture](../../../src/data/lessons/topic-11.json).

<details><summary>Ánh xạ sáu phần giáo trình</summary>

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu 1 | Thiết kế và phân tích thí nghiệm sản phẩm/marketing có control và treatment. | `ab.design`, `ab.report`, `ab.memo` |
| Bản chất 1 | Control/treatment, randomization, experimental unit | `ab.design`, `ab.memo` |
| Bản chất 2 | Primary metric, guardrail metric | `ab.design`, `ab.memo` |
| Bản chất 3 | Null/alternative hypothesis | `ab.design`, `ab.memo` |
| Bản chất 4 | Conversion/proportion tests | `ab.tooling`, `ab.report` |
| Bản chất 5 | Sample size, power, minimum detectable effect | `ab.tooling`, `ab.memo` |
| Bản chất 6 | Statistical vs practical significance | `ab.report` |
| Bản chất 7 | Peeking, novelty effect, multiple testing | `ab.pitfall`, `ab.memo` |
| Lệnh và công cụ 1 | statsmodels.stats.proportion.proportions_ztest | `ab.tooling`, `ab.report` |
| Lệnh và công cụ 2 | scipy.stats.ttest_ind() cho continuous metric khi phù hợp | `ab.tooling` |
| Lệnh và công cụ 3 | statsmodels.stats.power (khái niệm và công cụ liên quan) | `ab.tooling`, `ab.memo` |
| Thực hành tối thiểu 1 | Phân tích A/B conversion với CI và lift. | `ab.report` |
| Thực hành tối thiểu 2 | Thiết kế experiment memo: hypothesis, unit, metric, MDE, duration, stopping rule. | `ab.memo` |
| Lỗi thường gặp 1 | Dừng test khi p<0.05 giữa chừng mà không có sequential design. | `ab.pitfall`, `ab.memo` |
| Lỗi thường gặp 2 | Đổi metric chính sau khi xem kết quả. | `ab.pitfall` |
| Lỗi thường gặp 3 | Randomize theo user nhưng phân tích theo event độc lập. | `ab.pitfall`, `ab.design` |
| Tiêu chí DONE 1 | Viết được experiment plan và report gồm effect, CI, p-value, business impact và caveat. | `ab.design`, `ab.report`, `ab.memo` |

</details>

<details><summary>Đáp án và lý do theo biến thể</summary>

**Chọn đơn vị và metric trước khi chạy** · Bản chất · `ab.design`

- **A.** Randomize user ổn định. Tính conversion trên user được gán, theo dõi tỷ lệ hoàn tiền. Giả thuyết = H0: conversion theo user bằng nhau giữa hai nhánh · Đơn vị ngẫu nhiên hóa và phân tích = User ổn định trong một nhánh · Metric chính = User có đơn / user được gán nhánh · Guardrail = Tỷ lệ hoàn tiền theo nhóm.
- **B.** Randomize user ổn định. Tính conversion trên user được gán, theo dõi tỷ lệ hoàn tiền. Giả thuyết = H0: conversion theo user bằng nhau giữa hai nhánh · Đơn vị ngẫu nhiên hóa và phân tích = User ổn định trong một nhánh · Metric chính = User có đơn / user được gán nhánh · Guardrail = Tỷ lệ hoàn tiền theo nhóm.

**Chọn test conversion và tính power** · Công cụ · `ab.tooling`

- **A.** Dùng z-test hai tỷ lệ và báo CI. Với metric liên tục dùng test theo thiết kế. Tính power từ alpha, baseline, MDE, sample size. Tỷ lệ user chuyển đổi = proportions_ztest() · Mean giá trị đơn theo nhóm độc lập = ttest_ind() khi giả định phù hợp · MDE nhỏ hơn với alpha, power giữ nguyên = Cần cỡ mẫu lớn hơn.
- **B.** Dùng z-test hai tỷ lệ và báo CI. Với metric liên tục dùng test theo thiết kế. Tính power từ alpha, baseline, MDE, sample size. Tỷ lệ user chuyển đổi = proportions_ztest() · Mean giá trị đơn theo nhóm độc lập = ttest_ind() khi giả định phù hợp · MDE nhỏ hơn với alpha, power giữ nguyên = Cần cỡ mẫu lớn hơn.

**Ngăn peeking và đổi metric sau kết quả** · Bắt lỗi · `ab.pitfall`

- **A.** Giữ mốc dừng đã định, không đổi outcome, đánh giá novelty và phụ thuộc ở cấp user. Mốc xem kết quả = Kết thúc định trước · Metric sau khi xem dữ liệu = Giữ primary đã định, phân tích thêm là khám phá · User thực hiện nhiều event = Tổng hợp theo user · Hiệu ứng tập trung ngày đầu = Kiểm chu kỳ đủ dài và báo novelty.
- **B.** Giữ mốc dừng đã định, không đổi outcome, đánh giá novelty và phụ thuộc ở cấp user. Mốc xem kết quả = Kết thúc định trước · Metric sau khi xem dữ liệu = Giữ primary đã định, phân tích thêm là khám phá · User thực hiện nhiều event = Tổng hợp theo user · Hiệu ứng tập trung ngày đầu = Kiểm chu kỳ đủ dài và báo novelty.

**Phân tích conversion, lift và CI** · Thực hành · `ab.report`

- **A.** Chênh ước lượng dương, CI còn rộng và điểm ước lượng thấp hơn MDE đề ra. Kiểm thêm guardrail trước khi rollout. Mốc xem kết quả = Kết thúc định trước · Quyết định triển khai = Đối chiếu MDE, guardrail và caveat trước khi mở rộng. Chênh (điểm %) = 1.6 · Lift tương đối (%) = 26.6667 · p-value hai phía = 0.04445 · Cận dưới CI (điểm %) = 0.0374 · Cận trên CI (điểm %) = 3.171.
- **B.** Chênh ước lượng dương, CI còn rộng và điểm ước lượng thấp hơn MDE đề ra. Kiểm thêm guardrail trước khi rollout. Mốc xem kết quả = Kết thúc định trước · Quyết định triển khai = Đối chiếu MDE, guardrail và caveat trước khi mở rộng. Chênh (điểm %) = 1.5 · Lift tương đối (%) = 21.4286 · p-value hai phía = 0.0298 · Cận dưới CI (điểm %) = 0.146 · Cận trên CI (điểm %) = 2.8581.

**Viết experiment memo trước khi chạy** · Thực hành · `ab.memo`

- **A.** Ghi rõ thiết kế và mốc dừng. Dùng conversion theo user và refund rate làm guardrail. Giả thuyết = H0: conversion theo user bằng nhau giữa hai nhánh · Đơn vị ngẫu nhiên hóa và phân tích = User ổn định trong một nhánh · Metric chính = User có đơn / user được gán nhánh · Guardrail = Tỷ lệ hoàn tiền theo nhóm · Mức hiệu ứng tối thiểu = 2 điểm % · Thời lượng đã định trước = 14 ngày theo lịch thiết kế · Quy tắc dừng = Phân tích ở mốc đã định và kiểm guardrail.
- **B.** Ghi rõ thiết kế và mốc dừng. Dùng conversion theo user và refund rate làm guardrail. Giả thuyết = H0: conversion theo user bằng nhau giữa hai nhánh · Đơn vị ngẫu nhiên hóa và phân tích = User ổn định trong một nhánh · Metric chính = User có đơn / user được gán nhánh · Guardrail = Tỷ lệ hoàn tiền theo nhóm · Mức hiệu ứng tối thiểu = 2,5 điểm % · Thời lượng đã định trước = 21 ngày theo lịch thiết kế · Quy tắc dừng = Phân tích ở mốc đã định và kiểm guardrail.

</details>

## 20 · Data Leakage

Revision 1 · 5 thử thách · 10 biến thể · 17 mục nguồn.
SHA-256 `ab80472eeef18def3fa63de49522246a8f76eb5f6fe9810d4d4af80cfa06728d`. [Arena](http://127.0.0.1:3000/topic/20?review=1) · [Bài và fixture](../../../src/data/lessons/topic-20.json).

<details><summary>Ánh xạ sáu phần giáo trình</summary>

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu 1 | Nhận diện và ngăn mọi thông tin không hợp lệ từ validation/test/future lọt vào training. | `leak.features`, `leak.repair`, `leak.audit` |
| Bản chất 1 | Target leakage | `leak.features` |
| Bản chất 2 | Train-test contamination | `leak.tooling`, `leak.repair` |
| Bản chất 3 | Temporal leakage | `leak.features`, `leak.repair` |
| Bản chất 4 | Entity leakage | `leak.repair` |
| Bản chất 5 | Feature availability at inference time | `leak.features`, `leak.audit` |
| Bản chất 6 | Leakage qua scaling/imputation/selection/target encoding/SMOTE | `leak.tooling`, `leak.smote` |
| Bản chất 7 | Leakage qua cross-validation sai cấu trúc | `leak.repair`, `leak.smote` |
| Lệnh và công cụ 1 | Pipeline(), ColumnTransformer() | `leak.tooling` |
| Lệnh và công cụ 2 | Fit preprocessing trên X_train/fold; chỉ transform validation/test | `leak.tooling`, `leak.smote` |
| Thực hành tối thiểu 1 | Tạo một ví dụ leakage làm CV cao bất thường rồi sửa bằng pipeline/split đúng. | `leak.repair` |
| Thực hành tối thiểu 2 | Audit từng feature: thời điểm tạo và availability khi dự đoán. | `leak.audit` |
| Lỗi thường gặp 1 | Scale/impute/select trên toàn data trước split. | `leak.tooling`, `leak.smote` |
| Lỗi thường gặp 2 | SMOTE trước CV. | `leak.smote` |
| Lỗi thường gặp 3 | Feature chứa outcome tương lai. | `leak.features`, `leak.audit` |
| Lỗi thường gặp 4 | Customer cùng xuất hiện cả train và test. | `leak.repair` |
| Tiêu chí DONE 1 | Có checklist leakage và giải thích được vì sao từng bước preprocessing phải được fit trong training fold. | `leak.audit`, `leak.repair`, `leak.tooling` |

</details>

<details><summary>Đáp án và lý do theo biến thể</summary>

**Ngăn cột mục tiêu và feature tương lai** · Bản chất · `leak.features`

- **A.** Nối nguồn qua bước chọn feature có sẵn rồi mới chia dữ liệu. Cột outcome và trạng thái xuất hiện sau dự đoán bị loại. Cạnh tham chiếu `source:data → safe:data`, `safe:data → split:data`, `split:train → train:data`, `split:held → predict:data`, `train:model → predict:model`, `predict:predictions → evaluate:predictions`. Vai trò của cột outcome = Nhãn mục tiêu, giữ ở đường chấm · Lý do loại trạng thái sau dự đoán = Thông tin chưa tồn tại lúc dự đoán.
- **B.** Nối nguồn qua bước chọn feature có sẵn rồi mới chia dữ liệu. Cột outcome và trạng thái xuất hiện sau dự đoán bị loại. Cạnh tham chiếu `source:data → safe:data`, `safe:data → split:data`, `split:train → train:data`, `split:held → predict:data`, `train:model → predict:model`, `predict:predictions → evaluate:predictions`. Vai trò của cột outcome = Nhãn mục tiêu, giữ ở đường chấm · Lý do loại trạng thái sau dự đoán = Thông tin chưa tồn tại lúc dự đoán.

**Nối đúng fit và transform** · Công cụ · `leak.tooling`

- **A.** Nối train đến cổng fit. Giữ hai cổng transform dùng cùng tham số đã học từ train. Cạnh tham chiếu `source:data → safe:data`, `safe:data → split:data`, `split:train → fit:data`, `split:train → train-transform:data`, `split:held → held-transform:data`, `fit:state → train-transform:state`, `fit:state → held-transform:state`, `train-transform:data → train:data`, `held-transform:data → predict:data`, `train:model → predict:model`, `predict:predictions → evaluate:predictions`. Ghép các bước tiền xử lý và mô hình = Pipeline() · Xử lý cột số và cột nhãn riêng = ColumnTransformer() · Thao tác trên validation/test = transform() với tham số đã fit.
- **B.** Nối train đến cổng fit. Giữ hai cổng transform dùng cùng tham số đã học từ train. Cạnh tham chiếu `source:data → safe:data`, `safe:data → split:data`, `split:train → fit:data`, `split:train → train-transform:data`, `split:held → held-transform:data`, `fit:state → train-transform:state`, `fit:state → held-transform:state`, `train-transform:data → train:data`, `held-transform:data → predict:data`, `train:model → predict:model`, `predict:predictions → evaluate:predictions`. Ghép các bước tiền xử lý và mô hình = Pipeline() · Xử lý cột số và cột nhãn riêng = ColumnTransformer() · Thao tác trên validation/test = transform() với tham số đã fit.

**Sửa leakage do tiền xử lý và SMOTE** · Bắt lỗi · `leak.smote`

- **A.** Chuyển SMOTE sang nhánh train sau split. Rà fit cho scaler, imputer, selection và encoder trong từng fold. Cạnh tham chiếu `source:data → safe:data`, `safe:data → split:data`, `split:train → smote:data`, `smote:data → train:data`, `split:held → predict:data`, `train:model → predict:model`, `predict:predictions → evaluate:predictions`. Tại sao SMOTE trước CV gây leakage = Mẫu tổng hợp có thể dùng láng giềng từ phần giữ riêng · Phạm vi học của scaler, imputer và selector = Chỉ phần train mỗi fold · Phạm vi học của target encoding = Train của fold, kiểm cả nhãn dùng để học mã hóa.
- **B.** Chuyển SMOTE sang nhánh train sau split. Rà fit cho scaler, imputer, selection và encoder trong từng fold. Cạnh tham chiếu `source:data → safe:data`, `safe:data → split:data`, `split:train → smote:data`, `smote:data → train:data`, `split:held → predict:data`, `train:model → predict:model`, `predict:predictions → evaluate:predictions`. Tại sao SMOTE trước CV gây leakage = Mẫu tổng hợp có thể dùng láng giềng từ phần giữ riêng · Phạm vi học của scaler, imputer và selector = Chỉ phần train mỗi fold · Phạm vi học của target encoding = Train của fold, kiểm cả nhãn dùng để học mã hóa.

**Tạo và sửa ví dụ CV bị rò rỉ** · Thực hành · `leak.repair`

- **A.** Thay bộ chia hiện tại bằng bộ chia theo thực thể/thời gian, nối lại fit, transform và đánh giá. Điểm 100% khi dùng outcome không đo khả năng dự đoán. Cạnh tham chiếu `source:data → safe:data`, `safe:data → split:data`, `split:train → fit:data`, `split:train → train-transform:data`, `split:held → held-transform:data`, `fit:state → train-transform:state`, `fit:state → held-transform:state`, `train-transform:data → train:data`, `held-transform:data → predict:data`, `train:model → predict:model`, `predict:predictions → evaluate:predictions`. Độ chính xác mốc giữ riêng (%) = 50 · Cách tránh học lại cùng một khách = Để mỗi mã khách nằm một phía trong từng fold · Cách tránh nhìn tương lai = Chia train trước, phần giữ riêng sau theo thời gian.
- **B.** Thay bộ chia hiện tại bằng bộ chia theo thực thể/thời gian, nối lại fit, transform và đánh giá. Điểm 100% khi dùng outcome không đo khả năng dự đoán. Cạnh tham chiếu `source:data → safe:data`, `safe:data → split:data`, `split:train → fit:data`, `split:train → train-transform:data`, `split:held → held-transform:data`, `fit:state → train-transform:state`, `fit:state → held-transform:state`, `train-transform:data → train:data`, `held-transform:data → predict:data`, `train:model → predict:model`, `predict:predictions → evaluate:predictions`. Độ chính xác mốc giữ riêng (%) = 50 · Cách tránh học lại cùng một khách = Để mỗi mã khách nằm một phía trong từng fold · Cách tránh nhìn tương lai = Chia train trước, phần giữ riêng sau theo thời gian.

**Lập checklist feature và fold** · Thực hành · `leak.audit`

- **A.** Giữ dữ liệu lịch sử và dữ liệu hiện tại. Loại trường xuất hiện sau dự đoán khỏi feature, giữ outcome là nhãn. Kiểm thời điểm, mã khách và phạm vi fit. Dữ liệu lịch sử = Dùng được · Giá trị giao dịch tại thời điểm 0 = Dùng được · Trạng thái sau khi xử lý = Chỉ có sau dự đoán · Kết quả thực tế = Nhãn mục tiêu · Checklist trước khi chấm = Kiểm thời gian, thực thể, feature và phạm vi fit trong mỗi fold.
- **B.** Giữ dữ liệu lịch sử và dữ liệu hiện tại. Loại trường xuất hiện sau dự đoán khỏi feature, giữ outcome là nhãn. Kiểm thời điểm, mã khách và phạm vi fit. Dữ liệu lịch sử = Dùng được · Giá trị giao dịch tại thời điểm 0 = Dùng được · Trạng thái sau khi xử lý = Chỉ có sau dự đoán · Kết quả thực tế = Nhãn mục tiêu · Checklist trước khi chấm = Kiểm thời gian, thực thể, feature và phạm vi fit trong mỗi fold.

</details>

## 51 · Threshold Tuning

Revision 1 · 4 thử thách · 8 biến thể · 15 mục nguồn.
SHA-256 `604f8894a249728ee67474ea36146683d5be9dd77c3931904e504bb28e57d1a7`. [Arena](http://127.0.0.1:3000/topic/51?review=1) · [Bài và fixture](../../../src/data/lessons/topic-51.json).

<details><summary>Ánh xạ sáu phần giáo trình</summary>

| Phần | Mục nguồn | ID thử thách |
|---|---|---|
| Mục tiêu 1 | Chọn ngưỡng classification theo trade-off business thay vì mặc định 0.5. | `threshold.boundary`, `threshold.cost` |
| Bản chất 1 | Decision threshold | `threshold.boundary` |
| Bản chất 2 | Precision-recall trade-off | `threshold.boundary`, `threshold.curves` |
| Bản chất 3 | Sensitivity/specificity | `threshold.boundary` |
| Bản chất 4 | Cost matrix | `threshold.cost` |
| Bản chất 5 | Expected utility/cost | `threshold.cost` |
| Bản chất 6 | Threshold theo capacity/quota | `threshold.cost`, `threshold.pitfall` |
| Bản chất 7 | Threshold stability theo segment/time | `threshold.pitfall`, `threshold.cost` |
| Lệnh và công cụ 1 | predict_proba() | `threshold.curves` |
| Lệnh và công cụ 2 | precision_recall_curve(), roc_curve() | `threshold.curves` |
| Lệnh và công cụ 3 | y_pred=(y_prob>=t).astype(int) | `threshold.curves`, `threshold.boundary` |
| Thực hành tối thiểu 1 | Chọn threshold cho fraud với cost FN > FP và lập bảng cost theo t. | `threshold.cost` |
| Lỗi thường gặp 1 | Tune threshold trên test. | `threshold.pitfall` |
| Lỗi thường gặp 2 | Chọn threshold chỉ tối đa F1 khi business cost khác. | `threshold.pitfall`, `threshold.cost` |
| Tiêu chí DONE 1 | Có threshold selection rule dựa validation + business constraint và báo metrics tại threshold đó. | `threshold.cost`, `threshold.boundary`, `threshold.pitfall` |

</details>

<details><summary>Đáp án và lý do theo biến thể</summary>

**Đọc ma trận nhầm lẫn tại ngưỡng** · Bản chất · `threshold.boundary`

- **A.** Validation có TP=2, FP=1, FN=1, TN=2. Ba tỷ lệ đều xấp xỉ 0,67. Khóa ngưỡng 0.5. TP trên validation = 2 · FP trên validation = 1 · FN trên validation = 1 · TN trên validation = 2 · Precision trên validation = 0.67 · Sensitivity trên validation = 0.67 · Specificity trên validation = 0.67.
- **B.** Validation có TP=2, FP=2, FN=2, TN=2. Ba tỷ lệ đều là 0,50. Khóa ngưỡng 0.55. TP trên validation = 2 · FP trên validation = 2 · FN trên validation = 2 · TN trên validation = 2 · Precision trên validation = 0.5 · Sensitivity trên validation = 0.5 · Specificity trên validation = 0.5.

**Đọc xác suất và hai họ đường cong** · Công cụ · `threshold.curves`

- **A.** Đọc xác suất cột dương, dùng đúng họ đường cong và áp quy tắc >= để xuất nhãn. Lấy xác suất lớp dương = predict_proba() và chọn cột của lớp dương · Hàm tạo điểm precision-recall = precision_recall_curve() · Hàm tạo TPR/FPR = roc_curve() · Quy tắc tạo nhãn trong lab = (y_prob >= t).astype(int).
- **B.** Đọc xác suất cột dương, dùng đúng họ đường cong và áp quy tắc >= để xuất nhãn. Lấy xác suất lớp dương = predict_proba() và chọn cột của lớp dương · Hàm tạo điểm precision-recall = precision_recall_curve() · Hàm tạo TPR/FPR = roc_curve() · Quy tắc tạo nhãn trong lab = (y_prob >= t).astype(int).

**Tách chọn ngưỡng khỏi đánh giá cuối** · Bắt lỗi · `threshold.pitfall`

- **A.** Dùng validation để chọn theo quota và chi phí. Khóa ngưỡng để đọc test. Đọc chỉ số thiếu mẫu số một cách trung thực. Dùng tập nào để chọn ngưỡng = Validation, giữ test cho báo cáo cuối · Cách chọn khi FN đắt hơn FP và quota hạn chế = Loại ngưỡng vượt quota, rồi so chi phí trong số còn lại · Precision khi không có cảnh báo = Không xác định vì TP+FP bằng 0 · Đo độ ổn định khi phân bố thay đổi = Giữ ngưỡng, so chỉ số theo nhóm/thời gian và xem cỡ mẫu.
- **B.** Dùng validation để chọn theo quota và chi phí. Khóa ngưỡng để đọc test. Đọc chỉ số thiếu mẫu số một cách trung thực. Dùng tập nào để chọn ngưỡng = Validation, giữ test cho báo cáo cuối · Cách chọn khi FN đắt hơn FP và quota hạn chế = Loại ngưỡng vượt quota, rồi so chi phí trong số còn lại · Precision khi không có cảnh báo = Không xác định vì TP+FP bằng 0 · Đo độ ổn định khi phân bố thay đổi = Giữ ngưỡng, so chỉ số theo nhóm/thời gian và xem cỡ mẫu.

**Chọn ngưỡng fraud theo chi phí và quota** · Thực hành · `threshold.cost`

- **A.** Ngưỡng 0,70 có 3 cảnh báo trên validation và chi phí 6. Test giữ nguyên ngưỡng có TP=1, FP=2, FN=2 nên chi phí 12. Khóa ngưỡng 0.7. Chi phí validation tại ngưỡng tối ưu = 6 · Số FN trên test giữ riêng = 2 · Chi phí trên test giữ riêng = 12 · Báo cáo khi một kỳ có rất ít giao dịch = Ghi số giao dịch và tỷ lệ theo cùng ngưỡng.
- **B.** Ngưỡng 0,35 có 5 cảnh báo trên validation và chi phí 7. Test giữ nguyên ngưỡng có TP=3, FP=2, FN=1 nên chi phí 7. Khóa ngưỡng 0.35. Chi phí validation tại ngưỡng tối ưu = 7 · Số FN trên test giữ riêng = 1 · Chi phí trên test giữ riêng = 7 · Báo cáo khi một kỳ có rất ít giao dịch = Ghi số giao dịch và tỷ lệ theo cùng ngưỡng.

</details>

## Mục cần xác nhận khi duyệt

- Với 01, tải mã và dữ liệu mẫu. Chạy ở một thư mục mới trong venv, đối chiếu output, các tình huống lỗi và cách ghi dependencies.
- Với 02/03/06, thử một lời giải tương đương trên cả hai biến thể. Kiểm yêu cầu vector hóa, grain, khóa thiếu, window và thứ tự đầu ra.
- Với 04/05/11, mở các sản phẩm HTML trong trình duyệt. Đối chiếu số liệu, tiêu đề và đơn vị, luận điểm, caveat, tính mạch lạc và tính tương đương A/B.
- Với 07/08/09/10/20/51, kiểm thuật ngữ, giả định, điều kiện cú pháp và giới hạn suy luận. Có thể dùng đối chiếu độc lập trong các script QA.

**Quyết định duyệt** Chờ ghi theo từng bài. Phê duyệt nội dung và rubric là đầu vào cho publication.
