<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import type { PixelIconName } from '@cobham/ui-core';
import { cn } from '@/lib/cn';
import PixelIcon from '@/components/foundations/PixelIcon.vue';
import Badge from '@/components/data/Badge.vue';

/**
 * Navigation destination rendered in {@link BottomNav}.
 */
export interface BottomNavItem {
  /** Unique route/tab ID. */
  id: string;
  /** Concise label. */
  label: string;
  /** Optional sprite icon. */
  icon?: PixelIconName;
  /** Optional notification count badge. */
  badge?: string | number;
}

/**
 * Props accepted by the responsive mobile {@link BottomNav} bar.
 */
export interface BottomNavProps {
  /** Active item identifier (`v-model`). */
  modelValue: string;
  /** Navigation tabs displayed side by side. */
  items: BottomNavItem[];
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = defineProps<BottomNavProps>();

const emit = defineEmits<{
  'update:modelValue': [id: string];
  select: [item: BottomNavItem];
}>();

function choose(item: BottomNavItem): void {
  emit('update:modelValue', item.id);
  emit('select', item);
}
</script>

<template>
  <nav
    :class="
      cn(
        'cb-panel flex items-stretch justify-around border-t border-cb-border px-2 py-1',
        props.class,
      )
    "
  >
    <button
      v-for="item in items"
      :key="item.id"
      type="button"
      :aria-current="modelValue === item.id ? 'page' : undefined"
      :class="
        cn(
          'cb-focusable flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-2 py-1 text-xs',
          modelValue === item.id ? 'text-cb-primary-fg font-semibold' : 'text-cb-muted',
        )
      "
      @click="choose(item)"
    >
      <div class="relative inline-flex items-center">
        <PixelIcon v-if="item.icon" :name="item.icon" :size="16" />
        <Badge v-if="item.badge !== undefined" variant="primary" class="ml-1 text-[10px]">
          {{ item.badge }}
        </Badge>
      </div>
      <span class="truncate">{{ item.label }}</span>
    </button>
  </nav>
</template>

