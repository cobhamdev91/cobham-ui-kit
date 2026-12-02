<script setup lang="ts">
import { ref, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import Button from '@/components/actions/Button.vue';
import PixelIcon from '@/components/foundations/PixelIcon.vue';
import { formatByteSize, partitionFilesByRules, type FileRejection } from './fileValidation';

/**
 * Props accepted by the compact button-driven {@link FilePicker}.
 */
export interface FilePickerProps {
  /** Currently picked files (`v-model`). */
  modelValue?: File[];
  /** Comma-separated accepted extensions or MIME filters. */
  accept?: string;
  /** Allow choosing multiple files. */
  multiple?: boolean;
  /** Optional per-file byte size limit. */
  maxSizeBytes?: number;
  /** Trigger button label override. */
  label?: string;
  /** Disable file selection and removal. */
  disabled?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<FilePickerProps>(), {
  modelValue: () => [],
  multiple: true,
  disabled: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:modelValue': [files: File[]];
  reject: [rejections: FileRejection[]];
}>();

const { t } = useCobhamI18n();
const inputRef = ref<HTMLInputElement | null>(null);

function onChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  if (!input.files) return;
  const { accepted, rejected } = partitionFilesByRules(input.files, {
    accept: props.accept,
    maxSizeBytes: props.maxSizeBytes,
  });
  if (rejected.length > 0) emit('reject', rejected);
  const next = props.multiple ? [...props.modelValue, ...accepted] : accepted.slice(0, 1);
  emit('update:modelValue', next);
  input.value = '';
}

function removeFile(index: number): void {
  if (props.disabled) return;
  emit(
    'update:modelValue',
    props.modelValue.filter((_, idx) => idx !== index),
  );
}
</script>

<template>
  <div :class="cn('flex flex-col gap-2', props.class)">
    <input
      ref="inputRef"
      type="file"
      class="cb-sr-only"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      @change="onChange"
    />
    <div>
      <Button
        variant="secondary"
        size="sm"
        :disabled="disabled"
        :perf="perf"
        @click="inputRef?.click()"
      >
        <template #prefix>
          <PixelIcon name="folder" :size="14" />
        </template>
        {{ label ?? t('dropBrowse') }}
      </Button>
    </div>

    <ul v-if="modelValue.length > 0" class="flex flex-col gap-1">
      <li
        v-for="(file, idx) in modelValue"
        :key="`${file.name}-${idx}`"
        class="flex items-center justify-between gap-2 border border-cb-border bg-cb-panel px-2 py-1 text-xs"
      >
        <span class="inline-flex min-w-0 items-center gap-2">
          <PixelIcon name="file" :size="12" />
          <span class="truncate text-cb-text">{{ file.name }}</span>
          <span class="cb-mono text-cb-muted">{{ formatByteSize(file.size) }}</span>
        </span>
        <button
          type="button"
          :data-testid="`cb-file-remove-${idx}`"
          :disabled="disabled"
          class="cb-focusable text-cb-muted hover:text-cb-danger-fg"
          :aria-label="t('delete')"
          @click="removeFile(idx)"
        >
          <PixelIcon name="close" :size="11" />
        </button>
      </li>
    </ul>
  </div>
</template>

