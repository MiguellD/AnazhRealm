// Setzt Halter-Zellen der ALTLASTEN in PLAN.md: node plan-setz.js <ein> <aus> <zeilen-datei>
const fs = require("fs");
const [, , ein, aus, datei] = process.argv;
const L = fs.readFileSync(ein, "utf8").split("\n");
const ab = L.findIndex((z) => z.startsWith("## ALTLASTEN"));
if (ab < 0) throw new Error("ALTLASTEN nicht gefunden");
let rufe = 0;
const halter = (n, neu) => {
    if (neu.includes("|")) throw new Error("Zeile " + n + ": Text trägt einen Strich");
    const i = L.findIndex((z, k) => k > ab && z.startsWith("| " + n + " |"));
    if (i < 0) throw new Error("Zeile " + n + " nicht gefunden");
    const z = L[i].replace(/\s*\|\s*$/, "");
    L[i] = z.slice(0, z.lastIndexOf("|") + 1) + " " + neu + " |";
    rufe++;
};
for (const z of fs.readFileSync(datei, "utf8").split("\n").filter((z) => z.startsWith("halter("))) eval(z);
if (!rufe) throw new Error("keine halter-Zeile");
fs.writeFileSync(aus, L.join("\n"));
console.log("Halter-Rufe " + rufe);
