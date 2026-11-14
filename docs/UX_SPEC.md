> **UI hiện hành:** Light theme + Be Vietnam Pro theo [bàn giao đã duyệt](ux/LIGHT_UI_HANDOFF.md). Chuẩn này thay dark-first trước đây; các gate học tập và DONE giữ nguyên.

# UX/UI specification — Data Cyberpunk Lab

## 1. Nguyên tắc

Theo yêu cầu chủ sản phẩm, UI trình bày một trải nghiệm học đã tổng hợp, không đẩy nhiều nguồn/playlist ra màn hình chính. Dashboard ưu tiên một next action; Arena có một narrative chính. “Nguồn và học sâu” là drawer tùy chọn, tầng đầu tối đa 1–2 reference phù hợp rồi mới mở danh sách đầy đủ; attribution bắt buộc vẫn giữ. Người học không cần mở nguồn ngoài để hoàn thành flow. Chi tiết ở [EDITORIAL_GUIDE](EDITORIAL_GUIDE.md).

Màn hình ưu tiên “thử điều này và xem điều gì xảy ra”. Dữ liệu và feedback là trung tâm; neon/motion hỗ trợ chú ý, không làm mất khả năng đọc. Nội dung tiếng Việt nhất quán; API, metric và code giữ tên chuẩn. Mọi state phải trả lời được: tôi đang học gì, có thể làm gì, kết quả gì, còn thiếu gì để pass.

## 2. Navigation và màn hình

| Route | Thành phần | Hành vi |
|---|---|---|
| `/` | Header, mastery HUD, continue card, filter, 9-block map/list | Chọn bài, xem prerequisites, đếm done và published riêng |
| `/topic/[id]` | Breadcrumb, mission, priority/source, knowledge deck, game stage, pillar rail | Học và submit từng challenge; giữ draft khi đổi tab |
| `/review` | Due list, competency cần ôn, biến thể mới | Hiện từ M3, không xóa DONE vì due |
| `/settings` | Accessibility, storage status, export/import | Preview import và cảnh báo memory-only |

Không dựng route riêng cho mọi challenge; query `?pillar=practice&challenge=...` chỉ để điều hướng, phải validate. URL không thể đặt `passed=true`. Back/forward giữ trạng thái bài theo lesson/challenge/variant, không lưu draft của variant A sang B.

## 3. Dashboard

Header: tên lab, search, review/settings. HUD: `Đã vững X/100`, `Cốt lõi Y/41`, `Bài đã phát hành N`, `Đang học Z`. Khi chưa hydrate dùng skeleton, không hiện số giả. Continue card lấy bài tương tác gần nhất có draft hợp lệ; nếu config đổi, giải thích và cho bắt đầu lại.

Filter ba preset: “Cốt lõi” = Bắt buộc; “Mở rộng” = Bắt buộc + Nên biết; “Toàn bộ” = cả ba. Bộ lọc riêng exact tier có nhãn rõ. Giữ search/filter trong URL hoặc preferences, không thay mastery. Search normalize case, Unicode và dấu ở M3; kết quả rỗng có nút xóa filter.

9 khối có heading, range, count. Bản map tạo cảm giác lộ trình nhưng không bắt zoom/pan để tìm bài; list view luôn sẵn và dùng cùng repository. Node/card có code, title, priority, content readiness, mastery x/4. Prerequisite tooltip/popover mở bằng click/focus. Planned hiện “Đang biên soạn”, CTA “Xem mục tiêu” thay vì mở game trống.

## 4. Arena desktop

```text
┌ Breadcrumb / Topic / Priority / Source / Save status ┐
│ Mission: năng lực cần đạt                            │
├─────────────────────┬───────────────────────────────┤
│ Knowledge deck ~35% │ Interactive stage ~65%        │
│ Bản chất / Công cụ  │ Input → operation → output    │
│ / Bẫy / Thực hành   │ Chart/grid/graph + metrics    │
│ concept cards       │ Controls + Undo + Reset       │
│ hints + docs        │ feedback near affected object│
├─────────────────────┴───────────────────────────────┤
│ Essence 1/n | Tooling | Pitfall | Practice | Submit  │
└─────────────────────────────────────────────────────┘
```

Vùng trái tối thiểu 280px, vùng game tối thiểu 400px ở desktop. Cho resize panel nếu hữu ích; mặc định không ép 40/60 nếu viewport hẹp. Thanh pillar cho biết số challenge required còn thiếu, không chỉ 0/4. “Nộp lời giải” đánh giá snapshot, không có “Đánh dấu DONE”. DONE tự cập nhật; CTA sau pass là tiếp tục/ôn.

