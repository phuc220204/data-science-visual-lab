# Thực hành Git, Terminal và lưu mô hình

Bài 30 và 31 có bài lập quy trình trong Arena và thao tác thật trên máy trong gói này. Bài 35 dùng cùng thư viện trong Arena và kiểm việc nạp lại ở tiến trình Node mới tại máy. Git, Python 3 và Bash cần có sẵn. Trên Windows có thể dùng Git Bash cho lệnh Bash.

## Bài 30 · Hòa giải hai thay đổi trên Git

Từ gốc repository dự án, tạo một thư mục mới ngoài repository bằng lệnh dưới đây. Thay đường dẫn bằng một tên mới riêng của bạn. Script tạo cả remote bare và repository thao tác trên máy.

```bash
python labs/local/workflow-basics/prepare.py /tmp/ds100-workflow-practice
cd /tmp/ds100-workflow-practice/report
git status --short
git log --oneline --all --graph
git remote -v
git pull --ff-only
git merge feature/weekly-report
```

Merge báo conflict ở `analysis.py`. Đọc `git diff` và sửa file để chỉ nhận tài khoản active với amount từ 15. Chạy `python verify.py`, stage `analysis.py`, xem `git diff --cached` rồi commit merge. Push vào remote local và xác minh `git log --oneline --graph --all`. Có thể clone remote tại một thư mục mới và chạy lại `python verify.py`.

## Bài 31 · Lọc log và giữ nội dung báo cáo

Trong thư mục `terminal` cạnh `report`, dùng `pwd` và `find` để xác minh đường dẫn hai tệp `run.log`. Lọc các dòng bắt đầu bằng `ERROR ` ở mỗi log. Đếm rồi ghi nối vào `reports/count.txt`. Dòng cũ `previous: 1` cần còn nguyên. Chạy:

```bash
RUN_MODE=audit python summarize.py
```

Kết quả dự kiến là 2 lỗi nhập liệu, 3 lỗi train và `Audited 5 errors.`. Hai log có dòng INFO nhắc đến ERROR để thử mẫu lọc đầu dòng.

## Bài 35 · Nạp Pipeline trong tiến trình mới

Từ gốc repository dự án, chạy prepare để có đúng bộ scikit-learn dùng trong Arena. Chọn một thư mục đầu ra mới ở ngoài repository. Bước `restore` chỉ dùng thư mục artifact vừa tạo từ bước `train`.

```bash
npm run runtime:prepare
node labs/local/workflow-basics/artifact.mjs train /tmp/ds100-model-artifact
node labs/local/workflow-basics/artifact.mjs restore /tmp/ds100-model-artifact
```

So hai dòng dự đoán có category mới. Xem `metadata.json` để kiểm schema, phiên bản và thứ tự đầu vào. Mỗi lệnh dùng một tiến trình Node riêng chạy Python qua Pyodide.
