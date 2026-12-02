#!/usr/bin/env node
// DER RICHTER DER PRÜFBÜHNE worlds/schicht (das Buch der Schichten, schicht-core.js): dieselbe Funktion `schichtBuehne`, die das
// Bild zeichnet, urteilt hier mit ihren Lehren über die echte Schichtfolge des Planeten (Samen anazh-realm-seed, die Heimat des Spiels). Selbsttest: ein
// Leser, der die Bank vergisst (Episode = Lage), fällt ROT an der Lehre „Lagen = Ablagerungs-Episoden“, der gewürfelte Fund an der
// Faunenfolge, der Fund ohne Erhaltung an der Erhaltung je Bauplan und die Fährte mit festem Schritt an der Fährte — beim Namen
// `schichtfolgeBei`; der Fels ohne Basis an der Lehre „das Grundgebirge ist massig“ (felsLageO), die Bank ohne Zeit an der Sequenz (felsLageO). Exit 1 bei ROT. Aufruf: node scripts/diag-schicht-buehne.cjs [--orte n]
"use strict";
require("./lib/urteil-zeile.cjs").wache();
const path = require("path");
const root = path.join(__dirname, "..");
require(path.join(root, "samen-core.js"));
require(path.join(root, "planet-core.js"));
require(path.join(root, "gelaende-core.js"));
require(path.join(root, "tetrapoda-core.js"));
require(path.join(root, "schicht-core.js"));
require(path.join(root, "worlds/schicht/schicht.js"));
const P = globalThis.__planetCore, G = globalThis.__gelaendeCore, B = globalThis.__schichtCore;
const { schichtBuehne } = globalThis.__schichtBuehne;
const i = process.argv.indexOf("--orte");
const orte = i > 0 ? Number(process.argv[i + 1]) : 12;
const t0 = Date.now();
const R = schichtBuehne(P, G, B, { orte });
let rot = 0;
console.log(`=== DAS BUCH DER SCHICHTEN — Heimat ${R.heimat.breite.toFixed(2)}° / ${R.heimat.laenge.toFixed(2)}°, ${R.orte.length} Land-Orte ===`);
for (const l of R.heimat.S.lagen)
    console.log(
        `  Lage ${l.gestein} ${Math.round(-l.vonMa)}–${Math.round(-l.bisMa)} Ma, ${l.obenM.toFixed(1)}–${l.untenM.toFixed(1)} Spiel-m` +
            (l.lueckeUnten ? ` · darunter Lücke ${Math.round(-l.lueckeUnten.vonMa)}–${Math.round(-l.lueckeUnten.bisMa)} Ma (${l.lueckeUnten.phasen.length} Phasen)` : "")
    );
