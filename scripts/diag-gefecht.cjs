#!/usr/bin/env node
// gate:gefecht — DIE LINSE DES BUCHS DES GEFECHTS (gefecht-core.js, rollen-menge — Meisterkarte 2 mensch.macht.krieg).
// Sie fährt das Gesetz, wie die Welt es fährt (`gefechtLauf` aus dem Samen), über viele Gefechte zweier gleich starker Seiten
// von je zehn Kämpfern (krieg#2: „10 Kämpfer, Mensch gegen Mensch“ — der Angreifer gegen den Verteidiger), und urteilt die Lehre
// des Kerns (`gefechtLinse`): die Toten des Siegers und des Besiegten im Band der Profis (Krentz 1985), Flucht statt Tod, keine
// Vernichtung, kein Gefecht an der Uhr — und die Sprossen der Größe gegen ihr Soll (krieg#3 die Höhe, krieg#4 die Flanke). Dazu nennt sie die Größen, die der Kern trägt, ohne sie zu urteilen (vierzig je Seite: das
// Band der Hopliten gilt der Schlacht von Tausenden — die Größe 10² ist die nächste Sprosse, krieg#3).
// --selftest: die Täter feuern beim Namen — „bisZumTod“ (kein Kämpfer bricht: GEFECHT_GESETZ.bruch), „todesFront“ (jeder
// Treffer in der Front tötet: GEFECHT_GESETZ.hieb.todFront), „blutJagd“ (der Verfolger tötet jeden: GEFECHT_GESETZ.hieb.todFlucht).
"use strict";
require("./lib/urteil-zeile.cjs").wache();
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

function urteile(G, seiten, n, opt) {
    const akten = [];
    for (let s = 1; s <= n; s++) akten.push(G.gefechtLauf(s, seiten, opt));
    return Object.assign(G.gefechtLinse(akten), { akten });
}

// die Sprossen der Größe (krieg#3, krieg#4): je 50 gleich starke Kämpfer — die Quote der Seite 0 an den entschiedenen Gefechten
const JE = { n: 50, kraft: 1, rolle: "angreifer" };
const HANG = (x, z) => -0.3 * z; // die Seite 0 (z < 0) steht am Hang, 0,3 m je m (17°)
function quoteSieg0(G, seiten, n, opt) {
    const { akten } = urteile(G, seiten, n, opt);
    const ent = akten.filter((a) => a.sieger >= 0);
    return { quote: ent.filter((a) => a.sieger === 0).length / Math.max(1, ent.length), ent: ent.length, n };
}
function sprossen(G, n, nur) {
    const L = G.GEFECHT_GESETZ.lehre,
        rot = [];
    const hoehe = nur !== "flanke" ? quoteSieg0(G, [Object.assign({ haelt: true }, JE), JE], n, { hoehe: HANG }) : null;
    const flanke = nur !== "hoehe" ? quoteSieg0(G, [JE, Object.assign({ flanke: 5 }, JE)], n) : null;
    if (hoehe && !(hoehe.quote >= L.hoehe)) rot.push(`gefecht.hoehe die Seite am Hang gewinnt ${p(hoehe.quote)} < ${p(L.hoehe)} (krieg#3)`);
    if (flanke && !(1 - flanke.quote >= L.flanke)) rot.push(`gefecht.flanke die umfasste Seite bricht ${p(1 - flanke.quote)} < ${p(L.flanke)} (krieg#4)`);
    return { hoehe, flanke, rot };
}

const p = (v) => (100 * v).toFixed(1) + " %";
function zeige(titel, L) {
    const z = L.zahlen;
    console.log(`  ${titel}: ${z.gefechte} Gefechte (${z.entschieden} entschieden, beide weichen ${p(z.beide)}) · Tote Sieger ${p(z.sieger)} · Besiegter ${p(z.besiegter)} · Überlebende je Toter des Besiegten ${z.fluchtStattTod.toFixed(2)} · Vernichtung ${p(z.vernichtung)} · Sieger über 10 % ${p(z.siegerUeberNie)}`); // prettier-ignore
}

