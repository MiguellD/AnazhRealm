// ci-zeiten.cjs — DIE ZEITEN DER CI: je Schritt von check.yml sein Gewicht aus den letzten 7 Läufen auf integ-probe und main
// (WIEGT: der Zug trägt den Puls, main die volle Batterie als Nachwache — LANDUNG ≤ 10 MIN), deren Kopf auf main gelandet ist (derselbe run-Text, je Job-Art; jeder Versuch, grün und rot) — im Puls der Median, in der vollen Stufe der p90 (der langsame Läufer, den
// ihr Deckel hält) → spec/ci/ci-zeiten.json (die Waage von gate:ci-deckung); ohne Messung ROT, die Tafel bleibt. Er nimmt aus dem
// Puls, was eine Gruppe über ihren Deckel trägt, verteilt die Voll-Gruppen (die Klasse cpu: ein Echt-Rezept dort ist ROT, seine
// Stelle die Karte) und je echt-Schritt die Frist timeout-minutes = max(5, ⌈3 × p90⌉, ⌈1,2 × größter Lauf⌉); die Vorbereitung
// der Karten je Läufer.
//   node scripts/ci-zeiten.cjs                          misst und verteilt
"use strict";
const { execSync, spawnSync } = require("child_process");
const yaml = require("js-yaml");
const { klasseDesLaufs, LAEUFER_PLAETZE, PULS_S, pulsFristMin, ueber } = require("./lib/ci-klasse.cjs");
const { alleLaeufe, apiMit } = require("./ci-kopf.cjs");
const { hauptLauf, ausDatei, path, fs, jsonLesen, ROOT: root } = require("./lib/welt-boot.cjs");

const API = "https://api.github.com/repos/MiguellD/AnazhRealm";
const WORKFLOW = ".github/workflows/check.yml";
const AUS = "spec/ci/ci-zeiten.json";
const [JE_SCHRITT, HOECHSTENS] = [7, 40]; // Messungen je Schritt; Läufe höchstens
const VORBEREITUNG =
    /^(Set up job|Run actions\/checkout@|Run actions\/setup-node@|Run actions\/cache@|Cache-Schlüssel|System-Libs|Dependencies installieren|Urteil der Gruppe|Post Run |Complete job)/;
// die Jobs und ihre Art („voll 16/18 gpu" → voll, „echt (…)" → echt)
const GRUPPE = /^(puls|voll|kopf|echt)\b/;

const sek = (a, b) => (a && b ? (new Date(b) - new Date(a)) / 1000 : null);
const sortiert = (a) => [...a].sort(aufsteigend);
const median = (a) =>
    sortiert(a).reduce((m, x, i, s) => (i === s.length >> 1 ? (s.length % 2 ? x : (s[i - 1] + x) / 2) : m), 0);
const p90 = (a) => sortiert(a)[Math.ceil(0.9 * a.length) - 1];
const lauf = (s) =>
    String(s.run || "")
        .trim()
        .replace(/\s+/g, " ");
// gelandet: der Kopf des Laufs steht in der Geschichte von origin/main (der angenommene Code). Ein Zug mit einem Täter-Zweig landet
// nie — seine Zeiten wiegen nie (z184–z188: w6-weiches trug die Kreatur-Linse Teil 1 214 → 723 s, der p90 hob jede voll-Frist)
const gelandetAmMain = (sha) => spawnSync("git", ["merge-base", "--is-ancestor", sha, "origin/main"], { cwd: root }).status === 0;
const frist = (z) => Math.max(5, Math.ceil((3 * z.p90) / 60), Math.ceil((1.2 * z.max) / 60));
// die Karten des Jobs echt (matrix.karte)
const karten = (doc) => [].concat(doc?.jobs?.echt?.strategy?.matrix?.karte || []);
// die Läufe, die wiegen (LANDUNG ≤ 10 MIN, 23.11.): integ-probe (der Zug: kopf und Puls) und main (die Nachwache: die volle
// Batterie nach jeder Landung) — der Zug fährt voll nie, ohne main stünde jede voll-Zeit still „geschaetzt"; die Karten fahren
// nur auf Abruf, ihre Zeiten bleiben geschätzt, bis ein Abruf sie wiegt
const wiegt = (r) => r.head_branch === "integ-probe" || r.head_branch === "main";

