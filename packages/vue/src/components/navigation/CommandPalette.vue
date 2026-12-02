<script setup lang="ts">
import { computed, nextTick, ref, toRef, watch, type HTMLAttributes } from 'vue';
import type { PixelIconName } from '@cobham/ui-core';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import { useRovingFocus } from '@/composables/useRovingFocus';
import Modal from '@/components/feedback/Modal.vue';
import PixelIcon from '@/components/foundations/PixelIcon.vue';
import Kbd from '@/components/foundations/Kbd.vue';

/**
 * Single action entry displayed in {@link CommandPalette}.
 */
export interface CommandItem {
  /** Stable unique command ID. */
  id: string;
  /** Visible action label. */
  label: string;
  /** Optional category group header. */
  group?: string;
  /** Secondary hint text. */
  description?: string;
  /** Optional sprite icon. */
  icon?: PixelIconName;
  /** Optional shortcut keycap label (`Ctrl+K`). */
  shortcut?: string;
  /** Extra search terms matched alongside `label`. */
  keywords?: string[];
  /** Disable execution. */
  disabled?: boolean;
}

/**
 * Props accepted by the quick-launch {@link CommandPalette} modal.
 */
export interface CommandPaletteProps {
  /** Controlled open visibility (`v-model:open`). */
  open: boolean;
  /** Registered commands searchable by query. */
  commands: CommandItem[];
  /** Search placeholder text override. */
  placeholder?: string;
  /** Teleport target selector or `false` to preserve `.cb-scope`. */
  teleportTo?: string | false;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<CommandPaletteProps>(), {
  teleportTo: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:open': [value: boolean];
  select: [command: CommandItem];
}>();

const { t } = useCobhamI18n();
const query = ref('');
const inputRef = ref<HTMLInputElement | null>(null);

const filteredCommands = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return props.commands;
  return props.commands.filter((cmd) => {
    if (cmd.label.toLowerCase().includes(q)) return true;
    if (cmd.group?.toLowerCase().includes(q)) return true;
    if (cmd.description?.toLowerCase().includes(q)) return true;
    return cmd.keywords?.some((kw) => kw.toLowerCase().includes(q)) ?? false;
  });
});

const { activeIndex, moveNext, movePrev, reset } = useRovingFocus(
  toRef(() => filteredCommands.value.length),
);

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      query.value = '';
      reset();
      await nextTick();
      inputRef.value?.focus();
    }
  },
  { immediate: true },
);

watch(query, () => {
  reset();
});

function runCommand(cmd: CommandItem): void {
  if (cmd.disabled) return;
  emit('select', cmd);
  emit('update:open', false);
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    moveNext();
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    movePrev();
  } else if (event.key === 'Enter') {
    event.preventDefault();
    const target = filteredCommands.value[activeIndex.value] ?? filteredCommands.value[0];
    if (target) runCommand(target);
  }
}
</script>

<template>
  <Modal
    :open="open"
    size="md"
    :teleport-to="teleportTo"
    :perf="perf"
    :class="cn('p-0', props.class)"
    @update:open="(val) => emit('update:open', val)"
  >
    <div class="flex flex-col gap-3">
      <input
        ref="inputRef"
        v-model="query"
        data-testid="cb-command-search"
        type="search"
        class="cb-input w-full"
        :placeholder="placeholder ?? t('commandSearchPlaceholder')"
        @keydown="onKeydown"
      />

      <div v-if="filteredCommands.length === 0" class="py-6 text-center text-xs text-cb-muted">
        {{ t('noResults') }}
      </div>

      <ul v-else role="listbox" class="cb-scroll max-h-72 overflow-y-auto">
        <li v-for="(cmd, idx) in filteredCommands" :key="cmd.id">
          <button
            type="button"
            role="option"
            :disabled="cmd.disabled"
            :aria-selected="activeIndex === idx ? 'true' : 'false'"
            :class="
              cn(
                'cb-dropdown-item',
                activeIndex === idx ? 'bg-cb-active text-cb-text-bright' : undefined,
              )
            "
            @mouseenter="activeIndex = idx"
            @click="runCommand(cmd)"
          >
            <span class="flex min-w-0 items-center gap-2">
              <PixelIcon v-if="cmd.icon" :name="cmd.icon" :size="14" />
              <span class="min-w-0 text-left">
                <span class="block truncate text-xs font-medium">{{ cmd.label }}</span>
                <span v-if="cmd.description || cmd.group" class="block truncate text-[11px] text-cb-muted">
                  {{ cmd.group ? `[${cmd.group}] ` : '' }}{{ cmd.description ?? '' }}
                </span>
              </span>
            </span>
            <Kbd v-if="cmd.shortcut" class="ml-3 shrink-0">{{ cmd.shortcut }}</Kbd>
          </button>
        </li>
      </ul>
    </div>
  </Modal>
</template>
