# Fachprüfung Kapitel 1 «Cremen und Ganache» (Stand Commit bb8c10d)

## Urteil: nach Korrekturen freigeben
- Die Rechnungen stimmen, und die geprüften Zahlen sind richtig aus den Quellen übernommen.
- Die Mängel liegen vor allem im Ablauf: fehlende Temperaturen, Zeiten und Abbruchkriterien, keine Warnung vor Verbrennungen.
- B1 bis B3 müssen vor der Übergabe an didaktiker und uebersetzer behoben sein. Nichts wurde nachgekocht.

## Blockierend

**B1. Mousseline: Der Ablauf führt voraussichtlich zum Gerinnen.** `rezepte/04-mousseline.yaml`, Schritte 1 und 3; `lektionen/09`, «Mousseline»
- Fehler: Kühlschrankkalte Creme (500 g) kommt zu weicher Butter (150 g). Überschlagen ergibt das rund 7 °C, die Butter erstarrt in Körnchen. Das Anwärmen steht nur als Reparatur da.
- «Eine belegte Zieltemperatur fehlt uns» stimmt für die Butter nicht. Q7-Fette nennt 65 °F (18 °C) zum Aufschlagen, bei mittlerer Geschwindigkeit, und rund 20 °C als Arbeitstemperatur.
- Korrektur: «Butter auf rund 18 bis 20 °C bringen [Q7]. Creme glatt rühren und kurz vor dem Mischen auf dieselbe Temperatur bringen (eigene Festlegung). Danach sofort verarbeiten und kühlen.» Thermometer in die Geräteliste. In `fakten.md` nachtragen.

**B2. Rahmenganache: Die Temperaturführung funktioniert so nicht.** `rezepte/09`, Schritte 3 bis 5; Hinweis «einwandfrei temperiert»
- Fehler 1: Nach dem Übergiessen liegt die Masse überschlagen bei 45 bis 50 °C. «Weiter emulgieren, bis rund 30 °C» kühlt nicht, der Stabmixer erwärmt sogar.
- Fehler 2: Bei dieser Temperatur schmelzen die stabilen Kristalle. Der Hinweis «temperiert» nützt dann nichts. Q5a (Abschnitt 3.1) verlangt aber genügend Beta-V-Kristalle.
- Korrektur: Emulgieren und Abkühlen trennen. Zuerst glatt mixen, dann unter gelegentlichem Rühren auf rund 30 °C abkühlen lassen, kurz nachmixen, giessen. Alternativ Weg 2 aus Q5a: Rahm mit gelösten Zuckern auf höchstens 40 °C abkühlen und zu flüssiger, temperierter Couverture geben. Die Leitung sollte einen Weg wählen und ihn in der Probecharge testen.
- Dasselbe Problem in `lektionen/07`, Profiwissen: «Verwende deshalb einwandfreie Couverture ohne grauen Belag» löst das Kristallproblem bei fast kochendem Rahm nicht. Ergänzen: auf rund 30 °C führen, ruhig auskühlen lassen.

**B3. Im ganzen Kapitel fehlt eine Warnung vor Verbrennungen.** Suche nach «verbrenn/verbrüh» ergibt null Treffer.
- Betroffen: Lektionen 03, 06, 07, 10, 11 und die Rezepte 01, 02, 05 bis 09.
- Korrektur: Warnbox in Lektion 06: «Kochende Stärkecreme spritzt und klebt auf der Haut. Langer Schwingbesen, mittlere Hitze, trockene Tücher.» In 07 und 10 sowie den Mixrezepten: «Becher höchstens zur Hälfte füllen, Stabmixer erst eingetaucht einschalten und vor dem Herausziehen ausschalten.»

## Wichtig

**W1. Crème pâtissière: Kochende nicht eindeutig.** `rezepte/01`, Schritt 5; `lektionen/06`, Schritt 5
- «Mindestens 85 °C» neben «bis Blasen aufsteigen» gibt zwei Endpunkte und keine Dauer. Ein Anfänger hört vielleicht bei 85 °C auf.
- Fachlich fehlt die Amylase im Eigelb: Sie kann eine zu wenig erhitzte Stärkecreme wieder verflüssigen. Das ist Fachwissen ohne freigegebenen Beleg, also so kennzeichnen.
- Korrektur: ein Endpunkt, z. B. «ab den ersten Blasen unter kräftigem Rühren 1 min weiterkochen» (eigene Festlegung). Q7-Progar kocht eine ähnliche Creme ebenfalls 1 min weiter.

