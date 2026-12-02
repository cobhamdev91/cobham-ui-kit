import { ref, type Ref } from 'vue';

/**
 * Viewport-clamped floating menu coordinates computed from a trigger element.
 */
export interface FloatingPosition {
  top: number;
  left: number;
  width: number;
  placement: 'bottom' | 'top';
}

/**
 * Compute viewport-safe floating dropdown/menu coordinates relative to a trigger element.
 *
 * @param triggerRef Ref to the trigger DOM element.
 * @param options Alignment, offset, and estimated menu height.
 * @returns Reactive coordinates and `reposition()` helper.
 */
export function useFloatingPosition(
  triggerRef: Ref<HTMLElement | null>,
  options: { offset?: number; estimatedHeight?: number; minWidth?: number } = {},
) {
  const offset = options.offset ?? 4;
  const estimatedHeight = options.estimatedHeight ?? 260;
  const minWidth = options.minWidth ?? 220;

  const position = ref<FloatingPosition>({
    top: 0,
    left: 0,
    width: minWidth,
    placement: 'bottom',
  });

  const reposition = (): void => {
    const el = triggerRef.value;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;

    const width = Math.max(rect.width, minWidth);
    const spaceBelow = vh - rect.bottom;
    const shouldFlip = spaceBelow < estimatedHeight && rect.top > spaceBelow;
    const placement: 'bottom' | 'top' = shouldFlip ? 'top' : 'bottom';
    const top = shouldFlip
      ? Math.max(8, rect.top - estimatedHeight - offset)
      : Math.min(vh - 40, rect.bottom + offset);
    const left = Math.max(8, Math.min(rect.left, vw - width - 8));

    position.value = { top, left, width, placement };
  };

  return { position, reposition };
}

