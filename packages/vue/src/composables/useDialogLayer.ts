import { computed, getCurrentInstance, onBeforeUnmount, ref } from 'vue';

const activeStack = ref<number[]>([]);
let nextLayerId = 1;

/**
 * Coordinate stacked modal/drawer layers so only the top-most layer reacts to Escape/backdrop dismissal.
 *
 * @returns Layer identity and stack control helpers.
 */
export function useDialogLayer() {
  const layerId = nextLayerId++;

  const openLayer = (): void => {
    if (!activeStack.value.includes(layerId)) {
      activeStack.value = [...activeStack.value, layerId];
    }
  };

  const closeLayer = (): void => {
    if (activeStack.value.includes(layerId)) {
      activeStack.value = activeStack.value.filter((id) => id !== layerId);
    }
  };

  const isTopMost = computed(() => {
    const stack = activeStack.value;
    return stack.length > 0 && stack[stack.length - 1] === layerId;
  });

  const depth = computed(() => activeStack.value.indexOf(layerId));

  if (getCurrentInstance()) {
    onBeforeUnmount(() => {
      closeLayer();
    });
  }

  return {
    layerId,
    isTopMost,
    depth,
    openLayer,
    closeLayer,
  };
}
