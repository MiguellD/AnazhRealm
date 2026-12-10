// DER KRATER-GRIFF (C34): ein frischer einfacher Krater aus planet-core (`kraterForm` → `kraterNapf`, dieselbe Form, die gelaende-core
// `kraterY` in die Welt legt) über der Bühne, daneben rot die gemessene Kurve West-Ost durch Meteor Crater (USGS 3DEP: D 1170 m,
// d 163 m, Rand 40 m) im selben Maßstab — `__krater.lege(dM)` → { dM, tiefeM, randM, dD, profilPct }; Ansicht: `studio gelaende
// bild --kamera x,y,z --ziel 0,Y,0` von oben (y hoch) oder im Profil (z = 0 Ebene, Blick entlang z).
(function () {
    "use strict";
    // der Werktisch schwebt 40 m über dem Ursprung im Maßstab 1:10 (die Bühne trägt Meter bis einige hundert Meter, ihr Fernfeld
    // schluckt einen 1170-m-Krater auf 1500 m Höhe): die Form ist Anteil von D, der Maßstab ändert sie nicht
    const Y = 40;
    const MASSSTAB = 0.1;
    const METEOR = { dM: 1170, tiefeM: 163, randM: 40 };
    function lege(dM = 1170) {
        const P = globalThis.__planetCore;
        const T = window.THREE;
        const S = window.__boden.studio;
        for (let o; (o = S.szene.getObjectByName("krater-griff")); ) {
            S.szene.remove(o);
            o.traverse((m) => m.geometry && m.geometry.dispose());
        }
        const F = P.kraterForm(dM, 9.81);
        const k = { dM, tiefeM: F.tiefeM, randM: F.randM, bergM: F.bergM || 0, komplex: F.komplex ? 1 : 0 };
        const R = dM / 2;
        const n = 200;
        // die halbe Schüssel (z ≤ 0): von der Seite (Blick entlang −z) ist ihre Schnittkante bei z = 0 das Profil, die rote Kurve liegt darauf
        const g = new T.PlaneGeometry(6 * R, 3 * R, n, n / 2);
        g.translate(0, 1.5 * R, 0);
        g.rotateX(-Math.PI / 2);
        const pos = g.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            const rho = Math.hypot(pos.getX(i), pos.getZ(i)) / R;
            pos.setY(i, P.kraterNapf(k, rho));
        }
        g.computeVertexNormals();
        const gruppe = new T.Group();
        gruppe.name = "krater-griff";
        gruppe.position.set(0, Y, 0);
        gruppe.scale.setScalar(MASSSTAB);
        gruppe.add(new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xa08868, roughness: 0.95, side: T.DoubleSide })));
        // die Kurve von Meteor Crater, auf den Durchmesser des Werks gestreckt (Rand und Tiefe als Anteil von D), Ebene z = 0
        const s = dM / METEOR.dM;
        const pt = [];
        const fs = [0, ...P.KRATER.profilR, 1];
        const an = [0, ...P.KRATER.profilMeteor, 1];
        for (const seite of [-1, 1])
            for (let i = 0; i < fs.length; i++)
                pt.push(new T.Vector3(seite * fs[i] * R, s * (METEOR.randM - METEOR.tiefeM * (1 - an[i])) + 1, 0));
        pt.sort((a, b) => a.x - b.x);
        const linie = new T.Line(new T.BufferGeometry().setFromPoints(pt), new T.LineBasicMaterial({ color: 0xff2020 }));
        gruppe.add(linie);
        S.szene.add(gruppe);
        S.wecke();
        const anteil = (f) => (P.kraterNapf(k, f) - P.kraterNapf(k, 0)) / k.tiefeM;
        return { dM, tiefeM: +k.tiefeM.toFixed(1), randM: +k.randM.toFixed(1), dD: +(k.tiefeM / dM).toFixed(3), profilPct: +P.kraterProfilAbw(anteil).toFixed(1), y: Y };
    }
    window.__krater = Object.freeze({ lege, Y, MASSSTAB });
})();
