// Nerv des Ergaenzers (von Hand, bis der Leser des Welt-Blocks steht, PLAN A147): Kern- und Welt-Block aus der Seite schneiden,
// mit new Function laden, jede Groesse allein ueber ihren Bereich fahren und lesen, was sie bewegt — derive, feld (die Form), der
// Ausbruch (aktiv, Front, Explosionen zur Uhr) und build(p, naehe, nurWerk) wie die Welt baut (Saeule, Strom, Dreiecke); dann die
// Vulkane der Welt (planetVulkane) mit dem Wind der Welt (phyto-wetter) durch bindung -> WELT.KERN -> lehren, und jeden Vulkan durch
// einen Ausbruch von der Unruhe bis nach dem Ende. Schreibt nichts.  node nerv.cjs [wurzel]
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const wurzel = process.argv[2] || path.resolve(__dirname, "../../../..");
const s = fs.readFileSync(path.join(wurzel, "artifacts/entwurf/vulkanausbruch-b/index.html"), "utf8");
const ka = s.indexOf("// KERN-ANFANG"), ke = s.indexOf("// KERN-ENDE") + 12, wa = s.indexOf("// WELT-ANFANG"), we = s.indexOf("// WELT-ENDE") + 12;
console.log("Kern-Block sha256/16 " + crypto.createHash("sha256").update(s.slice(ka, ke), "utf8").digest("hex").slice(0, 16).toUpperCase() + " · Welt-Block " + (we - wa) + " Zeichen · Welt direkt nach Kern: " + (s.slice(ke, wa).trim() === ""));
const { KERN, WELT } = new Function(s.slice(ka, we) + "\n;return { KERN, WELT };")();
const K2 = WELT.KERN || KERN;
console.log("WELT.KERN: " + (WELT.KERN ? "ja" : "nein") + " · UEBERSCHRIEBEN " + (WELT.UEBERSCHRIEBEN || []).length + ": " + (WELT.UEBERSCHRIEBEN || []).map((u) => u.name + " (" + u.lehre + ")").join(" · "));

// ---- 0. die Ursachen des Kerns: welche Groesse der Bindung bindet sie? ----
const basisP = WELT.bindung({}), proben = [{}];
for (const g of WELT.GROESSEN) for (const v of g.werte ? g.werte : [g.min, g.max]) proben.push({ [g.name]: v });
for (const art of ["hotspot", "ruecken", "trapp"]) proben.push({ art }, { art, aktiv: 0 });
const bewegt = {};
for (const pr of proben) { const p = WELT.bindung(pr); for (const q of KERN.PARAMETER) if (p[q.name] !== basisP[q.name]) bewegt[q.name] = true; }
const fest = { buehne: "0: die Kulisse Fuego ist Studio, die Welt traegt den Ort (feld-dsl baut nurWerk)" };
const gebunden = KERN.PARAMETER.filter((q) => bewegt[q.name] || fest[q.name]);
console.log(`\nUrsachen des Kerns gebunden ${gebunden.length} von ${KERN.PARAMETER.length}: ` + KERN.PARAMETER.map((q) => q.name + (bewegt[q.name] ? "" : fest[q.name] ? " (fest: " + fest[q.name] + ")" : " (UNGEBUNDEN)")).join(" · "));

