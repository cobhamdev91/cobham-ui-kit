<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import Button from '@/components/actions/Button.vue';
import Badge from '@/components/data/Badge.vue';

/**
 * Props accepted by the sticky detail-pane action footer {@link DetailActionFooter}.
 */
export interface DetailActionFooterProps {
  /** Flag highlighting unsaved modifications. */
  dirty?: boolean;
  /** Show loading indicator on Save action. */
  saving?: boolean;
  /** Show loading indicator on Delete action. */
  deleting?: boolean;
  /** Reveal optional destructive Delete action on the left. */
  canDelete?: boolean;
  /** Disable Save trigger explicitly. */
  saveDisabled?: boolean;
  /** Override Save label. */
  saveLabel?: string;
  /** Override Cancel label. */
  cancelLabel?: string;
  /** Override Delete label. */
  deleteLabel?: string;
  /** Custom unsaved indicator copy. */
  dirtyMessage?: string;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<DetailActionFooterProps>(), {
  dirty: false,
  saving: false,
  deleting: false,
  canDelete: false,
  saveDisabled: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  save: [];
  cancel: [];
  delete: [];
}>();

const { t } = useCobhamI18n();
</script>

<template>
  <footer
    :class="
      cn(
        'cb-panel flex flex-wrap items-center justify-between gap-3 border-t border-cb-border px-4 py-3',
        props.class,
      )
    "
  >
    <div class="flex items-center gap-2">
      <Button
        v-if="canDelete"
        data-testid="cb-detail-delete"
        variant="danger-soft"
        size="sm"
        :loading="deleting"
        :disabled="saving"
        :perf="perf"
        @click="emit('delete')"
      >
        {{ deleteLabel ?? t('delete') }}
      </Button>
      <Badge v-if="dirty" data-testid="cb-detail-dirty" variant="warn">
        {{ dirtyMessage ?? t('unsavedChangesTitle') }}
      </Badge>
    </div>

    <div class="ml-auto flex items-center gap-2">
      <Button
        data-testid="cb-detail-cancel"
        variant="secondary"
        size="sm"
        :disabled="saving || deleting"
        :perf="perf"
        @click="emit('cancel')"
      >
        {{ cancelLabel ?? t('cancel') }}
      </Button>
      <Button
        data-testid="cb-detail-save"
        variant="primary"
        size="sm"
        :loading="saving"
        :disabled="saveDisabled || deleting"
        :perf="perf"
        @click="emit('save')"
      >
        {{ saveLabel ?? t('save') }}
      </Button>
    </div>
  </footer>
</template>

