<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import Button from '@/components/actions/Button.vue';

/**
 * Props accepted by the sticky bulk-selection {@link FloatingBar}.
 */
export interface FloatingBarProps {
  /** Show bar when items are selected or context action is active. */
  visible: boolean;
  /** Number of selected records displayed via i18n copy. */
  selectedCount?: number;
  /** Clear selection label override. */
  clearLabel?: string;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<FloatingBarProps>(), {
  perf: 'inherit',
});

const emit = defineEmits<{
  clear: [];
}>();

const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);
</script>

<template>
  <div
    v-if="visible"
    :class="
      cn(
        'cb-dialog cb-contain sticky bottom-4 z-30 mx-auto flex w-fit max-w-full flex-wrap items-center gap-3 px-4 py-2.5',
        perfClass,
        props.class,
      )
    "
  >
    <span v-if="selectedCount !== undefined" class="cb-mono text-xs font-semibold text-cb-text-bright">
      {{ t('itemsSelected', { count: selectedCount }) }}
    </span>
    <slot />
    <div v-if="$slots.actions" class="flex items-center gap-2">
      <slot name="actions" />
    </div>
    <Button
      data-testid="cb-floating-clear"
      variant="ghost"
      size="xs"
      :perf="perf"
      @click="emit('clear')"
    >
      {{ clearLabel ?? t('clear') }}
    </Button>
  </div>
</template>