// ---- 1. jede Groesse allein: was bewegt sie? ----
const PUNKTE = [];
for (const r of [0, 60, 150, 300, 600, 1200, 2500, 5000, 10000, 20000, 40000]) for (const a of [0, 2.1, 4.2]) PUNKTE.push([r * Math.sin(a), r * Math.cos(a)]);
const NAEHE = { pix: 0.004, dichte: 64 };
function form(w, mitBau) {
  const p = WELT.bindung(w), d = K2.derive(p), f = [];
  const o = new Float32Array(4);
  for (const [x, z] of PUNKTE) { K2.feld(p, x, z, o); f.push(o[0], o[1], o[2], o[3]); }
  // der Ausbruch zur Uhr: Taetigkeit, Front, Explosionen der letzten 10 min, Saeule
  const a = [K2.aktiv(p, p.t), K2.front(p, p.t), K2.explosionen(p, p.t - 600, p.t).length, d.Hsaeule, d.Lstrom];
  let b = null;
  if (mitBau) { const B = K2.build(p, NAEHE, true), S = B.schichten; b = { dreiecke: B.dreiecke, saeule: S.saeule ? [...S.saeule.min, ...S.saeule.max] : [], strom: S.strom ? [S.strom.pos[0], S.strom.pos[2], S.strom.pos[S.strom.pos.length - 3], S.strom.pos[S.strom.pos.length - 1]] : [] }; }
  return { p, d, f, a, b };
}
const rel = (x, y) => Math.abs(x - y) > 1e-6 * (Math.abs(x) + Math.abs(y)) + 1e-9;
function abstand(A, B) {
  let nd = 0; for (const k of Object.keys(A.d)) { const a = A.d[k], b = B.d[k]; if (typeof a === "number" && typeof b === "number" && rel(a, b)) nd++; }
  let dh = 0, dk = 0; for (let i = 0; i < A.f.length; i += 4) { dh = Math.max(dh, Math.abs(A.f[i] - B.f[i])); for (let c = 1; c < 4; c++) dk = Math.max(dk, Math.abs(A.f[i + c] - B.f[i + c])); }
  const ausbruch = A.a.some((x, i) => rel(x, B.a[i]));
  let bau = 0; if (A.b && B.b) { if (A.b.dreiecke !== B.b.dreiecke) bau++; const va = [...A.b.saeule, ...A.b.strom], vb = [...B.b.saeule, ...B.b.strom]; if (va.length !== vb.length || va.some((x, i) => Math.abs(x - vb[i]) > 0.5)) bau++; }
  return { nd, dh, dk, ausbruch, bau };
}
const t0 = Date.now();
const jeAchse = {};
const merke = (achse, was, traegt) => { (jeAchse[achse] = jeAchse[achse] || []); if (traegt && !jeAchse[achse].traegt) { jeAchse[achse].traegt = true; jeAchse[achse].push(was); } };
console.log("\nGroesse          Achse      derive  feld dh m  Decke    Ausbruch  build   H vorher -> nachher m");
for (const g of WELT.GROESSEN) {
  const stellen = g.werte ? g.werte : [g.min, g.max];
  const F = stellen.map((v) => form({ [g.name]: v }, true));
  let best = { nd: 0, dh: 0, dk: 0, ausbruch: false, bau: 0 };
  for (let i = 1; i < F.length; i++) { const a = abstand(F[0], F[i]); best.nd = Math.max(best.nd, a.nd); best.dh = Math.max(best.dh, a.dh); best.dk = Math.max(best.dk, a.dk); best.ausbruch = best.ausbruch || a.ausbruch; best.bau = Math.max(best.bau, a.bau); }
  const traegt = best.dh > 0.5 || best.dk > 0.01 || best.ausbruch || best.bau > 0;
  merke(g.achse, g.name + " (" + [best.dh > 0.5 || best.dk > 0.01 ? "Form" : "", best.ausbruch ? "Ausbruch" : "", best.bau ? "build" : ""].filter(Boolean).join("+") + ")", traegt);
  if (!traegt) (jeAchse[g.achse] = jeAchse[g.achse] || []).push(g.name + " (bewegt nicht)");
  console.log(g.name.padEnd(16) + g.achse.padEnd(11) + String(best.nd).padStart(6) + best.dh.toFixed(1).padStart(11) + best.dk.toFixed(3).padStart(7) + String(best.ausbruch).padStart(10) + String(best.bau).padStart(6) + "   " + F.map((x) => x.d.H.toFixed(0)).join(" -> "));
}
console.log("\nje Art als Basis (ohne build) — feld max dh m · Ausbruch bewegt:");
for (const g of WELT.GROESSEN) {
  if (g.werte) continue;
  const zs = [];
  for (const art of ["bogen", "hotspot", "ruecken", "trapp"]) {
    const F = [g.min, g.max].map((v) => form({ art, alterMa: art === "hotspot" ? 1 : 0, [g.name]: v }, false));
    const a = abstand(F[0], F[1]); zs.push(art + " " + a.dh.toFixed(1) + (a.ausbruch ? "+A" : ""));
    merke(g.achse, g.name + " am " + art, a.dh > 0.5 || a.dk > 0.01 || a.ausbruch);
  }
  console.log("  " + g.name.padEnd(15) + zs.join(" · "));
}
// Naehe: das zweite Argument von build (die Welt reicht es, nicht die Bindung)
{
  // so ruft die Welt: build(p, naehe, true) mit naehe = Pixel als ZAHL (feld-dsl.js entwurfNaehe, _entwurfBauen); daneben das Studio-Auge
  const p = WELT.bindung({ art: "hotspot", alterMa: 0.3 }), d = K2.derive(p), welt = [], auge = [], o = new Float32Array(4);
  for (const px of [15, 120, 1050]) { const t = Date.now(), B = K2.build(p, px, true); welt.push(`${px} px: ${B.dreiecke} Dreiecke ${Date.now() - t} ms`); }
  for (const ab of [5000, 500, 2]) { const cz = 0.5 * d.R, cy = K2.feld(p, 0, cz, o)[0] + ab, t = Date.now(), B = K2.build(p, { cx: 0, cz, cy, pix: 0.0006 }, true); auge.push(`Auge ${ab} m ueber der Flanke: ${B.dreiecke} Dreiecke ${Date.now() - t} ms`); }
  const zahl = (L) => new Set(L.map((x) => +x.split(": ")[1].split(" ")[0])).size;
  console.log("\nNaehe — wie die Welt ruft (Zahl): " + welt.join(" · ") + "\n      — Studio-Auge {cx,cy,cz,pix}: " + auge.join(" · "));
  (jeAchse["Nähe"] = jeAchse["Nähe"] || []).push(`die Zahl der Welt bewegt build ${zahl(welt) > 1 ? "JA" : "NICHT"} (${zahl(welt)} Stufen), das Auge des Studios ${zahl(auge)} Stufen`);
  if (zahl(welt) > 1) jeAchse["Nähe"].traegt = true;
}
console.log("\nACHSEN:");
let traegtN = 0, giltNicht = 0, offen = 0;
for (const [a, z] of Object.entries(WELT.ACHSEN)) {
  const j = jeAchse[a];
  const st = z.gilt ? (j && j.traegt ? (traegtN++, "TRAEGT  " + j.join(", ")) : (offen++, "OFFEN   " + (j ? j.join(", ") : "keine Groesse"))) : (giltNicht++, "gilt nicht — " + z.grund);
  console.log("  " + a.padEnd(11) + st);
}
console.log(`Matrix: traegt ${traegtN} · gilt nicht ${giltNicht} · offen ${offen} von ${Object.keys(WELT.ACHSEN).length} · ${Date.now() - t0} ms`);

