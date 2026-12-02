import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h, nextTick } from 'vue';
import VirtualList from '@/components/data/VirtualList.vue';
import DataTable, { type DataTableColumn } from '@/components/data/DataTable.vue';
import TreeView from '@/components/data/TreeView.vue';
import LogConsole from '@/components/data/LogConsole.vue';
import TaskTray from '@/components/data/TaskTray.vue';
import Timeline from '@/components/data/Timeline.vue';
import EntityHistoryTimeline from '@/components/data/EntityHistoryTimeline.vue';
import EntityLinksPanel from '@/components/data/EntityLinksPanel.vue';
import CommentThread from '@/components/data/CommentThread.vue';
import ShortcutList from '@/components/data/ShortcutList.vue';
import AgentAvatar from '@/components/data/AgentAvatar.vue';
import SegmentedBar from '@/components/data/SegmentedBar.vue';
import Meter from '@/components/data/Meter.vue';
import QrMatrixFrame from '@/components/data/QrMatrixFrame.vue';
import SplitPane from '@/components/layout/SplitPane.vue';
import RightPanel from '@/components/layout/RightPanel.vue';
import CommandPalette from '@/components/navigation/CommandPalette.vue';
import TocNav from '@/components/navigation/TocNav.vue';
import BrandMiniLoader from '@/components/feedback/BrandMiniLoader.vue';
import WorkflowPulseIndicator from '@/components/feedback/WorkflowPulseIndicator.vue';

describe('Wave 3A: VirtualList & DataTable', () => {
  it('renders bounded DOM slice for 5,000 items in VirtualList and handles shrinking item list', async () => {
    const items = Array.from({ length: 5000 }, (_, i) => ({ id: i, name: `Row ${i}` }));
    const wrapper = mount(VirtualList, {
      props: {
        items,
        itemHeight: 32,
        containerHeight: 320,
        keyField: 'id',
      },
      slots: {
        default: ({ item }: { item: unknown }) =>
          h('div', { 'data-testid': 'vrow' }, String((item as { name?: string }).name ?? '')),
      },
    });

    const rendered = wrapper.findAll('[data-testid="vrow"]');
    expect(rendered.length).toBeGreaterThan(0);
    expect(rendered.length).toBeLessThan(40);

    // Dynamically shrink to 5 items without breaking
    await wrapper.setProps({ items: items.slice(0, 5) });
    expect(wrapper.findAll('[data-testid="vrow"]')).toHaveLength(5);
  });

  it('supports DataTable sorting, multi-select, and 2,000-row virtualization', async () => {
    const columns: DataTableColumn[] = [
      { key: 'name', label: 'Name', sortable: true },
      { key: 'score', label: 'Score', sortable: true, align: 'right', mono: true },
    ];
    const rows = Array.from({ length: 2000 }, (_, idx) => ({
      id: `r-${idx}`,
      name: `Task ${String(2000 - idx).padStart(4, '0')}`,
      score: idx,
    }));

    const wrapper = mount(DataTable, {
      props: {
        columns,
        rows,
        selectable: true,
        virtualize: true,
        selectedKeys: [],
        rowHeight: 36,
        containerHeight: 360,
      },
    });

    const renderedRows = wrapper.findAll('[data-testid="cb-table-row"]');
    expect(renderedRows.length).toBeGreaterThan(0);
    expect(renderedRows.length).toBeLessThan(35);

    await wrapper.find('[data-testid="cb-table-sort-score"]').trigger('click');
    expect(wrapper.emitted('update:sort')?.[0]).toEqual([{ key: 'score', direction: 'asc' }]);

    await wrapper.find('[data-testid="cb-table-row-select-0"]').trigger('change');
    expect(wrapper.emitted('update:selectedKeys')?.[0]).toBeTruthy();

    // Rows missing default `id` field must track checkbox selection consistently without key mismatch
    const noIdTable = mount(DataTable, {
      props: {
        columns: [{ key: 'title', label: 'Title' }],
        rows: [{ title: 'Alpha' }, { title: 'Beta' }],
        selectable: true,
        selectedKeys: [],
      },
    });
    await noIdTable.find('[data-testid="cb-table-row-select-1"]').trigger('change');
    expect(noIdTable.emitted('update:selectedKeys')?.[0]).toEqual([[1]]);
    await noIdTable.setProps({ selectedKeys: [0, 1] });
    expect((noIdTable.find('[data-testid="cb-table-select-all"]').element as HTMLInputElement).checked).toBe(true);
  });
});

