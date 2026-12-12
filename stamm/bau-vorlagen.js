class AnazhRealm_bau_vorlagen {
    // ===== ATLAS · Bau/vorlagen — Default-Bücher: Baupläne · Materialien · Werkzeuge =====
    // Default-Baupläne als Daten. Drei built-ins, die das ersetzen, was
    // vorher als JS-Funktionen lebte. Wer Variation will, klont diese und
    // ändert Parts.
    _defaultBlueprints() {
        // Hilfsfunktionen der Built-in-Generierung: bauen Baupläne imperativ, liefern flache Part-Listen
        // (läuft einmal beim Init). Dorf/Tempel sind keine Baupläne hier: spawn_village → Studio-Dorf
        // (exportSettlement → spawnSettlement), spawn_temple → fachwerk haus_griechisch.
        const waterfallParts = [
            // Klippe hinten
            {
                shape: "box",
                color: 0x4a4a55,
                position: { x: 0, y: 4.0, z: -0.6 },
                size: { x: 4.0, y: 8.0, z: 1.0 },
            },
            // Wasser-Plane (segmentiert + animiert)
            {
                shape: "plane",
                color: 0x4ea0d4,
                position: { x: 0, y: 4.0, z: 0.05 },
                size: { x: 2.6, y: 7.5, z: 1 },
                opacity: 0.75,
                animate: "water_wave",
            },
            // Becken am Fuß
            {
                shape: "cylinder",
                color: 0x2a6a8a,
                position: { x: 0, y: 0.2, z: 0 },
                size: { x: 5.0, y: 0.4, z: 5.0 },
                segments: 16,
                opacity: 0.7,
            },
        ];

        // Baum-Baupläne: siehe treeSpeciesBlueprints (Form aus `_growTreeBlueprintRich`). Nur holz + laub —
        // HISM-Draw-Calls skalieren mit der MATERIAL-Zahl, und die Affinitäts-Tags bleiben neutral.

        // TOTHOLZ: liegender Holz-Stamm ohne Krone. Material holz → tag-neutral zu den Bäumen
        // (computeCompoundTags = MAX je material + shape). Spawnt NICHT im Affinitäts-Wettstreit (verdrängte
        // sonst Bäume), sondern als Sub-Spawn nach dem Baum (_vegetationSampleSpawn: ~10 %, ~4 m, seed-det.).
        const stammGefallenParts = [
            // Hauptstamm — liegender Zylinder. Die Eigenachse des Zylinders
            // ist y → eine z-Rotation um PI/2 legt ihn horizontal hin.
            {
                shape: "cylinder",
                material: "holz",
                position: { x: 0, y: 0.42, z: 0 },
                size: { x: 0.42, y: 2.4, z: 0.42 },
                rotation: { z: Math.PI / 2 },
                segments: 7,
            },
            // Wurzel-Ende: leicht dickerer Kegel-Stumpf am einen Ende, gibt
            // Charakter (ein Baumstamm war nicht uniform — der Wurzel-Sockel
            // ist breiter als die Krone war).
            {
                shape: "cylinder",
                material: "holz",
                position: { x: -1.2, y: 0.46, z: 0 },
                size: { x: 0.56, y: 0.5, z: 0.56 },
                rotation: { z: Math.PI / 2 },
                segments: 7,
            },
        ];
        // Affinitäts-Baupläne, damit Regionen sich strukturell unterscheiden: stein_block (dichte+härte →
        // Felsen-Felder) · kristall_geode (magieleitung+resoniert → Magie) · glutbrunnen (brennbar → Vulkan).
        // Felsblock = noiserock aus der härte; Material + Größe (stein, 2.4) fix → Affinitäts-Baseline bleibt.
        const steinBlockParts = [
            {
                shape: "noiserock",
                material: "stein",
                position: { x: 0, y: 1.2, z: 0 },
                size: { x: 2.4, y: 2.4, z: 2.4 },
            },
        ];
        // KIESEL-Streu der Scatter-Schicht „rock" (steile, trockene Hänge): 2–3 noiserock-Steine (stein).
        // Instanced für HISM, NICHT promotable (reine Deko).
        // die Gestalt aus Normteilen als Bauplan: die Teile (bp.parts) und die Hülle des Lösers mit der Masse der Teile; das Buch,
        // das sie baut, nennt sie selbst (`gesetzbuch`: fachwerk, Bereich Ausstattung) — der Stammbaum hängt Kiste, Fass und Floß
        // unter ihr Studio, nie als Werk ohne Eltern (nervensystem S)
        const normBauplan = (name) => {
            const G = globalThis.__fachwerkCore.normGestalt(name);
            return { parts: G.parts, huelle: G.huelle, gesetzbuch: { kern: "fachwerk", art: "ausstattung" } };
        };
        // DER LEIB IN TEILEN (der Flieger des Gleiters, der Segler des Floßes — EIN Maß): Kopf, Rumpf, Oberarm, Unterarm nach vorn,
        // Schenkel und Unterschenkel aus der Körperhöhe K (Drillis & Contini 1966: Knie 0,285 · Hüfte 0,530 · Ellbogen 0,630 ·
        // Schulter 0,818 · Scheitel 1,0 K); `sitzt`: auf dem Boden, die Beine nach vorn gestreckt, Rumpf, Arme und Kopf von der
        // Hüfte an. Jedes Teil trägt `leib` (die Polare zählt es nicht; seine Masse und sein Widerstand stehen beim Werk).
        // Ursprung: unter der Mitte der Schultern auf der Sohle (stehend) bzw. auf dem Boden unter dem Gesäß (sitzend).
        const leibTeile = (Kh, [x, y, z], sitzt) => {
            const T = [];
            const [rock, hose, haut] = [0x3a3530, 0x2e2b28, 0xd2a07a];
            const box = (f, s, p) => T.push({ shape: "box", material: "leder", color: f, leib: true, size: { x: s[0], y: s[1], z: s[2] }, position: { x: x + p[0], y: y + p[1], z: z + p[2] } }); // prettier-ignore
            const yH = sitzt ? 0.07 : 0.53 * Kh;
            const [yS, yA] = [yH + (0.818 - 0.53) * Kh, yH + (0.63 - 0.53) * Kh];
            T.push({ shape: "sphere", material: "leder", color: haut, leib: true, size: { x: 0.22, y: 0.22, z: 0.22 }, position: { x, y: y + yH + 0.47 * Kh - 0.11, z } }); // prettier-ignore
            box(rock, [0.24, yS - yH, 0.38], [0, (yS + yH) / 2, 0]);
            for (const sz of [1, -1]) {
                box(rock, [0.09, yS - yA, 0.09], [0, (yS + yA) / 2, sz * 0.24]); // der Oberarm
                box(rock, [0.3, 0.08, 0.08], [0.1, yA + 0.06, sz * 0.27]); // der Unterarm nach vorn
                if (sitzt)
                    box(hose, [0.53 * Kh, 0.15, 0.15], [0.265 * Kh, 0.075, sz * 0.1]); // das gestreckte Bein
                else {
                    box(hose, [0.16, yH - 0.285 * Kh, 0.16], [0, (yH + 0.285 * Kh) / 2, sz * 0.1]); // der Schenkel
                    box(hose, [0.13, 0.285 * Kh, 0.13], [0, (0.285 * Kh) / 2, sz * 0.1]); // der Unterschenkel
                }
            }
            return T;
        };
        // DAS FLOSS UNTER SEGEL (mensch.fahrzeug.medium#3): das Gestör der Flößer (fachwerk `normGestalt("floss")`) mit dem Rigg
        // der Jangada, des Floßes, das gegen den Wind kreuzt — ein Mast, ein Dreieck-Segel am Mast mit Baum (das Tuch und den Baum
        // zeichnet und dreht der Löser um den Mast, `_segelZeigen`: das Segel schwingt mit dem Bug durch den Wind), ein Schwert
        // durch die Fuge der Mitte (die Bolina der Jangada: der Lateral-Plan) und der Steuer-Riemen am Heck. `segel` nennt dem Löser
        // die Flächen (koerper-frei `_segelRigg`): das Tuch (Fläche, Streckung Vorliek² ÷ Fläche, Wölbung 1/10, der Druckpunkt im
        // Schwerpunkt des Dreiecks) und das Schwert (Fläche unter dem Boden, Streckung doppelt: der Boden des Floßes ist seine
        // End-Platte, Marchaj 1979). Die Masse des Riggs aus seinen Normteilen; das Tuch 0,3 kg/m² (Segeltuch, ANNAHME).
        const flossGestalt = () => {
            const G = normBauplan("floss");
            const N = globalThis.__fachwerkCore.normteil;
            const holz = globalThis.__schmiedeCore.STOFF_GESETZ.holzWahl("sparren", "aussen");
            const R = { mastX: 1.2, mastL: 6.5, mastD: 0.12, boden: 0.3, deck: 0.36, hals: 0.5, baum: 3.8, schwertX: 0.3, schwertB: 0.8, schwertL: 2.0, schwertUeber: 0.2, riemenL: 3.0, riemenNeig: 0.3, tuchKg: 0.3, woelbung: 0.1 }; // prettier-ignore
            const T = [];
            let masse = 0;
            const teil = (art, m, zeigen = true) => {
                const t = N(art, Object.assign({ holz }, m));
                if (zeigen) T.push(t.teil);
                masse += t.masse;
            };
            teil("pfosten", {
                L: R.mastL,
                b: R.mastD,
                d: R.mastD,
                achse: "y",
                quer: "x",
                pos: [R.mastX, R.boden + R.mastL / 2, 0],
            });
            const unten = R.deck + R.schwertUeber - R.schwertL; // die Unterkante des Schwerts (unter dem Boden der Stämme: < 0)
            teil("bohle", { L: R.schwertL, b: R.schwertB, d: 0.05, achse: "y", quer: "x", pos: [R.schwertX, unten + R.schwertL / 2, 0] }); // prettier-ignore
            const [c, s] = [Math.cos(R.riemenNeig), Math.sin(R.riemenNeig)];
            const heck = -G.huelle.size.x / 2 + 0.1;
            teil("pfosten", { L: R.riemenL, b: 0.08, d: 0.08, achse: "x", quer: "y", pos: [heck - (R.riemenL / 2) * c, R.deck + 0.1 - (R.riemenL / 2) * s, 0], rot: [0, 0, R.riemenNeig] }); // prettier-ignore
            teil("bohle", { L: 0.8, b: 0.3, d: 0.04, achse: "x", quer: "y", pos: [heck - (R.riemenL - 0.3) * c, R.deck + 0.1 - (R.riemenL - 0.3) * s, 0], rot: [0, 0, R.riemenNeig] }); // prettier-ignore
            teil("pfosten", { L: R.baum, b: 0.08, d: 0.08, achse: "x", quer: "y", pos: [R.mastX - R.baum / 2, R.deck + R.hals, 0] }, false); // prettier-ignore
            const [yT, yK] = [R.deck + R.hals, R.boden + R.mastL - 0.1]; // der Hals und der Kopf des Segels am Mast
            const flaeche = 0.5 * R.baum * (yK - yT);
            masse += flaeche * R.tuchKg;
            const tiefe = -unten; // das Schwert unter dem Boden der Stämme
            // DER SEGLER sitzt am Heck an der Pinne des Steuer-Riemens, hinter dem Ende des Baums (`leibTeile`, 1,75 m); seine Masse
            // trägt der Sprung an Bord (FREI.segel.seglerKg, `_seglerLos`)
            T.push(...leibTeile(1.75, [heck + 0.15, R.deck, 0], true));
            return {
                parts: G.parts.concat(T),
                huelle: Object.assign({}, G.huelle, { masse: G.huelle.masse + masse }),
                segel: {
                    flaeche,
                    streckung: ((yK - yT) * (yK - yT)) / flaeche,
                    woelbung: R.woelbung,
                    mast: { x: R.mastX, hals: yT, kopf: yK, d: R.mastD, fuss: R.boden },
                    baum: R.baum,
                    druck: { x: R.mastX - R.baum / 3, y: yT + (yK - yT) / 3 }, // der Schwerpunkt des Dreiecks
                    schwert: {
                        flaeche: tiefe * R.schwertB,
                        streckung: (2 * tiefe) / R.schwertB,
                        tiefe: tiefe / 2,
                        x: R.schwertX,
                    },
                    farbe: 0xe8dcc0,
                },
                gesetzbuch: G.gesetzbuch,
            };
        };
        // DER GLEITER AUS TEILEN (mensch.fahrzeug.form#3): der Normalsegelapparat Lilienthals (1894) als Bauplan — Spannweite
        // 6,7 m, Fläche 13,6 m², Länge 5,3 m, leer 20 kg (DLR 2016, der Nachbau im Windkanal DNW-LLF; der Flieger des Nachbaus
        // 89 kg), die größte Sehne 2,41–2,50 m (Otto-Lilienthal-Museum Anklam: 7,9/8,2 ft), die Wölbung ein Bogen 1 : 12 (NASM
        // A19060001000). DIE RIPPEN STRAHLEN AUS DER NABE (US-Patent 544 816, 1895: „ribs diverging from a common support“, gespaltene
        // Weide): je Hälfte `rippen` Rippen (ANNAHME: die Quellen nennen keine Zahl), gleich verteilt über 90° von der Vorderkante
        // (quer, gerade) bis zur Wurzel-Rippe (längs, die größte Sehne c); ihre Enden liegen auf der Superellipse |q/a|ⁿ + |r/c|ⁿ = 1
        // (q quer ab der Nabe, r zurück ab der Vorderkante, a die halbe Spannweite ab der Nabe), n so, dass die Felder zwischen den
        // Rippen genau S tragen. Darüber EIN Tuch (Baumwoll-Köper, FLAECHE_KG 0,15 kg/m² ANNAHME) als gewölbtes Netz `flug.tuch`:
        // die Sehne an q von der Vorderkante bis zur Superellipse, die Höhe 4 f s ξ(1 − ξ) — jede Rippe zwei gerade Stücke Latte
        // unter derselben Fläche. Das Leitwerk: die Höhenflosse ein Fächer über 180°, die Seitenflosse über 90° (Radius `leitR`,
        // ANNAHME) am Schwanz-Stab, das Ende der Höhenflosse L hinter der Vorderkante. Die Mitte bleibt offen: dort hängt der Flieger
        // mit den Unterarmen auf den Armlatten des Gestells zwischen den Wurzel-Rippen. Das Tuch zeichnet der Löser (koerper-frei
        // `_segelZeigen`), die Polare liest seine Fläche (`_flugPolare`). Die Hülle des Lösers: der Kasten Wurzel-Sehne × (Hüfte
        // des Fliegers bis über das Tuch) × Spannweite mit der Masse aller Teile und des Fliegers; das Tuch (yW) knapp über seiner Schulter.
        const gleiterGestalt = () => {
            const N = globalThis.__fachwerkCore.normteil;
            // die gespaltene Weide (Salix alba, 0,33–0,56 g/cm³, Wagenführ, Holzatlas 2007) fehlt der Holz-Tafel: die Fichte (405 kg/m³) roh
            // trägt ihre Dichte und ihr helles Bild
            const holz = "fichte:roh";
            const G = { b: 6.7, S: 13.6, c: 2.45, L: 5.3, rippen: 8, nabe: 0.3, woelbung: 1 / 12, koerper: 1.75, yW: 1.45, leitR: 0.9, flaecheKg: 0.15, flieger: 89, fliegerCwA: 1.15 * 0.55 }; // prettier-ignore
            const [a, c, xV, R] = [G.b / 2 - G.nabe, G.c, G.c / 2, G.rippen];
            const spitzen = (n) =>
                Array.from({ length: R }, (_, i) => {
                    const th = (i / (R - 1)) * (Math.PI / 2);
                    const [u, v] = [Math.cos(th), Math.sin(th)];
                    const r = 1 / Math.pow(Math.pow(u / a, n) + Math.pow(v / c, n), 1 / n);
                    return [r * u, r * v];
                });
            const halb = (T) => T.reduce((s, t, i) => (i ? s + 0.5 * Math.abs(T[i - 1][0] * t[1] - T[i - 1][1] * t[0]) : 0), 0); // prettier-ignore
            let [lo, hi] = [2, 16];
            for (let k = 0; k < 40; k++) [lo, hi] = halb(spitzen((lo + hi) / 2)) < G.S / 2 ? [(lo + hi) / 2, hi] : [lo, (lo + hi) / 2]; // prettier-ignore
            const n = (lo + hi) / 2;
            const T = spitzen(n);
            const sehne = (q) => c * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, q / a), n)), 1 / n);
            const hoehe = (q, r) => {
                const s = sehne(q);
                const xi = s > 1e-6 ? Math.min(1, r / s) : 1;
                return G.yW + 4 * G.woelbung * s * xi * (1 - xi);
            };
            const teile = [];
            let masse = 0;
            // eine Latte von P nach Q, flach (die Breite waagrecht: so biegt sie sich in die Wölbung; die Länge längs x des Teils, gedreht
            // erst um z, dann um y)
            const stab = (P, Q, b, d) => {
                const [dx, dy, dz] = [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]];
                const L = Math.hypot(dx, dy, dz);
                const M = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2 - d / 2 - 0.004, (P[2] + Q[2]) / 2];
                const t = N("latte", { holz, L, b, d, achse: "x", quer: "z", pos: M, rot: [0, Math.atan2(-dz, dx), Math.asin(dy / L)] }); // prettier-ignore
                teile.push(t.teil);
                masse += t.masse;
            };
            // DAS TUCH: je Hälfte die Nabe, je Rippe K Punkte nach außen; je Feld zwischen zwei Rippen ein Fächer
            const pos = [];
            const idx = [];
            const K = 4;
            const punkt = (x, y, z) => pos.push(x, y, z) / 3 - 1;
            for (const sz of [1, -1]) {
                const nabe = punkt(xV, G.yW, sz * G.nabe);
                const reihe = T.map(([q0, r0]) =>
                    Array.from({ length: K }, (_, k) => {
                        const [q, r] = [(q0 * (k + 1)) / K, (r0 * (k + 1)) / K];
                        return punkt(xV - r, hoehe(q, r), sz * (G.nabe + q));
                    })
                );
                for (let i = 0; i + 1 < R; i++) {
                    const [A, B] = [reihe[i], reihe[i + 1]];
                    idx.push(nabe, A[0], B[0]);
                    for (let k = 0; k + 1 < K; k++) idx.push(A[k], A[k + 1], B[k + 1], A[k], B[k + 1], B[k]);
                }
                // die Rippen: zwei gerade Stücke je Rippe, die Vorderkante stärker
                T.forEach(([q0, r0], i) => {
                    const P = (t) => [xV - r0 * t, hoehe(q0 * t, r0 * t), sz * (G.nabe + q0 * t)];
                    for (const [t0, t1] of [
                        [0, 0.5],
                        [0.5, 1],
                    ])
                        stab(P(t0), P(t1), i ? 0.03 : 0.04, i ? 0.015 : 0.025);
                });
            }
            const fluegelIdx = idx.length;
            // DAS LEITWERK: zwei Fächer an der Nabe des Schwanzes, (d) die Richtung der Rippe zum Winkel ψ
            const xT = xV - G.L + G.leitR;
            const faecher = (rippen, bogen, d) => {
                const nabe = punkt(xT, G.yW, 0);
                const ende = Array.from({ length: rippen }, (_, j) => {
                    const v = d((j / (rippen - 1)) * bogen);
                    const P = [xT + G.leitR * v[0], G.yW + G.leitR * v[1], G.leitR * v[2]];
                    stab([xT, G.yW, 0], P, 0.02, 0.012);
                    return punkt(...P);
                });
                for (let j = 0; j + 1 < rippen; j++) idx.push(nabe, ende[j], ende[j + 1]);
            };
            faecher(5, Math.PI, (p) => [-Math.sin(p), 0, Math.cos(p)]); // die Höhenflosse, von links über hinten nach rechts
            faecher(3, Math.PI / 2, (p) => [-Math.sin(p), Math.cos(p), 0]); // die Seitenflosse, von oben nach hinten
            // die Masse des Tuchs aus der wahren Fläche aller Felder (S in der Draufsicht liest die Polare aus demselben Netz)
            let A = 0;
            for (let i = 0; i < idx.length; i += 3) {
                const [p, q, r] = [3 * idx[i], 3 * idx[i + 1], 3 * idx[i + 2]];
                const u = [pos[q] - pos[p], pos[q + 1] - pos[p + 1], pos[q + 2] - pos[p + 2]];
                const v = [pos[r] - pos[p], pos[r + 1] - pos[p + 1], pos[r + 2] - pos[p + 2]];
                const k = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
                A += Math.hypot(...k) / 2;
            }
            masse += A * G.flaecheKg;
            // DER FLIEGER (seine Masse trägt `G.flieger`, sein Widerstand `flug.lastCwA`, die Polare zählt seine Teile nicht) steht und
            // hängt aufrecht, die Maße aus der Körperhöhe K (Drillis & Contini 1966: Knie 0,285 · Hüfte 0,530 · Ellbogen 0,630 ·
            // Schulter 0,818 K): Lilienthal hing mit den Unterarmen auf den Armlatten des Gestells (in Ellbogen-Höhe), der Kopf
            // zwischen den Wurzel-Rippen über dem Tuch, die Beine frei (er steuerte mit dem Schwerpunkt). Seine Sohle ist der Boden des
            // Plans; die Hülle des Lösers beginnt an seiner Hüfte (STARTPLATZ.hueftM): wo er steht und läuft, trägt er sie dort.
            const Kh = G.koerper;
            const [yA, yH] = [0.63 * Kh, AnazhRealm.STARTPLATZ.hueftM];
            // DAS GESTELL: die Armlatten längs, die Steher zur Nabe, die Querlatte hinten, der Schwanz-Stab
            for (const sz of [1, -1]) {
                stab([0.55, yA, sz * 0.27], [-0.4, yA, sz * 0.27], 0.04, 0.03);
                stab([0.1, yA, sz * 0.27], [0.1, G.yW, sz * G.nabe], 0.03, 0.03);
                stab([xV, G.yW, sz * G.nabe], [xV - c, hoehe(0, c), sz * G.nabe], 0.04, 0.025); // die Wurzel-Rippe am Gestell
            }
            stab([-0.4, yA, 0.27], [-0.4, yA, -0.27], 0.03, 0.03);
            stab([-0.4, yA, 0], [xT, G.yW, 0], 0.04, 0.025);
            teile.push(...leibTeile(Kh, [0.1, 0, 0], false));
            const leer = masse;
            return {
                parts: teile,
                huelle: { shape: "box", material: "holz", size: { x: c, y: G.yW + 0.1 - yH, z: G.b }, position: { x: 0, y: (G.yW + 0.1 + yH) / 2, z: 0 }, masse: leer + G.flieger, leer }, // prettier-ignore
                flug: {
                    woelbung: G.woelbung,
                    last: G.flieger,
                    lastCwA: G.fliegerCwA,
                    tuch: { pos, idx, fluegelIdx, farbe: 0xd9cfb2, bug: [0.1, yA, 0] },
                },
                gesetzbuch: { kern: "fachwerk", art: "ausstattung" },
            };
        };
        const kieselParts = [
            {
                shape: "noiserock",
                material: "stein",
                position: { x: 0, y: 0.22, z: 0 },
                size: { x: 0.55, y: 0.4, z: 0.5 },
            },
            {
                shape: "noiserock",
                material: "stein",
                position: { x: 0.34, y: 0.13, z: 0.18 },
                size: { x: 0.32, y: 0.26, z: 0.3 },
                rotation: { x: 0.3, y: 0.7, z: 0.1 },
            },
            {
                shape: "noiserock",
                material: "stein",
                position: { x: -0.28, y: 0.11, z: -0.22 },
                size: { x: 0.26, y: 0.22, z: 0.28 },
                rotation: { x: -0.2, y: 1.1, z: 0.2 },
            },
        ];
        // ein mittlerer Felsbrocken (zwischen Kiesel + stein_block) — der Übergang
        // an exponierten Graten; ein dominanter noiserock + ein Begleiter.
        const felsbrockenParts = [
            {
                shape: "noiserock",
                material: "stein",
                position: { x: 0, y: 0.6, z: 0 },
                size: { x: 1.35, y: 1.15, z: 1.25 },
            },
            {
                shape: "noiserock",
                material: "stein",
                position: { x: 0.7, y: 0.3, z: 0.35 },
                size: { x: 0.6, y: 0.5, z: 0.55 },
                rotation: { x: 0.2, y: 0.5, z: 0.15 },
            },
        ];
        // Damm: Stein-Wall quer zum Fluss (~8 × 1.2 × 3 m), staut den See-Spiegel auf.
        // `_terrainMacroSurfaceY` liest ihn als zusätzliche Surface-Höhe → die Hydrosphäre sieht Land.
        const dammParts = [
            {
                shape: "box",
                material: "stein",
                position: { x: 0, y: 1.5, z: 0 },
                size: { x: 8.0, y: 3.0, z: 1.2 },
            },
        ];
        // kristall_geode: kleiner quarz-Matrix-Nub (Tags + Fuß) + facettierte Prisma-Spitzen (`crystalPoint` →
        // `phyto-core.buildCrystalPointGeometry`) — dieselbe Quelle wie der Worldgen-Pool `_crystalVariant`.
        // TAG-NEUTRAL: `crystalPoint` aktiviert BIT-IDENTISCH zu `octahedron` (FORM_TAG_ACTIVATION) → Tags
        // bleiben { dichte 1.95, magieleitung 2.55, resoniert 2.7 } (checkBandArchAffinityStability).
        const kristallGeodeParts = [
            // das quarz-BETT: ein kleiner, flacher Matrix-Nub (sphere nutzt nur size.x → immer
            // rund, darum KLEIN halten, sonst dominiert der Ball [§11]); trägt Fuß + Tags.
            {
                shape: "sphere",
                material: "quarz",
                color: 0x86bccf,
                position: { x: 0, y: 0.22, z: 0 },
                size: { x: 1.5, y: 0.9, z: 1.5 },
                opacity: 0.78,
            },
            // die dominante Zepter-Spitze (mittig, aufragend).
            {
                shape: "crystalPoint",
                material: "quarz",
                color: 0x9fd6e8,
                position: { x: 0, y: 1.55, z: 0 },
                size: { x: 0.5, y: 2.7, z: 0.5 },
                facets: 6,
                termFrac: 0.34,
                opacity: 0.86,
            },
            // wurzelnde Begleiter-Prismen (leicht geneigt, verschiedene Höhen → Druse).
            {
                shape: "crystalPoint",
                material: "quarz",
                color: 0x9fd6e8,
                position: { x: 0.62, y: 0.95, z: 0.28 },
                size: { x: 0.34, y: 1.5, z: 0.34 },
                rotation: { x: 0.26, y: 0.5, z: 0.16 },
                facets: 6,
                termFrac: 0.36,
                opacity: 0.86,
            },
            {
                shape: "crystalPoint",
                material: "quarz",
                color: 0x9fd6e8,
                position: { x: -0.5, y: 0.85, z: -0.55 },
                size: { x: 0.3, y: 1.25, z: 0.3 },
                rotation: { x: -0.22, y: -0.35, z: -0.14 },
                facets: 6,
                termFrac: 0.38,
                opacity: 0.86,
            },
        ];
        // DIE FEUERSTELLE (Architektur-Welle 05.10.): die Gestalt baut das Gesetzbuch (fachwerk `feuerstelle`, über die
        // studioGestalt-Zeile unten) — diese Parts sind ihre unsichtbare SUBSTANZ: der Steinring als niedriger Blocker
        // (30 cm, man steigt hinüber) und der Glut-Kern. Form und Stoff wie zuvor (Zylinder Stein · Kugel Glut): die
        // Tags sind größen-unabhängig (computeCompoundTags), die Affinität und damit jeder Ort im Glut-Feld bleibt.
        const glutbrunnenParts = [
            {
                shape: "cylinder",
                material: "stein",
                position: { x: 0, y: 0.15, z: 0 },
                size: { x: 1.4, y: 0.3, z: 1.4 },
                segments: 12,
            },
            {
                shape: "sphere",
                material: "glut",
                position: { x: 0, y: 0.18, z: 0 },
                size: { x: 0.7, y: 0.36, z: 0.7 },
                opacity: 0.75,
            },
        ];

        // ### Felsformationen ###
        // felsbogen: Trilithon (2 Pfeiler + Sturz) = Überhang ohne Voxel — die Per-Part-Kollision
        // (entry.blockerAABBs) lässt zwischen den Pfeilern eine begehbare Lücke. Die Kollisions-Teile
        // bleiben achsen-parallel und an Position/Größe fix; Deko nur tag-neutral (stein unter dem box-
        // dichte-MAX → {dichte 2.55}, checkBandArchAffinityStability), sonst verschiebt sich der Spawn-Ort.
        const felsbogenParts = [
            // Pfeiler-Sockel links (verwittert breiterer Fuß — Deko, octahedron-
            // frei, box-dichte 3 = bestehender MAX → tag-neutral).
            {
                shape: "box",
                material: "stein",
                position: { x: -2.6, y: 0.5, z: 0 },
                size: { x: 2.4, y: 1.0, z: 2.5 },
                rotation: { x: 0, y: 0.05, z: 0 },
            },
            // Pfeiler links (KOLLISION — unverändert)
            {
                shape: "box",
                material: "stein",
                position: { x: -2.6, y: 2.5, z: 0 },
                size: { x: 1.8, y: 5, z: 2.0 },
            },
            // Pfeiler-Sockel rechts
            {
                shape: "box",
                material: "stein",
                position: { x: 2.6, y: 0.5, z: 0 },
                size: { x: 2.4, y: 1.0, z: 2.5 },
                rotation: { x: 0, y: -0.04, z: 0 },
            },
            // Pfeiler rechts (KOLLISION — unverändert)
            {
                shape: "box",
                material: "stein",
                position: { x: 2.6, y: 2.5, z: 0 },
                size: { x: 1.8, y: 5, z: 2.0 },
            },
            // Der Sturz (KOLLISION — unverändert, Unterkante y=4.9, Durchgang frei)
            {
                shape: "box",
                material: "stein",
                position: { x: 0, y: 5.7, z: 0 },
                size: { x: 8.4, y: 1.6, z: 2.2 },
            },
            // Schlussstein (Keystone) — sitzt OBEN auf dem Sturz-Scheitel, mittig.
            {
                shape: "box",
                material: "stein",
                position: { x: 0, y: 6.7, z: 0 },
                size: { x: 1.6, y: 1.2, z: 2.4 },
                rotation: { x: 0, y: 0, z: 0.04 },
            },
            // Verwitterte Fels-Aufsätze (asymmetrisch, brechen die Tür-Rahmen-
            // Silhouette auf; sitzen oben, berühren die Durchgang-Lücke nicht).
            {
                shape: "octahedron",
                material: "stein",
                position: { x: 2.2, y: 7.0, z: 0.2 },
                size: { x: 1.6, y: 1.4, z: 1.6 },
                rotation: { x: 0.2, y: 0.5, z: 0.15 },
            },
            {
                shape: "octahedron",
                material: "stein",
                position: { x: -2.4, y: 6.9, z: -0.3 },
                size: { x: 1.3, y: 1.1, z: 1.3 },
                rotation: { x: -0.15, y: -0.4, z: 0.2 },
            },
        ];
        // felsturm: EISEN-Mast (stromleitung 0.85 → `broadcasting`-Affordanz): als Relais in 18 m eines
        // `radiating`-Strahlers verlängert er dessen Resonanz-Reichweite bis 2× (_tickRadiatingAffordances).
        // Tragende Segmente achs-zentriert (x=z=0) → Spreizung 0 → `_isMoveable` strukturell unmöglich,
        // obwohl eisen den Antrieb füllt; y-axial für die broadcasting-Ausrichtung. dichte 1.8 = Baseline.
        const felsturmParts = [
            // Geschmiedeter Eisen-Mast: ein klarer, sich verjüngender vertikaler
            // Stapel (Basis → Spitze), achs-zentriert (x=z=0 → schmale Säule, kein
            // Fahrzeug; y-axial → sendet). Die Absatz-Ringe (Kragen) geben Rhythmus.
            {
                shape: "cylinder",
                material: "eisen",
                position: { x: 0, y: 3, z: 0 },
                size: { x: 4.4, y: 6, z: 4.4 },
                segments: 10,
            },
            // Kragen-Ring 1 (Übergang Basis → Mitte)
            {
                shape: "cylinder",
                material: "eisen",
                position: { x: 0, y: 6.2, z: 0 },
                size: { x: 3.8, y: 0.5, z: 3.8 },
                segments: 10,
            },
            // Mittel-Segment
            {
                shape: "cylinder",
                material: "eisen",
                position: { x: 0, y: 8.4, z: 0 },
                size: { x: 3.0, y: 5, z: 3.0 },
                segments: 9,
            },
            // Kragen-Ring 2 (Übergang Mitte → oben)
            {
                shape: "cylinder",
                material: "eisen",
                position: { x: 0, y: 10.7, z: 0 },
                size: { x: 2.5, y: 0.4, z: 2.5 },
                segments: 9,
            },
            // Oberes Segment
            {
                shape: "cylinder",
                material: "eisen",
                position: { x: 0, y: 12.3, z: 0 },
                size: { x: 1.9, y: 3, z: 1.9 },
                segments: 8,
            },
            // Spitze (die sendende Nadel)
            {
                shape: "cone",
                material: "eisen",
                position: { x: 0, y: 15.3, z: 0 },
                size: { x: 1.7, y: 3, z: 1.7 },
                segments: 8,
            },
        ];

        // ### Welt-Werkstatt-Architekturen ###
        // Eine Welt-Werkstatt je Nicht-Default-Domain (role="workshop-station"); die Domäne EMERGIERT aus der
        // Substanz (_computeWorkshopDomain). confirmBuild/FERTIGEN eines domain-Bauplans verlangt im
        // pfad-Modus eine passende Werkstatt in WORKSHOP_PROXIMITY_M; architecture-Baupläne brauchen keine.
        const esseParts = this._buildForgeParts({});
        // V17.77 — die MEISTER-Esse: dieselbe Schmiede-Grammatik mit EISEN-Körper (dichter + härter
        // → feinere Toleranzen, höherer Präzisions-Cap). Die Glut lodert heißer (emissiv↑).
        const esseMeisterParts = this._buildForgeParts({ master: true });
        const brennkolbenParts = [
            // Holz-Untersatz
            {
                shape: "cylinder",
                material: "holz",
                position: { x: 0, y: 0.3, z: 0 },
                size: { x: 1.4, y: 0.6, z: 1.4 },
            },
            // Quarz-Kolben (durchsichtig) — sitzt auf dem Untersatz (bei y 1,2 schwebte er 0,1 m darüber: der Lastpfad brach)
            {
                shape: "sphere",
                material: "quarz",
                position: { x: 0, y: 1.1, z: 0 },
                size: { x: 1.0, y: 1.0, z: 1.0 },
                opacity: 0.55,
            },
            // Steinhals (Trichter)
            {
                shape: "cone",
                material: "stein",
                position: { x: 0, y: 2.0, z: 0 },
                size: { x: 0.6, y: 0.8, z: 0.6 },
            },
        ];
        const webstuhlParts = [
            // Holz-Pfosten links + rechts
            {
                shape: "cylinder",
                material: "holz",
                position: { x: -1.1, y: 1.2, z: 0 },
                size: { x: 0.2, y: 2.4, z: 0.2 },
            },
            {
                shape: "cylinder",
                material: "holz",
                position: { x: 1.1, y: 1.2, z: 0 },
                size: { x: 0.2, y: 2.4, z: 0.2 },
            },
            // Quer-Balken oben + unten (Leder-bespannt, deshalb leder als Material)
            {
                shape: "box",
                material: "leder",
                position: { x: 0, y: 2.2, z: 0 },
                size: { x: 2.4, y: 0.18, z: 0.3 },
            },
            {
                shape: "box",
                material: "leder",
                position: { x: 0, y: 0.4, z: 0 },
                size: { x: 2.4, y: 0.18, z: 0.3 },
            },
        ];
        const seelenstein_altarParts = [
            // Stein-Sockel (rund)
            {
                shape: "cylinder",
                material: "stein",
                position: { x: 0, y: 0.4, z: 0 },
                size: { x: 1.6, y: 0.8, z: 1.6 },
                segments: 8,
            },
            // Quarz-Helix als Seelen-Kanal
            {
                shape: "helix",
                material: "quarz",
                position: { x: 0, y: 1.4, z: 0 },
                size: { x: 0.5, y: 1.2, z: 4 }, // size.x=Radius, size.y=Höhe, size.z=Windungen
                opacity: 0.7,
            },
            // Knochen-Kranz auf dem Sockel
            {
                shape: "torus",
                material: "knochen",
                position: { x: 0, y: 0.95, z: 0 },
                size: { x: 1.2, y: 0.18, z: 1.2 },
            },
        ];
        const drehbankParts = [
            // Holz-Tisch
            {
                shape: "box",
                material: "holz",
                position: { x: 0, y: 0.7, z: 0 },
                size: { x: 2.6, y: 0.2, z: 1.0 },
            },
            // Tischbeine (4 Stück)
            ...[
                { x: -1.1, z: -0.4 },
                { x: 1.1, z: -0.4 },
                { x: -1.1, z: 0.4 },
                { x: 1.1, z: 0.4 },
            ].map((p) => ({
                shape: "cylinder",
                material: "holz",
                position: { x: p.x, y: 0.3, z: p.z },
                size: { x: 0.14, y: 0.6, z: 0.14 },
            })),
            // Eisen-Spindel quer auf dem Tisch
            {
                shape: "cylinder",
                material: "eisen",
                position: { x: 0, y: 0.95, z: 0 },
                size: { x: 0.16, y: 2.0, z: 0.16 },
                rotation: { x: 0, y: 0, z: Math.PI / 2 },
            },
            // Eisen-Spannfutter (links)
            {
                shape: "cylinder",
                material: "eisen",
                position: { x: -1.0, y: 0.95, z: 0 },
                size: { x: 0.3, y: 0.18, z: 0.3 },
                rotation: { x: 0, y: 0, z: Math.PI / 2 },
            },
        ];

        // Welt-Portal: geerdetes Runen-Tor — Stein-Ring + Quarz-Membran (transparent + magieleitend →
        // durchscheinend-arkan) + Sockel + zwei Pfeiler + Runen-Glyphen.
        const weltPortalParts = [
            // der STEIN-RING (Tor-Rahmen) + die arkane QUARZ-MEMBRAN.
            { shape: "torus", material: "stein", position: { x: 0, y: 2.5, z: 0 }, size: { x: 3.4, y: 3.4, z: 3.4 } },
            {
                shape: "cylinder",
                material: "quarz",
                color: 0x9fd6e8,
                opacity: 0.5,
                position: { x: 0, y: 2.5, z: 0 },
                size: { x: 2.6, y: 0.16, z: 2.6 },
                rotation: { x: Math.PI / 2, y: 0, z: 0 },
            },
            // BASIS-Sockel + zwei Pfeiler → das Tor steht auf dem Boden (Lastpfad geschlossen).
            { shape: "box", material: "stein", position: { x: 0, y: 0.2, z: 0 }, size: { x: 4.2, y: 0.4, z: 1.5 } },
            { shape: "box", material: "stein", position: { x: -1.55, y: 1.3, z: 0 }, size: { x: 0.5, y: 2.4, z: 0.6 } },
            { shape: "box", material: "stein", position: { x: 1.55, y: 1.3, z: 0 }, size: { x: 0.5, y: 2.4, z: 0.6 } },
            // RUNEN-Glyphen (quarz octahedron) gleichmäßig um den Ring.
            ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                const a = (i / 8) * Math.PI * 2 + 0.2;
                const rr = 2.05; // auf dem AUSSEN-Rand des Torus-Wulstes (sichtbar, nicht eingebettet)
                return {
                    shape: "octahedron",
                    material: "quarz",
                    color: 0x9fd6e8,
                    position: { x: Math.cos(a) * rr, y: 2.5 + Math.sin(a) * rr, z: 0 },
                    size: { x: 0.34, y: 0.34, z: 0.34 },
                };
            }),
        ];

        // W12 Phase 2 — Strom-Welt-Portal: ein Quarz-Ring (Crystalline Tor,
        // sichtbar abgesetzt vom Stein-Ring des welt_portal). Führt in die
        // three-fluid-fx-Sub-Welt (worlds/fluid/).
        const weltStromParts = [
            {
                shape: "torus",
                material: "quarz",
                position: { x: 0, y: 2.2, z: 0 },
                size: { x: 3.4, y: 3.4, z: 3.4 },
            },
            {
                shape: "cylinder",
                material: "quarz",
                position: { x: 0, y: 2.2, z: 0 },
                size: { x: 2.6, y: 0.16, z: 2.6 },
                rotation: { x: Math.PI / 2, y: 0, z: 0 },
            },
        ];

        // Terrain-Portal (heute: Phytogenesis & Lithos) — ein Quarz-Ring
        // zur fremden Morphologie-Labor-Welt (worlds/terrain/).
        const weltTerrainParts = [
            {
                shape: "torus",
                material: "quarz",
                position: { x: 0, y: 2.2, z: 0 },
                size: { x: 3.6, y: 3.6, z: 3.6 },
            },
            {
                shape: "cylinder",
                material: "quarz",
                position: { x: 0, y: 2.2, z: 0 },
                size: { x: 2.8, y: 0.16, z: 2.8 },
                rotation: { x: Math.PI / 2, y: 0, z: 0 },
            },
        ];

        // Garage-Portal (08.07.2026) — ANATOMIE · FAHRZEUG: ein eiserner
        // Rad-Reif (Reif + Nabe) mit Quarz-Scheibe als Tor-Fläche — das
        // Fahrzeug-Motiv, unverwechselbar neben den Quarz-Ringen.
        const weltGarageParts = [
            {
                shape: "torus",
                material: "eisen",
                position: { x: 0, y: 2.0, z: 0 },
                size: { x: 3.2, y: 3.2, z: 3.2 },
            },
            {
                shape: "cylinder",
                material: "eisen",
                position: { x: 0, y: 2.0, z: 0 },
                size: { x: 0.55, y: 0.5, z: 0.55 },
                rotation: { x: Math.PI / 2, y: 0, z: 0 },
            },
            {
                shape: "cylinder",
                material: "quarz",
                position: { x: 0, y: 2.0, z: 0 },
                size: { x: 2.5, y: 0.14, z: 2.5 },
                rotation: { x: Math.PI / 2, y: 0, z: 0 },
            },
        ];

        // Portale-Portal (08.07.2026) — PORTA: ein steinerner Torbogen
        // (zwei Pfeiler + Sturz) mit Quarz-Scheibe — das Tor-Labor trägt
        // selbst die älteste Tor-Form, den Architrav.
        const weltPortaleParts = [
            {
                shape: "box",
                material: "stein",
                position: { x: -1.7, y: 1.6, z: 0 },
                size: { x: 0.6, y: 3.2, z: 0.6 },
            },
            {
                shape: "box",
                material: "stein",
                position: { x: 1.7, y: 1.6, z: 0 },
                size: { x: 0.6, y: 3.2, z: 0.6 },
            },
            {
                shape: "box",
                material: "stein",
                position: { x: 0, y: 3.45, z: 0 },
                size: { x: 4.0, y: 0.5, z: 0.6 },
            },
            {
                shape: "cylinder",
                material: "quarz",
                position: { x: 0, y: 1.7, z: 0 },
                size: { x: 2.6, y: 0.14, z: 2.6 },
                rotation: { x: Math.PI / 2, y: 0, z: 0 },
            },
        ];

        // Schmiede-Portal: zwei Stein-Esse-Pfeiler unter eisernem Traversen-Balken + Amboss.
        // Reines stein+eisen (affinitäts-sicher, Rolle manuell portal); Render-Gestalt via studioGestalt.
        const weltSchmiedeParts = [
            {
                shape: "box",
                material: "stein",
                position: { x: -1.6, y: 1.5, z: 0 },
                size: { x: 0.7, y: 3.0, z: 0.7 },
            },
            {
                shape: "box",
                material: "stein",
                position: { x: 1.6, y: 1.5, z: 0 },
                size: { x: 0.7, y: 3.0, z: 0.7 },
            },
            {
                shape: "box",
                material: "eisen",
                position: { x: 0, y: 3.25, z: 0 },
                size: { x: 4.0, y: 0.5, z: 0.6 },
            },
            {
                shape: "box",
                material: "stein",
                position: { x: 0.9, y: 0.2, z: 1.1 },
                size: { x: 0.8, y: 0.4, z: 0.55 },
            },
            {
                shape: "box",
                material: "eisen",
                position: { x: 0.9, y: 0.62, z: 1.1 },
                size: { x: 0.7, y: 0.45, z: 0.4 },
            },
        ];

        // Fachwerk-Portal: zwei Holz-Ständer unter vorkragendem Rähm, steinerne Schwelle. Reines holz+stein
        // (affinitäts-sicher, Rolle manuell portal); Render-Gestalt via studioGestalt (porta "ruine").
        const weltFachwerkParts = [
            {
                shape: "box",
                material: "stein",
                position: { x: 0, y: 0.2, z: 0 },
                size: { x: 4.2, y: 0.4, z: 0.9 },
            },
            {
                shape: "box",
                material: "holz",
                position: { x: -1.55, y: 1.75, z: 0 },
                size: { x: 0.45, y: 2.7, z: 0.45 },
            },
            {
                shape: "box",
                material: "holz",
                position: { x: 1.55, y: 1.75, z: 0 },
                size: { x: 0.45, y: 2.7, z: 0.45 },
            },
            {
                shape: "box",
                material: "holz",
                position: { x: 0, y: 3.35, z: 0 },
                size: { x: 4.4, y: 0.5, z: 0.7 },
            },
            {
                shape: "box",
                material: "holz",
                position: { x: -0.9, y: 2.5, z: 0.05 },
                size: { x: 0.3, y: 1.4, z: 0.3 },
                rotation: { x: 0, y: 0, z: Math.PI / 5 },
            },
            {
                shape: "box",
                material: "holz",
                position: { x: 0.9, y: 2.5, z: 0.05 },
                size: { x: 0.3, y: 1.4, z: 0.3 },
                rotation: { x: 0, y: 0, z: -Math.PI / 5 },
            },
        ];

        // Klang-Portal (Lyra): Stein-Sockel, zwei Holz-Arme, Joch, drei Quarz-Saiten — die unsichtbare SUBSTANZ (Tags · Blocker ·
        // E-Trigger) unter der porta-Gestalt `lyra` (studioGestalt unten, w4-tore-teile: die Leier als Wort des Vokabulars).
        const weltKlangParts = [
            {
                shape: "box",
                material: "stein",
                position: { x: 0, y: 0.2, z: 0 },
                size: { x: 3.6, y: 0.4, z: 0.9 },
            },
            {
                shape: "box",
                material: "holz",
                position: { x: -1.3, y: 1.9, z: 0 },
                size: { x: 0.35, y: 3.0, z: 0.35 },
                rotation: { x: 0, y: 0, z: 0.14 },
            },
            {
                shape: "box",
                material: "holz",
                position: { x: 1.3, y: 1.9, z: 0 },
                size: { x: 0.35, y: 3.0, z: 0.35 },
                rotation: { x: 0, y: 0, z: -0.14 },
            },
            {
                shape: "box",
                material: "holz",
                position: { x: 0, y: 3.5, z: 0 },
                size: { x: 3.4, y: 0.4, z: 0.5 },
            },
            {
                shape: "cylinder",
                material: "quarz",
                position: { x: -0.7, y: 1.9, z: 0 },
                size: { x: 0.07, y: 2.9, z: 0.07 },
            },
            {
                shape: "cylinder",
                material: "quarz",
                position: { x: 0, y: 1.9, z: 0 },
                size: { x: 0.07, y: 2.9, z: 0.07 },
            },
            {
                shape: "cylinder",
                material: "quarz",
                position: { x: 0.7, y: 1.9, z: 0 },
                size: { x: 0.07, y: 2.9, z: 0.07 },
            },
        ];

        // Körperstudio-Portal (Nachlese-Welle) — DER VITRUV-RAHMEN: Stein-Sockel, zwei Holz-Pfosten, Quarz-Kreis — die unsichtbare
        // SUBSTANZ unter der porta-Gestalt `vitruv` (Kreis und Quadrat in Bronze, der Mensch als Relief im Scheitel).
        const weltKoerperParts = [
            {
                shape: "box",
                material: "stein",
                position: { x: 0, y: 0.2, z: 0 },
                size: { x: 3.8, y: 0.4, z: 0.9 },
            },
            {
                shape: "box",
                material: "holz",
                position: { x: -1.5, y: 1.7, z: 0 },
                size: { x: 0.4, y: 2.6, z: 0.4 },
            },
            {
                shape: "box",
                material: "holz",
                position: { x: 1.5, y: 1.7, z: 0 },
                size: { x: 0.4, y: 2.6, z: 0.4 },
            },
            {
                shape: "torus",
                material: "quarz",
                position: { x: 0, y: 2.1, z: 0 },
                size: { x: 2.6, y: 2.6, z: 2.6 },
            },
            {
                shape: "box",
                material: "holz",
                position: { x: 0, y: 3.2, z: 0 },
                size: { x: 3.6, y: 0.4, z: 0.5 },
            },
        ];

        // Tetrapoda-Portal (Nachlese-Welle) — DAS TIER-TOR: vier Holz-Beine unter einem Rückgrat-Balken + Kopf-Kugel — die
        // unsichtbare SUBSTANZ unter der porta-Gestalt `tiertor` (der Bogen aus Knochen, im Scheitel der Schädel mit dem Geweih).
        const weltTetrapodaParts = [
            {
                shape: "box",
                material: "stein",
                position: { x: 0, y: 0.2, z: 0 },
                size: { x: 4.0, y: 0.4, z: 1.6 },
            },
            {
                shape: "cylinder",
                material: "holz",
                position: { x: -1.5, y: 1.5, z: -0.5 },
                size: { x: 0.3, y: 2.2, z: 0.3 },
            },
            {
                shape: "cylinder",
                material: "holz",
                position: { x: 1.5, y: 1.5, z: -0.5 },
                size: { x: 0.3, y: 2.2, z: 0.3 },
            },
            {
                shape: "cylinder",
                material: "holz",
                position: { x: -1.5, y: 1.5, z: 0.5 },
                size: { x: 0.3, y: 2.2, z: 0.3 },
            },
            {
                shape: "cylinder",
                material: "holz",
                position: { x: 1.5, y: 1.5, z: 0.5 },
                size: { x: 0.3, y: 2.2, z: 0.3 },
            },
            {
                shape: "box",
                material: "holz",
                position: { x: 0, y: 2.8, z: 0 },
                size: { x: 4.2, y: 0.5, z: 1.2 },
            },
            {
                shape: "sphere",
                material: "holz",
                position: { x: 2.3, y: 3.1, z: 0 },
                size: { x: 0.7, y: 0.7, z: 0.7 },
            },
        ];

        // BIBLIOTHEK: ein craftbarer Beispiel-Bauplan je Mach-Akt (forgeBlueprint/forgeArmor/brewConsumable/
        // forgeAvatar). Built-ins überspringen `_refreshBlueprintRoleEmergent` → `role` MUSS hier deklariert
        // sein (Override nur bei Intent-Zwillingen wie Rüstung vs. Bauwerk); Geräte bleiben rollenlos, ihre
        // Fähigkeit emergiert aus der Form. KEIN `instanced` — keine `_vegetationSampleSpawn`-Kandidaten.

        // Keine geraet_spitzhacke/geraet_schwert-Baupläne: die klinge_-Gattungen des Schmiede-Labs sind die
        // Werkzeuge/Klingen; ihre Judge-Substanz lebt in AnazhRealm.KIND_SUBSTANCE.

        // RÜSTUNG + TRANK sind dedizierte Genome (`_armorVariant` / `_potionVariant`); role:"armor"
        // deklariert, weil Rüstung vs. Bauwerk Substanz-Zwillinge sind (Unterscheidung = Intent). Wagen =
        // Substanz-Daten (KIND_SUBSTANCE.fahrzeug_wagen); das Holzross gießt _holzrossParts aus
        // _creatureSkeleton (REITTIER_SKELETON_G).

        // BUILT-IN-KÖRPER als role:soul-Blueprints in der Bibliothek (gelistet über den role-Filter).
        // EINE Quelle: playerSoulDefs — hier nur tief geklont, weil Bauplan-Klone editierbar sein müssen.
        const builtinBodyBlueprints = {};
        try {
            const souls = this.playerSoulDefs || {};
            for (const key of Object.keys(souls)) {
                const def = souls[key];
                if (!def || !Array.isArray(def.bodyParts) || !def.bodyParts.length) continue;
                const name = `koerper_${key}`;
                builtinBodyBlueprints[name] = {
                    name,
                    etikett: ["wesen.koerper", { name: def.etikett || def.label || key }],
                    builtIn: true,
                    role: "soul",
                    roleManual: true,
                    parts: JSON.parse(JSON.stringify(def.bodyParts)),
                };
            }
        } catch (_e) {
            /* defensiv — ohne Körper-Saat bleibt der Katalog heil */
        }
        // Die Studio-Gattungen (TETRAPODA_SOUL_MAP — Hirsch · Wolf · Fuchs · Bär) als tragbare Körper-Baupläne
        // über den GENERISCHEN embody-Pfad (liest nur role + parts, kein koerper_-Sonderleser). Die frozen
        // bodyParts sind die Substanz-Wahrheit; die Gattungs-Dials formen die Welt-Instanz.
        try {
            const CS = AnazhRealm.CREATURE_SOULS;
            for (const key of Object.keys(CS)) {
                const cs = CS[key];
                if (!cs || !AnazhRealm.TETRAPODA_SOUL_MAP[key] || !Array.isArray(cs.bodyParts) || !cs.bodyParts.length)
                    continue;
                const name = `koerper_${key}`;
                if (builtinBodyBlueprints[name]) continue;
                builtinBodyBlueprints[name] = {
                    name,
                    etikett: ["wesen.koerper", { name: [cs.label] }],
                    builtIn: true,
                    role: "soul",
                    roleManual: true,
                    parts: JSON.parse(JSON.stringify(cs.bodyParts)),
                };
            }
        } catch (_e) {
            /* defensiv — ohne Tier-Körper-Saat bleibt der Katalog heil */
        }

        // W12 Phase 2 — portalMeta aus der Welt-Registry (eine Quelle der
        // Wahrheit; je Bauplan eine eigene dsl-Kopie).
        const portalTo = (id) => {
            const w = AnazhRealm.WORLD_REGISTRY[id];
            const meta = { world: w.world, label: w.label, dsl: w.dsl.slice() };
            if (w.trust) meta.trust = w.trust;
            return meta;
        };

        // FELS-GENOM: Pool gewürfelter Fels-Formationen (Brocken/Stapel/Nadel/Geröll), die der Scatter NACH
        // dem stein_block-Affinitäts-Sieg seed-deterministisch wählt (`_rockVariant`). Tag-frozen
        // (noiserock+stein = stein_block-Tags, kein Affinitäts-Shift); persistiert trivial als Built-in.
        // DIE FORMATIONEN DER WELT (Welle saat-argument): Fels und Kristall wachsen aus der Saat der WELT, beim ersten Leser und im
        // Gedächtnis der Saat (`_saatJe`) — Teile und Form-Klasse lesen je Zugriff die Saat von jetzt und fallen mit ihr. Bis hier
        // wuchsen sie im Konstruktor, wo die Welt noch keine Saat trägt: jede Welt stand auf den Felsen der Eingangs-Welt.
        const formation = (bp, art, i) => {
            // der Name im Gedächtnis der Saat — gefügt, nie als Vorlage `bau.${…}`: die liest gate:sprache als Familie der Text-Tafel
            const name = "bau." + art + ":" + i;
            const je = () =>
                AnazhRealm._saatJe(this, name, (s) => {
                    const parts =
                        art === "fels"
                            ? this._rockVariant(`${s}-fels-${i}`)
                            : this._crystalVariant(`${s}-kristall-${i}`);
                    const form = this._lastLandmarkForm; // der Seiten-Kanal des Wuchses (T-FULLSTACK)
                    this._teileGrund(parts); // Material und Kette wie jedes Built-in (der Konstruktor geht ein wachsendes Feld nie)
                    for (const p of parts) AnazhRealm._etikett(p);
                    return { parts, form };
                });
            for (const [k, f] of [
                ["parts", "parts"],
                ["_formClass", "form"],
            ])
                Object.defineProperty(bp, k, { get: () => je()[f], enumerable: true, configurable: true });
            return bp;
        };
        const landmarkVariants = {};
        for (let i = 0; i < AnazhRealm.ROCK_VARIANTS; i++) {
            const key = `fels_var${i}`;
            landmarkVariants[key] = formation(
                {
                    name: key,
                    etikett: ["bau.felsformation"],
                    builtIn: true,
                    instanced: true,
                    // ABSCHIED DER ALT-DOPPEL — Studio-Pendant sediment/findling/zacken/geroell
                    // (via _formClass, diag-v1-resolve): Scatter nutzt sie weiter, kein Katalog-Auftritt.
                    donorOnly: true,
                    _altDoppel: "rock (_formClass)",
                },
                "fels",
                i
            ); // parts und _formClass (T-FULLSTACK: der Scatter wählt die Form nach dem Feld) wachsen am Leser
        }
        // wahrerwuchs §4.3 S4 — DAS KRISTALL-GENOM (Habitus/Größe/Facetten, quarz, tag-frozen
        // zu kristall_geode). Dieselbe Pool-Mechanik wie der Fels. (Das Glut-Genom fiel 05.10.: die Feuerstelle trägt
        // ihre Gestalten im Gesetzbuch, `glutbrunnen` streut ohne Pool.)
        for (let i = 0; i < AnazhRealm.CRYSTAL_VARIANTS; i++) {
            const key = `kristall_var${i}`;
            landmarkVariants[key] = formation(
                {
                    name: key,
                    etikett: ["bau.kristall-formation"],
                    builtIn: true,
                    instanced: true,
                    // ABSCHIED DER ALT-DOPPEL — Studio-Pendant: das EINE kristalle-Rezept.
                    donorOnly: true,
                    _altDoppel: "kristalle",
                },
                "kristall",
                i
            );
        }

        // DIE SECHS BAUM-ARTEN als Built-in-Identität (EINE Baum-Quelle): ~6 Subsysteme keyen auf den NAMEN
        // (Crafting-Kosten · Archetyp-Bank · Instancing · HISM-Tint · Tag-Wand · Worldgen · spawn_tree).
        // Form aus dem GESETZ (`_growTreeBlueprintRich` → treeParams der Art); nur holz+laub → tag-neutral über alle Arten.
        // Skeleton + _isMerged tragen den Skeleton-Mesh-Renderpfad (2 Leaves: Rinde + Foliage).
        const treeSpeciesBlueprints = {};
        const TREE_SPECIES = [
            ["baum_eiche", "bau.eiche"],
            ["baum_kiefer", "bau.kiefer"],
            ["baum_birke", "bau.birke"],
            ["baum_erle", "bau.erle"],
            ["baum_buche", "bau.buche"],
            ["baum_tanne", "bau.tanne"],
            ["baum_mammut", "bau.mammutbaum"], // die Mammut-Nische des Wald-Generators (04.10., vorher als baum_buche)
        ];
        // DER WUCHS AM ERSTEN LESER (w16-lade-atem, ankunft.K5): die Gestalt einer Art wächst, wenn einer ihre Teile oder ihr
        // Skelett liest — nie im Konstruktor. Bis hier wuchsen alle sieben im Init-Task vor der ersten Zeichnung (headless kalt
        // `_defaultBlueprints` 118–260 ms Haupt-Faden, in der längsten Aufgabe des Boots), auch die, die keine Sitzung liest.
        // Der Wuchs ist derselbe Bit für Bit: fester kanonischer Seed und das Rausch-Feld des Konstruktors (`rausch`, gestellt hier,
        // vor jeder Welt — der Wuchs liest es über `_wuchsRausch`, auch wenn die Welt ihre eigene Grammatik schon trägt);
        // BEWUSST SAAT-FREI (Welle saat-argument): die sieben Built-ins sind die Identität der Art in JEDER Welt (Katalog, Kosten,
        // Archetyp-Bank keyen auf sie) — sie wachsen aus der Saat der Eingangs-Welt, nie aus der Saat der Welt;
        // Instanz-Varianz im Worldgen über scale/yaw/tint. Der erste Leser schreibt `parts` und `_skeleton` als Werte zurück
        // (Material, Kette und Etikett wie jedes Built-in); ein Wuchs, der wirft oder keine Gestalt trägt, bricht laut.
        const rausch = new SimplexNoise(globalThis.__samenCore.EINGANG + "-veg-grammatik");
        // die Arten, deren Wuchs noch auf seinen Leser wartet (Art → Same): die Saat bestellt ihr Skelett beim Wald-Faden, bevor
        // ihre Affinität sie liest (`_wuchsFehlt`) — der Haupt-Faden setzt dann nur noch zusammen
        const offen = (this._builtinWuchsOffen = new Map());
        const alsWert = (bp, k, value) =>
            Object.defineProperty(bp, k, { value, writable: true, enumerable: true, configurable: true });
        const wuchsAmLeser = (bp, species) => {
            let w = null;
            offen.set(species, `builtin-${species}-v1`);
            const wachse = () => {
                if (w) return w;
                offen.delete(species);
                const welt = this._wuchsRausch;
                this._wuchsRausch = rausch;
                let parts = null;
                try {
                    parts = this._growTreeBlueprintRich(species, `builtin-${species}-v1`); // das Skelett aus dem Vorrat, wenn bestellt
                } catch (e) {
                    this._bruchMelden(`BAUM-BUILTIN ${species}: der Wuchs warf (${(e && e.message) || e})`, e);
                } finally {
                    this._wuchsRausch = welt;
                }
                this._wuchsVerbraucht(species, `builtin-${species}-v1`); // sein Wuchs im Vorrat hat keinen Leser mehr
                const sk = this._lastTreeSkeleton;
                this._lastTreeSkeleton = null; // der Seiten-Kanal des Wuchses
                if (!Array.isArray(parts) || parts.length < 2)
                    this._bruchMelden(`BAUM-BUILTIN ${species}: keine Gestalt (${parts ? parts.length : 0} Teile)`);
                if (!Array.isArray(parts)) parts = [];
                this._teileGrund(parts); // Material und Kette jedes Teils wie jedes Built-in (der Konstruktor)
                for (const p of parts) AnazhRealm._etikett(p); // der Name jedes Teils (`_etikett` geht den Wuchs nie)
                w = { parts, _skeleton: sk && Array.isArray(sk.branches) ? sk : null };
                for (const k in w) alsWert(bp, k, w[k]);
                return w;
            };
            for (const k of ["parts", "_skeleton"])
                Object.defineProperty(bp, k, {
                    get: () => wachse()[k],
                    set: (v) => {
                        wachse();
                        alsWert(bp, k, v);
                    },
                    enumerable: true,
                    configurable: true,
                });
            return bp;
        };
        for (const [species, label] of TREE_SPECIES) {
            if (!this._phytoArt(species)) continue;
            treeSpeciesBlueprints[species] = wuchsAmLeser(
                {
                    name: species,
                    etikett: [label],
                    builtIn: true,
                    instanced: true,
                    // KEIN roleManual-Pflaster: das geschärfte Seelen-Gesetz (livingBody liest
                    // lebendig NUR über beseelte Substanz, nicht holz+laub) lässt den Baum
                    // emergent auf architecture fallen — die Rolle wächst aus der Wahrheit.
                    _grownSpecies: species,
                    _isMerged: true,
                },
                species
            );
        }

        // BEWUSST SAAT-FREI (Welle saat-argument): Werkstätten, Tor-Stationen, Rüstung und Trank sind Werkzeuge des Spielers — ihre
        // Gestalt ist die Identität des Bauplans in JEDER Welt (Kosten, Hotbar, gespeicherte Werke keyen auf sie); sie wachsen im
        // Konstruktor aus der Saat der Eingangs-Welt, wie bisher Bit für Bit (die Welt trägt dort noch keine Saat).
        const kanon = globalThis.__samenCore.EINGANG;
        const defaults = {
            ...landmarkVariants,
            ...treeSpeciesBlueprints,
            waterfall: { name: "waterfall", etikett: ["bau.wasserfall"], builtIn: true, parts: waterfallParts },
            // `instanced: true` = Render-Absicht für Massen-Spawns (Wald/Kristallfeld) → HISM statt einer Group
            // je Spawn; einzeln platzierte Strukturen tragen es NICHT (Group-Pfad, Interaktion via entry.mesh).
            // stamm_gefallen: Sub-Spawn nach dem Baum (_vegetationSampleSpawn), nicht im Affinitäts-Wettstreit
            // (verdrängte sonst Bäume); tag-neutral (holz+cylinder).
            stamm_gefallen: {
                name: "stamm_gefallen",
                etikett: ["bau.gefallener-stamm"],
                builtIn: true,
                instanced: true,
                parts: stammGefallenParts,
            },
            stein_block: {
                name: "stein_block",
                etikett: ["bau.felsblock"],
                builtIn: true,
                parts: steinBlockParts,
            },
            kiesel: {
                name: "kiesel",
                etikett: ["bau.kiesel"],
                builtIn: true,
                instanced: true,
                parts: kieselParts,
            },
            // DIE FREIEN KÖRPER (physik.K3) AUS NORMTEILEN (baukasten K2): die Kiste aus 22 Brettern und vier Leisten, das Fass aus 34
            // Dauben-Stücken, zwei Böden und sechs Reifen — die Teile-Liste und ihre Masse kommen aus dem EINEN Satz der Normteile
            // (fachwerk-core `normGestalt`: DIN 4074-1, der Böttcher). Der Löser (`_freiKoerperSetzen`) trägt die Hülle (`huelle`: der
            // Kasten 0,6 m, der Zylinder ⌀ 0,6 × 0,9 m) mit der Masse ihrer Teile (Kiste 17,2 kg in Fichte, Fass 40,7 kg in Eiche: die Art ihrer Verwendung, `holzWahl`) — bis K2
            // stand je EIN Quader und EIN Zylinder mit 3 cm Hohlwand, eigene Masse 39,5 und 41,9 kg.
            kiste: Object.assign(
                { name: "kiste", etikett: ["bau.kiste"], builtIn: true, frei: true },
                normBauplan("kiste")
            ),
            fass: Object.assign(
                { name: "fass", etikett: ["bau.fass"], builtIn: true, frei: true },
                normBauplan("fass")
            ),
            // DAS FLOSS (mensch.fahrzeug.medium#3, form#3): EIN Gestör aus acht Balken und drei Riegeln (fachwerk `normGestalt("floss")`) unter Segel (`flossGestalt`)
            // — der freie Körper trägt seine Hülle mit der Masse der Teile, das Wasser der Welt trägt ihn (`_freiAuftrieb`). `medium`
            // nennt die Leiter, an der seine Sprosse hängt (`_freiSprosse`), nie die Physik.
            floss: Object.assign(
                { name: "floss", etikett: ["bau.floss"], builtIn: true, frei: true, medium: "wasser" },
                flossGestalt()
            ),
            // DER GLEITER (mensch.fahrzeug.form#3): Rippen, Holm, Kiel, Trapez und Leitwerk aus Latten, die Bespannung aus Feldern
            // (`gleiterGestalt`) — der freie Körper trägt seine Hülle mit der Masse der Teile und des Fliegers, die Luft trägt ihn
            // mit der Polare seiner Teile (koerper-frei `_flugPolare`, `_freiFlug`).
            gleiter: Object.assign(
                { name: "gleiter", etikett: ["bau.gleiter"], builtIn: true, frei: true, medium: "luft" },
                gleiterGestalt()
            ),
            // DAS DONNERFASS (same.physik.reaktion#2): ein freier Körper aus Donnerkorn, ⌀ 0,4 × 0,55 m — 62 kg mal q der Zeile
            // (1 MJ/kg) sind 62 MJ, die Welle von 14,9 kg des Energie-Maßes. Erreicht ihn das Feuer, setzt er um (`_ladungZuenden`).
            donnerfass: {
                name: "donnerfass",
                etikett: ["bau.donnerfass"],
                builtIn: true,
                frei: true,
                parts: [
                    {
                        shape: "cylinder",
                        material: "donnerkorn",
                        segments: 16,
                        size: { x: 0.4, y: 0.55, z: 0.4 },
                        position: { x: 0, y: 0.275, z: 0 },
                    },
                ],
            },
            felsbrocken: {
                name: "felsbrocken",
                etikett: ["bau.felsbrocken"],
                builtIn: true,
                instanced: true,
                parts: felsbrockenParts,
            },
            // V9.64 (Welle A.1) — Damm-Bauplan, Vision-Pfeiler Wasser↔Wille
            damm: { name: "damm", etikett: ["bau.damm"], builtIn: true, parts: dammParts },
            kristall_geode: {
                name: "kristall_geode",
                etikett: ["bau.kristall-geode"],
                builtIn: true,
                instanced: true,
                parts: kristallGeodeParts,
            },
            glutbrunnen: {
                name: "glutbrunnen",
                etikett: ["bau.feuerstelle"],
                builtIn: true,
                instanced: true,
                studioGestalt: "feuerstelle",
                parts: glutbrunnenParts,
            },
            // DIE MÜHLEN DES ORTS (Meisterkarte 2 mensch.wirtschaft.energie#2): die Substanz baut das Gesetzbuch (fachwerk
            // `muehleSubstanz`: die Bockwindmühle des offenen Lands, der Galerieholländer des dichten Orts, die Wassermühle mit dem
            // unterschlächtigen Rad); Teil 0 ist das Kreuz bzw. das Rad an EINER Verbindung — sein Gelenk dreht der Trieb aus Wind
            // oder Abfluss (`_muehleWinkel`). Ohne Instanz-Gestalt: jedes Teil ist ein Kind des Leibs, das Gelenk greift. Die Form
            // je Bauplan nennt das Gesetzbuch (`MUEHLE_BAUPLAENE`), und `gesetzbuch` hängt den Bauplan im Stammbaum unter sein Buch.
            muehle_wind: Object.assign(
                { name: "muehle_wind", etikett: ["bau.windmuehle"], builtIn: true },
                { gesetzbuch: { kern: "fachwerk", art: "muehle" } },
                globalThis.__fachwerkCore.muehleSubstanz(globalThis.__fachwerkCore.MUEHLE_BAUPLAENE.muehle_wind.form)
            ),
            muehle_turm: Object.assign(
                { name: "muehle_turm", etikett: ["bau.turmmuehle"], builtIn: true },
                { gesetzbuch: { kern: "fachwerk", art: "muehle" } },
                globalThis.__fachwerkCore.muehleSubstanz(globalThis.__fachwerkCore.MUEHLE_BAUPLAENE.muehle_turm.form)
            ),
            muehle_wasser: Object.assign(
                { name: "muehle_wasser", etikett: ["bau.wassermuehle"], builtIn: true, durchlass: true },
                { gesetzbuch: { kern: "fachwerk", art: "muehle" } },
                globalThis.__fachwerkCore.muehleSubstanz(globalThis.__fachwerkCore.MUEHLE_BAUPLAENE.muehle_wasser.form)
            ),
            // DIE TAFEL AM PLATZ (tag-der-bewohner, Meisterkarte 2 mensch.nahrung.strom): der Tisch mit zwei Bänken, an dem das Mahl
            // und der Abend des Orts sitzen — die Substanz baut das Gesetz des Tags (koerper `tafelSubstanz` aus TAGES_GESETZ.tafel),
            // die Welt stellt sie am Platz (`_ortTafeln`, ORT_AUSSTATTUNG.tafel), die Liste setzt an ihre Plätze; `gesetzbuch` hängt
            // sie im Stammbaum unter das Buch des Leibs (koerper STAMMBAUM, die Art `tafel`), nie als Werk ohne Gesetzbuch
            tafel_dorf: Object.assign(
                {
                    name: "tafel_dorf",
                    etikett: ["bau.tafel"],
                    builtIn: true,
                    instanced: true,
                },
                { gesetzbuch: { kern: "koerper", art: "tafel" } },
                globalThis.__koerperCore.TAFEL_BAUPLAENE.tafel_dorf.substanz()
            ),
            // DORF-BRUNNEN: Welt-Körper der brunnen-Schicht aus fachwerk exportSettlement, gehoben über den EINEN
            // Chokepoint `_spawnSettlementErlebnis` → `spawnArchitecture`. Die GESTALT baut das Gesetzbuch (fachwerk
            // `brunnen`, Architektur-Welle 05.10.); die Parts sind ihre unsichtbare Substanz in ihren Maßen (Kranz außen
            // Ø 1,84 m × 0,73 m, Pfosten bei ±1,05 m, Haspel 1,5 m, Dach 2,4 m) — die Blocker-Wahrheit emergiert aus
            // ihr (stein/holz dicht → solide).
            brunnen_dorf: {
                name: "brunnen_dorf",
                etikett: ["bau.ziehbrunnen"],
                builtIn: true,
                instanced: true,
                studioGestalt: "brunnen",
                parts: [
                    {
                        shape: "cylinder",
                        material: "stein",
                        position: { x: 0, y: 0.33, z: 0 },
                        size: { x: 1.84, y: 0.66, z: 1.84 },
                        segments: 10,
                    },
                    {
                        shape: "cylinder",
                        material: "stein",
                        position: { x: 0, y: 0.695, z: 0 },
                        size: { x: 1.9, y: 0.07, z: 1.9 },
                        segments: 10,
                    },
                    // Wasser-Spiegel (quarz — der Brunnen lebt)
                    {
                        shape: "cylinder",
                        material: "quarz",
                        position: { x: 0, y: 0.5, z: 0 },
                        size: { x: 1.24, y: 0.04, z: 1.24 },
                        segments: 10,
                        opacity: 0.8,
                    },
                    // Zwei Pfosten + Haspel + Satteldach
                    {
                        shape: "box",
                        material: "holz",
                        position: { x: -1.05, y: 1.27, z: 0 },
                        size: { x: 0.14, y: 2.55, z: 0.14 },
                    },
                    {
                        shape: "box",
                        material: "holz",
                        position: { x: 1.05, y: 1.27, z: 0 },
                        size: { x: 0.14, y: 2.55, z: 0.14 },
                    },
                    {
                        shape: "cylinder",
                        material: "holz",
                        position: { x: 0, y: 1.5, z: 0 },
                        rotation: { x: 0, y: 0, z: 1.5708 },
                        size: { x: 0.12, y: 2.3, z: 0.12 },
                        segments: 8,
                    },
                    {
                        shape: "box",
                        material: "holz",
                        position: { x: 0, y: 2.42, z: 0 },
                        size: { x: 2.6, y: 0.1, z: 1.7 },
                    },
                ],
            },
            // SCHICHT-VOLLENDUNG (18.07.) — der Marktstand der staende-Schicht (exportSettlement), gehoben am Platz-Rand
            // über den EINEN spawnArchitecture-Chokepoint, die Front zur Platz-Mitte. Die GESTALT baut das Gesetzbuch
            // (fachwerk `marktstand`, Architektur-Welle 05.10.); die Parts sind die Substanz in ihren Maßen (Tisch 2,0 ×
            // 0,9 m auf 0,86 m, Pfosten vorn 2,25 m · hinten 1,95 m, Plane mit Gefälle nach hinten).
            marktstand_dorf: {
                name: "marktstand_dorf",
                etikett: ["bau.marktstand"],
                builtIn: true,
                instanced: true,
                studioGestalt: "marktstand",
                parts: [
                    {
                        shape: "box",
                        material: "holz",
                        position: { x: 0, y: 0.84, z: 0 },
                        size: { x: 2.1, y: 0.04, z: 0.96 },
                    },
                    {
                        shape: "box",
                        material: "holz",
                        position: { x: -0.95, y: 1.125, z: -0.42 },
                        size: { x: 0.09, y: 2.25, z: 0.09 },
                    },
                    {
                        shape: "box",
                        material: "holz",
                        position: { x: 0.95, y: 1.125, z: -0.42 },
                        size: { x: 0.09, y: 2.25, z: 0.09 },
                    },
                    {
                        shape: "box",
                        material: "holz",
                        position: { x: -0.95, y: 0.975, z: 0.42 },
                        size: { x: 0.09, y: 1.95, z: 0.09 },
                    },
                    {
                        shape: "box",
                        material: "holz",
                        position: { x: 0.95, y: 0.975, z: 0.42 },
                        size: { x: 0.09, y: 1.95, z: 0.09 },
                    },
                    {
                        shape: "box",
                        material: "holz",
                        position: { x: 0, y: 2.16, z: -0.03 },
                        rotation: { x: 0.27, y: 0, z: 0 },
                        size: { x: 2.4, y: 0.04, z: 1.2 },
                    },
                ],
            },
            // DIE LATERNE (K10 × K11) — der Welt-Körper der laternen-Schicht aus fachwerk exportSettlement, gehoben über den
            // EINEN Chokepoint `_spawnSettlementErlebnis` → `spawnArchitecture`. Die GESTALT baut das Gesetzbuch (fachwerk
            // AUSSTATTUNG `laterne`: Eisenmast, Glas-Kopf, Haube), ihr Licht ist das Datum ihres Rezepts (fx.licht =
            // LICHT_GESETZ.laterne, `_lichtDatumDerGestalt`) — der Leib und das Licht EINER Quelle. Die Parts sind ihre
            // unsichtbare Substanz in ihren Maßen (Fuß Ø 0,24 m bis 0,55 m, Mast bis 3,4 m): eisen dicht → solide.
            laterne_dorf: {
                name: "laterne_dorf",
                etikett: ["bau.laterne"],
                builtIn: true,
                instanced: true,
                studioGestalt: "laterne",
                parts: [
                    {
                        shape: "cylinder",
                        material: "eisen",
                        position: { x: 0, y: 0.275, z: 0 },
                        size: { x: 0.24, y: 0.55, z: 0.24 },
                        segments: 8,
                    },
                    {
                        shape: "cylinder",
                        material: "eisen",
                        position: { x: 0, y: 1.975, z: 0 },
                        size: { x: 0.09, y: 2.85, z: 0.09 },
                        segments: 8,
                    },
                ],
            },
            // DIE PFAHLLATERNE (haus-technik-1) — die Leuchte vor dem Gas (fachwerk LEUCHTE_DER_ZEIT, AUSSTATTUNG `pfahllaterne`):
            // der Kopf aus Eisen auf dem Kopfbrett eines Holzpfostens, dasselbe Licht wie die Laterne. Die Parts sind ihre Substanz:
            // der Pfosten (Kantholz 14 × 14 cm bis 3,36 m) und das Kopfbrett.
            pfahllaterne_dorf: {
                name: "pfahllaterne_dorf",
                etikett: ["bau.laterne"],
                builtIn: true,
                instanced: true,
                studioGestalt: "pfahllaterne",
                parts: [
                    {
                        shape: "box",
                        material: "holz",
                        position: { x: 0, y: 1.68, z: 0 },
                        size: { x: 0.14, y: 3.36, z: 0.14 },
                    },
                    {
                        shape: "box",
                        material: "holz",
                        position: { x: 0, y: 3.38, z: 0 },
                        size: { x: 0.52, y: 0.04, z: 0.32 },
                    },
                ],
            },
            // DIE WANDLATERNE (K66-2) — derselbe Kopf am Arm vor der Hauswand (fachwerk AUSSTATTUNG `wandlaterne`, ihr Licht
            // LICHT_GESETZ.wandlaterne): die Leuchte der dichten Gasse und der Tür von Gasthaus und Schmiede, gehoben über
            // denselben Chokepoint `_spawnSettlementErlebnis`. Der Ursprung liegt im Boden unter dem Licht, +x zeigt zur Wand
            // (armM 0,4 m); die Parts sind ihre Substanz über dem Kopf des Spielers: Kopf, Arm, Wandplatte.
            wandlaterne_dorf: {
                name: "wandlaterne_dorf",
                etikett: ["bau.wandlaterne"],
                builtIn: true,
                instanced: true,
                studioGestalt: "wandlaterne",
                parts: [
                    {
                        shape: "box",
                        material: "eisen",
                        position: { x: 0, y: 2.8, z: 0 },
                        size: { x: 0.22, y: 0.34, z: 0.22 },
                    },
                    {
                        shape: "box",
                        material: "eisen",
                        position: { x: 0.2, y: 3.2, z: 0 },
                        size: { x: 0.4, y: 0.035, z: 0.035 },
                    },
                    {
                        shape: "box",
                        material: "eisen",
                        position: { x: 0.385, y: 3.09, z: 0 },
                        size: { x: 0.03, y: 0.34, z: 0.14 },
                    },
                ],
            },
            // DER GRABSTEIN (die Breite der Stadt) — der Welt-Körper der Gräber des Friedhofs (fachwerk STADT_GRAMMATIK, das
            // Viertel kirchhof: `gegenstaende` des Exports), gehoben über denselben Chokepoint `_dorfErlebnis`. Die GESTALT baut
            // das Gesetzbuch (fachwerk AUSSTATTUNG `grabstein`: Sockel und Tafel, Kreuz oder Kopf); die Parts sind ihre Substanz
            // in ihren Maßen (die Tafel 0,56 × 0,92 × 0,14 m auf dem Sockel 0,72 × 0,1 × 0,32 m): stein dicht → solide.
            grabstein_dorf: {
                name: "grabstein_dorf",
                etikett: ["bau.grabstein"],
                builtIn: true,
                instanced: true,
                studioGestalt: "grabstein",
                parts: [
                    {
                        shape: "box",
                        material: "stein",
                        position: { x: 0, y: 0.05, z: 0 },
                        size: { x: 0.72, y: 0.1, z: 0.32 },
                    },
                    {
                        shape: "box",
                        material: "stein",
                        position: { x: 0, y: 0.56, z: 0 },
                        size: { x: 0.56, y: 0.92, z: 0.14 },
                    },
                ],
            },
            // DAS SCHILD (ort-ausstattung) — das Wort eines Sonderbaus an seiner Tür-Wand (fachwerk `ortAusstattung`, ein Stück am
            // Haus des Exports `gegenstaende`), gehoben MIT seinem Haus (`_spawnSettlementSlot`). Die GESTALT baut das Gesetzbuch
            // (fachwerk AUSSTATTUNG `schild`: der Ausleger des Gewerbes, die Tafel, die Inschrift in Stein — Rolle und Jahr wählen
            // sie, die Welt stempelt sie als `__gestalt`); der Ursprung liegt im Boden vor der Wand, +x zeigt zur Wand (armM 0,4 m,
            // wie die Wandlaterne). Die Parts sind seine Substanz über dem Kopf des Spielers: das Brett des Auslegers und sein Arm.
            schild_dorf: {
                name: "schild_dorf",
                etikett: ["bau.schild"],
                builtIn: true,
                instanced: true,
                studioGestalt: "schild",
                parts: [
                    {
                        shape: "box",
                        material: "holz",
                        position: { x: -0.3, y: 2.74, z: 0 },
                        size: { x: 1.0, y: 0.28, z: 0.035 },
                    },
                    {
                        shape: "box",
                        material: "eisen",
                        position: { x: -0.1, y: 3.0, z: 0 },
                        size: { x: 1.0, y: 0.03, z: 0.03 },
                    },
                ],
            },
            // DER MARKSTEIN (ort-ausstattung) — das Zeichen am Feldweg zweier Orte, wo das Reich des einen an das des anderen stößt
            // (fachwerk `grenzeAmWeg`, gesetzt vom Feldweg `_markSteinSetzen`). Die GESTALT baut das Gesetzbuch (fachwerk
            // AUSSTATTUNG `markstein`: der Kopf gefast, Giebel oder flach, das Kreuz auf jeder Stirn, die Weisung oben — die Welt
            // stempelt sie als `__gestalt`); die Parts sind seine Substanz in seinen Maßen (MARKSTEIN_GESETZ 0,4 × 0,7 × 0,25 m
            // über dem Grund): stein dicht → solide.
            markstein_dorf: {
                name: "markstein_dorf",
                etikett: ["bau.markstein"],
                builtIn: true,
                instanced: true,
                studioGestalt: "markstein",
                parts: [
                    {
                        shape: "box",
                        material: "stein",
                        position: { x: 0, y: 0.35, z: 0 },
                        size: { x: 0.4, y: 0.7, z: 0.25 },
                    },
                ],
            },
            // DAS HAUSZEICHEN (ort-ausstattung) — das Bild einer Rolle an der Tür-Wand ihres Baus (fachwerk `ortAusstattung`, ein
            // Stück am Haus des Exports `gegenstaende`), gehoben MIT seinem Haus. Die GESTALT baut das Gesetzbuch (fachwerk
            // AUSSTATTUNG `relief`: Rahmen, Grund, das Motiv erhaben — Rolle und Höhe wählen sie, die Welt stempelt sie als
            // `__gestalt`); der Ursprung liegt im Boden vor der Wand, +x zur Wand (armM 0,4 m). Die Parts sind seine Substanz in
            // seinen Maßen (HAUSZEICHEN_GESETZ 0,6 × 0,575 m, mit dem Rahmen 0,06 m vor der Wand) in der Höhe der Tafel.
            relief_dorf: {
                name: "relief_dorf",
                etikett: ["bau.relief"],
                builtIn: true,
                instanced: true,
                studioGestalt: "relief",
                parts: [
                    {
                        shape: "box",
                        material: "stein",
                        position: { x: 0.37, y: 2.99, z: 0 },
                        size: { x: 0.06, y: 0.575, z: 0.6 },
                    },
                ],
            },
            // DAS MARKTKREUZ (ort-ausstattung) — das Zeichen des Marktrechts am Platz (fachwerk `ortAusstattung`, frei in
            // `gegenstaende`), gehoben über `_dorfErlebnis`. Die GESTALT baut das Gesetzbuch (fachwerk AUSSTATTUNG `denkmal`: drei
            // Stufen, die Säule, das Kapitell, das Kreuz der Epoche); die Parts sind seine Substanz wie seine Hülle (MARKTKREUZ_GESETZ:
            // die Stufen 2,4 × 0,6 m, darüber 0,62 m bis 5,22 m): stein dicht → solide. DIE STUFEN SIND TRITTFLÄCHE (Koordinator 6.12.,
            // Nami): drei Tritte je 0,2 m (MARKTKREUZ_GESETZ stufen 2,4 · 1,8 · 1,2, stufeM 0,2) — Fuß und Leib stehen auf ihnen, keiner
            // stößt an sie (`tritt`, `_bewohnerWand`). Bis hier stand der Sockel als EIN Kasten 0,6 m: wer auf ihm stand, stand in der Wand.
            denkmal_dorf: {
                name: "denkmal_dorf",
                etikett: ["bau.denkmal"],
                builtIn: true,
                instanced: true,
                studioGestalt: "denkmal",
                parts: [
                    {
                        shape: "box",
                        material: "stein",
                        position: { x: 0, y: 0.1, z: 0 },
                        size: { x: 2.4, y: 0.2, z: 2.4 },
                        tritt: true,
                    },
                    {
                        shape: "box",
                        material: "stein",
                        position: { x: 0, y: 0.3, z: 0 },
                        size: { x: 1.8, y: 0.2, z: 1.8 },
                        tritt: true,
                    },
                    {
                        shape: "box",
                        material: "stein",
                        position: { x: 0, y: 0.5, z: 0 },
                        size: { x: 1.2, y: 0.2, z: 1.2 },
                        tritt: true,
                    },
                    {
                        shape: "box",
                        material: "stein",
                        position: { x: 0, y: 2.91, z: 0 },
                        size: { x: 0.62, y: 4.62, z: 0.62 },
                    },
                ],
            },
            // DER AUFZUG AM HAUS (B24) — der Schacht an der Seitenwand des höchsten Hauses (fachwerk `ortAusstattung`, `slot` des
            // Hauses), gehoben über `_hausStueckSetzen`. Die GESTALT baut das Gesetzbuch (fachwerk AUSSTATTUNG `aufzug`: Schacht,
            // Kabine, Gegengewicht, Seile, Türen je Halt aus `aufzugMass`), die Kabine fährt der Wirt (`_tickAufzug`) aus der
            // Welt-Uhr; der Part ist die Substanz des kleinsten Schachts (Homelift, 3 Halte: 1,75 × 1,95 m, bis 8,8 m) — Wurf und
            // Hülle nennt das Gesetzbuch je Gestalt (`aufzugWurf`, `aufzugHuelle`)
            aufzug_dorf: {
                name: "aufzug_dorf",
                etikett: ["bau.aufzug"],
                builtIn: true,
                instanced: true,
                studioGestalt: "aufzug",
                parts: [
                    {
                        shape: "box",
                        material: "stein",
                        position: { x: 0, y: 4.4, z: 0 },
                        size: { x: 1.75, y: 8.8, z: 1.95 },
                    },
                ],
            },
            // W6.G P3 Phase 1 — Felsformationen (emergente Welt-Bürger)
            felsbogen: {
                name: "felsbogen",
                etikett: ["bau.felsbogen"],
                builtIn: true,
                instanced: true,
                parts: felsbogenParts,
            },
            felsturm: {
                name: "felsturm",
                etikett: ["bau.felsturm"],
                builtIn: true,
                instanced: true,
                parts: felsturmParts,
            },
            // Welt-Werkstätten: die bediente Domäne (forging/alchemy/textile/soulwork/mechanism) EMERGIERT aus der
            // Substanz (_computeWorkshopDomain), nicht aus einem Feld; `role` bleibt als Built-in-Saat deklariert.
            esse: {
                name: "esse",
                etikett: ["bau.esse"],
                builtIn: true,
                role: "workshop-station",
                roleManual: true,
                parts: this._stationVariant(esseParts, kanon + "-esse"),
            },
            // V17.77 — die craftbare MEISTER-Esse (Eisen): eine bessere Werkstatt → höherer Präzisions-Cap.
            // Die „bessere Esse", die der Schöpfer suchte; sie lehrt das Prinzip (besseres Material → feiner).
            esse_meister: {
                name: "esse_meister",
                etikett: ["bau.meister-esse"],
                builtIn: true,
                role: "workshop-station",
                roleManual: true,
                parts: this._stationVariant(esseMeisterParts, kanon + "-essemeister"),
            },
            brennkolben: {
                name: "brennkolben",
                etikett: ["bau.brennkolben"],
                builtIn: true,
                role: "workshop-station",
                roleManual: true,
                parts: this._stationVariant(brennkolbenParts, kanon + "-brennkolben"),
            },
            webstuhl: {
                name: "webstuhl",
                etikett: ["bau.webstuhl"],
                builtIn: true,
                role: "workshop-station",
                roleManual: true,
                parts: this._stationVariant(webstuhlParts, kanon + "-webstuhl"),
            },
            seelenstein_altar: {
                name: "seelenstein_altar",
                etikett: ["bau.seelenstein-altar"],
                builtIn: true,
                role: "workshop-station",
                roleManual: true,
                parts: this._stationVariant(seelenstein_altarParts, kanon + "-altar"),
            },
            drehbank: {
                name: "drehbank",
                etikett: ["bau.drehbank"],
                builtIn: true,
                role: "workshop-station",
                roleManual: true,
                parts: this._stationVariant(drehbankParts, kanon + "-drehbank"),
            },
            // Welt-Portal: Rolle "portal" (emergiert sonst aus einem magie-leitenden Ring, _isPortalShaped), hier
            // als Built-in deklariert; portalMeta nennt das Ziel (Skelett-Welt).
            welt_portal: {
                name: "welt_portal",
                etikett: ["bau.welt-portal"],
                builtIn: true,
                role: "portal",
                roleManual: true,
                portalMeta: portalTo("skeleton"),
                // Die RENDER-Gestalt kommt vom porta-Kern (gelesen im EINEN Resolver `_foundryPresetForEntry`); die
                // Parts bleiben unsichtbare SUBSTANZ-Wahrheit (computeCompoundTags · blockerAABBs · Portal-Trigger) —
                // wie beim Baum. Skelett-Welt + arkane Membran → geisttor.
                studioGestalt: "geisttor",
                parts: this._stationVariant(weltPortalParts, kanon + "-portal1"),
            },
            // Strom-Welt-Portal: Sub-Welt three-fluid-fx (fremde Engine, gebündelt in worlds/fluid/).
            // dsl = Manifest: Kern-Ops (weather/skybox_color) + welt-eigene Wörter (sturm/ruhe/set_turbulence).
            welt_strom: {
                name: "welt_strom",
                etikett: [AnazhRealm.WORLD_REGISTRY.fluid.name], // ein Tor trägt den Namen seiner Welt
                builtIn: true,
                role: "portal",
                roleManual: true,
                portalMeta: portalTo("fluid"),
                // porta-Gestalt (s. welt_portal): Fluss/Turbulenz → drachentor (wBraid = Strömungslinien). Jede
                // Gestalt bleibt UNVERWECHSELBAR (porta-buildInstance ist seed-invariant: gleiches Preset = Tor).
                studioGestalt: "drachentor",
                parts: this._stationVariant(weltStromParts, kanon + "-portal2"),
            },
            // Terrain-Portal → PHYTOGENESIS & LITHOS (Morphologie-Labor: Bäume/Blumen/Felsen aus Gesetzen).
            // Bauplan-NAME welt_terrain + Registry-id "terrain" bleiben load-bearing (Saves, Katalog, Tests:
            // stabile Identität, variable Gestalt). dsl-Manifest: Presets + wald/neu +
            // Wetter/Jahreszeit/Tageszeit.
            welt_terrain: {
                name: "welt_terrain",
                etikett: [AnazhRealm.WORLD_REGISTRY.terrain.name],
                builtIn: true,
                role: "portal",
                roleManual: true,
                portalMeta: portalTo("terrain"),
                // W-A3 — porta-Gestalt (Baum-Muster, s. welt_portal): das Morphologie-Labor
                // (Phytogenesis & Lithos — gewachsene/mineralische Formen) -> verkalkt
                // (Mauerwerk × Geflecht, weather 0.4 = das organisch-mineralische Tor).
                studioGestalt: "verkalkt",
                parts: this._stationVariant(weltTerrainParts, kanon + "-portal3"),
            },
            // Garage-Portal (08.07.2026) — führt ins Fahrzeug-Labor des
            // Schöpfers (garage.txt: Rahmen · Gelenke · Lehren · Probefahrt).
            // Dasselbe W12-Muster: Registry trägt Pfad + DSL-Manifest.
            welt_garage: {
                name: "welt_garage",
                etikett: [AnazhRealm.WORLD_REGISTRY.garage.name],
                builtIn: true,
                role: "portal",
                roleManual: true,
                portalMeta: portalTo("garage"),
                // W-A3 — porta-Gestalt (Baum-Muster, s. welt_portal): das Fahrzeug-Labor
                // trug schon den eisernen Rad-Reif -> maschine (metal 0.95 · reflect 0.8 ·
                // energy 0.78 = das technische Tor, die eindeutigste Zuordnung der fuenf).
                studioGestalt: "maschine",
                parts: this._stationVariant(weltGarageParts, kanon + "-portal4"),
            },
            // Portale-Portal (08.07.2026) — führt ins Tor-Labor des Schöpfers
            // (Portal.txt: sieben Ordnungen · Stich→Schub→Dicke · Türen E/R).
            welt_portale: {
                name: "welt_portale",
                etikett: [AnazhRealm.WORLD_REGISTRY.portale.name],
                builtIn: true,
                role: "portal",
                roleManual: true,
                portalMeta: portalTo("portale"),
                // W-A3 — porta-Gestalt (Baum-Muster, s. welt_portal): das Tor-Labor selbst
                // traegt die hoechste Ordnung der Tor-Baukunst -> kathedrale (orders 4 ·
                // wLace 0.8 · realm 0.7 — die Alt-Form war der schlichte Architrav).
                studioGestalt: "kathedrale",
                parts: this._stationVariant(weltPortaleParts, kanon + "-portal5"),
            },
            // Schmiede-Portal → Klingen-Labor (worlds/schmiede/); schmiede-core.js ist die EINE Quelle.
            // Wie alle welt_*: die Registry trägt Pfad + DSL-Manifest.
            welt_schmiede: {
                name: "welt_schmiede",
                etikett: [AnazhRealm.WORLD_REGISTRY.schmiede.name],
                builtIn: true,
                role: "portal",
                roleManual: true,
                portalMeta: portalTo("schmiede"),
                // W-A3 — porta-Gestalt (Baum-Muster, s. welt_portal): die Schmiede ist
                // Stein-Handwerk × Glut -> maurentor (das steinerne Handwerks-Tor, war
                // frei; ruine bleibt frei — jede Gestalt bleibt UNVERWECHSELBAR).
                studioGestalt: "maurentor",
                parts: this._stationVariant(weltSchmiedeParts, kanon + "-portal6"),
            },
            // Fachwerk-Portal → Haus-Labor (worlds/fachwerk/); fachwerk-core.js ist die EINE Quelle, auch für das
            // Dorf (exportSettlement). Die Registry trägt Pfad + DSL-Manifest.
            welt_fachwerk: {
                name: "welt_fachwerk",
                etikett: [AnazhRealm.WORLD_REGISTRY.fachwerk.name],
                builtIn: true,
                role: "portal",
                roleManual: true,
                portalMeta: portalTo("fachwerk"),
                // porta-Gestalt: das Haus-Labor trägt die RUINE (letzte freie der sieben Tor-Ordnungen; geisttor/
                // drachentor/verkalkt/maschine/kathedrale/maurentor sind vergeben — jede bleibt unverwechselbar).
                studioGestalt: "ruine",
                parts: this._stationVariant(weltFachwerkParts, kanon + "-portal7"),
            },
            // Klang-Portal → Musik-Labor (worlds/klang/); klang-core.js ist die EINE Musik-Daten-Quelle (der
            // Host-Lofi liest Tempo + Skala). Die Render-Gestalt ist die porta-Leier (w4-tore-teile), die Parts bleiben Substanz.
            welt_klang: {
                name: "welt_klang",
                etikett: [AnazhRealm.WORLD_REGISTRY.klang.name],
                builtIn: true,
                role: "portal",
                roleManual: true,
                portalMeta: portalTo("klang"),
                studioGestalt: "lyra",
                parts: this._stationVariant(weltKlangParts, kanon + "-portal8"),
            },
            // Körperstudio-Portal → Menschen-Labor (worlds/koerperstudio/); koerper-core.js ist die EINE
            // Gestalt-/Motion-Quelle, der Host bleibt der OFEN. Die Render-Gestalt ist das porta-Vitruv-Tor (w4-tore-teile).
            welt_koerperstudio: {
                name: "welt_koerperstudio",
                etikett: [AnazhRealm.WORLD_REGISTRY.koerperstudio.name],
                builtIn: true,
                role: "portal",
                roleManual: true,
                portalMeta: portalTo("koerperstudio"),
                studioGestalt: "vitruv",
                parts: this._stationVariant(weltKoerperParts, kanon + "-portal9"),
            },
            // Tetrapoda-Portal → Kreaturen-Labor (worlds/tetrapoda/); tetrapoda-core.js ist die EINE
            // Gestalt-/Motion-Quelle. Die Render-Gestalt ist das porta-Tier-Tor (w4-tore-teile).
            welt_tetrapoda: {
                name: "welt_tetrapoda",
                etikett: [AnazhRealm.WORLD_REGISTRY.tetrapoda.name],
                builtIn: true,
                role: "portal",
                roleManual: true,
                portalMeta: portalTo("tetrapoda"),
                studioGestalt: "tiertor",
                parts: this._stationVariant(weltTetrapodaParts, kanon + "-portal10"),
            },
            // BIBLIOTHEK: craftbare Beispiel-Baupläne der Mach-Akte. Rüstung + Trank sind die ehrliche Wand:
            // kein Lab exportiert Rüstungs-/Trank-Presets — nichts erfinden. Werkzeuge/Klingen = die
            // klinge_-Gattungen (Substanz in KIND_SUBSTANCE).
            ruestung_brustpanzer: {
                name: "ruestung_brustpanzer",
                etikett: ["bau.brustpanzer"],
                builtIn: true,
                role: "armor",
                roleManual: true,
                // T4 — das dedizierte RÜSTUNGS-Genom (Platten-Größe/Artikulation/Material),
                // nicht mehr scale+tint einer fixen Liste (§9 T4).
                parts: this._armorVariant(kanon + "-armor"),
            },
            trank_lebenssaft: {
                name: "trank_lebenssaft",
                etikett: ["bau.lebenssaft"],
                builtIn: true,
                role: "consumable",
                roleManual: true,
                // T4 — das dedizierte TRANK-Genom (Phiole-Form + Glasur aus der Wirkung).
                parts: this._potionVariant(kanon + "-trank"),
            },
            // REITTIER aus dem Skelett-GUSS: _creatureSkeleton (horse-Archetyp, REITTIER_SKELETON_G) + Quarz-Kern
            // (Antrieb); Rolle vehicle + rideable (sitz-connection auf dem Torso-Kern, Part 0). Heißt PFERD; der
            // Schlüssel `reittier_holzross` bleibt load-bearing (Saves · Hotbar · platzierte Einträge).
            reittier_holzross: {
                name: "reittier_holzross",
                etikett: ["bau.pferd"],
                builtIn: true,
                parts: this._holzrossParts(),
                connections: [{ type: "sitz", partA: 0, partB: -1 }],
            },
            // tor_/haus_-Substanz (Tags · Ω-PHYSIS · Tür-Lücke als per-Part-Kollision) lebt in
            // AnazhRealm.KIND_SUBSTANCE; der Auto-Register-Chokepoint klont von dort (tor_/haus_<preset>).
            // builtinBodyBlueprints: koerper_human/koerper_phoenix/koerper_dragon.
            ...builtinBodyBlueprints,
        };
        // DIE LEUCHTEN JE SORTE (leuchten-sorte): je Sorte des Gesetzbuchs (fachwerk `LEUCHTEN_SORTE`) der Mast und die Wandlaterne
        // als eigener Bauplan `<gestalt>_dorf` — DIESELBE Substanz wie die Laterne des Bezugs, die Gestalt der Sorte (`leuchteGestalt`:
        // ihr Glas und ihr Licht das Datum der Sorte). Der Bezug bleibt `laterne_dorf` / `wandlaterne_dorf` (jeder Spielstand kennt
        // sie). Leser: die Welt (`_laterneBauplan`).
        {
            const FC = globalThis.__fachwerkCore;
            if (!FC || !FC.LEUCHTEN_SORTE)
                throw new Error("_defaultBlueprints: das Gesetzbuch fachwerk trägt keine LEUCHTEN_SORTE");
            for (const sorte of Object.keys(FC.LEUCHTEN_SORTE))
                for (const wand of [false, true]) {
                    const id = FC.leuchteGestalt(sorte, wand);
                    const bezug = defaults[FC.LEUCHTE_FORM[id] + "_dorf"]; // die Substanz der FORM der Sorte (haus-technik-1: vor dem Gas die Pfahllaterne)
                    if (defaults[id + "_dorf"]) continue;
                    defaults[id + "_dorf"] = Object.assign(JSON.parse(JSON.stringify(bezug)), {
                        name: id + "_dorf",
                        studioGestalt: id,
                    });
                }
            // DIE FARBE JEDER LEUCHTE (laternen-farbe, erleben.bild.nacht S1): das Licht der Gestalt jeder Sorte trägt die
            // Farbtemperatur ihres Brennstoffs (fachwerk `LEUCHTEN_SORTE`, `_lichtLinear` färbt den Pool daraus) — die Abweichung des
            // Datums vom Brennstoff ist das Wort der Station (`kelvin_abw`, Soll ≤ 200); ein Datum ohne Kelvin reißt (kein Wert)
            const ohne = [];
            let abw = 0;
            for (const sorte of Object.keys(FC.LEUCHTEN_SORTE))
                for (const wand of [false, true]) {
                    const id = FC.leuchteGestalt(sorte, wand),
                        L = FC.PRESETS[id] && FC.PRESETS[id].fx && FC.PRESETS[id].fx.licht;
                    const d = L && L.kelvin > 0 ? Math.abs(L.kelvin - FC.LEUCHTEN_SORTE[sorte].kelvin) : NaN;
                    if (!(d <= 200)) ohne.push(id);
                    abw = Math.max(abw, d);
                }
            this._sprosse(
                "erleben.bild.nacht",
                1,
                [{ wort: "kelvin_abw", wert: abw, richtung: "≤", soll: 200 }],
                "",
                {
                    ohneFarbe: ohne,
                },
                "welt"
            );
        }
        // ALT-DOPPEL (Tabelle AnazhRealm.ALT_DOPPEL): Alt-Blueprints mit Studio-Pendant bleiben funktional
        // (Worldgen · Saves · embody · spawnArchitecture · Hotbar), verschwinden aber über donorOnly aus jeder
        // Katalog-/Werkstatt-Sicht. Built-ins entstehen je Init hier → jeder Load ist gestempelt.
        for (const n in AnazhRealm.ALT_DOPPEL) {
            if (defaults[n]) {
                defaults[n].donorOnly = true;
                defaults[n]._altDoppel = AnazhRealm.ALT_DOPPEL[n]; // Provenienz: das Studio-Pendant
            }
        }
        for (const n in defaults) AnazhRealm._etikett(defaults[n]); // der Name liest seinen Schlüssel (spielgang.K5)
        return defaults;
    }

    // DIE TAFELN DES ZUSTANDS (form 4.12.: ein heißer Tausch dieses Buchs spielte die alte Bauplan-Tafel weiter — sie entstand nur im
    // Konstruktor, dirigent-kern.js, und kein Tausch leitete sie neu ab; der Macher sah byte-alt): Materialien, Werkzeuge und
    // Baupläne aus ihren Default-Büchern, in dieser Ordnung (die Teile der Baupläne lösen ihre Material-Namen auf). EINE Ableitung für
    // den Konstruktor und jeden Tausch (stammTausch fährt sie neu, wenn sich eine ihrer Quellen änderte): was die vorige Ableitung als
    // Default trug, trägt nun die neue (ein Name, den sie nicht mehr kennt, fällt); was ein Spieler oder ein Stand hinzufügte, bleibt.
    // Danach die Folgen der Tafeln: die Starter-Werkzeuge im Inventar (auch alter Stände), Material und Kette jedes Default-Teils
    // (`_teileGrund`; eine Art, die am ersten Leser wächst, legt ihre Teile dort selbst so an). → je Tafel die Zahl der Defaults
    _zustandTafeln() {
        const st = this.state;
        const vorig = this._tafelDefaults || (this._tafelDefaults = {});
        const zahl = {};
        for (const [feld, quelle] of [
            ["materials", "_defaultMaterials"],
            ["tools", "_defaultTools"],
            ["blueprints", "_defaultBlueprints"],
        ]) {
            const neu = this[quelle]();
            const t = st[feld] && typeof st[feld] === "object" ? st[feld] : (st[feld] = {});
            for (const k of vorig[feld] || []) if (!Object.prototype.hasOwnProperty.call(neu, k)) delete t[k];
            for (const k of Object.keys(neu))
                Object.defineProperty(t, k, { ...Object.getOwnPropertyDescriptor(neu, k), configurable: true });
            vorig[feld] = Object.keys(neu);
            zahl[feld] = vorig[feld].length;
        }
        // Werkzeuge mit Präzisions-Caps: Starter-Tools besitzt der Spieler ab Init, ein neues Starter-Werkzeug reicht die Ableitung
        // jedem Inventar nach (sonst könnte der Spieler es nie anwenden); eigene kämen via applyOp, nie aus dem DSL-Generator-Pool
        const p = st.player;
        if (p && !p.tools)
            p.tools = Object.values(st.tools)
                .filter((t) => t.isStarter)
                .map((t) => t.name);
        else if (p)
            for (const t of Object.values(st.tools)) if (t.isStarter && !p.tools.includes(t.name)) p.tools.push(t.name);
        for (const k of vorig.blueprints) {
            const d = st.blueprints[k] && Object.getOwnPropertyDescriptor(st.blueprints[k], "parts");
            if (d && !d.get) this._teileGrund(d.value);
        }
        return zahl;
    }
    // ### Materialien als Tag-Profile ###
    // 6 Built-ins von weich-organisch (leder, holz) über mineralisch (stein, eisen, bronze) bis kristallin
    // (quarz); mehr via DSL-Op `define_material`. Tag-Werte 0..1 = Potenzial; die Aktivierung je Form
    // macht FORM_TAG_ACTIVATION.
    //
    // DIE STOFF-ZEILE TRÄGT kg (physik K1): je Stoff die Dichte ρ in kg/m³ (SI) — die EINE Zahl, aus der jedes Ding wiegt und
    // im Wasser liegt (`_stoffRho`: Teile, Eigenwerke, Leiber, Wagen, Gefährte). Wo ein Gesetzbuch den Stoff wiegt, IST die
    // Zeile sein Eintrag: Holz und die Metalle der Schmiede (RHO.holz · MAT.stahl/eisen/bronze, ein Zugriff — wer die Zeile
    // ändert, ändert die Klinge, Labor = Welt), das Fleisch der Tiere aus ihrem Gewebe (tetrapoda MASSSTAB.dichteKgM3), der
    // Leib des Menschen samt der Luft seiner Lunge aus dem Körper-Kern (koerper LEIB.dichteKgM3), das Blech des Wagens aus der Hülle des Fahr-Kerns (FAHR.huelleDichte × FAHR.wasser.rho: der
    // Stoff-Mix, wenn die Kabine voll läuft). Die übrigen sind Tafel-Werte: Granit und Quarz 2 650, Leder 860, kompakter
    // Knochen 1 900, Keratin-Schuppen 1 300, Federkleid 50, Holzkohlen-Glut 400, Laub 300, Boden 1 500, Kraut 400, die Essenz
    // eine Flüssigkeit wie Wasser 1 000. Jede Änderung einer Zeile zählt den Stoff-Stand (`AnazhRealm._stoffStand`), an dem
    // die Gedächtnisse der Masse hängen. Die Tag-Achse `dichte` [0,1] bleibt Potenzial der Tag-Sprache (Rolle, Kampf-Stats)
    // und wiegt nichts.
    //
    // DIE STOFF-TAFEL IN SI (stoffe.K1): dieselbe Zeile trägt jede Zahl, die eine Wirkung des Stoffs liest — gelesen über den
    // EINEN Leser `_stoff` (ein eigener Stoff liest die Zeile seines nächsten Verwandten):
    //   rho      kg/m³ — Masse und Auftrieb (oben); das Wasser IST der Eintrag des Fahr-Kerns (FAHR.wasser.rho), an ihm liegt
    //            jeder Körper im Wasser (`_eintauchAnteil`)
    //   mu       Haftreibung eines Leibs (Sohle, Huf, Pfote) auf dem Stoff — der gestoßene Leib bremst auf den Beinen mit μ·g
    //            auf dem Stoff unter ihm (`_kreaturStossSchritt` über `_kontaktStoffAt`); null: eine Flüssigkeit trägt keinen
    //            Gleitenden
    //   c        J/(kg·K) — der Brennpunkt erwärmt den Stoff mit P / (ρ·V·c) (`_brennWaerme`), das Wasser sieht die Luft durch
    //            die Trägheit seiner Säule ρ·c·h / α (gelaende-core `wasserKoerper` über `_wasserStoff`): an ihr setzt das Eis ein
    //   tZuend   K — an ihr fängt der Stoff im Brennpunkt Feuer; null brennt nie
    //   tSchmelz K — der Gefrierpunkt des Süßwassers ist die Phasen-Grenze des Eises: an ihm setzt das Eis des Kerns ein
    //            (`eisDicke`, die Linien `_eisLinien`, die Fläche `_eisAt`); null zersetzt sich vor dem Schmelzen
    //   L, k     J/kg und W/(m·K), nur die Zeile eis — Schmelzwärme und Wärmeleitung: mit ρ wächst das Eis nach STEFAN
    //            (h²/2k + h/H = ∫Frost dt / ρL, Ashton 1989, gelaende-core `eisDicke`)
    //   brenn    das Brennstoff-Bett des Brands (stoffe.K2, `_brandTempo`), nur wo die Welt als Fläche brennt (gras, laub):
    //            sigma 1/m (Oberfläche je Volumen der Partikel), last kg/m² (die Trocken-Masse des vollen Betts, × lebendig des
    //            Orts), tiefe m, heiz J/kg (Heizwert), mx (die Erlöschungs-Feuchte) — die Brennstoff-Modelle von Anderson 1982:
    //            kurzes Gras (1) σ 3 500/ft, 0,034 lb/ft², Mx 12 % — die Tiefe ist die Halm-Höhe der Wiese (GRASS_BLADE_H, die
    //            der Wind beugt); Laub-Streu (9) σ 2 500/ft, 0,134 lb/ft², 0,2 ft, Mx 25 %; Heizwert 8 000 Btu/lb. Die Zünd-Wärme liest c und tZuend derselben Zeile, die Verdampfung L_v die Zeile wasser
    //   E        Pa — die Steifigkeit, aus der ein Treffer klingt (klang trefferPaar: das Band des Kontakts und, mit ρ, der Ton √(E/ρ)), die ein Glied vor dem Knicken trägt (`_failsUnderLoad`), und die
    //            HÄRTE, aus der die Ferse auf dem Stoff schlägt (klang SCHRITT: Band und Pegel des Hertz-Kontakts)
    //   eta      der Verlustfaktor η — die DÄMPFUNG, mit der der Stoff nachklingt (klang SCHRITT: τ = 1/(π·η·f), ein Korn mit Q = 1/η)
    //   koernung m — die KÖRNUNG eines losen Bodens (null: fest): die Dicke dessen, was unter dem Fuß zerdrückt wird (klang SCHRITT:
    //            das Band des Knisterns ∝ (E/ρ)^(2/5)/d, Hertz zweier Körner); der Schritt liest E, ρ, η und d derselben Zeile
    //            (`_schrittKlangParams`), keine Klang-Tafel daneben
    // Tafel-Werte (Engineering ToolBox, CRC Handbook): Granit c 790, T_schmelz 1 500 K; Holz c 1 700, Zündung 573 K; Eisen c 449,
    // 1 811 K; Bronze 380, 1 223 K; Stahl 490, 1 723 K; Quarz 740, 1 986 K; trockenes Laub, Gras und Kraut c 1 800, Zündung
    // 523–533 K; trockener Boden c 800; Wasser c 4 186, 273,15 K; Eis ρ 917, c 2 050, L 334 000, k 2,2, μ 0,05; Huf und Sohle auf trockenem Fels
    // und Gras μ 0,6 (Pferdehuf auf Beton 0,55–0,63), auf losem Laub 0,4.
    _defaultMaterials() {
        const sc = typeof globalThis !== "undefined" ? globalThis.__schmiedeCore : null;
        if (!sc || !sc.RHO || !sc.MAT || !sc.MAT.stahl) AnazhRealm._kernPflichtBruch("schmiede:RHO/MAT");
        const T = typeof globalThis !== "undefined" ? globalThis.__tetrapodaCore : null;
        const fleisch = T && T.MASSSTAB ? T.MASSSTAB.dichteKgM3 : NaN;
        if (!(fleisch > 0)) AnazhRealm._kernPflichtBruch("tetrapoda:MASSSTAB.dichteKgM3");
        const K = typeof globalThis !== "undefined" ? globalThis.__koerperCore : null;
        const leib = K && K.LEIB ? K.LEIB.dichteKgM3 : NaN;
        if (!(leib > 0)) AnazhRealm._kernPflichtBruch("koerper:LEIB.dichteKgM3");
        const FG = AnazhRealm._fahrGesetz();
        const im = (o, k) => ({ get: () => o[k], set: (v) => (o[k] = v) });
        // DIE PHYSIK DER ZEILE IST DAS STOFF-GESETZ (w28-stoff-gesetz, schmiede-core `STOFF_GESETZ`): Dichte, E-Modul, Streck- und
        // Bruchfestigkeit, Brechzahl und Abbe-Zahl, Wärme, Schmelze und Dämpfung jedes Stoffs sind EIN Zugriff auf seine Zeile
        // dort — Stahl, Eisen und Bronze folgen aus ihren Teilen (Eisen + Zementit, Kupfer + Zinn). Bis w28 standen ρ hier
        // (RHO, 17 Zahlen) und c, T_schmelz, E und η in der Tafel SI darunter (84 Zahlen), die Metalle lasen MAT der Schmiede.
        // Vier Dichten sind der Eintrag eines anderen Gesetzbuchs (`rhoVon` der Zeile), der Wirt verbindet sie (`verbinde`):
        const SG = sc.STOFF_GESETZ;
        if (!SG || !SG.zeile || !SG.SPALTEN || !SG.verbinde) AnazhRealm._kernPflichtBruch("schmiede:STOFF_GESETZ");
        const wert = (v) => ({ get: () => v, set: (n) => (v = n) });
        SG.verbinde("fleisch", wert(fleisch));
        SG.verbinde("leib", wert(leib));
        SG.verbinde("blech", wert(FG.huelleDichte * FG.wasserRho));
        SG.verbinde("wasser", im(globalThis.__vehicleCore.FAHR.wasser, "rho"));
        // DIE HAFTUNG DES RADS (fahrzeug.K1): je Stoff, auf dem ein Rad stehen kann, μ des Reifens trocken und voll nass (`muRad`,
        // `muRadNass`; Bezug der Asphalt des Labors, μ 1) — Tafel-Werte der Reibung Reifen auf Fahrbahn: verdichtete Erde
        // 0,7/0,45, Gras 0,4/0,2, rauer Fels 0,8/0,55, Bohle 0,65/0,4, Metall 0,6/0,35, Laubstreu 0,45/0,2. Leser: der Reibkreis am
        // Wagen (`_fahrHaft`). Die Stoffe der Leiber tragen keine — unter dem Rad liegt nie Fleisch —, und kraut, die Mahd im
        // Beutel, auch nicht: die Wiese unter Rad, Huf und Schritt ist EINE Zeile, gras. μ des Leibs (`mu`) und μ des Rads sind
        // zwei Paare (Huf auf Fels 0,6, Reifen auf Fels 0,8), je eine Spalte derselben Zeile.
        // DIE STEIFIGKEIT (halten.K2): E in Pa, der Elastizitäts-Modul — der Treffer klingt aus ihm (klang trefferPaar, Hertz: der
        // Kontakt zweier Stoffe ist so kurz, wie E* = 1/(1/E₁ + 1/E₂) es erlaubt). Die Zahl steht seit w28 in der
        // Zeile des Stoff-Gesetzes (schmiede-core; die Metalle folgen dort aus ihren Teilen), eine Flüssigkeit trägt ihren
        // Kompressions-Modul. Tafel-Werte (Engineering ToolBox): Granit 50 GPa, Eiche längs
        // 11 GPa, Quarzglas 72 GPa, Leder 0,2 GPa, kortikaler Knochen 18 GPa, Haut und Gewebe 1 MPa, Keratin (Federn, Schuppen)
        // 2,5 GPa, Holzkohle 3 GPa, Blatt und Halm 50 MPa, verdichteter Boden 50 MPa, Aluminium (die Hülle) 70 GPa, Wasser
        // (K) 2,2 GPa, Eis 9 GPa.
        // DIE DÄMPFUNG UND DIE KÖRNUNG (klang.K4, w26-klang-schritt): η der Verlustfaktor (Cremer, Heckl, Petersson,
        // Structure-Borne Sound, Tafel der Verlustfaktoren): Stahl 0,0001–0,0006, Messing und Bronze 0,001, Gusseisen 0,001–0,01,
        // Glas 0,0006–0,002, Beton und Mauerwerk 0,005–0,02, Eiche 0,008–0,01, Leder und Kork 0,1–0,17, trockener Sand 0,12–0,6,
        // Gewebe und Gummi 0,1–1; das Wasser schwingt in seinen Blasen (klang SUBSTANZ.wasser: β = 0,043·f0 + 0,0014·f0^1,5 bei
        // 1 kHz → η = β/(π·f0) ≈ 0,03). Die Körnung d: der Halm ein Zylinder der Dicke 4/σ, das Blatt eine Platte der Dicke 2/σ
        // (σ die Oberfläche je Volumen der Brennstoff-Modelle unten: Gras 0,35 mm, Laub 0,24 mm), die Krume des Bodens 2 mm, der
        // Stängel des Krauts 1 mm, die Brocken der Glut 3 mm, der Tropfen des Spritzers 3 mm; ein fester Stoff trägt keine.
        // DAS KORN DES MIKRO-RELIEFS (material.K2, w28-himmel-korn; Leser `_mikroStoff`): die Amplitude, mit der die Höhe der Oktaven
        // am Schirm die Albedo des Stoffs moduliert (1 + korn · h, h streut `TERRAIN_BUMP.streu` 0,142) — die Zeile `erde` trägt den
        // offenen Boden, die Zeile `stein` die Fels-Gestalt und den Stein-Rahmen (dessen Gesetz-Zeile nennt den Anteil am Relief,
        // porta STEIN_GESETZ `korn`); ohne Zahl trägt ein Stoff kein Mikro-Relief. Je Stoff das KLEINSTE Korn, das die Arm-Linse nah
        // als Korn liest (material.K2#1: glatte Blöcke ≤ 0,09 und nyquist ≤ 0,12 auf 0,5 / 1 / 2 m). GEMESSEN (Radeon 890M, live
        // gestellt in EINER Welt): Fels 0,6 glatt 0,112 / 0,085 / 0,044 — 0,75 glatt 0,041 / 0,031 / 0,016, nyquist 0,106 / 0,106 /
        // 0,114; Boden der Mess-Wiese 0,6 glatt 0,460 / 0,388 / 0,381, 0,9 glatt 0,060 / 0,047 / 0,091 — 0,95 glatt 0,038 / 0,030 /
        // 0,069, nyquist 0,068 / 0,078 / 0,106. Bis dahin trug jede Fläche EINE Zahl (`TERRAIN_BUMP.korn`: 2,0, seit w28-stadt-grund
        // 0,6 — das Korn überdeckte den Bruchton des Kopfsteins); das Kopfstein trägt seit w28-stein-kamm kein Mikro-Korn mehr.
        // prettier-ignore
        const SI = {
            //         μ     T_zünd  μ Rad  nass  d        Korn
            stein:    [0.6,  null,   0.8,   0.55, null,    0.75],
            holz:     [0.6,  573,    0.65,  0.4,  null],
            eisen:    [0.5,  null,   0.6,   0.35, null],
            bronze:   [0.5,  null,   0.6,   0.35, null],
            stahl:    [0.5,  null,   0.6,   0.35, null],
            quarz:    [0.6,  null,   0.6,   0.35, null],
            leder:    [0.6,  573,    null,  null, null],
            knochen:  [0.5,  null,   null,  null, null],
            fleisch:  [0.5,  null,   null,  null, null],
            leib:     [0.5,  null,   null,  null, null],
            federn:   [0.4,  573,    null,  null, null],
            schuppen: [0.4,  null,   null,  null, null],
            glut:     [0.6,  623,    0.6,   0.45, 0.003],
            laub:     [0.4,  523,    0.45,  0.2,  0.000244],
            erde:     [0.6,  null,   0.7,   0.45, 0.002,   0.95],
            donnerkorn: [0.6, 573,   null,  null, 0.002],
            kraut:    [0.4,  533,    null,  null, 0.001],
            essenz:   [null, null,   null,  null, 0.003],
            blech:    [0.5,  null,   0.6,   0.35, null],
            gras:     [0.6,  533,    0.4,   0.2,  0.000348],
            wasser:   [null, null,   null,  null, 0.003],
            eis:      [0.05, null,   0.1,   0.07, null],
        };
        // DER BODEN UNTER DEM RAD (fahrzeug-medium): je weichem Stoff sein Druck-Einsinken-Satz p = (kc/b + kφ)·zⁿ (Bekker; n,
        // kc in kN/m^(n+1), kφ in kN/m^(n+2)), trocken und voll nass — das Rad sinkt, verdichtet und widersteht nach ihm (vehicle
        // `radImBoden`, Leser `_fahrGrund`). Tafel-Werte (Wong, Theory of Ground Vehicles 2001, wiedergegeben in NASA/TM-20250006958
        // Tafel 1): Lean Clay bei 22 % Wasser n 0,2 · kc 16,43 · kφ 1 724,69, bei 32 % n 0,15 · kc 1,52 · kφ 119,61. Die Wiese und
        // der Waldboden stehen auf derselben Erde (Wong kennt keinen Wurzelfilz); Fels, Pflaster, Bohle, Metall, Glut und Eis sind
        // fester Grund (keine Zeile: das Rad sinkt nicht). Und das Eis greift mit μ 0,1 (die Tafel des SAE 960959: „ein Kennwert
        // 0,10“, Wong 1993 S. 26 die Spitze 0,10), unter seinem Schmelz-Film mit Wongs Gleit-Wert 0,07 (glattes Eis 0,054–0,19,
        // Sokolovskij 2007) — bis hier stand unter dem Rad nie Eis (der Wagen las den Boden des Felds, nie den Spiegel).
        const LEHM = Object.freeze({
            trocken: Object.freeze({ n: 0.2, kc: 16.43, kphi: 1724.69 }),
            nass: Object.freeze({ n: 0.15, kc: 1.52, kphi: 119.61 }),
        });
        const BODEN = { erde: LEHM, gras: LEHM, laub: LEHM };
        // die Spalten L und k (oben): nur das Eis wächst im Kern; L_v des Wassers (2,257 MJ/kg) trocknet das Bett vor der Zündung
        const PHASE = { eis: { L: 334000, k: 2.2 }, wasser: { Lv: 2257000 } };
        // prettier-ignore
        const BRENN = {
            gras: { sigma: 11483, last: 0.166, tiefe: AnazhRealm.GRASS_BLADE_H, heiz: 18608000, mx: 0.12 },
            laub: { sigma: 8202, last: 0.654, tiefe: 0.061, heiz: 18608000, mx: 0.25 },
        };
        // DIE OPTIK DER ZEILE (material.K5): Rauheit (r184 `roughness`, α = r²) und Metall (0 | 1) stehen seit w28 in der Zeile des
        // Stoff-Gesetzes (die Spalte `rauheit`; `metall` folgt dort aus der Bindung) — die EINE Quelle jedes Stoffs,
        // der aus einer Zeile baut (`_stoffOptik` → `_buildPbrNodeMaterial`); eine Änderung wirkt sofort in jedem gebauten Stoff
        // (`_stoffOptikWirkt`). Wo eine gemessene BRDF die Klasse trägt, ist r die Form ihrer Spitze unter r184s GGX:
        // MERL (Matusik et al. 2003, 100 gemessene Stoffe), gelesen über die NBRDF-Netze von Sztrajman et al. 2021 (github
        // asztr/Neural-BRDF, data/merl_nbrdf.zip), bei θd 25° die Breite θ50 (Median der Spitzen-Energie über θh 0–20°) und
        // die Spitze ρ (mittlere BRDF in θh ≤ 1° je Spitzen-Energie, 1/sr) — beide frei von der Absolut-Skala der MERL-Daten
        // (ihr weißer Diffus-Ball trägt nur 0,30 Albedo). Eisen: black-oxidized-steel 11,09° / 8,2 → r 0,54 (10,73° / 6,8);
        // Bronze: alum-bronze 7,79° / 51 und brass 1,31° / 471 → r 0,25 (3,51° / 77); Stahl: steel, ss440, chrome-steel
        // 0,45–0,47° / 717–775 → r 0,09 (0,47° / 860); Quarz: black-obsidian 0,63° / 699 und aventurnine 1,45° / 437 →
        // r 0,135 (1,05° / 500); Blech (Lack ohne Klarlack): blue-, gold-, green-, silver-metallic-paint(2) 7,87–9,49° /
        // 10–13,3 → r 0,44 (8,77° / 11). Ohne Exemplar (MERL kennt kein rohes Holz, keinen rauen Fels, kein Leder) gilt die
        // Zahl, die die Tags bis material.K5 herleiteten. Das Soll der Kugel-Bühne (die Bänder je Klasse) trägt ihre Station.
        // DIE ANTWORT AUF DAS ALTER: die Schichten jedes Stoffs, der verwittert, aus dem EINEN Gesetz des Alters (`_alterGesetz`)
        const ALTER = AnazhRealm._alterGesetz();
        const welt = this;
        // Stahl, Blech und Leib sind Stoffe der Körper (die Klinge der Schmiede, die Hülle des Wagens, der Mensch), Gras, Wasser
        // und Eis Stoffe der Welt, keine Bau-Stoffe: die Welt hat keine Quelle, aus der man sie sammelt, die Werkstatt bietet sie
        // nicht an (`bauStoff`).
        const keinBauStoff = ["stahl", "blech", "leib", "gras", "wasser", "eis"];
        const make = (name, label, color, tags) => {
            const si = SI[name];
            const g = SG.zeile(name);
            if (!si || !(g.eta > 0))
                AnazhRealm._kernPflichtBruch("STOFF-TAFEL " + name + ": Wirkungs-Spalten und Dämpfung η");
            const z = {
                name,
                etikett: [label],
                builtIn: true,
                color,
                tags: { ...AnazhRealm.MATERIAL_TAG_DEFAULTS, ...tags },
                mu: si[0],
                tZuend: si[1],
                muRad: si[2],
                muRadNass: si[3],
                koernung: si[4],
                korn: si[5] ?? null,
                bindung: g.bindung,
                ...PHASE[name],
                brenn: BRENN[name] ? Object.freeze(BRENN[name]) : null,
                radBoden: BODEN[name] || null,
            };
            // die Spalten des Gesetzes: je ein Zugriff auf die Zeile im Kern (wer sie ändert, ändert Klinge, Treffer, Schritt,
            // Knick-Last, Brennpunkt und Spiegel); die Dichte zählt den Stoff-Stand, an dem die Gedächtnisse der Masse hängen
            for (const k of SG.SPALTEN) {
                const q = im(g, k);
                Object.defineProperty(z, k, {
                    enumerable: true,
                    get: q.get,
                    set: (v) => {
                        q.set(v === null ? null : +v);
                        if (k === "rho") AnazhRealm._stoffStand = (AnazhRealm._stoffStand || 0) + 1;
                        if ((k === "n" || k === "abbe" || k === "rho") && (name === "wasser" || name === "eis"))
                            welt._wasserOptikWirkt();
                        if (k === "rauheit") welt._stoffOptikWirkt(name);
                    },
                });
            }
            if (!(z.rho > 0)) throw new Error("STOFF-ZEILE ohne Dichte: " + name);
            // DIE SCHALLGESCHWINDIGKEIT folgt aus der Zeile (√(E/ρ), m/s): der Ton eines Treffers liest sie (klang trefferPaar)
            Object.defineProperty(z, "schall", { enumerable: true, get: () => g.schall });
            if (keinBauStoff.includes(name)) z.bauStoff = false;
            if (ALTER[name]) z.alter = ALTER[name];
            if (!Number.isFinite(g.rauheit))
                AnazhRealm._kernPflichtBruch("STOFF-TAFEL " + name + ": die Optik (Rauheit)");
            Object.defineProperty(z, "metall", {
                enumerable: true,
                get: () => g.metall,
                set: (v) => {
                    g.metall = v;
                    welt._stoffOptikWirkt(name);
                },
            });
            return z;
        };
        const list = [
            make("stein", "stoff.stein", 0x7a7a7a, {
                härte: 0.65,
                dichte: 0.85,
                zähigkeit: 0.3,
                wärmeleitung: 0.25,
                resoniert: 0.3,
            }),
            // das Holz der Welt ist die Vorgabe-Art des Holz-Gesetzes im Gebrauch (schmiede-core `holzBild`: Eiche, geölt, im
            // Bestand — baukasten-holz K1); bis K1 stand hier ein eigenes Braun 0x5e3a1c ohne Art
            make("holz", "stoff.holz", SG.holzBild("holz").hex, {
                härte: 0.2,
                dichte: 0.4,
                zähigkeit: 0.6,
                wärmeleitung: 0.15,
                magieleitung: 0.3,
                brennbar: 0.8,
                resoniert: 0.5,
                lebendig: 0.7,
            }),
            make("eisen", "stoff.eisen", 0x484850, {
                härte: 0.75,
                dichte: 0.9,
                zähigkeit: 0.65,
                wärmeleitung: 0.7,
                stromleitung: 0.85,
                resoniert: 0.6,
            }),
            make("bronze", "stoff.bronze", 0xa97b3c, {
                härte: 0.55,
                dichte: 0.88,
                zähigkeit: 0.7,
                wärmeleitung: 0.75,
                stromleitung: 0.7,
                magieleitung: 0.25,
                resoniert: 0.75,
            }),
            // stahl: die Klingen der Schmiede (MAT.stahl) — härter und spröder als Eisen.
            make("stahl", "stoff.stahl", 0x6d7179, {
                härte: 0.85,
                dichte: 0.9,
                zähigkeit: 0.55,
                wärmeleitung: 0.6,
                stromleitung: 0.8,
                resoniert: 0.7,
            }),
            make("quarz", "stoff.quarz", 0xcce6f5, {
                härte: 0.7,
                dichte: 0.65,
                zähigkeit: 0.15,
                magieleitung: 0.85,
                transparent: 0.95,
                resoniert: 0.9,
            }),
            make("leder", "stoff.leder", 0xa07050, {
                härte: 0.15,
                dichte: 0.35,
                zähigkeit: 0.75,
                magieleitung: 0.2,
                brennbar: 0.7,
                lebendig: 0.3,
            }),
            // Körper-Materialien: lebendig=1 markiert sie körper-fähig; sonst dieselbe MATERIAL_TAG_KEYS-Sprache
            // (auch für Bauwerke nutzbar).
            make("knochen", "stoff.knochen", 0xe8dfc4, {
                härte: 0.8,
                dichte: 0.6,
                zähigkeit: 0.5,
                resoniert: 0.4,
                lebendig: 1.0,
            }),
            make("fleisch", "stoff.fleisch", 0xb55050, {
                härte: 0.15,
                dichte: 0.4,
                zähigkeit: 0.75,
                wärmeleitung: 0.45,
                brennbar: 0.35,
                lebendig: 1.0,
            }),
            // leib: der Leib des Menschen (Gewebe samt der Luft der Lunge) — wie das Fleisch, knapp leichter als Wasser.
            make("leib", "stoff.leib", 0xc98f73, {
                härte: 0.15,
                dichte: 0.4,
                zähigkeit: 0.75,
                wärmeleitung: 0.45,
                brennbar: 0.35,
                lebendig: 1.0,
            }),
            make("federn", "stoff.federn", 0xf2c870, {
                härte: 0.1,
                dichte: 0.1,
                zähigkeit: 0.3,
                wärmeleitung: 0.7,
                magieleitung: 0.55,
                brennbar: 0.7,
                resoniert: 0.5,
                lebendig: 1.0,
            }),
            make("schuppen", "stoff.schuppen", 0x355c3a, {
                härte: 0.9,
                dichte: 0.85,
                zähigkeit: 0.8,
                wärmeleitung: 0.55,
                stromleitung: 0.3,
                magieleitung: 0.45,
                resoniert: 0.45,
                lebendig: 1.0,
            }),
            make("glut", "stoff.glut", 0xff5a14, {
                härte: 0.1,
                dichte: 0.25,
                zähigkeit: 0.2,
                wärmeleitung: 0.95,
                magieleitung: 0.75,
                brennbar: 1.0,
                resoniert: 0.65,
                lebendig: 1.0,
            }),
            // laub: Kronen-Material — leicht (dichte 0.1), magieleitend, brennbar, lebendig; über die
            // baum_*-Baupläne der einzige Vegetations-Pfad.
            make("laub", "stoff.laub", 0x2b5e2c, {
                härte: 0.05,
                dichte: 0.1,
                zähigkeit: 0.4,
                wärmeleitung: 0.2,
                magieleitung: 0.35,
                brennbar: 0.85,
                resoniert: 0.45,
                lebendig: 1.0,
            }),
            // erde: Material lebendig-getriebener Regionen (der Terrain-Shader blendet `earthCol` über
            // `lebendig` ein). Weich, lebendig, mäßig dicht.
            make("erde", "stoff.erde", 0x6e5038, {
                härte: 0.2,
                dichte: 0.55,
                zähigkeit: 0.4,
                wärmeleitung: 0.1,
                lebendig: 0.55,
            }),
            // ALCHEMIE-MATERIALIEN: `kraut` (pflanzlich, die Ernte der Nah-Streu — Farn · Schilf · Gestrüpp · Blume;
            // tag-nah an laub → die Trank-Rolle bleibt consumable), `essenz` (stark magieleitend; ihre Ernte — Sporen und
            // Pollen der Klein-Streu — fiel mit dem Waldboden 04.10., die Welt trägt keine Quelle mehr). Trank-Baupläne
            // tragen sie als Part-Material → `brewConsumable` zieht gesammelte Zutaten: pflücken → brauen → trinken.
            make("kraut", "stoff.kraut", 0x4e9a3c, {
                härte: 0.05,
                dichte: 0.08,
                zähigkeit: 0.3,
                wärmeleitung: 0.1,
                magieleitung: 0.3,
                brennbar: 0.7,
                resoniert: 0.35,
                lebendig: 1.0,
            }),
            // DONNERKORN (same.physik.reaktion#2): ein Stoff der Welt, loses dunkles Korn — der eine Stoff, dessen Zeile im
            // Stoff-Gesetz die Spalte q trägt (J/kg): erreicht ihn das Feuer, setzt er schlagartig um und seine Masse mal q ist
            // die Energie der Druckwelle (`_ladungJ` → `_druckWelle`). Er zündet wie Holz (573 K, das Brennglas erreicht ihn).
            // Die Welt trägt keine Quelle, aus der man ihn sammelt; das Donnerfass (`donnerfass`) steht im Katalog des Schöpfers.
            make("donnerkorn", "stoff.donnerkorn", 0x3d3a40, {
                härte: 0.15,
                dichte: 0.4,
                zähigkeit: 0.1,
                wärmeleitung: 0.15,
                brennbar: 1.0,
            }),
            make("essenz", "stoff.essenz", 0x9fd8ff, {
                härte: 0.02,
                dichte: 0.05,
                zähigkeit: 0.1,
                magieleitung: 0.95,
                transparent: 0.8,
                resoniert: 0.8,
                lebendig: 0.6,
            }),
            // blech: die Hülle des Wagens (Stahl, Aluminium, Kunststoff, Gummi, Glas, Fluide — der Mix des Fahr-Kerns).
            make("blech", "stoff.blech", 0x8c9196, {
                härte: 0.5,
                dichte: 0.75,
                zähigkeit: 0.7,
                wärmeleitung: 0.6,
                stromleitung: 0.8,
                resoniert: 0.65,
            }),
            // DIE STOFFE DER WELT (stoffe.K1): das Gras der Wiese (der Boden, wo die Boden-Karte Wiese zeichnet), das Wasser
            // der EINEN Wasser-Wahrheit und seine feste Phase, das Eis.
            make("gras", "stoff.gras", 0x4f8f2f, {
                härte: 0.05,
                dichte: 0.08,
                zähigkeit: 0.3,
                wärmeleitung: 0.1,
                brennbar: 0.75,
                resoniert: 0.3,
                lebendig: 1.0,
            }),
            make("wasser", "stoff.wasser", 0x2a5d7a, {
                dichte: 0.25,
                wärmeleitung: 0.6,
                magieleitung: 0.3,
                transparent: 0.9,
                lebendig: 0.2,
            }),
            make("eis", "stoff.eis", 0xcfe6f0, {
                härte: 0.4,
                dichte: 0.55,
                zähigkeit: 0.2,
                wärmeleitung: 0.5,
                transparent: 0.7,
                resoniert: 0.5,
            }),
        ];
        const out = {};
        for (const m of list) out[m.name] = AnazhRealm._etikett(m);
        // was die Häuser vom Holz dieses Buchs lesen (`_holzStempel`): der Tausch der Schmiede vergleicht es
        this._holzStempelWert = AnazhRealm._holzStempel();
        this._verschleissStempelWert = AnazhRealm._verschleissStempel();
        return out;
    }
    // DIE STOFFE DES GETAUSCHTEN SCHMIEDE-BUCHS (heiss-tausch, `KERN_TAUSCH.schmiede`, `kernTausch`): jede Zeile der Welt liest ab
    // jetzt die Zeile des NEUEN Stoff-Gesetzes — die Zeilen entstehen neu (kein Leser hält eine über den Ruf hinaus: jeder fragt
    // `state.materials[name]`), ihre Spalten zeigen auf das neue Buch (`_defaultMaterials` baut die Zugriffe und verbindet die
    // Dichten der anderen Bücher neu). Der Stoff-Stand zählt (jedes Gedächtnis der Masse fällt), die gebauten Stoffe tragen
    // Rauheit und Metall der neuen Zeile, das Wasser seine Optik; die Kapseln der Geräte fallen (sie entstehen beim nächsten Stoß
    // aus dem neuen Buch). Die Häuser bauen NUR neu, wenn das Holz-Gesetz ein anderes Bild gibt (`_holzStempel`, Gebot 7: die
    // Kosten an der Änderung) — ihr Holz wählt die Schmiede (`holzWahl`, `holzBild`); bis hier baute jeder Schmiede-Tausch
    // jedes Haus im Blick neu (Radeon, 4496: 171 Häuser, 12,2 s bis die Welt stand, der Tausch selbst 0,36 s).
    _stoffeNeu() {
        const holzVorher = this._holzStempelWert;
        const verschleissVorher = this._verschleissStempelWert;
        const neu = this._defaultMaterials();
        const st = this.state;
        const mats = st.materials || (st.materials = {});
        for (const name of Object.keys(neu)) mats[name] = neu[name];
        AnazhRealm._stoffStand = (AnazhRealm._stoffStand || 0) + 1;
        for (const name of Object.keys(neu)) this._stoffOptikWirkt(name);
        this._wasserOptikWirkt();
        let kaps = 0;
        for (const e of st.architectures || [])
            if (e && e._geraetKaps) {
                e._geraetKaps = null;
                kaps++;
            }
        const holzNeu = holzVorher !== this._holzStempelWert;
        const haeuser = holzNeu ? this._kernWerkeNeu("fachwerk") : 0;
        // DER VERSCHLEISS DER WAGEN (patina5): der Wagen altert am Stoff-Gesetz dieses Buchs (vehicle-core `buildInstance` →
        // `verschleissGruppe`) — gibt das neue Gesetz ein anderes Alter (`_verschleissStempel`), bauen die Wagen im Blick neu; bis hier
        // trug ein Tausch der Schmiede den Rost nur in die Klingen, die Wagen der Welt standen im alten Alter, bis die Seite neu lud
        const wagen = verschleissVorher !== this._verschleissStempelWert ? this._kernWerkeNeu("vehicle") : 0;
        this.log(
            `KERN-TAUSCH schmiede: ${Object.keys(neu).length} Stoff-Zeilen neu gebunden, ${kaps} Geräte-Kapseln, ` +
                (holzNeu
                    ? `das Holz-Gesetz gibt ein neues Bild: ${haeuser} Häuser warten`
                    : "das Holz-Gesetz gibt dasselbe Bild") +
                (wagen ? `, das Verschleiß-Gesetz gibt ein neues Alter: ${wagen} Wagen warten` : ""),
            "INFO"
        );
        return haeuser + wagen;
    }
    // DER STEMPEL DES HOLZ-GESETZES (`_stoffeNeu`): was ein Haus vom Holz der Schmiede liest, als EINE Zeichenkette — das Bild jeder
    // Art in jeder Behandlung über die Alter des Baus (`holzBild`), die Wahl jeder Verwendung in jeder Lage und jedem Auftrag
    // (`holzWahl`), die Zeile jeder Art (`zeile`) und das Silber. Gleich vor und nach einem Tausch: kein Haus baut neu.
    // DER STEMPEL DES VERSCHLEISS-GESETZES (`_stoffeNeu`, patina5): was ein Wagen vom Alter seiner Stoffe liest, als EINE Zeichenkette —
    // das Gesetz jedes Stoff-Worts über die Alter 0 · 5 · 20 · 80 in zwei Klimata (die Heimat und die nasse Küste), die Werte seines Flecks
    // (`verschleissWerte`) und der Bau des Knotens (`verschleissKnoten`, `verschleissOrtStoff`: ein neuer Graph ist ein neues Bild).
    static _verschleissStempel() {
        const SG = globalThis.__schmiedeCore.STOFF_GESETZ;
        if (typeof SG.verschleiss !== "function") return "";
        const teil = [String(SG.verschleissKnoten), String(SG.verschleissOrtStoff)];
        for (const wort of Object.keys(SG.VERSCHLEISS.wort))
            for (const klima of [null, { niederschlagMm: 1200, kuesteM: 50 }])
                for (const a of [0, 5, 20, 80]) {
                    const v = SG.verschleiss({ stoff: wort, lin: [0.3, 0.2, 0.1], rauheit: 0.4, metall: 0.5, grund: wort === "lack" ? "eisen" : null }, a, klima, 0); // prettier-ignore
                    teil.push(
                        v.hex,
                        v.rauheit,
                        v.metall,
                        v.fleck && SG.verschleissWerte ? SG.verschleissWerte(v.fleck).schluessel : ""
                    );
                }
        return teil.join("|");
    }
    static _holzStempel() {
        const SG = globalThis.__schmiedeCore.STOFF_GESETZ,
            H = SG.HOLZ,
            teil = [H.silber];
        for (const art of Object.keys(H.arten)) {
            teil.push(JSON.stringify(SG.zeile(art)));
            for (const beh of H.behandlungen)
                for (const a of [null, 0, 5, 25, 100, 250]) teil.push(SG.holzBild(art + ":" + beh, a).hex);
        }
        for (const v of Object.keys(H.verwendung))
            for (const l of [null, ...Object.keys(H.lage)])
                for (const b of [null, ...H.behandlungen]) {
                    let w;
                    try {
                        w = SG.holzWahl(v, l, b);
                    } catch (e) {
                        w = "-";
                    }
                    teil.push(w);
                }
        return teil.join("|");
    }

    // DAS GESETZ DES ALTERS (stoffe.K4, `_werkAlter` → `_alterKern`) — EINE Tafel je Art, die verwittert: Holz, Eisen, Stein, Putz.
    // Je Art ihre SCHICHTEN — je Schicht das Ziel der Fläche (lineare Albedo), die Tage, in denen Zeit und Nässe-Dosis sie 63 %
    // dorthin tragen (null: die Achse wirkt nicht), und die Lage, an der sie wächst (die Exposition, `_alterLage`: frei · nord ·
    // oben · lauf · regen).
    //   holz   vergraut zum Silber, wo der REGEN die Fläche erreicht (`regen`: oben voll, senkrecht der Schlagregen der Wetterseite,
    //          im Lee sein Rest, die Unterseite nie): das Licht baut das Lignin der Oberfläche ab, die Abbau-Stoffe sind erst braun,
    //          der Regen wäscht sie aus und lässt die lose Zellulose silbergrau stehen (USDA Wood Handbook 2021 Kap. 16; Feist 1983:
    //          bewittertes Holz in einem Jahr silbergrau, sRGB 0x6b665e) — wo kein Regen hinkommt (das Lee, unter dem Dach), bleibt
    //          es braun. Bis front-stoff vergraute es an jeder freien Fläche gleich: Wetterseite und Lee standen in einem Ton.
    //   eisen  rostet NUR nass (die Oxidation braucht den Wasserfilm; Rost FeO(OH) ockerbraun sRGB 0x8c5426, Farbton 25°) an jeder
    //          freien Fläche.
    //   stein  trägt das Leben des Fels-Gesetzes (gelaende-core `FELS`, die EINE Farbe jedes Bewuchses): das Moos nur nass und nur
    //          an der Nordseite (schattig, lange nass), die Krustenflechte OBEN (sie lebt vom Tau, wächst auch trocken — langsam,
    //          im Regen schneller; die Dachflechte alter Ziegel und Mauerkronen), die Algen im REGEN-LAUF (der Grünbelag, den das
    //          ablaufende Wasser auf der senkrechten Fläche nährt: je länger der Lauf über der Ecke, desto mehr, auf der Wetterseite
    //          voll — nur nass).
    //   putz   der mineralische Putz und das Gefach tragen den GRÜNBELAG (Algen, derselbe Bewuchs `FELS.moos`) an den Seiten, die
    //          lange nass stehen: an der Nordseite auch trocken — der Tau der Nacht (die Fassade strahlt unter die Luft ab, Fraunhofer
    //          IBP) nährt ihn jeden Tag —, und im Regen-Lauf der Wetterseite schneller als am Stein (der Putz hält das Wasser in
    //          seinen Poren); West- und Nordfassaden tragen ihn signifikant häufiger als Ost und Süd (Umweltbundesamt Texte 17/2016,
    //          Feldbestand von Wärmedämm-Verbundsystemen). Keine Flechte oben: die Putzfläche steht senkrecht. DIE ZEIT: der
    //          Aufwuchs zeigt sich „meistens in den ersten Jahren nach Fertigstellung" (Fraunhofer IBP, Krus · Fitz · Holm ·
    //          Sedlbauer) — gelesen als ein Viertel des Wegs zum vollen Belag (P = 0,25) nach ZWEI Jahren, je zur Hälfte aus dem Tau
    //          (`zeitTage` 5 000: 730 d ÷ 0,144) und aus dem Regen (`nassTage` 1 500: 2 × 111,7 Regen-Tage des Dorfs ÷ 0,144). Der
    //          Ablauf trägt dieselbe Zeit, seine Lage sammelt das Wasser. Bis hier standen die Tage am Bild (Tau 400, Regen 50/40):
    //          das Dorf trug nach EINEM Jahr eine einheitlich olivgrüne Wetterseite (Bildpaar front-stoff, römisches Haus).
    //          Bis front-stoff alterte der Putz als Stein.
    // Leser: die Zeile jedes Stoffs der Welt mit derselben Art (`_defaultMaterials`: Holz, Eisen, Stein — das Bau-Teil
    // `_werkAlterFaerbe`; ein eigener Stoff altert wie sein Verwandter, `_stoff`) und jeder gesetzte Bau im Satz seines Stoffs
    // (`_satzAlter`: die Art seines Gefüges nennt die Tafel, `WERK_ALTER.art`, sonst seine Seh-Klasse). Gemerkt; die Zeilen sind
    // gefroren.
    static _alterGesetz() {
        if (AnazhRealm._alterGesetzMerk) return AnazhRealm._alterGesetzMerk;
        const FELS = globalThis.__gelaendeCore && globalThis.__gelaendeCore.FELS;
        if (!FELS || !FELS.moos || !FELS.flechte) AnazhRealm._kernPflichtBruch("gelaende:FELS.moos/flechte");
        const MOOS = FELS.moos.slice(0, 3);
        // das Silber des bewitterten Holzes trägt das Holz-Gesetz (schmiede-core `HOLZ.silber`, baukasten-holz K1)
        const SC = globalThis.__schmiedeCore;
        if (!SC || !SC.STOFF_GESETZ || !SC.STOFF_GESETZ.HOLZ)
            AnazhRealm._kernPflichtBruch("schmiede:STOFF_GESETZ.HOLZ");
        const HOLZ_SILBER = SC.STOFF_GESETZ.HOLZ.silber;
        const lin = (h) =>
            [16, 8, 0].map((k) => {
                const c = ((h >> k) & 0xff) / 255;
                return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
            });
        // prettier-ignore
        const ALTER = {
            holz: [{ ziel: lin(HOLZ_SILBER), zeitTage: 200, nassTage: 40, lage: "regen" }],
            eisen: [{ ziel: lin(0x8c5426), zeitTage: null, nassTage: 10, lage: "frei" }],
            stein: [
                { ziel: MOOS, zeitTage: null, nassTage: 40, lage: "nord" },
                { ziel: FELS.flechte.slice(0, 3), zeitTage: 300, nassTage: 60, lage: "oben" },
                { ziel: MOOS, zeitTage: null, nassTage: 60, lage: "lauf" },
            ],
            putz: [
                { ziel: MOOS, zeitTage: 5000, nassTage: 1500, lage: "nord" },
                { ziel: MOOS, zeitTage: null, nassTage: 1500, lage: "lauf" },
            ],
        };
        const out = {};
        for (const [art, sch] of Object.entries(ALTER))
            out[art] = Object.freeze(
                sch.map((s) => Object.freeze(Object.assign({}, s, { ziel: Object.freeze(s.ziel.slice()) })))
            );
        return (AnazhRealm._alterGesetzMerk = Object.freeze(out));
    }

    // ### Werkzeuge + opChain + Präzision ###
    // Werkzeuge sind Datensätze: das Werkzeug bringt den Cap mit, keine hardcoded Op-Tabelle.
    _defaultTools() {
        // Generisch (domain=null) ist nur `hände` → Default-Rolle "architecture", wenn keine domain-Werkzeuge
        // in der opChain stecken. Domain-Werkzeuge bestimmen via _refreshBlueprintRoleEmergent die Rolle.
        const list = [
            {
                name: "hände",
                etikett: ["werk.werkzeug.haende"],
                opClass: "subtractive",
                opName: "hand_knap",
                precisionCap: 0.4,
                domain: null,
                isStarter: true,
                builtIn: true,
            },
            // `hände` = domain-NEUTRALE Faust-Baseline (Cap 0.4); Präzision steigt nur über die WERKSTATT (bessere
            // Esse → höherer Cap) und domain-Werkzeuge an domain-Werkstätten.
            // ### Domain-Werkzeuge ###
            // Eines je Nicht-Default-Domain; opClass (physikalische Bearbeitung) und domain (Werkstatt) sind
            // orthogonal — dieselbe opClass in mehreren Domains, eine domain mit mehreren opClasses.
            {
                name: "schmiede-hammer",
                etikett: ["werk.werkzeug.schmiede-hammer"],
                opClass: "plastic",
                opName: "forge_shape",
                precisionCap: 0.75,
                domain: "forging",
                // Kein Starter: die Domain-Werkzeuge sind die OP-BIBLIOTHEK (opClass/opName), aus der die platzierte
                // Werkstatt ihren Prozess zieht (`applyWorkshopProcessToPart`).
                isStarter: false,
                builtIn: true,
            },
            {
                name: "mörser",
                etikett: ["werk.werkzeug.moerser"],
                opClass: "additive",
                opName: "brew",
                precisionCap: 0.7,
                domain: "alchemy",
                isStarter: false,
                builtIn: true,
            },
            {
                name: "webstuhl-schiffchen",
                etikett: ["werk.werkzeug.webstuhl-schiffchen"],
                opClass: "additive",
                opName: "weave",
                precisionCap: 0.7,
                domain: "textile",
                isStarter: false,
                builtIn: true,
            },
            {
                name: "ritueller-stab",
                etikett: ["werk.werkzeug.ritueller-stab"],
                opClass: "phaseChange",
                opName: "imbue",
                precisionCap: 0.85,
                domain: "soulwork",
                isStarter: false,
                builtIn: true,
            },
            {
                name: "drehbank-meißel",
                etikett: ["werk.werkzeug.drehbank-meissel"],
                opClass: "subtractive",
                opName: "turn",
                precisionCap: 0.9,
                domain: "mechanism",
                isStarter: false,
                builtIn: true,
            },
        ];
        const out = {};
        for (const t of list) out[t.name] = AnazhRealm._etikett(t);
        return out;
    }

    // DAS GESETZ DER NAMEN (spielgang.K5): ein eingebautes Buch (Baupläne, Stoffe, Werkzeuge, Seelen) trägt den Schlüssel seiner
    // Zeile der Sprach-Tafel (`bau.…`, `stoff.…`, `werk.…`, `wesen.…`) und sein `label` den Namen in der Sprache des Spielers —
    // die Built-ins entstehen je Boot und werden nie gespeichert, so liest jeder Leser des Felds (Anzeige, Suche, KI, Tagebuch)
    // die EINE Zeile. Ein Name, den der SPIELER selbst vergab (eigener Bauplan, eigener Stoff, Import), bleibt, wie er
    // geschrieben wurde: der Leser zeigt die eingebaute Zeile, wenn es eine gibt, sonst den Namen des Spielers.
    _stoffName(id) {
        const m = this.state.materials && this.state.materials[id];
        return (m && m.label) || String(id);
    }

    // der Name eines Stoffs als WERT einer Zeile, die später neu gelesen wird: sein Etikett (eine Zeile der Tafel), sonst der
    // Name des Spielers
    _stoffZeile(id) {
        const m = this.state.materials && this.state.materials[id];
        return m && Array.isArray(m.etikett) ? m.etikett : this._stoffName(id);
    }

    // die Menge je Stoff („3× Holz“) in EINER Zeile, getrennt durch `trenner` — Leser: jede Kosten-, Fehlt- und Beute-Zeile
    _kostenText(menge, trenner = " · ") {
        return Object.entries(menge || {})
            .map(([m, n]) => this._t("stoff.menge", { n, stoff: this._stoffName(m) }))
            .join(trenner);
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_bau_vorlagen]);

