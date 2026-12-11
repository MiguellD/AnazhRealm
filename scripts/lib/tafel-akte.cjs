// DIE AKTE AUS DER MAPPE (buch8 8.12., Wort des Schöpfers ≈ 20:10: „Macht das nicht der Macher, sofern er bei der Auswertung die nötigen
// Punkte erreicht und seine Mappe es ermöglicht? Haben wir hier noch einen versteckten Messloop statt passiver Nerven und Macher, die
// autonom integrieren?“). Leser: scripts/werkbank.cjs `lande` (und `karte --mappe`, derselbe Weg für einen Kopf, der vor ihm landete).
//
// Bis hier las JEDE offene Welt nach jedem Takt den Stand der Gesetze (`_sprossenStand`) per eval in der Meister-Welt, schrieb je
// Sprosse eine Tafel-Akte nach vision/richter/welt/ (18 670 Akten, 36–48 je 15 min) und ein Kind der Folge (`karte --buche`) rechnete
// mit `punkte.cjs tafel-buch` über ALLE Akten neu — 821–1 079 s je Lauf, seit 8.12. ≈ 16:30 jeder Lauf ETIMEDOUT nach 916–981 s, die
// Karte flatterte 206 ↔ 207 ↔ 208: ein Richter nach der Landung, den das Betriebsgesetz abgeschafft hat. Jetzt urteilt der Macher in
// SEINEM K (gemessen in der echten Welt seiner Tür, mit Bild in der Mappe), und `lande` schreibt daraus GENAU EINE Akte je Sprosse:
//   · die Sprosse steht im Blatt K beim Namen: eine Zelle trägt `<leiter>#<n>` (oder „<leiter> S<n>“), die Größe danach ist das Wort
//     der Wortliste (plan/worte.json: `woerter`, sonst `teil`) — gekappt bis auf seinen Anfang (die Zelle trägt 40 Zeichen), mehrdeutig
//     trennt der zweite Schlüssel Richtung und Soll der Zeile (scripts/lib/mappe.cjs `buchtAus`, buchung1 9.12.); Zeilen
//     ohne Namen gehören zur zuletzt genannten Sprosse;
//   · jedes Wort der Sprosse trägt im K seine Zahl („nachher“), das Soll der LISTE urteilt (nie das Soll, das der Macher schrieb);
//   · GRÜN an der nächsten Sprosse (n = heute + 1) mit Bild in der Mappe → die Akte; außer Soll an einer gebuchten Sprosse → die
//     Gegen-Akte (ROT), sie nimmt die Sprosse — nur wenn ein Wort IN DIESEM LAUF verloren ging (vorher im Soll → nachher außer Soll;
//     ein ungemessenes Wort nimmt nie, der Nerv `gegenAkteHaelt` hält jede Akte daran, `bucheMappe` heilt eine stehende, die reißt);
//     sonst der Grund beim Namen, keine Akte. Griff der Heilung: `node scripts/lib/tafel-akte.cjs --heilen [--trocken]`.
// Die Akte: vision/richter/<leiter>.<n>.<sha8>-mappe.json (die Form der Richter-Akte, vision/buche-2.cjs `fahrtPruefen`; `nerv`:
// die Fahrt bucht ohne Preis-Tor, der Preis ist die Leiter same.preis). Gezählt wird sie von buche-2 im dünnen Buch-Baum (`bucheMappe`):
// Arbeit ∝ neue Akten, kein tafel-buch, kein Takt — Band: Fowler 2006, „Continuous Integration“ (der Commit-Build urteilt den Commit
// selbst, ≤ 10 min; Soll hier Landung → Buchung ≈ 0, Buchung ≤ 60 s).
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");

const TAFEL = Object.freeze({ zweig: "punkte-maschine", karte: "vision/meisterkarte-2.json", worte: "plan/worte.json", dir: "vision/richter" });

// DER ZWEIG KOMMT MIT SEINEM NAMEN (buch7 7.12.): der Klon der Radeon holt nach remote.origin.fetch nur main · integ-probe ·
// koordination · welt — `git fetch origin punkte-maschine` füllte FETCH_HEAD, origin/punkte-maschine stand seit 5.12. 13:52 still,
// und jeder Leser des Zweigs (Buch, Wortliste, Stand der Karte, der Buch-Baum) las zwei Tage alt. Wer den Zweig holt, holt ihn mit
// seiner Spur: holRef(z) → „+refs/heads/z:refs/remotes/origin/z“
const holRef = (z) => "+refs/heads/" + z + ":refs/remotes/origin/" + z;
// DAS HOLEN WARTET AUF DIE SPUR (buch7 7.12., gemessen 04:52 an der Radeon): zwei Holer derselben Spur im selben Klon — „cannot lock
// ref …“. Ein Holen, das an der Sperre der Spur scheitert, holt nach einer kurzen Pause noch einmal (bis 6×, Pausen ≤ 9 s); jeder
// andere Fehler endet sofort. ruf() → { status, stdout, stderr }
const ruhe = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
function holen(ruf) {
    let r = ruf();
    for (let v = 1; v < 6 && r.status !== 0 && /cannot lock ref|unable to update local ref|.lock': File exists/i.test(String(r.stderr || r.stdout)); v++) {
        ruhe(300 * v + Math.floor(Math.random() * 300));
        r = ruf();
    }
    return r;
}

// DIE WORTLISTE (plan/worte.json auf punkte-maschine, erzeugt von `punkte.cjs worte` aus dem Buch): "leiter n" → { richter, heute,
// woerter: [{ wort, richtung, soll, einheit }], teil?, blind? }
function worteAus(liste) {
    return new Map(((liste && liste.sprossen) || []).map((s) => [s.leiter + " " + s.n, s]));
}
// je Leiter ihr heute aus der Karte (vision/meisterkarte-2.json) → Map leiter → heute
function heuteAus(karte) {
    return new Map([].concat(...((karte && karte.gruppen) || []).map((g) => (g.kriterien || []).map((k) => [k.id, Number(k.heute) || 0]))));
}
// der Richter-Text einer Sprosse in der Karte (wörtlich — buche-2 prüft `soll === sprosse.richter`) oder null
function richterIn(karte, leiter, n) {
    for (const g of (karte && karte.gruppen) || [])
        for (const k of g.kriterien || []) if (k.id === leiter) return ((k.sprossen || []).find((s) => Number(s.nr) === n) || {}).richter || null; // prettier-ignore
    return null;
}

// die Form des Namens einer Sprosse im K (`<leiter>#<n>` oder „<leiter> S<n>“) liegt mit der Lesung in scripts/lib/mappe.cjs
const { SPROSSE_NAME, verlorenImLauf, teileOhneWort } = require("./mappe.cjs");

