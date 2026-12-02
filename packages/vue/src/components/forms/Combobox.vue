<script setup lang="ts">
import { computed, ref, toRef, watch, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import { useFloatingPosition } from '@/composables/useFloatingPosition';
import { useRovingFocus } from '@/composables/useRovingFocus';
import { useVirtualSlice } from '@/composables/useVirtualSlice';
import { useClickOutside } from '@/composables/useClickOutside';
import PixelIcon from '@/components/foundations/PixelIcon.vue';
import type { SelectOption } from './Select.vue';

/**
 * Props accepted by the searchable, virtualizable {@link Combobox}.
 */
export interface ComboboxProps {
  /** Selected or typed value (`v-model`). */
  modelValue?: string;
  /** Autocomplete candidate list. */
  options: SelectOption<string>[];
  /** Input placeholder text. */
  placeholder?: string;
  /** Allow committing arbitrary text when `Enter` is pressed with no match. */
  creatable?: boolean;
  /** Show inline clear button when non-empty. */
  clearable?: boolean;
  /** Maximum visible rows in the listbox (`8` default). */
  maxVisibleRows?: number;
  /** Fixed row height in pixels (`34` default). */
  rowHeight?: number;
  /** Threshold at or above which listbox items use virtual slicing (`40` default). */
  virtualizeThreshold?: number;
  /** Disable input. */
  disabled?: boolean;
  /** Mark invalid state. */
  invalid?: boolean;
  /** Teleport target selector or `false` to preserve `.cb-scope`. */
  teleportTo?: string | false;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<ComboboxProps>(), {
  modelValue: '',
  creatable: false,
  clearable: true,
  maxVisibleRows: 8,
  rowHeight: 34,
  virtualizeThreshold: 40,
  disabled: false,
  invalid: false,
  teleportTo: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  select: [value: string];
}>();

const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);

const rootRef = ref<HTMLElement | null>(null);
const menuRef = ref<HTMLElement | null>(null);
const open = ref(false);
const query = ref(props.modelValue);
const scrollTop = ref(0);

watch(
  () => props.modelValue,
  (next) => {
    const matched = props.options.find((opt) => opt.value === next);
    query.value = matched?.label ?? next ?? '';
  },
);

const filteredOptions = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return props.options;
  return props.options.filter(
    (opt) => opt.label.toLowerCase().includes(q) || opt.value.toLowerCase().includes(q),
  );
});

const shouldVirtualize = computed(() => filteredOptions.value.length >= props.virtualizeThreshold);
const viewportMaxHeight = computed(() =>
  Math.max(props.rowHeight * 2, props.maxVisibleRows * props.rowHeight),
);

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

watch(query, () => {
  scrollTop.value = 0;
  if (menuRef.value) {
    menuRef.value.scrollTop = 0;
  }
});

const { activeIndex, moveNext, movePrev, reset } = useRovingFocus(
  toRef(() => filteredOptions.value.length),
);
const { position, reposition } = useFloatingPosition(rootRef, { minWidth: 200 });

function chooseValue(value: string, label?: string): void {
  query.value = label ?? value;
  emit('update:modelValue', value);
  emit('select', value);
  open.value = false;
}

function onInput(event: Event): void {
  const next = (event.target as HTMLInputElement).value;
  query.value = next;
  open.value = true;
  reposition();
  reset();
  if (props.creatable) {
    emit('update:modelValue', next);
  }
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    open.value = false;
    return;
  }
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    if (!open.value) {
      open.value = true;
      reposition();
    }
    moveNext();
    return;
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault();
    movePrev();
    return;
  }
  if (event.key === 'Enter') {
    const candidate = filteredOptions.value[activeIndex.value] ?? filteredOptions.value[0];
    if (candidate && !candidate.disabled) {
      event.preventDefault();
      chooseValue(candidate.value, candidate.label);
      return;
    }
    if (props.creatable && query.value.trim().length > 0) {
      event.preventDefault();
      chooseValue(query.value.trim());
    }
  }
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
  <div ref="rootRef" :class="cn('relative w-full', props.class)">
    <div class="relative flex items-center">
      <input
        type="text"
        role="combobox"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-invalid="invalid ? 'true' : undefined"
        :disabled="disabled"
        :value="query"
        :placeholder="placeholder ?? t('searchPlaceholder')"
        :class="cn('cb-input w-full pr-8', invalid ? 'cb-input-error' : undefined, perfClass)"
        @focus="
          open = true;
          reposition();
        "
        @input="onInput"
        @keydown="onKeydown"
      />
      <button
        v-if="clearable && query.length > 0 && !disabled"
        type="button"
        class="cb-focusable absolute right-2 text-cb-muted hover:text-cb-text"
        :aria-label="t('clear')"
        @click="chooseValue('', '')"
      >
        <PixelIcon name="close" :size="12" />
      </button>
    </div>

    <Teleport :to="teleportTo || 'body'" :disabled="teleportTo === false">
      <div
        v-if="open && filteredOptions.length > 0"
        ref="menuRef"
        role="listbox"
        :class="cn('cb-dropdown-menu cb-contain cb-scroll mt-1 overflow-y-auto p-1', teleportTo ? 'fixed z-50' : 'absolute left-0 top-full z-50 w-full', perfClass)"
        :style="{
          maxHeight: `${viewportMaxHeight}px`,
          ...(teleportTo ? { top: `${position.top}px`, left: `${position.left}px`, width: `${position.width}px` } : {}),
        }"
        @scroll="scrollTop = ($event.target as HTMLElement).scrollTop"
      >
        <div
          v-if="shouldVirtualize"
          class="relative w-full"
          :style="{ height: `${totalHeight}px` }"
        >
          <div :style="{ transform: `translateY(${offsetTop}px)` }">
            <button
              v-for="(opt, localIdx) in renderedOptions"
              :key="opt.value"
              type="button"
              role="option"
              :disabled="opt.disabled"
              :aria-selected="modelValue === opt.value ? 'true' : 'false'"
              :class="
                cn(
                  'cb-dropdown-item cb-virtual-row',
                  modelValue === opt.value ? 'bg-cb-active text-cb-text-bright' : undefined,
                  activeIndex === visibleRange.start + localIdx ? 'bg-cb-hover' : undefined,
                )
              "
              :style="{ height: `${rowHeight}px` }"
              @mouseenter="activeIndex = visibleRange.start + localIdx"
              @click="chooseValue(opt.value, opt.label)"
            >
              <span class="truncate">{{ opt.label }}</span>
            </button>
          </div>
        </div>

        <template v-else>
          <button
            v-for="(opt, idx) in renderedOptions"
            :key="opt.value"
            type="button"
            role="option"
            :disabled="opt.disabled"
            :aria-selected="modelValue === opt.value ? 'true' : 'false'"
            :class="
              cn(
                'cb-dropdown-item',
                modelValue === opt.value ? 'bg-cb-active text-cb-text-bright' : undefined,
                activeIndex === idx ? 'bg-cb-hover' : undefined,
              )
            "
            @mouseenter="activeIndex = idx"
            @click="chooseValue(opt.value, opt.label)"
          >
            <span class="truncate">{{ opt.label }}</span>
          </button>
        </template>
      </div>
    </Teleport>
  </div>
</template>

