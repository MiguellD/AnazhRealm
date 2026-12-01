#!/usr/bin/env node
// worlds/tageslauf/probe.cjs — DIE PRÜFBÜHNE DES BUCHS DES TAGES (tageslauf-core.js, koerper-kern-1 Kopf 2).
//
// Liest das Buch wie sein Leser im Spiel (koerper `_tagesFrei` über `tafel`) und prüft es gegen seine Quellen, unabhängig vom
// Buch abgeschrieben (die Stunden JE KOPF der ATUS-Tafel A-2A — das Buch trägt Anteil und Stunden je Ausübendem; Huberman–Minns
// Table 1 und 3 an ihren Jahren):
//   1. die Gegenwart: Anteil × Stunden je Ausübendem = Stunden je Kopf der Tafel, je Kategorie und Tag-Art (Band ± 0,02 h)
//   2. die Reihen: die Woche und das Jahr der Arbeit an jedem Jahr der Tafel = die Tafel (± 0,05 h)
//   3. das Budget: 24 Stunden je Tag-Art, 12 (Muße) ≥ 0 in jedem Jahr 1760–2000 jeder Region
//   4. das Bild: das Budget je Kopf über die Woche in den Jahren der Reihe (gestapelte Säulen, SVG) — `--bild <pfad>`
// Aufruf: node worlds/tageslauf/probe.cjs [--bild /pfad/budget.svg]   Rückgabe 0 = GRÜN, 1 = ROT (mit dem Täter beim Namen)
/* global process, __dirname */
"use strict";
const path = require("path");
const fs = require("fs");
require(path.join(__dirname, "..", "..", "samen-core.js")); // der Samen-Baum vor jedem Kern (Welle SAMEN)
require(path.join(__dirname, "..", "..", "tageslauf-core.js"));
const B = globalThis.__tageslaufCore;

// ATUS 2025 Table A-2A, Stunden je Kopf ohne den Weg [Werktag, Wochenende und Feiertage] — abgeschrieben aus der Tafel
const JE_KOPF = {
    "01": [9.52, 10.43],
    "02": [1.84, 2.2],
    "03": [0.44, 0.37],
    "04": [0.11, 0.12],
    "05": [3.98, 1.03],
    "06": [0.52, 0.18],
    "07": [0.26, 0.41],
    "08": [0.13, 0.04],
    "09": [0.02, 0.01],
    "11": [1.07, 1.19],
    "12": [4.09, 5.79],
    "13": [0.36, 0.41],
    "14": [0.08, 0.26],
    "15": [0.12, 0.12],
    "16": [0.2, 0.18],
};
// Huberman–Minns 2007: Deutschland, Table 1 (Woche) und Table 3 (Jahr) an ihren Jahren
const HM = [
    { jahr: 1870, woche: 67.6, jahrH: 3284 },
    { jahr: 1913, woche: 57.0, jahrH: 2723 },
    { jahr: 1938, woche: 48.5, jahrH: 2187 },
    { jahr: 1950, woche: 48.2, jahrH: 2372 },
    { jahr: 2000, woche: 40.8, jahrH: 1463 },
];

const rot = [];
const zeile = (s) => process.stdout.write(s + "\n");

// 1. die Gegenwart
for (const k in JE_KOPF)
    for (const a of [0, 1]) {
        const g = B.GEGENWART.kat[k],
            ist = g.anteil[a] * g.h[a],
            soll = JE_KOPF[k][a];
        if (!(Math.abs(ist - soll) <= 0.02))
            rot.push(`Gegenwart ${k} ${a ? "Ruhetag" : "Werktag"}: ${ist.toFixed(3)} h je Kopf ↔ ATUS ${soll}`);
    }
zeile(`1 Gegenwart: ${Object.keys(JE_KOPF).length} Kategorien × 2 Tag-Arten gegen ATUS 2025 A-2A (je Kopf, ± 0,02 h)`);

// 2. die Reihen
for (const q of HM) {
    const A = B.arbeit(q.jahr, "mitteleuropa");
    if (!(Math.abs(A.wocheH - q.woche) <= 0.05)) rot.push(`Woche ${q.jahr}: ${A.wocheH} ↔ HM Table 1 ${q.woche}`);
    if (!(Math.abs(A.jahrH - q.jahrH) <= 0.5)) rot.push(`Jahr ${q.jahr}: ${A.jahrH} ↔ HM Table 3 ${q.jahrH}`);
}
const V = B.arbeit(1800, "england");
if (Math.abs(V.jahrH - 3328) > 0.5) rot.push(`Voth 1800: ${V.jahrH} ↔ 3 328`);
zeile(`2 Reihen: ${HM.length} Jahre Deutschland (Table 1 · 3) und Voth 1800`);

