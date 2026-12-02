import { describe, expect, it } from 'vitest';
import { PIXEL_THEME_PRESETS, calculateContrastRatio } from '../index';

describe('WCAG AA contrast invariants across Pixel presets', () => {
  it('verifies >= 4.5:1 normal text contrast for all surfaces and semantic roles', () => {
    expect(Object.keys(PIXEL_THEME_PRESETS)).toEqual([
      'cyber-dark',
      'cyber-light',
      'gba-cream',
      'retro-studio',
    ]);

    for (const [id, preset] of Object.entries(PIXEL_THEME_PRESETS)) {
      const surfaces = [
        preset.tokens.bgStage,
        preset.tokens.bgDeep,
        preset.tokens.bgPanel,
        preset.tokens.bgHeader,
        preset.tokens.bgCard,
      ];

      for (const surface of surfaces) {
        expect(
          calculateContrastRatio(preset.tokens.text, surface),
          `${id} text on ${surface}`,
        ).toBeGreaterThanOrEqual(4.5);

        expect(
          calculateContrastRatio(preset.tokens.muted, surface),
          `${id} muted on ${surface}`,
        ).toBeGreaterThanOrEqual(4.5);
      }

      for (const role of ['primary', 'info', 'warn', 'danger', 'neutral'] as const) {
        const pair = preset.tokens.roles[role];
        expect(
          calculateContrastRatio(pair.solidFg, pair.solid),
          `${id}.${role} solid contrast`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          calculateContrastRatio(pair.fg, pair.bg),
          `${id}.${role} soft contrast`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          calculateContrastRatio(pair.fg, preset.tokens.bgPanel),
          `${id}.${role} text on panel contrast`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
