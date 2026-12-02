<script setup lang="ts">
import { ref, type HTMLAttributes } from 'vue';
import { Eye, EyeOff } from 'lucide-vue-next';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import { usePerf } from '@/provider/usePerf';

/**
 * Props accepted by the {@link PasswordInput} field with visibility toggle.
 */
export interface PasswordInputProps {
  /** Controlled password string (`v-model`). */
  modelValue: string;
  /** Placeholder text. */
  placeholder?: string;
  /** Input element ID. */
  id?: string;
  /** Disabled state. */
  disabled?: boolean;
  /** Validation invalid state. */
  invalid?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<PasswordInputProps>(), {
  disabled: false,
  invalid: false,
  perf: 'inherit',
});

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
const { t } = useCobhamI18n();
const { perfClass } = usePerf(() => props.perf);
const visible = ref(false);

function onInput(event: Event): void {
  const target = event.target as HTMLInputElement;
  emit('update:modelValue', target.value);
}
</script>

<template>
  <div :class="cn('relative flex items-center', perfClass, props.class)">
    <input
      :id="id"
      :type="visible ? 'text' : 'password'"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :aria-invalid="invalid ? 'true' : undefined"
      :class="cn('cb-input cb-password-input pr-9', invalid ? 'cb-input-error' : undefined)"
      @input="onInput"
    />
    <button
      type="button"
      class="cb-password-toggle cb-focusable absolute right-2 inline-flex h-6 w-6 cursor-pointer items-center justify-center text-cb-muted hover:text-cb-text"
      :aria-label="visible ? t('hidePassword') : t('showPassword')"
      @click="visible = !visible"
    >
      <EyeOff v-if="visible" class="h-4 w-4" aria-hidden="true" />
      <Eye v-else class="h-4 w-4" aria-hidden="true" />
    </button>
  </div>
</template>

