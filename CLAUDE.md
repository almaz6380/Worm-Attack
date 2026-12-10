# CLAUDE.md – Projekt „Worm Attack“ (Repo `Worm-Attack`)

Diese Datei ist die Arbeitsanweisung für jede Claude-Code-Sitzung in diesem Repo. Lies sie komplett,
bevor du etwas änderst.

## Worum es geht

**Worm Attack** ist ein Schlangen-Duell fürs Handy. Die Schlangen bewegen sich frei und fließend
(kein Raster) in einer runden Arena. Man spielt **gegen den Computer** (Duell, Überleben gegen drei, Futterjagd,
Bosswurm), **online gegen Freunde** oder **zu zweit an einem Handy**. Sechs Arenen (darunter Schwarze Löcher und Eisfläche), neun Joker, Meteoriten.
Es läuft als Web-App im Handy-Browser, veröffentlicht über GitHub Pages unter
`https://almaz6380.github.io/Worm-Attack/`.

**Stand:** Das Spiel ist online und spielbar. Der ganze Code liegt in `index.html`, alles ist automatisch
getestet. Was bisher gebaut wurde, was der User zurückgemeldet hat und was als Nächstes ansteht, steht in
[`UEBERGABE.md`](UEBERGABE.md). **Lies die Übergabe zu Beginn einer neuen Sitzung.**

**Vom User auf dem echten Handy bestätigt:** Das Spiel läuft („nicht schlecht“). Seine einzige Fehlermeldung
bisher: Der Steuerkreis blieb an alter Stelle hängen. Das ist umgebaut, eine Bestätigung steht noch aus.

**Noch nie auf echten Geräten geprüft:** Schwierigkeit für Menschen, Online zwischen zwei echten Handys in
verschiedenen Netzen, Flüssigkeit bei langen Würmern, Doppeltipp-Sprint, Vibration, Zeitlupe, und alles aus der
Erweiterung vom 19.11.2026: neue Joker, Arenen, Spielarten, zwei Spieler an einem Handy, Emotes, Bilanz, Clips
(besonders: Aufnahme und Teilen in iPhone-Safari, Ruckeln während der Aufnahme). Bisher liefen dafür nur Bots und
simulierte Browser auf einem Rechner.

**Zusammenarbeit mit dem User:**
- Er schreibt kurz und auf Deutsch und ist kein Programmierer. Antworten auf Deutsch, ohne Fachbegriffe.
- Er will Ergebnisse sofort auf dem Handy sehen: nach grünen Tests direkt auf `main` pushen (das hat er für
  dieses Repo mehrfach freigegeben). GitHub Pages liefert `main` aus.
- Er schickt Bilder für Wurm-Designs im Chat. Die bereitet Claude auf (siehe „Aussehen der Würmer“).
- Immer ehrlich sagen, was nur simuliert und was auf echten Handys geprüft ist.

## Feste Regeln (nicht verhandelbar)

- **Eine Datei:** Der ganze Code bleibt in `index.html` (HTML + CSS + JavaScript). Keine Build-Tools,
  keine Frameworks. Einzige fremde Bibliothek: `peerjs`, fest gepinnt, nur für den Online-Modus nachgeladen.
  **Ausnahme (vom User freigegeben):** Bilder für Wurm-Designs liegen als Dateien im Ordner `skins/`, so wie die
  Icons in `icons/`. Das Spiel muss auch ohne diese Bilder starten.
  **Weitere Ausnahmen (Store-Plan, vom User freigegeben):** `app/` verpackt das Spiel mit Capacitor als Android- und
  iPhone-App (nur Verpackung, Build-Werkzeuge nur dort), `datenschutz.html` ist die Datenschutzerklärung, `store/`
  enthält Store-Texte, Store-Bilder und Werkzeuge. Das Spiel selbst bleibt in `index.html` und läuft weiter ohne
  Build im Browser.
- **Geheimnisse nie ins Repo:** Android-Upload-Schlüssel (`.jks`), Passwörter, Apple-Schlüssel (`.p8`) liegen nur als
  GitHub-Secrets (`WA_KEYSTORE_BASE64`, `WA_KEYSTORE_PASSWORD`, `APPLE_TEAM_ID`, `APPLE_API_KEY_ID`,
  `APPLE_API_ISSUER_ID`, `APPLE_API_KEY_P8` (Schlüssel mit Rolle Admin), `PLAY_SERVICE_ACCOUNT_JSON`). Persönliche Daten des Users nur in `store/kontakt.json`, die er selbst
  ausfüllt.
- **Werbung nur in der App** (vom User am 02.12.2026 gewünscht): Google AdMob über `@capacitor-community/admob`
  (fest gepinnt in `app/package.json`), Belohnungs-Video und Vollbild-Werbung. Im Browser und auf GitHub Pages nie
  Werbung (`NATIVE` prüfen). Kennungen nur an einer Stelle: `ADS` in `index.html`, App-IDs in
  `app/android/app/src/main/res/values/strings.xml` (`admob_app_id`) und `app/ios/App/App/Info.plist`
  (`GADApplicationIdentifier`). Bei Änderungen an der Werbung Datenschutz, Store-Formulare (`store/README.md`) und
  `tests/store.test.js` mit anpassen. **Käufe** bleiben aus, bis der User sie ausdrücklich will.
- **Keine Kosten:** keine API-Keys, kein eigener Server, keine Käufe ohne ausdrückliche Anweisung.
- **Sprachen:** Alle Texte im Spiel nur über `txt("schlüssel", {werte})` und die Übersetzungsliste `TEXTE` zwischen
  `/* TEXTE-START` und `/* TEXTE-END */`, immer in **Englisch (Hauptsprache) und Deutsch**. Feste Texte der Seite tragen
  `data-i18n` (Text), `data-i18n-html`, `data-i18n-ph` (Platzhalter) oder `data-i18n-aria`, Grundtext Englisch.
  `tests/i18n.test.js` prüft, dass jeder Text in jeder Sprache da ist und außerhalb der Liste kein deutscher Text steht.
  Kommentare und Commit-Nachrichten bleiben **Deutsch**.
- **Handy zuerst:** Hochformat 9:16, Bedienung mit dem Daumen, muss in iPhone-Safari und Android-Chrome laufen.
- **Wiederholbar:** Zwischen den Markern `/* SIM-START` und `/* SIM-END */` (Klassen `Sim`, `Bot`, `Match`)
  kein `Math.random()`, kein `Date`, kein DOM. Nur der Seed-Zufall (`mulberry32`). Gleicher Seed ⇒ gleicher Ablauf.
- **Marker stehen lassen:** `tests/sim.test.js` liest den Code zwischen `SIM-START` und `SIM-END` aus `index.html`.
- **Kompatibel bleiben:** Speicher-Präfix `sd_` (localStorage) nicht ändern. Netz-Präfix ist `snakeduell-v4-`
  (v2: neue Joker und Arenen, v3: Spielarten online mit mehr als zwei Würmern, v4: Löcher, Eis, Meteoriten; ältere Versionen passen nicht zusammen). Wenn sich das Online-Protokoll
  unverträglich ändert, die Versionsnummer im Netz-Präfix hochzählen.
