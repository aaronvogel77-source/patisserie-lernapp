import type { Stufe } from './inhalt/typen.ts';
import { kapitelAnsicht, lektionAnsicht, lizenzAnsicht, quellenAnsicht, rezeptAnsicht, verzeichnis } from './app/ansichten/buch.ts';
import { fehlerAnsicht, kartenAnsicht, praxisAnsicht, quizAnsicht, wiederholenAnsicht } from './app/ansichten/ueben.ts';
import { fallAnsicht, ordnenAnsicht, pruefungAnsicht } from './app/ansichten/interaktiv.ts';
import { fortschrittAnsicht, suchAnsicht } from './app/ansichten/werkzeuge.ts';
import { hinweis, inhalt, knopf, neueSeite, speicher, wechsleSprache, type Ansicht } from './app/bausteine.ts';
import { h, haenge, type Kind } from './app/dom.ts';
import { leiste, starteTimerAnzeige, zeichneTimer } from './app/timer.ts';
import { ersteSprache, SPRACHEN, sprache, t, type Sprache } from './sprache/index.ts';
import { TESTSEITE } from './testseite.ts';

// Als Glob eingebunden, damit die App auch ohne Stylesheet baut.
import.meta.glob('./styles/index.css', { eager: true });

const NAVIGATION = [['#/', 'inhalt'], ['#/karten', 'karten'], ['#/suche', 'suche'], ['#/fortschritt', 'fortschritt']] as const;
const SPRACHSCHLUESSEL = 'patisserie-lernapp-sprache';
const sprung = h('a', { class: 'sprunglink', href: '#inhalt', onclick: (e) => { e.preventDefault(); main.focus(); } });
const kopf = h('header', { class: 'app-kopf' });
const meldungen = h('div', { role: 'status' });
const main = h('main', { id: 'inhalt', tabindex: -1 });

function nichtGefunden(): Ansicht {
  return { titel: t.nichtGefunden, elemente: [h('h1', {}, t.nichtGefunden), h('p', {}, `${t.nichtGefundenText} `, h('a', { href: '#/' }, t.zumVerzeichnis))] };
}

