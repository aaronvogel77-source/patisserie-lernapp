import { exportiere, leseExport } from '../../fortschritt/modell.ts';
import { sprache, t, type Sprache } from '../../sprache/index.ts';
import { abzeichen, allergen, fortschritt, inhalt, knopf, merke, speicher, vergibAbzeichen, wegVon, type Ansicht } from '../bausteine.ts';
import { ausHtml, h, ohneFormat, type Kind } from '../dom.ts';
import { suche, suchmuster, suchwoerter, vereinfache, type SuchEintrag } from '../suche.ts';
import { sichereUeberPlattform, TESTSEITE } from '../../testseite.ts';

const verzeichnisse = new Map<Sprache, SuchEintrag[]>();
function suchIndex(): SuchEintrag[] {
  const vorhanden = verzeichnisse.get(sprache);
  if (vorhanden) return vorhanden;
  const ausText = (...teile: string[]) => ohneFormat(teile.join(' ')).replace(/\s*\[Q\d[^\]]*\]/g, '').replace(/\s+/g, ' ').trim();
  const ausLektion = (html: string) => (ausHtml(html.replace(/<(p|li|t[dh]|h\d|strong|figcaption|\/strong)\b/g, ' <$1')).textContent ?? '');
  const index = inhalt.kapitel.flatMap((k) => {
    const basis = `#/kapitel/${k.id}`;
    return [
      { titel: k.titel, ort: t.kapitel, pfad: basis, text: ausText(k.beschreibung, ...k.lernziele.map((z) => z.text), ...k.geraete.map((g) => `${g.name} ${g.wozu}`)) },
      ...k.lektionen.map((l) => ({ titel: l.titel, ort: `${t.arten.lektion}, ${t.stufen[l.stufe]}`, pfad: `${basis}/lektion/${l.id}`, text: ausText(...[l.merksatz, l.erklaerung, l.profiwissen].map(ausLektion),
        ...k.regler.filter((r) => l.regler.includes(r.id)).flatMap((r) => [r.titel, r.einleitung, ...r.bereiche.flatMap((b) => [b.titel, b.text])])) })),
      ...k.rezepte.map((r) => ({
        titel: r.titel, ort: `${t.arten.rezept}, ${t.stufen[r.stufe]}`, pfad: `${basis}/rezept/${r.id}`,
        text: ausText(r.beschreibung, ...r.zutaten.map((z) => z.name), ...r.schritte.flatMap((s) => [s.titel, s.text, s.warum]), ...r.unterschiede_produktion,
          r.profitipp, r.haltbarkeit.dauer, r.haltbarkeit.kuehlung, r.resteverwertung, r.anrichten, ...Object.values(r.geschmack), ...r.allergene.map(allergen), ...r.geraete),
      })),
      ...k.fehler.map((f) => ({ titel: ohneFormat(f.fehlerbild), ort: `${t.fehlerdiagnose}, ${f.produkt}`, pfad: `${basis}/fehler/${f.stufe}`, text: ausText(f.ursache, f.rettung, f.vorbeugung) })),
      ...k.praxis.map((p) => ({ titel: p.titel, ort: `${t.arten.praxis}, ${t.stufen[p.stufe]}`, pfad: `${basis}/praxis/${p.id}`, text: ausText(p.ziel, ...p.checkliste, ...p.kriterien) })),
      ...k.ordnen.map((a) => ({ titel: a.titel, ort: `${t.arten.ordnen}, ${t.stufen[a.stufe]}`, pfad: `${basis}/ordnen/${a.id}`, text: ausText(a.einleitung) })),
      // Nur der Anfang: Lösungen und Ausgänge verrät die Suche nicht.
      ...k.faelle.map((f) => ({ titel: f.titel, ort: `${t.arten.fall}, ${t.stufen[f.stufe]}`, pfad: `${basis}/fall/${f.id}`, text: ausText(f.szenen[0]?.text ?? '') })),
    ];
  });
  verzeichnisse.set(sprache, index);
  return index;
}

