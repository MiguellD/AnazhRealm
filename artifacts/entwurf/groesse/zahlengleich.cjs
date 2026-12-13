// DER BEWEIS ZAHLENGLEICH (einbauer5 13.12.): der Kern (menge-core GROESSE.szene) gegen den Entwurf (index.html, sein Skript in
// einer node-VM mit der Adresse als location.search, ohne GL) — je Parameter-Satz die Menge (ST, DY nach k Schritten des Gedränges),
// der Leib (buildPerson), die Kulisse (BLD, PR, NEARB), die Sicht (camPos) und die Sonne (LVP). Differenz 0 oder rot.
// Dazu die Zählung: die Funktionen des Entwurfs (jede `function x` und jede `const x = (…) =>` der obersten Ebene) und welche davon
// wortgleich im Kern stehen; die übrigen sind das GL des Entwurfs, das die Bühne trägt (kreuzung-buehne.js).
// node artifacts/entwurf/groesse/zahlengleich.cjs
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const root = path.resolve(__dirname, "../../..");
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8").replace(/\r/g, "");
const skript = html.slice(html.indexOf("<script>") + 8, html.lastIndexOf("</script>"));
require(path.join(root, "menge-core.js"));
const G = globalThis.__mengeCore.GROESSE;
// der Entwurf in der VM: alles bis vor das GL, dann der Leib bis buildWorld(), die Sicht, inv4, der Anfang der Uhr
const cut = (a, b, mit) => { const i = skript.indexOf(a), e = skript.indexOf(b, i + 1); if (i < 0 || e < 0) throw new Error("Marke fehlt: " + (i < 0 ? a : b)); return skript.slice(i, mit ? e + b.length : e); };
const entwurfText = [
    cut("'use strict';", "// ---------------------------------------------------------------- GL"),
    cut("// ============================================================ PERSON MESH", "buildWorld();\n", true),
    cut("let camYaw=", "let drag=null;"),
    cut("function inv4(m){", "\n// ============================================================ FRAME"),
    cut("let inShadow=false,simT=P.t0", "function resize(){"),
].join("\n") + "\n;({ P, people, ST, DY, stepCrowd, PM: buildPerson(), BLD, PR, NEARB, cam: camPos(), LVP, SUN, rng });";
function entwurf(adresse) { return vm.runInNewContext(entwurfText, { location: { search: "?" + adresse }, URLSearchParams, Math, Float32Array, Uint16Array, Map, performance, console }); }
function kern(adresse) { const s = G.szene(new URLSearchParams(adresse)); return { P: s.P, people: s.people, ST: s.ST, DY: s.DY, stepCrowd: s.stepCrowd, PM: s.buildPerson(), BLD: s.BLD, PR: s.PR, NEARB: s.NEARB, cam: s.camPos(), LVP: s.LVP, SUN: s.SUN }; }
const diff = (a, b) => { a = Array.from(a); b = Array.from(b); if (a.length !== b.length) return Infinity; let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m; };
const SAETZE = ["", "pop=nl&seed=11", "pop=mars&n=400", "pop=pyg&n=1500&seed=3&zoom=0.6&yaw=0.3", "pop=jp&g=1.62&t=4"];
let rot = 0, pruef = 0;
for (const a of SAETZE) {
    const E = entwurf(a), K = kern(a);
    const zeile = [];
    const pr = (name, d) => { pruef++; if (d !== 0) rot++; zeile.push(`${name} ${d}`); };
    pr("ST", diff(E.ST, K.ST)); pr("DY0", diff(E.DY, K.DY)); pr("PM.A", diff(E.PM.A, K.PM.A)); pr("PM.I", diff(E.PM.I, K.PM.I)); pr("BLD", diff(E.BLD, K.BLD)); pr("PR", diff(E.PR, K.PR));
    pr("NEARB", Math.abs(E.NEARB - K.NEARB)); pr("cam", diff(E.cam, K.cam)); pr("LVP", diff(E.LVP, K.LVP)); pr("SUN", diff(E.SUN, K.SUN));
    for (let k = 0; k < 40; k++) { const dt = [0.016, 0.033, 0.05][k % 3]; E.stepCrowd(dt, k * dt); K.stepCrowd(dt, k * dt); }
    pr("DY40", diff(E.DY, K.DY));
    console.log(`?${a || "(Szene)"}: ${zeile.join(" · ")}`);
}
// die Zählung der Funktionen
const oben = [...skript.matchAll(/^(?:function\s+([A-Za-z_]\w*)\s*\(|const\s+([A-Za-z_]\w*)\s*=\s*(?:\([^)]*\)|[A-Za-z_]\w*)\s*=>)/gm)].map((m) => m[1] || m[2]);
const fn = [...new Set(oben)];
const imKern = fn.filter((n) => G.NAMEN.includes(n));
console.log(`FUNKTIONEN des Entwurfs ${fn.length}, wortgleich im Kern ${imKern.length}: ${imKern.join(" · ")}`);
console.log(`  das GL des Entwurfs (die Bühne kreuzung-buehne.js): ${fn.filter((n) => !imKern.includes(n)).join(" · ")}`);
console.log(`ZAHLENGLEICH: ${pruef - rot} von ${pruef} Prüfungen Differenz 0${rot ? ` — ${rot} ROT` : ""}`);
process.exitCode = rot ? 1 : 0;
