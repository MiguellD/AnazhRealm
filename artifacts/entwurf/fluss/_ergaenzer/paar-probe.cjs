// DAS PAAR IN NODE am LAUF DER WELT (ergaenzer-fluss 17.12. 21:30, nach A246 platz53: entwurfPaarLage ist gefallen): dieselbe Lage
// wie das Skelett-Studio im Paar â€” reiseLage(B, L) Â· HydrosphÃ¤re der Kachel Â· samen-core entwurfLinieLage am gerasterten Ort der
// Wahl (die Zeile des Studios nennt ihn: â€žam Lauf der Welt reise 60,120 128/5376â€œ) â€” und derselbe KERN.build mit dem Auge des Paars.
// Je Teil die Stellen im Rahmen 1920Ã—1080 und ihre GrÃ¶ÃŸe in Bildpunkten; der Grund quer unter dem Auge; die KrÃ¼mmung der Bahn.
// Schreibt nichts. node paar-probe.cjs [B L x z ax ay az zx zy zz]
const fs = require("fs"), path = require("path");
const wurzel = path.resolve(__dirname, "../../../..");
const lies = (d) => fs.readFileSync(path.join(wurzel, d), "utf8");
const H = require(path.join(wurzel, "scripts/lib/asset-worker-harness.cjs"));
const c = H.kernAusText([lies("vendor/simplex-noise.js"), lies("samen-core.js"), lies("planet-core.js"), lies("gelaende-core.js")]);
const GK = c.__gelaendeCore, S = c.__samenCore, PC = c.__planetCore;
const a = process.argv.slice(2).map(Number);
const [B, Lg, ox, oz] = a.length >= 4 ? a : [60, 120, 128, 5376];
const auge = a.length >= 10 ? a.slice(4, 7) : [30.154, 10.999, -11.24], ziel = a.length >= 10 ? a.slice(7, 10) : [47.7, 9.699, -103.296];
const s = lies("artifacts/entwurf/fluss/index.html");
const { KERN, WELT } = new Function(s.slice(s.indexOf("// KERN-ANFANG"), s.indexOf("// WELT-ENDE")) + "\n;return { KERN, WELT };")();
const R = GK.reiseLage(PC, S.EINGANG, B, Lg, c.SimplexNoise), L = R.L, g = GK.GRUND, half = g.kachel / 2;
L.hydroGesetz = GK.HYDRO_GESETZ;
const kx = Math.floor((ox + half) / g.kachel), kz = Math.floor((oz + half) / g.kachel);
L.hydroComputing = true;
L.hydrosphere = GK.hydrosphaere(L, L.hydroGesetz, (x, z) => GK.hoehe(L, x, z, true), kx || kz ? { x: kx * g.kachel - half, z: kz * g.kachel - half } : null);
L.hydroComputing = false;
const lage = S.entwurfLinieLage(GK, L, { x: ox, z: oz, halb: 64, m: 2, fein: 0.5, schritt: 8, warum: (globalThis.W_ = {}), hoehe: (x, z) => GK.hoehe(L, x, z, true) });
if (!lage) { console.log("keine Lage am Ort"); process.exit(1); }
const b = lage.bahn; console.log("warum", JSON.stringify(globalThis.W_), "s", b.s[0].toFixed(0), "…", b.s[b.n-1].toFixed(0), "x", [...b.x].map(v=>v.toFixed(0)).join(","), "z", [...b.z].map(v=>v.toFixed(0)).join(","));
// die KrÃ¼mmung der Bahn (1/m) Ã¼ber drei Punkte, als w/r_c mit der Breite der Zeile; die Windung der Bahn im Fenster (Bogen/Sehne)
let kMax = 0, bog = 0;
for (let q = 1; q + 1 < b.n; q++) {
    const [x0, z0, x1, z1, x2, z2] = [b.x[q - 1], b.z[q - 1], b.x[q], b.z[q], b.x[q + 1], b.z[q + 1]];
    const A2 = Math.abs((x1 - x0) * (z2 - z0) - (z1 - z0) * (x2 - x0)), d01 = Math.hypot(x1 - x0, z1 - z0), d12 = Math.hypot(x2 - x1, z2 - z1), d02 = Math.hypot(x2 - x0, z2 - z0);
    const k = d01 * d12 * d02 > 0 ? (2 * A2) / (d01 * d12 * d02) : 0;
    kMax = Math.max(kMax, k * b.breite[q]);
}
for (let q = 1; q < b.n; q++) bog += Math.hypot(b.x[q] - b.x[q - 1], b.z[q] - b.z[q - 1]);
const sehne = Math.hypot(b.x[b.n - 1] - b.x[0], b.z[b.n - 1] - b.z[0]) || 1;
console.log(`Ort reise ${B},${Lg} ${ox}/${oz} Â· Lauf ${lage.lauf.k} A ${(lage.lauf.A / 1e6).toFixed(1)} kmÂ² Â· Bahn ${b.n} Zeilen Â· Bogen/Sehne ${(bog / sehne).toFixed(3)} Â· max w/r_c ${kMax.toFixed(3)} Â· Breite ${b.breite[b.n >> 1].toFixed(1)} m Â· Tiefe ${(b.krone[b.n >> 1] - b.sohle[b.n >> 1]).toFixed(2)} m`);
// der Grund quer zur Bahn an der mittleren Zeile
const k = b.n >> 1, tx = b.x[Math.min(b.n - 1, k + 1)] - b.x[Math.max(0, k - 1)], tz = b.z[Math.min(b.n - 1, k + 1)] - b.z[Math.max(0, k - 1)], tl = Math.hypot(tx, tz) || 1;
const G = lage.grund, hAt = (x, z) => { const i = Math.round((x - G.x0) / G.m), j = Math.round((z - G.z0) / G.m); return i >= 0 && j >= 0 && i < G.nx && j < G.nz ? G.h[i + j * G.nx] : NaN; };
const quer = [];
for (let n = -30; n <= 30; n += 2) quer.push(`${n}:${(hAt(b.x[k] - (tz / tl) * n, b.z[k] + (tx / tl) * n) - b.spiegel[k]).toFixed(2)}`);
console.log("Grund âˆ’ Spiegel quer an der Mitte (n m : dh m):", quer.join(" "));
const p = Object.assign({}, WELT.EINSTELLUNG.p), d = KERN.derive(p);
console.log(`Kern: D50 ${(d.D * 1000).toFixed(1)} mm Â· D84 ${(d.D84 * 1000).toFixed(1)} mm Â· w ${d.w.toFixed(1)} m Â· veg ${p.veg}`);
const t0 = Date.now();
const bau = KERN.build(p, 1080, true, { pos: auge, fov: 62, px: 540 / Math.tan((31 * Math.PI) / 180) }, lage);
console.log(`build ${Date.now() - t0} ms Â· Auge ${auge.join(" ")} Â· Grund unter dem Auge ${hAt(auge[0], auge[2]).toFixed(2)}`);
const f = ziel.map((v, i) => v - auge[i]), fl = Math.hypot(...f); f.forEach((v, i) => (f[i] = v / fl));
const r = [-f[2], 0, f[0]], rl = Math.hypot(...r); r.forEach((v, i) => (r[i] = v / rl));
const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
const ty = Math.tan((31 * Math.PI) / 180), tx2 = ty * (1920 / 1080), fpx = 540 / ty;
for (const sch of bau.schichten) {
    if (sch.art !== "schar") { console.log(`  ${sch.name}: ${sch.position.length / 3} Ecken Â· ${sch.index.length / 3} Dreiecke`); continue; }
    const M = sch.matrix, n = sch.anzahl, px = []; let unten = 0;
    for (let q = 0; q < n; q++) {
        const v = [M[q * 16 + 12] - auge[0], M[q * 16 + 13] - auge[1], M[q * 16 + 14] - auge[2]], zc = v[0] * f[0] + v[1] * f[1] + v[2] * f[2];
        if (zc <= 0.05) continue;
        const xs = (v[0] * r[0] + v[1] * r[1] + v[2] * r[2]) / zc, ys = (v[0] * u[0] + v[1] * u[1] + v[2] * u[2]) / zc;
        if (Math.abs(xs) > tx2 || Math.abs(ys) > ty) continue;
        px.push((Math.hypot(M[q * 16 + 8], M[q * 16 + 9], M[q * 16 + 10]) * fpx) / zc); if (ys < -ty / 3) unten++;
    }
    px.sort((x, y) => x - y);
    console.log(`  ${sch.name}: ${n} gebaut Â· im Rahmen 1920Ã—1080 ${px.length} (Median ${px.length ? px[px.length >> 1].toFixed(1) : "â€”"} px, â‰¥ 4 px ${px.filter((x) => x >= 4).length}, unteres Drittel ${unten})`);
}

