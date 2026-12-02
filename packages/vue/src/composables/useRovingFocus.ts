import { ref, type Ref } from 'vue';

/**
 * Manage roving keyboard selection index across vertical or horizontal widget lists.
 *
 * @param countRef Reactive number of navigable items.
 * @returns Active index ref and keyboard movement helpers.
 */
export function useRovingFocus(countRef: Ref<number>) {
  const activeIndex = ref(-1);

  const clampIndex = (idx: number): number => {
    const total = countRef.value;
    if (total <= 0) return -1;
    if (idx < 0) return total - 1;
    if (idx >= total) return 0;
    return idx;
  };

  const moveNext = (): number => {
    activeIndex.value = clampIndex(activeIndex.value + 1);
    return activeIndex.value;
  };

  const movePrev = (): number => {
    activeIndex.value = clampIndex(activeIndex.value - 1);
    return activeIndex.value;
  };

  const moveHome = (): number => {
    activeIndex.value = countRef.value > 0 ? 0 : -1;
    return activeIndex.value;
  };

  const moveEnd = (): number => {
    activeIndex.value = countRef.value > 0 ? countRef.value - 1 : -1;
    return activeIndex.value;
  };

  const reset = (): void => {
    activeIndex.value = -1;
  };

  return { activeIndex, moveNext, movePrev, moveHome, moveEnd, reset };
}

