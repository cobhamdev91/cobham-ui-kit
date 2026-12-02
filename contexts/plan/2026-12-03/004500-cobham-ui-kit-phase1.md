# Cobham UI Kit Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the standalone `cobham-ui-kit` monorepo (`@cobham/ui-core`, `@cobham/ui-vue`, `apps/workbench`) delivering the extensible `Kit × Theme Preset × Performance Level` architecture, full Pixel Art kit (`cyber-dark`, `cyber-light`, `gba-cream`, `retro-studio`), ~96 clean ecosystem-neutral Vue 3 components across 3 waves plus tree-shakeable `./markdown`, `./kanban`, `./charts` subpaths, and automated Chromium FPS/WCAG verification.

**Architecture:** Two-layer separation: `@cobham/ui-core` owns all framework-agnostic semantic CSS (`.cb-*`, `--cb-*`, `data-cb-kit`, `data-cb-theme`, `data-cb-perf`), Pixel SVG sprite data, theme registry, and standalone CSS/IIFE bundles for non-Node embedders; `@cobham/ui-vue` builds accessible Vue 3 + TypeScript + Tailwind CSS v4 components atop `reka-ui`, `class-variance-authority`, and `tailwind-merge` with explicit `perf`, `lazy`, and `virtualizeThreshold` controls and zero hardcoded copy (`vi`/`en` i18n).

**Tech Stack:** Node v24 (`npm` / `bun` workspaces), TypeScript 5.8+, Vue 3.5+, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), `reka-ui`, `lucide-vue-next`, `class-variance-authority`, `tailwind-merge`, `clsx`, `marked`, `dompurify`, `highlight.js`, `sortablejs`, `@fontsource/be-vietnam-pro`, Vitest + `@vue/test-utils` + `happy-dom`, ESLint 10, Playwright + Google Chrome.

**Spec:** [contexts/specs/2026-12-03/004300-cobham-ui-kit-design.md](contexts/specs/2026-12-03/004300-cobham-ui-kit-design.md)

## Global Constraints

- Vue `^3.5.0`, TypeScript `^5.8.0`, Tailwind CSS `v4`, `reka-ui` `^2.2.0`, `npm`/`bun` `package.json#workspaces` (no `pnpm` requirement).
- Zero `::-webkit-scrollbar` or `*::-webkit-scrollbar` anywhere in `@cobham/ui-core`, `@cobham/ui-vue`, or `apps/workbench` (use `scrollbar-width: thin; scrollbar-color: ...` on `.cb-scroll` only).
- Zero universal `*` selectors in `@media (prefers-reduced-motion: reduce)` or host-leaking CSS rules (`body *`, `html *`).
- Zero `MutationObserver` on `document.body` inside theme runtime or Vue helpers.
- `contain: layout style paint` on dynamic/floating/virtualized surfaces (`Modal`, `Drawer`, `Toast`, `Popover`, `Tooltip`, `DropdownFilter`, `VirtualList`, `DataTable` rows, `Toolbar`).
- Zero `linear-gradient` grid backgrounds or multi-layer `box-shadow` stacks when `perf="lite"` is active, and zero repeating gradients on scrolling/repeated list items in `balanced`/`lite`.
- Zero `v-html` without `DOMPurify` sanitization; zero external CDN/font/network requests; zero `Handjet` font on Vietnamese body prose; zero raw hex colors inside `.vue` files; zero hardcoded user-facing copy outside `vi`/`en` i18n & props.
- 100% JSDoc on all exported types, interfaces, props, emits, composables, and functions (`AGENTS.md` §7).
- WCAG AA contrast `>= 4.5:1` for all `solid`/`solid-fg`, `bg`/`fg`, and text/surface pairs across `cyber-dark`, `cyber-light`, `gba-cream`, `retro-studio`.

## Review Focus

- SSR / non-DOM runtimes (`typeof window === 'undefined'`), missing `localStorage`, or disabled `BroadcastChannel`: `resolveThemeState` and `applyThemeState` must degrade cleanly without throwing (tested in Task 2).
- Scoped container embedding (`.cb-scope` without mutating host `<html>` + `teleportTo` inside `.cb-scope`): CSS variables, `[data-cb-perf]` overrides, and `Modal`/`Popover`/`DropdownFilter` portals must remain styled inside `.cb-scope` (tested in Task 3 & Task 8).
- Empty (`0`), single (`1`), and huge (`5,000+`) item collections plus dynamic search narrowing in `VirtualList`, `DataTable`, `DropdownFilter`, `Combobox`: scroll offsets clamp cleanly and rendered DOM nodes remain bounded (tested in Task 4, Task 7, Task 9).
- Untrusted Markdown XSS payloads (`<script>`, `onerror=`, `javascript:` href/src, unsafe data URIs) in `MarkdownPreview` & `MarkdownEditor`: stripped cleanly via `DOMPurify` + URI validator (tested in Task 10).
- Nested `perf` subtree overrides (`perf="lite"` inside a `perf="full"` shell) and WCAG AA `>= 4.5:1` contrast across every preset: verified programmatically in unit tests and Chromium runtime (tested in Task 2, Task 4, Task 11).

