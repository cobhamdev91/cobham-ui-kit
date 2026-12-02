import { computed, unref, type MaybeRef, type Ref } from 'vue';

/**
 * Inputs for fixed-height virtual list slicing.
 */
export interface VirtualSliceOptions {
  totalCount: Ref<number>;
  itemHeight: MaybeRef<number>;
  containerHeight: MaybeRef<number>;
  scrollTop: Ref<number>;
  overscan?: number;
}

/**
 * Compute bounded visible index range and padding offsets for virtualized lists and tables.
 * Handles `0`, `1`, and large (`5,000+`) item counts safely without runaway DOM counts.
 *
 * @param options Reactive list geometry parameters.
 * @returns Visible `[start, end)` bounds, `offsetTop`, and `totalHeight`.
 */
export function useVirtualSlice(options: VirtualSliceOptions) {
  const overscan = Math.max(0, options.overscan ?? 4);
  const itemHeight = computed(() => Math.max(1, unref(options.itemHeight)));
  const containerHeight = computed(() => Math.max(1, unref(options.containerHeight)));

  const totalHeight = computed(() => Math.max(0, options.totalCount.value * itemHeight.value));

  const visibleRange = computed(() => {
    const count = options.totalCount.value;
    if (count <= 0) {
      return { start: 0, end: 0 };
    }

    const maxScroll = Math.max(0, totalHeight.value - containerHeight.value);
    const clampedScroll = Math.max(0, Math.min(options.scrollTop.value, maxScroll));
    const rawStart = Math.floor(clampedScroll / itemHeight.value);
    const visibleCount = Math.max(1, Math.ceil(containerHeight.value / itemHeight.value));

    const start = Math.max(0, rawStart - overscan);
    const end = Math.min(count, rawStart + visibleCount + overscan);
    return { start, end };
  });

  const offsetTop = computed(() => visibleRange.value.start * itemHeight.value);

  return {
    totalHeight,
    visibleRange,
    offsetTop,
  };
}
