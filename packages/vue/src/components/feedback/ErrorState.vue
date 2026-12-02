<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import PixelIcon from '@/components/foundations/PixelIcon.vue';
import Button from '@/components/actions/Button.vue';

/**
 * Props accepted by the standardized {@link ErrorState} recovery panel.
 */
export interface ErrorStateProps {
  /** Heading overriding i18n `errorTitle`. */
  title?: string;
  /** Error message text to display. */
  message: string;
  /** Optional retry button label overriding i18n `retry`. */
  retryLabel?: string;
  /** Show retry CTA button when `true`. */
  showRetry?: boolean;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<ErrorStateProps>(), {
  showRetry: true,
});

const emit = defineEmits<{ retry: [] }>();
const { t } = useCobhamI18n();
</script>

<template>
  <div role="alert" :class="cn('cb-alert cb-alert-danger flex flex-col items-center justify-center gap-2 px-6 py-6 text-center', props.class)">
    <PixelIcon name="alert" :size="26" />
    <h3 class="text-sm font-bold">{{ title ?? t('errorTitle') }}</h3>
    <p class="max-w-md text-xs opacity-95">{{ message }}</p>
    <div class="mt-1 flex items-center gap-2">
      <Button
        v-if="showRetry"
        variant="danger"
        size="sm"
        class="cb-error-retry"
        @click="emit('retry')"
      >
        {{ retryLabel ?? t('retry') }}
      </Button>
      <slot name="actions" />
    </div>
  </div>
</template>

