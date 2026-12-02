<script setup lang="ts">
import { onBeforeUnmount, ref, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the keyboard & pointer resizable {@link SplitPane}.
 */
export interface SplitPaneProps {
  /** Primary pane percentage (`15..85`, `50` default). */
  modelValue?: number;
  /** Split direction (`horizontal` places panes side-by-side). */
  orientation?: 'horizontal' | 'vertical';
  /** Minimum allowed percentage for the primary pane. */
  minPercent?: number;
  /** Maximum allowed percentage for the primary pane. */
  maxPercent?: number;
  /** Step size on arrow key press. */
  stepPercent?: number;
  /** Additional utility classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<SplitPaneProps>(), {
  modelValue: 50,
  orientation: 'horizontal',
  minPercent: 15,
  maxPercent: 85,
  stepPercent: 5,
});

const emit = defineEmits<{
  'update:modelValue': [percent: number];
}>();

const containerRef = ref<HTMLElement | null>(null);
const dragging = ref(false);

function clamp(val: number): number {
  return Math.max(props.minPercent, Math.min(props.maxPercent, Math.round(val)));
}

function updateFromPointer(event: PointerEvent): void {
  const el = containerRef.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const ratio =
    props.orientation === 'horizontal'
      ? (event.clientX - rect.left) / Math.max(1, rect.width)
      : (event.clientY - rect.top) / Math.max(1, rect.height);
  emit('update:modelValue', clamp(ratio * 100));
}

function stopDrag(): void {
  dragging.value = false;
  if (typeof window !== 'undefined') {
    window.removeEventListener('pointermove', updateFromPointer);
    window.removeEventListener('pointerup', stopDrag);
  }
}

function startDrag(event: PointerEvent): void {
  event.preventDefault();
  dragging.value = true;
  if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', updateFromPointer);
    window.addEventListener('pointerup', stopDrag);
  }
}

function onKeydown(event: KeyboardEvent): void {
  const increaseKey = props.orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';
  const decreaseKey = props.orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';
  if (event.key === increaseKey) {
    event.preventDefault();
    emit('update:modelValue', clamp(props.modelValue + props.stepPercent));
  } else if (event.key === decreaseKey) {
    event.preventDefault();
    emit('update:modelValue', clamp(props.modelValue - props.stepPercent));
  }
}

onBeforeUnmount(stopDrag);
</script>

<template>
  <div
    ref="containerRef"
    :class="
      cn(
        'flex min-h-0 overflow-hidden border border-cb-border',
        orientation === 'horizontal' ? 'flex-row' : 'flex-col',
        props.class,
      )
    "
  >
    <div
      class="min-h-0 min-w-0 overflow-auto"
      :style="{ flexBasis: `${clamp(modelValue)}%`, flexGrow: 0, flexShrink: 0 }"
    >
      <slot name="first" />
    </div>

    <div
      role="separator"
      tabindex="0"
      :aria-orientation="orientation"
      :aria-valuemin="minPercent"
      :aria-valuemax="maxPercent"
      :aria-valuenow="modelValue"
      :class="
        cn(
          'cb-focusable shrink-0 bg-cb-border transition-colors hover:bg-cb-primary',
          orientation === 'horizontal' ? 'w-1.5 cursor-col-resize' : 'h-1.5 cursor-row-resize',
          dragging ? 'bg-cb-primary' : undefined,
        )
      "
      @pointerdown="startDrag"
      @keydown="onKeydown"
    />

    <div class="min-h-0 min-w-0 flex-1 overflow-auto">
      <slot name="second" />
    </div>
  </div>
</template>

