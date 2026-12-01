// check.yml → Schritt-Name ↔ Befehl, Job, Gruppe
const fs = require("fs");
const t = fs.readFileSync("C:/Users/micha/AnazhRealm-profiband/.github/workflows/check.yml", "utf8").split("\n");
const out = {}; let job = null, cur = null;
for (let i = 0; i < t.length; i++) {
  const z = t[i];
  const mj = /^    ([a-z]+):\s*$/.exec(z); if (mj) { job = mj[1]; continue; }
  const mn = /^\s+- (?:&\w+\s*)?name: (.*)$/.exec(z) || /^\s+(?:- &\w+\s*\n)?name: (.*)$/.exec(z);
  const mn2 = /^\s{14}name: (.*)$/.exec(z);
  const nm = mn ? mn[1] : mn2 ? mn2[1] : null;
  if (nm && /^\s{12,14}/.test(z)) { cur = { job, name: nm.replace(/^["']|["']$/g, ""), run: null, gruppe: null, karte: null }; out[cur.name] = cur; continue; }
  if (!cur) continue;
  const mi = /^\s+if: (.*)$/.exec(z);
  if (mi) { const g = /matrix\.gruppe == (\d+)/.exec(mi[1]); if (g) cur.gruppe = +g[1]; const k = /matrix\.karte == '(\w+)'/.exec(mi[1]); if (k) cur.karte = k[1]; }
  const mr = /^(\s+)run: ?(.*)$/.exec(z);
  if (mr && cur.run === null) {
    if (mr[2] === "|" || mr[2] === "") { const ind = mr[1].length; const b = []; for (let k = i + 1; k < t.length && (t[k].trim() === "" || t[k].search(/\S/) > ind); k++) b.push(t[k].trim()); cur.run = b.filter(Boolean).join(" ; "); }
    else cur.run = mr[2].trim();
  }
}
fs.writeFileSync(__dirname + "/yml.json", JSON.stringify(out, null, 1));
const a = Object.values(out); console.log(a.length, a.filter((x) => x.run).length);
for (const x of a.slice(0, 200)) if (x.job !== "echt") console.log(x.job, x.gruppe, "|", x.name.slice(0, 50), "|", (x.run || "").slice(0, 80));
