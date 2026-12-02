// ci-kopf.cjs — EIN URTEIL JE KOPF: die volle Batterie richtet jeden Kopf (SHA) einmal.
// DER STEMPEL FÄHRT HIER NICHT (zug-erbt-baum, 26.11.): ein w2*-Kopf „Abgabe …" startet den Job `kopf` gar nicht (check.yml
// STEMPEL, gate:ci-deckung (V) STEMPEL) — sein Urteil erbt der Zug-Dienst über den Baum (zug.cjs `erbe`). Die Kette der leeren
// Vorfahren (`kopfKette`, 18.11.) und das Erbe der GPU-Probe (`probeErbeLesen`, 22.11.) fielen mit ihm: ein Weg, kein Zwilling.
// Die Kette kam am 2.12. (ci-erbe-1) für Köpfe zurück, die einen Job STARTEN — den Folgekopf und die Stufe auf main (erbeVon unten).
// Trug ein anderer Lauf, der den Kopf selbst prüfte (push · schedule · workflow_dispatch), die volle Batterie grün: `voll=nein`.
// Läuft ein ÄLTERER noch, wartet der Richter (je 30 s, höchstens 30 min): grün steht, rot
// ist ROT, abgebrochen fährt selbst; ein jüngerer wartet nie auf ihn zurück. Auf Abruf läuft alles, auf einem PR auch — außer er
// kommt aus einem eigenen Zweig, den der push schon richtet (`prZwilling`); ein Fehler der API ist ROT. gate:ci-deckung (V) KOPF
// hält die Form, sein Selbsttest die Fälle.
// DER ZUG FÄHRT voll NIE (LANDUNG ≤ 10 MIN, 23.11., der Schöpfer: „Keine 10h max 10min und fertig. Wir messen soviel wie nötig,
// nicht wie möglich“): ein push auf einen Zug-Zweig (ZUG_REFS) ist `voll=nein` ohne Frage an die API — die Batterie erbt vom grünen
// Lauf am Zweig-Kopf, den der Einlass verlangt (zug.cjs bereit); nach der Landung fährt sie auf main (die Nachwache). Die Karten
// (Job `echt`) fahren nur auf Abruf und fragen keinen Richter.
//   node scripts/ci-kopf.cjs        (im Job `kopf`: GITHUB_* aus der Umgebung, GH_TOKEN) → `voll=` nach $GITHUB_OUTPUT
"use strict";
require("./lib/urteil-zeile.cjs").wache(); // Lehre 6: eine gedruckte ROTE Zeile bei Exit 0 wird Exit 1
const fs = require("fs");
const { setTimeout: schlaf } = require("timers/promises");

const IMMER = ["workflow_dispatch", "pull_request"];
const BEWEIS = ["push", "schedule", "workflow_dispatch"];
const VOLL_JOB = /^voll\b/;
const [TAKT_S, WARTE_S] = [30, 30 * 60];
// die Zug-Zweige: der Kandidat (integ-probe) und die Hälften der Bisektion (zug.cjs teile) — ihr push fährt voll nie
const ZUG_REFS = ["refs/heads/integ-probe", "refs/heads/zug-a", "refs/heads/zug-b"];
const imZug = (ereignis, ref) => ereignis === "push" && ZUG_REFS.includes(ref);
const ZUG_GRUND = "der Zug fährt die volle Batterie nie — sie erbt vom grünen Lauf am Zweig-Kopf (zug.cjs bereit), main fährt sie nach der Landung (LANDUNG ≤ 10 MIN)";
// EIN PR AUS DEM EIGENEN ZWEIG IST DER ZWILLING SEINES PUSHS (26.11., gelesen an fünf Läufen: leib-liest-satz und fahrzeug-medium
// trugen je Kopf zwei volle Batterien, push und pull_request im Abstand von 3 und 23 s — die Gruppe in check.yml ist je Ref, der
// PR trägt refs/pull/<n>/merge und teilt sie nie; die Schlange stand bei 69 wartenden Jobs). Den Kopf richtet der push am selben
// Zweig, den Merge der Zug am Kandidaten, und kein Leser erbt von einem PR-Lauf (BEWEIS). `voll=nein` gilt nur, wo der push
// wirklich fährt: nie für einen Fork (er pusht hier nicht) und nie für claude/** (check.yml on.push.branches nimmt sie aus).
const PUSH_FAEHRT_NIE = /^claude\//;
const prZwilling = ({ ereignis, kopfZweig, eigen }) =>
    ereignis === "pull_request" && eigen === true && !!kopfZweig && !PUSH_FAEHRT_NIE.test(kopfZweig);

