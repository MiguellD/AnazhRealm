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
    // die Ebene haut des Entwurfs: die Kisten von AUFZUG.build (grube · schacht · front · lobby · stele · zarge; am Haus, Gestalt
    // ≥ 8, ohne lobby und stele — das Haus ist der Vorraum) und je Halt die vier des Wirts: Riegelhebel, Schließblech, zwei Türblätter
    const GB = FC.AUFZUG.build(m.P, 1);
    const HAUT = Object.keys(GB).reduce((s, k) => s + (m.haus && (k === "lobby" || k === "stele") ? 0 : GB[k].length / 6), 0) + 4 * m.D.floors.length;
    const hautAbw = Math.abs(HAUT - (E1.haut ? E1.haut.teile : 0));
    const L1 = Object.values(E0).reduce((s, e) => s + e.dreiecke, 0);
    return { gestalt: g, name: m.name, halte: m.D.floors.length, nennlast: m.P.nennlast, personen: m.D.pers, E1, E0, ohne, hautAbw, L1, buendigMm: buendig, nervInFahrt: nerv, lodMm: lod };
}

// DIE MASCHINE IN DER SICHT DES STANDBILDS (B24a): je Klasse (Kabine · Tür · Seile · Gegengewicht · Antrieb · Puffer) die
// Fläche in Pixeln, die aus der Kamera der Bühne (artifacts/entwurf/aufzug/buehne.json: fov 34°, 830 × 420) frei liegt — die
// der Kamera zugewandten Seiten jeder Kiste zu 5 × 5 Punkten, jeder Strahl gegen alle anderen Kisten (Slab-Test) und, mit Boden,
// gegen die Ebene y = 0. Sichtbar heißt ≥ 4 px² frei (2 × 2 px, die kleinste Fläche, die das Bild trägt).
const MASCHINE = { Kabine: (t) => t.welle === "aufzugKabine", "Tür": (t) => t.welle === "aufzugTuerL" || t.welle === "aufzugTuerR", Seile: (t) => t.stoff === "seil", Gegengewicht: (t) => t.welle === "aufzugGewicht", Antrieb: (t) => t.stoff === "antrieb" || t.teil === "bremse", Puffer: (t) => t.stoff === "puffer" };
function kisteVon(t) {
    const p = t.geo.attributes ? t.geo.attributes.position.array : t.geo.position || t.geo.p,
        a = [Infinity, Infinity, Infinity],
        b = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) (a[k] = Math.min(a[k], p[i + k])), (b[k] = Math.max(b[k], p[i + k]));
    return { a, b, t };
}
function trifft(o, d, K, tMax) {
    let t0 = 1e-4,
        t1 = tMax;
    for (let k = 0; k < 3; k++) {
        if (Math.abs(d[k]) < 1e-12) {
            if (o[k] < K.a[k] || o[k] > K.b[k]) return false;
            continue;
        }
        let u = (K.a[k] - o[k]) / d[k],
            v = (K.b[k] - o[k]) / d[k];
        if (u > v) [u, v] = [v, u];
        t0 = Math.max(t0, u);
        t1 = Math.min(t1, v);
        if (t0 > t1) return false;
    }
    return true;
}
function maschineSicht(m, boden) {
    const B = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "../artifacts/entwurf/aufzug/buehne.json"), "utf8")),
        cam = B.kamera.ort,
        H = B.hoch,
        fov = B.fov * (Math.PI / 180),
        K = FC.aufzugTeile(m, true, null)
            .filter((t) => t.rolle !== "glas") // die Haut des Schachts ist Glas (12–16 % deckend im Entwurf): sie verdeckt nichts
            .map(kisteVon),
        aus = {};
    Object.keys(MASCHINE).forEach((name) => {
        let px = 0;
        K.forEach((Q) => {
            if (!MASCHINE[name](Q.t)) return;
            for (let ax = 0; ax < 3; ax++) {
                const s = cam[ax] > Q.b[ax] ? 1 : cam[ax] < Q.a[ax] ? -1 : 0;
                if (!s) continue;
                const u = (ax + 1) % 3,
                    v = (ax + 2) % 3,
                    fl = (Q.b[u] - Q.a[u]) * (Q.b[v] - Q.a[v]);
                for (let i = 0; i < 5; i++)
                    for (let j = 0; j < 5; j++) {
                        const P = [0, 0, 0];
                        P[ax] = s > 0 ? Q.b[ax] : Q.a[ax];
                        P[u] = Q.a[u] + ((i + 0.5) / 5) * (Q.b[u] - Q.a[u]);
                        P[v] = Q.a[v] + ((j + 0.5) / 5) * (Q.b[v] - Q.a[v]);
                        const d = [P[0] - cam[0], P[1] - cam[1], P[2] - cam[2]],
                            L = Math.hypot(d[0], d[1], d[2]);
                        if (boden && P[1] < -1e-6 && cam[1] > 0) continue; // die Ebene y = 0 deckt alles darunter
                        if (K.some((R) => R !== Q && trifft(cam, d, R, 1 - 1e-6))) continue;
                        const cos = Math.abs(d[ax]) / L,
                            pxM = H / (2 * L * Math.tan(fov / 2));
                        px += (fl / 25) * cos * pxM * pxM;
                    }
            }
        });
        aus[name] = px;
    });
    return aus;
}

