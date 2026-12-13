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

    // ── DIE STATUR DER MENGE (einbau-menge 13.12., aus dem freien Entwurf artifacts/entwurf/groesse — „die Menge an der Kreuzung“) ──
    // Jeder Mensch einer Menge ist EINE Funktion seines Orts und seiner Saat: seine Körperhöhe H zieht er aus der Normalverteilung
    // der Population seines Orts und seines Geschlechts (H = μ_sex + σ_sex · N(0, 1)); aus H folgt jedes Segment als fester Bruchteil
    // (Drillis & Contini 1966: Hüfte 0,530 H, Knöchel 0,039 H, Schritt 0,415 H), der Kopf und die Beine des Kinds aus dem Wuchs des
    // Leibs (koerper `wuchs` — die EINE Quelle; der Entwurf trug die MEXT-Gerade 116,5 + 5,9 (J − 6) cm und die Kopf-Allometrie
    // 7,6 − 3,6 e^(−J/5): beide fielen hier beim Namen), das Tempo aus der Froude-Zahl der Schwere (koerper VERB_TAFEL.gehen.froude
    // 0,25, Alexander 1989 — der Entwurf trug 0,21: gefallen, seine Streuung ± 0,03 je Mensch bleibt). So liest das Auge die Größe
    // einer Menge: an der Streuung der Köpfe, nicht an einem einzelnen Menschen.
    // DIE POPULATION DES ORTS ist seine Region (fachwerk REGION_KLIMA, die Siedlung trägt sie als `plan.region`): je Region die
    // Statur der jungen Erwachsenen des Jahrgangs 1996 [μ cm, σ cm] Mann · Frau. jp MHLW Kokumin Kenko Eiyo Chosa 20–29 J. · nl NCD-RisC
    // 2016 (eLife 5:e13410) · us CDC NHANES 2015–18 · in NCD-RisC 2016 · pyg Baka/Aka (Migliano et al. 2007, PNAS 104:20216) — die
    // Zahlen des Entwurfs. de · ch · it NCD-RisC 2016, QUELLE UNGEPRÜFT (aus dem Gedächtnis des Einbauers; σ wie nl).
    // DAS JAHR (der säkulare Trend): μ ist eine Funktion des Jahrs des Orts (`plan.jahr`) — Europas Männer wuchsen vom Jahrgang
    // 1870 (≈ 167 cm) bis 1980 (≈ 178 cm) um 6,2 % (Hatton & Bray 2010, Econ. Hum. Biol. 8:405); davor ein Plateau (Koepke & Baten
    // 2005: 1.–18. Jh. ≈ 167–171 cm), danach der Jahrgang 1996. Die Antike trägt die Mittelmeer-Zahl im Jahr ihres Orts.
    // DIE SCHWERE: ohne Last entfaltet sich die Bandscheibe — Rumpf bis +3 % in der Schwerelosigkeit (NASA), linear in 1 − g/g0
    // (der Entwurf: 0,03 · 0,35 · 3 = 0,0315); der Schritt wird mit (g/g0)^0,15 länger, das Tempo fällt mit √g (Froude).
    // DAS ALTER kommt aus der Pyramide des Jahrs (koerper `epochenAlter` — die EINE Quelle; der Entwurf trug feste Klassen 3,5 % Kind
    // 4–12 J., 12 % alt 68–83 J.: gefallen). Ab 68 J. (der Entwurf) schwindet die Höhe um 0,12 cm je Jahr über 40 und 1 cm, der Rumpf
    // neigt sich 0,08–0,16 rad, die Froude-Zahl fällt auf 0,75.
    // DER ABSTAND (Hall 1966 persönlich nah 0,45–1,2 m): zwei Menschen weichen sich aus, wenn ihre Mitten näher stehen als 0,26 (H₁ + H₂) · 1,25 —
    // 1,1 m bei zwei Menschen von 1,7 m (das Rezept des Entwurfs nannte 0,55 m: das ist der Raum je Mensch).
    // DIE WEGE DES TAGS (`unterwegs`): der Anteil eines Orts, der zur Stunde auf dem Weg ist — die Abfahrten zum Werk (koerper
    // TAGES_GESETZ.werkAb, US Census ACS 2009) am Morgen und dieselbe Kurve um die Dauer des Werks (werk[1] − werk[0]) später zur
    // Heimkehr, je Weg die Hälfte des Wege-Budgets (wegBudgetH 1,1 h, Zahavi 1979). Am Ruhetag (TAGES_GESETZ.woche) fallen die Wege
    // zum Werk — die Wege der Freizeit trägt das Gesetz noch nicht (OFFEN, benannt).
    const STATUR = Object.freeze({
        pop: Object.freeze({
            jp: Object.freeze({ m: [171.5, 5.7], f: [158.3, 5.4] }),
            nl: Object.freeze({ m: [182.5, 7.0], f: [168.7, 6.3] }),
            us: Object.freeze({ m: [175.4, 7.4], f: [161.7, 6.8] }),
            in: Object.freeze({ m: [164.9, 6.7], f: [152.6, 6.0] }),
            pyg: Object.freeze({ m: [155.0, 5.5], f: [145.0, 5.0] }),
            de: Object.freeze({ m: [179.9, 7.0], f: [166.2, 6.3] }),
            ch: Object.freeze({ m: [178.4, 7.0], f: [164.1, 6.3] }),
            it: Object.freeze({ m: [177.8, 7.0], f: [164.6, 6.3] }),
        }),
        region: Object.freeze({ fernost: "jp", nordisch: "nl", mitteleuropa: "de", alpin: "ch", mediterran: "it", antik: "it" }),
        trend: Object.freeze({ von: 1870, bis: 1980, anteil: 0.938 }),
        schwere: 0.0315,
        schrittSchwere: 0.15,
        huefte: 0.53,
        knoechel: 0.039,
        schritt: 0.415,
        schrittKind: 0.95,
        kopfHoehen: 7.6,
        altJ: 68,
        schwund: Object.freeze({ abJ: 40, jeJ: 0.12, cm: 1.0 }),
        neigung: Object.freeze([0.08, 0.08]),
        froudeSigma: 0.03,
        froudeMin: 0.12,
        froudeAlt: 0.75,
        bau: Object.freeze({ sigma: 0.07, alt: 0.04, min: 0.85, max: 1.25 }),
        raum: 0.26 * 1.25,
    });

    // die Population einer Region (`plan.region`) oder eines Namens der Tafel — ohne Eintrag ein benannter Bruch, nie eine Vorgabe
    function population(name) {
        const p = STATUR.pop[STATUR.region[name] || name];
        if (!p) throw new Error("menge: keine Statur der Population/Region „" + name + "“ (STATUR.pop · STATUR.region)");
        return p;
    }
    // der säkulare Trend: der Anteil der Statur des Jahrgangs 1996 im Jahr `jahr`
    function trend(jahr) {
        const T = STATUR.trend;
        return T.anteil + (1 - T.anteil) * Math.max(0, Math.min(1, (jahr - T.von) / (T.bis - T.von)));
    }
    // die Statur (cm) eines Erwachsenen der Population `pop` (Name oder Region) im Jahr, Frau oder Mann, am Wurf z ~ N(0, 1)
    function statur(pop, jahr, frau, z) {
        const p = population(pop)[frau ? "f" : "m"];
        return (p[0] + p[1] * z) * trend(jahr);
    }
    // der Schwund des Alters (cm) ab STATUR.altJ
    function schwund(J) {
        const S = STATUR.schwund;
        return J >= STATUR.altJ ? S.jeJ * (J - S.abJ) + S.cm : 0;
    }
    // die Streckung des Rumpfs unter der Schwere g (Erde g0) — das Kind wächst noch, es trägt sie nicht
    function streckung(g, g0, kind) {
        return kind ? 1 : 1 + STATUR.schwere * Math.max(0, 1 - g / g0);
    }
    // der Gang eines Menschen der Höhe H (m) mit Hüfte hipF · H unter g: Beinlänge, Tempo √(Fr · g · L), Schritt, Takt (Hz)
    function gang(H, hipF, Fr, g, g0, kind) {
        const L = hipF * H - STATUR.knoechel * H;
        const v = Math.sqrt(Fr * g * L);
        const schritt = STATUR.schritt * H * (kind ? STATUR.schrittKind : 1) * Math.pow(g / g0, STATUR.schrittSchwere);
        return { L, v, schritt, takt: v / (2 * schritt) };
    }
    // der persönliche Raum zweier Menschen der Höhen H1, H2 (m): darunter weichen sie aus
    function raum(H1, H2) {
        return STATUR.raum * (H1 + H2);
    }
    // ein Wurf N(0, 1) aus dem Strom r (Box-Muller, wie der Entwurf)
    function normal(r) {
        let u = 0;
        while (u === 0) u = r();
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185 * r());
    }

    // DER MENSCH DER MENGE: aus dem Strom r (samen-core mulberry32 an der Adresse des Menschen) und dem Ort { region, jahr, g, g0 }
    // sein Leib — Alter, Geschlecht, Höhe H (m), Kopf je H, Hüfte je H, Bau, Gang, Neigung. Liest koerper `epochenAlter`, `wuchs`,
    // VERB_TAFEL.gehen.froude, ALTER_GESETZ.erwachsenJ — fehlt der Leib-Kern, bricht der Ruf beim Namen.
    function mensch(r, ort) {
        const KC = root.__koerperCore;
        if (!KC || typeof KC.epochenAlter !== "function" || typeof KC.wuchs !== "function" || !KC.VERB_TAFEL)
            throw new Error("menge: der Mensch liest den Leib-Kern (koerper epochenAlter · wuchs · VERB_TAFEL)");
        const J = KC.epochenAlter(ort.jahr, r());
        const frau = r() < 0.5;
        const kind = J < KC.ALTER_GESETZ.erwachsenJ;
        const alt = J >= STATUR.altJ;
        const W = KC.wuchs(J);
        let Hcm = statur(ort.region, ort.jahr, frau, normal(r));
        if (kind) Hcm *= W.hoehe;
        Hcm -= schwund(J);
        Hcm *= streckung(ort.g, ort.g0, kind);
        const H = Hcm / 100;
        const hf = W.kopf / (STATUR.kopfHoehen * W.hoehe);
        const hipF = STATUR.huefte * (1 + W.bein);
        const B = STATUR.bau;
        const bau = Math.max(B.min, Math.min(B.max, 1 + normal(r) * B.sigma + (alt ? B.alt : 0)));
        const Fr = Math.max(STATUR.froudeMin, KC.VERB_TAFEL.gehen.froude + normal(r) * STATUR.froudeSigma) * (alt ? STATUR.froudeAlt : 1);
        const G = gang(H, hipF, Fr, ort.g, ort.g0, kind);
        const neigung = alt ? STATUR.neigung[0] + r() * STATUR.neigung[1] : 0;
        return { J, frau, kind, alt, H, hf, hipF, bau, Fr, v: G.v, schritt: G.schritt, takt: G.takt, neigung };
    }

    // DIE WEGE DES TAGS: der Anteil der Menschen eines Orts, der zur Stunde (0–24) auf dem Weg ist, am Wochentag wt (0–6)
    function unterwegs(stunde, wt) {
        const KC = root.__koerperCore;
        if (!KC || !KC.TAGES_GESETZ) throw new Error("menge: die Wege des Tags lesen koerper TAGES_GESETZ");
        const T = KC.TAGES_GESETZ;
        const woche = T.woche || { werktage: 5 };
        if (((Math.floor(wt) % 7) + 7) % 7 >= woche.werktage) return 0;
        const A = T.werkAb;
        const dichteAb = (h) => {
            for (let i = 0; i < A.length; i += 3) if (h >= A[i] && h < A[i + 1]) return A[i + 2] / 100 / (A[i + 1] - A[i]);
            return 0;
        };
        const dauer = T.werk[1] - T.werk[0];
        return (dichteAb(stunde) + dichteAb(stunde - dauer)) * (T.wegBudgetH / 2);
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
        // (die Statur: der Entwurf zahlengleich — Tokio 2026 Mann 171,5 ± 5,7, Frau 158,3; die Region trägt die Population; der Trend
        // nimmt Europa von 1980 bis 1870 6,2 %; die Schwere des Mars streckt um 1,99 %; Schritt 0,415 H, Abstand der Mitten 1,105 m bei 2 × 1,7 m)
        if (Math.abs(statur("fernost", 2026, false, 1) - 177.2) > 1e-9 || Math.abs(statur("jp", 2026, true, 0) - 158.3) > 1e-9) bruch.push("statur: Tokio trägt nicht 171,5 + 5,7 / 158,3 cm"); // prettier-ignore
        if (Math.abs(statur("mitteleuropa", 1320, false, 0) / statur("de", 1996, false, 0) - 0.938) > 1e-9) bruch.push("statur: das Plateau vor 1870 trägt nicht 0,938"); // prettier-ignore
        if (Math.abs(streckung(3.72, 9.81, false) - (1 + 0.0315 * (1 - 3.72 / 9.81))) > 1e-12 || streckung(3.72, 9.81, true) !== 1) bruch.push("statur: die Schwere streckt nicht"); // prettier-ignore
        if (schwund(67) !== 0 || Math.abs(schwund(70) - 4.6) > 1e-9) bruch.push("statur: der Schwund des Alters trägt nicht 0,12 cm/J ab 68");
        const ga = gang(1.7, 0.53, 0.25, 9.81, 9.81, false);
        if (Math.abs(ga.schritt - 0.7055) > 1e-9 || Math.abs(ga.v - Math.sqrt(0.25 * 9.81 * (0.53 - 0.039) * 1.7)) > 1e-12) bruch.push("gang: Schritt 0,415 H oder Froude trägt nicht"); // prettier-ignore
        if (Math.abs(raum(1.7, 1.7) - 1.105) > 1e-9) bruch.push("raum: zwei Menschen von 1,7 m weichen nicht bei 1,105 m");
        try {
            population("atlantis");
            bruch.push("statur: eine fremde Region bricht nicht beim Namen");
        } catch (e) {
            /* der benannte Bruch ist das Gesetz */
        }
        return bruch;
    }

    // GROESSE-ANFANG (geschrieben von artifacts/entwurf/groesse/einziehen.cjs — nie von Hand; der Beweis: zahlengleich.cjs)
    // DAS GESETZBUCH DER GRÖSSE (einbauer5 13.12.): der freie Entwurf artifacts/entwurf/groesse („die Menge an der Kreuzung“,
    // Scramble, Spätnachmittag, Gegenlicht) WORTGLEICH — POPS (MHLW, NCD-RisC, Migliano), makePerson (Statur N(μ, σ), Drillis-Contini,
    // Kopf-Allometrie, Froude), stepCrowd (Wege, Hall-Abstand), buildPerson (17 Teile), die Kulisse, camPos, SUN, LVP. `szene(Q)` nimmt
    // die Adresse des Entwurfs (URLSearchParams: pop · n · seed · g · t · zoom · yaw · pitch) und gibt jeden Namen als Lese-Griff.
    // Die Bühne (worlds/koerperstudio/kreuzung-buehne.js) zeichnet sie. 67 Namen.
    // prettier-ignore
    const GROESSE = (function () {
function szene(Q) {
'use strict';
const P={pop:Q.get('pop')||'jp', n:+(Q.get('n')||1000), seed:+(Q.get('seed')||7), w:+(Q.get('w')||0), h:+(Q.get('h')||0),
  save:Q.get('save'), frames:+(Q.get('frames')||12), t0:+(Q.get('t')||0), still:Q.has('still'), exp:+(Q.get('exp')||1)};
// Statur je Population: [Mittel cm, SD cm] Maenner / Frauen, junge Erwachsene. Quellen im rezept.md.
const POPS={
  jp:{m:[171.5,5.7],f:[158.3,5.4],g:9.81},   // Japan, MHLW Kokumin Kenko Eiyo Chosa 20-29 J.
  nl:{m:[182.5,7.0],f:[168.7,6.3],g:9.81},   // Niederlande, NCD-RisC 2016 (Jg. 1996)
  us:{m:[175.4,7.4],f:[161.7,6.8],g:9.81},   // USA, CDC NHANES 2015-18
  in:{m:[164.9,6.7],f:[152.6,6.0],g:9.81},   // Indien, NCD-RisC 2016
  pyg:{m:[155.0,5.5],f:[145.0,5.0],g:9.81},  // Baka/Aka (Migliano 2007)
  mars:{m:[171.5,5.7],f:[158.3,5.4],g:3.72}  // gleiche Gene, Mars-Schwere: Wirbelsaeule streckt, Gang wird langsamer
};
const POP=POPS[P.pop]||POPS.jp; const G=+(Q.get('g')||POP.g);

// ---------------------------------------------------------------- rng / math
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const rng=mulberry(P.seed);
function gauss(r){let u=0,v=0;while(u===0)u=r();v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(6.283185*v);}
function pick(r,list){let s=0;for(const e of list)s+=e[1];let x=r()*s;for(const e of list){x-=e[1];if(x<=0)return e[0];}return list[0][0];}
function lin(hex){const v=parseInt(hex.slice(1),16);return [(v>>16)&255,(v>>8)&255,v&255].map(c=>{c/=255;return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4);});}
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sc:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]};
function lookAt(e,c,u){const z=V3.norm(V3.sub(e,c)),x=V3.norm(V3.cross(u,z)),y=V3.cross(z,x);
  return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V3.dot(x,e),-V3.dot(y,e),-V3.dot(z,e),1]);}
