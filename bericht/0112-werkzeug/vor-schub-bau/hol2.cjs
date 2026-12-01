// sammelt die Läufe „Code-Check“ der letzten 7 Tage und je Lauf die Jobs aller Versuche (Schlüssel bleibt im Prozess)
const https = require("https"), cp = require("child_process"), fs = require("fs"), path = require("path");
const D = __dirname;
const tok = (/^password=(.*)$/m.exec(cp.execFileSync("git", ["credential", "fill"], { input: "protocol=https\nhost=github.com\n\n", encoding: "utf8" })) || [])[1];
function hol(p) {
  return new Promise((ok, nein) => {
    https.get({ host: "api.github.com", path: p, headers: { "User-Agent": "ci-blick", Authorization: "Bearer " + tok, Accept: "application/vnd.github+json" } }, (r) => {
      let b = ""; r.on("data", (d) => (b += d)); r.on("end", () => { try { ok(JSON.parse(b)); } catch (e) { nein(new Error("HTTP " + r.statusCode + " " + p)); } });
    }).on("error", nein);
  });
}
const R = "/repos/MiguellD/AnazhRealm/actions";
(async () => {
  const seit = process.argv[2] || "2026-11-24T14:00:00Z";
  const lf = path.join(D, "laeufe.json");
  let laeufe = [];
  if (fs.existsSync(lf)) laeufe = JSON.parse(fs.readFileSync(lf, "utf8"));
  else {
    for (let s = 1; s < 40; s++) {
      const l = await hol(R + "/workflows/check.yml/runs?per_page=100&page=" + s + "&created=%3E%3D" + seit);
      const w = l.workflow_runs || [];
      if (s === 1) console.log("gesamt", l.total_count);
      laeufe.push(...w.map((x) => ({ id: x.id, sha: x.head_sha, zweig: x.head_branch, ev: x.event, titel: x.display_title, status: x.status, schluss: x.conclusion, versuch: x.run_attempt, erstellt: x.created_at })));
      if (w.length < 100) break;
    }
    fs.writeFileSync(lf, JSON.stringify(laeufe));
  }
  console.log("Läufe", laeufe.length);
  const K=+process.argv[3], N=+process.argv[4]; let basis={}; try { basis=require("./jobs-basis.json"); } catch {} const jf = path.join(D, "jobs-"+K+".json");
  const jobs = fs.existsSync(jf) ? JSON.parse(fs.readFileSync(jf, "utf8")) : {};
  const brauch = laeufe.filter((x) => x.status === "completed" && !jobs[x.id] && !basis[x.id] && (x.id % N === K) && (/^Vorprüfung /.test(x.titel) || x.zweig === "main"));
  console.log("hole Jobs für", brauch.length);
  let n = 0;
  for (const x of brauch) {
    const all = [];
    for (let s = 1; s < 5; s++) {
      const j = await hol(R + "/runs/" + x.id + "/jobs?per_page=100&filter=all&page=" + s);
      const js = j.jobs || [];
      all.push(...js.map((y) => ({ name: y.name, versuch: y.run_attempt, schluss: y.conclusion, start: y.started_at, ende: y.completed_at, schritte: (y.steps || []).map((t) => [t.name, t.conclusion, t.started_at && t.completed_at ? Math.round((new Date(t.completed_at) - new Date(t.started_at)) / 1000) : null]) })));
      if (js.length < 100) break;
    }
    jobs[x.id] = all;
    if (++n % 20 === 0) { fs.writeFileSync(jf, JSON.stringify(jobs)); console.log(n); }
  }
  fs.writeFileSync(jf, JSON.stringify(jobs));
  console.log("ende", Object.keys(jobs).length);
})().catch((e) => { console.log("FEHLER " + e.message); process.exit(1); });
