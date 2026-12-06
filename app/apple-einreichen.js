// Reicht eine neue Version bei Apple zur Prüfung ein (App Store Connect API), nachdem GitHub den Build zu TestFlight
// hochgeladen hat. Läuft im Bauablauf auf main. Nur eingebaute Module von Node 24.
//
// Umgebung: APPLE_API_KEY_ID, APPLE_API_ISSUER_ID, APPLE_API_KEY_P8 (Inhalt der .p8-Datei, Rolle Admin),
//           ASC_VERSION (z. B. 1.1, aus store/version.txt), ASC_BUILD (Build-Nummer = Laufnummer).
//           Für Tests: ASC_BASE (Adresse der Schnittstelle), ASC_POLL_MS, ASC_WAIT_MAX_MS.
// Ergebnis: Exit 0 = eingereicht oder bewusst übersprungen (z. B. Version gerade in Prüfung), Exit 1 = Fehler.
"use strict";
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const BUNDLE = "io.github.almaz6380.wormattack";
const EDITABLE = ["PREPARE_FOR_SUBMISSION", "READY_FOR_REVIEW", "DEVELOPER_REJECTED", "INVALID_BINARY"];
// Von Apple abgelehnt: nicht automatisch neu einreichen, erst muss jemand Apples Nachricht lesen und beantworten
const REJECTED = ["REJECTED", "METADATA_REJECTED"];

const env = process.env;
const BASE = (env.ASC_BASE || "https://api.appstoreconnect.apple.com").replace(/\/$/, "");
const POLL = +env.ASC_POLL_MS || 60000;
const WAIT_MAX = +env.ASC_WAIT_MAX_MS || 40 * 60000;
const log = m => console.log("[Apple] " + m);
const sleep = ms => new Promise(r => setTimeout(r, ms));

const b64url = b => Buffer.from(b).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
/** Anmelde-Token (JWT, ES256) für die App Store Connect API, 20 Minuten gültig */
function token() {
  const iat = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "ES256", kid: env.APPLE_API_KEY_ID, typ: "JWT" }));
  const body = b64url(JSON.stringify({ iss: env.APPLE_API_ISSUER_ID, iat, exp: iat + 1200, aud: "appstoreconnect-v1" }));
  const sig = crypto.sign("sha256", Buffer.from(head + "." + body), { key: env.APPLE_API_KEY_P8, dsaEncoding: "ieee-p1363" });
  return head + "." + body + "." + b64url(sig);
}

