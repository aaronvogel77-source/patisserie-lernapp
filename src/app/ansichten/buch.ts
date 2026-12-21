import { lernweg, STUFEN } from '../../fortschritt/weg.ts';
import type { Kapitel, Lektion, Mengen, Rezept } from '../../inhalt/typen.ts';
import {
  abschnitt, blaettern, brotkrumen, erledigtKnopf, fortschritt, hinweis, inhalt, knopf, quellenListe, quellenVon, speicher, stufe, video,
  type Ansicht,
} from '../bausteine.ts';
import { absaetze, ausHtml, h, quellenVerweis, zeile, type Kind } from '../dom.ts';

const zahl = new Intl.NumberFormat('de-CH', { maximumFractionDigits: 2 });
const gramm = (n: number | null) => (n === null ? '–' : `${zahl.format(n)}\u00a0g`);

export function verzeichnis(): Ansicht {
  const karte = (titel: string, id: string | null) => {
    const k = inhalt.kapitel.find((x) => x.id === id);
    if (!k) return h('article', { class: 'kapitel-karte' }, h('h3', {}, titel), h('p', { class: 'folgt' }, 'folgt'));
    const weg = lernweg(k, speicher.eintraege);
    return h('article', { class: 'kapitel-karte' },
      h('h3', {}, h('a', { href: `#/kapitel/${k.id}` }, titel)),
      k.beschreibung && h('p', {}, zeile(k.beschreibung, k.id)),
      weg.length ? fortschritt(weg.filter((s) => s.fertig).length, weg.length) : h('p', { class: 'folgt' }, 'Inhalte folgen'));
  };
  return {
    titel: 'Inhaltsverzeichnis',
    elemente: [
      h('h1', {}, 'Inhaltsverzeichnis'),
      !inhalt.bereiche.length && h('p', {}, 'Es sind noch keine Inhalte vorhanden.'),
      inhalt.bereiche.map((b) => h('section', { class: 'bereich' },
        h('h2', {}, b.titel), h('ul', {}, b.eintraege.map((e) => h('li', {}, karte(e.titel, e.kapitel)))))),
    ],
  };
}

export function kapitelAnsicht(k: Kapitel): Ansicht {
  const weg = lernweg(k, speicher.eintraege);
  const naechster = weg.find((s) => !s.fertig);
  const fertig = weg.filter((s) => s.fertig).length;
  return {
    titel: k.titel,
    elemente: [
      h('article', { class: 'kapitel' }, brotkrumen(),
        h('h1', {}, k.titel),
        absaetze(k.beschreibung, k.id),
        weg.length > 0 && fortschritt(fertig, weg.length),
        naechster && h('p', {}, h('a', { class: 'knopf', 'data-variante': 'primaer', href: naechster.pfad }, `${fertig ? 'Weiter' : 'Beginnen'}: ${naechster.titel}`)),
        !weg.length && h('p', { class: 'folgt' }, 'Die Inhalte dieses Kapitels folgen.'),
        weg.length > 0 && h('p', {}, 'Die Reihenfolge ist eine Empfehlung. Alles ist jederzeit offen.'),
        k.geraete.length > 0 && [h('h2', {}, 'Geräte'), h('ul', {}, k.geraete.map((g) => h('li', {}, g.name, g.wozu && [': ', zeile(g.wozu, k.id)])))],
        ([1, 2, 3] as const).map((s) => {
          const ziele = k.lernziele.filter((z) => z.stufe === s);
          const schritte = weg.filter((x) => x.stufe === s);
          return (ziele.length > 0 || schritte.length > 0) && [
            h('h2', {}, `Stufe ${s}`),
            stufe(s),
            ziele.length > 0 && [h('h3', {}, 'Lernziele'), h('ul', {}, ziele.map((z) => h('li', {}, zeile(z.text, k.id))))],
            schritte.length > 0 && h('nav', { class: 'inhaltsverzeichnis', 'aria-label': `Inhalt der Stufe ${STUFEN[s]}` },
              h('ol', {}, schritte.map((x) => h('li', {}, h('a', { href: x.pfad },
                h('span', {}, `${x.art}: ${x.titel}`), x.fertig && h('span', { class: 'erledigt' }, 'Erledigt')))))),
          ];
        }),
        quellenVon(k).length > 0 && [h('h2', {}, 'Quellen'), h('p', {}, h('a', { href: `#/kapitel/${k.id}/quellen` }, 'Quellen dieses Kapitels'))]),
    ],
  };
}

