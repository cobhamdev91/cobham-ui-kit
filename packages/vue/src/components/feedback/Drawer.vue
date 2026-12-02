<script setup lang="ts">
import { onBeforeUnmount, watch, type HTMLAttributes } from 'vue';
import {
  DialogClose,
  DialogContent,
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
 * Edge placement options for {@link Drawer}.
 */
export type DrawerPlacement = 'left' | 'right' | 'top' | 'bottom';

/**
 * Props accepted by the edge-anchored slide-over {@link Drawer}.
 */
export interface DrawerProps {
  /** Controlled open visibility (`v-model:open`). */
  open: boolean;
  /** Optional header title. */
  title?: string;
  /** Screen edge to anchor the drawer against. */
  placement?: DrawerPlacement;
  /** Width (horizontal) or height (vertical) dimension CSS value. */
  size?: string;
  /** Unmount drawer body on close. */
  destroyOnClose?: boolean;
  /** Close on backdrop click. */
  closeOnBackdrop?: boolean;
  /** Close on Escape when top-most layer. */
  closeOnEscape?: boolean;
  /** Teleport target selector or `false` to preserve `.cb-scope`. */
  teleportTo?: string | false;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional utility classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<DrawerProps>(), {
  placement: 'right',
  size: '380px',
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

const PLACEMENT_CLASSES: Record<DrawerPlacement, string> = {
  right: 'right-0 top-0 bottom-0 max-w-[92vw]',
  left: 'left-0 top-0 bottom-0 max-w-[92vw]',
  top: 'top-0 left-0 right-0 max-h-[88vh]',
  bottom: 'bottom-0 left-0 right-0 max-h-[88vh]',
};

function requestClose(): void {
  emit('update:open', false);
  emit('close');
}
</script>

<template>
  <DialogRoot v-if="!destroyOnClose || open" :open="open" @update:open="(next) => !next && requestClose()">
    <DialogPortal :to="teleportTo || undefined" :disabled="teleportTo === false">
      <DialogOverlay
        class="fixed inset-0"
        :style="{
          zIndex: 100 + Math.max(0, depth) * 10,
          background: 'color-mix(in srgb, var(--cb-bg-stage) 72%, transparent)',
        }"
      />
      <DialogContent
        :data-placement="placement"
        :aria-describedby="undefined"
        :class="
          cn(
            'cb-drawer cb-contain fixed flex flex-col',
            PLACEMENT_CLASSES[placement],
            perfClass,
            props.class,
          )
        "
        :style="{
          zIndex: 101 + Math.max(0, depth) * 10,
          width: placement === 'left' || placement === 'right' ? size : '100%',
          height: placement === 'top' || placement === 'bottom' ? size : '100%',
        }"
        @escape-key-down="
          (e) => {
            if (!closeOnEscape || !isTopMost) e.preventDefault();
            else requestClose();
          }
        "
        @interact-outside="
          (e) => {
            if (!closeOnBackdrop || !isTopMost) e.preventDefault();
          }
        "
      >
        <header class="cb-header flex items-center justify-between gap-2 border-b border-cb-border px-4 py-3">
          <DialogTitle v-if="title" class="truncate text-sm font-semibold text-cb-text-bright">
            {{ title }}
          </DialogTitle>
          <DialogTitle v-else class="cb-sr-only">Drawer</DialogTitle>
          <DialogClose class="cb-focusable p-1 text-cb-muted hover:text-cb-text" :aria-label="t('close')">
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

