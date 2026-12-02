# Cobham UI Kit (`cobham-ui-kit`) — Thiết Kế Hệ Thống & Kiến Trúc (Phase 1)

## 1. Mục Đích & Bối Cảnh (Intent & Why)

Hệ sinh thái ứng dụng desktop và web của Cobham hiện gồm nhiều sản phẩm đang phát triển song song nhưng bị phân mảnh giao diện:
- `cobham-toolkit-OD` (Go CDP inject CSS/JS thuần lên EVAD WebGL/React) và `cobham-quiz` (Vue 3 + Tailwind CSS v4 + Reka UI) đã định hình ngôn ngữ thị giác **16-Bit Cyber Arcade Grid** (nền obsidian/slate, khung thép vuông `0px`, lưới pixel `8px`, accent emerald/cyan/amber/crimson, cặp chữ `Be Vietnam Pro` + `ui-monospace`, icon pixel SVG `crispEdges`).
- `cobham-hub`, `cobham-voice-app`, `cobham-convert` (`anyconvert`), `workflowhub-v3` và `cobham-docs` hiện cùng dùng nền tảng **Vue 3 + Tailwind CSS v4 + TypeScript** (trong đó `workflowhub-v3` đã xây dựng hệ component dùng chung phong phú dựa trên `reka-ui` + `cva` + `tailwind-merge`), nhưng mỗi repo đang giữ một bộ style và component rời rạc.
- Ngoài ra, cuộc điều tra nguyên nhân tụt FPS ở `cobham-toolkit-OD` (`v0.2.1` → `v0.2.2`) đã chỉ ra 4 điểm nghẽn render thực tế trên Chromium Blink/WebGL: `MutationObserver` toàn cây `document.body` không throttle, rule `::-webkit-scrollbar` phá threaded compositor scrolling, selector `*` trong `@media (prefers-reduced-motion: reduce)` quét toàn bộ DOM nền, và nền `linear-gradient` lặp + nhiều tầng `box-shadow` thiếu `contain: layout style paint`. Hiện file `cyber-theme.css` bên `cobham-quiz` vẫn còn mang 2 mẫu rủi ro (`::-webkit-scrollbar` và `*, *::before, *::after`).

**Giải pháp (Phase 1):** Xây dựng một repository độc lập mới là **`cobham-ui-kit`** chuyên trách thiết kế, đóng gói và kiểm chuẩn thư viện UI dùng chung cho toàn hệ sinh thái (chưa chỉnh sửa code của các repo hiện có trong giai đoạn này). Trọng tâm Phase 1 là hoàn thiện bộ **Pixel Art** với **hệ Theme Preset mở rộng (nhiều chế độ Sáng/Tối)**, **kiến trúc đa-kit sẵn sàng mở rộng thêm nhiều bộ kit khác**, danh mục component đầy đủ với **API sạch, trung lập cho toàn hệ sinh thái**, và **các cơ chế kiểm soát hiệu năng render ngay từ gốc**.

---

## 2. Mục Tiêu, Phi Mục Tiêu & Chống Mục Tiêu (Goals, Non-Goals & Anti-Goals)

### Goals (Mục tiêu bắt buộc)
1. **Repository độc lập 2 tầng (`@cobham/ui-core` + `@cobham/ui-vue`) + Workbench kiểm chuẩn (`apps/workbench`):**
   - `packages/core` thuần CSS + TypeScript (không phụ thuộc Vue hay Tailwind) để cả các app Vue 3 lẫn công cụ inject DOM/CSS thuần như `cobham-toolkit-OD` hoặc app React (`cobhamdev91`) dùng chung một nguồn chân lý.
   - `packages/vue` cung cấp đầy đủ các component Vue 3 (`<script setup lang="ts">`) với **API sạch, domain-agnostic** xây dựng trên `reka-ui`, `class-variance-authority` (`cva`), `tailwind-merge` và hệ token của `@cobham/ui-core`.
   - `apps/workbench` chạy ngay trong repo để xem toàn bộ component, chuyển live `Kit × Theme Preset × Performance Level`, và đo trực tiếp hiệu năng render (FPS / Paint / DOM node count / Scroll latency) qua kịch bản stress test.
2. **Kiến trúc mở rộng 3 trục: `Kit × Theme Preset × Performance Level`:**
   - **Trục `Kit` (`data-cb-kit`):** Kiến trúc đóng gói tách rời token từng bộ kit để sau này bổ sung thêm bộ kit mới (như Minimal/Swiss/Standard) mà không phải viết lại logic hay API component Vue. Phase 1 tập trung hoàn thiện **Kit `pixel`**.
   - **Trục `Theme Preset` (`data-cb-theme`):** Thay vì khóa cứng chỉ `light | dark`, mỗi kit quản lý một **Theme Preset Registry** mở. Kit `pixel` trong Phase 1 ship sẵn 4 preset hoàn chỉnh kèm thuộc tính `color-scheme`:
     - `cyber-dark` (`dark` — `16-Bit Cyber Arcade Grid`, mặc định)
     - `cyber-light` (`light` — `Cyber Daylight` nền xanh-thép nhạt đồng bộ khung thép `#33507a`)
     - `gba-cream` (`light` — `GBA Warm Parchment` nền kem `#f6f1dc` + viền mực `#1e293b`)
     - `retro-studio` (`light` — `Retro Workstation Studio` nền xám bạc máy trạm 16-bit `#dfe4ea`)
     và cho phép đăng ký thêm preset mới hoặc giới hạn danh sách preset hiển thị ở từng app qua cấu hình runtime.
   - **Trục `Performance Level` (`data-cb-perf`: `full | balanced | lite`):** Kiểm soát chi phí raster/paint toàn cục và từng vùng component (qua prop `perf` riêng lẻ cho vùng render nặng hoặc nền WebGL).
