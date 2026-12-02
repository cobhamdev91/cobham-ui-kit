<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { Minus, Plus } from 'lucide-vue-next';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the stepped pixel {@link NumberInput}.
 */
export interface NumberInputProps {
  /** Controlled numeric value (`v-model`). */
  modelValue: number;
  /** Optional minimum allowed number. */
  min?: number;
  /** Optional maximum allowed number. */
  max?: number;
  /** Step increment/decrement value. */
  step?: number;
  /** Disabled state. */
  disabled?: boolean;
  /** Input element ID. */
  id?: string;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<NumberInputProps>(), {
  step: 1,
  disabled: false,
  perf: 'inherit',
});

const emit = defineEmits<{ 'update:modelValue': [value: number] }>();
const { perfClass } = usePerf(() => props.perf);

function clamp(val: number): number {
  let next = val;
  if (props.min !== undefined) next = Math.max(props.min, next);
  if (props.max !== undefined) next = Math.min(props.max, next);
  return next;
}

function adjust(delta: number): void {
  if (props.disabled) return;
  emit('update:modelValue', clamp(props.modelValue + delta));
}

function onBlur(event: FocusEvent): void {
  const target = event.target as HTMLInputElement;
  const parsed = Number(target.value);
  if (Number.isFinite(parsed)) {
    emit('update:modelValue', clamp(parsed));
  }
}
</script>

<template>
  <div :class="cn('inline-flex items-stretch', perfClass, props.class)">
    <button
      type="button"
      class="cb-btn cb-btn-sm cb-btn-secondary cb-number-dec -mr-[2px] px-2"
      :disabled="disabled || (min !== undefined && modelValue <= min)"
      aria-label="-"
      @click="adjust(-step)"
    >
      <Minus class="h-3.5 w-3.5" aria-hidden="true" />
    </button>
    <input
      :id="id"
      type="number"
      :value="modelValue"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      class="cb-input cb-mono w-20 text-center"
      @blur="onBlur"
    />
    <button
      type="button"
      class="cb-btn cb-btn-sm cb-btn-secondary cb-number-inc -ml-[2px] px-2"
      :disabled="disabled || (max !== undefined && modelValue >= max)"
      aria-label="+"
      @click="adjust(step)"
    >
      <Plus class="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  </div>
</template>