export function lektionAnsicht(k: Kapitel, l: Lektion): Ansicht {
  const pfad = `#/kapitel/${k.id}/lektion/${l.id}`;
  const ziele = k.lernziele.filter((z) => l.lernziele.includes(z.id));
  const tiefe = (titel: string, html: string) => html && h('details', { class: 'tiefe' }, h('summary', {}, titel), ausHtml(html));
  return {
    titel: l.titel,
    elemente: [
      h('article', { class: 'lektion' }, brotkrumen(k),
        stufe(l.stufe),
        h('h1', {}, l.titel),
        ziele.length > 0 && [h('h2', {}, 'Lernziele'), h('ul', {}, ziele.map((z) => h('li', {}, zeile(z.text, k.id))))],
        l.merksatz && h('div', { class: 'merksatz' }, ausHtml(l.merksatz)),
        tiefe('Erklärung', l.erklaerung),
        tiefe('Profiwissen', l.profiwissen),
        l.videos.map(video),
        l.quellen.length > 0 && [h('h2', {}, 'Quellen'), quellenListe(l.quellen)],
        h('p', {}, erledigtKnopf(k, `lektion/${l.id}`)),
        blaettern(k, pfad)),
    ],
  };
}

/** Gilt für alle Rezepte, bis die App geschlossen wird. */
let menge: keyof Mengen = 'uebung';
const MENGEN = { uebung: 'Übung', produktion: 'Produktion' } as const;

function zutatenTeil(r: Rezept, k: Kapitel): HTMLElement {
  const zeichne = (): Kind[] => {
    const gruppen = [...new Set(r.zutaten.map((z) => z.gruppe))];
    const fehlt = r.zutaten.some((z) => z[menge] === null);
    const summe = r.zutaten.reduce((n, z) => n + (z[menge] ?? 0), 0);
    return [
      h('div', { class: 'mengen-wahl knopf-reihe', role: 'group', 'aria-label': 'Menge wählen' },
        (Object.keys(MENGEN) as (keyof typeof MENGEN)[]).map((m) => {
          const b = knopf(MENGEN[m], () => {
            menge = m;
            rahmen.replaceChildren();
            rahmen.append(...zeichneNeu());
            rahmen.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
          });
          b.setAttribute('aria-pressed', String(m === menge));
          return b;
        })),
      r.ergibt[menge] && h('p', {}, `Ergibt: ${r.ergibt[menge]}`),
      h('table', { class: 'zutaten-tabelle' },
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Zutat'), h('th', { scope: 'col' }, MENGEN[menge]))),
        gruppen.map((g) => h('tbody', {},
          g && h('tr', {}, h('th', { colspan: 2, scope: 'rowgroup' }, h('strong', {}, g))),
          r.zutaten.filter((z) => z.gruppe === g).map((z) => h('tr', {},
            h('th', { scope: 'row' }, z.name, z.hinweis && h('div', {}, h('small', {}, zeile(z.hinweis, k.id)))), h('td', {}, gramm(z[menge])))))),
        h('tfoot', {}, h('tr', {}, h('th', { scope: 'row' }, 'Total'), h('td', {}, gramm(fehlt ? null : summe))))),
    ];
  };
  const zeichneNeu = () => [...h('div', {}, zeichne()).childNodes];
  const rahmen = h('div', {});
  rahmen.append(...zeichneNeu());
  return rahmen;
}

