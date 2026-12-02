<script setup lang="ts">
import { ref, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import { usePerf } from '@/provider/usePerf';
import IconButton from '@/components/actions/IconButton.vue';

/**
 * Props accepted by the page-wide top {@link Banner}.
 */
export interface BannerProps {
  /** Semantic severity tone. */
  tone?: 'info' | 'success' | 'warn' | 'danger';
  /** Allow dismissing the banner. */
  dismissible?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<BannerProps>(), {
  tone: 'info',
  dismissible: false,
  perf: 'inherit',
});

const emit = defineEmits<{ dismiss: [] }>();
const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);
const dismissed = ref(false);

const TONE_CLASS: Record<NonNullable<BannerProps['tone']>, string> = {
  info: 'cb-alert-info',
  success: 'cb-alert-success',
  warn: 'cb-alert-warn',
  danger: 'cb-alert-danger',
};

function handleDismiss(): void {
  dismissed.value = true;
  emit('dismiss');
}
</script>

<template>
  <div
    v-if="!dismissed"
    role="region"
    :class="cn('cb-alert flex items-center justify-between gap-3 px-3.5 py-2 text-xs font-semibold', TONE_CLASS[tone], perfClass, props.class)"
  >
    <div class="flex min-w-0 flex-1 items-center gap-2">
      <slot />
    </div>
    <div class="flex shrink-0 items-center gap-2">
      <slot name="actions" />
      <IconButton
        v-if="dismissible"
        icon="close"
        size="xs"
        :label="t('close')"
        @click="handleDismiss"
      />
    </div>
  </div>
</template>