3. **Danh mục Component đầy đủ & chạy ngay được ở Wave 1–3:**
   - Phủ kín toàn bộ các khối UI thiết yếu lẫn thành phần đặc thù tổng hợp từ `cobham-toolkit-OD`, `cobham-quiz`, `cobham-hub`, `cobham-voice-app`, `cobham-convert`, `cobham-docs` và `workflowhub-v3` (chi tiết ở Mục 5.4), bao gồm `DropdownFilter` (single/multi-select, search, badge count, threshold), `ListSortDropdown`, `Tabs`, `Accordion`, `Card`, `Button`, `RightPanel`, `PageHeader`, `DetailActionFooter`, `DataTable`, `VirtualList`, `DropZone`, `Modal`/`ConfirmModal`, `Drawer`, `CommandPalette`, `PixelIcon`...
   - Các khối nặng Wave 3 (`MarkdownEditor`/`MarkdownPreview`/`CodeBlock`, `KanbanBoard`, `ChartCard` + Pixel Charts) **đóng gói sẵn tính năng chạy ngay** dưới các subpath exports tách biệt (`@cobham/ui-vue/markdown`, `@cobham/ui-vue/kanban`, `@cobham/ui-vue/charts`) để vừa dùng được ngay lập tức, vừa giữ bundle chính cực gọn (tree-shakeable).
4. **Hiệu năng được bảo chứng bằng kiểm thử tự động:**
   - Triệt tiêu 100% 4 nguyên nhân gây tụt FPS trong báo cáo RCA EVAD.
   - Component nặng bắt buộc hỗ trợ prop hiệu năng (`perf`, `lazy` / `unmountOnHide`, `virtualizeThreshold`, `disableHover`, `disableMotion`) và `contain: layout style paint`.
5. **Song ngữ & Offline-First:**
   - Toàn bộ font chữ (`Be Vietnam Pro` + fallback hệ thống nội bộ cho monospace), SVG pixel icons (`crispEdges`) và tài nguyên chạy 100% offline, không gọi CDN ngoài.
   - Không hardcode bất kỳ chuỗi hiển thị nào (`"All"`, `"Clear"`, `"Search..."`, `"Close"`, `"Loading..."`) trong component; toàn bộ qua `CobhamUiI18n` context (kèm gói mặc định `vi` và `en`) và props ghi đè.

### Non-Goals (Ngoài phạm vi Phase 1)
- **Không chỉnh sửa mã nguồn của các repo hiện có** (`cobham-hub`, `cobham-voice-app`, `anyconvert`, `cobham-quiz`, `cobham-toolkit-OD`, `workflowhub-v3`, `cobham-docs`, `cobhamdev91`). Việc nâng cấp từng repo sang dùng `cobham-ui-kit` (và viết adapter mỏng nếu cần cho `workflowhub-v3`) thuộc các đợt tích hợp sau.
- **Không xây dựng wrapper `@cobham/ui-react`** trong Phase 1 (ứng dụng React vẫn có thể dùng CSS core từ `@cobham/ui-core` nếu muốn).
- **Không thiết kế giao diện cho các kit khác ngoài `pixel`** trong Phase 1 (chỉ dựng sẵn kiến trúc registry đa-kit và test thử bằng một stub/smoke-test nội bộ để chứng minh khả năng mở rộng).
- **Không nhúng các engine đồ họa 3D hoặc sơ đồ quá nặng (`three`, `mermaid`, audio codec)** vào bundle của `@cobham/ui-vue` — `DiagramFrame` chỉ cung cấp khung pixel/loading/zoom + slot cho consumer tự gắn sơ đồ khi cần.

### Anti-Goals (Cấm kỵ)
- **Tuyệt đối không dùng `::-webkit-scrollbar` hoặc `*::-webkit-scrollbar`** ở bất kỳ file CSS nào trong `@cobham/ui-core` hay `@cobham/ui-vue`.
- **Tuyệt đối không dùng universal selector `*` trong `@media (prefers-reduced-motion: reduce)`** hay selector rò rỉ ra DOM của app chủ (`body *`, `html *`).
- **Tuyệt đối không gắn `MutationObserver` toàn cây `document.body` (`subtree: true`)** trong helper JS của theme engine.
- **Tuyệt đối không áp `linear-gradient` lặp hoặc `box-shadow` 3–4 tầng** lên container cuộn nhanh, danh sách dài, hoặc khi `perf="lite"` đang bật.
- **Tuyệt đối không render `v-html` chưa qua `DOMPurify` sanitize** trong `MarkdownPreview` hoặc bất kỳ component nào.
- **Tuyệt đối không dùng font bitmap pixel (`Handjet`...) cho nội dung dài tiếng Việt có dấu**, và không vi phạm độ tương phản WCAG AA (`>= 4.5:1` cho văn bản thường, `>= 3:1` cho thành phần đồ họa/icon lớn) ở bất kỳ preset nào.
- **Tuyệt đối không hardcode mã màu hex trong file `.vue` hay chuỗi văn bản cố định không qua i18n/props.**

