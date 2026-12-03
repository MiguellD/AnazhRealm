// node bruecke.cjs <lieferung anker-fotos-6> <wissen-ordner> <ausgang> <TAFEL.md> <tafel-zeile.md> <hh:mm>
// Baut die Brücke nach referenz/: je Ordner INDEX, Bogen, Zahlen-Blatt; druckt die Paare quelle=ziel je Zeile nach <ausgang>/paare.txt
const fs = require("fs");
const path = require("path");
const [, , lief, wissen, aus, tafel, zeile, uhr] = process.argv;
if (!/^\d\d:\d\d$/.test(uhr || "")) throw new Error("Uhr fehlt (aus date)");
fs.mkdirSync(aus, { recursive: true });
const paare = [];
let zeilen = 0;
for (const o of fs.readdirSync(lief).sort()) {
    const d = path.join(lief, o);
    if (!fs.statSync(d).isDirectory()) continue;
    const index = path.join(d, "INDEX.csv");
    const bogen = path.join(d, "KONTAKTBOGEN.jpg");
    if (!fs.existsSync(index) || !fs.existsSync(bogen)) throw new Error("INDEX oder Bogen fehlt: " + o);
    if (fs.statSync(bogen).size > 600 * 1024) throw new Error("Bogen > 600 KB: " + o);
    const fotos = fs.readdirSync(d).filter((f) => /^\d{3}_/.test(f)).length;
    zeilen += fotos;
    paare.push(index + "=referenz/anker/" + o + "/INDEX.csv");
    paare.push(bogen + "=referenz/bogen/" + o + ".jpg");
    let txt = "Lieferung anker-fotos-6 (Grok, 3.12.2026) — " + o + " — " + fotos + " Fotos am Laptop: artifacts/grok/paket-2611/anker-fotos-6/" + o + "/\n";
    for (const n of ["ZAHLEN_BEREICH.txt", "SUCHWEG.txt"]) {
        const p = path.join(d, n);
        if (fs.existsSync(p)) txt += "\n--- " + n + "\n" + fs.readFileSync(p, "utf8").trim() + "\n";
    }
    const a = path.join(d, "ANTHROPOMETRIE.csv");
    if (fs.existsSync(a)) {
        paare.push(a + "=referenz/anker/" + o + "/ANTHROPOMETRIE.csv");
        txt += "\nZahlen: referenz/anker/" + o + "/ANTHROPOMETRIE.csv\n";
    }
    const t = path.join(aus, o + ".txt");
    fs.writeFileSync(t, txt);
    paare.push(t + "=referenz/bogen/" + o + ".txt");
}
for (const f of fs.readdirSync(wissen).sort()) {
    const p = path.join(wissen, f);
    if (fs.statSync(p).isFile()) paare.push(p + "=referenz/wissen-0312/" + f);
}
const alt = fs.readFileSync(tafel, "utf8");
fs.writeFileSync(tafel, alt.replace(/\s*$/, "\n") + fs.readFileSync(zeile, "utf8").replace("3.12. UHR ", () => "3.12. " + uhr + " "));
fs.writeFileSync(path.join(aus, "paare.txt"), paare.map((p) => p.replace(/\\/g, "/")).join("\n") + "\n");
console.log("Brücke: " + paare.length + " Dateien, " + zeilen + " Fotos gezählt");
