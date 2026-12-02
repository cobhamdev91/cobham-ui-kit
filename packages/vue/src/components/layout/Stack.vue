<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the flex {@link Stack} spacing helper.
 */
export interface StackProps {
  /** Stack main axis direction. */
  direction?: 'vertical' | 'horizontal';
  /** Gap spacing between child nodes. */
  gap?: 'xs' | 'sm' | 'md' | 'lg';
  /** Cross-axis alignment. */
  align?: 'start' | 'center' | 'end' | 'stretch';
  /** Main-axis justification. */
  justify?: 'start' | 'center' | 'end' | 'between';
  /** Wrap child elements when horizontal. */
  wrap?: boolean;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<StackProps>(), {
  direction: 'vertical',
  gap: 'sm',
  align: 'stretch',
  justify: 'start',
  wrap: false,
});

const GAP_MAP: Record<NonNullable<StackProps['gap']>, string> = {
  xs: 'gap-1',
  sm: 'gap-2',
  md: 'gap-4',
  lg: 'gap-6',
};

const ALIGN_MAP: Record<NonNullable<StackProps['align']>, string> = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
};

const JUSTIFY_MAP: Record<NonNullable<StackProps['justify']>, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
};
</script>

<template>
  <div
    :class="
      cn(
        'flex',
        direction === 'horizontal' ? 'flex-row' : 'flex-col',
        wrap ? 'flex-wrap' : undefined,
        GAP_MAP[gap],
        ALIGN_MAP[align],
        JUSTIFY_MAP[justify],
        props.class,
      )
    "
  >
    <slot />
  </div>
</template>

