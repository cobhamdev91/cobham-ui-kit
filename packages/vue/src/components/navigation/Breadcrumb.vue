<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import type { PixelIconName } from '@cobham/ui-core';
import { cn } from '@/lib/cn';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Single breadcrumb trail segment for {@link Breadcrumb}.
 */
export interface BreadcrumbItem {
  /** Visible segment text. */
  label: string;
  /** Optional href target (triggers regular navigation when absent/prevented or button event). */
  href?: string;
  /** Optional leading icon. */
  icon?: PixelIconName;
  /** Disable clicking on this segment. */
  disabled?: boolean;
}

/**
 * Props accepted by the hierarchical {@link Breadcrumb} trail.
 */
export interface BreadcrumbProps {
  /** Ordered list of path segments from root to active page. */
  items: BreadcrumbItem[];
  /** Custom separator string (`/` by default). */
  separator?: string;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<BreadcrumbProps>(), {
  separator: '/',
});

const emit = defineEmits<{
  navigate: [item: BreadcrumbItem, index: number];
}>();
</script>

<template>
  <nav aria-label="Breadcrumb" :class="cn('flex flex-wrap items-center gap-1.5 text-xs', props.class)">
    <template v-for="(item, idx) in items" :key="`${item.label}-${idx}`">
      <span v-if="idx > 0" aria-hidden="true" class="cb-mono text-cb-muted">
        {{ separator }}
      </span>

      <span
        v-if="idx === items.length - 1"
        aria-current="page"
        class="inline-flex items-center gap-1 font-semibold text-cb-text-bright"
      >
        <PixelIcon v-if="item.icon" :name="item.icon" :size="12" />
        <span>{{ item.label }}</span>
      </span>

      <button
        v-else
        type="button"
        :disabled="item.disabled"
        class="cb-focusable inline-flex items-center gap-1 text-cb-muted hover:text-cb-text disabled:opacity-50"
        @click="emit('navigate', item, idx)"
      >
        <PixelIcon v-if="item.icon" :name="item.icon" :size="12" />
        <span>{{ item.label }}</span>
      </button>
    </template>
  </nav>
</template>

