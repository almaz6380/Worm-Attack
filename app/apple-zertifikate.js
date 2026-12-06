// Räumt die Entwickler-Zertifikate weg, die der iPhone-Bau auf GitHub selbst anlegt.
// Hintergrund: Jeder Bau läuft auf einem frischen Mac. Beim Archivieren legt Xcode über den API-Schlüssel ein neues
// „Apple Development“-Zertifikat an, das nach dem Lauf bei Apple liegen bleibt. Apple erlaubt nur wenige davon.
//
// Aufruf:  node app/apple-zertifikate.js merken      (vor dem Archivieren: vorhandene Zertifikate merken)
//          node app/apple-zertifikate.js aufraeumen  (am Ende: nur NEUE Entwickler-Zertifikate widerrufen)
// Umgebung: APPLE_API_KEY_ID, APPLE_API_ISSUER_ID, APPLE_API_KEY_P8; ZERT_DATEI (Merkliste, Standard
//           $RUNNER_TEMP/zertifikate-vorher.json); für Tests ASC_BASE.
// Zertifikate, die schon vorher da waren (auch die anderer Apps), werden nie angefasst. Fehler beim Aufräumen sind nur
// Warnungen (Exit 0), damit ein fertiger Upload nicht deswegen rot wird.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { api, q } = require("./asc");

const DEV_TYPES = ["DEVELOPMENT", "IOS_DEVELOPMENT"];
const FILE = process.env.ZERT_DATEI || path.join(process.env.RUNNER_TEMP || os.tmpdir(), "zertifikate-vorher.json");
const log = m => console.log("[Zertifikate] " + m);

/** Alle Zertifikate des Kontos, über alle Seiten */
async function alle() {
  const out = [];
  let next = "/v1/certificates" + q({ limit: 200 });
  while (next) {
    const r = await api("GET", next);
    for (const c of r.data || []) out.push({ id: c.id, typ: (c.attributes || {}).certificateType, name: (c.attributes || {}).name });
    next = r.links && r.links.next ? r.links.next : null;
  }
  return out;
}

async function merken() {
  const liste = await alle();
  fs.writeFileSync(FILE, JSON.stringify(liste.map(c => c.id)));
  log(`${liste.length} vorhandene Zertifikate gemerkt`);
  return 0;
}

async function aufraeumen() {
  let vorher;
  try { vorher = new Set(JSON.parse(fs.readFileSync(FILE, "utf8"))); }
  catch (e) { log("Keine Merkliste gefunden, es wird nichts gelöscht"); return 0; }
  const neu = (await alle()).filter(c => !vorher.has(c.id) && DEV_TYPES.includes(c.typ));
  if (!neu.length) { log("Kein neues Entwickler-Zertifikat angelegt, nichts aufzuräumen"); return 0; }
  for (const c of neu) {
    try {
      await api("DELETE", `/v1/certificates/${c.id}`);
      log(`Während des Baus angelegtes Entwickler-Zertifikat widerrufen (${c.id}, ${c.typ})`);
    } catch (e) { log("Warnung: nicht widerrufen: " + e.message); }
  }
  return 0;
}

if (require.main === module) {
  const cmd = process.argv[2];
  const fn = cmd === "merken" ? merken : cmd === "aufraeumen" ? aufraeumen : null;
  if (!fn) { console.error("Aufruf: node app/apple-zertifikate.js merken|aufraeumen"); process.exit(2); }
  for (const k of ["APPLE_API_KEY_ID", "APPLE_API_ISSUER_ID", "APPLE_API_KEY_P8"]) {
    if (!process.env[k]) { log(`Warnung: Umgebungsvariable ${k} fehlt, nichts zu tun`); process.exit(0); }
  }
  fn().then(c => process.exit(c)).catch(e => {
    // merken darf scheitern (dann räumt aufraeumen eben nichts auf); beides nie den Bau stoppen lassen
    log("Warnung: " + e.message); process.exit(0);
  });
}
module.exports = { merken, aufraeumen, alle };
