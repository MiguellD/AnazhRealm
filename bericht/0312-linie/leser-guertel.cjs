// node leser-guertel.cjs <k2-zusammenspiel.js Basis> <Ziel> — der Gürtel der Trassen-Sprosse (mensch.kopplung.antwort#2) liegt an der Linie des Gesetzes
const fs = require("fs");
const [, , quelle, ziel] = process.argv;
let t = fs.readFileSync(quelle, "utf8");
const I = "                        ";
const tausch = (alt, neu) => {
    if (t.split(alt).length !== 2) throw new Error("Anker nicht genau 1×: " + alt.slice(0, 80));
    t = t.replace(alt, () => neu);
};
tausch(
    I + "const c = r._autoSettlementCellInfo(a.ort.cx, a.ort.cz);\n" + I + "return { da: c ? 1 : 0, z: c ? c.z : null, nH: c ? c.nH || 0 : 0, an: c && c.trasse != null && c.trasse >= 0 ? 1 : 0 };\n",
    [
        "// DER GÜRTEL LIEGT AN DER LINIE DES GESETZES (Trasse Kopf 3: die Suche legt keine Gerade mehr, |z − z0| mäße eine Linie, die es nicht gibt):",
        "// ohne Trasse die reine Linie derselben Zeile (`_trasseLinie`, nichts gelegt), mit Trasse die gelegten Beine (`_trassenBeine`); ein Bein =",
        "// [x0, z0, x1, z1, jahr]. Je Zelle der Abstand zur Linie, dazu ihre Länge im Ring (die Fläche des Gürtels = Länge × 400 m).",
        'const gk = a.zeit.k === "mit" ? "mit" : "ohne";',
        "let G = window.__trasseGuertel && window.__trasseGuertel[gk];",
        "if (!G) {",
        '    if (typeof r._trasseLinie !== "function" || typeof r._trassenBeine !== "function") return { fehlt: "die Welt nennt die Linie der Trasse nicht: stamm/siedlung-ort.js trägt kein _trasseLinie / _trassenBeine" };',
        '    const B = gk === "mit" ? r._trassenBeine() : (r._trasseLinie([mit.x0, mit.z, mit.x1, mit.z]) || {}).beine;',
        '    if (!Array.isArray(B) || !B.length) return { fehlt: "die Linie der Trasse trägt keine Beine (" + gk + " Trasse)" };',
        "    const p = r.state.playerMesh.position, SG = AnazhRealm._siedlungGesetz(), ringM = 9 * ((SG && SG.cellM) || 512);",
        "    let lg = 0;",
        "    for (const b of B) {",
        "        const L = Math.hypot(b[2] - b[0], b[3] - b[1]), n = Math.max(1, Math.ceil(L / 4));",
        "        for (let k = 0; k < n; k++) {",
        "            const f = (k + 0.5) / n;",
        "            if (Math.abs(b[0] + f * (b[2] - b[0]) - p.x) <= ringM && Math.abs(b[1] + f * (b[3] - b[1]) - p.z) <= ringM) lg += L / n;",
        "        }",
        "    }",
        "    G = { B, lg };",
        "    (window.__trasseGuertel = window.__trasseGuertel || {})[gk] = G;",
        "}",
        "const c = r._autoSettlementCellInfo(a.ort.cx, a.ort.cz);",
        "let d = null;",
        "if (c) {",
        "    d = Infinity;",
        "    for (const b of G.B) {",
        "        const ux = b[2] - b[0], uz = b[3] - b[1], L2 = ux * ux + uz * uz || 1;",
        "        const s = Math.max(0, Math.min(1, ((c.x - b[0]) * ux + (c.z - b[1]) * uz) / L2));",
        "        d = Math.min(d, Math.hypot(b[0] + s * ux - c.x, b[1] + s * uz - c.z));",
        "    }",
        "}",
        "return { da: c ? 1 : 0, d, lg: G.lg, nH: c ? c.nH || 0 : 0, an: c && c.trasse != null && c.trasse >= 0 ? 1 : 0 };",
    ]
        .map((z) => I + z + "\n")
        .join("")
);
tausch('const ZURUECK = "const s = window.__trasseDerStation;', 'const ZURUECK = "delete window.__trasseGuertel; const s = window.__trasseDerStation;');
tausch("const ringM = 9 * SPUR.cellM, flG = 2 * ringM * 400, flA = 4 * ringM * ringM - flG;", "const ringM = 9 * SPUR.cellM;");
tausch("const imG = (w) => w.z != null && Math.abs(w.z - SPUR.z) <= 200;", "const imG = (w) => w.d != null && w.d <= 200;");
tausch(
    "const faktor = (v, aus) => { const d = aus.filter((x) => x.w.da); const inG = d.filter((x) => imG(x.w)).length, ausG = d.length - inG; return ausG ? inG / flG / (ausG / flA) : null; };",
    "const faktor = (v, aus) => { const d = aus.filter((x) => x.w.da); const lg = (aus.find((x) => x.w.lg > 0) || { w: {} }).w.lg; if (!(lg > 0)) return null; const flG = lg * 400, flA = 4 * ringM * ringM - flG; const inG = d.filter((x) => imG(x.w)).length, ausG = d.length - inG; return ausG && flA > 0 ? inG / flG / (ausG / flA) : null; };"
);
tausch('— Karte von oben über dem Gürtel z " + Math.round(SPUR.z) + " ± 200 m"', '— Karte von oben über dem 200-m-Gürtel der Linie (" + (w.d == null ? "?" : Math.round(w.d)) + " m von ihr)"');
fs.writeFileSync(ziel, t);
console.log("Kandidat geschrieben: 6 Anker getauscht");
