# Übergabe – Worm Attack

Stand: 2. Dezember 2026. Dieses Dokument fasst alles zusammen, was man braucht, um in einer neuen Sitzung
sauber weiterzuarbeiten. Die technischen Einzelheiten stehen in [`CLAUDE.md`](CLAUDE.md), die Spielregeln für
Menschen in [`README.md`](README.md).

## Das Wichtigste in Kürze

- **Was:** Worm Attack ist ein Schlangen-Duell fürs Handy. Man spielt gegen den Computer (vier Spielarten), online
  gegen Freunde oder zu zweit an einem Handy.
- **Wo:** `https://almaz6380.github.io/Worm-Attack/` (GitHub Pages liefert den Branch `main` aus).
- **Repo:** `almaz6380/Worm-Attack`, öffentlich. Alles liegt auf `main`.
- **Kosten:** keine. Keine API-Keys, kein eigener Server.
- **Stand:** spielbar und online. Alle automatischen Tests sind grün.

## Stand der Veröffentlichung (04.12.2026)

- **Automatisch (seit 06.12.2026):** Jeder Push auf `main` lädt zu Google Play hoch (direkt zur Prüfung) und reicht bei
  Apple ein. Die sichtbare Versionsnummer steht in `store/version.txt` und wird für jedes Update hochgezählt, dazu
  `store/texte/*/neu.txt`. Das echte Einreichen bei Apple läuft zum ersten Mal beim nächsten Update.

- **Google Play:** Version 1.0.9 direkt in der Produktion zur Prüfung eingereicht (02.12.2026), mit echter Werbung.
- **Apple:** Version 1.0 über GitHub zu App Store Connect hochgeladen und zur Prüfung eingereicht (04.12.2026).
  China (Festland) ist ausgenommen, weil Spiele dort eine staatliche Lizenz brauchen.
- **AdMob:** Apps für Android und iOS angelegt, je ein Belohnungs- und ein Vollbild-Werbeplatz, DSGVO-Einwilligung
  veröffentlicht. Nach der Freigabe in beiden Stores in AdMob „Shop hinzufügen“, damit die Werbung voll läuft.
- **Offen beim User:** `store/kontakt.json` (Name, E-Mail, Anschrift) für Datenschutz und Impressum; Google-Beschreibung
  auf die neue Fassung (9 Power-ups, 6 Arenen) aktualisieren.
- Zertifikate (06.12.2026): Jeder iPhone-Bau legte ein neues Entwickler-Zertifikat an, bis Apples Grenze voll war. Der
  User hat die alten gelöscht; seitdem räumt der Bau sein eigenes Zertifikat am Ende selbst weg.
- Der iPhone-Bau braucht einen Apple-Schlüssel mit Rolle **Admin**. Auf GitHub sind Mac-Rechner manchmal knapp:
  bei „not acquired by Runner“ einfach neu starten.

## Das musst du jetzt tun (Veröffentlichung)

Alles, was Claude machen kann, ist fertig. Die genaue Anleitung mit jedem Klick steht in
[`store/README.md`](store/README.md).

1. **Schlüssel sichern:** Die drei Dateien des Android-Schlüssels (im Chat vom 02.12.2026 geschickt) an zwei sicheren
   Orten speichern. Nie ins Repo legen.
2. **Kontaktdaten** in `store/kontakt.json` eintragen (Name, öffentliche E-Mail, Anschrift, Land). Wegen der Werbung
   ist die Anschrift Pflicht (Impressum).
   **AdMob:** zwei Apps und vier Anzeigenblöcke anlegen und Claude die sechs Kennungen schicken (Anleitung Teil G).
3. **Schlüssel bei GitHub hinterlegen:** `WA_KEYSTORE_BASE64` und `WA_KEYSTORE_PASSWORD` (Anleitung Teil C).
4. **Test-App ausprobieren:** APK aus GitHub Actions aufs Android-Handy laden (Anleitung Teil B).
5. **Google:** Konto (25 $), App anlegen, Texte und Bilder einfügen, Formulare, **12 Tester für 14 Tage** finden.
6. **Apple:** Konto (99 $ pro Jahr), Zugangsschlüssel bei GitHub hinterlegen, TestFlight, Prüfung.
7. Englische Store-Texte am besten von jemandem gegenlesen lassen, der gut Englisch spricht.

## So startest du eine neue Sitzung

1. Eine neue Claude-Code-Sitzung mit dem Repo `almaz6380/Worm-Attack` öffnen.
2. Claude liest `CLAUDE.md` automatisch. Schreib als ersten Satz zum Beispiel:
   > „Lies UEBERGABE.md und lass die Tests laufen. Danach möchte ich …“
