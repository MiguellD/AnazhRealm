"use strict";
// DIE FRAGE AN GIT IN EINEM PROZESS (werk 4, 7.12.; Schöpfer 6.12. „Kosten an der Änderung, nie an der Weltgröße“, 7.12. 04:10
// „werkzeuge geschärft und gut untereinander geteilt, einheitlich“; gemessen von werk 1 an der GTX: `gitDa` 1,2–2,7 s je Ruf im
// Teil-Klon m924 — der Prozess-Start, nie die Frage): EIN langlebiges `git cat-file --batch` je Klon beantwortet jede
// Existenz- und Kopf-Frage der Werkbank — kennst du den Namen, welche Kennung trägt er (`info <name>`). `<rev>:<pfad>` fragt nie den
// Blob selbst (im Teil-Klon blob:none fehlt er, `info` meldete „missing“ oder holte ihn): es liest den Baum des Ordners (`contents
// <rev>:<ordner>`, Bäume liegen immer im Klon) und nimmt die Kennung des Eintrags. Die Frage holt nie (GIT_NO_LAZY_FETCH: „unbekannt“
// ist die Wahrheit, das Holen gehört der Folge) und schreibt nie (GIT_OPTIONAL_LOCKS=0). Nach FRAGE.ruheMs ohne Frage endet der
// Prozess, und er tritt ab, sobald die Pflege die Packs umbaut (`repack`/`gc` schreibt `.tmp-<pid>-pack-*`, dann den multi-pack-index:
// unter Windows hielte er die alten Packs offen, und `repack -d` könnte sie nicht löschen) — die nächste Frage startet ihn neu, die
// Kosten an der Änderung; ein Holen (`tmp_pack_*`) lässt ihn stehen, git findet neue Packs selbst. Zwei Gesichter, EIN Kern:
// `gitFrage(cwd)` antwortet als Promise (der Wächter, kein Takt steht still); `gitFrageSync(cwd)` antwortet synchron über einen
// Worker mit demselben Kern (Atomics.wait, hart FRAGE.fristMs) — für die Rufer der Werkbank, die mitten im Gang fragen.
// Band: git-cat-file(1) „--batch: print object information and contents for each object provided on stdin“, „<object> SP missing
// LF“ — ein Prozess für beliebig viele Fragen, auf jedem git seit 1.6; Soll (Übergabe GTX 7.12.): das Auge des Wächters < 50 ms je Frage
const cp = require("child_process");

// DIE FÄHIGKEIT, NIE DIE VERSION (platz7, Schlange A30; GNU Autoconf 2.72, 2023: „test for features, not versions“ — 0 Versionsproben):
// `--batch-command` kam erst mit git 2.36 (2022), die OMEN trägt 2.30.1; `--batch` trägt jede Frage seit git 1.6 (2008). Bis hier wählte
// `git version` (Frist 10 s) den Weg und merkte jeden Fehlschlag als „neu“ — unter der Last von vier Machern riss die Frist, der Prozess
// startete `--batch-command` und die Studio-Tür starb 2 von 2 Zügen mit Ausgang 129. Jetzt fragt derselbe Kern auf JEDEM git über
// `--batch` („<object> LF“ → Kopf + Inhalt, „<object> SP missing LF“); `info` liest den Kopf und überspringt den Inhalt. Es gibt keine
// Wahl mehr, die reißen kann. Endet cat-file dennoch mit 129 (git kennt die Option nicht), ist das ein Bruch mit Täter in EINER Zeile.
const CAT_ART = "--batch";
const NERV_129 = (art, err) => `git-frage: NERV git cat-file ${art} endete 129 (git kennt die Option nicht, git-cat-file(1)) — Täter scripts/lib/git-frage.cjs kern · ${err}`; // prettier-ignore

