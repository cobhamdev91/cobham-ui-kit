<script setup lang="ts">
import { computed, onMounted, ref, watch, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { renderSanitizedIntoElement, sanitizeMarkdownToHtml } from './sanitize';

/**
 * Props accepted by the XSS-hardened pixel {@link MarkdownPreview}.
 */
export interface MarkdownPreviewProps {
  /** Markdown document text parsed via `marked` and sanitized via `DOMPurify`. */
  source: string;
  /** Optional custom resolver transforming `<img src>` URIs safely. */
  resolveImageSrc?: (src: string) => string;
  /** Automatically annotate external links with `target="_blank" rel="noopener noreferrer"`. */
  allowExternalLinks?: boolean;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional utility classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<MarkdownPreviewProps>(), {
  allowExternalLinks: true,
  perf: 'inherit',
});

const { perfClass } = usePerf(() => props.perf);
const contentRef = ref<HTMLElement | null>(null);

const safeHtml = computed(() =>
  sanitizeMarkdownToHtml(props.source, {
    resolveImageSrc: props.resolveImageSrc,
    allowExternalLinks: props.allowExternalLinks,
  }),
);

function syncHtml(): void {
  renderSanitizedIntoElement(contentRef.value, safeHtml.value);
}

onMounted(syncHtml);
watch(safeHtml, syncHtml);
</script>

<template>
  <article
    ref="contentRef"
    :class="
      cn(
        'cb-prose prose-sm max-w-none text-cb-text [&_a]:text-cb-info-fg [&_a]:underline [&_code]:bg-cb-deep [&_code]:px-1 [&_code]:font-mono [&_h1]:mb-3 [&_h1]:text-xl [&_h1]:font-bold [&_h1]:text-cb-text-bright [&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-cb-text-bright [&_p]:mb-2 [&_pre]:border [&_pre]:border-cb-border [&_pre]:bg-cb-deep [&_pre]:p-3 [&_ul]:list-disc [&_ul]:pl-5',
        perfClass,
        props.class,
      )
    "
  />
</template>

