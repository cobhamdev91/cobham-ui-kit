import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

const pkgRoot = path.resolve(import.meta.dirname, '..', '..');
const distDir = path.join(pkgRoot, 'dist');

describe('@cobham/ui-core built CSS & standalone bundles audit', () => {
  it('emits clean GPU-safe CSS bundles without ::-webkit-scrollbar, reduced-motion wildcards, or external CDNs', async () => {
    const coreCss = await fs.readFile(path.join(distDir, 'core.css'), 'utf8');
    const pixelCss = await fs.readFile(path.join(distDir, 'kits', 'pixel.css'), 'utf8');
    const standaloneCss = await fs.readFile(path.join(distDir, 'bundles', 'pixel-standalone.css'), 'utf8');
    const fontsCss = await fs.readFile(path.join(distDir, 'fonts.css'), 'utf8');

    for (const css of [coreCss, pixelCss, standaloneCss]) {
      expect(css).not.toMatch(/::-webkit-scrollbar/i);
      expect(css).not.toMatch(/https?:\/\/fonts\.googleapis\.com/i);
      expect(css).not.toMatch(/@media[^{]*prefers-reduced-motion[^}]*\{\s*\*/i);
    }

    expect(coreCss).toContain('.cb-scope');
    expect(coreCss).toContain('.cb-perf-lite');
    expect(coreCss).toContain('contain: layout style paint');
    expect(coreCss).toContain('scrollbar-width: thin');

    expect(pixelCss).toContain(':where([data-cb-kit="pixel"][data-cb-theme="cyber-dark"])');
    expect(pixelCss).toContain(':where([data-cb-kit="pixel"][data-cb-theme="cyber-light"])');
    expect(pixelCss).toContain(':where([data-cb-kit="pixel"][data-cb-theme="gba-cream"])');
    expect(pixelCss).toContain(':where([data-cb-kit="pixel"][data-cb-theme="retro-studio"])');

    // Perf rules must trail kit overrides in standalone bundle so perf="lite" never loses cascade
    expect(standaloneCss.lastIndexOf('[data-cb-perf="lite"]')).toBeGreaterThan(
      standaloneCss.lastIndexOf('[data-cb-theme="retro-studio"]'),
    );

    // Core declaration emit must exclude test spec files
    let hasDistTests = true;
    try {
      await fs.access(path.join(distDir, '__tests__'));
    } catch {
      hasDistTests = false;
    }
    expect(hasDistTests).toBe(false);

    expect(standaloneCss).not.toContain('@font-face');
    expect(standaloneCss).toContain('.cb-btn');
    expect(standaloneCss).toContain('[data-cb-theme="cyber-light"]');

    expect(fontsCss).toContain('@font-face');
    expect(fontsCss).toContain('Be Vietnam Pro');
  });

  it('emits a self-contained browser IIFE runtime bundle exposing CobhamUITheme', async () => {
    const iifeCode = await fs.readFile(path.join(distDir, 'bundles', 'theme-runtime.iife.js'), 'utf8');
    const mockEl = {
      attrs: new Map<string, string>(),
      style: { colorScheme: '' },
      setAttribute(k: string, v: string) {
        this.attrs.set(k, v);
      },
      getAttribute(k: string) {
        return this.attrs.get(k) ?? null;
      },
    };
    const sandbox: Record<string, unknown> = {
      window: undefined,
      document: { documentElement: mockEl },
    };
    sandbox.window = sandbox;
    vm.runInNewContext(iifeCode, sandbox);

    const api = (sandbox as { CobhamUITheme?: Record<string, unknown> }).CobhamUITheme;
    expect(api).toBeDefined();
    expect(typeof api?.applyThemeState).toBe('function');
    expect(typeof api?.renderPixelIconSvg).toBe('function');

    const apply = api?.applyThemeState as (s: { theme: string; perf: string }) => { theme: string };
    apply({ theme: 'gba-cream', perf: 'lite' });
    expect(mockEl.getAttribute('data-cb-theme')).toBe('gba-cream');
    expect(mockEl.getAttribute('data-cb-perf')).toBe('lite');
    expect(mockEl.style.colorScheme).toBe('light');
  });
});
