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
        VERSION,
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
    });
})(typeof self !== "undefined" ? self : globalThis);
