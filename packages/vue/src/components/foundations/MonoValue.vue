<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the tabular monospace {@link MonoValue} HUD label.
 */
export interface MonoValueProps {
  /** Primary numeric or code value displayed in tabular monospace. */
  value?: string | number;
  /** Optional prefix badge/label before the value. */
  prefix?: string;
  /** Optional unit suffix after the value. */
  unit?: string;
  /** Visual semantic color role. */
  tone?: 'default' | 'primary' | 'info' | 'warn' | 'danger' | 'muted';
  /** Additional classes merged onto the root span. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<MonoValueProps>(), {
  tone: 'default',
});

const TONE_CLASS: Record<NonNullable<MonoValueProps['tone']>, string> = {
  default: 'text-cb-text-bright',
  primary: 'text-cb-primary-fg',
  info: 'text-cb-info-fg',
  warn: 'text-cb-warn-fg',
  danger: 'text-cb-danger-fg',
  muted: 'text-cb-muted',
};
</script>

<template>
  <span :class="cn('cb-mono inline-flex items-baseline gap-1 font-bold', TONE_CLASS[tone], props.class)">
    <span v-if="prefix" class="text-xs font-semibold text-cb-muted">{{ prefix }}</span>
    <slot>{{ value }}</slot>
    <span v-if="unit" class="text-xs font-semibold text-cb-muted">{{ unit }}</span>
  </span>
</template>

