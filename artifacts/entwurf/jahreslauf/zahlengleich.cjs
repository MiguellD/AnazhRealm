// DER BEWEIS ZAHLENGLEICH (einbauer4 13.12.): der Entwurf artifacts/entwurf/jahreslauf gegen phyto-jahr.js JAHRESLAUF — gleiche
// Eingabe, gleiche Ausgabe, je Funktion an Stichpunkten über die Uhr (Spätwinter · Ausaperung · Blüte · Herbst), Saat, Breite und
// Luft; jede Zahl, jedes Typed Array Bit für Bit (Differenz 0). Dazu die Bühne: jede Funktion der BÜHNE des Entwurfs steht Zeichen
// für Zeichen in worlds/terrain/tal.js (TSL-Knoten sind Text, ihr Beweis ist der Text).
// node artifacts/entwurf/jahreslauf/zahlengleich.cjs
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "../../..");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const kern = src.slice(src.indexOf("// KERN-ANFANG"), src.indexOf("// KERN-ENDE")).replace(/^if \(typeof module.*$/m, "");
const namenKern = [...kern.matchAll(/^(?:function\s+([A-Za-z_]\w*)|const\s+([A-Za-z_]\w*)\s*=)/gm)].map((m) => m[1] || m[2]);
const E = new Function(kern + ";return {" + namenKern.map((n) => n + ":" + n).join(",") + "}")();
const man = require(path.join(root, "cores.manifest.json"));
const phyto = (man.cores || man).find((c) => c.id === "phyto");
for (const s of ["samen-core.js", ...phyto.scripts.slice(0, phyto.scripts.indexOf("phyto-core.js") + 1)]) require(path.join(root, s)); // die Familien bis zur Naht (ohne three)
const PC = globalThis.__phytoCore, Z = PC.JAHRESLAUF;

let maxDiff = 0;
function vergleich(a, b, pfad, seen = new Set()) {
    if (typeof a === "function" || typeof b === "function") return; // Closures: ihr Ergebnis wird je Stichpunkt verglichen
    if (typeof a === "number" && typeof b === "number") {
        if (Object.is(a, b)) return;
        const d = Math.abs(a - b);
        maxDiff = Math.max(maxDiff, isNaN(d) ? Infinity : d);
        throw new Error(`${pfad}: ${a} ≠ ${b}`);
    }
    if (ArrayBuffer.isView(a)) {
        if (!ArrayBuffer.isView(b) || a.length !== b.length || a.constructor.name !== b.constructor.name) throw new Error(`${pfad}: Typed Array ${a.length} ≠ ${b && b.length}`);
        for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) throw new Error(`${pfad}[${i}]: ${a[i]} ≠ ${b[i]}`);
        return;
    }
    if (a && typeof a === "object") {
        if (seen.has(a)) return;
        seen.add(a);
        const ka = Object.keys(a), kb = Object.keys(b || {});
        if (ka.length !== kb.length) throw new Error(`${pfad}: Schlüssel ${ka.join(",")} ≠ ${kb.join(",")}`);
        for (const k of ka) vergleich(a[k], b[k], pfad + "." + k, seen);
        return;
    }
    if (a !== b) throw new Error(`${pfad}: ${a} ≠ ${b}`);
}
const ergebnis = {};
function pruefe(name, f) {
    try { f(); ergebnis[name] = "zahlengleich"; } catch (e) { ergebnis[name] = "ABWEICHUNG " + e.message; }
}
// die Stichpunkte: die Szene (10. Aug. 16:24) und die vier Punkte der Uhr, dazu Saat, Breite, Luft, Klima
const PUNKTE = [{}, { tag: 75, stunde: 13 }, { tag: 188, stunde: 10 }, { tag: 222 }, { tag: 285, stunde: 15 },
    { saat: 7, breite: 60, sichtweite: 30 }, { saat: 4242, tJahr: 8, niederschlag: 1200, blickAz: 200, hoeheKamera: 1200 }];
