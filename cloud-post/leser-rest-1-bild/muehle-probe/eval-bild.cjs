// node eval-bild.cjs <port> <datei.js> <aus.jpg> [vorsatz]
const http = require("http"), fs = require("fs");
const [port, f, aus, vor] = process.argv.slice(2);
const d = JSON.stringify({ code: (vor || "") + "\n" + fs.readFileSync(f, "utf8") });
const q = http.request({ host: "127.0.0.1", port, path: "/eval", method: "POST", headers: { "content-type": "application/json", "content-length": Buffer.byteLength(d) } }, (s) => { let t = ""; s.on("data", (c) => (t += c)); s.on("end", () => { const o = JSON.parse(t); const e = o.ergebnis || {}; if (e.bild) { fs.writeFileSync(aus, Buffer.from(e.bild, "base64")); delete e.bild; } console.log(JSON.stringify(o).slice(0, 1500)); }); });
q.setTimeout(600000); q.end(d);
