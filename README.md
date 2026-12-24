# Stuhlgang 365

Bürostuhl-Rennen auf großen offenen Karten. Jeden Tag eine Karte, dazu Bestenliste, Geister, Serien und Kostüme. Läuft als Cloudflare Worker mit D1-Datenbank.

## Aufbau

- `public/index.html`, `public/game.js`: das Spiel (Kamera, Steuerung, Menüs, Bestenliste)
- `public/sim.js`: Fahrphysik. **Spiel und Server benutzen dieselbe Datei.**
- `public/karten.js`: Liste der Karten und welche wann dran ist. `TESTPHASE = true` erlaubt jeden Tag jede Karte (Auswahl im Menü, ab zwei Karten), jede mit eigener Bestenliste. Auf `false` zählt nur noch die Karte des Tages
- `public/karten/<id>.js`: Plan einer Karte (Gelände, Fahrgefühl, Beläge, Orte, Verkehr), `<id>-daten.js`: fertig gebaute Häuser, Rampen, Kleinkram und die Fahrten vom Bot, `<id>-bild.js`: wie sie aussieht
- `tools/karten/<id>.mjs`: Bauplan dazu. `npm run karte <id>` baut die Daten neu, sucht die Bot-Fahrten und macht 150 Testfahrten (dauert 10 bis 20 Minuten, `NUR_BAUEN=1` davor baut nur, `SPIEL=5` erlaubt den Bots 5 Sekunden Abstand zur schnellsten Fahrt)
- `src/karten.js`: dieselben Karten für den Server
- `public/bau.js`: Baukasten, der aus Plan und Bild die sichtbare Welt macht, `public/bauteile.js`: Kleinteile (Kisten, Menschen, Möbel)
- `public/fassaden.js`: Hausfassaden, die sich dem Hang anpassen (Fenster enden über dem Boden, darunter Türen, Läden, Garagen)
- `public/fahrer.js`: Fahrer, Stühle, Kostüme, `public/puppe.js`: Ragdoll, `public/zuhause.js`: das Couch-Finale, `public/ton.js`: Ton
- `public/items.js`: Kostüme und wodurch man sie freischaltet. Serientage, Chefs und Leistungen zählen nur mit Läufen, die schneller sind als der Praktikant
- `public/sprache.js`: die englische Fassung („Stool Run 365“). `NAME_EN` ist ihr Name, `t('…')` übersetzt Texte im Spiel, `SEITE` die festen Texte der Seite. Der Server liefert sie unter `/en`. Pflichtseiten auf Englisch: `public/legal.html`, `public/privacy.html`, Vorschaubild `public/preview.jpg`
- `public/impressum.html`, `public/datenschutz.html`: Pflichtseiten, das Kontaktformular steht im Impressum (`public/kontakt.js`)
- `public/verwaltung.html`: Läufe verstecken, Namen löschen, Spieler sperren (mit `ADMIN_KEY`)
- `src/index.js`: der Server, `src/namen.js`: Namensfilter

Eine bestimmte Karte öffnen: `/?karte=bergstadt`

## Reel erstellen

In `tools/reel`: `drehbuch.py` (Fahrer, Schnitte, Sprechertext), `film.js` (Bild und automatische Kameraregie), `ton.py` (Musik, Geräusche, Stimme). Testserver starten, dann `python3 reel.py ton1`, `reel.py info`, `ton.py`, `reel.py film 0 9999 film.mp4` und beides mit ffmpeg zusammenfügen. Stimme: Thorsten-Voice über Piper.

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

- Wer `sim.js` oder den Plan einer Karte ändert, macht die heutigen Läufe auf ihr ungültig. Danach `npm run karte <id>` ausführen und am besten kurz nach Mitternacht veröffentlichen.
- Neue Karte: Bauplan in `tools/karten/`, Plan und Bild in `public/karten/` anlegen, `npm run karte <id>`, dann in `public/karten.js` hinten anfügen und in `src/karten.js` eintragen. Prüfen mit `npm test -- <id>`.
- Neue Kostüme in `items.js` immer hinten anfügen, denn gespeichert wird die Nummer.

## Was der Server prüft

Jeder Lauf kommt als Protokoll der Lenkbewegungen an und wird nachgefahren. Es zählt nur die Zeit, die dabei herauskommt. Kopien fremder Läufe werden erkannt. Nicht erkennbar ist ein Programm, das selbst fährt: Solche Zeiten kann man in der Verwaltung verstecken.

## Reel mit 100 Fahrten

`tools/reel/feld.json` enthält 100 simulierte Fahrten mit Namen und Aussehen, `drehbuch100.py` die Einstellungen und Sätze. Testserver starten, dann `python3 tools/reel/reel100.py stimme`, `info`, `python3 tools/reel/ton100.py` und `reel100.py film 0 5000 aus.mp4`. Eigene Sprachaufnahmen kommen als `0.wav` bis `13.wav` nach `arbeit100/ein`, die Länge der Einstellungen richtet sich danach.

## Tagesreel mit Sprachaufnahme

`tools/reel/drehbuch200.py` legt Einstellungen und Untertitel auf die Sekunden einer fertigen Aufnahme (`arbeit200/stimme.mp3`). Alle Fahrten starten am selben Punkt. Testserver starten, dann `reel200.py info`, `ton200.py`, `reel200.py film 0 5000 bild.mp4`, danach Bild und `ton.wav` zusammenfügen.

## Fahrtempo

