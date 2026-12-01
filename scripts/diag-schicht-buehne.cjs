#!/usr/bin/env node
// DER RICHTER DER PRÜFBÜHNE worlds/schicht (das Buch der Schichten, schicht-core.js): dieselbe Funktion `schichtBuehne`, die das
// Bild zeichnet, urteilt hier mit ihren Lehren über die echte Schichtfolge des Planeten (Samen anazh-standard). Selbsttest: ein
// Leser, der die Bank vergisst (Episode = Lage), fällt ROT an der Lehre „Lagen = Ablagerungs-Episoden“ — beim Namen
// `schichtfolgeBei`. Exit 1 bei ROT. Aufruf: node scripts/diag-schicht-buehne.cjs [--orte n]
"use strict";
const path = require("path");
const root = path.join(__dirname, "..");
require(path.join(root, "planet-core.js"));
require(path.join(root, "gelaende-core.js"));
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
const faellt = !T.lehren[0].gruen;
if (!faellt) rot++;
console.log(`  ${faellt ? "✅" : "❌"} Selbsttest: die Episode ohne Bank fällt an schichtfolgeBei — Ist ${T.lehren[0].ist}`);
console.log(`  ${Date.now() - t0} ms`);
process.exit(rot ? 1 : 0);
