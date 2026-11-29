// DIE REIHEN IM BILDSPEKTRUM (getreide-feld, karte2.mensch.nahrung.frucht#1, Richter „Reihen im Bildspektrum ≥ 3σ“): der Leser
// der Station frucht S1 am Bild ihrer Pose (k2-mensch-nahrung, geladen per `path.resolve("scripts/lib/reihen-spektrum.cjs")` im
// Spiel-Baum des Mess-Kopfs); K.auge hält das Blindurteil. Reihen auf dem Acker laufen zu EINEM
// Fluchtpunkt (xv, yh) am Horizont; an der Bildzeile y schneiden sie in u = (x − xv)/(y − yh) gleich weit. Der Leser findet den
// Horizont (stärkster Sprung im Zeilen-Mittel), faltet je Kandidat xv jede Zeile unter dem Horizont ins u-Raster (N Proben, Hann),
// weißt jedes Periodogramm (Bin ÷ gleitender Median ±8 Bins / ln 2 — ein roter Boden wird flach) und mittelt; die Spitze über alle
// xv ist S. Die Null ist dasselbe Bild mit zyklisch zufällig versetzten Zeilen (die Phase der Reihen zerfällt, Textur und Spektren
// bleiben): z = (S − Mittel_null) / σ_null über REIHEN.nullLaeufe Läufe. Urteil z ≥ 3.
// Einzelzeilen-Spektren tragen NICHT: an vier Fotos von Commons las jedes ROT (z 0,0–1,6), auch wo das Auge Reihen sieht.
"use strict";
const fs = require("fs");
const path = require("path");
const { pngLesen } = require(path.join(__dirname, "abnahme-urteil.cjs")); // trägt welt-boot: `rang` und `aufsteigend` (EIN Rang, die Rang-Wand)

const REIHEN = Object.freeze({ sigma: 3, proben: 256, nullLaeufe: 12, fluchtSchritte: 16, breite: 480 });

function luma(b, f) {
    const W = Math.floor(b.W / f), H = Math.floor(b.H / f);
    const L = new Float64Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        let s = 0;
        for (let q = 0; q < f; q++) for (let p = 0; p < f; p++) { const i = ((y * f + q) * b.W + x * f + p) * 4; s += 0.2126 * b.u8[i] + 0.7152 * b.u8[i + 1] + 0.0722 * b.u8[i + 2]; }
        L[y * W + x] = s / (f * f);
    }
    return { W, H, L };
}
// Horizont: die Zeile des stärksten Sprungs im Zeilen-Mittel (Himmel ↔ Feld), oberhalb der Bildmitte+
function horizont({ W, H, L }) {
    const m = [];
    for (let y = 0; y < H; y++) { let s = 0; for (let x = 0; x < W; x++) s += L[y * W + x]; m.push(s / W); }
    let best = 0, yb = Math.floor(H * 0.4);
    for (let y = Math.floor(H * 0.1); y < Math.floor(H * 0.7); y++) { const d = Math.abs(m[y + 2] - m[y - 2]); if (d > best) [best, yb] = [d, y]; }
    return yb;
}
const N = REIHEN.proben;
const COS = [], SIN = [];
for (let k = 0; k <= N / 2; k++) { COS.push(new Float64Array(N)); SIN.push(new Float64Array(N)); for (let i = 0; i < N; i++) { COS[k][i] = Math.cos((2 * Math.PI * k * i) / N); SIN[k][i] = Math.sin((2 * Math.PI * k * i) / N); } }
const HANN = new Float64Array(N).map((_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1)));
function weiss(v) {
    let m = 0; for (const x of v) m += x; m /= N;
    const w = v.map((x, i) => (x - m) * HANN[i]);
    const P = new Float64Array(N / 2 + 1);
    for (let k = 1; k <= N / 2; k++) { let re = 0, im = 0; for (let i = 0; i < N; i++) { re += w[i] * COS[k][i]; im -= w[i] * SIN[k][i]; } P[k] = re * re + im * im; }
    const out = new Float64Array(N / 2 + 1);
    for (let k = 4; k <= N / 2; k++) { const nb = []; for (let j = Math.max(1, k - 8); j <= Math.min(N / 2, k + 8); j++) if (j !== k) nb.push(P[j]); out[k] = P[k] / (rang(nb.sort(aufsteigend)) / Math.LN2 || 1e-12); }
    return out;
}
// Faltung an xv: Zeilen y ∈ [yh + 0.2(H−yh), H), u ∈ [uMin, uMax] mit N Proben
function falte(I, yh, xv, versatz) {
    const { W, H, L } = I;
    const y0 = Math.floor(yh + 0.2 * (H - yh));
    const S = new Float64Array(N / 2 + 1);
    let M = 0;
    // das u-Fenster: was an der untersten Zeile die Mitte 80 % des Bildes deckt
    const dy1 = H - 1 - yh;
    const uA = (0.1 * W - xv) / dy1, uB = (0.9 * W - xv) / dy1;
    for (let y = y0; y < H; y += 2) {
        const dy = y - yh, v = new Float64Array(N);
        let ok = true;
        for (let i = 0; i < N; i++) {
            let x = xv + (uA + ((uB - uA) * i) / (N - 1)) * dy + (versatz ? versatz[y] : 0);
            if (versatz) x = ((x % W) + W) % W;
            if (x < 0 || x > W - 2) { ok = false; break; }
            const x0 = Math.floor(x), t = x - x0;
            v[i] = L[y * W + x0] * (1 - t) + L[y * W + x0 + 1] * t;
        }
        if (!ok) continue;
        const w = weiss(v);
        for (let k = 0; k < S.length; k++) S[k] += w[k];
        M++;
    }
    if (M < 8) return -Infinity;
    let best = 0;
    for (let k = 6; k <= N / 2 - 2; k++) best = Math.max(best, S[k] / M);
    return best;
}
function urteil(I, saat) {
    const yh = horizont(I);
    const xs = []; for (let q = 0; q <= REIHEN.fluchtSchritte; q++) xs.push(I.W * (-0.5 + (2 * q) / REIHEN.fluchtSchritte));
    const S = (vs) => Math.max(...xs.map((xv) => falte(I, yh, xv, vs)));
    const echt = S(null);
    let s = saat; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const nul = [];
    for (let r = 0; r < REIHEN.nullLaeufe; r++) { const vs = new Float64Array(I.H).map(() => rnd() * I.W); nul.push(S(vs)); }
    const m = nul.reduce((a, b) => a + b, 0) / nul.length, sd = Math.sqrt(nul.reduce((a, b) => a + (b - m) ** 2, 0) / (nul.length - 1));
    return { yh, echt: +echt.toFixed(2), nullM: +m.toFixed(2), nullS: +sd.toFixed(3), z: Number.isFinite((echt - m) / sd) ? +((echt - m) / sd).toFixed(1) : 0 };
}

