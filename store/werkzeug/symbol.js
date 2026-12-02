// Zeichnet das App-Symbol (eingerollter Wurm mit Gesicht, Farben wie der Schriftzug) und speichert alle Größen.
// Aufruf: node store/werkzeug/symbol.js   (braucht Playwright, keine Internetverbindung)
"use strict";
const path = require("path"), fs = require("fs");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "..", "..");

/* läuft im Browser: zeichnet das Symbol auf eine Leinwand der Größe n.
   teile: "alles" (Hintergrund + Wurm), "vorne" (nur Wurm, durchsichtig), "hinten" (nur Hintergrund)
   inhalt: Anteil der Fläche, den der Wurm einnimmt (für Android-Ränder kleiner) */
function zeichne(n, teile, inhalt) {
  const c = document.createElement("canvas"); c.width = c.height = n;
  const g = c.getContext("2d"), s = n / 1024;
  if (teile === "start") { g.fillStyle = "#05060a"; g.fillRect(0, 0, n, n); }   // Startbild: einfarbig, damit die Dateien klein bleiben
  else if (teile !== "vorne") {
    const bg = g.createRadialGradient(n * 0.5, n * 0.42, n * 0.05, n * 0.5, n * 0.5, n * 0.75);
    bg.addColorStop(0, "#2a2f6e"); bg.addColorStop(0.55, "#141633"); bg.addColorStop(1, "#07080f");
    g.fillStyle = bg; g.fillRect(0, 0, n, n);
    g.fillStyle = "#ffffff";                                         // ein paar Sterne
    const st = [[0.12, 0.18, 3], [0.82, 0.12, 4], [0.9, 0.62, 3], [0.18, 0.84, 4], [0.7, 0.9, 3], [0.06, 0.5, 2.5], [0.55, 0.06, 2.5]];
    for (const [x, y, r] of st) { g.globalAlpha = 0.55; g.beginPath(); g.arc(x * n, y * n, r * s, 0, 7); g.fill(); }
    g.globalAlpha = 1;
  }
  if (teile === "hinten") return c.toDataURL("image/png");
  g.save(); g.translate(n / 2, n / 2); g.scale(inhalt, inhalt); g.translate(-n / 2, -n / 2);
  const mix = (a, b, t) => { const p = [1, 3, 5].map(k => parseInt(a.slice(k, k + 2), 16)), q = [1, 3, 5].map(k => parseInt(b.slice(k, k + 2), 16));
    return "#" + p.map((v, k) => Math.round(v + (q[k] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const farbe = t => (t < 0.5 ? mix("#ff5a8a", "#ffd34d", t * 2) : mix("#ffd34d", "#2ee6d6", (t - 0.5) * 2));
  // Spirale vom Schwanz (innen) zum Kopf (außen oben rechts)
  const pts = [], N = 34;
  for (let k = 0; k < N; k++) {
    const t = k / (N - 1), a = -0.6 + t * Math.PI * 2.05, r = (120 + t * 230) * s;
    pts.push([n * 0.5 + Math.cos(a) * r * 0.95 - 48 * s, n * 0.56 + Math.sin(a) * r * 0.85]);
  }
  for (let k = 0; k < N; k++) {                                     // Glieder vom Schwanz zum Kopf, mit Glanz und Rand
    const t = k / (N - 1), [x, y] = pts[k], r = (34 + t * 40) * s, col = farbe(t);
    g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.arc(x + 6 * s, y + 10 * s, r, 0, 7); g.fill();
    g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    const sh = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    sh.addColorStop(0, "rgba(255,255,255,0.7)"); sh.addColorStop(0.35, "rgba(255,255,255,0.1)"); sh.addColorStop(1, "rgba(0,0,0,0.35)");
    g.fillStyle = sh; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.strokeStyle = "rgba(0,0,0,0.4)"; g.lineWidth = 4 * s; g.stroke();
  }
  // Kopf: groß, mit Augen und Lächeln, schaut nach rechts oben
  const [hx, hy] = pts[N - 1], [px, py] = pts[N - 2], dir = Math.atan2(hy - py, hx - px), R = 118 * s;
  g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.arc(hx + 8 * s, hy + 14 * s, R, 0, 7); g.fill();
  const hg = g.createRadialGradient(hx - R * 0.35, hy - R * 0.45, R * 0.1, hx, hy, R);
  hg.addColorStop(0, "#c8fff8"); hg.addColorStop(0.45, "#2ee6d6"); hg.addColorStop(1, "#0f8f86");
  g.fillStyle = hg; g.beginPath(); g.arc(hx, hy, R, 0, 7); g.fill();
  g.strokeStyle = "#ffffff"; g.lineWidth = 9 * s; g.stroke();
  const cos = Math.cos(dir), sin = Math.sin(dir);
  for (const side of [-1, 1]) {
    const ex = hx + cos * R * 0.25 - sin * side * R * 0.45, ey = hy + sin * R * 0.25 + cos * side * R * 0.45, er = R * 0.36;
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(ex, ey, er, 0, 7); g.fill();
    g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 4 * s; g.stroke();
    const qx = ex + cos * er * 0.35, qy = ey + sin * er * 0.35;
    g.fillStyle = "#0b0c12"; g.beginPath(); g.arc(qx, qy, er * 0.56, 0, 7); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(qx - er * 0.2, qy - er * 0.22, er * 0.18, 0, 7); g.fill();
  }
  g.strokeStyle = "#0b3a36"; g.lineWidth = 10 * s; g.lineCap = "round";
  g.beginPath(); g.arc(hx + cos * R * 0.35, hy + sin * R * 0.35, R * 0.42, dir - 0.75, dir + 0.75); g.stroke();
  g.restore();
  return c.toDataURL("image/png");
}

(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.setContent("<body></body>");
  const save = async (file, n, teile = "alles", inhalt = 1) => {
    const url = await p.evaluate(([f, n, t, i]) => new Function("return " + f)()(n, t, i), [zeichne.toString(), n, teile, inhalt]);
    const out = path.join(ROOT, file); fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, Buffer.from(url.split(",")[1], "base64")); console.log("gespeichert", file, n);
  };
  await save("icons/icon-1024.png", 1024);                              // Apple, Store
  await save("icons/icon-512.png", 512);                                // Google Play
  await save("icons/icon-192.png", 192);
  await save("icons/icon-180.png", 180);                                // iPhone-Startbildschirm (Web-App)
  await save("icons/icon-maskable-512.png", 512, "alles", 0.78);        // Android schneidet rund oder eckig zu
  await save("app/assets/icon-only.png", 1024);                         // Quelle für die App-Symbole (Capacitor)
  await save("app/assets/icon-foreground.png", 1024, "vorne", 0.62);    // Android: Vordergrund mit Rand
  await save("app/assets/icon-background.png", 1024, "hinten");
  await save("app/assets/splash.png", 2732, "start", 0.32);             // Startbild der App (wird mittig zugeschnitten)
  await save("app/assets/splash-dark.png", 2732, "start", 0.32);
  await b.close();
  // Apple will beim großen Symbol keinen Durchsichtigkeits-Kanal: diese Dateien als reines RGB speichern
  require("child_process").execFileSync("python3", ["-c",
    "import sys\nfrom PIL import Image\nfor f in sys.argv[1:]:\n  Image.open(f).convert('RGB').save(f)",
    ...["icons/icon-1024.png", "icons/icon-512.png", "icons/icon-192.png", "icons/icon-180.png", "icons/icon-maskable-512.png", "app/assets/icon-only.png", "app/assets/icon-background.png", "app/assets/splash.png", "app/assets/splash-dark.png"].map(f => path.join(ROOT, f))]);
  console.log("ohne Durchsichtigkeit gespeichert");
})();
