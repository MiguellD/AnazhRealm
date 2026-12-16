// Nerv des Ergänzers (Moos): Kern- und Welt-Block aus der Seite; (0) jede Ursache des Kerns gebunden? (1) jede Größe allein durch
// derive · feld · build (mit dem Budget am Schirm) · (2) Nähe: Dreiecke ohne Auge, roh ↔ WELT.KERN · (3) die Orte der WELT (planet-core:
// N Orte der Saat auf dem Land, Klima, Höhe, Wald, Wind der Welt) × die fünf Gründe durch bindung → WELT.KERN → lehren des Kerns UND
// der Bindung · (4) Zwilling: wo die Welt Moos deckt (moosKlima, de Martonne) und der Kern nicht wächst · (5) Sprung der Uhr ↔ kalt.
// Schreibt nichts.   node nerv.cjs [N Orte, Vorgabe 500] [wurzel der Welt, Vorgabe C:/Users/micha/AnazhRealm-mp]
const path = require("path");
const N = +(process.argv[2] || 500), wurzel = process.argv[3] || "C:/Users/micha/AnazhRealm-mp";
const lade = require("./lade.cjs");
const { KERN, WELT } = lade(), K = WELT.KERN;
const t0 = Date.now();
const rel = (x, y) => Math.abs(x - y) > 1e-6 * (Math.abs(x) + Math.abs(y)) + 1e-9;

// ---- 0. gebunden ----
const basis = WELT.bindung({}), bew = {};
for (const g of WELT.GROESSEN) for (const v of g.werte || [g.min, g.max, (g.min + g.max) / 2]) { const p = WELT.bindung({ [g.name]: v }); for (const q of KERN.PARAMETER) if (rel(p[q.name], basis[q.name])) (bew[q.name] = bew[q.name] || new Set()).add(g.name); }
const erbeAusArt = (q) => ["zuwachs", "aufrichtung", "verzweigung", "blattlaenge", "schlankheit", "glashaar", "dichte", "seta", "fruchtrate"].includes(q);
console.log(`Ursachen des Kerns gebunden ${KERN.PARAMETER.filter((q) => bew[q.name]).length} von ${KERN.PARAMETER.length}: ` + KERN.PARAMETER.map((q) => q.name + (bew[q.name] ? "←" + [...bew[q.name]].join("/") : " UNGEBUNDEN")).join(" · "));

// ---- 1. jede Größe allein: derive · feld · build ----
const PKT = [[0, 0], [0.05, 0.02], [0.12, -0.08], [-0.2, 0.1], [0.3, 0.25], [-0.35, -0.3]];
function form(w) {
  const p = WELT.bindung(w), d = K.derive(p), f = [], o = new Float32Array(4);
  for (const [a, b] of PKT) { K.feld(p, a, b, o); f.push(o[0], o[1], o[2], o[3]); }
  const B = K.build(p, 0.4, true);
  return { d, f, b: [B.dreiecke, B.blaetter, B.oeffnung0, B.wasser0] };
}
const jeAchse = {}; let msB = 0, nB = 0;
console.log("\nGröße            Achse       derive  feld  build");
for (const g of WELT.GROESSEN) {
  const tt = Date.now(); const F = (g.werte || [g.min, (g.min + g.max) / 2, g.max]).map((v) => form({ [g.name]: v })); msB += Date.now() - tt; nB += F.length;
  let nd = 0, nf = 0, nb = 0;
  for (let i = 1; i < F.length; i++) {
    for (const k of Object.keys(F[0].d)) if (typeof F[0].d[k] === "number" && rel(F[0].d[k], F[i].d[k])) nd++;
    nf += F[0].f.filter((x, j) => rel(x, F[i].f[j])).length; nb += F[0].b.filter((x, j) => rel(x, F[i].b[j])).length;
  }
  (jeAchse[g.achse] = jeAchse[g.achse] || []).push(g.name + (nd + nf + nb ? "" : " (bewegt nicht)"));
  if (nd + nf + nb) jeAchse[g.achse].traegt = true;
  console.log(g.name.padEnd(17) + g.achse.padEnd(11) + String(nd).padStart(6) + String(nf).padStart(6) + String(nb).padStart(7));
}
// ---- 2. Nähe: build ohne Auge, roh gegen WELT.KERN; mit Auge der Welt bleibt dessen Budget ----
const zN = []; for (const typ of Object.keys(KERN.TYPEN)) { const p = Object.assign({}, KERN.TYPEN[typ]); delete p._art; const r = [0.05, 0.5, 1].map((n) => K.build(p, n, true).dreiecke); zN.push({ typ, r, roh: typ === "Torfmoos" || typ === "Haarmützenmoos" ? KERN.build(p, 1, true).dreiecke : null }); }
jeAchse["Nähe"] = ["build(p, naehe): " + zN.map((z) => z.typ + " " + z.r.map((x) => (x / 1e6).toFixed(2)).join("/") + " M").join(" · ")]; jeAchse["Nähe"].traegt = zN.every((z) => z.r[2] > z.r[0]);
const dMax = Math.max(...zN.map((z) => z.r[2]));
for (const [a, z] of Object.entries(WELT.ACHSEN)) console.log("  " + a.padEnd(11) + (z.gilt ? (jeAchse[a] && jeAchse[a].traegt ? "TRÄGT  " + jeAchse[a].join(", ") : "OFFEN  " + (jeAchse[a] || []).join(", ")) : "gilt nicht — " + z.grund.slice(0, 90)));
console.log(`  Nähe ohne Auge: höchstens ${(dMax / 1e6).toFixed(2)} M Dreiecke (WELT.KERN) · roh Nähe 1: ` + zN.filter((z) => z.roh).map((z) => z.typ + " " + (z.roh / 1e6).toFixed(2) + " M").join(" · ") + ` · build je Satz ${(msB / nB).toFixed(0)} ms`);

