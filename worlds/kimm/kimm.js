// worlds/kimm — DAS STUDIO DER KIMM (platz7 11.12., Karte 2 planet.geologie.platten#3, Schlange C3; FUND 2ac0868739: jede Vermutung
// über die Senkung des Horizonts musste bis hier an der geteilten Welt geprüft werden).
// Die Bühne der Hülle zeichnet mit dem Renderer der Welt DASSELBE Luft-Gesetz wie die Welt (welt-licht `atmoTafeln` · `himmelSicht`,
// die Kuppel im Unendlichen) — mit der Augenhöhe h als Eingang der Bühne (`hoeheSetzen`). Die Kamera steht h über dem Teller, ihr
// fernes Ende (600 m) lässt jedes Werk der Szene fallen: im Bild steht nur der Himmel mit seinem Rand der Kugel. Das Gesetz der Linie ist
// die Tangente acos(R/(R+h)) (Bowditch 2002, Tafel 22: 10 km → 3,209°); gelesen wird sie mit dem Leser des Kerns (planet-core
// `horizontImBild`) am Bild der Werkbank (`studio kimm bild --datei …`).
// Die Bedienung (`studio kimm eval "…"` oder `--nach`): window.__kimm.hoehe(km) · blick(azGrad, nickGrad) · uhr(u) · front(an) · beide(an) ·
// stand() — jedes Op gibt die Zusage des Lichts zurück und hält die Höhe über jeden Neubau der Bühne (eine neue Stunde, ein Wetter).
"use strict";
(function () {
    const app = document.getElementById("app");
    const standEl = document.getElementById("stand");
    const FOV = 30; // das senkrechte Sichtfeld der Kamera (der Leser der Linie rechnet mit ihm)
    const zustand = { hKm: 10, az: 0, nick: 0, uhr: 0.5, front: false, opMs: 0, kaltMs: 0, beide: false };
    const t0 = performance.now();
    const rezeptDer = (wirt, art) => {
        const R = wirt._foundry.recipes;
        return Object.keys(R).find((k) => R[k] && R[k].kind === art) || null;
    };
    const STUDIO = AnazhHuelle.studio({
        welt: "kimm",
        ziel: app,
        fov: FOV,
        werk: (wirt) => ({ preset: rezeptDer(wirt, "haus"), seed: 1 }),
        nachBau: () => {
            zustand.kaltMs = zustand.kaltMs || Math.round(performance.now() - t0);
            // DIE STUNDE DES STUDIOS (C3 11.12.: das erste Bild stand in der Nacht der Bühne, 0,94): die Uhr der Bühne ist die des Studios
            if (STUDIO.buehne && STUDIO.buehne.uhr) STUDIO.buehne.uhr(zustand.uhr);
            stellen().catch((e) => (zustand.fehler = String((e && e.message) || e)));
        },
        // die Kamera des Auges HÄLT: eine Sicht der Werkbank (die Seite um ein Werk, der Bogen der Referenz) setzt sie nie still um
        takt: () => (kameraHaelt(), kruemmHaelt(), zeigen(), true),
    });
    // DER RAHMEN DER LUFT (werkzeug2 11.12., B14d): die Stoffe stehen hier auf einer echten Kugel (der Boden unten), die Welt rechnet
    // die Höhe einer fernen Probe über dem Meer (bild-sicht `punktKugel`: gehoben um d²/2R) — die Luft der Bühne liest dieselbe Höhe,
    // `kruemm` = 1/(2R) senkt die Probe um nichts, sie hebt die Kappe zurück auf Meereshöhe. Bis hier las sie den Boden in 211 km
    // 3,5 km unter dem Meer: τ 13 statt 2,7, die Kimm ertrank. Fail-closed: ein Wirt ohne `kruemm` ist ein alter Kern, laut.
    const kruemmHaelt = () => {
        const w = STUDIO.buehne && STUDIO.buehne.wirt;
        const luft = w && w.state && w.state.luft;
        if (!luft) return;
        if (!luft.U.kruemm) throw new Error("DIE KIMM: die Luft des Wirts trägt kein `kruemm` (stamm/bild-himmel `_luftEnsure`)");
        luft.U.kruemm.value = 0.5 / R_M;
    };
    // DER BODEN DER KUGEL (C3 11.12.; Koordinator: „fehlt dem Studio der Boden-Dunst, fehlt genau der Teil, der in der Welt springt“): eine
    // Kappe der Kugel vom Radius R um den Fußpunkt bis jenseits der Tangente, ein Stoff des Bodens — die Luft der Welt (`scene.fogNode`, die
    // die Bühne mit stamm `_luftDerWelt` legt, dieselben Knoten wie `imDunst` des Feld-Passes) dunstet sie; keine eigene Dunst-Formel.
    // 256 Ringe über die Kappe: die Sehne hängt ≤ 2 m durch (R·Δθ²/8), die Linie bleibt unter 0,001° treu.
    const R_M = 6371000;
    // DIE KUGEL DES PLANETEN (platz4 16.12., A172 „universum, weltzoom“): der Boden trägt das Bild der Kugel aus dem Kern (planet-core
    // `planetKugelBild` — je Richtung dieselben Gesetze, die `planet-ort` an einem Ort liest: Höhe, Küste der Zeit, Klima, Biom), kein
    // eigenes Licht: die Sonne und die Luft der Bühne (welt-licht) liegen auf ihr wie auf der Kappe zuvor. Der Fußpunkt der Kamera ist
    // ein Ort des Planeten (`ort(breite, laenge)`, Ziehen dreht), ein Klick nennt Breite, Länge und das Urteil des Kerns dort.
    const PC = window.__planetCore;
    if (!PC || typeof PC.planetKugelBild !== "function") throw new Error("DIE KIMM: planet-core trägt kein `planetKugelBild` (index.html lädt planet-core.js)");
    // DIE PROBE DES NERVS kugelHaelt (O(1), beim Laden): der ehrliche Punkt (Vulkan, 1 658 m) hält still, die Mutante „Land bei Hoehe
    // unter dem Meer der Zeit“ (Land 300 m unter dem Spiegel) und ein Eis-Anteil 1,2 feuern
    const nervEhrlich = { land: true, hoeheM: 1658, eis: 0, wuchs: 0.14, wald: 0, gestein: 0.02, r: 191, g: 171, b: 130 };
    if (PC.kugelHaelt(nervEhrlich)) throw new Error("DIE KIMM: der Nerv der Kugel feuert am ehrlichen Punkt: " + PC.kugelHaelt(nervEhrlich));
    if (!PC.kugelHaelt({ ...nervEhrlich, hoeheM: -300 })) throw new Error("DIE KIMM: die Mutante „Land bei Hoehe unter dem Meer der Zeit“ blieb still");
    if (!PC.kugelHaelt({ ...nervEhrlich, eis: 1.2 })) throw new Error("DIE KIMM: die Mutante „Eis 1,2“ blieb still");
    const SAMEN = "anazh-realm-seed"; // der Samen des Planeten der Heimat (gelaende-chunks `_planetSamen`: L.seed)
    const KUGEL_PX = 512; // die Breite des Bilds: 0,7° je Pixel; 8 Zeilen je Schritt halten den Faden unter ≈ 130 ms
    const ORTE = { heimat: [-50.51, -98.29], vulkan: [-27.1, 91.78] };
    const kugel = { plan: null, S: null, versatz: 0, bild: null, tex: null, zeile: 0, ms: 0, ort: ORTE.heimat.slice(), klick: null, marken: [] };
    const G2R = Math.PI / 180;
    // der Rahmen des Fußpunkts im Kern (Ost e, Oben c, Nord n): Welt-Richtung d = (e·c, c0·c, −n·c) — Ost +x, Oben +y, Nord −z wie die Welt
    const rahmen = (ort = kugel.ort) => {
        const b = ort[0] * G2R,
            l = ort[1] * G2R;
        const cb = Math.cos(b),
            sb = Math.sin(b),
            cl = Math.cos(l),
            sl = Math.sin(l);
        return { e: [-sl, 0, cl], c: [cb * cl, sb, cb * sl], n: [-sb * cl, cb, -sb * sl] };
    };
    const kernVonWelt = (F, dx, dy, dz, o) => {
        for (let k = 0; k < 3; k++) o[k] = F.e[k] * dx + F.c[k] * dy - F.n[k] * dz;
        return o;
    };
    // DIE GANZE KUGEL (platz24 A208): im Modus `beide` liegt neben der Halbkugel um den Fußpunkt die um seinen Gegenpunkt (−b, l+180°)
    // — dasselbe Bild des Kerns, dieselbe Rechnung der u/v, nur der Rahmen gedreht; A172 zeigte nur die eine Hälfte
    const gegenOrt = () => [-kugel.ort[0], ((kugel.ort[1] + 360) % 360) - 180];
    const kugelUv = () => {
        if (!boden || !kugel.tex) return;
        uvAuf(boden.geometry, rahmen());
        if (rueck) uvAuf(rueck.geometry, rahmen(gegenOrt()));
        // die Marken der Orte (Heimat, Vulkan) an ihrer Welt-Stelle, 2 km über der Kugel
        const F = rahmen();
        kugel.marken.forEach((m) => {
            const r3 = PC.planetRichtung(m.userData.ort[0] * G2R, m.userData.ort[1] * G2R);
            const q = R_M + 2000;
            const dot = (a) => a[0] * r3[0] + a[1] * r3[1] + a[2] * r3[2];
            m.position.set(dot(F.e) * q + boden.position.x, dot(F.c) * q - R_M, -dot(F.n) * q);
            m.visible = dot(F.c) > Math.cos(boden ? boden.userData.theta : Math.PI / 2); // jenseits der Kappe liegt kein Ort im Bild
        });
        STUDIO.wecke();
    };
    const uvAuf = (geom, F) => {
        const pos = geom.attributes.position,
            n = pos.count,
            uv = geom.attributes.uv.array,
            c = [0, 0, 0];
        for (let i = 0; i < n; i++) {
            kernVonWelt(F, pos.getX(i) / R_M, pos.getY(i) / R_M, pos.getZ(i) / R_M, c);
            uv[2 * i] = (Math.atan2(c[2], c[0]) + Math.PI) / (2 * Math.PI);
            uv[2 * i + 1] = (Math.PI / 2 - Math.asin(Math.max(-1, Math.min(1, c[1])))) / Math.PI;
        }
        // die Naht der Länge ±180°: ein Dreieck über ihr hebt seine kleinen u um 1 (die Textur wiederholt in u)
        for (let i = 0; i < n; i += 3) {
            const a = uv[2 * i],
                b = uv[2 * i + 2],
                d = uv[2 * i + 4];
            if (Math.max(a, b, d) - Math.min(a, b, d) > 0.5) for (let j = 0; j < 3; j++) if (uv[2 * (i + j)] < 0.5) uv[2 * (i + j)] += 1;
        }
        geom.attributes.uv.needsUpdate = true;
    };
    const kugelRechnen = () => {
        if (kugel.plan) return;
        kugel.plan = PC.planetPlan(SAMEN, PC.PLANET_ERDE);
        const H = KUGEL_PX >> 1,
            daten = new Uint8Array(KUGEL_PX * H * 4).fill(255);
        for (let q = 0; q < daten.length; q += 4) [daten[q], daten[q + 1], daten[q + 2]] = [74, 82, 54]; // das alte Grün, bis die Zeile steht
        const T = window.THREE;
        kugel.tex = new T.DataTexture(daten, KUGEL_PX, H, T.RGBAFormat);
        kugel.tex.colorSpace = T.SRGBColorSpace;
        kugel.tex.wrapS = T.RepeatWrapping;
        kugel.tex.magFilter = kugel.tex.minFilter = T.LinearFilter;
        kugel.tex.needsUpdate = true;
        let landF = 0,
            alleF = 0;
        kugel.land = new Uint8Array(KUGEL_PX * H);
        const schritt = () => {
            const t = performance.now(),
                r0 = kugel.zeile,
                r1 = Math.min(H, r0 + 8);
            PC.planetKugelBild(kugel.plan, 0, KUGEL_PX, daten, -1, r0, r1, kugel.land);
            for (let r = r0; r < r1; r++) {
                const w = Math.cos(Math.PI / 2 - (Math.PI * (r + 0.5)) / H);
                for (let i = 0; i < KUGEL_PX; i++) (alleF += w), (landF += kugel.land[r * KUGEL_PX + i] ? w : 0);
            }
            kugel.zeile = r1;
            kugel.ms += performance.now() - t;
            kugel.landAnteil = landF / alleF;
            kugel.tex.needsUpdate = true;
            STUDIO.wecke();
            if (r1 < H) setTimeout(schritt, 0);
        };
        setTimeout(schritt, 0);
    };
    let boden = null,
        rueck = null;
    const bodenStellen = () => {
        const T = window.THREE;
        if (!T || !STUDIO.szene) return;
        kugelRechnen();
        // im Modus `beide` die ganzen Kugeln (θ = π), die Hälfte des Fußpunkts links, die des Gegenpunkts rechts (je 1,1 R neben der Achse)
        const theta = zustand.beide ? Math.PI : Math.min(Math.PI / 2, 1.3 * Math.acos(R_M / (R_M + zustand.hKm * 1000)) + 0.01);
        if (boden && boden.userData.theta === theta && !!rueck === !!zustand.beide) return;
        if (rueck) STUDIO.szene.remove(rueck), rueck.geometry.dispose(), (rueck = null);
        if (boden) STUDIO.szene.remove(boden), boden.geometry.dispose();
        else {
            // ein heißer Tausch baut __kimm neu: die Marken des alten Laufs gehen, bevor die neuen stehen
            for (const c of STUDIO.szene.children.filter((c) => c.userData.kimmMarke)) STUDIO.szene.remove(c);
            boden = new T.Mesh(undefined, new (T.MeshStandardNodeMaterial || T.MeshStandardMaterial)({ color: 0xffffff, map: kugel.tex, roughness: 0.95 }));
            kugel.stoff = boden.material;
            kugel.marken = [
                ["heimat", 0xff3030],
                ["vulkan", 0xffd020],
            ].map(([k, farbe]) => {
                const m = new T.Mesh(new T.SphereGeometry(40000, 16, 8), new (T.MeshBasicNodeMaterial || T.MeshBasicMaterial)({ color: farbe }));
                m.userData.ort = ORTE[k];
                m.userData.kimmMarke = true;
                m.frustumCulled = false;
                STUDIO.szene.add(m);
                return m;
            });
        }
        // die Kappe ohne Index: jedes Dreieck trägt seine eigenen u (die Naht der Länge)
        boden.geometry = new T.SphereGeometry(R_M, 512, 256, 0, Math.PI * 2, 0, theta).toNonIndexed();
        boden.userData.theta = theta;
        boden.position.set(zustand.beide ? -1.1 * R_M : 0, -R_M, 0);
        // die ganze Kugel zeigt das Bild des Kerns ohne Licht und Luft (in 45 000 km schluckte der Dunst der Bühne beide Scheiben schwarz)
        if (zustand.beide && !kugel.roh) kugel.roh = new (T.MeshBasicNodeMaterial || T.MeshBasicMaterial)({ map: kugel.tex, fog: false });
        if (kugel.roh) boden.material = zustand.beide ? kugel.roh : kugel.stoff || boden.material;
        if (zustand.beide) {
            rueck = new T.Mesh(new T.SphereGeometry(R_M, 512, 256).toNonIndexed(), kugel.roh);
            rueck.position.set(1.1 * R_M, -R_M, 0);
            rueck.frustumCulled = false;
            STUDIO.szene.add(rueck);
        }
        kugelUv();
        boden.frustumCulled = false;
        // DAS WERK DER REIHE (C3 11.12., Wand „die Reihe nennt kein Werk“): die Kappe ist das Werk dieses Studios — der Guss der Bühne
        // und `studio kimm reihe` finden es an `userData.werk` und `window.__g`, ohne dass ein `--nach` es legen muss
        boden.userData.werk = { kind: "kimm", preset: "kugel", seed: 1 };
        window.__g = boden;
        STUDIO.szene.add(boden);
    };
    // DIE KAMERA DES AUGES: h über dem Teller (das Werk liegt jenseits ihres fernen Endes), die Achse aus Azimut und Neigung
    const kameraStellen = () => {
        const K = STUDIO.kamera,
            k = STUDIO.kugel;
        const y = zustand.hKm * 1000;
        const G = Math.PI / 180;
        const d = 100;
        k.enabled = false;
        [k.minDistance, k.maxDistance] = [1, 1e6];
        K.position.set(0, y, 0);
        k.target.set(Math.sin(zustand.az * G) * Math.cos(zustand.nick * G) * d, y + Math.sin(zustand.nick * G) * d, -Math.cos(zustand.az * G) * Math.cos(zustand.nick * G) * d); // prettier-ignore
        // das ferne Ende jenseits der Tangente (√(h(2R+h)): 357 km bei 10 km, 1 137 km bei 100 km), das nahe h/1000 ≥ 1 m: die Tiefe
        // (24 bit, Δz ≈ z²/(nah·2²⁴)) bleibt bei 900 km unter 50 m statt 48 km — die Marken zittern nicht durch die Kugel
        [K.near, K.far] = [Math.max(1, y / 1000), 1.2 * Math.sqrt(y * (2 * R_M + y)) + 1000];
        K.fov = FOV;
        K.updateProjectionMatrix();
        k.update();
        bodenStellen();
        // die Marken der Orte wachsen über 3 000 km Höhe mit dem Auge (40 km Halbmesser, bei 20 000 km ≈ 270 km: ≈ 0,6° im Blick, ein Punkt, kein Deckel)
        if (kugel.marken) for (const m of kugel.marken) m.scale.setScalar(Math.max(1, zustand.hKm / 3000));
        STUDIO.wecke();
    };
    const kameraHaelt = () => {
        const K = STUDIO.kamera;
        if (K && Math.abs(K.position.y - zustand.hKm * 1000) + Math.abs(K.position.x) + Math.abs(K.position.z) > 0.5) kameraStellen();
    };
    // DIE HÖHE ÜBER JEDEN NEUBAU: die Bühne der Welt (welt-licht) entsteht bei einem Wechsel der Klasse neu — die Höhe geht an die neue
    const stellen = () => {
        const B = STUDIO.buehne;
        kameraStellen();
        if (!B || !B.welt) return Promise.resolve(null);
        if (typeof B.welt.hoeheSetzen !== "function") throw new Error("DIE KIMM: die Bühne der Welt trägt keine Augenhöhe (welt-licht `hoeheSetzen`)");
        // die Luft der Bühne trägt 0 < h < 1000 km (welt-licht hoeheSetzen); darüber steht das Auge im All und sieht die Kugel — die Bühne
        // behält ihre Luft, nur die Kamera steigt (stand().hKmBuehne nennt den Unterschied)
        const hLuft = zustand.hKm < 1000 ? zustand.hKm : B.welt.hKm;
        return Promise.resolve(B.welt.hKm === hLuft ? null : B.welt.hoeheSetzen(hLuft)).then(() => (STUDIO.wecke(), stand()));
    };
    const op = (f) => {
        const t = performance.now();
        return Promise.resolve(f())
            .then(() => stellen())
            .then(() => ((zustand.opMs = Math.round(performance.now() - t)), stand()));
    };
    const stand = () => {
        const B = STUDIO.buehne;
        const W = B && B.welt;
        const R = 6371; // der Radius des Planeten der Welt (`_sonnenAnker.koerper.radiusKm`, Bowditch rechnet mit 6 371 km)
        const soll = -(Math.acos(R / (R + zustand.hKm)) * 180) / Math.PI;
        return {
            hKm: zustand.hKm,
            hKmBuehne: W ? W.hKm : null,
            kimmSollGrad: +soll.toFixed(3),
            az: zustand.az,
            nick: zustand.nick,
            fov: FOV,
            uhr: B ? B.uhrIst() : null,
            front: zustand.front,
            lage: zustand.lage == null ? null : zustand.lage,
            sichtM: zustand.sichtM == null ? null : Math.round(zustand.sichtM),
            wetter: B && B.wetterIst ? B.wetterIst() : null,
            opMs: zustand.opMs,
            kaltMs: zustand.kaltMs,
            fehler: zustand.fehler || null,
            kugel: {
                ort: kugel.ort.map((x) => +x.toFixed(2)),
                zeilen: kugel.zeile + "/" + (KUGEL_PX >> 1),
                ms: Math.round(kugel.ms),
                landProzent: kugel.landAnteil == null ? null : +(100 * kugel.landAnteil).toFixed(1),
                klick: kugel.klick,
            },
        };
    };
    // DER KLICK AUF DIE KUGEL: Breite und Länge des Treffers und das Urteil des Kerns dort (planetKugelPunkt am Fuß 16 km, wie `planet-ort`)
    const kugelPunktAn = (b, l) => {
        if (!kugel.S) kugel.S = PC.planetScheibe(kugel.plan, 0);
        const r3 = PC.planetRichtung(b * G2R, l * G2R);
        const o = PC.planetKugelPunkt(kugel.S, r3[0], r3[1], r3[2], PC.planetMeerVersatz(kugel.plan, 0), -1, {});
        return { breite: +b.toFixed(2), laenge: +l.toFixed(2), land: o.land, hoeheM: Math.round(o.hoeheM), biom: o.biom, wuchs: +o.wuchs.toFixed(2), eis: +o.eis.toFixed(2), gestein: +o.gestein.toFixed(2) }; // prettier-ignore
    };
    const klickAn = (cx, cy) => {
        const T = window.THREE,
            el = app.getBoundingClientRect();
        if (!boden || !STUDIO.kamera) return null;
        const ray = new T.Raycaster();
        ray.setFromCamera(new T.Vector2(((cx - el.left) / el.width) * 2 - 1, -((cy - el.top) / el.height) * 2 + 1), STUDIO.kamera);
        const hit = ray.intersectObject(boden, false)[0];
        if (!hit) return (kugel.klick = null);
        const p = hit.point,
            d = [p.x / R_M, (p.y + R_M) / R_M, p.z / R_M],
            c = kernVonWelt(rahmen(), d[0], d[1], d[2], [0, 0, 0]);
        const s = Math.hypot(c[0], c[1], c[2]);
        return (kugel.klick = kugelPunktAn(Math.asin(c[1] / s) / G2R, Math.atan2(c[2], c[0]) / G2R));
    };
    let zug = null;
    app.addEventListener("pointerdown", (e) => (zug = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }));
    app.addEventListener("pointermove", (e) => {
        if (!zug) return;
        // Ziehen dreht die Kugel unter dem Auge: Grad je Pixel aus Sichtfeld und Höhe (der Bogen unter dem Bild)
        const gpx = (FOV / Math.max(1, app.clientHeight)) * Math.min(60, zustand.hKm / 400 + 0.02);
        const b = Math.max(-89, Math.min(89, kugel.ort[0] + (e.clientY - zug.y) * gpx));
        const l = ((((kugel.ort[1] - (e.clientX - zug.x) * gpx + 180) % 360) + 360) % 360) - 180;
        zug.x = e.clientX;
        zug.y = e.clientY;
        kugel.ort = [b, l];
        kugelUv();
    });
    app.addEventListener("pointerup", (e) => {
        if (zug && Math.abs(e.clientX - zug.x0) + Math.abs(e.clientY - zug.y0) < 4) klickAn(e.clientX, e.clientY);
        zug = null;
    });
    const zeigen = () => {
        const s = stand();
        standEl.textContent = `DIE KIMM · Auge ${s.hKm} km (Bühne ${s.hKmBuehne}) · Gesetz ${s.kimmSollGrad}° · Blick ${s.az}°/${s.nick}° · Sichtfeld ${s.fov}°\nUhr ${s.uhr} · Front ${s.front ? "an" : "aus"} (${s.wetter}) · Op ${s.opMs} ms · kalt ${s.kaltMs} ms\nKugel ${s.kugel.zeilen} Zeilen (${s.kugel.ms} ms) · Land ${s.kugel.landProzent} % · Fuß ${s.kugel.ort.join(" / ")}${s.kugel.klick ? "\nKlick " + s.kugel.klick.breite + " / " + s.kugel.klick.laenge + " · " + (s.kugel.klick.land ? "Land" : "Meer") + " " + s.kugel.klick.hoeheM + " m · Biom " + s.kugel.klick.biom : ""}${s.fehler ? "\nFEHLER " + s.fehler : ""}`; // prettier-ignore
    };
    window.__kimm = {
        studio: STUDIO,
        stand,
        hoehe: (km) => op(() => (zustand.hKm = Number(km))),
        blick: (az, nick = 0) => op(() => ((zustand.az = Number(az)), (zustand.nick = Number(nick)))),
        uhr: (u) => op(() => ((zustand.uhr = Number(u)), STUDIO.buehne.uhr(zustand.uhr))),
        // der Fußpunkt der Kamera auf dem Planeten (Grad), Name eines Orts ("heimat", "vulkan") oder Breite/Länge
        ort: (b, l) => op(() => ((kugel.ort = typeof b === "string" ? ORTE[b].slice() : [Number(b), Number(l)]), kugelUv())),
        // die ganze Kugel: beide Hälften nebeneinander aus 45 000 km senkrecht über der Achse (an = false kehrt zur Kappe zurück)
        beide: (an = true) => op(() => ((zustand.beide = !!an), an && ((zustand.hKm = 45000), (zustand.nick = -89.9)), bodenStellen())),
        punkt: (b, l) => kugelPunktAn(Number(b), Number(l)),
        klick: (x, y) => klickAn(Number(x), Number(y)),
        // DIE FRONT: das Wort des Sturms (die Decke der Front über dem Auge) gegen den klaren Himmel — beide aus demselben Wetter-Wort der Hülle
        front: (an) => op(() => ((zustand.front = !!an), STUDIO.buehne.wetter(an ? "stormy" : "sunny"))),
        // DIE LUFTMASSE (C3 11.12.): die Lage des Durchzugs (0..1, wetterAt `lage`; 0,65 frisch-polar → weite Sicht, 0,9 trüb) als
        // Eingang DESSELBEN Gesetzes des Kerns (foundry `sichtDerLuftmasse`), das der Wirt am Spieler aus dem Wetter zieht — null gibt
        // dem Wirt sein eigenes Wetter zurück; danach legt die Bühne die Luft neu (dasselbe Wetter-Wort)
        luftmasse: (lage) =>
            op(() => {
                const w = STUDIO.buehne.wirt;
                if (!w || typeof w._atmoRechnung !== "function") throw new Error("DIE KIMM: die Bühne trägt keinen Wirt mit dem Gesetz der Sicht");
                zustand.lage = lage == null ? null : Number(lage);
                if (zustand.lage == null) delete w._sichtDerLuftmasse;
                else w._sichtDerLuftmasse = (K) => (zustand.sichtM = w._atmoRechnung().sichtDerLuftmasse(K, zustand.lage, 0));
                return STUDIO.buehne.wetter(STUDIO.buehne.wetterIst() || "sunny");
            }),
    };
    AnazhHuelle.bruecke({
        welt: "kimm",
        label: "Die Kimm",
        dsl: [],
        wort: () => {},
        tausch: () => stellen(),
        panorama: () => ({ THREE: window.THREE, renderer: STUDIO.buehne.renderer, scene: STUDIO.szene, kamera: STUDIO.kamera }),
    });
})();
