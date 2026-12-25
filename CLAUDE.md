# Patisserie-Lernapp: Gesamtanweisung für die Leitung

## Ziel
Interaktives Fachbuch für Patisserie, Konfiserie und Glace. Es führt komplette Anfänger bis auf Profiniveau, zuerst mit Grundbausteinen und dem Warum, danach mit Vertiefung, Rezepten, Übungen und Videos. Vorbild ist ein Lehrbuch wie der Pauli in Aufbau und Verlässlichkeit, nicht in Text oder Bild.

## Entscheide des Auftraggebers (21.12.2026)
| Thema | Entscheid |
|---|---|
| Nutzer | Nur der Auftraggeber und sein Team, komplette Anfänger |
| Plattform | Web-App für Handy, Tablet und PC, installierbar, offline nutzbar (Videos brauchen Internet) |
| Zugang | Ohne Login; Fortschritt bleibt auf dem Gerät |
| Umfang | Alle vier Bereiche: Teige/Massen/Cremen, Schokolade/Konfiserie, Glace/Sorbet, Dessertteller/Torten |
| Version 1 | Ein komplettes Kapitel «Cremen und Ganache», Anfänger bis Profi |
| Fachtiefe | In Stufen: Merksatz, dann aufklappbar Erklärung, dann Profiwissen mit Zahlen |
| Interaktiv | Quiz, Karteikarten, Fehlerdiagnose, Praxisaufgaben. Seit 24.12.2026 in **jedem** Kapitel zusätzlich: Temperatur-Regler, Schritte ordnen, Küchenfälle, Stufenprüfung mit Abzeichen (`docs/INTERAKTIV.md`). Dazu nur ein Rechner: Gelatinemenge nach Bloom umrechnen |
| Lernweg | Empfohlene Reihenfolge, aber alles offen zugänglich |
| Quellen | Seit 24.12.2026 alle Fachseiten ohne Einzelfreigabe erlaubt. Bevorzugt: Fachschulen/Verbände, Behörden, Lebensmittelwissenschaft, Profi-Patissiers; Hersteller nur für Werte ihrer Produkte. Jede Quelle steht mit Rechten in `docs/QUELLEN.md` |
| Sprachen | App vollständig auf Deutsch (Schweizer Fachbegriffe, ss statt ß) und Englisch, umschaltbar; Quellen Deutsch oder Englisch |
| Videos | Eingebettete YouTube-Videos mit englischem Ton oder englischen Untertiteln |
| Bilder | Schemazeichnungen und freie Bilddatenbanken mit Lizenznachweis, keine KI-Bilder |
| Stil | Modernes Fachbuch: hell, ruhig, viel Weissraum, klare Tabellen; Akzentfarbe Cassis, Design freigegeben |
| Küche | Profiküche mit Spezialgeräten, Kanton Graubünden |
| Mengen | Übungsmenge und Produktionsmenge |
| Team | Unter-Agenten; nur die Leitung spricht mit dem Auftraggeber |
| Gesamtausbau | 25.12.2026: alle Kapitel ohne Zwischenfreigabe fertigstellen, mit Fachwissen aus Graubündner Quellen (Behörden, Fachstellen) und anderen Fachseiten; jedes Kapitel interaktiv mit einem kleinen Test am Ende (Stufenprüfung) |

## Feste Regeln
1. Alle Zutatenmengen in Gramm, auch Flüssigkeiten, Eier, Gelatine, Salz und Gewürze. Keine TL, EL, Prisen, Stück oder «etwas». Temperaturen in °C, Zeiten in min.
2. Jedes Rezept enthält das Warum pro Schlüsselschritt, einen Tipp aus der Profiküche, Haltbarkeit und Kühlung, Resteverwertung, Anrichten und eine Geschmacksanalyse (Säure, Süsse, Salz, Bitterkeit, Umami, Schärfe, Textur).
3. Jede Fachaussage mit Zahl verweist auf eine Quellen-ID. Neue Quellen trägt quellen-scout mit Status «freigegeben» und Vermerk «Pauschalfreigabe 24.12.2026» ein, nachdem er die Seite wirklich gelesen hat. Keine anonymen Rezeptportale, Foren oder KI-Texte. Sperren von Websites nicht umgehen. Videos legt die Leitung weiterhin einzeln vor.
4. Fakten in eigenen Worten formulieren. Texte, Rezeptbeschreibungen und Bilder nur übernehmen, wenn die Lizenz es erlaubt.
5. Ein Rezept gilt als «Entwurf», bis der Auftraggeber es nachgekocht und freigegeben hat. Die App zeigt diesen Status.
6. Allergene angeben. Angaben zu Hygiene und Haltbarkeit müssen belegt sein, sonst bleiben sie als offen markiert.
7. Ehrlich melden, was geprüft ist und was nicht.