**W2. Crémeux: Endtemperatur beim Kühlen fehlt.** `rezepte/07`, Schritt 5
- «Im Eisbad rühren, bis die Masse abgekühlt ist»: Bei 1.06 % Gelatine geliert sie dabei im Becher.
- Korrektur: «auf etwa 30 °C abkühlen, dann sofort einfüllen» (eigene Festlegung, über dem Gelierbereich von 20 bis 25 °C [Q5h]).

**W3. Einfache Ganache: Temperatur, Zeit und Rettung fehlen.** `rezepte/02`, Schritte 3 bis 6
- Überschlagen ergeben sich nur 40 bis 43 °C. Das reicht knapp; bei grossen Drops oder kaltem Becher bleiben Stücke. Dafür steht keine Anweisung da.
- «Mittlere Temperatur» ist nicht messbar. Die Rezeptbeschreibung verspricht Kugeln, es fehlt aber der Schritt zum Formen samt Auskühlzeit.
- Korrektur: «1 min stehen lassen»; «bleiben Stücke, im Wasserbad kurz sanft erwärmen, kein Wasser hineinbringen»; mittlere Temperatur beziffern, z. B. 35 bis 40 °C als eigene Festlegung; Formen ergänzen: ab wann, wie, mit Handschuhen.

**W4. Zucker-Zielbereich ist geklärt.** `lektionen/12`, Tabelle und Absatz «Der Zucker ist ungeklärt»
- Am Original gelesen: Q12 schreibt «30% minimum», Q13 «35 - 30% Minimum». «Maximum» in Q9 ist sehr wahrscheinlich ein Fehler der Quelle.
- Korrektur: «mindestens 30 % [Q7, Q12, Q13]» mit kurzem Hinweis auf Q9. «Nicht als Ziel» streichen. Kakaobutter ergänzen: Q12 nennt 10 bis 26 %, Q9 und Q13 nennen 10 bis 33 %.

**W5. Glucosesirup hat jetzt einen Beleg.** `lektionen/12`, Annahmen
- Q12 rechnet bei Glucosesirup DE 40 mit 22 % Wasser und 78 % Zucker. «Reine Rechenannahme ohne Beleg» gilt nur noch für Invertzucker.
- Mit 22 % und Dextrose als Monohydrat (9 % Wasser, meine Annahme) ergeben sich 18.2 % Wasser und 30.7 % Zucker. Das Fazit bleibt.

**W6. Rahmenganache: Rahmengrösse fehlt.** `rezepte/09`
- Ohne Mass kann niemand giessen. Bei 1000 g, 10 mm Höhe und angenommener Dichte 1.2 sind es rund 29 x 29 cm Innenmass; ein Stück von 10 g misst dann rund 29 x 29 mm.
- «Belegte Zeit und Temperatur fehlen uns» ist zu streng: Q5a (Abbildung 1) zeigt Ganache, die bei 16 °C über Stunden bis mehrere Tage kristallisiert. Als Orientierung aufnehmen.

**W7. Zu viele Gelatinesorten.** Rezepte 03, 05 bis 08
- Verlangt werden 250 Bloom, 200 Bloom, 180 Bloom und Blatt Silber. Zugleich sagt Lektion 08, eine Umrechnung fehle. Das Team müsste vier Sorten kaufen.
- Korrektur: eine Sorte für die Küche festlegen (Entscheid des Auftraggebers) und je Rezept «zuerst Probeansatz» vermerken.

**W8. Lektion 13 gibt einen unbelegten Haltbarkeitsrat.**
- «Rechne für den Alltag mit der kürzesten Angabe» macht aus «weniger als 2 Wochen» faktisch eine Vorgabe. Der Wert stammt aus einer fremden Rezeptur; in der Lektion steht keine Lagertemperatur dazu.
- Korrektur: Satz streichen, ersetzen durch «Haltbarkeit legt das Hygienekonzept fest, bis die eigene Rezeptur geprüft ist».
- Die Richtwerte in den Rezepten 02 und 09 («2 bis 3 Wochen», «38 Tage») gehören in Lektion 13. Die App zeigt zwar «Nicht als Vorgabe verwenden», druckt die Zahlen aber direkt darunter.

**W9. Zeiten fehlen in fast allen Rezepten.**
- «Quellen lassen», «kurz stehen lassen», «kühlen, bis fest» sind für Anfänger nicht planbar.
- Korrektur: Blattgelatine 5 min [Q7]. Bei der sechsfachen Wassermenge Blätter zerschneiden und wenden, damit alle nass werden. Für Festwerden und Durchkühlen Richtzeiten als eigene Festlegung.

