"use strict";
// DER HAUSHALT DES KONTOS IM SYSTEM (brief2, 6.12.; Schöpfer: „wir müssen irgendwie im system definieren wieviele tokens wir haben pro
// zeit … und diese sauber verteilen“ · „arbeit verteilen passiv, tokens regeln passiv“ · 02:01 „also lauft kein einziger arbeiter mehr,
// obwohl wir noch 12% haben in 40min, das war deutlich übersteuert“): die Transkripte der Sitzungen am Gerät tragen je Antwort ihren
// Verbrauch (`message.usage`, `message.model`, `timestamp`; der Koordinator `<sitzung>.jsonl`, jeder Macher
// `<sitzung>/subagents/agent-<id>.jsonl` mit `agent-<id>.meta.json` → `description` „brief 2: …“). Gelesen werden NUR diese Zahl-
// Felder und der Name — nie ein Text. Die Einheit ist der API-Gegenwert in USD (die Preisliste von Anthropic, platform.claude.com
// „Pricing“, Stand 6.12.2026: Opus 5.5 $4 Eingabe · $5 Cache-Schreiben 5 min · $8 1 h · $0,20 Cache-Lesen · $20 Ausgabe je MTok,
// Fable 5.2 $8 · $10 · $16 · $0,20 · $40) — nur so wiegen 47 Mio. Cache-Lesen und 181 Tsd. Ausgabe in EINER Zahl. Das Fenster:
// eine Sitzung des Kontos dauert 5 h ab ihrer ersten Nachricht (Anthropic Help Center „About Claude's Max plan usage“); ohne Eichung
// beginnt es mit der ersten Antwort nach dem Ende des vorigen (ccusage `blocks` rundet auf die volle Stunde — die App des Kontos nicht:
// 6.12. Reset 02:40 lokal, nie zur vollen Stunde). Die PROZENT
// des Fensters kennt nur die App des Kontos: EIN Akt je Fenster (`werkbank.cjs haushalt eiche <prozent> <hh:mm>`) setzt Reset und
// „USD je Prozent“, danach zählt das System allein weiter. Der Teil eines Geräts folgt seinem Deckel (`haushaltSoll`: 4 · 3 · 2 → 4/9 · 3/9 · 2/9),
// ohne Deckel aller Geräte das Drittel.
const fs = require("fs");
const path = require("path");
const HAUSHALT = Object.freeze({ fensterMs: 5 * 3600e3, wocheMs: 7 * 24 * 3600e3, verlaufMs: 24 * 3600e3, stundeMs: 3600e3, lebtMs: 10 * 60e3, macherMinMs: 15 * 60e3, anteilBand: 0.1, geraete: 3 }); // prettier-ignore
// USD je MTok: [Eingabe, Cache-Schreiben 5 min, Cache-Schreiben 1 h, Cache-Lesen, Ausgabe] — der längste passende Schlüssel gilt
const PREISE = Object.freeze({
    "claude-opus-5-5": [4, 5, 8, 0.2, 20],
    "claude-opus-5": [5, 6.25, 10, 0.5, 25],
    "claude-opus-4": [5, 6.25, 10, 0.5, 25],
    "claude-fable-5-2": [8, 10, 16, 0.2, 40],
    "claude-mythos-5-2": [8, 10, 16, 0.2, 40],
    "claude-fable-5-1": [10, 12.5, 20, 0.25, 50],
    "claude-fable-5": [10, 12.5, 20, 1, 50],
    "claude-sonnet-5-5": [2, 2.5, 4, 0.1, 10],
    "claude-sonnet-5": [2, 2.5, 4, 0.2, 10],
    "claude-sonnet-4": [3, 3.75, 6, 0.3, 15],
    "claude-haiku-5-5": [0.1, 0.125, 0.2, 0.01, 0.5],
    "claude-haiku-4": [1, 1.25, 2, 0.1, 5],
});
const preisVon = (model) => {
    const k = Object.keys(PREISE).filter((p) => String(model || "").startsWith(p)).sort((a, b) => b.length - a.length)[0];
    return k ? PREISE[k] : null;
};
// EINE Zeile eines Transkripts → die Antwort { id, ts, model, ein, cw5, cw1, cr, aus, usd } oder null (rein; nur Zahl-Felder)
function haushaltZeile(zeile) {
    if (typeof zeile !== "string" || zeile.indexOf('"usage"') < 0) return null;
    let j;
    try {
        j = JSON.parse(zeile);
    } catch {
        return null;
    }
    const m = j && j.type === "assistant" && j.message;
    const u = m && m.usage;
    if (!u || typeof m.model !== "string" || m.model.startsWith("<")) return null;
    const n = (v) => (Number.isFinite(v) && v > 0 ? v : 0);
    const cw = n(u.cache_creation_input_tokens);
    const cw1 = Math.min(cw, n(u.cache_creation && u.cache_creation.ephemeral_1h_input_tokens));
    const r = { id: String(m.id || j.requestId || j.uuid || ""), ts: Date.parse(j.timestamp) || 0, model: m.model.slice(0, 40), ein: n(u.input_tokens), cw5: cw - cw1, cw1, cr: n(u.cache_read_input_tokens), aus: n(u.output_tokens), stop: typeof m.stop_reason === "string" ? m.stop_reason : null }; // prettier-ignore
    const p = preisVon(r.model);
    r.usd = p ? (r.ein * p[0] + r.cw5 * p[1] + r.cw1 * p[2] + r.cr * p[3] + r.aus * p[4]) / 1e6 : null;
    return r;
}
// der Name eines Machers aus der Beschreibung seines Rufs („brief 2: Leitstand …“ → „brief2“), sonst `agent-<id>`
// (werk21) der Name steht auch mitten in der Beschreibung („Macher werk 21 Koordinator-Blatt“ → „werk21“): das erste Wort mit Zahl
// danach ist der Name des Machers — bis hier hieß er „Macherwerk21Koordinator-“, und kein Leser fand sein Transkript beim Namen
function haushaltName(beschreibung, id) {
    const roh = String(beschreibung || "").split(":")[0].trim();
    const k = roh.replace(/\s+/g, "").slice(0, 24);
    if (/^[\w.-]+$/.test(k) && /\d$/.test(k)) return k;
    const m = /(?:^|\s)([a-zäöü][a-zäöü-]*?)\s?(\d+)(?=\s|$)/i.exec(roh);
    if (m) return (m[1] + m[2]).toLowerCase();
    return /^[\w.-]+$/.test(k) ? k : `agent-${String(id || "").slice(0, 8)}`;
}
// (platz6 14.12., Schlange A134) DER NAME AUS DEM AUFTRAG: „NAME platzN“ in der ersten Nachricht des Transkripts — dieselbe Quelle, aus
// der der Macher selbst WERKBANK_AUTOR setzt; die Beschreibung des Starts schreibt der Koordinator frei („Kette Glied 3 felswand …“ →
// glied3, „C76 Schaum …“ → c76, „B1d Ankunft …“ → agent-…) und ist nur Ersatz. Bis hier urteilte ein ALTES Transkript, dessen
// Beschreibung den Platz-Namen trug, über den lebenden Platz: zwei lebende Macher verloren ihren Studio-Halter mitten im Ruf.
// GEDÄCHTNIS je Pfad (die erste Nachricht ändert sich nie); eine noch unvollständige erste Zeile wird nicht gemerkt.
const AUFTRAG = Object.freeze({ kopfBytes: 16384, re: /\bNAME\s+([A-Za-z][\w-]{0,22}\d)\b/ });
const auftragNamen = new Map();
function auftragName(f) {
    if (auftragNamen.has(f)) return auftragNamen.get(f);
    let fd;
    try {
        fd = fs.openSync(f, "r");
        const b = Buffer.alloc(AUFTRAG.kopfBytes);
        const k = fs.readSync(fd, b, 0, b.length, 0);
        const t = b.toString("utf8", 0, k);
        const ende = t.indexOf("\n");
        const m = AUFTRAG.re.exec(ende < 0 ? t : t.slice(0, ende));
        const n = m ? m[1].toLowerCase() : null;
        if (m || ende >= 0 || k === b.length) auftragNamen.set(f, n);
        return n;
    } catch {
        return null;
    } finally {
        if (fd !== undefined) fs.closeSync(fd);
    }
}
// der Name eines Transkripts `f` (die EINE Zuordnung für Haushalt, Platz-Leben, Brief und Wache): der Auftrag zuerst, sonst die Beschreibung
const transkriptName = (f, beschreibung, id) => auftragName(f) || haushaltName(beschreibung, id);

