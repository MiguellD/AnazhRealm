// DIE LESER DER WELT ZAHLENGLEICH (einbauer3 13.12., einbau7 13.12.): den Kern selbst beweist `werkbank entwurf einbau dichte`
// (Name für Name, derive · build · lehren Differenz 0) — hier die zwei Leser der Welt, die der Griff nicht sieht:
// · der Bestand der Welt (`bestandBaeume`, den planForestCell pflanzt) liegt Baum für Baum auf dem des Entwurfs
// · die Adresse der Welt (`dichteParameter` → { p, naehe }) trägt die Szene des Entwurfs und bricht laut bei jedem fehlenden Eingang
// node artifacts/entwurf/dichte/zahlengleich.cjs
/* global __dirname, console */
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

let maxDiff = 0;
function vergleich(a, b, pfad, seen = new Set()) {
    if (typeof a === "function" || typeof b === "function") return;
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
const S = E.standard();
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
// die Szene des Entwurfs als Welt: Altbestand Buche 180 Jahre, südexponiert (der Hang des Kerns fällt nach Süd), Schirm 1280 × 960
const N0 = E.derive(S).N;
const szene = () => ({ saat: 0, ort: { x: 0, z: 0 }, bestandstyp: "altbestand", art: "buche", mischung: { art: "keine", anteil: 0 }, alter: 180, stammzahl: N0, schnee: 0, boden: { feuchte: (2 - 0.55) / 1.7 }, hang: { neigung: 0, richtung: 180 }, gelaende: { tal: 600, grat: 700, wald: 1400 }, jahr: (287 - 1 - 79) / 365 + 1e-9, sonne: { hoehe: 31, azimut: 196 }, bewoelkung: 0.72, schirm: { breite: 1280, hoehe: 960, budget: 9e6 }, auge: {} }); // prettier-ignore
pruefe("dichteParameter (Welt-Eingänge der Szene → Adresse des Entwurfs)", () => {
    const { p, naehe } = C.dichteParameter(szene());
    const d = E.derive(Object.assign({}, p)), d0 = E.derive(S);
    if (Math.abs(d.N - d0.N) > 1e-3 || Math.abs(p.sdiRel - 0.72) > 1e-5 || p.doy !== 287 || Math.abs(p.dMax - 128) > 1e-6 || p.sonnenAzimut !== 196) throw new Error(`Szene ↔ Welt: N ${d.N} ↔ ${d0.N}, sdiRel ${p.sdiRel}, doy ${p.doy}, dMax ${p.dMax}, Azimut ${p.sonnenAzimut}`); // prettier-ignore
    for (const k of Object.keys(S)) if (k !== "saat" && k !== "sdiRel" && k !== "sichtweite" && !Object.is(S[k], p[k]) && Math.abs(S[k] - p[k]) > 1e-9) throw new Error(`PARAMETER ${k}: Szene ${S[k]} ≠ Welt ${p[k]}`); // prettier-ignore
    vergleich(naehe, { breite: 1280, hoehe: 960 }, "naehe");
    // die Fichte im Januar als Welt: Altersklassenwald 95 Jahre, 35 cm Schnee, Auge 16° gehoben — alter und schnee stehen im Kern
    const w = Object.assign(szene(), { bestandstyp: "altersklassenwald", art: "fichte", alter: 95, schnee: 35, auge: { pitch: 16, abstand: 1500 } });
    w.stammzahl = E.derive(Object.assign(E.standard(), { art: "fichte", alter: 95, sdiRel: 0.8, qFaktor: 1.2, huteBaeume: 2, totholz: 15 })).N;
    const A = C.dichteParameter(w);
    if (A.p.alter !== 95 || A.p.schnee !== 35 || A.p.art !== "fichte" || Math.abs(A.naehe.kamera.pitch - (16 * Math.PI) / 180) > 1e-12 || A.naehe.abstand !== 1500) throw new Error("Fichte Januar: " + JSON.stringify(A)); // prettier-ignore
    let laut = 0;
    const wege = ["saat", "ort", "bestandstyp", "art", "mischung", "alter", "stammzahl", "schnee", "boden", "hang", "gelaende", "jahr", "sonne", "bewoelkung", "schirm", "auge"]; // prettier-ignore
    for (const weg of wege) {
        const v = szene();
        delete v[weg];
        try {
            C.dichteParameter(v);
        } catch (e) {
            if (e.message.includes(weg)) laut++;
        }
    }
    if (laut !== wege.length) throw new Error(`nur ${laut} von ${wege.length} fehlenden Eingängen brechen laut mit ihrem Namen`);
});

const gut = Object.entries(ergebnis).filter(([, v]) => v === "zahlengleich");
for (const [k, v] of Object.entries(ergebnis)) console.log((v === "zahlengleich" ? "  = " : "  ✗ ") + k + (v === "zahlengleich" ? "" : " — " + v));
console.log(`\n${gut.length} von ${Object.keys(ergebnis).length} Prüfungen zahlengleich · größte Differenz ${maxDiff} · Kern-Namen ${namenKern.length}`);
