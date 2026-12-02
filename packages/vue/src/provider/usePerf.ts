import { computed, inject, provide, ref } from 'vue';
import {
  DEFAULT_PERF_LEVEL,
  type PerfLevel,
} from '@cobham/ui-core';
import {
  PERF_CTX_KEY,
  THEME_CTX_KEY,
  type PerfProp,
} from './context';

/**
 * Resolve the effective performance level for the current component subtree
 * and automatically propagate explicit overrides (`full | balanced | lite`) to descendants.
 *
 * @param propGetter Reactive accessor returning the component's `perf` prop.
 * @returns Effective `PerfLevel` ref, boolean `isLite` flag, and CSS subtree class.
 */
export function usePerf(propGetter?: () => PerfProp | undefined) {
  const parentPerf = inject(PERF_CTX_KEY, null);
  const themeCtx = inject(THEME_CTX_KEY, null);

  const inheritedPerf = computed<PerfLevel>(() => {
    if (parentPerf) return parentPerf.value;
    if (themeCtx) return themeCtx.state.value.perf;
    return DEFAULT_PERF_LEVEL;
  });

  const resolvedPerf = computed<PerfLevel>(() => {
    const raw = propGetter?.();
    if (!raw || raw === 'inherit') return inheritedPerf.value;
    return raw;
  });

  if (propGetter) {
    provide(PERF_CTX_KEY, resolvedPerf);
  }

  const isLite = computed(() => resolvedPerf.value === 'lite');
  const perfClass = computed(() => {
    const raw = propGetter?.();
    if (!raw || raw === 'inherit') return undefined;
    return `cb-perf-${raw}`;
  });

  return {
    resolvedPerf,
    isLite,
    perfClass,
    setLocalPerf: (next: PerfLevel) => {
      // Fallback helper only when invoked outside a component tree.
      if (!themeCtx) {
        const local = ref(next);
        return local.value;
      }
      themeCtx.setPerf(next);
      return next;
    },
  };
}

