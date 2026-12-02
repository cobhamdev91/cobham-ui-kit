#!/usr/bin/env node
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const PACK_SCRIPT = path.join(ROOT_DIR, 'scripts', 'pack-release.mjs');
const RELEASE_DIR = path.join(ROOT_DIR, 'release');

async function sha256File(filePath) {
  const bytes = await fs.readFile(filePath);
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

async function copyRuntimeDepsToConsumer(consumerNodeModules) {
  const rootNodeModules = path.join(ROOT_DIR, 'node_modules');
  const entries = await fs.readdir(rootNodeModules);
  await fs.mkdir(consumerNodeModules, { recursive: true });
  for (const name of entries) {
    if (name === '@cobham' || name === '.bin' || name === '.package-lock.json') continue;
    await fs.symlink(
      path.join(rootNodeModules, name),
      path.join(consumerNodeModules, name),
      'dir',
    );
  }
  await fs.symlink(
    path.join(rootNodeModules, '.bin'),
    path.join(consumerNodeModules, '.bin'),
    'dir',
  );
}

async function main() {
  // 1. Run release packager
  const packResult = spawnSync(process.execPath, [PACK_SCRIPT, '--out-dir', RELEASE_DIR], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
  });
  if (packResult.status !== 0) {
    throw new Error(`pack-release.mjs exited with status ${packResult.status}`);
  }

  // 2. Verify release artifacts & SHA256SUMS
  const releaseFiles = await fs.readdir(RELEASE_DIR);
  const coreTgz = releaseFiles.find((f) => /^cobham-ui-core-.*\.tgz$/.test(f));
  const vueTgz = releaseFiles.find((f) => /^cobham-ui-vue-.*\.tgz$/.test(f));
  if (!coreTgz || !vueTgz) {
    throw new Error(`Expected core and vue tarballs in ${RELEASE_DIR}, found: ${releaseFiles.join(', ')}`);
  }

  const sumsPath = path.join(RELEASE_DIR, 'SHA256SUMS');
  const sumsContent = await fs.readFile(sumsPath, 'utf8');
  for (const tgz of [coreTgz, vueTgz]) {
    const actualHash = await sha256File(path.join(RELEASE_DIR, tgz));
    if (!sumsContent.includes(`${actualHash}  ${tgz}`)) {
      throw new Error(`SHA256SUMS mismatch for ${tgz}`);
    }
  }

  // 3. Unpack both tarballs into isolated temporary consumer app
  const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'cobham-pack-smoke-'));
  try {
    const consumerNodeModules = path.join(tmpRoot, 'node_modules');
    await copyRuntimeDepsToConsumer(consumerNodeModules);

    const cobhamScopeDir = path.join(consumerNodeModules, '@cobham');
    const coreInstallDir = path.join(cobhamScopeDir, 'ui-core');
    const vueInstallDir = path.join(cobhamScopeDir, 'ui-vue');
    await fs.mkdir(coreInstallDir, { recursive: true });
    await fs.mkdir(vueInstallDir, { recursive: true });

    execFileSync('tar', ['-xzf', path.join(RELEASE_DIR, coreTgz), '-C', coreInstallDir, '--strip-components=1']);
    execFileSync('tar', ['-xzf', path.join(RELEASE_DIR, vueTgz), '-C', vueInstallDir, '--strip-components=1']);

    // Assert zero workspace:* leakage inside packaged manifests
    for (const pkgPath of [path.join(coreInstallDir, 'package.json'), path.join(vueInstallDir, 'package.json')]) {
      const manifestRaw = await fs.readFile(pkgPath, 'utf8');
      if (manifestRaw.includes('workspace:')) {
        throw new Error(`Unresolved workspace:* protocol in packed manifest: ${pkgPath}`);
      }
    }

    // Write standalone Vite + Vue 3 + Tailwind v4 consumer app
    await fs.writeFile(
      path.join(tmpRoot, 'package.json'),
      JSON.stringify({ name: 'pack-smoke-consumer', private: true, type: 'module' }, null, 2),
    );
    await fs.writeFile(
      path.join(tmpRoot, 'vite.config.mjs'),
      [
        "import vue from '@vitejs/plugin-vue';",
        "import tailwindcss from '@tailwindcss/vite';",
        'export default { plugins: [vue(), tailwindcss()] };',
      ].join('\n'),
    );
    await fs.writeFile(
      path.join(tmpRoot, 'index.html'),
      '<!doctype html><html><body><div id="app"></div><script type="module" src="/main.js"></script></body></html>',
    );
    await fs.writeFile(
      path.join(tmpRoot, 'style.css'),
      '@import "tailwindcss";\n@import "@cobham/ui-vue/style.css";\n@import "@cobham/ui-vue/tailwind-preset.css";\n',
    );
    await fs.writeFile(
      path.join(tmpRoot, 'App.vue'),
      [
        '<script setup>',
        "import { Button, DropdownFilter, Tabs, CobhamUiProvider } from '@cobham/ui-vue';",
        "import { MarkdownPreview } from '@cobham/ui-vue/markdown';",
        "import { KanbanBoard } from '@cobham/ui-vue/kanban';",
        "import { ChartCard, PixelBarChart } from '@cobham/ui-vue/charts';",
        "const options = [{ value: 'ok', label: 'OK' }];",
        "const tabs = [{ value: 'a', label: 'Tab A' }];",
        "const cols = [{ id: 'c1', title: 'Col', cards: [] }];",
        "const bars = [{ label: 'FPS', value: 60 }];",
        '</script>',
        '<template>',
        '  <CobhamUiProvider>',
        '    <Button variant="primary">Run</Button>',
        '    <DropdownFilter :options="options" />',
        '    <Tabs model-value="a" :items="tabs" />',
        '    <MarkdownPreview source="# Smoke" />',
        '    <KanbanBoard :columns="cols" />',
        '    <ChartCard title="Metrics"><PixelBarChart :data="bars" /></ChartCard>',
        '  </CobhamUiProvider>',
        '</template>',
      ].join('\n'),
    );
    await fs.writeFile(
      path.join(tmpRoot, 'main.js'),
      "import { createApp } from 'vue';\nimport './style.css';\nimport App from './App.vue';\ncreateApp(App).mount('#app');\n",
    );

    // Run Vite production build inside consumer directory
    const viteBin = path.join(ROOT_DIR, 'node_modules', '.bin', 'vite');
    execFileSync(viteBin, ['build', '--config', 'vite.config.mjs'], {
      cwd: tmpRoot,
      stdio: 'pipe',
    });

    const builtFiles = await fs.readdir(path.join(tmpRoot, 'dist', 'assets'));
    if (!builtFiles.some((f) => f.endsWith('.js')) || !builtFiles.some((f) => f.endsWith('.css'))) {
      throw new Error(`Consumer build did not produce expected JS/CSS bundles: ${builtFiles.join(', ')}`);
    }

    console.log(
      JSON.stringify({
        status: 'PASS',
        coreTgz,
        vueTgz,
        consumerAssets: builtFiles.length,
      }),
    );
  } finally {
    await fs.rm(tmpRoot, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

