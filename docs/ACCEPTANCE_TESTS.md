# Nghiệm thu và chiến lược kiểm thử

## 1. Check commands sau scaffold

| Script bắt buộc | Implementation dự kiến | Khi chạy |
|---|---|---|
| `npm run typecheck` | `tsc --noEmit` | Sau mỗi component change, mọi ticket code |
| `npm run lint` | ESLint CLI với config thực | Sau mỗi component change, mọi ticket code |
| `npm run validate-content` | Runtime schema + references + coverage/DAG | Mỗi thay đổi curriculum/lesson/fixture |
| `npm run test` | Vitest run | Domain/math/progress ticket và phase boundary |
| `npm run test:e2e` | Playwright | UI flows tương ứng, phase boundary |
| `npm run build` | Next production build | FE-00 và phase boundary |

Repo hiện có các lệnh trên. Chạy `npx playwright install chromium` trước lượt E2E đầu tiên. E2E dùng một server dev để kiểm bản review và một production build cô lập với record phê duyệt chỉ dành cho test. Dùng `python -X utf8 scripts/verify_docs.py --require-schema` cho kiểm chứng tài liệu và `python -X utf8 scripts/verify_topic07.py` để đối chiếu đáp án số.

## 2. Ma trận nghiệm thu bắt buộc

| ID | FR | Given / When | Then / oracle |
|---|---|---|---|
| AT-01 | 01 | Load catalog từ source | 100 ID duy nhất, 9 block, 41/33/26, 600 phần non-empty |
| AT-02 | 02 | Filter Bắt buộc, search NumPy, đổi map/list | Counts đúng cùng data; không mất progress |
| AT-03 | 02/14 | Open planned hoặc topic ID invalid | Planned metadata, không Arena giả; invalid not-found |
| AT-04 | 03 | Change outlier 8→80 trong 07 | Mean 4→18.4, median=3; chart/table agree |
| AT-05 | 03/06 | Chọn sample/population cho `[2,3,3,4,8]` | Variance 5.5/4.4; n=1 sample undefined rõ |
| AT-06 | 04 | Tooling đúng/sai cùng context | Output + explanation đúng; không pass vì chứa tên hàm |
| AT-07 | 05 | Chọn bug nhưng fix/reason sai | Không pass pitfall; feedback đúng criterion |
| AT-08 | 06 | Practice tutorial answer copy vào input mới | Không pass nếu invariants sai; lời giải tương đương đúng được chấp nhận |
| AT-09 | 07 | 3 pillar pass, mở tab practice | Giữ 3/4, chưa DONE |
| AT-10 | 07 | Pass required challenge cuối | Tự DONE đúng topic một lần, không nút self-toggle |
| AT-11 | 07 | Empty pillar / optional-only / draft / micro-lab | Không DONE topic; validator báo config chưa đủ |
| AT-12 | 07/11 | Reveal rồi nộp đúng cùng variant | Assisted; variant mới chưa reveal mới được credit |
| AT-13 | 08 | Pass rồi reload tab | Valid evidence khôi phục, không hydration mismatch |
| AT-14 | 08 | Storage corrupt/quota/migration lỗi | Giữ raw backup, banner memory-only/export, không wipe |
| AT-15 | 09 | Import malformed/oversize/unknown version/cancel | State cũ không thay đổi; lỗi rõ |
| AT-16 | 09 | Import forged `isDone`, tampered result | Không cấp pass từ flags/result; re-evaluate request hoặc unverified |
| AT-17 | 09 | Merge hai backup có evidence trùng/conflict | Idempotent; cùng ID khác body bị conflict, không silent overwrite |
| AT-18 | 10 | Filter ẩn prerequisite/graph cycle | Filter không bỏ điều kiện; cycle chặn publication |
| AT-19 | 12 | Complete flow chỉ bàn phím/200% zoom | Không trap, controls có label, chart có table, focus rõ |
| AT-20 | 12 | 360/768/1440 và reduced motion | Submit không bị che, không page overflow ngang, thông tin đầy đủ |
| AT-21 | 13 | Review source coverage NumPy chỉ có reshape demo | Chặn topic publish/DONE, giữ micro-lab draft |
| AT-22 | 14 | Evaluator throws/stale worker reply | Không pass/fail knowledge giả; retry giữ answer |
| AT-23 | 03/06 | Matrix axis/reshape/broadcast examples | Kết quả đúng theo GAME_SPECS, invalid shape không mutate state hợp lệ |
| AT-24 | 03/05 | Duplicate customer c1 trước merge | 5 dòng/tổng65, explain đúng, sửa ra 3 dòng/tổng35 |
| AT-25 | 05/06 | Fit scaler train+test / rename trước split | Leakage case fail, rename hợp lệ không false positive |
| AT-26 | 06 | Pipeline graph khác tọa độ nhưng cùng semantics | Chấm như nhau; cycle/port sai fail |
| AT-27 | 03/06 | Threshold 0.5 và 0.3 toy fixture | Counts/cost khớp table; score==threshold theo >= |
| AT-28 | 06 | Không có predicted positives | Precision undefined hiển thị rõ, validator không NaN crash |
| AT-29 | 07/08 | Double submit/replay/2 tab khác revision | Evidence/XP idempotent, không âm thầm ghi đè |
| AT-30 | 13 | Tất cả topic pilot publish | Required challenges đủ bốn pillar, source practice/DONE reviewed |
| AT-31 | 15 | Người mới học flow 07 không mở link ngoài | Hiểu task, thao tác và hoàn thành trong app; một next action chính; reference/deep dive tùy chọn |
| AT-32 | 15 | Chuyển giữa các bài dùng chung mean/split/threshold | Thuật ngữ/units/convention nhất quán, recap đúng; không định nghĩa mâu thuẫn hoặc lặp nhiều nguồn |

