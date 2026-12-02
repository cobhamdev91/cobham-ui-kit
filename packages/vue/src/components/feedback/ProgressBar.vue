<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the stepped pixel {@link ProgressBar}.
 */
export interface ProgressBarProps {
  /** Current progress percentage in `[0, max]`. */
  value: number;
  /** Maximum scale value (default `100`). */
  max?: number;
  /** Optional explicit visual tone overriding threshold calculation. */
  tone?: 'primary' | 'info' | 'warn' | 'danger';
  /** Percentage at or above which fill shifts to warn amber (default `75`). */
  warnThreshold?: number;
  /** Percentage at or above which fill shifts to danger crimson (default `90`). */
  dangerThreshold?: number;
  /** Display right-aligned tabular percentage label. */
  showLabel?: boolean;
  /** Optional accessible label. */
  label?: string;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<ProgressBarProps>(), {
  max: 100,
  warnThreshold: 75,
  dangerThreshold: 90,
  showLabel: false,
  perf: 'inherit',
});

const { perfClass } = usePerf(() => props.perf);

const percentage = computed(() => {
  if (props.max <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((props.value / props.max) * 100)));
});

const fillToneClass = computed(() => {
  if (props.tone === 'info') return 'cb-progress-fill-info';
  if (props.tone === 'warn') return 'cb-progress-fill-warn';
  if (props.tone === 'danger') return 'cb-progress-fill-danger';
  if (props.tone === 'primary') return undefined;

  if (percentage.value >= props.dangerThreshold) return 'cb-progress-fill-danger';
  if (percentage.value >= props.warnThreshold) return 'cb-progress-fill-warn';
  return undefined;
});
</script>

<template>
  <div :class="cn('flex items-center gap-2.5', perfClass, props.class)">
    <div
      role="progressbar"
      :aria-label="label"
      :aria-valuenow="percentage"
      aria-valuemin="0"
      aria-valuemax="100"
      class="cb-progress-track flex-1"
    >
      <div
        :class="cn('cb-progress-fill', fillToneClass)"
        :style="{ width: `${percentage}%` }"
      />
    </div>
    <span v-if="showLabel" class="cb-mono shrink-0 text-xs font-bold text-cb-muted">
      {{ percentage }}%
    </span>
  </div>
</template>

