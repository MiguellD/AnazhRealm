// node grok-vorn.cjs <grok.md> <nachricht.md> <hh:mm> — setzt die Nachricht oben in den Briefkasten (neueste oben)
const fs = require("fs");
const [, , ziel, quelle, uhr] = process.argv;
if (!/^\d\d:\d\d$/.test(uhr || "")) throw new Error("Uhr fehlt (aus date)");
const alt = fs.readFileSync(ziel, "utf8");
const neu = fs.readFileSync(quelle, "utf8").replace("3.12. UHR ", () => "3.12. " + uhr + " ");
const i = alt.indexOf("\n## ");
if (i < 0 || !alt.startsWith("# Briefkasten grok")) throw new Error("Kopf des Briefkastens nicht erkannt");
fs.writeFileSync(ziel, alt.slice(0, i + 1) + neu + alt.slice(i + 1));
console.log("grok.md: Nachricht " + uhr + " oben, " + neu.split("\n").length + " Zeilen");
