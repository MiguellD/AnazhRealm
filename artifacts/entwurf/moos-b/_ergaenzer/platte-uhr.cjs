// Ergänzer moos-b 18.12.: die zwei Mängel aus der Fahrt in der Welt, am echten Kern der Seite in node.
//   node artifacts/entwurf/moos-b/_ergaenzer/platte-uhr.cjs [seite.html]
// (1) DIE PLATTE: Dreiecke des Polsters, die bei nurWerk = true ganz auf oder unter dem Grund außerhalb der Kolonie liegen (alle drei
//     Ecken mit Höhe h ≤ 0, attrA.w), bei Nähe 0,1 / 0,5 / 1 — und die Dreiecke je Teil mit nurWerk true und false.
// (2) DIE UHR IM BAU: der echte entwurfLauf aus samen-core treibt die Seite; drei Sprünge der Uhr (+2 a, +50 a, +300 a) — wie viele
//     erneuern den Bau, und wie alt ist das Polster vorher → nachher (Alter, Radius, Höhe, Anteil der Sprosse mit Sporophyt).
const fs = require("fs"), path = require("path");
const BAUM = path.resolve(__dirname, "..", "..", "..", "..");
const seite = process.argv[2] || path.join(__dirname, "..", "index.html");
const S = fs.readFileSync(seite, "utf8");
const schnitt = (s, a, e) => { const i = s.indexOf(a), j = s.indexOf(e, i); return s.slice(i, j + e.length); };
const kern = schnitt(S, "// KERN-ANFANG", "// KERN-ENDE"), welt = schnitt(S, "// WELT-ANFANG", "// WELT-ENDE");
const M = new Function(kern + "\n" + welt + "\n; return { KERN, WELT, derive, voll };")();
const { KERN, WELT } = M;
const w0 = {}; for (const g of WELT.GROESSEN) w0[g.name] = g.wert;

// ---------- (1) die Platte ----------
const p0 = WELT.bindung(w0);
console.log(`Vorgabe: Typ ${WELT.satz(w0).typ} · Grund ${WELT.satz(w0).grund} · Alter ${WELT.satz(w0).alter.toFixed(1)} a`);
console.log("Nähe | nurWerk | Platten-Dreiecke | Polster-Dreiecke | Teile (Dreiecke)");
for (const n of [0.1, 0.5, 1]) {
    for (const nw of [true, false]) {
        const bau = KERN.build(p0, n, nw);
        const P = bau.schichten.find((s) => s.name === "polster");
        let platte = 0;
        const I = P.index, h = P.attrA;
        for (let k = 0; k < I.length; k += 3) if (h[I[k] * 4 + 3] <= 0 && h[I[k + 1] * 4 + 3] <= 0 && h[I[k + 2] * 4 + 3] <= 0) platte++;
        const teile = bau.schichten.map((s) => `${s.name} ${s.dreiecke}`).join(" · ");
        console.log(`${String(n).padEnd(4)} | ${String(nw).padEnd(7)} | ${String(platte).padStart(16)} | ${String(I.length / 3).padStart(16)} | ${teile}`);
    }
}

// dieselbe Zählung an 40 Sätzen der Welt (deterministisch gestreut wie welt-pruef FEST), Nähe 0,5: die größte Zahl je Satz
{
    let max = 0, summe = 0, werk = 0;
    for (let i = 0; i < 40; i++) {
        const w = {};
        WELT.GROESSEN.filter((g) => g.name !== "weltTag").forEach((g, j) => { const u = ((i * 0.6180339887 + j * 0.3819660113) % 1 + 1) % 1; w[g.name] = g.werte ? g.werte[(i + j) % g.werte.length] : g.min + u * (g.max - g.min); }); // prettier-ignore
        const bau = KERN.build(WELT.bindung(w), 0.5, true), P = bau.schichten.find((s) => s.name === "polster"), I = P.index, h = P.attrA;
        let n = 0;
        for (let k = 0; k < I.length; k += 3) if (h[I[k] * 4 + 3] <= 0 && h[I[k + 1] * 4 + 3] <= 0 && h[I[k + 2] * 4 + 3] <= 0) n++;
        (max = Math.max(max, n)), (summe += n), (werk += bau.dreiecke - I.length / 3);
    }
    console.log(`40 Sätze der Welt, Nähe 0,5, nurWerk: Platten-Dreiecke höchstens ${max} je Satz, zusammen ${summe} · Werk ohne Polster zusammen ${werk}`);
}

// ---------- (2) die Uhr im Bau ----------
require(path.join(BAUM, "samen-core.js"));
const SC = globalThis.__samenCore;
const posts = [];
let tag = 0;
const wirt = {
    werker: () => ({ postMessage: (m) => posts.push({ tag, w: m.w }), terminate() {} }),
    uhr: () => ({ weltTag: tag, tWelt: tag * 86400 }),
    stellen: () => [{ id: "a", w: w0, ort: { x: 0, y: 0, z: 0 } }],
    quelle: () => ({ pix: 1000, hoehe: 600, breite: 800 }),
    melde: (t) => console.log("  melde:", t),
    szene: null,
};
const L = SC.entwurfLauf(wirt);
L.stoss([{ g: "moos-b", sha: "1", K: KERN, W: WELT, block: "", namen: [] }]);
const aug = { position: { x: 0, y: 1, z: 0 }, fov: 40 };
const mass = (w) => {
    const s = WELT.satz(w), p = WELT.bindung(w), d = M.derive(M.voll(p));
    return { alter: (p.t / KERN.JAHR), R: d.Rwerk * 100, H: d.Hwerk * 1000, beginn: p.weltBeginnTag };
};
const fmt = (m) => `Alter ${m.alter.toFixed(1)} a · Radius ${m.R.toFixed(1)} cm · Höhe ${m.H.toFixed(1)} mm`;
const tag0 = 1000;
const stufen = [0, 2, 52, 352].map((a) => a * 365.25); // Sprünge +2 a, +50 a, +300 a
let vorher = null, erneuert = 0;
for (let i = 0; i < stufen.length; i++) {
    tag = tag0 + stufen[i];
    const n0 = posts.length;
    L.takt(aug);
    for (let k = 0; k < 5; k++) ((tag += 1 / 86400), L.takt(aug)); // fünf Bilder je Stand, die Uhr läuft 1 s je Bild
    const neu = posts.length - n0;
    const m = mass(Object.assign({}, w0, { weltTag: tag }));
    if (i === 0) console.log(`Uhr Tag ${tag0}: ${fmt(m)} · Stufe ab Tag ${m.beginn} · Bestellungen ${neu}`);
    else {
        if (neu > 0) erneuert++;
        console.log(`Sprung +${(stufen[i] - stufen[i - 1]) / 365.25} a → ${neu > 0 ? "BAU ERNEUERT" : "kein neuer Bau"} · ${fmt(vorher)} → ${fmt(m)} · Stufe ab Tag ${m.beginn}`);
    }
    vorher = m;
}
console.log(`Sprünge der Uhr, die den Bau erneuern: ${erneuert} von 3 · Bestellungen ${posts.length} bei ${stufen.length * 6} Bildern`);
// Sprung ↔ kalt: der Werker bindet das w des Sprungs; derselbe Tag kalt gibt dasselbe p
const pS = WELT.bindung(posts[posts.length - 1].w), pK = WELT.bindung(Object.assign({}, w0, { weltTag: posts[posts.length - 1].w.weltTag }));
console.log(`Sprung ↔ kalt: p ungleich in ${Object.keys(pK).filter((k) => pS[k] !== pK[k]).length} Ursachen`);