function waehle(adresse: string): Ansicht {
  const [pfad = '', parameter = ''] = adresse.replace(/^#\/?/, '').split('?');
  const [seite = '', id, art, teil] = pfad.split('/');
  if (seite === '') return verzeichnis();
  if (seite === 'lizenzen') return lizenzAnsicht();
  if (seite === 'karten') return wiederholenAnsicht();
  if (seite === 'suche') return suchAnsicht(new URLSearchParams(parameter).get('q') ?? '');
  if (seite === 'fortschritt') return fortschrittAnsicht();
  const k = seite === 'kapitel' ? inhalt.kapitel.find((x) => x.id === id) : undefined;
  if (!k) return nichtGefunden();
  if (!art) return kapitelAnsicht(k);
  if (art === 'quellen') return quellenAnsicht(k, teil);
  const mitId = <T extends { id: string }>(liste: T[], ansicht: (x: T) => Ansicht) => {
    const x = liste.find((y) => y.id === teil);
    return x ? ansicht(x) : nichtGefunden();
  };
  if (art === 'lektion') return mitId(k.lektionen, (x) => lektionAnsicht(k, x));
  if (art === 'rezept') return mitId(k.rezepte, (x) => rezeptAnsicht(k, x));
  if (art === 'praxis') return mitId(k.praxis, (x) => praxisAnsicht(k, x));
  if (art === 'ordnen') return mitId(k.ordnen, (x) => ordnenAnsicht(k, x));
  if (art === 'fall') return mitId(k.faelle, (x) => fallAnsicht(k, x));
  if (art === 'pruefung') return pruefungAnsicht(k, Number(teil) as Stufe) ?? nichtGefunden();
  const nachStufe = { fehler: fehlerAnsicht, quiz: quizAnsicht, karten: kartenAnsicht }[art];
  return nachStufe && /^[123]$/.test(teil ?? '') ? nachStufe(k, Number(teil) as Stufe) : nichtGefunden();
}

const positionen = new Map<string, number>();
let vorwaerts = false;

function fuelle(): Ansicht {
  const ansicht = waehle(location.hash);
  main.replaceChildren();
  haenge(main, ansicht.elemente);
  document.title = `${ansicht.titel} – ${t.app}`;
  const seite = `#/${location.hash.replace(/^#\/?/, '').split(/[/?]/)[0]}`;
  const unterInhalt = seite === '#/kapitel' || seite === '#/lizenzen';
  for (const a of document.querySelectorAll('.app-nav a')) {
    const aktiv = a.getAttribute('href') === (unterInhalt ? '#/' : seite);
    if (aktiv) a.setAttribute('aria-current', unterInhalt ? 'true' : 'page');
    else a.removeAttribute('aria-current');
  }
  return ansicht;
}

/** vorher: Adresse der verlassenen Seite, beim ersten Aufruf null. */
function zeige(vorher: string | null) {
  const ersterAufruf = vorher === null;
  if (!ersterAufruf) positionen.set(vorher, window.scrollY);
  neueSeite();
  const ansicht = fuelle();
  if (!ersterAufruf) {
    window.scrollTo(0, vorwaerts ? 0 : positionen.get(location.hash) ?? 0);
    const titel = main.querySelector('h1');
    titel?.setAttribute('tabindex', '-1');
    titel?.focus({ preventScroll: true });
  }
  vorwaerts = false;
  ansicht.nachher?.(false);
}

function zeichneRahmen() {
  document.documentElement.lang = SPRACHEN[sprache].zahlen;
  document.querySelector('meta[name="description"]')?.setAttribute('content', t.beschreibung);
  sprung.textContent = t.sprungInhalt;
  kopf.replaceChildren(
    h('a', { href: '#/' }, t.app),
    h('nav', { class: 'app-nav', 'aria-label': t.navigation.name }, h('ul', {}, NAVIGATION.map(([href, name]) => h('li', {}, h('a', { href }, t.navigation[name]))))),
    h('div', { class: 'sprach-wahl', role: 'group', 'aria-label': t.sprachwahl }, (Object.keys(SPRACHEN) as Sprache[]).map((s) =>
      h('button', { type: 'button', lang: s, 'aria-pressed': String(s === sprache), 'aria-label': `${s.toUpperCase()}, ${SPRACHEN[s].name}`, onclick: () => schalteUm(s) }, s.toUpperCase()))));
  zeichneTimer();
  zeichneMeldungen();
}

/** Geschwister ohne Übersetzungshinweise, denn die gibt es nur in einer Sprache. */
const teileVon = (el: Element) => [...el.children].filter((x) => !x.classList.contains('uebersetzung-fehlt'));

/** Merkt sich das oberste sichtbare Element als Weg durch den Seitenaufbau. */
function merkeStelle(): () => void {
  if (window.scrollY === 0) return () => {};
  const oben = Math.max(0, kopf.getBoundingClientRect().bottom, leiste.getBoundingClientRect().bottom);
  const weg: number[] = [];
  let el: Element = main;
  for (;;) {
    const i = teileVon(el).findIndex((x) => x.getBoundingClientRect().height > 0 && x.getBoundingClientRect().bottom > oben + 1);
    if (i < 0) break;
    weg.push(i);
    el = teileVon(el)[i]!;
    if (el.getBoundingClientRect().top >= oben) break;
  }
  const abstand = el.getBoundingClientRect().top;
  return () => {
    let ziel: Element = main;
    for (const i of weg) ziel = teileVon(ziel)[i] ?? ziel;
    window.scrollBy({ top: ziel.getBoundingClientRect().top - abstand, behavior: 'instant' });
  };
}

function schalteUm(neu: Sprache) {
  if (neu === sprache) return;
  try { localStorage.setItem(SPRACHSCHLUESSEL, neu); } catch { /* gilt dann bis zum Schliessen */ }
  const stelleHer = merkeStelle();
  wechsleSprache(neu);
  zeichneRahmen();
  fuelle().nachher?.(true);
  stelleHer();
  kopf.querySelector<HTMLElement>('.sprach-wahl [aria-pressed="true"]')?.focus({ preventScroll: true });
}

const offeneMeldungen = new Map<string, () => Kind>();
function zeichneMeldungen() {
  meldungen.replaceChildren();
  haenge(meldungen, [...offeneMeldungen.values()].map((m) => m()));
}
function melde(name: string, inhaltDerMeldung: () => Kind) {
  if (offeneMeldungen.has(name)) return;
  offeneMeldungen.set(name, inhaltDerMeldung);
  zeichneMeldungen();
}
const meldeStoerung = () => melde('speicher', () => hinweis('warnung', h('p', {}, t.speicherStoerung)));
const meldeNeueVersion = () => melde('version', () => hinweis('tipp', h('p', {}, t.neueVersion), knopf(t.jetztLaden, () => location.reload())));

async function registriereOffline() {
  if (TESTSEITE || !import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const hatteVersion = navigator.serviceWorker.controller !== null;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hatteVersion) meldeNeueVersion();
  });
  try { await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }); }
  catch (e) { console.warn('Offline-Betrieb nicht verfügbar:', e); }
}

document.addEventListener('click', (e) => {
  if ((e.target as Element).closest?.('a[href^="#/"]')) vorwaerts = true;
});
window.addEventListener('hashchange', (e) => zeige(new URL(e.oldURL).hash));
history.scrollRestoration = 'manual';

let gespeicherteSprache: string | null = null;
try { gespeicherteSprache = localStorage.getItem(SPRACHSCHLUESSEL); } catch { /* Browsersprache gilt */ }
wechsleSprache(ersteSprache(gespeicherteSprache, navigator.language));
document.body.replaceChildren(sprung, kopf, leiste, meldungen, main);
speicher.beiStoerung = meldeStoerung;
await speicher.oeffne();
zeichneRahmen();
starteTimerAnzeige();
zeige(null);
void registriereOffline();
// Bittet den Browser, die Daten bei Platzmangel nicht zu löschen.
void navigator.storage?.persist?.().catch(() => false);
