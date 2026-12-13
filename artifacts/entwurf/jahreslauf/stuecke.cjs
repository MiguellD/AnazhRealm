// einbauer4: die Stücke eines Blatts der Bühne (talStueck, je eine eval-Antwort in einer Datei) zu EINER PNG-Datei
// node einbau4-stuecke.cjs <ordner> <n> <ziel.png>
const fs = require("fs");
const [ordner, n, ziel] = process.argv.slice(2);
let s = "";
for (let i = 0; i < +n; i++) {
    const t = fs.readFileSync(`${ordner}/st${i}.txt`, "utf8");
    const m = t.match(/^"((?:data:image\/png;base64,)?[A-Za-z0-9+/=]*)"\s*$/m);
    if (!m) throw new Error(`Stück ${i}: keine Zeichenkette gefunden`);
    s += m[1];
}
if (!s.startsWith("data:image/png;base64,")) throw new Error("kein PNG-Daten-URL");
const buf = Buffer.from(s.slice("data:image/png;base64,".length), "base64");
fs.writeFileSync(ziel, buf);
console.log(`${ziel}: ${buf.length} Byte, Kopf ${buf.slice(1, 4).toString()}`);