3. Sag, was du willst. Ideen stehen unten unter „Was als Nächstes möglich ist“.

Bilder für neue Wurm-Designs kannst du einfach in den Chat schicken.

## So benutzt du das Spiel auf dem Handy

- **iPhone:** Adresse in Safari öffnen → Teilen-Symbol → „Zum Home-Bildschirm“.
- **Android:** Adresse in Chrome öffnen → drei Punkte → „App installieren“.
- Updates kommen beim nächsten Start mit Internet. Wenn noch die alte Version erscheint: App ganz schließen und
  neu öffnen.

## Was das Spiel kann

| Bereich | Stand |
| --- | --- |
| Duell | Zwei Würmer in runder Arena, wer zuerst 3 Runden gewinnt. Futter, Sprint, acht Joker (Turbo, Geist, Schere, Mauer, Magnet, Eis, Schild, Bombe), Sudden Death ab Sekunde 40 |
| Arenen | Klassisch, Säulen, Karussell (kreisende Blöcke), Portale. Umschalten im Menü |
| Gegen Computer | 10 Stufen, jeder Duell-Sieg schaltet die nächste frei |
| Spielarten | Überleben (du gegen drei Computer), Futterjagd (45 s, niemand fliegt raus), vier Bosse zum Freischalten (Riese, Blitz, Zwillinge, Bomber; du hast zwei Leben), Zwei Spieler an einem Handy |
| Online | Freund per 4-stelligem Code oder Link einladen, direkte Verbindung zwischen den Handys. Spielart Duell, Futterjagd oder Überleben (mit zwei Computer-Würmern). Emotes, Bilanz gegen jeden Freund mit Sieges-Serie |
| Startbildschirm | Wippender Schriftzug mit kriechendem Wurm, Profilzeile (Stufe, Sterne, Siege), großer Spielen-Knopf, Kacheln für Wurm, Arena, Ziele, Regeln |
| Clips | Die letzten 8 bis 16 Sekunden jeder Runde werden mit Ton aufgenommen. Nach dem Duell speichern oder teilen (z. B. für TikTok) |
| Steuerung | Zwei Lenkarten im Menü: „Kreis“ (ziehen) und „Zum Finger“. Sprint per ⚡-Knopf oder Doppeltipp und Halten |
| Würmer | Glieder mit Glanzlicht, Gesicht, Effekte. 19 Designs, Auswahl über eine Übersicht mit Vorschau |
| Eigene Designs | Bilder im Ordner `skins/`, Anleitung und fertige Prompts für kie.ai liegen dabei |
| Aufgaben | Drei Tagesaufgaben pro Tag, 15 Erfolge, Sterne als Belohnung, drei Designs nur für Sterne |
| Effekte | Zeitlupe und Zoom beim Crash, Konfetti beim Sieg, Vibration (nur Android) |
| Web-App | Installierbar, gegen den Computer auch ohne Internet spielbar |

## Was in welcher Reihenfolge entstanden ist

1. **Grundspiel** mit Computer-Gegner und Online-Modus, umgezogen aus dem Repo `brainstorm`.
2. **Steuerung umgebaut** nach deiner Rückmeldung vom Handy: Der Kreis sitzt immer am zuletzt aufgesetzten
   Finger. Dazu die zweite Lenkart „Zum Finger“.
3. **Schönere Würmer:** Glieder statt Linie, Gesicht, sechs eingebaute Designs.
4. **Bild-Designs:** Das Spiel lädt Würmer aus Bildern. Anleitung für kie.ai.
5. **Smaragddrache** aus deinen drei KI-Bildern. Sie hatten ein eingebranntes Schachbrett, das Claude
   freigestellt hat. Köpfe in Seitenansicht werden beim Linksfahren gespiegelt.
6. **Bild-Köpfe minimal größer** (auf deinen Wunsch).
7. **Acht weitere Designs** (von Claude gezeichnet), Auswahl-Übersicht, Prompts für alle Designs.
8. **Sprint per Doppeltipp.**
9. **Effekte, Tagesaufgaben, Erfolge, Sterne-Designs.**
19. **Besonderer gemacht:** Arena „Schwarze Löcher“ (zwei Löcher ziehen dich an, wer zu nah kommt, wird eingesaugt
    und woanders ausgespuckt), Arena „Eisfläche“ (der Wurm rutscht), Meteoriten in allen Spielarten (roter Warnkreis,
    Einschlag kostet ein Drittel Länge), neunter Joker „Schwarzes Loch“. Online-Version auf v4 hochgezählt: Freunde
    brauchen beide die neue Version.