// fristMs: hart je Frage an einem laufenden Prozess; startMs: die Frage, die Worker oder git erst startet (an der GTX unter Last
// gemessen > 10 s für Worker + git-Start, 7.12. — `spawnSync` wartete dort ohne Grenze)
// (fristMs: eine unbekannte Kennung lässt git das Pack-Verzeichnis neu lesen — an der GTX 7.12. 3 304 Packs, 13 214 Dateien: > 10 s unter Last)
const FRAGE = Object.freeze({ ruheMs: 150000, fristMs: 60000, startMs: 120000 });
const fs = require("fs");
const path = require("path");
// das gemeinsame git-Verzeichnis eines Baums ohne git-Ruf: `.git` als Ordner, sonst `gitdir:` und dessen `commondir` — null, wo keins
function gemeinVon(cwd) {
    for (let d = path.resolve(cwd); ; d = path.dirname(d)) {
        const g = path.join(d, ".git");
        try {
            const st = fs.statSync(g);
            if (st.isDirectory()) return g;
            const gd = path.resolve(d, /^gitdir:s*(.+)$/m.exec(fs.readFileSync(g, "utf8"))[1].trim());
            try {
                return path.resolve(gd, fs.readFileSync(path.join(gd, "commondir"), "utf8").trim());
            } catch {
                return gd;
            }
        } catch {
            /* weiter oben */
        }
        if (path.dirname(d) === d) return null;
    }
}

// rein: die Einträge eines rohen git-Baums („<mode> SP <name> NUL <kennung binär>“) → Map name → { mode, kennung }
function baumEintraege(buf, kennungB = 20) {
    const m = new Map();
    let i = 0;
    while (i < buf.length) {
        const sp = buf.indexOf(0x20, i);
        const nul = buf.indexOf(0, sp + 1);
        if (sp < 0 || nul < 0 || nul + 1 + kennungB > buf.length) throw new Error(`git-frage: der Baum bricht bei Byte ${i} von ${buf.length}`);
        m.set(buf.toString("utf8", sp + 1, nul), { mode: buf.toString("latin1", i, sp), kennung: buf.toString("hex", nul + 1, nul + 1 + kennungB) });
        i = nul + 1 + kennungB;
    }
    return m;
}
// rein: `<rev>:<pfad>` → { baum, name } (der Baum des Ordners und der Eintrag darin), sonst null (eine Kennung, ein Ref, `X^{commit}`)
// — `:<pfad>` (der Index) und `:<n>:<pfad>` bleiben bei `info`
function pfadFrage(name) {
    const m = /^([^:]+):(.+)$/.exec(name);
    if (!m) return null;
    const teile = m[2].split("/").filter(Boolean);
    if (!teile.length) return null;
    const blatt = teile.pop();
    return { baum: teile.length ? `${m[1]}:${teile.join("/")}` : `${m[1]}^{tree}`, name: blatt };
}

