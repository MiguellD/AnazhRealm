// DER SPIEGEL IN ZAHLEN (Ergänzer Felswand, 17.12.): beide Kerne am selben Satz — Gestein 3 (Granit), Wand 60–70 m, Hang ≈ 70°.
// node artifacts/entwurf/felswand-b/_ergaenzer/spiegel-zahl.cjs   → Zahlen auf stdout
const fs = require("fs"), path = require("path");
const WURZEL = path.join(__dirname, "../../../..");
const H = require(path.join(WURZEL, "scripts/lib/asset-worker-harness.cjs"));
const lies = (d) => fs.readFileSync(path.join(WURZEL, d), "utf8");
const C = H.kernAusText([lies("vendor/simplex-noise.js"), lies("samen-core.js"), lies("planet-core.js"), lies("gelaende-core.js")]);
const GK = C.__gelaendeCore;
const S = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const cut = (a, e) => S.slice(S.indexOf(a), S.indexOf(e) + e.length);
const K = new Function(cut("// KERN-ANFANG", "// KERN-ENDE") + "\nreturn { derive, massiv, fels, planC, zfKern, gAt, rauh, TYPEN, PARAMETER, punkt, oberkante, sonne, D: null };")();
const R = Math.PI / 180;
const zeile = GK.FELSWAND.GESTEIN[2];
console.log("Tafel der Welt, Gestein 3:", zeile.name, "· bankMedian", zeile.bankMedian, "· einfallen", zeile.einfallen, "(−1 = Schalen folgen der Wand) · kluftIndex", zeile.kluftIndex, "· hart", zeile.hartAnteil);
// der gehobene Satz für den Beweis: derselbe Kern, die Ausbruchnische nur in 4 % statt 22 % der Zellen (im Bild las sie sich als Tor)
const K2 = new Function(cut("// KERN-ANFANG", "// KERN-ENDE").replace("if (hz < 0.22) {", "if (hz < 0.04) {") + "\nreturn { derive, massiv, rauh, TYPEN };")();
module.exports = { GK, K, K2, C };
if (require.main !== module) return;
// 1 · die Geologie der Welt für Granit, ohne und mit Feld-Faltung des Orts
for (const f of [0, 0.3, 0.7, 1]) {
  const G = GK.felsGeoGestein(3, f, 0, 0);
  const lam = G.k > 0 ? (2 * Math.PI) / G.k : null;
  console.log(`felsGeoGestein(3, faltung ${f}): te ${G.te.toFixed(3)} (Einfallen ${(Math.atan(G.te) / R).toFixed(1)}°) · amp ${G.amp.toFixed(2)} m · λ ${lam ? lam.toFixed(1) + " m" : "—"} · bf ${G.bf.toFixed(3)} · Bank-Median ${(G.bf * 0.9 * Math.sqrt(0.35 * 2.2)).toFixed(2)} m`);
}
// 2 · die Bankfuge gegen die Höhenlinie: auf einer glatten Wand von 60 × 60 m (Neigung 70°, eine Rinne) — welchen Winkel schließt die
//     Fuge (Isolinie der Bank-Fläche s) mit der Höhenlinie (Isolinie von y)? Gemessen über den Gradienten auf der Fläche.
const G0 = GK.felsGeoGestein(3, 0, 0, 0);
const flaeche = (x, y) => -y / Math.tan(70 * R) + 6 * Math.exp(-((x / 9) ** 2)) * 1 + 3 * Math.sin(x / 11); // z(x, y): glatter Hang mit Rinne und Rippe
let wSum = 0, wMax = 0, n = 0;
for (let x = -30; x <= 30; x += 2) for (let y = 2; y <= 58; y += 2) {
  const d = 0.05, z = flaeche(x, y);
  const s = (xx, yy) => { const zz = flaeche(xx, yy); return GK.felsBankY(G0, yy, xx * G0.cs + zz * G0.sn); };
  const gx = (s(x + d, y) - s(x - d, y)) / (2 * d), gy = (s(x, y + d) - s(x, y - d)) / (2 * d);
  const w = Math.abs(Math.atan2(gx, gy)) / R; // 0° = die Fuge liegt genau auf der Höhenlinie (Gradient von s ∥ Gradient von y)
  wSum += w; wMax = Math.max(wMax, w); n++;
}
console.log(`Welt, Granit, glatte Wand 60×60 m: Winkel Fuge ↔ Höhenlinie im Mittel ${(wSum / n).toFixed(2)}°, höchstens ${wMax.toFixed(2)}° (${n} Proben) — die Fuge IST die Höhenlinie`);
// 3 · wandKoerper der Welt an dieser Wand: Stufe T und welcher Teil der Fläche Sims ist
{
  const bank = G0.bf * 0.9 * Math.sqrt(0.35 * 2.2), T = bank * Math.ceil(4.5 / bank);
  const J = (6.1 * zeile.bankMedian) / zeile.kluftIndex;
  const tc = Math.tan(77 * R), ts = Math.tan(35 * R), s = Math.tan(70 * R), a = G0.sand;
  let pR = (a * s) / tc, pS = ((1 - a) * s) / ts; if (pR + pS > 1) { const q = pR + pS; pR /= q; pS /= q; }
  console.log(`Welt wandKoerper: Stufe T ${T.toFixed(2)} m · Kluft J ${J.toFixed(1)} m (Gross 1993) · Kliff ${(pR * 100).toFixed(0)} % · Halde ${(pS * 100).toFixed(1)} % · Sims ${((1 - pR - pS) * 100).toFixed(0)} % je Stufe — die Stufe folgt felsBankY(h) = der Höhenlinie`);
  const N = { wl: -1e9 }, F = { kluft: J, tc, ts };
  let ohne = 0, mit = 0;
  for (let y = 0; y < 60; y += 0.25) { ohne += Math.abs(GK.wandKoerper(N, G0, null, 0, -y / s, y, s, null)); mit += Math.abs(GK.wandKoerper(N, G0, F, 0, -y / s, y, s, null)); }
  console.log(`  |Δh| im Mittel über 60 m Höhe: ohne Tafel (F null) ${(ohne / 240).toFixed(3)} m · mit Tafel ${(mit / 240).toFixed(3)} m`);
}
// 4 · der Entwurf am selben Satz: Granit-Bigwall mit Höhe 65 m
{
  const p = { ...K.TYPEN["Granit-Bigwall"], hoehe: 65, saat: 7 };
  const D = K.derive(p);
  console.log(`Entwurf derive(Granit, H 65): β ${(D.beta / R).toFixed(1)}° · massig ${D.massig.toFixed(2)} · Großzelle S1 ${D.S1} m · Schale ${D.schale.toFixed(2)} m · Kluft k ${D.k} m · Pfeiler/Rinne Ag ${D.Ag.toFixed(1)} m · Patina τ ${D.tauPatina.toFixed(0)} a · Flechte τ ${D.tauFlechte.toFixed(0)} a · Kantenrundung r0 ${D.rr0.toFixed(2)} m`);
  // die Relief-Amplitude der Haut (massiv.dz) über 60 × 60 m und der Anteil der Fläche, die gegen die Höhenlinie gerichtet ist
  let mn = 1e9, mx = -1e9, stufen = 0, nn = 0, schief = 0;
  for (let x = -30; x <= 30; x += 0.5) { let prev = null; for (let y = 2; y <= 62; y += 0.5) { const dz = K.massiv(D, x, y, 0.25).dz; mn = Math.min(mn, dz); mx = Math.max(mx, dz); if (prev != null && Math.abs(dz - prev) > 0.3) stufen++; prev = dz; nn++; } }
  for (let x = -30; x <= 30; x += 2) for (let y = 4; y <= 60; y += 2) {
    const d = 0.25, gx = (K.massiv(D, x + d, y, 0.25).dz - K.massiv(D, x - d, y, 0.25).dz) / (2 * d), gy = (K.massiv(D, x, y + d, 0.25).dz - K.massiv(D, x, y - d, 0.25).dz) / (2 * d);
    if (Math.abs(gx) > 0.05 && Math.abs(Math.atan2(gx, gy)) / R > 20) schief++;
  }
  console.log(`Entwurf massiv(): Relief der Haut ${mn.toFixed(1)} … ${mx.toFixed(1)} m (Spanne ${(mx - mn).toFixed(1)} m) · Kanten > 0,3 m je 0,5 m ${((100 * stufen) / nn).toFixed(1)} % · Kanten schräg zur Höhenlinie (> 20°) ${schief} von ${31 * 29}`);
}
