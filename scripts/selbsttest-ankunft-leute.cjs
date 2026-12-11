#!/usr/bin/env node
// SELBSTTEST DES NERVS LEUTE (A2b): die reinen Gesetze der Ankunft am Ort (`AnazhRealm.ankunftLeuteSchuld`, `ankunftLeuteHaelt` in
// stamm/dirigent-takt.js) — provoziert feuert er, ohne Bruch bleibt er still. Band: Gray & Reuter 1993 · Satz 8, nachher ≥ vorher.
"use strict";
const fs = require("fs");
const path = require("path");
const quelle = fs.readFileSync(path.join(__dirname, "..", "stamm", "dirigent-takt.js"), "utf8");
const AnazhRealm = {};
for (const name of ["ankunftLeuteSchuld", "ANKUNFT_LEUTE_HALTEN", "ankunftLeuteHaelt"]) {
    const m = quelle.match(new RegExp(`^AnazhRealm\\.${name} = [\\s\\S]*?;\\n(?=//|AnazhRealm\\.)`, "m"));
    if (!m) throw new Error(`SELBSTTEST: AnazhRealm.${name} fehlt in stamm/dirigent-takt.js`);
    new Function("AnazhRealm", m[0])(AnazhRealm);
}
const fehler = [];
const pruefe = (ok, was) => ok || fehler.push(was);
const orte = [
    { key: "a", ox: 0, oz: 0 },
    { key: "b", ox: 50, oz: 0 },
    { key: "fern", ox: 5000, oz: 0 },
];
const S = new Map([
    ["a", { lebt: true }],
    ["b", { lebt: false }],
]);
pruefe(AnazhRealm.ankunftLeuteSchuld(orte, null, 0, 0, 300) === 2, "Abschied nahm die Siedlungen: Schuld 2 (fern zählt nicht)");
pruefe(AnazhRealm.ankunftLeuteSchuld(orte, S, 0, 0, 300) === 1, "eine lebt wieder, eine nicht: Schuld 1");
pruefe(AnazhRealm.ankunftLeuteSchuld(orte, S, 0, 0, 300, () => false) === 0, "die nicht lebende steht im Rücken: Schuld 0");
pruefe(AnazhRealm.ankunftLeuteSchuld(orte, null, 0, 0, 300, () => false) === 2, "noch nicht registriert: Schuld 2 trotz Rücken");
S.get("b").lebt = true;
pruefe(AnazhRealm.ankunftLeuteSchuld(orte, S, 0, 0, 300) === 0, "alle im Ring leben: Schuld 0");
pruefe(AnazhRealm.ankunftLeuteSchuld(orte, null, 9000, 0, 300) === 0, "der Spieler verließ den Ring: Schuld 0");
pruefe(AnazhRealm.ankunftLeuteHaelt(10, 0, 0) !== null, "provoziert 10 → 0: der Nerv feuert");
pruefe(AnazhRealm.ankunftLeuteHaelt(10, 9, 0) !== null, "10 → 9 unter vorher: der Nerv feuert");
pruefe(AnazhRealm.ankunftLeuteHaelt(10, 10, 1) !== null, "Schuld 1 am Urteil: der Nerv feuert");
pruefe(AnazhRealm.ankunftLeuteHaelt(10, 10, 0) === null, "10 → 10: still");
pruefe(AnazhRealm.ankunftLeuteHaelt(0, 0, 0) === null, "ohne Leute: still");
// die Stimme des Tauschs (platz9 A2b): das Ende der Ankunft spricht einmal, weniger Leute am Urteil ist ROT
const stand = fs.readFileSync(path.join(__dirname, "lib", "werkbank-folge-stand.cjs"), "utf8");
const ankunftEnde = new Function(/\nfunction ankunftEnde\([\s\S]*?\n\}\n/.exec(stand)[0] + "return ankunftEnde;")();
const ank = (leute, s = 12, id = "a1") => ({ ankunft: { id, s, leute } });
pruefe(ankunftEnde(ank([10, 0], 9, "a0"), ank([10, 0])).rot !== null, "Tausch provoziert 10 → 0: die Stimme ist ROT");
pruefe(ankunftEnde({}, ank([10, 9])).rot !== null, "Tausch 10 → 9: die Stimme ist ROT");
pruefe(ankunftEnde({}, ank([10, 10])).rot === null && /10 → 10/.test(ankunftEnde({}, ank([10, 10])).zeile), "Tausch 10 → 10: Zeile, still");
pruefe(ankunftEnde(ank([10, 0]), ank([10, 0])).zeile === null, "dasselbe Ende wie vorher: die Stimme schweigt");
pruefe(ankunftEnde({}, { ankunft: { id: "a1", ueberholt: "a2" } }).rot === null, "überholt: Zeile ohne Rot");
if (fehler.length) {
    console.error("SELBSTTEST ankunft-leute ROT:\n  " + fehler.join("\n  "));
    process.exit(1);
}
console.log("SELBSTTEST ankunft-leute: 16 von 16 (feuert provoziert, still ohne Bruch)");
