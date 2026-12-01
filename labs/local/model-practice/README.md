# Giảm chiều, SHAP, NLP và PyTorch

Các bài 14, 26, 28 và 29 có dữ liệu tổng hợp riêng cho mô phỏng. Bài 14 đối chiếu ba phép chiếu. Bài 26 so công thức theo logit với thư viện SHAP. Bài 28 pretrain BERT rất nhỏ rồi fine-tune classifier tại máy. Bài 29 huấn luyện MLP và kiểm logits sau khi lưu/nạp. Chọn tên tệp đầu ra mới để giữ sản phẩm từ lần chạy trước.

## Cài đặt

Dùng Python 3.13 và một virtual environment riêng. Các lệnh dưới đây chạy từ thư mục gói, trong môi trường vừa kích hoạt.

```text
python -m pip install torch==2.8.0 --index-url https://download.pytorch.org/whl/cpu
python -m pip install -r requirements.txt
```

## Chạy

```text
python run_projection.py projections.local.png
python run_shap.py explanations.local.json
python run_text.py text-run-local
python run_mlp.py mlp.local.pt
python run_curves.py curves.local.png
python run_advanced.py advanced-run-local
```

**84–88 · LLM và RAG local**

Tải hai checkpoint công khai đã ghim revision một lần. Chạy inference sau đó dùng tệp local, không cần dịch vụ bên ngoài.

```text
python run_rag.py download rag-models-local
python run_rag.py run rag-models-local rag-result-local
```

Báo cáo có 80 tài liệu tổng hợp, 50 câu hỏi cố định, top-k theo metadata trong Qdrant local, log reranking và 1.000 embeddings của MiniLM. Năm câu đầu có output của SmolLM2 để so prompting với RAG. Giá trị model nêu chỉ được chấp nhận nếu khớp evidence trên contract số. Nhật ký cho thấy khi nào đáp án dùng fallback dạng trích dữ liệu.

- **14:** ảnh ba scatterplot ghi trustworthiness. So lân cận và nhận xét hình học qua từng phép chiếu, tránh lấy khoảng cách giữa cụm trên đồ thị làm khoảng cách trong dữ liệu gốc.
- **26:** tệp JSON có attribution cho năm dòng. Tính tổng phi và base để kiểm logit. Đọc mean tuyệt đối theo cột và đối chiếu với phân bố background.
- **28:** console trả macro F1 và lỗi theo độ dài/category trên cùng tập giữ riêng. BERT dùng tokenizer và dữ liệu tổng hợp local. Điểm số của fixture nhỏ chỉ phục vụ thử quy trình.
- **29:** console trả lịch sử train/validation, điểm holdout và baseline lớp đa số. Checkpoint gồm weights, mean và scale. Lời giải kiểm logits từ model mới khớp model đã lưu.
- **44–45, 64, 66–67:** thư mục kết quả có đối chiếu autograd, plot ba learning rates, Kaplan–Meier, bảng Cox, đồ thị NetworkX và spatial join cùng khoảng cách theo mét từ GeoPandas. Các địa điểm là điểm giả lập.
- **81–82:** ảnh xuất hai learning curve và một validation curve. Trục Y dùng cùng balanced accuracy. Vùng màu là ±1 độ lệch chuẩn theo fold, dùng để đọc mức biến động.