---

### Task 1: Monorepo Workspace, Tooling, ESLint & Static Quality Gates

**Files:**
- Create: `package.json`
- Create: `tsconfig.base.json`
- Create: `eslint.config.mjs`
- Create: `scripts/lint-static.mjs`
- Create: `packages/core/package.json`
- Create: `packages/vue/package.json`
- Create: `apps/workbench/package.json`
- Test: `scripts/__tests__/workspace.spec.mjs`

**Interfaces:**
- Consumes: none
- Produces: workspace root scripts (`build`, `typecheck`, `lint`, `test`), `tsconfig.base.json`, ESLint flat config, and `scripts/lint-static.mjs` enforcing zero `::-webkit-scrollbar`, zero `prefers-reduced-motion` `*` wildcard, zero external CDN URLs, and zero raw hex literals inside `packages/vue/src/**/*.vue`.

- [ ] **Step 1: Write failing static lint & workspace structure test**

Create `scripts/__tests__/workspace.spec.mjs` verifying `scripts/lint-static.mjs` flags a fixture containing `::-webkit-scrollbar`, `prefers-reduced-motion` `*`, raw `#fff` inside a `.vue` string, and passes clean fixtures.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test scripts/__tests__/workspace.spec.mjs`
Expected: FAIL because `scripts/lint-static.mjs` does not exist yet.

- [ ] **Step 3: Create root `package.json`, package manifests, `tsconfig.base.json`, `eslint.config.mjs`, and `scripts/lint-static.mjs`**

Implement `npm`/`bun` compatible `workspaces: ["packages/*", "apps/*"]`, install dependencies (`vue`, `reka-ui`, `lucide-vue-next`, `class-variance-authority`, `tailwind-merge`, `clsx`, `@tailwindcss/vite`, `@vitejs/plugin-vue`, `tailwindcss`, `typescript`, `vue-tsc`, `vite`, `vitest`, `@vue/test-utils`, `happy-dom`, `eslint`, `@eslint/js`, `eslint-plugin-vue`, `typescript-eslint`, `globals`, `marked`, `dompurify`, `@types/dompurify`, `highlight.js`, `sortablejs`, `@types/sortablejs`, `@fontsource/be-vietnam-pro`, `playwright`), and implement `scripts/lint-static.mjs` with `--strict` checks.

- [ ] **Step 4: Run test & baseline lint to verify pass**

Run: `node --test scripts/__tests__/workspace.spec.mjs && node scripts/lint-static.mjs`
Expected: PASS (exit 0).

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json tsconfig.base.json eslint.config.mjs scripts/ packages/*/package.json apps/workbench/package.json
git commit -m "chore: scaffold monorepo workspaces, toolchain, and static lint gates"
```

---

### Task 2: `@cobham/ui-core` — Tokens, 4 WCAG-Verified Pixel Presets, Multi-Kit Registry, Theme Engine & Pixel Sprites

**Files:**
- Create: `packages/core/package.json` (update with exports & scripts)
- Create: `packages/core/tsconfig.json`
- Create: `packages/core/vitest.config.ts`
- Create: `packages/core/src/tokens/types.ts`
- Create: `packages/core/src/tokens/constants.ts`
- Create: `packages/core/src/tokens/pixelPresets.ts`
- Create: `packages/core/src/theme/registry.ts`
- Create: `packages/core/src/theme/runtime.ts`
- Create: `packages/core/src/icons/pixelSprites.ts`
- Create: `packages/core/src/icons/renderSvg.ts`
- Create: `packages/core/src/i18n/messages.ts`
- Create: `packages/core/src/index.ts`
- Test: `packages/core/src/__tests__/contrast.spec.ts`
- Test: `packages/core/src/__tests__/registry.spec.ts`
- Test: `packages/core/src/__tests__/runtime.spec.ts`
- Test: `packages/core/src/__tests__/icons.spec.ts`

**Interfaces:**
- Consumes: Task 1 workspace setup
- Produces:
  - Types: `KitId`, `ThemePresetId`, `ColorScheme`, `PerfLevel`, `ThemePresetMeta`, `KitMeta`, `ThemeState`, `ThemeApplyOptions`, `PixelIconName`, `PixelRect`, `CobhamLocale`, `CobhamMessages`
  - Functions: `registerKit`, `registerThemePreset`, `getRegisteredKits`, `getThemePresets`, `resolveThemeState`, `applyThemeState`, `subscribeThemeSync`, `renderPixelIconSvg`, `calculateContrastRatio`, `DEFAULT_MESSAGES_VI`, `DEFAULT_MESSAGES_EN`

- [ ] **Step 1: Write failing tests for contrast, registry, SSR-safe runtime, and pixel icons**

