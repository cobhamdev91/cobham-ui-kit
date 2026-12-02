<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the pixel keycap {@link Kbd} badge.
 */
export interface KbdProps {
  /** Additional classes merged onto the `<kbd>` element. */
  class?: HTMLAttributes['class'];
}

const props = defineProps<KbdProps>();
</script>

<template>
  <kbd :class="cn('cb-kbd', props.class)">
    <slot />
  </kbd>
</template>

