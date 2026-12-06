// Prüft app/apple-einreichen.js gegen eine nachgestellte App Store Connect API (ohne Internet, ohne echten Schlüssel).
// Aufruf: node tests/einreichen.test.js
"use strict";
const http = require("http");
const crypto = require("crypto");
const path = require("path");
const { spawn } = require("child_process");

let fehler = 0;
const check = (b, m) => { console.log((b ? "OK   " : "FEHL ") + m); if (!b) fehler++; };

// Test-Schlüssel nur für diesen Lauf erzeugen (wird nirgends gespeichert)
const { privateKey, publicKey } = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
const P8 = privateKey.export({ type: "pkcs8", format: "pem" });

function fakeApple(opts) {
  const calls = [];
  let polls = 0, verState = opts.verState || null;
  const send = (res, code, obj) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(obj ? JSON.stringify(obj) : ""); };
  const srv = http.createServer((req, res) => {
    let body = "";
    req.on("data", c => body += c);
    req.on("end", () => {
      const u = new URL(req.url, "http://x"), p = u.pathname, m = req.method;
      calls.push({ m, p, q: Object.fromEntries(u.searchParams), body: body ? JSON.parse(body) : null, auth: req.headers.authorization });
      if (m === "GET" && p === "/v1/apps") return send(res, 200, { data: [{ id: "app1", attributes: { name: "Worm Attack" } }] });
      if (m === "GET" && p === "/v1/apps/app1/appStoreVersions")
        return send(res, 200, { data: verState ? [{ id: "ver1", attributes: { appVersionState: verState } }] : [] });
      if (m === "GET" && p === "/v1/builds") {
        polls++;
        const st = polls <= (opts.processingPolls || 0) ? "PROCESSING" : "VALID";
        return send(res, 200, { data: [{ id: "build1", attributes: { processingState: st } }] });
      }
      if (m === "POST" && p === "/v1/appStoreVersions") { verState = "PREPARE_FOR_SUBMISSION"; return send(res, 201, { data: { id: "ver1" } }); }
      if (m === "GET" && p === "/v1/appStoreVersions/ver1/appStoreVersionLocalizations")
        return send(res, 200, { data: [{ id: "loc-en", attributes: { locale: "en-US" } }, { id: "loc-de", attributes: { locale: "de-DE" } }] });
      if (m === "PATCH" && p.startsWith("/v1/appStoreVersionLocalizations/")) return send(res, 200, { data: {} });
      if (m === "PATCH" && p === "/v1/appStoreVersions/ver1/relationships/build") return send(res, 204);
      if (m === "GET" && p === "/v1/reviewSubmissions") return send(res, 200, { data: opts.openSub ? [{ id: "sub1" }] : [] });
      if (m === "POST" && p === "/v1/reviewSubmissions") return send(res, 201, { data: { id: "sub1" } });
      if (m === "GET" && p === "/v1/reviewSubmissions/sub1/items") return send(res, 200, { data: opts.itemThere ? [{ relationships: { appStoreVersion: { data: { id: "ver1" } } } }] : [] });
      if (m === "POST" && p === "/v1/reviewSubmissionItems") return opts.failItem
        ? send(res, 409, { errors: [{ detail: "This resource cannot be reviewed, please check associated errors to see why." }] })
        : send(res, 201, { data: { id: "item1" } });
      if (m === "PATCH" && p === "/v1/reviewSubmissions/sub1") return send(res, 200, { data: { id: "sub1" } });
      send(res, 404, { errors: [{ detail: "unbekannt: " + m + " " + p }] });
    });
  });
  return new Promise(r => srv.listen(0, () => r({ srv, calls, port: srv.address().port })));
}

function run(port) {
  return new Promise(r => {
    const c = spawn(process.execPath, [path.join(__dirname, "..", "app", "apple-einreichen.js")], {
      env: { ...process.env, ASC_BASE: "http://127.0.0.1:" + port, ASC_POLL_MS: "20", ASC_WAIT_MAX_MS: "5000",
        APPLE_API_KEY_ID: "TESTKEY123", APPLE_API_ISSUER_ID: "issuer-test", APPLE_API_KEY_P8: P8, ASC_VERSION: "1.1", ASC_BUILD: "42" },
    });
    let out = "";
    c.stdout.on("data", d => out += d); c.stderr.on("data", d => out += d);
    c.on("close", code => r({ code, out }));
  });
}
const seq = calls => calls.map(c => c.m + " " + c.p).filter(s => !s.startsWith("GET /v1/builds"));

