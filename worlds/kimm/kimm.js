// worlds/kimm — DAS STUDIO DER KIMM (platz7 11.12., Karte 2 planet.geologie.platten#3, Schlange C3; FUND 2ac0868739: jede Vermutung
// über die Senkung des Horizonts musste bis hier an der geteilten Welt geprüft werden).
// Die Bühne der Hülle zeichnet mit dem Renderer der Welt DASSELBE Luft-Gesetz wie die Welt (welt-licht `atmoTafeln` · `himmelSicht`,
// die Kuppel im Unendlichen) — mit der Augenhöhe h als Eingang der Bühne (`hoeheSetzen`). Die Kamera steht h über dem Teller, ihr
// fernes Ende (600 m) lässt jedes Werk der Szene fallen: im Bild steht nur der Himmel mit seinem Rand der Kugel. Das Gesetz der Linie ist
// die Tangente acos(R/(R+h)) (Bowditch 2002, Tafel 22: 10 km → 3,209°); gelesen wird sie mit dem Leser des Kerns (planet-core
// `horizontImBild`) am Bild der Werkbank (`studio kimm bild --datei …`).
// Die Bedienung (`studio kimm eval "…"` oder `--nach`): window.__kimm.hoehe(km) · blick(azGrad, nickGrad) · uhr(u) · front(an) ·
// stand() — jedes Op gibt die Zusage des Lichts zurück und hält die Höhe über jeden Neubau der Bühne (eine neue Stunde, ein Wetter).
"use strict";
(function () {
    const app = document.getElementById("app");
    const standEl = document.getElementById("stand");
    const FOV = 30; // das senkrechte Sichtfeld der Kamera (der Leser der Linie rechnet mit ihm)
    const zustand = { hKm: 10, az: 0, nick: 0, uhr: 0.5, front: false, opMs: 0, kaltMs: 0 };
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
    let boden = null;
    const bodenStellen = () => {
        const T = window.THREE;
        if (!T || !STUDIO.szene) return;
        const theta = Math.min(Math.PI / 2, 1.3 * Math.acos(R_M / (R_M + zustand.hKm * 1000)) + 0.01);
        if (boden && boden.userData.theta === theta) return;
        if (boden) STUDIO.szene.remove(boden), boden.geometry.dispose();
        else boden = new T.Mesh(undefined, new (T.MeshStandardNodeMaterial || T.MeshStandardMaterial)({ color: 0x4a5236, roughness: 0.95 }));
        boden.geometry = new T.SphereGeometry(R_M, 512, 256, 0, Math.PI * 2, 0, theta);
        boden.userData.theta = theta;
        boden.position.set(0, -R_M, 0);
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
        // das ferne Ende jenseits der Tangente (√(h(2R+h)): 357 km bei 10 km, 1 137 km bei 100 km), das nahe 1 m (die Tiefe bleibt treu)
        [K.near, K.far] = [1, 1.2 * Math.sqrt(y * (2 * R_M + y)) + 1000];
        K.fov = FOV;
        K.updateProjectionMatrix();
        k.update();
        bodenStellen();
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
        return Promise.resolve(B.welt.hKm === zustand.hKm ? null : B.welt.hoeheSetzen(zustand.hKm)).then(() => (STUDIO.wecke(), stand()));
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
        };
    };
    const zeigen = () => {
        const s = stand();
        standEl.textContent = `DIE KIMM · Auge ${s.hKm} km (Bühne ${s.hKmBuehne}) · Gesetz ${s.kimmSollGrad}° · Blick ${s.az}°/${s.nick}° · Sichtfeld ${s.fov}°\nUhr ${s.uhr} · Front ${s.front ? "an" : "aus"} (${s.wetter}) · Op ${s.opMs} ms · kalt ${s.kaltMs} ms${s.fehler ? "\nFEHLER " + s.fehler : ""}`; // prettier-ignore
    };
    window.__kimm = {
        studio: STUDIO,
        stand,
        hoehe: (km) => op(() => (zustand.hKm = Number(km))),
        blick: (az, nick = 0) => op(() => ((zustand.az = Number(az)), (zustand.nick = Number(nick)))),
        uhr: (u) => op(() => ((zustand.uhr = Number(u)), STUDIO.buehne.uhr(zustand.uhr))),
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
        // DIE LUFT ALS ZAHL (werkzeug2 11.12., B14d; Hillaire 2020 Rayleigh H 8 km): τ (grün) vom Auge zum Boden in 50/100/211 km aus
        // dem Satz, den der Stoff liest, durch dasselbe Gesetz (wolken-core `luftTiefe`), dazu Anteil und Höhe der Rayleigh-Streuung
        // und die Wache am Boden (Auge 2 m, Ziel gleich hoch in 1 und 10 km gegen β·d) — lesend, die K-Zeile des Studios
        luft: () => {
            const w = STUDIO.buehne.wirt;
            const U = w && w.state && w.state.luft && w.state.luft.U;
            if (!U) throw new Error("DIE KIMM: der Wirt trägt keine Luft (stamm/bild-himmel `_luftEnsure`)");
            const LG = window.__wolkenCore.LUFT_GLIED;
            const b = U.beta.value * U.spektrum.value.y;
            const a = U.anteilR.value.y;
            const sch = [[b * a, U.hoeheR.value], [b * (1 - a), U.hoehe.value]]; // prettier-ignore
            const yA = STUDIO.kamera.position.y;
            // der Boden in x steht im Rahmen der Kugel bei −x²/2R, der Stoff hebt ihn um x²·kruemm auf das Meer (y 0)
            const tauIn = (x, s = sch) => LG.luftTiefe(s, yA, 0, Math.hypot(x, yA), U.bezugY.value);
            const r = (v, n = 3) => Number(v.toFixed(n));
            const tau = [50e3, 100e3, 211e3].map((x) => r(tauIn(x)));
            const wache = [1e3, 1e4].map((d) => r(Math.abs(LG.luftTiefe(sch, 2, 2, d, U.bezugY.value) / (b * d) - 1) * 100, 2)); // prettier-ignore
            const anteilTau211 = r((tauIn(211e3, [sch[0]]) / tauIn(211e3)) * 100, 1);
            return { sichtM: zustand.lage == null ? null : Math.round(zustand.sichtM), beta: b, anteilR: r(a * 100, 1), hoeheR: U.hoeheR.value, hoehe: U.hoehe.value, kruemm: U.kruemm.value, tau, anteilTau211, wacheProzent: wache }; // prettier-ignore
        },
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
