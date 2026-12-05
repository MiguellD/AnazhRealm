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
//        --von FLUR_GESETZ --bis flurArbeit [--bleibt A,B] [--titel "…"] [--nach stadtKern] [--schreiben]
// Ohne --schreiben nur der Bericht (was zieht, was über die Kante liest, die neuen Schlüssel). §9: die Schlüssel des neuen
// Namensraums gehören in die Erklärung (docs/studio-vertrag.md „Stand der Gesetz-Kerne“), Manifest und Lader zieht der Macher.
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
    const sel = new Set();
    for (let i = i0; i <= i1; i++) if (!erklaert(body[i]).some((n) => bleibt.has(n))) sel.add(i);
    // der Text je Anweisung: ab der Zeile nach dem Ende der vorigen bis zum Ende ihrer letzten Zeile (die Kommentare davor ziehen mit)
    const zeilenEnde = (p) => { const k = text.indexOf("\n", p); return k < 0 ? text.length : k; }; // prettier-ignore
    const stueck = (i) => [zeilenEnde(i ? body[i - 1].range[1] : fn.body.range[0]) + 1, zeilenEnde(body[i].range[1]) + 1];
    const imSel = (p) => [...sel].some((i) => p >= stueck(i)[0] && p < stueck(i)[1]);
    const bewegt = new Set();
    for (const v of fnScope.variables) if (v.defs.length && imSel(v.defs[0].name.range[0])) bewegt.add(v.name);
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
    const ziel = kopf(o, rootName) + umgezogen + `\n    ${rootName}.${o.ns} = Object.freeze({\n` + namen.map((n) => `        ${n}: ${n},\n`).join("") + `        VERSION: VERSION,\n        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik\n        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt\n    });\n})(typeof self !== "undefined" ? self : globalThis);\n`; // prettier-ignore
    return { quelle, ziel, bewegt: namen, neu, getter: [...getter.values()], hinweis, zeilen: stuecke.reduce((s, [a, b]) => s + text.slice(a, b).split("\n").length - 1, 0) }; // prettier-ignore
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
        nach: opt("--nach", "stadtKern"),
        titel: opt("--titel", ""),
    };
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
module.exports = { umzug };
