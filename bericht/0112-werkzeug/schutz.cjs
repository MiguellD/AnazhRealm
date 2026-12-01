// node schutz.cjs setzen|lesen — Regelsatz „zweige-nie-loeschen“ im Repo (1.12., Wort des Schöpfers: „du bist der koordinator, das musst du entscheiden“).
// EINE Regel: deletion (niemand löscht main · koordination · punkte-maschine · schutz-probe). Kein Zwang-Verbot, keine PR-Pflicht — Schübe bleiben, wie sie sind.
// Token intern über git credential fill, nie gedruckt.
const https = require("https");
const { execSync } = require("child_process");
const tok = (execSync("git credential fill", { input: "protocol=https\nhost=github.com\n\n", encoding: "utf8", windowsHide: true }).match(/^password=(.+)$/m) || [])[1];
if (!tok) { console.log("kein Token"); process.exit(2); }
const REPO = "/repos/MiguellD/AnazhRealm";
const NAME = "zweige-nie-loeschen";
const ZWEIGE = ["main", "koordination", "punkte-maschine", "schutz-probe"];
function ruf(method, path, body) {
    return new Promise((ok) => {
        const d = body ? JSON.stringify(body) : null;
        const h = { "User-Agent": "ci-blick", Authorization: "Bearer " + tok, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
        if (d) { h["Content-Type"] = "application/json"; h["Content-Length"] = Buffer.byteLength(d); }
        const r = https.request({ method, host: "api.github.com", path, headers: h }, (res) => {
            let t = ""; res.on("data", (c) => (t += c)); res.on("end", () => { let j = null; try { j = JSON.parse(t); } catch (e) {} ok({ s: res.statusCode, j, t: t.slice(0, 300) }); });
        });
        r.on("error", (e) => ok({ s: 0, j: null, t: String(e.message) }));
        if (d) r.write(d);
        r.end();
    });
}
(async () => {
    const modus = process.argv[2] || "lesen";
    const liste = await ruf("GET", REPO + "/rulesets?per_page=100");
    if (liste.s !== 200) { console.log("Regelsätze lesen: HTTP " + liste.s + " " + liste.t); process.exit(3); }
    console.log("Regelsätze vorher: " + liste.j.length + (liste.j.length ? " (" + liste.j.map((x) => x.name + ":" + x.enforcement).join(" · ") + ")" : ""));
    if (modus === "setzen") {
        const koerper = {
            name: NAME, target: "branch", enforcement: "active", bypass_actors: [],
            conditions: { ref_name: { include: ZWEIGE.map((z) => "refs/heads/" + z), exclude: [] } },
            rules: [{ type: "deletion" }],
        };
        const alt = liste.j.find((x) => x.name === NAME);
        const a = alt ? await ruf("PUT", REPO + "/rulesets/" + alt.id, koerper) : await ruf("POST", REPO + "/rulesets", koerper);
        console.log((alt ? "PUT" : "POST") + " Regelsatz: HTTP " + a.s + (a.j && a.j.id ? " · id " + a.j.id + " · " + a.j.enforcement + " · Regeln " + (a.j.rules || []).map((x) => x.type).join(",") + " · Umgehung " + (a.j.bypass_actors || []).length : " " + a.t));
        if (a.s !== 200 && a.s !== 201) process.exit(4);
    }
    // der Leser des Servers: welche Regeln gelten JE ZWEIG
    for (const z of ZWEIGE) {
        const b = await ruf("GET", REPO + "/rules/branches/" + encodeURIComponent(z));
        console.log("gilt an " + z + ": HTTP " + b.s + " · " + (Array.isArray(b.j) ? (b.j.map((x) => x.type + "@" + x.ruleset_id).join(",") || "KEINE Regel") : b.t));
    }
})();
