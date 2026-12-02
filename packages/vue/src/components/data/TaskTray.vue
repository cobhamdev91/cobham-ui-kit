<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import ProgressBar from '@/components/feedback/ProgressBar.vue';
import Badge, { type BadgeProps } from './Badge.vue';
import Button from '@/components/actions/Button.vue';

/**
 * Background operation tracked inside {@link TaskTray}.
 */
export interface TaskTrayItem {
  /** Stable unique job ID. */
  id: string;
  /** Visible task summary. */
  title: string;
  /** Lifecycle status. */
  status: 'queued' | 'running' | 'done' | 'failed';
  /** Optional completion percentage (`0..100`). */
  progress?: number;
  /** Optional status subtitle or error text. */
  detail?: string;
}

/**
 * Props accepted by the background job queue {@link TaskTray}.
 */
export interface TaskTrayProps {
  /** Active or recently finished tasks. */
  tasks: TaskTrayItem[];
  /** Optional header label. */
  title?: string;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

withDefaults(defineProps<TaskTrayProps>(), {
  perf: 'inherit',
});

const emit = defineEmits<{
  cancel: [id: string];
  retry: [id: string];
  'clear-completed': [];
}>();

const { t } = useCobhamI18n();

const STATUS_BADGE: Record<TaskTrayItem['status'], BadgeProps['variant']> = {
  queued: 'neutral',
  running: 'info',
  done: 'primary',
  failed: 'danger',
};
</script>

<template>
  <section :class="cn('cb-panel border border-cb-border', $props.class)">
    <header v-if="title || tasks.some((item) => item.status === 'done')" class="flex items-center justify-between gap-2 border-b border-cb-border px-3 py-2">
      <span class="text-xs font-semibold uppercase tracking-wider text-cb-text-bright">
        {{ title ?? '' }}
      </span>
      <Button
        v-if="tasks.some((item) => item.status === 'done')"
        variant="ghost"
        size="xs"
        :perf="perf"
        @click="emit('clear-completed')"
      >
        {{ t('clear') }}
      </Button>
    </header>

    <ul class="divide-y divide-cb-border">
      <li v-for="task in tasks" :key="task.id" class="flex flex-col gap-1.5 px-3 py-2.5">
        <div class="flex items-center justify-between gap-2">
          <span class="truncate text-xs font-semibold text-cb-text-bright">{{ task.title }}</span>
          <div class="flex items-center gap-1.5">
            <Badge :variant="STATUS_BADGE[task.status]">{{ task.status }}</Badge>
            <Button
              v-if="task.status === 'running' || task.status === 'queued'"
              variant="ghost"
              size="xs"
              :perf="perf"
              @click="emit('cancel', task.id)"
            >
              {{ t('cancel') }}
            </Button>
            <Button
              v-else-if="task.status === 'failed'"
              variant="warn-soft"
              size="xs"
              :perf="perf"
              @click="emit('retry', task.id)"
            >
              {{ t('retry') }}
            </Button>
          </div>
        </div>

        <ProgressBar
          v-if="task.progress !== undefined && task.status === 'running'"
          :value="task.progress"
          tone="info"
          :perf="perf"
        />
        <p v-if="task.detail" class="text-xs text-cb-muted">{{ task.detail }}</p>
      </li>
    </ul>
  </section>
</template>