const TAETER = [
    ["bisZumTod", "gefecht.flucht", [["bruch: Object.freeze({ angreifer: 0.2, verteidiger: 0.4,", "bruch: Object.freeze({ angreifer: 2, verteidiger: 2,"]]],
    ["todesFront", "gefecht.besiegter", [["todFront: 0.6,", "todFront: 1,"]]],
    ["flacherHang", "gefecht.hoehe", [["gelaende: Object.freeze({ vorteil: 0.3,", "gelaende: Object.freeze({ vorteil: 0,"]]],
    ["flankeBlind", "gefecht.flanke", [["schwelleMal: 0.5, hiebMal: 2 }", "schwelleMal: 1, hiebMal: 1 }"]]],
    ["blutJagd", "gefecht.besiegter", [["todFlucht: 0.3 }", "todFlucht: 1 }"], ["jagdMal: 1,", "jagdMal: 6,"]]],
];

function main() {
    const t0 = Date.now();
    const selbst = process.argv.includes("--selftest");
    console.log("gate:gefecht — das Buch des Gefechts (gefecht-core.js): Flucht statt Tod im Band der Profis (Krentz 1985)");
    if (selbst) {
        const fehl = [];
        for (const [name, zeile, ersetze] of TAETER) {
            const K = kern(ersetze),
                L = zeile === "gefecht.hoehe" || zeile === "gefecht.flanke" ? sprossen(K, 100, zeile.slice(8)) : urteile(K, SEITEN, 120);
            const trifft = L.rot.find((r) => r.startsWith(zeile));
            console.log(`  ${trifft ? "✅" : "❌"} Täter ${name} → ${trifft ? "ROT: " + trifft : "still grün (" + L.rot.join(" | ") + ")"}`);
            if (!trifft) fehl.push(name);
        }
        if (fehl.length) {
            console.log(`❌ ROT — SELBST-TEST: ${fehl.join(", ")} feuert nicht — die Linse ist blind`);
            process.exit(1);
        }
        console.log(`✅ SELBST-TEST: ${TAETER.length} Täter feuern beim Namen (${Date.now() - t0} ms)`);
        return;
    }
    const G = kern();
    const L = urteile(G, SEITEN, GEFECHTE);
    zeige("zehn gegen zehn", L);
    const gross = urteile(G, SEITEN.map((s) => Object.assign({}, s, { n: 40 })), 60);
    zeige("vierzig gegen vierzig (genannt, nicht geurteilt — die Hopliten-Bänder gelten der Linie von Tausenden)", gross);
    const S = sprossen(G, 100);
    console.log(`  krieg#3 die Seite am Hang (hält, 17°) gewinnt ${p(S.hoehe.quote)} von ${S.hoehe.ent} entschiedenen (Soll ≥ ${p(G.GEFECHT_GESETZ.lehre.hoehe)})`); // prettier-ignore
    console.log(`  krieg#4 die umfasste Seite (fünf in ihrer Flanke) bricht ${p(1 - S.flanke.quote)} von ${S.flanke.ent} entschiedenen (Soll ≥ ${p(G.GEFECHT_GESETZ.lehre.flanke)})`); // prettier-ignore
    const rot = L.rot.concat(S.rot);
    if (rot.length) {
        for (const r of rot) console.log("  ❌ " + r + " — Täter: gefecht-core.js GEFECHT_GESETZ");
        console.log(`❌ ROT — ${rot.length} Zeile(n) der Lehre (${Date.now() - t0} ms)`);
        process.exit(1);
    }
    console.log(`✅ GRÜN — Flucht statt Tod: der Sieger verliert ${p(L.zahlen.sieger)}, der Besiegte ${p(L.zahlen.besiegter)} (Krentz 1985: ≈ 5 % ↔ ≈ 14 %) (${Date.now() - t0} ms)`); // prettier-ignore
}
main();
