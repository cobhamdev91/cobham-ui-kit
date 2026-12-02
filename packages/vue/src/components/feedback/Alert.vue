<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Props accepted by the semantic {@link Alert} feedback banner.
 */
export interface AlertProps {
  /** Semantic alert severity tone. */
  tone?: 'info' | 'success' | 'warn' | 'danger';
  /** Optional bold alert heading. */
  title?: string;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<AlertProps>(), {
  tone: 'info',
  perf: 'inherit',
});

const { perfClass } = usePerf(() => props.perf);

const TONE_CLASS: Record<NonNullable<AlertProps['tone']>, string> = {
  info: 'cb-alert-info',
  success: 'cb-alert-success',
  warn: 'cb-alert-warn',
  danger: 'cb-alert-danger',
};

const TONE_ICON = {
  info: 'info',
  success: 'check',
  warn: 'alert',
  danger: 'close',
} as const;
</script>

<template>
  <div
    :role="tone === 'danger' ? 'alert' : 'status'"
    :class="cn('cb-alert flex items-start gap-2.5 text-sm', TONE_CLASS[tone], perfClass, props.class)"
  >
    <PixelIcon :name="TONE_ICON[tone]" :size="16" class="mt-0.5" />
    <div class="min-w-0 flex-1">
      <div v-if="title" class="font-bold">{{ title }}</div>
      <div class="text-xs/5 opacity-95">
        <slot />
      </div>
    </div>
    <div v-if="$slots.actions" class="shrink-0">
      <slot name="actions" />
    </div>
  </div>
</template>