Tab Bản chất chọn concept sẽ đổi example focus, không âm thầm reset attempt. Công cụ có function cards click được, preview input/output và docs link. Bẫy có “Thử phương án sai” và “Sửa”, công bố khi đang exploration. Practice nêu task, dataset, output cần nộp và rubric có thể hiểu được, không lộ đáp án.

## 5. Responsive

- `>=1280px`: split view, không kéo giãn text quá dài; content max width khoảng 1600px.
- `768–1279px`: panel có thể collapse, game chiếm phần lớn, metrics xuống hàng; flow editor giữ controls chạm được.
- `360–767px`: một cột, tab gọn, game trước hướng dẫn mở rộng; pillar rail không che submit. Matrix có horizontal scroll trong vùng có nhãn, toàn page không scroll ngang. Graph có alternate list/form editor.
- 200% zoom vẫn dùng được; text không bị fixed-height cắt. Test tối thiểu 360×800, 768×1024, 1440×900.

Không khóa mobile bằng “hãy dùng laptop” để tránh giải bài toán interaction. Monaco nếu dùng về sau có textarea/structured alternative khi device không phù hợp.

## 6. Tokens và component

| Token | Màu/giá trị đề xuất | Dùng cho |
|---|---|---|
| Background | slate-950 `#020617` | Nền |
| Surface | slate-900 `#0f172a` | Panel |
| Border | slate-700 `#334155` | Chia vùng, không thay focus outline |
| Text | slate-100 `#f1f5f9` | Nội dung chính |
| Muted | slate-300 `#cbd5e1` | Chú thích; kiểm contrast theo background thật |
| DONE | emerald-400 `#34d399` + check icon | Pass |
| Priority core | amber-400 `#fbbf24` + badge text | Bắt buộc |
| Control/focus | cyan-400 `#22d3ee` | Interactive |
| Pitfall | rose-500 `#f43f5e` + alert + text | Vi phạm/lỗi |
| Spacing/radius | 4/8/12/16/24/32 px, radius 12px | Layout nhất quán |

Font sans có tiếng Việt (system hoặc font đã kiểm glyph); code monospace. Body khoảng 16px/1.5–1.65; controls ≥14px và đủ target. Không tải font remote bắt buộc để app đọc được. shadcn components là baseline; đội UX/UI phải giao states, không chỉ ảnh dark mode.

## 7. Interaction/accessibility

Mục tiêu WCAG 2.1 AA, phải kiểm thật, không kết luận đạt chỉ vì dùng shadcn/React Flow. Văn bản thường contrast ≥4.5:1; text lớn/UI cần đúng ngưỡng tương ứng. Touch target mục tiêu 44×44 CSS px. Visible focus, skip link, landmarks/headings đúng thứ tự, mọi control có label.

Slider kèm numeric input, keyboard arrows và value/units; thay input announce output summary có debounce, không đọc từng frame. Chart kèm bảng dữ liệu và mô tả trục. Matrix focus cell theo roving tabindex, công bố row/column/value. Graph có form nối node, summary lỗi có link focus tới node; không giả định keyboard support mặc định của thư viện đã đủ cho custom handles. [React Flow accessibility](https://reactflow.dev/learn/advanced-use/accessibility).

Modal giữ focus, Escape đóng, đóng trả focus về trigger. Tooltip không chứa thông tin duy nhất cần pass. Không chỉ dùng màu phân biệt train/test hoặc đúng/sai. Reduced motion chuyển highlight/state tức thời, không mất trace. Thời lượng chuyển đơn giản 150–250ms, không flash/confetti kéo dài.

## 8. State và microcopy bắt buộc

| Tình huống | Nội dung/hành động |
|---|---|
| Loading lesson | Skeleton giữ kích thước stage |
| Planned | “Bài đang được biên soạn. Bạn có thể xem mục tiêu và nguồn.” |
| Prerequisite locked | Tên bài nền + lý do + xem trước |
| Fail | Criterion nào chưa đạt + hậu quả + gợi thử tiếp |
| Validator error | “Chưa chấm được bài. Lời giải đã được giữ.” + retry |
| Save error | “Tiến độ chưa được lưu trên máy” + export, không toast Saved |
| Runtime optional unavailable | Structured mode vẫn dùng được; bài yêu cầu runtime thật chưa cho pass |
| Solution revealed | “Đang xem lời giải. Hoàn thành biến thể mới để nhận tiến độ.” |
| Revision stale | “Bài đã cập nhật cách kiểm tra. Kết quả cũ vẫn được lưu; cần làm lại phần …” |
| Empty search | Query/filter hiện tại + xóa filter |
| Import invalid | Lỗi có vị trí, dữ liệu cũ giữ nguyên |

Happy-path và error-state đều là deliverable UX/UI. Review task đầu phải có flow map, wireframe ba viewport, component/state matrix, interaction annotations và mapping FR-IDs trước khi FE triển khai.
