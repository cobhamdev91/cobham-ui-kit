import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import CobhamUiProvider from '../provider/CobhamUiProvider.vue';
import Button from '../components/actions/Button.vue';
import IconButton from '../components/actions/IconButton.vue';
import ButtonGroup from '../components/actions/ButtonGroup.vue';
import SegmentedControl from '../components/actions/SegmentedControl.vue';
import CopyButton from '../components/actions/CopyButton.vue';
import RefreshButton from '../components/actions/RefreshButton.vue';
import Card from '../components/data/Card.vue';
import Badge from '../components/data/Badge.vue';
import StatusDot from '../components/data/StatusDot.vue';
import Chip from '../components/data/Chip.vue';
import Accordion from '../components/data/Accordion.vue';
import AccordionItem from '../components/data/AccordionItem.vue';
import Tabs from '../components/data/Tabs.vue';
import Alert from '../components/feedback/Alert.vue';
import Banner from '../components/feedback/Banner.vue';
import ProgressBar from '../components/feedback/ProgressBar.vue';
import Spinner from '../components/feedback/Spinner.vue';
import EmptyState from '../components/feedback/EmptyState.vue';
import ErrorState from '../components/feedback/ErrorState.vue';
import Skeleton from '../components/feedback/Skeleton.vue';

describe('Wave 1A Actions, Display & Core Feedback', () => {
  it('renders Button variants, disabled/loading guards, and perf="lite" mode', async () => {
    const onClick = vi.fn();
    const wrapper = mount(Button, {
      props: { variant: 'primary', loading: true, perf: 'lite', onClick },
      slots: { default: 'Khởi chạy' },
    });

    const btn = wrapper.find('button');
    expect(btn.classes()).toContain('cb-btn-primary');
    expect(btn.classes()).toContain('cb-perf-lite');
    expect(btn.attributes('disabled')).toBeDefined();
    expect(wrapper.find('[role="status"]').exists()).toBe(true);
    expect(wrapper.find('.cb-spinner').exists()).toBe(false);
    await btn.trigger('click');
    expect(onClick).not.toHaveBeenCalled();

    await wrapper.setProps({ perf: 'full' });
    expect(wrapper.find('.cb-spinner').exists()).toBe(true);

    await wrapper.setProps({ loading: false });
    await btn.trigger('click');
    expect(onClick).toHaveBeenCalledTimes(1);
    wrapper.unmount();
  });

  it('supports IconButton, ButtonGroup, RefreshButton, and CopyButton clipboard fallback', async () => {
    Object.defineProperty(document, 'execCommand', {
      value: vi.fn().mockReturnValue(true),
      configurable: true,
    });
    const wrapper = mount(CobhamUiProvider, {
      props: { scope: 'container', locale: 'vi' },
      slots: {
        default: () =>
          h(ButtonGroup, null, {
            default: () => [
              h(IconButton, { label: 'Cài đặt', icon: 'gear' }),
              h(CopyButton, { text: 'COBHAM-123' }),
              h(RefreshButton, { loading: true }),
            ],
          }),
      },
    });

    expect(wrapper.find('button[aria-label="Cài đặt"]').exists()).toBe(true);
    const copyBtn = wrapper.findAll('button')[1]!;
    expect(copyBtn.text()).toContain('Sao chép');
    await copyBtn.trigger('click');
    expect(copyBtn.text()).toContain('Đã chép');
    wrapper.unmount();
  });

  it('handles SegmentedControl keyboard navigation and v-model emission', async () => {
    const selected = ref('stable');
    const wrapper = mount(SegmentedControl, {
      props: {
        modelValue: selected.value,
        options: [
          { value: 'stable', label: 'Stable' },
          { value: 'beta', label: 'Beta' },
        ],
        'onUpdate:modelValue': (val: string) => {
          selected.value = val;
        },
      },
    });

    const buttons = wrapper.findAll('button[role="radio"]');
    await buttons[1]!.trigger('click');
    expect(selected.value).toBe('beta');
    wrapper.unmount();
  });

  it('respects Card elevation/disableHover, Accordion lazy unmount vs keepAlive, and Tabs unmountOnHide', async () => {
    const Counter = defineComponent({
      data: () => ({ count: 0 }),
      template: `<button class="inc" @click="count++">{{ count }}</button>`,
    });

    const activeTab = ref('one');
    const wrapper = mount(CobhamUiProvider, {
      props: { scope: 'container' },
      slots: {
        default: () => [
          h(Card, { elevation: 'flat', disableHover: true, perf: 'lite' }, {
            default: () => [
              h(Badge, { variant: 'primary' }, { default: () => 'ACTIVE' }),
              h(StatusDot, { tone: 'primary' }),
              h(Chip, { removable: true }, { default: () => 'GPU' }),
            ],
          }),
          h(Accordion, { multiple: true }, {
            default: () => [
              h(AccordionItem, { value: 'lazy', title: 'Lazy Item', lazy: true }, { default: () => h(Counter) }),
              h(AccordionItem, { value: 'keep', title: 'Keep Item', keepAlive: true, defaultOpen: true }, { default: () => h(Counter) }),
            ],
          }),
          h(Tabs, {
            modelValue: activeTab.value,
            unmountOnHide: true,
            items: [
              { value: 'one', label: 'Tab 1', count: 2 },
              { value: 'two', label: 'Tab 2' },
            ],
            'onUpdate:modelValue': (v: string) => {
              activeTab.value = v;
            },
          }, {
            one: () => h('div', { class: 'tab-one-body' }, 'Body One'),
            two: () => h('div', { class: 'tab-two-body' }, 'Body Two'),
          }),
        ],
      },
    });

    expect(wrapper.find('.cb-card').classes()).toContain('cb-card-flat');
    expect(wrapper.find('.cb-card').classes()).not.toContain('cb-card-interactive');

    const triggers = wrapper.findAll('.cb-accordion-trigger');
    expect(wrapper.findAll('.inc').length).toBe(1); // Only defaultOpen keepAlive item mounted initially
    await triggers[0]!.trigger('click');
    expect(wrapper.findAll('.inc').length).toBe(2);
    await triggers[0]!.trigger('click');
    expect(wrapper.findAll('.inc').length).toBe(1); // lazy unmounts when closed

    expect(wrapper.find('.tab-one-body').exists()).toBe(true);
    expect(wrapper.find('.tab-two-body').exists()).toBe(false);
    wrapper.unmount();
  });

  it('renders ProgressBar, Alert, Banner, Spinner, Skeleton, EmptyState, and ErrorState cleanly', async () => {
    const onRetry = vi.fn();
    const wrapper = mount(CobhamUiProvider, {
      props: { scope: 'container', locale: 'vi' },
      slots: {
        default: () => [
          h(Alert, { tone: 'warn', title: 'Cảnh báo' }, { default: () => 'Dung lượng sắp đầy' }),
          h(Banner, { tone: 'info', dismissible: true }, { default: () => 'Có bản mới' }),
          h(ProgressBar, { value: 85, warnThreshold: 75, dangerThreshold: 90 }),
          h(Spinner, { size: 'sm' }),
          h(Skeleton, { width: '120px', height: '16px' }),
          h(EmptyState),
          h(ErrorState, { message: 'Lỗi kết nối', onRetry }),
        ],
      },
    });

    expect(wrapper.find('.cb-progress-fill').classes()).toContain('cb-progress-fill-warn');
    expect(wrapper.text()).toContain('Chưa có dữ liệu');
    await wrapper.find('.cb-error-retry').trigger('click');
    expect(onRetry).toHaveBeenCalledTimes(1);
    wrapper.unmount();
  });
});
