// AnazhRealm — schicht-core.js: DAS BUCH DER SCHICHTEN (Karte 2 planet.zeit.archiv; Gesetzbuch-Modus 1.12.).
//
// Das Gestein trägt Zeit. Die bereiste Geschichte eines Orts — je Zeit die Antwort des Planeten (planet-ort am Faden: Land oder
// Meer, Höhe, Küstenabstand, Orogen) und das Klima jener Zeit (gelaende-core `ortGesetz`) — ist EIN Ablagerungsgesetz: je Abschnitt
// das Milieu, aus ihm die Fazies und ihre Rate; Meer, Sumpf und Salzpfanne legen ab, das Land trägt ab. Die Bank, die der Fels der
// Welt zeichnet (gelaende-core `felsLage`: Paket und Bank), ist die EPISODE dieses Gesetzes: jede Bank trägt ihr Alter, ihre Fazies
// und ihre Dauer (Mächtigkeit ÷ Rate), die Diskordanz ihre Abtragsphasen beim Namen.
//
// GESETZ-KERN (studio-vertrag §9): STUDIO_VERTRAG = 1 und FUNKTION = 1 — keine Rezepte, keine Gestalt. REIN: kein Zustand, keine
// Uhr, kein Zufall; das Gelände-Gesetz (Bank-Fläche, Geologie der Lage, Klima des Orts) liest es aus `__gelaendeCore` beim Namen
// und bricht laut, wenn es fehlt. Leser: stamm `_schichtfolgeDerWelt` (das Graben nennt die Lage der Grube) und die Prüfbühne
// worlds/schicht (das Buch im Bild, seine Lehren).
//
//   schichtMilieu(abschnitt)                → { fazies, rate, art }      das Milieu eines Abschnitts der Geschichte
//   schichtfolge(geschichte, teil)          → S                          der Stapel mit Lagen, Lücken, Grundgebirge
//   schichtZeiten(jetztMa)                  → [Ma]                       die Zeiten, an denen ein Leser den Planeten fragt
//   schichtfolgeAus(antworten, waterLevel)  → S                          dasselbe aus den Antworten von planet-ort
//   schichtfolgeAn(S, tiefeM, aus)          → die Lage an einer Tiefe
//   schichtfolgeBei(S, L, x, y, z, aus)     → die Lage und die BANK (Episode) an einem Punkt der Welt
//   schichtGrundS(S)                        → die Basis der Schichtfolge als Bank-Fläche s (das Grundgebirge darunter)
//   schichtFolgeS(S)                        → die Folge der Lagen von oben: [Unterkante s, Fazies, Rate m] (Gesteinsart und Bank-Dicke, archiv#2)
(function (root) {
    "use strict";
    const gelaende = () => {
        const g = root.__gelaendeCore;
        if (!g) throw new Error("schicht-core: das Gelände-Gesetz (__gelaendeCore) ist nicht geladen");
        return g;
    };

    // DIE SCHICHTFOLGE: Die bereiste Geschichte eines Orts (je Zeit die Antwort
    // des Planeten: Land oder Meer, Höhe, Küstenabstand, Niederschlag, Orogen — planet-ort am Faden) ist EIN Ablagerungsgesetz: je
    // Abschnitt das Milieu, aus ihm die Fazies und ihre Rate; Meer, Sumpf und Salzpfanne legen ab, das Land trägt ab. Der Stapel
    // wächst von alt nach jung (Superposition, Steno 1669), der Abtrag frisst von oben (die Diskordanz: die Lücke trägt ihre
    // Phasen beim Namen). Die Schichtfolge ist eine reine Funktion der Geschichte — ihre Tiefe im Spiel ist Erd-m × `stauchung` des
    // Planeten (planetOrt `stauchung`, nie eine eigene Zahl), ihr Kopf `datumY` die Oberfläche des Orts heute im Spiel.
    // Die Raten (Erd-m je Ma, über Ma-Spannen gemittelt — die Rate fällt mit der Spanne, Sadler 1981): Karbonat-Schelf 30
    // (Sadler 1981: Flachmeer 10–100 m/Ma über 1 Ma), Küsten-Klastika 60 (Sadler 1981), Tiefsee-Schlamm 4 (pelagisch 1–10 mm/ka,
    // Berger 1974), Salzpfanne 50 (Warren 2006: Evaporit-Becken über Ma 10–100 m/Ma), Torf zu Kohle 40 (Torf ≈ 1 mm/a, Kompaktion
    // ≈ 10:1, nur jeder dritte Sumpf-Abschnitt hält — Diessel 1992), Dünen-Sand 20 (Rotliegend-Erg, Glennie 1972); Abtrag am
    // flachen Land 12 (Portenga & Bierman 2011: Median der Aufschluss-Abtragsraten 12 m/Ma), im aktiven Orogen 500 (Montgomery &
    // Brandon 2002: 100–1 000 m/Ma).
    const SCHICHTFOLGE = Object.freeze({
        // die Geschichte ab dem Beginn des Phanerozoikums (ICS-Tafel 2023: Basis Kambrium 538,8 Ma) in Schritten von 10 Ma bis zur
        // Zeit der Welt (`schichtZeiten`): 55 Fragen an den Planeten je Ort
        anfangMa: -540,
        schrittMa: 10,
        rate: Object.freeze({ karbonat: 30, klastisch: 60, tiefsee: 4, evaporit: 50, kohle: 40, aeolisch: 20 }),
        abtrag: Object.freeze({ flach: 12, orogen: 500 }),
        schelfM: -200, // die Schelfkante (Erd-m): darunter die Tiefsee
        kuesteKm: 60, // bis hier trägt der Fluss Sand ins Meer (die Klastika), weiter draußen das Karbonat
        wuesteMm: 250, // die Wüste: Niederschlag < 250 mm im Jahr (Meigs 1953, arid)
        pfanneM: 300, // die Salzpfanne liegt tief (Erd-m), höher weht der Sand
        sumpfMm: 1000, // der Sumpf: nass …
        sumpfM: 50, // … und flach über dem Meer (Erd-m)
    });
    // die Fazies je Milieu: das Gestein, das sie hinterlässt, und das Milieu, als das die Station es liest (meer · wueste · land)
    const SCHICHT_FAZIES = Object.freeze({
        karbonat: Object.freeze({ gestein: "Kalkstein", milieu: "meer" }),
        klastisch: Object.freeze({ gestein: "Sandstein", milieu: "meer" }),
        tiefsee: Object.freeze({ gestein: "Tonstein", milieu: "meer" }),
        evaporit: Object.freeze({ gestein: "Evaporit", milieu: "wueste" }),
        aeolisch: Object.freeze({ gestein: "Dünensandstein", milieu: "wueste" }),
        kohle: Object.freeze({ gestein: "Kohle", milieu: "land" }),
        abtrag: Object.freeze({ gestein: null, milieu: "land" }),
        grund: Object.freeze({ gestein: "Grundgebirge", milieu: null }),
    });
    // DAS MILIEU EINES ABSCHNITTS aus der Antwort des Planeten { land, hoeheM, kuesteKm, orogenAktiv } und dem Niederschlag des
    // Orts (`niederschlagMm`: das Ort-Gesetz jener Zeit, gelaende-core `ortGesetz(teil).klimaHeute` — die EINE Klima-Tafel) → die Fazies und
    // ihre Rate (Ablage > 0, Abtrag < 0, Erd-m je Ma). Laut, wenn eine Zahl fehlt.
    function schichtMilieu(p) {
        for (const k of ["hoeheM", "kuesteKm", "niederschlagMm"])
            if (!Number.isFinite(p[k])) throw new Error(`schicht-core schichtfolge: der Abschnitt trägt ${k} nicht`);
        const S = SCHICHTFOLGE;
        let fazies;
        if (!p.land) fazies = p.hoeheM < S.schelfM ? "tiefsee" : Math.abs(p.kuesteKm) < S.kuesteKm ? "klastisch" : "karbonat";
        else if (p.orogenAktiv) fazies = "abtrag";
        else if (p.niederschlagMm < S.wuesteMm) fazies = p.hoeheM < S.pfanneM ? "evaporit" : "aeolisch";
        else if (p.niederschlagMm >= S.sumpfMm && p.hoeheM < S.sumpfM) fazies = "kohle";
        else fazies = "abtrag";
        const rate = fazies === "abtrag" ? -(p.orogenAktiv ? S.abtrag.orogen : S.abtrag.flach) : S.rate[fazies];
        return { fazies, rate, art: fazies !== "abtrag" ? null : p.orogenAktiv ? "hebung" : "abtrag" };
    }
    // DIE SCHICHTFOLGE aus der Geschichte: `geschichte` = [{ zeitMa, land, hoeheM, kuesteKm, niederschlagMm, orogenAktiv }] nach der Zeit
    // aufsteigend (der letzte Abschnitt ist die Zeit der Welt — sein Milieu ist die Oberfläche, er legt nichts mehr ab),
    // `teil` = { stauchung, datumY, krusteAlterMa }. → { lagen (von oben: { oben, unten, obenM, untenM, vonMa, bisMa, fazies,
    // gestein, milieu, episode, lueckeUnten }), phasen, stauchung, datumY, grund } — `oben`/`unten` Erd-m unter dem Kopf,
    // `obenM`/`untenM` Spiel-m; `lueckeUnten` (oder null) = { vonMa, bisMa, phasen: [Index in `phasen`] } die Diskordanz unter
    // der Lage. Kosten: ein Durchgang über die Abschnitte.
    function schichtfolge(geschichte, teil) {
        if (!Array.isArray(geschichte) || geschichte.length < 2)
            throw new Error("schicht-core schichtfolge: die Geschichte braucht ≥ 2 Abschnitte");
        if (!teil || !(teil.stauchung > 0) || !Number.isFinite(teil.datumY))
            throw new Error("schicht-core schichtfolge: Stauchung und Kopf (datumY) fehlen");
        const stapel = []; // von unten nach oben
        const phasen = [];
        let offen = null; // die Diskordanz, die die nächste Lage unten trägt
        let episode = 0;
        for (let i = 0; i + 1 < geschichte.length; i++) {
            const a = geschichte[i],
                b = geschichte[i + 1];
            const dt = b.zeitMa - a.zeitMa;
            if (!(dt > 0)) throw new Error(`schicht-core schichtfolge: die Geschichte steigt nicht (${a.zeitMa} → ${b.zeitMa})`);
            const m = schichtMilieu(a);
            if (m.rate > 0) {
                const top = stapel[stapel.length - 1];
                if (top && !offen && top.fazies === m.fazies && top.bisMa === a.zeitMa) {
                    top.dicke += m.rate * dt;
                    top.bisMa = b.zeitMa;
                } else {
                    stapel.push({ fazies: m.fazies, vonMa: a.zeitMa, bisMa: b.zeitMa, dicke: m.rate * dt, episode: episode++, lueckeUnten: offen });
                    offen = null;
                }
                continue;
            }
            // der Abtrag: frisst von oben, die gefressene Lage endet älter (das Alter in der Lage linear)
            // eine ganz gefressene Lage reicht ihre Lücke weiter: die Diskordanzen verschmelzen, ihre Phasen bleiben beim Namen
            let weg = -m.rate * dt;
            let vorher = offen ? offen.phasen : [];
            let leerVon = offen && !stapel.length ? offen.vonMa : geschichte[0].zeitMa;
            while (weg > 0 && stapel.length) {
                const t = stapel[stapel.length - 1];
                if (t.dicke > weg) {
                    t.bisMa = t.vonMa + ((t.bisMa - t.vonMa) * (t.dicke - weg)) / t.dicke;
                    t.dicke -= weg;
                    weg = 0;
                } else {
                    weg -= t.dicke;
                    stapel.pop();
                    if (t.lueckeUnten) vorher = t.lueckeUnten.phasen.concat(vorher);
                    leerVon = t.lueckeUnten ? t.lueckeUnten.vonMa : geschichte[0].zeitMa;
                }
            }
            const ph = phasen.push({ vonMa: a.zeitMa, bisMa: b.zeitMa, art: m.art }) - 1;
            offen = {
                vonMa: stapel.length ? stapel[stapel.length - 1].bisMa : leerVon,
                bisMa: b.zeitMa,
                phasen: vorher.concat([ph]),
            };
        }
        const sv = teil.stauchung;
        const lagen = [];
        let tiefe = 0;
        for (let k = stapel.length - 1; k >= 0; k--) {
            const t = stapel[k];
            const f = SCHICHT_FAZIES[t.fazies];
            lagen.push({
                oben: tiefe,
                unten: tiefe + t.dicke,
                obenM: tiefe * sv,
                untenM: (tiefe + t.dicke) * sv,
                vonMa: t.vonMa,
                bisMa: t.bisMa,
                fazies: t.fazies,
                gestein: f.gestein,
                milieu: f.milieu,
                episode: t.episode,
                lueckeUnten: t.lueckeUnten ? Object.freeze(t.lueckeUnten) : null,
            });
            tiefe += t.dicke;
        }
        const alt = geschichte[0].zeitMa;
        return Object.freeze({
            lagen: Object.freeze(lagen.map(Object.freeze)),
            phasen: Object.freeze(phasen.map(Object.freeze)),
            stauchung: sv,
            datumY: teil.datumY,
            jetztMa: geschichte[geschichte.length - 1].zeitMa,
            oberflaeche: schichtMilieu(geschichte[geschichte.length - 1]).fazies,
            // unter der ältesten Lage das Grundgebirge: älter als die Geschichte (die Kruste des Orts, wenn der Planet sie nennt)
            grund: Object.freeze({ obenM: tiefe * sv, alterMa: Number.isFinite(teil.krusteAlterMa) ? -Math.abs(teil.krusteAlterMa) : alt, lueckeUnten: null }),
            offen: offen ? Object.freeze(offen) : null,
        });
    }
    // DIE ZEITEN DER GESCHICHTE eines Orts zur Zeit der Welt `jetztMa`: ab `anfangMa` je `schrittMa`, zuletzt die Zeit der Welt.
    function schichtZeiten(jetztMa) {
        const F = SCHICHTFOLGE;
        const z = [];
        for (let t = F.anfangMa; t < jetztMa; t += F.schrittMa) z.push(t);
        z.push(jetztMa);
        return z;
    }
    // DIE SCHICHTFOLGE AUS DEN ANTWORTEN DES PLANETEN: `antworten` = die Antworten von planet-ort (voxel-worker
    // `planetOrtAuftrag`) an EINEM Ort zu aufsteigenden Zeiten; je Antwort der Niederschlag aus dem Ort-Gesetz jener Zeit
    // (gelaende-core `ortGesetz(teil).klimaHeute.niederschlagMm`), Stauchung und Kruste aus der jüngsten; der Kopf liegt auf der Höhe des Orts
    // in jener Zeit über dem Meer `waterLevel` (Erd-Höhe × Stauchung). Der EINE Weg für jeden Leser (Spiel und Station).
    function schichtfolgeAus(antworten, waterLevel) {
        if (!Number.isFinite(waterLevel)) throw new Error("schicht-core schichtfolgeAus: der Meeresspiegel fehlt");
        const geschichte = antworten.map((a) => ({
            zeitMa: a.zeitMa,
            land: a.land,
            hoeheM: a.hoeheM,
            kuesteKm: a.kuesteKm,
            niederschlagMm: gelaende().ortGesetz({
                samen: a.samen,
                version: a.version,
                breite: a.breite,
                laenge: a.laenge,
                zeitMa: a.zeitMa,
                delta: a.delta,
            }).klimaHeute.niederschlagMm,
            orogenAktiv: a.orogenAktiv,
        }));
        const j = antworten[antworten.length - 1];
        return schichtfolge(geschichte, {
            stauchung: j.stauchung,
            datumY: waterLevel + Math.max(0, j.hoeheM) * j.stauchung,
            krusteAlterMa: j.krusteAlterMa,
        });
    }
    // DIE LAGE IN DER SCHICHTFOLGE an der Tiefe `tiefeM` (Spiel-m unter dem Kopf) → { fazies, gestein, milieu, alterMa, episode, lage }
    // (`lage` = Index, −1 = Grundgebirge; über dem Kopf, im Abgetragenen, die oberste Lage). Das Alter wächst in der Lage linear
    // mit der Tiefe (die Rate des Abschnitts ist über ihn gleich).
    function schichtfolgeAn(S, tiefeM, aus) {
        aus = aus || {};
        const L = S.lagen;
        const d = tiefeM > 0 ? tiefeM : 0;
        let k = 0;
        while (k < L.length && L[k].untenM <= d) k++;
        if (k >= L.length) {
            aus.fazies = "grund";
            aus.gestein = SCHICHT_FAZIES.grund.gestein;
            aus.milieu = null;
            aus.alterMa = S.grund.alterMa;
            aus.episode = -1;
            aus.lage = -1;
            return aus;
        }
        const l = L[k];
        const u = (d - l.obenM) / Math.max(1e-9, l.untenM - l.obenM);
        aus.fazies = l.fazies;
        aus.gestein = l.gestein;
        aus.milieu = l.milieu;
        aus.alterMa = l.bisMa + (l.vonMa - l.bisMa) * u;
        aus.episode = l.episode;
        aus.lage = k;
        return aus;
    }
    // DIE BANK ALS EPISODE (karte2.planet.zeit.archiv#3: „Lagen = Ablagerungs-Episoden der bereisten Geschichte“): (x, y, z) der Lage
    // L → die Bank-Fläche `s` des Fels-Gesetzes (dieselbe, die Paket und Bank zeichnet: Einfallen und Falte des Orts) und ihre Tiefe
    // unter dem Kopf der Schichtfolge — die Falte hebt alte Lagen in ihren Kern, das Tal schneidet tiefer in die Zeit. Jede Bank,
    // die der Fels zeichnet, ist EINE Episode der Lage, in der sie liegt (`episode` = Lage:Paket/Bank; eine Bank über einer
    // Lagen-Grenze sind zwei Episoden), mit ihrer Dauer `bankMa` = Mächtigkeit ÷ Stauchung ÷ Rate der Fazies. Das Band der Dauer:
    // eine Ablagerungs-Sequenz 3. bis 5. Ordnung dauert 0,01–3 Ma (Vail et al. 1991) — die Lehre der Prüfbühne misst den Anteil.
    const BANK_SEQUENZ = Object.freeze({ vonMa: 0.01, bisMa: 3 });
    // DIE BASIS DER SCHICHTFOLGE als Bank-Fläche s (archiv#3): der Kopf minus die Mächtigkeit — darunter das Grundgebirge, das der Fels
    // ohne Bank zeichnet (gelaende-core `felsGeologie(L).grund`, die Welt legt die Zahl in ihr Erbgut: `erbgut.schicht.grundS`).
    // Dieselbe Grenze wie `schichtfolgeAn` (Tiefe ≥ `grund.obenM` ⇔ s ≤ datumY − grund.obenM). Die Säule ohne Lage (alles
    // abgetragen) ist ganz Grundgebirge — auch über dem Kopf, wo `schichtfolgeAn` sonst die oberste Lage nennt: ihre Basis liegt über jeder Bank.
    const SCHICHT_OHNE_LAGE = 1e9;
    function schichtGrundS(S) {
        return S.lagen.length ? S.datumY - S.grund.obenM : SCHICHT_OHNE_LAGE;
    }
    // DIE FOLGE DER LAGEN als Bank-Flächen (archiv#2: die Gesteinsart je Lage): je Lage von oben ihre Unterkante s = datumY − untenM und
    // ihre Fazies, dazu die Rate der Fazies in Spiel-m je Ma (`m` = Rate × Stauchung: gelaende-core `felsLageO` bankt die Lage nach ihr —
    // die Bank ist Rate × Dauer der Sequenz, Vail et al. 1991) — die Welt legt sie neben die Basis in ihr Erbgut (`erbgut.schicht.folge`), gelaende-core `felsGeologie` liest sie
    // (`gesteinAn`: die oberste Lage trägt auch das Abgetragene über dem Kopf, unter der letzten das Grundgebirge). Die Unterkante der
    // untersten ist die Basis (`schichtGrundS`).
    function schichtFolgeS(S) {
        // das Band, in dem das Fels-Gesetz die Dauer einer Bank zieht (gelaende-core `FELS.bankMa`), liegt in dem der Sequenz — sonst
        // zeichnete der Fels Bänke, die keine Sequenz sind
        const T = gelaende().FELS.bankMa;
        if (!(T[0] >= BANK_SEQUENZ.vonMa && T[1] <= BANK_SEQUENZ.bisMa))
            throw new Error("schichtFolgeS: die Dauer der Bank des Fels-Gesetzes (" + T + " Ma) liegt nicht im Band der Sequenz (Vail et al. 1991)");
        return S.lagen.map((l) => [S.datumY - l.untenM, l.fazies, SCHICHTFOLGE.rate[l.fazies] * S.stauchung]);
    }
    const _bank = { s: 0, h1: 0, h2: 0, paket: 0, bank: 0, d: 0, dicke: 0, unten: 0, oben: 0 };
    function schichtfolgeBei(S, L, x, y, z, aus) {
        const g = gelaende();
        const q = g.felsLage(x, y, z, 0, _bank, g.felsGeologie(L));
        const s = q.s;
        aus = schichtfolgeAn(S, S.datumY - s, aus);
        aus.s = s;
        aus.tiefeM = S.datumY - s;
        aus.paket = q.paket;
        aus.bank = q.bank;
        aus.bankDickeM = q.dicke;
        aus.bankMa = aus.lage < 0 ? null : q.dicke / S.stauchung / SCHICHTFOLGE.rate[aus.fazies];
        if (aus.lage >= 0) aus.episode = aus.lage + ":" + q.paket + "/" + q.bank;
        return aus;
    }

    // ═══ DAS BUCH DER FOSSILIEN (Karte 2 leben.evolution.fossil: das Leben im Gestein lesen) ═══
    // DER BAUM DER FORMEN eines Samens: die Kladen mit Erst- und Letztauftreten der Erde, je Klade `linien` Linien, in denen eine Art
    // die nächste ablöst (Anagenese: die Art k stammt von k − 1, die Linie von der Wurzel der Klade). Der Same legt die Phase und
    // die Artdauer jeder Linie und den Namen jeder Art — der Baum ist eine FUNKTION (Art an Zeit und Linie in O(1)), kein Sack.
    // Band: Auftreten nach Benton 1993 (The Fossil Record 2) und der ICS-Tafel 2023; Artdauer Raup 1991 Mittel 4 Ma, Stanley 1979 Bivalven 7 Ma, Säuger 1 Ma, Ammoniten-Zone ≈ 1 Ma (Kennedy & Cobban 1976).
    // `hart` = das Erhaltungs-Potential des Bauplans (`bauplan`: hart = Schale, Gehäuse, Knochen · weich = ohne Mineral, Chitin ·
    // pflanze): die Fundstelle wiegt die lebenden Arten mit ihm — der Weichkörper erscheint nur, wo er ausnahmsweise erhalten ist
    // (Konservat-Lagerstätte); `fazies` = die Gesteine, in denen die Klade eingebettet wird; `dichte` je Fazies = Fundstellen je m³ Grabung.
    // Band (Erhaltung): Allison & Briggs 1991 Weichkörper nur in Konservat-Lagerstätten; Schopf 1978 ≈ 30 % der Arten einer Küsten-Fauna fossilisierbar (die mit Hartteilen) — hart:weich ≥ 10.
    const FOSSIL = Object.freeze({
        kladen: Object.freeze([
            { id: "foraminifere", bauplan: "hart", vonMa: -540, bisMa: 0, dauerMa: 10, hart: 0.9, fazies: ["tiefsee", "karbonat"], endung: "ina" },
            { id: "trilobit", bauplan: "hart", vonMa: -521, bisMa: -252, dauerMa: 3, hart: 0.9, fazies: ["karbonat", "klastisch"], endung: "aspis" },
            { id: "brachiopode", bauplan: "hart", vonMa: -541, bisMa: 0, dauerMa: 6, hart: 0.95, fazies: ["karbonat", "klastisch"], endung: "ella" },
            { id: "muschel", bauplan: "hart", vonMa: -520, bisMa: 0, dauerMa: 7, hart: 0.95, fazies: ["karbonat", "klastisch"], endung: "concha" },
            { id: "seelilie", bauplan: "hart", vonMa: -485, bisMa: 0, dauerMa: 5, hart: 0.8, fazies: ["karbonat"], endung: "crinus" },
            { id: "ammonit", bauplan: "hart", vonMa: -409, bisMa: -66, dauerMa: 1, hart: 0.85, fazies: ["karbonat", "klastisch", "tiefsee"], endung: "ites" },
            { id: "fisch", bauplan: "hart", vonMa: -420, bisMa: 0, dauerMa: 3, hart: 0.5, fazies: ["klastisch", "karbonat", "evaporit"], endung: "ichthys" },
            { id: "schuppenbaum", bauplan: "pflanze", vonMa: -385, bisMa: -252, dauerMa: 4, hart: 0.6, fazies: ["kohle"], endung: "dendron" },
            { id: "farn", bauplan: "pflanze", vonMa: -360, bisMa: 0, dauerMa: 5, hart: 0.5, fazies: ["kohle"], endung: "pteris" },
            { id: "insekt", bauplan: "weich", vonMa: -400, bisMa: 0, dauerMa: 3, hart: 0.2, fazies: ["kohle"], endung: "ptera" },
            { id: "dinosaurier", bauplan: "hart", vonMa: -233, bisMa: -66, dauerMa: 2.5, hart: 0.4, fazies: ["aeolisch", "kohle"], endung: "saurus", fuesse: 2, huefteM: [0.5, 3.5] },
            { id: "saeuger", bauplan: "hart", vonMa: -200, bisMa: 0, dauerMa: 1, hart: 0.4, fazies: ["aeolisch", "kohle"], endung: "therium", fuesse: 4, huefteM: [0.1, 1.2] },
            { id: "qualle", bauplan: "weich", vonMa: -560, bisMa: 0, dauerMa: 4, hart: 0.02, fazies: ["klastisch", "karbonat", "tiefsee"], endung: "medusa" },
            { id: "ringelwurm", bauplan: "weich", vonMa: -541, bisMa: 0, dauerMa: 4, hart: 0.03, fazies: ["klastisch", "karbonat", "tiefsee"], endung: "annelis" },
        ].map(Object.freeze)),
        linien: 3,
        dichte: Object.freeze({ karbonat: 0.4, klastisch: 0.25, tiefsee: 0.3, kohle: 0.3, aeolisch: 0.04, evaporit: 0.01 }),
        silben: Object.freeze(["ka", "lo", "mi", "ra", "the", "vo", "dra", "ne", "sul", "tri", "pa", "gor", "eu", "lith", "ha", "zo"]),
        // DIE FÄHRTE (karte2.leben.evolution.fossil#3): der Vierbeiner und der Zweibeiner (`fuesse`, Hüfthöhe `huefteM` je Klade, je Art
        // aus dem Samen) treten im Sand der Düne ihre Spur — je Fund in `anteil` der Fazies eine Fährte statt Knochen. Gelegt vom EINEN
        // Gang-Gesetz der lebenden Tiere (tetrapoda-core `gangSchritt` bei der Froude-Zahl des Gehens `froude`, in der Schwere der Welt):
        // `tritte` Zyklen, je Fuß das Trittsiegel an seiner Phase der Gangart (`folge`), quer ± `breite` × Hüfte, längs gestreut um
        // `streu` × Schritt (der Sand verwischt den Rand).
        // Band: Alexander 1976 (Nature 261: Hüfte ≈ 4 × Fußlänge, Tiere gehen bei Fr ≈ 0,25); Lockley 1991 (Tracking Dinosaurs: in äolischem Sandstein sind die Fährten die Fossilien); Thulborn 1990 (Dinosaur Tracks: Zweibeiner überwiegen).
        faehrte: Object.freeze({ anteil: Object.freeze({ aeolisch: 0.5 }), froude: 0.25, tritte: 6, breite: 0.3, streu: 0.03 }),
    });
    const tetrapodaKern = () => {
        const t = root.__tetrapodaCore;
        if (!t) throw new Error("schicht-core: tetrapoda-core.js ist nicht geladen (die Fährte tritt das Gang-Gesetz der lebenden Tiere)");
        return t;
    };
    const samenKern = () => {
        const s = root.__samenCore;
        if (!s) throw new Error("schicht-core: samen-core.js ist nicht geladen (der Baum der Formen braucht den Samen-Baum)");
        return s;
    };
    const _baeume = new Map();
    function formenBaum(samen) {
        const key = String(samen);
        let B = _baeume.get(key);
        if (B) return B;
        const sb = samenKern().samenBaum("formen:" + key);
        const linien = FOSSIL.kladen.map((k) =>
            Array.from({ length: FOSSIL.linien }, (_, j) => {
                const z = sb(k.id + ":" + j);
                return Object.freeze({ phase: z(), dauerMa: k.dauerMa * (0.6 + 0.8 * z()) });
            })
        );
        const index = new Map(FOSSIL.kladen.map((k, i) => [k.id, i]));
        const name = (id, k) => {
            const z = sb("name:" + id);
            const S = FOSSIL.silben;
            const n = 2 + Math.floor(z() * 2);
            let g = "";
            for (let i = 0; i < n; i++) g += S[Math.floor(z() * S.length)];
            let a = "";
            for (let i = 0; i < 2; i++) a += S[Math.floor(z() * S.length)];
            return g.charAt(0).toUpperCase() + g.slice(1) + k.endung + " " + a + "ensis";
        };
        // die Art k der Linie j der Klade i: ihre Zeit [vonMa, bisMa] (an Wurzel und Ende der Klade geschnitten)
        function artVon(i, j, k) {
            const kl = FOSSIL.kladen[i], L = linien[i][j];
            const von = Math.max(kl.vonMa, kl.vonMa + (k - L.phase) * L.dauerMa);
            const bis = Math.min(kl.bisMa, kl.vonMa + (k + 1 - L.phase) * L.dauerMa);
            if (!(von < bis) || k < 0) return null;
            const id = kl.id + ":" + j + ":" + k;
            return Object.freeze({
                id,
                klade: kl.id,
                linie: j,
                k,
                vonMa: von,
                bisMa: bis,
                lebt: kl.bisMa === 0 && bis >= 0,
                hart: kl.hart,
                bauplan: kl.bauplan,
                fuesse: kl.fuesse || 0,
                huefteM: kl.fuesse ? kl.huefteM[0] + (kl.huefteM[1] - kl.huefteM[0]) * sb("huefte:" + id)() : 0,
                name: name(id, kl),
                vorfahr: k > 0 && von > kl.vonMa ? kl.id + ":" + j + ":" + (k - 1) : kl.id,
            });
        }
        function artAn(i, j, t) {
            const kl = FOSSIL.kladen[i], L = linien[i][j];
            if (t < kl.vonMa || t > kl.bisMa) return null;
            return artVon(i, j, Math.max(0, Math.floor((t - kl.vonMa) / L.dauerMa + L.phase)));
        }
        B = Object.freeze({
            samen: key,
            // die Art an ihrer Id (`klade:linie:k`) — null, wenn der Baum sie nicht trägt
            art(id) {
                const p = String(id).split(":");
                const i = index.get(p[0]);
                const j = Number(p[1]), k = Number(p[2]);
                if (i === undefined || !(j >= 0 && j < FOSSIL.linien) || !Number.isInteger(k)) return null;
                return artVon(i, j, k);
            },
            // die Arten, die zur Zeit t leben und in der Fazies eingebettet werden
            artenBei(t, fazies) {
                const aus = [];
                for (let i = 0; i < FOSSIL.kladen.length; i++) {
                    if (fazies && FOSSIL.kladen[i].fazies.indexOf(fazies) < 0) continue;
                    for (let j = 0; j < FOSSIL.linien; j++) {
                        const a = artAn(i, j, t);
                        if (a) aus.push(a);
                    }
                }
                return aus;
            },
        });
        _baeume.set(key, B);
        return B;
    }
    // DER FUND an (x, y, z) in der Lage `lage` (die Auskunft von `schichtfolgeBei`): die Zelle von 1 m³ trägt ein Fossil mit der
    // Dichte ihrer Fazies; welche Art, wiegt die Erhaltung (`hart`) unter den Arten, die zum Alter der Stelle in dieser Fazies lebten.
    // Das Grundgebirge und das Abgetragene tragen nichts. Ein Tier mit Füßen hinterlässt in `FOSSIL.faehrte.anteil` seiner Fazies die
    // Fährte (`faehrte`, gelegt vom Gang der Zeile `gang` — der Wirt reicht die Zeile seiner Welt, tetrapoda-core `gangSchritt`).
    // → { art, alterMa, fazies, faehrte? } oder null.
    function fossilBei(baum, lage, x, y, z, gang) {
        if (!lage || lage.lage < 0) return null;
        const d = FOSSIL.dichte[lage.fazies];
        if (!(d > 0)) return null;
        const s = samenKern();
        const ort = Math.floor(x) + "|" + Math.floor(y) + "|" + Math.floor(z);
        const zz = s.mulberry32(s.samenSaat(baum.samen, ort));
        if (zz() >= d) return null;
        const arten = baum.artenBei(lage.alterMa, lage.fazies);
        if (!arten.length) return null;
        let summe = 0;
        for (const a of arten) summe += a.hart;
        let u = zz() * summe;
        let art = arten[arten.length - 1];
        for (const a of arten)
            if ((u -= a.hart) <= 0) {
                art = a;
                break;
            }
        const f = { art, alterMa: lage.alterMa, fazies: lage.fazies };
        const anteil = FOSSIL.faehrte.anteil[lage.fazies] || 0;
        if (art.fuesse && anteil > 0) {
            const zs = s.mulberry32(s.samenSaat(baum.samen, "faehrte|" + ort));
            if (zs() < anteil) f.faehrte = faehrteVon(art, gang, zs);
        }
        return f;
    }
    // DIE FÄHRTE der Art `art` im Gang der Zeile `gang` (die Schwere `gang.g`, ohne Zeile die des Gesetzes): die Hüfte der Art, das
    // Tempo des Gehens v = √(Fr · g · h), Schritt und Gangart aus `gangSchritt`, je Zyklus und Fuß ein Trittsiegel [Fuß, längs, quer]
    // (Fuß 0 vorn links, 1 vorn rechts, 2 hinten links, 3 hinten rechts; der Zweibeiner 0 links, 1 rechts). Der Schritt steht NICHT in der
    // Fährte: wer sie liest, misst ihn an den Siegeln.
    function faehrteVon(art, gang, zz) {
        const T = tetrapodaKern();
        const F = FOSSIL.faehrte;
        const g = gang && gang.g > 0 ? gang.g : T.GANG_GESETZ.g;
        const h = art.huefteM;
        const gs = T.gangSchritt(Math.sqrt(F.froude * g * h), h, gang || null);
        const phasen = art.fuesse === 2 ? [0, Math.PI] : gs.folge;
        const tritte = [];
        for (let n = 0; n < F.tritte; n++)
            for (let k = 0; k < art.fuesse; k++) {
                const quer = (k % 2 === 0 ? -0.5 : 0.5) * F.breite * h;
                const streu = (zz() + zz() + zz() - 1.5) * 2 * F.streu * gs.schritt;
                tritte.push(Object.freeze([k, (n + phasen[k] / (2 * Math.PI)) * gs.schritt + streu, quer]));
            }
        return Object.freeze({ huefteM: h, fuesse: art.fuesse, gangart: gs.art, tritte: Object.freeze(tritte) });
    }
    // DIE FÄHRTE LESEN (fossil#3): der Schritt = je Fuß der mittlere Abstand seiner Siegel, gemittelt über die Füße; die Phase je Fuß =
    // sein Versatz gegen Fuß 0 in Schritten (mod 1). Gegen den lebenden Gang derselben Hüfte (tetrapoda-core `gangSchritt` bei der
    // Froude-Zahl des Gehens `FOSSIL.faehrte.froude`, die Folge seiner Gangart; der Zweibeiner wechselt die Füße) → die Abweichung in % (der Schritt relativ,
    // die Phase in Anteilen des Zyklus).
    function faehrteLesen(f, gang) {
        const T = tetrapodaKern();
        const froude = FOSSIL.faehrte.froude;
        const je = [];
        for (let k = 0; k < f.fuesse; k++) je.push(f.tritte.filter((t) => t[0] === k).map((t) => t[1]).sort((a, b) => a - b));
        let summe = 0, n = 0;
        for (const xs of je)
            for (let i = 1; i < xs.length; i++) {
                summe += xs[i] - xs[i - 1];
                n++;
            }
        const schritt = summe / Math.max(1, n);
        const g = gang && gang.g > 0 ? gang.g : T.GANG_GESETZ.g;
        const leb = T.gangSchritt(Math.sqrt(froude * g * f.huefteM), f.huefteM, gang || null);
        const soll = f.fuesse === 2 ? [0, 0.5] : leb.folge.map((p) => p / (2 * Math.PI));
        let phaseAbw = 0;
        for (let k = 1; k < f.fuesse; k++) {
            let m = 0;
            for (let i = 0; i < je[k].length && i < je[0].length; i++) m += (je[k][i] - je[0][i]) / schritt;
            const ph = (((m / Math.min(je[k].length, je[0].length)) % 1) + 1) % 1;
            const d = Math.abs(ph - soll[k]) % 1;
            phaseAbw = Math.max(phaseAbw, Math.min(d, 1 - d));
        }
        return { schritt, schrittLeb: leb.schritt, schrittAbw: (100 * Math.abs(schritt - leb.schritt)) / leb.schritt, phaseAbw: 100 * phaseAbw, gangart: leb.art };
    }
    const api = Object.freeze({
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
        SCHICHTFOLGE: SCHICHTFOLGE,
        SCHICHT_FAZIES: SCHICHT_FAZIES,
        BANK_SEQUENZ: BANK_SEQUENZ,
        schichtMilieu: schichtMilieu,
        schichtfolge: schichtfolge,
        schichtZeiten: schichtZeiten,
        schichtfolgeAus: schichtfolgeAus,
        schichtfolgeAn: schichtfolgeAn,
        schichtfolgeBei: schichtfolgeBei,
        schichtGrundS: schichtGrundS,
        schichtFolgeS: schichtFolgeS,
        FOSSIL: FOSSIL,
        formenBaum: formenBaum,
        fossilBei: fossilBei,
        faehrteVon: faehrteVon,
        faehrteLesen: faehrteLesen,
    });
    root.__schichtCore = api;
})(typeof self !== "undefined" ? self : globalThis);
