<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the full-viewport {@link AppShell} workspace frame.
 */
export interface AppShellProps {
  /** Collapse sidebar column when sidebar slot is rendered. */
  sidebarCollapsed?: boolean;
  /** Constrain height to viewport height (`h-screen overflow-hidden`) vs natural flow. */
  fixedViewport?: boolean;
  /** Additional utility classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<AppShellProps>(), {
  sidebarCollapsed: false,
  fixedViewport: true,
});
</script>

<template>
  <div
    :class="
      cn(
        'cb-stage cb-contain flex flex-col bg-cb-stage text-cb-text',
        fixedViewport ? 'h-screen overflow-hidden' : 'min-h-screen',
        props.class,
      )
    "
  >
    <div v-if="$slots.header" class="shrink-0">
      <slot name="header" />
    </div>

    <div class="flex min-h-0 flex-1 overflow-hidden">
      <aside
        v-if="$slots.sidebar"
        class="hidden shrink-0 md:flex"
        :data-collapsed="sidebarCollapsed ? 'true' : 'false'"
      >
        <slot name="sidebar" />
      </aside>

      <main class="cb-scroll min-w-0 flex-1 overflow-y-auto">
        <slot />
      </main>

      <aside v-if="$slots['right-panel']" class="hidden shrink-0 lg:flex">
        <slot name="right-panel" />
      </aside>
    </div>

    <div v-if="$slots['bottom-nav']" class="shrink-0 md:hidden">
      <slot name="bottom-nav" />
    </div>

    <footer v-if="$slots.footer" class="shrink-0 border-t border-cb-border bg-cb-panel">
      <slot name="footer" />
    </footer>
  </div>
</template>

