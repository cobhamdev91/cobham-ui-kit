<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type HTMLAttributes } from 'vue';
import Sortable from 'sortablejs';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import Badge from '@/components/data/Badge.vue';
import Button from '@/components/actions/Button.vue';
import type { KanbanCardItem, KanbanColumn, KanbanMovePayload } from './types';

/**
 * Props accepted by the SortableJS-backed drag-and-drop {@link KanbanBoard}.
 */
export interface KanbanBoardProps {
  /** Ordered column definitions (each may embed `cards` or read from flat `cards` prop). */
  columns: KanbanColumn[];
  /** Optional flat card array grouped automatically by `columnId`. */
  cards?: KanbanCardItem[];
  /** Enable drag-and-drop card reordering and column transfers. */
  draggable?: boolean;
  /** Group namespace isolating concurrent boards on the same screen. */
  groupName?: string;
  /** Performance tier override (`lite` disables animation transitions). */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<KanbanBoardProps>(), {
  draggable: true,
  groupName: 'cb-kanban-board',
  perf: 'inherit',
});

const emit = defineEmits<{
  'card-move': [payload: KanbanMovePayload];
  'card-click': [card: KanbanCardItem];
  'load-more': [columnId: string];
}>();

const { t } = useCobhamI18n();
const { isLite, perfClass } = usePerf(() => props.perf);
const listRefs = ref<Record<string, HTMLElement | null>>({});
const sortables = new Map<string, Sortable>();

const columnCardsMap = computed<Record<string, KanbanCardItem[]>>(() => {
  const map: Record<string, KanbanCardItem[]> = {};
  for (const col of props.columns) {
    map[col.id] = col.cards ? [...col.cards] : [];
  }
  if (props.cards) {
    for (const card of props.cards) {
      const bucket = map[card.columnId];
      if (bucket) bucket.push(card);
    }
  }
  return map;
});

function setListRef(columnId: string, el: unknown): void {
  listRefs.value[columnId] = el instanceof HTMLElement ? el : null;
}

function destroySortables(): void {
  for (const instance of sortables.values()) {
    instance.destroy();
  }
  sortables.clear();
}

function bindSortables(): void {
  destroySortables();
  if (!props.draggable || typeof document === 'undefined') return;

  for (const col of props.columns) {
    const el = listRefs.value[col.id];
    if (!el) continue;

    const instance = Sortable.create(el, {
      group: props.groupName,
      animation: isLite.value ? 0 : 120,
      ghostClass: 'opacity-50',
      onEnd: (evt) => {
        const cardId = evt.item.getAttribute('data-card-id');
        const fromColumnId = evt.from.getAttribute('data-column-id');
        const toColumnId = evt.to.getAttribute('data-column-id');
        if (cardId && fromColumnId && toColumnId) {
          emit('card-move', {
            cardId,
            fromColumnId,
            toColumnId,
            newIndex: evt.newIndex ?? 0,
          });
        }
      },
    });
    sortables.set(col.id, instance);
  }
}

onMounted(() => {
  bindSortables();
});

watch(
  () => [props.columns.map((c) => c.id).join(','), props.draggable, isLite.value] as const,
  async () => {
    await nextTick();
    bindSortables();
  },
);

onBeforeUnmount(destroySortables);
</script>

<template>
  <div
    :data-perf-lite="isLite ? 'true' : 'false'"
    :class="cn('cb-scroll flex gap-4 overflow-x-auto pb-2', perfClass, props.class)"
  >
    <section
      v-for="col in columns"
      :key="col.id"
      class="cb-panel cb-contain flex w-72 shrink-0 flex-col border border-cb-border"
    >
      <header class="flex items-center justify-between gap-2 border-b border-cb-border bg-cb-header px-3 py-2">
        <h3 class="truncate text-xs font-semibold uppercase tracking-wider text-cb-text-bright">
          {{ col.title }}
        </h3>
        <div class="flex items-center gap-1.5">
          <Badge variant="neutral" class="cb-mono">
            {{ columnCardsMap[col.id]?.length ?? 0 }}
          </Badge>
          <Badge
            v-if="col.wipLimit !== undefined && (columnCardsMap[col.id]?.length ?? 0) > col.wipLimit"
            :data-testid="`cb-kanban-wip-${col.id}`"
            variant="danger"
            class="cb-mono"
          >
            WIP {{ col.wipLimit }}
          </Badge>
        </div>
      </header>

      <div
        :ref="(el) => setListRef(col.id, el)"
        :data-column-id="col.id"
        class="flex min-h-24 flex-1 flex-col gap-2 p-2"
      >
        <article
          v-for="card in columnCardsMap[col.id] ?? []"
          :key="card.id"
          :data-card-id="card.id"
          class="cb-card cb-card-interactive cb-contain cursor-grab p-2.5"
          @click="emit('card-click', card)"
        >
          <p class="text-xs font-semibold text-cb-text-bright">{{ card.title }}</p>
          <p v-if="card.description" class="mt-1 line-clamp-2 text-[11px] text-cb-muted">
            {{ card.description }}
          </p>
          <div v-if="(card.tags && card.tags.length > 0) || card.assignee" class="mt-2 flex flex-wrap items-center justify-between gap-1">
            <div class="flex flex-wrap gap-1">
              <Badge v-for="tag in card.tags ?? []" :key="tag" :variant="card.tone ?? 'info'">
                {{ tag }}
              </Badge>
            </div>
            <span v-if="card.assignee" class="cb-mono text-[10px] text-cb-muted">
              {{ card.assignee }}
            </span>
          </div>
        </article>
      </div>

      <footer v-if="col.hasMore" class="border-t border-cb-border p-2">
        <Button
          :data-testid="`cb-kanban-load-more-${col.id}`"
          variant="ghost"
          size="xs"
          block
          :perf="perf"
          @click="emit('load-more', col.id)"
        >
          {{ t('loadMore') }}
        </Button>
      </footer>
    </section>
  </div>
</template>

