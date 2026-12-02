<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import type { PixelIconName } from '@cobham/ui-core';
import { cn } from '@/lib/cn';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Props accepted by the standardized {@link EmptyState} placeholder card.
 */
export interface EmptyStateProps {
  /** Custom heading overriding i18n `emptyTitle`. */
  title?: string;
  /** Custom explanation overriding i18n `emptyDescription`. */
  description?: string;
  /** Pixel sprite icon displayed above title. */
  icon?: PixelIconName;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<EmptyStateProps>(), {
  icon: 'scroll',
});

const { t } = useCobhamI18n();
</script>

<template>
  <div :class="cn('cb-panel-recessed flex flex-col items-center justify-center gap-2 px-6 py-8 text-center', props.class)">
    <PixelIcon :name="icon" :size="28" />
    <h3 class="text-sm font-bold text-cb-text-bright">{{ title ?? t('emptyTitle') }}</h3>
    <p class="max-w-md text-xs text-cb-muted">{{ description ?? t('emptyDescription') }}</p>
    <div v-if="$slots.actions" class="mt-2 flex flex-wrap justify-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>

