"use strict";
/* global process, console */
// scripts/kern-umzug.cjs — DER UMZUG EINER GESETZ-FAMILIE aus einem Kern in einen eigenen (Teilung von fachwerk-core.js, 4.12.;
// die Form von stadt-core-1). Die Familie ist eine Folge oberster Anweisungen der IIFE des Quell-Kerns (`--von` bis `--bis`, je
// beim Namen, den die Anweisung erklärt; `--bleibt` nimmt einzelne heraus). Ihr Text zieht WÖRTLICH um, samt der Kommentare
// davor; geändert wird nur jede Referenz über die Kante (eslint-scope, je Bezeichner):
//   · im umgezogenen Text liest ein Name des Quell-Kerns je Ruf am Namensraum (`fachwerkKern().X`) — fehlt X im Namensraum,
//     trägt der Quell-Kern ihn als neuen Schlüssel (am Ende seines Namensraums, „kern-umzug: <ziel> liest es je Ruf“);
//   · im Quell-Kern liest ein umgezogener Name je Ruf am neuen Namensraum (`flurKern().X`), sein Schlüssel im Namensraum des
//     Quell-Kerns wird ein Getter (`get X() { return flurKern().X; }`) — kein Leser draußen ändert sich, der heiße Tausch des
//     neuen Kerns trifft jeden Leser.
// Der neue Kern lädt VOR dem Quell-Kern (Manifest `liest`, wie die Stadt): ein umgezogener Text, der beim LADEN (im Rumpf der
// IIFE, nicht in einer Funktion) einen Namen des Quell-Kerns liest, bricht den Umzug beim Namen (die Anweisung bleibt mit
// `--bleibt`); ebenso ein Schreiber über die Kante und ein Name des Quell-Kerns, den der Quell-Kern nach dem Laden neu setzt.
// Ladezeit-Leser im Quell-Kern (außerhalb des Namensraums) stehen als Hinweis da: sie lesen beim Laden den neuen Kern.
//
//   node scripts/kern-umzug.cjs --quelle fachwerk-core.js --ziel flur-core.js --ns __flurCore --kern flurKern \
//        --von FLUR_GESETZ --bis flurArbeit [--bleibt A,B] [--auch C,D] [--titel "…"] [--nach stadtKern] [--schreiben]
// `--bleibt` nimmt Anweisungen beim Namen, den sie erklären, oder beim Zeichen `@<Zeile>` (die Zeile, in der sie beginnt: eine
// Anweisung ohne Namen wie `PRESETS[x] = …`); `--auch` nimmt einzelne Anweisungen außerhalb der Folge beim Namen dazu (ein Gesetz,
// das die Familie liest, während der Quell-Kern lädt: es stünde sonst am Namensraum, den der Quell-Kern erst am Ende setzt).
// Ohne --schreiben nur der Bericht (was zieht, was über die Kante liest, die neuen Schlüssel). §9: die Schlüssel des neuen Namensraums
// gehören in die Erklärung (docs/studio-vertrag.md „Stand der Gesetz-Kerne“), Manifest und Lader zieht der Macher.
require("./lib/urteil-zeile.cjs").wache(); // Lehre 6: eine gedruckte ROTE Zeile bei Exit 0 wird Exit 1
const fs = require("fs");
const path = require("path");
const espree = require("espree");
const escope = require("eslint-scope");

const ROOT = path.join(__dirname, "..");
const argv = process.argv.slice(2);
const opt = (n, d) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : d);

