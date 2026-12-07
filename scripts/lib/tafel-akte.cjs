// DIE TAFEL-AKTE AUS DEM NERV (Hebel 1, Koordinator 4.12. 12:36: „die Buchung folgt dem Nerv, für JEDE Leiter, in EINEM Schnitt“).
// Leser: scripts/werkbank.cjs `folge` (jede offene Welt, ohne Schalter; die Klasse aus ihrer Karte, `klasseAus`).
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
//   · der Preis kommt passiv aus DERSELBEN stehenden Welt (der Bild-Zeit-Ring `_preisFenster`, EIN Lese-Akt); bricht das Fenster,
//     trägt die Akte `preis: { fehlt }` beim Grund, nie eine schwache Zahl.
// Die Akte geht als Commit auf punkte-maschine nach vision/richter/welt/ (git-Plumbing in einem Wegwerf-Index: kein Arbeitsbaum wird
// berührt; abgewiesen → fetch und neu, nie force). Form: vision/richter/welt/mensch.netz.gestalt.1.faf40bc7-radeon.json.
"use strict";
// DIE STRENGE RICHTUNG (Koordinator 4.12., Klasse Lesefehler): „<“ und „>“ halten nur echt darunter oder darüber, „≤“ und „≥“
// auch an der Grenze — „Höhe gegen den Wind > 0“ hält bei 0 nicht
const richtungHält = (r, x, soll) => (r === "≤" ? x <= soll : r === "<" ? x < soll : r === ">" ? x > soll : x >= soll);

const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");

const TAFEL = Object.freeze({ zweig: "punkte-maschine", karte: "vision/meisterkarte-2.json", worte: "plan/worte.json", dir: "vision/richter/welt", klassen: ["radeon", "gtx"], tore: ["same.preis"], nachwacheSeitS: 300 }); // prettier-ignore

// DER ZWEIG KOMMT MIT SEINEM NAMEN (buch7 7.12.): der Klon der Radeon holt nach remote.origin.fetch nur main · integ-probe ·
// koordination · welt — `git fetch origin punkte-maschine` füllte FETCH_HEAD, origin/punkte-maschine stand seit 5.12. 13:52 still,
// und jeder Leser des Zweigs (Buch, Wortliste, Stand der Karte, der Buch-Baum) las zwei Tage alt. Wer den Zweig holt, holt ihn mit
// seiner Spur: holRef(z) → „+refs/heads/z:refs/remotes/origin/z“
const holRef = (z) => "+refs/heads/" + z + ":refs/remotes/origin/" + z;
// DAS HOLEN WARTET AUF DIE SPUR (buch7 7.12., gemessen 04:52 an der Radeon): die Folge und das Kind der Buchung holen dieselbe Spur
// im selben Klon — „cannot lock ref 'refs/remotes/origin/punkte-maschine': is at … but expected …“ riss die Buchung nach 30 s. Ein
// Holen, das an der Sperre der Spur scheitert, holt nach einer kurzen Pause noch einmal (bis 6×, Pausen ≤ 9 s); jeder andere Fehler
// endet sofort. ruf() → { status, stdout, stderr }
function holen(ruf) {
    let r = ruf();
    for (let v = 1; v < 6 && r.status !== 0 && /cannot lock ref|unable to update local ref|.lock': File exists/i.test(String(r.stderr || r.stdout)); v++) {
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300 * v + Math.floor(Math.random() * 300));
        r = ruf();
    }
    return r;
}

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
    const hält = (w, x) => typeof x === "number" && richtungHält(w.richtung, x, w.soll);
    return W.woerter.filter((w) => !hält(w, m.get(w.wort).wert)).map((w) => "das Soll des Buchs reißt: " + w.wort + " " + m.get(w.wort).wert + " " + w.einheit + " (" + w.richtung + " " + w.soll + ")"); // prettier-ignore
}

