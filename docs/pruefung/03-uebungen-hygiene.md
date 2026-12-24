# Dritte Fachprüfung Kapitel 1: Übungen und Hygiene (Stand 69aa759 plus Arbeitsverzeichnis, 24.12.2026)

## Urteil: nach Korrekturen freigeben, zwei blockierende Stellen
- **Blockierend:** B1 (6 cm Schichthöhe) und B2 (Quizantwort ohne Kühlen). Beide betreffen das Abkühlen.
- Alle 46 Quizfragen selbst gelöst: Überall ist genau eine Antwort richtig. Nur B2 hat eine unvollständige richtige Antwort.
- Die Rezepte bleiben «entwurf», bis sie gekocht sind.

## Blockierend

### B1. Die 6 cm gelten im Merkblatt für stückige Produkte, nicht für Cremen
**Beleg:** Merkblatt 15 nennt drei Beispiele: «Kühlschlange verwenden; in fliessendem, kaltem Wasser ständig rühren; stückige Produkte in flachen Schichten (maximal 6 cm) auslegen». Für Cremen nennt es keine Schichthöhe.

**Folge:** Wer die Creme 6 cm hoch in den Kühlschrank stellt, verfehlt die 2 Stunden deutlich. Eigene Modellrechnung für ruhende Creme, Zeit von 50 auf 10 °C in der Mitte:

| Schicht | Kühlschrank 3 °C, wenig Luftbewegung | Kühlraum 2 °C mit Umluft | Schnellkühler mit Luft von -10 °C |
|---|---|---|---|
| 1 cm | rund 1 h | rund 0.5 h | unter 0.5 h |
| 2 cm | rund 2 h 10 min | rund 1 h | rund 0.5 h |
| 3 cm | rund 3 h 20 min | rund 1 h 45 min | rund 0.75 h |
| 6 cm | rund 7 h | rund 4 h | knapp 2 h |

Die Zahlen sind Schätzungen mit angenommenen Stoffwerten und Wärmeübergängen (10, 20, 30 W/m²K, Kühlung oben und unten). Sie gehören nicht in die App. Die Richtung ist eindeutig.

**Vorschlag:** höchstens 2 cm als eigene Festlegung, mit Messung. Höhere Schichten und Formen nur mit Schnellkühler.

| Datei, Stelle | Ersatztext |
|---|---|
| `fakten.md`, Thema 24, Zeile «50 bis 10 °C» | «Den Bereich von 50 bis 10 °C in höchstens 2 Stunden durchlaufen. Beispiele im Merkblatt: Kühlschlange, in fliessendem kaltem Wasser rühren, **stückige Produkte** höchstens 6 cm hoch auslegen; grössere Betriebe mit Schockkühler. Für Cremen nennt es keine Schichthöhe. Verlauf messen und in die Rezeptur aufnehmen. [Q10]» |
| Lektion 06, Schritt 6 | «Creme höchstens 2 cm hoch auf ein Blech geben (eigene Festlegung).» |
| Lektion 06, Tabelle | «50 bis 10 °C in höchstens 2 Stunden, Verlauf messen», Verbindlichkeit: «Massnahme oder Tipp im HACCP-Konzept» |
| Lektion 06, Absatz nach der Tabelle, ergänzen | «Eine Schichthöhe für Cremen nennt das Merkblatt nicht. Die 6 cm darin gelten für stückige Produkte [Q10]. Wir füllen Cremen höchstens 2 cm hoch ein (eigene Festlegung). Höhere Schichten kühlst du nur im Schnellkühler. Entscheidend ist immer die Messung in der Mitte.» |
| Lektion 10, Hygiene | «… kühle danach sofort weiter: 50 bis 10 °C in höchstens 2 Stunden [Q10]. Schichten und Formen über 2 cm Höhe gehören in den Schnellkühler (eigene Festlegung).» |
| Rezept 01, «Ausbreiten und abdecken» | «Die Schicht ist höchstens 2 cm hoch (eigene Festlegung).» |
| Rezept 01, Produktion | «Creme auf mehrere Bleche höchstens 2 cm hoch verteilen (eigene Festlegung) und im Schnellkühler kühlen. Den Temperaturverlauf messen und in die Rezeptur aufnehmen [Q10].» |
| Rezepte 05, 06, 07: «Vom Kochen an gilt …» | «Vom Kochen an gilt: 50 bis 10 °C in höchstens 2 Stunden durchlaufen, Verlauf messen [Q10]. Schichten und Formen über 2 cm Höhe in den Schnellkühler stellen (eigene Festlegung).» |
| Rezept 08, «Mindestens 6 Stunden kühlen» | «Vom Kochen an gilt: 50 bis 10 °C in höchstens 2 Stunden durchlaufen, Verlauf messen [Q10]. Schicht höchstens 2 cm (eigene Festlegung).» |
| `fehler.yaml`, creme-zu-langsam-gekuehlt, vorbeugung | «Creme höchstens 2 cm hoch in flache Gefässe geben (eigene Festlegung), zudecken und sofort kühlen. …» |
| `quiz.yaml`, patissiere-abkuehlen | siehe B2 |
| `karten.yaml`, creme-abkuehlzeit | «In höchstens 2 Stunden [Q10]. Darum füllst du sie höchstens 2 cm hoch ein (eigene Festlegung) und misst die Temperatur.» |
| `praxis.yaml`, diplomat-mousseline-vergleichen und staerken-vergleichen, Checkliste | «50 bis 10 °C dauern höchstens 2 Stunden [Q10], die Schicht ist höchstens 2 cm hoch (eigene Festlegung).» |