Write `contrast.spec.ts` asserting every `text/bg`, `muted/bg`, `solid/solidFg`, and `softFg/softBg` pair in `PIXEL_THEME_PRESETS` (`cyber-dark`, `cyber-light`, `gba-cream`, `retro-studio`) has `calculateContrastRatio(...) >= 4.5`; `registry.spec.ts` testing registering a second kit & custom preset + `allowedKits`/`allowedThemes` filtering; `runtime.spec.ts` testing `typeof window === 'undefined'`, corrupt `localStorage` fallback, `.cb-scope` target vs `document.documentElement`, `BroadcastChannel` cross-tab sync, and guaranteeing zero `MutationObserver` registration; `icons.spec.ts` testing crisp `shape-rendering="crispEdges"` SVG serialization for 24+ icons.

- [ ] **Step 2: Run tests to verify failure**

Run: `npm --workspace=@cobham/ui-core test`
Expected: FAIL (modules missing).

- [ ] **Step 3: Implement tokens, 4 WCAG-verified presets, registry, runtime, expanded 16x16 pixel sprites, and i18n message packs**

Ensure every preset hex matches the spec (`cyber-dark`, `cyber-light` with `#047857`/`#0369a1`/`#f59e0b`+`#0f1c33`/`#be123c`, `gba-cream`, `retro-studio`), include `--cb-chart-1..6`, `--cb-scroll-thumb/track`, and JSDoc on every exported symbol.

- [ ] **Step 4: Run tests and typecheck to verify pass**

Run: `npm --workspace=@cobham/ui-core test && npm --workspace=@cobham/ui-core run typecheck`
Expected: PASS (all unit tests & contrast checks green).

- [ ] **Step 5: Commit**

```bash
git add packages/core/
git commit -m "feat(core): add theme registry, WCAG-verified pixel presets, runtime engine, icons, and i18n"
```

---

### Task 3: `@cobham/ui-core` — GPU-Safe CSS Architecture, Standalone Bundles & IIFE Build

**Files:**
- Create: `packages/core/src/css/base.css`
- Create: `packages/core/src/css/primitives.css`
- Create: `packages/core/src/css/perf.css`
- Create: `packages/core/src/css/fonts.css`
- Create: `packages/core/src/css/kits/pixel/index.css`
- Create: `packages/core/src/css/kits/pixel/cyber-dark.css`
- Create: `packages/core/src/css/kits/pixel/cyber-light.css`
- Create: `packages/core/src/css/kits/pixel/gba-cream.css`
- Create: `packages/core/src/css/kits/pixel/retro-studio.css`
- Create: `packages/core/src/bundles/theme-runtime-iife.ts`
- Create: `packages/core/scripts/build-core.mjs`
- Create: `packages/core/vite.config.ts`
- Test: `packages/core/src/__tests__/cssAudit.spec.ts`

**Interfaces:**
- Consumes: Task 2 tokens, presets, and `theme/runtime.ts` + `icons/renderSvg.ts`
- Produces:
  - Built package artifacts in `packages/core/dist/`:
    - `index.js`, `index.d.ts`
    - `core.css`, `kits/pixel.css`, `fonts.css`, `fonts/*.woff2`
    - `bundles/pixel-standalone.css` (CSP-safe, zero `@font-face` relative URLs, zero CDN)
    - `bundles/theme-runtime.iife.js` (exposes `window.CobhamUITheme`)
  - Semantic `.cb-*` classes supporting both `html[data-cb-kit="pixel"]` and `.cb-scope[data-cb-kit="pixel"]`, plus `[data-cb-perf="full|balanced|lite"]` and `.cb-perf-lite` subtree overrides.

- [ ] **Step 1: Write failing CSS audit & bundle output test (`cssAudit.spec.ts`)**

Test that built CSS artifacts exist, contain `[data-cb-theme="cyber-dark"]`, `cyber-light`, `gba-cream`, `retro-studio`, `.cb-scope`, `.cb-perf-lite`, `contain: layout style paint`, `scrollbar-width: thin`, and contain ZERO `::-webkit-scrollbar`, ZERO `@media (prefers-reduced-motion: reduce) { *`, ZERO external `http://`/`https://` URLs, and that `pixel-standalone.css` omits `@font-face` while `fonts.css` + `theme-runtime.iife.js` work cleanly (`CobhamUITheme.applyThemeState` runs in `vm`).

- [ ] **Step 2: Run test to verify failure**

Run: `npm --workspace=@cobham/ui-core test -- cssAudit`
Expected: FAIL (`dist/bundles/pixel-standalone.css` missing).

- [ ] **Step 3: Implement core CSS files, 4 pixel preset stylesheets, IIFE runtime wrapper, and build script**

Author `base.css`, `primitives.css` (`.cb-surface`, `.cb-panel`, `.cb-card`, `.cb-dialog`, `.cb-btn*`, `.cb-input`, `.cb-badge*`, `.cb-tab*`, `.cb-progress*`, `.cb-alert*`, `.cb-dropdown*`, `.cb-table*`, `.cb-tooltip`, `.cb-toast`, `.cb-accordion*`), `perf.css` (`balanced` & `lite` stripping gradients/multi-shadows/transitions + forcing `contain: layout style paint`), copy `@fontsource/be-vietnam-pro` woff2 subsets into `dist/fonts/` for `fonts.css`, bundle `pixel-standalone.css`, and build `theme-runtime.iife.js` + ESM/dts.

