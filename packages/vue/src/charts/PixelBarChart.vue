<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { ChartDatum } from './types';

/**
 * Props accepted by the pure SVG {@link PixelBarChart}.
 */
export interface PixelBarChartProps {
  /** Category bars to display side by side. */
  data: ChartDatum[];
  /** Chart viewport height in CSS pixels (`180` default). */
  height?: number;
  /** Show numeric value labels beneath bars. */
  showLabels?: boolean;
  /** Accessible SVG role description. */
  label?: string;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<PixelBarChartProps>(), {
  height: 180,
  showLabels: true,
});

const maxValue = computed(() =>
  Math.max(1, ...props.data.map((d) => Math.max(0, d.value))),
);

const CHART_VARS = [
  'var(--cb-chart-1)',
  'var(--cb-chart-2)',
  'var(--cb-chart-3)',
  'var(--cb-chart-4)',
  'var(--cb-chart-5)',
  'var(--cb-chart-6)',
] as const;

const bars = computed(() => {
  const count = Math.max(1, props.data.length);
  const slotWidth = 100 / count;
  const barWidth = slotWidth * 0.62;
  return props.data.map((item, idx) => {
    const ratio = Math.max(0, item.value) / maxValue.value;
    const barHeight = Math.max(2, Math.round(ratio * 82));
    return {
      ...item,
      x: Number((idx * slotWidth + (slotWidth - barWidth) / 2).toFixed(2)),
      y: 90 - barHeight,
      w: Number(barWidth.toFixed(2)),
      h: barHeight,
      fill: item.color ?? CHART_VARS[idx % CHART_VARS.length],
    };
  });
});
</script>

<template>
  <figure :class="cn('flex flex-col gap-2', props.class)">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      shape-rendering="crispEdges"
      role="img"
      :aria-label="label ?? 'Bar chart'"
      class="w-full border border-cb-border bg-cb-deep"
      :style="{ height: `${height}px` }"
    >
      <line x1="0" y1="90" x2="100" y2="90" stroke="var(--cb-border-steel)" stroke-width="0.6" />
      <rect
        v-for="(bar, idx) in bars"
        :key="`${bar.label}-${idx}`"
        :x="bar.x"
        :y="bar.y"
        :width="bar.w"
        :height="bar.h"
        :fill="bar.fill"
      >
        <title>{{ bar.label }}: {{ bar.value }}</title>
      </rect>
    </svg>

    <div v-if="showLabels" class="grid grid-flow-col auto-cols-fr gap-1 text-center text-[11px]">
      <div v-for="(item, idx) in data" :key="`lbl-${idx}`" class="truncate">
        <span class="block truncate text-cb-muted">{{ item.label }}</span>
        <span class="cb-mono font-semibold text-cb-text-bright">{{ item.value }}</span>
      </div>
    </div>
  </figure>
</template>