// ── DAS ERBE ÜBER DEN BAUM (ci-erbe-1, 2.12.) ───────────────────────────────────────────────────────────────────────────
// Die volle Batterie (18 Jobs, ≈ 412 Job-min) fuhr je Änderung zweimal: am Vorprüf-Kopf und als Nachwache auf main, obwohl
// Baum(main) = Baum(Vorprüf-Kopf) + Versions-Stufe ist, wenn der Zweig auf dem Vor-main saß — und ein dritter Lauf an jedem
// Folgekopf mit byte-gleichem Baum (`commit-tree $T -p $K`, nur eine neue Message). Die Kette der leeren Vorfahren fiel am 26.11.
// (zug-erbt-baum), weil ihr Leser der Stempel war und der Stempel seither keinen Job startet — ihr eigenes Offen nannte die leere
// Vorprüfung, die „ihre volle Batterie selbst fährt“. Hier trägt sie nur noch Köpfe, die einen Job starten (der Stempel erbt im
// Zug-Dienst, zug.cjs `erbe`: zwei Leser, zwei Fälle, kein Zwilling). DAS GESETZ — fail-closed, jeder Zweifel fährt:
// (A1) FOLGEKOPF: EIN Elter mit demselben Baum (bis KETTE Glieder) → er trägt das Urteil der Glieder.
// (A2) STUFE: der Kopf ist eine Versions-Stufe (dieselbe Form wie zug.cjs STUFE_RE) direkt über „Merge <z> in integ-probe“ (eine
// Folge davon), der Baum des letzten Merges ist byte-gleich dem Baum eines gemergten Kopfs K, und der Baum des Kopfs ist der Baum
// von K mit genau den Trägern der Stufe — je Träger der Text von K durch DIESELBE Funktion wie bump-version (TRAEGER), der
// git-Hash des Ergebnisses gleich dem Blob am Kopf; dazu der Korpus-Stand der Version. Den Lauf von bump-version selbst nachzufahren
// ginge nicht: sein Korpus-Stand bootet die Welt im Browser (diag-persistence --stufe) — der Hash-Vergleich je Träger ist der
// Byte-Beweis ohne Welt. Steht ein anderer Commit dazwischen (CI-Zeiten, Format-Stufe), trägt der Zug zwei Zweige, deren
// Zusammen kein Kopf prüfte, oder weicht ein Byte ab: voll fährt.
const KETTE = 4;
const STUFE_RE = /^(?:V(\d+\.\d+\.\d+): Versions-Stufe|Werkzeug-Stufe) nach /;
const MERGE_RE = /^Merge \S+ in integ-probe\s*$/;
const s8 = (s) => String(s).slice(0, 8);
const betreff = (c) => String(c.message || "").split("\n")[0];

