<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import type { PixelIconName } from '@cobham/ui-core';
import { RadioGroupIndicator, RadioGroupItem, RadioGroupRoot } from 'reka-ui';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/** Rich card option descriptor for {@link RadioCard}. */
export interface RadioCardOption {
  value: string;
  title: string;
  description?: string;
  badge?: string;
  icon?: PixelIconName;
  disabled?: boolean;
}

/**
 * Props accepted by the card-style {@link RadioCard} selector.
 */
export interface RadioCardProps {
  /** Selected option value (`v-model`). */
  modelValue: string;
  /** Card option items. */
  options: readonly RadioCardOption[];
  /** Disable entire radio card group. */
  disabled?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<RadioCardProps>(), {
  disabled: false,
  perf: 'inherit',
});

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
const { perfClass } = usePerf(() => props.perf);
</script>

<template>
  <RadioGroupRoot
    :model-value="modelValue"
    :disabled="disabled"
    :class="cn('grid gap-2.5 sm:grid-cols-2', perfClass, props.class)"
    @update:model-value="emit('update:modelValue', String($event))"
  >
    <RadioGroupItem
      v-for="opt in options"
      :key="opt.value"
      :value="opt.value"
      :disabled="disabled || opt.disabled"
      :class="
        cn(
          'cb-card cb-focusable flex cursor-pointer items-start gap-3 p-3 text-left',
          modelValue === opt.value ? 'border-cb-info-border bg-cb-info-bg' : 'cb-card-interactive',
          (disabled || opt.disabled) ? 'cursor-not-allowed opacity-50' : undefined,
        )
      "
    >
      <span class="cb-radio mt-0.5 shrink-0" :data-state="modelValue === opt.value ? 'checked' : 'unchecked'">
        <RadioGroupIndicator class="block h-2 w-2 bg-cb-info-fg" />
      </span>
      <span class="min-w-0 flex-1">
        <span class="flex items-center justify-between gap-2">
          <span class="flex items-center gap-1.5 text-sm font-bold text-cb-text-bright">
            <PixelIcon v-if="opt.icon" :name="opt.icon" :size="14" />
            <span>{{ opt.title }}</span>
          </span>
          <span v-if="opt.badge" class="cb-badge cb-badge-neutral">{{ opt.badge }}</span>
        </span>
        <span v-if="opt.description" class="mt-1 block text-xs text-cb-muted">{{ opt.description }}</span>
      </span>
    </RadioGroupItem>
  </RadioGroupRoot>
</template>

