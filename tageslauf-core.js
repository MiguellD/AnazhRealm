// AnazhRealm — tageslauf-core.js: DAS BUCH DES TAGES (koerper-kern-1, Kopf 2, 1.12.2026; Meisterkarte 2 mensch.geist.tag#2–#8,
// mensch.kopplung.sport#1).
//
// Der Tag eines Menschen ist eine FUNKTION von Jahr, Region, Tag-Art (Werktag ↔ Ruhetag) und Rolle — nie eine Tafel, die an
// jedem Ort und in jedem Jahrhundert dieselbe ist. Das Buch nennt je Hauptkategorie der Zeitverwendung (das ATUS-Lexikon:
// 01 Körperpflege und Schlaf · 02 Haushalt · 03 Pflege im Haushalt · 04 Hilfe außer Haus · 05 Arbeit · 06 Bildung · 07 Einkauf ·
// 08 Dienste · 09 Hausdienste · 10 Amt · 11 Essen · 12 Geselligkeit und Muße · 13 Sport · 14 Glaube · 15 Ehrenamt · 16 Post und
// Ruf · 18 der Weg · 50 Sonstiges) wie viele Menschen sie an einem Tag ausüben (`anteil`) und wie lange (`h`, je Ausübendem) —
// und welcher Tag ein Ruhetag ist. Jede Zahl ist ein Band mit Quelle (`QUELLEN`); was keine Quelle trägt, heißt ANGENOMMEN
// beim Namen und steht in `OFFEN`.
//
// Leser im Spiel: der Tag des Menschen (koerper `_tagesFrei` über `orte.tag`, die Tafel seines Jahrs und seiner Region, die der
// Wirt `_bewohnerKette` reicht — stamm/siedlung-bewohner.js). Die Prüfbühne: worlds/tageslauf/ (`node worlds/tageslauf/probe.cjs`).
//
// GESETZ-KERN (studio-vertrag §9): STUDIO_VERTRAG = 1 und FUNKTION = 1 — keine Rezepte, keine Gestalt, kein Welt-Zustand; reine
// Funktionen über eingefrorenen Ankern.
(function (root) {
    "use strict";

    const VERSION = 1;

    // DIE QUELLEN (jede Zahl unten zitiert eine von ihnen beim Schlüssel)
    const QUELLEN = Object.freeze({
        atus2025: "U.S. Bureau of Labor Statistics, American Time Use Survey 2025, Table A-2A und Table 4 (Erwerbstätige an Tagen mit Arbeit) (Menschen ab 15 J, Werktage ↔ Wochenenden und Feiertage: Stunden je Kopf, Anteil der Ausübenden je Tag, Stunden je Ausübendem)", // prettier-ignore
        hm2007: "M. Huberman, C. Minns, The times they are not changin': Days and hours of work in Old and New Worlds, 1870–2000, Explorations in Economic History 44 (2007) 538–567: Table 1 (Wochenstunden), Table 2 (Urlaub und Feiertage), Table 3 (Jahresstunden)", // prettier-ignore
        voth2001: "H.-J. Voth, The Longest Years: New Estimates of Labor Input in England, 1760–1830, Journal of Economic History 61 (2001), Table 5 (Jahresstunden 1760 2 576 · 1800 3 328 · 1830 3 356)", // prettier-ignore
        ilo1919: "ILO Hours of Work (Industry) Convention 1919 (C001): 8 Stunden am Tag, 48 in der Woche — die Woche aus 6 Werktagen", // prettier-ignore
        ilo1935: "ILO Forty-Hour Week Convention 1935 (C047): die Woche von 40 Stunden — die Woche aus 5 Werktagen (Deutschland: die Fünf-Tage-Woche 1956–1967)", // prettier-ignore
        iav1889: "Gesetz betreffend die Invaliditäts- und Altersversicherung vom 22. Juni 1889 (Deutsches Reich): die Altersrente mit dem vollendeten 70. Lebensjahr, gezahlt ab 1891; Gesetz vom 12. Juni 1916: mit dem 65.", // prettier-ignore
        oap1908: "Old-Age Pensions Act 1908 (Vereinigtes Königreich): die Rente ab 70, gezahlt ab 1. Januar 1909; Widows', Orphans' and Old Age Contributory Pensions Act 1925: ab 65, gezahlt ab 1928", // prettier-ignore
        it1919: "Decreto Legislativo Luogotenenziale 21 aprile 1919 n. 603 (Italien): die Pflicht-Altersversicherung, die Rente ab 65; R.D.L. 14 aprile 1939 n. 636: ab 60 (Männer)", // prettier-ignore
        ahv1948: "Bundesgesetz über die Alters- und Hinterlassenenversicherung (AHV), in Kraft 1. Januar 1948 (Schweiz): die Rente ab 65", // prettier-ignore
    });

    // DIE GEGENWART (ATUS 2025, Table A-2A, die Hauptkategorien OHNE ihren Weg; der Weg aller Kategorien ist 18): je Kategorie
    // [Werktag, Ruhetag] der Anteil der Ausübenden und die Stunden je Ausübendem. Wo die Tafel nur Stunden je Kopf und Anteil nennt,
    // ist h = Stunden je Kopf ÷ Anteil (02: 1,84 ÷ 0,812 h; 05: 3,98 ÷ 0,508 h; 06: 0,52 ÷ 0,101 h). 01 und 11 übt jeder aus
    // (99,9 % · 97 %), 12 ist der REST des Tags (`budget`), 18 der Weg zwischen den Orten (der Wirt geht ihn, das Buch nennt das Band).
    const GEGENWART = Object.freeze({
        quelle: "atus2025",
        jahr: 2025,
        kat: Object.freeze({
            "01": Object.freeze({ anteil: [0.999, 1.0], h: [9.53, 10.43] }), // Körperpflege 9,53 · 10,44 je Kopf (Weg 0,01)
            "02": Object.freeze({ anteil: [0.812, 0.802], h: [2.27, 2.74] }), // Haushalt 1,88 · 2,26 je Kopf, Weg 0,04 · 0,06
            "03": Object.freeze({ anteil: [0.23, 0.198], h: [1.91, 1.87] }), // Pflege im Haushalt 0,53 · 0,41, Weg 0,09 · 0,04
            "04": Object.freeze({ anteil: [0.072, 0.087], h: [1.53, 1.38] }), // Hilfe außer Haus 0,15 · 0,16, Weg 0,04 · 0,04
            "05": Object.freeze({ anteil: [0.508, 0.198], h: [7.83, 5.2] }), // Arbeit 4,26 · 1,11, Weg 0,28 · 0,08
            "06": Object.freeze({ anteil: [0.101, 0.048], h: [5.15, 3.75] }), // Bildung 0,55 · 0,18, Weg 0,03 · 0
            "07": Object.freeze({ anteil: [0.331, 0.387], h: [0.77, 1.05] }), // Einkauf (consumer goods purchases)
            "08": Object.freeze({ anteil: [0.1, 0.027], h: [1.32, 1.42] }), // Dienste (professional and personal care services)
            "09": Object.freeze({ anteil: [0.026, 0.011], h: [0.86, 0.96] }), // Hausdienste
            "10": Object.freeze({ anteil: [0.004, 0.001], h: [0.91, 0.91] }), // Amt (government services, je Kopf ≈ 0)
            "11": Object.freeze({ anteil: [0.969, 0.965], h: [1.11, 1.23] }), // Essen (ohne den Weg 0,09 · 0,13)
            "12": Object.freeze({ anteil: [0.929, 0.951], h: [4.4, 6.09] }), // Geselligkeit, Ruhe und Muße (der Rest, `budget`)
            "13": Object.freeze({ anteil: [0.255, 0.206], h: [1.39, 1.99] }), // Sport, Bewegung, Erholung
            "14": Object.freeze({ anteil: [0.071, 0.147], h: [1.06, 1.8] }), // Glaube
            "15": Object.freeze({ anteil: [0.055, 0.049], h: [2.1, 2.38] }), // Ehrenamt
            "16": Object.freeze({ anteil: [0.2, 0.175], h: [1.01, 1.01] }), // Post und Ruf
            "50": Object.freeze({ anteil: [0.211, 0.188], h: [1.27, 1.46] }), // Sonstiges
        }),
        // der Weg (18) je Kopf: Σ der Wege aller Kategorien der Tafel (Werktag 1,01 h, Ruhetag 0,98 h)
        wegH: Object.freeze([1.01, 0.98]),
    });

    // DIE WOCHE DER ARBEIT JE REGION (Huberman–Minns 2007, Table 1 · 2 · 3 — die Vollzeit der Arbeiter der Produktion): je Land die
    // Wochenstunden, die freien Tage (Urlaub + Feiertage) und die Jahresstunden an ihren Jahren. Die Regionen der Welt (fachwerk
    // EPOCHEN): mitteleuropa ← Deutschland, alpin ← Schweiz, mediterran ← Italien. England vor 1870: Voth 2001 (Jahresstunden).
    const H1 = [1870, 1880, 1890, 1900, 1913, 1929, 1938, 1950, 1960, 1970, 1980, 1990, 2000];
    const H2 = [1870, 1900, 1938, 1950, 1980, 1990, 2000];
    const H3 = [1870, 1880, 1890, 1900, 1913, 1929, 1938, 1950, 1960, 1973, 1980, 1990, 2000];
    const LAENDER = Object.freeze({
        deutschland: Object.freeze({
            woche: [67.6, 66.3, 65.1, 64.0, 57.0, 46.0, 48.5, 48.2, 45.6, 43.8, 41.6, 39.0, 40.8],
            frei: [13, 18, 31, 29, 29, 35, 42.5],
            jahr: [3284, 3223, 3108, 3056, 2723, 2128, 2187, 2372, 2144, 1808, 1696, 1541, 1463],
        }),
        schweiz: Object.freeze({
            woche: [65.4, 63.1, 60.9, 59.0, 56.3, 48.5, 46.3, 47.5, 46.1, null, 43.8, 41.6, null],
            frei: [13, 18, 33, 25, 28, 28, 33],
            jahr: [3195, 3083, 2925, 2834, 2704, 2281, 2085, 2092, 1952, 1835, 1721, 1617, 1597],
        }),
        italien: Object.freeze({
            woche: [63.3, 63.4, 63.6, 63.8, 62.4, 48.8, 48.5, 47.8, 42.4, 42.9, 42.5, 39.6, 41.4],
            frei: [23, 24, 37, 24, 35, 40, 41.5],
            jahr: [3000, 3008, 3006, 3014, 2953, 2153, 2162, 1951, 2012, 1825, 1724, 1674, 1612],
        }),
        england: Object.freeze({
            // Voth 2001 Table 5 (1760 · 1800 · 1830) vor der Reihe von Huberman–Minns (U.K. 1870 …)
            jahrVor: Object.freeze({ jahre: [1760, 1800, 1830], h: [2576, 3328, 3356] }),
            woche: [56.9, 56.6, 56.3, 56.0, 56.0, 47.0, 48.6, 45.7, 44.7, 42.0, 40.0, 42.4, 42.0],
            frei: [14, 20, 30, 24, 28, 30, 32.5],
            jahr: [2755, 2740, 2669, 2656, 2656, 2257, 2200, 2112, 2134, 1919, 1758, 1698, 1653],
        }),
    });
    const REGION = Object.freeze({ mitteleuropa: "deutschland", alpin: "schweiz", mediterran: "italien" });

    // DER RUHESTAND JE LAND (die Rente des Staats, QUELLEN iav1889 · oap1908 · it1919 · ahv1948): je Land [ab Jahr, ab Alter] — vor
    // der ersten Rente gibt es keinen Ruhestand (der Alte arbeitet, solange der Leib trägt, OFFEN.alter). Bis Kopf 2 trug der Körper-
    // Kern das Alter des Reichsgesetzes 1889 (70 J) an JEDEM Ort und in JEDEM Jahr: an der Probe des Dorfs ruhte ein Siebzigjähriger
    // des Rathauses jeden Tag und ging 81 m (Soll ≥ 100, diag-kreatur-takt bewohner)
    const RUHESTAND = Object.freeze({
        deutschland: Object.freeze([Object.freeze([1891, 70]), Object.freeze([1916, 65])]),
        england: Object.freeze([Object.freeze([1909, 70]), Object.freeze([1928, 65])]),
        italien: Object.freeze([Object.freeze([1919, 65]), Object.freeze([1939, 60])]),
        schweiz: Object.freeze([Object.freeze([1948, 65])]),
    });
    // das Alter des Ruhestands im Jahr und in der Region — null, wo der Staat keine Rente trägt
    function ruhestandJ(jahr, region) {
        const R = RUHESTAND[land(region)];
        let a = null;
        for (let i = 0; i < R.length; i++) if (Number(jahr) >= R[i][0]) a = R[i][1];
        return a;
    }

    // WAS DAS BUCH NOCH NICHT TRÄGT (beim Namen; die Messnamen der Meisterkarte 2, Zweig `punkte-maschine`)
    const OFFEN = Object.freeze({
        vor1870: "vor 1870 trägt nur England eine Reihe (Voth 1760–1830); Deutschland, Schweiz, Italien halten ihr 1870 — mensch.geist.tag#7", // prettier-ignore
        antikFernost: "antik und fernost tragen keine Reihe: sie lesen die Vorindustrie Englands 1760 (Voth) — ANGENOMMEN, mensch.geist.tag#7", // prettier-ignore
        epochenTafel: "die Anteile und Stunden außer der Arbeit sind die Gegenwart (ATUS 2025) in jedem Jahr — mensch.geist.tag#5",
        tageslaenge: "der Rhythmus über die Länge des Tags fremder Welten — mensch.geist.tag#8",
        erwerb: "der Werktag des Erwerbstätigen (ATUS 2025 Table 4: 80,5 % arbeiten am Werktag, 8,02 h; 30,3 % am Wochenende, 5,41 h): jeder Erwerbstätige der Welt arbeitet jeden Werktag — ein Leser des Anteils bricht die Öffnung des Markts (Linse EINKAUF M2: die Leute des Markts stehen ab der Öffnung, Soll ≥ 95 %, mit dem Leser 86 %); bis die Öffnung den Vertreter kennt, trägt der Ruhetag-Erwerb die Rolle (`regenfest`, `tat`, `durch`) — mensch.geist.tag#2 `05`", // prettier-ignore
        bildung: "die Schule und das Lernen der Erwachsenen (06): kein Akt des Tags trägt sie — mensch.geist.tag#2 `06`",
        alter: "vor der Rente des Staats (Deutschland 1891, England 1909, Italien 1919, Schweiz 1948) arbeitet der Alte jeden Werktag: das Nachlassen seiner Stunden im Alter trägt kein Band — mensch.geist.tag#2 `05`", // prettier-ignore
    });

    // die Lage eines Jahrs zwischen Ankern: der lineare Schnitt, vor dem ersten der erste, nach dem letzten der letzte (`lage.wo`
    // nennt, ob das Jahr in der Reihe liegt); `null` in einer Reihe ist eine Lücke der Quelle und wird übersprungen
    function _lage(jahre, werte, jahr) {
        const J = [],
            W = [];
        for (let i = 0; i < jahre.length; i++)
            if (werte[i] != null) {
                J.push(jahre[i]);
                W.push(werte[i]);
            }
        if (!(jahr > J[0])) return { wert: W[0], wo: jahr < J[0] ? "vor" : "in" };
        if (jahr >= J[J.length - 1]) return { wert: W[W.length - 1], wo: jahr > J[J.length - 1] ? "nach" : "in" };
        let i = 1;
        while (J[i] < jahr) i++;
        const t = (jahr - J[i - 1]) / (J[i] - J[i - 1]);
        return { wert: W[i - 1] + (W[i] - W[i - 1]) * t, wo: "in" };
    }

    // DAS LAND einer Region (antik, fernost und jede Region ohne Reihe: England der Vorindustrie, ANGENOMMEN — `OFFEN.antikFernost`)
    function land(region) {
        return REGION[region] || "england";
    }

    // DIE WERKTAGE DER WOCHE: 6 unter der 48-Stunden-Woche (ILO 1919), 5 unter der 40-Stunden-Woche (ILO 1935); dazwischen gehen
    // die Länder von 1950 bis 1970 über (Deutschland 1956–1967) — die Zahl der Werktage ist ganz: sie springt in der Mitte, 1960
    function werktage(jahr) {
        return Number(jahr) < 1960 ? 6 : 5;
    }

    // DIE ARBEIT EINES VOLLZEIT-ARBEITERS im Jahr `jahr` der Region: Wochenstunden, freie Tage, Jahresstunden und die Stunden eines
    // Werktags (Woche ÷ Werktage). Vor 1870 liest England die Jahresstunden Voths; die Woche dort = Jahr ÷ (52 − Urlaub/Werktage).
    function arbeit(jahr, region) {
        const L = LAENDER[land(region)],
            j = Number(jahr),
            wt = werktage(j);
        const fr = _lage(H2, L.frei, j),
            wo = _lage(H1, L.woche, j);
        let jh = _lage(H3, L.jahr, j);
        if (L.jahrVor && j < H3[0]) {
            const v = _lage(L.jahrVor.jahre.concat([H3[0]]), L.jahrVor.h.concat([L.jahr[0]]), j);
            jh = v;
        }
        // die Woche vor der Reihe aus den Jahresstunden: das Jahr hat 52 Wochen, die freien Tage nehmen frei ÷ Werktage Wochen
        const woche = j < H1[0] && L.jahrVor ? jh.wert / (52 - fr.wert / wt) : wo.wert;
        return {
            land: land(region),
            werktage: wt,
            wocheH: woche,
            freieTage: fr.wert,
            jahrH: jh.wert,
            tagH: woche / wt,
            wo: jh.wo === "in" && wo.wo === "in" ? "in" : jh.wo !== "in" ? jh.wo : wo.wo,
        };
    }

    // DER RUHETAG: der Tag der Welt `tag` (Tag 0 ist ein Werktag; die Woche hat 7 Tage, ihre letzten 7 − Werktage ruhen) — und die
    // freien Tage des Jahrs (Urlaub und Feiertage, Table 2) als Anteil der Werktage: ein Werktag ruht, wenn der Same des Tags unter
    // ihm liegt (der Feiertag gilt dem ganzen Ort: derselbe Tag für jeden). Rückgabe { ruht, art: "woche" | "fest" | null }
    function ruhetag(tag, jahr, region) {
        const d = Math.floor(Number(tag) || 0),
            wt = werktage(jahr),
            w = ((d % 7) + 7) % 7;
        if (w >= wt) return { ruht: true, art: "woche" };
        const A = arbeit(jahr, region),
            fest = A.freieTage / (wt * 52);
        return _zahl(d >>> 0, "fest") < fest ? { ruht: true, art: "fest" } : { ruht: false, art: null };
    }

    // die Mischung eines Samens mit einem Namen → [0, 1): der erste Zug des EINEN Generators (samen-core.js `__samenCore`, Welle
    // SAMEN: `samenHash` über den Namen, `mulberry32` auf Same ⊕ Hash), gelesen je Ruf am globalen Namen — fehlt er, bricht der
    // Ruf beim Namen. Bis hier rechnete der Kern beide byte-gleich selbst nach (gate:statik Ein-Schreiber-Wand, tageslauf-core:199)
    function _zahl(same, name) {
        const S = root.__samenCore;
        if (!S) throw new Error("tageslauf-core: der Samen-Kern fehlt (samen-core.js lädt vor jedem Kern)");
        return S.mulberry32((same ^ S.samenHash(name)) >>> 0)();
    }

    // DIE TAFEL DES TAGS (der Leser: koerper `_tagesFrei` über `orte.tag`): je Kategorie [Werktag, Ruhetag] Anteil und Stunden je
    // Ausübendem — die Gegenwart, die Arbeit ihres Jahrs: der Arbeiter arbeitet am Werktag die Stunden seiner Woche (`arbeit.tagH`),
    // der Anteil der Arbeitenden je Tag-Art bleibt der Gegenwart (OFFEN.epochenTafel). Eingefroren und je (Jahr, Region) EINMAL.
    const _tafeln = new Map();
    function tafel(jahr, region) {
        const j = Math.round(Number(jahr)),
            schl = j + ":" + region;
        if (!Number.isFinite(j)) throw new Error("tageslauf: tafel ohne Jahr (" + jahr + ")");
        let T = _tafeln.get(schl);
        if (T) return T;
        const A = arbeit(j, region),
            G = GEGENWART.kat,
            kat = {};
        for (const k in G) {
            const a = G[k].anteil,
                h = G[k].h;
            kat[k] = Object.freeze({
                anteil: Object.freeze(a.slice()),
                h: Object.freeze(k === "05" ? [A.tagH, h[1] * (A.tagH / G["05"].h[0])] : h.slice()),
            });
        }
        T = Object.freeze({ jahr: j, region: region, arbeit: Object.freeze(A), kat: Object.freeze(kat), ruhestandJ: ruhestandJ(j, region) });
        _tafeln.set(schl, T);
        return T;
    }

    // DAS BUDGET je Kopf (Stunden je Tag) einer Tag-Art (0 Werktag, 1 Ruhetag) aus der Tafel: Anteil × Stunden je Kategorie, der Weg
    // nach dem Band der Gegenwart, und 12 als der REST des Tags (24 h − alles andere) — die Muße nimmt, was die Pflicht lässt.
    function budget(jahr, region, art) {
        const T = tafel(jahr, region),
            k = art ? 1 : 0,
            B = {};
        let summe = 0;
        for (const c in T.kat) {
            if (c === "12") continue;
            B[c] = T.kat[c].anteil[k] * T.kat[c].h[k];
            summe += B[c];
        }
        B["18"] = GEGENWART.wegH[k];
        summe += B["18"];
        B["12"] = Math.max(0, 24 - summe);
        return B;
    }

    // DAS BUDGET ÜBER DIE WOCHE (die Erhebung über alle Tage): die Ruhetage des Jahrs (die Woche und die freien Tage) gewichten
    function budgetWoche(jahr, region) {
        const wt = werktage(jahr),
            A = arbeit(jahr, region),
            werk = (wt * 52 - A.freieTage) / 365,
            W = budget(jahr, region, 0),
            R = budget(jahr, region, 1),
            B = {};
        for (const c in W) B[c] = werk * W[c] + (1 - werk) * R[c];
        return { werkAnteil: werk, budget: B };
    }

    root.__tageslaufCore = Object.freeze({
        VERSION: VERSION,
        QUELLEN: QUELLEN,
        GEGENWART: GEGENWART,
        LAENDER: LAENDER,
        REGION: REGION,
        OFFEN: OFFEN,
        land: land,
        werktage: werktage,
        arbeit: arbeit,
        ruhetag: ruhetag,
        RUHESTAND: RUHESTAND,
        ruhestandJ: ruhestandJ,
        tafel: tafel,
        budget: budget,
        budgetWoche: budgetWoche,
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
    });
})(globalThis);
