# Kiến trúc kỹ thuật

## 1. Quyết định tổng thể

Chọn **một ứng dụng Next.js có các module theo domain**, chạy phần học chủ yếu trong browser. Catalog/lesson được biên soạn và kiểm tra ở build time; simulator và evaluator là hàm TypeScript thuần. MVP lưu tiến độ cục bộ, không cần backend riêng. Tách storage/evaluation qua interface để bổ sung cloud hoặc Python sau này mà không viết lại game.

Giữ Next.js App Router theo harness hiện tại: routing rõ, render catalog trước và chia bundle theo Arena. React/Vite có thể đơn giản hơn với SPA thuần, nhưng chuyển framework lúc này không đem lại lợi ích đủ lớn so với quy ước dự án. Không dùng microservices cho một sản phẩm học cá nhân.

```mermaid
flowchart LR
  A[DOCX nguồn] --> B[Extractor + source audit]
  B --> C[Source JSON]
  C --> D[Biên soạn lesson + dataset + rubric]
  D --> E[Content validation + review]
  E --> F[Runtime curriculum repository]
  F --> G[Map / Arena]
  G --> H[Game reducer + simulator]
  H --> I[Assessment domain]
  I --> J[Evidence + mastery selectors]
  J --> K[Zustand / Local progress repository]
  K -. phase sau .-> L[Supabase adapter]
```

## 2. Stack và lý do

| Lớp | Chọn | Ràng buộc |
|---|---|---|
| App | Next.js App Router + React 19 + TypeScript strict | Chọn Next stable tương thích React 19 tại scaffold, ghi phiên bản đã cài; không copy version từ ví dụ web |
| UI | Tailwind CSS + shadcn/ui + Lucide | Component nằm trong repo; token chung, không CSS riêng cho từng topic |
| Motion | `framer-motion` theo AGENTS | Chỉ animate chuyển trạng thái có ý nghĩa; muốn chuyển `motion/react` phải cập nhật ADR, không cài cả hai |
| Matrix | React DOM/SVG | Tối đa 400 cell hiển thị; data lớn dùng aggregation, không render 10.000 ô |
| Charts | Recharts + phép tính TypeScript | Numerical domain không phụ thuộc chart; D3 chỉ bổ sung khi Recharts không đáp ứng một yêu cầu cụ thể |
| Pipeline | `@xyflow/react` | Chỉ tải trong pipeline Arena, có UI nối node bằng form cho bàn phím |
| State | Zustand + persist adapter đã validate | UI state và mastery evidence tách biệt; không store hai bản `isDone` |
| Validation | Zod ở app, JSON Schema cho interchange | Infer type từ Zod; contract test khóa tương thích với schema phát hành |
| Unit/integration | Vitest + React Testing Library | Tập trung toán, reducer, evaluator, migration, import |
| E2E | Playwright + axe-core khi cần | Chạy flow thật, keyboard, reload, viewport; không thay simulator bằng mock trong acceptance |
| Practice MVP | Structured builder + validator | Hiện mã tương đương, ghi rõ chưa chạy Python thật |
| Practice M3 | Monaco tùy chọn, Pyodide với SQLite trong worker do iframe sandbox tạo | Tài sản ghim phiên bản, giới hạn thời gian và gói NumPy/pandas, bộ chấm nhận phản hồi có kiểu |
| Cloud tùy chọn | Supabase Auth + Postgres + RLS | Không là dependency MVP; không mở service key cho client |

Không gắn version thư viện chưa kiểm chứng vào PRD. Scaffold phải kiểm tra official install guide, chọn bộ tương thích, commit `package-lock.json`, dùng `npm ci` cho lần sau và ghi version Node trong `.node-version`/`engines`. Dùng ESLint CLI trực tiếp cho script lint; không mặc định một framework CLI có mọi lệnh lịch sử.