function persp(fy,a,n,f){const t=1/Math.tan(fy/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);}
function ortho(l,r,b,t,n,f){return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1]);}
function mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;}
// value noise (JS, fuer Baumkronen-Verformung)
function h3(x,y,z){let h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return h-Math.floor(h);}
function vn3(x,y,z){const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);let fx=x-ix,fy=y-iy,fz=z-iz;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);fz=fz*fz*(3-2*fz);
  const L=(a,b,t)=>a+(b-a)*t;const c=(i,j,k)=>h3(ix+i,iy+j,iz+k);
  return L(L(L(c(0,0,0),c(1,0,0),fx),L(c(0,1,0),c(1,1,0),fx),fy),L(L(c(0,0,1),c(1,0,1),fx),L(c(0,1,1),c(1,1,1),fx),fy),fz);}


// ============================================================ PERSON MESH (one unit body, 17 parts)
// aLocal = (x, y, z, w): x,z in Radius-Einheiten, y in Laengen-Einheiten (0 = proximales Gelenk, -1 = distal), w = Kappe in Radius-Einheiten
function buildPerson(){
  const A=[],I=[];let tris=0;
  const vtx=(x,y,z,w,nx,ny,nz,p)=>{A.push(x,y,z,w,nx,ny,nz,p);return A.length/8-1;};
  function strip(rings,seg){for(let r=0;r<rings.length-1;r++)for(let s=0;s<seg;s++){const a=rings[r]+s,b=rings[r]+(s+1)%seg,c=rings[r+1]+s,d=rings[r+1]+(s+1)%seg;I.push(a,c,b,b,c,d);tris+=2;}}
  function tube(part,seg,ts,prof,capT,capB,sq,ang0,rad){ang0=ang0||0;rad=rad||1;const rings=[];
    const ring=(y,r,w,ny,cs)=>{const st=A.length/8;for(let s=0;s<seg;s++){const a=ang0+s/seg*6.283185;const c=Math.cos(a)*rad,sn=Math.sin(a)*rad;
      vtx(c*r,y,sn*r,w,Math.cos(a)*cs,ny,Math.sin(a)*cs,part);}rings.push(st);};
    for(let k=capT;k>=1;k--){const a=k/capT*Math.PI/2*0.999;ring(0,prof[0]*Math.cos(a),prof[0]*Math.sin(a)*sq,Math.sin(a),Math.cos(a));}
    for(let i=0;i<ts.length;i++)ring(-ts[i],prof[i],0,0,1);
    for(let k=1;k<=capB;k++){const a=k/capB*Math.PI/2*0.999,r=prof[prof.length-1];ring(-1,r*Math.cos(a),-r*Math.sin(a)*sq,-Math.sin(a),Math.cos(a));}
    strip(rings,seg);}
  function ell(part,seg,rn){const rings=[];for(let i=0;i<=rn;i++){const th=(0.001+i/rn*0.998)*Math.PI;const st=A.length/8;
      for(let s=0;s<seg;s++){const a=s/seg*6.283185;const x=Math.sin(th)*Math.cos(a),z=Math.sin(th)*Math.sin(a),y=Math.cos(th);vtx(x,y,z,0,x,y,z,part);}rings.push(st);}strip(rings,seg);}
  ell(0,10,7);                                                                       // 0 Becken
  tube(1,12,[0,.12,.32,.58,.8,1],[1,1,.94,.82,.84,.9],3,0,.35);                       // 1 Rumpf
  tube(2,8,[0,1],[1,1],0,0,1);                                                       // 2 Hals
  ell(3,12,9);                                                                       // 3 Kopf
  ell(4,12,9);                                                                       // 4 Haar
  for(const s of [0,1]){const b=s?8:5;
    tube(b,8,[0,.45,1],[1,.86,.66],2,2,1);                                            // Oberschenkel
    tube(b+1,8,[0,.28,1],[1,.97,.56],2,2,1);                                          // Unterschenkel
    tube(b+2,6,[0,1],[1,.85],2,2,1);}                                                 // Fuss
  for(const s of [0,1]){const b=s?13:11;
    tube(b,7,[0,.4,.43,1],[1,.9,.9,.76],2,2,1);                                       // Oberarm
    tube(b+1,7,[0,.5,.7,.73,1],[1,.86,.7,.8,.62],2,2,1);}                             // Unterarm + Hand
  tube(15,12,[0,1],[1,1.38],0,0,1);                                                  // 15 Rock
  tube(16,4,[0,1],[1,1],1,1,.3,Math.PI/4,1.4142);                                    // 16 Tasche
  return {A:new Float32Array(A),I:new Uint16Array(I),tris};
}

