// DIE TAFEL-AKTE AUS DEM NERV (Hebel 1, Koordinator 4.12. 12:36: „die Buchung folgt dem Nerv, für JEDE Leiter, in EINEM Schnitt“).
// Leser: scripts/werkbank.cjs `folge --tafel <pm-baum> --geraet <klasse>`.
//
// Bis hier buchte die Karte 2 eine Sprosse nur über eine Station je Sprosse (eine Probe, die das Gesetz von außen nachmisst), eine
// Abbildung ihrer Wörter auf das Gesetz und eine Sammel-Preis-Fahrt: je Buchung Geräte-Minuten, und von 253 Leitern konnten sich 3
// so buchen. Das Gesetz kennt seine Zahl ohnehin (`_sprosse`, stamm/dienst.js) und die offene Welt jedes Geräts steht. Jetzt schreibt
// die Folge die Akte SELBST, sobald an ihrem Kopf die nächste Sprosse einer Leiter (n = heute + 1 im Buch) GRÜN steht:
//   · der Kopf ist sauber (keine ungebuchte Datei der Seite im Baum) und liegt auf origin/welt oder origin/main — `gelandet` sagt, ob
//     er schon im main liegt (gebucht wird erst dann, `tafel-buch` auf punkte-maschine; die Landung holt ihn nach, kein zweites Messen);
//   · DAS WORT DES BUCHS (AnazhRealm.SPROSSE_RICHTER): die Zeile trägt den Hash des Felds `richter` der Sprosse, gegen das ihr Gesetz
//     geschrieben ist; fehlt er oder weicht er vom Buch am origin ab, steht keine Akte — der Grund beim Namen;
//   · der Preis kommt aus DERSELBEN stehenden Welt (`punkte.cjs welt-preis`: Ruhe-Tor vor und nach, Einlauf, Bilder wie der
//     Preis-Lauf), ohne eigene Fahrt; hält ein Tor nicht, trägt die Akte `preis: { fehlt }` beim Grund, nie eine schwache Zahl.
// Die Akte geht als Commit auf punkte-maschine nach vision/richter/welt/ (git-Plumbing in einem Wegwerf-Index: kein Arbeitsbaum wird
// berührt; abgewiesen → fetch und neu, nie force). Form: vision/richter/welt/mensch.netz.gestalt.1.faf40bc7-radeon.json.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");

const TAFEL = Object.freeze({ zweig: "punkte-maschine", karte: "vision/meisterkarte-2.json", dir: "vision/richter/welt", klassen: ["radeon", "gtx"] });

// der Hash des Worts im Buch (12 Zeichen sha256 über den Text des Felds `richter`, UTF-8) — dieselbe Rechnung wie SPROSSE_RICHTER
const richterHash = (text) => crypto.createHash("sha256").update(String(text), "utf8").digest("hex").slice(0, 12);

// das Buch (die Karte 2 als JSON): leiter → { heute, richter: { n: Text } }
function buchAus(karte) {
    const b = new Map();
    for (const g of (karte && karte.gruppen) || [])
        for (const k of g.kriterien || []) b.set(k.id, { heute: Number(k.heute) || 0, richter: Object.fromEntries((k.sprossen || []).map((s) => [s.nr, s.richter])) });
    return b;
}

