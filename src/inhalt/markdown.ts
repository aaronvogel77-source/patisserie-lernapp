import { Marked } from 'marked';
import { SPRACHEN, type Sprache } from '../sprache/index.ts';
import type { Bild } from './typen.ts';
import { haltZusammen } from './text.ts';

export const QUELLEN_VERWEIS = /\[(Q\d+[a-z]*(?:\s*,\s*Q\d+[a-z]*)*)\]/;
/** Erstes Wort einer Hinweisbox je Sprache */
export const HINWEIS_ARTEN: Record<Sprache, Record<string, 'tipp' | 'warnung' | 'hygiene'>> = {
  de: { Tipp: 'tipp', Warnung: 'warnung', Hygiene: 'hygiene' },
  en: { Tip: 'tipp', Caution: 'warnung', Hygiene: 'hygiene' },
};

const sicher = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export const bildPfad = (datei: string) => (datei.startsWith('bilder/') ? datei : `schemas/${datei}`);
/** name.svg wird name.en.svg */
export const englischerName = (datei: string) => datei.replace(/(\.[a-z0-9]+)$/i, '.en$1');

interface Umgebung {
  kapitel: string;
  bilder: Bild[];
  sprache?: Sprache;
  /** Prüft, ob public/<pfad> vorhanden ist; nur für die englische Fassung eines Schemas nötig. */
  vorhanden?: (pfad: string) => boolean;
}

/** Wandelt einen Lektionstext in HTML. Rohes HTML im Text wird als Text angezeigt. */
export function markdownZuHtml(text: string, { kapitel, bilder, sprache = 'de', vorhanden = () => false }: Umgebung): string {
  const { texte } = SPRACHEN[sprache];
  const hinweis = new RegExp(`^(${Object.keys(HINWEIS_ARTEN[sprache]).join('|')}):\\s*`);
  const verweise = (ids: string[]) => `<span class="quellen-verweis">[${ids
    .map((id) => `<a href="#/kapitel/${kapitel}/quellen/${id}" aria-label="${texte.quelle} ${id}">${id}</a>`).join(', ')}]</span>`;
  const marked: Marked = new Marked({
    gfm: true,
    extensions: [{
      name: 'quellenVerweis',
      level: 'inline',
      start: (src) => src.match(QUELLEN_VERWEIS)?.index,
      tokenizer(src) {
        const treffer = src.match(new RegExp(`^${QUELLEN_VERWEIS.source}`));
        return treffer ? { type: 'quellenVerweis', raw: treffer[0], ids: treffer[1]!.split(/\s*,\s*/) } : undefined;
      },
      renderer: (token) => verweise(token.ids as string[]),
    }],
    renderer: {
      html: ({ text: roh }) => sicher(roh),
      paragraph({ tokens }) {
        const inhalt = this.parser.parseInline(tokens);
        return /^<figure[\s\S]*<\/figure>$/.test(inhalt) ? inhalt : `<p>${inhalt}</p>\n`;
      },
      table(token) {
        const zeile = (zellen: typeof token.header, tag: string) =>
          `<tr>${zellen.map((z) => `<${tag}>${this.parser.parseInline(z.tokens)}</${tag}>`).join('')}</tr>`;
        return `<div class="tabelle-rahmen" tabindex="0" role="region" aria-label="${texte.tabelle}"><table><thead>${zeile(token.header, 'th')}</thead><tbody>${token.rows.map((r) => zeile(r, 'td')).join('')}</tbody></table></div>\n`;
      },
      image({ href, title, text: alt }) {
        const nachweis = bilder.find((b) => b.datei === href);
        const legende = [
          title ? sicher(title).replace(new RegExp(QUELLEN_VERWEIS.source, 'g'), (_, ids: string) => verweise(ids.split(/\s*,\s*/))) : '',
          nachweis ? `${texte.bild}: ${sicher(nachweis.urheber)}, ${sicher(nachweis.lizenz)}, <a href="${sicher(nachweis.link)}" target="_blank" rel="noopener">${texte.original}</a>` : '',
          href.startsWith('bilder/') ? '' : texte.eigeneZeichnung,
        ].filter(Boolean).join('<br>');
        const englisch = bildPfad(englischerName(href));
        const pfad = sprache === 'en' && vorhanden(englisch) ? englisch : bildPfad(href);
        return `<figure class="schema-bild"><img src="${sicher(pfad)}" alt="${sicher(alt)}">${legende ? `<figcaption>${legende}</figcaption>` : ''}</figure>`;
      },
      link({ href, tokens }) {
        const extern = /^https?:/.test(href);
        const ziel = extern || href.startsWith('#/') ? href : '#/';
        return `<a href="${sicher(ziel)}"${extern ? ' target="_blank" rel="noopener"' : ''}>${this.parser.parseInline(tokens)}</a>`;
      },
      blockquote({ text: roh }): string {
        const art = HINWEIS_ARTEN[sprache][roh.match(hinweis)?.[1] ?? ''] ?? 'tipp';
        const inhalt = marked.parse(roh.replace(hinweis, ''), { async: false });
        return `<div class="hinweis" data-art="${art}"><strong>${texte.hinweise[art]}</strong>${inhalt}</div>\n`;
      },
    },
  });
  // Nur im Text zwischen den Tags, nicht in Attributen.
  return marked.parse(text, { async: false }).trim().replace(/(^|>)([^<]+)/g, (_, vor: string, inhalt: string) => vor + haltZusammen(inhalt));
}

