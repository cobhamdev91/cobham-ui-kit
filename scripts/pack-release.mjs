#!/usr/bin/env node
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');

function parseArgs(argv) {
  let outDir = path.join(ROOT_DIR, 'release');
  let skipBuild = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out-dir' && argv[i + 1]) {
      outDir = path.resolve(argv[i + 1]);
      i++;
    } else if (arg === '--skip-build') {
      skipBuild = true;
    }
  }
  return { outDir, skipBuild };
}

async function readJson(filePath) {
  return JSON.parse(await fs.readFile(filePath, 'utf8'));
}

function runNpm(args, cwd = ROOT_DIR) {
  const res = spawnSync('npm', args, { cwd, stdio: 'inherit' });
  if (res.status !== 0) {
    throw new Error(`Command failed: npm ${args.join(' ')} (exit ${res.status})`);
  }
}

async function copyIfExists(src, dest) {
  try {
    await fs.cp(src, dest, { recursive: true });
    return true;
  } catch {
    return false;
  }
}

async function stageAndPack(packageDir, resolvedVersions, outDir) {
  const manifest = await readJson(path.join(packageDir, 'package.json'));
  const normalized = structuredClone(manifest);
  delete normalized.devDependencies;

  for (const section of ['dependencies', 'peerDependencies', 'optionalDependencies']) {
    const table = normalized[section];
    if (!table) continue;
    for (const [dep, spec] of Object.entries(table)) {
      if (typeof spec === 'string' && spec.startsWith('workspace:') && resolvedVersions[dep]) {
        table[dep] = resolvedVersions[dep];
      }
    }
  }

  const stageDir = await fs.mkdtemp(path.join(os.tmpdir(), 'cobham-pack-stage-'));
  try {
    await fs.writeFile(
      path.join(stageDir, 'package.json'),
      `${JSON.stringify(normalized, null, 2)}\n`,
      'utf8',
    );
    const hasDist = await copyIfExists(path.join(packageDir, 'dist'), path.join(stageDir, 'dist'));
    if (!hasDist) {
      throw new Error(`Missing dist/ directory in ${packageDir}`);
    }
    await copyIfExists(path.join(packageDir, 'README.md'), path.join(stageDir, 'README.md'));
    await copyIfExists(path.join(ROOT_DIR, 'LICENSE'), path.join(stageDir, 'LICENSE'));

    const rawOut = execFileSync(
      'npm',
      ['pack', '--silent', '--pack-destination', outDir],
      { cwd: stageDir, encoding: 'utf8' },
    );
    const lines = rawOut.trim().split(/\r?\n/).filter(Boolean);
    const tgzName = lines[lines.length - 1];
    if (!tgzName) {
      throw new Error(`npm pack returned no filename for ${manifest.name}`);
    }
    return tgzName;
  } finally {
    await fs.rm(stageDir, { recursive: true, force: true });
  }
}

async function main() {
  const { outDir, skipBuild } = parseArgs(process.argv.slice(2));

  if (!skipBuild) {
    runNpm(['run', 'build:core']);
    runNpm(['run', 'build:vue']);
  }

  const coreDir = path.join(ROOT_DIR, 'packages', 'core');
  const vueDir = path.join(ROOT_DIR, 'packages', 'vue');
  const corePkg = await readJson(path.join(coreDir, 'package.json'));
  const vuePkg = await readJson(path.join(vueDir, 'package.json'));

  const resolvedVersions = {
    [corePkg.name]: corePkg.version,
    [vuePkg.name]: vuePkg.version,
  };

  await fs.rm(outDir, { recursive: true, force: true });
  await fs.mkdir(outDir, { recursive: true });

  const tarballs = [];
  tarballs.push(await stageAndPack(coreDir, resolvedVersions, outDir));
  tarballs.push(await stageAndPack(vueDir, resolvedVersions, outDir));
  tarballs.sort();

  const digestLines = [];
  for (const name of tarballs) {
    const fileBytes = await fs.readFile(path.join(outDir, name));
    const digest = crypto.createHash('sha256').update(fileBytes).digest('hex');
    digestLines.push(`${digest}  ${name}`);
  }
  await fs.writeFile(path.join(outDir, 'SHA256SUMS'), `${digestLines.join('\n')}\n`, 'utf8');

  console.log(
    JSON.stringify({
      status: 'PACKED',
      outDir,
      tarballs,
    }),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

