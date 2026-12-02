<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import Card from './Card.vue';
import Badge from './Badge.vue';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Props accepted by the thumbnail-and-metadata {@link MediaCard}.
 */
export interface MediaCardProps {
  /** Media title displayed below thumbnail. */
  title: string;
  /** Secondary caption or format summary. */
  subtitle?: string;
  /** Preview image URL (renders a crisp placeholder icon when absent). */
  src?: string;
  /** Image alt description. */
  alt?: string;
  /** Optional badge overlaid at top-right of preview frame. */
  badge?: string;
  /** Active selection border highlight. */
  selected?: boolean;
  /** Enable interactive hover/press states. */
  interactive?: boolean;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional utility classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<MediaCardProps>(), {
  selected: false,
  interactive: true,
  perf: 'inherit',
});

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();
</script>

<template>
  <Card
    :interactive="interactive"
    :perf="perf"
    padding="none"
    :class="cn('overflow-hidden', selected ? 'border-cb-primary' : undefined, props.class)"
    @click="emit('click', $event)"
  >
    <div class="relative flex aspect-video items-center justify-center border-b border-cb-border bg-cb-deep">
      <img v-if="src" :src="src" :alt="alt ?? title" class="h-full w-full object-cover" />
      <slot v-else name="media">
        <PixelIcon name="star" :size="24" class="text-cb-muted" />
      </slot>

      <Badge v-if="badge" variant="info" class="absolute right-2 top-2">
        {{ badge }}
      </Badge>
    </div>

    <div class="p-3">
      <p class="truncate text-sm font-semibold text-cb-text-bright">{{ title }}</p>
      <p v-if="subtitle" class="mt-0.5 truncate text-xs text-cb-muted">{{ subtitle }}</p>
      <div v-if="$slots.footer" class="mt-2 border-t border-cb-border pt-2">
        <slot name="footer" />
      </div>
    </div>
  </Card>
</template>

