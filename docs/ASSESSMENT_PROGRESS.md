# Chấm bài, DONE và lưu tiến độ

## 1. State độc lập

| State | Giá trị | Suy ra từ |
|---|---|---|
| Content readiness | planned / draft / review / published | Quy trình biên soạn |
| Access | unavailable / prerequisite_locked / available | Published + dependency reviewed |
| Learner mastery | not_started / in_progress / done | Draft/attempt và valid evidence |
| Review flag | not_due / due / needs_refresh | Lịch ôn hoặc breaking revision |

Không gộp bốn loại vào `status`. Có thể DONE và due cùng lúc. Unavailable không là locked prerequisite. Không hiển thị planned như một bài bị lỗi tải.

## 2. Invariant DONE

```text
valid(evidence, challenge, lesson) =
  evidence result là passed, critical criteria đều đạt
  AND request/response IDs khớp, variant thuộc challenge
  AND lesson/validator revisions hiện hành hoặc có migration tương thích đã review
  AND solutionRevealed == false
  AND provenance == local OR imported_revalidated

pillarPassed(p) = mọi required challenge có pillar p đều có valid evidence
topicDone = lesson.scope == topic AND content.status == published
  AND coverage đã reviewed AND số required challenge của mỗi pillar > 0
  AND pillarPassed(essence) AND pillarPassed(tooling)
  AND pillarPassed(pitfall) AND pillarPassed(practice)
```

Không dùng `[].every(...)` để cấp pass cho pillar không có challenge; phải kiểm số lượng >0. Bốn boolean nếu cache chỉ là selector output, không persist làm sự thật. Đếm topic theo ID duy nhất; replay cùng attempt không tăng XP/completion. Một challenge đánh giá chính một pillar, nhưng có thể cover nhiều competency nếu rubric thực sự kiểm tra được.

## 3. Luồng submit

1. UI gửi answer từ state hiện hành, đóng băng snapshot input/variant/revision.
2. Controller lookup challenge; validate input với schema của validator; reject ID lạ, attempt trùng hoặc reply cũ.
3. Evaluator thuần tính từng criterion từ fixture, không đọc component state hoặc animation.
4. Failed → feedback cụ thể, lưu attempt bounded, không pass. Error → thông báo kỹ thuật/retry, không tính là fail kiến thức.
5. Passed nhưng revealed → lưu kết quả assisted để học, không tạo mastery credit; cấp variant mới.
6. Passed hợp lệ → evidence, recompute selectors; persist và hiển thị đã lưu hoặc cảnh báo memory-only.
7. Pillar thứ tư đủ điều kiện → tự DONE, mở bài đề xuất, tạo lịch review nếu phase hỗ trợ.

Disable submit trong khi chấm cùng snapshot, nhưng vẫn chống double-submit ở domain. Nếu người học đổi input trong khi worker chạy, kết quả chỉ gắn snapshot cũ; không apply lên attempt mới. Reset game không xóa pass lịch sử.

## 4. Variant và pass policy

Trước publish mỗi required challenge có ít nhất hai variant tương đương: một cho assessment đầu, một cho retry sau reveal; practice có input transfer khác tutorial. ID và seed cố định trong fixture để tái lập. Random chọn variant không đổi rubric sau khi đã bắt đầu attempt.

Bài đóng: tất cả criterion required pass. Bài nhiều criterion: ngưỡng khai báo, mọi critical đạt. Không suy ra correctness từ hình nhìn “có vẻ đúng”, từ code chứa `groupby` hoặc graph node có vị trí tương tự lời giải. Validator nhận cấu trúc/metrics/output thực.

Decision scenario có nhiều đáp án: constraints + critical requirements + utility/range chấp nhận, kèm assumptions. Không chấm essay tự do bằng regex hoặc LLM rồi cấp DONE. MVP chuyển essay sang artifact có cấu trúc; nếu bắt buộc human review, chỉ pass sau review thật, không nút người học tự xác nhận.

## 5. Ví dụ chuyển state

| Tình huống | Kết quả |
|---|---|
| Mở đủ sáu tab | Chưa có pass |
| Tương tác simulator tutorial | Có thể in_progress, không có evidence |
| 3/4 pillar pass, practice fail | in_progress 3/4 |
| Required practice cuối pass | done nếu topic published và coverage reviewed |
| Bốn pillar của micro-lab pass | micro-lab complete; topic chưa tự DONE |
| Reveal solution rồi submit đúng cùng variant | assisted; không mastery credit |
| Redo sau DONE nhưng làm sai | Giữ pass hợp lệ đã có; gợi review |
| Lesson breaking revision | Evidence lịch sử giữ; hiện needs_refresh, current DONE tính lại |
| Import file với `isDone: true` | Ignore/reject field, không tạo pass |

## 6. Persistence và hydration

M1 dùng Zustand với adapter lưu trữ riêng. Adapter quản lý phiên bản envelope, kiểm tra runtime và hydration trước khi công bố tiến độ. V2 giữ khả năng mở bản lưu V1 và bổ sung lịch ôn cùng sổ lỗi. Các trường lịch V1 sẽ được suy lại từ bằng chứng DONE hiện hành. Phiên bản chưa hỗ trợ ở nguyên dạng gốc để có thể tải về.

Read storage trong client, parse/schema, migrate trên bản sao, revalidate, rồi commit state. Lỗi JSON/schema/migration: giữ raw backup, cho export, dùng memory-only nếu cần. Không wipe storage để hết lỗi. Quota exceeded hiển thị chưa lưu, không nói “Saved”. Multi-tab phát hiện revision lệch yêu cầu reload/merge qua luồng có preview; không silent overwrite.

## 7. Import/export

Export file JSON UTF-8 với schemaVersion, curriculumVersion, source hash, evidence và drafts. Không export secrets, telemetry hoặc code ngoài lesson. File là backup self-study, không chứng nhận.

Import tối đa 1MB; reject quá size trước parse. Parse → schema → giới hạn số phần tử → tham chiếu ID → version compatibility → re-evaluate stored answer theo fixture hiện hành. Không chạy code từ file import; runtime answer không thể revalidate an toàn thì giữ `imported_unverified`, yêu cầu thi lại.

Preview nêu số evidence hợp lệ/không xác minh/lỗi thời, draft thay đổi và conflict. Mặc định merge union theo evidence ID, cùng ID khác nội dung là conflict không ghi; draft chọn bản mới hơn nhưng cho preview, timestamp không là chứng cứ pass. Người dùng chọn xác nhận merge/replace ở UI. Commit atomic sau toàn bộ validation, giữ backup bản trước. Cancel/lỗi không thay state.

Nếu hash/source khác, không cố map title gần giống để nhận progress. Cho import lịch sử unverified, yêu cầu revalidation theo ID và revision được biết. Local JSON có thể sửa được; kể cả revalidation deterministic cũng không là chống gian lận.

## 8. Review và metric

Lịch bắt đầu một ngày sau khi đủ bằng chứng DONE. Trả lời đạt chuyển lần lượt 3, 7 và 14 ngày rồi giữ khoảng 14 ngày. Trình duyệt tính ngày theo múi giờ của máy và lưu timestamp UTC. Không bắt buộc clock đúng để học tiếp. Đến hạn không thu hồi mastery. Review fail gợi phần cần ôn; pass review mới có thể dời due date. Không để một click “đã ôn” cấp evidence topic.

Dashboard hiển thị `doneTopicCount/100`, `doneCoreCount/41`, `publishedTopicCount`, `inProgressCount` và review due. Denominator của route lọc phải được ghi nhãn rõ. Không gọi phần trăm core là “khả năng đỗ phỏng vấn”.
