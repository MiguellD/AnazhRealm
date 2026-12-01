#!/usr/bin/env node
// gate:gefecht — DIE LINSE DES BUCHS DES GEFECHTS (gefecht-core.js, rollen-menge — Meisterkarte 2 mensch.macht.krieg).
// Sie fährt das Gesetz, wie die Welt es fährt (`gefechtLauf` aus dem Samen), über viele Gefechte zweier gleich starker Seiten
// von je zehn Kämpfern (krieg#2: „10 Kämpfer, Mensch gegen Mensch“ — der Angreifer gegen den Verteidiger), und urteilt die Lehre
// des Kerns (`gefechtLinse`): die Toten des Siegers und des Besiegten im Band der Profis (Krentz 1985), Flucht statt Tod, keine
// Vernichtung, kein Gefecht an der Uhr. Dazu nennt sie die Größen, die der Kern trägt, ohne sie zu urteilen (vierzig je Seite: das
// Band der Hopliten gilt der Schlacht von Tausenden — die Größe 10² ist die nächste Sprosse, krieg#3).
// --selftest: die Täter feuern beim Namen — „bisZumTod“ (kein Kämpfer bricht: GEFECHT_GESETZ.bruch), „todesFront“ (jeder
// Treffer in der Front tötet: GEFECHT_GESETZ.hieb.todFront), „blutJagd“ (der Verfolger tötet jeden: GEFECHT_GESETZ.hieb.todFlucht).
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const WURZEL = path.join(__dirname, "..");
const QUELLE = fs.readFileSync(path.join(WURZEL, "gefecht-core.js"), "utf8");
require(path.join(WURZEL, "samen-core.js"));

const SEITEN = [
    { n: 10, kraft: 1, rolle: "angreifer" },
    { n: 10, kraft: 1, rolle: "verteidiger" },
];
const GEFECHTE = 300;

// der Kern aus seiner Quelle — mit `ersetze` als Täter (eine Zeile des Gesetzes anders), in einem eigenen Namen
function kern(ersetze) {
    let s = QUELLE;
    for (const [a, b] of ersetze || []) {
        if (!s.includes(a)) throw new Error(`diag-gefecht: der Täter findet „${a}“ nicht im Kern — die Linse ist blind`);
        s = s.replace(a, b);
    }
    const ctx = { globalThis: null, __samenCore: globalThis.__samenCore };
    ctx.globalThis = ctx;
    vm.runInNewContext(s, ctx, { filename: "gefecht-core.js" });
    if (!ctx.__gefechtCore) throw new Error("diag-gefecht: der Kern trägt keinen Namensraum __gefechtCore");
    return ctx.__gefechtCore;
}

function urteile(G, seiten, n) {
    const akten = [];
    for (let s = 1; s <= n; s++) akten.push(G.gefechtLauf(s, seiten));
    return G.gefechtLinse(akten);
}

const p = (v) => (100 * v).toFixed(1) + " %";
function zeige(titel, L) {
    const z = L.zahlen;
    console.log(`  ${titel}: ${z.gefechte} Gefechte (${z.entschieden} entschieden, beide weichen ${p(z.beide)}) · Tote Sieger ${p(z.sieger)} · Besiegter ${p(z.besiegter)} · Überlebende je Toter des Besiegten ${z.fluchtStattTod.toFixed(2)} · Vernichtung ${p(z.vernichtung)} · Sieger über 10 % ${p(z.siegerUeberNie)}`); // prettier-ignore
}

const TAETER = [
    ["bisZumTod", "gefecht.flucht", [["bruch: Object.freeze({ angreifer: 0.2, verteidiger: 0.4,", "bruch: Object.freeze({ angreifer: 2, verteidiger: 2,"]]],
    ["todesFront", "gefecht.sieger", [["todFront: 0.45,", "todFront: 1,"]]],
    ["blutJagd", "gefecht.besiegter", [["todFlucht: 0.3 }", "todFlucht: 1 }"], ["jagdMal: 1.5,", "jagdMal: 6,"]]],
];

function main() {
    const t0 = Date.now();
    const selbst = process.argv.includes("--selftest");
    console.log("gate:gefecht — das Buch des Gefechts (gefecht-core.js): Flucht statt Tod im Band der Profis (Krentz 1985)");
    if (selbst) {
        const fehl = [];
        for (const [name, zeile, ersetze] of TAETER) {
            const L = urteile(kern(ersetze), SEITEN, 120);
            const trifft = L.rot.find((r) => r.startsWith(zeile));
            console.log(`  ${trifft ? "✅" : "❌"} Täter ${name} → ${trifft ? "ROT: " + trifft : "still grün (" + L.rot.join(" | ") + ")"}`);
            if (!trifft) fehl.push(name);
        }
        if (fehl.length) {
            console.log(`❌ ROT — SELBST-TEST: ${fehl.join(", ")} feuert nicht — die Linse ist blind`);
            process.exit(1);
        }
        console.log(`✅ SELBST-TEST: drei Täter feuern beim Namen (${Date.now() - t0} ms)`);
        return;
    }
    const G = kern();
    const L = urteile(G, SEITEN, GEFECHTE);
    zeige("zehn gegen zehn", L);
    const gross = urteile(G, SEITEN.map((s) => Object.assign({}, s, { n: 40 })), 60);
    zeige("vierzig gegen vierzig (genannt, nicht geurteilt — krieg#3)", gross);
    if (L.rot.length) {
        for (const r of L.rot) console.log("  ❌ " + r + " — Täter: gefecht-core.js GEFECHT_GESETZ");
        console.log(`❌ ROT — ${L.rot.length} Zeile(n) der Lehre (${Date.now() - t0} ms)`);
        process.exit(1);
    }
    console.log(`✅ GRÜN — Flucht statt Tod: der Sieger verliert ${p(L.zahlen.sieger)}, der Besiegte ${p(L.zahlen.besiegter)} (Krentz 1985: ≈ 5 % ↔ ≈ 14 %) (${Date.now() - t0} ms)`); // prettier-ignore
}
main();
