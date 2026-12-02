<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import { useFloatingPosition } from '@/composables/useFloatingPosition';
import { useClickOutside } from '@/composables/useClickOutside';
import Button from '@/components/actions/Button.vue';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Field definition displayed in {@link ListSortDropdown}.
 */
export interface SortOption {
  /** Sort field identifier. */
  key: string;
  /** Localized field label. */
  label: string;
  /** Direction chosen on initial click (`desc` by default). */
  defaultDirection?: 'asc' | 'desc';
}

/**
 * Active sort value emitted by {@link ListSortDropdown}.
 */
export interface SortState {
  key: string;
  direction: 'asc' | 'desc';
}

/**
 * Props accepted by {@link ListSortDropdown}.
 */
export interface ListSortDropdownProps {
  /** Sortable field options. */
  options: SortOption[];
  /** Controlled active sort state (`null` for default order). */
  modelValue?: SortState | null;
  /** Trigger prefix label override. */
  label?: string;
  /** Allow clearing back to default order. */
  allowClear?: boolean;
  /** Teleport target or `false` to preserve `.cb-scope`. */
  teleportTo?: string | false;
  /** Disable interaction. */
  disabled?: boolean;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<ListSortDropdownProps>(), {
  modelValue: null,
  allowClear: true,
  teleportTo: false,
  disabled: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:modelValue': [value: SortState | null];
  change: [value: SortState | null];
}>();

const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);

const rootRef = ref<HTMLElement | null>(null);
const menuRef = ref<HTMLElement | null>(null);
const open = ref(false);
const { position, reposition } = useFloatingPosition(rootRef, { minWidth: 200 });

const activeOption = computed(() =>
  props.modelValue ? props.options.find((opt) => opt.key === props.modelValue?.key) : undefined,
);

function updateState(next: SortState | null): void {
  emit('update:modelValue', next);
  emit('change', next);
}

function toggleOpen(): void {
  if (props.disabled) return;
  open.value = !open.value;
  if (open.value) reposition();
}

function selectField(option: SortOption): void {
  const nextDir: 'asc' | 'desc' =
    props.modelValue?.key === option.key
      ? props.modelValue.direction === 'asc'
        ? 'desc'
        : 'asc'
      : option.defaultDirection ?? 'desc';
  updateState({ key: option.key, direction: nextDir });
  open.value = false;
}

function toggleDirection(): void {
  if (!props.modelValue || props.disabled) return;
  updateState({
    key: props.modelValue.key,
    direction: props.modelValue.direction === 'asc' ? 'desc' : 'asc',
  });
}

useClickOutside(
  [rootRef, menuRef],
  () => {
    open.value = false;
  },
  () => open.value,
);
</script>

<template>
  <div ref="rootRef" :class="cn('relative inline-flex items-center gap-1', props.class)">
    <Button
      data-testid="cb-sort-trigger"
      variant="secondary"
      size="sm"
      :disabled="disabled"
      :perf="perf"
      aria-haspopup="listbox"
      :aria-expanded="open ? 'true' : 'false'"
      @click="toggleOpen"
    >
      <template #prefix>
        <PixelIcon name="sort" :size="13" />
      </template>
      <span>{{ activeOption?.label ?? label ?? t('sortLabel') }}</span>
      <template #suffix>
        <PixelIcon name="chevron-down" :size="12" />
      </template>
    </Button>

    <Button
      v-if="modelValue"
      data-testid="cb-sort-dir-toggle"
      variant="secondary"
      size="sm"
      :disabled="disabled"
      :perf="perf"
      :aria-label="modelValue.direction"
      @click="toggleDirection"
    >
      <span class="cb-mono text-xs font-semibold uppercase">{{ modelValue.direction }}</span>
    </Button>

    <Teleport :to="teleportTo || 'body'" :disabled="teleportTo === false">
      <div
        v-if="open"
        ref="menuRef"
        role="listbox"
        :class="cn('cb-dropdown-menu cb-contain mt-1 flex flex-col gap-0.5 p-1', teleportTo ? 'fixed z-50' : 'absolute left-0 top-full z-50', perfClass)"
        :style="
          teleportTo
            ? { top: `${position.top}px`, left: `${position.left}px`, minWidth: `${position.width}px` }
            : { minWidth: '200px' }
        "
      >
        <button
          v-for="opt in options"
          :key="opt.key"
          type="button"
          role="option"
          :aria-selected="modelValue?.key === opt.key ? 'true' : 'false'"
          :class="cn('cb-dropdown-item', modelValue?.key === opt.key ? 'bg-cb-active text-cb-text-bright' : undefined)"
          @click="selectField(opt)"
        >
          <span>{{ opt.label }}</span>
          <span v-if="modelValue?.key === opt.key" class="cb-mono text-xs uppercase text-cb-primary-fg">
            {{ modelValue.direction }}
          </span>
        </button>

        <button
          v-if="allowClear && modelValue"
          type="button"
          class="cb-dropdown-item border-t border-cb-border text-xs text-cb-muted"
          @click="
            updateState(null);
            open = false;
          "
        >
          {{ t('sortDefault') }}
        </button>
      </div>
    </Teleport>
  </div>
</template>

