// DIE TAFEL-AKTE AUS DEM NERV (Hebel 1, Koordinator 4.12. 12:36: „die Buchung folgt dem Nerv, für JEDE Leiter, in EINEM Schnitt“).
// Leser: scripts/werkbank.cjs `folge --tafel <pm-baum> --geraet <klasse>`.
//
// Bis hier buchte die Karte 2 eine Sprosse nur über eine Station je Sprosse (eine Probe, die das Gesetz von außen nachmisst), eine
// Abbildung ihrer Wörter auf das Gesetz und eine Sammel-Preis-Fahrt: je Buchung Geräte-Minuten, und von 253 Leitern konnten sich 3
// so buchen. Das Gesetz kennt seine Zahl ohnehin (`_sprosse`, stamm/dienst.js) und die offene Welt jedes Geräts steht. Jetzt schreibt
// die Folge die Akte SELBST, sobald an ihrem Kopf die nächste Sprosse einer Leiter (n = heute + 1 im Buch) GRÜN steht:
//   · der Kopf ist sauber, soweit die Seite ihn lädt (geladeneDateien: index.html + FADEN_QUELLE; WIP in einer Datei, die die Seite
//     nie lädt, hindert nicht, arbeitHindert) und liegt auf origin/welt oder origin/main — `gelandet` sagt, ob
//     er schon im main liegt (gebucht wird erst dann, `tafel-buch` auf punkte-maschine; die Landung holt ihn nach, kein zweites Messen);
//   · DAS WORT DES BUCHS: nennt die Wortliste (plan/worte.json auf punkte-maschine) die Wörter der Sprosse, prüft die Folge sie
//     mechanisch (jedes Wort in der Zeile, in der Einheit der Liste, das Soll des Buchs gehalten); sonst (Übergang) trägt die Zeile
//     den Hash des Felds `richter` aus AnazhRealm.SPROSSE_RICHTER; fehlt beides oder weicht es vom Buch ab, steht keine Akte — der
//     Grund beim Namen;
//   · der Preis kommt aus DERSELBEN stehenden Welt (`punkte.cjs welt-preis`: Ruhe-Tor vor und nach, Einlauf, Bilder wie der
//     Preis-Lauf), ohne eigene Fahrt; hält ein Tor nicht, trägt die Akte `preis: { fehlt }` beim Grund, nie eine schwache Zahl.
// Die Akte geht als Commit auf punkte-maschine nach vision/richter/welt/ (git-Plumbing in einem Wegwerf-Index: kein Arbeitsbaum wird
// berührt; abgewiesen → fetch und neu, nie force). Form: vision/richter/welt/mensch.netz.gestalt.1.faf40bc7-radeon.json.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");

const TAFEL = Object.freeze({ zweig: "punkte-maschine", karte: "vision/meisterkarte-2.json", worte: "plan/worte.json", dir: "vision/richter/welt", klassen: ["radeon", "gtx"] }); // prettier-ignore

// der Hash des Worts im Buch (12 Zeichen sha256 über den Text des Felds `richter`, UTF-8) — dieselbe Rechnung wie SPROSSE_RICHTER
const richterHash = (text) => crypto.createHash("sha256").update(String(text), "utf8").digest("hex").slice(0, 12);

// DIE WORTLISTE (plan/worte.json auf punkte-maschine, erzeugt von `punkte.cjs worte` aus dem Buch): "leiter n" → { hash, woerter:
// [{ wort, richtung, soll }], grund?, blind? } — die Maß-Namen, die die Gesetz-Zeile tragen muss, mit dem Soll des Buchs als Zahl
function worteAus(liste) {
    return new Map(((liste && liste.sprossen) || []).map((s) => [s.leiter + " " + s.n, s]));
}
// hält die Zeile die Wörter der Liste? (rein) → [Grund …] (leer: ja); jedes Wort muss als masse[].wort stehen, in der Einheit der
// Liste messen (masse[].einheit — Erd-m ist nicht Spiel-m, planet 4.12.) und das Soll des Buchs halten
function worteReissen(masse, W) {
    const m = new Map((masse || []).map((x) => [x.wort, x]));
    const fehlt = W.woerter.filter((w) => !m.has(w.wort)).map((w) => w.wort);
    if (fehlt.length) return ["die Gesetz-Zeile trägt die Wörter der Liste nicht (" + TAFEL.worte + "): fehlt " + fehlt.join(", ")];
    const fremd = W.woerter.filter((w) => w.einheit && m.get(w.wort).einheit !== w.einheit).map((w) => w.wort + " misst in " + (m.get(w.wort).einheit || "—") + ", die Liste in " + w.einheit); // prettier-ignore
    if (fremd.length) return ["die Einheit weicht ab: " + fremd.join(", ")];
    const hält = (w, x) => typeof x === "number" && (w.richtung === "≤" ? x <= w.soll : x >= w.soll);
    return W.woerter.filter((w) => !hält(w, m.get(w.wort).wert)).map((w) => "das Soll des Buchs reißt: " + w.wort + " " + m.get(w.wort).wert + " " + w.einheit + " (" + w.richtung + " " + w.soll + ")"); // prettier-ignore
}

