<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  PERF_LEVELS,
  PIXEL_THEME_PRESETS,
} from '@cobham/ui-core';
import {
  AppIconBadge,
  AppShell,
  BottomNav,
  Button,
  CommandPalette,
  DetailActionFooter,
  PixelIcon,
  RightPanel,
  Sidebar,
  Stack,
  Switch,
  ToastContainer,
  Topbar,
  useCobhamI18n,
  useTheme,
} from '@cobham/ui-vue';
import CatalogPage from './pages/CatalogPage.vue';
import ThemeMatrixPage from './pages/ThemeMatrixPage.vue';
import PerfStressPage from './pages/PerfStressPage.vue';
import { resolveWorkbenchCopy } from './i18n';

type PageId = 'catalog' | 'matrix' | 'stress';

const { state, setTheme, setPerf } = useTheme();
const { locale, setLocale } = useCobhamI18n();

const activePage = ref<PageId>('catalog');
const sidebarCollapsed = ref(false);
const inspectorOpen = ref(false);
const inspectorWidth = ref<'normal' | 'wide'>('normal');
const inspectorDirty = ref(false);
const commandOpen = ref(false);

const copy = computed(() => resolveWorkbenchCopy(locale.value));

const navItems = computed(() => [
  { id: 'catalog' as const, label: copy.value.navCatalog, icon: 'controller' as const },
  { id: 'matrix' as const, label: copy.value.navMatrix, icon: 'star' as const },
  { id: 'stress' as const, label: copy.value.navStress, icon: 'bolt' as const },
]);

function toggleLocale(): void {
  setLocale(locale.value === 'vi' ? 'en' : 'vi');
}
</script>

<template>
  <AppShell :sidebar-collapsed="sidebarCollapsed">
    <template #header>
      <Topbar :title="copy.brandTitle" :subtitle="copy.brandSubtitle">
        <template #left>
          <AppIconBadge icon="controller" tone="primary" size="sm" />
        </template>

        <template #right>
          <div class="hidden items-center gap-1 lg:flex">
            <Button
              v-for="preset in PIXEL_THEME_PRESETS"
              :key="preset.id"
              :data-testid="`wb-theme-${preset.id}`"
              :variant="state.theme === preset.id ? 'primary' : 'secondary'"
              size="xs"
              @click="setTheme(preset.id)"
            >
              {{ preset.id }}
            </Button>
          </div>

          <div class="hidden items-center gap-1 md:flex">
            <Button
              v-for="lvl in PERF_LEVELS"
              :key="lvl"
              :data-testid="`wb-perf-${lvl}`"
              :variant="state.perf === lvl ? 'info' : 'ghost'"
              size="xs"
              @click="setPerf(lvl)"
            >
              {{ lvl }}
            </Button>
          </div>

          <Button
            data-testid="wb-locale-toggle"
            variant="secondary"
            size="xs"
            @click="toggleLocale"
          >
            {{ locale.toUpperCase() }}
          </Button>
          <Button variant="ghost" size="xs" @click="commandOpen = true">
            {{ copy.openCommand }}
          </Button>
          <Button variant="ghost" size="xs" @click="inspectorOpen = !inspectorOpen">
            {{ copy.openInspector }}
          </Button>
        </template>
      </Topbar>
    </template>

    <template #sidebar>
      <Sidebar v-model:collapsed="sidebarCollapsed" title="Cobham">
        <Stack gap="xs">
          <button
            v-for="nav in navItems"
            :key="nav.id"
            type="button"
            :data-testid="`wb-nav-${nav.id}`"
            :aria-current="activePage === nav.id ? 'page' : undefined"
            :class="[
              'cb-dropdown-item',
              activePage === nav.id ? 'bg-cb-active text-cb-text-bright font-semibold' : '',
            ]"
            @click="activePage = nav.id"
          >
            <span class="inline-flex items-center gap-2">
              <PixelIcon :name="nav.icon" :size="14" />
              <span v-if="!sidebarCollapsed">{{ nav.label }}</span>
            </span>
          </button>
        </Stack>
      </Sidebar>
    </template>

    <CatalogPage v-if="activePage === 'catalog'" :copy="copy" />
    <ThemeMatrixPage v-else-if="activePage === 'matrix'" :copy="copy" />
    <PerfStressPage v-else :copy="copy" />

    <template #right-panel>
      <RightPanel
        v-model:open="inspectorOpen"
        v-model:width-mode="inspectorWidth"
        :title="copy.inspectorTitle"
        :dirty="inspectorDirty"
        @discard="inspectorDirty = false"
      >
        <Stack gap="md">
          <Switch v-model="inspectorDirty" :label="copy.dirtyLabel" />
        </Stack>
        <template #footer>
          <DetailActionFooter
            :dirty="inspectorDirty"
            @save="inspectorDirty = false"
            @cancel="inspectorDirty = false"
          />
        </template>
      </RightPanel>
    </template>

    <template #bottom-nav>
      <BottomNav
        :model-value="activePage"
        :items="navItems"
        @update:model-value="(val) => (activePage = val as PageId)"
      />
    </template>

    <ToastContainer />

    <CommandPalette
      v-model:open="commandOpen"
      :commands="[
        { id: 'catalog', label: copy.navCatalog, icon: 'controller' },
        { id: 'matrix', label: copy.navMatrix, icon: 'star' },
        { id: 'stress', label: copy.navStress, icon: 'bolt' },
        { id: 'theme-light', label: 'cyber-light', group: copy.themeLabel },
        { id: 'perf-lite', label: 'lite', group: copy.perfLabel },
      ]"
      @select="
        (cmd) => {
          if (cmd.id === 'catalog' || cmd.id === 'matrix' || cmd.id === 'stress') {
            activePage = cmd.id;
          } else if (cmd.id === 'theme-light') {
            setTheme('cyber-light');
          } else if (cmd.id === 'perf-lite') {
            setPerf('lite');
          }
        }
      "
    />
  </AppShell>
</template>
