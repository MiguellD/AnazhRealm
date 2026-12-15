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
// (rein, wo die Zuträger rein sind) DIE KANDIDATEN ALLER GESETZE eines Entwurfs:
//   gesetze  [{ nr, name, text }] (rezeptListe) · entwurf { funktionen: [{ name, stellen, rein }] } · buecher [{ datei, txt }]
//   entwurfFn(name) / buchFn(datei, name) → aufrufbar oder null (die Saat-Rechnung; ohne sie urteilt der Text allein)
// → [{ nr, name, urteil, kandidaten: [{ datei, zeile, name, gruende, abw }], mehr: [..], kopie: [..] }]
function gesetzKandidaten({ gegenstand, gesetze, entwurf, buecher, entwurfFn, buchFn, saat = 7 }) {
    const efn = new Map((entwurf.funktionen || []).map((f) => [f.name, f]));
    const tafeln = buecher.map((b) => ({ ...b, fn: buchFunktionen(b.txt), spannen: einbauSpannen(b.txt, gegenstand) }));
    return gesetze.map((g) => {
        // die Funktionen DES Gesetzes stehen in seinem Kopf (vor dem ersten Doppelpunkt), die im Text sind Helfer (`glatt(10,16,…)`)
        const kopfText = String(g.name || "") + " " + String(g.text).split(/:\s/)[0];
        const namen = [...new Set([...kopfText.matchAll(/[A-Za-z_$][\w$]*/g)].map((m) => m[0]).filter((w) => efn.has(w) || /[a-z][A-Z]/.test(w)))]; // prettier-ignore
        // das Thema: das erste Hauptwort nach dem Kopf („anatomischer Leib“, „Frischlingsstreifen“) — es wiegt mehr als ein Namensteil
        const rumpf = String(g.text).includes(": ") ? String(g.text).slice(String(g.text).indexOf(": ") + 2) : String(g.text);
        const thema = ((rumpf.replace(/`[^`]*`/g, " ").match(/\b[A-ZÄÖÜ][\wäöüß]*(?:-[A-ZÄÖÜ][\wäöüß]*)?/) || [""])[0].split("-").map(wortNorm)).filter((w) => w.length >= 4); // prettier-ignore
        const namensTeile = namen.flatMap(bezeichnerTeile).filter((w) => w.length >= 4 && !ALLGEMEIN.has(w));
        const stamm = [...new Set([...thema, ...namensTeile])];
        const gewicht = (w) => (thema.includes(w) ? 4 : 2);
        // die Sache des Gesetzes: seine Hauptwörter (Querschnitt, Volumen, Seitenlage …) — je eines im Leib des Kandidaten zählt 1
        const sache = [...new Set([...rumpf.replace(/`[^`]*`/g, " ").matchAll(/\b[A-ZÄÖÜ][a-zäöüß]{4,}/g)].map((m) => wortNorm(m[0])))].filter((w) => !ALLGEMEIN.has(w) && !/^(kosten|dreieck|woche|seite|stelle)/.test(w)); // prettier-ignore
        const verwandt = (w) => VERWANDT.filter((r) => r.some((x) => stammGleich(x, w))).flat().filter((x) => !stammGleich(x, w)); // prettier-ignore
        const quellen = quellenIn(g.text), zahlen = zahlenIn(g.text); // prettier-ignore
        const stellig = new Set(namen.filter((n) => efn.has(n) && !ALLGEMEIN.has(n)).map((n) => efn.get(n).stellen.length));
        const kopie = [], kand = []; // prettier-ignore
        for (const b of tafeln)
            for (const f of b.fn) {
                const inEinbau = b.spannen.some(([a, e]) => f.pos >= a && f.pos < e);
                if (inEinbau && efn.has(f.name)) {
                    if (namen.includes(f.name)) kopie.push(b.datei + ":" + f.zeile + " " + f.name);
                    continue;
                }
                if (/Haelt$|Nerv$/.test(f.name)) continue; // ein Nerv ist ein Zeuge des Gesetzes, nie sein Ort
                const gruende = [];
                let punkte = 0;
                if (namen.includes(f.name) && !ALLGEMEIN.has(f.name)) gruende.push("gleicher Name"), (punkte += 6);
                const nt = bezeichnerTeile(f.name).filter((w) => w.length >= 3);
                const imNamen = stamm.filter((w) => nt.some((t) => stammGleich(w, t)));
                const sinnNamen = stamm.filter((w) => !imNamen.includes(w) && nt.some((t) => verwandt(w).includes(t)));
                if (imNamen.length && !gruende.length) gruende.push("Wort " + imNamen.slice(0, 2).join("/")), (punkte += Math.max(...imNamen.map(gewicht))); // prettier-ignore
                else if (sinnNamen.length && !gruende.length) gruende.push("Sinn " + sinnNamen[0] + "→" + nt.find((t) => verwandt(sinnNamen[0]).includes(t))), (punkte += gewicht(sinnNamen[0]) - 1); // prettier-ignore
                const kopfW = new Set(f.kopf.split(/[^A-Za-zÄÖÜäöüß]+/).map(wortNorm).filter((w) => w.length >= 4));
                const imKopf = stamm.filter((w) => !imNamen.includes(w) && [...kopfW].some((t) => stammGleich(w, t)));
                if (imKopf.length) gruende.push("Kopf " + imKopf.slice(0, 2).join("/")), (punkte += Math.min(2, imKopf.length));
                const leib = f.kopf + "\n" + b.txt.slice(f.pos, Math.min(f.ende, f.pos + 6000));
                const leibW = new Set(leib.split(/[^A-Za-zÄÖÜäöüß]+/).filter((w) => w.length >= 5).map(wortNorm));
                const inSache = punkte ? sache.filter((w) => !stamm.includes(w) && [...leibW].some((t) => stammGleich(w, t))) : [];
                if (inSache.length) gruende.push("Sache " + inSache.slice(0, 3).join("/")), (punkte += Math.min(4, inSache.length));
                const fq = quellenIn(leib);
                const gq = quellen.filter((q) => fq.includes(q));
                if (gq.length) gruende.push("Quelle " + gq.join("/")), (punkte += 3);
                if (stellig.has(f.stellen.length) && punkte) gruende.push(f.stellen.length + " Stellen"), (punkte += 1);
                if (punkte && b.heim) punkte += 1; // das gewählte Buch vor seinen Nachbarn
                if (punkte >= 4) kand.push({ datei: b.datei, zeile: f.zeile, name: f.name, gruende, punkte, f, b });
            }
        // bei gleichem Gewicht das größere Gesetz (der Bau eines Tiers vor seinem Helfer)
        kand.sort((x, y) => y.punkte - x.punkte || y.f.bis - y.f.zeile - (x.f.bis - x.f.zeile));
        const besten = kand.slice(0, 4);
        // die Saat-Rechnung: je Kandidat mit gleicher Stelligkeit wie eine reine Funktion des Gesetzes, beide erreichbar
        for (const k of besten) {
            const partner = namen.find((n) => efn.has(n) && efn.get(n).rein && efn.get(n).stellen.length === k.f.stellen.length);
            const a = partner && entwurfFn && entwurfFn(partner), b = partner && buchFn && buchFn(k.datei, k.name); // prettier-ignore
            if (typeof a !== "function" || typeof b !== "function") continue;
            let s = saat >>> 0 || 1, max = null; // prettier-ignore
            const zufall = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
            try {
                for (let i = 0; i < 5; i++) {
                    const args = k.f.stellen.map(() => 0.1 + 0.8 * zufall());
                    const d = abweichung(a(...args), b(...args));
                    if (d === null) {
                        max = null;
                        break;
                    }
                    max = Math.max(max || 0, d);
                }
            } catch (e) {
                max = null;
            }
            if (max !== null) k.abw = max, k.gegen = partner; // prettier-ignore
        }
        // der Faden: ruft ein Kandidat ein großes Gesetz desselben Buchs außerhalb des Einbaus (≥ 60 Zeilen, lebenderLeib → bauTier), steht es dabei
        for (const k of besten) {
            const tafel = tafeln.find((t) => t.datei === k.datei), gross = new Map(tafel.fn.filter((f) => f.bis - f.zeile >= 60 && f.name !== k.name && !tafel.spannen.some(([a, e]) => f.pos >= a && f.pos < e)).map((f) => [f.name, f])); // prettier-ignore
            const ruf = [...k.b.txt.slice(k.f.pos, k.f.ende).matchAll(/\b([A-Za-z_$][\w$]*)\s*\(/g)].map((m) => m[1]).find((n) => gross.has(n)); // prettier-ignore
            if (ruf) k.gruende.push("ruft " + ruf + " " + k.datei + ":" + gross.get(ruf).zeile);
        }
        const bindet = besten.find((k) => k.abw !== undefined && k.abw <= 1);
        let mehr = [];
        if (!bindet && besten.length) {
            const t = besten.map((k) => k.b.txt.slice(k.f.pos, k.f.ende) + "\n" + k.f.kopf).join("\n");
            mehr = [...zahlen.filter((z) => !new RegExp("(?<![\\d.])" + z.replace(".", "\\.") + "(?![\\d])").test(t)).slice(0, 6), ...quellen.filter((q) => !quellenIn(t).includes(q)).map((q) => "Quelle " + q)]; // prettier-ignore
        }
        const urteil = !besten.length ? "NEU" : bindet ? "BINDEN" : "ERWEITERN";
        return { nr: g.nr, name: g.name, urteil, mehr, kopie, kandidaten: besten.map(({ datei, zeile, name, gruende, abw, gegen }) => ({ datei, zeile, name, gruende, abw, gegen })) }; // prettier-ignore
    });
}
// (rein) EINE Zeile je Gesetz
function gesetzZeile(e) {
    const k = e.kandidaten.map((c) => `${c.name} ${c.datei}:${c.zeile} (${c.gruende.join(" · ")}${c.abw !== undefined ? ` · gegen ${c.gegen} ${c.abw} %` : ""})`); // prettier-ignore
    const kopie = e.kopie.length ? ` · eigene Kopie des Einbaus ${e.kopie.join(", ")}` : "";
    const mehr = e.urteil === "ERWEITERN" && e.mehr.length ? ` · der Entwurf trägt mehr: ${e.mehr.join(", ")}` : "";
    return `GESETZ ${e.nr} ${String(e.name).replace(/`/g, "").slice(0, 40)} · ${e.urteil}${k.length ? " · " + k.join(" · ") : " · kein Kandidat im Buch und seinen Nachbarn"}${mehr}${kopie}`; // prettier-ignore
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
    const gesetze = S.rezeptListe(md);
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
    const bau = ["function bauTier(F) {", ...Array.from({ length: 61 }, () => "  F += 1;"), "  return F;", "}", "// der Leib des toten Tiers", "function totLeib(m) { return bauTier(m); }", "// die Ratsche des Leibs", "function leibHaelt(m) { return m > 0; }"].join("\n"); // prettier-ignore
    const faden = gesetzKandidaten({ gegenstand: "probe", gesetze: [{ nr: 1, name: "derive", text: "`derive`: toter Leib mit Querschnitt." }], entwurf: { funktionen: [{ name: "derive", stellen: ["m"], rein: false }] }, buecher: [{ datei: "t.js", txt: bau, heim: true }] }); // prettier-ignore
    const fz = gesetzZeile(faden[0]);
    if (!/totLeib t\.js:\d+ \([^)]*ruft bauTier t\.js:1/.test(fz)) f.push("ein Kandidat, der den großen Bau ruft, nennt ihn nicht · ist " + fz);
    if (faden[0].kandidaten.some((k) => k.name === "leibHaelt")) f.push("ein Nerv gilt als Ort des Gesetzes · ist " + fz);
    return f;
}
module.exports = { gesetzKandidaten, gesetzZeile, gesetzErkennen, buchFunktionen, einbauSpannen, quellenIn, zahlenIn, stammGleich, abweichung, selbsttest }; // prettier-ignore

if (require.main === module) {
    const a = process.argv.slice(2);
    if (a.includes("--selbsttest")) {
        const f = selbsttest();
        console.log(f.length ? "SELBSTTEST ROT — " + f.join(" · ") : "SELBSTTEST GRÜN — Kopie, ERWEITERN mit Mehr, BINDEN ≤ 1 %, 2 % daneben bindet nicht, NEU");
        process.exitCode = f.length ? 1 : 0;
    } else {
        const r = gesetzErkennen(a[0] || "zerfall", { rechne: !a.includes("--ohne-rechnen") });
        console.log(`GESETZE ${a[0] || "zerfall"} gegen ${r.heim} und Nachbarn ${r.buecher.join(" · ")} (${r.ms} ms)`);
        for (const z of r.zeilen) console.log(z);
        const mit = r.urteile.filter((u) => u.kandidaten.length).length;
        console.log(`MIT KANDIDAT-ZEILE ${mit} von ${r.urteile.length} · BINDEN ${r.urteile.filter((u) => u.urteil === "BINDEN").length} · ERWEITERN ${r.urteile.filter((u) => u.urteil === "ERWEITERN").length} · NEU ${r.urteile.filter((u) => u.urteil === "NEU").length}`); // prettier-ignore
    }
}
