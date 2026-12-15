"use strict";
// DER HUB AUF DIE LINIE (platz8, A134; Koordinator 15.12. 03:39, zweimal an einem Tag gefallen: `tausch` wies einen Zug aus brand ab
// („FREMD feld-leben.js … erst git pull --rebase“), der Baum trug ungebuchte Arbeit, `git pull --rebase` weigert sich dann, und platz7
// half sich mit einem Wegwerf-Commit `--no-verify`) — `werkbank.cjs hebe` hebt einen Baum MIT ungebuchter Arbeit auf origin/welt: die
// Arbeit als Flicken in das Git-Verzeichnis des Baums (nie `git stash`, nie ein Commit, die Haken bleiben an), dann die Linie
// (ff oder rebase der eigenen Köpfe), dann der Flicken im Dreiweg zurück; jeder Konflikt steht beim Namen, die Sicherung bleibt liegen.
// Band: git-apply(1) `--3way` (der Dreiweg aus den Blobs des Flickens); Soll Wegwerf-Commits zum Heben 0, verlorene Zeilen 0.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

function gitIn(cwd) {
    return (args, input) => {
        // jede Frage ohne stilles Holen (GIT_NO_LAZY_FETCH): das Holen ist der eine `fetch` vorn
        const r = spawnSync("git", args, { cwd, encoding: "utf8", input, maxBuffer: 256 << 20, windowsHide: true, env: { ...process.env, GIT_NO_LAZY_FETCH: "1" } }); // prettier-ignore
        return { ok: r.status === 0, out: String(r.stdout || ""), err: String(r.stderr || "") };
    };
}
const zeilen = (s) => s.split(/\r?\n/).filter(Boolean);

// (rein) was der Hub anfasst: Dateien deiner Arbeit, vorgemerkte, und unverfolgte, die die Linie selbst bringt (sie lägen ihr im Weg)
function hebePlan({ geaendert, vorgemerkt, unverfolgt, linieBringt }) {
    const bringt = new Set(linieBringt);
    return { arbeit: [...new Set(geaendert)], vorgemerkt: [...new Set(vorgemerkt)], beiseite: unverfolgt.filter((d) => bringt.has(d)) };
}