- **Eigenes Spiel:** Regeln, Grafik und Namen sind eigene. Nichts von bestehenden Spielen kopieren.
- `localStorage` immer in try/catch. Das Spiel muss auch ohne Speicher laufen.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `index.html` | Das komplette Spiel |
| `manifest.webmanifest`, `sw.js`, `icons/` | Installierbare Web-App, offline spielbar gegen den Computer |
| `skins/` | Bild-Designs: `liste.json`, pro Design ein Ordner mit `kopf.png`, `glied.png`, optional `schwanz.png`. `ANLEITUNG.md` erklärt dem User das Gestalten, `PROMPTS.md` enthält fertige kie.ai-Prompts |
| `README.md` | Regeln und Anleitung für Menschen |
| `CLAUDE.md` | Diese Arbeitsanweisung |
| `UEBERGABE.md` | Stand, Verlauf, Rückmeldungen des Users, offene Punkte und Ideen. Nach jeder größeren Änderung nachführen |
| `datenschutz.html` | Datenschutzerklärung EN/DE, Kontakt aus `store/kontakt.json`, im Spiel unter „Regeln“ verlinkt |
| `store/` | `texte/{en,de}/` Store-Texte, `bilder/{en,de}/` Store-Bilder (JPG), `werkzeug/symbol.js` (App-Symbol, Startbild), `werkzeug/bilder.js` (Store-Bilder), `README.md` Anleitung zum Veröffentlichen mit Formular-Antworten, `GELD.md` Plan für Werbung und Käufe, `kontakt.json` |
| `app/` | Capacitor-App (`io.github.almaz6380.wormattack`): `kopieren.js` kopiert das Spiel nach `www/`, `android/`, `ios/`, `assets/` (Symbol- und Startbild-Quellen), `ios-export/ExportOptions.plist` |
| `.github/workflows/app.yml` | Baut auf GitHub: Android-APK (immer), unterschriebene AAB (mit Secrets), iPhone-Simulator (immer), TestFlight (mit Apple-Secrets). Auf `main` mit `PLAY_SERVICE_ACCOUNT_JSON`: AAB direkt in die Google-Play-Produktion (Versionshinweise aus `store/texte/*/neu.txt`) |
| `store/version.txt` | Sichtbare Versionsnummer (z. B. `1.0`) für iPhone (`MARKETING_VERSION`) und Android (`versionName` = Version + Laufnummer). Für jedes Update hochzählen |
| `app/apple-einreichen.js` | Reicht auf `main` nach dem TestFlight-Upload die Version bei Apple zur Prüfung ein (App Store Connect API, JWT mit dem Admin-Schlüssel): Version anlegen, „Neu in dieser Version“ aus `store/texte/*/neu.txt`, Build verknüpfen, einreichen. Ist die Version in Prüfung, im Store oder von Apple abgelehnt (`REJECTED`), überspringt es; leere offene Einreichungen räumt es auf |
| `app/asc.js` | Gemeinsamer Zugang zur App Store Connect API (Token mit dem Admin-Schlüssel, `api()`), genutzt von `apple-einreichen.js` und `apple-zertifikate.js` |
| `app/apple-zertifikate.js` | Im iPhone-Bau: `merken` vor dem Archivieren, `aufraeumen` am Ende. Widerruft nur Entwickler-Zertifikate, die während des Baus neu entstanden (jeder frische GitHub-Mac legt eins an; Apple erlaubt nur wenige). Fehler sind nur Warnungen |
| `tests/zertifikate.test.js` | Prüft `app/apple-zertifikate.js` gegen eine nachgestellte API: nur neue Entwickler-Zertifikate werden widerrufen, fremde und alte bleiben |
| `tests/einreichen.test.js` | Prüft `app/apple-einreichen.js` gegen eine nachgestellte App Store Connect API (Reihenfolge, Token, Überspringen, Fehler) |
| `tests/app.test.js` | Spiel mit nachgestellter App-Umgebung (`window.Capacitor`): kein Service-Worker, Zurück-Taste, Haptics, Clip über Filesystem und Share |
| `tests/store.test.js` | Store-Textlängen, Bildgrößen, Symbole, Datenschutzseite, keine Schlüsseldateien, Werbung nur in der App, AdMob-Kennungen eingetragen (Hinweis bei Test-Kennungen; Probe-Werbung nur über `ADS_TEST` in der Test-App) |
| `tests/i18n.test.js` | Übersetzungen ohne Browser: vollständig, gleiche Platzhalter, kein deutscher Text außerhalb der Liste |
| `tests/sim.test.js` | Simulation ohne Browser: Determinismus, Rundenverlauf, Bot-Stufen, jeder neue Joker, Arenen, Spielarten |
| `tests/ui.test.js` | Simuliertes iPhone (Playwright): Menü, Lenkung, Sprint, Designs, Aufgaben, Sterne, Effekte, Clip, Arenen, Spielarten, zwei Spieler, Emotes, eine ganze Partie |
| `tests/online.test.js` | Online-Duell mit zwei Fenstern: `local` (ohne Internet) oder `peer` (echter Dienst). Prüft auch Arena, Emotes, Bilanz |

## Spielregeln (so ist es umgesetzt)

Arena-Radius = 1. Fester Zeitschritt 1/60 s. Alle Werte stehen als Konstanten am Anfang des SIM-Blocks
(`MODES`, `ARENAS`, `BOSSES` eingeschlossen). `Sim(seed, record, { mode, arena, boss })` kann beliebig viele Würmer.
Jeder Wurm hat ein Team (`team`, sonst = eigene Nummer). Teamkameraden prallen nicht aneinander ab, Joker und
Bomben treffen nur andere Teams, die Runde endet, wenn höchstens ein Team übrig ist; Sieger ist die Nummer des Teams.

- **Format:** Wer zuerst 3 Runden gewinnt, gewinnt das Duell. Höchstens 9 Runden, 3 s Countdown vor jeder Runde.
- **Bewegung:** Tempo 0,42 pro Sekunde, Sprint 0,68. Drehrate 3,6 rad/s. Die Schlange dreht zur Zielrichtung
  der Eingabe und fährt sonst geradeaus.
- **Körper:** Spur aus Punkten im Abstand 0,012. Startlänge 0,55, Mindestlänge 0,28, Höchstlänge 3.
  Kopf-Radius 0,028, Körper-Radius 0,021.
- **Verloren:** Kopf berührt Arena-Wand, ein Hindernis der Arena, Körper eines Gegners, eigenen Körper (die
  neuesten 20 Spurpunkte zählen nicht), eine Joker-Mauer eines Gegners oder steht im Umkreis einer gegnerischen Bombe.
  Mit mehreren Leben (`lives`, Futterjagd und Bosswurm) kostet ein Treffer stattdessen ein Leben (`hurt`): ein Drittel
  der Länge wird Futter, 1,5 s Geist, an Wand oder Hindernis dreht der Wurm um.
- **Kopf an Kopf:** Die längere Schlange gewinnt. Unterschied unter 0,05 ⇒ beide raus, Runde unentschieden.
- **Runde vorbei:** wenn höchstens ein Wurm übrig ist. Mehr als zwei Würmer: Ist kein Mensch mehr dabei, entscheidet
  sofort die Länge (`finish("out")`).
- **Futter:** Immer 7 normale Futterpunkte (+0,07 Länge), je nach Spielart mehr.
- **Sprint:** kostet 0,11 Länge pro Sekunde, nur über Mindestlänge möglich. Verlorene Länge bleibt als kleines
  Futter (+0,04) am Schwanzende liegen.
- **Joker:** Der erste erscheint nach 5 bis 7 s, danach 6 bis 9 s nach dem Einsammeln. Höchstens einer im Feld.

  | Joker | Wirkung |
  | --- | --- |
  | Turbo | 3 s Sprint ohne Längenverlust |
  | Geist | 2 s durch Körper und Joker-Mauern fahren, nicht durch die Arena-Wand. Danach bis 0,8 s Schonfrist, solange der Kopf noch in einem Körper steckt |
  | Schere | Gegner verliert ein Drittel seiner Länge, das abgeschnittene Stück wird Futter |
  | Mauer | Kopie der eigenen Spur bleibt 4 s als Hindernis für den Gegner stehen |
  | Magnet | 4 s: Futter im Umkreis 0,5 fliegt mit 0,9 pro Sekunde zum Kopf |
  | Eis | alle Gegner 2,5 s mit 55 % Tempo und 60 % Drehrate |
  | Schild | fängt bis zu 8 s lang den nächsten Treffer an Körper oder Mauer ab, danach Schonfrist wie beim Geist. Nicht gegen Wand, Hindernis, Bombe, Kopf an Kopf |
  | Bombe | liegt an der Joker-Stelle, zündet nach 1,5 s. Gegner-Köpfe im Umkreis 0,2 sind raus, der Besitzer nicht |
  | Schwarzes Loch (`hole`) | 4 s ein Loch am eigenen Schwanzende (`jholes`, Sog 0,22, Kern 0,045). Nur Gegner: Sog lenkt sie an, im Kern werden sie um ein Viertel gekürzt und ausgespuckt |

  Schere und Eis wirken bei mehreren Gegnern auf alle.

