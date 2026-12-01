// Prüft die Übersetzungen ohne Browser: jeder Text in allen Sprachen, gleiche Platzhalter, und kein deutscher Text
// mehr außerhalb der Übersetzungsliste (Programmteil und feste Texte der Seite).
// Aufruf: node tests/i18n.test.js        (mit --liste: alle Fundstellen ausgeben)
"use strict";
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let failed = 0;
const check = (ok, msg) => { console.log(`${ok ? "OK  " : "FAIL"} ${msg}`); if (!ok) failed++; };

// typisch deutsche Zeichen und Wörter (ohne Wörter, die es auch im Englischen gibt, wie „die“, „in“, „an“)
const GERMAN = /[äöüÄÖÜß]|\b(der|das|und|nicht|ist|du|dich|dir|dein|deine|deinen|Runde|Runden|Spiel|Spieler|Gegner|gewinnt|gewonnen|verloren|Freund|Sterne?|Stufe|Leben|Nochmal|Weiter|Zurück|Fertig|Verbinde|Warte|wird|mit|für|auf|ein|eine|einen|kein|keine|oder|zum|zur|Aufgabe|Aufgaben|Erfolg|Tag|Tage|Sekunden|Wurm|Würmer|Lenkung|Unentschieden|gegen|bist|ihr|euch|Klassisch|Karussell|Portale|Minze|Bonbon|Regenbogen|Galaxie|Feuerwerk|Ozean|Diamant|Geist|Schere|Mauer|Schild|Bombe|Riese|Zwillinge|Futter|Futterjagd|Turnier|Regeln|Ziele|Spielen|Spielarten|Wand|gefahren|Kreis|Vorlage|Raupe|Roboter|Biene|Einhorn|Lavawurm|Eiskristall|Smaragddrache|Abbrechen|Beitreten|Revanche|einladen|teilen|kopiert|gespeichert|Bosse|Bosswurm|Stern|Heute|erstellt|Rekorde|Erfolge|Lenkart|Musik|Töne|abholen|Abholen|Verstanden|Sprache)\b/;

