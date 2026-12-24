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
  assert.match(await seite.locator('iframe').getAttribute('src'), /^https:\/\/www\.youtube-nocookie\.com\/embed\/TESTVIDEO01\?(?=.*cc_load_policy=1)(?=.*cc_lang_pref=en)/);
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

test('Gelatine umrechnen: Sorte, eigener Wert, beide Mengen, gemerkt, Ausdruck', async () => {
  const text = async (wo) => (await seite.locator(wo).innerText()).replace(/\s+/g, ' ').replace(/[’']/g, '');
  const wahl = seite.locator('#gelatine');
  assert.equal(await wahl.count(), 0, 'Rezept ohne Feld bloom hat keine Umrechnung');
  await gehe(`${KAP}/rezept/testgelatine`);
  await h1('Testrezept mit Gelatine');
  assert.equal(await wahl.inputValue(), 'rezept');
  assert.match(await text('.gelatine-wahl'), /Faustformel: zuerst einen Probeansatz machen\. Massgebend ist der Bloom-Wert auf der Packung\..*Q15/);
  await seite.getByRole('button', { name: 'Übung' }).click();
  assert.equal(await text('tfoot'), 'Total 100 g');
  await seite.getByText('Ergibt: 1 Testportion').waitFor();
  await wahl.selectOption('silber');
  assert.match(await text('.zutaten-tabelle'), /Gelatine, 160 Bloom Umgerechnet, im Rezept: Testgelatine, 225 Bloom 11\.9 g im Rezept: 10 g.*Testwasser Umgerechnet von 225 auf 160 Bloom 71\.2 g im Rezept: 60 g.*Testzutat D 30 g/);
  assert.match(await text('tfoot'), /113\.1 g im Rezept: 100 g/);
  await seite.getByText(/Ergibt im Originalrezept: 1 Testportion.*Mit deiner Gelatine gilt das Total der Tabelle: 113\.1\sg\./s).waitFor();
  await seite.getByRole('button', { name: 'Produktion' }).click();
  assert.match(await text('tfoot'), /1130\.1 g im Rezept: 1000 g/);
  await bild('gelatine');

  await seite.emulateMedia({ media: 'print' });
  assert.equal(await seite.locator('.umrechnung').first().isVisible(), true);
  assert.equal(await seite.getByText('Faustformel').isVisible(), true);
  await bild('gelatine-druck');
  await seite.emulateMedia({ media: 'screen' });

  await wahl.selectOption('anderer');
  await seite.getByText('Gib einen Bloom-Wert von 50 bis 300 ein.').waitFor();
  assert.equal(await seite.locator('.umgerechnet').count(), 0, 'ohne gültigen Wert gelten die Mengen im Rezept');
  await seite.getByLabel('Bloom-Wert').pressSequentially('100');
  assert.match(await text('tfoot'), /1350 g im Rezept: 1000 g/);
  await bild('gelatine-eigener-wert');
  await schalte('EN');
  await seite.getByText('Converted from 225 to 100 Bloom').first().waitFor();
  assert.equal(await seite.getByLabel('Your gelatine').inputValue(), 'anderer');
  await bild('gelatine-en');
  await schalte('DE');
  await seite.reload();
  await h1('Testrezept mit Gelatine');
  assert.equal(await seite.getByLabel('Bloom-Wert').inputValue(), '100');
  assert.equal(await seite.locator('.umgerechnet').count(), 3);
});

test('Fehlerdiagnose: Auswahl nach Produkt', async () => {
  await gehe(`${KAP}/fehler/1`);
  await h1('Fehlerdiagnose');
  assert.equal(await seite.locator('.fehler-karte').count(), 2);
  await seite.getByLabel('Produkt').selectOption('Testprodukt B');
  assert.equal(await seite.locator('.fehler-karte').count(), 1);
  await seite.getByText('Nicht zu retten.').waitFor();
  await seite.getByLabel('Produkt').selectOption('Testprodukt A');
  assert.match(await seite.locator('.fehler-karte dl').innerText(), /Testursache \[Q1\]\.[\s\S]*Testvorbeugung\. \[Q15\]/, 'am Ende nur die noch nicht genannte Quelle');
  await bild('fehler');
});

test('Praxis: Checkliste, Timer, Selbstbewertung', async () => {
  await gehe(`${KAP}/praxis/testpraxis`);
  await h1('Testaufgabe');
  assert.deepEqual(await seite.locator('.praxis li a[href*="/rezept/"]').allInnerTexts(), ['Testrezept', 'Testrezept mit Gelatine']);
  await seite.getByText('Mindestens ein Rezept zu dieser Aufgabe').waitFor();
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

const schalte = (s) => seite.locator('.sprach-wahl button', { hasText: s }).click();

test('Umschalten im Rezept: Menge, Stelle und Zahlenformat', async () => {
  // Ab Tabletbreite bleibt der Kopf beim Scrollen stehen, der Schalter ist also mitten im Rezept erreichbar.
  await seite.setViewportSize({ width: 820, height: 900 });
  await gehe(`${KAP}/rezept/testrezept`);
  await seite.getByRole('button', { name: 'Produktion' }).click();
  const schritt = seite.locator('.rezept-schritt').nth(1);
  // Der Schritt steht als oberstes sichtbares Element direkt unter dem Kopf.
  await schritt.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - document.querySelector('.timer-leiste').getBoundingClientRect().bottom - 2));
  await schritt.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - document.querySelector('.timer-leiste').getBoundingClientRect().bottom - 2));
  const vorher = (await schritt.boundingBox()).y;
  await seite.evaluate(() => { window.nichtNeuGeladen = true; });
  // Echter Mausklick, weil locator.click() die Seite vorher selbst verschiebt.
  const taste = await seite.locator('.sprach-wahl button', { hasText: 'EN' }).boundingBox();
  await seite.mouse.click(taste.x + taste.width / 2, taste.y + taste.height / 2);
  await seite.getByText('Second test step').waitFor();
  const nachher = (await schritt.boundingBox()).y;
  assert.ok(Math.abs(nachher - vorher) < 3, `die Leseposition bleibt (${vorher} zu ${nachher})`);
  assert.equal(await seite.evaluate(() => window.nichtNeuGeladen), true);
  assert.equal(await seite.getByRole('button', { name: 'Production' }).getAttribute('aria-pressed'), 'true');
  assert.match(await seite.locator('tfoot').innerText(), /1,130\sg/);
  assert.match(await seite.locator('.rezept').innerText(), /Allergens: Milk, Tree nuts \(test nut\)/);
  assert.equal(await seite.locator('html').getAttribute('lang'), 'en-GB');
  assert.equal(await seite.title(), 'Test recipe – Pastry Learning App');
  assert.equal(await seite.evaluate(() => document.activeElement.textContent), 'EN');
  await bild('rezept-en');
  await seite.setViewportSize({ width: 390, height: 844 });
});

