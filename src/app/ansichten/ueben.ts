import { lies, type PraxisStand } from '../../fortschritt/modell.ts';
import { bewerteKarte, istFaellig } from '../../fortschritt/wiederholung.ts';
import type { Kapitel, Karte, Praxisaufgabe, Rezept, Stufe } from '../../inhalt/typen.ts';
import { nichtGenannt } from '../../inhalt/text.ts';
import { formatDatum, formatZahl, t } from '../../sprache/index.ts';
import { belege, blaettern, brotkrumen, erledigtKnopf, haupt, hinweis, inhalt, knopf, merke, mische, speicher, stufe, unuebersetzt, vergibAbzeichen, type Ansicht } from '../bausteine.ts';
import { absaetze, h, ohneFormat, quellenVerweis, zeile, type Kind } from '../dom.ts';
import { starteTimer } from '../timer.ts';

export function fehlerAnsicht(k: Kapitel, s: Stufe): Ansicht {
  const eintraege = k.fehler.filter((f) => f.stufe === s);
  // Die Auswahl merkt sich den deutschen Namen, damit sie den Sprachwechsel übersteht.
  const auswahl = merke('produkt', () => ({ wert: '' }));
  const schluessel = (id: string) => haupt(k).fehler.find((f) => f.id === id)?.produkt ?? '';
  const produkte = new Map(eintraege.map((f) => [schluessel(f.id), f.produkt]));
  const liste = h('div', {});
  const zeige = () => liste.replaceChildren(...eintraege.filter((f) => !auswahl.wert || schluessel(f.id) === auswahl.wert).map((f) =>
    h('article', { class: 'fehler-karte' },
      h('h2', {}, zeile(f.fehlerbild, k.id)),
      unuebersetzt(f),
      h('p', {}, f.produkt),
      h('dl', {},
        h('dt', {}, t.ursache), h('dd', {}, zeile(f.ursache, k.id)),
        h('dt', {}, t.rettung), h('dd', {}, !f.rettbar && h('strong', {}, `${t.nichtZuRetten} `), zeile(f.rettung, k.id)),
        h('dt', {}, t.vorbeugung), h('dd', {}, zeile(f.vorbeugung, k.id), ' ', quellenVerweis(nichtGenannt(f.quellen, f.fehlerbild, f.ursache, f.rettung, f.vorbeugung), k.id))),
      f.lektionen.length > 0 && h('p', {}, `${t.nachlesen}: `, f.lektionen.map((id, i) => {
        const l = k.lektionen.find((x) => x.id === id);
        return l && [i ? ', ' : '', h('a', { href: `#/kapitel/${k.id}/lektion/${l.id}` }, l.titel)];
      })))));
  zeige();
  const wahl = h('select', { id: 'produkt', onchange: () => { auswahl.wert = wahl.value; zeige(); } },
    h('option', { value: '' }, t.alleProdukte), [...produkte].map(([wert, name]) => h('option', { value: wert, selected: wert === auswahl.wert }, name)));
  return {
    titel: t.fehlerdiagnose,
    elemente: [
      h('article', { class: 'kapitel' }, brotkrumen(k),
        stufe(s), h('h1', {}, t.fehlerdiagnose),
        h('p', {}, t.fehlerAnleitung),
        h('p', {}, h('label', { for: 'produkt' }, `${t.produkt} `), wahl),
        liste,
        h('p', {}, erledigtKnopf(k, `fehler/${s}`)),
        blaettern(k, `#/kapitel/${k.id}/fehler/${s}`)),
    ],
  };
}

