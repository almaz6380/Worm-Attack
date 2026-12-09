// Prüft die Store-Unterlagen ohne Browser: Textlängen der Stores, Bildgrößen, Symbole, Datenschutzseite, App-Ordner.
// Aufruf: node tests/store.test.js
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
let fehler = 0, hinweise = 0;
const ok = (b, msg) => { if (b) console.log("OK   " + msg); else { fehler++; console.log("FEHL " + msg); } };
const hinweis = msg => { hinweise++; console.log("HINW " + msg); };
const lies = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const gibt = f => fs.existsSync(path.join(ROOT, f));

// Bildgröße aus PNG- oder JPG-Kopf lesen
function groesse(f) {
  const b = fs.readFileSync(path.join(ROOT, f));
  if (b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), alpha: b[25] === 6 || b[25] === 4 };
  let i = 2;
  while (i < b.length) {
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xc3) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5), alpha: false };
    i += 2 + len;
  }
  return null;
}

// 1) Texte: Grenzen von Google Play und App Store
const GRENZEN = { titel: 30, untertitel: 30, kurz: 80, stichwoerter: 100, werbetext: 170, neu: 500, beschreibung: 4000 };
for (const lang of ["en", "de"]) {
  for (const [f, max] of Object.entries(GRENZEN)) {
    const datei = `store/texte/${lang}/${f}.txt`;
    if (!gibt(datei)) { ok(false, `${datei} fehlt`); continue; }
    const t = lies(datei).trim();
    ok(t.length > 0 && [...t].length <= max, `${datei}: ${[...t].length} von höchstens ${max} Zeichen`);
  }
  const sw = lies(`store/texte/${lang}/stichwoerter.txt`).trim();
  ok(!/,\s/.test(sw), `${lang}: Stichwörter ohne Leerzeichen nach Komma (Apple zählt sie mit)`);
}

// 2) Store-Bilder in allen Größen
const GROESSEN = { "iphone-6.7": [1290, 2796], "ipad-13": [2048, 2732], android: [1080, 1920] };
const SZENEN = ["1-menue", "2-joker", "3-boss", "4-arenen", "5-ueberleben", "6-online"];
for (const lang of ["en", "de"]) {
  for (const [ordner, [w, h]] of Object.entries(GROESSEN)) {
    let alle = true;
    for (const sz of SZENEN) {
      const f = `store/bilder/${lang}/${ordner}/${sz}.jpg`;
      const g = gibt(f) && groesse(f);
      if (!g || g.w !== w || g.h !== h) { alle = false; console.log("     falsch oder fehlt: " + f); }
    }
    ok(alle, `${lang}/${ordner}: 6 Bilder mit ${w} × ${h}`);
  }
  const wb = `store/bilder/${lang}/werbebild-1024x500.jpg`;
  const g = gibt(wb) && groesse(wb);
  ok(g && g.w === 1024 && g.h === 500, `${lang}: Werbebild 1024 × 500`);
}

// 3) Symbole: Apple will 1024 ohne Durchsichtigkeit
for (const [f, n] of [["icons/icon-1024.png", 1024], ["icons/icon-512.png", 512], ["icons/icon-192.png", 192], ["icons/icon-180.png", 180], ["icons/icon-maskable-512.png", 512]]) {
  const g = gibt(f) && groesse(f);
  ok(g && g.w === n && g.h === n, `${f}: ${n} × ${n}`);
}
ok(!groesse("icons/icon-1024.png").alpha, "icons/icon-1024.png ohne Durchsichtigkeit");
const man = JSON.parse(lies("manifest.webmanifest"));
ok(man.icons.every(i => gibt(i.src)), "manifest.webmanifest: alle Symbole vorhanden");