- [ ] **Step 4: Build `@cobham/ui-core` and run full core test suite**

Run: `npm --workspace=@cobham/ui-core run build && npm --workspace=@cobham/ui-core test`
Expected: PASS (all core tests + CSS audit green).

- [ ] **Step 5: Commit**

```bash
git add packages/core/
git commit -m "feat(core): add GPU-safe CSS primitives, 4 pixel themes, perf layers, and standalone bundles"
```

---

### Task 4: `@cobham/ui-vue` — Provider, i18n, Composables, Styling Entry & Foundations

**Files:**
- Create: `packages/vue/tsconfig.json`
- Create: `packages/vue/vite.config.ts`
- Create: `packages/vue/vitest.config.ts`
- Create: `packages/vue/src/styles/entry.css`
- Create: `packages/vue/src/styles/tailwind-preset.css`
- Create: `packages/vue/src/lib/cn.ts`
- Create: `packages/vue/src/provider/context.ts`
- Create: `packages/vue/src/provider/CobhamUiProvider.vue`
- Create: `packages/vue/src/provider/useTheme.ts`
- Create: `packages/vue/src/provider/usePerf.ts`
- Create: `packages/vue/src/provider/useCobhamI18n.ts`
- Create: `packages/vue/src/composables/useDisclosure.ts`
- Create: `packages/vue/src/composables/useDialogLayer.ts`
- Create: `packages/vue/src/composables/useFloatingPosition.ts`
- Create: `packages/vue/src/composables/useRovingFocus.ts`
- Create: `packages/vue/src/composables/useVirtualSlice.ts`
- Create: `packages/vue/src/components/foundations/{Surface,Panel,Divider,SectionHeader,ScrollArea,PixelIcon,MonoValue,Kbd}.vue`
- Test: `packages/vue/src/__tests__/providerAndFoundations.spec.ts`

**Interfaces:**
- Consumes: `@cobham/ui-core` tokens, theme runtime, sprites, i18n
- Produces: `CobhamUiProvider`, `useTheme`, `usePerf`, `useCobhamI18n`, `useDialogLayer`, `useFloatingPosition`, `useRovingFocus`, `useVirtualSlice`, `cn`, and 8 Foundation components with `perf?: PerfProp` subtree override.

- [ ] **Step 1: Write failing tests for provider, subtree `perf` overrides, i18n, `useVirtualSlice`, `useDialogLayer`, and foundations**

Verify `CobhamUiProvider` binds `data-cb-kit/theme/perf` (both `root` target and scoped `.cb-scope` div), nested `perf="lite"` overrides parent `perf="full"`, `useCobhamI18n` switches `vi` ↔ `en` & merges custom overrides, `useVirtualSlice` handles `0`, `1`, and `10000` items with clamped offsets, and `PixelIcon`/`Surface`/`Panel`/`Divider`/`SectionHeader`/`ScrollArea`/`MonoValue`/`Kbd` render properly.

- [ ] **Step 2: Run tests to verify failure**

Run: `npm --workspace=@cobham/ui-vue test -- providerAndFoundations`
Expected: FAIL.

- [ ] **Step 3: Implement provider, composables, Tailwind v4 additive preset, and foundation components**

Wrap root in `TooltipProvider` from `reka-ui` inside `CobhamUiProvider` for shared single-instance tooltip management. Add full JSDoc on props and exported composables.

- [ ] **Step 4: Run tests and typecheck to verify pass**

Run: `npm --workspace=@cobham/ui-vue test -- providerAndFoundations && npm --workspace=@cobham/ui-vue run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/vue/
git commit -m "feat(vue): add CobhamUiProvider, composables, additive Tailwind preset, and foundation components"
```

---

### Task 5: `@cobham/ui-vue` Wave 1A — Actions & Core Display/Feedback

**Files:**
- Create: `packages/vue/src/components/actions/{Button,IconButton,ButtonGroup,SegmentedControl,CopyButton,RefreshButton}.vue`
- Create: `packages/vue/src/components/data/{Card,Badge,StatusDot,Chip,Accordion,AccordionItem,Tabs}.vue`
- Create: `packages/vue/src/components/feedback/{Alert,Banner,ProgressBar,Spinner,EmptyState,ErrorState,Skeleton}.vue`
- Test: `packages/vue/src/__tests__/actionsAndDisplay.spec.ts`

**Interfaces:**
- Consumes: Task 4 provider, `usePerf`, `useCobhamI18n`, `.cb-*` classes, `reka-ui` (`TabsRoot`, `TabsList`, `TabsTrigger`, `TabsContent`)
- Produces: 6 Action components, 7 Core Display components (`Accordion` default `lazy: true` + optional `keepAlive`, `Tabs` with `box`/`pill`/`underline` + `unmountOnHide`), and 7 Core Feedback components.

