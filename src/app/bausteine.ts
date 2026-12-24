import inhalte from 'virtual:inhalt';
import { lies } from '../fortschritt/modell.ts';
import { neueAbzeichen } from '../fortschritt/pruefung.ts';
import { Speicher } from '../fortschritt/speicher.ts';
import { lernweg } from '../fortschritt/weg.ts';
import { GELATINE_QUELLE } from '../inhalt/gelatine.ts';
import { ALLERGENE, ALLERGENE_EN } from '../inhalt/schema.ts';
import { nichtGenannt } from '../inhalt/text.ts';
import type { Kapitel, Quelle, Stufe, Stufenpruefung, Uebersetzbar } from '../inhalt/typen.ts';
import { formatDatum, setzeSprache, sprache, t, type Sprache } from '../sprache/index.ts';
import { absaetze, h, quellenVerweis, type Kind } from './dom.ts';
import { TESTSEITE } from '../testseite.ts';

/** Inhalt in der aktuellen Sprache */
export let inhalt = inhalte.de;
export function wechsleSprache(neu: Sprache) {
  setzeSprache(neu);
  inhalt = inhalte[neu];
}
/** Deutsche Fassung des Kapitels. Nach ihr richten sich Schlüssel, die aus Texten bestehen. */
export const haupt = (k: Kapitel) => inhalte.de.kapitel.find((x) => x.id === k.id) ?? k;

export const speicher = new Speicher();
export const wegVon = (k: Kapitel) => lernweg(k, speicher.eintraege, haupt(k));

let seite = new Map<string, unknown>();
/** Zustand der offenen Seite, etwa gegebene Antworten. Er bleibt beim Sprachwechsel und endet mit neueSeite(). */
export function merke<T>(name: string, start: () => T): T {
  if (!seite.has(name)) seite.set(name, start());
  return seite.get(name) as T;
}
export const neueSeite = () => { seite = new Map(); };

/** Eine Ansicht liefert Titel und Elemente; nachher() läuft, sobald sie im Dokument steht. */
export interface Ansicht { titel: string; elemente: Kind[]; nachher?: (sprachwechsel: boolean) => void }

export const stufe = (s: Stufe) => h('span', { class: 'stufe', 'data-stufe': s }, t.stufen[s]);

/** Hinweis, dass hier noch deutscher Text steht */
export const unuebersetzt = (x: Uebersetzbar): Kind =>
  x.unuebersetzt && h('p', { class: 'uebersetzung-fehlt' }, x.unuebersetzt === 'alles' ? t.nichtUebersetzt : t.teilweiseUebersetzt);
/** Sprachangabe für Vorleseprogramme und Silbentrennung, solange nur der deutsche Text da ist */
export const textSprache = (x: Uebersetzbar) => (x.unuebersetzt === 'alles' ? 'de' : null);

export const hinweis = (art: 'tipp' | 'warnung' | 'hygiene' | 'entwurf', ...kinder: Kind[]) =>
  h('div', { class: 'hinweis', 'data-art': art }, h('strong', {}, t.hinweise[art]), kinder);

export const knopf = (text: string, onclick: (e: Event) => void, variante: 'primaer' | 'sekundaer' = 'sekundaer') =>
  h('button', { type: 'button', class: 'knopf', 'data-variante': variante, onclick }, text);

export const brotkrumen = (k?: Kapitel) =>
  h('nav', { class: 'brotkrumen', 'aria-label': t.pfad }, h('ol', {},
    h('li', {}, h('a', { href: '#/' }, t.navigation.inhalt)), k && h('li', {}, h('a', { href: `#/kapitel/${k.id}` }, k.titel))));

export const fortschritt = (fertig: number, total: number) =>
  h('div', { class: 'fortschritt' },
    h('progress', { value: fertig, max: Math.max(total, 1), 'aria-label': t.fortschritt }),
    fertig === 0 ? t.nichtBegonnen : t.schritteErledigt(fertig, total));

/** «Weiter» zum Schritt, der im empfohlenen Weg auf die aktuelle Seite folgt. */
export function blaettern(k: Kapitel, pfad: string): Kind {
  const weg = wegVon(k);
  const hier = weg.findIndex((s) => s.pfad === pfad);
  const naechster = hier >= 0 ? weg[hier + 1] : undefined;
  return h('nav', { class: 'blaettern knopf-reihe', 'aria-label': t.empfohlenerWeg },
    naechster
      ? h('a', { class: 'knopf', 'data-variante': 'primaer', href: naechster.pfad }, t.weiter(naechster.titel))
      : h('a', { class: 'knopf', 'data-variante': 'primaer', href: `#/kapitel/${k.id}` }, t.zurUebersicht));
}

/** Vergibt fällige Abzeichen und liefert die Kennungen ihrer Prüfungen. */
export function vergibAbzeichen(k: Kapitel): string[] {
  const neu = neueAbzeichen(haupt(k), speicher.eintraege).map((p) => p.id);
  for (const id of neu) void speicher.setze('abzeichen', k.id, id, { am: new Date().toISOString() });
  return neu;
}

export function abzeichen(k: Kapitel, p: Stufenpruefung): HTMLElement {
  const stand = lies(speicher.eintraege, 'abzeichen', k.id, p.id);
  return h('div', { class: `abzeichen ${stand ? 'erreicht' : 'offen'}`, 'data-stufe': p.stufe },
    h('img', { src: `schemas/abzeichen-${p.stufe}${stand ? '' : '-offen'}.svg`, alt: '', width: 96, height: 96 }),
    h('div', { class: 'abzeichen-text' }, h('strong', {}, t.pruefung.abzeichen(t.stufen[p.stufe])),
      h('span', {}, stand ? t.pruefung.erreichtAm(formatDatum(new Date(stand.am), true)) : t.pruefung.nochOffen)));
}

