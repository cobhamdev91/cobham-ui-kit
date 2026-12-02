<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import Timeline from './Timeline.vue';
import Badge from './Badge.vue';
import type { StatusDotProps } from './StatusDot.vue';

/**
 * Field mutation summary inside an audit history record.
 */
export interface EntityFieldChange {
  /** Modified field name. */
  field: string;
  /** Previous value before edit. */
  from?: string;
  /** Updated value after edit. */
  to?: string;
}

/**
 * Single entity activity record rendered by {@link EntityHistoryTimeline}.
 */
export interface EntityHistoryEvent {
  /** Stable unique event identifier. */
  id: string;
  /** User or automation actor name. */
  actor: string;
  /** Human-readable action phrase. */
  action: string;
  /** Formatted timestamp string. */
  timestamp: string;
  /** Structured field diffs attached to this event. */
  changes?: EntityFieldChange[];
  /** Optional severity tone. */
  tone?: StatusDotProps['tone'];
}

/**
 * Props accepted by the domain-neutral audit {@link EntityHistoryTimeline}.
 */
export interface EntityHistoryTimelineProps {
  /** Chronological audit records. */
  events: EntityHistoryEvent[];
  /** Compact spacing flag. */
  dense?: boolean;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<EntityHistoryTimelineProps>(), {
  dense: false,
});
</script>

<template>
  <Timeline
    :dense="dense"
    :items="
      events.map((ev) => ({
        id: ev.id,
        title: `${ev.actor} ${ev.action}`,
        timestamp: ev.timestamp,
        tone: ev.tone ?? 'info',
      }))
    "
    :class="cn(props.class)"
  >
    <template v-for="ev in events" :key="ev.id" #[`item-${ev.id}`]>
      <div v-if="ev.changes && ev.changes.length > 0" class="mt-1.5 flex flex-col gap-1">
        <div
          v-for="ch in ev.changes"
          :key="ch.field"
          class="flex flex-wrap items-center gap-1.5 text-[11px]"
        >
          <span class="cb-mono font-semibold text-cb-text">{{ ch.field }}:</span>
          <Badge v-if="ch.from !== undefined" variant="neutral">{{ ch.from }}</Badge>
          <span class="text-cb-muted">-&gt;</span>
          <Badge v-if="ch.to !== undefined" variant="primary">{{ ch.to }}</Badge>
        </div>
      </div>
    </template>
  </Timeline>
</template>