// DER NERV DER GEGEN-AKTE (rein, O(Wörter)): eine ROT-Akte aus der Mappe hält nur, wenn eines ihrer Wörter IN DIESEM LAUF verloren
// ging — vorher im Soll gemessen, nachher außer Soll (mappe.cjs `verlorenImLauf`; Micco 2016: 1,5 % der Läufe kippen ohne Änderung,
// rot zählt nur als pass → fail). Still → null; reißt er → der Text mit Ort, Wert vorher → jetzt, Schwelle und Täter. Die Nacht
// des 10.12. (ankunft2 an B1b, „boots_geraet 0 | 0“ nie gemessen) nahm so zweimal die gebuchte same.preis.ankunft S2
// Dazu die HALBE BUCHUNG (platz8 10.12., die vierte Wand): eine GRÜN-Akte aus der Mappe mit einem gesetzten Wort hält nur, wenn jeder
// Teilsatz ihres Richter-Satzes (akte.soll) ein Wort trägt — 90199fe036 buchte teilen#2 mit einem Wort für zwei Teilsätze
function gegenAkteHaelt(akte) {
    const n = (akte && akte.nerv) || {};
    if (!/^mappe:/.test(String(n.quelle || ""))) return null;
    const w = n.woerter || [];
    if (n.art === "GRÜN") {
        const offen = w.some((x) => x.gesetzt) ? teileOhneWort(akte.soll, w) : [];
        return offen.length ? "NERV GEGEN-AKTE: " + akte.leiter + " S" + akte.sprosse + " — " + offen.map((t) => "der Teilsatz „" + t + "“").join(", ") + " trägt kein Wort im Buch (" + w.map((x) => x.wort).join(", ") + " deckt den Rest): halbe Buchung · Täter " + (n.autor || "?") + " Tür " + (n.tuer || "?") : null; // prettier-ignore
    }
    if (n.art !== "ROT") return null;
    if (w.some(verlorenImLauf)) return null;
    const zahl = (x) => (Number.isFinite(x) ? x : "–");
    return "NERV GEGEN-AKTE: " + akte.leiter + " S" + akte.sprosse + " — " + (w.map((x) => x.wort + " vorher " + zahl(x.vorher) + " → " + zahl(x.wert) + " (" + x.richtung + " " + x.soll + ")").join(", ") || "kein Wort") + ": kein Verlust in diesem Lauf, ein ungemessenes Wort nimmt nie · Täter " + (n.autor || "?") + " Tür " + (n.tuer || "?"); // prettier-ignore
}

// NERV blindHaelt (rein, werkzeug2 A1): ein GRÜN an einer Sprosse mit blindem Maß trägt jedes Muss-Wort ihrer blind-Posten gemessen im
// Soll (mappe.cjs blindWoerter) — sonst bucht ein Maß, das ihr Wort nicht meint (vulkan#1: Abkühlkurve 11,8 % grün, Blindpaar 87,6 % >
// 85 %; Schwelle aus dem Posten selbst, Green & Swets 1966). Still bis zum Bruch; der Riss nennt Ort, Wert, Schwelle und den Täter
function blindHaelt(S) {
    if (!S || S.urteil !== "GRÜN" || !S.W) return null;
    const fehl = require("./mappe.cjs")
        .blindWoerter(S.W.blind)
        .map((b) => ({ b, w: (S.werte || []).find((x) => x.wort === b.wort) }))
        .filter(({ b, w }) => !w || !Number.isFinite(w.wert) || !(b.richtung === "≤" ? w.wert <= b.soll : b.richtung === "<" ? w.wert < b.soll : b.richtung === ">" ? w.wert > b.soll : w.wert >= b.soll)); // prettier-ignore
    if (!fehl.length) return null;
    return `NERV blindHaelt: ${S.id} stand GRÜN, aber ${fehl.map(({ b, w }) => `${b.wort} ${w && Number.isFinite(w.wert) ? w.wert : "ungemessen"} (Soll ${b.richtung} ${b.soll}${b.einheit === "%" ? " %" : ""}, „${b.aus}“)`).join(", ")} — ein Maß, das ihr Wort nicht meint, bucht nie · Täter scripts/lib/mappe.cjs buchtAus`; // prettier-ignore
}

// DIE AKTEN AUS DEM K DER MAPPE (rein): o = { K (das Blatt K der Tür: { zeilen: [[Größe, Soll, vorher, nachher]] }), worte (worteAus),
// heute (heuteAus), kopf (40 Zeichen), autor, geraet, tuer, mappe (Pfad der Seite), bild (Pfad oder null), datum }
// → { akten: [{ datei, akte, zeile }], nicht: [{ id, grund }], zeile (Zeile 1 der Landung, mappe.cjs `buchungZeile`) }
function mappeAkten(o) {
    const akten = [], nicht = []; // prettier-ignore
    // WELCHE SPROSSE DAS K TRÄGT, liest EINE Funktion (scripts/lib/mappe.cjs `buchtAus`, buchung1 9.12.): der exakte Name, sonst die
    // eindeutige Abkürzung, sonst der zweite Schlüssel Richtung und Soll der Zeile; ein schweigendes Wort bucht nie. Hier entsteht nur die Akte
    // (platz8, A24a) das Wort kommt NUR aus dem Buch; ein Wort, das ein Pflichtenheft ins Buch setzte (mappe.cjs `wortInsBuch`), nennt
    // die Akte mit Quelle, Zeit, Setzer und Kopf (nerv.woerter[].gesetzt)
    const B = require("./mappe.cjs").buchtAus(o.K, o.worte, { heute: o.heute, bild: o.bild, mutante: o.mutante });
    for (const S of B.sprossen) {
        if (!S.urteil) {
            nicht.push({ id: S.id, grund: S.grund });
            continue;
        }
        const riss0 = blindHaelt(S);
        if (riss0) {
            nicht.push({ id: S.id, grund: riss0 });
            continue;
        }
        const { W, werte, text, urteil } = S;
        // (platz8, 10.12.) DIE BLINDE SPROSSE bucht nie aus der Mappe: an einer Sprosse der Klasse P | K (auge-klasse.cjs; die Wortliste
        // nennt ihr `blind` aus dem Zensus vision/pruefer/zensus.json) urteilt NUR der geeichte Blind-Prüfer (R11, vision/buche-2.cjs
        // `fahrtUrteil`: ohne haltende Prüfer-Akte „NICHTS“). Eine GRÜN-Akte ohne sie hob nie — vulkan#1 und gebirge#1 landeten GRÜN bei
        // 214 → 214 still; jetzt steht die Sprosse in `nicht` mit dem Weg beim Namen
        if (W.blind && W.blind.length) {
            nicht.push({ id: S.id, grund: `blind (${W.blind.join("; ")}) — bucht NUR die Prüfer-Akte (R11, vision/buche-2.cjs fahrtUrteil), nie die Mappe: Fächer vision/pruefer/faecher.cjs (≥ 40 Posen) → paare.cjs → pruefer.cjs blatt · eichung · urteil am Kopf; das K ${urteil} ${text}` }); // prettier-ignore
            continue;
        }
        const akte = {
            leiter: S.leiter,
            sprosse: S.n,
            sha: String(o.kopf),
            datum: o.datum || new Date().toISOString(),
            soll: W.richter || null,
            geraete: [{ geraet: o.geraet || "?", richter: { wert: text, urteil }, preis: { fehlt: "die Mappe trägt keinen Preis — der Preis ist die Leiter same.preis" } }], // prettier-ignore
            nerv: { art: urteil, quelle: "mappe: das K des Machers bei lande (scripts/lib/mappe.cjs buchtAus → tafel-akte.cjs mappeAkten)", autor: o.autor || null, tuer: o.tuer || null, mappe: o.mappe || null, bild: o.bild || null, woerter: werte.map((w) => ({ wort: w.wort, vorher: Number.isFinite(w.vorher) ? w.vorher : null, wert: w.wert, richtung: w.richtung, soll: w.soll, einheit: w.einheit || null, ...(w.gesetzt ? { quelle: w.quelle || null, gesetzt: w.gesetzt } : {}) })) }, // prettier-ignore
        };
        const riss = gegenAkteHaelt(akte);
        if (riss) {
            nicht.push({ id: S.id, grund: riss });
            continue;
        }
        akten.push({ datei: S.leiter + "." + S.n + "." + String(o.kopf).slice(0, 8) + "-mappe.json", akte, zeile: S.id + " " + urteil + (urteil === "ROT" ? " (" + S.grund + ")" : "") + " — " + text }); // prettier-ignore
    }
    if (!B.sprossen.length) nicht.push({ id: "K", grund: "das K nennt keine Sprosse (eine Zelle `<leiter>#<n> <wort der Liste>`)" + (B.ohne ? " — ohne Sprosse: " + B.ohne : "") }); // prettier-ignore
    return { akten, nicht, zeile: buchungMitWarten(B) };
}
// DIE ZEILE BUCHUNG SAGT, WAS BUCHT (platz1, A1; Cooper 1990 Stage-Gate: Hold ist kein Go): eine blinde Sprosse mit grünem K bucht NUR die
// Prüfer-Akte (oben, R11) — bis hier stand sie im Rumpf als „GRÜN“, und die Zeile der Schlange schloss über einer Sprosse, die nie bucht
// (vulkan#1, gebirge#1: 2 Sprossen grün und wartend, keine Zeile offen). (rein) B aus mappe.cjs `buchtAus` → die Zeile mit WARTET
function buchungMitWarten(B) {
    const blind = (s) => s.urteil === "GRÜN" && s.W && s.W.blind && s.W.blind.length;
    const sprossen = ((B && B.sprossen) || []).map((s) => (blind(s) ? { ...s, urteil: "WARTET", text: `blind (${s.W.blind.join("; ")}) bucht nur die Prüfer-Akte (R11: faecher.cjs ≥ 40 Posen → paare.cjs → pruefer.cjs, Prüfer ≠ Bauer); das K GRÜN ${s.text}` } : s)); // prettier-ignore
    return require("./mappe.cjs").buchungZeile({ ...(B || {}), sprossen });
}

