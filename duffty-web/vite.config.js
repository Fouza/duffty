import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
const r = (p) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@components': r('./src/components'),
      '@pages': r('./src/pages'),
      '@layouts': r('./src/layouts'),
      '@store': r('./src/store'),
      '@api': r('./src/api'),
      '@i18n': r('./src/i18n'),
      '@helpers': r('./src/helpers'),
      '@styles': r('./src/styles'),
    },
  },
  css: { preprocessorOptions: { scss: { silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'], quietDeps: true } } },
  server: { port: 5173 },
  test: { environment: 'jsdom', globals: true, setupFiles: './src/setupTests.js' },
});
