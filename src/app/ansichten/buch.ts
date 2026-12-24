import type { Kapitel, Lektion, Mengen, Rezept } from '../../inhalt/typen.ts';
import { BLOOM_GRENZEN, BLOOM_SORTEN, GELATINE_QUELLE, leseBloom, rechneUm } from '../../inhalt/gelatine.ts';
import { formatZahl, sprache, t } from '../../sprache/index.ts';
import {
  abschnitt, abzeichen, allergen, belege, blaettern, brotkrumen, erledigtKnopf, fortschritt, hinweis, inhalt, knopf, merke, quellenListe, quellenVon, stufe,
  textSprache, unuebersetzt, video, wegVon,
  type Ansicht,
} from '../bausteine.ts';
import { reglerTeil } from './interaktiv.ts';
import { absaetze, ausHtml, h, haenge, quellenVerweis, zeile } from '../dom.ts';
import { TESTSEITE } from '../../testseite.ts';

const gramm = (n: number | null) => (n === null ? '–' : `${formatZahl(n)}\u00a0g`);

export function verzeichnis(): Ansicht {
  const karte = (titel: string, id: string | null) => {
    const k = inhalt.kapitel.find((x) => x.id === id);
    if (!k) return h('article', { class: 'kapitel-karte' }, h('h3', {}, titel), h('p', { class: 'folgt' }, t.folgt));
    const weg = wegVon(k);
    return h('article', { class: 'kapitel-karte' },
      h('h3', {}, h('a', { href: `#/kapitel/${k.id}` }, titel)),
      k.beschreibung && h('p', {}, zeile(k.beschreibung, k.id)),
      weg.length ? fortschritt(weg.filter((s) => s.fertig).length, weg.length) : h('p', { class: 'folgt' }, t.inhalteFolgen));
  };
  return {
    titel: t.verzeichnis,
    elemente: [
      h('h1', {}, t.verzeichnis),
      !inhalt.bereiche.length && h('p', {}, t.keineInhalte),
      inhalt.bereiche.map((b) => h('section', { class: 'bereich' },
        h('h2', {}, b.titel), h('ul', {}, b.eintraege.map((e) => h('li', {}, karte(e.titel, e.kapitel)))))),
      h('p', {}, h('a', { href: '#/lizenzen' }, t.lizenzen)),
    ],
  };
}

export function kapitelAnsicht(k: Kapitel): Ansicht {
  const weg = wegVon(k);
  const naechster = weg.find((s) => !s.fertig);
  const fertig = weg.filter((s) => s.fertig).length;
  return {
    titel: k.titel,
    elemente: [
      h('article', { class: 'kapitel' }, brotkrumen(),
        h('h1', {}, k.titel),
        unuebersetzt(k),
        absaetze(k.beschreibung, k.id),
        weg.length > 0 && fortschritt(fertig, weg.length),
        naechster && h('p', {}, h('a', { class: 'knopf', 'data-variante': 'primaer', href: naechster.pfad }, (fertig ? t.weiter : t.beginnen)(naechster.titel))),
        !weg.length && h('p', { class: 'folgt' }, t.kapitelFolgt),
        weg.length > 0 && h('p', {}, t.reihenfolge),
        k.geraete.length > 0 && [h('h2', {}, t.geraete), h('ul', {}, k.geraete.map((g) => h('li', {}, g.name, g.wozu && [': ', zeile(g.wozu, k.id)])))],
        ([1, 2, 3] as const).map((s) => {
          const ziele = k.lernziele.filter((z) => z.stufe === s);
          const schritte = weg.filter((x) => x.stufe === s);
          return (ziele.length > 0 || schritte.length > 0) && [
            h('h2', {}, t.stufe(s)),
            stufe(s),
            ziele.length > 0 && [h('h3', {}, t.lernziele), h('ul', {}, ziele.map((z) => h('li', {}, zeile(z.text, k.id))))],
            schritte.length > 0 && h('nav', { class: 'inhaltsverzeichnis', 'aria-label': t.inhaltDerStufe(t.stufen[s]) },
              h('ol', {}, schritte.map((x) => h('li', {}, h('a', { href: x.pfad },
                h('span', {}, `${t.arten[x.art]}: ${x.titel}`),
                x.unuebersetzt && h('span', { class: 'uebersetzung-fehlt' }, t.nichtUebersetzt), x.fertig && h('span', { class: 'erledigt' }, t.erledigt)))))),
            k.pruefung.filter((p) => p.stufe === s).slice(0, 1).map((p) => abzeichen(k, p)),
          ];
        }),
        quellenVon(k).length > 0 && [h('h2', {}, t.quellen), h('p', {}, h('a', { href: `#/kapitel/${k.id}/quellen` }, t.quellenDesKapitels))]),
    ],
  };
}