function selbsttest() {
    const m = FC.aufzugMass(1),
        L = (FC.aufzugLauf(m, 0), m.__lauf),
        b = L.beine.find((x) => x.pl);
    if (!A || !A.fahrtHaelt) throw new Error("aufzug-leib: AUFZUG.fahrtHaelt fehlt im Export");
    const still = A.fahrtHaelt(b.pl, m.D.floors[b.b], 0),
        feuert = A.fahrtHaelt(b.pl, m.D.floors[b.b] + 0.02, 0);
    if (still || !feuert) throw new Error("aufzug-leib Selbsttest: der Nerv schweigt am Bruch oder feuert am Ziel");
    // der Nerv der Maschine: eine Treibscheibe mit D/d 30 (< 40, EN 81-20 5.5.2.2.1) feuert, das Maß des Kerns schweigt
    if (!A.maschineHaelt) throw new Error("aufzug-leib: AUFZUG.maschineHaelt fehlt im Export");
    const D2 = Object.assign({}, m.D, { trag: Object.assign({}, m.D.trag, { rTreib: (30 * m.D.trag.d) / 2 }) });
    if (A.maschineHaelt(m.D, m.P) || !A.maschineHaelt(D2, m.P)) throw new Error("aufzug-leib Selbsttest: maschineHaelt schweigt am Bruch oder feuert am Maß");
    // der Nerv der Stoffe: das alte, linear gemeinte Beton-Hex 0x353c46 (Y ≈ 0,04 < 0,18, Pomerantz 2003) feuert, jeder Stoff des Kerns schweigt
    if (!FC.aufzugStoffHaelt || !FC.AUFZUG_STOFF) throw new Error("aufzug-leib: FC.aufzugStoffHaelt fehlt im Export");
    const ST = FC.AUFZUG_STOFF,
        laut = Object.keys(ST).filter((k) => FC.aufzugStoffHaelt(k, ST[k]));
    if (laut.length || !FC.aufzugStoffHaelt("vorraum", Object.assign({}, ST.vorraum, { hex: 0x353c46 })))
        throw new Error("aufzug-leib Selbsttest: aufzugStoffHaelt schweigt am Bruch oder feuert am Kern (" + laut.join(", ") + ")");
    // der Nerv der Zeit (A116): die heutige Stufe (Kone 1996) im Jahr 1500 feuert, die Stufe aus `epocheAusJahr` schweigt in jedem Jahr
    if (!A.epocheHaelt || !A.epocheAusJahr) throw new Error("aufzug-leib: AUFZUG.epocheHaelt / epocheAusJahr fehlt im Export");
    const EG = A.EPOCHE_GESETZ,
        heute = EG[EG.length - 1],
        zuJung = ZEIT.filter((j) => A.epocheHaelt(EG[FC.aufzugEpocheAmOrt(j)], j));
    if (!A.epocheHaelt(heute, 1500) || zuJung.length || !A.epocheHaelt(null, 1500)) throw new Error("aufzug-leib Selbsttest: epocheHaelt schweigt am Bruch oder feuert an der Stufe des Jahrs (" + zuJung.join(", ") + ")");
    return `Nerv fahrtHaelt: 20 mm daneben feuert, am Ziel still · Nerv maschineHaelt: D/d 30 feuert, das Maß des Kerns still · Nerv aufzugStoffHaelt: Beton linear 0x353c46 feuert, die ${Object.keys(ST).length} Stoffe des Kerns still · Nerv epocheHaelt: Kone 1996 im Jahr 1500 feuert, die Stufe des Jahrs still in ${ZEIT.length} Jahren`;
}
// DIE ZEIT DES AUFZUGS (A116): die Jahre der Orte von der Antike bis heute — vorher trug jeder Ort die Stufe 1996, nachher die seines Jahrs
const ZEIT = [-25, 500, 1220, 1500, 1700, 1846, 1853, 1870, 1880, 1903, 1950, 1996, 2026];
function zeitZahl() {
    const EG = A.EPOCHE_GESETZ,
        heute = EG[EG.length - 1];
    return ZEIT.map((j) => {
        const s = FC.aufzugEpocheAmOrt(j),
            g = FC.aufzugGestaltAmHaus(4, 3, 2.45, s),
            m = FC.aufzugMass(g),
            T = FC.aufzugTeile(m, true);
        return { jahr: j, stufe: EG[s].id, hoch: +m.D.Ht.toFixed(2), vorherZuJung: heute.jahr > j, nachherZuJung: EG[s].jahr > j, teile: T.length, stoffe: [...new Set(T.map((t) => t.stoff))].join(",") };
    });
}

