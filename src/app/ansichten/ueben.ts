import { lies, type Bewertung, type PraxisStand } from '../../fortschritt/modell.ts';
import { bewerteKarte, istFaellig } from '../../fortschritt/wiederholung.ts';
import { STUFEN } from '../../fortschritt/weg.ts';
import type { Kapitel, Karte, Praxisaufgabe, Stufe } from '../../inhalt/typen.ts';
import { blaettern, brotkrumen, erledigtKnopf, hinweis, inhalt, knopf, mische, speicher, stufe, type Ansicht } from '../bausteine.ts';
import { absaetze, h, ohneFormat, quellenVerweis, zeile, type Kind } from '../dom.ts';
import { starteTimer } from '../timer.ts';

export function fehlerAnsicht(k: Kapitel, s: Stufe): Ansicht {
  const eintraege = k.fehler.filter((f) => f.stufe === s);
  const produkte = [...new Set(eintraege.map((f) => f.produkt))];
  const liste = h('div', {});
  const zeige = (produkt: string) => liste.replaceChildren(...eintraege.filter((f) => !produkt || f.produkt === produkt).map((f) =>
    h('article', { class: 'fehler-karte' },
      h('h2', {}, zeile(f.fehlerbild, k.id)),
      h('p', {}, f.produkt),
      h('dl', {},
        h('dt', {}, 'Ursache'), h('dd', {}, zeile(f.ursache, k.id)),
        h('dt', {}, 'Rettung'), h('dd', {}, !f.rettbar && h('strong', {}, 'Nicht zu retten. '), zeile(f.rettung, k.id)),
        h('dt', {}, 'Vorbeugung'), h('dd', {}, zeile(f.vorbeugung, k.id), f.quellen.length > 0 && [' ', quellenVerweis(f.quellen, k.id)])),
      f.lektionen.length > 0 && h('p', {}, 'Nachlesen: ', f.lektionen.map((id, i) => {
        const l = k.lektionen.find((x) => x.id === id);
        return l && [i ? ', ' : '', h('a', { href: `#/kapitel/${k.id}/lektion/${l.id}` }, l.titel)];
      })))));
  zeige('');
  const wahl = h('select', { id: 'produkt', onchange: () => zeige(wahl.value) },
    h('option', { value: '' }, 'Alle Produkte'), produkte.map((p) => h('option', { value: p }, p)));
  return {
    titel: 'Fehlerdiagnose',
    elemente: [
      h('article', { class: 'kapitel' }, brotkrumen(k),
        stufe(s), h('h1', {}, 'Fehlerdiagnose'),
        h('p', {}, 'Wähle das Produkt und suche das Fehlerbild, das du siehst.'),
        h('p', {}, h('label', { for: 'produkt' }, 'Produkt '), wahl),
        liste,
        h('p', {}, erledigtKnopf(k, `fehler/${s}`)),
        blaettern(k, `#/kapitel/${k.id}/fehler/${s}`)),
    ],
  };
}

const BEWERTUNG: Record<Bewertung, string> = { 0: 'Noch nicht', 1: 'Teilweise', 2: 'Sicher' };

