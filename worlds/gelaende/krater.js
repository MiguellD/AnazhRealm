// DER KRATER-GRIFF (C34): ein frischer einfacher Krater aus planet-core als GRUND der Bühne — Napf, gehobener Rand und Auswurf-Decke
// sind EINE Form (`kraterNapf`, dieselbe, die gelaende-core `kraterY` in die Welt legt), der Stoff obenauf EIN Gesetz (`kraterGrund`:
// Fels der Wand über 30°, Brekzie am Boden, Auswurf bis ≈ 2 R, dahinter die Ebene). Der Boden der Bühne (Feld, Hang, Aufschluss)
// tritt zurück, solange der Krater liegt (`lege(0)` holt ihn wieder); rot die gemessene Kurve West-Ost durch Meteor Crater (USGS
// 3DEP: D 1170 m, d 163 m, Rand 40 m) im selben Maßstab. `__krater.lege(dM)` → { dM, tiefeM, randM, dD, hD, profilPct, decke2R }.
(function () {
    "use strict";
    // Maßstab 1:1 (C34): das Werk trägt D in Metern wie das Luftbild der Referenz (1:10 maß der Kasten 178 m gegen D 1170 m)
    const MASSSTAB = 1;
    const METEOR = { dM: 1170, tiefeM: 163, randM: 40 };
    const BUEHNE = ["boden-feld", "boden-hang", "boden-hang-fern", "boden-platz", "boden-aufschluss"];
    // die Farben der drei Stoffe (sRGB) — Ebene: das Gras der Bühne · Fels: Kaibab-Kalk der Wand · Brekzie: der Schutt am Boden ·
    // Auswurf: der helle zerriebene Kalk der Decke (Meteor Crater, Bild einschlag-krater/001) · Füllung: der flache Seeboden
    // über der Brekzien-Linse (Shoemaker & Kieffer 1974: ≈ 30 m Seesediment, hell und feinkörnig)
    // die Ebene ist die Hochfläche um Meteor Crater (Kaibab-Kalk unter dünnem Steppengras, Bild 001), nie das Gras der Bühne
    // Fels: der Kaibab-Kalk grau-beige (Bild 001 an der Westwand im Licht), Saum: der Moenkopi-Siltstein rötlich im Rand
    // (C34 R1, platz5) der Napf am eingepassten Luftbild (Reihe --rahmen um die Krone): Werk L* 57,2 gegen 53,8 — Fels, Brekzie und die
    // Seesedimente des Bodens (Shoemaker & Kieffer 1974) tragen das wärmere, dunklere Braun des Bilds, nicht das Grau des Kalks im Licht
    const FARBE = { ebene: [0.66, 0.58, 0.48], fels: [0.6, 0.5, 0.4], brekzie: [0.6, 0.51, 0.42], auswurf: [0.7, 0.63, 0.53], fuellung: [0.64, 0.57, 0.47], saum: [0.62, 0.44, 0.34] }; // prettier-ignore
    // das Werk der Reihe (`--nach "__krater.lege()"`): der Guss der Bühne findet die Gruppe an `userData.werk` und macht sie `window.__g`
    const WERK = Object.freeze({ kind: "gelaende", preset: "krater", seed: 1 });
    function lege(dM = 1170) {
        const P = globalThis.__planetCore;
        const T = window.THREE;
        const S = window.__boden.studio;
        for (let o; (o = S.szene.getObjectByName("krater-griff")); ) {
            S.szene.remove(o);
            o.traverse((m) => m.geometry && m.geometry.dispose());
        }
        // jeder Boden der Bühne tritt zurück: die Land-Tafel `boden-land` und der Grund der Hülle (huelle.js `B.stelle`: die
        // Ebene 1 × 1, skaliert bis an den Rand der Sicht) schnitten den Napf auf Höhe 0 ab — Studio-Bild ankunft2-r2
        const grund = (o) => o.isMesh && o.parent === S.szene && o.geometry.type === "PlaneGeometry" && o.geometry.parameters.width === 1;
        S.szene.traverse((o) => (BUEHNE.includes(o.name) || /^boden-/.test(o.name || "") || grund(o)) && (o.visible = !(dM > 0)));
        // der Teller der Bühne (Lagerfeuer) stünde bei 1:1 mitten im Napf: er tritt mit dem Boden zurück
        if (S.teller) S.teller.visible = !(dM > 0);
        if (!(dM > 0)) return S.wecke(), null;
        const F = P.kraterForm(dM, 9.81);
        const k = { dM, tiefeM: F.tiefeM, randM: F.randM, bergM: F.bergM || 0, komplex: F.komplex ? 1 : 0 };
        const R = dM / 2;
        // ein Netz in Ringen statt im Gitter: der Rand (ρ 0,8–1,2) trägt 64 Ringe, der Napf 40, die Decke bis 5 R 48 — die Kante steht
        // als Kreis, nie als Treppe der Gitterzellen
        const ringe = [];
        for (let i = 0; i < 40; i++) ringe.push((0.8 * i) / 40);
        for (let i = 0; i < 64; i++) ringe.push(0.8 + (0.4 * i) / 64);
        // die Decke trägt das Hügel-Feld (Zellen 0,12 R): bis 5 R 120 Ringe, damit jede Zelle ≥ 3 Ringe hat
        for (let i = 0; i <= 120; i++) ringe.push(1.2 + 3.8 * Math.pow(i / 120, 1.3));
        const nw = 384;
        const pos = new Float32Array(ringe.length * nw * 3);
        const farbe = new Float32Array(ringe.length * nw * 3);
        const mix = (a, b, w) => a.map((v, i) => v + (b[i] - v) * w);
        ringe.forEach((q, r) => {
            for (let w = 0; w < nw; w++) {
                // dasselbe Relief wie die Welt (gelaende-core `kraterY` fragt kraterNapf mit atan2(dz, dx))
                // die Ringe stehen im Grundriss (kraterUmriss: das Kluft-Quadrat) — die Krone liegt auf einem Ring, der Kasten des Werks
                // ist der Umriss des Luftbilds, nie ein Kreis
                const a = (2 * Math.PI * w) / nw;
                const rho = q * P.kraterUmriss(k, a);
                const G = P.kraterGrund(k, rho, a);
                const innen = mix(mix(FARBE.brekzie, FARBE.fels, G.fels), FARBE.fuellung, G.fuellung || 0);
                const c = mix(q > 1 ? mix(FARBE.ebene, FARBE.auswurf, G.auswurf) : innen, FARBE.saum, 0.6 * (G.saum || 0)).map((v) => Math.pow(v, 2.2)); // prettier-ignore
                pos.set([rho * R * Math.cos(a), P.kraterNapf(k, rho, a), rho * R * Math.sin(a)], 3 * (r * nw + w));
                farbe.set(c, 3 * (r * nw + w));
            }
        });
        // zwei Netze aus denselben Ringen: das WERK (Napf bis zur Krone, 1,1 R deckt die Ecken des Kluft-Quadrats 1,07 — das Motiv des
        // Luftbilds, sein Kasten ist D) und das UMLAND (1,1–5 R: Decke und Ebene bis an die Sicht), Fuge auf demselben Ring
        const netz = (von, bis) => {
            const idx = [];
            for (let r = 0; r < bis - von; r++)
                for (let w = 0; w < nw; w++) {
                    const a = r * nw + w, b = r * nw + ((w + 1) % nw); // prettier-ignore
                    idx.push(a, b, a + nw, b, b + nw, a + nw);
                }
            const g = new T.BufferGeometry();
            g.setAttribute("position", new T.BufferAttribute(pos.slice(von * nw * 3, (bis + 1) * nw * 3), 3));
            g.setIndex(idx);
            g.setAttribute("color", new T.BufferAttribute(farbe.slice(von * nw * 3, (bis + 1) * nw * 3), 3));
            g.computeVertexNormals();
            const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
            // (C34) das Relief steht im Licht der Normalen und im Schatten der eigenen Wand (Hillshade N·L, Imhof 1965: Sonne ≈ 40–45°);
            // das Schatten-Feld trägt die Bühne aus dem Stand des Werks (`B.stelle`: 2,2 · rad)
            m.receiveShadow = m.castShadow = true;
            return m;
        };
        // das Werk ist der Krater bis zur Krone (D = Krone zu Krone, USGS), Decke und Ebene sind sein Umland
        const fuge = ringe.findIndex((q) => q >= 1);
        const gruppe = new T.Group();
        gruppe.name = "krater-griff";
        gruppe.userData.werk = { ...WERK };
        gruppe.scale.setScalar(MASSSTAB);
        gruppe.add(netz(0, fuge));
        // (C34 R2, platz5) das Umland greift 16 Ringe (0,1 R) unter die Krone: dreht die Reihe das Werk ins Licht der Referenz (28°), trifft die
        // gedrehte Krone (Rand ± randSchwank) das stehende Umland nicht mehr Höhe auf Höhe — die Fuge zeigte den grünen Bühnenboden
        const umland = netz(fuge - 16, ringe.length - 1);
        umland.name = "krater-griff";
        umland.scale.setScalar(MASSSTAB);
        S.szene.add(umland);
        // jedes neue Legen ist das Werk der Reihe (`--nach "__krater.lege()"`): die Reihe findet die neue Gruppe im Delta der Szene
        // (werkbank-studio-ruhe.cjs STUDIO_LAST, A26) — sie trägt `userData.werk` und schlägt das größere Umland; keine Hand-Marke
        gelegt = gruppe;
        // die Kurve von Meteor Crater, auf den Durchmesser des Werks gestreckt (Rand und Tiefe als Anteil von D), Ebene z = 0
        const s = dM / METEOR.dM;
        const pt = [];
        const fs = [0, ...P.KRATER.profilR, 1];
        const an = [0, ...P.KRATER.profilMeteor, 1];
        for (const seite of [-1, 1])
            for (let i = 0; i < fs.length; i++)
                pt.push(new T.Vector3(seite * fs[i] * R, s * (METEOR.randM - METEOR.tiefeM * (1 - an[i])) + 1, 0));
        pt.sort((a, b) => a.x - b.x);
        gruppe.add(new T.Line(new T.BufferGeometry().setFromPoints(pt), new T.LineBasicMaterial({ color: 0xff2020 })));
        S.szene.add(gruppe);
        // (C34) die Bühne rahmt das Werk aus seinem Maß: Stand, Schatten-Feld und Kamera (außerhalb der Krone, near/far rad/40 · 80 rad
        // + 400) — bis hier hielt die Kamera das Maß des ersten Werks (far 600 m) und schnitt den Napf von D 1 196 m ab: das Bild trug
        // nur die Kuppel unter dem Horizont (olive), nie den Krater (Studio Zug 80, Netz rot gefärbt: nur der Streifen vor der Kamera)
        if (S.buehne && S.buehne.stelle && S.rahmen) (S.stand = S.buehne.stelle(gruppe)), S.rahmen();
        S.wecke();
        // das Mass wie der Satz krater der Welt: planet-core kraterMass am gelegten Relief (Kamm je Strahl), nie tiefeM/dM des Gesetzes
        const m = P.kraterMass(k, (x, z) => P.kraterNapf(k, Math.hypot(x, z) / R, Math.atan2(z, x)));
        return {
            ...WERK,
            dM,
            fuellRho: +P.kraterFuellRho(k).toFixed(2),
            wandGrad: +P.kraterWandGrad(k).toFixed(1),
            tiefeM: +m.tiefeM.toFixed(1),
            randM: +k.randM.toFixed(1),
            dD: +m.dD.toFixed(3),
            kammDM: Math.round(m.kammDM),
            hD: +(k.randM / dM).toFixed(4),
            profilPct: +m.profil.toFixed(1),
            decke2R: +(P.kraterNapf(k, 2) / k.randM).toFixed(3),
            ...relief(P, k, R),
        };
    }
    // das Relief als Zahl: der Rand um den Umfang (max/min), die Streuung der Decke bei 1,2 R (σ/Mittel) und der Wall aus Augenhöhe
    // (1,7 m) bei 2,6 R — der Winkel der nächsten Randkrone über der Waagerechten, gemittelt über 360 Richtungen (Meteor: 45 m / 936 m = 2,75°)
    function relief(P, k, R) {
        const rand = [], decke = [], wall = [];
        for (let i = 0; i < 360; i++) {
            const a = (2 * Math.PI * i) / 360;
            rand.push(P.kraterNapf(k, 1, a));
            decke.push(P.kraterNapf(k, 1.2, a));
            const auge = P.kraterNapf(k, 2.6, a) + 1.7;
            wall.push((Math.atan((P.kraterNapf(k, 1, a) - auge) / (1.6 * R)) * 180) / Math.PI);
        }
        const mittel = (v) => v.reduce((s, x) => s + x, 0) / v.length;
        const m = mittel(decke);
        return {
            randMaxMin: +(Math.max(...rand) / Math.min(...rand)).toFixed(2),
            deckeStreuPct: +((100 * Math.sqrt(mittel(decke.map((x) => (x - m) ** 2)))) / m).toFixed(1),
            wallGrad: +mittel(wall).toFixed(2),
        };
    }
    // DER STOFF DER DECKE AM NETZ DER WELT (C34): flache Kacheln von 32 m (17 × 17 Vertices, Normale senkrecht — die Decke, wie
    // der Chunk sie trägt) auf vier Strahlen bis 4 R durch denselben `felsStoff` des Wirts, die Lage mit dem Krater im Teil
    // (McGetchin, Settle & Head 1973: Decke geschlossen bis 2–3 R) → der Anteil der Vertices mit Schutt ≥ 0,5 je Ring und ms je Kachel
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
            const ring = [0, 0, 0, 0, 0, 0];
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
                        // Ringe: 0 innen (< 1 R) · 1 die Decke 1–2 R · 2 der Saum 2–3 R · 3 jenseits 3 R · 4/5 dasselbe ohne Krater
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
    let gelegt = null;
    window.__krater = Object.freeze({ lege, stoff, werk: () => gelegt, MASSSTAB });
})();
