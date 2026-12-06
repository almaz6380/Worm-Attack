// Gemeinsamer Zugang zur App Store Connect API für die Bau-Skripte (nur eingebaute Module von Node 24).
// Umgebung: APPLE_API_KEY_ID, APPLE_API_ISSUER_ID, APPLE_API_KEY_P8 (Inhalt der .p8-Datei), für Tests ASC_BASE.
"use strict";
const crypto = require("crypto");

const env = process.env;
const BASE = () => (env.ASC_BASE || "https://api.appstoreconnect.apple.com").replace(/\/$/, "");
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
/** Aufruf der Schnittstelle; p ist ein Pfad (/v1/…) oder eine volle Adresse (für links.next) */
async function api(method, p, body) {
  const url = /^https?:/.test(p) ? p : BASE() + p;
  const res = await fetch(url, {
    method,
    headers: { Authorization: "Bearer " + token(), "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch (e) { json = null; }
  if (!res.ok) {
    const det = json && json.errors ? json.errors.map(e => e.detail || e.title).join(" | ") : text.slice(0, 300);
    const shown = /^https?:/.test(p) ? new URL(p).pathname : p.split("?")[0];
    throw new AscError(`${method} ${shown} → ${res.status}: ${det}`);
  }
  return json;
}
const q = o => "?" + Object.entries(o).map(([k, v]) => encodeURIComponent(k) + "=" + encodeURIComponent(v)).join("&");

module.exports = { token, api, q, AscError };
