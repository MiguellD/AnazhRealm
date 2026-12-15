// Nerv des Ergänzers (Fluss): Kern- und Welt-Block aus der Seite, die Läufe der WELT (gelaende-core flussLaeufe, drei Saaten der
// Gelände-Linse, je Glied A · Sohlen-Gefälle · kornBett · auenBreite) durch bindung → WELT.KERN → lehren (des Kerns UND der Bindung);
// jede Größe allein durch derive + feld + build + bewege; Sprung der Uhr ↔ kalt. Schreibt nichts.
//   node nerv.cjs [jedes-n-te Glied, Vorgabe 1] [wurzel]
const fs = require("fs"), path = require("path");
const jede = +(process.argv[2] || 1), wurzel = process.argv[3] || path.resolve(__dirname, "../../../..");
const s = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const ka = s.indexOf("// KERN-ANFANG"), we = s.indexOf("// WELT-ENDE") + 12;
const lade = () => new Function(s.slice(ka, we) + "\n;return { KERN, WELT };")();
const { KERN, WELT } = lade(), K = WELT.KERN || KERN;
const t0 = Date.now();

// ---- 0. jede Ursache des Kerns gebunden? ----
const basis = WELT.bindung({}), bew = {};
for (const g of WELT.GROESSEN) for (const v of g.werte || [g.min, g.max]) { const p = WELT.bindung({ [g.name]: v }); for (const q of KERN.PARAMETER) if (p[q.name] !== basis[q.name]) bew[q.name] = (bew[q.name] || new Set()).add(g.name); }
const fest = { fx: "Blickpunkt des Baus — der Leser der Welt (Nähe, Zeile 11 der Liste)", fz: "Blickpunkt des Baus — der Leser der Welt (Nähe, Zeile 11 der Liste)" };
console.log(`Ursachen des Kerns gebunden ${KERN.PARAMETER.filter((q) => bew[q.name] || fest[q.name]).length} von ${KERN.PARAMETER.length}: ` + KERN.PARAMETER.map((q) => q.name + (bew[q.name] ? "←" + [...bew[q.name]].join("/") : fest[q.name] ? " (Leser)" : " UNGEBUNDEN")).join(" · "));

// ---- 1. jede Größe allein: derive · feld · build · bewege ----
const PKT = [[0.1, 0.02], [0.2, -0.05], [-0.15, 0.08], [0, 0], [0.3, 0.12], [-0.3, -0.1]];
const fake = () => ({ userData: { u: new Proxy({}, { get: (o, k) => o[k] || (o[k] = { value: { set(...a) { this.v = a; } } }) }) } });
function form(w, mitBau) {
  const p = WELT.bindung(w), d = K.derive(p), f = [];
  for (const [a, b] of PKT) { const r = K.feld(p, a * d.L, b * d.Wdw * d.w); f.push(r.hoehe, r.wasser, r.kies + r.sand, r.gras + r.wald); }
  const g = fake(); K.bewege(g, p, p.t); const u = g.userData.u, bw = ["delta", "qRel", "klar", "herbst", "kahl", "wind"].map((k) => u[k].value);
  let b = null; if (mitBau) { const B = K.build(p, 0.5, true); b = [B.schichten.length, B.hoehen.length ? B.hoehen[B.hoehen.length >> 1] : 0, B.kennwerte.cut, B.kennwerte.ox]; }
  return { d, f, bw: bw.map((v) => (typeof v === "number" ? v : JSON.stringify(v.v || v))), b };
}
const rel = (x, y) => Math.abs(x - y) > 1e-6 * (Math.abs(x) + Math.abs(y)) + 1e-9;
const jeAchse = {};
console.log("\nGröße            Achse       derive  feld max dh m  bewege  build");
const tB = Date.now(); let bauN = 0;
for (const g of WELT.GROESSEN) {
  const F = (g.werte || [g.min, (g.min + g.max) / 2, g.max]).map((v) => form({ [g.name]: v }, true)); bauN += F.length;
  let nd = 0, dh = 0, nb = 0, nbau = 0;
  for (let i = 1; i < F.length; i++) {
    for (const k of Object.keys(F[0].d)) if (typeof F[0].d[k] === "number" && rel(F[0].d[k], F[i].d[k])) nd++;
    for (let j = 0; j < F[0].f.length; j++) dh = Math.max(dh, Math.abs(F[0].f[j] - F[i].f[j]));
    nb += F[0].bw.filter((x, j) => (typeof x === "number" ? rel(x, F[i].bw[j]) : x !== F[i].bw[j])).length;
    nbau += F[0].b.filter((x, j) => rel(x, F[i].b[j])).length;
  }
  const pegel = F.slice(1).some((x) => rel(x.bw[0], F[0].bw[0]) || rel(x.bw[1], F[0].bw[1]));
  const traegt = nd > 0 || dh > 0.01 || nbau > 0 || pegel;
  (jeAchse[g.achse] = jeAchse[g.achse] || []).push(g.name + (traegt ? (nd || dh > 0.01 || nbau ? "" : " (Pegel in bewege)") : nb ? " (nur bewege: Wasser-Farbe/Pegel)" : " (bewegt nicht)"));
  if (traegt) jeAchse[g.achse].traegt = true;
  console.log(g.name.padEnd(17) + g.achse.padEnd(11) + String(nd).padStart(6) + dh.toFixed(3).padStart(14) + String(nb).padStart(8) + String(nbau).padStart(7));
}
const msBau = (Date.now() - tB) / bauN;
for (const [a, z] of Object.entries(WELT.ACHSEN)) console.log("  " + a.padEnd(11) + (z.gilt ? (jeAchse[a] && jeAchse[a].traegt ? "TRÄGT  " + jeAchse[a].join(", ") : "OFFEN  " + (z.offen || (jeAchse[a] || []).join(", "))) : "gilt nicht — " + z.grund));
// Nähe: build(p, naehe) mit naehe 0..1 (der Kern) gegen die Pixel-Zahl der Welt (feld-dsl entwurfNaehe)
{ const p = WELT.bindung({}), z = [0, 0.5, 1, 15, 120].map((n) => { const t = Date.now(), B = K.build(p, n, true); return n + ": " + B.hoehen.length + " Ecken des Bodens " + (Date.now() - t) + " ms"; }); console.log("  Nähe build(p, n): " + z.join(" · ")); }