**W10. Produktionsmenge: Gefässe und Kühlung.** Rezepte 02, 06, 07, 09
- 3000 bis 4000 g passen nicht in einen gewöhnlichen Mixbecher. Behälter und Teilmengen nennen.
- Rezept 05 braucht für 2600 g Crème anglaise eine grosse Pfanne oder einen Kochkessel.

## Gering
1. `rezepte/08`, «Eigene Festlegungen»: Der Zeitpunkt für den Mascarpone ist nicht selbst gewählt; Nikolakopoulos gibt ihn wie im Rezept nach der Schokolade dazu. Abweichend ist die Gelatine: im Original zusammen mit dem Mascarpone, bei uns im heissen Rahm. Umkehren.
2. `rezepte/03`, «Die Creme wird dadurch etwas leichter»: Weniger Fett heisst vor allem weniger Stand. Besser: «etwas weniger stabil».
3. `lektionen/09`, Mousseline Schritt 3, und `rezepte/04`: «verteilt das Wasser der Creme fein im Butterfett» ist zu absolut. Bei 30 % Butter ist wahrscheinlich die Creme die zusammenhängende Phase. Besser: «verbindet Butterfett und Creme zu einer glatten Emulsion».
4. `lektionen/05`: «Überschlagen: nicht mehr geeignet». Leicht überschlagener Rahm lässt sich oft mit etwas flüssigem Rahm glätten; Rezept 08 empfiehlt das selbst. Angleichen, als Erfahrung kennzeichnen.
5. `lektionen/14`: «fliessen und glänzen → Wachsmaisstärke». In der Studie sank die Härte von 13.55 auf 1.66 N, Klebrigkeit und wahrgenommene Dicke nahmen aber zu [Q5c]. Ergänzen: «kann bei gleicher Menge zäh wirken».
6. `lektionen/14`: «Dieser Vorgang heisst Retrogradation» steht nach dem Wasseraustritt. Retrogradation ist das Neuordnen, der Austritt heisst Synärese (Lektion 02).
7. `lektionen/02`: Beim Verkleistern tritt vor allem Amylose aus, Amylopektin bleibt eher im Korn.
8. `lektionen/03`, Schritt 2, sowie Rezepte 05 bis 07: Hinweis «Eigelb und Zucker erst kurz vorher mischen» fehlt, steht aber in Lektion 06.
9. `rezepte/01`, Schritt 3: 100 g Eigelb auf 140 g Trockenes wird sehr zäh. Einen kleinen Teil der kalten Milch zurückbehalten und einrühren, wie Q7-Druskin.
10. Salz ohne Menge in den Rezepten 02, 04 und 07 (Flockensalz). Regel 1 verlangt Gramm. Anhalt: Q12 verwendet 3 g auf rund 1300 g, also etwa 0.2 %.
11. Umami: «röstig» ist Aroma, kein Umami (Rezepte 02, 06, 07, 09). Besser: «kaum vorhanden».
12. Allergene: Couverture kann Spuren von Hartschalenobst enthalten. Beilagen aus «Anrichten» (Nüsse, Mürbeteig, Streusel) bringen eigene Allergene. Je einen Hinweis ergänzen.
13. `rezepte/02`, Profitipp: «Lege den Becher schräg» lädt zum Auskippen heisser Masse ein. Besser: «Becher beim Eintauchen leicht neigen, damit Luft unter der Mixglocke entweicht».
14. `rezepte/07`, Schritt 4: [Q7] deckt nur den Stabmixer, nicht «Mixkopf unten halten».
15. `rezepte/09`, Beschreibung: Auch Invertzucker, Dextrose und Butter sind reduziert, Couverture und Rahm erhöht. Vollständig nennen.
16. `lektionen/01`, Merksatz «Jede Creme besteht aus …» ist zu absolut. «Die meisten Cremen».
17. `lektionen/01` und `11`: «Kakaotrockenmasse» immer mit «fettfrei» schreiben. In der Deklaration schliesst der Begriff die Kakaobutter ein.

## Rechnungen (eigenes Skript)
- **Alle 9 Rezepte:** Summen richtig, Faktor zwischen Übung und Produktion in jeder Zeile einheitlich (4, 6 oder 8). Portionen plausibel.