- [ ] **Step 1: Write failing tests for Actions, Accordion, Tabs, Card, and Feedback components**

Test Button variants/loading/disabled/`perf="lite"`, `CopyButton` HTTP fallback + copied feedback from i18n, `SegmentedControl` keyboard navigation, `Card` `elevation="flat"|"bevel"` & `disableHover`, `Accordion` lazy unmount when closed vs `keepAlive`, `Tabs` switching & `unmountOnHide`, `ProgressBar` stepped warning/danger thresholds, `EmptyState`/`ErrorState` actions.

- [ ] **Step 2: Run tests to verify failure**

Run: `npm --workspace=@cobham/ui-vue test -- actionsAndDisplay`
Expected: FAIL.

- [ ] **Step 3: Implement all 20 Wave 1A components**

Ensure zero hardcoded text (e.g., `CopyButton`, `EmptyState`, `ErrorState`, `Banner` read i18n keys with prop overrides) and `contain: layout style paint` on interactive/repeated components.

- [ ] **Step 4: Run tests to verify pass**

Run: `npm --workspace=@cobham/ui-vue test -- actionsAndDisplay && npm --workspace=@cobham/ui-vue run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/vue/src/
git commit -m "feat(vue): add Wave 1A actions, accordion, tabs, cards, and core feedback"
```

---

### Task 6: `@cobham/ui-vue` Wave 1B — Core Forms & Controls

**Files:**
- Create: `packages/vue/src/components/forms/{FormField,Fieldset,Input,SearchInput,PasswordInput,NumberInput,Textarea,Checkbox,RadioGroup,RadioCard,Switch,Slider}.vue`
- Test: `packages/vue/src/__tests__/formsCore.spec.ts`

**Interfaces:**
- Consumes: Task 4 provider/i18n/perf, `reka-ui` (`CheckboxRoot`, `RadioGroupRoot`, `SwitchRoot`, `SliderRoot`)
- Produces: 12 accessible Core Form components with uniform error/hint/required ARIA wiring and `perf` props.

- [ ] **Step 1: Write failing tests for all 12 Core Form components**

Verify `FormField` `aria-describedby` + error display, `SearchInput` clear button & i18n placeholder, `PasswordInput` visibility toggle, `NumberInput` min/max/step clamping on blur & button clicks, `Checkbox` `indeterminate`, `RadioGroup` & `RadioCard`, `Switch` toggle, `Slider` numeric bounds & keyboard update.

- [ ] **Step 2: Run tests to verify failure**

Run: `npm --workspace=@cobham/ui-vue test -- formsCore`
Expected: FAIL.

- [ ] **Step 3: Implement all 12 Core Form components**

Use `reka-ui` primitives where applicable (`Switch`, `Slider`, `Checkbox`, `RadioGroup`), bind CSS `.cb-input`/`.cb-switch`/`.cb-slider`, and keep zero raw hex values.

- [ ] **Step 4: Run tests to verify pass**

Run: `npm --workspace=@cobham/ui-vue test -- formsCore && npm --workspace=@cobham/ui-vue run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/vue/src/
git commit -m "feat(vue): add Wave 1B accessible pixel form controls"
```

---

### Task 7: `@cobham/ui-vue` Wave 2A — Filtering (`DropdownFilter`, `ListSortDropdown`, `Combobox`), Menus & Advanced Inputs

**Files:**
- Create: `packages/vue/src/components/actions/{SplitButton,DropdownMenu}.vue`
- Create: `packages/vue/src/components/forms/{Select,Combobox,DropdownFilter,ListSortDropdown,TagInput,HotkeyInput,DropZone,FilePicker,EditableText}.vue`
- Test: `packages/vue/src/__tests__/filteringInputs.spec.ts`

**Interfaces:**
- Consumes: Task 4 (`useFloatingPosition`, `useVirtualSlice`, `useCobhamI18n`), Task 5 (`Button`, `Badge`), Task 6 (`Input`)
- Produces: Ecosystem-neutral `DropdownFilter` (`options`, `modelValue`, `multiple`, `searchable`, `searchThreshold`, `maxVisibleRows`, `virtualizeThreshold`, `count`, `badgeVariant`, `allLabel`, `clearLabel`, `teleportTo`), `ListSortDropdown`, `Select`, `Combobox`, `SplitButton`, `DropdownMenu`, `TagInput` (keyword/regex chip mode), `HotkeyInput`, `DropZone`, `FilePicker`, `EditableText`.

- [ ] **Step 1: Write failing tests for `DropdownFilter`, `ListSortDropdown`, `Select`, `Combobox`, and advanced inputs**

Test single & multiple `DropdownFilter`, `searchThreshold` auto-search reveal, scroll reset when query filters options, `virtualizeThreshold` keeping rendered DOM options bounded when passed 500 options, `All`/`Clear` actions, keyboard `ArrowDown`/`Enter`/`Escape`, `ListSortDropdown` state emission, `TagInput` add/remove/mode toggle, `HotkeyInput` combo recording & conflict badge, `DropZone` dragover state & file drop emit, `EditableText` save/cancel.

