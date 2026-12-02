<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import type { PixelIconName } from '@cobham/ui-core';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import Card from './Card.vue';
import Badge, { type BadgeProps } from './Badge.vue';
import AppIconBadge from './AppIconBadge.vue';
import MonoValue from '@/components/foundations/MonoValue.vue';

/**
 * Props accepted by the telemetry KPI {@link StatCard}.
 */
export interface StatCardProps {
  /** Metric name above the primary figure. */
  label: string;
  /** Primary KPI number or formatted value. */
  value: string | number;
  /** Optional trend delta badge (`+12%`, `-4ms`). */
  delta?: string;
  /** Semantic tone for the delta pill. */
  deltaTone?: BadgeProps['variant'];
  /** Optional sprite icon anchored on the top-right. */
  icon?: PixelIconName;
  /** Explanatory footer note. */
  hint?: string;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<StatCardProps>(), {
  deltaTone: 'primary',
  perf: 'inherit',
});
</script>

<template>
  <Card :perf="perf" :class="cn('flex flex-col justify-between gap-2', props.class)">
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <p class="text-xs font-medium uppercase tracking-wider text-cb-muted">{{ label }}</p>
        <div class="mt-1 flex items-baseline gap-2">
          <MonoValue :value="value" class="text-2xl font-bold text-cb-text-bright" />
          <Badge v-if="delta" :variant="deltaTone">{{ delta }}</Badge>
        </div>
      </div>

      <AppIconBadge v-if="icon" :icon="icon" :tone="deltaTone ?? 'primary'" size="sm" />
    </div>

    <p v-if="hint" class="text-xs text-cb-muted">{{ hint }}</p>
    <slot />
  </Card>
</template>