18. **Werbung (nur in der App):** freiwilliges Video im Menü (+1 ⭐, 3-mal am Tag) und Vollbild-Werbung nach jedem 3.
    Spiel gegen den Computer. Beim ersten Start fragt die App nach Einwilligung, auf dem iPhone auch nach Tracking.
    Die Webseite bleibt werbefrei. Zurzeit mit Googles Test-Werbung; echte Kennungen aus AdMob fehlen noch.
17. **Store-Plan, Schritte 3 bis 6:** Neues App-Symbol, Datenschutzerklärung (Englisch, Deutsch, im Spiel unter
    „Regeln“ verlinkt), Store-Texte und Store-Bilder in beiden Sprachen, echte App für Android und iPhone (Ordner
    `app/`), die GitHub automatisch baut. In der App: Vibration auch am iPhone, Clips über das Teilen-Menü,
    Android-Zurück-Taste. Anleitung zum Veröffentlichen (`store/README.md`), Plan für Werbung und Käufe
    (`store/GELD.md`, noch ausgeschaltet).
16. **Store-Plan, Schritt 2 (Sprachen):** Das Spiel spricht Englisch und Deutsch. Es richtet sich nach der Sprache des
    Handys, umschaltbar unter „Regeln“ (🌐). Alle Texte stehen in einer Übersetzungsliste, weitere Sprachen kommen dort
    als neue Spalte dazu.
15. **Store-Plan, Schritt 1 (Spielspaß):** Übungsrunde beim ersten Start, erstes Duell gegen einen Anfänger-Computer,
    Pause-Knopf, Musik mit Schaltern für Töne und Musik, tägliches Geschenk, drei neue Sterne-Designs.
14. **Alles fertig gemacht:** Turnier zu zweit an einem Handy (drei Arenen), Online-Pause mit Hinweis („… ist kurz
    weg“, „Warte auf Gastgeber …“), Boss zu zweit online (ihr beide gegen einen Boss).
13. **Namen und Rekorde:** Eigener Name unter „Online“, der Freund sieht ihn. Liste „Meine Gegner“ mit Bilanz
    gegen jeden Freund. Rekorde auf dem Handy (längster Wurm, schnellste Siege usw.) unter „Ziele“ → „Rekorde“.
12. **Vier Bosse:** Riese, Blitz (dünn und schnell), Zwillinge (zwei auf einmal), Bomber (legt Bomben). Einer nach
    dem anderen freischalten, neuer Erfolg „Alle vier Bosse besiegt“.
11. **Spielarten online und neuer Startbildschirm:** Futterjagd und Überleben (ihr zwei plus zwei Computer-Würmer)
    online. Neuer Schriftzug, großer Spielen-Knopf, aufgeräumtes Menü. Online-Version auf v3.
10. **Ideen 3 bis 8 auf einmal:** vier neue Joker, drei neue Arenen, drei neue Spielarten, zwei Spieler an einem
    Handy, Emotes und Bilanz für Online, Clips. Online-Version auf v2 hochgezählt.

## Deine Rückmeldungen bisher

| Was du gesagt hast | Was daraus wurde |
| --- | --- |
| Der Steuerkreis bleibt an der alten Stelle | Steuerung umgebaut. **Deine Bestätigung vom Handy fehlt noch.** |
| „Ich will schönere Würmer“ | Neue Darstellung und Designs |
| Köpfe größer, „aber nur minimal“ | Bild-Köpfe 12 % größer |
| „Nicht schlecht“, Sprint auch per Doppelklick | Doppeltipp und Halten eingebaut |
| Ideen 1 und 2 umsetzen | Effekte, Aufgaben und Erfolge eingebaut |
| „mach 3 bis 8“ | Joker, Arenen, Spielarten, zwei Spieler, Emotes und Bilanz, Clips eingebaut |
| „mach 9 … und mach einen besseren Startbildschirm“ | Spielarten online, neuer Startbildschirm |
| „mach 12“ | Vier Bosse mit Freischalten |
| „mach 10 und 11“ | Namen, Liste „Meine Gegner“, Rekorde |
| „mach einfach alles ganz fertig!!!!“ | Turnier zu zweit, Online-Pause, Boss zu zweit online |
| App beliebter machen und in die Stores bringen: Google Play und Apple, Englisch als Hauptsprache plus Deutsch (später alle Sprachen), später Käufe und Werbung | Plan in 6 Schritten (siehe unten), Schritt 1 umgesetzt |

## Was noch niemand auf einem echten Handy geprüft hat

Alles Folgende lief bisher nur im simulierten Handy-Browser auf einem Rechner. Bitte ausprobieren und
zurückmelden:

