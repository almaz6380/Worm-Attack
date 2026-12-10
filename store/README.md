# Worm Attack in den Stores veröffentlichen

Diese Anleitung führt dich Schritt für Schritt durch alles, was nur du selbst machen kannst: Konten anlegen,
bezahlen, Formulare abschicken, Tester einladen. Alles andere ist vorbereitet.

**Wichtig vorab:** Die App wurde gebaut und automatisch geprüft, lief aber noch **nie auf einem echten Handy**.
Probiere die Test-App zuerst selbst aus (Schritt B), bevor du sie einreichst.

## Was wo liegt

| Was | Wo |
| --- | --- |
| Store-Texte (Englisch, Deutsch) | `store/texte/en/`, `store/texte/de/` |
| Bildschirmfotos und Werbebild | `store/bilder/en/`, `store/bilder/de/` |
| App-Symbol 1024 × 1024 (Apple) und 512 × 512 (Google) | `icons/icon-1024.png`, `icons/icon-512.png` |
| Datenschutzerklärung | https://almaz6380.github.io/Worm-Attack/datenschutz.html |
| Deine Kontaktdaten (eine einzige Stelle) | `store/kontakt.json` |
| Werbung (an, nur in der App) und Plan für Käufe | `store/GELD.md` |

Welche Textdatei in welches Store-Feld gehört:

| Datei | Google Play | Apple App Store |
| --- | --- | --- |
| `titel.txt` | App-Name | Name |
| `untertitel.txt` | – | Untertitel |
| `kurz.txt` | Kurzbeschreibung | – |
| `beschreibung.txt` | Vollständige Beschreibung | Beschreibung |
| `werbetext.txt` | – | Werbetext |
| `stichwoerter.txt` | – | Schlüsselwörter |
| `neu.txt` | Versionshinweise | Neuerungen in dieser Version |

**Name:** In beiden Stores gibt es keine App, die genau „Worm Attack“ heißt (geprüft am 02.12.2026). Weil es aber
viele ähnliche Wurm-Spiele gibt, heißt die App im Store **„Worm Attack: Snake Duel“** (deutsch „Worm Attack:
Schlangen-Duell“). Auf dem Handy-Bildschirm steht nur „Worm Attack“.

**App-Kennung** (für beide Stores gleich): `io.github.almaz6380.wormattack`

---

## A. Zuerst: Kontaktdaten eintragen

1. Auf GitHub die Datei `store/kontakt.json` öffnen, Stift-Symbol antippen.
2. `name` (dein Name), `email` (eine E-Mail, die öffentlich sein darf) und `land` eintragen. Beispiel:
   `"email": "wormattack@beispiel.de"`. Tipp: Lege dir dafür eine eigene E-Mail-Adresse an.
3. „Commit changes“ antippen. Die Datenschutzerklärung zeigt die Daten danach automatisch an.

Beide Stores verlangen eine Kontakt-E-Mail, die öffentlich sichtbar ist.

## B. Die Test-App aufs Android-Handy holen

GitHub baut die App bei jeder Änderung automatisch.

1. Im Repo oben auf **Actions** tippen, dann links **App bauen**, dann den obersten grünen Lauf.
2. Ganz unten bei **Artifacts** die Datei **worm-attack-android-test-apk** herunterladen (dazu musst du bei GitHub
   angemeldet sein). Das ist eine ZIP-Datei, darin liegt `app-debug.apk`.
3. Die APK auf dem Android-Handy öffnen. Android fragt, ob du Apps aus dieser Quelle erlauben willst: einmal erlauben.
4. Ausprobieren: Spielen, Pause, Zurück-Taste, Clip speichern und teilen, Online mit einem Freund.

## C. Den Android-Schlüssel bei GitHub hinterlegen

Google verlangt, dass jede App-Datei mit deinem eigenen Schlüssel unterschrieben ist. Den Schlüssel habe ich
erzeugt und dir im Chat geschickt (drei Dateien):

- `upload-keystore.jks`: der Schlüssel selbst
- `passwort.txt`: das Passwort dazu
- `keystore-base64.txt`: derselbe Schlüssel als Text, zum Einfügen bei GitHub

**Sichere alle drei Dateien an zwei Orten** (zum Beispiel USB-Stick und Passwort-Manager). Sie gehören **nie** ins
Repo. Geht der Schlüssel verloren, kann Google ihn zurücksetzen, das dauert aber Tage.

So hinterlegst du ihn:

