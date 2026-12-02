// ci-kopf.cjs — EIN URTEIL JE KOPF: die volle Batterie richtet jeden Kopf (SHA) einmal.
// DER STEMPEL FÄHRT HIER NICHT (zug-erbt-baum, 26.11.): ein w2*-Kopf „Abgabe …" startet den Job `kopf` gar nicht (check.yml
// STEMPEL, gate:ci-deckung (V) STEMPEL) — sein Urteil erbt der Zug-Dienst über den Baum (zug.cjs `erbe`). Die Kette der leeren
// Vorfahren (`kopfKette`, 18.11.) und das Erbe der GPU-Probe (`probeErbeLesen`, 22.11.) fielen mit ihm: ein Weg, kein Zwilling.
// Trug ein anderer Lauf, der den Kopf selbst prüfte (push · schedule · workflow_dispatch), die volle Batterie grün: `voll=nein`.
// Läuft ein ÄLTERER noch, wartet der Richter (je 30 s, höchstens 30 min): grün steht, rot
// ist ROT, abgebrochen fährt selbst; ein jüngerer wartet nie auf ihn zurück. Auf Abruf läuft alles, auf einem PR auch — außer er
// kommt aus einem eigenen Zweig, den der push schon richtet (`prZwilling`); ein Fehler der API ist ROT. gate:ci-deckung (V) KOPF
// hält die Form, sein Selbsttest die Fälle.
// DER ZUG FÄHRT voll NIE (LANDUNG ≤ 10 MIN, 23.11., der Schöpfer: „Keine 10h max 10min und fertig. Wir messen soviel wie nötig,
// nicht wie möglich“): ein push auf einen Zug-Zweig (ZUG_REFS) ist `voll=nein` ohne Frage an die API — die Batterie erbt vom grünen
// Lauf am Zweig-Kopf, den der Einlass verlangt (zug.cjs bereit); nach der Landung fährt sie auf main (die Nachwache). Die Karten
// (Job `echt`) fahren nur auf Abruf und fragen keinen Richter.
// DIE BATTERIE NACH BERÜHRTEM BUCH (pipeline-fluss-1, 01.12., der Schöpfer: „die Maschine wie geölt, die Bremsen lösen“): fährt die
// Batterie auf einem push an einen eigenen Zweig, wählt der Richter aus der EINEN Quelle (scripts/lib/ci-klasse.cjs `auswahl`, die
// Lese-Menge je Schritt aus seiner Linse) die Gruppen, deren Schritte eine Datei des Diffs gegen main lesen, plus die Rauchprobe
// (gate:welt-boot): `ruhen=` (die Gruppen, die als Job fallen) und `auswahl=an` (in einer fahrenden Gruppe ruht der Schritt, der
// nichts liest, an der Shell). Voll fahren main (der Richter für geerbtes Rot), Abruf, PR, ein Kopf an index.html, stamm/dienst.js
// oder der Pipeline, und jeder Kopf mit einer unbekannten Datei; ein Fehler der Auswahl fährt voll (fail-closed).
// Gemessen an den 10 zuletzt gelandeten Köpfen: siehe den Kopf-Text von pipeline-fluss-1.
//   node scripts/ci-kopf.cjs        (im Job `kopf`: GITHUB_* aus der Umgebung, GH_TOKEN) → `voll=` `ruhen=` `auswahl=` nach $GITHUB_OUTPUT
//   node scripts/ci-kopf.cjs --liest --kopf <sha> [--basis origin/main] [--repo <dir>]
//                                   → je Schritt der vollen Batterie { liest, grund } als JSON (der Zug: geerbtes Rot, zug.cjs `erbe`)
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