// ---- 2. die Vulkane der Welt, mit dem Wind der Welt ----
require(path.join(wurzel, "samen-core.js"));
const P = require(path.join(wurzel, "planet-core.js"));
require(path.join(wurzel, "phyto-wetter.js"));
const W = globalThis.__phytoNaht;
const EINGANG = globalThis.__samenCore.EINGANG;
let t1 = Date.now();
const plan = P.planetPlan(EINGANG, P.PLANET_ERDE), S = P.planetScheibe(plan, 0);
const og = (() => { try { require(path.join(wurzel, "gelaende-core.js")); return globalThis.__gelaendeCore.ortGesetz(); } catch (e) { return null; } })();
const A = og ? P.planetAnker(plan, 0, og) : { breite: 0.7, laenge: 0 };
const liste = []; P.planetVulkane(S, A.breite, A.laenge, 20100, liste);
const K = {};
const msWelt = Date.now() - t1;
const SAAT = "heimat", JAHR = 2018;
const wg = W.windGrund(SAAT), windri = (Math.atan2(wg.x, wg.z) * 180 / Math.PI + 360) % 360;
// der Leser der Welt: der Wind am Ort beim Beginn des Ausbruchs, in der halben Hoehe der Saeule (wetterFeldAm am Anker, Uhr = Tag × 86 400)
function windAm(w) {
  const p0 = WELT.bindung(w), h = Math.max(10, 0.5 * K2.derive(p0).Hsaeule);
  const o = W.wetterFeldAm(SAAT, 0, 0, Math.max(0, p0.weltBeginnTag) * 86400, null, {}, {}, JAHR);
  return Math.min(30, o.wind * W.WIND_FELD.sturmMS * W.windProfil(h));
}
t1 = Date.now();
const ART = ["keiner", "bogen", "hotspot", "ruecken", "trapp"];
const zeilen = liste.map((v) => {
  P.planetKlima(S, v.breite * 180 / Math.PI, v.laenge * 180 / Math.PI, -1, K);
  const w = Object.assign({}, v, { g: plan.koerper.g, regenMm: K.niederschlagMm, jahr: JAHR, weltTag: 100, windri });
  w.windMs = windAm(w);
  return { v, w };
});
const msKlima = Date.now() - t1;
t1 = Date.now();
let rohN = 0, rohF = 0; for (const z of zeilen) { z.p = WELT.bindung(z.w); for (const l of KERN.lehren(z.p)) { rohN++; if (!l.ok) rohF++; } z.dRoh = KERN.derive(z.p); z.d = K2.derive(z.p); }
const msBind = Date.now() - t1;
t1 = Date.now();
let lehrenN = 0, falsch = {}; for (const z of zeilen) for (const l of WELT.lehren(z.w)) { lehrenN++; if (!l.wahr) (falsch[l.name] = falsch[l.name] || []).push(ART[z.v.art] + " " + l.ist); }
const msLehren = Date.now() - t1;
const o4 = new Float32Array(4); t1 = Date.now(); let nf = 0;
for (const z of zeilen.slice(0, 50)) for (let i = 0; i < 400; i++) { K2.feld(z.p, (i % 20 - 10) * z.d.R / 8, ((i / 20) | 0) * z.d.R / 8 - z.d.R * 1.25, o4); nf++; }
const usFeld = (Date.now() - t1) * 1000 / nf;
console.log(`\nWELT: ${liste.length} Vulkane (${msWelt} ms Plan+Liste, ${msKlima} ms Klima+Wind) · bindung+derive ${msBind} ms (${(msBind * 1000 / liste.length).toFixed(0)} µs je Vulkan) · lehren ${msLehren} ms · feld ${usFeld.toFixed(2)} µs je Punkt · Wind nach ${windri.toFixed(0)}°`);
const je = {}; for (const z of zeilen) (je[ART[z.v.art]] = je[ART[z.v.art]] || []).push(z);
const q = (a, f) => { const b = a.map(f).sort((x, y) => x - y); return [b[0], b[b.length >> 1], b[b.length - 1]]; };
const g3 = (x) => (Math.abs(x) >= 100 ? x.toFixed(0) : x.toPrecision(2));
for (const [art, Z] of Object.entries(je)) {
  const typ = { Schild: 0, Kegel: 0, Strato: 0, Dom: 0, Maar: 0 }; let cal = 0, akt = 0, lauf = 0;
  for (const z of Z) { const d = z.d; if (d.phreato > 0.4) typ.Maar++; else { const m = Math.max(d.wSchild, d.wKegel, d.wStrato, d.wDom); typ[m === d.wSchild ? "Schild" : m === d.wKegel ? "Kegel" : m === d.wStrato ? "Strato" : "Dom"]++; } if (d.Rcal > 1000) cal++; if (z.v.aktiv) akt++; if (K2.aktiv(z.p, z.p.t) > 0.5) lauf++; }
  const ak = Z.filter((z) => z.v.aktiv);
  console.log(`  ${art.padEnd(8)} ${String(Z.length).padStart(4)} · aktiv ${akt}, jetzt im Ausbruch ${lauf} · Formtyp ${Object.entries(typ).filter((e) => e[1]).map((e) => e[0] + " " + e[1]).join(" · ")} · Caldera > 2 km ${cal} · Gipfel ueber Meer ${q(Z, (z) => z.d.H + z.v.hoeheKm * 1000).map((x) => (x / 1000).toFixed(2)).join("/")} km`
    + (ak.length ? ` · Ruhe ${q(ak, (z) => z.p.weltEndeTag - z.p.weltBeginnTag).map(g3).join("/")} d Dauer · rate ${q(ak, (z) => z.p.rate).map(g3).join("/")} m³/s · Saeule ${q(ak, (z) => z.d.Hsaeule / 1000).map(g3).join("/")} km · Strom ${q(ak, (z) => z.d.Lstrom / 1000).map(g3).join("/")} km · Wind ${q(ak, (z) => z.p.wind).map(g3).join("/")} m/s` : ""));
}
console.log(`Lehren der Bindung ${lehrenN}, falsch ${Object.values(falsch).reduce((a, b) => a + b.length, 0)}`);
for (const [n, l] of Object.entries(falsch)) console.log("  FALSCH " + n + " ×" + l.length + ": " + l.slice(0, 4).join(" | "));
console.log(`Kern-Lehren ROH (vorher) ${rohN}, falsch ${rohF}`);
let kl = 0, kf = {}; for (const z of zeilen) for (const l of K2.lehren(z.p)) { kl++; if (!l.ok) (kf[l.name] = kf[l.name] || []).push(ART[z.v.art] + " " + l.ist); }
console.log(`Kern-Lehren mit WELT.KERN ${kl}, falsch ${Object.values(kf).reduce((a, b) => a + b.length, 0)}`);
for (const [n, l] of Object.entries(kf)) console.log("  KERN FALSCH " + n + " ×" + l.length + ": " + l.slice(0, 4).join(" | "));

