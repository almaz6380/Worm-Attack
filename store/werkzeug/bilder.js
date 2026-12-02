// Erzeugt die Store-Bilder aus dem echten Spiel: 6 Szenen mit Überschrift, Englisch und Deutsch, in allen Größen,
// dazu das Werbebild für Google Play (1024 × 500).
// Aufruf: python3 -m http.server 8766 &   dann   node store/werkzeug/bilder.js
"use strict";
const path = require("path"), fs = require("fs");
const { chromium } = require("playwright");
const URL = process.env.SD_URL || "http://localhost:8766/";
const OUT = path.join(__dirname, "..", "bilder");

const SZENEN = [
  { id: "1-menue",   en: "Worm duels for your thumb",       de: "Wurm-Duelle für deinen Daumen" },
  { id: "2-joker",   en: "9 power-ups – every round differs", de: "9 Joker – jede Runde anders" },
  { id: "3-boss",    en: "Beat four bosses",                 de: "Besiege vier Bosse" },
  { id: "4-arenen",  en: "Black holes, ice & meteors",   de: "Schwarze Löcher, Eis, Meteoriten" },
  { id: "5-ueberleben", en: "Survive against three worms",   de: "Überlebe gegen drei Würmer" },
  { id: "6-online",  en: "Challenge your friends online",    de: "Fordere Freunde online heraus" },
];
const GROESSEN = [                                         // Name, Breite, Höhe
  ["iphone-6.7", 1290, 2796], ["ipad-13", 2048, 2732], ["android", 1080, 1920],   // Apple rechnet kleinere iPhones selbst um
];

