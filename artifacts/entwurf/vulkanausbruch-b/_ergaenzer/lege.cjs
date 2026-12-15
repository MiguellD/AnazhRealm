// legt _ergaenzer/welt-block.js zwischen // WELT-ANFANG und // WELT-ENDE der Seite; der Kern-Block bleibt byte-gleich (geprueft)
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const f = path.join(__dirname, "..", "index.html");
const s = fs.readFileSync(f, "utf8"), b = fs.readFileSync(path.join(__dirname, "welt-block.js"), "utf8").replace(/\r\n/g, "\n").trimEnd();
const sha = (x) => crypto.createHash("sha256").update(x.slice(x.indexOf("// KERN-ANFANG"), x.indexOf("// KERN-ENDE") + 12), "utf8").digest("hex").slice(0, 16).toUpperCase();
const wa = s.indexOf("// WELT-ANFANG"), we = s.indexOf("// WELT-ENDE") + 12;
if (wa < 0 || we < 12 || !b.startsWith("// WELT-ANFANG") || !b.endsWith("// WELT-ENDE")) throw new Error("Marken fehlen");
const neu = s.slice(0, wa) + b + s.slice(we);
if (sha(neu) !== sha(s)) throw new Error("Kern-Block geaendert");
fs.writeFileSync(f, neu, "utf8");
console.log("gelegt · Kern sha " + sha(neu) + " · Welt-Block " + (we - wa) + " -> " + b.length + " Zeichen");
