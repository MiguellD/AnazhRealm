// worlds/gelaende/boden-moos.js — DAS BEET DES WALDBODENS (C51 platz5 10.12., Sprosse planet.relief.boden#1: „an 30 Zufallsposen liegt
// … Moos im Feuchten wie im Foto-Korpus“). Eine eigene Datei der Bühne des Bodens (`boden.js`, ihr `__boden.studio`): sie legt sich
// selbst, sobald der Wirt steht, und ein heißer Tausch dieser Datei nimmt ihr altes Beet und legt neu — die Bühne trägt nur ihr Skript.
// Die Sicht der Werkbank (`studio gelaende reihe --sichten`): moos=-260,126,95>-260,88,205 (nass · feucht · trocken von links) ·
// moosnah=-220,98,140>-220,88,178 (der nasse Streifen nah: die Teppiche geschlossen, dazwischen Erde).
// Der Griff: `__bodenMoos.stand()` → { grund, y, moos[3], soll[3], anteileAbwPct, geschlossen[3] (% der Fläche mit Gewicht ≥ 0,9), bruch } · `__bodenMoos.legen()` legt neu (nach dem
// heißen Tausch des Kerns, der die Seite stehen lässt).
"use strict";
// Die Zeile im Kopf von index.html steht vor boden.js (fern der Zeilen anderer Bücher); darum legt sich das Beet erst, wenn
// jedes aufgeschobene Skript lief (DOMContentLoaded folgt ihnen allen, so will es der HTML-Standard).
function bodenMoosStart() {
    const B = window.__boden;
    if (!B || !B.studio) throw new Error("boden-moos: die Bühne des Bodens fehlt (worlds/gelaende/boden.js vor dieser Datei)");
    const S = B.studio;
    const stand = { moos: null, fehler: null };
    // Ein ebener Waldboden auf der Höhe des Platzes, gleich hinter ihm (z 125 … 285), die Feuchte fe steigt quer von 0 (x −320) bis 1
    // (x −200) und teilt sich in drei Streifen je 40 m — nass 2/3 … 1 (x ≥ −240, im Blick nach +z links) · feucht · trocken, wie die Drittel
    // von `bodenAnteile`; je Streifen ein eigenes Netz (1 m wie der
    // Chunk), sodass das Feuchte-Gitter von `moosErde` keine Grenze verwischt, und 5 × 20 Wellen des Flecks (`MOOS.lambda` 8 m) breit,
    // sodass sein Mittel steht. Die Farbe je Vertex aus dem EINEN Gesetz der Welt (gelaende-core `felsStoff` → `moosErde`: Deckung,
    // Klima, Fleck, Polster); der Anteil je Vertex genau aus dem Unterschied zum trockenen Lauf derselben Ecke (fe 0 → kein Moos):
    // wm = 1 − (C − C½)·E / (C₀ − C₀½)·E (C½ derselbe Lauf auf halber Erde E), gegen Bartels et al. 2018 (Front. Plant Sci. 9:858: 31,0 / 19,8 / 2,8 % nass · feucht · trocken).
    // Die Höhe 88 m liegt über dem Grund (86,4 m).
    const BEET = Object.freeze({ x0: -320, breite: 40, z0: 125, laenge: 160, y: 88 });
    const feuchte = (x) => Math.min(1, Math.max(0, (x - BEET.x0) / (3 * BEET.breite)));
    const streifen = (wirt, k) => {
        const T = window.THREE;
        const A = wirt.constructor;
        const K = globalThis.__gelaendeCore;
        const L = wirt._gelaende();
        const geo = new T.PlaneGeometry(BEET.breite, BEET.laenge, BEET.breite, BEET.laenge);
        geo.rotateX(-Math.PI / 2);
        geo.translate(BEET.x0 + (k + 0.5) * BEET.breite, BEET.y, BEET.z0 + BEET.laenge / 2);
        const p = geo.attributes.position;
        const n = p.count;
        const erde = A.BODEN_FARBE.dirt;
        const N = new Float32Array(3 * n);
        for (let i = 0; i < n; i++) N[3 * i + 1] = 1;
        const lauf = (fe, e) => {
            const C = new Float32Array(3 * n);
            for (let i = 0; i < n; i++) C.set(e, 3 * i);
            K.felsStoff(L, A.FELS_STOFF.basis, A.FELS_STOFF.netz, p.array, N, geo.index.array, null, C, n, fe);
            return C;
        };
        // der Anteil je Vertex aus der Deckung selbst, nie aus der Farbe (C51 platz7: die Mulde des Polsters ist dunkles Moos, keine Erde):
        // derselbe Lauf auf halber Erde — der Rest der Erde (1 − w) ist (C − C½)·E / (½|E|²), das Polster fällt heraus
        const halb = [erde[0] * 0.5, erde[1] * 0.5, erde[2] * 0.5];
        const C = lauf(feuchte, erde),
            C0 = lauf(feuchte, halb),
            C00 = lauf(() => 0, erde),
            C0h = lauf(() => 0, halb);
        let sum = 0,
            voll = 0;
        const farbe = new Float32Array(4 * n);
        // das Stoff-Gewicht je Vertex (0 Erde … 1 Moos): die Farbe misst Moos gegen Moos (`studio reihe --stoff`, referenz-bogen EINPASSEN)
        const stoff = new Float32Array(n);
        for (let i = 0; i < n; i++) {
            let zl = 0,
                nn = 0;
            for (let c = 0; c < 3; c++) {
                zl += (C[3 * i + c] - C0[3 * i + c]) * erde[c];
                nn += (C00[3 * i + c] - C0h[3 * i + c]) * erde[c];
            }
            const w = nn > 0 ? 1 - zl / nn : 0;
            sum += w;
            if (w >= 0.9) voll++;
            stoff[i] = w > 0 ? (w < 1 ? w : 1) : 0;
            farbe.set([C[3 * i], C[3 * i + 1], C[3 * i + 2], 0], 4 * i);
        }
        const vier = (f) => {
            const a = new Float32Array(n * 4);
            for (let i = 0; i < n; i++) a.set(f, 4 * i);
            return new T.BufferAttribute(a, 4);
        };
        geo.setAttribute("color", new T.BufferAttribute(farbe, 4));
        geo.setAttribute("normal", vier([0, 1, 0, 0]));
        geo.setAttribute("aNormalZiel", vier([0, 1, 0, 1]));
        geo.setAttribute("aFarbeZiel", new T.BufferAttribute(Float32Array.from(farbe), 4));
        geo.setAttribute("aZunge", new T.BufferAttribute(new Float32Array(n), 1));
        geo.setAttribute("aStoff", new T.BufferAttribute(stoff, 1));
        geo.setAttribute("aMorphTarget", new T.BufferAttribute(Float32Array.from(p.array), 3));
        geo.computeBoundingSphere();
        const m = new T.Mesh(geo, wirt._getVoxelChunkMaterial());
        m.receiveShadow = true;
        return { m, anteil: sum / n, geschlossen: voll / n };
    };
    const beet = (wirt) => {
        const g = new window.THREE.Group();
        g.name = "boden-moos";
        const sg = [0, 1, 2].map((k) => {
            const s = streifen(wirt, k);
            g.add(s.m);
            return s;
        });
        const a = sg.map((s) => s.anteil);
        // der Anteil je Streifen in der Ordnung nass · feucht · trocken (wie `bodenAnteile`), der Nerv der Anteile auf ihm
        const K = globalThis.__gelaendeCore;
        const moos = [a[2], a[1], a[0]];
        const BA = K.BODEN_ANTEILE;
        const abw = moos.map((m, k) => Math.abs(m - BA.moos[k]) / Math.max(BA.moos[k], BA.nenner));
        const L = wirt._gelaende();
        let grund = -Infinity;
        for (let x = BEET.x0; x <= BEET.x0 + 3 * BEET.breite; x += 4)
            for (let z = BEET.z0; z <= BEET.z0 + BEET.laenge; z += 4) grund = Math.max(grund, K.hoehe(L, x, z, false));
        stand.moos = { grund: +grund.toFixed(1), y: BEET.y, moos: moos.map((m) => +(100 * m).toFixed(1)), soll: BA.moos.map((m) => +(100 * m).toFixed(1)), anteileAbwPct: +(100 * Math.max(...abw)).toFixed(1), geschlossen: [2, 1, 0].map((k) => +(100 * sg[k].geschlossen).toFixed(1)), bruch: K.bodenAnteileHaelt({ moos, schuttFlach: 0 }) }; // prettier-ignore
        return g;
    };
    const legen = () =>
        S.buehne.engine().then((wirt) => {
            for (let o; (o = S.szene.getObjectByName("boden-moos")); ) {
                S.szene.remove(o);
                o.traverse((t) => t.geometry && t.geometry.dispose());
            }
            // das Beet ist das Werk der Reihe (`studio gelaende reihe --stoff`): es nennt sich selbst als window.__g, wo es gelegt wird
            const g = beet(wirt);
            S.szene.add(g);
            window.__g = g;
            S.wecke();
            return stand.moos;
        });
    window.__bodenMoos = { stand: () => Object.assign({}, stand), legen };
    legen().catch((e) => {
        stand.fehler = String((e && e.message) || e);
    });
}
if (window.__boden) bodenMoosStart();
else document.addEventListener("DOMContentLoaded", bodenMoosStart, { once: true });