// DER DÜNNE BUCH-BAUM (buch8): ein Baum je Gerät, an punkte-maschine abgelöst, ohne vision/richter/welt (die 58 981 Tafel-Akten der
// abgeschafften Folge-Messung, 4–17 GB im alten Kegel) — buche-2 liest nur vision/richter/*.json, die Karte, den Prüfer und die
// Stationen-Klassen. Gemessen 8.12. an der Radeon: Kegel 18,7 s einmal, buche-2 11,9 s je Lauf
const BUCH_KEGEL = ["/vision/", "!/vision/richter/welt/", "/plan/", "/meisterkarte-quelle/punkte/*", "!/meisterkarte-quelle/punkte/*/", "/meisterkarte-quelle/punkte/stationen/"]; // prettier-ignore
const BUCH_STUFE = ["vision/meisterkarte-2.json", "vision/meisterkarte-2.html", "vision/karte-2-stand.json", ":(glob)vision/richter/*-mappe.json", "plan/worte.json"]; // prettier-ignore
const BUCH_SPERRE_MS = 5 * 60e3; // eine Sperre, deren Halter so lange schweigt, ist tot
// DIE BUCHUNG DER AKTEN (rein bis auf git, den Lauf von buche-2 und die Sperre des Baums): o = { repo (ein Baum des Klons), baum (Pfad
// des Buch-Baums), git(args, cwd) → { status, stdout, stderr }, lauf(datei, args, cwd) → dito, akten [{ datei, akte }], wer, trocken,
// versuche } → { commit?, nichts?, trocken?, fehler?, vorher, nachher, neu, bewegt, zeilen, glieder: { name: ms }, ms }
function bucheMappe(o) {
    const t0 = Date.now();
    const glieder = {};
    const zeilen = [];
    const uhr = (name, f) => {
        const t = Date.now();
        try {
            return f();
        } finally {
            glieder[name] = (glieder[name] || 0) + (Date.now() - t);
        }
    };
    const aus = (x) => ({ ...x, zeilen, glieder, ms: Date.now() - t0 });
    const g = (args, cwd) => o.git(args, cwd || o.baum);
    const zeile = (r) => String(r.stderr || r.stdout || "").trim().split("\n").pop().slice(0, 200);
    const lies = (d) => {
        try {
            return JSON.parse(fs.readFileSync(path.join(o.baum, ...d.split("/")), "utf8"));
        } catch {
            return null;
        }
    };
    if ((!o.akten || !o.akten.length) && !o.heilen) return aus({ nichts: true, neu: [] });
    // DIE SPERRE DES BAUMS: zwei Landungen desselben Geräts buchen nacheinander (die zweite wartet, bis die erste schob — ≈ 20 s)
    const sperre = o.baum.replace(/[\\/]+$/, "") + ".sperre";
    fs.mkdirSync(path.dirname(sperre), { recursive: true });
    const nimm = () => {
        try {
            fs.writeFileSync(sperre, JSON.stringify({ pid: process.pid, um: Date.now(), wer: o.wer || null }), { flag: "wx" });
            return true;
        } catch {
            return false;
        }
    };
    const warte = uhr("sperre", () => {
        for (let i = 0; i < 240; i++) {
            if (nimm()) return null;
            let alt = null;
            try {
                alt = JSON.parse(fs.readFileSync(sperre, "utf8"));
            } catch {}
            if (!alt || Date.now() - (alt.um || 0) > BUCH_SPERRE_MS) {
                try {
                    fs.rmSync(sperre, { force: true });
                } catch {}
                continue;
            }
            ruhe(500);
        }
        return "der Buch-Baum bleibt gesperrt (" + sperre + ")";
    });
    if (warte) return aus({ fehler: warte });
    try {
        // der Baum: fehlt er, entsteht er (einmal je Gerät); ein toter Eintrag eines gelöschten Baums fällt vorher (worktree prune)
        if (!fs.existsSync(path.join(o.baum, ".git"))) {
            const r = uhr("baum", () => {
                g(["worktree", "prune"], o.repo);
                const f = holen(() => g(["fetch", "-q", "origin", holRef(TAFEL.zweig)], o.repo));
                if (f.status !== 0) return "git fetch " + TAFEL.zweig + ": " + zeile(f);
                const a = g(["worktree", "add", "-q", "--no-checkout", "--detach", o.baum, "origin/" + TAFEL.zweig], o.repo);
                return a.status !== 0 ? "der Buch-Baum entsteht nicht (git worktree add): " + zeile(a) : null;
            });
            if (r) return aus({ fehler: r });
            zeilen.push("der Buch-Baum entstand: " + o.baum);
        }
        // der Kegel gilt an JEDEM Lauf (ein Baum mit altem Kegel — vision ganz, mit den Tafel-Akten — wird dünn, bevor er dem Zweig folgt)
        const k = uhr("kegel", () => {
            const l = g(["sparse-checkout", "list"]);
            if (l.status === 0 && l.stdout.trim().split(/\r?\n/).join() === BUCH_KEGEL.join()) return null;
            const s = g(["sparse-checkout", "set", "--no-cone", ...BUCH_KEGEL]);
            if (s.status !== 0) return "der Buch-Baum wird nicht dünn (git sparse-checkout): " + zeile(s);
            zeilen.push("der Kegel des Buch-Baums: " + BUCH_KEGEL.join(" "));
            return null;
        });
        if (k) return aus({ fehler: k });
        let vorher = null;
        for (let v = 0; v < (o.versuche || 4); v++) {
            const h = uhr("holen", () => {
                const f = holen(() => g(["fetch", "-q", "origin", holRef(TAFEL.zweig), holRef("main"), holRef("welt")]));
                if (f.status !== 0) return "git fetch: " + zeile(f);
                const c = g(["checkout", "-q", "-f", "--detach", "origin/" + TAFEL.zweig]);
                if (c.status !== 0) return "der Buch-Baum folgt " + TAFEL.zweig + " nicht: " + zeile(c);
                g(["clean", "-fdq", "--", "vision", "plan"]);
                return null;
            });
            if (h) return aus({ fehler: h, vorher });
            const karte = lies(TAFEL.karte);
            const s0 = lies("vision/karte-2-stand.json");
            if (vorher === null) vorher = s0 ? s0.heute : null;
            const h0 = heuteAus(karte);
            // die Akten in den Baum: das Soll ist der Richter-Text der Karte am Zweig (buche-2 prüft ihn wörtlich); dieselbe Akte, die schon
            // steht (bis auf das Datum), wird nie neu geschrieben
            const neuAkten = uhr("akten", () => {
                const n = [];
                for (const a of o.akten || []) {
                    const richter = richterIn(karte, a.akte.leiter, a.akte.sprosse);
                    if (!richter) {
                        zeilen.push(a.datei + ": die Karte kennt " + a.akte.leiter + " S" + a.akte.sprosse + " nicht — keine Akte");
                        continue;
                    }
                    const akte = { ...a.akte, soll: richter };
                    const ziel = path.join(o.baum, ...TAFEL.dir.split("/"), a.datei);
                    const alt = fs.existsSync(ziel) ? fs.readFileSync(ziel, "utf8") : null;
                    if (alt && JSON.stringify({ ...JSON.parse(alt), datum: 0 }) === JSON.stringify({ ...akte, datum: 0 })) {
                        zeilen.push(a.datei + " steht schon");
                        continue;
                    }
                    fs.mkdirSync(path.dirname(ziel), { recursive: true });
                    fs.writeFileSync(ziel, JSON.stringify(akte, null, 1) + "\n");
                    n.push(a.datei);
                }
                return n;
            });
            // DIE HEILUNG (platz8 10.12.): eine stehende Gegen-Akte, deren Nerv reißt (kein Wort in ihrem Lauf verloren), fällt aus dem Baum —
            // sie widerlegte nie eine Buchung; buche-2 rechnet die Karte danach aus den Akten, die halten (die Geschichte trägt der Commit)
            const geheilt = uhr("heilen", () => {
                const dir = path.join(o.baum, ...TAFEL.dir.split("/"));
                const h = [];
                for (const d of fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.endsWith("-mappe.json")) : []) {
                    const riss = gegenAkteHaelt(lies(TAFEL.dir + "/" + d));
                    if (!riss) continue;
                    fs.rmSync(path.join(dir, d), { force: true });
                    zeilen.push(d + " fällt — " + riss);
                    h.push(d);
                }
                return h;
            });
            // DAS WORT INS BUCH (platz8, A24a; Koordinator: „gebucht wird nur aus dem Buch“): eine Sprosse ohne Maß, deren Wort ein
            // Pflichtenheft vor der Messung setzte (mappe.cjs `wortInsBuch`), trägt es ab diesem Commit in plan/worte.json — derselbe Kopf
            // schreibt Wort und Akte, beide stehen oder keiner
            const neuWorte = uhr("worte", () => {
                const M = require("./mappe.cjs");
                let L = lies(TAFEL.worte);
                const n = [];
                for (const x of o.woerter || []) {
                    const s = M.wortSetzen(L, x);
                    zeilen.push(s.zeile);
                    if (s.neu) (L = s.liste), n.push(x.leiter + "#" + x.n);
                }
                // die halben Namen (die Zelle des K schnitt bei zelleMax) heißen ganz, wie ihre Forderung sie schreibt
                const H = M.worteHeilen(L);
                for (const z of H.zeilen) zeilen.push(z), n.push(z.split(":")[0]);
                L = H.liste;
                if (n.length) fs.writeFileSync(path.join(o.baum, ...TAFEL.worte.split("/")), JSON.stringify(L, null, 1) + "\n");
                return n;
            });
            if (!neuAkten.length && !geheilt.length && !neuWorte.length) return aus({ nichts: true, vorher, nachher: vorher, neu: [] });
            const k2 = uhr("buche-2", () => o.lauf(path.join("vision", "buche-2.cjs"), [], o.baum));
            const k2Z = String(k2.stdout || "").split(/\r?\n/);
            const summe = k2Z.find((z) => /^KARTE 2: /.test(z));
            if (k2.status !== 0 || !summe) return aus({ fehler: "vision/buche-2.cjs Exit " + k2.status + (summe ? "" : " ohne „KARTE 2:“") + ": " + zeile(k2), vorher }); // prettier-ignore
            const s1 = lies("vision/karte-2-stand.json");
            const nachher = s1 ? s1.heute : null;
            const h1 = heuteAus(lies(TAFEL.karte));
            const bewegt = [...h1].filter(([id, x]) => x !== h0.get(id)).map(([id, x]) => id + " heute " + (h0.has(id) ? h0.get(id) : "—") + " → " + x);
            const neu = [...h1].filter(([id, x]) => x > (h0.get(id) || 0)).map(([id, x]) => id + " S" + x);
            const st = uhr("stufe", () => g(["add", "-A", "--", ...BUCH_STUFE.filter((d) => d.startsWith(":") || fs.existsSync(path.join(o.baum, d)))])); // prettier-ignore
            if (st.status !== 0) return aus({ fehler: "git add: " + zeile(st), vorher, nachher });
            if (o.trocken) return aus({ trocken: true, vorher, nachher, summe, neu, bewegt, akten: neuAkten, geheilt,gestuft: g(["diff", "--cached", "--name-status"]).stdout.trim().split(/\r?\n/).filter(Boolean) }); // prettier-ignore
            const betreff = `Karte 2 ${nachher} von ${(s1 && s1.sprossen) || 1718}: gebucht aus der Mappe (${o.wer || "?"}) · ${vorher} → ${nachher}${neu.length ? " · " + neu.join(", ").slice(0, 160) : ""}`; // prettier-ignore
            const cm = g(["-c", "user.name=" + (o.wer || "lande"), "-c", "user.email=lande@anazh.invalid", "commit", "-q", "-m", betreff, "-m", [summe, ...bewegt, ...neuAkten, ...zeilen].join("\n").slice(0, 6000)]); // prettier-ignore
            if (cm.status !== 0) return aus({ fehler: "git commit: " + zeile(cm), vorher, nachher });
            // DER ZWEIG LIEF WEITER: trägt er seit der Basis nur fremde Akten (keine Karte), setzt sich die Buchung obenauf (cherry-pick);
            // änderte ein anderer die Karte selbst (eine andere Landung buchte), wird neu gebucht — buche-2 zählt dann beide
            let kopf = g(["rev-parse", "HEAD"]).stdout.trim();
            let basis = g(["rev-parse", "HEAD^"]).stdout.trim();
            for (let w = 0; w < 6; w++) {
                const p = uhr("schub", () => g(["push", "-q", "origin", "HEAD:refs/heads/" + TAFEL.zweig]));
                if (p.status === 0) return aus({ commit: kopf, vorher, nachher, summe, neu, bewegt, akten: neuAkten, geheilt,...(v || w ? { versuche: v + w + 1 } : {}) }); // prettier-ignore
                if (!/non-fast-forward|fetch first|rejected|cannot lock ref|failed to update ref|stale info/i.test(String(p.stderr || p.stdout))) return aus({ fehler: "git push " + TAFEL.zweig + ": " + zeile(p), vorher, nachher }); // prettier-ignore
                if (uhr("holen", () => holen(() => g(["fetch", "-q", "origin", holRef(TAFEL.zweig)]))).status !== 0) break;
                const fremd = g(["diff", "--name-only", basis, "origin/" + TAFEL.zweig]).stdout.trim().split(/\r?\n/).filter(Boolean);
                const karteFremd = fremd.filter((d) => !/^vision\/richter\//.test(d));
                if (karteFremd.length) {
                    zeilen.push("der Zweig änderte die Karte selbst (" + karteFremd.slice(0, 3).join(", ") + ") — neu holen, neu buchen");
                    break;
                }
                basis = g(["rev-parse", "origin/" + TAFEL.zweig]).stdout.trim();
                if (g(["checkout", "-q", "-f", "--detach", basis]).status !== 0) break;
                const cp = g(["-c", "user.name=" + (o.wer || "lande"), "-c", "user.email=lande@anazh.invalid", "cherry-pick", kopf]);
                if (cp.status !== 0) {
                    g(["cherry-pick", "--abort"]);
                    zeilen.push("die Buchung setzt sich nicht obenauf: " + zeile(cp));
                    break;
                }
                kopf = g(["rev-parse", "HEAD"]).stdout.trim();
                zeilen.push("der Zweig lief um " + fremd.length + " Datei(en) weiter (Schub " + (w + 1) + ") — die Buchung setzt sich obenauf");
            }
            zeilen.push("der Zweig lief weiter (Versuch " + (v + 1) + ") — neu holen, neu buchen");
        }
        return aus({ fehler: "der Schub der Buchung stand nach " + (o.versuche || 4) + " Versuchen nicht", vorher });
    } finally {
        try {
            fs.rmSync(sperre, { force: true });
        } catch {}
    }
}
// die Dauer je Glied in EINER Zeile („holen 3,1 s · buche-2 11,9 s …“) — ein langsames Glied steht beim Namen, bevor es eine Frist reißt
const gliederText = (g) => Object.entries(g || {}).filter(([, ms]) => ms >= 50).map(([n, ms]) => n + " " + (ms / 1000).toFixed(1).replace(".", ",") + " s").join(" · "); // prettier-ignore

