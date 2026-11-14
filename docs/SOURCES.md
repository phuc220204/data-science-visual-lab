# Nguồn và mức độ kiểm chứng

Ngày tra cứu: **14/11/2026**. Bảng dưới là nguồn đã mở/tra cứu thực tế trong phiên để định hướng thiết kế và kiểm tra các điểm kỹ thuật. Đây không phải tuyên bố đã nghiên cứu sâu mọi mục trong 100 topic. Mỗi content ticket vẫn phải tìm đúng reference cho bài, ghi version và chạy reference cases.

## 1. Nguồn curriculum

- [Google Docs người dùng đưa](https://docs.google.com/document/d/1nEHxKnNS0fbf1A0Sma_sXUSFO79NWqAz/edit): công cụ web không đọc được; trình duyệt mở được bản Word trong Docs. Bản local người dùng tải là nguồn trích xuất thực tế.
- [DOCX local](../raw_docs/Lo_trinh_Data_Science_100_muc_chi_tiet.docx), [JSON source](../raw_docs/curriculum.source.json), [markdown anchored](../raw_docs/lo_trinh_ds_100.md). Không sửa Word. Hash trong JSON giúp kiểm tra nguồn có đổi.
- Title/priority/ranges trong CURRICULUM_MAP lấy từ file local; engine/activity/phase và prerequisite policy là đề xuất của bộ đặc tả, không gán cho tác giả nguồn.

## 2. Học liệu chính thức đã kiểm tra điểm vào

| Nguồn | Dùng cho | Mức dùng trong đặc tả |
|---|---|---|
| [Python tutorial](https://docs.python.org/3/tutorial/) | 01, project basics | Nguồn biên soạn syntax/concepts, chưa copy tài liệu vào app |
| [NumPy broadcasting](https://numpy.org/doc/stable/user/basics.broadcasting.html) | 02, 43 | Đã đối chiếu căn chiều từ phải và ẩn dụ không đồng nghĩa copy thật |
| [NumPy mean](https://numpy.org/doc/stable/reference/generated/numpy.mean.html), [NumPy std](https://numpy.org/doc/stable/reference/generated/numpy.std.html) | 02, 07 | API axis, mean và ddof; fixture tự tính độc lập bằng Python standard library |
| [pandas combine tables](https://pandas.pydata.org/docs/getting_started/intro_tutorials/08_combine_dataframes.html) | 03, joins | Nguồn cho thao tác bảng; toy fixture riêng của dự án |
| [SciPy statistics](https://docs.scipy.org/doc/scipy/tutorial/stats.html) | 07–11, 47/48 | Điểm vào authoring thống kê; chưa chứng thực mọi test/assumption |
| [PostgreSQL tutorial](https://www.postgresql.org/docs/current/tutorial.html) | 06, 68 | Reference SQL; chọn dialect cụ thể khi implement |
| [scikit-learn common pitfalls](https://scikit-learn.org/stable/common_pitfalls.html) | 12/19/20/21 | Đối chiếu preprocessing fit trên train và tránh contamination |
| [scikit-learn model selection](https://scikit-learn.org/stable/model_selection.html) | 18/19/22, metrics/CV | Điểm vào nguồn reference cho validator |
| [Google ML thresholds](https://developers.google.com/machine-learning/crash-course/classification/thresholding) | 17/18/51/52 | Đối chiếu score→label; spec tự khai báo quy tắc >= khi bằng threshold |
| [PyTorch basics](https://docs.pytorch.org/tutorials/beginner/basics/intro.html) | 29 | Nguồn authoring tương lai, không yêu cầu chạy torch ở browser MVP |
| [FastAPI tutorial](https://fastapi.tiangolo.com/tutorial/) | 36 | Học liệu API simulation, không quyết định backend sản phẩm |
| [Docker get started](https://docs.docker.com/get-started/) | 37 | Học liệu container; bài browser dùng mô phỏng |
| [MLflow tracking](https://mlflow.org/docs/latest/ml/tracking/) | 38, 73 | Điểm vào run/params/metrics/artifact |
| [pytest docs](https://docs.pytest.org/en/stable/) | 41 | Học liệu kiểm thử Python; app TypeScript dùng Vitest/Playwright |

## 3. Stack và runtime đã kiểm tra

| Nguồn | Quyết định được hỗ trợ |
|---|---|
| [Next server/client](https://nextjs.org/docs/app/getting-started/server-and-client-components) | Browser interactivity/store ở client boundary |
| [Next lazy loading](https://nextjs.org/docs/app/guides/lazy-loading) | Chia engine/editor/runtime bundles theo nhu cầu |
| [Tailwind + Next](https://tailwindcss.com/docs/installation/framework-guides/nextjs) | Kiểm install guide tại scaffold; không dùng config cũ máy móc |
| [shadcn + Next](https://ui.shadcn.com/docs/installation/next) | UI baseline; không tự đảm bảo accessibility custom games |
| [Motion React](https://motion.dev/docs/react) | Có lựa chọn motion package mới; ADR giữ harness trước khi đổi |
| [React Flow accessibility](https://reactflow.dev/learn/advanced-use/accessibility) | Keyboard/focus/ARIA cần giữ khi customize; bổ sung form nối graph |
| [Zustand persist](https://zustand.docs.pmnd.rs/reference/middlewares/persist.html) | Version/migrate/hydration; dự án phải thêm runtime validation |
| [Pyodide worker](https://pyodide.org/en/stable/usage/webworker.html) | Tránh khóa UI bằng worker; không coi đó là isolation hoàn chỉnh |
| [Playwright intro](https://playwright.dev/docs/intro) | Công cụ E2E; task triển khai phải cài bộ tương thích thực |

Kiến trúc module, ngân sách hiệu năng, policy pass, lộ trình và rubric là quyết định thiết kế của dự án. Không gán các quyết định đó thành yêu cầu của những thư viện trên.

## 4. Dataset

[UCI Iris](https://archive.ics.uci.edu/dataset/53/iris) là candidate thật đã kiểm trang nguồn: 150 instances, 4 features, trang ghi CC BY 4.0. Khi bundle cần credit Fisher/UCI, link dataset/DOI, nêu subset/changes. Chưa tải hoặc đưa Iris vào app. Matrix/orders/scores trong GAME_SPECS là dữ liệu synthetic tự tạo, không phải số liệu người dùng/thực nghiệm sản phẩm.

Các nguồn như OpenML, Kaggle, public government portals có thể tìm ở content ticket tương ứng; **chưa thẩm định từng dataset/license** trong bộ này. Không có cam kết mọi nguồn đó được phép redistribue.

## 5. Điều phối Antigravity

[Getting started](https://antigravity.google/docs/getting-started?tab=cli#shortcuts-and-commands), [CLI reference](https://antigravity.google/docs/cli/reference/), [headless](https://antigravity.google/docs/cli/headless/), [models](https://antigravity.google/docs/models/) đã tra để thiết kế handoff. Local `--version`, `--help`, `models` đã kiểm thực, model Flash 3.8 có sẵn. Chưa gửi prompt triển khai app.

Model/flag/giá/quota có thể đổi: xác minh local CLI/account lại khi chạy, không tự chuyển model nếu selection lỗi. Các command trong Playbook là ví dụ đã dựa trên interface đọc được, không là run log của task chưa dispatch.