- [ ] **Step 2: Run tests to verify failure**

Run: `npm --workspace=@cobham/ui-vue test -- filteringInputs`
Expected: FAIL.

- [ ] **Step 3: Implement filtering, menu, and advanced input components**

Implement `DropdownFilter` with clean `Teleport` (`disabled` or custom `teleportTo` to preserve `.cb-scope` CSS variables!), `contain: layout style paint`, `useVirtualSlice` above `virtualizeThreshold`, and full JSDoc.

- [ ] **Step 4: Run tests to verify pass**

Run: `npm --workspace=@cobham/ui-vue test -- filteringInputs && npm --workspace=@cobham/ui-vue run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/vue/src/
git commit -m "feat(vue): add Wave 2A DropdownFilter, ListSortDropdown, Combobox, and advanced inputs"
```

---

### Task 8: `@cobham/ui-vue` Wave 2B — Overlays, Layout Shell, Navigation & Data Basics

**Files:**
- Create: `packages/vue/src/components/feedback/{Modal,ConfirmModal,Drawer,Popover,Tooltip,ContextMenu,Toast,ToastContainer,toastStore.ts}`
- Create: `packages/vue/src/components/layout/{AppShell,Sidebar,Topbar,BottomNav,PageHeader,DetailActionFooter,Toolbar,FloatingBar,Grid,Stack}.vue`
- Create: `packages/vue/src/components/navigation/{Breadcrumb,Pagination,Stepper}.vue`
- Create: `packages/vue/src/components/data/{SettingRow,KeyValueList,Avatar,AppIconBadge,StatCard,MediaCard}.vue`
- Test: `packages/vue/src/__tests__/overlaysAndLayout.spec.ts`

**Interfaces:**
- Consumes: Task 4 (`useDialogLayer`, `usePerf`, `useCobhamI18n`), `reka-ui` (`DialogRoot`, `PopoverRoot`, `TooltipRoot`, `ContextMenuRoot`)
- Produces: 8 Overlay components + `useToast()` store, 10 Layout Shell components, 3 Navigation components, 6 Data Basics components.

- [ ] **Step 1: Write failing tests for Overlays, Layout Shell, Navigation, and Data Basics**

Verify `Modal`/`ConfirmModal` `destroyOnClose`, `Esc` + stack layer order via `useDialogLayer`, `teleportTo` honoring `.cb-scope`, `Drawer` placement (`left`/`right`/`top`/`bottom`), `Tooltip` native fallback when `perf="lite"` or `nativeFallback`, `ToastContainer` capped queue + auto-dismiss, `Sidebar` collapsible state, `DetailActionFooter` dirty indicator + save/cancel/delete events, `Pagination` page clamping, `Stepper` states, `StatCard`/`SettingRow`.

- [ ] **Step 2: Run tests to verify failure**

Run: `npm --workspace=@cobham/ui-vue test -- overlaysAndLayout`
Expected: FAIL.

- [ ] **Step 3: Implement Wave 2B overlays, layout, navigation, and basic data components**

Keep all overlay panels marked `contain: layout style paint` and free of `backdrop-filter: blur(...)`.

- [ ] **Step 4: Run tests to verify pass**

Run: `npm --workspace=@cobham/ui-vue test -- overlaysAndLayout && npm --workspace=@cobham/ui-vue run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/vue/src/
git commit -m "feat(vue): add Wave 2B overlays, app shell, navigation, and summary cards"
```

---

### Task 9: `@cobham/ui-vue` Wave 3A — High-Scale Virtualization (`VirtualList`, `DataTable`) & Productivity Workspace Widgets

**Files:**
- Create: `packages/vue/src/components/data/{VirtualList,DataTable,TreeView,LogConsole,TaskTray,Timeline,EntityHistoryTimeline,EntityLinksPanel,CommentThread,ShortcutList,AgentAvatar,SegmentedBar,Meter,QrMatrixFrame}.vue`
- Create: `packages/vue/src/components/layout/{SplitPane,RightPanel}.vue`
- Create: `packages/vue/src/components/navigation/{CommandPalette,TocNav}.vue`
- Create: `packages/vue/src/components/feedback/{BrandMiniLoader,WorkflowPulseIndicator}.vue`
- Test: `packages/vue/src/__tests__/wave3Workspace.spec.ts`

**Interfaces:**
- Consumes: Task 4 (`useVirtualSlice`, `usePerf`), Task 7 (`DropdownFilter`), Task 8 (`Modal`, `ConfirmModal`, `Pagination`, `Button`, `Badge`)
- Produces: 20 high-scale and productivity workspace components cleanly typed and documented.

- [ ] **Step 1: Write failing tests for `VirtualList`, `DataTable`, `RightPanel`, `CommandPalette`, `QrMatrixFrame`, and workspace widgets**

