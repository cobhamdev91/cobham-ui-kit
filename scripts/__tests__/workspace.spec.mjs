import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const repoRoot = path.resolve(import.meta.dirname, '..', '..');
const lintScript = path.join(repoRoot, 'scripts', 'lint-static.mjs');

/**
 * Create a temporary repository tree and invoke lint-static.mjs against it.
 *
 * @param {Record<string, string>} files Map of relative paths to file contents.
 * @returns {Promise<{ ok: boolean, stdout: string, stderr: string }>}
 */
async function runLintFixture(files) {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'cb-ui-lint-'));
  try {
    for (const [relPath, content] of Object.entries(files)) {
      const fullPath = path.join(tmpDir, relPath);
      await fs.mkdir(path.dirname(fullPath), { recursive: true });
      await fs.writeFile(fullPath, content, 'utf8');
    }
    const { stdout, stderr } = await execFileAsync(process.execPath, [lintScript, '--root', tmpDir]);
    return { ok: true, stdout, stderr };
  } catch (error) {
    return {
      ok: false,
      stdout: String(error.stdout ?? ''),
      stderr: String(error.stderr ?? ''),
    };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

test('flags ::-webkit-scrollbar, reduced-motion wildcard, external CDN, and raw hex in Vue', async () => {
  const result = await runLintFixture({
    'packages/core/src/css/bad.css': `
      .cb-scroll::-webkit-scrollbar { width: 8px; }
      @media (prefers-reduced-motion: reduce) {
        * { transition: none; }
      }
      @import url("https://fonts.googleapis.com/css2?family=Inter");
    `,
    'packages/vue/src/components/BadCard.vue': `
      <template><div class="bg-[#111c30]" style="color: #e6f0ff">bad</div></template>
    `,
  });

  assert.equal(result.ok, false);
  const combined = `${result.stdout}\n${result.stderr}`;
  assert.match(combined, /webkit-scrollbar/i);
  assert.match(combined, /prefers-reduced-motion/i);
  assert.match(combined, /external cdn/i);
  assert.match(combined, /raw hex/i);
});

test('passes clean core CSS and semantic Vue component fixtures', async () => {
  const result = await runLintFixture({
    'packages/core/src/css/good.css': `
      .cb-scroll {
        scrollbar-width: thin;
        scrollbar-color: var(--cb-scroll-thumb) var(--cb-scroll-track);
      }
      @media (prefers-reduced-motion: reduce) {
        .cb-btn, .cb-card { transition: none; }
      }
    `,
    'packages/vue/src/components/GoodCard.vue': `
      <template><div class="cb-card p-3">ok</div></template>
    `,
  });

  assert.equal(result.ok, true, `Expected clean fixture to pass: ${result.stderr}`);
});

test('packages define public npmjs publishConfig, license, repository and publish-release validates order in dry-run', async () => {
  for (const pkgRel of ['packages/core/package.json', 'packages/vue/package.json']) {
    const pkg = JSON.parse(await fs.readFile(path.join(repoRoot, pkgRel), 'utf8'));
    assert.equal(pkg.license, 'MIT', `${pkgRel} missing MIT license`);
    assert.equal(pkg.publishConfig?.access, 'public', `${pkgRel} missing public publishConfig`);
    assert.equal(
      pkg.publishConfig?.registry,
      'https://registry.npmjs.org/',
      `${pkgRel} missing registry`,
    );
    assert.ok(pkg.repository?.url?.includes('cobhamdev91/cobham-ui-kit'), `${pkgRel} missing repo`);
  }

  const publishScript = path.join(repoRoot, 'scripts', 'publish-release.mjs');
  const { stdout } = await execFileAsync(process.execPath, [publishScript, '--dry-run'], {
    cwd: repoRoot,
  });
  const parsed = JSON.parse(stdout.trim());
  assert.equal(parsed.status, 'DRY_RUN');
  assert.deepEqual(
    parsed.published.map((item) => item.name),
    ['@cobham/ui-core', '@cobham/ui-vue'],
  );
});

