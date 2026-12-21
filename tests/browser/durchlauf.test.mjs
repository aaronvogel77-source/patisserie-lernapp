// Spielt die gebaute Beispiel-App in Chromium durch. Start: npm run test:browser
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { after, before, test } from 'node:test';

const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = join(import.meta.dirname, '../..');
const bilder = process.env.BILDER_ORDNER;
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const UNTERORDNER = '/tief/lernapp/';
const KAP = '#/kapitel/01-testkapitel';

let ordner, server, port, browser, kontext, seite;
const maengel = [];

const starte = () => new Promise((fertig) => {
  server = createServer((anfrage, antwort) => {
    const pfad = new URL(anfrage.url, 'http://x').pathname;
    try {
      if (!pfad.startsWith(UNTERORDNER)) throw new Error('ausserhalb');
      const datei = pfad.slice(UNTERORDNER.length) || 'index.html';
      const inhalt = readFileSync(join(ordner, datei));
      antwort.writeHead(200, { 'content-type': TYPEN[extname(datei)] ?? 'application/octet-stream' }).end(inhalt);
    } catch { antwort.writeHead(404).end(); }
  }).listen(port ?? 0, () => { port = server.address().port; fertig(); });
});
const stoppe = () => new Promise((fertig) => { server.close(fertig); server.closeAllConnections(); });
const adresse = (hash = '') => `http://localhost:${port}${UNTERORDNER}${hash}`;
const gehe = async (hash) => { await seite.evaluate((h) => { location.hash = h; }, hash); await seite.waitForFunction((h) => location.hash === h, hash); };
const h1 = (text) => seite.getByRole('heading', { level: 1, name: text }).waitFor();
const bild = async (name) => { if (bilder) { mkdirSync(bilder, { recursive: true }); await seite.screenshot({ path: join(bilder, `${name}.png`), fullPage: true }); } };
const beobachte = (s) => {
  s.on('pageerror', (e) => maengel.push(`Skriptfehler: ${e.message}`));
  s.on('console', (m) => { if (m.type() === 'error') maengel.push(`Konsole: ${m.text()}`); });
};

before(async () => {
  ordner = mkdtempSync(join(tmpdir(), 'lernapp-web-'));
  cpSync(join(wurzel, 'dist-beispiel'), ordner, { recursive: true });
  await starte();
  browser = await chromium.launch();
  kontext = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true, locale: 'de-CH' });
  // Kein Kontakt zu YouTube im Test; geprüft wird nur, wann die Adresse angefragt wird.
  await kontext.route(/youtube/, (r) => r.fulfill({ contentType: 'text/html', body: 'Test' }));
  seite = await kontext.newPage();
  seite.setDefaultTimeout(5000);
  beobachte(seite);
  await seite.goto(adresse());
});
after(async () => { await browser?.close(); if (server?.listening) await stoppe(); rmSync(ordner, { recursive: true, force: true }); });

test('Inhaltsverzeichnis mit Bereichen und «folgt»', async () => {
  await h1('Inhaltsverzeichnis');
  assert.equal(await seite.locator('.bereich').count(), 2);
  assert.equal(await seite.locator('.kapitel-karte .folgt').count(), 2);
  await bild('verzeichnis');
  await seite.getByRole('link', { name: 'Testkapitel', exact: true }).click();
  await h1('Testkapitel');
  await bild('kapitel');
});

test('Lektion: Tiefen, Schema, Video erst nach Antippen, erledigt', async () => {
  const anfragen = [];
  seite.on('request', (r) => { if (/youtube|ytimg|google/.test(r.url())) anfragen.push(r.url()); });
  await seite.getByRole('link', { name: 'Beginnen: Erste Testlektion' }).click();
  await h1('Erste Testlektion');
  assert.equal(await seite.locator('details.tiefe[open]').count(), 0);
  await seite.locator('summary', { hasText: 'Erklärung' }).click();
  await seite.locator('summary', { hasText: 'Profiwissen' }).click();
  await seite.waitForFunction(() => document.querySelector('.schema-bild img')?.naturalWidth > 0);
  assert.equal(await seite.locator('.hinweis[data-art="warnung"]').count(), 1);
  await bild('lektion');
  assert.equal(anfragen.length, 0);
  await seite.getByRole('button', { name: /Video laden/ }).click();
  await seite.locator('iframe').waitFor();
  assert.match(await seite.locator('iframe').getAttribute('src'), /^https:\/\/www\.youtube-nocookie\.com\/embed\/TESTVIDEO01/);
  await seite.getByRole('button', { name: 'Als erledigt markieren' }).click();
  await seite.getByRole('link', { name: 'Weiter: Testrezept' }).click();
  await h1('Testrezept');
});