// ---- 2. die Läufe der Welt ----
const W = require("./welt-laeufe.cjs")(wurzel);
const sätze = W.glieder.filter((_, i) => i % jede === 0);
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 9999 + 1; };
const satz = (g, i) => ({ koerper: "erde", saat: hash(g.saat + ":" + i), einzugKm2: g.A / 1e6, gefaelle: g.S, kornM: g.D50, auenM: W.G.auenBreite(g.k, g.A, 1), sohleUeberMeerM: g.y, breite: 48, spendeMm: W.spendeMmJahr, niederschlagMm: W.niederschlagMm, tJahrC: (W.tSommer + W.tWinter) / 2, decke: 1, eis: 0, weltJahr: 2018, landnutzung: 1, saison: (i * 0.137) % 1, stunde: (i * 0.291) % 1 }); // prettier-ignore
const falschB = {}, falschK = {}; let nB = 0, nK = 0, geklemmtQ = 0, gestellt = [], breiteF = [], steil = 0, ms = 0;
const t2 = Date.now();
sätze.forEach((g, i) => {
  const w = satz(g, i), R = WELT.rechne(w), p = R.p;
  const LB = WELT.lehren(w), LK = K.lehren(p);
  nB += LB.length; nK += LK.length;
  for (const l of LB) if (!l.wahr) (falschB[l.name] = falschB[l.name] || []).push(i);
  for (const l of LK) if (!l.wahr) (falschK[l.name] = falschK[l.name] || []).push(`${i}: A ${(g.A / 1e6).toFixed(2)} km² S ${g.S.toFixed(4)} D ${(p.D50 * 1000).toFixed(1)} mm Q ${p.Q.toFixed(3)} ist ${typeof l.ist === "number" ? l.ist.toFixed(3) : l.ist}`);
  if (R.Qroh < 0.05) geklemmtQ++;
  if (g.S > 0.15) steil++;
  if (R.gestellt !== 1) gestellt.push(R.gestellt);
  breiteF.push(R.d0.wAll / g.Wbank);
});
ms = (Date.now() - t2) / sätze.length;
const med = (a) => { const v = a.slice().sort((x, y) => x - y); return v.length ? v[v.length >> 1] : NaN; };
const q3 = (a) => { const v = a.slice().sort((x, y) => x - y); return v.length ? [v[0], v[v.length >> 1], v[v.length - 1]].map((x) => +x.toPrecision(3)).join(" / ") : "—"; };
console.log(`\n${sätze.length} Läufe der Welt (von ${W.glieder.length} Gliedern, jedes ${jede}.) · ${ms.toFixed(1)} ms je Satz (bindung + derive + Mäander-Geschichte + lehren)`);
console.log(`Lehren der Bindung ${nB}, falsch ${Object.values(falschB).reduce((s, a) => s + a.length, 0)} · Lehren des Kerns unter WELT.KERN ${nK}, falsch ${Object.values(falschK).reduce((s, a) => s + a.length, 0)}`);
for (const [n, a] of Object.entries(falschB)) console.log("  FALSCH Bindung " + n + " ×" + a.length);
for (const [n, a] of Object.entries(falschK)) console.log("  FALSCH Kern " + n + " ×" + a.length + " — " + a.slice(0, 3).join(" | "));
console.log(`Funde: Q_bf unter 0,05 m³/s geklemmt ${geklemmtQ} · Gefälle über 0,15 geklemmt ${steil} · Korn auf die Schwelle gestellt ${gestellt.length} (Faktor Min/Median/Max ${q3(gestellt)}) · Breite Kern/Welt (wAll / flussBreite) ${q3(breiteF)}`);

// ---- 3. Sprung der Uhr ↔ kalt ----
{
  const w = satz(sätze[0], 0), A = lade(), B = lade();
  const z = (X, w) => { const KK = X.WELT.KERN, p = X.WELT.bindung(w), d = KK.derive(p), r = KK.feld(p, 0.2 * d.L, 0.03 * d.L); return [r.hoehe, r.wasser, r.kies, r.alter].join(","); };
  z(A, Object.assign({}, w, { alterA: 3000, saison: 0.9 })); // A läuft vorher woanders hin
  const sprung = z(A, Object.assign({}, w, { alterA: 1200, saison: 0.2 })), kalt = z(B, Object.assign({}, w, { alterA: 1200, saison: 0.2 }));
  console.log(`Sprung der Uhr ↔ kalt: ${sprung === kalt ? "gleich (ungleich 0)" : "UNGLEICH " + sprung + " ↔ " + kalt}`);
}
console.log(`build ${msBau.toFixed(0)} ms je Bau (Mittel über die Größen) · Nerv ${((Date.now() - t0) / 1000).toFixed(1)} s`);
