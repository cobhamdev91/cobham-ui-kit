<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { RefreshCw } from 'lucide-vue-next';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import { usePerf } from '@/provider/usePerf';
import Button, { type ButtonVariants } from './Button.vue';

/**
 * Props accepted by the {@link RefreshButton}.
 */
export interface RefreshButtonProps {
  /** Spin the refresh icon while data is fetching. */
  loading?: boolean;
  /** Accessible / visible label overriding i18n `refresh`. */
  label?: string;
  /** Render icon-only square button when `true`. */
  iconOnly?: boolean;
  /** Visual variant. */
  variant?: ButtonVariants['variant'];
  /** Size preset. */
  size?: ButtonVariants['size'];
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<RefreshButtonProps>(), {
  loading: false,
  iconOnly: false,
  variant: 'secondary',
  size: 'sm',
  perf: 'inherit',
});

const { t } = useCobhamI18n();
const { isLite } = usePerf(() => props.perf);
</script>

<template>
  <Button
    :variant="variant"
    :size="size"
    :disabled="loading"
    :perf="perf"
    :aria-label="label ?? t('refresh')"
    :class="props.class"
  >
    <RefreshCw
      :class="cn('h-3.5 w-3.5', loading && !isLite ? 'cb-spinner' : undefined)"
      aria-hidden="true"
    />
    <span v-if="!iconOnly">{{ label ?? t('refresh') }}</span>
  </Button>
</template>