Nguồn cho boundary render/tải: [Next Server/Client](https://nextjs.org/docs/app/getting-started/server-and-client-components), [lazy loading](https://nextjs.org/docs/app/guides/lazy-loading). Quyết định tổ chức module bên dưới là thiết kế riêng của dự án.

## 3. Cấu trúc repo khi triển khai

```text
src/
  app/
    layout.tsx
    page.tsx                       # Dashboard / map
    topic/[id]/page.tsx             # Source-backed topic, validated route
    review/page.tsx
    settings/page.tsx
  components/
    ui/                            # shadcn, generic widgets
    layout/
  features/
    curriculum/                    # catalog, filters, prerequisite selectors
    arena/                         # deck, stage, pillar rail
    assessment/                    # submit controller, evidence UI
    progress/                      # store, hydration, import/export
    review/
  games/
    registry.ts
    matrix/                        # component, reducer, simulator
    parameter/
    pipeline/
    code/
    decision/
    shared/                        # tooling builder, pitfall, feedback
  domain/
    curriculum/                    # schema, coverage, prerequisite DAG
    assessment/                    # validators, fixtures, result contracts
    progress/                      # evidence validity, mastery, migration
    math/                          # deterministic numerical primitives
  data/
    curriculum.json                # generated runtime catalog; UI source of truth
    lessons/                       # authored lesson configs
    validators/                    # fixtures/rubrics; public in self-study client
    ui-copy.vi.json                # generic interface labels
    sources.json                   # attribution metadata
    competencies.json              # canonical concepts, first teaching/deepening topics
    glossary.vi.json               # shared terminology, notation, units/conventions
  repositories/
    curriculum-repository.ts
    progress-repository.ts
  workers/                         # added only with real Python phase
public/datasets/                    # versioned, small, curated assets
scripts/                           # extract, build-content, validate-content
tests/{unit,integration,e2e}/
docs/                              # specifications, task reviews, decisions
raw_docs/                          # immutable source evidence, never import in UI
```

Rule dependency: `app → features → games/domain/repositories`; `games → domain`, `domain` không import React, Zustand, browser API hoặc framework. Data loader parse schema trước khi cấp lesson. Không để component vừa tính metrics, chấm bài, ghi storage và animate cùng lúc.

## 4. Server/client boundary

- Layout và catalog shell là Server Components khi phù hợp. Component có thao tác, store và browser API là Client Components ở boundary nhỏ nhất.
- Không import nguyên curriculum chi tiết/answer fixtures vào dashboard client. Repository lấy metadata cho map và lesson tương ứng khi mở route.
- Browser-only libraries dynamic import bên trong client wrapper; loading skeleton giữ chỗ, lỗi có retry riêng. Không đặt `ssr:false` vào server module rồi kỳ vọng hợp lệ.
- Route `topic/[id]` kiểm tra số nguyên 1–100; ID không tồn tại trả not-found. Planned/draft hiển thị metadata, không mount engine.
- Persist store tạo sau client init; SSR/first client render cùng skeleton tiến độ, hydrate xong mới hiển thị số liệu. Tránh flash DONE sai rồi sửa.
- Engine phát action → pure reducer cập nhật state → simulator tính output → renderer vẽ. Submit mới gọi evaluator; animation callback không cấp evidence.

## 5. Port thiết yếu

```typescript
interface CurriculumRepository {
  listTopics(): Promise<TopicSummary[]>;
  getTopic(id: number): Promise<TopicRecord | null>;
  getLesson(ref: string): Promise<Lesson>;
}
interface ProgressRepository {
  read(): Promise<ProgressEnvelope>;
  write(value: ProgressEnvelope): Promise<void>;
  export(): Promise<string>;
}
interface AssessmentService {
  evaluate(request: EvaluationRequest): EvaluationResult;
}
```

Các type chi tiết thuộc DATA_SCHEMA. UI không phụ thuộc `localStorage` trực tiếp. MVP evaluator synchronous thuần cho toy datasets; chuyển sang worker khi phép tính cần thiết, vẫn giữ protocol và `attemptId`.

## 6. Runtime Python và SQLite

Trạng thái runtime: `idle → loading → ready → running → success/error/timeout/canceled`. Main thread tạo `requestId`; worker nhận code/fixture đã kiểm tra, trả result đúng ID. Bỏ reply đến trễ hoặc khác revision. Hủy bằng terminate worker và tạo runtime mới khi cần. Timeout đánh giá mặc định 5 giây sau khi runtime ready; khởi động runtime và tải package có timeout riêng 30 giây, cho retry và giữ draft.

Chỉ tải package trong whitelist đã pin trước. Không tự `micropip.install` thư viện bất kỳ vì code yêu cầu. Giới hạn stdout 64KB/run, input 256KB, row count theo lesson; giới hạn memory là best-effort ở browser, không hứa quota cứng. Cleanup PyProxy và biến context giữa attempts.

[Pyodide khuyến nghị worker để tránh khóa UI](https://pyodide.org/en/stable/usage/webworker.html). Worker vẫn có khả năng mạng/JS tương ứng, nên **worker không là sandbox an toàn cho code thù địch**. P2 dùng origin riêng không có credentials, CSP/connect-src phù hợp và đánh giá isolation trước khi mở arbitrary code. M3 dùng iframe opaque origin, CSP giới hạn tải assets và kênh MessageChannel cho một lần chạy. Next route phục vụ tài liệu iframe và tài sản tĩnh. Python dùng tệp MEMFS. SQLite dùng cơ sở dữ liệu trong bộ nhớ với authorizer chỉ đọc. Worker phục vụ tự học và cần đánh giá riêng trước khi mở cho mã từ nguồn không tin cậy.

## 7. Storage và đồng bộ

MVP `localStorage` chỉ giữ settings và progress gọn, versioned; không giữ toàn dataset hay runtime. Giới hạn export/import 1MB; cap lịch sử 20 attempts/challenge, giữ milestone pass/evidence đang cần. Ghi debounce 300ms sau thao tác không critical; submit evidence ghi ngay và báo lỗi lưu nếu có.

Adapter dùng `try/catch`, parse/schema/migrate; storage lỗi chuyển memory-only, banner “Tiến độ chưa được lưu trên máy” + export. Không xóa bản raw corrupt trước khi cho người học backup. Multi-tab dùng storage event và so với snapshot ngay trước khi ghi để phát hiện xung đột. Web Locks tuần tự hóa thao tác ghi ở trình duyệt hỗ trợ. Khi không có Web Locks, adapter dùng kiểm tra snapshot lạc quan.

P2 Supabase: progress snapshot có `user_id`, schema version, content revision, revision CAS/updated_at; RLS theo `auth.uid()`, merge evidence theo ID. Local import vẫn được revalidate. Chưa có public API hay DB migration trong MVP.

## 8. Triển khai và đo hiệu năng

Development `npm run dev`; production `npm run build` + `npm run start`, deploy Node-compatible hosting sau review. Static export chỉ chọn sau khi kiểm chứng route dynamic, assets và browser-only chunks; không giả định bật option là mọi thứ offline.

Build gate: typecheck, lint, content validation, targeted tests, build và E2E theo phase. Dashboard không chứa runtime Python/editor/React Flow trong initial bundle. Ghi bundle report và thiết bị/profile đo, không ghi “nhanh” khi chưa đo. Optimize dựa trên số liệu; không thêm cache/network layer trước nhu cầu.
