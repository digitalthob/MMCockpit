#!/usr/bin/env bash
# Baut das WordPress-Plugin aus den gemeinsamen Dateien des Cockpits:
#   - kopiert assets/ (CSS, JS, Bilder, Schriften, Bibliotheken) ins Plugin
#   - erzeugt die Startwerte data/default-data.json aus data/cockpit-data.js
#   - packt dist/makermobil-cockpit.zip (zum Hochladen in WordPress)
set -euo pipefail
cd "$(dirname "$0")/.."
P=wordpress-plugin/makermobil-cockpit

rm -rf "$P/assets"
mkdir -p "$P/assets" "$P/data" dist
cp -r assets/css assets/js assets/img assets/fonts assets/vendor "$P/assets/"
# Verzeichnisinhalte nicht auflisten lassen (WordPress-Praxis)
find "$P/assets" -type d -exec sh -c 'printf "<?php\n// Silence is golden.\n" > "$1/index.php"' _ {} \;

node -e '
  const fs = require("fs"), vm = require("vm");
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync("data/cockpit-data.js", "utf8"), ctx);
  fs.writeFileSync(process.argv[1], JSON.stringify(ctx.window.MM_COCKPIT_DATA, null, 2) + "\n");
' "$P/data/default-data.json"

rm -f dist/makermobil-cockpit.zip
(cd wordpress-plugin && zip -rq -X ../dist/makermobil-cockpit.zip makermobil-cockpit -x "*.DS_Store")
echo "Fertig: dist/makermobil-cockpit.zip ($(du -h dist/makermobil-cockpit.zip | cut -f1))"
