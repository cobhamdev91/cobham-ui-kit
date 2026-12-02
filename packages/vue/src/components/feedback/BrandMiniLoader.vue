<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';

/**
 * Props accepted by the 4-tile retro {@link BrandMiniLoader}.
 */
export interface BrandMiniLoaderProps {
  /** Accessible status text (`loading` i18n default). */
  label?: string;
  /** Pixel matrix scale preset. */
  size?: 'sm' | 'md';
  /** Performance tier override (`lite` suppresses pulse animation). */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<BrandMiniLoaderProps>(), {
  size: 'md',
  perf: 'inherit',
});

const { t } = useCobhamI18n();
const { isLite } = usePerf(() => props.perf);
</script>

<template>
  <span
    role="status"
    :aria-label="label ?? t('loading')"
    :data-perf-lite="isLite ? 'true' : 'false'"
    :class="cn('inline-flex items-center gap-2', props.class)"
  >
    <span
      :class="
        cn(
          'grid grid-cols-2 gap-0.5',
          size === 'sm' ? 'h-3 w-3' : 'h-4 w-4',
        )
      "
    >
      <span :class="cn('bg-cb-primary', !isLite ? 'cb-pulse animate-pulse' : undefined)" />
      <span class="bg-cb-info opacity-80" />
      <span class="bg-cb-info opacity-60" />
      <span :class="cn('bg-cb-primary', !isLite ? 'cb-pulse animate-pulse' : undefined)" />
    </span>
    <span v-if="label" class="cb-mono text-xs text-cb-muted">{{ label }}</span>
  </span>
</template>

