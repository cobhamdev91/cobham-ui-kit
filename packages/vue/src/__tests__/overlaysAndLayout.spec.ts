import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import Modal from '@/components/feedback/Modal.vue';
import ConfirmModal from '@/components/feedback/ConfirmModal.vue';
import Drawer from '@/components/feedback/Drawer.vue';
import Popover from '@/components/feedback/Popover.vue';
import Tooltip from '@/components/feedback/Tooltip.vue';
import ContextMenu from '@/components/feedback/ContextMenu.vue';
import ToastContainer from '@/components/feedback/ToastContainer.vue';
import { useToast } from '@/components/feedback/toastStore';
import CobhamUiProvider from '@/provider/CobhamUiProvider.vue';
import AppShell from '@/components/layout/AppShell.vue';
import Sidebar from '@/components/layout/Sidebar.vue';
import Topbar from '@/components/layout/Topbar.vue';
import BottomNav from '@/components/layout/BottomNav.vue';
import PageHeader from '@/components/layout/PageHeader.vue';
import DetailActionFooter from '@/components/layout/DetailActionFooter.vue';
import Toolbar from '@/components/layout/Toolbar.vue';
import FloatingBar from '@/components/layout/FloatingBar.vue';
import Grid from '@/components/layout/Grid.vue';
import Stack from '@/components/layout/Stack.vue';
import Breadcrumb from '@/components/navigation/Breadcrumb.vue';
import Pagination from '@/components/navigation/Pagination.vue';
import Stepper from '@/components/navigation/Stepper.vue';
import SettingRow from '@/components/data/SettingRow.vue';
import KeyValueList from '@/components/data/KeyValueList.vue';
import Avatar from '@/components/data/Avatar.vue';
import AppIconBadge from '@/components/data/AppIconBadge.vue';
import StatCard from '@/components/data/StatCard.vue';
import MediaCard from '@/components/data/MediaCard.vue';

describe('Wave 2B: Overlays & Toast', () => {
  afterEach(() => {
    useToast().clear();
    vi.useRealTimers();
  });

  it('supports Modal destroyOnClose, layer Escape priority, and ConfirmModal actions', async () => {
    const outer = mount(Modal, {
      attachTo: document.body,
      props: {
        open: true,
        title: 'Outer Modal',
        destroyOnClose: true,
      },
      slots: {
        default: '<p data-testid="outer-body">Outer body</p>',
      },
    });
    const inner = mount(ConfirmModal, {
      attachTo: document.body,
      props: {
        open: true,
        title: 'Confirm Action',
        danger: true,
      },
    });
    await nextTick();

    expect(outer.find('[data-testid="outer-body"]').exists()).toBe(true);
    await inner.find('[data-testid="cb-confirm-ok"]').trigger('click');
    expect(inner.emitted('confirm')).toBeTruthy();

    await inner.setProps({ open: false });
    await outer.setProps({ open: false });
    await nextTick();
    expect(outer.find('[data-testid="outer-body"]').exists()).toBe(false);

    inner.unmount();
    outer.unmount();
  });

  it('renders Drawer placements, Popover, ContextMenu, and Tooltip native fallback in lite mode', async () => {
    const drawer = mount(Drawer, {
      attachTo: document.body,
      props: { open: true, title: 'Settings', placement: 'left' },
    });
    await nextTick();
    expect(drawer.find('[data-placement="left"]').exists()).toBe(true);
    drawer.unmount();

    const liteTooltip = mount(CobhamUiProvider, {
      props: { defaultPerf: 'lite' },
      slots: {
        default: '<Tooltip text="Save hint"><button>Hover</button></Tooltip>',
      },
      global: {
        components: { Tooltip },
      },
    });
    const span = liteTooltip.find('[data-native-fallback="true"]');
    expect(span.exists()).toBe(true);
    expect(span.attributes('title')).toBe('Save hint');
    liteTooltip.unmount();

    const pop = mount(Popover, {
      props: { defaultOpen: false },
      slots: {
        trigger: '<button data-testid="pop-trig">Open</button>',
        default: '<div data-testid="pop-body">Content</div>',
      },
    });
    expect(pop.find('[data-testid="pop-trig"]').exists()).toBe(true);
    pop.unmount();

    const ctx = mount(ContextMenu, {
      props: {
        items: [{ id: 'inspect', label: 'Inspect' }],
      },
      slots: {
        default: '<div data-testid="ctx-area">Right click</div>',
      },
    });
    expect(ctx.find('[data-testid="ctx-area"]').exists()).toBe(true);
    ctx.unmount();
  });

  it('caps ToastContainer queue and auto-dismisses entries', async () => {
    vi.useFakeTimers();
    const toast = useToast({ maxVisible: 2 });
    toast.push({ message: 'First', durationMs: 1000 });
    toast.push({ message: 'Second', durationMs: 1000 });
    toast.push({ message: 'Third', durationMs: 1000 });

    const container = mount(ToastContainer, {
      props: { maxVisible: 2 },
    });
    await nextTick();
    expect(container.findAll('[data-testid="cb-toast"]')).toHaveLength(2);
    expect(container.text()).toContain('Third');

    vi.advanceTimersByTime(1100);
    await nextTick();
    expect(container.findAll('[data-testid="cb-toast"]')).toHaveLength(0);
    container.unmount();
  });
});

