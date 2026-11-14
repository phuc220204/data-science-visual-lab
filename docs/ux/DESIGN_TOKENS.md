> **Chuẩn hiện hành — 14/11/2026:** người dùng đã duyệt HTML light theme + Be Vietnam Pro. Áp dụng [LIGHT_UI_HANDOFF](LIGHT_UI_HANDOFF.md); các phần dark/cyberpunk và số liệu storyboard bên dưới là lịch sử, không dùng để triển khai UI mới. Quy tắc nội dung/chấm bài vẫn giữ nguyên.

# Hệ thống Design Tokens — DS-100 Visual Lab

Tài liệu quy chuẩn hóa toàn bộ Design Tokens cho giao diện **Data Cyberpunk / Interactive Lab** của DS-100 Visual Lab. Các tokens được ánh xạ trực tiếp sang các lớp tiện ích Tailwind CSS, biến CSS và thành phần shadcn/ui, đáp ứng tiêu chuẩn tiếp cận **WCAG 2.1 AA** với độ tương phản màu sắc được kiểm chứng thực tế.

---

## 1. Bảng màu (Color Tokens)

Mọi màu sắc trong giao diện tuân theo nguyên tắc **Dark-First**, sử dụng bảng màu Slate làm nền tảng kết hợp với các màu nhấn chức năng (Semantic Accents).

### 1.1. Màu nền tảng & Cấu trúc (Foundation & Surface)

| Token Name | Tailwind Class | Giá trị Hex | Công dụng | Kiểm tra tương phản |
|---|---|---|---|---|
| `color-bg-root` | `bg-slate-950` | `#020617` | Nền toàn bộ trang web | Nền đen sâu chống mỏi mắt |
| `color-surface-panel` | `bg-slate-900` | `#0f172a` | Nền thẻ (Card), panel Knowledge Deck, Stage container | Tách lớp nổi bật trên `bg-slate-950` |
| `color-surface-hover` | `bg-slate-800` | `#1e293b` | Trạng thái hover của các thẻ, dòng bảng số liệu | Tương phản phân biệt rõ rệt |
| `color-surface-active` | `bg-slate-700/60` | `#33415599` | Trạng thái pressed / active của panel và menu item | Phản hồi xúc giác trực quan |
| `color-border-default` | `border-slate-800` | `#1e293b` | Đường phân cách thứ cấp giữa các hàng bảng | Tinh tế, không gây rối mắt |
| `color-border-strong` | `border-slate-700` | `#334155` | Viền thẻ, viền phân chia cột chính Deck / Stage | Phân định ranh giới rõ ràng |
| `color-border-focus` | `border-cyan-400` | `#22d3ee` | Viền ngoài khi đối tượng nhận tiêu điểm bàn phím | Đi kèm outline offset 2px |

### 1.2. Màu phân cấp chữ viết & Độ chói tương phản sRGB (Typography & Contrast)

> [!NOTE] Phương pháp tính toán tương phản thiết kế
> Bảng bên dưới là kết quả tính toán tỷ lệ tương phản độ chói tương đối theo chuẩn sRGB (WCAG Relative Luminance) trên các cặp màu thiết kế lý thuyết giữa màu chữ và màu nền `bg-slate-950` (`#020617`) hoặc `bg-slate-900` (`#0f172a`). Đây là phép tính toán thiết kế, không thay thế cuộc kiểm định tiếp cận (WCAG audit) trên trang web thực thi sau khi hoàn thành scaffold.

| Token Name | Tailwind Class | Giá trị Hex | Contrast vs #020617 | Contrast vs #0f172a | Đánh giá theo WCAG 2.1 SC 1.4.3 | Mục đích sử dụng |
|---|---|---|---|---|---|---|
| `color-text-primary` | `text-slate-100` | `#f1f5f9` | **18.41:1** | **16.30:1** | Vượt chuẩn AAA (≥ 7:1) | Tiêu đề H1/H2/H3, nội dung đọc chính, số liệu toán học |
| `color-text-secondary` | `text-slate-300` | `#cbd5e1` | **13.59:1** | **12.02:1** | Vượt chuẩn AAA (≥ 7:1) | Diễn giải bài học, nhãn trường nhập dữ liệu, nội dung bảng |
| `color-text-muted` | `text-slate-400` | `#94a3b8` | **7.87:1** | **6.96:1** | Vượt chuẩn AA (≥ 4.5:1, tiệm cận AAA) | Chú thích đơn vị đo, mã chủ đề, breadcrumb |
| `color-text-disabled` | `text-slate-600` | `#475569` | **2.66:1** | **2.36:1** | Được miễn trừ theo SC 1.4.3 | Nút bấm/chức năng bị khóa do chưa thỏa mãn điều kiện tiên quyết |

> [!NOTE] Về phần tử bị vô hiệu hóa (Disabled Controls)
> Theo quy chuẩn WCAG 2.1 Success Criterion 1.4.3, các thành phần giao diện không hoạt động (inactive/disabled controls) được **miễn trừ** khỏi yêu cầu tương phản tối thiểu 4.5:1. Thiết kế sử dụng màu Slate-600 để thể hiện rõ trạng thái không bấm được, tránh gây hiểu nhầm là chức năng sẵn sàng.

