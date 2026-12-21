import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { inhaltPlugin } from './scripts/vite-inhalt.ts';

/** Mit «--mode beispiel» läuft die App mit den Testdaten statt mit inhalt/. */
export default defineConfig(({ mode }) => {
  const beispiel = mode === 'beispiel';
  return {
    base: './',
    plugins: [inhaltPlugin(resolve(import.meta.dirname, beispiel ? 'tests/fixtures/beispiel' : '.'))],
    build: { outDir: beispiel ? 'dist-beispiel' : 'dist', target: 'es2022', emptyOutDir: true },
  };
});
