#!/usr/bin/env node
// =============================================================================
// diag-ort-faden.cjs — DER PLAN EINES ORTS IM FADEN, WIE IM SPIEL (fluss 36, Gebot 10: eine Klasse heilt an der Wurzel)
//
// Die Klasse: ein Kern, der im Ort-Faden ohne THREE rechnet, wirft dort — und kein Glied sah es, weil jeder Node-Weg der Kerne
// die Engine global setzt (welt-boot `studioKern`, `fadenScope`). Zweimal binnen 2 h am 6.12.: 5dbd9ffc (`teilKg` wiegt den Wagen
// aus seinen gebauten Teilen, vehicle-core `epocheStoff` → THREE.MeshStandardMaterial; geheilt d1e9c74d) und 1468e911
// (`glaubeKoerperSetzen` in `bauRezept`, zurückgenommen c5b80025). Am Markt Daetert stand ≈ 20 min Wald statt Dorf, die Folge urteilte
// den Zug grün.
//
// Der Lauf: der Faden selbst (welt-boot `fadenWieImSpiel`: voxel-worker.js mit der Tafel `FADEN_QUELLE`, ohne THREE) und der Wirt
// (dieselbe Lade-Folge mit THREE, er rechnet den Export wie die Foundry). Der Wirt exportiert einen Ort des Fernen Ostens, dessen
// Plan einen Wagen der Zeit (der Ring der Wende liest die Flotte, vehicle-core `wagenFuer` → `exportDrive`) und eine Halle des
// Glaubens trägt; der Faden plant ihn wie die Ort-Wahl (`ortPlan` voll und `nurBoden`, `platzImWasser`, `ortImWasser`). Ein Wurf
// ist ROT beim Namen, mit seiner Zeile.
//
// SELBST-TEST: der Scope des Fadens trägt kein THREE (ein Zugriff wirft beim Namen), der Plan trägt einen Wagen und eine Halle.
//
// Vorversuch an einem Kopf (die Dateien aus git, nicht aus dem Baum): `--gegen <kopf>`.
//
//   node scripts/diag-ort-faden.cjs                 der Baum
//   node scripts/diag-ort-faden.cjs --gegen 5dbd9ffc   der Faden am Kopf 5dbd9ffc (ROT: THREE is not defined)
// =============================================================================
"use strict";
const { fadenWieImSpiel, vm } = require("./lib/welt-boot.cjs");

const a = process.argv.slice(2);
const gi = a.indexOf("--gegen");
const kopf = gi >= 0 ? a[gi + 1] : null;
const gelesen = new Map(); // je Datei EIN git show (Wirt und Faden laden dieselben)
const lesen = kopf
    ? (f) => gelesen.get(f) ?? gelesen.set(f, require("child_process").execFileSync("git", ["show", `${kopf}:${f}`], { encoding: "utf8", maxBuffer: 1 << 28 })).get(f) // prettier-ignore
    : undefined;

// DER ORT DES LAUFS: Samen 15 am Rand des Fernen Ostens (−3 700 / −940), 14 Häuser im Monsun-Klima — sein Plan trägt den Schrein
// (japanisch · sakral:kirche) und die Wagen seiner Höfe (5dbd9ffc warf an ihm, d1e9c74d nicht)
const ORT = Object.freeze({ seed: 15, nH: 14, o: { x: -3700, z: -940 }, klima: { winter: 2, sommer: 26, spendeVerh: 1.4, niederschlagMm: 1500, schneeMmTag: 0 } }); // prettier-ignore

const t0 = Date.now();
const fehl = [];
let wirt, faden;
try {
    faden = fadenWieImSpiel({ lesen });
    wirt = fadenWieImSpiel({ three: true, lesen });
} catch (e) {
    console.error(`❌ ORT-FADEN: der Faden lädt nicht wie im Spiel — ${e.message}`);
    process.exit(1);
}
let ohneThree = false;
try {
    vm.runInContext("THREE.Vector3", faden);
} catch (e) {
    ohneThree = /THREE is not defined/.test(e.message);
}
const [FW, GW, F, G] = [wirt.__fachwerkCore, wirt.__gelaendeCore, faden.__fachwerkCore, faden.__gelaendeCore];
const { seed, nH, o, klima } = ORT;
const ex = FW.exportSettlement({ seed, nH, klima, hoehe: GW.hoehenRaster(GW.lageGrund(wirt.__samenCore.EINGANG, wirt.SimplexNoise), o.x, o.z, FW.trasseRahmen(nH)) }); // prettier-ignore
const hallen = (ex.slots || []).filter((h) => h.ov && /kirche|kapelle/.test(h.ov.programm || "") && /japanisch|chinesisch/.test(h.ov.kultur || "")).length; // prettier-ignore
const wagen = (ex.slots || []).filter((h) => /^hof|scheune|kaufhaus|schmiede|gasthaus/.test(String((h.ov && h.ov.programm) || h.rolle || ""))).length; // prettier-ignore
const plan = Object.assign(JSON.parse(JSON.stringify(ex)), { gemarkung: { anker: o, nachbarn: [{ x: o.x + 400, z: o.z }], weiler: [] } });
const ctx = Object.assign(G.ortCtx(G.lageGrund(faden.__samenCore.EINGANG, faden.SimplexNoise)), { fest: [], nachbarn: [{ x: o.x + 400, z: o.z }], anker: o }); // prettier-ignore
for (const [was, f] of [
    ["ortPlan", () => F.ortPlan(plan, o, ctx)],
    ["ortPlan nurBoden", () => F.ortPlan(plan, o, Object.assign({}, ctx, { nurBoden: true }))],
    ["platzImWasser", () => F.platzImWasser(plan, o, ctx)],
    ["ortImWasser", () => F.ortImWasser(plan, o, ctx)],
])
    try {
        f();
    } catch (e) {
        const wo = String(e.stack || "").split("\n").find((z) => /\.js:\d+/.test(z)) || "";
        fehl.push(`${was}: ${e.message}${wo ? ` (${wo.trim().replace(/^at /, "")})` : ""}`);
    }
const ms = Date.now() - t0;
const am = kopf ? ` am Kopf ${kopf}` : "";
console.log(`ORT IM FADEN${am}: Samen ${seed}, ${ex.slots.length} Häuser, Hallen ${hallen}, Höfe mit Wagen ${wagen}, ${ms} ms`);
if (!ohneThree || !hallen || !wagen) {
    console.error(`❌ SELBST-TEST ROT — der Lauf misst nichts: ohne THREE ${ohneThree} · Hallen ${hallen} · Höfe mit Wagen ${wagen} (Soll: ohne THREE, ≥ 1, ≥ 1)`); // prettier-ignore
    process.exit(1);
}
if (fehl.length) {
    console.error(`❌ ORT-FADEN ROT${am}: der Plan des Orts wirft im Faden ohne THREE — ${fehl.join(" · ")}`);
    process.exit(1);
}
console.log(`✅ ORT-FADEN GRÜN${am}: der Faden (voxel-worker.js, Tafel FADEN_QUELLE, ohne THREE) plant den Ort mit Schrein und Wagen ohne Wurf`); // prettier-ignore