`FAHRT` in `public/sim.js` (zurzeit 0.8) drosselt das Fahren auf allen Karten gleichmäßig. Schwerkraft, Absprung und Flips bleiben unverändert. Nach einer Änderung jede Karte neu einfahren (`npm run karte <id>`) und `FASSUNG` in `public/karten.js` um eins erhöhen: Dann beginnen neue Bestenlisten, denn alte Protokolle passen nicht mehr zur Physik. Auch `tools/reel/feld.json` und `laeufe.json` stammen noch aus Fassung 1. Wird nur eine Karte umgebaut, bekommt sie in `KARTEN` eine eigene höhere `fassung`, dann beginnt nur ihre Bestenliste neu.

## Checkpoints

Eine Karte kann `CPS` angeben: Punkte, die man der Reihe nach durchfahren muss, bevor zu Hause die Tür aufgeht. An jedem wird der Fahrer fotografiert, am Fahrer selbst hängt nichts. Je Punkt: `x, z, r` (Umkreis, Höhe egal), `kurz` (Liste oben im Bild und Bildunterschrift), `name` und `spruch` (Einblendung, `{0}` = Tempo), `zeichen` (Marke am Himmel, gemalt in `game.js`), `farbe`, `foto` (Platz der Kamera: x, Höhe über dem Boden, z) und `art` (`oma` = bunt mit Daumen im Bild, `blitzer` = schwarz-weiß mit Messzeile). `TUER` sind die Sprüche, wenn etwas fehlt. Die Fotos hängen im Finale über der Couch und landen im Bild zum Teilen. Ohne `CPS` bleibt alles wie bisher.

Weitere Angaben je Checkpoint: `schief` kippt das Foto, `ton` färbt es ein (`[r,g,b]`), `stempel` druckt einen Stempel darauf.

Haufen (`HAUFEN`: Schnee, Mondstaub, Handtücher, Blumen) gehören zum Boden statt zu den Rampen: `ground()` rechnet sie ein, `kahl()` ist der Boden ohne sie. Dadurch haben sie keine Seitenwände und man kommt aus jeder Richtung hinauf. Der Bauplan setzt sie mit `haufenAn(ax,az,bx,bz,hoch,r)`: Grat von a nach b, Höhe des Grats, Auslauf in Metern.

## Baukasten für neue Karten

- `public/karten/huegel.js`: `huegelwerk(kahl)` macht Haufen befahrbar, `rinne(punkte,breite,natur)` gräbt Rutschen, Bachbetten und Bahnen in den Hang
- `tools/karten/werk.mjs`: Häuser, Viertel mit Haufen an den Ecken, Rampenketten, Streugut, Tempofelder, das Haus am Ende
- `public/karten/bildwerk.js`: weiche Flächen ohne Raster, Wege, Haufen, Schatten, Meer, Minikarte, Fotoblitze
- `DREH`: gedrehte Kästen (`w` = Winkel, `g` = Höhe eines Satteldachs). `PHYS.g`: Schwerkraft beim Fallen, auf dem Mond 0.6
- `PHYS.kipp: [längs, quer]`: dauernde Schräglage, zieht Stuhl und Fahrer zur Seite (Kreuzfahrtschiff). Das Deck bleibt dabei eben
- `bildwerk.js`: `streifen` zeichnet scharfe Linien an Wegen, `kleinkram` streut Gras, Halme und Spuren (nur Bild)
- `LOOK.neige` (quer) und `LOOK.nick` (längs) in der Bilddatei kippt Himmel und Horizont (Kreuzfahrtschiff)

Bei solchen Karten ist jede Bahn in `PRUEFEN.bahnen` eine Liste von Wegpunkten vom Start bis nach Hause. `ABSPRUNG` legt fest, wie gut man aus einem Belag hochkommt (Tiefschnee halb so gut).

## Rundflug

`/rundflug?karte=<id>` zeigt jede Karte frei von allen Seiten, ohne Rennen: fliegen, Stelle antippen, Notiz merken, alle Notizen als Text kopieren (mit Koordinaten). Die Notizen liegen nur im Browser. Die Seite ist nirgends verlinkt und für Suchmaschinen gesperrt, aber für jeden mit der Adresse offen. Neue Karten erscheinen von selbst. Namen für neue Bauteile in `NAME` in `rundflug.js` ergänzen.

Feste Karten an besonderen Tagen stehen in `SONDER` in `public/karten.js`.

## Tagesreel für Karten mit Checkpoints

1. `node tools/reel/feldweg.mjs weihnacht 0 1 aus.json` simuliert Könner und Hobbyfahrer auf allen Wegen, `feldbau.mjs` stellt daraus 200 Fahrer mit Namen und Aussehen zusammen (`feld-weihnacht.json`).
2. `drehbuchtag.py` enthält Einstellungen und Sprechertext. Liegen `stimme.mp3` und `stimme.json` (Beginn und Ende je Zeile) im Arbeitsordner, richtet sich der Schnitt nach der Aufnahme.
3. Testserver starten, `reeltag.py info`, `tontag.py`, `reeltag.py film 0 99999 bild.mp4`, danach Bild und Ton zusammenfügen.

## Doku-Reel: wie die Bestzeit über den Tag fällt

`feldweg.mjs` simuliert Fahrten, `feldbaudoku.mjs` wählt sechs Bestzeiten, zwei Stürze und das übrige Feld (`feld-doku.json`), `drehbuchdoku.py` enthält Einstellungen, Uhrzeiten und Sprechertext. Danach `reeldoku.py info`, `tondoku.py`, `reeldoku.py film 0 99999 bild.mp4`. Untertitel gibt es keine. Mit `stimme.mp3` und `stimme.json` im Arbeitsordner richtet sich der Schnitt nach der Aufnahme. Alle Fahrer und Uhrzeiten sind simuliert.
