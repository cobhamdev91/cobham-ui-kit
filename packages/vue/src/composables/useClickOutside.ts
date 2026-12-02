import { onBeforeUnmount, onMounted, type Ref } from 'vue';

/**
 * Invoke a callback whenever a pointerdown event occurs outside one or more target elements.
 *
 * @param targets Element refs considered inside the active surface.
 * @param onOutside Callback invoked when a pointerdown happens outside all active targets.
 * @param isActive Reactive guard skipping work while the surface is closed.
 */
export function useClickOutside(
  targets: readonly Ref<HTMLElement | null>[],
  onOutside: () => void,
  isActive?: () => boolean,
): void {
  const handlePointerDown = (event: PointerEvent): void => {
    if (isActive && !isActive()) return;
    const node = event.target as Node | null;
    if (!node) return;
    const inside = targets.some((refEl) => refEl.value?.contains(node) ?? false);
    if (!inside) {
      onOutside();
    }
  };

  onMounted(() => {
    if (typeof document !== 'undefined') {
      document.addEventListener('pointerdown', handlePointerDown);
    }
  });

  onBeforeUnmount(() => {
    if (typeof document !== 'undefined') {
      document.removeEventListener('pointerdown', handlePointerDown);
    }
  });
}