// die Schritte einer check.yml: Name → { run-Text, Job-Art } (ohne Vorbereitung)
function schritteAus(doc) {
    const m = new Map();
    for (const [job, j] of Object.entries(doc?.jobs || {}))
        for (const s of (GRUPPE.test(job) && j.steps) || [])
            if (s.name && s.run && !VORBEREITUNG.test(s.name)) m.set(s.name, { run: lauf(s), echt: job === "echt", voll: job === "voll" });
    return m;
}

// DIE ZEIT JE TOR (kreatur-takt, 24.11.): je npm-Skript gate:*, dessen JEDER Befehl ein gemessener Schritt der Batterie ist (oder
// das ganze Skript ein Schritt `npm run <name>`), die Summe seiner Schritte (s). Ihr Leser war der Einlass der GPU-Probe (er wies
// ein Tor ab, das länger maß als der Deckel je Probe; er fiel mit gpu-probe.yml, 3.12.) — die Tafel bleibt die Zeit je Tor: gate:kreatur-takt (Null-Welt, keine GPU) maß in
// der Cloud 742 + 937 + 596 s und brach auf der GTX 1050 dreimal stumm am Deckel 960 s (1 134 · 1 127 · 1 115 s), auf der OMEN am
// Deckel 480 s — kein Läufer hält es, sein Richter sind die drei Teile der Cloud
function skriptZeiten(doc, schritte, skripte) {
    const amLauf = new Map();
    for (const [name, s] of schritteAus(doc))
        if (schritte[name]) amLauf.set(s.run, Math.max(amLauf.get(s.run) || 0, schritte[name].s));
    const out = {};
    for (const [n, befehl] of Object.entries(skripte || {})) {
        if (!n.startsWith("gate:")) continue;
        const teile = amLauf.has(`npm run ${n}`)
            ? [`npm run ${n}`]
            : String(befehl)
                  .split(/\s*&&\s*/)
                  .map((t) => t.trim().replace(/\s+/g, " "));
        if (teile.every((t) => amLauf.has(t))) out[n] = { s: teile.reduce((a, t) => a + amLauf.get(t), 0) };
    }
    return out;
}

