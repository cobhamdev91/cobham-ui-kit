#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';

const CDN_PATTERNS = [
  /https?:\/\/fonts\.googleapis\.com/i,
  /https?:\/\/fonts\.gstatic\.com/i,
  /https?:\/\/cdn\.jsdelivr\.net/i,
  /https?:\/\/unpkg\.com/i,
  /https?:\/\/cdnjs\.cloudflare\.com/i,
];

const IGNORE_DIRS = new Set([
  'node_modules',
  'dist',
  'release',
  '.git',
  '.superpowers',
  '.worktrees',
  'coverage',
  '__tests__',
]);

/**
 * Recursively collect files under a root directory.
 *
 * @param {string} dir Directory to walk.
 * @returns {Promise<string[]>} List of absolute file paths.
 */
async function collectFiles(dir) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }

  const results = [];
  for (const entry of entries) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectFiles(full)));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

/**
 * Extract the inner body of all `@media (...prefers-reduced-motion...) { ... }` blocks
 * using balanced brace counting after stripping CSS comments.
 *
 * @param {string} css Source CSS content.
 * @returns {string[]} Extracted media block bodies.
 */
function extractReducedMotionBlocks(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks = [];
  const matcher = /@media\s*\([^)]*prefers-reduced-motion[^)]*\)\s*\{/gi;
  let match;
  while ((match = matcher.exec(clean)) !== null) {
    let depth = 1;
    let idx = match.index + match[0].length;
    const start = idx;
    while (idx < clean.length && depth > 0) {
      if (clean[idx] === '{') depth++;
      else if (clean[idx] === '}') depth--;
      idx++;
    }
    blocks.push(clean.slice(start, Math.max(start, idx - 1)));
  }
  return blocks;
}

/**
 * Audit repository source files against Cobham UI Kit performance and hygiene invariants.
 *
 * @param {string} rootDir Root directory to audit.
 * @returns {Promise<string[]>} List of violation messages.
 */
async function auditRoot(rootDir) {
  const violations = [];
  const targets = [
    path.join(rootDir, 'packages'),
    path.join(rootDir, 'apps'),
  ];

  const files = [];
  for (const target of targets) {
    files.push(...(await collectFiles(target)));
  }

  for (const file of files) {
    const rel = path.relative(rootDir, file);
    const ext = path.extname(file);
    if (!['.css', '.vue', '.ts', '.mts', '.js', '.mjs', '.html'].includes(ext)) {
      continue;
    }

    const content = await fs.readFile(file, 'utf8');

    if (ext === '.css' && /::-webkit-scrollbar/i.test(content)) {
      violations.push(`${rel}: forbidden ::-webkit-scrollbar rule breaks Chromium threaded compositor scrolling`);
    }

    if (ext === '.css') {
      const reducedMotionBlocks = extractReducedMotionBlocks(content);
      for (const block of reducedMotionBlocks) {
        if (/(^|[\s,{])\*(\s|,|:|\{)/m.test(block)) {
          violations.push(`${rel}: forbidden universal * selector inside @media (prefers-reduced-motion: reduce)`);
        }
      }
    }

    if ((ext === '.ts' || ext === '.js' || ext === '.mjs' || ext === '.vue') && /new\s+MutationObserver\b/.test(content)) {
      if (!rel.startsWith(`apps${path.sep}workbench${path.sep}tests`)) {
        violations.push(`${rel}: forbidden global MutationObserver inside UI Kit runtime/components`);
      }
    }

    for (const cdn of CDN_PATTERNS) {
      if (cdn.test(content)) {
        violations.push(`${rel}: forbidden external CDN URL (${cdn.source})`);
      }
    }

    if (ext === '.vue') {
      if (/#[0-9a-fA-F]{3,8}\b/.test(content)) {
        const sanitized = content.replace(/&#x?[0-9a-fA-F]+;/g, '');
        if (/#[0-9a-fA-F]{3,8}\b/.test(sanitized)) {
          violations.push(`${rel}: forbidden raw hex color literal inside .vue file (use --cb-* tokens or .cb-* classes)`);
        }
      }
      if (/\bv-html\b/.test(content) && !content.includes('/* sanitizer: DOMPurify */')) {
        violations.push(`${rel}: v-html requires verified DOMPurify sanitizer comment marker`);
      }
    }
  }

  return violations;
}

async function main() {
  const args = process.argv.slice(2);
  let rootDir = process.cwd();
  const rootIdx = args.indexOf('--root');
  if (rootIdx !== -1 && args[rootIdx + 1]) {
    rootDir = path.resolve(args[rootIdx + 1]);
  }

  const violations = await auditRoot(rootDir);
  if (violations.length > 0) {
    console.error('Static audit failed:');
    for (const v of violations) {
      console.error(`  - ${v}`);
    }
    process.exit(1);
  }

  console.log(`Static audit passed (${rootDir})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

