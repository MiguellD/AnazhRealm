// zwillinge.cjs — DIE ZWILLINGS-ZÄHLUNG JE DOMÄNE (Buch EINHEIT, einheit5): je Quer-System (Stufe · Jahr · Schwere · Zufall ·
// Stoff) die Stellen im CODE (Kommentare ab), die eine Zahl der Domäne selbst halten statt sie bei ihrer EINEN Quelle zu lesen —
// eine reine Funktion über Texte (`zwillinge(dateien)`), kein Urteil: sie nennt Datei:Zeile, der Leser entscheidet (eine Probe
// gegen echte Messwerte, etwa die Meeus-Probe in welt-licht.js, steht mit Namen in der Zählung und ist keine Quelle).
// Die Quelle je Domäne zählt nie mit: Stufe foundry-core `LOD_AUGE` · Jahr und Schwere planet-core `PLANET_ERDE` · Zufall samen-core ·
// Stoff schmiede-core `STOFF_GESETZ`.
//   node scripts/lib/zwillinge.cjs [--json]     je Domäne die Zahl und die Stellen (Kerne, stamm/, worlds/*/)
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");
// je Domäne: das Muster einer eigenen Zahl im Code und die Quelle (Datei + Bereich, der nicht zählt)
const DOMAENEN = Object.freeze({
    stufe: { muster: /\bLOD_D[01]\b|\blod\.d[01]\b|\bLOD_FADE0?\b/, quelle: ["foundry-core.js", /var LOD_AUGE = /, /^__terrainCore\.LOD_AUGE/] },
    jahr: { muster: /(?<![\w.])365(?:\.\d+)?(?![\w.])/, quelle: ["planet-core.js", /const PLANET_ERDE = /, /\}\);/] },
    schwere: { muster: /(?<![\w.])9\.8(?:0665|1)(?![\w.])|\b(?:g|G|gravity|schwere)\s*[:=]\s*-?9\.8\b/, quelle: ["planet-core.js", /const PLANET_ERDE = /, /\}\);/] },
    // Zufall: die Schritte der Generatoren (LCG-Faktoren, Knuth ⌊2^32/φ⌋, γ von mulberry32) und die Konstanten der Mischer
    // (murmur3, lowbias32, Wang 0x45d9f3b, der Sinus-Hash 43 758,5) — ein Shader-Text zählt mit (er ist ein eigener Mischer)
    zufall: {
        muster: /\b(?:1103515245|1664525|22695477|214013|2654435761)\b|0x(?:6d2b79f5|45d9f3b|2c1b3c6d|297a2d39|85ebca6b|c2b2ae35|7feb352d|846ca68b)\b|43758\.5/i,
        quelle: ["samen-core.js", /^/, /$^/],
    },
    stoff: { muster: /\b(?:roughness|rauheit|rough)\s*:\s*0?\.\d+/i, quelle: ["schmiede-core.js", /STOFF_GESETZ\s*=/, /^\s{4}\}\);?$/] },
});

// der Code ohne Kommentare, Zeile für Zeile (Block- und Zeilen-Kommentare; ein `//` in einem String bleibt ungelesen — grob genug
// für Zahlen, die kein Text sind)
function codeZeilen(text) {
    const ohne = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
    return ohne.split("\n").map((z) => z.replace(/(^|[^:"'`\\])\/\/.*$/, "$1"));
}

// DIE REINE FUNKTION: `dateien` = [{ datei, text }] → { <domäne>: { zahl, stellen: ["datei:zeile"] } }
function zwillinge(dateien) {
    const aus = {};
    for (const [d, D] of Object.entries(DOMAENEN)) {
        const stellen = [];
        for (const { datei, text } of dateien) {
            const Z = codeZeilen(text);
            let inQuelle = false;
            for (let i = 0; i < Z.length; i++) {
                if (datei === D.quelle[0]) {
                    if (!inQuelle && D.quelle[1].test(Z[i])) inQuelle = true;
                    if (inQuelle) {
                        if (D.quelle[2].test(Z[i])) inQuelle = false;
                        continue;
                    }
                }
                if (D.muster.test(Z[i])) stellen.push(datei + ":" + (i + 1));
            }
        }
        aus[d] = { zahl: stellen.length, stellen };
    }
    return aus;
}

// die Dateien des Systems: die Kerne des Manifests, die Bausteine an der Wurzel (welt-licht, voxel-worker, foundry-bruecke), der
// Stamm und die Studios
function systemDateien(root = ROOT) {
    const M = JSON.parse(fs.readFileSync(path.join(root, "cores.manifest.json"), "utf8"));
    const kerne = [].concat(M).flatMap((c) => [].concat(c.scripts || []));
    const wurzel = ["welt-licht.js", "voxel-worker.js", "foundry-bruecke.js"];
    const stamm = fs.readdirSync(path.join(root, "stamm")).filter((f) => f.endsWith(".js")).map((f) => "stamm/" + f);
    const worlds = fs
        .readdirSync(path.join(root, "worlds"))
        .flatMap((w) => {
            const p = path.join(root, "worlds", w);
            return fs.statSync(p).isDirectory() ? fs.readdirSync(p).filter((f) => f.endsWith(".js")).map((f) => `worlds/${w}/${f}`) : [];
        });
    return [...new Set([...kerne, ...wurzel, ...stamm, ...worlds])]
        .filter((f) => fs.existsSync(path.join(root, f)))
        .map((datei) => ({ datei, text: fs.readFileSync(path.join(root, datei), "utf8") }));
}

module.exports = { zwillinge, systemDateien, DOMAENEN };

if (require.main === module) {
    const Z = zwillinge(systemDateien());
    if (process.argv.includes("--json")) console.log(JSON.stringify(Z, null, 1));
    else
        for (const [d, z] of Object.entries(Z))
            console.log(`ZWILLINGE ${d} ${z.zahl}${z.zahl ? " · " + z.stellen.slice(0, 12).join(" · ") + (z.zahl > 12 ? " …" : "") : ""}`);
}
