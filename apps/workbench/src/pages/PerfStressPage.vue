<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { PERF_LEVELS, type PerfLevel } from '@cobham/ui-core';
import {
  Badge,
  Button,
  Card,
  DataTable,
  DropdownFilter,
  Grid,
  MonoValue,
  PageHeader,
  SectionHeader,
  StatCard,
  VirtualList,
  usePerf,
  useTheme,
  type DataTableColumn,
  type DropdownFilterOption,
} from '@cobham/ui-vue';
import type { WorkbenchCopy } from '@/i18n';

defineProps<{
  copy: WorkbenchCopy;
}>();

const { state, setPerf } = useTheme();
const { resolvedPerf } = usePerf();

interface StressCard {
  id: string;
  title: string;
  metric: number;
}

const stressCards: StressCard[] = Array.from({ length: 1000 }, (_, i) => ({
  id: `card-${i}`,
  title: `Pixel Node #${i}`,
  metric: (i * 17) % 100,
}));

const tableColumns: DataTableColumn[] = [
  { key: 'id', label: 'ID', mono: true, width: '100px' },
  { key: 'label', label: 'Workload', sortable: true },
  { key: 'frameMs', label: 'Frame (ms)', sortable: true, align: 'right', mono: true },
];

const tableRows = Array.from({ length: 2000 }, (_, i) => ({
  id: `ROW-${String(i).padStart(4, '0')}`,
  label: `Render chunk ${i}`,
  frameMs: Number((8 + (i % 12) * 0.4).toFixed(1)),
}));

const filterOptions: DropdownFilterOption<string>[] = Array.from({ length: 500 }, (_, i) => ({
  value: `filter-${i}`,
  label: `Shader Channel ${i}`,
  count: (i % 9) + 1,
}));

const selectedFilters = ref<string[]>(['filter-0', 'filter-1']);

const canvasRef = ref<HTMLCanvasElement | null>(null);
const avgFrameMs = ref(16.6);
const estFps = computed(() => Math.min(120, Math.round(1000 / Math.max(1, avgFrameMs.value))));

let rafId = 0;
let lastTs = 0;
let phase = 0;

function drawStressScene(ts: number): void {
  if (lastTs > 0) {
    const dt = ts - lastTs;
    avgFrameMs.value = Number((avgFrameMs.value * 0.85 + dt * 0.15).toFixed(2));
  }
  lastTs = ts;
  phase += resolvedPerf.value === 'lite' ? 0.02 : 0.06;

  const canvas = canvasRef.value;
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const w = canvas.width;
      const h = canvas.height;
      const style = getComputedStyle(document.documentElement);
      const bg = style.getPropertyValue('--cb-bg-deep').trim() || style.backgroundColor;
      const dot = style.getPropertyValue('--cb-primary-fg').trim() || style.color;

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = dot;
      const pointBudget = resolvedPerf.value === 'lite' ? 12000 : 80000;
      const step = Math.max(1, Math.floor(80000 / pointBudget));
      for (let i = 0; i < 80000; i += step * 80) {
        const x = (i * 19 + Math.floor(Math.sin(phase + i * 0.001) * 20)) % w;
        const y = (i * 7 + Math.floor(Math.cos(phase + i * 0.002) * 12)) % h;
        ctx.fillRect(Math.abs(x), Math.abs(y), 2, 2);
      }
    }
  }

  rafId = requestAnimationFrame(drawStressScene);
}

onMounted(() => {
  if (typeof requestAnimationFrame !== 'undefined') {
    rafId = requestAnimationFrame(drawStressScene);
  }
});

onBeforeUnmount(() => {
  if (rafId && typeof cancelAnimationFrame !== 'undefined') {
    cancelAnimationFrame(rafId);
  }
});

function pickPerf(level: PerfLevel): void {
  setPerf(level);
}
</script>

<template>
  <div class="flex flex-col gap-6 p-4 md:p-6">
    <PageHeader :title="copy.stressHeading" :subtitle="copy.stressSubheading">
      <template #actions>
        <Button
          v-for="lvl in PERF_LEVELS"
          :key="lvl"
          :data-testid="`wb-stress-perf-${lvl}`"
          :variant="state.perf === lvl ? 'primary' : 'secondary'"
          size="xs"
          @click="pickPerf(lvl)"
        >
          {{ lvl.toUpperCase() }}
        </Button>
      </template>
    </PageHeader>

    <Grid :cols="3">
      <StatCard :label="copy.frameTimeLabel" :value="`${avgFrameMs}ms`" delta-tone="info" />
      <StatCard :label="copy.fpsLabel" :value="estFps" delta-tone="primary" />
      <StatCard :label="copy.domNodesLabel" :value="resolvedPerf" delta="VIRTUALIZED" delta-tone="warn" />
    </Grid>

    <Card>
      <SectionHeader :title="copy.stressCanvasTitle" class="mb-3">
        <template #actions>
          <Badge variant="primary" data-testid="wb-stress-mode-badge">{{ resolvedPerf }}</Badge>
        </template>
      </SectionHeader>
      <canvas
        ref="canvasRef"
        data-testid="wb-stress-canvas"
        width="640"
        height="160"
        class="h-40 w-full border border-cb-border bg-cb-deep"
      />
    </Card>

    <Card>
      <SectionHeader :title="copy.stressFilterLabel" class="mb-3" />
      <DropdownFilter
        v-model="selectedFilters"
        :label="copy.stressFilterLabel"
        multiple
        :search-threshold="6"
        :virtualize-threshold="40"
        :options="filterOptions"
      />
    </Card>

    <Grid :cols="2">
      <Card>
        <SectionHeader :title="copy.stressCardsTitle" class="mb-3" />
        <VirtualList
          :items="stressCards"
          :item-height="46"
          :container-height="320"
          key-field="id"
        >
          <template #default="{ item }">
            <div
              data-testid="wb-stress-card"
              class="cb-card cb-contain flex h-full items-center justify-between px-3 py-1"
            >
              <span class="truncate text-xs font-semibold text-cb-text-bright">{{ item.title }}</span>
              <MonoValue :value="item.metric" suffix="%" class="text-xs text-cb-primary-fg" />
            </div>
          </template>
        </VirtualList>
      </Card>

      <Card>
        <SectionHeader :title="copy.stressTableTitle" class="mb-3" />
        <DataTable
          :columns="tableColumns"
          :rows="tableRows"
          virtualize
          :row-height="36"
          :container-height="320"
          selectable
        />
      </Card>
    </Grid>
  </div>
</template>