export function praxisAnsicht(k: Kapitel, p: Praxisaufgabe): Ansicht {
  const pfad = `#/kapitel/${k.id}/praxis/${p.id}`;
  const de = haupt(k).praxis.find((x) => x.id === p.id) ?? p;
  const stand = (): PraxisStand => lies(speicher.eintraege, 'praxis', k.id, p.id) ?? { am: '', haken: [], bewertung: {} };
  const sichere = (neu: Partial<PraxisStand>) => void speicher.setze('praxis', k.id, p.id, { ...stand(), ...neu, am: new Date().toISOString() });
  const hakenListe = (teil: string, punkte: string[], schluessel: string[]) => h('ul', { class: 'checkliste' }, punkte.map((punkt, i) => {
    const name = `${teil}: ${schluessel[i]}`;
    return h('li', {}, h('label', {},
      h('input', {
        type: 'checkbox', checked: stand().haken.includes(name),
        onchange: (e) => sichere({ haken: (e.target as HTMLInputElement).checked ? [...stand().haken, name] : stand().haken.filter((x) => x !== name) }),
      }),
      h('span', {}, zeile(punkt, k.id))));
  }));
  const rezepte = [...new Set([p.rezept, ...p.rezepte])].map((id) => k.rezepte.find((r) => r.id === id)).filter((r) => r !== undefined);
  const rezeptLink = (r: Rezept) => h('a', { href: `#/kapitel/${k.id}/rezept/${r.id}` }, r.titel);
  const abzeichenMeldung = h('p', { role: 'status' });
  const total = p.zeitplan.reduce((n, z) => n + (z.minuten ?? 0), 0);
  return {
    titel: p.titel,
    elemente: [
      h('article', { class: 'praxis' }, brotkrumen(k),
        stufe(p.stufe), h('h1', {}, p.titel), unuebersetzt(p),
        absaetze(p.ziel, k.id),
        rezepte.length === 1 && h('p', {}, `${t.arten.rezept}: `, rezeptLink(rezepte[0]!)),
        rezepte.length > 1 && [h('p', {}, `${t.rezepte}:`), h('ul', {}, rezepte.map((r) => h('li', {}, rezeptLink(r))))],
        rezepte.some((r) => r.status !== 'freigegeben') && hinweis('entwurf', h('p', {}, t.praxisEntwurf(rezepte.length))),
        h('h2', {}, t.miseEnPlace), hakenListe('mise', p.mise_en_place, de.mise_en_place),
        h('h2', {}, t.zeitplan(formatZahl(total))),
        h('ol', {}, p.zeitplan.map((z, i) => h('li', {}, h('p', {}, zeile(z.taetigkeit, k.id)),
          z.minuten !== null && knopf(t.timerStarten(formatZahl(z.minuten)), () => starteTimer({ id: `${k.id}/${p.id}/${i}`, name: ohneFormat(z.taetigkeit), pfad }, z.minuten!))))),
        h('h2', {}, t.checkliste), hakenListe('check', p.checkliste, de.checkliste),
        h('p', {}, knopf(t.haekchenEntfernen, () => {
          sichere({ haken: [] });
          document.querySelectorAll<HTMLInputElement>('.checkliste input').forEach((x) => { x.checked = false; });
        })),
        h('h2', {}, t.selbstbewertung),
        p.kriterien.map((kriterium, i) => h('fieldset', { class: 'bewertung' },
          h('legend', {}, zeile(kriterium, k.id)),
          ([0, 1, 2] as const).map((wert) => h('label', {},
            h('input', {
              type: 'radio', name: `kriterium-${i}`, value: wert, checked: stand().bewertung[de.kriterien[i]!] === wert,
              onchange: () => {
                sichere({ bewertung: { ...stand().bewertung, [de.kriterien[i]!]: wert } });
                if (vergibAbzeichen(k).length) abzeichenMeldung.textContent = t.pruefung.neuesAbzeichen;
              },
            }), ` ${t.bewertungen[wert]} `)))),
        abzeichenMeldung,
        belege(p.quellen, k.id, p.ziel, ...p.mise_en_place, ...p.zeitplan.map((z) => z.taetigkeit), ...p.checkliste, ...p.kriterien),
        blaettern(k, pfad)),
    ],
  };
}

interface QuizLauf {
  fragen: string[];
  /** Gemischte Reihenfolge der Antworten je Frage */
  folge: Record<string, number[]>;
  gewaehlt: Record<string, number>;
}

