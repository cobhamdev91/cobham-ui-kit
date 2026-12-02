import { PIXEL_THEME_PRESETS } from '../tokens/pixelPresets';
import type { KitId, KitMeta, ThemePresetId, ThemePresetMeta } from '../tokens/types';

const kitRegistry = new Map<KitId, KitMeta>();
const presetRegistry = new Map<KitId, Map<ThemePresetId, ThemePresetMeta>>();

/**
 * Register or update a design kit inside the runtime registry.
 *
 * @param meta Kit metadata.
 */
export function registerKit(meta: KitMeta): void {
  kitRegistry.set(meta.id, meta);
  if (!presetRegistry.has(meta.id)) {
    presetRegistry.set(meta.id, new Map());
  }
}

/**
 * Register or update a theme preset belonging to a design kit.
 *
 * @param kitId Owning kit identifier.
 * @param preset Theme preset metadata.
 */
export function registerThemePreset(kitId: KitId, preset: ThemePresetMeta): void {
  if (!kitRegistry.has(kitId)) {
    registerKit({
      id: kitId,
      label: { vi: kitId, en: kitId },
      defaultTheme: preset.id,
    });
  }
  const map = presetRegistry.get(kitId) ?? new Map<ThemePresetId, ThemePresetMeta>();
  map.set(preset.id, { ...preset, kitId });
  presetRegistry.set(kitId, map);
}

/**
 * List all registered design kits in registration order.
 *
 * @returns Array of kit metadata objects.
 */
export function getRegisteredKits(): KitMeta[] {
  return Array.from(kitRegistry.values());
}

/**
 * List all registered theme presets for a given design kit.
 *
 * @param kitId Kit identifier.
 * @returns Array of theme presets belonging to `kitId`.
 */
export function getThemePresets(kitId: KitId): ThemePresetMeta[] {
  const map = presetRegistry.get(kitId);
  return map ? Array.from(map.values()) : [];
}

/**
 * Look up a specific theme preset by kit and preset IDs.
 *
 * @param kitId Kit identifier.
 * @param presetId Theme preset identifier.
 * @returns Preset metadata or `undefined` when not registered.
 */
export function findThemePreset(
  kitId: KitId,
  presetId: ThemePresetId,
): ThemePresetMeta | undefined {
  return presetRegistry.get(kitId)?.get(presetId);
}

// Seed built-in Pixel Art kit and its 4 Phase 1 presets.
registerKit({
  id: 'pixel',
  label: { vi: 'Pixel Art (16-Bit)', en: 'Pixel Art (16-Bit)' },
  defaultTheme: 'cyber-dark',
});

for (const preset of Object.values(PIXEL_THEME_PRESETS)) {
  registerThemePreset('pixel', preset);
}
