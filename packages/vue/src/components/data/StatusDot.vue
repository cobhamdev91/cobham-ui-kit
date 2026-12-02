<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the square pixel {@link StatusDot} indicator.
 */
export interface StatusDotProps {
  /** Semantic tone of the indicator dot. */
  tone?: 'primary' | 'info' | 'warn' | 'danger' | 'neutral';
  /** Optional subtle pulse animation (automatically suppressed in `perf="lite"`). */
  pulse?: boolean;
  /** Accessible status text. */
  label?: string;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<StatusDotProps>(), {
  tone: 'neutral',
  pulse: false,
  perf: 'inherit',
});

const { isLite } = usePerf(() => props.perf);

const TONE_BG: Record<NonNullable<StatusDotProps['tone']>, string> = {
  primary: 'bg-cb-primary-fg border-cb-primary',
  info: 'bg-cb-info-fg border-cb-info',
  warn: 'bg-cb-warn-fg border-cb-warn',
  danger: 'bg-cb-danger-fg border-cb-danger',
  neutral: 'bg-cb-muted border-cb-border',
};
</script>

<template>
  <span
    :role="label ? 'status' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    :class="
      cn(
        'inline-block h-2.5 w-2.5 shrink-0 border',
        TONE_BG[tone],
        pulse && !isLite ? 'cb-pulse animate-pulse' : undefined,
        props.class,
      )
    "
  />
</template>