// der Leser der Geschichte über git (im Job: der Checkout mit Geschichte ohne Blobs, die Blobs der Träger holt git nach)
function gitLeser(repo = process.cwd()) {
    const { spawnSync } = require("child_process");
    const g = (args, buf = false) => {
        const r = spawnSync("git", args, { cwd: repo, encoding: buf ? "buffer" : "utf8", maxBuffer: 1 << 28, windowsHide: true });
        if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${String(r.stderr).trim().split("\n").pop()}`);
        return r.stdout;
    };
    const [cs, bs] = [new Map(), new Map()];
    return {
        commit(sha) {
            if (!cs.has(sha)) {
                const [h, t, p, ...m] = g(["log", "-1", "--format=%H%x00%T%x00%P%x00%B", sha]).split("\x00");
                cs.set(sha, { sha: h, tree: t, parents: p ? p.split(" ") : [], message: m.join("\x00").replace(/\n+$/, "") });
            }
            return cs.get(sha);
        },
        // Pfad → { mode, blob } des ganzen Baums
        baum(tree) {
            if (!bs.has(tree)) {
                const m = new Map();
                for (const z of g(["ls-tree", "-r", "-z", tree]).split("\x00").filter(Boolean)) {
                    const [kopf, p] = [z.slice(0, z.indexOf("\t")), z.slice(z.indexOf("\t") + 1)];
                    const [mode, , blob] = kopf.split(" ");
                    m.set(p, { mode, blob });
                }
                bs.set(tree, m);
            }
            return bs.get(tree);
        },
        blob: (sha) => g(["cat-file", "blob", sha], true),
        log: (args) => g(["log", ...args]),
    };
}
const blobHash = (buf) =>
    require("crypto").createHash("sha1").update(`blob ${buf.length}\0`).update(buf).digest("hex");

// der Kopf und seine Vorfahren mit demselben Baum, der Kopf zuerst — EIN Elter je Glied, bis KETTE Vorfahren
// (m: die Mutanten des Selbsttests, nie im Job)
function baumKette(sha, L, m = new Set()) {
    const kette = [L.commit(sha)];
    for (let c = kette[0]; c.parents.length === 1 && kette.length <= KETTE; ) {
        const e = L.commit(c.parents[0]);
        if (e.tree !== c.tree && !m.has("inhalt")) break;
        kette.push(e);
        c = e;
    }
    return kette.map((c) => c.sha);
}

// DER BYTE-BEWEIS DER STUFE: Baum `nach` = Baum `vor` mit den Trägern der Version `v` → null (bewiesen) · Grund (er fährt)
function stufeBeweis(vor, nach, v, L) {
    const { traegerVon, versionSetzen, VERSION_ZEILE, korpusPfad } = require("./bump-version.cjs");
    const [A, B] = [L.baum(vor), L.baum(nach)];
    const korpus = korpusPfad(v);
    let [traeger, version] = [0, 0];
    for (const p of new Set([...A.keys(), ...B.keys()])) {
        const [a, b] = [A.get(p), B.get(p)];
        if (p === korpus) {
            if (a || !b) return `der Korpus-Stand ${p} steht ${a ? "schon am geprüften Kopf" : "nicht in der Stufe"}`;
            continue;
        }
        if (!a || !b) return `${p} ${a ? "fehlt in der Stufe" : "kommt in der Stufe dazu"} — kein Träger`;
        if (a.mode !== b.mode) return `${p}: Modus ${a.mode} → ${b.mode}`;
        const f = traegerVon(p);
        if (f) {
            const soll = Buffer.from(f(L.blob(a.blob).toString("utf8"), v), "utf8");
            if (blobHash(soll) !== b.blob) return `Träger ${p}: der Blob ${s8(b.blob)} ist nicht die Stufe V${v} des geprüften Blobs ${s8(a.blob)}`;
            traeger++;
            continue;
        }
        if (a.blob === b.blob) continue;
        // der VERSION-Träger: EINE Stamm-Datei mit genau EINER Zeile (stamm.versionsDatei), nur diese Zeile neu
        const t = L.blob(a.blob).toString("utf8");
        const zeilen = t.match(new RegExp(VERSION_ZEILE.source, "gm")) || [];
        const soll = /^stamm\/[^/]+\.js$/.test(p) && zeilen.length === 1 ? Buffer.from(versionSetzen(t, v), "utf8") : null;
        if (!soll || blobHash(soll) !== b.blob) return `${p} trägt eigenen Inhalt (${s8(a.blob)} → ${s8(b.blob)}) — kein Träger der Stufe`;
        if (++version > 1) return `${p}: ein zweiter VERSION-Träger`;
    }
    if (version !== 1) return `kein VERSION-Träger in stamm/ trägt V${v}`;
    if (!B.has(korpus)) return `der Korpus-Stand ${korpus} fehlt`;
    return null;
}

// DAS ERBE EINES KOPFS → { glieder: [sha, …] (ihre grüne volle Batterie gilt für ihn), grund } · { faehrt: grund }
function erbeVon(sha, L, m = new Set()) {
    try {
        const c = L.commit(sha);
        const st = STUFE_RE.exec(betreff(c));
        if (!st) {
            const kette = baumKette(sha, L, m);
            return kette.length > 1
                ? { glieder: kette.slice(1), grund: `derselbe Baum ${s8(c.tree)} wie ${kette.slice(1).map(s8).join(" → ")} (Folgekopf)` }
                : { faehrt: `${s8(sha)} trägt eigenen Inhalt (kein Elter mit demselben Baum, keine Stufe)` };
        }
        if (c.parents.length !== 1) return { faehrt: `die Stufe ${s8(sha)} trägt ${c.parents.length} Eltern` };
        const merges = [];
        for (let x = L.commit(c.parents[0]); x.parents.length; x = L.commit(x.parents[0]))
            if (x.parents.length === 2 && MERGE_RE.test(betreff(x))) merges.push(x);
            else if (merges.length || !m.has("kette")) break;
        // der Betreff des fremden Commits steht nicht in der Zeile: ein „ROT“ darin machte den Richter rot (urteil-zeile wache)
        if (!merges.length) return { faehrt: `unter der Stufe steht ${s8(c.parents[0])}, kein „Merge … in integ-probe“ (CI-Zeiten, Format-Stufe oder ein Commit von Hand)` }; // prettier-ignore
        const T = merges[0].tree;
        const K = merges.map((x) => x.parents[1]).filter((k) => L.commit(k).tree === T || m.has("baum"));
        if (!K.length)
            return {
                faehrt: `der Baum der ${merges.length === 1 ? "Landung" : merges.length + " Landungen"} ${s8(T)} ist kein geprüfter Kopf (${merges.map((x) => s8(x.parents[1])).join(", ")}) — ${merges.length > 1 ? "das Zusammen der Zweige prüfte keiner" : "der Zweig saß nicht auf dem Vor-main"}`,
            };
        const v = st[1];
        const fehl = m.has("beweis") ? null : v ? stufeBeweis(T, c.tree, v, L) : c.tree === T ? null : "die Werkzeug-Stufe trägt Inhalt";
        if (fehl) return { faehrt: `Stufe ${s8(sha)}: ${fehl}` };
        const glieder = [...new Set(K.flatMap((k) => baumKette(k, L, m)))];
        return { glieder, grund: `${v ? "Versions-Stufe V" + v : "Werkzeug-Stufe"} über Baum ${s8(T)} = Kopf ${K.map(s8).join(", ")}${v ? " + Stufe (byte-gleich nachgefahren)" : ""}` };
    } catch (e) {
        return { faehrt: `die Geschichte trägt den Beweis nicht (${e.message})` };
    }
}

// → { voll, grund } · { warte: lauf } · { rot: grund }
// sha: der Kopf (Läufe ohne head_sha gelten als seine); erbe: { glieder, grund } aus erbeVon — ein grüner Lauf an einem Glied trägt ihn
function kopfUrteil({ ereignis, ref, eigenerLauf, laeufe, jobsJe, gewartet = [], kopfZweig, eigen, sha, erbe }) {
    const u = { voll: "ja", grund: "kein anderer Lauf trägt die volle Batterie auf diesem Kopf grün" };
    if (prZwilling({ ereignis, kopfZweig, eigen }))
        return {
            voll: "nein",
            grund: `PR aus dem eigenen Zweig ${kopfZweig}: den Kopf richtet der push am selben Zweig, den Merge der Zug am Kandidaten`,
        };
    if (IMMER.includes(ereignis)) return { ...u, grund: `Ereignis ${ereignis}: die Batterie läuft immer` };
    if (imZug(ereignis, ref)) return { voll: "nein", grund: ZUG_GRUND };
    const gruen = (jobs, re) =>
        jobs.filter((j) => re.test(j.name)).length &&
        jobs.filter((j) => re.test(j.name)).every((j) => j.conclusion === "success");
    const amKopf = (r) => !r.head_sha || !sha || r.head_sha === sha;
    // das Erbe zuerst: ein Glied trägt die Batterie grün → kein Warten auf einen eigenen Lauf
    for (const r of laeufe || []) {
        if (amKopf(r) || !erbe || !erbe.glieder || !erbe.glieder.includes(r.head_sha)) continue;
        if (!BEWEIS.includes(r.event) || r.status !== "completed" || r.conclusion !== "success") continue;
        if (gruen(jobsJe[r.id] || [], VOLL_JOB))
            return {
                voll: "nein",
                erbt: r.id,
                grund: `der Baum erbt die volle Batterie grün: Lauf ${r.id} an ${s8(r.head_sha)} (${r.head_branch}, ${r.event}) — ${erbe.grund}`,
            };
    }
    if (erbe && erbe.faehrt) u.grund += ` — kein Erbe: ${erbe.faehrt}`;
    else if (erbe && erbe.glieder) u.grund += ` — das Erbe (${erbe.grund}) trägt an ${erbe.glieder.map(s8).join(", ")} keine grüne volle Batterie`;
    for (const r of laeufe || []) {
        if (!amKopf(r)) continue;
        if (String(r.id) === String(eigenerLauf) || !BEWEIS.includes(r.event)) continue;
        if (r.status !== "completed") {
            if (Number(r.id) < Number(eigenerLauf)) return { warte: r };
            continue;
        }
        if (gewartet.includes(r.id) && r.conclusion === "failure")
            return { rot: `der Kopf trägt ein rotes Urteil: Lauf ${r.id} (${r.head_branch}, ${r.event})` };
        if (r.conclusion !== "success") continue;
        const jobs = jobsJe[r.id] || [];
        if (u.voll === "ja" && gruen(jobs, VOLL_JOB))
            Object.assign(u, {
                voll: "nein",
                grund: `der Kopf trägt die volle Batterie grün: Lauf ${r.id} (${r.head_branch}, ${r.event}${r.head_sha ? ", " + String(r.head_sha).slice(0, 8) : ""})`,
            });
    }
    return u;
}

// die Läufe, neueste zuerst, OHNE Filter der API: `nimm` wählt, `seit` endet; eine kurze Seite
// wird bis 3× neu gefragt — sonst ROT, nie leer.
async function alleLaeufe(api, pfad, { nimm = () => true, seit = 0, hoechstens = Infinity, traegt = (rs) => rs.length > 0, pause = 2000 } = {}) {
    // 30 je Seite: die Läufe-Liste mit 100 je Seite riss bei GitHub wiederholt mit 502 (26.10.: z40 zweimal, bewohner-gesetz einmal)
    const [out, je, neu] = [[], 30, (x) => new Date(x.created_at) >= seit];
    let [gesamt, gelesen] = [0, 0];
    for (let seite = 1; ; seite++) {
        let r;
        for (let v = 1; ; v++) {
            r = await api(`${pfad}?per_page=${je}&page=${seite}`);
            gesamt = Math.max(gesamt, r.total_count);
            if (r.workflow_runs.length >= Math.min(je, gesamt - gelesen) && (seite > 1 || traegt(r.workflow_runs))) break;
            if (v === 3) throw new Error(`ROT: ${pfad} Seite ${seite} trägt ${r.workflow_runs.length} Läufe von ${gesamt} nach 3 Versuchen`);
            await schlaf(pause * v);
        }
        gelesen += r.workflow_runs.length;
        out.push(...r.workflow_runs.filter((x) => nimm(x) && neu(x)));
        if (!r.workflow_runs.every(neu) || out.length >= hoechstens || r.workflow_runs.length < je) return out.slice(0, hoechstens);
    }
}

// die EINE Anfrage an die API (Kopf-Richter und ci-zeiten): ein 5xx oder ein Abriss ist ein Wackler, bis 5 Versuche (3, 6, 9, 12 s); sonst ROT
function apiMit(basis, token) {
    const api = async (p, v = 1) => {
        const kopf = { headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" } };
        const r = await fetch(basis + p, kopf).catch((e) => (v < 3 ? null : Promise.reject(e)));
        if ((!r || r.status >= 500) && v < 5) return schlaf(3000 * v).then(() => api(p, v + 1));
        if (!r.ok) throw new Error(`${p}: ${r.status} ${await r.text()}`);
        return r.json();
    };
    return api;
}

// DER SELBSTTEST DES ERBES (Leser: gate:ci-deckung --selftest, selbsttestKopf): eine echte git-Geschichte im Temp-Ordner — die
// Stufe über dem Merge des Stempels erbt, der Folgekopf erbt; jeder Mutant fährt, und jeder Mutant des Richters (blind für den
// Beweis, die Kette, den Baum, den Inhalt) ließe seinen Fall erben — die Fälle sind nicht vakuös. → [Fehler]
function selbsttestErbe() {
    const [os, fs, path, { spawnSync }] = [require("os"), require("fs"), require("path"), require("child_process")];
    const { traegerVon, versionSetzen, korpusPfad } = require("./bump-version.cjs");
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "ci-erbe-"));
    const wer = { GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" };
    const g = (...a) => {
        const r = spawnSync("git", a, { cwd: d, encoding: "utf8", env: { ...process.env, ...wer }, windowsHide: true });
        if (r.status !== 0) throw new Error(`git ${a.join(" ")}: ${r.stderr}`);
        return r.stdout.trim();
    };
    const schreib = (dateien) => {
        for (const [p, t] of Object.entries(dateien)) {
            const f = path.join(d, p);
            if (t === null) fs.rmSync(f);
            else fs.mkdirSync(path.dirname(f), { recursive: true }), fs.writeFileSync(f, t);
        }
    };
    const commit = (msg, dateien = {}) => (schreib(dateien), g("add", "-A"), g("commit", "-q", "--allow-empty", "-m", msg), g("rev-parse", "HEAD")); // prettier-ignore
    const ab = (sha) => g("checkout", "-q", "--detach", sha);
    const lies = (p) => fs.readFileSync(path.join(d, p), "utf8");
    // die Stufe wie bump-version: jeder Träger, der VERSION-Träger, der Korpus-Stand (ohne: Träger, die sie auslässt)
    const TR = ["package.json", "package-lock.json", "index.html", "worlds/w/index.html", "CLAUDE.md"];
    const stufe = (v, { ohne = [], korpus = v, dazu = {} } = {}) => {
        const neu = Object.fromEntries(TR.filter((p) => !ohne.includes(p)).map((p) => [p, traegerVon(p)(lies(p), v)]));
        neu["stamm/kern.js"] = versionSetzen(lies("stamm/kern.js"), v);
        neu[korpusPfad(korpus)] = Buffer.from([0x1b, 0x2a, v.length, 0x07]);
        return commit(`V${v}: Versions-Stufe nach w28-x (alle versionierten Dateien tragen den neuen ?v=) [ci voll]`, { ...neu, ...dazu });
    };
    const f = [];
    try {
        g("init", "-q");
        g("config", "core.autocrlf", "false");
        const lock = (v) => JSON.stringify({ name: "t", version: v, lockfileVersion: 3, packages: { "": { name: "t", version: v } } }, null, 4) + "\n"; // prettier-ignore
        const B = commit("V1.0.0: Versions-Stufe nach w28-a (alle versionierten Dateien tragen den neuen ?v=) [ci voll]", {
            "package.json": '{\n    "name": "t",\n    "version": "1.0.0"\n}\n',
            "package-lock.json": lock("1.0.0"),
            "stamm/kern.js": '// kern\nAnazhRealm.VERSION = "1.0.0";\n',
            "index.html": '<script src="stamm/kern.js?v=1.0.0" defer></script>\n',
            "worlds/w/index.html": '<script src="w.js?v=1.0.0"></script>\n',
            "CLAUDE.md": "# t\n\n## Stand (V1.0.0; offen)\n",
            "a.js": "a\n",
        });
        const V = commit("Vorprüfung w28-x 1 (auf main) [ci voll]", { "a.js": "a2\n" });
        const F = commit("Vorprüfung w28-x 2 (auf main, nur die Message) [ci voll]");
        const A = commit("Abgabe w28-x 2");
        const landung = (basis, ...koepfe) => {
            ab(basis);
            for (const k of koepfe) g("merge", "-q", "--no-ff", "-m", `Merge w28-${koepfe.indexOf(k) ? "y" : "x"} in integ-probe`, k);
            return g("rev-parse", "HEAD");
        };
        const M = landung(B, A);
        const S = stufe("1.0.1");
        ab(M);
        const W = commit("Werkzeug-Stufe nach w28-x (nur scripts/ spec/ .github/ *.md, kein Laufzeit-Byte) [ci voll]");
        const mut = {};
        ab(M), (mut.byte = stufe("1.0.1", { dazu: { "a.js": "a3\n" } }));
        ab(M), (mut.fremd = stufe("1.0.1", { dazu: { "b.txt": "b\n" } }));
        ab(M), (mut.unvoll = stufe("1.0.1", { ohne: ["worlds/w/index.html"] }));
        ab(M), (mut.korpus = stufe("1.0.1", { korpus: "1.0.2" }));
        ab(M), commit("CI-Zeiten neu (der Zug heilt (T) ALT) [ci voll]", { "ci.json": "{}\n" }), (mut.zeiten = stufe("1.0.1"));
        ab(B);
        const Y = commit("Abgabe w28-y 1", { "c.js": "c\n" });
        landung(B, A, Y), (mut.zwei = stufe("1.0.1"));
        ab(B), commit("V1.0.0: Werkzeug-Stufe nach w28-z", { "d.js": "d\n" }), landung(g("rev-parse", "HEAD"), A), (mut.vormain = stufe("1.0.1")); // prettier-ignore
        ab(S), (mut.direkt = commit("main: eine Zeile von Hand", { "a.js": "a4\n" }));
        ab(F), (mut.folge = commit("Vorprüfung w28-x 3 [ci voll]", { "a.js": "a5\n" }));
        const L = gitLeser(d);
        const lauf = (sha, voll = "success") => ({
            r: { id: 1, event: "push", status: "completed", conclusion: voll === "success" ? "success" : "failure", head_branch: "w28-x", head_sha: sha }, // prettier-ignore
            jobs: [{ name: "puls 1/2", conclusion: "success" }, { name: "voll 1/18", conclusion: voll }],
        });
        const urteil = (sha, laeufe, m) => {
            const erbe = erbeVon(sha, L, m);
            return kopfUrteil({ ereignis: "push", ref: "refs/heads/main", eigenerLauf: 9, sha, erbe, laeufe: laeufe.map((x) => x.r), jobsJe: Object.fromEntries(laeufe.map((x) => [x.r.id, x.jobs])) }); // prettier-ignore
        };
        // [Name, Kopf, Läufe, Soll voll, der Mutant des Richters, der ihn erben ließe]
        const faelle = [
            ["die Stufe über dem Merge des Stempels erbt vom Vorprüf-Kopf", S, [lauf(V)], "nein"],
            ["die Werkzeug-Stufe (leer) erbt", W, [lauf(V)], "nein"],
            ["der Folgekopf (derselbe Baum, neue Message) erbt", F, [lauf(V)], "nein"],
            ["Mutant: ein Byte im Baum anders", mut.byte, [lauf(V)], "ja", "beweis"],
            ["Mutant: die Stufe trägt eine fremde Datei", mut.fremd, [lauf(V)], "ja", "beweis"],
            ["Mutant: die Stufe lässt einen Träger aus", mut.unvoll, [lauf(V)], "ja", "beweis"],
            ["Mutant: der Korpus-Stand einer fremden Version", mut.korpus, [lauf(V)], "ja", "beweis"],
            ["Mutant: CI-Zeiten zwischen Merge und Stufe", mut.zeiten, [lauf(V)], "ja", "kette+beweis"],
            ["Mutant: zwei Zweige in der Fahrt", mut.zwei, [lauf(V)], "ja", "baum"],
            ["Mutant: der Zweig saß nicht auf dem Vor-main", mut.vormain, [lauf(V)], "ja", "baum"],
            ["Mutant: ein direkter Commit auf main (über dem grünen main)", mut.direkt, [lauf(S)], "ja", "inhalt"],
            ["Mutant: der Folgekopf trägt ein Byte", mut.folge, [lauf(V)], "ja", "inhalt"],
            ["Mutant: der Kopf trägt kein grünes voll", S, [lauf(V, "failure")], "ja"],
            ["Mutant: der grüne Lauf steht an keinem Glied", S, [lauf(B)], "ja"],
        ];
        for (const [n, sha, laeufe, soll, blind] of faelle) {
            const u = urteil(sha, laeufe);
            const ok = u.voll === soll;
            // der Mutant des Richters: blind für seine Prüfung erbte er den Fall (vorher ROT am Fall)
            const mu = blind ? urteil(sha, laeufe, new Set(blind.split("+"))) : null;
            const scharf = !mu || mu.voll === "nein";
            console.log(`  ${ok && scharf ? "✅" : "❌"} Selbsttest Erbe „${n}" → voll=${u.voll} (${u.grund})${mu ? ` · der Richter blind für „${blind}“ → voll=${mu.voll}` : ""}`); // prettier-ignore
            if (!ok) f.push(`Erbe „${n}": voll=${u.voll} statt ${soll}`);
            if (!scharf) f.push(`Erbe „${n}": der Richter blind für „${blind}“ fährt auch — der Fall ist vakuös`);
        }
    } catch (e) {
        f.push(`Erbe: die Bühne wirft (${e.message.split("\n")[0]})`);
    } finally {
        fs.rmSync(d, { recursive: true, force: true });
    }
    return f;
}