- **Arenen** (`ARENAS`, gewählt als `sd_arena`, gilt für alle Spielarten):

  | Arena | Inhalt |
  | --- | --- |
  | `klassisch` | leer |
  | `saeulen` | Mittelsäule (Radius 0,11) und vier Säulen (0,07) auf Radius 0,62. Fest wie die Wand, auch für Geister |
  | `karussell` | zwei Blöcke kreisen auf Radius 0,3 (0,5 rad/s), vier auf Radius 0,74 gegenläufig (0,32 rad/s) |
  | `portale` | zwei Portal-Paare (Radius 0,055) auf Radius 0,73. Austritt hinter dem Partner in Fahrtrichtung. Offen nur, solange die Arena groß genug ist (ab etwa Sekunde 47 zu) |
  | `loecher` | zwei schwarze Löcher kreisen gleichsinnig, einander gegenüber, auf Radius 0,45 (0,2 rad/s). Sog im Umkreis 0,3 (`HOLE_PULL`) dreht den Kopf mit bis zu 2,2 rad/s (`HOLE_TURN`) zum Loch, zieht Futter an. Kopf im Kern (0,05) ⇒ eingesaugt (Ereignis `suck`), Austritt an einer freien Stelle (eigene Zufallsfolge `hrng`), Richtung Mitte, 0,6 s Geist. Zu, sobald die Arena kleiner als 0,55 ist |
  | `eis` | Eisfläche: Bewegung (`vx`, `vy`) folgt der Kopfrichtung mit Haftung `ICE_GRIP` = 4 pro Sekunde, auf fünf rauen Stellen (`rough`) sofort |

  Futter und Joker erscheinen nicht in Hindernissen, Portalen oder im Sog eines Lochs (`freeSpot`).

- **Meteoriten** (`meteors`, alle Spielarten mit `MODES[…].meteors`, also nicht in der Übung; aus im Anfänger-Duell und im
  Menü-Demo über die Option `meteors: false`): ab Sekunde 10 alle 8 bis 12 s ein Warnkreis (Radius 0,13) grob vor
  einem zufälligen Wurm, 1,5 s später Einschlag (`meteor`, `impact`). Kopf im Kreis ⇒ ein Drittel Länge weg (`hit`),
  Schild fängt ab, Geister bleiben verschont. Eigene Zufallsfolge `mrng`, Futter und Joker bleiben dadurch gleich. Die Spur hat nach einem Portal eine
  Lücke: Zeichnen und Längen-Abgleich behandeln Abstände über 0,12 (`JUMP`) als Sprung.

- **Spielarten** (`MODES`):

  | Spielart | Würmer | Dauer | Besonderheit |
  | --- | --- | --- | --- |
  | `duell` | 2 | 60 s | wie oben, auch online und zu zweit |
  | `ueberleben` | 4 | 60 s | du gegen drei Bots (Stufe − 1), alle gegen alle, 10 Futter |
  | `futter` | 2 | 45 s | keine schrumpfende Arena, 14 Futter, 999 Leben: Treffer kosten nur Länge |
  | `uebung` | 1 | 600 s | Übungsrunde beim ersten Start: nur der eigene Wurm, 999 Leben, endet nie von selbst (`solo`) |
  | `boss` | 2 bis 4 | 60 s | Helden zuerst (Team 0, je 2 Leben `HERO_LIVES`), dahinter die Bosse (`BOSSES`, Team = Nummer des ersten Bosses, Krone). `coop: true` = zwei Helden (online „zu zweit gegen den Boss“), dann hat jeder Boss `COOP_EXTRA` = 1 Leben mehr |

- **Bosse** (`BOSSES`, Reihenfolge `BOSS_ORDER`, besiegte in `sd_bosses`; jeder besiegte schaltet den nächsten frei):

  | Boss | Größe | Länge | Tempo | Drehrate | Leben | Bot-Stufe | Besonderheit |
  | --- | --- | --- | --- | --- | --- | --- | --- |
  | `riese` | 1,5 | 1,2 | 85 % | 75 % | 3 | + 1 | |
  | `blitz` | 0,85 | 0,55 | 115 % | 120 % | 3 | + 0 | |
  | `zwillinge` | 1,15 | 0,6 | 90 % | 85 % | je 2 | + 0 | zwei Bosse in einem Team |
  | `bomber` | 1,3 | 1,0 | 90 % | 85 % | 3 | + 0 | alle 5 s eine Bombe am Schwanzende (Ereignis `drop`) |

- **Sudden Death:** Ab Sekunde 40 schrumpft die Arena gleichmäßig bis Sekunde 60 auf Radius 0,45.
  Nach 60 s gewinnt die längere Schlange (Unterschied unter 0,02 ⇒ unentschieden).

## Modus „Gegen Computer“

`Bot(level, seed)`: Stufe 1 bis 10, darüber wird er nicht stärker. Mit `k = (Stufe − 1) / 9`:

| Eigenschaft | Wert |
| --- | --- |
| Vorschau | 0,55 + 0,6·k Sekunden |
| Reaktion | alle `round(10 − 7·k)` Ticks eine neue Entscheidung |
| Fehlerquote | 0,11 · (1 − k)^1,5 pro Entscheidung (zufällige Lenkrichtung) |
| Sprint und Gegner-Weg vorausrechnen | ab Stufe 4 |
| Gegner aktiv abschneiden | ab Stufe 5 |
| Zweite Vorschau-Stufe (Sackgassen erkennen) | ab Stufe 6 |
| Stufe 0 (nur das allererste Duell) | Vorschau 0,45 s, alle 13 Ticks, Fehlerquote 0,22. Stufe 1 schlägt sie in 63 % |

- Der Bot testet 7 Lenkrichtungen (`BOT_DELTAS`) und bewertet Überleben, Abstand zu Hindernissen und Nähe zum Ziel.
- Ziel-Reihenfolge: Joker, dann Gegner abschneiden, dann Futter, dann Arena-Mitte.
- **Gemessen** (`tests/sim.test.js`, Bot gegen Bot, entschiedene Runden, je 200 Runden pro Startseite, neun Joker, mit Meteoriten): Stufe 10 schlägt Stufe 1 in 88 %,
  Stufe 5 schlägt Stufe 1 in 77 %, Stufe 10 schlägt Stufe 5 in 59 % (vor Löchern und Meteoriten 89 / 80 / 56 %). Mittlere Rundendauer: 14 s, 29 s, 51 s.
  Bots weichen Meteor-Warnkreisen und Loch-Kernen fast immer aus (in 100 Runden nur etwa 5-mal eingesaugt): Für Menschen ist beides gefährlicher.
- Arenen, Stufe 5 gegen 5 (Median): Säulen 28 s, Karussell 21 s, Portale 42 s, Schwarze Löcher 32 s, Eisfläche 17 s (Bots rutschen oft
  in Wand oder Körper), Startseiten fair.
- Spielarten, ein Bot spielt den Menschen (Rundensiege, Stufe 1 / 5 / 10): Riese 43 / 35 / 28 %, Blitz 20 / 34 / 48 %,
  Zwillinge etwa 36 / 31 / 33 %, Bomber 43 / 34 / 25 % (vor dem neunten Joker gemessen; mit neun Jokern und Meteoriten
  bei Stufe 5 in 120 Runden: Riese 51 %, Blitz 28 %, Zwillinge 28 %, Bomber 28 %, ohne Meteoriten fast gleich). Blitz ist für sehr schwache Spieler hart, kommt aber erst
  nach dem Riesen.
  Überleben 29 bis 38 % (Zufall wäre 25 %). Futterjagd etwa 50 %.
  Boss zu zweit (zwei Bots als Helden, Stufe 1 / 5 / 10): Riese 35 / 50 / 38 %, Blitz 28 / 48 / 70 %, Zwillinge 40 / 40 / 33 %,
  Bomber 40 / 53 / 47 %.
