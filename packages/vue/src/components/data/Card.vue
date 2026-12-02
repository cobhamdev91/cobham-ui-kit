<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the pixel {@link Card} container.
 */
export interface CardProps {
  /** Elevation style (`bevel` uses pixel drop shadow; `flat` omits shadow for dense grids). */
  elevation?: 'bevel' | 'flat';
  /** Enable interactive hover border/surface transition. */
  interactive?: boolean;
  /** Explicitly disable hover effects regardless of `interactive`. */
  disableHover?: boolean;
  /** Remove inner padding for custom media layouts. */
  flush?: boolean;
  /** Performance level override for this card subtree. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<CardProps>(), {
  elevation: 'bevel',
  interactive: false,
  disableHover: false,
  flush: false,
  perf: 'inherit',
});

const { isLite, perfClass } = usePerf(() => props.perf);

const rootClasses = computed(() =>
  cn(
    'cb-card flex flex-col',
    props.elevation === 'flat' || isLite.value ? 'cb-card-flat' : undefined,
    props.interactive && !props.disableHover && !isLite.value ? 'cb-card-interactive' : undefined,
    perfClass.value,
    props.class,
  ),
);
</script>

<template>
  <article :class="rootClasses">
    <div v-if="$slots.header" class="border-b-2 border-cb-border bg-cb-header px-3.5 py-2">
      <slot name="header" />
    </div>
    <div :class="flush ? 'flex-1' : 'flex-1 p-3.5'">
      <slot />
    </div>
    <div v-if="$slots.footer" class="border-t-2 border-cb-border bg-cb-deep px-3.5 py-2">
      <slot name="footer" />
    </div>
  </article>
</template>

