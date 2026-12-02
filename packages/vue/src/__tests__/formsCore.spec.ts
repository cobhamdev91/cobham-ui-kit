import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h, ref } from 'vue';
import CobhamUiProvider from '../provider/CobhamUiProvider.vue';
import FormField from '../components/forms/FormField.vue';
import Fieldset from '../components/forms/Fieldset.vue';
import Input from '../components/forms/Input.vue';
import SearchInput from '../components/forms/SearchInput.vue';
import PasswordInput from '../components/forms/PasswordInput.vue';
import NumberInput from '../components/forms/NumberInput.vue';
import Textarea from '../components/forms/Textarea.vue';
import Checkbox from '../components/forms/Checkbox.vue';
import RadioGroup from '../components/forms/RadioGroup.vue';
import RadioCard from '../components/forms/RadioCard.vue';
import Switch from '../components/forms/Switch.vue';
import Slider from '../components/forms/Slider.vue';

describe('Wave 1B Core Form Controls', () => {
  it('wires FormField ARIA error/hint and Fieldset cleanly', () => {
    const wrapper = mount(CobhamUiProvider, {
      props: { scope: 'container' },
      slots: {
        default: () =>
          h(Fieldset, { legend: 'Cấu hình chung' }, {
            default: () =>
              h(FormField, {
                label: 'Đường dẫn',
                hint: 'Chọn thư mục ngoài ổ C',
                error: 'Không được để trống',
                required: true,
              }, {
                default: ({ inputId, describedBy, invalid }: { inputId: string; describedBy?: string; invalid: boolean }) =>
                  h(Input, { id: inputId, modelValue: '', invalid, ariaDescribedby: describedBy }),
              }),
          }),
      },
    });

    const input = wrapper.find('input');
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-describedby')).toBeTruthy();
    expect(wrapper.text()).toContain('Không được để trống');
    wrapper.unmount();
  });

  it('supports SearchInput clear, PasswordInput visibility toggle, Textarea, and NumberInput min/max clamping', async () => {
    const query = ref('voice');
    const num = ref(5);
    const pwd = ref('secret123');
    const note = ref('abc');

    const wrapper = mount(CobhamUiProvider, {
      props: { scope: 'container', locale: 'vi' },
      slots: {
        default: () => [
          h(SearchInput, {
            modelValue: query.value,
            'onUpdate:modelValue': (v: string) => {
              query.value = v;
            },
          }),
          h(PasswordInput, {
            modelValue: pwd.value,
            'onUpdate:modelValue': (v: string) => {
              pwd.value = v;
            },
          }),
          h(NumberInput, {
            modelValue: num.value,
            min: 0,
            max: 10,
            step: 3,
            'onUpdate:modelValue': (v: number) => {
              num.value = v;
            },
          }),
          h(Textarea, {
            modelValue: note.value,
            'onUpdate:modelValue': (v: string) => {
              note.value = v;
            },
          }),
        ],
      },
    });

    expect(wrapper.find('input[type="search"]').attributes('placeholder')).toBe('Tìm kiếm...');
    await wrapper.find('.cb-search-clear').trigger('click');
    expect(query.value).toBe('');

    const pwdInput = wrapper.find('.cb-password-input');
    expect(pwdInput.attributes('type')).toBe('password');
    await wrapper.find('.cb-password-toggle').trigger('click');
    expect(pwdInput.attributes('type')).toBe('text');

    await wrapper.find('.cb-number-inc').trigger('click');
    expect(num.value).toBe(8);
    await wrapper.find('.cb-number-inc').trigger('click');
    expect(num.value).toBe(10); // Clamped at max=10
    wrapper.unmount();
  });

  it('supports Checkbox indeterminate, RadioGroup, RadioCard, Switch, and Slider', async () => {
    const checked = ref<boolean | 'indeterminate'>('indeterminate');
    const radioVal = ref('a');
    const switchOn = ref(false);
    const sliderVal = ref([40]);

    const wrapper = mount(CobhamUiProvider, {
      props: { scope: 'container' },
      slots: {
        default: () => [
          h(Checkbox, {
            modelValue: checked.value,
            label: 'Chọn tất cả',
            'onUpdate:modelValue': (v: boolean | 'indeterminate') => {
              checked.value = v;
            },
          }),
          h(RadioGroup, {
            modelValue: radioVal.value,
            options: [
              { value: 'a', label: 'A' },
              { value: 'b', label: 'B' },
            ],
            'onUpdate:modelValue': (v: string) => {
              radioVal.value = v;
            },
          }),
          h(RadioCard, {
            modelValue: radioVal.value,
            options: [
              { value: 'a', title: 'Mode A', description: 'Nhanh' },
              { value: 'b', title: 'Mode B', description: 'Chi tiết' },
            ],
            'onUpdate:modelValue': (v: string) => {
              radioVal.value = v;
            },
          }),
          h(Switch, {
            modelValue: switchOn.value,
            label: 'Tăng tốc GPU',
            'onUpdate:modelValue': (v: boolean) => {
              switchOn.value = v;
            },
          }),
          h(Slider, {
            modelValue: sliderVal.value,
            min: 0,
            max: 100,
            step: 5,
            showValue: true,
            'onUpdate:modelValue': (v: number[]) => {
              sliderVal.value = v;
            },
          }),
        ],
      },
    });

    expect(wrapper.find('.cb-checkbox').attributes('data-state')).toBe('indeterminate');
    await wrapper.find('.cb-switch-track').trigger('click');
    expect(switchOn.value).toBe(true);
    expect(wrapper.text()).toContain('40');
    wrapper.unmount();
  });
});

