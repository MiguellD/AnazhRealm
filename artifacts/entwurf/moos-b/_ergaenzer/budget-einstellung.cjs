// Ergänzer moos-b 18.12. (zweiter Sitz): DAS BUDGET AN DER EINSTELLUNG — derselbe Weg wie das Paar im Skelett-Studio
// (worlds/huelle/skelett.js ~2115: belagMass · belagNaehe · belagBudget des echten samen-core · build(p, naehe, true, auge)),
// gegen die Seite frei (das Budget ihres eigenen Studios, index.html neuBauen: Blatt 2,4e6 · Hülle 4e5 · Tropfen 6000).
//   node artifacts/entwurf/moos-b/_ergaenzer/budget-einstellung.cjs [seite.html] [breite 1920] [hoehe 1080]
const fs = require("fs"), path = require("path");
const BAUM = path.resolve(__dirname, "..", "..", "..", "..");
const seite = process.argv[2] && process.argv[2] !== "-" ? process.argv[2] : path.join(__dirname, "..", "index.html");
const BR = +(process.argv[3] || 1920), HO = +(process.argv[4] || 1080);
const S = fs.readFileSync(seite, "utf8");
const schnitt = (s, a, e) => { const i = s.indexOf(a), j = s.indexOf(e, i); return s.slice(i, j + e.length); };
const M = new Function(schnitt(S, "// KERN-ANFANG", "// KERN-ENDE") + "\n" + schnitt(S, "// WELT-ANFANG", "// WELT-ENDE") + "\n; return { KERN, WELT };")(); // prettier-ignore
const { KERN, WELT } = M;
require(path.join(BAUM, "samen-core.js"));
const SC = globalThis.__samenCore;
const E = WELT.EINSTELLUNG, p = Object.assign({}, E.p);
const d = E.ziel.map((z, i) => z - E.auge[i]), n = Math.hypot(...d), dir = d.map((x) => x / n);
const A = SC.belagAuge(E.fov, BR, HO);
const m = SC.belagMass(KERN, WELT, p, null);
const D = Math.max(0.05, n);
const naehe = SC.belagNaehe(D, m.H);
const budget = SC.belagBudget(WELT, naehe, D, m.R, A.pxProRad, A.schirmPx);
// im BILD: der Ort einer Instanz (Spalte 4 der Matrix) liegt im Rahmen der Kamera (fov senkrecht, Seitenverhältnis BR:HO)
const up0 = Math.abs(dir[1]) > 0.99 ? [1, 0, 0] : [0, 1, 0];
const rechts = (() => { const r = [dir[1] * up0[2] - dir[2] * up0[1], dir[2] * up0[0] - dir[0] * up0[2], dir[0] * up0[1] - dir[1] * up0[0]], l = Math.hypot(...r); return r.map((x) => x / l); })(); // prettier-ignore
const oben = [rechts[1] * dir[2] - rechts[2] * dir[1], rechts[2] * dir[0] - rechts[0] * dir[2], rechts[0] * dir[1] - rechts[1] * dir[0]];
const tv = Math.tan((E.fov * Math.PI) / 360), th = tv * (BR / HO);
const imBild = (x, y, z) => { const v = [x - E.auge[0], y - E.auge[1], z - E.auge[2]], f = v[0] * dir[0] + v[1] * dir[1] + v[2] * dir[2]; if (f <= 0) return false; const u = (v[0] * rechts[0] + v[1] * rechts[1] + v[2] * rechts[2]) / f, w = (v[0] * oben[0] + v[1] * oben[1] + v[2] * oben[2]) / f; return Math.abs(u) <= th && Math.abs(w) <= tv; }; // prettier-ignore
const imBildZahl = (s) => { let n = 0; for (let i = 0; i < s.anzahl; i++) if (imBild(s.instanzMatrix[i * 16 + 12], s.instanzMatrix[i * 16 + 13], s.instanzMatrix[i * 16 + 14])) n++; return n; }; // prettier-ignore
const zaehl = (bau) => {
    const j = {}; let tri = 0, blBild = 0, kaBild = 0;
    for (const s of bau.schichten) {
        j[s.name] = { n: s.art === "schar" ? s.anzahl : s.index.length / 3, tri: s.dreiecke }; tri += s.dreiecke;
        if (/^blaetter/.test(s.name)) blBild += imBildZahl(s);
        if (s.name === "seten") { let neu = -1, drin = false; const zu = () => { if (drin) kaBild++; }; for (let i = 0; i < s.position.length / 3; i++) { const v = s.attrA[i * 4]; if (v === 0 && neu !== 0) { zu(); drin = false; } neu = v; if (!drin && imBild(s.position[i * 3], s.position[i * 3 + 1], s.position[i * 3 + 2])) drin = true; } zu(); } // ein Sporophyt im Bild: ein Punkt seiner Seta im Rahmen
    }
    const blaetter = bau.blaetter, kapseln = (j["kapseln-nah"] ? j["kapseln-nah"].n : 0) + (j["kapseln-fern"] ? j["kapseln-fern"].n : 0);
    return { j, tri, blaetter, kapseln, blBild, kaBild };
};
const fall = (name, b) => {
    const t0 = Date.now();
    const bau = KERN.build(p, naehe, true, { pos: E.auge.slice(), dir, fov: A.fov, px: A.px, aspekt: BR / HO, frei: true, budget: b });
    const z = zaehl(bau);
    console.log(`${name.padEnd(28)} Blätter ${String(z.blaetter).padStart(7)} (im Bild ${z.blBild}) · Sporophyten ${String(z.kapseln).padStart(5)} (im Bild ${z.kaBild} Seten) · Dreiecke ${(z.tri / 1e6).toFixed(3)} M · ${Date.now() - t0} ms`);
    console.log("   " + Object.entries(z.j).map(([k, v]) => `${k} ${v.n}/${v.tri}`).join(" · "));
    return z;
};
console.log(`EINSTELLUNG: Abstand ${D.toFixed(3)} m · fov ${E.fov}° · Bild ${BR}×${HO} · Nähe ${naehe.toFixed(4)} · H ${(m.H * 1000).toFixed(1)} mm · R ${(m.R * 100).toFixed(1)} cm`);
console.log(`belagBudget des Rufers: ${budget ? JSON.stringify(budget) : "undefined (die Seite trägt kein budgetBei)"}`);
const frei = fall("Seite frei (Studio-Budget)", { blatt: 2.4e6, huelle: 4e5, tropfen: 6000 });
const rufer = fall("mit dem Budget des Rufers", budget);
console.log(`Rufer ÷ frei: Blätter ${(rufer.blaetter / frei.blaetter).toFixed(2)}, im Bild ${(rufer.blBild / frei.blBild).toFixed(2)} · Sporophyten ${(rufer.kapseln / Math.max(1, frei.kapseln)).toFixed(2)}, im Bild ${(rufer.kaBild / Math.max(1, frei.kaBild)).toFixed(2)} · Dreiecke mit dem Rufer ${(rufer.tri / 1e6).toFixed(3)} M (Grenze 1,4 M)`);
if (process.env.BEZUG) { const b = JSON.parse(process.env.BEZUG); console.log(`gegen das Bild der Linie (frei, ${JSON.stringify(b)}): Blätter ${(rufer.blaetter / b.blaetter).toFixed(2)}, im Bild ${(rufer.blBild / b.blBild).toFixed(2)} · Sporophyten ${(rufer.kapseln / b.kapseln).toFixed(2)}, im Bild ${(rufer.kaBild / b.kaBild).toFixed(2)}`); }
console.log("BEZUG=" + JSON.stringify({ blaetter: frei.blaetter, blBild: frei.blBild, kapseln: frei.kapseln, kaBild: frei.kaBild }));
