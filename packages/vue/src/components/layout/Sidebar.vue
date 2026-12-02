<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Props accepted by the collapsible navigation {@link Sidebar}.
 */
export interface SidebarProps {
  /** Controlled collapsed state (`v-model:collapsed`). */
  collapsed?: boolean;
  /** Show collapse/expand toggle trigger button. */
  collapsible?: boolean;
  /** Optional header title inside the sidebar rail. */
  title?: string;
  /** Expanded sidebar width CSS value. */
  width?: string;
  /** Collapsed rail width CSS value. */
  collapsedWidth?: string;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<SidebarProps>(), {
  collapsed: false,
  collapsible: true,
  width: '240px',
  collapsedWidth: '56px',
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:collapsed': [value: boolean];
}>();

const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);
</script>

<template>
  <nav
    :data-collapsed="collapsed ? 'true' : 'false'"
    :class="cn('cb-sidebar cb-contain flex h-full flex-col', perfClass, props.class)"
    :style="{ width: collapsed ? collapsedWidth : width }"
  >
    <div v-if="title || collapsible || $slots.header" class="flex items-center justify-between gap-2 border-b border-cb-border px-3 py-2.5">
      <slot name="header" :collapsed="collapsed">
        <span v-if="title && !collapsed" class="truncate text-xs font-semibold uppercase tracking-wider text-cb-text-bright">
          {{ title }}
        </span>
      </slot>
      <button
        v-if="collapsible"
        type="button"
        data-testid="cb-sidebar-toggle"
        class="cb-btn cb-btn-ghost cb-btn-xs ml-auto shrink-0"
        :aria-label="collapsed ? t('expandPanel') : t('collapsePanel')"
        @click="emit('update:collapsed', !collapsed)"
      >
        <PixelIcon name="chevron-right" :size="12" :class="collapsed ? '' : 'rotate-180'" />
      </button>
    </div>

    <div class="cb-scroll min-h-0 flex-1 overflow-y-auto p-2">
      <slot :collapsed="collapsed" />
    </div>

    <div v-if="$slots.footer" class="border-t border-cb-border p-2">
      <slot name="footer" :collapsed="collapsed" />
    </div>
  </nav>
</template>

