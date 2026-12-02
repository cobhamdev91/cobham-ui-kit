/**
 * Identifier of a registered design kit (for example `"pixel"` or future kits).
 */
export type KitId = string;

/**
 * Identifier of a theme preset within a kit (for example `"cyber-dark"`).
 */
export type ThemePresetId = string;

/**
 * Native browser color-scheme classification for a theme preset.
 */
export type ColorScheme = 'dark' | 'light';

/**
 * Performance level controlling rasterization, grid layers, shadows, and animations.
 */
export type PerfLevel = 'full' | 'balanced' | 'lite';

/**
 * Supported built-in locales for UI Kit primitives.
 */
export type CobhamLocale = 'vi' | 'en' | (string & {});

/**
 * Semantic accent color pair defining both solid fills and soft tinted badges/buttons.
 */
export interface SemanticRoleTokens {
  /** Solid background hex used for high-emphasis buttons/pills. */
  solid: string;
  /** Foreground hex used atop `solid` background (WCAG AA >= 4.5:1). */
  solidFg: string;
  /** Tinted surface hex used for soft badges, active tabs, and secondary buttons. */
  bg: string;
  /** Foreground hex used atop `bg` and panel surfaces (WCAG AA >= 4.5:1). */
  fg: string;
  /** Crisp border hex framing the role surface. */
  border: string;
}

/**
 * Complete semantic token set for a single theme preset.
 */
export interface ThemeTokenSet {
  bgStage: string;
  bgDeep: string;
  bgPanel: string;
  bgHeader: string;
  bgCard: string;
  bgHover: string;
  bgActive: string;
  borderSteel: string;
  borderHi: string;
  borderLo: string;
  radius: string;
  text: string;
  textBright: string;
  muted: string;
  dim: string;
  scrollThumb: string;
  scrollTrack: string;
  gridLineColor: string;
  chartPalette: readonly [string, string, string, string, string, string];
  roles: {
    primary: SemanticRoleTokens;
    info: SemanticRoleTokens;
    warn: SemanticRoleTokens;
    danger: SemanticRoleTokens;
    neutral: SemanticRoleTokens;
  };
}

/**
 * Localized label dictionary for a kit or preset.
 */
export interface LocalizedLabel {
  vi: string;
  en: string;
  [locale: string]: string;
}

/**
 * Registration metadata for a theme preset inside a kit.
 */
export interface ThemePresetMeta {
  id: ThemePresetId;
  kitId: KitId;
  label: LocalizedLabel;
  colorScheme: ColorScheme;
  swatchColors: readonly [string, string, string];
  tokens?: ThemeTokenSet;
}

/**
 * Registration metadata for a design kit.
 */
export interface KitMeta {
  id: KitId;
  label: LocalizedLabel;
  defaultTheme: ThemePresetId;
}

/**
 * Active runtime theme state across kit, theme preset, and performance axes.
 */
export interface ThemeState {
  kit: KitId;
  theme: ThemePresetId;
  perf: PerfLevel;
}

/**
 * Resolution constraints and storage adapters for resolving theme state.
 */
export interface ThemeResolveOptions {
  allowedKits?: readonly KitId[];
  allowedThemes?: readonly ThemePresetId[];
  defaultKit?: KitId;
  defaultTheme?: ThemePresetId;
  defaultPerf?: PerfLevel;
  storageKey?: string;
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null;
}

/**
 * Options for applying theme attributes to a DOM target and broadcasting changes.
 */
export interface ThemeApplyOptions extends ThemeResolveOptions {
  target?: HTMLElement | null;
  persist?: boolean;
  /** Whether to broadcast this change across windows/tabs (default `true`). */
  broadcast?: boolean;
  /** Optional explicit sender identifier used to filter same-instance BroadcastChannel echoes. */
  senderId?: string;
  channelName?: string;
  onPersist?: (state: ThemeState) => void;
}

/**
 * Single integer rectangle primitive within a 16x16 pixel sprite grid.
 */
export interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
  fill?: string;
  opacity?: number;
}

/**
 * Complete dictionary of user-visible labels consumed by `@cobham/ui-vue` components.
 */
export interface CobhamMessages {
  all: string;
  clear: string;
  searchPlaceholder: string;
  noResults: string;
  close: string;
  confirm: string;
  cancel: string;
  save: string;
  delete: string;
  loading: string;
  emptyTitle: string;
  emptyDescription: string;
  errorTitle: string;
  retry: string;
  copy: string;
  copied: string;
  refresh: string;
  sortLabel: string;
  sortDefault: string;
  selectedCount: string;
  itemsSelected: string;
  previous: string;
  next: string;
  pageOf: string;
  dropHint: string;
  dropBrowse: string;
  hotkeyPrompt: string;
  hotkeyClear: string;
  regexMode: string;
  keywordMode: string;
  addTagPlaceholder: string;
  expandPanel: string;
  collapsePanel: string;
  unsavedChangesTitle: string;
  unsavedChangesMessage: string;
  discardChanges: string;
  keepEditing: string;
  commandSearchPlaceholder: string;
  markdownWrite: string;
  markdownPreview: string;
  markdownSplit: string;
  zoomIn: string;
  zoomOut: string;
  zoomReset: string;
  showPassword: string;
  hidePassword: string;
  selectPlaceholder: string;
  rowsPerPage: string;
  noColumnsData: string;
  loadMore: string;
  replyPlaceholder: string;
}
