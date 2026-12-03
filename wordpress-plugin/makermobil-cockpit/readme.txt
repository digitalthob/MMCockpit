=== Makermobil Cockpit ===
Contributors: lmzbw
Tags: dashboard, shortcode, makerspace, bildung
Requires at least: 6.0
Tested up to: 6.9
Requires PHP: 7.4
Stable tag: 1.2.0
License: GPL-2.0-or-later

Bilanz der Innovationsphase 2023–2026 und Ausblick der Makermobile – als ganzes Cockpit oder in einzelnen Bereichen per Shortcode.

== Beschreibung ==

* Ganzes Cockpit: [makermobil_cockpit]
* Einzelner Bereich: [makermobil_bereich name="plattform"]
* Bereich für ein Jahr: [makermobil_bereich name="stationierung" jahr="2026"]

Alle Werte werden im Backend unter „Makermobil Cockpit“ gepflegt. Dort stehen neben jedem Bereich die passenden Shortcodes zum Kopieren.

Schriften (Sora, Source Code Pro), Chart.js und Leaflet sind im Plugin enthalten – es werden keine Google Fonts und kein CDN geladen. Die Kartenkacheln kommen von CARTO/OpenStreetMap (basemaps.cartocdn.com); bitte in der Datenschutzerklärung erwähnen.

== Installation ==

1. In WordPress unter „Plugins → Installieren → Plugin hochladen“ die Datei makermobil-cockpit.zip hochladen und aktivieren.
2. Unter „Makermobil Cockpit“ Werte prüfen und Shortcodes kopieren.
3. Shortcode in eine Seite einfügen (Elementor: Widget „Shortcode“, Block-Editor: Block „Shortcode“).

== Shortcode-Optionen ==

[makermobil_cockpit]
* titel="nein" – ohne gelben Kopfbereich
* tab="2026" – startet in diesem Tab
* kopf="ja" fuss="ja" – mit eigener Logo-Leiste und Förderer-Footer (für Seiten ohne Website-Kopf/-Fuß)
* adresse="nein" – Tabs nicht in der Adresszeile (#2026) merken

[makermobil_bereich name="…" jahr="…"]
Bereiche: titel, kennzahlen, wirkung, entwicklung, plattform, meilensteine, jahresvergleich, zielerreichung, belegungsplan, medienzentren, stationierung, ausgangslage, module, veranstaltungen, workshoptypen, anfragen, formate, qualifizierung, ausblick, lernformate, netzwerk, planwerte

== Berechtigungen ==

Werte pflegen dürfen alle mit der Berechtigung „edit_pages“ (Redakteur:innen und Administrator:innen). Anpassbar über den Filter „mmc_capability“.

== Changelog ==

= 1.2.0 =
* Belegungsplan 2026–2027 inkl. Planung Produktivjahr 2027.
* Zeitstrahl seitlich scrollbar, Sprung-Buttons je Jahr und „Heute“, Start an der Heute-Linie.

= 1.1.0 =
* Neuer Bereich „Wirkung“ (Lehrkräfte, Schüler:innen, Schulen, Unterrichtsbeispiele, Lernorte, Schulträger, Eigenmittel).
* Werte aus 317 Veranstaltungsmeldungen (Stand 24.11.2026).
* „Workshops“ (Ist) heißt jetzt „Veranstaltungen“.
* Härtung: leere index.php in allen Ordnern, Code nach WordPress Coding Standards.

= 1.0.0 =
* Erste Version.
