// node eval-datei.cjs <port> <datei.js> [vorsatz]
const http = require("http"), fs = require("fs");
const [port, f, vor] = process.argv.slice(2);
const d = JSON.stringify({ code: (vor || "") + "\n" + fs.readFileSync(f, "utf8") });
const q = http.request({ host: "127.0.0.1", port, path: "/eval", method: "POST", headers: { "content-type": "application/json", "content-length": Buffer.byteLength(d) } }, (s) => { let t = ""; s.on("data", (c) => (t += c)); s.on("end", () => console.log(t.slice(0, 4000))); });
q.setTimeout(900000); q.end(d);