Die englischen Fassungen der Lektionen 06 und 10 sowie der Rezepte 01, 05, 06, 07 und 08 enthalten denselben Fehler.

### B2. Richtige Quizantwort verlangt kein Kühlen
`quiz.yaml`, patissiere-abkuehlen: «Flach auf mehrere Bleche verteilen, abdecken und die Temperatur messen». Wer das wörtlich tut, lässt die Creme in der Küche stehen.
- **Antwort neu:** «Flach auf mehrere Bleche verteilen, direkt abdecken, sofort kühl stellen und die Temperatur messen»
- **Begründung neu:** «Eine dünne Schicht kühlt rasch, wir nehmen höchstens 2 cm (eigene Festlegung). Den Bereich von 50 bis 10 °C muss die Creme in höchstens 2 Stunden durchlaufen [Q10].»

## Wichtig

### W1. Entsorgen nach mehr als 2 Stunden Abkühlen ist nicht als Ableitung gekennzeichnet
Merkblatt 15 nennt die 2 Stunden als Massnahme. «Entsorgen» schreiben nur die Merkblätter 10 und 12, und zwar für 3 Stunden ohne Kühlung. Die strenge Regel ist für Anfänger richtig, muss aber als unsere erkennbar sein. In Lektion 06 fehlt sie ganz.
- **`fehler.yaml`, creme-zu-langsam-gekuehlt, fehlerbild:** «Die Creme stand zu lange warm oder brauchte von 50 bis 10 °C mehr als 2 Stunden. Sie sieht einwandfrei aus.» («nicht kalt» ist unklar.)
- **ursache:** «die erlaubten 2 Stunden» durch «die 2 Stunden aus dem Merkblatt» ersetzen.
- **rettung:** «Entsorgen, auch wenn die Creme gut riecht und schmeckt. Das Merkblatt nennt nur die Grenze von 2 Stunden [Q10]. Das Entsorgen ist unsere vorsichtige Ableitung daraus. Nachträgliches Kühlen oder Aufkochen ist keine Rettung, denn manche Keime bilden Giftstoffe, die Hitze überstehen (Fachwissen ohne Quelle). Stand eine leicht verderbliche Creme 3 Stunden ungekühlt, verlangt das Merkblatt selbst das Entsorgen [Q10].»
- **`praxis.yaml`, creme-patissiere-ueben, Kriterium 3:** «Die Creme brauchte von 50 bis 10 °C höchstens 2 Stunden [Q10]. War es länger, habe ich sie entsorgt (unsere vorsichtige Regel).»
- **Lektion 06, nach der Tabelle ergänzen:** «Dauert das Abkühlen länger als 2 Stunden, entsorgen wir die Creme. Das ist unsere vorsichtige Ableitung, im Merkblatt steht es nicht so.»