// ============================================================ CROWD (the law of size)
const TOPS=[['#121212',30],['#e9e9e6',22],['#d6cfc0',6],['#6a6a6a',8],['#1d2537',9],['#b49d82',7],['#78704f',3],['#d4a2ab',3],['#9cb3cf',4],['#8e2628',2],['#4a4e35',3],['#5b3f2c',3]];
const BOTS=[['#111111',34],['#2b3950',22],['#38383a',12],['#a69276',10],['#1b2132',10],['#d6d3cc',4],['#4a3525',4],['#5e7292',4]];
const SKIRTS=[['#111111',30],['#b8a184',18],['#2a2a2e',12],['#1d2440',10],['#c9b3b8',10],['#8a8f74',8],['#e1ddd6',8]];
const SKIN=['#e6c3a6','#dcb596','#e9cbb1','#d2a684','#c99b78','#efd2bd'];
function childH(age){return 116.5+(age-6)*5.9;}   // MEXT Gakko Hoken Tokei, Mittel Jungen/Maedchen
function makePerson(r){
  const child=r()<0.035, old=!child&&r()<0.12, fem=r()<0.5;
  let Hcm,age;
  if(child){age=4+r()*8;Hcm=childH(age)+gauss(r)*5.0;}
  else{age=18+r()*45;const p=fem?POP.f:POP.m;Hcm=p[0]+gauss(r)*p[1];if(old){age=68+r()*15;Hcm-=0.12*(age-40)+1.0;}}
  // Schwere-Gesetz: ohne Last entfaltet sich die Bandscheibe — Rumpf ~ +3 % in Schwerelosigkeit (NASA), linear in (1-g/g0)
  Hcm*=1+0.03*0.35*Math.max(0,1-G/9.81)*(child?0:1)*3;
  const H=Hcm/100;
  const nHeads=child?7.6-3.6*Math.exp(-age/5):7.6;       // Kopfhoehen je Statur (Allometrie)
  const hf=1/nHeads;
  const hipF=child?0.53-0.17*Math.exp(-age/3.5):0.53;    // Hueftgelenk-Hoehe / H (Drillis-Contini 0,530)
  const girth=Math.max(.85,Math.min(1.25,1+gauss(r)*0.07+(old?0.04:0)));
  const legL=hipF*H-0.039*H;
  const Fr=Math.max(0.12,0.21+gauss(r)*0.03)*(old?0.75:1);  // Froude-Zahl bevorzugter Gang
  const v=Math.sqrt(Fr*G*legL);
  const stepL=0.415*H*(child?0.95:1)*Math.pow(G/9.81,0.15); // Drillis: Schrittlaenge 0,415 H
  const strideHz=v/(2*stepL);
  // Kleidung (Tokio, Spaetnachmittag, warm)
  const biz=!fem&&!child&&!old&&r()<0.3;
  let top=lin(pick(r,TOPS)),bot=lin(pick(r,BOTS)),sleeve=r()<0.45?1:0,skirt=0;
  if(biz){top=lin(r()<0.85?'#ecedea':'#bfcbe0');bot=lin(r()<0.6?'#141414':'#1d2232');sleeve=r()<0.6?1:0;}
  if(fem&&r()<0.32){skirt=1;bot=lin(pick(r,SKIRTS));}
  const shoe=r()<0.27?0.55+r()*0.2:0.015+r()*0.04;
  const sk=lin(SKIN[Math.floor(r()*SKIN.length)]);const tan=0.9+r()*0.2;
  const bag=biz?(r()<0.8?1:0):(r()<(fem?0.55:0.3)?1:(r()<0.14?2:0));
  const bagShade=r()<0.75?0.012+r()*0.03:0.2+r()*0.25;
  const hairLen=fem?0.45+r()*0.55:r()*0.12, hairBr=(fem?r()<0.35:r()<0.12)?0.4+r()*0.6:0, phone=!child&&r()<0.09?1:0;
  return {H,fem:fem?1:0,hf,girth,v,strideHz,hipF,hairLen,hairBr:old?2:hairBr,stoop:old?0.08+r()*0.08:0,
    top,bot,sleeve,skirt,shoe,skin:sk.map(c=>c*tan),bag,bagShade,phone,child};
}
// Wege ueber die Kreuzung (Scramble): Ecken NW, NE, SW, SE
const ROUTES=[[-15,-18.5,13,-18.5,.13,2.3],[-15,10.5,13,10.5,.13,2.3],[-14.5,-19,-14.5,11,.1,2.3],[12.5,-19,12.5,11,.1,2.3],
  [-13.5,-17.5,11.5,9.5,.27,5.5],[11.5,-17.5,-13.5,9.5,.27,5.5]];
