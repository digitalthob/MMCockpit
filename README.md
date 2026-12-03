# Makermobil Cockpit

Das **Makermobil Cockpit** zeigt die Bilanz der **Innovationsphase 2023–2026** des Innovationsprojekts Makermobil im Rahmen von „Digitale Schule“ des Kultusministeriums Baden-Württemberg – vom Prototyp-Fahrzeug mit fünf Modulen und Studio bis zur Flotte von acht Makermobilen bei 24 Medienzentren – und gibt einen **Ausblick auf die Produktivphase ab 2027**.

Läuft rein im Browser – zunächst auf **GitHub Pages**, später eingebettet in die **WordPress-Seite makermobil.de**.

## Ansichten

| Tab | Inhalt |
|---|---|
| **Gesamtbilanz** (Start) | Kennzahlen der Innovationsphase, Entwicklung „1 Prototyp → 8 Makermobile → Regelbetrieb“, digitale Makermobil-Plattform (ein Login für Cloud, Support, Verträge, Podcast, Badges), Meilensteine, Plan vs. Ist, Belegungsplan als Zeitstrahl, Nutzung je Medienzentrum |
| **2023/24** – Prototyp & Aufbau | Ausgangslage, die sechs Module mit Illustrationen, Meilensteine der Aufbauphase |
| **2025** – Testphase | Kennzahlen, Karte + Zeitstrahl, Veranstaltungen je Makermobil, Workshop-Typen |
| **2026** – Pilotjahr | Kennzahlen, Zielerreichung, Karte + Zeitstrahl, Anfragen, Formate, Qualifizierung (Badges), Nutzung je Medienzentrum |
| **2027** – Ausblick | Übergang Innovations- → Produktivphase, drei Lernformate (Warm Ups, Making trifft Schule, Hackerdays), Stationierungen bis 2027, Netzwerk der Medienzentren, Planwerte 2027 |

Jede Ansicht hat eine eigene Adresse (`#bilanz`, `#aufbau`, `#2025`, `#2026`) und lässt sich direkt verlinken.

## Struktur

```
index.html                 Seite (lädt nur Container + Skripte)
data/cockpit-data.js       ALLE Zahlen und der Belegungsplan  ← hier pflegen
assets/js/cockpit.js       Darstellung (Ansichten, Zeitstrahl, Karte, Diagramme)
assets/css/cockpit.css     Gestaltung im Design von makermobil.de, unter .mmc gekapselt
assets/img/                Logos, Modul-Illustrationen, Badges, Förderer-Logos (von makermobil.de)
assets/fonts/              Sora + Source Code Pro (lokal, SIL Open Font License)
assets/vendor/             Chart.js 4.4.1 und Leaflet 1.9.4 (lokal, MIT/BSD)
wordpress-plugin/          Quelltext des WordPress-Plugins (PHP, Backend)
tools/build-plugin.sh      baut dist/makermobil-cockpit.zip
dist/                      fertiges Plugin-ZIP
archiv/buchungstool/       früheres Buchungstool (nicht mehr eingebunden)
```

## Design