1. Im Repo auf **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.
2. Name `WA_KEYSTORE_BASE64`, als Wert den ganzen Inhalt von `keystore-base64.txt` einfügen. Speichern.
3. Noch einmal **New repository secret**: Name `WA_KEYSTORE_PASSWORD`, Wert = Inhalt von `passwort.txt`. Speichern.
4. Bei **Actions** → **App bauen** → **Run workflow** einmal von Hand starten.

Ab jetzt gibt es bei jedem Lauf zusätzlich die Datei **worm-attack-android-store-aab**. Das ist die Datei für Google
Play. Jeder Lauf hat automatisch eine höhere Versionsnummer.

## D. Google Play

1. **Konto anlegen:** https://play.google.com/console → „Persönliches Konto“. Einmalig 25 $. Google prüft deinen
   Ausweis und deine Telefonnummer. Das kann ein paar Tage dauern.
2. **App erstellen:** Name aus `store/texte/en/titel.txt`, Standardsprache **Englisch (USA)**, „Spiel“, „Kostenlos“.
   Die Erklärungen bestätigen.
3. **Store-Eintrag** (Wachstum → Store-Präsenz → Haupteintrag):
   - Texte aus `store/texte/en/` einfügen. Dann „Übersetzungen verwalten“ → Deutsch hinzufügen, Texte aus `store/texte/de/`.
   - App-Symbol: `icons/icon-512.png`. Werbebild (Feature Graphic): `store/bilder/en/werbebild-1024x500.jpg`.
   - Smartphone-Screenshots: die sechs Bilder aus `store/bilder/en/android/` (bei Deutsch aus `de/android/`).
   - Tablet-Screenshots (7 und 10 Zoll): die Bilder aus `ipad-13/`.
   - Kategorie: **Spiele → Action** (oder Arcade). Kontakt-E-Mail aus `store/kontakt.json`.
4. **App-Inhalte** (Richtlinie → App-Inhalte). Die Antworten:

   | Frage | Antwort |
   | --- | --- |
   | Datenschutzerklärung | `https://almaz6380.github.io/Worm-Attack/datenschutz.html` |
   | App-Zugriff | Alle Funktionen ohne Anmeldung nutzbar |
   | Werbung | **Ja**, die App enthält Werbung (Google AdMob: freiwilliges Belohnungs-Video und Vollbild-Werbung nach jedem 3. Spiel) |
   | Händlerstatus | **Ich bin Händler** (mit Werbung verdienst du Geld). Name, Anschrift, Telefon, E-Mail gibst du dort selbst ein; sie werden in der EU öffentlich angezeigt |
   | Einstufung (IARC-Fragebogen) | Kategorie „Spiel“. Gewalt: nur Cartoon-Würmer, keine Menschen, kein Blut. Kein Sex, keine Drogen, kein Glücksspiel, keine Käufe. Nutzer können sich austauschen: **Ja**, aber nur kurze Emojis und den eigenen Spielernamen mit Freunden, die man selbst per Code einlädt. Standort teilen: Nein. Erwartet: USK 0 / PEGI 3 bis 7 |
   | Zielgruppe | **13 bis 15, 16 bis 17, 18 und älter**. Nicht unter 13 ankreuzen: Werbung an Kinder ist bei Google streng geregelt. „Könnte die App Kinder ansprechen?“ ehrlich beantworten |
   | Datensicherheit | siehe Tabelle unten (wegen der Werbung: **Ja**, Daten werden erhoben und geteilt) |
   | Werbe-ID | „Verwendet deine App eine Werbe-ID?“ → **Ja**, Zweck: **Werbung oder Marketing** |
   | Behörden-, Finanz-, Gesundheits-App | Nein |
   | Nachrichten-App | Nein |

   **Datensicherheit** (alles kommt vom Werbe-Baustein Google AdMob; das Spiel selbst speichert nichts außerhalb des Handys):

   | Frage | Antwort |
   | --- | --- |
   | Erhebt oder teilt die App Nutzerdaten? | **Ja** |
   | Werden alle Daten bei der Übertragung verschlüsselt? | **Ja** |
   | Können Nutzer das Löschen ihrer Daten anfordern? | Es gibt kein Konto. „Nein“ wählen bzw. „Daten werden nicht dauerhaft mit dem Nutzer verknüpft“ – Werbe-ID zurücksetzen löscht die Verknüpfung |
   | **Standort → Ungefährer Standort** | erhoben und geteilt · nicht flüchtig · Zweck: Werbung oder Marketing, Betrugsprävention · Pflicht (Nutzer kann nicht ablehnen) |
   | **App-Informationen und -Leistung → Absturzprotokolle, Diagnosedaten** | erhoben und geteilt · Zweck: Analysen, Betrugsprävention · Pflicht |
   | **Geräte- oder andere IDs** | erhoben und geteilt · Zweck: Werbung oder Marketing, Analysen, Betrugsprävention · Pflicht |
   | **App-Aktivitäten → App-Interaktionen** | erhoben und geteilt · Zweck: Werbung oder Marketing, Analysen · Pflicht |
   | Alle anderen Datentypen | nicht erhoben |

   Hinweis: Google zählt die Weitergabe an AdMob als „geteilt“. Mehr dazu in Googles eigener Hilfe „Datensicherheit
   für das Google Mobile Ads SDK“.