const WAIT=[[-24,-12.6,-30,-16.4],[10.4,24,-30,-16.4],[-26,-12.6,8.4,15],[10.4,22,8.4,14]]; // x0,x1,z0,z1 (Kante zum Rand hin dichter)
const N=P.n, people=[];
for(let i=0;i<N;i++){
  const pp=makePerson(rng); const kind=rng();
  if(kind<0.8){ // geht
    let ri=0,x=rng(),acc=0;for(let k=0;k<ROUTES.length;k++){acc+=ROUTES[k][4];if(x<=acc){ri=k;break;}}
    const R=ROUTES[ri];const rev=rng()<0.5;
    pp.mode=0;pp.ax=rev?R[2]:R[0];pp.az=rev?R[3]:R[1];pp.bx=rev?R[0]:R[2];pp.bz=rev?R[1]:R[3];
    pp.s=rng();pp.lat=(rng()*2-1)*R[5];pp.hw=R[5];pp.wob=gauss(rng)*0.16;pp.curv=gauss(rng)*1.2;
  } else if(kind<0.9){ // wartet an der Ecke
    const w=WAIT[Math.floor(rng()*4)];pp.mode=1;pp.v=0;
    const fx=Math.pow(rng(),1.8),fz=Math.pow(rng(),1.8);
    pp.x=w[0]<0&&w[1]<0||w[1]<=-12?w[1]-(w[1]-w[0])*fx:w[0]+(w[1]-w[0])*fx;
    pp.z=w[2]<0?w[3]-(w[3]-w[2])*fz:w[2]+(w[3]-w[2])*fz;
    pp.yaw=Math.atan2(-1-pp.x,-4-pp.z)+gauss(rng)*0.6;
  } else { // geht auf dem Gehweg entlang
    pp.mode=2;const side=Math.floor(rng()*4);const w=WAIT[side];
    pp.x0=w[0];pp.x1=w[1];pp.z=w[2]+(w[3]-w[2])*rng();pp.x=w[0]+(w[1]-w[0])*rng();pp.dir=rng()<.5?1:-1;
  }
  pp.phase=rng()*6.2832;people.push(pp);
}
// Instanz-Daten (statisch): iBody iGait iEx iTop iBot iSkin ; dynamisch: iPos
const ST=new Float32Array(N*24), DY=new Float32Array(N*4);
people.forEach((p,i)=>{const o=i*24;
  ST.set([p.H,p.fem,p.hf,p.girth, 0,p.skirt,p.sleeve,p.bag, p.hipF,p.hairLen,p.hairBr,p.stoop, p.top[0],p.top[1],p.top[2],p.shoe, p.bot[0],p.bot[1],p.bot[2],p.phone, p.skin[0],p.skin[1],p.skin[2],p.bagShade],o);
  ST[o+4]=p.mode===1?0:Math.min(1.25,Math.max(.55,p.v/1.3));});
