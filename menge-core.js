// AnazhRealm — menge-core.js: DAS GESETZ DER MENGE (mensch.menge.kollektiv, 1.12.2026).
//
// Die Menge als EIN Akt vieler Leiber: hier der Zug der Stadt (kollektiv#3, „10³ Menschen im Zug" — ein Zug mit Ziel, Ruf und
// Kordon). Das Buch trägt das Gesetz als reine Funktionen: der Kalender des Fests (`fenster`), das Tempo des Zugs aus seiner
// Dichte (das Fundamental-Diagramm der Fußgänger, Weidmann 1993, `tempo`), die Aufstellung aus der Zahl der Gerufenen und der
// Länge der Route (`form`, `platzImZug`), die Spitze als Funktion der Uhr (`kopf`), der Platz jedes Gerufenen hinter ihr
// (`stelle`), der Gleichschritt auf diesen Platz (`gleichschritt`), die Posten des Kordons längs der Route (`posten`, `halbBreite`).
// Der EINE Anschluss im Stamm ist stamm/siedlung-zug.js (Siedlung/zug): er liest das Gesetz über `AnazhRealm.Gesetz("menge:…")`,
// trägt die Welt (Route über das Netz der Wege, Leiber, Ruf, Laut) und keine Zahl und keine Formel des Gesetzes selbst.
//
// Die Bänder (LEHREN): die Dichte 1,5 P/m² ist die Stufe E des Gehwegs (Fruin 1971, Pedestrian Planning and Design: 0,5–0,9 m² je
// Person — der dichte Zug, in dem jeder noch geht); bei ihr trägt das Fundamental-Diagramm (Weidmann 1993, Transporttechnik der
// Fussgänger, IVT ETH Schriftenreihe 90: v(ρ) = v0 · (1 − exp(−γ · (1/ρ − 1/ρmax))), v0 1,34 m/s, γ 1,913 P/m², ρmax 5,4 P/m²)
// 0,81 m/s — im Band der Prozession 0,5–1 m/s (die Richter-Zeile kollektiv#3). Der Querabstand 0,75 m: die Schulterbreite des
// Körper-Ellipsoids (Fruin 1971, 0,61 × 0,46 m) mit dem Saum der Kapsel des Leibs (koerper LEIB.kapsel 0,35 m).
// ANGENOMMEN (ohne äußere Zahl, benannt): der Fest-Tag je sieben Tage (die Woche), die Stunden des Zugs (14,5 Uhr Ruf — zwei
// Stunden des Tags tragen den Gang durch die Stadt zur Aufstellung —, 16,5 Uhr Aufbruch, 19 Uhr Ende), der Takt des Rufs, der
// Kordon je 15 m beiderseits, jeder 25. Gerufene am Posten, wo die Wachen nicht reichen.
//
// GESETZ-KERN (studio-vertrag §9): STUDIO_VERTRAG = 1 und FUNKTION = 1 — keine Rezepte, keine Gestalt, kein Welt-Zustand.
(function (root) {
    "use strict";

    const VERSION = 1;

    const ZUG = Object.freeze({
        jeTage: 7,
        festTag: 6,
        sammelnH: 14.5,
        aufbruchH: 16.5,
        endeH: 19,
        dichte: 1.5,
        querM: 0.75,
        spuren: 4,
        weidmann: Object.freeze({ v0: 1.34, gamma: 1.913, rhoMax: 5.4 }),
        joinM: 3,
        folgeS: 1,
        aufholM: 1.6,
        genauM: 0.3,
        rufS: 20,
        kordonM: 15,
        kordonAbM: 0.875,
        kordonJe: 25,
        viertelM: 0.25,
        saumM: 0.35,
        // der Weg des Zugs: der gezeichnete Belag, über den er geht (fachwerk `wegQuerschnitt`; die Prozession geht die Straße der
        // Stadt, nie die Gasse aus Erde oder die Wiese — Koordinator 1.12. 21:10 am Bild der GPU)
        belag: "pflaster",
        ohneRollen: Object.freeze(["fahrer", "nachtfahrer", "haendler"]),
    });

    // DIE BÄNDER des Gesetzes: je Lehre die äußere Zahl, ihr Band und die Quelle — der Selbsttest prüft das Gesetz an ihnen
    const LEHREN = Object.freeze([
        Object.freeze({ lehre: "tempo", was: "Tempo des Zugs bei der Dichte des Gesetzes (m/s)", min: 0.5, max: 1, quelle: "Weidmann 1993 · Richter kollektiv#3" }), // prettier-ignore
        Object.freeze({ lehre: "dichte", was: "Fläche je Person im Zug (m²)", min: 0.5, max: 0.9, quelle: "Fruin 1971 LOS E" }),
        Object.freeze({ lehre: "quer", was: "Querabstand ≥ Schulterbreite des Körper-Ellipsoids (m)", min: 0.61, max: 1, quelle: "Fruin 1971" }), // prettier-ignore
    ]);

    // DAS TEMPO bei der Dichte ρ (P/m²): das Fundamental-Diagramm (Weidmann 1993); über ρmax steht der Zug (0). `W` (die Zahlen des
    // Diagramms) nennt nur der Selbsttest, der ein fremdes Gesetz prüft
    function tempo(rho, W = ZUG.weidmann) {
        return Math.max(0, W.v0 * (1 - Math.exp(-W.gamma * (1 / rho - 1 / W.rhoMax))));
    }

    // DER KALENDER DES FESTS am Tag der Prozesse `tag` zur Stunde: Fest-Tag, im Fenster des Zugs, im Marsch
    function fenster(tag, stunde) {
        const fest = ((Math.floor(tag) % ZUG.jeTage) + ZUG.jeTage) % ZUG.jeTage === ZUG.festTag;
        const im = fest && stunde >= ZUG.sammelnH && stunde < ZUG.endeH;
        return { fest, im, marsch: im && stunde >= ZUG.aufbruchH };
    }

    // DIE AUFSTELLUNG von n Gerufenen auf einer Route der Länge R: die Reihen `reiheM` = 1 ÷ (Dichte · querM) auseinander (so trägt
    // der Zug die Dichte des Gesetzes), je Reihe `spuren` Plätze, die Länge L0 der Aufstellung, das Tempo des Zugs
    function form(n, R) {
        const reiheM = 1 / (ZUG.dichte * ZUG.querM);
        const reihen = Math.ceil(n / ZUG.spuren);
        return { reiheM, reihen, L0: Math.min(R, reihen * reiheM), v: tempo(ZUG.dichte) };
    }

    // DER PLATZ des i-ten Gerufenen in der Aufstellung: seine Reihe (die Spitze vorn) und seine Spur quer (−1,5 … +1,5 bei 4)
    function platzImZug(i) {
        return { reihe: Math.floor(i / ZUG.spuren), spur: (i % ZUG.spuren) - (ZUG.spuren - 1) / 2 };
    }

    // DIE SPITZE als Funktion der Uhr: vor dem Aufbruch am Kopf der Aufstellung (L0), danach im Tempo v (Spiel-Sekunden je Stunde
    // `sekJeH`), bis sie am Ziel (R) steht
    function kopf(stunde, R, L0, v, sekJeH) {
        const s = stunde >= ZUG.aufbruchH ? Math.min(R, L0 + v * (stunde - ZUG.aufbruchH) * sekJeH) : L0;
        return { s, halt: s >= R };
    }

    // DIE STELLE eines Platzes bei der Spitze sKopf: s längs der Route (seine Reihe hinter der Spitze) und der Versatz quer
    function stelle(reihe, spur, sKopf, reiheM) {
        return { s: Math.max(0, sKopf - reihe * reiheM), quer: spur * ZUG.querM };
    }

    // DIE HALBE BREITE des Zugs samt Abstand des Kordons: dort stehen die Posten
    function halbBreite() {
        return ((ZUG.spuren - 1) / 2) * ZUG.querM + ZUG.kordonAbM;
    }

    // DIE POSTEN DES KORDONS längs einer Route der Länge R: je `kordonM` ab der halben Teilung (je s beide Seiten, wo Boden trägt)
    function posten(R) {
        const s = [];
        for (let x = ZUG.kordonM / 2; x < R; x += ZUG.kordonM) s.push(x);
        return s;
    }

    // DER GLEICHSCHRITT: das Tempo des Zugs längs der Route (tx, tz) und die Ablage (dx, dz) zu seinem Platz binnen `folgeS`,
    // gedeckelt bei `aufholM`; steht die Spitze am Ziel und er binnen `genauM` am Platz, geht er den letzten Schritt (null)
    function gleichschritt(v, tx, tz, dx, dz, halt) {
        if (halt && Math.hypot(dx, dz) < ZUG.genauM) return null;
        const u = halt ? 0 : v;
        let [vx, vz] = [u * tx + dx / ZUG.folgeS, u * tz + dz / ZUG.folgeS];
        const l = Math.hypot(vx, vz);
        if (l > ZUG.aufholM) [vx, vz] = [(vx * ZUG.aufholM) / l, (vz * ZUG.aufholM) / l];
        return { vx, vz };
    }

    // DER SELBSTTEST an den Bändern: die Liste der Brüche (leer = das Gesetz steht in seinen Bändern). Ohne Argument prüft er das
    // Gesetz des Buchs; mit einem Gesetz `G` (Form von ZUG) dessen Zahlen — so beweist die Wand, dass ein gebogenes Gesetz ROT wird
    function selbsttest(G = ZUG) {
        const bruch = [];
        const band = (lehre, x) => {
            const L = LEHREN.find((l) => l.lehre === lehre);
            if (!(x >= L.min && x <= L.max)) bruch.push(lehre + ": " + x + " außerhalb [" + L.min + ", " + L.max + "] (" + L.quelle + ")");
        };
        band("tempo", tempo(G.dichte, G.weidmann));
        band("dichte", 1 / G.dichte);
        band("quer", G.querM);
        if (Math.abs(tempo(G.dichte, G.weidmann) - 0.81) > 0.01) bruch.push("tempo: Weidmann bei 1,5 P/m² trägt 0,81 m/s, nicht " + tempo(G.dichte, G.weidmann));
        if (tempo(G.weidmann.rhoMax, G.weidmann) !== 0) bruch.push("tempo: bei ρmax steht der Zug nicht");
        if (!(tempo(0.5, G.weidmann) > tempo(1.5, G.weidmann) && tempo(1.5, G.weidmann) > tempo(3, G.weidmann))) bruch.push("tempo: fällt nicht mit der Dichte");
        const f = form(1000, 1e4);
        if (Math.abs(f.reiheM * ZUG.spuren * ZUG.querM * ZUG.dichte - ZUG.spuren) > 1e-9) bruch.push("form: die Aufstellung trägt die Dichte nicht");
        if (Math.abs(f.L0 * ZUG.dichte * ZUG.spuren * ZUG.querM - 1000) > ZUG.spuren * 2) bruch.push("form: L0 × Dichte × Breite ≠ n");
        const k = kopf(ZUG.aufbruchH + 1, 500, 100, 0.8, 150);
        if (Math.abs(k.s - 220) > 1e-9 || k.halt) bruch.push("kopf: die Spitze geht nicht im Tempo der Uhr");
        if (!kopf(ZUG.endeH - 0.01, 200, 100, 0.8, 150).halt) bruch.push("kopf: die Spitze hält nicht am Ziel");
        if (!fenster(ZUG.festTag, 17).marsch || fenster(ZUG.festTag + 1, 17).im || fenster(ZUG.festTag, 12).im) bruch.push("fenster: der Kalender des Fests trägt nicht"); // prettier-ignore
        if (gleichschritt(0.8, 1, 0, 0.1, 0, true) !== null) bruch.push("gleichschritt: am Platz am Ziel steht er nicht");
        const g = gleichschritt(0.8, 1, 0, 5, 0, false);
        if (Math.abs(Math.hypot(g.vx, g.vz) - ZUG.aufholM) > 1e-9) bruch.push("gleichschritt: das Aufholen ist nicht gedeckelt");
        return bruch;
    }

    root.__mengeCore = Object.freeze({
        ZUG,
        LEHREN,
        tempo,
        fenster,
        form,
        platzImZug,
        kopf,
        stelle,
        halbBreite,
        posten,
        gleichschritt,
        selbsttest,
        VERSION,
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
    });
})(typeof self !== "undefined" ? self : globalThis);
