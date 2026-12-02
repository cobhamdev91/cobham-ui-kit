<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import Badge from '@/components/data/Badge.vue';
import Kbd from '@/components/foundations/Kbd.vue';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Props accepted by the keyboard shortcut recorder {@link HotkeyInput}.
 */
export interface HotkeyInputProps {
  /** Normalized hotkey string (e.g. `Ctrl+Shift+K`). */
  modelValue?: string;
  /** Existing hotkeys in use elsewhere so conflicts are highlighted. */
  conflicts?: string[];
  /** Custom prompt shown while waiting for keystrokes. */
  placeholder?: string;
  /** Disable recording. */
  disabled?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional utility classes. */
  class?: HTMLAttributes['class'];
}

const MODIFIER_KEYS = new Set(['Control', 'Shift', 'Alt', 'Meta']);

const props = withDefaults(defineProps<HotkeyInputProps>(), {
  modelValue: '',
  conflicts: () => [],
  disabled: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  change: [value: string];
}>();

const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);
const recording = ref(false);

const hasConflict = computed(
  () => Boolean(props.modelValue && props.conflicts.includes(props.modelValue)),
);

function normalizeKey(key: string): string {
  if (key === ' ') return 'Space';
  return key.length === 1 ? key.toUpperCase() : key;
}

function onKeydown(event: KeyboardEvent): void {
  if (props.disabled) return;
  event.preventDefault();

  if (event.key === 'Escape' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    recording.value = false;
    return;
  }
  if (MODIFIER_KEYS.has(event.key)) {
    return;
  }

  const parts: string[] = [];
  if (event.ctrlKey) parts.push('Ctrl');
  if (event.altKey) parts.push('Alt');
  if (event.shiftKey) parts.push('Shift');
  if (event.metaKey) parts.push('Meta');
  parts.push(normalizeKey(event.key));

  const combo = parts.join('+');
  emit('update:modelValue', combo);
  emit('change', combo);
  recording.value = false;
}

function clearHotkey(): void {
  if (props.disabled) return;
  emit('update:modelValue', '');
  emit('change', '');
}
</script>

<template>
  <div :class="cn('flex items-center gap-2', props.class)">
    <div
      data-testid="cb-hotkey-capture"
      :tabindex="disabled ? -1 : 0"
      role="textbox"
      :aria-readonly="disabled ? 'true' : undefined"
      :class="
        cn(
          'cb-input cb-focusable flex flex-1 cursor-pointer items-center justify-between gap-2',
          hasConflict ? 'cb-input-error' : undefined,
          recording ? 'border-cb-primary' : undefined,
          perfClass,
        )
      "
      @focus="recording = true"
      @blur="recording = false"
      @keydown="onKeydown"
    >
      <span v-if="modelValue" class="inline-flex items-center gap-1">
        <Kbd v-for="part in modelValue.split('+')" :key="part">{{ part }}</Kbd>
      </span>
      <span v-else class="text-xs text-cb-muted">
        {{ placeholder ?? t('hotkeyPrompt') }}
      </span>

      <Badge v-if="hasConflict" data-testid="cb-hotkey-conflict" variant="warn">!</Badge>
    </div>

    <button
      v-if="modelValue && !disabled"
      type="button"
      data-testid="cb-hotkey-clear"
      class="cb-btn cb-btn-ghost cb-btn-xs"
      :aria-label="t('hotkeyClear')"
      @click="clearHotkey"
    >
      <PixelIcon name="close" :size="12" />
    </button>
  </div>
</template>

