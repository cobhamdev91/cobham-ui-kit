<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue';
import { TooltipProvider } from 'reka-ui';
import {
  applyThemeState,
  DEFAULT_KIT_ID,
  DEFAULT_PERF_LEVEL,
  DEFAULT_STORAGE_KEY,
  DEFAULT_SYNC_CHANNEL,
  DEFAULT_THEME_ID,
  getRegisteredKits,
  getThemePresets,
  resolveMessages,
  resolveThemeState,
  subscribeThemeSync,
  type CobhamLocale,
  type CobhamMessages,
  type KitId,
  type PerfLevel,
  type ThemePresetId,
  type ThemeState,
} from '@cobham/ui-core';
import { I18N_CTX_KEY, PERF_CTX_KEY, THEME_CTX_KEY, TOOLTIP_PROVIDER_CTX_KEY } from './context';
import { formatI18nMessage } from './useCobhamI18n';

/**
 * Root configuration provider supplying theme presets, performance level, shared tooltip context, and i18n.
 */
export interface CobhamUiProviderProps {
  /** Apply theme attributes to `document.documentElement` (`root`) or an isolated `.cb-scope` wrapper (`container`). */
  scope?: 'root' | 'container';
  /** Initial or controlled design kit identifier. */
  defaultKit?: KitId;
  /** Initial or controlled theme preset identifier. */
  defaultTheme?: ThemePresetId;
  /** Initial or controlled performance level. */
  defaultPerf?: PerfLevel;
  /** Restrict selectable kits for the host application. */
  allowedKits?: readonly KitId[];
  /** Restrict selectable theme presets for the host application. */
  allowedThemes?: readonly ThemePresetId[];
  /** Persist theme changes in `localStorage` under `storageKey`. */
  persist?: boolean;
  /** Custom `localStorage` key when `persist` is enabled. */
  storageKey?: string;
  /** BroadcastChannel name for syncing multiple windows or frames. */
  channelName?: string;
  /** Optional custom callback invoked whenever theme state persists (e.g. Go CDP/Wails binding). */
  onPersist?: (state: ThemeState) => void;
  /** Active locale (`"vi"` default or `"en"`). */
  locale?: CobhamLocale;
  /** Partial UI Kit dictionary overrides merged onto the active locale. */
  messages?: Partial<CobhamMessages>;
  /** Shared tooltip delay duration in milliseconds. */
  tooltipDelayMs?: number;
}

const props = withDefaults(defineProps<CobhamUiProviderProps>(), {
  scope: 'root',
  defaultKit: DEFAULT_KIT_ID,
  defaultTheme: DEFAULT_THEME_ID,
  defaultPerf: DEFAULT_PERF_LEVEL,
  persist: false,
  storageKey: DEFAULT_STORAGE_KEY,
  channelName: DEFAULT_SYNC_CHANNEL,
  locale: 'vi',
  tooltipDelayMs: 300,
});

const containerRef = ref<HTMLElement | null>(null);

const resolveOptions = computed(() => ({
  allowedKits: props.allowedKits,
  allowedThemes: props.allowedThemes,
  defaultKit: props.defaultKit,
  defaultTheme: props.defaultTheme,
  defaultPerf: props.defaultPerf,
  storageKey: props.storageKey,
  persist: props.persist,
  channelName: props.channelName,
  onPersist: props.onPersist,
}));

const state = ref<ThemeState>(
  resolveThemeState(
    {
      kit: props.defaultKit,
      theme: props.defaultTheme,
      perf: props.defaultPerf,
    },
    resolveOptions.value,
  ),
);

const activeLocale = ref<CobhamLocale>(props.locale);

watch(
  () => props.locale,
  (next) => {
    activeLocale.value = next;
  },
);

const providerSenderId = `cb-provider-${Math.random().toString(36).slice(2)}`;

function syncToDom(
  next: Partial<ThemeState>,
  shouldPersist = props.persist,
  shouldBroadcast = true,
): void {
  const target =
    props.scope === 'container'
      ? containerRef.value
      : typeof document !== 'undefined'
        ? document.documentElement
        : null;

  state.value = applyThemeState(
    { ...state.value, ...next },
    {
      ...resolveOptions.value,
      target,
      persist: shouldPersist,
      broadcast: shouldBroadcast && props.scope === 'root',
      senderId: providerSenderId,
    },
  );
}

watch(
  () => [props.defaultKit, props.defaultTheme, props.defaultPerf] as const,
  ([kit, theme, perf]) => {
    syncToDom({ kit, theme, perf }, false, false);
  },
);

const allowedKits = computed(() => {
  const registered = getRegisteredKits().map((k) => k.id);
  return props.allowedKits?.length
    ? registered.filter((id) => props.allowedKits?.includes(id))
    : registered;
});

const allowedThemes = computed(() => {
  const registered = getThemePresets(state.value.kit).map((p) => p.id);
  return props.allowedThemes?.length
    ? registered.filter((id) => props.allowedThemes?.includes(id))
    : registered;
});

const perfRef = computed<PerfLevel>(() => state.value.perf);
const mergedMessages = computed<CobhamMessages>(() =>
  resolveMessages(activeLocale.value, props.messages),
);

provide(THEME_CTX_KEY, {
  state,
  setKit: (kit) => syncToDom({ kit }),
  setTheme: (theme) => syncToDom({ theme }),
  setPerf: (perf) => syncToDom({ perf }),
  updateState: (next) => syncToDom(next),
  allowedKits,
  allowedThemes,
});

provide(PERF_CTX_KEY, perfRef);
provide(TOOLTIP_PROVIDER_CTX_KEY, true);

provide(I18N_CTX_KEY, {
  locale: activeLocale,
  messages: mergedMessages,
  setLocale: (loc) => {
    activeLocale.value = loc;
  },
  t: (key, params) => formatI18nMessage(mergedMessages.value[key], params),
});

let unsubscribeSync: (() => void) | null = null;

onMounted(() => {
  syncToDom(state.value, false, false);
  if (props.scope === 'root') {
    unsubscribeSync = subscribeThemeSync(
      (incoming) => {
        syncToDom(incoming, false, false);
      },
      props.channelName,
      { senderId: providerSenderId },
    );
  }
});

onBeforeUnmount(() => {
  unsubscribeSync?.();
  unsubscribeSync = null;
});
</script>

<template>
  <div
    v-if="scope === 'container'"
    ref="containerRef"
    class="cb-scope cb-root"
    :data-cb-kit="state.kit"
    :data-cb-theme="state.theme"
    :data-cb-perf="state.perf"
  >
    <TooltipProvider :delay-duration="tooltipDelayMs">
      <slot />
    </TooltipProvider>
  </div>
  <TooltipProvider v-else :delay-duration="tooltipDelayMs">
    <slot />
  </TooltipProvider>
</template>