- Der Bot sucht bei mehreren Gegnern den nächsten als Ziel, weicht aber allen Körpern aus. In der Vorschau kennt er
  Hindernisse zur jeweiligen Zeit, springt durch Portale, meidet gegnerische Bomben kurz vor dem Knall und rechnet
  das Ende von Eis mit ein.
- Nur das Duell gegen den Computer ändert die Stufe: Sieg ⇒ Stufe +1, gespeichert als `sd_level`. Siege gesamt in `sd_wins`.

## Gespeicherte Daten (localStorage, Präfix `sd_`)

| Schlüssel | Inhalt |
| --- | --- |
| `sd_level`, `sd_wins` | Stufe gegen den Computer, Siege gesamt |
| `sd_steer`, `sd_skin`, `sd_vib` | Lenkart, gewähltes Design, Vibration an/aus |
| `sd_stars` | Sterne (Belohnung aus Aufgaben und Erfolgen) |
| `sd_daily` | Heutige Aufgaben: Tag, drei Aufgaben-IDs, Fortschritt, erledigt, Bonus |
| `sd_stats` | Zähler fürs Leben: Futter, Joker, Rundensiege, Duelle, Höchstlänge, Sieges-Serie usw. |
| `sd_streak` | Tages-Serie: aktuelle Länge, beste, letzter Tag |
| `sd_ach` | Erledigte Erfolge |
| `sd_owned` | Für Sterne freigeschaltete Designs |
| `sd_bosses` | Besiegte Bosse `{riese: true, …}` |
| `sd_tut`, `sd_first` | Übungsrunde erledigt; erstes Duell gegen den Anfänger (Stufe 0) gespielt |
| `sd_sound` | `{fx, music}`: Töne und Musik an/aus |
| `sd_lang` | Gewählte Sprache (`en`, `de`). Fehlt sie, gilt die Sprache des Handys: Deutsch bei deutschem Handy, sonst Englisch |
| `sd_gift` | Tägliches Geschenk `{last: Tag, n: Tag 1–7 der Woche}` |
| `sd_name` | Eigener Name (höchstens 14 Zeichen, bereinigt mit `cleanName`), wird online mitgeschickt |
| `sd_records` | Rekorde auf diesem Gerät `{id: {v: Wert, d: Tag}}`, siehe `RECS` |
| `sd_arena`, `sd_clip`, `sd_netmode` | Gewählte Arena, Clip-Aufnahme an/aus, Online-Spielart des Gastgebers |
| `sd_id` | Zufällige Kennung dieses Geräts (für die Bilanz gegen Freunde) |
| `sd_reward` | Belohnungs-Videos heute `{d: Tag, n: Anzahl}` (höchstens `REWARD.perDay` = 3) |
| `sd_rivals` | Bilanz pro Freund: `{Kennung: {w, l, d, s, n, nick, t}}`, `s` = aktuelle Serie (positiv Siege, negativ Niederlagen), `n` = Name, den der Freund selbst gewählt hat, `nick` = eigener Spitzname für ihn, `t` = zuletzt gespielt |

Neue Schlüssel sind erlaubt, vorhandene nicht umbenennen: Sonst verliert der User seinen Fortschritt.

## Modus „Online gegen Freunde“

- **Verbinden:** Gastgeber erzeugt einen 4-stelligen Code. Der Gast tritt per Code oder Link `?join=CODE` bei.
  WebRTC-Datenkanal über `peerjs@1.5.5`, Vermittlung über den öffentlichen PeerJS-Dienst.
  Peer-ID des Gastgebers: `snakeduell-v4-<Code>`.
- **Wer rechnet:** Der Gastgeber ist Schlange 0 und lässt `Match` laufen. Der Gast ist Schlange 1.
  Der Gastgeber wählt in der Lobby Spielart (`state.netmode`, gespeichert als `sd_netmode`: `duell`, `futter`,
  `ueberleben`) und Arena. Bei `ueberleben` spielen beide Freunde (Wurm 0 und 1) gegen zwei Bots (Stufe des
  Gastgebers − 1), die beim Gastgeber rechnen. `boss:<id>` (z. B. `boss:riese`): beide Freunde gemeinsam gegen einen
  Boss (Wurm 0 und 1 = Team 0), unabhängig davon, welche Bosse allein schon besiegt sind. Zählt nicht für die Bilanz.
- **Pause:** Wer die App verlässt, schickt `pause`, bei Rückkehr `resume` (`visibilitychange`). Der Gastgeber hält
  das Spiel an, solange der Gast weg ist (`app.friendAway`), und wartet nach der Rückkehr noch 1,5 s (`app.pauseUntil`).
  Beim Gast zeigt `app.hostAway` den Hinweis „… ist kurz weg“; kommt 1,5 s kein Spielstand, zeigt `app.waitingHost`
  „Warte auf Gastgeber …“.
- **Nachrichten** (JSON):

  | Art | Richtung | Inhalt |
  | --- | --- | --- |
  | `hello` | Gast → Gastgeber | nach dem Verbinden, mit `sk` = gewähltes Design, `id` = Gerätekennung, `nm` = Name |
  | `hi` | Gastgeber → Gast | nach dem Verbinden, `id` = Gerätekennung des Gastgebers, `nm` = Name |
  | `emo` | beide | Emote, `e` = Nummer in `EMOTES` (0 bis 5) |
  | `pause`, `resume` | beide | App verlassen / zurück |
  | `i` | Gast → Gastgeber | Eingabe: `a` Zielrichtung (rad oder `null`), `s` Sprint. Bei Änderung, sonst alle 100 ms |
  | `s` | Gastgeber → Gast | Spielstand, 30-mal pro Sekunde (alle 2 Ticks). Zahlen ×1000 gerundet |
  | `again` | Gast → Gastgeber | Revanche nach Duell-Ende |
  | `bye` | beide | Spiel verlassen |

- **Spielstand `s`:** Phase, Punkte, Runde, Zeit, Arena-Radius, Köpfe (Position, Richtung, Länge, Zustände als
  Bits: 1 lebt, 2 Geist, 4 Turbo, 8 Sprint, 16 Schild, 32 Eis, 64 Magnet), Futter, Joker, Bomben (`b`), Meteoriten (`mt`: x, y, Sekunden bis Einschlag), Joker-Löcher
  (`jh`: x, y, Restzeit, Besitzer), Ereignisse. Die Arena-Löcher rechnet der Gast aus Arena und Zeit selbst.
  `sn[i][5]` = Leben. Die Arena (`ar`), die Spielart (`md`), der Boss (`bo`) und pro Wurm Größe, Team und Boss-Kennzeichen
  (`bs`) kommen in vollen Spielständen; Hindernisse und Portale rechnet der Gast
  aus Arena und Zeit selbst. `sn`, `sc`, `tr` und `sk` haben einen Eintrag pro Wurm (2 oder 4); der Gast baut bei
  anderer Anzahl seine Würmer neu auf (`guestSnake`). Die Spuren baut der Gast aus den Kopf-Positionen selbst mit (`applySnap`,
  `trimByLength`). Ein **voller Abgleich** mit Spuren und Mauern kommt alle 15 Spielstände sowie bei Rundenstart,
  Schere und Mauer (`m.full`).
- **Darstellung beim Gast:** Köpfe werden zwischen den letzten zwei Spielständen weich zwischengerechnet
  (`guestView`), also etwa 33 ms verzögert plus Laufzeit.