export function praxisAnsicht(k: Kapitel, p: Praxisaufgabe): Ansicht {
  const pfad = `#/kapitel/${k.id}/praxis/${p.id}`;
  const stand = (): PraxisStand => lies(speicher.eintraege, 'praxis', k.id, p.id) ?? { am: '', haken: [], bewertung: {} };
  const sichere = (neu: Partial<PraxisStand>) => void speicher.setze('praxis', k.id, p.id, { ...stand(), ...neu, am: new Date().toISOString() });
  const hakenListe = (teil: string, punkte: string[]) => h('ul', { class: 'checkliste' }, punkte.map((punkt) => {
    const name = `${teil}: ${punkt}`;
    return h('li', {}, h('label', {},
      h('input', {
        type: 'checkbox', checked: stand().haken.includes(name),
        onchange: (e) => sichere({ haken: (e.target as HTMLInputElement).checked ? [...stand().haken, name] : stand().haken.filter((x) => x !== name) }),
      }),
      h('span', {}, zeile(punkt, k.id))));
  }));
  const rezept = k.rezepte.find((r) => r.id === p.rezept);
  const total = p.zeitplan.reduce((n, z) => n + (z.minuten ?? 0), 0);
  return {
    titel: p.titel,
    elemente: [
      h('article', { class: 'praxis' }, brotkrumen(k),
        stufe(p.stufe), h('h1', {}, p.titel),
        absaetze(p.ziel, k.id),
        rezept && h('p', {}, 'Rezept: ', h('a', { href: `#/kapitel/${k.id}/rezept/${rezept.id}` }, rezept.titel)),
        rezept && rezept.status !== 'freigegeben' && hinweis('entwurf', h('p', {}, 'Das Rezept zu dieser Aufgabe ist noch nicht nachgekocht und freigegeben.')),
        h('h2', {}, 'Mise en Place'), hakenListe('mise', p.mise_en_place),
        h('h2', {}, `Zeitplan (total ${total} min)`),
        h('ol', {}, p.zeitplan.map((z, i) => h('li', {}, h('p', {}, zeile(z.taetigkeit, k.id)),
          z.minuten !== null && knopf(`Timer ${z.minuten} min starten`, () => starteTimer({ id: `${k.id}/${p.id}/${i}`, name: ohneFormat(z.taetigkeit), pfad }, z.minuten!))))),
        h('h2', {}, 'Checkliste'), hakenListe('check', p.checkliste),
        h('p', {}, knopf('Alle Häkchen entfernen', () => {
          sichere({ haken: [] });
          document.querySelectorAll<HTMLInputElement>('.checkliste input').forEach((x) => { x.checked = false; });
        })),
        h('h2', {}, 'Selbstbewertung'),
        p.kriterien.map((kriterium, i) => h('fieldset', { class: 'bewertung' },
          h('legend', {}, zeile(kriterium, k.id)),
          ([0, 1, 2] as const).map((wert) => h('label', {},
            h('input', {
              type: 'radio', name: `kriterium-${i}`, value: wert, checked: stand().bewertung[kriterium] === wert,
              onchange: () => sichere({ bewertung: { ...stand().bewertung, [kriterium]: wert } }),
            }), ` ${BEWERTUNG[wert]} `)))),
        p.quellen.length > 0 && h('p', {}, quellenVerweis(p.quellen, k.id)),
        blaettern(k, pfad)),
    ],
  };
}

export function quizAnsicht(k: Kapitel, s: Stufe): Ansicht {
  const fragen = k.quiz.filter((q) => q.stufe === s);
  const bereich = h('div', {});
  const vorher = fragen.map((q) => lies(speicher.eintraege, 'quiz', k.id, q.id)).filter((x) => x !== undefined);

  const starte = (auswahl: typeof fragen) => {
    const offen = new Set(auswahl.map((q) => q.id));
    const falsche = new Set<string>();
    const ergebnis = h('div', { role: 'status' });
    bereich.replaceChildren(...auswahl.map((q) => {
      const zeilen = mische(q.antworten).map((a) => ({
        a,
        taste: h('button', { type: 'button', class: 'antwort', onclick: () => antworte(a) }, h('span', {}, ohneFormat(a.text))),
        grund: h('p', { class: 'begruendung', hidden: true }, zeile(a.begruendung, k.id)),
      }));
      const antworte = (gewaehlt: (typeof q.antworten)[number]) => {
        for (const z of zeilen) {
          z.taste.disabled = true;
          z.grund.hidden = false;
          if (z.a.richtig || z.a === gewaehlt) {
            z.taste.dataset.ergebnis = z.a.richtig ? 'richtig' : 'falsch';
            z.taste.append(h('strong', {}, z.a.richtig ? 'Richtig' : 'Falsch'));
          }
          if (z.a === gewaehlt) z.taste.append(h('span', {}, '(deine Antwort)'));
        }
        ansage.textContent = gewaehlt.richtig ? 'Richtig.' : 'Falsch. Die richtige Antwort ist markiert.';
        void speicher.setze('quiz', k.id, q.id, { am: new Date().toISOString(), richtig: gewaehlt.richtig });
        offen.delete(q.id);
        if (!gewaehlt.richtig) falsche.add(q.id);
        if (!offen.size) {
          ergebnis.replaceChildren(
            h('p', {}, h('strong', {}, `${auswahl.length - falsche.size} von ${auswahl.length} richtig.`)),
            h('p', { class: 'knopf-reihe' },
              ...(falsche.size ? [knopf('Falsche nochmals üben', () => starte(fragen.filter((x) => falsche.has(x.id))))] : []),
              knopf('Alle nochmals', () => starte(fragen))));
        }
      };
      const ansage = h('p', { role: 'status' });
      return h('fieldset', { class: 'quiz-frage' }, h('legend', {}, zeile(q.frage, k.id)),
        zeilen.map((z) => [z.taste, z.grund]), ansage, q.quellen.length > 0 && h('p', {}, quellenVerweis(q.quellen, k.id)));
    }), ergebnis);
  };
  starte(fragen);
  return {
    titel: `Quiz ${STUFEN[s]}`,
    elemente: [
      h('article', { class: 'kapitel' }, brotkrumen(k),
        stufe(s), h('h1', {}, 'Quiz'),
        vorher.length > 0 && h('p', { class: 'fortschritt' }, `Letzter Stand: ${vorher.filter((x) => x.richtig).length} von ${fragen.length} richtig`),
        bereich,
        blaettern(k, `#/kapitel/${k.id}/quiz/${s}`)),
    ],
  };
}

