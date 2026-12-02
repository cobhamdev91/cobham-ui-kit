<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Heading outline entry displayed in {@link TocNav}.
 */
export interface TocHeading {
  /** Anchor element ID or section key. */
  id: string;
  /** Visible heading label. */
  label: string;
  /** Heading nesting depth (`1..4`). */
  level?: 1 | 2 | 3 | 4;
}

/**
 * Props accepted by the sticky document outline {@link TocNav}.
 */
export interface TocNavProps {
  /** Ordered list of document section headings. */
  headings: TocHeading[];
  /** Currently active section identifier. */
  activeId?: string;
  /** Optional section header title. */
  title?: string;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

defineProps<TocNavProps>();

const emit = defineEmits<{
  select: [id: string];
}>();
</script>

<template>
  <nav aria-label="Table of contents" :class="cn('flex flex-col gap-1 text-xs', $props.class)">
    <p v-if="title" class="mb-1 text-[11px] font-semibold uppercase tracking-wider text-cb-muted">
      {{ title }}
    </p>

    <button
      v-for="heading in headings"
      :key="heading.id"
      type="button"
      :aria-current="activeId === heading.id ? 'location' : undefined"
      :style="{ paddingLeft: `${((heading.level ?? 1) - 1) * 12 + 8}px` }"
      :class="
        cn(
          'cb-focusable border-l-2 py-1 pr-2 text-left transition-colors',
          activeId === heading.id
            ? 'border-cb-primary font-semibold text-cb-primary-fg'
            : 'border-cb-border text-cb-muted hover:text-cb-text',
        )
      "
      @click="emit('select', heading.id)"
    >
      <span class="block truncate">{{ heading.label }}</span>
    </button>
  </nav>
</template>

