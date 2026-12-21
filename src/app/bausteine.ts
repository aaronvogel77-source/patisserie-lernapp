import inhalt from 'virtual:inhalt';
import { lernweg, STUFEN } from '../fortschritt/weg.ts';
import { lies } from '../fortschritt/modell.ts';
import { Speicher } from '../fortschritt/speicher.ts';
import type { Kapitel, Quelle, Stufe } from '../inhalt/typen.ts';
import { absaetze, h, type Kind } from './dom.ts';

export { inhalt };
export const speicher = new Speicher();

/** Eine Ansicht liefert Titel und Elemente; nachher() läuft, sobald sie im Dokument steht. */
export interface Ansicht { titel: string; elemente: Kind[]; nachher?: () => void }

export const stufe = (s: Stufe) => h('span', { class: 'stufe', 'data-stufe': s }, STUFEN[s]);

const HINWEIS_WORT = { tipp: 'Tipp', warnung: 'Achtung', hygiene: 'Hygiene', entwurf: 'Entwurf' };
export const hinweis = (art: keyof typeof HINWEIS_WORT, ...kinder: Kind[]) =>
  h('div', { class: 'hinweis', 'data-art': art }, h('strong', {}, HINWEIS_WORT[art]), kinder);

export const knopf = (text: string, onclick: (e: Event) => void, variante: 'primaer' | 'sekundaer' = 'sekundaer') =>
  h('button', { type: 'button', class: 'knopf', 'data-variante': variante, onclick }, text);

export const brotkrumen = (k?: Kapitel) =>
  h('nav', { class: 'brotkrumen', 'aria-label': 'Pfad' }, h('ol', {},
    h('li', {}, h('a', { href: '#/' }, 'Inhalt')), k && h('li', {}, h('a', { href: `#/kapitel/${k.id}` }, k.titel))));

export const fortschritt = (fertig: number, total: number) =>
  h('div', { class: 'fortschritt' },
    h('progress', { value: fertig, max: Math.max(total, 1), 'aria-label': 'Fortschritt' }),
    fertig === 0 ? 'Noch nicht begonnen' : `${fertig} von ${total} Schritten erledigt`);

/** «Weiter» zum Schritt, der im empfohlenen Weg auf die aktuelle Seite folgt. */
export function blaettern(k: Kapitel, pfad: string): Kind {
  const weg = lernweg(k, speicher.eintraege);
  const hier = weg.findIndex((s) => s.pfad === pfad);
  const naechster = hier >= 0 ? weg[hier + 1] : undefined;
  return h('nav', { class: 'blaettern knopf-reihe', 'aria-label': 'Empfohlener Weg' },
    naechster
      ? h('a', { class: 'knopf', 'data-variante': 'primaer', href: naechster.pfad }, `Weiter: ${naechster.titel}`)
      : h('a', { class: 'knopf', 'data-variante': 'primaer', href: `#/kapitel/${k.id}` }, 'Zur Kapitelübersicht'));
}

export function erledigtKnopf(k: Kapitel, id: string): HTMLElement {
  const ist = () => lies(speicher.eintraege, 'erledigt', k.id, id)?.ja === true;
  const el = knopf('', () => {
    void speicher.setze('erledigt', k.id, id, { am: new Date().toISOString(), ja: !ist() });
    zeichne();
  });
  const zeichne = () => {
    el.setAttribute('aria-pressed', String(ist()));
    el.textContent = ist() ? 'Erledigt ✓' : 'Als erledigt markieren';
  };
  zeichne();
  return el;
}

export function video(id: string): Kind {
  const v = inhalt.videos[id];
  if (!v) return null;
  const angaben = [v.kanal, v.sprache, v.dauer].filter(Boolean).join(', ');
  const hinweisText = h('p', { role: 'status' }, `${angaben ? `${angaben}. ` : ''}Das Video kommt von YouTube und braucht Internet.`);
  const rahmen = h('div', { class: 'video-rahmen' },
    h('button', {
      type: 'button',
      onclick: () => {
        if (!navigator.onLine) {
          hinweisText.textContent = 'Kein Internet. Das Video lässt sich erst mit Verbindung laden.';
          return;
        }
        rahmen.firstElementChild!.replaceWith(h('iframe', {
          src: `https://www.youtube-nocookie.com/embed/${v.youtube}?rel=0`,
          title: v.titel,
          allow: 'encrypted-media; picture-in-picture; fullscreen',
          allowfullscreen: true,
          referrerpolicy: 'strict-origin-when-cross-origin',
        }));
      },
    }, `Video laden: ${v.titel}`),
    hinweisText);
  return rahmen;
}

const quelleText = (id: string, q: Quelle | undefined): Kind[] => [
  h('strong', {}, id), ' ',
  q ? q.text || 'Ohne Titel' : 'Nicht in der Quellenliste.',
  q && !q.freigegeben && ' (nicht freigegeben)',
  q?.links[0] && ['. ', h('a', { href: q.links[0], target: '_blank', rel: 'noopener' }, 'Quelle öffnen')],
  q?.rechte && h('p', {}, `Rechte: ${q.rechte}`),
];
export const quellenListe = (ids: string[]) =>
  h('ul', { class: 'quellen-liste' }, ids.map((id) => h('li', { id: `quelle-${id}`, tabindex: -1 }, quelleText(id, inhalt.quellen[id]))));

/** Alle Quellen-IDs, die irgendwo im Kapitel vorkommen. */
export const quellenVon = (teil: unknown): string[] => {
  const text = JSON.stringify(teil);
  const ids = [...text.matchAll(/"quellen":\[([^\]]*)\]|\/quellen\/(Q\d+[a-z]*)|\[(Q\d+[a-z]*(?:\s*,\s*Q\d+[a-z]*)*)\]/g)]
    .flatMap((t) => (t[1] ?? t[2] ?? t[3] ?? '').match(/Q\d+[a-z]*/g) ?? []);
  return [...new Set(ids)].sort((a, b) => a.localeCompare(b, 'de', { numeric: true }));
};

export const abschnitt = (titel: string, text: string, kapitel: string): Kind[] =>
  text ? [h('h3', {}, titel), ...absaetze(text, kapitel)] : [];

export function mische<T>(liste: readonly T[]): T[] {
  const neu = [...liste];
  for (let i = neu.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [neu[i], neu[j]] = [neu[j]!, neu[i]!];
  }
  return neu;
}
