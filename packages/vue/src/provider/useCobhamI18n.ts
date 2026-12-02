import { computed, inject, ref } from 'vue';
import { resolveMessages, type CobhamMessages } from '@cobham/ui-core';
import { I18N_CTX_KEY, type CobhamI18nContext } from './context';

/**
 * Format a localized template string containing `{token}` placeholders.
 *
 * @param template Template message string.
 * @param params Placeholder values.
 * @returns Interpolated message string.
 */
export function formatI18nMessage(
  template: string,
  params?: Record<string, string | number>,
): string {
  if (!params) return template;
  let result = template;
  for (const [key, value] of Object.entries(params)) {
    result = result.replaceAll(`{${key}}`, String(value));
  }
  return result;
}

/**
 * Access the UI Kit i18n dictionary (`vi`/`en` + overrides) provided by `CobhamUiProvider`.
 * Falls back cleanly to Vietnamese defaults when rendered standalone in unit tests.
 *
 * @returns `CobhamI18nContext`.
 */
export function useCobhamI18n(): CobhamI18nContext {
  const ctx = inject(I18N_CTX_KEY, null);
  if (ctx) return ctx;

  const fallbackLocale = ref<'vi' | 'en'>('vi');
  const messages = computed<CobhamMessages>(() => resolveMessages(fallbackLocale.value));
  return {
    locale: fallbackLocale,
    messages,
    setLocale: (loc) => {
      fallbackLocale.value = loc === 'en' ? 'en' : 'vi';
    },
    t: (key, params) => formatI18nMessage(messages.value[key], params),
  };
}

