import { lies } from '../../fortschritt/modell.ts';
import { nachDurchgang, praxisErfuellt, bestanden, zieheFragen } from '../../fortschritt/pruefung.ts';
import type { Kapitel, Kuechenfall, OrdnenAufgabe, Quizfrage, Regler, Stufe, Stufenpruefung, Szene, Zustand } from '../../inhalt/typen.ts';
import { formatZahl, t } from '../../sprache/index.ts';
import {
  abzeichen, belege, blaettern, brotkrumen, haupt, knopf, merke, mische, speicher, stufe, unuebersetzt, vergibAbzeichen, type Ansicht,
} from '../bausteine.ts';
import { absaetze, h, haenge, ohneFormat, zeile, type Kind } from '../dom.ts';
import { ziehbar } from '../ziehen.ts';

const zustandWort = (wort: string) => h('span', { class: 'zustand-wort' }, wort);

/* ---------- Regler ---------- */

export function reglerTeil(k: Kapitel, r: Regler): Kind {
  const { von, bis } = r;
  if (von === null || bis === null || von >= bis || !r.bereiche.length) return null;
  const stand = merke(`regler/${r.id}`, () => ({ wert: r.start ?? von }));
  const mitEinheit = (n: number) => `${formatZahl(n).replace('-', '−')}\u00a0${r.einheit}`;
  const grenzen = r.bereiche.map((b, i) => ({ von: i ? r.bereiche[i - 1]!.bis ?? von : von, bis: b.bis ?? bis }));
  const titelId = `regler-${r.id}`;

  const wert = h('output', { class: 'regler-wert', for: `${titelId}-wert` });
  const eingabe = h('input', {
    type: 'range', id: `${titelId}-wert`, min: von, max: bis, step: 1, value: stand.wert, 'aria-labelledby': titelId,
    oninput: () => setze(Number(eingabe.value)),
  });
  const taste = (um: number, name: string) => {
    const el = knopf(um < 0 ? '−1' : '+1', () => setze(stand.wert + um));
    el.setAttribute('aria-label', name);
    return el;
  };
  const tasten = [taste(-1, t.regler.weniger(r.einheit)), taste(1, t.regler.mehr(r.einheit))] as const;
  const stuecke = r.bereiche.map((b, i) => h('span', { class: `regler-bereich zustand-${b.zustand}`, style: `--breite:${grenzen[i]!.bis - grenzen[i]!.von}` }));
  const anzeige = h('div', {},
    h('div', { class: 'regler-kopf' }, tasten[0], wert, tasten[1]),
    h('div', { class: 'regler-rohr' }, h('div', { class: 'regler-bereiche', 'aria-hidden': 'true' }, stuecke), eingabe),
    h('div', { class: 'regler-skala', 'aria-hidden': 'true' }, h('span', {}, mitEinheit(von)), h('span', {}, mitEinheit(bis))));
  const meldung = h('div', { role: 'status' });
  let gezeigt = -1;
  const setze = (neu: number) => {
    stand.wert = Math.min(bis, Math.max(von, neu));
    const gefunden = r.bereiche.findIndex((b) => b.bis !== null && stand.wert <= b.bis);
    const i = gefunden < 0 ? r.bereiche.length - 1 : gefunden;
    const b = r.bereiche[i]!;
    eingabe.value = String(stand.wert);
    eingabe.setAttribute('aria-valuetext', `${mitEinheit(stand.wert)}, ${t.zustaende[b.zustand]}: ${ohneFormat(b.titel)}`);
    wert.textContent = mitEinheit(stand.wert);
    anzeige.className = `regler-anzeige zustand-${b.zustand}`;
    anzeige.style.setProperty('--anteil', String((stand.wert - von) / (bis - von)));
    // aria-disabled statt disabled, sonst verliert die Taste am Ende der Skala den Fokus.
    tasten[0].setAttribute('aria-disabled', String(stand.wert === von));
    tasten[1].setAttribute('aria-disabled', String(stand.wert === bis));
    if (i === gezeigt) return; // Nur ein neuer Bereich wird vorgelesen, nicht jeder Schritt.
    gezeigt = i;
    stuecke.forEach((s, j) => s.classList.toggle('aktiv', j === i));
    meldung.className = `regler-text zustand-${b.zustand}`;
    meldung.replaceChildren(zustandWort(t.zustaende[b.zustand]), h('h4', {}, zeile(b.titel, k.id)));
    haenge(meldung, absaetze(b.text, k.id));
  };
  setze(stand.wert);
  return h('section', { class: 'regler', 'data-einheit': r.einheit, 'aria-labelledby': titelId },
    h('h3', { id: titelId }, r.titel), unuebersetzt(r), absaetze(r.einleitung, k.id), anzeige, meldung,
    h('table', { class: 'regler-tabelle' },
      h('thead', {}, h('tr', {}, [t.regler.wert, t.regler.zustand, t.regler.folge].map((x) => h('th', { scope: 'col' }, x)))),
      h('tbody', {}, r.bereiche.map((b, i) => h('tr', {},
        h('td', {}, t.regler.spanne(formatZahl(grenzen[i]!.von).replace('-', '−'), mitEinheit(grenzen[i]!.bis), i > 0)),
        h('td', { class: `zustand-${b.zustand}` }, zustandWort(t.zustaende[b.zustand])),
        h('td', {}, h('strong', {}, zeile(b.titel, k.id)), absaetze(b.text, k.id)))))),
    belege(r.quellen, k.id, r.einleitung, ...r.bereiche.flatMap((b) => [b.titel, b.text])));
}

