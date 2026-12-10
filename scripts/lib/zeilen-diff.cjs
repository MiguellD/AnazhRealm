"use strict";
// DER ZEILEN-DIFF IM PROZESS (platz8, Schlange A21): der Diff zweier Fassungen eines Buchs als reine Funktion — bis hier trug ihn je
// Datei ein `git diff -U3`-Prozess (dazu `hash-object -w`), gemessen an der OMEN 10.12.: das Glied „Diff und Leitern“ eines Tauschs mit
// EINER Datei 1,9 s. Quelle: Myers 1986 (Algorithmica 1:251, O(ND)); Geelnard 2017 (bitsnbites.eu): ein Prozess-Start unter Windows
// kostet > 20× Linux — die Frage nach einem Text gehört in den Prozess, der sie stellt.
// `zeilenDiff(alt, neu, name, U)` → der Text im Format von `git diff -U<U>` (Kopf, Hunks mit Kontext); "" ohne Änderung. Zeilen mit
// CRLF zählen wie LF (das `eol=lf` der .gitattributes). Über `ZEILEN_DIFF.grenzeD` Schritten Abstand trägt die Mitte zwischen dem
// gleichen Anfang und dem gleichen Ende EINEN Hunk (jede geänderte Zeile steht darin, gleiche Zeilen der Mitte als - und +) — ein
// gültiger Diff, nur nicht minimal; die Antwort nennt es (`grob`).
const ZEILEN_DIFF = { kontext: 3, grenzeD: 2000 };

const zeilen = (t) => {
    const s = String(t).replace(/\r\n/g, "\n");
    const z = s.split("\n");
    if (z.length && z[z.length - 1] === "") z.pop(); // der Zeilenumbruch am Ende trägt keine Zeile
    return z;
};

// Myers 1986, vorwärts mit Spur: die Schritte von a[a0..a1) nach b[b0..b1) als Liste [typ, i, j] (typ " ", "-", "+"), null über grenzeD
function myers(a, b, a0, a1, b0, b1, grenzeD) {
    const N = a1 - a0, M = b1 - b0; // prettier-ignore
    const MAX = Math.min(N + M, grenzeD);
    const V = new Int32Array(2 * MAX + 3);
    const spur = [];
    let gefunden = -1;
    for (let d = 0; d <= MAX && gefunden < 0; d++) {
        spur.push(V.slice(MAX + 1 - d, MAX + 1 + d + 1));
        for (let k = -d; k <= d; k += 2) {
            const iK = MAX + 1 + k;
            let x = k === -d || (k !== d && V[iK - 1] < V[iK + 1]) ? V[iK + 1] : V[iK - 1] + 1;
            let y = x - k;
            while (x < N && y < M && a[a0 + x] === b[b0 + y]) (x++, y++);
            V[iK] = x;
            if (x >= N && y >= M) {
                gefunden = d;
                break;
            }
        }
    }
    if (gefunden < 0) return null;
    // zurück durch die Spur: je d der Schritt, der auf die Diagonale k führte
    const schritte = [];
    let x = N, y = M; // prettier-ignore
    for (let d = gefunden; d > 0; d--) {
        const Vd = spur[d]; // V vor dem Schritt d, Index k + d
        const k = x - y;
        const v = (kk) => Vd[kk + d];
        const hoch = k === -d || (k !== d && v(k - 1) < v(k + 1));
        const kV = hoch ? k + 1 : k - 1;
        const xV = v(kV), yV = xV - kV; // prettier-ignore
        while (x > (hoch ? xV : xV + 1) && y > (hoch ? yV + 1 : yV)) schritte.push([" ", a0 + --x, b0 + --y]);
        if (hoch) schritte.push(["+", a0 + x, b0 + --y]);
        else schritte.push(["-", a0 + --x, b0 + y]);
    }
    while (x > 0 && y > 0) schritte.push([" ", a0 + --x, b0 + --y]);
    return schritte.reverse();
}

