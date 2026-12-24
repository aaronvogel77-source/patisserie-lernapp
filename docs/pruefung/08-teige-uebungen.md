# Fachprüfung Übungen Kapitel 2 «Teige»

**Urteil: nach Korrekturen freigeben.** Blockierend: 0. Wichtig: 4. Klein: 11.
W1 bis W11 und N1 bis N3 sind umgesetzt; bei W8 bleibt ein Widerspruch (K10).

Alle Fundstellen liegen in `/home/user/patisserie-lernapp/inhalt/02-teige/`. Ich habe nichts geändert.

## Wichtig

**1. `faelle.yaml`, `hefeteig-wartet-auf-den-ofen`: Das gute Ende rechnet zu knapp.**
- Mangel: Als warm zählen nur 80 + 70 min, also zweieinhalb Stunden. Im Kühlschrank wird der Teig aber nicht sofort kalt. Von 6.00 bis 9.10 Uhr sind es 3 h 10 min, das liegt über unserer Grenze.
- Korrektur: um 6.20 Uhr mischen. Dann sind es bis 9.10 Uhr 2 h 50 min, auch mit der Kühlzeit.
  - `start`: «Du hast um 6.20 Uhr süssen Hefeteig mit Ei gemischt. Um 7.30 Uhr ist er doppelt so gross.»
  - `stehen`: «Seit dem Mischen war er 2 Stunden und 25 min warm.»
  - `gut`: «Vom Mischen bis zum Ofen vergingen 2 Stunden und 50 min, die Zeit im Kühlschrank mitgezählt. Das liegt unter unserer vorsichtigen Grenze von 3 Stunden, angelehnt an [Q10]. Im Kühlschrank wird Teig nur langsam kalt, darum zählen wir sie mit.» Der Rest bleibt.
  - `uebergart`: «Zudem sind seit dem Mischen 3 Stunden und 20 min vergangen.»
  - `ersatz`: «über 3 Stunden» statt «weit über 3 Stunden», «Um 7.30 Uhr» statt «Um 7.20 Uhr».
  - `zu-lange`: «mehr als dreieinhalb Stunden warm» statt «rund vier Stunden».

**2. `quiz.yaml`, `hefe-zu-lange-warm` (Prüfungsfrage): Die richtige Antwort führt über die Grenze.**
- Mangel: Der Teig war schon zwei Stunden warm. Nach dem Kühlen folgen Formen und 60 bis 90 min Stückgare, zusammen also mehr als 3 Stunden.
- Korrektur der Frage: «Dein Hefeteig mit Ei war erst eine Stunde warm und ist schon doppelt so gross. Jetzt ist der Ofen noch lange besetzt. Was ist die vorsichtige Lösung?»
- Die Begründung ergänzen: «Die Zeit fürs Formen und die Stückgare zählt danach weiter.»

**3. `praxis.yaml`, `geriebener-teig-ueben`: Backen ohne Temperatur.**
- Mangel: Hier wird blind gebacken. Das verknüpfte Rezept nennt nur 220 oder 200 °C für die gefüllte Wähe. Ein Anfänger nimmt die falsche Temperatur.
- Korrektur im Zeitplan: «In der unteren Ofenhälfte bei 180 °C Ober- und Unterhitze oder 160 °C Umluft [Q19] backen: rund 10 bis 15 min mit Papier und Gewicht, dann ohne, bis auch die Mitte goldgelb ist».
- Q19 bei `quellen` und `blind-backen` als Hinweis ergänzen.

**4. `praxis.yaml`, `knetwaerme-messen`: So nicht sicher ausführbar.**
- **Laibgrösse und Ofentemperatur fehlen.** Ein Teig wiegt 1630 g. Als ein einziger Laib erreicht er in 40 min kaum 95 °C im Kern (Schätzung). Korrektur: «Jeden Teig in zwei Laibe zu rund 800 g teilen. Bei 220 °C Ober- und Unterhitze backen, ab 35 min den Kern messen (eigene Festlegung, nicht erprobt).»
- **Der Vergleich ist unfair.** Der erste Teig steht rund 27 min länger. Korrektur: «Jeden Teig 60 min nach seinem eigenen Knetende beurteilen. Weiter geht es, wenn er doppelt so gross ist, nicht nach der Uhr.» 1 % Hefe kann bei 24 °C länger brauchen.
- **Der Hinweis auf die Maschine fehlt.** Mise en place: «Höchstmenge der Knetmaschine prüfen. Ist sie kleiner, beide Teige gleich stark verkleinern.»

## Klein

**K1. `fehler.yaml`, `boden-woelbt-sich`:** Womit man drückt, fehlt. Neu: «… mit der Gabel einstechen, den Dampf entweichen lassen und mit dem Löffelrücken vorsichtig flach drücken, nicht mit den Fingern.»

**K2. `fehler.yaml`, `hefeteig-zerfliesst`:** `rettbar: nein` widerspricht dem Text («in der Kälte wieder griffig»). Auf `ja` setzen. Rettung beginnen mit: «Nur wenn er bloss zu warm ist: …»