/* ---------- Schritte ordnen ---------- */

/** Zufällige Reihenfolge, die nie schon die richtige ist */
function mischeSchritte(a: OrdnenAufgabe): number[] {
  const richtig = a.schritte.map((_, i) => i);
  for (;;) {
    const folge = mische(richtig);
    if (folge.length < 2 || folge.some((x, i) => x !== i)) return folge;
  }
}
const stimmt = (folge: number[]) => folge.every((x, i) => x === i);

/** folge wird direkt verändert. geprueft: Ergebnis statt Bedienung zeigen. */
function ordnenListe(k: Kapitel, a: OrdnenAufgabe, folge: number[], geprueft: boolean, geaendert: () => void = () => {}): Kind[] {
  const ansage = h('p', { role: 'status', class: 'nur-vorlesen' });
  const liste = h('ol', { class: 'ordnen-liste' });
  const zeilen = new Map<HTMLElement, { nummer: number; auf: HTMLButtonElement; ab: HTMLButtonElement }>();
  const uebernimm = () => {
    folge.splice(0, folge.length, ...[...liste.children].map((li) => zeilen.get(li as HTMLElement)!.nummer));
    [...liste.children].forEach((li, i) => {
      const { auf, ab } = zeilen.get(li as HTMLElement)!;
      auf.setAttribute('aria-disabled', String(i === 0));
      ab.setAttribute('aria-disabled', String(i === folge.length - 1));
    });
  };
  const melde = (li: HTMLElement) => {
    const nummer = zeilen.get(li)!.nummer;
    ansage.textContent = t.ordnen.stelle(ohneFormat(a.schritte[nummer]!.text), folge.indexOf(nummer) + 1, folge.length);
    geaendert();
  };
  liste.append(...folge.map((nummer, i) => {
    const s = a.schritte[nummer]!;
    const griff = h('span', { class: 'ordnen-griff', 'aria-hidden': 'true', hidden: geprueft });
    const taste = (richtung: 'auf' | 'ab') => h('button', {
      type: 'button', class: 'knopf', 'data-variante': 'sekundaer', 'data-richtung': richtung,
      'aria-label': (richtung === 'auf' ? t.ordnen.nachOben : t.ordnen.nachUnten)(ohneFormat(s.text)),
      onclick: (e) => {
        const nachbar = richtung === 'auf' ? li.previousElementSibling : li.nextElementSibling;
        if (!nachbar) return;
        // Der Nachbar wandert, damit die gedrückte Taste den Fokus behält.
        if (richtung === 'auf') li.after(nachbar); else li.before(nachbar);
        uebernimm();
        melde(li);
        (e.currentTarget as HTMLElement).scrollIntoView({ block: 'nearest' });
      },
    });
    const [auf, ab] = [taste('auf'), taste('ab')];
    const li = h('li', { class: `ordnen-schritt${geprueft ? (nummer === i ? ' richtig' : ' falsch') : ''}` },
      griff,
      h('div', { class: 'ordnen-text' }, zeile(s.text, k.id),
        geprueft && [
          h('p', { class: 'ordnen-ergebnis' }, nummer === i ? t.richtig : t.ordnen.falsch(nummer + 1)),
          h('div', { class: 'warum' }, h('strong', {}, t.warum), absaetze(s.warum, k.id))]),
      h('div', { class: 'ordnen-knoepfe', hidden: geprueft }, auf, ab));
    zeilen.set(li, { nummer, auf, ab });
    if (!geprueft) {
      ziehbar(li, griff, () => {
        const vorher = folge.join();
        uebernimm();
        if (folge.join() !== vorher) melde(li);
      });
    }
    return li;
  }));
  uebernimm();
  return [liste, !geprueft && ansage];
}

