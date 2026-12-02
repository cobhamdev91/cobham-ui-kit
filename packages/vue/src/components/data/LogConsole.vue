<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import VirtualList from './VirtualList.vue';
import Badge, { type BadgeProps } from './Badge.vue';
import Button from '@/components/actions/Button.vue';

/**
 * Single terminal log entry displayed inside {@link LogConsole}.
 */
export interface LogLine {
  /** Stable unique line identifier. */
  id: string | number;
  /** Log severity level. */
  level?: 'debug' | 'info' | 'warn' | 'error';
  /** Formatted timestamp prefix (`12:04:59.012`). */
  timestamp?: string;
  /** Optional subsystem/logger name. */
  source?: string;
  /** Raw log message line. */
  text: string;
}

/**
 * Props accepted by the virtualized pixel terminal {@link LogConsole}.
 */
export interface LogConsoleProps {
  /** Ordered log lines rendered with virtual window slicing. */
  lines: LogLine[];
  /** Viewport height in pixels (`280` by default). */
  containerHeight?: number;
  /** Fixed row height in pixels (`24` by default). */
  lineHeight?: number;
  /** Show inline filter box above the console. */
  searchable?: boolean;
  /** Show clear button emitting `clear`. */
  clearable?: boolean;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<LogConsoleProps>(), {
  containerHeight: 280,
  lineHeight: 24,
  searchable: true,
  clearable: true,
  perf: 'inherit',
});

const emit = defineEmits<{
  clear: [];
}>();

const { t } = useCobhamI18n();
const query = ref('');

const filteredLines = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return props.lines;
  return props.lines.filter(
    (line) =>
      line.text.toLowerCase().includes(q) ||
      (line.source && line.source.toLowerCase().includes(q)) ||
      (line.level && line.level.toLowerCase().includes(q)),
  );
});

const LEVEL_TONE: Record<NonNullable<LogLine['level']>, BadgeProps['variant']> = {
  debug: 'neutral',
  info: 'info',
  warn: 'warn',
  error: 'danger',
};
</script>

<template>
  <section :class="cn('cb-panel-recessed flex flex-col overflow-hidden border border-cb-border', props.class)">
    <header v-if="searchable || clearable" class="flex items-center gap-2 border-b border-cb-border bg-cb-header px-3 py-1.5">
      <input
        v-if="searchable"
        v-model="query"
        type="search"
        class="cb-input cb-mono h-7 flex-1 text-xs"
        :placeholder="t('searchPlaceholder')"
      />
      <Button v-if="clearable" variant="ghost" size="xs" :perf="perf" @click="emit('clear')">
        {{ t('clear') }}
      </Button>
    </header>

    <VirtualList
      :items="filteredLines"
      :item-height="lineHeight"
      :container-height="containerHeight"
      key-field="id"
      :perf="perf"
      class="bg-cb-deep px-2 py-1"
    >
      <template #default="{ item }">
        <div
          data-testid="cb-log-line"
          class="cb-mono flex h-full items-center gap-2 overflow-hidden text-xs text-cb-text"
        >
          <span v-if="item.timestamp" class="shrink-0 text-cb-muted">{{ item.timestamp }}</span>
          <Badge v-if="item.level" :variant="LEVEL_TONE[item.level]" class="shrink-0 uppercase">
            {{ item.level }}
          </Badge>
          <span v-if="item.source" class="shrink-0 text-cb-info-fg">[{{ item.source }}]</span>
          <span class="truncate">{{ item.text }}</span>
        </div>
      </template>
    </VirtualList>
  </section>
</template>

