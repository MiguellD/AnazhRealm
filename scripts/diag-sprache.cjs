#!/usr/bin/env node
// ============================================================================
// DIE SPRACH-WAND — gate:sprache (spielgang.K5 „Die Welt spricht die Sprache des Spielers“)
//
// Jede UI-Zeile liest EINE Quelle: die Tafel `AnazhRealm.TEXTE` (stamm/daten.js, je Schlüssel eine Spalte je Sprache — ihr
// Getter hält das Gesetz der Zeile selbst: Schlüssel-Form, jede Sprache, dieselben Werte) über den EINEN Leser `_t`
// (stamm/dienst.js); index.html trägt nur Schlüssel (`data-t`, `data-t-<attribut>`), `_sprachDom` füllt sie beim Boot. ROT
// beim Namen (Datei:Zeile und der Text), wenn
//   T) der Getter der Tafel wirft (die Tafel lädt über den Stamm, `stammLib.ladeKlasse`);
//   C) eine UI-Senke im Code des Stamms (am AST, stammLib.ast) ein Literal mit Wort-Text trägt — die Senken der
//      Station (`.textContent/.innerText/.innerHTML/.title/.placeholder =`, `_hudSchreib(`, `_chatEcho(`, `alert(`, `confirm(`,
//      `prompt(`) und dazu der DOM-Bauer `_el(` (ohne seine Daten-Attribute), `append(`, `appendChatOutput(`, `_spielerSagt(`,
//      `_ladeschirmStand(`, `setAttribute("title"|"placeholder"|"aria-label"|"alt", …)`; die Senke trägt jedes Literal in
//      ihrem Ausdruck, ein Daten-Attribut (`class:`, `value:` …) schweigt;
//   K) ein Schlüssel (ein Literal mit dem Präfix einer Tafel-Zeile, `_t("…")`, `data-t…="…"`) in der Tafel fehlt;
//   U) eine Zeile der Tafel keinen Leser hat (kein Literal, keine Familie `` `präfix.${…}` ``);
//   Z) eine aufgelöste Zeile `_t(…)` an einer Chat-Senke steht (sie wechselt nie mit der Sprache: die Senke nimmt
//      `[schlüssel, werte]`);
//   F) ein Schlüssel einer FAMILIE (`` `präfix.${…}` ``, zur Laufzeit gesetzt) fehlt: je Familie zählt ihre Quelle jede id auf —
//      die Bücher des Manifests (der Kanal get-book im vm: je Rezept `gestalt.<id>`, je Kern `studio.<kern>`, je Art
//      `art.<art>`; ohne Zeile spräche es nur das deutsche Wort seines Buchs, `_buchWort`) und die Register der Klasse, aus
//      denen der Stamm die id nimmt (`ULTIVERSUM` → `ultiversum.`, `dslPositions` → `tat.ort.`, `WETTER_WOERTER` → `wetter.`,
//      `SETZ_VERB` → `ergebnis.verb.` und sein Präsens → `ergebnis.art.`/`ergebnis.hier.`, `KI_BEISPIELE` →
//      `ki.beispiel-satz.`/`-say.`, `FELDSTIMME_RICHTUNG` → `feldstimme.richtung.`); eine Familie ohne Quelle steht selbst beim
//      Namen. Ein Zweig aus wenigen Fällen schreibt seine Schlüssel als Literale (K liest sie), ein freier Wert reist in den
//      Werten, nie im Schlüssel.
// DER WERT-TEXT (spielgang.K5#2): ein Satz, den der Spieler als WERT einer Zeile liest, ist selbst eine Senke — die Antwort des
// Chat-Satzes (`describe:`), die Absage eines Gesetzes (`absage:`) und jede Rückgabe eines Satz-Bauers (SATZ: die Tat in Worten,
// der Satz des Ergebnisses, die Stimme des Felds, die Absage, die Hilfe, die Antwort auf das Wetter). Bis w8-sprache sah die Wand
// sie nicht (der Wert reiste als Datum): die KI antwortete im englischen Chat „(World changed: Grok lässt das Wetter …)“.
// Wort-Text: nach Abzug von `${…}`, Markup und Entitäten ein Wort aus ≥ 2 Buchstaben UND ein Zeichen der Sprache
// (Großbuchstabe, Umlaut, …!?:) oder zwei kleine Wörter; ein Bezeichner ist ein Name.
// DIE LEBENDE HÄLFTE ist die Station spielgang.K5#1 (punkte-maschine, stationen/g5.js `sprachLauf`): die Welt am Null-Renderer
// in `?sprache=pseudo`, jedes Wort außerhalb der Marken ⟦ ⟧ ⁨ ⁩ im DOM hart beim Namen seines Erzeugers, der Wechsel am Ort auf en
// (jede Zeile mit ⟦ steht), der Selbsttest im Lauf; den Code zählt sie mit DIESER Wand (`befund(baum())`, per require) — EINE
// Zählung je Hälfte. Bis w5-spielgang-k5 zählte die Station Code und DOM selbst (707 an 5fba36ea); die Wand hier zählte
// index.html statisch (H) — das fiel an die lebende Hälfte, die das DOM nach dem Boot sieht.
// Selbst-Test: --selftest injiziert je Klasse einen Täter in eine Kopie und beweist, dass die Wand ihn beim Namen nennt.
// ============================================================================
"use strict";
const { ausDatei, stammLib, ROOT, SELBSTTEST, selbsttestEnde, wandEnde } = require("./lib/welt-boot.cjs");
const { kanalImVm } = require("./lib/asset-worker-harness.cjs");