5. **Geschlossener Test (Pflicht für neue persönliche Konten):**
   - Testen → Geschlossener Test → Track anlegen → neuen Release erstellen.
   - „Play App-Signatur“ annehmen (Google verwahrt den eigentlichen App-Schlüssel, du lädst mit deinem Upload-Schlüssel hoch).
   - Die Datei `app-release.aab` aus dem ZIP **worm-attack-android-store-aab** hochladen. Versionshinweise aus `neu.txt`.
   - Tester: eine E-Mail-Liste mit **mindestens 12 Personen** anlegen (Freunde, Familie, mit Google-Konto).
     Den Test-Link an sie schicken. Alle 12 müssen den Test **14 Tage am Stück** angemeldet lassen.
6. **Produktion beantragen:** Nach 14 Tagen unter Dashboard „Zugriff auf Produktion beantragen“. Google stellt ein
   paar Fragen zum Test (was getestet wurde, was geändert wurde). Danach einen Produktions-Release mit der neuesten
   AAB erstellen und zur Prüfung senden. Die Prüfung dauert meist 1 bis 7 Tage.

## E. Apple App Store

1. **Konto anlegen:** https://developer.apple.com/programs/ → „Enroll“. Als Einzelperson, 99 $ pro Jahr. Du brauchst
   eine Apple-ID mit Zwei-Faktor-Anmeldung. Freischaltung dauert 1 bis 2 Tage.
2. **App-Kennung anlegen:** https://developer.apple.com/account → Certificates, IDs & Profiles → Identifiers → „+“ →
   App IDs → App. Beschreibung „Worm Attack“, Bundle ID **Explicit** `io.github.almaz6380.wormattack`. Keine
   Zusatzfunktionen ankreuzen.
3. **App anlegen:** https://appstoreconnect.apple.com → Apps → „+“ → Neue App. Plattform iOS, Name aus
   `store/texte/en/titel.txt`, Hauptsprache Englisch (USA), die eben angelegte Bundle ID, SKU `wormattack`.
4. **Zugangsschlüssel für GitHub** (damit GitHub die App selbst hochlädt):
   - App Store Connect → Benutzer und Zugriff → Integrationen → App Store Connect API → Schlüssel erzeugen,
     Rolle **Admin** (App Manager reicht nicht: GitHub muss das Unterschreibe-Zertifikat selbst anlegen dürfen).
   - Die Datei `AuthKey_XXXX.p8` herunterladen (geht nur einmal!) und sicher aufbewahren.
   - Notieren: **Schlüssel-ID** und oben die **Issuer ID**.
   - Deine **Team ID** steht unter https://developer.apple.com/account → Membership details.
5. **Bei GitHub hinterlegen** (Settings → Secrets and variables → Actions → New repository secret), vier Einträge:

   | Name | Wert |
   | --- | --- |
   | `APPLE_TEAM_ID` | Team ID (10 Zeichen) |
   | `APPLE_API_KEY_ID` | Schlüssel-ID |
   | `APPLE_API_ISSUER_ID` | Issuer ID |
   | `APPLE_API_KEY_P8` | der ganze Text der `.p8`-Datei (mit einem Texteditor öffnen, alles kopieren) |

6. **Hochladen:** Actions → App bauen → Run workflow. Der iPhone-Teil unterschreibt die App und schickt sie zu
   TestFlight. Nach 10 bis 30 Minuten erscheint sie in App Store Connect unter TestFlight. Dort kannst du sie mit der
   App „TestFlight“ auf deinem iPhone installieren.
