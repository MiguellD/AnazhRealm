// DER BEWEIS ZAHLENGLEICH (einbauer3 13.12.): der Entwurf artifacts/entwurf/dichte gegen den Kern (phyto-wald.js DICHTE, gelesen
// über __phytoCore) — gleiche Eingabe, gleiche Ausgabe, je Funktion an Stichpunkten; jede Zahl, jedes Typed Array Bit für Bit
// (Differenz 0). Dazu: der Bestand der Welt (`bestandBaeume`, den planForestCell pflanzt) liegt Baum für Baum auf dem des Entwurfs.
// node artifacts/entwurf/dichte/zahlengleich.cjs
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "../../..");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const kern = src.slice(src.indexOf("// KERN-ANFANG"), src.indexOf("// KERN-ENDE"));
const namenKern = [...kern.matchAll(/^(?:function\s+([A-Za-z_]\w*)|const\s+([A-Za-z_]\w*)\s*=)/gm)].map((m) => m[1] || m[2]);
const E = new Function(kern + ";return {" + namenKern.map((n) => n + ":" + n).join(",") + "}")();
for (const f of ["samen-core.js", "planet-core.js", "phyto-blatt.js", "phyto-geruest.js", "phyto-wald.js", "phyto-wetter.js", "phyto-karte.js", "phyto-budget.js", "phyto-jahr.js", "phyto-core.js"])
    require(path.join(root, f));
const C = globalThis.__phytoCore;
const K = C.DICHTE;