function reihenSpektrum(bild, saat = 7) {
    return urteil(luma(bild, Math.max(1, Math.round(bild.W / REIHEN.breite))), saat);
}

// Selbsttest: Reihen in Perspektive (stark und schwach unter Rauschen) GRÜN; Rauschen und glatte Fläche ROT
function synth(W, H, A, saat) {
    let s = saat >>> 0;
    const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
    const u8 = new Uint8Array(W * H * 4);
    for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
            const t = (y - 120) / (H - 120);
            const v = y < 120 ? 200 : A === null ? 110 : 110 + A * Math.sin((2 * Math.PI * (x - 300) * 20) / (t * W)) + 60 * (rnd() - 0.5);
            const i = (y * W + x) * 4;
            u8[i] = u8[i + 1] = u8[i + 2] = Math.max(0, Math.min(255, v));
            u8[i + 3] = 255;
        }
    return { W, H, u8 };
}
// `rs` der Leser (ohne: dieser), `leise` ohne Zeilen — { ok, je: [[Fall, z, Soll]] }. Leser: gate:koerper-kern C7 (die Acker-Kette;
// Täter „blind“: ein Leser, der überall Reihen sieht) und `--selftest` dieser Datei.
function selbsttest(rs = reihenSpektrum, leise = false) {
    const faelle = [["reihen stark", 50, true], ["reihen schwach (12 gegen Rauschen ±30)", 12, true], ["rauschen", 0, false], ["glatt", null, false]]; // prettier-ignore
    let ok = true;
    const je = [];
    for (const [name, A, soll] of faelle) {
        const u = rs(synth(480, 320, A, 3));
        const gruen = u.z >= REIHEN.sigma;
        ok = ok && gruen === soll;
        je.push([name, u.z, soll]);
        if (!leise) console.log(`${gruen === soll ? "✅" : "❌"} Selbsttest „${name}“ → z ${u.z} (Soll ${soll ? "≥" : "<"} ${REIHEN.sigma})`);
    }
    return { ok, je };
}

if (require.main === module) {
    const a = process.argv.slice(2);
    if (a[0] === "--selftest") process.exit(selbsttest().ok ? 0 : 1);
    for (const p of a) {
        const u = reihenSpektrum(pngLesen(fs.readFileSync(p)));
        console.log(`Reihen im Bildspektrum z ${u.z} gegen ${REIHEN.sigma}σ (S ${u.echt}, Null ${u.nullM} ± ${u.nullS}, Horizont ${u.yh}) · ${path.basename(p)}`);
    }
}

module.exports = { reihenSpektrum, REIHEN, selbsttest };
