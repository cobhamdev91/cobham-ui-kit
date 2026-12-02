<script setup lang="ts" generic="TRow extends object = Record<string, unknown>">
import { computed, ref, toRef, watch, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import { useVirtualSlice } from '@/composables/useVirtualSlice';
import EmptyState from '@/components/feedback/EmptyState.vue';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Column schema descriptor accepted by {@link DataTable}.
 */
export interface DataTableColumn {
  /** Property key read from each row object. */
  key: string;
  /** Localized header title. */
  label: string;
  /** Enable header click sorting on this column. */
  sortable?: boolean;
  /** Horizontal cell alignment. */
  align?: 'left' | 'center' | 'right';
  /** Optional explicit CSS column width (`120px`, `25%`). */
  width?: string;
  /** Apply tabular monospace numbers and alignment. */
  mono?: boolean;
}

/**
 * Active column sorting descriptor for {@link DataTable}.
 */
export interface DataTableSortState {
  key: string;
  direction: 'asc' | 'desc';
}

/**
 * Props accepted by the sortable, virtualizable pixel {@link DataTable}.
 */
export interface DataTableProps<TRowData extends object = Record<string, unknown>> {
  /** Column schema definitions. */
  columns: DataTableColumn[];
  /** Row records rendered by the table. */
  rows: TRowData[];
  /** Unique row property key (`id` by default). */
  rowKey?: string;
  /** Controlled active sort descriptor (`v-model:sort`). */
  sort?: DataTableSortState | null;
  /** Sort rows client-side automatically before slicing (`true` by default). */
  clientSort?: boolean;
  /** Render checkbox selection column. */
  selectable?: boolean;
  /** Selected row keys (`v-model:selectedKeys`). */
  selectedKeys?: Array<string | number>;
  /** Enable fixed-height window slicing for large datasets (`2,000+` rows). */
  virtualize?: boolean;
  /** Fixed row height when `virtualize` is active. */
  rowHeight?: number;
  /** Viewport height in pixels when `virtualize` is active. */
  containerHeight?: number;
  /** Automatically render compact mobile summary cards on `< md` viewports. */
  responsiveCards?: boolean;
  /** Custom empty-state title when `rows` is empty. */
  emptyTitle?: string;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional utility classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<DataTableProps<TRow>>(), {
  rowKey: 'id',
  sort: null,
  clientSort: true,
  selectable: false,
  selectedKeys: () => [],
  virtualize: false,
  rowHeight: 40,
  containerHeight: 400,
  responsiveCards: true,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:sort': [sort: DataTableSortState | null];
  'update:selectedKeys': [keys: Array<string | number>];
  'row-click': [row: TRow];
}>();

const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);
const scrollTop = ref(0);
const localSort = ref<DataTableSortState | null>(props.sort);

const effectiveSort = computed(() => props.sort ?? localSort.value);

const sortedRows = computed(() => {
  const s = effectiveSort.value;
  if (!props.clientSort || !s) return props.rows;
  const factor = s.direction === 'asc' ? 1 : -1;
  return [...props.rows].sort((a, b) => {
    const recA = a as Record<string, unknown>;
    const recB = b as Record<string, unknown>;
    const va = recA[s.key];
    const vb = recB[s.key];
    if (va === vb) return 0;
    if (va === undefined || va === null) return -factor;
    if (vb === undefined || vb === null) return factor;
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * factor;
    return String(va).localeCompare(String(vb)) * factor;
  });
});

const desktopScrollRef = ref<HTMLElement | null>(null);
const mobileScrollRef = ref<HTMLElement | null>(null);

const { totalHeight, visibleRange, offsetTop } = useVirtualSlice({
  totalCount: toRef(() => sortedRows.value.length),
  itemHeight: toRef(() => props.rowHeight),
  containerHeight: toRef(() => props.containerHeight),
  scrollTop,
  overscan: 4,
});

watch(
  () => [sortedRows.value.length, props.rowHeight, props.containerHeight] as const,
  ([count, rh, ch]) => {
    const maxScroll = Math.max(0, count * rh - ch);
    if (scrollTop.value > maxScroll) {
      scrollTop.value = maxScroll;
      if (desktopScrollRef.value) desktopScrollRef.value.scrollTop = maxScroll;
      if (mobileScrollRef.value) mobileScrollRef.value.scrollTop = maxScroll;
    }
  },
);

const renderedRows = computed(() => {
  if (!props.virtualize) return sortedRows.value;
  return sortedRows.value.slice(visibleRange.value.start, visibleRange.value.end);
});

const selectedSet = computed(() => new Set(props.selectedKeys));
const allSelected = computed(
  () =>
    sortedRows.value.length > 0 &&
    sortedRows.value.every((row, idx) => selectedSet.value.has(getRowId(row, idx))),
);

function getRowId(row: TRow, fallbackIndex?: number): string | number {
  const raw = (row as Record<string, unknown>)[props.rowKey];
  if (typeof raw === 'string' || typeof raw === 'number') return raw;
  return fallbackIndex ?? JSON.stringify(row);
}

function getGlobalIndex(localIdx: number): number {
  return props.virtualize ? visibleRange.value.start + localIdx : localIdx;
}

function getCellValue(row: TRow, key: string): unknown {
  return (row as Record<string, unknown>)[key];
}

function toggleSort(col: DataTableColumn): void {
  if (!col.sortable) return;
  const current = effectiveSort.value;
  const next: DataTableSortState =
    current?.key === col.key
      ? { key: col.key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
      : { key: col.key, direction: 'asc' };
  localSort.value = next;
  emit('update:sort', next);
}

function toggleRow(row: TRow, globalIdx: number): void {
  const id = getRowId(row, globalIdx);
  const next = selectedSet.value.has(id)
    ? props.selectedKeys.filter((k) => k !== id)
    : [...props.selectedKeys, id];
  emit('update:selectedKeys', next);
}

function toggleAll(): void {
  if (allSelected.value) {
    emit('update:selectedKeys', []);
    return;
  }
  emit(
    'update:selectedKeys',
    sortedRows.value.map((row, idx) => getRowId(row, idx)),
  );
}

function onScroll(event: Event): void {
  scrollTop.value = (event.target as HTMLElement).scrollTop;
}
</script>

<template>
  <div :class="cn('cb-table-wrap cb-contain', perfClass, props.class)">
    <EmptyState
      v-if="sortedRows.length === 0"
      :title="emptyTitle ?? t('noColumnsData')"
      icon="info"
    />

    <template v-else>
      <div
        ref="desktopScrollRef"
        :class="cn('cb-scroll overflow-auto', responsiveCards ? 'hidden md:block' : 'block')"
        :style="virtualize ? { maxHeight: `${containerHeight}px` } : undefined"
        @scroll="virtualize ? onScroll($event) : undefined"
      >
        <div :style="virtualize ? { minHeight: `${totalHeight}px`, position: 'relative' } : undefined">
          <table class="cb-table w-full border-collapse">
            <thead class="sticky top-0 z-10 bg-cb-header">
              <tr>
                <th v-if="selectable" class="w-10 px-3 py-2 text-center">
                  <input
                    data-testid="cb-table-select-all"
                    type="checkbox"
                    :checked="allSelected"
                    :aria-label="t('all')"
                    @change="toggleAll"
                  />
                </th>
                <th
                  v-for="col in columns"
                  :key="col.key"
                  :style="{ width: col.width }"
                  :class="
                    cn(
                      'border-b border-cb-border px-3 py-2 text-xs font-semibold uppercase tracking-wider text-cb-text-bright',
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                          ? 'text-center'
                          : 'text-left',
                    )
                  "
                >
                  <button
                    v-if="col.sortable"
                    type="button"
                    :data-testid="`cb-table-sort-${col.key}`"
                    class="cb-focusable inline-flex items-center gap-1 hover:text-cb-primary-fg"
                    @click="toggleSort(col)"
                  >
                    <span>{{ col.label }}</span>
                    <PixelIcon v-if="effectiveSort?.key === col.key" name="sort" :size="11" />
                  </button>
                  <span v-else>{{ col.label }}</span>
                </th>
              </tr>
            </thead>

            <tbody :style="virtualize ? { transform: `translateY(${offsetTop}px)` } : undefined">
              <tr
                v-for="(row, rIdx) in renderedRows"
                :key="String(getRowId(row, getGlobalIndex(rIdx)))"
                data-testid="cb-table-row"
                :class="cn('cb-table-row cb-contain', virtualize ? 'cb-virtual-row' : undefined)"
                :style="virtualize ? { height: `${rowHeight}px` } : undefined"
                @click="emit('row-click', row)"
              >
                <td v-if="selectable" class="px-3 py-2 text-center" @click.stop>
                  <input
                    :data-testid="`cb-table-row-select-${rIdx}`"
                    type="checkbox"
                    :checked="selectedSet.has(getRowId(row, getGlobalIndex(rIdx)))"
                    @change="toggleRow(row, getGlobalIndex(rIdx))"
                  />
                </td>
                <td
                  v-for="col in columns"
                  :key="col.key"
                  :class="
                    cn(
                      'border-b border-cb-border px-3 py-2 text-sm text-cb-text',
                      col.mono ? 'cb-mono' : undefined,
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                          ? 'text-center'
                          : 'text-left',
                    )
                  "
                >
                  <slot :name="`cell-${col.key}`" :row="row" :value="getCellValue(row, col.key)">
                    {{ getCellValue(row, col.key) }}
                  </slot>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div
        v-if="responsiveCards"
        ref="mobileScrollRef"
        class="cb-scroll overflow-y-auto p-2 md:hidden"
        :style="virtualize ? { maxHeight: `${containerHeight}px` } : undefined"
        @scroll="virtualize ? onScroll($event) : undefined"
      >
        <div :style="virtualize ? { minHeight: `${totalHeight}px`, position: 'relative' } : undefined">
          <div class="flex flex-col gap-2" :style="virtualize ? { transform: `translateY(${offsetTop}px)` } : undefined">
            <div
              v-for="(row, rIdx) in renderedRows"
              :key="`card-${String(getRowId(row, getGlobalIndex(rIdx)))}`"
              class="cb-card cb-contain p-3"
              @click="emit('row-click', row)"
            >
              <div v-for="col in columns" :key="col.key" class="flex items-center justify-between gap-2 py-0.5 text-xs">
                <span class="text-cb-muted">{{ col.label }}</span>
                <span :class="col.mono ? 'cb-mono text-cb-text-bright' : 'text-cb-text'">
                  {{ getCellValue(row, col.key) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
