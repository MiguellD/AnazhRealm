// node bau.cjs <bahn> <kopf-datei> "<probe-ruf mit [gpu-probe: …]>" — Start-Brief aus Kopf-Text + Pflicht-Abschnitten des Musters (kk1.md),
// dann EIN Plumbing-Schub nach koordination cloud-post/<bahn>.md. Der Kopf-Text trägt die Marken @@VOR@@ und @@ENDE@@ je genau einmal.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const D = __dirname.replace(/\\/g, "/"), [B, kopf, ruf] = process.argv.slice(2);
const A = "C:/Users/micha/AppData/Local/Temp/claude/3c7f7ef9549389d2/9198e0cd-302f-42e2-be9b-9e3a035ce699/scratchpad", R = "C:/Users/micha/AnazhRealm-profiband";
if (!/^[a-z0-9-]+$/.test(B || "") || !/^\[gpu-probe: [^\]]+\]$/.test(ruf || "")) throw new Error("bahn / ruf fehlt");
const muster = fs.readFileSync(path.join(D, "kk1.md"), "utf8").split("\n");
const um = (s) => s.split("koerper-kern-1").join(B).split("[gpu-probe: gate:koerper-kern, gate:mensch-zuege, gate:sippen-wirt, gate:webgl-probe]").join(ruf);
const vor = muster.slice(38, 41).map(um).join("\n");
const ende = muster.slice(111, 134).filter((z) => !/^- Probe-Ruf: aus tor-zeiten/.test(z)).map(um).join("\n");
let t = fs.readFileSync(path.join(D, kopf), "utf8");
for (const m of ["@@VOR@@", "@@ENDE@@"]) if (t.split(m).length !== 2) throw new Error("Marke " + m + " nicht genau einmal");
t = t.replace("@@VOR@@", vor).replace("@@ENDE@@", ende).replace(/main 3b5b53e0f923e4f910eff110e63a51a9cbe0f881/g, "main abb95ad5953307d60c442740d59257d74d3b62dc").replace(/gebucht 176 von/g, "gebucht 177 von");
// Siegel-Wörter gelten für Commit-Betreffe (der Betreff unten ist fest); der Brief-Text zitiert sie als Regel.
if (/@@/.test(t)) throw new Error("offene Marke");
const f = path.join(D, B + ".md"); fs.writeFileSync(f, t);
const uhr = new Date().toTimeString().slice(0, 5), b = path.join(D, "betreff-" + B + ".txt");
fs.writeFileSync(b, "Brief " + uhr + ": Bahn " + B + " — Start-Brief, Briefkasten angelegt\n");
cp.execFileSync("git", ["fetch", "-q", "origin", "koordination"], { cwd: R });
try { cp.execFileSync("git", ["cat-file", "-e", "origin/koordination:cloud-post/" + B + ".md"], { cwd: R, stdio: "ignore" }); throw new Error("Briefkasten " + B + " besteht schon"); } catch (e) { if (/besteht schon/.test(e.message)) throw e; }
const aus = cp.execFileSync("node", [A + "/wz/ko-dateien.cjs", b, f + "=cloud-post/" + B + ".md"], { cwd: R, encoding: "utf8", timeout: 90000 });
console.log(B + " · Zeilen " + t.split("\n").length + " · " + aus.trim().split("\n").pop());
