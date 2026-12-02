<script setup lang="ts" generic="T = Record<string, unknown>">
import { computed, ref, toRef, watch, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useVirtualSlice } from '@/composables/useVirtualSlice';

/**
 * Props accepted by the GPU-safe fixed-height {@link VirtualList}.
 */
export interface VirtualListProps<TItem = Record<string, unknown>> {
  /** Backing list items (supports `5,000+` entries with bounded DOM rendering). */
  items: TItem[];
  /** Fixed row height in CSS pixels. */
  itemHeight: number;
  /** Visible viewport height in CSS pixels (`360` by default). */
  containerHeight?: number;
  /** Extra buffer rows rendered above and below the visible window. */
  overscan?: number;
  /** Optional item property name used as the Vue `:key`. */
  keyField?: string;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional utility classes for the scrolling viewport. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<VirtualListProps<T>>(), {
  containerHeight: 360,
  overscan: 4,
  perf: 'inherit',
});

const { perfClass } = usePerf(() => props.perf);
const viewportRef = ref<HTMLElement | null>(null);
const scrollTop = ref(0);

const { totalHeight, visibleRange, offsetTop } = useVirtualSlice({
  totalCount: toRef(() => props.items.length),
  itemHeight: toRef(() => props.itemHeight),
  containerHeight: toRef(() => props.containerHeight),
  scrollTop,
  overscan: props.overscan,
});

const visibleEntries = computed(() =>
  props.items.slice(visibleRange.value.start, visibleRange.value.end).map((item, offset) => ({
    item,
    index: visibleRange.value.start + offset,
  })),
);

watch(
  () => props.items.length,
  (count) => {
    const maxScroll = Math.max(0, count * props.itemHeight - props.containerHeight);
    if (scrollTop.value > maxScroll) {
      scrollTop.value = maxScroll;
      if (viewportRef.value) viewportRef.value.scrollTop = maxScroll;
    }
  },
);

function onScroll(event: Event): void {
  scrollTop.value = (event.target as HTMLElement).scrollTop;
}

function resolveKey(item: T, index: number): string | number {
  if (props.keyField && typeof item === 'object' && item !== null) {
    const record = item as Record<string, unknown>;
    const raw = record[props.keyField];
    if (typeof raw === 'string' || typeof raw === 'number') return raw;
  }
  return index;
}
</script>

<template>
  <div
    ref="viewportRef"
    data-testid="cb-virtual-list"
    :class="cn('cb-scroll cb-contain overflow-y-auto', perfClass, props.class)"
    :style="{ height: `${containerHeight}px` }"
    @scroll="onScroll"
  >
    <div class="relative w-full" :style="{ height: `${totalHeight}px` }">
      <div :style="{ transform: `translateY(${offsetTop}px)` }">
        <div
          v-for="entry in visibleEntries"
          :key="resolveKey(entry.item, entry.index)"
          class="cb-virtual-row cb-contain"
          :style="{ height: `${itemHeight}px` }"
        >
          <slot :item="entry.item" :index="entry.index" />
        </div>
      </div>
    </div>
  </div>
</template>