// F: die ids jeder Familie aus ihrer EINEN Quelle — das Buch der Kerne des Manifests (der Kanal im vm, ~0,2 s) und die
// Register der geladenen Klasse, aus denen der Stamm die id nimmt (die Welten des Ultiversums, die Orte der DSL, die
// Wetter-Worte, die Verben des Ergebnisses, die Beispiele der KI, die Richtungen der Stimme)
const { book, stammbaum } = kanalImVm()({ type: "get-book" });
const kebab = (id) => id.replace(/_/g, "-");
// DAS BUCH EINES REZEPTS (Koordinator 15.12., 282205fc66 „wiederbewaldung“): die Zeile F nennt neben dem Leser das Buch, das die
// Gestalt trägt — der Täter ist der Kopf, der das Rezept ohne Zeile der Tafel brachte, nie der Leser
const buchVon = new Map();
for (const k of stammbaum.kerne) for (const id of k.rezepte || []) buchVon.set(kebab(id), k.datei || k.kern);
for (const id in book) if (book[id] && book[id].kind === "entwurf") buchVon.set(kebab(id), `ENTWURF ${book[id].panel}`);
const quelle = (A) => {
    const praesens = Object.values(A.SETZ_VERB);
    const beispiele = A.KI_BEISPIELE.map(([k]) => k);
    return {
        "gestalt.": Object.keys(book).map(kebab),
        // der Leser (stamm/studio-wort.js `studio`/`bereich`) fragt `studio.<kern>` nur für einen Kern mit Namen, `art.<art>` nur für
        // eine Art mit Wort im STAMMBAUM — die Familie zählt dieselben ids
        "studio.": stammbaum.kerne.filter((k) => typeof k.studio === "string" && k.studio).map((k) => k.kern),
        "art.": stammbaum.kerne.flatMap((k) => Object.keys(k.arten || {}).filter((a) => typeof k.arten[a] === "string")),
        "ultiversum.": Object.keys(A.ULTIVERSUM),
        "tat.ort.": Object.keys(Reflect.get(A.prototype, "dslPositions", {})).map(kebab),
        "wetter.": A.WETTER_WOERTER,
        "ergebnis.verb.": Object.keys(A.SETZ_VERB),
        "ergebnis.art.": praesens,
        "ergebnis.hier.": praesens,
        "ki.beispiel-satz.": beispiele,
        "ki.beispiel-say.": beispiele,
        "feldstimme.richtung.": A.FELDSTIMME_RICHTUNG,
    };
};

const wort = (t) => {
    t = String(t)
        .replace(/<[^>]*>|&\w+;/g, " ")
        .trim();
    const satz = /[A-ZÄÖÜäöüß…!?:]/.test(t) || /[a-zäöüß]{2,}[\s(),↔·–—/]+\S*[a-zäöüß]{2,}/.test(t);
    return /[A-Za-zÄÖÜäöüß]{2,}/.test(t) && satz && !/^[a-z]+[A-Z]\w*$/.test(t) && !/^[a-z][\w.:/-]*$/.test(t);
};
const SENKE_RUF =
    /^(_hudSchreib|_chatEcho|alert|confirm|prompt|_el|append|appendChatOutput|_spielerSagt|_ladeschirmStand|journalAppend|journalAppendOnce)$/;