7. **Store-Eintrag:**
   - Texte aus `store/texte/en/` (und für Deutsch aus `de/`, oben rechts Sprache hinzufügen).
   - Bildschirmfotos: iPhone 6,9 / 6,7 Zoll aus `iphone-6.7/`, iPad 13 Zoll aus `ipad-13/`. Kleinere Größen rechnet
     Apple selbst um.
   - Datenschutzrichtlinie-URL: `https://almaz6380.github.io/Worm-Attack/datenschutz.html`.
   - Support-URL: `https://github.com/almaz6380/Worm-Attack` (oder eine eigene Seite).
   - Kategorie: Spiele → Action, zweite Kategorie Arcade. Preis: kostenlos.
8. **App-Datenschutz:** „Erheben Sie Daten von dieser App?“ → **Ja** (wegen der Werbung von Google AdMob). Ankreuzen:

   | Datentyp | Verwendung | Mit Person verknüpft? | Tracking? |
   | --- | --- | --- | --- |
   | **Kennungen → Geräte-ID** | Werbung von Dritten | Nein | **Ja** |
   | **Nutzungsdaten → Produktinteraktion, Werbedaten** | Werbung von Dritten, Analysen | Nein | **Ja** |
   | **Standort → Ungefährer Standort** | Werbung von Dritten | Nein | **Ja** |
   | **Diagnose → Absturzdaten, Leistungsdaten** | App-Funktionalität | Nein | Nein |

   Weil „Tracking: Ja“ angegeben ist, fragt die App auf dem iPhone vorher „Darf die App dich verfolgen?“. Das ist schon
   eingebaut.
9. **Altersfreigabe:** Fragebogen alles mit „Keine“ beantworten, außer „Cartoon- oder Fantasy-Gewalt: selten/mild“.
   Erwartet: 4+ oder 9+. Bei „Nutzergenerierte Inhalte / Kommunikation“: Spieler sehen nur Namen und Emojis von
   Freunden, die sie selbst per Code einladen.
10. **Exportbestimmungen:** Die App verwendet keine eigene Verschlüsselung. Das ist in der App schon eingetragen,
    die Frage kommt deshalb nicht.
11. **Zur Prüfung senden:** Build aus TestFlight auswählen, Hinweis für die Prüfer (englisch) einfügen:

    > No login needed. Tap PLAY to start a short tutorial, then a duel against the computer. Online mode needs a
    > second device: one taps "Invite", the other enters the 4-digit code.

    Die Prüfung dauert meist 1 bis 3 Tage.

### Was Apple oft beanstandet (und wie es vorbereitet ist)

| Grund | Stand |
| --- | --- |
| 4.2 „Nur eine Webseite in einer Hülle“ | Das Spiel läuft komplett offline gegen den Computer, nutzt Vibration und das Teilen-Menü des iPhones, hat eigenes Symbol und Startbild |
| 5.1.1 Datenschutzerklärung fehlt oder ist nicht in der App | In der App unter „Regeln“ verlinkt und im Store eingetragen |
| 2.1 Absturz oder leere Funktion beim Prüfen | Vorher über TestFlight selbst ausprobieren, besonders Online mit zwei Geräten |
| 2.3 Bildschirmfotos zeigen nicht die echte App | Die Fotos stammen aus dem echten Spiel |
| 4.1 Nachahmung | Eigene Regeln, Grafik und Namen |
| Fehlende Kontaktdaten | `store/kontakt.json` ausfüllen (Schritt A) |
| 5.1.2 Tracking ohne Frage | Die App fragt vor der Werbung (App Tracking Transparency), der Text steht in `Info.plist` |
| 3.1.1 / 2.3.1 Werbung | Keine Werbung mitten im Spiel, Belohnungs-Video ist freiwillig, Vollbild-Werbung lässt sich schließen |

## G. AdMob-Kennungen anlegen (damit die Werbung Geld bringt)

Die App zeigt zurzeit **Test-Werbung** von Google (bringt kein Geld, ist aber zum Ausprobieren gedacht). So kommen
die echten Kennungen hinein:

1. https://admob.google.com → **Apps** → **App hinzufügen** → Android → „Ist die App in einem App-Shop gelistet?“
   Nein (geht später zu verknüpfen) → Name „Worm Attack“. Dasselbe noch einmal für **iOS**.
2. In jeder der beiden Apps: **Anzeigenblöcke** → **Anzeigenblock hinzufügen**:
   - **Mit Prämie** (Rewarded): Name „Video Stern“, Prämie 1, Prämienartikel „Stern“.
   - **Interstitial**: Name „Nach dem Duell“.