**K3. `fehler.yaml`, `croissant-dichte-krume`:** Zu kurze Backzeit steht als Ursache, die Rettung dazu fehlt. Ergänzen: «War nur die Backzeit zu kurz, die Stücke sofort weiterbacken und dunkle mit Folie abdecken (Erfahrung ohne Quelle).»

**K4. `fehler.yaml`, `teig-zu-warm-geknetet`:** Ergänzen: «Bei Teig mit Ei zählt die Zeit ab dem Mischen: alle warmen Phasen zusammen unter 3 Stunden (eigene Festlegung).»

**K5. `praxis.yaml`, `hefeteig-ueben`:** Das Vergleichsstück kommt nach 20 min Stückgare in den Ofen, das Vorheizen fehlt im Plan. Bei «Stücke abwägen und rund formen» ergänzen: «Ofen vorheizen». Die warmen Phasen ergeben 165 min.

**K6. `praxis.yaml`, `strudelteig-ueben`:** Das Backen des ersten Teigstücks und der Ränder hat keine Zeit im Plan. Bei «Abkühlen lassen» ergänzen: «Inzwischen das erste Teigstück und die Ränder als Streifen goldbraun backen».

**K7. `praxis.yaml`, `blaetterteig-ueben`:** Beim Abschneiden der 60 g sagen, wo: «als geraden Streifen von einer kurzen Seite, damit der Block rechteckig bleibt».

**K8. `praxis.yaml`, `croissant-ueben`:** Das Vorheizen fehlt, und die Backzeit steht als feste Zahl. Neu: «Garen, ab 120 min prüfen, Ofen rechtzeitig vorheizen» und «Bestreichen und backen, ab 10 min prüfen».

**K9. `praxis.yaml`, zwei Aufgaben:**
- `boden-blind-backen`: Teig machen und 60 min Kühlen stehen nur in der Mise en place. Dort ergänzen: «rund 90 min zusätzlich einplanen».
- `zwei-methoden-vergleichen`: Bei den überzähligen Platten ergänzen: «zugedeckt, mit Datum, höchstens 5 °C; die Frist legt euer Hygienekonzept fest».

**K10. `rezepte/07-suesser-hefeteig.yaml`, Stückgare (Rest von W8):** Mit den 90 min von Dufour kommt man auf rund 185 min (20 + 60 + 15 + 90), also über die eigene Grenze. Ergänzen: «Unsere Obergrenze ist 70 min, damit alle warmen Phasen unter 3 Stunden bleiben (eigene Festlegung). Sind die Stücke dann nicht reif, trotzdem backen.»

**K11. `faelle.yaml`, `plunder-am-markt`:**
- `klein`, erste Antwort: «Heute im Laden **gekühlt** verkaufen und den Rest am Abend entsorgen».
- `start`: «Sie sind ausgekühlt» sagt nichts über die bereits warme Zeit. Neu: «Sie sind rasch ausgekühlt und stehen jetzt im Kühlschrank.»

## Die drei Annahmen des didaktikers

| Annahme | Urteil |
|---|---|
| Brotteig für «Knetwärme messen» | Rezeptur plausibel (60 % Wasser, 2 % Salz, 1 % Hefe) und passend zur Formel, die für Brot gilt. Ausführung unvollständig, siehe Befund 4 |
| Rettung des gewölbten Bodens | Plausibel und richtig gekennzeichnet, mit Dampfwarnung. Ergänzung in K1 |
| Zeiten in den Praxis-Zeitplänen | Grössenordnung stimmt. Lücken in Befund 4 und K5 bis K9 |

## W1 bis W11, N1 bis N3

| Punkt | Stand |
|---|---|
| N1 bis N3, W1 bis W7, W9 bis W11 | umgesetzt |
| W8 | umgesetzt, aber die 90 min Stückgare widersprechen der neuen Regel (K10) |

## Geprüft ohne weiteren Befund

- **Quiz:** alle 63 Fragen haben genau eine richtige Antwort, auch inhaltlich. Alle Rechnungen im Quiz stimmen.
- **Prüfungen:** Stufe 1 hat 27 Fragen, Stufe 2 hat 20, Stufe 3 hat 16. Das reicht für je 10. Die 15 `nur_pruefung`-Fragen habe ich mit den Lektionen abgeglichen und keine Lücke gefunden.
- **Ordnen, Karten, Regler:** je eine vertretbare Reihenfolge, Grenzen und fliessende Übergänge in Ordnung.
- **Übrige Fälle:** Uhrzeiten stimmen, kein gutes Ende auf Kosten der Sicherheit.

## Nicht geprüft

- Keine Aufgabe und kein Zeitplan wurde praktisch erprobt. Backzeiten und Laibgrösse in meinen Vorschlägen sind Schätzungen.
- Originalquellen habe ich in diesem Durchgang nicht neu geöffnet. Massstab waren `fakten.md`, Lektionen, Rezepte und meine früheren Prüfungen.
- Englische Dateien, Darstellung in der App und die neuen Grafiken selbst (nur ihre Alternativtexte im Diff gelesen).
