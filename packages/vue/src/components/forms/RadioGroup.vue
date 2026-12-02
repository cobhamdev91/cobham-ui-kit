<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { RadioGroupIndicator, RadioGroupItem, RadioGroupRoot } from 'reka-ui';
import { cn } from '@/lib/cn';

/** Option item inside {@link RadioGroup}. */
export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

/**
 * Props accepted by the accessible {@link RadioGroup}.
 */
export interface RadioGroupProps {
  /** Selected option value (`v-model`). */
  modelValue: string;
  /** Available radio choices. */
  options: readonly RadioOption[];
  /** Layout direction. */
  orientation?: 'vertical' | 'horizontal';
  /** Disable all options. */
  disabled?: boolean;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<RadioGroupProps>(), {
  orientation: 'vertical',
  disabled: false,
});

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
</script>

<template>
  <RadioGroupRoot
    :model-value="modelValue"
    :disabled="disabled"
    :orientation="orientation"
    :class="
      cn(
        'flex gap-2.5',
        orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap',
        props.class,
      )
    "
    @update:model-value="emit('update:modelValue', String($event))"
  >
    <label
      v-for="opt in options"
      :key="opt.value"
      :class="cn('inline-flex cursor-pointer items-start gap-2 select-none', (disabled || opt.disabled) ? 'cursor-not-allowed opacity-50' : undefined)"
    >
      <RadioGroupItem
        :value="opt.value"
        :disabled="disabled || opt.disabled"
        class="cb-radio cb-focusable mt-0.5 shrink-0"
      >
        <RadioGroupIndicator class="block h-2 w-2 bg-cb-info-fg" />
      </RadioGroupItem>
      <span class="flex flex-col">
        <span class="text-sm font-semibold text-cb-text">{{ opt.label }}</span>
        <span v-if="opt.description" class="text-xs text-cb-muted">{{ opt.description }}</span>
      </span>
    </label>
  </RadioGroupRoot>
</template>