// 2b. der Ruhestand je Land (die Rente des Staats): im Jahr davor keiner, im Jahr des Gesetzes sein Alter
const RENTE = [["mitteleuropa", 1891, 70], ["mitteleuropa", 1916, 65], ["", 1909, 70], ["", 1928, 65], ["mediterran", 1919, 65], ["mediterran", 1939, 60], ["alpin", 1948, 65]]; // prettier-ignore
for (const [r, j, alt] of RENTE) {
    const vor = B.tafel(j - 1, r).ruhestandJ,
        ab = B.tafel(j, r).ruhestandJ;
    if (ab !== alt || vor === alt) rot.push(`Ruhestand ${B.land(r)} ${j}: ${vor} → ${ab} ↔ Gesetz ${alt}`);
}
if (B.tafel(1238, "mediterran").ruhestandJ !== null) rot.push("Ruhestand 1238: ein Jahr ohne Rente des Staats trägt einen Ruhestand");
zeile(`2b Ruhestand: ${RENTE.length} Gesetze in ihrem Jahr (Deutschland 1891 · 1916, England 1909 · 1928, Italien 1919 · 1939, Schweiz 1948), 1238 ohne`); // prettier-ignore

// 3. das Budget
const JAHRE = [1760, 1800, 1830, 1870, 1900, 1913, 1938, 1950, 1970, 2000];
const REGIONEN = ["mitteleuropa", "alpin", "mediterran", "antik", "fernost"];
const tafel = [];
for (const r of REGIONEN)
    for (const j of JAHRE) {
        for (const a of [0, 1]) {
            const b = B.budget(j, r, a);
            const s = Object.values(b).reduce((x, y) => x + y, 0);
            if (!(Math.abs(s - 24) < 1e-9)) rot.push(`Budget ${r} ${j} ${a}: Σ ${s.toFixed(3)} h`);
            if (!(b["12"] > 0)) rot.push(`Budget ${r} ${j} ${a}: keine Muße (12 = ${b["12"]})`);
        }
        const W = B.budgetWoche(j, r);
        tafel.push({ r, j, w: W });
    }
zeile(`3 Budget: ${REGIONEN.length} Regionen × ${JAHRE.length} Jahre, je Tag-Art 24 h, Muße > 0`);
for (const r of ["mitteleuropa", "mediterran"])
    zeile(
        `  ${r}: ` +
            tafel
                .filter((t) => t.r === r)
                .map((t) => `${t.j} Arbeit ${t.w.budget["05"].toFixed(2)} · Muße ${t.w.budget["12"].toFixed(2)} h`)
                .join(" | ")
    );

// 4. das Bild
const i = process.argv.indexOf("--bild");
if (i > 0 && process.argv[i + 1]) {
    const KAT = ["01", "11", "05", "06", "02", "03", "07", "18", "13", "14", "12"];
    const FARBE = ["#5b6b8c", "#c9a227", "#9c4a2f", "#3f7f5f", "#8a7d6b", "#b06a8f", "#6b9bc3", "#999999", "#4caf50", "#7e57c2", "#e0c9a6"]; // prettier-ignore
    const reihe = tafel.filter((t) => t.r === "mitteleuropa");
    const W = 60,
        H = 480,
        k = H / 24;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${reihe.length * W + 140}" height="${H + 60}" font-family="sans-serif" font-size="11">`; // prettier-ignore
    reihe.forEach((t, n) => {
        let y = 20;
        KAT.forEach((c, m) => {
            const h = (t.w.budget[c] || 0) * k;
            s += `<rect x="${n * W + 10}" y="${y.toFixed(1)}" width="${W - 12}" height="${h.toFixed(1)}" fill="${FARBE[m]}"/>`;
            y += h;
        });
        s += `<text x="${n * W + 14}" y="${H + 38}">${t.j}</text>`;
    });
    KAT.forEach((c, m) => {
        s += `<rect x="${reihe.length * W + 20}" y="${20 + m * 18}" width="12" height="12" fill="${FARBE[m]}"/>`;
        s += `<text x="${reihe.length * W + 38}" y="${30 + m * 18}">${c}</text>`;
    });
    s += "</svg>\n";
    fs.writeFileSync(process.argv[i + 1], s);
    zeile(`4 Bild: ${process.argv[i + 1]} (mitteleuropa, Budget je Kopf über die Woche, ${reihe.length} Jahre)`);
}

if (rot.length) {
    zeile("ROT — " + rot.length + ":\n  " + rot.join("\n  "));
    process.exit(1);
}
zeile("GRÜN — das Buch des Tages trägt seine Quellen");
