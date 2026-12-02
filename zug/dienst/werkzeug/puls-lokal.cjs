// DER PULS AM EIGENEN GERÄT (02.12., Ausfall von GitHub Actions ab 19:34): fährt die Schritte des Jobs `puls` aus
// .github/workflows/check.yml des Baums SELBST — EINE Quelle, keine zweite Liste: jeder Schritt mit `run`, dessen `if` eine Gruppe
// der Matrix nennt, in der Reihenfolge des Workflows, die zwei Gruppen nebeneinander wie in der CI. Das Urteil je Schritt steht beim
// Namen; grün ist der Puls nur, wenn jeder Schritt 0 gab. Schreibt <ziel>/<sha40>.json { sha, baum, gruen, schritte[] }.
// node puls-lokal.cjs <baum> <ziel-ordner> [--yaml <pfad zu node_modules/js-yaml>]
const fs = require("fs");
const path = require("path");
const { spawn, execFileSync } = require("child_process");
const baum = path.resolve(process.argv[2]);
const ziel = path.resolve(process.argv[3]);
const yi = process.argv.indexOf("--yaml");
const yaml = require(yi > 0 ? process.argv[yi + 1] : path.join(baum, "node_modules", "js-yaml"));
const git = (...a) => execFileSync("git", ["-C", baum, ...a], { encoding: "utf8", maxBuffer: 1 << 26 }).trim();
const sha = git("rev-parse", "HEAD");
const tree = git("rev-parse", "HEAD^{tree}");
if (git("status", "--porcelain", "--untracked-files=no")) throw new Error("der Baum ist nicht sauber — der Puls urteilt nur über einen Commit");
const wf = yaml.load(fs.readFileSync(path.join(baum, ".github", "workflows", "check.yml"), "utf8"));
const job = wf.jobs.puls;
const gruppen = { 1: [], 2: [] };
for (const s of job.steps) {
    if (!s.run || !s.if) continue;
    const m = /matrix\.gruppe == (\d)/.exec(s.if);
    if (!m) continue;
    if (/\$\{\{/.test(s.run) || /\$\{\{/.test(JSON.stringify(s.env || {}))) throw new Error(`Schritt „${s.name}“ trägt einen Ausdruck der CI — lokal nicht fahrbar`);
    gruppen[m[1]].push(s);
}
fs.mkdirSync(ziel, { recursive: true });
const log = path.join(ziel, `${sha}.log`);
fs.writeFileSync(log, `PULS LOKAL ${sha} (Baum ${tree}) · ${new Date().toISOString()}\n`);
const fahre = (s, g) =>
    new Promise((ok) => {
        const t0 = Date.now();
        const skript = path.join(ziel, `schritt-${g}-${Math.random().toString(36).slice(2, 8)}.sh`);
        fs.writeFileSync(skript, s.run);
        const k = spawn("bash", ["--noprofile", "--norc", "-eo", "pipefail", skript], { cwd: baum, env: { ...process.env, CI: "true", ...(s.env || {}) } });
        let aus = "";
        k.stdout.on("data", (d) => (aus += d));
        k.stderr.on("data", (d) => (aus += d));
        k.on("close", (code) => {
            fs.rmSync(skript, { force: true });
            const sek = Math.round((Date.now() - t0) / 1000);
            fs.appendFileSync(log, `\n===== puls ${g}/2 · ${s.name} · Exit ${code} · ${sek} s =====\n${aus}\n`);
            console.log(`${code === 0 ? "GRÜN" : "ROT "} puls ${g}/2 · ${sek} s · ${s.name.slice(0, 110)}`);
            ok({ gruppe: +g, name: s.name, exit: code, sek, ende: code === 0 ? "" : aus.split("\n").filter(Boolean).slice(-6).join("\n") });
        });
    });
(async () => {
    const t0 = Date.now();
    const je = await Promise.all(
        Object.entries(gruppen).map(async ([g, ss]) => {
            const r = [];
            // wie die CI: ein roter Schritt hält die folgenden nicht (`!cancelled()`)
            for (const s of ss) {
                let u = await fahre(s, g);
                // EIN ROTER SCHRITT IST NOCH KEIN TÄTER (02.12. 20:42, Kopf 2155b9ab): unter der Mitlast zweier Macher riss in der Statik EIN
                // Glied von 91 an einer festen Frist (diag-studio-uebergabe, „timed out after 60000ms“, Wand 384 s statt 166 s) — die CI trug
                // denselben Baum grün. Der rote Schritt fährt darum EINMAL neu; steht er dann, nennt das Urteil den Wackler beim Namen
                // (`wackler`: das Ende des ersten Versuchs), steht er wieder rot, ist er der Täter.
                if (u.exit !== 0) {
                    const erst = u;
                    u = await fahre(s, g);
                    u.versuche = 2;
                    if (u.exit === 0) u.wackler = erst.ende;
                }
                r.push(u);
            }
            return r;
        })
    );
    const schritte = je.flat();
    const gruen = schritte.length > 0 && schritte.every((s) => s.exit === 0);
    const urteil = { sha, baum: tree, gruen, sek: Math.round((Date.now() - t0) / 1000), wann: new Date().toISOString(), geraet: "radeon", schritte };
    fs.writeFileSync(path.join(ziel, `${sha}.json`), JSON.stringify(urteil, null, 1));
    console.log(`PULS LOKAL ${gruen ? "GRÜN" : "ROT"} ${sha.slice(0, 8)} · ${schritte.length} Schritte · ${urteil.sek} s · Log ${log}`);
    for (const s of schritte) if (s.exit !== 0) console.log(`  ROT: ${s.name}\n${s.ende}`);
    for (const s of schritte) if (s.wackler) console.log(`  WACKLER (Versuch 1 rot, Versuch 2 grün): ${s.name.slice(0, 60)}\n${s.wackler}`);
    process.exit(gruen ? 0 : 1);
})();