// DER TROCKEN-LAUF gegen die echte Geschichte: je Landung (Stufe auf der ersten Eltern-Linie von `kopf`) das Erbe oder der Grund
function trocken(kopf = "origin/main", n = 30, L = gitLeser()) {
    const stufen = L.log(["--first-parent", "--format=%H%x00%s", "-n", String(n * 8), kopf])
        .split("\n")
        .filter(Boolean)
        .map((z) => z.split("\x00"))
        .filter(([, s]) => STUFE_RE.test(s))
        .slice(0, n);
    return stufen.map(([sha, s]) => ({ sha, betreff: s, ...erbeVon(sha, L) }));
}

module.exports = { kopfUrteil, ZUG_REFS, alleLaeufe, apiMit, erbeVon, baumKette, stufeBeweis, gitLeser, selbsttestErbe, trocken, STUFE_RE }; // prettier-ignore

const ARGV = process.argv.slice(2);
if (require.main === module && ARGV[0] === "--selbsttest") {
    const f = selbsttestErbe();
    console.log(f.length ? `❌ ci-kopf Erbe: ${f.join(" · ")}` : "✅ ci-kopf Erbe: Selbsttest grün");
    process.exitCode = f.length ? 1 : 0;
} else if (require.main === module && ARGV[0] === "--trocken") {
    //   node scripts/ci-kopf.cjs --trocken [kopf] [n]   je Landung: erbt (von welchem Kopf) oder fährt (mit Grund)
    const r = trocken(ARGV[1] || "origin/main", Number(ARGV[2] || 30));
    for (const x of r) console.log(`${s8(x.sha)} ${x.glieder ? "ERBT " : "FÄHRT"} ${x.betreff.replace(/ \((?:alle|nur) .*$/, "").slice(0, 72)} — ${x.glieder ? x.grund : x.faehrt}`); // prettier-ignore
    console.log(`ERBE: ${r.filter((x) => x.glieder).length} von ${r.length} Landungen erben die volle Batterie ihres Vorprüf-Kopfs`);
} else if (require.main === module) {
    const env = process.env;
    const api = apiMit(`${env.GITHUB_API_URL || "https://api.github.com"}/repos/${env.GITHUB_REPOSITORY}`, env.GH_TOKEN);
    const wf =
        String(env.GITHUB_WORKFLOW_REF || "")
            .replace(/^[^/]+\/[^/]+\/\.github\/workflows\//, "")
            .replace(/@.*$/, "") || "check.yml";
    (async () => {
        const [ereignis, ref, gewartet] = [env.GITHUB_EVENT_NAME, env.GITHUB_REF, []];
        // ein PR nennt Kopf-Zweig und Kopf-Repo in seiner Ereignis-Datei; fehlt sie an einem PR, wirft der Richter (nie still „fremd“).
        // Ein PR ohne Kopf-Repo (der Fork ist gelöscht) ist nicht eigen: seine Batterie fährt.
        const pr = ereignis === "pull_request" ? JSON.parse(fs.readFileSync(env.GITHUB_EVENT_PATH, "utf8")).pull_request : null;
        const [kopfZweig, eigen] = pr ? [pr.head.ref, !!pr.head.repo && pr.head.repo.full_name === env.GITHUB_REPOSITORY] : [];
        // im Zug fragt der Richter nichts: voll=nein (ZUG_REFS)
        const ohneFrage = IMMER.includes(ereignis) || imZug(ereignis, ref);
        // das Erbe über den Baum (A1 Folgekopf, A2 Stufe): aus der Geschichte des Checkouts (fetch-depth 0, ohne Blobs)
        const erbe = ohneFrage || ereignis !== "push" ? null : erbeVon(env.GITHUB_SHA, gitLeser());
        if (erbe) console.log(`Kopf ${s8(env.GITHUB_SHA)}: ${erbe.glieder ? `erbt über den Baum von ${erbe.glieder.map(s8).join(", ")} — ${erbe.grund}` : `kein Erbe — ${erbe.faehrt}`}`); // prettier-ignore
        let u;
        for (let gang = 0; ; gang++) {
            // der eigene Lauf steht immer in der Liste — fehlt er, war die Seite leer
            const traegt = (rs) => rs.some((r) => String(r.id) === String(env.GITHUB_RUN_ID));
            const glieder = (erbe && erbe.glieder) || [];
            const [nimm, seit] = [(r) => r.head_sha === env.GITHUB_SHA || glieder.includes(r.head_sha), Date.now() - 3 * 864e5];
            const laeufe = ohneFrage ? [] : await alleLaeufe(api, `/actions/workflows/${wf}/runs`, { nimm, seit, traegt });
            const jobsJe = {};
            for (const r of laeufe)
                if (String(r.id) !== String(env.GITHUB_RUN_ID) && r.conclusion === "success")
                    jobsJe[r.id] = (await api(`/actions/runs/${r.id}/jobs?filter=latest&per_page=100`)).jobs;
            u = kopfUrteil({ ereignis, ref, eigenerLauf: env.GITHUB_RUN_ID, laeufe, jobsJe, gewartet, kopfZweig, eigen, sha: env.GITHUB_SHA, erbe }); // prettier-ignore
            if (!u.warte) break;
            if (gang >= WARTE_S / TAKT_S) {
                u = {
                    voll: "ja",
                    grund: `Lauf ${u.warte.id} läuft nach ${WARTE_S / 60} min noch — die Batterie fährt selbst`,
                };
                break;
            }
            if (!gewartet.includes(u.warte.id)) gewartet.push(u.warte.id);
            console.log(
                `Kopf ${String(env.GITHUB_SHA).slice(0, 8)}: wartet auf Lauf ${u.warte.id} (${u.warte.head_branch}, ${u.warte.status})`
            );
            await schlaf(TAKT_S * 1000);
        }
        if (u.rot) throw new Error(u.rot);
        console.log(
            `Kopf ${String(env.GITHUB_SHA).slice(0, 8)} (${ereignis} ${ref}): voll=${u.voll} — ${u.grund}`
        );
        if (env.GITHUB_OUTPUT) fs.appendFileSync(env.GITHUB_OUTPUT, `voll=${u.voll}\n`);
        if (u.voll === "nein") console.log(`::notice title=Ein Urteil je Kopf::${u.grund}`);
    })().catch((e) => {
        console.error(`❌ ci-kopf: ${e.message}`);
        process.exitCode = 1;
    });
}