function zeilenDiff(altT, neuT, name = "datei", U = ZEILEN_DIFF.kontext, grenzeD = ZEILEN_DIFF.grenzeD) {
    const a = zeilen(altT), b = zeilen(neuT); // prettier-ignore
    let s = 0;
    while (s < a.length && s < b.length && a[s] === b[s]) s++;
    let ea = a.length, eb = b.length; // prettier-ignore
    while (ea > s && eb > s && a[ea - 1] === b[eb - 1]) (ea--, eb--);
    if (s === ea && s === eb) return "";
    let mitte = myers(a, b, s, ea, s, eb, grenzeD);
    const grob = !mitte;
    if (grob) mitte = [...Array.from({ length: ea - s }, (_, i) => ["-", s + i, s]), ...Array.from({ length: eb - s }, (_, j) => ["+", ea, s + j])];
    // die Schritte über die ganze Datei: gleicher Anfang · Mitte · gleiches Ende
    const ops = [];
    for (let i = 0; i < s; i++) ops.push([" ", i, i]);
    for (const o of mitte) ops.push(o);
    for (let i = ea, j = eb; i < a.length; i++, j++) ops.push([" ", i, j]);
    // die Hunks: jede Änderung mit U Zeilen Kontext, zwei Änderungen mit ≤ 2U gleichen Zeilen dazwischen in EINEM Hunk
    const aus = [`diff --git a/${name} b/${name}`, `--- a/${name}`, `+++ b/${name}`];
    let plus = 0, minus = 0; // prettier-ignore
    for (let p = 0; p < ops.length; ) {
        while (p < ops.length && ops[p][0] === " ") p++;
        if (p >= ops.length) break;
        let von = Math.max(0, p - U);
        while (von > 0 && ops[von - 1][0] !== " ") von--;
        let bis = p;
        for (;;) {
            while (bis < ops.length && ops[bis][0] !== " ") bis++;
            let g = bis;
            while (g < ops.length && ops[g][0] === " ") g++;
            if (g < ops.length && g - bis <= 2 * U) bis = g;
            else {
                bis = Math.min(ops.length, bis + U);
                break;
            }
        }
        const h = ops.slice(von, bis);
        const nA = h.filter((o) => o[0] !== "+").length, nB = h.filter((o) => o[0] !== "-").length; // prettier-ignore
        const a1 = nA ? h.find((o) => o[0] !== "+")[1] + 1 : h[0][1], b1 = nB ? h.find((o) => o[0] !== "-")[2] + 1 : h[0][2]; // prettier-ignore
        aus.push(`@@ -${a1}${nA === 1 ? "" : "," + nA} +${b1}${nB === 1 ? "" : "," + nB} @@`);
        for (const [t, i, j] of h) {
            aus.push(t + (t === "+" ? b[j] : a[i]));
            if (t === "+") plus++;
            if (t === "-") minus++;
        }
        p = bis;
    }
    const text = aus.join("\n") + "\n";
    zeilenDiffNerv({ name, altZ: a.length, neuZ: b.length, plus, minus, grob });
    return text;
}

// DER NERV (Ratsche, O(1) auf Werten, die der Diff ohnehin zählt): die Zeilen danach minus davor sind genau die Plus- minus die
// Minus-Zeilen der Hunks (Myers 1986: ein Edit-Skript bildet a auf b ab) — reißt es, steht der Bruch mit Datei und beiden Zahlen
// auf stderr (die Werkbank nennt ihn in der Antwort des Griffs), still bis dahin. → null | der Text des Bruchs
const zeilenDiffBrueche = [];
function zeilenDiffNerv({ name, altZ, neuZ, plus, minus, grob }) {
    if (neuZ - altZ === plus - minus) return null;
    const t = `NERV zeilenDiff ${name}: ${altZ} → ${neuZ} Zeilen, die Hunks tragen +${plus} −${minus} (Schwelle: Δ Zeilen = plus − minus, Myers 1986)${grob ? " · grob" : ""} — Täter scripts/lib/zeilen-diff.cjs`; // prettier-ignore
    zeilenDiffBrueche.push(t);
    process.stderr.write(t + "\n");
    return t;
}

