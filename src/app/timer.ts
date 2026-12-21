import type { TimerStand } from '../fortschritt/speicher.ts';
import { knopf, speicher } from './bausteine.ts';
import { h } from './dom.ts';

/** Laufende Timer. Sie rechnen mit der Endzeit und stimmen darum auch nach Neuladen oder gesperrtem Bildschirm. */
export const leiste = h('aside', { class: 'timer-leiste', 'aria-label': 'Timer', hidden: true });
let ton: AudioContext | null = null;
const gemeldet = new Set<string>();

const zeigeZeit = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const teile = [Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0'));
  return s >= 3600 ? [Math.floor(s / 3600), ...teile].join(':') : teile.join(':');
};

export function starteTimer(stand: Omit<TimerStand, 'ende'>, minuten: number) {
  // Browser erlauben Ton nur, wenn er beim Antippen vorbereitet wurde.
  try { ton ??= new AudioContext(); void ton.resume(); } catch { /* Anzeige genügt */ }
  gemeldet.delete(stand.id);
  void speicher.setzeTimer({ ...stand, ende: Date.now() + minuten * 60_000 });
  zeichne();
}

function piepse() {
  if (!ton) return;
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

function zeichne() {
  leiste.hidden = speicher.timer.size === 0;
  leiste.replaceChildren(...[...speicher.timer.values()].map((t) =>
    h('div', { class: 'timer', 'data-id': t.id },
      h('a', { href: t.pfad }, t.name),
      h('span', { role: 'timer' }, zeigeZeit(t.ende - Date.now())),
      h('span', { role: 'alert' }),
      knopf('Beenden', () => { void speicher.entferneTimer(t.id); zeichne(); }))));
  ticke();
}

function ticke() {
  for (const el of leiste.querySelectorAll<HTMLElement>('.timer')) {
    const t = speicher.timer.get(el.dataset.id!);
    if (!t) continue;
    const rest = t.ende - Date.now();
    el.querySelector('[role="timer"]')!.textContent = zeigeZeit(rest);
    if (rest <= 0) {
      const meldung = el.querySelector('[role="alert"]')!;
      if (!meldung.textContent) meldung.textContent = 'Zeit abgelaufen';
      if (!gemeldet.has(t.id)) {
        gemeldet.add(t.id);
        piepse();
        navigator.vibrate?.([300, 150, 300]);
      }
    }
  }
}

export function starteTimerAnzeige() {
  zeichne();
  window.setInterval(ticke, 500);
}