// ===== ATLAS · Bau/vorlagen — Außen-Konstanten =====
// KIND_SUBSTANCE (unten) — die Judge-SUBSTANZ der Donor-Domänen + Werkzeug-Klasse als EINGEFRORENE
// Daten (einmal byte-genau gemünzt, Seed "anazh-realm-seed"; ein Re-Mint ist ein Vertrags-Akt).
// _foundryAutoRegisterSpecies liest bps[donor] ODER diese Tabelle (beides fehlt → kind registriert
// nicht). Parts = unsichtbare Substanz (Tags · Ω-PHYSIS · blockerAABBs · wield · sitz/fahrprofil);
// die Gestalt kommt immer aus dem Studio. Bewusst welt-invariant.
// ALT_DOPPEL — Schlüssel = Alt-Blueprint, Wert = sein Studio-Pendant (Provenienz). Sie bleiben
// ladefähig und funktional (Saves · Scatter · Hotbar · embody-Aliase); _defaultBlueprints stempelt
// sie donorOnly (das EINE W-A1-Versteck-Flag) + _altDoppel. fels_var* und kristall_var* stempeln an
// ihrer Bau-Schleife. Nicht hier: baum_eiche/birke/tanne/kiefer/erle — sie SIND die Katalog-Träger (Kiefer und Erle tragen
// seit landmarken-9 ihre eigene Studio-Art, kein Doppel der Fichte und der Weide).
AnazhRealm.ALT_DOPPEL = Object.freeze({
    stein_block: "basalt",
    kiesel: "geroell",
    felsbrocken: "geroell",
    felsbogen: "zacken",
    felsturm: "zacken",
    kristall_geode: "kristalle",
    reittier_holzross: "garage (fahrzeug_*, drive)",
    koerper_human: "mensch (koerperstudio)",
    koerper_wesen: "deer (tetrapoda)",
    koerper_wolf: "wolf (tetrapoda)",
    koerper_fuchs: "fox (tetrapoda)",
    koerper_baer: "bear (tetrapoda)",
});
// Der EINE Kampf-Koeffizienten-Leser: hpMax/damage/knockback/defense aus PRESETS.mensch.fx.kampf,
// Formel base + dichte-Tag·dichte + härte-Tag·haerte. Fail-closed.
AnazhRealm._kampfKoeff = function (stat) {
    const row = AnazhRealm.Gesetz("koerper:kampf." + stat, null);
    if (row && Number.isFinite(row.base) && Number.isFinite(row.dichte) && Number.isFinite(row.haerte)) return row;
    return AnazhRealm._kernPflichtBruch("koerper:kampf." + stat);
};
// wahrerwuchs §4.2-4.4 S3+S4 — die Zahl der Genom-gewürfelten Landmark-Formationen
// (Fels: Brocken/Stapel/Nadel/Geröll · Kristall: Einzel/Cluster/Geode/Druse), die der Scatter NACH dem
// Affinitäts-Sieg wählt. Die Glut streut ohne Pool: ihre Gestalten trägt das Gesetzbuch (fachwerk `feuerstelle`).
AnazhRealm.ROCK_VARIANTS = 12;
AnazhRealm.CRYSTAL_VARIANTS = 8;

