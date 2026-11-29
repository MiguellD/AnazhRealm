// DIE BBCH-KURVE DES SOMMERWEIZENS (getreide-feld, karte2.mensch.nahrung.frucht#2, Richter „Abweichung Höhe und Farbe gegen die
// BBCH-Kurve ≤ 0,15“): das äußere Band, an dem ein Stand des Ackers über ein Spieljahr gemessen wird — Tag für Tag von der Saat bis
// zur Ernte des Bands die Höhe als Anteil der Endhöhe und die Farbe als Anteil des Wegs von grün nach reif. Die Abweichung ist das
// Maximum über die Tage (Höhe und Farbe je für sich, das größere zählt). Leser: gate:koerper-kern C8 (die Kurve des Gesetzes, phyto-core
// `ackerStand`) und die Station frucht S2 (der gezeichnete Acker im Spiel, geladen per `path.resolve("scripts/lib/bbch-kurve.cjs")`).
//
// DAS BAND IST DAS GESETZ (EINE Quelle): phyto-core `ACKER_GESETZ.frucht.bbch` trägt die Stützen mit ihren Quellen (DWD Phänologie
// Sommerweizen 1961–1990 · SDSU iGrow Wheat Tab. 3.1 · Kronenberg et al. 2021 · AHDB · UMN Extension), `ernteTag` die Ernte des DWD;
// der Leser liest sie dort und richtet, was ein Stand daraus macht — die Kurve des Gesetzes (`ackerStand`) und das Bild im Spiel.
"use strict";

const path = require("path");
require(path.join(__dirname, "..", "..", "phyto-core.js"));
// die Schwelle des Richters (Station frucht S2)
const SOLL = 0.15;
// das Band aus dem Gesetz: { stuetzen [BBCH, Tag ab Saat, Höhe als Anteil der Endhöhe, Reife 0 grün … 1 gelb], ernteTag, endM }; trägt
// der Kern keine Kurve, wirft es beim Namen
function band() {
    const F = globalThis.__phytoCore.ACKER_GESETZ.frucht;
    if (!Array.isArray(F.bbch)) throw new Error("der Kern trägt keine BBCH-Kurve (phyto-core ACKER_GESETZ.frucht.bbch)");
    return { stuetzen: F.bbch.map((b) => b.slice(0, 4)), ernteTag: F.ernteTag, endM: F.endM };
}

// der Stand des Bands am Tag t (linear zwischen den Stützen): { bbch, hoehe, reife }
function bandAm(t) {
    const S = band().stuetzen;
    let i = 0;
    while (i < S.length - 2 && t >= S[i + 1][1]) i++;
    const [a, b] = [S[i], S[i + 1]];
    const u = Math.max(0, Math.min(1, (t - a[1]) / (b[1] - a[1])));
    return { bbch: a[0] + (b[0] - a[0]) * u, hoehe: a[2] + (b[2] - a[2]) * u, reife: a[3] + (b[3] - a[3]) * u };
}

// die Reife einer Farbe (sRGB-Zahl): ihr Anteil auf dem Weg von `gruen` nach `reif` (Projektion im sRGB-Würfel, geklemmt 0–1)
function reifeDerFarbe(farbe, gruen, reif) {
    const k = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
    const [f, g, r] = [k(farbe), k(gruen), k(reif)];
    let [zaehler, nenner] = [0, 0];
    for (let j = 0; j < 3; j++) {
        zaehler += (f[j] - g[j]) * (r[j] - g[j]);
        nenner += (r[j] - g[j]) ** 2;
    }
    return Math.max(0, Math.min(1, zaehler / nenner));
}

