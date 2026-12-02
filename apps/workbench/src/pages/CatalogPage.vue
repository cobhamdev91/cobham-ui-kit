<script setup lang="ts">
import { ref } from 'vue';
import {
  Accordion,
  AccordionItem,
  AgentAvatar,
  Alert,
  AppIconBadge,
  Avatar,
  Badge,
  Banner,
  Breadcrumb,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  Chip,
  Combobox,
  CommentThread,
  CopyButton,
  Drawer,
  DropZone,
  DropdownFilter,
  DropdownMenu,
  EditableText,
  EmptyState,
  EntityHistoryTimeline,
  EntityLinksPanel,
  FilePicker,
  FloatingBar,
  FormField,
  Grid,
  HotkeyInput,
  IconButton,
  Input,
  KeyValueList,
  ListSortDropdown,
  LogConsole,
  MediaCard,
  Meter,
  Modal,
  MonoValue,
  NumberInput,
  PageHeader,
  Pagination,
  PasswordInput,
  Popover,
  ProgressBar,
  QrMatrixFrame,
  RadioCard,
  RadioGroup,
  RefreshButton,
  SearchInput,
  SectionHeader,
  SegmentedBar,
  SegmentedControl,
  Select,
  SettingRow,
  ShortcutList,
  Slider,
  SplitButton,
  Stack,
  StatCard,
  StatusDot,
  Stepper,
  Switch,
  Tabs,
  TagInput,
  TaskTray,
  Textarea,
  Tooltip,
  TreeView,
  WorkflowPulseIndicator,
  useToast,
  type SortState,
} from '@cobham/ui-vue';
import {
  CodeBlock,
  DiagramFrame,
  MarkdownEditor,
  type MarkdownEditorMode,
} from '@cobham/ui-vue/markdown';
import { KanbanBoard, type KanbanColumn } from '@cobham/ui-vue/kanban';
import {
  ChartCard,
  PixelBarChart,
  PixelDonutChart,
  PixelTrendChart,
} from '@cobham/ui-vue/charts';
import type { WorkbenchCopy } from '@/i18n';

defineProps<{
  copy: WorkbenchCopy;
}>();

const { push } = useToast();

const activeTab = ref('controls');
const modalOpen = ref(false);
const drawerOpen = ref(false);
const checked = ref(true);
const enabled = ref(true);
const sliderVal = ref([72]);
const numberVal = ref(16);
const passwordVal = ref('pixel-secret');
const textVal = ref('Cobham Task Runner');
const searchVal = ref('');
const editableVal = ref('Editable workflow title');
const tags = ref(['vue3', 'fps-safe']);
const tagMode = ref<'keyword' | 'regex'>('keyword');
const hotkey = ref('Ctrl+Shift+P');
const pickedFiles = ref<File[]>([]);
const radioVal = ref('balanced');
const radioCardVal = ref('pixel');
const selectVal = ref('alpha');
const comboVal = ref('ts');
const filterSelected = ref<string[]>(['ui', 'perf']);
const sortState = ref<SortState | null>({ key: 'updated', direction: 'desc' });
const currentPage = ref(2);
const activeStep = ref('build');
const accordionOpen = ref<string[]>(['item-1']);
const treeExpanded = ref(['root']);
const treeSelected = ref('core');

const mdSource = ref(
  '# Cobham Markdown\n\n- Zero external CDN dependencies\n- Sanitized output\n\n```ts\nconst kit = "pixel";\n```',
);
const mdMode = ref<MarkdownEditorMode>('split');

const kanbanColumns = ref<KanbanColumn[]>([
  {
    id: 'backlog',
    title: 'Backlog',
    wipLimit: 2,
    hasMore: true,
    cards: [
      { id: 'k1', columnId: 'backlog', title: 'Audit tokens', tags: ['Core'] },
      { id: 'k2', columnId: 'backlog', title: 'Verify AA contrast', tags: ['WCAG'], tone: 'info' },
      { id: 'k3', columnId: 'backlog', title: 'Run Chromium FPS', tags: ['Perf'], tone: 'warn' },
    ],
  },
  {
    id: 'done',
    title: 'Done',
    cards: [{ id: 'k4', columnId: 'done', title: 'Release Tarballs', tags: ['Ready'], tone: 'primary' }],
  },
]);

const qrSample: Array<Array<0 | 1>> = [
  [1, 1, 1, 0, 1],
  [1, 0, 1, 1, 0],
  [1, 1, 1, 0, 1],
  [0, 1, 0, 1, 0],
  [1, 0, 1, 1, 1],
];

