// Vor-Richter platten#1 im Kern (node, derselbe Leser `hoehe` wie das Spiel): je Land-Ort des Planeten die Lage der Geburt
// (ortErbgut + planetGrossFeld wie _reiseBetreten), 360 × 240 Höhen zu 339 m um die Ankunft → Relief P95−P5, β, Kohärenz, D8-Rinnen
const path = require("path"), W = process.argv[2] || process.cwd();
require(path.join(W, "gelaende-core.js")); const G = globalThis.__gelaendeCore;
const P = require(path.join(W, "planet-core.js")); const RN = require(path.join(W, "vendor", "simplex-noise.js")); const SN = RN.SimplexNoise || RN.default || RN;
const samen = "anazh-realm-seed", og = G.ortGesetz(), plan = P.planetPlan(samen, P.PLANET_ERDE), S = P.planetScheibe(plan, 0), RAD = Math.PI / 180;
const heim = G.erbgutNormal(undefined);
const NW = 360, NH = 240, M = 339, N_ORTE = Number(process.env.ORTE || 12);
const k = P.planetHash("relief|" + samen);
const q = (a, p) => { const s = Float64Array.from(a).sort(); return s[Math.floor(p * (s.length - 1))]; };
function beta(H) { // 1D-Spektrum je Zeile (Hann), gemittelt; Steigung log P ↔ log k über 5,4–43 km
    const n = NW, P2 = new Float64Array(n / 2);
    for (let j = 0; j < NH; j++) {
        const r = new Float64Array(n); let m = 0; for (let i = 0; i < n; i++) m += H[j * n + i]; m /= n;
        for (let i = 0; i < n; i++) r[i] = (H[j * n + i] - m) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)));
        for (let f = 1; f < n / 2; f++) { let re = 0, im = 0; for (let i = 0; i < n; i++) { const a = (2 * Math.PI * f * i) / n; re += r[i] * Math.cos(a); im -= r[i] * Math.sin(a); } P2[f] += re * re + im * im; }
    }
    const xs = [], ys = [];
    for (let f = 1; f < n / 2; f++) { const lam = (n * M) / f / 1000; if (lam >= 5.4 && lam <= 43 && P2[f] > 0) (xs.push(Math.log(f)), ys.push(Math.log(P2[f]))); }
    const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
    let sxy = 0, sxx = 0; xs.forEach((x, i) => ((sxy += (x - mx) * (ys[i] - my)), (sxx += (x - mx) ** 2)));
    return -sxy / sxx;
}
function kohaerenz(H) { // 9 × 9: Länge des mittleren Einheitsvektors der Hang-Richtung, gemittelt
    const gx = new Float64Array(NW * NH), gz = new Float64Array(NW * NH);
    for (let j = 1; j < NH - 1; j++) for (let i = 1; i < NW - 1; i++) { const a = H[j * NW + i + 1] - H[j * NW + i - 1], b = H[(j + 1) * NW + i] - H[(j - 1) * NW + i], l = Math.hypot(a, b); if (l > 1e-6) ((gx[j * NW + i] = a / l), (gz[j * NW + i] = b / l)); }
    let s = 0, n = 0;
    for (let j = 5; j < NH - 5; j += 9) for (let i = 5; i < NW - 5; i += 9) { let x = 0, z = 0; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) ((x += gx[(j + b) * NW + i + a]), (z += gz[(j + b) * NW + i + a])); s += Math.hypot(x, z) / 81; n++; }
    return s / n;
}
function tensor(H) { // Struktur-Tensor 9 × 9: (λ1 − λ2)/(λ1 + λ2), gemittelt
    let s = 0, n = 0;
    for (let j = 5; j < NH - 5; j += 9) for (let i = 5; i < NW - 5; i += 9) { let xx = 0, zz = 0, xz = 0; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const c = (j + b) * NW + i + a, gx = H[c + 1] - H[c - 1], gz = H[c + NW] - H[c - NW]; xx += gx * gx; zz += gz * gz; xz += gx * gz; } if (xx + zz > 0) { s += Math.sqrt((xx - zz) ** 2 + 4 * xz * xz) / (xx + zz); n++; } }
    return s / n;
}
function rinnen(H, wl) { // D8-Akkumulation; Rinne = Zelle mit A ≥ 10 km² auf Land; gezählt: Rinnen-Köpfe (Rinnen-Zelle ohne Rinnen-Oberlieger)
    const n = NW * NH, ab = new Int32Array(n).fill(-1), ord = Array.from({ length: n }, (_, i) => i).sort((a, b) => H[b] - H[a]), A = new Float64Array(n).fill(1);
    for (let j = 0; j < NH; j++) for (let i = 0; i < NW; i++) { const c = j * NW + i; let best = -1, bs = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b) continue; const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= NW || z >= NH) continue; const s = (H[c] - H[z * NW + x]) / Math.hypot(a, b); if (s > bs) ((bs = s), (best = z * NW + x)); } ab[c] = best; }
    for (const c of ord) if (ab[c] >= 0) A[ab[c]] += A[c];
    const zell = (10e6 / (M * M)) | 0, rin = new Uint8Array(n); let r = 0;
    for (let c = 0; c < n; c++) if (A[c] >= zell && H[c] > wl) rin[c] = 1;
    const ober = new Uint8Array(n); for (let c = 0; c < n; c++) if (rin[c] && ab[c] >= 0) ober[ab[c]] = 1;
    for (let c = 0; c < n; c++) if (rin[c] && !ober[c]) r++;
    return r;
}
const zeilen = [];
for (let i = 0; zeilen.length < N_ORTE && i < 20000; i++) {
    const br = Math.round((Math.asin(2 * P.planetZufall(k, 1, i, 0) - 1) / RAD) * 100) / 100, la = Math.round((P.planetZufall(k, 2, i, 0) * 360 - 180) * 100) / 100, p = {};
    P.planetPunkt(S, br * RAD, la * RAD, 16, p); if (!(p.hoeheM > 0)) continue;
    const o = P.planetOrt(S, br * RAD, la * RAD, og), d = o.delta;
    const teil = { samen, version: P.VERSION, breite: br, laenge: la, zeitMa: 0, delta: d };
    const gross = P.planetGrossFeld(S, br * RAD, la * RAD, o.stauchung * Number(process.env.SVX || 1));
    const erbgut = G.erbgutNormal(G.ortErbgut(heim.terme ? heim.terme : heim, d.wildnis, gross));
    let saat; try { saat = G.ortSaatWahl(teil, erbgut, SN).saat; } catch (e) { saat = samen + ":" + i; }
    const L = G.lageAus({ seed: saat, baseHeight: G.GRUND.basis, waterLevel: G.GRUND.basis - G.GRUND.meerUnterBasis, ort: teil, erbgut: { terme: erbgut, wildnis: 1 }, regionSize: G.GRUND.kachel }, SN);
    const H = new Float64Array(NW * NH);
    for (let j = 0; j < NH; j++) for (let ii = 0; ii < NW; ii++) H[j * NW + ii] = process.env.NURK ? G.grossform(L, (ii - NW / 2) * M, (j - NH / 2) * M).K : G.hoehe(L, (ii - NW / 2) * M, (j - NH / 2) * M, true);
    const land = H.filter((h) => h > L.waterLevel);
    zeilen.push({ br, la, rand: (o.rand && o.rand.art) || (d.rand && d.rand.art) || null, planetM: Math.round(p.hoeheM), sv: +o.stauchung.toFixed(4), relief: Math.round(q(H, 0.95) - q(H, 0.05)), land: +(land.length / H.length).toFixed(2), beta: +beta(H).toFixed(2), koh: +kohaerenz(H).toFixed(2), tens: +tensor(H).toFixed(2), rinnen: rinnen(H, L.waterLevel) });
    console.log("ORT " + JSON.stringify(zeilen.at(-1)));
}
const med = (k) => q(zeilen.map((z) => z[k]), 0.5);
console.log("MEDIAN relief " + med("relief") + " m · β " + med("beta") + " · Kohärenz " + med("koh") + " · Tensor " + med("tens") + " · Rinnen " + med("rinnen"));