function umzug(text, o) {
    const ast = espree.parse(text, { ecmaVersion: "latest", range: true, loc: true });
    const sm = escope.analyze(ast, { ecmaVersion: 2022 });
    const iife = ast.body.find((s) => s.type === "ExpressionStatement" && s.expression.type === "CallExpression" && s.expression.callee.type === "FunctionExpression"); // prettier-ignore
    if (!iife) throw new Error("kern-umzug: der Quell-Kern ist keine IIFE");
    const fn = iife.expression.callee;
    const fnScope = sm.acquire(fn);
    const rootName = fn.params[0] && fn.params[0].name;
    const body = fn.body.body;
    const erklaert = (st) => fnScope.variables.filter((v) => v.defs.some((d) => d.node.range[0] >= st.range[0] && d.node.range[1] <= st.range[1])).map((v) => v.name); // prettier-ignore
    const idx = (name) => {
        const i = body.findIndex((st) => erklaert(st).includes(name));
        if (i < 0) throw new Error(`kern-umzug: keine Anweisung erklärt ${name}`);
        return i;
    };
    const [i0, i1] = [idx(o.von), idx(o.bis)];
    if (i1 < i0) throw new Error("kern-umzug: --bis steht vor --von");
    const bleibt = new Set(o.bleibt || []);
    const bleibtZeile = new Set([...bleibt].filter((b) => b[0] === "@").map((b) => +b.slice(1)));
    const sel = new Set();
    for (let i = i0; i <= i1; i++) if (!erklaert(body[i]).some((n) => bleibt.has(n)) && !bleibtZeile.has(body[i].loc.start.line)) sel.add(i); // prettier-ignore
    // `--auch A,B`: einzelne Anweisungen außerhalb der Folge ziehen mit (je beim Namen, den sie erklären) — die Familie liest sie beim Laden
    for (const n of o.auch || []) sel.add(idx(n));
    // der Text je Anweisung: ab der Zeile nach dem Ende der vorigen bis zum Ende ihrer letzten Zeile (die Kommentare davor ziehen mit)
    const zeilenEnde = (p) => { const k = text.indexOf("\n", p); return k < 0 ? text.length : k; }; // prettier-ignore
    const stueck = (i) => [zeilenEnde(i ? body[i - 1].range[1] : fn.body.range[0]) + 1, zeilenEnde(body[i].range[1]) + 1];
    const imSel = (p) => [...sel].some((i) => p >= stueck(i)[0] && p < stueck(i)[1]);
    const bewegt = new Set();
    for (const v of fnScope.variables) if (v.defs.length && imSel(v.defs[0].name.range[0])) bewegt.add(v.name);
    // DER ZUGRIFF AUF EINEN KERN BEIM NAMEN (`stadtKern()`, `ausstattungKern()`: eine Funktion, die nur `root.__xCore` liest) zieht nicht
    // über die Kante — der neue Kern trägt seine eigene Kopie (wie jeder Kern sein `fachwerkKern()`), so liest er den anderen Kern
    // je Ruf am globalen Namen, auch beim Laden (der andere Kern lädt vor ihm), nie über den Namensraum des Quell-Kerns
    const kopie = new Map();
    for (const st of body)
        if (st.type === "FunctionDeclaration" && /^[a-z][A-Za-z]*Kern$/.test(st.id.name) && st.id.name !== o.kern && !bewegt.has(st.id.name)) { // prettier-ignore
            const t = text.slice(st.range[0], st.range[1]);
            if (t.includes(`${rootName}.__`) && t.split("\n").length <= 8) kopie.set(st.id.name, t);
        }
    // der Namensraum des Quell-Kerns: `root.__xCore = { … }` (oder Object.freeze({ … }))
    let ns = null;
    for (const st of body)
        if (st.type === "ExpressionStatement" && st.expression.type === "AssignmentExpression" && st.expression.left.type === "MemberExpression" && st.expression.left.object.name === rootName) { // prettier-ignore
            const r = st.expression.right;
            ns = r.type === "ObjectExpression" ? r : r.type === "CallExpression" && r.arguments[0] && r.arguments[0].type === "ObjectExpression" ? r.arguments[0] : null; // prettier-ignore
        }
    if (!ns) throw new Error("kern-umzug: der Namensraum des Quell-Kerns ist nicht zu finden");
    const nsSchluessel = new Set(ns.properties.filter((p) => p.type === "Property").map((p) => (p.key.name || p.key.value)));
    const inNs = (p) => p >= ns.range[0] && p < ns.range[1];
    const ladezeit = (r) => { let s = r.from; while (s && s.type !== "function") s = s.upper; return s === fnScope; }; // prettier-ignore
    const edits = [], fehler = [], hinweis = [], liestQuelle = new Set(), getter = new Map();
    const eigenerName = (p) => ns.properties.find((q) => q.type === "Property" && q.value.range[0] <= p && p < q.value.range[1]);
    for (const v of fnScope.variables) {
        if (!v.defs.length) continue;
        const vBewegt = bewegt.has(v.name);
        if (kopie.has(v.name)) {
            if (!v.references.some((r) => imSel(r.identifier.range[0]))) kopie.delete(v.name);
            continue;
        }
        const schreibtNachLaden = v.references.some((r) => r.isWrite() && !r.init && !ladezeit(r));
        for (const r of v.references) {
            const p = r.identifier.range[0];
            const rBewegt = imSel(p);
            if (rBewegt === vBewegt) continue;
            if (r.isWrite()) { fehler.push(`${v.name}: ein Schreiber über die Kante (Zeile ${r.identifier.loc.start.line})`); continue; } // prettier-ignore
            if (rBewegt) {
                if (ladezeit(r)) fehler.push(`${v.name}: der umgezogene Text liest ihn beim Laden (Zeile ${r.identifier.loc.start.line}) — die Anweisung bleibt (--bleibt)`); // prettier-ignore
                if (schreibtNachLaden) fehler.push(`${v.name}: der Quell-Kern setzt ihn nach dem Laden neu — der Namensraum trüge einen alten Wert`); // prettier-ignore
                liestQuelle.add(v.name);
                edits.push({ a: r.identifier.range[0], b: r.identifier.range[1], t: `${o.quelleKern}().${v.name}` });
            } else {
                // ein umgezogener Name, den der neue Kern nach dem Laden neu setzt: sein Schlüssel im Namensraum trüge den alten Wert
                if (schreibtNachLaden) fehler.push(`${v.name}: der neue Kern setzt ihn nach dem Laden neu, der Quell-Kern liest ihn (Zeile ${r.identifier.loc.start.line})`); // prettier-ignore
                const prop = inNs(p) && eigenerName(p);
                if (prop && prop.value === r.identifier) { getter.set(prop, v.name); continue; }
                if (ladezeit(r)) hinweis.push(`${v.name}: der Quell-Kern liest ihn beim Laden (Zeile ${r.identifier.loc.start.line}) — der neue Kern lädt davor`); // prettier-ignore
                edits.push({ a: r.identifier.range[0], b: r.identifier.range[1], t: `${o.kern}().${v.name}` });
            }
        }
    }
    // die Kurzschrift `{ X }` über die Kante: espree trägt key und value als denselben Knoten — sie wird ausgeschrieben
    const kurz = new Set();
    espreeWalk(ast, (n) => { if (n.type === "Property" && n.shorthand) kurz.add(n.value.range[0]); }); // prettier-ignore
    for (const e of edits) if (kurz.has(e.a)) e.t = `${text.slice(e.a, e.b)}: ${e.t}`;
    for (const [prop, name] of getter) edits.push({ a: prop.range[0], b: prop.range[1], t: `get ${prop.key.name || prop.key.value}() {\n            return ${o.kern}().${name};\n        }` }); // prettier-ignore
    if (fehler.length) return { fehler: [...new Set(fehler)], bewegt: [...bewegt] };
    // die neuen Schlüssel des Quell-Kerns: was der umgezogene Text liest und der Namensraum noch nicht trägt
    const neu = [...liestQuelle].filter((n) => !nsSchluessel.has(n)).sort();
    const nsEnde = text.lastIndexOf("}", ns.range[1] - 1);
    if (neu.length) edits.push({ rest: true, a: nsEnde, b: nsEnde, t: `    // kern-umzug ${o.ziel}: der umgezogene Text liest diese Namen je Ruf am Namensraum\n` + neu.map((n) => `        ${n}: ${n},\n`).join("") + "    " }); // prettier-ignore
    // der Zugriff auf den neuen Kern beim Namen (nach `--nach`, wie stadtKern)
    const nachSt = body[idx(o.nach)];
    const nachEnde = zeilenEnde(nachSt.range[1]) + 1;
    edits.push({ rest: true, a: nachEnde, b: nachEnde, t: zugriff(o.kern, o.ns, o.ziel, rootName, o.quelle, o.titel) });
    // die umgezogenen Stücke heraus, ihr Text (mit den Ersetzungen darin) in den neuen Kern
    const stuecke = [...sel].sort((a, b) => a - b).map(stueck);
    const mitEdits = (a, b, rest) => {
        let s = "", p = a;
        const hier = (e) => (e.rest ? rest && e.a >= a && e.a <= b : e.a >= a && e.b <= b && e.a < b);
        for (const e of edits.filter(hier).sort((x, y) => x.a - y.a)) { s += text.slice(p, e.a) + e.t; p = e.b; } // prettier-ignore
        return s + text.slice(p, b);
    };
    const umgezogen = stuecke.map(([a, b]) => mitEdits(a, b, false)).join("");
    let quelle = "", p = 0;
    for (const [a, b] of stuecke) { quelle += mitEdits(p, a, true); p = b; } // prettier-ignore
    quelle += mitEdits(p, text.length, true);
    const namen = [...bewegt];
    const kopien = [...kopie.values()].map((t) => `    // der Zugriff beim Namen, kopiert aus ${o.quelle} (kern-umzug: kein Weg über das Haus-Buch)\n    ${t}\n`).join(""); // prettier-ignore
    const ziel = kopf(o, rootName) + kopien + umgezogen + `\n    ${rootName}.${o.ns} = Object.freeze({\n` + namen.map((n) => `        ${n}: ${n},\n`).join("") + `        VERSION: VERSION,\n        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik\n        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt\n    });\n})(typeof self !== "undefined" ? self : globalThis);\n`; // prettier-ignore
    return { quelle, ziel, bewegt: namen, neu, getter: [...getter.values()], hinweis, zeilen: stuecke.reduce((s, [a, b]) => s + text.slice(a, b).split("\n").length - 1, 0) }; // prettier-ignore
}
// DIE FAMILIE AN DER NAHT (`--naht __fachwerkNaht`, das EINE Familien-Muster des Hauses, wie phyto e65faaae: phyto-blatt.js …
// phyto-core.js): die Folge zieht WÖRTLICH in eine Datei `<stamm>-<familie>.js` ohne eigenen Namensraum — KEIN Name ändert sich.
// Die Familie legt ihre Namen auf die Naht (`Object.assign(N, {…})`), bindet die Namen des Quell-Kerns und der anderen Familien
// (`let a, b; const binde = () => ({ a, b } = N)`: beim Laden und noch einmal, wenn der Quell-Kern sie schließt); der Quell-Kern
// liest die Namen jeder Familie oben aus der Naht (`const { … } = N;`) und schließt sie am Ende (seine Namen auf die Naht, jedes
// `binde`, `delete root.__xNaht`). Die Familie lädt in der Zeile des Kerns im Manifest VOR ihm (`scripts`). ROT beim Namen wie oben;
// dazu: ein Name des Quell-Kerns, den die Familie beim Laden liest (er steht erst am Ende auf der Naht) — es sei denn, er kommt aus
// einer Familie, die vor ihr lädt.
function familie(text, o) {
    // die Namen als Objekt-Muster: eine Zeile bis 132 Zeichen, sonst je Zeile so viele, wie in 120 passen (Einzug + 4)
    const liste = (namen, einzug, vorn) => {
        if (!namen.length) return "{}";
        const eine = `{ ${namen.join(", ")} }`;
        if (einzug.length + vorn + eine.length <= 132) return eine;
        const zeilen = [];
        for (const n of namen)
            if (zeilen.length && zeilen[zeilen.length - 1].length + n.length + 2 <= 120) zeilen[zeilen.length - 1] += " " + n + ",";
            else zeilen.push(n + ",");
        return "{\n" + zeilen.map((z) => einzug + "    " + z + "\n").join("") + einzug + "}";
    };
    const ast = espree.parse(text, { ecmaVersion: "latest", range: true, loc: true });
    const sm = escope.analyze(ast, { ecmaVersion: 2022 });
    const iife = ast.body.find((s) => s.type === "ExpressionStatement" && s.expression.type === "CallExpression" && s.expression.callee.type === "FunctionExpression"); // prettier-ignore
    if (!iife) throw new Error("kern-umzug: der Quell-Kern ist keine IIFE");
    const fn = iife.expression.callee;
    const fnScope = sm.acquire(fn);
    const rootName = fn.params[0] && fn.params[0].name;
    const body = fn.body.body;
    const erklaert = (st) => fnScope.variables.filter((v) => v.defs.some((d) => d.node.range[0] >= st.range[0] && d.node.range[1] <= st.range[1])).map((v) => v.name); // prettier-ignore
    const idx = (name) => {
        const i = body.findIndex((st) => erklaert(st).includes(name));
        if (i < 0) throw new Error(`kern-umzug: keine Anweisung erklärt ${name}`);
        return i;
    };
    // die Naht des Quell-Kerns: `const N = root.__xNaht;` und je Familie `const { … } = N;`
    const istNahtN = (st) => st.type === "VariableDeclaration" && st.declarations.length === 1 && st.declarations[0].id.name === "N" && st.declarations[0].init && st.declarations[0].init.type === "MemberExpression" && st.declarations[0].init.property.name === o.naht; // prettier-ignore
    const istNahtLesen = (st) => st.type === "VariableDeclaration" && st.declarations.length === 1 && st.declarations[0].id.type === "ObjectPattern" && st.declarations[0].init && st.declarations[0].init.type === "Identifier" && st.declarations[0].init.name === "N"; // prettier-ignore
    const nahtN = body.find(istNahtN);
    const nahtNamen = new Set(body.filter(istNahtLesen).flatMap((st) => st.declarations[0].id.properties.map((p) => p.value.name)));
    const [i0, i1] = [idx(o.von), idx(o.bis)];
    if (i1 < i0) throw new Error("kern-umzug: --bis steht vor --von");
    const bleibt = new Set(o.bleibt || []);
    const bleibtZeile = new Set([...bleibt].filter((b) => b[0] === "@").map((b) => +b.slice(1)));
    const sel = new Set();
    for (let i = i0; i <= i1; i++) if (!erklaert(body[i]).some((n) => bleibt.has(n)) && !bleibtZeile.has(body[i].loc.start.line)) sel.add(i); // prettier-ignore
    for (const n of o.auch || []) sel.add(idx(n));
    for (const i of sel) if (istNahtN(body[i]) || istNahtLesen(body[i])) throw new Error("kern-umzug: die Naht des Quell-Kerns zieht nicht um");
    const zeilenEnde = (p) => { const k = text.indexOf("\n", p); return k < 0 ? text.length : k; }; // prettier-ignore
    const stueck = (i) => [zeilenEnde(i ? body[i - 1].range[1] : fn.body.range[0]) + 1, zeilenEnde(body[i].range[1]) + 1];
    const imSel = (p) => [...sel].some((i) => p >= stueck(i)[0] && p < stueck(i)[1]);
    const bewegt = new Set();
    for (const v of fnScope.variables) if (v.defs.length && imSel(v.defs[0].name.range[0])) bewegt.add(v.name);
    const fehler = [], hinweis = [], binden = new Set(), liestQuelle = new Set();
    for (const n of ["N", "binde"]) if (bewegt.has(n)) fehler.push(`${n}: der Name gehört der Naht`);
    // der Zugriff auf einen Kern beim Namen (`stadtKern()`): die Familie trägt ihre Kopie (er liest den globalen Namen, auch beim Laden)
    const kopie = new Map();
    for (const st of body)
        if (st.type === "FunctionDeclaration" && /^[a-z][A-Za-z]*Kern$/.test(st.id.name) && !bewegt.has(st.id.name)) {
            const t = text.slice(st.range[0], st.range[1]);
            if (t.includes(`${rootName}.__`) && t.split("\n").length <= 8) kopie.set(st.id.name, t);
        }
    const ladezeit = (r) => { let s = r.from; while (s && s.type !== "function") s = s.upper; return s === fnScope; }; // prettier-ignore
    for (const v of fnScope.variables) {
        if (!v.defs.length) continue;
        const vBewegt = bewegt.has(v.name);
        if (kopie.has(v.name)) {
            if (!v.references.some((r) => imSel(r.identifier.range[0]))) kopie.delete(v.name);
            continue;
        }
        const schreibtNachLaden = v.references.some((r) => r.isWrite() && !r.init && !ladezeit(r));
        for (const r of v.references) {
            const p = r.identifier.range[0];
            const rBewegt = imSel(p);
            if (rBewegt === vBewegt) continue;
            const z = r.identifier.loc.start.line;
            if (r.isWrite()) { fehler.push(`${v.name}: ein Schreiber über die Kante (Zeile ${z})`); continue; } // prettier-ignore
            if (rBewegt) {
                binden.add(v.name);
                if (nahtNamen.has(v.name)) continue; // der Name einer Familie, die vor dieser lädt: er steht beim Laden auf der Naht
                if (ladezeit(r)) fehler.push(`${v.name}: die Familie liest ihn beim Laden (Zeile ${z}) — er steht erst am Ende des Quell-Kerns auf der Naht (--bleibt / --auch)`); // prettier-ignore
                if (schreibtNachLaden) fehler.push(`${v.name}: der Quell-Kern setzt ihn nach dem Laden neu — die Naht trüge einen alten Wert`);
                liestQuelle.add(v.name);
            } else {
                if (schreibtNachLaden) fehler.push(`${v.name}: die Familie setzt ihn nach dem Laden neu, der Quell-Kern liest ihn (Zeile ${z}) — er läse einen alten Wert`); // prettier-ignore
                if (ladezeit(r) && !hinweis.some((h) => h.startsWith(v.name + ":"))) hinweis.push(`${v.name}: der Quell-Kern liest ihn beim Laden (Zeile ${z}) — die Familie lädt davor`); // prettier-ignore
            }
        }
    }
    if (fehler.length) return { fehler: [...new Set(fehler)], bewegt: [...bewegt] };
    // der Quell-Kern: die Stücke heraus; oben die Naht (beim ersten Mal) und das Lesen dieser Familie; am Ende seine Namen auf die
    // Naht (die Zeile wächst je Familie) und das Schließen
    const edits = [];
    const namen = [...bewegt];
    const lesen = `    // ${o.ziel}${o.titel ? " — " + o.titel : ""} (kern-umzug --naht)\n    const ${liste(namen, "    ", 15)} = N;\n`;
    const nsSt = body.find((st) => st.type === "ExpressionStatement" && st.expression.type === "AssignmentExpression" && st.expression.left.type === "MemberExpression" && st.expression.left.object.name === rootName && /^__\w+Core$/.test(st.expression.left.property.name)); // prettier-ignore
    if (!nsSt) throw new Error("kern-umzug: der Namensraum des Quell-Kerns ist nicht zu finden");
    const vorNs = zeilenEnde(body[body.indexOf(nsSt) - 1].range[1]) + 1;
    const zuweisung = body.find((st) => st.type === "ExpressionStatement" && st.expression.type === "CallExpression" && st.expression.callee.type === "MemberExpression" && st.expression.callee.object.name === "Object" && st.expression.callee.property.name === "assign" && st.expression.arguments[0] && st.expression.arguments[0].name === "N"); // prettier-ignore
    if (!nahtN) {
        const stamm = o.quelle.replace(/-core\.js$/, "");
        const anfang = zeilenEnde(body[0].range[1]) + 1; // nach "use strict"
        edits.push({ a: anfang, t: `    // DIE NAHT DER FAMILIEN (das Familien-Muster des Hauses, wie phyto-core): ${o.quelle} steht in Familien \`${stamm}-*.js\`, die\n    // vor dieser Datei laden (cores.manifest.json \`scripts\`), ihre Namen auf die Naht legen; hier liest das Buch die Namen jeder\n    // Familie, am Ende legt es seine eigenen dazu und bindet jede Familie. Der Namensraum bleibt EINER.\n    const N = ${rootName}.${o.naht};\n    if (!N) throw new Error("${o.quelle}: die Familien fehlen (${stamm}-*.js laden vor ${o.quelle} — cores.manifest.json)");\n` + lesen }); // prettier-ignore
        edits.push({ a: vorNs, t: `    // DIE NAHT SCHLIESST: die Namen des Buchs, die seine Familien lesen, dann bindet jede Familie sie\n    Object.assign(N, ${liste([...liestQuelle], "    ", 22)});\n    for (const binde of N.binde) binde();\n    delete ${rootName}.${o.naht};\n` }); // prettier-ignore
    } else {
        const letztes = body.filter(istNahtLesen).pop() || nahtN;
        edits.push({ a: zeilenEnde(letztes.range[1]) + 1, t: lesen });
        if (!zuweisung) throw new Error("kern-umzug: die Naht des Quell-Kerns schließt nicht (Object.assign(N, {…}))");
        const obj = zuweisung.expression.arguments[1];
        const da = new Set(obj.properties.map((q) => q.key.name));
        const neu = [...liestQuelle].filter((n) => !da.has(n));
        if (neu.length) edits.push({ a: obj.range[0], b: obj.range[1], t: liste([...da, ...neu], "    ", 22) });
    }
    const stuecke = [...sel].sort((a, b) => a - b).map(stueck);
    const raus = (p) => stuecke.some(([a, b]) => p >= a && p < b);
    let quelle = "", p = 0;
    for (const e of [...edits.map((e) => ({ b: e.a, ...e })), ...stuecke.map(([a, b]) => ({ a, b, t: "" }))].sort((x, y) => x.a - y.a || (x.b - x.a) - (y.b - y.a))) { // prettier-ignore
        if (e.t && raus(e.a)) throw new Error("kern-umzug: eine Zeile der Naht fiele in ein umgezogenes Stück");
        quelle += text.slice(p, e.a) + e.t;
        p = e.b;
    }
    quelle += text.slice(p);
    const umgezogen = stuecke.map(([a, b]) => text.slice(a, b)).join("");
    const fuss = text.slice(fn.range[1], iife.range[1]);
    const bind = [...binden].filter((n) => !kopie.has(n));
    const kopien = [...kopie.values()].map((t) => `    // der Zugriff beim Namen, kopiert aus ${o.quelle} (er liest den globalen Namen je Ruf, auch beim Laden)\n    ${t}\n`).join(""); // prettier-ignore
    const ziel = `// AnazhRealm — ${o.ziel}: ${o.titel || "eine Familie"} — eine Familie von ${o.quelle} (dort der Namensraum und die Naht der
// Familien). Wörtlich umgezogen aus ${o.quelle} (${o.von} … ${o.bis}${o.auch && o.auch.length ? ", dazu " + o.auch.join(", ") : ""}; scripts/kern-umzug.cjs --naht):
// kein Name ist geändert — was sie vom Buch und den anderen Familien liest, bindet die Naht. Lädt VOR ${o.quelle} (Manifest \`scripts\`).
(function (${rootName}) {
    "use strict";
    // DIE NAHT DER FAMILIEN (${o.quelle} schließt sie): die Namen des Buchs und der anderen Familien, gebunden beim Laden und noch
    // einmal, wenn ${o.quelle} als letzte Datei steht.
    const N = ${rootName}.${o.naht} || (${rootName}.${o.naht} = { binde: [] });
${bind.length ? `    let ${liste(bind, "    ", 4).slice(1, -1).trim().replace(/,$/, "")};\n    const binde = () => {\n        (${liste(bind, "        ", 6)} = N);\n    };\n    binde();\n    N.binde.push(binde);\n` : ""}${kopien}${umgezogen}
    Object.assign(N, ${liste(namen, "    ", 22)});
}${fuss.replace(/^\}/, "")}
`;
    return { quelle, ziel, bewegt: namen, binden: bind, liestQuelle: [...liestQuelle], kopie: [...kopie.keys()], hinweis, zeilen: stuecke.reduce((s, [a, b]) => s + text.slice(a, b).split("\n").length - 1, 0) }; // prettier-ignore
}
function espreeWalk(n, f) {
    if (!n || typeof n.type !== "string") return;
    f(n);
    for (const k in n) {
        if (k === "parent") continue;
        const c = n[k];
        if (Array.isArray(c)) c.forEach((x) => x && typeof x.type === "string" && espreeWalk(x, f));
        else if (c && typeof c.type === "string") espreeWalk(c, f);
    }
}
function zugriff(kern, ns, ziel, root, quelle, titel) {
    return `    // ${titel || ziel} beim Namen (kern-umzug): die Familie steht in ${ziel} (\`${ns}\`) — dieses Buch liest sie je Ruf am
    // globalen Namen (der heiße Tausch des Kerns trifft so jeden Leser). Fehlt er, bricht der Ruf beim Namen.
    function ${kern}() {
        var K = ${root}.${ns};
        if (!K) throw new Error("${quelle}: der Kern ${ziel} fehlt (er lädt vor ${quelle})");
        return K;
    }
`;
}
function kopf(o, root) {
    const qName = o.quelleNs;
    return `// AnazhRealm — ${o.ziel}: ${o.titel || "eine Gesetz-Familie"} (kern-umzug, Teilung von ${o.quelle}).
//
// Bis zum Umzug standen diese Zeilen im Haus-Buch (${o.quelle}, ${o.von} … ${o.bis}) — wörtlich umgezogen (scripts/kern-umzug.cjs),
// geändert ist nur jede Referenz über die Kante: was die Familie aus dem Haus-Buch liest, liest sie je Ruf am Namensraum
// (\`${o.quelleKern}()\`); das Haus-Buch liest sie je Ruf (\`${o.kern}()\`) und trägt ihre Namen als Getter weiter. Lädt VOR ${o.quelle}.
(function (${root}) {
    "use strict";

    var VERSION = "1.0.0";
    // DAS HAUS-BUCH beim Namen (je Ruf am globalen Namen): fehlt es, bricht der Ruf beim Namen
    function ${o.quelleKern}() {
        var F = ${root}.${qName};
        if (!F) throw new Error("${o.ziel}: das Haus-Buch fehlt (${o.quelle})");
        return F;
    }
`;
}