Das Cockpit übernimmt das Erscheinungsbild von [makermobil.de](https://makermobil.de):
Überschriften in **Source Code Pro**, Fließtext in **Sora**, Markenfarben (Gelb `#FFE566`, Grün `#809F33`, Blau `#4BA1D3`, Pink `#CB549B`, Orange `#EDA554`, Rot `#B52726`), Buttons mit schwarzem Rand und hartem Schatten, Hexagon-Motive, schräge Abschnittskanten sowie die Modul-Illustrationen und Qualifizierungs-Badges der Website.

## Daten pflegen

Alle Werte stehen in **`data/cockpit-data.js`** – der übrige Code muss dafür nicht angefasst werden.

- `meta.datenstand` – Datum der letzten Datenerhebung (wird im Kopf angezeigt).
- `meta.vorlaeufig` – `true` zeigt das Banner „Vorläufige Zahlen“; nach Einpflegen der Endzahlen auf `false` setzen.
- `phasen` – Kennzahlen je Projektphase (Workshops/Personen jeweils `ist` und `plan`); die Phase mit `typ: "ausblick"` erzeugt den Tab „2027“.
- `plattform` – die sechs Dienste der digitalen Plattform und der Arbeitsweg eines Maker Teachers (Zahlen optional; `zahlAus: "badges"` rechnet aus den Qualifizierungen).
- `ausblick` – Lernformate, Netzwerk der Medienzentren, Planungen und **Planwerte 2027** (`ziele`).
- `meta.laufzeit` = Innovationsphase, `meta.produktivAb` = Start der Produktivphase (wird im Zeitstrahl schraffiert).
- `belegungen` – ein Eintrag je Stationierung: Makermobil, Ort, `von`/`bis` als `"JJJJ-MM"`, optional Workshops und Personen. Daraus entstehen Zeitstrahl, Karte und die Tabelle „Nutzung je Medienzentrum“.
- `orte` – Standorte mit Koordinaten für die Karte.
- Unbekannte Werte als `null` eintragen → Anzeige „—“.
- `pruefen: true` an einem Wert markiert ihn im Cockpit mit `*` als „noch zu prüfen“.

## Auf GitHub Pages veröffentlichen

1. **Settings → Pages → Branch `main`, Ordner `/ (root)`**.
2. Cockpit unter `https://<benutzer>.github.io/MMCockpit/` aufrufen.

## WordPress-Plugin (makermobil.de)

Fertiges Plugin zum Hochladen: **[`dist/makermobil-cockpit.zip`](dist/makermobil-cockpit.zip)**
→ in WordPress unter *Plugins → Installieren → Plugin hochladen* einspielen und aktivieren.

**Backend:** Menüpunkt *Makermobil Cockpit* mit Reitern (Allgemein, 2023/24, 2025, 2026, Belegungsplan, Standorte, Flotte & Module, Meilensteine, Plattform, Ausblick 2027, Import/Export, Vorschau). In jedem Reiter stehen die passenden Shortcodes mit *Kopieren*-Button. Pflegen dürfen alle mit der Rolle Redakteur:in oder Administrator:in.

**Shortcodes:**

| Shortcode | Wirkung |
|---|---|
| `[makermobil_cockpit]` | ganzes Cockpit mit Tabs – ohne eigene Logo-Leiste und Footer (liefert die Website) |
| `[makermobil_cockpit titel="nein" tab="2026"]` | ohne gelben Kopfbereich, Start im Tab 2026 |
| `[makermobil_cockpit kopf="ja" fuss="ja"]` | mit Logo-Leiste und Förderer-Footer, z. B. für „Elementor Canvas“ |
| `[makermobil_bereich name="plattform"]` | einzelner Bereich |
| `[makermobil_bereich name="stationierung" jahr="2026"]` | einzelner Bereich für ein Jahr |

Bereiche: `titel`, `kennzahlen`, `wirkung`, `entwicklung`, `plattform`, `meilensteine`, `jahresvergleich`, `zielerreichung`, `belegungsplan`, `medienzentren`, `stationierung`, `ausgangslage`, `module`, `veranstaltungen`, `workshoptypen`, `anfragen`, `formate`, `qualifizierung`, `ausblick`, `lernformate`, `netzwerk`, `planwerte`. Mehrere Bereiche auf einer Seite sind möglich.

**Plugin neu bauen** (nach Änderungen an `assets/` oder `data/cockpit-data.js`):

```bash
./tools/build-plugin.sh
```

**Übergabepaket für die Webagentur:** [`dist/Makermobil-Cockpit_Uebergabe_jut-so.zip`](dist/Makermobil-Cockpit_Uebergabe_jut-so.zip) – Briefing (PDF), Plugin, Werte, Prüfprotokoll, Screenshots, Prüfsummen. Quelle des Briefings: `docs/uebergabe/`, neu erzeugen mit `./tools/build-uebergabe.sh`.

**Werte in ein bereits installiertes Plugin übernehmen:** Unter *Makermobil Cockpit → Import / Export* die Datei [`dist/makermobil-cockpit-werte.json`](dist/makermobil-cockpit-werte.json) importieren (ersetzt alle Werte).

Das Skript kopiert die gemeinsamen Dateien ins Plugin, erzeugt die Startwerte `default-data.json` und packt `dist/makermobil-cockpit.zip`. Die Startwerte gelten nur, solange im Backend noch nichts gespeichert wurde.

## Externe Abhängigkeiten / Datenschutz

Schriften, Chart.js und Leaflet liegen lokal im Projekt – es werden **keine Google Fonts und kein CDN** geladen. Einzige externe Quelle sind die **Kartenkacheln von CARTO/OpenStreetMap** (`basemaps.cartocdn.com`); das sollte in der Datenschutzerklärung von makermobil.de erwähnt werden. Ohne Internetverbindung fehlt nur der Kartenhintergrund, alles andere funktioniert.
