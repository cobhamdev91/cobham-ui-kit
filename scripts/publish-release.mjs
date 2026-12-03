#!/usr/bin/env node
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const PACK_SCRIPT = path.join(ROOT_DIR, 'scripts', 'pack-release.mjs');
const DEFAULT_REGISTRY = 'https://registry.npmjs.org/';

function parseArgs(argv) {
  let outDir = path.join(ROOT_DIR, 'release');
  let distTag = 'latest';
  let dryRun = false;
  let provenance = Boolean(process.env.GITHUB_ACTIONS);
  let forcePack = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out-dir' && argv[i + 1]) {
      outDir = path.resolve(argv[i + 1]);
      i++;
    } else if (arg === '--tag' && argv[i + 1]) {
      distTag = argv[i + 1];
      i++;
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
  return { outDir, distTag, dryRun, provenance, forcePack };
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
  const { outDir, distTag, dryRun, provenance, forcePack } = parseArgs(process.argv.slice(2));
  const packages = await ensureTarballs(outDir, forcePack);

  const published = [];
  for (const pkg of packages) {
    // Always pass resolved absolute path so npm treats the target as a tarball file, not a GitHub slug.
    const tarballAbs = path.resolve(outDir, pkg.tarball);
    const args = [
      'publish',
      tarballAbs,
      '--access',
      'public',
      '--registry',
      DEFAULT_REGISTRY,
      '--tag',
      distTag,
    ];
    if (provenance && !dryRun) {
      args.push('--provenance');
    }
    if (dryRun) {
      args.push('--dry-run');
    }

    const res = spawnSync('npm', args, {
      cwd: ROOT_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
      encoding: 'utf8',
    });

    if (res.status !== 0) {
      throw new Error(
        `npm publish failed for ${pkg.name} (${pkg.tarball}):\n${res.stderr || res.stdout}`,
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

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

