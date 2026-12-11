// DER KRATER-GRIFF (C34): ein frischer einfacher Krater aus planet-core als GRUND der Bühne — Napf, gehobener Rand und Auswurf-Decke
// sind EINE Form (`kraterNapf`, dieselbe, die gelaende-core `kraterY` in die Welt legt), der Stoff obenauf EIN Gesetz (`kraterGrund`:
// Fels der Wand über 30°, Brekzie am Boden, Auswurf bis ≈ 2 R, dahinter die Ebene). Der Boden der Bühne (Feld, Hang, Aufschluss)
// tritt zurück, solange der Krater liegt (`lege(0)` holt ihn wieder); rot die gemessene Kurve West-Ost durch Meteor Crater (USGS
// 3DEP: D 1170 m, d 163 m, Rand 40 m) im selben Maßstab. `__krater.lege(dM)` → { dM, tiefeM, randM, dD, hD, profilPct, decke2R }.
(function () {
    "use strict";
    // Maßstab 1:10 (das Fernfeld der Bühne schluckt einen 1170-m-Krater): die Form ist Anteil von D, der Maßstab ändert sie nicht
    const MASSSTAB = 0.1;
    const METEOR = { dM: 1170, tiefeM: 163, randM: 40 };
    const BUEHNE = ["boden-feld", "boden-hang", "boden-hang-fern", "boden-platz", "boden-aufschluss"];
    // die Farben der drei Stoffe (sRGB) — Ebene: das Gras der Bühne · Fels: Kaibab-Kalk der Wand · Brekzie: der Schutt am Boden ·
    // Auswurf: der helle zerriebene Kalk der Decke (Meteor Crater, Bild einschlag-krater/001)
    const FARBE = { ebene: [0.37, 0.42, 0.22], fels: [0.45, 0.39, 0.33], brekzie: [0.66, 0.58, 0.47], auswurf: [0.78, 0.71, 0.58] };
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
        ringe.forEach((rho, r) => {
            for (let w = 0; w < nw; w++) {
                // dasselbe Relief wie die Welt (gelaende-core `kraterY` fragt kraterNapf mit atan2(dz, dx))
                const a = (2 * Math.PI * w) / nw;
                const G = P.kraterGrund(k, rho, a);
                const c = (rho > 1 ? mix(FARBE.ebene, FARBE.auswurf, G.auswurf) : mix(FARBE.brekzie, FARBE.fels, G.fels)).map((v) => Math.pow(v, 2.2));
                pos.set([rho * R * Math.cos(a), P.kraterNapf(k, rho, a), rho * R * Math.sin(a)], 3 * (r * nw + w));
                farbe.set(c, 3 * (r * nw + w));
            }
        });
        const idx = [];
        for (let r = 0; r < ringe.length - 1; r++)
            for (let w = 0; w < nw; w++) {
                const a = r * nw + w, b = r * nw + ((w + 1) % nw);
                idx.push(a, b, a + nw, b, b + nw, a + nw);
            }
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.BufferAttribute(pos, 3));
        g.setIndex(idx);
        g.setAttribute("color", new T.BufferAttribute(farbe, 3));
        g.computeVertexNormals();
        const gruppe = new T.Group();
        gruppe.name = "krater-griff";
        gruppe.scale.setScalar(MASSSTAB);
        const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
        m.receiveShadow = m.castShadow = true;
        gruppe.add(m);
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
        S.wecke();
        const anteil = (f) => (P.kraterNapf(k, f) - P.kraterNapf(k, 0)) / k.tiefeM;
        return {
            dM,
            tiefeM: +k.tiefeM.toFixed(1),
            randM: +k.randM.toFixed(1),
            dD: +(k.tiefeM / dM).toFixed(3),
            hD: +(k.randM / dM).toFixed(4),
            profilPct: +P.kraterProfilAbw(anteil).toFixed(1),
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
    window.__krater = Object.freeze({ lege, MASSSTAB });
})();