// DER KERN: ein Prozess, eine Reihe offener Fragen in der Reihenfolge des Schreibens, der Leser trennt die Antworten am Kopf
function kern(cwd, starte = () => cp.spawn("git", ["cat-file", CAT_ART], { cwd, windowsHide: true, stdio: ["pipe", "pipe", "pipe"], env: { ...process.env, GIT_NO_LAZY_FETCH: "1", GIT_OPTIONAL_LOCKS: "0" } })) { // prettier-ignore
    let p = null, puffer = Buffer.alloc(0), ruhe = null, kennungB = 20; // prettier-ignore
    const reihe = [];
    const stats = { prozesse: 0, fragen: 0, abgetreten: 0, ersteMs: null, tod129: 0, neu129: 0, art: null };
    let abtreten = false, packWache = null, neuGenommen = false; // prettier-ignore
    const offenZu = new Set(); // je gestarteter Prozess sein Ende
    const ende = (fehler) => {
        const alt = p;
        p = null;
        abtreten = false;
        puffer = Buffer.alloc(0);
        for (const q of reihe.splice(0)) q.nein(fehler || new Error("git-frage: der Prozess endete"));
        try {
            if (alt) (alt.ref(), alt.stdin.end()); // gehalten bis zu seinem Ende — git endet am Ende der Eingabe
        } catch {
            /* schon zu */
        }
    };
    // gehalten nur, solange eine Frage offen ist: ein ruhender Kern hält keinen Rufer am Leben
    const halte = (ja) => {
        if (p) for (const s of [p, p.stdout, p.stderr, p.stdin]) if (s && typeof s[ja ? "ref" : "unref"] === "function") s[ja ? "ref" : "unref"](); // prettier-ignore
    };
    const lies = () => {
        while (reihe.length) {
            const nl = puffer.indexOf(0x0a);
            if (nl < 0) return;
            const kopf = puffer.toString("utf8", 0, nl);
            const q = reihe[0];
            if (/ (missing|ambiguous|excluded)$/.test(kopf)) {
                puffer = puffer.subarray(nl + 1);
                reihe.shift();
                neuGenommen = false;
                q.ja(null);
                continue;
            }
            const m = /^([0-9a-f]{40,64}) (\w+) (\d+)$/.exec(kopf);
            if (!m) return ende(new Error(`git-frage: unlesbare Antwort „${kopf.slice(0, 120)}“ auf ${q.cmd} ${q.name}`));
            kennungB = m[1].length / 2;
            const n = +m[3];
            if (puffer.length < nl + 1 + n + 1) return; // der Inhalt ist noch unterwegs
            const inhalt = Buffer.from(puffer.subarray(nl + 1, nl + 1 + n));
            puffer = puffer.subarray(nl + 1 + n + 1);
            reihe.shift();
            neuGenommen = false; // eine Antwort kam: der nächste Tod hat wieder seinen einen Neustart
            q.ja(q.cmd === "info" ? { kennung: m[1], art: m[2], groesse: n } : { kennung: m[1], art: m[2], groesse: n, inhalt });
        }
    };
    const prozess = () => {
        if (p) return p;
        p = starte();
        const tStart = Date.now();
        p.stdout.once("data", () => stats.ersteMs === null && (stats.ersteMs = Date.now() - tStart));
        const zu = new Promise((ja) => p.once("exit", ja).once("error", ja));
        offenZu.add(zu);
        zu.then(() => offenZu.delete(zu));
        stats.prozesse++;
        stats.art = ((p.spawnargs || []).find((a) => /^--batch/.test(a))) || null;
        const ich = p;
        p.stdout.on("data", (d) => {
            if (ich !== p) return;
            puffer = puffer.length ? Buffer.concat([puffer, d]) : d;
            lies();
        });
        let err = "";
        p.stderr.on("data", (d) => (err = (err + d).slice(-400)));
        p.on("error", (e) => ich === p && ende(e));
        p.on("exit", (c) => {
            if (ich !== p) return;
            if (c === 129) stats.tod129++;
            // 129 kann ein SIGHUP der Last sein (128+1, POSIX wait(2)): EINMAL neu, die offenen Fragen in ihrer Reihe; ein zweites 129 ist der Bruch
            if (c === 129 && reihe.length && !neuGenommen) return neuStarten(err.trim());
            ende(new Error(c === 129 ? NERV_129(stats.art, err.trim()) : `git-frage: git cat-file endete (${c}) ${err.trim()}`)); // prettier-ignore
        });
        p.stdin.on("error", () => {});
        // DIE PACKS ÄNDERN SICH: der laufende Prozess tritt ab, sobald seine offenen Fragen beantwortet sind
        if (!packWache) {
            const gem = gemeinVon(cwd);
            try {
                packWache = gem && fs.watch(path.join(gem, "objects", "pack"), (_, f) => {
                    if (!p || (f && !/^\.tmp-|multi-pack-index/.test(String(f)))) return;
                    stats.abgetreten++;
                    if (reihe.length) abtreten = true;
                    else ende();
                });
                if (packWache && packWache.unref) packWache.unref();
            } catch {
                packWache = null; // ohne Wache tritt er nach FRAGE.ruheMs ab
            }
        }
        return p;
    };
    const neuStarten = (grund) => {
        neuGenommen = true;
        stats.neu129++;
        const offen = reihe.splice(0);
        p = null;
        puffer = Buffer.alloc(0);
        process.stderr.write(`git-frage: git cat-file ${stats.art} endete 129 mit ${offen.length} offenen Fragen — EINMAL neu über ${CAT_ART} · Täter scripts/lib/git-frage.cjs kern · ${grund.split(/\r?\n/)[0]}\n`); // prettier-ignore
        const pr = prozess();
        reihe.push(...offen);
        halte(true);
        for (const q of offen) pr.stdin.write(`${q.name}\n`);
    };
    const frage = (cmd, name) =>
        new Promise((ja, nein) => {
            if (/[\n\r]/.test(name) || !name) return nein(new Error(`git-frage: kein Name „${name}“`));
            clearTimeout(ruhe);
            const pr = prozess();
            stats.fragen++;
            reihe.push({ cmd, name, ja, nein });
            halte(true);
            pr.stdin.write(`${name}\n`);
        }).finally(() => {
            if (reihe.length) return;
            if (abtreten) return ende();
            halte(false);
            clearTimeout(ruhe);
            ruhe = setTimeout(() => ende(), FRAGE.ruheMs);
            if (ruhe.unref) ruhe.unref();
        });
    // die Kennung eines Namens oder null (unbekannt) — `<rev>:<pfad>` über den Baum seines Ordners, nie über den Blob
    const kennung = async (name) => {
        name = String(name);
        const pf = pfadFrage(name);
        if (!pf) return ((await frage("info", name)) || {}).kennung || null;
        const b = await frage("contents", pf.baum);
        if (!b || b.art !== "tree") return null;
        const e = baumEintraege(b.inhalt, kennungB).get(pf.name);
        return e ? e.kennung : null;
    };
    // `ende` gibt das Ende jedes gestarteten Prozesses zurück (ein Baum, den er hielt, ist danach frei)
    return { kennung, frage, laeuft: () => !!p, ende: () => (ende(), packWache && packWache.close(), (packWache = null), Promise.all([...offenZu])), stats };
}