// DIE ABWEICHUNG eines Stands über ein Spieljahr: `stand(t)` → { hoeheM, reife } (Reife 0–1, gelesen aus der Farbe des Bilds oder des
// Gesetzes), `endM` die Endhöhe der Art. Je Tag von der Saat bis vor die Ernte des Bands |Höhe/End − Band| und |Reife − Band|; das
// Maximum und sein Tag. → { abw, tag, art, hoehe, farbe }
function abweichung(stand, endM, tage = null) {
    let w = { abw: 0, tag: 0, art: "höhe", hoehe: 0, farbe: 0 };
    const E = band().ernteTag;
    for (const t of tage || Array.from({ length: E }, (_, i) => i)) {
        if (!(t >= 0 && t < E)) continue;
        const s = stand(t);
        const b = bandAm(t);
        const dh = s ? Math.abs(s.hoeheM / endM - b.hoehe) : b.hoehe;
        const dr = s ? Math.abs(s.reife - b.reife) : b.reife;
        w.hoehe = Math.max(w.hoehe, dh);
        w.farbe = Math.max(w.farbe, dr);
        if (Math.max(dh, dr) > w.abw) w = Object.assign(w, { abw: Math.max(dh, dr), tag: t, art: dh >= dr ? "höhe" : "farbe" });
    }
    return w;
}

// DIE ABWEICHUNG DES BILDS (Station frucht S2): Proben des gezeichneten Ackers [Tag, Höhe m, Farbe linear [r, g, b]] gegen das Band.
// Die Farbe zählt, wie das Auge sie liest: zurück nach sRGB (die Kennlinie, IEC 61966-2-1) und dort als Anteil auf dem Weg von `gruen`
// nach `reif` (sRGB-Zahlen des Gesetzes) — linear projiziert läse die Mitte der Reife 0,12 zu grün. Proben jenseits der Ernte des
// Bands zählen nicht, ein Tag ohne Halme (vor dem Auflaufen) trägt Höhe 0 und Reife 0. → { abw, tag, art, hoehe, farbe, n }
function abweichungDesBilds(proben, endM, gruen, reif) {
    const srgb = (c) => c.map((v) => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))));
    const zahl = ([a, b, c]) => (a << 16) | (b << 8) | c;
    const am = new Map(proben.map(([t, h, c]) => [t, { hoeheM: h, reife: c ? reifeDerFarbe(zahl(srgb(c)), gruen, reif) : 0 }]));
    const w = abweichung((t) => am.get(t) || null, endM, [...am.keys()]);
    w.n = am.size;
    return w;
}

// SELBSTTEST: das Band selbst weicht 0 ab; dieselbe Kurve 20 Tage früh (ein Acker, der zu früh schosst und gilbt) und eine Kurve ohne
// Reife (grün bis zur Ernte) reißen die Schwelle; 3 Tage spät bleibt im Band
function selbsttest(leise = false) {
    const aus = (verschub, ohneReife) => (t) => {
        const b = bandAm(t - verschub);
        return { hoeheM: 0.9 * b.hoehe, reife: ohneReife ? 0 : b.reife };
    };
    const je = [
        ["das Band", abweichung(aus(0), 0.9).abw, true],
        ["3 Tage spät", abweichung(aus(3), 0.9).abw, true],
        ["20 Tage früh", abweichung(aus(-20), 0.9).abw, false],
        ["grün bis zur Ernte", abweichung(aus(0, true), 0.9).abw, false],
    ];
    const ok = je.every(([, a, gut]) => (a <= SOLL) === gut) && reifeDerFarbe(0x55732e, 0x55732e, 0xc9a456) === 0 && reifeDerFarbe(0xc9a456, 0x55732e, 0xc9a456) === 1;
    if (!leise) for (const [n, a, gut] of je) console.log(`${(a <= SOLL) === gut ? "✅" : "❌"} Selbsttest „${n}“ → Abweichung ${a.toFixed(3)} (Soll ${gut ? "≤" : ">"} ${SOLL})`);
    return { ok, je };
}

if (require.main === module && process.argv.includes("--selftest")) process.exit(selbsttest().ok ? 0 : 1);

module.exports = { SOLL, band, bandAm, reifeDerFarbe, abweichung, abweichungDesBilds, selbsttest };
