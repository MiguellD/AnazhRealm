// Nerv des Ergänzers (Felswand): Kern- und Welt-Block aus der Seite, (0) jede Ursache des Kerns gebunden? (1) jede Größe allein
// durch bindung → WELT.KERN: derive, feld UND build der Welt-Stufe · (2) die Orte der WELT: über das Gitter des Planeten (3 Saaten,
// Schritt 6°) je Land-Ort das Gestein (gelaende-core ortGestein ← planet-core planetPunkt), die Luft (planetOrt klima), Regen,
// Faltung, Fallrichtung, Vereisung, Hebung — durch bindung, derive (alle Orte) und lehren des Kerns UND der Welt (je Gestein eine
// Stichprobe bis `--je`) · (3) Sprung ↔ kalt des Felds. Schreibt nichts.  node nerv.cjs [--je 6] [--wurzel C:/…/AnazhRealm-mp]
const fs = require("fs"), path = require("path");
const arg = (k, v) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : v; };
const JE = +arg("--je", 6), WURZEL = arg("--wurzel", "C:/Users/micha/AnazhRealm-mp");
const M = require("./lade.cjs")(), W = M.WELT, K = W.KERN;
const t0 = Date.now();
// ---- 0. Ursachen ----
const basis = W.bindung({}), bewegt = {};
for (const g of W.GROESSEN) for (const v of g.werte || [g.min, g.max]) { const p = W.bindung({ [g.name]: v }); for (const q of M.PARAMETER) if (p[q.name] !== basis[q.name]) bewegt[q.name] = (bewegt[q.name] || new Set()).add(g.name); }
// die Heimat des Gesteins (wert null) hängt an der Art: gestein bewegt sie
const un = M.PARAMETER.filter((q) => !bewegt[q.name]);
console.log(`Ursachen des Kerns gebunden ${M.PARAMETER.length - un.length} von ${M.PARAMETER.length}` + (un.length ? " · UNGEBUNDEN " + un.map((q) => q.name).join(", ") : ""));
// ---- 1. jede Größe allein: derive · feld · build (Welt-Stufe) ----
const ORTE = []; for (const x of [-60, -20, 0, 15, 40]) for (const z of [-30, -5, 0, 5, 15, 40, 90]) ORTE.push([x, z]);
const sig = (w) => {
  const p = W.bindung(w), d = K.derive(p), o = new Float32Array(8); let fh = 0, fk = 0; const f = [];
  for (const [x, z] of ORTE) { K.feld(p, x, z, o); f.push(o[0], o[1], o[2], o[3]); }
  const b = K.build(p, p.naehe, true); let cs = 0; for (const k of b.schichten.koerper) for (let i = 0; i < k.matrizen.length; i += 97) cs += k.matrizen[i] * ((i % 7) + 1);
  return { d, f, b: [b.zahl.dreiecke, b.zahl.zellen, Math.round(cs * 1000)] };
};
const S0 = sig({}); const jeAchse = {};
console.log("\nGröße          Achse       derive  feld dh m   build Δ (Dreiecke · Zellen · Lage)");
for (const g of W.GROESSEN) {
  let nd = 0, dh = 0, db = 0;
  for (const v of g.werte || [g.min, g.max]) {
    const S = sig({ [g.name]: v });
    for (const k of Object.keys(S0.d)) if (typeof S0.d[k] === "number" && Math.abs(S0.d[k] - S.d[k]) > 1e-9 * (1 + Math.abs(S0.d[k]))) nd++;
    for (let i = 0; i < S.f.length; i++) dh = Math.max(dh, Math.abs(S.f[i] - S0.f[i]) || 0);
    db = Math.max(db, S.b.filter((x, i) => x !== S0.b[i]).length);
  }
  const traegt = nd > 0 || dh > 1e-6 || db > 0;
  (jeAchse[g.achse] = jeAchse[g.achse] || []).push(g.name + (traegt ? "" : " (bewegt nicht)"));
  console.log(g.name.padEnd(15) + g.achse.padEnd(11) + String(nd).padStart(7) + dh.toFixed(2).padStart(11) + "   " + db + (traegt ? "" : "   BEWEGT NICHTS"));
}
// ---- 2. die Orte der Welt ----
const H = require(path.join(WURZEL, "scripts/lib/asset-worker-harness.cjs")), lies = (d) => fs.readFileSync(path.join(WURZEL, d), "utf8");
const C = H.kernAusText([lies("vendor/simplex-noise.js"), lies("samen-core.js"), lies("planet-core.js"), lies("gelaende-core.js")]);
const P = C.__planetCore, GK = C.__gelaendeCore, og = GK.ortGesetz(), R = Math.PI / 180;
const orte = [];
for (const samen of ["anazh-realm-seed", "w-sweepalpha0001-aaaaaa", "w-sweepbeta00002-bbbbbb"]) {
  const plan = P.planetPlan(samen, P.PLANET_ERDE), S = P.planetScheibe(plan, 0), pt = {};
  for (let b = -64; b <= 64; b += 6) for (let l = -180; l < 180; l += 6) {
    P.planetPunkt(S, b * R, l * R, 16, pt); if (!(pt.hoeheM > 0)) continue;
    const o = P.planetOrt(S, b * R, l * R, og, undefined, plan), wi = o.wildnis;
    const gestein = GK.ortGestein(pt, o.krusteAlterMa), m = Math.hypot(wi.streichC, wi.streichS);
    const fall = m > 0 ? Math.atan2(wi.streichS, wi.streichC) / 2 + Math.PI / 2 : 0;
    const h = (k) => { let x = Math.sin((b * 12.9898 + l * 78.233 + k * 37.719) * 43758.5453); return x - Math.floor(x); };
    orte.push({ samen, b, l, w: {
      gestein, saat: Math.floor(h(1) * 999999), breite: b, hoeheM: Math.min(6000, pt.hoeheM), schwere: 9.81, faltung: wi.faltung || 0,
      fallAzimut: (((fall / R) % 360) + 360) % 360, wandRichtung: 360 * h(2), kliffWinkel: 74, tSommer: o.klima.sommer, tWinter: o.klima.winter,
      regenMm: o.regenMm, seegang: 0.5 + 2 * h(3), zeitKa: 0, hebungEndeMa: pt.orogenAktiv ? 0 : pt.orogenStaerke > 0.05 ? pt.orogenAlterMa : Math.min(600, o.krusteAlterMa),
      vereist: o.eis && o.eis.zeit ? 1 : 0, alter: 20 + 4000 * h(4) * h(4), saison: h(5), uhr: 0.25 + 0.5 * h(6), gezeit: 2 * h(7) - 1, wetter: h(8), naehe: [8, 30, 120, 400][Math.floor(4 * h(9))],
    } });
  }
}
const proGestein = {}; for (const o of orte) (proGestein[o.w.gestein] = proGestein[o.w.gestein] || []).push(o);
console.log(`\n${orte.length} Land-Orte der Welt (3 Saaten, 6°) in ${((Date.now() - t0) / 1000).toFixed(1)} s · je Gestein ` + Object.keys(proGestein).sort().map((g) => g + ": " + proGestein[g].length).join(" · "));
// derive an allen Orten
let wirft = 0, schneeMeer = 0, nMeer = 0; const halb = [];
for (const o of orte) { try { const p = W.bindung(o.w), d = K.derive(p); if (![d.tJahr, d.tJetzt, d.schnee, d.hoehe, d.neigung, d.schuttHoehe].every(Number.isFinite)) wirft++; halb.push(d.jahrHalb); if (d.meer) { nMeer++; if (d.schnee > 0.3 && o.w.tWinter > 2) schneeMeer++; } } catch (e) { wirft++; } }
halb.sort((a, b) => a - b);
console.log(`derive an ${orte.length} Orten: nicht endlich/wirft ${wirft} · halbe Jahresspanne ${halb[0].toFixed(1)} / ${halb[halb.length >> 1].toFixed(1)} / ${halb[halb.length - 1].toFixed(1)} K · am Meer ${nMeer}, Schnee > 0,3 bei Winter > 2 °C: ${schneeMeer}`);
// lehren an der Stichprobe
const falsch = {}; let nL = 0, nF = 0, nS = 0, tri = [], umr = [];
for (const g of Object.keys(proGestein).sort()) {
  const A = proGestein[g], schritt = Math.max(1, Math.floor(A.length / JE));
  for (let i = 0; i < A.length && i / schritt < JE; i += schritt) {
    const o = A[i], p = W.bindung(o.w); nS++;
    let L;
    try { L = [...K.lehren(p).map((l) => Object.assign(l, { name: "Kern: " + l.name })), ...W.lehren(o.w)]; } catch (e) { (falsch["WIRFT " + String(e.message).slice(0, 60)] = falsch["WIRFT " + String(e.message).slice(0, 60)] || []).push(`${o.samen.slice(0, 6)} ${o.b}/${o.l} g${g}`); continue; }
    for (const l of L) { nL++; if (!l.wahr) { nF++; (falsch[l.name] = falsch[l.name] || []).push(`${o.samen.slice(0, 6)} ${o.b}/${o.l} g${g} n${o.w.naehe}: ist ${l.ist} soll ${l.soll}`); } if (/Welt-Stufe$/.test(l.name)) tri.push(l.ist); if (/^Umriss/.test(l.name)) umr.push(l.ist); }
  }
}
console.log(`\nLehren an ${nS} Orten der Welt: ${nL - nF} von ${nL} wahr · falsch ${nF}`);
for (const [k, v] of Object.entries(falsch)) console.log("  FALSCH " + k + " (" + v.length + "): " + v.slice(0, 4).join(" | "));
tri.sort((a, b) => a - b); umr.sort((a, b) => a - b);
console.log(`Welt-Stufe: Dreiecke ${(tri[0] / 1e6).toFixed(2)} / ${(tri[tri.length >> 1] / 1e6).toFixed(2)} / ${(tri[tri.length - 1] / 1e6).toFixed(2)} Mio · Umriss p95 (wo die Stufe sank, ${umr.length} Orte) ${umr.length ? umr[0] + " / " + umr[umr.length >> 1] + " / " + umr[umr.length - 1] + " px" : "—"}`);
// ---- 3. Sprung ↔ kalt: das Feld nach einem Sprung der Uhr steht wie kalt geladen ----
{
  const o = new Float32Array(8), a = [], b = [];
  const pZ = W.bindung({ uhr: 0.3, gezeit: -0.6, saison: 0.05 }), pS = W.bindung({ uhr: 0.9, gezeit: 0.8, saison: 0.6 });
  for (const [x, z] of ORTE) { K.feld(pS, x, z, o); a.push(...o); }
  const M2 = require("./lade.cjs")(), K2 = M2.WELT.KERN; for (const [x, z] of ORTE) { K2.feld(M2.WELT.bindung({ uhr: 0.9, gezeit: 0.8, saison: 0.6 }), x, z, o); b.push(...o); }
  for (const [x, z] of ORTE) K.feld(pZ, x, z, o);
  const c = []; for (const [x, z] of ORTE) { K.feld(pS, x, z, o); c.push(...o); }
  console.log(`\nSprung ↔ kalt: Feld nach Sprung der Uhr ungleich ${a.filter((v, i) => v !== b[i]).length} · nach Rück-Sprung ungleich ${c.filter((v, i) => v !== b[i]).length} von ${a.length}`);
}
console.log(`\nNerv ${((Date.now() - t0) / 1000).toFixed(0)} s`);
