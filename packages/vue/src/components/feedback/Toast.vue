<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import type { PixelIconName } from '@cobham/ui-core';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import PixelIcon from '@/components/foundations/PixelIcon.vue';
import type { ToastEntry, ToastTone } from './toastStore';

/**
 * Props accepted by a single pixel notification {@link Toast}.
 */
export interface ToastProps {
  /** Notification descriptor to display. */
  entry: ToastEntry;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<ToastProps>(), {
  perf: 'inherit',
});

const emit = defineEmits<{
  dismiss: [id: string];
}>();

const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);

const TONE_MAP: Record<ToastTone, { border: string; icon: PixelIconName; iconClass: string }> = {
  info: { border: 'border-cb-info', icon: 'info', iconClass: 'text-cb-info-fg' },
  success: { border: 'border-cb-primary', icon: 'check', iconClass: 'text-cb-primary-fg' },
  warn: { border: 'border-cb-warn', icon: 'alert', iconClass: 'text-cb-warn-fg' },
  danger: { border: 'border-cb-danger', icon: 'alert', iconClass: 'text-cb-danger-fg' },
};

function handleAction(): void {
  props.entry.onAction?.();
  emit('dismiss', props.entry.id);
}
</script>

<template>
  <div
    data-testid="cb-toast"
    role="status"
    :class="
      cn(
        'cb-toast cb-contain flex items-start gap-3 p-3',
        TONE_MAP[entry.tone ?? 'info'].border,
        perfClass,
        props.class,
      )
    "
  >
    <PixelIcon
      :name="TONE_MAP[entry.tone ?? 'info'].icon"
      :size="16"
      :class="cn('mt-0.5 shrink-0', TONE_MAP[entry.tone ?? 'info'].iconClass)"
    />

    <div class="min-w-0 flex-1">
      <p v-if="entry.title" class="text-sm font-semibold text-cb-text-bright">{{ entry.title }}</p>
      <p class="text-xs text-cb-text">{{ entry.message }}</p>
      <button
        v-if="entry.actionLabel"
        type="button"
        class="cb-btn cb-btn-ghost cb-btn-xs mt-1.5"
        @click="handleAction"
      >
        {{ entry.actionLabel }}
      </button>
    </div>

    <button
      type="button"
      data-testid="cb-toast-close"
      class="cb-focusable shrink-0 text-cb-muted hover:text-cb-text"
      :aria-label="t('close')"
      @click="emit('dismiss', entry.id)"
    >
      <PixelIcon name="close" :size="12" />
    </button>
  </div>
</template>

