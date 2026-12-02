// Prüft die Simulation ohne Browser: Determinismus, Rundenverlauf, Bot-Stärke.
// Aufruf: node tests/sim.test.js   (Node 18+, keine Abhängigkeiten)
"use strict";
const fs = require("fs");
const path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const a = html.indexOf("/* SIM-START"), b = html.indexOf("/* SIM-END */");
if (a < 0 || b < 0) throw new Error("SIM-Marker in index.html nicht gefunden");
const { Sim, Bot, Match, DT, DURATION, ARENAS, BOMB_FUSE, BOSSES, holeList, HOLE_CORE, METEOR_WARN, METEOR_R, JHOLE_T } = new Function(html.slice(a, b) + ";return { Sim, Bot, Match, DT, DURATION, ARENAS, BOMB_FUSE, BOSSES, holeList, HOLE_CORE, METEOR_WARN, METEOR_R, JHOLE_T };")();

let failed = 0;
const check = (ok, msg) => { console.log(`${ok ? "OK  " : "FAIL"} ${msg}`); if (!ok) failed++; };

function playRound(seed, la, lb, opts) {
  const sim = new Sim(seed, false, opts), bots = [new Bot(la, seed + 1), new Bot(lb, seed + 2)];
  let guard = 0;
  while (!sim.done && guard++ < 5000) {
    for (let i = 0; i < 2; i++) { const o = bots[i].think(sim, i); sim.snakes[i].target = o.a; sim.snakes[i].sprint = o.s; }
    sim.step();
  }
  return sim;
}

// 1) Determinismus
for (let s = 1; s <= 5; s++) {
  const x = playRound(s * 1337, 6, 6), y = playRound(s * 1337, 6, 6);
  check(x.done && x.winner === y.winner && x.t === y.t && x.snakes[0].x === y.snakes[0].x,
    `Determinismus Seed ${s}: Sieger ${x.winner}, Ende ${x.t.toFixed(2)} s (${x.reason})`);
}

// 2) Rundenverlauf bei gleich starken Bots
function series(la, lb, n, base) {
  const r = { w: [0, 0], draw: 0, time: 0, d: [], why: {} };
  for (let s = 0; s < n; s++) {
    const sim = playRound(base + s * 7919, la, lb);
    if (sim.winner < 0) r.draw++; else r.w[sim.winner]++;
    if (sim.reason === "time") r.time++;
    r.d.push(sim.t);
  }
  r.d.sort((p, q) => p - q); r.median = r.d[n >> 1];
  return r;
}
const t0 = Date.now();
for (const L of [1, 5, 10]) {
  const r = series(L, L, 100, 11);
  console.log(`     Stufe ${L} gegen ${L}: ${r.w[0]}:${r.w[1]}, unentschieden ${r.draw}, nach Zeit ${r.time}, Median ${r.median.toFixed(1)} s`);
  check(r.d[10] > 3, `Stufe ${L}: 90 % der Runden dauern länger als 3 s (10. kürzeste ${r.d[10].toFixed(1)} s)`);
  check(r.d.every(d => d <= DURATION + DT), `Stufe ${L}: jede Runde endet spätestens nach ${DURATION} s`);
  check(Math.abs(r.w[0] - r.w[1]) <= 30, `Stufe ${L}: Startseiten sind fair (${r.w[0]}:${r.w[1]})`);
}

// 3) Höhere Stufe schlägt niedrigere (beide Startseiten, je 200 Runden: mit acht Jokern ist mehr Glück im Spiel)
function duel(hi, lo, n) {
  const x = series(hi, lo, n, 501), y = series(lo, hi, n, 901);
  return { win: x.w[0] + y.w[1], lose: x.w[1] + y.w[0], draw: x.draw + y.draw };
}
for (const [hi, lo, min] of [[10, 1, 0.75], [5, 1, 0.65], [10, 5, 0.55]]) {
  const r = duel(hi, lo, 200), share = r.win / Math.max(1, r.win + r.lose);
  console.log(`     Stufe ${hi} gegen ${lo}: ${r.win}:${r.lose} (unentschieden ${r.draw}) = ${(share * 100).toFixed(0)} %`);
  check(share >= min, `Stufe ${hi} schlägt Stufe ${lo} in mindestens ${Math.round(min * 100)} % der entschiedenen Runden`);
}

