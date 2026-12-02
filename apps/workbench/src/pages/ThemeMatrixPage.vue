<script setup lang="ts">
import {
  PIXEL_ICON_NAMES,
  PIXEL_THEME_PRESETS,
  calculateContrastRatio,
} from '@cobham/ui-core';
import {
  Badge,
  Card,
  Grid,
  MonoValue,
  PageHeader,
  PixelIcon,
  SectionHeader,
  useCobhamI18n,
  useTheme,
} from '@cobham/ui-vue';
import type { WorkbenchCopy } from '@/i18n';

defineProps<{
  copy: WorkbenchCopy;
}>();

const { state, setTheme } = useTheme();
const { locale } = useCobhamI18n();
</script>

<template>
  <div class="flex flex-col gap-6 p-4 md:p-6">
    <PageHeader :title="copy.matrixHeading" :subtitle="copy.matrixSubheading" />

    <Grid :cols="2">
      <Card
        v-for="preset in PIXEL_THEME_PRESETS"
        :key="preset.id"
        interactive
        :class="state.theme === preset.id ? 'border-cb-primary' : undefined"
        @click="setTheme(preset.id)"
      >
        <div class="flex items-start justify-between gap-2">
          <div>
            <h3 class="text-sm font-bold text-cb-text-bright">
              {{ locale === 'en' ? preset.label.en : preset.label.vi }}
            </h3>
            <p class="cb-mono text-xs text-cb-muted">{{ preset.kitId }} / {{ preset.id }}</p>
          </div>
          <Badge :variant="preset.colorScheme === 'light' ? 'warn' : 'info'">
            {{ preset.colorScheme }}
          </Badge>
        </div>

        <div class="mt-3 flex flex-wrap gap-2 text-xs">
          <Badge variant="primary">
            Text/Card:
            {{
              calculateContrastRatio(preset.tokens.text, preset.tokens.bgCard).toFixed(2)
            }}:1
          </Badge>
          <Badge variant="neutral">
            Primary:
            {{
              calculateContrastRatio(preset.tokens.roles.primary.fg, preset.tokens.roles.primary.bg).toFixed(2)
            }}:1
          </Badge>
        </div>
      </Card>
    </Grid>

    <SectionHeader :title="copy.spritesHeading" />
    <Card>
      <div class="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8">
        <div
          v-for="name in PIXEL_ICON_NAMES"
          :key="name"
          class="flex flex-col items-center gap-1.5 border border-cb-border bg-cb-deep p-2.5 text-center"
        >
          <PixelIcon :name="name" :size="20" class="text-cb-primary-fg" />
          <MonoValue :value="name" class="text-[10px] text-cb-muted" />
        </div>
      </div>
    </Card>
  </div>
</template>
