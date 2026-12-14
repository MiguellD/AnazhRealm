"use strict";
// DIE KETTE DER DOMÄNE (kette1 9.12.; Wort des Schöpfers 9.12.: „machen wir einige dinge im kreis, korrigieren es weil wir es falsch messen
// und definieren und dann wieder zurück? … nutzen wir bilder … als stützen und bauen sie auf unterster ebene, synergetisch, einheitlich,
// physikalisch korrekt?“ · „wie kriegen wir diese denkweise in den macherbrief, kopf, ins system?“): jede Domäne der Welt ist EINE Kette von
// Gliedern in physikalischen Einheiten; ein Kopf schneidet ein GLIED als reine Funktion im Kern, nie ein Symptom im Bild. Die Domänen sind
// die neun der SYSTEMKARTE (`git show origin/koordination:SYSTEMKARTE.md` §2, D1–D9, dieselben Namen) — hier steht nur, was die Karte nicht
// trägt: je Domäne ihre Glieder mit Einheit und Wortschatz. Der STAND jedes Glieds ist nie gehalten, er ist eine Funktion von Code und Linie
// (`ketteStand`): Kern-Funktion ja/nein (eine Deklaration in einer Datei aus cores.manifest.json, deren Name den Wortschatz trifft, oder die
// Marke `GLIED <Domäne>/<Glied>` im Kern), Hand-Zahlen in Welt-Dateien (Zeilen außerhalb der Kerne, die den Wortschatz und eine Dezimalzahl
// tragen) und die Köpfe je Glied binnen 72 h. DER KREIS-NERV (`kreiseAus`, rein): ≥ 3 Köpfe an derselben Welt-Datei und demselben Glied
// binnen 72 h, ohne dass der Kern im selben Fenster eine Deklaration am Glied lernte → KREIS mit Datei, Köpfen, Wort und Glied.
// Band: Pharr, Jakob, Humphreys, PBRT 4. Aufl. 2023 (Licht als Kette Quelle → Medium → BSDF → Sensor in radiometrischen Einheiten) ·
// Lagarde & de Rousiers 2014, „Moving Frostbite to PBR“ (Licht in lm/lx/cd, Kamera in EV100) · Nagappan & Ball 2005, ICSE (relative
// Änderungs-Dichte an derselben Datei trennt fehleranfällige Binärdateien mit 89,0 % Trefferquote — der Kreis ist diese Dichte am Glied).
const fs = require("fs");
const path = require("path");

