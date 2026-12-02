<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import CopyButton from '@/components/actions/CopyButton.vue';
import MonoValue from '@/components/foundations/MonoValue.vue';

/**
 * Key-value pair displayed inside {@link KeyValueList}.
 */
export interface KeyValueItem {
  /** Stable unique identifier. */
  key: string;
  /** Human-readable attribute label. */
  label: string;
  /** Attribute value rendered on the right/below. */
  value: string | number;
  /** Render value in tabular monospace font. */
  mono?: boolean;
  /** Show an inline copy trigger next to the value. */
  copyable?: boolean;
}

/**
 * Props accepted by the metadata inspector {@link KeyValueList}.
 */
export interface KeyValueListProps {
  /** Attribute pairs to render. */
  items: KeyValueItem[];
  /** Column layout (`1` stacked or `2` grid). */
  columns?: 1 | 2;
  /** Tight vertical rhythm for compact drawers. */
  dense?: boolean;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<KeyValueListProps>(), {
  columns: 1,
  dense: false,
});
</script>

<template>
  <dl
    :class="
      cn(
        'grid gap-x-6 border border-cb-border bg-cb-panel px-3',
        columns === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1',
        dense ? 'py-1' : 'py-2',
        props.class,
      )
    "
  >
    <div
      v-for="item in items"
      :key="item.key"
      :class="
        cn(
          'flex items-center justify-between gap-3 border-b border-cb-border last:border-b-0',
          dense ? 'py-1.5' : 'py-2',
        )
      "
    >
      <dt class="shrink-0 text-xs text-cb-muted">{{ item.label }}</dt>
      <dd class="flex min-w-0 items-center gap-1.5 text-right text-xs text-cb-text-bright">
        <MonoValue v-if="item.mono" :value="item.value" />
        <span v-else class="truncate">{{ item.value }}</span>
        <CopyButton v-if="item.copyable" :text="String(item.value)" variant="ghost" size="xs" />
      </dd>
    </div>
  </dl>
</template>