if (require.main === module) {
    const o = {
        quelle: opt("--quelle", "fachwerk-core.js"),
        quelleNs: opt("--quelle-ns", "__fachwerkCore"),
        quelleKern: opt("--quelle-kern", "fachwerkKern"),
        ziel: opt("--ziel"),
        ns: opt("--ns"),
        kern: opt("--kern"),
        von: opt("--von"),
        bis: opt("--bis"),
        bleibt: (opt("--bleibt", "") || "").split(",").filter(Boolean),
        auch: (opt("--auch", "") || "").split(",").filter(Boolean),
        nach: opt("--nach", "stadtKern"),
        titel: opt("--titel", ""),
        naht: opt("--naht", null),
    };
    if (o.naht) {
        if (!o.ziel || !o.von || !o.bis) throw new Error("kern-umzug --naht: --ziel --von --bis gehören dazu");
        const r = familie(fs.readFileSync(path.join(ROOT, o.quelle), "utf8"), o);
        if (r.fehler) {
            console.log("ROT — der Umzug bricht beim Namen:\n  " + r.fehler.join("\n  "));
            process.exit(1);
        }
        console.log(`FAMILIE ${o.quelle} → ${o.ziel}: ${r.bewegt.length} Namen, ${r.zeilen} Zeilen; sie bindet ${r.binden.length} Namen an der Naht, davon ${r.liestQuelle.length} des Buchs${r.kopie.length ? "; Zugriff kopiert: " + r.kopie.join(" ") : ""}`); // prettier-ignore
        console.log("  Namen: " + r.bewegt.join(" "));
        for (const h of r.hinweis) console.log("  Hinweis: " + h);
        if (argv.includes("--schreiben")) {
            fs.writeFileSync(path.join(ROOT, o.quelle), r.quelle);
            fs.writeFileSync(path.join(ROOT, o.ziel), r.ziel);
            console.log(`  geschrieben: ${o.quelle}, ${o.ziel}`);
        }
        return;
    }
    if (!o.ziel || !o.ns || !o.kern || !o.von || !o.bis) throw new Error("kern-umzug: --ziel --ns --kern --von --bis gehören dazu");
    const r = umzug(fs.readFileSync(path.join(ROOT, o.quelle), "utf8"), o);
    if (r.fehler) {
        console.log("ROT — der Umzug bricht beim Namen:\n  " + r.fehler.join("\n  "));
        process.exit(1);
    }
    console.log(`UMZUG ${o.quelle} → ${o.ziel}: ${r.bewegt.length} Namen, ${r.zeilen} Zeilen; Getter ${r.getter.length}; neue Schlüssel des Quell-Kerns ${r.neu.length}${r.neu.length ? " (" + r.neu.join(" ") + ")" : ""}`); // prettier-ignore
    console.log("  Namen: " + r.bewegt.join(" "));
    for (const h of r.hinweis) console.log("  Hinweis: " + h);
    if (argv.includes("--schreiben")) {
        fs.writeFileSync(path.join(ROOT, o.quelle), r.quelle);
        fs.writeFileSync(path.join(ROOT, o.ziel), r.ziel);
        console.log(`  geschrieben: ${o.quelle}, ${o.ziel}`);
    }
}
module.exports = { umzug, familie };