interface KarteImStapel { kapitel: Kapitel; karte: Karte }

function lernstapel(alle: KarteImStapel[], abschluss: Kind): Kind[] {
  const standVon = (x: KarteImStapel) => lies(speicher.eintraege, 'karte', x.kapitel.id, x.karte.id);
  const datum = new Intl.DateTimeFormat('de-CH', { day: 'numeric', month: 'long' });
  // Zuerst fällige Wiederholungen, danach neue Karten in der Reihenfolge des Kapitels.
  const faellig = (auswahl: KarteImStapel[]) => {
    const f = auswahl.filter((x) => istFaellig(standVon(x)));
    return [...f.filter(standVon), ...f.filter((x) => !standVon(x))];
  };
  let stapel = faellig(alle);
  const rahmen = h('div', {});
  const zeige = (fokus = true) => {
    const x = stapel[0];
    if (!x) {
      const naechste = alle.map((y) => standVon(y)?.faellig).filter((t) => t !== undefined).sort()[0];
      rahmen.replaceChildren(h('p', { tabindex: -1 }, alle.length
        ? `Für heute ist alles gelernt.${naechste ? ` Nächste Wiederholung: ${datum.format(new Date(naechste))}.` : ''}`
        : 'Es sind noch keine Karteikarten vorhanden.'),
      ...(alle.length ? [knopf('Trotzdem alle üben', () => { stapel = mische(alle); zeige(); })] : []),
      h('div', {}, abschluss));
    } else {
      const rest = h('p', { class: 'fortschritt' }, `${stapel.length} ${stapel.length === 1 ? 'Karte' : 'Karten'} übrig`);
      const werte = (gewusst: boolean) => {
        void speicher.setze('karte', x.kapitel.id, x.karte.id, bewerteKarte(standVon(x), gewusst));
        stapel = gewusst ? stapel.slice(1) : [...stapel.slice(1), x];
        zeige();
      };
      const vorne = h('button', {
        type: 'button', class: 'karteikarte',
        onclick: () => {
          rahmen.replaceChildren(rest,
            h('div', { class: 'karteikarte', 'data-seite': 'hinten', tabindex: -1 },
              h('p', {}, zeile(x.karte.vorderseite, x.kapitel.id)), h('hr'), h('div', {}, absaetze(x.karte.rueckseite, x.kapitel.id)),
              x.karte.quellen.length > 0 && h('p', {}, quellenVerweis(x.karte.quellen, x.kapitel.id))),
            h('p', { class: 'knopf-reihe' }, knopf('Nicht gewusst', () => werte(false)), knopf('Gewusst', () => werte(true), 'primaer')));
          rahmen.querySelector<HTMLElement>('.karteikarte')!.focus();
        },
      }, h('span', {}, ohneFormat(x.karte.vorderseite)), h('small', {}, 'Antippen für die Antwort'));
      rahmen.replaceChildren(rest, vorne);
    }
    if (fokus) rahmen.querySelector<HTMLElement>('.karteikarte, [tabindex]')?.focus();
  };
  zeige(false);
  return [rahmen];
}

export function kartenAnsicht(k: Kapitel, s: Stufe): Ansicht {
  return {
    titel: `Karteikarten ${STUFEN[s]}`,
    elemente: [h('article', { class: 'kapitel' }, brotkrumen(k), stufe(s), h('h1', {}, 'Karteikarten'),
      lernstapel(k.karten.filter((c) => c.stufe === s).map((karte) => ({ kapitel: k, karte })), blaettern(k, `#/kapitel/${k.id}/karten/${s}`)))],
  };
}

/** Kapitelübergreifend: nur Karten, die schon einmal gelernt wurden. */
export function wiederholenAnsicht(): Ansicht {
  const gelernt = inhalt.kapitel.flatMap((kapitel) => kapitel.karten
    .filter((c) => lies(speicher.eintraege, 'karte', kapitel.id, c.id)).map((karte) => ({ kapitel, karte })));
  return {
    titel: 'Karteikarten',
    elemente: [h('article', { class: 'kapitel' }, h('h1', {}, 'Karteikarten wiederholen'),
      h('p', {}, 'Hier erscheinen alle Karten, die du in einem Kapitel begonnen hast, in wachsenden Abständen.'),
      gelernt.length ? lernstapel(gelernt, null) : h('p', {}, 'Du hast noch keine Karten begonnen. Du findest sie am Ende jeder Stufe eines Kapitels.'))],
  };
}
