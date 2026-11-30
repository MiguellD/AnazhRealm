// node front-tafel.cjs <leser-aus> — cwd = pm-Baum (vision/richter). DAS MESS-BLATT: je Leiter die Front-Sprosse (unterste ungebuchte),
// je Gerät die JÜNGSTE Akte mit Klasse, Kopf, Datum und dem Wort des Richters. Gruppiert nach der Klasse an der GTX 1060 (sie bucht).
// <leser-aus> = Ausgabe von `node vision/buche-2.cjs --trocken`. Klassen: A:… = Apparat (kein Urteil über das Spiel), R:… = echtes ROT.
const fs = require("fs"), path = require("path");
const z = fs.readFileSync(process.argv[2], "utf8").split(/\r?\n/), dir = "vision/richter", alle = fs.readdirSync(dir);
const kopf = z.find((l) => /gebucht \(/.test(l)) || "";
const leitern = new Map();
for (const l of z) { const m = l.match(/^\s+([a-z0-9.\-]+) S (\d+): (PUNKT|KERN|0)\b(.*)$/i); if (!m) continue; if (!leitern.has(m[1])) leitern.set(m[1], []); leitern.get(m[1]).push({ n: Number(m[2]), stand: m[3] }); }
const klasse = (w) => /ENAMETOOLONG/.test(w) ? "A:ENAMETOOLONG" : /im Lauf nicht gemessen|die Probe endete vor ihr/.test(w) ? "A:nicht gemessen (Abbruch davor)" : /Frist der Probe|Deckel \d+ s gerissen|Stille seit/.test(w) ? "A:Frist/Deckel gerissen" : /^Start:|spawn /.test(w) ? "A:Start" : /Umfang nicht erzeugbar/.test(w) ? "R:Umfang nicht erzeugbar" : /Leser fehlt: nicht gebaut/.test(w) ? "R:nicht gebaut": /Leser fehlt|fehlender Leser|kein Leser/.test(w) ? "R:Leser fehlt" : /nicht gebaut|fehlt:/.test(w) ? "R:nicht gebaut"
    : /Bild \(Beleg\) fehlt|ABNAHME ROT/.test(w) && !/✗|verfehlt|ungemessen/.test(w.replace(/Bild \(Beleg\) fehlt[\s\S]*$/, "").replace(/ABNAHME ROT[\s\S]*$/, "")) ? "A:Bild-Abnahme (Wert grün)" : "R:gemessen ROT";
const gruppen = new Map(), zahl = {};
for (const [name, sp] of leitern) {
    sp.sort((a, b) => a.n - b.n); const f = sp.find((s) => s.stand !== "PUNKT"); if (!f) continue;
    const pre = name + "." + f.n + ".", je = {};
    for (const x of alle) {
        if (!x.startsWith(pre)) continue; const m = /^([0-9a-f]{8})-(gtx|radeon)\.json$/.exec(x.slice(pre.length)); if (!m) continue;
        let j; try { j = JSON.parse(fs.readFileSync(path.join(dir, x), "utf8")); } catch { continue; }
        for (const a of Array.isArray(j) ? j : [j]) for (const g of a.geraete || []) {
            const t = g.zeit || a.zeit || (g.preis && g.preis.fenster && g.preis.fenster.von) || "";
            if (!je[m[2]] || t >= je[m[2]].t) je[m[2]] = { t, kopf: m[1], urteil: (g.richter && (g.richter.urteil || g.richter)) || "—", wert: String((g.richter && g.richter.wert) || ""), preis: String((g.preis && (g.preis.urteil || "")) || "—") };
        }
    }
    const K = {};
    for (const ger of ["gtx", "radeon"]) { const a = je[ger]; K[ger] = !a ? "keine Akte" : a.urteil === "GRÜN" ? "GRÜN" : klasse(a.wert); zahl[ger + " · " + K[ger]] = (zahl[ger + " · " + K[ger]] || 0) + 1; }
    const zeile = (ger) => { const a = je[ger]; return "    " + ger.padEnd(6) + " " + (a ? K[ger] + " · @" + a.kopf + " " + String(a.t).slice(5, 16) + " · Preis " + a.preis + " · " + a.wert.replace(/\s+/g, " ").slice(0, 260) : "keine Akte"); };
    if (!gruppen.has(K.gtx)) gruppen.set(K.gtx, []);
    gruppen.get(K.gtx).push("  " + name + "#" + f.n + (f.stand === "KERN" ? " (KERN)" : "") + "\n" + zeile("gtx") + "\n" + zeile("radeon"));
}
console.log("MESS-BLATT der Fronten · " + new Date().toISOString().slice(0, 16) + "Z · " + kopf.trim());
console.log("Fronten " + [...gruppen.values()].reduce((s, g) => s + g.length, 0) + " (je Leiter die unterste ungebuchte Sprosse). A:… = Apparat, R:… = echtes ROT.\n");
for (const k of Object.keys(zahl).sort()) console.log(String(zahl[k]).padStart(4) + "  " + k);
for (const k of [...gruppen.keys()].sort()) { console.log("\n== GTX 1060: " + k + " (" + gruppen.get(k).length + ")"); for (const e of gruppen.get(k).sort()) console.log(e); }
