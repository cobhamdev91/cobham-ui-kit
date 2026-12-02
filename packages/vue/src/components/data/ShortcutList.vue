<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import Kbd from '@/components/foundations/Kbd.vue';

/**
 * Keyboard shortcut entry rendered inside {@link ShortcutList}.
 */
export interface ShortcutEntry {
  /** Sequence of keycap tokens (e.g. `['Ctrl', 'Shift', 'P']`). */
  keys: string[];
  /** Description of the bound command. */
  description: string;
}

/**
 * Named group of shortcuts displayed by {@link ShortcutList}.
 */
export interface ShortcutGroup {
  /** Group section title. */
  title: string;
  /** Shortcuts belonging to the group. */
  items: ShortcutEntry[];
}

/**
 * Props accepted by the cheat-sheet {@link ShortcutList}.
 */
export interface ShortcutListProps {
  /** Categorized shortcut groups. */
  groups: ShortcutGroup[];
  /** Column grid (`1` stacked or `2` multi-column). */
  columns?: 1 | 2;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

withDefaults(defineProps<ShortcutListProps>(), {
  columns: 1,
});
</script>

<template>
  <div
    :class="
      cn(
        'grid gap-4',
        columns === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1',
        $props.class,
      )
    "
  >
    <section v-for="group in groups" :key="group.title" class="cb-panel border border-cb-border p-3">
      <h3 class="mb-2 text-xs font-semibold uppercase tracking-wider text-cb-text-bright">
        {{ group.title }}
      </h3>
      <ul class="divide-y divide-cb-border">
        <li
          v-for="(item, idx) in group.items"
          :key="`${group.title}-${idx}`"
          class="flex items-center justify-between gap-3 py-1.5 text-xs"
        >
          <span class="text-cb-text">{{ item.description }}</span>
          <span class="flex shrink-0 items-center gap-1">
            <Kbd v-for="keyToken in item.keys" :key="keyToken">{{ keyToken }}</Kbd>
          </span>
        </li>
      </ul>
    </section>
  </div>
</template>