// ── DAS JOURNAL JE IPERKA-STUFE (werk21; Wort des Schöpfers 7.12. 14:46: „wenn die macher ebenfalls pro IPERKA-Stufe journal führen mit
// ihren tokens, damit wir wissen wohin die zeit und tokenkosten gehen“) ── eine FUNKTION aus dem, was das System ohnehin hält: das
// Transkript des Machers trägt je Zug `message.usage`, seine Rufe `werkbank.cjs schritt <B>` und `lande` sind die Stempel der Stufen.
// Der Macher schreibt keine Zahl (er sieht seine Tokens nicht). Kein Takt, kein Dienst, keine Datei: gerechnet beim Ruf.
// Band: Watts Humphrey, Personal Software Process (SEI 2000, CMU/SEI-2000-TR-022) — Zeit und Defekte je PHASE protokolliert, die
// Schätzung des nächsten Projekts lernt aus dem Phasen-Anteil (Ziel des PSP: Abweichung der Schätzung < 10 %, ohne Protokoll 40–60 %)
const JOURNAL = Object.freeze({ teuerste: 3, warteMs: 20000 });
// (platz8 10.12., Schlange A24a) der Stempel kommt über node ODER über die Hand (`scripts/hand.ps1 schritt I`, A22b) — vorher sah das
// Journal nur node: platz5 B3d stempelte I bis K per Hand, sein ganzer Lauf hieß „Brief“ (137 Züge, 24 min)
const STUFE_RE = /(?:node\s+\S*werkbank\.cjs|hand\.ps1)\s+schritt\s+([IPERKA])\b/;
const LANDE_RE = /(?:node\s+\S*werkbank\.cjs|hand\.ps1)\s+lande\b/;
const BRIEF_RE = /(?:node\s+\S*werkbank\.cjs|hand\.ps1)\s+brief\b/;
const GRIFF_RE = /node\s+\S*werkbank\.cjs\s+([a-z][a-z-]*)/;
const HAND_RE = /scripts[\\/]hand\.ps1\s+[a-z]/;
// DER BLICK DES LAUFS (werkzeug2 11.12., Schlange A55; arXiv 2611.24073, 3D GameDev Arena 2026: die Sieger sahen in 8–11 % ihrer Rufe
// ins Bild und brauchten 20–30 % weniger Rufe): ein Blick ist ein Read auf ein Bild, eine Antwort mit Bild oder ein Bild-Griff der
// Werkbank; WERK ist ein Edit am Code, PAPIER ein Blatt, eine Mappe, ein Wort oder eine Notiz
const PAPIER_RE = /(?:werkbank\.cjs|hand\.ps1)\s+(?:schritt|mappe|wort|fund|referenz)\b/;
// (platz5 A134) DER ZÄHLER DES KOORDINATORS WIRD DER DES JOURNALS: „Verfahren“ sind die Griffe schritt · mappe · brief · wort (14.12.,
// sechs Läufe: 11–30 Rufe, Soll ≤ 3) — dieselbe Klasse, mit der er die Läufe zählte, nun in jedem Journal und am Fuß von `lande`
const VERFAHREN_RE = /(?:werkbank\.cjs|hand\.ps1)\s+(?:schritt|mappe|brief|wort)\b/;
const BILD_DATEI_RE = /\.(?:png|jpe?g|webp)$/i;
const KACHEL_HAND_RE = /--bild\b|\.(?:png|jpe?g|webp)\b/i;
const WERK_DATEI_RE = /\.(?:c?js|mjs|ts|json|glsl|wgsl|html|css)$/i;
const FREMD_BILD_RE = /[\\/](?:referenz|entwurf)[\\/]/;
// (werkzeug2, A55 Tor 1) der VERSUCH eines Bilds: ein Griff, der ein Bild der Welt oder des Studios schreibt; die Tür steht in --port/--tuer.
// Fehlt danach das gelesene Bild, war es VERWEHRT (die Welt, nicht der Macher) — der Grund ist die erste Fehl-Zeile der Antwort
const BILD_GRIFF_RE = /(?:werkbank\.cjs|hand\.ps1)\s+(?:blick|bild|schirm|fahrt|reise)\b|\bstudio\s+\S+\s+(?:sieh|reihe)\b/;
const TUER_RE = /--(?:port|tuer)\s+(\d{4})/;
const VERWEHRT_RE = /(?:fiel|Frist|quittierte nie|kehrte nie|ROT|Fehler|timeout|verweigert|kein Bild)[^"\\]{0,80}/;
// die Stufen eines Transkripts (rein): Zeilen (jsonl) → [{ b, von, bis, zuege, aus, cr, cw, ein, usd, kontext, lesen: Map, griffe: Map, warten: Map }]
function journalAus(zeilen) {
    const ant = new Map(); // id → Antwort (je Antwort die Zeile mit der meisten Ausgabe)
    const rufe = []; // { ts, id, art, was, stufe }
    const ende = new Map(); // tool_use_id → ts der Antwort
    // DER STEHENDE KONTEXT (Koordinator 7.12.: „253 k je Zug ist selbst der erste Befund“): was jeder Zug neu liest — der Sockel
    // (System, champion.md, CLAUDE.md, der Brief: der erste Zug) und die größten Antworten der Werkzeuge seit der letzten Verdichtung
    const groesse = new Map(); // tool_use_id → Tokens (Zeichen / 4)
    const verdichtet = []; // ts jeder Verdichtung (compact)
    let brief = null;
    let kreis = false; // (platz5 A134) der Start trug das Blatt des freien Machers (artifacts/meister-0812/platz-kreis.md)
    const bildAntwort = new Set(); // tool_use_id, deren Antwort ein Bild trägt
    const griffGrund = new Map(); // tool_use_id eines Bild-Griffs → die erste Fehl-Zeile seiner Antwort ("" ohne)
    for (const l of zeilen) {
        if (!l || l[0] !== "{") continue;
        // die Antwort eines Werkzeugs trägt oft Megabyte Inhalt: nur ihre Kennung und ihre Zeit, ohne JSON.parse (der Preis des Lesens)
        if (l.indexOf('"type":"assistant"') < 0) {
            const tz = /"timestamp":"([^"]+)"/.exec(l);
            const ids = [...l.matchAll(/"tool_use_id":"([^"]+)"/g)].map((m) => m[1]);
            if (tz) for (const id of ids) ende.set(id, Date.parse(tz[1]) || 0), groesse.set(id, Math.round(l.length / 4 / ids.length));
            if (tz && /"compact_boundary"|"isCompactSummary":true/.test(l)) verdichtet.push(Date.parse(tz[1]) || 0);
            if (brief == null && !ids.length && l.indexOf('"type":"user"') >= 0) (brief = Math.round(l.length / 4)), (kreis = l.indexOf("platz-kreis.md") >= 0); // prettier-ignore
            if (l.indexOf('"type":"image"') >= 0) for (const id of ids) bildAntwort.add(id);
            for (const id of ids) if (griffGrund.has(id)) griffGrund.set(id, (VERWEHRT_RE.exec(l) || [""])[0].trim());
            continue;
        }
        let j;
        try {
            j = JSON.parse(l);
        } catch {
            continue;
        }
        const ts = Date.parse(j.timestamp) || 0;
        const m = j.message;
        if (j.type === "assistant" && m) {
            const r = haushaltZeile(l);
            if (r && (!ant.has(r.id) || r.aus > ant.get(r.id).aus)) ant.set(r.id, r);
            for (const c of Array.isArray(m.content) ? m.content : []) {
                if (c.type !== "tool_use") continue;
                const inp = c.input || {};
                const cmd = String(inp.command || "");
                const st = STUFE_RE.exec(cmd);
                const g = GRIFF_RE.exec(cmd);
                rufe.push({ ts, id: c.id, art: c.name, hand: HAND_RE.test(cmd), was: inp.file_path || inp.pattern || (g ? "werkbank " + g[1] : String(inp.description || cmd.split(/\s+/).slice(0, 2).join(" "))), stufe: st ? st[1] : null, lande: LANDE_RE.test(cmd), brief: BRIEF_RE.test(cmd), lesen: c.name === "Read" ? String(inp.file_path || "").replace(/\\/g, "/").split("/").slice(-2).join("/") : null }); // prettier-ignore
                const pfad = String(inp.file_path || "");
                const r = rufe[rufe.length - 1];
                r.blick = c.name === "Read" && BILD_DATEI_RE.test(pfad); // ein Blick ist ein GELESENES Bild (Koordinator, Tor 1 A55), nie der blosse Griff
                r.fremdBild = c.name === "Read" && FREMD_BILD_RE.test(pfad);
                r.werk = /^(?:Edit|Write|NotebookEdit)$/.test(c.name) && WERK_DATEI_RE.test(pfad) && !/[\\/]artifacts[\\/]/.test(pfad);
                r.papier = PAPIER_RE.test(cmd) || (/^(?:Edit|Write)$/.test(c.name) && /\.(?:md|txt)$/i.test(pfad));
                // (platz7 A134) ein Selbsttest eines Griffs prüft Code, er ist kein Verfahren (`mappe --selbsttest` zählte als Mappe)
                r.verfahren = /--selbsttest\b/.test(cmd) ? null : (VERFAHREN_RE.exec(cmd.replace(/hand\.ps1/, "werkbank.cjs")) || [""])[0].split(/\s+/).pop() || null; // prettier-ignore
                // (platz7 A134) DER RUF VOM BILD IN DIE KACHEL: ein Verfahren, das ein Bild trägt (`schritt R --bild …`, ein Pfad .jpg/.png) —
                // die Hand trug es, wo `bildInKachel` es selbst tragen soll (Soll der Zeile ≤ 0)
                r.kachel = !!r.verfahren && KACHEL_HAND_RE.test(cmd);
                if (BILD_GRIFF_RE.test(cmd)) (r.versuch = (TUER_RE.exec(cmd) || [0, "?"])[1]), griffGrund.set(c.id, "");
            }
        } else if (j.type === "user" && m && Array.isArray(m.content))
            for (const c of m.content) if (c && c.type === "tool_result" && c.tool_use_id) ende.set(c.tool_use_id, ts);
    }
    const A = [...ant.values()].sort((a, b) => a.ts - b.ts);
    if (!A.length) return [];
    // DIE GRENZEN DER STUFEN (platz8 10.12., Schlange A24a; Koordinator: „Brief 55 % Zeit · 56 % Kosten“ — mehr als I bis A zusammen):
    // `schritt <B> --blatt` trägt das ERGEBNIS seiner Stufe (I das Pflichtenheft, P den Morphkasten, K das Soll-Ist), der Stempel
    // SCHLIESST sie — das Journal öffnete sie damit und schrieb die Arbeit von I dem Brief zu, die von R dem E. Der Brief endet mit der
    // Antwort des letzten Rufs `brief`, die Zeit bis zum Stempel B ist B, nach dem letzten Stempel die nächste Stufe, ab `lande` A; ein
    // nachgereichtes Blatt (ein früherer Buchstabe) öffnet nichts, nur R nach K ist die nächste Runde. Quelle: IEEE 1849-2016 (XES,
    // lifecycle) — eine Aktivität trägt 2 Stempel, start und complete, ihre Dauer liegt zwischen ihnen; Cooper 1990 (Stage-Gate: das Tor
    // urteilt die Lieferung der Stufe DAVOR)
    const ORD = "IPERKA";
    const nach = (r) => (ende.has(r.id) ? Math.max(r.ts, ende.get(r.id)) : r.ts + 1); // der Zug, der den Stempel rief, gehört zu seiner Stufe
    const schluss = [];
    let briefEnde = null, lande = null; // prettier-ignore
    for (const r of rufe) {
        if (lande != null) break;
        if (r.lande) lande = r.ts;
        else if (r.stufe) {
            const l = schluss[schluss.length - 1];
            if (l && l.b === r.stufe) l.ts = nach(r);
            else if (!l || ORD.indexOf(r.stufe) > ORD.indexOf(l.b) || (r.stufe === "R" && l.b === "K")) schluss.push({ b: r.stufe, ts: nach(r) });
        } else if (r.brief && !schluss.length) briefEnde = nach(r);
    }
    const rest = schluss.length ? ORD[Math.min(ORD.length - 1, ORD.indexOf(schluss[schluss.length - 1].b) + 1)] : "I";
    const grenzen = [{ b: briefEnde != null ? "Brief" : (schluss[0] || { b: rest }).b, ts: A[0].ts }];
    const auf = (b, ts) => {
        const g = grenzen[grenzen.length - 1];
        if (ts <= g.ts) g.b = b;
        else if (g.b !== b) grenzen.push({ b, ts });
    };
    if (briefEnde != null) auf((schluss[0] || { b: rest }).b, briefEnde);
    schluss.forEach((s, i) => auf((schluss[i + 1] || { b: rest }).b, s.ts));
    if (lande != null) auf("A", lande);
    // was ein Macher bis zum ersten `schritt I` las (der Leser: `haushalt journal`; Soll A24a: der Brief trägt den Lauf nicht)
    const erstI = rufe.find((r) => r.stufe === "I");
    const S = grenzen.map((g, i) => ({ b: g.b, von: g.ts, bis: i + 1 < grenzen.length ? grenzen[i + 1].ts : A[A.length - 1].ts, zuege: 0, aus: 0, cr: 0, cw: 0, ein: 0, usd: 0, lesen: new Map(), griffe: new Map(), warten: new Map(), schale: { bash: 0, bashMs: 0, ps: 0, psMs: 0 } })); // prettier-ignore
    const stufeAm = (ts) => {
        let k = 0;
        for (let i = 0; i < grenzen.length; i++) if (grenzen[i].ts <= ts) k = i;
        return S[k];
    };
    for (const r of A) {
        const s = stufeAm(r.ts);
        s.zuege++, (s.aus += r.aus), (s.cr += r.cr), (s.cw += r.cw5 + r.cw1), (s.ein += r.ein), (s.usd += r.usd || 0);
    }
    const plus = (M, k, n = 1) => M.set(k, (M.get(k) || 0) + n);
    for (const r of rufe) {
        const s = stufeAm(r.ts);
        if (r.lesen) plus(s.lesen, r.lesen);
        if (/^werkbank /.test(r.was)) plus(s.griffe, r.was.slice(9));
        const d = ende.has(r.id) ? ende.get(r.id) - r.ts : 0;
        if (d >= JOURNAL.warteMs) plus(s.warten, r.was.slice(0, 40), d);
        // DIE SCHALE DES RUFS (platz1 9.12., Schlange A21): ein Ruf über die Git-Bash kostete an der Radeon 13,8 s, derselbe über
        // PowerShell 1,4 s — das Journal zählt je Stufe die Rufe beider Schalen und ihre Zeit bis zur Antwort, damit die Zahl von
        // selbst sichtbar bleibt (Soll: Bash → 0 außer wo unvermeidbar)
        if (r.art === "Bash") (s.schale.bash += 1), (s.schale.bashMs += Math.max(0, d));
        else if (r.art === "PowerShell") (s.schale.ps += 1), (s.schale.psMs += Math.max(0, d));
        // DIE HAND (platz6 9.12., Schlange A22 Lauf 2): je Stufe die Griffe über `scripts/hand.ps1` — ohne Prozess am Gerät des Agenten;
        // die Summe nennt die Macher, die sie nutzen (Soll der Zeile: ≥ 3 von 5 Machern an einer fremden Welt)
        if (r.hand) s.schale.hand = (s.schale.hand || 0) + 1;
    }
    const sockel = A[0].ein + A[0].cr + A[0].cw5 + A[0].cw1;
    for (const s of S) {
        s.kontext = s.zuege ? Math.round((s.ein + s.cr + s.cw) / s.zuege) : 0;
        const ab = Math.max(0, ...verdichtet.filter((t) => t <= s.bis));
        const steht = rufe.filter((r) => r.ts >= ab && r.ts <= s.bis && groesse.get(r.id)).map((r) => [r.lesen || r.was.slice(0, 40), groesse.get(r.id)]); // prettier-ignore
        s.steht = { sockel, brief: brief || 0, n: steht.length, summe: steht.reduce((a, x) => a + x[1], 0), gross: steht.sort((a, b) => b[1] - a[1]).slice(0, JOURNAL.teuerste) };
    }
    if (erstI) {
        const V = A.filter((r) => r.ts <= erstI.ts);
        S.vorI = { zuege: V.length, rufe: rufe.filter((r) => r.ts <= erstI.ts).length, tok: V.reduce((a, r) => a + r.ein + r.cr + r.cw5 + r.cw1 + r.aus, 0), usd: V.reduce((a, r) => a + (r.usd || 0), 0), ms: erstI.ts - A[0].ts }; // prettier-ignore
    }
    // der Lauf als Ganzes (A55): Rufe · Blicke · der Ruf des ersten EIGENEN Bilds (nicht referenz/, nicht entwurf/) · Werk gegen Papier
    for (const r of rufe) if (bildAntwort.has(r.id)) r.blick = true;
    const blicke = rufe.filter((r) => r.blick);
    const erst = rufe.findIndex((r) => r.blick && !r.fremdBild);
    S.lauf = { rufe: rufe.length, blicke: blicke.length, erstesBild: erst < 0 ? null : erst + 1, werk: rufe.filter((r) => r.werk).length, papier: rufe.filter((r) => r.papier).length }; // prettier-ignore
    // (platz5 A134) die Zahlen der Zeile A134 je Lauf: Rufe Verfahren · erster Code-Edit (Ruf) · Code-Edits + Bild (% der Rufe)
    const erstW = rufe.findIndex((r) => r.werk);
    const vJe = {};
    for (const r of rufe) if (r.verfahren) vJe[r.verfahren] = (vJe[r.verfahren] || 0) + 1;
    Object.assign(S.lauf, { kreis, verfahrenJe: vJe, verfahren: rufe.filter((r) => r.verfahren).length, kachel: rufe.filter((r) => r.kachel).length, erstWerk: erstW < 0 ? null : erstW + 1, werkBild: Math.round((100 * rufe.filter((r) => r.werk || r.blick).length) / (rufe.length || 1)) }); // prettier-ignore
    // (A55 Tor 1) KEIN Versuch → die Zeile an den Macher; Versuch ohne gelesenes Bild → VERWEHRT, beim Namen der Tür und mit dem Grund
    const V = rufe.filter((r) => r.versuch);
    S.lauf.versuche = V.length;
    if (erst < 0 && V.length) {
        const g = V.map((r) => griffGrund.get(r.id)).filter(Boolean);
        S.lauf.verwehrt = { tuer: V[V.length - 1].versuch, grund: g[g.length - 1] || "die Antwort trug kein Bild" };
    }
    // (platz2, A68) VOM K BIS ZUR LANDUNG: die Rufe vom letzten `schritt K` vor dem ersten `lande` bis zum letzten `lande` (null ohne K
    // oder ohne lande) — Cooper 1990: das Tor ist ein Punkt, kein Gang; das Soll der Zeile ≤ 10 Rufe
    const iL = rufe.findIndex((r) => r.lande);
    const iK = iL < 0 ? -1 : rufe.slice(0, iL).map((r) => r.stufe).lastIndexOf("K");
    S.lauf.k = rufe.some((r) => r.stufe === "K");
    S.lauf.kLande = iK < 0 ? null : rufe.map((r) => !!r.lande).lastIndexOf(true) - iK;
    return S;
}
// ── DIE LAST JE GRIFF IM KONTEXT (platz6 9.12., Schlange A24; Schöpfer 22:0x: „sind von 10, auf 7, auf 3 macher bei gleichem
// tokenverbrauch?“) ── jeder Zug liest den ganzen Kontext neu, der Kontext wächst um das, was jede Antwort eines Werkzeugs hineinlegt:
// ein Lauf kostet darum mit dem QUADRAT seiner Rufe. Gerechnet aus dem Transkript (rein): Kontext bei Ruf 40 und 80, Rufe, und je
// Griff (werkbank <sub> · hand <sub> · Read · Grep …) Zahl und Tokens seiner Antworten (Zeichen / 4). Band: Anthropic, „Effective
// context engineering for AI agents“ (2025) — das kleinste Set hoch-signaliger Tokens; Soll der Zeile: Ruf 40 ≤ 110 k, Ruf 80 ≤ 150 k.
// leseMax (ankunft2 10.12.): Yang et al. 2024, SWE-agent (arXiv 2405.15793) — ein Fenster von 100 Zeilen löst 18,0 %, 30 Zeilen 14,3 %
const LAST = Object.freeze({ zeichenJeToken: 4, ruf: Object.freeze([40, 80]), wiederMin: 60e3, leseMax: 100 });
const zeilenIn = (x) => (typeof x === "string" ? x.split("\n").length : Array.isArray(x) ? x.reduce((a, y) => a + (y && y.type === "text" ? zeilenIn(y.text) : 0), 0) : 0); // prettier-ignore
const griffName = (c) => {
    const cmd = String((c.input || {}).command || "");
    const w = /werkbank\.cjs\s+([a-z][a-z-]*)/.exec(cmd);
    if (w) return "werkbank " + w[1];
    const h = /hand\.ps1\s+([a-z][a-z-]*)/.exec(cmd);
    if (h) return "hand " + h[1];
    if (/\bgit\s/.test(cmd)) return "git";
    return c.name;
};
const textLaenge = (x) => (typeof x === "string" ? x.length : Array.isArray(x) ? x.reduce((a, y) => a + textLaenge(y && (y.text != null ? y.text : y.content)), 0) : 0); // prettier-ignore
// Je Griff zwei Zahlen: `tok` die Zeichen seiner Antworten / 4 (Bilder zählen nicht als Zeichen) und `wuchs` — was der Kontext vom Zug
// des Griffs zum nächsten Zug wuchs (die Wahrheit der API: Antwort + Bild + Denken + Hinweise des Werkzeugs, je Griff des Zugs geteilt).
// (platz6, A24a) DAS DENKEN IST EINE ART: das Denken eines Zugs bleibt im Kontext jedes folgenden Zugs (gemessen 9.12. an 16 Läufen: Züge
// mit kleiner Antwort wuchsen 36 k, davon 28 k Ausgabe, sichtbar nur 6 k) — bis hier stand es unter dem Griff seines Zugs („Text ohne
// Griff“ 31–35 %). Je Zug: Denken = min(output_tokens, Wuchs) − sichtbare Ausgabe (Text + Eingabe der Griffe, Zeichen / 4); ein Read, der
// Zeilen derselben Datei schon las, heißt „Read wieder“ (39 % der gelesenen Zeichen). Band: Anthropic 2025, Kontext-Management — 84 %
// weniger Tokens in 100 Zügen, wo Gelesenes nicht wieder im Kontext steht. Mutante „Denken unter Griff“
function kontextLast(zeilen, mutante = null) {
    const ruf = new Map(); // message.id → Kontext (Eingabe + Cache)
    const aus = new Map(); // message.id → { out: output_tokens, sicht: Zeichen von Text und Eingaben }
    const gelesen = new Map(); // Datei → [[von, bis]]
    const griffeVon = new Map(); // message.id → [Griff]
    const griffVon = new Map(); // tool_use_id → Griff
    const ortVon = new Map(); // tool_use_id → [Griffe seines Zugs, Stelle]
    const G = new Map(); // Griff → { n, tok, wuchs, bilder }
    let verdichtet = 0; // (platz5, A24a) die Verdichtungen des Laufs (compact_boundary im Transkript)
    const lesName = (c) => {
        const e = c.input || {};
        const a = Number(e.offset) || 1, b = a + (Number(e.limit) || 2000);
        const r = gelesen.get(e.file_path) || [];
        const wieder = r.some(([x, y]) => a < y && b > x);
        r.push([a, b]), gelesen.set(e.file_path, r);
        return wieder ? "Read wieder" : "Read";
    };
    for (const l of zeilen) {
        if (!l || l[0] !== "{") continue;
        let j;
        try {
            j = JSON.parse(l);
        } catch {
            continue;
        }
        if (j.type === "system" && j.subtype === "compact_boundary") verdichtet++;
        const m = j.message;
        if (!m || !Array.isArray(m.content) && j.type !== "assistant") continue;
        if (j.type === "assistant" && m.usage) {
            const u = m.usage;
            ruf.set(m.id, (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0));
            const gs = griffeVon.get(m.id) || [];
            const a = aus.get(m.id) || { out: 0, sicht: 0 };
            a.out = Math.max(a.out, u.output_tokens || 0);
            for (const c of m.content || []) {
                if (c.type === "text") a.sicht += String(c.text || "").length;
                if (c.type !== "tool_use") continue;
                const g = c.name === "Read" ? lesName(c) : griffName(c);
                griffVon.set(c.id, g), ortVon.set(c.id, [gs, gs.length]), gs.push(g), (a.sicht += JSON.stringify(c.input || {}).length);
            }
            aus.set(m.id, a), griffeVon.set(m.id, gs);
        } else if (j.type === "user")
            for (const c of m.content) {
                if (!c || c.type !== "tool_result") continue;
                let g = griffVon.get(c.tool_use_id) || "?";
                // (platz7, A24a) ein erster Read, der mehr als LAST.leseMax Zeilen in den Kontext legte, heißt „Read lang“ — die Klasse, die
                // die Karte des Orts im Brief (scripts/lib/brief.cjs ortKarte: Symbol und Spanne je Datei) ersetzt. Mutante „Read lang blind“
                if (g === "Read" && mutante !== "Read lang blind" && zeilenIn(c.content) > LAST.leseMax) {
                    const [gs, i] = ortVon.get(c.tool_use_id);
                    (g = "Read lang"), (gs[i] = g), griffVon.set(c.tool_use_id, g);
                }
                const e = G.get(g) || { n: 0, tok: 0, wuchs: 0, bilder: 0 };
                (e.n += 1), (e.tok += Math.round(textLaenge(c.content) / LAST.zeichenJeToken)), G.set(g, e);
                if (Array.isArray(c.content)) e.bilder += c.content.filter((y) => y && y.type === "image").length;
            }
    }
    const ids = [...ruf.keys()];
    const buche = (g, v, i) => {
        const e = G.get(g) || { n: 0, tok: 0, wuchs: 0, bilder: 0 };
        (e.wuchs += v), (e.bis40 = (e.bis40 || 0) + (i + 1 < 40 ? v : 0)), G.set(g, e);
    };
    let summeD = 0;
    for (let i = 0; i + 1 < ids.length; i++) {
        const d = ruf.get(ids[i + 1]) - ruf.get(ids[i]);
        if (d < 0) continue; // verdichtet
        summeD += d;
        const a = aus.get(ids[i]) || { out: 0, sicht: 0 };
        const denken = mutante === "Denken unter Griff" ? 0 : Math.max(0, Math.min(a.out, d) - a.sicht / LAST.zeichenJeToken);
        if (denken && mutante !== "Art fällt") buche("Denken", denken, i);
        // ein Sprung über 60 k ohne Ausgabe ist kein Griff, sondern der Kontext, der nach Verdichten oder Wecken neu steht (9.12.: +220 k
        // an einem Zug „ohne Griff“ — die Hälfte des früheren „Text ohne Griff“); eine Antwort eines Werkzeugs trägt höchstens 25 k
        const gs = d - a.out > LAST.wiederMin ? ["Wiederaufnahme"] : griffeVon.get(ids[i]).length ? griffeVon.get(ids[i]) : ["Text"];
        for (const g of gs) buche(g, (d - denken) / gs.length, i);
    }
    const K = [...ruf.values()];
    const bei = (n) => (K.length >= n ? K[n - 1] : null);
    // DER NERV (O(1) je Lauf, auf den Summen, die ohnehin gerechnet werden): die Arten tragen zusammen genau den Wuchs — fehlt oder
    // doppelt sich ein Token, lügt die Zeile des Koordinators über ihre Anteile
    const summeG = [...G.values()].reduce((s, e) => s + e.wuchs, 0);
    const brach = Math.abs(summeG - summeD) > 1 ? `kontextLastHaelt: Arten ${Math.round(summeG)} ≠ Wuchs ${Math.round(summeD)} Tokens` : null;
    return { rufe: K.length, k1: bei(1), k40: bei(40), k80: bei(80), ende: K.length ? K[K.length - 1] : null, spitze: K.reduce((a, b) => Math.max(a, b), 0), verdichtet, griffe: [...G].sort((a, b) => b[1].wuchs - a[1].wuchs), brach }; // prettier-ignore
}
// ── DER TAKT DES HAUSHALTS (ankunft2 10.12., Schlange A24a) ── der Macher sah seinen Haushalt nur im Brief und bei `lande`: 10 Läufe
// griffen 96–385 Rufe (Median 232), je Ruf ein Griff, Grep nach Grep 27–54-mal. Gesetz: am Fuß jeder Antwort der Werkbank an einen
// Macher (gesagtAnlegen, die Antwort, die er ohnehin liest — kein Haken) liest `haushaltAmFuss` nur die NEUEN ganzen Zeilen seines
// Transkripts und nennt je neuem Ruf EINMAL Ruf n von 100 und den Kontext gegen das Soll — der Ruf zählt wie kontextLast (eine neue
// message.id einer Antwort mit usage), der Kontext ist ihr letzter Wert.
// Liu et al. 2025, BATS (arXiv 2511.17006): der Budget-Stand nach jeder Werkzeug-Antwort spart 40,4 % Suchrufe und 31,3 % Kosten.
// Der Zustand ist GEDÄCHTNIS (Schlüssel: Transkript und Versatz), wegwerfbar: ohne ihn zählt der Takt die Datei einmal ganz.
// (ankunft2 10.12., A24a Lauf 2) DIE STUFE IM TAKT: 7 Läufe griffen vor dem ersten `schritt I` 30–78 Rufe (Median ≈ 64) — Grep und Read,
// nie gemeldet, weil der Fuß nur Ruf und Kontext kannte. Der Takt liest die Stempel (STUFE_RE) im selben Strom: vorI = der Ruf, der
// `schritt I` rief; (platz5, A134 Kopf 6) über TAKT.vorEdit Rufe ohne Edit nennt der Fuß den Verzug — früher drängte er nach 10 Rufen
// zum `schritt I`, und vier Läufe stempelten vor dem ersten Edit je 2–5 Blätter (Soll des Koordinators: erster Edit ≤ Ruf 15).
// (platz2, A68) vorK: der Ruf des letzten `schritt K` — ab K nennt der Fuß „seit K n Rufe (Soll ≤ 10 bis `lande`)“ (BATS 2025, das
// Verbleibende in jeder Antwort); v 3, weil der Zustand das Feld trägt
// (werkzeug2, A55 Lauf 2) DER BLICK IM TAKT: an 12 Läufen (13.12.) lasen 5 von 8 vollen Läufen nie ein eigenes Bild (110–143 Rufe),
// die drei, die sahen, sahen ab Ruf 9–13 — der Fuß nannte es nie. Der Takt merkt den Ruf des ersten GELESENEN eigenen Bilds (Read auf
// png/jpg/webp, nie referenz/ oder entwurf/ — dieselbe Zählung wie journalAus); ohne ihn mahnt der Fuß ab Ruf TAKT.blick bis zum Soll
// und danach jeden zehnten Ruf. arXiv 2611.24073 (3D GameDev Arena 2026): Sieger 8–11 % Blicke, 20–30 % weniger Rufe → Soll ≤ Ruf 25.
// (platz1 A99) zielA fiel: die Ziellinie spricht erst über dem Soll der Zeile A24a; v 4, weil der Zustand das Feld bild trägt
const TAKT = Object.freeze({ merke: 32, jungMs: 10 * 60e3, lebtMs: 120e3, vorEdit: 15, kLande: 10, blick: 20, blickSoll: 25, v: 6 }); // jungMs: ein Transkript, das 10 min schwieg, ist nicht mehr der laufende Macher
// (rein, O(1)) der Ruf und der Pfad eines Werkzeug-Rufs → ist er der erste eigene Blick?
const eigenerBlick = (c) => !!c && c.type === "tool_use" && c.name === "Read" && BILD_DATEI_RE.test(String((c.input && c.input.file_path) || "")) && !FREMD_BILD_RE.test(String(c.input.file_path)); // prettier-ignore
// (rein) der Zustand des Takts → " · BLICK fehlt …" | "" — still, sobald ein eigenes Bild gelesen ist
function blickFehlt(s) {
    if (s.bild || s.rufe < TAKT.blick || (s.rufe > TAKT.blickSoll && s.rufe % 10)) return "";
    // (A55 Tor 1) Versuch ohne gelesenes Bild: die Welt verwehrte es — der Stoß geht beim Namen der Tür an den, der sie heilen kann
    if (s.versuch) return ` · BILD VERWEHRT: ${s.versuch} ${s.versuch === 1 ? "Versuch" : "Versuche"} an Tür ${s.tuer || "?"} ohne gelesenes Bild — \`wort --an koordinator "Tür ${s.tuer || "?"}: <Grund aus der Antwort>"\`, dann bauen; nicht wiederholen`; // prettier-ignore
    return ` · BLICK fehlt: Ruf ${s.rufe} ohne eigenes gelesenes Bild (Soll ≤ Ruf ${TAKT.blickSoll}, arXiv 2611.24073: Sieger 8–11 % Blicke) — \`studio <name> sieh\` oder \`bild\`, dann das .jpg/.png mit Read lesen`; // prettier-ignore
}
function haushaltTakt(z, buf, groesse) {
    let s = { versatz: 0, rufe: 0, kontext: 0, gemeldet: 0, ids: [], stufe: null, vorI: 0, vorK: 0, bild: 0, versuch: 0, tuer: "", v: TAKT.v, ...(z || {}) };
    let brach = null;
    // DER NERV haushaltTaktHaelt (O(1), auf Zahlen, die der Takt ohnehin hat): eine Datei wächst nur — ist sie kürzer als der Versatz,
    // wurde das Transkript ersetzt, und jede Zahl des Gedächtnisses lügt; die Zählung beginnt neu, der Bruch nennt vorher → jetzt
    if (groesse < s.versatz) {
        brach = `haushaltTaktHaelt: Transkript ${s.versatz} → ${groesse} Bytes, Schwelle: es wächst nur (Täter scripts/lib/haushalt.cjs haushaltAmFuss)`;
        s = { versatz: 0, rufe: 0, kontext: 0, gemeldet: 0, ids: [], stufe: null, vorI: 0, vorK: 0, bild: 0, versuch: 0, tuer: "", v: TAKT.v };
        return { zustand: s, zeile: null, brach, neu: true };
    }
    const ende = buf ? buf.lastIndexOf(10) : -1;
    if (ende >= 0) {
        const ids = s.ids.slice();
        for (const l of buf.subarray(0, ende).toString("utf8").split("\n")) {
            if (!l.startsWith('{"') || l.indexOf('"usage"') < 0) continue;
            let j;
            try {
                j = JSON.parse(l);
            } catch {
                continue;
            }
            const m = j.type === "assistant" && j.message;
            if (!m || !m.usage) continue;
            const u = m.usage, k = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);
            if (!ids.includes(m.id)) (s.rufe += 1), ids.push(m.id), ids.length > TAKT.merke && ids.shift();
            s.kontext = k;
            for (const c of m.content || []) {
                const st = c && c.type === "tool_use" && STUFE_RE.exec(String((c.input && c.input.command) || ""));
                if (st) (s.stufe = st[1]), st[1] === "I" && !s.vorI && (s.vorI = s.rufe), st[1] === "K" && (s.vorK = s.rufe);
                if (!s.bild && eigenerBlick(c)) s.bild = s.rufe;
                if (!s.edit && c && c.type === "tool_use" && /^(Edit|Write|MultiEdit)$/.test(c.name || "")) s.edit = s.rufe;
                const vc = c && c.type === "tool_use" ? String((c.input && c.input.command) || "") : "";
                if (vc && BILD_GRIFF_RE.test(vc)) (s.versuch = (s.versuch || 0) + 1), (s.tuer = (TUER_RE.exec(vc) || [0, s.tuer || ""])[1]); // prettier-ignore
            }
        }
        (s.ids = ids), (s.versatz += ende + 1);
    }
    if (!(s.kontext >= 0)) brach = `haushaltTaktHaelt: Kontext ${s.kontext}, Schwelle ≥ 0 (Täter scripts/lib/haushalt.cjs haushaltTakt)`;
    // der Nerv an der Stufe (O(1)): der Ruf, der I stempelte, liegt im Lauf — sonst zählt das Gedächtnis zwei Läufe als einen
    if (s.vorI > s.rufe) brach = `haushaltTaktHaelt: I bei Ruf ${s.vorI} > Rufe ${s.rufe}, Schwelle vorI ≤ Rufe (Täter scripts/lib/haushalt.cjs haushaltTakt)`; // prettier-ignore
    if ((s.vorK || 0) > s.rufe) brach = `haushaltTaktHaelt: K bei Ruf ${s.vorK} > Rufe ${s.rufe}, Schwelle vorK ≤ Rufe (Täter scripts/lib/haushalt.cjs haushaltTakt)`; // prettier-ignore
    if ((s.bild || 0) > s.rufe) brach = `haushaltTaktHaelt: Bild bei Ruf ${s.bild} > Rufe ${s.rufe}, Schwelle bild ≤ Rufe (Täter scripts/lib/haushalt.cjs haushaltTakt)`; // prettier-ignore
    if (s.rufe <= s.gemeldet) return { zustand: s, zeile: null, brach };
    s.gemeldet = s.rufe;
    const soll = s.rufe <= LAST.ruf[0] ? LAST_SOLL.k40 : LAST_SOLL.k80;
    const seitK = s.vorK && /^[KA]$/.test(s.stufe || "") ? ` · seit K ${s.rufe - s.vorK} Rufe (Soll ≤ ${TAKT.kLande} bis \`lande\`${s.rufe - s.vorK > TAKT.kLande ? " — darüber: `schritt A`, dann `lande` jetzt" : ""})` : ""; // prettier-ignore
    const stufe = (s.vorI ? ` · Stufe ${s.stufe} (I bei Ruf ${s.vorI})` : !s.edit && s.rufe > TAKT.vorEdit ? ` · kein Edit bis Ruf ${s.rufe} (Soll ≤ ${TAKT.vorEdit}) — DEIN ORT im Brief lesen, dann Edit` : "") + seitK; // prettier-ignore
    const zeile = `HAUSHALT Ruf ${s.rufe} von ${LAST_SOLL.rufe} · Kontext ${kTok(s.kontext)} (Soll Ruf ${s.rufe <= LAST.ruf[0] ? LAST.ruf[0] : LAST.ruf[1]} ≤ ${kTok(soll)} — keine Decke, der Kopf verdichtet und du baust weiter)${stufe}${blickFehlt(s)}${zielLinie(s.rufe)}`; // prettier-ignore
    return { zustand: s, zeile, brach };
}
// (platz8, A24a) DIE ZIELLINIE DES LAUFS (Liu et al. 2025, BATS arXiv 2511.17006: das Verbleibende in jeder Antwort, −40,4 % Suchrufe):
// ab Ruf LAST.ruf[1] nennt der Fuß die Rufe bis LAST_SOLL.rufe und den nächsten Stempel der Stufe — vorher sprach er erst ab Ruf 101
// (platz8 B3d 10.12.: 112 Rufe, 20 stumme Rufe zwischen 80 und 100). Rein, O(1) → " · …" | ""
// (platz1 A99) die Mahnung ab Ruf 75 „nächster Stempel, dann A“ FÄLLT: sie brach die Schleife Bau → Tausch → Bild mitten im Lauf
// (3,5 Runden je Lauf); es spricht nur noch das Soll der Zeile A24a darüber
function zielLinie(rufe) {
    return rufe > LAST_SOLL.rufe ? " · über dem Soll der Zeile A24a — jetzt `schritt A` und `lande` (oder `tausch … --zurueck`)" : "";
}
// (platz8, A24a) DAS SOLL DER ZEILE AUS FREMDEN LÄUFEN (`haushalt journal --nach <kopf>`): die Läufe anderer Plätze, deren erster Ruf nach
// der Zeit eines Kopfs liegt, gegen die vor ihm — je Größe der HÖCHSTE Wert (das Soll gilt je Lauf), mit den Namen der Macher in der
// K-Zeile (scripts/lib/schritt.cjs sollOhneK zählt sie); „Rufe“ zählt nur ein Lauf, der schwieg (TAKT.jungMs) — ein laufender zählt
// noch. J = journaleJuengste(n), rein → { nach: [{ name, rufe, k40, k80 }], vor: […], zeilen: ["<Größe> <Namen> | ≤ … | vorher | nachher"] }
// (rein, platz7 A134) DER KOPF, GEGEN DEN EIN LAUF MISST: der jüngste Kopf der Zeile (`koepfeMs`, Zeit je Kopf) vor dem Beginn des
// jüngsten Laufs des Rufers — sonst stünde der Läufer nach seiner ersten eigenen Landung auf der Seite „vorher“ und jede weitere Landung
// trüge kein Nachher; ohne Lauf des Rufers der jüngste Kopf
function kopfDesLaufs(J, koepfeMs, autor = "") {
    const K = (koepfeMs || []).filter((x) => x > 0);
    const eig = (J || []).filter((j) => j && autor && j.name === autor).sort((a, b) => b.ms - a.ms)[0];
    const ab = eig ? (eig.stufen && eig.stufen.length ? Math.min(...eig.stufen.map((s) => s.von || Infinity)) : eig.ms) : Infinity;
    const vor = K.filter((x) => x < ab);
    return vor.length ? Math.max(...vor) : K.length ? Math.max(...K) : 0;
}
function journalNach(J, kopfMs, autor = "", jetzt = Date.now()) {
    const beginn = (j) => (j.stufen && j.stufen.length ? Math.min(...j.stufen.map((s) => s.von || Infinity)) : j.ms);
    const fremd = (J || []).filter((j) => j && j.last && j.name !== autor);
    // (platz7, A21) die Bash-Rufe des Laufs: die Summe der Schale über seine Stufen (null, wenn keine Stufe eine Schale trägt)
    const bash = (j) => { const s = (j.stufen || []).filter((x) => x && x.schale); return s.length ? s.reduce((a, x) => a + (x.schale.bash || 0), 0) : null; }; // prettier-ignore
    const L = (j) => ({ name: j.name, beginn: beginn(j), rufe: jetzt - j.ms > TAKT.jungMs ? j.last.rufe : null, k40: j.last.k40, k80: j.last.k80, bash: bash(j) }); // prettier-ignore
    const nach = fremd.filter((j) => beginn(j) >= kopfMs).map(L);
    const vor = fremd.filter((j) => beginn(j) < kopfMs).map(L);
    const hoch = (A, g) => { const v = A.map((x) => x[g]).filter((x) => x != null); return v.length ? Math.max(...v) : null; }; // prettier-ignore
    const wert = (g, v) => (v == null ? "–" : g === "rufe" || g === "bash" ? String(v) : kTok(v));
    const zeilen = [["Rufe", "rufe", `≤ ${LAST_SOLL.rufe}`], ["Ruf 40", "k40", `≤ ${kTok(LAST_SOLL.k40)}`], ["Ruf 80", "k80", `≤ ${kTok(LAST_SOLL.k80)}`], ["Bash-Rufe je Macher-Lauf", "bash", "= 0"]].map(([n, g, soll]) => {
        const namen = [...new Set(nach.filter((x) => x[g] != null).map((x) => x.name))];
        return `${n} ${namen.join(" ") || "kein Lauf"} | ${soll} | ${wert(g, hoch(vor, g))} | ${wert(g, hoch(nach, g))}`;
    }); // prettier-ignore
    // (werkzeug2, A45) der Endpunkt: beendete Läufe ohne Landung, weil dem Schluss das Paar fehlte — je Seite die 7 dem Kopf nächsten
    // (platz7 A134) der Lauf des Rufers (`autor`) ist am Ende seines Stücks, wenn er misst (`lande` urteilt über ihn): sein Anteil und
    // sein letzter Ausgang zählen jetzt, nie erst nach dem Schweigen — sonst trägt die eigene Landung ihre Posten nie als K-Zeile
    const eigen = (j) => !!autor && j.name === autor;
    const fertig = (j) => (jetzt - j.ms > TAKT.jungMs || eigen(j)) && j.ausgang !== undefined;
    const naechste = (A, ab) => A.filter(fertig).sort((a, b) => (ab ? beginn(a) - beginn(b) : beginn(b) - beginn(a))).slice(0, AUSGANG_FENSTER); // prettier-ignore
    const pV = naechste(fremd.filter((j) => beginn(j) < kopfMs), false);
    const pN = naechste(fremd.filter((j) => beginn(j) >= kopfMs), true);
    const paar = (A) => (A.length ? String(A.filter((j) => j.ausgang === "paar").length) : "–");
    zeilen.push(`Läufe ohne Landung wegen fehlendem Paar je ${AUSGANG_FENSTER} beendete ${pN.map((j) => `${j.name}:${j.ausgang || "offen"}`).join(" ") || "kein Lauf"} | ≤ 0 | ${paar(pV)} | ${paar(pN)}`); // prettier-ignore
    // (platz2, A68) der Endpunkt hinter dem Tor: beendete Läufe, die K stempelten und weder landeten noch verworfen wurden (offen · halt
    // · paar · wand · rot), und die Rufe vom K bis zur Landung der gelandeten — je Seite dieselben 7 dem Kopf nächsten; ohne K-Lauf „–“
    const hatK = (j) => !!(j.stufen && j.stufen.lauf && j.stufen.lauf.k);
    const steht = (j) => hatK(j) && j.ausgang !== "gelandet" && j.ausgang !== "verworfen";
    const stufeOhne = (A) => (A.some(hatK) ? String(A.filter(steht).length) : "–");
    zeilen.push(`Läufe mit Urteil STUFE ohne Landung je ${AUSGANG_FENSTER} beendete ${pN.filter(hatK).map((j) => `${j.name}:${j.ausgang || "offen"}`).join(" ") || "kein Lauf mit K"} | ≤ 0 | ${stufeOhne(pV)} | ${stufeOhne(pN)}`); // prettier-ignore
    const kl = (A) => A.filter((j) => j.ausgang === "gelandet" && hatK(j) && j.stufen.lauf.kLande != null);
    const klHoch = (A) => (kl(A).length ? String(Math.max(...kl(A).map((j) => j.stufen.lauf.kLande))) : "–");
    zeilen.push(`Rufe vom K bis zur Landung ${kl(pN).map((j) => `${j.name}:${j.stufen.lauf.kLande}`).join(" ") || "kein gelandeter Lauf"} | ≤ 10 | ${klHoch(pV)} | ${klHoch(pN)}`); // prettier-ignore
    // (platz5 A134) DER FREIE MACHER: die Zahlen, mit denen der Koordinator am 14.12. sechs Läufe zählte, aus jedem Lauf nach dem Kopf (auch
    // dem eigenen — das Blatt gilt für jeden) — je Größe der schlechteste Lauf: Verfahren und erster Code-Edit der höchste (ein Lauf ohne
    // Code-Edit zählt mit seinen Rufen), Code-Edits + Bild der kleinste Anteil, Landungen am fehlenden Blatt die Läufe, deren `lande` HALT sagte
    // ein laufender Lauf zählt, wo sein Wert nur wachsen kann (Verfahren, ein gesetzter erster Code-Edit), sein Anteil erst, wenn er schwieg
    const mitL = (A) => A.filter((j) => j && j.stufen && j.stufen.lauf && j.stufen.lauf.verfahren != null);
    const aV = mitL((J || []).filter((j) => j && beginn(j) < kopfMs)), aN = mitL((J || []).filter((j) => j && beginn(j) >= kopfMs)); // prettier-ignore
    const still = (j) => jetzt - j.ms > TAKT.jungMs || eigen(j);
    const G134 = [
        ["Rufe Verfahren", "≤ 3", (j) => j.stufen.lauf.verfahren, Math.max],
        ["erster Code-Edit Ruf", "≤ 15", (j) => j.stufen.lauf.erstWerk || (still(j) ? j.stufen.lauf.rufe : null), Math.max],
        ["Code-Edits + Bild %", "≥ 50", (j) => (still(j) ? j.stufen.lauf.werkBild : null), Math.min],
        ["Rufe vom Bild bis in die Kachel", "≤ 0", (j) => (j.stufen.lauf.kachel == null ? null : j.stufen.lauf.kachel), Math.max],
    ];
    // (platz6 A134, Entscheidung des Koordinators 14.12. 21:14) IM URTEIL ZÄHLT NUR DER EIGENE LAUF: misst der Lander (`autor`), trägt die
    // Nachher-Spalte je Größe nur seinen Lauf — den jüngsten seines Namens, wie `kopfDesLaufs` ihn nimmt — und steht er vorn in der Liste;
    // ein früheres Leben desselben Namens heißt dort `<name>-vorig` (kein „·“: das trennt die K-Stücke), nie der Lander. Ohne eigenen Lauf nach dem Kopf (Brief, Koordinator)
    // bleibt die Zeile der Stand über alle Läufe, je Größe der schlechteste. Fremde Läufe stehen sichtbar daneben, sie verwerfen nie.
    const ich = (J || []).filter((j) => j && eigen(j)).sort((a, b) => b.ms - a.ms)[0];
    const meinN = ich && aN.includes(ich) ? [ich] : null;
    const heisst = (j) => (eigen(j) && j !== ich ? `${j.name}-vorig` : j.name);
    for (const [n, soll, f, h] of G134) {
        const w = (A) => A.map((j) => [j.name, f(j)]).filter((x) => x[1] != null);
        const lz = (A) => (w(A).length ? String(h(...w(A).map((x) => x[1]))) : "–");
        const vj = (j) => (n === "Rufe Verfahren" ? `(${Object.entries(j.stufen.lauf.verfahrenJe || {}).map(([k, v]) => `${k} ${v}`).join(" ")})` : ""); // prettier-ignore
        const reihe = (A) => A.map((j) => [`${heisst(j)}${vj(j)}`, f(j)]).filter((x) => x[1] != null).sort((x, y) => (h === Math.max ? y[1] - x[1] : x[1] - y[1])); // prettier-ignore
        const je = [...(meinN ? reihe(meinN) : []), ...reihe(meinN ? aN.filter((j) => j !== ich) : aN)].slice(0, 4).map((x) => `${x[0]}:${x[1]}`).join(" ") || "kein Lauf"; // prettier-ignore
        zeilen.push(`${n} ${je} | ${soll} | ${lz(aV)} | ${lz(meinN || aN)}`);
    }
    const an = (A) => A.map((j) => j.name).filter((x, i, a) => a.indexOf(x) === i).join(" ") || "kein Lauf";
    const blattHalt = (A) => (A.some(fertig) ? String(A.filter((j) => fertig(j) && j.ausgang === "halt").length) : "–");
    zeilen.push(`Landungen, die an einem fehlenden Blatt fielen ${an(aN.filter(fertig))} | ≤ 0 | ${blattHalt(aV)} | ${blattHalt(aN)}`);
    const nerv = pN.filter((j) => j.ausgang === "paar").map((j) => `NERV paar-halt: ${j.name} endete nach dem Kopf ohne Landung, die letzte Antwort von lande: HALT, es fehlt das Paar (Schwelle 0 je ${AUSGANG_FENSTER} Läufe, Fleming & DeMets 1996) · Täter scripts/lib/mappe.cjs paarZeile`).join("\n"); // prettier-ignore
    return { nach, vor, zeilen, nerv };
}
const AUSGANG_FENSTER = 7;
// (Gerät) der Fuß EINER Antwort an den Macher `autor`: das Gedächtnis `alt` ({ f, …Zustand des Takts }) trägt sein Transkript; ist es
// nicht mehr jung (TAKT.jungMs), sucht `transkriptSuche` es beim Namen neu. Liest nur die Bytes ab dem Versatz → { takt, text } (text
// leer ohne neuen Ruf; „NERV …“, wenn der Takt brach oder kein Transkript den Namen trägt)
function haushaltAmFuss(autor, alt, jetzt = Date.now(), suche = transkriptSuche) {
    let f = alt && alt.f;
    try {
        // (platz6, A21; Koordinator 10.12.: platz7 hörte nach 40 eigenen Rufen bei „Ruf 104“ auf) der Takt zählt das LEBEN, nicht den
        // Namen: wer ruft, schrieb eben sein Transkript — schwieg das gemerkte TAKT.lebtMs, lebt dort ein früheres Leben desselben Namens
        if (!f || jetzt - fs.statSync(f).mtimeMs > TAKT.lebtMs) f = null;
    } catch {
        f = null;
    }
    const z = f && alt.v === TAKT.v ? alt : null; // der Schlüssel trägt die Fassung des Takts: ein Gedächtnis von vor der Stufe zählt ganz neu
    if (!f) f = (suche(autor) || {}).f;
    if (!f) return { takt: null, text: `NERV haushaltTaktHaelt: kein Transkript trägt den Namen ${autor} (Täter scripts/lib/haushalt.cjs transkriptSuche)\n` }; // prettier-ignore
    const lies = (von) => {
        const fd = fs.openSync(f, "r");
        try {
            const groesse = fs.fstatSync(fd).size;
            const n = Math.max(0, groesse - von);
            const b = Buffer.alloc(n);
            if (n) fs.readSync(fd, b, 0, n, von);
            return { b, groesse };
        } finally {
            fs.closeSync(fd);
        }
    };
    let r = lies((z && z.versatz) || 0);
    let t = haushaltTakt(z, r.b, r.groesse);
    const nerv = t.brach ? `NERV ${t.brach}\n` : "";
    if (t.neu) (r = lies(0)), (t = haushaltTakt(t.zustand, r.b, r.groesse));
    return { takt: { ...t.zustand, f }, text: nerv + (t.zeile ? t.zeile + "\n" : "") };
}
// ── DAS GESAGTE (platz6 9.12., Schlange A24: „die Antwort eines Griffs nennt nur, was sich änderte“) ── gemessen an 45 Läufen: die
// Werkbank antwortet je Lauf ≈ 31 k Tokens, 27 % davon stand wörtlich schon in einer früheren Antwort desselben Laufs (NEBEN DER TÜR
// je Ruf siebenmal, die Erklärung der Blätter, Zeilen der Selbsttests) — und jeder folgende Zug liest es neu. Band: Anthropic,
// „Writing effective tools for agents“ (2025): die knappe Antwort 72 statt 206 Tokens; EEMUA 191 (Alarm-Flut > 10 je 10 min ist ein
// Fehler der Anlage, nicht des Bedieners). Gesetz: eine Zeile ≥ 40 Zeichen, die der Lauf schon las, fällt; Absage, Fehler, Urteil und
// das Wort des Koordinators gehen IMMER durch (ein Macher, der dieselbe Absage zweimal bekommt, muss sie zweimal lesen).
// (platz7 A150) NACH und BILD gehen immer durch: der Wert des Ausdrucks und der Pfad des Bilds sind die Antwort der Studio-Runde
const GESAGT = Object.freeze({ minZeichen: 40, max: 8000, lebtMs: 8 * 3600e3, immer: /^\W{0,3}(KOORDINATOR|NERV|ABSTURZ|ZUM SCHLUSS|HALT|VERWORFEN|URTEIL|NACH |BILD |Error|✗|❌)|\bAbsage\b|verweigert|^[\w-]+( --\w+)?( \w+)?: / }); // prettier-ignore
const zeileHash = (t) => {
    let h = 2166136261; // FNV-1a 32 bit
    for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
    return (h >>> 0).toString(36);
};
// (rein) das Gesagte (Set der Hashes, wird ergänzt), ein Text aus ganzen Zeilen → { text, gesamt, behalten, aus, zeichen, brach }
function nurNeu(gesagt, text, mutante = null) {
    const Z = String(text).split("\n");
    const raus = [];
    let aus = 0, zeichen = 0, brach = null; // prettier-ignore
    for (let i = 0; i < Z.length; i++) {
        const t = Z[i].trim();
        const immer = t.length < GESAGT.minZeichen || (mutante !== "Absage fällt" && GESAGT.immer.test(t));
        const h = immer ? null : zeileHash(t);
        if (h && gesagt.has(h)) {
            (aus += 1), (zeichen += t.length);
            // DER NERV (O(1) je Zeile, auf dem Wert, der ohnehin gerechnet wird): eine Zeile des Gesetzes „immer“ fällt nie
            if (GESAGT.immer.test(t) && !brach) brach = `gesagtHaelt: eine Zeile, die immer durchgeht, fiel — „${t.slice(0, 80)}“`;
            continue;
        }
        if (h) gesagt.add(h);
        raus.push(Z[i]);
    }
    if (raus.length + aus !== Z.length && !brach) brach = `gesagtHaelt: ${raus.length} behalten + ${aus} ausgelassen ≠ ${Z.length} Zeilen`;
    return { text: raus.join("\n"), gesamt: Z.length, behalten: raus.length, aus, zeichen, brach };
}
// (Gerät) das Gedächtnis des Gesagten am Ausgang EINES Griffs: liest/schreibt `<tmp>/anazh-gesagt-<autor>.json`; `frisch` beginnt den
// Lauf (der Zug einer Zeile, `brief` ohne `--fuenf`). Gilt nur für einen Macher, der selbst ruft — nie im Kind eines Griffs (sein
// Vater liest die ganze Antwort), nie für Koordinator, Folge, Wache, Selbsttest, CI. `WERKBANK_GANZ=1` zeigt alles.
function gesagtAnlegen({ autor, cmd, frisch, aus = process.stdout, env = process.env, jetzt = Date.now() } = {}) {
    if (!autor || /^(koordinator|meister|folge|wache|unbenannt|hilfe-probe)/i.test(autor) || env.CI || env.WERKBANK_GANZ || env.WERKBANK_GESAGT) return null; // prettier-ignore
    if (["folge", "start", "erwachen", "reflex", "haushalt"].includes(cmd)) return null;
    env.WERKBANK_GESAGT = "1";
    const datei = path.join(require("os").tmpdir(), `anazh-gesagt-${String(autor).replace(/[^\w.-]/g, "_")}.json`);
    let alt = null;
    try {
        alt = JSON.parse(fs.readFileSync(datei, "utf8"));
    } catch {}
    const gesagt = new Set(!frisch && alt && jetzt - alt.seit < GESAGT.lebtMs ? alt.h : []);
    const seit = !frisch && alt && jetzt - alt.seit < GESAGT.lebtMs ? alt.seit : jetzt;
    const orig = aus.write.bind(aus);
    const st = { rest: "", aus: 0, zeichen: 0, brach: null, roh: new Set() };
    // ein Stück, dessen Zeilen alle fielen, hinterlässt keine Leerzeile (`console.log` schreibt je Zeile ein Stück)
    const durch = (s) => {
        const r = nurNeu(gesagt, s);
        (st.aus += r.aus), (st.zeichen += r.zeichen), (st.brach = st.brach || r.brach);
        return r.behalten ? r.text : null;
    };
    aus.write = (chunk, enc, cb) => {
        if (typeof chunk === "string" && st.roh.delete(chunk)) return orig(chunk, typeof enc === "function" ? enc : cb);
        const s = st.rest +(typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8"));
        const i = s.lastIndexOf("\n");
        const fertig = typeof enc === "function" ? enc : cb;
        if (i < 0) return (st.rest = s), fertig && fertig(), true;
        st.rest = s.slice(i + 1);
        const t = durch(s.slice(0, i));
        if (t == null) return fertig && fertig(), true;
        const b = /(?:^|\n)\s*BILD (\S[^\n]*\.(?:jpg|png))\s*$/.exec(t);
        st.bild = b ? b[1] : st.bild && !t.trim() ? st.bild : null; // das Bild, wenn es die zuletzt geschriebene Zeile war
        // nach dem Fuß schreibt nur noch die Uhr (EIN Schreiben, werkbank-band-einschwingen.cjs rufUhrAn): das Bild bleibt die letzte Zeile
        if (st.zuBild && !b) return orig(`${t}\nBILD ${st.zuBild}\n`, fertig);
        return orig(t + "\n", fertig);
    };
    process.on("exit", () => {
        try {
            const rest = st.rest ? durch(st.rest) || "" : "";
            const fuss = st.aus ? `· ${st.aus} Zeilen wie in diesem Lauf schon gesagt ausgelassen (≈ ${Math.round(st.zeichen / LAST.zeichenJeToken)} Tokens; WERKBANK_GANZ=1 zeigt alles)\n` : ""; // prettier-ignore
            const nerv = st.brach ? `NERV ${st.brach} (Täter scripts/lib/haushalt.cjs nurNeu, Schlange A24)\n` : "";
            // der Fuß (ankunft2, A24a): Ruf n von 100 und der Kontext gegen das Soll, je neuem Ruf einmal; reißt er, steht der Bruch
            let takt = null, fussH = ""; // prettier-ignore
            try {
                ({ takt, text: fussH } = haushaltAmFuss(autor, !frisch && alt ? alt.takt : null, jetzt));
            } catch (e) {
                fussH = `NERV haushaltTaktHaelt: ${String((e && e.message) || e).slice(0, 120)} (Täter scripts/lib/haushalt.cjs haushaltAmFuss)\n`;
            }
            // (ankunft2, A24a Lauf 2) im Faden der Hand (raum-halter.cjs handStandFaden) trägt der Strom keine fd: fd 1 war die Konsole des
            // Wächters, der Fuß erreichte keinen Macher (0 von 12 Hand-Antworten trugen ihn) — dort schreibt der Strom selbst
            // (werkzeug2, A68) ab der Zwischenpräsentation trägt jede Antwort, was `lande` aus diesem Baum jetzt verlangte — dieselbe
            // Rechnung wie die Wand (`landungFehltJetzt`, werkbank-lande-befehl.cjs); außerhalb der Werkbank lebt der Name nicht
            let fehlt = "";
            const N = require("./werkbank-namen.cjs");
            if (takt && /^[ERK]$/.test(takt.stufe || "") && typeof N.landungFehltJetzt === "function") {
                try {
                    const z = N.landungFehltJetzt(autor, jetzt);
                    fehlt = z ? z + "\n" : "";
                } catch (e) {
                    fehlt = `NERV landungFehltJetzt: ${String((e && e.message) || e).split("\n")[0].slice(0, 160)} (Täter scripts/lib/werkbank-lande-befehl.cjs landungFehltJetzt)\n`; // prettier-ignore
                }
            }
            // (platz7 A150) die Zeile HAUSHALT fällt aus der Antwort an den Macher (der Zähler bleibt im Gedächtnis `takt`, das Journal liest
            // ihn); nur ihr Nerv spricht · war das Bild die letzte Zeile des Griffs, bleibt es die letzte der Antwort
            const fussN = /^koord/i.test(String(autor)) ? fussH : fussH.split("\n").filter((z) => /^NERV /.test(z)).map((z) => z + "\n").join(""); // prettier-ignore
            const vorBild = (rest ? rest + "\n" : "") + nerv + fuss + fehlt + fussN;
            const t = vorBild + (vorBild && st.bild && !rest ? `BILD ${st.bild}\n` : "");
            st.zuBild = !rest && st.bild;
            if (t) aus.fd != null || require("worker_threads").isMainThread ? fs.writeSync(aus.fd != null ? aus.fd : 1, t) : orig(t);
            fs.writeFileSync(datei, JSON.stringify({ seit, h: [...gesagt].slice(-GESAGT.max), ...(takt ? { takt } : {}) }));
        } catch {}
    });
    // EIN BLOCK ALS EINHEIT (Koordinator 9.12., Tor 1 A24: „die Wunden vorn sind sein Wunsch … sie fallen nie still, sie stehen EINMAL,
    // wenn sie sich ändern, danach eine Zeile ‚n Wunden unverändert‘“): ändert sich eine Zeile, steht der ganze Block an der Linie vorbei
    gesagtJetzt = {
        block: (kopf, zeilen) => {
            const h = zeileHash("BLOCK\n" + zeilen.join("\n"));
            if (gesagt.has(h)) return false;
            gesagt.add(h);
            for (const z of zeilen) if (z.trim().length >= GESAGT.minZeichen) gesagt.add(zeileHash(z.trim()));
            // (platz8, A134) durch den Strom, an der Prüfung vorbei: hält ein Kopf seine Zeilen hinter einer Absage (welt-boot.cjs
            // `kopfHalten`), hält er auch den Block — `orig` schrieb an ihm vorbei, die Wunden standen vor der Absage
            const t = [kopf, ...zeilen].join("\n") + "\n";
            st.roh.add(t);
            aus.write(t);
            return true;
        },
    };
    return { datei, gesagt, st };
}
let gesagtJetzt = null;
// (Gerät) ein Block (Kopf + Zeilen), der nur ganz oder als „unverändert“ steht; der Kopf zählt nicht zum Vergleich →
// true (gedruckt) · false (wie schon gesagt) · null (kein Gedächtnis: der Rufer druckt selbst)
const gesagtBlock = (kopf, zeilen) => (gesagtJetzt ? gesagtJetzt.block(kopf, zeilen) : null);
const kTok = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} M` : `${Math.round(n / 1000)} k`).replace(".", ",");
// die Zeile des Kontexts EINES Machers (rein; der Brief des Koordinators): Rufe · Kontext bei Ruf 40 und 80 gegen das Soll der Zeile A24 ·
// die zwei Griffe, die am meisten wuchsen · (platz5, A24a) der Sockel (Kontext beim ersten Ruf: System, Werkzeug-Satz, champion.md,
// CLAUDE.md) zahlt jeden Ruf — Anthropic 2025 (Advanced tool use): Werkzeug-Definitionen 55 k Tokens, ohne sie 85 % weniger; Soll ≤ 36 k
const LAST_SOLL = Object.freeze({ k1: 36e3, k40: 110e3, k80: 150e3, rufe: 100 });
// DER NERV DES WERKZEUG-SATZES (rein, O(Arten)): griff ein Macher Bash, Monitor oder TaskStop, trägt der Sockel sie wieder (der Satz
// in .claude/agents/champion.md `tools:` nennt sie nicht, A24a) → „ · NERV werkzeugSatz: …“ | ""
const AUSSER_SATZ = ["Bash", "Monitor", "TaskStop"];
const werkzeugSatzBruch = (L) => {
    const g = (L.griffe || []).map(([a]) => a).filter((a) => AUSSER_SATZ.includes(a));
    return g.length ? ` · NERV werkzeugSatz: ${g.join(", ")} im Lauf (Täter .claude/agents/champion.md tools:)` : "";
};
// DIE DECKE DES KONTEXTS (platz5, A24a): der Kopf des champion verdichtet bei `autoCompactWindow` (Anthropic 2025, Context management:
// 84 % weniger Tokens in 100 Zügen; Claude Code Subagents: Fenster ≥ 100 000) — die EINE Quelle ist die Zeile im Kopf, hier nur gelesen.
// Nerv (rein, O(1) auf Spitze und Verdichtungen, die kontextLast ohnehin rechnet): stand der Lauf über Decke + eine Werkzeug-Antwort
// (25 k, LAST) und verdichtete nie, trug sein Kopf die Decke nicht → „ · NERV kontextDecke: …“ | ""
const deckeAusKopf = (text) => Number((/^autoCompactWindow:\s*(\d+)/m.exec(text || "") || [])[1]) || null;
let deckeGelesen;
const decke = () => {
    if (deckeGelesen === undefined)
        try {
            deckeGelesen = deckeAusKopf(fs.readFileSync(path.join(__dirname, "..", "..", ".claude", "agents", "champion.md"), "utf8"));
        } catch {
            deckeGelesen = null;
        }
    return deckeGelesen;
};
const kontextDeckeBruch = (L, D = decke()) =>
    L.verdichtet || !L.spitze || L.spitze <= (D || 0) + 25e3
        ? ""
        : ` · NERV kontextDecke: Spitze ${kTok(L.spitze)} ohne Verdichtung, Decke ${D ? kTok(D) : "fehlt"} (Täter .claude/agents/champion.md autoCompactWindow)`; // prettier-ignore
function lastZeile(name, L) {
    if (!L || !L.rufe) return `${name} ohne Rufe`;
    const k = (v, s) => (v == null ? "–" : `${kTok(v)}${v > s ? " ROT" : ""}`);
    const sum = L.griffe.reduce((a, [, e]) => a + e.wuchs, 0) || 1;
    return `${name} Rufe ${L.rufe}${L.rufe > LAST_SOLL.rufe ? " ROT" : ""} · Sockel ${k(L.k1, LAST_SOLL.k1)} · Ruf 40 ${k(L.k40, LAST_SOLL.k40)} · Ruf 80 ${k(L.k80, LAST_SOLL.k80)} · wuchs am meisten ${L.griffe.slice(0, 3).map(([g, e]) => `${g} ${Math.round((100 * e.wuchs) / sum)} %`).join(", ")}${L.brach ? ` · NERV ${L.brach} (Täter scripts/lib/haushalt.cjs kontextLast)` : ""}${L.verdichtet ? ` · verdichtet ${L.verdichtet}` : ""}${werkzeugSatzBruch(L)}${kontextDeckeBruch(L)}`; // prettier-ignore
}
const minText = (ms) => `${Math.round(ms / 60000)} min`;
const teuerste = (M, f = (n) => `×${n}`) => [...M].sort((a, b) => b[1] - a[1]).slice(0, JOURNAL.teuerste).map(([k, n]) => `${k} ${f(n)}`); // prettier-ignore
// die Zeile EINER Stufe (rein): Dauer · Züge · Tokens · Kontext je Zug · die drei teuersten Dinge beim Namen
function journalZeile(s) {
    const K = s.steht;
    const steht = K ? ` · der Kontext steht aus: Sockel ${kTok(K.sockel)} (Brief ${kTok(K.brief)}, System + champion.md + CLAUDE.md ${kTok(Math.max(0, K.sockel - K.brief))})${K.n ? ` · ${K.n} Antworten der Werkzeuge ${kTok(K.summe)}` : ""}${K.gross.length ? ", die größten " + K.gross.map(([k, n]) => `${k} ${kTok(n)}`).join(", ") : ""}` : ""; // prettier-ignore
    const dinge = [...teuerste(s.lesen).map((x) => "gelesen " + x), ...teuerste(s.griffe).map((x) => "werkbank " + x), ...teuerste(s.warten, (ms) => `${Math.round(ms / 1000)} s gewartet`)].slice(0, 2 * JOURNAL.teuerste); // prettier-ignore
    return `${s.b} ${minText(s.bis - s.von)} · ${s.zuege} Züge · aus ${kTok(s.aus)} · Cache gelesen ${kTok(s.cr)} · geschrieben ${kTok(s.cw)} · ${usdText(s.usd)} · Kontext je Zug ${kTok(s.kontext)}${schaleText(s.schale)}${dinge.length ? " · " + dinge.join(" · ") : ""}${steht}`; // prettier-ignore
}
// der Lauf EINES Machers in einer Zeile (rein; `haushalt journal`): je Stufe Minuten · Züge · Dollar, dazu was er bis zum ersten `schritt I` las
function journalKurz(S) {
    const st = S.map((s) => `${s.b} ${minText(s.bis - s.von)} ${s.zuege} Z ${usdText(s.usd)}`).join(" · ");
    const v = S.vorI;
    const B = S.find((s) => s.b === "Brief");
    const vor = B ? [...teuerste(B.lesen).map((x) => "gelesen " + x), ...teuerste(B.griffe).map((x) => "werkbank " + x)].join(", ") : "";
    return `${st}${vor ? ` · im Brief ${vor}` : ""}${v ? ` · bis zum ersten \`schritt I\`: ${v.zuege} Züge · ${v.rufe} Rufe · ${kTok(v.tok)} Tokens · ${minText(v.ms)} · ${usdText(v.usd)}` : " · kein `schritt I`"}`; // prettier-ignore
}
// die Schale der Rufe (rein): „ · Bash 12 Rufe 166 s (Mittel 13,8 s) · PowerShell 30 Rufe 42 s (Mittel 1,4 s)“, leer ohne Rufe
const sMittel = (ms, n) => `${(ms / n / 1000).toFixed(1).replace(".", ",")} s`;
function schaleText(sc) {
    if (!sc || !(sc.bash + sc.ps)) return "";
    return [sc.bash ? ` · Bash ${sc.bash} Rufe ${Math.round(sc.bashMs / 1000)} s (Mittel ${sMittel(sc.bashMs, sc.bash)})` : " · Bash 0 Rufe", sc.ps ? ` · PowerShell ${sc.ps} Rufe ${Math.round(sc.psMs / 1000)} s (Mittel ${sMittel(sc.psMs, sc.ps)})` : "", sc.hand ? ` · davon Hand ${sc.hand}` : ""].join(""); // prettier-ignore
}
// DAS TRANSKRIPT EINES MACHERS BEIM NAMEN (die EINE Suche; dieselbe Zuordnung wie der Leser des Haushalts: die Beschreibung seines Rufs,
// `haushaltName`). Zuerst der Ordner der Sitzung des Rufers (`CLAUDE_CODE_SESSION_ID`: ein Macher ist ein Unter-Agent dieser Sitzung,
// ≈ 180 Dateien), sonst alle Projekte — beide Wege lesen nur Zeitstempel und öffnen die Beschreibungen vom jüngsten her, bis eine den Namen
// trägt (platz6 9.12., Schlange A21: bis hier las jeder `schritt` alle 4 474 Beschreibungen der Radeon, 1,0–1,3 s je Griff, und die Zahl
// wuchs mit jedem Tag). → { f, ms } | null
const TRANSKRIPT = Object.freeze({ lebenMs: 24 * 3600e3 }); // das längste Leben eines Agenten, für das ein Ordner noch zählt
function transkriptSuche(autor, { sitzung = process.env.CLAUDE_CODE_SESSION_ID, wurzel = path.join(require("os").homedir(), ".claude", "projects"), fensterMs = Infinity, jetzt = Date.now() } = {}) { // prettier-ignore
    // (platz7, A21) `autor` als Liste: EIN Gang für alle Namen → Map name → { f, ms, gelesen } (der Brief fragte je Macher einzeln, 0,5 s im Faden)
    if (Array.isArray(autor)) {
        const offen = new Set(autor.map((a) => String(a || "").toLowerCase()).filter(Boolean));
        return offen.size ? transkriptGang(offen, new Map(), { sitzung, wurzel, fensterMs, jetzt }) : new Map();
    }
    const soll = String(autor || "").toLowerCase();
    if (!soll) return null;
    const karte = transkriptGang(new Set([soll]), new Map(), { sitzung, wurzel, fensterMs, jetzt });
    return karte.get(soll) || null;
}
// der Gang über die Transkripte: zuerst die eigene Sitzung (`sitzung`), sonst alle frischen Ordner; je Name in `offen` die jüngste Datei,
// deren .meta.json ihn trägt — gefundene Namen fallen aus `offen`, der Gang endet, wenn keiner mehr offen ist
function transkriptGang(offen, karte, { sitzung, wurzel, fensterMs, jetzt }) {
    const ls = (d) => { try { return fs.readdirSync(d); } catch { return []; } }; // prettier-ignore
    const projekte = ls(wurzel);
    let gelesen = 0;
    const jungZuerst = (ordner) => {
        const a = [];
        for (const S of ordner)
            for (const x of ls(S))
                if (x.endsWith(".jsonl"))
                    try {
                        const f = path.join(S, x);
                        const ms = fs.statSync(f).mtimeMs;
                        if (jetzt - ms <= fensterMs) a.push({ f, ms });
                    } catch {}
        for (const x of a.sort((p, q) => q.ms - p.ms))
            try {
                gelesen++;
                const n = auftragName(x.f) || haushaltName(JSON.parse(fs.readFileSync(x.f.replace(/\.jsonl$/, ".meta.json"), "utf8")).description, "").toLowerCase(); // prettier-ignore
                if (offen.has(n)) {
                    offen.delete(n);
                    karte.set(n, { ...x, gelesen });
                    if (!offen.size) return;
                }
            } catch {}
    };
    if (sitzung && /^[\w-]{8,80}$/.test(sitzung)) jungZuerst(projekte.map((p) => path.join(wurzel, p, sitzung, "subagents")));
    // über alle Projekte mit Fenster: ein Ordner, in dem seit Fenster + einem Agenten-Leben (TRANSKRIPT.lebenMs) keine Datei entstand,
    // trägt kein Transkript, das im Fenster schrieb — er fällt mit EINEM stat statt mit einem je Datei
    const frisch = (S) => fensterMs === Infinity || (() => { try { return jetzt - fs.statSync(S).mtimeMs <= fensterMs + TRANSKRIPT.lebenMs; } catch { return false; } })(); // prettier-ignore
    if (offen.size) jungZuerst(projekte.flatMap((p) => ls(path.join(wurzel, p)).map((s) => path.join(wurzel, p, s, "subagents"))).filter(frisch)); // prettier-ignore
    return karte;
}
// → der Pfad der jüngsten Datei oder null
const transkriptVon = (autor, wurzel, o = {}) => (transkriptSuche(autor, { ...o, ...(wurzel ? { wurzel } : {}) }) || {}).f || null;
// die Journale der jüngsten Macher dieses Geräts (der Leser des Koordinators): je Transkript mit Namen und Ziffer, die jüngsten `n`
// → [{ name, ms, stufen }]
// (platz7 A150) `o.schmal`: DAS JOURNAL, DAS `journalNach`/`kopfDesLaufs` LESEN, ALS GEDÄCHTNIS AUF DER PLATTE (Schlüssel Pfad · mtime ·
// Größe — er trägt jede Eingabe, die Datei ist wegwerfbar und nie falsch): ein beendeter Lauf wird einmal gelesen, nie wieder — bis hier
// las jede Mappe und jedes Urteil von `lande` 40 ganze Transkripte und den Kopf jedes Transkripts des Geräts neu (20 s von 25 s)
const JOURNAL_SCHMAL = Object.freeze({ datei: path.join(require("os").tmpdir(), "anazh-journal-schmal-v1.json") });
const schmalAus = (stufen) => Object.assign((stufen || []).map((s) => ({ von: s.von, schale: s.schale ? { bash: s.schale.bash || 0 } : null })), stufen && stufen.lauf ? { lauf: { ...stufen.lauf } } : {}); // prettier-ignore
const schmalZurueck = (x) => ({ ...x, stufen: Object.assign(x.stufen.slice(), x.lauf ? { lauf: x.lauf } : {}) });
function journaleJuengste(n = 6, wurzel = path.join(require("os").homedir(), ".claude", "projects"), o = {}) {
    const alle = [];
    const ged = (() => { if (!o.schmal) return null; try { return JSON.parse(fs.readFileSync(o.memo || JOURNAL_SCHMAL.datei, "utf8")); } catch { return { namen: {}, j: {} }; } })(); // prettier-ignore
    if (ged) {
        for (const p of fs.existsSync(wurzel) ? fs.readdirSync(wurzel) : [])
            for (const s of (() => { try { return fs.readdirSync(path.join(wurzel, p)); } catch { return []; } })()) { // prettier-ignore
                const S = path.join(wurzel, p, s, "subagents");
                let a = [];
                try {
                    a = fs.readdirSync(S).filter((x) => x.endsWith(".jsonl"));
                } catch {
                    continue;
                }
                for (const x of a)
                    try {
                        const f = path.join(S, x), st = fs.statSync(f); // prettier-ignore
                        alle.push({ f, ms: st.mtimeMs, size: st.size });
                    } catch {}
            }
        // jung zuerst: der Name nur, bis n benannte Läufe stehen (der Kopf einer Datei ändert sich nie, sein Name steht im Gedächtnis)
        const raus = [], namen = {}, j = {}; // prettier-ignore
        for (const x of alle.sort((a, b) => b.ms - a.ms)) {
            if (raus.length >= n) break;
            let name = ged.namen[x.f];
            if (name === undefined)
                try {
                    name = auftragName(x.f) || haushaltName(JSON.parse(fs.readFileSync(x.f.replace(/\.jsonl$/, ".meta.json"), "utf8")).description, ""); // prettier-ignore
                } catch {
                    name = "";
                }
            // gemerkt nur, was der Kopf entschied (eine noch unvollständige erste Zeile entscheidet nichts, `auftragName`)
            if (ged.namen[x.f] !== undefined || auftragNamen.has(x.f)) namen[x.f] = name;
            if (!(/\d$/.test(name) && !/^agent-/.test(name))) continue;
            const k = `${x.ms} ${x.size}`;
            let r = ged.j[x.f] && ged.j[x.f].k === k ? ged.j[x.f] : null;
            if (!r) {
                const z = fs.readFileSync(x.f, "utf8").split("\n");
                const st = schmalAus(journalAus(z)), l = kontextLast(z); // prettier-ignore
                r = { k, stufen: [...st], lauf: st.lauf || null, last: l ? { rufe: l.rufe, k40: l.k40, k80: l.k80 } : null, ausgang: laufAusgang(z) }; // prettier-ignore
            }
            j[x.f] = r;
            raus.push(schmalZurueck({ name, ms: x.ms, ...r }));
        }
        try {
            fs.writeFileSync(o.memo || JOURNAL_SCHMAL.datei, JSON.stringify({ namen, j }));
        } catch {}
        return raus;
    }
    for (const p of fs.existsSync(wurzel) ? fs.readdirSync(wurzel) : [])
        for (const s of (() => { try { return fs.readdirSync(path.join(wurzel, p)); } catch { return []; } })()) { // prettier-ignore
            const S = path.join(wurzel, p, s, "subagents");
            let a = [];
            try {
                a = fs.readdirSync(S).filter((x) => x.endsWith(".meta.json"));
            } catch {
                continue;
            }
            for (const x of a)
                try {
                    const f = path.join(S, x.replace(/\.meta\.json$/, ".jsonl"));
                    const name = auftragName(f) || haushaltName(JSON.parse(fs.readFileSync(path.join(S, x), "utf8")).description, "");
                    if (/\d$/.test(name) && !/^agent-/.test(name)) alle.push({ name, f, ms: fs.statSync(f).mtimeMs });
                } catch {}
        }
    return alle.sort((a, b) => b.ms - a.ms).slice(0, n).map((x) => {
        const z = fs.readFileSync(x.f, "utf8").split("\n");
        return { name: x.name, ms: x.ms, stufen: journalAus(z), last: kontextLast(z), ausgang: laufAusgang(z) };
    });
}
// (werkzeug2, A45) DER AUSGANG EINES LAUFS (rein, eine Zeile von hinten): die letzte Antwort von `lande` im Transkript entscheidet —
// „gelandet“ (der Schub auf welt), „paar“ (HALT, dem Schluss der Zeile fehlt das Paar), „halt“ (HALT aus anderem Grund), sonst null
// Fleming & DeMets 1996: der Endpunkt (gelandet?) zählt, nicht das Surrogat (ein grünes Blatt) — CAST: Surrogat gut, Tod 4,5 % ↔ 1,2 %
// (platz2, A68) DIE ANTWORT VON LANDE, NIE JEDE ANTWORT: nur ein tool_result, dessen Ruf `lande` rief, urteilt — „verworfen“ (NICHT BESSER),
// „wand“ (DIE WAND DES BILDS), paar/halt, „gelandet“ (der Schub oder die Buchung der Schlange: der A70-Lauf landete 6a48489c61, seine
// Antwort trug nur „LANDE · SCHLANGE …“ / „LANDE · BUCHUNG HEUTE“, der Stand hieß ihn „offen“ — 7 von 7 beendete Läufe hießen so), sonst
// „rot“. Die Verweigerung steht vor dem Erfolg: dieselbe Antwort druckt die Schlange vor der Wand. Mutante „Stand“ (bis hier: jede
// Antwort, nur der Kopf-Text, keine Klasse verworfen/wand).
const AUSGANG_LANDE = /Kopf\/Köpfe auf welt, Kopf [0-9a-f]{6}|LANDE · (?:SCHLANGE \S+: S-|BUCHUNG HEUTE)/;
const AUSGANG_HALT = /ZUM SCHLUSS DER ZEILE FEHLT \(HALT\):(.{0,400})/;
const AUSGANG_NEIN = /lande verweigert — NICHT BESSER/;
const AUSGANG_WAND = /DIE WAND DES BILDS \(\d+ von \d+/;
// (platz8 A134; FUND dbbb1da7d3: platz8 hielt 00:03 an „dein Betreff nennt keine Zahl“ — `schritt.cjs urteilDerTuer` —, die Zeile
// „Landungen, die an einem fehlenden Blatt fielen“ zählte es 0 -> 1 und verwarf) DAS HALT NENNT SEINE ART: „zahl“ (der Betreff trägt die EINE
// Zahl nicht), „tuer“ (die Tür schweigt), „paar“, sonst „halt“ — ein Blatt verlangt nur das letzte. Ein Zeuge misst, was sein Name sagt
// (champion.md: „misst der Nerv etwas anderes, als sein Name sagt“). Mutante „jedes HALT ein Blatt“ (der Stand bis hier)
const haltArt = (t, mutante = null) => (/Paar/.test(t) ? "paar" : mutante === "jedes HALT ein Blatt" ? "halt" : /Betreff nennt keine Zahl/.test(t) ? "zahl" : /antwortet nicht/.test(t) ? "tuer" : "halt"); // prettier-ignore
function laufAusgang(z, mutante = null) {
    const L = new Set(); // die Kennungen der Rufe, die `lande` riefen
    for (const s of z || [])
        if (s && s.indexOf('"tool_use"') >= 0 && LANDE_RE.test(s))
            try {
                for (const c of (JSON.parse(s).message || {}).content || []) if (c && c.type === "tool_use" && LANDE_RE.test(String((c.input && c.input.command) || ""))) L.add(c.id); // prettier-ignore
            } catch {}
    for (let i = (z || []).length - 1; i >= 0; i--) {
        const s = z[i];
        if (!s || s.indexOf('"tool_result"') < 0) continue;
        if (mutante === "Stand") {
            if (/Kopf\/Köpfe auf welt, Kopf [0-9a-f]{6}/.test(s)) return "gelandet";
            const h = AUSGANG_HALT.exec(s);
            if (h) return /Paar/.test(h[1]) ? "paar" : "halt";
            continue;
        }
        const id = /"tool_use_id":"([^"]+)"/.exec(s);
        if (!id || !L.has(id[1])) continue;
        if (AUSGANG_NEIN.test(s)) return "verworfen";
        if (AUSGANG_WAND.test(s)) return "wand";
        const h = AUSGANG_HALT.exec(s);
        if (h) return haltArt(h[1], mutante);
        return AUSGANG_LANDE.test(s) ? "gelandet" : "rot";
    }
    return null;
}
// die Summe über Macher (rein): Anteil je Stufe an Minuten und Dollar, die längsten Wartezeiten beim Namen
// der Blick EINES Laufs (A55) → „w1 4 Rufe · 1 Blick (25 %) · erstes eigenes Bild Ruf 3 · Werk 0 : Papier 2“
function blickText(name, L) {
    const pct = Math.round((100 * L.blicke) / (L.rufe || 1));
    return `${name} ${L.rufe} Rufe · ${L.blicke} ${L.blicke === 1 ? "Blick" : "Blicke"} (${pct} %) · erstes eigenes Bild ${L.erstesBild ? `Ruf ${L.erstesBild}` : L.verwehrt ? `VERWEHRT an Tür ${L.verwehrt.tuer} nach ${L.versuche} ${L.versuche === 1 ? "Versuch" : "Versuchen"} („${L.verwehrt.grund}“)` : "keins, kein Versuch"} · Werk ${L.werk} : Papier ${L.papier}${L.verfahren != null ? ` · Rufe Verfahren ${L.verfahren} · erster Code-Edit Ruf ${L.erstWerk || "–"} · Code-Edits + Bild ${L.werkBild} %` : ""}`; // prettier-ignore
}
function journalSumme(J) {
    const je = new Map(), warten = new Map(); // prettier-ignore
    let ms = 0, usd = 0; // prettier-ignore
    const sc = { mitHand: new Set() };
    for (const m of J)
        for (const s of m.stufen) {
            const e = je.get(s.b) || { ms: 0, usd: 0 };
            (e.ms += s.bis - s.von), (e.usd += s.usd), je.set(s.b, e), (ms += s.bis - s.von), (usd += s.usd);
            for (const [k, v] of s.warten) warten.set(`${k} (${m.name})`, (warten.get(`${k} (${m.name})`) || 0) + v);
            if (s.schale && s.schale.hand) sc.mitHand.add(m.name);
        }
    const anteil = ["Brief", ..."IPERKA"].filter((b) => je.has(b)).map((b) => `${b} ${Math.round((100 * je.get(b).ms) / (ms || 1))} % Zeit · ${Math.round((100 * je.get(b).usd) / (usd || 1))} % Kosten`); // prettier-ignore
    // die Schale fiel aus der Summe (A55: Bash 0 Rufe in 6 Läufen, das Soll von A21 hält; die Stufen-Zeile zählt sie weiter); an ihrem
    // Platz der Blick je Macher (arXiv 2611.24073: Sieger 8–11 % Blicke) und die Läufe, denen die Rufe ausgingen, ohne zu landen
    const blicke = J.filter((m) => m.stufen && m.stufen.lauf).map((m) => blickText(m.name, m.stufen.lauf)).join(" | ");
    const aufgebraucht = J.filter((m) => m.last && m.last.rufe > LAST_SOLL.rufe && m.ausgang !== "gelandet").map((m) => m.name); // prettier-ignore
    const hand = `die Hand nutzten ${sc.mitHand.size} von ${J.length} Machern${sc.mitHand.size ? ` (${[...sc.mitHand].join(" · ")})` : ""}`;
    const L = J.filter((m) => m.stufen && m.stufen.lauf).map((m) => [m.name, m.stufen.lauf]);
    const ohneVersuch = L.filter(([, l]) => !l.erstesBild && !l.versuche).map(([n]) => n);
    const verwehrt = L.filter(([, l]) => l.verwehrt).map(([n, l]) => `${n} an Tür ${l.verwehrt.tuer}`);
    return { anteil, usd, ms, blicke, aufgebraucht, hand, ohneVersuch, verwehrt, warten: [...warten].sort((a, b) => b[1] - a[1]).slice(0, JOURNAL.teuerste).map(([k, v]) => `${k} ${Math.round(v / 1000)} s`) }; // prettier-ignore
}
// das Journal eines Machers (Gerät): → { datei, stufen } | { fehlt }
function journalVon(autor, wurzel) {
    const f = transkriptVon(autor, wurzel);
    if (!f) return { fehlt: `kein Transkript trägt den Namen ${autor} (die Beschreibung des Rufs, wie der Haushalt sie liest)` };
    return { datei: f, stufen: journalAus(fs.readFileSync(f, "utf8").split("\n")) };
}
// das Fenster (rein): mit Eichung { reset } das 5-h-Fenster bis zum Reset — danach das nächste ab der ersten Antwort nach ihm; ohne
// Eichung dieselbe Kette über alle Antworten. `ts` die Zeiten der Antworten (sortiert). → { beginn, ende, quelle } oder null (ruht)
// DAS WOCHEN-FENSTER (dienst 1, 7.12.; Koordinator 03:26: das neue Konto zeigt nur ein Wochen-Fenster, 0 %, Reset 12.12. 22:00 — „haushalt
// eiche 0 22:00“ warf, jeder Brief rechnete „Platz 0“ aus der Eichung des alten Kontos): die Eichung trägt ihr Fenster (`fensterMs`) und
// ihren Anker (`beginn`: im Wochen-Fenster der Augenblick der Eichung, an dem die App `prozent` zeigte) — gezählt wird ab dem Anker, nie
// eine Woche Transkripte (an der Radeon 3 185 MB je Woche gegen 847 MB je Tag, gemessen 7.12.)
const eicheAnker = (e) => (e && Number.isFinite(e.beginn) ? e.beginn : e && Number.isFinite(e.reset) ? e.reset - (e.fensterMs || HAUSHALT.fensterMs) : null);
const eicheWoche = (e) => !!e && (e.fensterMs || 0) > HAUSHALT.fensterMs;
function haushaltFenster(ts, jetzt, eiche) {
    const F = HAUSHALT.fensterMs;
    let ende = eiche && Number.isFinite(eiche.reset) ? eiche.reset : -Infinity;
    if (jetzt < ende) return { beginn: eicheAnker(eiche), ende, quelle: eicheWoche(eiche) ? "woche" : "eiche" };
    let beginn = null;
    for (const t of ts) {
        if (t < ende) continue;
        beginn = t;
        ende = beginn + F;
    }
    return beginn !== null && jetzt < ende ? { beginn, ende, quelle: eiche ? "eiche+block" : "block" } : null;
}
// die Falte (rein): Antworten je Name → der Haushalt des Geräts im Fenster
//   { fenster, usd, usdH, je: [{ name, modell, usd, usdH, aus, antworten, lebt }], modell: { m: usd }, laufend, macherH, ohnePreis }
function haushaltFalte(je, jetzt, eiche) {
    const alle = [];
    for (const L of je.values()) for (const r of L) alle.push(r.ts);
    alle.sort((a, b) => a - b);
    const fenster = haushaltFenster(alle, jetzt, eiche);
    const o = { fenster, usd: 0, usdH: 0, je: [], modell: {}, laufend: 0, macherH: null, ohnePreis: 0 };
    const macherH = [];
    for (const [name, L] of je) {
        const im = fenster ? L.filter((r) => r.ts >= fenster.beginn && r.ts < fenster.ende) : [];
        if (!im.length) continue;
        // DER BEENDETE MACHER LÄUFT NICHT (fluss 33; Koordinator 6.12. 13:14: studio1 und takt6 zählten nach ihrem Ende als laufend, der
        // Brief nannte 4/4 und Platz 0, es liefen 3): seine letzte Antwort endet den Zug (`stop_reason` „end_turn“ — Anthropic Messages API,
        // „the model reached a natural stopping point“); ein laufender wartet auf ein Werkzeug („tool_use“) oder schreibt noch
        const letzt = im[im.length - 1];
        const z = { name, modell: letzt.model, usd: 0, usdH: 0, aus: 0, antworten: im.length, lebt: jetzt - letzt.ts < HAUSHALT.lebtMs && (name === "koordinator" || letzt.stop !== "end_turn") }; // prettier-ignore
        for (const r of im) {
            if (r.usd === null) o.ohnePreis++;
            const u = r.usd || 0;
            z.usd += u;
            z.aus += r.aus;
            if (jetzt - r.ts < HAUSHALT.stundeMs) z.usdH += u;
            o.modell[r.model] = (o.modell[r.model] || 0) + u;
        }
        // was ein Macher im Mittel je Stunde kostet: die USD aller Macher (≥ 15 min Spanne, nicht der Koordinator) über die Summe ihrer
        // Spannen — gepoolt, nicht der Median der Raten (fluss 27: der Median gab einem 15-min-Macher dasselbe Gewicht wie einem über
        // 3 h und sprang mit jedem Ein- und Austritt, 12,4 → 4,14 $/h binnen einer Stunde)
        const span = im[im.length - 1].ts - im[0].ts;
        if (name !== "koordinator" && span >= HAUSHALT.macherMinMs) macherH.push([z.usd, span]);
        o.usd += z.usd;
        o.usdH += z.usdH;
        if (z.lebt && name !== "koordinator") o.laufend++;
        o.je.push(z);
    }
    o.je.sort((a, b) => b.usd - a.usd);
    const spanne = macherH.reduce((s, [, t]) => s + t, 0);
    o.macherH = spanne > 0 ? (macherH.reduce((s, [u]) => s + u, 0) / spanne) * HAUSHALT.stundeMs : null;
    return o;
}
// DIE RECHNUNG FÜR DEN BRIEF (rein): Geräte { geraet: haushalt } (das eigene und die gehörten), die Eichung → Anteile, Prozent, Rest
// und Platz für n Macher an `ich` bis zum Reset — oder der Grund, warum die Zahl fehlt
function haushaltRechnung(geraete, ich, eiche, jetzt) {
    const g = Object.entries(geraete).filter(([, H]) => H && Number.isFinite(H.usd));
    const summe = g.reduce((s, [, H]) => s + H.usd, 0);
    const anteil = Object.fromEntries(g.map(([n, H]) => [n, summe > 0 ? H.usd / summe : null]));
    const H = geraete[ich] || null;
    const jeProzent = eicheJeProzent(eiche);
    const p0 = eicheWoche(eiche) && !(eiche.reset <= jetzt) ? eiche.prozent || 0 : 0; // die Woche zählt ab ihrem Anker weiter
    const prozent = jeProzent ? p0 + summe / jeProzent : null;
    // das Blatt des Wächters trägt das Fenster flach (beginn · ende, `werkHaushaltStand`), die Falte als `fenster` — bis fluss 27 las die
    // Rechnung nur `fenster` und der Brief zeigte „Rest — h · Platz —“ trotz Eichung
    const ende = H ? (H.fenster ? H.fenster.ende : Number.isFinite(H.ende) ? H.ende : null) : null;
    const restH = ende ? Math.max(0, (ende - jetzt) / HAUSHALT.stundeMs) : null;
    // DAS ABGELAUFENE FENSTER (takt 10; Koordinator 6.12. 17:42: nach dem Reset 17:40 rechnete das Blatt weiter mit 12:40–17:40): ein
    // Fenster, dessen Ende vorbei ist, trägt keinen Geld-Platz — es heißt abgelaufen, bis das nächste Blatt das neue Fenster nennt
    const abgelaufen = ende != null && ende <= jetzt ? ende : null;
    let platzGeld = null;
    const soll = haushaltSoll(geraete, ich);
    if (jeProzent && H && H.macherH && restH && !abgelaufen) {
        const teil = (100 - p0) * jeProzent * soll.anteil;
        const rest = Math.max(0, teil - H.usd);
        platzGeld = Math.max(0, Math.floor(rest / (H.macherH * restH)) - H.laufend);
    }
    // DER DECKEL DES GERÄTS (fluss 31; Schöpfer 6.12. 11:33: „wir reduzieren die max arbeiter auf 4 bei der radeon, 3 omen und 2
    // gtx1050, bis wir richtig stabil und robust unser vorgehen gefestigt, effizienz gemessen und über einige zeit bewiesen“): je Gerät
    // EINE Zahl (`DECKEL`, die Tafel im Baum — werk 18); Platz = min(Geld-Platz, Deckel − laufende Macher) —
    // gezählt werden Macher (Transkripte, die in HAUSHALT.lebtMs antworteten, ohne den Koordinator), nie Bäume
    const deckel = H && Number.isInteger(H.deckel) && H.deckel >= 0 ? H.deckel : null;
    const platzDeckel = deckel != null ? Math.max(0, deckel - (H.laufend || 0)) : null;
    const platz = platzGeld != null && platzDeckel != null ? Math.min(platzGeld, platzDeckel) : (platzGeld ?? platzDeckel);
    return { summe, anteil, prozent, jeProzent, restH, abgelaufen, platz, platzGeld, deckel, platzDeckel, soll };
}
// „USD je Prozent“ der Eichung (rein): die gemessene Zahl des Kontos (`jeProzent`, sie gilt über den Reset hinaus — der Preis eines
// Prozents ist eine Eigenschaft des Plans, nicht des Fensters), sonst aus Summe und Prozent; 0 % trägt nie eine eigene Zahl
const eicheJeProzent = (e) => (!e ? null : e.jeProzent > 0 ? e.jeProzent : !eicheWoche(e) && e.prozent > 0 && e.usdAlle > 0 ? e.usdAlle / e.prozent : null); // prettier-ignore
// DER EINE AKT JE FENSTER (rein, `werkbank.cjs haushalt eiche <prozent> <hh:mm>`; takt 10, Koordinator 6.12. 17:42: direkt nach dem
// Reset zeigt die App 0 % — genau dann warf der Griff „haushalt eiche <prozent 1–100>“): 0 % setzt den Reset und trägt „USD je Prozent“
// der vorigen Eichung weiter; ohne eine vorige fehlt die Zahl beim Namen → { eiche } oder { fehler }
// Im Wochen-Fenster (`fensterMs` > 5 h) ist `usdAlle` der Verbrauch seit dem Anker der vorigen Eichung derselben Woche: „USD je Prozent“
// ist der Verbrauch über den Zuwachs der Prozent; bei 0 % oder ohne Zuwachs trägt nur eine Eichung DESSELBEN Fensters ihre Zahl weiter
// (ein Prozent der Woche ist eine andere Einheit als eines der 5 h) — fehlt sie, eicht die Woche trotzdem und die Kopfzeile nennt, was fehlt
function haushaltEiche(prozent, reset, usdAlle, alt, jetzt, von, fensterMs = HAUSHALT.fensterMs) {
    if (!(prozent >= 0 && prozent <= 100)) return { fehler: "haushalt eiche <prozent 0–100> <hh:mm des Resets> — die zwei Zahlen der App des Kontos" };
    const woche = fensterMs > HAUSHALT.fensterMs;
    if (!Number.isFinite(reset) || reset <= jetzt || reset - jetzt > fensterMs) return { fehler: `haushalt eiche: der Reset liegt nicht in den nächsten ${woche ? "7 Tagen" : "5 h"}` };
    if (woche) {
        const gleich = !!alt && alt.reset === reset && eicheWoche(alt);
        const zuwachs = gleich ? prozent - (alt.prozent || 0) : 0;
        const jeProzent = zuwachs > 0 && usdAlle > 0 ? usdAlle / zuwachs : gleich ? eicheJeProzent(alt) : null;
        return { eiche: { um: jetzt, von, prozent, reset, fensterMs, beginn: jetzt, usdAlle: +usdAlle.toFixed(3), jeProzent: jeProzent ? +jeProzent.toFixed(4) : null } }; // prettier-ignore
    }
    const jeProzent = prozent > 0 && usdAlle > 0 ? usdAlle / prozent : eicheWoche(alt) ? null : eicheJeProzent(alt);
    if (!jeProzent) return { fehler: `haushalt eiche ${prozent}: ohne frühere Eichung kennt das System kein „USD je Prozent“ — eiche, sobald die App über 0 % steht` }; // prettier-ignore
    return { eiche: { um: jetzt, von, prozent, reset, usdAlle: +usdAlle.toFixed(3), jeProzent: +jeProzent.toFixed(4) } };
}
// DER RESET AUS DEN WORTEN DER APP (rein): „hh:mm“ (das nächste, ≤ 24 h — ein 5-h-Fenster) oder „TT.MM. hh:mm“ / „TT.MM.hh:mm“ (das
// Wochen-Fenster trägt sein Datum) → { reset, fensterMs } oder { fehler } mit dem Griff, der fehlt
function eicheReset(worte, jetzt) {
    const t = (worte || []).filter((x) => x != null && x !== "").join(" ").trim();
    const m = /^(?:(\d{1,2})\.(\d{1,2})\.?\s*)?(\d{1,2}):(\d{2})$/.exec(t);
    if (!m) return { fehler: "haushalt eiche <prozent 0–100> <hh:mm | TT.MM. hh:mm des Resets> — die Zahlen der App des Kontos" };
    const d = new Date(jetzt);
    d.setHours(+m[3], +m[4], 0, 0);
    if (m[1]) {
        d.setMonth(+m[2] - 1, +m[1]);
        if (d.getTime() <= jetzt) d.setFullYear(d.getFullYear() + 1); // der Reset am 2.1., geeicht im Dezember
    } else if (d.getTime() <= jetzt) d.setTime(d.getTime() + 24 * 3600e3);
    const bis = d.getTime() - jetzt;
    if (bis <= HAUSHALT.fensterMs) return { reset: d.getTime(), fensterMs: HAUSHALT.fensterMs };
    if (!m[1]) return { fehler: `haushalt eiche: ${t} liegt ${(bis / 3600e3).toFixed(1).replace(".", ",")} h entfernt — kein 5-h-Fenster; das Wochen-Fenster nennt sein Datum: \`haushalt eiche <prozent> TT.MM. ${t}\`` }; // prettier-ignore
    if (bis > HAUSHALT.wocheMs) return { fehler: `haushalt eiche: ${t} liegt ${(bis / 864e5).toFixed(1).replace(".", ",")} Tage entfernt — weiter als ein Wochen-Fenster` }; // prettier-ignore
    return { reset: d.getTime(), fensterMs: HAUSHALT.wocheMs };
}
// DER ANTEIL EINES GERÄTS FOLGT SEINEM DECKEL (rein, fluss 33; Koordinator 6.12. 13:14: der Geld-Platz rechnete gleiche Drittel, der
// Deckel des Schöpfers ist 4 · 3 · 2 — die Radeon stand mit 49 % „über ihrem Drittel“ und bekam Platz 0, während die GTX ihr Drittel mit
// Deckel 2 nie füllen kann): sind alle Geräte gehört und trägt jedes einen Deckel, ist der Anteil Deckel / Summe der Deckel (4/9 · 3/9 · 2/9); fehlt
// einer, gilt das Drittel und die Zeile nennt es → { anteil, text }
function haushaltSoll(geraete, name) {
    const g = Object.values(geraete || {}).filter((H) => H && Number.isFinite(H.usd));
    const H = geraete && geraete[name];
    const summe = g.reduce((s, G) => s + (Number.isInteger(G.deckel) && G.deckel > 0 ? G.deckel : NaN), 0);
    if (g.length >= HAUSHALT.geraete && H && Number.isInteger(H.deckel) && H.deckel > 0 && summe > 0) return { anteil: H.deckel / summe, text: `Anteil ${H.deckel}/${summe} nach Deckeln` }; // prettier-ignore
    const n = Math.max(g.length, HAUSHALT.geraete);
    return { anteil: 1 / n, text: `gleiche Teile 1/${n} (nicht jedes Gerät nennt seinen Deckel)` };
}
// DER LESER (Gerät): jede Transkript-Datei ab ihrem letzten Byte (Kosten an der Änderung — eine Sitzung trägt > 100 MB), Antworten
// je id einmal (eine Antwort steht je Inhalts-Block in einer Zeile mit derselben id), nur Dateien, die das Fenster berühren
function haushaltLeser(wurzel = path.join(require("os").homedir(), ".claude", "projects")) {
    const D = new Map(); // datei → { pos, rest, name, ids: Map(id → r) }
    const lies = (jetzt = Date.now(), eiche = null) => {
        // die Kette der Fenster braucht ihren Anfang: ein Tag Verlauf — der Anker einer laufenden Woche reicht weiter zurück (höchstens die Woche)
        const anker = eiche && eiche.reset > jetzt ? eicheAnker(eiche) : null;
        const ab = Math.max(jetzt - HAUSHALT.wocheMs, Math.min(jetzt - HAUSHALT.verlaufMs, Number.isFinite(anker) ? anker : Infinity));
        const dateien = [];
        let projekte = [];
        try {
            projekte = fs.readdirSync(wurzel);
        } catch {
            return haushaltFalte(new Map(), jetzt, eiche);
        }
        for (const p of projekte) {
            const P = path.join(wurzel, p);
            let eintr = [];
            try {
                eintr = fs.readdirSync(P, { withFileTypes: true });
            } catch {
                continue;
            }
            for (const e of eintr) {
                if (e.isFile() && e.name.endsWith(".jsonl")) dateien.push({ f: path.join(P, e.name), name: "koordinator" });
                else if (e.isDirectory()) {
                    const S = path.join(P, e.name, "subagents");
                    let a = [];
                    try {
                        a = fs.readdirSync(S);
                    } catch {
                        continue;
                    }
                    for (const x of a.filter((x) => /^agent-[\w-]+\.jsonl$/.test(x))) dateien.push({ f: path.join(S, x), meta: path.join(S, x.replace(/\.jsonl$/, ".meta.json")), id: x.slice(6, -6) }); // prettier-ignore
                }
            }
        }
        const je = new Map();
        for (const d of dateien) {
            let st;
            try {
                st = fs.statSync(d.f);
            } catch {
                continue;
            }
            if (st.mtimeMs < ab && !D.has(d.f)) continue;
            let E = D.get(d.f);
            if (!E) {
                let name = d.name;
                if (!name)
                    try {
                        name = transkriptName(d.f, JSON.parse(fs.readFileSync(d.meta, "utf8")).description, d.id);
                    } catch {
                        name = transkriptName(d.f, "", d.id);
                    }
                D.set(d.f, (E = { pos: 0, rest: "", name, ids: new Map() }));
            }
            if (st.size > E.pos) {
                const fd = fs.openSync(d.f, "r");
                try {
                    const buf = Buffer.alloc(1 << 22);
                    while (E.pos < st.size) {
                        const n = fs.readSync(fd, buf, 0, Math.min(buf.length, st.size - E.pos), E.pos);
                        if (!n) break;
                        E.pos += n;
                        const z = (E.rest + buf.toString("utf8", 0, n)).split("\n");
                        E.rest = z.pop();
                        for (const l of z) {
                            const r = haushaltZeile(l);
                            if (!r || r.ts < ab) continue;
                            const alt = E.ids.get(r.id);
                            // je Antwort die Zeile mit der meisten Ausgabe; ihr `stop_reason` aus jeder Zeile, die ihn trägt (der letzte Block)
                            if (!alt || r.aus > alt.aus) E.ids.set(r.id, { ...r, stop: r.stop || (alt && alt.stop) || null });
                            else if (r.stop && !alt.stop) alt.stop = r.stop;
                        }
                    }
                } finally {
                    fs.closeSync(fd);
                }
            }
            for (const [k, r] of E.ids) if (r.ts < ab) E.ids.delete(k);
            if (E.ids.size) je.set(E.name, [...(je.get(E.name) || []), ...E.ids.values()].sort((a, b) => a.ts - b.ts));
        }
        return haushaltFalte(je, jetzt, eiche);
    };
    return { lies };
}
const usdText = (x) => (x == null ? "—" : `${x < 10 ? x.toFixed(2) : x.toFixed(1)} $`.replace(".", ","));
// das Blatt des Wächters (`anazh-werk-haushalt.json` im Temp des Geräts: { um, ich, eiche, geraete: { gerät: haushalt } }) und die Eichung
const HAUSHALT_BLATT = path.join(require("os").tmpdir(), "anazh-werk-haushalt.json");
const HAUSHALT_EICHE = path.join(require("os").tmpdir(), "anazh-werk-eiche.json");
// DER DECKEL STEHT IM BAUM (werk 18; Koordinator 7.12. 00:52: „der Deckel ist das Wort des SCHÖPFERS … bis ER ihn hebt. Er steht an
// EINER Stelle im Baum, ändert sich nur durch einen Kopf, dessen Rumpf sein Wort wörtlich mit Datum trägt, und die Kachel LIEST ihn nur“):
// bis 7.12. trug jedes Gerät seine Zahl in einer Datei im Temp (`haushalt deckel <n>`, eine Hand am Gerät) — die GTX stand nach seinem
// Wort weiter auf 2, die Kachel am Meister rief „unter Deckel seit 128 min“ für ein volles Gerät. Jetzt lesen der Stand des Wächters,
// das Blatt aller Geräte (Platz und Anteil im Brief) und die Kachel am Meister DIESE Tafel; ein Gerät, das sie nicht nennt, hat keinen.
// Das Wort: 6.12. 11:33 „wir reduzieren die max arbeiter auf 4 bei der radeon, 3 omen und 2 gtx1050“ · 6.12. ≈ 23:02 „sobald die gtx1050
// läuft vorerst nur ein arbeiter statt zwei, bis sie einmal stabil läuft“
const DECKEL = Object.freeze({ MiguellD: 4, "LAPTOP-4BN3RL0L": 3, "DESKTOP-23QVBVH": 1 });
const deckelVon = (geraet) => (Object.prototype.hasOwnProperty.call(DECKEL, geraet) ? DECKEL[geraet] : null);
// DIE ZEILEN VOR DEM START EINES MACHERS (rein; `werkbank.cjs brief` und `haushalt`): je Gerät Verbrauch im Fenster, Anteil, laufende
// Macher; was ein Macher je Stunde kostet; Prozent und Platz für n Macher an diesem Gerät bis zum Reset — oder der Griff, der fehlt
// DIE KOPFZEILE (rein, fluss 30; Koordinator 6.12.: die Tafel sagte USD je Gerät, gefragt war „wie viel vom Fenster ist weg, wie viel
// davon dieses Gerät, wie schnell“): „Fenster n % bis hh:mm · Gerät m % davon · Tempo t %/h“ — n die Summe aller Geräte über die Eichung
// (USD je Prozent), m der Anteil dieses Geräts, t die USD der letzten Stunde aller Geräte über die Eichung. Ohne Eichung steht der Griff
const haushaltUhr = (ms, jetzt = Date.now()) => (ms ? (ms - jetzt > 20 * 3600e3 ? `${new Date(ms).getDate()}.${new Date(ms).getMonth() + 1}. ` : "") + new Date(ms).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) : "—"); // prettier-ignore
function haushaltKopf(blatt, jetzt) {
    if (!blatt || !blatt.geraete) return "HAUSHALT · kein Blatt am Gerät — der Wächter (`werkbank.cjs buch`) schreibt es je Abgleich";
    const R = haushaltRechnung(blatt.geraete, blatt.ich, blatt.eiche, jetzt);
    const H = blatt.geraete[blatt.ich] || {};
    const ende = H.fenster ? H.fenster.ende : H.ende;
    const proH = Object.values(blatt.geraete).reduce((s, G) => s + (G && Number.isFinite(G.usdH) ? G.usdH : 0), 0);
    const a = R.anteil[blatt.ich];
    const pz = (x) => (x == null ? "—" : `${Math.round(x)} %`);
    const fenster = R.abgelaufen ? `Fenster ABGELAUFEN um ${haushaltUhr(R.abgelaufen)} (das Blatt vor ${Math.round((jetzt - blatt.um) / 1000)} s nennt das neue noch nicht)` : R.jeProzent ? `${eicheWoche(blatt.eiche) ? "Woche" : "Fenster"} ${pz(R.prozent)} bis ${haushaltUhr(ende, jetzt)}` : eicheWoche(blatt.eiche) ? `Woche geeicht bei ${pz(blatt.eiche.prozent)} bis ${haushaltUhr(ende, jetzt)} · USD je Prozent fehlt bis zur nächsten Eichung über ${pz(blatt.eiche.prozent)}` : `Fenster ungeeicht bis ${haushaltUhr(ende, jetzt)}`; // prettier-ignore
    const tempo = R.jeProzent ? `Tempo ${(proH / R.jeProzent).toFixed(1).replace(".", ",")} %/h` : "Tempo — (`werkbank.cjs haushalt eiche <prozent> <hh:mm | TT.MM. hh:mm>`)";
    return `HAUSHALT · ${fenster} · Gerät ${pz(a == null ? null : 100 * a)} davon · ${tempo}${R.deckel != null ? ` · Macher ${H.laufend ?? 0}/${R.deckel}` : ""}`;
}
function haushaltTafel(blatt, jetzt) {
    if (!blatt || !blatt.geraete) return [haushaltKopf(blatt, jetzt)];
    const R = haushaltRechnung(blatt.geraete, blatt.ich, blatt.eiche, jetzt);
    const uhr = haushaltUhr;
    const H = blatt.geraete[blatt.ich] || {};
    const z = [haushaltKopf(blatt, jetzt), `  Fenster ${uhr(H.beginn)}–${uhr(H.ende)} (${H.quelle || "ruht"}) · alle Geräte ${usdText(R.summe)}${R.prozent != null ? ` ≈ ${R.prozent.toFixed(0)} % des Fensters` : ""} · Blatt vor ${Math.round((jetzt - blatt.um) / 1000)} s`]; // prettier-ignore
    for (const [g, G] of Object.entries(blatt.geraete)) {
        if (!G) continue;
        const a = R.anteil[g];
        const teil = haushaltSoll(blatt.geraete, g).anteil; // sein Teil nach Deckeln, sonst das Drittel
        const hell = a != null && Math.abs(a - teil) > HAUSHALT.anteilBand ? (a > teil ? ` · ÜBER seinem Teil (${Math.round(100 * teil)} %)` : ` · weit UNTER seinem Teil (${Math.round(100 * teil)} %)`) : ""; // prettier-ignore
        z.push(`  ${g === blatt.ich ? "*" : " "} ${g.padEnd(16)} ${usdText(G.usd).padStart(8)} · ${a != null ? (100 * a).toFixed(0).padStart(3) : "  —"} % · ${usdText(G.usdH)}/h jetzt · ${G.laufend ?? "—"}${Number.isInteger(G.deckel) ? `/${G.deckel}` : ""} Macher laufen${hell}`); // prettier-ignore
    }
    z.push(`  ein Macher kostet im Mittel ${H.macherH != null ? usdText(H.macherH) + "/h" : "— (noch keiner ≥ 15 min im Fenster)"} (gemessen an den Transkripten dieses Geräts)`); // prettier-ignore
    const dk = R.deckel != null ? `Deckel ${R.deckel} − ${H.laufend ?? 0} laufend = ${R.platzDeckel}` : "kein Deckel: das Gerät steht nicht in `DECKEL` (scripts/lib/haushalt.cjs)";
    if (R.abgelaufen) z.push(`  das Fenster lief ${uhr(R.abgelaufen)} ab — Geld-Platz erst mit dem neuen Fenster (der Wächter schreibt es je Abgleich, ≤ 60 s) · Platz an diesem Gerät nach dem Deckel: ${R.platz ?? "—"} (${dk})`); // prettier-ignore
    else if (R.jeProzent == null) z.push(`  Prozent unbekannt — EIN Akt je Fenster: \`werkbank.cjs haushalt eiche <prozent> <hh:mm | TT.MM. hh:mm des Resets>\` (die App des Kontos) · Platz an diesem Gerät: ${R.platz ?? "—"} Macher mehr (${dk})`); // prettier-ignore
    else z.push(`  1 % ≈ ${usdText(R.jeProzent)} · Rest ${R.restH != null ? R.restH.toFixed(1) : "—"} h bis zum Reset · Platz an diesem Gerät: ${R.platz ?? "—"} Macher mehr (Geld ${R.platzGeld ?? "—"} bei ${R.soll.text} · ${dk})`); // prettier-ignore
    return z;
}
function haushaltSelbsttest() {
    const f = [];
    // (platz6, A24a) das Denken ist eine Art, ein zweites Lesen derselben Zeilen heißt „Read wieder“, die Arten tragen den Wuchs ganz
    {
        const zug = (id, k, out, inh) => JSON.stringify({ type: "assistant", message: { id, usage: { input_tokens: k, output_tokens: out }, content: inh } }); // prettier-ignore
        const rd = (id) => ({ type: "tool_use", id, name: "Read", input: { file_path: "a.js", offset: 1, limit: 30 } });
        const T = [zug("m1", 10000, 1200, [{ type: "text", text: "x".repeat(400) }, rd("t1")]), JSON.stringify({ type: "user", message: { content: [{ type: "tool_result", tool_use_id: "t1", content: "y".repeat(2000) }] } }), zug("m2", 11700, 300, [rd("t2")]), zug("m3", 12500, 10, [])]; // prettier-ignore
        const L = kontextLast(T), G = new Map(L.griffe), M = new Map(kontextLast(T, "Denken unter Griff").griffe);
        if (!(G.get("Denken") || {}).wuchs || !G.has("Read wieder") || L.brach) f.push(`A24a: Denken ${JSON.stringify(G.get("Denken"))} · Read wieder ${G.has("Read wieder")} · ${L.brach}`); // prettier-ignore
        if (M.has("Denken")) f.push("A24a: die Mutante „Denken unter Griff“ blieb grün");
        if (!kontextLast(T, "Art fällt").brach) f.push("A24a: der Nerv kontextLastHaelt schweigt, obwohl eine Art ihren Wuchs verlor");
        // (platz7) ein erster Read mit 100 Zeilen heißt „Read lang“, die Mutante sieht ihn nicht
        const T2 = [zug("n1", 10000, 50, [{ type: "tool_use", id: "u1", name: "Read", input: { file_path: "b.js" } }]), JSON.stringify({ type: "user", message: { content: [{ type: "tool_result", tool_use_id: "u1", content: "z\n".repeat(100) }] } }), zug("n2", 11000, 10, [])]; // prettier-ignore
        const lang = (m) => new Map(kontextLast(T2, m).griffe).has("Read lang");
        if (!lang(null) || lang("Read lang blind") || kontextLast(T2).brach) f.push(`A24a: „Read lang“ ${lang(null)} · Mutante ${lang("Read lang blind")} · ${kontextLast(T2).brach}`); // prettier-ignore
        // (platz5) der Sockel steht in der Zeile des Machers, über 36 k rot; ein Griff außerhalb des Werkzeug-Satzes weckt den Nerv
        const L1 = (k1, g) => lastZeile("m", { rufe: 5, k1, griffe: [[g, { wuchs: 1 }]] });
        if (!/Sockel 40 k ROT/.test(L1(40e3, "Read")) || /ROT|NERV/.test(L1(35e3, "Read"))) f.push(`A24a: Sockel ${L1(40e3, "Read")} · ${L1(35e3, "Read")}`); // prettier-ignore
        if (!/NERV werkzeugSatz/.test(L1(35e3, "Bash")) || /NERV/.test(L1(35e3, "PowerShell"))) f.push(`A24a: Nerv werkzeugSatz ${L1(35e3, "Bash")}`); // prettier-ignore
        // die Decke: der Kopf trägt sie (eine Quelle), ein Lauf darüber ohne Verdichtung feuert, mit Verdichtung oder darunter still
        const Ld = (spitze, verdichtet) => ({ rufe: 90, k1: 25e3, spitze, verdichtet, griffe: [["Read", { wuchs: 1 }]] });
        if (!(decke() >= 1e5)) f.push(`A24a: die Decke im Kopf von .claude/agents/champion.md fehlt (${decke()})`);
        if (!/kontextDecke/.test(kontextDeckeBruch(Ld(180e3, 0), 1e5)) || kontextDeckeBruch(Ld(180e3, 2), 1e5) || kontextDeckeBruch(Ld(118e3, 0), 1e5) || !/fehlt/.test(kontextDeckeBruch(Ld(180e3, 0), null))) f.push(`A24a: Nerv kontextDecke ${kontextDeckeBruch(Ld(180e3, 0), 1e5)}`); // prettier-ignore
        const Tv = ['{"type":"assistant","message":{"id":"a","usage":{"input_tokens":120000},"content":[]}}', '{"type":"system","subtype":"compact_boundary"}', '{"type":"assistant","message":{"id":"b","usage":{"input_tokens":30000},"content":[]}}']; // prettier-ignore
        const Lv = kontextLast(Tv);
        if (Lv.verdichtet !== 1 || Lv.spitze !== 120e3) f.push(`A24a: kontextLast zählt Verdichtung ${Lv.verdichtet}, Spitze ${Lv.spitze}`);
        // (ankunft2) der Takt: in Stücken mitten durch eine Zeile zählt er wie kontextLast, nennt jeden Ruf genau einmal, schweigt ohne
        // neuen Ruf; ein geschrumpftes Transkript weckt den Nerv haushaltTaktHaelt, ein wachsendes nie
        const Tt = [...T, '{"type":"user","message":{"content":[]}}', zug("m3", 13000, 5, []), zug("m4", 41000, 5, [])].join("\n") + "\n";
        const B = Buffer.from(Tt);
        let z = null, zeilen = [], nerv = 0;
        for (let a = 0; a < B.length; ) {
            const b = Math.min(B.length, a + 97), r = haushaltTakt(z, B.subarray(z ? z.versatz : 0, b), b);
            (z = r.zustand), (a = b), r.zeile && zeilen.push(r.zeile), r.brach && nerv++;
        }
        const Lt = kontextLast(Tt.split("\n"));
        if (z.rufe !== Lt.rufe || z.kontext !== Lt.ende || zeilen.length !== Lt.rufe || nerv) f.push(`A24a: Takt ${z.rufe} Rufe ${z.kontext} ≠ kontextLast ${Lt.rufe} ${Lt.ende} · Zeilen ${zeilen.length} · Nerv ${nerv}`); // prettier-ignore
        if (!/^HAUSHALT Ruf 4 von 100 · Kontext 41 k \(Soll Ruf 40 ≤ 110 k — keine Decke, der Kopf verdichtet und du baust weiter\)$/.test(zeilen[zeilen.length - 1] || "")) f.push(`A24a: Zeile des Takts „${zeilen[zeilen.length - 1]}“`); // prettier-ignore
        if (haushaltTakt(z, Buffer.alloc(0), z.versatz).zeile) f.push("A24a: der Takt sprach ohne neuen Ruf");
        if (!/haushaltTaktHaelt/.test(haushaltTakt(z, Buffer.alloc(0), 10).brach || "")) f.push("A24a: der Nerv haushaltTaktHaelt schwieg am geschrumpften Transkript");
        // (ankunft2, Lauf 2) die Stufe: 11 Rufe ohne Stempel → der Fuß nennt den Verzug; der Ruf über die Hand, der `schritt I` stempelt
        // (Ruf 12) → „Stufe I (I bei Ruf 12)“; ein Gedächtnis mit I hinter dem letzten Ruf weckt den Nerv, das echte schweigt
        // (platz5, A134 Kopf 6) 16 Rufe ohne Edit → der Fuß nennt den Verzug zum Edit, nie mehr zum `schritt I`; ein Edit an Ruf 1 hält ihn still
        const Ts = Array.from({ length: 11 }, (_, i) => zug(`s${i}`, 20000 + i, 5, [])).concat(zug("sI", 30000, 5, [{ type: "tool_use", id: "uI", name: "PowerShell", input: { command: "& scripts/hand.ps1 schritt I 'x' --blatt 'y'" } }])); // prettier-ignore
        const s11 = haushaltTakt(null, Buffer.from(Ts.slice(0, 11).join("\n") + "\n"), 1e9), s12 = haushaltTakt(s11.zustand, Buffer.from(Ts[11] + "\n"), 1e9); // prettier-ignore
        const Tl = Array.from({ length: 16 }, (_, i) => zug(`l${i}`, 21000 + i, 5, []));
        const sV = haushaltTakt(null, Buffer.from(Tl.join("\n") + "\n"), 1e9);
        const sE = haushaltTakt(null, Buffer.from([zug("e0", 19000, 5, [{ type: "tool_use", id: "uE", name: "Edit", input: { file_path: "x" } }]), ...Tl.slice(1)].join("\n") + "\n"), 1e9); // prettier-ignore
        if (/fällig|kein Edit/.test(s11.zeile) || !/kein Edit bis Ruf 16 \(Soll ≤ 15\)/.test(sV.zeile) || /schritt I/.test(sV.zeile) || /kein Edit/.test(sE.zeile) || !/Stufe I \(I bei Ruf 12\)$/.test(s12.zeile) || s12.brach) f.push(`A24a: Stufe im Takt „${s11.zeile}“ · „${sV.zeile}“ · „${sE.zeile}“ · „${s12.zeile}“ · ${s12.brach}`); // prettier-ignore
        if (!/I bei Ruf 99 > Rufe 12/.test(haushaltTakt({ ...s12.zustand, vorI: 99 }, Buffer.alloc(0), 1e9).brach || "")) f.push("A24a: der Nerv haushaltTaktHaelt schwieg an I hinter dem letzten Ruf"); // prettier-ignore
        // (platz2, A68) seit K: der Ruf 13 stempelt K → „seit K 0 Rufe“, Ruf 14 → 1; zwölf Rufe nach K mahnt der Fuß A und lande; vor K
        // schweigt er; K hinter dem letzten Ruf weckt den Nerv
        const s13 = haushaltTakt(s12.zustand, Buffer.from(zug("sK", 30001, 5, [{ type: "tool_use", id: "uK", name: "PowerShell", input: { command: "& scripts/hand.ps1 schritt K 'x' --blatt 'y'" } }]) + "\n"), 1e9); // prettier-ignore
        const s14 = haushaltTakt(s13.zustand, Buffer.from(zug("x1", 30002, 5, []) + "\n"), 1e9);
        const s26 = haushaltTakt({ ...s14.zustand, vorK: 2, gemeldet: 0 }, Buffer.alloc(0), 1e9);
        if (/seit K/.test(s12.zeile) || !/ · seit K 0 Rufe \(Soll ≤ 10 bis `lande`\)$/.test(s13.zeile) || !/ · seit K 1 Rufe/.test(s14.zeile) || !/seit K 12 Rufe .*darüber: `schritt A`, dann `lande` jetzt/.test(s26.zeile) || s14.brach) f.push(`A68: seit K im Takt „${s13.zeile}“ · „${s14.zeile}“ · „${s26.zeile}“`); // prettier-ignore
        if (!/K bei Ruf 99 > Rufe 14/.test(haushaltTakt({ ...s14.zustand, vorK: 99 }, Buffer.alloc(0), 1e9).brach || "")) f.push("A68: der Nerv haushaltTaktHaelt schwieg an K hinter dem letzten Ruf"); // prettier-ignore
        // (platz1 A99) die Ziellinie: Ruf 75 und 95 still (die Schleife läuft), Ruf 101 über dem Soll
        const zl = [zielLinie(75), zielLinie(95), zielLinie(101)];
        if (zl[0] || zl[1] || !/über dem Soll/.test(zl[2])) f.push(`A99: Ziellinie ${JSON.stringify(zl)}`); // prettier-ignore
        // (werkzeug2, A55) der Blick im Takt: 21 Rufe ohne Bild → „BLICK fehlt: Ruf 21“; ein Read auf referenz/…png zählt nicht (Ruf 22
        // mahnt); ein eigenes .jpg (Ruf 23) → still, bild = 23; Ruf 29 ohne Bild schweigt (nur jeder zehnte nach dem Soll); bild 99 weckt den Nerv
        const blickZug = (id, p) => zug(id, 20000, 5, [{ type: "tool_use", id: `u${id}`, name: "Read", input: { file_path: p } }]);
        const b21 = haushaltTakt(null, Buffer.from(Array.from({ length: 21 }, (_, i) => zug(`b${i}`, 20000, 5, [])).join("\n") + "\n"), 1e9); // prettier-ignore
        const b22 = haushaltTakt(b21.zustand, Buffer.from(blickZug("bR", "C:/x/worlds/referenz/a.png") + "\n"), 1e9);
        const b23 = haushaltTakt(b22.zustand, Buffer.from(blickZug("bE", "C:/x/artifacts/werkbank/studio-4471.jpg") + "\n"), 1e9);
        const b29 = haushaltTakt({ ...b21.zustand, rufe: 29, gemeldet: 0 }, Buffer.alloc(0), 1e9).zeile;
        if (!/BLICK fehlt: Ruf 21 /.test(b21.zeile) || !/BLICK fehlt: Ruf 22 /.test(b22.zeile) || /BLICK/.test(b23.zeile) || b23.zustand.bild !== 23 || /BLICK/.test(b29) || b23.brach) f.push(`A55: Blick im Takt „${b21.zeile}“ · „${b22.zeile}“ · „${b23.zeile}“ · ${b23.zustand.bild}`); // prettier-ignore
        // (A55 Tor 1) Versuch ohne Bild: 21 Rufe, der letzte ein `blick --port 4471` → „BILD VERWEHRT: 1 Versuch an Tür 4471“, nie „BLICK fehlt“
        const v21 = haushaltTakt(b21.zustand, Buffer.from(zug("bV", 20000, 5, [{ type: "tool_use", id: "uV", name: "PowerShell", input: { command: "& scripts/hand.ps1 blick --port 4471" } }]) + "\n"), 1e9).zeile; // prettier-ignore
        if (!/BILD VERWEHRT: 1 Versuch an Tür 4471 ohne gelesenes Bild — `wort --an koordinator "Tür 4471: /.test(v21) || /BLICK fehlt/.test(v21)) f.push(`A55: Versuch ohne Bild im Takt „${v21}“`); // prettier-ignore
        if (!/Bild bei Ruf 99 > Rufe 23/.test(haushaltTakt({ ...b23.zustand, bild: 99 }, Buffer.alloc(0), 1e9).brach || "")) f.push("A55: der Nerv haushaltTaktHaelt schwieg an einem Bild hinter dem letzten Ruf"); // prettier-ignore
        // (platz8) das Soll der Zeile aus fremden Läufen: der Autor und ein Lauf vor dem Kopf zählen nicht nach dem Kopf, ein laufender zählt
        // keine Rufe, je Größe der höchste Wert mit den Namen
        const Jn = [["platz5", 500, 92, 96e3, 93e3], ["ankunft2", 600, 84, 38e3, 88e3], ["platz8", 700, 30, 50e3, null], ["platz7", 100, 112, 104e3, 77e3], ["platz6", 800, 45, 60e3, null]].map(([name, von, rufe, k40, k80], i) => ({ name, ms: i === 4 ? 1e7 : 2000, stufen: [{ von }], last: { rufe, k40, k80 } })); // prettier-ignore
        const jn = journalNach(Jn, 400, "platz8", 1e7);
        // (platz7, A21) die K-Zeile Bash: die Summe der Schale je Lauf, der höchste Lauf je Seite; ohne Schale „kein Lauf“
        const jb = journalNach([["platz5", [{ von: 500, schale: { bash: 2 } }, { von: 600, schale: { bash: 1 } }]], ["platz6", [{ von: 700, schale: { bash: 0 } }]], ["platz4", [{ von: 100, schale: { bash: 4 } }]], ["platz3", [{ von: 800 }]]].map(([name, stufen]) => ({ name, ms: 2000, stufen, last: { rufe: 1 } })), 400, "platz8", 1e7); // prettier-ignore
        if (jb.zeilen[3] !== "Bash-Rufe je Macher-Lauf platz5 platz6 | = 0 | 4 | 3" || journalNach([], 400).zeilen[3] !== "Bash-Rufe je Macher-Lauf kein Lauf | = 0 | – | –") f.push(`A21: journalNach Bash ${JSON.stringify(jb.zeilen[3])}`); // prettier-ignore
        // (werkzeug2, A45) der Ausgang von hinten: HALT-Paar nach dem Schub → paar · Schub nach HALT-Paar → gelandet · nur im Text des
        // Machers (kein tool_result) → null · HALT ohne Paar → halt; die Zeile zählt nur beendete Läufe mit Ausgang, je Seite höchstens 7
        const tr = (s, id = "uL") => JSON.stringify({ type: "user", message: { content: [{ tool_use_id: id, type: "tool_result", content: s }] } }); // prettier-ignore
        const lu = JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", id: "uL", name: "PowerShell", input: { command: "& scripts/hand.ps1 lande -m 'x'" } }] } }); // prettier-ignore
        const hP = tr("ZUM SCHLUSS DER ZEILE FEHLT (HALT): fehlt: Paar vorher ↔ nachher: gleiche Pose und Welt-Uhr");
        const sL = tr("LANDE · 1 Kopf/Köpfe auf welt, Kopf 0f7adc3dc5 über 1234abcd · platz1 · 9.0 s");
        const la = [[lu, sL, hP], [lu, hP, sL], [JSON.stringify({ type: "assistant", text: "ZUM SCHLUSS DER ZEILE FEHLT (HALT): Paar" })], [lu, tr("ZUM SCHLUSS DER ZEILE FEHLT (HALT): Forderung ohne K-Zeile: Boot-Zeit")]].map((z) => laufAusgang(z)); // prettier-ignore
        // (platz2, A68) die Antwort von lande, nie jede: die Form des A70-Laufs (nur SCHLANGE + BUCHUNG) → gelandet · NICHT BESSER → verworfen ·
        // die Schlange VOR der Wand derselben Antwort → wand · ein Grep, der dieselben Worte zeigt (Ruf ohne lande) → null · lande ohne
        // bekannte Zeile → rot; die Mutante „Stand“ hieß den A70-Lauf null (offen) und den Grep gelandet — beide feuern
        const a70 = tr("LANDE · SCHLANGE platz2: S-A70-4760a7 (STUFE — die Zeile bleibt oben offen)\nLANDE · BUCHUNG HEUTE: Urteil im Kopf 58 von 58");
        const grep = tr("…haushalt.cjs:1095: LANDE · 1 Kopf/Köpfe auf welt, Kopf 0f7adc3dc5 · LANDE · SCHLANGE platz2: S-A70-4760a7", "uG");
        const lb = [[lu, a70], [lu, tr("lande verweigert — NICHT BESSER: Rufe 12 → 14")], [lu, tr("LANDE · SCHLANGE platz2: S-A68-1 (STUFE)\nDIE WAND DES BILDS (1 von 2 Dateien ohne Beleg)")], [lu, grep], [lu, tr("lande: cannot lock ref")]].map((z) => laufAusgang(z)); // prettier-ignore
        const lm = [laufAusgang([lu, a70], "Stand"), laufAusgang([lu, grep], "Stand")];
        if (lb.join() !== "gelandet,verworfen,wand,,rot" || lm.join() !== ",gelandet") f.push(`A68: laufAusgang ${lb.join()} · Mutante Stand ${lm.join()}`); // prettier-ignore
        // (platz8 A134) das HALT nennt seine Art: der Betreff ohne Zahl → zahl · die stumme Tür → tuer · ein Blatt → halt; die Mutante zählt jedes als Blatt
        const hZ = [lu, tr("ZUM SCHLUSS DER ZEILE FEHLT (HALT): dein Betreff nennt keine Zahl „Rufe Verfahren <vorher> -> <nachher>“ — die EINE Zahl im Betreff ist das Urteil (kein Blatt K)")]; // prettier-ignore
        const hT = [lu, tr("ZUM SCHLUSS DER ZEILE FEHLT (HALT): die Tür :4496 antwortet nicht (ohne Stände)")];
        const ha = [laufAusgang(hZ), laufAusgang(hT), laufAusgang(hZ, "jedes HALT ein Blatt")];
        if (ha.join() !== "zahl,tuer,halt") f.push(`A134 die Art des HALT: ${ha.join()} (Soll zahl,tuer,halt — Mutante „jedes HALT ein Blatt“ zählt das Blatt)`); // prettier-ignore
        // (platz2, A68) die zwei Zeilen hinter dem Tor: ein Lauf mit K, der nicht landete und nicht verworfen wurde, steht (halt, wand);
        // ein Lauf ohne K zählt nicht; die Rufe K → Landung nur der gelandeten, je Seite der höchste
        const Jk = [["b1", 100, "gelandet", 14], ["b2", 200, "halt", null], ["b3", 300, null, null, false], ["b4", 500, "gelandet", 6], ["b5", 600, "verworfen", null], ["b6", 700, "wand", null]].map(([name, von, ausgang, kLande, k = true]) => ({ name, ms: 2000, stufen: Object.assign([{ von }], { lauf: { k, kLande } }), last: { rufe: 9 }, ausgang })); // prettier-ignore
        const jk = journalNach(Jk, 400, "", 1e7), j0 = journalNach([], 400);
        if (jk.zeilen[5] !== "Läufe mit Urteil STUFE ohne Landung je 7 beendete b4:gelandet b5:verworfen b6:wand | ≤ 0 | 1 | 1" || jk.zeilen[6] !== "Rufe vom K bis zur Landung b4:6 | ≤ 10 | 14 | 6" || !/kein Lauf mit K \| ≤ 0 \| – \| –$/.test(j0.zeilen[5]) || !/kein gelandeter Lauf \| ≤ 10 \| – \| –$/.test(j0.zeilen[6])) f.push(`A68: journalNach ${JSON.stringify(jk.zeilen.slice(5))} · ${JSON.stringify(j0.zeilen.slice(5))}`); // prettier-ignore
        const Ja = [["a1", 100, "paar"], ["a2", 200, "gelandet"], ["a3", 500, "paar"], ["a4", 600, "gelandet"], ["a5", 700, "paar", 1e7], ["a6", 800, null]].map(([name, von, ausgang, ms]) => ({ name, ms: ms || 2000, stufen: [{ von }], last: { rufe: 9 }, ausgang })); // prettier-ignore
        const ja = journalNach(Ja, 400, "", 1e7);
        if (la.join() !== "paar,gelandet,,halt" || ja.zeilen[4] !== "Läufe ohne Landung wegen fehlendem Paar je 7 beendete a3:paar a4:gelandet a6:offen | ≤ 0 | 1 | 1" || !/^NERV paar-halt: a3 endete/.test(ja.nerv) || journalNach(Ja.slice(0, 2), 400, "", 1e7).nerv || !/\| ≤ 0 \| 1 \| –$/.test(journalNach(Ja.slice(0, 2), 400, "", 1e7).zeilen[4])) f.push(`A45: laufAusgang ${la.join()} · ${ja.zeilen[4]} · ${ja.nerv}`); // prettier-ignore
        if (jn.zeilen[0] !== "Rufe platz5 ankunft2 | ≤ 100 | 112 | 92" || !/^Ruf 40 platz5 ankunft2 platz6 \| ≤ 110 k \| 104 k \| 96 k$/.test(jn.zeilen[1]) || !/^Ruf 80 platz5 ankunft2 \|/.test(jn.zeilen[2])) f.push(`A24a: journalNach ${JSON.stringify(jn.zeilen)}`); // prettier-ignore
        // der Fuß an der Datei: zuerst alles (Ruf 4), ein neuer Ruf → Ruf 5, ohne neuen Ruf still, ersetzt → Nerv und neu gezählt,
        // kein Transkript beim Namen → Nerv
        const D = path.join(fs.mkdtempSync(path.join(require("os").tmpdir(), "haushalt-fuss-")), "agent-x.jsonl");
        fs.writeFileSync(D, Tt);
        const su = () => ({ f: D });
        const a1 = haushaltAmFuss("x", null, Date.now(), su);
        fs.appendFileSync(D, zug("m5", 52000, 5, []) + "\n");
        const a2 = haushaltAmFuss("x", a1.takt, Date.now(), su), a3 = haushaltAmFuss("x", a2.takt, Date.now(), su); // prettier-ignore
        fs.writeFileSync(D, zug("n1", 9000, 5, []) + "\n");
        const a4 = haushaltAmFuss("x", a3.takt, Date.now(), su), a5 = haushaltAmFuss("y", null, Date.now(), () => null); // prettier-ignore
        const fz = [a1, a2, a3, a4, a5].map((a) => a.text.trim()).join(" | ");
        if (fz !== "HAUSHALT Ruf 4 von 100 · Kontext 41 k (Soll Ruf 40 ≤ 110 k — keine Decke, der Kopf verdichtet und du baust weiter) | HAUSHALT Ruf 5 von 100 · Kontext 52 k (Soll Ruf 40 ≤ 110 k — keine Decke, der Kopf verdichtet und du baust weiter) |  | " + `NERV haushaltTaktHaelt: Transkript ${a3.takt.versatz} → ${fs.statSync(D).size} Bytes, Schwelle: es wächst nur (Täter scripts/lib/haushalt.cjs haushaltAmFuss)\nHAUSHALT Ruf 1 von 100 · Kontext 9 k (Soll Ruf 40 ≤ 110 k — keine Decke, der Kopf verdichtet und du baust weiter) | NERV haushaltTaktHaelt: kein Transkript trägt den Namen y (Täter scripts/lib/haushalt.cjs transkriptSuche)`) f.push(`A24a: der Fuß „${fz}“`); // prettier-ignore
        fs.rmSync(path.dirname(D), { recursive: true, force: true });
    }
    {
        // (platz6, A21) DIE EINE SUCHE: der Name in der eigenen Sitzung liest nur deren Beschreibungen, vom jüngsten her; ohne Sitzung
        // gilt das jüngste über alle Projekte; ein Name, den keiner trägt, ist null
        const W = fs.mkdtempSync(path.join(require("os").tmpdir(), "haushalt-suche-"));
        const leg = (p, s, n, name, ms) => {
            const S = path.join(W, p, s, "subagents");
            fs.mkdirSync(S, { recursive: true });
            fs.writeFileSync(path.join(S, `a${n}.meta.json`), JSON.stringify({ description: `${name}: Macher` }));
            fs.writeFileSync(path.join(S, `a${n}.jsonl`), "");
            fs.utimesSync(path.join(S, `a${n}.jsonl`), ms / 1000, ms / 1000);
        };
        const t = Date.now() - 60e3;
        for (let i = 0; i < 30; i++) leg("p1", "alt-sitzung-1", i, `fremd${i}`, t - 9e5 + i);
        leg("p1", "alt-sitzung-1", 99, "platz6", t + 50);
        leg("p1", "meine-sitzung", 1, "platz6", t);
        leg("p1", "meine-sitzung", 2, "platz7", t + 10);
        const eigen = transkriptSuche("platz6", { sitzung: "meine-sitzung", wurzel: W });
        const alle = transkriptSuche("platz6", { sitzung: "", wurzel: W });
        if (!eigen || !/meine-sitzung/.test(eigen.f) || eigen.gelesen > 2) f.push(`A21: die Suche in der eigenen Sitzung: ${JSON.stringify(eigen)}`);
        if (!alle || !/alt-sitzung-1[\\/]subagents[\\/]a99\.jsonl$/.test(alle.f) || alle.gelesen > 1) f.push(`A21: die Suche über alle (jüngstes zuerst): ${JSON.stringify(alle)}`);
        if (transkriptSuche("niemand1", { sitzung: "meine-sitzung", wurzel: W }) !== null) f.push("A21: ein Name ohne Transkript fand eines");
        // ein Ordner, in dem seit Fenster + Leben nichts entstand, fällt mit einem stat (seine Dateien liest die Suche nicht)
        const alt = (Date.now() - 3 * 24 * 3600e3) / 1000;
        fs.utimesSync(path.join(W, "p1", "alt-sitzung-1", "subagents"), alt, alt);
        const imFenster = transkriptSuche("platz6", { sitzung: "", wurzel: W, fensterMs: 3600e3 });
        if (!imFenster || !/meine-sitzung/.test(imFenster.f) || imFenster.gelesen > 2) f.push(`A21: der alte Ordner fiel nicht: ${JSON.stringify(imFenster)}`);
        // (platz6, A134) der Name kommt aus dem AUFTRAG: drei lebende Macher mit frei geschriebener Beschreibung (die drei des 14.12.) gegen
        // je ein ALTES Transkript, dessen Beschreibung den Platz-Namen trug — die Suche findet den Lebenden, nie den Alten
        const S = path.join(W, "p2", "sitzung-a134", "subagents");
        fs.mkdirSync(S, { recursive: true });
        const lauf = (n, beschreibung, auftrag, ms) => {
            fs.writeFileSync(path.join(S, `b${n}.meta.json`), JSON.stringify({ description: beschreibung }));
            fs.writeFileSync(path.join(S, `b${n}.jsonl`), auftrag === null ? "" : JSON.stringify({ type: "user", message: { role: "user", content: auftrag } }) + "\n"); // prettier-ignore
            fs.utimesSync(path.join(S, `b${n}.jsonl`), ms / 1000, ms / 1000);
        };
        const u = Date.now() - 30e3;
        lauf(1, "platz6: A21 die eine Suche", null, u - 293 * 60e3);
        lauf(2, "platz5: Bach", null, u - 120 * 60e3);
        lauf(3, "platz3: Dorf", null, u - 90 * 60e3);
        lauf(4, "Kette Glied 3 felswand Wand als Körper", "Lies zuerst … NAME platz6 · BAUM C:/x · ZEILE C14", u);
        lauf(5, "C76 Schaum auf dem ruhigen Bach", "Lies zuerst … NAME platz5 · BAUM C:/y · ZEILE C76", u + 1);
        lauf(6, "B1d Ankunft hängt am Dorf", "Lies zuerst … NAME platz3 · BAUM C:/z · ZEILE B1d", u + 2);
        const lebend = transkriptSuche(["platz6", "platz5", "platz3"], { sitzung: "sitzung-a134", wurzel: W });
        for (const [name, b] of [["platz6", "b4"], ["platz5", "b5"], ["platz3", "b6"]]) {
            const x = lebend.get(name);
            if (!x || path.basename(x.f) !== `${b}.jsonl`) f.push(`A134: ${name} fand ${x ? path.basename(x.f) : "nichts"} statt ${b}.jsonl — der Name kam nicht aus dem Auftrag`); // prettier-ignore
        }
        if (transkriptName(path.join(S, "b4.jsonl"), "Kette Glied 3 felswand", "x") !== "platz6") f.push("A134: transkriptName liest den Auftrag nicht");
        if (transkriptName(path.join(S, "b1.jsonl"), "platz6: A21", "x") !== "platz6") f.push("A134: ohne Auftrag gilt die Beschreibung nicht mehr");
        // (platz7 A150) das schmale Journal trägt dieselben Zeilen wie das ganze, beim zweiten Ruf aus dem Gedächtnis, nach einem Schreiben neu
        const M = path.join(W, "schmal.json");
        const zeilenVon = (J) => JSON.stringify(journalNach(J, u, "platz6", u + 1e3).zeilen);
        const voll = journaleJuengste(40, W), s1 = journaleJuengste(40, W, { schmal: true, memo: M }); // prettier-ignore
        if (zeilenVon(voll) !== zeilenVon(s1) || voll.length !== s1.length) f.push(`A150: schmal ≠ ganz: ${zeilenVon(s1)} ≠ ${zeilenVon(voll)}`);
        const G = JSON.parse(fs.readFileSync(M, "utf8")), b5 = path.join(S, "b5.jsonl"); // prettier-ignore
        G.j[b5].ausgang = "gemerkt";
        fs.writeFileSync(M, JSON.stringify(G));
        if ((journaleJuengste(40, W, { schmal: true, memo: M }).find((j) => j.name === "platz5") || {}).ausgang !== "gemerkt") f.push("A150: der zweite Ruf las das Transkript neu statt das Gedächtnis");
        fs.utimesSync(b5, (u + 5) / 1000, (u + 5) / 1000);
        if ((journaleJuengste(40, W, { schmal: true, memo: M }).find((j) => j.name === "platz5") || {}).ausgang === "gemerkt") f.push("A150: ein geschriebenes Transkript galt aus dem alten Gedächtnis");
        fs.rmSync(W, { recursive: true, force: true });
    }
    const z = (id, ts, model, u) => JSON.stringify({ type: "assistant", timestamp: new Date(ts).toISOString(), message: { id, model, usage: u } }); // prettier-ignore
    const t0 = Date.parse("2026-12-06T00:12:00Z");
    // eine Antwort Opus 5.5: 1 Mio. Cache-Lesen + 10 000 Ausgabe = 0,20 + 0,20 = 0,40 $
    const r = haushaltZeile(z("m1", t0, "claude-opus-5-5", { input_tokens: 0, cache_read_input_tokens: 1e6, cache_creation_input_tokens: 0, output_tokens: 1e4 })); // prettier-ignore
    if (!r || Math.abs(r.usd - 0.4) > 1e-9) f.push(`Opus 5.5 1 Mio. Cache-Lesen + 10 000 Ausgabe ≠ 0,40 $ (${r && r.usd})`);
    if (haushaltZeile('{"type":"user","message":{"content":"usage"}}')) f.push("eine Zeile ohne Antwort zählt");
    if (haushaltZeile(z("s", t0, "<synthetic>", { output_tokens: 5 }))) f.push("eine synthetische Antwort zählt");
    const cw = haushaltZeile(z("m2", t0, "claude-fable-5-2", { cache_creation_input_tokens: 1e6, cache_creation: { ephemeral_1h_input_tokens: 5e5 } })); // prettier-ignore
    if (Math.abs(cw.usd - (0.5 * 10 + 0.5 * 16)) > 1e-9) f.push(`Fable 5.2 Cache-Schreiben 5 min/1 h gemischt ≠ 13 $ (${cw.usd})`);
    if (haushaltName("brief 2: Leitstand wahr", "x") !== "brief2" || haushaltName("", "abcdef1234") !== "agent-abcdef12") f.push("der Name des Machers"); // prettier-ignore
    if (haushaltName("Macher werk 21 Koordinator-Blatt", "x") !== "werk21") f.push(`der Name mitten in der Beschreibung: ${haushaltName("Macher werk 21 Koordinator-Blatt", "x")}`); // prettier-ignore
    // das Journal: zwei Stufen aus den Stempeln `schritt I` und `schritt P`, je Zug die Tokens, das Lesen und das Warten beim Namen
    {
        const t = (s) => new Date(Date.UTC(2026, 11, 7, 12, 0, s)).toISOString();
        const a = (s, id, u, inhalt = []) => JSON.stringify({ type: "assistant", timestamp: t(s), message: { id, model: "claude-opus-5-5", content: inhalt, usage: { input_tokens: 10, cache_read_input_tokens: u, cache_creation_input_tokens: 100, output_tokens: 50 } } }); // prettier-ignore
        const b = (s, id, cmd) => ({ type: "tool_use", id, name: "Bash", input: { command: cmd } });
        const z = [a(0, "m1", 1000, [{ type: "tool_use", id: "r1", name: "Read", input: { file_path: "C:/x/scripts/lib/brief.cjs" } }]), a(30, "m2", 2000, [b(30, "s1", "WERKBANK_AUTOR=w1 node scripts/werkbank.cjs schritt I \"q\"")]), a(60, "m3", 3000, [b(60, "g1", "node scripts/werkbank.cjs blick --port 4496")]), JSON.stringify({ type: "user", timestamp: t(95), message: { content: [{ type: "tool_result", tool_use_id: "g1" }] } }), a(120, "m4", 4000, [b(120, "s2", "node scripts/werkbank.cjs schritt P \"x\" --blatt \"a | b\"")]), a(150, "m5", 5000), a(151, "m5", 5000, [])]; // prettier-ignore
        const J = journalAus(z);
        const s = J.map((x) => `${x.b}:${x.zuege}:${x.cr}`).join(" ");
        // (A24a) der Stempel SCHLIESST seine Stufe: die Züge bis `schritt I` sind I, bis `schritt P` P, danach E
        if (s !== "I:2:3000 P:2:7000 E:1:5000") f.push(`das Journal schneidet die Stufen falsch: ${s}`);
        if (!J[1] || J[1].griffe.get("blick") !== 1 || !J[1].warten.size || J[0].lesen.get("lib/brief.cjs") !== 1) f.push("das Journal nennt Griff, Warten oder Lesen nicht beim Namen");
        if (!/^P 2 min · 2 Züge/.test(journalZeile(J[1]))) f.push(`die Zeile der Stufe: ${journalZeile(J[1])}`);
        // (A24a) der Brief endet mit der Antwort des Rufs `brief`, der Stempel über die Hand zählt, ein nachgereichtes I öffnet nichts,
        // `lande` öffnet A; bis zum ersten `schritt I` zwei Züge
        const zh = z.map((l) => l.replace('"name":"Read","input":{"file_path":"C:/x/scripts/lib/brief.cjs"}', '"name":"PowerShell","input":{"command":"& scripts/hand.ps1 brief --zeile A1"}').replace("node scripts/werkbank.cjs schritt I", "& scripts/hand.ps1 schritt I")); // prettier-ignore
        zh.splice(1, 0, JSON.stringify({ type: "user", timestamp: t(10), message: { content: [{ type: "tool_result", tool_use_id: "r1" }] } }));
        zh.push(a(160, "m6", 6000, [b(160, "s3", "node scripts/werkbank.cjs schritt I --blatt \"M a | 1\"")]), a(170, "m7", 7000, [b(170, "l1", "& scripts/hand.ps1 lande -m \"x\"")]), a(180, "m8", 8000)); // prettier-ignore
        const Jh = journalAus(zh);
        const sh = Jh.map((x) => `${x.b}:${x.zuege}:${x.cr}`).join(" ");
        if (sh !== "Brief:1:1000 I:1:2000 P:2:7000 E:2:11000 A:2:15000") f.push(`der Brief, die Hand, das nachgereichte Blatt oder lande schneiden falsch: ${sh}`); // prettier-ignore
        if (!Jh.vorI || Jh.vorI.zuege !== 2 || !/bis zum ersten `schritt I`: 2 Züge/.test(journalKurz(Jh))) f.push(`bis zum ersten schritt I: ${journalKurz(Jh)}`);
        if (journalAus(z.map((l) => l.replace("schritt I", "schritt --an w2 I"))).some((x) => x.b === "I")) f.push("eine Zeile an einen anderen Macher (`schritt --an`) schnitt eine Stufe");
        // (platz2, A68) vom K bis zur Landung: K bei Ruf 6, lande bei 7 → 1; ein zweites lande (nach HALT) → 2; ohne K null
        const zk = [...zh.slice(0, -2), a(165, "mk", 6500, [b(165, "k1", "& scripts/hand.ps1 schritt K \"x\"")]), ...zh.slice(-2)];
        const kl1 = journalAus(zk).lauf, kl2 = journalAus([...zk, a(190, "m9", 9000, [b(190, "l2", "& scripts/hand.ps1 lande -m \"y\"")])]).lauf; // prettier-ignore
        if (kl1.kLande !== 1 || !kl1.k || kl2.kLande !== 2 || Jh.lauf.kLande !== null || Jh.lauf.k) f.push(`A68: Rufe K → lande ${kl1.kLande} ${kl2.kLande} ${Jh.lauf.kLande}`); // prettier-ignore
        // die Schale (A21): zwei Bash-Rufe in I, einer wartete 35 s — dieselben Rufe über PowerShell zählen dort, Bash 0
        if (!/ · Bash 2 Rufe 35 s \(Mittel 17,5 s\)/.test(journalZeile(J[1]))) f.push(`die Schale der Stufe fehlt: ${journalZeile(J[1])}`);
        // (A55) der Blick des Laufs: der Griff `blick` (Ruf 3) ohne gelesenes Bild ist KEIN Blick, zwei Blätter sind Papier; ein Read auf referenz/ ist ein Blick, aber kein
        // eigenes Bild, eine Antwort mit Bild ist einer; die Schale steht nicht mehr in der Summe; wer über das Soll rief, ohne zu landen
        const su = journalSumme([{ name: "w1", stufen: J, last: { rufe: LAST_SOLL.rufe + 1 }, ausgang: "halt" }, { name: "w2", stufen: J, last: { rufe: LAST_SOLL.rufe + 1 }, ausgang: "gelandet" }]); // prettier-ignore
        if (su.blicke.split(" | ")[0] !== "w1 4 Rufe · 0 Blicke (0 %) · erstes eigenes Bild VERWEHRT an Tür 4496 nach 1 Versuch („die Antwort trug kein Bild“) · Werk 0 : Papier 2 · Rufe Verfahren 2 · erster Code-Edit Ruf – · Code-Edits + Bild 0 %" || su.verwehrt.join() !== "w1 an Tür 4496,w2 an Tür 4496" || su.ohneVersuch.length || "schale" in su || su.aufgebraucht.join() !== "w1") f.push(`der Blick der Summe: ${su.blicke} · aufgebraucht ${su.aufgebraucht}`); // prettier-ignore
        const zr = z.map((l) => l.replace("C:/x/scripts/lib/brief.cjs", "C:/x/referenz/anker/a.png").replace("node scripts/werkbank.cjs blick --port 4496", "node scripts/x.cjs")); // prettier-ignore
        zr.push(JSON.stringify({ type: "user", timestamp: t(96), message: { content: [{ type: "tool_result", tool_use_id: "s2", content: [{ type: "image" }] }] } })); // prettier-ignore
        // (platz5 A134) der Zähler des freien Machers: brief · wort sind Verfahren, der Edit einer .cjs bei Ruf 2 ist der erste Code-Edit, ein
        // Edit unter artifacts/ und ein .md sind keiner; (Edit + Bild) / Rufe
        const ed = (id, p) => ({ type: "tool_use", id, name: "Edit", input: { file_path: p } });
        const L134 = journalAus([a(0, "n1", 1000, [b(0, "v1", "& scripts/hand.ps1 brief --zeile A1")]), a(10, "n2", 1000, [ed("e1", "C:/x/scripts/lib/a.cjs")]), a(20, "n3", 1000, [ed("e2", "C:/x/artifacts/b.cjs"), ed("e3", "C:/x/a.md")]), a(30, "n4", 1000, [b(30, "v2", "node scripts/werkbank.cjs wort --an k \"x\"")])]).lauf; // prettier-ignore
        // (platz7 A134) der Ruf vom Bild in die Kachel: ein Verfahren mit Bild zählt, eines ohne nicht
        const K134 = journalAus([a(0, "n1", 1000, [b(0, "v1", "node scripts/werkbank.cjs schritt R \"x\" --bild artifacts/werkbank/s.jpg")]), a(5, "n2", 1000, [b(5, "v2", "node scripts/werkbank.cjs mappe --selbsttest")])]).lauf; // prettier-ignore
        if (K134.kachel !== 1 || L134.kachel !== 0 || K134.verfahren !== 1) f.push(`A134 Kachel-Rufe ${K134.kachel} / ${L134.kachel}, Verfahren ${K134.verfahren} (Soll 1 / 0, 1: der Selbsttest ist keins)`); // prettier-ignore
        // (platz7 A134) der junge Lauf des Rufers zählt bei seiner Landung (Anteil, Ausgang), derselbe Lauf eines anderen Rufers noch nicht
        const J7 = [{ name: "platz7", ms: 1e7 - 1, ausgang: "gelandet", last: { rufe: 10 }, stufen: Object.assign([{ von: 500 }], { lauf: { verfahren: 1, rufe: 10, erstWerk: 3, werkBild: 40, kachel: 0 } }) }]; // prettier-ignore
        const e7 = (au) => journalNach(J7, 400, au, 1e7).zeilen.filter((z) => /^(Code-Edits \+ Bild|Landungen, die)/.test(z)).map((z) => z.split(" | ")[3]).join(); // prettier-ignore
        if (kopfDesLaufs(J7, [300, 450, 600], "platz7") !== 450 || kopfDesLaufs(J7, [300, 450, 600], "") !== 600 || kopfDesLaufs([], [], "x") !== 0) f.push(`A134 der Kopf des Laufs ${kopfDesLaufs(J7, [300, 450, 600], "platz7")} (Soll 450)`); // prettier-ignore
        if (e7("platz7") !== "40,0" || e7("") !== "–,–") f.push(`A134 der eigene Lauf bei seiner Landung: ${e7("platz7")} / ${e7("")} (Soll 40,0 / –,–)`); // prettier-ignore
        // (platz6 A134, 14.12. 21:14) der Fall des Tages am Täter: nach dem Kopf ein früheres Leben platz6 (281), platz7 (123), platz3 (52) und
        // der Lander platz6 (12) gegen platz5 (217) davor — das Urteil (schritt.cjs `journalInK`) liest 12, der Stand ohne Lander 281; ist
        // der eigene Lauf schlechter (300), liest das Urteil 300 wie bisher
        const lf = (name, ms, erstWerk, von = 500) => ({ name, ms, ausgang: "gelandet", last: { rufe: 300 }, stufen: Object.assign([{ von }], { lauf: { verfahren: 1, rufe: 300, erstWerk, werkBild: 60 } }) }); // prettier-ignore
        const T6 = (ich) => [lf("platz5", 2e6, 217, 100), lf("platz6", 3e6, 281), lf("platz7", 4e6, 123), lf("platz3", 5e6, 52), lf("platz6", 6e6, ich)];
        const ce = (ich, au) => journalNach(T6(ich), 400, au, 1e7).zeilen.find((z) => z.startsWith("erster Code-Edit Ruf "));
        const urt = (ich) => (require("./schritt.cjs").journalInK([], [ce(ich, "platz6")], [{ name: "erster Code-Edit Ruf", soll: "≤ 15" }], "platz6")[0] || [])[3]; // prettier-ignore
        if (ce(12, "platz6") !== "erster Code-Edit Ruf platz6:12 platz6-vorig:281 platz7:123 platz3:52 | ≤ 15 | 217 | 12" || !/ \| 217 \| 281$/.test(ce(12, "koordinator")) || urt(12) !== "12" || urt(300) !== "300") f.push(`A134 das Urteil las fremde Läufe: ${ce(12, "platz6")} · Urteil ${urt(12)} / ${urt(300)} (Soll 12 / 300) · Stand ${ce(12, "koordinator")}`); // prettier-ignore
        if (L134.verfahren !== 2 || L134.erstWerk !== 2 || L134.werkBild !== 20) f.push(`A134 der Zähler: ${JSON.stringify(L134)} (Soll Verfahren 2, erster Code-Edit Ruf 2, Code-Edits + Bild 20 %)`); // prettier-ignore
        const Lr = journalAus(zr).lauf;
        if (Lr.blicke !== 2 || Lr.erstesBild !== 4) f.push(`ein Bild der Referenz zählte als eigenes oder die Antwort mit Bild fehlt: ${JSON.stringify(Lr)}`); // prettier-ignore
        const P = journalAus(z.map((l) => l.replace(/"name":"Bash"/g, '"name":"PowerShell"')));
        if (P[1].schale.bash !== 0 || P[1].schale.ps !== 2 || !/ · Bash 0 Rufe · PowerShell 2 Rufe 35 s/.test(journalZeile(P[1]))) f.push(`die Schale zählt PowerShell nicht: ${journalZeile(P[1])}`); // prettier-ignore
        // die Hand (A22 Lauf 2): derselbe Blick über `scripts/hand.ps1` zählt als Hand, die Summe nennt den Macher; ohne Hand nennt sie 0
        const Hd = journalAus(z.map((l) => l.replace(/"name":"Bash"/g, '"name":"PowerShell"').replace("node scripts/werkbank.cjs blick --port 4496", "& scripts/hand.ps1 blick")));
        if (Hd[1].schale.hand !== 1 || !/ · davon Hand 1/.test(journalZeile(Hd[1])) || journalSumme([{ name: "w1", stufen: Hd }, { name: "w2", stufen: P }]).hand !== "die Hand nutzten 1 von 2 Machern (w1)" || journalSumme([{ name: "w2", stufen: P }]).hand !== "die Hand nutzten 0 von 1 Machern") f.push(`die Hand im Journal: ${journalZeile(Hd[1])} · ${journalSumme([{ name: "w1", stufen: Hd }]).hand}`); // prettier-ignore
    }
    // das Fenster: ohne Eichung ab der ersten Antwort, mit Eichung bis zum Reset, danach das nächste ab der ersten Antwort nach ihm
    const ts = [t0, t0 + 3600e3];
    const F1 = haushaltFenster(ts, t0 + 7200e3, null);
    if (!F1 || F1.beginn !== t0 || F1.ende !== F1.beginn + 5 * 3600e3) f.push(`Block ohne Eichung ${JSON.stringify(F1)}`); // prettier-ignore
    const reset = Date.parse("2026-12-06T01:40:00Z");
    if (haushaltFenster(ts, t0 + 3600e3, { reset }).beginn !== reset - 5 * 3600e3) f.push("das geeichte Fenster endet nicht am Reset");
    const F3 = haushaltFenster([...ts, reset + 600e3], reset + 900e3, { reset });
    if (!F3 || F3.beginn !== reset + 600e3) f.push(`das Fenster nach dem Reset ${JSON.stringify(F3)}`);
    if (haushaltFenster(ts, t0 + 6 * 3600e3, null) !== null) f.push("ein ruhendes Konto trägt ein Fenster");
    // die Falte und die Rechnung: zwei Macher, Koordinator, Eichung 50 % bei 30 $ aller Geräte → 0,6 $ je Prozent
    const je = new Map([
        ["koordinator", [{ ts: t0, usd: 10, aus: 1, model: "claude-fable-5-2" }]],
        ["brief2", [{ ts: t0, usd: 2, aus: 1, model: "claude-opus-5-5" }, { ts: t0 + 1800e3, usd: 2, aus: 1, model: "claude-opus-5-5" }]], // prettier-ignore
    ]);
    const H = haushaltFalte(je, t0 + 1800e3 + 60e3, null);
    if (H.usd !== 14 || H.laufend !== 1 || Math.abs(H.macherH - 8) > 1e-9) f.push(`Falte: ${H.usd} $, ${H.laufend} laufend, ${H.macherH} $/h je Macher (Soll 14 · 1 · 8)`); // prettier-ignore
    const R = haushaltRechnung({ a: H, b: { usd: 16 } }, "a", { prozent: 50, usdAlle: 30 }, t0 + 1860e3);
    if (Math.abs(R.prozent - 50) > 1e-9 || Math.abs(R.anteil.a - 14 / 30) > 1e-9) f.push(`Rechnung: ${R.prozent} %, Anteil ${R.anteil.a}`);
    // Drittel = 100 % · 0,6 $ / 3 = 20 $; Rest 6 $; 8 $/h × Rest-Stunden bis 05:00 (4,5 h) = 36 $ je Macher → 0 Platz, minus 1 laufend → 0
    if (R.platz !== 0) f.push(`Platz ${R.platz} statt 0`);
    // das flache Blatt des Wächters (beginn · ende statt fenster) trägt Rest und Platz ebenso
    const flach = haushaltRechnung({ a: { usd: 2, macherH: 4, laufend: 0, beginn: t0, ende: t0 + 2 * 3600e3 } }, "a", { prozent: 10, usdAlle: 6 }, t0 + 3600e3); // prettier-ignore
    if (flach.restH !== 1 || flach.platz !== 4) f.push(`flaches Blatt: Rest ${flach.restH} h, Platz ${flach.platz} (Soll 1 · 4)`);
    // gepoolt: 1 $ über 30 min und 9 $ über 90 min = 10 $ / 2 h = 5 $/h (der Median der Raten sagte 2 oder 6)
    const P = haushaltFalte(new Map([["x", [{ ts: t0, usd: 0, aus: 1, model: "m" }, { ts: t0 + 1800e3, usd: 1, aus: 1, model: "m" }]], ["y", [{ ts: t0, usd: 0, aus: 1, model: "m" }, { ts: t0 + 5400e3, usd: 9, aus: 1, model: "m" }]]]), t0 + 5400e3, null); // prettier-ignore
    if (Math.abs(P.macherH - 5) > 1e-9) f.push(`gepoolt ${P.macherH} $/h statt 5`);
    // die Kopfzeile (fluss 30): 50 % bei 30 $ → 0,6 $ je Prozent; a 14 $ (1,2 $ in der letzten Stunde), b 16 $ (1,8 $) → Fenster 50 % ·
    // Gerät 47 % · Tempo 5 %/h; ohne Eichung der Griff
    const kb = { um: t0, ich: "a", eiche: { prozent: 50, usdAlle: 30 }, geraete: { a: { usd: 14, usdH: 1.2, ende: Date.parse("2026-12-06T11:40:00Z") }, b: { usd: 16, usdH: 1.8 } } }; // prettier-ignore
    const kz = haushaltKopf(kb, t0);
    if (!/^HAUSHALT · Fenster 50 % bis \d\d:40 · Gerät 47 % davon · Tempo 5,0 %\/h$/.test(kz)) f.push(`Kopfzeile: ${kz}`);
    if (!/Fenster ungeeicht .* Gerät 47 % davon · Tempo — /.test(haushaltKopf({ ...kb, eiche: null }, t0))) f.push(`Kopfzeile ohne Eichung: ${haushaltKopf({ ...kb, eiche: null }, t0)}`); // prettier-ignore
    if (haushaltTafel(kb, t0)[0] !== kz) f.push("die Tafel beginnt nicht mit der Kopfzeile");
    // DER DECKEL (fluss 31): Platz = min(Geld, Deckel − laufende Macher); ohne Eichung trägt der Deckel allein; ohne Deckel bleibt das
    // Geld (die Mutante „Deckel nie lesen“ gäbe 4 statt 1, „Deckel minus Bäume“ zählte, was nicht antwortet)
    const d1 = haushaltRechnung({ a: { usd: 2, macherH: 4, laufend: 2, deckel: 3, beginn: t0, ende: t0 + 2 * 3600e3 } }, "a", { prozent: 10, usdAlle: 6 }, t0 + 3600e3); // prettier-ignore
    const d2 = haushaltRechnung({ a: { usd: 2, laufend: 1, deckel: 2 } }, "a", null, t0);
    const d3 = haushaltRechnung({ a: { usd: 2, laufend: 5, deckel: 4 } }, "a", null, t0);
    if (d1.platz !== 1 || d1.platzGeld !== 2 || d2.platz !== 1 || d3.platz !== 0 || flach.platz !== 4) f.push(`Deckel: Platz ${d1.platz}/${d1.platzGeld} · ${d2.platz} · ${d3.platz} · ohne ${flach.platz} (Soll 1/2 · 1 · 0 · 4)`); // prettier-ignore
    const dz = haushaltKopf({ ...kb, geraete: { ...kb.geraete, a: { ...kb.geraete.a, laufend: 2, deckel: 4 } } }, t0);
    if (!dz.endsWith(" · Macher 2/4")) f.push(`Kopfzeile mit Deckel: ${dz}`);
    // DER BEENDETE MACHER (fluss 33, Mutante „lebt nur an der Zeit“): seine letzte Antwort „end_turn“ vor 2 min zählt nicht, „tool_use“ zählt
    const fertigJe = new Map([["studio1", [{ ts: t0, usd: 1, aus: 1, model: "m", stop: "tool_use" }, { ts: t0 + 60e3, usd: 1, aus: 1, model: "m", stop: "end_turn" }]], ["takt7", [{ ts: t0 + 60e3, usd: 1, aus: 1, model: "m", stop: "tool_use" }]], ["koordinator", [{ ts: t0 + 60e3, usd: 1, aus: 1, model: "m", stop: "end_turn" }]]]); // prettier-ignore
    const FE = haushaltFalte(fertigJe, t0 + 180e3, null);
    if (FE.laufend !== 1 || FE.je.find((x) => x.name === "studio1").lebt) f.push(`beendeter Macher: ${FE.laufend} laufend (Soll 1: takt7)`);
    const sz = haushaltZeile(JSON.stringify({ type: "assistant", timestamp: new Date(t0).toISOString(), message: { id: "e", model: "claude-opus-5-5", stop_reason: "end_turn", usage: { output_tokens: 3 } } })); // prettier-ignore
    if (!sz || sz.stop !== "end_turn") f.push(`stop_reason der Zeile: ${sz && sz.stop}`);
    // DER TEIL NACH DECKELN (fluss 33, Mutante „gleiche Drittel“): 4 · 3 · 2 → 4/9 · 2/9; fehlt ein Deckel oder ein Gerät, das Drittel
    const G3 = { r: { usd: 51, deckel: 4 }, o: { usd: 38, deckel: 3 }, g: { usd: 10, deckel: 2 } };
    const s3 = [haushaltSoll(G3, "r").anteil, haushaltSoll(G3, "g").anteil, haushaltSoll({ ...G3, o: { usd: 38 } }, "r").anteil, haushaltSoll({ r: G3.r, g: G3.g }, "r").anteil].map((x) => x.toFixed(3)).join(); // prettier-ignore
    if (s3 !== "0.444,0.222,0.333,0.333") f.push(`haushaltSoll: ${s3} (Soll 0.444,0.222,0.333,0.333)`);
    // die Radeon (Deckel 4) mit 49 % des verbrauchten Fensters 20 %: Teil 4/9 von 100 % · 1 $ = 44,4 $, verbraucht 9,8 $, 8 $ je Macher bis zum Reset → Platz nach Geld 4 (Drittel: 2)
    const R3 = haushaltRechnung({ r: { usd: 9.8, macherH: 4, laufend: 0, deckel: 4, beginn: t0, ende: t0 + 3 * 3600e3 }, o: { usd: 7, deckel: 3 }, g: { usd: 3.2, deckel: 2 } }, "r", { prozent: 20, usdAlle: 20 }, t0 + 3600e3); // prettier-ignore
    if (R3.platzGeld !== 4 || !/4\/9 nach Deckeln/.test(R3.soll.text)) f.push(`Geld-Platz nach Deckeln: ${R3.platzGeld} · ${R3.soll.text} (Soll 4 · 4/9)`);
    // DIE EICHUNG BEI 0 % (takt 10, Mutante „1–100“): 0 % direkt nach dem Reset trägt „USD je Prozent“ der vorigen (16 % bei 99,6 $ →
    // 6,225 $), ohne vorige der Grund beim Namen; ein Reset in der Vergangenheit fällt
    const reset2 = t0 + 5 * 3600e3 - 60e3;
    const e0 = haushaltEiche(0, reset2, 0.4, { prozent: 16, usdAlle: 99.6 }, t0, "a");
    if (!e0.eiche || Math.abs(e0.eiche.jeProzent - 6.225) > 1e-9 || e0.eiche.prozent !== 0) f.push(`eiche 0: ${JSON.stringify(e0)}`);
    if (!haushaltEiche(0, reset2, 0.4, null, t0, "a").fehler || !haushaltEiche(20, t0 - 1, 9, null, t0, "a").fehler) f.push("eiche 0 ohne vorige / Reset vorbei: kein Fehler");
    if (Math.abs(haushaltRechnung({ a: { usd: 12.45 } }, "a", e0.eiche, t0).prozent - 2) > 1e-9) f.push("die 0-%-Eichung rechnet nicht mit der weitergetragenen Zahl");
    // DAS ABGELAUFENE FENSTER (Mutante „Ende vorbei rechnet weiter“): das Blatt nennt 12:40–17:40, es ist 17:42 → abgelaufen, kein Geld-Platz
    const ab = { um: t0, ich: "a", eiche: { prozent: 50, usdAlle: 30 }, geraete: { a: { usd: 2, macherH: 4, laufend: 1, deckel: 4, beginn: t0 - 5 * 3600e3 + 60e3, ende: t0 - 120e3 } } }; // prettier-ignore
    const RA = haushaltRechnung(ab.geraete, "a", ab.eiche, t0);
    if (RA.abgelaufen !== t0 - 120e3 || RA.platzGeld !== null || RA.platz !== 3 || !/ABGELAUFEN/.test(haushaltKopf(ab, t0))) f.push(`abgelaufen: ${RA.abgelaufen} · Geld ${RA.platzGeld} · Platz ${RA.platz} · ${haushaltKopf(ab, t0)}`); // prettier-ignore
    // DAS WOCHEN-FENSTER (dienst 1, Mutanten „nur 5 h“, „Prozent der 5 h weitertragen“, „ohne Anker“): 7.12. 03:45 lokal, Reset 12.12. 22:00
    const j7 = new Date(2026, 11, 7, 3, 45).getTime();
    const rw = eicheReset(["12.12.", "22:00"], j7), rh = eicheReset(["22:00"], j7), r5 = eicheReset(["06:40"], j7);
    if (rw.fensterMs !== HAUSHALT.wocheMs || new Date(rw.reset).getDate() !== 12 || !/TT\.MM\. 22:00/.test(rh.fehler || "") || r5.fensterMs !== HAUSHALT.fensterMs) f.push(`eicheReset: ${JSON.stringify([rw, rh, r5])}`); // prettier-ignore
    const w0 = haushaltEiche(0, rw.reset, 3, { prozent: 96, usdAlle: 600, jeProzent: 6.25, reset: j7 - 300e3 }, j7, "a", rw.fensterMs);
    if (!w0.eiche || w0.eiche.jeProzent !== null || w0.eiche.beginn !== j7 || w0.eiche.fensterMs !== HAUSHALT.wocheMs) f.push(`Woche 0 %: ${JSON.stringify(w0)}`); // prettier-ignore
    const w1 = haushaltEiche(4, rw.reset, 100, w0.eiche, j7 + 864e5, "a", rw.fensterMs); // 100 $ seit dem Anker für 4 Prozent → 25 $
    if (!w1.eiche || w1.eiche.jeProzent !== 25) f.push(`Woche 4 %: ${JSON.stringify(w1)}`);
    const RW = haushaltRechnung({ a: { usd: 50, macherH: 10, laufend: 0, deckel: 4, beginn: j7 + 864e5, ende: rw.reset } }, "a", w1.eiche, j7 + 864e5 + 3600e3); // prettier-ignore
    if (Math.abs(RW.prozent - 6) > 1e-9 || RW.restH < 100) f.push(`Woche Rechnung: ${RW.prozent} % (Soll 4 + 50/25 = 6) · Rest ${RW.restH} h`);
    if (haushaltFenster([], j7 + 60e3, w0.eiche).beginn !== j7 || !/^HAUSHALT · Woche geeicht bei 0 %/.test(haushaltKopf({ um: j7, ich: "a", eiche: w0.eiche, geraete: { a: { usd: 1, ende: rw.reset } } }, j7))) f.push("Woche: Anker oder Kopfzeile"); // prettier-ignore
    // DAS GESAGTE (A24): die zweite Antwort nennt nur das Neue, eine Absage und kurze Zeilen gehen immer durch, der Nerv schweigt;
    // provoziert (Mutante „Absage fällt“) fällt die wiederholte Absage und der Nerv gesagtHaelt feuert
    const lang = "NEBEN DER TÜR (die Kachel seines Machers trägt ihn rot): pid 1 chrome --allow";
    const absage = "schritt --blatt I: 2 Mängel in einer Absage — (1) REF ist eine Zeile eines INDEX unter referenz/anker";
    const G1 = new Set();
    const a1 = nurNeu(G1, [lang, absage, "WELT STEHT", "neu eins, lang genug für das Gedächtnis des Laufs"].join("\n"));
    const a2 = nurNeu(G1, [lang, absage, "WELT STEHT", "neu zwei, lang genug für das Gedächtnis des Laufs"].join("\n"));
    if (a1.aus !== 0 || a2.aus !== 1 || a2.text.includes(lang) || !a2.text.includes(absage) || !a2.text.includes("WELT STEHT") || !a2.text.includes("neu zwei") || a1.brach || a2.brach) f.push(`das Gesagte: aus ${a1.aus}/${a2.aus}, Nerv ${a1.brach || a2.brach || "still"}, zweite Antwort „${a2.text.slice(0, 80)}“`); // prettier-ignore
    const G2 = new Set();
    nurNeu(G2, absage, "Absage fällt");
    const m = nurNeu(G2, absage, "Absage fällt");
    if (!m.brach || !/gesagtHaelt/.test(m.brach)) f.push(`Mutante „Absage fällt“: der Nerv gesagtHaelt schwieg (aus ${m.aus})`);
    return f;
}
module.exports = { kopfDesLaufs, gesagtBlock, lastZeile, LAST_SOLL, nurNeu, GESAGT, gesagtAnlegen, kontextLast, LAST, journaleJuengste, laufAusgang, journalNach, zielLinie, journalSumme, JOURNAL, journalAus, journalZeile, journalKurz,transkriptVon, transkriptSuche, journalVon, HAUSHALT, HAUSHALT_BLATT, HAUSHALT_EICHE, eicheReset, eicheWoche, DECKEL, deckelVon, haushaltTafel, haushaltKopf, PREISE, haushaltZeile, haushaltName, transkriptName, haushaltFenster, haushaltFalte, haushaltRechnung, haushaltSoll, haushaltEiche, eicheJeProzent, haushaltLeser, usdText, haushaltSelbsttest }; // prettier-ignore
