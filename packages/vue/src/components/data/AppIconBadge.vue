<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import type { PixelIconName } from '@cobham/ui-core';
import { cn } from '@/lib/cn';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Props accepted by the framed sprite {@link AppIconBadge}.
 */
export interface AppIconBadgeProps {
  /** Pixel icon sprite identifier. */
  icon: PixelIconName;
  /** Accessible title / visible tooltip label. */
  label?: string;
  /** Semantic color frame tone. */
  tone?: 'primary' | 'info' | 'warn' | 'danger' | 'neutral';
  /** Square size preset. */
  size?: 'sm' | 'md' | 'lg';
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<AppIconBadgeProps>(), {
  tone: 'primary',
  size: 'md',
});

const TONE_CLASSES: Record<NonNullable<AppIconBadgeProps['tone']>, string> = {
  primary: 'border-cb-primary bg-cb-primary-bg text-cb-primary-fg',
  info: 'border-cb-info bg-cb-info-bg text-cb-info-fg',
  warn: 'border-cb-warn bg-cb-warn-bg text-cb-warn-fg',
  danger: 'border-cb-danger bg-cb-danger-bg text-cb-danger-fg',
  neutral: 'border-cb-border-hi bg-cb-panel text-cb-text',
};

const SIZE_MAP: Record<NonNullable<AppIconBadgeProps['size']>, { box: string; icon: number }> = {
  sm: { box: 'h-7 w-7', icon: 14 },
  md: { box: 'h-9 w-9', icon: 18 },
  lg: { box: 'h-12 w-12', icon: 24 },
};
</script>

<template>
  <span
    :title="label"
    :class="
      cn(
        'inline-flex shrink-0 items-center justify-center border-2',
        TONE_CLASSES[tone],
        SIZE_MAP[size].box,
        props.class,
      )
    "
  >
    <PixelIcon :name="icon" :size="SIZE_MAP[size].icon" :label="label" />
  </span>
</template>

