import { defineConfig } from 'vite';

export default defineConfig({
  base: '/journey-build/',
  build: {
    outDir: '../journey-build',
    emptyOutDir: true,
    rollupOptions: {
      input: 'src/main.ts',
      output: {
        entryFileNames: 'journey.js',
        assetFileNames: 'journey[extname]',
      },
    },
  },
});
