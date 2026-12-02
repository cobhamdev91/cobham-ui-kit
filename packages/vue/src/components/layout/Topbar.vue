<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the sticky workspace header {@link Topbar}.
 */
export interface TopbarProps {
  /** Primary brand or workspace title. */
  title?: string;
  /** Optional subtitle / active route context. */
  subtitle?: string;
  /** Compact height variant. */
  dense?: boolean;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional utility classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<TopbarProps>(), {
  dense: false,
  perf: 'inherit',
});

const { perfClass } = usePerf(() => props.perf);
</script>

<template>
  <header
    :class="
      cn(
        'cb-header flex items-center justify-between gap-3 border-b border-cb-border px-4',
        dense ? 'h-11' : 'h-14',
        perfClass,
        props.class,
      )
    "
  >
    <div class="flex min-w-0 items-center gap-3">
      <slot name="left" />
      <div v-if="title || subtitle" class="min-w-0">
        <p v-if="title" class="truncate text-sm font-semibold text-cb-text-bright">{{ title }}</p>
        <p v-if="subtitle" class="truncate text-xs text-cb-muted">{{ subtitle }}</p>
      </div>
    </div>

    <div v-if="$slots.center" class="flex min-w-0 flex-1 items-center justify-center px-2">
      <slot name="center" />
    </div>

    <div v-if="$slots.right" class="flex shrink-0 items-center gap-2">
      <slot name="right" />
    </div>
  </header>
</template>