Test `VirtualList` with `5,000` items rendering only bounded DOM slice (`< 40` rows) and handling dynamic item count reduction cleanly; `DataTable` column sorting, row multi-selection, `virtualize`, and responsive card mode; `RightPanel` normal/wide width toggle + dirty unsaved confirm; `CommandPalette` search & shortcut execution; `QrMatrixFrame` declarative SVG rects (zero `v-html`); `TreeView`, `LogConsole`, `TaskTray`, `SegmentedBar`, `Meter`, `EntityHistoryTimeline`, `CommentThread`.

- [ ] **Step 2: Run tests to verify failure**

Run: `npm --workspace=@cobham/ui-vue test -- wave3Workspace`
Expected: FAIL.

- [ ] **Step 3: Implement all 20 Wave 3A components**

Ensure `VirtualList`, `DataTable`, and `LogConsole` apply `.cb-scroll` (`scrollbar-width: thin`) and `contain: layout style paint` per row.

- [ ] **Step 4: Run tests to verify pass**

Run: `npm --workspace=@cobham/ui-vue test -- wave3Workspace && npm --workspace=@cobham/ui-vue run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/vue/src/
git commit -m "feat(vue): add Wave 3A virtualized lists, DataTable, RightPanel, CommandPalette, and workspace widgets"
```

---

### Task 10: `@cobham/ui-vue` Wave 3B — Ready-to-Run Subpath Packages (`./markdown`, `./kanban`, `./charts`) & Full Library Build

**Files:**
- Create: `packages/vue/src/markdown/{MarkdownEditor,MarkdownPreview,CodeBlock,DiagramFrame}.vue`
- Create: `packages/vue/src/markdown/sanitize.ts`
- Create: `packages/vue/src/markdown/index.ts`
- Create: `packages/vue/src/kanban/{KanbanBoard.vue,types.ts,index.ts}`
- Create: `packages/vue/src/charts/{ChartCard,PixelBarChart,PixelTrendChart,PixelDonutChart}.vue`
- Create: `packages/vue/src/charts/{types.ts,index.ts}`
- Create: `packages/vue/src/index.ts`
- Test: `packages/vue/src/__tests__/subpathsAndBuild.spec.ts`

**Interfaces:**
- Consumes: `marked`, `dompurify`, `highlight.js/lib/core` + common languages, `sortablejs`, Wave 1–3 primitives, `--cb-chart-1..6`
- Produces: Multi-entry Vite build in `packages/vue/dist/` exporting `.`, `./style.css`, `./tailwind-preset.css`, `./markdown`, `./kanban`, `./charts` with full `.d.ts` files.

- [ ] **Step 1: Write failing tests for Markdown XSS sanitization, Kanban DnD, pure SVG Pixel Charts, and tree-shakeable entry separation**

Test `MarkdownPreview` sanitizes `<script>alert(1)</script>`, `<img onerror=alert(1)>`, `javascript:alert(1)` links, and respects custom `resolveImageSrc`; `MarkdownEditor` tab switch (Write/Preview) & formatting toolbar; `CodeBlock` copy button & highlighted language output; `DiagramFrame` zoom/reset + slot; `KanbanBoard` column count/WIP badge, `cardMove` event, column load-more, `perf="lite"`; `PixelBarChart`/`PixelTrendChart`/`PixelDonutChart` pure SVG geometry using `--cb-chart-*` CSS variables; verify root `packages/vue/src/index.ts` does NOT import `marked`/`dompurify`/`sortablejs`.

- [ ] **Step 2: Run tests to verify failure**

Run: `npm --workspace=@cobham/ui-vue test -- subpathsAndBuild`
Expected: FAIL.

- [ ] **Step 3: Implement `./markdown`, `./kanban`, `./charts`, root `src/index.ts`, and Vite multi-entry build**

Configure `packages/vue/vite.config.ts` with `build.lib.entry = { index, markdown, kanban, charts }` (externalizing `vue`, `reka-ui`, `lucide-vue-next`, `@cobham/ui-core` + optional bundling hygiene for subpath deps) + `vue-tsc --declaration --emitDeclarationOnly`.

- [ ] **Step 4: Build `@cobham/ui-vue` and run full `@cobham/ui-vue` suite**

Run: `npm --workspace=@cobham/ui-vue run build && npm --workspace=@cobham/ui-vue test && npm --workspace=@cobham/ui-vue run typecheck`
Expected: PASS (all tests pass, `dist/` outputs all 4 JS entries + `.d.ts` + `style.css` + `tailwind-preset.css`, and root `dist/index.js` contains zero `marked`/`dompurify` code).

- [ ] **Step 5: Commit**

```bash
git add packages/vue/
git commit -m "feat(vue): add ready-to-run markdown, kanban, charts subpaths and multi-entry library build"
```

---

### Task 11: `apps/workbench` — Interactive Showcase, Multi-Preset Switcher & Chromium FPS Stress Harness