const PE = PUNKTE.map((x) => E.werte(x)), PZ = PUNKTE.map((x) => Z.werte(x));
const DE = PE.map((p) => E.derive(p)), DZ = PZ.map((p) => Z.derive(p));
const ORTE = [[0, -5], [12, -40], [-300, -900], [700, -8200], [4600, -3000], [-1250, -1250], [50, -20000], [-9000, -40000]];
const S = [0.25, 3, 40];
const ZAHLEN = [-3.7, -0.2, 0, 0.31, 1, 2.77, 13.5, 101.2];
// Werkzeug und Zufall
for (const k of ["PARAMETER", "BLUMEN", "BAUMARTEN", "RAD", "JAHR", "BETA_R"]) pruefe(k, () => vergleich(E[k], Z[k], k));
pruefe("klemm", () => ZAHLEN.forEach((x) => { vergleich(E.klemm(x), Z.klemm(x), "klemm"); vergleich(E.klemm(x, -1, 2), Z.klemm(x, -1, 2), "klemm"); }));
pruefe("glatt", () => ZAHLEN.forEach((x) => { vergleich(E.glatt(0, 1, x), Z.glatt(0, 1, x), "glatt"); vergleich(E.glatt(2, -3, x), Z.glatt(2, -3, x), "glatt"); }));
pruefe("tagNorm", () => [-400, -1, 0, 1, 222, 365, 366, 800.5].forEach((t) => vergleich(E.tagNorm(t), Z.tagNorm(t), "tagNorm")));
pruefe("werte", () => PE.forEach((p, i) => vergleich(p, PZ[i], "werte#" + i)));
pruefe("zufall", () => [1, 11, 4242, 0].forEach((s) => { const a = E.zufall(s), b = Z.zufall(s); for (let i = 0; i < 500; i++) vergleich(a(), b(), "zufall"); }));
pruefe("hash2", () => [[0, 0, 1], [-7, 9, 11], [123456, -98765, 4242]].forEach((x) => vergleich(E.hash2(...x), Z.hash2(...x), "hash2")));
pruefe("wertRauschen+_n", () => ORTE.forEach(([x, z]) => { vergleich(E.wertRauschen(x / 97, z / 53, 11), Z.wertRauschen(x / 97, z / 53, 11), "wertRauschen"); vergleich(E._n, Z._n, "_n"); }));
pruefe("fbm", () => ORTE.forEach(([x, z]) => [1, 2.5, 4].forEach((o) => vergleich(E.fbm(x / 300, z / 300, o, 12), Z.fbm(x / 300, z / 300, o, 12), "fbm"))));
pruefe("fbmErosion", () => ORTE.forEach(([x, z]) => [0, 3.3, 7].forEach((o) => vergleich(E.fbmErosion(x / 1100, z / 1100, o, 14), Z.fbmErosion(x / 1100, z / 1100, o, 14), "fbmErosion"))));
pruefe("grat", () => ORTE.forEach(([x, z]) => [2, 5.5, 7].forEach((o) => vergleich(E.grat(x / 900, z / 900, o, 18), Z.grat(x / 900, z / 900, o, 18), "grat"))));
pruefe("oktaven", () => [[5600, 0.25, 7], [80, 3, 4], [7, 40, 3]].forEach((x) => vergleich(E.oktaven(...x), Z.oktaven(...x), "oktaven")));
// Sonne und Klima
pruefe("sonnenDeklination", () => [1, 80, 172, 222, 355].forEach((t) => vergleich(E.sonnenDeklination(t), Z.sonnenDeklination(t), "sonnenDeklination")));
pruefe("tagesLaenge", () => [[46.786, 172], [46.786, 355], [70, 172], [70, 355], [-60, 10]].forEach((x) => vergleich(E.tagesLaenge(...x), Z.tagesLaenge(...x), "tagesLaenge")));
pruefe("sonnenStand", () => [[46.786, 222, 16.4], [46.786, 75, 8], [60, 172, 12]].forEach((x) => vergleich(E.sonnenStand(...x), Z.sonnenStand(...x), "sonnenStand")));
pruefe("sonnenFarbe", () => PE.forEach((p, i) => [-0.02, 0.05, 0.4, 1.2].forEach((el) => vergleich(E.sonnenFarbe(p, el), Z.sonnenFarbe(PZ[i], el), "sonnenFarbe"))));
pruefe("temperatur+niederschlag+gsi", () => PE.forEach((p, i) => [1, 60, 188, 222, 300, 365].forEach((t) => [800, 1654, 2400].forEach((z) => {
    vergleich(E.temperatur(p, t, z), Z.temperatur(PZ[i], t, z), "temperatur"); vergleich(E.niederschlag(p, t, z), Z.niederschlag(PZ[i], t, z), "niederschlag"); vergleich(E.gsi(p, t, z), Z.gsi(PZ[i], t, z), "gsi"); }))));
