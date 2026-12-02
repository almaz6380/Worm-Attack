// Prüft die Ergänzungen, die nur in der App (Capacitor) greifen, mit einer nachgestellten App-Umgebung:
// Vibration über Haptics, Clip teilen über Filesystem + Share, Android-Zurück-Taste, kein Service-Worker.
// Aufruf: python3 -m http.server 8766 &   dann   node tests/app.test.js
"use strict";
const { chromium, devices } = require("playwright");
const URL = process.env.SD_URL || "http://localhost:8766/";
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices["iPhone 13"], locale: "de-DE", serviceWorkers: "allow" });
  await ctx.addInitScript(() => {
    window.__calls = [];
    const rec = (p, m) => (...a) => { window.__calls.push(p + "." + m); return Promise.resolve(m === "writeFile" ? { uri: "file:///cache/clip.mp4" } : {}); };
    const listeners = {};
    window.Capacitor = { isNativePlatform: () => true, Plugins: {
      Haptics: { impact: rec("Haptics", "impact"), vibrate: rec("Haptics", "vibrate") },
      Filesystem: { writeFile: rec("Filesystem", "writeFile") }, Share: { share: rec("Share", "share") },
      App: { addListener: (ev, f) => { listeners[ev] = f; }, exitApp: rec("App", "exitApp") } } };
    window.__back = () => listeners.backButton && listeners.backButton();
    localStorage.setItem("sd_tut", "true"); localStorage.setItem("sd_first", "true");
  });
  const p = await ctx.newPage(); p.on("dialog", d => d.accept());
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  let failed = 0; const check = (ok, msg) => { console.log(`${ok ? "OK  " : "FAIL"} ${msg}`); if (!ok) failed++; };
  await p.goto(URL + "?tag=2026-03-10");
  await p.waitForTimeout(800);
  if (await p.isVisible("#giftPanel")) await p.click("#giftTake");
  check(!(await p.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.controller)) && (await p.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)) === 0, "In der App wird kein Service-Worker angemeldet");
  // Zurück-Taste im Menü: offenes Fenster schließen, danach App beenden
  await p.click("#helpBtn"); await p.evaluate(() => window.__back());
  check(await p.isVisible("#menuPanel"), "Zurück-Taste schließt das Regeln-Fenster");
  await p.evaluate(() => window.__back());
  check((await p.evaluate(() => window.__calls)).includes("App.exitApp"), "Zurück-Taste im Menü beendet die App");
  // Im Spiel: Zurück-Taste = Pause, nochmal = weiter; Crash vibriert über Haptics
  await p.click("#soloBtn");
  await p.waitForFunction(() => SD.app.match.phase === "play", null, { timeout: 8000 });
  await p.evaluate(() => window.__back());
  check(await p.evaluate(() => SD.app.paused), "Zurück-Taste im Spiel pausiert");
  await p.evaluate(() => window.__back());
  check(!(await p.evaluate(() => SD.app.paused)), "Nochmal Zurück: weiter");
  await p.evaluate(() => { const o = SD.app.match.sim.snakes[0]; o.x = 0.99; o.y = 0; });
  await p.waitForFunction(() => SD.app.match.phase === "end", null, { timeout: 5000 });
  await p.waitForTimeout(200);
  check((await p.evaluate(() => window.__calls)).some(c => c.startsWith("Haptics.")), `Crash vibriert über die App (${(await p.evaluate(() => window.__calls)).filter(c => c.startsWith("Haptics")).join(", ")})`);
  // Clip teilen über das Teilen-Menü des Handys
  await p.evaluate(() => { SD.clip.blob = new Blob([new Uint8Array(2000)], { type: "video/mp4" }); SD.app.endShown = true; });
  await p.evaluate(() => document.getElementById("clipBtn").click());
  await p.waitForTimeout(300);
  const c = await p.evaluate(() => window.__calls);
  check(c.includes("Filesystem.writeFile") && c.includes("Share.share"), "Clip wird als Datei abgelegt und über das Teilen-Menü angeboten");
  check(errs.length === 0, `Keine Fehler${errs.length ? ": " + errs.join("; ") : ""}`);
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
