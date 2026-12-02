<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import type { PixelIconName } from '@cobham/ui-core';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import PixelIcon from '@/components/foundations/PixelIcon.vue';
import StatusDot, { type StatusDotProps } from './StatusDot.vue';

/**
 * Props accepted by the agent identity badge {@link AgentAvatar}.
 */
export interface AgentAvatarProps {
  /** Agent identifier or persona name. */
  name: string;
  /** Optional role subtitle. */
  role?: string;
  /** Execution activity status. */
  status?: 'idle' | 'working' | 'done' | 'error';
  /** Pixel icon sprite inside the emblem (`terminal` default). */
  icon?: PixelIconName;
  /** Performance tier override (`lite` suppresses active pulse). */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<AgentAvatarProps>(), {
  status: 'idle',
  icon: 'terminal',
  perf: 'inherit',
});

const { isLite } = usePerf(() => props.perf);

const STATUS_TONE: Record<NonNullable<AgentAvatarProps['status']>, StatusDotProps['tone']> = {
  idle: 'neutral',
  working: 'info',
  done: 'primary',
  error: 'danger',
};
</script>

<template>
  <div :class="cn('inline-flex items-center gap-2 border border-cb-border bg-cb-panel px-2.5 py-1.5', $props.class)">
    <span class="relative flex h-7 w-7 items-center justify-center border border-cb-border-hi bg-cb-card text-cb-info-fg">
      <PixelIcon :name="icon" :size="15" />
      <StatusDot
        :tone="STATUS_TONE[status]"
        :pulse="status === 'working' && !isLite"
        :perf="perf"
        class="absolute -bottom-1 -right-1"
      />
    </span>

    <div class="min-w-0 text-left">
      <p class="truncate text-xs font-semibold text-cb-text-bright">{{ name }}</p>
      <p v-if="role" class="truncate text-[11px] text-cb-muted">{{ role }}</p>
    </div>
  </div>
</template>