// DIE KANDIDATEN (rein): je Sprosse des Stands (`_sprossenStand` wie `werkbank karte`: { id, masse, rot, wo, richter, seitS, akt })
// die Akte, wenn sie GRÜN ist und die nächste ihrer Leiter, und ihr Gesetz das Wort des Buchs trägt; sonst beim Namen in `nicht`
// (eine ROTE Sprosse und eine, die nicht die nächste ist, schweigen — sie sind keine Akte und kein Fehler).
// o = { sprossen, buch, kopf, gelandet, geraet, port, ort, datum }
function kandidaten(o) {
    const akten = [], nicht = [];
    for (const s of o.sprossen || []) {
        const m = /^(.+) S(\d+)$/.exec(String(s.id || ""));
        if (!m || (s.rot && s.rot.length)) continue;
        const [leiter, n] = [m[1], Number(m[2])], B = o.buch.get(leiter);
        if (!B) {
            nicht.push({ id: s.id, grund: "die Leiter steht nicht im Buch (" + TAFEL.karte + ")" });
            continue;
        }
        if (n !== B.heute + 1) continue;
        const wort = B.richter[n];
        if (!s.richter) {
            nicht.push({ id: s.id, grund: "die Gesetz-Zeile nennt das Wort des Buchs nicht (AnazhRealm.SPROSSE_RICHTER, stamm/dienst.js) — Buch: „" + wort + "“" });
            continue;
        }
        if (s.richter !== richterHash(wort)) {
            nicht.push({ id: s.id, grund: "das Buch änderte sich: das Gesetz misst das Wort " + s.richter + ", im Buch steht " + richterHash(wort) + " „" + wort + "“" });
            continue;
        }
        const k8 = String(o.kopf).slice(0, 8);
        const zahl = (x) => (x.wert === null ? "ohne Zahl" : x.wert);
        const akte = {
            leiter,
            sprosse: n,
            sha: o.kopf,
            gelandet: !!o.gelandet,
            datum: o.datum,
            welt: { stehend: true, port: o.port, geraet: o.geraet, ort: s.wo || o.ort || null },
            tafel: {
                masse: Object.fromEntries(s.masse.map((x) => [x.wort, x.wert])),
                soll: s.masse.map((x) => ({ wort: x.wort, richtung: x.richtung, soll: x.soll })),
                richter: s.richter,
                zeile: "GRÜN " + s.id + ": " + s.masse.map((x) => x.wort + " " + zahl(x) + " (" + x.richtung + " " + x.soll + ")").join(" · ") + (s.wo ? " · am Ort " + s.wo : "") + " · so seit " + s.seitS + " s" + (s.akt ? " · Akt " + s.akt.nr + " " + s.akt.autor : ""), // prettier-ignore
                quelle: "werkbank folge --tafel (Gesetz-Zeile `_sprosse` der stehenden Welt)",
            },
            preis: null,
        };
        akten.push({ id: s.id, datei: leiter + "." + n + "." + k8 + "-" + o.geraet + ".json", akte });
    }
    return { akten, nicht };
}

// DER SCHUB (git-Plumbing): die Akten als EIN Commit auf origin/<zweig> unter dir/, in einem Wegwerf-Index — kein Arbeitsbaum, kein
// Zweig des Baums wird berührt. Eine Akte, die der Zweig schon trägt, fährt nicht noch einmal. Abgewiesen: fetch und neu (höchstens
// `versuche`), nie force. git(arg, env) → { status, stdout, stderr }. → { commit, neu: [datei] } | { nichts } | { fehler }
function schiebe(git, akten, o = {}) {
    const zweig = o.zweig || TAFEL.zweig, dir = o.dir || TAFEL.dir, fern = o.fern || "origin";
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tafel-akte-"));
    const env = { GIT_INDEX_FILE: path.join(tmp, "index") };
    const zeile = (r) => String(r.stderr || r.stdout || "").trim().split("\n")[0].slice(0, 200);
    try {
        for (let v = 0; v < (o.versuche || 3); v++) {
            const f = git(["fetch", "-q", fern, zweig]);
            if (f.status !== 0) return { fehler: "git fetch " + fern + " " + zweig + ": " + zeile(f) };
            const basis = git(["rev-parse", "FETCH_HEAD"]).stdout.trim();
            const neu = akten.filter((a) => git(["cat-file", "-e", basis + ":" + dir + "/" + a.datei]).status !== 0);
            if (!neu.length) return { nichts: true };
            const lies = git(["read-tree", basis], env);
            if (lies.status !== 0) return { fehler: "git read-tree: " + zeile(lies) };
            for (const a of neu) {
                const d = path.join(tmp, a.datei);
                fs.writeFileSync(d, JSON.stringify(a.akte, null, 1) + "\n");
                const blob = git(["hash-object", "-w", d]);
                if (blob.status !== 0) return { fehler: "git hash-object: " + zeile(blob) };
                const u = git(["update-index", "--add", "--cacheinfo", "100644," + blob.stdout.trim() + "," + dir + "/" + a.datei], env);
                if (u.status !== 0) return { fehler: "git update-index: " + zeile(u) };
            }
            const baum = git(["write-tree"], env);
            if (baum.status !== 0) return { fehler: "git write-tree: " + zeile(baum) };
            const nachricht = o.nachricht || "tafel: " + neu.map((a) => a.id).join(" · ");
            const c = git(["commit-tree", baum.stdout.trim(), "-p", basis, "-m", nachricht]);
            if (c.status !== 0) return { fehler: "git commit-tree: " + zeile(c) };
            const p = git(["push", "-q", fern, c.stdout.trim() + ":refs/heads/" + zweig]);
            if (p.status === 0) return { commit: c.stdout.trim(), neu: neu.map((a) => a.datei) };
        }
        return { fehler: "der Schub nach " + zweig + " wurde " + (o.versuche || 3) + "× abgewiesen" };
    } finally {
        fs.rmSync(tmp, { recursive: true, force: true });
    }
}