- **Test-Schalter:** `?net=local` ersetzt PeerJS durch einen `BroadcastChannel` zwischen zwei Tabs.
- **Bekannte Grenzen:** Kein TURN-Server, daher in manchen Netzen keine Verbindung. Pausiert der Browser des
  Gastgebers (App-Wechsel, Bildschirmsperre), steht das Spiel (mit Hinweis beim Gast). Der Gast lenkt verzögert.

## Aufbau von `index.html`

| Baustein | Aufgabe |
| --- | --- |
| `Sim` | Eine Runde: `step()` rechnet einen Zeitschritt. Eingaben über `snakes[i].target` und `.sprint`. Ereignisse in `events` (`eat`, `spawn`, `power`, `clash`, `die`, `hurt`, `warp`, `boom`, `shield`, `suck`, `meteor`, `impact`, `hit`) |
| `MODES`, `ARENAS`, `BOSS`, `blockGap`, `blockList`, `portalExit` | Spielarten, Arenen und ihre Geometrie (Hindernisse hängen von der Zeit ab) |
| `Bot` | `think(sim, i)` liefert `{a, s}`; `roll()` ist die Vorschau |
| `Match` | `Match(seed, bots, { mode, arena })`: Runden, Punkte (eine Zahl pro Wurm), Phasen `count → play → end → over`; `tick()` |
| `hostView` / `guestView` | Bauen die Ansicht für `render()`: lokal aus `Match`, beim Gast aus dem Netz |
| `buildSnap` / `applySnap` | Spielstand senden und empfangen |
| `makeTransport(code, rolle)` | Verbindung: PeerJS oder Test-Kanal, gleiche Schnittstelle |
| `render()` und `draw…` | Canvas 720 × 1280: Arena, Würmer (`drawSnake`, `drawHead`, `segPositions`, `disc`), Futter, Joker, Anzeige, Banner |
| `SKINS`, `skinOf(i)`, `otherSkin()` | Wurm-Designs: Farbpalette je Glied, Freischalt-Stufe, Ausweichen bei gleichem Design |
| `fx(e)` | Ereignisse ⇒ Töne (WebAudio), Funken, Hinweise, Vibration (`vib`), Zeitlupe (`app.slow`), Zählen für Aufgaben (`bump`) |
| `TASKS`, `ACHS`, `bump()`, `checkGoals()`, `trackFrame()` | Tagesaufgaben, Erfolge, Sterne (siehe „Aufgaben, Erfolge, Sterne“) |
| `notify()` / `showToast()` | Hinweise oben: `notify` reiht wichtige Hinweise nacheinander, `showToast` ist für Joker-Meldungen |
| `startTour`, `TOUR`, `app.tour` | Turnier zu zweit an einem Handy: Säulen, Karussell, Portale, je 2 Runden zum Sieg (`Match`-Option `winRounds`), wer zuerst zwei Arenen gewinnt |
| `teamOf(view, i)`, `myTeam(view)` | Sieger einer Runde ist eine Teamnummer: überall mit dem eigenen Team vergleichen, nicht mit `app.me` |
| `startSolo(kind)` / `startDuo` / `hostGame` / `joinGame` / `startNetMatch` / `showEnd` / `toMenu` | Spielablauf. `app.mode` = menu, lobby, solo, host, guest, duo; `app.kind` = Spielart |
| Steuerung | Zwei Lenkarten (`state.steer`, gespeichert als `sd_steer`): „Kreis“ = schwebender Joystick, „Zum Finger“ = `aimAtFinger(p)`. Dazu Sprint-Knopf und Tastatur. Zwei Spieler: `joy2`, `input2`, `sprintBtn2`, Pfad über `padJoy(p)` / `padInput(p)` |
| `drawArenaFeatures`, `drawHole`, `drawHazards`, `drawBombs`, `drawEmotes` | Hindernisse, Portale, Löcher mit Wirbel, Eisboden, Meteor-Warnkreise und Krater (`app.craters`), weißes Austrittsleuchten (`app.spits`), Joker-Löcher, Bomben mit Warnkreis, Emotes über dem Kopf |
| `clip…` | Clip-Aufnahme (`MediaRecorder` auf `cv.captureStream`, Ton über `audio.dest`), `saveClip()` teilt oder lädt herunter |
| `myId`, `rivals`, `meetRival`, `rivalName`, `buildRivalList` | Bilanz gegen Freunde mit Namen, Liste „Meine Gegner“ (`rivalPanel`, Namen dort direkt umbenennbar) |
| `RECS`, `records`, `setRecord`, `buildRecordList` | Rekorde: längster Wurm, meiste Futter und längstes Überleben in einer Runde, Sieges-Serie, schnellster Duell-Sieg, beste Futterjagd, schnellster Sieg pro Boss. Zeit = `Match.playTime` (gespielte Sekunden aller Runden). Meldung nur, wenn ein alter Rekord gebrochen wird; nicht im Modus „Zwei Spieler“ |
| `BOSS_INFO`, `bossesBeaten`, `bossOpen`, `buildBossList` | Bosse für die Oberfläche: Name, Bild, Design, Freischalten. `app.boss` = gewählter Boss |
| `TEXTE`, `txt()`, `plural()`, `fmtNum()`, `fmtDate()`, `applyLang()`, `langRefresh` | Sprachen: Texte, Platzhalter, Einzahl/Mehrzahl, Zahlen (2,35 / 2.35) und Daten je Sprache. `applyLang()` füllt die Seite neu und ruft alle Auffrisch-Funktionen in `langRefresh`. Namen über `arenaName`, `powerName`, `bossName`, `skinName`, `netModeName`, `whyText`. Bild-Designs: `name_en` in `skins/liste.json` |
| `NATIVE`, `plugin(name)` | Läuft das Spiel als App? Dann Vibration über Haptics, Clip über Filesystem und Share, Android-Zurück-Taste (`backButton`), kein Service-Worker. Im Browser ändert sich nichts |
| `ADS`, `REWARD`, `FULL`, `ad`, `adsInit`, `adLoad`, `watchReward`, `adAfterGame`, `refreshRewardBtn` | Werbung (nur App): Kennungen je Plattform, Belohnungs-Video (Knopf `rewardBtn` im Menü, +1 ⭐, 3 pro Tag), Vollbild nach jedem 3. Spiel gegen den Computer (mind. 180 s Abstand; nicht Übung, Anfänger-Duell `app.beginner`, online, zu zweit). Start: Einwilligung (UMP) → Tracking-Frage (iPhone) → `initialize`. Ton ist während der Werbung aus (`adQuiet`). Knopf `adPrivBtn` im Regeln-Panel öffnet Googles Werbe-Einstellungen |
| `window.SD` | Zugriff für Tests: `i18n` (Texte, fehlende Schlüssel, Sprache), `app`, `state`, `input`, `input2`, `Sim`, `Bot`, `Match`, `SKINS`, `ARENAS`, `BOSSES`, `bossesBeaten`, `clip`, `rivals`, `startSolo`, `startDuo`, `goals` |

**Erster Start und Spielgefühl (Schritt 1 des Store-Plans):**
- Tägliches Geschenk (`giftPanel`, `GIFT_STARS` = 1, 1, 1, 2, 1, 1, 3 ⭐ für Tag 1 bis 7, danach von vorn): `toMenu()`
  zeigt es statt des Menüs, solange es heute noch nicht abgeholt ist (nicht bei `?join=`).
- Übungsrunde (`startTutorial`, `TUT`, `app.tut`, `drawTutorial`, Kasten `tutBox`): beim ersten „Spielen“, solange
  `tutDone()` falsch ist (kein `sd_tut`, Stufe 1, noch kein Duell-Sieg). Schritte: lenken (Drehung über 2,6 rad),
  3 Futter, Joker (wird vor den Kopf gelegt), dann direkt das erste Duell gegen Stufe 0. Überspringbar, im
  Regeln-Panel wiederholbar. Zählt nicht für Aufgaben, Rekorde, Clips.
