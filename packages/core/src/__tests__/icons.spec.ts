import { describe, expect, it } from 'vitest';
import {
  PIXEL_ICON_NAMES,
  PIXEL_ICON_SPRITES,
  renderPixelIconSvg,
} from '../index';

describe('Pixel SVG sprite library', () => {
  it('includes 24+ crisp pixel icons and renders valid crispEdges SVG markup', () => {
    expect(PIXEL_ICON_NAMES.length).toBeGreaterThanOrEqual(24);
    for (const name of PIXEL_ICON_NAMES) {
      expect(PIXEL_ICON_SPRITES[name]?.length).toBeGreaterThan(0);
      const svg = renderPixelIconSvg(name, { size: 20, label: name });
      expect(svg).toContain('shape-rendering="crispEdges"');
      expect(svg).toContain('width="20"');
      expect(svg).toContain('viewBox="0 0 16 16"');
    }
  });
});
