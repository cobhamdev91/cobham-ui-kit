<script setup lang="ts" generic="T extends string | number = string">
import { computed, nextTick, ref, toRef, watch, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import { useFloatingPosition } from '@/composables/useFloatingPosition';
import { useRovingFocus } from '@/composables/useRovingFocus';
import { useVirtualSlice } from '@/composables/useVirtualSlice';
import { useClickOutside } from '@/composables/useClickOutside';
import Button from '@/components/actions/Button.vue';
import Badge, { type BadgeProps } from '@/components/data/Badge.vue';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Option item accepted by {@link DropdownFilter}.
 */
export interface DropdownFilterOption<TValue extends string | number = string> {
  /** Underlying filter value. */
  value: TValue;
  /** Primary visible label. */
  label: string;
  /** Optional secondary description shown below the label. */
  description?: string;
  /** Optional item frequency count badge. */
  count?: number;
  /** Prevent selection of this option. */
  disabled?: boolean;
}

/**
 * Props accepted by the ecosystem-neutral virtualized {@link DropdownFilter}.
 */
export interface DropdownFilterProps<TValue extends string | number = string> {
  /** Current selected value (scalar when `multiple=false`, array when `multiple=true`). */
  modelValue?: TValue | TValue[] | null;
  /** Available filter options. */
  options: DropdownFilterOption<TValue>[];
  /** Trigger button prefix label. */
  label?: string;
  /** Fallback placeholder shown in single-select mode when nothing is selected. */
  placeholder?: string;
  /** Enable multi-select mode with checkboxes and bulk actions. */
  multiple?: boolean;
  /** Control search box visibility (`auto` activates above `searchThreshold`). */
  searchable?: boolean | 'auto';
  /** Minimum option count required to reveal search in `auto` mode. */
  searchThreshold?: number;
  /** Maximum visible rows inside the scrolling listbox viewport. */
  maxVisibleRows?: number;
  /** Fixed row height in pixels used for virtual slice calculations. */
  rowHeight?: number;
  /** Threshold at or above which visible DOM options are virtually sliced. */
  virtualizeThreshold?: number;
  /** Explicit numeric badge override on the trigger button. */
  count?: number;
  /** Badge tone applied to selection count pill. */
  badgeVariant?: BadgeProps['variant'];
  /** Show select-all action in multi-select mode. */
  showAllAction?: boolean;
  /** Show clear-selection action. */
  clearable?: boolean;
  /** Custom label for Select All action. */
  allLabel?: string;
  /** Custom label for Clear action. */
  clearLabel?: string;
  /** Custom empty-search label. */
  emptyLabel?: string;
  /** Teleport target selector or `false` to stay inside `.cb-scope`. */
  teleportTo?: string | false;
  /** Disable opening the dropdown. */
  disabled?: boolean;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional classes merged onto the root wrapper. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<DropdownFilterProps<T>>(), {
  multiple: false,
  searchable: 'auto',
  searchThreshold: 6,
  maxVisibleRows: 8,
  rowHeight: 34,
  virtualizeThreshold: 40,
  badgeVariant: 'primary',
  showAllAction: true,
  clearable: true,
  teleportTo: false,
  disabled: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:modelValue': [value: T | T[] | null];
  change: [value: T | T[] | null];
}>();

const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);

const rootRef = ref<HTMLElement | null>(null);
const menuRef = ref<HTMLElement | null>(null);
const viewportRef = ref<HTMLElement | null>(null);
const searchRef = ref<HTMLInputElement | null>(null);

const open = ref(false);
const query = ref('');
const scrollTop = ref(0);

const selectedArray = computed<T[]>(() => {
  if (Array.isArray(props.modelValue)) return props.modelValue;
  if (props.modelValue !== undefined && props.modelValue !== null) return [props.modelValue];
  return [];
});

const selectedSet = computed(() => new Set(selectedArray.value));

const showSearch = computed(() => {
  if (props.searchable === true) return true;
  if (props.searchable === false) return false;
  return props.options.length > props.searchThreshold;
});

const filteredOptions = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return props.options;
  return props.options.filter(
    (opt) =>
      opt.label.toLowerCase().includes(q) ||
      (opt.description && opt.description.toLowerCase().includes(q)) ||
      String(opt.value).toLowerCase().includes(q),
  );
});

const shouldVirtualize = computed(() => filteredOptions.value.length >= props.virtualizeThreshold);
const viewportMaxHeight = computed(() => Math.max(props.rowHeight * 2, props.maxVisibleRows * props.rowHeight));

