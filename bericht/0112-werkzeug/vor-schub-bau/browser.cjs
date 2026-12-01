// je Schritt: Befehl aufgelöst (package.json), braucht er Chromium (puppeteer / welt-boot-Lib)?
const fs = require("fs"), path = require("path");
const R = "C:/Users/micha/AnazhRealm-profiband/";
const pkg = JSON.parse(fs.readFileSync(R + "package.json", "utf8")).scripts;
const y = require("./yml.json");
const memo = {};
function browser(datei, tiefe = 0) {
  if (memo[datei] !== undefined) return memo[datei];
  memo[datei] = false; if (/welt-boot.cjs$/.test(datei)) return false;
  let t; try { t = fs.readFileSync(R + datei, "utf8"); } catch { return false; }
  if (/require\(["']puppeteer|starteBrowser\(|startePuppeteer\(|nullWelt\(|nullSeite\(|page\.evaluate|\.newPage\(/.test(t)) return (memo[datei] = true);
  if (tiefe < 3) for (const m of t.matchAll(/require\(["'](\.{1,2}\/[^"']+)["']\)/g)) {
    let p = path.posix.normalize(path.posix.join(path.posix.dirname(datei), m[1])); if (!/\.c?js$/.test(p)) p += fs.existsSync(R + p + ".cjs") ? ".cjs" : ".js";
    if (browser(p, tiefe + 1)) return (memo[datei] = true);
  }
  return false;
}
function aufloesen(cmd, t = 0) {
  const out = [];
  for (const teil of cmd.split(/&&|;|\|\|/)) {
    const m = /npm run ([\w:.-]+)/.exec(teil);
    if (m && pkg[m[1]] && t < 4) out.push(...aufloesen(pkg[m[1]], t + 1));
    for (const f of teil.matchAll(/node\s+([\w./-]+\.c?js)/g)) out.push(f[1]);
  }
  return out;
}
const r = {};
for (const x of Object.values(y)) {
  if (!x.run || x.job === "echt") continue;
  const dateien = aufloesen(x.run);
  r[x.name] = { job: x.job, gruppe: x.gruppe, befehl: x.run, dateien, browser: dateien.some((d) => browser(d)) };
}
fs.writeFileSync(__dirname + "/schritt-info.json", JSON.stringify(r, null, 1));
const a = Object.values(r); console.log(a.length, "browser", a.filter((x) => x.browser).length);
for (const [k, v] of Object.entries(r)) if (!v.browser) console.log("ohne:", k.slice(0, 50), v.dateien.join(","));