const grid=new Map();
function stepCrowd(dt,t){
  for(let i=0;i<N;i++){const p=people[i];
    if(p.mode===0){const dx=p.bx-p.ax,dz=p.bz-p.az,L=Math.hypot(dx,dz);p.s+=p.v*dt/L;if(p.s>1.04){p.s-=1.08;p.lat=(rng()*2-1)*p.hw;}
      const ux=dx/L,uz=dz/L;const bow=p.curv*Math.sin(Math.PI*Math.min(1,Math.max(0,p.s)));const lat=p.lat+bow;
      p.x=p.ax+dx*p.s-uz*lat;p.z=p.az+dz*p.s+ux*lat;p.yaw=Math.atan2(ux,uz)+p.wob*0.5;
      p.phase+=6.2832*p.strideHz*dt;}
    else if(p.mode===2){p.x+=p.dir*p.v*dt;if(p.x>p.x1)p.x=p.x0;if(p.x<p.x0)p.x=p.x1;p.yaw=p.dir>0?1.5708:-1.5708;p.phase+=6.2832*p.strideHz*dt;}
  }
  // Abstand halten (persoenlicher Raum ~0,6 m): Seitversatz weicht aus
  grid.clear();for(let i=0;i<N;i++){const p=people[i];const k=Math.floor(p.x/1.2)+','+Math.floor(p.z/1.2);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(i);}
  for(let i=0;i<N;i++){const p=people[i];const gx=Math.floor(p.x/1.2),gz=Math.floor(p.z/1.2);let fx=0,fz=0;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const c=grid.get((gx+a)+','+(gz+b));if(!c)continue;
      for(const j of c){if(j===i)continue;const q=people[j];const dx=p.x-q.x,dz=p.z-q.z,d2=dx*dx+dz*dz;const md=0.26*(p.H+q.H)*1.25;
        if(d2<md*md&&d2>1e-6){const d=Math.sqrt(d2),f=(md-d)/d;fx+=dx*f;fz+=dz*f;}}}
    if(p.mode===0){const dx=p.bx-p.ax,dz=p.bz-p.az,L=Math.hypot(dx,dz);const nx=-dz/L,nz=dx/L;p.lat+=-(fx*nx+fz*nz)*0.35;p.lat=Math.max(-p.hw*1.2,Math.min(p.hw*1.2,p.lat));p.s+=(fx*dx+fz*dz)/(L*L)*0.15;}
    else {p.x+=fx*0.25;p.z+=fz*0.25;}
  }
  for(let i=0;i<N;i++){const p=people[i];DY[i*4]=p.x;DY[i*4+1]=p.z;DY[i*4+2]=p.yaw;DY[i*4+3]=p.phase;}
}

