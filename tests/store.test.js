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
if (!k.name || !k.email) hinweis("store/kontakt.json: Name und E-Mail fehlen noch (vor dem Einreichen eintragen)");
else ok(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(k.email), "store/kontakt.json: E-Mail sieht gültig aus");

// 5) App-Ordner: nichts Geheimes, Geld-Teil abgeschaltet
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
ok(/const REWARD = \{ on: false/.test(lies("index.html")), "Belohnungs-Video ist abgeschaltet (REWARD.on = false)");
ok(!/admob|googlesyndication/i.test(lies("app/package.json")), "keine Werbe-Bibliothek in der App");

console.log(`\n${fehler ? "FEHLER: " + fehler : "Alles OK"}${hinweise ? ` (${hinweise} Hinweis${hinweise > 1 ? "e" : ""})` : ""}`);
process.exit(fehler ? 1 : 0);
