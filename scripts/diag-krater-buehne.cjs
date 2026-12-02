#!/usr/bin/env node
// DER RICHTER DER PRÜFBÜHNE worlds/krater (das Buch der Krater, krater-core.js): dieselbe Funktion `kraterBuehne`, die das Bild
// zeichnet, urteilt hier mit ihren Lehren über die HÖHE DER WELT (gelaende-core `hoehe`, der EINE Anschluss des Buchs) in 25 Welten.
// Selbsttest: der Kern wird als Text mutiert, neu geladen und als `__kraterCore` unter die Höhe gelegt — der Napf ohne Rand fällt am
// Rand, der flache Teller an der Tiefe, der Kegel am Profil, der Krater ohne Zeit an Größen-Häufigkeit und Rate und der Krater
// ohne Übergang am komplexen Krater — beim Namen `kraterVon` / `kraterProfil`. Exit 1 bei ROT.
// Aufruf: node scripts/diag-krater-buehne.cjs [--welten n]
"use strict";
require("./lib/urteil-zeile.cjs").wache();
const path = require("path");
const fs = require("fs");
const vm = require("vm");
const root = path.join(__dirname, "..");
const QUELLE = fs.readFileSync(path.join(root, "krater-core.js"), "utf8");
const SimplexNoise = require(path.join(root, "vendor/simplex-noise.js"));
require(path.join(root, "samen-core.js"));
require(path.join(root, "krater-core.js"));
require(path.join(root, "gelaende-core.js"));
require(path.join(root, "worlds/krater/krater.js"));
const G = globalThis.__gelaendeCore;
const ECHT = globalThis.__kraterCore;
const { kraterBuehne } = globalThis.__kraterBuehne;
const Rausch = SimplexNoise.SimplexNoise || SimplexNoise;
// der Kern aus seinem Text in einen eigenen Raum (mutiert oder nicht): dieselbe Datei, die Main, Faden und Bühne laden
const kern = (text) => {
    const raum = { self: undefined, Math, Object, Map, Number, String, Error };
    raum.globalThis = raum;
    vm.runInNewContext(text.replace('typeof self !== "undefined" ? self : globalThis', "globalThis"), raum);
    if (!raum.__kraterCore) throw new Error("krater-core.js trägt kein __kraterCore");
    return raum.__kraterCore;
};
const mutiert = (alt, neu) => {
    if (QUELLE.split(alt).length !== 2) throw new Error("der Selbsttest findet die Zeile „" + alt + "“ nicht in krater-core.js");
    return kern(QUELLE.replace(alt, neu));
};
// die Höhe liest das Buch beim Namen (`__kraterCore`): für die Dauer einer Bühne liegt der geprüfte Kern dort
const unter = (KC, opt) => {
    globalThis.__kraterCore = KC;
    try {
        return kraterBuehne(G, KC, Rausch, opt);
    } finally {
        globalThis.__kraterCore = ECHT;
    }
};
const i = process.argv.indexOf("--welten");
const welten = i > 0 ? Number(process.argv[i + 1]) : 25;
const t0 = Date.now();
const R = unter(kern(QUELLE), { welten });
let rot = 0;
console.log(`=== DAS BUCH DER KRATER — ${welten} Welten, ${R.einfach.length} Näpfe, ${R.komplex.length} komplexe; der größte Napf der Heimat D ${Math.round(R.heim.K.D)} m bei (${Math.round(R.heim.K.x)}, ${Math.round(R.heim.K.z)}) ===`);
for (const l of R.lehren) {
    if (!l.gruen) rot++;
    console.log(`  ${l.gruen ? "✅" : "❌"} ${l.name} — Soll ${l.soll} · Ist ${l.ist}`);
}
const SELBST = [
    ["der Napf ohne Rand (kraterVon: rand 0)", ["rand: KRATER.rand * D * Math.max(0, qRand),", "rand: 0,"], [/Der Rand steht/]],
    ["der flache Teller (kraterVon: d/D 0,06)", [": KRATER.tiefe * D;", ": 0.06 * D;"], [/Der Napf/]],
    ["der Kegel (kraterProfil: linear statt Parabel)", ["h = K.rand - K.d + K.d * t * t;", "h = K.rand - K.d + K.d * t;"], [/Parabel/]],
    ["die Krater ohne Zeit (JE: 0,3 je Zelle jeder Klasse — der Mond ohne Abtrag, die Produktion unverdünnt)", ["const je = KRATER_DICHTE[k] * C * C;", "const je = 0.3;"], [/Viele kleine/, /Die Rate der Erde/], { welten: 2, fenster: 8000 }],
    ["der Krater ohne Übergang (kraterVon: nie komplex)", ["const komplex = D > KRATER.uebergang;", "const komplex = false;"], [/komplex/]],
];
for (const [name, [alt, neu], faellt, opt] of SELBST) {
    const M = unter(mutiert(alt, neu), opt || { welten: 6 }); // ohne Zeit trägt das Feld ~2 000 Krater je Welt: ein kleines genügt
    for (const muster of faellt) {
        const l = M.lehren.find((q) => muster.test(q.name));
        if (l.gruen) rot++;
        console.log(`  ${!l.gruen ? "✅" : "❌"} Selbsttest: ${name} fällt an „${l.name.split(" — ")[0]}“ — Ist ${l.ist}`);
    }
}
console.log(`  ${Date.now() - t0} ms`);
process.exit(rot ? 1 : 0);
