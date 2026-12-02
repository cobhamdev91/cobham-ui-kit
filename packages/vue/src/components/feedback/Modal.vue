<script setup lang="ts">
import { onBeforeUnmount, watch, type HTMLAttributes } from 'vue';
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import { useDialogLayer } from '@/composables/useDialogLayer';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Props accepted by the stacked-layer pixel {@link Modal}.
 */
export interface ModalProps {
  /** Controlled open visibility (`v-model:open`). */
  open: boolean;
  /** Optional modal title rendered in the header. */
  title?: string;
  /** Optional concise description rendered under the title. */
  description?: string;
  /** Width preset for the dialog frame. */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Unmount body DOM immediately when closed (recommended to release heavy children). */
  destroyOnClose?: boolean;
  /** Allow closing when clicking outside on the backdrop overlay. */
  closeOnBackdrop?: boolean;
  /** Allow closing via `Escape` when this modal is top-most in `useDialogLayer`. */
  closeOnEscape?: boolean;
  /** Teleport target selector or `false` to preserve `.cb-scope` tokens inline. */
  teleportTo?: string | false;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional utility classes for the dialog panel. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<ModalProps>(), {
  size: 'md',
  destroyOnClose: true,
  closeOnBackdrop: true,
  closeOnEscape: true,
  teleportTo: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:open': [value: boolean];
  close: [];
}>();

const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);
const { isTopMost, depth, openLayer, closeLayer } = useDialogLayer();

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) openLayer();
    else closeLayer();
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  closeLayer();
});

const SIZE_MAP: Record<NonNullable<ModalProps['size']>, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

function requestClose(): void {
  emit('update:open', false);
  emit('close');
}

function handleOpenChange(next: boolean): void {
  if (!next) {
    requestClose();
  } else {
    emit('update:open', true);
  }
}

function onEscapeKeyDown(event: KeyboardEvent): void {
  if (!props.closeOnEscape || !isTopMost.value) {
    event.preventDefault();
    return;
  }
  requestClose();
}

function onInteractOutside(event: Event): void {
  if (!props.closeOnBackdrop || !isTopMost.value) {
    event.preventDefault();
  }
}
</script>

<template>
  <DialogRoot v-if="!destroyOnClose || open" :open="open" @update:open="handleOpenChange">
    <DialogPortal :to="teleportTo || undefined" :disabled="teleportTo === false">
      <DialogOverlay
        class="fixed inset-0 flex items-center justify-center p-4"
        :style="{
          zIndex: 100 + Math.max(0, depth) * 10,
          background: 'color-mix(in srgb, var(--cb-stage) 76%, transparent)',
        }"
      />
      <DialogContent
        :data-top-most="isTopMost ? 'true' : 'false'"
        :aria-describedby="description ? undefined : undefined"
        :class="
          cn(
            'cb-dialog cb-contain fixed left-1/2 top-1/2 flex max-h-[88vh] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col',
            SIZE_MAP[size],
            perfClass,
            props.class,
          )
        "
        :style="{ zIndex: 101 + Math.max(0, depth) * 10 }"
        @escape-key-down="onEscapeKeyDown"
        @interact-outside="onInteractOutside"
      >
        <header class="cb-header flex items-center justify-between gap-3 border-b border-cb-border px-4 py-3">
          <div class="min-w-0">
            <DialogTitle v-if="title || $slots.title" class="truncate text-sm font-semibold text-cb-text-bright">
              <slot name="title">{{ title }}</slot>
            </DialogTitle>
            <DialogTitle v-else class="cb-sr-only">Dialog</DialogTitle>
            <DialogDescription v-if="description" class="mt-0.5 text-xs text-cb-muted">
              {{ description }}
            </DialogDescription>
          </div>
          <DialogClose
            class="cb-focusable shrink-0 p-1 text-cb-muted hover:text-cb-text"
            :aria-label="t('close')"
          >
            <PixelIcon name="close" :size="14" />
          </DialogClose>
        </header>

        <div class="cb-scroll min-h-0 flex-1 overflow-y-auto p-4">
          <slot />
        </div>

        <footer
          v-if="$slots.footer"
          class="flex items-center justify-end gap-2 border-t border-cb-border bg-cb-panel px-4 py-3"
        >
          <slot name="footer" />
        </footer>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