| Rezept | Vergleich zur Quelle | Gelatine |
|---|---|---|
| Crème pâtissière | je 1000 g Milch 200 g Eigelb, 200 g Zucker, 80 g Stärke; alles im Bereich der drei Rezepte | keine |
| Diplomat (Druskin) | höchstens 3 % Abweichung | 0.93 % |
| Mousseline | Butter 30 %; Quellen 40 % und 26.7 % | keine |
| Bavaroise (Decaix) | exakt halbiert | 1.01 % |
| Mousse (Bachour) | höchstens 5 % (Zucker) | 0.44 % |
| Crémeux (Camacho) | Gelatine 7 % tiefer, Rest höchstens 3 % | 1.06 % |
| Aufgeschlagene Ganache | Gelatinemasse 5 % höher, sonst exakt | 0.51 % |

- **Bilanz der Rahmenganache:** 17.8 % Wasser, 31.1 % Zucker, 21.1 % Kakaobutter, 12.7 % Milchfett, 15.6 % fettfreier Kakao, 1.7 % Milchtrockenmasse. Stimmt genau mit Lektion 12 überein. Die Gegenprobe 2:1 stimmt ebenfalls.
- **Annahmen geprüft:** Mein Nachrechnen des Originals von Pastry Arts mit denselben Annahmen ergibt 19.75 % Wasser, die Quelle nennt 19.43 %. Die 20 % Wasser in den Sirupen sind also brauchbar. Die Couverture-Werte 37.4 % und 27.6 % sind richtig zurückgerechnet.
- **Empfindlichkeit:** Rahm mit 35 % Fett ergibt 18.1 % Wasser. Eine Couverture mit nur 36 % Kakaobutter ergibt 20.3 % und unterschreitet die 21 % von Q7; eine mit 24 % fettfreiem Kakao ergibt 13.6 % und unterschreitet die 14 %. Das Datenblatt der echten Couverture ist nötig.
- **Plausibilität der Ableitung: ja, als Probecharge.** Sie liegt nahe an der verbesserten Rezeptur von Q12. Fett zu Wasser beträgt 1.9 (Original 1.66 bis 1.7, Q12 rund 1.76), sie trennt sich also eher etwas leichter und wird fester.
- **Wasseraktivität:** Meine grobe Schätzung liegt bei 0.85 bis 0.87 und ähnlich wie beim Original. Das ist keine Messung und gehört nicht in die App. «38 Tage» darf nicht übernommen werden.

## Aussagen ohne Quellen-ID
- **Richtig:** Wirkungstabelle in Lektion 12, «Zucker entzieht Eigelb Wasser», Schlagstufen, Rosenprobe, Temperieren, Unterheben, Pfanne ausspülen, Form in warmes Wasser tauchen. Q7-Progar belegt nur, dass man nicht im Voraus mischen soll; die Erklärung im Text ist geläufiges Fachwissen.
- **Amylose und Amylopektin:** richtig und sogar belegbar. Q5b, Tabelle 1: Wachsmais unter 1 % Amylose, Maisstärke 22.5 %, Weizen 25.8 %, Kartoffel 16.9 % (absolute Werte). In Lektion 14 aufnehmen.

## Sicherheit
- Kein Rezept enthält rohes Eigelb: Das Ziel ist überall mindestens 82 °C. Ob das für die Sicherheit genügt, ist nicht belegt; «offen» ist richtig.
- Bis zur Klärung von Q10 und Q11 ergänzen: warme Phasen kurz halten (Diplomat 26 bis 32 °C, Mousseline, Bavaroise) und Cremen nicht in tiefen Behältern abkühlen. Ohne erfundene Fristen.

## Nähe zum Original
Keine übernommenen Rezepttexte gefunden. Zwei Sätze folgen dem Original eng:
- `lektionen/04`: «bewegen sich stark, stossen zusammen und verschmelzen».
- `lektionen/05`: «Eiskristalle verletzen die Fetthülle, und beim Erhitzen tritt Fett aus».

Beide umbauen. Beim Übersetzen ins Englische rücken sie sonst fast wörtlich an das Original.

## Übersetzung
Der Text ist kurz und klar genug. Vorher ist ein Glossar nötig:

