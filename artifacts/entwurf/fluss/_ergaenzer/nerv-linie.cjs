// Nerv der LINIE (Fluss, Ergänzer 16.12.): echte Läufe der Welt (gelaende-core flussLaeufe, drei Saaten der Gelände-Linse) →
// lage = { bahn, grund } nach ergaenzer.md „Was die Welt der Linie reicht“ → WELT.KERN.build(p, naehe, true, auge, lage) und misst
// die drei Lehren des Vertrags je Lauf: Fenster-Naht (≤ 1 mm) · kein Werk schwebt oder steckt (≤ 2 cm) · Spiegel zwischen Sohle und
// Bordvoll, fällt stromab. Dazu Kosten (nah, fern), Dreiecke, die Uhr (Sprung ↔ kalt) und die Tafel (bahn-tafel.png).
//   node nerv-linie.cjs [Zahl der Läufe, Vorgabe 36] [wurzel]
// DIE BAHN, WIE SIE DIE WELT REICHT, ist hier nachgebildet (die Seite der Welt baut platz4, stamm/wasser-hydro.js _linieRufen):
//   x, z, A, Sohle aus den Gliedern (Sohle linear ba → bb längs t, stromab streng fallend), s = Lauflänge ab dem Ende des Laufs,
//   breite und Bordvoll-Tiefe aus der Tafel des Kerns über log A (derive der Welt je Glied, zwischen den Gliedern stetig),
//   Spiegel = Sohle + 0,62 · Bordvoll-Tiefe (das Mittel; stromab nie steigend). DER GRUND: der Querschnitt (profil des Kerns, Talweg
//   zum Außenufer) bis Bordvoll, die Aue darüber, jenseits davon das Relief der Welt (gelaende-core hoehe, 8-m-Raster der Welt).
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const nLaeufe = +(process.argv[2] || 36), wurzel = process.argv[3] || path.resolve(__dirname, "../../../..");
const seite = fs.readFileSync(process.env.NERV_SEITE || path.join(__dirname, "..", "index.html"), "utf8");
const ka = seite.indexOf("// KERN-ANFANG"), we = seite.indexOf("// WELT-ENDE") + 12;
const lade = () => new Function(seite.slice(ka, we) + "\n;return { KERN, WELT };")();
const { KERN, WELT } = lade(), K = WELT.KERN;
const lade2 = () => new Function(seite.slice(ka, we) + "\n;return typeof GESETZ_WELT !== \"undefined\" ? GESETZ_WELT : null;")();
const lies = (d) => fs.readFileSync(path.join(wurzel, d), "utf8");
const H = require(path.join(wurzel, "scripts/lib/asset-worker-harness.cjs"));
const c = H.kernAusText([lies("vendor/simplex-noise.js"), lies("samen-core.js"), lies("planet-core.js"), lies("gelaende-core.js")]);
const G = c.__gelaendeCore, g0 = G.GRUND;
const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
const sm = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const og = G.ortGesetz(null), kh = og.klimaHeute;
const hash = (s) => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return ((h >>> 0) % 9999) + 1; };
function profil(u, a) { const u0 = 0.38 * a, s = Math.sign(a) || 1; let v = u - u0; if (v * s > 0) { v /= 1 - Math.abs(u0) + 1e-6; return Math.max(0, 1 - Math.pow(Math.abs(v), 2.6 + 4 * Math.abs(a))); } v /= 1 + Math.abs(u0); return Math.max(0, 1 - Math.pow(Math.abs(v), 1.35 - 0.3 * Math.abs(a))); } // prettier-ignore

