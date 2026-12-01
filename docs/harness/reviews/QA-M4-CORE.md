# DS-100 · Hoàn thành nội dung bắt buộc và mở rộng ML

## Mốc kiểm thử

Catalog có 47 Arena chờ duyệt, gồm 41/41 bài bắt buộc và 6/33 bài Nên biết. Còn 53 bài planned và 0 published. Có 220 thử thách bắt buộc, 440 biến thể và 771 mục nguồn được ánh xạ.

| Arena mới | Sản phẩm kiểm được |
|---|---|
| 75–78 | Log có run/request ID và trace, phân ranh giới module, refactor có test, README tái lập |
| 79–80 | Bảng 100 lỗi ưu tiên có taxonomy, baseline và ứng viên được so trên cùng holdout |
| 93 | Thiết kế capstone và gói local train, predict và monitoring |
| 13–14 | Hai Pipeline trong CV, stability của feature, ngân sách variance PCA và kiểm lân cận t-SNE |
| 24–25 | K-Means, phân cụm phân cấp và DBSCAN, Isolation Forest và LOF |

- Typecheck, lint, sinh catalog và kiểm nội dung đạt. Kiểm trình duyệt đạt 14/14 cho bảy bài bắt buộc cuối và 9/9 cho bốn bài ML cùng điều hướng catalog. Kiểm duyệt E2E thực hiện trong bản sao cô lập.
- [Gói queue capstone](../../../labs/local/queue-capstone/README.md) dùng dữ liệu tổng hợp, tách kỳ theo thời gian và báo chi phí dummy 9, heuristic 6 và ứng viên 4. Test xác nhận đường hợp lệ, đường sai schema và số đếm monitoring qua HTTP loopback. Ruff và 3/3 unittest đạt.
- Hồ sơ này ghi kết quả kỹ thuật. Claude Max còn rà rubric, mức độ đầy đủ của từng mục nguồn, gói bài thực hành và khả năng hiểu nội dung khi học lần đầu.

## Tiếp theo

Các bài Nên biết còn lại bắt đầu với 26–29, rồi đến API, dữ liệu, vận hành và phân tích. Xem [trạng thái hiện hành](../../STATUS.md) để chọn nhóm kế tiếp.