pruefe("schneeJahr", () => PE.forEach((p, i) => [0, 900, 1654, 2300, 4400].forEach((z) => vergleich(E.schneeJahr(p, z), Z.schneeJahr(PZ[i], z), "schneeJahr"))));
pruefe("waermeSumme+gsi21", () => PE.forEach((p, i) => [[1654, 188, 222], [2100, 200, 280]].forEach(([z, a, b]) => {
    vergleich(E.waermeSumme(p, z, a, b), Z.waermeSumme(PZ[i], z, a, b), "waermeSumme"); vergleich(E.waermeSumme(p, z, a, b, DE[i]), Z.waermeSumme(PZ[i], z, a, b, DZ[i]), "waermeSumme(d)"); vergleich(E.gsi21(p, b, z), Z.gsi21(PZ[i], b, z), "gsi21"); })));
const ORTPH = [{ z: 1654, aus: 188, ein: 316 }, { z: 2000, aus: 205, ein: 300, g21: 0.6 }, { z: 1300, aus: 150, ein: 340 }];
pruefe("phaenologie", () => PE.forEach((p, i) => [60, 175, 200, 222, 260, 285, 320].forEach((t) => ORTPH.forEach((o) => { vergleich(E.phaenologie(p, t, o, DE[i]), Z.phaenologie(PZ[i], t, o, DZ[i]), "phaenologie"); vergleich(E.phaenologie(p, t, o), Z.phaenologie(PZ[i], t, o), "phaenologie(ohne d)"); }))));
pruefe("bluete", () => E.BLUMEN.forEach((a, k) => [-10, 0, 8, 33, 50, 90].forEach((s) => vergleich(E.bluete(a, s), Z.bluete(Z.BLUMEN[k], s), "bluete"))));
pruefe("blattFarbeBeere+halmFarbe", () => [60, 222, 285].forEach((t) => ORTPH.forEach((o) => { const ph = E.phaenologie(PE[0], t, o, DE[0]); [0, 0.4, 1].forEach((v) => { vergleich(E.blattFarbeBeere(ph, v), Z.blattFarbeBeere(ph, v), "blattFarbeBeere"); vergleich(E.halmFarbe(ph, v), Z.halmFarbe(ph, v), "halmFarbe"); }); })));
pruefe("neuTrieb", () => [150, 188, 205, 240, 300].forEach((t) => vergleich(E.neuTrieb(t, 188), Z.neuTrieb(t, 188), "neuTrieb")));
// die Funktion des Orts: derive mit seinen Closures an Stichpunkten
pruefe("derive", () => DE.forEach((d, i) => {
    const z = DZ[i];
    vergleich(d, z, "derive#" + i);
    ORTE.forEach(([x, w]) => S.forEach((s) => { vergleich(d.hoehe(x, w, s), z.hoehe(x, w, s), "hoehe"); vergleich(d.ortInfo(x, w, s), z.ortInfo(x, w, s), "ortInfo"); }));
    ORTE.forEach(([x, w]) => vergleich(d.ortAus(x, w, 1800, 0.2, 0.95, -0.24), z.ortAus(x, w, 1800, 0.2, 0.95, -0.24), "ortAus"));
    [0, 1654, 2222.2, 4499].forEach((h) => { vergleich(d.schneeAn(h), z.schneeAn(h), "schneeAn"); vergleich(d.g21An(h), z.g21An(h), "g21An"); [1, 222.4, 600].forEach((t) => vergleich(d.gddAn(h, t), z.gddAn(h, t), "gddAn")); });
}));
// die Gestalt
pruefe("baum", () => ["tanne", "hemlock"].forEach((a) => [0, 1, 2].forEach((l) => [11, 345].forEach((s) => vergleich(E.baum(a, l, s), Z.baum(a, l, s), "baum")))));
pruefe("duerrling", () => [16, 99].forEach((s) => vergleich(E.duerrling(s), Z.duerrling(s), "duerrling")));
pruefe("strauch", () => [58, 3].forEach((s) => vergleich(E.strauch(s), Z.strauch(s), "strauch")));
pruefe("block", () => [187, 5].forEach((s) => [1, 2].forEach((st) => vergleich(E.block(s, st), Z.block(s, st), "block"))));
// die Schichten: die Szene ganz (naehe 1 — das Bild) und die übrigen Punkte in der Nähe 0,03
const BE = E.build(PE[0], 1), BZ = Z.build(PZ[0], 1);
pruefe("build (Szene, naehe 1 — das Bild)", () => vergleich(BE, BZ, "build"));
pruefe("build (Saat 7 · 4242, naehe 0,03)", () => [5, 6].forEach((i) => vergleich(E.build(PE[i], 0.03), Z.build(PZ[i], 0.03), "build#" + i)));
pruefe("wiese", () => vergleich(E.wiese(PE[5], DE[5], 0.2), Z.wiese(PZ[5], DZ[5], 0.2), "wiese"));
pruefe("halmGeometrie+blumenGeometrie+bodenTag", () => [75, 188, 222, 285].forEach((t) => {
    const ve = BE.schichten.wiese, vz = BZ.schichten.wiese;
    vergleich(E.halmGeometrie(PE[0], BE.d, ve.halme, t), Z.halmGeometrie(PZ[0], BZ.d, vz.halme, t), "halmGeometrie@" + t);
    vergleich(E.blumenGeometrie(PE[0], BE.d, ve.orte, t), Z.blumenGeometrie(PZ[0], BZ.d, vz.orte, t), "blumenGeometrie@" + t);
    vergleich(E.bodenTag(PE[0], BE.d, BE.schichten.gelaende, t), Z.bodenTag(PZ[0], BZ.d, BZ.schichten.gelaende, t), "bodenTag@" + t);
}));
pruefe("lehren", () => PE.forEach((p, i) => vergleich(E.lehren(p), Z.lehren(PZ[i]), "lehren#" + i)));
// die Eingänge der Welt: der Rückweg der Szene ergibt die Werte des Entwurfs, ein fehlender Eingang bricht laut beim Namen
pruefe("jahreslaufParameter (Szene der Welt → werte)", () => vergleich(E.werte(), PC.jahreslaufParameter(PC.JAHRESLAUF_SZENE), "jahreslaufParameter"));
pruefe("jahreslaufParameter (fehlt tagImJahr → laut)", () => { let m = ""; try { const w = Object.assign({}, PC.JAHRESLAUF_SZENE); delete w.tagImJahr; PC.jahreslaufParameter(w); } catch (e) { m = e.message; } if (!/tagImJahr/.test(m)) throw new Error("kein lauter Bruch: " + m); });

