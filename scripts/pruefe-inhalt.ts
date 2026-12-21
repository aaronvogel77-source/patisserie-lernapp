/** Aufruf: npm run pruefe-inhalt [-- --vollstaendig] [<Projektwurzel>]. --vollstaendig: Fehlende Übersetzungen sind Fehler. */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { leseBestand } from '../src/inhalt/lesen.ts';
import { pruefeBestand } from '../src/inhalt/pruefen.ts';

const angaben = process.argv.slice(2);
const vollstaendig = angaben.includes('--vollstaendig');
const unbekannt = angaben.find((a) => a.startsWith('-') && a !== '--vollstaendig');
if (unbekannt) {
  console.error(`Unbekannte Angabe «${unbekannt}». Möglich: --vollstaendig`);
  process.exit(2);
}
const wurzel = resolve(angaben.find((a) => !a.startsWith('-')) ?? resolve(import.meta.dirname, '..'));
if (!existsSync(wurzel)) {
  console.error(`Ordner ${wurzel} gibt es nicht.`);
  process.exit(2);
}
const bestand = leseBestand(wurzel);
const befunde = pruefeBestand(bestand, { vollstaendig });
const anzahl = (art: string) => befunde.filter((b) => b.art === art).length;

for (const [art, titel] of [['info', 'Info'], ['warnung', 'Warnung'], ['fehler', 'Fehler']] as const) {
  for (const b of befunde.filter((x) => x.art === art)) {
    console.log(`${titel}: ${b.datei}${b.zeile ? `:${b.zeile}` : ''}${b.stelle ? ` (${b.stelle})` : ''}\n    ${b.text}`);
  }
}
const lektionen = bestand.kapitel.reduce((n, k) => n + k.lektionen.length, 0);
const rezepte = bestand.kapitel.reduce((n, k) => n + k.rezepte.length, 0);
console.log(`\nGeprüft: ${bestand.kapitel.length} Kapitelordner, ${lektionen} Lektionen, ${rezepte} Rezepte.`);
console.log(`Ergebnis: ${anzahl('fehler')} Fehler, ${anzahl('warnung')} Warnungen.`);
process.exitCode = anzahl('fehler') ? 1 : 0;