const KREIS = Object.freeze({ koepfe: 3, stunden: 72, max: 6 });
// Dateien des Apparats und der Ablage tragen kein Glied der Welt (ihr Kreis ist kein Kreis der Physik)
const NIE_WELT = /^(scripts|docs|artifacts|referenz|spec|vision|plan|\.claude|\.github|test|tests)\/|^(package(-lock)?\.json|index\.html|cores\.manifest\.json|[\w.-]+\.md)$/; // prettier-ignore
const g = (name, einheit, wort) => Object.freeze({ name, einheit, wort });
// die Glieder je Domäne: Name, Einheit (die physikalische Größe, an der die Stütze gemessen wird) und Wortschatz (Betreff, Deklaration,
// Welt-Zeile); `alias` ordnet ein Buch seiner Domäne, wenn Zeile 1 kein Glied nennt
const KETTE = Object.freeze({
    D1: Object.freeze({ name: "Gelände · Boden · Wasser", alias: /^(gelaende|boden|wasser|fluss|relief|erdbau|hydro|see)/, glieder: Object.freeze([g("Relief", "m Höhe", /relief|hebung|gebirge|tektonik|massiv/i), g("Hang", "° Neigung", /hang(?!e)|neigung|erosion|b(oe|ö)schung|erdbau|terrass/i), g("Wasser", "m³/s Abfluss", /wasser|fl(u|ü)ss|abfluss|hydro|pegel|ufer|seen?\b/i), g("Boden", "Feuchte %, Körnung mm", /boden|gestein|lehm|fels|sand\b/i)]) }), // prettier-ignore
    D2: Object.freeze({ name: "Vegetation · Natur-Wand", alias: /^(vegetation|wuchs|wald|baum|wiese|phyto|flur|gras|natur)/, glieder: Object.freeze([g("Standort", "mm/a Niederschlag, °C", /standort|klima|niederschlag|lebensraum|biom/i), g("Dichte", "Pflanzen/ha", /bestand|waldmantel|saat|pflanz|streu\b|bewuchs/i), g("Wuchs", "m/a, Alter a", /wuchs|wachs|jahrring|keim/i), g("Gestalt", "m Krone, LAI m²/m²", /krone|laub|nadel|halm|ge(ae|ä)st|blatt(?!es?\b)/i)]) }), // prettier-ignore
    D3: Object.freeze({ name: "Siedlung · Dorf → Stadt · Bauen", alias: /^(siedlung|dorf|stadt|haus|bau|fachwerk|ort|markt)/, glieder: Object.freeze([g("Lage", "° Hang, m zum Wasser", /ortwahl|ortplan|lage\b/i), g("Grundriss", "m² Parzelle", /grundriss|parzelle|footprint|gasse|mauer|stra(ss|ß)e/i), g("Bau", "m Stockwerk, Stoff", /h(a|ä)us|dach|giebel|fachwerk|stockwerk|fenster/i), g("Wachstum", "Einwohner, a", /weiler|metropole|einwohner|epoche|wachstum|dorf|stadt/i)]) }), // prettier-ignore
    D4: Object.freeze({ name: "Tiere · Rudel", alias: /^(tier|kreatur|rudel|herde|tetrapoda|fauna|vogel)/, glieder: Object.freeze([g("Leib", "kg, m Schulterhöhe", /skelett|gattung|tierleib|kreatur/i), g("Gang", "m/s, Hz Schrittfolge", /gangart|trab|galopp|gangschritt/i), g("Sinn", "m Fluchtdistanz", /flucht|furcht|jagd|witter/i), g("Rudel", "m Abstand, Tiere je Gruppe", /rudel|herde|schwarm|separation/i)]) }), // prettier-ignore
    D5: Object.freeze({ name: "Mensch · NPC · Spieler", alias: /^(mensch|koerper|bewohner|npc|spieler|leib|pose|menge)/, glieder: Object.freeze([g("Leib", "m, kg", /k(oe|ö)rper|haut|haar|gesicht/i), g("Bewegung", "m/s, Schritt m", /bewegung|sprung|pose|f(ue|ü)(ss|ß)e|fu(ss|ß)\b/i), g("Absicht", "h Tagesplan", /absicht|tagesplan|routine|seele|stimmung|beruf/i), g("Gemeinschaft", "Personen, m Abstand", /bewohner|gedr(ae|ä)nge|leute\b|npc/i)]) }), // prettier-ignore
    D6: Object.freeze({ name: "Fahrzeug · Ritt · Kamera", alias: /^(fahr|vehicle|ritt|garage|wagen|kamera)/, glieder: Object.freeze([g("Antrieb", "kW, N·m", /antrieb|motor|drehmoment|zugkraft/i), g("Haftung", "μ, N", /reifen|haftung|federung|rutsch/i), g("Aufbau", "kg, m Radstand", /fahrzeug|wagen|karren|kutsche|boot\b|ritt\b|reiten/i), g("Kamera", "m Abstand, ° Blickwinkel", /kamera|chase/i)]) }), // prettier-ignore
    D7: Object.freeze({ name: "Licht · Stoff · Ferne", alias: /^(licht|himmel|blende|schatten|nacht|sonne|atmo)/, glieder: Object.freeze([g("Quelle", "lm, cd, K", /licht_?gesetz|leucht|lampe|laterne|kerze|fackel|kelvin|(?<!vo)lumen|candela|sonnen(stand|h(oe|ö)he|bahn)/i), g("Luft", "1/m Extinktion, Durchlass", /atmo|extinkt|rayleigh|nebel|dunst|durchlass|aerosol/i), g("Fläche", "Albedo, Rauheit", /albedo|farb_?gesetz|brdf|bsdf|rauheit|reflekt|glanz(?!selbst)/i), g("Auge", "EV100, cd/m²", /belicht|blende|exposure|ev100|adapt|tonkurve|tonemap|nacht-?auge|purkinje/i)]) }), // prettier-ignore
    D8: Object.freeze({ name: "Studios · Hülle · Foundry", alias: /^(studio|foundry|huelle|rezept|karte|impostor)/, glieder: Object.freeze([g("Rezept", "Parameter", /rezept|preset/i), g("Gestalt", "Dreiecke", /dreieck|\btris\b|geometrie|mesh/i), g("Stufe", "m Abstand je Stufe", /\blod\b|stufen-?abstand/i), g("Karte", "px je m", /impostor|peilung|atlas/i)]) }), // prettier-ignore
    D9: Object.freeze({ name: "Ankunft · Takt · Kosten · Prüfen", alias: /^(ankunft|takt|kosten|leistung|diaet|tor|laden)/, glieder: Object.freeze([g("Arbeit", "ms CPU je Bild", /haupt-?faden|worker|cpu/i), g("Schlange", "s Warten", /schlange|freigabe|pumpe/i), g("Zeichnen", "Zeichen-Aufrufe, Dreiecke", /zeichen-?aufruf|drawcall|draw-?call/i), g("Bild", "ms je Buch ≤ buchScheibeVon(Änderung)", /bildzeit|p95|stocker|frame-?zeit/i)]) }), // prettier-ignore
});
const DOMAENEN = Object.keys(KETTE);
const gliedName = (d, i) => `${KETTE[d].name.split(" · ")[0]}/${KETTE[d].glieder[i].name}`;
const kettenText = (d) => `${d} ${KETTE[d].name}: ${KETTE[d].glieder.map((x) => `${x.name} (${x.einheit})`).join(" → ")}`;
const norm = (s) => String(s || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").trim(); // prettier-ignore

// (rein) EIN GLIED BEIM NAMEN: „Licht/Auge“ · „D7/Auge“ · „Auge“ (nur wenn eindeutig) → { d, i, name } | { fehler }
function gliedFinden(wort) {
    const w = norm(wort).replace(/[„“"'.,;:]+$/g, "");
    if (!w) return { fehler: "kein Name" };
    const [a, b] = w.includes("/") ? w.split("/") : [null, w];
    const treffer = [];
    for (const d of DOMAENEN) {
        if (a && norm(d) !== a && norm(KETTE[d].name.split(" · ")[0]) !== a && !KETTE[d].alias.test(a)) continue;
        KETTE[d].glieder.forEach((x, i) => norm(x.name) === b && treffer.push({ d, i, name: gliedName(d, i) }));
    }
    if (treffer.length === 1) return treffer[0];
    if (treffer.length > 1) return { fehler: `„${wort}“ ist mehrdeutig (${treffer.map((t) => t.name).join(" · ")}) — nenne die Domäne` };
    return { fehler: `„${wort}“ ist kein Glied der neun Ketten` };
}
// (rein) DAS GLIED AUS ZEILE 1 DES BRIEFS: der rohe Text der fünf Zeilen (oder Zeile 1 selbst) → { glied, roh } | { fehlt } | { fehler }
const GLIED_WORT = /\bGLIED:\s*([^\s·,;—–()]+(?:\s*\/\s*[^\s·,;—–()]+)?)/;
function gliedAusZeile1(text) {
    const t = String(text == null ? "" : text).replace(/\r/g, "");
    let z1 = t;
    if (/^\s*\{/.test(t))
        try {
            z1 = String(JSON.parse(t).gesetz || "");
        } catch {
            z1 = "";
        }
    else {
        const teile = t.split(/^[ \t]*([1-5])[.)][ \t]+/m);
        const i = teile.indexOf("1");
        if (i > 0) z1 = teile[i + 1] || "";
    }
    const m = GLIED_WORT.exec(z1);
    if (!m) return { fehlt: true };
    const roh = m[1].replace(/\s+/g, "");
    const r = gliedFinden(roh);
    return r.fehler ? { fehler: r.fehler, roh } : { glied: r, roh };
}

// (rein) DIE DOMÄNE EINES BUCHS: das Glied aus Zeile 1, sonst der Name des Buchs (alias, dann Wortschatz), sonst die Betreffe seiner Köpfe
function domaeneVon({ buch = "", glied = null, betreffe = [] } = {}) {
    if (glied && glied.d) return glied.d;
    const b = norm(buch).replace(/\d+$/, "");
    for (const d of DOMAENEN) if (KETTE[d].alias.test(b)) return d;
    for (const d of DOMAENEN) if (KETTE[d].glieder.some((x) => x.wort.test(b))) return d;
    const je = new Map();
    for (const s of betreffe) for (const d of DOMAENEN) for (const x of KETTE[d].glieder) if (x.wort.test(s)) je.set(d, (je.get(d) || 0) + 1);
    return [...je].sort((x, y) => y[1] - x[1]).map((x) => x[0])[0] || null;
}

// DIE KERN-DATEIEN (cores.manifest.json, die EINE Liste der Gesetzbücher) und die Welt-Dateien (stamm/ und die Skripte der Wurzel, die
// kein Kern und kein Server sind)
function dateienVon(root) {
    let m = [];
    try {
        m = JSON.parse(fs.readFileSync(path.join(root, "cores.manifest.json"), "utf8"));
    } catch {}
    const kern = [...new Set(m.flatMap((c) => c.scripts || []))].filter((d) => fs.existsSync(path.join(root, d)));
    const kernSet = new Set(kern);
    let welt = [];
    try {
        welt = fs.readdirSync(path.join(root, "stamm")).filter((n) => n.endsWith(".js")).map((n) => `stamm/${n}`);
    } catch {}
    try {
        welt.push(...fs.readdirSync(root).filter((n) => n.endsWith(".js") && !kernSet.has(n) && !/server|bruecke|worklet/.test(n)));
    } catch {}
    return { kern, welt };
}
const DEKL = /^\s*(?:export\s+)?(?:async\s+)?(?:function\s*\*?\s*([\w$]+)\s*\(|(?:const|let|var)\s+([\w$]+)\s*=)/;
const MARKE = /\bGLIED\s+([\wÄÖÜäöüß]+\/[\wÄÖÜäöüß]+)/;
const DEZIMAL = /(?<![\w.])\d*\.\d+(?![\w.])/;
const KOMMENTAR = /^\s*(\/\/|\*|\/\*)/;
// (rein) eine Deklaration trifft das Glied: ihr Name trägt den Wortschatz (nie ein Selbsttest), oder die Marke nennt es
const deklTrifft = (name, x) => !!name && !/selbsttest/i.test(name) && x.wort.test(name);

// DER STAND DER KETTE (liest die Kerne, die Welt-Dateien und `linie` — die Köpfe der Linie binnen KREIS.stunden mit Betreff und Dateien):
// je Glied { name, einheit, kern: "datei:zeile name" | null, kernN, hand: { n, datei, nDatei }, koepfe }
// (platz7, A21) DAS GEDÄCHTNIS DES STANDS: der Stand ohne Köpfe ist eine FUNKTION der Domäne und der Kern- und Welt-Dateien — sein
// Schlüssel ist der Stempel (mtime, Größe) jeder Datei, die er liest; wegwerfbar, nie falsch (DENKWEISE Satz 8). Er liegt als Datei,
// weil jeder Griff der Hand in einem frischen Faden rechnet; ein Stempel jünger als STAND.racyMs trägt keinen Schlüssel (git: „racy clean“).
// Martin 2013 (aosabook, Ninja): der No-op-Lauf fragt nur Stempel statt Inhalte — SCons 30 s bis zum Start gegen Ninja knapp unter 1 s, Faktor >= 30.
const STAND = Object.freeze({ ms: 150, racyMs: 2000, form: 1 }); // Band: Faktor >= 4 unter dem Neu-Lesen 0,6 s (gemessen 10.12.)
const standDatei = (root, d) => path.join(require("os").tmpdir(), `anazh-kette-${require("crypto").createHash("sha1").update(`${path.resolve(root).toLowerCase()}|${d}`).digest("hex").slice(0, 12)}.json`); // prettier-ignore
function standSchluessel(root, d, dateien) {
    let juengst = 0;
    const teile = [d, STAND.form, ...KETTE[d].glieder.map((x) => `${x.name}:${x.wort.source}`)];
    for (const f of dateien) {
        let s = null;
        try {
            s = fs.statSync(path.join(root, f));
        } catch {
            /* fehlt: der Stempel sagt es */
        }
        if (s) juengst = Math.max(juengst, s.mtimeMs);
        teile.push(s ? `${f}:${s.mtimeMs}:${s.size}` : `${f}:-`);
    }
    return { schluessel: require("crypto").createHash("sha1").update(teile.join("\n")).digest("hex"), juengst, stempel: dateien.length }; // prettier-ignore
}
// der Nerv (rein, O(1)): ein Stand, der sein Gedächtnis traf, kostet doch mehr als das Band — das Gedächtnis griff nicht
const standNerv = (g) => (g && g.treffer && g.ms > STAND.ms ? `NERV ketteGedaechtnis: der Stand der Kette traf sein Gedächtnis und kostete doch ${Math.round(g.ms)} ms (Schwelle ${STAND.ms} ms, Martin 2013: No-op fragt nur Stempel, Faktor >= 30) bei ${g.stempel} Stempeln · Täter scripts/lib/kette.cjs ketteStand` : null); // prettier-ignore
function ketteStand(root, d, linie = [], o = {}) {
    const K = KETTE[d];
    if (!K) return null;
    const t0 = o.jetzt || Date.now();
    const { kern, welt } = dateienVon(root);
    const datei = o.datei || standDatei(root, d);
    const k = standSchluessel(root, d, [...kern, ...welt]);
    let alt = null;
    try {
        alt = JSON.parse(fs.readFileSync(datei, "utf8"));
    } catch {
        /* kein Gedächtnis: gelesen */
    }
    const treffer = !!(alt && alt.schluessel === k.schluessel && Array.isArray(alt.stand));
    const stand = treffer ? alt.stand : standLesen(root, d, kern, welt);
    if (!treffer && k.juengst < t0 - (o.racyMs ?? STAND.racyMs)) {
        const tmp = `${datei}.${process.pid}.tmp`;
        try {
            fs.writeFileSync(tmp, JSON.stringify({ schluessel: k.schluessel, stand }));
            fs.renameSync(tmp, datei);
        } catch {
            /* ein Gedächtnis, das nicht liegt, liest beim nächsten Ruf neu — nie falsch */
        }
    }
    // die Köpfe sind eine Funktion der Linie des Rufs, nie des Gedächtnisses
    const aus = stand.map((x) => ({ ...x, hand: { ...x.hand }, koepfe: 0 }));
    for (const kp of linie) if ((kp.dateien || []).some((f) => !NIE_WELT.test(f))) K.glieder.forEach((x, i) => x.wort.test(betreffRumpf(kp.betreff)) && aus[i].koepfe++); // prettier-ignore
    aus.gedaechtnis = { treffer, ms: Date.now() - t0, stempel: k.stempel };
    return aus;
}
function standLesen(root, d, kern, welt) {
    const K = KETTE[d];
    const stand = K.glieder.map((x, i) => ({ name: x.name, voll: gliedName(d, i), einheit: x.einheit, kern: null, kernN: 0, hand: { n: 0, datei: null, nDatei: 0 }, koepfe: 0 })); // prettier-ignore
    for (const f of kern) {
        let t = "";
        try {
            t = fs.readFileSync(path.join(root, f), "utf8");
        } catch {
            continue;
        }
        const L = t.split("\n");
        for (let z = 0; z < L.length; z++) {
            const r = DEKL.exec(L[z]);
            const mk = MARKE.exec(L[z]);
            if (!r && !mk) continue;
            const name = r ? r[1] || r[2] : null;
            K.glieder.forEach((x, i) => {
                if (!(deklTrifft(name, x) || (mk && gliedFinden(mk[1]).name === gliedName(d, i)))) return;
                stand[i].kernN++;
                // ein GESETZ (Name in Großbuchstaben) oder die Marke steht vor der ersten Funktion
                const gesetz = !name || /^[A-Z][A-Z0-9_]+$/.test(name);
                if (!stand[i].kern || (gesetz && !stand[i].kernGesetz)) Object.assign(stand[i], { kern: `${f}:${z + 1} ${name || mk[0]}`, kernGesetz: gesetz });
            });
        }
    }
    for (const f of welt) {
        let t = "";
        try {
            t = fs.readFileSync(path.join(root, f), "utf8");
        } catch {
            continue;
        }
        const je = K.glieder.map(() => 0);
        for (const z of t.split("\n")) if (!KOMMENTAR.test(z) && DEZIMAL.test(z)) K.glieder.forEach((x, i) => x.wort.test(z) && je[i]++);
        je.forEach((n, i) => {
            stand[i].hand.n += n;
            if (n > stand[i].hand.nDatei) stand[i].hand = { ...stand[i].hand, datei: f, nDatei: n };
        });
    }
    return stand;
}
// der Rumpf eines Betreffs ohne Buch-Präfix und ohne die Marke der Schlange („· SCHLANGE B12 stufe“, `lande` schreibt sie an jeden Kopf
// einer Zeile) — sie ist die Adresse des Laufs, kein Wort des Glieds: bis hier las das Glied Ankunft/Schlange (Wort /schlange/) jede
// Marke als Wort und nannte jede Datei mit drei Köpfen aus der Schlange einen KREIS (9.12.: 8 von 31 Kreisen, vehicle-core.js an 305b8d07)
// (platz7) JEDE Marke, nicht nur die letzte: ein Kopf schließt zwei Glieder einer Familie („· SCHLANGE A16a stufe · SCHLANGE A16 …“,
// 2325b084b5) — die erste Marke blieb als Wort stehen und nannte stamm/siedlung-bewohner.js einen KREIS der Ankunft
const betreffRumpf = (s) => String(s || "").replace(/^[\w-]+:\s*/, "").replace(/\s*·\s*SCHLANGE\s[^·]*/g, "");
// (platz7, A20a; Koordinator 9.12. 21:3x: „die Werkbank-Schlange ist kein Glied der Ankunft“) DAS WORT DES APPARATS: ein Kopf, der die
// Quelle eines Begriffs des Apparats trägt, spricht mit dessen Wort vom Apparat — die Werkbank-Schlange (scripts/lib/brief.cjs
// `schlangeLesen`) ist die Schlange der Arbeit, nie die Lade-Schlange des Glieds Ankunft/Schlange (s Warten). Bis hier nannte jeder Kopf
// der Werkbank-Schlange, der ihre Ansicht (stamm/werkstatt-hud.js) mitzog, einen KREIS an D9 (9.12. 21:28: 5 Köpfe an 7b4e44ddfb).
// (rein) Betreff, Dateien → der Rumpf ohne die Wörter des Apparats, dessen Quelle der Kopf trägt; Mutante „Apparat-Wort blind“
const APPARAT_WORT = Object.freeze([[/^scripts\/lib\/brief\.cjs$/, /\bschlange\w*/gi]]);
const rumpfDerWelt = (betreff, dateien = [], mutante = null) => APPARAT_WORT.reduce((s, [q, w]) => (mutante !== "Apparat-Wort blind" && (dateien || []).some((f) => q.test(f)) ? s.replace(w, "") : s), betreffRumpf(betreff)); // prettier-ignore
// (rein) die Zeilen der Kette im Brief: der Kopf mit der Kette, je Glied sein Stand, das genannte Glied markiert
function ketteZeilen(d, stand, { glied = null, kreise = [] } = {}) {
    if (!d || !stand) return [`**Die Kette:** keine Domäne erkannt — Zeile 1 nennt \`GLIED: <Domäne>/<Glied>\` (${DOMAENEN.map((x) => `${x} ${KETTE[x].name.split(" · ")[0]}`).join(" · ")})`]; // prettier-ignore
    const z = [`**Die Kette** (${kettenText(d)} · SYSTEMKARTE §2 ${d}; Stand aus Kern, Welt-Dateien und Linie ${KREIS.stunden} h, scripts/lib/kette.cjs)${glied ? ` — dein GLIED: **${glied.name}**` : ""}:`]; // prettier-ignore
    for (const s of stand) {
        const mein = glied && glied.name === s.voll;
        z.push(`- ${mein ? "→ " : ""}${s.name} (${s.einheit}): Kern-Funktion ${s.kern ? `ja · ${s.kern}${s.kernN > 1 ? ` (+${s.kernN - 1})` : ""}` : "NEIN"} · Hand-Zahlen in Welt-Dateien ${s.hand.n}${s.hand.datei ? ` (die meisten ${s.hand.nDatei} in ${s.hand.datei})` : ""} · Köpfe ${KREIS.stunden} h ${s.koepfe}`); // prettier-ignore
    }
    const hier = kreise.filter((k) => k.d === d);
    // (platz8, A24a) beim Namen steht der Kreis am eigenen Glied, die Kreise der anderen Glieder in EINER Zeile (9.12.: 6 fremde Kreise ≈ 1,8 k Zeichen je Brief)
    const mein = glied ? hier.filter((k) => k.glied === glied.name) : hier;
    for (const k of mein.slice(0, KREIS.max)) z.push(`- ${kreisText(k)}`);
    const rest = hier.filter((k) => !mein.includes(k));
    // (platz8, A24a) die zwei größten beim Namen, der Rest gezählt — jedes Zeichen im Brief zahlt jeder folgende Ruf des Laufs
    if (rest.length) z.push(`- ${rest.length} KREIS${rest.length === 1 ? "" : "E"} an anderen Gliedern: ${rest.slice(0, 2).map((k) => `${k.glied} an ${k.datei} ×${k.koepfe.length}`).join(" · ")}${rest.length > 2 ? " …" : ""}`); // prettier-ignore
    if (!hier.length) z.push(`- kein KREIS in dieser Kette (≥ ${KREIS.koepfe} Köpfe an derselben Datei und demselben Glied binnen ${KREIS.stunden} h ohne neue Kern-Funktion)`); // prettier-ignore
    return z;
}
const kreisText = (k) => `KREIS ${k.datei} · Glied ${k.glied} (Wort ${k.woerter.join("/")}) · ${k.koepfe.length} Köpfe binnen ${KREIS.stunden} h ohne neue Kern-Funktion: ${k.koepfe.map((h) => h.slice(0, 8)).join(" ")} — der nächste Kopf schneidet das Glied im Kern, nie ein weiteres Symptom`; // prettier-ignore

// (rein) DER KREIS-NERV: `koepfe` [{ h, ms, betreff, dateien, kernNeu: [Namen der neuen Kern-Deklarationen und Marken] }], `jetzt` →
// [{ d, i, glied, datei, woerter, koepfe }] — je Welt-Datei und Glied die Köpfe binnen KREIS.stunden, deren Betreff den Wortschatz des
// Glieds trägt; ≥ KREIS.koepfe und kein `kernNeu` im Fenster trifft das Glied (`kernNeuSeit`) → ein Kreis. Die Schwelle: drei (Nagappan & Ball 2005:
// relative Änderungs-Dichte; drei Köpfe sind die kleinste Folge, die hin, zurück und wieder hin enthält)
const WORT_G = new Map(DOMAENEN.flatMap((d) => KETTE[d].glieder.map((x, i) => [`${d}/${i}`, new RegExp(x.wort.source, "gi")])));
const heiltGlied = (n, d, i) => { const m = String(n).replace(/^GLIED\s+/, ""); return m.includes("/") ? gliedFinden(m).name === gliedName(d, i) : deklTrifft(m, KETTE[d].glieder[i]); }; // prettier-ignore
// (platz5, A139) DAS WORT GILT IN SEINER DOMÄNE (14.12.: „Sprung beim Heilen“ des Waldes und zweimal „Pose“ der Kamera setzten einen
// KREIS an Mensch/Bewegung in stamm/feld-dsl.js, Köpfe mit Leib-Bewegung 0): ein Glied-Wort im Betreff zählt nur, wenn der Kopf eine
// Datei der Domäne berührt (ihre Namensteile gegen `alias`: stamm/vegetation-wiese.js → D2, tetrapoda-core.js → D4) oder sein Betreff
// das Glied beim Namen nennt (`GLIED Mensch/Bewegung`); Hülle und Kosten (D8, D9) leben in jedem Buch und zählen überall
const QUER = new Set(["D8", "D9"]);
const dateiDomaenen = (f) => { const t = norm(f).replace(/\.\w+$/, "").split(/[/\-_.]+/); return DOMAENEN.filter((d) => t.some((x) => KETTE[d].alias.test(x))); }; // prettier-ignore
const nenntGlied = (s) => { const m = /GLIED:?\s+([^\s·,]+\/[^\s·,]+)/i.exec(String(s || "")); return m ? gliedFinden(m[1]).name || null : null; }; // prettier-ignore
function kreiseAus(koepfe, jetzt = Date.now(), mutante = null) {
    const ab = jetzt - KREIS.stunden * 3600e3;
    const je = new Map();
    const geheilt = new Set();
    for (const k of koepfe || []) {
        if (!(k.ms >= ab && k.ms <= jetzt + 60e3)) continue;
        const s = rumpfDerWelt(k.betreff, k.dateien, mutante);
        const welt = (k.dateien || []).filter((f) => !NIE_WELT.test(f));
        const doms = new Set(welt.flatMap(dateiDomaenen));
        const genannt = nenntGlied(k.betreff);
        for (const [key, re] of WORT_G) {
            const d = key.split("/")[0];
            const i = Number(key.split("/")[1]);
            if (mutante !== "kern-blind" && (k.kernNeu || []).some((n) => heiltGlied(n, d, i))) geheilt.add(key);
            if (!welt.length) continue;
            if (mutante !== "domaene-blind" && !QUER.has(d) && !doms.has(d) && genannt !== gliedName(d, i)) continue;
            re.lastIndex = 0;
            const m = s.match(re);
            if (!m) continue;
            for (const f of welt) {
                const e = je.get(`${key}|${f}`) || je.set(`${key}|${f}`, { d, i, datei: f, koepfe: new Set(), woerter: new Map() }).get(`${key}|${f}`); // prettier-ignore
                e.koepfe.add(k.h);
                for (const w of m) e.woerter.set(norm(w), (e.woerter.get(norm(w)) || 0) + 1);
            }
        }
    }
    const aus = [];
    for (const e of je.values()) {
        if (e.koepfe.size < (mutante === "schwelle-2" ? 2 : KREIS.koepfe) || geheilt.has(`${e.d}/${e.i}`)) continue;
        aus.push({ d: e.d, i: e.i, glied: gliedName(e.d, e.i), datei: e.datei, woerter: [...e.woerter].sort((a, b) => b[1] - a[1]).map((x) => x[0]).slice(0, 3), koepfe: [...e.koepfe] }); // prettier-ignore
    }
    return aus.sort((a, b) => b.koepfe.length - a.koepfe.length || a.datei.localeCompare(b.datei));
}

// DIE LINIE LESEN: die Köpfe binnen KREIS.stunden mit Betreff und Dateien (ein git-Ruf — der Brief reicht seine eigene Linie herein und
// spart ihn)
const gitZeig = (root, args, eingabe) => { try { return require("child_process").execFileSync("git", ["--no-optional-locks", "-C", root, ...args], { encoding: "utf8", windowsHide: true, maxBuffer: 1 << 28, stdio: [eingabe == null ? "ignore" : "pipe", "pipe", "ignore"], ...(eingabe == null ? {} : { input: eingabe }) }); } catch { return ""; } }; // prettier-ignore
function linieLesen(root, jetzt = Date.now()) {
    const seit = `--since=@${Math.floor((jetzt - KREIS.stunden * 3600e3) / 1000)}`;
    return gitZeig(root, ["log", "origin/welt", "--no-merges", seit, "--format=%x01%H%x02%ct%x02%s%x02", "--name-only"]).split("\x01").filter(Boolean).map((blk) => { const [h, t, s, rest] = blk.split("\x02"); return { h: h.trim(), ms: Number(t) * 1000, betreff: s, dateien: (rest || "").split("\n").map((x) => x.trim()).filter(Boolean) }; }); // prettier-ignore
}
// (rein) die Deklarationen und Marken eines Kern-Texts → Set der Namen
function kernNamen(text) {
    const n = new Set();
    for (const z of String(text || "").split("\n")) {
        const r = DEKL.exec(z);
        const mk = MARKE.exec(z);
        if (r) n.add(r[1] || r[2]);
        if (mk) n.add(mk[1]);
    }
    return n;
}
// das gemeinsame git-Verzeichnis eines Baums ohne git (`.git` ist der Klon oder „gitdir: …/worktrees/<id>“ mit `commondir`) und ein Ref
// daraus (lose Datei, sonst packed-refs)
function gemeinsamesGit(root) {
    try {
        const g = path.join(root, ".git");
        if (fs.statSync(g).isDirectory()) return path.resolve(g);
        const dir = path.resolve(root, /^gitdir:\s*(.+)$/m.exec(fs.readFileSync(g, "utf8"))[1].trim());
        try {
            return path.resolve(dir, fs.readFileSync(path.join(dir, "commondir"), "utf8").trim());
        } catch {
            return dir;
        }
    } catch {
        return null;
    }
}
function refLesen(gemein, ref) {
    try {
        return fs.readFileSync(path.join(gemein, ref), "utf8").trim();
    } catch {
        try {
            const z = fs.readFileSync(path.join(gemein, "packed-refs"), "utf8").split("\n").find((x) => x.endsWith(" " + ref));
            return z ? z.split(" ")[0] : "";
        } catch {
            return "";
        }
    }
}
// WAS DER KERN BINNEN KREIS.stunden NEU LERNTE: die Kern-Dateien der Linie jetzt und am letzten Kopf vor dem Fenster als Blobs (EIN
// `cat-file --batch`), ihre Deklarationen und Marken verglichen → die Namen, die im Fenster dazukamen. Ein Glied, das darunter eine
// Deklaration fand, ist geheilt — gleich, welcher Kopf sie schrieb. GEDÄCHTNIS einer Funktion (Satz 8): der Schlüssel trägt jede Eingabe
// (Kopf der Linie, Beginn des Fensters in ganzen Stunden, die Kern-Dateien), die Datei im gemeinsamen git-Verzeichnis ist wegwerfbar und nie
// falsch; Kopf und Ort lesen sich ohne git (jeder git-Ruf kostet an der Radeon unter Last ≈ 1 s) — ein Treffer kostet keinen Ruf
function kernNeuSeit(root, jetzt = Date.now()) {
    const { kern } = dateienVon(root);
    const ab = Math.floor((jetzt - KREIS.stunden * 3600e3) / 3600e3) * 3600;
    const gemein = gemeinsamesGit(root);
    const welt = gemein ? refLesen(gemein, "refs/remotes/origin/welt") : "";
    if (!kern.length || !welt) return [];
    const schluessel = `${welt}@${ab}:${kern.join(",")}`;
    const ort = path.join(gemein, "kette-kern-neu.json");
    try {
        const g = JSON.parse(fs.readFileSync(ort, "utf8"));
        if (g.schluessel === schluessel) return g.namen;
    } catch {
        /* kein Gedächtnis: gerechnet */
    }
    const alt = gitZeig(root, ["rev-list", "-1", `--before=@${ab}`, welt]).trim();
    if (!alt) return [];
    let roh = Buffer.alloc(0);
    try {
        roh = require("child_process").execFileSync("git", ["--no-optional-locks", "-C", root, "cat-file", "--batch"], { input: [...kern.map((f) => `${welt}:${f}`), ...kern.map((f) => `${alt}:${f}`)].join("\n") + "\n", windowsHide: true, maxBuffer: 1 << 28, stdio: ["pipe", "pipe", "ignore"] }); // prettier-ignore
    } catch {
        return [];
    }
    const jetztN = new Set();
    const altN = new Set();
    let i = 0;
    for (let j = 0; j < kern.length * 2 && i < roh.length; j++) {
        const nl = roh.indexOf(10, i);
        if (nl < 0) break;
        const m = /^\S+ blob (\d+)$/.exec(roh.subarray(i, nl).toString("utf8"));
        if (!m) {
            i = nl + 1;
            continue;
        }
        const n = Number(m[1]);
        kernNamen(roh.subarray(nl + 1, nl + 1 + n).toString("utf8")).forEach((x) => (j < kern.length ? jetztN : altN).add(x));
        i = nl + 1 + n + 1;
    }
    const namen = [...jetztN].filter((x) => !altN.has(x));
    try {
        if (ort) fs.writeFileSync(ort, JSON.stringify({ schluessel, namen }));
    } catch {
        /* das Gedächtnis ist wegwerfbar */
    }
    return namen;
}
// die Kreise der Linie: `koepfe` aus dem Brief (sonst gelesen) und das, was der Kern im Fenster neu lernte → der Nerv
function kreiseLesen(root, jetzt = Date.now(), koepfe = null) {
    const L = koepfe || linieLesen(root, jetzt);
    return kreiseAus([...L, { h: "kern", ms: jetzt, betreff: "", dateien: [], kernNeu: kernNeuSeit(root, jetzt) }], jetzt);
}

// DER SELBSTTEST (rein): ein provozierter Kreis feuert, eine Kern-Funktion am Glied heilt ihn, zwei Köpfe bleiben still, der Apparat trägt
// keinen; das Glied aus Zeile 1 steht, fehlt oder ist unbekannt; die Domäne folgt Glied, Buch und Betreff
function ketteSelbsttest() {
    const f = [];
    const T = Date.UTC(2026, 11, 9, 9);
    const h = (n) => String(n).repeat(40).slice(0, 40);
    const K = (n, std, betreff, dateien, kernNeu = []) => ({ h: h(n), ms: T - std * 3600e3, betreff, dateien, kernNeu });
    // der Fall der Blende (7.–8.12.): drei Köpfe an stamm/bild-himmel.js, Wort Blende, keine Kern-Funktion
    const blende = [K(1, 52, "himmel: die Blende wird nur endlich und positiv geschrieben", ["stamm/bild-himmel.js"]), K(2, 14, "licht: die Blende ist eine Funktion von Uhr, Himmel und Ort", ["stamm/bild-himmel.js", "welt-licht.js"]), K(3, 9, "licht: die Blende trägt ihren Nerv am Himmel", ["stamm/bild-himmel.js", "scripts/werkbank.cjs"])]; // prettier-ignore
    const r = kreiseAus(blende, T);
    const am = r.find((k) => k.datei === "stamm/bild-himmel.js");
    if (!am || am.glied !== "Licht/Auge" || am.koepfe.length !== 3 || am.woerter[0] !== "blende") f.push(`der Kreis der Blende feuert nicht: ${JSON.stringify(r).slice(0, 240)}`); // prettier-ignore
    if (r.some((k) => /^scripts\//.test(k.datei))) f.push("der Apparat trägt einen Kreis");
    if (kreiseAus(blende.slice(0, 2), T).length) f.push("zwei Köpfe feuern (Soll still)");
    // die Marke der Schlange ist kein Wort des Glieds (9.12., vehicle-core.js an 305b8d07): drei Köpfe einer Datei, die nur die Marke tragen,
    // sind still; ein Wort im Rumpf („Freigabe“) zählt weiter
    const marke = [K(6, 30, "zeit: die Tafeln lesen die EINE Zeit · SCHLANGE B12 stufe", ["vehicle-core.js"]), K(7, 20, "fahrzeug: der Leib reicht von Heck bis Bug · SCHLANGE B7 stufe", ["vehicle-core.js"]), K(8, 2, "zeit: die Matrix der Achsen · SCHLANGE Rot an 2f6b60ff zu", ["vehicle-core.js"])]; // prettier-ignore
    if (kreiseAus(marke, T).length) f.push("die Marke der Schlange feuert einen Kreis (Soll still)");
    if (kreiseAus(marke.map((k) => ({ ...k, betreff: k.betreff.replace(" · SCHLANGE", " · SCHLANGE A16a stufe · SCHLANGE") })), T).length) f.push("zwei Marken der Schlange feuern einen Kreis (Soll still)"); // prettier-ignore
    if (!kreiseAus(marke.map((k) => ({ ...k, betreff: k.betreff.replace(" · SCHLANGE", ", Freigabe 3 → 1 · SCHLANGE") })), T).some((k) => k.glied === "Ankunft/Schlange")) f.push("ein Wort des Glieds im Rumpf feuert neben der Marke nicht"); // prettier-ignore
    // (platz7, A20a) die Werkbank-Schlange ist kein Glied der Ankunft: drei Köpfe an der Ansicht, die die Quelle der Werkbank-Schlange
    // tragen und von ihr sprechen, sind still; ohne ihre Quelle feuert das Wort weiter; Mutante „Apparat-Wort blind“ feuert
    const werk = [K(9, 40, "werkstatt: die Ansicht zeichnet die Schlange des Zugs · SCHLANGE A20a stufe", ["stamm/werkstatt-hud.js", "scripts/lib/brief.cjs"]), K(8, 3, "schlange: die Zahl der Schlange ist EINE Funktion · SCHLANGE A20a stufe", ["stamm/werkstatt-hud.js", "scripts/lib/brief.cjs"]), K(7, 1, "schlange: die Familie ist EINE Zeile der Schlange", ["stamm/werkstatt-hud.js", "scripts/lib/brief.cjs"])]; // prettier-ignore
    if (kreiseAus(werk, T).length) f.push(`die Werkbank-Schlange feuert einen Kreis der Ankunft: ${kreiseAus(werk, T).map(kreisText).join(" | ").slice(0, 200)}`); // prettier-ignore
    if (!kreiseAus(werk.map((k) => ({ ...k, dateien: ["stamm/werkstatt-hud.js"] })), T).some((k) => k.glied === "Ankunft/Schlange")) f.push("ohne die Quelle des Apparats feuert das Wort Schlange nicht mehr"); // prettier-ignore
    if (!kreiseAus(werk, T, "Apparat-Wort blind").length) f.push("die Mutante „Apparat-Wort blind“ blieb grün");
    if (kreiseAus(blende, T + 60 * 3600e3).length) f.push("ein Kreis älter als 72 h feuert (Soll still)");
    if (kreiseAus([...blende, K(4, 1, "licht: das Auge hat ein Gesetz", ["exposure-core.js"], ["belichtungDerStunde"])], T).some((k) => k.glied === "Licht/Auge")) f.push("eine Kern-Funktion am Glied heilt den Kreis nicht"); // prettier-ignore
    if (!kreiseAus([...blende, K(4, 1, "licht: das Auge hat ein Gesetz", ["x-core.js"], ["belichtungDerStunde"])], T, "kern-blind").length) f.push("Mutante kern-blind fällt nicht"); // prettier-ignore
    if (kreiseAus([...blende, K(5, 1, "x: y", ["a.js"], ["Licht/Auge"])], T).some((k) => k.glied === "Licht/Auge")) f.push("die Marke GLIED heilt den Kreis nicht");
    // (platz5, A139) der Fall des Waldes (14.12.): 12e23f9444 („Sprung beim Heilen“, phyto/feld) und die Pose-Köpfe 080c93f828, 9ea5d610d1
    // an stamm/feld-dsl.js zählen nicht an Mensch/Bewegung; drei Köpfe an einer Datei des Menschen oder mit dem Glied beim Namen zählen
    const wald = [K("a", 40, "entwurf ort: WELT misst aus der Pose des Fotos mit und ohne Werk · SCHLANGE A128 stufe", ["scripts/werkbank.cjs", "stamm/feld-dsl.js"]), K("b", 30, "werkbank: schau stellt das Auge an die Pose der Buehne · SCHLANGE A76 zu", ["scripts/lib/werkbank-starte.cjs", "stamm/feld-dsl.js"]), K("c", 2, "sukzession als Ereignis: Heilung 4,5 -> 158,9 J., Sprung beim Heilen -> 0 · SCHLANGE A139 stufe", ["phyto-core.js", "phyto-wald.js", "stamm/feld-dsl.js", "stamm/feld-leben.js", "stamm/vegetation-wiese.js"])]; // prettier-ignore
    if (kreiseAus(wald, T).some((k) => k.glied === "Mensch/Bewegung")) f.push("Sprung und Pose ausserhalb des Menschen feuern einen Kreis an Mensch/Bewegung (Soll still)"); // prettier-ignore
    if (!kreiseAus(wald, T, "domaene-blind").some((k) => k.glied === "Mensch/Bewegung")) f.push("die Mutante „domaene-blind“ blieb still");
    if (!kreiseAus(wald.map((k) => ({ ...k, dateien: [...k.dateien, "stamm/mensch-gang.js"] })), T).some((k) => k.glied === "Mensch/Bewegung" && k.datei === "stamm/mensch-gang.js")) f.push("drei Köpfe an einer Datei des Menschen feuern nicht"); // prettier-ignore
    if (!kreiseAus(wald.map((k) => ({ ...k, betreff: k.betreff + " · GLIED Mensch/Bewegung" })), T).some((k) => k.glied === "Mensch/Bewegung")) f.push("das Glied beim Namen im Betreff zählt nicht"); // prettier-ignore
    // was der Kern neu lernte: Deklarationen und Marken eines Texts (der Vergleich jetzt ↔ vor dem Fenster liest genau diese Namen)
    const kn = [...kernNamen("function belichtungDerStunde(t) {}\n    const AUGE_GESETZ = {};\n// GLIED Licht/Auge\nif (x) { y(); }")].join();
    if (kn !== "belichtungDerStunde,AUGE_GESETZ,Licht/Auge") f.push(`die Namen des Kerns: ${kn}`);
    // Zeile 1
    const z1 = gliedAusZeile1("1. GESETZ: GLIED: Licht/Auge · „wort“\n2. WERKTISCH: worlds/x");
    if (!z1.glied || z1.glied.name !== "Licht/Auge" || z1.glied.d !== "D7") f.push(`Zeile 1 mit Glied: ${JSON.stringify(z1)}`);
    if (!gliedAusZeile1("1. GLIED: D2/Wuchs — „wort“").glied) f.push("„1. GLIED: D2/Wuchs“ liest sich nicht");
    if (!gliedAusZeile1("1. GESETZ: „wort“\n2. WERKTISCH: GLIED: Licht/Auge").fehlt) f.push("ein Glied in Zeile 2 zählt für Zeile 1");
    if (!/mehrdeutig/.test(gliedAusZeile1("1. GESETZ: GLIED: Gestalt").fehler || "")) f.push("„Gestalt“ ist nicht mehrdeutig");
    if (!/kein Glied/.test(gliedAusZeile1(JSON.stringify({ gesetz: "GLIED: Licht/Mond" })).fehler || "")) f.push("ein unbekanntes Glied geht durch");
    if (domaeneVon({ buch: "licht" }) !== "D7" || domaeneVon({ buch: "vegetation" }) !== "D2" || domaeneVon({ buch: "probe", betreffe: ["x: die Blende"] }) !== "D7" || domaeneVon({ buch: "himmel", glied: { d: "D2" } }) !== "D2") f.push("die Domäne folgt nicht Glied, Buch und Betreff"); // prettier-ignore
    // (platz7, A21) das Gedächtnis des Stands: der zweite Ruf trifft, eine geänderte Kern-Datei liest neu, ein frischer Stempel legt nichts;
    // die Köpfe zählen frisch aus der Linie; der Nerv feuert nur an einem teuren Treffer
    {
        const r = fs.mkdtempSync(path.join(require("os").tmpdir(), "kette-st-"));
        const datei = path.join(r, "ged.json");
        try {
            fs.writeFileSync(path.join(r, "cores.manifest.json"), JSON.stringify([{ id: "k", scripts: ["k.js"] }]));
            fs.writeFileSync(path.join(r, "k.js"), "// GLIED Ankunft/Schlange\nfunction a() {}\n");
            const kp = [{ h: "1", ms: 0, betreff: "x: die Schlange wartet", dateien: ["k.js"] }];
            const s1 = ketteStand(r, "D9", kp, { datei, racyMs: -1e9 });
            const s2 = ketteStand(r, "D9", [], { datei, racyMs: -1e9 });
            fs.writeFileSync(path.join(r, "k.js"), "// GLIED Ankunft/Schlange\n// GLIED Ankunft/Schlange\nfunction a() {}\n");
            const s3 = ketteStand(r, "D9", [], { datei, racyMs: -1e9 });
            fs.rmSync(datei, { force: true });
            ketteStand(r, "D9", [], { datei });
            const gs = (s) => s.find((x) => x.name === "Schlange") || {};
            if (s1.gedaechtnis.treffer || !s2.gedaechtnis.treffer || s3.gedaechtnis.treffer || gs(s3).kernN !== gs(s1).kernN + 1) f.push(`das Gedächtnis des Stands: Treffer ${s1.gedaechtnis.treffer}/${s2.gedaechtnis.treffer}/${s3.gedaechtnis.treffer}, kernN ${gs(s1).kernN} → ${gs(s3).kernN} (Soll nein/ja/nein, +1)`); // prettier-ignore
            if (gs(s1).koepfe !== 1 || gs(s2).koepfe !== 0) f.push(`die Köpfe kommen aus dem Gedächtnis statt aus der Linie: ${gs(s1).koepfe}/${gs(s2).koepfe} (Soll 1/0)`);
            if (fs.existsSync(datei)) f.push("ein frischer Stempel legte ein Gedächtnis (racy)");
            if (!standNerv({ treffer: true, ms: 400, stempel: 1 }) || standNerv({ treffer: true, ms: 20, stempel: 1 }) || standNerv({ treffer: false, ms: 600, stempel: 1 })) f.push("der Nerv ketteGedaechtnis feuert falsch"); // prettier-ignore
        } finally {
            fs.rmSync(r, { recursive: true, force: true });
        }
    }
    return f;
}

module.exports = { KETTE, KREIS, DOMAENEN, NIE_WELT, gliedFinden, gliedAusZeile1, gliedName, kettenText, domaeneVon, ketteStand, standNerv, STAND, ketteZeilen, kreiseAus, kreisText, linieLesen, kernNamen, kernNeuSeit, kreiseLesen, ketteSelbsttest }; // prettier-ignore