// DER ANTEIL DER SAATEN (Koordinator 4.12., „≥ 0,8 von 20 Saaten“, „≥ 80 % der Saaten“): die Liste trägt `anteil` ({ richtung, x, n,
// woerter }) — die Anteil-Wörter urteilen über die Saaten (tafel-buch: GRÜNE Saaten ÷ gesehene Saaten), nie an EINER Saat: ihre Akte
// muss sie nicht tragen. Fehlt an einer Saat ein Wort, das dort urteilt, oder trägt es keine Zahl (NaN), ist das Maß dort NICHT
// ANWENDBAR: die Akte entsteht doch („UNANWENDBAR“, `tafel.unanwendbar`) — sie zählt im Nenner und ist nicht grün; ohne Anteil fällt
// die Saat wie bisher in `nicht`. (rein) W, masse → { aus: Set der Anteil-Wörter, urteilt: [Wörter, die an der Saat urteilen], fehlt: [Wort] }
function anteilAn(W, masse) {
    const aus = new Set((W && W.anteil && W.anteil.woerter) || []);
    const urteilt = ((W && W.woerter) || []).filter((w) => !aus.has(w.wort));
    const m = new Map((masse || []).map((x) => [x.wort, x]));
    const fehlt = W && W.anteil ? urteilt.filter((w) => !m.has(w.wort) || typeof m.get(w.wort).wert !== "number" || !Number.isFinite(m.get(w.wort).wert)).map((w) => w.wort) : []; // prettier-ignore
    return { aus, urteilt, fehlt };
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

// DIE STUNDE IST TEIL DES SCHLÜSSELS (werk21, 7.12.; DENKWEISE Satz 8: ein Gedächtnis trägt seinen VOLLEN Schlüssel): bis hier hieß
// eine Akte `leiter.n.k8-gerät-ort8` — die Folge schrieb sie zu der Stunde, zu der die Welt eben stand, und die nächste Lesung am
// selben Kopf überschrieb sie. So kippte erleben.bild.himmel S1 ohne Änderung am Werk (Akten am selben Gesetz: 0,02 EV zur hohen,
// 4,04 EV zur tiefen Sonne — 12387370b2f, a9c4362aa8c, 5fd28a12d5c, 9e4570aaf99), und planet.kosmos.ereignisse S1 ebenso.
// Jetzt trägt die Akte die Stunde ihrer Lesung (`welt.stunde`, `tafel.stunde`) und ihr Band im Namen (`-hHH`, je STUNDE_BAND h):
// das ROT der tiefen Sonne steht neben dem GRÜN des Mittags am selben Kopf, keine Lesung löscht die andere. Nennt das Wort des
// Buchs eine Stunde („Mittag“, „am dunklen Himmel“), schreibt die Folge die Akte NUR zu ihr (`stundeAusWort`), sonst beim Namen.
// Band: das Datenmodell von Prometheus (prometheus.io, „Data model“: jede Reihe ist eindeutig durch Namen UND alle Labels — fehlt ein
// Label, fallen zwei Reihen in eine, die springt); SQL GROUP BY — der Schlüssel, der fehlt, macht die jüngste Zeile zur einzigen.
// Das Fenster gilt nur, wo das Wort EINE Stunde nennt; vergleicht es Stunden („Mittag/Abend“, „Tag/Nacht“, „20 → 4 Uhr“) oder sieht
// es aus dem Orbit (die Nachtseite liegt zu jeder Stunde des Spielers), liest die Folge zu jeder Stunde und das Band im Namen trennt sie
const STUNDE_BAND = 3;
const STUNDE_WORTE = [
    [/\bMittag/i, 11, 13, "Mittag"],
    [/\bMorgen/i, 5, 8, "Morgen"],
    [/\bAbend/i, 17, 20, "Abend"],
    [/\bNacht|dunkl\w* Himmel|Sternhimmel|Milchstraße/i, 22, 4, "Nacht"],
];
const STUNDE_VERGLEICH = /\bTag\b|Mitternacht|Uhrzeit|\d\s*Uhr|Dämmerung|24 h|aufgang|untergang|Orbit|Nachtseite|aus \d+ km|Fremdwelt|Mars/i;
// das Wort → { von, bis, name } (Stunden, `bis` < `von` heißt über Mitternacht) oder null (das Wort nennt keine oder mehrere Stunden)
function stundeAusWort(wort) {
    const w = String(wort || "");
    const F = STUNDE_WORTE.filter(([re]) => re.test(w));
    if (F.length !== 1 || STUNDE_VERGLEICH.test(w)) return null;
    const [, von, bis, name] = F[0];
    return { von, bis, name };
}
const stundeIn = (h, F) => (F.von <= F.bis ? h >= F.von && h < F.bis : h >= F.von || h < F.bis);
const hhmm = (h) => { const m = Math.round(h * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; }; // prettier-ignore

// DIE KANDIDATEN (rein): je Sprosse des Stands (`_sprossenStand` wie `werkbank karte`: { id, masse, rot, wo, richter, seitS, akt })
// die Akte, wenn sie GRÜN ist und die nächste ihrer Leiter, und ihr Gesetz das Wort des Buchs trägt; sonst beim Namen in `nicht`
// (eine ROTE Sprosse und eine, die nicht die nächste ist, schweigen — sie sind keine Akte und kein Fehler).
// Das Wort: trägt die Wortliste (o.worte, worteAus) Wörter für die Sprosse, prüft die Folge sie mechanisch (jedes Wort steht in der
// Zeile und hält das Soll des Buchs) und die Akte trägt den Hash der Liste — kein Eintrag in SPROSSE_RICHTER nötig. Ein Eintrag in
// AnazhRealm.SPROSSE_RICHTER mit dem Hash des Buchs (von Hand geprüft, eigene Namen) gilt als Übergang vor der Liste.
// o = { sprossen, buch, worte?, kopf, gelandet, geraet, port, ort, datum }
function kandidaten(o) {
    const akten = [], nicht = [], tore = [];
    for (const s of o.sprossen || []) {
        const m = /^(.+) S(\d+)$/.exec(String(s.id || ""));
        // DIE ORT-AKTE (Koordinator 4.12., Schranke b über die Akten): die Folge schreibt je Ort, den die Seite sah (`jeOrt` des Stands),
        // eine Akte mit den Werten DIESES Orts — GRÜN ODER ROT, ab dem ersten Ort; sonst wählte die Folge die Orte aus. Die Akte heißt
        // nach Ort (`ort8`): eine neue Akte desselben Geräts überschreibt nie einen anderen Ort, die Orte vor einem Neu-Laden stehen als
        // eigene Akten. Die Mindestzahl hält ALLEIN tafel-buch über die Vereinigung (je Ort der jüngste Kopf, der schlechteste Wert)
        if (!m) continue;
        const [leiter, n] = [m[1], Number(m[2])], B = o.buch.get(leiter);
        // DAS TOR (same.preis, Koordinator 4.12. 18:41): keine Leiter des Buchs, das Ship-Tor von v1.0 — keine Akte, sein Urteil in `tore`
        if (!B && TAFEL.tore.includes(leiter)) {
            const M = s.masse || [];
            const rot = M.filter((x) => !(typeof x.wert === "number" && richtungHält(x.richtung, x.wert, x.soll))).map((x) => x.wort);
            tore.push({ id: s.id, urteil: s.schweigt ? "STILL" : rot.length ? "ROT" : "GRÜN", grund: s.schweigt || null, rot, masse: M });
            continue;
        }
        if (!B) {
            nicht.push({ id: s.id, grund: "die Leiter steht nicht im Buch (" + TAFEL.karte + ")" });
            continue;
        }
        // die nächste Sprosse schreibt jede Akte; eine GEBUCHTE schreibt nur ihr ROT (die Nachwache: das Buch nimmt sie, punkte.cjs tafelBuchUrteil)
        if (n > B.heute + 1) continue;
        const gebucht = n <= B.heute;
        // DIE NACHWACHE HÖRT NUR EIN ROT, DAS STEHT (Meister 5.12., Fund am Neuladen der Meister-Welt 05:28 + 05:32: zwei Minuten danach
        // schrieb die Folge gebuchten Sprossen ROT mit Maßen ohne Proben — rho 0 · p 1, „ohne Zahl“): eine gebuchte Sprosse fällt erst,
        // wenn ihr Riss `nachwacheSeitS` Sekunden der WELT-UHR steht (`seitS` des Stands; ein Neuladen baut die Welt in 150–210 s) und
        // jedes Maß des Orts eine Zahl trägt — eine Zeile ohne Zahl hat nicht gemessen
        if (gebucht && !(Number.isFinite(s.seitS) && s.seitS >= TAFEL.nachwacheSeitS)) continue;
        const wort = B.richter[n], W = o.worte && o.worte.get(leiter + " " + n);
        const h = Number.isFinite(o.uhr) ? ((((o.uhr % 1) + 1) % 1) * 24) : null; // prettier-ignore
        const F = stundeAusWort(wort);
        if (F && h != null && !stundeIn(h, F)) {
            nicht.push({ id: s.id, grund: `das Wort nennt die Stunde ${F.name} (${F.von}–${F.bis} Uhr, „${wort}“), die Welt steht bei ${hhmm(h)} — die Akte wartet auf ihre Stunde` }); // prettier-ignore
            continue;
        }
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
            // mit Anteil prüft die Liste nur die Wörter, die an der Saat urteilen und dort stehen (ein fehlendes ist „nicht anwendbar“)
            const A0 = anteilAn(W, s.masse);
            const W0 = W.anteil ? { ...W, woerter: A0.urteilt.filter((w) => !A0.fehlt.includes(w.wort)) } : W;
            const r = worteReissen(s.masse, W0).filter((x) => !/^das Soll des Buchs reißt/.test(x));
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
        const haelt = (x) => typeof x.wert === "number" && richtungHält(x.richtung, x.wert, x.soll);
        const je = Array.isArray(s.jeOrt) && s.jeOrt.length ? s.jeOrt : [{ ort: s.wo || "", masse: s.masse }];
        for (const p of je) {
            const M = p.masse || [];
            const mitListe = !!(W && W.woerter && W.woerter.length && hash === W.hash);
            const A = mitListe ? anteilAn(W, M) : { aus: new Set(), urteilt: [], fehlt: [] };
            const unanwendbar = A.fehlt;
            const Wp = mitListe && W.anteil ? { ...W, woerter: A.urteilt.filter((w) => !unanwendbar.includes(w.wort)) } : W;
            const buchRot = mitListe ? worteReissen(M, Wp).filter((x) => /^das Soll des Buchs reißt/.test(x)) : [];
            const M1 = M.filter((x) => !A.aus.has(x.wort));
            const gruen = !unanwendbar.length && M.length > 0 && M1.every(haelt) && !buchRot.length;
            const marke = unanwendbar.length ? "UNANWENDBAR" : gruen ? "GRÜN" : "ROT";
            if (gebucht && (marke !== "ROT" || M.some((x) => typeof x.wert !== "number"))) continue;
            const wo = String(p.ort == null || p.ort === "" ? o.ort || "" : p.ort);
            const akte = {
                leiter,
                sprosse: n,
                sha: o.kopf,
                gelandet: !!o.gelandet,
                datum: o.datum,
                welt: { stehend: true, port: o.port, geraet: o.geraet, ort: wo || o.ort || null, ...(o.saat != null ? { saat: String(o.saat) } : {}), ...(h != null ? { stunde: hhmm(h) } : {}) }, // prettier-ignore
                tafel: {
                    masse: Object.fromEntries(M.map((x) => [x.wort, x.wert])),
                    soll: M.map((x) => ({ wort: x.wort, richtung: x.richtung, soll: x.soll, ...(x.einheit ? { einheit: x.einheit } : {}) })),
                    richter: hash,
                    wort: hash === s.richter ? "AnazhRealm.SPROSSE_RICHTER" : TAFEL.worte,
                    ...(W && W.blind ? { blind: W.blind } : {}),
                    wo: wo || o.ort || "",
                    ...(o.saat != null ? { saat: String(o.saat) } : {}),
                    urteil: marke,
                    ...(unanwendbar.length ? { unanwendbar } : {}),
                    raum: s.raum || "ort",
                    ...(h != null ? { stunde: Math.floor(h / STUNDE_BAND) * STUNDE_BAND, ...(F ? { stundeWort: F.name } : {}) } : {}),
                    orte: Number.isFinite(s.orte) ? s.orte : null,
                    zeile: marke + " " + s.id + ": " + (unanwendbar.length ? "das Maß ist an dieser Saat nicht anwendbar (" + unanwendbar.join(", ") + ") · " : "") + M.map((x) => x.wort + " " + zahl(x) + " (" + x.richtung + " " + x.soll + ")").join(" · ") + (wo ? " · am Ort " + wo : "") + (buchRot.length ? " · " + buchRot.join(" · ") : "") + (s.akt ? " · Akt " + s.akt.nr + " " + s.akt.autor : ""), // prettier-ignore
                    quelle: "werkbank folge (Ort-Akte der Gesetz-Zeile `_sprosse`, je Ort, den die Seite sah)",
                },
                preis: null,
            };
            const ort8 = require("crypto").createHash("sha1").update(wo || "-").digest("hex").slice(0, 8);
            const hb = h != null ? "-h" + String(Math.floor(h / STUNDE_BAND) * STUNDE_BAND).padStart(2, "0") : "";
            akten.push({ id: s.id, datei: leiter + "." + n + "." + k8 + "-" + o.geraet + "-" + ort8 + hb + ".json", akte });
        }
    }
    return { akten, nicht, tore };
}

// DER SCHUB (git-Plumbing): die Akten als EIN Commit auf origin/<zweig> unter dir/, in einem Wegwerf-Index — kein Arbeitsbaum, kein
// Zweig des Baums wird berührt. Eine Akte, die der Zweig schon trägt, fährt nicht noch einmal. Abgewiesen: fetch und neu (höchstens
// `versuche`), nie force. git(arg, env) → { status, stdout, stderr }. → { commit, neu: [datei] } | { nichts } | { fehler }
const SCHUB_BUENDEL = 200;
function schiebe(git, akten, o = {}) {
    const zweig = o.zweig || TAFEL.zweig, dir = o.dir || TAFEL.dir, fern = o.fern || "origin";
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tafel-akte-"));
    const env = { GIT_INDEX_FILE: path.join(tmp, "index") };
    const zeile = (r) => String(r.stderr || r.stdout || "").trim().split("\n")[0].slice(0, 200);
    // DER SCHUB SETZT NEU AUF, BIS ER STEHT (fluss 6): ein abgewiesener Schub, weil der Zweig weiterlief (non-fast-forward · fetch
    // first · cannot lock ref), holt neu und setzt neu auf — bis zur Frist, mit einer Pause, die die Rennenden entzerrt. Bis hier
    // gab er nach drei Versuchen auf („3× abgewiesen“) und die Akte der Folge fehlte; jeder andere Fehler endet sofort beim Namen
    const frist = o.fristMs || 180000; // die Summe der Pausen (gate:altlasten Warte-Wand: gezählt, nie die Wanduhr)
    const rennen = /non-fast-forward|fetch first|rejected|cannot lock ref|failed to update ref|stale info/i;
    let zuletzt = "";
    try {
        for (let v = 0, pausen = 0; v === 0 || pausen < frist; v++) {
            const pause = v ? Math.min(1500, 150 * v + Math.floor(Math.random() * 250)) : 0;
            if (pause) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, pause);
            pausen += pause;
            const f = holen(() => git(["fetch", "-q", fern, zweig]));
            if (f.status !== 0) return { fehler: "git fetch " + fern + " " + zweig + ": " + zeile(f) };
            const basis = git(["rev-parse", "FETCH_HEAD"]).stdout.trim();
            // DER SCHUB IST GEBÜNDELT (Koordinator 4.12., 146 Saat-Akten: je Akte ein cat-file, ein hash-object und ein update-index am Index
            // von ≈ 98 000 Dateien, ≈ 1,2 s je Akte — der Zweig zog schneller weiter, „3× abgewiesen“): EIN ls-tree für das, was der Zweig
            // trägt, dann hash-object und update-index je BÜNDEL von SCHUB_BUENDEL Pfaden (die Befehlszeile bleibt unter der Wand von Windows)
            const da = git(["ls-tree", "--name-only", basis, dir + "/"]);
            if (da.status !== 0) return { fehler: "git ls-tree: " + zeile(da) };
            const traegt = new Set(da.stdout.split("\n").filter(Boolean));
            const neu = akten.filter((a, i) => !traegt.has(dir + "/" + a.datei) && akten.findIndex((b) => b.datei === a.datei) === i);
            if (!neu.length) return { nichts: true };
            const lies = git(["read-tree", basis], env);
            if (lies.status !== 0) return { fehler: "git read-tree: " + zeile(lies) };
            const je = o.buendel || SCHUB_BUENDEL;
            for (let b = 0; b < neu.length; b += je) {
                const teil = neu.slice(b, b + je);
                const pfade = teil.map((a) => {
                    const d = path.join(tmp, a.datei);
                    fs.writeFileSync(d, JSON.stringify(a.akte, null, 1) + "\n");
                    return d;
                });
                const blob = git(["hash-object", "-w", ...pfade]);
                const ids = blob.stdout.trim().split("\n");
                if (blob.status !== 0 || ids.length !== teil.length) return { fehler: "git hash-object: " + zeile(blob) };
                const u = git(["update-index", "--add", ...teil.flatMap((a, i) => ["--cacheinfo", "100644," + ids[i].trim() + "," + dir + "/" + a.datei])], env); // prettier-ignore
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
            if (p.status === 0) return { commit: c.stdout.trim(), neu: neu.map((a) => a.datei), ...(v ? { versuche: v + 1 } : {}) };
            zuletzt = String(p.stderr || p.stdout || "");
            if (!rennen.test(zuletzt)) return { fehler: "git push " + fern + " " + zweig + ": " + zeile(p) };
        }
        return { fehler: "der Schub nach " + zweig + " stand binnen " + Math.round((o.fristMs || 180000) / 1000) + " s nicht — zuletzt: " + zuletzt.trim().split("\n")[0].slice(0, 200) }; // prettier-ignore
    } finally {
        fs.rmSync(tmp, { recursive: true, force: true });
    }
}

// DIE KLASSE DES GERÄTS AUS SEINER KARTE (buch7 7.12.: die Folge der Radeon lief seit 5.12. 13:52 ohne den Schalter `--tafel … --geraet`,
// den ein Koordinator am Start vergessen kann — 0 Akten, 0 Buchungen in 38 h): die Welt nennt ihr zeichnendes Gerät selbst (WebGL
// UNMASKED_RENDERER, wie stamm/dirigent-regler.js die Holz-Wahl fragt); AMD → radeon, NVIDIA → gtx (OMEN und GTX 1050 schrieben beide als
// „gtx“, 8 058 Akten bis 5.12.). Eine Software-Karte oder ein anderer Hersteller gehört keiner Klasse — keine Akte, beim Namen. (rein)
function klasseAus(sig) {
    const s = String(sig || "").toLowerCase();
    if (!s || /swiftshader|llvmpipe|lavapipe|software|microsoft basic/.test(s)) return null;
    if (/\bamd\b|radeon/.test(s)) return "radeon";
    if (/nvidia|geforce|\bgtx\b|\brtx\b|quadro/.test(s)) return "gtx";
    return null;
}

// DIE BUCHUNG AUS DER STEHENDEN WELT (buch7 7.12., Schöpfer 3.12.: „punktemaschine und sprossen, aus dem system heraus“): bis hier buchte
// allein der Buch-Dienst (zug/dienst/buche-dienst.sh auf punkte-maschine) — eine Schleife, die jemand starten musste, im Arbeitsbaum des
// Koordinators; am 5.12. 10:43 trug der Baum eine Hand-Änderung (DENKWEISE.md), jeder Lauf fiel an „Your local changes … would be
// overwritten by merge“, um 11:37 stand die Schleife still, und Karte 2 blieb 38 h auf 206. Jetzt bucht die Folge, die die Akte schreibt,
// selbst: in EINEM dünnen Buch-Baum, den nur sie hält (git worktree, sparse: vision · plan · meisterkarte-quelle/punkte — die Orte, die
// tafel-buch und buche-2 lesen), auf origin/punkte-maschine zurückgesetzt vor jedem Lauf (eine Hand dort ist nie Arbeit), dieselben zwei
// Läufe wie buche.sh (punkte.cjs tafel-buch → vision/buche-2.cjs), EIN Commit, Schub nur nach punkte-maschine; abgewiesen → neu holen,
// neu buchen (die Läufe sind am selben Stand gleich). Band: DORA 2024 (Accelerate State of DevOps) — die Spitze bringt eine Änderung in
// < 1 Tag zur Wirkung, 127× schneller als die Unteren; hier Akte → Buchung in Minuten.
// o = { repo (ein Baum des Klons), baum (Pfad des Buch-Baums), git(args, cwd, env) → { status, stdout, stderr }, lauf(datei, args, cwd)
// → { status, stdout, stderr }, versuche, wer, trocken } → { vorher, nachher, neu: [„leiter Sn“], commit?, nichts?, fehler?, ms, zeilen }
// DER KEGEL DES BUCH-BAUMS (sparse, cone): vision · plan · meisterkarte-quelle/punkte/stationen — der Kegel trägt die Dateien der
// Eltern mit (punkte.cjs, stand.json), nie ihre anderen Ordner: meisterkarte-quelle/punkte/messung wiegt 17 GB (die Mess-Scheiben der
// 330er-Karte, gelesen 7.12. an der Radeon), die erste Folge-Buchung mit dem ganzen Ordner stand nach Minuten noch im checkout
const BUCH_ORTE = ["vision", "plan", "meisterkarte-quelle/punkte/stationen"];
const BUCH_STUFE = ["vision/meisterkarte-2.json", "vision/meisterkarte-2.html", "vision/karte-2-stand.json", ":(glob)vision/richter/*-tafel*.json"]; // prettier-ignore
function bucheKarte(o) {
    const t0 = Date.now();
    const zeilen = [];
    const g = (args, cwd) => o.git(args, cwd || o.baum);
    const zeile = (r) => String(r.stderr || r.stdout || "").trim().split("\n").pop().slice(0, 200);
    const lies = (d) => {
        try {
            return JSON.parse(fs.readFileSync(path.join(o.baum, ...d.split("/")), "utf8"));
        } catch {
            return null;
        }
    };
    const stand = () => lies("vision/karte-2-stand.json");
    // je Leiter ihr heute (die Karte vor und nach buche-2): welche Sprosse hob die Buchung, welche fiel
    const heuteJe = () => new Map([].concat(...((lies("vision/meisterkarte-2.json") || {}).gruppen || []).map((x) => (x.kriterien || []).map((k) => [k.id, Number(k.heute) || 0])))); // prettier-ignore
    // der Baum: fehlt er, legt die Folge ihn an (einmal je Gerät); ein toter Eintrag eines gelöschten Baums fällt vorher (worktree prune)
    if (!fs.existsSync(path.join(o.baum, ".git"))) {
        g(["worktree", "prune"], o.repo);
        const f = holen(() => g(["fetch", "-q", "origin", holRef(TAFEL.zweig)], o.repo));
        if (f.status !== 0) return { fehler: "git fetch " + TAFEL.zweig + ": " + zeile(f), ms: Date.now() - t0, zeilen };
        const a = g(["worktree", "add", "-q", "--no-checkout", "--detach", o.baum, "origin/" + TAFEL.zweig], o.repo);
        if (a.status !== 0) return { fehler: "der Buch-Baum entsteht nicht (git worktree add): " + zeile(a), ms: Date.now() - t0, zeilen };
        zeilen.push("der Buch-Baum entstand in " + Math.round((Date.now() - t0) / 1000) + " s: " + o.baum);
    }
    // der Kegel gilt an JEDEM Lauf (ein Baum mit altem oder halbem Kegel wird dünn, bevor er dem Zweig folgt)
    const kegel = g(["sparse-checkout", "list"]);
    if (kegel.status !== 0 || kegel.stdout.trim().split(/\r?\n/).join() !== BUCH_ORTE.join()) {
        const s = g(["sparse-checkout", "set", "--cone", ...BUCH_ORTE]);
        if (s.status !== 0) return { fehler: "der Buch-Baum wird nicht dünn (git sparse-checkout): " + zeile(s), ms: Date.now() - t0, zeilen };
        zeilen.push("der Kegel des Buch-Baums: " + BUCH_ORTE.join(" · "));
    }
    let vorher = null;
    for (let v = 0; v < (o.versuche || 6); v++) {
        const f = holen(() => g(["fetch", "-q", "origin", holRef(TAFEL.zweig), holRef("main"), holRef("welt")]));
        if (f.status !== 0) return { fehler: "git fetch: " + zeile(f), ms: Date.now() - t0, zeilen };
        const c = g(["checkout", "-q", "-f", "--detach", "origin/" + TAFEL.zweig]);
        if (c.status !== 0) return { fehler: "der Buch-Baum folgt " + TAFEL.zweig + " nicht: " + zeile(c), ms: Date.now() - t0, zeilen };
        g(["clean", "-fdq", "--", ...BUCH_ORTE]);
        const s0 = stand();
        if (vorher === null) vorher = s0 ? s0.heute : null;
        const h0 = heuteJe();
        const tb = o.lauf(path.join("meisterkarte-quelle", "punkte", "punkte.cjs"), ["tafel-buch"], o.baum);
        const tbZ = String(tb.stdout || "").split(/\r?\n/);
        if (tb.status !== 0) return { fehler: "punkte.cjs tafel-buch Exit " + tb.status + ": " + zeile(tb), vorher, ms: Date.now() - t0, zeilen };
        zeilen.push(...tbZ.filter((z) => /^ {2}TAFEL-BUCH .*: (GRÜN|ROT) an /.test(z) && !/\(steht schon\)/.test(z)).map((z) => z.trim().slice(0, 240)), tbZ.filter((z) => /^TAFEL-BUCH: /.test(z)).pop() || "tafel-buch ohne Summe"); // prettier-ignore
        const k2 = o.lauf(path.join("vision", "buche-2.cjs"), [], o.baum);
        const k2Z = String(k2.stdout || "").split(/\r?\n/);
        const summe = k2Z.find((z) => /^KARTE 2: /.test(z));
        if (k2.status !== 0 || !summe) return { fehler: "vision/buche-2.cjs Exit " + k2.status + (summe ? "" : " ohne „KARTE 2:“") + ": " + zeile(k2), vorher, ms: Date.now() - t0, zeilen }; // prettier-ignore
        const s1 = stand();
        const nachher = s1 ? s1.heute : null;
        const h1 = heuteJe();
        const bewegt = [...h1].filter(([id, h]) => h !== h0.get(id)).map(([id, h]) => id + " heute " + (h0.has(id) ? h0.get(id) : "—") + " → " + h);
        // (eine Datei, die der Lauf nicht schrieb und der Zweig nicht trägt, fehlt der Stufe; das Muster der Richter-Akten fasst neu und gelöscht)
        const add = g(["add", "-A", "--", ...BUCH_STUFE.filter((d) => d.startsWith(":") || fs.existsSync(path.join(o.baum, d)) || g(["ls-files", "--error-unmatch", d]).status === 0)]); // prettier-ignore
        if (add.status !== 0) return { fehler: "git add: " + zeile(add), vorher, nachher, ms: Date.now() - t0, zeilen };
        if (g(["diff", "--cached", "--quiet"]).status === 0) return { nichts: true, vorher, nachher, summe, neu: [], ms: Date.now() - t0, zeilen };
        const neu = [...h1].filter(([id, h]) => h > (h0.get(id) || 0)).map(([id, h]) => id + " S" + h);
        // TROCKEN (der Vorversuch des Machers): alles wie echt, gestuft im Buch-Baum — kein Commit, kein Schub
        if (o.trocken) return { trocken: true, vorher, nachher, summe, neu, bewegt, gestuft: g(["diff", "--cached", "--name-status"]).stdout.trim().split(/\r?\n/).filter(Boolean), ms: Date.now() - t0, zeilen }; // prettier-ignore
        const betreff = `Karte 2 ${nachher} von ${(s1 && s1.sprossen) || 1718}: gebucht aus der stehenden Welt (Folge ${o.wer || "?"}) · ${vorher} → ${nachher}${neu.length ? " · " + neu.join(", ").slice(0, 160) : ""}`; // prettier-ignore
        const cm = g(["-c", "user.name=folge", "-c", "user.email=folge@anazh.invalid", "commit", "-q", "-m", betreff, "-m", [summe, ...bewegt, ...zeilen].join("\n").slice(0, 6000)]); // prettier-ignore
        if (cm.status !== 0) return { fehler: "git commit: " + zeile(cm), vorher, nachher, ms: Date.now() - t0, zeilen };
        // DIE AKTEN LAUFEN WEITER (buch7 7.12., gemessen an der Radeon): drei Folgen schieben alle 3–4 min Akten nach
        // vision/richter/welt/, tafel-buch braucht ≈ 3,5 min — wer nach jedem verlorenen Schub neu bucht, verliert jedes Rennen. Trägt
        // der Zweig seit der Basis NUR neue Akten, setzt sich die Buchung obenauf (cherry-pick, ihre Dateien berührt keine Akte); die
        // neuen Akten bucht der nächste Lauf. Erst wenn ein anderer die Karte selbst änderte, wird neu gebucht.
        let kopf = g(["rev-parse", "HEAD"]).stdout.trim();
        let basis = g(["rev-parse", "HEAD^"]).stdout.trim();
        for (let w = 0; w < 8; w++) {
            const p = g(["push", "-q", "origin", "HEAD:refs/heads/" + TAFEL.zweig]);
            if (p.status === 0) return { commit: kopf, vorher, nachher, summe, neu, bewegt, ms: Date.now() - t0, zeilen, ...(v || w ? { versuche: v + w + 1 } : {}) }; // prettier-ignore
            if (!/non-fast-forward|fetch first|rejected|cannot lock ref|failed to update ref|stale info/i.test(String(p.stderr || p.stdout))) return { fehler: "git push " + TAFEL.zweig + ": " + zeile(p), vorher, nachher, ms: Date.now() - t0, zeilen }; // prettier-ignore
            if (holen(() => g(["fetch", "-q", "origin", holRef(TAFEL.zweig)])).status !== 0) break;
            const fremd = g(["diff", "--name-only", basis, "origin/" + TAFEL.zweig]).stdout.trim().split(/\r?\n/).filter(Boolean);
            if (fremd.some((d) => !d.startsWith("vision/richter/welt/"))) {
                zeilen.push("der Zweig änderte die Karte selbst (" + fremd.filter((d) => !d.startsWith("vision/richter/welt/")).slice(0, 3).join(", ") + ") — neu holen, neu buchen"); // prettier-ignore
                break;
            }
            basis = g(["rev-parse", "origin/" + TAFEL.zweig]).stdout.trim();
            if (g(["checkout", "-q", "-f", "--detach", basis]).status !== 0) break;
            const cp = g(["-c", "user.name=folge", "-c", "user.email=folge@anazh.invalid", "cherry-pick", kopf]);
            if (cp.status !== 0) {
                g(["cherry-pick", "--abort"]);
                zeilen.push("die Buchung setzt sich nicht obenauf: " + zeile(cp));
                break;
            }
            kopf = g(["rev-parse", "HEAD"]).stdout.trim();
            zeilen.push("der Zweig lief um " + fremd.length + " Akte(n) weiter (Schub " + (w + 1) + ") — die Buchung setzt sich obenauf");
        }
        zeilen.push("der Zweig lief weiter (Versuch " + (v + 1) + ") — neu holen, neu buchen");
    }
    return { fehler: "der Schub der Buchung stand nach " + (o.versuche || 6) + " Versuchen nicht", vorher, ms: Date.now() - t0, zeilen };
}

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

// DER SELBSTTEST (rein bis auf einen Wegwerf-Klon mit eigenem origin): → [Fehler …]
// DIE SAAT-AKTE DES KERN-LAUFS (Koordinator 4.12., „Buch-Zahl gilt, nie weniger“): eine Welt-Zeile mit „N Saaten“ bucht über N
// VERSCHIEDENE Saaten (punkte.cjs tafel-buch). Die Saaten kommen aus dem Kern-Lauf, den der Macher für seinen Kopf ohnehin in node
// fährt — EIN Lauf des Gesetzes über N Saaten, je Saat EINE Zeile:
//     require("./scripts/lib/tafel-akte.cjs").saatAkte({ leiter, n, saat, masse, kopf })
// masse wie `_sprosse` ([{ wort, wert, richtung, soll, einheit }]), kopf ohne Angabe HEAD des Baums. Die Akten sammeln sich im
// Prozess; an seinem Ende (process „exit“, oder `saatSchieben()` von Hand) prüft EIN Schub sie gegen Buch und Wortliste auf
// origin/punkte-maschine (dieselbe Prüfung wie die Folge: Wort, Einheit, Soll — GRÜN oder ROT je Saat) und legt sie als EIN Commit
// nach vision/richter/welt/ (…-kern-<saat>.json). Eine Kern-Akte beweist die Mechanik, nie das Erlebnis: tafel-buch bucht erst mit
// je einer GRÜNEN Welt-Akte der zwei Klassen (radeon, gtx) aus der Folge
const saatPuffer = [];
let saatAmEnde = false;
function saatAkte({ leiter, n, saat, masse, kopf, cwd } = {}) {
    if (!leiter || !Number.isInteger(n) || saat === undefined || saat === null || !Array.isArray(masse) || !masse.length)
        throw new Error("saatAkte({ leiter, n, saat, masse, kopf }): leiter, n (ganze Zahl), saat und masse [{ wort, wert, richtung, soll, einheit }] gehören dazu"); // prettier-ignore
    saatPuffer.push({ leiter, n, saat: String(saat), masse: masse.map((x) => ({ ...x })), kopf: kopf || null, cwd: cwd || process.cwd(), datum: new Date().toISOString() }); // prettier-ignore
    if (!saatAmEnde) {
        saatAmEnde = true;
        process.on("exit", () => {
            const r = saatSchieben();
            if (!r.nichts) process.stderr.write("saatAkte: " + (r.fehler ? "FEHLER " + r.fehler : (r.akten || 0) + " Akten" + (r.commit ? " → " + TAFEL.zweig + " " + r.commit.slice(0, 8) : "")) + (r.nicht && r.nicht.length ? " · nicht: " + r.nicht.map((x) => x.id + " Saat " + x.saat + ": " + x.grund).slice(0, 3).join(" · ") : "") + "\n"); // prettier-ignore
        });
    }
    return saatPuffer.length;
}
// (rein) die Saat-Akten aus dem Puffer: L [{ leiter, n, saat, masse, kopf, datum }], buch (buchAus), worte (worteAus), kopf des Baums,
// gelandet(kopf) → { akten, nicht }
function saatAktenAus(L, buch, worte, kopfBaum, gelandet) {
    const akten = [], nicht = [];
    for (const p of L) {
        const kopf = p.kopf || kopfBaum;
        const B = buch.get(p.leiter);
        if (B && p.n > B.heute + 1) {
            nicht.push({ id: p.leiter + " S" + p.n, saat: p.saat, grund: "nicht die nächste Sprosse (im Buch heute " + B.heute + ")" });
            continue;
        }
        const K = kandidaten({ sprossen: [{ id: p.leiter + " S" + p.n, masse: p.masse, raum: "welt", wo: "", richter: null }], buch, worte, kopf, gelandet: gelandet(kopf), geraet: "kern", port: null, ort: null, saat: p.saat, datum: p.datum }); // prettier-ignore
        nicht.push(...K.nicht.map((x) => ({ ...x, saat: p.saat })));
        for (const a of K.akten) {
            a.akte.welt = { stehend: false, kern: true, geraet: "node", saat: p.saat };
            Object.assign(a.akte.tafel, { wo: null, raum: "welt", zeile: a.akte.tafel.zeile + " · Saat " + p.saat, quelle: "Kern-Lauf des Machers (node, saatAkte): je Saat eine Akte — die Mechanik des Gesetzes, nie das Erlebnis" }); // prettier-ignore
            a.datei = p.leiter + "." + p.n + "." + String(kopf).slice(0, 8) + "-kern-" + crypto.createHash("sha1").update(p.saat).digest("hex").slice(0, 8) + ".json"; // prettier-ignore
            akten.push(a);
        }
    }
    return { akten, nicht };
}
function saatSchieben(o = {}) {
    if (!saatPuffer.length) return { nichts: true };
    const L = saatPuffer.splice(0);
    const cwd = o.cwd || L[0].cwd;
    const git = (args, env) => {
        const r = require("child_process").spawnSync("git", args, { cwd, encoding: "utf8", env: env ? { ...process.env, ...env } : process.env, maxBuffer: 1 << 28 }); // prettier-ignore
        return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
    };
    if (holen(() => git(["fetch", "-q", "origin", holRef(TAFEL.zweig), holRef("main")])).status !== 0) return { fehler: "git fetch origin " + TAFEL.zweig };
    const lies = (d) => {
        const r = git(["show", "origin/" + TAFEL.zweig + ":" + d]);
        return r.status === 0 ? JSON.parse(r.stdout) : null;
    };
    const karte = lies(TAFEL.karte);
    if (!karte) return { fehler: TAFEL.karte + " fehlt auf origin/" + TAFEL.zweig };
    // die Frage holt nie (GIT_NO_LAZY_FETCH, wie werkbank.cjs `gitDa`): der Kopf einer Saat, den der Klon nicht kennt, ist nicht gelandet
    const imMain = new Map();
    const gelandet = (k) => (imMain.has(k) ? imMain.get(k) : imMain.set(k, git(["merge-base", "--is-ancestor", k, "origin/main"], { GIT_NO_LAZY_FETCH: "1" }).status === 0).get(k)); // prettier-ignore
    const { akten, nicht } = saatAktenAus(L, buchAus(karte), worteAus(lies(TAFEL.worte)), require("./git-frage.cjs").gitFrageSync(cwd).kennung("HEAD") || "", gelandet); // prettier-ignore
    if (!akten.length) return { akten: 0, nicht };
    const s = schiebe(git, akten, { nachricht: "tafel: Saat-Akten " + [...new Set(akten.map((a) => a.id))].join(" · ") + " · " + akten.length + " Saaten (" + akten.filter((a) => a.akte.tafel.urteil === "GRÜN").length + " GRÜN) · Kern-Lauf" }); // prettier-ignore
    return { ...s, akten: akten.length, nicht };
}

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
    // DIE SAAT-AKTE (Kern-Lauf): drei Saaten, eine ROT — drei Akten je Saat (Kern, ohne Ort, welt), Dateien verschieden; eine Sprosse,
    // die nicht die nächste ist, beim Namen; eine Folge-Akte trägt ihre Saat
    {
        const SA = saatAktenAus(
            [{ saat: 7, wert: 1.25 }, { saat: 8, wert: 1.5 }, { saat: 9, wert: 3 }].map((x) => ({ leiter: "a.b.kamera", n: 1, saat: String(x.saat), masse: [M[0], { ...M[1], wert: x.wert }], kopf: null, datum: "2026-12-04T12:00:00Z" })).concat([{ leiter: "a.b.kamera", n: 2, saat: "7", masse: M, kopf: null, datum: "x" }]), // prettier-ignore
            new Map([["a.b.kamera", { heute: 0, richter: { 1: wort, 2: "x" } }]]),
            new Map(),
            "abcdef12aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
            () => true
        );
        // ohne Wortliste und ohne SPROSSE_RICHTER nennt die Zeile das Wort nicht: der Fall trägt den Übergang über masse nicht — darum hier
        // mit der Liste
        const W1 = new Map([["a.b.kamera 1", { hash: richterHash(wort), woerter: [{ wort: "standbilder", richtung: "≥", soll: 20 }, { wort: "luecke wasser %", richtung: "≤", soll: 2 }] }]]); // prettier-ignore
        const SB = saatAktenAus(
            [7, 8, 9].map((s, i) => ({ leiter: "a.b.kamera", n: 1, saat: String(s), masse: [M[0], { ...M[1], wert: [1.25, 1.5, 3][i] }], kopf: null, datum: "2026-12-04T12:00:00Z" })).concat([{ leiter: "a.b.kamera", n: 2, saat: "7", masse: M, kopf: null, datum: "x" }]), // prettier-ignore
            new Map([["a.b.kamera", { heute: 0, richter: { 1: wort, 2: "x" } }]]),
            W1,
            "abcdef12aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
            () => true
        );
        const z = [
            SA.akten.length,
            SB.akten.length,
            SB.akten.map((a) => a.akte.tafel.urteil).join("/"),
            new Set(SB.akten.map((a) => a.datei)).size,
            SB.akten.every((a) => a.akte.welt.kern === true && a.akte.welt.stehend === false && a.akte.tafel.raum === "welt" && a.akte.tafel.wo === null && a.akte.gelandet === true), // prettier-ignore
            SB.akten[0].akte.tafel.saat,
            /^a\.b\.kamera\.1\.abcdef12-kern-[0-9a-f]{8}\.json$/.test(SB.akten[0].datei),
            SB.nicht.map((x) => x.grund.slice(0, 25)).join(),
        ].join(" | ");
        if (z !== "0 | 3 | GRÜN/GRÜN/ROT | 3 | true | 7 | true | nicht die nächste Sprosse") f.push("saatAktenAus: " + z);
        const F = kandidaten({ sprossen: [s("a.b.kamera S1", { richter: richterHash(wort) })], buch, kopf: "5f5b8f81", gelandet: false, geraet: "gtx", port: 1, ort: "o", saat: 42, datum: "d" }); // prettier-ignore
        if (!(F.akten[0] && F.akten[0].akte.welt.saat === "42" && F.akten[0].akte.tafel.saat === "42")) f.push("kandidaten: die Folge-Akte trägt ihre Saat nicht " + JSON.stringify(F.akten[0] && F.akten[0].akte.welt)); // prettier-ignore
        // DER ANTEIL (Koordinator 4.12.): die Liste trägt `anteil` mit dem Anteil-Wort „saaten_pct“ — die Saat-Akte muss es nicht tragen;
        // Saat 7 hält, Saat 8 reißt (ROT), Saat 9 trägt luecke als NaN, Saat 10 trägt luecke nicht: beide UNANWENDBAR (eine Akte, nie „nicht“)
        const WA = new Map([["a.b.kamera 1", { hash: richterHash(wort), woerter: [{ wort: "standbilder", richtung: "≥", soll: 20 }, { wort: "luecke wasser %", richtung: "≤", soll: 2 }, { wort: "saaten_pct", richtung: "≥", soll: 80, einheit: "%" }], anteil: { richtung: "≥", x: 0.8, n: 4, woerter: ["saaten_pct"] } }]]); // prettier-ignore
        const SC = saatAktenAus(
            [[7, [M[0], { ...M[1], wert: 1.25 }]], [8, [M[0], { ...M[1], wert: 3 }]], [9, [M[0], { ...M[1], wert: NaN }]], [10, [M[0]]]].map(([s, masse]) => ({ leiter: "a.b.kamera", n: 1, saat: String(s), masse, kopf: null, datum: "d" })), // prettier-ignore
            new Map([["a.b.kamera", { heute: 0, richter: { 1: wort } }]]),
            WA,
            "abcdef12aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
            () => true
        );
        const za = [SC.akten.map((a) => a.akte.tafel.urteil).join("/"), SC.nicht.length, (SC.akten[3] && SC.akten[3].akte.tafel.unanwendbar || []).join(), /^UNANWENDBAR a\.b\.kamera S1: das Maß ist an dieser Saat nicht anwendbar \(luecke wasser %\)/.test((SC.akten[2] && SC.akten[2].akte.tafel.zeile) || "")].join(" | "); // prettier-ignore
        if (za !== "GRÜN/ROT/UNANWENDBAR/UNANWENDBAR | 0 | luecke wasser % | true") f.push("Anteil: " + za + " " + JSON.stringify(SC.nicht).slice(0, 200));
        // ohne Anteil fällt die Saat ohne Wort wie bisher in „nicht“
        const SD = saatAktenAus([{ leiter: "a.b.kamera", n: 1, saat: "10", masse: [M[0]], kopf: null, datum: "d" }], new Map([["a.b.kamera", { heute: 0, richter: { 1: wort } }]]), W1, "abcdef12aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", () => true); // prettier-ignore
        if (SD.akten.length || !SD.nicht.length) f.push("Anteil: ohne anteil wurde die Saat ohne Wort eine Akte " + JSON.stringify(SD).slice(0, 200));
    }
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
        // das Tor same.preis: keine Akte, kein „steht nicht im Buch“ — GRÜN, ROT beim Wort, STILL beim Grund
        const tor = (x) => kandidaten({ buch, worte: L(), kopf: "5f5b8f81aaaa", gelandet: true, geraet: "gtx", port: 4496, ort: "x", datum: "d", sprossen: [{ id: "same.preis S1", masse: [{ wort: "bild_p95_ms", wert: 30, richtung: "≤", soll: 34 }, { wort: "bild_max_ms", wert: x, richtung: "≤", soll: 101 }], rot: [], wo: "welt", raum: "welt", schweigt: x == null ? "Welt steht nicht (offen: wald 3)" : null }] }); // prettier-ignore
        const tz = [tor(80), tor(120), tor(null)].map((k) => k.akten.length + k.nicht.length + ":" + k.tore.map((y) => y.urteil + (y.rot.length ? " " + y.rot.join() : "") + (y.grund ? " " + y.grund : "")).join()).join(" | "); // prettier-ignore
        if (tz !== "0:GRÜN | 0:ROT bild_max_ms | 0:STILL bild_max_ms Welt steht nicht (offen: wald 3)") f.push("das Tor same.preis: " + tz);
        if (ueber.akten.length || ue.akten.length !== 1 || ue.akten[0].akte.tafel.wort !== "AnazhRealm.SPROSSE_RICHTER") f.push("worte: der Übergang SPROSSE_RICHTER vor der Liste " + JSON.stringify(ue).slice(0, 200)); // prettier-ignore
        const gw = nein.map((x) => (x.akten.length ? "AKTE" : x.nicht.map((y) => y.grund.slice(0, 24)).join())).join(" | ");
        if (!/^die Einheit weicht ab: s \| AKTE \| die Gesetz-Zeile trägt d \| die Wortliste ist älter $/.test(gw) || !nein[1].akten.length || nein[1].akten[0].akte.tafel.urteil !== "ROT" || !/das Soll des Buchs reißt: luecke wasser % 1\.8/.test(nein[1].akten[0].akte.tafel.zeile)) f.push("worte: nicht „" + gw + "“"); // prettier-ignore
    }
    // DIE KLASSE AUS DER KARTE: die Renderer-Texte der drei Geräte (ANGLE, wie Chrome sie nennt) und die Software-Karte
    {
        const k = ["ANGLE (AMD, AMD Radeon(TM) 890M Graphics (0x0000150E) Direct3D11 vs_5_0 ps_5_0, D3D11)", "ANGLE (NVIDIA, NVIDIA GeForce GTX 1050 (0x00001C81) Direct3D11 vs_5_0 ps_5_0, D3D11)", "ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU Direct3D11)", "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)", "ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)", null].map(klasseAus).join(); // prettier-ignore
        if (k !== "radeon,gtx,gtx,,,") f.push("klasseAus: " + k);
        // holen: die Sperre der Spur wartet und holt noch einmal, ein anderer Fehler endet beim ersten Ruf
        let n = 0, m = 0; // prettier-ignore
        const h1 = holen(() => (++n < 3 ? { status: 1, stderr: "error: cannot lock ref 'refs/remotes/origin/x'" } : { status: 0 }));
        const h2 = holen(() => (++m, { status: 128, stderr: "fatal: anderes" }));
        if ([n, h1.status, m, h2.status].join() !== "3,0,1,128") f.push("holen: " + [n, h1.status, m, h2.status].join());
    }
    // DIE BUCHUNG IM BUCH-BAUM (bucheKarte) an einem Wegwerf-origin: punkte-maschine trägt eine Karte mit heute 0, ein tafel-buch, das eine
    // Richter-Akte schreibt, und ein buche-2, das sie zählt — die erste Buchung legt den Baum an, hebt a S1 und schiebt EINEN Commit
    // nach punkte-maschine; die zweite findet nichts; eine Hand im Buch-Baum wird vor dem Lauf verworfen
    {
        const db = fs.mkdtempSync(path.join(os.tmpdir(), "tafel-buch-"));
        const gb = (cwd) => (args, cwd2) => {
            const r = require("child_process").spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd: cwd2 || cwd, encoding: "utf8" });
            return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
        };
        const lauf = (datei, args, cwd) => {
            const r = require("child_process").spawnSync(process.execPath, [datei, ...args], { cwd, encoding: "utf8" });
            return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
        };
        try {
            const o = path.join(db, "o.git"), k = path.join(db, "k"), baum = path.join(db, "k", "artifacts", "buch-baum");
            gb(db)(["init", "-q", "--bare", o]);
            gb(db)(["clone", "-q", o, k]);
            const G = gb(k);
            const schreib = (d, t) => (fs.mkdirSync(path.dirname(path.join(k, d)), { recursive: true }), fs.writeFileSync(path.join(k, d), t));
            schreib("vision/meisterkarte-2.json", JSON.stringify({ gruppen: [{ kriterien: [{ id: "a", heute: 0 }, { id: "b", heute: 2 }] }] }));
            schreib("vision/karte-2-stand.json", JSON.stringify({ sprossen: 9, heute: 2 }) + "\n");
            schreib("meisterkarte-quelle/punkte/punkte.cjs", 'const fs=require("fs");fs.mkdirSync("vision/richter",{recursive:true});fs.writeFileSync("vision/richter/a.1.abcdef12-tafel.json","{}\\n");console.log("  TAFEL-BUCH a S1: GRÜN an a.1.x-radeon.json am abcdef12 · radeon Preis fehlt → x");console.log("TAFEL-BUCH: 1 Tafel-Akten · 1 Sprossen · 1 buchbar");\n'); // prettier-ignore
            schreib("vision/buche-2.cjs", 'const fs=require("fs");const k=JSON.parse(fs.readFileSync("vision/meisterkarte-2.json","utf8"));const h=fs.existsSync("vision/richter/a.1.abcdef12-tafel.json")?1:0;k.gruppen[0].kriterien[0].heute=h;fs.writeFileSync("vision/meisterkarte-2.json",JSON.stringify(k));fs.writeFileSync("vision/karte-2-stand.json",JSON.stringify({sprossen:9,heute:2+h})+"\\n");console.log("KARTE 2: "+(2+h)+" von 9 gebucht");\n'); // prettier-ignore
            schreib("stamm/fremd.js", "1;\n");
            schreib("meisterkarte-quelle/punkte/messung/gross.json", "{}\n");
            G(["add", "-A"]);
            G(["commit", "-q", "-m", "basis"]);
            for (const z of [TAFEL.zweig, "main", "welt"]) G(["push", "-q", "origin", "HEAD:refs/heads/" + z]);
            // das Rennen: vor dem ersten Schub der Buchung schiebt eine Folge eine Akte — die Buchung setzt sich obenauf, tafel-buch läuft EINMAL
            let läufe = 0, rennen = true; // prettier-ignore
            const gitR = (args, cwd2) => {
                if (rennen && args[0] === "push" && cwd2 === baum) {
                    rennen = false;
                    schreib("vision/richter/welt/z.1.abcdef12-gtx.json", "{}\n");
                    G(["add", "vision/richter/welt"]); // (nie -A: der Buch-Baum liegt in diesem Klon)
                    G(["commit", "-q", "-m", "tafel: z S1 GRÜN"]);
                    G(["push", "-q", "origin", "HEAD:refs/heads/" + TAFEL.zweig]);
                }
                return gb(k)(args, cwd2);
            };
            const laufZ = (d, a, c) => ((läufe += /punkte\.cjs$/.test(d) ? 1 : 0), lauf(d, a, c));
            const B = (x) => bucheKarte({ repo: k, baum, git: gitR, lauf: laufZ, wer: "radeon", ...x });
            const r1 = B();
            G(["fetch", "-q", "origin", TAFEL.zweig]);
            const oben = G(["ls-tree", "-r", "--name-only", "origin/" + TAFEL.zweig, "vision/richter/welt/"]).stdout.includes("z.1.abcdef12-gtx.json"); // prettier-ignore
            if (rennen || läufe !== 1 || !oben || r1.versuche !== 2) f.push("bucheKarte (Rennen mit einer Akte): " + [rennen, läufe, oben, r1.versuche, r1.fehler].join(" | ")); // prettier-ignore
            const st = karteStandAm(G);
            const dünn = fs.existsSync(path.join(baum, "vision")) && fs.existsSync(path.join(baum, "meisterkarte-quelle", "punkte", "punkte.cjs")) && !fs.existsSync(path.join(baum, "stamm")) && !fs.existsSync(path.join(baum, "meisterkarte-quelle", "punkte", "messung")); // prettier-ignore
            const z1 = [r1.fehler || "", r1.vorher, r1.nachher, (r1.neu || []).join(), !!r1.commit, st && st.heute, dünn, G(["log", "-1", "--format=%s", "origin/" + TAFEL.zweig]).stdout.trim().slice(0, 40)].join(" | "); // prettier-ignore
            if (z1 !== " | 2 | 3 | a S1 | true | 3 | true | Karte 2 3 von 9: gebucht aus der stehend") f.push("bucheKarte (erste Buchung): " + z1);
            fs.writeFileSync(path.join(baum, "vision", "karte-2-stand.json"), "Hand\n");
            const r2 = B();
            if (!r2.nichts || r2.nachher !== 3 || r2.fehler) f.push("bucheKarte (zweite Buchung, Hand im Baum): " + JSON.stringify(r2).slice(0, 200));
        } catch (e) {
            f.push("bucheKarte (Fixtur): " + String(e.message).slice(0, 200));
        } finally {
            fs.rmSync(db, { recursive: true, force: true });
        }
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
        // der Eintrag im Baum des Zweigs, nie der Blob (werk 4: `cat-file -e <ref>:<pfad>` holt im Teil-Klon den ganzen Blob)
        const traegt = (git) => git(["ls-tree", "--name-only", "origin/" + TAFEL.zweig, "--", TAFEL.dir + "/" + a.datei]).stdout.trim() !== "";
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
        // DAS BÜNDEL über seine Grenze: fünf Akten zu je zwei Pfaden (drei Bündel), eine doppelt — alle fünf auf dem Zweig, keine zweimal
        const fuenf = [1, 2, 3, 4, 5].map((n) => ({ ...a, datei: "a.b.kamera.1.5f5b8f81-b" + n + ".json" }));
        const r4 = schiebe(G, [...fuenf, fuenf[2]], { buendel: 2 });
        pflicht(G, "fetch", "-q", "origin");
        const da4 = pflicht(G, "ls-tree", "--name-only", "origin/" + TAFEL.zweig, TAFEL.dir + "/").split("\n").filter((x) => /-b\d\.json$/.test(x));
        if (!r4.commit || da4.length !== 5) f.push("schiebe (Bündel): " + da4.length + " von 5 Akten auf dem Zweig " + JSON.stringify(r4));
        if (!schiebe(G, fuenf, { buendel: 2 }).nichts) f.push("schiebe (Bündel): getragene Akten fuhren erneut");
        // DAS RENNEN: vor jedem der ersten fünf Schübe zieht ein fremder Commit den Zweig weiter (non-fast-forward) — die Akte steht
        // am Ende trotzdem, alle fünf fremden Commits darunter (bis hier: „3× abgewiesen“, die Akte fehlte)
        let rennt = 5;
        const Gr = (arg, env) => {
            if (arg[0] === "push" && rennt-- > 0) {
                pflicht(G2, "pull", "-q", "--rebase", "origin", TAFEL.zweig);
                fs.writeFileSync(path.join(k2, "r" + rennt + ".txt"), "r\n");
                pflicht(G2, "add", "-A");
                pflicht(G2, "commit", "-q", "-m", "rennt " + rennt);
                pflicht(G2, "push", "-q", "origin", "HEAD:refs/heads/" + TAFEL.zweig);
            }
            return G(arg, env);
        };
        const b5 = { ...a, datei: "a.b.kamera.1.5f5b8f81-rennen.json" };
        const r5 = schiebe(Gr, [b5], { fristMs: 60000 });
        pflicht(G, "fetch", "-q", "origin");
        const log5 = pflicht(G, "log", "--format=%s", "origin/" + TAFEL.zweig);
        if (!r5.commit || (log5.match(/^rennt /gm) || []).length !== 5) f.push("schiebe (Rennen): die Akte stand nicht nach fünf Abweisungen " + JSON.stringify(r5));
    } catch (e) {
        f.push("schiebe (Fixtur): " + String(e.message).slice(0, 200));
    } finally {
        fs.rmSync(d, { recursive: true, force: true });
    }
    // DIE STUNDE IM SCHLÜSSEL (werk21): dasselbe Gesetz am selben Kopf, 0,02 EV zur hohen und 4,04 EV zur tiefen Sonne (die Akten von
    // erleben.bild.himmel S1 am 7.12.) — zwei Akten, zwei Namen, keine löscht die andere; ohne Uhr der Name von vorher
    const wh = "Himmels-Leuchtdichte gegen gemessenen Klarhimmel ±0,3 EV", wk = "5–10 je Stunde am dunklen Himmel; Spurlängen gegen Meteor-Kamera-Netze ±30 %"; // prettier-ignore
    const bh = buchAus({ gruppen: [{ kriterien: [{ id: "erleben.bild.himmel", heute: 0, sprossen: [{ nr: 1, richter: wh }] }, { id: "planet.kosmos.ereignisse", heute: 0, sprossen: [{ nr: 1, richter: wk }] }] }] }); // prettier-ignore
    const hs = (ev) => ({ id: "erleben.bild.himmel S1", masse: [{ wort: "himmels_leuchtdichte_gemessenen_klarhimmel_abw_ev", wert: ev, richtung: "≤", soll: 0.3 }], rot: [], wo: "", raum: "welt", richter: richterHash(wh), seitS: 5, akt: null }); // prettier-ignore
    const ks = { id: "planet.kosmos.ereignisse S1", masse: [{ wort: "stunde_dunklen_himmel_min", wert: 7, richtung: "≥", soll: 5 }], rot: [], wo: "", raum: "welt", richter: richterHash(wk), seitS: 5, akt: null }; // prettier-ignore
    const am = (uhr, sp) => kandidaten({ sprossen: sp, buch: bh, kopf: "04f0c42f80c0", gelandet: true, geraet: "gtx", port: 4496, ort: "x", saat: "anazh-realm-seed", uhr, datum: "d" }); // prettier-ignore
    const mittag = am(12.2 / 24, [hs(0.02)]).akten[0], frueh = am(7.5 / 24, [hs(4.04)]).akten[0];
    if (!mittag || !frueh || mittag.datei === frueh.datei || !/-h12\.json$/.test(mittag.datei) || !/-h06\.json$/.test(frueh.datei) || frueh.akte.tafel.urteil !== "ROT" || mittag.akte.welt.stunde !== "12:12") f.push("die Stunde im Schlüssel: " + JSON.stringify([mittag && mittag.datei, frueh && frueh.datei, mittag && mittag.akte.welt.stunde])); // prettier-ignore
    const ohne = am(undefined, [hs(0.02)]).akten[0];
    if (!ohne || /-h\d\d\.json$/.test(ohne.datei) || "stunde" in ohne.akte.welt) f.push("ohne Uhr trägt die Akte eine Stunde: " + (ohne && ohne.datei));
    // das Wort nennt die Stunde („am dunklen Himmel“): mittags keine Akte, beim Namen; nachts die Akte
    const kt = am(12 / 24, [ks]), kn = am(23 / 24, [ks]);
    if (kt.akten.length || !/wartet auf ihre Stunde/.test((kt.nicht[0] || {}).grund || "") || kn.akten.length !== 1 || kn.akten[0].akte.tafel.stundeWort !== "Nacht") f.push("das Wort mit Stunde: " + JSON.stringify([kt, kn.akten.length])); // prettier-ignore
    if (stundeAusWort("Himmelsfarbe Mittag/Abend gegen Foto") || stundeAusWort("nH 300, Tag + Nacht, 10 min") || stundeAusWort(wh) || !stundeAusWort("Fotos realer Vulkanküsten bei Nacht")) f.push("stundeAusWort: ein Vergleich von Stunden oder ein Wort ohne Stunde trägt ein Fenster"); // prettier-ignore
    return f;
}

module.exports = { TAFEL, STUNDE_BAND, stundeAusWort, richterHash, geladeneDateien, arbeitHindert, worteAus, worteReissen, anteilAn, buchAus, kandidaten, schiebe, klasseAus, bucheKarte, karteStandAm, holRef, holen, saatAkte, saatAktenAus, saatSchieben, selbsttest }; // prettier-ignore