- Pause (`pauseGame`/`resumeGame`, `app.paused`, Knopf ⏸ unter ✕ und 😀): gegen den Computer und zu zweit, auch
  automatisch beim Verlassen der App.
- Musik (`SONG`, `musicTick`): im Spiel erzeugt, Am–F–C–G, in Sudden Death schneller, leiser im Menü. Schalter für
  Töne und Musik im Regeln- und Pause-Panel (`.fxBtn`, `.musicBtn`). Beim Verlassen der App wird der Ton angehalten.
- Drei neue Sterne-Designs: Feuerwerk 15 ⭐, Ozean 20 ⭐, Diamant 35 ⭐ (zusammen jetzt 112 ⭐ für alle sechs).

**Startbildschirm:** Oben `drawLogo()` (wippende Buchstaben mit Farbverlauf, darunter kriecht ein kleiner Wurm im
gewählten Design), in der Mitte ein Demo-Duell Bot gegen Bot in der gewählten Arena. Das Menü-Panel hat eine
Profilzeile (`refreshProfile`: Stufe, Sterne, Siege, Tages-Serie), den großen Knopf „▶ SPIELEN“ (`soloBtn`, Duell
gegen den Computer), „🎮 Spielarten“ (`modePanel`), „👥 Online“ (`onlinePanel` mit Einladen und Code-Eingabe) und
vier Kacheln: Wurm, Arena, Ziele, Regeln. Die Lenkart steht im Regeln-Panel. Im Online-Bereich: eigener Name und
„📋 Meine Gegner“. „Ziele“ hat zwei Reiter: Aufgaben und Rekorde.

**Aussehen der Würmer** (nur Darstellung, die Simulation weiß nichts davon):
- Der Körper wird aus Gliedern gestempelt: `disc(farbe)` zeichnet ein Glied einmal vor (28 px, Glanzlicht, Rand),
  `segPositions()` verteilt die Glieder gleichmäßig vom Kopf aus entlang der Spur. Das Muster hängt am Kopf
  (Glied-Nummer `k`), damit es mit dem Wurm mitwandert.
- Sichtbare Dicke = Kollisionsgröße × 1,13 (gezeichneter Kopf × 1,32, Bild-Kopf × 1,8 = `IMG_HEAD_SCALE`).
  Der Bild-Kopf wurde auf Wunsch des Users „nur minimal“ von 1,6 auf 1,8 vergrößert. Nicht ohne Rückfrage weiter
  vergrößern, sonst sehen knappe Vorbeifahrten nach Treffern aus.
- Gesicht: Pupillen folgen der Lenkung, Blinzeln, offener Mund bei nahem Futter, X-Augen nach dem Ausscheiden.
- Effekte: Futter-Beule (`app.bulges`), Funken bei Sprint, Flammen bei Turbo, heller Umriss als Geist, beim
  Ausscheiden zerfällt der Körper in Glieder (Partikel mit `img`).
- Designs: `SKINS` (Minze, Bonbon, Tiger frei; Eis ab Stufe 3, Lava ab 5, Regenbogen ab 8; Zebra 5 ⭐, Gold 12 ⭐,
  Galaxie 25 ⭐), gespeichert als `sd_skin`. `skinFree(k)` prüft Stufe und, bei Sterne-Designs, `owned`. `app.skins[i]` gilt pro Schlange. Online schickt der Gast sein Design in `hello` (`sk`), der
  Gastgeber das Paar in vollen Spielständen (`sk`). Beides sind freiwillige Felder, alte Versionen ignorieren sie.
- **Bild-Designs:** `loadImageSkins()` liest beim Start `skins/liste.json`, hängt die Designs hinter die
  eingebauten an `SKINS` an und verkleinert die Bilder einmal auf Stempel (`stamp()`: Kopf 64 px, Glied 28 px,
  Schwanz 40 px). Hat ein Design `skin.img`, stempelt `drawSnake` das Glied-Bild ungedreht, dreht Kopf und
  Schwanzspitze und lässt das gezeichnete Gesicht weg. Lädt ein Pflichtbild nicht, bleibt `skin.img = null` und
  das Design nutzt die eingebaute Darstellung in seiner Hauptfarbe. `sw.js` holt `skins/` zuerst aus dem Netz,
  damit neu hochgeladene Bilder sofort erscheinen. Der User pflegt `liste.json` selbst auf GitHub: Einträge
  werden deshalb streng geprüft (Ordnername, Farbcode) und fehlerhafte übersprungen.
- `"seitlich": true` in `liste.json` (`skin.side`) kennzeichnet Köpfe in Seitenansicht: `drawHead` spiegelt sie
  beim Linksfahren, damit sie nie auf dem Kopf stehen.
- Vorhandene Bild-Designs: `beispiel` („Vorlage“, selbst gezeichnet, mit SVG-Quellen) und `drache`
  („Smaragddrache“): Kopf und Glied vom User mit kie.ai erzeugt, von Claude freigestellt (das Schachbrettmuster
  war eingebrannt), Kopf auf den Kopf zugeschnitten, Loch im Ring gefüllt. Alle drei Bilder (Kopf, Glied,
  Schwanzspitze) stammen vom User.
- Acht weitere Bild-Designs, von Claude als SVG selbst gezeichnet (Quellen liegen als `.svg` im jeweiligen
  Ordner): `raupe`, `donut`, `roboter` (frei), `biene` (Stufe 2), `eiskristall` (4), `neon` (6), `lavawurm` (7),
  `einhorn` (9). Sie sind schlichter als KI-Bilder. `skins/PROMPTS.md` enthält pro Design fertige kie.ai-Prompts,
  mit denen der User sie ersetzen kann. Schickt er Bilder im Chat: freistellen (Schachbrett ist oft eingebrannt),
  zuschneiden, im Spiel ansehen, dann die drei PNG im Ordner ersetzen.
- **Auswahl-Übersicht:** Der Knopf „Wurm: …“ öffnet das Panel `skinPanel`. `buildSkinGrid()` baut pro Design eine
  Kachel mit Vorschau (`drawSkinPreview`), Name und Schloss. Freie Designs werden gewählt und gespeichert,
  gesperrte nur als Vorschau am Demo-Wurm gezeigt (`app.preview`). Sterne-Designs zeigen „⭐ N“: erstes Tippen
  zeigt den Preis, zweites Tippen kauft (Sterne werden abgezogen, `owned[id] = true`). `liste.json` versteht
  dafür das freiwillige Feld `"sterne"`.
- Schwanzspitze (`stampTail`): wird auf den sichtbaren Teil zugeschnitten. Im Spiel ist das breite Ende so dick
  wie der Körper, und die Spitze ersetzt die letzten Glieder, ragt also nicht über das echte Körperende hinaus.
  Mit Bild-Spitze werden die Glieder zum Ende hin nicht mehr kleiner.
- Nur selbst erzeugte Bilder ins Repo, keine Figuren aus bestehenden Spielen, Filmen oder Serien.
- Gemessen im simulierten Handy ohne Grafikkarte: zwei Würmer mit Höchstlänge kosten etwa 6 ms pro Bild, bei
  üblicher Länge etwa ein Drittel. Auf echten Handys noch nicht gemessen.

**Effekte („Wumms“)** (nur Darstellung):
- Vibration über `vib()` → `navigator.vibrate`: Joker (kurz), eigener Crash (kräftig), Duell-Sieg (Muster).
  Schalter im Regeln-Panel (`sd_vib`). iPhones unterstützen Vibration im Browser nicht, dort passiert nichts.
- Crash: `app.slow` lässt Funken und Glieder 0,8 s mit 30 % Tempo laufen, `render` zoomt bis 1,2-fach auf die
  Unfallstelle und wackelt 0,2 s (`app.shakeUntil`). Das Runden-Banner erscheint erst danach.
- Rundensieg: Sternenregen (Partikel mit `star`). Duell-Sieg: `confetti()` (Partikel mit `conf` und Schwerkraft
  `g`) und Fanfare. Countdown-Töne bei 3, 2, 1 und Start.