**Files:**
- Create: `apps/workbench/index.html`
- Create: `apps/workbench/vite.config.ts`
- Create: `apps/workbench/tsconfig.json`
- Create: `apps/workbench/src/{main.ts,App.vue,style.css}`
- Create: `apps/workbench/src/pages/{CatalogPage.vue,ThemeMatrixPage.vue,PerfStressPage.vue}`
- Create: `apps/workbench/src/__tests__/workbench.spec.ts`
- Create: `apps/workbench/tests/e2e-perf.mjs`

**Interfaces:**
- Consumes: `@cobham/ui-core`, `@cobham/ui-vue` (`.`, `./markdown`, `./kanban`, `./charts`)
- Produces: Live interactive showcase app with Kit/Theme Preset (`cyber-dark`, `cyber-light`, `gba-cream`, `retro-studio`)/Perf (`full`, `balanced`, `lite`)/Locale (`vi`, `en`) switchers, plus automated headless Chromium Playwright verification script (`e2e-perf.mjs`).

- [ ] **Step 1: Write failing Workbench smoke test and Chromium FPS/Contrast verification script**

Create `workbench.spec.ts` checking theme/perf switching and Stress Page rendering (`1,000` card dataset, `2,000` table rows, `500` dropdown options), plus `tests/e2e-perf.mjs` launching `/usr/bin/google-chrome` via Playwright against Vite preview, switching through all 4 presets, opening `DropdownFilter`, `Accordion`, `Modal`, `MarkdownEditor`, `KanbanBoard`, `ChartCard`, asserting zero console/page errors, zero `::-webkit-scrollbar` computed rules, bounded DOM nodes under `VirtualList`, and measuring `full` vs `lite` frame time over an animated 80k-point WebGL/2D canvas stress scene.

- [ ] **Step 2: Run Workbench unit test to verify failure**

Run: `npm --workspace=apps/workbench test`
Expected: FAIL.

- [ ] **Step 3: Implement `apps/workbench` pages and Chromium e2e/FPS runner**

Wire `@cobham/ui-core/fonts.css` + `@cobham/ui-vue/style.css`, create interactive live controls in `App.vue` + 3 well-structured pages (`CatalogPage`, `ThemeMatrixPage`, `PerfStressPage`).

- [ ] **Step 4: Build & test Workbench (unit + live Chromium e2e/FPS check)**

Run: `npm --workspace=apps/workbench run build && npm --workspace=apps/workbench test && node apps/workbench/tests/e2e-perf.mjs`
Expected: PASS (all unit tests pass, Chromium stress harness passes with 0 console errors and verified `lite` perf mode gains).

- [ ] **Step 5: Commit**

```bash
git add apps/workbench/
git commit -m "feat(workbench): add interactive pixel component showcase and Chromium FPS stress harness"
```

---

### Task 12: Release Tarball Packager, Consumer Smoke Verification & GitHub CI

**Files:**
- Create: `scripts/pack-release.mjs`
- Create: `tests/pack-smoke.mjs`
- Create: `.github/workflows/ci.yml`
- Modify: `package.json` (wire root `pack:release`, `pack:check`, `test:e2e-perf`, `verify:all` scripts)

**Interfaces:**
- Consumes: Built `packages/core` and `packages/vue`
- Produces: Reproducible semver `.tgz` release tarballs (`cobham-ui-core-*.tgz`, `cobham-ui-vue-*.tgz`) + `SHA256SUMS` (with `workspace:*` cleanly resolved before `npm pack`), clean consumer install smoke test, and automated CI pipeline.

- [ ] **Step 1: Write failing pack smoke test (`tests/pack-smoke.mjs`)**

Test that `scripts/pack-release.mjs` emits valid `.tgz` archives + `SHA256SUMS`, installs both tarballs into an isolated temp Vite + Vue 3 + Tailwind v4 consumer app, imports `Button`, `DropdownFilter`, `Tabs`, `MarkdownPreview`, `KanbanBoard`, `ChartCard`, `@cobham/ui-vue/style.css`, and `vite build` succeeds cleanly.

- [ ] **Step 2: Run pack smoke test to verify failure**

Run: `node tests/pack-smoke.mjs`
Expected: FAIL (`scripts/pack-release.mjs` not implemented).

- [ ] **Step 3: Implement `scripts/pack-release.mjs`, `.github/workflows/ci.yml`, and root verification scripts**

Ensure `pack-release.mjs` builds packages, safely rewrites `@cobham/ui-core` dependency in a temp copy or restores `package.json` cleanly after `npm pack`, outputs `SHA256SUMS` in `release/`, and configures `.github/workflows/ci.yml` to run static lint, ESLint, typecheck, builds, unit tests, and pack smoke check.

- [ ] **Step 4: Run complete verification suite**

Run: `npm run verify:all` (running lint, typecheck, build, all workspace Vitest suites, `pack-smoke.mjs`, and `e2e-perf.mjs`)
Expected: PASS (exit 0 across all checks).

- [ ] **Step 5: Commit**

```bash
git add scripts/ tests/ .github/ package.json
git commit -m "chore: add semver tarball release packager, consumer smoke check, and GitHub CI"
```
