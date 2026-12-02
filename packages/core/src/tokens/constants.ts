import type { KitId, PerfLevel, ThemePresetId } from './types';

/** Default design kit identifier. */
export const DEFAULT_KIT_ID: KitId = 'pixel';

/** Default theme preset identifier inside the Pixel kit. */
export const DEFAULT_THEME_ID: ThemePresetId = 'cyber-dark';

/** Default performance level across standalone apps. */
export const DEFAULT_PERF_LEVEL: PerfLevel = 'balanced';

/** Ordered list of supported performance levels. */
export const PERF_LEVELS: readonly PerfLevel[] = ['full', 'balanced', 'lite'] as const;

/** Default localStorage persistence key for theme state. */
export const DEFAULT_STORAGE_KEY = 'cobham.ui.theme.v1';

/** Default BroadcastChannel name for cross-window/iframe theme sync. */
export const DEFAULT_SYNC_CHANNEL = 'COBHAM_UI_THEME_CHANNEL';

/** DOM data attribute names applied onto `<html>` or `.cb-scope` containers. */
export const THEME_DATA_ATTRS = {
  kit: 'data-cb-kit',
  theme: 'data-cb-theme',
  perf: 'data-cb-perf',
} as const;

/** Central z-index layering scale shared by CSS and Vue overlays. */
export const Z_INDEX_SCALE = {
  base: 1,
  sticky: 20,
  sidebar: 30,
  floatingBar: 40,
  popover: 60,
  dropdown: 70,
  drawer: 80,
  modal: 90,
  toast: 110,
  tooltip: 120,
} as const;
