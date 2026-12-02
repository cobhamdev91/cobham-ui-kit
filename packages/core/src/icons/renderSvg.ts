import { PIXEL_ICON_SPRITES, type PixelIconName } from './pixelSprites';

/**
 * Options for serializing a pixel sprite into crisp inline SVG markup.
 */
export interface RenderPixelSvgOptions {
  /** Pixel width and height of the rendered `<svg>` element. */
  size?: number;
  /** Accessible `aria-label` when the icon conveys standalone meaning. */
  label?: string;
  /** Extra CSS class appended to `<svg>`. */
  className?: string;
}

function escapeXmlAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/**
 * Render a named 16x16 pixel sprite to a self-contained `<svg shape-rendering="crispEdges">` string
 * for non-Vue embedders such as Go CDP injectors or static HTML.
 *
 * @param name Registered sprite identifier.
 * @param options Rendering size and accessibility options.
 * @returns SVG markup string.
 */
export function renderPixelIconSvg(
  name: PixelIconName,
  options: RenderPixelSvgOptions = {},
): string {
  const rects = PIXEL_ICON_SPRITES[name] ?? [];
  const size = options.size ?? 16;
  const aria = options.label
    ? `role="img" aria-label="${escapeXmlAttr(options.label)}"`
    : 'aria-hidden="true"';
  const cls = options.className ? ` class="${escapeXmlAttr(options.className)}"` : '';
  const body = rects
    .map((r) => {
      const fill = escapeXmlAttr(r.fill ?? 'currentColor');
      const opacity = r.opacity !== undefined ? ` opacity="${r.opacity}"` : '';
      return `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${fill}"${opacity}/>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="${size}" height="${size}" shape-rendering="crispEdges"${cls} ${aria}>${body}</svg>`;
}
