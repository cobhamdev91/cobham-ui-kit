<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the foundational {@link Surface} pixel container.
 */
export interface SurfaceProps {
  /** Visual surface treatment (`stage` outer backdrop, `panel` container, `recessed` inset, or plain `surface`). */
  variant?: 'stage' | 'surface' | 'panel' | 'recessed';
  /** Optional HTML tag to render. */
  as?: string;
  /** Override rendering performance level for this subtree (`inherit` | `full` | `balanced` | `lite`). */
  perf?: PerfProp;
  /** Additional classes merged onto the root element. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<SurfaceProps>(), {
  variant: 'surface',
  as: 'div',
  perf: 'inherit',
});

const { perfClass } = usePerf(() => props.perf);

const rootClasses = computed(() => {
  const variantMap: Record<NonNullable<SurfaceProps['variant']>, string> = {
    stage: 'cb-stage',
    surface: 'cb-surface',
    panel: 'cb-panel',
    recessed: 'cb-panel-recessed',
  };
  return cn(variantMap[props.variant], perfClass.value, props.class);
});
</script>

<template>
  <component :is="as" :class="rootClasses">
    <slot />
  </component>
</template>

