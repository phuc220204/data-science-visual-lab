# Pipeline học liệu và dữ liệu

## 1. Nguồn sự thật

Tuân theo [EDITORIAL_GUIDE](EDITORIAL_GUIDE.md): mục tiêu đầu ra là việc học đã được tổng hợp. Nguồn có thể nhiều ở nội bộ, nhưng lesson phải thống nhất narrative, glossary, notation, ví dụ và mức độ đào sâu. Reviewer kiểm sự liền mạch, không chỉ số lượng nguồn hay độ dài nội dung.

File Word người dùng quyết định **100 ID/title/priority, chín khối, sáu phần**. Internet bổ sung giải thích đúng phiên bản, dữ liệu thực hành, counterexample và kiểm chứng đáp án. Không dùng internet để tự đổi giáo trình sang một khóa học khác hoặc nâng tất cả bài thành Bắt buộc.

Extractor đọc cả paragraph trong table: nguồn có 101 bảng, gồm bảng priority và tiêu chí DONE. Kết quả hiện có: 100 topic, 600 phần non-empty, ưu tiên 41/33/26. SHA-256 và anchor được lưu ở `raw_docs/curriculum.source.json`. Bản markdown là bản trích text, không cố tái hiện layout Word.

## 2. Các bước và đầu ra

| Bước | Input | Output | Gate |
|---|---|---|---|
| Extract | DOCX local | Source JSON + markdown anchored | 100 ID, đúng block, đủ sáu phần |
| Audit | Source + bản cũ | Báo sai khác, registry catalog | Không mất DONE trong bảng; priority đúng |
| Design | Một topic và nguồn chính thức | Competency map + game/challenge blueprint | Thao tác đo được objective, đủ coverage |
| Author | Blueprint | Lesson, variant, dataset, fixture, feedback | Schema/reference hợp lệ, chưa publish |
| Validate | Config + reference solution | Correct/incorrect/boundary runs | Tính toán và rubric đúng |
| Review | Evidence + full source | Review record | Nội dung, UX, accessibility, license |
| Publish | Reviewed topic scope | Runtime catalog generated | Engine/validator sẵn, bốn pillar đủ |

Không biến source prose tự động thành 100 câu trắc nghiệm rồi publish. Parser không sinh answer hoặc game rule; agent biên soạn và kiểm chứng trong ticket riêng.

## 3. Source registry

Mỗi reference có `id`, `title`, `url`, `publisher`, `retrievedOn`, `topicIds`, `purpose`, `versionScope`, `licenseStatus`, `attribution`, `notes`. Chỉ ghi “đã đọc” nếu truy cập thực tế. Official docs ưu tiên hơn bài tổng hợp; API phụ thuộc phiên bản phải ghi version đã dùng trong reference tests.

Nội dung viết lại bằng tiếng Việt, tự tạo ví dụ và trò chơi; không sao chép cả chương hoặc clone tài sản tương tác. Link không thay cho quyền phân phối. License tài liệu, license code example và license dataset là ba việc khác nhau. Nguồn không có license rõ: tham khảo/link, không bundle asset.

## 4. Dataset strategy

MVP ưu tiên dữ liệu synthetic nhỏ, deterministic và gắn nhãn rõ “dữ liệu mô phỏng”. Ví dụ orders/customers để nhìn cardinality, scores/labels để nhìn threshold. Dataset tương tác nhỏ 10–200 dòng; mô phỏng 10.000 mẫu chạy tính rồi render summary/histogram, không 10.000 DOM nodes.

Dataset thực đầu tiên có thể dùng [UCI Iris](https://archive.ics.uci.edu/dataset/53/iris): trang nguồn hiện ghi CC BY 4.0, lưu attribution và phiên bản subset khi đưa vào bundle. Các dataset khác chỉ là candidate cho đến khi kiểm từng license. Không mặc định mọi dataset Kaggle/UCI/OpenML có cùng điều khoản.

Mỗi dataset bundle có dictionary (column/unit/grain/missing), provenance, license, preprocessing/subset notes, checksum, expected invariants, train/validation/test rules khi cần. Không fetch live dataset trong game vì network/version thay đổi làm đáp án không tái lập.

## 5. Biên soạn một topic

1. Chép sourceRef, tách competency từng mệnh đề, giữ wording gốc trong source.
2. Chọn engine từ CURRICULUM_MAP; đây là đề xuất có thể điều chỉnh khi có lý do, không nguồn nguyên văn.
3. Viết một câu hỏi predictive và visual causal mechanism cho mỗi core objective.
4. Liên kết tools với context, input/output, docs; không chỉ glossary.
5. Biến mỗi pitfall thành counterexample; ít nhất một assessment required kiểm detection và repair/reason.
6. Thực hành đủ task nguồn; nếu thay tương đương phải ghi rationale và reviewer duyệt. Bài cần artifact rộng chia nhiều challenge, không rút xuống một MCQ.
7. Tạo ít nhất hai variant cho mỗi required challenge và transfer khác tutorial.
8. Viết reference answer, hai lỗi thường gặp và edge cases; chạy evaluator độc lập.
9. Validate schema/references/coverage và review với full source. Giữ draft/review nếu còn thiếu.

## 6. Numerical truth và review

Toy simulator TypeScript phải có fixtures tính độc lập, đối chiếu Python/NumPy/pandas/scikit-learn khi mô phỏng semantics của chúng. Dùng local runtime reference trong build/dev, không phụ thuộc người học cài Python. Ghi version và tolerance; không dùng cùng hàm implementation để tự sinh expected rồi gọi là test độc lập.

Sampling seed có reproducibility trong implementation đã pin; không khẳng định JS RNG và NumPy RNG cùng seed tạo cùng sequence nếu thuật toán khác. So theoretical invariant hoặc snapshot sequence theo generator đã công bố. Monte Carlo tolerance định nghĩa theo sample size, không coi mọi sai số floating point là kiến thức sai.

## 7. Publication checklist

- [ ] Source refs đúng; sáu phần còn nguyên; coverage topic/micro-lab không lẫn.
- [ ] Dataset license/attribution/units/grain/missing policy rõ.
- [ ] Correct answer pass, misconception fail có feedback đúng, boundary không crash.
- [ ] Mọi required pillar có ít nhất một challenge, variants đủ và không reveal ngầm.
- [ ] Tools/engines được app hỗ trợ, no missing asset/network dependency.
- [ ] Keyboard/reduced-motion/mobile path dùng được.
- [ ] Independent review record và acceptance evidence đã lưu.
- [ ] Lesson/validator revisions và compatibility decision rõ.

Không tự đánh dấu checklist bằng lời hứa. Người biên soạn/implementer ghi bằng chứng; bên harness review rồi mới đổi readiness. Không có reviewer độc lập thì chưa được báo toàn topic đã xác minh.
