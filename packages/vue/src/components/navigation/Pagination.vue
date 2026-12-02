<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import Button from '@/components/actions/Button.vue';

/**
 * Props accepted by the bounds-clamped {@link Pagination} bar.
 */
export interface PaginationProps {
  /** Active 1-based page index (`v-model:page`). */
  page: number;
  /** Total item count across all pages. */
  total: number;
  /** Number of items per page (`20` by default). */
  pageSize?: number;
  /** Disable all pagination navigation controls. */
  disabled?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<PaginationProps>(), {
  pageSize: 20,
  disabled: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:page': [page: number];
  change: [page: number];
}>();

const { t } = useCobhamI18n();

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / Math.max(1, props.pageSize))));
const clampedPage = computed(() => Math.min(Math.max(1, props.page), totalPages.value));

const visiblePages = computed(() => {
  const maxButtons = 5;
  const tp = totalPages.value;
  if (tp <= maxButtons) {
    return Array.from({ length: tp }, (_, idx) => idx + 1);
  }
  const half = Math.floor(maxButtons / 2);
  let start = Math.max(1, clampedPage.value - half);
  const end = Math.min(tp, start + maxButtons - 1);
  start = Math.max(1, end - maxButtons + 1);
  return Array.from({ length: end - start + 1 }, (_, idx) => start + idx);
});

function goTo(target: number): void {
  if (props.disabled) return;
  const bounded = Math.min(Math.max(1, target), totalPages.value);
  if (bounded === clampedPage.value) return;
  emit('update:page', bounded);
  emit('change', bounded);
}
</script>

<template>
  <nav aria-label="Pagination" :class="cn('flex flex-wrap items-center justify-between gap-3', props.class)">
    <span class="cb-mono text-xs text-cb-muted">
      {{ t('pageOf', { page: clampedPage, total: totalPages }) }}
    </span>

    <div class="flex items-center gap-1">
      <Button
        data-testid="cb-page-prev"
        variant="secondary"
        size="xs"
        :disabled="disabled || clampedPage <= 1"
        :perf="perf"
        @click="goTo(clampedPage - 1)"
      >
        {{ t('previous') }}
      </Button>

      <Button
        v-for="num in visiblePages"
        :key="num"
        :variant="num === clampedPage ? 'primary' : 'secondary'"
        size="xs"
        :disabled="disabled"
        :perf="perf"
        :aria-current="num === clampedPage ? 'page' : undefined"
        @click="goTo(num)"
      >
        <span class="cb-mono">{{ num }}</span>
      </Button>

      <Button
        data-testid="cb-page-next"
        variant="secondary"
        size="xs"
        :disabled="disabled || clampedPage >= totalPages"
        :perf="perf"
        @click="goTo(clampedPage + 1)"
      >
        {{ t('next') }}
      </Button>
    </div>
  </nav>
</template>

