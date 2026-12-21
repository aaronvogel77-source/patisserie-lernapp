import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leseBloom, rechneUm, umrechnungsfaktor } from '../src/inhalt/gelatine.ts';
import type { Zutat } from '../src/inhalt/typen.ts';

const zutat = (name: string, uebung: number | null, mehr: Partial<Zutat> = {}): Zutat =>
  ({ name, uebung, produktion: uebung === null ? null : uebung * 10, gruppe: '', hinweis: '', bloom: null, gelatinewasser: false, ...mehr });

test('Kontrollwert aus Q15: 10 g mit 225 Bloom sind 11.86 g mit 160 Bloom', () => {
  assert.equal((10 * umrechnungsfaktor(225, 160)).toFixed(2), '11.86');
});
test('Gelatine und Wasser im gleichen Verhältnis, übrige Zutaten unverändert, auf 0.1 g gerundet', () => {
  const zutaten = [zutat('Gelatine', 10, { bloom: 225 }), zutat('Wasser', 60, { gelatinewasser: true }), zutat('Rahm', 12.55)];
  assert.deepEqual(rechneUm(zutaten, 'uebung', 160).map((z) => [z.menge, z.von]), [[11.9, 225], [71.2, 225], [12.55, null]]);
  assert.deepEqual(rechneUm(zutaten, 'produktion', 160).map((z) => z.menge), [118.6, 711.5, 125.5]);
});
test('Ohne Wahl, bei gleichem Bloom und ohne Feld bleibt alles wie im Rezept', () => {
  const mit = [zutat('Gelatine', 10, { bloom: 200 }), zutat('Wasser', 60, { gelatinewasser: true })];
  for (const eigen of [null, 200]) assert.deepEqual(rechneUm(mit, 'uebung', eigen).map((z) => [z.menge, z.von]), [[10, null], [60, null]]);
  assert.deepEqual(rechneUm([zutat('Gelatine', 10), zutat('Wasser', 60, { gelatinewasser: true })], 'uebung', 120).map((z) => z.menge), [10, 60]);
});
test('Zwei Gelatinen: Wasser folgt der Gelatine seiner Gruppe; offene Mengen bleiben offen', () => {
  const zutaten = [zutat('A', 10, { bloom: 100, gruppe: 'a' }), zutat('B', 10, { bloom: 400 / 4 * 2.25, gruppe: 'b' }),
    zutat('Wasser B', 100, { gelatinewasser: true, gruppe: 'b' }), zutat('offen', null, { bloom: 200 })];
  assert.deepEqual(rechneUm(zutaten, 'uebung', 100).map((z) => z.menge), [10, 15, 150, null]);
});
test('Eigener Bloom-Wert: Grenzen und Eingaben', () => {
  assert.deepEqual(['50', '300', '49', '301', '', 'abc', '1e2', ' 182 ', '182,5'].map(leseBloom), [50, 300, null, null, null, null, null, 182, 182.5]);
});