// 3b) Stufe 0 (Anfänger fürs allererste Duell) ist schwächer als Stufe 1
{
  const r = duel(1, 0, 100), share = r.win / Math.max(1, r.win + r.lose);
  console.log(`     Stufe 1 gegen 0: ${r.win}:${r.lose} = ${(share * 100).toFixed(0)} %`);
  check(share >= 0.6, "Stufe 1 schlägt den Anfänger (Stufe 0) in mindestens 60 % der Runden");
  const u = new Sim(5, true, { mode: "uebung" }); for (let k = 0; k < 1200; k++) u.step();
  check(u.snakes.length === 1 && !u.done && u.snakes[0].alive, "Übungsrunde: nur der eigene Wurm, niemand fliegt raus, kein Ende nach 20 s");
}

// 4) Ganzes Match läuft bis zum Ende
const m = new Match(4242, [new Bot(5, 1), new Bot(5, 2)]);
let guard = 0;
while (!m.over && guard++ < 60 * 80 * 10) m.tick();
check(m.over && m.matchWinner !== -2, `Match endet: ${m.scores.join(":")} nach ${m.round} Runden`);

// 5) Neue Joker einzeln
const quiet = s => { for (const n of s.snakes) { n.target = n.dir; } };
const place = (sim, i, type) => { const n = sim.snakes[i]; sim.power = { x: n.x + Math.cos(n.dir) * 0.01, y: n.y + Math.sin(n.dir) * 0.01, type }; sim.nextPower = 999; };
{
  const s = new Sim(7, true); s.foods = [{ x: s.snakes[0].x + 0.25, y: s.snakes[0].y, v: 0.07, n: 1 }]; s.foodN = 1;
  place(s, 0, "magnet"); quiet(s); s.step();
  const f = s.foods[0], d0 = Math.hypot(f.x - s.snakes[0].x, f.y - s.snakes[0].y);
  for (let k = 0; k < 10; k++) s.step();
  const d1 = s.foods.includes(f) ? Math.hypot(f.x - s.snakes[0].x, f.y - s.snakes[0].y) : 0;
  check(s.snakes[0].magnetUntil > s.t && d1 < d0 - 0.05, `Magnet zieht Futter heran (Abstand ${d0.toFixed(2)} → ${d1.toFixed(2)})`);
}
{
  const s = new Sim(8, true); place(s, 0, "ice"); quiet(s); s.step();
  const o = s.snakes[1], x0 = o.x, y0 = o.y; s.step();
  const v = Math.hypot(o.x - x0, o.y - y0) / DT;
  check(o.slowUntil > s.t && s.snakes[0].slowUntil < 0 && Math.abs(v - 0.42 * 0.55) < 0.01, `Eis bremst nur den Gegner (Tempo ${v.toFixed(3)})`);
}
{
  const s = new Sim(9, true); place(s, 0, "shield"); quiet(s); s.step();
  const me = s.snakes[0], o = s.snakes[1];
  me.x = o.trail[20]; me.y = o.trail[21]; s.step();
  const ev = s.events.map(e => e.type);
  check(me.alive && me.shieldUntil < 0 && ev.includes("shield"), "Schild fängt den Treffer am Gegner-Körper ab und ist danach verbraucht");
  for (let k = 0; k < 3; k++) { me.x = o.trail[20]; me.y = o.trail[21]; s.step(); }
  check(me.alive, "Danach Schonfrist, solange der Kopf noch im Körper steckt");
}
{
  const s = new Sim(10, true); place(s, 0, "bomb"); quiet(s); s.step();
  const b = s.bombs[0], o = s.snakes[1];
  o.x = b.x + 0.1; o.y = b.y; o.dir = 0; o.trail = [o.x - 0.3, o.y, o.x - 0.2, o.y]; o.target = 0; o.spd = 0;   // Gegner steht still neben der Bombe
  const me = s.snakes[0]; me.x = 0; me.y = -0.6; me.dir = me.target = 0;
  let t = 0; while (o.alive && t++ < 200) s.step();
  const die = s.events.find(e => e.type === "die" && e.i === 1);
  check(!o.alive && die && die.why === "bomb" && Math.abs(s.t - DT * 2 - BOMB_FUSE) < 0.05 && me.alive, `Bombe zündet nach ${BOMB_FUSE} s und trifft nur den Gegner (${die && die.why})`);
}
// 6) Arenen
{
  const s = new Sim(11, true, { arena: "saeulen" }), me = s.snakes[0];
  me.x = -0.2; me.y = 0; me.dir = 0; me.target = 0; me.ghostUntil = 99; let k = 0;
  while (me.alive && k++ < 120) s.step();
  const die = s.events.find(e => e.type === "die");
  check(die && die.why === "block", "Säulen: in die Mittelsäule gefahren ⇒ raus, auch als Geist");
}
{
  const s = new Sim(12, true, { arena: "portale" }), me = s.snakes[0], P = ARENAS.portale.portals[0];
  me.x = P[0][0] - 0.08; me.y = P[0][1]; me.dir = 0; me.target = 0; let k = 0, warp = null;
  while (!warp && k++ < 60) { s.step(); warp = s.events.find(e => e.type === "warp"); }
  check(warp && Math.hypot(me.x - P[1][0], me.y - P[1][1]) < 0.12 && me.alive, `Portale: Kopf kommt am Partner-Portal heraus (${me.x.toFixed(2)}, ${me.y.toFixed(2)})`);
  const late = new Sim(12, false, { arena: "portale" }); late.t = 55; late.step();
  const m2 = late.snakes[0]; m2.x = P[0][0] * 0.55; m2.y = P[0][1] * 0.55;
  check(late.R < 0.88, "Portale schließen sich in der geschrumpften Arena");
}
// Schwarze Löcher, Eisfläche, Meteoriten, Joker „Schwarzes Loch“
for (const ar of ["loecher", "eis"]) {
  const x = playRound(4711, 6, 6, { arena: ar }), y = playRound(4711, 6, 6, { arena: ar });
  check(x.done && x.t === y.t && x.winner === y.winner && x.snakes[1].x === y.snakes[1].x, `Arena ${ar}: gleicher Seed ⇒ gleicher Ablauf (${x.t.toFixed(2)} s)`);
}
{
  const s = new Sim(21, true, { arena: "loecher", meteors: false }), me = s.snakes[0], h = holeList(ARENAS.loecher, s.t, 1)[0];
  me.x = h[0] - 0.06; me.y = h[1]; me.dir = me.target = 0; me.trail = [me.x - 0.2, me.y, me.x - 0.1, me.y];
  let k = 0, ev = null; while (!ev && k++ < 30) { s.step(); ev = s.events.find(e => e.type === "suck"); }
  const hn = holeList(ARENAS.loecher, s.t, 1);
  check(ev && me.alive && me.ghostUntil > s.t && hn.every(q => Math.hypot(me.x - q[0], me.y - q[1]) > 0.3) && Math.hypot(me.x, me.y) < 0.75,
    `Schwarzes Loch: eingesaugt und an freier Stelle ausgespuckt (${me.x.toFixed(2)}, ${me.y.toFixed(2)}), kurz Geist`);
  const s2 = new Sim(22, true, { arena: "loecher", meteors: false }), m2 = s2.snakes[0], h2 = holeList(ARENAS.loecher, 0, 1)[0];
  m2.x = h2[0]; m2.y = h2[1] + 0.2; m2.dir = m2.target = 0; m2.trail = [m2.x - 0.2, m2.y, m2.x - 0.1, m2.y]; s2.step(); s2.step();
  check(m2.dir < -0.01, `Sog lenkt den Kopf zum Loch (Richtung ${m2.dir.toFixed(3)})`);
  s2.foods.push({ x: h2[0] + 0.02, y: h2[1], v: 0.07, n: 0 }); const nf = s2.foods.length;
  for (let k2 = 0; k2 < 10; k2++) s2.step();
  check(!s2.done && (s2.foods.length < nf) && !s2.foods.some(f => f.n === 0 && Math.hypot(f.x - h2[0], f.y - h2[1]) < 0.1), "Futter im Kern verschwindet");
}
{
  const s = new Sim(23, true, { meteors: false }); place(s, 0, "hole"); quiet(s); s.step();
  const jh = s.jholes[0], o = s.snakes[1], me = s.snakes[0];
  check(jh && jh.owner === 0 && Math.abs(jh.until - s.t - JHOLE_T) < 0.05, "Joker Schwarzes Loch liegt am Schwanzende");
  me.x = jh.x - 0.02; me.y = jh.y; me.dir = me.target = 0; me.trail = [me.x - 0.2, me.y, me.x - 0.1, me.y]; s.step();
  check(!s.events.some(e => e.type === "suck" && e.i === 0), "Eigenes Joker-Loch saugt nicht an");
  const len0 = o.len; o.x = jh.x; o.y = jh.y + 0.02; o.dir = o.target = -Math.PI / 2; s.step();
  check(s.events.some(e => e.type === "suck" && e.i === 1) && o.len < len0 && o.alive, `Joker-Loch saugt den Gegner ein und kürzt ihn (${len0.toFixed(2)} → ${o.len.toFixed(2)})`);
}
{
  const s = new Sim(24, true), me = s.snakes[0], o = s.snakes[1];
  s.nextMeteor = 999; s.meteors.push({ x: me.x, y: me.y, at: s.t + DT * 3 }, { x: o.x, y: o.y, at: s.t + DT * 3 });
  me.target = me.dir; o.target = o.dir; me.spd = o.spd = 0; o.shieldUntil = 99;
  const l0 = me.len, l1 = o.len; for (let k = 0; k < 4; k++) s.step();
  check(me.alive && Math.abs(me.len - l0 * 2 / 3) < 0.03 && o.len >= l1 && o.shieldUntil < 0 && s.meteors.length === 0,
    `Meteor kostet ein Drittel Länge (${l0.toFixed(2)} → ${me.len.toFixed(2)}), Schild schützt`);
  const m = new Sim(25, true, { mode: "futter" }); let first = null;      // Futterjagd: niemand scheidet aus
  for (let k = 0; k < 60 * 25 && !m.done; k++) { m.step(); if (!first) first = m.events.find(e => e.type === "meteor"); }
  check(first && m.events.some(e => e.type === "impact"), "Meteoriten erscheinen ab Sekunde 10 mit Warnung und schlagen ein");
  const u = new Sim(25, true, { mode: "uebung" }); for (let k = 0; k < 60 * 25; k++) u.step();
  check(u.meteors.length === 0 && !u.events.some(e => e.type === "meteor"), "Übungsrunde ohne Meteoriten");
}
{
  const turn = ar => { const s = new Sim(26, false, { arena: ar, meteors: false }), me = s.snakes[0]; me.x = -0.3; me.y = 0.3; me.dir = 0; me.vx = 0.42; me.vy = 0; me.target = Math.PI / 2; me.trail = [-0.5, 0.3, -0.4, 0.3];
    for (let k = 0; k < 20; k++) s.step(); return me.x; };
  const dry = turn("klassisch"), ice = turn("eis");
  check(ice > dry + 0.02, `Eisfläche: Wurm driftet in der Kurve nach außen (x ${dry.toFixed(3)} → ${ice.toFixed(3)})`);
}
for (const ar of ["saeulen", "karussell", "portale", "loecher", "eis"]) {
  const r = { w: [0, 0], d: [] };
  for (let s = 0; s < 60; s++) { const sim = playRound(3000 + s * 7919, 5, 5, { arena: ar }); if (sim.winner >= 0) r.w[sim.winner]++; r.d.push(sim.t); }
  r.d.sort((p, q) => p - q);
  console.log(`     Arena ${ar}, Stufe 5 gegen 5: ${r.w[0]}:${r.w[1]}, Median ${r.d[30].toFixed(1)} s`);
  check(r.d[6] > 3 && Math.abs(r.w[0] - r.w[1]) <= 22, `Arena ${ar}: Runden dauern (10. Perzentil ${r.d[6].toFixed(1)} s), Startseiten fair`);
}
// 7) Spielarten
{
  const s = new Sim(13, true, { mode: "futter" }), me = s.snakes[0];
  me.x = 0.99; me.y = 0; me.dir = 0; const len0 = me.len; s.step();
  check(me.alive && me.lives === 998 && me.len < len0 && me.ghostUntil > s.t && Math.cos(me.dir) < -0.9 && Math.hypot(me.x, me.y) < 0.95,
    `Futterjagd: Wand kostet ein Drittel Länge (${len0.toFixed(2)} → ${me.len.toFixed(2)}), Wurm dreht um und bleibt im Spiel`);
  check(s.dur === 45 && s.foodN === 14, "Futterjagd: 45 Sekunden, 14 Futter");
}
{
  const s = new Sim(14, true, { mode: "boss" }), b = s.snakes[1];
  check(b.lives === 3 && b.sc > 1 && b.len > 1 && s.snakes[0].lives === 2, `Boss: 3 Leben (Spieler 2), ${b.sc}-fach dick, Länge ${b.len}`);
  const lives = [];
  for (let k = 0; k < 3; k++) { b.x = 0.99; b.y = 0; b.ghostUntil = -1; s.step(); lives.push(b.alive ? b.lives : "raus"); }
  check(lives.join() === "2,1,raus" && s.done && s.winner === 0, `Boss scheidet beim dritten Crash aus (${lives.join(" → ")})`);
}
{
  const m = new Match(15, [null, new Bot(4, 1), new Bot(4, 2), new Bot(4, 3)], { mode: "ueberleben" });
  while (m.phase !== "play") m.tick();
  check(m.sim.snakes.length === 4 && m.scores.length === 4, "Überleben: vier Würmer");
  m.sim.snakes[2].len = 0.8; m.sim.snakes[0].x = 0.99; m.tick();
  check(m.sim.done && m.sim.reason === "out" && m.sim.winner === 2, `Überleben: Ist der Mensch raus, entscheidet sofort die Länge (Sieger Wurm ${m.sim.winner})`);
  const all = new Match(16, [new Bot(5, 1), new Bot(5, 2), new Bot(5, 3), new Bot(5, 4)], { mode: "ueberleben", arena: "karussell" });
  let g = 0; while (!all.over && g++ < 60 * 80 * 10) all.tick();
  check(all.over && all.matchWinner !== -2, `Überleben mit vier Bots endet: ${all.scores.join(":")} nach ${all.round} Runden`);
  const x = new Match(77, [new Bot(5, 1), new Bot(5, 2)], { mode: "boss", arena: "portale" }), y = new Match(77, [new Bot(5, 1), new Bot(5, 2)], { mode: "boss", arena: "portale" });
  g = 0; while (!x.over && g++ < 60 * 80 * 10) { x.tick(); y.tick(); }
  check(x.over && x.scores.join() === y.scores.join() && x.sim.t === y.sim.t, `Bosswurm in der Portal-Arena ist wiederholbar (${x.scores.join(":")})`);
}