// ============================================================ STATIC WORLD GEOMETRY
// Gebaeude: pos3 nrm3 uv2 sty2
const BLD=[];
function bBox(x0,x1,z0,z1,y0,y1,st,seed){
  const f=(p,n,uv)=>{for(const k of [0,1,2,0,2,3])BLD.push(...p[k],...n,...uv[k],st,seed);};
  f([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]);
  f([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[0,0,-1],[[-x1,y0],[-x0,y0],[-x0,y1],[-x1,y1]]);
  f([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[1,0,0],[[-z1,y0],[-z0,y0],[-z0,y1],[-z1,y1]]);
  f([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],[[z0,y0],[z1,y0],[z1,y1],[z0,y1]]);
  f([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[0,1,0],[[x0,z1],[x1,z1],[x1,z0],[x0,z0]]);}
// Requisiten: pos3 nrm3 col3 mat ao
const PR=[];
function pTri(a,b,c,na,nb,nc,col,m,aoa,aob,aoc){PR.push(...a,...na,...col,m,aoa,...b,...nb,...col,m,aob,...c,...nc,...col,m,aoc);}
function pBox(cx,cy,cz,sx,sy,sz,col,m,ao){ao=ao||1;const x0=cx-sx/2,x1=cx+sx/2,y0=cy-sy/2,y1=cy+sy/2,z0=cz-sz/2,z1=cz+sz/2;
  const q=(a,b,c,d,n)=>{pTri(a,b,c,n,n,n,col,m,ao,ao,ao);pTri(a,c,d,n,n,n,col,m,ao,ao,ao);};
  q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]);q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1]);
  q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]);q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]);
  q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]);q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0]);}
function pCyl(a,b,r0,r1,col,m,seg){seg=seg||8;const ax=V3.norm(V3.sub(b,a));let t=Math.abs(ax[1])<.9?[0,1,0]:[1,0,0];const u=V3.norm(V3.cross(ax,t)),w=V3.cross(ax,u);
  for(let s=0;s<seg;s++){const a0=s/seg*6.2832,a1=(s+1)/seg*6.2832;const n0=V3.add(V3.sc(u,Math.cos(a0)),V3.sc(w,Math.sin(a0))),n1=V3.add(V3.sc(u,Math.cos(a1)),V3.sc(w,Math.sin(a1)));
    const p0=V3.add(a,V3.sc(n0,r0)),p1=V3.add(a,V3.sc(n1,r0)),q0=V3.add(b,V3.sc(n0,r1)),q1=V3.add(b,V3.sc(n1,r1));
    pTri(p0,p1,q1,n0,n1,n1,col,m,1,1,1);pTri(p0,q1,q0,n0,n1,n0,col,m,1,1,1);}}
let ICO=null;
function icosphere(){if(ICO)return ICO;const t=(1+Math.sqrt(5))/2;let v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(V3.norm);
  let f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  for(let s=0;s<3;s++){const cache={},nf=[];const mid=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(cache[k]!==undefined)return cache[k];v.push(V3.norm(V3.sc(V3.add(v[a],v[b]),.5)));return cache[k]=v.length-1;};
    for(const [a,b,c] of f){const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);nf.push([a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca]);}f=nf;}
  return ICO={v,f};}
function blob(c,R,col,tc,TR,seed){const {v,f}=icosphere();
  const P=v.map(d=>{const n=vn3(d[0]*2.2+seed,d[1]*2.2,d[2]*2.2)*0.55+vn3(d[0]*5+seed,d[1]*5,d[2]*5)*0.25;const rr=R*(0.72+n*0.6);return [c[0]+d[0]*rr,c[1]+d[1]*rr*0.82,c[2]+d[2]*rr];});
  const ao=P.map(p=>{const d=V3.sub(p,tc);const l=Math.hypot(d[0],(d[1])*1.2,d[2])/TR;return Math.max(0.25,Math.min(1,0.25+0.85*l))*(0.75+0.25*Math.min(1,(p[1]-tc[1]+TR)/(2*TR)));});
  for(const [a,b,cc] of f){pTri(P[a],P[b],P[cc],v[a],v[b],v[cc],col,1,ao[a],ao[b],ao[cc]);}}
function tree(x,z,R,th,seed){const r=mulberry(seed);pCyl([x,0,z],[x+0.2,th+R*0.5,z-0.1],R*0.075,R*0.04,lin('#3a3129'),0,9);
  for(let k=0;k<4;k++){const a=r()*6.28;pCyl([x,th*0.8,z],[x+Math.cos(a)*R*.55,th+R*0.55,z+Math.sin(a)*R*.55],R*0.035,R*0.015,lin('#3a3129'),0,6);}
  const tc=[x,th+R*0.9,z];const nb=14+Math.floor(R*2.5);
  for(let k=0;k<nb;k++){let g;do{g=[gauss(r)*.5,gauss(r)*.42,gauss(r)*.5];}while(Math.hypot(...g)>1.05);const c=[tc[0]+g[0]*R,tc[1]+g[1]*R*0.95,tc[2]+g[2]*R];
    const shade=0.75+0.5*r();const col=lin(['#2d3d1a','#34461d','#3b4a22','#2a3818'][k%4]).map(v=>v*shade);blob(c,R*(0.26+0.16*r()),col,tc,R,seed*7+k);}}
