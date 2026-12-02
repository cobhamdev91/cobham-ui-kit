<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the dashed pixel {@link SectionHeader}.
 */
export interface SectionHeaderProps {
  /** Section heading text. */
  title: string;
  /** Optional concise description below the heading. */
  description?: string;
  /** Optional numeric or text count displayed beside the heading. */
  count?: number | string;
  /** Additional classes merged onto the header root. */
  class?: HTMLAttributes['class'];
}

const props = defineProps<SectionHeaderProps>();
</script>

<template>
  <div :class="cn('cb-section-head', props.class)">
    <div class="min-w-0">
      <div class="flex items-center gap-2">
        <h2 class="truncate text-sm font-bold tracking-tight text-cb-text-bright">{{ title }}</h2>
        <span v-if="count !== undefined" class="cb-badge cb-badge-neutral">{{ count }}</span>
      </div>
      <p v-if="description" class="mt-0.5 text-xs text-cb-muted">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="flex shrink-0 items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>

