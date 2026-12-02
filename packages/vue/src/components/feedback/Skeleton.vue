<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the pixel loading {@link Skeleton} placeholder.
 */
export interface SkeletonProps {
  /** Explicit CSS width (e.g. `"100%"`, `"140px"`). */
  width?: string;
  /** Explicit CSS height (e.g. `"16px"`, `"4rem"`). */
  height?: string;
  /** Disable shimmer/pulse animation even outside `perf="lite"`. */
  staticMode?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<SkeletonProps>(), {
  width: '100%',
  height: '1rem',
  staticMode: false,
  perf: 'inherit',
});

const { isLite, perfClass } = usePerf(() => props.perf);
</script>

<template>
  <div
    aria-hidden="true"
    :class="
      cn(
        'cb-skeleton',
        staticMode || isLite ? 'animate-none!' : undefined,
        perfClass,
        props.class,
      )
    "
    :style="{ width, height }"
  />
</template>

