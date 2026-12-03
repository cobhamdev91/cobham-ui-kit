# Cobham UI Kit (`cobham-ui-kit`)

Bộ thư viện Design System & Component dùng chung cho hệ sinh thái ứng dụng desktop và web Cobham (`cobham-hub`, `cobham-voice-app`, `cobham-convert`, `cobham-quiz`, `cobham-toolkit-OD`, `workflowhub-v3`, `cobham-docs`).

## Kiến trúc

- `packages/core` (`@cobham/ui-core`): Tầng CSS thuần, semantic tokens (`--cb-*`), registry mở rộng đa-kit / đa-preset (`Kit × Theme Preset × Performance Level`), SVG pixel sprites và standalone bundle không phụ thuộc framework.
- `packages/vue` (`@cobham/ui-vue`): Bộ component Vue 3 + TypeScript + Tailwind CSS v4 dựa trên `reka-ui`, tích hợp cơ chế i18n (`vi`/`en`), kiểm soát hiệu năng render (`perf`, `virtualizeThreshold`) và subpath exports (`./markdown`, `./kanban`, `./charts`).
- `apps/workbench`: Ứng dụng xem trước tương tác (chuyển đổi live `Kit`, `Theme Preset`, `Performance Level`) kèm bộ kiểm thử Stress & FPS trên Chromium.

## Cài đặt cho repo tiêu thụ

```bash
npm install @cobham/ui-vue @cobham/ui-core
```

## Kiểm thử & Phát hành lên npmjs (`@cobham`)

```bash
# Chạy đầy đủ lint, build, typecheck, test, consumer pack smoke, và Chrome E2E
npm run verify:all

# Kiểm tra dry-run phát hành tarball lên registry.npmjs.org
npm run publish:release -- --dry-run

# Publish từ máy cá nhân (cần `npm login` vào tài khoản cobham; hỗ trợ xác thực 2FA tương tác hoặc `--otp`)
npm run publish:release
npm run publish:release -- --otp 123456
```

Phát hành tự động qua GitHub Actions dùng **npm Trusted Publishing (OIDC)** — cấu hình trên `npmjs.com` (`@cobham/ui-core` và `@cobham/ui-vue` -> Trusted Publisher GitHub Actions trỏ vào `.github/workflows/release.yml` của `cobhamdev91/cobham-ui-kit`), cập nhật version rồi push tag:

```bash
git tag v0.1.0 && git push --tags
```

## Tài liệu

- Thiết kế hệ thống: [contexts/specs/2026-12-03/004300-cobham-ui-kit-design.md](contexts/specs/2026-12-03/004300-cobham-ui-kit-design.md)
