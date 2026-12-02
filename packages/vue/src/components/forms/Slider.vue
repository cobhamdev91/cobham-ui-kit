<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from 'reka-ui';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the stepped pixel {@link Slider} (single or dual-thumb range).
 */
export interface SliderProps {
  /** Numeric thumb values (`v-model`, e.g. `[40]` or `[20, 80]`). */
  modelValue: number[];
  /** Minimum slider value. */
  min?: number;
  /** Maximum slider value. */
  max?: number;
  /** Step increment. */
  step?: number;
  /** Optional visible label. */
  label?: string;
  /** Show formatted numeric readout beside the slider. */
  showValue?: boolean;
  /** Disable slider interaction. */
  disabled?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<SliderProps>(), {
  min: 0,
  max: 100,
  step: 1,
  showValue: false,
  disabled: false,
  perf: 'inherit',
});

const emit = defineEmits<{ 'update:modelValue': [value: number[]] }>();
const { perfClass } = usePerf(() => props.perf);
</script>

<template>
  <div :class="cn('flex flex-col gap-1.5', perfClass, props.class)">
    <div v-if="label || showValue" class="flex items-center justify-between gap-2 text-xs">
      <span v-if="label" class="font-bold text-cb-text">{{ label }}</span>
      <span v-if="showValue" class="cb-mono font-bold text-cb-info-fg">
        {{ modelValue.join(' - ') }}
      </span>
    </div>
    <SliderRoot
      :model-value="modelValue"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      class="relative flex w-full touch-none items-center py-1 select-none"
      @update:model-value="emit('update:modelValue', $event ?? [])"
    >
      <SliderTrack class="cb-slider-track">
        <SliderRange class="cb-slider-range" />
      </SliderTrack>
      <SliderThumb
        v-for="(_, idx) in modelValue"
        :key="idx"
        class="cb-slider-thumb cb-focusable"
      />
    </SliderRoot>
  </div>
</template>