// die Messung: je Schritt die ersten JE_SCHRITT Läufe, die ihr Urteil sprachen (grün oder rot: dieselbe Arbeit), aus jedem Versuch;
// ein am Job-Deckel abgebrochener Schritt, der selbst die Hälfte des Deckels trug, zählt mit seiner Zeit als untere Grenze (er ist
// der Täter des Abbruchs; auch ein gelandeter Kopf trägt ihn, im Versuch vor dem grünen Wiederholungs-Versuch). Nur grün und nur der letzte Versuch gezählt, wog die Kamera-Leib-Linse 58 s, während sie auf G18 318–919 s
// lief und sieben Läufe am Deckel brach (der langsame Läufer brach ab, der schnelle Wiederholungs-Versuch wurde gezählt).
async function messe(api, jetzt, alt = {}, pause = 2000, gelandet = gelandetAmMain) {
    const soll = schritteAus(jetzt);
    const nimm = (r) => wiegt(r) && r.status === "completed" && gelandet(r.head_sha);
    const neueste = await alleLaeufe(api, "/actions/workflows/check.yml/runs", { nimm, seit: Date.now() - 14 * 864e5, hoechstens: HOECHSTENS, pause });
    const proben = new Map([...soll.keys()].map((n) => [n, []]));
    // die Vorbereitung: die volle Stufe und je Karte ihr Läufer (die Karte heißt wie der Läufer bis zum ersten Bindestrich)
    const [vorb, ymlAm, gesehen] = [{ echt: new Map(), sonst: [] }, new Map(), new Set()];
    let [kopf, gelesen, gemessen] = [null, 0, 0];
    for (const r of neueste) {
        if ([...proben.values()].every((p) => p.length >= JE_SCHRITT) && vorb.sonst.length >= 25) break;
        gelesen++;
        if (!ymlAm.has(r.head_sha)) {
            const c = await api(`/contents/${WORKFLOW}?ref=${r.head_sha}`);
            const doc = yaml.load(Buffer.from(c.content, "base64").toString("utf8"));
            ymlAm.set(r.head_sha, [schritteAus(doc), doc.jobs]);
        }
        const [damals, jobsDamals] = ymlAm.get(r.head_sha);
        const jobs = [];
        for (let a = r.run_attempt; a >= 1; a--) jobs.push(...(await api(`/actions/runs/${r.id}/attempts/${a}/jobs?per_page=100`)).jobs);
        for (const job of jobs) {
            const g = GRUPPE.exec(job.name);
            // ein Wiederholungs-Versuch trägt die Jobs des vorigen mit (derselbe Start): einmal gezählt
            if (!g || gesehen.has(job.name + job.started_at)) continue;
            gesehen.add(job.name + job.started_at);
            const echt = g[1] === "echt";
            let v = sek(job.started_at, job.completed_at);
            const deckel = 60 * Number((jobsDamals[g[1]] || {})["timeout-minutes"]);
            const amDeckel = job.conclusion === "cancelled" && v >= deckel - 60;
            for (const s of job.steps || []) {
                const t = sek(s.started_at, s.completed_at);
                if (t == null || s.conclusion === "skipped" || VORBEREITUNG.test(s.name)) continue;
                v -= t;
                const d = damals.get(s.name);
                const n = d && [...soll].find(([, x]) => x.run === d.run && x.echt === echt);
                const zaehlt = /^(success|failure)$/.test(s.conclusion) || (amDeckel && t >= deckel / 2);
                if (!n || !zaehlt || proben.get(n[0]).length >= JE_SCHRITT) continue;
                proben.get(n[0]).push(t);
                [kopf, gemessen] = [kopf || r.head_sha, gemessen + 1];
            }
            // die Vorbereitung nur am grünen Job
            const karte = String(job.runner_name || "?").split("-")[0];
            const vb = echt ? vorb.echt.get(karte) || vorb.echt.set(karte, []).get(karte) : vorb.sonst;
            if (job.conclusion === "success" && vb.length < 25) vb.push(v);
        }
    }
    const [schritte, ohne] = [{}, []];
    for (const [n, x] of soll) {
        const p = proben.get(n);
        if (p.length)
            schritte[n] = {
                s: Math.round(x.echt ? Math.min(...p) : (x.voll ? p90 : median)(p)),
                n: p.length,
                ...(x.echt ? { p90: Math.round(p90(p)), max: Math.round(Math.max(...p)) } : {}),
            };
        // EIN NEUER SCHRITT BEHÄLT DEN EINTRAG SEINES ZWEIGS (20.11., z633): ein Schritt, den noch kein gelandeter Lauf fuhr, trägt
        // die Zeit, die sein Zweig mitbringt — beim Neu-Messen bleibt sie stehen und heißt „geschaetzt", bis ein gelandeter Lauf
        // sie wiegt. Vorher blieb nur, wer das Wort schon trug: heilte der Zug (T) ALT, fielen die zwei Einträge von
        // w28-kern-sprossen-heil-2 aus der Tafel, und der Kandidat mit vier Abgaben fuhr an (T) UNGEMESSEN rot.
        else if (alt.schritte?.[n]) schritte[n] = { ...alt.schritte[n], geschaetzt: true };
        else ohne.push(n);
    }
    if (!gemessen || !Object.keys(schritte).length)
        throw new Error(
            `ROT: die API lieferte ${neueste.length} Läufe, ${gemessen} Messungen, ${Object.keys(schritte).length} Schritte — ${AUS} bleibt, wie sie ist`
        );
    const out = {
        quelle: "GitHub-API (s): je Schritt aus den letzten je_schritt Läufen mit Urteil auf integ-probe und main, deren Kopf auf main landete, im Puls der Median, voll der p90, echt mit p90 und max — scripts/ci-zeiten.cjs, gelesen von gate:ci-deckung",
        erzeugt: new Date().toISOString().slice(0, 10),
        kopf,
        je_schritt: JE_SCHRITT,
        vorbereitung_s: Math.round(median(vorb.sonst)),
        // je Karte ihr Median; eine Karte ohne grünen Lauf behält ihre Zahl (eine neue trägt sie geschätzt, Lehre z364)
        echt: { vorbereitung_s: Object.fromEntries(karten(jetzt).map((k) => [k, vorb.echt.get(k)?.length ? Math.round(median(vorb.echt.get(k))) : (alt.echt?.vorbereitung_s || {})[k]])) },
        schritte,
        // je Tor die Summe seiner Schritte — der Einlass der GPU-Probe weist damit ab, was kein Deckel je Probe hält
        skripte: skriptZeiten(jetzt, schritte, jsonLesen(path.join(root, "package.json")).scripts),
    };
    return { out, gelesen, ohne };
}

