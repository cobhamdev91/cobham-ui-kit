<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import PixelIcon from '@/components/foundations/PixelIcon.vue';

/**
 * Single step descriptor inside {@link Stepper}.
 */
export interface StepItem {
  /** Stable step identifier. */
  id: string;
  /** Short visible step title. */
  label: string;
  /** Optional concise step subtitle. */
  description?: string;
  /** Explicit visual status override. */
  status?: 'pending' | 'active' | 'done' | 'error';
}

/**
 * Props accepted by the workflow progress {@link Stepper}.
 */
export interface StepperProps {
  /** Ordered sequence of workflow stages. */
  steps: StepItem[];
  /** Currently active step identifier (`v-model`). */
  modelValue?: string;
  /** Allow clicking step headers to navigate directly. */
  clickable?: boolean;
  /** Stack layout direction. */
  orientation?: 'horizontal' | 'vertical';
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<StepperProps>(), {
  clickable: false,
  orientation: 'horizontal',
});

const emit = defineEmits<{
  'update:modelValue': [id: string];
  'step-click': [step: StepItem];
}>();

function resolveStatus(step: StepItem): NonNullable<StepItem['status']> {
  if (step.status) return step.status;
  return props.modelValue === step.id ? 'active' : 'pending';
}

function selectStep(step: StepItem): void {
  if (!props.clickable) return;
  emit('update:modelValue', step.id);
  emit('step-click', step);
}

const INDICATOR_CLASSES: Record<NonNullable<StepItem['status']>, string> = {
  done: 'border-cb-primary bg-cb-primary-bg text-cb-primary-fg',
  active: 'border-cb-info bg-cb-info-bg text-cb-info-fg',
  error: 'border-cb-danger bg-cb-danger-bg text-cb-danger-fg',
  pending: 'border-cb-border bg-cb-panel text-cb-muted',
};
</script>

<template>
  <ol
    :class="
      cn(
        'flex gap-3',
        orientation === 'vertical' ? 'flex-col' : 'flex-wrap items-center',
        props.class,
      )
    "
  >
    <li
      v-for="(step, idx) in steps"
      :key="step.id"
      :class="cn('flex items-center gap-2', orientation === 'horizontal' && idx < steps.length - 1 ? 'flex-1 min-w-32' : undefined)"
    >
      <button
        type="button"
        :disabled="!clickable"
        :aria-current="resolveStatus(step) === 'active' ? 'step' : undefined"
        class="cb-focusable flex items-center gap-2 text-left disabled:cursor-default"
        @click="selectStep(step)"
      >
        <span
          :class="
            cn(
              'cb-mono flex h-6 w-6 shrink-0 items-center justify-center border-2 text-xs font-bold',
              INDICATOR_CLASSES[resolveStatus(step)],
            )
          "
        >
          <PixelIcon v-if="resolveStatus(step) === 'done'" name="check" :size="12" />
          <PixelIcon v-else-if="resolveStatus(step) === 'error'" name="alert" :size="12" />
          <span v-else>{{ idx + 1 }}</span>
        </span>
        <span class="min-w-0">
          <span class="block truncate text-xs font-semibold text-cb-text-bright">{{ step.label }}</span>
          <span v-if="step.description" class="block truncate text-[11px] text-cb-muted">
            {{ step.description }}
          </span>
        </span>
      </button>

      <div
        v-if="orientation === 'horizontal' && idx < steps.length - 1"
        aria-hidden="true"
        class="h-0.5 min-w-4 flex-1 bg-cb-border"
      />
    </li>
  </ol>
</template>