3. Schick Claude diese sechs Kennungen (sie sind nicht geheim):
   - App-ID Android und App-ID iOS (Form `ca-app-pub-…~…`)
   - Anzeigenblock Prämie Android, Interstitial Android, Prämie iOS, Interstitial iOS (Form `ca-app-pub-…/…`)
4. Claude trägt sie ein (`ADS` in `index.html`, `strings.xml`, `Info.plist`) und GitHub baut die App neu.
5. **Einwilligungsfenster:** In AdMob → **Datenschutz und Mitteilungen** → **DSGVO** → Mitteilung erstellen, beide
   Apps auswählen, Sprachen Englisch und Deutsch, veröffentlichen. Ohne diese Mitteilung zeigt die App in der EU kein
   Einwilligungsfenster und bekommt dort kaum Werbung. Dasselbe unter **IDFA-Erklärung** (iPhone) anlegen.
6. **Zahlungen:** In AdMob → Zahlungen deine Bankdaten und Steuerangaben eintragen. Google zahlt ab 70 € Guthaben aus.

**app-ads.txt:** AdMob möchte eine Datei `app-ads.txt` auf der Webseite, die im Store als Entwickler-Webseite
steht. Sie muss ganz oben auf der Domain liegen (z. B. `https://almaz6380.github.io/app-ads.txt`). Dafür braucht es
ein zweites, kleines GitHub-Repo namens `almaz6380.github.io`. Ohne die Datei läuft die Werbung trotzdem, AdMob zeigt
nur eine Warnung und manche Werbekunden bieten weniger. Sag Claude Bescheid, wenn du das willst.

## F. Neue Version veröffentlichen

1. Änderung auf `main` hochladen (das macht Claude für dich).
2. Android: neueste `worm-attack-android-store-aab` herunterladen → Play Console → neuen Release erstellen.
3. iPhone: Der neue Build ist automatisch in TestFlight → in App Store Connect eine neue Version anlegen
   (zum Beispiel 1.1), Build auswählen, `neu.txt` einfügen, zur Prüfung senden.
4. Die Web-Version auf GitHub Pages aktualisiert sich wie bisher von selbst.

## Bilder neu erzeugen

Ändert sich das Spiel sichtbar, kann Claude die Bilder neu machen:

```bash
python3 -m http.server 8766 &
node store/werkzeug/symbol.js
node store/werkzeug/bilder.js
cd app && npm run symbole
```

## G2. Updates automatisch zu Google Play

Jeder Push auf `main` lädt die unterschriebene AAB automatisch in die **Produktion** hoch und schickt sie direkt
zur Prüfung, sobald das GitHub-Geheimnis `PLAY_SERVICE_ACCOUNT_JSON` gesetzt ist.

Einmalig einrichten:
1. Ein Google-Play-Dienstkonto mit JSON-Schlüssel (das von den anderen Apps kann wiederverwendet werden).
2. Play Console → **Nutzer und Berechtigungen** → das Dienstkonto (`…@….iam.gserviceaccount.com`) →
   **App-Berechtigungen** → **Worm Attack** hinzufügen, Rechte „Releases für Produktion … veröffentlichen“ bzw.
   „Releases verwalten“.
3. GitHub → Settings → Secrets → Actions → `PLAY_SERVICE_ACCOUNT_JSON` = ganzer Inhalt der JSON-Datei.

Die Versionshinweise kommen aus `store/texte/en/neu.txt` und `store/texte/de/neu.txt`.
Apple: Jeder Push auf `main` lädt einen Build zu TestFlight hoch und reicht ihn automatisch zur Prüfung ein
(`app/apple-einreichen.js`, mit dem Apple-Schlüssel der Rolle Admin). Dafür muss `store/version.txt` eine neue
Versionsnummer haben (z. B. 1.1). Steht dort noch die Nummer einer Version, die schon im Store oder in Prüfung ist,
wird nichts eingereicht und das Protokoll des Laufs sagt das.

**Zertifikate:** Jeder iPhone-Bau auf GitHub legt beim Archivieren ein neues „Apple Development“-Zertifikat an (der
Mac ist jedes Mal frisch). Der Bau merkt sich vorher die vorhandenen Zertifikate und widerruft am Ende nur das neu
entstandene (`app/apple-zertifikate.js`). Ohne das war am 06.12.2026 Apples Höchstzahl erreicht und der Bau scheiterte.

Hinweis (09.12.2026): Google-Updates kommen als **Entwurf** an. In der Play Console unter „Veröffentlichungsübersicht“
auf „Änderungen zur Überprüfung senden“ tippen.
