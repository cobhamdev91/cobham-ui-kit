<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the pixel {@link Textarea} multi-line editor.
 */
export interface TextareaProps {
  /** Controlled text value (`v-model`). */
  modelValue: string;
  /** Visible line count. */
  rows?: number;
  /** Placeholder text. */
  placeholder?: string;
  /** Input element ID. */
  id?: string;
  /** Disabled state. */
  disabled?: boolean;
  /** Read-only state. */
  readonly?: boolean;
  /** Validation invalid flag. */
  invalid?: boolean;
  /** Monospace editor styling for regex, JSON, or scripts. */
  mono?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<TextareaProps>(), {
  rows: 4,
  disabled: false,
  readonly: false,
  invalid: false,
  mono: false,
  perf: 'inherit',
});

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
const { perfClass } = usePerf(() => props.perf);

function onInput(event: Event): void {
  const target = event.target as HTMLTextAreaElement;
  emit('update:modelValue', target.value);
}
</script>

<template>
  <textarea
    :id="id"
    :rows="rows"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :aria-invalid="invalid ? 'true' : undefined"
    :class="
      cn(
        'cb-textarea cb-scroll min-h-20 resize-y',
        invalid ? 'cb-input-error' : undefined,
        mono ? 'cb-mono' : undefined,
        perfClass,
        props.class,
      )
    "
    @input="onInput"
  />
</template>

