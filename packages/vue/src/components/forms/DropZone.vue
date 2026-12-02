<script setup lang="ts">
import { ref, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import PixelIcon from '@/components/foundations/PixelIcon.vue';
import { partitionFilesByRules, type FileRejection } from './fileValidation';

/**
 * Props accepted by the drag-and-drop pixel {@link DropZone}.
 */
export interface DropZoneProps {
  /** Comma-separated MIME types or file extensions (e.g. `.md,.txt,image/*`). */
  accept?: string;
  /** Allow dropping or selecting multiple files. */
  multiple?: boolean;
  /** Maximum permitted byte size per file. */
  maxSizeBytes?: number;
  /** Disable file drop and file browse dialog. */
  disabled?: boolean;
  /** Custom instruction hint inside the dropzone. */
  hint?: string;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<DropZoneProps>(), {
  multiple: true,
  disabled: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  files: [files: File[]];
  reject: [rejections: FileRejection[]];
}>();

const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);

const inputRef = ref<HTMLInputElement | null>(null);
const dragging = ref(false);

function handleIncoming(list: FileList | File[] | null | undefined): void {
  if (!list || props.disabled) return;
  const sliced = props.multiple ? Array.from(list) : Array.from(list).slice(0, 1);
  const { accepted, rejected } = partitionFilesByRules(sliced, {
    accept: props.accept,
    maxSizeBytes: props.maxSizeBytes,
  });
  if (rejected.length > 0) emit('reject', rejected);
  if (accepted.length > 0) emit('files', accepted);
}

function onDrop(event: DragEvent): void {
  dragging.value = false;
  handleIncoming(event.dataTransfer?.files);
}

function onInputChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  handleIncoming(input.files);
  input.value = '';
}
</script>

<template>
  <div
    data-testid="cb-dropzone"
    :data-dragging="dragging ? 'true' : 'false'"
    :tabindex="disabled ? -1 : 0"
    role="button"
    :aria-disabled="disabled ? 'true' : undefined"
    :class="
      cn(
        'cb-dropzone cb-focusable flex flex-col items-center justify-center gap-2 p-6 text-center',
        dragging ? 'border-cb-primary bg-cb-primary-bg' : undefined,
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        perfClass,
        props.class,
      )
    "
    @click="!disabled && inputRef?.click()"
    @keydown.enter.prevent="!disabled && inputRef?.click()"
    @dragenter.prevent="!disabled && (dragging = true)"
    @dragover.prevent="!disabled && (dragging = true)"
    @dragleave="dragging = false"
    @drop.prevent="onDrop"
  >
    <input
      ref="inputRef"
      type="file"
      class="cb-sr-only"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      @change="onInputChange"
    />
    <PixelIcon name="upload" :size="20" class="text-cb-primary-fg" />
    <p class="text-sm font-medium text-cb-text">
      <slot>{{ hint ?? t('dropHint') }}</slot>
    </p>
    <span class="cb-btn cb-btn-secondary cb-btn-xs">{{ t('dropBrowse') }}</span>
  </div>
</template>