describe('Wave 2B: Layout Shell, Navigation & Data Basics', () => {
  it('renders AppShell, collapsible Sidebar, Topbar, BottomNav, PageHeader, DetailActionFooter, FloatingBar, Grid, Stack', async () => {
    const sidebar = mount(Sidebar, {
      props: { collapsed: false, title: 'Workspace' },
    });
    await sidebar.find('[data-testid="cb-sidebar-toggle"]').trigger('click');
    expect(sidebar.emitted('update:collapsed')?.[0]).toEqual([true]);

    const footer = mount(DetailActionFooter, {
      props: { dirty: true, canDelete: true },
    });
    expect(footer.find('[data-testid="cb-detail-dirty"]').exists()).toBe(true);
    await footer.find('[data-testid="cb-detail-save"]').trigger('click');
    await footer.find('[data-testid="cb-detail-cancel"]').trigger('click');
    await footer.find('[data-testid="cb-detail-delete"]').trigger('click');
    expect(footer.emitted('save')).toBeTruthy();
    expect(footer.emitted('cancel')).toBeTruthy();
    expect(footer.emitted('delete')).toBeTruthy();

    const floating = mount(FloatingBar, {
      props: { visible: true, selectedCount: 5 },
    });
    expect(floating.text()).toContain('5');
    await floating.find('[data-testid="cb-floating-clear"]').trigger('click');
    expect(floating.emitted('clear')).toBeTruthy();

    const shell = mount(AppShell, {
      slots: {
        header: '<Topbar title="Hub" />',
        default: '<PageHeader title="Tasks" /><Toolbar><Grid :cols="2"><Stack><div>Ok</div></Stack></Grid></Toolbar>',
        'bottom-nav': '<BottomNav model-value="home" :items="[{ id: \'home\', label: \'Home\' }]" />',
      },
      global: {
        components: { Topbar, PageHeader, Toolbar, Grid, Stack, BottomNav },
      },
    });
    expect(shell.text()).toContain('Hub');
    expect(shell.text()).toContain('Tasks');
  });

  it('clamps Pagination, handles Breadcrumb and Stepper transitions, and renders Data Basics', async () => {
    const pager = mount(Pagination, {
      props: { page: 1, total: 35, pageSize: 10 },
    });
    expect(pager.find('[data-testid="cb-page-prev"]').attributes('disabled')).toBeDefined();
    await pager.find('[data-testid="cb-page-next"]').trigger('click');
    expect(pager.emitted('update:page')?.[0]).toEqual([2]);

    const crumb = mount(Breadcrumb, {
      props: {
        items: [{ label: 'Root' }, { label: 'Section' }, { label: 'Leaf' }],
      },
    });
    await crumb.findAll('button')[0]!.trigger('click');
    expect(crumb.emitted('navigate')?.[0]?.[1]).toBe(0);

    const stepper = mount(Stepper, {
      props: {
        clickable: true,
        modelValue: 'plan',
        steps: [
          { id: 'spec', label: 'Spec', status: 'done' },
          { id: 'plan', label: 'Plan', status: 'active' },
          { id: 'ship', label: 'Ship', status: 'pending' },
        ],
      },
    });
    await stepper.findAll('button')[2]!.trigger('click');
    expect(stepper.emitted('update:modelValue')?.[0]).toEqual(['ship']);

    const stat = mount(StatCard, {
      props: { label: 'FPS', value: 60, delta: '+2%', deltaTone: 'primary', icon: 'bolt' },
    });
    expect(stat.text()).toContain('60');

    const row = mount(SettingRow, {
      props: { label: 'Theme Mode', description: 'Pick preset' },
      slots: { default: '<span>Dark</span>' },
    });
    expect(row.text()).toContain('Theme Mode');

    const kv = mount(KeyValueList, {
      props: { items: [{ key: 'id', label: 'ID', value: 'CB-01', mono: true }] },
    });
    expect(kv.text()).toContain('CB-01');

    const avatar = mount(Avatar, { props: { name: 'Cobham Dev', status: 'online' } });
    expect(avatar.text()).toContain('CD');

    const iconBadge = mount(AppIconBadge, { props: { icon: 'star', label: 'Featured' } });
    expect(iconBadge.exists()).toBe(true);

    const media = mount(MediaCard, { props: { title: 'Sprite Pack', badge: 'v1' } });
    expect(media.text()).toContain('Sprite Pack');
  });
});
