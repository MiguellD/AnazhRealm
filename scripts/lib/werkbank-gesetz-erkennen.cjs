"use strict";
// DAS GESETZ ERKENNEN, BEVOR ES EINZIEHT (Koordinator 15.12., Schöpfer: „das System muss die Gesetze erkennen, in die korrekten Bücher
// integrieren, ergänzen, erweitern, neu erstellen, falls das Thema noch nicht steht — nicht alles neu aufbauen“). Der Einbau
// (entwurf-saug.cjs einbau) legt die Funktionen eines Entwurfs als eigenen Namensraum ins gewählte Buch und erkennt nicht, dass die Welt
// dasselbe Gesetz schon trägt (14.12.: der Leib des Entwurfs zerfall stand neben dem des lebenden Tiers, acht Landungen nach Auge).
// Hier je Gesetz des Rezepts die KANDIDATEN im gewählten Buch und seinen Nachbar-Kernen (cores.manifest `liest`, beide Richtungen) mit
// Datei:Zeile — gleiche Quelle (Autor Jahr), gleicher Wortstamm im Namen oder Kopf-Kommentar, gleiche Stelligkeit, und wo beide rein
// und erreichbar sind an Saat-Punkten gegeneinander gerechnet — und EIN Urteil je Gesetz:
//   BINDEN (gerechnet gleich ≤ 1 %) · ERWEITERN (Kandidat da, der Entwurf trägt mehr: welche Zahlen, welche Quelle) · NEU (kein Kandidat).
// Die Schwelle 1 % ist die des Abgleichs der Kern-Zwillinge (entwurf-saug.cjs A74, „zahlengleich“); die Wortstamm-Regel kürzt auf den
// Stamm ≥ 4 Zeichen wie der Porter-Stemmer (Porter 1980: Suffix-Abtrennung, Recall der Stamm-Suche +5…+10 % gegen das volle Wort).
const fs = require("fs");
const path = require("path");

const WURZEL = path.join(__dirname, "..", "..");
// die Wörter jeder Kette (Vertrag derive → build → lehren → zeichne), nie ein Thema
const ALLGEMEIN = new Set(["derive", "build", "baue", "bauen", "lehren", "szene", "zeichne", "stoff", "funktion", "gesetz", "kosten", "dreiecke", "werk", "teil", "teile", "aus", "neu", "eins", "zwei"]); // prettier-ignore