test('Umschalten im Quiz: gegebene Antwort und Reihenfolge bleiben', async () => {
  await gehe(`${KAP}/quiz/1`);
  const frage = seite.locator('.quiz-frage').first();
  await frage.getByRole('button', { name: 'The wrong test answer' }).click();
  const richtigAn = () => frage.locator('.antwort').evaluateAll((a) => a.map((x) => x.dataset.ergebnis ?? ''));
  const vorher = await richtigAn();
  await schalte('DE');
  await frage.getByText('Falsch. Die richtige Antwort ist markiert.').waitFor();
  assert.deepEqual(await richtigAn(), vorher);
  await seite.getByRole('button', { name: 'Zweite richtige Testantwort' }).click();
  await schalte('EN');
  await seite.getByText('1 of 2 correct.').waitFor();
  await bild('quiz-en');
});

test('Umschalten bei Lektion, Karte, Fehlerdiagnose und Praxis', async () => {
  await gehe(`${KAP}/lektion/erste-lektion`);
  await seite.locator('summary', { hasText: 'Explanation' }).click();
  assert.match(await seite.locator('.schema-bild img').getAttribute('src'), /test-schema\.en\.svg/);
  await schalte('DE');
  await seite.getByText('Testpunkt zwei').waitFor();
  assert.equal(await seite.locator('details[open]').count(), 1);
  assert.match(await seite.locator('.schema-bild img').getAttribute('src'), /test-schema\.svg/);

  await gehe(`${KAP}/karten/1`);
  await seite.getByRole('button', { name: 'Trotzdem alle üben' }).click();
  await seite.locator('button.karteikarte').click();
  await schalte('EN');
  await seite.getByText(/^Test back (one|two)/).waitFor();

  await gehe(`${KAP}/fehler/1`);
  await seite.getByLabel('Product').selectOption('Test product B');
  await schalte('DE');
  await seite.getByText('Testfehlerbild zwei').waitFor();
  assert.equal(await seite.locator('.fehler-karte').count(), 1);

  await schalte('EN');
  await gehe(`${KAP}/praxis/testpraxis`);
  assert.equal(await seite.getByLabel('First test item').isChecked(), true, 'deutsch gesetztes Häkchen gilt auch englisch');
  await seite.getByLabel('Second test item').check();
  await seite.locator('.timer', { hasText: 'Long test step' }).waitFor();
  await schalte('DE');
  assert.equal(await seite.getByLabel('Zweiter Testpunkt').isChecked(), true);
  await seite.locator('.timer', { hasText: 'Langer Testschritt' }).waitFor();
});

