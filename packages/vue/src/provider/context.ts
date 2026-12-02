import type { ComputedRef, InjectionKey, Ref } from 'vue';
import type {
  CobhamLocale,
  CobhamMessages,
  KitId,
  PerfLevel,
  ThemePresetId,
  ThemeState,
} from '@cobham/ui-core';

/** Component-level performance prop allowing inheritance or explicit subtree override. */
export type PerfProp = 'inherit' | PerfLevel;

/** Theme context exposed by `CobhamUiProvider` and `useTheme()`. */
export interface CobhamThemeContext {
  state: Readonly<Ref<ThemeState>>;
  setKit: (kit: KitId) => void;
  setTheme: (theme: ThemePresetId) => void;
  setPerf: (perf: PerfLevel) => void;
  updateState: (next: Partial<ThemeState>) => void;
  allowedKits: ComputedRef<KitId[]>;
  allowedThemes: ComputedRef<ThemePresetId[]>;
}

/** Internationalization context exposed by `CobhamUiProvider` and `useCobhamI18n()`. */
export interface CobhamI18nContext {
  locale: Readonly<Ref<CobhamLocale>>;
  messages: ComputedRef<CobhamMessages>;
  setLocale: (locale: CobhamLocale) => void;
  t: (key: keyof CobhamMessages, params?: Record<string, string | number>) => string;
}

/** Injection key supplying {@link CobhamThemeContext} down the component tree. */
export const THEME_CTX_KEY: InjectionKey<CobhamThemeContext> = Symbol('CobhamThemeContext');
/** Injection key supplying resolved subtree {@link PerfLevel}. */
export const PERF_CTX_KEY: InjectionKey<ComputedRef<PerfLevel>> = Symbol('CobhamPerfContext');
/** Injection key supplying active {@link CobhamI18nContext}. */
export const I18N_CTX_KEY: InjectionKey<CobhamI18nContext> = Symbol('CobhamI18nContext');
/** Injection key signaling an ancestor Reka UI `TooltipProvider` already wraps the tree. */
export const TOOLTIP_PROVIDER_CTX_KEY: InjectionKey<boolean> = Symbol('CobhamTooltipProvider');

