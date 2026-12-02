import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import DropdownFilter, { type DropdownFilterOption } from '@/components/forms/DropdownFilter.vue';
import ListSortDropdown, { type SortOption } from '@/components/forms/ListSortDropdown.vue';
import Select from '@/components/forms/Select.vue';
import Combobox from '@/components/forms/Combobox.vue';
import TagInput from '@/components/forms/TagInput.vue';
import HotkeyInput from '@/components/forms/HotkeyInput.vue';
import DropZone from '@/components/forms/DropZone.vue';
import FilePicker from '@/components/forms/FilePicker.vue';
import EditableText from '@/components/forms/EditableText.vue';
import SplitButton from '@/components/actions/SplitButton.vue';
import DropdownMenu from '@/components/actions/DropdownMenu.vue';

function makeOptions(count: number): DropdownFilterOption<string>[] {
  return Array.from({ length: count }, (_, idx) => ({
    value: `opt-${idx}`,
    label: `Option ${idx}`,
    count: idx + 1,
    description: idx % 2 === 0 ? `Group alpha ${idx}` : `Group beta ${idx}`,
  }));
}

describe('Wave 2A: DropdownFilter & ListSortDropdown', () => {
  it('supports single & multiple selection, All/Clear actions, and trigger badge', async () => {
    const wrapper = mount(DropdownFilter, {
      props: {
        label: 'Status',
        multiple: true,
        modelValue: ['open'],
        badgeVariant: 'info',
        options: [
          { value: 'open', label: 'Open', count: 4 },
          { value: 'closed', label: 'Closed', count: 9 },
          { value: 'archived', label: 'Archived', disabled: true },
        ],
      },
    });

    const trigger = wrapper.find('[data-testid="cb-dropdown-filter-trigger"]');
    expect(trigger.text()).toContain('Status');
    expect(trigger.text()).toContain('1');

    await trigger.trigger('click');
    const items = wrapper.findAll('[role="option"]');
    expect(items).toHaveLength(3);

    await items[1]!.trigger('click');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['open', 'closed']]);

    await wrapper.setProps({ modelValue: ['open', 'closed'] });
    await wrapper.find('[data-testid="cb-filter-all"]').trigger('click');
    expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual([['open', 'closed']]);

    await wrapper.find('[data-testid="cb-filter-clear"]').trigger('click');
    expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual([[]]);

    // Single select mode (menu is already open; re-render and pick first option)
    await wrapper.setProps({ multiple: false, modelValue: null });
    await wrapper.findAll('[role="option"]')[0]!.trigger('click');
    expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['open']);
  });

  it('reveals search above searchThreshold, resets scrollTop on query, virtualizes 500+ options, and handles keyboard', async () => {
    const options = makeOptions(500);
    const wrapper = mount(DropdownFilter, {
      props: {
        label: 'Large Filter',
        options,
        searchThreshold: 6,
        virtualizeThreshold: 40,
        maxVisibleRows: 8,
        multiple: true,
        modelValue: [],
      },
    });

    await wrapper.find('[data-testid="cb-dropdown-filter-trigger"]').trigger('click');

    const searchInput = wrapper.find('[data-testid="cb-filter-search"]');
    expect(searchInput.exists()).toBe(true);

    // 500 options must stay strictly bounded in the DOM
    const renderedOptions = wrapper.findAll('[role="option"]');
    expect(renderedOptions.length).toBeLessThan(30);

    // Simulate scrolled viewport before typing a query
    const viewport = wrapper.find('[data-testid="cb-filter-viewport"]');
    Object.defineProperty(viewport.element, 'scrollTop', { value: 640, writable: true });
    await viewport.trigger('scroll');
    await searchInput.setValue('Option 42');
    await nextTick();
    expect((viewport.element as HTMLElement).scrollTop).toBe(0);

    // Keyboard ArrowDown -> Enter selects first filtered item
    await searchInput.trigger('keydown', { key: 'ArrowDown' });
    await searchInput.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual([['opt-42']]);

    // Escape closes menu
    await searchInput.trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('[data-testid="cb-filter-viewport"]').exists()).toBe(false);
  });

  it('updates ListSortDropdown field and toggles sort direction', async () => {
    const sortOptions: SortOption[] = [
      { key: 'updatedAt', label: 'Updated', defaultDirection: 'desc' },
      { key: 'name', label: 'Name', defaultDirection: 'asc' },
    ];
    const wrapper = mount(ListSortDropdown, {
      props: {
        options: sortOptions,
        modelValue: { key: 'updatedAt', direction: 'desc' },
      },
    });

    await wrapper.find('[data-testid="cb-sort-dir-toggle"]').trigger('click');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([
      { key: 'updatedAt', direction: 'asc' },
    ]);

    await wrapper.find('[data-testid="cb-sort-trigger"]').trigger('click');
    await wrapper.findAll('[role="option"]')[1]!.trigger('click');
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([
      { key: 'name', direction: 'asc' },
    ]);
  });
});