export function ordnenAnsicht(k: Kapitel, a: OrdnenAufgabe): Ansicht {
  const stand = merke('ordnen', () => ({ folge: mischeSchritte(a), geprueft: false }));
  const bereich = h('div', {});
  const zeichne = (fokus = true) => {
    const richtige = stand.folge.filter((x, i) => x === i).length;
    const alle = stimmt(stand.folge);
    bereich.replaceChildren();
    haenge(bereich, [
      stand.geprueft && h('p', { tabindex: -1, 'data-fokus': true }, h('strong', {}, alle ? t.ordnen.alleRichtig : t.ordnen.teils(richtige, stand.folge.length))),
      ordnenListe(k, a, stand.folge, stand.geprueft),
      stand.geprueft
        ? h('p', { class: 'knopf-reihe' }, knopf(alle ? t.nochmals : t.ordnen.weiterOrdnen, () => {
            if (alle) stand.folge = mischeSchritte(a);
            stand.geprueft = false;
            zeichne();
          }))
        : h('p', { class: 'knopf-reihe' }, knopf(t.pruefen, () => {
          stand.geprueft = true;
          void speicher.setze('ordnen', k.id, a.id, { am: new Date().toISOString(), richtig: stimmt(stand.folge) });
          zeichne();
        }, 'primaer')),
    ]);
    if (fokus) bereich.querySelector<HTMLElement>(stand.geprueft ? '[data-fokus]' : 'button')?.focus();
  };
  zeichne(false);
  return {
    titel: a.titel,
    elemente: [h('article', { class: 'kapitel' }, brotkrumen(k), stufe(a.stufe), h('h1', {}, a.titel), unuebersetzt(a),
      absaetze(a.einleitung, k.id), h('p', {}, t.ordnen.anleitung), bereich,
      belege(a.quellen, k.id, a.einleitung, ...a.schritte.flatMap((s) => [s.text, s.warum])),
      blaettern(k, `#/kapitel/${k.id}/ordnen/${a.id}`))],
  };
}

/* ---------- Küchenfall ---------- */

const ENDE_ZUSTAND: Record<'gut' | 'teilweise' | 'schlecht', Zustand> = { gut: 'gut', teilweise: 'achtung', schlecht: 'fehler' };