// DER STAND DER KARTE AM ZWEIG (rein bis auf git): gebucht n von N, wann und von wem zuletzt geändert → { heute, sprossen, um, commit, wer }
function karteStandAm(git, ref = "origin/" + TAFEL.zweig) {
    const s = git(["show", ref + ":vision/karte-2-stand.json"]);
    const l = git(["log", "-1", "--format=%H%x09%cI%x09%an%x09%s", ref, "--", "vision/karte-2-stand.json"]);
    if (s.status !== 0 || l.status !== 0) return null;
    try {
        const j = JSON.parse(s.stdout);
        const [commit, um, wer, betreff] = l.stdout.trim().split("\t");
        return { heute: j.heute, sprossen: j.sprossen, um, commit, wer, betreff: String(betreff || "").slice(0, 160) };
    } catch {
        return null;
    }
}

// DIE SAAT-AKTE IST GEFALLEN (buch8): sie schrieb nach vision/richter/welt/, den nur `tafel-buch` las — die Zahl über N Saaten steht jetzt
// im K der Mappe (`<leiter>#<n> <wort>`, das Anteil-Wort der Liste mit), gebucht bei `lande`. Wer sie noch ruft, hört es beim Namen
function saatAkte() {
    throw new Error("saatAkte fiel (buch8 8.12.): die Zahl über die Saaten gehört ins K der Mappe — `schritt K --blatt \"<leiter>#<n> <wort> | <Soll> | <vorher> | <nachher>\"`, `lande` bucht sie"); // prettier-ignore
}

