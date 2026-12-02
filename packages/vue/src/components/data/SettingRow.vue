<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import Badge from '@/components/data/Badge.vue';

/**
 * Props accepted by a horizontal settings row {@link SettingRow}.
 */
export interface SettingRowProps {
  /** Setting name displayed in bold on the left. */
  label: string;
  /** Explanatory helper description below the label. */
  description?: string;
  /** Optional inline tag badge beside the title. */
  badge?: string;
  /** Visually mute row when disabled. */
  disabled?: boolean;
  /** Stack label and control vertically for wide inputs. */
  vertical?: boolean;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<SettingRowProps>(), {
  disabled: false,
  vertical: false,
});
</script>

<template>
  <div
    :class="
      cn(
        'flex justify-between gap-4 border-b border-cb-border py-3 last:border-b-0',
        vertical ? 'flex-col items-stretch' : 'flex-wrap items-center',
        disabled ? 'opacity-50' : undefined,
        props.class,
      )
    "
  >
    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm font-semibold text-cb-text-bright">{{ label }}</span>
        <Badge v-if="badge" variant="info">{{ badge }}</Badge>
      </div>
      <p v-if="description" class="mt-0.5 text-xs text-cb-muted">{{ description }}</p>
      <div v-if="$slots.meta" class="mt-1 text-xs text-cb-muted">
        <slot name="meta" />
      </div>
    </div>

    <div class="flex shrink-0 items-center gap-2">
      <slot />
    </div>
  </div>
</template>