class AscError extends Error {}
async function api(method, p, body) {
  const res = await fetch(BASE + p, {
    method,
    headers: { Authorization: "Bearer " + token(), "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch (e) { json = null; }
  if (!res.ok) {
    const det = json && json.errors ? json.errors.map(e => e.detail || e.title).join(" | ") : text.slice(0, 300);
    throw new AscError(`${method} ${p.split("?")[0]} → ${res.status}: ${det}`);
  }
  return json;
}
const q = o => "?" + Object.entries(o).map(([k, v]) => encodeURIComponent(k) + "=" + encodeURIComponent(v)).join("&");
const readText = f => { try { return fs.readFileSync(path.join(ROOT, f), "utf8").trim(); } catch (e) { return ""; } };

async function main() {
  for (const k of ["APPLE_API_KEY_ID", "APPLE_API_ISSUER_ID", "APPLE_API_KEY_P8", "ASC_VERSION", "ASC_BUILD"]) {
    if (!env[k]) throw new AscError(`Umgebungsvariable ${k} fehlt`);
  }
  const version = env.ASC_VERSION.trim(), build = String(env.ASC_BUILD).trim();
  log(`Version ${version}, Build ${build}`);

  // 1. App finden
  const apps = await api("GET", "/v1/apps" + q({ "filter[bundleId]": BUNDLE, limit: 1 }));
  const app = apps.data && apps.data[0];
  if (!app) throw new AscError(`App ${BUNDLE} nicht gefunden`);
  log(`App gefunden: ${app.attributes && app.attributes.name} (${app.id})`);

  // Leere, offene Einreichungen (z. B. von einem gescheiterten Lauf) aufräumen
  const open = await api("GET", "/v1/reviewSubmissions" + q({ "filter[app]": app.id, "filter[platform]": "IOS", "filter[state]": "READY_FOR_REVIEW", limit: 10 }));
  for (const s of open.data || []) {
    const it = await api("GET", `/v1/reviewSubmissions/${s.id}/items` + q({ limit: 1 }));
    if (!(it.data || []).length) {
      try {
        await api("PATCH", `/v1/reviewSubmissions/${s.id}`, { data: { type: "reviewSubmissions", id: s.id, attributes: { canceled: true } } });
        log(`Leere Einreichung aufgeräumt (${s.id})`);
      } catch (e) { log("Hinweis: leere Einreichung nicht aufgeräumt: " + e.message); }
    }
  }

  // 2. Version im Store ansehen, bevor auf den Build gewartet wird (spart Wartezeit, wenn ohnehin nichts zu tun ist)
  const vers = await api("GET", `/v1/apps/${app.id}/appStoreVersions` + q({ "filter[platform]": "IOS", "filter[versionString]": version, limit: 5 }));
  let ver = vers.data && vers.data[0];
  if (ver) {
    const state = ver.attributes.appVersionState || ver.attributes.appStoreState;
    if (!EDITABLE.includes(state)) {
      if (REJECTED.includes(state))
        log(`Version ${version} wurde von Apple abgelehnt (${state}). Nichts eingereicht: Apples Nachricht in App Store Connect lesen und beantworten.`);
      else if (state === "READY_FOR_SALE" || state === "READY_FOR_DISTRIBUTION")
        log(`Version ${version} ist schon im App Store (${state}). Nichts eingereicht. Für ein Update store/version.txt hochzählen.`);
      else log(`Version ${version} wird gerade bei Apple bearbeitet oder geprüft (${state}). Nichts eingereicht.`);
      return 0;
    }
    log(`Version ${version} vorhanden und bearbeitbar (${state})`);
  }

  // 3. Auf den hochgeladenen Build warten, bis Apple ihn fertig verarbeitet hat
  const start = Date.now();
  let b = null;
  for (;;) {
    const r = await api("GET", "/v1/builds" + q({ "filter[app]": app.id, "filter[version]": build, "filter[preReleaseVersion.version]": version, limit: 1 }));
    b = r.data && r.data[0];
    const st = b && b.attributes.processingState;
    if (st === "VALID") break;
    if (st === "FAILED" || st === "INVALID") throw new AscError(`Build ${build} wurde von Apple abgelehnt (${st})`);
    if (Date.now() - start > WAIT_MAX) throw new AscError(`Build ${build} ist nach ${Math.round(WAIT_MAX / 60000)} Minuten noch nicht fertig (${st || "nicht gefunden"})`);
    log(`Build ${build}: ${st || "noch nicht da"}, warte …`);
    await sleep(POLL);
  }
  log(`Build ${build} ist fertig verarbeitet (${b.id})`);

  // 4. Version anlegen, falls es sie noch nicht gibt
  if (!ver) {
    const r = await api("POST", "/v1/appStoreVersions", { data: { type: "appStoreVersions",
      attributes: { platform: "IOS", versionString: version, releaseType: "AFTER_APPROVAL" },
      relationships: { app: { data: { type: "apps", id: app.id } } } } });
    ver = r.data;
    log(`Version ${version} angelegt (${ver.id})`);
  }

  // 5. „Neu in dieser Version“ für vorhandene Sprachen
  const texts = { "en-US": readText("store/texte/en/neu.txt"), "de-DE": readText("store/texte/de/neu.txt") };
  const locs = await api("GET", `/v1/appStoreVersions/${ver.id}/appStoreVersionLocalizations` + q({ limit: 50 }));
  for (const l of locs.data || []) {
    const t = texts[l.attributes.locale] || (l.attributes.locale.startsWith("de") ? texts["de-DE"] : texts["en-US"]);
    if (!t) continue;
    try {
      await api("PATCH", `/v1/appStoreVersionLocalizations/${l.id}`, { data: { type: "appStoreVersionLocalizations", id: l.id, attributes: { whatsNew: t.slice(0, 4000) } } });
      log(`„Neu in dieser Version“ gesetzt (${l.attributes.locale})`);
    } catch (e) { log(`Hinweis: „Neu in dieser Version“ für ${l.attributes.locale} nicht gesetzt: ${e.message}`); }
  }

  // 6. Build mit der Version verknüpfen
  await api("PATCH", `/v1/appStoreVersions/${ver.id}/relationships/build`, { data: { type: "builds", id: b.id } });
  log(`Build ${build} mit Version ${version} verknüpft`);

  // 7. Einreichen: offene Einreichung wiederverwenden, sonst neu anlegen
  const subs = await api("GET", "/v1/reviewSubmissions" + q({ "filter[app]": app.id, "filter[platform]": "IOS", "filter[state]": "READY_FOR_REVIEW", limit: 5 }));
  let sub = subs.data && subs.data[0], fresh = false;
  if (!sub) {
    fresh = true;
    sub = (await api("POST", "/v1/reviewSubmissions", { data: { type: "reviewSubmissions", attributes: { platform: "IOS" },
      relationships: { app: { data: { type: "apps", id: app.id } } } } })).data;
    log(`Neue Einreichung angelegt (${sub.id})`);
  } else log(`Offene Einreichung wird benutzt (${sub.id})`);
  try {
    const items = await api("GET", `/v1/reviewSubmissions/${sub.id}/items` + q({ include: "appStoreVersion", limit: 50 }));
    const has = (items.data || []).some(it => it.relationships && it.relationships.appStoreVersion && it.relationships.appStoreVersion.data && it.relationships.appStoreVersion.data.id === ver.id);
    if (!has) {
      await api("POST", "/v1/reviewSubmissionItems", { data: { type: "reviewSubmissionItems",
        relationships: { reviewSubmission: { data: { type: "reviewSubmissions", id: sub.id } }, appStoreVersion: { data: { type: "appStoreVersions", id: ver.id } } } } });
      log("Version zur Einreichung hinzugefügt");
    }
    await api("PATCH", `/v1/reviewSubmissions/${sub.id}`, { data: { type: "reviewSubmissions", id: sub.id, attributes: { submitted: true } } });
  } catch (e) {
    // Selbst angelegte, leere Einreichung wieder zurückziehen, damit kein Entwurf liegen bleibt
    if (fresh) await api("PATCH", `/v1/reviewSubmissions/${sub.id}`, { data: { type: "reviewSubmissions", id: sub.id, attributes: { canceled: true } } })
      .then(() => log("Angelegte Einreichung wieder zurückgezogen"), x => log("Hinweis: Einreichung nicht zurückgezogen: " + x.message));
    throw e;
  }
  log(`Version ${version} (Build ${build}) zur Prüfung eingereicht ✔`);
  return 0;
}

if (require.main === module) {
  main().then(c => process.exit(c)).catch(e => { console.error("[Apple] FEHLER: " + e.message); process.exit(1); });
}
module.exports = { main, token };
