// DAS PAAR IN NODE (ergaenzer-fluss 17.12. abends): dieselbe Lage wie das Skelett-Studio (samen-core entwurfPaarLage aus
// WELT.EINSTELLUNG), derselbe KERN.build — je Teil die Zahl der Stellen, wo sie liegen (Abstand zum Auge, n quer), und die Form
// des Grunds quer unter dem Auge. Schreibt nichts. node paar-probe.cjs [wurzel]
const fs = require("fs"), path = require("path");
const wurzel = process.argv[2] || path.resolve(__dirname, "../../../..");
const lies = (d) => fs.readFileSync(path.join(wurzel, d), "utf8");
const H = require(path.join(wurzel, "scripts/lib/asset-worker-harness.cjs"));
const c = H.kernAusText([lies("vendor/simplex-noise.js"), lies("samen-core.js"), lies("planet-core.js"), lies("gelaende-core.js")]);
const G = c.__gelaendeCore, S = c.__samenCore || c.SamenCore || c;
const s = lies("artifacts/entwurf/fluss/index.html");
const ka = s.indexOf("// KERN-ANFANG"), we = s.indexOf("// WELT-ENDE");
const { KERN, WELT } = new Function(s.slice(ka, we) + "\n;return { KERN, WELT };")();
const E = WELT.EINSTELLUNG;
const pl = typeof S.entwurfPaarLage === "function" ? S.entwurfPaarLage : null;
if (!pl) { console.log("entwurfPaarLage nicht gefunden; Schluessel:", Object.keys(c).slice(0, 40).join(",")); process.exit(1); }
const sp = WELT.GROESSEN.find((q) => q.name === "spendeMm");
const lage = pl(G, E, { spendeMm: sp ? +sp.wert : NaN });
const p = E.p, d = KERN.derive(p);
console.log(`p.Q ${p.Q} S ${p.S} · derive w ${d.w.toFixed(1)} h ${d.h.toFixed(2)} D50 ${(d.D * 1000).toFixed(1)} mm D84 ${(d.D84 * 1000).toFixed(1)} mm sinT ${d.sinT.toFixed(2)} veg ${p.veg}`);
console.log(`Lage: form w ${lage.form.w.toFixed(1)} h ${lage.form.h.toFixed(2)} · bahn n ${lage.bahn.n} · z der Bahn ${[...new Set(lage.bahn.z)].length} Werte (gerade: ${[...new Set(lage.bahn.z)].length === 1}) · grund ${lage.grund.nx}² m ${lage.grund.m.toFixed(2)}`);
// der Grund quer unter dem Auge (x = auge.x)
const g = lage.grund, ax = E.auge[0];
const i = Math.round((ax - g.x0) / g.m);
const quer = [];
for (let j = 0; j < g.nz; j += Math.max(1, Math.round(2 / g.m))) { const z = g.z0 + j * g.m; if (Math.abs(z - E.ziel[2]) < 40) quer.push(`${(z - E.ziel[2]).toFixed(0)}:${g.h[i + j * g.nx].toFixed(2)}`); }
console.log("Grund quer (n relativ zur Mitte : h):", quer.join(" "));
const k = lage.bahn.n >> 1;
console.log(`Spiegel an der Mitte ${lage.bahn.spiegel[k].toFixed(2)} · Sohle ${lage.bahn.sohle[k].toFixed(2)} · Krone ${lage.bahn.krone[k].toFixed(2)} · Auge y ${E.auge[1]} n ${(E.auge[2] - E.ziel[2]).toFixed(1)}`);
const naehe = 1080;
const t0 = Date.now();
const bau = KERN.build(Object.assign({}, p), naehe, true, { pos: E.auge.slice(), fov: E.fov, px: 1080 / (2 * Math.tan((E.fov * Math.PI) / 360)) }, lage);
console.log(`build ${Date.now() - t0} ms`);
for (const sch of bau.schichten) {
    if (sch.art === "schar") {
        const M = sch.matrix, n = sch.anzahl, dist = [], nq = [];
        for (let q = 0; q < n; q++) { const x = M[q * 16 + 12], y = M[q * 16 + 13], z = M[q * 16 + 14]; dist.push(Math.hypot(x - E.auge[0], y - E.auge[1], z - E.auge[2])); nq.push(z - E.ziel[2]); }
        dist.sort((a, b) => a - b); nq.sort((a, b) => a - b);
        // im Bild des Paars (1920×1080, fov 62 senkrecht, Auge → Ziel): Steine im Rahmen, ihr Durchmesser in Bildpunkten, das untere Drittel
        const A = E.auge, Zl = E.ziel, f = [Zl[0] - A[0], Zl[1] - A[1], Zl[2] - A[2]], fl = Math.hypot(...f); f.forEach((v, i) => (f[i] = v / fl));
        const r = [-f[2], 0, f[0]], rl = Math.hypot(...r); r.forEach((v, i) => (r[i] = v / rl));
        const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
        const ty = Math.tan((E.fov * Math.PI) / 360), tx = ty * (1920 / 1080), fpx = 540 / ty;
        let im = 0, ab2 = 0, unten = 0, untenGross = 0; const pxL = [];
        for (let q = 0; q < n; q++) {
            const v = [M[q * 16 + 12] - A[0], M[q * 16 + 13] - A[1], M[q * 16 + 14] - A[2]];
            const zc = v[0] * f[0] + v[1] * f[1] + v[2] * f[2]; if (zc <= 0.05) continue;
            const xs = (v[0] * r[0] + v[1] * r[1] + v[2] * r[2]) / zc, ys = (v[0] * u[0] + v[1] * u[1] + v[2] * u[2]) / zc;
            if (Math.abs(xs) > tx || Math.abs(ys) > ty) continue;
            im++; const dpx = (Math.hypot(M[q * 16 + 8], M[q * 16 + 9], M[q * 16 + 10]) * fpx) / zc; pxL.push(dpx);
            if (dpx >= 2) ab2++; if (ys < -ty / 3) { unten++; if (dpx >= 4) untenGross++; }
        }
        pxL.sort((a, b) => a - b);
        console.log(`  ${sch.name} im Bild 1920×1080: ${im} · ≥ 2 px ${ab2} · Median ${pxL[pxL.length >> 1]?.toFixed(1)} px · max ${pxL[pxL.length - 1]?.toFixed(1)} px · unteres Drittel ${unten} (≥ 4 px ${untenGross})`);
        console.log(`  ${sch.name}: ${n} · Abstand ${dist[0]?.toFixed(1)}–${dist[n - 1]?.toFixed(1)} m (Median ${dist[n >> 1]?.toFixed(1)}) · n ${nq[0]?.toFixed(1)}…${nq[n - 1]?.toFixed(1)}`);
    } else {
        const P = sch.position, nv = P.length / 3;
        let kies = 0, sand = 0, gras = 0, cnt = 0;
        if (sch.attr && sch.attr.aW1) { const W1 = sch.attr.aW1[0], W2 = sch.attr.aW2[0]; for (let v = 0; v < nv; v++) { if (P[v * 3] === 0 && P[v * 3 + 2] === 0) continue; cnt++; kies += W1[v * 4]; sand += W1[v * 4 + 1]; gras += W2[v * 4]; } }
        console.log(`  ${sch.name}: ${nv} Ecken · ${sch.index.length / 3} Dreiecke${cnt ? ` · Mittel kies ${(kies / cnt).toFixed(2)} sand ${(sand / cnt).toFixed(2)} gras ${(gras / cnt).toFixed(2)}` : ""}`);
    }
}
