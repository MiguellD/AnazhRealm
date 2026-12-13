// DER BEWEIS ZAHLENGLEICH (einbauer2 13.12.): der Entwurf artifacts/entwurf/zerfall gegen tetrapoda-core.js ZERFALL â€”
// gleiche Eingabe, gleiche Ausgabe, je Funktion an Stichpunkten; jede Zahl, jedes Typed Array Bit fÃ¼r Bit (Differenz 0).
// node artifacts/entwurf/zerfall/zahlengleich.cjs
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "../../..");
const src = fs.readFileSync(path.join(root, "artifacts/entwurf/zerfall/index.html"), "utf8");
const kern = src.slice(src.indexOf("// KERN-ANFANG"), src.indexOf("// KERN-ENDE"));
const namenKern = [...kern.matchAll(/^(?:function\s+([A-Za-z_]\w*)|const\s+([A-Za-z_]\w*)\s*=)/gm)].map((m) => m[1] || m[2]);
const E = new Function(kern + ";return {" + namenKern.map((n) => n + ":" + n).join(",") + "}")();
require(path.join(root, "tetrapoda-core.js"));
const Z = globalThis.__tetrapodaCore.ZERFALL;

let maxDiff = 0;
function vergleich(a, b, pfad, seen = new Set()) {
    if (typeof a === "function" || typeof b === "function") return; // Closures: ihr Ergebnis wird je Stichpunkt verglichen
    if (typeof a === "number" && typeof b === "number") {
        if (Object.is(a, b)) return;
        const d = Math.abs(a - b);
        maxDiff = Math.max(maxDiff, isNaN(d) ? Infinity : d);
        throw new Error(`${pfad}: ${a} â‰  ${b}`);
    }
    if (ArrayBuffer.isView(a)) {
        if (!ArrayBuffer.isView(b) || a.length !== b.length || a.constructor !== b.constructor) throw new Error(`${pfad}: Typed Array ${a.length} â‰  ${b && b.length}`);
        for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) throw new Error(`${pfad}[${i}]: ${a[i]} â‰  ${b[i]}`);
        return;
    }
    if (a && typeof a === "object") {
        if (seen.has(a)) return;
        seen.add(a);
        const ka = Object.keys(a).filter((k) => !["profil", "gattung", "p"].includes(k)); // die Felder der Gattung sind neu
        for (const k of ka) vergleich(a[k], b[k], pfad + "." + k, seen);
        return;
    }
    if (a !== b) throw new Error(`${pfad}: ${a} â‰  ${b}`);
}
const tief = (x) => (x && typeof x === "object" && !ArrayBuffer.isView(x) ? JSON.parse(JSON.stringify(x, (k, v) => (ArrayBuffer.isView(v) ? Array.from(v) : v))) : x);

