<script setup lang="ts" generic="T extends string | number = string">
import { computed, ref, toRef, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import { useFloatingPosition } from '@/composables/useFloatingPosition';
import { useRovingFocus } from '@/composables/useRovingFocus';
import { useClickOutside } from '@/composables/useClickOutside';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Option item for {@link Select} and {@link Combobox}.
 */
export interface SelectOption<TValue extends string | number = string> {
  /** Value emitted when selected. */
  value: TValue;
  /** Display label. */
  label: string;
  /** Disable selection. */
  disabled?: boolean;
}

/**
 * Props accepted by the accessible pixel {@link Select}.
 */
export interface SelectProps<TValue extends string | number = string> {
  /** Selected value (`v-model`). */
  modelValue?: TValue | null;
  /** List of selectable options. */
  options: SelectOption<TValue>[];
  /** Placeholder when nothing is selected. */
  placeholder?: string;
  /** Disabled state. */
  disabled?: boolean;
  /** Validation error state. */
  invalid?: boolean;
  /** Teleport target or `false` to preserve `.cb-scope`. */
  teleportTo?: string | false;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional utility classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<SelectProps<T>>(), {
  modelValue: null,
  disabled: false,
  invalid: false,
  teleportTo: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:modelValue': [value: T];
  change: [value: T];
}>();

const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);

const rootRef = ref<HTMLElement | null>(null);
const menuRef = ref<HTMLElement | null>(null);
const open = ref(false);
const { position, reposition } = useFloatingPosition(rootRef, { minWidth: 180 });
const { activeIndex, moveNext, movePrev, reset } = useRovingFocus(toRef(() => props.options.length));

const selectedOption = computed(() =>
  props.options.find((opt) => opt.value === props.modelValue),
);

function setOpen(next: boolean): void {
  if (props.disabled && next) return;
  open.value = next;
  if (next) {
    reposition();
    reset();
  }
}

function choose(opt: SelectOption<T>): void {
  if (opt.disabled) return;
  emit('update:modelValue', opt.value);
  emit('change', opt.value);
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
  } else if (event.key === 'ArrowDown') {
    event.preventDefault();
    moveNext();
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    movePrev();
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    const target = props.options[activeIndex.value];
    if (target) choose(target);
  }
}

useClickOutside(
  [rootRef, menuRef],
  () => setOpen(false),
  () => open.value,
);
</script>

<template>
  <div ref="rootRef" :class="cn('relative inline-block w-full', props.class)" @keydown="onKeydown">
    <button
      type="button"
      data-testid="cb-select-trigger"
      :disabled="disabled"
      :aria-invalid="invalid ? 'true' : undefined"
      aria-haspopup="listbox"
      :aria-expanded="open ? 'true' : 'false'"
      :class="
        cn(
          'cb-select flex w-full items-center justify-between gap-2 text-left',
          invalid ? 'cb-input-error' : undefined,
          perfClass,
        )
      "
      @click="setOpen(!open)"
    >
      <span :class="selectedOption ? 'truncate text-cb-text' : 'truncate text-cb-muted'">
        {{ selectedOption?.label ?? placeholder ?? t('selectPlaceholder') }}
      </span>
      <PixelIcon name="chevron-down" :size="12" />
    </button>

    <Teleport :to="teleportTo || 'body'" :disabled="teleportTo === false">
      <div
        v-if="open"
        ref="menuRef"
        role="listbox"
        :class="cn('cb-dropdown-menu cb-contain mt-1 max-h-60 overflow-y-auto p-1', teleportTo ? 'fixed z-50' : 'absolute left-0 top-full z-50 w-full', perfClass)"
        :style="teleportTo ? { top: `${position.top}px`, left: `${position.left}px`, width: `${position.width}px` } : undefined"
      >
        <button
          v-for="(opt, idx) in options"
          :key="String(opt.value)"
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
          @click="choose(opt)"
        >
          <span class="truncate">{{ opt.label }}</span>
          <PixelIcon v-if="modelValue === opt.value" name="check" :size="12" />
        </button>
      </div>
    </Teleport>
  </div>
</template>

