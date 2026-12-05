// Prüft die Ergänzungen, die nur in der App (Capacitor) greifen, mit einer nachgestellten App-Umgebung:
// Vibration über Haptics, Clip teilen über Filesystem + Share, Android-Zurück-Taste, kein Service-Worker,
// Werbung über eine AdMob-Attrappe (Einwilligung, Belohnungs-Video mit Tageslimit, Vollbild-Takt, Ausnahmen).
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
    const ok = (p, m, v) => (...a) => { window.__calls.push(p + "." + m); return Promise.resolve(v); };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", Plugins: {
      AdMob: { requestConsentInfo: ok("AdMob", "requestConsentInfo", { status: "REQUIRED", isConsentFormAvailable: true, canRequestAds: false }),
        showConsentForm: ok("AdMob", "showConsentForm", { status: "OBTAINED", canRequestAds: true }),
        requestTrackingAuthorization: ok("AdMob", "requestTrackingAuthorization"), initialize: ok("AdMob", "initialize"),
        prepareRewardVideoAd: (o) => { window.__calls.push("AdMob.prepareReward:" + o.adId); return Promise.resolve({}); },
        prepareInterstitial: (o) => { window.__calls.push("AdMob.prepareFull:" + o.adId); return Promise.resolve({}); },
        showRewardVideoAd: ok("AdMob", "showRewardVideoAd", { type: "coins", amount: 1 }),
        showInterstitial: ok("AdMob", "showInterstitial"), showPrivacyOptionsForm: ok("AdMob", "showPrivacyOptionsForm") },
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
  // Werbung: Einwilligung zuerst, dann Tracking-Frage (iPhone), dann Start und Laden mit iPhone-Kennungen
  await p.waitForFunction(() => SD.ad.ready && SD.ad.rewardLoaded, null, { timeout: 4000 }).catch(() => {});
  const ac = (await p.evaluate(() => window.__calls)).filter(x => x.startsWith("AdMob"));
  const iC = ac.indexOf("AdMob.showConsentForm"), iT = ac.indexOf("AdMob.requestTrackingAuthorization"), iI = ac.indexOf("AdMob.initialize");
  check(ac[0] === "AdMob.requestConsentInfo" && iC > 0 && iT > iC && iI > iT, `Werbung startet erst nach Einwilligung und Tracking-Frage (${ac.slice(0, 4).join(" → ")})`);
  const ids = await p.evaluate(() => SD.ADS.ios);
  check(ac.includes("AdMob.prepareReward:" + ids.reward) && ac.includes("AdMob.prepareFull:" + ids.full), "Belohnungs- und Vollbild-Werbung mit den iPhone-Kennungen geladen");
  check(await p.isVisible("#rewardBtn") && /3/.test(await p.textContent("#rewardBtn")), `Menü zeigt den Video-Knopf: „${await p.textContent("#rewardBtn")}“`);
  const st0 = await p.evaluate(() => SD.goals.stars());
  for (let k = 0; k < 3; k++) { await p.click("#rewardBtn"); await p.waitForFunction(n => SD.goals.stars() === n, st0 + k + 1, { timeout: 3000 }).catch(() => {}); await p.waitForTimeout(100); }
  check(await p.evaluate(() => SD.goals.stars()) === st0 + 3, `Drei Videos geben drei Sterne (${st0} → ${await p.evaluate(() => SD.goals.stars())})`);
  check(!(await p.isVisible("#rewardBtn")) && (await p.evaluate(() => JSON.parse(localStorage.getItem("sd_reward")).n)) === 3, "Nach 3 Videos am Tag ist der Knopf weg (sd_reward)");
  check(await p.evaluate(async () => !(await SD.watchReward())), "Ein viertes Video gibt es heute nicht");
  // Vollbild-Werbung: nur jedes 3. Spiel gegen den Computer, mit Mindestabstand, nie in Übung, Anfänger-Duell, online, zu zweit
  const full = await p.evaluate(() => {
    const A = SD.app, out = [];
    const t = (mode, kind, beg) => { A.mode = mode; A.kind = kind; A.beginner = beg; return SD.adAfterGame(); };
    out.push(t("solo", "uebung", false), t("solo", "duell", true), t("host", "duell", false), t("guest", "duell", false), t("duo", "duell", false));
    out.push(t("solo", "duell", false), t("solo", "boss", false), t("solo", "duell", false));            // 1., 2., 3. Spiel
    SD.ad.fullLoaded = true;
    out.push(t("solo", "duell", false), t("solo", "duell", false), t("solo", "duell", false));            // 3 weitere, aber zu früh
    A.mode = "menu"; A.kind = "duell"; A.beginner = false;
    return out;
  });
  check(full.slice(0, 5).every(x => !x), "Keine Vollbild-Werbung in Übung, Anfänger-Duell, online und zu zweit");
  check(!full[5] && !full[6] && full[7], `Vollbild-Werbung erst nach dem 3. Spiel (${full.slice(5, 8).join(", ")})`);
  check(full.slice(8).every(x => !x), "Danach frühestens nach 3 Minuten wieder");
  await p.waitForTimeout(1100);
  check((await p.evaluate(() => window.__calls)).includes("AdMob.showInterstitial"), "Vollbild-Werbung wird angezeigt");
  await p.click("#helpBtn");
  check(await p.isVisible("#adPrivBtn"), "Regeln-Fenster hat den Knopf „Werbe-Einstellungen“");
  await p.click("#adPrivBtn"); await p.waitForTimeout(100);
  check((await p.evaluate(() => window.__calls)).includes("AdMob.showPrivacyOptionsForm"), "Werbe-Einstellungen öffnen Googles Fenster");
  const pl = await p.evaluate(() => ({ h: document.getElementById("privacyLink").href, t: document.getElementById("privacyLink").target }));
  check(pl.h.startsWith("https://almaz6380.github.io/Worm-Attack/datenschutz.html") && pl.t === "_blank", "Datenschutz öffnet in der App im Browser des Handys (dort scrollbar)");
  await p.click("#helpClose");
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
  // Im Browser (ohne App): keine Werbung, kein Video-Knopf, keine Werbe-Einstellungen
  const web = await browser.newContext({ ...devices["iPhone 13"], locale: "de-DE" });
  await web.addInitScript(() => { localStorage.setItem("sd_tut", "true"); });
  const w = await web.newPage(); await w.goto(URL + "?tag=2026-03-10"); await w.waitForTimeout(800);
  if (await w.isVisible("#giftPanel")) await w.click("#giftTake");
  check(!(await w.isVisible("#rewardBtn")) && !(await w.evaluate(() => SD.ad.ready)) && (await w.evaluate(() => document.getElementById("adPrivBtn").classList.contains("hidden"))), "Im Browser: keine Werbung, kein Video-Knopf, keine Werbe-Einstellungen");
  check(await w.evaluate(() => !SD.adAfterGame()), "Im Browser: nie Vollbild-Werbung");
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
