<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the declarative pixel {@link QrMatrixFrame}.
 */
export interface QrMatrixFrameProps {
  /** 2D square boolean/numeric bit matrix (`1`/`true` renders filled module). */
  matrix: ReadonlyArray<ReadonlyArray<boolean | 0 | 1>>;
  /** Output SVG width and height in CSS pixels (`160` default). */
  size?: number;
  /** Empty module border padding around the matrix (`2` default). */
  quietZone?: number;
  /** Accessible description label for screen readers. */
  label?: string;
  /** Optional caption rendered beneath the frame. */
  caption?: string;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<QrMatrixFrameProps>(), {
  size: 160,
  quietZone: 2,
});

const dimension = computed(() => Math.max(1, props.matrix.length) + props.quietZone * 2);

const filledCells = computed(() => {
  const cells: Array<{ x: number; y: number }> = [];
  for (let r = 0; r < props.matrix.length; r++) {
    const row = props.matrix[r];
    if (!row) continue;
    for (let c = 0; c < row.length; c++) {
      const bit = row[c];
      if (bit === true || bit === 1) {
        cells.push({ x: c + props.quietZone, y: r + props.quietZone });
      }
    }
  }
  return cells;
});
</script>

<template>
  <figure :class="cn('cb-qr-frame inline-flex flex-col items-center gap-2 p-3', props.class)">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      :viewBox="`0 0 ${dimension} ${dimension}`"
      :width="size"
      :height="size"
      shape-rendering="crispEdges"
      role="img"
      :aria-label="label ?? caption ?? 'QR Matrix'"
    >
      <rect
        x="0"
        y="0"
        :width="dimension"
        :height="dimension"
        fill="var(--cb-bg-deep)"
      />
      <rect
        v-for="(cell, idx) in filledCells"
        :key="idx"
        :x="cell.x"
        :y="cell.y"
        width="1"
        height="1"
        fill="var(--cb-text-bright)"
      />
    </svg>

    <figcaption v-if="caption" class="cb-mono text-xs text-cb-muted">
      {{ caption }}
    </figcaption>
  </figure>
</template>

