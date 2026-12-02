# Geld verdienen mit Worm Attack (Schritt 6)

Stand 02.12.2026: **Werbung ist eingeschaltet, nur in der App** (Google AdMob über `@capacitor-community/admob`).
Die Webseite bleibt werbefrei. **Käufe gibt es noch nicht.**

- Belohnungs-Video: Knopf im Menü „🎬 Video ansehen ⇒ +1 ⭐“, höchstens 3-mal am Tag (`REWARD`, gezählt in `sd_reward`).
- Vollbild-Werbung: nach jedem 3. beendeten Spiel gegen den Computer, frühestens 3 Minuten nach der letzten (`FULL`).
  Nie in der Übungsrunde, im ersten Duell gegen den Anfänger, online oder zu zweit an einem Handy, nie mitten im Spiel.
- Einwilligung: Googles Fenster beim ersten Start, danach auf dem iPhone die Tracking-Frage. Ändern über „Regeln“ →
  „Werbe-Einstellungen“.
- Kennungen: echte Kennungen aus dem AdMob-Konto des Users (`ADS` in `index.html`). Die Test-App (APK) zeigt immer
  Googles Probe-Werbung (`ADS_TEST`), nur die Store-Datei (AAB) echte Werbung.

Der Rest dieser Datei ist der ursprüngliche Plan; erledigte Punkte sind oben zusammengefasst.

## Was geplant ist

**Werbung** (so umgesetzt, auf Wunsch des Users mit Vollbild-Werbung)
- Im Menü ein Knopf „🎬 Video ansehen ⇒ +1 ⭐“, höchstens 3-mal am Tag (`REWARD.perDay`).
- Keine Werbung mitten im Spiel, keine Banner. Vollbild-Werbung nur nach jedem 3. Spiel gegen den Computer.
- Technik: Google AdMob über ein Capacitor-Zusatzmodul (`@capacitor-community/admob`). Nur in der App, nie auf der
  Webseite.

**Käufe**
- „Design-Paket“ (zum Beispiel drei Sterne-Designs zusammen), etwa 1,99 €.
- „Sterne-Beutel“ (30 ⭐), etwa 0,99 €.
- „Ohne Werbung“: blendet den Video-Knopf aus und gibt täglich 1 ⭐ dazu, etwa 2,99 €.
- Alles bleibt auch ohne Kauf erspielbar. Kein „Bezahlen, um zu gewinnen“: Käufe ändern nur das Aussehen.
- Technik: Google Play Billing und Apple StoreKit über ein Capacitor-Zusatzmodul (zum Beispiel RevenueCat, kostenlos
  bis 2 500 $ Umsatz im Monat, oder `cordova-plugin-purchase`).
- Pflicht bei Apple: Knopf „Käufe wiederherstellen“.

## Was du vorher anlegen musst

1. **AdMob-Konto** (https://admob.google.com, kostenlos), App für Android und iPhone anlegen, je eine
   „Rewarded“-Anzeigeneinheit. Die Kennungen gibst du Claude. Sie sind nicht geheim.
2. **Zahlungsprofil** in der Google Play Console und **„Paid Apps Agreement“** in App Store Connect (Bankkonto,
   Steuerformulare). Ohne das gibt es keine Käufe.
3. **Produkte** in beiden Stores mit denselben Kennungen anlegen, zum Beispiel `wa_pack1`, `wa_stars30`, `wa_noads`.
4. **Steuern:** Einnahmen aus Apps sind in Deutschland steuerpflichtig. Meist reicht ein Kleingewerbe
   (Gewerbeanmeldung, Kleinunternehmerregelung). Das klärst du mit dem Finanzamt oder einem Steuerberater.
5. **Impressum:** Sobald du Geld verdienst, brauchst du ein Impressum mit Name und Anschrift (Pflicht in Deutschland).
   Dafür kommt `anschrift` in `store/kontakt.json` dazu.

## Was sich dann ändert

| Bereich | Änderung |
| --- | --- |
| Einwilligung | Vor der ersten Werbung fragt die App nach Einwilligung (EU, Google-Einwilligungsdialog „UMP“). Auf dem iPhone zusätzlich Apples „Tracking“-Abfrage |
| Datenschutzerklärung | Neuer Abschnitt: AdMob, Werbe-ID, Gerätedaten, Käufe über die Stores |
| Google Datensicherheit | „Erhebt Daten: Ja“ (Geräte-ID, App-Interaktionen, Diagnose, durch AdMob), „Werbung: Ja“ |
| Apple App-Datenschutz | „Daten zum Tracking verwendet: Geräte-ID“, „Werbedaten“ |
| Store-Eintrag | „Enthält Werbung“ und „In-App-Käufe“ werden angezeigt |
| Altersgruppe | Bleibt ab 13. Werbung an Kinder unter 13 ist nicht erlaubt |
| Tests | `tests/store.test.js` prüft heute, dass alles aus ist. Beim Einschalten wird der Test angepasst |

## Erwartung, ehrlich

Mit wenigen hundert Spielern bringen Belohnungs-Videos nur Cent-Beträge (grob 1 bis 3 Cent pro angesehenem Video).
Geld kommt erst bei vielen Tausend täglichen Spielern. Deshalb zuerst die App veröffentlichen, Rückmeldungen
sammeln und Spieler gewinnen, dann einschalten.
