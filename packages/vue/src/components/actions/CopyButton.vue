<script setup lang="ts">
import { onBeforeUnmount, ref, type HTMLAttributes } from 'vue';
import { Check, Copy } from 'lucide-vue-next';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import type { PerfProp } from '@/provider/context';
import Button, { type ButtonVariants } from './Button.vue';

/**
 * Props accepted by the clipboard {@link CopyButton} with automatic HTTP-LAN fallback.
 */
export interface CopyButtonProps {
  /** Text string copied to clipboard on click. */
  text: string;
  /** Optional custom button label overriding i18n `copy`. */
  label?: string;
  /** Optional custom feedback label overriding i18n `copied`. */
  copiedLabel?: string;
  /** Visual variant. */
  variant?: ButtonVariants['variant'];
  /** Size preset. */
  size?: ButtonVariants['size'];
  /** Duration in milliseconds to display copied feedback. */
  resetDelayMs?: number;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<CopyButtonProps>(), {
  variant: 'secondary',
  size: 'sm',
  resetDelayMs: 1800,
  perf: 'inherit',
});

const emit = defineEmits<{
  copied: [text: string];
  error: [err: unknown];
}>();

const { t } = useCobhamI18n();
const copied = ref(false);
let resetTimer: ReturnType<typeof setTimeout> | null = null;

async function copyText(): Promise<void> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(props.text);
    } else if (typeof document !== 'undefined') {
      const textarea = document.createElement('textarea');
      textarea.value = props.text;
      textarea.setAttribute('readonly', 'true');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    copied.value = true;
    emit('copied', props.text);
    if (resetTimer) clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      copied.value = false;
    }, props.resetDelayMs);
  } catch (err) {
    emit('error', err);
  }
}

onBeforeUnmount(() => {
  if (resetTimer) clearTimeout(resetTimer);
});
</script>

<template>
  <Button
    :variant="copied ? 'primary-soft' : variant"
    :size="size"
    :perf="perf"
    :class="props.class"
    @click="copyText"
  >
    <Check v-if="copied" class="h-3.5 w-3.5" aria-hidden="true" />
    <Copy v-else class="h-3.5 w-3.5" aria-hidden="true" />
    <span>{{ copied ? (copiedLabel ?? t('copied')) : (label ?? t('copy')) }}</span>
  </Button>
</template>

