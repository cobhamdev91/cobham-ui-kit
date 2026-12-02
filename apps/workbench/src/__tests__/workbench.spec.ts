import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import App from '@/App.vue';

describe('Cobham UI Workbench showcase & stress harness', () => {
  it('switches themes, perf levels, locales, and pages cleanly', async () => {
    const wrapper = mount(App, { attachTo: document.body });
    await nextTick();

    await wrapper.find('[data-testid="wb-theme-cyber-light"]').trigger('click');
    expect(document.documentElement.dataset.cbTheme).toBe('cyber-light');

    await wrapper.find('[data-testid="wb-theme-gba-cream"]').trigger('click');
    expect(document.documentElement.dataset.cbTheme).toBe('gba-cream');

    await wrapper.find('[data-testid="wb-perf-lite"]').trigger('click');
    expect(document.documentElement.dataset.cbPerf).toBe('lite');

    await wrapper.find('[data-testid="wb-locale-toggle"]').trigger('click');
    await wrapper.find('[data-testid="wb-nav-matrix"]').trigger('click');
    expect(wrapper.findAll('svg').length).toBeGreaterThanOrEqual(32);

    wrapper.unmount();
  });

  it('keeps DOM nodes strictly bounded in PerfStressPage across 1,000 cards, 2,000 rows, and 500 filter options', async () => {
    const wrapper = mount(App, { attachTo: document.body });
    await wrapper.find('[data-testid="wb-nav-stress"]').trigger('click');
    await nextTick();

    const stressCards = wrapper.findAll('[data-testid="wb-stress-card"]');
    expect(stressCards.length).toBeGreaterThan(0);
    expect(stressCards.length).toBeLessThan(40);

    const tableRows = wrapper.findAll('[data-testid="cb-table-row"]');
    expect(tableRows.length).toBeGreaterThan(0);
    expect(tableRows.length).toBeLessThan(35);

    await wrapper.find('[data-testid="cb-dropdown-filter-trigger"]').trigger('click');
    expect(wrapper.findAll('[role="option"]').length).toBeLessThan(30);

    wrapper.unmount();
  });
});
