// Online-Duell mit zwei Browser-Fenstern: Spiel erstellen, per Link beitreten, spielen, Revanche, Verlassen.
// Aufruf: node tests/online.test.js [local|peer]
//   local = Test-Verbindung zwischen zwei Tabs (ohne Internet)
//   peer  = echte Verbindung über den öffentlichen PeerJS-Dienst (braucht Internet und WebRTC)
// App muss laufen: python3 -m http.server 8766
"use strict";
const path = require("path"), fs = require("fs");
const { chromium, devices } = require("playwright");
const MODE = process.argv[2] || "local";
const BASE = (process.env.SD_URL || "http://localhost:8766/") + (MODE === "local" ? "?net=local" : "");
const shots = path.join(__dirname, "screenshots");
fs.mkdirSync(shots, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices["iPhone 13"], locale: "de-DE" });     // Gastgeber auf Deutsch
  await ctx.addInitScript(() => { try { if (!localStorage.getItem("sd_name")) localStorage.setItem("sd_name", '"Anna"'); } catch {} });
  // Tägliches Geschenk als schon abgeholt markieren, damit das Menü direkt erscheint
  await ctx.addInitScript(() => { try { const d = new Date(), s = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; localStorage.setItem("sd_gift", JSON.stringify({ last: s, n: 1 })); } catch {} });   // beide Fenster teilen sich den Speicher
  const host = await ctx.newPage(), guest = await ctx.newPage();
  await guest.addInitScript(() => { try { Object.defineProperty(navigator, "languages", { get: () => ["en-US"] }); Object.defineProperty(navigator, "language", { get: () => "en-US" }); } catch {} });   // Gast auf Englisch
  const errors = [];
  for (const [n, p] of [["Gastgeber", host], ["Gast", guest]]) {
    p.on("pageerror", e => errors.push(`${n}: ${e.message}`));
    p.on("console", m => m.type() === "error" && errors.push(`${n}: ${m.text()}`));
  }
  let failed = 0;
  const check = (ok, msg) => { console.log(`${ok ? "OK  " : "FAIL"} ${msg}`); if (!ok) failed++; };
  const wait = MODE === "peer" ? 30000 : 10000;

  // Gastgeber erstellt das Spiel
  await host.goto(BASE);
  await host.evaluate(() => { SD.state.arena = "portale"; });   // nur im Fenster des Gastgebers, wird nicht gespeichert
  await host.click("#onlineBtn"); await host.click("#hostBtn");
  await host.waitForFunction(() => document.getElementById("lobbyStatus").textContent.includes("Warte") || document.getElementById("lobbyStatus").classList.contains("err"), null, { timeout: wait });
  const lobby = await host.evaluate(() => ({ code: SD.app.code, status: document.getElementById("lobbyStatus").textContent }));
  check(/^\d{4}$/.test(lobby.code) && lobby.status.includes("Warte"), `Spiel erstellt, Code ${lobby.code} (${lobby.status})`);
  await host.screenshot({ path: path.join(shots, `online-${MODE}-1-lobby.png`) });
  if (!lobby.status.includes("Warte")) { await browser.close(); process.exit(1); }

  // Gast tritt über den Einladungslink bei
  await guest.goto(BASE + (BASE.includes("?") ? "&" : "?") + "join=" + lobby.code);
  await Promise.all([
    host.waitForFunction(() => SD.app.mode === "host", null, { timeout: wait }),
    guest.waitForFunction(() => SD.app.mode === "guest" && SD.app.gv && SD.app.gv.round === 1, null, { timeout: wait }),
  ]).then(() => check(true, "Beide verbunden, Runde 1 startet"), e => check(false, "Verbindung: " + e.message.split("\n")[0]));
  if (failed) { console.log("Fehler:", errors); await browser.close(); process.exit(1); }

  // Beide Fenster müssen sichtbar „laufen“ – im Test wechseln wir sie ab
  const pump = async ms => { const end = Date.now() + ms; while (Date.now() < end) { await host.bringToFront(); await host.waitForTimeout(120); await guest.bringToFront(); await guest.waitForTimeout(120); } };
  await host.bringToFront();
  await host.waitForFunction(() => SD.app.match.phase === "play", null, { timeout: 10000 });

  // Designs: beide Fenster teilen sich im Test den Speicher und wählen daher dasselbe Design.
  // Der Gastgeber muss dem Gast dann ein anderes geben, und beide müssen dasselbe Paar sehen.
  await pump(700);
  const hsk = await host.evaluate(() => ({ skins: SD.app.skins, mine: SD.state.skin }));
  const gsk = await guest.evaluate(() => ({ skins: SD.app.skins, mine: SD.state.skin }));
  check(hsk.skins[0] === hsk.mine && hsk.skins[1] !== hsk.skins[0], `Gleiches Design gewählt (${gsk.mine}) ⇒ Gegner bekommt ein anderes (${hsk.skins.join(" / ")})`);
  check(JSON.stringify(hsk.skins) === JSON.stringify(gsk.skins), "Gast sieht dieselben Designs wie der Gastgeber");

  // Arena des Gastgebers kommt beim Gast an
  check((await guest.evaluate(() => SD.app.gv.arena)) === "portale" && (await host.evaluate(() => SD.app.match.sim.arena)) === "portale", "Gast spielt in der Arena des Gastgebers (Portale)");
  // Meteor-Warnung und Joker-Loch kommen beim Gast an
  await host.evaluate(() => { const sim = SD.app.match.sim; sim.meteors.push({ x: 0.1, y: 0.5, at: sim.t + 1.4 }); sim.jholes.push({ owner: 1, x: 0.55, y: 0.55, until: sim.t + 2 }); });   // Joker-Loch gehört dem Gast, stört seine Lenkung also nicht
  await pump(500);
  const hz = await guest.evaluate(() => ({ m: SD.app.gv.meteors.map(m => [m.x, m.y]), j: SD.app.gv.jholes.map(h => [h.x, h.y, h.owner]) }));
  check(hz.m.some(m => Math.abs(m[0] - 0.1) < 0.01 && Math.abs(m[1] - 0.5) < 0.01) && hz.j.some(h => Math.abs(h[0] - 0.55) < 0.01 && h[2] === 1),
    `Gast sieht Meteor-Warnung und Joker-Loch (${JSON.stringify(hz)})`);
  // Gast lenkt nach links ⇒ beim Gastgeber dreht Schlange 2 nach links (π)
  await guest.bringToFront();
  const box = await guest.locator("#cv").boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height * 0.8;
  await guest.mouse.move(cx, cy); await guest.mouse.down(); await guest.mouse.move(cx - 50, cy, { steps: 4 });
  await pump(1500);
  const steer = await host.evaluate(() => ({ a: SD.app.match.inputs[1].a, dir: SD.app.match.sim.snakes[1].dir, alive: SD.app.match.sim.snakes[1].alive }));
  check(steer.a !== null && Math.abs(Math.abs(steer.a) - Math.PI) < 0.2, `Lenkung des Gastes kommt beim Gastgeber an (${steer.a && steer.a.toFixed(2)} rad)`);
  check(Math.abs(Math.cos(steer.dir) + 1) < 0.1 || !steer.alive, `Schlange des Gastes fährt nach links (cos ${Math.cos(steer.dir).toFixed(2)})`);
  await guest.mouse.up();

  // Spielstand beim Gast stimmt mit dem Gastgeber überein
  await pump(600);
  await host.bringToFront();
  const hs = await host.evaluate(() => { const s = SD.app.match.sim; return { t: s.t, x: s.snakes[0].x, y: s.snakes[0].y, len: s.snakes[1].len, foods: s.foods.length }; });
  await guest.bringToFront(); await guest.waitForTimeout(200);
  const gs = await guest.evaluate(() => { const v = SD.app.gv; return { t: v.t, x: v.snakes[0].x, y: v.snakes[0].y, len: v.snakes[1].len, foods: v.foods.length, trail: v.snakes[0].trail.length / 2, phase: v.phase }; });
  check(gs.phase !== "wait" && gs.trail > 10, `Gast empfängt Spielstand (Phase ${gs.phase}, ${gs.trail} Spurpunkte, ${gs.foods} Futter)`);
  check(Math.abs(gs.len - hs.len) < 0.15, `Länge stimmt überein (Gastgeber ${hs.len.toFixed(2)}, Gast ${gs.len.toFixed(2)})`);
  await guest.screenshot({ path: path.join(shots, `online-${MODE}-2-gast.png`) });
  // Emotes in beide Richtungen
  await guest.bringToFront(); await guest.click("#emoBtn"); await guest.click('#emoBar button[data-e="1"]');
  await pump(400);
  await host.click("#emoBtn"); await host.click('#emoBar button[data-e="5"]');
  await pump(400);
  const he = await host.evaluate(() => SD.app.emotes.map(e => e.i + e.e).join(" ")), ge = await guest.evaluate(() => SD.app.emotes.map(e => e.i + e.e).join(" "));
  check(he.includes("1😂") && ge.includes("0👍"), `Emotes kommen beim anderen an (Gastgeber sieht „${he}“, Gast sieht „${ge}“)`);
  await host.bringToFront(); await host.waitForTimeout(150);
  await host.screenshot({ path: path.join(shots, `online-${MODE}-3-gastgeber.png`) });

  // Pause: Der Gast verlässt kurz die App ⇒ der Gastgeber hält an und zeigt einen Hinweis, nach der Rückkehr geht es weiter
  const hide = async (page, hidden) => page.evaluate(h => { Object.defineProperty(document, "hidden", { value: h, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }, hidden);
  await hide(guest, true);
  await pump(600);
  const p1 = await host.evaluate(() => ({ away: SD.app.friendAway, ticks: SD.app.match.ticks }));
  await pump(600);
  const p2 = await host.evaluate(() => SD.app.match.ticks);
  check(p1.away && p2 === p1.ticks, `Gast kurz weg ⇒ Gastgeber hält das Spiel an (Ticks bleiben bei ${p2})`);
  await hide(guest, false);
  await pump(2200);
  const p3 = await host.evaluate(() => ({ away: SD.app.friendAway, ticks: SD.app.match.ticks }));
  check(!p3.away && p3.ticks > p2, `Gast zurück ⇒ nach kurzer Wartezeit geht es weiter (${p2} → ${p3.ticks} Ticks)`);
  // Gastgeber kurz weg ⇒ Gast sieht den Hinweis
  await hide(host, true); await pump(400);
  check(await guest.evaluate(() => SD.app.hostAway), "Gastgeber kurz weg ⇒ Gast bekommt Bescheid");
  await hide(host, false); await pump(400);
  check(!(await guest.evaluate(() => SD.app.hostAway)), "Gastgeber zurück ⇒ Hinweis beim Gast verschwindet");
  // Verbindung hakt (kein Spielstand mehr) ⇒ „Warte auf Gastgeber …“
  await host.evaluate(() => { SD.app.friendAway = true; });
  await pump(2000);
  const wt = await guest.evaluate(() => SD.app.waitingHost);
  await guest.bringToFront(); await guest.screenshot({ path: path.join(shots, `online-${MODE}-2b-warte.png`) });
  await host.evaluate(() => { SD.app.friendAway = false; });
  await pump(800);
  check(wt && !(await guest.evaluate(() => SD.app.waitingHost)), "Kein Spielstand seit 1,5 s ⇒ Gast sieht „Warte auf Gastgeber …“, danach wieder weg");

  // Schnelldurchlauf bis zum Ende des Duells (Bots übernehmen beim Gastgeber)
  await host.evaluate(() => { const m = SD.app.match; m.bots = [new SD.Bot(8, 1), new SD.Bot(2, 2)]; let g = 0; while (!m.over && g++ < 60 * 70 * 9) m.tick(); });
  await host.waitForSelector("#endPanel:not(.hidden)", { timeout: 8000 });
  await guest.bringToFront();
  await guest.waitForSelector("#endPanel:not(.hidden)", { timeout: 8000 }).catch(() => {});
  const ends = [await host.evaluate(() => [document.getElementById("endTitle").textContent, document.getElementById("endSub").textContent]),
                await guest.evaluate(() => [document.getElementById("endTitle").textContent, document.getElementById("endSub").textContent])];
  check(/gewonnen|verloren|Unentschieden/.test(ends[0][0]) && /Duel won|Duel lost|Draw/.test(ends[1][0]), `Ergebnis Gastgeber (Deutsch): ${ends[0].join(" · ")} | Gast (Englisch): ${ends[1].join(" · ")}`);
  check(/gewonnen/.test(ends[0][0]) === /lost/.test(ends[1][0]) || /Unentschieden/.test(ends[0][0]), "Beide sehen das passende Gegenstück (Sieg/Niederlage), jeder in seiner Sprache");
  check(ends[0][1].includes("Bilanz gegen Anna") && ends[1][1].includes("Record vs Anna"), "Beide sehen die Bilanz mit dem Namen des Freundes (Anna)");
  const rv = await host.evaluate(() => { const r = SD.rivalsList(), id = SD.app.rival; return { name: r[id] && r[id].n, opp: SD.app.oppName, t: r[id] && r[id].t > 0 }; });
  check(rv.name === "Anna" && rv.opp === "Anna" && rv.t, `Name des Freundes gespeichert und oben angezeigt (${rv.opp})`);
  await guest.screenshot({ path: path.join(shots, `online-${MODE}-4-ende-gast.png`) });

  // Revanche vom Gast aus – der Gastgeber hat inzwischen „Überleben“ gewählt (beide Freunde plus zwei Computer-Würmer)
  await host.evaluate(() => { SD.state.netmode = "ueberleben"; });
  await guest.click("#againBtn");
  await host.bringToFront();
  await host.waitForFunction(() => SD.app.match.round === 1 && !SD.app.match.over, null, { timeout: 8000 }).then(() => check(true, "Revanche startet ein neues Duell"), () => check(false, "Revanche startet nicht"));
  await pump(800);                                        // der Gastgeber muss sichtbar sein, damit er Spielstände schickt
  await guest.bringToFront();
  await guest.waitForSelector("#endPanel.hidden", { timeout: 8000, state: "attached" }).then(() => check(true, "Gast ist wieder im Spiel"), () => check(false, "Gast bleibt im Ergebnis hängen"));
  await pump(1500);
  const ue = await guest.evaluate(() => ({ n: SD.app.gv.snakes.length, mode: SD.app.gv.mode, skins: SD.app.skins, trail: SD.app.gv.snakes[3].trail.length }));
  const hu = await host.evaluate(() => ({ n: SD.app.match.sim.snakes.length, skins: SD.app.skins, bots: SD.app.match.bots.map(b => !!b) }));
  check(ue.n === 4 && hu.n === 4 && ue.mode === "ueberleben" && ue.trail > 10 && hu.bots.join() === "false,false,true,true", `Online-Überleben: Gast sieht 4 Würmer (2 Freunde, 2 Computer), Spielart ${ue.mode}`);
  check(JSON.stringify(ue.skins) === JSON.stringify(hu.skins) && new Set(ue.skins).size === 4, `Alle vier Designs stimmen überein (${ue.skins.join(", ")})`);
  await guest.bringToFront(); await guest.screenshot({ path: path.join(shots, `online-${MODE}-5-ueberleben-gast.png`) });
  await host.bringToFront();
  await host.evaluate(() => { const m = SD.app.match; m.bots[0] = new SD.Bot(8, 1); m.bots[1] = new SD.Bot(8, 2); });
  // in kleinen Stücken vorspulen: Ein lange blockiertes Fenster hält der echte Vermittlungsdienst sonst für getrennt
  for (let k = 0; k < 400 && !(await host.evaluate(() => { const m = SD.app.match; for (let g = 0; g < 600 && !m.over; g++) m.tick(); return m.over; })); k++) await host.waitForTimeout(20);
  await host.waitForSelector("#endPanel:not(.hidden)", { timeout: 8000 });
  await guest.bringToFront();
  await guest.waitForSelector("#endPanel:not(.hidden)", { timeout: 8000 }).catch(() => {});
  const ue2 = await guest.evaluate(() => [document.getElementById("endTitle").textContent, document.getElementById("endSub").textContent]);
  check(/won|lost|Draw/.test(ue2[0]) && /Record|computer worm/.test(ue2[1]), `Online-Überleben endet beim Gast: ${ue2.join(" · ").replace(/\n/g, " · ")}`);

  // Boss zu zweit: beide Freunde gemeinsam gegen die Zwillinge
  await host.evaluate(() => { SD.state.netmode = "boss:zwillinge"; });
  await guest.bringToFront(); await guest.click("#againBtn");
  await host.bringToFront();
  await host.waitForFunction(() => SD.app.match.round === 1 && !SD.app.match.over && SD.app.match.sim.boss === "zwillinge", null, { timeout: 8000 }).catch(() => {});
  await pump(1500);
  const cb = await guest.evaluate(() => ({ n: SD.app.gv.snakes.length, teams: SD.app.gv.snakes.map(s => s.team).join(), boss: SD.app.gv.snakes.map(s => s.boss ? 1 : 0).join(), lives: SD.app.gv.snakes.map(s => s.lives).join(), mode: SD.app.gv.mode }));
  check(cb.n === 4 && cb.teams === "0,0,2,2" && cb.boss === "0,0,1,1" && cb.lives === "2,2,3,3" && cb.mode === "boss", `Boss zu zweit: Gast kennt Teams (${cb.teams}), Bosse und Leben (${cb.lives})`);
  await guest.bringToFront(); await guest.screenshot({ path: path.join(shots, `online-${MODE}-6-boss-zu-zweit.png`) });
  await host.bringToFront();
  await host.evaluate(() => { const m = SD.app.match; m.bots[0] = new SD.Bot(9, 1); m.bots[1] = new SD.Bot(9, 2); });
  for (let k = 0; k < 400 && !(await host.evaluate(() => { const m = SD.app.match; for (let g = 0; g < 600 && !m.over; g++) m.tick(); return m.over; })); k++) await host.waitForTimeout(20);
  await host.waitForSelector("#endPanel:not(.hidden)", { timeout: 8000 });
  await guest.bringToFront();
  await guest.waitForSelector("#endPanel:not(.hidden)", { timeout: 8000 }).catch(() => {});
  const ce = [await host.evaluate(() => document.getElementById("endTitle").textContent + " · " + document.getElementById("endSub").textContent),
              await guest.evaluate(() => document.getElementById("endTitle").textContent + " · " + document.getElementById("endSub").textContent)];
  check(/gemeinsam|stärker/.test(ce[0]) && /together/.test(ce[1]) && /besiegt/.test(ce[0]) === /beaten/.test(ce[1]), `Boss zu zweit endet für beide gleich: ${ce[0].replace(/\n/g, " · ")} | ${ce[1].replace(/\n/g, " · ")}`);

  // Gastgeber verlässt ⇒ Gast landet mit Hinweis im Menü
  host.on("dialog", d => d.accept());
  await host.bringToFront(); await host.click("#quitBtn");
  await guest.bringToFront();
  await guest.waitForSelector("#menuPanel:not(.hidden)", { timeout: wait }).catch(() => {});
  check(await guest.isVisible("#menuPanel"), `Gast zurück im Menü: „${(await guest.textContent("#menuStatus")).trim()}“`);

  // Falscher Code ⇒ klare Meldung
  await guest.click("#onlineBtn"); await guest.fill("#codeInput", "0000"); await guest.click("#joinBtn");
  await guest.waitForFunction(() => document.getElementById("menuStatus").classList.contains("err"), null, { timeout: 25000 }).catch(() => {});
  check((await guest.textContent("#menuStatus")).includes("No open game"), `Falscher Code: „${(await guest.textContent("#menuStatus")).trim()}“`);

  check(errors.length === 0, `Keine Konsolenfehler${errors.length ? ": " + errors.join("; ") : ""}`);
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
