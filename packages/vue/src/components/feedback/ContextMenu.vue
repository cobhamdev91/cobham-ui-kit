<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuPortal,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from 'reka-ui';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import PixelIcon from '@/components/foundations/PixelIcon.vue';
import Kbd from '@/components/foundations/Kbd.vue';
import type { DropdownMenuItem } from '@/components/actions/menuTypes';

/**
 * Props accepted by the right-click {@link ContextMenu}.
 */
export interface ContextMenuProps {
  /** Action entries rendered inside the context menu. */
  items: DropdownMenuItem[];
  /** Disable right-click opening. */
  disabled?: boolean;
  /** Teleport target selector or `false` to preserve `.cb-scope`. */
  teleportTo?: string | false;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional classes merged onto menu surface. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<ContextMenuProps>(), {
  disabled: false,
  teleportTo: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  select: [id: string, item: DropdownMenuItem];
}>();

const { perfClass } = usePerf(() => props.perf);
</script>

<template>
  <ContextMenuRoot>
    <ContextMenuTrigger :disabled="disabled" as-child>
      <slot />
    </ContextMenuTrigger>
    <ContextMenuPortal :to="teleportTo || undefined" :disabled="teleportTo === false">
      <ContextMenuContent
        :class="cn('cb-dropdown-menu cb-contain z-50 min-w-44 p-1', perfClass, props.class)"
      >
        <template v-for="(item, idx) in items" :key="item.id">
          <ContextMenuSeparator v-if="item.separatorBefore && idx > 0" class="my-1 border-t border-cb-border" />
          <ContextMenuItem
            :disabled="item.disabled"
            :class="cn('cb-dropdown-item', item.danger ? 'text-cb-danger-fg' : undefined)"
            @select="emit('select', item.id, item)"
          >
            <span class="inline-flex items-center gap-2">
              <PixelIcon v-if="item.icon" :name="item.icon" :size="14" />
              <span>{{ item.label }}</span>
            </span>
            <Kbd v-if="item.shortcut" class="ml-3">{{ item.shortcut }}</Kbd>
          </ContextMenuItem>
        </template>
      </ContextMenuContent>
    </ContextMenuPortal>
  </ContextMenuRoot>
</template>