// die Sinn-Verwandten der Themen der Bücher (OpenThesaurus, LGPL, Synonymgruppen des Deutschen): der Leib des Entwurfs ist der Körper
// des Tiers, das Fell sein Haar — ein Stamm allein fände `bauTier` nie
const VERWANDT = [
    ["leib", "koerper", "rumpf", "tier", "korpus", "gestalt"],
    ["fell", "haar", "pelz", "borste", "straehne"],
    ["boden", "erde", "grund", "humus", "kruemel"],
    ["fliege", "insekt", "made"],
    ["farbe", "ton", "pigment", "melanin"],
    ["licht", "sonne", "schatten"],
];
// (rein) der Stamm eines Worts: klein, Umlaute ausgeschrieben, nur Buchstaben
function wortNorm(w) {
    return String(w).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z]/g, ""); // prettier-ignore
}
// (rein) die Teile eines Bezeichners: fellFarbe → fell · farbe, baue_kruemel → kruemel
function bezeichnerTeile(n) {
    return String(n).replace(/([a-z0-9])([A-Z])/g, "$1 $2").split(/[\s_$]+/).map(wortNorm).filter((w) => w.length >= 3 && !ALLGEMEIN.has(w)); // prettier-ignore
}
// (rein) gleicher Stamm: das kürzere Wort (≥ 4) steckt am Anfang oder im Kompositum des längeren (Frischlingsstreifen ↔ streifen)
function stammGleich(a, b) {
    if (a.length < 4 || b.length < 4) return a === b && a.length >= 3;
    const [k, l] = a.length <= b.length ? [a, b] : [b, a];
    return l.startsWith(k.slice(0, Math.max(4, k.length - 2))) || (k.length >= 5 && l.includes(k));
}
// (rein) die zitierten Quellen einer Zeile: „Briedermann 1990“, „Carter et al. 2007“, „Kajiya & Kay 1989“ → ["briedermann 1990", …]
function quellenIn(text) {
    const aus = [];
    for (const m of String(text).matchAll(/\b([A-ZÄÖÜ][a-zäöüß]{2,})(?:\s+(?:et al\.?|&\s+[A-ZÄÖÜ][a-zäöüß]+|und\s+[A-ZÄÖÜ][a-zäöüß]+))?,?\s+((?:19|20)\d\d)\b/g)) // prettier-ignore
        aus.push(wortNorm(m[1]) + " " + m[2]);
    return [...new Set(aus)];
}
// (rein) die Zahlen eines Gesetz-Texts, die ein Buch tragen müsste (keine Jahre, keine Laufnummer, keine Kosten)
function zahlenIn(text) {
    const t = String(text).replace(/Kosten:.*$/i, "").replace(/\b(?:19|20)\d\d\b/g, " ");
    const aus = [];
    for (const m of t.matchAll(/(?<![\w.])(\d+(?:\.\d+)?)(?![\w.])/g)) {
        const z = m[1];
        if (+z > 1 && Number.isInteger(+z) && +z < 10) continue; // 2, 3 … sind Zählwörter, keine Konstante eines Gesetzes
        aus.push(z);
    }
    return [...new Set(aus)];
}
// (rein) das Ende eines Blocks ab der öffnenden Klammer nach `pos` — Zeichenketten und Kommentare überspringen
function blockEnde(txt, pos) {
    let i = txt.indexOf("{", pos), tiefe = 0; // prettier-ignore
    if (i < 0) return txt.length;
    for (; i < txt.length; i++) {
        const c = txt[i];
        if (c === "/" && txt[i + 1] === "/") i = txt.indexOf("\n", i) < 0 ? txt.length : txt.indexOf("\n", i);
        else if (c === "/" && txt[i + 1] === "*") i = txt.indexOf("*/", i + 2) < 0 ? txt.length : txt.indexOf("*/", i + 2) + 1;
        else if (c === '"' || c === "'" || c === "`") {
            for (i++; i < txt.length && txt[i] !== c; i++) if (txt[i] === "\\") i++;
        } else if (c === "{") tiefe++;
        else if (c === "}" && --tiefe === 0) return i + 1;
    }
    return txt.length;
}
// (rein) die benannten Funktionen eines Buchs mit Spanne, Stelligkeit und Kopf-Kommentar (die zusammenhängenden Kommentar-Zeilen darüber)
function buchFunktionen(txt) {
    const zeilenAb = [0];
    for (let i = 0; i < txt.length; i++) if (txt[i] === "\n") zeilenAb.push(i + 1);
    const zeileVon = (pos) => {
        let lo = 0, hi = zeilenAb.length - 1; // prettier-ignore
        while (lo < hi) {
            const m = (lo + hi + 1) >> 1;
            if (zeilenAb[m] <= pos) lo = m;
            else hi = m - 1;
        }
        return lo + 1;
    };
    const zeilen = txt.split("\n");
    const aus = [];
    for (const m of txt.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)/g)) {
        const von = zeileVon(m.index), ende = blockEnde(txt, m.index + m[0].length); // prettier-ignore
        const kopf = [];
        for (let j = von - 2; j >= 0 && j >= von - 26 && /^\s*(\/\/|\/?\*)/.test(zeilen[j]); j--) kopf.unshift(zeilen[j]);
        const stellen = m[2].split(",").map((s) => s.trim()).filter(Boolean); // prettier-ignore
        aus.push({ name: m[1], zeile: von, bis: zeileVon(ende), stellen, kopf: kopf.join("\n"), pos: m.index, ende });
    }
    return aus;
}
// (rein) die Spannen eines Buchs, die der Einbau eines Entwurfs selbst legte: ein `var X = (function` (oder const/let), dessen
// Kopf-Kommentar „entwurf/<g>“ nennt — dort ist eine gleichnamige Funktion die eigene Kopie, nie ein Gesetz der Welt
function einbauSpannen(txt, gegenstand) {
    const zeilen = txt.split("\n"), marke = "entwurf/" + gegenstand, aus = []; // prettier-ignore
    let pos = 0;
    for (let i = 0; i < zeilen.length; i++) {
        if (/^\s*(?:var|const|let)\s+[A-Za-z_$][\w$]*\s*=\s*\(\s*function\s*\(/.test(zeilen[i])) {
            let kopf = "";
            for (let j = i - 1; j >= 0 && j >= i - 14 && /^\s*(\/\/|\/?\*)/.test(zeilen[j]); j--) kopf = zeilen[j] + "\n" + kopf;
            if (kopf.includes(marke)) aus.push([pos, blockEnde(txt, pos)]);
        }
        pos += zeilen[i].length + 1;
    }
    return aus;
}
// (rein) zwei Ergebnisse an einem Punkt: die größte relative Abweichung über alle Zahlen (flach), in Prozent; null = nicht vergleichbar
function abweichung(a, b) {
    const flach = (x, aus = []) => {
        if (typeof x === "number") aus.push(x);
        else if (x && typeof x === "object" && aus.length < 4096) for (const k of Object.keys(x).slice(0, 4096)) flach(x[k], aus);
        return aus;
    };
    const fa = flach(a), fb = flach(b); // prettier-ignore
    if (!fa.length || fa.length !== fb.length) return null;
    let max = 0;
    for (let i = 0; i < fa.length; i++) {
        const d = Math.abs(fa[i] - fb[i]) / Math.max(Math.abs(fa[i]), Math.abs(fb[i]), 1e-9);
        if (!Number.isFinite(d)) return null;
        max = Math.max(max, d);
    }
    return +(max * 100).toFixed(3);
}
// die Füllwörter des Satzes (Luhn 1958: die häufigsten Wörter tragen keinen Inhalt), nie ein Thema
const STOPP = new Set(["nach", "dann", "oder", "aber", "wenn", "eine", "einer", "eines", "jede", "jeder", "jedes", "auch", "dazu", "davon", "ihre", "beim", "sein", "seine", "ohne", "unter", "ueber", "wenig", "wenige", "viel", "viele", "alle", "oben", "unten", "dort", "hier", "immer", "nicht", "kosten", "dreieck", "dreiecke", "woche", "wochen", "seite", "stelle", "stellen", "stueck"]); // prettier-ignore
// (rein) die Hauptwörter eines Satzes (groß geschrieben, Code in Backticks nicht): „Bank-Gitter mit Falte“ → bank · gitter · falte
function hauptWoerter(s) {
    return [...String(s).replace(/`[^`]*`/g, " ").matchAll(/(?<![\wäöüßÄÖÜ])[A-ZÄÖÜ][a-zäöüß]+(?:-[A-ZÄÖÜ][a-zäöüß]+)*/g)].flatMap((m) => m[0].split("-")).map(wortNorm).filter((w) => w.length >= 4 && !ALLGEMEIN.has(w) && !STOPP.has(w)); // prettier-ignore
}
// (rein) die Namen der zitierten Autoren („Fink & Fletcher 1978“ → fink · fletcher) — ein Autor ist eine Quelle, kein Wort der Sache
function autorenIn(text) {
    const aus = new Set();
    for (const m of String(text).matchAll(/(?<![\wäöüßÄÖÜ])([A-ZÄÖÜ][a-zäöüß]{2,})(?:\s+(?:et al\.?|(?:&|und)\s+([A-ZÄÖÜ][a-zäöüß]+)))?,?\s+(?:19|20)\d\d\b/g)) // prettier-ignore
        for (const n of [m[1], m[2]]) if (n) aus.add(wortNorm(n));
    return aus;
}
// (rein) die Wörter eines Quelltexts: Bezeichner zerlegt (freibordM → freibord · m), klein, Umlaute ausgeschrieben
function worte(s) {
    return String(s).replace(/([a-zäöüß])([A-ZÄÖÜ])/g, "$1 $2").split(/[^A-Za-zÄÖÜäöüß]+/).map(wortNorm); // prettier-ignore
}
// (rein) die Güte eines Stamm-Treffers: Flexion (falte ↔ falten, ≤ 3 Zeichen) zählt ganz, ein Kompositum nach seinem Anteil (stand ↔ kluftabstand 5/12)
function guete(a, b) {
    return Math.abs(a.length - b.length) <= 3 ? 1 : Math.min(a.length, b.length) / Math.max(a.length, b.length);
}
// die Schwelle eines Kandidaten (fast so viel wie ein Wort, das genau eine Funktion trägt, in ihrem Namen), geeicht an den acht Ankern
// des Koordinators (15.12.): Sporenkapseln im Kopf des Sporophyten trägt (0,98), Gelände im Kopf der Schneedecke nicht (0,80)
const SCHWELLE = 0.9;
// (rein, wo die Zuträger rein sind) DIE KANDIDATEN ALLER GESETZE eines Entwurfs:
//   gesetze  [{ nr, name, text }] (entwurf-saug.cjs rezeptGesetzeIn) · entwurf { funktionen: [{ name, stellen, rein }] } · buecher [{ datei, txt }]
//   entwurfFn(name) / buchFn(datei, name) → aufrufbar oder null (die Saat-Rechnung; ohne sie urteilt der Text allein)
// → [{ nr, name, urteil, kandidaten: [{ datei, zeile, name, gruende, punkte, abw }], spur, mehr: [..], kopie: [..] }]
// Ein Indiz wiegt nach der Seltenheit seines Worts in den Büchern: Spärck Jones 1972 (J. Doc. 28:11), idf = ln(N/df), hier / ln N auf 0…1.
function gesetzKandidaten({ gegenstand, gesetze, entwurf, buecher, entwurfFn, buchFn, saat = 7 }) {
    const efn = new Map((entwurf.funktionen || []).map((f) => [f.name, f]));
    const tafeln = buecher.map((b) => ({ ...b, fn: buchFunktionen(b.txt), spannen: einbauSpannen(b.txt, gegenstand) }));
    // DER INDEX (einmal je Lauf): je Wort die Funktionen, die es tragen, und wo — 3 im Namen · 2 im Kopf-Kommentar · 1 im Leib
    const doks = [], post = new Map(), qpost = new Map(), namenDok = new Map(); // prettier-ignore
    for (const b of tafeln)
        for (const f of b.fn) {
            const i = doks.length, inEinbau = b.spannen.some(([a, e]) => f.pos >= a && f.pos < e); // prettier-ignore
            const kopie = inEinbau && efn.has(f.name);
            doks.push({ b, f, kopie, skip: kopie || /Haelt$|Nerv$|Selbsttest$/.test(f.name) }); // ein Nerv, ein Selbsttest ist ein Zeuge des Gesetzes, nie sein Ort
            const text = (f.kopf + "\n" + b.txt.slice(f.pos, Math.min(f.ende, f.pos + 6000))).replace(/\n\s*(?:\/\/+|\*)\s?/g, " ");
            const ort = new Map();
            const leg = (w, o) => w.length >= 3 && (ort.get(w) || 0) < o && ort.set(w, o);
            for (const w of worte(text)) if (w.length >= 4) leg(w, 1);
            for (const w of worte(f.kopf)) if (w.length >= 4) leg(w, 2);
            for (const w of bezeichnerTeile(f.name)) leg(w, 3);
            for (const [w, o] of ort) (post.get(w) || post.set(w, []).get(w)).push(i, o);
            for (const q of quellenIn(text)) (qpost.get(q) || qpost.set(q, []).get(q)).push(i);
            (namenDok.get(f.name) || namenDok.set(f.name, []).get(f.name)).push(i);
        }
    const N = Math.max(doks.length, 2), lnN = Math.log(N); // prettier-ignore
    const idf = (df) => Math.log(N / Math.max(1, df)) / lnN;
    const vokabel = [...post.keys()], fuge = "\n" + vokabel.join("\n") + "\n", vier = new Map(); // prettier-ignore
    for (const t of vokabel) if (t.length >= 4) (vier.get(t.slice(0, 4)) || vier.set(t.slice(0, 4), []).get(t.slice(0, 4))).push(t);
    // (Gedächtnis je Lauf) die Wörter der Bücher, die den Stamm eines Gesetz-Worts tragen, mit Güte
    const tc = new Map();
    const treffer = (w) => {
        if (tc.has(w)) return tc.get(w);
        const m = new Map();
        if (post.has(w)) m.set(w, 1);
        if (w.length >= 4) {
            for (const t of vier.get(w.slice(0, 4)) || []) if (t !== w && stammGleich(w, t)) m.set(t, guete(w, t));
            if (w.length >= 5) {
                for (let i = fuge.indexOf(w); i >= 0; ) {
                    const a = fuge.lastIndexOf("\n", i) + 1, e = fuge.indexOf("\n", i); // prettier-ignore
                    const t = fuge.slice(a, e);
                    if (t !== w && !m.has(t)) m.set(t, guete(w, t));
                    i = fuge.indexOf(w, e);
                }
                for (let a = 0; a < w.length; a++)
                    for (let e = a + 5; e <= w.length; e++) {
                        const t = w.slice(a, e);
                        if (t !== w && !m.has(t) && post.has(t)) m.set(t, guete(w, t));
                    }
            }
        }
        tc.set(w, m);
        return m;
    };
    // die Seltenheit eines Worts ist die seiner Familie: leib · leibs · leibes zählen als EIN Wort (sonst wiegt die seltene Beugung mehr)
    const fc = new Map();
    const familie = (w) => {
        if (fc.has(w)) return fc.get(w);
        const s = new Set();
        for (const [t, q] of treffer(w)) if (q === 1) for (let j = 0, p = post.get(t); j < p.length; j += 2) s.add(p[j]);
        fc.set(w, s.size);
        return s.size;
    };
    const ORT = [0, 0.4, 0.7, 1.5]; // das Feld wiegt (BM25F, Robertson et al. 2004): der Name sagt, was eine Funktion IST, der Leib nur, was sie berührt
    let P; // die benannten Parameter des Entwurfs (`werte()` oder PARAMETER der Seite): sie stellen die Stelle, die das Buch selbst hält
    const werteP = () => {
        if (P !== undefined) return P;
        P = null;
        try {
            const w = entwurfFn && entwurfFn("werte"), L = entwurfFn && entwurfFn("PARAMETER"); // prettier-ignore
            if (typeof w === "function") P = w();
            else if (Array.isArray(L)) P = Object.fromEntries(L.map((e) => [e.name, e.wert]));
        } catch (e) {
            P = null;
        }
        return P;
    };
    return gesetze.map((g) => {
        // die Funktionen DES Gesetzes stehen in seinem Kopf (vor dem ersten Doppelpunkt), die im Text sind Helfer (`glatt(10,16,…)`)
        const kopfText = String(g.name || "") + " " + String(g.text).split(/:\s/)[0];
        const namen = [...new Set([...kopfText.matchAll(/[A-Za-z_$][\w$]*/g)].map((m) => m[0]).filter((w) => efn.has(w) || /[a-z][A-Z]/.test(w)))]; // prettier-ignore
        const autoren = autorenIn(g.name + " " + g.text);
        const ohneAutor = (w) => !autoren.has(w);
        // das Thema: die Hauptwörter des Gesetz-Namens („Freibord“, „Bank-Gitter mit Falte“); trägt der Name nur Bezeichner, das erste
        // Hauptwort nach dem Kopf („`leibPunkt`: anatomischer Leib“) — es wiegt ganz, ein Namensteil 0,6, ein Wort der Sache 0,5
        const rumpf = String(g.text).includes(": ") ? String(g.text).slice(String(g.text).indexOf(": ") + 2) : String(g.text);
        let thema = [...new Set(hauptWoerter(g.name).filter(ohneAutor))];
        if (!thema.length) thema = hauptWoerter(rumpf).filter(ohneAutor).slice(0, 1);
        const teile = [...new Set(namen.flatMap(bezeichnerTeile).filter((w) => w.length >= 4 && !thema.includes(w)))];
        const sache = [...new Set(hauptWoerter(g.text).filter((w) => w.length >= 5 && ohneAutor(w) && !thema.includes(w) && !teile.includes(w)))]; // prettier-ignore
        const verwandt = (w) => VERWANDT.filter((r) => r.some((x) => stammGleich(x, w))).flat().filter((x) => !stammGleich(x, w)); // prettier-ignore
        const quellen = quellenIn(g.text), zahlen = zahlenIn(g.text); // prettier-ignore
        const stellig = new Set(namen.filter((n) => efn.has(n) && !ALLGEMEIN.has(n)).map((n) => efn.get(n).stellen.length));
        const kopie = [...new Set(namen.flatMap((n) => (namenDok.get(n) || []).filter((i) => doks[i].kopie).map((i) => doks[i].b.datei + ":" + doks[i].f.zeile + " " + n)))]; // prettier-ignore
        const tafel = new Map();
        const eintrag = (i) => tafel.get(i) || tafel.set(i, { i, punkte: 0, thema: new Set(), gleich: false, quelle: [], orte: [[], [], [], []], sinn: [] }).get(i); // prettier-ignore
        // je Gesetz-Wort zählt EINE Stelle je Funktion, die beste: Güte × Seltenheit × Ort
        const wiege = (w, faktor, istThema) => {
            const best = new Map();
            const lauf = (wort, q0, nurName, sinn) => {
                for (const [t, q] of treffer(wort)) {
                    const p = post.get(t), id = idf(q === 1 ? familie(wort) : p.length / 2); // prettier-ignore
                    for (let j = 0; j < p.length; j += 2) {
                        if (nurName && p[j + 1] < 3) continue;
                        const v = q * q0 * id * ORT[p[j + 1]], alt = best.get(p[j]); // prettier-ignore
                        if (!alt || alt.v < v) best.set(p[j], { v, o: p[j + 1], sinn: sinn && w + "→" + t });
                    }
                }
            };
            lauf(w, 1, false, false);
            if (istThema) for (const r of verwandt(w)) lauf(r, 0.5, true, true); // ein Sinn-Verwandter zählt halb und nur im Namen
            for (const [i, x] of best) {
                if (doks[i].skip) continue;
                const e = eintrag(i);
                e.punkte += x.v * faktor;
                if (x.sinn) e.sinn.push(x.sinn);
                else e.orte[x.o].push(w);
                if (istThema) e.thema.add(w);
            }
        };
        for (const w of thema) wiege(w, 1, true);
        for (const w of teile) wiege(w, 0.6, false);
        for (const w of sache) wiege(w, 0.5, false);
        for (const q of quellen)
            for (const i of new Set(qpost.get(q) || [])) {
                if (doks[i].skip) continue;
                const e = eintrag(i);
                e.punkte += 1.5 * idf(new Set(qpost.get(q)).size);
                e.quelle.push(q);
            }
        for (const n of namen)
            if (!ALLGEMEIN.has(n))
                for (const i of namenDok.get(n) || []) {
                    if (doks[i].skip) continue;
                    const e = eintrag(i);
                    e.punkte += 2;
                    e.gleich = true;
                }
        const alle = [];
        for (const e of tafel.values()) {
            const { b, f } = doks[e.i];
            const gruende = [];
            if (e.gleich) gruende.push("gleicher Name");
            if (e.orte[3].length) gruende.push("Wort " + e.orte[3].slice(0, 2).join("/"));
            if (e.sinn.length) gruende.push("Sinn " + e.sinn[0]);
            if (e.orte[2].length) gruende.push("Kopf " + e.orte[2].slice(0, 2).join("/"));
            if (e.orte[1].length) gruende.push("Sache " + e.orte[1].slice(0, 3).join("/"));
            if (e.quelle.length) gruende.push("Quelle " + e.quelle.join("/"));
            if (stellig.has(f.stellen.length)) gruende.push(f.stellen.length + " Stellen"), (e.punkte += 0.1);
            if (b.heim) e.punkte += 0.1; // das gewählte Buch vor seinen Nachbarn
            gruende.push("Gewicht " + e.punkte.toFixed(2));
            alle.push({ datei: b.datei, zeile: f.zeile, name: f.name, gruende, punkte: e.punkte, f, b, traegt: e.thema.size >= Math.min(2, thema.length) || e.gleich || e.quelle.length > 0 });
        }
        // bei gleichem Gewicht das größere Gesetz (der Bau eines Tiers vor seinem Helfer)
        alle.sort((x, y) => y.punkte - x.punkte || y.f.bis - y.f.zeile - (x.f.bis - x.f.zeile));
        // ein Kandidat trägt das Thema (zwei seiner Wörter, wo es zwei hat: „Licht der Glut“ ist kein Licht allein), den Namen oder die
        // Quelle des Gesetzes UND wiegt die Schwelle — sonst bleibt er eine Spur
        const kand = alle.filter((k) => k.traegt && k.punkte >= SCHWELLE);
        const besten = kand.slice(0, 4);
        const spur = !besten.length && alle.length ? alle[0] : null;
        // die Saat-Rechnung: je Kandidat gegen eine reine Funktion des Gesetzes (die gleichnamige zuerst) — gleiche Stelligkeit, oder eine
        // mehr, wenn der Entwurf seine benannten Parameter als erste Stelle nimmt (hulmeHoehe(p, d) ↔ das Buch hält p selbst: hulmeHoehe(d))
        for (const k of besten) {
            const ks = k.f.stellen.length;
            const paare = namen.filter((n) => efn.has(n) && efn.get(n).rein).sort((x, y) => (y === k.name) - (x === k.name));
            for (const partner of paare) {
                const es = efn.get(partner).stellen.length, mitP = es === ks + 1; // prettier-ignore
                if (es !== ks && !(mitP && werteP())) continue;
                const a = entwurfFn && entwurfFn(partner), b = buchFn && buchFn(k.datei, k.name); // prettier-ignore
                if (typeof a !== "function" || typeof b !== "function") continue;
                let s = saat >>> 0 || 1, max = null; // prettier-ignore
                const zufall = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
                try {
                    for (let i = 0; i < 5; i++) {
                        const args = k.f.stellen.map(() => 0.1 + 0.8 * zufall());
                        const d = abweichung(a(...(mitP ? [werteP(), ...args] : args)), b(...args));
                        if (d === null) {
                            max = null;
                            break;
                        }
                        max = Math.max(max || 0, d);
                    }
                } catch (e) {
                    max = null;
                }
                if (max !== null) {
                    k.abw = max;
                    k.gegen = partner + (mitP ? "(PARAMETER)" : "");
                    break;
                }
            }
        }
        // der Faden: ruft ein Kandidat ein großes Gesetz desselben Buchs außerhalb des Einbaus (≥ 60 Zeilen, lebenderLeib → bauTier), steht es dabei
        for (const k of besten) {
            const tafelB = tafeln.find((t) => t.datei === k.datei), gross = new Map(tafelB.fn.filter((f) => f.bis - f.zeile >= 60 && f.name !== k.name && !tafelB.spannen.some(([a, e]) => f.pos >= a && f.pos < e)).map((f) => [f.name, f])); // prettier-ignore
            const ruf = [...k.b.txt.slice(k.f.pos, k.f.ende).matchAll(/\b([A-Za-z_$][\w$]*)\s*\(/g)].map((m) => m[1]).find((n) => gross.has(n)); // prettier-ignore
            if (ruf) k.gruende.push("ruft " + ruf + " " + k.datei + ":" + gross.get(ruf).zeile);
        }
        const bindet = besten.find((k) => k.abw !== undefined && k.abw <= 1);
        let mehr = [];
        if (!bindet && besten.length) {
            const t = besten.map((k) => k.b.txt.slice(k.f.pos, k.f.ende) + "\n" + k.f.kopf).join("\n").replace(/\n\s*(?:\/\/+|\*)\s?/g, " "); // ein Zitat bricht über Zeilen
            mehr = [...zahlen.filter((z) => !new RegExp("(?<![\\d.])" + z.replace(".", "\\.") + "(?![\\d])").test(t)).slice(0, 6), ...quellen.filter((q) => !quellenIn(t).includes(q)).map((q) => "Quelle " + q)]; // prettier-ignore
        }
        const urteil = !besten.length ? "NEU" : bindet ? "BINDEN" : "ERWEITERN";
        const aus = ({ datei, zeile, name, gruende, punkte, abw, gegen }) => ({ datei, zeile, name, gruende, punkte, abw, gegen });
        return { nr: g.nr, name: g.name, urteil, mehr, kopie, spur: spur && aus(spur), kandidaten: besten.map(aus) };
    });
}
// (rein) EINE Zeile je Gesetz
function gesetzZeile(e) {
    const zeig = (c) => `${c.name} ${c.datei}:${c.zeile} (${c.gruende.join(" · ")}${c.abw !== undefined ? ` · gegen ${c.gegen} ${c.abw} %` : ""})`; // prettier-ignore
    const k = e.kandidaten.map(zeig);
    const kopie = e.kopie.length ? ` · eigene Kopie des Einbaus ${e.kopie.join(", ")}` : "";
    const mehr = e.urteil === "ERWEITERN" && e.mehr.length ? ` · der Entwurf trägt mehr: ${e.mehr.join(", ")}` : "";
    const leer = e.spur ? " · schwache Spur: " + zeig(e.spur) : " · kein Kandidat im Buch und seinen Nachbarn";
    return `GESETZ ${e.nr} ${String(e.name).replace(/`/g, "").slice(0, 40)} · ${e.urteil}${k.length ? " · " + k.join(" · ") : leer}${mehr}${kopie}`; // prettier-ignore
}
// die Bücher eines Entwurfs: das gewählte (entwurf-buch/<g>.json heim.kern) und seine Nachbarn im Manifest (es liest sie, sie lesen es)
function buecherVon(g, wurzel = WURZEL) {
    let heim = null, man = []; // prettier-ignore
    try {
        heim = JSON.parse(fs.readFileSync(path.join(wurzel, "scripts", "lib", "entwurf-buch", g + ".json"), "utf8")).heim;
    } catch (e) {}
    try {
        man = JSON.parse(fs.readFileSync(path.join(wurzel, "cores.manifest.json"), "utf8"));
    } catch (e) {}
    const k = heim && man.find((x) => (x.scripts || []).includes(heim.kern));
    if (!k) return { heim: heim && heim.kern, kerne: [] };
    const ids = new Set([k.id, ...(k.liest || []), ...man.filter((x) => (x.liest || []).includes(k.id)).map((x) => x.id)]);
    return { heim: heim.kern, kerne: man.filter((x) => ids.has(x.id)) };
}
// DER GRIFF: je Gesetz des Entwurfs <g> die Zeile — liest rezept.md, den Kern der Seite, das Buch und seine Nachbarn; rechnet, wo es geht
function gesetzErkennen(g, { wurzel = WURZEL, rechne = true } = {}) {
    const S = require("./entwurf-saug.cjs");
    const ordner = path.join(wurzel, "artifacts", "entwurf", g);
    const md = fs.readFileSync(path.join(ordner, "rezept.md"), "utf8");
    const seite = path.join(ordner, "index.html"); // die Seite des Entwurfs ist das Datum des Erkenners, kein Quelltext des Spiels
    const src = fs.readFileSync(seite, "utf8");
    const gesetze = S.rezeptGesetzeIn(md); // der EINE Leser des Saugers: Tafel, sonst die gereihte Liste
    const kern = S.einbauKern(src);
    const ktext = kern ? kern.kern : src;
    const entwurf = { funktionen: buchFunktionen(ktext).map((f) => ({ name: f.name, stellen: f.stellen, rein: !/\b(document|window|THREE|performance|renderer|canvas)\.|Math\.random|Date\.now/.test(ktext.slice(f.pos, f.ende)) })) }; // prettier-ignore
    const { heim, kerne } = buecherVon(g, wurzel);
    const buecher = [];
    for (const k of kerne)
        for (const s of k.scripts || [])
            try {
                buecher.push({ datei: s, txt: fs.readFileSync(path.join(wurzel, s), "utf8"), ns: k.ns, heim: s === heim });
            } catch (e) {}
    let eK = null;
    const entwurfFn = (n) => {
        if (!rechne || !kern) return null;
        try {
            eK = eK || new Function(kern.kern + "\n;return {" + kern.namen.join(",") + "};")();
        } catch (e) {
            eK = {};
        }
        return eK[n] || null;
    };
    const buchFn = (datei, n) => {
        if (!rechne) return null;
        const b = buecher.find((x) => x.datei === datei);
        try {
            const ns = b && b.ns && require("./welt-boot.cjs").studioKern(datei, b.ns);
            return ns && typeof ns[n] === "function" ? ns[n] : null;
        } catch (e) {
            return null;
        }
    };
    const t0 = Date.now();
    const urteile = gesetzKandidaten({ gegenstand: g, gesetze, entwurf, buecher, entwurfFn, buchFn });
    return { heim, buecher: buecher.map((b) => b.datei), urteile, zeilen: urteile.map(gesetzZeile), ms: Date.now() - t0 };
}
// SELBSTTEST: am kleinsten Buch, das die drei Urteile und die eigene Kopie trägt
function selbsttest() {
    const f = [];
    // ein Buch aus drei Funktionen kennt keine Seltenheit: acht Allerwelts-Funktionen geben dem idf seinen Boden
    const rest = (n) => Array.from({ length: n }, (_, i) => "// Hoehe und Breite\nfunction rest" + i + "(x) { return x; }").join("\n");
    const buch = [
        "// Die Farbe des Fells nach Briedermann 1990",
        "function fellFarbe(P, M) { return P * 0.5; }",
        "// die Laenge des Leibs",
        "function leibLaenge(m) { return 0.26 * Math.cbrt(m); }",
        "// DAS GESETZBUCH (artifacts/entwurf/probe)",
        "var PROBE = (function () {",
        "  function fellTon(u, v) { return u; }",
        "  return { fellTon };",
        "})();",
        rest(8),
    ].join("\n");
    const gesetze = [
        { nr: 1, name: "fellTon", text: "`fellTon`: Frischlingsstreifen im Fell, 4 Streifen auf v 0.13/0.27 (Briedermann 1990)." },
        { nr: 2, name: "laenge", text: "`leibLaenge`: Leib. L = 0.26·m^(1/3)." },
        { nr: 3, name: "linse", text: "`duenneLinse`: Kamera mit 28 Abtastungen." },
    ];
    const entwurf = { funktionen: [{ name: "fellTon", stellen: ["u", "v"], rein: true }, { name: "leibLaenge", stellen: ["m"], rein: true }, { name: "duenneLinse", stellen: ["x"], rein: true }] }; // prettier-ignore
    const lang = (m) => 0.26 * Math.cbrt(m);
    const u = gesetzKandidaten({ gegenstand: "probe", gesetze, entwurf, buecher: [{ datei: "b.js", txt: buch }], entwurfFn: (n) => (n === "leibLaenge" ? lang : null), buchFn: (d, n) => (n === "leibLaenge" ? lang : null) }); // prettier-ignore
    const z = u.map(gesetzZeile);
    if (u[0].urteil !== "ERWEITERN" || !u[0].kandidaten.some((k) => k.name === "fellFarbe" && k.zeile === 2)) f.push("ein Gesetz mit Kandidat gleicher Quelle und gleichem Wort wird nicht ERWEITERN fellFarbe b.js:2 · ist " + z[0]); // prettier-ignore
    if (u[0].kandidaten.some((k) => k.name === "fellTon")) f.push("die eigene Kopie des Einbaus gilt als Gesetz der Welt · ist " + z[0]);
    if (!u[0].kopie.length) f.push("die eigene Kopie des Einbaus bleibt ungenannt · ist " + z[0]);
    if (!u[0].mehr.includes("0.13")) f.push("ERWEITERN nennt nicht, was der Entwurf mehr trägt (0.13) · ist " + z[0]);
    if (u[1].urteil !== "BINDEN" || u[1].kandidaten[0].abw !== 0) f.push("ein an der Saat gleich gerechnetes Gesetz wird nicht BINDEN 0 % · ist " + z[1]); // prettier-ignore
    if (u[2].urteil !== "NEU") f.push("ein Gesetz ohne Kandidat wird nicht NEU · ist " + z[2]);
    const schief = gesetzKandidaten({ gegenstand: "probe", gesetze: [gesetze[1]], entwurf, buecher: [{ datei: "b.js", txt: buch }], entwurfFn: () => lang, buchFn: () => (m) => 1.02 * lang(m) }); // prettier-ignore
    if (schief[0].urteil !== "ERWEITERN") f.push("2 % daneben gerechnet bindet trotzdem · ist " + gesetzZeile(schief[0]));
    // der Faden und der Zeuge: ein Leib, der den großen Tier-Bau ruft, nennt ihn; ein Nerv (…Haelt) ist nie ein Kandidat
    const bau = ["function bauTier(F) {", ...Array.from({ length: 61 }, () => "  F += 1;"), "  return F;", "}", "// der Leib des toten Tiers mit seinem Querschnitt", "function totLeib(m) { return bauTier(m); }", "// die Ratsche des Leibs", "function leibHaelt(m) { return m > 0; }", rest(8)].join("\n"); // prettier-ignore
    const faden = gesetzKandidaten({ gegenstand: "probe", gesetze: [{ nr: 1, name: "derive", text: "`derive`: toter Leib mit Querschnitt." }], entwurf: { funktionen: [{ name: "derive", stellen: ["m"], rein: false }] }, buecher: [{ datei: "t.js", txt: bau, heim: true }] }); // prettier-ignore
    const fz = gesetzZeile(faden[0]);
    if (!/totLeib t\.js:\d+ \([^)]*ruft bauTier t\.js:1/.test(fz)) f.push("ein Kandidat, der den großen Bau ruft, nennt ihn nicht · ist " + fz);
    if (faden[0].kandidaten.some((k) => k.name === "leibHaelt")) f.push("ein Nerv gilt als Ort des Gesetzes · ist " + fz);
    // die Seltenheit: ein seltenes Wort der Sache (Seillava) schlägt zwei Allerweltswörter (Hoehe, Breite)
    const selten = ["// mit Hoehe und Breite", "function krusteMass(x) { return x; }", "// mit Seillava", "function krusteForm(x) { return x; }", rest(8)].join("\n"); // prettier-ignore
    const s = gesetzKandidaten({ gegenstand: "probe", gesetze: [{ nr: 1, name: "**Kruste**", text: "**Kruste** · `kr`: Kruste mit Seillava, Hoehe und Breite." }], entwurf: { funktionen: [] }, buecher: [{ datei: "s.js", txt: selten }] }); // prettier-ignore
    if (!s[0].kandidaten.length || s[0].kandidaten[0].name !== "krusteForm") f.push("zwei Allerweltswörter schlagen ein seltenes · ist " + gesetzZeile(s[0])); // prettier-ignore
    // die schwache Spur: ein Gesetz, dessen Thema zwei Wörter trägt, findet im Buch nur das eine, häufige → NEU, nie ERWEITERN
    const licht = [...Array.from({ length: 8 }, (_, i) => "// das Licht des Himmels\nfunction licht" + i + "(x) { return x; }"), rest(3)].join("\n"); // prettier-ignore
    const l = gesetzKandidaten({ gegenstand: "probe", gesetze: [{ nr: 7, name: "**Licht der Glut**", text: "**Licht der Glut** · `lq`: fuenf Punktlichter." }], entwurf: { funktionen: [] }, buecher: [{ datei: "l.js", txt: licht }] }); // prettier-ignore
    const lz = gesetzZeile(l[0]);
    if (l[0].urteil !== "NEU" || !/schwache Spur: licht\d/.test(lz)) f.push("ein einzelnes Allerweltswort macht ERWEITERN · ist " + lz);
    // die benannten Parameter: der Entwurf nimmt p als erste Stelle (hulme(p, d)), das Buch hält p selbst (hulme(d)) → BINDEN
    const hBuch = ["// Lobenhoehe aus der Fliessgrenze (Hulme 1974)", "function hulme(d) { return Math.sqrt((2 * 100 * d) / (2600 * 9.81)); }", rest(8)].join("\n"); // prettier-ignore
    const hG = [{ nr: 5, name: "**Lobenhöhe**", text: "**Lobenhöhe** · `hulme`: h = Wurzel aus 2·tau·d/(rho·g) (Hulme 1974)." }];
    const hE = { funktionen: [{ name: "hulme", stellen: ["p", "d"], rein: true }] };
    const hA = (p, d) => Math.sqrt((2 * p.tau * d) / (p.rho * 9.81)), hB = (d) => Math.sqrt((2 * 100 * d) / (2600 * 9.81)); // prettier-ignore
    const PARAM = [{ name: "tau", wert: 100 }, { name: "rho", wert: 2600 }];
    const h = gesetzKandidaten({ gegenstand: "probe", gesetze: hG, entwurf: hE, buecher: [{ datei: "h.js", txt: hBuch }], entwurfFn: (n) => (n === "hulme" ? hA : n === "PARAMETER" ? PARAM : null), buchFn: () => hB }); // prettier-ignore
    if (h[0].urteil !== "BINDEN" || h[0].kandidaten[0].gegen !== "hulme(PARAMETER)") f.push("ein Paar mit den benannten Parametern des Entwurfs bindet nicht · ist " + gesetzZeile(h[0])); // prettier-ignore
    const h2 = gesetzKandidaten({ gegenstand: "probe", gesetze: hG, entwurf: hE, buecher: [{ datei: "h.js", txt: hBuch }], entwurfFn: (n) => (n === "hulme" ? hA : null), buchFn: () => hB }); // prettier-ignore
    if (h2[0].urteil === "BINDEN") f.push("ein Paar ungleicher Stellen bindet ohne benannte Parameter · ist " + gesetzZeile(h2[0]));
    // der Leser des Saugers liest die Tafel (erde, wolken: | Gesetz | Funktion · Formel | Quelle |) und die Nummer-Spalte
    const T = require("./entwurf-saug.cjs").rezeptGesetzeIn("## 2. Gesetze\n| # | Gesetz | Funktion | Quelle |\n|---|---|---|---|\n| 1 | **Krone** | `krone` | Fink 1978 |\n| 2 | Glut | `glut` | Hon 1994 |\n"); // prettier-ignore
    if (T.length !== 2 || T[0].name !== "Krone" || !/Fink 1978/.test(T[0].text)) f.push("die Tafel eines Rezepts liest keine zwei Gesetze mit Quelle · ist " + JSON.stringify(T)); // prettier-ignore
    return f;
}
module.exports = { gesetzKandidaten, gesetzZeile, gesetzErkennen, buchFunktionen, einbauSpannen, quellenIn, zahlenIn, stammGleich, abweichung, selbsttest }; // prettier-ignore

if (require.main === module) {
    const a = process.argv.slice(2);
    if (a.includes("--selbsttest")) {
        const f = selbsttest();
        console.log(f.length ? "SELBSTTEST ROT — " + f.join(" · ") : "SELBSTTEST GRÜN — Kopie, ERWEITERN mit Mehr, das seltene Wort vor dem Allerweltswort, schwache Spur wird NEU, BINDEN ≤ 1 % auch über PARAMETER, 2 % daneben bindet nicht, NEU");
        process.exitCode = f.length ? 1 : 0;
    } else {
        const r = gesetzErkennen(a[0] || "zerfall", { rechne: !a.includes("--ohne-rechnen") });
        console.log(`GESETZE ${a[0] || "zerfall"} gegen ${r.heim} und Nachbarn ${r.buecher.join(" · ")} (${r.ms} ms)`);
        for (const z of r.zeilen) console.log(z);
        const mit = r.urteile.filter((u) => u.kandidaten.length).length;
        console.log(`MIT KANDIDAT-ZEILE ${mit} von ${r.urteile.length} · BINDEN ${r.urteile.filter((u) => u.urteil === "BINDEN").length} · ERWEITERN ${r.urteile.filter((u) => u.urteil === "ERWEITERN").length} · NEU ${r.urteile.filter((u) => u.urteil === "NEU").length}`); // prettier-ignore
    }
}