export function erledigtKnopf(k: Kapitel, id: string): HTMLElement {
  const ist = () => lies(speicher.eintraege, 'erledigt', k.id, id)?.ja === true;
  const el = knopf('', () => {
    void speicher.setze('erledigt', k.id, id, { am: new Date().toISOString(), ja: !ist() });
    zeichne();
  });
  const zeichne = () => {
    el.setAttribute('aria-pressed', String(ist()));
    el.textContent = ist() ? `${t.erledigt} ✓` : t.alsErledigt;
  };
  zeichne();
  return el;
}

export function video(id: string): Kind {
  const v = inhalt.videos[id];
  if (!v) return null;
  const geladen = merke('videos', () => new Set<string>());
  const angaben = [v.kanal, v.sprache, v.dauer].filter(Boolean).join(', ');
  const hinweisText = h('p', { role: 'status' }, `${angaben ? `${angaben}. ` : ''}${TESTSEITE ? t.videoExtern : t.videoHinweis}`);
  if (TESTSEITE) {
    return h('div', { class: 'video-rahmen' },
      h('a', { class: 'knopf', href: `https://www.youtube.com/watch?v=${v.youtube}&cc_load_policy=1&cc_lang_pref=en`, target: '_blank', rel: 'noopener' }, t.videoOeffnen(v.titel)),
      hinweisText);
  }
  const einbettung = () => h('iframe', {
    src: `https://www.youtube-nocookie.com/embed/${v.youtube}?rel=0&cc_load_policy=1&cc_lang_pref=en`,
    title: v.titel,
    allow: 'encrypted-media; picture-in-picture; fullscreen',
    allowfullscreen: true,
    referrerpolicy: 'strict-origin-when-cross-origin',
  });
  const rahmen = h('div', { class: 'video-rahmen' },
    geladen.has(id) ? einbettung() : h('button', {
      type: 'button',
      onclick: () => {
        if (!navigator.onLine) {
          hinweisText.textContent = t.videoOffline;
          return;
        }
        geladen.add(id);
        rahmen.firstElementChild!.replaceWith(einbettung());
      },
    }, t.videoLaden(v.titel)),
    hinweisText);
  return rahmen;
}

const quelleText = (id: string, q: Quelle | undefined): Kind[] => [
  h('strong', {}, id), ' ',
  q ? (q.deutsch?.includes('text') ? h('span', { lang: 'de' }, q.text) : q.text || t.quelleOhneTitel) : t.quelleFehlt,
  q && !q.freigegeben && ` (${t.quelleNichtFrei})`,
  q?.links[0] && ['. ', h('a', { href: q.links[0], target: '_blank', rel: 'noopener' }, t.quelleOeffnen)],
  q?.rechte && h('p', {}, q.deutsch?.includes('rechte') ? [`${t.rechteDeutsch}: `, h('span', { lang: 'de' }, q.rechte)] : `${t.rechte}: ${q.rechte}`,
    /\bCC BY 4\.0/.test(q.rechte) && ['. ', h('a', { href: 'https://creativecommons.org/licenses/by/4.0/', target: '_blank', rel: 'noopener' }, t.lizenztext)]),
  q?.nennung && !q.rechte.includes(q.nennung) && h('p', {}, `${t.namensnennung}: `, h('span', { lang: 'en' }, q.nennung)),
];
export const quellenListe = (ids: string[]) =>
  h('ul', { class: 'quellen-liste' }, ids.map((id) => h('li', { id: `quelle-${id}`, tabindex: -1 }, quelleText(id, inhalt.quellen[id]))));

/** Alle Quellen-IDs, die irgendwo im Kapitel vorkommen. */
export const quellenVon = (teil: unknown): string[] => {
  const text = JSON.stringify(teil);
  const ids = [...text.matchAll(/"quellen":\[([^\]]*)\]|\/quellen\/(Q\d+[a-z]*)|\[(Q\d+[a-z]*(?:\s*,\s*Q\d+[a-z]*)*)\]/g)]
    .flatMap((x) => (x[1] ?? x[2] ?? x[3] ?? '').match(/Q\d+[a-z]*/g) ?? []);
  if (/"bloom":\d/.test(text)) ids.push(GELATINE_QUELLE);
  return [...new Set(ids)].sort((a, b) => a.localeCompare(b, 'de', { numeric: true }));
};

/** Allergengruppen stehen immer in der gewählten Sprache da, auch wenn die Übersetzung des Rezepts fehlt. */
export const allergen = (name: string) =>
  sprache === 'de' ? name : ALLERGENE.reduce<string>((s, gruppe, i) => (s === gruppe || s.startsWith(`${gruppe} (`) ? s.replace(gruppe, ALLERGENE_EN[i]!) : s), name);

/** Quellenangabe am Ende eines Abschnitts, ohne die IDs, die schon in seinen Texten stehen. */
export const belege = (ids: string[], kapitel: string, ...texte: string[]): Kind => {
  const uebrig = nichtGenannt(ids, ...texte);
  return uebrig.length > 0 && h('p', {}, quellenVerweis(uebrig, kapitel));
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
