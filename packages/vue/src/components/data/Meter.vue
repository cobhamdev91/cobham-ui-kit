<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the threshold-colored scalar {@link Meter} bar.
 */
export interface MeterProps {
  /** Metric display label. */
  label: string;
  /** Current numeric reading. */
  value: number;
  /** Minimum scale bound (`0` default). */
  min?: number;
  /** Maximum scale bound (`100` default). */
  max?: number;
  /** Optional threshold where bar color transitions to warning. */
  warnAt?: number;
  /** Optional threshold where bar color transitions to danger. */
  dangerAt?: number;
  /** Optional unit suffix rendered next to the value (`%`, `ms`, `MB`). */
  unit?: string;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<MeterProps>(), {
  min: 0,
  max: 100,
  unit: '',
});

const percent = computed(() => {
  const span = Math.max(1e-6, props.max - props.min);
  return Math.max(0, Math.min(100, ((props.value - props.min) / span) * 100));
});

const toneClass = computed(() => {
  if (props.dangerAt !== undefined && props.value >= props.dangerAt) return 'bg-cb-danger';
  if (props.warnAt !== undefined && props.value >= props.warnAt) return 'bg-cb-warn';
  return 'bg-cb-primary';
});
</script>

<template>
  <div :class="cn('flex flex-col gap-1', props.class)">
    <div class="flex items-baseline justify-between gap-2 text-xs">
      <span class="font-medium text-cb-text">{{ label }}</span>
      <span class="cb-mono font-semibold text-cb-text-bright">{{ value }}{{ unit }}</span>
    </div>

    <div
      role="meter"
      :aria-label="label"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="value"
      class="cb-progress-track h-2.5 w-full"
    >
      <div :class="cn('h-full transition-none', toneClass)" :style="{ width: `${percent}%` }" />
    </div>
  </div>
</template>

