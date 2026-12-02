#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { build } from 'vite';

const execFileAsync = promisify(execFile);
const pkgRoot = path.resolve(import.meta.dirname, '..');
const srcCssDir = path.join(pkgRoot, 'src', 'css');
const distDir = path.join(pkgRoot, 'dist');

async function inlineCssImports(entryFile) {
  const raw = await fs.readFile(entryFile, 'utf8');
  const lines = raw.split('\n');
  const out = [];
  for (const line of lines) {
    const match = line.match(/^\s*@import\s+["'](.+?)["']\s*;\s*$/);
    if (match && match[1]) {
      const target = path.resolve(path.dirname(entryFile), match[1]);
      out.push(await inlineCssImports(target));
    } else {
      out.push(line);
    }
  }
  return out.join('\n');
}

async function copyFontSubsets() {
  const fontModulePkg = path.resolve(pkgRoot, '..', '..', 'node_modules', '@fontsource', 'be-vietnam-pro', 'files');
  const localFontPkg = path.resolve(pkgRoot, 'node_modules', '@fontsource', 'be-vietnam-pro', 'files');
  let filesDir = fontModulePkg;
  try {
    await fs.access(fontModulePkg);
  } catch {
    filesDir = localFontPkg;
  }

  const outFontsDir = path.join(distDir, 'fonts');
  await fs.mkdir(outFontsDir, { recursive: true });
  const subsets = ['vietnamese', 'latin'];
  const weights = ['400', '500', '600', '700'];

  for (const subset of subsets) {
    for (const weight of weights) {
      const filename = `be-vietnam-pro-${subset}-${weight}-normal.woff2`;
      await fs.copyFile(path.join(filesDir, filename), path.join(outFontsDir, filename));
    }
  }
}

async function main() {
  await fs.rm(distDir, { recursive: true, force: true });
  await fs.mkdir(distDir, { recursive: true });

  // 1. Build ESM entry
  await build({
    root: pkgRoot,
    logLevel: 'silent',
    build: {
      emptyOutDir: false,
      outDir: distDir,
      lib: {
        entry: path.join(pkgRoot, 'src', 'index.ts'),
        formats: ['es'],
        fileName: () => 'index.js',
      },
    },
  });

  // 2. Build standalone IIFE runtime for non-Node embedders (Go CDP, static HTML)
  await build({
    root: pkgRoot,
    logLevel: 'silent',
    build: {
      emptyOutDir: false,
      outDir: path.join(distDir, 'bundles'),
      lib: {
        entry: path.join(pkgRoot, 'src', 'bundles', 'theme-runtime-iife.ts'),
        name: 'CobhamUITheme',
        formats: ['iife'],
        fileName: () => 'theme-runtime.iife.js',
      },
    },
  });

  // 3. Emit TypeScript declarations (excluding test suites)
  const tscBin = path.resolve(pkgRoot, '..', '..', 'node_modules', '.bin', 'tsc');
  await execFileAsync(tscBin, ['-p', 'tsconfig.build.json'], { cwd: pkgRoot });

  // 4. Emit CSS modules and standalone bundle (perf.css trails kit rules to win cascade cleanly)
  const baseCss = await fs.readFile(path.join(srcCssDir, 'base.css'), 'utf8');
  const primitivesCss = await fs.readFile(path.join(srcCssDir, 'primitives.css'), 'utf8');
  const perfCss = await fs.readFile(path.join(srcCssDir, 'perf.css'), 'utf8');
  const coreCss = `${baseCss}\n${primitivesCss}\n${perfCss}\n`;
  await fs.writeFile(path.join(distDir, 'core.css'), coreCss, 'utf8');
  await fs.writeFile(path.join(distDir, 'perf.css'), perfCss, 'utf8');

  const pixelCss = await inlineCssImports(path.join(srcCssDir, 'kits', 'pixel', 'index.css'));
  await fs.mkdir(path.join(distDir, 'kits'), { recursive: true });
  await fs.writeFile(path.join(distDir, 'kits', 'pixel.css'), pixelCss, 'utf8');

  await fs.mkdir(path.join(distDir, 'bundles'), { recursive: true });
  await fs.writeFile(
    path.join(distDir, 'bundles', 'pixel-standalone.css'),
    `${baseCss}\n${primitivesCss}\n${pixelCss}\n${perfCss}\n`,
    'utf8',
  );

  // 5. Copy Be Vietnam Pro fonts & emit fonts.css
  await copyFontSubsets();
  const fontsCss = await fs.readFile(path.join(srcCssDir, 'fonts.css'), 'utf8');
  await fs.writeFile(path.join(distDir, 'fonts.css'), fontsCss, 'utf8');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