describe('Wave 2A: Select, Combobox, SplitButton, DropdownMenu', () => {
  it('supports Select and Combobox selection & filtering', async () => {
    const sel = mount(Select, {
      props: {
        modelValue: 'a',
        options: [
          { value: 'a', label: 'Alpha' },
          { value: 'b', label: 'Beta' },
        ],
      },
    });
    await sel.find('[data-testid="cb-select-trigger"]').trigger('click');
    await sel.findAll('[role="option"]')[1]!.trigger('click');
    expect(sel.emitted('update:modelValue')?.[0]).toEqual(['b']);

    const combo = mount(Combobox, {
      props: {
        modelValue: '',
        creatable: true,
        options: [
          { value: 'ts', label: 'TypeScript' },
          { value: 'vue', label: 'Vue' },
        ],
      },
    });
    await combo.find('input').setValue('rust');
    await combo.find('input').trigger('keydown', { key: 'Enter' });
    expect(combo.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['rust']);

    // Virtualized Combobox keeps rendered options bounded when passed 500 items
    const largeCombo = mount(Combobox, {
      props: {
        modelValue: '',
        virtualizeThreshold: 40,
        options: Array.from({ length: 500 }, (_, i) => ({ value: `v-${i}`, label: `Item ${i}` })),
      },
    });
    await largeCombo.find('input').trigger('focus');
    expect(largeCombo.findAll('[role="option"]').length).toBeLessThan(30);
  });

  it('triggers SplitButton primary & dropdown menu items and DropdownMenu shortcuts', async () => {
    const onPrimary = vi.fn();
    const split = mount(SplitButton, {
      props: {
        label: 'Deploy',
        items: [
          { id: 'staging', label: 'Deploy Staging', shortcut: 'Ctrl+1' },
          { id: 'prod', label: 'Deploy Prod', danger: true },
        ],
      },
      attrs: {
        onPrimaryClick: onPrimary,
      },
    });
    await split.find('[data-testid="cb-split-primary"]').trigger('click');
    expect(onPrimary).toHaveBeenCalledTimes(1);
    await split.find('[data-testid="cb-split-toggle"]').trigger('click');
    await split.findAll('[role="menuitem"]')[0]!.trigger('click');
    expect(split.emitted('select')?.[0]?.[0]).toBe('staging');

    const menu = mount(DropdownMenu, {
      props: {
        label: 'Actions',
        items: [
          { id: 'rename', label: 'Rename', icon: 'gear', shortcut: 'F2' },
          { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
        ],
      },
    });
    await menu.find('[data-testid="cb-dropdown-menu-trigger"]').trigger('click');
    await menu.findAll('[role="menuitem"]')[1]!.trigger('click');
    expect(menu.emitted('select')?.[0]?.[0]).toBe('delete');
  });
});

describe('Wave 2A: TagInput, HotkeyInput, DropZone, FilePicker, EditableText', () => {
  it('adds/removes tags and toggles keyword/regex mode in TagInput', async () => {
    const wrapper = mount(TagInput, {
      props: {
        modelValue: ['alpha'],
        mode: 'keyword',
        allowModeToggle: true,
      },
    });
    const input = wrapper.find('input');
    await input.setValue('beta');
    await input.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['alpha', 'beta']]);

    await wrapper.find('[data-testid="cb-tag-mode-toggle"]').trigger('click');
    expect(wrapper.emitted('update:mode')?.[0]).toEqual(['regex']);

    await wrapper.find('[data-testid="cb-tag-remove-0"]').trigger('click');
    expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual([[]]);
  });

  it('records combos and flags conflicts in HotkeyInput', async () => {
    const wrapper = mount(HotkeyInput, {
      props: {
        modelValue: '',
        conflicts: ['Ctrl+K'],
      },
    });
    const capture = wrapper.find('[data-testid="cb-hotkey-capture"]');
    await capture.trigger('keydown', { key: 'k', ctrlKey: true });
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['Ctrl+K']);

    await wrapper.setProps({ modelValue: 'Ctrl+K' });
    expect(wrapper.find('[data-testid="cb-hotkey-conflict"]').exists()).toBe(true);

    await wrapper.find('[data-testid="cb-hotkey-clear"]').trigger('click');
    expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['']);
  });

  it('handles DropZone dragover/drop, FilePicker file list, and EditableText save/cancel', async () => {
    const file = new File(['hello'], 'notes.md', { type: 'text/markdown' });
    const dropzone = mount(DropZone, {
      props: {
        accept: '.md',
      },
    });
    const area = dropzone.find('[data-testid="cb-dropzone"]');
    await area.trigger('dragover');
    expect(area.attributes('data-dragging')).toBe('true');
    await area.trigger('drop', {
      dataTransfer: { files: [file] },
    });
    expect(dropzone.emitted('files')?.[0]?.[0]).toHaveLength(1);

    const picker = mount(FilePicker, {
      props: {
        modelValue: [file],
      },
    });
    expect(picker.text()).toContain('notes.md');
    await picker.find('[data-testid="cb-file-remove-0"]').trigger('click');
    expect(picker.emitted('update:modelValue')?.[0]).toEqual([[]]);

    const editable = mount(EditableText, {
      props: {
        modelValue: 'Initial title',
      },
    });
    await editable.find('[data-testid="cb-editable-display"]').trigger('dblclick');
    const editInput = editable.find('[data-testid="cb-editable-input"]');
    await editInput.setValue('Updated title');
    await editInput.trigger('keydown', { key: 'Enter' });
    expect(editable.emitted('update:modelValue')?.[0]).toEqual(['Updated title']);
    expect(editable.emitted('save')?.[0]).toEqual(['Updated title']);

    await editable.find('[data-testid="cb-editable-display"]').trigger('dblclick');
    await editable.find('[data-testid="cb-editable-input"]').setValue('Abandoned');
    await editable.find('[data-testid="cb-editable-input"]').trigger('keydown', { key: 'Escape' });
    expect(editable.emitted('cancel')).toBeTruthy();
  });
});
