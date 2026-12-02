<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import StatusDot, { type StatusDotProps } from '@/components/data/StatusDot.vue';

/**
 * Props accepted by the background execution badge {@link WorkflowPulseIndicator}.
 */
export interface WorkflowPulseIndicatorProps {
  /** Current workflow or stream execution state. */
  status: 'idle' | 'running' | 'paused' | 'done' | 'error';
  /** Visible compact label. */
  label?: string;
  /** Performance tier override (`lite` suppresses active pulse animation). */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<WorkflowPulseIndicatorProps>(), {
  perf: 'inherit',
});

const { isLite } = usePerf(() => props.perf);

const STATUS_TONE: Record<WorkflowPulseIndicatorProps['status'], StatusDotProps['tone']> = {
  idle: 'neutral',
  running: 'info',
  paused: 'warn',
  done: 'primary',
  error: 'danger',
};
</script>

<template>
  <span
    role="status"
    :class="
      cn(
        'inline-flex items-center gap-1.5 border border-cb-border bg-cb-panel px-2 py-0.5 text-xs',
        props.class,
      )
    "
  >
    <StatusDot
      :tone="STATUS_TONE[status]"
      :pulse="status === 'running' && !isLite"
      :perf="perf"
    />
    <span class="cb-mono text-cb-text">{{ label ?? status }}</span>
  </span>
</template>

