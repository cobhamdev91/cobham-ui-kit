import { computed, inject, ref } from 'vue';
import {
  applyThemeState,
  DEFAULT_KIT_ID,
  DEFAULT_PERF_LEVEL,
  DEFAULT_THEME_ID,
  getRegisteredKits,
  getThemePresets,
} from '@cobham/ui-core';
import { THEME_CTX_KEY, type CobhamThemeContext } from './context';

/**
 * Access the active theme state (`kit`, `theme`, `perf`) and mutation actions.
 * Works gracefully even when mounted outside `<CobhamUiProvider>`.
 *
 * @returns Reactive `CobhamThemeContext`.
 */
export function useTheme(): CobhamThemeContext {
  const ctx = inject(THEME_CTX_KEY, null);
  if (ctx) return ctx;

  const fallbackState = ref({
    kit: DEFAULT_KIT_ID,
    theme: DEFAULT_THEME_ID,
    perf: DEFAULT_PERF_LEVEL,
  });

  return {
    state: fallbackState,
    setKit: (kit) => {
      fallbackState.value = applyThemeState({ ...fallbackState.value, kit });
    },
    setTheme: (theme) => {
      fallbackState.value = applyThemeState({ ...fallbackState.value, theme });
    },
    setPerf: (perf) => {
      fallbackState.value = applyThemeState({ ...fallbackState.value, perf });
    },
    updateState: (next) => {
      fallbackState.value = applyThemeState({ ...fallbackState.value, ...next });
    },
    allowedKits: computed(() => getRegisteredKits().map((k) => k.id)),
    allowedThemes: computed(() => getThemePresets(fallbackState.value.kit).map((p) => p.id)),
  };
}