function triggerToast(): void {
  push({
    title: 'Cobham UI',
    message: copyMessage(),
    tone: 'success',
  });
}

function copyMessage(): string {
  return `${tags.value.length} tags active`;
}
</script>

<template>
  <div class="flex flex-col gap-6 p-4 md:p-6">
    <PageHeader :title="copy.catalogHeading" :subtitle="copy.catalogSubheading">
      <template #breadcrumbs>
        <Breadcrumb :items="[{ label: 'Cobham' }, { label: 'UI Kit' }, { label: 'Phase 1' }]" />
      </template>
      <template #badge>
        <Badge variant="primary">85+ Components</Badge>
      </template>
      <template #actions>
        <Button data-testid="wb-open-modal" variant="primary" size="sm" @click="modalOpen = true">
          {{ copy.openModal }}
        </Button>
        <Button data-testid="wb-open-drawer" variant="secondary" size="sm" @click="drawerOpen = true">
          {{ copy.openDrawer }}
        </Button>
        <Button data-testid="wb-push-toast" variant="info-soft" size="sm" @click="triggerToast">
          {{ copy.pushToast }}
        </Button>
      </template>
    </PageHeader>

    <Banner tone="info" title="FPS Safeguard Active" dismissible>
      <span>Reduced motion preserves layout stability; zero backdrop-blur, zero global MutationObserver.</span>
    </Banner>

    <Tabs
      v-model="activeTab"
      :items="[
        { value: 'controls', label: copy.actionsHeading },
        { value: 'filters', label: copy.filtersHeading },
        { value: 'data', label: copy.dataHeading },
        { value: 'subpaths', label: copy.subpathsHeading },
      ]"
    />

    <section v-show="activeTab === 'controls'" class="flex flex-col gap-4">
      <SectionHeader :title="copy.actionsHeading" />
      <Card>
        <Stack direction="horizontal" wrap gap="sm" align="center">
          <Button variant="primary">Primary</Button>
          <Button variant="info">Info</Button>
          <Button variant="warn">Warn</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <IconButton icon="gear" label="Settings" />
          <CopyButton text="npm install @cobham/ui-vue" />
          <RefreshButton />
          <ButtonGroup>
            <Button size="xs">Left</Button>
            <Button size="xs">Right</Button>
          </ButtonGroup>
          <SplitButton
            label="Deploy"
            size="sm"
            :items="[{ id: 'stage', label: 'Staging' }, { id: 'prod', label: 'Production', danger: true }]"
          />
          <DropdownMenu
            label="Menu"
            size="sm"
            :items="[{ id: 'a', label: 'Inspect', icon: 'search', shortcut: 'Ctrl+I' }]"
          />
          <Tooltip text="Native fallback in lite mode">
            <Badge variant="info">Tooltip Target</Badge>
          </Tooltip>
          <Popover>
            <template #trigger>
              <Button size="xs" variant="secondary">Popover</Button>
            </template>
            <p class="text-xs text-cb-text">Floating popover respecting .cb-scope tokens.</p>
          </Popover>
        </Stack>
      </Card>

      <Grid :cols="3">
        <StatCard label="Avg Frame" value="16.4ms" delta="60 FPS" delta-tone="primary" icon="bolt" />
        <StatCard label="WCAG AA" value="4/4" delta="PASS" delta-tone="info" icon="shield" />
        <Alert tone="success" title="Token Engine">All 4 presets resolve without repaint flicker.</Alert>
      </Grid>

      <Accordion v-model="accordionOpen" multiple>
        <AccordionItem id="item-1" title="GPU-Safe Scroll & Layer Strategy">
          Uses standard <code>scrollbar-width: thin</code> and strict compositor transforms without blur filters.
        </AccordionItem>
        <AccordionItem id="item-2" title="Zero Hardcoded Copy Policy">
          Built-in Vietnamese (`vi`) and English (`en`) dictionary overrides provided by CobhamUiProvider.
        </AccordionItem>
      </Accordion>
    </section>

    <section v-show="activeTab === 'filters'" class="flex flex-col gap-4">
      <SectionHeader :title="copy.filtersHeading" />
      <Card>
        <Stack direction="horizontal" wrap gap="md" align="center">
          <DropdownFilter
            v-model="filterSelected"
            label="Category"
            multiple
            :search-threshold="3"
            :options="[
              { value: 'ui', label: 'UI Primitives', count: 48 },
              { value: 'perf', label: 'FPS Safe', count: 14 },
              { value: 'a11y', label: 'WCAG AA', count: 12 },
              { value: 'md', label: 'Markdown', count: 4 },
              { value: 'kb', label: 'Kanban', count: 1 },
            ]"
          />
          <ListSortDropdown
            v-model="sortState"
            :options="[
              { key: 'updated', label: 'Updated', defaultDirection: 'desc' },
              { key: 'name', label: 'Name', defaultDirection: 'asc' },
            ]"
          />
          <SegmentedControl
            v-model="radioVal"
            :options="[
              { value: 'full', label: 'Full' },
              { value: 'balanced', label: 'Balanced' },
              { value: 'lite', label: 'Lite' },
            ]"
          />
        </Stack>
      </Card>

      <Grid :cols="2">
        <Card>
          <Stack gap="md">
            <FormField label="Search Input">
              <SearchInput v-model="searchVal" />
            </FormField>
            <FormField label="Text & Number & Password">
              <Stack gap="sm">
                <Input v-model="textVal" />
                <NumberInput v-model="numberVal" :min="0" :max="128" />
                <PasswordInput v-model="passwordVal" />
              </Stack>
            </FormField>
            <FormField label="Select & Combobox">
              <Stack gap="sm">
                <Select
                  v-model="selectVal"
                  :options="[
                    { value: 'alpha', label: 'Alpha Kit' },
                    { value: 'beta', label: 'Beta Preset' },
                  ]"
                />
                <Combobox
                  v-model="comboVal"
                  creatable
                  :options="[
                    { value: 'ts', label: 'TypeScript' },
                    { value: 'vue', label: 'Vue 3' },
                  ]"
                />
              </Stack>
            </FormField>
            <TagInput v-model="tags" v-model:mode="tagMode" allow-mode-toggle />
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <HotkeyInput v-model="hotkey" :conflicts="['Ctrl+K']" />
            <EditableText v-model="editableVal" />
            <Textarea v-model="mdSource" :rows="3" />
            <Stack direction="horizontal" align="center" gap="md">
              <Checkbox v-model="checked" label="Hardware safe" />
              <Switch v-model="enabled" label="Sync tabs" />
              <Slider v-model="sliderVal" :min="0" :max="100" class="flex-1" />
            </Stack>
            <RadioGroup
              v-model="radioVal"
              :options="[
                { value: 'full', label: 'Full' },
                { value: 'lite', label: 'Lite' },
              ]"
            />
            <RadioCard
              v-model="radioCardVal"
              :options="[
                { value: 'pixel', title: 'Pixel Kit', description: 'Crisp borders' },
                { value: 'next', title: 'Future Kit', description: 'Scalable slot' },
              ]"
            />
            <DropZone accept=".md,.txt" @files="(f) => (pickedFiles = f)" />
            <FilePicker v-model="pickedFiles" />
          </Stack>
        </Card>
      </Grid>
    </section>

    <section v-show="activeTab === 'data'" class="flex flex-col gap-4">
      <SectionHeader :title="copy.dataHeading" />
      <Grid :cols="2">
        <Card>
          <Stack gap="md">
            <Stack direction="horizontal" align="center" gap="sm" wrap>
              <Avatar name="Cobham Dev" status="online" />
              <AppIconBadge icon="controller" tone="primary" />
              <AgentAvatar name="Planner" role="Spec Architect" status="working" />
              <WorkflowPulseIndicator status="running" label="Streaming" />
              <StatusDot tone="primary" pulse />
              <Chip label="v0.1.0" />
              <MonoValue :value="1024" suffix="MB" />
            </Stack>
            <SegmentedBar
              :segments="[
                { id: 'pass', label: 'Pass', value: 82, tone: 'primary' },
                { id: 'warn', label: 'Warn', value: 12, tone: 'warn' },
                { id: 'fail', label: 'Fail', value: 6, tone: 'danger' },
              ]"
            />
            <Meter label="Frame Budget" :value="62" :warn-at="75" :danger-at="90" unit="%" />
            <ProgressBar :value="78" tone="info" />
            <SettingRow label="Performance Tier" description="Clamp blur and shadow depth dynamically">
              <Badge variant="primary">{{ radioVal }}</Badge>
            </SettingRow>
            <KeyValueList :items="[{ key: 'pkg', label: 'Package', value: '@cobham/ui-vue', mono: true, copyable: true }]" />
            <Stepper
              v-model="activeStep"
              clickable
              :steps="[
                { id: 'spec', label: 'Spec', status: 'done' },
                { id: 'build', label: 'Build', status: 'active' },
                { id: 'merge', label: 'Merge', status: 'pending' },
              ]"
            />
            <Pagination v-model:page="currentPage" :total="95" :page-size="10" />
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <TreeView
              v-model:expanded-ids="treeExpanded"
              v-model:selected-id="treeSelected"
              :nodes="[{ id: 'root', label: 'packages', children: [{ id: 'core', label: 'core' }, { id: 'vue', label: 'vue' }] }]"
            />
            <TaskTray :tasks="[{ id: 'b1', title: 'Build subpaths', status: 'running', progress: 80 }]" />
            <EntityHistoryTimeline
              :events="[
                {
                  id: 'h1',
                  actor: 'System',
                  action: 'verified build',
                  timestamp: '01:20',
                  changes: [{ field: 'status', from: 'draft', to: 'ready' }],
                },
              ]"
            />
            <EntityLinksPanel :links="[{ id: 'l1', title: 'Architecture Spec', kind: 'Spec', badge: 'Synced' }]" />
            <CommentThread :comments="[{ id: 'c1', author: 'Dev', timestamp: 'Now', body: 'Subpaths tree-shake cleanly.' }]" />
            <ShortcutList :groups="[{ title: 'Global', items: [{ keys: ['Ctrl', 'K'], description: 'Command palette' }] }]" />
            <Stack direction="horizontal" gap="md" align="start">
              <QrMatrixFrame :matrix="qrSample" :size="96" label="Demo QR" />
              <MediaCard title="Cyber Sprite" subtitle="16x16 SVG" badge=" Crisp" class="flex-1" />
            </Stack>
          </Stack>
        </Card>
      </Grid>

      <LogConsole
        :container-height="160"
        :lines="[
          { id: 1, timestamp: '01:00:01', level: 'info', source: 'core', text: 'Tokens compiled across 4 presets' },
          { id: 2, timestamp: '01:00:02', level: 'warn', source: 'perf', text: 'Balanced tier ready' },
        ]"
      />
      <EmptyState v-if="false" title="Empty" />
      <FloatingBar :visible="filterSelected.length > 0" :selected-count="filterSelected.length" @clear="filterSelected = []" />
    </section>

    <section v-show="activeTab === 'subpaths'" class="flex flex-col gap-4">
      <SectionHeader :title="copy.subpathsHeading" />
      <MarkdownEditor v-model="mdSource" v-model:mode="mdMode" />
      <CodeBlock language="typescript" filename="theme.ts" code="applyThemeState({ kit: 'pixel', theme: 'cyber-light', perf: 'lite' });" />
      <DiagramFrame title="SVG Architecture Preview">
        <QrMatrixFrame :matrix="qrSample" :size="120" caption="Scaled Vector Block" />
      </DiagramFrame>
      <KanbanBoard :columns="kanbanColumns" />
      <Grid :cols="3">
        <ChartCard title="Bundle Size (KB)" summary="212 KB">
          <PixelBarChart
            :data="[
              { label: 'Core', value: 18 },
              { label: 'MD', value: 15 },
              { label: 'KB', value: 6 },
              { label: 'Charts', value: 10 },
            ]"
          />
        </ChartCard>
        <ChartCard title="Frame Time Trend" summary="16ms">
          <PixelTrendChart
            :data="[
              { label: 'T1', value: 24 },
              { label: 'T2', value: 18 },
              { label: 'T3', value: 16 },
              { label: 'T4', value: 15 },
            ]"
          />
        </ChartCard>
        <ChartCard title="Audit Share" summary="100%">
          <PixelDonutChart
            center-label="100%"
            :data="[
              { label: 'Pass', value: 92 },
              { label: 'Info', value: 8 },
            ]"
          />
        </ChartCard>
      </Grid>
    </section>

    <Modal v-model:open="modalOpen" :title="copy.sampleModalTitle">
      <p class="text-sm text-cb-text">{{ copy.sampleModalBody }}</p>
      <template #footer>
        <Button variant="primary" size="sm" @click="modalOpen = false">OK</Button>
      </template>
    </Modal>

    <Drawer v-model:open="drawerOpen" :title="copy.sampleDrawerTitle" placement="right">
      <p class="text-sm text-cb-text">{{ copy.sampleModalBody }}</p>
    </Drawer>
  </div>
</template>