const SENKE_FELD = /^(textContent|innerText|innerHTML|title|placeholder)$/;
const SENKE_ATTR = /^(title|placeholder|aria-label|alt)$/;
const ETIKETT = /^(label|hint|lab|titel|title|tip|desc|description|beschreibung|text|name|describe|absage)$/;
const SATZ =
    /^(describeProgram|_describeDslPosition|_describeDslCondition|_dslDescriptionTable|_describeCreatureTaskArg|_ergebnisSatz|_feldStimmeZeile|_tatSchreiber|_studioSatzAbsage|_regelAusSatz|_hilfeZeilen|_dslAbsageSatz|_wetterWarum|_wetterSchreiberZeile)$/;
const DATEN_ATTR = /^(value|class|className|klasse|sprecherKlasse|id|type|name|href|src|for|role|key|style)$/;
const CHAT = /^(_chatEcho|appendChatOutput|_spielerSagt)$/;
const nameVon = (c) =>
    c.type === "MemberExpression" ? !c.computed && c.property.name : c.key ? c.key.name || c.key.value : c.name;

// die Senke, die einen Knoten trägt (am AST, die Ahnen von innen nach außen): eine Zuweisung an ein Text-Feld (rechts),
// ein Senken-Ruf (in seinen Argumenten), setAttribute mit einem Text-Attribut (sein Wert); ein Daten-Attribut schweigt
function senke(n, ahnen, helfer) {
    let rueck = false;
    for (let i = ahnen.length - 1, kind = n; i >= 0; kind = ahnen[i--]) {
        const a = ahnen[i];
        // die Rückgabe eines Satz-Bauers (ein `return`, der Leib eines Pfeils) — sein Name an der Methode, der Funktion, der Eigenschaft
        if (a.type === "ReturnStatement" || (a.type === "ArrowFunctionExpression" && a.body === kind)) rueck = true;
        if (rueck && /^(MethodDefinition|FunctionDeclaration)$/.test(a.type) && SATZ.test(nameVon(a.key || a.id || {})))
            return "satz " + nameVon(a.key || a.id) + ":";
        if (a.type === "Property" && kind === a.value && DATEN_ATTR.test(nameVon(a))) return null;
        // das DATEN-ETIKETT (w5-spielgang-k5): ein Name oder Hinweis in einem Datensatz (`label:`, `hint:`, `lab:`, `title:`,
        // `text:` …) fließt später in eine Senke, die kein Literal mehr sieht (`bp.label`, `d.hint`) — er ist selbst die Senke
        if (a.type === "Property" && kind === a.value && ETIKETT.test(nameVon(a))) return nameVon(a) + ":";
        const feld = a.type === "AssignmentExpression" && kind === a.right && nameVon(a.left);
        if (a.left?.type === "MemberExpression" && SENKE_FELD.test(feld)) return feld;
        const ruf = a.type === "CallExpression" && kind !== a.callee && nameVon(a.callee);
        if (ruf && (SENKE_RUF.test(ruf) || (ruf === "setAttribute" && SENKE_ATTR.test(a.arguments[0]?.value))))
            return ruf;
        if (ruf && helfer.has(ruf) && a.arguments[helfer.get(ruf)] === kind) return ruf;
    }
    return null;
}

// DER EIGENE DOM-HELFER (werk10, 5.12.): ein lokaler Pfeil `span = (klasse, text) => …{ textContent: text }` ist selbst eine Senke —
// an seinem TEXT-Parameter (die Klasse schweigt). Bis werk10 sah die Wand nur `append(`: der Leitstand schrieb „Zug 3“, „Tür 4496“,
// „Folge ROT“ über `span`/`el`/`s` an der Tafel vorbei (9 Literale in stamm/werkstatt-hud.js, kein anderer Ort im Stamm)
function helferVon(text, baum) {
    const helfer = new Map();
    stammLib.wandere(baum, (n) => {
        if (n.type !== "VariableDeclarator" || n.id.type !== "Identifier" || !/Function/.test(n.init?.type || "")) return;
        const leib = text.slice(n.init.body.start, n.init.body.end);
        const i = n.init.params.findIndex(
            (p) => p.type === "Identifier" && new RegExp(`textContent\\s*[:=]\\s*${p.name}(?![\\w$])`).test(leib)
        );
        if (i >= 0) helfer.set(n.id.name, i);
    });
    return helfer;
}

