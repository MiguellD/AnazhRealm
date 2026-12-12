#!/usr/bin/env node
// DER LEIB DES AUFZUGS IN ZAHLEN (B24a) — aus DERSELBEN Quelle wie Bau und Bild (fachwerk-core.js `aufzugTeile`,
// `aufzugLauf`, `aufzugTeilMatrix`): je Gestalt die Teile je Ebene des Entwurfs, die Bündigkeit jeder Fahrt am Ziel
// (EN 81-20:2014 5.12.1.1.4 Anhaltegenauigkeit ±10 mm, Kern-Soll 5 mm), die Lage der Kabine L0 gegen L1 über derselben Uhr,
// die Personen aus der Nennlast (EN 81-20 Tab. 6/7: 75 kg je Person) und die Haltestellen je Gestalt.
// Aufruf: node scripts/aufzug-leib.cjs [--json]  ·  Selbsttest: der Nerv `fahrtHaelt` feuert an 20 mm, schweigt am Ziel.
"use strict";
const { studioKern } = require("./lib/welt-boot.cjs");
const FC = studioKern("fachwerk-core.js", "__fachwerkCore");
const A = FC.AUFZUG || null;

function gestaltZahl(g) {
    const m = FC.aufzugMass(g);
    const E1 = FC.aufzugEbenen(g, true),
        E0 = FC.aufzugEbenen(g, false);
    const ohne = FC.AUFZUG_EBENEN.filter((e) => !E1[e].teile);
    // die Bündigkeit: jede Fahrt des Pendels an ihrem Ende gegen ihre Haltestelle, dazu der Nerv in der Fahrt
    const L = (FC.aufzugLauf(m, 0), m.__lauf);
    let buendig = 0,
        nerv = 0,
        lod = 0;
    L.beine.forEach((b) => {
        if (!b.pl) return;
        const tEnde = b.tF + b.pl.T - 1e-6;
        const Z = FC.aufzugLauf(m, tEnde);
        buendig = Math.max(buendig, Math.abs(Z.y - m.D.floors[b.b]) * 1000);
        for (let k = 1; k < 20; k++) if (FC.aufzugLauf(m, b.tF + (k / 20) * b.pl.T).bruch) nerv++;
    });
    // L0 gegen L1: der Boden der Kabine (Teil „aufzugKabine“) beider Stufen; beide Stufen tragen ihn als Welle unter
    // derselben Matrix `aufzugTeilMatrix` (ausAufzug: Stufe ≤ 1), die Lage je Zeitpunkt ist Boden + dy
    const boden = (fein) => {
        let y = Infinity;
        FC.aufzugTeile(m, fein, null).forEach((t) => {
            if (t.welle !== "aufzugKabine") return;
            const p = t.geo.attributes ? t.geo.attributes.position.array : t.geo.position || t.geo.p;
            for (let i = 1; i < p.length; i += 3) y = Math.min(y, p[i]);
        });
        return y;
    };
    const b0 = boden(true),
        b1 = boden(false);
    for (let s = 0; s < 40; s++) {
        const dy = FC.aufzugTeilMatrix(m, "aufzugKabine", (s / 40) * L.T)[13];
        lod = Math.max(lod, Math.abs(b0 + dy - (b1 + dy)) * 1000);
    }
    // die Ebene haut des Entwurfs je Haltestelle (artifacts/entwurf/aufzug/index.html buildLobbys 569 · buildLanding 581), ihre
    // Kästen ohne Schrift und Leuchtpunkt: Platte, Rückwand, Ruftableau-Stele, zwei Zargen, Sturz, Schwelle, zwei Schachttüren,
    // Riegelhebel, Schließblech = 11 (die Schachtwände des Entwurfs stehen zu 12 % deckend, der Kern zeigt dort das Gerüst)
    const HAUT_JE_HALT = 11;
    const hautAbw = Math.abs(HAUT_JE_HALT * m.D.floors.length - (E1.haut ? E1.haut.teile : 0));
    const L1 = Object.values(E0).reduce((s, e) => s + e.dreiecke, 0);
    return { gestalt: g, name: m.name, halte: m.D.floors.length, nennlast: m.P.nennlast, personen: m.D.pers, E1, E0, ohne, hautAbw, L1, buendigMm: buendig, nervInFahrt: nerv, lodMm: lod };
}

function selbsttest() {
    const m = FC.aufzugMass(1),
        L = (FC.aufzugLauf(m, 0), m.__lauf),
        b = L.beine.find((x) => x.pl);
    if (!A || !A.fahrtHaelt) throw new Error("aufzug-leib: AUFZUG.fahrtHaelt fehlt im Export");
    const still = A.fahrtHaelt(b.pl, m.D.floors[b.b], 0),
        feuert = A.fahrtHaelt(b.pl, m.D.floors[b.b] + 0.02, 0);
    if (still || !feuert) throw new Error("aufzug-leib Selbsttest: der Nerv schweigt am Bruch oder feuert am Ziel");
    return "Nerv fahrtHaelt: 20 mm daneben feuert, am Ziel still";
}

const R = [1, 2, 3, 4, 5, 6].map(gestaltZahl);
if (process.argv.includes("--json")) console.log(JSON.stringify(R, null, 1));
else {
    R.forEach((r) => {
        const e = FC.AUFZUG_EBENEN.map((k) => `${k} ${r.E1[k].teile}/${r.E1[k].dreiecke}`).join(" · ");
        console.log(`${r.gestalt} ${r.name} · Halte ${r.halte} · ${r.nennlast} kg = ${r.personen} Pers. · buendig ${r.buendigMm.toFixed(2)} mm · Nerv in Fahrt ${r.nervInFahrt} · L0/L1 ${r.lodMm.toFixed(2)} mm · Ebenen ohne Teil ${r.ohne.length} · haut abweichend ${r.hautAbw} · L1 ${r.L1} Dreiecke · L0 ${e}`);
    });
    // das Maß der REF (aufzug-schild/001: Kabinenschild 280 kg) durch DASSELBE derive: EN 81-20 rechnet 75 kg je Person
    const Q = A.derive(Object.assign({}, FC.aufzugMass(4).P, { nennlast: 280 }));
    console.log(`REF 280 kg -> ${Q.pers} Personen (Schild 4 zu 70 kg, EN 81-20 75 kg)`);
    console.log(selbsttest());
}
