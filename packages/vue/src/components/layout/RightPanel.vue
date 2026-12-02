<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import ConfirmModal from '@/components/feedback/ConfirmModal.vue';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Props accepted by the expandable workbench {@link RightPanel} with unsaved-changes guard.
 */
export interface RightPanelProps {
  /** Controlled open visibility (`v-model:open`). */
  open: boolean;
  /** Panel header title. */
  title?: string;
  /** Current width preset (`normal` or expanded `wide`). */
  widthMode?: 'normal' | 'wide';
  /** CSS width when `widthMode === 'normal'`. */
  normalWidth?: string;
  /** CSS width when `widthMode === 'wide'`. */
  wideWidth?: string;
  /** Prompt user via `ConfirmModal` before closing with unsaved edits. */
  dirty?: boolean;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Teleport target for the unsaved-changes confirm modal (`false` default). */
  teleportTo?: string | false;
  /** Additional utility classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<RightPanelProps>(), {
  widthMode: 'normal',
  normalWidth: '380px',
  wideWidth: '640px',
  dirty: false,
  teleportTo: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:open': [open: boolean];
  'update:widthMode': [mode: 'normal' | 'wide'];
  close: [];
  discard: [];
}>();

const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);
const confirmOpen = ref(false);

const activeWidth = computed(() =>
  props.widthMode === 'wide' ? props.wideWidth : props.normalWidth,
);

function requestClose(): void {
  if (props.dirty) {
    confirmOpen.value = true;
    return;
  }
  emit('update:open', false);
  emit('close');
}

function confirmDiscard(): void {
  confirmOpen.value = false;
  emit('discard');
  emit('update:open', false);
  emit('close');
}

function toggleWidth(): void {
  emit('update:widthMode', props.widthMode === 'normal' ? 'wide' : 'normal');
}
</script>

<template>
  <aside
    v-if="open"
    :data-width-mode="widthMode"
    :class="cn('cb-sidebar cb-contain flex h-full flex-col border-l border-r-0 border-cb-border', perfClass, props.class)"
    :style="{ width: activeWidth }"
  >
    <header class="cb-header flex items-center justify-between gap-2 border-b border-cb-border px-3 py-2.5">
      <h2 class="truncate text-sm font-semibold text-cb-text-bright">
        <slot name="title">{{ title }}</slot>
      </h2>

      <div class="flex shrink-0 items-center gap-1">
        <slot name="header-actions" />
        <button
          type="button"
          data-testid="cb-right-panel-width"
          class="cb-btn cb-btn-ghost cb-btn-xs"
          :aria-label="widthMode === 'wide' ? t('collapsePanel') : t('expandPanel')"
          @click="toggleWidth"
        >
          <PixelIcon name="chevron-right" :size="12" :class="widthMode === 'wide' ? '' : 'rotate-180'" />
        </button>
        <button
          type="button"
          data-testid="cb-right-panel-close"
          class="cb-btn cb-btn-ghost cb-btn-xs"
          :aria-label="t('close')"
          @click="requestClose"
        >
          <PixelIcon name="close" :size="12" />
        </button>
      </div>
    </header>

    <div class="cb-scroll min-h-0 flex-1 overflow-y-auto p-4">
      <slot />
    </div>

    <div v-if="$slots.footer" class="shrink-0">
      <slot name="footer" />
    </div>

    <ConfirmModal
      :open="confirmOpen"
      :title="t('unsavedChangesTitle')"
      :message="t('unsavedChangesMessage')"
      :confirm-label="t('discardChanges')"
      :cancel-label="t('keepEditing')"
      danger
      :teleport-to="teleportTo"
      :perf="perf"
      @update:open="(val) => (confirmOpen = val)"
      @confirm="confirmDiscard"
    />
  </aside>
</template>

