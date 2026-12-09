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
// DIE GRUPPE AM PLATZ (die Menge, die steht): wer am Platz steht, steht selten allein — 55–70 % der Fußgänger gehen in Gruppen,
// ein Drittel allein, Gruppen zu zwei bis vier sind die häufigsten, ab fünf selten (Moussaïd et al. 2010, PLoS ONE 5:e10047). Die
// Größe der frei sich bildenden Gruppe trägt die gestutzte Poisson-Verteilung (Coleman & James 1961, Sociometry 24:36): je Gruppe
// g(n) ∝ λⁿ/n!, je Person der Anteil allein e^−λ — λ = ln 3 trägt das Drittel allein. Die Gruppe steht im Kreis um ihre Mitte,
// jeder ihr zugewandt (die F-Formation, Kendon 1990, Conducting Interaction), Nachbar zu Nachbar im fernen Rand der persönlichen
// Distanz (Hall 1966, The Hidden Dimension: 0,76–1,22 m). IN DER GRUPPE SIEHT MAN DEN, DER SPRICHT (`blickAuf`): der Hörer sieht den
// Sprecher, der Sprecher den Nächsten im Kreis; das Wort wechselt je Redezug — im Mittel 1,68 s, im Median 1,23 s (Levinson & Torreira
// 2015, Front. Psychol. 6:731, Switchboard: 50 510 Einheiten zwischen Pausen).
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
        startKandidaten: 6,
        ohneRollen: Object.freeze(["fahrer", "nachtfahrer", "haendler"]),
    });

    const GRUPPE = Object.freeze({ lambda: Math.log(3), maxN: 5, abstandM: 1, redeS: 1.68 });

    // DIE BÄNDER des Gesetzes: je Lehre die äußere Zahl, ihr Band und die Quelle — der Selbsttest prüft das Gesetz an ihnen
    const LEHREN = Object.freeze([
        Object.freeze({ lehre: "tempo", was: "Tempo des Zugs bei der Dichte des Gesetzes (m/s)", min: 0.5, max: 1, quelle: "Weidmann 1993 · Richter kollektiv#3" }), // prettier-ignore
        Object.freeze({ lehre: "dichte", was: "Fläche je Person im Zug (m²)", min: 0.5, max: 0.9, quelle: "Fruin 1971 LOS E" }),
        Object.freeze({ lehre: "allein", was: "Anteil der Menschen am Platz ohne Gruppe", min: 0.3, max: 0.45, quelle: "Moussaïd et al. 2010" }), // prettier-ignore
        Object.freeze({ lehre: "gruppe", was: "Abstand der Nachbarn in der Gruppe (m)", min: 0.76, max: 1.22, quelle: "Hall 1966 persönlich fern" }), // prettier-ignore
        Object.freeze({ lehre: "rede", was: "Dauer eines Redezugs in der Gruppe (s)", min: 1.2, max: 1.7, quelle: "Levinson & Torreira 2015" }), // prettier-ignore
        Object.freeze({ lehre: "quer", was: "Querabstand ≥ Schulterbreite des Körper-Ellipsoids (m)", min: 0.61, max: 1, quelle: "Fruin 1971" }), // prettier-ignore
    ]);

    // DAS TEMPO bei der Dichte ρ (P/m²): das Fundamental-Diagramm (Weidmann 1993); über ρmax steht der Zug (0). `W` (die Zahlen des
    // Diagramms) nennt nur der Selbsttest, der ein fremdes Gesetz prüft
    function tempo(rho, W = ZUG.weidmann) {
        return Math.max(0, W.v0 * (1 - Math.exp(-W.gamma * (1 / rho - 1 / W.rhoMax))));
    }

    // DIE DICHTE UM EINEN GEHENDEN (P/m²): die n Leiber binnen R m (er selbst mit, wenigstens er) durch die Fläche des Kreises — die
    // Zählung der Welt (siedlung-bewohner `_bewohnerDichte`, R = BEWOHNER.dichteM 1,5 m) und der Reihe der Menge im Körperstudio
    function dichte(n, R) {
        return Math.max(1, n) / (Math.PI * R * R);
    }

    // DER SCHRITT BEI DER DICHTE ρ: das freie Tempo eines Gehenden mal v(ρ) ÷ v(0) — bei 1 P/m² 79 %, bei 2 P/m² 45 % seines freien
    // Schritts (Weidmann 1993); ohne Dichte sein freies Tempo. Dieselbe Rechnung liest die Welt (`_bewohnerGehen`) und das Studio
    function schritt(frei, rho, W = ZUG.weidmann) {
        return rho > 0 ? (frei * tempo(rho, W)) / tempo(1e-6, W) : frei;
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

    // DIE GRÖSSE DER GRUPPE aus dem Würfel u ∈ [0, 1): die gestutzte Poisson-Verteilung je Gruppe (Coleman & James 1961), bis `maxN`
    // (der Rest der Verteilung fällt in die größte). `R` (die Zahlen der Gruppe) nennt nur der Selbsttest
    function gruppe(u, R = GRUPPE) {
        let [p, summe] = [1, 0];
        const g = [];
        for (let n = 1; n <= R.maxN; n++) summe += g[n - 1] = p *= R.lambda / n;
        let a = u * summe;
        for (let n = 1; n < R.maxN; n++) if ((a -= g[n - 1]) < 0) return n;
        return R.maxN;
    }

    // DER KREIS DER GRUPPE von n um ihre Mitte, gedreht um den Würfel u: je Glied sein Versatz (dx, dz) und sein Blick zur Mitte
    // (die Form des Stamms: Blick = atan2(x, z) seiner Richtung), Nachbar zu Nachbar `abstandM`
    function kreis(n, u, R = GRUPPE) {
        const r = n > 1 ? R.abstandM / (2 * Math.sin(Math.PI / n)) : 0;
        const orte = [];
        for (let k = 0; k < n; k++) {
            const a = 2 * Math.PI * (u + k / n);
            orte.push({ dx: r * Math.sin(a), dz: r * Math.cos(a), blick: a + Math.PI });
        }
        return orte;
    }

    // WEN DAS GLIED k SIEHT (die Glieder `da`: die Plätze der Anwesenden im Kreis, aufsteigend) zur Zeit t (s), der Kreis gewürfelt
    // um u: es spricht der Platz da[⌊t ÷ redeS + u · n⌋ mod n]; der Hörer sieht ihn, der Sprecher den nächsten Anwesenden — allein
    // im Kreis sieht er keinen (-1)
    function blickAuf(k, da, t, u, R = GRUPPE) {
        if (da.length < 2) return -1;
        const s = da[Math.floor(t / R.redeS + u * da.length) % da.length];
        return s !== k ? s : da[(da.indexOf(k) + 1) % da.length];
    }

    // DER GÄNGER UND DER KÖRPER (platz8 9.12., B2 der Schlange: „Menschen gehen nicht durch den Spieler und nicht durch Bänke“; der
    // Koordinator: EINE Funktion für jeden Gänger, Mensch wie Tier — am Markt lief ein Pferd durch die Kamera des Spielers): der Leib
    // eines Gängers ist eine Kapsel längs seines Blicks — die Strecke ±`halbL` um seine Mitte (x, z) in Richtung (ux, uz), ihr Radius
    // `halbB`; ein Körper als Punkt mit Radius `rK` (die Mitte des Spielers, das Auge) steht frei, solange der Abstand der beiden
    // Hüllen ≥ 0. Band: Fruin 1971 (Pedestrian Planning and Design): die Körper-Ellipse 0,46 × 0,61 m → der Mensch eine Scheibe
    // (`halbL` 0) mit `mensch` 0,23 m, der halben Tiefe; jede Art liest Länge und Breite aus ihrem eigenen Leib (das Pferd: Rumpf und
    // Kopf ≈ 2,4 m, Brust ≈ 0,6 m → halbL ≈ 0,9, halbB 0,3). `augeM` der Saum des Auges: die nahe Ebene des Bilds (0,1 m) — näher
    // als sie zeigt der Schirm das Innere eines Leibs. → der Abstand der Hüllen in m (negativ: so tief steckt der Körper im Leib)
    const GAENGER = Object.freeze({ mensch: 0.23, augeM: 0.1 });
    function gaengerAbstand(px, pz, x, z, ux, uz, halbL, halbB, rK) {
        const n = Math.hypot(ux, uz);
        const [ex, ez] = n > 1e-9 ? [ux / n, uz / n] : [0, 0];
        const L = halbL > 0 ? halbL : 0;
        const s = Math.max(-L, Math.min(L, (px - x) * ex + (pz - z) * ez));
        return Math.hypot(px - x - ex * s, pz - z - ez * s) - (halbB > 0 ? halbB : 0) - (rK > 0 ? rK : 0);
    }

    // DER SELBSTTEST an den Bändern: die Liste der Brüche (leer = das Gesetz steht in seinen Bändern). Ohne Argument prüft er das
    // Gesetz des Buchs; mit einem Gesetz `G` (Form von ZUG) dessen Zahlen — so beweist die Wand, dass ein gebogenes Gesetz ROT wird
    function selbsttest(G = ZUG, R = GRUPPE) {
        const bruch = [];
        const band = (lehre, x) => {
            const L = LEHREN.find((l) => l.lehre === lehre);
            if (!(x >= L.min && x <= L.max)) bruch.push(lehre + ": " + x + " außerhalb [" + L.min + ", " + L.max + "] (" + L.quelle + ")");
        };
        band("tempo", tempo(G.dichte, G.weidmann));
        band("dichte", 1 / G.dichte);
        band("quer", G.querM);
        // (je Person der Anteil allein: die Gruppen aus `gruppe` selbst gezählt, gewogen mit ihrer Größe)
        let [allein, leute] = [0, 0];
        for (let i = 0; i < 20000; i++) {
            const n = gruppe((i + 0.5) / 20000, R);
            [allein, leute] = [allein + (n === 1 ? 1 : 0), leute + n];
        }
        band("allein", allein / leute);
        const K = kreis(3, 0.1, R);
        band("gruppe", Math.hypot(K[0].dx - K[1].dx, K[0].dz - K[1].dz));
        band("rede", R.redeS);
        const sieht = [0, 1, 2].map((k) => blickAuf(k, [0, 1, 2], 0.5, 0, R));
        if (sieht.some((j, k) => j === k || j < 0) || new Set(sieht).size !== 2) bruch.push("rede: die Gruppe sieht nicht den, der spricht"); // prettier-ignore
        if (K.some((o) => Math.abs(Math.cos(o.blick - Math.atan2(-o.dx, -o.dz)) - 1) > 1e-9)) bruch.push("gruppe: das Glied sieht nicht zur Mitte"); // prettier-ignore
        if (gruppe(0, R) !== 1 || gruppe(0.999999, R) !== R.maxN) bruch.push("gruppe: die Größe reicht nicht von 1 bis maxN");
        if (Math.abs(tempo(G.dichte, G.weidmann) - 0.81) > 0.01) bruch.push("tempo: Weidmann bei 1,5 P/m² trägt 0,81 m/s, nicht " + tempo(G.dichte, G.weidmann));
        if (tempo(G.weidmann.rhoMax, G.weidmann) !== 0) bruch.push("tempo: bei ρmax steht der Zug nicht");
        if (!(tempo(0.5, G.weidmann) > tempo(1.5, G.weidmann) && tempo(1.5, G.weidmann) > tempo(3, G.weidmann))) bruch.push("tempo: fällt nicht mit der Dichte");
        if (Math.abs(schritt(G.weidmann.v0, 1, G.weidmann) - 1.06) > 0.01) bruch.push("schritt: Weidmann bei 1 P/m² trägt 1,06 m/s, nicht " + schritt(G.weidmann.v0, 1, G.weidmann)); // prettier-ignore
        if (Math.abs(dichte(7, 1.5) - 7 / (Math.PI * 2.25)) > 1e-12 || dichte(0, 1.5) !== dichte(1, 1.5)) bruch.push("dichte: der Kreis zählt nicht wenigstens den Gehenden"); // prettier-ignore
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
        // (der Gänger: das Pferd längs x, das Auge vor seinem Kopf steckt in ihm, neben dem Rumpf in 1 m steht es frei; der Mensch
        // ist eine Scheibe — zwei Menschen Mitte zu Mitte in 2 × 0,23 m berühren sich genau)
        if (!(gaengerAbstand(0.8, 0, 0, 0, 1, 0, 0.9, 0.3, GAENGER.augeM) < 0)) bruch.push("gaenger: das Auge vor dem Kopf des Pferds steckt nicht in ihm"); // prettier-ignore
        if (!(gaengerAbstand(0, 1, 0, 0, 1, 0, 0.9, 0.3, GAENGER.augeM) > 0)) bruch.push("gaenger: neben dem Rumpf steht das Auge nicht frei"); // prettier-ignore
        if (Math.abs(gaengerAbstand(0.46, 0, 0, 0, 0, 1, 0, GAENGER.mensch, GAENGER.mensch)) > 1e-12) bruch.push("gaenger: zwei Menschen in 0,46 m berühren sich nicht"); // prettier-ignore
        if (Math.abs(gaengerAbstand(2, 0, 0, 0, 0, 0, 0.9, 0.3, 0) - 1.7) > 1e-12) bruch.push("gaenger: ohne Richtung ist der Leib keine Scheibe"); // prettier-ignore
        return bruch;
    }

    root.__mengeCore = Object.freeze({
        ZUG,
        GRUPPE,
        LEHREN,
        tempo,
        dichte,
        schritt,
        fenster,
        form,
        platzImZug,
        kopf,
        stelle,
        halbBreite,
        posten,
        gleichschritt,
        gruppe,
        kreis,
        blickAuf,
        GAENGER,
        gaengerAbstand,
        selbsttest,
        VERSION,
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
    });
})(typeof self !== "undefined" ? self : globalThis);
