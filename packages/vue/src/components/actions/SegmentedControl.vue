<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/** Option descriptor for {@link SegmentedControl}. */
export interface SegmentedOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/**
 * Props accepted by the pixel {@link SegmentedControl}.
 */
export interface SegmentedControlProps {
  /** Active option value (`v-model`). */
  modelValue: string;
  /** Selectable option items. */
  options: readonly SegmentedOption[];
  /** Size variant. */
  size?: 'sm' | 'md';
  /** Disable entire control. */
  disabled?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<SegmentedControlProps>(), {
  size: 'sm',
  disabled: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  change: [value: string];
}>();

const { perfClass } = usePerf(() => props.perf);
const btnRefs = ref<HTMLButtonElement[]>([]);

const enabledOptions = computed(() => props.options.filter((o) => !o.disabled));

function selectValue(value: string): void {
  if (props.disabled || value === props.modelValue) return;
  emit('update:modelValue', value);
  emit('change', value);
}

function onKeyDown(event: KeyboardEvent, currentValue: string): void {
  const list = enabledOptions.value;
  if (list.length === 0) return;
  const idx = list.findIndex((o) => o.value === currentValue);
  let targetIdx: number;
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    targetIdx = (idx + 1) % list.length;
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    targetIdx = (idx - 1 + list.length) % list.length;
  } else if (event.key === 'Home') {
    targetIdx = 0;
  } else if (event.key === 'End') {
    targetIdx = list.length - 1;
  } else {
    return;
  }

  event.preventDefault();
  const nextOption = list[targetIdx];
  if (!nextOption) return;
  selectValue(nextOption.value);
  const domIdx = props.options.findIndex((o) => o.value === nextOption.value);
  btnRefs.value[domIdx]?.focus();
}
</script>

<template>
  <div
    role="radiogroup"
    :class="cn('cb-panel-recessed inline-flex p-0.5 gap-0.5', perfClass, props.class)"
  >
    <button
      v-for="opt in options"
      :key="opt.value"
      ref="btnRefs"
      type="button"
      role="radio"
      :aria-checked="modelValue === opt.value"
      :disabled="disabled || opt.disabled"
      :tabindex="modelValue === opt.value ? 0 : -1"
      :class="
        cn(
          'cb-btn border-0 shadow-none',
          size === 'sm' ? 'cb-btn-xs' : 'cb-btn-sm',
          modelValue === opt.value
            ? 'bg-cb-info-bg text-cb-info-fg border-2 border-cb-info-border'
            : 'bg-transparent text-cb-muted hover:bg-cb-hover hover:text-cb-text',
        )
      "
      @click="selectValue(opt.value)"
      @keydown="onKeyDown($event, opt.value)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>
