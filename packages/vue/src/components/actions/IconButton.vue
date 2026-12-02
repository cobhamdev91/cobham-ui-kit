<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import type { PixelIconName } from '@cobham/ui-core';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import Button, { type ButtonVariants } from './Button.vue';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Props accepted by the square pixel {@link IconButton}.
 */
export interface IconButtonProps {
  /** Required accessible label describing the icon action. */
  label: string;
  /** Optional built-in pixel sprite icon name. */
  icon?: PixelIconName;
  /** Visual variant passed to Button. */
  variant?: ButtonVariants['variant'];
  /** Square button size preset. */
  size?: ButtonVariants['size'];
  /** Disabled state. */
  disabled?: boolean;
  /** Loading state. */
  loading?: boolean;
  /** Performance mode override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<IconButtonProps>(), {
  variant: 'ghost',
  size: 'sm',
  disabled: false,
  loading: false,
  perf: 'inherit',
});

const sizeClass = computed(() => {
  switch (props.size) {
    case 'xs':
      return 'w-7 px-0';
    case 'sm':
      return 'w-8 px-0';
    case 'lg':
      return 'w-11 px-0';
    case 'md':
    default:
      return 'w-9.5 px-0';
  }
});
</script>

<template>
  <Button
    :variant="variant"
    :size="size"
    :disabled="disabled"
    :loading="loading"
    :perf="perf"
    :aria-label="label"
    :title="label"
    :class="cn('shrink-0', sizeClass, props.class)"
  >
    <slot>
      <PixelIcon v-if="icon" :name="icon" :size="size === 'xs' ? 14 : 16" />
    </slot>
  </Button>
</template>

