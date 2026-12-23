import { defineConfig } from 'vite';
export default defineConfig({
  esbuild: { jsx: 'automatic' },
  build: { manifest: true, rollupOptions: { input: { main: 'index.html', baseline: 'baseline.html' } } },
});