function pruefe({ dateien, html, Z, Q }) {
    const rot = [];
    const genutzt = new Set();
    const familien = new Map();
    const praefix = [...new Set(Object.keys(Z).map((k) => k.split(".")[0]))].join("|") || "ui";
    const SCHLUESSEL = new RegExp(`^(?:${praefix})\\.[a-z0-9][a-z0-9.-]*$`);
    for (const { pfad, text } of dateien) {
        const helfer = helferVon(text, stammLib.ast(text));
        stammLib.wandere(stammLib.ast(text), (n, ahnen) => {
            const vater = ahnen[ahnen.length - 1];
            const chat = nameVon(n.callee || {}) === "_t" && ahnen.findLast((a) => CHAT.test(nameVon(a.callee || {})));
            if (chat && chat.arguments[0]?.start <= n.start && n.end <= chat.arguments[0].end)
                rot.push(`Z: ${pfad}:${stammLib.zeileVon(text, n.start)} ${text.slice(n.start, n.end).slice(0, 90)}`);
            const quasi = n.type === "TemplateLiteral" && n.quasis.map((q) => q.value.cooked);
            const s = quasi ? quasi.join(" ") : n.type === "Literal" && typeof n.value === "string" && n.value;
            if (s === false || (vater.type === "Property" && vater.key === n)) return;
            const ort = `${pfad}:${stammLib.zeileVon(text, n.start)}`;
            const wo = wort(s) && senke(n, ahnen, helfer);
            if (wo) rot.push(`C: ${ort} ${wo}: ${text.slice(n.start, n.end).slice(0, 90)}`);
            if (quasi?.length > 1 && /^[a-z0-9]+(\.[a-z0-9-]+)*\.$/.test(quasi[0])) familien.set(quasi[0], ort);
            if (quasi || !(SCHLUESSEL.test(s) || (nameVon(vater.callee || {}) === "_t" && vater.arguments[0] === n)))
                return;
            genutzt.add(s);
            if (!(s in Z)) rot.push(`K: ${ort} der Schlüssel „${s}“ fehlt in der Tafel`);
        });
    }
    for (const k of html.matchAll(/\sdata-t(?:-[a-z-]+)?="([^"]*)"/g))
        if (k[1] in Z) genutzt.add(k[1]);
        else rot.push(`K: index.html:${html.slice(0, k.index).split("\n").length} der Schlüssel „${k[1]}“ fehlt`);
    // eine Familie liest genau die Zeilen ihrer Quelle (eine ohne Quelle nennt sich selbst: „präfix.…“)
    for (const [f, ort] of familien)
        if (SCHLUESSEL.test(f + "x"))
            for (const id of Q[f] || ["…"])
                if (genutzt.add(f + id) && !(f + id in Z))
                    rot.push(`F: ${ort} „${f + id}“ fehlt in der Tafel${f === "gestalt." && buchVon.has(id) ? ` (Rezept im Buch ${buchVon.get(id)})` : ""}`); // prettier-ignore
    for (const k of Object.keys(Z)) if (!genutzt.has(k)) rot.push(`U: die Zeile „${k}“ trägt keinen Leser`);
    return rot;
}

// der Baum: die Stamm-Dateien in Lade-Ordnung, index.html, die Tafel über ihren Getter (T: wirft er, ist das der Befund)
function lies(dateien, html) {
    try {
        const { AnazhRealm } = stammLib.ladeKlasse(ROOT, { teile: dateien });
        return { dateien, html, Z: { ...AnazhRealm.TEXTE.de }, Q: quelle(AnazhRealm) };
    } catch (e) {
        return { dateien, html, Z: {}, T: `T: die Tafel lädt nicht — ${String(e.message).split("\n")[0]}` };
    }
}
const baum = () => lies(stammLib.teileVon(ROOT), ausDatei("index.html"));
const befund = (b) => (b.T ? [b.T] : pruefe(b)); // ohne Tafel ist nur T der Befund

