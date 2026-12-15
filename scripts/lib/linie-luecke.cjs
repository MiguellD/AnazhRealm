"use strict";
// linie-luecke.cjs — DER FREMDE BLOB UNTER DER LINIE (platz8, A134; Koordinator 15.12. 07:14, der vierte Absturz der Klasse „Tausch gegen
// die Linie“ an der OMEN: platz4s lebender gelaende-core.js stammte von einer Basis VOR den Lava-Köpfen, die Folge spielte Köpfe ein,
// deren Leser `G.lavaStrom` rufen, „G.lavaStrom is not a function“, die Welt lud neu). Die Glied-Prüfung (`tauschLuecke`) fragte nur, was
// die NEUEN Texte nehmen; was ein lebender fremder Blob der Linie schuldig bleibt, sah sie nie. Jetzt (rein): je fremder Blob der Welt
// die Glieder, die seine Datei am Ziel trägt und er nicht (Kern: die Ausfuhr `name: name,`; Buch: `AnazhRealm.<name> =`, Methoden der
// Klasse), gegen die Leser in den Texten des Zugs — ruft einer sie, fällt der fremde Tausch im SELBEN Zug zur Linie, nie die Welt.
// Band: SemVer 2.0.0 §8 (Preston-Werner 2013): ein entferntes öffentliches Glied ist ein Bruch — 0 fehlende gerufene Glieder je Zug.
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
const namen = (n) => WERKBANK_NAMEN[n] || (require("./werkbank-namen-leser.cjs"), WERKBANK_NAMEN[n]); // prettier-ignore — buchGlieder bindet die Werkbank (lande-abnahme)

const KERN = /^[^/\\]+\.m?js$/; // eine Datei der Wurzel ist ein Kern (gelaende-core.js, voxel-worker.js)
const AUSFUHR = /^\s+([A-Za-z_$][\w$]*)\s*:\s*\1\s*,?\s*(?:\/\/.*)?$/gm; // die Ausfuhr eines Kerns: `        lavaStrom: lavaStrom,`