const { totalHeight, visibleRange, offsetTop } = useVirtualSlice({
  totalCount: toRef(() => filteredOptions.value.length),
  itemHeight: toRef(() => props.rowHeight),
  containerHeight: viewportMaxHeight,
  scrollTop,
  overscan: 4,
});

const renderedOptions = computed(() => {
  if (!shouldVirtualize.value) return filteredOptions.value;
  return filteredOptions.value.slice(visibleRange.value.start, visibleRange.value.end);
});

const { activeIndex, moveNext, movePrev, moveHome, moveEnd, reset } = useRovingFocus(
  toRef(() => filteredOptions.value.length),
);

const { position, reposition } = useFloatingPosition(rootRef, { minWidth: 240 });

const displayBadgeCount = computed(() => {
  if (props.count !== undefined) return props.count;
  return props.multiple ? selectedArray.value.length : undefined;
});

const triggerSummary = computed(() => {
  if (!props.multiple && selectedArray.value.length === 1) {
    const match = props.options.find((o) => o.value === selectedArray.value[0]);
    if (match) return match.label;
  }
  return props.label ?? props.placeholder ?? t('selectPlaceholder');
});

watch(query, async () => {
  scrollTop.value = 0;
  reset();
  if (viewportRef.value) {
    viewportRef.value.scrollTop = 0;
  }
  await nextTick();
  if (viewportRef.value) {
    viewportRef.value.scrollTop = 0;
  }
});

function emitValue(next: T | T[] | null): void {
  emit('update:modelValue', next);
  emit('change', next);
}

function isSelected(value: T): boolean {
  return selectedSet.value.has(value);
}

function toggleOption(opt: DropdownFilterOption<T>): void {
  if (opt.disabled) return;
  if (!props.multiple) {
    const next = isSelected(opt.value) && props.clearable ? null : opt.value;
    emitValue(next);
    setOpen(false);
    return;
  }

  const next = isSelected(opt.value)
    ? selectedArray.value.filter((item) => item !== opt.value)
    : [...selectedArray.value, opt.value];
  emitValue(next);
}

function selectAll(): void {
  if (!props.multiple) return;
  const enabledValues = props.options.filter((o) => !o.disabled).map((o) => o.value);
  emitValue(enabledValues);
}

function clearSelection(): void {
  emitValue(props.multiple ? [] : null);
}

function setOpen(next: boolean): void {
  if (props.disabled && next) return;
  open.value = next;
  if (next) {
    query.value = '';
    scrollTop.value = 0;
    reset();
    reposition();
    void nextTick(() => {
      if (showSearch.value) {
        searchRef.value?.focus();
      } else {
        menuRef.value?.focus();
      }
    });
  }
}

function onViewportScroll(event: Event): void {
  const el = event.target as HTMLElement;
  scrollTop.value = el.scrollTop;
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
  if (event.key === 'Enter') {
    event.preventDefault();
    const target = filteredOptions.value[activeIndex.value] ?? filteredOptions.value[0];
    if (target) toggleOption(target);
  }
}

useClickOutside(
  [rootRef, menuRef],
  () => setOpen(false),
  () => open.value,
);
</script>

