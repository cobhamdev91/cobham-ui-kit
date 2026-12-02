<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const badgeVariants = cva('cb-badge', {
  variants: {
    variant: {
      primary: 'cb-badge-primary',
      info: 'cb-badge-info',
      warn: 'cb-badge-warn',
      danger: 'cb-badge-danger',
      neutral: 'cb-badge-neutral',
    },
  },
  defaultVariants: {
    variant: 'neutral',
  },
});

/** CVA variant type extracted from {@link badgeVariants}. */
export type BadgeVariants = VariantProps<typeof badgeVariants>;

/**
 * Props accepted by the crisp pixel {@link Badge}.
 */
export interface BadgeProps {
  /** Semantic accent tone. */
  variant?: BadgeVariants['variant'];
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<BadgeProps>(), {
  variant: 'neutral',
});
</script>

<template>
  <span :class="cn(badgeVariants({ variant: props.variant }), props.class)">
    <slot />
  </span>
</template>

