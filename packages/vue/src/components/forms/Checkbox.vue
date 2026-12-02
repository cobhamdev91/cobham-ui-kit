<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { Check, Minus } from 'lucide-vue-next';
import { CheckboxIndicator, CheckboxRoot } from 'reka-ui';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the crisp pixel {@link Checkbox}.
 */
export interface CheckboxProps {
  /** Checked state (`true` | `false` | `'indeterminate'`). */
  modelValue: boolean | 'indeterminate';
  /** Optional text label beside the checkbox. */
  label?: string;
  /** Disable interaction. */
  disabled?: boolean;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<CheckboxProps>(), {
  disabled: false,
});

const emit = defineEmits<{
  'update:modelValue': [value: boolean | 'indeterminate'];
}>();
</script>

<template>
  <label :class="cn('inline-flex cursor-pointer items-center gap-2 select-none', disabled ? 'cursor-not-allowed opacity-50' : undefined, props.class)">
    <CheckboxRoot
      :model-value="modelValue"
      :disabled="disabled"
      class="cb-checkbox cb-focusable"
      @update:model-value="emit('update:modelValue', $event)"
    >
      <CheckboxIndicator class="flex items-center justify-center">
        <Minus v-if="modelValue === 'indeterminate'" class="h-3 w-3 stroke-[3]" aria-hidden="true" />
        <Check v-else class="h-3 w-3 stroke-[3]" aria-hidden="true" />
      </CheckboxIndicator>
    </CheckboxRoot>
    <span v-if="label || $slots.default" class="text-sm font-medium text-cb-text">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

