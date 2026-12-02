<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { ChartDatum } from './types';

/**
 * Props accepted by the multi-slice SVG ring {@link PixelDonutChart}.
 */
export interface PixelDonutChartProps {
  /** Proportional category slices. */
  data: ChartDatum[];
  /** Square ring viewport dimension in CSS pixels (`160` default). */
  size?: number;
  /** Stroke thickness in SVG viewBox units (`14` default). */
  thickness?: number;
  /** Optional center KPI readout inside the ring hole. */
  centerLabel?: string;
  /** Show category legend next to or below the ring. */
  showLegend?: boolean;
  /** Accessible SVG role description. */
  label?: string;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<PixelDonutChartProps>(), {
  size: 160,
  thickness: 14,
  showLegend: true,
});

const CHART_VARS = [
  'var(--cb-chart-1)',
  'var(--cb-chart-2)',
  'var(--cb-chart-3)',
  'var(--cb-chart-4)',
  'var(--cb-chart-5)',
  'var(--cb-chart-6)',
] as const;

const radius = computed(() => Math.max(10, 50 - props.thickness / 2 - 2));
const circumference = computed(() => 2 * Math.PI * radius.value);
const total = computed(() =>
  Math.max(
    1,
    props.data.reduce((sum, item) => sum + Math.max(0, item.value), 0),
  ),
);

const slices = computed(() => {
  const c = circumference.value;
  let offset = 0;
  return props.data.map((item, idx) => {
    const share = Math.max(0, item.value) / total.value;
    const length = share * c;
    const seg = {
      ...item,
      stroke: item.color ?? CHART_VARS[idx % CHART_VARS.length],
      dashArray: `${length.toFixed(2)} ${(c - length).toFixed(2)}`,
      dashOffset: (-offset).toFixed(2),
    };
    offset += length;
    return seg;
  });
});
</script>

<template>
  <figure :class="cn('flex flex-wrap items-center gap-4', props.class)">
    <div class="relative inline-flex shrink-0 items-center justify-center" :style="{ width: `${size}px`, height: `${size}px` }">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        :width="size"
        :height="size"
        role="img"
        :aria-label="label ?? 'Donut chart'"
        class="-rotate-90"
      >
        <circle
          cx="50"
          cy="50"
          :r="radius"
          fill="none"
          stroke="var(--cb-border-steel)"
          :stroke-width="thickness"
        />
        <circle
          v-for="(slice, idx) in slices"
          :key="`${slice.label}-${idx}`"
          cx="50"
          cy="50"
          :r="radius"
          fill="none"
          :stroke="slice.stroke"
          :stroke-width="thickness"
          :stroke-dasharray="slice.dashArray"
          :stroke-dashoffset="slice.dashOffset"
        >
          <title>{{ slice.label }}: {{ slice.value }}</title>
        </circle>
      </svg>

      <span
        v-if="centerLabel"
        class="cb-mono pointer-events-none absolute text-center text-sm font-bold text-cb-text-bright"
      >
        {{ centerLabel }}
      </span>
    </div>

    <div v-if="showLegend" class="flex min-w-28 flex-1 flex-col gap-1.5 text-xs">
      <div v-for="(slice, idx) in slices" :key="`leg-${idx}`" class="flex items-center justify-between gap-2">
        <span class="inline-flex min-w-0 items-center gap-1.5">
          <span class="inline-block h-2.5 w-2.5 shrink-0 border border-cb-border" :style="{ backgroundColor: slice.stroke }" />
          <span class="truncate text-cb-text">{{ slice.label }}</span>
        </span>
        <span class="cb-mono shrink-0 font-semibold text-cb-text-bright">{{ slice.value }}</span>
      </div>
    </div>
  </figure>
</template>