export function lektionAnsicht(k: Kapitel, l: Lektion): Ansicht {
  const pfad = `#/kapitel/${k.id}/lektion/${l.id}`;
  const ziele = k.lernziele.filter((z) => l.lernziele.includes(z.id));
  const regler = l.regler.map((id) => k.regler.find((r) => r.id === id)).filter((r) => r !== undefined);
  const quellen = [...new Set([...l.quellen, ...regler.flatMap((r) => r.quellen)])];
  const offen = merke('offen', () => new Set<string>());
  const tiefe = (teil: 'erklaerung' | 'profiwissen') => l[teil] && h('details', {
    class: 'tiefe', lang: textSprache(l), open: offen.has(teil),
    ontoggle: (e) => { if ((e.target as HTMLDetailsElement).open) offen.add(teil); else offen.delete(teil); },
  }, h('summary', { lang: sprache }, t[teil]), ausHtml(l[teil]));
  return {
    titel: l.titel,
    elemente: [
      h('article', { class: 'lektion' }, brotkrumen(k),
        stufe(l.stufe),
        h('h1', { lang: textSprache(l) }, l.titel),
        unuebersetzt(l),
        ziele.length > 0 && [h('h2', {}, t.lernziele), h('ul', {}, ziele.map((z) => h('li', {}, zeile(z.text, k.id))))],
        l.merksatz && h('div', { class: 'merksatz', lang: textSprache(l) }, ausHtml(l.merksatz)),
        tiefe('erklaerung'),
        regler.map((r) => reglerTeil(k, r)),
        tiefe('profiwissen'),
        l.videos.map(video),
        quellen.length > 0 && [h('h2', {}, t.quellen), quellenListe(quellen)],
        h('p', {}, erledigtKnopf(k, `lektion/${l.id}`)),
        blaettern(k, pfad)),
    ],
  };
}

/** Gilt für alle Rezepte, bis die App geschlossen wird. */
let menge: keyof Mengen = 'uebung';

const GELATINE_SCHLUESSEL = 'patisserie-lernapp-gelatine';
type GelatineWahl = 'rezept' | keyof typeof BLOOM_SORTEN | 'anderer';
/** Gilt für alle Rezepte und bleibt auf dem Gerät gespeichert. */
const gelatine: { wahl: GelatineWahl; wert: string } = { wahl: 'rezept', wert: '' };
try {
  const alt: unknown = JSON.parse(localStorage.getItem(GELATINE_SCHLUESSEL) ?? 'null');
  if (alt && typeof alt === 'object' && 'wahl' in alt && 'wert' in alt && typeof alt.wert === 'string'
    && ['rezept', 'anderer', ...Object.keys(BLOOM_SORTEN)].includes(alt.wahl as string)) Object.assign(gelatine, { wahl: alt.wahl, wert: alt.wert });
} catch { /* Vorgabe «wie im Rezept» */ }
const eigenerBloom = () =>
  gelatine.wahl === 'rezept' ? null : gelatine.wahl === 'anderer' ? leseBloom(gelatine.wert) : BLOOM_SORTEN[gelatine.wahl];

function gelatineWahl(k: Kapitel, zeichneNeu: () => void): HTMLElement {
  const g = t.gelatine;
  const meldung = h('p', { role: 'status' });
  const feld = h('input', {
    id: 'bloom-wert', type: 'number', inputmode: 'numeric', min: BLOOM_GRENZEN.min, max: BLOOM_GRENZEN.max, value: gelatine.wert,
    oninput: () => { gelatine.wert = feld.value; aktualisiere(); },
  });
  const eingabe = h('p', {}, h('label', { for: 'bloom-wert' }, `${g.bloomWert} `), feld);
  const option = (wert: GelatineWahl, text: string) => h('option', { value: wert, selected: wert === gelatine.wahl }, text);
  const auswahl = h('select', {
    id: 'gelatine', onchange: () => { gelatine.wahl = auswahl.value as GelatineWahl; aktualisiere(); if (gelatine.wahl === 'anderer') feld.focus(); },
  }, option('rezept', g.wieImRezept),
  (Object.keys(BLOOM_SORTEN) as (keyof typeof BLOOM_SORTEN)[]).map((s) => option(s, `${g.sorten[s]} ${BLOOM_SORTEN[s]}`)),
  option('anderer', g.anderer));
  const zeichneStand = () => {
    const ungueltig = gelatine.wahl === 'anderer' && eigenerBloom() === null;
    eingabe.hidden = gelatine.wahl !== 'anderer';
    feld.setAttribute('aria-invalid', String(ungueltig));
    meldung.textContent = ungueltig ? g.ungueltig(BLOOM_GRENZEN.min, BLOOM_GRENZEN.max) : '';
    meldung.hidden = !ungueltig;
  };
  const aktualisiere = () => {
    try { localStorage.setItem(GELATINE_SCHLUESSEL, JSON.stringify(gelatine)); } catch { /* gilt dann bis zum Schliessen */ }
    zeichneStand();
    zeichneNeu();
  };
  zeichneStand();
  return h('div', { class: 'gelatine-wahl' },
    h('p', {}, h('label', { for: 'gelatine' }, `${g.deine} `), auswahl), eingabe, meldung,
    h('p', {}, h('small', {}, `${g.hinweis} `, quellenVerweis([GELATINE_QUELLE], k.id))));
}