export function quizAnsicht(k: Kapitel, s: Stufe): Ansicht {
  const alle = k.quiz.filter((q) => q.stufe === s && !q.nur_pruefung);
  const neu = (fragen: typeof alle): QuizLauf => ({
    fragen: fragen.map((q) => q.id), gewaehlt: {}, folge: Object.fromEntries(fragen.map((q) => [q.id, mische(q.antworten.map((_, i) => i))])),
  });
  const zustand = merke('quiz', () => {
    const vorher = alle.map((q) => lies(speicher.eintraege, 'quiz', k.id, q.id)).filter((x) => x !== undefined);
    return { lauf: neu(alle), vorher: vorher.length ? vorher.filter((x) => x.richtig).length : null };
  });
  const bereich = h('div', {});

  const zeichne = () => {
    const { lauf } = zustand;
    const fragen = lauf.fragen.map((id) => alle.find((q) => q.id === id)!);
    const richtig = (q: (typeof alle)[number]) => q.antworten[lauf.gewaehlt[q.id]!]?.richtig === true;
    const ergebnis = h('div', { role: 'status' });
    const werteAus = () => {
      if (fragen.some((q) => lauf.gewaehlt[q.id] === undefined)) return;
      const falsche = fragen.filter((q) => !richtig(q));
      const starte = (auswahl: typeof alle) => { zustand.lauf = neu(auswahl); zeichne(); bereich.querySelector<HTMLElement>('.antwort')?.focus(); };
      ergebnis.replaceChildren(
        h('p', {}, h('strong', {}, t.quizErgebnis(fragen.length - falsche.length, fragen.length))),
        h('p', { class: 'knopf-reihe' },
          falsche.length > 0 && knopf(t.falscheUeben, () => starte(falsche)),
          knopf(t.alleNochmals, () => starte(alle))));
    };
    bereich.replaceChildren(...fragen.map((q) => {
      const zeilen = lauf.folge[q.id]!.map((i) => ({
        i, a: q.antworten[i]!,
        taste: h('button', {
          type: 'button', class: 'antwort',
          onclick: () => {
            lauf.gewaehlt[q.id] = i;
            void speicher.setze('quiz', k.id, q.id, { am: new Date().toISOString(), richtig: richtig(q) });
            loeseAuf();
            werteAus();
          },
        }, h('span', {}, ohneFormat(q.antworten[i]!.text))),
        grund: h('p', { class: 'begruendung', hidden: true }, zeile(q.antworten[i]!.begruendung, k.id)),
      }));
      const ansage = h('p', { role: 'status' });
      const loeseAuf = () => {
        for (const z of zeilen) {
          const gewaehlt = z.i === lauf.gewaehlt[q.id];
          z.taste.disabled = true;
          z.grund.hidden = false;
          if (z.a.richtig || gewaehlt) {
            z.taste.dataset.ergebnis = z.a.richtig ? 'richtig' : 'falsch';
            z.taste.append(h('strong', {}, z.a.richtig ? t.richtig : t.falsch));
          }
          if (gewaehlt) z.taste.append(h('span', {}, t.deineAntwort));
        }
        ansage.textContent = richtig(q) ? t.antwortRichtig : t.antwortFalsch;
      };
      if (lauf.gewaehlt[q.id] !== undefined) loeseAuf();
      return h('fieldset', { class: 'quiz-frage' }, h('legend', {}, zeile(q.frage, k.id)), unuebersetzt(q),
        zeilen.map((z) => [z.taste, z.grund]), ansage, belege(q.quellen, k.id, q.frage, ...q.antworten.map((a) => a.begruendung)));
    }), ergebnis);
    werteAus();
  };
  zeichne();
  return {
    titel: `${t.quiz} ${t.stufen[s]}`,
    elemente: [
      h('article', { class: 'kapitel' }, brotkrumen(k),
        stufe(s), h('h1', {}, t.quiz),
        zustand.vorher !== null && h('p', { class: 'fortschritt' }, t.quizStand(zustand.vorher, alle.length)),
        bereich,
        blaettern(k, `#/kapitel/${k.id}/quiz/${s}`)),
    ],
  };
}

interface KarteImStapel { kapitel: Kapitel; karte: Karte }