// der Hub selbst — `git(args)` → { ok, out, err }; `ziel` die Linie (origin/welt); `ohneRueckweg` ist die Mutante des Selbsttests
function hebe({ cwd, ziel = "origin/welt", holen = true, ohneRueckweg = false, jetzt = Date.now() }) {
    const git = gitIn(cwd);
    const z = [];
    const gitDir = path.resolve(cwd, git(["rev-parse", "--git-dir"]).out.trim());
    for (const x of ["rebase-merge", "rebase-apply", "MERGE_HEAD"])
        if (fs.existsSync(path.join(gitDir, x))) return { ok: false, z: [`HEBE NEIN: im Baum steht ein halber ${x.startsWith("rebase") ? "rebase" : "merge"} (${x}) — erst \`git rebase --abort\` oder \`--continue\``] }; // prettier-ignore
    if (holen) {
        const [rem, ast] = ziel.split("/");
        const f = git(["fetch", "-q", rem, ast]);
        if (!f.ok) return { ok: false, z: [`HEBE NEIN: \`git fetch ${rem} ${ast}\` scheiterte — ${f.err.trim().slice(0, 200)}`] };
    }
    const alt = git(["rev-parse", "HEAD"]).out.trim();
    const L = git(["rev-parse", ziel]).out.trim();
    if (!L) return { ok: false, z: [`HEBE NEIN: ${ziel} fehlt im Baum`] };
    if (git(["merge-base", "--is-" + "ancestor", L, "HEAD"]).ok) return { ok: true, alt, neu: alt, z: [`HEBE: der Baum steht schon auf ${ziel} (${L.slice(0, 10)}) — nichts zu heben`] }; // prettier-ignore
    const eigene = zeilen(git(["rev-list", `${L}..HEAD`]).out).length;
    const P = hebePlan({
        geaendert: zeilen(git(["diff", "--name-only", "HEAD"]).out),
        vorgemerkt: zeilen(git(["diff", "--cached", "--name-only"]).out),
        unverfolgt: zeilen(git(["ls-files", "--others", "--exclude-standard"]).out),
        linieBringt: zeilen(git(["diff", "--name-only", "HEAD", L]).out),
    });
    const ort = path.join(gitDir, "hebe", new Date(jetzt).toISOString().replace(/[:.]/g, "-"));
    fs.mkdirSync(ort, { recursive: true });
    const flicken = path.join(ort, "arbeit.patch");
    if (P.arbeit.length) {
        const d = spawnSync("git", ["diff", "HEAD", "--binary", "--full-index"], { cwd, maxBuffer: 256 << 20, windowsHide: true });
        fs.writeFileSync(flicken, d.stdout);
        // die Sicherung trägt die ganze Arbeit, BEVOR der Baum sie hergibt: rückwärts angelegt passt sie genau auf ihn
        const c = git(["apply", "--check", "-R", "--binary", flicken]);
        if (!c.ok || !d.stdout.length) return { ok: false, z: [`HEBE NEIN: der Flicken deiner Arbeit trägt sie nicht ganz (${c.err.trim().slice(0, 160)}) — der Baum blieb, wie er war`] }; // prettier-ignore
        fs.writeFileSync(path.join(ort, "vorgemerkt.txt"), P.vorgemerkt.join("\n"));
    }
    for (const d of P.beiseite) {
        const nach = path.join(ort, "beiseite", d);
        fs.mkdirSync(path.dirname(nach), { recursive: true });
        fs.renameSync(path.join(cwd, d), nach);
    }
    if (P.arbeit.length) git(["reset", "-q", "--hard", "HEAD"]);
    const zurueck = () => {
        if (!P.arbeit.length || ohneRueckweg) return [];
        const a = git(["apply", "--3way", "--binary", flicken]);
        const konflikt = zeilen(git(["diff", "--name-only", "--diff-filter=U"]).out);
        if (!konflikt.length) {
            git(["reset", "-q"]);
            if (P.vorgemerkt.length) git(["add", "-A", "--", ...P.vorgemerkt]);
        }
        if (!a.ok && !konflikt.length) return [`HEBE ROT: der Flicken ging nicht zurück (${a.err.trim().slice(0, 200)}) — deine Arbeit liegt ganz in ${flicken}`];
        return konflikt.map((d) => `KONFLIKT ${d}: die Linie und deine Arbeit ändern dieselben Zeilen — die Marken stehen in der Datei, deine Fassung im Flicken ${flicken}`); // prettier-ignore
    };
    const weg = eigene ? git(["rebase", "-q", L]) : git(["merge", "-q", "--ff-only", L]);
    if (!weg.ok) {
        const konflikt = zeilen(git(["diff", "--name-only", "--diff-filter=U"]).out);
        if (eigene) git(["rebase", "--abort"]);
        z.push(`HEBE NEIN: ${eigene ? `deine ${eigene} Köpfe gehen nicht über ${ziel}` : "der Vorlauf scheiterte"}${konflikt.length ? ` — Konflikt an ${konflikt.join(", ")}` : ""} (${weg.err.trim().slice(0, 160)}); der Baum steht wieder auf ${alt.slice(0, 10)}`); // prettier-ignore
        z.push(...zurueck());
        return { ok: false, alt, neu: alt, z, ort };
    }
    const neu = git(["rev-parse", "HEAD"]).out.trim();
    const rot = zurueck();
    z.push(`HEBE ${alt.slice(0, 10)} → ${neu.slice(0, 10)} (${ziel}): ${zeilen(git(["rev-list", `${alt}..${L}`]).out).length} Köpfe der Linie${eigene ? `, deine ${eigene} Köpfe darüber` : ""} · ${P.arbeit.length} Dateien deiner Arbeit zurückgelegt${P.vorgemerkt.length ? ` (${P.vorgemerkt.length} vorgemerkt)` : ""} · ${rot.length} Konflikte · kein Commit, kein stash, die Haken blieben an`); // prettier-ignore
    for (const d of P.beiseite) z.push(`BEISEITE ${d}: die Linie bringt die Datei selbst, deine unverfolgte liegt in ${path.join(ort, "beiseite", d)}`);
    z.push(...rot);
    if (P.arbeit.length) z.push(`SICHERUNG: ${flicken} (\`git apply --3way\` legt sie noch einmal an)`);
    return { ok: !rot.length, alt, neu, z, ort };
}