export function fallAnsicht(k: Kapitel, f: Kuechenfall): Ansicht {
  // Gemerkt werden Nummern statt Texten, damit der Weg den Sprachwechsel übersteht.
  const stand = merke('fall', () => ({ weg: [] as number[], folge: f.szenen.map((s) => mische(s.wahl.map((_, i) => i))) }));
  const bereich = h('section', { class: 'fall', 'aria-label': f.titel });
  const zeichne = (fokus = true) => {
    let hier: Szene | undefined = f.szenen[0];
    const entscheide: string[] = [];
    for (const i of stand.weg) {
      const wahl: Szene['wahl'][number] | undefined = hier?.wahl[i];
      if (!wahl) break;
      entscheide.push(wahl.text);
      hier = f.szenen.find((s) => s.id === wahl.weiter);
    }
    const szene = hier;
    bereich.replaceChildren();
    if (!szene) return;
    const zurueck = (weg: number[]) => { stand.weg = weg; zeichne(); };
    haenge(bereich, [
      entscheide.length > 0 && h('ol', { class: 'fall-verlauf', 'aria-label': t.fall.entscheide }, entscheide.map((x) => h('li', {}, zeile(x, k.id)))),
      szene.ende
        ? h('div', { class: `fall-ende zustand-${ENDE_ZUSTAND[szene.ende]}`, tabindex: -1 }, zustandWort(t.fall.enden[szene.ende]),
          absaetze(szene.text, k.id), h('p', { class: 'fall-lehre' }, h('strong', {}, t.fall.lehre), ' ', zeile(szene.lehre, k.id)))
        : h('div', { class: 'fall-szene', tabindex: -1 }, absaetze(szene.text, k.id)),
      !szene.ende && h('div', { class: 'fall-wahl', role: 'group', 'aria-label': t.fall.wasTun },
        stand.folge[f.szenen.indexOf(szene)]!.filter((i) => szene.wahl[i]).map((i) => h('button', {
          type: 'button',
          onclick: () => {
            stand.weg.push(i);
            const ende = f.szenen.find((s) => s.id === szene.wahl[i]!.weiter)?.ende;
            if (ende) void speicher.setze('fall', k.id, f.id, { am: new Date().toISOString(), ende });
            zeichne();
          },
        }, zeile(szene.wahl[i]!.text, k.id)))),
      stand.weg.length > 0 && h('p', { class: 'knopf-reihe' },
        knopf(t.fall.zurueck, () => zurueck(stand.weg.slice(0, -1))),
        szene.ende && knopf(t.fall.vonVorn, () => zurueck([]))),
    ]);
    if (fokus) {
      const ziel = bereich.querySelector<HTMLElement>('.fall-szene, .fall-ende');
      ziel?.focus({ preventScroll: true });
      ziel?.scrollIntoView({ block: 'nearest' });
    }
  };
  zeichne(false);
  return {
    titel: f.titel,
    elemente: [h('article', { class: 'kapitel' }, brotkrumen(k), stufe(f.stufe), h('h1', {}, f.titel), unuebersetzt(f), bereich,
      belege(f.quellen, k.id, ...f.szenen.flatMap((s) => [s.text, s.lehre])),
      blaettern(k, `#/kapitel/${k.id}/fall/${f.id}`))],
  };
}

/* ---------- Stufenprüfung ---------- */

interface Durchgang {
  fragen: string[];
  /** Gemischte Reihenfolge der Antworten je Frage */
  folge: Record<string, number[]>;
  gewaehlt: Record<string, number>;
  /** Reihenfolge der Ordnen-Aufgabe, leer ohne Aufgabe */
  ordnen: number[];
  stelle: number;
  ausgewertet: boolean;
}

/** Ein angefangener Durchgang übersteht das Neuladen, bis das Fenster geschlossen wird. */
const ablage = (k: Kapitel, p: Stufenpruefung) => `patisserie-lernapp-pruefung/${k.id}/${p.id}`;
function sichereDurchgang(name: string, d: Durchgang | null) {
  try {
    if (d && !d.ausgewertet) sessionStorage.setItem(name, JSON.stringify(d));
    else sessionStorage.removeItem(name);
  } catch { /* gilt dann bis zum Verlassen der Seite */ }
}
function leseDurchgang(name: string, fragen: Quizfrage[], a: OrdnenAufgabe | undefined): Durchgang | null {
  try {
    const d = JSON.parse(sessionStorage.getItem(name) ?? 'null') as Durchgang | null;
    // Nach einer neuen Fassung der Inhalte kann der alte Durchgang nicht mehr passen.
    const passt = (folge: number[], laenge: number) => folge.length === laenge && [...folge].sort((x, y) => x - y).every((x, i) => x === i);
    const gueltig = d && d.fragen.every((id) => passt(d.folge[id]!, fragen.find((q) => q.id === id)!.antworten.length))
      && passt(d.ordnen, a?.schritte.length ?? 0) && d.stelle >= 0 && d.stelle < d.fragen.length + (a ? 1 : 0);
    return gueltig ? d : null;
  } catch { return null; }
}

