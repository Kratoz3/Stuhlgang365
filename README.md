# Stuhlgang 365

Bürostuhl-Rennen mit täglicher Strecke, Bestenliste, Geistern, Serien und Kostümen. Läuft als Cloudflare Worker mit D1-Datenbank.

## Aufbau

- `public/index.html`, `public/game.js`: das Spiel (Bild, Ton, Steuerung, Menüs)
- `public/sim.js`: Strecke und Physik. **Spiel und Server benutzen dieselbe Datei.**
- `public/maps.js`: die Karten (Büro, Baustelle, Supermarkt) mit Räumen, Nebenwegen, Hindernissen, Farben und Sprüchen
- `public/welt.js`: baut die Karte des Tages als 3D-Bild, `public/zuhause.js`: das Couch-Finale, `public/puppe.js`: Ragdoll
- `public/items.js`: Kostüme und wodurch man sie freischaltet
- `public/tracks.js`: vorberechnete Streckenauswahl bis Ende 2029
- `public/impressum.html`, `public/datenschutz.html`: Pflichtseiten, das Kontaktformular steht im Impressum (`public/kontakt.js`)
- `public/verwaltung.html`: Läufe verstecken, Namen löschen, Spieler sperren (mit `ADMIN_KEY`)
- `public/offen.js` (Bild, Kamera, Steuerung, Menü) und `public/offen-sim.js` (Fahrphysik): die offenen Karten unter `/?offen`, unabhängig vom Tagesrennen. Zeiten bleiben auf dem Gerät. Direkt öffnen: `/?offen=bergstadt`, `/?offen=flughafen`, `/?offen=ski`, `/?offen=stadt`. Der Trick-Knopf springt am Boden, in der Luft macht er den Trick (nur auf den offenen Karten)
- `public/offen/`: je Karte ein Plan (`ski.js`: Gelände, Hindernisse, Rampen, Orte, Tempo) und ein Bild (`ski-bild.js`). Neue Karte: beide Dateien anlegen und in `KARTEN` in `public/offen.js` eintragen
- `public/reel.js`: Reel-Studio, macht aus den besten fünf Läufen ein Hochkant-Video. Öffnen unter `/?reel` oder `/?reel=gestern`
- Testfahrt ohne Wertung: `/?karte=buero`, `/?karte=baustelle`, `/?karte=supermarkt`
- `src/index.js`: der Server, `src/namen.js`: Namensfilter

## Veröffentlichen

1. Bei Cloudflare unter Workers dieses GitHub-Repository verbinden. Datenbank und Tabellen entstehen von selbst.
2. Beim Worker unter Einstellungen ein Geheimnis `ADMIN_KEY` mit mindestens 12 Zeichen anlegen. Ohne diesen Schlüssel bleibt die Verwaltung gesperrt.
3. Danach wird bei jeder Änderung im Hauptzweig automatisch neu veröffentlicht.

## Kontaktformular per E-Mail

Nachrichten stehen immer in der Verwaltung. Damit sie zusätzlich ins Postfach gehen, braucht Cloudflare eine eigene Domain als Absender. Dann in Cloudflare unter Email Service die Domain und die Zieladresse bestätigen und in `wrangler.jsonc` ergänzen:

    "send_email": [{ "name": "MAIL" }],
    "vars": { "MAIL_FROM": "kontakt@DEINE-DOMAIN", "MAIL_TO": "ZIELADRESSE" }

## Am eigenen Rechner testen

    npm install
    cp .dev.vars.example .dev.vars     # ADMIN_KEY eintragen
    npm run dev                        # http://localhost:8787
    ADMIN_KEY=... npm test             # prüft den Server, in einem zweiten Fenster

`npx wrangler dev --var TEST_SHIFT:1` stellt die Serveruhr einen Tag vor, um Serien zu testen. In der echten Umgebung nie setzen.

## Wichtig bei Änderungen

- Wer Strecke oder Physik in `sim.js` ändert, macht die Läufe des laufenden Tages ungültig. Danach `npm run strecken` ausführen und am besten kurz nach Mitternacht veröffentlichen.
- Neue Karte: in `maps.js` eintragen, hinten an `ORDER` anhängen, in `welt.js` neue Hindernisse zeichnen, dann `npm run strecken`. Das Skript lässt heute und morgen unverändert, damit laufende Bestenlisten gültig bleiben.
- Neue Kostüme in `items.js` immer hinten anfügen, denn gespeichert wird die Nummer.

## Was der Server prüft

Jeder Lauf kommt als Protokoll der Lenkbewegungen an und wird nachgefahren. Es zählt nur die Zeit, die dabei herauskommt. Kopien fremder Läufe werden erkannt. Nicht erkennbar ist ein Programm, das selbst fährt: Solche Zeiten kann man in der Verwaltung verstecken.
