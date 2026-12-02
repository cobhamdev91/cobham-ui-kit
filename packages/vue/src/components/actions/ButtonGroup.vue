<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the attached pixel {@link ButtonGroup}.
 */
export interface ButtonGroupProps {
  /** Axis layout of grouped buttons. */
  orientation?: 'horizontal' | 'vertical';
  /** Additional classes merged onto the container. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<ButtonGroupProps>(), {
  orientation: 'horizontal',
});
</script>

<template>
  <div
    role="group"
    :class="
      cn(
        'inline-flex',
        orientation === 'vertical' ? 'flex-col [&>*+*]:-mt-[2px]' : 'flex-row [&>*+*]:-ml-[2px]',
        props.class,
      )
    "
  >
    <slot />
  </div>
</template>

