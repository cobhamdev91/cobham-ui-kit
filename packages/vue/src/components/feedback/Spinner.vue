<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the stepped pixel {@link Spinner}.
 */
export interface SpinnerProps {
  /** Spinner size preset. */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Accessible status label overriding i18n `loading`. */
  label?: string;
  /** Performance override (`lite` disables continuous rotation). */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<SpinnerProps>(), {
  size: 'md',
  perf: 'inherit',
});

const { t } = useCobhamI18n();
const { isLite, perfClass } = usePerf(() => props.perf);

const sizePx = computed(() => {
  switch (props.size) {
    case 'xs':
      return 12;
    case 'sm':
      return 16;
    case 'lg':
      return 28;
    case 'md':
    default:
      return 20;
  }
});
</script>

<template>
  <span
    role="status"
    :aria-label="label ?? t('loading')"
    :class="cn('inline-flex items-center justify-center', perfClass, props.class)"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      :width="sizePx"
      :height="sizePx"
      shape-rendering="crispEdges"
      :class="isLite ? undefined : 'cb-spinner'"
      aria-hidden="true"
    >
      <rect x="6" y="1" width="4" height="2" fill="currentColor" />
      <rect x="11" y="3" width="2" height="2" fill="currentColor" opacity="0.85" />
      <rect x="13" y="6" width="2" height="4" fill="currentColor" opacity="0.7" />
      <rect x="11" y="11" width="2" height="2" fill="currentColor" opacity="0.5" />
      <rect x="6" y="13" width="4" height="2" fill="currentColor" opacity="0.35" />
      <rect x="3" y="11" width="2" height="2" fill="currentColor" opacity="0.2" />
    </svg>
  </span>
</template>