// ---- 3. die Orte der Welt ----
require(path.join(wurzel, "samen-core.js"));
const P = require(path.join(wurzel, "planet-core.js"));
require(path.join(wurzel, "phyto-wetter.js"));
const Wx = globalThis.__phytoNaht, EINGANG = globalThis.__samenCore.EINGANG;
const plan = P.planetPlan(EINGANG, P.PLANET_ERDE), S = P.planetScheibe(plan, 0);
const og = (() => { try { require(path.join(wurzel, "gelaende-core.js")); return globalThis.__gelaendeCore.ortGesetz(); } catch (e) { return null; } })();
const SAAT = "heimat", JAHR = 2018;
const kl = {}, orte = [];
for (let i = 0; orte.length < N && i < N * 6; i++) {
  const u = ((i * 0.6180339887) % 1), v = ((i * 0.7548776662) % 1);
  const breite = Math.asin(2 * u - 1) * 180 / Math.PI, laenge = v * 360 - 180;
  P.planetKlima(S, breite, laenge, -1, kl);
  if (!(kl.hoeheKm > 0)) continue;
  let wald; try { wald = og ? P.planetOrt(S, breite, laenge, og).wuchs.wald : NaN; } catch (e) { wald = NaN; }
  if (!Number.isFinite(wald)) { const veg = Math.min(1, Math.max(0, (kl.niederschlagMm / (400 + 45 * Math.max(0, kl.tJahrC)) - 0.1) / 0.75)); wald = Math.min(1, Math.max(0, (veg - 0.45) / 0.55)); }
  let wm = 0; for (let q = 0; q < 24; q++) { const wx = Wx.wetterFeldAm(SAAT, 0, 0, ((i * 13 + q * 15.2) % 365) * 86400 + q * 3600, null, {}, {}, JAHR); wm += wx.wind * Wx.WIND_FELD.sturmMS * Wx.windProfil(2) / 24; }
  const t = (kl.tSommerC + kl.tWinterC) / 2 + 10, I = kl.niederschlagMm / (t > 1 ? t : 1);
  const km = Math.min(1, Math.max(0, (I - 20) / 35)), kmG = km * km * (3 - 2 * km);         // gelaende-core moosKlima: glatt(20, 55, I)
  orte.push({ i, breite, laenge, w: { ortSaat: 1 + (i * 7919) % 9999, niederschlagMm: kl.niederschlagMm, tJahrC: kl.tJahrC, tSommerC: kl.tSommerC, tWinterC: kl.tWinterC, nebel: kl.nebel || 0, windMs: Math.min(15, wm), wald, nord: (i % 5) / 5, hoeheM: kl.hoeheKm * 1000, g: plan.koerper.g, saison: (i * 0.137) % 1, stunde: (i * 0.291) % 1 }, km: kmG });
}
console.log(`\n${orte.length} Orte der Welt auf dem Land (planetKlima, planetOrt ${og ? "mit" : "OHNE"} Ort-Gesetz, wetterFeldAm) · ${Date.now() - t0} ms bisher`);
const GR = ["fels", "rohboden", "torf", "waldboden", "rinde"];
const falschB = {}, falschK = {}, typen = {}; let nLB = 0, nLK = 0, nS = 0, zwilling = 0, zwillingN = 0, trockLabor = 0, trockNebel = 0;
const t3 = Date.now();
let ohne = 0;
for (const o of orte) for (const grund of GR) {
  // nur, wo die Welt Moos trägt: moosKlima > 0,05 (de Martonne, gelaende-core) — Torf nur im Moor-Klima (der Ersatz des Grunds)
  if (!(o.km > 0.05) || (grund === "torf" && !(o.w.niederschlagMm >= 700 && o.w.tJahrC <= 12))) { ohne++; continue; }
  const w = Object.assign({}, o.w, { grund }), s = WELT.satz(w), p = WELT.bindung(w), d = K.derive(p);
  typen[s.typ] = (typen[s.typ] || 0) + 1; nS++;
  const LB = WELT.lehren(w), LK = K.lehren(p); nLB += LB.length; nLK += LK.length;
  for (const l of LB) if (!l.wahr && process.env.ZEIGE && l.name.includes(process.env.ZEIGE) && !(globalThis.__zi >= +l.ist)) { globalThis.__zi = +l.ist; globalThis.__zw7 = JSON.stringify(w); }
  for (const l of LB) if (/^Bult/.test(l.name)) { const B = (globalThis.__bult = globalThis.__bult || { n: 0, jung: 0, min: 9, max: 0, aus: 0 }); B.n++; if (/jung/.test(l.name)) B.jung++; else { B.min = Math.min(B.min, l.ist); B.max = Math.max(B.max, l.ist); } if (!(l.ist >= 0.2 && l.ist <= 0.5)) { B.aus++; (B.faelle = B.faelle || []).push(l.ist + " m bei " + l.soll); } }
  for (const l of LB) if (!l.wahr) (falschB[l.name] = falschB[l.name] || []).push(`${s.typ}/${grund} ${o.breite.toFixed(0)}° P ${s.P.toFixed(0)} T ${s.T.toFixed(1)} ist ${l.ist}`);
  for (const l of LK) if (!l.wahr) (falschK[l.name] = falschK[l.name] || []).push(`${s.typ}/${grund} P ${s.P.toFixed(0)} T ${s.T.toFixed(1)} RF ${s.RH.toFixed(0)} L ${s.licht.toFixed(0)} ist ${l.ist}`);
  if (d.tauTrock >= 48) { if (d.vpd < 0.25) trockNebel++; else trockLabor++; }
  if (grund === "fels" && o.km > 0.5 && +o.w.tSommerC > 0 && s.T < 0) { const T6 = (globalThis.__t6 = globalThis.__t6 || { n: 0, tot: 0, fall: [] }); T6.n++; if (d.Phi < 0.05) { T6.tot++; T6.fall.push([+s.T.toFixed(1), +s.Tw.toFixed(1), +s.P.toFixed(0), +d.fT.toFixed(2), +d.Phi.toFixed(3), +d.nass.toFixed(2)]); } }
  if (grund === "fels") { zwillingN++; if (o.km > 0.5 && d.Phi < 0.05) { zwilling++; const Z = (globalThis.__zw = globalThis.__zw || { nass: [], fT: [], fL: [], T: [], P: [], tau: [] }); Z.nass.push(d.nass); (Z.tw = Z.tw || []).push([+s.T.toFixed(1), +s.Tw.toFixed(1), +(+o.w.tSommerC).toFixed(1), +(+o.w.tWinterC).toFixed(1)]); Z.fT.push(d.fT); Z.fL.push(d.fL); Z.T.push(s.T); Z.P.push(s.P); Z.tau.push(d.tauTrock); } }
}
const ms3 = (Date.now() - t3) / nS;
console.log(`ohne Moos in der Welt (moosKlima ≤ 0,05 oder Torf ohne Moor-Klima): ${ohne} Paare`);
console.log(`${nS} Sätze (Orte × Gründe) · ${ms3.toFixed(1)} ms je Satz · Typen: ` + Object.entries(typen).map(([k, v]) => k + " " + v).join(" · "));
console.log(`Lehren der Bindung ${nLB}, falsch ${Object.values(falschB).reduce((a, x) => a + x.length, 0)} · Lehren des Kerns unter WELT.KERN ${nLK}, falsch ${Object.values(falschK).reduce((a, x) => a + x.length, 0)}`);
for (const [n, a] of Object.entries(falschB)) console.log("  FALSCH Bindung " + n + " ×" + a.length + " — " + a.slice(0, 3).join(" | "));
for (const [n, a] of Object.entries(falschK)) console.log("  FALSCH Kern " + n + " ×" + a.length + " — " + a.slice(0, 3).join(" | "));
console.log("Bulte auf Torf (Lehre Bult über der Schlenke): " + JSON.stringify(globalThis.__bult || {}));
console.log(`Trocknung ≥ 48 h: bei VPD ≥ 0,25 kPa ${trockLabor} · im Nebel (VPD < 0,25) ${trockNebel}`);
console.log(`Zwilling: die Welt deckt Moos (moosKlima > 0,5) und der Kern wächst nicht (Φ < 0,05) an ${zwilling} von ${zwillingN} Orten (Fels)`);
if (globalThis.__zw && process.env.TW) console.log("TW", JSON.stringify(globalThis.__zw.tw.slice(0, 40)));
if (globalThis.__zw) { const Z = globalThis.__zw, med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1].toFixed(3); console.log("  Zwilling-Orte Median: nass " + med(Z.nass) + " · fT " + med(Z.fT) + " · fL " + med(Z.fL) + " · T " + med(Z.T) + " · P " + med(Z.P) + " · τ_trock h " + med(Z.tau) + " · fT = 0 an " + Z.fT.filter((x) => x === 0).length); }
// ---- 4. die Form der Typen unter WELT.KERN (die Strahlen der Lehre) ----
for (const typ of Object.keys(KERN.TYPEN)) { const p = Object.assign({}, KERN.TYPEN[typ]); delete p._art; const f = WELT.formMass(p); console.log(`  Form ${typ.padEnd(17)} Kante > 60° ${(100 * f.steil).toFixed(1)} % · Böschung Torf ${f.torfMax.toFixed(0)}° · H ${(f.hMax * 1000).toFixed(1)} mm`); }
// ---- 5. Sprung der Uhr ↔ kalt ----
const w0 = Object.assign({}, orte[3].w, { grund: "torf" }), w1 = Object.assign({}, w0, { saison: 0.8, stunde: 0.1, alterA: 140 });
const A = WELT.bindung(w0); K.derive(A); K.feld(A, 0.1, 0.1); const B1 = WELT.bindung(w1); const sprung = JSON.stringify([K.derive(B1).L, K.feld(B1, 0.1, 0.1).hoehe, K.build(B1, 0.5, true).dreiecke]);
const X = lade(), B2 = X.WELT.bindung(w1), kalt = JSON.stringify([X.WELT.KERN.derive(B2).L, X.WELT.KERN.feld(B2, 0.1, 0.1).hoehe, X.WELT.KERN.build(B2, 0.5, true).dreiecke]);
console.log(`Sprung der Uhr ↔ kalt: ${sprung === kalt ? "gleich" : "UNGLEICH " + sprung + " ↔ " + kalt} · Laufzeit ${((Date.now() - t0) / 1000).toFixed(1)} s`);
if (globalThis.__t6) console.log("Tundra (Fels, Moos der Welt, Sommer > 0 °C, Jahresmittel < 0): Kern ohne Wuchs " + __t6.tot + " von " + __t6.n + " " + JSON.stringify(__t6.fall.slice(0, 12)));
if (globalThis.__zw7) console.log("ZEIGE " + globalThis.__zw7);
