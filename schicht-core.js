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
    });
    root.__schichtCore = api;
})(typeof self !== "undefined" ? self : globalThis);