// DIE FRIST DES PULSES im Text von check.yml: timeout-minutes des Jobs puls = `pulsFristMin` der schwersten Puls-Gruppe im Plan
// (dieselbe Formel wie gate:ci-deckung (T) FRIST) — aus der gelandeten Tafel, nie von Hand (z810: die Hand-Zahl 15 riss am Zug)
function pulsFristIn(yml, planS) {
    const von = yml.indexOf("\n    puls:\n");
    if (von < 0) throw new Error(`${WORKFLOW}: kein Job puls`);
    const bis = von + 1 + yml.slice(von + 1).search(/\n {4}[\w-]+:\n|$/);
    let n = 0;
    const puls = yml.slice(von, bis).replace(/^( {8}timeout-minutes: )\d+$/m, (m, x) => (n++, x + pulsFristMin(planS)));
    if (n !== 1) throw new Error(`${WORKFLOW}: der Job puls trägt keine timeout-minutes-Zeile`);
    return yml.slice(0, von) + puls + yml.slice(bis);
}

// die Lage in check.yml: im Job voll je Schritt seine Gruppe, die Matrix und ihre Klassen; im Job echt je Schritt seine Frist
function verteile(jetzt, out) {
    const skripte = jsonLesen("package.json").scripts || {};
    const { schritte } = out;
    const z = (s) => schritte[s.name]?.s || 0;
    // DER PULS HÄLT SEINEN DECKEL SELBST (z212: die Mensch-Anatomie stieg mit w7-gesicht — jeder Haar-Stil an beiden Rändern
    // des Genoms ganz gegossen — von 21 auf 80 s Median, „puls 2/2" trug 2,6 min gegen den Deckel 2,0): trägt eine Puls-Gruppe
    // mit Mitfahrern samt Vorbereitung mehr als PULS_S (dieselbe Waage wie gate:ci-deckung (T)), wandert ihr schwerster
    // Schritt in die volle Stufe — dieselbe Messung, nur ihr Platz —, bis die Gruppe den Deckel hält; ein Schritt allein
    // bleibt (er ist der Puls). Der Schritt (sein `- name:` und die Zeilen tiefer) zieht hinter den letzten Gruppen-Schritt
    // von voll, die Verteilung unten gibt ihm seine Gruppe.
    const Z = ausDatei(path.join(root, WORKFLOW)).split("\n");
    const ende = (a) => {
        while (/^( {13,}\S|\s*$)/.test(Z[++a]));
        return a;
    };
    for (const g of jetzt.jobs.puls.strategy.matrix.gruppe) {
        const rest = jetzt.jobs.puls.steps.filter((s) => String(s.if).endsWith("== " + g)).sort((a, b) => z(b) - z(a));
        while (rest.length > 1 && ueber(rest.reduce((a, s) => a + z(s), out.vorbereitung_s), PULS_S)) {
            const n = rest.shift().name;
            const a = Z.indexOf("            - name: " + n);
            if (a < 0) throw new Error("keine Zeile im Puls: " + n);
            const teil = Z.splice(a, ende(a) - a);
            Z.splice(ende(Z.findLastIndex((x) => /matrix\.gruppe == \d+$/.test(x))), 0, ...teil);
            console.log(`  puls ${g} → voll: „${n}"`);
        }
    }
    let yml = Z.join("\n");
    jetzt = yaml.load(yml);
    // der Plan der schwersten Puls-Gruppe NACH dem Wandern (Vorbereitung + ihre Schritte — die Waage der Wand)
    const pulsPlan = Math.max(
        ...jetzt.jobs.puls.strategy.matrix.gruppe.map((g) =>
            jetzt.jobs.puls.steps
                .filter((s) => String(s.if).endsWith("== " + g))
                .reduce((a, s) => a + z(s), out.vorbereitung_s)
        )
    );
    yml = pulsFristIn(yml, pulsPlan);
    const alle = jetzt.jobs.voll.steps.filter((s) => s.name && s.run && schritte[s.name] && !VORBEREITUNG.test(s.name));
    const pt = (s) => /\bnpm run playtest\b(?!:)/.test(s.run);
    const packe = (gs, k) => {
        const last = Array.from({ length: k }, () => ({ s: out.vorbereitung_s, n: [] }));
        const lege = (g, s, vz = 1) => ((g.s += vz * z(s)), vz > 0 ? g.n.push(s) : g.n.splice(g.n.indexOf(s), 1));
        // die Teile EINES Skripts (`--teil=N`, jedes im Schritt) nie in einer Gruppe
        const darf = (g, s, ohne) =>
            !g.n.some((x) => x !== ohne && x.run.replace(/--teil=\d+/g, "") === s.run.replace(/--teil=\d+/g, ""));
        for (const s of [...gs].sort((x, y) => pt(y) - pt(x) || z(y) - z(x)))
            lege(
                pt(s)
                    ? last[0]
                    : last
                          .filter((x) => darf(x, s))
                          .reduce((m, x) => (x.s < m.s ? x : m), last.find((x) => darf(x, s)) || last[0]),
                s
            );
        // nachbessern: ein Zug (ein Schritt der schwersten Gruppe in eine andere, oder ein Tausch) senkt sie, solange einer da ist
        for (let zug = true; zug;) {
            const h = last.filter((x) => x.n.length > 1).sort((x, y) => y.s - x.s)[0];
            zug = null;
            for (const l of h ? last : [])
                for (const a of h.n)
                    for (const b of [null, ...l.n]) {
                        const [d, frei] = [
                            z(a) - (b ? z(b) : 0),
                            darf(l, a, b) && (!b || darf(h, b, a)) && !pt(a) && !(b && pt(b)),
                        ];
                        const neu = Math.max(h.s - d, l.s + d);
                        if (l !== h && d > 0 && frei && neu < (zug ? zug.neu : h.s)) zug = { l, a, b, neu };
                    }
            const zuege = zug ? [[h, zug.a, -1], [zug.l, zug.a, 1], ...(zug.b ? [[zug.l, zug.b, -1], [h, zug.b, 1]] : [])] : []; // prettier-ignore
            for (const [g, s, vz] of zuege) lege(g, s, vz);
        }
        return last;
    };
    // DIE VOLLE BATTERIE IST CPU (w27-swift-raus): ein Schritt mit Echt-Rezept zeichnete hier swiftshader — seine EINE Stelle ist
    // die Karte (Job echt), nie eine Gruppe; ein bedingter Schritt läuft als CPU (die Weiche urteilt zur Laufzeit). Die Gruppen-Zahl
    // hat EINE Quelle: die Plätze des Kontos ohne die Puls-Gruppen.
    const gpu = alle.filter((s) => klasseDesLaufs(s.run, skripte).klasse === "gpu");
    if (gpu.length)
        throw new Error(
            `ROT (K) SWIFTSHADER: ${gpu.map((s) => `„${s.name}"`).join(" · ")} startet ein Echt-Rezept in der vollen Batterie — die Stelle ist die Karte (check.yml echt)`
        );
    const frei = LAEUFER_PLAETZE - jetzt.jobs.puls.strategy.matrix.gruppe.length;
    const g0 = packe(alle, frei);
    const best = { max: Math.max(...g0.map((x) => (x.n.length > 1 ? x.s : 0))), g: g0 };
    const nr = new Map(best.g.flatMap((g, i) => g.n.map((s) => [s, i + 1])));
    const neu = jetzt.jobs.voll.steps
        .filter((s) => /matrix\.gruppe == \d+$/.test(String(s.if)))
        .map((s) => nr.get(s));
    const block = (job) => {
        const von = yml.indexOf(`\n    ${job}:\n`);
        return [von, von + 1 + yml.slice(von + 1).search(/\n {4}[\w-]+:\n|$/)];
    };
    let [von, bis] = block("voll");
    let zeile = 0;
    // die Frist der voll-Gruppen: 1,2 × die schwerste Gruppe im Plan ((T) FRIST) — aus der gelandeten Tafel, nie von Hand
    const vollFrist = Math.ceil((1.2 * Math.max(...best.g.map((g) => g.s))) / 60);
    const voll = yml
        .slice(von, bis)
        .replace(/(name: voll \$\{\{ matrix\.gruppe \}\}\/)\d+/, (m, x) => x + best.g.length)
        .replace(/^( {8}timeout-minutes: )\d+$/m, (m, x) => x + vollFrist)
        .replace(/^( +gruppe: )\[[\d, ]*\]/m, (m, x) => `${x}[${best.g.map((g, k) => k + 1).join(", ")}]`)
        // die Gruppen-Zeile samt WEITER (die Bedingung bleibt, die Nummer wandert)
        .replace(/^( +if: .*matrix\.gruppe == )(\d+)$/gm, (m, x, alt) => x + (neu[zeile++] || alt));
    if (von < 0 || zeile !== neu.length)
        throw new Error(`${WORKFLOW}: ${zeile} Gruppen-Zeilen im Job voll, ${neu.length} Schritte mit Gruppe`);
    yml = yml.slice(0, von) + voll + yml.slice(bis);
    // die Frist je gemessenem echt-Schritt (ein ungemessener behält seine)
    [von, bis] = block("echt");
    let fristen = 0;
    const echt = yml.slice(von, bis).replace(/^( +)- name: (.+)\n(?:\1  timeout-minutes: \d+\n)?/gm, (m, x, n) => {
        const s = schritte[n.replace(/^"(.*)"$/, "$1")];
        return s?.p90 ? (fristen++, `${x}- name: ${n}\n${x}  timeout-minutes: ${frist(s)}\n`) : m;
    });
    if (von >= 0) yml = yml.slice(0, von) + echt + yml.slice(bis);
    fs.writeFileSync(path.join(root, WORKFLOW), yml);
    console.log(
        `${WORKFLOW}: ${nr.size} Schritte in ${best.g.length} Voll-Gruppen, die schwerste mit Mitfahrern ${(best.max / 60).toFixed(1)} min, Frist ${vollFrist} min · Puls ${(pulsPlan / 60).toFixed(1)} min, Frist ${pulsFristMin(pulsPlan)} min · ${fristen} echt-Fristen — es wiegt npm run gate:ci-deckung`
    );
}

