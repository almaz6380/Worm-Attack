// Kopiert das Spiel in den App-Ordner www/ (wird vor jedem Bauen ausgeführt, www/ liegt nicht im Repo).
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), WWW = path.join(__dirname, "www");
fs.rmSync(WWW, { recursive: true, force: true });
fs.mkdirSync(WWW, { recursive: true });
for (const f of ["index.html", "datenschutz.html", "manifest.webmanifest"]) fs.copyFileSync(path.join(ROOT, f), path.join(WWW, f));
if (process.env.WA_ADS_TEST === "1") {                 // Test-App: Probe-Werbung statt echter Werbung
  const p = path.join(WWW, "index.html"), s = fs.readFileSync(p, "utf8");
  if (!s.includes("const ADS_TEST = false;")) throw new Error("ADS_TEST-Schalter nicht gefunden");
  fs.writeFileSync(p, s.replace("const ADS_TEST = false;", "const ADS_TEST = true;"));
  console.log("Test-App: Probe-Werbung eingeschaltet");
}
for (const d of ["icons", "skins"]) fs.cpSync(path.join(ROOT, d), path.join(WWW, d), { recursive: true, filter: s => !/\.(svg|md)$/i.test(s) || fs.statSync(s).isDirectory() });
fs.mkdirSync(path.join(WWW, "store"), { recursive: true });
fs.copyFileSync(path.join(ROOT, "store", "kontakt.json"), path.join(WWW, "store", "kontakt.json"));   // für die Datenschutzerklärung
console.log("Spiel nach app/www kopiert");