// DER SELBSTTEST (Fall und Mutante): kleine Änderungen tragen genau ihre Zeilen samt Kontext; zwei ferne Änderungen sind zwei Hunks,
// zwei nahe einer; gleiche Texte "" ; CRLF gleich LF; über der Grenze ein grober Hunk, der jede geänderte Zeile trägt; der Nerv feuert
// an einer gefälschten Zählung und schweigt ohne Bruch. → [Fehler]
function selbsttest() {
    const f = [];
    const z = (n, map = {}) => Array.from({ length: n }, (_, i) => (i in map ? map[i] : `zeile ${i}`)).join("\n") + "\n";
    const plusMinus = (t) => [t.split("\n").filter((l) => /^\+(?!\+\+)/.test(l)).length, t.split("\n").filter((l) => /^-(?!--)/.test(l)).length]; // prettier-ignore
    if (zeilenDiff(z(50), z(50)) !== "") f.push("gleiche Texte tragen einen Diff");
    if (zeilenDiff(z(50), z(50).replace(/\n/g, "\r\n")) !== "") f.push("CRLF zählt anders als LF");
    const eins = zeilenDiff(z(50), z(50, { 20: "neu zwanzig" }), "x.js");
    if (!/^@@ -18,7 \+18,7 @@$/m.test(eins)) f.push(`eine Zeile: der Kopf des Hunks ist nicht -18,7 +18,7 (${eins.split("\n")[3]})`);
    if (!/^-zeile 20$/m.test(eins) || !/^\+neu zwanzig$/m.test(eins) || !/^ zeile 17$/m.test(eins) || /^ zeile 16$/m.test(eins)) f.push("eine Zeile: Änderung oder Kontext falsch"); // prettier-ignore
    const zwei = zeilenDiff(z(100), z(100, { 10: "a", 80: "b" }));
    if ((zwei.match(/^@@/gm) || []).length !== 2) f.push("zwei ferne Änderungen sind nicht zwei Hunks");
    const nah = zeilenDiff(z(100), z(100, { 10: "a", 15: "b" }));
    if ((nah.match(/^@@/gm) || []).length !== 1) f.push("zwei nahe Änderungen sind nicht ein Hunk");
    const rein = zeilenDiff(z(30), z(30).replace("zeile 12\n", "zeile 12\nneu eingefügt\n"));
    if (JSON.stringify(plusMinus(rein)) !== "[1,0]" || !/^\+neu eingefügt$/m.test(rein)) f.push("eine eingefügte Zeile ist nicht +1 −0");
    const weg = zeilenDiff(z(30), z(30).replace("zeile 5\n", ""));
    if (JSON.stringify(plusMinus(weg)) !== "[0,1]") f.push("eine gelöschte Zeile ist nicht +0 −1");
    const grob = zeilenDiff(z(40), z(40, { 5: "x", 9: "y", 30: "w" }), "g.js", 3, 2);
    if (!/^\+x$/m.test(grob) || !/^\+w$/m.test(grob) || (grob.match(/^@@/gm) || []).length !== 1) f.push("über der Grenze fehlt eine geänderte Zeile oder der eine Hunk");
    // die Mutante: eine gefälschte Zählung feuert den Nerv, die echte schweigt
    const vor = zeilenDiffBrueche.length;
    const leise = process.stderr.write;
    process.stderr.write = () => true;
    try {
        if (zeilenDiffNerv({ name: "mutante", altZ: 10, neuZ: 11, plus: 1, minus: 1, grob: false }) === null) f.push("der Nerv schweigt am Bruch");
        if (zeilenDiffNerv({ name: "fall", altZ: 10, neuZ: 11, plus: 2, minus: 1, grob: false }) !== null) f.push("der Nerv feuert ohne Bruch");
    } finally {
        process.stderr.write = leise;
        zeilenDiffBrueche.length = vor;
    }
    return f;
}

module.exports = { ZEILEN_DIFF, zeilenDiff, zeilenDiffNerv, zeilenDiffBrueche, selbsttest };

if (require.main === module) {
    const t0 = Date.now();
    const f = selbsttest();
    console.log(f.length ? `zeilen-diff ROT: ${f.join(" · ")}` : `zeilen-diff GRÜN: 10 Fälle und die Mutante des Nervs (${Date.now() - t0} ms)`);
    process.exitCode = f.length ? 1 : 0;
}