// DAS ASYNCHRONE GESICHT (je Klon EIN Kern im Prozess)
const kerne = new Map();
function gitFrage(cwd) {
    const k = require("path").resolve(cwd);
    return kerne.get(k) || kerne.set(k, kern(k)).get(k);
}
// der Kern eines Klons tritt ab (ein Wegwerf-Klon, den sein Selbsttest löscht): das Ende seines Prozesses
const gitFrageAus = (cwd) => {
    const k = require("path").resolve(cwd);
    const K = kerne.get(k);
    kerne.delete(k);
    return K ? K.ende() : Promise.resolve();
};

// DAS SYNCHRONE GESICHT: ein Worker hält den Kern, der Rufer wartet an einem geteilten Wort (Atomics.wait) und liest die Antwort vom
// Port (receiveMessageOnPort) — eine Frage kostet den Weg durch die Pfeife, nie einen Prozess
const syncKerne = new Map();
function gitFrageSync(cwd) {
    const k = require("path").resolve(cwd);
    if (syncKerne.has(k)) return syncKerne.get(k);
    const { Worker, MessageChannel, receiveMessageOnPort } = require("worker_threads");
    const { port1, port2 } = new MessageChannel();
    const w = new Worker(__filename, { workerData: { gitFrageCwd: k, port: port2 }, transferList: [port2] });
    w.unref();
    port1.unref();
    const wort = new Int32Array(new SharedArrayBuffer(4));
    let nr = 0, warm = false; // prettier-ignore
    // das Wort: 0 wartet · 2 der Worker startet git (kalt) · 1 eine Antwort liegt am Port; eine verspätete Antwort einer früheren Frage
    // wird überlesen (ihre Nummer ist nicht die eigene)
    const warte = (id, name) => {
        const t0 = Date.now();
        for (;;) {
            let a;
            while ((a = receiveMessageOnPort(port1))) if (a.message.id === id) return (warm = true), a.message;
            const kalt = !warm || Atomics.load(wort, 0) === 2;
            const frist = kalt ? FRAGE.startMs : FRAGE.fristMs;
            if (Date.now() - t0 >= frist) throw new Error(`git-frage: ${name} ohne Antwort binnen ${frist} ms (${kalt ? "Start von Worker und git" : "am laufenden Prozess"})`); // prettier-ignore
            const v = Atomics.load(wort, 0);
            if (v === 1) Atomics.store(wort, 0, 0);
            else Atomics.wait(wort, 0, v, Math.min(1000, frist - (Date.now() - t0)));
        }
    };
    const frag = (name, was) => {
        Atomics.store(wort, 0, 0);
        const id = ++nr;
        port1.postMessage({ id, name: String(name), wort, was });
        const a = warte(id, name);
        if (a.fehler) throw new Error(a.fehler);
        return a;
    };
    const kennung = (name) => frag(name).kennung;
    // DER INHALT EINES OBJEKTS (platz8, Schlange A21): ein Blob nach Kennung oder `<rev>:<pfad>` als Buffer, null wenn git ihn nicht kennt
    // — derselbe Prozess wie die Kennung; bis hier kostete jeder Text vor der Tür einen `git show`/`git diff` (OMEN 10.12.: ≈ 1 s je Prozess)
    const inhalt = (name) => {
        const a = frag(name, "inhalt");
        return a.inhalt ? Buffer.from(a.inhalt.buffer, a.inhalt.byteOffset, a.inhalt.byteLength) : null;
    };
    // `aus`: der Kern tritt ab und sein Prozess ist beendet, wenn der Ruf zurückkehrt (ein Wegwerf-Klon, den sein Selbsttest löscht)
    const aus = () => {
        syncKerne.delete(k);
        Atomics.store(wort, 0, 0);
        const id = ++nr;
        port1.postMessage({ id, aus: true, wort });
        warte(id, "(aus)");
        w.terminate();
    };
    const S = { kennung, inhalt, da: (name) => kennung(name) !== null, commit: (name) => kennung(`${name}^{commit}`), aus };
    syncKerne.set(k, S);
    return S;
}

