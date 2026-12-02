<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the GPU-composited {@link ScrollArea} container (`scrollbar-width: thin`).
 */
export interface ScrollAreaProps {
  /** Optional CSS max-height constraint (e.g. `"320px"` or `"60vh"`). */
  maxHeight?: string;
  /** Axis overflow policy. */
  orientation?: 'vertical' | 'horizontal' | 'both';
  /** Override rendering performance level for this subtree. */
  perf?: PerfProp;
  /** Additional classes merged onto the scroll container. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<ScrollAreaProps>(), {
  orientation: 'vertical',
  perf: 'inherit',
});

const { perfClass } = usePerf(() => props.perf);

const overflowClass = computed(() => {
  switch (props.orientation) {
    case 'horizontal':
      return 'overflow-x-auto overflow-y-hidden';
    case 'both':
      return 'overflow-auto';
    case 'vertical':
    default:
      return 'overflow-y-auto overflow-x-hidden';
  }
});
</script>

<template>
  <div
    :class="cn('cb-scroll cb-contain', overflowClass, perfClass, props.class)"
    :style="maxHeight ? { maxHeight } : undefined"
  >
    <slot />
  </div>
</template>