if (require.main !== module) {
    module.exports = { befund, baum }; // die lebende Hälfte (die Station spielgang.K5#1) zählt den Code mit DIESER Wand
} else if (SELBSTTEST) {
    const echt = baum();
    const basis = new Set(befund(echt));
    const mit = (zeile) => (b) => lies([...b.dateien, { pfad: "stamm/probe.js", text: zeile }], b.html);
    const daten = (alt, neu) => (b) =>
        lies(
            b.dateien.map((d) => (d.pfad === "stamm/daten.js" ? { ...d, text: d.text.replace(alt, neu) } : d)),
            b.html
        );
    const html = (neu) => (b) => lies(b.dateien, b.html.replace("<body", neu));
    const FAELLE = [
        ["hartes textContent", "C", mit('function p(el) { el.textContent = "Hallo Welt"; }')],
        ["mehrzeiliger Ausdruck", "C", mit('function p(el, an) { el.innerHTML = an +\n    zeile("Impostor"); }')],
        ["harter Chat", "C", mit("function p(n) { this._chatEcho(`Die Welt hört dich, ${n}!`); }")],
        ["hartes _el", "C", mit('function p() { this._el("button", { text: "Speichern" }); }')],
        [
            "harter Chat-Satz (describe)",
            "C",
            mit('function p() { return { program: [], describe: "Baum gepflanzt" }; }'),
        ],
        [
            "harte Rückgabe eines Satz-Bauers",
            "C",
            mit("class X { describeProgram(a) { return `lässt das Wetter zu ${a} wechseln`; } }"),
        ],
        [
            "harter Satz im Pfeil des Satz-Bauers",
            "C",
            mit('class X { _dslDescriptionTable() { return { abbau: () => "baut ein Bauwerk ab" }; } }'),
        ],
        ["harter title", "C", mit('function p(el) { el.setAttribute("title", "Schließen"); }')],
        [
            "harter Text am eigenen Helfer",
            "C",
            mit('function p(d) { const s = (k, t) => Object.assign(d, { className: k, textContent: t }); s("rot", `Folge ${d}`); }'), // prettier-ignore
        ],
        ["fremder Schlüssel", "K", mit('function p(el) { el.textContent = this._t("gibt.es.nicht"); }')],
        ["aufgelöste Chat-Zeile", "Z", mit('function p() { this._chatEcho(this._t("ui.abbrechen")); }')],
        ["fremder Schlüssel im DOM", "K", html('<body data-t="gibt.es.nicht"')],
        ["Zeile ohne Leser", "U", daten("const Z = {\n", 'const Z = {\n"ui.niemand-liest": ["Niemand", "Nobody"],\n')],
        ["Zeile ohne en", "T", daten(/("ui\.[^"]+": \["[^"]*"), "[^"]*"\]/, "$1]")],
        ["Wert nur in de", "T", daten(/("ui\.[^"]+": \["[^"]*)", /, '$1 {n}", ')],
        ["Rezept ohne Zeile", "F", daten('"gestalt.eiche": ["Eiche", "Oak"],', "")],
        ["Familie ohne Quelle", "F", mit("(x) => `hud.neu.${x}`")],
        ["Ort der DSL ohne Zeile", "F", daten(/\n\s*"tat\.ort\.at-origin": .*/, "")],
        ["Wetter-Wort ohne Zeile", "F", daten(/\n\s*"wetter\.foggy": .*/, "")],
        ["Welt des Ultiversums ohne Zeile", "F", daten(/\n\s*"ultiversum\.ferne": .*/, "")],
    ];
    const fehler = [];
    for (const [name, klasse, mut] of FAELLE) {
        const neu = befund(mut(echt)).filter((x) => !basis.has(x));
        if (!neu.length || !neu.every((x) => x.startsWith(klasse))) fehler.push(`${name} → ${neu[0] || "stumm"}`);
    }
    // die Gestalt ohne Tafel-Zeile (282205fc66 „wiederbewaldung“) nennt Schlüssel, Leser UND das Buch ihres Rezepts
    const ohne = befund(daten('"gestalt.eiche": ["Eiche", "Oak"],', "")(echt)).filter((x) => !basis.has(x));
    if (!ohne.some((x) => /^F: stamm\/[\w-]+\.js:\d+ „gestalt\.eiche“ fehlt in der Tafel \(Rezept im Buch \S+\)/.test(x)))
        fehler.push(`Gestalt ohne Tafel-Zeile nennt Leser und Buch nicht → ${ohne[0] || "stumm"}`);
    selbsttestEnde(fehler, `gate:sprache nennt ${FAELLE.length} Mutanten beim Namen (C · K · U · Z · T · F).`);
} else if (process.argv.includes("--schluessel")) {
    // DAS GLIED IM SCHUB (scripts/hooks/pre-push.cjs, Koordinator 15.12.): nur die Klassen, an denen der Leser in der Welt bricht —
    // ein Schlüssel ohne Text (K, F) und eine Tafel, die nicht lädt (T); ein harter Text (C) und eine Zeile ohne Leser (U) urteilt
    // gate:sprache, sie werfen nie
    const b = baum();
    const rot = befund(b).filter((x) => /^[KFT]:/.test(x));
    wandEnde(rot, `sprache im Schub — jeder gelesene Schlüssel trägt seinen Text (${Object.keys(b.Z).length} Zeilen der Tafel).`);
} else {
    const b = baum();
    wandEnde(
        befund(b),
        `gate:sprache — die Tafel trägt ${Object.keys(b.Z).length} Zeilen, kein Text geht an ihr vorbei.`
    );
}
