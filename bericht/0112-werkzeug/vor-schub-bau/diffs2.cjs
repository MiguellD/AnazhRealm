// Basis je Kopf: main zur Zeit seines ersten Laufs (der jüngste main-Lauf davor), merge-base damit, Diff
const cp = require("child_process"), fs = require("fs");
const R = "C:/Users/micha/AnazhRealm-profiband";
const g = (a) => cp.execFileSync("git", a, { cwd: R, encoding: "utf8", maxBuffer: 64 << 20 }).trim();
const l = require("./laeufe.json");
const alt = require("./diffs.json");
const f = __dirname + "/diffs2.json";
const out = fs.existsSync(f) ? require(f) : {};
const mains = l.filter((x) => x.zweig === "main" && x.ev === "push").sort((a, b) => a.erstellt.localeCompare(b.erstellt));
const erst = {};
for (const x of l) if (/^Vorprüfung /.test(x.titel)) if (!erst[x.sha] || x.erstellt < erst[x.sha]) erst[x.sha] = x.erstellt;
let n = 0;
for (const [s, t] of Object.entries(erst)) {
  if (out[s]) continue;
  const a = alt[s];
  if (a && a.dateien.length) { out[s] = { mb: a.mb, dateien: a.dateien, weg: "origin/main" }; continue; }
  const m = mains.filter((x) => x.erstellt <= t).pop();
  try {
    const M = m ? m.sha : g(["rev-parse", s + "^1"]);
    const mb = g(["merge-base", M, s]);
    out[s] = { mb, dateien: g(["diff", "--name-only", mb, s]).split("\n").filter(Boolean), weg: m ? "main-zur-zeit" : "elter" };
  } catch (e) { out[s] = { fehler: String(e.message).slice(0, 100) }; }
  if (++n % 20 === 0) { fs.writeFileSync(f, JSON.stringify(out)); console.log(n); }
}
fs.writeFileSync(f, JSON.stringify(out)); console.log("ende", Object.keys(out).length);
