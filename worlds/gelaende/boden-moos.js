// worlds/gelaende/boden-moos.js — DAS BEET DES WALDBODENS (C51 platz5 10.12., Sprosse planet.relief.boden#1: „an 30 Zufallsposen liegt
// … Moos im Feuchten wie im Foto-Korpus“). Eine eigene Datei der Bühne des Bodens (`boden.js`, ihr `__boden.studio`): sie legt sich
// selbst, sobald der Wirt steht, und ein heißer Tausch dieser Datei nimmt ihr altes Beet und legt neu — die Bühne trägt nur ihr Skript.
// Die Sicht der Werkbank (`studio gelaende reihe --sichten`): moos=-260,126,95>-260,88,205 (nass · feucht · trocken von links) ·
// moosnah=-220,98,140>-220,88,178 (der nasse Streifen nah: die Teppiche geschlossen, dazwischen Erde) ·
// polster=-220.32,88.16,177.7>-220,88.03,178 (die Polster der Triebe mit ihren Kapseln, 40 cm vor dem Auge) ·
// kuppel=-219.96,88.124,178.19>-220,88.088,177.99 (das Auge des Entwurfs `K.MOOS_KUPPEL.kamera`, 20 cm über der Kuppel, B15d) ·
// decke=-220.5,88.4,175.8>-220,88.05,179 (die geschlossene Decke als EINE Fläche des Bodens, 35 cm über ihr, B15a; Soll
// entwurf/moos/bild.jpg Mittel sRGB 83,96,48).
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
    // wm = (C − C₀)·(M − C₀) / |M − C₀|², gegen Bartels et al. 2018 (Front. Plant Sci. 9:858: 31,0 / 19,8 / 2,8 % nass · feucht · trocken).
    // Die Höhe 88 m liegt über dem Grund (86,4 m).
    const BEET = Object.freeze({ x0: -320, breite: 40, z0: 125, laenge: 160, y: 88 });
    const POLSTER = Object.freeze({ x: -220, z: 178 }); // die Mitte der Polster auf dem nassen Streifen (B15b)
    // die Kugel des Grunds: Halbmesser 1 m (hinter dem Fels, 0,18 m), 96 × 48 Felder (≈ 3,75° je Feld, die Unschärfe 0,12 des Entwurfs),
    // sichtbar nur einem Auge näher als 0,15 m an ihrer Mitte (die Sicht `polster` steht 0,4 m fern und sieht sie nie)
    // die Zahlen stehen im Kern (`MOOS_KUPPEL.grund`, cm des Entwurfs → m); der Kern ist erst im Bau des Beets da
    const grundVon = (K) => {
        const GK = K.MOOS_KUPPEL.grund;
        return { r: GK.r / 100, seg: GK.seg, sicht: GK.sicht / 100 };
    };
    const kuppelGrund = { kugel: null, sicht: 0 };
    // die Szene blendet die Kugel vor dem Ausschnitt (`onBeforeRender` der Szene läuft vor `_projectObject`, WebGL wie WebGPU); der Haken
    // kettet sich an den Haken, den die Seite vor dem ersten Laden trug (einmal gemerkt); ein heißer Tausch dieser Datei ersetzt den Haken
    // ganz; das Auge wird vor dem Maß gerechnet (eine eben gestellte Kamera trägt sonst die Matrix des letzten Bilds)
    const SZ = S.szene;
    if (!("moosGrundVor" in SZ.userData)) SZ.userData.moosGrundVor = SZ.onBeforeRender;
    const vor = SZ.userData.moosGrundVor;
    SZ.onBeforeRender = function (r, sc, cam) {
        const H = SZ.userData.moosGrund;
        if (H && H.kugel) {
            cam.updateMatrixWorld();
            const e = cam.matrixWorld.elements;
            const p = H.kugel.matrixWorld.copy(H.kuppel.matrixWorld).multiply(H.lokal).elements;
            H.kugel.visible = Math.hypot(e[12] - p[12], e[13] - p[13], e[14] - p[14]) < H.sicht;
        }
        return vor.apply(this, arguments);
    };
    SZ.userData.moosGrund = kuppelGrund;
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
        const lauf = (fe) => {
            const C = new Float32Array(3 * n);
            for (let i = 0; i < n; i++) C.set(erde, 3 * i);
            const F = K.felsStoff(L, A.FELS_STOFF.basis, A.FELS_STOFF.netz, p.array, N, geo.index.array, null, C, n, fe);
            // die Ecke trägt den Vorrat (B15d, `moosVorrat`), die Deckung der Ecke ist derselbe Schnitt wie im Pixel (`moosDeckeVorrat`)
            const W = Float32Array.from(F.moosW, (q, i) => K.moosDeckeVorrat(p.array[3 * i], p.array[3 * i + 1], p.array[3 * i + 2], q)); // prettier-ignore
            return { C, moosW: W, vorrat: F.moosW };
        };
        const { C, moosW, vorrat } = lauf(feuchte);
        let sum = 0,
            voll = 0;
        const farbe = new Float32Array(4 * n);
        // das Stoff-Gewicht je Vertex (0 Erde … 1 Moos) ist die DECKUNG des Gesetzes (`felsStoff` `moosW`, B15), nie aus der Farbe
        // zurückgerechnet: die Farbe misst Moos gegen Moos (`studio reihe --stoff`), der Stoff liest dasselbe Gewicht als `aMoos`
        const stoff = new Float32Array(n);
        for (let i = 0; i < n; i++) {
            const w = moosW[i];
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
        // der Boden des Beets liegt auf Schutt (aFarbeZiel.w = 1, `schutt` im Stoff): die Kiesel des Kraterorts (B15a) unter dem Teppich
        const ziel = Float32Array.from(farbe);
        for (let i = 0; i < n; i++) ziel[4 * i + 3] = 1;
        geo.setAttribute("aFarbeZiel", new T.BufferAttribute(ziel, 4));
        geo.setAttribute("aZunge", new T.BufferAttribute(new Float32Array(n), 1));
        geo.setAttribute("aStoff", new T.BufferAttribute(stoff, 1));
        geo.setAttribute("aMoos", new T.BufferAttribute(Float32Array.from(vorrat), 1));
        geo.setAttribute("aMorphTarget", new T.BufferAttribute(Float32Array.from(p.array), 3));
        geo.computeBoundingSphere();
        const m = new T.Mesh(geo, wirt._getVoxelChunkMaterial());
        m.receiveShadow = true;
        return { m, anteil: sum / n, geschlossen: voll / n, pos: p.array, moosW, vorrat };
    };
    // DIE DECKE (B15a): das Gesetz selbst (`schuttKorn`, `moosDecke` über ZAHL — dasselbe Rechenwerk wie der Stoff) an 3-cm-Punkten in
    // 6 Fenstern 3 × 3 m um Ecken am Rand der Teppiche des nassen Streifens, das Moos-Gewicht bilinear zwischen den Ecken (wie das Netz).
    // grenzeAufFuge: von den Punkten am Rand (0,3 ≤ m ≤ 0,7) auf einer Zellkante (Korn springt > 0,15 zum Nachbarn) der Anteil, an dem
    // der Faktor des Bilds dort noch springt · fugeUnterDecke: von den Fugen (Korn < ½ Mittel) unter geschlossenem Moos (m ≥ 0,9) der
    // Anteil mit Faktor < 0,8 (sichtbar dunkel) — je alt (Korn × Polster, der Stand vor B15a) und neu. Der Nerv `moosDeckeHaelt` an jedem Punkt.
    const decke = (s) => {
        const K = globalThis.__gelaendeCore;
        const Z = K.ZAHL;
        const P = s.pos;
        const W = s.moosW;
        const Q = s.vorrat;
        const n = W.length;
        let x0 = Infinity,
            z0 = Infinity;
        for (let i = 0; i < n; i++) (x0 = Math.min(x0, P[3 * i])), (z0 = Math.min(z0, P[3 * i + 2]));
        const nx = BEET.breite + 1;
        const nz = BEET.laenge + 1;
        const G = new Float32Array(nx * nz);
        for (let i = 0; i < n; i++) G[Math.round(P[3 * i + 2] - z0) * nx + Math.round(P[3 * i] - x0)] = Q[i];
        const mAt = (x, z) => {
            const u = Math.min(nx - 1.001, Math.max(0, x - x0));
            const v = Math.min(nz - 1.001, Math.max(0, z - z0));
            const i = Math.floor(u);
            const j = Math.floor(v);
            const a = u - i;
            const b = v - j;
            const g = (c, r) => G[r * nx + c];
            // der Vorrat bilinear wie das Netz, die Deckung je Punkt wie der Pixel (B15d)
            const q = (1 - b) * ((1 - a) * g(i, j) + a * g(i + 1, j)) + b * ((1 - a) * g(i, j + 1) + a * g(i + 1, j + 1));
            return K.moosDeckeVorrat(x, BEET.y, z, q);
        };
        const orte = [];
        for (let i = 0; i < n && orte.length < 6; i++) {
            const x = P[3 * i];
            const z = P[3 * i + 2];
            if (W[i] < 0.3 || W[i] > 0.7 || x - x0 < 3 || x - x0 > BEET.breite - 3 || z - z0 < 3 || z - z0 > BEET.laenge - 3) continue;
            if (orte.every(([a, c]) => Math.hypot(a - x, c - z) > 12)) orte.push([x, z]);
        }
        const h = 0.03;
        const N = 100;
        const mittel = K.schuttMittel();
        const zl = { kante: 0, altK: 0, neuK: 0, fuge: 0, altF: 0, neuF: 0, punkte: 0, bruch: null };
        for (const [cx, cz] of orte) {
            const k = new Float32Array((N + 1) * (N + 1));
            const m = new Float32Array((N + 1) * (N + 1));
            for (let r = 0; r <= N; r++)
                for (let c = 0; c <= N; c++) {
                    const x = cx - 1.5 + c * h;
                    const y = cz - 1.5 + r * h;
                    k[r * (N + 1) + c] = K.schuttKorn(Z, x, y);
                    m[r * (N + 1) + c] = mAt(x, y);
                }
            const f = (q) => K.moosDecke(Z, m[q], k[q]);
            for (let r = 0; r < N; r++)
                for (let c = 0; c < N; c++) {
                    const q = r * (N + 1) + c;
                    const fq = f(q);
                    zl.punkte++;
                    if (!zl.bruch) zl.bruch = K.moosDeckeHaelt(m[q], k[q], fq);
                    if (m[q] >= 0.3 && m[q] <= 0.7) {
                        const sprung = (a, b) => Math.max(Math.abs(a(q) - a(q + 1)), Math.abs(a(q) - a(q + N + 1)));
                        if (sprung((p) => k[p]) > 0.15) {
                            zl.kante++;
                            zl.altK++;
                            if (sprung(f) > 0.15) zl.neuK++;
                        }
                    }
                    if (m[q] >= 0.9 && k[q] < 0.5 * mittel) {
                        zl.fuge++;
                        if (k[q] < 0.8) zl.altF++;
                        if (fq < 0.8) zl.neuF++;
                    }
                }
        }
        const pct = (a, b) => (b ? +((100 * a) / b).toFixed(1) : null);
        // die Probe des Nervs: eine offene Fuge unter geschlossenem Moos MUSS feuern, die gedeckte schweigt
        // dazu der Nerv des Reliefs (B15a, `moosReliefHaelt`): ein Polster unter 3 cm und ein Kipp, den die Normale nicht liest, feuern
        const S = window.__gelaendeStudio;
        const AR = S && S.klasse ? S.klasse() : null;
        const R = AR && AR.moosReliefHaelt;
        const relief = !!R && !!R({ hoeheM: 0.01 }, true) && !!R({ hoeheM: 0.065 }, false) && !R({ hoeheM: 0.065 }, true) && !R(null, false); // prettier-ignore
        const nerv = !!K.moosDeckeHaelt(1, 0.2, 0.2) && !K.moosDeckeHaelt(1, 0.2, 1) && !K.moosDeckeHaelt(0, 0.2, 0.2); // prettier-ignore
        return { fenster: orte.length, punkte: zl.punkte, grenzeAufFuge: [pct(zl.altK, zl.kante), pct(zl.neuK, zl.kante)], fugeUnterDecke: [pct(zl.altF, zl.fuge), pct(zl.neuF, zl.fuge)], nerv, relief: AR ? relief : null, bruch: zl.bruch }; // prettier-ignore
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
        stand.moos.decke = decke(sg[2]);
        if (stand.moos.decke.bruch) wirt._bruchMelden(stand.moos.decke.bruch);
        // B15b: die Polster der Triebe auf dem nassen Streifen (das EINE Bauteil der Welt `_moosTriebeGruppe`, 7 cm Raster um
        // POLSTER), daneben der Nerv `moosTriebHaelt`: provoziert (Trieb 14 cm, 0,4 cm) feuert er, am Gesetz schweigt er
        // B15d: EINE Stelle trägt die Kuppel des Entwurfs (`K.moosKuppel`: die Kolonien verschmolzen über der Felskuppe), der Fels
        // darunter aus derselben reinen Funktion `K.moosKuppelFels` (cm → m)
        const st = [{ x: POLSTER.x, y: BEET.y + 0.002, z: POLSTER.z, kuppel: true }];
        const T3 = window.THREE;
        // das Substrat darunter (Boden ∪ Fels ∪ liegender Stamm) aus der reinen Funktion `K.moosKuppelSubstrat`, die Albedo aus
        // `K.moosKuppelSubstratFarbe` je Ecke (cm → m); der Nerv `moosKuppelSubstratHaelt` prüft den Stamm am Band und den Bau
        const tS = performance.now();
        // das Netz liegt nur im Sichtfeld des Entwurfs (`K.moosKuppelSichtNetz`): die Kosten am Schirm, nie an der Fläche
        const SN = K.moosKuppelSichtNetz();
        // die Kolonien derselben Saat wie die Triebe der Stelle (vegetation-wiese `_moosTriebeGruppe`): darunter ist der Grund Moos
        const saatK = (Math.imul(Math.round(st[0].x * 100), 73856093) ^ Math.imul(Math.round(st[0].z * 100), 19349663)) >>> 0; // prettier-ignore
        const kolK = K.moosKuppelKolonien(saatK);
        const fg = new T3.BufferGeometry();
        const nE = SN.sb.length;
        const fpos = new Float32Array(3 * nE);
        const fc = new Float32Array(3 * nE);
        for (let i = 0; i < nE; i++) {
            fpos[3 * i] = 0.01 * SN.pos[3 * i];
            fpos[3 * i + 1] = 0.01 * SN.sb[i].h - 0.003;
            fpos[3 * i + 2] = 0.01 * SN.pos[3 * i + 2];
        }
        const idx = [];
        const W = SN.nu + 1;
        for (let j = 0; j < SN.nd; j++)
            for (let i = 0; i < SN.nu; i++) {
                const a = j * W + i;
                idx.push(a, a + 1, a + W, a + 1, a + W + 1, a + W);
            }
        fg.setIndex(idx);
        fg.setAttribute("position", new T3.BufferAttribute(fpos, 3));
        const fp = fg.attributes.position;
        fg.computeVertexNormals();
        const fn = fg.attributes.normal;
        let stammOben = -Infinity;
        for (let i = 0; i < nE; i++) {
            const x = SN.pos[3 * i];
            const z = SN.pos[3 * i + 2];
            const sb = SN.sb[i];
            sb.moos = K.moosKuppelGrundMoos(x, z, kolK, fn.getY(i));
            const al = K.moosKuppelSubstratFarbe(x, sb.h, z + K.MOOS_KUPPEL.fels.cz, sb);
            fc[3 * i] = al[0];
            fc[3 * i + 1] = al[1];
            fc[3 * i + 2] = al[2];
            // der Stamm über dem Boden am selben Ort (nie an einer Flanke, die das Netz überspringen kann)
            if (sb.lw > 0.5) stammOben = Math.max(stammOben, sb.h - sb.boden);
        }
        // DIE KUPPEL LIEST DEN STOFF DER WELT (B15d): das Substrat trägt dieselben Ecken-Felder wie das Beet und der Chunk —
        // Farbe des Grunds (`moosKuppelSubstratFarbe`), Moos-Gewicht als Deckung (`aStoff`) und Vorrat (`aMoos`) —, und der
        // Stoff des Bodens (`_getVoxelChunkMaterial`) zeichnet Decke, Kuppe und Fuge; ein eigener Knoten-Stoff zeigte ein
        // Polster, das die Welt nie zeichnet
        const f4 = new Float32Array(4 * nE);
        const n4 = new Float32Array(4 * nE);
        const zl = new Float32Array(4 * nE);
        const fs = new Float32Array(nE);
        for (let i = 0; i < nE; i++) {
            f4.set([fc[3 * i], fc[3 * i + 1], fc[3 * i + 2], 0], 4 * i);
            zl.set([fc[3 * i], fc[3 * i + 1], fc[3 * i + 2], 0], 4 * i);
            n4.set([fn.getX(i), fn.getY(i), fn.getZ(i), 1], 4 * i);
            const w = SN.sb[i].moos;
            fs[i] = w > 0 ? (w < 1 ? w : 1) : 0;
        }
        fg.setAttribute("color", new T3.BufferAttribute(f4, 4));
        fg.setAttribute("aNormalZiel", new T3.BufferAttribute(n4, 4));
        fg.setAttribute("aFarbeZiel", new T3.BufferAttribute(zl, 4));
        fg.setAttribute("aZunge", new T3.BufferAttribute(new Float32Array(nE), 1));
        fg.setAttribute("aStoff", new T3.BufferAttribute(fs, 1));
        fg.setAttribute("aMoos", new T3.BufferAttribute(Float32Array.from(fs), 1));
        fg.setAttribute("aMorphTarget", new T3.BufferAttribute(Float32Array.from(fpos), 3));
        const fels = new T3.Mesh(fg, wirt._getVoxelChunkMaterial());
        fels.name = "moos-substrat";
        fels.position.set(POLSTER.x, BEET.y + 0.002, POLSTER.z);
        fels.receiveShadow = true;
        const msSub = performance.now() - tS;
        const bruchSub = K.moosKuppelSubstratHaelt(stammOben, msSub);
        if (bruchSub) wirt._bruchMelden(bruchSub);
        const nervS = !!K.moosKuppelSubstratHaelt(3, 5) && !!K.moosKuppelSubstratHaelt(11, 500) && !K.moosKuppelSubstratHaelt(11, 5); // prettier-ignore
        stand.moos.substrat = { ecken: fp.count, ms: +msSub.toFixed(1), stammUeber: +stammOben.toFixed(1), nerv: nervS, bruch: bruchSub }; // prettier-ignore
        // das Werk der Reihe ist die Kuppel selbst (Fels + Triebe), nie das ganze Beet: so misst UMRISS das Polster, nicht den Boden
        const kuppel = new T3.Group();
        kuppel.name = "moos-kuppel";
        kuppel.add(fels);
        g.add(kuppel);
        // die Stufe jedes Triebs wählt das Auge, das die Kuppel ansieht: das Auge des Entwurfs (`MOOS_KUPPEL.kamera`, cm im Rahmen
        // der Kuppel, Foto 760 px hoch) — nie die Kamera der Bühne beim Legen (2 m: Stufe 2, die Spindel statt der Stern-Spitzen)
        const KA = K.MOOS_KUPPEL.kamera;
        const auge = { x: POLSTER.x + KA.auge[0] / 100, y: BEET.y + 0.002 + KA.auge[1] / 100, z: POLSTER.z - K.MOOS_KUPPEL.fels.cz / 100 + KA.auge[2] / 100, f: 380 / Math.tan((KA.fov * Math.PI) / 360) }; // prettier-ignore
        const t0 = performance.now();
        const tg = wirt._moosTriebeGruppe(st, K.MOOS_KUPPEL.triebe, null, Infinity, auge);
        const msBau = performance.now() - t0;
        const bruchBau = K.moosTriebBauHaelt(msBau, tg.userData.stand.polster);
        if (bruchBau) wirt._bruchMelden(bruchBau);
        kuppel.add(tg);
        // der Rahmen der Kuppel IST der Rahmen des Entwurfs: ihr Ursprung liegt, wo der Entwurf 0 hat (die Mitte des Felsens bei `fels.cz`),
        // so trifft die Kamera der Seite in Metern (`buehne.json` kamera.ort) dasselbe Auge über demselben Fels
        const O = new T3.Vector3(POLSTER.x, BEET.y + 0.002, POLSTER.z - K.MOOS_KUPPEL.fels.cz / 100);
        kuppel.position.copy(O);
        for (const c of kuppel.children) c.position.sub(O);
        // DER GRUND (B15d): hinter der Kuppel steht der Wald des Entwurfs als Kern-Funktion `K.moosKuppelGrund` je Ecke einer Kugel um
        // das Auge des Entwurfs (`MOOS_KUPPEL.kamera.auge`, cm → m); sie zeigt sich nur einem Auge näher als `GRUND.sicht` an ihrer Mitte
        // (die Sicht `kuppel`), jede andere Sicht und die Welt sehen sie nie (die Szene blendet sie vor dem Ausschnitt).
        const t1 = performance.now();
        const A = K.MOOS_KUPPEL.kamera.auge;
        const GRUND = grundVon(K);
        const kg = new T3.SphereGeometry(GRUND.r, GRUND.seg[0], GRUND.seg[1]);
        const kp = kg.attributes.position;
        const kc = new Float32Array(3 * kp.count);
        let yS = 0;
        for (let i = 0; i < kp.count; i++) {
            const c = K.moosKuppelGrund(kp.getX(i), kp.getY(i), kp.getZ(i));
            kc.set(c, 3 * i);
            yS += 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
        }
        kg.setAttribute("color", new T3.BufferAttribute(kc, 3));
        const kugel = new T3.Mesh(kg, new T3.MeshBasicMaterial({ vertexColors: true, side: T3.BackSide, fog: false })); // prettier-ignore
        kugel.name = "moos-kuppel-grund";
        kugel.position.set(POLSTER.x + A[0] / 100, BEET.y + 0.002 + A[1] / 100, POLSTER.z + A[2] / 100);
        // sie schreibt Tiefe: der Himmel der Bühne dahinter fällt am Tiefentest, nie überdeckt er den Wald
        kugel.frustumCulled = false;
        kugel.visible = false;
        g.add(kugel);
        // sie hängt am Rahmen der Kuppel (dreht die Bühne Werk und Auge nach der Sonne, dreht der Wald mit), zählt aber nicht zu ihrem Umriss
        g.updateMatrixWorld(true);
        const lokal = kuppel.worldToLocal(kugel.getWorldPosition(new T3.Vector3()));
        kugel.matrixAutoUpdate = false;
        kugel.matrixWorldAutoUpdate = false;
        Object.assign(kuppelGrund, { kugel, kuppel, sicht: GRUND.sicht, lokal: new T3.Matrix4().makeTranslation(lokal.x, lokal.y, lokal.z) });
        const msGrund = performance.now() - t1;
        const yGrund = yS / kp.count;
        const bruchGrund = K.moosKuppelGrundHaelt(yGrund, msGrund);
        if (bruchGrund) wirt._bruchMelden(bruchGrund);
        const nervG = !!K.moosKuppelGrundHaelt(0.01, 5) && !!K.moosKuppelGrundHaelt(0.2, 200) && !K.moosKuppelGrundHaelt(0.2, 5); // prettier-ignore
        stand.moos.grundKarte = { ecken: kp.count, ms: +msGrund.toFixed(1), yMittel: +yGrund.toFixed(3), nerv: nervG, bruch: bruchGrund }; // prettier-ignore
        // die Nerven: Trieb 14 cm · 0,4 cm feuern, 1× schweigt; der Stiel der Kapsel 12 cm feuert, die Vorlage schweigt; der Bau 0,2 s feuert
        const MT = K.MOOS_TRIEB;
        const nervT = !!K.moosTriebHaelt(0, 14 / MT.laenge) && !!K.moosTriebHaelt(0, 0.4 / MT.laenge) && !K.moosTriebHaelt(0, 1) && !!K.moosTriebHaelt(MT.sorten, 12 / MT.sporo[0].L) && !K.moosTriebHaelt(MT.sorten, 1) && !!K.moosTriebBauHaelt(200, 1) && !K.moosTriebBauHaelt(5, 1); // prettier-ignore
        stand.moos.triebe = Object.assign({ nerv: nervT, msBau: +msBau.toFixed(1), bruchBau }, tg.userData.stand);
        return g;
    };
    const legen = () =>
        S.buehne.engine().then((wirt) => {
            for (let o; (o = S.szene.getObjectByName("boden-moos")); ) {
                S.szene.remove(o);
                o.traverse((t) => t.geometry && !t.isInstancedMesh && t.geometry.dispose()); // die Trieb-Geometrie hält der Wirt
            }
            // das Werk der Reihe ist die Kuppel (B15d `moos-kuppel`): sie nennt sich selbst als window.__g, wo das Beet gelegt wird
            const g = beet(wirt);
            S.szene.add(g);
            window.__g = g.getObjectByName("moos-kuppel");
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