test('Rechte und Lizenzen: Schriften, Namensnennung, Schemas, englische Quellenangaben', async () => {
  await gehe('#/');
  await seite.getByRole('link', { name: 'Rechte und Lizenzen' }).click();
  await h1('Rechte und Lizenzen');
  const links = await seite.getByRole('link', { name: /: Lizenztext$/ }).evaluateAll((a) => a.map((x) => x.href));
  assert.equal(links.length, 2);
  for (const l of links) assert.match(await seite.evaluate((x) => fetch(x).then((r) => r.text()), l), /SIL OPEN FONT LICENSE/);
  await bild('lizenzen');
  await gehe(`${KAP}/quellen`);
  await seite.getByText('Namensnennung: Test source by Test Author').waitFor();
  await schalte('EN');
  const liste = await seite.locator('.quellen-liste').innerText();
  assert.match(liste, /Test source one, test publisher[\s\S]*Rights: CC BY 4\.0, test rights/);
  assert.equal(await seite.locator('.quellen-liste [lang="de"]').count(), 0);
  await schalte('DE');
  await gehe(`${KAP}/lektion/erste-lektion`);
  await seite.locator('summary', { hasText: 'Erklärung' }).click();
  await seite.getByText('Eigene Zeichnung').waitFor();
});

test('Fehlende Übersetzung: deutscher Text mit Hinweis', async () => {
  await schalte('EN');
  await gehe(`${KAP}/lektion/zweite-lektion`);
  await seite.getByText('Not yet translated', { exact: true }).waitFor();
  await seite.getByText('Zweiter Testmerksatz.').waitFor();
  await bild('unuebersetzt');
  await gehe(`${KAP}/lektion/erste-lektion`);
  await h1('First test lesson');
  assert.equal(await seite.locator('.uebersetzung-fehlt').count(), 0);
});

test('Suche je Sprache', async () => {
  await gehe('#/suche');
  await seite.getByLabel('Search the book').fill('buttertest');
  await seite.getByText('1 result').waitFor();
  await schalte('DE');
  await seite.getByText('Keine Treffer.').waitFor();
  assert.equal(await seite.getByLabel('Suche im Buch').inputValue(), 'buttertest');
  await seite.getByLabel('Suche im Buch').fill('cremetest');
  await seite.getByText('1 Treffer').waitFor();
});

const pruefeStand = async () => {
  await gehe(KAP);
  await h1('Testkapitel');
  assert.match(await seite.locator('.fortschritt').first().innerText(), /4 von 8/);
  await gehe(`${KAP}/praxis/testpraxis`);
  assert.equal(await seite.getByLabel('Erster Testpunkt').isChecked(), true);
  assert.equal(await seite.getByRole('group', { name: /Erstes Testkriterium/ }).getByLabel('Sicher').isChecked(), true);
};

test('Fortschritt und Timer überstehen Neuladen', async () => {
  await seite.reload();
  await pruefeStand();
  assert.equal(await seite.locator('.timer', { hasText: 'Langer Testschritt' }).count(), 1);
});