- **Löcher, Eis, Meteoriten:** Ist der Sog zu stark oder zu schwach? Rutscht man auf Eis zu viel? Nerven die
  Meteoriten? Alles lässt sich mit einer Zahl nachjustieren (`HOLE_TURN`, `ICE_GRIP`, `METEOR_GAP`).
- **Steuerung:** Bleibt der Kreis noch irgendwo hängen? Welche Lenkart ist besser?
- **Doppeltipp-Sprint:** Löst er in der Lenkart „Zum Finger“ versehentlich aus?
- **Schwierigkeit:** Ist Stufe 1 zu leicht oder zu schwer? Ab welcher Stufe wird es zäh?
- **Flüssigkeit:** Ruckelt es bei langen Würmern?
- **Online:** Klappt die Verbindung zwischen zwei Handys, im selben WLAN und mit WLAN gegen mobile Daten?
  Stört die Verzögerung beim eingeladenen Spieler?
- **Effekte:** Fühlen sich Zeitlupe und Vibration gut an? Vibration gibt es nur auf Android.
- **Aufgaben:** Sind sie zu leicht, zu schwer, motivierend?
- **Neue Joker:** Sind Bombe und Schild verständlich? Sieht man den roten Warnkreis rechtzeitig?
- **Arenen:** Machen Säulen, Karussell und Portale Spaß? Verwirren die Portale?
- **Spielarten:** Ist der Boss zu schwer oder zu leicht? Ist Überleben gegen drei zu chaotisch?
- **Zwei Spieler:** Kommt ihr euch mit den Fingern in die Quere? Stört, dass die Schrift für den oberen Spieler auf
  dem Kopf steht?
- **Englisch:** Klingen die englischen Texte und Namen gut? (Joker heißen dort „power-ups“, die Bosse Giant, Bolt,
  Twins, Bomber.)
- **Erster Start:** Ist die Übungsrunde verständlich? Ist das erste Duell gegen den Anfänger zu leicht oder zu schwer?
- **Musik:** Gefällt sie dir, oder nervt sie nach einer Weile? (Abschaltbar unter „Regeln“ und in der Pause.)
- **Startbildschirm:** Gefällt er dir? Findest du alles (Lenkart steht jetzt unter „Regeln“)?
- **Online-Überleben:** Klappt es zu zweit gegen die Computer-Würmer?
- **Namen und Rekorde:** Taucht dein Name beim Freund auf? Motivieren dich die Rekorde?
- **Turnier zu zweit:** Macht es Spaß, drei Arenen nacheinander zu spielen?
- **Boss zu zweit online:** Ist es zu leicht oder zu schwer? Stört die Pause beim App-Wechsel?
- **Bosse:** Ist die Reihenfolge Riese → Blitz → Zwillinge → Bomber richtig schwer? Ist Blitz zu fies?
- **Clips:** Lässt sich der Clip auf dem iPhone speichern und teilen? Ruckelt das Spiel während der Aufnahme? Wenn
  ja, unter „Regeln“ die Clips ausschalten und mir Bescheid geben.

## Bekannte Grenzen

- **Online klappt nicht in jedem Netz.** Die Handys verbinden sich direkt. In Firmen-WLANs oder manchen
  Mobilfunknetzen kommt keine Verbindung zustande. Der Vermittlungsdienst ist kostenlos und ohne Garantie.
- **Gastgeber muss die Seite offen lassen.** Wechselt er die App, steht das Spiel für beide. Der Freund sieht dann
  „… ist kurz weg“. Verlässt der Gast die App, hält das Spiel an, bis er zurück ist.
- **Beide brauchen die neueste Version.** Alte und neue Version finden sich nicht. Wer noch die alte hat: App ganz
  schließen und mit Internet neu öffnen.
- **Online gibt es Duell, Futterjagd, Überleben und Boss zu zweit.** Die Boss-Reihe zum Freischalten gibt es nur allein. Gewinnt beim
  Überleben ein Computer-Wurm, zählt das nicht für die Bilanz zwischen euch.
- **Clips brauchen etwas Rechenkraft.** Im simulierten Handy lief es flüssig, auf alten Handys könnte es ruckeln.
  Der Clip bleibt auf dem Handy, nichts wird hochgeladen.
- **Mehr Glück im Spiel.** Mit acht Jokern gewinnt der stärkere Computer etwas seltener als vorher (Stufe 10 gegen
  Stufe 5: 56 % statt 64 % der Runden).