// ---- 1. die Läufe der Welt, je Lauf die ganze Bahn ----
const saaten = ["anazh-realm-seed", "w-sweepalpha0001-aaaaaa", "w-sweepbeta00002-bbbbbb"];
const laeufe = [];
for (const saat of saaten) {
  const L = G.lageAus({ seed: saat, baseHeight: g0.basis, waterLevel: g0.basis - g0.meerUnterBasis, ort: null, erbgut: { terme: G.erbgutNormal(undefined), wildnis: 1 }, regionSize: g0.kachel }, c.SimplexNoise); // prettier-ignore
  for (const l of G.flussLaeufe(L, -3072, -3072, 3072, 3072, 4)) laeufe.push({ L, saat, k: l.k, ende: l.ende, glieder: l.glieder });
}
function bahnVoll(R) {
  const X = [], Z = [], T = [], GI = [];
  R.glieder.forEach((gl, gi) => gl.bahn.forEach((b, q) => { if (gi > 0 && q === 0) return; X.push(b.x); Z.push(b.z); T.push(b.t); GI.push(gi); }));
  const n = X.length, cum = new Float64Array(n);
  for (let i = 1; i < n; i++) cum[i] = cum[i - 1] + Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]);
  // je Glied der Satz der Welt → die Tafel des Kerns (breite wAll, Bordvoll-Tiefe h) am Anfang des Glieds
  const tafel = R.glieder.map((gl, gi) => {
    const sehne = Math.max(1, Math.hypot(gl.bx - gl.ax, gl.bz - gl.az));
    const w = { koerper: "erde", saat: hash(R.saat + ":" + gi + ":" + gl.ax), einzugKm2: gl.A / 1e6, gefaelle: Math.max(0, gl.ba - gl.bb) / sehne, kornM: G.kornBett(gl.A) / 1000, auenM: G.auenBreite(R.k, gl.A, 1), sohleUeberMeerM: gl.bb - (R.L.waterLevel || 0), breite: 48, spendeMm: kh.spendeMm, niederschlagMm: kh.niederschlagMm, tJahrC: (kh.sommer + kh.winter) / 2, decke: 1, eis: 0, weltJahr: 2018, landnutzung: 1, saison: 0.45, stunde: 0.4 }; // prettier-ignore
    const p = WELT.bindung(w), d = K.derive(p);
    return { w, p, b: d.wAll, h: d.h, A: gl.A };
  });
  const B = { n, x: X, z: Z, s: new Float64Array(n), so: new Float64Array(n), sp: new Float64Array(n), b: new Float64Array(n), hB: new Float64Array(n), A: new Float64Array(n), gi: GI, tafel, cum, len: cum[n - 1] };
  for (let i = 0; i < n; i++) {
    const gi = GI[i], gl = R.glieder[gi], t = T[i], a = tafel[gi], e = tafel[Math.min(gi + 1, tafel.length - 1)];
    B.s[i] = B.len - cum[i];
    B.so[i] = gl.ba + (gl.bb - gl.ba) * t;
    B.b[i] = a.b + (e.b - a.b) * t; B.hB[i] = a.h + (e.h - a.h) * t;
    B.A[i] = Math.exp(Math.log(a.A) + (Math.log(e.A) - Math.log(a.A)) * t);
    B.sp[i] = B.so[i] + 0.62 * B.hB[i];
    if (i > 0) B.sp[i] = Math.min(B.sp[i], B.sp[i - 1]); // stromab nie steigend
  }
  // Krümmung (für den Talweg des Querschnitts), links der Richtung stromauf +
  const cu = new Float64Array(n);
  for (let i = 1; i < n - 1; i++) { const ax = X[i - 1] - X[i], az = Z[i - 1] - Z[i], bx = X[i] - X[i + 1], bz = Z[i] - Z[i + 1]; cu[i] = Math.atan2(ax * bz - az * bx, ax * bx + az * bz) / (0.5 * (Math.hypot(ax, az) + Math.hypot(bx, bz)) + 1e-9); } // prettier-ignore
  B.c = new Float64Array(n); for (let i = 2; i < n - 2; i++) B.c[i] = (cu[i - 2] + 2 * cu[i - 1] + 3 * cu[i] + 2 * cu[i + 1] + cu[i + 2]) / 9;
  // Raster der Segmente (nächster Punkt)
  const cell = 24, Hs = new Map();
  for (let i = 0; i + 1 < n; i++) {
    const x0 = Math.min(X[i], X[i + 1]), x1 = Math.max(X[i], X[i + 1]), z0 = Math.min(Z[i], Z[i + 1]), z1 = Math.max(Z[i], Z[i + 1]);
    for (let a = Math.floor(x0 / cell); a <= Math.floor(x1 / cell); a++) for (let b = Math.floor(z0 / cell); b <= Math.floor(z1 / cell); b++) { const k = a * 100003 + b; let l = Hs.get(k); if (!l) Hs.set(k, (l = [])); l.push(i); } // prettier-ignore
  }
  B.naechst = (x, z, rmax) => {
    let best = Infinity, bi = -1, bt = 0;
    const r = Math.ceil(rmax / cell);
    for (let a = Math.floor(x / cell) - r; a <= Math.floor(x / cell) + r; a++) for (let b = Math.floor(z / cell) - r; b <= Math.floor(z / cell) + r; b++) {
      const l = Hs.get(a * 100003 + b); if (!l) continue;
      for (const i of l) { const ex = X[i + 1] - X[i], ez = Z[i + 1] - Z[i], ll = ex * ex + ez * ez || 1; const t = cl(((x - X[i]) * ex + (z - Z[i]) * ez) / ll, 0, 1); const q = (x - X[i] - ex * t) ** 2 + (z - Z[i] - ez * t) ** 2; if (q < best) { best = q; bi = i; bt = t; } } // prettier-ignore
    }
    if (bi < 0) return null;
    const i = bi, t = bt, ex = X[i + 1] - X[i], ez = Z[i + 1] - Z[i], l = Math.hypot(ex, ez) || 1;
    // Richtung stromauf = −(ex, ez); links davon N = (−tz, tx) mit t = −e/l → N = (ez/l, −ex/l)
    const px = X[i] + ex * t, pz = Z[i] + ez * t, n = (x - px) * (ez / l) + (z - pz) * (-ex / l);
    const li = (A) => A[i] + (A[i + 1] - A[i]) * t;
    return { i, t, s: li(B.s), n, d: Math.sqrt(best), so: li(B.so), sp: li(B.sp), b: li(B.b), hB: li(B.hB), c: li(B.c), px, pz };
  };
  return B;
}
// das Relief der Welt auf ihrem 8-m-Raster (gemerkt je Lage — dieselbe Zahl für jedes Fenster)
const RELIEF = new Map();
function relief(L, x, z) {
  const m = 8, i = Math.floor(x / m), j = Math.floor(z / m), u = x / m - i, v = z / m - j;
  let M = RELIEF.get(L); if (!M) RELIEF.set(L, (M = new Map()));
  const at = (a, b) => { const k = a * 1000003 + b; let h = M.get(k); if (h === undefined) M.set(k, (h = G.hoehe(L, a * m, b * m))); return h; };
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
}
function grundWelt(R, B, x, z) {
  const q = B.naechst(x, z, 400);
  if (!q) return NaN;
  const halb = q.b / 2, a = Math.abs(q.n) / halb, F = 2.5 * q.b + 10;
  const rel = relief(R.L, x, z) - relief(R.L, q.px, q.pz);
  if (a <= 1) return q.so + q.hB * (1 - profil(q.n / halb, -cl(q.c * q.b * 1.7, -0.85, 0.85)));
  return q.so + q.hB + 0.08 * q.hB * sm(1, 3, a) + rel * sm(F, 2 * F, Math.abs(q.n));
}
// ---- 2. ein Fenster: lage aus der Bahn der Welt um die Mitte sc, halbe Länge Hh, Raster m (welt-bündig) ----
function fenster(R, B, sc, Hh, m, rand) {
  const idx = []; for (let i = 0; i < B.n; i++) if (Math.abs(B.s[i] - sc) <= Hh) idx.push(i);
  const io = idx.reduce((a, i) => (Math.abs(B.s[i] - sc) < Math.abs(B.s[a] - sc) ? i : a), idx[0]);
  const Ox = B.x[io], Oz = B.z[io];
  const n = idx.length, f = (fn) => Float64Array.from(idx, fn);
  const bahn = { n, s: f((i) => B.s[i]), x: f((i) => B.x[i] - Ox), z: f((i) => B.z[i] - Oz), sohle: f((i) => B.so[i]), spiegel: f((i) => B.sp[i]), A: f((i) => B.A[i]), breite: f((i) => B.b[i]) };
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const i of idx) { x0 = Math.min(x0, B.x[i]); x1 = Math.max(x1, B.x[i]); z0 = Math.min(z0, B.z[i]); z1 = Math.max(z1, B.z[i]); }
  const X0 = Math.floor((x0 - rand) / m) * m, Z0 = Math.floor((z0 - rand) / m) * m, nx = Math.ceil((x1 + rand - X0) / m) + 1, nz = Math.ceil((z1 + rand - Z0) / m) + 1;
  const h = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) h[j * nx + i] = grundWelt(R, B, X0 + i * m, Z0 + j * m);
  return { O: [Ox, Oz], lage: { bahn, grund: { x0: X0 - Ox, z0: Z0 - Oz, m, nx, nz, h } } };
}
const bil = (g, x, z, dreieck) => {
  const fi = (x - g.x0) / g.m, fj = (z - g.z0) / g.m, i = Math.min(g.nx - 2, Math.floor(fi)), j = Math.min(g.nz - 2, Math.floor(fj)), u = fi - i, v = fj - j, o = j * g.nx + i, h = g.h;
  if (!(fi >= 0 && fj >= 0 && fi <= g.nx - 1 && fj <= g.nz - 1)) return NaN;
  if (!dreieck) return (h[o] * (1 - u) + h[o + 1] * u) * (1 - v) + (h[o + g.nx] * (1 - u) + h[o + g.nx + 1] * u) * v;
  // die Dreiecks-Lesart (Diagonale 00–11): wie ein Höhen-Gitter mit fester Diagonale gezeichnet wird
  return u >= v ? h[o] + (h[o + 1] - h[o]) * u + (h[o + g.nx + 1] - h[o + 1]) * v : h[o] + (h[o + g.nx] - h[o]) * v + (h[o + g.nx + 1] - h[o + g.nx]) * u;
};
// die Instanzen einer Schar in Welt-Koordinaten mit Fuss
function instanzen(bau, O) {
  const out = [];
  for (const s of bau.schichten) {
    if (s.art !== "schar") continue;
    const F = bau.formen[s.form], M = s.matrix, ton = s.attr.aiTon[0];
    for (let k = 0; k < s.anzahl; k++) {
      const o = k * 16, tx = M[o + 12], ty = M[o + 13], tz = M[o + 14];
      const pkt = (vx, vy, vz) => [M[o] * vx + M[o + 4] * vy + M[o + 8] * vz + tx, M[o + 1] * vx + M[o + 5] * vy + M[o + 9] * vz + ty, M[o + 2] * vx + M[o + 6] * vy + M[o + 10] * vz + tz];
      let fuss;
      if (s.stoff === "kiesel") { let mn = [0, Infinity, 0]; for (let i = 0; i < F.position.length; i += 3) { const q = pkt(F.position[i], F.position[i + 1], F.position[i + 2]); if (q[1] < mn[1]) mn = q; } fuss = [mn]; } // prettier-ignore
      else if (s.stoff === "holz") fuss = [pkt(-0.5, 0, 0), pkt(0, 0, 0), pkt(0.5, 0, 0)];
      else fuss = [[tx, ty - 0.33 * M[o + 5] * ton[k * 3 + 2], tz]]; // der Busch: sein Shader senkt ⅓ H
      out.push({ name: s.name, w: [tx + O[0], ty, tz + O[1]], m: Array.from(M.slice(o, o + 12)), fuss: fuss.map((q) => [q[0], q[1], q[2]]) });
    }
  }
  return out;
}
function dreiecke(bau) {
  let n = 0;
  for (const s of bau.schichten) n += s.art === "gitter" ? s.index.length / 3 : s.anzahl * (bau.formen[s.form].index.length / 3);
  return n;
}
// ---- 3. die Läufe wählen: 36 über die Größe (A am Ende), jeder lang genug für zwei Fenster ----
const kand = laeufe.map((R) => ({ R, Amax: Math.max(...R.glieder.map((g) => g.A)) })).sort((a, b) => a.Amax - b.Amax);
const wahl = [];
const lang = kand.filter((k) => { const len = k.R.glieder.reduce((s, g) => s + (g.bahn.length > 1 ? g.bahn[g.bahn.length - 1].s : 0), 0); return len > 400; });
for (let q = 0; q < nLaeufe; q++) wahl.push(lang[Math.round((q * (lang.length - 1)) / Math.max(1, nLaeufe - 1))].R);
const F = { naht: 0, fuss: 0, spiegel: 0, fallen: 0, wirft: 0 };
const zeilen = [], tafelLaeufe = [], halsAlle = [], wick = { n: 0, f: 0 }, quer = { n: 0, ab: 0, dT: [], dR: [] }, bank = { n: 0, sed: 0, gras: 0, bandMax: 0 }, sicht = [];
let dreiMax = 0, msNah = [], msFern = [], dreiAlle = [], fussMax = 0, fussDreieck = 0, nahtMax = 0, inst = 0, nahtN = 0;
const t0 = Date.now();
wahl.forEach((R, wi) => {
  if (process.env.NERV_NUR && !process.env.NERV_NUR.split(',').includes(String(wi))) return;
  const B = bahnVoll(R);
  const sc = B.len * 0.5;
  const q0 = B.naechst(B.x[B.n >> 1], B.z[B.n >> 1], 50);
  const b0 = q0.b, Hh = cl(30 * b0, 150, 750), m = Math.pow(2, Math.round(Math.log2(cl(b0 / 6, 0.25, 4))));
  const saum = b0 / 2 + Math.min(60, 10 + 1.5 * b0) + 12;
  const gi = B.gi[B.n >> 1], p = B.tafel[gi].p;
  const sA = Math.min(sc, B.len - Hh * 1.7), sB = sA + 0.6 * Hh;
  if (sA - Hh < 0) { zeilen.push(`Lauf ${wi}: zu kurz (${B.len.toFixed(0)} m)`); return; }
  const FA = fenster(R, B, sA, Hh, m, saum), FB = fenster(R, B, sB, Hh, m, saum);
  // das Auge: am Ufer bei s = sA + 0,35 Hh, 1,7 m über dem Grund (nah) und 150 m darüber (fern) — dasselbe für beide Fenster
  const se = sA + 0.35 * Hh;
  let ie = 0; for (let i = 0; i < B.n; i++) if (Math.abs(B.s[i] - se) < Math.abs(B.s[ie] - se)) ie = i;
  const tx = B.x[Math.max(0, ie - 1)] - B.x[Math.min(B.n - 1, ie + 1)], tz = B.z[Math.max(0, ie - 1)] - B.z[Math.min(B.n - 1, ie + 1)], tl = Math.hypot(tx, tz) || 1;
  const exW = B.x[ie] - (tz / tl) * (b0 / 2 + 2), ezW = B.z[ie] + (tx / tl) * (b0 / 2 + 2), eyW = grundWelt(R, B, exW, ezW) + 1.7;
  const auge = (Fz, hoch) => [exW - Fz.O[0], eyW + hoch, ezW - Fz.O[1]];
  let bA, bB, bF;
  try {
    let t = Date.now(); bA = K.build(p, 0.5, true, auge(FA, 0), FA.lage); msNah.push(Date.now() - t);
    bB = K.build(p, 0.5, true, auge(FB, 0), FB.lage);
    t = Date.now(); bF = K.build(p, 0.5, true, auge(FA, 150), FA.lage); msFern.push(Date.now() - t);
  } catch (e) { F.wirft++; zeilen.push(`Lauf ${wi}: WIRFT ${e.stack.split("\n").slice(0, 3).join(" | ")}`); return; }
  const dr = [dreiecke(bA), dreiecke(bF)]; dreiAlle.push(...dr); dreiMax = Math.max(dreiMax, ...dr);
  // Lehre 0: die Wicklung — Bett und Wasser zeigen dem Himmel die Vorderseite (gegen den Uhrzeigersinn von oben, three.js FrontSide):
  // die Normale (b − a) × (c − a) jedes Dreiecks hat y > 0; sonst verwirft die Karte die Fläche und man sieht durch das Loch der Welt
  for (const nm of ["bett", "wasser"]) {
    const S = bA.schichten.find((x) => x.name === nm), P = S.position, I = S.index;
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c2 = I[t + 2] * 3;
      const ux = P[b] - P[a], uz = P[b + 2] - P[a + 2], vx = P[c2] - P[a], vz = P[c2 + 2] - P[a + 2];
      wick.n++; if (!(uz * vx - ux * vz > 0)) wick.f++;
    }
  }
  // Lehre K: das Korn quer — jede Kiesel-Instanz (nah und fern) auf die Bahn: Anteil abseits des Talwegs (|n| > ¼ b) und die Grösse
  // im Talweg (|n| < ⅛ b) gegen den Rand (⅜ b < |n| < ½ b) — die Verteilung von Ufer zu Ufer, grob im Talweg
  for (const s of bA.schichten) if (s.name === "kiesel" || s.name === "kiesel-fern") {
    for (let k = 0; k < s.anzahl; k++) {
      const M = s.matrix, o = k * 16, x = M[o + 12] + FA.O[0], z = M[o + 14] + FA.O[1], D = Math.hypot(M[o + 8], M[o + 9], M[o + 10]);
      const q = B.naechst(x, z, 50); if (!q) continue;
      const an = Math.abs(q.n) / q.b; quer.n++; if (an > 0.25) quer.ab++;
      if (an < 0.125) quer.dT.push(D); else if (an > 0.375 && an < 0.5) quer.dR.push(D);
    }
  }
  // Lehre N: die Bank bis zur Narbe — jede 5. Ecke des Betts zwischen Spiegel und Bordvoll (Spiegel < y < Spiegel + 0,38 hB) auf
  // der eigenen Seite: trägt sie Korn (kies + sand + schlamm ≥ 0,5) oder Gras; und wie weit reicht das Bett über b/2 hinaus
  {
    const S = bA.schichten.find((x) => x.name === "bett"), P = S.position, W1 = S.attr.aW1[0], W2 = S.attr.aW2[0], WL = S.attr.aWl[0], used = new Set(S.index);
    let c = 0;
    for (const v of used) {
      const x = P[v * 3] + FA.O[0], z = P[v * 3 + 2] + FA.O[1], y = P[v * 3 + 1];
      if (c++ % 5) continue;
      const q = B.naechst(x, z, 60); if (!q) continue;
      bank.bandMax = Math.max(bank.bandMax, Math.abs(q.n) - q.b / 2);
      if (!(y > WL[v] + 0.02 && y < WL[v] + 0.38 * q.hB) || Math.abs(q.n) < q.b / 2 - 0.5) continue;
      bank.n++; if (W1[v * 4] + W1[v * 4 + 1] + W1[v * 4 + 2] >= 0.5) bank.sed++; if (W2[v * 4] >= 0.5) bank.gras++;
    }
  }
  // Lehre W: die Durchsicht — die Optik der Stunde (bewege) am Satz des Laufs: Sichtweite der schwarzen Scheibe y = 4,8/c (Davies-
  // Colley & Smith 2001) im Grün und der Durchgang zum Grund bei 0,3 m Tiefe unter 30° Blickhöhe (Weg 0,3·(1 + 1/sin 30°) = 0,9 m)
  {
    const fk = { userData: { linie: true, u: new Proxy({}, { get: (o, k) => o[k] || (o[k] = { value: { set(...a) { this.v = a; } } }) }) } };
    K.bewege(fk, p, { tWelt: 0 });
    const e = fk.userData.u.ext.value.v || [0.45, 0.07, 0.02];
    sicht.push({ wi, cs: p.cs, cG: e[1], yBD: 4.8 / e[1], T03: Math.exp(-e[1] * 0.3 * (((fk.userData.u.kd && fk.userData.u.kd.value.v) || [1, 1, 1])[1] + 2)), doc: p.doc, q: fk.userData.u.qRel.value });
  }
  // Lehre 1: die Naht — die Überlappung [sB − Hh, sA + Hh] ohne den Rand (die drei Bahn-Punkte jedes Endes und eine Reihe)
  const rnd = 5 * 4 + 2 * bA.ds + 2;
  const oLo = sB - Hh + rnd, oHi = sA + Hh - rnd;
  // die Zone der Naht: ein Werk darin ist von KEINEM s ausserhalb der Überlappung erreichbar (Abstand > reach zu jedem Bahn-Punkt
  // ausserhalb [oLo, oHi]) — ein Fenster zeichnet nur, was aus seinen s wächst; was jenseits seines Endes wurzelt, fehlt ihm zu Recht
  let bmax = 0; for (let i = 0; i < B.n; i++) if (Math.abs(B.s[i] - sA) <= 2.5 * Hh) bmax = Math.max(bmax, B.b[i]);
  const reach = bmax / 2 + Math.min(60, 10 + 1.5 * bmax) + 5, HZ = new Map();
  for (let i = 0; i < B.n; i++) { if (B.s[i] > oLo && B.s[i] < oHi) continue; const k = Math.floor(B.x[i] / reach) * 100003 + Math.floor(B.z[i] / reach); (HZ.get(k) || HZ.set(k, []).get(k)).push(i); } // prettier-ignore
  const inZone = (wx, wz) => {
    const q = B.naechst(wx, wz, 400); if (!q || q.s <= oLo || q.s >= oHi) return false;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = HZ.get((Math.floor(wx / reach) + a) * 100003 + Math.floor(wz / reach) + b); if (l) for (const i of l) if (Math.hypot(B.x[i] - wx, B.z[i] - wz) < reach) return false; } // prettier-ignore
    return true;
  };
  const IA = instanzen(bA, FA.O).filter((o) => inZone(o.w[0], o.w[2])), IB = instanzen(bB, FB.O).filter((o) => inZone(o.w[0], o.w[2]));
  const key = (o) => o.name + ":" + Math.round(o.w[0] * 20) + ":" + Math.round(o.w[2] * 20);
  const HB = new Map(); for (const o of IB) { const k = key(o); (HB.get(k) || HB.set(k, []).get(k)).push(o); }
  let fehltB = 0, nmax = 0;
  for (const o of IA) {
    let best = Infinity;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = HB.get(o.name + ":" + (Math.round(o.w[0] * 20) + a) + ":" + (Math.round(o.w[2] * 20) + b)); if (l) for (const u of l) { const dd = Math.max(Math.hypot(u.w[0] - o.w[0], u.w[1] - o.w[1], u.w[2] - o.w[2]), ...u.m.map((v, i) => Math.abs(v - o.m[i]))); if (dd < best) best = dd; } } // prettier-ignore
    if (best > 1e-3) { fehltB++; if (process.env.NERV_ZEIG) { const q = B.naechst(o.w[0], o.w[2], 400); console.log(`   Naht: ${o.name} fehlt in B bei s ${q.s.toFixed(3)} n ${q.n.toFixed(3)} y ${o.w[1].toFixed(3)} (Zone ${oLo.toFixed(1)}–${oHi.toFixed(1)}) nächstes ${best}`); } } else nmax = Math.max(nmax, best);
  }
  // die Ecken von Bett und Wasser in der Zone (benutzte Ecken)
  const ecken = (bau, O, name) => { const s = bau.schichten.find((x) => x.name === name), used = new Set(s.index), out = []; for (const v of used) { const x = s.position[v * 3] + O[0], z = s.position[v * 3 + 2] + O[1]; if (inZone(x, z)) out.push([x, s.position[v * 3 + 1], z]); } return out; }; // prettier-ignore
  let eckFehlt = 0;
  for (const nm of ["bett", "wasser"]) {
    const EA = ecken(bA, FA.O, nm), EB = ecken(bB, FB.O, nm), HE = new Map();
    for (const e of EB) HE.set(Math.round(e[0] * 100) + ":" + Math.round(e[2] * 100), e);
    for (const e of EA) { let ok = false; for (let a = -1; a <= 1 && !ok; a++) for (let b = -1; b <= 1 && !ok; b++) { const u = HE.get(Math.round(e[0] * 100) + a + ":" + (Math.round(e[2] * 100) + b)); if (u) { const dd = Math.hypot(u[0] - e[0], u[1] - e[1], u[2] - e[2]); if (dd <= 1e-3) { ok = true; nmax = Math.max(nmax, dd); } } } if (!ok) eckFehlt++; } // prettier-ignore
    if (Math.abs(EA.length - EB.length) > 0) eckFehlt += Math.abs(EA.length - EB.length);
  }
  const nahtFalsch = fehltB + Math.abs(IA.length - IB.length) + eckFehlt;
  nahtN += IA.length; nahtMax = Math.max(nahtMax, nmax);
  if (nahtFalsch) F.naht++;
  // Lehre 2: der Fuss — jede Instanz des nahen und des fernen Baus
  let fussF = 0, fm = 0;
  for (const [bau, Fz] of [[bA, FA], [bF, FA]]) for (const o of instanzen(bau, [0, 0])) for (const q of o.fuss) {
    const h = bil(Fz.lage.grund, q[0], q[2]), hd = bil(Fz.lage.grund, q[0], q[2], true);
    const e = Math.abs(q[1] - h); inst++; fm = Math.max(fm, e); fussDreieck = Math.max(fussDreieck, Math.abs(q[1] - hd));
    if (!(e <= 0.02)) fussF++;
  }
  fussMax = Math.max(fussMax, fm);
  if (fussF) F.fuss++;
  // Lehre 3: der Spiegel — je Reihe die Ecke auf der Bahn (n = 0): Sohle ≤ Spiegel ≤ Bordvoll (min h bei ±b/2), stromab fallend
  const W = bA.schichten.find((x) => x.name === "wasser"), g = FA.lage.grund, mitte = [];
  let halsSeiten = 0;
  for (let v = 0; v < W.position.length / 3; v++) {
    const x = W.position[v * 3], z = W.position[v * 3 + 2], y = W.position[v * 3 + 1]; if (y === 0 && x === 0 && z === 0) continue;
    const q = B.naechst(x + FA.O[0], z + FA.O[1], 50); if (!q || Math.abs(q.n) > 1e-3 || Math.abs(q.s / bA.ds - Math.round(q.s / bA.ds)) > 1e-3) continue; // die Ecke j = 0 ihrer Reihe
    const ux = (B.x[q.i] - B.x[q.i + 1]), uz = (B.z[q.i] - B.z[q.i + 1]), ul = Math.hypot(ux, uz) || 1; // stromauf
    // Bordvoll: die Ufer-Höhe bei ±b/2 auf den Seiten, deren Ufer-Punkt zu DIESEM Querschnitt gehört (sein nächster Bahn-Punkt liegt
    // längs ≤ b/2 von s). Liegt der Punkt im Gerinne eines anderen Stücks derselben Bahn (Knick, Hals), hat diese Seite dort kein Ufer
    const seiten = [[-(uz / ul), ux / ul], [uz / ul, -(ux / ul)]].map(([nx, nz]) => { const X = x + nx * q.b / 2, Z = z + nz * q.b / 2, u = B.naechst(X + FA.O[0], Z + FA.O[1], 50); let kamm = -Infinity; for (let k = 0; k <= 8; k++) { const d = q.b / 2 + (k / 8) * g.m; kamm = Math.max(kamm, bil(g, x + nx * d, z + nz * d)); } return { h: kamm, eigen: u && Math.abs(u.s - q.s) <= q.b / 2 }; /* der Kamm des Ufers, wie ihn das Raster m trägt: max h längs der Normale von b/2 bis b/2 + m */ }); // prettier-ignore
    const eig = seiten.filter((u) => u.eigen); if (eig.length < 2) halsSeiten++;
    if (!eig.length) continue;
    const bv = Math.min(...eig.map((u) => u.h));
    const qa = B.naechst(x - (uz / ul) * q.b / 2 + FA.O[0], z + (ux / ul) * q.b / 2 + FA.O[1], 50), qb = B.naechst(x + (uz / ul) * q.b / 2 + FA.O[0], z - (ux / ul) * q.b / 2 + FA.O[1], 50);
    mitte.push({ s: q.s, y, so: q.so, bv, q0: [qa, qb].map((u) => u.s.toFixed(1) + '/' + u.n.toFixed(2) + '/' + u.d.toFixed(2)).join(' ') + ' b ' + q.b.toFixed(2) + ' c ' + q.c.toFixed(3) });
  }
  mitte.sort((a, b) => a.s - b.s);
  let spF = 0, fallF = 0;
  for (let i = 0; i < mitte.length; i++) { const r = mitte[i]; if (!(r.y >= r.so - 1e-3 && r.y <= r.bv + 1e-3)) spF++; if (i && r.y < mitte[i - 1].y - 1e-4) fallF++; }
  if (spF) F.spiegel++; if (fallF || mitte.length < 3) F.fallen++;
  if ((spF || fallF) && process.env.NERV_ZEIG) mitte.forEach((r, i) => { if (!(r.y >= r.so - 1e-3 && r.y <= r.bv + 1e-3) || (i && r.y < mitte[i - 1].y - 1e-4)) console.log(`   Lauf ${wi} s ${r.s.toFixed(2)} n0 ${r.q0} `+` y ${r.y.toFixed(4)} sohle ${r.so.toFixed(4)} bordvoll ${r.bv.toFixed(4)} vorher ${i ? mitte[i - 1].y.toFixed(4) + " @" + mitte[i - 1].s.toFixed(2) : "-"}`); }); // prettier-ignore
  // der HALS der Welt: der engste Abstand zweier Stücke derselben Bahn im Fenster, die längs mehr als 3 b auseinanderliegen, in b
  let hals = Infinity;
  for (let i = 0; i < B.n; i++) { if (Math.abs(B.s[i] - sA) > Hh) continue; for (let j = i + 1; j < B.n; j++) { if (B.cum[j] - B.cum[i] < 3 * B.b[i]) continue; const dd = Math.hypot(B.x[j] - B.x[i], B.z[j] - B.z[i]) / B.b[i]; if (dd < hals) hals = dd; } } // prettier-ignore
  halsAlle.push({ wi, hals, spF, halsSeiten, reihen: mitte.length });
  const sinu = (() => { const i0 = B.n >> 2, i1 = (3 * B.n) >> 2; return (B.cum[i1] - B.cum[i0]) / Math.max(1, Math.hypot(B.x[i1] - B.x[i0], B.z[i1] - B.z[i0])); })();
  const S = Math.max(0, B.so[B.n >> 2] - B.so[(3 * B.n) >> 2]) / Math.max(1, B.cum[(3 * B.n) >> 2] - B.cum[B.n >> 2]);
  zeilen.push(`${String(wi).padStart(2)} A ${(B.A[B.n >> 1] / 1e6).toFixed(2).padStart(7)} km² b ${b0.toFixed(1).padStart(5)} m S ${S.toFixed(4)} Windung ${sinu.toFixed(2)} D ${(p.D50 * 1000).toFixed(1)} mm · Fenster ${(2 * Hh).toFixed(0)} m, m ${m} · nah ${msNah[msNah.length - 1]} ms fern ${msFern[msFern.length - 1]} ms · Dreiecke ${dr.map((x) => (x / 1e3).toFixed(0) + "k").join("/")} · Naht ${IA.length} Inst. fehlt ${fehltB} Δn ${IA.length - IB.length} Ecken ${eckFehlt} max ${(nmax * 1000).toFixed(3)} mm · Fuss ${fussF} falsch, max ${(fm * 100).toFixed(2)} cm · Spiegel ${spF}/${mitte.length} fällt ${fallF ? "NEIN " + fallF : "ja"}`);
  if (tafelLaeufe.length < 6 && [0, 7, 14, 21, 28, 35].includes(wi)) tafelLaeufe.push({ wi, B, FA, bA, b0, p, R });
});
console.log(zeilen.join("\n"));
const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
console.log(`\n${wahl.length} Läufe der Welt in ${((Date.now() - t0) / 1000).toFixed(1)} s · FALSCH: Naht ${F.naht} · Fuss ${F.fuss} · Spiegel ${F.spiegel} · fällt ${F.fallen} · wirft ${F.wirft}`);
console.log(`Wicklung: ${wick.f} von ${wick.n} Dreiecken von Bett und Wasser zeigen dem Himmel die Rückseite`);
{
  const mit = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : NaN);
  console.log(`Korn quer: ${quer.n} Kiesel, abseits des Talwegs (|n| > ¼ b) ${((100 * quer.ab) / Math.max(1, quer.n)).toFixed(1)} % · Grösse Talweg/Rand ${(mit(quer.dT) / mit(quer.dR)).toFixed(2)} (${quer.dT.length}/${quer.dR.length})`);
  console.log(`Bank bis zur Narbe: ${bank.n} Ecken zwischen Spiegel und 0,38 hB über ihm — Korn ${((100 * bank.sed) / Math.max(1, bank.n)).toFixed(1)} %, Gras ${((100 * bank.gras) / Math.max(1, bank.n)).toFixed(1)} % · Bett reicht bis b/2 + ${bank.bandMax.toFixed(2)} m`);
  const s2 = sicht.slice().sort((a, b) => a.yBD - b.yBD);
  if (process.env.NERV_ZEIG) console.log(sicht.map((x) => `${x.wi}: cs ${x.cs.toFixed(0)} doc ${x.doc.toFixed(1)} q ${(+x.q).toFixed(2)} c ${x.cG.toFixed(2)}`).join(" | "));
  console.log(`Durchsicht (grün): Sichtweite 4,8/c min ${s2[0].yBD.toFixed(2)} m (cs ${s2[0].cs.toFixed(0)} mg/L) · Median ${s2[s2.length >> 1].yBD.toFixed(2)} m · Durchgang zum Grund bei 0,3 m unter 30° min ${Math.min(...sicht.map((x) => x.T03)).toFixed(2)}, Median ${sicht.map((x) => x.T03).sort()[sicht.length >> 1].toFixed(2)}`);
  // die Albedo: die Tafel des Welt-Blocks (oder, auf der alten Seite, die Zahlen des Kerns), Luminanz Rec. 709
  const GW = lade2();
  const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const A = GW && GW.ALBEDO;
  const st = A ? A.stein : { kalk: [0.62, 0.58, 0.52], granit: [0.58, 0.5, 0.47], schiefer: [0.3, 0.31, 0.32], quarz: [0.78, 0.76, 0.72], rot: [0.55, 0.3, 0.2] };
  const sp = A ? [0.85, 0.3] : [0.8, 0.4];
  const fr = (v) => v - Math.floor(v), ss = (a, b, v) => sm(a, b, v), mixv = (x, y, t) => x.map((v, i) => v + (y[i] - v) * t);
  let sum = 0, mx = 0, n = 0;
  for (let k = 0; k < 4000; k++) {
    const id = k / 4000 * 97.31, a = fr(id * 7.13), b = fr(id * 3.71 + 0.3);
    const c1 = mixv(mixv(st.kalk, st.granit, ss(0.3, 0.6, a)), mixv(st.schiefer, st.quarz, ss(0.75, 0.95, a)), ss(0.55, 0.85, b));
    const c = mixv(c1, st.rot, 0.2 * 0.7 * b).map((v) => v * (sp[0] + fr(id * 13.7) * sp[1]) * 1.0);
    const L = lum(c); sum += L; mx = Math.max(mx, L * 1.08); n++;
  }
  const band = A ? Object.entries(A.band).filter(([k]) => st[k] || A[k]).map(([k, [lo, hi]]) => { const L = lum(st[k] || A[k]); return `${k} ${L.toFixed(2)}${L >= lo && L <= hi ? "" : " FALSCH"}`; }).join(" · ") : "—";
  const nassV = (a) => A ? (A.nass.k * a) / (1 - A.nass.ri * a) / a : 0.55;
  console.log(`Albedo trocken (Luminanz): Kies-Mosaik Mittel ${(sum / n).toFixed(3)}, hellster Kiesel ${mx.toFixed(2)} · je Stoff: ${band} · nass/trocken bei A 0,1 / 0,3 / 0,5: ${[0.1, 0.3, 0.5].map((a) => nassV(a).toFixed(2)).join(" / ")}`);
}
console.log("Hals der Welt (engster Abstand zweier Bahn-Stücke, in b): " + halsAlle.map((h) => h.wi + ":" + h.hals.toFixed(2) + (h.halsSeiten ? "(" + h.halsSeiten + "/" + h.reihen + ")" : "") + (h.spF ? "!" : "")).join(" "));
console.log(`Naht: ${nahtN} Instanzen in den Überlappungen, max Abstand ${(nahtMax * 1000).toFixed(3)} mm · Fuss: ${inst} Füsse, max |Fuss − h| ${(fussMax * 100).toFixed(2)} cm (bilinear; in der Dreiecks-Lesart des Grunds max ${(fussDreieck * 100).toFixed(1)} cm)`);
console.log(`Kosten build: nah Median ${med(msNah)} ms, max ${Math.max(...msNah)} ms · fern Median ${med(msFern)} ms, max ${Math.max(...msFern)} ms · Dreiecke max ${(dreiMax / 1e6).toFixed(2)} Mio. (Median ${(med(dreiAlle) / 1e3).toFixed(0)}k)`);
// ---- 4. die Uhr: Sprung ↔ kalt ----
{
  const fake = (linie) => ({ userData: { linie, u: new Proxy({}, { get: (o, k) => o[k] || (o[k] = { value: { set(...a) { this.v = a; } } }) }) } });
  const zahl = (g) => JSON.stringify(Object.keys(g.userData.u).sort().map((k) => { const v = g.userData.u[k].value; return [k, typeof v === "number" ? v : v.v]; }));
  const p = WELT.bindung({}); let un = 0, n = 0;
  for (const linie of [true, false]) for (const [t1, t2] of [[0, 5e7], [123456.7, 98.2], [3.6e6 * 24 * 365, 3.6e6 * 24 * 366.3]]) {
    const A = fake(linie); K.bewege(A, p, { tWelt: t1 }); K.bewege(A, p, { tWelt: t2 });
    const B2 = fake(linie); K.bewege(B2, p, { tWelt: t2 }); n++; if (zahl(A) !== zahl(B2)) un++;
    const C = fake(linie); K.bewege(C, p, { tWelt: t1 }); if (zahl(C) === zahl(B2) && t1 % 3600 !== t2 % 3600) un++; // die Uhr bewegt wirklich
  }
  const L1 = fake(true); K.bewege(L1, p, { tWelt: 10 });
  console.log(`Uhr: ${n} Sprünge ↔ kalt ungleich ${un} · Linie: delta ${L1.userData.u.delta.value} (der Spiegel ist der Bahn)`);
}
// ---- 5. die Tafel: Aufsicht und zwei Querschnitte je Lauf (PNG, eigener Rasterer) ----
const BW = 1800, BH = 330 * tafelLaeufe.length + 10, img = Buffer.alloc(BW * BH * 3, 250);
const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= BW || y >= BH) return; const o = (y * BW + x) * 3; img[o] = c[0]; img[o + 1] = c[1]; img[o + 2] = c[2]; };
const linie = (x0, y0, x1, y1, c) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) + 1; for (let i = 0; i <= n; i++) px(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c); };
const punkt = (x, y, r, c) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b <= r * r) px(x + a, y + b, c); };
const rahmen = (x0, y0, w, h) => { linie(x0, y0, x0 + w, y0, [150, 150, 150]); linie(x0, y0 + h, x0 + w, y0 + h, [150, 150, 150]); linie(x0, y0, x0, y0 + h, [150, 150, 150]); linie(x0 + w, y0, x0 + w, y0 + h, [150, 150, 150]); };
tafelLaeufe.forEach((T, ti) => {
  const oy = 10 + ti * 330, { FA, bA, b0 } = T, g = FA.lage.grund, bahn = FA.lage.bahn;
  // Aufsicht 600×310: der Grund als Graustufe (Höhe), das Wasser blau, die Kiesel braun, die Bäume grün, das Totholz rot
  const ax = 10, aw = 600, ah = 310; let X0 = Infinity, X1 = -Infinity, Z0 = Infinity, Z1 = -Infinity;
  for (let i = 0; i < bahn.n; i++) { X0 = Math.min(X0, bahn.x[i]); X1 = Math.max(X1, bahn.x[i]); Z0 = Math.min(Z0, bahn.z[i]); Z1 = Math.max(Z1, bahn.z[i]); }
  const mx = (X1 + X0) / 2, mz = (Z1 + Z0) / 2, sk = Math.min(aw / (X1 - X0 + 4 * b0), ah / (Z1 - Z0 + 4 * b0));
  const P = (x, z) => [ax + aw / 2 + (x - mx) * sk, oy + ah / 2 + (z - mz) * sk];
  let hmin = Infinity, hmax = -Infinity; for (const v of g.h) if (Number.isFinite(v)) { hmin = Math.min(hmin, v); hmax = Math.max(hmax, v); }
  for (let yy = 0; yy < ah; yy++) for (let xx = 0; xx < aw; xx++) { const x = (xx - aw / 2) / sk + mx, z = (yy - ah / 2) / sk + mz, h = bil(g, x, z); if (Number.isFinite(h)) { const k = 70 + 150 * (h - hmin) / (hmax - hmin + 1e-9); px(ax + xx, oy + yy, [k, k, k * 0.95]); } } // prettier-ignore
  const W = bA.schichten.find((s) => s.name === "wasser");
  for (let i = 0; i < W.index.length; i += 3) { const v = W.index[i]; if (W.attr.aBett[0][v] < W.position[v * 3 + 1]) { const [a, b] = P(W.position[v * 3], W.position[v * 3 + 2]); punkt(a, b, 1, [60, 110, 200]); } }
  for (const o of instanzen(bA, [0, 0])) { const [a, b] = P(o.w[0], o.w[2]); const c = o.name.startsWith("kiesel") ? [150, 105, 60] : o.name === "totholz" ? [200, 40, 40] : [40, 130, 50]; punkt(a, b, o.name.startsWith("kiesel") ? 0 : 2, c); }
  for (let i = 1; i < bahn.n; i++) { const [a, b] = P(bahn.x[i - 1], bahn.z[i - 1]), [c2, d2] = P(bahn.x[i], bahn.z[i]); linie(a, b, c2, d2, [20, 20, 120]); }
  const au = bA.kennwerte.auge, [ea, eb] = P(au[0], au[2]); punkt(ea, eb, 4, [230, 160, 0]);
  rahmen(ax, oy, aw, ah);
  // zwei Querschnitte (Breite ±(b/2 + Saum)), je 580×310: Grund schwarz, Spiegel blau, Sohle und Bordvoll gestrichelt, Werke als Punkte
  [0.35, 0.65].forEach((f, qi) => {
    const qx = 620 + qi * 590, qw = 580;
    const k = Math.floor(f * (bahn.n - 1)), tx = bahn.x[Math.min(bahn.n - 1, k + 1)] - bahn.x[Math.max(0, k - 1)], tz = bahn.z[Math.min(bahn.n - 1, k + 1)] - bahn.z[Math.max(0, k - 1)], tl = Math.hypot(tx, tz) || 1;
    const Nx = -tz / tl, Nz = tx / tl, cx = bahn.x[k], cz = bahn.z[k], weit = b0 / 2 + Math.min(60, 10 + 1.5 * b0) + 5;
    const ys = []; for (let i = 0; i <= 200; i++) { const n = -weit + (2 * weit * i) / 200; ys.push(bil(g, cx + Nx * n, cz + Nz * n)); }
    const baeume = instanzen(bA, [0, 0]).filter((o) => Math.abs((o.w[0] - cx) * (tx / tl) + (o.w[2] - cz) * (tz / tl)) < Math.max(1.5, b0 * 0.15));
    let y0 = Math.min(...ys.filter(Number.isFinite), bahn.sohle[k]) - 0.5, y1 = Math.max(...ys.filter(Number.isFinite), bahn.spiegel[k]) + 0.5;
    for (const o of baeume) y1 = Math.max(y1, o.w[1] + (o.name.includes("baum") ? o.m[5] : 0));
    const sy = Math.min(300 / (y1 - y0), (qw / (2 * weit)) * 4);
    const Q = (n, y) => [qx + ((n + weit) / (2 * weit)) * qw, oy + 305 - (y - y0) * sy];
    for (let i = 1; i <= 200; i++) { if (!Number.isFinite(ys[i]) || !Number.isFinite(ys[i - 1])) continue; const [a, b] = Q(-weit + (2 * weit * (i - 1)) / 200, ys[i - 1]), [c2, d2] = Q(-weit + (2 * weit * i) / 200, ys[i]); linie(a, b, c2, d2, [0, 0, 0]); } // prettier-ignore
    const [l0, l1] = [Q(-weit, bahn.spiegel[k]), Q(weit, bahn.spiegel[k])];
    for (let i = 1; i <= 200; i++) { const n = -weit + (2 * weit * i) / 200; if (ys[i] < bahn.spiegel[k]) { const [a, b] = Q(n, bahn.spiegel[k]), [, d2] = Q(n, ys[i]); linie(a, b, a, d2, [150, 185, 235]); } } // prettier-ignore
    linie(l0[0], l0[1], l1[0], l1[1], [40, 90, 210]);
    for (let x = 0; x < qw; x += 8) { const [a, b] = Q(-weit + (x / qw) * 2 * weit, bahn.sohle[k]); linie(a, b, a + 3, b, [200, 60, 60]); }
    for (const o of baeume) { const n = (o.w[0] - cx) * Nx + (o.w[2] - cz) * Nz; const [a, b] = Q(n, o.fuss[0][1]); if (o.name.startsWith("kiesel")) punkt(a, b, 1, [150, 105, 60]); else if (o.name === "totholz") punkt(a, b, 3, [200, 40, 40]); else { const [, d2] = Q(n, o.w[1] + o.m[5]); linie(a, b, a, d2, [40, 130, 50]); punkt(a, b, 2, [40, 130, 50]); } } // prettier-ignore
    rahmen(qx, oy, qw, 310);
  });
});
const roh = Buffer.alloc((BW * 3 + 1) * BH); for (let y = 0; y < BH; y++) img.copy(roh, y * (BW * 3 + 1) + 1, y * BW * 3, (y + 1) * BW * 3);
const crc = (b) => { let c2 = ~0; for (const x of b) { c2 ^= x; for (let k = 0; k < 8; k++) c2 = (c2 >>> 1) ^ (0xedb88320 & -(c2 & 1)); } return ~c2 >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const cc = Buffer.alloc(4); cc.writeUInt32BE(crc(td)); return Buffer.concat([l, td, cc]); };
const ih = Buffer.alloc(13); ih.writeUInt32BE(BW, 0); ih.writeUInt32BE(BH, 4); ih[8] = 8; ih[9] = 2;
const datei = path.join(__dirname, "bahn-tafel.png");
fs.writeFileSync(datei, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", zlib.deflateSync(roh)), chunk("IEND", Buffer.alloc(0))]));
console.log("Tafel: " + datei + " · Läufe " + tafelLaeufe.map((t) => t.wi).join(", "));
// ---- 6. das Tagesbild (NERV_BILD=<Name>): Aufsicht 24 m um das Auge je Lauf der Tafel 0 und 21, bei Tag (Sonne 50° hoch), mit den
//      Zahlen der Seite — Albedo der Stoffe, nass, Durchsicht der Stunde (bewege), Wasser darüber; ein Dreieck, das dem Himmel die
//      Rückseite zeigt, verwirft die Karte: dort liegt das Loch der Welt (dunkel), wie im Spiel
if (process.env.NERV_BILD) {
  const GW = lade2(), A = GW && GW.ALBEDO;
  const ALT = { kies: [0.5, 0.47, 0.42], sand: [0.62, 0.55, 0.43], schlamm: [0.33, 0.29, 0.24], fels: [0.44, 0.42, 0.4], erde: [0.3, 0.25, 0.19], steine: [[0.62, 0.58, 0.52], [0.58, 0.5, 0.47], [0.3, 0.31, 0.32], [0.78, 0.76, 0.72]] };
  const C = A ? { kies: A.kiesMittel, sand: A.sand, schlamm: A.schlamm, fels: A.fels, erde: A.erde, steine: [A.stein.kalk, A.stein.granit, A.stein.schiefer, A.stein.quarz] } : ALT;
  const gras = [0.24, 0.31, 0.11];
  const nass = (c) => (A ? c.map((a) => (A.nass.k * a) / (1 - A.nass.ri * a)) : c.map((a) => a * 0.55));
  const sun = [-0.45, 0.77, -0.45], sl = Math.hypot(...sun), S3 = sun.map((v) => v / sl);
  const PX = 720, M = 24, out = Buffer.alloc(PX * 2 * PX * 3 + 0, 0);
  const W2 = PX * 2;
  const srgb = (v) => Math.round(255 * Math.min(1, v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055));
  [0, 21].forEach((wiB, bi) => {
    const T = tafelLaeufe.find((t) => t.wi === wiB); if (!T) return;
    const { bA, FA, p } = T, ex = bA.kennwerte.auge[0], ez = bA.kennwerte.auge[2];
    const fk = { userData: { linie: true, u: new Proxy({}, { get: (o, k) => o[k] || (o[k] = { value: { set(...a) { this.v = a; } } }) }) } };
    K.bewege(fk, p, { tWelt: 0 });
    const ext = fk.userData.u.ext.value.v, streu = fk.userData.u.streu.value.v, kd = (fk.userData.u.kd && fk.userData.u.kd.value.v) || [1, 1, 1];
    // die Mitte des Bilds: der nächste Punkt der Bahn zum Auge
    const bh = FA.lage.bahn; let bk = 0; for (let k = 0; k < bh.n; k++) if (Math.hypot(bh.x[k] - ex, bh.z[k] - ez) < Math.hypot(bh.x[bk] - ex, bh.z[bk] - ez)) bk = k;
    const cx = bh.x[bk], cz = bh.z[bk], ox = bi * PX;
    const zb = new Float32Array(PX * PX).fill(-1e9), col = new Float32Array(PX * PX * 3).fill(-1), wl = new Float32Array(PX * PX).fill(NaN);
    const toPx = (x, z) => [((x - cx) / M + 0.5) * PX, ((z - cz) / M + 0.5) * PX];
    const S = bA.schichten.find((s) => s.name === "bett"), P = S.position, W1 = S.attr.aW1[0], W2a = S.attr.aW2[0], WL = S.attr.aWl[0], I = S.index;
    const farbe = (v) => {
      const w = [W1[v * 4], W1[v * 4 + 1], W1[v * 4 + 2], W1[v * 4 + 3], W2a[v * 4]], rest = Math.max(0, 1 - w.reduce((a, b) => a + b, 0));
      const c = [0, 1, 2].map((i) => w[0] * C.kies[i] + w[1] * C.sand[i] + w[2] * C.schlamm[i] + w[3] * C.fels[i] + w[4] * gras[i] + rest * C.erde[i]);
      return P[v * 3 + 1] < WL[v] + 0.04 ? nass(c) : c;
    };
    const tri = (a, b, c2, rueck) => {
      const pa = toPx(P[a * 3], P[a * 3 + 2]), pb = toPx(P[b * 3], P[b * 3 + 2]), pc = toPx(P[c2 * 3], P[c2 * 3 + 2]);
      const x0 = Math.max(0, Math.floor(Math.min(pa[0], pb[0], pc[0]))), x1 = Math.min(PX - 1, Math.ceil(Math.max(pa[0], pb[0], pc[0])));
      const y0 = Math.max(0, Math.floor(Math.min(pa[1], pb[1], pc[1]))), y1 = Math.min(PX - 1, Math.ceil(Math.max(pa[1], pb[1], pc[1])));
      const den = (pb[1] - pc[1]) * (pa[0] - pc[0]) + (pc[0] - pb[0]) * (pa[1] - pc[1]); if (!den) return;
      const fa = farbe(a), fb = farbe(b), fc = farbe(c2);
      const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c2 * 3] - P[a * 3], vy = P[c2 * 3 + 1] - P[a * 3 + 1], vz = P[c2 * 3 + 2] - P[a * 3 + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz) || 1; if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
      const lam = Math.max(0, (nx * S3[0] + ny * S3[1] + nz * S3[2]) / nl) * 0.8 + 0.3;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const l1 = ((pb[1] - pc[1]) * (x + 0.5 - pc[0]) + (pc[0] - pb[0]) * (y + 0.5 - pc[1])) / den, l2 = ((pc[1] - pa[1]) * (x + 0.5 - pc[0]) + (pa[0] - pc[0]) * (y + 0.5 - pc[1])) / den, l3 = 1 - l1 - l2;
        if (l1 < 0 || l2 < 0 || l3 < 0) continue;
        const o = y * PX + x;
        if (rueck) { col[o * 3] = 0.012; col[o * 3 + 1] = 0.016; col[o * 3 + 2] = 0.03; zb[o] = 1e9; continue; }
        const h = l1 * P[a * 3 + 1] + l2 * P[b * 3 + 1] + l3 * P[c2 * 3 + 1]; if (h < zb[o]) continue; zb[o] = h;
        for (let i = 0; i < 3; i++) col[o * 3 + i] = (l1 * fa[i] + l2 * fb[i] + l3 * fc[i]) * lam;
        wl[o] = l1 * WL[a] + l2 * WL[b] + l3 * WL[c2];
      }
    };
    for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c2 = I[t + 2]; const up = (P[b * 3 + 2] - P[a * 3 + 2]) * (P[c2 * 3] - P[a * 3]) - (P[b * 3] - P[a * 3]) * (P[c2 * 3 + 2] - P[a * 3 + 2]) > 0; tri(a, b, c2, !up); }
    // die Kiesel: Ellipsen von oben, Farbe je Instanz aus den Gesteinen der Seite, beleuchtet als Kuppe
    for (const s of bA.schichten) if (s.name === "kiesel" || s.name === "kiesel-fern") for (let k = 0; k < s.anzahl; k++) {
      const Mx = s.matrix, o16 = k * 16, x = Mx[o16 + 12], y = Mx[o16 + 13], z = Mx[o16 + 14], r = 0.5 * Math.hypot(Mx[o16 + 8], Mx[o16 + 9], Mx[o16 + 10]), hy = Math.hypot(Mx[o16 + 4], Mx[o16 + 5], Mx[o16 + 6]) * 0.5;
      const [px0, py0] = toPx(x, z), rp = (r / M) * PX; if (px0 < -rp || py0 < -rp || px0 > PX + rp || py0 > PX + rp) continue;
      const ton = s.attr.aiTon[0], c0 = C.steine[Math.min(3, Math.floor(ton[k * 3] * 4))].map((v) => v * (A ? 0.85 + 0.3 * ton[k * 3 + 1] : 0.8 + 0.4 * ton[k * 3 + 1]));
      const wlk = s.attr.aiWl[0][k], cN = y + hy < wlk + 0.04 ? nass(c0) : c0;
      for (let yy = Math.floor(py0 - rp); yy <= Math.ceil(py0 + rp); yy++) for (let xx = Math.floor(px0 - rp); xx <= Math.ceil(px0 + rp); xx++) {
        if (xx < 0 || yy < 0 || xx >= PX || yy >= PX) continue;
        const dx = (xx + 0.5 - px0) / rp, dy = (yy + 0.5 - py0) / rp, q = dx * dx + dy * dy; if (q > 1) continue;
        const nz2 = Math.sqrt(1 - q), lam = Math.max(0, dx * S3[0] + nz2 * S3[1] + dy * S3[2]) * 0.8 + 0.3, top = y + hy * nz2, o = yy * PX + xx;
        if (zb[o] < 1e8 && top < zb[o] - 0.002) continue; // im Loch der Welt steht der Stein (seine Flächen zeigen richtig), ohne Wasser darüber
        if (zb[o] < 1e8) { zb[o] = top; wl[o] = wlk; } for (let i = 0; i < 3; i++) col[o * 3 + i] = cN[i] * lam;
      }
    }
    // das Wasser: Durchsicht der Stunde (K_d hinab, c hinauf, senkrecht), Streulicht, 2 % Himmel
    for (let o = 0; o < PX * PX; o++) {
      let c = [col[o * 3], col[o * 3 + 1], col[o * 3 + 2]];
      if (c[0] < 0) c = [0.2, 0.27, 0.1]; // ausserhalb des Betts: die Narbe der Welt
      else if (zb[o] < 1e8 && Number.isFinite(wl[o]) && wl[o] > zb[o]) {
        const t = wl[o] - zb[o];
        c = c.map((v, i) => { const T3 = Math.exp(-ext[i] * t * (kd[i] + 1)); return 0.98 * (v * T3 + streu[i] * (1 - T3) * 0.6) + 0.02 * [0.55, 0.65, 0.85][i]; });
      }
      const X = ox + (o % PX), Y = Math.floor(o / PX), q = (Y * W2 + X) * 3;
      out[q] = srgb(c[0]); out[q + 1] = srgb(c[1]); out[q + 2] = srgb(c[2]);
    }
  });
  const rohB = Buffer.alloc((W2 * 3 + 1) * PX); for (let y = 0; y < PX; y++) out.copy(rohB, y * (W2 * 3 + 1) + 1, y * W2 * 3, (y + 1) * W2 * 3);
  const ihB = Buffer.alloc(13); ihB.writeUInt32BE(W2, 0); ihB.writeUInt32BE(PX, 4); ihB[8] = 8; ihB[9] = 2;
  const dB = path.join(__dirname, "tagbild-" + process.env.NERV_BILD + ".png");
  fs.writeFileSync(dB, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihB), chunk("IDAT", zlib.deflateSync(rohB)), chunk("IEND", Buffer.alloc(0))]));
  console.log("Tagesbild: " + dB + " (links Lauf 0, rechts Lauf 21; Aufsicht 24 m)");
}
process.exitCode = F.naht + F.fuss + F.spiegel + F.fallen + F.wirft ? 1 : 0;
