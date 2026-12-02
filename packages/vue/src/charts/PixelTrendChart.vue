<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { ChartSeriesPoint } from './types';

/**
 * Props accepted by the crisp SVG sparkline/trend {@link PixelTrendChart}.
 */
export interface PixelTrendChartProps {
  /** Chronological series points plotted left to right. */
  data: ChartSeriesPoint[];
  /** Chart height in pixels (`160` default). */
  height?: number;
  /** Stroke color token (`var(--cb-chart-1)` default). */
  strokeColor?: string;
  /** Plot square pixel vertex nodes on each data point. */
  showPoints?: boolean;
  /** Accessible SVG label. */
  label?: string;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<PixelTrendChartProps>(), {
  height: 160,
  strokeColor: 'var(--cb-chart-1)',
  showPoints: true,
});

const coords = computed(() => {
  if (props.data.length === 0) return [];
  const values = props.data.map((d) => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1e-6, max - min);
  const stepX = props.data.length === 1 ? 0 : 92 / (props.data.length - 1);

  return props.data.map((point, idx) => ({
    ...point,
    x: Number((4 + idx * stepX).toFixed(2)),
    y: Number((86 - ((point.value - min) / span) * 72).toFixed(2)),
  }));
});

const polylinePoints = computed(() => coords.value.map((pt) => `${pt.x},${pt.y}`).join(' '));
</script>

<template>
  <figure :class="cn('flex flex-col gap-2', props.class)">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      role="img"
      :aria-label="label ?? 'Trend chart'"
      class="w-full border border-cb-border bg-cb-deep"
      :style="{ height: `${height}px` }"
    >
      <line x1="0" y1="50" x2="100" y2="50" stroke="var(--cb-border-steel)" stroke-width="0.4" stroke-dasharray="2 2" />
      <polyline
        v-if="coords.length > 0"
        fill="none"
        :stroke="strokeColor"
        stroke-width="2"
        :points="polylinePoints"
      />
      <rect
        v-for="(pt, idx) in showPoints ? coords : []"
        :key="`pt-${idx}`"
        :x="pt.x - 1.5"
        :y="pt.y - 1.5"
        width="3"
        height="3"
        :fill="strokeColor"
      >
        <title>{{ pt.label }}: {{ pt.value }}</title>
      </rect>
    </svg>

    <div v-if="data.length > 0" class="flex justify-between text-[11px] text-cb-muted">
      <span>{{ data[0]?.label }}</span>
      <span>{{ data[data.length - 1]?.label }}</span>
    </div>
  </figure>
</template>