## 3. Test pyramid theo domain

Unit: toán/shape/cardinality/threshold, seeded generator, prerequisite DAG, evidence validity, empty arrays, tolerances, revisions và merge. Property/invariant tests hữu ích khi có không gian input: reshape giữ size, confusion sum=n, no overlap entity/time split đúng cấu trúc; không tạo test chỉ gọi implementation rồi expect chính output đó.

Integration: evaluator registry nhận config đúng/sai; controller không cấp evidence khi error/stale/reveal; repository parse/import/migrate; Arena giữ draft đúng variant; changed content làm stale evidence đúng policy.

E2E kiểm luồng qua bốn trụ cột trên đủ 100 bài. Bản review cho phản hồi và giữ 0 bằng chứng chính thức. Bản sao production có hồ sơ phê duyệt thử để kiểm DONE, tải lại, xuất và nhập vào hồ sơ sạch bằng bộ chấm thật. Có luồng bàn phím và kiểm tra dữ liệu bài cần chạy lại mã sau khi phục hồi. Oracle Python đối chiếu đáp án số trên dữ liệu cố định. [Bằng chứng M2](harness/reviews/QA-M2.md) · [Kiểm thử M4](harness/reviews/REVIEW-100.md).

## 4. Visual QA và hiệu năng

Harness kiểm bằng browser: mission/controls nhìn rõ, chart có units, matrix không overflow page, node labels đọc được, feedback focus và modal return focus. Lưu screenshot dashboard/Arena/failure/complete ở ba viewport, ghi các lỗi quan sát thực; có thể dùng screenshot regression sau khi baseline đã được duyệt.

Đo production build, ghi máy/viewport/throttle/data. Ngân sách ở PRD là target, không báo achieved khi mới pass build. Xác nhận dashboard không tải editor/Python/Flow. Nếu không có browser tooling hoặc runtime cần thiết, ghi “chưa kiểm”, không đổi thành “pass bằng suy luận”.

## 5. Severity và quyết định review

- **Blocker/P0:** DONE sai, mất progress, lộ credential, không học được flow chính, source bị bỏ/sửa sai, script check giả.
- **Major/P1:** numerical/semantic error, keyboard không hoàn thành, planned giả playable, rubric chấm sai, responsive chặn thao tác.
- **Minor/P2:** spacing/copy/motion chưa nhất quán nhưng không ảnh hưởng kết quả học.

Accepted khi không còn blocker/major và mọi required check có evidence. Minor ghi ticket follow-up nếu không vi phạm FR bắt buộc. `blocked` chỉ cho external dependency cụ thể; failing code cần changes_requested, không đổ thành “blocked” chung chung.