### 1.3. Màu trạng thái ngữ nghĩa & Tiến độ (Semantic Status & Mastery Tokens)

| Trạng thái | Accent Token | Tailwind Class | Mã Hex | Nền phụ trợ (Tint) | Viền (Border) | Biểu tượng bắt buộc đi kèm |
|---|---|---|---|---|---|---|
| **DONE / Pass** | `color-status-done` | `text-emerald-400` | `#34d399` | `bg-emerald-950/40` | `border-emerald-500/60` | Icon `CheckCircle2` (Không dùng màu đơn độc) |
| **Bắt buộc (Core)** | `color-priority-core` | `text-amber-400` | `#fbbf24` | `bg-amber-950/40` | `border-amber-500/60` | Badge nhãn chữ "Bắt buộc" |
| **Nên biết (Practical)** | `color-priority-expand` | `text-sky-400` | `#38bdf8` | `bg-sky-950/40` | `border-sky-500/60` | Badge nhãn chữ "Nên biết" |
| **Nâng cao (Deep)** | `color-priority-deep` | `text-purple-400` | `#c084fc` | `bg-purple-950/40` | `border-purple-500/60` | Badge nhãn chữ "Nâng cao" |
| **Interactive / Focus** | `color-action-interactive` | `text-cyan-400` | `#22d3ee` | `bg-cyan-950/40` | `border-cyan-400` | Vòng sáng Focus ring 2px offset 2px |
| **Bẫy lỗi / Pitfall / Error** | `color-status-pitfall` | `text-rose-500` | `#f43f5e` | `bg-rose-950/40` | `border-rose-600` | Icon `AlertTriangle` / `Flame` |
| **Cảnh báo / Memory-only** | `color-status-warning` | `text-yellow-400` | `#facc15` | `bg-yellow-950/50` | `border-yellow-500` | Icon `AlertCircle` cảnh báo bộ nhớ |
| **Đang biên soạn (Planned)** | `color-status-planned` | `text-slate-400` | `#94a3b8` | `bg-slate-900` | `border-slate-800` | Icon `Hammer` / `Clock` |

---

## 2. Hệ thống kiểu chữ (Typography Tokens)

### 2.1. Phông chữ (Font Families)
- **Văn bản & Giao diện (Sans Stack):** Sử dụng hệ phông chữ hệ thống tối ưu cho tiếng Việt có dấu, không bắt buộc tải phông ngoài qua CDN để tránh gián đoạn hiển thị:
  ```css
  font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
  ```
- **Mã nguồn, Số học & Bảng dữ liệu (Monospace Stack):** Đảm bảo độ rộng ký tự bằng nhau (tabular numbers), giúp số liệu ma trận và bảng thống kê không bị nhảy vị trí khi cập nhật:
  ```css
  font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  font-variant-numeric: tabular-nums;
  ```

### 2.2. Thang kích thước & Chiều cao dòng (Type Scale)

| Cấp bậc | Token Name | Size | Line Height | Weight | Tailwind Class | Ứng dụng cụ thể |
|---|---|---|---|---|---|---|
| **H1 Display** | `font-h1` | 30px (1.875rem) | 36px (1.20) | 700 (Bold) | `text-3xl font-bold tracking-tight` (Mobile: `text-2xl`) | Tiêu đề Arena Topic, Header Dashboard |
| **H2 Section** | `font-h2` | 24px (1.5rem) | 32px (1.33) | 600 (Semibold) | `text-2xl font-semibold` (Mobile: `text-xl`) | Tên Khối kiến thức (Block I - IX), Tên Stage |
| **H3 Component** | `font-h3` | 20px (1.25rem) | 28px (1.40) | 600 (Semibold) | `text-xl font-semibold` (Mobile: `text-lg`) | Tên thẻ thử thách, Tiêu đề cột Deck |
| **Body Regular** | `font-body` | 16px (1.0rem) | 24px (1.50) | 400 (Regular) | `text-base leading-relaxed` | Bài đọc lý thuyết, mô tả nhiệm vụ cốt lõi |
| **Body Small** | `font-body-sm` | 14px (0.875rem) | 20px (1.43) | 400 (Regular) | `text-sm leading-normal` | Chú thích bảng số liệu, nội dung Tool Cards |
| **Microcopy / Badge** | `font-caption` | 12px (0.75rem) | 16px (1.33) | 600 (Semibold) | `text-xs font-medium uppercase tracking-wider` | Huy hiệu trạng thái, nhãn tham số `ddof=1` |

---

## 3. Hệ thống khoảng cách & Bo góc (Spacing & Radii)

Quy chuẩn dựa trên lưới cơ sở **4px (4px grid)**.

