<script setup lang="ts">
import { nextTick, ref, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the inline click/double-click {@link EditableText} control.
 */
export interface EditableTextProps {
  /** Committed text value (`v-model`). */
  modelValue: string;
  /** Fallback text when `modelValue` is empty. */
  placeholder?: string;
  /** Disable entering edit mode. */
  disabled?: boolean;
  /** Use `<textarea>` instead of `<input>` when editing multi-line text. */
  multiline?: boolean;
  /** Trim leading and trailing whitespace on save. */
  trim?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional utility classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<EditableTextProps>(), {
  placeholder: '',
  disabled: false,
  multiline: false,
  trim: true,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  save: [value: string];
  cancel: [];
}>();

const { perfClass } = usePerf(() => props.perf);
const editing = ref(false);
const draft = ref(props.modelValue);
const canceled = ref(false);
const inputRef = ref<HTMLInputElement | HTMLTextAreaElement | null>(null);

async function beginEdit(): Promise<void> {
  if (props.disabled) return;
  canceled.value = false;
  draft.value = props.modelValue;
  editing.value = true;
  await nextTick();
  inputRef.value?.focus();
}

function commit(): void {
  if (!editing.value || canceled.value) return;
  editing.value = false;
  const finalValue = props.trim ? draft.value.trim() : draft.value;
  if (finalValue !== props.modelValue) {
    emit('update:modelValue', finalValue);
  }
  emit('save', finalValue);
}

function cancelEdit(): void {
  if (!editing.value) return;
  canceled.value = true;
  editing.value = false;
  draft.value = props.modelValue;
  emit('cancel');
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    cancelEdit();
    return;
  }
  if (!props.multiline && event.key === 'Enter') {
    event.preventDefault();
    commit();
  } else if (props.multiline && event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    commit();
  }
}
</script>

<template>
  <div :class="cn('inline-block w-full', props.class)">
    <textarea
      v-if="editing && multiline"
      ref="inputRef"
      v-model="draft"
      data-testid="cb-editable-input"
      rows="3"
      :class="cn('cb-textarea w-full', perfClass)"
      @blur="commit"
      @keydown="onKeydown"
    />
    <input
      v-else-if="editing"
      ref="inputRef"
      v-model="draft"
      data-testid="cb-editable-input"
      type="text"
      :class="cn('cb-input w-full', perfClass)"
      @blur="commit"
      @keydown="onKeydown"
    />
    <div
      v-else
      data-testid="cb-editable-display"
      :tabindex="disabled ? -1 : 0"
      :class="
        cn(
          'cb-focusable min-h-8 cursor-text border border-transparent px-2 py-1 text-sm text-cb-text hover:border-cb-border',
          disabled ? 'cursor-default opacity-60 hover:border-transparent' : undefined,
        )
      "
      @dblclick="beginEdit"
      @keydown.enter.prevent="beginEdit"
    >
      <span v-if="modelValue">{{ modelValue }}</span>
      <span v-else class="text-cb-muted">{{ placeholder }}</span>
    </div>
  </div>
</template>