// die Stichpunkte: die Szene des Entwurfs und Punkte Ã¼ber Zeit, WÃ¤rme, Masse, Alter, Feuchte, Saat
const basis = E.szene();
const PUNKTE = [
    {},
    { stunden: 0 },
    { stunden: 110 * 24 / 17 },
    { stunden: 650 * 24 / 17 },
    { stunden: 300, temperatur: 25, feuchte: 0.15 },
    { masse: 40, alterWochen: 60, saat: 7 },
    { saat: 99, feuchte: 0.4, tageszeit: 12, kornBoden: 9, kronenHoehe: 20, haarDichte: 60 },
];
const ergebnis = {};
function pruefe(name, f) {
    try {
        f();
        ergebnis[name] = "zahlengleich";
    } catch (e) {
        ergebnis[name] = "ABWEICHUNG " + e.message;
    }
}
const PE = PUNKTE.map((x) => Object.assign({}, basis, x));
const PZ = PE.map((p) => Object.assign({ gattung: "wildschwein" }, p));
const DE = PE.map((p) => E.derive(p)), DZ = PZ.map((p) => Z.derive(p));
const U = [0, 0.004, 0.03, 0.17, 0.38, 0.5, 0.72, 0.85, 0.872, 0.935, 0.99, 1];
const PHI = [0, 0.5, 1.0, 1.57, 2.25, 3.14, 4.5, 6.2];
// Werkzeug
pruefe("klemm", () => [-1, 0.3, 2].forEach((x) => vergleich(E.klemm(x, 0, 1), Z.klemm(x, 0, 1), "klemm")));
pruefe("glatt", () => [-1, 0.3, 0.77, 2].forEach((x) => vergleich(E.glatt(0, 1, x), Z.glatt(0, 1, x), "glatt")));
pruefe("mischen", () => vergleich(E.mischen(2, 5, 0.3), Z.mischen(2, 5, 0.3), "mischen"));
pruefe("norm", () => vergleich(E.norm([1, 2, 3]), Z.norm([1, 2, 3]), "norm"));
pruefe("kreuz", () => vergleich(E.kreuz([1, 2, 3], [3, -1, 2]), Z.kreuz([1, 2, 3], [3, -1, 2]), "kreuz"));
pruefe("skalar", () => vergleich(E.skalar([1, 2, 3], [3, -1, 2]), Z.skalar([1, 2, 3], [3, -1, 2]), "skalar"));
pruefe("zufall", () => { const a = E.zufall(4242), b = Z.zufall(4242); for (let i = 0; i < 1000; i++) vergleich(a(), b(), "zufall"); });
pruefe("streu", () => [[1, 2, 3, 4], [-7, 9, 0, 4242]].forEach((x) => vergleich(E.streu(...x), Z.streu(...x), "streu")));
pruefe("rausch3", () => [[0.3, 1.7, -2.2, 5], [12.5, 0.1, 3, 99]].forEach((x) => vergleich(E.rausch3(...x), Z.rausch3(...x), "rausch3")));
pruefe("fbm3", () => vergleich(E.fbm3(0.3, 1.7, -2.2, 5, 4), Z.fbm3(0.3, 1.7, -2.2, 5, 4), "fbm3"));
pruefe("zellen2", () => [[0.3, 1.7, 5], [-4.2, 8.8, 11]].forEach((x) => vergleich(tief(E.zellen2(...x)), tief(Z.zellen2(...x)), "zellen2")));
pruefe("kurve", () => U.forEach((u) => vergleich(E.kurve(E.PROFIL.u, E.PROFIL.oben, u), Z.kurve(Z.PROFIL.u, Z.PROFIL.oben, u), "kurve")));
pruefe("gamma", () => [0.3, 1.476, 1.952, 4.5].forEach((x) => vergleich(E.gamma(x), Z.gamma(x), "gamma")));
pruefe("szene", () => vergleich(E.szene(), Z.szene(), "szene"));
pruefe("PARAMETER", () => vergleich(E.PARAMETER, Z.PARAMETER.slice(0, E.PARAMETER.length), "PARAMETER"));
for (const k of ["PROFIL", "BEINE", "ORTE", "STUFEN", "STUFEN_ADD", "EI_JE_GELEGE", "SCHLUPF_GS", "T_MIN_FLIEGE", "FRASS_ENDE_GS", "KRUEMEL_D"])
    pruefe(k, () => vergleich(E[k], Z[k], k));