// 8) Weitere Bosse
{
  const z = new Sim(21, true, { mode: "boss", boss: "zwillinge" }), [me, b1, b2] = z.snakes;
  check(z.snakes.length === 3 && b1.boss && b2.boss && b1.team === 1 && b2.team === 1 && b1.lives === 2 && me.lives === 2, "Zwillinge: zwei Bosse in einem Team, je zwei Leben");
  b1.x = b2.trail[20]; b1.y = b2.trail[21]; b2.x = b1.x + 0.3; z.step();
  check(b1.alive && b1.lives === 2, "Zwillinge fahren durch den Körper des anderen Zwillings, ohne Schaden");
  for (const b of [b1, b2]) b.lives = 1;
  b1.x = 0.99; b1.y = 0; z.step();
  check(!z.done && !b1.alive, "Ein Zwilling raus: Runde läuft weiter");
  b2.x = 0.99; b2.y = 0.05; b2.ghostUntil = -1; z.step();
  check(z.done && z.winner === 0, "Beide Zwillinge raus: Spieler gewinnt");
  const z2 = new Sim(22, true, { mode: "boss", boss: "zwillinge" }); z2.snakes[0].lives = 1; z2.snakes[0].x = 0.99; z2.snakes[0].y = 0; z2.step();
  check(z2.done && z2.winner === 1, "Spieler raus: Die Zwillinge gewinnen (Punkt für Wurm 1)");
}
{
  const s = new Sim(23, true, { mode: "boss", boss: "bomber" }), b = s.snakes[1];
  for (const n of s.snakes) n.spd = 0;                     // stillstehen, damit niemand vorher an die Wand fährt
  let drops = 0; while (s.t < 10.05) { s.step(); drops += s.events.filter(e => e.type === "drop").length; s.events.length = 0; if (s.done) break; }
  check(drops >= 1 && BOSSES.bomber.bomb === 5, `Bomber legt alle 5 s eine Bombe (${drops} in 10 s)`);
  const t2 = new Sim(24, true, { mode: "boss", boss: "bomber" }), me = t2.snakes[0];
  t2.bombs.push({ owner: 1, x: me.x, y: me.y, at: t2.t + DT }); me.spd = 0; t2.snakes[1].x = me.x + 0.05; t2.snakes[1].y = me.y; t2.snakes[1].ghostUntil = 99;
  t2.step(); t2.step();
  check(me.lives === 1 && t2.snakes[1].lives === 3, "Bomber-Bombe trifft den Spieler (ein Leben weg), nicht den Boss selbst");
}
{
  const s = new Sim(25, true, { mode: "boss", boss: "blitz" }), b = s.snakes[1], x0 = b.x, y0 = b.y;
  b.target = b.dir; s.step();
  const v = Math.hypot(b.x - x0, b.y - y0) / DT;
  check(b.sc < 1 && Math.abs(v - 0.42 * BOSSES.blitz.speed) < 0.01, `Blitz ist dünn und schnell (Tempo ${v.toFixed(3)})`);
  const x = new Match(31, [new Bot(5, 1), new Bot(5, 2), new Bot(5, 3)], { mode: "boss", boss: "zwillinge" }), y = new Match(31, [new Bot(5, 1), new Bot(5, 2), new Bot(5, 3)], { mode: "boss", boss: "zwillinge" });
  let g = 0; while (!x.over && g++ < 60 * 80 * 10) { x.tick(); y.tick(); }
  check(x.over && x.scores[2] === 0 && x.scores.join() === y.scores.join(), `Zwillinge-Duell endet, wiederholbar, Punkte nur für Wurm 0 oder 1 (${x.scores.join(":")})`);
}
{
  const c = new Sim(26, true, { mode: "boss", boss: "riese", coop: true }), [h0, h1, bo] = c.snakes;
  check(c.snakes.length === 3 && h0.team === 0 && h1.team === 0 && bo.team === 2 && bo.lives === BOSSES.riese.lives + 1 && h1.lives === 2,
    "Boss zu zweit: zwei Helden in Team 0, Boss in Team 2 mit einem Leben mehr");
  h0.lives = 1; h0.x = 0.99; h0.y = 0; c.step();
  check(!c.done && !h0.alive && h1.alive, "Ein Held raus: Der andere spielt weiter");
  bo.lives = 1; bo.x = 0.99; bo.y = 0.1; bo.ghostUntil = -1; c.step();
  check(c.done && c.winner === 0, "Boss raus: Die Helden gewinnen gemeinsam");
}
for (const boss of Object.keys(BOSSES)) {
  let w = 0; const n = 40;
  for (let s = 0; s < n; s++) {
    const seed = 5000 + s * 7919, sim = new Sim(seed, false, { mode: "boss", boss });
    const bots = sim.snakes.map((_, i) => new Bot(i === 0 ? 5 : 5 + BOSSES[boss].plus, seed + i));
    let g = 0; while (!sim.done && g++ < 5000) { for (let i = 0; i < sim.snakes.length; i++) { const o = bots[i].think(sim, i); sim.snakes[i].target = o.a; sim.snakes[i].sprint = o.s; } sim.step(); }
    if (sim.winner === 0) w++;
  }
  console.log(`     Boss ${boss}, Spieler-Bot Stufe 5: ${Math.round(w / n * 100)} % Rundensiege`);
  check(w / n >= 0.12 && w / n <= 0.65, `Boss ${boss} ist schaffbar, aber kein Selbstläufer`);
}

console.log(`     Laufzeit ${((Date.now() - t0) / 1000).toFixed(1)} s`);
console.log(failed ? `\n${failed} Prüfung(en) fehlgeschlagen` : "\nAlle Prüfungen bestanden");
process.exit(failed ? 1 : 0);