(async () => {
  // 1. Neue Version: anlegen, Text, Build, einreichen
  let f = await fakeApple({ processingPolls: 2 });
  let r = await run(f.port); f.srv.close();
  check(r.code === 0, "Neue Version: Skript endet ohne Fehler");
  const s = seq(f.calls);
  const want = ["GET /v1/apps", "GET /v1/reviewSubmissions", "GET /v1/apps/app1/appStoreVersions", "POST /v1/appStoreVersions",
    "GET /v1/appStoreVersions/ver1/appStoreVersionLocalizations", "PATCH /v1/appStoreVersionLocalizations/loc-en",
    "PATCH /v1/appStoreVersionLocalizations/loc-de", "PATCH /v1/appStoreVersions/ver1/relationships/build",
    "GET /v1/reviewSubmissions", "POST /v1/reviewSubmissions", "GET /v1/reviewSubmissions/sub1/items",
    "POST /v1/reviewSubmissionItems", "PATCH /v1/reviewSubmissions/sub1"];
  check(JSON.stringify(s) === JSON.stringify(want), "Neue Version: Aufrufe in der richtigen Reihenfolge" + (JSON.stringify(s) === JSON.stringify(want) ? "" : "\n     " + s.join("\n     ")));
  check(f.calls.filter(c => c.p === "/v1/builds").length === 3, "Wartet, bis der Build fertig verarbeitet ist (2× in Arbeit, dann fertig)");
  const bq = f.calls.find(c => c.p === "/v1/builds").q;
  check(bq["filter[version]"] === "42" && bq["filter[preReleaseVersion.version]"] === "1.1", "Sucht den Build über Build-Nummer und Version");
  const create = f.calls.find(c => c.m === "POST" && c.p === "/v1/appStoreVersions").body.data.attributes;
  check(create.versionString === "1.1" && create.platform === "IOS", "Legt Version 1.1 für iOS an");
  const de = f.calls.find(c => c.p === "/v1/appStoreVersionLocalizations/loc-de").body.data.attributes.whatsNew;
  check(de && de.length > 20 && /[äöüÄÖÜ]|Version|Joker|Arena/.test(de), "„Neu in dieser Version“ auf Deutsch aus store/texte/de/neu.txt");
  check(f.calls.find(c => c.p === "/v1/reviewSubmissions/sub1" && c.m === "PATCH").body.data.attributes.submitted === true, "Reicht zur Prüfung ein (submitted: true)");
  // Anmelde-Token wie von Apple verlangt
  const tok = f.calls[0].auth.replace("Bearer ", "").split(".");
  const head = JSON.parse(Buffer.from(tok[0], "base64url")), pay = JSON.parse(Buffer.from(tok[1], "base64url"));
  check(head.alg === "ES256" && head.kid === "TESTKEY123" && head.typ === "JWT", "Token-Kopf: ES256, Schlüssel-ID, JWT");
  check(pay.iss === "issuer-test" && pay.aud === "appstoreconnect-v1" && pay.exp - pay.iat <= 1200, "Token-Inhalt: Issuer, Zielgruppe, höchstens 20 Minuten gültig");
  check(crypto.verify("sha256", Buffer.from(tok[0] + "." + tok[1]), { key: publicKey, dsaEncoding: "ieee-p1363" }, Buffer.from(tok[2], "base64url")), "Token-Signatur ist gültig");

  // 2. Version gerade in Prüfung: nichts ändern
  f = await fakeApple({ verState: "WAITING_FOR_REVIEW" });
  r = await run(f.port); f.srv.close();
  check(r.code === 0 && f.calls.every(c => c.m === "GET") && /geprüft/.test(r.out), "Version in Prüfung: nichts geändert, Hinweis im Protokoll");

  // 3. Version schon im Store
  f = await fakeApple({ verState: "READY_FOR_SALE" });
  r = await run(f.port); f.srv.close();
  check(r.code === 0 && f.calls.every(c => c.m === "GET") && /version\.txt hochzählen/.test(r.out), "Version schon im Store: übersprungen, Hinweis „store/version.txt hochzählen“");

  // 4. Von Apple abgelehnt: nichts automatisch neu einreichen
  f = await fakeApple({ verState: "REJECTED" });
  r = await run(f.port); f.srv.close();
  check(r.code === 0 && f.calls.every(c => c.m === "GET") && /abgelehnt/.test(r.out), "Von Apple abgelehnt: nichts geändert, Hinweis „Nachricht lesen“");

  // 5. Selbst zurückgezogene Version, offene Einreichung mit der Version schon drin: nicht doppelt hinzufügen
  f = await fakeApple({ verState: "DEVELOPER_REJECTED", openSub: true, itemThere: true });
  r = await run(f.port); f.srv.close();
  const s4 = seq(f.calls);
  check(r.code === 0 && !s4.includes("POST /v1/appStoreVersions") && !s4.includes("POST /v1/reviewSubmissions") && !s4.includes("POST /v1/reviewSubmissionItems") && s4.includes("PATCH /v1/reviewSubmissions/sub1"),
    "Zurückgezogene Version: offene Einreichung wiederverwendet, nichts doppelt angelegt");

  // 6. Einreichen scheitert: selbst angelegte Einreichung wird zurückgezogen
  f = await fakeApple({ verState: "PREPARE_FOR_SUBMISSION", failItem: true });
  r = await run(f.port); f.srv.close();
  const cancel = f.calls.find(c => c.m === "PATCH" && c.p === "/v1/reviewSubmissions/sub1");
  check(r.code === 1 && cancel && cancel.body.data.attributes.canceled === true && /cannot be reviewed/.test(r.out), "Einreichen scheitert: Exit 1, leere Einreichung zurückgezogen");

  // 7. Leere offene Einreichung von früher wird aufgeräumt, auch wenn sonst nichts zu tun ist
  f = await fakeApple({ verState: "REJECTED", openSub: true });
  r = await run(f.port); f.srv.close();
  const c7 = f.calls.find(c => c.m === "PATCH" && c.p === "/v1/reviewSubmissions/sub1");
  check(r.code === 0 && c7 && c7.body.data.attributes.canceled === true && /aufgeräumt/.test(r.out), "Leere Einreichung von früher wird zurückgezogen");

  // 8. Fehler von Apple wird gemeldet
  f = await fakeApple({ verState: "PREPARE_FOR_SUBMISSION" });
  f.srv.removeAllListeners("request");
  f.srv.on("request", (req, res) => { res.writeHead(401, { "Content-Type": "application/json" }); res.end(JSON.stringify({ errors: [{ detail: "Authentication credentials are missing or invalid." }] })); });
  r = await run(f.port); f.srv.close();
  check(r.code === 1 && /Authentication credentials/.test(r.out), "Fehler von Apple: Exit 1 mit Apples Fehlertext");

  console.log(fehler ? `\n${fehler} FEHLER` : "\nAlle Prüfungen bestanden");
  process.exit(fehler ? 1 : 0);
})();
