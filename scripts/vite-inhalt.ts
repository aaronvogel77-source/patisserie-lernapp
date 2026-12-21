/** Vite-Erweiterung: liefert die Inhalte als Modul «virtual:inhalt» und erzeugt den Service Worker. */
import { createHash } from 'node:crypto';
import { cpSync, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import type { Plugin } from 'vite';
import { bereiteAlleAuf, leseBestand } from '../src/inhalt/lesen.ts';
import { pruefeBestand } from '../src/inhalt/pruefen.ts';

const MODUL = 'virtual:inhalt';

export function inhaltPlugin(wurzel: string): Plugin {
  const zusatz = join(wurzel, 'public');
  let ziel = '';
  let eigenesPublic = '';
  return {
    name: 'patisserie-inhalt',
    configResolved(config) {
      ziel = resolve(config.root, config.build.outDir);
      eigenesPublic = config.publicDir;
    },
    resolveId: (id) => (id === MODUL ? `\0${MODUL}` : undefined),
    load(id) {
      if (id !== `\0${MODUL}`) return;
      const bestand = leseBestand(wurzel);
      const maengel = pruefeBestand(bestand).filter((b) => b.art === 'fehler').length;
      if (maengel) this.warn(`Inhaltsprüfung: ${maengel} Fehler. Einzelheiten: npm run pruefe-inhalt`);
      return `export default ${JSON.stringify(bereiteAlleAuf(bestand))}`;
    },
    configureServer(server) {
      const ordner = [join(wurzel, 'inhalt'), join(wurzel, 'docs')];
      server.watcher.add(ordner);
      server.watcher.on('all', (_, datei) => {
        if (!ordner.some((o) => datei.startsWith(o + sep))) return;
        const modul = server.moduleGraph.getModuleById(`\0${MODUL}`);
        if (modul) server.moduleGraph.invalidateModule(modul);
        server.ws.send({ type: 'full-reload' });
      });
      // Beispielinhalte bringen eigene Bilder mit.
      if (zusatz !== eigenesPublic) {
        server.middlewares.use((anfrage, antwort, weiter) => {
          const datei = resolve(zusatz, `.${decodeURIComponent(new URL(anfrage.url ?? '/', 'http://x').pathname)}`);
          if (!datei.startsWith(zusatz + sep) || !existsSync(datei) || !statSync(datei).isFile()) return weiter();
          if (datei.endsWith('.svg')) antwort.setHeader('Content-Type', 'image/svg+xml');
          antwort.end(readFileSync(datei));
        });
      }
    },
    closeBundle: {
      order: 'post',
      handler(fehler?: Error) {
        if (fehler || this.meta.watchMode || !existsSync(join(ziel, 'index.html'))) return;
        if (zusatz !== eigenesPublic && existsSync(zusatz)) cpSync(zusatz, ziel, { recursive: true });
        const dateien = readdirSync(ziel, { recursive: true, withFileTypes: true })
          .filter((d) => d.isFile() && !d.name.startsWith('.') && d.name !== 'sw.js')
          .map((d) => relative(ziel, join(d.parentPath, d.name)).split(sep).join('/')).sort();
        const pruefsumme = createHash('sha256');
        for (const d of dateien) pruefsumme.update(d).update(readFileSync(join(ziel, d)));
        const vorlage = readFileSync(join(import.meta.dirname, 'sw-vorlage.js'), 'utf8');
        writeFileSync(join(ziel, 'sw.js'), vorlage
          .replace('__DATEIEN__', () => JSON.stringify(['./', ...dateien.filter((d) => d !== 'index.html').map((d) => `./${encodeURI(d)}`)]))
          .replace("'__VERSION__'", JSON.stringify(pruefsumme.digest('hex').slice(0, 12))));
      },
    },
  };
}