// → { voll, grund } · { warte: lauf } · { rot: grund }
function kopfUrteil({ ereignis, ref, eigenerLauf, laeufe, jobsJe, gewartet = [], kopfZweig, eigen }) {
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
    for (const r of laeufe || []) {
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

// WÄHLT DER RICHTER? nur ein push an einen eigenen Zweig (nie main, nie der Zug, die ohnehin nie fahren)
const waehlt = ({ ereignis, ref }) =>
    ereignis === "push" && /^refs\/heads\//.test(ref || "") && ref !== "refs/heads/main" && !ZUG_REFS.includes(ref);
// die Auswahl im Job: { ruhen: "[...]", auswahl: "an" | "aus", zeilen }
function kopfAuswahl(u, kx, rechne) {
    const aus = (grund) => ({ ruhen: "[]", auswahl: "aus", zeilen: [`Auswahl aus: ${grund}`] });
    if (u.voll !== "ja") return aus("die Batterie fährt nicht");
    if (!waehlt(kx)) return aus(`${kx.ereignis} ${kx.ref}: die volle Batterie`);
    let a;
    try {
        a = rechne();
    } catch (e) {
        return aus(`die Auswahl las nicht (${String(e.message).split("\n")[0]}) — die volle Batterie (fail-closed)`);
    }
    if (a.voll) return aus(`die volle Batterie — ${a.grund}`);
    return {
        ruhen: JSON.stringify(a.ruhen.map((gruppe) => ({ gruppe }))),
        auswahl: "an",
        zeilen: [
            `Auswahl an: ${a.grund}, ${a.ruhen.length} Gruppen ruhen (${a.ruhen.join(", ") || "keine"})`,
            ...a.je.filter((x) => x.faehrt).map((x) => `  fährt ${x.gruppe} ${x.name.slice(0, 70)} — ${x.grund}`),
        ],
    };
}
// die Lese-Mengen an einem Kopf aus seinem Baum (git show), für den Zug: { kopf, basis, voll, grund, schritte: { Name: { liest, grund } } }
function liestAmKopf({ repo, kopf, basis = "origin/main" }) {
    const K = require("./lib/ci-klasse.cjs");
    const path = require("path");
    const g = (...a) => require("child_process").execFileSync("git", ["-C", repo, ...a], { encoding: "utf8", maxBuffer: 1 << 30 });
    const baum = new Set(g("ls-tree", "-r", "--name-only", kopf).split("\n").filter(Boolean));
    const cache = new Map();
    const lies = (abs) => {
        const f = path.relative(K.ROOT, abs).replace(/\\/g, "/");
        if (!cache.has(f)) cache.set(f, baum.has(f) ? g("show", `${kopf}:${f}`) : null);
        return cache.get(f);
    };
    const oben = new Set([...baum].filter((f) => f.includes("/")).map((f) => f.split("/")[0]));
    const mb = g("merge-base", basis, kopf).trim();
    const diff = new Map();
    let f;
    for (const z of g("diff", "-U0", "--no-renames", mb, kopf).split("\n"))
        if (z.startsWith("diff --git ")) diff.set((f = z.slice(13, 13 + (z.length - 16) / 2)), []);
        else if (/^[-+](?!(--|\+\+) )/.test(z)) diff.get(f).push(z.slice(1));
    const schritte = K.vollSchritte(lies(path.join(K.ROOT, ".github/workflows/check.yml")));
    const skripte = JSON.parse(lies(path.join(K.ROOT, "package.json"))).scripts;
    const a = K.auswahl({ schritte, skripte, diff, lies, oben });
    const je = {};
    for (const s of schritte) {
        const x = a.je.find((y) => y.name === s.name);
        je[s.name] = a.voll || !x ? { liest: true, grund: a.grund } : { liest: x.liest.length > 0, grund: x.liest[0] ? x.liest[0].grund : x.grund }; // prettier-ignore
    }
    return { kopf, basis: mb, dateien: diff.size, voll: a.voll, grund: a.grund, schritte: je };
}

module.exports = { kopfUrteil, ZUG_REFS, alleLaeufe, apiMit, waehlt, kopfAuswahl, liestAmKopf };

if (require.main === module && process.argv.includes("--liest")) {
    const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
    const r = liestAmKopf({ repo: arg("--repo", process.cwd()), kopf: arg("--kopf", "HEAD"), basis: arg("--basis", "origin/main") });
    process.stdout.write(JSON.stringify(r) + "\n");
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
        let u;
        for (let gang = 0; ; gang++) {
            // der eigene Lauf steht immer in der Liste — fehlt er, war die Seite leer
            const traegt = (rs) => rs.some((r) => String(r.id) === String(env.GITHUB_RUN_ID));
            const [nimm, seit] = [(r) => r.head_sha === env.GITHUB_SHA, Date.now() - 3 * 864e5];
            const laeufe = ohneFrage ? [] : await alleLaeufe(api, `/actions/workflows/${wf}/runs`, { nimm, seit, traegt });
            const jobsJe = {};
            for (const r of laeufe)
                if (String(r.id) !== String(env.GITHUB_RUN_ID) && r.conclusion === "success")
                    jobsJe[r.id] = (await api(`/actions/runs/${r.id}/jobs?filter=latest&per_page=100`)).jobs;
            u = kopfUrteil({ ereignis, ref, eigenerLauf: env.GITHUB_RUN_ID, laeufe, jobsJe, gewartet, kopfZweig, eigen });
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
        const w = kopfAuswahl(u, { ereignis, ref }, () => {
            const K = require("./lib/ci-klasse.cjs");
            const text = (f) => fs.readFileSync(require("path").join(K.ROOT, f), "utf8");
            const schritte = K.vollSchritte(text(".github/workflows/check.yml"));
            return K.auswahl({ schritte, skripte: JSON.parse(text("package.json")).scripts, diff: K.r6Diff().diff });
        });
        console.log(w.zeilen.join("\n"));
        if (env.GITHUB_OUTPUT)
            fs.appendFileSync(env.GITHUB_OUTPUT, `voll=${u.voll}\nruhen=${w.ruhen}\nauswahl=${w.auswahl}\n`);
        if (u.voll === "nein") console.log(`::notice title=Ein Urteil je Kopf::${u.grund}`);
    })().catch((e) => {
        console.error(`❌ ci-kopf: ${e.message}`);
        process.exitCode = 1;
    });
}
