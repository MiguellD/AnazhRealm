// AnazhRealm — markt-core.js: DAS BUCH DES MARKTS (Meisterkarte 2 mensch.wirtschaft.markt#2 · stoffstrom#2, 1.12.2026).
//
// Die Ware als Gesetz: dreizehn Waren einer vorindustriellen Siedlung, je Ware ihre Herkunft (der Beruf, der sie herstellt, oder ihr
// Rezept aus anderen Waren), ihr Tagesbedarf je Kopf, ihr Bestand am Markt und ihr PREIS als Funktion der Knappheit. Das Buch ist
// reine Funktion, ohne Welt-Zugriff: `marktOrt` legt den Markt einer Siedlung aus dem an, was sie trägt (die Köpfe je Beruf, die
// Esser, die Stände), `marktFassen` führt ihn auf dem Raster eines Tags bis zur Stunde der Welt (der Markt
// ist eine FUNKTION der Zeit, gelesen beim Zugriff — kein Takt über die Welt, Gebot 7), `marktPreis` nennt den Preis jeder Ware zur
// Stunde, `marktErnte` legt die Missernte als EINGANG an (Ertrag × Faktor über n Tage — kein Sonderfall), `marktNimm` · `marktGib`
// sind der Tausch an einem Stand. Die Mengen erhalten sich: je Rezept hinein (Zutaten + Beigabe der Welt) = hinaus (Ware + benannter
// Schwund), je Tag Bestand neu = Bestand alt + Herstellung + Einfuhr − Verbrauch − Zutat; die Bücher `buch` tragen jeden Fluss.
//
// DREI WAREN SIND KÖRPER DER WELT (physisch): Kraut, Eisen und Fleisch gehen als Kisten vom Werk über den Wagen an den Stand (koerper
// `bestandHalter` · `bestandAnkunft`, Meisterkarte 2 markt#1 · handel#1). Ihr Gesetz der Herstellung steht HIER (`HERSTELLUNG`, bis
// markt-buch-1 koerper `BESTAND_GESETZ.herstellung`), ihre Menge trägt der Halter des Stands — das Buch liest sie (`marktPhysisch`) und
// gibt ihr denselben Preis wie jeder anderen Ware. Die übrigen zehn trägt das Buch selbst, verteilt auf die Stände (`staende`).
//
// DIE BÄNDER (LEHREN, Quelle je Zahl):
//  · PREIS AUS KNAPPHEIT: die Tafel von King/Davenant (Davenant 1699, „An Essay upon the Probable Methods of Making a People Gainers
//    in the Balance of Trade“, nach Gregory King): fehlt 1/10 der Ernte, steigt der Preis um 3/10; 2/10 → 8/10; 3/10 → 1,6; 4/10 →
//    2,8; 5/10 → 4,5. Jevons 1871 (Theory of Political Economy, Kap. IV) fittete sie als p = 0,824 / (x − 0,12)² — das Buch liest die
//    Tafel selbst (stückweise linear zwischen ihren Punkten), darunter und darüber die Form von Jevons, normiert auf die Tafel.
//  · KOSTEN TRAGEN DEN PREIS DES REZEPTS: die Assize of Bread (England, 1266 bis ins 19. Jh.): das Brot folgt dem Preis des Weizens
//    (der Laib zum festen Preis wog umso weniger, je teurer das Korn) — hier der Preis je kg Brot = Zutaten zum Preis des Tags + Lohn.
//  · KORN → MEHL: Ausbeute 0,80 (Rom: 80 % die häufigste Siebung; vorindustriell 78–87 % je Scheffel) — die Kleie 0,20 ist der Schwund.
//    Der Mahllohn 1/16 (die Multur der englischen Mühlen 1/16–1/24 des Korns); der Mahlgang 0,5 kg Mehl je Kopf und Tag (Hand- und
//    Wassermühle des Orts, ein Viertel über dem Bedarf des Brots).
//  · MEHL → BROT: 1 kg Mehl + 0,6 kg Wasser + 0,02 kg Salz = 1,62 kg Teig → 1,35 kg Brot; Backverlust 16,7 % des Teigs (Band 10–25 %,
//    Bäcker-Rechnung: kleine Bäckereien 15–20 %).
//  · HOLZ → KOHLE: Ausbeute 0,20 je kg lufttrockenes Holz (FAO 1983, Simple Technologies for Charcoal Making: Erdmeiler 15 %,
//    Ziegelofen 20 %; FAO Unasylva: gute Praxis 1 kg Kohle aus 4–5 kg Holz) — der Rauch 0,80 ist der Schwund.
//  · KORN JE KOPF: 0,4 kg Mehl am Tag (~150 kg Getreide je Kopf und Jahr, koerper MEHL_GESETZ) — als Brot 0,54 kg; ein Bauer nährt
//    vier Köpfe (Bairoch: rund 80 % der Menschen auf dem Feld, koerper BESTAND_GESETZ.mahl).
//  · FLEISCH: 72 lb ≈ 33 kg je Kopf und Jahr (Gregory King 1696, England) = 0,09 kg am Tag.
//  · SALZ: ≈ 20 g je Kopf und Tag im Mittelalter (Kurlansky 2002 nennt 40–70 g samt Pökeln: Band 0,02–0,07 kg).
//  · GERSTE → BIER (die Assize of Bread AND Ale, 1266: das Bier folgt dem Preis der Gerste wie das Brot dem des Weizens): der Haushalt
//    von Clare 1333/34 braute je Quarter Gerste (8 Bushel ≈ 175 kg) rund 60 Gallonen Ale (≈ 270 l) — 1,56 l je kg; Slavin rechnet
//    35 Gallonen starkes + 60 schwaches Ale = 95 Gallonen (2,5 l je kg): Band 1,5–2,6. Der Trunk je Kopf: Bennett (Ale, Beer and
//    Brewsters, 1996) nennt für die besseren Bauernhaushalte des 14. Jh. kaum 0,5 l am Tag, das späte 14. Jh. rund drei Pints
//    (1,7 l): Band 0,5–1,7, das Buch 1 l (≈ 1 kg).
//  · DER MARKT GEHT JEDEN TAG: der Viktualienmarkt (München) hält 140 Stände, täglich seit 1807 (Referenz stoffwechsel-stadt-2 vom
//    1.12.) — das Raster des Buchs ist der Tag: Herstellung, Verbrauch und Bestand je Stand rechnen in ganzen Tagen (`marktFassen`).
// ANGENOMMEN (ohne äußere Zahl, benannt): der Horizont der Erwartung 14 Tage, die Reichweite des Markts 3 Tage, die Grundpreise
// relativ zum Korn (Gerste 0,7 des Weizens), Brennholz 3 kg je Kopf und Tag (≈ 1,1 t im Jahr), Tuch 2 kg je Kopf und Jahr, Wolle →
// Tuch 0,8, der nasse Treber 0,4 kg je kg Bier (das Wasser der Würze ist der Rest der Erhaltung), der Lohn des Brauens 0,1.
//
// GESETZ-KERN (studio-vertrag §9): STUDIO_VERTRAG = 1 und FUNKTION = 1 — keine Rezepte der Gestalt, keine Gestalt, kein Welt-Zustand.
(function (root) {
    "use strict";

    const VERSION = 1;

    // DIE TAFEL VON KING/DAVENANT: [Anteil der Ernte, Preis relativ zur vollen Ernte]
    const KING = Object.freeze([
        Object.freeze([1, 1]),
        Object.freeze([0.9, 1.3]),
        Object.freeze([0.8, 1.8]),
        Object.freeze([0.7, 2.6]),
        Object.freeze([0.6, 3.8]),
        Object.freeze([0.5, 5.5]),
    ]);

    // DAS GESETZ DES PREISES: b die Asymptote von Jevons (x − b)², horizontTage die Tage, über die der Markt die Zufuhr erwartet,
    // reichweiteTage der Bestand, den er hält (seine Soll-Reichweite), lagerTage so viele Tage Bedarf fasst er (darüber ruht die
    // Herstellung), min/max der Rahmen des Faktors
    const PREIS = Object.freeze({ b: 0.12, horizontTage: 14, reichweiteTage: 3, lagerTage: 4, min: 0.4, max: 8, fernUeber: 1.1 });

    // DIE WAREN (kg). Je Ware: bedarf = kg je Kopf und Tag (der Verzehr der Esser; 0 = nur als Zutat gebraucht), basis = Grundpreis
    // relativ zum kg Korn (Rohwaren; ein Rezept trägt seine Kosten, `lohn`), herkunft = { Beruf: kg je Kopf des Berufs und Tag } oder
    // rezept = { Zutat: kg je kg Ware }, beigabe = Zutaten der Welt (Wasser), schwund = der benannte Verlust je kg Ware, feld = der
    // Ertrag folgt der Ernte (die Missernte trifft sie), physisch = der Körper der Welt (koerper Halter), fern = der Fernhandel führt
    // sie ein (der Händler), stand = sie liegt am Stand.
    const WAREN = Object.freeze({
        korn: Object.freeze({ bedarf: 0, basis: 1, feld: true, herkunft: Object.freeze({ kopf: 0.55 }) }),
        mehl: Object.freeze({ bedarf: 0, lohn: 1.25 / 16, rezept: Object.freeze({ korn: 1.25 }), schwund: Object.freeze({ kleie: 0.25 }), herkunft: Object.freeze({ kopf: 0.5 }) }), // prettier-ignore
        brot: Object.freeze({
            bedarf: 0.54,
            lohn: 0.3,
            rezept: Object.freeze({ mehl: 1 / 1.35, salz: 0.02 / 1.35 }),
            beigabe: Object.freeze({ wasser: 0.6 / 1.35 }),
            schwund: Object.freeze({ backverlust: 0.27 / 1.35 }),
            herkunft: Object.freeze({ kopf: 0.6 }),
        }),
        gerste: Object.freeze({ bedarf: 0, basis: 0.7, feld: true, herkunft: Object.freeze({ kopf: 0.7 }) }),
        bier: Object.freeze({ bedarf: 1, lohn: 0.1, rezept: Object.freeze({ gerste: 0.64 }), beigabe: Object.freeze({ wasser: 0.76 }), schwund: Object.freeze({ treber: 0.4 }), herkunft: Object.freeze({ kopf: 1.25 }) }), // prettier-ignore
        kraut: Object.freeze({ bedarf: 0, basis: 0.6, feld: true, physisch: true }),
        fleisch: Object.freeze({ bedarf: 0.09, basis: 4, physisch: true }),
        eisen: Object.freeze({ bedarf: 0, basis: 12, physisch: true }),
        salz: Object.freeze({ bedarf: 0.005, basis: 3, fern: true }),
        holz: Object.freeze({ bedarf: 3, basis: 0.15, herkunft: Object.freeze({ kopf: 3.6 }) }),
        kohle: Object.freeze({ bedarf: 0.05, lohn: 0.3, rezept: Object.freeze({ holz: 5 }), schwund: Object.freeze({ rauch: 4 }), herkunft: Object.freeze({ kopf: 0.055 }) }), // prettier-ignore
        wolle: Object.freeze({ bedarf: 0, basis: 2.5, herkunft: Object.freeze({ kopf: 0.0075 }) }),
        tuch: Object.freeze({ bedarf: 0.0055, lohn: 6, rezept: Object.freeze({ wolle: 1.25 }), schwund: Object.freeze({ abfall: 0.25 }), herkunft: Object.freeze({ kopf: 0.006 }) }), // prettier-ignore
    });
    const NAMEN = Object.freeze(Object.keys(WAREN));

    // DIE HERSTELLUNG DER WERKE (die physischen Waren; bis markt-buch-1 koerper BESTAND_GESETZ.herstellung): je Beruf seine Ware und
    // die Einheiten je Stunde der Arbeit, mit `aus` der Stoff, aus dem er sie macht (der Ofen der Schmiede nimmt das Erz der Halde,
    // koerper `stoffstromHalter`: jeStunde 0, nichts entsteht aus dem Nichts); der Jäger stellt nichts her (seine Beute legt der Wirt
    // in seinen Halter, koerper `tagesBeute`)
    const HERSTELLUNG = Object.freeze({
        feld: Object.freeze({ ware: "kraut", jeStunde: 2 }),
        schmiede: Object.freeze({ ware: "eisen", jeStunde: 0, aus: "erz" }),
        jaeger: Object.freeze({ ware: "fleisch", jeStunde: 0 }),
    });

    // DIE FOLGE DER HERSTELLUNG: jede Zutat vor der Ware, die sie braucht (Rohwaren zuerst)
    const FOLGE = (function () {
        const aus = [];
        const besuche = (w, pfad) => {
            if (aus.indexOf(w) >= 0) return;
            if (pfad.indexOf(w) >= 0) throw new Error("MARKT: das Rezept von " + w + " läuft im Kreis (" + pfad.join(" → ") + ")");
            const R = WAREN[w].rezept || {};
            for (const z of Object.keys(R)) besuche(z, pfad.concat([w]));
            aus.push(w);
        };
        NAMEN.forEach((w) => besuche(w, []));
        return Object.freeze(aus);
    })();

    // DIE BÄNDER: je Lehre die äußere Zahl, ihr Band und die Quelle — der Selbsttest prüft das Buch an ihnen
    const LEHREN = Object.freeze([
        Object.freeze({ lehre: "king", was: "Preis bei 1/10 Ernte-Defekt (relativ)", min: 1.25, max: 1.35, quelle: "King/Davenant 1699: +3/10" }), // prettier-ignore
        Object.freeze({ lehre: "king2", was: "Preis bei 2/10 Ernte-Defekt (relativ)", min: 1.7, max: 1.9, quelle: "King/Davenant 1699: +8/10" }), // prettier-ignore
        Object.freeze({ lehre: "mehl", was: "Ausbeute Korn → Mehl", min: 0.78, max: 0.87, quelle: "vorindustriell 78–87 % je Scheffel; Rom ≈ 80 %" }), // prettier-ignore
        Object.freeze({ lehre: "brot", was: "Brot je kg Mehl (kg)", min: 1.3, max: 1.4, quelle: "60 % Wasser, Backverlust 15–20 % des Teigs" }), // prettier-ignore
        Object.freeze({ lehre: "backverlust", was: "Backverlust je Teig", min: 0.1, max: 0.25, quelle: "Bäcker-Rechnung 10–25 %" }),
        Object.freeze({ lehre: "kohle", was: "Ausbeute Holz → Kohle", min: 0.12, max: 0.25, quelle: "FAO 1983: Erdmeiler 15 %, Ziegelofen 20 %; Unasylva 1:4–1:8" }), // prettier-ignore
        Object.freeze({ lehre: "fleisch", was: "Fleisch je Kopf und Jahr (kg)", min: 25, max: 40, quelle: "Gregory King 1696: 72 lb" }), // prettier-ignore
        Object.freeze({ lehre: "salz", was: "Salz je Kopf und Tag (kg)", min: 0.004, max: 0.07, quelle: "Mittelalter ≈ 20 g, Kurlansky 2002 bis 70 g mit Pökeln; Brot trägt 1,5 %" }), // prettier-ignore
        Object.freeze({ lehre: "ale", was: "Bier je kg Gerste (l)", min: 1.5, max: 2.6, quelle: "Clare 1333/34: 60 gal je Quarter ≈ 1,56 l/kg; Slavin 95 gal ≈ 2,5 l/kg" }), // prettier-ignore
        Object.freeze({ lehre: "bier", was: "Bier je Kopf und Tag (l)", min: 0.5, max: 1.7, quelle: "Bennett 1996: Bauernhaushalte 14. Jh. ≈ 0,5 l; spätes 14. Jh. ≈ 3 Pints" }), // prettier-ignore
        Object.freeze({ lehre: "korn", was: "Korn je Kopf und Jahr als Brot (kg)", min: 130, max: 200, quelle: "≈ 150 kg Getreide je Kopf und Jahr (koerper MEHL_GESETZ)" }), // prettier-ignore
    ]);

    // ── DAS GESETZ DES PREISES ──────────────────────────────────────────────────────────────────────────────────────────
    // DER FAKTOR DER KNAPPHEIT bei der Versorgung v (1 = die volle Ernte, das Soll des Markts): zwischen 0,5 und 1 die Tafel von
    // King/Davenant (stückweise linear), darunter und darüber die Form von Jevons ((1 − b)/(v − b))², an den Rändern der Tafel auf
    // sie normiert; im Rahmen [min, max]
    function knappheit(v, P = PREIS, T = KING) {
        if (!(v >= 0)) throw new Error("MARKT: die Versorgung " + v + " ist keine Zahl ≥ 0");
        const jev = (x) => ((1 - P.b) / Math.max(1e-6, x - P.b)) ** 2;
        let f;
        if (v >= T[0][0]) f = (jev(v) / jev(T[0][0])) * T[0][1];
        else if (v <= T[T.length - 1][0]) f = (jev(v) / jev(T[T.length - 1][0])) * T[T.length - 1][1];
        else
            for (let i = 1; i < T.length; i++)
                if (v >= T[i][0]) {
                    const u = (v - T[i][0]) / (T[i - 1][0] - T[i][0]);
                    f = T[i][1] + u * (T[i - 1][1] - T[i][1]);
                    break;
                }
        return Math.min(P.max, Math.max(P.min, f));
    }

    // die Kosten je kg einer Ware zu den Preisen `preis` der Zutaten: Rohware ihr Grundpreis, Rezept Zutaten + Lohn (Assize of Bread)
    function kosten(w, preis) {
        const W = WAREN[w];
        if (!W.rezept) return W.basis;
        let k = W.lohn || 0;
        for (const z of Object.keys(W.rezept)) k += W.rezept[z] * preis[z];
        return k;
    }

    // ── DER MARKT EINER SIEDLUNG ────────────────────────────────────────────────────────────────────────────────────────
    // DER TAGESBEDARF des Markts je Ware (kg/Tag): der Verzehr der Esser und, rückwärts durch die Rezepte, die Zutaten, die er braucht
    function tagesBedarf(esser) {
        const b = {};
        NAMEN.forEach((w) => (b[w] = WAREN[w].bedarf * esser));
        for (let i = FOLGE.length - 1; i >= 0; i--) {
            const w = FOLGE[i];
            const R = WAREN[w].rezept;
            if (R) for (const z of Object.keys(R)) b[z] += b[w] * R[z];
        }
        return b;
    }

    // DIE KAPAZITÄT je Ware (kg/Tag) aus dem, was die Siedlung trägt: je Beruf seine Köpfe × kg je Kopf (`herkunft`; `kopf` = jeder
    // Esser — Hof, Garten, Handmühle und Wald liegen beim Haus); die Ware der Ferne kommt in JEDEN Ort, so viel er braucht: in die Stadt
    // mit dem Händler, ins Dorf mit dem Säumer (die Salzstraßen trugen das Salz in jedes Tal — ANGENOMMEN: ohne Engpass, `fernUeber`)
    function kapazitaet(spec, bedarf) {
        const k = {};
        const B = spec.berufe || {};
        NAMEN.forEach((w) => {
            const W = WAREN[w];
            let x = 0;
            if (W.herkunft)
                for (const beruf of Object.keys(W.herkunft)) x += (beruf === "kopf" ? spec.esser : B[beruf] || 0) * W.herkunft[beruf];
            if (W.fern) x += PREIS.fernUeber * bedarf[w];
            k[w] = x;
        });
        return k;
    }

    // DER MARKT EINER SIEDLUNG zur Stunde h: spec = { esser, berufe: { Beruf: Köpfe }, staende (Zahl der Stände, 0 = das Dorf ohne
    // Stand: sein Buch geht wie jedes — es backt, braut und brennt —, nur verkauft niemand an einer Tafel) }.
    // Der Bestand beginnt auf der Soll-Reichweite (`reichweiteTage` × Tagesbedarf) — der Markt steht im Gleichgewicht, bis ein
    // Eingang (Missernte, Tausch, fehlender Beruf) ihn verschiebt. Die Waren der Stände: Stand i trägt die Waren des Buchs der Reihe
    // nach (`i`, `i + n`, … in der Folge der Namen), dazu die physische seines Halters
    function marktOrt(spec, h) {
        if (!(spec && spec.esser > 0)) throw new Error("MARKT: ein Markt ohne Esser (" + (spec && spec.esser) + ")");
        if (!(spec.staende >= 0)) throw new Error("MARKT: die Zahl der Stände " + spec.staende + " ist keine Zahl ≥ 0");
        const bedarf = tagesBedarf(spec.esser);
        const kap = kapazitaet(spec, bedarf);
        const buchWaren = NAMEN.filter((w) => !WAREN[w].physisch);
        const M = {
            art: "markt",
            esser: spec.esser,
            tag: Math.floor(h / 24),
            bedarf,
            kap,
            bestand: {},
            ernte: [],
            staende: [],
            buch: { her: {}, ein: {}, zutat: {}, ver: {}, fehl: {}, beigabe: {}, schwund: {}, tausch: {} },
            physisch: {},
            tage: [],
        };
        NAMEN.forEach((w) => {
            M.bestand[w] = WAREN[w].physisch ? 0 : PREIS.reichweiteTage * bedarf[w];
            for (const k of Object.keys(M.buch)) M.buch[k][w] = 0;
        });
        // (mehr Waren als Stände: Stand i trägt i, i + n, …; mehr Stände als Waren: die Waren gehen reihum)
        for (let i = 0; i < spec.staende; i++) M.staende.push({ waren: standSortiment(i, spec.staende) });
        M.tage.push({ tag: M.tag, bestand: Object.assign({}, M.bestand) });
        return M;
    }

    // DIE MISSERNTE (oder die gute Ernte) als EINGANG: ab Tag `abTag` (Tag der Welt) über `tage` Tage trägt jedes Feld `faktor` seines
    // Ertrags. Sie ist bekannt, sobald sie gelegt ist — der Markt erwartet sie über seinen Horizont (der Preis steigt, bevor das Korn fehlt)
    function marktErnte(M, faktor, abTag, tage) {
        if (!(faktor >= 0) || !(tage > 0)) throw new Error("MARKT: die Ernte braucht einen Faktor ≥ 0 und Tage > 0");
        M.ernte.push({ faktor, abTag: Math.floor(abTag), tage: Math.floor(tage) });
        return M;
    }
    // der Faktor des Felds am Tag d (das Produkt der Eingänge, die ihn treffen)
    function ernteFaktor(M, d) {
        let f = 1;
        for (const E of M.ernte) if (d >= E.abTag && d < E.abTag + E.tage) f *= E.faktor;
        return f;
    }

    // EIN TAG des Markts (Tag d): die Herstellung in der Folge der Rezepte (Rohware, dann jede Ware aus ihren Zutaten, nur, was die
    // Zutaten tragen, nur, was das Lager fasst), die Einfuhr der Ferne, dann der Verzehr der Esser (nur, was da ist — der Rest fehlt)
    function _tag(M, d) {
        const B = M.bestand;
        const buch = M.buch;
        for (const w of FOLGE) {
            const W = WAREN[w];
            if (W.physisch) continue;
            const platz = Math.max(0, PREIS.lagerTage * M.bedarf[w] - B[w]);
            if (W.fern) {
                const e = Math.min(M.kap[w], platz);
                B[w] += e;
                buch.ein[w] += e;
                continue;
            }
            let x = Math.min(M.kap[w] * (W.feld ? ernteFaktor(M, d) : 1), platz);
            const R = W.rezept;
            if (R) for (const z of Object.keys(R)) x = Math.min(x, B[z] / R[z]);
            if (!(x > 0)) continue;
            if (R)
                for (const z of Object.keys(R)) {
                    B[z] = Math.max(0, B[z] - x * R[z]);
                    buch.zutat[z] += x * R[z];
                }
            for (const z of Object.keys(W.beigabe || {})) buch.beigabe[w] += x * W.beigabe[z];
            for (const z of Object.keys(W.schwund || {})) buch.schwund[w] += x * W.schwund[z];
            B[w] += x;
            buch.her[w] += x;
        }
        for (const w of NAMEN) {
            if (WAREN[w].physisch) continue;
            const soll = WAREN[w].bedarf * M.esser;
            const v = Math.min(B[w], soll);
            B[w] -= v;
            buch.ver[w] += v;
            buch.fehl[w] += soll - v;
        }
    }

    // DER MARKT BIS ZUR STUNDE h: jeder volle Tag seit seiner Uhr (der Tag der Welt, an dem er steht, ist sein letzter), gleich in wie
    // vielen Rufen. Liefert die Zahl der gegangenen Tage
    function marktFassen(M, h) {
        const bis = Math.floor(h / 24);
        let n = 0;
        while (M.tag < bis) {
            _tag(M, M.tag);
            M.tag++;
            M.tage.push({ tag: M.tag, bestand: Object.assign({}, M.bestand) });
            if (M.tage.length > 64) M.tage.shift();
            n++;
        }
        return n;
    }

    // DIE PHYSISCHEN WAREN zur Stunde: der Wirt nennt je Ware ihren Bestand an den Ständen und ihren Tagesbedarf (koerper: ein voller
    // Stand ist nach einem offenen Tag leer — sein Lager ist ein Tag Bedarf) — das Buch rechnet ihren Preis wie jeden
    function marktPhysisch(M, w, bestand, tagesBedarf) {
        if (!WAREN[w] || !WAREN[w].physisch) throw new Error("MARKT: " + w + " ist keine physische Ware des Buchs");
        M.physisch[w] = { bestand: Math.max(0, bestand), bedarf: Math.max(0, tagesBedarf) };
        return M;
    }

    // DIE VERSORGUNG v je Ware zur Stunde (1 = Soll): (Bestand + erwartete Zufuhr über den Horizont) ÷ ((Reichweite + Horizont) ×
    // Bedarf). Die erwartete Zufuhr: Rohware ihre Kapazität × Faktor der bekannten Ernte je Tag des Horizonts (nie mehr, als der Markt
    // braucht), Rezept seine Kapazität, die physische Ware ihr Bedarf × Faktor der Ernte (der Wagen liefert, was das Werk trägt)
    function versorgung(M, w) {
        const W = WAREN[w];
        const H = PREIS.horizontTage;
        const phys = W.physisch ? M.physisch[w] : null;
        if (W.physisch && !phys) throw new Error("MARKT: der Wirt nannte den Bestand der physischen Ware " + w + " nicht (marktPhysisch)");
        const bedarf = phys ? phys.bedarf : M.bedarf[w];
        const bestand = phys ? phys.bestand : M.bestand[w];
        if (!(bedarf > 0)) return 1;
        let zu = 0;
        for (let k = 0; k < H; k++) {
            const f = W.feld ? ernteFaktor(M, M.tag + k) : 1;
            zu += phys ? bedarf * f : Math.min(bedarf, M.kap[w] * f);
        }
        const R = phys ? 1 : PREIS.reichweiteTage;
        return (bestand + zu) / ((R + H) * bedarf);
    }

    // DER PREIS JEDER WARE zur Stunde h (nach `marktFassen`): Kosten (Rohware Grundpreis, Rezept Zutaten zum Preis des Tags + Lohn) ×
    // Faktor der Knappheit ihrer Versorgung. Liefert { Ware: { preis, v, kosten } }
    function marktPreis(M, h) {
        if (h != null) marktFassen(M, h);
        const aus = {};
        const preis = {};
        for (const w of FOLGE) {
            const v = versorgung(M, w);
            const k = kosten(w, preis);
            preis[w] = k * knappheit(v);
            aus[w] = { preis: preis[w], v, kosten: k };
        }
        return aus;
    }

    // DER BESTAND EINES STANDS (Stand i) zur Stunde h: seine Waren des Buchs, je Ware sein Anteil am Bestand des Markts (die Stände, die
    // sie tragen, teilen ihn gleich)
    function marktStand(M, i, h) {
        if (h != null) marktFassen(M, h);
        const S = M.staende[i];
        if (!S) throw new Error("MARKT: kein Stand " + i);
        const n = {};
        for (const w of S.waren) n[w] = M.bestand[w] / M.staende.filter((T) => T.waren.indexOf(w) >= 0).length;
        return n;
    }

    // DAS SORTIMENT DES STANDS i von n (die EINE Regel, `marktOrt` und die Gestalt des Stands lesen sie): die Waren des Buchs (ohne
    // die drei physischen, sie trägt die Kiste des Halters) der Reihe nach — mehr Waren als Stände: Stand i trägt i, i + n, …; mehr
    // Stände als Waren: die Waren gehen reihum
    const BUCH_WAREN = Object.freeze(FOLGE.filter((w) => !WAREN[w].physisch));
    function standSortiment(i, n) {
        if (!(n >= 1) || !(i >= 0 && i < n)) throw new Error("MARKT: kein Stand " + i + " von " + n);
        return n > BUCH_WAREN.length ? [BUCH_WAREN[i % BUCH_WAREN.length]] : BUCH_WAREN.filter((w, j) => j % n === i);
    }

    // DIE AUSLAGE (Meisterkarte 2 markt#2, das Bild des Markts — Referenz stoffwechsel-stadt-2 Nr. 6: der Stand trägt seine Ware
    // offen in ihren Gebinden, Kiste an Kiste): je Ware ihr Gebinde, seine Menge und die Farbe der Ware, wie das Auge sie sieht.
    // Die Gestalt des Stands zeichnet daraus (fachwerk `ausMarktstand`); die Zahl je Gebinde ist das Maß des Handels.
    //  · SACK: der Zentner, 100 Pfund — das Pfund der Städte 0,46–0,56 kg (Köln 0,468, Nürnberg 0,51, Wien 0,56): Band 46–56 kg,
    //    das Buch 50 kg (Korn, Gerste, Mehl, Salz).
    //  · FASS: das Firkin, ein Viertel des Bierfasses — 9 Gallonen Bier (8 Gallonen Ale) ≈ 41 l (das Fass des Schankstands;
    //    das ganze Fass, 36 Gallonen ≈ 164 l, liegt beim Brauer).
    //  · LAIB: 1,35 kg — das Brot aus 1 kg Mehl (das Rezept dieses Buchs: Teig 1,62 kg, Backverlust 16,7 %).
    //  · BALLEN (Wolle): der Stein, 14 Pfund englisch = 6,35 kg — das Maß des Wollhandels (der Sack Wolle sind 26 Steine, 165 kg).
    //  · STAPEL (Holz): 1 Raummeter = 1 m³ geschichtetes Holz (Referenz stoffwechsel-stadt-2 Nr. 3–5); am Stand ein Viertel
    //    (ANGENOMMEN), lufttrocken ≈ 450 kg je Raummeter (ANGENOMMEN, Buche und Eiche 0,4–0,5 t).
    //  · STÜCK (Tuch): die Rolle am Stand im Maß des Stoffs, nie des Stamms (markt-buch-1, Bild 50faf759: die Rolle ⌀ 0,22 m las
    //    als Baumstamm) — der Kersey, das schmale Tuch des Markts: 1 Yard und 1 Nail breit (das Statut von 1465, 0,97 m), 17 Pfund
    //    roh auf 15–16 Yards (die Statut-Tafel des Kersey) → 0,56 kg/m²; doppelt gelegt (die Rolle so lang wie die halbe Breite,
    //    0,49 m) und gewickelt bis ⌀ 0,15 m, das Tuch gepresst 1,5 mm (ANGENOMMEN) → 5,9 m Tuch, das Stück wiegt `kg` (≈ 3,2 kg).
    // ANGENOMMEN (ohne äußere Zahl, benannt): der Korb Kohle 25 kg; die Farben aus dem Bild der Ware —
    // die hellen Waren (Mehl, Salz, rohe Wolle) gebrochen auf linear ≤ 0,53: der Stoff des Stands hält das Band der Natur
    // (Asset-Vertrag v6a, mittlere Albedo je Stoff 0,08–0,45); reines Weiß (0,9 sRGB) hob den Stand auf 0,69 — und die Kohle
    // angehoben auf linear ≥ 0,08 (dunkles Grau, 0,37 sRGB): der Stand nur mit Kohle lag mit 0,09 sRGB bei 0,007, nur mit
    // Tuch (Krapprot 0,50) bei 0,055.
    const KERSEY = Object.freeze({ breiteM: 0.9144 + 0.9144 / 16, kgM2: (17 * 0.4536) / (15.5 * 0.9144 * (0.9144 + 0.9144 / 16)), lageM: 0.0015 }); // prettier-ignore
    const TUCH_ROLLE = ((d) => ({ d, l: KERSEY.breiteM / 2, kg: ((Math.PI * (d / 2) ** 2) / (2 * KERSEY.lageM)) * KERSEY.breiteM * KERSEY.kgM2 }))(0.15); // prettier-ignore
    const GEBINDE = Object.freeze({
        sack: Object.freeze({ kg: 50 }),
        fass: Object.freeze({ kg: 41 }),
        laib: Object.freeze({ kg: 1.35 }),
        ballen: Object.freeze({ kg: 6.35 }),
        stapel: Object.freeze({ kg: 112 }),
        korb: Object.freeze({ kg: 25 }),
        stueck: Object.freeze(TUCH_ROLLE),
    });
    const AUSLAGE = Object.freeze({
        korn: Object.freeze({ gebinde: "sack", ton: Object.freeze([0.78, 0.6, 0.28]) }),
        mehl: Object.freeze({ gebinde: "sack", ton: Object.freeze([0.76, 0.74, 0.68]) }),
        salz: Object.freeze({ gebinde: "sack", ton: Object.freeze([0.74, 0.74, 0.72]) }),
        brot: Object.freeze({ gebinde: "laib", ton: Object.freeze([0.58, 0.36, 0.17]) }),
        gerste: Object.freeze({ gebinde: "sack", ton: Object.freeze([0.84, 0.74, 0.46]) }),
        bier: Object.freeze({ gebinde: "fass", ton: Object.freeze([0.62, 0.42, 0.16]) }),
        holz: Object.freeze({ gebinde: "stapel", ton: Object.freeze([0.62, 0.46, 0.3]) }),
        kohle: Object.freeze({ gebinde: "korb", ton: Object.freeze([0.37, 0.37, 0.39]) }),
        wolle: Object.freeze({ gebinde: "ballen", ton: Object.freeze([0.72, 0.67, 0.56]) }),
        tuch: Object.freeze({ gebinde: "stueck", ton: Object.freeze([0.62, 0.25, 0.2]) }),
    });
    // DIE GESTALT DES STANDS (der Same, den die Welt als `__gestalt` stempelt): das Sortiment als Maske über die Waren des Buchs
    // (Bit j = BUCH_WAREN[j], 1 … 1023) — `auslageGestalt` aus dem Stand i von n, `auslageWaren` zurück. Jeder Same ist ein
    // Sortiment: über der Maske geht er reihum (der Same der Werkstatt, 0 = alle Waren des Buchs).
    const AUSLAGE_MASKE = (1 << BUCH_WAREN.length) - 1;
    function auslageGestalt(i, n) {
        return standSortiment(i, n).reduce((m, w) => m | (1 << BUCH_WAREN.indexOf(w)), 0);
    }
    function auslageWaren(gestalt) {
        const m = (gestalt >>> 0) % AUSLAGE_MASKE || AUSLAGE_MASKE;
        return BUCH_WAREN.filter((w, j) => m & (1 << j));
    }
    // DIE OFFENE KISTE (markt#2, Referenz stoffwechsel-stadt-2 Nr. 6: die Kisten der Händler stehen offen, die Ware gehäuft
    // obenauf): die Waren des Handwerks (`HERSTELLUNG`: Kraut vom Acker, Fleisch vom Hof, Eisen vom Ofen) liegen in der Kiste des
    // Bestands (0,6 m, der Stamm `_bestandKisten`), die Ware zeigt sich in ihren Stücken — je Ware das Stück, wie es gehandelt
    // wird: der Kohlkopf ⌀ 0,2–0,25 m (Weißkohl 1–2 kg), die Keule (der Schinken vom Hof, ANGENOMMEN 0,42 m lang, ⌀ 0,16 m am
    // dicken, 0,07 m am Knochen-Ende, dort der Knochen ⌀ 0,085 m im Stoff `knochen` — kegelig und mit Knochen, damit das Auge das
    // Stück liest: die Seite als Platte las es als Mauer, Bild a0df53c2; die Keule ohne Knochen als Scheit, Bild f0b4feda), der Barren (die Luppe geschmiedet, ANGENOMMEN 0,45 × 0,08 m). `kisteFuellung(ware)` gibt die Teile des Bauplans (Kiste-lokal,
    // Deckel bei 0,6 m), der Stoff der Teile ist die Ware selbst (ihr Stoff der Welt); der Kopf mit 7 Segmenten (≈ 100 Ecken —
    // die Kiste steht zu Dutzenden vor Scheune und Stand, 12 Segmente trugen 432 Ecken je Kopf).
    const KISTE_OBEN = 0.6;
    const KISTE = Object.freeze({
        kraut: Object.freeze({ stueck: "kopf", d: 0.24 }),
        fleisch: Object.freeze({ stueck: "keule", l: 0.42, dick: 0.16, duenn: 0.07, knochen: 0.085 }),
        eisen: Object.freeze({ stueck: "barren", l: 0.45, b: 0.1, h: 0.07 }),
    });
    function kisteFuellung(ware) {
        const K = KISTE[ware];
        if (!K) throw new Error("MARKT: die Ware " + ware + " hat kein Stück für die Kiste");
        const teil = (shape, sx, sy, sz, x, y, z) => ({ shape, material: ware, size: { x: sx, y: sy, z: sz }, position: { x, y: KISTE_OBEN + y, z } }); // prettier-ignore
        const P = [];
        if (K.stueck === "kopf") {
            for (const [x, z] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) P.push(Object.assign(teil("sphere", K.d, K.d, K.d, x, K.d * 0.3, z), { segments: 7 })); // prettier-ignore
            P.push(Object.assign(teil("sphere", K.d, K.d, K.d, 0, K.d * 0.75, 0), { segments: 7 }));
        } else if (K.stueck === "keule") {
            // drei Keulen liegend, wechselnd zur Seite, zwei obenauf quer (der Zylinder: oben dick, unten dünn, `l` lang)
            for (let j = 0; j < 3; j++) P.push(Object.assign(teil("cylinder", K.dick, K.l, K.duenn, 0, K.dick * 0.4, (j - 1) * 0.17), { segments: 7, rotation: { x: 0, y: 0, z: (j % 2 ? 1 : -1) * Math.PI / 2 } })); // prettier-ignore
            for (let j = 0; j < 2; j++) P.push(Object.assign(teil("cylinder", K.dick, K.l, K.duenn, (j - 0.5) * 0.2, K.dick * 1.1, 0), { segments: 7, rotation: { x: (j ? 1 : -1) * Math.PI / 2, y: 0, z: 0 } })); // prettier-ignore
            // am dünnen Ende jeder Keule der Knochen (der Stoff `knochen`): ohne ihn las das Auge sie als Scheite (Bild f0b4feda)
            const kn = (x, y, z) => Object.assign(teil("sphere", K.knochen, K.knochen, K.knochen, x, y, z), { material: "knochen", segments: 5 }); // prettier-ignore
            for (let j = 0; j < 3; j++) P.push(kn((j % 2 ? 1 : -1) * (K.l / 2 + K.knochen * 0.45), K.dick * 0.4, (j - 1) * 0.17)); // prettier-ignore
            for (let j = 0; j < 2; j++) P.push(kn((j - 0.5) * 0.2, K.dick * 1.1, (j ? -1 : 1) * (K.l / 2 + K.knochen * 0.45))); // prettier-ignore
        } else
            for (let lg = 0; lg < 2; lg++)
                for (let j = 0; j < 3 - lg; j++)
                    P.push(teil("box", K.l, K.h, K.b, 0, K.h / 2 + lg * K.h, (j - (2 - lg) / 2) * (K.b + 0.02))); // prettier-ignore
        return P;
    }

    // DER TAUSCH AM STAND: nimm (ganze kg, nur, was der Stand trägt) und gib (die Gabe des Spielers geht in das Buch des Tauschs, sie
    // bleibt im Markt — eine Ware des Buchs geht in seinen Bestand, jede andere zählt nur das Buch). Liefert die bewegte Zahl
    function marktNimm(M, i, w, menge, h) {
        const n = marktStand(M, i, h)[w] || 0;
        const k = Math.max(0, Math.min(Math.floor(menge), Math.floor(n + 1e-9)));
        if (k) {
            M.bestand[w] -= k;
            M.buch.tausch[w] -= k;
        }
        return k;
    }
    function marktGib(M, w, menge, h) {
        if (h != null) marktFassen(M, h);
        const k = Math.max(0, Math.floor(menge));
        if (WAREN[w] && !WAREN[w].physisch) {
            M.bestand[w] += k;
            M.buch.tausch[w] += k;
        }
        return k;
    }

    // DIE BILANZ DES STROMS über die Bücher seit der Anlage: hinein (Herstellung aus Feld, Wald und Hof, Einfuhr, Beigabe der Welt) und
    // hinaus (Verzehr, Schwund) je kg; die Rezepte wandeln innen (Zutat hinaus, Ware hinein). Die Erhaltung: Σ Bestand jetzt − Σ Bestand
    // der Anlage = hinein − hinaus + Tausch (der Rest, `rest`, ist 0 bis auf das Runden)
    function marktBilanz(M) {
        let hinein = 0;
        let hinaus = 0;
        let tausch = 0;
        let jetzt = 0;
        const imStrom = [];
        const b = M.buch;
        for (const w of NAMEN) {
            if (WAREN[w].physisch) continue;
            const roh = WAREN[w].rezept ? 0 : b.her[w];
            hinein += roh + b.ein[w] + b.beigabe[w];
            hinaus += b.ver[w] + b.schwund[w];
            tausch += b.tausch[w];
            jetzt += M.bestand[w];
            if (b.her[w] + b.ein[w] + b.ver[w] + b.zutat[w] > 1e-9) imStrom.push(w);
        }
        return { hinein, hinaus, tausch, jetzt, imStrom };
    }

    // ── DER SELBSTTEST an den Bändern und an den Gesetzen: die Liste der Brüche (leer = das Buch steht). Mit `G` = { knappheit,
    //    WAREN, tag } prüft er ein fremdes Gesetz — so beweist die Wand, dass ein gebogenes Gesetz ROT wird
    function selbsttest(G) {
        G = G || {};
        const kn = G.knappheit || knappheit;
        const WA = G.WAREN || WAREN;
        const bruch = [];
        const band = (lehre, x) => {
            const L = LEHREN.find((l) => l.lehre === lehre);
            if (!(x >= L.min && x <= L.max)) bruch.push(lehre + ": " + x + " außerhalb [" + L.min + ", " + L.max + "] (" + L.quelle + ")");
        };
        band("king", kn(0.9));
        band("king2", kn(0.8));
        band("mehl", 1 / WA.mehl.rezept.korn);
        band("brot", 1 / WA.brot.rezept.mehl);
        const teig = WA.brot.rezept.mehl + WA.brot.rezept.salz + WA.brot.beigabe.wasser;
        band("backverlust", WA.brot.schwund.backverlust / teig);
        band("kohle", 1 / WA.kohle.rezept.holz);
        band("fleisch", WA.fleisch.bedarf * 365);
        band("salz", WA.salz.bedarf + WA.brot.bedarf * WA.brot.rezept.salz);
        band("ale", 1 / WA.bier.rezept.gerste);
        band("bier", WA.bier.bedarf);
        band("korn", WA.brot.bedarf * WA.brot.rezept.mehl * WA.mehl.rezept.korn * 365);
        // PREIS OHNE KNAPPHEIT → ROT: der Faktor fällt mit der Versorgung, die Tafel steht an ihren Punkten
        if (!(kn(0.5) > kn(0.8) && kn(0.8) > kn(1) && kn(1) > kn(1.2))) bruch.push("knappheit: der Preis fällt nicht mit der Versorgung (Preis ohne Knappheit)"); // prettier-ignore
        for (const [x, y] of KING) if (Math.abs(kn(x) - y) > 1e-9) bruch.push("knappheit: die Tafel King/Davenant trägt " + x + " → " + y + ", das Gesetz " + kn(x)); // prettier-ignore
        // MENGE OHNE ERHALTUNG → ROT: je Rezept hinein (Zutaten + Beigabe) = hinaus (1 kg Ware + Schwund)
        for (const w of Object.keys(WA)) {
            const W = WA[w];
            if (!W.rezept) continue;
            const sum = (o) => Object.keys(o || {}).reduce((a, k) => a + o[k], 0);
            const d = sum(W.rezept) + sum(W.beigabe) - 1 - sum(W.schwund);
            if (Math.abs(d) > 1e-9) bruch.push("erhaltung: das Rezept " + w + " trägt hinein − hinaus = " + d.toFixed(4) + " kg je kg (Menge ohne Erhaltung)"); // prettier-ignore
        }
        // DER MARKT IM GLEICHGEWICHT, DIE MISSERNTE ALS EINGANG: ein Dorf von 120 Köpfen; die Erhaltung über 30 Tage (der Strom
        // schließt sich bis auf das Runden), 10 Waren im Markt, die Missernte (Faktor 0,7 über 14 Tage ab Tag 2, drei Zehntel Defekt der Tafel) hebt das Brot binnen
        // 3 Tagen um ≥ 30 %, nach der Ernte fällt es
        const spec = { esser: 120, berufe: { feld: 30, hof: 60, haendler: 3, schmiede: 2, jaeger: 2 }, staende: 3 };
        const R = probeMissernte(spec, 0.7, G.tag || _tag);
        if (!(R.brotPlus >= 0.3)) bruch.push("missernte: das Brot steigt in 3 Tagen um " + (100 * R.brotPlus).toFixed(1) + " % (Soll ≥ 30 %; Missernte ohne Wirkung)"); // prettier-ignore
        if (!(R.nachErnte < 0)) bruch.push("missernte: das Brot fällt nach der Ernte nicht (Änderung " + R.nachErnte.toFixed(3) + ")");
        if (Math.abs(R.rest) > 1e-6) bruch.push("erhaltung: der Markt trägt nach 30 Tagen einen Rest von " + R.rest.toFixed(6) + " kg (Menge ohne Erhaltung)"); // prettier-ignore
        if (R.waren < 10) bruch.push("umfang: der Markt trägt " + R.waren + " Waren (Soll 10)");
        // DIE AUSLAGE: jede Ware des Buchs trägt ihr Gebinde; die Gestalt jedes Stands (1 … 14 Stände) trägt genau sein Sortiment
        for (const w of BUCH_WAREN) if (!AUSLAGE[w] || !GEBINDE[AUSLAGE[w].gebinde]) bruch.push("auslage: die Ware " + w + " trägt kein Gebinde"); // prettier-ignore
        for (const b in HERSTELLUNG) if (!KISTE[HERSTELLUNG[b].ware] || kisteFuellung(HERSTELLUNG[b].ware).length < 5) bruch.push("kiste: die Ware " + HERSTELLUNG[b].ware + " des Berufs " + b + " zeigt sich nicht in der Kiste"); // prettier-ignore
        for (let n = 1; n <= 14; n++)
            for (let i = 0; i < n; i++)
                if (auslageWaren(auslageGestalt(i, n)).join() !== standSortiment(i, n).join()) bruch.push("auslage: Stand " + i + " von " + n + " zeigt nicht sein Sortiment"); // prettier-ignore
        return bruch;
    }

    // DIE PROBE DER MISSERNTE (der Richter markt#2): ein Markt nach `spec` zur Stunde 0, die Missernte `faktor` über den Horizont ab Tag
    // 2; der Brotpreis am Tag 2 (vorher) und am Tag 5 (drei Tage danach), am letzten Tag der Missernte und drei Tage nach der Ernte.
    // Dazu die Erhaltung des Markts über die ganze Zeit (Rest) und die Zahl der Waren am Markt. `tagFn` nur für die Mutante des Selbsttests
    function probeMissernte(spec, faktor, tagFn) {
        const M = marktOrt(spec, 0);
        const H = PREIS.horizontTage;
        const ab = 2;
        const fassen = (d) => {
            while (M.tag < d) {
                (tagFn || _tag)(M, M.tag);
                M.tag++;
            }
        };
        const anfang = NAMEN.reduce((a, w) => a + (WAREN[w].physisch ? 0 : M.bestand[w]), 0);
        // die physischen Waren: jeder Stand voll (ein Tag Bedarf, koerper `lager.stand`)
        for (const w of NAMEN) if (WAREN[w].physisch) marktPhysisch(M, w, M.bedarf[w] || 1, M.bedarf[w] || 1);
        fassen(ab);
        const p0 = marktPreis(M).brot.preis;
        marktErnte(M, faktor, ab, H);
        fassen(ab + 3);
        const p3 = marktPreis(M).brot.preis;
        fassen(ab + H);
        const pEnde = marktPreis(M).brot.preis;
        fassen(ab + H + 3);
        const pNach = marktPreis(M).brot.preis;
        fassen(30);
        const B = marktBilanz(M);
        const jetzt = NAMEN.reduce((a, w) => a + (WAREN[w].physisch ? 0 : M.bestand[w]), 0);
        const waren = NAMEN.filter((w) => WAREN[w].physisch || M.bestand[w] > 0 || M.buch.her[w] > 0).length;
        return { p0, p3, pEnde, pNach, brotPlus: p3 / p0 - 1, nachErnte: pNach / pEnde - 1, rest: jetzt - anfang - (B.hinein - B.hinaus + B.tausch), waren, bilanz: B }; // prettier-ignore
    }

    root.__marktCore = Object.freeze({
        KING,
        PREIS,
        WAREN,
        NAMEN,
        FOLGE,
        HERSTELLUNG,
        LEHREN,
        knappheit,
        kosten,
        tagesBedarf,
        kapazitaet,
        marktOrt,
        marktErnte,
        ernteFaktor,
        marktFassen,
        marktPhysisch,
        versorgung,
        marktPreis,
        marktStand,
        BUCH_WAREN,
        GEBINDE,
        AUSLAGE,
        standSortiment,
        auslageGestalt,
        auslageWaren,
        KISTE,
        kisteFuellung,
        marktNimm,
        marktGib,
        marktBilanz,
        probeMissernte,
        selbsttest,
        _tag,
        VERSION,
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Gestalt
    });
})(typeof self !== "undefined" ? self : globalThis);
