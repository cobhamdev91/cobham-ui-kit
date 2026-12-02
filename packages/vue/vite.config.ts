import fs from 'node:fs/promises';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig, type Plugin } from 'vite';

function copyPresetCssPlugin(): Plugin {
  return {
    name: 'copy-tailwind-preset',
    async writeBundle() {
      const src = path.resolve(import.meta.dirname, 'src', 'styles', 'tailwind-preset.css');
      const dest = path.resolve(import.meta.dirname, 'dist', 'tailwind-preset.css');
      await fs.copyFile(src, dest);
    },
  };
}

export default defineConfig({
  plugins: [vue(), tailwindcss(), copyPresetCssPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: {
        index: path.resolve(import.meta.dirname, 'src', 'index.ts'),
        'markdown/index': path.resolve(import.meta.dirname, 'src', 'markdown', 'index.ts'),
        'kanban/index': path.resolve(import.meta.dirname, 'src', 'kanban', 'index.ts'),
        'charts/index': path.resolve(import.meta.dirname, 'src', 'charts', 'index.ts'),
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: [
        'vue',
        'reka-ui',
        'lucide-vue-next',
        '@cobham/ui-core',
        'class-variance-authority',
        'clsx',
        'tailwind-merge',
        'marked',
        'dompurify',
        'highlight.js',
        /^highlight\.js\/.*/,
        'sortablejs',
      ],
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.names?.some((n) => n.endsWith('.css'))) {
            return 'style.css';
          }
          return '[name][extname]';
        },
      },
    },
  },
});

