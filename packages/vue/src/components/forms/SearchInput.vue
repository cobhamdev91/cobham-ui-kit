<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { Search, X } from 'lucide-vue-next';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the {@link SearchInput} field with integrated clear action.
 */
export interface SearchInputProps {
  /** Controlled search string (`v-model`). */
  modelValue: string;
  /** Placeholder overriding i18n `searchPlaceholder`. */
  placeholder?: string;
  /** Accessible clear label overriding i18n `clear`. */
  clearLabel?: string;
  /** Disable input. */
  disabled?: boolean;
  /** Input ID. */
  id?: string;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<SearchInputProps>(), {
  disabled: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  clear: [];
}>();

const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);

function onInput(event: Event): void {
  const target = event.target as HTMLInputElement;
  emit('update:modelValue', target.value);
}

function handleClear(): void {
  emit('update:modelValue', '');
  emit('clear');
}
</script>

<template>
  <div :class="cn('relative flex items-center', perfClass, props.class)">
    <Search class="pointer-events-none absolute left-2.5 h-4 w-4 text-cb-muted" aria-hidden="true" />
    <input
      :id="id"
      type="search"
      :value="modelValue"
      :disabled="disabled"
      :placeholder="placeholder ?? t('searchPlaceholder')"
      class="cb-input pl-8 pr-8"
      @input="onInput"
    />
    <button
      v-if="modelValue.length > 0 && !disabled"
      type="button"
      class="cb-search-clear cb-focusable absolute right-2 inline-flex h-5 w-5 cursor-pointer items-center justify-center text-cb-muted hover:text-cb-text"
      :aria-label="clearLabel ?? t('clear')"
      @click="handleClear"
    >
      <X class="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  </div>
</template>

