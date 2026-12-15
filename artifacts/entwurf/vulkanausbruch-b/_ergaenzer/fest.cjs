// Die Überschreibung schreibt ins Gedächtnis des Kerns (DMEMO, 64 Plätze). Prüfstein: WELT.KERN gibt für denselben Satz dasselbe,
// gleich in welcher Reihenfolge gerufen und gleich, ob das Gedächtnis dazwischen geleert wurde.
const fs = require("fs");
const s = fs.readFileSync(process.argv[2], "utf8");
const cut = (a, e) => s.slice(s.indexOf(a), s.indexOf(e) + e.length);
const lade = () => new Function(cut("// KERN-ANFANG", "// KERN-ENDE") + "\n" + cut("// WELT-ANFANG", "// WELT-ENDE") + "\n; return { KERN, WELT };")();
const saetze = [];
const arten = ["bogen", "hotspot", "ruecken", "trapp"];
for (let i = 0; i < 200; i++) saetze.push({ art: arten[i % 4], id: 1000 + i * 7919, alterMa: i % 4 === 1 ? (i * 0.41) % 84 : 0, hoeheKm: -5 + (i % 11), g: 9.81, regenMm: (i * 37) % 4000 });
const orte = [[0, 0], [200, 0], [900, 300], [2500, -400], [7000, 1500], [20000, 0]];
const lauf = (M, folge) => {
    const r = new Array(saetze.length);
    for (const i of folge) {
        const p = M.WELT.bindung(saetze[i]), d = M.WELT.KERN.derive(p), o = new Float32Array(4), v = [d.H, d.R, d.Rcal, d.Lstrom];
        for (const [x, z] of orte) { M.WELT.KERN.feld(p, x, z, o); v.push(o[0], o[1], o[2], o[3]); }
        r[i] = v.map((x) => +x).join(",");
    }
    return r;
};
const vor = saetze.map((_, i) => i), rueck = vor.slice().reverse();
const A = lauf(lade(), vor), B = lauf(lade(), rueck);
const M = lade(); const C1 = lauf(M, vor), C2 = lauf(M, rueck);   // dieselbe Instanz zweimal: Gedächtnis voll, geleert, wieder gefüllt
// roh zuerst, dann Welt: liest KERN roh den Satz vor der Korrektur, darf WELT.KERN danach nicht roh bleiben — und umgekehrt
const N = lade(); let rohDanachGleichWelt = 0, rohVerfaelscht = 0;
for (let i = 0; i < 40; i++) {
    const p = N.WELT.bindung(saetze[i]); const roh1 = N.KERN.derive(p).H; const o = new Float32Array(4);
    N.KERN.feld(p, 300, 0, o); const fRohVor = o[0];
    N.WELT.KERN.feld(p, 300, 0, o); const fWelt = o[0];
    N.KERN.feld(p, 300, 0, o); const fRohNach = o[0];
    if (fRohVor !== fRohNach) rohVerfaelscht++;
    if (fRohNach === fWelt) rohDanachGleichWelt++;
}
const ungleich = (X, Y) => X.filter((x, i) => x !== Y[i]).length;
console.log(`200 Sätze × 6 Orte · vorwärts ↔ rückwärts (frische Instanz) ungleich ${ungleich(A, B)} · dieselbe Instanz 1. ↔ 2. Lauf ungleich ${ungleich(C1, C2)} · frisch ↔ gebraucht ungleich ${ungleich(A, C2)}`);
console.log(`roher KERN.feld desselben Satzes ändert sein Ergebnis, nachdem WELT.KERN lief: ${rohVerfaelscht} von 40 Sätzen`);
const p0 = lade().WELT.bindung(saetze[1]); console.log("bindung(hotspot) trägt: " + Object.keys(p0).filter((k) => /^welt/.test(k)).map((k) => k + "=" + (+p0[k]).toFixed(1)).join(" · "));
