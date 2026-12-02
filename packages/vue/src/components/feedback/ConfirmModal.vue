<script setup lang="ts">
import type { PerfProp } from '@/provider/context';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import Modal from './Modal.vue';
import Button from '@/components/actions/Button.vue';

/**
 * Props accepted by the confirmation {@link ConfirmModal} preset dialog.
 */
export interface ConfirmModalProps {
  /** Controlled open visibility (`v-model:open`). */
  open: boolean;
  /** Dialog heading question or title. */
  title: string;
  /** Body explanation text. */
  message?: string;
  /** Confirm button label override. */
  confirmLabel?: string;
  /** Cancel button label override. */
  cancelLabel?: string;
  /** Use semantic danger variant for destructive confirmations. */
  danger?: boolean;
  /** Show spinner on the confirm button while submitting. */
  loading?: boolean;
  /** Unmount body DOM immediately when closed. */
  destroyOnClose?: boolean;
  /** Teleport target selector or `false` to preserve `.cb-scope`. */
  teleportTo?: string | false;
  /** Performance override. */
  perf?: PerfProp;
}

withDefaults(defineProps<ConfirmModalProps>(), {
  danger: false,
  loading: false,
  destroyOnClose: true,
  teleportTo: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:open': [value: boolean];
  confirm: [];
  cancel: [];
}>();

const { t } = useCobhamI18n();

function onCancel(): void {
  emit('cancel');
  emit('update:open', false);
}
</script>

<template>
  <Modal
    :open="open"
    :title="title"
    size="sm"
    :destroy-on-close="destroyOnClose"
    :teleport-to="teleportTo"
    :perf="perf"
    @update:open="(next) => emit('update:open', next)"
    @close="onCancel"
  >
    <p v-if="message" class="text-sm text-cb-text">{{ message }}</p>
    <slot />

    <template #footer>
      <Button
        data-testid="cb-confirm-cancel"
        variant="secondary"
        size="sm"
        :disabled="loading"
        :perf="perf"
        @click="onCancel"
      >
        {{ cancelLabel ?? t('cancel') }}
      </Button>
      <Button
        data-testid="cb-confirm-ok"
        :variant="danger ? 'danger' : 'primary'"
        size="sm"
        :loading="loading"
        :perf="perf"
        @click="emit('confirm')"
      >
        {{ confirmLabel ?? t('confirm') }}
      </Button>
    </template>
  </Modal>
</template>