function zutatenTeil(r: Rezept, k: Kapitel): HTMLElement {
  const summeVon = (werte: (number | null)[]) => (werte.includes(null) ? null : werte.reduce<number>((n, w) => n + (w ?? 0), 0));
  const zelle = (neu: number | null, alt: number | null, umgerechnet: boolean) => h('td', { class: umgerechnet && 'umgerechnet' }, gramm(neu),
    umgerechnet && h('div', {}, h('small', {}, `${t.gelatine.imRezept}: ${gramm(alt)}`)));
  const vermerk = (text: string) => h('div', { class: 'umrechnung' }, h('small', {}, text));

  const tabelle = () => {
    const eigen = eigenerBloom();
    const zeilen = rechneUm(r.zutaten, menge, eigen);
    return h('table', { class: 'zutaten-tabelle' },
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, t.zutat), h('th', { scope: 'col' }, t.mengen[menge]))),
      [...new Set(r.zutaten.map((z) => z.gruppe))].map((g) => h('tbody', {},
        g && h('tr', {}, h('th', { colspan: 2, scope: 'rowgroup' }, h('strong', {}, g))),
        zeilen.filter((z) => z.zutat.gruppe === g).map(({ zutat, menge: neu, von }) => h('tr', {},
          h('th', { scope: 'row' }, von !== null && zutat.bloom !== null ? t.gelatine.name(formatZahl(eigen!)) : zutat.name,
            von !== null && vermerk(zutat.bloom !== null ? t.gelatine.vermerk(zutat.name, formatZahl(von)) : t.gelatine.umgerechnet(formatZahl(von), formatZahl(eigen!))),
            zutat.hinweis && h('div', {}, h('small', {}, zeile(zutat.hinweis, k.id)))),
          zelle(neu, zutat[menge], von !== null))))),
      h('tfoot', {}, h('tr', {},
        h('th', { scope: 'row' }, t.total, zeilen.some((z) => z.von !== null) && vermerk(t.gelatine.totalUmgerechnet)),
        zelle(summeVon(zeilen.map((z) => z.menge)), summeVon(r.zutaten.map((z) => z[menge])), zeilen.some((z) => z.von !== null)))));
  };
  const ergibt = h('p', {});
  const zeichne = () => {
    for (const [m, b] of tasten) b.setAttribute('aria-pressed', String(m === menge));
    const zeilen = rechneUm(r.zutaten, menge, eigenerBloom());
    const umgerechnet = zeilen.some((z) => z.von !== null);
    ergibt.replaceChildren();
    haenge(ergibt, [`${umgerechnet ? t.gelatine.ergibtOriginal : t.ergibt}: ${r.ergibt[menge]}`,
      umgerechnet && [h('br'), t.gelatine.totalBeachten(gramm(summeVon(zeilen.map((z) => z.menge))))]]);
    ergibt.hidden = !r.ergibt[menge];
    rahmen.querySelector('table')?.replaceWith(tabelle());
  };
  const tasten = (['uebung', 'produktion'] as const).map((m) => [m, knopf(t.mengen[m], () => { menge = m; zeichne(); })] as const);
  const rahmen = h('div', {},
    h('div', { class: 'mengen-wahl knopf-reihe', role: 'group', 'aria-label': t.mengeWaehlen }, tasten.map(([, b]) => b)),
    ergibt,
    r.zutaten.some((z) => z.bloom !== null) && gelatineWahl(k, () => zeichne()),
    h('table'));
  zeichne();
  return rahmen;
}

