# Cobham UI Kit (`cobham-ui-kit`)

Bộ thư viện Design System & Component dùng chung cho hệ sinh thái ứng dụng desktop và web Cobham (`cobham-hub`, `cobham-voice-app`, `cobham-convert`, `cobham-quiz`, `cobham-toolkit-OD`, `workflowhub-v3`, `cobham-docs`).

## Kiến trúc

- `packages/core` (`@cobham/ui-core`): Tầng CSS thuần, semantic tokens (`--cb-*`), registry mở rộng đa-kit / đa-preset (`Kit × Theme Preset × Performance Level`), SVG pixel sprites và standalone bundle không phụ thuộc framework.
- `packages/vue` (`@cobham/ui-vue`): Bộ component Vue 3 + TypeScript + Tailwind CSS v4 dựa trên `reka-ui`, tích hợp cơ chế i18n (`vi`/`en`), kiểm soát hiệu năng render (`perf`, `lazy`, `virtualizeThreshold`) và subpath exports (`./markdown`, `./kanban`, `./charts`).
- `apps/workbench`: Ứng dụng xem trước tương tác (chuyển đổi live `Kit`, `Theme Preset`, `Performance Level`) kèm bộ kiểm thử Stress & FPS trên Chromium.

## Tài liệu

- Thiết kế hệ thống: [contexts/specs/2026-12-03/004300-cobham-ui-kit-design.md](contexts/specs/2026-12-03/004300-cobham-ui-kit-design.md)
