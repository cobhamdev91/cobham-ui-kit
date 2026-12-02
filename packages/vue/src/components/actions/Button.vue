<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import Spinner from '@/components/feedback/Spinner.vue';

const buttonVariants = cva('cb-btn', {
  variants: {
    variant: {
      primary: 'cb-btn-primary',
      'primary-soft': 'cb-btn-primary-soft',
      info: 'cb-btn-info',
      'info-soft': 'cb-btn-info-soft',
      warn: 'cb-btn-warn',
      'warn-soft': 'cb-btn-warn-soft',
      danger: 'cb-btn-danger',
      'danger-soft': 'cb-btn-danger-soft',
      secondary: 'cb-btn-secondary',
      ghost: 'cb-btn-ghost',
      link: 'cb-btn-link',
    },
    size: {
      xs: 'cb-btn-xs',
      sm: 'cb-btn-sm',
      md: 'cb-btn-md',
      lg: 'cb-btn-lg',
    },
  },
  defaultVariants: {
    variant: 'secondary',
    size: 'md',
  },
});

/** CVA variant type extracted from {@link buttonVariants}. */
export type ButtonVariants = VariantProps<typeof buttonVariants>;

/**
 * Props accepted by the tactile pixel {@link Button}.
 */
export interface ButtonProps {
  /** Visual variant matching semantic theme roles. */
  variant?: ButtonVariants['variant'];
  /** Button height and padding preset. */
  size?: ButtonVariants['size'];
  /** Native button type attribute. */
  type?: 'button' | 'submit' | 'reset';
  /** Disabled state preventing user interaction. */
  disabled?: boolean;
  /** Loading state displaying an inline pixel spinner and disabling clicks. */
  loading?: boolean;
  /** Expand button to fill parent width. */
  block?: boolean;
  /** Performance mode override (`lite` strips shadow & press motion). */
  perf?: PerfProp;
  /** Additional utility classes merged onto the `<button>` element. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<ButtonProps>(), {
  variant: 'secondary',
  size: 'md',
  type: 'button',
  disabled: false,
  loading: false,
  block: false,
  perf: 'inherit',
});

const { perfClass } = usePerf(() => props.perf);

const classes = computed(() =>
  cn(
    buttonVariants({ variant: props.variant, size: props.size }),
    props.block ? 'w-full' : undefined,
    perfClass.value,
    props.class,
  ),
);
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading ? 'true' : undefined"
    :class="classes"
  >
    <Spinner v-if="loading" size="xs" />
    <slot name="prefix" />
    <slot />
    <slot name="suffix" />
  </button>
</template>

