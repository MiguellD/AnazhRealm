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
            stellen().catch((e) => (zustand.fehler = String((e && e.message) || e)));
        },
        takt: () => (zeigen(), true),
    });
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
        [K.near, K.far] = [0.05, 600];
        K.fov = FOV;
        K.updateProjectionMatrix();
        k.update();
        STUDIO.wecke();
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