<template>
  <div ref="rootRef" :class="cn('relative inline-block', props.class)" @keydown="onKeydown">
    <Button
      data-testid="cb-dropdown-filter-trigger"
      variant="secondary"
      size="sm"
      :disabled="disabled"
      :perf="perf"
      aria-haspopup="listbox"
      :aria-expanded="open ? 'true' : 'false'"
      @click="setOpen(!open)"
    >
      <template #prefix>
        <PixelIcon name="filter" :size="13" />
      </template>
      <span class="truncate">{{ triggerSummary }}</span>
      <Badge v-if="displayBadgeCount !== undefined && displayBadgeCount > 0" :variant="badgeVariant" class="ml-1">
        {{ displayBadgeCount }}
      </Badge>
      <template #suffix>
        <PixelIcon name="chevron-down" :size="12" />
      </template>
    </Button>

    <Teleport :to="teleportTo || 'body'" :disabled="teleportTo === false">
      <div
        v-if="open"
        ref="menuRef"
        tabindex="-1"
        :class="cn('cb-dropdown-menu cb-contain mt-1 flex flex-col gap-1 p-2', teleportTo ? 'fixed z-50' : 'absolute left-0 top-full z-50', perfClass)"
        :style="
          teleportTo
            ? { top: `${position.top}px`, left: `${position.left}px`, minWidth: `${position.width}px` }
            : { minWidth: '240px' }
        "
      >
        <div v-if="showSearch" class="px-1 pb-1">
          <input
            ref="searchRef"
            v-model="query"
            data-testid="cb-filter-search"
            type="search"
            class="cb-input w-full text-xs"
            :placeholder="t('searchPlaceholder')"
          />
        </div>

        <div
          v-if="(multiple && showAllAction) || clearable"
          class="flex items-center justify-between gap-2 border-b border-cb-border px-1 pb-1 text-xs"
        >
          <button
            v-if="multiple && showAllAction"
            type="button"
            data-testid="cb-filter-all"
            class="cb-btn cb-btn-ghost cb-btn-xs"
            @click="selectAll"
          >
            {{ allLabel ?? t('all') }}
          </button>
          <button
            v-if="clearable"
            type="button"
            data-testid="cb-filter-clear"
            class="cb-btn cb-btn-ghost cb-btn-xs ml-auto"
            @click="clearSelection"
          >
            {{ clearLabel ?? t('clear') }}
          </button>
        </div>

        <div
          ref="viewportRef"
          data-testid="cb-filter-viewport"
          role="listbox"
          :aria-multiselectable="multiple ? 'true' : 'false'"
          class="cb-scroll overflow-y-auto"
          :style="{ maxHeight: `${viewportMaxHeight}px` }"
          @scroll="onViewportScroll"
        >
          <div v-if="filteredOptions.length === 0" class="px-2 py-3 text-center text-xs text-cb-muted">
            {{ emptyLabel ?? t('noResults') }}
          </div>

          <div
            v-else-if="shouldVirtualize"
            class="relative w-full"
            :style="{ height: `${totalHeight}px` }"
          >
            <div :style="{ transform: `translateY(${offsetTop}px)` }">
              <button
                v-for="(opt, localIdx) in renderedOptions"
                :key="String(opt.value)"
                type="button"
                role="option"
                :aria-selected="isSelected(opt.value) ? 'true' : 'false'"
                :aria-disabled="opt.disabled ? 'true' : undefined"
                :disabled="opt.disabled"
                :class="
                  cn(
                    'cb-dropdown-item cb-virtual-row',
                    isSelected(opt.value) ? 'bg-cb-active text-cb-text-bright' : undefined,
                    activeIndex === visibleRange.start + localIdx ? 'bg-cb-hover' : undefined,
                  )
                "
                :style="{ height: `${rowHeight}px` }"
                @mouseenter="activeIndex = visibleRange.start + localIdx"
                @click="toggleOption(opt)"
              >
                <span class="inline-flex min-w-0 items-center gap-2">
                  <span v-if="multiple" class="cb-checkbox" :data-checked="isSelected(opt.value) ? 'true' : 'false'">
                    <PixelIcon v-if="isSelected(opt.value)" name="check" :size="10" />
                  </span>
                  <span class="truncate">{{ opt.label }}</span>
                </span>
                <span v-if="opt.count !== undefined" class="cb-mono text-xs text-cb-muted">
                  {{ opt.count }}
                </span>
              </button>
            </div>
          </div>

          <template v-else>
            <button
              v-for="(opt, idx) in renderedOptions"
              :key="String(opt.value)"
              type="button"
              role="option"
              :aria-selected="isSelected(opt.value) ? 'true' : 'false'"
              :aria-disabled="opt.disabled ? 'true' : undefined"
              :disabled="opt.disabled"
              :class="
                cn(
                  'cb-dropdown-item',
                  isSelected(opt.value) ? 'bg-cb-active text-cb-text-bright' : undefined,
                  activeIndex === idx ? 'bg-cb-hover' : undefined,
                )
              "
              @mouseenter="activeIndex = idx"
              @click="toggleOption(opt)"
            >
              <span class="inline-flex min-w-0 items-center gap-2">
                <span v-if="multiple" class="cb-checkbox" :data-checked="isSelected(opt.value) ? 'true' : 'false'">
                  <PixelIcon v-if="isSelected(opt.value)" name="check" :size="10" />
                </span>
                <span class="min-w-0 text-left">
                  <span class="block truncate">{{ opt.label }}</span>
                  <span v-if="opt.description" class="block truncate text-[11px] text-cb-muted">
                    {{ opt.description }}
                  </span>
                </span>
              </span>
              <span v-if="opt.count !== undefined" class="cb-mono text-xs text-cb-muted">
                {{ opt.count }}
              </span>
            </button>
          </template>
        </div>
      </div>
    </Teleport>
  </div>
</template>