### 3.1. Khoảng cách (Spacing Scale)
- `space-1` = `4px` (`p-1`, `gap-1`): Khoảng cách giữa icon và chữ nhỏ.
- `space-2` = `8px` (`p-2`, `gap-2`): Khoảng cách giữa các chip bộ lọc, khoảng đệm ô bảng.
- `space-3` = `12px` (`p-3`, `gap-3`): Khoảng cách giữa các Tool Cards trong bộ chọn.
- `space-4` = `16px` (`p-4`, `gap-4`): Khoảng cách chuẩn giữa các khối nội dung, padding thẻ Card.
- `space-6` = `24px` (`p-6`, `gap-6`): Khoảng cách giữa hai cột chính Knowledge Deck và Interactive Stage.
- `space-8` = `32px` (`p-8`, `gap-8`): Khoảng cách phân cách giữa các Khối (Block I đến Block IX).
- `space-12` = `48px` (`p-12`, `gap-12`): Chiều cao nút bấm chính, khoảng trống chân trang.

### 3.2. Bo góc (Border Radii)
- `radius-sm` = `6px` (`rounded-sm`): Nút phụ trợ, badge nhỏ, ô input số.
- `radius-md` = `8px` (`rounded-md`): Ô chọn công cụ (Tool Card), dòng bảng highlight.
- `radius-lg` = `12px` (`rounded-xl`): **Quy chuẩn chuẩn** cho toàn bộ Card bài học, Panel Deck và Stage.
- `radius-xl` = `16px` (`rounded-2xl`): Modal hộp thoại, Drawer góc trượt.
- `radius-full` = `9999px` (`rounded-full`): Chip bộ lọc trạng thái, nút tròn biểu tượng.

### 3.3. Vùng chạm tối thiểu trên màn hình cảm ứng (Touch Target Sizing)
- Quy chuẩn kích thước vùng chạm tối thiểu **44 × 44 CSS px** là mục tiêu thiết kế nội bộ của dự án DS-100 (đáp ứng tiêu chuẩn nâng cao WCAG 2.1 Success Criterion 2.5.5 cấp độ AAA, vượt qua ngưỡng tối thiểu 24×24 CSS px của WCAG 2.2 SC 2.5.8 cấp độ AA), giúp người học thao tác chính xác và thoải mái trên mọi thiết bị cảm ứng di động.

---

## 4. Hệ thống chuyển động & Giảm chuyển động (Motion & Reduced Motion)

### 4.1. Thông số chuyển động chuẩn (Default Transitions)
Chuyển động trong DS-100 phục vụ mục đích sư phạm: giúp người học theo dõi đường di chuyển của dữ liệu (data lineage) và nhận biết sự biến thiên tham số, không tạo hiệu ứng phô trương gây xao nhãng.

| Loại tương tác | Thời lượng (Duration) | Đường cong gia tốc (Easing) | Hiệu ứng |
|---|---|---|---|
| Hover / Tab Switch | `150ms` | `ease-out` | Đổi màu viền và màu nền panel mượt mà |
| Drawer / Modal Slide | `200ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | Trượt nhẹ nhàng vào khung nhìn từ cạnh phải |
| Slider Data Update | `200ms` | `ease-in-out` | Điểm dữ liệu trên biểu đồ Histogram dời vị trí |
| Banner thông báo lỗi | `150ms` | `ease-out` | Hiện diện tức thì kèm biểu tượng rung nhẹ (1 lần) |

### 4.2. Chính sách Giảm chuyển động (Reduced Motion Policy - Bắt buộc)
Tuân thủ nghiêm ngặt truy vấn media `@media (prefers-reduced-motion: reduce)`:
- Thời lượng chuyển động (duration) bị ép về `0ms` (tức thì).
- Toàn bộ hiệu ứng trượt (translate/slide) và co giãn (scale) bị vô hiệu hóa; thay bằng chuyển đổi độ mờ (opacity) nhanh hoặc đổi trạng thái trực tiếp.
- Người học gặp rối loạn tiền đình (vestibular disorders) không bị cảm giác chóng mặt khi kéo thanh trượt Outlier hoặc mở Drawer.

```css
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## 5. Quy chuẩn Tiêu điểm & Tiếp cận (Focus Ring & Accessibility Tokens)

### 5.1. Vòng hiển thị tiêu điểm bàn phím (Focus Ring Visible)
Không bao giờ tắt `outline` khi người dùng điều hướng bằng phím Tab (`:focus-visible`):
- Đường viền tiêu điểm: `outline: 2px solid #22d3ee;` (Màu Cyan-400 nổi bật trên nền tối).
- Độ lệch tiêu điểm: `outline-offset: 2px;` (Tạo khe hở giữa phần tử và viền để không bị nuốt màu viền gốc).

### 5.2. Liên kết bỏ qua (Skip Links)
Luôn bố trí sẵn 3 liên kết ẩn ở đầu trang, chỉ xuất hiện khi nhấn phím Tab đầu tiên:
1. `[Chuyển thẳng đến nội dung bài học]` (`href="#main-content"`)
2. `[Chuyển thẳng đến khu vực thực hành]` (`href="#game-stage"`)
3. `[Chuyển thẳng đến thanh nộp bài]` (`href="#pillar-navigation"`)