async function szene(browser, lang, sz) {
  const ctx = await browser.newContext({ viewport: { width: 430, height: 764 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: lang === "de" ? "de-DE" : "en-US" });
  await ctx.addInitScript(l => {                            // ein Spieler mit etwas Fortschritt, ohne Geschenk und Übung
    const s = (k, v) => localStorage.setItem("sd_" + k, JSON.stringify(v));
    s("lang", l); s("tut", true); s("first", true); s("level", 6); s("wins", 9); s("stars", 14); s("skin", "galaxie"); s("owned", { galaxie: true });
    const d = new Date(); s("gift", { last: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, n: 3 });
    s("sound", { fx: false, music: false }); s("ach", { sieg1: true, stufe5: true, futter100: true }); s("name", l === "de" ? "Lea" : "Sam");
  }, lang);
  const p = await ctx.newPage();
  await p.goto(URL + (sz.id === "6-online" ? "?net=local" : ""));
  await p.waitForFunction(() => window.SD && SD.skinsReady, null, { timeout: 10000 });
  const spiel = async (setup, sekunden) => {              // Spiel starten, Computer spielt für dich, ein Stück vorspulen
    await p.evaluate(setup);
    await p.evaluate(sek => { const m = SD.app.match; m.bots[0] = new SD.Bot(9, 77); while (m.phase !== "play") m.tick();
      for (let k = 0; k < sek * 60 && !m.sim.done; k++) m.tick();
      m.events.length = 0; SD.app.particles.length = 0; SD.app.slow.until = -9; SD.app.lastPhase = m.phase;   // keine gesammelten Effekte
      SD.app.bulges = SD.app.bulges.map(() => []); }, sekunden);
    await p.waitForTimeout(700);
  };
  if (sz.id === "1-menue") { await p.evaluate(() => { SD.state.arena = "klassisch"; }); await p.waitForTimeout(3200); }
  else if (sz.id === "2-joker") {
    await spiel(() => { SD.state.arena = "klassisch"; SD.startSolo("duell"); }, 16);
    await p.evaluate(() => { const s = SD.app.match.sim, me = s.snakes[0], o = s.snakes[1]; me.shieldUntil = s.t + 6; o.slowUntil = s.t + 3;
      s.power = { x: me.x * 0.4 + 0.15, y: me.y * 0.4 - 0.1, type: "bomb" }; s.bombs.push({ owner: 0, x: o.x * 0.6, y: o.y * 0.6, at: s.t + 1.2 }); });
    await p.waitForTimeout(300);
  }
  else if (sz.id === "3-boss") await spiel(() => { SD.state.arena = "klassisch"; SD.app.boss = "riese"; SD.startSolo("boss"); }, 12);
  else if (sz.id === "4-arenen") {
    await spiel(() => { SD.state.arena = "loecher"; SD.startSolo("duell"); }, 14);
    await p.evaluate(() => { const s = SD.app.match.sim, o = s.snakes[1]; s.meteors.push({ x: o.x * 0.7, y: o.y * 0.7, at: s.t + 1.0 }); });
    await p.waitForTimeout(350);
  }
  else if (sz.id === "5-ueberleben") await spiel(() => { SD.state.arena = "karussell"; SD.startSolo("ueberleben"); }, 12);
  else if (sz.id === "6-online") { await p.click("#onlineBtn"); await p.click("#hostBtn"); await p.waitForTimeout(1500); }
  const png = await p.screenshot();
  await ctx.close();
  return png;
}

/** Bild mit Überschrift oben in der gewünschten Größe zusammensetzen (im Browser, damit Schrift und Emojis passen) */
async function rahmen(browser, png, text, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const cap = Math.round(h * 0.17), fs_ = Math.round(Math.min(w * 0.072, cap * 0.32));
  await p.setContent(`<!doctype html><html><body style="margin:0;width:${w}px;height:${h}px;overflow:hidden;
    background:radial-gradient(ellipse at 50% 0%, #2a2f6e 0%, #121433 45%, #05060a 100%);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif">
    <div style="height:${cap}px;display:flex;align-items:center;justify-content:center;padding:0 ${Math.round(w * 0.06)}px;box-sizing:border-box">
      <div style="color:#fff;font-weight:900;font-size:${fs_}px;line-height:1.15;text-align:center;text-shadow:0 4px 18px rgba(255,90,138,.45)">${text}</div></div>
    <div style="height:${h - cap}px;display:flex;align-items:flex-start;justify-content:center">
      <img src="data:image/png;base64,${png.toString("base64")}" style="height:${h - cap - Math.round(h * 0.02)}px;border-radius:${Math.round(w * 0.04)}px;box-shadow:0 10px 50px rgba(0,0,0,.6)"></div>
  </body></html>`);
  await p.waitForTimeout(200);
  const out = await p.screenshot({ clip: { x: 0, y: 0, width: w, height: h }, type: "jpeg", quality: 88 });   // JPG: beide Stores nehmen das, viel kleiner als PNG
  await ctx.close();
  return out;
}

async function werbebild(browser, lang) {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const icon = fs.readFileSync(path.join(__dirname, "..", "..", "icons", "icon-1024.png")).toString("base64");
  const sub = lang === "de" ? "Wurm-Duelle · Bosse · Online mit Freunden" : "Worm duels · Bosses · Play friends online";
  await p.setContent(`<!doctype html><html><body style="margin:0;width:1024px;height:500px;overflow:hidden;display:flex;align-items:center;gap:40px;padding:0 60px;box-sizing:border-box;
    background:radial-gradient(ellipse at 30% 40%, #2a2f6e 0%, #121433 50%, #05060a 100%);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif">
    <img src="data:image/png;base64,${icon}" style="width:330px;height:330px;border-radius:70px;box-shadow:0 10px 40px rgba(0,0,0,.6)">
    <div><div style="font-size:92px;font-weight:900;line-height:.95;background:linear-gradient(90deg,#2ee6d6,#ffd34d,#ff5a8a);-webkit-background-clip:text;color:transparent">WORM<br>ATTACK</div>
    <div style="color:#e8eaf6;font-size:30px;font-weight:800;margin-top:22px">${sub}</div></div></body></html>`);
  const out = await p.screenshot({ clip: { x: 0, y: 0, width: 1024, height: 500 }, type: "jpeg", quality: 92 });
  await ctx.close();
  return out;
}

(async () => {
  const browser = await chromium.launch();
  for (const lang of ["en", "de"]) {
    for (const sz of SZENEN) {
      const png = await szene(browser, lang, sz);
      for (const [name, w, h] of GROESSEN) {
        const dir = path.join(OUT, lang, name); fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, sz.id + ".jpg"), await rahmen(browser, png, sz[lang], w, h));
      }
      console.log("fertig", lang, sz.id);
    }
    fs.writeFileSync(path.join(OUT, lang, "werbebild-1024x500.jpg"), await werbebild(browser, lang));
  }
  await browser.close();
})();
