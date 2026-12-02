<script setup lang="ts">
import { computed, inject, onMounted, ref, watch, type HTMLAttributes } from 'vue';
import { ChevronDown } from 'lucide-vue-next';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { ACCORDION_CTX_KEY } from './accordionContext';
import Badge, { type BadgeVariants } from './Badge.vue';

/**
 * Props accepted by one collapsible item inside {@link Accordion} (or standalone).
 */
export interface AccordionItemProps {
  /** Unique identifier within parent Accordion. */
  value?: string;
  /** Trigger header title. */
  title: string;
  /** Optional status badge displayed beside the title. */
  badge?: string;
  /** Badge tone. */
  badgeVariant?: BadgeVariants['variant'];
  /** Initial open state when uncontrolled or standalone. */
  defaultOpen?: boolean;
  /** Disable toggling. */
  disabled?: boolean;
  /** Unmount body DOM while closed (`true` by default for high-FPS lists). */
  lazy?: boolean;
  /** Keep body mounted once opened even after closing. */
  keepAlive?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<AccordionItemProps>(), {
  defaultOpen: false,
  disabled: false,
  lazy: undefined,
  keepAlive: false,
  badgeVariant: 'neutral',
  perf: 'inherit',
});

const ctx = inject(ACCORDION_CTX_KEY, null);
const { isLite, perfClass } = usePerf(() => props.perf);
const standaloneOpen = ref(props.defaultOpen);
const hasOpenedOnce = ref(props.defaultOpen);
const itemKey = props.value ?? props.title;

onMounted(() => {
  if (ctx && props.defaultOpen && !ctx.openValues.value.includes(itemKey)) {
    ctx.toggleItem(itemKey);
  }
});

const isOpen = computed(() => {
  if (ctx) {
    return ctx.openValues.value.includes(itemKey);
  }
  return standaloneOpen.value;
});

watch(
  isOpen,
  (open) => {
    if (open) hasOpenedOnce.value = true;
  },
  { immediate: true },
);

const shouldUseLazy = computed(() => {
  if (props.keepAlive) return false;
  if (props.lazy !== undefined) return props.lazy;
  return ctx ? ctx.defaultLazy.value : true;
});

const shouldRenderBody = computed(() => {
  if (props.keepAlive) return hasOpenedOnce.value;
  if (shouldUseLazy.value) return isOpen.value;
  return true;
});

function handleToggle(): void {
  if (props.disabled) return;
  if (ctx) {
    ctx.toggleItem(itemKey);
  } else {
    standaloneOpen.value = !standaloneOpen.value;
  }
}
</script>

<template>
  <div :class="cn('cb-accordion overflow-hidden', perfClass, props.class)">
    <button
      type="button"
      class="cb-accordion-trigger"
      :aria-expanded="isOpen"
      :disabled="disabled"
      @click="handleToggle"
    >
      <span class="flex min-w-0 items-center gap-2">
        <span class="truncate">{{ title }}</span>
        <Badge v-if="badge" :variant="badgeVariant">{{ badge }}</Badge>
      </span>
      <ChevronDown
        :class="
          cn(
            'cb-accordion-chevron h-4 w-4 shrink-0 text-cb-muted',
            !isLite ? 'transition-transform duration-100' : undefined,
            isOpen ? 'rotate-180' : undefined,
          )
        "
        aria-hidden="true"
      />
    </button>
    <div v-if="shouldRenderBody" v-show="isOpen" class="cb-accordion-panel text-sm">
      <slot />
    </div>
  </div>
</template>
