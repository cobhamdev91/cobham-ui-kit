<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the pixel {@link Fieldset} form grouping container.
 */
export interface FieldsetProps {
  /** Legend heading for the grouped controls. */
  legend?: string;
  /** Optional concise description below the legend. */
  description?: string;
  /** Disable all nested form controls via native `<fieldset disabled>`. */
  disabled?: boolean;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<FieldsetProps>(), {
  disabled: false,
});
</script>

<template>
  <fieldset :disabled="disabled" :class="cn('cb-panel-recessed flex flex-col gap-3 p-3.5', props.class)">
    <legend v-if="legend" class="cb-mono bg-cb-header border-2 border-cb-border px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-cb-text-bright">
      {{ legend }}
    </legend>
    <p v-if="description" class="text-xs text-cb-muted">{{ description }}</p>
    <slot />
  </fieldset>
</template>

