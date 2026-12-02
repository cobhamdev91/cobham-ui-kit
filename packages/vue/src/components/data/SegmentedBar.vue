<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Single slice descriptor inside {@link SegmentedBar}.
 */
export interface SegmentedBarSlice {
  /** Stable unique segment ID. */
  id: string;
  /** Category label for tooltip and legend. */
  label: string;
  /** Numeric share magnitude. */
  value: number;
  /** Semantic color tone (`primary` default). */
  tone?: 'primary' | 'info' | 'warn' | 'danger' | 'neutral';
}

/**
 * Props accepted by the multi-slice proportional {@link SegmentedBar}.
 */
export interface SegmentedBarProps {
  /** Proportional segments to render horizontally. */
  segments: SegmentedBarSlice[];
  /** Show legend badges beneath the bar. */
  showLegend?: boolean;
  /** Track height in pixels (`10` default). */
  height?: number;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<SegmentedBarProps>(), {
  showLegend: true,
  height: 10,
});

const total = computed(() =>
  Math.max(
    1,
    props.segments.reduce((sum, seg) => sum + Math.max(0, seg.value), 0),
  ),
);

const TONE_FILL: Record<NonNullable<SegmentedBarSlice['tone']>, string> = {
  primary: 'bg-cb-primary',
  info: 'bg-cb-info',
  warn: 'bg-cb-warn',
  danger: 'bg-cb-danger',
  neutral: 'bg-cb-muted',
};
</script>

<template>
  <div :class="cn('flex flex-col gap-2', props.class)">
    <div
      class="flex w-full overflow-hidden border border-cb-border bg-cb-deep"
      :style="{ height: `${height}px` }"
    >
      <div
        v-for="seg in segments"
        :key="seg.id"
        :title="`${seg.label}: ${seg.value}`"
        :class="cn('h-full border-r border-cb-stage last:border-r-0', TONE_FILL[seg.tone ?? 'primary'])"
        :style="{ width: `${(Math.max(0, seg.value) / total) * 100}%` }"
      />
    </div>

    <div v-if="showLegend" class="flex flex-wrap items-center gap-3 text-xs">
      <div v-for="seg in segments" :key="`leg-${seg.id}`" class="inline-flex items-center gap-1.5">
        <span :class="cn('inline-block h-2.5 w-2.5 border border-cb-border', TONE_FILL[seg.tone ?? 'primary'])" />
        <span class="text-cb-text">{{ seg.label }}</span>
        <span class="cb-mono text-cb-muted">{{ seg.value }}</span>
      </div>
    </div>
  </div>
</template>

