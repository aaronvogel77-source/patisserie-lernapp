import type { Stufe } from './inhalt/typen.ts';
import { kapitelAnsicht, lektionAnsicht, quellenAnsicht, rezeptAnsicht, verzeichnis } from './app/ansichten/buch.ts';
import { fehlerAnsicht, kartenAnsicht, praxisAnsicht, quizAnsicht, wiederholenAnsicht } from './app/ansichten/ueben.ts';
import { fortschrittAnsicht, suchAnsicht } from './app/ansichten/werkzeuge.ts';
import { hinweis, inhalt, knopf, speicher, type Ansicht } from './app/bausteine.ts';
import { h, haenge } from './app/dom.ts';
import { leiste, starteTimerAnzeige } from './app/timer.ts';

// Als Glob eingebunden, damit die App auch ohne Stylesheet baut.
import.meta.glob('./styles/index.css', { eager: true });

const NAVIGATION = [['#/', 'Inhalt'], ['#/karten', 'Karteikarten'], ['#/suche', 'Suche'], ['#/fortschritt', 'Fortschritt']] as const;
const meldungen = h('div', { role: 'status' });
const main = h('main', { id: 'inhalt', tabindex: -1 });

function nichtGefunden(): Ansicht {
  return { titel: 'Nicht gefunden', elemente: [h('h1', {}, 'Nicht gefunden'), h('p', {}, 'Diese Seite gibt es nicht (mehr). ', h('a', { href: '#/' }, 'Zum Inhaltsverzeichnis'))] };
}

function waehle(adresse: string): Ansicht {
  const [pfad = '', parameter = ''] = adresse.replace(/^#\/?/, '').split('?');
  const [seite = '', id, art, teil] = pfad.split('/');
  if (seite === '') return verzeichnis();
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
  const nachStufe = { fehler: fehlerAnsicht, quiz: quizAnsicht, karten: kartenAnsicht }[art];
  return nachStufe && /^[123]$/.test(teil ?? '') ? nachStufe(k, Number(teil) as Stufe) : nichtGefunden();
}

const positionen = new Map<string, number>();
let vorwaerts = false;

/** vorher: Adresse der verlassenen Seite, beim ersten Aufruf null. */
function zeige(vorher: string | null) {
  const ersterAufruf = vorher === null;
  if (!ersterAufruf) positionen.set(vorher, window.scrollY);
  const angezeigt = location.hash;
  const ansicht = waehle(angezeigt);
  main.replaceChildren();
  haenge(main, ansicht.elemente);
  document.title = `${ansicht.titel} – Patisserie-Lernapp`;
  const seite = `#/${angezeigt.replace(/^#\/?/, '').split(/[/?]/)[0]}`;
  for (const a of document.querySelectorAll('.app-nav a')) {
    const aktiv = a.getAttribute('href') === (seite === '#/kapitel' ? '#/' : seite);
    if (aktiv) a.setAttribute('aria-current', seite === '#/kapitel' ? 'true' : 'page');
    else a.removeAttribute('aria-current');
  }
  if (!ersterAufruf) {
    window.scrollTo(0, vorwaerts ? 0 : positionen.get(angezeigt) ?? 0);
    const titel = main.querySelector('h1');
    titel?.setAttribute('tabindex', '-1');
    titel?.focus({ preventScroll: true });
  }
  vorwaerts = false;
  ansicht.nachher?.();
}

function meldeStoerung() {
  if (!speicher.stoerung || meldungen.querySelector('[data-meldung="speicher"]')) return;
  const el = hinweis('warnung', h('p', {}, 'Der Browser speichert den Fortschritt nicht. Beim Schliessen geht er verloren. Verlasse den privaten Modus oder sichere den Stand unter «Fortschritt» als Datei.'));
  el.dataset.meldung = 'speicher';
  meldungen.append(el);
}

function meldeNeueVersion() {
  meldungen.append(hinweis('tipp', h('p', {}, 'Eine neue Version ist bereit. Dein Fortschritt bleibt erhalten.'), knopf('Jetzt laden', () => location.reload())));
}

async function registriereOffline() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const hatteVersion = navigator.serviceWorker.controller !== null;
  let gemeldet = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hatteVersion && !gemeldet) { gemeldet = true; meldeNeueVersion(); }
  });
  try { await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }); }
  catch (e) { console.warn('Offline-Betrieb nicht verfügbar:', e); }
}

document.addEventListener('click', (e) => {
  if ((e.target as Element).closest?.('a[href^="#/"]')) vorwaerts = true;
});
window.addEventListener('hashchange', (e) => zeige(new URL(e.oldURL).hash));
history.scrollRestoration = 'manual';

document.body.replaceChildren(
  h('a', {
    class: 'sprunglink', href: '#inhalt',
    onclick: (e) => { e.preventDefault(); main.focus(); },
  }, 'Zum Inhalt springen'),
  h('header', { class: 'app-kopf' },
    h('a', { href: '#/' }, 'Patisserie-Lernapp'),
    h('nav', { class: 'app-nav', 'aria-label': 'Hauptnavigation' }, h('ul', {}, NAVIGATION.map(([href, text]) => h('li', {}, h('a', { href }, text)))))),
  leiste, meldungen, main);

speicher.beiStoerung = meldeStoerung;
await speicher.oeffne();
starteTimerAnzeige();
zeige(null);
void registriereOffline();
// Bittet den Browser, die Daten bei Platzmangel nicht zu löschen.
void navigator.storage?.persist?.().catch(() => false);
