<script setup lang="ts">
import { inject, type HTMLAttributes } from 'vue';
import { TooltipContent, TooltipPortal, TooltipProvider, TooltipRoot, TooltipTrigger } from 'reka-ui';
import { cn } from '@/lib/cn';
import { TOOLTIP_PROVIDER_CTX_KEY, type PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the hover/focus {@link Tooltip} with automatic native fallback in `lite` mode.
 */
export interface TooltipProps {
  /** Tooltip text content. */
  text: string;
  /** Preferred placement side. */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Hover open delay in milliseconds. */
  delayMs?: number;
  /** Force plain native browser `title` attribute instead of floating DOM portal. */
  nativeFallback?: boolean;
  /** Teleport target selector or `false` to preserve `.cb-scope`. */
  teleportTo?: string | false;
  /** Performance tier override (`lite` automatically switches to native `title`). */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<TooltipProps>(), {
  side: 'top',
  delayMs: 250,
  nativeFallback: false,
  teleportTo: false,
  perf: 'inherit',
});

const hasAncestorProvider = inject(TOOLTIP_PROVIDER_CTX_KEY, false);
const { isLite, perfClass } = usePerf(() => props.perf);
</script>

<template>
  <span
    v-if="isLite || nativeFallback"
    data-native-fallback="true"
    :title="text"
    :class="cn('inline-flex', props.class)"
  >
    <slot />
  </span>
  <TooltipRoot v-else-if="hasAncestorProvider" :delay-duration="delayMs">
    <TooltipTrigger as-child>
      <slot />
    </TooltipTrigger>
    <TooltipPortal :to="teleportTo || undefined" :disabled="teleportTo === false">
      <TooltipContent
        :side="side"
        :side-offset="6"
        :class="cn('cb-panel cb-contain z-50 border border-cb-border-hi px-2 py-1 text-xs text-cb-text-bright', perfClass, props.class)"
      >
        {{ text }}
      </TooltipContent>
    </TooltipPortal>
  </TooltipRoot>
  <TooltipProvider v-else :delay-duration="delayMs">
    <TooltipRoot :delay-duration="delayMs">
      <TooltipTrigger as-child>
        <slot />
      </TooltipTrigger>
      <TooltipPortal :to="teleportTo || undefined" :disabled="teleportTo === false">
        <TooltipContent
          :side="side"
          :side-offset="6"
          :class="cn('cb-panel cb-contain z-50 border border-cb-border-hi px-2 py-1 text-xs text-cb-text-bright', perfClass, props.class)"
        >
          {{ text }}
        </TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </TooltipProvider>
</template>