### W2. Gelatinefäden wieder schmelzen: Zieltemperatur fehlt
`fehler.yaml`, bavaroise-kluempchen: «sanft erwärmen, bis die Gelatine wieder schmilzt». Der Weg ist fachlich richtig, denn das Gel schmilzt bei 28 bis 31 °C [Q5h]. Ein Anfänger braucht aber eine Zahl, und die 2 Stunden laufen weiter.
- **rettung neu:** «Nach dem Unterheben des Rahms nicht mehr zu retten: Beim Erwärmen ginge die Luft verloren. Siehst du die Fäden noch vor dem Rahm, die Creme im Wasserbad unter Rühren auf 35 bis 40 °C erwärmen (eigene Festlegung). Das Gel schmilzt bei etwa 28 bis 31 °C [Q5h]. Danach passieren und im Eisbad neu auf 28 °C abkühlen [Q7]. Die 2 Stunden für das Abkühlen laufen dabei weiter und beginnen nicht neu.»

### W3. Zeitplan: 120 min reichen für das Abkühlen kaum
`praxis.yaml`, creme-patissiere-ueben, diplomat-mousseline-vergleichen, staerken-vergleichen. Die 2 Stunden gelten nur von 50 bis 10 °C. Dazu kommen die Zeit bis 50 °C und die Zeit von 10 auf 5 °C. In 1 cm Schicht sind es im Kühlschrank überschlagen schon rund 2 Stunden bis 5 °C.
- **Neu:** «Abkühlen und Temperatur messen, im Schnellkühler kürzer», `minuten: 150` in allen drei Aufgaben.

### W4. Rezept 08 und Lektion 11 meinen verschiedene 6 Stunden
Rezept 08 zählt ab dem Einfüllen, Lektion 11 verlangt 6 Stunden **bei** höchstens 5 °C. Fachlich sind 6 Stunden für einen Versuch vertretbar, die Kennzeichnung als unerprobt ist in Rezept und Lektion klar. Entscheidend ist die Zeit im kalten Zustand.
- **Rezept 08, Kühlschritt:** «Mindestens 6 Stunden kühlen, davon mindestens 4 Stunden mit höchstens 5 °C im Ansatz (eigene Festlegung, noch nicht erprobt).»
- **Lektion 11, Schritt 4:** «Direkt abdecken und sofort kühlen, insgesamt mindestens 6 Stunden, davon mindestens 4 Stunden mit höchstens 5 °C im Ansatz (eigene Festlegung, noch nicht erprobt).»
- **`fehler.yaml`, aufgeschlagene-ganache-fluessig, vorbeugung:** gleiche Angabe übernehmen.

### W5. Rezept 02: 2 bis 3 Stunden sind nicht als unerprobt gekennzeichnet
Die Zeit ist für 750 g in flacher Schicht vertretbar. Es steht nur «eigene Festlegung». Zudem ist eine Ganache 2:1 direkt aus dem Kühlschrank oft zu hart und bricht beim Rollen (Erfahrung ohne Quelle).
- **«Auskühlen»:** «… im Kühlschrank 2 bis 3 Stunden fest werden lassen (eigene Festlegung, noch nicht erprobt).»
- **«Formen», ergänzen:** «Ist sie zu hart und bricht, kurz bei Raumtemperatur stehen lassen, bis sie sich formen lässt (Erfahrung ohne Quelle).»

### W6. Zieltemperatur Crémeux vereinheitlichen (Rezept 07 und Lektion 10)
Vorschlag: überall **Ziel 82 °C, höchstens 85 °C**. So steht es auch in den Rezepten 05 und 06, Lektion 10, Quiz, Karten und Praxis. Sally Camacho erhitzt auf 85 °C (185 °F); damit läge ein Anfänger ohne Reserve an der Grenze.
- **Rezept 07, Schritt:** «… unter ständigem Rühren auf 82 °C bringen (eigene Festlegung). 85 °C nicht überschreiten [Q1, Q7].»
- **Rezept 07, Warum:** «Zwischen 80 und 85 °C bindet das Eigelb. Ab 88 °C beginnt die Eiermilch zu gerinnen [Q1].»
- **Rezept 07, Eigene Festlegungen:** «Ziel 82 °C statt 85 °C im Original» ergänzen.
- Lektion 10 bleibt unverändert.

