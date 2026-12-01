// Der Richter-Lauf der Sprosse leben.pflanzen.arten#3 (Stations-Kandidat, landmarken-9): am Wirt des Gesetzes (welt-orte
// `wirtAmGesetz`, derselbe Wald wie das Spiel: `_forestCellDarts` + `_wildnisTraegt`)
//   artenPlanet  — verschiedene Arten auf 400 Zufalls-Zellen über ±20 km (der Gang der Leiter, PFAD_WALD-Umfang)
//   artenImBild  — verschiedene Arten im Blick der Kamera an der Mess-Wiese (Pose der Leiter, Kegel ±37°, ≤ 400 m)
//   histDistanz  — je Merkmal (H, SSD, LA: Höhe, Holzdichte, Blattgröße) die Totalvariation der Art-Mittel (eine Art ein Punkt,
//                  20 Klassen in log10) gegen das Band der Erde (phyto-core ART_RAUM: Díaz et al. 2022 Tab. 2, log-normal, σ je
//                  Seite aus ±4 σ); H im Band des Baums (FAO ≥ 5 m, die gestutzte Ziehung); der Richter liest das größte der drei.
//                  Eine Art ohne Punkt im Merkmalsraum (die benannten Typen des Buchs) trägt keinen Wert: sie zählt als „ohne Punkt“.
const root = process.argv[2];
const r = require(root + "/scripts/lib/welt-orte.cjs").wirtAmGesetz(root);
const G = r.constructor.constructor("return globalThis")();
const P = G.__phytoCore;
const C = r.constructor.FOREST.cell, s = r._forestSeedInt(), g = new Map();
const darts = (gx, gz) => r._forestCellDarts(gx, gz, s, g).filter((d) => r._wildnisTraegt(d.x, d.z));
let h = 12345; const q = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296);
const t0 = Date.now();
const gang = new Set();
for (let i = 0; i < 400; i++) { const gx = Math.floor(((q() * 2 - 1) * 20000) / C), gz = Math.floor(((q() * 2 - 1) * 20000) / C); for (const d of darts(gx, gz)) gang.add(d.sp); }
const [px, pz, , tx, tz] = [-280.4, -1045.6, 1.7, -298.8, -1053.4];
const a0 = Math.atan2(tz - pz, tx - px), R = 400, bild = new Set();
for (let gz = Math.floor((pz - R) / C); gz <= Math.floor((pz + R) / C); gz++) for (let gx = Math.floor((px - R) / C); gx <= Math.floor((px + R) / C); gx++)
    for (const d of darts(gx, gz)) { const dx = d.x - px, dz = d.z - pz, dd = Math.hypot(dx, dz); if (dd > R || dd < 1) continue; let w = Math.atan2(dz, dx) - a0; w = Math.atan2(Math.sin(w), Math.cos(w)); if (Math.abs(w) <= (37 * Math.PI) / 180) bild.add(d.sp); }
const RAUM = P.ART_RAUM, B = 20;
if (!RAUM) { console.log(JSON.stringify({ artenPlanet: gang.size, artenImBild: bild.size, histDistanz: null, grund: "kein Merkmalsraum (phyto-core ART_RAUM fehlt)", arten: [...gang].sort(), ms: Date.now() - t0 })); process.exit(0); }
const erf = (x) => { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
const punkte = [], ohne = [];
for (const sp of gang) { const n = P.saatVon ? P.saatVon(sp) : -1; if (n < 0) { ohne.push(sp); continue; } punkte.push(P.artMerkmale ? P.artAusSaat(n).merkmale : P.artAusSaat(n).merkmale); }
const tv = {};
for (const k of ["H", "SSD", "LA"]) {
    const [m, lo0, hi0] = RAUM.merkmal[k].map(Math.log10), sl = (m - lo0) / 4, sh = (hi0 - m) / 4;
    const lo = k === "H" ? Math.log10(RAUM.form.baum[0]) : lo0, hi = k === "H" ? Math.log10(RAUM.form.baum[1]) : hi0;
    const cdf = (x) => (x < m ? 0.5 * (1 + erf((x - m) / sl / Math.SQRT2)) : 0.5 * (1 + erf((x - m) / sh / Math.SQRT2)));
    const e = []; for (let b = 0; b < B; b++) e.push(cdf(lo + ((b + 1) * (hi - lo)) / B) - cdf(lo + (b * (hi - lo)) / B));
    const E = e.reduce((a, c) => a + c, 0); for (let b = 0; b < B; b++) e[b] /= E;
    const p = new Array(B).fill(0); let n = 0;
    for (const M of punkte) { const v = M[k]; if (!(v > 0)) continue; const b = Math.min(B - 1, Math.max(0, Math.floor(((Math.log10(v) - lo) / (hi - lo)) * B))); p[b]++; n++; }
    tv[k] = n ? +(0.5 * p.reduce((sum, c, b) => sum + Math.abs(c / n - e[b]), 0)).toFixed(3) : null;
}
const med = {}; for (const k of ["H", "SSD", "LA"]) { const v = punkte.map((M) => M[k]).filter((x) => x > 0).sort((a, b) => a - b); med[k] = v.length ? +v[v.length >> 1].toPrecision(3) : null; }
const werte = Object.values(tv).filter((v) => v != null);
console.log(JSON.stringify({ artenPlanet: gang.size, artenImBild: bild.size, histDistanz: werte.length ? Math.max(...werte) : null, tv, median: med, erdeMittel: { H: RAUM.merkmal.H[0], SSD: RAUM.merkmal.SSD[0], LA: RAUM.merkmal.LA[0] }, mitPunkt: punkte.length, ohnePunkt: ohne.sort(), ms: Date.now() - t0 }));