export function rezeptAnsicht(k: Kapitel, r: Rezept): Ansicht {
  const pfad = `#/kapitel/${k.id}/rezept/${r.id}`;
  const g = r.geschmack;
  const geschmack = (Object.keys(g) as (keyof typeof g)[]).filter((name) => g[name]);
  const liste = (titel: string, eintraege: string[]) =>
    eintraege.length > 0 && [h('h3', {}, titel), h('ul', {}, eintraege.map((e) => h('li', {}, zeile(e, k.id))))];
  return {
    titel: r.titel,
    elemente: [
      h('article', { class: 'rezept' }, brotkrumen(k),
        stufe(r.stufe),
        h('h1', { lang: textSprache(r) }, r.titel),
        unuebersetzt(r),
        r.status !== 'freigegeben' && hinweis('entwurf', h('p', {}, t.entwurf)),
        absaetze(r.beschreibung, k.id),
        zutatenTeil(r, k),
        h('p', {}, h('strong', {}, `${t.allergene}: `), r.allergene.length ? r.allergene.map(allergen).join(', ') : t.keineAllergene),
        liste(t.geraete, r.geraete),
        r.schritte.length > 0 && [h('h3', {}, t.zubereitung), h('ol', {}, r.schritte.map((s) => h('li', { class: 'rezept-schritt' },
          s.titel && h('p', {}, h('strong', {}, s.titel)), absaetze(s.text, k.id),
          s.warum && h('div', { class: 'warum' }, h('strong', {}, t.warum), absaetze(s.warum, k.id)))))],
        liste(t.unterschiede, r.unterschiede_produktion),
        r.profitipp && hinweis('tipp', absaetze(r.profitipp, k.id)),
        hinweis('hygiene',
          h('p', {}, h('strong', {}, t.haltbarkeit)),
          r.haltbarkeit.status !== 'belegt' && h('p', {}, t.haltbarkeitOffen),
          r.haltbarkeit.dauer && absaetze(r.haltbarkeit.dauer, k.id),
          r.haltbarkeit.kuehlung && absaetze(r.haltbarkeit.kuehlung, k.id),
          belege(r.haltbarkeit.quellen, k.id, r.haltbarkeit.dauer, r.haltbarkeit.kuehlung)),
        abschnitt(t.resteverwertung, r.resteverwertung, k.id),
        abschnitt(t.anrichten, r.anrichten, k.id),
        r.bilder.map((datei) => {
          const b = k.bilder.find((x) => x.datei === datei);
          return b && h('figure', { class: 'schema-bild' }, h('img', { src: b.datei, alt: b.alt }),
            h('figcaption', {}, `${t.bild}: ${b.urheber}, ${b.lizenz}, `, h('a', { href: b.link, target: '_blank', rel: 'noopener' }, t.original)));
        }),
        geschmack.length > 0 && [h('h3', {}, t.geschmack), h('dl', { class: 'geschmack' }, geschmack.map((name) => [h('dt', {}, t.geschmacksarten[name]), h('dd', {}, zeile(g[name], k.id))]))],
        r.videos.map(video),
        r.quellen.length > 0 && [h('h3', {}, t.quellen), quellenListe(r.zutaten.some((z) => z.bloom !== null) ? [...new Set([...r.quellen, GELATINE_QUELLE])] : r.quellen)],
        h('p', {}, erledigtKnopf(k, `rezept/${r.id}`)),
        blaettern(k, pfad)),
    ],
  };
}

export function quellenAnsicht(k: Kapitel, id?: string): Ansicht {
  return {
    titel: `${t.quellen}: ${k.titel}`,
    elemente: [h('article', { class: 'kapitel' }, brotkrumen(k), h('h1', {}, t.quellen), quellenListe(quellenVon(k)))],
    nachher: (sprachwechsel) => {
      const ziel = id && !sprachwechsel ? document.getElementById(`quelle-${id}`) : null;
      ziel?.scrollIntoView({ block: 'center' });
      ziel?.focus({ preventScroll: true });
    },
  };
}

const SCHRIFTEN: Record<string, string> = { 'hanken-grotesk': 'Hanken Grotesk', 'source-serif-4': 'Source Serif 4' };
// no-inline: Die Lizenztexte liegen als eigene Dateien in der App, auch ohne Internet.
const LIZENZTEXTE = import.meta.glob<string>('../../styles/schriften/OFL-*.txt', { query: '?url&no-inline', import: 'default', eager: true });

export function lizenzAnsicht(): Ansicht {
  return {
    titel: t.lizenzen,
    elemente: [h('article', { class: 'kapitel' }, brotkrumen(), h('h1', {}, t.lizenzen),
      h('h2', {}, t.fachinhalte), h('p', {}, t.fachinhalteText),
      h('ul', {}, inhalt.kapitel.map((k) => h('li', {}, h('a', { href: `#/kapitel/${k.id}/quellen` }, k.titel)))),
      h('h2', {}, t.schemas), h('p', {}, t.schemasText),
      h('h2', {}, t.schriften), h('p', {}, t.schriftenText),
      h('ul', {}, Object.entries(LIZENZTEXTE).map(([datei, url]) => {
        const name = datei.match(/OFL-(.+)\.txt$/)![1]!;
        return h('li', {}, h('a', { href: TESTSEITE ? 'https://openfontlicense.org/open-font-license-official-text/' : url, target: '_blank', rel: 'noopener' }, `${SCHRIFTEN[name] ?? name}: ${t.lizenztext}`));
      })))],
  };
}