export function pruefungAnsicht(k: Kapitel, s: Stufe): Ansicht | null {
  const p = k.pruefung.find((x) => x.stufe === s);
  if (!p) return null;
  const pfad = `#/kapitel/${k.id}/pruefung/${s}`;
  const quiz = k.quiz.filter((q) => q.stufe === s);
  const ordnen = k.ordnen.find((a) => a.id === p.ordnen);
  const praxis = k.praxis.find((x) => x.id === p.praxis);
  const prozent = p.bestehen ?? 100;
  const anzahl = Math.min(p.fragen ?? 0, quiz.length);
  const total = anzahl + (ordnen ? 1 : 0);
  const name = ablage(k, p);
  const zustand = merke('pruefung', () => ({ d: leseDurchgang(name, quiz, ordnen), neu: false }));
  const titel = t.pruefung.titel(t.stufen[s]);
  const rahmen = h('article', { class: 'pruefung' });
  const wegNach = h('div', {});
  const ergebnis = () => lies(speicher.eintraege, 'pruefung', k.id, p.id);

  const beginne = () => {
    const fragen = zieheFragen(quiz, s, anzahl, mische);
    zustand.neu = false;
    zustand.d = {
      fragen: fragen.map((q) => q.id), folge: Object.fromEntries(fragen.map((q) => [q.id, mische(q.antworten.map((_, i) => i))])),
      gewaehlt: {}, ordnen: ordnen ? mischeSchritte(ordnen) : [], stelle: 0, ausgewertet: false,
    };
    sichereDurchgang(name, zustand.d);
    zeichne();
  };
  const frageVon = (id: string) => quiz.find((q) => q.id === id)!;
  const istRichtig = (d: Durchgang, id: string) => frageVon(id).antworten[d.gewaehlt[id] ?? -1]?.richtig === true;

  const teile = () => {
    const e = ergebnis();
    const praxisDa = praxisErfuellt(haupt(k), p, speicher.eintraege);
    const teil = (erfuellt: boolean, wort: string, ...text: Kind[]) =>
      h('li', { class: erfuellt ? 'erfuellt' : 'offen' }, h('strong', {}, `${wort}: ${erfuellt ? t.pruefung.erfuellt : t.pruefung.offen}. `), text);
    return h('ul', { class: 'pruefung-teile' },
      teil(!!e?.bestanden_am, t.pruefung.theorie, t.pruefung.theorieText(total, prozent), e && ` ${t.pruefung.letztes(e.punkte, e.total)}`),
      teil(praxisDa, t.pruefung.praxis, praxis && h('a', { href: `#/kapitel/${k.id}/praxis/${praxis.id}` }, praxis.titel), praxisDa ? '.' : `. ${t.pruefung.praxisText}`));
  };

  const antwortTasten = (d: Durchgang, q: Quizfrage, gewaehlt: () => void) => {
    const tasten = d.folge[q.id]!.map((i) => h('button', {
      type: 'button', class: 'antwort', 'aria-pressed': String(d.gewaehlt[q.id] === i),
      onclick: (e) => {
        d.gewaehlt[q.id] = i;
        sichereDurchgang(name, d);
        for (const x of tasten) x.setAttribute('aria-pressed', String(x === e.currentTarget));
        gewaehlt();
      },
    }, h('span', {}, ohneFormat(q.antworten[i]!.text))));
    return tasten;
  };

  const werteAus = (d: Durchgang) => {
    d.ausgewertet = true;
    sichereDurchgang(name, null);
    const punkte = d.fragen.filter((id) => istRichtig(d, id)).length + (ordnen && stimmt(d.ordnen) ? 1 : 0);
    void speicher.setze('pruefung', k.id, p.id, nachDurchgang(ergebnis(), punkte, d.fragen.length + (ordnen ? 1 : 0), prozent));
    zustand.neu = vergibAbzeichen(k).includes(p.id);
    zeichne();
  };

  const durchgang = (d: Durchgang): Kind[] => {
    const alle = d.fragen.length + (ordnen ? 1 : 0);
    const q = d.fragen[d.stelle] !== undefined ? frageVon(d.fragen[d.stelle]!) : null;
    const letzte = d.stelle === alle - 1;
    const hinweisText = h('p', { role: 'status' });
    const gehe = (stelle: number) => { d.stelle = stelle; sichereDurchgang(name, d); zeichne(); };
    return [
      h('p', { class: 'pruefung-stand', tabindex: -1 }, t.pruefung.frage(d.stelle + 1, alle)),
      h('progress', { value: d.stelle, max: alle, 'aria-label': t.fortschritt }),
      q
        ? h('fieldset', { class: 'quiz-frage' }, h('legend', {}, zeile(q.frage, k.id)), unuebersetzt(q), antwortTasten(d, q, () => { hinweisText.textContent = ''; }))
        : [h('h2', {}, ordnen!.titel), unuebersetzt(ordnen!), absaetze(ordnen!.einleitung, k.id), h('p', {}, t.ordnen.anleitung),
          ordnenListe(k, ordnen!, d.ordnen, false, () => sichereDurchgang(name, d))],
      hinweisText,
      h('p', { class: 'knopf-reihe' },
        d.stelle > 0 && knopf(t.pruefung.zurueck, () => gehe(d.stelle - 1)),
        knopf(letzte ? t.pruefung.auswerten : t.pruefung.naechste, () => {
          if (q && d.gewaehlt[q.id] === undefined) hinweisText.textContent = t.pruefung.zuerstWaehlen;
          else if (letzte) werteAus(d);
          else gehe(d.stelle + 1);
        }, 'primaer')),
    ];
  };

  const rueckblick = (d: Durchgang): Kind[] => [
    h('h2', {}, t.pruefung.rueckblick),
    d.fragen.map(frageVon).map((q) => h('fieldset', { class: 'quiz-frage' }, h('legend', {}, zeile(q.frage, k.id)), unuebersetzt(q),
      d.folge[q.id]!.map((i) => {
        const a = q.antworten[i]!;
        const gewaehlt = d.gewaehlt[q.id] === i;
        return [
          h('button', { type: 'button', class: 'antwort', disabled: true, 'data-ergebnis': a.richtig ? 'richtig' : gewaehlt && 'falsch' }, h('span', {}, ohneFormat(a.text)),
            (a.richtig || gewaehlt) && h('strong', {}, a.richtig ? t.richtig : t.falsch), gewaehlt && h('span', {}, t.deineAntwort)),
          h('p', { class: 'begruendung' }, zeile(a.begruendung, k.id))];
      }),
      belege(q.quellen, k.id, q.frage, ...q.antworten.map((a) => a.begruendung)))),
    ordnen && [h('h3', {}, ordnen.titel), ordnenListe(k, ordnen, d.ordnen, true),
      belege(ordnen.quellen, k.id, ...ordnen.schritte.map((x) => x.warum))],
  ];

  const auswertung = (d: Durchgang): Kind[] => {
    const alle = d.fragen.length + (ordnen ? 1 : 0);
    const punkte = d.fragen.filter((id) => istRichtig(d, id)).length + (ordnen && stimmt(d.ordnen) ? 1 : 0);
    const geschafft = bestanden(punkte, alle, prozent);
    const hatAbzeichen = !!lies(speicher.eintraege, 'abzeichen', k.id, p.id);
    return [
      h('div', { class: `pruefung-ergebnis zustand-${geschafft ? 'gut' : 'achtung'}`, tabindex: -1 },
        zustandWort(geschafft ? t.pruefung.bestanden : t.pruefung.nichtBestanden),
        h('p', { class: 'pruefung-zahl' }, t.pruefung.zahl(punkte, alle)),
        h('p', {}, zustand.neu ? t.pruefung.neuesAbzeichen : hatAbzeichen ? t.pruefung.abzeichenBleibt : geschafft ? t.pruefung.nochPraxis : t.pruefung.nochmalsUeben(prozent))),
      abzeichen(k, p),
      teile(),
      h('p', { class: 'knopf-reihe' }, knopf(t.pruefung.neuBeginnen, beginne)),
      rueckblick(d),
    ];
  };

  const einstieg = (): Kind[] => [
    h('p', {}, t.pruefung.erklaerung),
    h('p', {}, h('small', {}, t.pruefung.selbstkontrolle)),
    teile(),
    abzeichen(k, p),
    total > 0 ? h('p', { class: 'knopf-reihe' }, knopf(ergebnis() ? t.pruefung.neuBeginnen : t.pruefung.beginnen, beginne, 'primaer')) : h('p', { class: 'folgt' }, t.inhalteFolgen),
  ];

  const zeichne = (fokus = true) => {
    const { d } = zustand;
    rahmen.replaceChildren();
    haenge(rahmen, [brotkrumen(k), stufe(s), h('h1', {}, titel), !d ? einstieg() : d.ausgewertet ? auswertung(d) : durchgang(d)]);
    wegNach.hidden = !!d && !d.ausgewertet;
    wegNach.replaceChildren();
    haenge(wegNach, [blaettern(k, pfad)]);
    if (fokus) {
      const ziel = rahmen.querySelector<HTMLElement>('.pruefung-stand, .pruefung-ergebnis');
      ziel?.focus({ preventScroll: true });
      ziel?.scrollIntoView({ block: 'nearest' });
    }
  };
  zeichne(false);
  return { titel, elemente: [rahmen, wegNach] };
}