describe('Wave 3A: RightPanel, SplitPane, CommandPalette & Navigation', () => {
  it('toggles RightPanel width mode and guards dirty close via ConfirmModal', async () => {
    const wrapper = mount(RightPanel, {
      attachTo: document.body,
      props: {
        open: true,
        title: 'Task Detail',
        widthMode: 'normal',
        dirty: true,
      },
      slots: {
        default: '<div>Inspector</div>',
      },
    });

    await wrapper.find('[data-testid="cb-right-panel-width"]').trigger('click');
    expect(wrapper.emitted('update:widthMode')?.[0]).toEqual(['wide']);

    await wrapper.find('[data-testid="cb-right-panel-close"]').trigger('click');
    await nextTick();
    // Confirm discard button inside dirty guard modal
    const discardBtn = wrapper.find('[data-testid="cb-confirm-ok"]');
    expect(discardBtn.exists()).toBe(true);
    await discardBtn.trigger('click');
    expect(wrapper.emitted('discard')).toBeTruthy();
    wrapper.unmount();
  });

  it('filters and selects commands in CommandPalette and handles SplitPane/TocNav', async () => {
    const palette = mount(CommandPalette, {
      attachTo: document.body,
      props: {
        open: true,
        commands: [
          { id: 'theme', label: 'Switch Theme', group: 'View', shortcut: 'Ctrl+T' },
          { id: 'export', label: 'Export Bundle', group: 'File' },
        ],
      },
    });
    await nextTick();
    const search = palette.find('[data-testid="cb-command-search"]');
    await search.setValue('export');
    await search.trigger('keydown', { key: 'Enter' });
    expect(palette.emitted('select')?.[0]?.[0]).toMatchObject({ id: 'export' });
    palette.unmount();

    const split = mount(SplitPane, { props: { modelValue: 40 } });
    await split.find('[role="separator"]').trigger('keydown', { key: 'ArrowRight' });
    expect(split.emitted('update:modelValue')?.[0]?.[0]).toBeGreaterThan(40);

    const toc = mount(TocNav, {
      props: {
        activeId: 'sec-2',
        headings: [
          { id: 'sec-1', label: 'Intro', level: 1 },
          { id: 'sec-2', label: 'Tokens', level: 2 },
        ],
      },
    });
    await toc.findAll('button')[0]!.trigger('click');
    expect(toc.emitted('select')?.[0]).toEqual(['sec-1']);
  });
});

describe('Wave 3A: Productivity Data & Feedback Widgets', () => {
  it('renders QrMatrixFrame SVG rects declaratively, TreeView, LogConsole, TaskTray, Timelines, Comments, and Gauges', async () => {
    const qr = mount(QrMatrixFrame, {
      props: {
        label: 'Session QR',
        matrix: [
          [1, 0, 1],
          [0, 1, 0],
          [1, 0, 1],
        ],
      },
    });
    expect(qr.findAll('rect').length).toBeGreaterThanOrEqual(5);

    const tree = mount(TreeView, {
      props: {
        nodes: [
          { id: 'src', label: 'src', children: [{ id: 'app', label: 'App.vue' }] },
        ],
        expandedIds: ['src'],
      },
    });
    expect(tree.text()).toContain('App.vue');
    await tree.find('[data-testid="cb-tree-node-app"]').trigger('click');
    expect(tree.emitted('update:selectedId')?.[0]).toEqual(['app']);

    const logs = mount(LogConsole, {
      props: {
        lines: Array.from({ length: 200 }, (_, i) => ({
          id: `l-${i}`,
          level: i % 5 === 0 ? ('error' as const) : ('info' as const),
          text: `Log entry ${i}`,
        })),
        containerHeight: 200,
      },
    });
    expect(logs.findAll('[data-testid="cb-log-line"]').length).toBeLessThan(30);

    const tray = mount(TaskTray, {
      props: {
        tasks: [{ id: 't1', title: 'Build Bundle', status: 'running', progress: 65 }],
      },
    });
    expect(tray.text()).toContain('Build Bundle');

    const tl = mount(Timeline, {
      props: { items: [{ id: '1', title: 'Created', timestamp: '10:00' }] },
    });
    expect(tl.text()).toContain('Created');

    const hist = mount(EntityHistoryTimeline, {
      props: {
        events: [
          {
            id: 'e1',
            actor: 'Alex',
            action: 'updated status',
            timestamp: '10:05',
            changes: [{ field: 'status', from: 'open', to: 'done' }],
          },
        ],
      },
    });
    expect(hist.text()).toContain('open');

    const links = mount(EntityLinksPanel, {
      props: { links: [{ id: 'k1', title: 'PR #12', href: 'https://example.com' }] },
    });
    expect(links.text()).toContain('PR #12');

    const thread = mount(CommentThread, {
      props: {
        comments: [{ id: 'c1', author: 'Dev', timestamp: '10:10', body: 'Looks crisp!' }],
      },
    });
    await thread.find('textarea').setValue('Ship it');
    await thread.find('[data-testid="cb-comment-submit"]').trigger('click');
    expect(thread.emitted('submit')?.[0]).toEqual(['Ship it']);

    const shortcuts = mount(ShortcutList, {
      props: {
        groups: [{ title: 'Nav', items: [{ keys: ['Ctrl', 'K'], description: 'Command' }] }],
      },
    });
    expect(shortcuts.text()).toContain('Ctrl');

    const agent = mount(AgentAvatar, { props: { name: 'Planner', role: 'Architect', status: 'working' } });
    expect(agent.text()).toContain('Planner');

    const segBar = mount(SegmentedBar, {
      props: {
        segments: [
          { id: 'done', label: 'Done', value: 70, tone: 'primary' },
          { id: 'todo', label: 'Todo', value: 30, tone: 'neutral' },
        ],
      },
    });
    expect(segBar.text()).toContain('Done');

    const meter = mount(Meter, { props: { label: 'VRAM', value: 85, warnAt: 70, dangerAt: 90, unit: '%' } });
    expect(meter.text()).toContain('85%');

    const mini = mount(BrandMiniLoader, { props: { label: 'Loading', perf: 'lite' } });
    expect(mini.find('[data-perf-lite="true"]').exists()).toBe(true);

    const pulse = mount(WorkflowPulseIndicator, { props: { status: 'running', label: 'Active' } });
    expect(pulse.text()).toContain('Active');
  });
});