console.log(`  Grundgebirge ${Math.round(-R.heimat.S.grund.alterMa)} Ma ab ${R.heimat.S.grund.obenM.toFixed(1)} Spiel-m`);
for (const l of R.lehren) {
    if (!l.gruen) rot++;
    console.log(`  ${l.gruen ? "✅" : "❌"} ${l.name} — Soll ${l.soll} · Ist ${l.ist}`);
}
// SELBSTTEST: der Leser ohne Bank (die Episode ist die ganze Lage) muss an der ersten Lehre fallen
const ohneBank = Object.assign({}, B, {
    schichtfolgeBei: (S, L, x, y, z, aus) => {
        const r = B.schichtfolgeBei(S, L, x, y, z, aus);
        r.episode = r.lage;
        return r;
    },
});
const T = schichtBuehne(P, G, ohneBank, { orte: 3, saeulen: 8 });
// SELBSTTEST der Faunenfolge: der gewürfelte Fund (irgendeine Art der Klade, gleich welchen Alters) fällt an fossilBei
const gewuerfelt = Object.assign({}, B, {
    fossilBei: (baum, lage, x, y, z) => {
        const f = B.fossilBei(baum, lage, x, y, z);
        if (!f) return f;
        const k = Math.floor(Math.abs(Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453) % 200);
        return Object.assign({}, f, { art: baum.art(f.art.klade + ":0:" + k) || f.art });
    },
});
const W = schichtBuehne(P, G, gewuerfelt, { orte: 3, saeulen: 8 });
const wf = W.lehren.find((l) => /Faunenfolge/.test(l.name));
if (wf.gruen) rot++;
console.log(`  ${!wf.gruen ? "✅" : "❌"} Selbsttest: der gewürfelte Fund fällt an fossilBei — Ist ${wf.ist}`);
// SELBSTTEST der Erhaltung: der Fund, der den Bauplan nicht wiegt (jede lebende Art gleich, die Qualle wie die Muschel), fällt an fossilBei
const gleich = Object.assign({}, B, {
    fossilBei: (baum, lage, x, y, z) => {
        const f = B.fossilBei(baum, lage, x, y, z);
        if (!f) return f;
        const leben = baum.artenBei(f.alterMa, f.fazies);
        const k = Math.floor(Math.abs(Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453) % 1 * leben.length);
        return Object.assign({}, f, { art: leben[k] });
    },
});
const E = schichtBuehne(P, G, gleich, { orte: 3, saeulen: 8 });
const ef = E.lehren.find((l) => /Erhaltung je Bauplan/.test(l.name));
if (ef.gruen) rot++;
console.log(`  ${!ef.gruen ? "✅" : "❌"} Selbsttest: der Fund ohne Erhaltung (jede lebende Art gleich) fällt an fossilBei — Ist ${ef.ist}`);
// SELBSTTEST der Fährte: der feste Schritt (die Spur kennt die Hüfte nicht — jedes Tier tritt gleich weit) fällt an fossilBei
const fest = Object.assign({}, B, {
    fossilBei: (baum, lage, x, y, z, gang) => {
        const f = B.fossilBei(baum, lage, x, y, z, gang);
        if (!f || !f.faehrte) return f;
        const h = f.faehrte.huefteM;
        return Object.assign({}, f, { faehrte: Object.assign({}, f.faehrte, { tritte: f.faehrte.tritte.map((t) => [t[0], t[1] / h, t[2]]) }) });
    },
});
const F = schichtBuehne(P, G, fest, { orte: 3, saeulen: 8 });
const ff = F.lehren.find((l) => /Die Fährte/.test(l.name));
if (ff.gruen) rot++;
console.log(`  ${!ff.gruen ? "✅" : "❌"} Selbsttest: der feste Schritt (die Spur ohne Hüfte) fällt an fossilBei — Ist ${ff.ist}`);
const faellt = !T.lehren.find((l) => /Ablagerungs-Episoden/.test(l.name)).gruen;
if (!faellt) rot++;
console.log(`  ${faellt ? "✅" : "❌"} Selbsttest: die Episode ohne Bank fällt an schichtfolgeBei — Ist ${T.lehren.find((l) => /Ablagerungs-Episoden/.test(l.name)).ist}`);
// der Fels ohne Basis (felsLageO wie main 1b51aec4: das Grundgebirge in Bänken) fällt an der Lehre „das Grundgebirge ist massig“
const ohneGrund = Object.assign({}, G, { felsGeologie: (L) => Object.assign({}, G.felsGeologie(L), { grund: -1e9 }) });
const M = schichtBuehne(P, ohneGrund, B, { orte: 3, saeulen: 8 }).lehren.find((l) => /massig/.test(l.name));
if (M.gruen) rot++;
console.log(`  ${!M.gruen ? "✅" : "❌"} Selbsttest: der Fels ohne Basis (Bänke im Grundgebirge) fällt an felsLageO — Ist ${M.ist}`);
// die Bank ohne Zeit (felsLageO wie main 6fe56b14: jede Lage bankt nach der Palette, Rate 0) fällt an der Lehre „Sequenz 3.–5. Ordnung“
const ohneZeit = Object.assign({}, G, {
    felsGeologie: (L) => {
        const g = G.felsGeologie(L);
        return Object.assign({}, g, { folge: g.folge && g.folge.map((l) => [l[0], l[1], 0]) });
    },
});
// die Dauer der Bank liest schicht-core `schichtfolgeBei` am Gelände-Gesetz der Welt (`__gelaendeCore`): der Mutant steht dort, solange er urteilt
globalThis.__gelaendeCore = ohneZeit;
const Z = schichtBuehne(P, ohneZeit, B, { orte, saeulen: 8 }).lehren.find((l) => /Sequenz/.test(l.name));
globalThis.__gelaendeCore = G;
if (Z.gruen) rot++;
console.log(`  ${!Z.gruen ? "✅" : "❌"} Selbsttest: die Bank ohne Zeit (die Palette bankt jede Lage gleich) fällt an felsLageO — Ist ${Z.ist}`);
console.log(`  ${Date.now() - t0} ms`);
process.exit(rot ? 1 : 0);