function car(x,z,alongX,col,taxi){const L=4.6,W=1.72;
  const B=(u,y,v,su,sy,sv,c,m)=>pBox(x+(alongX?u:v),y,z+(alongX?v:u),alongX?su:sv,sy,alongX?sv:su,c,m);
  B(0,.55,0,L,.42,W,col,4);B(0,.86,0,L-.12,.2,W-.06,col,4);B(-.15,.97,0,L-.5,.05,W-.1,col,4);
  B(-.25,1.22,0,2.3,.46,W-.22,[.02,.022,.026],2);B(-.25,1.47,0,2.0,.05,W-.3,col,4);
  B(L/2-.02,.6,0,.06,.16,W-.1,[.025,.025,.025],0);B(-L/2+.02,.6,0,.06,.16,W-.1,[.025,.025,.025],0);
  B(L/2-.03,.82,W/2-.22,.04,.08,.28,[.9,.9,.85],3);B(L/2-.03,.82,-W/2+.22,.04,.08,.28,[.9,.9,.85],3);
  for(const a of [-1,1])for(const b of [-1,1]){const cx=a*1.38,cv=b*(W/2-.06);const p0=alongX?[x+cx,.32,z+cv-.1]:[x+cv-.1,.32,z+cx],p1=alongX?[x+cx,.32,z+cv+.1]:[x+cv+.1,.32,z+cx];pCyl(p0,p1,.32,.32,[.012,.012,.012],0,12);}
  if(taxi)B(-.25,1.58,0,.25,.16,.42,[.95,.8,.35],3);}
function signal(x,z,ax,az){const gy=[.35,.35,.36];pCyl([x,0,z],[x,5.4,z],.09,.08,gy,5,8);pCyl([x,5.2,z],[x+ax*3.2,5.25,z+az*3.2],.06,.05,gy,5,6);
  pBox(x+ax*3,5.0,z+az*3,az?1.25:.32,.38,ax?1.25:.32,[.04,.04,.045],5);pBox(x+ax*3+(az?0:0),5.0,z+az*3+(ax?0:0),az?.25:.34,.26,ax?.25:.34,[.1,.9,.35],3);
  pBox(x-ax*.25,2.75,z-az*.25,.34,.75,.34,[.035,.035,.04],5);pBox(x-ax*.25,2.95,z-az*.25,.36,.25,.36,[.12,.6,.4],3);}

let NEARB=0;
function buildWorld(){
  // Gebaeude-Kulisse
  bBox(-50,-15,-72,-34,0,27,0,1);bBox(-45,-20,-68,-40,27,33,0,2);           // weisses Raster-Haus (Kaufhaus)
  bBox(13,62,-68,-32,0,30,1,3);bBox(16,40,-60,-40,30,34,2,4);                 // Glas-Bahnhof
  bBox(-84,-52,-62,-28,0,31,2,5);bBox(-80,-58,-27.9,-27.5,14,28,3,6);         // Stein-Haus + Leuchtwand
  bBox(-52,-50.5,-34,-33.6,12,24,3,16);
  bBox(-90,-26,18,70,0,24,2,7);bBox(-60,-30,20,50,24,31,0,8);                 // SW-Block
  bBox(25,80,16,70,0,22,0,9);bBox(66,110,-30,-14,0,36,1,10);                  // SE / O
  NEARB=BLD.length/10;                                                         // nur diese werfen Schatten in die Schattenkarte
  const rb=mulberry(99);
  for(let k=0;k<46;k++){const a=rb()*6.2832,d=95+rb()*160;const x=Math.cos(a)*d,z=Math.sin(a)*d-30;
    if(Math.abs(x+1)<16&&z<-60)continue; if(Math.abs(z+4)<14&&Math.abs(x)>60)continue; if(z>40)continue;
    const w=14+rb()*26,dd=14+rb()*26,h=18+Math.pow(rb(),2)*95;bBox(x-w/2,x+w/2,z-dd/2,z+dd/2,0,h,Math.floor(rb()*3),20+k);}
  bBox(-12,-2,-160,-140,0,70,1,80);bBox(-2,12,-170,-150,0,110,1,81);
  // Baeume, Signale, Laternen, Fahrzeuge, Dachtechnik
  tree(-22,-25,5.6,3.2,11);tree(-31,-21,4.2,2.8,12);tree(-41,-28,5,3,13);tree(21,-24.5,5.8,3.3,14);tree(31,-26,4.4,2.9,15);
  tree(-19,12.5,3.6,2.6,16);tree(19,11.8,3.0,2.4,17);tree(46,-22,5,3,18);
  signal(-12.6,-16.6,0,1);signal(10.6,-16.6,-1,0);signal(-12.6,8.6,1,0);signal(10.6,8.6,0,-1);
  for(const [x,z] of [[14.5,14.5],[-16,-23],[16,-23]]){const c=[.045,.055,.05];pCyl([x,0,z],[x,.5,z],.2,.16,c,5,12);pCyl([x,.5,z],[x,5.9,z],.1,.075,c,5,12);
    pCyl([x,5.75,z],[x,6.05,z],.17,.17,[1.,.92,.78],3,12);pCyl([x,6.05,z],[x,6.55,z],.38,.12,c,5,14);pCyl([x,6.55,z],[x,6.85,z],.12,.02,c,5,8);}
  for(const [x,z] of [[-12.9,-21.5],[10.9,13.6],[-13,12.8]]){pCyl([x,0,z],[x,2.6,z],.04,.04,[.4,.4,.42],5,6);pCyl([x,2.4,z+0.02],[x,2.4,z+0.06],.33,.33,[.1,.25,.6],4,14);}
  car(23,-1.6,true,lin('#e8e8e4'),0);car(29.5,-1.6,true,lin('#101214'),1);car(36,-1.6,true,lin('#9ca0a4'),0);car(24,-7,true,lin('#1c3b2d'),1);
  car(-25,-6.5,true,lin('#d5d8da'),0);car(-31.5,-6.5,true,lin('#111111'),1);car(2,-28,false,lin('#efefea'),0);car(-5,22,false,lin('#2b2d30'),0);
  pBox(3.2,1.9,-44,2.5,3.1,11,lin('#e7e5df'),4);pBox(3.2,2.2,-44,2.56,0.9,10.2,[.02,.02,.025],2);pBox(3.2,2.0,-38.47,2.3,1.6,.1,[.02,.02,.025],2);           // Bus
  pBox(28,4.6,-29,30,0.35,6,lin('#4a4d50'),5);for(let k=0;k<6;k++)pCyl([16+k*5,0,-26.3],[16+k*5,4.5,-26.3],.15,.15,[.3,.3,.32],5,8); // Vordach
  const rr=mulberry(5);for(let k=0;k<14;k++)pBox(-46+rr()*24,27.6+rr()*.6,-66+rr()*22,1.5+rr()*3,1.2+rr()*1.5,1.5+rr()*3,[.34,.34,.33],0);
  for(let k=0;k<10;k++)pBox(18+rr()*38,30.6+rr()*.6,-64+rr()*26,1.5+rr()*3,1.2+rr()*1.5,1.5+rr()*3,[.34,.34,.33],0);
  // Gelaender + Poller am Kreuzungsrand
  for(let x=-24;x<-13;x+=1.6)pCyl([x,0,-16.35],[x,0.8,-16.35],.05,.05,[.5,.5,.52],5,6);
  for(let x=10.8;x<24;x+=1.6)pCyl([x,0,8.35],[x,0.8,8.35],.05,.05,[.5,.5,.52],5,6);
}
buildWorld();