// DIE BÜHNE: jede Funktion des Entwurfs Zeichen für Zeichen in worlds/terrain/tal.js
const buehne = src.slice(src.indexOf("// ======================= BÜHNE"));
const tal = fs.existsSync(path.join(root, "worlds/terrain/tal.js")) ? fs.readFileSync(path.join(root, "worlds/terrain/tal.js"), "utf8") : "";
function stueck(text, kopf) { // der Text einer Definition: vom Kopf bis die Klammern schließen, bis zum Zeilenende
    const a = text.indexOf(kopf); if (a < 0) return null;
    let t = 0, i = a, offen = false;
    for (; i < text.length; i++) { const c = text[i]; if ("([{".includes(c)) { t++; offen = true; } else if (")]}".includes(c)) t--; if (offen && t === 0) break; }
    const e = text.indexOf("\n", i); return text.slice(a, e < 0 ? text.length : e);
}
const BUEHNE_KOEPFE = [...buehne.matchAll(/^(?:const ([A-Za-z_]\w*) = (?:Fn\(|\(|\w+ =>)|(?:async )?function ([A-Za-z_]\w*)\(|scene\.backgroundNode = Fn)/gm)].map((m) => m[0]);
const buehneErgebnis = {};
for (const k of BUEHNE_KOEPFE) { const s = stueck(buehne, k); buehneErgebnis[k.replace(/ = .*|\(.*/, "").replace(/^(const|async function|function) /, "")] = s && tal.includes(s) ? "wortgleich" : "FEHLT/ANDERS"; }

const gut = Object.entries(ergebnis).filter(([, v]) => v === "zahlengleich");
for (const [k, v] of Object.entries(ergebnis)) console.log((v === "zahlengleich" ? "  = " : "  ✗ ") + k + (v === "zahlengleich" ? "" : " — " + v));
const fnKern = namenKern.filter((n) => typeof E[n] === "function");
const geprueft = fnKern.filter((n) => Object.keys(ergebnis).some((k) => ergebnis[k] === "zahlengleich" && k.split(/[^A-Za-z_0-9]+/).includes(n)));
console.log(`\nKERN: ${gut.length} von ${Object.keys(ergebnis).length} Prüfungen zahlengleich · Funktionen des Kerns ${geprueft.length} von ${fnKern.length} · größte Differenz ${maxDiff}`);
const bg = Object.entries(buehneErgebnis);
for (const [k, v] of bg) console.log((v === "wortgleich" ? "  = " : "  ✗ ") + "Bühne " + k + (v === "wortgleich" ? "" : " — " + v));
console.log(`BÜHNE: ${bg.filter(([, v]) => v === "wortgleich").length} von ${bg.length} Funktionen wortgleich in worlds/terrain/tal.js`);
console.log(`GESAMT: ${geprueft.length + bg.filter(([, v]) => v === "wortgleich").length} von ${fnKern.length + bg.length} Funktionen des Entwurfs`);
module.exports = { ergebnis, buehneErgebnis, namenKern };
