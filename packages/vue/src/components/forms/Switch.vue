<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { SwitchRoot, SwitchThumb } from 'reka-ui';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the pixel sliding-block {@link Switch}.
 */
export interface SwitchProps {
  /** Checked state (`v-model`). */
  modelValue: boolean;
  /** Optional visible label. */
  label?: string;
  /** Optional helper note below label. */
  description?: string;
  /** Disable toggling. */
  disabled?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<SwitchProps>(), {
  disabled: false,
  perf: 'inherit',
});

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>();
const { perfClass } = usePerf(() => props.perf);
</script>

<template>
  <label :class="cn('inline-flex cursor-pointer items-center gap-2.5 select-none', disabled ? 'cursor-not-allowed opacity-50' : undefined, perfClass, props.class)">
    <SwitchRoot
      :model-value="modelValue"
      :disabled="disabled"
      class="cb-switch-track cb-focusable shrink-0"
      @update:model-value="emit('update:modelValue', Boolean($event))"
    >
      <SwitchThumb class="cb-switch-thumb" />
    </SwitchRoot>
    <span v-if="label || description || $slots.default" class="flex flex-col">
      <span class="text-sm font-semibold text-cb-text">
        <slot>{{ label }}</slot>
      </span>
      <span v-if="description" class="text-xs text-cb-muted">{{ description }}</span>
    </span>
  </label>
</template>

