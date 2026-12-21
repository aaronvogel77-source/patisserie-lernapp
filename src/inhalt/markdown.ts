import { Marked } from 'marked';
import type { Bild } from './typen.ts';

export const QUELLEN_VERWEIS = /\[(Q\d+[a-z]*(?:\s*,\s*Q\d+[a-z]*)*)\]/;
export const HINWEIS_ARTEN = { Tipp: 'tipp', Warnung: 'warnung', Hygiene: 'hygiene' } as const;
const HINWEIS = /^(Tipp|Warnung|Hygiene):\s*/;

const sicher = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export const bildPfad = (datei: string) => (datei.startsWith('bilder/') ? datei : `schemas/${datei}`);

/** Wandelt einen Lektionstext in HTML. Rohes HTML im Text wird als Text angezeigt. */
export function markdownZuHtml(text: string, kapitel: string, bilder: Bild[]): string {
  const verweise = (ids: string[]) => `<span class="quellen-verweis">[${ids
    .map((id) => `<a href="#/kapitel/${kapitel}/quellen/${id}" aria-label="Quelle ${id}">${id}</a>`).join(', ')}]</span>`;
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
        return `<div class="tabelle-rahmen" tabindex="0" role="region" aria-label="Tabelle"><table><thead>${zeile(token.header, 'th')}</thead><tbody>${token.rows.map((r) => zeile(r, 'td')).join('')}</tbody></table></div>\n`;
      },
      image({ href, title, text: alt }) {
        const nachweis = bilder.find((b) => b.datei === href);
        const legende = [
          title ? sicher(title).replace(new RegExp(QUELLEN_VERWEIS.source, 'g'), (_, ids: string) => verweise(ids.split(/\s*,\s*/))) : '',
          nachweis ? `Bild: ${sicher(nachweis.urheber)}, ${sicher(nachweis.lizenz)}, <a href="${sicher(nachweis.link)}" target="_blank" rel="noopener">Original</a>` : '',
        ].filter(Boolean).join('<br>');
        return `<figure class="schema-bild"><img src="${sicher(bildPfad(href))}" alt="${sicher(alt)}">${legende ? `<figcaption>${legende}</figcaption>` : ''}</figure>`;
      },
      link({ href, tokens }) {
        const extern = /^https?:/.test(href);
        const ziel = extern || href.startsWith('#/') ? href : '#/';
        return `<a href="${sicher(ziel)}"${extern ? ' target="_blank" rel="noopener"' : ''}>${this.parser.parseInline(tokens)}</a>`;
      },
      blockquote({ text: roh }): string {
        const art = roh.match(HINWEIS)?.[1] as keyof typeof HINWEIS_ARTEN | undefined;
        const inhalt = marked.parse(roh.replace(HINWEIS, ''), { async: false });
        const wort = art === 'Warnung' ? 'Achtung' : art ?? 'Tipp';
        return `<div class="hinweis" data-art="${art ? HINWEIS_ARTEN[art] : 'tipp'}"><strong>${wort}</strong>${inhalt}</div>\n`;
      },
    },
  });
  return marked.parse(text, { async: false }).trim();
}

export interface LektionsTeile { merksatz: string; erklaerung: string; profiwissen: string; maengel: { zeile: number; text: string }[] }
const TEILE: Record<string, 'merksatz' | 'erklaerung' | 'profiwissen'> = {
  Merksatz: 'merksatz', Erklärung: 'erklaerung', Profiwissen: 'profiwissen',
};

/** Teilt den Lektionstext an den Überschriften «## Merksatz», «## Erklärung», «## Profiwissen». */
export function teileLektion(rumpf: string): LektionsTeile {
  const teile: LektionsTeile = { merksatz: '', erklaerung: '', profiwissen: '', maengel: [] };
  const reihenfolge = Object.keys(TEILE);
  const gefunden: string[] = [];
  let aktuell: 'merksatz' | 'erklaerung' | 'profiwissen' | null = null;
  rumpf.split('\n').forEach((zeile, i) => {
    const titel = zeile.match(/^##?\s+(.+?)\s*$/)?.[1];
    if (titel) {
      const teil = zeile.startsWith('## ') && Object.hasOwn(TEILE, titel) ? TEILE[titel]! : null;
      if (!teil) teile.maengel.push({ zeile: i, text: `Überschrift «${titel}»: Auf dieser Ebene sind nur ${reihenfolge.map((r) => `«## ${r}»`).join(', ')} erlaubt. Zwischentitel mit «###» schreiben.` });
      else if (gefunden.includes(titel)) teile.maengel.push({ zeile: i, text: `Überschrift «${titel}» kommt doppelt vor.` });
      else {
        gefunden.push(titel);
        aktuell = teil;
        return;
      }
    }
    if (aktuell) teile[aktuell] += `${zeile}\n`;
    else if (zeile.trim() && !titel) teile.maengel.push({ zeile: i, text: 'Text vor der Überschrift «## Merksatz» wird nicht angezeigt.' });
  });
  for (const titel of reihenfolge) {
    if (!gefunden.includes(titel)) teile.maengel.push({ zeile: 0, text: `Abschnitt «## ${titel}» fehlt.` });
    else if (!teile[TEILE[titel]!].trim()) teile.maengel.push({ zeile: 0, text: `Abschnitt «## ${titel}» ist leer.` });
  }
  if (gefunden.join() !== reihenfolge.filter((r) => gefunden.includes(r)).join()) {
    teile.maengel.push({ zeile: 0, text: `Reihenfolge der Abschnitte: ${reihenfolge.join(', ')}.` });
  }
  return teile;
}
