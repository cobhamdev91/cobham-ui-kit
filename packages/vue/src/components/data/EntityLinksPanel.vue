<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import Badge from './Badge.vue';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Linked reference item rendered inside {@link EntityLinksPanel}.
 */
export interface EntityLinkItem {
  /** Stable unique identifier. */
  id: string;
  /** Visible link title. */
  title: string;
  /** Optional target URL. */
  href?: string;
  /** Optional reference category tag (`PR`, `Spec`, `Doc`). */
  kind?: string;
  /** Optional status pill text. */
  badge?: string;
}

/**
 * Props accepted by the resource references panel {@link EntityLinksPanel}.
 */
export interface EntityLinksPanelProps {
  /** Linked artifacts or URLs. */
  links: EntityLinkItem[];
  /** Optional panel header title. */
  title?: string;
  /** Allow removing links via `×` icon button. */
  removable?: boolean;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

withDefaults(defineProps<EntityLinksPanelProps>(), {
  removable: false,
});

const emit = defineEmits<{
  open: [link: EntityLinkItem];
  remove: [id: string];
}>();

const { t } = useCobhamI18n();
</script>

<template>
  <section :class="cn('cb-panel border border-cb-border', $props.class)">
    <header v-if="title" class="border-b border-cb-border px-3 py-2 text-xs font-semibold uppercase tracking-wider text-cb-text-bright">
      {{ title }}
    </header>

    <ul v-if="links.length > 0" class="divide-y divide-cb-border">
      <li
        v-for="link in links"
        :key="link.id"
        class="flex items-center justify-between gap-2 px-3 py-2 text-xs"
      >
        <div class="flex min-w-0 items-center gap-2">
          <PixelIcon name="scroll" :size="12" class="shrink-0 text-cb-info-fg" />
          <Badge v-if="link.kind" variant="neutral">{{ link.kind }}</Badge>
          <a
            v-if="link.href"
            :href="link.href"
            target="_blank"
            rel="noopener noreferrer"
            class="truncate text-cb-text-bright hover:underline"
            @click="emit('open', link)"
          >
            {{ link.title }}
          </a>
          <button
            v-else
            type="button"
            class="cb-focusable truncate text-left text-cb-text-bright hover:underline"
            @click="emit('open', link)"
          >
            {{ link.title }}
          </button>
        </div>

        <div class="flex shrink-0 items-center gap-1.5">
          <Badge v-if="link.badge" variant="info">{{ link.badge }}</Badge>
          <button
            v-if="removable"
            type="button"
            class="cb-focusable text-cb-muted hover:text-cb-danger-fg"
            :aria-label="t('delete')"
            @click="emit('remove', link.id)"
          >
            <PixelIcon name="close" :size="11" />
          </button>
        </div>
      </li>
    </ul>

    <p v-else class="px-3 py-3 text-xs text-cb-muted">{{ t('emptyDescription') }}</p>
  </section>
</template>