// DIE GELADENEN DATEIEN DER SEITE (Vorstufe der Sauberkeit, Koordinator 4.12.: „WIP in einer fremden Datei hindert nicht“): was
// index.html lädt (jedes src/href auf eine Datei, ohne ?v=) und was die Fäden laden (AnazhRealm.FADEN_QUELLE im Stamm-Buch, das sie
// trägt: faden, kerne, spaet) — aus den Quellen selbst, keine Hand-Liste. (rein) html, [Text der Stamm-Bücher] → Set
function geladeneDateien(html, stammTexte) {
    const g = new Set(["index.html"]);
    for (const m of String(html).matchAll(/(?:src|href)="([^"?#]+)/g)) if (!/^(data:|[a-z]+:|\/\/)/.test(m[1]) && /\.\w+$/.test(m[1])) g.add(m[1].replace(/^\.\//, ""));
    for (const text of stammTexte || []) {
        const i = String(text).indexOf("FADEN_QUELLE = Object.freeze(");
        if (i < 0) continue;
        const ende = text.indexOf("\n});", i);
        for (const m of text.slice(i, ende < 0 ? undefined : ende).matchAll(/"([\w./-]+\.js)"/g)) g.add(m[1]);
    }
    return g;
}
// HINDERT DIE ARBEIT IM BAUM DIE AKTE? (rein): eine Datei, die die Seite lädt, hindert; eine, die sie nie lädt (scripts/, spec/,
// plan/, docs/, *.md, worlds/ außerhalb der Listen …), nie; alles andere (weder in den Listen noch ausgeschlossen: Daten, Bilder an
// der Wurzel, die die Seite holen könnte) hindert — beim Namen, nie still. → { hindert: [Text], frei: [Datei] }
const NIE_GELADEN = /^(scripts|spec|plan|docs|spike|cloud-post|node_modules|worlds|\.github|\.claude)\/|\.md$|^package(-lock)?\.json$|^\.[^/]+$/;
function arbeitHindert(dateien, geladen) {
    const hindert = [], frei = [];
    for (const d of dateien)
        if (geladen.has(d)) hindert.push(d + " (die Seite lädt sie)");
        else if (NIE_GELADEN.test(d)) frei.push(d);
        else hindert.push(d + " (nicht in den Listen der Seite, aber nicht ausgeschlossen)");
    return { hindert, frei };
}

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
// Das Wort: trägt die Wortliste (o.worte, worteAus) Wörter für die Sprosse, prüft die Folge sie mechanisch (jedes Wort steht in der
// Zeile und hält das Soll des Buchs) und die Akte trägt den Hash der Liste — kein Eintrag in SPROSSE_RICHTER nötig. Ein Eintrag in
// AnazhRealm.SPROSSE_RICHTER mit dem Hash des Buchs (von Hand geprüft, eigene Namen) gilt als Übergang vor der Liste.
// o = { sprossen, buch, worte?, kopf, gelandet, geraet, port, ort, datum }
function kandidaten(o) {
    const akten = [], nicht = [];
    for (const s of o.sprossen || []) {
        const m = /^(.+) S(\d+)$/.exec(String(s.id || ""));
        // DIE ORT-AKTE (Koordinator 4.12., Schranke b über die Akten): die Folge schreibt je Ort, den die Seite sah (`jeOrt` des Stands),
        // eine Akte mit den Werten DIESES Orts — GRÜN ODER ROT, auch unter der Mindestzahl (die Stille gilt dem Live-Urteil); sonst wählte
        // die Folge die Orte aus. tafel-buch sammelt über sie (je Ort der jüngste Kopf, der schlechteste Wert)
        if (!m) continue;
        const [leiter, n] = [m[1], Number(m[2])], B = o.buch.get(leiter);
        if (!B) {
            nicht.push({ id: s.id, grund: "die Leiter steht nicht im Buch (" + TAFEL.karte + ")" });
            continue;
        }
        if (n !== B.heute + 1) continue;
        const wort = B.richter[n], W = o.worte && o.worte.get(leiter + " " + n);
        let hash = s.richter;
        // der Übergang zuerst: ein Eintrag in SPROSSE_RICHTER mit dem Hash des Buchs ist von Hand geprüft (die Zeile trägt die Wörter des
        // Buchs ganz, unter eigenen Namen) und gilt; ohne ihn urteilt die Wortliste mechanisch
        if (s.richter && s.richter === richterHash(wort)) hash = s.richter;
        else if (W && W.woerter && W.woerter.length) {
            if (W.hash !== richterHash(wort)) {
                nicht.push({ id: s.id, grund: "die Wortliste ist älter als das Buch (" + TAFEL.worte + " " + W.hash + ", Buch " + richterHash(wort) + ")" });
                continue;
            }
            // die Liste prüft hier Namen und Einheit; ihr Soll urteilt je Ort (die Ort-Akte trägt GRÜN oder ROT)
            const r = worteReissen(s.masse, W).filter((x) => !/^das Soll des Buchs reißt/.test(x));
            if (r.length) {
                nicht.push({ id: s.id, grund: r.join(" · ") });
                continue;
            }
            hash = W.hash;
        } else if (!s.richter) {
            nicht.push({ id: s.id, grund: "die Gesetz-Zeile nennt das Wort des Buchs nicht (AnazhRealm.SPROSSE_RICHTER, stamm/dienst.js" + (W ? "; " + TAFEL.worte + " offen: " + W.grund : "") + ") — Buch: „" + wort + "“" }); // prettier-ignore
            continue;
        } else if (s.richter !== richterHash(wort)) {
            nicht.push({ id: s.id, grund: "das Buch änderte sich: das Gesetz misst das Wort " + s.richter + ", im Buch steht " + richterHash(wort) + " „" + wort + "“" });
            continue;
        }
        const k8 = String(o.kopf).slice(0, 8);
        const zahl = (x) => (x.wert === null ? "ohne Zahl" : x.wert);
        const haelt = (x) => typeof x.wert === "number" && (x.richtung === "≤" ? x.wert <= x.soll : x.wert >= x.soll);
        const je = Array.isArray(s.jeOrt) && s.jeOrt.length ? s.jeOrt : [{ ort: s.wo || "", masse: s.masse }];
        for (const p of je) {
            const M = p.masse || [];
            const buchRot = W && W.woerter && W.woerter.length && hash === W.hash ? worteReissen(M, W).filter((x) => /^das Soll des Buchs reißt/.test(x)) : []; // prettier-ignore
            const gruen = M.length > 0 && M.every(haelt) && !buchRot.length;
            const wo = String(p.ort == null || p.ort === "" ? o.ort || "" : p.ort);
            const akte = {
                leiter,
                sprosse: n,
                sha: o.kopf,
                gelandet: !!o.gelandet,
                datum: o.datum,
                welt: { stehend: true, port: o.port, geraet: o.geraet, ort: wo || o.ort || null },
                tafel: {
                    masse: Object.fromEntries(M.map((x) => [x.wort, x.wert])),
                    soll: M.map((x) => ({ wort: x.wort, richtung: x.richtung, soll: x.soll, ...(x.einheit ? { einheit: x.einheit } : {}) })),
                    richter: hash,
                    wort: hash === s.richter ? "AnazhRealm.SPROSSE_RICHTER" : TAFEL.worte,
                    ...(W && W.blind ? { blind: W.blind } : {}),
                    wo: wo || o.ort || "",
                    urteil: gruen ? "GRÜN" : "ROT",
                    raum: s.raum || "ort",
                    orte: Number.isFinite(s.orte) ? s.orte : null,
                    zeile: (gruen ? "GRÜN " : "ROT ") + s.id + ": " + M.map((x) => x.wort + " " + zahl(x) + " (" + x.richtung + " " + x.soll + ")").join(" · ") + (wo ? " · am Ort " + wo : "") + (buchRot.length ? " · " + buchRot.join(" · ") : "") + (s.akt ? " · Akt " + s.akt.nr + " " + s.akt.autor : ""), // prettier-ignore
                    quelle: "werkbank folge --tafel (Ort-Akte der Gesetz-Zeile `_sprosse`, je Ort, den die Seite sah)",
                },
                preis: null,
            };
            const ort8 = require("crypto").createHash("sha1").update(wo || "-").digest("hex").slice(0, 8);
            akten.push({ id: s.id, datei: leiter + "." + n + "." + k8 + "-" + o.geraet + "-" + ort8 + ".json", akte });
        }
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
            // (--missing-ok: der Index kommt aus `read-tree basis` — im Teil-Klon (blob:none) fehlen die Blobs des Zweigs lokal, ohne den
            // Schalter holt write-tree sie faul nach: am GTX 36 932 Objekte, die Folge hing 30 min im Schub der ersten Tafel-Akte)
            const baum = git(["write-tree", "--missing-ok"], env);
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
            s("a.b.form S3", { rot: ["luecke"], richter: richterHash("y"), masse: [{ ...M[1], wert: 3 }] }), // ROT: eine ROT-Ort-Akte (nie still)
            s("a.b.form S3", {}), // ohne Wort: beim Namen
            s("a.b.form S3", { richter: richterHash("y alt") }), // das Buch änderte sich: beim Namen
            s("x.y.z S1", {}), // nicht im Buch
        ],
    });
    const a = K.akten[0];
    const ortX = require("crypto").createHash("sha1").update("x").digest("hex").slice(0, 8);
    const r1 = K.akten[1];
    if (!r1 || r1.akte.tafel.urteil !== "ROT" || !/^ROT a\.b\.form S3: luecke wasser % 3 \(≤ 2\)/.test(r1.akte.tafel.zeile)) f.push("kandidaten: die ROT-Ort-Akte " + JSON.stringify(r1 || null).slice(0, 300)); // prettier-ignore
    if (K.akten.length !== 2 || a.datei !== "a.b.kamera.1.5f5b8f81-radeon-" + ortX + ".json" || a.akte.tafel.urteil !== "GRÜN" || a.akte.tafel.wo !== "x" || a.akte.gelandet !== false || a.akte.tafel.masse["luecke wasser %"] !== 1.25 || a.akte.tafel.richter !== "07faede0ea84" || !/^GRÜN a\.b\.kamera S1: standbilder 20 \(≥ 20\) · luecke wasser % 1\.25 \(≤ 2\)/.test(a.akte.tafel.zeile)) // prettier-ignore
        f.push("kandidaten: die Akte " + JSON.stringify(K.akten).slice(0, 300));
    const g = K.nicht.map((x) => x.grund.slice(0, 22)).join(" | ");
    if (g !== "die Gesetz-Zeile nennt | das Buch änderte sich: | die Leiter steht nicht") f.push("kandidaten: nicht „" + g + "“");
    // DIE VORSTUFE DER SAUBERKEIT: geladen hindert, nie geladen nie, unbekannt beim Namen
    {
        const html = '<script src="vendor/three.js?v=1"></script><script src="stamm/dienst.js?v=1" defer></script><script src="worlds/huelle/huelle.js"></script><link href="data:image/png;base64,x"><a href="?studio=g">';
        const st = ['x\nAnazhRealm.FADEN_QUELLE = Object.freeze({\n    faden: "voxel-worker.js",\n    kerne: Object.freeze(["vendor/simplex-noise.js", "phyto-core.js"]),\n    spaet: Object.freeze({ stadt: "stadt-core.js" }),\n});\nconst y = "fremd.js";']; // prettier-ignore
        const G = geladeneDateien(html, st);
        const soll = "index.html,vendor/three.js,stamm/dienst.js,worlds/huelle/huelle.js,voxel-worker.js,vendor/simplex-noise.js,phyto-core.js,stadt-core.js";
        if ([...G].join() !== soll) f.push("geladeneDateien: " + [...G].join());
        const H = arbeitHindert(["stamm/dienst.js", "phyto-core.js", "scripts/werkbank.cjs", "worlds/fremd/a.js", "plan/x.json", "CLAUDE.md", "textur.png", "fremd.js"], G); // prettier-ignore
        if (H.frei.join() !== "scripts/werkbank.cjs,worlds/fremd/a.js,plan/x.json,CLAUDE.md" || H.hindert.length !== 4 || !/^textur\.png \(nicht in den Listen/.test(H.hindert[2])) f.push("arbeitHindert: " + JSON.stringify(H)); // prettier-ignore
    }
    // DIE WORTLISTE: die Zeile trägt die Wörter in der Einheit der Liste und hält das Soll des Buchs → Akte ohne SPROSSE_RICHTER;
    // eine fremde Einheit, ein strengeres Soll des Buchs, ein fehlendes Wort und eine Liste älter als das Buch stehen beim Namen
    {
        const ME = [{ ...M[0], einheit: "zahl" }, { ...M[1], einheit: "%" }];
        const L = (o) => worteAus({ sprossen: [{ leiter: "a.b.kamera", n: 1, hash: richterHash(wort), woerter: [{ wort: "standbilder", richtung: "≥", soll: 20, einheit: "zahl" }, { wort: "luecke wasser %", richtung: "≤", soll: 2, einheit: "%" }], ...o }] }); // prettier-ignore
        const W = (masse, liste) => kandidaten({ buch, worte: liste || L(), kopf: "5f5b8f81aaaa", gelandet: true, geraet: "gtx", port: 4496, ort: "x", datum: "d", sprossen: [s("a.b.kamera S1", { masse })] }); // prettier-ignore
        const ja = W(ME);
        if (ja.akten.length !== 1 || ja.akten[0].akte.tafel.richter !== "07faede0ea84" || ja.akten[0].akte.tafel.wort !== TAFEL.worte || ja.akten[0].akte.tafel.soll[1].einheit !== "%") f.push("worte: die Akte " + JSON.stringify(ja).slice(0, 300)); // prettier-ignore
        const nein = [W(M), W([ME[0], { ...ME[1], wert: 1.8 }], L({ woerter: [{ wort: "standbilder", richtung: "≥", soll: 20, einheit: "zahl" }, { wort: "luecke wasser %", richtung: "≤", soll: 1.5, einheit: "%" }] })), W([ME[0]]), W(ME, L({ hash: "000000000000" }))]; // prettier-ignore
        const ueber = W(M.map((x) => ({ ...x })), L());
        const ue = kandidaten({ buch, worte: L(), kopf: "5f5b8f81aaaa", gelandet: true, geraet: "gtx", port: 4496, ort: "x", datum: "d", sprossen: [s("a.b.kamera S1", { richter: richterHash(wort) })] }); // prettier-ignore
        if (ueber.akten.length || ue.akten.length !== 1 || ue.akten[0].akte.tafel.wort !== "AnazhRealm.SPROSSE_RICHTER") f.push("worte: der Übergang SPROSSE_RICHTER vor der Liste " + JSON.stringify(ue).slice(0, 200)); // prettier-ignore
        const gw = nein.map((x) => (x.akten.length ? "AKTE" : x.nicht.map((y) => y.grund.slice(0, 24)).join())).join(" | ");
        if (!/^die Einheit weicht ab: s \| AKTE \| die Gesetz-Zeile trägt d \| die Wortliste ist älter $/.test(gw) || !nein[1].akten.length || nein[1].akten[0].akte.tafel.urteil !== "ROT" || !/das Soll des Buchs reißt: luecke wasser % 1\.8/.test(nein[1].akten[0].akte.tafel.zeile)) f.push("worte: nicht „" + gw + "“"); // prettier-ignore
    }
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

module.exports = { TAFEL, richterHash, geladeneDateien, arbeitHindert, worteAus, worteReissen, buchAus, kandidaten, schiebe, weltPreis, selbsttest };
