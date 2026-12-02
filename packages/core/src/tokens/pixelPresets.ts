import type { ThemePresetMeta, ThemeTokenSet } from './types';

/**
 * Parse a 6-digit hex color string into normalized `[r, g, b]` byte channels.
 *
 * @param hex Hex string like `#080d17` or `080d17`.
 * @returns RGB triplet `[r, g, b]`.
 */
function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Invalid 6-digit hex color: ${hex}`);
  }
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

/**
 * Compute relative luminance of an sRGB channel per WCAG 2.1.
 *
 * @param channel 0-255 sRGB channel value.
 * @returns Linearized luminance component.
 */
function channelLuminance(channel: number): number {
  const srgb = channel / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

/**
 * Compute relative WCAG 2.1 luminance for a 6-digit hex color.
 *
 * @param hex Hex color code.
 * @returns Relative luminance in `[0, 1]`.
 */
export function getRelativeLuminance(hex: string): number {
  const [r, g, b] = parseHexRgb(hex);
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

/**
 * Compute WCAG 2.1 contrast ratio between two 6-digit hex colors.
 *
 * @param foreground Foreground hex color.
 * @param background Background hex color.
 * @returns Contrast ratio in `[1, 21]`.
 */
export function calculateContrastRatio(foreground: string, background: string): number {
  const l1 = getRelativeLuminance(foreground);
  const l2 = getRelativeLuminance(background);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

const CYBER_DARK_TOKENS: ThemeTokenSet = {
  bgStage: '#060b14',
  bgDeep: '#080d17',
  bgPanel: '#0e1626',
  bgHeader: '#132038',
  bgCard: '#111c30',
  bgHover: '#172742',
  bgActive: '#1a2d4d',
  borderSteel: '#33507a',
  borderHi: '#5b82b8',
  borderLo: '#04070e',
  radius: '0px',
  text: '#e6f0ff',
  textBright: '#f8fafc',
  muted: '#8fa8cc',
  dim: '#6c87ad',
  scrollThumb: '#33507a',
  scrollTrack: '#080d17',
  gridLineColor: 'rgba(56, 189, 248, 0.045)',
  chartPalette: ['#34f59a', '#38bdf8', '#fbbf24', '#fda4af', '#a78bfa', '#2dd4bf'],
  roles: {
    primary: { solid: '#047857', solidFg: '#ffffff', bg: '#0d3a2c', fg: '#34f59a', border: '#22c55e' },
    info: { solid: '#0369a1', solidFg: '#ffffff', bg: '#0b2d3f', fg: '#38bdf8', border: '#0284c7' },
    warn: { solid: '#f59e0b', solidFg: '#080d17', bg: '#2b1d07', fg: '#fbbf24', border: '#d97706' },
    danger: { solid: '#be123c', solidFg: '#ffffff', bg: '#2b1521', fg: '#fda4af', border: '#e11d48' },
    neutral: { solid: '#33507a', solidFg: '#f8fafc', bg: '#132038', fg: '#cbd5e1', border: '#33507a' },
  },
};

const CYBER_LIGHT_TOKENS: ThemeTokenSet = {
  bgStage: '#ebf1fa',
  bgDeep: '#e2ebf6',
  bgPanel: '#ffffff',
  bgHeader: '#dfe8f5',
  bgCard: '#f8fbff',
  bgHover: '#e5eefb',
  bgActive: '#d6e5f8',
  borderSteel: '#33507a',
  borderHi: '#ffffff',
  borderLo: '#203452',
  radius: '0px',
  text: '#0f1c33',
  textBright: '#060b14',
  muted: '#3b5274',
  dim: '#4e678c',
  scrollThumb: '#5b82b8',
  scrollTrack: '#dfe8f5',
  gridLineColor: 'rgba(3, 105, 161, 0.06)',
  chartPalette: ['#047857', '#0369a1', '#b45309', '#be123c', '#6d28d9', '#0f766e'],
  roles: {
    primary: { solid: '#047857', solidFg: '#ffffff', bg: '#d1fae5', fg: '#065f46', border: '#059669' },
    info: { solid: '#0369a1', solidFg: '#ffffff', bg: '#e0f2fe', fg: '#0369a1', border: '#0284c7' },
    warn: { solid: '#f59e0b', solidFg: '#0f1c33', bg: '#fef3c7', fg: '#92400e', border: '#d97706' },
    danger: { solid: '#be123c', solidFg: '#ffffff', bg: '#ffe4e6', fg: '#9f1239', border: '#e11d48' },
    neutral: { solid: '#33507a', solidFg: '#ffffff', bg: '#e2ebf6', fg: '#1e293b', border: '#5b789f' },
  },
};

const GBA_CREAM_TOKENS: ThemeTokenSet = {
  bgStage: '#f6f1dc',
  bgDeep: '#e7dec0',
  bgPanel: '#fffdf5',
  bgHeader: '#e7dec0',
  bgCard: '#fffdf5',
  bgHover: '#efe8ce',
  bgActive: '#e1d7b5',
  borderSteel: '#1e293b',
  borderHi: '#ffffff',
  borderLo: '#1e293b',
  radius: '0px',
  text: '#1e293b',
  textBright: '#0f172a',
  muted: '#475569',
  dim: '#58677d',
  scrollThumb: '#475569',
  scrollTrack: '#e7dec0',
  gridLineColor: 'rgba(30, 41, 59, 0.05)',
  chartPalette: ['#15803d', '#1d4ed8', '#b45309', '#b91c1c', '#7c3aed', '#0f766e'],
  roles: {
    primary: { solid: '#15803d', solidFg: '#ffffff', bg: '#dcfce7', fg: '#14532d', border: '#15803d' },
    info: { solid: '#2563eb', solidFg: '#ffffff', bg: '#dbeafe', fg: '#1e3a8a', border: '#1d4ed8' },
    warn: { solid: '#f59e0b', solidFg: '#1e293b', bg: '#fef3c7', fg: '#78350f', border: '#b45309' },
    danger: { solid: '#dc2626', solidFg: '#ffffff', bg: '#fee2e2', fg: '#991b1b', border: '#dc2626' },
    neutral: { solid: '#334155', solidFg: '#ffffff', bg: '#e7dec0', fg: '#1e293b', border: '#475569' },
  },
};

const RETRO_STUDIO_TOKENS: ThemeTokenSet = {
  bgStage: '#dfe4ea',
  bgDeep: '#cfd7e3',
  bgPanel: '#f3f5f8',
  bgHeader: '#cfd7e3',
  bgCard: '#f8fafc',
  bgHover: '#e2e8f0',
  bgActive: '#d5dde8',
  borderSteel: '#2d3748',
  borderHi: '#ffffff',
  borderLo: '#1f2937',
  radius: '0px',
  text: '#111827',
  textBright: '#030712',
  muted: '#374151',
  dim: '#4b5563',
  scrollThumb: '#4b5563',
  scrollTrack: '#cfd7e3',
  gridLineColor: 'rgba(15, 23, 42, 0.045)',
  chartPalette: ['#0f766e', '#4338ca', '#c2410c', '#b91c1c', '#6d28d9', '#0369a1'],
  roles: {
    primary: { solid: '#0f766e', solidFg: '#ffffff', bg: '#ccfbf1', fg: '#115e59', border: '#0f766e' },
    info: { solid: '#4338ca', solidFg: '#ffffff', bg: '#e0e7ff', fg: '#3730a3', border: '#4338ca' },
    warn: { solid: '#f59e0b', solidFg: '#111827', bg: '#ffedd5', fg: '#9a3412', border: '#c2410c' },
    danger: { solid: '#b91c1c', solidFg: '#ffffff', bg: '#fee2e2', fg: '#991b1b', border: '#b91c1c' },
    neutral: { solid: '#374151', solidFg: '#ffffff', bg: '#e5e9f0', fg: '#1f2937', border: '#4b5563' },
  },
};

/**
 * Authoritative Pixel Kit presets shipped in Phase 1.
 */
export const PIXEL_THEME_PRESETS: Record<
  'cyber-dark' | 'cyber-light' | 'gba-cream' | 'retro-studio',
  ThemePresetMeta & { tokens: ThemeTokenSet }
> = {
  'cyber-dark': {
    id: 'cyber-dark',
    kitId: 'pixel',
    label: { vi: 'Cyber Tối (16-Bit)', en: 'Cyber Dark (16-Bit)' },
    colorScheme: 'dark',
    swatchColors: ['#080d17', '#33507a', '#34f59a'],
    tokens: CYBER_DARK_TOKENS,
  },
  'cyber-light': {
    id: 'cyber-light',
    kitId: 'pixel',
    label: { vi: 'Cyber Sáng (Daylight)', en: 'Cyber Daylight' },
    colorScheme: 'light',
    swatchColors: ['#ebf1fa', '#33507a', '#047857'],
    tokens: CYBER_LIGHT_TOKENS,
  },
  'gba-cream': {
    id: 'gba-cream',
    kitId: 'pixel',
    label: { vi: 'GBA Giấy Kem', en: 'GBA Warm Parchment' },
    colorScheme: 'light',
    swatchColors: ['#f6f1dc', '#1e293b', '#15803d'],
    tokens: GBA_CREAM_TOKENS,
  },
  'retro-studio': {
    id: 'retro-studio',
    kitId: 'pixel',
    label: { vi: 'Máy Trạm Xám Bạc', en: 'Retro Studio Gray' },
    colorScheme: 'light',
    swatchColors: ['#dfe4ea', '#2d3748', '#0f766e'],
    tokens: RETRO_STUDIO_TOKENS,
  },
};
