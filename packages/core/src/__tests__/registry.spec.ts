import { describe, expect, it } from 'vitest';
import {
  getRegisteredKits,
  getThemePresets,
  registerKit,
  registerThemePreset,
  resolveThemeState,
} from '../index';

describe('Multi-kit and theme preset registry', () => {
  it('registers default pixel kit with 4 presets and allows scaling with new kits and presets', () => {
    const kits = getRegisteredKits();
    expect(kits.some((k) => k.id === 'pixel')).toBe(true);
    expect(getThemePresets('pixel').map((p) => p.id)).toEqual([
      'cyber-dark',
      'cyber-light',
      'gba-cream',
      'retro-studio',
    ]);

    registerKit({
      id: 'swiss-test',
      label: { vi: 'Swiss Tối giản', en: 'Swiss Minimal' },
      defaultTheme: 'swiss-light',
    });
    registerThemePreset('swiss-test', {
      id: 'swiss-light',
      kitId: 'swiss-test',
      label: { vi: 'Swiss Sáng', en: 'Swiss Light' },
      colorScheme: 'light',
      swatchColors: ['#ffffff', '#0f172a', '#2563eb'],
    });

    expect(getThemePresets('swiss-test').map((p) => p.id)).toContain('swiss-light');
  });

  it('constrains resolved state to allowedKits and allowedThemes', () => {
    const state = resolveThemeState(
      { kit: 'swiss-test', theme: 'gba-cream', perf: 'full' },
      {
        allowedKits: ['pixel'],
        allowedThemes: ['cyber-dark', 'cyber-light'],
        defaultKit: 'pixel',
        defaultTheme: 'cyber-dark',
        defaultPerf: 'balanced',
      },
    );

    expect(state).toEqual({
      kit: 'pixel',
      theme: 'cyber-dark',
      perf: 'full',
    });
  });
});
