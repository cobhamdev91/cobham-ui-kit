import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import CobhamUiProvider from '../provider/CobhamUiProvider.vue';
import { useCobhamI18n } from '../provider/useCobhamI18n';
import { usePerf } from '../provider/usePerf';
import { useTheme } from '../provider/useTheme';
import { useDialogLayer } from '../composables/useDialogLayer';
import { useVirtualSlice } from '../composables/useVirtualSlice';
import Surface from '../components/foundations/Surface.vue';
import Panel from '../components/foundations/Panel.vue';
import Divider from '../components/foundations/Divider.vue';
import SectionHeader from '../components/foundations/SectionHeader.vue';
import ScrollArea from '../components/foundations/ScrollArea.vue';
import PixelIcon from '../components/foundations/PixelIcon.vue';
import MonoValue from '../components/foundations/MonoValue.vue';
import Kbd from '../components/foundations/Kbd.vue';

describe('CobhamUiProvider, composables, and foundations', () => {
  it('binds scoped kit/theme/perf attributes and overrides perf per subtree', async () => {
    const ChildProbe = defineComponent({
      props: { perf: { type: String, default: 'inherit' } },
      setup(props) {
        const perfState = usePerf(() => props.perf as 'inherit' | 'full' | 'balanced' | 'lite');
        const theme = useTheme();
        const i18n = useCobhamI18n();
        return { perfState, theme, i18n };
      },
      template: `<div class="probe" :data-perf="perfState.resolvedPerf.value" :data-theme="theme.state.value.theme">{{ i18n.t('all') }}</div>`,
    });

    const wrapper = mount(CobhamUiProvider, {
      props: {
        scope: 'container',
        defaultKit: 'pixel',
        defaultTheme: 'cyber-light',
        defaultPerf: 'full',
        locale: 'vi',
        messages: { all: 'Mọi mục' },
      },
      slots: {
        default: () => [
          h(Surface, { perf: 'lite' }, { default: () => h(ChildProbe) }),
          h(ChildProbe, { perf: 'balanced' }),
        ],
      },
    });

    expect(wrapper.attributes('data-cb-kit')).toBe('pixel');
    expect(wrapper.attributes('data-cb-theme')).toBe('cyber-light');
    expect(wrapper.attributes('data-cb-perf')).toBe('full');

    const probes = wrapper.findAll('.probe');
    expect(probes[0]?.attributes('data-perf')).toBe('lite');
    expect(probes[0]?.text()).toBe('Mọi mục');
    expect(probes[1]?.attributes('data-perf')).toBe('balanced');
    wrapper.unmount();
  });

  it('calculates virtual slices safely across 0, 1, and 10000 items', () => {
    const empty = useVirtualSlice({
      totalCount: ref(0),
      itemHeight: 36,
      containerHeight: ref(300),
      scrollTop: ref(200),
    });
    expect(empty.visibleRange.value).toEqual({ start: 0, end: 0 });
    expect(empty.totalHeight.value).toBe(0);

    const single = useVirtualSlice({
      totalCount: ref(1),
      itemHeight: 36,
      containerHeight: ref(300),
      scrollTop: ref(0),
    });
    expect(single.visibleRange.value).toEqual({ start: 0, end: 1 });

    const huge = useVirtualSlice({
      totalCount: ref(10000),
      itemHeight: 36,
      containerHeight: ref(360),
      scrollTop: ref(3600),
      overscan: 3,
    });
    expect(huge.visibleRange.value.start).toBe(97);
    expect(huge.visibleRange.value.end).toBe(113);
    expect(huge.offsetTop.value).toBe(97 * 36);
  });

  it('manages dialog layer stack cleanly', () => {
    const d1 = useDialogLayer();
    const d2 = useDialogLayer();
    d1.openLayer();
    d2.openLayer();
    expect(d2.isTopMost.value).toBe(true);
    expect(d1.isTopMost.value).toBe(false);
    d2.closeLayer();
    expect(d1.isTopMost.value).toBe(true);
    d1.closeLayer();
  });

  it('renders foundation components cleanly with perf="lite" isolation', () => {
    const wrapper = mount(CobhamUiProvider, {
      props: { scope: 'container', defaultTheme: 'cyber-dark', defaultPerf: 'full' },
      slots: {
        default: () => [
          h(Panel, { title: 'HUD', perf: 'lite' }, {
            default: () => [
              h(SectionHeader, { title: 'Nhóm' }, { actions: () => h(Kbd, null, { default: () => 'Alt+S' }) }),
              h(Divider),
              h(ScrollArea, { maxHeight: '120px' }, { default: () => h(MonoValue, { value: '144 FPS' }) }),
              h(PixelIcon, { name: 'bolt', size: 18 }),
            ],
          }),
        ],
      },
    });

    const panel = wrapper.find('.cb-panel');
    expect(panel.exists()).toBe(true);
    expect(panel.classes()).toContain('cb-perf-lite');
    expect(wrapper.find('svg[shape-rendering="crispEdges"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Alt+S');
    expect(wrapper.text()).toContain('144 FPS');
    wrapper.unmount();
  });
});
