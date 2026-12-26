import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  root: fileURLToPath(new URL('./apps/studio', import.meta.url)),
  resolve: {
    alias: {
      'node-fetch': fileURLToPath(
        new URL('./apps/studio/src/browser-fetch.js', import.meta.url),
      ),
    },
  },
  build: {
    outDir: '../../dist/studio',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        studio: fileURLToPath(
          new URL('./apps/studio/index.html', import.meta.url),
        ),
        cards: fileURLToPath(
          new URL('./apps/studio/cards.html', import.meta.url),
        ),
        capture: fileURLToPath(
          new URL('./apps/studio/capture.html', import.meta.url),
        ),
        compile: fileURLToPath(
          new URL('./apps/studio/compile.html', import.meta.url),
        ),
      },
    },
  },
});
