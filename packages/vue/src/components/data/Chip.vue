<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { X } from 'lucide-vue-next';
import { cn } from '@/lib/cn';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import type { BadgeVariants } from './Badge.vue';

/**
 * Props accepted by the removable filter/tag {@link Chip}.
 */
export interface ChipProps {
  /** Semantic color variant. */
  variant?: BadgeVariants['variant'];
  /** Display an integrated close button emitting `remove`. */
  removable?: boolean;
  /** Accessible remove button label overriding i18n `close`. */
  removeLabel?: string;
  /** Disable removal clicks. */
  disabled?: boolean;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<ChipProps>(), {
  variant: 'info',
  removable: false,
  disabled: false,
});

const emit = defineEmits<{ remove: [] }>();
const { t } = useCobhamI18n();

const VARIANT_CLASS: Record<NonNullable<ChipProps['variant']>, string> = {
  primary: 'cb-badge-primary',
  info: 'cb-badge-info',
  warn: 'cb-badge-warn',
  danger: 'cb-badge-danger',
  neutral: 'cb-badge-neutral',
};
</script>

<template>
  <span :class="cn('cb-badge px-2 py-0.5', VARIANT_CLASS[variant ?? 'info'], props.class)">
    <slot />
    <button
      v-if="removable"
      type="button"
      :disabled="disabled"
      :aria-label="removeLabel ?? t('close')"
      class="cb-focusable ml-0.5 inline-flex h-4 w-4 cursor-pointer items-center justify-center hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
      @click.stop="emit('remove')"
    >
      <X class="h-3 w-3" aria-hidden="true" />
    </button>
  </span>
</template>