// der Worker des synchronen Gesichts
const wt = (() => {
    try {
        return require("worker_threads");
    } catch {
        return {};
    }
})();
if (!wt.isMainThread && wt.workerData && wt.workerData.gitFrageCwd) {
    const K = kern(wt.workerData.gitFrageCwd);
    const port = wt.workerData.port;
    port.on("message", ({ id, name, wort, aus, was }) => {
        const fertig = () => (Atomics.store(wort, 0, 1), Atomics.notify(wort, 0));
        if (aus) return void K.ende().finally(() => (port.postMessage({ id }), fertig()));
        if (!K.laeuft()) (Atomics.store(wort, 0, 2), Atomics.notify(wort, 0)); // kalt: git startet erst
        if (was === "inhalt")
            return void K.frage("contents", name).then(
                (b) => port.postMessage({ id, inhalt: b && b.art === "blob" ? new Uint8Array(b.inhalt) : null }),
                (e) => port.postMessage({ id, fehler: String((e && e.message) || e) })
            ).finally(fertig); // prettier-ignore
        K.kennung(name).then(
            (kennung) => port.postMessage({ id, kennung }),
            (e) => port.postMessage({ id, fehler: String((e && e.message) || e) })
        ).finally(fertig); // prettier-ignore
    });
}

// DER SELBSTTEST (Fall und Mutante, an DIESEM Klon): Kopf, Commit, Pfad und Unbekanntes antworten wie `git rev-parse` — der Pfad, ohne
// den Blob zu fragen; ein erfundener Kopf holt nie; N Fragen kosten EINEN Prozess; die Mutante „ein Prozess je Frage“ (der alte
// `gitDa`-Weg) fällt am Zähler. Die Zeile nennt ms je Frage alt ↔ neu unter derselben Bedingung
async function selbsttest(cwd, n = 8) {
    const f = [];
    const rp = (name) => {
        const g = cp.spawnSync("git", ["rev-parse", "-q", "--verify", name], { cwd, encoding: "utf8", windowsHide: true, env: { ...process.env, GIT_NO_LAZY_FETCH: "1" } }); // prettier-ignore
        return g.status === 0 ? g.stdout.trim() : null;
    };
    const namen = ["HEAD", "HEAD^{commit}", "HEAD:scripts/werkbank.cjs", "HEAD:scripts/lib/git-frage.cjs", "HEAD:package.json", "HEAD:scripts", "HEAD:gibt/es/nicht.js", "0123456789abcdef0123456789abcdef01234567^{commit}"]; // prettier-ignore
    const t0 = Date.now();
    const alt = namen.slice(0, n).map(rp);
    const msAlt = (Date.now() - t0) / Math.min(n, namen.length);
    const K = kern(cwd);
    const t1 = Date.now();
    const neu = [];
    for (const x of namen.slice(0, n)) neu.push(await K.kennung(x));
    const msErste = K.stats.ersteMs;
    const msNeu = (Date.now() - t1) / Math.min(n, namen.length);
    const t2 = Date.now();
    for (const x of namen.slice(0, n)) await K.kennung(x);
    const msWarm = (Date.now() - t2) / Math.min(n, namen.length);
    namen.slice(0, n).forEach((x, i) => alt[i] !== neu[i] && f.push(`${x}: git-frage ${neu[i]} ≠ rev-parse ${alt[i]}`));
    if (K.stats.prozesse !== 1) f.push(`${2 * Math.min(n, namen.length)} Fragen kosteten ${K.stats.prozesse} Prozesse statt 1`);
    // die Mutante: ein Kern, der je Frage neu startet (der alte Weg) — der Zähler muss sie sehen
    let starts = 0;
    const M = kern(cwd, () => (starts++, cp.spawn("git", ["cat-file", CAT_ART], { cwd, windowsHide: true, env: { ...process.env, GIT_NO_LAZY_FETCH: "1" } }))); // prettier-ignore
    for (const x of namen.slice(0, 2)) (await M.kennung(x), M.ende());
    if (M.stats.prozesse !== 2 || starts !== 2) f.push(`Mutante „Prozess je Frage“ nicht gezählt (${M.stats.prozesse})`);
    // A30 — DIE FÄHIGKEIT, NIE DIE VERSION, vier Fälle: (1) neues git: der Kern startet `--batch` (oben antwortete er wie rev-parse);
    // (2) die Frist von `git version` reißt (die Last der OMEN, 11.12.): ein Kern, dessen `git version` wirft, fragt sie nie und
    // antwortet richtig; (3) altes git: ein cat-file, das die Option nicht kennt, endet 129 — die Frage scheitert laut mit Täter in
    // einer Zeile (die Mutante „--batch-command auf git 2.30“, an jedem git nachgestellt über eine unbekannte Option)
    if (K.stats.art !== CAT_ART) f.push(`neues git: der Kern startete ${K.stats.art} statt ${CAT_ART}`);
    const exAlt = cp.execFileSync;
    let versionen = 0;
    cp.execFileSync = (...a) => (/^git/.test(a[0]) && (a[1] || [])[0] === "version" ? (versionen++, (() => { throw Object.assign(new Error("spawnSync git ETIMEDOUT"), { code: "ETIMEDOUT" }); })()) : exAlt(...a)); // prettier-ignore
    const V = kern(cwd);
    try {
        if ((await V.kennung("HEAD")) !== alt[0] || versionen !== 0 || V.stats.art !== CAT_ART) f.push(`Frist gerissen: ${versionen} Rufe von git version, Weg ${V.stats.art}`); // prettier-ignore
    } catch (e) {
        f.push(`Frist gerissen: die Frage starb (${String(e.message).slice(0, 120)})`);
    } finally {
        cp.execFileSync = exAlt;
        V.ende();
    }
    // (3) stirbt auch der eine Neustart mit 129, ist es der Bruch; (4) stirbt ein gestarteter Prozess EINMAL mit 129 (SIGHUP der Last),
    // geht er einmal neu über `--batch`, die offene Frage antwortet richtig und EINE Zeile nennt den Neustart
    const zeilen = [];
    const errAlt = process.stderr.write;
    process.stderr.write = (s, ...r) => (/EINMAL neu/.test(String(s)) ? (zeilen.push(String(s)), true) : errAlt.call(process.stderr, s, ...r)); // prettier-ignore
    const mutant = () => cp.spawn("git", ["cat-file", "--batch-command-a30-mutante"], { cwd, windowsHide: true });
    const A = kern(cwd, mutant);
    let tod = "";
    try {
        await A.kennung("HEAD");
    } catch (e) {
        tod = String(e.message);
    }
    await A.ende();
    if (A.stats.tod129 !== 2 || A.stats.neu129 !== 1 || !/NERV .* endete 129 .*Täter scripts\/lib\/git-frage\.cjs/.test(tod) || /\n/.test(tod.split(" · ")[0])) f.push(`altes git: Ausgang 129 nach dem einen Neustart nicht als Bruch mit Täter genannt (Tod ${A.stats.tod129}, neu ${A.stats.neu129}: ${tod.slice(0, 120)})`); // prettier-ignore
    let startsN = 0;
    const N = kern(cwd, () => (startsN++ ? cp.spawn("git", ["cat-file", CAT_ART], { cwd, windowsHide: true }) : mutant()));
    let neuKennung = null;
    try {
        neuKennung = await N.kennung("HEAD");
    } catch (e) {
        neuKennung = `starb: ${String(e.message).slice(0, 120)}`;
    } finally {
        process.stderr.write = errAlt;
        await N.ende();
    }
    if (neuKennung !== alt[0] || N.stats.neu129 !== 1 || N.stats.tod129 !== 1 || N.stats.art !== CAT_ART) f.push(`Tod 129 einmal: kein Neustart über ${CAT_ART} (${neuKennung}, neu ${N.stats.neu129}, Weg ${N.stats.art})`); // prettier-ignore
    if (zeilen.length !== 2 || zeilen.some((z) => (z.match(/\n/g) || []).length !== 1 || !/Täter scripts\/lib\/git-frage\.cjs/.test(z))) f.push(`Tod 129 einmal: ${zeilen.length} Zeilen statt je Neustart einer mit Täter`); // prettier-ignore
    const faelle = { versionen, tod129: A.stats.tod129, neu129: N.stats.neu129, art: K.stats.art };
    const S = gitFrageSync(cwd);
    if (S.kennung("HEAD:scripts/werkbank.cjs") !== alt[2]) f.push("das synchrone Gesicht antwortet anders als rev-parse");
    if (S.da("0123456789abcdef0123456789abcdef01234567^{commit}")) f.push("das synchrone Gesicht kennt einen erfundenen Kopf");
    const pj = cp.spawnSync("git", ["show", "HEAD:package.json"], { cwd, windowsHide: true }).stdout; // prettier-ignore
    if (!pj || !pj.equals(S.inhalt("HEAD:package.json") || Buffer.alloc(0)) || !pj.equals(S.inhalt(alt[4]) || Buffer.alloc(0))) f.push("der Inhalt des synchronen Gesichts ≠ git show (Pfad oder Kennung)"); // prettier-ignore
    if (S.inhalt("HEAD:gibt/es/nicht.js") !== null || S.inhalt("HEAD:scripts") !== null) f.push("der Inhalt nennt ein Unbekanntes oder einen Baum");
    if (JSON.stringify(pfadFrage("a:b/c.js")) !== '{"baum":"a:b","name":"c.js"}' || JSON.stringify(pfadFrage("HEAD:x")) !== '{"baum":"HEAD^{tree}","name":"x"}' || pfadFrage("HEAD^{commit}") !== null || pfadFrage(":x") !== null) f.push("pfadFrage"); // prettier-ignore
    K.ende();
    M.ende();
    // DIE ANTWORT IST FRISCH (ein Wegwerf-Klon): nach einem Commit, einem umgestellten Ref, gepackten Refs und einem Repack nennt derselbe
    // Kern den neuen Stand — `lande` fragt HEAD vor und nach dem Rebase im selben Prozess; der Repack lässt ihn abtreten
    const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "git-frage-"));
    const g = (...a) => cp.execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-C", tmp, ...a], { encoding: "utf8", windowsHide: true, stdio: ["ignore", "pipe", "pipe"] }).trim(); // prettier-ignore
    const F = kern(tmp);
    try {
        g("init", "-q");
        fs.writeFileSync(path.join(tmp, "a.txt"), "a\n");
        g("add", "-A");
        g("commit", "-q", "-m", "c0");
        const c0 = g("rev-parse", "HEAD");
        if ((await F.kennung("HEAD")) !== c0) f.push("frisch: HEAD nach c0");
        fs.writeFileSync(path.join(tmp, "a.txt"), "b\n");
        g("commit", "-q", "-am", "c1");
        const c1 = g("rev-parse", "HEAD");
        if ((await F.kennung("HEAD")) !== c1) f.push("frisch: derselbe Kern nennt nach einem Commit den alten HEAD");
        if ((await F.kennung("HEAD:a.txt")) !== g("rev-parse", "HEAD:a.txt")) f.push("frisch: der Pfad nach dem Commit");
        g("update-ref", "refs/heads/x", c0);
        if ((await F.kennung("x")) !== c0) f.push("frisch: ein neues Ref");
        g("pack-refs", "--all");
        g("update-ref", "refs/heads/x", c1);
        if ((await F.kennung("x")) !== c1) f.push("frisch: ein Ref nach pack-refs");
        g("repack", "-a", "-d", "-q");
        await new Promise((ja) => setTimeout(ja, 300));
        if ((await F.kennung("x^{commit}")) !== c1) f.push("frisch: nach dem Repack");
        if (!F.stats.abgetreten) f.push("der Repack ließ den Prozess nicht abtreten (unter Windows hielte er die alten Packs)");
    } catch (e) {
        f.push(`der Wegwerf-Klon fiel: ${String(e.message).split("\n")[0]}`);
    } finally {
        await F.ende();
        try {
            fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
        } catch (e) {
            f.push(`der Wegwerf-Klon bleibt gehalten: ${e.code}`);
        }
    }
    return { f, msAlt: +msAlt.toFixed(1), msNeu: +msNeu.toFixed(1), msWarm: +msWarm.toFixed(2), msErste, faelle };
}

module.exports = { FRAGE, gitFrage, gitFrageAus, gitFrageSync, gemeinVon, baumEintraege, pfadFrage, selbsttest };

if (require.main === module && process.argv.includes("--selftest"))
    selbsttest(process.cwd()).then((r) => {
        console.log(`git-frage: ms je Frage — ein Prozess je Frage ${r.msAlt} · EIN Prozess kalt ${r.msNeu} (die erste ${r.msErste}) · warm ${r.msWarm}`);
        console.log(`git-frage A30: Weg ${r.faelle.art} auf jedem git · Rufe von git version ${r.faelle.versionen} · Tod 129 der Mutante als Bruch nach ${r.faelle.tod129} Toden · einmal 129, neu über ${r.faelle.art} ${r.faelle.neu129}`); // prettier-ignore
        if (r.f.length) (console.log("ROT: " + r.f.join(" | ")), (process.exitCode = 1));
        else console.log("GRÜN");
    });