test('Rezept: Entwurf sichtbar, Umschalter Übung und Produktion', async () => {
  assert.equal(await seite.locator('.hinweis[data-art="entwurf"]').count(), 1);
  assert.match(await seite.locator('tfoot').innerText(), /113\sg/);
  await bild('rezept');
  await seite.getByRole('button', { name: 'Produktion' }).click();
  assert.match((await seite.locator('tfoot').innerText()).replace(/[’']/, ''), /1130\sg/);
  assert.equal(await seite.getByRole('button', { name: 'Produktion' }).getAttribute('aria-pressed'), 'true');
});

test('Fehlerdiagnose: Auswahl nach Produkt', async () => {
  await gehe(`${KAP}/fehler/1`);
  await h1('Fehlerdiagnose');
  assert.equal(await seite.locator('.fehler-karte').count(), 2);
  await seite.getByLabel('Produkt').selectOption('Testprodukt B');
  assert.equal(await seite.locator('.fehler-karte').count(), 1);
  await seite.getByText('Nicht zu retten.').waitFor();
  await bild('fehler');
});

test('Praxis: Checkliste, Timer, Selbstbewertung', async () => {
  await gehe(`${KAP}/praxis/testpraxis`);
  await h1('Testaufgabe');
  await seite.getByLabel('Erster Testpunkt').check();
  await seite.getByRole('group', { name: /Erstes Testkriterium/ }).getByLabel('Sicher').check();
  await seite.getByRole('group', { name: /Zweites Testkriterium/ }).getByLabel('Teilweise').check();
  await seite.getByRole('button', { name: 'Timer 10 min starten' }).click();
  await seite.getByRole('button', { name: 'Timer 0.05 min starten' }).click();
  await seite.getByText('Zeit abgelaufen').waitFor();
  await bild('praxis');
  await seite.locator('.timer', { hasText: 'Kurzer Testschritt' }).getByRole('button', { name: 'Beenden' }).click();
  assert.equal(await seite.locator('.timer').count(), 1);
});

test('Quiz: Begründung zu jeder Antwort, Auswertung', async () => {
  await gehe(`${KAP}/quiz/1`);
  const frage = seite.locator('.quiz-frage').first();
  assert.equal(await seite.locator('.begruendung:visible').count(), 0);
  await frage.getByRole('button', { name: 'Die falsche Testantwort' }).click();
  assert.equal(await frage.locator('.begruendung:visible').count(), 3);
  assert.equal(await frage.locator('.antwort[data-ergebnis="falsch"]').count(), 1);
  assert.equal(await frage.locator('.antwort[data-ergebnis="richtig"]').count(), 1);
  await seite.getByRole('button', { name: 'Zweite richtige Testantwort' }).click();
  await seite.getByText('1 von 2 richtig.').waitFor();
  await bild('quiz');
});

test('Karteikarten: nicht Gewusstes kommt wieder, Gewusstes erst später', async () => {
  await gehe(`${KAP}/karten/1`);
  await seite.locator('button.karteikarte', { hasText: 'Testvorderseite eins' }).click();
  await seite.getByText('Testrückseite eins').waitFor();
  await bild('karte');
  await seite.getByRole('button', { name: 'Nicht gewusst' }).click();
  await seite.locator('button.karteikarte', { hasText: 'Testvorderseite zwei' }).click();
  await seite.getByRole('button', { name: 'Gewusst', exact: true }).click();
  await seite.locator('button.karteikarte', { hasText: 'Testvorderseite eins' }).click();
  await seite.getByRole('button', { name: 'Gewusst', exact: true }).click();
  await seite.getByText(/Für heute ist alles gelernt.*Nächste Wiederholung/).waitFor();
});

test('Suche findet ohne Akzent, «Zurück» führt wieder zu den Treffern', async () => {
  await seite.getByRole('link', { name: 'Suche', exact: true }).click();
  await seite.getByLabel('Suche im Buch').fill('cremetest');
  await seite.getByText('1 Treffer').waitFor();
  assert.equal(await seite.locator('.suche mark').first().innerText(), 'Crèmetest');
  await bild('suche');
  await seite.getByRole('link', { name: 'Erste Testlektion' }).click();
  await h1('Erste Testlektion');
  await seite.goBack();
  await seite.getByText('1 Treffer').waitFor();
});

const pruefeStand = async () => {
  await gehe(KAP);
  await h1('Testkapitel');
  assert.match(await seite.locator('.fortschritt').first().innerText(), /4 von 7/);
  await gehe(`${KAP}/praxis/testpraxis`);
  assert.equal(await seite.getByLabel('Erster Testpunkt').isChecked(), true);
  assert.equal(await seite.getByRole('group', { name: /Erstes Testkriterium/ }).getByLabel('Sicher').isChecked(), true);
};

test('Fortschritt und Timer überstehen Neuladen', async () => {
  await seite.reload();
  await pruefeStand();
  assert.equal(await seite.locator('.timer', { hasText: 'Langer Testschritt' }).count(), 1);
});

test('Offline-Start: Server aus, neues Fenster, Kapitel und Bild da', async () => {
  await seite.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await stoppe();
  await kontext.setOffline(true);
  await seite.close();
  seite = await kontext.newPage();
  seite.setDefaultTimeout(5000);
  beobachte(seite);
  await seite.goto(adresse(`${KAP}/lektion/erste-lektion`));
  await h1('Erste Testlektion');
  await seite.locator('summary', { hasText: 'Erklärung' }).click();
  await seite.waitForFunction(() => document.querySelector('.schema-bild img')?.naturalWidth > 0);
  assert.equal(await seite.evaluate(() => document.fonts.ready.then(() => document.fonts.check('16px "Source Serif 4"'))), true);
  await seite.getByRole('button', { name: /Video laden/ }).click();
  await seite.getByText('Kein Internet.').waitFor();
  assert.equal(await seite.locator('iframe').count(), 0);
  await pruefeStand();
});

test('Neue Version: wird gemeldet, Fortschritt bleibt', async () => {
  // Neuer Stand auf dem Server: anderer Titel in index.html und andere Version im Service Worker.
  const html = join(ordner, 'index.html');
  writeFileSync(html, readFileSync(html, 'utf8').replace('lang="de-CH"', 'lang="de-CH" data-version="neu"'));
  const sw = join(ordner, 'sw.js');
  writeFileSync(sw, readFileSync(sw, 'utf8').replace(/PRAEFIX \+ "[^"]+"/, 'PRAEFIX + "neu"'));
  await kontext.setOffline(false);
  await starte();
  await seite.reload();
  await seite.getByRole('button', { name: 'Jetzt laden' }).click();
  await seite.locator('html[data-version="neu"]').waitFor({ state: 'attached' });
  await pruefeStand();
  assert.equal((await seite.evaluate(() => caches.keys())).length, 1, 'alter Zwischenspeicher ist entfernt');
});

test('Export, Import auf leerem Gerät, Ablehnung falscher Dateien', async () => {
  await gehe('#/fortschritt');
  const [download] = await Promise.all([seite.waitForEvent('download'), seite.getByRole('button', { name: 'Als Datei sichern' }).click()]);
  assert.match(download.suggestedFilename(), /^patisserie-fortschritt-\d{4}-\d\d-\d\d\.json$/);
  const datei = join(ordner, 'export.json');
  await download.saveAs(datei);
  await bild('fortschritt');

  const zweites = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  seite = await zweites.newPage();
  seite.setDefaultTimeout(5000);
  beobachte(seite);
  await seite.goto(adresse('#/fortschritt'));
  await seite.getByText('Noch nicht begonnen').waitFor();
  await seite.locator('#import-datei').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await seite.getByText('Import nicht möglich.').waitFor();
  await seite.locator('#import-datei').setInputFiles(datei);
  await seite.getByText(/Import fertig: \d+ Einträge übernommen/).waitFor();
  await seite.reload();
  await pruefeStand();
  await seite.setViewportSize({ width: 1440, height: 900 });
  await gehe(KAP);
  await bild('kapitel-breit');
});

test('Kein waagrechtes Scrollen bei 390, 820 und 1440 px', async () => {
  for (const width of [390, 820, 1440]) {
    await seite.setViewportSize({ width, height: 900 });
    for (const hash of ['#/', KAP, `${KAP}/lektion/erste-lektion`, `${KAP}/rezept/testrezept`, `${KAP}/praxis/testpraxis`, `${KAP}/quiz/1`, '#/suche', '#/fortschritt', '#/karten']) {
      await gehe(hash);
      const breite = await seite.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(breite <= width, `${hash} ist bei ${width} px ${breite} px breit`);
    }
  }
});

test('Unbekannte Adresse zeigt eine verständliche Seite', async () => {
  await gehe('#/kapitel/gibt-es-nicht');
  await h1('Nicht gefunden');
});

test('Keine Skriptfehler im ganzen Durchlauf', () => { assert.deepEqual(maengel, []); });
