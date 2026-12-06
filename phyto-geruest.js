// AnazhRealm — phyto-geruest.js: DAS GERÜST des Pflanzen-Kerns — eine Familie von phyto-core.js (dort der Namensraum
// `__phytoCore` und die Naht der Familien). Fels und Kristall (`buildBoulderGeometry`, `buildCrystalPointGeometry`), die
// Rinden-Röhre (`buildBarkTubeArrays`, `buildTubeGesetz`), das Rausch-Gesetz der Rinde (`vn2`, `fbm2`, `barkProfile`), die
// Birken-Rinde und das Rinden-Gitter, die Bild-Höhe der Stufe.
(function (root) {
    // DIE NAHT DER FAMILIEN (phyto-core.js schließt sie): die Namen der anderen Familien, gebunden beim Laden und
    // noch einmal, wenn phyto-core.js als letzte Familie steht.
    const N = root.__phytoNaht || (root.__phytoNaht = { binde: [] });
    let eckenVerschmelzen;
    const binde = () => {
        ({ eckenVerschmelzen } = N);
    };
    binde();
    N.binde.push(binde);

    // DAS NEUE KLEID Welle 2 — DER STEIN aus der Vorlage (`buildBoulder`, Zingg/Wadell). Ein
    // subdividiertes Ikosaeder, radial per fbm3 + ridged verschoben (Bruch-Struktur), Zingg-
    // Formraum (elong/sph), Sediment-Bänke (strat), Wadell-Facetten-Clipping (round) + Laplace-
    // Rundung. THREE + eine noise3-Funktion werden INJIZIERT (kein Perm-Tabellen-Port; Main gibt
    // seine SimplexNoise, das Portal seine simplex3 — die Form ist gesetz-gleich, nicht byte-
    // gleich, was für Fels genügt [kein Lockstep]). Nur die GESTALT: den Stoff legt das Fels-Gesetz
    // auf (gelaende-core `felsNetz`, K17; die Vertex-Farben hier sind gefallen). `seq` (0..1) treibt
    // die Facetten-Ebenen deterministisch — er ist Pflicht (G2.3, Welle SAMEN: bis hier zog ein Ruf ohne ihn still aus
    // Math.random). Rückgabe: eine THREE.BufferGeometry (Radius ~size).
    function buildBoulderGeometry(THREE, noise3, P, seq) {
        if (!THREE || !THREE.IcosahedronGeometry) return null;
        if (typeof seq !== "function")
            throw new Error("phyto-core buildBoulderGeometry: ohne Strom `seq` (der Stein zieht nur aus seinem Samen)");
        const rnd = seq;
        const rrange = (a, b) => a + (b - a) * rnd();
        const vadd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
        const vscl = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
        const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
        const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        const n3 = typeof noise3 === "function" ? noise3 : (x, y, z) => Math.sin(x * 1.7 + y * 2.3 + z * 3.1) * 0.5;
        const fbm3 = (p, oct, off) => {
            let f = 1,
                a = 0.5,
                sum = 0,
                nrm = 0;
            for (let i = 0; i < oct; i++) {
                sum += a * n3(p[0] * f + off, p[1] * f + off * 1.7, p[2] * f + off * 2.3);
                nrm += a;
                a *= 0.5;
                f *= 2.0;
            }
            return sum / nrm;
        };
        const ridged = (p, oct, off) => {
            let f = 1,
                a = 0.5,
                s = 0,
                nrm = 0;
            for (let i = 0; i < oct; i++) {
                const v = 1 - Math.abs(n3(p[0] * f + off, p[1] * f + off * 1.7, p[2] * f + off * 2.3));
                s += a * v * v;
                nrm += a;
                a *= 0.5;
                f *= 2.0;
            }
            return s / nrm;
        };
        const elong = P.elong != null ? P.elong : 0.3,
            sph = P.sph != null ? P.sph : 0.6,
            round = P.round != null ? P.round : 0.42,
            rough = P.rough != null ? P.rough : 0.55,
            strat = P.strat != null ? P.strat : 0.1,
            off = (P.seed || 0) * 13.7;
        const detail = Math.max(1, (P.detail || 4) - 1);
        let geo = THREE.IcosahedronGeometry ? new THREE.IcosahedronGeometry(1, detail) : null;
        geo = eckenVerschmelzen(geo); // die Ecken teilen sich (w5-pipeline: das Gesetz, kein Addon — bis hier nur, wo eines geladen war)
        const pos = geo.attributes.position,
            n = pos.count;
        const idxAttr = geo.index;
        const adj = Array.from({ length: n }, () => new Set());
        if (idxAttr) {
            const idx = idxAttr.array;
            for (let i = 0; i < idx.length; i += 3) {
                const a = idx[i],
                    b = idx[i + 1],
                    c = idx[i + 2];
                adj[a].add(b);
                adj[a].add(c);
                adj[b].add(a);
                adj[b].add(c);
                adj[c].add(a);
                adj[c].add(b);
            }
        }
        const sx = 1 + 0.75 * elong,
            sz = 1 - 0.35 * elong,
            sy = 1 - 0.62 * (1 - sph);
        const V = [],
            dn = [];
        const vn = (a) => {
            const l = Math.hypot(a[0], a[1], a[2]) || 1e-9;
            return [a[0] / l, a[1] / l, a[2] / l];
        };
        for (let i = 0; i < n; i++) {
            const x = pos.getX(i),
                y = pos.getY(i),
                z = pos.getZ(i);
            dn.push(vn([x, y, z]));
            V.push([x * sx, y * sy, z * sz]);
        }
        const ampF = 0.12 + rough * 0.34,
            ridgeW = 1 - round * 0.6;
        for (let i = 0; i < n; i++) {
            const p = V[i];
            const base = fbm3([p[0] * 1.05, p[1] * 1.05, p[2] * 1.05], 4, off);
            const base2 = fbm3([p[0] * 2.2, p[1] * 2.2, p[2] * 2.2], 3, off + 2.2);
            const rg = ridged([p[0] * 1.8, p[1] * 1.8, p[2] * 1.8], 4, off + 5.1);
            const grain = fbm3([p[0] * 7.0, p[1] * 7.0, p[2] * 7.0], 3, off + 11.3);
            const sDamp = strat > 0.5 ? 0.55 : 1.0;
            let disp =
                ampF * sDamp * (0.62 * base + 0.16 * base2 + 0.6 * (rg - 0.5) * ridgeW) + grain * ampF * 0.42 * sDamp;
            if (strat > 0.02) {
                const step = Math.sin(V[i][1] * 7.6 + off);
                disp += (step > 0.22 ? 0.16 : step < -0.22 ? -0.12 : step * 0.22) * strat;
            }
            V[i] = vadd(V[i], vscl(dn[i], disp));
        }
        const K = round < 0.55 ? Math.round(((0.55 - round) / 0.55) * 6) : 0;
        for (let pl = 0; pl < K; pl++) {
            let pn;
            if (strat > 0.5) pn = vn([rrange(-0.3, 0.3), (rnd() < 0.5 ? 1 : -1) * rrange(0.7, 1), rrange(-0.3, 0.3)]);
            else pn = vn([rrange(-1, 1), rrange(-1, 0.6), rrange(-1, 1)]);
            const d0 = rrange(0.58, 0.86);
            for (let i = 0; i < n; i++) {
                const dd = vdot(V[i], pn) - d0;
                if (dd > 0) V[i] = vsub(V[i], vscl(pn, dd * 0.95));
            }
        }
        if (round > 0.78) {
            const NV = V.map((v, i) => {
                let a = vscl(v, 3),
                    c = 3;
                adj[i].forEach((j) => {
                    a = vadd(a, V[j]);
                    c++;
                });
                return vscl(a, 1 / c);
            });
            for (let i = 0; i < n; i++) V[i] = NV[i];
        }
        for (let i = 0; i < n; i++) pos.setXYZ(i, V[i][0], V[i][1], V[i][2]);
        pos.needsUpdate = true;
        geo.computeVertexNormals();
        const size = P.size != null ? P.size : 0.5;
        geo.scale(size, size, size);
        return geo;
    }

    // DAS NEUE KLEID Welle „RINDE" — DIE STAMM-RINDE aus der Vorlage (`buildTube`
    // barkBase→barkTip). Ein Ring-Tube entlang jeder Skelett-Polylinie (branch.points
    // [{x,y,z,r}]): Frenet-freie Up-Referenz-Basis, radiale Ringe, Fuß-Flare mit Lobes
    // (Strebepfeiler), axiale Borke-Maserung (grain) + der barkA→barkB-Höhen-Gradient
    // (Fuß-dunkel → Wipfel-hell, wie die Vorlage `col=barkBase.lerp(barkTip, sun*..)`).
    // REIN + THREE-FREI: gibt pro Branch plain-Arrays zurück (der Consumer wickelt sie in
    // BufferGeometry + merged). ATTRIBUT-VERTRAG des Consumers EXAKT: position/normal/color
    // + index (kein uv — das Rinden-Material liest keins; der Wind liest die Gestalt selbst). Der Part bleibt
    // holz/cylinder → Tags unberührt (nur Vertex-Positionen/Farben ändern sich).
    // `branches`: [{ points:[{x,y,z,r}], isTrunk }]. `opts`: { radialSegs=6, totalH,
    //   barkColorA:[r,g,b] 0..1 (Fuß), barkColorB:[r,g,b] (Wipfel), flareAmp=0.45,
    //   flareLobes=5 }. Rückgabe: [{ positions,normals,colors,indices }, ...].
    function buildBarkTubeArrays(branches, opts) {
        opts = opts || {};
        const radialSegs = opts.radialSegs || 6;
        const totalH = Math.max(1, opts.totalH || 10);
        const bA = opts.barkColorA || [0.23, 0.17, 0.12];
        const bB = opts.barkColorB || [0.42, 0.35, 0.27];
        const bAr = bA[0],
            bAg = bA[1],
            bAb = bA[2];
        const bBr = bB[0],
            bBg = bB[1],
            bBb = bB[2];
        const dFlareAmp = opts.flareAmp != null ? opts.flareAmp : 0.45;
        const dFlareLobes = opts.flareLobes != null ? opts.flareLobes : 5;
        const out = [];
        const list = branches || [];
        for (let bi = 0; bi < list.length; bi++) {
            const br = list[bi];
            const pts = br && br.points;
            if (!Array.isArray(pts) || pts.length < 2) continue;
            const isTrunk = !!br.isTrunk;
            const nP = pts.length;
            const nV = nP * radialSegs;
            const positions = new Float32Array(nV * 3);
            const normals = new Float32Array(nV * 3);
            const colors = new Float32Array(nV * 3);
            const indices = new Uint32Array((nP - 1) * radialSegs * 6);
            for (let i = 0; i < nP; i++) {
                const p = pts[i];
                let tx, ty, tz;
                if (i === 0) {
                    tx = pts[1].x - p.x;
                    ty = pts[1].y - p.y;
                    tz = pts[1].z - p.z;
                } else if (i === nP - 1) {
                    tx = p.x - pts[i - 1].x;
                    ty = p.y - pts[i - 1].y;
                    tz = p.z - pts[i - 1].z;
                } else {
                    tx = pts[i + 1].x - pts[i - 1].x;
                    ty = pts[i + 1].y - pts[i - 1].y;
                    tz = pts[i + 1].z - pts[i - 1].z;
                }
                const tlen = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1;
                tx /= tlen;
                ty /= tlen;
                tz /= tlen;
                let upX = 0,
                    upY = 1,
                    upZ = 0;
                if (Math.abs(ty) > 0.99) {
                    upX = 1;
                    upY = 0;
                    upZ = 0;
                }
                let bx = ty * upZ - tz * upY;
                let by = tz * upX - tx * upZ;
                let bz = tx * upY - ty * upX;
                const blen = Math.sqrt(bx * bx + by * by + bz * bz) || 1;
                bx /= blen;
                by /= blen;
                bz /= blen;
                const nx = by * tz - bz * ty;
                const ny = bz * tx - bx * tz;
                const nz = bx * ty - by * tx;
                let radius = p.r;
                if (isTrunk && i < Math.max(2, Math.floor(nP * 0.18))) {
                    const flareT = 1 - i / Math.max(1, Math.floor(nP * 0.18));
                    const ease = flareT * flareT * (3 - 2 * flareT);
                    radius = p.r * (1 + dFlareAmp * ease * 0.4);
                }
                const lobes = dFlareLobes;
                const flareActive = isTrunk && i < Math.max(2, Math.floor(nP * 0.18));
                const flareT = flareActive ? 1 - i / Math.max(1, Math.floor(nP * 0.18)) : 0;
                const flareEase = flareT * flareT * (3 - 2 * flareT);
                const flareAmp = dFlareAmp * flareEase;
                for (let j = 0; j < radialSegs; j++) {
                    const a = (j / radialSegs) * Math.PI * 2;
                    const ca = Math.cos(a);
                    const sa = Math.sin(a);
                    const lobedMul = 1 + flareAmp * Math.sin((j * lobes * 2 * Math.PI) / radialSegs);
                    const rEff = radius * (flareActive ? lobedMul : 1.0);
                    const vx = p.x + (nx * ca + bx * sa) * rEff;
                    const vy = p.y + (ny * ca + by * sa) * rEff;
                    const vz = p.z + (nz * ca + bz * sa) * rEff;
                    const vnx = nx * ca + bx * sa;
                    const vny = ny * ca + by * sa;
                    const vnz = nz * ca + bz * sa;
                    const vIdx = (i * radialSegs + j) * 3;
                    positions[vIdx] = vx;
                    positions[vIdx + 1] = vy;
                    positions[vIdx + 2] = vz;
                    normals[vIdx] = vnx;
                    normals[vIdx + 1] = vny;
                    normals[vIdx + 2] = vnz;
                    const grainFreq = isTrunk ? 2.1 : 3.6;
                    const grain =
                        1 -
                        0.15 * (Math.sin(i * grainFreq) * 0.5 + 0.5) -
                        0.08 * (Math.sin(j * 1.9 + i * 0.5) * 0.5 + 0.5);
                    const hMix = Math.max(0, Math.min(1, p.y / totalH));
                    colors[vIdx] = (bAr + (bBr - bAr) * hMix) * grain;
                    colors[vIdx + 1] = (bAg + (bBg - bAg) * hMix) * grain;
                    colors[vIdx + 2] = (bAb + (bBb - bAb) * hMix) * grain;
                }
            }
            let triIdx = 0;
            for (let i = 0; i < nP - 1; i++) {
                for (let j = 0; j < radialSegs; j++) {
                    const j1 = (j + 1) % radialSegs;
                    const a = i * radialSegs + j;
                    const b = i * radialSegs + j1;
                    const c = (i + 1) * radialSegs + j;
                    const d = (i + 1) * radialSegs + j1;
                    indices[triIdx++] = a;
                    indices[triIdx++] = c;
                    indices[triIdx++] = b;
                    indices[triIdx++] = b;
                    indices[triIdx++] = c;
                    indices[triIdx++] = d;
                }
            }
            out.push({ positions, normals, colors, indices });
        }
        return out;
    }

    // DAS NEUE KLEID Welle (KRISTALL) — DER KRISTALL aus der Vorlage (`pushCrystal`/`emitCrystals`,
    // phytogenesis v38, Schöpfer-justiert). Ein M-seitiges PRISMA (M=6 → Quarz hexagonal) mit
    // SCHULTER (Radius-Verjüngung shoulderScale=0.9 bei shF=1−termFrac der Länge) + pyramidaler
    // TERMINATION (Apex-Spitze) — die charakteristische Quarz-Silhouette, NIE eine Kugel. Die
    // Facetten sind SCHARF (jede Wand eigene 4 Verts → per-Face-Normalen, wie die Vorlage). THREE
    // wird INJIZIERT (kein Import). Geometrie zentriert um den Ursprung (yBot=−L/2..yTop=+L/2), damit
    // der Consumer sie 1:1 als crystalPoint-Part-Geometrie nutzt (position/normal indexed; der
    // Consumer liest KEINE Vertex-Farbe → withColor ist optional für den Standalone-/Portal-Pfad).
    // Rückgabe: eine THREE.BufferGeometry. opts: {facets, rX, rZ, length, termFrac, shoulderScale,
    // angleOffset, withColor, colBase, colTip}.
    function buildCrystalPointGeometry(THREE, opts) {
        if (!THREE || !THREE.BufferGeometry) return null;
        const o = opts || {};
        const M = Math.max(3, Math.min(12, o.facets | 0 || 6));
        const rX = Math.max(0.01, o.rX != null ? o.rX : 0.5);
        const rZ = Math.max(0.01, o.rZ != null ? o.rZ : 0.5);
        const L = Math.max(0.05, o.length != null ? o.length : 1);
        const termFrac = Number.isFinite(o.termFrac) ? Math.max(0.05, Math.min(0.9, o.termFrac)) : 0.32;
        // Vorlage pushCrystal: Schulter bei shF=0.70 (= 1−termFrac der Länge), Radius ×0.9, Apex.
        const shF = 1 - termFrac;
        const shoulderScale = Number.isFinite(o.shoulderScale) ? o.shoulderScale : 0.9;
        const angOff = Number.isFinite(o.angleOffset) ? o.angleOffset : 0.26;
        // opts.bottomCap: default TRUE (AnazhRealm schließt die Silhouette unten). Die Vorlage
        // pushCrystal hat KEINEN Boden-Deckel (der Kristall sitzt in einem Basis-Klumpen) → sie
        // reicht bottomCap:false → byte-treu zu ihrem Prisma; AnazhRealm bleibt unverändert.
        const bottomCap = o.bottomCap !== false;
        const yBot = -L / 2,
            yTop = L / 2,
            yShoulder = yBot + shF * L;
        const ringB = [],
            ringS = [];
        for (let k = 0; k < M; k++) {
            const a = (k / M) * Math.PI * 2 + angOff;
            ringB.push([Math.cos(a) * rX, yBot, Math.sin(a) * rZ]);
            ringS.push([Math.cos(a) * rX * shoulderScale, yShoulder, Math.sin(a) * rZ * shoulderScale]);
        }
        const withColor = !!(o.withColor && THREE.Color && o.colBase != null && o.colTip != null);
        let cB = null,
            cT = null;
        if (withColor) {
            cB = new THREE.Color(o.colBase);
            cT = new THREE.Color(o.colTip);
        }
        const pos = [],
            idx = [],
            cols = [];
        let vb = 0;
        // Prisma-Wände — je Facette eigene 4 Verts (scharfe Facetten, wie die Vorlage).
        for (let k = 0; k < M; k++) {
            const k2 = (k + 1) % M;
            const b0 = ringB[k],
                b1 = ringB[k2],
                s1 = ringS[k2],
                s0 = ringS[k];
            pos.push(b0[0], b0[1], b0[2], b1[0], b1[1], b1[2], s1[0], s1[1], s1[2], s0[0], s0[1], s0[2]);
            idx.push(vb, vb + 1, vb + 2, vb, vb + 2, vb + 3);
            if (withColor) for (let q = 0; q < 4; q++) cols.push(cB.r, cB.g, cB.b);
            vb += 4;
        }
        // Termination — Apex + eigene Schulter-Ring-Kopie (die Spitze), Farbe cT.
        const apex = vb;
        pos.push(0, yTop, 0);
        if (withColor) cols.push(cT.r, cT.g, cT.b);
        vb++;
        const ss = vb;
        for (let k = 0; k < M; k++) {
            const s = ringS[k];
            pos.push(s[0], s[1], s[2]);
            if (withColor) cols.push(cT.r, cT.g, cT.b);
            vb++;
        }
        for (let k = 0; k < M; k++) idx.push(apex, ss + k, ss + ((k + 1) % M));
        // Boden-Kappe — eigenes Zentrum + Boden-Ring-Kopie (schließt die Silhouette, unten weisend).
        if (bottomCap) {
            const botC = vb;
            pos.push(0, yBot, 0);
            if (withColor) cols.push(cB.r, cB.g, cB.b);
            vb++;
            const bs = vb;
            for (let k = 0; k < M; k++) {
                const b = ringB[k];
                pos.push(b[0], b[1], b[2]);
                if (withColor) cols.push(cB.r, cB.g, cB.b);
                vb++;
            }
            for (let k = 0; k < M; k++) idx.push(botC, bs + ((k + 1) % M), bs + k);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        if (withColor) g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
        return g;
    }

    // ════════════════════════════════════════════════════════════════════
    // U2b — DAS RINDEN-GESETZ (V18.467, rein additiv): die EINE Rinden-
    // Wahrheit wohnt im Pflanzen-Gesetzbuch. VERBATIM aus foundry-core
    // gewandert (Byte-Beweis: diag:foundry-parity 720/720 + gate:asset-
    // contract Goldens byte-exakt); foundry-core DELEGIERT hierher (kein
    // Zwilling, gate:altlasten hält die Rückkehr-Wand). Inhalt: das
    // Rinden-RAUSCHEN (vn2/fbm2 — deterministisch, Math.imul-Hash), das
    // barkProfile-ARTEN-Gesetz (oak/sequoia/conifer/willow/birch/smooth —
    // Furchen · Platten · Lentizellen · papery) und die Tube-FORM
    // (buildTubeGesetz: Furchen-Profil × Sonnen-Lerp × Birken-Lentizellen;
    // Geometrie-Vokabular wird vom Wirt INJIZIERT [vok], __lod reist als
    // Parameter statt Modul-Zustand).
    // ════════════════════════════════════════════════════════════════════
    function vn2(x, y) {
        const xi = Math.floor(x),
            yi = Math.floor(y),
            xf = x - xi,
            yf = y - yi;
        const h = (a, b) => {
            let n = (Math.imul(a, 1597) + Math.imul(b, 51749)) | 0;
            n = (n << 13) ^ n;
            const nn = Math.imul(n, n);
            const t = (Math.imul(nn, 15731) + 789221) | 0;
            const m = (Math.imul(n, t) + 1376312589) | 0;
            return 1 - (m & 0x7fffffff) / 1073741824;
        };
        const u = xf * xf * (3 - 2 * xf),
            v = yf * yf * (3 - 2 * yf);
        // Vier Gitter-Hashes statt sechs — dieselben IEEE-Operationen, byte-gleich (wie der Wuchs-Zwilling oben).
        const h00 = h(xi, yi),
            h01 = h(xi, yi + 1);
        const x1 = h00 + (h(xi + 1, yi) - h00) * u,
            x2 = h01 + (h(xi + 1, yi + 1) - h01) * u;
        return (x1 + (x2 - x1) * v) * 0.5 + 0.5;
    }

    function fbm2(x, y) {
        return vn2(x, y) * 0.6 + vn2(x * 2.3 + 11, y * 2.3) * 0.27 + vn2(x * 5.1, y * 5.1 + 7) * 0.13;
    }

    function barkProfile(P) {
        const t = P.barkType || (P.conifer ? "conifer" : "oak");
        const T = {
            oak: { ridges: 9, depth: 0.4, vSharp: 1.7, plate: 0.55, hFreq: 2.4, lichen: 0.5, papery: 0 },
            sequoia: { ridges: 14, depth: 0.52, vSharp: 1.5, plate: 0.2, hFreq: 1.1, lichen: 0.18, papery: 0 },
            conifer: { ridges: 8, depth: 0.34, vSharp: 1.3, plate: 0.8, hFreq: 3.0, lichen: 0.55, papery: 0 },
            willow: { ridges: 10, depth: 0.42, vSharp: 1.6, plate: 0.45, hFreq: 2.0, lichen: 0.5, papery: 0 },
            birch: { ridges: 5, depth: 0.07, vSharp: 1.0, plate: 0.1, hFreq: 5.5, lichen: 0.12, papery: 1 },
            smooth: { ridges: 5, depth: 0.1, vSharp: 1.1, plate: 0.2, hFreq: 3.0, lichen: 0.3, papery: 0 },
        };
        return T[t] || T.oak;
    }

    // DIE BIRKEN-RINDE (05.10., Pflanzen-Nahbild) — die Zahlen der papierenen Rinde. Befund (Blick-Tour V18.530, Bilder
    // 02/06; Node-Bau der Brücke): der Birkenstamm stand gipsweiß — die Palette lag roh bei 0,90 (Betulin-Weiß der Natur
    // ~0,5), und die Lentizellen-Striche (along·10, Wellenlänge 0,1 Vorlagen-m) lagen unter dem Ring-Gitter (Stamm-Ring
    // alle 0,136): die Welt liest nur Vertex-Farben (Lehre 19), das Gitter trug keinen Strich. Jetzt TRÄGT das Gitter, was
    // die Art ausmacht:
    //   zeile        mittlerer Abstand der Lentizellen-Zeilen entlang des Strangs (Vorlagen-m; Welt ×3,1–3,4 ≈ 30 cm),
    //                gewürfelt ×[0,55 … 1,45], am Fuß dichter (bis ×0,6 über der Borke);
    //   hoehe        Zeilen-Höhe [min, max] (Vorlagen-m ≈ 1,3–4,7 cm Welt) — je Zeile in der L0 vier Ringe: weiß · dunkel ·
    //                dunkel · weiß, die Kante `naht` breit (der Strich endet hart wie am echten Stamm, nie als Verlauf);
    //                die L1 (ab 12 m) trägt nur das dunkle Paar (weiche Kante, halbe Ring-Kosten);
    //   strich       Schwelle des Strich-Rauschens je Spalte (11 Zellen je Umlauf), je Zeile ±0,1 gewürfelt: darüber ist
    //                die Zeile dunkel — Striche und mal ein langer Riss, keine Ringe;
    //   dunkel       Lentizelle, Riss und Astnarben-Keil (linear);
    //   borke        Höhe der schwarzen Fuß-Borke als Anteil der Baumhöhe, die Oberkante gezackt ±`borkeZacke`;
    //                darin vertikale Risse (`borkeRisse` je Umlauf) zwischen grauen Platten, `fussRaster` = Ring-Abstand der
    //                Fuß-Zone (die Kante liegt auf dem Gitter, nicht zwischen zwei 0,4 m entfernten Ringen);
    //   zweigR       [dunkel, weiß] in trunkR: Birkenzweige sind rotbraun (`zweig`), Betulin tragen nur Stamm und
    //                Äste — darunter läuft die Rinde ins Dunkle; Zeilen trägt ein Strang ab `zeilenAb`·trunkR (Stamm und
    //                Starkäste: Zeilen auch auf den Ästen von 0,2·trunkR kosteten die Birken-L1 11,0–11,6k > tree[1] 10k).
    // Die Totäste (barkThick) tragen kein Gitter und die dunkle Zweig-Rinde; die Fuß-Borke lesen sie nach der Höhe wie
    // jeder Strang. Nur L0/L1 verdichten (die L2 ist die Karte).
    // Der Bestand (T2, 16.10.) legt den Stamm frei (Kronen-Anteil 0,6): der reine Stamm trug 1,9 % Lentizellen (vorher deckte
    // die tief ansetzende Krone das Stamm-Band), die Krone über 0,7 H Rinden-Albedo 0,35 (der weiße Leittrieb). Jetzt `strich`
    // 0,56 → 0,45 (Stamm 5,6–5,9 %, Solitär 17,8 %) und `zweigR` [0,05; 0,14] → [0,1; 0,3] trunkR (Bestand: Zweige unter
    // ~1,4 cm dunkel, Äste über ~4 cm weiß — Betulin trägt der Stamm und der Starkast): Krone 0,14–0,15, Solitär 0,085.
    // Der Hub der Krone streckt den Leittrieb im Kronenraum: seine Zeilen auf 0,40–0,45 trunkR hoben die L0 auf 11,1–12,2k
    // Dreiecke (tree[0] 12 000); `zeilenAb` 0,4 → 0,45: L0 10,2–11,5k (Gestalten 1–5, 7, 12345), der Stamm-Band bleibt ganz.
    const BIRKEN_RINDE = {
        zeile: 0.09,
        hoehe: [0.003, 0.018],
        naht: 0.0015,
        strich: 0.45,
        dunkel: [0.052, 0.047, 0.045],
        borke: 0.085,
        borkeZacke: 0.35,
        borkeRisse: 11,
        borkeFarbe: [0.072, 0.066, 0.06],
        fussRaster: 0.03,
        zweigR: [0.1, 0.3],
        zweig: [0.1, 0.07, 0.058],
        zeilenAb: 0.45,
    };

    // DAS BILD DES STRANGS (wuchs4): `pxJe` — die Bildpunkte je Vorlagen-Einheit am Detail d des Baus (foundry-core
    // `__baumDetail`: d ÷ Baumhöhe; Infinity = der Kanon, jedes Merkmal im Bild). Bis wuchs4 las das Rinden-Gesetz hier die
    // STUFE (`STUFEN_BILD_PX` = [∞, 704]): jeder Strang über 1,7 px Radius trug in jedem d die Teilung des Kanons (Eiche bei
    // 782 px: Stamm 27 Seiten auf 12 px Radius, der Umriss braucht 11). Ein Merkmal unter dem Pixel trägt das Bild nicht.
    // Gemessen (S3): ohne die Naht-Ringe (1,5 mm Vorlage, an 1 408 px je Baumhöhe 0,6 px) verschmierte die Lentizelle — der
    // Kanon trägt sie, auf 3 m ist die Naht 2–3 px.
    // Der Umkreis-Faktor des Wurf-Kants (S3): ein gleichseitiges Dreieck mit Umkreis R hat die mittlere Breite 3√3·R/π —
    // gleich der des Kreises 2r bei R = 2π/(3√3)·r.
    const WURF_KANT = (2 * Math.PI) / (3 * Math.sqrt(3));

    // Das Ring-Gitter einer Birken-Röhre: die Fuß-Zone im Raster `fussRaster`, darüber je Lentizellen-Zeile vier Ringe
    // (linear auf dem gewachsenen Strang eingesetzt — die Gestalt bleibt, das Gitter verdichtet sich). Ringe tragen
    // `zeile` (Index der Zeile, nur die dunklen) — die Farbe liest es.
    function birkenGitter(rings, P, trunkR, seed, vlen, vsub, pxJe) {
        const B = BIRKEN_RINDE;
        const n = rings.length;
        const sA = [0];
        for (let i = 1; i < n; i++) sA[i] = sA[i - 1] + vlen(vsub(rings[i].c, rings[i - 1].c));
        const L = sA[n - 1];
        if (!(L > 1e-6)) return rings;
        const auf = (s) => {
            let i = 1;
            while (i < n - 1 && sA[i] < s) i++;
            const a = rings[i - 1],
                b = rings[i],
                t = Math.max(0, Math.min(1, (s - sA[i - 1]) / Math.max(1e-12, sA[i] - sA[i - 1])));
            return {
                c: [a.c[0] + (b.c[0] - a.c[0]) * t, a.c[1] + (b.c[1] - a.c[1]) * t, a.c[2] + (b.c[2] - a.c[2]) * t],
                r: a.r + (b.r - a.r) * t,
                sway: a.sway + (b.sway - a.sway) * t,
                depth: a.depth,
                fuss: a.fuss && b.fuss,
            };
        };
        const neu = [];
        const borkeH = B.borke * P.height;
        // Fuß-Zone: das Raster bis über die höchste Zacke der Borke (Höhe des Ring-Zentrums).
        const fussTop = borkeH * (1 + B.borkeZacke) + B.fussRaster;
        for (let i = 0; i < n - 1; i++) {
            const y0 = rings[i].c[1],
                y1 = rings[i + 1].c[1];
            if (Math.min(y0, y1) > fussTop || Math.max(y0, y1) < 0) continue; // nur über dem Boden
            const k = Math.ceil((sA[i + 1] - sA[i]) / B.fussRaster);
            for (let j = 1; j < k; j++) neu.push({ s: sA[i] + ((sA[i + 1] - sA[i]) * j) / k, zeile: -1 });
        }
        // Die Lentizellen-Zeilen: nur wo der Strang Betulin trägt (r ≥ zeilenAb·trunkR, nie im Stammfuß-Puffer unter
        // dem Boden) und über der Borke.
        let s = 0,
            z = 0;
        const rMin = B.zeilenAb * trunkR;
        while (z < 400) {
            const p = auf(s);
            const ueber = p.c[1] - borkeH;
            const dicht = 0.6 + 0.4 * Math.max(0, Math.min(1, ueber / (2 * borkeH)));
            s += B.zeile * dicht * (0.55 + 0.9 * fbm2(z * 1.7 + seed * 0.13, 5.3));
            if (s >= L) break;
            const q = auf(s);
            const h = B.hoehe[0] + (B.hoehe[1] - B.hoehe[0]) * fbm2(z * 2.9 + seed, 1.7);
            // DAS PIXEL-GESETZ DER ZEILE (S3, 09.10.): eine Zeile ist ein Band, wo sie an der Nahkante der Stufe mindestens
            // zwei Bild-Pixel hoch ist (Nyquist, wie das Gitter-Gesetz der Ringe) — darunter flimmert sie als Linie und
            // trägt keine eigenen Ringe. Befund: die Birken-L1 trug je Stamm 87 Ringe (die L0 88) — 3,4–3,8k Dreiecke Rinde;
            // die L0 (Armlänge) trägt jede Zeile.
            if (!q.fuss && q.r >= rMin && q.c[1] > borkeH * 0.7 && h * pxJe >= 2) {
                const a0 = s - h * 0.5,
                    a1 = s + h * 0.5;
                neu.push({ s: a0, zeile: z }, { s: a1, zeile: z });
                // Die harte Kante (zwei Naht-Ringe) trägt eine Stufe nur, wo das Pixel sie trägt (S3, 09.10.): die Naht
                // ist mindestens ein Bild-Pixel am Detail des Baus (`pxJe`) — der Kanon trägt sie (Armlänge), ein Baum
                // jenseits zeichnet die Zeile weich.
                if (B.naht * pxJe >= 1) neu.push({ s: a0 - B.naht, zeile: -1 }, { s: a1 + B.naht, zeile: -1 });
            }
            z++;
        }
        if (!neu.length) return rings;
        neu.sort((x, y) => x.s - y.s);
        const aus = [];
        let j = 0;
        for (let i = 0; i < n; i++) {
            while (j < neu.length && neu[j].s < sA[i]) {
                if (neu[j].s > 1e-6 && (!aus.length || neu[j].s - aus[aus.length - 1]._s > 1e-6)) {
                    const r = auf(neu[j].s);
                    r._s = neu[j].s;
                    if (neu[j].zeile >= 0) r.zeile = neu[j].zeile;
                    aus.push(r);
                }
                j++;
            }
            const o = Object.assign({}, rings[i]);
            o._s = sA[i];
            aus.push(o);
        }
        return aus;
    }

    // DAS GITTER-GESETZ DER RINDE (05.10.): das Gesetz malt entlang des Strangs nur, was das Ring-Gitter trägt. Die
    // Plattenrisse (Periode 1/hFreq) liegen auf Ringen im Abstand Δ — unter zwei Ringen je Periode (Nyquist) faltet der
    // Riss in Ringel-Bänder (Fichte/Tanne: 1,95 Ringe je Periode, Node-Bau 05.10.); von 3 Ringen abwärts blendet der
    // Term in sein Mittel (∫ tri^1,3 = 1/2,3), unter 2 ist er aus. Was die Art AUSMACHT, trägt das Gitter dagegen selbst
    // (die Birken-Zeilen verdichten es, `birkenGitter`).
    const RINDEN_GITTER = { aus: 2, voll: 3, mittel: 1 / 2.3 };

    function buildTubeGesetz(vok, geos, rings, P, barkBase, barkTip, trunkR, noFlute, barkThick, lodIn, pxJe) {
        // Vokabular-Injektion (U2b): die Geometrie-Helfer UND THREE bleiben Leser-Sache —
        // der Wirt (foundry-core) reicht SEINE Funktionen, das GESETZ formt (phyto-core
        // selbst bleibt THREE-frei, wie buildBoulderGeometry).
        const { perp, vcross, vlen, vnorm, vsub, clamp, lerp, THREE } = vok;
        const __lod = lodIn;
        // die Bildpunkte je Vorlagen-Einheit (wuchs4): der Baum reicht sie in jeder Röhre (foundry-core `buildTube`); ohne sie
        // der Kanon (der Strauch und der Wurf-Kant lesen ihre Stufe)
        const _pxJe = pxJe > 0 ? pxJe : Infinity;
        if (rings.length < 2) return;
        const prof = barkProfile(P);
        // Der Basis-Radius ist der Strang-Fuß ÜBER dem Stammfuß-Puffer (V18.501): die Buttress-Ringe
        // (fuss) laufen auf 0,1·R0 zu — aus ihnen las das Gesetz „Zweig" (Zehneck, keine Furchen, keine
        // Narben am dicksten Stamm).
        const baseR = (rings.find((x) => !x.fuss) || rings[0]).r,
            thick = clamp((baseR - trunkR * 0.12) / (trunkR * 0.88), 0, 1); // 0 Zweig .. 1 Stamm
        // Die Birke verdichtet ihr Gitter (L0/L1, Stamm + Äste ab zweigR[0]): Fuß-Raster und Lentizellen-Zeilen. Die
        // Wurzeln tragen die Borke ganz — ihr Gitter bleibt.
        if (prof.papery && !(__lod >= 2) && barkThick === undefined && baseR >= trunkR * BIRKEN_RINDE.zweigR[0])
            rings = birkenGitter(rings, P, trunkR, rings[0].c[0] * 7.3 + rings[0].c[2] * 3.1, vlen, vsub, _pxJe);
        const M = rings.length;
        const bthick = barkThick !== undefined ? barkThick : thick; // Wurzel/Totast erben die STAMM-Oberflaeche (gleiche Furchentiefe), nicht die duenn-glatte
        const ridges =
            barkThick !== undefined
                ? Math.max(3, Math.round(prof.ridges * clamp(baseR / trunkR, 0.28, 1)))
                : Math.round(lerp(4, prof.ridges, bthick)); // Wurzel: Furchen in WELT-Groesse des Stamms (nicht enger), nur Tiefe wie Stamm
        let R = Math.max(6, Math.round(ridges * (bthick > 0.6 ? 3.0 : 2.4)));
        // DER WURF-KANT (S3, 09.10., `lodIn` 3): das Gerüst des Schatten-Teils (foundry-core tree[1].wurf) ist ein
        // Dreikant — der Schatten-Pass sieht nur den Umriss, nie Furche, Farbe oder Licht.
        R =
            __lod === 3
                ? 3
                : typeof __lod !== "undefined" && __lod === 2
                  ? Math.max(4, Math.round(R * 0.4))
                  : Math.max(5, R - (typeof __lod !== "undefined" ? __lod * 4 : 0)); // Stamm (thick) SCHARF, Aeste sparsam
        // DAS PIXEL-GESETZ DER RÖHRE (S3, 09.10.; wuchs4: am Bild des Strangs, nie an der Stufe): ist die Furche im Bild schmaler
        // als zwei Bildpunkte (2π·r ÷ Furchen < 2 px, Nyquist — sie flimmert), trägt der Strang nur so viele Seiten, wie sein
        // Umriss am Detail des Baus braucht (Sehnen-Abstand ≤ ½ px bei `pxJe`); nie mehr, als das Rinden-Gesetz gibt. Band: Luebke et al. 2003
        // (½ px Sehne), Epic UE LOD-Gruppen (je Stufe halbe Bildgröße, halbe Dreiecke: 5 000 → 2 500 → 1 250).
        // Befund: die Mammut-L1 trug ihren Stamm mit 38 Seiten (1 520 Dreiecke) — der Umriss braucht an der L1-Kante 25,
        // die 14 Furchen 28.
        if (P.kind === "tree" && (__lod === 0 || __lod === 1)) {
            let rMax = 0;
            for (const x of rings) if (!x.fuss && x.r > rMax) rMax = x.r;
            const rPx = rMax * _pxJe;
            const nUmriss = rPx > 0.5 ? Math.ceil(Math.PI / Math.acos(1 - 0.5 / rPx)) : 3;
            // trägt das Bild die Furche (≥ 2 px), behält der Strang die Teilung des Rinden-Gesetzes ganz (zwei je Furche
            // verschoben den Umriss der Borke um 2 px am Wechsel L0→L1); sonst nur die Seiten seines Umrisses
            if ((2 * Math.PI * rPx) / Math.max(1, ridges) < 2) R = Math.min(R, Math.max(5, nUmriss));
            // DIE STUFE HÄLT IHRE ZEILE (w28-stamm-krone, `P._roehreDetail`): steht der Baum über dem Budget seiner Stufe,
            // senkt foundry-core buildInstance das Detail, und jede Röhre gibt Seiten ab — die Seiten-Zahl folgt dem Budget.
            if (P._roehreDetail > 0 && P._roehreDetail < 1) R = Math.max(5, Math.floor(R * P._roehreDetail));
        }
        // DIE BORKE IM LEBENSLAUF (`P.borke`, baumLebenslauf): die Furchen-Tiefe der Art wächst aus der glatten Rinde der Jugend
        // (die Tiefe der Art `smooth`, nie tiefer als die Art selbst) — 0 glatt, 1 die Borke der Art, darüber tiefer; ohne Alter 1.
        const glatt = Math.min(prof.depth, barkProfile({ barkType: "smooth" }).depth),
            artTiefe = P.borke == null ? prof.depth : glatt + (prof.depth - glatt) * P.borke;
        const depth = artTiefe * lerp(0.28, 1, bthick),
            lichenA = prof.lichen * 0.6; // __lichen existierte in keinem Regime — der alte Guard fiel IMMER auf 0.6
        const lichenCol = new THREE.Color(0x8a946a),
            mossCol = new THREE.Color(0x556a3a);
        const seed = rings[0].c[0] * 7.3 + rings[0].c[2] * 3.1;
        // Bogenlaenge entlang des Strangs
        const sA = [0];
        for (let i = 1; i < M; i++) sA[i] = sA[i - 1] + vlen(vsub(rings[i].c, rings[i - 1].c));
        const totL = sA[M - 1] || 1;
        // DAS GITTER-GESETZ: je Ring der örtliche Ring-Abstand Δ und die Gewichte der Terme entlang des Strangs (Ringe je
        // Periode): Plattenrisse (hFreq) und die zwei Mikro-Oktaven (Frequenz 5 und 13 je Vorlagen-m).
        const wPlatte = [],
            wMikro5 = [],
            wMikro13 = [];
        const gw = (f, dS) =>
            clamp((1 / (f * Math.max(1e-6, dS)) - RINDEN_GITTER.aus) / (RINDEN_GITTER.voll - RINDEN_GITTER.aus), 0, 1);
        for (let i = 0; i < M; i++) {
            const dS = (sA[Math.min(M - 1, i + 1)] - sA[Math.max(0, i - 1)]) / (i === 0 || i === M - 1 ? 1 : 2);
            wPlatte.push(gw(prof.hFreq, dS));
            wMikro5.push(gw(5, dS));
            wMikro13.push(gw(13, dS));
        }
        const dirs = [];
        for (let i = 0; i < M - 1; i++) {
            const d = vsub(rings[i + 1].c, rings[i].c),
                l = vlen(d) || 1e-9;
            dirs.push([d[0] / l, d[1] / l, d[2] / l]);
        }
        dirs.push(dirs[M - 2]);
        let u = perp(dirs[0]),
            v = vnorm(vcross(dirs[0], u));
        const stride = R + 1;
        // NARBEN: der Stamm ZEICHNET seine Geschichte auf — wo die unteren Schattenaeste starben (unter crownBase), bleibt eine Wunde.
        const isTrunk = thick > 0.6,
            scarTop = (P.crownBase || 0) * P.height;
        const nScar = isTrunk ? Math.max(3, Math.min(8, Math.round(P.height * 0.6))) : 0;
        const scarH = [],
            scarA = [];
        if (isTrunk) {
            const ss = seed * 1.7 + 9.1;
            for (let k = 0; k < nScar; k++) {
                scarH.push(scarTop * (0.12 + 0.8 * (nScar > 1 ? k / (nScar - 1) : 0.5)));
                scarA.push(ss + k * 2.3999632);
            }
        } // goldener Winkel = echte Phyllotaxis
        const pos = [],
            idx = [],
            aw = [],
            ac = [],
            at = [],
            cl = [],
            uvs = [];
        const tri = (t) => {
            const f = t - Math.floor(t);
            return 1 - Math.abs(2 * f - 1);
        };
        for (let i = 0; i < M; i++) {
            if (i > 0) {
                const d1 = dirs[i];
                const du = u[0] * d1[0] + u[1] * d1[1] + u[2] * d1[2];
                u = [u[0] - d1[0] * du, u[1] - d1[1] * du, u[2] - d1[2] * du];
                const ul = vlen(u);
                u = ul < 1e-5 ? perp(d1) : [u[0] / ul, u[1] / ul, u[2] / ul];
                v = vnorm(vcross(d1, u));
            }
            const ring = rings[i],
                c = ring.c,
                sun = clamp(c[1] / P.height, 0, 1),
                sv = ring.sway,
                along = sA[i];
            const col = barkBase.clone().lerp(barkTip, sun * 0.5 + (ring.depth / Math.max(1, P.maxDepth)) * 0.32);
            const nB = Math.max(3, Math.round(P.roots || 5)),
                _fy = Math.max(0, c[1]),
                fluteOn = !noFlute && thick > 0.45 && P._bphase != null && (typeof __lod === "undefined" || __lod < 2),
                fluteY = fluteOn ? Math.exp(-_fy / (P.height * 0.3)) + 0.62 * Math.exp(-_fy / (P.height * 0.07)) : 0,
                fluteAmp = fluteY * (0.16 + (P.flare || 0) * 0.4);
            let _fd = 0,
                _fr = 0,
                _fg = 0,
                _fb = 0;
            for (let j = 0; j <= R; j++) {
                const a = j / R,
                    rad = a * 6.2831;
                let relief,
                    mB,
                    tintL = 0,
                    tintM = 0,
                    tiefe = depth,
                    pap = null;
                if (prof.papery) {
                    // DIE BIRKE (BIRKEN_RINDE): Betulin-Weiß aus der Palette, Lentizellen-Striche auf den Zeilen-Ringen,
                    // die dunkle Zweig-Rinde unter zweigR, am Fuß die schwarze Borke mit gezackter Oberkante.
                    const BR = BIRKEN_RINDE;
                    relief = 0.5 + (fbm2(a * 9, along * 0.7 + seed) - 0.5) * 0.45;
                    const peel = fbm2(a * 2.2, along * 0.5 + seed * 1.3) > 0.66 ? 0.1 : 0; // papierartige Schichtkanten
                    mB = (1.0 - peel) * (0.9 + 0.1 * fbm2(a * 5, along * 3));
                    // Der Totast (barkThick) trägt die dunkle Zweig-Rinde (ein toter Birkenast verliert sein Betulin),
                    // die Fuß-Borke aber nur nach der Höhe wie jeder Strang (Prüfer W5: die volle schwarze Fuß-Borke mit
                    // Platten und Rissen stand auf jedem Totast, auch hoch in der Krone).
                    const wz =
                        barkThick !== undefined
                            ? 0
                            : clamp((ring.r / trunkR - BR.zweigR[0]) / (BR.zweigR[1] - BR.zweigR[0]), 0, 1);
                    pap = [
                        lerp(BR.zweig[0], col.r * mB, wz),
                        lerp(BR.zweig[1], col.g * mB, wz),
                        lerp(BR.zweig[2], col.b * mB, wz),
                    ];
                    if (ring.zeile !== undefined) {
                        // Je Zeile ihre eigene Schwelle (±0,1): manche Zeile ein langer Riss, manche wenige kurze Striche.
                        const st = fbm2(a * 11 + ring.zeile * 1.31, ring.zeile * 3.7 + seed);
                        const sw = BR.strich + (fbm2(ring.zeile * 0.71 + seed, 9.4) - 0.5) * 0.2;
                        const an = clamp((st - sw) / 0.05, 0, 1) * wz;
                        for (let k = 0; k < 3; k++) pap[k] = lerp(pap[k], BR.dunkel[k], an);
                    }
                    // die Fuß-Borke steigt mit dem Alter (`P.borke`, baumLebenslauf): die junge Birke trägt keine, die alte höher
                    const fussB = P.borke == null ? 1 : P.borke;
                    const kante =
                        BR.borke * fussB * P.height * (1 + BR.borkeZacke * (2 * fbm2(a * 4.3 + seed, 2.1) - 1));
                    const fB = fussB > 0 ? clamp((kante - c[1]) / (BR.fussRaster * 1.5) + 0.5, 0, 1) : 0;
                    if (fB > 0) {
                        const tr = tri(a * BR.borkeRisse + fbm2(a * 1.6 + seed, c[1] * 2.2) * 1.4);
                        const platte = clamp((tr - 0.3) / 0.4, 0, 1); // 0 = Riss, 1 = graue Platte
                        const weiss = [col.r, col.g, col.b];
                        for (let k = 0; k < 3; k++)
                            pap[k] = lerp(pap[k], lerp(BR.borkeFarbe[k], weiss[k] * 0.42, platte * 0.55), fB);
                        relief = lerp(relief, 0.2 + 0.8 * platte, fB);
                        tiefe = lerp(depth, 0.32 * lerp(0.28, 1, bthick), fB);
                    }
                } else {
                    const vWarp = fbm2(a * 1.6 + seed, along * 0.35) * 1.5;
                    let vf = tri(a * ridges + vWarp);
                    vf = Math.pow(vf, prof.vSharp); // vertikale Furchen
                    const hWarp = fbm2(a * 0.6, along * 0.7 + seed) * 1.5;
                    const hf0 = Math.pow(tri(along * prof.hFreq + hWarp), 1.3); // horizontale Plattenrisse
                    const hf = wPlatte[i] >= 1 ? hf0 : RINDEN_GITTER.mittel + (hf0 - RINDEN_GITTER.mittel) * wPlatte[i]; // was das Gitter trägt
                    relief = vf * (1 - prof.plate) + vf * hf * prof.plate;
                    // Die Mikro-Oktaven sind Rauschen um 0 — was das Gitter nicht trägt, fällt in ihr Mittel (0).
                    const m5 = (fbm2(a * 5, along * 5) - 0.5) * 0.32,
                        m13 = (fbm2(a * 13, along * 13) - 0.5) * 0.16;
                    const micro = wMikro5[i] >= 1 && wMikro13[i] >= 1 ? m5 + m13 : m5 * wMikro5[i] + m13 * wMikro13[i];
                    relief = clamp(relief + micro, 0, 1);
                    mB = Math.pow(relief, 1.35) * 0.74 + 0.26; // gebackenes AO: Risse tief & dunkel
                    const lk = fbm2(a * 0.9 + 30, along * 0.55);
                    tintL = clamp((lk - 0.58) / 0.22, 0, 1) * lichenA * clamp(1.3 - along / totL, 0.2, 1) * relief;
                    tintM =
                        clamp((fbm2(a * 1.3, along * 0.4 + 50) - 0.6) / 0.2, 0, 1) *
                        clamp(1.4 - along / (totL * 0.4), 0, 1) *
                        lichenA *
                        0.7; // Moos am Fuss
                    if (barkThick !== undefined) {
                        tintL *= 0.25;
                        tintM *= 0.25;
                        mB = mB * 0.72 + 0.3;
                    } // WURZEL/TOTAST: kaum Moos, weniger AO -> gleiche Helligkeit wie der Stamm
                }
                const ridge = Math.pow(Math.max(0, Math.cos(nB * (rad - (P._bphase || 0)))), 1.8);
                const flute = Math.min(1.62, Math.max(0.7, 1 + fluteAmp * (1.45 * ridge - 0.3)));
                let scarR = 0,
                    scarDark = 0;
                for (let k = 0; k < nScar; k++) {
                    const dh = (c[1] - scarH[k]) / 0.5,
                        dth = Math.atan2(Math.sin(rad - scarA[k]), Math.cos(rad - scarA[k])) / 0.5;
                    const d2 = dh * dh + dth * dth;
                    if (d2 > 9) continue;
                    const gg = Math.exp(-d2);
                    scarR += -0.42 * gg + 0.24 * Math.max(0, d2 - 0.9) * Math.exp(-d2 * 0.6); // konkave Delle + aufgeworfener Wulst-Kragen
                    if (gg > scarDark) scarDark = gg;
                }
                // Der Wurf-Kant (`lodIn` 3): Umkreis 2π/(3√3)·r — seine mittlere Breite (Umfang/π) ist die des Rundstrangs.
                let disp = __lod === 3 ? ring.r * WURF_KANT : ring.r * (1 + (relief - 0.62) * tiefe + scarR) * flute;
                if (j === R) disp = _fd; // NAHT ZU: Position der Saumspalte = exakt Spalte 0
                const vx = c[0] + (Math.cos(rad) * u[0] + Math.sin(rad) * v[0]) * disp,
                    vy = c[1] + (Math.cos(rad) * u[1] + Math.sin(rad) * v[1]) * disp,
                    vz = c[2] + (Math.cos(rad) * u[2] + Math.sin(rad) * v[2]) * disp;
                pos.push(vx, vy, vz);
                uvs.push(a, i / (M - 1));
                aw.push(sv, sv * 1.5 + vx * 0.6 + vz * 0.6, clamp(2.6 - sv * 1.6, 0.5, 2.6));
                ac.push(c[0], c[1], c[2]);
                at.push(0);
                let r = pap ? pap[0] : col.r * mB,
                    g = pap ? pap[1] : col.g * mB,
                    b = pap ? pap[2] : col.b * mB;
                r = lerp(r, lichenCol.r, tintL);
                g = lerp(g, lichenCol.g, tintL);
                b = lerp(b, lichenCol.b, tintL);
                r = lerp(r, mossCol.r, tintM);
                g = lerp(g, mossCol.g, tintM);
                b = lerp(b, mossCol.b, tintM);
                if (pap) {
                    // Birke: die Astnarbe ist der schwarze Keil unter dem toten Ast (Lentizellen-Schwarz).
                    const wd = 0.9 * scarDark;
                    r = lerp(r, BIRKEN_RINDE.dunkel[0], wd);
                    g = lerp(g, BIRKEN_RINDE.dunkel[1], wd);
                    b = lerp(b, BIRKEN_RINDE.dunkel[2], wd);
                } else {
                    const wd = 0.6 * scarDark;
                    r = lerp(r, col.r * 0.26, wd);
                    g = lerp(g, col.g * 0.22, wd);
                    b = lerp(b, col.b * 0.2, wd); // dunkles Wundholz im Narbenzentrum
                }
                if (j === R) {
                    r = _fr;
                    g = _fg;
                    b = _fb;
                } // NAHT ZU: Farbe der Saumspalte = exakt Spalte 0
                if (j === 0) {
                    _fd = disp;
                    _fr = r;
                    _fg = g;
                    _fb = b;
                }
                cl.push(r, g, b);
            }
        }
        for (let i = 0; i < M - 1; i++)
            for (let j = 0; j < R; j++) {
                const aI = i * stride + j,
                    bI = aI + 1,
                    cI = aI + stride,
                    dI = cI + 1;
                idx.push(aI, bI, dI, aI, dI, cI);
            }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        g.setAttribute("aWind", new THREE.Float32BufferAttribute(aw, 3));
        g.setAttribute("aCenter", new THREE.Float32BufferAttribute(ac, 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
        g.setAttribute("aType", new THREE.Float32BufferAttribute(at, 1));
        g.setAttribute("color", new THREE.Float32BufferAttribute(cl, 3));
        geos.push(g);
    }

    Object.assign(N, {
        buildBoulderGeometry,
        buildBarkTubeArrays,
        buildCrystalPointGeometry,
        vn2,
        fbm2,
        barkProfile,
        BIRKEN_RINDE,
        RINDEN_GITTER,
        buildTubeGesetz,
    });
})(typeof self !== "undefined" ? self : typeof globalThis !== "undefined" ? globalThis : this);