- Im Demo-Duell des Menüs gibt es keine dieser Effekte und keine Töne. Es läuft in der gewählten Arena.
- Bei mehr als zwei Würmern gibt es Zeitlupe und Wackler nur beim eigenen Crash.
- Schild = schimmernde Blase, Eis = hellblauer, gestrichelter Körper, Magnet = gestrichelter Kreis, Boss = Krone,
  Herzen in der Anzeige. Bombe: 💣 mit rotem Warnkreis, der immer schneller pulsiert.

**Emotes, Bilanz, Clips:**
- Emotes (`EMOTES`): 😀-Knopf oben links öffnet eine Leiste, höchstens eins alle 0,7 s. Online geht es an den Freund
  (`emo`), gegen den Computer antwortet der manchmal, und nach seinem Rundensieg jubelt er gelegentlich. Nicht im
  Modus „Zwei Spieler“.
- Bilanz: Nach jedem Online-Duell `rivals[Kennung]` nachführen und im Ergebnis zeigen („Bilanz gegen Anna“),
  Begrüßung per Toast. Der Name des Freundes steht oben in der Anzeige (`app.oppName`).
- Clips: Während `play` laufen höchstens zwei versetzte Aufnahmen (alle 8 s eine neue, jede höchstens 16,5 s).
  1,4 s nach Rundenende wird die älteste behalten (`clip.blob`), die anderen verworfen. Nach dem Duell zeigt der
  Ergebnis-Bildschirm „🎬 Clip speichern“: `navigator.share` mit Datei, sonst Download. Format: MP4, wenn der Browser
  es kann, sonst WebM. Unten im Bild steht „WORM ATTACK“. Abschaltbar im Regeln-Panel (`sd_clip`).
- Gemessen im simulierten Handy (ohne Grafikkarte): vier Würmer der Länge 2 in der Karussell-Arena kosten etwa 10 ms
  Zeichnen pro Bild, mit laufender Aufnahme trotzdem 60 Bilder pro Sekunde (95 % der Bilder unter 22 ms).

**Aufgaben, Erfolge, Sterne:**
- `TASKS`: acht mögliche Tagesaufgaben. `ensureDaily()` wählt pro Tag drei, berechnet aus dem Datum (am selben
  Tag immer dieselben). Jede gibt 1 ⭐, alle drei zusammen 2 ⭐ extra. `streak` zählt Tage in Folge mit mindestens
  einer geschafften Aufgabe.
- `ACHS`: 15 dauerhafte Erfolge mit 2 bis 5 ⭐. Ihre Werte kommen aus `stats`, `state.level` und `streak`.
  `joker4` heißt aus Kompatibilität noch so, verlangt aber alle 9 Joker. Neu: `boss` (irgendein Boss), `bosse`
  (alle vier), `ueberleben`, `futter`.
- Im Modus „Zwei Spieler“ zählt nichts (`bump` bricht ab).
- Gezählt wird **nur in echten Partien** (`inGame()`), nie im Demo-Duell: `fx` zählt Futter, Joker und „Gegner
  fuhr in meinen Körper“; `trackFrame` zählt pro Bild Länge, Überlebenszeit und Sprint-Nutzung und erkennt
  Rundensiege am Phasenwechsel; `showEnd` zählt Duell-Siege und die Sieges-Serie.
- `bump(key, n, isMax)` erhöht Statistik und heutige Aufgabe, `checkGoals()` vergibt Sterne und meldet per
  `notify`. Gespeichert wird bei Abschlüssen, am Duell-Ende und beim Wechsel ins Menü (`saveGoals`).
- Sterne kann man nur für Designs ausgeben. Insgesamt gibt es 55 ⭐ aus Erfolgen plus bis zu 5 ⭐ pro Tag; die
  drei Sterne-Designs kosten zusammen 42 ⭐.
- Test-Schalter: `?tag=2026-03-10` setzt das Datum für die Tagesaufgaben fest.

**Steuerung – diese Regeln nicht aufweichen** (Rückmeldung vom echten Handy: der Kreis blieb an alter Stelle hängen):
- Der **zuletzt aufgesetzte Finger lenkt immer**. Jedes `pointerdown` auf dem Spielfeld setzt `joy` neu.
- Es gibt **keinen** „zweiter Finger = Sprint“ mehr. Sprint über den ⚡-Knopf, die Leertaste oder
  **Doppeltipp und halten** (auf Wunsch des Users): zwei Tipps innerhalb von 300 ms und 50 px (`DTAP_MS`,
  `DTAP_PX`), beim zweiten bleibt der Finger liegen. Der Sprint hängt am lenkenden Finger (`joy.sprint`) und
  endet mit ihm, kann also nicht hängen bleiben.
- Loslassen wird am Canvas und am Fenster abgefangen (`pointerup`, `pointercancel`, `lostpointercapture`),
  dazu `blur` und `visibilitychange`.
- Kreis: wandert ab 45 px Abstand mit (`JOY_R`), Lenkung reagiert ab 8 px (`JOY_DEAD`).
- `tests/ui.test.js` stellt ein verlorenes Loslassen nach und prüft beide Lenkarten.

## Aufgaben

Der User entscheidet, was als Nächstes kommt. Frag ihn, wenn er nichts vorgibt. Die Übergabe (`UEBERGABE.md`)
enthält die vollständige Ideenliste mit Empfehlung.

### Erledigt
- Besonderer machen (02.12.2026): Arena Schwarze Löcher, Arena Eisfläche, Meteoriten, 9. Joker Schwarzes Loch; Netz v4.
  Nur mit Bots und simuliertem Handy geprüft.
- Automatisch veröffentlichen (06.12.2026): Push auf `main` ⇒ Google Play (Produktion) und Apple (TestFlight und
  Einreichen zur Prüfung). Versionsnummer in `store/version.txt`. Erster echter Lauf (06.12.2026): Version 1.0 stand auf `REJECTED`;
  das Skript hat damals Build 26 verknüpft und beim Einreichen einen Fehler bekommen. Seitdem überspringt es abgelehnte Versionen.
- Werbung (02.12.2026): AdMob nur in der App, Belohnungs-Video und Vollbild-Werbung, Einwilligung, Datenschutz und
  Store-Formulare angepasst. Echte AdMob-Kennungen des Users eingetragen (`ADS`); die Test-App (APK) zeigt Probe-Werbung
  (`ADS_TEST`, gesetzt von `app/kopieren.js` mit `WA_ADS_TEST=1`), nur die Store-Datei (AAB) echte. Echte Werbung lief noch auf keinem Gerät.
- Store-Plan Schritte 3 bis 6 (02.12.2026): App-Symbol, Datenschutzerklärung, Store-Texte und -Bilder EN/DE, Capacitor-App
  für Android und iPhone mit Bauen auf GitHub, Anleitung `store/README.md`, Geld-Plan `store/GELD.md` (aus).
  Die App lief noch auf keinem echten Gerät. Offen beim User: Konten, Kontaktdaten, Secrets, Tester.
- Repo eingerichtet, GitHub Pages läuft, Spiel ist installierbar.
- Steuerung: neuester Finger lenkt, zwei Lenkarten, Sprint per Knopf und per Doppeltipp.
- Aussehen: Glieder-Würmer mit Gesicht, 19 Designs (9 eingebaut, 10 mit Bildern), Auswahl-Übersicht,
  Bild-Designs aus `skins/` samt Anleitung und Prompts.
- Effekte: Vibration, Zeitlupe, Konfetti. Tagesaufgaben, Erfolge, Sterne, Sterne-Designs.
- Store-Plan Schritt 2 (01.12.2026): Englisch als Hauptsprache, Deutsch dazu. Sprache nach Handy, Umschalter unter
  „Regeln“. `tests/ui.test.js` läuft auf einem deutsch eingestellten iPhone und zusätzlich auf Englisch;
  `tests/online.test.js`: Gastgeber Deutsch, Gast Englisch.
