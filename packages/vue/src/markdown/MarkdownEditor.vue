<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import Button from '@/components/actions/Button.vue';
import MarkdownPreview from './MarkdownPreview.vue';

/**
 * View mode options supported by {@link MarkdownEditor}.
 */
export type MarkdownEditorMode = 'write' | 'preview' | 'split';

/**
 * Props accepted by the write/preview/split {@link MarkdownEditor}.
 */
export interface MarkdownEditorProps {
  /** Raw Markdown text (`v-model`). */
  modelValue: string;
  /** Active display mode (`v-model:mode`, defaults to `'write'`). */
  mode?: MarkdownEditorMode;
  /** Textarea placeholder text. */
  placeholder?: string;
  /** Disable text editing and formatting buttons. */
  disabled?: boolean;
  /** Optional custom URI rewriter forwarded to internal `MarkdownPreview`. */
  resolveImageSrc?: (src: string) => string;
  /** Minimum textarea row height (`10` default). */
  rows?: number;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<MarkdownEditorProps>(), {
  mode: undefined,
  disabled: false,
  rows: 10,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  'update:mode': [mode: MarkdownEditorMode];
}>();

const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);
const internalMode = ref<MarkdownEditorMode>('write');
const activeMode = computed<MarkdownEditorMode>(() => props.mode ?? internalMode.value);

function setMode(next: MarkdownEditorMode): void {
  internalMode.value = next;
  emit('update:mode', next);
}

function wrapSelection(prefix: string, suffix = prefix): void {
  if (props.disabled) return;
  emit('update:modelValue', `${props.modelValue}${props.modelValue ? '\n' : ''}${prefix}${suffix}`);
}
</script>

<template>
  <section :class="cn('cb-panel flex flex-col overflow-hidden border border-cb-border', perfClass, $props.class)">
    <header class="flex flex-wrap items-center justify-between gap-2 border-b border-cb-border bg-cb-header px-3 py-2">
      <div class="flex items-center gap-1">
        <Button
          data-testid="cb-md-mode-write"
          :variant="activeMode === 'write' ? 'primary' : 'ghost'"
          size="xs"
          :perf="perf"
          @click="setMode('write')"
        >
          {{ t('markdownWrite') }}
        </Button>
        <Button
          data-testid="cb-md-mode-preview"
          :variant="activeMode === 'preview' ? 'primary' : 'ghost'"
          size="xs"
          :perf="perf"
          @click="setMode('preview')"
        >
          {{ t('markdownPreview') }}
        </Button>
        <Button
          data-testid="cb-md-mode-split"
          :variant="activeMode === 'split' ? 'primary' : 'ghost'"
          size="xs"
          :perf="perf"
          @click="setMode('split')"
        >
          {{ t('markdownSplit') }}
        </Button>
      </div>

      <div v-if="activeMode !== 'preview'" class="flex items-center gap-1">
        <Button variant="ghost" size="xs" aria-label="Bold" :disabled="disabled" :perf="perf" @click="wrapSelection('**', '**')">
          B
        </Button>
        <Button variant="ghost" size="xs" aria-label="Italic" :disabled="disabled" :perf="perf" @click="wrapSelection('_', '_')">
          I
        </Button>
        <Button variant="ghost" size="xs" aria-label="Inline code" :disabled="disabled" :perf="perf" @click="wrapSelection('`', '`')">
          `
        </Button>
      </div>
    </header>

    <div
      :class="
        cn(
          'grid min-h-0 flex-1',
          activeMode === 'split' ? 'grid-cols-1 divide-y divide-cb-border md:grid-cols-2 md:divide-x md:divide-y-0' : 'grid-cols-1',
        )
      "
    >
      <textarea
        v-if="activeMode === 'write' || activeMode === 'split'"
        :value="modelValue"
        :rows="rows"
        :disabled="disabled"
        :placeholder="placeholder"
        class="cb-mono cb-scroll w-full resize-y bg-cb-deep p-3 text-xs text-cb-text outline-none"
        @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
      />

      <div v-if="activeMode === 'preview' || activeMode === 'split'" class="cb-scroll overflow-y-auto p-3">
        <MarkdownPreview
          :source="modelValue"
          :resolve-image-src="resolveImageSrc"
          :perf="perf"
        />
      </div>
    </div>
  </section>
</template>

