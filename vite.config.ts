import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { inhaltPlugin } from './scripts/vite-inhalt.ts';

const suchtext = {
  name: 'testseite-suchtext',
  transformIndexHtml: (html: string) => html
    .replace(/<link rel="manifest"[^>]*>\n?/, '')
    .replace(', viewport-fit=cover', '')
    .replace('</title>', '</title>\n<meta name="claude:search" content="Interaktives Fachbuch für Patisserie auf Deutsch und Englisch. Kapitel Cremen und Ganache mit Lektionen, Rezepten in Gramm, Quiz, Karteikarten, Fehlerdiagnose und Praxisaufgaben mit Timer. Helles Layout mit Akzent in Cassis. Auch: Lernapp, Pastry Learning App, Kochlehrbuch.">'),
};

/** Mit «--mode testseite» entsteht die Fassung für eine private Seite in claude.ai, siehe src/testseite.ts. */
/** Mit «--mode beispiel» läuft die App mit den Testdaten statt mit inhalt/. */
export default defineConfig(({ mode }) => {
  const beispiel = mode === 'beispiel';
  const testseite = mode === 'testseite';
  return {
    base: './',
    plugins: [inhaltPlugin(resolve(import.meta.dirname, beispiel ? 'tests/fixtures/beispiel' : '.')), ...(testseite ? [suchtext] : [])],
    build: { outDir: beispiel ? 'dist-beispiel' : testseite ? 'dist-testseite' : 'dist', target: 'es2022', emptyOutDir: true },
  };
});
