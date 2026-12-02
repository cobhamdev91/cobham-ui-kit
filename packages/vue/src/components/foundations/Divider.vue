<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the pixel dashed {@link Divider}.
 */
export interface DividerProps {
  /** Line axis orientation. */
  orientation?: 'horizontal' | 'vertical';
  /** Optional centered label inside a horizontal divider. */
  label?: string;
  /** Additional classes merged onto the divider. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<DividerProps>(), {
  orientation: 'horizontal',
});
</script>

<template>
  <div v-if="orientation === 'vertical'" role="separator" aria-orientation="vertical" :class="cn('cb-divider-vertical', props.class)" />
  <div v-else-if="label" role="separator" :class="cn('flex items-center gap-3', props.class)">
    <hr class="cb-divider flex-1" />
    <span class="cb-mono text-xs font-bold uppercase tracking-wider text-cb-muted">{{ label }}</span>
    <hr class="cb-divider flex-1" />
  </div>
  <hr v-else role="separator" :class="cn('cb-divider w-full', props.class)" />
</template>

