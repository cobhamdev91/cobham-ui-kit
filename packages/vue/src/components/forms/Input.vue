<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the pixel {@link Input} field.
 */
export interface InputProps {
  /** Controlled input value (`v-model`). */
  modelValue?: string | number;
  /** Input element ID for label binding. */
  id?: string;
  /** Native input type. */
  type?: string;
  /** Placeholder text. */
  placeholder?: string;
  /** Disabled state. */
  disabled?: boolean;
  /** Read-only state. */
  readonly?: boolean;
  /** Mark input as validation-invalid. */
  invalid?: boolean;
  /** Accessible `aria-describedby` reference. */
  ariaDescribedby?: string;
  /** Optional monospace numeric styling. */
  mono?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<InputProps>(), {
  modelValue: '',
  type: 'text',
  disabled: false,
  readonly: false,
  invalid: false,
  mono: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  blur: [event: FocusEvent];
  focus: [event: FocusEvent];
}>();

const { perfClass } = usePerf(() => props.perf);

function onInput(event: Event): void {
  const target = event.target as HTMLInputElement;
  emit('update:modelValue', target.value);
}
</script>

<template>
  <input
    :id="id"
    :type="type"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :aria-invalid="invalid ? 'true' : undefined"
    :aria-describedby="ariaDescribedby"
    :class="
      cn(
        'cb-input',
        invalid ? 'cb-input-error' : undefined,
        mono ? 'cb-mono' : undefined,
        perfClass,
        props.class,
      )
    "
    @input="onInput"
    @blur="emit('blur', $event)"
    @focus="emit('focus', $event)"
  />
</template>