// DER PREIS AUS DER STEHENDEN WELT: punkte.cjs welt-preis im pm-Baum (die Tore des Preis-Laufs) → { preis } | { fehlt }
function weltPreis(pm, port, autor) {
    const datei = path.join(pm, "meisterkarte-quelle", "punkte", "punkte.cjs");
    if (!fs.existsSync(datei)) return { fehlt: "kein punkte.cjs im pm-Baum " + pm };
    const r = require("child_process").spawnSync(process.execPath, [datei, "welt-preis", "--port", String(port), "--autor", autor || "folge"], {
        encoding: "utf8",
        timeout: 600000,
        windowsHide: true,
        maxBuffer: 1 << 26,
    });
    const z = String(r.stdout || "").trim().split(/\r?\n/).filter((x) => x.startsWith("{")).pop();
    try {
        return z ? JSON.parse(z) : { fehlt: "welt-preis gab keine Zeile (Exit " + r.status + ": " + String(r.stderr || r.error || "").trim().split("\n").pop().slice(0, 200) + ")" };
    } catch (e) {
        return { fehlt: "welt-preis gab keine lesbare Zeile: " + String(e.message).slice(0, 120) };
    }
}

// DER SELBSTTEST (rein bis auf einen Wegwerf-Klon mit eigenem origin): → [Fehler …]
function selbsttest() {
    const f = [];
    const wort = "20 Standbilder aus freier Lage: Bild ganz (Lücke ≤ 2 %), Schärfe und Licht wie im Spiel";
    if (richterHash(wort) !== "07faede0ea84") f.push("richterHash: " + richterHash(wort) + ", Soll 07faede0ea84 (der Eintrag in SPROSSE_RICHTER)");
    const buch = buchAus({ gruppen: [{ kriterien: [{ id: "a.b.kamera", heute: 0, sprossen: [{ nr: 1, richter: wort }, { nr: 2, richter: "x" }] }, { id: "a.b.form", heute: 2, sprossen: [{ nr: 3, richter: "y" }] }] }] }); // prettier-ignore
    const M = [{ wort: "standbilder", wert: 20, richtung: "≥", soll: 20 }, { wort: "luecke wasser %", wert: 1.25, richtung: "≤", soll: 2 }];
    const s = (id, o) => ({ id, masse: M, rot: [], wo: "", richter: null, seitS: 5, akt: null, ...o });
    const K = kandidaten({
        buch,
        kopf: "5f5b8f81aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
        gelandet: false,
        geraet: "radeon",
        port: 4496,
        ort: "x",
        datum: "2026-12-04T12:00:00Z",
        sprossen: [
            s("a.b.kamera S1", { richter: richterHash(wort) }), // die Akte
            s("a.b.kamera S2", { richter: richterHash("x") }), // nicht die nächste: still
            s("a.b.form S3", { rot: ["luecke"], richter: richterHash("y") }), // ROT: still
            s("a.b.form S3", {}), // ohne Wort: beim Namen
            s("a.b.form S3", { richter: richterHash("y alt") }), // das Buch änderte sich: beim Namen
            s("x.y.z S1", {}), // nicht im Buch
        ],
    });
    const a = K.akten[0];
    if (K.akten.length !== 1 || a.datei !== "a.b.kamera.1.5f5b8f81-radeon.json" || a.akte.gelandet !== false || a.akte.tafel.masse["luecke wasser %"] !== 1.25 || a.akte.tafel.richter !== "07faede0ea84" || !/^GRÜN a\.b\.kamera S1: standbilder 20 \(≥ 20\) · luecke wasser % 1\.25 \(≤ 2\)/.test(a.akte.tafel.zeile)) // prettier-ignore
        f.push("kandidaten: die Akte " + JSON.stringify(K.akten).slice(0, 300));
    const g = K.nicht.map((x) => x.grund.slice(0, 22)).join(" | ");
    if (g !== "die Gesetz-Zeile nennt | das Buch änderte sich: | die Leiter steht nicht") f.push("kandidaten: nicht „" + g + "“");
    // der Schub: ein Wegwerf-origin, ein Klon; die Akte steht danach auf dem Zweig, ein zweiter Schub derselben fährt nicht, ein
    // fremder Commit dazwischen (der Zweig lief weiter) wird geholt, nie überschrieben
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "tafel-selbst-"));
    const gitIn = (cwd) => (arg, env) => require("child_process").spawnSync("git", arg, { cwd, encoding: "utf8", env: env ? { ...process.env, ...env } : process.env });
    const pflicht = (git, ...arg) => {
        const r = git(arg);
        if (r.status !== 0) throw new Error("git " + arg.join(" ") + ": " + r.stderr);
        return r.stdout.trim();
    };
    try {
        const [o, k, k2] = ["origin.git", "klon", "klon2"].map((n) => path.join(d, n));
        pflicht(gitIn(d), "init", "-q", "--bare", o);
        for (const x of [k, k2]) pflicht(gitIn(d), "clone", "-q", o, x);
        for (const x of [k, k2]) for (const [a1, a2] of [["user.email", "tafel@selbst"], ["user.name", "tafel"]]) pflicht(gitIn(x), "config", a1, a2);
        const G = gitIn(k), G2 = gitIn(k2);
        fs.writeFileSync(path.join(k, "a.txt"), "a\n");
        pflicht(G, "add", "-A");
        pflicht(G, "commit", "-q", "-m", "basis");
        pflicht(G, "push", "-q", "origin", "HEAD:refs/heads/" + TAFEL.zweig);
        const r1 = schiebe(G, K.akten);
        const traegt = (git) => git(["cat-file", "-e", "origin/" + TAFEL.zweig + ":" + TAFEL.dir + "/" + a.datei]).status === 0;
        pflicht(G, "fetch", "-q", "origin");
        if (!r1.commit || !traegt(G) || pflicht(G, "status", "--porcelain") !== "") f.push("schiebe: die Akte steht nicht auf dem Zweig oder der Baum wurde berührt " + JSON.stringify(r1));
        const r2 = schiebe(G, K.akten);
        if (!r2.nichts) f.push("schiebe: dieselbe Akte fuhr zweimal " + JSON.stringify(r2));
        pflicht(G2, "fetch", "-q", "origin");
        pflicht(G2, "checkout", "-q", "-b", "pm", "origin/" + TAFEL.zweig);
        fs.writeFileSync(path.join(k2, "b.txt"), "b\n");
        pflicht(G2, "add", "-A");
        pflicht(G2, "commit", "-q", "-m", "fremd");
        pflicht(G2, "push", "-q", "origin", "HEAD:refs/heads/" + TAFEL.zweig);
        const b2 = { ...a, datei: "a.b.kamera.1.5f5b8f81-gtx.json", akte: { ...a.akte, welt: { ...a.akte.welt, geraet: "gtx" } } };
        const r3 = schiebe(G, [b2]);
        pflicht(G, "fetch", "-q", "origin");
        const log = pflicht(G, "log", "--format=%s", "origin/" + TAFEL.zweig);
        if (!r3.commit || !/fremd/.test(log) || pflicht(G, "rev-parse", "origin/" + TAFEL.zweig + "^") !== pflicht(G2, "rev-parse", "HEAD")) f.push("schiebe: der fremde Commit fiel oder die Akte fehlt: " + log.replace(/\n/g, " | ")); // prettier-ignore
    } catch (e) {
        f.push("schiebe (Fixtur): " + String(e.message).slice(0, 200));
    } finally {
        fs.rmSync(d, { recursive: true, force: true });
    }
    return f;
}

module.exports = { TAFEL, richterHash, buchAus, kandidaten, schiebe, weltPreis, selbsttest };
