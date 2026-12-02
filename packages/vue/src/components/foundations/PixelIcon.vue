<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { PIXEL_ICON_SPRITES, type PixelIconName } from '@cobham/ui-core';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the crisp-edges 16x16 SVG {@link PixelIcon}.
 */
export interface PixelIconProps {
  /** Registered pixel sprite identifier. */
  name: PixelIconName;
  /** Rendered width and height in CSS pixels. */
  size?: number | string;
  /** Accessible `aria-label` when the icon is not decorative. */
  label?: string;
  /** Additional classes merged onto the SVG element. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<PixelIconProps>(), {
  size: 16,
});

const rects = computed(() => PIXEL_ICON_SPRITES[props.name] ?? []);
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 16 16"
    :width="size"
    :height="size"
    shape-rendering="crispEdges"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    :class="cn('inline-block shrink-0 select-none', props.class)"
  >
    <rect
      v-for="(rect, idx) in rects"
      :key="idx"
      :x="rect.x"
      :y="rect.y"
      :width="rect.w"
      :height="rect.h"
      :fill="rect.fill ?? 'currentColor'"
      :opacity="rect.opacity"
    />
  </svg>
</template>

