import DOMPurify from 'dompurify';
import { Marked } from 'marked';
import hljs from 'highlight.js/lib/core';
import typescript from 'highlight.js/lib/languages/typescript';
import javascript from 'highlight.js/lib/languages/javascript';
import bash from 'highlight.js/lib/languages/bash';
import json from 'highlight.js/lib/languages/json';
import css from 'highlight.js/lib/languages/css';
import xml from 'highlight.js/lib/languages/xml';
import python from 'highlight.js/lib/languages/python';
import sql from 'highlight.js/lib/languages/sql';
import diff from 'highlight.js/lib/languages/diff';
import yaml from 'highlight.js/lib/languages/yaml';
import go from 'highlight.js/lib/languages/go';

let languagesRegistered = false;

function ensureLanguagesRegistered(): void {
  if (languagesRegistered) return;
  languagesRegistered = true;
  hljs.registerLanguage('typescript', typescript);
  hljs.registerLanguage('ts', typescript);
  hljs.registerLanguage('javascript', javascript);
  hljs.registerLanguage('js', javascript);
  hljs.registerLanguage('bash', bash);
  hljs.registerLanguage('sh', bash);
  hljs.registerLanguage('json', json);
  hljs.registerLanguage('css', css);
  hljs.registerLanguage('html', xml);
  hljs.registerLanguage('xml', xml);
  hljs.registerLanguage('python', python);
  hljs.registerLanguage('py', python);
  hljs.registerLanguage('sql', sql);
  hljs.registerLanguage('diff', diff);
  hljs.registerLanguage('yaml', yaml);
  hljs.registerLanguage('yml', yaml);
  hljs.registerLanguage('go', go);
}

/**
 * Options controlling HTML sanitization and image source rewriting in {@link sanitizeMarkdownToHtml}.
 */
export interface SanitizeMarkdownOptions {
  /** Optional URI rewriter invoked for Markdown and raw `<img src>` values. */
  resolveImageSrc?: (src: string) => string;
  /** Add `rel="noopener noreferrer"` and `target="_blank"` on external `http(s)` links (`true` default). */
  allowExternalLinks?: boolean;
}

const ALLOWED_URI_RE =
  /^(?:(?:https?|mailto|tel):|[^a-z]|[a-z+.-]+(?:[^a-z+.-:]|$)|data:image\/(?:png|jpeg|gif|webp);base64,)/i;

const SAFE_MARKDOWN_TAGS = new Set([
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'P',
  'BR',
  'HR',
  'BLOCKQUOTE',
  'UL',
  'OL',
  'LI',
  'PRE',
  'CODE',
  'SPAN',
  'STRONG',
  'B',
  'EM',
  'I',
  'DEL',
  'S',
  'A',
  'IMG',
  'TABLE',
  'THEAD',
  'TBODY',
  'TR',
  'TH',
  'TD',
]);

const SAFE_MARKDOWN_ATTRS = new Set([
  'href',
  'src',
  'alt',
  'title',
  'class',
  'target',
  'rel',
  'loading',
  'colspan',
  'rowspan',
  'align',
]);

const FORBID_TAGS = ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'textarea'];
const FORBID_ATTR = ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'style'];

function getPurifier() {
  if (typeof (DOMPurify as { sanitize?: unknown }).sanitize === 'function') {
    return DOMPurify;
  }
  if (typeof window !== 'undefined') {
    return DOMPurify(window);
  }
  return DOMPurify;
}

function isDomPurifyOperational(): boolean {
  try {
    const purifier = getPurifier();
    const probe = String(
      purifier.sanitize('<h1>ok</h1><script>x</script>', { FORBID_TAGS: ['script'] }),
    );
    return probe.includes('<h1>') && !probe.includes('<script');
  } catch {
    return false;
  }
}

function stripAsciiControls(raw: string): string {
  let out = '';
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    if (code > 32) {
      out += raw[i];
    }
  }
  return out;
}

