<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the {@link Panel} container with optional pixel header bar.
 */
export interface PanelProps {
  /** Optional header title displayed in the top bevel bar. */
  title?: string;
  /** Optional subtitle displayed beside or beneath the title. */
  subtitle?: string;
  /** Remove inner padding from the panel body when rendering flush tables or lists. */
  flush?: boolean;
  /** Override rendering performance level for this subtree. */
  perf?: PerfProp;
  /** Additional classes merged onto the root element. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<PanelProps>(), {
  flush: false,
  perf: 'inherit',
});

const { perfClass } = usePerf(() => props.perf);

const rootClasses = computed(() =>
  cn('cb-panel flex flex-col overflow-hidden', perfClass.value, props.class),
);
</script>

<template>
  <section :class="rootClasses">
    <header v-if="title || $slots.header || $slots.actions" class="cb-header flex items-center justify-between gap-3 px-3.5 py-2.5">
      <slot name="header">
        <div class="min-w-0">
          <h3 v-if="title" class="truncate text-sm font-bold text-cb-text-bright">{{ title }}</h3>
          <p v-if="subtitle" class="truncate text-xs text-cb-muted">{{ subtitle }}</p>
        </div>
      </slot>
      <div v-if="$slots.actions" class="flex shrink-0 items-center gap-2">
        <slot name="actions" />
      </div>
    </header>
    <div :class="flush ? 'flex-1' : 'flex-1 p-3.5'">
      <slot />
    </div>
    <footer v-if="$slots.footer" class="border-t-2 border-cb-border bg-cb-deep px-3.5 py-2">
      <slot name="footer" />
    </footer>
  </section>
</template>