let maxDiff = 0;
function vergleich(a, b, pfad, seen = new Set()) {
    if (typeof a === "function" || typeof b === "function") return; // Closures: ihr Ergebnis wird je Stichpunkt verglichen
    if (typeof a === "number" && typeof b === "number") {
        if (Object.is(a, b)) return;
        maxDiff = Math.max(maxDiff, Math.abs(a - b) || Infinity);
        throw new Error(`${pfad}: ${a} ≠ ${b}`);
    }
    if (ArrayBuffer.isView(a)) {
        if (!ArrayBuffer.isView(b) || a.length !== b.length || a.constructor !== b.constructor) throw new Error(`${pfad}: Typed Array ${a.length} ≠ ${b && b.length}`);
        for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) throw new Error(`${pfad}[${i}]: ${a[i]} ≠ ${b[i]}`);
        return;
    }
    if (a && typeof a === "object") {
        if (seen.has(a)) return;
        seen.add(a);
        if (!b || typeof b !== "object") throw new Error(`${pfad}: Objekt ≠ ${b}`);
        const ka = Object.keys(a), kb = Object.keys(b);
        if (ka.length !== kb.length) throw new Error(`${pfad}: Schlüssel ${ka.length} ≠ ${kb.length}`);
        for (const k of ka) vergleich(a[k], b[k], pfad + "." + k, seen);
        return;
    }
    if (a !== b) throw new Error(`${pfad}: ${a} ≠ ${b}`);
}
const ergebnis = {};
function pruefe(name, f) {
    try {
        f();
        ergebnis[name] = "zahlengleich";
    } catch (e) {
        ergebnis[name] = "ABWEICHUNG " + e.message;
    }
}
// die Stichpunkte: die Szene des Entwurfs und Punkte über Art, Dichte, Alter (dMax), Jahr, Totholz, Saat, Sonne
const S = E.standard();
const PUNKTE = [
    {},
    { saat: 7, seite: 120 },
    { art: "eiche", sdiRel: 0.55, seite: 100, doy: 200 },
    { art: "fichte", sdiRel: 0.9, qFaktor: 1.5, huteBaeume: 0, seite: 90, totholz: 40, sonnenHoehe: 50 },
    { art: "kiefer", sdiRel: 0.4, dMax: 70, dHute: 60, seite: 80, doy: 120, sichtweite: 3 },
    { saat: 99, totholz: 400, sdiRel: 0.3, seite: 100, sonnenAzimut: 120, bewoelkung: 0.2 },
];
const P = PUNKTE.map((x) => Object.assign({}, S, x));
const X = [-3.7, 0, 0.31, 1.5, 12.25, 77.7];
const A = Object.keys(E.ARTEN);
pruefe("ARTEN", () => vergleich(E.ARTEN, K.ARTEN, "ARTEN"));
pruefe("PARAMETER", () => vergleich(E.PARAMETER, K.PARAMETER, "PARAMETER"));
pruefe("standard", () => vergleich(E.standard(), K.standard(), "standard"));
pruefe("zufall", () => [0, 1180494, 4242, 4294967295].forEach((s) => { const a = E.zufall(s), b = K.zufall(s); for (let i = 0; i < 1000; i++) vergleich(a(), b(), "zufall"); }));
pruefe("gauss", () => { const a = E.zufall(5), b = K.zufall(5); for (let i = 0; i < 500; i++) vergleich(E.gauss(a), K.gauss(b), "gauss"); });
pruefe("hash2", () => X.forEach((x, i) => vergleich(E.hash2(i * 7 - 3, Math.round(x), 11), K.hash2(i * 7 - 3, Math.round(x), 11), "hash2")));
pruefe("rauschen", () => X.forEach((x) => X.forEach((z) => vergleich(E.rauschen(x, z, 9), K.rauschen(x, z, 9), "rauschen"))));
pruefe("fbm", () => X.forEach((x) => X.forEach((z) => vergleich(E.fbm(x, z, 3, 4), K.fbm(x, z, 3, 4), "fbm"))));
pruefe("naeslundHoehe", () => A.forEach((a) => [2, 7, 30, 82, 128, 250].forEach((D) => vergleich(E.naeslundHoehe(D, E.ARTEN[a]), K.naeslundHoehe(D, K.ARTEN[a]), "naeslundHoehe"))));
pruefe("kronenRadius", () => A.forEach((a) => [2, 7, 30, 82, 128, 250].forEach((D) => vergleich(E.kronenRadius(D, E.ARTEN[a]), K.kronenRadius(D, K.ARTEN[a]), "kronenRadius"))));
pruefe("sdiSumme", () => vergleich(E.sdiSumme([100, 50, 20], [10, 30, 60], 1.789), K.sdiSumme([100, 50, 20], [10, 30, 60], 1.789), "sdiSumme"));
pruefe("lueckenWahrscheinlichkeit", () => [0.01, 0.3, 0.9].forEach((s) => vergleich(E.lueckenWahrscheinlichkeit(6.2, 0.6, s), K.lueckenWahrscheinlichkeit(6.2, 0.6, s), "luecken")));
pruefe("bestandesLai", () => A.forEach((a) => [0.1, 0.72, 1].forEach((s) => vergleich(E.bestandesLai(s, E.ARTEN[a]), K.bestandesLai(s, K.ARTEN[a]), "lai"))));
pruefe("verfaerbung", () => A.forEach((a) => [1, 200, 287, 300, 365].forEach((d) => vergleich(E.verfaerbung(d, E.ARTEN[a]), K.verfaerbung(d, K.ARTEN[a]), "verfaerbung"))));
const DE = P.map((p) => E.derive(p)), DK = P.map((p) => K.derive(p));
pruefe("derive", () => DE.forEach((d, i) => vergleich(d, DK[i], "derive#" + i)));
const BE = P.map((p, i) => E.bestand(p, DE[i])), BK = P.map((p, i) => K.bestand(p, DK[i]));
pruefe("bestand", () => BE.forEach((b, i) => vergleich(b, BK[i], "bestand#" + i)));
pruefe("gelaende", () => P.forEach((p, i) => { const he = E.gelaende(p, BE[i]), hk = K.gelaende(p, BK[i]); for (const x of X) for (const z of X) vergleich(he(x, z), hk(x, z), "gelaende#" + i); }));
pruefe("Puffer", () => { const a = new E.Puffer(Float32Array, 2), b = new K.Puffer(Float32Array, 2); for (let i = 0; i < 50; i++) (a.p2(i, -i), b.p2(i, -i), a.p3(1, 2, i), b.p3(1, 2, i), a.p4(i, i, 3, 4), b.p4(i, i, 3, 4)); vergleich(a.fertig(), b.fertig(), "Puffer"); });
const V = [[1, 2, 3], [0, 1, 0], [-0.3, 0.2, 0.9]];
pruefe("norm", () => V.forEach((v) => vergleich(E.norm(v), K.norm(v), "norm")));
pruefe("kreuz", () => V.forEach((v) => vergleich(E.kreuz(v, V[2]), K.kreuz(v, V[2]), "kreuz")));
pruefe("punkt", () => V.forEach((v) => vergleich(E.punkt(v, V[0]), K.punkt(v, V[0]), "punkt")));
pruefe("senkrecht", () => V.forEach((v) => vergleich(E.senkrecht(E.norm(v)), K.senkrecht(K.norm(v)), "senkrecht")));
pruefe("drehe", () => V.forEach((v) => [0, 0.7, 3].forEach((w) => vergleich(E.drehe(v, E.norm(V[2]), w), K.drehe(v, K.norm(V[2]), w), "drehe"))));
pruefe("roehre", () => { const g = () => ({ pos: new E.Puffer(Float32Array), nor: new E.Puffer(Float32Array), uv: new E.Puffer(Float32Array), holz: new E.Puffer(Float32Array), idx: new E.Puffer(Uint32Array), dreiecke: 0 }); const a = g(), b = g(); const pts = [[0, 0, 0], [0.1, 1, 0], [0.3, 2, 0.2], [0.2, 3, 0.4]], rad = [0.3, 0.25, 0.2, 0.1]; E.roehre(a, pts, rad, 9, [0, 0.5, 0, 0], (i, th, y) => 1 + 0.1 * Math.sin(th * 5 + y)); K.roehre(b, pts, rad, 9, [0, 0.5, 0, 0], (i, th, y) => 1 + 0.1 * Math.sin(th * 5 + y)); vergleich(a, b, "roehre"); });
pruefe("huelle+abstandZurHuelle", () => BE.forEach((st, i) => st.baeume.slice(0, 30).forEach((b, j) => { const a = DE[i].art, he = E.huelle(b, a), hk = K.huelle(BK[i].baeume[j], DK[i].art); for (const y of [b.hcb, b.h * 0.7, b.h]) vergleich(he(b.x + 0.5, y, b.z), hk(b.x + 0.5, y, b.z), "huelle"); vergleich(E.abstandZurHuelle(he, [b.x, b.h * 0.7, b.z], [1, 0, 0], 20), K.abstandZurHuelle(hk, [b.x, b.h * 0.7, b.z], [1, 0, 0], 20), "abstand"); })));
pruefe("triebGeometrie", () => A.forEach((a) => [true, false].forEach((d) => vergleich(E.triebGeometrie(E.ARTEN[a], d), K.triebGeometrie(K.ARTEN[a], d), "trieb"))));
pruefe("streuGeometrie", () => A.forEach((a) => vergleich(E.streuGeometrie(E.ARTEN[a]), K.streuGeometrie(K.ARTEN[a]), "streu")));
pruefe("blick", () => P.forEach((p, i) => { if (!BE[i].baeume.some((b) => b.offen && !b.tot)) return; vergleich(E.blick(p, BE[i], DE[i], E.gelaende(p, BE[i])), K.blick(p, BK[i], DK[i], K.gelaende(p, BK[i])), "blick#" + i); }));
// der Baum und das Bild: build der Szene im Schirm des Entwurfs (1280 × 960) — darin baum/achse jedes sichtbaren Baums
const ohneH = (w) => Object.assign({}, w, { H: null });
pruefe("build+baum (Szene, 1280×960 — das Bild)", () => vergleich(ohneH(E.build(P[0], { breite: 1280, hoehe: 960 })), ohneH(K.build(P[0], { breite: 1280, hoehe: 960 })), "build"));
pruefe("build+baum (Saat 7 · Eiche, 640×480)", () => [1, 2].forEach((i) => vergleich(ohneH(E.build(P[i], { breite: 640, hoehe: 480 })), ohneH(K.build(P[i], { breite: 640, hoehe: 480 })), "build#" + i)));
pruefe("lehren", () => vergleich(E.lehren(P[0]), K.lehren(P[0]), "lehren"));
// EINE Quelle: der Bestand der Welt (bestandBaeume über bestandDichte, die Kachel von 48 m) liegt Baum für Baum auf dem Entwurf
pruefe("bestandBaeume (Welt) ↔ Entwurf bestand", () => {
    const pw = C.BESTAND_DICHTE.altbestand, d = C.bestandDichte(pw);
    for (const s of [1, 4242, 99991]) {
        const welt = C.bestandBaeume(pw, d, 48, s);
        const pe = Object.assign(E.standard(), pw, { seite: 48, saat: s }), de = E.derive(pe);
        const ent = E.bestand(pe, de).baeume;
        if (welt.length !== ent.length) throw new Error(`Saat ${s}: ${welt.length} ≠ ${ent.length} Bäume`);
        welt.forEach((b, i) => ["x", "z", "D", "h", "rk", "hcb", "offen", "saat"].forEach((k) => vergleich(b[k], ent[i][k], `Saat ${s} Baum ${i}.${k}`)));
    }
});
pruefe("dichteParameter (Welt-Eingänge der Szene → Entwurf)", () => {
    const N = E.derive(S).N;
    const p = C.dichteParameter({ saat: 0, ort: { x: 0, z: 0 }, bestandstyp: "altbestand", art: "buche", alter: 180, stammzahl: N, boden: { feuchte: (2 - 0.55) / 1.7 }, hang: { neigung: 0, richtung: 0 }, jahr: (287 - 1 - 79) / 365 + 1e-9, sonne: { hoehe: 31, azimut: 196 }, bewoelkung: 0.72 });
    const d = E.derive(Object.assign({}, p)), d0 = E.derive(S);
    if (Math.abs(d.N - d0.N) > 1e-3 || Math.abs(p.sdiRel - 0.72) > 1e-5 || p.doy !== 287 || Math.abs(p.dMax - 128) > 1e-6) throw new Error(`Szene ↔ Welt: N ${d.N} ↔ ${d0.N}, sdiRel ${p.sdiRel}, doy ${p.doy}, dMax ${p.dMax}`);
    let laut = 0;
    for (const weg of ["saat", "ort", "bestandstyp", "art", "alter", "stammzahl", "boden", "hang", "jahr", "sonne", "bewoelkung"]) { const w = { saat: 1, ort: { x: 0, z: 0 }, bestandstyp: "altbestand", art: "buche", alter: 180, stammzahl: N, boden: { feuchte: 0.5 }, hang: { neigung: 0, richtung: 0 }, jahr: 0.6, sonne: { hoehe: 31, azimut: 196 }, bewoelkung: 0.7 }; delete w[weg]; try { C.dichteParameter(w); } catch (e) { if (e.message.includes(weg)) laut++; } }
    if (laut !== 11) throw new Error(`nur ${laut} von 11 fehlenden Eingängen brechen laut mit ihrem Namen`);
});
pruefe("Nerv des Pflanz-Loses (pflanzLosHaelt) und die Kante der Kachel", () => {
    const still = [C.pflanzLosHaelt(120, 120, 6, true), C.pflanzLosHaelt(120, 130, 6, true), C.pflanzLosHaelt(120, 120, 0, false)];
    const feuert = [C.pflanzLosHaelt(120, 120, 0, true), C.pflanzLosHaelt(120, 90, 6, true)];
    if (still.some(Boolean) || !feuert.every((g) => g && g.includes("_pflanzGang"))) throw new Error(`still ${still} · feuert ${feuert}`);
    const K = C.bestandKachel(3, -2, 7).baeume, E0 = C.BESTAND_KACHEL;
    if (E0 !== 48 || K.some((b) => Math.floor(b.x / E0) !== 3 || Math.floor(b.z / E0) !== -2)) throw new Error(`ein Baum der Kachel 3,-2 liegt außerhalb ihrer Kante ${E0}`);
});

const gut = Object.entries(ergebnis).filter(([, v]) => v === "zahlengleich");
for (const [k, v] of Object.entries(ergebnis)) console.log((v === "zahlengleich" ? "  = " : "  ✗ ") + k + (v === "zahlengleich" ? "" : " — " + v));
console.log(`\n${gut.length} von ${Object.keys(ergebnis).length} Prüfungen zahlengleich · größte Differenz ${maxDiff} · Kern-Namen ${namenKern.length}`);
module.exports = { ergebnis, namenKern };
