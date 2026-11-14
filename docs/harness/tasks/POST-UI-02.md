# Bàn giao tiếp theo cho Antigravity — giữ nguyên UI đã duyệt

Status: DISPATCHED sau UI-02 ngày14/11/2026. Conversation 1ff7b056-44d8-4685-8043-9fbd96f3cb71; log DATA-01-final.jsonl. COMPLETED và Codex accepted data-foundation corrections sau55tests/content/typecheck/lint/build độc lập; không có lesson published. Implementer: Gemini3.8FlashHigh trong Antigravity; Codex review và chạy kiểm chứng độc lập. Đọc AGENTS, STATUS và LIGHT_UI_HANDOFF trước khi làm. Không thay theme/layout/component trong task dữ liệu.

## Ticket kế tiếp: DATA-01 final repository integrity

Các sửa contract đã có và validate-content/46 test hiện pass; không hiểu điều này là đã nghiệm thu toàn bộ data boundary. Kiểm tra và sửa cache immutability: Object.freeze hiện chỉ ở bề mặt, các method trả nested arrays có thể sửa cache. Dùng bản sao an toàn hoặc deep readonly/freeze được kiểm chứng; giữ Promise API và server-only facade. Thêm regression thay nội dung nested trả về từ listTopics/getTopic/getBlocks mà không thay cached catalog, source identity và route strictness vẫn pass. Nếu lỗi khác trong DATA-01-REPAIR còn tồn tại, tái hiện nhỏ và sửa trong domain/repository; không mở rộng sang UI.

Allowed: src/domain/curriculum/, src/repositories/, tests/unit/curriculum*, scripts/build-content.ts, scripts/validate-content.ts. Không sửa source Word/raw_docs, UI, theme, preview config, core docs, STATUS hoặc settings. Không regenerate catalog nếu không có lý do; mọi title/priority/6 sections giữ đúng nguồn.

Checks: npm run validate-content, npm test, npm run typecheck, npm run lint, npm run build. Handover changed files, actual checks, limitations; không tự accepted hoặc publish lesson.

## Sau khi Codex nghiệm thu dữ liệu

CONTENT-07 → FE-01 assessment → nối engine/Arena thật → FE-05 persistence theo IMPLEMENTATION_PLAN. Phải viết task packet riêng cho từng ticket trước dispatch. Preview hiện tại không thay CONTENT-07 hoặc FE-01. Full topic07 cần đủ source coverage/bốn pillar, hai equivalent variants/challenge, deterministic validators và independent editorial review; reveal/reset không được cấp credit. Không đưa hardcoded topic text vào component, không setDone hoặc dùng số liệu demo.