test('Timer-Ton: nach dem Neuladen erst nach einem Antippen, dann auch bei Ablauf', async () => {
  const eigenes = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-CH' });
  await eigenes.addInitScript(() => {
    window.toene = 0;
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...a) { window.toene++; return start.apply(this, a); };
  });
  const s = await eigenes.newPage();
  s.setDefaultTimeout(8000);
  beobachte(s);
  const laufe = async (antippen) => {
    await s.goto(adresse(`${KAP}/praxis/testpraxis`));
    await s.reload();
    await s.getByRole('button', { name: 'Timer 0.05 min starten' }).click();
    await s.locator('.timer-hinweis', { hasText: /^App offen/ }).waitFor();
    await s.waitForTimeout(300); // Der Timer muss gespeichert sein, bevor die Seite neu lädt
    await s.reload();
    await s.locator('.timer-hinweis', { hasText: 'Noch kein Ton: einmal auf die Seite tippen' }).waitFor();
    if (bilder && antippen) await s.screenshot({ path: join(bilder, 'timer-ton.png') });
    if (antippen) {
      await s.locator('h1').click();
      await s.locator('.timer-hinweis', { hasText: /^App offen/ }).waitFor();
    }
    await s.getByText('Zeit abgelaufen').waitFor();
    assert.equal(await s.locator('.timer-hinweis').isVisible(), false);
    const toene = await s.evaluate(() => window.toene);
    await s.locator('.timer').getByRole('button', { name: 'Beenden' }).click();
    return toene;
  };
  assert.equal(await laufe(true), 3);
  assert.equal(await laufe(false), 0);
  await eigenes.close();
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

test('Sprachwahl gilt offline und nach neuem Start', async () => {
  await schalte('EN');
  await gehe(`${KAP}/lektion/erste-lektion`);
  await seite.reload();
  await h1('First test lesson');
  await seite.locator('summary', { hasText: 'Explanation' }).click();
  await seite.waitForFunction(() => document.querySelector('.schema-bild img')?.naturalWidth > 0);
  await schalte('DE');
  await h1('Erste Testlektion');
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

  const zweites = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'de-CH' });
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
  for (const [width, sprache] of [[390, 'DE'], [390, 'EN'], [820, 'DE'], [820, 'EN'], [1440, 'DE'], [1440, 'EN']]) {
    await seite.setViewportSize({ width, height: 900 });
    await schalte(sprache);
    for (const hash of ['#/', KAP, `${KAP}/lektion/erste-lektion`, `${KAP}/rezept/testrezept`, `${KAP}/rezept/testgelatine`, `${KAP}/praxis/testpraxis`, `${KAP}/quiz/1`, '#/suche', '#/fortschritt', '#/karten', '#/lizenzen']) {
      await gehe(hash);
      const breite = await seite.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(breite <= width, `${hash} ist bei ${width} px (${sprache}) ${breite} px breit`);
    }
  }
});

test('Erster Start mit fremdsprachigem Browser zeigt Englisch', async () => {
  const drittes = await browser.newContext({ locale: 'fr-CH' });
  const s = await drittes.newPage();
  beobachte(s);
  await s.goto(adresse());
  await s.getByRole('heading', { level: 1, name: 'Table of contents' }).waitFor();
  // Kein deutscher Oberflächentext darf stehen bleiben.
  for (const hash of ['#/', KAP, `${KAP}/lektion/erste-lektion`, `${KAP}/rezept/testrezept`, `${KAP}/rezept/testgelatine`, `${KAP}/fehler/1`, `${KAP}/praxis/testpraxis`, `${KAP}/quiz/1`, `${KAP}/karten/1`, `${KAP}/quellen`, '#/lizenzen', '#/suche', '#/fortschritt', '#/karten', '#/weg']) {
    await s.evaluate((x) => { location.hash = x; }, hash);
    await s.waitForTimeout(50);
    const text = await s.evaluate(() => {
      const kopie = document.body.cloneNode(true);
      kopie.querySelectorAll('[lang="de"], script').forEach((x) => x.remove());
      return [kopie.textContent, ...[...kopie.querySelectorAll('[aria-label], [placeholder]')].map((x) => `${x.getAttribute('aria-label')} ${x.getAttribute('placeholder')}`)].join(' ').replace('DE, Deutsch', '').replace(/Zweite Testlektion/g, '');
    });
    assert.doesNotMatch(text, /[äöüÄÖÜ]|\b(und|der|die|das|nicht|ist|Lektion|Rezept|Inhalt|Suche|Stufe|Quelle)\b/, hash);
  }
  await drittes.close();
});

test('Unbekannte Adresse zeigt eine verständliche Seite', async () => {
  await schalte('DE');
  await gehe('#/kapitel/gibt-es-nicht');
  await h1('Nicht gefunden');
});

test('Keine Skriptfehler im ganzen Durchlauf', () => { assert.deepEqual(maengel, []); });