- Store-Plan Schritt 1 (22.11.2026): Übungsrunde, erstes Duell gegen Stufe 0, Pause, Musik und Ton-Schalter,
  tägliches Geschenk, drei neue Sterne-Designs. Der ganze Store-Plan (Englisch, Store-Unterlagen, App mit Capacitor
  für Android und iPhone, später Käufe und Werbung) steht in `UEBERGABE.md`.
- Alles Offene ohne Handy-Rückmeldung (19.11.2026): Turnier zu zweit (Idee 13), Online-Pause und „Warte auf
  Gastgeber …“ (Idee 14, Test im Online-Test), Boss zu zweit online.
- Ideen 10 und 11 (19.11.2026): Namen und Liste „Meine Gegner“, Rekorde auf dem Gerät.
- Idee 12 (19.11.2026): vier Bosse (Riese, Blitz, Zwillinge, Bomber) mit Auswahl `bossPanel` und Freischalten.
- Idee 9 und neuer Startbildschirm (19.11.2026): Futterjagd und Überleben auch online.
- Ideen 3 bis 8 (19.11.2026): Joker Magnet, Eis, Schild, Bombe; Arenen Säulen, Karussell, Portale; Spielarten
  Überleben, Futterjagd, Bosswurm; zwei Spieler an einem Handy; Online-Emotes und Bilanz gegen Freunde; Clips.

### Offen: Rückmeldung vom echten Handy einholen
- Bleibt der Steuerkreis noch irgendwo hängen? Welche Lenkart fühlt sich besser an?
- Löst der Doppeltipp-Sprint in der Lenkart „Zum Finger“ versehentlich aus? Wenn ja: `DTAP_MS` kürzen.
- Ist Stufe 1 zu leicht oder zu schwer? Ruckelt es bei langen Würmern?
- Klappt Online zwischen zwei Handys (gleiches WLAN, und WLAN gegen mobile Daten)? Stört die Verzögerung beim Gast?
- Fühlen sich Vibration (nur Android) und Zeitlupe gut an oder stören sie?
- Neue Joker, Arenen, Spielarten: Macht es Spaß? Ist der Boss zu schwer? Klappen zwei Spieler an einem Handy?
- Clip: Lässt er sich auf dem iPhone speichern und teilen? Ruckelt das Spiel während der Aufnahme?

### Schwierigkeit für Menschen einstellen (nach Rückmeldung)
- Ziel: Stufe 1 gewinnt ein Neuling meistens, ab Stufe 5 wird es fordernd.
- Stellschrauben im `Bot`: Vorschau, Reaktion, Fehlerquote, ab welcher Stufe abgeschnitten wird.
- **Fertig, wenn:** Der User ist mit Stufe 1 bis 3 zufrieden, `sim.test.js` ist grün und die Messwerte oben in
  dieser Datei sind aktualisiert.

### Online verbessern (nach Rückmeldung)
- Erledigt: Hinweis „Warte auf Gastgeber …“ und Pause bei App-Wechsel (beide Richtungen), mit Test.
- Lenkung des Gastes direkter machen: eigene Schlange auf dem Gast-Handy sofort drehen und beim nächsten
  Spielstand abgleichen. Vorher mit dem User klären, ob die Verzögerung überhaupt stört.
- TURN-Server nur, wenn es dauerhaft kostenlos geht und der User zustimmt. Keine Zugangsdaten ins Repo.
- Offen bleibt nur, was eine Entscheidung oder Rückmeldung des Users braucht (direktere Lenkung, TURN).

### Ideen, die der User noch nicht gewählt hat
Siehe `UEBERGABE.md`. Neue Joker, Arenen und Modi ändern die Simulation: Dann `sim.test.js` erweitern,
Balance-Zahlen vorher und nachher vergleichen und bei Online-Wirkung das Protokoll prüfen.

### Nur auf ausdrückliche Anweisung
- Rangliste oder Matchmaking mit Fremden (braucht einen Server, also Kosten klären).
- Käufe einschalten (Plan in `store/GELD.md`).

## Arbeitsweise

- Vor jedem Commit:
  ```bash
  node tests/i18n.test.js
  node tests/sim.test.js
  python3 -m http.server 8766 &
  node tests/ui.test.js
  node tests/online.test.js local
  ```
  Nach Änderungen am Netz-Code zusätzlich `node tests/online.test.js peer`.
  Zusätzlich `node tests/app.test.js`, `node tests/store.test.js`, `node tests/einreichen.test.js` und
  `node tests/zertifikate.test.js`.
- **Google-Updates kommen als Entwurf an** (`changesNotSentForReview: true`): Der User schickt sie in der Play Console
  unter „Veröffentlichungsübersicht“ → „Änderungen zur Überprüfung senden“ ab. Ohne diese Einstellung lehnte Google den
  Upload ab, solange die App gesperrt war (09.12.2026).
- **Android-Store-Datei nie verkleinern** (`minifyEnabled false` in `app/android/app/build.gradle`): Mit Verkleinern
  stürzte die App beim Start ab (Google-Meldung 09.12.2026). Die Test-App (APK) ist nie verkleinert, daher fiel es dort
  nicht auf. `tests/store.test.js` prüft das.
- **App bauen lokal** (nur zum Prüfen, sonst baut GitHub): Capacitor braucht Node 24 oder neuer. `cd app && npm ci &&
  node kopieren.js && npx cap sync`. Android: `cd app/android && ./gradlew assembleDebug` (Android-SDK nötig). Nach dem
  Push die Läufe prüfen: `gh api repos/almaz6380/Worm-Attack/commits/<sha>/check-runs`.
- Sichtbare Änderungen am Spiel: Store-Bilder mit `node store/werkzeug/bilder.js` neu machen (Server auf Port 8766),
  neues Symbol mit `node store/werkzeug/symbol.js` und danach `cd app && npm run symbole`.
- **Updates veröffentlichen:** Vor einem Push auf `main`, der das Spiel ändert, `store/version.txt` hochzählen (1.0 → 1.1)
  und `store/texte/en/neu.txt` sowie `store/texte/de/neu.txt` schreiben. Jeder Push auf `main` lädt automatisch zu
  Google Play hoch (direkt zur Prüfung), lädt einen Build zu TestFlight hoch und reicht ihn bei Apple zur Prüfung ein
  (`app/apple-einreichen.js`). Wird `store/version.txt` nicht hochgezählt, meldet der Apple-Schritt „schon im Store“
  bzw. „in Prüfung“ und reicht nichts ein. Pushes nur auf den Arbeitszweig lösen keine Store-Uploads aus.
- Wer an `Sim` oder `Bot` dreht: die Zahlen aus `sim.test.js` vorher und nachher vergleichen und im Commit nennen.
- Bei Änderungen an der Oberfläche die Screenshots in `tests/screenshots/` ansehen (Überlappungen, Lesbarkeit).
- Bei Änderungen an `sw.js` oder den gespeicherten Dateien `VERSION` in `sw.js` hochzählen.
- Kleine, klare Commits auf Deutsch. Nach grünen Tests auf `main` pushen und danach prüfen, dass GitHub Pages
  die neue Version ausliefert: `curl -s https://almaz6380.github.io/Worm-Attack/sw.js | grep VERSION` muss die
  neue Nummer zeigen (dauert 1 bis 2 Minuten).
- `tests/ui.test.js` läuft in Echtzeit gegen einen Zufalls-Gegner. Prüfungen dürfen nicht davon abhängen, dass
  die Runde gerade läuft oder dass Wartezeiten genau eingehalten werden. Bei einem roten Test erst mehrfach
  laufen lassen und die Ursache klären, bevor Code geändert wird.
- Nach jeder größeren Änderung `UEBERGABE.md` nachführen.
- Nach jeder Aufgabe dem User kurz sagen, was sich geändert hat und wie man es ausprobiert. Ehrlich benennen,
  was nur simuliert und was auf echten Handys getestet wurde.