// der Selbsttest an echten Wegwerf-Bäumen (ms, ohne Netz): Arbeit reist sauber über die Linie, ein Konflikt steht beim Namen; Mutante
// „ohne Rückweg“ verliert die Arbeit → der Test feuert
function hebeSelbsttest() {
    const f = [];
    const wurzel = fs.mkdtempSync(path.join(os.tmpdir(), "hebe-"));
    const cfg = ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "core.autocrlf=false", "-c", "init.defaultBranch=welt"];
    const g = (cwd) => (...a) => gitIn(cwd)([...cfg, ...a]); // prettier-ignore
    const schreib = (b, d, t) => (fs.mkdirSync(path.dirname(path.join(b, d)), { recursive: true }), fs.writeFileSync(path.join(b, d), t));
    const lies = (b, d) => (fs.existsSync(path.join(b, d)) ? fs.readFileSync(path.join(b, d), "utf8") : null);
    const fall = (name, linie, mutante) => {
        const o = path.join(wurzel, `${name}-o.git`);
        const A = path.join(wurzel, `${name}-a`);
        const B = path.join(wurzel, `${name}-b`);
        g(wurzel)("init", "-q", "--bare", o);
        g(wurzel)("clone", "-q", "-c", "core.autocrlf=false", o, A);
        schreib(A, "a.txt", "eins\nzwei\ndrei\n");
        schreib(A, "b.txt", "b\n");
        g(A)("add", "-A");
        g(A)("commit", "-q", "-m", "basis");
        g(A)("push", "-q", "origin", "HEAD:welt");
        g(wurzel)("clone", "-q", "-c", "core.autocrlf=false", "-b", "welt", o, B);
        schreib(B, "a.txt", "eins\nzwei B\ndrei\n");
        schreib(B, "b.txt", "b B\n");
        g(B)("add", "b.txt");
        schreib(B, "c.txt", "c von B\n");
        linie(A);
        g(A)("add", "-A");
        g(A)("commit", "-q", "-m", "linie");
        g(A)("push", "-q", "origin", "HEAD:welt");
        return { B, R: hebe({ cwd: B, ohneRueckweg: mutante }) };
    };
    try {
        const s = fall("sauber", (A) => (schreib(A, "d.txt", "d\n"), schreib(A, "c.txt", "c der Linie\n")), false);
        const L = gitIn(s.B)(["rev-parse", "origin/welt"]).out.trim();
        if (gitIn(s.B)(["rev-parse", "HEAD"]).out.trim() !== L) f.push(`hebe: HEAD steht nicht auf der Linie (${s.R.z.join(" | ")})`);
        if (lies(s.B, "a.txt") !== "eins\nzwei B\ndrei\n" || lies(s.B, "b.txt") !== "b B\n") f.push(`hebe: die Arbeit kam nicht zurück (a ${JSON.stringify(lies(s.B, "a.txt"))} · ${s.R.z.join(" | ")})`); // prettier-ignore
        if (gitIn(s.B)(["diff", "--cached", "--name-only"]).out.trim() !== "b.txt") f.push("hebe: das Vorgemerkte ging verloren");
        if (lies(s.B, "c.txt") !== "c der Linie\n" || !s.R.z.some((x) => x.startsWith("BEISEITE c.txt"))) f.push("hebe: die unverfolgte Datei im Weg der Linie steht nicht beim Namen");
        if (gitIn(s.B)(["stash", "list"]).out.trim()) f.push("hebe: ein stash entstand");
        if (!s.R.ok) f.push(`hebe: der saubere Hub nennt rot (${s.R.z.join(" | ")})`);
        const k = fall("konflikt", (A) => schreib(A, "a.txt", "eins\nzwei LINIE\ndrei\n"), false);
        if (k.R.ok || !k.R.z.some((x) => x.startsWith("KONFLIKT a.txt"))) f.push(`hebe: der Konflikt steht nicht beim Namen (${k.R.z.join(" | ")})`);
        const m = fall("mutante", (A) => schreib(A, "d.txt", "d\n"), true);
        if (lies(m.B, "a.txt") === "eins\nzwei B\ndrei\n") f.push("hebe: die Mutante „ohne Rückweg“ fiel nicht auf");
        console.log(`HEBE: sauber ${s.R.z[0].slice(0, 90)} · Konflikt ${k.R.z.filter((x) => x.startsWith("KONFLIKT")).length} beim Namen · Mutante „ohne Rückweg“ verliert die Arbeit, der Test sieht es`); // prettier-ignore
    } finally {
        fs.rmSync(wurzel, { recursive: true, force: true });
    }
    return f;
}

module.exports = { hebe, hebePlan, hebeSelbsttest };
