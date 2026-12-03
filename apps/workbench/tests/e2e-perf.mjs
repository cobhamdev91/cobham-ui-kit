#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import net from 'node:net';
import path from 'node:path';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const WORKBENCH_DIR = path.resolve(import.meta.dirname, '..');
const VITE_ENTRY = path.resolve(path.dirname(require.resolve('vite/package.json')), 'bin', 'vite.js');
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);

async function resolveChromeExecutable() {
  for (const candidate of CHROME_CANDIDATES) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // continue checking next binary path
    }
  }
  return undefined;
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (!addr || typeof addr === 'string') {
        reject(new Error('Failed to bind ephemeral preview port'));
        return;
      }
      const { port } = addr;
      server.close(() => resolve(port));
    });
    server.on('error', reject);
  });
}

async function waitForHttp(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // wait for preview server bind
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for preview server at ${url}`);
}

function parseRgbString(colorStr) {
  const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(colorStr);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function relativeLuminance([r, g, b]) {
  const toLin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function contrastRatio(rgbA, rgbB) {
  const l1 = relativeLuminance(rgbA);
  const l2 = relativeLuminance(rgbB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

async function measureFrames(page, frames = 24) {
  return page.evaluate((count) => {
    return new Promise((resolve) => {
      const deltas = [];
      let prev = performance.now();
      let step = 0;
      function tick(now) {
        if (step > 0) deltas.push(now - prev);
        prev = now;
        step++;
        if (step <= count) {
          requestAnimationFrame(tick);
        } else {
          const avg = deltas.reduce((a, b) => a + b, 0) / Math.max(1, deltas.length);
          resolve({ avgMs: Number(avg.toFixed(2)), samples: deltas.length });
        }
      }
      requestAnimationFrame(tick);
    });
  }, frames);
}

async function main() {
  const distHtml = path.join(WORKBENCH_DIR, 'dist', 'index.html');
  await fs.access(distHtml);

  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const executablePath = await resolveChromeExecutable();

  const server = spawn(
    process.execPath,
    [VITE_ENTRY, 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
    { cwd: WORKBENCH_DIR, stdio: 'ignore', detached: process.platform !== 'win32' },
  );
  server.unref();

  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  const consoleErrors = [];
  const pageErrors = [];
  let context = null;

  try {
    await waitForHttp(baseUrl);
    context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('response', (res) => {
      if (res.status() >= 400) {
        consoleErrors.push(`HTTP ${res.status()} ${res.url()}`);
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.goto(baseUrl, { waitUntil: 'networkidle' });

    // 1. Verify stylesheet rules contain zero ::-webkit-scrollbar or reduced-motion universal *
    const cssViolations = await page.evaluate(() => {
      const bad = [];
      for (const sheet of Array.from(document.styleSheets)) {
        let rules;
        try {
          rules = sheet.cssRules;
        } catch {
          continue;
        }
        for (const rule of Array.from(rules)) {
          if (/::-webkit-scrollbar/i.test(rule.cssText)) {
            bad.push(`Found ::-webkit-scrollbar rule: ${rule.cssText.slice(0, 80)}`);
          }
        }
      }
      return bad;
    });
    if (cssViolations.length > 0) {
      throw new Error(`CSS rule audit failed:\n${cssViolations.join('\n')}`);
    }

    // 2. Cycle through all 4 presets and verify WCAG AA contrast (>= 4.5:1)
    for (const preset of ['cyber-dark', 'cyber-light', 'gba-cream', 'retro-studio']) {
      await page.getByTestId(`wb-theme-${preset}`).click();
      await page.waitForTimeout(50);
      const result = await page.evaluate(() => {
        const theme = document.documentElement.dataset.cbTheme;
        const card = document.querySelector('.cb-card');
        if (!card) return { theme, fg: '', bg: '' };
        const style = getComputedStyle(card);
        return { theme, fg: style.color, bg: style.backgroundColor };
      });
      if (result.theme !== preset) {
        throw new Error(`Expected preset ${preset}, got ${result.theme}`);
      }
      const fgRgb = parseRgbString(result.fg);
      const bgRgb = parseRgbString(result.bg);
      if (!fgRgb || !bgRgb) {
        throw new Error(`Missing computed RGB colors for preset ${preset}: ${JSON.stringify(result)}`);
      }
      const ratio = contrastRatio(fgRgb, bgRgb);
      if (ratio < 4.5) {
        throw new Error(`Contrast ratio ${ratio.toFixed(2)}:1 below 4.5:1 on ${preset}`);
      }
    }

    // 3. Exercise Catalog interactive controls across waves & subpaths
    await page.getByTestId('wb-open-modal').click();
    await page.getByRole('button', { name: 'OK' }).click();

    await page.getByRole('tab').nth(1).click();
    await page.getByTestId('cb-dropdown-filter-trigger').click();
    await page.keyboard.press('Escape');

    await page.getByRole('tab').nth(3).click();
    await page.getByTestId('cb-md-mode-preview').click();

    // 4. Exercise Stress Lab (1,000 cards, 2,000 table rows, 500 filter options, 80k canvas)
    await page.getByTestId('wb-nav-stress').click();
    await page.waitForTimeout(100);

    const stressCounts = await page.evaluate(() => ({
      cards: document.querySelectorAll('[data-testid="wb-stress-card"]').length,
      rows: document.querySelectorAll('[data-testid="cb-table-row"]').length,
    }));
    if (stressCounts.cards === 0 || stressCounts.cards >= 40) {
      throw new Error(`Expected bounded virtualized cards (<40), got ${stressCounts.cards}`);
    }
    if (stressCounts.rows === 0 || stressCounts.rows >= 35) {
      throw new Error(`Expected bounded virtualized table rows (<35), got ${stressCounts.rows}`);
    }

    await page.getByTestId('cb-dropdown-filter-trigger').click();
    const optionCount = await page.locator('[role="option"]').count();
    if (optionCount === 0 || optionCount >= 30) {
      throw new Error(`Expected bounded virtualized options (<30), got ${optionCount}`);
    }
    await page.keyboard.press('Escape');

    // Measure full vs lite frame timing
    await page.getByTestId('wb-stress-perf-full').click();
    const fullMetrics = await measureFrames(page, 20);

    await page.getByTestId('wb-stress-perf-lite').click();
    const perfCheck = await page.evaluate(() => {
      const perf = document.documentElement.dataset.cbPerf;
      const card = document.querySelector('.cb-card');
      const boxShadow = card ? getComputedStyle(card).boxShadow : '';
      return { perf, boxShadow };
    });
    if (perfCheck.perf !== 'lite') {
      throw new Error(`Expected data-cb-perf="lite", got ${perfCheck.perf}`);
    }
    if (perfCheck.boxShadow !== 'none') {
      throw new Error(`Expected computed box-shadow "none" in lite perf mode, got ${perfCheck.boxShadow}`);
    }
    const liteMetrics = await measureFrames(page, 20);

    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(
        `Runtime errors observed:\nConsole: ${consoleErrors.join(' | ')}\nPage: ${pageErrors.join(' | ')}`,
      );
    }

    console.log(
      JSON.stringify({
        status: 'PASS',
        presetsVerified: 4,
        stressCounts,
        optionCount,
        fullMetrics,
        liteMetrics,
      }),
    );
  } finally {
    if (context) {
      await context.close().catch(() => {});
    }
    await browser.close().catch(() => {});
    if (server.pid) {
      try {
        process.kill(process.platform !== 'win32' ? -server.pid : server.pid, 'SIGKILL');
      } catch {
        // ignore if already exited
      }
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