- **iPhones vibrieren nicht.** Safari unterstützt Vibration im Browser nicht.
- **Details in Würmern sind klein.** Ein Glied ist auf dem Handy etwa 16 Pixel groß. Klare Formen und kräftige
  Farben wirken, feine Muster verschwinden.
- **Fortschritt liegt nur auf dem Gerät.** Stufe, Sterne und Designs sind im Browser gespeichert. Wer die
  Browserdaten löscht oder das Handy wechselt, fängt neu an.

## Was als Nächstes möglich ist: der Weg in die App-Stores

Deine Entscheidungen: **Google Play und Apple**, **Englisch als Hauptsprache plus Deutsch** (später alle Sprachen),
**später Käufe und Werbung**.

| Schritt | Inhalt | Stand |
| --- | --- | --- |
| 1 | Spielspaß: Übungsrunde, Anfänger-Duell, Pause, Musik, tägliches Geschenk, neue Designs | ✅ erledigt, bitte auf dem Handy testen |
| 2 | Englisch als Hauptsprache, Deutsch dazu: alle Texte in eine Übersetzungsliste, Sprache automatisch nach Handy, Umschalter | ✅ erledigt. Englische Texte vor der Veröffentlichung von einem Muttersprachler gegenlesen lassen |
| 3 | Store-Unterlagen: Name prüfen, App-Symbol 1024 px, Store-Bilder und -Texte (EN/DE), Datenschutzerklärung, Antworten für Formulare | ✅ erledigt (`store/`). **Du:** `store/kontakt.json` ausfüllen |
| 4 | Echte App mit Capacitor (Android und iPhone aus demselben Spiel), Vibration auch am iPhone, Bauen auf GitHub ohne eigenen Mac | ✅ gebaut, nur automatisch geprüft, **noch nie auf einem echten Gerät gelaufen** |
| 5 | Veröffentlichen: Google (25 $ einmalig, 12 Tester 14 Tage geschlossener Test), Apple (99 $ pro Jahr, TestFlight, Prüfung) | vorbereitet. **Du:** siehe „Das musst du jetzt tun“ |
| 6 | Werbung und später Käufe | Werbung eingebaut (nur App) mit deinen echten AdMob-Kennungen. Die Test-App zeigt Probe-Werbung, nur die Store-Fassung echte. **Du:** in AdMob die DSGVO-Einwilligung veröffentlichen und nach der Veröffentlichung „Shop hinzufügen“. Käufe noch offen |

Weiterhin offen, weil es deine Rückmeldung braucht: Schwierigkeit für Menschen, direktere Lenkung des Gastes online,
TURN-Server für schwierige Netze (eigener Vermittlungsdienst kostet ein paar Euro im Monat).

**Empfehlung von Claude:** Zuerst die Android-Test-App auf dem Handy ausprobieren, dann das Google-Konto anlegen
und früh mit dem 14-Tage-Test anfangen, weil der am längsten dauert.

## Wo was liegt

| Datei oder Ordner | Inhalt |
| --- | --- |
| `index.html` | Das ganze Spiel |
| `skins/` | Wurm-Bilder, `liste.json`, `ANLEITUNG.md`, `PROMPTS.md` |
| `tests/` | Automatische Tests: Übersetzungen, Simulation, Oberfläche, Online, App, Store-Unterlagen |
| `datenschutz.html` | Datenschutzerklärung (Englisch, Deutsch) |
| `store/` | Store-Texte, Store-Bilder, Anleitung zum Veröffentlichen (mit AdMob-Teil), Werbung und Plan für Käufe, `kontakt.json` |
| `app/` | Die App für Android und iPhone (Capacitor). Gebaut wird auf GitHub (`.github/workflows/app.yml`) |
| `CLAUDE.md` | Arbeitsanweisung für Claude: Regeln, Aufbau, Zahlen |
| `README.md` | Spielregeln und Bedienung |
| `UEBERGABE.md` | Dieses Dokument |

Im Repo `almaz6380/brainstorm` liegen außerdem ältere Entwürfe: Ball Battle (`index.html`, Starter-Paket in
`color-clash/`), FaceReact (`face-react/`) und eine alte Kopie von Worm Attack (`snake-duel/`), die nicht mehr
gepflegt wird.

## Wie Claude hier arbeitet

- Antworten auf Deutsch und ohne Fachbegriffe.
- Vor jedem Commit laufen alle Tests. Nach grünen Tests wird direkt auf `main` gepusht, damit du es sofort auf
  dem Handy siehst.
- Nach dem Push prüft Claude, dass die neue Version online ausgeliefert wird.
- Claude sagt ehrlich, was nur simuliert und was auf echten Handys geprüft wurde.
- Nach größeren Änderungen führt Claude dieses Dokument nach.