// Gesetze des Leibs
pruefe("derive", () => DE.forEach((d, i) => { vergleich(tief(d), tief(DZ[i]), "derive#" + i); U.forEach((u) => vergleich(d.madenLaenge(300 + u * 1500), DZ[i].madenLaenge(300 + u * 1500), "madenLaenge")); }));
pruefe("steiss", () => U.forEach((u) => vergleich(E.steiss(u), Z.steiss(u), "steiss")));
pruefe("muskel", () => U.forEach((u) => vergleich(E.muskel(u), Z.muskel(u), "muskel")));
pruefe("quer", () => DE.forEach((d, i) => U.forEach((u) => vergleich(tief(E.quer(u, d)), tief(Z.quer(u, DZ[i])), "quer"))));
pruefe("merkmal", () => DE.forEach((d, i) => U.forEach((u) => PHI.forEach((f) => { const qe = tief(E.quer(u, d)), qz = tief(Z.quer(u, DZ[i])); vergleich(tief(E.merkmal(u, f, d, qe)), tief(Z.merkmal(u, f, DZ[i], qz)), "merkmal"); }))));
pruefe("leibPunkt", () => DE.forEach((d, i) => U.forEach((u) => PHI.forEach((f) => vergleich(E.leibPunkt(u, f, d, {}), Z.leibPunkt(u, f, DZ[i], {}), "leibPunkt")))));
pruefe("flaeche", () => DE.forEach((d, i) => U.forEach((u) => PHI.forEach((f) => vergleich(tief(E.flaeche(u, f, d)), tief(Z.flaeche(u, f, DZ[i])), "flaeche")))));
pruefe("beinKette", () => DE.forEach((d, i) => E.BEINE.forEach((b) => vergleich(tief(E.beinKette(b, d)), tief(Z.beinKette(b, DZ[i])), "beinKette"))));
pruefe("fellTon", () => DE.forEach((d, i) => U.forEach((u) => [0, 0.13, 0.4, 0.7, 1].forEach((v) => [0, 1, 2, 3].forEach((r) => vergleich(E.fellTon(u, v, r, d, 0.2), Z.fellTon(u, v, r, DZ[i], 0.2), "fellTon"))))));
// Netz-Werkzeug
pruefe("crPunkt", () => [0, 0.3, 0.77, 1].forEach((t) => vergleich(E.crPunkt([[0, 0, 0], [1, 2, 0], [2, 1, 1], [3, 3, 3]], t), Z.crPunkt([[0, 0, 0], [1, 2, 0], [2, 1, 1], [3, 3, 3]], t), "crPunkt")));
pruefe("netz+punkt+gitter+rohr+ellipsoid+fertig", () => {
    const bau = (K) => { const m = K.netz(); K.rohr(m, [[0, 0, 0], [0.1, 0.05, 0], [0.2, 0.0, 0.03]], [0.02, 0.015, 0.01], 9, 7, (a) => ({ ton: a, stoff: 0, lang: 0.01 }), 0.85); K.ellipsoid(m, [0, 0.1, 0], [0.02, 0, 0], [0, 0.03, 0], [0, 0, 0.01], 6, 8, 0.5, 1); K.punkt(m, [1, 1, 1], [0, 1, 0], 0.3, 2, [1, 0, 0], 0, 0, 0); return K.fertig(m); };
    vergleich(bau(E), bau(Z), "netz");
});
pruefe("matrix+mal", () => { const a = new Float32Array(16), b = new Float32Array(16); E.matrix(a, 0, E.mal([1, 2, 3], 0.5), [0, 1, 0], [0, 0, 1], [4, 5, 6]); Z.matrix(b, 0, Z.mal([1, 2, 3], 0.5), [0, 1, 0], [0, 0, 1], [4, 5, 6]); vergleich(a, b, "matrix"); });
// Schichten
const QQ = [0.22, 0.6];
pruefe("baueLeib", () => DE.forEach((d, i) => QQ.forEach((q) => vergleich(E.baueLeib(d, q), Z.baueLeib(DZ[i], q), "baueLeib"))));
pruefe("baueHaare", () => DE.slice(0, 4).forEach((d, i) => { const le = E.baueLeib(d, 0.3), lz = Z.baueLeib(DZ[i], 0.3); vergleich(E.baueHaare(d, le, 0.3, E.zufall(5)), Z.baueHaare(DZ[i], lz, 0.3, Z.zufall(5)), "baueHaare"); }));
pruefe("eiOrt", () => DE.forEach((d, i) => E.ORTE.forEach((o) => vergleich(tief(E.eiOrt(d, o, 0.003, -0.002)), tief(Z.eiOrt(DZ[i], o, 0.003, -0.002)), "eiOrt"))));
pruefe("baueEier", () => DE.forEach((d, i) => vergleich(E.baueEier(d, 0.5, E.zufall(3)), Z.baueEier(DZ[i], 0.5, Z.zufall(3)), "baueEier")));
pruefe("baueMaden", () => DE.forEach((d, i) => vergleich(E.baueMaden(d, 0.5, E.zufall(3)), Z.baueMaden(DZ[i], 0.5, Z.zufall(3)), "baueMaden")));
pruefe("baueFliegen", () => DE.forEach((d, i) => vergleich(E.baueFliegen(d, 0.5, E.zufall(3)), Z.baueFliegen(DZ[i], 0.5, Z.zufall(3)), "baueFliegen")));
pruefe("segAbst", () => vergleich(E.segAbst(0.1, 0.2, [0, 0, 0], [0.3, 0, 0.1]), Z.segAbst(0.1, 0.2, [0, 0, 0], [0.3, 0, 0.1]), "segAbst"));
pruefe("leibAbstand", () => DE.forEach((d, i) => [[-0.3, 0.1], [0, 0], [0.1, -0.05], [0.4, 0.3]].forEach(([x, z]) => vergleich(E.leibAbstand(x, z, d), Z.leibAbstand(x, z, DZ[i]), "leibAbstand"))));
pruefe("bodenHoehe", () => DE.forEach((d, i) => [[-0.3, 0.1, 0.05], [0, 0, -0.002], [0.4, 0.3, 0.2]].forEach(([x, z, a]) => vergleich(E.bodenHoehe(x, z, d, a), Z.bodenHoehe(x, z, DZ[i], a), "bodenHoehe"))));
pruefe("baueBoden", () => DE.slice(0, 3).forEach((d, i) => vergleich(E.baueBoden(d, 0.15), Z.baueBoden(DZ[i], 0.15), "baueBoden")));
pruefe("baueKruemel", () => DE.slice(0, 3).forEach((d, i) => vergleich(E.baueKruemel(d, 0.3, E.zufall(8)), Z.baueKruemel(DZ[i], 0.3, Z.zufall(8)), "baueKruemel")));
pruefe("baueStreu", () => DE.forEach((d, i) => vergleich(E.baueStreu(d, 0.4, E.zufall(8)), Z.baueStreu(DZ[i], 0.4, Z.zufall(8)), "baueStreu")));
for (const v of ["haarVorlage", "eiVorlage", "madenVorlage", "fliegenVorlage", "fluegelVorlage"]) pruefe(v, () => vergleich(E[v](), Z[v](), v));
pruefe("kruemelVorlage", () => [4242, 7].forEach((s) => vergleich(E.kruemelVorlage(s), Z.kruemelVorlage(s), "kruemelVorlage")));
pruefe("build (Szene, naehe 1050 â€” das Bild)", () => vergleich(E.build(PE[0], 1050), Z.build(PZ[0], 1050), "build"));
pruefe("build (0 Â· 110 Â· 650 ADD, naehe 400)", () => [1, 2, 3].forEach((i) => vergleich(E.build(PE[i], 400), Z.build(PZ[i], 400), "build#" + i)));
pruefe("lehren", () => vergleich(tief(E.lehren(PE[0])), tief(Z.lehren(PZ[0])), "lehren"));
pruefe("lowerBound", () => vergleich(E.lowerBound([1, 2, 4, 8], 3), Z.lowerBound([1, 2, 4, 8], 3), "lowerBound"));
pruefe("steigung", () => vergleich(E.steigung([1, 2, 3], [2, 4.1, 5.9]), Z.steigung([1, 2, 3], [2, 4.1, 5.9]), "steigung"));

const gut = Object.entries(ergebnis).filter(([, v]) => v === "zahlengleich");
for (const [k, v] of Object.entries(ergebnis)) console.log((v === "zahlengleich" ? "  = " : "  âœ— ") + k + (v === "zahlengleich" ? "" : " â€” " + v));
console.log(`\n${gut.length} von ${Object.keys(ergebnis).length} PrÃ¼fungen zahlengleich Â· grÃ¶ÃŸte Differenz ${maxDiff}`);
module.exports = { ergebnis, namenKern };
