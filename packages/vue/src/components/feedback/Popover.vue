<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the floating {@link Popover} container.
 */
export interface PopoverProps {
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial open state. */
  defaultOpen?: boolean;
  /** Preferred side relative to trigger. */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Alignment along the trigger edge. */
  align?: 'start' | 'center' | 'end';
  /** Teleport target selector or `false` to preserve `.cb-scope`. */
  teleportTo?: string | false;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional classes for popover content. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<PopoverProps>(), {
  open: undefined,
  defaultOpen: false,
  side: 'bottom',
  align: 'center',
  teleportTo: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:open': [value: boolean];
}>();

const { perfClass } = usePerf(() => props.perf);
</script>

<template>
  <PopoverRoot
    :open="open"
    :default-open="defaultOpen"
    @update:open="(val) => emit('update:open', val)"
  >
    <PopoverTrigger as-child>
      <slot name="trigger" />
    </PopoverTrigger>
    <PopoverPortal :to="teleportTo || undefined" :disabled="teleportTo === false">
      <PopoverContent
        :side="side"
        :align="align"
        :side-offset="6"
        :class="cn('cb-dropdown-menu cb-contain z-50 p-3', perfClass, props.class)"
      >
        <slot />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

