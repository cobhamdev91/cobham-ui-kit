import { ref } from 'vue';

/**
 * Simple boolean open/close state helper for disclosures, popovers, and drawers.
 *
 * @param initial Initial open state.
 * @returns Reactive state and control callbacks.
 */
export function useDisclosure(initial = false) {
  const isOpen = ref(initial);

  const open = (): void => {
    isOpen.value = true;
  };
  const close = (): void => {
    isOpen.value = false;
  };
  const toggle = (): void => {
    isOpen.value = !isOpen.value;
  };

  return { isOpen, open, close, toggle };
}

