#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';

const PKG_ROOT = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.join(PKG_ROOT, 'dist');

async function collectDtsFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectDtsFiles(full)));
    } else if (entry.isFile() && entry.name.endsWith('.d.ts')) {
      files.push(full);
    }
  }
  return files;
}

function toPosixRelative(fromFile, targetSubpath) {
  const fromDir = path.dirname(fromFile);
  const absTarget = path.join(DIST_DIR, targetSubpath);
  let rel = path.relative(fromDir, absTarget).split(path.sep).join('/');
  if (!rel.startsWith('.')) {
    rel = `./${rel}`;
  }
  return rel;
}

async function main() {
  const dtsFiles = await collectDtsFiles(DIST_DIR);
  let rewrittenFiles = 0;

  for (const file of dtsFiles) {
    const raw = await fs.readFile(file, 'utf8');
    const updated = raw.replace(/(['"])@\/([^'"]+)\1/g, (_match, quote, subpath) => {
      const rel = toPosixRelative(file, subpath);
      return `${quote}${rel}${quote}`;
    });
    if (updated !== raw) {
      await fs.writeFile(file, updated, 'utf8');
      rewrittenFiles++;
    }
  }

  for (const file of dtsFiles) {
    const verify = await fs.readFile(file, 'utf8');
    if (/['"]@\//.test(verify)) {
      throw new Error(`Remaining unresolved @/ alias in ${path.relative(PKG_ROOT, file)}`);
    }
  }

  console.log(`Rewrote @/ path aliases across ${rewrittenFiles} declaration file(s).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

