#!/usr/bin/env node
// DER RICHTER DER PRÜFBÜHNE worlds/hoehlen (das Buch der Höhlen, hoehlen-core.js): dieselbe Funktion `hoehlenBuehne`, die das Bild
// zeichnet, urteilt hier mit ihren Lehren über das Netz von 30 Saaten. Selbsttest: der Kern wird als Text mutiert und neu geladen —
// das Netz ohne Abfluss (jeder Knoten seine eigene Quelle, Rausch statt System) fällt an „Ein System“ und an der Verästelung, die
// wilde Höhe (Gefälle × 40) am Gefälle, die feste Röhre (r = 9 m) am Querschnitt — beim Namen `netzKnoten`. Exit 1 bei ROT.
// Aufruf: node scripts/diag-hoehlen-buehne.cjs
"use strict";
require("./lib/urteil-zeile.cjs").wache();
const path = require("path");
const fs = require("fs");
const vm = require("vm");
const root = path.join(__dirname, "..");
const QUELLE = fs.readFileSync(path.join(root, "hoehlen-core.js"), "utf8");
require(path.join(root, "worlds/hoehlen/hoehlen.js"));
const { hoehlenBuehne } = globalThis.__hoehlenBuehne;
// der Kern aus seinem Text in einen eigenen Raum (mutiert oder nicht): dieselbe Datei, die Main, Faden und Bühne laden
const kern = (text) => {
    const raum = { self: undefined };
    raum.globalThis = raum;
    vm.runInNewContext(text.replace("typeof self !== \"undefined\" ? self : globalThis", "globalThis"), raum);
    if (!raum.__hoehlenCore) throw new Error("hoehlen-core.js trägt kein __hoehlenCore");
    return raum.__hoehlenCore;
};
const mutiert = (alt, neu) => {
    if (QUELLE.split(alt).length !== 2) throw new Error("der Selbsttest findet die Zeile „" + alt + "“ nicht in hoehlen-core.js");
    return kern(QUELLE.replace(alt, neu));
};
const t0 = Date.now();
const R = hoehlenBuehne(kern(QUELLE));
let rot = 0;
console.log(`=== DAS BUCH DER HÖHLEN — ${R.systeme.length} Saaten, Heimat ${(R.heim.laengeM / 1000).toFixed(1)} km (${R.heim.knoten.length} Knoten, ${R.heim.quellen} Quellen, ${R.heim.hallen} Hallen) ===`);
for (const l of R.lehren) {
    if (!l.gruen) rot++;
    console.log(`  ${l.gruen ? "✅" : "❌"} ${l.name} — Soll ${l.soll} · Ist ${l.ist}`);
}
const SELBST = [
    ["das Netz ohne Abfluss (Rausch statt System)", ["const ab = abVon(N, i, j);", "const ab = null;"], [/Ein System/, /Verästelung/]],
    ["die wilde Höhe (Gefälle × 40)", ["HOEHLE.gefaelle * phi,", "HOEHLE.gefaelle * 40 * phi,"], [/Gefälle/]],
    ["die feste Röhre (r = 9 m)", ["const r = HOEHLE.rMin + (HOEHLE.rMax - HOEHLE.rMin) * Math.pow(1 - phi, 1.5);", "const r = 9;"], [/Querschnitt/]],
];
for (const [name, [alt, neu], faellt] of SELBST) {
    const M = hoehlenBuehne(mutiert(alt, neu), { saaten: 12 });
    for (const muster of faellt) {
        const l = M.lehren.find((q) => muster.test(q.name));
        if (l.gruen) rot++;
        console.log(`  ${!l.gruen ? "✅" : "❌"} Selbsttest: ${name} fällt an „${l.name.split(" — ")[0]}“ (netzKnoten) — Ist ${l.ist}`);
    }
}
console.log(`  ${Date.now() - t0} ms`);
process.exit(rot ? 1 : 0);