/** Sehr einfacher Zerleger: liefert alle Text-Stücke aus JavaScript-Code (ohne Kommentare) mit Zeilennummer */
function jsStrings(code, line0) {
  const out = []; let i = 0, line = line0;
  const push = (s, l) => out.push({ s, line: l });
  const regexOk = () => { let k = i - 1; while (k >= 0 && /\s/.test(code[k])) k--; return k < 0 || /[(,=:[!&|?{};+\-*%<>~^]/.test(code[k]) || /\breturn$/.test(code.slice(Math.max(0, k - 6), k + 1)); };
  function readTemplate() {                                   // bei `: bis zum schließenden `, ${…} wird rekursiv gelesen
    let buf = "", l = line; i++;
    while (i < code.length && code[i] !== "`") {
      if (code[i] === "\\") { buf += code[i + 1]; i += 2; continue; }
      if (code[i] === "$" && code[i + 1] === "{") { buf += "{…}"; i += 2; let depth = 1;
        const start = i; while (i < code.length && depth) { const c = code[i];
          if (c === "{") depth++; else if (c === "}") { depth--; if (!depth) break; }
          else if (c === "'" || c === '"') { const q = c; i++; let s = ""; while (i < code.length && code[i] !== q) { if (code[i] === "\\") i++; s += code[i]; i++; } push(s, line); }
          else if (c === "`") { readTemplate(); continue; }
          else if (c === "\n") line++;
          i++; }
        i++; continue; }
      if (code[i] === "\n") line++;
      buf += code[i]; i++;
    }
    i++; push(buf, l);
  }
  while (i < code.length) {
    const c = code[i], d = code[i + 1];
    if (c === "\n") { line++; i++; continue; }
    if (c === "/" && d === "/") { while (i < code.length && code[i] !== "\n") i++; continue; }
    if (c === "/" && d === "*") { const e = code.indexOf("*/", i + 2); line += (code.slice(i, e).match(/\n/g) || []).length; i = e + 2; continue; }
    if (c === "'" || c === '"') { const q = c, l = line; i++; let s = ""; while (i < code.length && code[i] !== q) { if (code[i] === "\\") { s += code[i + 1]; i += 2; continue; } s += code[i]; i++; } i++; push(s, l); continue; }
    if (c === "`") { readTemplate(); continue; }
    if (c === "/" && regexOk()) { i++; let cls = false; while (i < code.length && (code[i] !== "/" || cls)) { if (code[i] === "\\") i++; else if (code[i] === "[") cls = true; else if (code[i] === "]") cls = false; i++; } i++; continue; }
    i++;
  }
  return out;
}
const lineOf = idx => html.slice(0, idx).split("\n").length;

// ---- Übersetzungsliste laden ----
const a = html.indexOf("/* TEXTE-START"), b = html.indexOf("/* TEXTE-END */");
check(a > 0 && b > a, "Übersetzungsliste mit den Markern TEXTE-START und TEXTE-END gefunden");
if (a < 0 || b < 0) process.exit(1);
const { TEXTE } = new Function(html.slice(a, b) + ";return { TEXTE };")();
const langs = Object.keys(TEXTE);
check(langs.includes("en") && langs.includes("de"), `Sprachen: ${langs.join(", ")}`);
const keys = Object.keys(TEXTE.en);
const holes = [];
for (const L of langs) for (const k of new Set([...keys, ...Object.keys(TEXTE[L])])) {
  const en = TEXTE.en[k], x = TEXTE[L][k];
  if (x == null || en == null) { holes.push(`${L}:${k} fehlt`); continue; }
  const ph = s => (String(s).match(/\{\w+\}/g) || []).sort().join();
  if (ph(en) !== ph(x)) holes.push(`${L}:${k} Platzhalter ${ph(x)} statt ${ph(en)}`);
}
check(holes.length === 0, `${keys.length} Texte, alle in jeder Sprache mit gleichen Platzhaltern${holes.length ? ": " + holes.slice(0, 10).join("; ") : ""}`);
const enGerman = keys.filter(k => GERMAN.test(String(TEXTE.en[k]).replace(/<[^>]+>/g, " ")));
check(enGerman.length === 0, `Englische Texte ohne deutsche Wörter${enGerman.length ? ": " + enGerman.slice(0, 10).join(", ") : ""}`);

// ---- Programmteil außerhalb der Liste (und außerhalb der Simulation) ----
const sA = html.indexOf("<script>") + 8, sB = html.indexOf("</script>");
const simA = html.indexOf("/* SIM-START"), simB = html.indexOf("/* SIM-END */");
const parts = [[sA, simA], [simB, a], [b, sB]];
const found = [];
for (const [p, q] of parts) for (const { s, line } of jsStrings(html.slice(p, q), lineOf(p))) if (GERMAN.test(s)) found.push(`Zeile ${line}: ${s.slice(0, 70)}`);
// feste Texte der Seite (HTML ohne Skript)
const body = html.slice(html.indexOf("<body>"), html.indexOf("<script>"));
for (const m of body.matchAll(/>([^<>]+)</g)) if (GERMAN.test(m[1])) found.push(`Zeile ${lineOf(html.indexOf("<body>") + m.index)} (Seite): ${m[1].trim().slice(0, 70)}`);
for (const m of body.matchAll(/(?:placeholder|aria-label|title)="([^"]+)"/g)) if (GERMAN.test(m[1])) found.push(`Zeile ${lineOf(html.indexOf("<body>") + m.index)} (Attribut): ${m[1]}`);
if (process.argv.includes("--liste")) console.log(found.join("\n"));
check(found.length === 0, `Kein deutscher Text außerhalb der Übersetzungsliste${found.length ? ` (${found.length} Stellen, z. B. ${found.slice(0, 5).join(" | ")})` : ""}`);

console.log(failed ? `\n${failed} Prüfung(en) fehlgeschlagen` : "\nAlle Prüfungen bestanden");
process.exit(failed ? 1 : 0);
