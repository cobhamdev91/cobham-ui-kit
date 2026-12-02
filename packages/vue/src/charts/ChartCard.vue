<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import Card from '@/components/data/Card.vue';
import MonoValue from '@/components/foundations/MonoValue.vue';

/**
 * Props accepted by the framed telemetry container {@link ChartCard}.
 */
export interface ChartCardProps {
  /** Chart section heading. */
  title: string;
  /** Optional descriptive caption. */
  subtitle?: string;
  /** Headline aggregate figure rendered top-right. */
  summary?: string | number;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

withDefaults(defineProps<ChartCardProps>(), {
  perf: 'inherit',
});
</script>

<template>
  <Card :perf="perf" :class="cn('flex flex-col gap-3', $props.class)">
    <header class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <h3 class="truncate text-sm font-semibold text-cb-text-bright">{{ title }}</h3>
        <p v-if="subtitle" class="truncate text-xs text-cb-muted">{{ subtitle }}</p>
      </div>
      <div class="flex shrink-0 items-center gap-2">
        <MonoValue v-if="summary !== undefined" :value="summary" class="text-sm font-bold text-cb-primary-fg" />
        <slot name="actions" />
      </div>
    </header>

    <div class="min-w-0">
      <slot />
    </div>

    <footer v-if="$slots.footer" class="border-t border-cb-border pt-2 text-xs text-cb-muted">
      <slot name="footer" />
    </footer>
  </Card>
</template>