module.exports = { messe, pulsFristIn, skriptZeiten, schreibe };

// die Tafel auf der Platte: flache Objekte auf einer Zeile (je Schritt, je Tor, je Karte)
function schreibe(out) {
    const text = JSON.stringify(out, null, 2).replace(
        /([[{])\n\s+([^[\]{}]*?)\n\s+([\]}])/g,
        (m, a, x, b) => a + x.replace(/\n\s+/g, " ") + b
    );
    fs.writeFileSync(path.join(root, AUS), text + "\n");
}

if (require.main === module) {
    const token =
        process.env.GITHUB_TOKEN ||
        execSync("git credential fill", { input: "protocol=https\nhost=github.com\n\n" })
            .toString()
            .match(/^password=(.*)$/m)[1];
    hauptLauf(async () => {
        const jetzt = yaml.load(ausDatei(path.join(root, WORKFLOW)));
        const alt = fs.existsSync(path.join(root, AUS))
            ? jsonLesen(path.join(root, AUS))
            : {};
        // die Geschichte von main frisch: ein eben gelandeter Kopf zählt
        execSync('git fetch --quiet origin "+refs/heads/main:refs/remotes/origin/main"', { cwd: root, stdio: "pipe" });
        const { out, gelesen, ohne } = await messe(apiMit(API, token), jetzt, alt);
        schreibe(out);
        console.log(
            `${AUS}: ${Object.keys(out.schritte).length} Schritte, Vorbereitung ${out.vorbereitung_s} s (echt ${JSON.stringify(out.echt.vorbereitung_s)} s), ${gelesen} Läufe, Kopf ${out.kopf}`
        );
        if (ohne.length) console.log(`  ohne Messung (Eintrag mit „geschaetzt" nötig): ${ohne.join(" · ")}`);
        verteile(jetzt, out);
    });
}
