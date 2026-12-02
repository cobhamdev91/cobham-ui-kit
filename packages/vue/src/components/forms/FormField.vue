<script setup lang="ts">
import { computed, useId, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';

/**
 * Props accepted by the accessible {@link FormField} wrapper.
 */
export interface FormFieldProps {
  /** Field label text. */
  label?: string;
  /** Optional explicit input element ID. */
  inputId?: string;
  /** Helper text displayed beneath the control when valid. */
  hint?: string;
  /** Validation error message displayed with danger semantics. */
  error?: string;
  /** Mark field visually and semantically as required. */
  required?: boolean;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<FormFieldProps>(), {
  required: false,
});

const autoId = useId();
const resolvedId = computed(() => props.inputId ?? `cb-field-${autoId}`);
const hintId = computed(() => (props.hint ? `${resolvedId.value}-hint` : undefined));
const errorId = computed(() => (props.error ? `${resolvedId.value}-err` : undefined));
const describedBy = computed(() => {
  const ids = [errorId.value, hintId.value].filter(Boolean);
  return ids.length > 0 ? ids.join(' ') : undefined;
});
</script>

<template>
  <div :class="cn('flex flex-col gap-1.5', props.class)">
    <label
      v-if="label"
      :for="resolvedId"
      class="flex items-center gap-1 text-xs font-bold text-cb-text"
    >
      <span>{{ label }}</span>
      <span v-if="required" class="text-cb-danger-fg" aria-hidden="true">*</span>
    </label>
    <slot :input-id="resolvedId" :described-by="describedBy" :invalid="Boolean(error)" />
    <p v-if="error" :id="errorId" role="alert" class="text-xs font-semibold text-cb-danger-fg">
      {{ error }}
    </p>
    <p v-else-if="hint" :id="hintId" class="text-xs text-cb-muted">
      {{ hint }}
    </p>
  </div>
</template>

