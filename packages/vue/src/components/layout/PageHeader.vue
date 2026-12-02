<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the standardized view-top {@link PageHeader}.
 */
export interface PageHeaderProps {
  /** Primary page heading. */
  title: string;
  /** Concise subtitle description. */
  subtitle?: string;
  /** Show bottom border separator. */
  bordered?: boolean;
  /** Additional utility classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<PageHeaderProps>(), {
  bordered: true,
});
</script>

<template>
  <header
    :class="
      cn(
        'flex flex-col gap-3 pb-4',
        bordered ? 'border-b border-cb-border' : undefined,
        props.class,
      )
    "
  >
    <div v-if="$slots.breadcrumbs">
      <slot name="breadcrumbs" />
    </div>

    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <h1 class="text-xl font-bold tracking-tight text-cb-text-bright">{{ title }}</h1>
          <slot name="badge" />
        </div>
        <p v-if="subtitle" class="mt-1 text-sm text-cb-muted">{{ subtitle }}</p>
      </div>

      <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2">
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>