function lernstapel(alle: KarteImStapel[], abschluss: Kind): Kind[] {
  const standVon = (x: KarteImStapel) => lies(speicher.eintraege, 'karte', x.kapitel.id, x.karte.id);
  const kennung = (x: KarteImStapel) => `${x.kapitel.id}/${x.karte.id}`;
  // Zuerst fällige Wiederholungen, danach neue Karten in der Reihenfolge des Kapitels.
  const faellige = () => {
    const f = alle.filter((x) => istFaellig(standVon(x)));
    return [...f.filter(standVon), ...f.filter((x) => !standVon(x))].map(kennung);
  };
  const zustand = merke('karten', () => ({ stapel: faellige(), offen: false }));
  const rahmen = h('div', {});
  const zeige = (fokus = true) => {
    const x = alle.find((y) => kennung(y) === zustand.stapel[0]);
    if (!x) {
      const naechste = alle.map((y) => standVon(y)?.faellig).filter((z) => z !== undefined).sort()[0];
      rahmen.replaceChildren(h('p', { tabindex: -1 }, alle.length
        ? `${t.allesGelernt}${naechste ? ` ${t.naechsteWiederholung(formatDatum(new Date(naechste)))}` : ''}` : t.keineKarten),
      ...(alle.length ? [knopf(t.trotzdemUeben, () => { zustand.stapel = mische(alle.map(kennung)); zeige(); })] : []),
      h('div', {}, abschluss));
    } else {
      const { karte, kapitel } = x;
      const rest = h('p', { class: 'fortschritt' }, t.kartenUebrig(zustand.stapel.length));
      const hinweisText = unuebersetzt(karte) || '';
      const werte = (gewusst: boolean) => {
        void speicher.setze('karte', kapitel.id, karte.id, bewerteKarte(standVon(x), gewusst));
        const [oben, ...uebrige] = zustand.stapel;
        zustand.stapel = gewusst ? uebrige : [...uebrige, oben!];
        zustand.offen = false;
        zeige();
      };
      if (zustand.offen) {
        rahmen.replaceChildren(rest, hinweisText as Node | string,
          h('div', { class: 'karteikarte', 'data-seite': 'hinten', tabindex: -1 },
            h('p', {}, zeile(karte.vorderseite, kapitel.id)), h('hr'), h('div', {}, absaetze(karte.rueckseite, kapitel.id)),
            belege(karte.quellen, kapitel.id, karte.vorderseite, karte.rueckseite)),
          h('p', { class: 'knopf-reihe' }, knopf(t.nichtGewusst, () => werte(false)), knopf(t.gewusst, () => werte(true), 'primaer')));
      } else {
        rahmen.replaceChildren(rest, hinweisText as Node | string,
          h('button', { type: 'button', class: 'karteikarte', onclick: () => { zustand.offen = true; zeige(); } },
            h('span', {}, ohneFormat(karte.vorderseite)), h('small', {}, t.karteAntippen)));
      }
    }
    if (fokus) rahmen.querySelector<HTMLElement>('.karteikarte, [tabindex]')?.focus();
  };
  zeige(false);
  return [rahmen];
}

export function kartenAnsicht(k: Kapitel, s: Stufe): Ansicht {
  return {
    titel: `${t.karteikarten} ${t.stufen[s]}`,
    elemente: [h('article', { class: 'kapitel' }, brotkrumen(k), stufe(s), h('h1', {}, t.karteikarten),
      lernstapel(k.karten.filter((c) => c.stufe === s).map((karte) => ({ kapitel: k, karte })), blaettern(k, `#/kapitel/${k.id}/karten/${s}`)))],
  };
}

/** Kapitelübergreifend: nur Karten, die schon einmal gelernt wurden. */
export function wiederholenAnsicht(): Ansicht {
  const gelernt = inhalt.kapitel.flatMap((kapitel) => kapitel.karten
    .filter((c) => lies(speicher.eintraege, 'karte', kapitel.id, c.id)).map((karte) => ({ kapitel, karte })));
  return {
    titel: t.karteikarten,
    elemente: [h('article', { class: 'kapitel' }, h('h1', {}, t.wiederholen),
      h('p', {}, t.wiederholenText),
      gelernt.length ? lernstapel(gelernt, null) : h('p', {}, t.keineBegonnen))],
  };
}