type Teil = 'merksatz' | 'erklaerung' | 'profiwissen';
export interface LektionsTeile extends Record<Teil, string> {
  /** Zeile der Überschrift je Abschnitt, ab 0 */
  zeilen: Partial<Record<Teil, number>>;
  /** fehlt: Der Abschnitt ist nicht vorhanden oder leer. */
  maengel: { zeile: number; text: string; fehlt?: true }[];
}
export const TEILE: Record<Sprache, Record<string, Teil>> = {
  de: { Merksatz: 'merksatz', Erklärung: 'erklaerung', Profiwissen: 'profiwissen' },
  en: { 'Key point': 'merksatz', Explanation: 'erklaerung', 'Professional knowledge': 'profiwissen' },
};

/** Teilt den Lektionstext an den drei festen Überschriften, deutsch «## Merksatz», «## Erklärung», «## Profiwissen». */
export function teileLektion(rumpf: string, sprache: Sprache = 'de'): LektionsTeile {
  const teile: LektionsTeile = { merksatz: '', erklaerung: '', profiwissen: '', zeilen: {}, maengel: [] };
  const namen = TEILE[sprache];
  const reihenfolge = Object.keys(namen);
  const gefunden: string[] = [];
  let aktuell: Teil | null = null;
  rumpf.split('\n').forEach((zeile, i) => {
    const titel = zeile.match(/^##?\s+(.+?)\s*$/)?.[1];
    if (titel) {
      const teil = zeile.startsWith('## ') && Object.hasOwn(namen, titel) ? namen[titel]! : null;
      if (!teil) teile.maengel.push({ zeile: i, text: `Überschrift «${titel}»: Auf dieser Ebene sind nur ${reihenfolge.map((r) => `«## ${r}»`).join(', ')} erlaubt. Zwischentitel mit «###» schreiben.` });
      else if (gefunden.includes(titel)) teile.maengel.push({ zeile: i, text: `Überschrift «${titel}» kommt doppelt vor.` });
      else {
        gefunden.push(titel);
        teile.zeilen[teil] = i;
        aktuell = teil;
        return;
      }
    }
    if (aktuell) teile[aktuell] += `${zeile}\n`;
    else if (zeile.trim() && !titel) teile.maengel.push({ zeile: i, text: `Text vor der Überschrift «## ${reihenfolge[0]}» wird nicht angezeigt.` });
  });
  for (const titel of reihenfolge) {
    if (!gefunden.includes(titel)) teile.maengel.push({ zeile: 0, text: `Abschnitt «## ${titel}» fehlt.`, fehlt: true });
    else if (!teile[namen[titel]!].trim()) teile.maengel.push({ zeile: teile.zeilen[namen[titel]!]!, text: `Abschnitt «## ${titel}» ist leer.`, fehlt: true });
  }
  if (gefunden.join() !== reihenfolge.filter((r) => gefunden.includes(r)).join()) {
    teile.maengel.push({ zeile: 0, text: `Reihenfolge der Abschnitte: ${reihenfolge.join(', ')}.` });
  }
  return teile;
}
