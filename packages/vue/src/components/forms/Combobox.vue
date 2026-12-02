<script setup lang="ts">
import { computed, ref, toRef, watch, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import { useFloatingPosition } from '@/composables/useFloatingPosition';
import { useRovingFocus } from '@/composables/useRovingFocus';
import { useClickOutside } from '@/composables/useClickOutside';
import PixelIcon from '@/components/foundations/PixelIcon.vue';
import type { SelectOption } from './Select.vue';

/**
 * Props accepted by the searchable {@link Combobox}.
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
        :class="cn('cb-dropdown-menu cb-contain mt-1 max-h-56 overflow-y-auto p-1', teleportTo ? 'fixed z-50' : 'absolute left-0 top-full z-50 w-full', perfClass)"
        :style="teleportTo ? { top: `${position.top}px`, left: `${position.left}px`, width: `${position.width}px` } : undefined"
      >
        <button
          v-for="(opt, idx) in filteredOptions"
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
      </div>
    </Teleport>
  </div>
</template>

