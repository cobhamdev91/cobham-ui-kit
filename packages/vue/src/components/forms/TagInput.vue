<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Props accepted by the multi-chip {@link TagInput} with optional keyword/regex mode toggle.
 */
export interface TagInputProps {
  /** Active list of committed tags (`v-model`). */
  modelValue: string[];
  /** Matching mode displayed on badge and applied when committing values. */
  mode?: 'keyword' | 'regex';
  /** Allow switching between keyword and regex modes. */
  allowModeToggle?: boolean;
  /** Optional upper cap on number of tags. */
  maxTags?: number;
  /** Allow duplicate string tags. */
  allowDuplicates?: boolean;
  /** Placeholder when empty. */
  placeholder?: string;
  /** Disabled state. */
  disabled?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<TagInputProps>(), {
  mode: 'keyword',
  allowModeToggle: false,
  allowDuplicates: false,
  disabled: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:modelValue': [tags: string[]];
  'update:mode': [mode: 'keyword' | 'regex'];
  'invalid-regex': [pattern: string];
}>();

const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);

const draft = ref('');
const hasRegexError = ref(false);

const canAddMore = computed(
  () => props.maxTags === undefined || props.modelValue.length < props.maxTags,
);

function commitDraft(): void {
  const value = draft.value.trim();
  if (!value || !canAddMore.value || props.disabled) return;
  if (!props.allowDuplicates && props.modelValue.includes(value)) {
    draft.value = '';
    return;
  }

  if (props.mode === 'regex') {
    try {
      new RegExp(value);
      hasRegexError.value = false;
    } catch {
      hasRegexError.value = true;
      emit('invalid-regex', value);
      return;
    }
  }

  emit('update:modelValue', [...props.modelValue, value]);
  draft.value = '';
  hasRegexError.value = false;
}

function removeAt(index: number): void {
  if (props.disabled) return;
  emit(
    'update:modelValue',
    props.modelValue.filter((_, idx) => idx !== index),
  );
}

function toggleMode(): void {
  if (props.disabled) return;
  const next = props.mode === 'keyword' ? 'regex' : 'keyword';
  hasRegexError.value = false;
  emit('update:mode', next);
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter' || event.key === ',') {
    event.preventDefault();
    commitDraft();
  } else if (event.key === 'Backspace' && draft.value.length === 0 && props.modelValue.length > 0) {
    removeAt(props.modelValue.length - 1);
  }
}
</script>

<template>
  <div
    :class="
      cn(
        'cb-input flex min-h-9 flex-wrap items-center gap-1.5 px-2 py-1',
        hasRegexError ? 'cb-input-error' : undefined,
        perfClass,
        props.class,
      )
    "
  >
    <span
      v-for="(tag, idx) in modelValue"
      :key="`${tag}-${idx}`"
      class="cb-badge cb-badge-neutral inline-flex items-center gap-1"
    >
      <span class="cb-mono text-xs">{{ tag }}</span>
      <button
        type="button"
        :data-testid="`cb-tag-remove-${idx}`"
        :disabled="disabled"
        class="cb-focusable inline-flex items-center text-cb-muted hover:text-cb-danger-fg"
        :aria-label="t('delete')"
        @click="removeAt(idx)"
      >
        <PixelIcon name="close" :size="10" />
      </button>
    </span>

    <input
      v-model="draft"
      type="text"
      :disabled="disabled || !canAddMore"
      :placeholder="placeholder ?? t('addTagPlaceholder')"
      class="min-w-28 flex-1 bg-transparent text-sm text-cb-text outline-none placeholder:text-cb-muted"
      @keydown="onKeydown"
    />

    <button
      v-if="allowModeToggle"
      type="button"
      data-testid="cb-tag-mode-toggle"
      :disabled="disabled"
      class="cb-btn cb-btn-ghost cb-btn-xs cb-mono ml-auto shrink-0"
      @click="toggleMode"
    >
      {{ mode === 'regex' ? t('regexMode') : t('keywordMode') }}
    </button>
  </div>
</template>

