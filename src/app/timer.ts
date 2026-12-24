import type { TimerStand } from '../fortschritt/speicher.ts';
import { inhalt, knopf, speicher } from './bausteine.ts';
import { t } from '../sprache/index.ts';
import { h, ohneFormat } from './dom.ts';

/** Laufende Timer. Sie rechnen mit der Endzeit und stimmen darum auch nach Neuladen oder gesperrtem Bildschirm. */
export const leiste = h('aside', { class: 'timer-leiste', hidden: true });
let ton: AudioContext | null = null;
let tonFehlt = false;
const tonHinweisText = h('small', {});
const tonHinweis = h('p', { class: 'timer-hinweis', role: 'status' }, tonHinweisText);
const gemeldet = new Set<string>();

const zeigeZeit = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const teile = [Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0'));
  return s >= 3600 ? [Math.floor(s / 3600), ...teile].join(':') : teile.join(':');
};

/** Browser erlauben Ton nur, wenn er beim Antippen vorbereitet wurde. Das gilt nach jedem Neuladen neu. */
function bereiteTonVor() {
  if (tonFehlt || ton?.state === 'running') return;
  try {
    if (!ton) {
      ton = new AudioContext();
      ton.onstatechange = zeichneTonHinweis;
    }
    ton.resume().then(zeichneTonHinweis, () => { /* Der Hinweis «Noch kein Ton» bleibt stehen */ });
  } catch { tonFehlt = true; }
  zeichneTonHinweis();
}

/** Sagt, ob beim Ablauf ein Ton möglich ist. Ein laufender Ton ist bei gesperrtem Gerät nicht gesichert. */
function zeichneTonHinweis() {
  const text = tonFehlt ? t.tonFehlt : `${ton?.state === 'running' ? '' : t.tonAus} ${t.offenLassen}`.trim();
  if (tonHinweisText.textContent !== text) tonHinweisText.textContent = text;
  tonHinweis.hidden = ![...speicher.timer.values()].some((s) => s.ende > Date.now());
}

export function starteTimer(stand: Omit<TimerStand, 'ende'>, minuten: number) {
  bereiteTonVor();
  gemeldet.delete(stand.id);
  void speicher.setzeTimer({ ...stand, ende: Date.now() + minuten * 60_000 });
  zeichneTimer();
}

function piepse() {
  if (ton?.state !== 'running') return;
  for (const versatz of [0, 0.4, 0.8]) {
    const quelle = ton.createOscillator();
    const laut = ton.createGain();
    quelle.frequency.value = 880;
    laut.gain.value = 0.25;
    quelle.connect(laut).connect(ton.destination);
    quelle.start(ton.currentTime + versatz);
    quelle.stop(ton.currentTime + versatz + 0.2);
  }
}

/** Name in der aktuellen Sprache; der gespeicherte Name gilt, wenn es die Aufgabe nicht mehr gibt. */
function nameVon(stand: TimerStand) {
  const [kapitel, aufgabe, i] = stand.id.split('/');
  const text = inhalt.kapitel.find((k) => k.id === kapitel)?.praxis.find((p) => p.id === aufgabe)?.zeitplan[Number(i)]?.taetigkeit;
  return text ? ohneFormat(text) : stand.name;
}

export function zeichneTimer() {
  leiste.setAttribute('aria-label', t.timer);
  leiste.hidden = speicher.timer.size === 0;
  leiste.replaceChildren(...[...speicher.timer.values()].map((stand) =>
    h('div', { class: 'timer', 'data-id': stand.id },
      h('a', { href: stand.pfad }, nameVon(stand)),
      h('span', { role: 'timer' }, zeigeZeit(stand.ende - Date.now())),
      h('span', { role: 'alert' }),
      knopf(t.timerBeenden, () => { void speicher.entferneTimer(stand.id); zeichneTimer(); }))), tonHinweis);
  ticke();
}

function ticke() {
  zeichneTonHinweis();
  for (const el of leiste.querySelectorAll<HTMLElement>('.timer')) {
    const stand = speicher.timer.get(el.dataset.id!);
    if (!stand) continue;
    const rest = stand.ende - Date.now();
    el.querySelector('[role="timer"]')!.textContent = zeigeZeit(rest);
    if (rest <= 0) {
      const meldung = el.querySelector('[role="alert"]')!;
      if (!meldung.textContent) meldung.textContent = t.zeitAbgelaufen;
      if (!gemeldet.has(stand.id)) {
        gemeldet.add(stand.id);
        piepse();
        navigator.vibrate?.([300, 150, 300]);
      }
    }
  }
}

export function starteTimerAnzeige() {
  zeichneTimer();
  // Nach dem Neuladen genügt das erste Antippen irgendwo auf der Seite.
  for (const ereignis of ['click', 'keydown']) {
    document.addEventListener(ereignis, () => { if (speicher.timer.size) bereiteTonVor(); }, { capture: true });
  }
  window.setInterval(ticke, 500);
}
