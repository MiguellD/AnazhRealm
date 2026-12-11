// worlds/gelaende/krater-stoff.js — DER STOFF DER DECKE AM NETZ DER WELT (C34 platz6 11.12., Sprosse planet.geologie.einschlag#1):
// flache Kacheln von 32 m (17 × 17 Vertices, Normale senkrecht — die Decke, wie der Chunk sie trägt) auf vier Strahlen bis 4 R durch
// DENSELBEN `felsStoff` des Wirts (gelaende-core, `kraterImKasten`), die Lage mit dem Krater im Teil (McGetchin, Settle & Head 1973:
// Decke geschlossen bis 2–3 R). Der Griff: `__kraterStoff.stoff(dM)` → { innen, ring1bis2, ring2bis3, jenseits3 (% der Vertices mit
// Schutt ≥ 0,5), jenseits3veraendert (% gegen dieselbe Lage ohne Krater), ohneKrater, msJeKachel, msOhneKrater }.
// Die Reihe: `studio gelaende reihe --mass "schutt=return await __kraterStoff.stoff(400)"`.
(function () {
    "use strict";
    function stoff(dM = 400) {
        return window.__boden.studio.buehne.engine().then((wirt) => {
            const K = globalThis.__gelaendeCore;
            const P = globalThis.__planetCore;
            const A = wirt.constructor;
            const L0 = wirt._gelaende();
            const F = P.kraterForm(dM, 9.81);
            const k = { x: 0, z: 0, dM, tiefeM: F.tiefeM, randM: F.randM, bergM: F.bergM || 0, komplex: F.komplex ? 1 : 0, frisch: 1 };
            const T0 = L0.ort.teil;
            const teil = Object.assign({}, T0, { delta: Object.assign({}, T0 && T0.delta, { krater: [k] }) });
            const L = Object.assign(Object.create(Object.getPrototypeOf(L0)), L0, { ort: Object.assign({}, L0.ort, { teil }) });
            const R = dM / 2;
            const kachel = 32;
            const m = 17;
            const n = m * m;
            const N = new Float32Array(3 * n);
            for (let i = 0; i < n; i++) N[3 * i + 1] = 1;
            const I = [];
            for (let j = 0; j < m - 1; j++)
                for (let i = 0; i < m - 1; i++) {
                    const a = j * m + i;
                    I.push(a, a + 1, a + m, a + 1, a + m + 1, a + m);
                }
            const ring = [0, 0, 0, 0];
            const voll = [0, 0, 0, 0, 0, 0];
            const zeit = [0, 0];
            const lauf = (LL, x0, z0, je) => {
                const Pp = new Float32Array(3 * n);
                for (let j = 0; j < m; j++)
                    for (let i = 0; i < m; i++) Pp.set([x0 + (i * kachel) / (m - 1), 0, z0 + (j * kachel) / (m - 1)], 3 * (j * m + i));
                const C = new Float32Array(3 * n).fill(0.4);
                const t = performance.now();
                const r = K.felsStoff(LL, A.FELS_STOFF.basis, A.FELS_STOFF.netz, Pp, N, Uint32Array.from(I), null, C, n, () => 0.3);
                zeit[je] += performance.now() - t;
                return { Pp, s: r.schutt };
            };
            let kacheln = 0;
            for (const [ux, uz] of [[1, 0], [0, 1], [-1, 0], [0, -1]])
                for (let d = 0; d < 4 * R; d += kachel) {
                    const x0 = ux * (d + kachel / 2) - kachel / 2;
                    const z0 = uz * (d + kachel / 2) - kachel / 2;
                    const { Pp, s } = lauf(L, x0, z0, 0);
                    const o = lauf(L0, x0, z0, 1).s;
                    kacheln++;
                    for (let i = 0; i < n; i++) {
                        const rho = Math.hypot(Pp[3 * i], Pp[3 * i + 2]) / R;
                        // Ringe: 0 innen (< 1 R) · 1 die Decke 1–2 R · 2 der Saum 2–3 R · 3 jenseits 3 R · 4 jenseits verändert · 5 ohne Krater
                        const b = rho < 1 ? 0 : rho < 2 ? 1 : rho < 3 ? 2 : 3;
                        ring[b]++;
                        if (s[i] >= 0.5) voll[b]++;
                        if (o[i] >= 0.5) voll[5]++;
                        if (b === 3 && s[i] !== o[i]) voll[4]++;
                    }
                }
            const pct = (b, z) => +((100 * voll[b]) / z).toFixed(1);
            const alle = ring[0] + ring[1] + ring[2] + ring[3];
            return { dM, kacheln, innen: pct(0, ring[0]), ring1bis2: pct(1, ring[1]), ring2bis3: pct(2, ring[2]), jenseits3: pct(3, ring[3]), jenseits3veraendert: pct(4, ring[3]), ohneKrater: pct(5, alle), msJeKachel: +(zeit[0] / kacheln).toFixed(2), msOhneKrater: +(zeit[1] / kacheln).toFixed(2) }; // prettier-ignore
        });
    }
    window.__kraterStoff = Object.freeze({ stoff });
})();