let camYaw=+(Q.get('yaw')||0),camPitch=+(Q.get('pitch')||0),camDist=+(Q.get('zoom')||1);
const CAM0=[9,9.4,26.5],TGT=[-2.5,0.8,-8.5];
const SUN=V3.norm([-0.80,0.52,-0.30]);
const shC=[-1,0,-5];const LV=lookAt(V3.add(shC,V3.sc(SUN,140)),shC,[0,1,0]);const LP=ortho(-50,50,-50,50,20,280);const LVP=mul(LP,LV);
function camPos(){const d=V3.sub(CAM0,TGT);const r=Math.hypot(d[0],d[2]);let a=Math.atan2(d[0],d[2])+camYaw;const el=Math.atan2(d[1],r)+camPitch;const L=Math.hypot(...d)*camDist;
  return [TGT[0]+Math.sin(a)*Math.cos(el)*L,TGT[1]+Math.sin(el)*L,TGT[2]+Math.cos(a)*Math.cos(el)*L];}

function inv4(m){const a=m,o=new Float32Array(16);
  const b00=a[0]*a[5]-a[1]*a[4],b01=a[0]*a[6]-a[2]*a[4],b02=a[0]*a[7]-a[3]*a[4],b03=a[1]*a[6]-a[2]*a[5],b04=a[1]*a[7]-a[3]*a[5],b05=a[2]*a[7]-a[3]*a[6],
  b06=a[8]*a[13]-a[9]*a[12],b07=a[8]*a[14]-a[10]*a[12],b08=a[8]*a[15]-a[11]*a[12],b09=a[9]*a[14]-a[10]*a[13],b10=a[9]*a[15]-a[11]*a[13],b11=a[10]*a[15]-a[11]*a[14];
  const d=1/(b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06);
  o[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*d;o[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*d;o[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*d;o[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*d;
  o[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*d;o[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*d;o[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*d;o[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*d;
  o[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*d;o[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*d;o[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*d;o[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*d;
  o[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*d;o[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*d;o[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*d;o[15]=(a[8]*b03-a[9]*b01+a[10]*b00)*d;return o;}

let inShadow=false,simT=P.t0,last=performance.now(),frame=0,msAvg=0,gpuMs=0,query=null,draws=0,trisFrame=0,saved=false;
stepCrowd(0,simT);for(let k=0;k<20;k++)stepCrowd(0,simT);

return { get P() { return P; }, get POPS() { return POPS; }, get POP() { return POP; }, get G() { return G; }, get mulberry() { return mulberry; }, get rng() { return rng; }, get gauss() { return gauss; }, get pick() { return pick; }, get lin() { return lin; }, get V3() { return V3; }, get lookAt() { return lookAt; }, get persp() { return persp; }, get ortho() { return ortho; }, get mul() { return mul; }, get h3() { return h3; }, get vn3() { return vn3; }, get buildPerson() { return buildPerson; }, get TOPS() { return TOPS; }, get BOTS() { return BOTS; }, get SKIRTS() { return SKIRTS; }, get SKIN() { return SKIN; }, get childH() { return childH; }, get makePerson() { return makePerson; }, get ROUTES() { return ROUTES; }, get WAIT() { return WAIT; }, get N() { return N; }, get people() { return people; }, get ST() { return ST; }, get DY() { return DY; }, get grid() { return grid; }, get stepCrowd() { return stepCrowd; }, get BLD() { return BLD; }, get bBox() { return bBox; }, get PR() { return PR; }, get pTri() { return pTri; }, get pBox() { return pBox; }, get pCyl() { return pCyl; }, get ICO() { return ICO; }, get icosphere() { return icosphere; }, get blob() { return blob; }, get tree() { return tree; }, get car() { return car; }, get signal() { return signal; }, get NEARB() { return NEARB; }, get buildWorld() { return buildWorld; }, get camYaw() { return camYaw; }, get camPitch() { return camPitch; }, get camDist() { return camDist; }, get CAM0() { return CAM0; }, get TGT() { return TGT; }, get SUN() { return SUN; }, get shC() { return shC; }, get LV() { return LV; }, get LP() { return LP; }, get LVP() { return LVP; }, get camPos() { return camPos; }, get inv4() { return inv4; }, get inShadow() { return inShadow; }, get simT() { return simT; }, get last() { return last; }, get frame() { return frame; }, get msAvg() { return msAvg; }, get gpuMs() { return gpuMs; }, get query() { return query; }, get draws() { return draws; }, get trisFrame() { return trisFrame; }, get saved() { return saved; } };
}
return { szene, NAMEN: ["P","POPS","POP","G","mulberry","rng","gauss","pick","lin","V3","lookAt","persp","ortho","mul","h3","vn3","buildPerson","TOPS","BOTS","SKIRTS","SKIN","childH","makePerson","ROUTES","WAIT","N","people","ST","DY","grid","stepCrowd","BLD","bBox","PR","pTri","pBox","pCyl","ICO","icosphere","blob","tree","car","signal","NEARB","buildWorld","camYaw","camPitch","camDist","CAM0","TGT","SUN","shC","LV","LP","LVP","camPos","inv4","inShadow","simT","last","frame","msAvg","gpuMs","query","draws","trisFrame","saved"] };
    })();
    // GROESSE-ENDE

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
        STATUR,
        population,
        trend,
        statur,
        schwund,
        streckung,
        gang,
        raum,
        mensch,
        unterwegs,
        selbsttest,
        GROESSE,
        VERSION,
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
    });
})(typeof self !== "undefined" ? self : globalThis);