---

## 3. Ràng Buộc Kỹ Thuật (Constraints)

1. **Tương thích Stack & Runtime Hệ Sinh Thái Cobham:**
   - Vue `^3.5.0`, TypeScript `^5.8.0`, Tailwind CSS `v4`, `reka-ui` `^2.2.0` / `^2.3.0`, `class-variance-authority`, `tailwind-merge`, `clsx`, `lucide-vue-next`.
   - Môi trường chạy thực tế hiện có **`node v24.22.3`**, **`npm 11.19.1`**, và **`bun 1.4.2`** (`pnpm` không cài sẵn trên hệ thống). Cấu trúc workspace bắt buộc dùng chuẩn `package.json#workspaces` tương thích đồng thời **`npm` và `bun`**.
2. **Đóng gói thuần tĩnh & CSP-safe:**
   - `packages/core` xuất đầy đủ CSS thuần (`dist/core.css`, `dist/kits/pixel.css`, `dist/bundles/pixel-standalone.css`), font pack tách riêng (`dist/fonts.css`), và runtime helper nhỏ gọn (`dist/bundles/theme-runtime.iife.js`) để môi trường không chạy Node/Vite (như `cobham-toolkit-OD` Go `//go:embed`) sử dụng được ngay.
   - Không dùng `eval`, `new Function`, inline `<style>` tải từ mạng ngoài.
3. **Chuẩn Kỹ Thuật `AGENTS.md`:**
   - Single Source of Truth (mọi token, hằng số perf, z-index, icon keys tập trung ở module nguồn duy nhất).
   - 100% JSDoc cho tất cả type, interface, props, emits, composables và hàm export.
   - Tài liệu thiết kế & kế hoạch trong repo mới lưu theo chuẩn WorkflowHub (`contexts/specs/...`, `contexts/plan/...`, tiêu đề `# <Title>` dòng 1, không YAML frontmatter).
   - Mọi tính năng và cam kết hiệu năng đều có unit test (Vitest) và kiểm tra DOM/CSS thực tế trên trình duyệt headless (Playwright Chromium).

---

## 4. Các Phương Án Kiến Trúc Đã Cân Nhắc (Approaches)

| Phương án | Mô tả | Đánh đổi | Quyết định |
|---|---|---|---|
| **1. Monorepo 2 tầng (`@cobham/ui-core` thuần CSS/Tokens + `@cobham/ui-vue` dùng `reka-ui` + `apps/workbench`)** | Tách lõi CSS/tokens/icon/theme-registry khỏi Vue 3 để vừa xuất file CSS tĩnh cho `cobham-toolkit-OD`, vừa cung cấp component Vue 3 đạt chuẩn a11y qua `reka-ui` và workbench đo FPS tại chỗ. | Thiết lập cấu trúc monorepo đa package ban đầu công phu hơn, nhưng giữ 1 nguồn sự thật cho toàn bộ hệ sinh thái và kế thừa đúng stack sẵn có của `workflowhub-v3` & `cobham-quiz`. | **Đã chọn (Approach 1)** |
| **2. Monorepo 2 tầng nhưng Vue tự viết tay 100% (Zero Headless Dependency)** | Tự code toàn bộ focus trap, portal, collision positioning, keyboard arrow navigation cho Dialog/Select/DropdownFilter/Tooltip/Tabs thay vì dùng `reka-ui`. | Giảm 1 dependency ngoài, nhưng phải tự gánh khối lượng test accessibility và edge-case khổng lồ trong khi các repo Cobham đã chọn `reka-ui`. | Loại bỏ |
| **3. Copy-Paste Registry (`shadcn-style` CLI sinh code vào từng repo)** | Lưu mẫu file và copy thẳng vào từng repo app để app tự sở hữu code. | Sửa cục bộ nhanh, nhưng khi vá lỗi FPS hoặc thêm theme preset/kit mới phải đi cập nhật thủ công cả 5–6 repo, đi ngược mục tiêu đồng bộ tập trung. | Loại bỏ |

---

## 5. Thiết Kế Chi Tiết Hệ Thống (The How)

### 5.1. Cấu trúc Monorepo, Workspace & Đóng gói Phân phối (`cobham-ui-kit/`)