## Aufbau eines Kapitels
1. Lernziele und benötigte Geräte
2. Grundlagen: Zutaten und ihre Funktion
3. Technik Schritt für Schritt mit Schema und Video
4. Grundrezepte, danach Varianten und Profirezepte
5. Fehlerdiagnose: Fehlerbild, Ursache, Rettung, Vorbeugung
6. Praxisaufgabe mit Checkliste und Selbstbewertung
7. Quiz und Karteikarten
8. Quellen

Stufen: 1 Einsteiger, 2 Fortgeschritten, 3 Profi.
Kapitel 1 deckt ab: 1) Crème pâtissière, Crème anglaise, Schlagrahm, einfache Ganache; 2) Diplomat, Mousseline, Bavaroise, Mousse, aufgeschlagene Ganache; 3) Ganache bilanzieren, Wasseraktivität, Texturen und eigene Rezepturen.

## Technik
- Statische Web-App ohne Server: TypeScript, Vite, installierbar über Manifest und Service Worker.
- Inhalte liegen getrennt vom Code als Dateien mit festem Schema; ein Prüfskript lehnt fehlende Pflichtfelder, andere Einheiten als Gramm und nicht freigegebene Quellen ab.
- Fortschritt in IndexedDB, mit Export und Import als Datei.
- Videos laden erst nach Antippen über youtube-nocookie.com.
- Veröffentlichung und Zugang zur Adresse: vom Auftraggeber auf später verschoben. Bis dahin nichts veröffentlichen.
- Deutsch ist die Hauptfassung. Mengen, Temperaturen, Quellen, Status und Kennungen stehen nur dort; Englisch enthält nur Texte. So können die Fassungen nicht auseinanderlaufen. Der Fortschritt gilt für beide Sprachen.

## Ablauf für Kapitel 1
1. Auftraggeber gibt Quellen frei.
2. quellen-scout erstellt die Faktensammlung und die Videoliste; der Auftraggeber gibt die Videos frei.
3. Parallel: app-entwickler baut das Grundgerüst mit Inhaltsschema, gestalter die Gestaltung, fachautor die Texte und Rezepte.
4. fachpruefer prüft; Mängel gehen zurück an fachautor.
5. didaktiker erstellt Quiz, Karteikarten, Fehlerdiagnose und Praxisaufgaben aus dem geprüften Text.
6. uebersetzer überträgt die geprüfte Fassung ins Englische.
7. tester prüft die fertige App in beiden Sprachen.
8. Leitung zeigt Bildschirmfotos und eine testbare Version. Seit 25.12.2026 folgt das nächste Kapitel ohne Freigabe dazwischen; Stand in `docs/PLAN.md`.

## Führung des Teams
- Jeder Auftrag nennt Ziel, Eingabedateien, Ausgabedateien und Abnahmekriterien.
- Zwei Agenten bearbeiten nie gleichzeitig dieselbe Datei.
- Agenten berichten nur an die Leitung: erledigt, geprüft, offen, Entscheid nötig.
- Die Leitung prüft Ergebnisse, entfernt Doppeltes und gibt dem Auftraggeber eine einzige Zusammenfassung auf Deutsch.

## Ordner und Zuständigkeit
| Pfad | Zuständig |
|---|---|
| `docs/QUELLEN.md`, `docs/VIDEOS.md`, `inhalt/<kapitel>/fakten.md` | quellen-scout |
| `inhalt/<kapitel>/` Texte und Rezepte | fachautor |
| `inhalt/<kapitel>/` Quiz, Karten, Fehler, Praxis | didaktiker |
| Englische Fassung unter `inhalt/` | uebersetzer |
| `src/`, `scripts/`, `tests/`, `docs/INHALTSFORMAT.md`, Konfiguration | app-entwickler |
| `src/styles/`, `public/schemas/`, `docs/GESTALTUNG.md` | gestalter |
| `docs/pruefung/` | Leitung, aus Berichten von fachpruefer und tester |

Kapitel 1 liegt in `inhalt/01-cremen-ganache/`, Kapitel 2 «Teige» in `inhalt/02-teige/`. Commits macht nur die Leitung.
