import fs from 'node:fs/promises';
import path from 'node:path';
import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  sanitizeMarkdownToHtml,
  MarkdownPreview,
  MarkdownEditor,
  CodeBlock,
  DiagramFrame,
} from '@/markdown';
import { KanbanBoard } from '@/kanban';
import {
  ChartCard,
  PixelBarChart,
  PixelTrendChart,
  PixelDonutChart,
} from '@/charts';

describe('Wave 3B: ./markdown XSS sanitization, Editor, CodeBlock, DiagramFrame', () => {
  it('sanitizes dangerous HTML payloads and applies resolveImageSrc safely', () => {
    const payload = [
      '# Heading',
      '<script>alert(1)</script>',
      '<img src="assets/diagram.png" onerror="alert(2)" />',
      '[Click](javascript:alert(3))',
    ].join('\n\n');

    const html = sanitizeMarkdownToHtml(payload, {
      resolveImageSrc: (src) => `/resolved/${src}`,
    });

    expect(html).toContain('<h1>Heading</h1>');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('onerror');
    expect(html).not.toContain('javascript:');
    expect(html).toContain('/resolved/assets/diagram.png');

    const preview = mount(MarkdownPreview, {
      props: {
        source: payload,
        resolveImageSrc: (src) => `/resolved/${src}`,
      },
    });
    expect(preview.html()).not.toContain('<script');
    expect(preview.find('img').attributes('src')).toBe('/resolved/assets/diagram.png');
  });

  it('switches MarkdownEditor modes, renders CodeBlock copy button, and scales DiagramFrame zoom', async () => {
    const editor = mount(MarkdownEditor, {
      props: {
        modelValue: '**Hello**',
        mode: 'write',
      },
    });
    await editor.find('[data-testid="cb-md-mode-preview"]').trigger('click');
    expect(editor.emitted('update:mode')?.[0]).toEqual(['preview']);

    const code = mount(CodeBlock, {
      props: {
        language: 'typescript',
        filename: 'demo.ts',
        code: 'const count: number = 42;',
      },
    });
    expect(code.text()).toContain('demo.ts');
    expect(code.find('code').html()).toContain('hljs-keyword');

    const diagram = mount(DiagramFrame, {
      props: { title: 'Arch Flow' },
      slots: { default: '<svg width="40" height="40"></svg>' },
    });
    await diagram.find('[data-testid="cb-diagram-zoom-in"]').trigger('click');
    expect(diagram.find('[data-testid="cb-diagram-stage"]').attributes('style')).toContain('1.25');
    await diagram.find('[data-testid="cb-diagram-zoom-reset"]').trigger('click');
    expect(diagram.find('[data-testid="cb-diagram-stage"]').attributes('style')).toContain('1');
  });
});

describe('Wave 3B: ./kanban & ./charts & root tree-shaking', () => {
  it('renders KanbanBoard WIP badges, load-more triggers, and perf="lite"', async () => {
    const board = mount(KanbanBoard, {
      props: {
        perf: 'lite',
        columns: [
          {
            id: 'todo',
            title: 'To Do',
            wipLimit: 1,
            hasMore: true,
            cards: [
              { id: 'c1', columnId: 'todo', title: 'Write spec' },
              { id: 'c2', columnId: 'todo', title: 'Implement UI' },
            ],
          },
          { id: 'done', title: 'Done', cards: [] },
        ],
      },
    });
    expect(board.find('[data-perf-lite="true"]').exists()).toBe(true);
    expect(board.find('[data-testid="cb-kanban-wip-todo"]').exists()).toBe(true);
    await board.find('[data-testid="cb-kanban-load-more-todo"]').trigger('click');
    expect(board.emitted('load-more')?.[0]).toEqual(['todo']);
  });

  it('renders pure SVG PixelBarChart, PixelTrendChart, PixelDonutChart with --cb-chart-* vars', () => {
    const bar = mount(PixelBarChart, {
      props: {
        data: [
          { label: 'Core', value: 40 },
          { label: 'Vue', value: 85 },
        ],
      },
    });
    expect(bar.findAll('rect').length).toBeGreaterThanOrEqual(2);
    expect(bar.html()).toContain('--cb-chart-');

    const trend = mount(PixelTrendChart, {
      props: {
        data: [
          { label: 'W1', value: 10 },
          { label: 'W2', value: 60 },
        ],
      },
    });
    expect(trend.find('polyline').exists()).toBe(true);

    const donut = mount(PixelDonutChart, {
      props: {
        centerLabel: '100%',
        data: [
          { label: 'Pass', value: 90 },
          { label: 'Warn', value: 10 },
        ],
      },
    });
    expect(donut.findAll('circle').length).toBeGreaterThanOrEqual(2);

    const card = mount(ChartCard, {
      props: { title: 'FPS Distribution', summary: '60 FPS' },
    });
    expect(card.text()).toContain('60 FPS');
  });

  it('keeps root src/index.ts isolated from marked, dompurify, and sortablejs', async () => {
    const rootIndexPath = path.resolve(import.meta.dirname, '..', 'index.ts');
    const source = await fs.readFile(rootIndexPath, 'utf8');
    expect(source).not.toMatch(/markdown|kanban|charts|marked|dompurify|sortablejs|highlight\.js/i);
  });

  it('fails closed in SSR when DOMParser is absent, rejects unsafe resolveImageSrc, and propagates perf="lite"', () => {
    vi.stubGlobal('DOMParser', undefined);
    const ssrSafe = sanitizeMarkdownToHtml(
      '<script>alert(1)</script><img src=x onerror=alert(1)><svg onload=alert(1)>',
    );
    expect(ssrSafe).not.toContain('<script');
    expect(ssrSafe).not.toContain('<img');
    expect(ssrSafe).not.toContain('<svg');
    vi.unstubAllGlobals();

    const blockedResolver = sanitizeMarkdownToHtml('![img](safe.png)', {
      resolveImageSrc: () => 'javascript:alert(9)',
    });
    expect(blockedResolver).not.toContain('javascript:');

    const editor = mount(MarkdownEditor, { props: { modelValue: '', perf: 'lite' } });
    const code = mount(CodeBlock, { props: { code: 'const a = 1;', perf: 'lite' } });
    const diagram = mount(DiagramFrame, { props: { perf: 'lite' } });
    expect(editor.classes()).toContain('cb-perf-lite');
    expect(code.classes()).toContain('cb-perf-lite');
    expect(diagram.classes()).toContain('cb-perf-lite');
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});
