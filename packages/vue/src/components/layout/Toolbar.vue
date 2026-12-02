<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the horizontal filter/action {@link Toolbar}.
 */
export interface ToolbarProps {
  /** Allow items to wrap cleanly onto secondary lines on narrow panes. */
  wrap?: boolean;
  /** Tighter vertical padding for dense workbench tables. */
  dense?: boolean;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<ToolbarProps>(), {
  wrap: true,
  dense: false,
});
</script>

<template>
  <div
    :class="
      cn(
        'cb-panel flex items-center justify-between gap-2 border border-cb-border px-3',
        wrap ? 'flex-wrap' : 'flex-nowrap overflow-x-auto',
        dense ? 'py-1.5' : 'py-2.5',
        props.class,
      )
    "
  >
    <div v-if="$slots.left || $slots.default" class="flex min-w-0 flex-wrap items-center gap-2">
      <slot name="left" />
      <slot />
    </div>
    <div v-if="$slots.right" class="ml-auto flex flex-wrap items-center gap-2">
      <slot name="right" />
    </div>
  </div>
</template>