// 4) Datenschutzseite und Kontaktdaten
ok(gibt("datenschutz.html"), "datenschutz.html vorhanden");
const ds = lies("datenschutz.html");
ok(/kontakt\.json/.test(ds) && /lang="en"|data-lang="en"|en:/.test(ds), "Datenschutz: zweisprachig, Kontakt aus store/kontakt.json");
ok(/datenschutz\.html/.test(lies("index.html")), "index.html verlinkt die Datenschutzseite");
const k = JSON.parse(lies("store/kontakt.json"));
// Kontaktdaten stehen fest im HTML (lesbar ohne Skript): sie müssen zu store/kontakt.json passen
ok(!/fetch\(["']store\/kontakt\.json/.test(ds), "Datenschutz: Kontakt fest im HTML, nicht nur per fetch nachgeladen");
ok([k.name, k.email].concat(String(k.anschrift || "").split("\n")).filter(Boolean).every(t => ds.includes(t)),
  "Datenschutz: Name, E-Mail und Anschrift wie in store/kontakt.json");
ok(/0\.peerjs\.com/.test(ds) && /stun\.l\.google\.com/.test(ds) && /cdn\.jsdelivr\.net/.test(ds) && /GitHub Pages/.test(ds),
  "Datenschutz nennt PeerJS-Server, Google-STUN, jsDelivr und GitHub Pages");
if (!k.name || !k.email) hinweis("store/kontakt.json: Name und E-Mail fehlen noch (vor dem Einreichen eintragen)");
else ok(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(k.email), "store/kontakt.json: E-Mail sieht gültig aus");

// 5) App-Ordner: nichts Geheimes; Werbung nur in der App
const ign = lies("app/.gitignore");
ok(/\*\.jks/.test(ign) && /\*\.keystore/.test(ign), "app/.gitignore schließt Schlüsseldateien aus");
const cfg = JSON.parse(lies("app/capacitor.config.json"));
ok(cfg.appId === "io.github.almaz6380.wormattack" && cfg.webDir === "www", "capacitor.config.json: App-Kennung und Ordner");
const verboten = [];
(function such(d) {
  for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (["node_modules", "www", ".git", "build", ".gradle"].includes(e.name)) continue;
    if (e.isDirectory()) such(p);
    else if (/\.(jks|keystore|p8|p12|mobileprovision)$/i.test(e.name)) verboten.push(p);
  }
})(".");
ok(verboten.length === 0, "keine Schlüsseldateien im Repo-Ordner" + (verboten.length ? ": " + verboten.join(", ") : ""));
const html = lies("index.html");
const pkg = JSON.parse(lies("app/package.json"));
const admob = pkg.dependencies["@capacitor-community/admob"];
ok(admob && /^\d+\.\d+\.\d+/.test(admob), `Werbe-Baustein fest gepinnt (@capacitor-community/admob ${admob})`);
ok(/if \(NATIVE && adPlugin\(\)\)[^\n]*adsInit\(\)/.test(html) && /function rewardReady\(\) \{ return REWARD\.on && NATIVE/.test(html) && /function adAfterGame\(\) \{\s*if \(!NATIVE/.test(html),
  "Werbung startet nur in der App (NATIVE), nie auf der Webseite");
ok(!/googlesyndication|admob[^"'\s]*\.js|<script[^>]+google/i.test(html), "index.html lädt keine Werbe-Bibliothek im Browser");
const ids = /const ADS = \{\s*android: \{ reward: "(ca-app-pub-[\d]+\/\d+)", full: "(ca-app-pub-[\d]+\/\d+)" \},\s*ios:\s*\{ reward: "(ca-app-pub-[\d]+\/\d+)", full: "(ca-app-pub-[\d]+\/\d+)" \}/.exec(html);
ok(!!ids, "index.html: vier Anzeigenblock-Kennungen an einer Stelle (ADS)");
const andId = (/name="admob_app_id">(ca-app-pub-\d+~\d+)</.exec(lies("app/android/app/src/main/res/values/strings.xml")) || [])[1];
const manifest = lies("app/android/app/src/main/AndroidManifest.xml");
ok(andId && /com\.google\.android\.gms\.ads\.APPLICATION_ID/.test(manifest), `Android: AdMob-App-Kennung eingetragen (${andId})`);
const plist = lies("app/ios/App/App/Info.plist");
const iosId = (/<key>GADApplicationIdentifier<\/key>\s*<string>(ca-app-pub-\d+~\d+)<\/string>/.exec(plist) || [])[1];
ok(!!iosId, `iPhone: AdMob-App-Kennung eingetragen (${iosId})`);
ok(/<key>NSUserTrackingUsageDescription<\/key>\s*<string>[^<]{20,}<\/string>/.test(plist), "iPhone: Text für die Tracking-Frage vorhanden");
ok(/SKAdNetworkItems/.test(plist), "iPhone: SKAdNetwork-Liste vorhanden");
const TEST_PUB = "ca-app-pub-3940256099942544";
if ([andId, iosId].concat(ids ? ids.slice(1) : []).some(x => x && x.startsWith(TEST_PUB))) hinweis("Werbung nutzt noch Googles TEST-Kennungen (bringt kein Geld). Echte Kennungen aus AdMob eintragen, siehe store/README.md");
else ok([andId, iosId].every(x => x && x.split("~")[0] === (ids ? ids[1].split("/")[0] : "")), "Echte Kennungen: alle vom selben AdMob-Konto");
ok(/AdMob/.test(ds) && /policies\.google\.com/.test(ds), "Datenschutz erwähnt Google AdMob mit Link");
if (!k.anschrift) hinweis("store/kontakt.json: Anschrift fehlt noch (Pflicht fürs Impressum, weil die App Werbung zeigt)");

// 7) Versionsnummer an einer Stelle (für Google und Apple)
const ver = gibt("store/version.txt") ? lies("store/version.txt").trim() : "";
ok(/^\d+\.\d+(\.\d+)?$/.test(ver), `store/version.txt enthält eine gültige Versionsnummer (${ver})`);
ok(/store\/version\.txt/.test(lies(".github/workflows/app.yml")) && /store\/version\.txt/.test(lies("app/android/app/build.gradle")), "iPhone- und Android-Bau lesen die Version aus store/version.txt");

// Store-Datei nicht verkleinern: verkleinert fand Capacitor seine Bausteine nicht, die App stürzte beim Start ab (Google, 09.12.2026)
ok(/release\s*\{[^}]*minifyEnabled false/.test(lies("app/android/app/build.gradle")), "Android-Store-Datei wird nicht verkleinert (minifyEnabled false)");

console.log(`\n${fehler ? "FEHLER: " + fehler : "Alles OK"}${hinweise ? ` (${hinweise} Hinweis${hinweise > 1 ? "e" : ""})` : ""}`);
process.exit(fehler ? 1 : 0);
