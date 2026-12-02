<script setup lang="ts">
import { computed, onMounted, ref, watch, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import Badge from '@/components/data/Badge.vue';
import CopyButton from '@/components/actions/CopyButton.vue';
import { highlightCode, renderSanitizedIntoElement } from './sanitize';

/**
 * Props accepted by the syntax-highlighted {@link CodeBlock}.
 */
export interface CodeBlockProps {
  /** Source code string rendered and copied cleanly. */
  code: string;
  /** Optional syntax language hint (`ts`, `bash`, `json`, `sql`, `go`, etc.). */
  language?: string;
  /** Optional filename header badge. */
  filename?: string;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional utility classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<CodeBlockProps>(), {
  perf: 'inherit',
});

const { perfClass } = usePerf(() => props.perf);
const codeElRef = ref<HTMLElement | null>(null);
const highlighted = computed(() => highlightCode(props.code, props.language));

function syncCodeDom(): void {
  renderSanitizedIntoElement(codeElRef.value, highlighted.value.html);
}

onMounted(syncCodeDom);
watch(highlighted, syncCodeDom);
</script>

<template>
  <figure :class="cn('cb-panel-recessed overflow-hidden border border-cb-border', perfClass, $props.class)">
    <header class="flex items-center justify-between gap-2 border-b border-cb-border bg-cb-header px-3 py-1.5">
      <div class="flex min-w-0 items-center gap-2">
        <span v-if="filename" class="cb-mono truncate text-xs font-semibold text-cb-text-bright">
          {{ filename }}
        </span>
        <Badge variant="neutral" class="cb-mono uppercase">
          {{ highlighted.language }}
        </Badge>
      </div>

      <CopyButton :text="code" variant="ghost" size="xs" :perf="perf" />
    </header>

    <pre class="cb-scroll overflow-x-auto bg-cb-deep p-3 text-xs leading-relaxed text-cb-text"><code ref="codeElRef" :class="cn('hljs cb-mono', `language-${highlighted.language}`)" /></pre>
  </figure>
</template>