### W7. Zu dünne Crème pâtissière: «nicht zu retten» braucht einen Zusatz
`fehler.yaml`, patissiere-kalt-duenn. Für die kalte Creme ist «neu ansetzen» vertretbar und ehrlich begründet. Es fehlt der Fall, den Anfänger retten können: Die Creme ist noch heiss in der Pfanne. Dass zu kurzes Kochen «meist» die Ursache ist, belegt keine Quelle.
- **ursache, Anfang:** «Oft wurde sie zu kurz gekocht (Erfahrung ohne Quelle).»
- **rettung neu:** «Kalt: neu ansetzen. Eine zuverlässige Rettung ist in unseren Quellen nicht beschrieben, und längeres Kühlen macht sie nicht fest. Noch heiss in der Pfanne: Hat sie noch nicht 1 min gekocht, unter Rühren fertig kochen.»

## Gering

**G1. Sorte Silber mit 160 Bloom.** Rezepte 06 und 07. Die Originale nennen keinen Bloom-Wert: Bachour «silver», Camacho nur «sheets». 160 ist der typische Wert aus Q15. Im Hinweis steht das, unter «Eigene Festlegungen» nicht.
- Rezept 06 ergänzen: «Bloom-Wert 160 (Bachour nennt nur «Silber»)».
- Rezept 07: «Blattgelatine Silber mit 160 Bloom (im Original ohne Angabe)».

**G2. Verbindlichkeit Merkblatt 15.** `fakten.md` und Lektion 06 schreiben «Massnahme im HACCP-Konzept». Der Titel heisst «Wichtigste Massnahmen / Tipps im Rahmen des HACCP-Konzeptes und der GHP». Neu: «Massnahme oder Tipp im HACCP-Konzept», bei allen Zeilen aus Merkblatt 15.

**G3. Karte rahm-kalt ist mehrdeutig,** auch für die Übersetzung. Neu: «Das Fett muss zum Teil fest sein, damit es die Luftblasen stützt. Ist es warm und weich, fällt der Schaum zusammen [Q7].»

**G4. Körnige einfache Ganache:** Beim sanften Erwärmen fehlt die Zahl. `fehler.yaml`, ganache-kalt-koernig: «sanft auf 35 bis 40 °C erwärmen (eigene Festlegung)».

**G5. Rezept 05, Produktion:** «Früher vom Herd nehmen» ohne Zahl. Neu: «Schon bei 80 °C vom Herd nehmen (eigene Festlegung), sofort passieren und die Temperatur nachmessen.»

## Geprüft und in Ordnung
- **Gelatinefelder:** 03 mit 250 (Druskin, 250 Bloom), 05 mit 200 (Decaix nennt keinen Wert, als eigene Festlegung gekennzeichnet), 08 mit 180 (Nikolakopoulos, 180 Bloom), 06 und 07 mit 160 (siehe G1). Formel und Sortentabelle stimmen mit der Seite Q15 überein.
- **«Nicht zu retten» bei körniger Ganache** (einfach und Rahmen): vertretbar, weil offen steht, dass keine Quelle eine sichere Rettung beschreibt.
- **Probecharge der Rahmenganache:** Mischtemperaturen, «nicht abgeben», Entsorgen, dokumentierte Selbstkontrolle und 12 Stunden bis zur ersten Schnittprobe passen zu Rezept 09.
- **Toleranzen:** 15 g ± 1 g, 28 und 30 °C ± 1 °C, 0.1 Prozentpunkte und 99.5 bis 100.5 % sind erreichbar und sinnvoll.
- **Mengen der Praxisaufgaben:** 3 x 200 g plus 40 g Rahm, 250 g Creme je Teil und die halbierte Mousseline stimmen. Eine Übungsmenge Crème pâtissière reicht für beide.
- **Übrige Zeilen zu Q10:** Tagesprodukt als Empfehlung, 5 °C, 4 °C für Eiprodukte, 3 Stunden, Datierung, Tiefkühlen, 70 und 65 °C stimmen mit den Merkblättern überein.
- **Q16 (Graubünden), Lektion 13:** am Original geprüft, «lückenlose Kühlkette von unter 5 °C» auch für Dessertprodukte.
- **Summen und Faktoren** aller neun Rezepte stimmen. `npm run pruefe-inhalt`: 0 Fehler, 10 Warnungen.

## Nicht geprüft
- Kein Rezept und keine Kühlzeit wurde praktisch erprobt.
- Videos, Schemas, Q17 und die Qualität der englischen Texte.