export function rezeptAnsicht(k: Kapitel, r: Rezept): Ansicht {
  const pfad = `#/kapitel/${k.id}/rezept/${r.id}`;
  const g = r.geschmack;
  const geschmack = ([['Säure', g.saeure], ['Süsse', g.suesse], ['Salz', g.salz], ['Bitterkeit', g.bitterkeit], ['Umami', g.umami], ['Schärfe', g.schaerfe], ['Textur', g.textur]] as const)
    .filter(([, wert]) => wert);
  const liste = (titel: string, eintraege: string[]) =>
    eintraege.length > 0 && [h('h3', {}, titel), h('ul', {}, eintraege.map((e) => h('li', {}, zeile(e, k.id))))];
  return {
    titel: r.titel,
    elemente: [
      h('article', { class: 'rezept' }, brotkrumen(k),
        stufe(r.stufe),
        h('h1', {}, r.titel),
        r.status !== 'freigegeben' && hinweis('entwurf', h('p', {}, 'Dieses Rezept ist noch nicht nachgekocht und freigegeben.')),
        absaetze(r.beschreibung, k.id),
        zutatenTeil(r, k),
        h('p', {}, h('strong', {}, 'Allergene: '), r.allergene.length ? r.allergene.join(', ') : 'keine der kennzeichnungspflichtigen Gruppen angegeben'),
        liste('Geräte', r.geraete),
        r.schritte.length > 0 && [h('h3', {}, 'Zubereitung'), h('ol', {}, r.schritte.map((s) => h('li', { class: 'rezept-schritt' },
          s.titel && h('p', {}, h('strong', {}, s.titel)), absaetze(s.text, k.id),
          s.warum && h('div', { class: 'warum' }, h('strong', {}, 'Warum'), absaetze(s.warum, k.id)))))],
        liste('Was sich bei der Produktionsmenge ändert', r.unterschiede_produktion),
        r.profitipp && hinweis('tipp', absaetze(r.profitipp, k.id)),
        hinweis('hygiene',
          h('p', {}, h('strong', {}, 'Haltbarkeit und Kühlung')),
          r.haltbarkeit.status !== 'belegt' && h('p', {}, 'Noch offen: Dafür liegt noch kein Beleg vor. Nicht als Vorgabe verwenden.'),
          r.haltbarkeit.dauer && absaetze(r.haltbarkeit.dauer, k.id),
          r.haltbarkeit.kuehlung && absaetze(r.haltbarkeit.kuehlung, k.id),
          r.haltbarkeit.quellen.length > 0 && h('p', {}, quellenVerweis(r.haltbarkeit.quellen, k.id))),
        abschnitt('Resteverwertung', r.resteverwertung, k.id),
        abschnitt('Anrichten', r.anrichten, k.id),
        r.bilder.map((datei) => {
          const b = k.bilder.find((x) => x.datei === datei);
          return b && h('figure', { class: 'schema-bild' }, h('img', { src: b.datei, alt: b.alt }),
            h('figcaption', {}, `Bild: ${b.urheber}, ${b.lizenz}, `, h('a', { href: b.link, target: '_blank', rel: 'noopener' }, 'Original')));
        }),
        geschmack.length > 0 && [h('h3', {}, 'Geschmack'), h('dl', { class: 'geschmack' }, geschmack.map(([name, wert]) => [h('dt', {}, name), h('dd', {}, zeile(wert, k.id))]))],
        r.videos.map(video),
        r.quellen.length > 0 && [h('h3', {}, 'Quellen'), quellenListe(r.quellen)],
        h('p', {}, erledigtKnopf(k, `rezept/${r.id}`)),
        blaettern(k, pfad)),
    ],
  };
}

export function quellenAnsicht(k: Kapitel, id?: string): Ansicht {
  return {
    titel: `Quellen: ${k.titel}`,
    elemente: [h('article', { class: 'kapitel' }, brotkrumen(k), h('h1', {}, 'Quellen'), quellenListe(quellenVon(k)))],
    nachher: () => {
      const ziel = id ? document.getElementById(`quelle-${id}`) : null;
      ziel?.scrollIntoView({ block: 'center' });
      ziel?.focus({ preventScroll: true });
    },
  };
}