// ---- 3. jeder Vulkan durch einen Ausbruch: von der Unruhe (−20 d) bis nach dem Ende, und durch zehn Ausbrueche ----
t1 = Date.now();
let aN = 0, aF = {}, kN = 0, kF = {}, sprung = 0, frontRueck = 0, ueber = 0;
const zahl = (l, F, name, ist) => (F[name] = F[name] || []).push(ist);
for (const z of zeilen) {
  if (!z.v.aktiv) continue;
  const b = z.p.weltBeginnTag, e = z.p.weltEndeTag, tage = [b - 20, b - 1, b, b + 0.01, b + 0.5 * (e - b), e - 0.01, e + 0.1, e + 3];
  let vorFront = -1;
  for (const tg of tage) {
    const w = Object.assign({}, z.w, { weltTag: tg });
    for (const l of WELT.lehren(w)) { aN++; if (!l.wahr) zahl(l, aF, l.name, ART[z.v.art] + " " + l.ist); }
    const p = WELT.bindung(w);
    for (const l of K2.lehren(p)) { kN++; if (!l.ok) zahl(l, kF, l.name, ART[z.v.art] + " " + l.ist); }
    const fr = K2.front(p, p.t); if (tg >= b && p.weltBeginnTag === b) { if (fr < vorFront - 1e-6) frontRueck++; vorFront = fr; }
  }
  // zehn Ausbrueche weiter: Fenster ueberlappen nie, und ein Sprung der Uhr gibt denselben Satz wie der Lauf dorthin
  let tg = e + 1;
  for (let i = 0; i < 10; i++) {
    const w = Object.assign({}, z.w, { weltTag: tg }), p = WELT.bindung(w);
    for (const l of WELT.lehren(w)) { aN++; if (!l.wahr) zahl(l, aF, l.name, ART[z.v.art] + " " + l.ist); }
    for (const l of K2.lehren(p)) { kN++; if (!l.ok) zahl(l, kF, l.name, ART[z.v.art] + " " + l.ist); }
    const kalt = new Function(s.slice(ka, we) + "\n;return WELT;")().bindung(w);
    if (i === 0 && JSON.stringify(kalt) !== JSON.stringify(p)) sprung++;
    if (p.weltBeginnTag > tg + 30 + 1e-6) ueber++;
    tg = p.weltEndeTag + 1;
  }
}
console.log(`\nAUSBRUCH von der Unruhe bis nach dem Ende (8 Uhren) und 10 Ausbrueche weiter, ${zeilen.filter((z) => z.v.aktiv).length} aktive Vulkane: Lehren der Bindung ${aN}, falsch ${Object.values(aF).reduce((a, b) => a + b.length, 0)} · Kern-Lehren ${kN}, falsch ${Object.values(kF).reduce((a, b) => a + b.length, 0)} · Front rueckwaerts ${frontRueck} · Beginn > Uhr + 30 d ${ueber} · Sprung ↔ kalt ungleich ${sprung} · ${Date.now() - t1} ms`);
for (const [n, l] of Object.entries(aF)) console.log("  FALSCH " + n + " ×" + l.length + ": " + l.slice(0, 3).join(" | "));
for (const [n, l] of Object.entries(kF)) console.log("  KERN FALSCH " + n + " ×" + l.length + ": " + l.slice(0, 3).join(" | "));

// ---- 4. Kosten: build wie die Welt (nurWerk) an drei Vulkanen, alt (roher Kern) ↔ WELT.KERN ----
for (const art of [1, 2, 3]) {
  const z = zeilen.find((x) => x.v.art === art && x.v.aktiv); if (!z) continue;
  const n0 = { pix: 0.0006 };
  let ta = Date.now(); const b0 = KERN.build(Object.assign({}, z.p, { saat: z.p.saat }), n0, true); ta = Date.now() - ta;
  let tb = Date.now(); const b1 = K2.build(z.p, n0, true); tb = Date.now() - tb;
  console.log(`build ${ART[art]}: roh ${ta} ms ${b0.dreiecke} Dreiecke · WELT.KERN ${tb} ms ${b1.dreiecke} Dreiecke`);
}
const hw = zeilen.map((z) => z.v.hoeheKm * 1000), H = zeilen.map((z) => z.d.H);
console.log(`Zwilling Hoehe: Welt ${Math.round(Math.min(...hw))} … ${Math.round(Math.max(...hw))} m ueber Meer · Entwurf ${Math.round(Math.min(...H))} … ${Math.round(Math.max(...H))} m ueber Fuss`);