// DER SELBSTTEST (rein bis auf einen Wegwerf-Klon mit eigenem origin): → [Fehler …]
function selbsttest() {
    const f = [];
    // DIE AKTEN AUS DEM K
    {
        const worte = worteAus({
            sprossen: [
                { leiter: "erleben.bild.himmel", n: 2, heute: 1, richter: "Belichtungskurve über 24 h gegen Referenzkurve, max. Abweichung ≤ 0,3 EV", woerter: [], teil: [{ wort: "max_abweichung_ev", richtung: "≤", soll: 0.3, einheit: "EV" }] }, // prettier-ignore
                { leiter: "a.b", n: 3, heute: 2, richter: "x", woerter: [{ wort: "luecke_pct", richtung: "≤", soll: 2, einheit: "%" }, { wort: "anteil", richtung: "≥", soll: 0.9, einheit: "zahl" }] }, // prettier-ignore
                { leiter: "a.b", n: 2, heute: 2, richter: "y", woerter: [{ wort: "kanten", richtung: ">", soll: 0, einheit: "zahl" }] },
                { leiter: "c.d", n: 1, heute: 0, richter: "z", woerter: [], grund: "kein Vergleich" },
                { leiter: "e.f", n: 1, heute: 0, richter: "v", woerter: [{ wort: "abw_pct", richtung: "≤", soll: 30, einheit: "%" }], blind: ["Blindpaar Glutbild gegen Lava-Foto (2AFC ≤ 85 %)"] }, // prettier-ignore
            ],
        });
        const heute = new Map([["erleben.bild.himmel", 1], ["a.b", 2], ["c.d", 0], ["e.f", 0]]); // prettier-ignore
        const A = (zeilen, x = {}) => mappeAkten({ K: { zeilen }, worte, heute, kopf: "4717074e" + "0".repeat(32), autor: "licht2", geraet: "radeon", tuer: 4496, mappe: "m.html", bild: "b.png", datum: "2026-12-08T19:00:00Z", ...x }); // prettier-ignore
        const kurz = (r) => [r.akten.map((a) => a.datei + " " + a.akte.geraete[0].richter.urteil).join(), r.nicht.map((n) => n.id + ": " + n.grund.slice(0, 22)).join(" / ")].join(" | "); // prettier-ignore
        const faelle = [
            // die Zelle gekürzt (40 Zeichen): der Anfang des Worts genügt; die Bildzeit daneben ist kein Wort und stört nicht
            ["GRÜN", [["erleben.bild.himmel#2 max_abweichung", "≤ 0,3 EV", "0,61", "0,18"], ["Bildzeit", "≤ 33 ms", "8,4", "8,5"]], {}, "erleben.bild.himmel.2.4717074e-mappe.json GRÜN | "],
            // zwei Wörter, das zweite erbt die Sprosse der Zeile davor; „S3“ statt „#3“
            ["erbt", [["a.b S3 luecke pct", "≤ 2 %", "4", "1,5"], ["anteil", "≥ 0,9", "0,5", "0,95"]], {}, "a.b.3.4717074e-mappe.json GRÜN | "],
            ["fehlt", [["a.b#3 luecke_pct", "≤ 2", "4", "1,5"]], {}, " | a.b#3: das K trägt anteil nic"],
            ["ohne Bild", [["a.b#3 luecke_pct", "≤ 2", "4", "1,5"], ["anteil", "≥ 0,9", "", "0,95"]], { bild: null }, " | a.b#3: die Mappe trägt kein B"],
            ["Gegen-Akte", [["a.b#2 kanten", "> 0", "3", "0"]], {}, "a.b.2.4717074e-mappe.json ROT | "],
            // die Nacht des 10.12. (ankunft2 an B1b): das Wort nie gemessen, „0 | 0“ — nimmt nie; „– | 0“ ebenso
            ["ungemessen", [["a.b#2 kanten", "> 0", "0", "0"]], {}, " | a.b#2: ungemessen — kanten vo"],
            ["vorher leer", [["a.b#2 kanten", "> 0", "–", "0"]], {}, " | a.b#2: ungemessen — kanten vo"],
            ["außer Soll ungebucht", [["a.b#3 luecke_pct", "≤ 2", "1", "3"], ["anteil", "≥ 0,9", "1", "1"]], {}, " | a.b#3: außer Soll an einer un"],
            ["gebucht", [["a.b#2 kanten", "> 0", "0", "4"]], {}, " | a.b#2: steht schon gebucht (h"],
            ["kein Maß", [["c.d#1 irgendwas", "≤ 1", "2", "0"]], {}, " | c.d#1: die Wortliste nennt ke"],
            ["ohne Namen", [["max_abweichung_ev", "≤ 0,3", "0,6", "0,18"]], {}, " | K: das K nennt keine Spro"],
            // die blinde Sprosse (vulkan#1 am 10.12.: GRÜN im K, 214 → 214 in der Buchung) schreibt keine Akte, sie nennt den Prüfer-Weg
            // (werkzeug2, A1) das blinde Maß ist ein Muss-Wort: ungemessen hält es (vulkan#1 am 11.12.: Abkühlkurve 11,8 % grün, das
            // Blindpaar nie im K), außer Soll ist es rot (87,6 % > 85 %), gemessen im Soll geht die Sprosse zum Prüfer
            ["blind", [["e.f#1 abw_pct", "≤ 30", "36", "14,5"], ["blindpaar_2afc_pct", "≤ 85 %", "97,5", "80"]], {}, " | e.f#1: blind (Blindpaar Glutb"],
            ["blind ungemessen", [["e.f#1 abw_pct", "≤ 30", "36", "11,8"]], {}, " | e.f#1: das K trägt blindpaar_"],
            ["blind rot", [["e.f#1 abw_pct", "≤ 30", "36", "11,8"], ["blindpaar_2afc_pct", "≤ 85 %", "97,5", "87,6"]], {}, " | e.f#1: außer Soll an einer un"],
            // die Mutante (buchtAus ohne das blinde Wort, der Stand vor A1): GRÜN auf der Abkühlkurve allein → der Nerv reißt
            ["Mutante blind", [["e.f#1 abw_pct", "≤ 30", "36", "11,8"]], { mutante: "blind" }, " | e.f#1: NERV blindHaelt: e.f#1"],
        ];
        for (const [name, zeilen, x, soll] of faelle) {
            const ist = kurz(A(zeilen, x));
            if (ist !== soll) f.push("mappeAkten (" + name + "): „" + ist + "“ statt „" + soll + "“");
        }
        // (platz1, A1) die Zeile BUCHUNG einer blinden Sprosse mit grünem K sagt WARTET, nie GRÜN — die Schlange schließt über ihr nicht
        const zB = A(faelle.find((x) => x[0] === "blind")[1]).zeile;
        if (!/^BUCHUNG e\.f#1 WARTET — blind \(/.test(zB) || /e\.f#1 GRÜN/.test(zB)) f.push("buchungMitWarten: die blinde Sprosse steht im Rumpf nicht als WARTET: " + zB.slice(0, 160)); // prettier-ignore
        const g = A(faelle[0][1]).akten[0];
        if (!g || g.akte.sprosse !== 2 || !g.akte.nerv || g.akte.nerv.woerter[0].wert !== 0.18 || g.akte.soll !== worte.get("erleben.bild.himmel 2").richter || g.akte.sha.length !== 40) f.push("mappeAkten: die Form der Akte " + JSON.stringify(g || null).slice(0, 240)); // prettier-ignore
        // DER NERV DER GEGEN-AKTE: die Akte ff8853d1 der Nacht, wie sie im Buch steht (ohne vorher) → reißt mit Ort, Wert und Täter; die
        // echte Gegen-Akte (vorher 3 → 0) → still; eine GRÜN-Akte → still
        const nacht = { leiter: "same.preis.ankunft", sprosse: 2, nerv: { art: "ROT", quelle: "mappe: das K des Machers bei lande (scripts/lib/mappe.cjs buchtAus → tafel-akte.cjs mappeAkten)", autor: "ankunft2", tuer: 4496, woerter: [{ wort: "boots_geraet", wert: 0, richtung: "≥", soll: 4, einheit: "zahl" }] } }; // prettier-ignore
        const echt = A(faelle[4][1]).akten[0];
        const nv = [gegenAkteHaelt(nacht), echt && gegenAkteHaelt(echt.akte), gegenAkteHaelt(g && g.akte)];
        if (nv[0] !== "NERV GEGEN-AKTE: same.preis.ankunft S2 — boots_geraet vorher – → 0 (≥ 4): kein Verlust in diesem Lauf, ein ungemessenes Wort nimmt nie · Täter ankunft2 Tür 4496" || nv[1] !== null || nv[2] !== null) f.push("gegenAkteHaelt: " + nv.map(String).join(" / ")); // prettier-ignore
        // die HALBE BUCHUNG: die Akte 90199fe036 (teilen#2, ein Wort für zwei Teilsätze) reißt beim Namen des offenen Teilsatzes; mit dem
        // Wort am zweiten Teilsatz → still
        const wp = { wort: "bildpaar_pixe", vorher: 0.14, wert: 0.889, richtung: "≥", soll: 0.75, quelle: "Lin 2014", gesetzt: { zeile: "Bildpaar gleich Werk an beiden Tueren" } }; // prettier-ignore
        const halb = { leiter: "erleben.schoepfen.teilen", sprosse: 2, soll: "B (anderes Gerät, Speicher leer) sieht das Werk; Bildpaar A ↔ B gleich ± Rauschen", nerv: { art: "GRÜN", quelle: "mappe: …", autor: "platz3", woerter: [wp] } }; // prettier-ignore
        const ganz = { ...halb, nerv: { ...halb.nerv, woerter: [wp, { wort: "werke_b", vorher: 0, wert: 1, richtung: "≥", soll: 1, gesetzt: { zeile: "Werk im Speicher von B" } }] } }; // prettier-ignore
        const hv = [gegenAkteHaelt(halb), gegenAkteHaelt(ganz)];
        if (!/Teilsatz „B \(anderes Gerät, Speicher leer\) sieht das Werk“ trägt kein Wort.*Täter platz3/.test(hv[0] || "") || hv[1] !== null) f.push("gegenAkteHaelt, halbe Buchung: " + hv.map(String).join(" / ")); // prettier-ignore
        if (!echt || echt.akte.nerv.woerter[0].vorher !== 3) f.push("mappeAkten: die Gegen-Akte trägt ihr vorher nicht (" + JSON.stringify(echt && echt.akte.nerv.woerter) + ")"); // prettier-ignore
    }
    // holen: die Sperre der Spur wartet und holt noch einmal, ein anderer Fehler endet beim ersten Ruf
    {
        let n = 0, m = 0; // prettier-ignore
        const h1 = holen(() => (++n < 3 ? { status: 1, stderr: "error: cannot lock ref 'refs/remotes/origin/x'" } : { status: 0 }));
        const h2 = holen(() => (++m, { status: 128, stderr: "fatal: anderes" }));
        if ([n, h1.status, m, h2.status].join() !== "3,0,1,128") f.push("holen: " + [n, h1.status, m, h2.status].join());
    }
    // DIE BUCHUNG IM BUCH-BAUM (bucheMappe) an einem Wegwerf-origin: punkte-maschine trägt eine Karte mit a heute 0, ein buche-2, das die
    // Mappe-Akten zählt, und 3 Tafel-Akten unter vision/richter/welt — die erste Buchung legt den dünnen Baum an (ohne welt, ohne stamm),
    // hebt a S1 und schiebt EINEN Commit, obenauf über eine fremde Akte, die im Rennen kam; die zweite derselben Akte findet nichts
    {
        const db = fs.mkdtempSync(path.join(os.tmpdir(), "mappe-buch-"));
        const gb = (cwd) => (args, cwd2) => {
            const r = require("child_process").spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd: cwd2 || cwd, encoding: "utf8" });
            return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
        };
        let läufe = 0;
        const lauf = (datei, args, cwd) => {
            läufe++;
            const r = require("child_process").spawnSync(process.execPath, [datei, ...args], { cwd, encoding: "utf8" });
            return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
        };
        try {
            const o = path.join(db, "o.git"), k = path.join(db, "k"), baum = path.join(db, "k", "artifacts", "buch-baum"); // prettier-ignore
            gb(db)(["init", "-q", "--bare", o]);
            gb(db)(["clone", "-q", o, k]);
            const G = gb(k);
            const schreib = (d, t) => (fs.mkdirSync(path.dirname(path.join(k, d)), { recursive: true }), fs.writeFileSync(path.join(k, d), t));
            schreib("vision/meisterkarte-2.json", JSON.stringify({ gruppen: [{ kriterien: [{ id: "a", heute: 0, sprossen: [{ nr: 1, richter: "Wort a" }] }, { id: "b", heute: 2, sprossen: [] }] }] })); // prettier-ignore
            schreib("vision/karte-2-stand.json", JSON.stringify({ sprossen: 9, heute: 2 }) + "\n");
            schreib("vision/buche-2.cjs", 'const fs=require("fs");const k=JSON.parse(fs.readFileSync("vision/meisterkarte-2.json","utf8"));const d=fs.readdirSync("vision/richter").filter(n=>/^a\\.1\\..*-mappe\\.json$/.test(n));const h=d.some(n=>JSON.parse(fs.readFileSync("vision/richter/"+n,"utf8")).soll==="Wort a")?1:0;k.gruppen[0].kriterien[0].heute=h;fs.writeFileSync("vision/meisterkarte-2.json",JSON.stringify(k));fs.writeFileSync("vision/karte-2-stand.json",JSON.stringify({sprossen:9,heute:2+h})+"\\n");console.log("KARTE 2: "+(2+h)+" von 9 gebucht");\n'); // prettier-ignore
            for (let i = 0; i < 3; i++) schreib("vision/richter/welt/t." + i + ".abcdef12-radeon.json", "{}\n");
            schreib("meisterkarte-quelle/punkte/punkte.cjs", "1;\n");
            schreib("meisterkarte-quelle/punkte/messung/gross.json", "{}\n");
            schreib("stamm/fremd.js", "1;\n");
            schreib(TAFEL.worte, JSON.stringify({ sprossen: [{ leiter: "a", n: 1, hash: "h1", woerter: [], grund: "nennt kein Maß", teil: [] }] }) + "\n"); // prettier-ignore
            G(["add", "-A"]);
            G(["commit", "-q", "-m", "basis"]);
            for (const z of [TAFEL.zweig, "main", "welt"]) G(["push", "-q", "origin", "HEAD:refs/heads/" + z]);
            // das Rennen: vor dem ersten Schub der Buchung schiebt eine andere Hand eine Akte (keine Karte) — die Buchung setzt sich obenauf
            let rennen = true;
            const gitR = (args, cwd2) => {
                if (rennen && args[0] === "push" && cwd2 === baum) {
                    rennen = false;
                    schreib("vision/richter/z.1.abcdef12-mappe.json", "{}\n");
                    G(["add", "vision/richter/z.1.abcdef12-mappe.json"]); // (nie -A: der Buch-Baum liegt in diesem Klon)
                    G(["commit", "-q", "-m", "fremde Akte"]);
                    G(["push", "-q", "origin", "HEAD:refs/heads/" + TAFEL.zweig]);
                }
                return gb(k)(args, cwd2);
            };
            const akte = { datei: "a.1.4717074e-mappe.json", akte: { leiter: "a", sprosse: 1, sha: "4717074e" + "0".repeat(32), datum: "d", soll: null, geraete: [{ geraet: "radeon", richter: { wert: "w 1 (≤ 2)", urteil: "GRÜN" } }], nerv: { art: "GRÜN" } } }; // prettier-ignore
            const B = (x) => bucheMappe({ repo: k, baum, git: gitR, lauf, akten: [akte], wer: "licht2", ...x });
            // das Wort der masslosen Sprosse geht im selben Kopf ins Buch (plan/worte.json), nie neben ihm
            const r1 = B({ woerter: [{ leiter: "a", n: 1, hash: "h1", wort: { wort: "x", richtung: "≥", soll: 1, quelle: "Q 2015", gesetzt: { um: "u", von: "v", kopf: "k" } } }] }); // prettier-ignore
            G(["fetch", "-q", "origin", TAFEL.zweig]);
            const wB = JSON.parse(G(["show", "origin/" + TAFEL.zweig + ":" + TAFEL.worte]).stdout || "{}").sprossen || [];
            const zw = [wB.length, wB[0] && (wB[0].woerter || []).map((w) => w.wort + w.richtung + w.soll + " " + w.quelle).join(), wB[0] && "grund" in wB[0]].join(" | "); // prettier-ignore
            if (zw !== "1 | x≥1 Q 2015 | false") f.push("bucheMappe (das Wort ins Buch): " + zw);
            const oben = G(["ls-tree", "-r", "--name-only", "origin/" + TAFEL.zweig, "vision/richter/"]).stdout.includes("z.1.abcdef12-mappe.json");
            const st = karteStandAm(G);
            const dünn = fs.existsSync(path.join(baum, "vision", "buche-2.cjs")) && fs.existsSync(path.join(baum, "meisterkarte-quelle", "punkte", "punkte.cjs")) && !fs.existsSync(path.join(baum, "vision", "richter", "welt")) && !fs.existsSync(path.join(baum, "stamm")) && !fs.existsSync(path.join(baum, "meisterkarte-quelle", "punkte", "messung")); // prettier-ignore
            const z1 = [r1.fehler || "", r1.vorher, r1.nachher, (r1.neu || []).join(), !!r1.commit, r1.versuche, oben, st && st.heute, dünn, läufe, typeof r1.glieder["buche-2"], G(["log", "-1", "--format=%s", "origin/" + TAFEL.zweig]).stdout.trim().slice(0, 47)].join(" | "); // prettier-ignore
            if (z1 !== " | 2 | 3 | a S1 | true | 2 | true | 3 | true | 1 | number | Karte 2 3 von 9: gebucht aus der Mappe (licht2)") f.push("bucheMappe (erste Buchung): " + z1); // prettier-ignore
            const r2 = B();
            if (!r2.nichts || r2.fehler || läufe !== 1) f.push("bucheMappe (dieselbe Akte noch einmal): " + JSON.stringify(r2).slice(0, 200) + " · Läufe " + läufe);
            // DIE HEILUNG: die falsche Gegen-Akte der Nacht steht am Zweig → ein Lauf ohne Akte (`heilen`) nimmt sie heraus, bucht und
            // schiebt; der zweite findet nichts mehr
            G(["fetch", "-q", "origin", TAFEL.zweig]);
            G(["reset", "-q", "--hard", "origin/" + TAFEL.zweig]);
            schreib("vision/richter/b.2.ff8853d1-mappe.json", JSON.stringify({ leiter: "b", sprosse: 2, nerv: { art: "ROT", quelle: "mappe: das K", autor: "ankunft2", tuer: 4496, woerter: [{ wort: "boots_geraet", wert: 0, richtung: "≥", soll: 4 }] } })); // prettier-ignore
            G(["add", "vision/richter/b.2.ff8853d1-mappe.json"]);
            G(["commit", "-q", "-m", "falsche Gegen-Akte"]);
            G(["push", "-q", "origin", "HEAD:refs/heads/" + TAFEL.zweig]);
            const r3 = B({ akten: [], heilen: true });
            G(["fetch", "-q", "origin", TAFEL.zweig]);
            const steht = G(["ls-tree", "-r", "--name-only", "origin/" + TAFEL.zweig, "vision/richter/"]).stdout.includes("b.2.ff8853d1-mappe.json");
            const r4 = B({ akten: [], heilen: true });
            const z3 = [r3.fehler || "", !!r3.commit, (r3.geheilt || []).join(), steht, läufe, !!r4.nichts].join(" | ");
            if (z3 !== " | true | b.2.ff8853d1-mappe.json | false | 2 | true") f.push("bucheMappe (die Heilung): " + z3);
            if (fs.existsSync(baum + ".sperre")) f.push("bucheMappe: die Sperre des Baums blieb liegen");
        } catch (e) {
            f.push("bucheMappe (Fixtur): " + String(e.message).slice(0, 200));
        } finally {
            fs.rmSync(db, { recursive: true, force: true });
        }
    }
    return f;
}

