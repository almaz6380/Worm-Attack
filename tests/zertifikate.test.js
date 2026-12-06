// Prüft app/apple-zertifikate.js gegen eine nachgestellte App Store Connect API (ohne Internet, ohne echten Schlüssel):
// Nur Entwickler-Zertifikate, die während des Baus neu dazukamen, werden widerrufen.
// Aufruf: node tests/zertifikate.test.js
"use strict";
const http = require("http");
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");

let fehler = 0;
const ok = (b, msg) => { if (b) console.log("OK   " + msg); else { fehler++; console.log("FEHL " + msg); } };

const { privateKey, publicKey } = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
const P8 = privateKey.export({ type: "pkcs8", format: "pem" });
const cert = (id, typ) => ({ type: "certificates", id, attributes: { certificateType: typ, name: "Test " + id } });

/** Nachgestellte Schnittstelle; certs = aktuelle Liste (seitenweise zu je 2), deleted = gelöschte IDs */
function server(state) {
  return new Promise(res => {
    const s = http.createServer((req, rsp) => {
      const tok = (req.headers.authorization || "").replace("Bearer ", "").split(".");
      const sigOk = tok.length === 3 && crypto.verify("sha256", Buffer.from(tok[0] + "." + tok[1]), { key: publicKey, dsaEncoding: "ieee-p1363" }, Buffer.from(tok[2], "base64url"));
      if (!sigOk) { rsp.writeHead(401); return rsp.end('{"errors":[{"detail":"bad token"}]}'); }
      const u = new URL(req.url, "http://x");
      if (req.method === "GET" && u.pathname === "/v1/certificates") {
        const page = +(u.searchParams.get("page") || 0), per = 2;
        const data = state.certs.slice(page * per, page * per + per);
        const more = (page + 1) * per < state.certs.length;
        rsp.writeHead(200, { "Content-Type": "application/json" });
        return rsp.end(JSON.stringify({ data, links: more ? { next: `http://127.0.0.1:${s.address().port}/v1/certificates?limit=200&page=${page + 1}` } : {} }));
      }
      const m = /^\/v1\/certificates\/(.+)$/.exec(u.pathname);
      if (req.method === "DELETE" && m) {
        state.deleted.push(m[1]); state.certs = state.certs.filter(c => c.id !== m[1]);
        rsp.writeHead(204); return rsp.end();
      }
      rsp.writeHead(404); rsp.end('{"errors":[{"detail":"unbekannt"}]}');
    }).listen(0, "127.0.0.1", () => res(s));
  });
}

function run(cmd, port, file) {
  return new Promise(res => {
    const c = spawn(process.execPath, [path.join(__dirname, "..", "app", "apple-zertifikate.js"), cmd], {
      env: { ...process.env, ASC_BASE: `http://127.0.0.1:${port}`, APPLE_API_KEY_ID: "TESTKEY", APPLE_API_ISSUER_ID: "issuer", APPLE_API_KEY_P8: P8, ZERT_DATEI: file },
    });
    let out = ""; c.stdout.on("data", d => out += d); c.stderr.on("data", d => out += d);
    c.on("close", code => res({ code, out }));
  });
}

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "zert-"));
  // Fall 1: vorher 3 (darunter ein fremdes Entwickler-Zertifikat), nachher +1 Entwicklung, +1 Verteilung
  const st = { certs: [cert("a", "DISTRIBUTION"), cert("b", "DEVELOPMENT"), cert("c", "IOS_DISTRIBUTION")], deleted: [] };
  const s = await server(st), port = s.address().port, file = path.join(tmp, "vorher.json");
  let r = await run("merken", port, file);
  ok(r.code === 0 && /3 vorhandene Zertifikate gemerkt/.test(r.out), "merken: alle Seiten gelesen (3 Zertifikate)");
  st.certs.push(cert("neu1", "DEVELOPMENT"), cert("neu2", "DISTRIBUTION"));
  r = await run("aufraeumen", port, file);
  ok(r.code === 0 && st.deleted.join() === "neu1", `aufräumen: nur das neue Entwickler-Zertifikat widerrufen (${st.deleted.join() || "keins"})`);
  ok(st.certs.some(c => c.id === "b") && st.certs.some(c => c.id === "neu2"), "Altes fremdes Entwickler-Zertifikat und neues Verteilungs-Zertifikat bleiben");
  ok(/widerrufen \(neu1, DEVELOPMENT\)/.test(r.out), "Protokoll nennt das widerrufene Zertifikat");
  // Fall 2: nichts Neues
  r = await run("aufraeumen", port, file);
  ok(r.code === 0 && st.deleted.length === 1 && /nichts aufzuräumen/.test(r.out), "Zweiter Durchlauf: nichts mehr zu tun");
  // Fall 3: Merkliste fehlt → nichts löschen
  st.certs.push(cert("neu3", "IOS_DEVELOPMENT"));
  r = await run("aufraeumen", port, path.join(tmp, "gibtsnicht.json"));
  ok(r.code === 0 && !st.deleted.includes("neu3") && /Keine Merkliste/.test(r.out), "Ohne Merkliste wird nichts gelöscht");
  // Fall 4: Schnittstelle nicht erreichbar → nur Warnung, Exit 0
  s.close();
  r = await run("merken", port, path.join(tmp, "x.json"));
  ok(r.code === 0 && /Warnung/.test(r.out), "Fehler stoppen den Bau nicht (Exit 0 mit Warnung)");
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`\n${fehler ? "FEHLER: " + fehler : "Alle Prüfungen bestanden"}`);
  process.exit(fehler ? 1 : 0);
})();
