<script setup lang="ts">
import { provide, ref, watch, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { ACCORDION_CTX_KEY } from './accordionContext';

/**
 * Props accepted by the performance-aware {@link Accordion} group.
 */
export interface AccordionProps {
  /** Controlled open item key(s). */
  modelValue?: string | string[];
  /** Allow multiple items open simultaneously. */
  multiple?: boolean;
  /** Default lazy-mount behavior for child items (`true` avoids rendering closed DOM). */
  lazy?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<AccordionProps>(), {
  multiple: false,
  lazy: true,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:modelValue': [value: string | string[]];
}>();

const { perfClass } = usePerf(() => props.perf);

function normalizeValue(val?: string | string[]): string[] {
  if (Array.isArray(val)) return val;
  return val ? [val] : [];
}

const internalOpen = ref<string[]>(normalizeValue(props.modelValue));
const defaultLazy = ref(props.lazy);

watch(
  () => props.modelValue,
  (next) => {
    if (next !== undefined) {
      internalOpen.value = normalizeValue(next);
    }
  },
);

watch(
  () => props.lazy,
  (next) => {
    defaultLazy.value = next;
  },
);

function toggleItem(value: string): void {
  const exists = internalOpen.value.includes(value);
  let next: string[];
  if (props.multiple) {
    next = exists
      ? internalOpen.value.filter((v) => v !== value)
      : [...internalOpen.value, value];
  } else {
    next = exists ? [] : [value];
  }
  internalOpen.value = next;
  emit('update:modelValue', props.multiple ? next : (next[0] ?? ''));
}

provide(ACCORDION_CTX_KEY, {
  openValues: internalOpen,
  toggleItem,
  defaultLazy,
});
</script>

<template>
  <div :class="cn('flex flex-col gap-2', perfClass, props.class)">
    <slot />
  </div>
</template>