// DER AUFZUG AM HAUS (B24): die Geschosse der Häuser der Welt (3 × 2,90 · 4 × 3,05 · 5 × 3,10 · 7 × 3,40 m), gepackt wie
// `ortAusstattung` sie packt — dieselbe Bündigkeit an jeder Haltestelle des Hauses
const HAUS = [
    [4, 3, 2.9],
    [1, 4, 3.05],
    [1, 5, 3.1],
    [1, 7, 3.4],
    [4, 3, 2.45], // das Fachwerk-Haus der Welt (`dims.levelsY`: 2,45 m je Geschoss, 7 von 8 Orten)
].map(([f, n, h]) => FC.aufzugGestaltAmHaus(f, n, h));
const R = [1, 2, 3, 4, 5, 6].concat(HAUS).map(gestaltZahl);
HAUS.forEach((g, i) => {
    const r = R[6 + i];
    if (r.halte !== [3, 4, 5, 7, 3][i] || r.buendigMm > 5 || r.nervInFahrt) throw new Error(`aufzug-leib: der Aufzug am Haus ${g} haelt ${r.halte} mal, buendig ${r.buendigMm} mm, Nerv ${r.nervInFahrt}`);
});
if (process.argv.includes("--json")) console.log(JSON.stringify(R, null, 1));
else {
    R.forEach((r) => {
        const e = FC.AUFZUG_EBENEN.map((k) => `${k} ${r.E1[k].teile}/${r.E1[k].dreiecke}`).join(" · ");
        console.log(`${r.gestalt} ${r.name} · Halte ${r.halte} · ${r.nennlast} kg = ${r.personen} Pers. · buendig ${r.buendigMm.toFixed(2)} mm · Nerv in Fahrt ${r.nervInFahrt} · L0/L1 ${r.lodMm.toFixed(2)} mm · Ebenen ohne Teil ${r.ohne.length} · haut abweichend ${r.hautAbw} · L1 ${r.L1} Dreiecke · L0 ${e}`);
    });
    // das Maß der REF (aufzug-schild/001: Kabinenschild 280 kg) durch DASSELBE derive: EN 81-20 rechnet 75 kg je Person
    const Q = A.derive(Object.assign({}, FC.aufzugMass(4).P, { nennlast: 280 }));
    console.log(`REF 280 kg -> ${Q.pers} Personen (Schild 4 zu 70 kg, EN 81-20 75 kg)`);
    const m1 = FC.aufzugMass(1),
        Dd = (2 * m1.D.trag.rTreib) / m1.D.trag.d; // TRAGK trägt d in Metern
    console.log(`Treibscheibe D/d ${Dd.toFixed(1)} (Soll >= 40, EN 81-20 5.5.2.2.1)`);
    [true, false].forEach((boden) => {
        const S = maschineSicht(m1, boden),
            n = Object.values(S).filter((px) => px >= 4).length;
        console.log(`MASCHINE in Sicht ${boden ? "mit Boden y=0" : "ohne Boden (Entwurf)"} ${n} von 6 · ` + Object.entries(S).map(([k, px]) => `${k} ${px.toFixed(0)} px²`).join(" · "));
    });
    const Z = zeitZahl();
    Z.forEach((z) => console.log(`ZEIT ${z.jahr} -> ${z.stufe} · Ht ${z.hoch} m · Teile ${z.teile} · Stoffe ${z.stoffe}`));
    console.log(`ZEIT Aufzuege juenger als ihr Ort: vorher ${Z.filter((z) => z.vorherZuJung).length} von ${Z.length} -> nachher ${Z.filter((z) => z.nachherZuJung).length}, ohne Aufzug ${Z.filter((z) => !z.teile).length}`);
    console.log(selbsttest());
}
