<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import type { PixelIconName } from '@cobham/ui-core';
import { cn } from '@/lib/cn';
import StatusDot, { type StatusDotProps } from './StatusDot.vue';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Chronological event entry rendered by {@link Timeline}.
 */
export interface TimelineItem {
  /** Stable unique identifier. */
  id: string;
  /** Event title summary. */
  title: string;
  /** Timestamp label. */
  timestamp: string;
  /** Optional descriptive message body. */
  description?: string;
  /** Optional actor name. */
  actor?: string;
  /** Optional icon instead of status dot. */
  icon?: PixelIconName;
  /** Semantic accent tone. */
  tone?: StatusDotProps['tone'];
}

/**
 * Props accepted by the chronological event {@link Timeline}.
 */
export interface TimelineProps {
  /** Chronological items to render from top to bottom. */
  items: TimelineItem[];
  /** Compact spacing for narrow inspector rails. */
  dense?: boolean;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

withDefaults(defineProps<TimelineProps>(), {
  dense: false,
});
</script>

<template>
  <ol :class="cn('flex flex-col', dense ? 'gap-2' : 'gap-3', $props.class)">
    <li v-for="(item, idx) in items" :key="item.id" class="relative flex gap-3">
      <div class="flex flex-col items-center">
        <span class="mt-1 flex h-5 w-5 shrink-0 items-center justify-center border border-cb-border bg-cb-panel">
          <PixelIcon v-if="item.icon" :name="item.icon" :size="11" />
          <StatusDot v-else :tone="item.tone ?? 'info'" />
        </span>
        <span
          v-if="idx < items.length - 1"
          aria-hidden="true"
          class="mt-1 w-0.5 flex-1 bg-cb-border"
        />
      </div>

      <div class="min-w-0 flex-1 pb-1">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <span class="text-xs font-semibold text-cb-text-bright">{{ item.title }}</span>
          <span class="cb-mono text-[11px] text-cb-muted">{{ item.timestamp }}</span>
        </div>
        <p v-if="item.actor" class="text-[11px] text-cb-info-fg">{{ item.actor }}</p>
        <p v-if="item.description" class="mt-0.5 text-xs text-cb-muted">{{ item.description }}</p>
        <slot :name="`item-${item.id}`" :item="item" />
      </div>
    </li>
  </ol>
</template>

