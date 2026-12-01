const cp = require("child_process"), fs = require("fs");
const R = "C:/Users/micha/AnazhRealm-profiband";
const g = (a) => cp.execFileSync("git", a, { cwd: R, encoding: "utf8", maxBuffer: 64 << 20 }).trim();
const l = require("./laeufe.json");
const f = __dirname + "/diffs.json";
const out = fs.existsSync(f) ? require(f) : {};
const shas = [...new Set(l.filter((x) => /^Vorprüfung /.test(x.titel)).map((x) => x.sha))];
let n = 0;
for (const s of shas) {
  if (out[s]) continue;
  try { const mb = g(["merge-base", "origin/main", s]); out[s] = { mb, dateien: g(["diff", "--name-only", mb, s]).split("\n").filter(Boolean) }; }
  catch (e) { out[s] = { fehler: String(e.message).slice(0, 100) }; }
  if (++n % 25 === 0) { fs.writeFileSync(f, JSON.stringify(out)); console.log(n); }
}
fs.writeFileSync(f, JSON.stringify(out)); console.log("ende", Object.keys(out).length);
