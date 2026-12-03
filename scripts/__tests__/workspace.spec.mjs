import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import {
  buildPublishArgs,
  parseArgs,
  resolvePublishStdio,
} from '../publish-release.mjs';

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

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'cb-ui-publish-test-'));
  try {
    const binDir = path.join(tmpDir, 'bin');
    const outDir = path.join(tmpDir, 'release');
    const logPath = path.join(tmpDir, 'npm-calls.jsonl');
    await fs.mkdir(binDir, { recursive: true });

    const realNpm = path.join(path.dirname(process.execPath), 'npm');
    const shimPath = path.join(binDir, 'npm');
    await fs.writeFile(
      shimPath,
      [
        `#!${process.execPath}`,
        "import fs from 'node:fs';",
        "import { spawnSync } from 'node:child_process';",
        'const args = process.argv.slice(2);',
        "if (args[0] === 'publish') {",
        "  fs.appendFileSync(process.env.CB_NPM_LOG, JSON.stringify(args) + '\\n');",
        '  process.exit(0);',
        '}',
        'const res = spawnSync(process.env.CB_REAL_NPM, args, { stdio: "inherit" });',
        'process.exit(res.status ?? 1);',
      ].join('\n'),
      'utf8',
    );
    await fs.chmod(shimPath, 0o755);

    const publishScript = path.join(repoRoot, 'scripts', 'publish-release.mjs');
    const { stdout } = await execFileAsync(
      process.execPath,
      [publishScript, '--dry-run', '--out-dir', outDir],
      {
        cwd: repoRoot,
        env: {
          ...process.env,
          PATH: `${binDir}${path.delimiter}${process.env.PATH ?? ''}`,
          CB_NPM_LOG: logPath,
          CB_REAL_NPM: realNpm,
        },
      },
    );
    const parsed = JSON.parse(stdout.trim());
    assert.equal(parsed.status, 'DRY_RUN');
    assert.deepEqual(
      parsed.published.map((item) => item.name),
      ['@cobham/ui-core', '@cobham/ui-vue'],
    );

    const loggedCalls = (await fs.readFile(logPath, 'utf8'))
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line));
    assert.equal(loggedCalls.length, 2);
    assert.match(loggedCalls[0][1], /cobham-ui-core-.*\.tgz$/);
    assert.match(loggedCalls[1][1], /cobham-ui-vue-.*\.tgz$/);
    assert.ok(loggedCalls[0].includes('--dry-run'));
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

test('publish-release supports --otp flags, TTY stdio routing, and OIDC workflow config', async () => {
  const spaced = parseArgs(['--otp', '123456', '--tag', 'next', '--provenance'], {});
  assert.equal(spaced.otp, '123456');
  assert.equal(spaced.distTag, 'next');
  assert.equal(spaced.provenance, true);

  const inline = parseArgs(['--otp=654321', '--dry-run'], {});
  assert.equal(inline.otp, '654321');
  assert.equal(inline.dryRun, true);

  assert.deepEqual(
    buildPublishArgs('/abs/pkg.tgz', {
      distTag: 'latest',
      provenance: true,
      dryRun: false,
      otp: '123456',
    }),
    [
      'publish',
      '/abs/pkg.tgz',
      '--access',
      'public',
      '--registry',
      'https://registry.npmjs.org/',
      '--tag',
      'latest',
      '--provenance',
      '--otp',
      '123456',
    ],
  );

  assert.deepEqual(
    buildPublishArgs('/abs/pkg.tgz', {
      distTag: 'latest',
      provenance: true,
      dryRun: true,
      otp: '123456',
    }),
    [
      'publish',
      '/abs/pkg.tgz',
      '--access',
      'public',
      '--registry',
      'https://registry.npmjs.org/',
      '--tag',
      'latest',
      '--dry-run',
    ],
  );

  assert.deepEqual(
    resolvePublishStdio({ dryRun: false, otp: '', env: {}, stdinIsTTY: true, stdoutIsTTY: true }),
    ['inherit', 2, 'inherit'],
  );
  assert.deepEqual(
    resolvePublishStdio({ dryRun: true, otp: '', env: {}, stdinIsTTY: true, stdoutIsTTY: true }),
    ['ignore', 'pipe', 'pipe'],
  );
  assert.deepEqual(
    resolvePublishStdio({
      dryRun: false,
      otp: '123456',
      env: {},
      stdinIsTTY: true,
      stdoutIsTTY: true,
    }),
    ['ignore', 'pipe', 'pipe'],
  );
  assert.deepEqual(
    resolvePublishStdio({
      dryRun: false,
      otp: '',
      env: { CI: 'true' },
      stdinIsTTY: true,
      stdoutIsTTY: true,
    }),
    ['ignore', 'pipe', 'pipe'],
  );

  const workflow = await fs.readFile(path.join(repoRoot, '.github/workflows/release.yml'), 'utf8');
  assert.match(workflow, /id-token:\s*write/);
  assert.match(workflow, /node-version:\s*24/);
  assert.doesNotMatch(workflow, /NODE_AUTH_TOKEN/);
  assert.doesNotMatch(workflow, /registry-url/);
});

