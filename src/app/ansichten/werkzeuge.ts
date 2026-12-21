import { exportiere, leseExport } from '../../fortschritt/modell.ts';
import { lernweg, STUFEN } from '../../fortschritt/weg.ts';
import { fortschritt, inhalt, knopf, speicher, type Ansicht } from '../bausteine.ts';
import { ausHtml, h, ohneFormat, type Kind } from '../dom.ts';
import { suche, suchwoerter, vereinfache, type SuchEintrag } from '../suche.ts';

let index: SuchEintrag[] | null = null;
function suchIndex(): SuchEintrag[] {
  const ausText = (...teile: string[]) => ohneFormat(teile.join(' ')).replace(/\s*\[Q\d[^\]]*\]/g, '').replace(/\s+/g, ' ').trim();
  const ausLektion = (html: string) => (ausHtml(html.replace(/<(p|li|t[dh]|h\d|strong|figcaption|\/strong)\b/g, ' <$1')).textContent ?? '');
  index ??= inhalt.kapitel.flatMap((k) => {
    const basis = `#/kapitel/${k.id}`;
    return [
      { titel: k.titel, ort: 'Kapitel', pfad: basis, text: ausText(k.beschreibung, ...k.lernziele.map((z) => z.text), ...k.geraete.map((g) => `${g.name} ${g.wozu}`)) },
      ...k.lektionen.map((l) => ({ titel: l.titel, ort: `Lektion, ${STUFEN[l.stufe]}`, pfad: `${basis}/lektion/${l.id}`, text: ausText(...[l.merksatz, l.erklaerung, l.profiwissen].map(ausLektion)) })),
      ...k.rezepte.map((r) => ({
        titel: r.titel, ort: `Rezept, ${STUFEN[r.stufe]}`, pfad: `${basis}/rezept/${r.id}`,
        text: ausText(r.beschreibung, ...r.zutaten.map((z) => z.name), ...r.schritte.flatMap((s) => [s.titel, s.text, s.warum]), ...r.unterschiede_produktion,
          r.profitipp, r.haltbarkeit.dauer, r.haltbarkeit.kuehlung, r.resteverwertung, r.anrichten, ...Object.values(r.geschmack), ...r.allergene, ...r.geraete),
      })),
      ...k.fehler.map((f) => ({ titel: ohneFormat(f.fehlerbild), ort: `Fehlerdiagnose, ${f.produkt}`, pfad: `${basis}/fehler/${f.stufe}`, text: ausText(f.ursache, f.rettung, f.vorbeugung) })),
      ...k.praxis.map((p) => ({ titel: p.titel, ort: `Praxis, ${STUFEN[p.stufe]}`, pfad: `${basis}/praxis/${p.id}`, text: ausText(p.ziel, ...p.checkliste, ...p.kriterien) })),
    ];
  });
  return index;
}

function markiere(text: string, woerter: string[]): Kind[] {
  const einfach = vereinfache(text);
  const teile: Kind[] = [];
  let i = 0;
  while (i < text.length) {
    let von = -1;
    let laenge = 0;
    for (const w of woerter) {
      const s = einfach.indexOf(w, i);
      if (s >= 0 && (von < 0 || s < von || (s === von && w.length > laenge))) { von = s; laenge = w.length; }
    }
    if (von < 0) break;
    teile.push(text.slice(i, von), h('mark', {}, text.slice(von, von + laenge)));
    i = von + laenge;
  }
  teile.push(text.slice(i));
  return teile;
}

export function suchAnsicht(anfrage: string): Ansicht {
  const treffer = h('ul', {});
  const anzahl = h('p', { role: 'status' });
  const zeige = () => {
    const wert = feld.value;
    const liste = suche(suchIndex(), wert);
    const woerter = suchwoerter(wert);
    anzahl.textContent = !woerter.length ? '' : liste.length ? `${liste.length} Treffer` : 'Keine Treffer. Versuche ein kürzeres Wort.';
    treffer.hidden = !liste.length;
    treffer.replaceChildren(...liste.map((t) => h('li', {}, h('a', { href: t.pfad }, markiere(t.titel, woerter)), h('p', {}, h('small', {}, `${t.ort}. `, markiere(t.auszug, woerter))))));
    // Die Anfrage steht in der Adresse, damit «Zurück» wieder zu den Treffern führt.
    history.replaceState(history.state, '', woerter.length ? `#/suche?q=${encodeURIComponent(wert)}` : '#/suche');
  };
  const feld = h('input', { id: 'suchfeld', type: 'search', value: anfrage, placeholder: 'Begriff eingeben', autocomplete: 'off', oninput: () => zeige() });
  return {
    titel: 'Suche',
    elemente: [h('h1', {}, 'Suche'), h('div', { class: 'suche', role: 'search' }, h('label', { for: 'suchfeld' }, 'Suche im Buch'), feld, anzahl, treffer)],
    nachher: () => { zeige(); feld.focus({ preventScroll: true }); },
  };
}

export function fortschrittAnsicht(): Ansicht {
  const meldung = h('p', { role: 'status' });
  const uebersicht = h('div', {});
  const zeichne = () => uebersicht.replaceChildren(...inhalt.kapitel.map((k) => {
    const weg = lernweg(k, speicher.eintraege);
    return h('section', {}, h('h2', {}, h('a', { href: `#/kapitel/${k.id}` }, k.titel)), fortschritt(weg.filter((s) => s.fertig).length, weg.length));
  }));
  zeichne();
  const datei = h('input', {
    type: 'file', accept: '.json,application/json', hidden: true, id: 'import-datei',
    onchange: async () => {
      const gewaehlt = datei.files?.[0];
      datei.value = '';
      if (!gewaehlt) return;
      try {
        const neu = await speicher.uebernehme(leseExport(await gewaehlt.text()));
        meldung.textContent = neu ? `Import fertig: ${neu} ${neu === 1 ? 'Eintrag' : 'Einträge'} übernommen.` : 'Import fertig: Dieser Stand war schon vorhanden.';
        zeichne();
      } catch (e) {
        meldung.textContent = `Import nicht möglich. ${(e as Error).message}`;
      }
    },
  });
  return {
    titel: 'Fortschritt',
    elemente: [h('article', { class: 'kapitel' },
      h('h1', {}, 'Fortschritt'),
      uebersicht,
      h('h2', {}, 'Sichern und übertragen'),
      h('p', {}, 'Der Fortschritt liegt nur auf diesem Gerät. Sichere ihn als Datei, um ihn zu behalten oder auf ein anderes Gerät zu übertragen. Beim Einlesen gilt je Eintrag der neuere Stand.'),
      h('p', { class: 'knopf-reihe' },
        knopf('Als Datei sichern', () => {
          const url = URL.createObjectURL(new Blob([exportiere(speicher.eintraege)], { type: 'application/json' }));
          h('a', { href: url, download: `patisserie-fortschritt-${new Date().toISOString().slice(0, 10)}.json` }).click();
          window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
          meldung.textContent = `${Object.keys(speicher.eintraege).length} Einträge gesichert.`;
        }, 'primaer'),
        knopf('Aus Datei einlesen', () => datei.click()), datei),
      meldung)],
  };
}
