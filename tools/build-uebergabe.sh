#!/usr/bin/env bash
# Stellt das Übergabepaket für die Webagentur zusammen:
#   dist/Makermobil-Cockpit_Uebergabe_jut-so.zip
# Voraussetzung: dist/makermobil-cockpit.zip und dist/makermobil-cockpit-werte.json existieren
# (tools/build-plugin.sh). Das Plugin-ZIP wird hier NICHT neu gebaut, damit die Prüfsummen im
# Briefing gültig bleiben.
set -euo pipefail
cd "$(dirname "$0")/.."
NAME="Makermobil-Cockpit_Uebergabe_jut-so"
OUT="dist/$NAME"
rm -rf "$OUT" "dist/$NAME.zip"
mkdir -p "$OUT/02_Plugin" "$OUT/03_Werte" "$OUT/04_Pruefprotokoll" "$OUT/05_Screenshots"

# 1) Briefing als PDF (Chromium über Playwright)
node -e '
  const { chromium } = require("playwright");
  const path = require("path");
  (async () => {
    const b = await chromium.launch();
    const p = await b.newPage();
    await p.goto("file://" + path.resolve("docs/uebergabe/briefing.html"), { waitUntil: "load" });
    await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: process.argv[1], format: "A4", printBackground: true, preferCSSPageSize: true,
      displayHeaderFooter: true, headerTemplate: "<span></span>",
      footerTemplate: "<div style=\"font:7pt sans-serif;color:#888;width:100%;text-align:center\">Makermobil Cockpit · Vorschlag für jut-so · Seite <span class=\"pageNumber\"></span> von <span class=\"totalPages\"></span></div>" });
    await b.close();
  })();
' "$OUT/01_Briefing_Makermobil-Cockpit.pdf"

cp dist/makermobil-cockpit.zip "$OUT/02_Plugin/"
cp dist/makermobil-cockpit-werte.json "$OUT/03_Werte/"
cp docs/uebergabe/Sicherheitspruefung_Team-Makermobil.txt "$OUT/04_Pruefprotokoll/"
cp docs/uebergabe/shots/*.jpg "$OUT/05_Screenshots/"
cat > "$OUT/00_LIESMICH.txt" <<'TXT'
Makermobil Cockpit – Vorschlag für jut-so GmbH (z. Hd. Julian Hoff)
Alles ist ein Vorschlag und vor der Umsetzung mit Alex und dem Team Makermobil abzustimmen.
==================================================================
Bitte zuerst 01_Briefing_Makermobil-Cockpit.pdf lesen.

01_Briefing_Makermobil-Cockpit.pdf    Vorschlag: Installation, Seite /cockpit, Footer-Link,
                                      Sicherheit, Datenschutz, Abnahme-Checkliste
02_Plugin/makermobil-cockpit.zip      WordPress-Plugin 1.2.0 (Plugins → Installieren → Plugin hochladen)
03_Werte/makermobil-cockpit-werte.json  aktuelle Werte (bereits im Plugin enthalten)
04_Pruefprotokoll/                    Vorprüfung durch das Team Makermobil
05_Screenshots/                       so könnte es aussehen
PRUEFSUMMEN-SHA256.txt                Prüfsummen (sha256sum -c PRUEFSUMMEN-SHA256.txt)

Kontakt: Team Makermobil, makermobil@lmz-bw.de
TXT
(cd "$OUT" && find . -type f ! -name PRUEFSUMMEN-SHA256.txt | sort | sed 's#^\./##' | xargs -d '\n' sha256sum > PRUEFSUMMEN-SHA256.txt)
(cd dist && zip -rq -X "$NAME.zip" "$NAME")
rm -rf "$OUT"
echo "Fertig: dist/$NAME.zip ($(du -h "dist/$NAME.zip" | cut -f1))"
