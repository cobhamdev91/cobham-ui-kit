<script setup lang="ts">
import { ref, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import Button from '@/components/actions/Button.vue';

/**
 * Props accepted by the zoom-controlled {@link DiagramFrame} viewport.
 */
export interface DiagramFrameProps {
  /** Frame title displayed in the top bar. */
  title?: string;
  /** Minimum CSS transform scale factor (`0.5` default). */
  minZoom?: number;
  /** Maximum CSS transform scale factor (`2.5` default). */
  maxZoom?: number;
  /** Zoom adjustment step (`0.25` default). */
  step?: number;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<DiagramFrameProps>(), {
  minZoom: 0.5,
  maxZoom: 2.5,
  step: 0.25,
  perf: 'inherit',
});

const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);
const zoom = ref(1);

function adjust(delta: number): void {
  zoom.value = Math.max(props.minZoom, Math.min(props.maxZoom, Number((zoom.value + delta).toFixed(2))));
}
</script>

<template>
  <figure :class="cn('cb-panel flex flex-col overflow-hidden border border-cb-border', perfClass, $props.class)">
    <header class="flex items-center justify-between gap-2 border-b border-cb-border bg-cb-header px-3 py-1.5">
      <span class="truncate text-xs font-semibold text-cb-text-bright">{{ title ?? '' }}</span>
      <div class="flex items-center gap-1">
        <Button
          data-testid="cb-diagram-zoom-out"
          variant="ghost"
          size="xs"
          :perf="perf"
          :aria-label="t('zoomOut')"
          @click="adjust(-step)"
        >
          -
        </Button>
        <span class="cb-mono min-w-12 text-center text-xs text-cb-muted">
          {{ Math.round(zoom * 100) }}%
        </span>
        <Button
          data-testid="cb-diagram-zoom-in"
          variant="ghost"
          size="xs"
          :perf="perf"
          :aria-label="t('zoomIn')"
          @click="adjust(step)"
        >
          +
        </Button>
        <Button
          data-testid="cb-diagram-zoom-reset"
          variant="secondary"
          size="xs"
          :perf="perf"
          @click="zoom = 1"
        >
          {{ t('zoomReset') }}
        </Button>
      </div>
    </header>

    <div class="cb-scroll overflow-auto bg-cb-deep p-4">
      <div
        data-testid="cb-diagram-stage"
        class="origin-top-left inline-block"
        :style="{ transform: `scale(${zoom})` }"
      >
        <slot />
      </div>
    </div>
  </figure>
</template>