// NAMENSRAUM-DOKTRIN (taille-spec §6): die NACKTEN Tags sind der anazh-KERN — ihre Bedeutung ist
// eingefroren (eine Achse kann nur sterben [Gewicht 0] oder additiv geboren werden [Default 0]).
// Präfixierte Tags (`x:…`/`<welt>:…`) REISEN (must-preserve) und resonieren nur, wenn eine lokale
// Signatur die Achse führt — must-ignore ist strukturell (computePartTags/_blueprintResonance
// iterieren nur KERN-/SIGNATUR-Achsen). Die Signatur-Tabellen (FORM_ROLE_/WORKSHOP_DOMAIN_/
// MOTION_ROLE_SIGNATURES, Gewichte, k) sind WELT-LOKAL — forkbar, nie Teil der Taille.
AnazhRealm.MATERIAL_TAG_KEYS = Object.freeze([
    "härte",
    "dichte",
    "zähigkeit",
    "wärmeleitung",
    "stromleitung",
    "magieleitung",
    "transparent",
    "brennbar",
    "resoniert",
    "lebendig",
]);
// HSL-Spannweite je Architektur-Instanz (seed-deterministisch aus entry.tintH/S/V;
// HISM-instanceColor): ±8 % Hue (kühles bis warmes Grün, nie grell), ±10 % Sättigung, ±6 % Helligkeit.
AnazhRealm.INSTANCE_TINT = Object.freeze({ rangeH: 0.08, rangeS: 0.1, rangeV: 0.06 });
AnazhRealm.MATERIAL_TAG_DEFAULTS = Object.freeze(
    AnazhRealm.MATERIAL_TAG_KEYS.reduce((acc, key) => {
        acc[key] = 0;
        return acc;
    }, {})
);
AnazhRealm.CONNECTION_SOLID_THRESHOLD = 0.7;
AnazhRealm.AXIS_CLASS_LABEL = Object.freeze({ physik: "gerechnet", konvention: "Welt-Konvention", form: "Form" });
// Der Name aus einer Namens-Tafel (Rollen, Achsen, Domänen, Affordanzen, Verben — ihre Werte sind Schlüssel der Sprach-Tafel,
// spielgang.K5): die eingebaute Zeile, sonst die rohe id (eine fremde Rolle, eine Achse aus einer anderen Welt).
AnazhRealm._tafelName = function (tafel, id) {
    return tafel && tafel[id] ? AnazhRealm._t(tafel[id]) : String(id);
};
// der Name einer Rolle: die Lesart des Katalysators (`ROLE_LABELS`), sonst die des Bauplans (`BLUEPRINT_ROLE_LABELS`)
AnazhRealm._rolleName = function (rolle) {
    return AnazhRealm._tafelName(
        AnazhRealm.ROLE_LABELS[rolle] ? AnazhRealm.ROLE_LABELS : AnazhRealm.BLUEPRINT_ROLE_LABELS,
        rolle
    );
};
// Der Kopf eines Namens („Meister-Esse (Eisen)“ → „Meister-Esse“, „Porta — Ordnungen …“ → „Porta“): in der Linsen-Sprache
// (pseudo) schließt er die Klammer der Tafel wieder, die der Schnitt abtrennte.
AnazhRealm._namensKopf = function (name, schnitt = /\s[·—(]/) {
    const kopf = String(name).split(schnitt)[0];
    return kopf.includes("⟦") && !kopf.endsWith("⟧") ? kopf + "⟧" : kopf;
};
// Der Kopf des Namens eines Dings als WERT einer Zeile: trägt es ein Etikett, bleibt der Schlüssel (`{ kopf }`, der Leser
// schneidet in seiner Sprache, die Zeile wechselt mit ihr), sonst ist der Name Daten (ein Spieler-Werk, ein fremdes Rezept).
AnazhRealm._namensZeile = function (ding, name) {
    if (ding && Array.isArray(ding.etikett)) return { kopf: ding.etikett };
    return AnazhRealm._namensKopf((ding && ding.label) || name);
};
