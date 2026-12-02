<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import StatusDot, { type StatusDotProps } from './StatusDot.vue';

/**
 * Props accepted by the square pixel {@link Avatar}.
 */
export interface AvatarProps {
  /** User or service display name (used for `alt` and monogram fallback). */
  name: string;
  /** Optional portrait image URL. */
  src?: string;
  /** Square box size preset. */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Optional presence indicator status. */
  status?: 'online' | 'busy' | 'idle' | 'offline';
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<AvatarProps>(), {
  size: 'md',
});

const imageFailed = ref(false);

const initials = computed(() => {
  const parts = props.name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
});

const SIZE_MAP: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
};

const STATUS_TONE: Record<NonNullable<AvatarProps['status']>, StatusDotProps['tone']> = {
  online: 'primary',
  busy: 'danger',
  idle: 'warn',
  offline: 'neutral',
};
</script>

<template>
  <div :class="cn('relative inline-flex shrink-0 items-center justify-center', props.class)">
    <div
      :class="
        cn(
          'cb-mono flex items-center justify-center overflow-hidden border-2 border-cb-border-hi bg-cb-card font-bold text-cb-text-bright',
          SIZE_MAP[size],
        )
      "
    >
      <img
        v-if="src && !imageFailed"
        :src="src"
        :alt="name"
        class="h-full w-full object-cover"
        @error="imageFailed = true"
      />
      <span v-else>{{ initials }}</span>
    </div>

    <StatusDot
      v-if="status"
      :tone="STATUS_TONE[status]"
      :label="status"
      class="absolute -bottom-0.5 -right-0.5"
    />
  </div>
</template>

