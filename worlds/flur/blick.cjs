"use strict";
// worlds/flur/blick.cjs — DER BLICK-GRIFF DER FLUR (flur29): `node worlds/flur/blick.cjs <fern|auge> [--datei f.png] [--port 4496]`
// nimmt das Bild eines festen Stands an der Flur von Daetert (worlds/flur/staende.json) über `werkbank.cjs bild` in 1920 × 1080 —
// jedes Flur-Bild jedes Machers steht unter demselben Blick (vorher ↔ nachher an derselben Pose). Er setzt nichts in der Welt: steht
// der Spieler zu weit (der Chunk der Kamera ist nicht geladen), nennt `bild` es beim Namen; der Stand nennt, wo er stehen muss.
const path = require("path");
const { spawnSync } = require("child_process");
const S = require("./staende.json");
const a = process.argv.slice(2);
const name = a[0];
const opt = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
if (!S[name] || !S[name].kamera) {
    console.error(`blick: Stand „${name || ""}“ unbekannt — ${Object.keys(S).filter((k) => S[k] && S[k].kamera).join(" · ")}`);
    process.exit(2);
}
const st = S[name];
const datei = opt("--datei", path.join("artifacts", "flur-blick", `${name}.png`));
const args = [path.join(__dirname, "..", "..", "scripts", "werkbank.cjs"), "bild", ...st.kamera.map(String), ...st.ziel.map(String)];
args.push("--w", "1920", "--h", "1080", "--fov", String(st.fov), "--datei", datei, "--port", opt("--port", "4496"));
console.log(`blick ${name}: ${st.was} · Spieler an ${st.spieler.join("/")} · → ${datei}`);
const r = spawnSync(process.execPath, args, { stdio: "inherit" });
process.exit(r.status == null ? 1 : r.status);