> **[Builder Call #1 — Vị trí Repo & Đóng gói Phân phối]:**
> - Đặt repository tại `/home/cobhamap91/Projects/cobham-ui-kit` (nhất quán với các thư mục dự án khác dưới `~/Projects/`, tài liệu lưu tại `contexts/specs/...` và `contexts/plan/...`).
> - Dùng chuẩn **`npm`/`bun` `workspaces`** trong `package.json` gốc thay cho `pnpm-workspace.yaml` vì hệ thống hiện chỉ có `node`, `npm`, `bun`.
> - Để giải quyết cả 3 kịch bản cài đặt cho các repo Private/Docker sau này (không bị gãy `workspace:*` dưới `npm`/`bun`), Phase 1 cung cấp sẵn script `scripts/pack-release.mjs` thực hiện: build `packages/core` & `packages/vue`, thay thế phụ thuộc `@cobham/ui-core` từ workspace sang phiên bản semver thực trước khi chạy `npm pack`, tạo ra cặp `.tgz` chuẩn cùng `SHA256SUMS` (có thể gắn lên GitHub Release / `cobham-releases`, publish GitHub Packages `@cobhamdev91/*`, hoặc link trực tiếp từ `file:` local).

```text
cobham-ui-kit/
├── AGENTS.md
├── package.json                  # Standard npm/bun workspaces ("packages/*", "apps/*")
├── scripts/
│   └── pack-release.mjs          # Build + rewrite workspace ref + npm pack .tgz + pack smoke test
├── contexts/
│   ├── specs/
│   └── plan/
├── packages/
│   ├── core/                     # @cobham/ui-core — Framework-agnostic CSS, Tokens, Theme Registry, Pixel Icons
│   │   ├── package.json
│   │   ├── src/
│   │   │   ├── css/
│   │   │   │   ├── base.css      # Reset an toàn (scope .cb-root / token vars), typography stacks, .cb-scroll, .cb-contain
│   │   │   │   ├── primitives.css# .cb-surface, .cb-card, .cb-btn, .cb-input, .cb-badge, .cb-progress, .cb-alert...
│   │   │   │   ├── perf.css      # Quy tắc [data-cb-perf="full|balanced|lite"] & .cb-perf-* overrides
│   │   │   │   ├── fonts.css     # @font-face Be Vietnam Pro (.woff2 nội bộ — tách riêng khỏi pixel-standalone.css)
│   │   │   │   └── kits/
│   │   │   │       └── pixel/
│   │   │   │           ├── index.css
│   │   │   │           ├── cyber-dark.css
│   │   │   │           ├── cyber-light.css
│   │   │   │           ├── gba-cream.css
│   │   │   │           └── retro-studio.css
│   │   │   ├── tokens/           # TS definitions: ThemePresetMeta, KitDefinition, PerfLevel, ZIndex, Spacing
│   │   │   ├── theme/            # applyThemeState, registerKit, registerThemePreset, persistence helper (zero MutationObserver)
│   │   │   ├── icons/            # PIXEL_ICON_SPRITES (16x16 / 24x24 PixelRect[] + SVG string renderer cho non-Vue)
│   │   │   └── index.ts
│   │   └── dist/                 # ESM + .d.ts + core.css + kits/pixel.css + fonts.css + bundles/{pixel-standalone.css, theme-runtime.iife.js}
│   ├── vue/                      # @cobham/ui-vue — Vue 3 + Reka UI + CVA + Tailwind v4 components
│   │   ├── package.json          # Exports: ".", "./style.css", "./tailwind-preset.css", "./markdown", "./kanban", "./charts"
│   │   ├── src/
│   │   │   ├── styles/           # entry.css + tailwind-preset.css (additive --color-cb-* @theme, không đè --color-*)
│   │   │   ├── provider/         # CobhamUiProvider, i18n (vi/en), useTheme, usePerf, useCobhamI18n
│   │   │   ├── composables/      # useFloatingPosition, useVirtualSlice, useRovingFocus, useDisclosure, useDialogLayer
│   │   │   ├── components/
│   │   │   │   ├── foundations/  # Surface, Panel, Divider, SectionHeader, ScrollArea, PixelIcon, MonoValue, Kbd
│   │   │   │   ├── actions/      # Button, IconButton, ButtonGroup, SegmentedControl, SplitButton, DropdownMenu, CopyButton, RefreshButton
│   │   │   │   ├── forms/        # Input, SearchInput, PasswordInput, NumberInput, Textarea, Select, Combobox, DropdownFilter, ListSortDropdown, TagInput, HotkeyInput, Checkbox, RadioGroup, RadioCard, Switch, Slider, DropZone, FilePicker, FormField, Fieldset, EditableText
│   │   │   │   ├── layout/       # AppShell, Sidebar, Topbar, BottomNav, SplitPane, RightPanel, PageHeader, DetailActionFooter, Toolbar, FloatingBar, Grid, Stack
│   │   │   │   ├── data/         # Card, StatCard, MediaCard, Accordion, Tabs, DataTable, VirtualList, TreeView, SettingRow, KeyValueList, Badge, StatusDot, Chip, Avatar, AppIconBadge, AgentAvatar, Timeline, EntityHistoryTimeline, EntityLinksPanel, CommentThread, LogConsole, ShortcutList, SegmentedBar, Meter, QrMatrixFrame
│   │   │   │   ├── navigation/   # Breadcrumb, Pagination, Stepper, CommandPalette, TocNav
│   │   │   │   ├── feedback/     # Modal, ConfirmModal, Drawer, Popover, Tooltip, ContextMenu, Toast, ToastContainer, Alert, Banner, ProgressBar, Spinner, BrandMiniLoader, WorkflowPulseIndicator, TaskTray, Skeleton, EmptyState, ErrorState
│   │   │   │   ├── markdown/     # Subpath ./markdown: MarkdownEditor, MarkdownPreview (marked + dompurify), CodeBlock, DiagramFrame
│   │   │   │   ├── kanban/       # Subpath ./kanban: KanbanBoard (drag-drop tích hợp sẵn + column states + perf mode)
│   │   │   │   └── charts/       # Subpath ./charts: ChartCard, PixelBarChart, PixelTrendChart, PixelDonutChart (SVG thuần theo tokens)
│   │   │   └── index.ts
│   │   └── dist/
└── apps/
    └── workbench/                # Showcase tương tác + Theme/Kit/Perf Switcher + FPS Stress Lab
```

### 5.2. Styling SSOT & Kiến trúc 3 Trục `Kit × Theme Preset × Performance Level`

> **[Builder Call #2 — Styling SSOT giữa `@cobham/ui-core` và `@cobham/ui-vue`]:**
> - Toàn bộ diện mạo (màu nền, viền thép, double-bevel, bo góc `0px`, stepped hover/press, `[data-cb-perf]` overrides) đặt tập trung ở **`@cobham/ui-core`** thông qua các lớp semantic **`.cb-*`** và biến CSS **`--cb-*`** (chỉ một nguồn chân lý duy nhất — không viết lặp lại rule pixel art bằng utility Tailwind trong Vue).
> - `@cobham/ui-vue` ghép lớp `.cb-*` từ `core` + `cva` variants + utility Tailwind chỉ cho layout/spacing (`flex`, `gap`, `p-*`), kèm `tailwind-merge` có cấu hình an toàn để người dùng truyền `class="..."` ghi đè không bị xung đột.
> - `@cobham/ui-vue` xuất đồng thời `dist/style.css` (dùng ngay không cần cấu hình) **và** `dist/tailwind-preset.css` dùng namespace cộng thêm (`--color-cb-panel`, `--color-cb-primary`...) — **tuyệt đối không chiếm quyền tên phổ thông như `--color-card` hay `--color-primary`** để các app hiện tại (`workflowhub-v3`, `cobham-hub`, `cobham-voice-app`) cài vào không bị vỡ giao diện cũ khi nâng cấp từng phần.

1. **Selector Scoping & Khả năng nhúng độc lập (`Scope Safety`):**
   - Thuộc tính `data-cb-kit`, `data-cb-theme`, `data-cb-perf` gắn trên `<html>` (cho app standalone) **hoặc** trên container cục bộ `.cb-scope` (cho nhúng đè DOM ngoài như `cobham-toolkit-OD`).
   - Mọi CSS rule trong `@cobham/ui-core` chỉ target `.cb-*` hoặc `[data-cb-theme="..."]`; **không bao giờ** đặt selector thẻ trần toàn cục (`body`, `button`, `*`).

2. **Font Offline & Standalone Bundle cho Môi trường Không Dùng Node:**
   > **[Builder Call #4 — Đóng gói Font `Be Vietnam Pro` & JS Helper thuần]:**
   > - `packages/core/dist/bundles/pixel-standalone.css` **không** nhúng `@font-face` tương đối hoặc base64 `.woff2` (tránh lỗi 404, phình bộ nhớ inject hay bị host CSP `font-src` chặn trên EVAD); thay vào đó dùng chuỗi font fallback offline an toàn `"Be Vietnam Pro", "Segoe UI", "Roboto", "Noto Sans", system-ui, sans-serif` + `ui-monospace`.
   > - Các app Vue/Wails đầy đủ có thể import thêm `@cobham/ui-core/fonts.css` (chứa `.woff2` `Be Vietnam Pro` đóng gói sẵn trong `dist/fonts/`) để hiển thị đồng nhất trên mọi HĐH kể cả khi máy không cài font.
   > - `packages/core` xuất thêm `dist/bundles/theme-runtime.iife.js` (~3–4 KB, zero `MutationObserver`) cung cấp `window.CobhamUITheme` (`setTheme`, `setKit`, `setPerf`, `BroadcastChannel` sync và `renderPixelIconSvg`) để `cobham-toolkit-OD` có thể dùng thẳng khi tích hợp.

3. **Hệ Semantic CSS Tokens chuẩn (SSOT cho mọi Kit & Preset):**
   - **Surfaces:** `--cb-bg-stage`, `--cb-bg-deep`, `--cb-bg-panel`, `--cb-bg-header`, `--cb-bg-card`, `--cb-bg-hover`, `--cb-bg-active`.
   - **Borders & Bevel:** `--cb-border-steel`, `--cb-border-hi`, `--cb-border-lo`, `--cb-radius: 0px`.
   - **Typography & Ink:** `--cb-text`, `--cb-text-bright`, `--cb-muted`, `--cb-dim`, `--cb-font-sans`, `--cb-font-mono`.
   - **Semantic Accents (`primary`, `info`, `warn`, `danger`, `neutral`):** mỗi vai trò có cặp rõ ràng:
     - Nút/nhãn nền đặc (`--cb-<role>-solid`, `--cb-<role>-solid-fg`, `--cb-<role>-border`)
     - Nút/nhãn nền dịu (`--cb-<role>-bg`, `--cb-<role>-fg`, `--cb-<role>-border`)
     - Bắt buộc **mọi cặp `solid/solid-fg` và `bg/fg`** đều đạt **WCAG AA >= 4.5:1**.
   - **Chart Tokens:** `--cb-chart-1` → `--cb-chart-6`, `--cb-chart-grid`, `--cb-chart-axis`.
   - **Shadows, Grid & Scrollbar:** `--cb-shadow-panel`, `--cb-shadow-card`, `--cb-shadow-btn`, `--cb-shadow-dialog`, `--cb-grid-line-color`, `--cb-grid-size: 8px`, `--cb-scroll-thumb`, `--cb-scroll-track`.

4. **Bảng màu 4 Theme Preset của Kit `pixel` (Phase 1 — Đã kiểm chứng WCAG AA >= 4.5:1):**
   > **[Builder Call #3 — Khắc phục tương phản `cyber-light`]:** Điều chỉnh nhóm màu đặc của `cyber-light` về thang `700` (`#047857`, `#0369a1`, `#be123c`) cho nút đặc chữ trắng (`>= 5.4:1`), và dùng chữ tối `#0f1c33` trên nền vàng `#f59e0b` (`8.32:1` — thống nhất quy tắc với `gba-cream`), giữ `#059669` / `#0284c7` / `#d97706` làm màu viền/biểu đồ lớn (`>= 3:1`) cùng các nền dịu `#d1fae5`/`#065f46`, `#e0f2fe`/`#0369a1`, `#fef3c7`/`#92400e`.

   - **`cyber-dark` (`color-scheme: dark`, mặc định):** Stage `#060b14`, Deep `#080d17`, Panel `#0e1626`, Card `#111c30`, Header `#132038`, Border `#33507a` / Hi `#5b82b8` / Lo `#04070e`, Text `#e6f0ff`, Muted `#8fa8cc`; Accents nền dịu giữ chuẩn `16-Bit Cyber Arcade Grid` (`#0d3a2c`/`#34f59a`, `#0b2d3f`/`#38bdf8`, `#2b1d07`/`#fbbf24`, `#2b1521`/`#fda4af`).
   - **`cyber-light` (`color-scheme: light` — Cyber Daylight):** Stage `#ebf1fa`, Deep `#e2ebf6`, Panel `#ffffff`, Card `#f8fbff`, Header `#dfe8f5`, Border `#33507a` / Hi `#ffffff` / Lo `#203452`, Text `#0f1c33`, Muted `#3b5274`; Solid (`#047857`/`#ffffff`, `#0369a1`/`#ffffff`, `#f59e0b`/`#0f1c33`, `#be123c`/`#ffffff`); Soft (`#d1fae5`/`#065f46`, `#e0f2fe`/`#0369a1`, `#fef3c7`/`#92400e`, `#ffe4e6`/`#9f1239`).
   - **`gba-cream` (`color-scheme: light` — GBA Warm Parchment):** Stage `#f6f1dc`, Deep `#e7dec0`, Panel `#fffdf5`, Card `#fffdf5`, Header `#e7dec0`, Border `#1e293b` / Hi `#ffffff` / Lo `#1e293b`, Text `#1e293b`, Muted `#475569`; Solid (`#15803d`/`#ffffff`, `#2563eb`/`#ffffff`, `#f59e0b`/`#1e293b`, `#dc2626`/`#ffffff`); Soft (`#dcfce7`/`#14532d`, `#dbeafe`/`#1e3a8a`, `#fef3c7`/`#78350f`, `#fee2e2`/`#991b1b`).
   - **`retro-studio` (`color-scheme: light` — Retro Workstation Studio):** Stage `#dfe4ea`, Deep `#cfd7e3`, Panel `#f3f5f8`, Card `#f8fafc`, Header `#cfd7e3`, Border `#2d3748` / Hi `#ffffff` / Lo `#1f2937`, Text `#111827`, Muted `#374151`; Solid (`#0f766e`/`#ffffff`, `#4338ca`/`#ffffff`, `#f59e0b`/`#111827`, `#b91c1c`/`#ffffff`); Soft (`#ccfbf1`/`#115e59`, `#e0e7ff`/`#3730a3`, `#ffedd5`/`#9a3412`, `#fee2e2`/`#991b1b`).

5. **Theme Registry & Khả năng Scale nhiều Kit / Mode:**
   - `registerKit(kitMeta)` & `registerThemePreset(kitId, presetMeta)`: Lưu danh sách kit/preset cùng metadata (`id`, `labelKey`, `colorScheme: 'dark' | 'light'`, `swatchColors`).
   - Helper `resolveThemeState()` cho phép từng app cấu hình `allowedKits`, `allowedThemes`, `defaultKit`, `defaultTheme`, `defaultPerf`, đồng bộ `localStorage` hoặc callback lưu ngoài (như `BindingThemeWrite`), và đồng bộ nhiều cửa sổ qua `BroadcastChannel` — **không** dùng `MutationObserver`.

### 5.3. Kiến trúc Hiệu Năng & Props Kiểm Soát Render Nặng (RCA-Driven)

1. **4 Quy tắc Cứng ở Tầng CSS (`packages/core`):**
   - **Composited Scrolling:** Chỉ dùng `scrollbar-width: thin; scrollbar-color: var(--cb-scroll-thumb) var(--cb-scroll-track);` trên lớp `.cb-scroll`. Cấm `::-webkit-scrollbar*`.
   - **Targeted Reduced Motion:** `@media (prefers-reduced-motion: reduce)` chỉ áp dụng lên lớp tường minh `.cb-motion, .cb-btn, .cb-card, .cb-tab, .cb-pulse, .cb-skeleton` — **cấm `*`**.
   - **Layer Isolation:** Các bề mặt động/overlay (`Modal`, `Drawer`, `Toast`, `Popover`, `Tooltip`, `DropdownFilter` menu, `VirtualList` row, floating `Toolbar` / HUD) mặc định có `contain: layout style paint;`.
   - **Zero Global DOM Observer:** `@cobham/ui-core` và `@cobham/ui-vue` tuyệt đối không đăng ký `MutationObserver` trên `document.body`.

2. **3 Mức Hiệu Năng (`perf`: `full` | `balanced` | `lite`):**
   - **`full`:** Bật lưới `linear-gradient` `8px` trên Stage và Dialog tĩnh, viền thép 2 lớp + shadow pixel (`4px 4px 0` / `6px 6px 0`), hiệu ứng nhấn lún `1–2px`, animation step.
   - **`balanced`:** Chỉ giữ lưới pixel trên Stage ngoài cùng (gỡ gradient khỏi bên trong Panel cuộn, Card lặp, Table), gộp shadow thành 1 lớp (`2px 2px 0`), tắt hover translate trên Card/Row trong danh sách dài.
   - **`lite` (Chế độ Render Nhẹ — dành cho WebGL Overlay như `cobham-toolkit-OD`, danh sách 1000+ item, máy cấu hình yếu/VDI):** Tắt 100% `linear-gradient`, thu gọn `box-shadow` đa tầng về viền `2px` phẳng sắc nét, tắt hoàn toàn CSS transition / hover lift / shimmer / pulse animation, và ép `contain: layout style paint`.

3. **Props Hiệu Năng trên Vue Components (`@cobham/vue`):**
   - **Prop chung `perf?: 'inherit' | 'full' | 'balanced' | 'lite'`:** Thiết lập ở `CobhamUiProvider` (toàn app) **hoặc ghi đè cục bộ** trên bất kỳ nhánh component nào.
   - **Prop vòng đời DOM (`lazy` / `unmountOnHide` / `destroyOnClose`):** `Accordion`/`Collapsible` mặc định `lazy: true` (có tùy chọn `keepAlive`), `Tabs` hỗ trợ `unmountOnHide`, `Modal`/`Drawer`/`RightPanel` mặc định `destroyOnClose: true`.
   - **Prop ảo hóa & giới hạn DOM (`virtualize`, `virtualizeThreshold`, `maxVisibleRows`):** `VirtualList`, `DataTable`, `DropdownFilter` & `Combobox` tự bật virtual windowing khi số dòng vượt ngưỡng (`virtualizeThreshold`, mặc định `100`).
   - **`Tooltip`:** Dùng **1 `TooltipProvider` chia sẻ** ở root + prop `disabled` hoặc fallback native `title` trong bảng nhiều cột.

### 5.4. Danh Mục Component Đầy Đủ, API Sạch & Chi Tiết Wave 1–3 (`packages/vue`)

Toàn bộ API được thiết kế **sạch sẽ, nhất quán, trung lập cho cả hệ sinh thái** (`DropdownFilter`, `ListSortDropdown`, `Modal`, `ConfirmModal`, `Drawer`, `DataTable`, `Divider`, `BrandMiniLoader`, `WorkflowPulseIndicator`), không mang tên hoặc global hook đặc thù của riêng repo nào.

1. **Wave 1 — Foundations, Theme Engine, Actions & Core Forms (~41 components):**
   - **Foundations:** `CobhamUiProvider`, `Surface`, `Panel`, `Divider`, `SectionHeader`, `ScrollArea`, `PixelIcon`, `MonoValue`, `Kbd`.
   - **Actions:** `Button`, `IconButton`, `ButtonGroup`, `SegmentedControl`, `CopyButton`, `RefreshButton`.
   - **Core Forms:** `FormField`, `Fieldset`, `Input`, `SearchInput`, `PasswordInput`, `NumberInput`, `Textarea`, `Checkbox`, `RadioGroup`, `RadioCard`, `Switch`, `Slider`.
   - **Core Display & Feedback:** `Card`, `Badge`, `StatusDot`, `Chip`, `Accordion`, `Tabs`, `Alert`, `Banner`, `ProgressBar`, `Spinner`, `EmptyState`, `ErrorState`, `Skeleton`.

2. **Wave 2 — Filtering, Overlays, Layout Shell & Data Views (~30 components):**
   - **Filtering & Advanced Inputs:** `Select`, `Combobox`, `DropdownFilter` (single/multi-select, `searchable`, `searchThreshold`, `maxVisibleRows`, `virtualizeThreshold`, option `count` + `variant`, summary count badge, `All`/`Clear` action), `ListSortDropdown`, `SplitButton`, `DropdownMenu`, `TagInput`, `HotkeyInput`, `DropZone`, `FilePicker`, `EditableText`.
   - **Overlays:** `Modal` (kèm `useDialogLayer` stack management nội bộ sạch sẽ), `ConfirmModal`, `Drawer`, `Popover`, `Tooltip`, `ContextMenu`, `Toast`, `ToastContainer`.
   - **Layout & Navigation:** `AppShell`, `Sidebar`, `Topbar`, `BottomNav`, `PageHeader`, `DetailActionFooter` (slot/footer chuẩn không hack DOM teleport đặc thù), `Toolbar`, `FloatingBar`, `Breadcrumb`, `Pagination`, `Stepper`.
   - **Data Basics:** `SettingRow`, `KeyValueList`, `Avatar`, `AppIconBadge`, `StatCard`, `MediaCard`.

3. **Wave 3 — Advanced Workspace Widgets, Subpaths Chạy Ngay & Workbench FPS Lab:**
   - **High-Scale & Productivity Widgets (gói chính):** `VirtualList`, `DataTable` (sort, selection, pagination, responsive card mode, virtualized mode), `TreeView`, `LogConsole`, `TaskTray`, `SplitPane`, `RightPanel` (normal/wide width, detail/create/edit modes, dirty guard), `CommandPalette`, `TocNav`, `EntityHistoryTimeline`, `EntityLinksPanel`, `CommentThread`, `AgentAvatar`, `ShortcutList`, `BrandMiniLoader`, `WorkflowPulseIndicator`, `SegmentedBar`, `Meter`, `QrMatrixFrame`.
   - **Subpaths đóng gói sẵn tính năng chạy ngay (`tree-shakeable`):**
     > **[Builder Call #5 — Kiến trúc Wave 3 Ready-to-Run mà không phình bundle lõi]:** Tách thành 3 subpath exports riêng trong `@cobham/ui-vue` để vừa **chạy ngay 100%** khi import, vừa giữ bundle `@cobham/ui-vue` chính cực nhẹ cho app không dùng:
     - **`@cobham/ui-vue/markdown` (`MarkdownEditor`, `MarkdownPreview`, `CodeBlock`, `DiagramFrame`):** Tích hợp sẵn `marked` + `dompurify` (bắt buộc sanitize mọi HTML đầu ra) + highlight cú pháp gọn (`highlight.js/lib/core` với bộ ngôn ngữ phổ biến và khả năng đăng ký thêm ngôn ngữ), kèm hook/prop `resolveImageSrc`, mention renderer và slot trong `DiagramFrame`.
     - **`@cobham/ui-vue/kanban` (`KanbanBoard`):** Tích hợp sẵn kéo-thả mượt (dùng `sortablejs` như `cobham-quiz` hoặc Pointer/HTML5 DnD thống nhất), hỗ trợ cột, badge đếm/WIP, sự kiện di chuyển thẻ, phân trang/load-more theo cột và tự tắt animation khi `perf="lite"`.
     - **`@cobham/ui-vue/charts` (`ChartCard`, `PixelBarChart`, `PixelTrendChart`, `PixelDonutChart`):** Tự dựng bằng **SVG thuần** sắc nét phong cách pixel (zero thư viện chart nặng bên ngoài), ăn trực tiếp token `--cb-chart-1..6` để tự đổi màu theo cả 4 preset Sáng/Tối, hỗ trợ tooltip hover chia sẻ và slot tùy chỉnh.
   - **`apps/workbench`:**
     - Component Catalog tương tác cho toàn bộ ~100 components qua cả 4 preset (`cyber-dark`, `cyber-light`, `gba-cream`, `retro-studio`) và 3 mức `perf` (`full`/`balanced`/`lite`).
     - **FPS & Paint Stress Harness:** Đo tự động bằng Playwright Chromium (scroll 1,000 card, `DataTable` 2,000 dòng, `DropdownFilter` 500 mục, mở modal/accordion chồng lên WebGL canvas 80k points) và assert kiểm tra zero `::-webkit-scrollbar`, zero `*` reduced-motion, bound DOM node count.

### 5.5. Hợp đồng i18n & Accessibility

- `CobhamUiProvider` nhận `locale` (`"vi"` mặc định | `"en"` | custom) và `messages` (cho phép ghép với `vue-i18n` sẵn có hoặc dùng bộ dịch tích hợp gọn nhẹ).
- Mọi nhãn mặc định (`all`, `clear`, `searchPlaceholder`, `close`, `confirm`, `cancel`, `empty`, `loading`, `sortLabel`, `noResults`...) đều tra qua helper `useCobhamI18n()` và cho phép ghi đè qua prop trên từng component.
- Đảm bảo WCAG AA (`>= 4.5:1`), `:focus-visible` `2px` pixel outline, keyboard arrow navigation & focus trap qua `reka-ui`.

---

## 6. Phần Giao cho Người Lập Kế Hoạch & Triển Khai (Left to the Builder)

- Lựa chọn bundler chi tiết cho `packages/core` và `packages/vue` (`vite` library mode + `vite-plugin-dts` hoặc `tsdown` tương thích `npm`/`bun`).
- Thuật toán cụ thể của composable virtual scrolling nhẹ trong `VirtualList`, `DataTable` và `DropdownFilter` (chiều cao cố định / ước lượng, overscan window).
- Tập tọa độ sprite `PixelRect[]` (16×16 / 24×24) mở rộng từ 12 icon gốc của `cobham-quiz` sang đầy đủ bộ icon điều hướng, bộ lọc, media, tài liệu, hệ thống.
- Cấu trúc chi tiết các trang demo và bộ thu thập metric (`requestAnimationFrame` frame time, Chromium tracing / DOM count) trong `apps/workbench`.
