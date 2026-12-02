<script setup lang="ts">
import { computed, nextTick, ref, toRef, type HTMLAttributes } from 'vue';
import type { PixelIconName } from '@cobham/ui-core';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useFloatingPosition } from '@/composables/useFloatingPosition';
import { useRovingFocus } from '@/composables/useRovingFocus';
import { useClickOutside } from '@/composables/useClickOutside';
import Button, { type ButtonProps } from '@/components/actions/Button.vue';
import PixelIcon from '@/components/foundations/PixelIcon.vue';
import Kbd from '@/components/foundations/Kbd.vue';
import Divider from '@/components/foundations/Divider.vue';
import type { DropdownMenuItem } from './menuTypes';

/**
 * Props accepted by the accessible pixel {@link DropdownMenu}.
 */
export interface DropdownMenuProps {
  /** Action entries displayed in the menu. */
  items: DropdownMenuItem[];
  /** Trigger button label (optional when using default/trigger slot). */
  label?: string;
  /** Trigger button variant. */
  variant?: ButtonProps['variant'];
  /** Trigger button size. */
  size?: ButtonProps['size'];
  /** Optional leading icon on the trigger button. */
  icon?: PixelIconName;
  /** Disable the trigger button. */
  disabled?: boolean;
  /** Optional Teleport selector target, or `false` to stay inside `.cb-scope`. */
  teleportTo?: string | false;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional utility classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<DropdownMenuProps>(), {
  variant: 'secondary',
  size: 'md',
  disabled: false,
  teleportTo: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  select: [id: string, item: DropdownMenuItem];
  'open-change': [open: boolean];
}>();

const triggerWrapRef = ref<HTMLElement | null>(null);
const menuRef = ref<HTMLElement | null>(null);
const open = ref(false);

const enabledItems = computed(() => props.items.filter((item) => !item.disabled));
const { activeIndex, moveNext, movePrev, moveHome, moveEnd, reset } = useRovingFocus(
  toRef(() => props.items.length),
);
const { position, reposition } = useFloatingPosition(triggerWrapRef, { minWidth: 196 });
const { perfClass } = usePerf(() => props.perf);

function setOpen(next: boolean): void {
  if (props.disabled && next) return;
  open.value = next;
  emit('open-change', next);
  if (next) {
    reposition();
    reset();
    void nextTick(() => menuRef.value?.focus());
  }
}

function toggle(): void {
  setOpen(!open.value);
}

function selectItem(item: DropdownMenuItem): void {
  if (item.disabled) return;
  emit('select', item.id, item);
  setOpen(false);
}

function onKeydown(event: KeyboardEvent): void {
  if (!open.value) {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setOpen(true);
    }
    return;
  }

  if (event.key === 'Escape') {
    event.preventDefault();
    setOpen(false);
    return;
  }
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    moveNext();
    return;
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault();
    movePrev();
    return;
  }
  if (event.key === 'Home') {
    event.preventDefault();
    moveHome();
    return;
  }
  if (event.key === 'End') {
    event.preventDefault();
    moveEnd();
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    const candidate = props.items[activeIndex.value] ?? enabledItems.value[0];
    if (candidate && !candidate.disabled) {
      selectItem(candidate);
    }
  }
}

useClickOutside(
  [triggerWrapRef, menuRef],
  () => setOpen(false),
  () => open.value,
);
</script>

<template>
  <div ref="triggerWrapRef" :class="cn('relative inline-block', props.class)" @keydown="onKeydown">
    <slot name="trigger" :open="open" :toggle="toggle">
      <Button
        data-testid="cb-dropdown-menu-trigger"
        :variant="variant"
        :size="size"
        :disabled="disabled"
        :perf="perf"
        :aria-expanded="open ? 'true' : 'false'"
        aria-haspopup="menu"
        @click="toggle"
      >
        <template v-if="icon" #prefix>
          <PixelIcon :name="icon" :size="14" />
        </template>
        <span>{{ label }}</span>
        <template #suffix>
          <PixelIcon name="chevron-down" :size="12" />
        </template>
      </Button>
    </slot>

    <Teleport :to="teleportTo || 'body'" :disabled="teleportTo === false">
      <div
        v-if="open"
        ref="menuRef"
        role="menu"
        tabindex="-1"
        :class="cn('cb-dropdown-menu cb-contain mt-1', teleportTo ? 'fixed z-50' : 'absolute left-0 top-full z-50', perfClass)"
        :style="
          teleportTo
            ? { top: `${position.top}px`, left: `${position.left}px`, minWidth: `${position.width}px` }
            : { minWidth: '196px' }
        "
      >
        <template v-for="(item, idx) in items" :key="item.id">
          <Divider v-if="item.separatorBefore && idx > 0" class="my-1" />
          <button
            type="button"
            role="menuitem"
            :disabled="item.disabled"
            :data-active="activeIndex === idx ? 'true' : 'false'"
            :class="
              cn(
                'cb-dropdown-item',
                item.danger ? 'text-cb-danger-fg' : undefined,
                activeIndex === idx ? 'bg-cb-hover' : undefined,
              )
            "
            @mouseenter="activeIndex = idx"
            @click="selectItem(item)"
          >
            <span class="inline-flex min-w-0 items-center gap-2">
              <PixelIcon v-if="item.icon" :name="item.icon" :size="14" />
              <span class="truncate">{{ item.label }}</span>
            </span>
            <Kbd v-if="item.shortcut" class="ml-3 shrink-0">{{ item.shortcut }}</Kbd>
          </button>
        </template>
      </div>
    </Teleport>
  </div>
</template>

