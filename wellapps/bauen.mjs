// Baut die WELLapps-Fassung (Spieleplattform wellapps.app) in einen eigenen Ordner.
// Aufruf: node wellapps/bauen.mjs [zielordner]   (Standard: dist-wellapps/)
// Das Spiel auf wellapps.app darf keine fremden Server ansprechen. Deshalb fehlen hier:
// Online-Modus (PeerJS von jsdelivr), Werbung (nur App), Service-Worker, Manifest und Datenschutz-Link
// (die Plattform hat ihre eigene Datenschutzerklärung). index.html im Repo bleibt unverändert.
import fs from 'node:fs';
import path from 'node:path';

const wurzel = path.resolve(import.meta.dirname, '..');
const ziel = path.resolve(process.argv[2] || path.join(wurzel, 'dist-wellapps'));
fs.rmSync(ziel, { recursive: true, force: true });
fs.mkdirSync(ziel, { recursive: true });

let seite = fs.readFileSync(path.join(wurzel, 'index.html'), 'utf8');
function ersetze(alt, neu, anzahl = 1) {
  const n = typeof alt === 'string' ? seite.split(alt).length - 1 : (seite.match(alt) || []).length;
  if (n !== anzahl) throw new Error(`Erwartet ${anzahl}×, gefunden ${n}×: ${alt}`);
  seite = typeof alt === 'string' ? seite.split(alt).join(neu) : seite.replace(alt, neu);
}
// kein Manifest, kein Service-Worker (die Plattform liefert aus)
ersetze('<link rel="manifest" href="manifest.webmanifest">\n', '');
ersetze(/\nif \(!NATIVE && "serviceWorker" in navigator[^\n]*/g, '');
// nie App-Modus: keine Werbung, keine App-Plugins
ersetze(/const NATIVE = [^\n]*;/g, 'const NATIVE = false;   // WELLapps: nie App, nie Werbung');
// Online-Modus aus: kein PeerJS, kein Knopf, keine Einladungslinks, kein Online-Erfolg, keine Online-Hilfe
ersetze(/const PEER_URL = "[^"]*";/g, 'const PEER_URL = "";   // WELLapps: kein Online-Modus');
ersetze('<button class="btn online half" id="onlineBtn"', '<button class="btn online half hidden" id="onlineBtn"');
ersetze('if (params.get("join")) {', 'if (false && params.get("join")) {');
ersetze(/\n  \{ id: "online", +stars: \d+, n: 1, +val: \(\) => stats\.online \},/g, '');
ersetze(/\n\s*<h3>Online<\/h3>\s*<ul>[\s\S]*?<\/ul>/g, '', 2);
ersetze('or challenge friends online', 'or play a friend on one phone');
// Datenschutz: gilt auf der Plattform deren eigene Erklärung
ersetze(/const PRIVACY_URL = "[^"]*";/g, 'const PRIVACY_URL = "";');
ersetze('<a class="privacy" id="privacyLink"', '<a class="privacy hidden" id="privacyLink"');
fs.writeFileSync(path.join(ziel, 'index.html'), seite);

// Symbole und Bild-Designs (nur PNG und die Liste)
fs.mkdirSync(path.join(ziel, 'icons'));
for (const f of ['icon-180.png', 'icon-192.png']) fs.copyFileSync(path.join(wurzel, 'icons', f), path.join(ziel, 'icons', f));
fs.cpSync(path.join(wurzel, 'skins'), path.join(ziel, 'skins'), { recursive: true, filter: (q) => fs.statSync(q).isDirectory() || /\.(png|json)$/.test(q) });

const dateien = fs.readdirSync(ziel, { recursive: true }).filter((f) => fs.statSync(path.join(ziel, f)).isFile());
const fremd = seite.match(/https?:\/\/[^\s"'`<)]+/g) || [];
const mb = dateien.reduce((s, f) => s + fs.statSync(path.join(ziel, f)).size, 0) / 1048576;
console.log(`WELLapps-Fassung: ${dateien.length} Dateien, ${mb.toFixed(1)} MB in ${ziel}`);
if (fremd.length) console.log('Hinweis, Adressen im Code:', [...new Set(fremd)].join(' '));