function markiere(text: string, woerter: string[]): Kind[] {
  const einfach = vereinfache(text);
  const alle = new RegExp([...woerter].sort((a, b) => b.length - a.length).map((w) => suchmuster(w).source).join('|'), 'g');
  const teile: Kind[] = [];
  let i = 0;
  for (const fund of woerter.length ? einfach.matchAll(alle) : []) {
    teile.push(text.slice(i, fund.index), h('mark', {}, text.slice(fund.index, fund.index + fund[0].length)));
    i = fund.index + fund[0].length;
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
    anzahl.textContent = !woerter.length ? '' : liste.length ? t.treffer(liste.length) : t.keineTreffer;
    treffer.hidden = !liste.length;
    treffer.replaceChildren(...liste.map((x) => h('li', {}, h('a', { href: x.pfad }, markiere(x.titel, woerter)), h('p', {}, h('small', {}, `${x.ort}. `, markiere(x.auszug, woerter))))));
    // Die Anfrage steht in der Adresse, damit «Zurück» wieder zu den Treffern führt.
    history.replaceState(history.state, '', woerter.length ? `#/suche?q=${encodeURIComponent(wert)}` : '#/suche');
  };
  const feld = h('input', { id: 'suchfeld', type: 'search', value: anfrage, placeholder: t.sucheEingabe, autocomplete: 'off', oninput: () => zeige() });
  return {
    titel: t.suche,
    elemente: [h('h1', {}, t.suche), h('div', { class: 'suche', role: 'search' }, h('label', { for: 'suchfeld' }, t.sucheImBuch), feld, anzahl, treffer)],
    nachher: (sprachwechsel) => { zeige(); if (!sprachwechsel) feld.focus({ preventScroll: true }); },
  };
}

export function fortschrittAnsicht(): Ansicht {
  const text = merke('meldung', (): { lies: () => string } => ({ lies: () => '' }));
  const meldung = h('p', { role: 'status' }, text.lies());
  const melde = (neu: () => string) => { text.lies = neu; meldung.textContent = neu(); };
  const uebersicht = h('div', {});
  const zeichne = () => uebersicht.replaceChildren(...inhalt.kapitel.map((k) => {
    const weg = wegVon(k);
    return h('section', {}, h('h2', {}, h('a', { href: `#/kapitel/${k.id}` }, k.titel)), fortschritt(weg.filter((s) => s.fertig).length, weg.length),
      k.pruefung.length > 0 && h('div', { class: 'abzeichen-reihe' }, k.pruefung.map((p) => abzeichen(k, p))));
  }));
  zeichne();
  const mitPruefung = inhalt.kapitel.some((k) => k.pruefung.length);
  const datei = h('input', {
    type: 'file', accept: '.json,application/json', hidden: true, id: 'import-datei',
    onchange: async () => {
      const gewaehlt = datei.files?.[0];
      datei.value = '';
      if (!gewaehlt) return;
      try {
        const neu = await speicher.uebernehme(leseExport(await gewaehlt.text()));
        // Theorie und Praxis können von zwei Geräten stammen.
        inhalt.kapitel.forEach(vergibAbzeichen);
        melde(() => (neu ? t.eingelesen(neu) : t.schonVorhanden));
        zeichne();
      } catch (e) {
        melde(() => t.importFehler((e as Error).message));
      }
    },
  });
  return {
    titel: t.fortschritt,
    elemente: [h('article', { class: 'kapitel' },
      h('h1', {}, t.fortschritt),
      uebersicht,
      mitPruefung && h('p', {}, h('small', {}, t.pruefung.selbstkontrolle)),
      h('h2', {}, t.sichernTitel),
      h('p', {}, t.sichernText),
      h('p', { class: 'knopf-reihe' },
        knopf(t.sichern, async () => {
          const name = `patisserie-fortschritt-${new Date().toISOString().slice(0, 10)}.json`;
          const daten = new Blob([exportiere(speicher.eintraege)], { type: 'application/json' });
          if (TESTSEITE) {
            try { await sichereUeberPlattform(name, daten); }
            catch { melde(() => t.sichernFehler); return; }
          } else {
            const url = URL.createObjectURL(daten);
            h('a', { href: url, download: name }).click();
            window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
          }
          const anzahl = Object.keys(speicher.eintraege).length;
          melde(() => t.gesichert(anzahl));
        }, 'primaer'),
        knopf(t.einlesen, () => datei.click()), datei),
      meldung)],
  };
}
