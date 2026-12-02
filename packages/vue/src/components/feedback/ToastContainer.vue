<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import Toast from './Toast.vue';
import { useToast } from './toastStore';

/**
 * Props accepted by the screen-edge {@link ToastContainer}.
 */
export interface ToastContainerProps {
  /** Corner anchor placement inside the viewport. */
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  /** Maximum concurrently visible toast cards. */
  maxVisible?: number;
  /** Teleport target selector or `false` to stay inside `.cb-scope`. */
  teleportTo?: string | false;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional utility classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<ToastContainerProps>(), {
  position: 'bottom-right',
  maxVisible: 5,
  teleportTo: false,
  perf: 'inherit',
});

const { toasts, dismiss } = useToast({ maxVisible: props.maxVisible });

const visibleToasts = computed(() => toasts.value.slice(-props.maxVisible));

const POSITION_CLASSES: Record<NonNullable<ToastContainerProps['position']>, string> = {
  'top-right': 'right-4 top-4',
  'top-left': 'left-4 top-4',
  'bottom-right': 'bottom-4 right-4',
  'bottom-left': 'bottom-4 left-4',
};
</script>

<template>
  <Teleport :to="teleportTo || 'body'" :disabled="teleportTo === false">
    <section
      aria-live="polite"
      :class="
        cn(
          'pointer-events-none fixed z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2',
          POSITION_CLASSES[position],
          props.class,
        )
      "
    >
      <div v-for="entry in visibleToasts" :key="entry.id" class="pointer-events-auto">
        <Toast :entry="entry" :perf="perf" @dismiss="dismiss" />
      </div>
    </section>
  </Teleport>
</template>

