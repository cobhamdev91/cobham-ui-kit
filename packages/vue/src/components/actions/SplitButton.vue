<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import Button, { type ButtonProps } from '@/components/actions/Button.vue';
import DropdownMenu from '@/components/actions/DropdownMenu.vue';
import PixelIcon from '@/components/foundations/PixelIcon.vue';
import type { DropdownMenuItem } from './menuTypes';

/**
 * Props accepted by the two-segment {@link SplitButton}.
 */
export interface SplitButtonProps {
  /** Primary action label. */
  label: string;
  /** Secondary actions opened from the chevron menu button. */
  items: DropdownMenuItem[];
  /** Visual button variant. */
  variant?: ButtonProps['variant'];
  /** Button size preset. */
  size?: ButtonProps['size'];
  /** Disable both primary and menu triggers. */
  disabled?: boolean;
  /** Loading state applied to primary trigger. */
  loading?: boolean;
  /** Teleport target for dropdown menu or `false` to remain inside `.cb-scope`. */
  teleportTo?: string | false;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<SplitButtonProps>(), {
  variant: 'primary',
  size: 'md',
  disabled: false,
  loading: false,
  teleportTo: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'primary-click': [event: MouseEvent];
  select: [id: string, item: DropdownMenuItem];
}>();
</script>

<template>
  <div :class="cn('inline-flex items-stretch gap-0', props.class)">
    <Button
      data-testid="cb-split-primary"
      :variant="variant"
      :size="size"
      :disabled="disabled"
      :loading="loading"
      :perf="perf"
      class="border-r-0"
      @click="emit('primary-click', $event)"
    >
      <slot name="prefix" />
      <span>{{ label }}</span>
    </Button>

    <DropdownMenu
      :items="items"
      :disabled="disabled || loading"
      :teleport-to="teleportTo"
      :perf="perf"
      @select="(id, item) => emit('select', id, item)"
    >
      <template #trigger="{ open, toggle }">
        <Button
          data-testid="cb-split-toggle"
          :variant="variant"
          :size="size"
          :disabled="disabled || loading"
          :perf="perf"
          :aria-expanded="open ? 'true' : 'false'"
          aria-haspopup="menu"
          class="px-2"
          @click="toggle"
        >
          <PixelIcon name="chevron-down" :size="12" />
        </Button>
      </template>
    </DropdownMenu>
  </div>
</template>

