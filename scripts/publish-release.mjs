#!/usr/bin/env node
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const PACK_SCRIPT = path.join(ROOT_DIR, 'scripts', 'pack-release.mjs');
const DEFAULT_REGISTRY = 'https://registry.npmjs.org/';

/**
 * Parse CLI arguments for release publishing.
 *
 * @param {string[]} argv Raw argument vector after the script path.
 * @param {NodeJS.ProcessEnv} [env] Environment map for fallback OTP config.
 * @returns {{ outDir: string, distTag: string, dryRun: boolean, provenance: boolean, forcePack: boolean, otp: string }}
 */
export function parseArgs(argv, env = process.env) {
  let outDir = path.join(ROOT_DIR, 'release');
  let distTag = 'latest';
  let dryRun = false;
  let provenance = Boolean(env.GITHUB_ACTIONS);
  let forcePack = false;
  let otp = env.NPM_CONFIG_OTP || env.npm_config_otp || '';

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out-dir' && argv[i + 1]) {
      outDir = path.resolve(argv[i + 1]);
      i++;
    } else if (arg === '--tag' && argv[i + 1]) {
      distTag = argv[i + 1];
      i++;
    } else if (arg === '--otp' && argv[i + 1]) {
      otp = argv[i + 1];
      i++;
    } else if (arg.startsWith('--otp=')) {
      otp = arg.slice('--otp='.length);
    } else if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--provenance') {
      provenance = true;
    } else if (arg === '--no-provenance') {
      provenance = false;
    } else if (arg === '--pack') {
      forcePack = true;
    }
  }
  return { outDir, distTag, dryRun, provenance, forcePack, otp };
}

/**
 * Build the `npm publish` CLI argument list for a release tarball.
 *
 * @param {string} tarballAbs Absolute filesystem path to the `.tgz` archive.
 * @param {{ distTag: string, dryRun: boolean, provenance: boolean, otp?: string }} options Publish flags.
 * @returns {string[]}
 */
export function buildPublishArgs(tarballAbs, options) {
  const args = [
    'publish',
    tarballAbs,
    '--access',
    'public',
    '--registry',
    DEFAULT_REGISTRY,
    '--tag',
    options.distTag,
  ];
  if (options.provenance && !options.dryRun) {
    args.push('--provenance');
  }
  if (options.otp && !options.dryRun) {
    args.push('--otp', options.otp);
  }
  if (options.dryRun) {
    args.push('--dry-run');
  }
  return args;
}

/**
 * Resolve child process stdio so local TTY publishes without pre-supplied OTP surface
 * interactive 2FA prompts on stderr while keeping `--dry-run` and CI output JSON-clean.
 *
 * @param {{ dryRun: boolean, otp?: string, env?: NodeJS.ProcessEnv, stdinIsTTY?: boolean, stdoutIsTTY?: boolean }} options Runtime context.
 * @returns {import('node:child_process').StdioOptions}
 */
export function resolvePublishStdio({
  dryRun,
  otp = '',
  env = process.env,
  stdinIsTTY = Boolean(process.stdin.isTTY),
  stdoutIsTTY = Boolean(process.stdout.isTTY),
}) {
  const hasOtp = Boolean(otp || env.NPM_CONFIG_OTP || env.npm_config_otp);
  if (!dryRun && !hasOtp && !env.CI && stdinIsTTY && stdoutIsTTY) {
    return ['inherit', 2, 'inherit'];
  }
  return ['ignore', 'pipe', 'pipe'];
}

async function sha256File(filePath) {
  const bytes = await fs.readFile(filePath);
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

async function ensureTarballs(outDir, forcePack) {
  let entries = [];
  if (!forcePack) {
    try {
      entries = await fs.readdir(outDir);
    } catch {
      entries = [];
    }
  }

  const hasCore = entries.some((f) => /^cobham-ui-core-.*\.tgz$/.test(f));
  const hasVue = entries.some((f) => /^cobham-ui-vue-.*\.tgz$/.test(f));
  const hasSums = entries.includes('SHA256SUMS');

  if (forcePack || !hasCore || !hasVue || !hasSums) {
    const res = spawnSync(process.execPath, [PACK_SCRIPT, '--out-dir', outDir], {
      cwd: ROOT_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
      encoding: 'utf8',
    });
    if (res.status !== 0) {
      throw new Error(`pack-release.mjs failed (${res.status}):\n${res.stderr || res.stdout}`);
    }
    entries = await fs.readdir(outDir);
  }

  const coreTgz = entries.find((f) => /^cobham-ui-core-.*\.tgz$/.test(f));
  const vueTgz = entries.find((f) => /^cobham-ui-vue-.*\.tgz$/.test(f));
  if (!coreTgz || !vueTgz) {
    throw new Error(`Missing release tarballs in ${outDir}`);
  }

  const sums = await fs.readFile(path.join(outDir, 'SHA256SUMS'), 'utf8');
  for (const tgz of [coreTgz, vueTgz]) {
    const digest = await sha256File(path.join(outDir, tgz));
    if (!sums.includes(`${digest}  ${tgz}`)) {
      throw new Error(`SHA256SUMS verification failed for ${tgz}`);
    }
  }

  return [
    { name: '@cobham/ui-core', tarball: coreTgz },
    { name: '@cobham/ui-vue', tarball: vueTgz },
  ];
}

async function main() {
  const { outDir, distTag, dryRun, provenance, forcePack, otp } = parseArgs(process.argv.slice(2));
  const packages = await ensureTarballs(outDir, forcePack);
  const stdio = resolvePublishStdio({ dryRun, otp });

  const published = [];
  for (const pkg of packages) {
    // Always pass resolved absolute path so npm treats the target as a tarball file, not a GitHub slug.
    const tarballAbs = path.resolve(outDir, pkg.tarball);
    const args = buildPublishArgs(tarballAbs, { distTag, dryRun, provenance, otp });

    const res = spawnSync('npm', args, {
      cwd: ROOT_DIR,
      stdio,
      encoding: 'utf8',
    });

    if (res.status !== 0) {
      const detail = `${res.stderr ?? ''}\n${res.stdout ?? ''}`.trim();
      throw new Error(
        detail
          ? `npm publish failed for ${pkg.name} (${pkg.tarball}):\n${detail}`
          : `npm publish failed for ${pkg.name} (${pkg.tarball}) with exit code ${res.status ?? 'unknown'}`,
      );
    }

    published.push({
      name: pkg.name,
      tarball: pkg.tarball,
      dryRun,
    });
  }

  console.log(
    JSON.stringify({
      status: dryRun ? 'DRY_RUN' : 'PUBLISHED',
      registry: DEFAULT_REGISTRY,
      tag: distTag,
      published,
    }),
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