function isSafeUri(uri: string, allowDataImage: boolean): boolean {
  const normalized = stripAsciiControls(uri).toLowerCase();
  if (!normalized) return true;
  // Relative or anchor paths (no explicit scheme before first slash/query/fragment)
  if (
    normalized.startsWith('#') ||
    normalized.startsWith('/') ||
    normalized.startsWith('./') ||
    normalized.startsWith('../')
  ) {
    return true;
  }
  const colonIdx = normalized.indexOf(':');
  const slashIdx = normalized.search(/[/?#]/);
  if (colonIdx === -1 || (slashIdx !== -1 && colonIdx > slashIdx)) {
    return true;
  }
  const scheme = normalized.slice(0, colonIdx);
  if (scheme === 'https' || scheme === 'http' || scheme === 'mailto' || scheme === 'tel') {
    return true;
  }
  if (allowDataImage && scheme === 'data') {
    return /^data:image\/(?:png|jpeg|gif|webp);base64,/.test(normalized);
  }
  return false;
}

function enforceElementAllowlist(
  container: Element,
  allowedTags: Set<string>,
  allowedAttrs: Set<string>,
  options: SanitizeMarkdownOptions,
): void {
  const allowExternal = options.allowExternalLinks ?? true;
  for (const child of Array.from(container.childNodes)) {
    if (child.nodeType !== 1) continue;
    const el = child as Element;
    if (!allowedTags.has(el.tagName)) {
      el.remove();
      continue;
    }

    for (const attr of Array.from(el.attributes)) {
      const lower = attr.name.toLowerCase();
      if (lower.startsWith('on') || !allowedAttrs.has(lower)) {
        el.removeAttribute(attr.name);
      }
    }

    if (el.tagName === 'IMG') {
      const rawSrc = el.getAttribute('src') ?? '';
      if (!isSafeUri(rawSrc, true)) {
        el.removeAttribute('src');
      } else if (rawSrc && options.resolveImageSrc) {
        const resolved = options.resolveImageSrc(rawSrc);
        if (isSafeUri(resolved, true)) {
          el.setAttribute('src', resolved);
        } else {
          el.removeAttribute('src');
        }
      }
      el.setAttribute('loading', 'lazy');
    }

    if (el.tagName === 'A') {
      const href = el.getAttribute('href') ?? '';
      if (!isSafeUri(href, false)) {
        el.removeAttribute('href');
      } else if (allowExternal && /^https?:\/\//i.test(href)) {
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener noreferrer');
      }
    }

    enforceElementAllowlist(el, allowedTags, allowedAttrs, options);
  }
}

function sanitizeViaDomAllowlist(
  html: string,
  allowedTags: Set<string>,
  allowedAttrs: Set<string>,
  options: SanitizeMarkdownOptions = {},
): string {
  if (typeof DOMParser === 'undefined') {
    // Fail closed when no DOM parser is available (e.g. non-browser SSR): never emit raw HTML tags
    return html
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  const doc = new DOMParser().parseFromString(html, 'text/html');
  enforceElementAllowlist(doc.body, allowedTags, allowedAttrs, options);
  return doc.body.innerHTML;
}

/**
 * Render Markdown text into strictly sanitized HTML.
 * Strips `<script>`, inline event handlers (`onerror`/`onclick`), and `javascript:` URIs.
 * Applies DOMPurify in native browser environments paired with a structural DOM allowlist pass.
 *
 * @param source Raw Markdown input string.
 * @param options URI resolution and link target configuration.
 * @returns Sanitized HTML string safe for DOM fragment insertion.
 */
export function sanitizeMarkdownToHtml(
  source: string,
  options: SanitizeMarkdownOptions = {},
): string {
  const md = new Marked({ gfm: true, breaks: false });
  const rawHtml = md.parse(source ?? '', { async: false });
  let candidate = rawHtml;

  if (isDomPurifyOperational()) {
    const purifier = getPurifier();
    candidate = String(
      purifier.sanitize(rawHtml, {
        FORBID_TAGS,
        FORBID_ATTR,
        ALLOWED_URI_REGEXP: ALLOWED_URI_RE,
      }),
    );
  }

  return sanitizeViaDomAllowlist(candidate, SAFE_MARKDOWN_TAGS, SAFE_MARKDOWN_ATTRS, options);
}

/**
 * Highlight source code using registered `highlight.js/lib/core` languages and return sanitized HTML.
 *
 * @param code Raw source code string.
 * @param language Optional language identifier (`ts`, `json`, `bash`, `go`, `python`, etc.).
 * @returns Highlighted, sanitized HTML and resolved language name.
 */
export function highlightCode(
  code: string,
  language?: string,
): { html: string; language: string } {
  ensureLanguagesRegistered();
  const normalized = language?.trim().toLowerCase() ?? '';
  const hasLang = normalized.length > 0 && hljs.getLanguage(normalized) !== undefined;
  const result = hasLang
    ? hljs.highlight(code, { language: normalized, ignoreIllegals: true })
    : hljs.highlightAuto(code);

  const html = isDomPurifyOperational()
    ? String(
        getPurifier().sanitize(result.value, {
          ALLOWED_TAGS: ['span'],
          ALLOWED_ATTR: ['class'],
        }),
      )
    : sanitizeViaDomAllowlist(result.value, new Set(['SPAN']), new Set(['class']));

  return {
    html,
    language: hasLang ? normalized : result.language ?? 'plaintext',
  };
}

/**
 * Mount a pre-sanitized HTML payload safely into a container element using a DOM fragment.
 *
 * @param target Host DOM element.
 * @param safeHtml Pre-sanitized HTML string produced by `sanitizeMarkdownToHtml` or `highlightCode`.
 */
export function renderSanitizedIntoElement(target: HTMLElement | null, safeHtml: string): void {
  if (!target || typeof document === 'undefined') return;
  const template = document.createElement('template');
  template.innerHTML = safeHtml;
  target.replaceChildren(template.content.cloneNode(true));
}