// (rein) Text und Datei → Map Name → Art („K.“ Glied eines Kerns · „AnazhRealm.“ · „this.“ Methode)
function linieGlieder(text, datei) {
    const s = String(text || "");
    if (KERN.test(datei)) return new Map([...s.matchAll(AUSFUHR)].map((m) => [m[1], "K."]));
    return namen("buchGlieder")(s, datei);
}
// (rein) die Zeilen eines Texts, die den Namen über seine Art lesen — im Code, nie in Zeichenkette oder Kommentar
function linieLeser(n, art, text, datei) {
    const re = art === "K." ? new RegExp(`\\b[A-Z][\\w$]*\\.${n}\\b`) : art === "this." ? new RegExp(`\\b(?:this|r|anazhRealm|realm|app|super)\\.${n}\\s*\\(`) : new RegExp(`\\bAnazhRealm\\.${n}\\b(?!\\s*=[^=])`); // prettier-ignore
    const aus = [];
    String(text || "").split("\n").forEach((z, i) => {
        if (/^\s*(\/\/|\*)/.test(z) || !z.includes(n)) return;
        if (re.test(namen("codeDerZeile")(z))) aus.push(`${datei}:${i + 1}`);
    });
    return aus;
}
// (rein) `fremd` [{ datei, autor, blob }] die lebenden fremden Blobs, die der Zug nicht trägt · `ziel(d)` der Text am Ziel · `lebend(blob)`
// der Text des Blobs (null: der Klon kennt ihn nicht) · `zug` Map Datei → Text am Ziel → { faellt: [{ datei, autor, blob, namen }],
// ungelesen: [{ datei, autor, blob }] }. Mutante „nur neu“: nur die Texte des Zugs zählen als Lücke, nie ein fremder Blob (der Stand bis hier)
function linieLuecke(fremd, ziel, lebend, zug, mutante = null) {
    const faellt = [];
    const ungelesen = [];
    if (mutante === "nur neu") return { faellt, ungelesen };
    for (const f of fremd || []) {
        const z = ziel(f.datei);
        if (z == null) continue; // die Linie kennt die Datei nicht: sie schuldet ihr nichts
        const l = lebend(f.blob);
        if (l == null) {
            ungelesen.push(f);
            continue;
        }
        const da = linieGlieder(l, f.datei);
        const namen = [];
        for (const [n, art] of linieGlieder(z, f.datei)) {
            if (da.has(n)) continue;
            const leser = [...(zug || new Map())].filter(([d]) => d !== f.datei).flatMap(([d, t]) => linieLeser(n, art, t, d));
            if (leser.length) namen.push({ n, art, leser });
        }
        if (namen.length) faellt.push({ ...f, namen });
    }
    return { faellt, ungelesen };
}
// (rein) die Zeile, die der Autor des gefallenen Tauschs hört
function linieLueckeZeile(x, kopf) {
    const n = x.namen.slice(0, 3).map((m) => `${m.art === "K." ? "" : m.art}${m.n} (${m.leser.length} Leser: ${m.leser.slice(0, 2).join(" · ")})`).join(", "); // prettier-ignore
    return `an ${x.autor}: dein lebender ${x.datei} (Blob ${String(x.blob).slice(0, 8)}) fehlt die Linie ${String(kopf).slice(0, 10)} — ${n}; die Folge nahm ihn im Zug des Kopfs zur Linie zurück, die Welt fiel nicht. Hol die Linie in deinen Baum und tausche neu`; // prettier-ignore
}
// der Nerv (O(1) am Zug): nach dem Zug trägt kein fremder Blob mehr eine Lücke, die ein Leser des Zugs ruft — sonst die Zeile beim Täter
function linieLueckeHaelt(faellt, zugDateien) {
    const offen = (faellt || []).filter((x) => !(zugDateien || []).includes(x.datei));
    return offen.length ? `NERV linieLueckeHaelt: ${offen.length} fremde Blobs unter der Linie stehen nach dem Zug (${offen.map((x) => `${x.datei} von ${x.autor}`).join(", ")}) (Soll 0) · Täter scripts/lib/werkbank-folge-schritt.cjs folgeSchritt` : null; // prettier-ignore
}
function linieLueckeSelbsttest(mutante = null) {
    const f = [];
    const altK = "(function(){ function a(){} \n    root.G = Object.freeze({\n        a: a,\n    });\n})();\n";
    const neuK = "(function(){ function a(){} function lavaStrom(){} \n    root.G = Object.freeze({\n        a: a,\n        lavaStrom: lavaStrom, // neu\n    });\n})();\n"; // prettier-ignore
    const leserT = "const G = AnazhRealm.Gelaende;\nfunction x(){ return G.lavaStrom(1, 2); }\n// G.lavaStrom im Kommentar\nconst s = \"G.lavaStrom\";\n"; // prettier-ignore
    const texte = { alt: altK, neu: neuK };
    const ziel = (d) => (d === "gelaende-core.js" ? neuK : d === "stamm/feld-leben.js" ? leserT : null);
    const lebend = (b) => (b === "b-alt" ? texte.alt : b === "b-neu" ? texte.neu : null);
    const zug = new Map([["stamm/feld-leben.js", leserT]]);
    // (1) der Fall der OMEN 07:0x: der Blob vor den Lava-Köpfen, der Zug bringt den Leser → er fällt, mit dem einen Leser im Code
    const r1 = linieLuecke([{ datei: "gelaende-core.js", autor: "platz4", blob: "b-alt" }], ziel, lebend, zug, mutante);
    if (r1.faellt.length !== 1 || r1.faellt[0].namen.map((m) => `${m.n}:${m.leser.join("|")}`).join() !== "lavaStrom:stamm/feld-leben.js:2") f.push(`(1) der Blob vor der Linie, dessen Glied der Zug ruft, fällt nicht: ${JSON.stringify(r1)}`); // prettier-ignore
    // (2) der Blob trägt das Glied (seine Basis ist die Linie): still
    if (linieLuecke([{ datei: "gelaende-core.js", autor: "platz4", blob: "b-neu" }], ziel, lebend, zug).faellt.length) f.push("(2) ein Blob, der das Glied trägt, fiel");
    // (3) kein Leser im Zug: still — das neue Glied ohne Rufer ist keine Lücke
    if (linieLuecke([{ datei: "gelaende-core.js", autor: "platz4", blob: "b-alt" }], ziel, lebend, new Map([["stamm/y.js", "const s = \"G.lavaStrom\"; // G.lavaStrom\n"]])).faellt.length) f.push("(3) ein Name nur in Zeichenkette und Kommentar galt als Leser"); // prettier-ignore
    // (4) ein Blob, den der Klon nicht kennt, steht ungelesen beim Namen, nie still
    const r4 = linieLuecke([{ datei: "gelaende-core.js", autor: "platz4", blob: "fremd" }], ziel, lebend, zug);
    if (r4.ungelesen.length !== 1 || r4.faellt.length) f.push(`(4) ein unbekannter Blob: ${JSON.stringify(r4)}`);
    // (5) ein Buch des Stamms: die Methode der Klasse, die der Blob nicht trägt und ein Leser über die Welt ruft
    const buchZ = "class AnazhRealm_X {\n    _alt() {}\n    _neu() {}\n}\n";
    const buchL = "class AnazhRealm_X {\n    _alt() {}\n}\n";
    const r5 = linieLuecke([{ datei: "stamm/x.js", autor: "platz6", blob: "b" }], () => buchZ, () => buchL, new Map([["stamm/z.js", "    f() { return this._neu(); }\n"]])); // prettier-ignore
    if (r5.faellt.length !== 1 || r5.faellt[0].namen[0].n !== "_neu") f.push(`(5) die Methode im Buch: ${JSON.stringify(r5.faellt)}`);
    // (6) der Nerv: still, wenn der Zug die Datei trägt; feuert, wenn sie stehen bliebe
    if (linieLueckeHaelt(r1.faellt, ["gelaende-core.js"]) !== null || !/1 fremde Blobs/.test(linieLueckeHaelt(r1.faellt, []) || "")) f.push("(6) der Nerv linieLueckeHaelt"); // prettier-ignore
    if (!/an platz4: dein lebender gelaende-core\.js .*lavaStrom \(1 Leser/.test(r1.faellt.length ? linieLueckeZeile(r1.faellt[0], "abc") : "")) f.push("(7) die Zeile an den Autor nennt Datei, Glied und Leser nicht"); // prettier-ignore
    return f;
}

Object.assign(WERKBANK_NAMEN, { linieGlieder, linieLeser, linieLuecke, linieLueckeZeile, linieLueckeHaelt, linieLueckeSelbsttest });
module.exports = { linieGlieder, linieLeser, linieLuecke, linieLueckeZeile, linieLueckeHaelt, linieLueckeSelbsttest };
