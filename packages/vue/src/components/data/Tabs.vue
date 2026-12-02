<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import type { PixelIconName } from '@cobham/ui-core';
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { usePerf } from '@/provider/usePerf';
import PixelIcon from '@/components/foundations/PixelIcon.vue';
import Badge from './Badge.vue';

/** Tab item definition for {@link Tabs}. */
export interface TabItem {
  value: string;
  label: string;
  count?: number | string;
  icon?: PixelIconName;
  disabled?: boolean;
}

/**
 * Props accepted by the Reka UI backed pixel {@link Tabs} component.
 */
export interface TabsProps {
  /** Active tab value (`v-model`). */
  modelValue: string;
  /** Tab trigger descriptors. */
  items: readonly TabItem[];
  /** Visual tab presentation (`box` pixel borders | `pill` compact | `underline`). */
  variant?: 'box' | 'pill' | 'underline';
  /** Unmount inactive tab panels from the DOM (`true` saves memory/FPS on heavy panels). */
  unmountOnHide?: boolean;
  /** Performance override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<TabsProps>(), {
  variant: 'box',
  unmountOnHide: true,
  perf: 'inherit',
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  change: [value: string];
}>();

const { perfClass } = usePerf(() => props.perf);

function onUpdate(next: string | number): void {
  const val = String(next);
  emit('update:modelValue', val);
  emit('change', val);
}
</script>

<template>
  <TabsRoot
    :model-value="modelValue"
    :unmount-on-hide="unmountOnHide"
    :class="cn('flex flex-col', perfClass, props.class)"
    @update:model-value="onUpdate"
  >
    <TabsList
      :class="
        cn(
          'cb-scroll flex max-w-full items-center gap-1 overflow-x-auto',
          variant === 'underline'
            ? 'border-b-2 border-cb-border pb-0'
            : variant === 'pill'
              ? 'bg-cb-deep border-2 border-cb-border p-1 w-fit'
              : 'flex-wrap',
        )
      "
    >
      <TabsTrigger
        v-for="item in items"
        :key="item.value"
        :value="item.value"
        :disabled="item.disabled"
        :class="
          cn(
            'cb-tab shrink-0',
            variant === 'underline' ? 'cb-tab-underline border-0 border-b-2 -mb-[2px]' : undefined,
            variant === 'pill' ? 'min-h-8 px-2.5 py-1 text-xs border-0' : undefined,
          )
        "
      >
        <PixelIcon v-if="item.icon" :name="item.icon" :size="14" />
        <span>{{ item.label }}</span>
        <Badge v-if="item.count !== undefined" variant="neutral">{{ item.count }}</Badge>
      </TabsTrigger>
    </TabsList>
    <TabsContent
      v-for="item in items"
      :key="item.value"
      :value="item.value"
      class="mt-3 focus-visible:outline-none"
    >
      <slot :name="item.value" :item="item" />
    </TabsContent>
  </TabsRoot>
</template>

