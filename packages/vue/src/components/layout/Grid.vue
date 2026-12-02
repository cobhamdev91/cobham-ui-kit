<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the responsive multi-column {@link Grid}.
 */
export interface GridProps {
  /** Column count on desktop screens. */
  cols?: 1 | 2 | 3 | 4 | 6;
  /** Gap scale between grid tracks. */
  gap?: 'xs' | 'sm' | 'md' | 'lg';
  /** Collapse gracefully to fewer columns on narrow viewports. */
  responsive?: boolean;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<GridProps>(), {
  cols: 3,
  gap: 'md',
  responsive: true,
});

const COLS_RESPONSIVE: Record<NonNullable<GridProps['cols']>, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
};

const COLS_FIXED: Record<NonNullable<GridProps['cols']>, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  6: 'grid-cols-6',
};

const GAP_MAP: Record<NonNullable<GridProps['gap']>, string> = {
  xs: 'gap-1.5',
  sm: 'gap-2.5',
  md: 'gap-4',
  lg: 'gap-6',
};
</script>

<template>
  <div :class="cn('grid', responsive ? COLS_RESPONSIVE[cols] : COLS_FIXED[cols], GAP_MAP[gap], props.class)">
    <slot />
  </div>
</template>