module.exports = { TAFEL, SPROSSE_NAME, holRef, holen, worteAus, heuteAus, richterIn, gegenAkteHaelt, mappeAkten, buchungMitWarten, bucheMappe, gliederText, karteStandAm, saatAkte, selbsttest }; // prettier-ignore

// DER GRIFF DER HEILUNG: `node scripts/lib/tafel-akte.cjs --heilen [--trocken]` — derselbe Buch-Baum wie `lande` (artifacts/werkbank/
// buch-baum am Hauptbaum des Geräts), ohne Akte: jede stehende Gegen-Akte, deren Nerv reißt, fällt, buche-2 rechnet, der Zweig nimmt es
if (require.main === module && process.argv.includes("--heilen")) {
    const cp = require("child_process");
    const ruf = (bin, args, cwd) => {
        const r = cp.spawnSync(bin, args, { cwd, encoding: "utf8", maxBuffer: 1 << 28, windowsHide: true });
        return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || String(r.error || "") };
    };
    const repo = path.resolve(__dirname, "..", "..");
    const haupt = path.dirname(path.resolve(repo, ruf("git", ["rev-parse", "--git-common-dir"], repo).stdout.trim() || ".git"));
    const r = bucheMappe({ repo, baum: path.join(haupt, "artifacts", "werkbank", "buch-baum"), git: (a, cwd) => ruf("git", a, cwd), lauf: (d, a, cwd) => ruf(process.execPath, [d, ...a], cwd), akten: [], heilen: true, wer: process.env.WERKBANK_AUTOR || "heilen", trocken: process.argv.includes("--trocken") }); // prettier-ignore
    for (const z of [...(r.zeilen || []), ...(r.bewegt || []), ...(r.gestuft || []).map((y) => "gestuft " + y)]) console.log("  " + z);
    console.log(r.fehler ? "HEILUNG ROT: " + r.fehler : r.nichts ? "HEILUNG: keine Gegen-Akte reißt — nichts zu heilen" : "HEILUNG: Karte 2 " + r.vorher + " → " + r.nachher + (r.commit ? " · " + String(r.commit).slice(0, 10) : " (trocken)") + " · " + gliederText(r.glieder)); // prettier-ignore
    process.exitCode = r.fehler ? 1 : 0;
} else if (require.main === module && process.argv.includes("--selbsttest")) {
    const f = selbsttest();
    console.log(f.length ? "SELBSTTEST ROT — " + f.join("\n  ") : "SELBSTTEST GRÜN — die Akte aus dem K, der Nerv der Gegen-Akte, die Buchung und die Heilung im Buch-Baum");
    process.exitCode = f.length ? 1 : 0;
}