| Begriff | Problem | Vorschlag |
|---|---|---|
| Creme / Rahm | beides wäre «cream» | pastry cream, custard oder mixture / whipping cream |
| Temperieren | drei Bedeutungen: Eigelb angleichen, Couverture, Butter erwärmen | im Deutschen für Eigelb nur «Angleichen» |
| Kessel / Kochkessel | Rührschüssel oder Kocher | mixer bowl / cooking kettle |
| Pfanne | wäre «pan» | saucepan |
| stocken | Gelatine oder Ei | set / curdle |
| Stand, «zieht nach» | nicht wörtlich übersetzbar | firmness, «continues to firm up» |
| eingesottene Butter | wäre «clarified butter» | anhydrous butterfat |
| Nocke, Gitarre | Fachwörter | quenelle, guitar cutter |

## Geschmack, Tipps, Reste, Anrichten
Überwiegend sinnvoll und je Rezept eigenständig. Ausnahme ist die Trinkschokolade in den Rezepten 02 und 09. Bei der Mousse (06) ist die Resteverwertung unsicher; besser «sofort in kleine Gläser füllen». Alle Zutaten stehen in Gramm.

## Direkt am Original geprüft: alle stimmen
1. Bachour, Mousse: alle Mengen, 30 °C, Widerspruch 82 °C / 185 °F
2. Bachour, Namelaka: Mengen; Zeitpunkt für den Rahm fehlt wirklich
3. Duytsche: 165/165/65/35 g, 80 °C, Gelatine mit sechsfacher Wassermenge, 200 Bloom
4. Rouzaud: Crème pâtissière und Mousseline 75/150/375 g
5. Constans: 750 g Ganache, 560 g Rahm, 35 °C
6. Decaix: Mengen, 85 °C, 28 °C, Widerspruch 90 g / 84 g
7. Druskin: 170/170/3.5/20 g, 250 Bloom, 26 bis 32 °C, 5 min
8. Nemechek: 630/125/160/50/260 g, 85 °C
9. Camacho: Crémeux-Mengen, 185 °F, Rahm auf 40 °F
10. Nikolakopoulos: alle Mengen, 180 Bloom, über Nacht
11. Patel: 220/220/88/43 g, 82 °C
12. Q7-Wasser: Durchschnittswerte, beide Rezepte, AW 84.44 und 85.16, 38 Tage
13. Q7-Fette: 20 %, 35 bis 40 %, fast 60 % Wasser, Vollmilch 3 bis 5 %
14. Q9: alle Zielbereiche und Zusammensetzungen
15. Q5a: 2:1, 2.5:1 bis 3:1, 40 °C, 3 und 6 min bei 30 °C, 2 bis 3 Wochen, 3 bis 4 Monate, 16 °C / 3 Monate, 65 °Brix, aw 0.70 bis 0.74, 0.85, 0.99, 0.67, 4 ± 1 °C
16. Q5b: 60.78 / 61.32 / 65.84 / 66.19 °C
17. Q5c: 61 auf 72 °C, 99 °C, 11.5 / 8.5 / 7.6 °C, 10.29 auf 0.02 %, 36.2 %
18. Q5d: über 60 °C, 75 °C
19. Q5f: 30 % Fett, 40 % kristallin; Q5g: 100 bis 300 %
20. Q5h: 20 bis 25 °C, 28 bis 31 °C, Fisch 8 bis 25 und 11 bis 28 °C
21. Q5i: Bromelain 16 und 2 U/mg

Zusätzlich gelesen: Q12 und Q13.

## Nicht geprüft
- Actinidin bei pH 4, 5.5 und 7 sowie die Bloom-Grenzen 150 und 220 nicht vollständig am Original gesehen.
- Q1, Q2, Q10 und Q11 nicht geöffnet. Zu Hygienefristen und Kühltemperaturen kann ich nichts bestätigen.
- Geschmack, Konsistenz, tatsächliche Wasseraktivität und Ausbeute: nur durch Nachkochen und Messen.
- Meine Mischtemperaturen sind Überschlagsrechnungen mit angenommenen Stoffwerten.
- `fakten.md` und `docs/QUELLEN.md` wurden während meiner Prüfung geändert (Themen 14 und 15). Den Diff habe ich gelesen; W4 und W5 decken sich damit, die Lektionen sind noch nicht nachgeführt.

`npm run pruefe-inhalt`: 0 Fehler, 11 Warnungen (9 Haltbarkeit offen, 2 Messwerte ohne Quellen-ID in den Lektionen 09 und 12). Ich habe keine Projektdateien geändert.
Skript: /tmp/claude-0/s/089205155810/scratchpad/fachpruefung/rechnen.py

**Entscheide für den Auftraggeber:** eine Gelatinesorte für die Küche (W7), Herstellweg der Rahmenganache (B2), Rahmenmass (W6).
