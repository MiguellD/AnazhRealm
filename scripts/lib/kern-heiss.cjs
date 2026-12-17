"use strict";
// DIE PROBE DER KERNE: HEISS TAUSCHBAR JA/NEIN MIT GRUND (giesserei1 9.12., Klasse „ein Kern reist nur kalt“; Wort des Koordinators:
// „Danach ist jeder Kern heiß tauschbar, und das bleibt so, weil die Probe im Haken jeden berührten Kern prüft“). Bis hier stand das
// Wissen nur in der Antwort eines Tauschs (`kaltVorab`, scripts/werkbank.cjs) und im Selbsttest der Tür (`kerneKalt`) — gelesen, wenn
// der Kopf schon an der Welt hing: phyto reiste als einziger Kern kalt (foundry-core.js 22 `const` am Kopf, zug1 b918ede2), jede
// Änderung an Pflanzen, Luft oder Gießerei lud die Welt kalt. Jetzt urteilt der Schub über jeden berührten Kern (scripts/hooks/pre-push.cjs,
// Glied `kern-heiss`), bevor er die Linie erreicht.
// Das Gesetz, je Zeile des Manifests (rein): ein Kern tauscht heiß, wenn (a) keine seiner Dateien eine lexikalische Bindung am Kopf trägt
// (`const` · `let` · `class` am Zeilenanfang — ECMA-262 2015 §15.1.8 GlobalDeclarationInstantiation: eine zweite Deklaration desselben
// lexikalischen Namens wirft SyntaxError, 0 erlaubt; `var` und `function` bindet ein zweites Laden neu) und (b) jede Datei einen
// Namensraum trägt, über den der Tausch die neue Fassung beweist (die Regel der Welt, stamm/studio-bruecke.js `_kernBuchArt`: die Zeile
// mit EINER Datei nennt ihn im Manifest, sonst `var __xCore =` · `root.__xCore =`; eine Familie ohne eigenen nimmt den der Datei nach
// ihr). Band: Erlang/OTP Compilation and Code Loading — je Modul höchstens 2 Fassungen, die neue gilt für jeden Ruf über den Namen
// des Moduls (erlang.org/doc/system/code_loading).
const fs = require("fs");
const path = require("path");

const KERN_NS = /(?:^var |\b(?:root|self|globalThis)\.)(__\w+Core)\s*=(?!=)/m;
const LEX = /^(?:const|let|class) /gm;
// die lexikalischen Bindungen am Kopf eines Texts (rein) → Zahl
const lexikalisch = (text) => (String(text || "").match(LEX) || []).length;

// DAS URTEIL EINER ZEILE (rein): `lies(datei)` → Text | null. → { id, heiss, gruende: [Satz] }
// Mutante „blind“: (a) zählt nicht — eine eingeschleuste Bindung bliebe heiß, der Selbsttest wird rot
function kernHeiss(zeile, lies, mutante = null) {
    const scripts = (zeile && zeile.scripts) || [];
    const texte = scripts.map((s) => lies(s));
    const gruende = [];
    scripts.forEach((s, i) => {
        if (texte[i] == null) return void gruende.push(`${s} fehlt im Baum`);
        const n = mutante === "blind" ? 0 : lexikalisch(texte[i]);
        if (n) gruende.push(`${s}: ${n} Top-Level-Bindungen (const · let · class) — ein zweites Laden bindet sie nicht neu`);
    });
    const ns = scripts.map((s, i) => (scripts.length === 1 ? zeile.ns || null : ((KERN_NS.exec(String(texte[i] || "")) || [])[1] || null)));
    for (let i = ns.length - 2; i >= 0; i--) if (!ns[i]) ns[i] = ns[i + 1];
    const ohne = scripts.filter((s, i) => !ns[i] && texte[i] != null);
    if (ohne.length) gruende.push(`kein Namensraum in ${ohne.join(", ")} (\`var __xCore =\` oder \`root.__xCore =\`) — der Tausch kann die neue Fassung nicht beweisen`); // prettier-ignore
    return { id: zeile && zeile.id, heiss: !gruende.length, gruende };
}
// DIE BERÜHRTEN KERNE (rein): je Zeile des Manifests, die eine der Dateien trägt (alle ohne `dateien`) → [{ id, heiss, gruende }]
function kerneUrteil(manifest, lies, dateien = null, mutante = null) {
    const M = Array.isArray(manifest) ? manifest : [];
    const nur = dateien ? new Set(dateien.map((d) => String(d).replace(/\\/g, "/"))) : null;
    return M.filter((c) => c && Array.isArray(c.scripts) && (!nur || c.scripts.some((s) => nur.has(s)))).map((c) => kernHeiss(c, lies, mutante)); // prettier-ignore
}
// DER LETZTE KALTE WEG (rein; Wort des Koordinators 9.12.: „Ein Kern, der von const zu var wechselt, darf genau einmal kalt reisen …
// Kein Flag, keine Ausnahme-Liste, die Bedingung ist der Befund der Probe“): die Probe nennt den Kern an der Linie KALT, weil eine seiner
// Dateien Bindungen am Kopf trägt, und am Kopf heiß — jede Welt, die ihn mit dem Text der Linie lud, hält diese Namen lexikalisch und
// nimmt den neuen Text nur kalt (stamm/studio-bruecke.js `kernTausch` → `neuLaden` beim Namen, huelle `seiteLexikalisch`); die Tür lädt
// sie EINMAL kalt aus der Linie, sobald der Kopf auf welt steht, danach tauscht er heiß. `lande` nimmt diesen Übergang als Annahme der
// Welt. → { id, dateien: [die Dateien der Zeile mit ihrer Brücke], grund } | null. Mutante „ohne-befund“: der Befund am Kopf zählt nicht
// (ein kalter Übergang zu einem weiter kalten Kopf ginge durch — `lande --selbsttest` fällt an ihr)
function kernUebergang(zeile, liesLinie, liesKopf, mutante = null) {
    if (!zeile || !Array.isArray(zeile.scripts)) return null;
    const lex = zeile.scripts.map((s) => [s, lexikalisch(liesLinie(s))]).filter(([, n]) => n);
    if (!lex.length || kernHeiss(zeile, liesLinie).heiss) return null;
    if (mutante !== "ohne-befund" && !kernHeiss(zeile, liesKopf).heiss) return null;
    const dateien = [...zeile.scripts, ...(zeile.bruecke ? [zeile.bruecke] : [])];
    return { id: zeile.id, dateien, grund: `${zeile.id}: an der Linie ${lex.map(([s, n]) => `${s} ${n}`).join(", ")} Bindungen am Kopf, am Kopf heiß (kern-heiss) — die Tür lädt jede Welt EINMAL kalt aus der Linie, danach heiß` }; // prettier-ignore
}
const zeileVon = (u) => `${u.id}: ${u.heiss ? "heiß" : "KALT — " + u.gruende.join(" · ")}`;

// DIE PROBE DER BÜCHER DES STAMMS (stoff2 9.12., Schlange A8: „stoff-gang, speicher-laden und stoff-material tauschen heiß statt neu
// zu laden“ — Wort des Koordinators: „ein kalter Weg nennt seinen Grund“). Bis hier wusste nur die Seite, ob ein Buch des Stamms heiß
// reist (stamm/studio-bruecke.js `stammTausch`): ein Buch ohne Naht-Ruf, eine Klasse, deren alte Fassung der Tausch nicht findet, ein
// nicht konfigurierbarer Getter, den der Kopf ändert, ein Kern, dessen Konstruktor wechselt — jedes fiel erst an der geteilten Welt.
// Das Gesetz, je Buch (rein; `lies(datei)` → Text am Kopf | null, `seite` die Bücher, die index.html lädt, `naht` die EINE Regel der
// Naht, `linie` der Text, den die Welt trägt | null). Der Profi: die Dart-VM nennt vor dem Tausch, was nur ein Neustart trägt
// (Flutter docs 2025, hot-reload: Initialisierer, main/initState; „Reloaded 1 of 448 libraries in 978 ms“); Vite liest die Grenze
// statisch im Text (`import.meta.hot.accept(`, vite.dev/guide/api-hmr); ECMA-262 ValidateAndApplyPropertyDescriptor: ein nicht
// konfigurierbarer Accessor wechselt get/set nie (TypeError, 0 erlaubt).
//  (a) die Seite lädt das Buch als Skript (sonst „kein tauschbares Buch der Seite“)
//  (b) der Kern (`KERN_BUCH`) trägt Klasse, Konstruktor und Naht in ihrer Form (`_kernZone`), und der Kopf ändert gegen die Linie
//      weder Konstruktor, Naht noch Boot (`_codeKern`) — das trägt nur ein Laden; jedes andere Buch trägt GENAU EINEN Naht-Ruf
//      `_stammZonen(AnazhRealm, [..])` auf oberster Ebene (sonst „der Text trägt keinen Naht-Ruf“)
//  (c) jede Klasse des Naht-Rufs steht als `class AnazhRealm_…` am Zeilenanfang — dort sucht der Tausch ihre alte Fassung (sonst wirft er
//      „Stamm-Zwilling“ an jedem Glied)
//  (d) kein Gesetz `Object.defineProperty(ies)(AnazhRealm, …)` ohne `configurable: true` am Kopf (platz7 9.12., FUND 47b4d055d3; bis hier
//      urteilte die Probe nur ein geändertes — 17 standen in sechs Büchern und hielten jeden Kopf an, der eines änderte): ein Gesetz an
//      AnazhRealm ist ein `static get` seiner Zone, die Naht trägt es konfigurierbar (ECMA-262 ClassDefinitionEvaluation) und jeder
//      Tausch nimmt es heiß. Der letzte kalte Weg (`buchUebergang`): an der Linie fest, am Kopf keines — jede Welt, die den Text der
//      Linie lud, trägt die Namen fest und lädt EINMAL (die Naht nennt `neuLaden` beim Namen), danach heiß
const STAMM_BUCH = /^stamm\/[\w-]+\.js$/;
const acorn = () => require("acorn");
const parse = (t) => acorn().parse(String(t), { ecmaVersion: "latest", sourceType: "script", allowHashBang: true });
// DIE EINE REGEL DER NAHT (rein): eine statische Methode der Naht als Funktion — gelesen aus ihrem Text, nie nachgebaut (der Weg von
// `seitenTeile`/`kaltBuecher` in scripts/werkbank.cjs). Fail-closed: trägt die Naht sie nicht, wirft die Probe beim Namen
function nahtRegel(text, name) {
    const q = String(text || "");
    const a = q.indexOf(`\n    static ${name}(`);
    const e = a < 0 ? -1 : q.indexOf("\n    }\n", a);
    const kopf = a < 0 ? null : /^\n {4}static \w+\(([^)]*)\) \{\n/.exec(q.slice(a, e));
    if (!kopf) throw new Error(`die Naht (stamm/studio-bruecke.js) trägt \`static ${name}\` nicht — die Probe der Bücher urteilt nur mit ihrer Regel`); // prettier-ignore
    return new Function(kopf[1], q.slice(a + kopf[0].length, e)); // eslint-disable-line no-new-func
}
function naht(text) {
    const kern = (/^AnazhRealm\.KERN_BUCH = "([\w/.-]+)";$/m.exec(String(text || "")) || [])[1];
    if (!kern) throw new Error("die Naht trägt `AnazhRealm.KERN_BUCH` nicht — die Probe kennt den Kern der Seite nicht");
    // der Code des Kerns ist `_codeKernRein` (rein): `_codeKern` ist sein Gedächtnis an `AnazhRealm` (1155d84e43), das die Probe ohne Seite nicht trägt
    return { kern, codeKern: nahtRegel(text, "_codeKernRein"), kernZone: nahtRegel(text, "_kernZone") };
}
// die Bücher, die die Seite lädt (index.html, `<script src="stamm/…">`) → Set
const seiteVon = (html) => new Set([...String(html || "").matchAll(/<script[^>]*\ssrc="(stamm\/[\w-]+\.js)(?:\?[^"]*)?"/g)].map((m) => m[1])); // prettier-ignore
// die Gesetze an AnazhRealm auf oberster Ebene (rein) → Map(Name → { konfig, glied: { get, set, value } als Text })
function gesetze(text, baum) {
    const aus = new Map();
    const q = String(text);
    const deskriptor = (name, o) => {
        if (!o || o.type !== "ObjectExpression") return;
        const glied = {};
        let konfig = false;
        for (const p of o.properties) {
            const k = p.key && (p.key.name || p.key.value);
            if (k === "configurable") konfig = p.value.type === "Literal" && p.value.value === true;
            else if (k === "get" || k === "set" || k === "value") glied[k] = q.slice(p.start, p.end);
        }
        aus.set(name, { konfig, glied });
    };
    for (const s of baum.body) {
        const c = s.type === "ExpressionStatement" && s.expression.type === "CallExpression" ? s.expression : null;
        const f = c && c.callee.type === "MemberExpression" && c.callee.object.name === "Object" ? c.callee.property.name : null;
        if (!f || !c.arguments[0] || c.arguments[0].name !== "AnazhRealm") continue;
        if (f === "defineProperty" && c.arguments[1] && c.arguments[1].type === "Literal") deskriptor(String(c.arguments[1].value), c.arguments[2]); // prettier-ignore
        if (f === "defineProperties" && c.arguments[1] && c.arguments[1].type === "ObjectExpression")
            for (const p of c.arguments[1].properties) deskriptor(String(p.key.name || p.key.value), p.value);
    }
    return aus;
}
// DIE FESTEN GESETZE EINES TEXTS (rein) → [Name]: die Gesetze an AnazhRealm auf oberster Ebene ohne `configurable: true`; der Baum nur,
// wo die Zeile `Object.defineProperty(ies)(AnazhRealm,` in Spalte 0 steht (sonst kostet es kein Zerlegen). Wirft am Text, der nicht parst
const GESETZ_ZEILE = /^Object\.definePropert(?:y|ies)\(AnazhRealm,/m;
const gesetzeFest = (text) => (GESETZ_ZEILE.test(String(text || "")) ? [...gesetze(text, parse(text))].filter(([, g]) => !g.konfig).map(([k]) => k) : []); // prettier-ignore
// DAS URTEIL EINES BUCHS (rein) →{ id, heiss, gruende: [Satz] }. Mutante „blind“: (b)–(d) zählen nicht — ein Buch ohne Naht-Ruf bliebe
// heiß, der Selbsttest wird rot
function buchHeiss(datei, text, { seite, naht: N, linie = null }, mutante = null) {
    const gruende = [];
    if (text == null) return { id: datei, heiss: false, gruende: [`${datei} fehlt im Baum`] };
    if (!STAMM_BUCH.test(datei) || !seite.has(datei)) gruende.push(`die Seite lädt ${datei} nicht als Skript (index.html) — kein tauschbares Buch der Seite`); // prettier-ignore
    const blind = mutante === "blind";
    if (datei === N.kern) {
        const zn = N.kernZone(text);
        if (zn.fehlt && !blind) gruende.push(`der Kern: ${zn.fehlt}`);
        const za = linie != null && !zn.fehlt ? N.kernZone(linie) : null;
        const fest = za && !za.fehlt ? ["konstruktor", "naht", "boot"].filter((k) => N.codeKern(za[k]) !== N.codeKern(zn[k])) : [];
        if (fest.length && !blind) gruende.push(`der Kern wechselt gegen die Linie, was nur ein Laden trägt: ${fest.join(", ")}`);
    } else {
        // der Naht-Ruf steht auf oberster Ebene in Spalte 0 (so schreibt ihn jedes Buch, `stamm.cjs zonenRuf`) — kein Baum nötig: die
        // ganze Zerlegung je Buch trug ≈ 3,4 s für 76 Bücher, der Haken hat 15 s für alle Glieder (Prettier parst jedes Buch ohnehin)
        const rufe = [...String(text).matchAll(/^_stammZonen\((\w+), \[([^\]]*)\]\);?[ \t]*$/gm)];
        if ((rufe.length !== 1 || rufe[0][1] !== "AnazhRealm") && !blind) gruende.push(`${rufe.length} Naht-Rufe \`_stammZonen(AnazhRealm, [..])\` auf oberster Ebene, Soll 1 — der Tausch findet die Glieder des Buchs nicht`); // prettier-ignore
        const klassen = new Set([...String(text).matchAll(/^class (AnazhRealm_\w+)\b/gm)].map((m) => m[1]));
        const zone = rufe.flatMap((m) => m[2].split(",").map((n) => n.trim()).filter(Boolean));
        const fremd = zone.filter((n) => !klassen.has(n));
        if (fremd.length && !blind) gruende.push(`die Klasse ${fremd.join(", ")} steht nicht als \`class AnazhRealm_…\` am Zeilenanfang — der Tausch findet ihre alte Fassung nicht (Stamm-Zwilling)`); // prettier-ignore
    }
    // (d) die festen Gesetze am Kopf — gleich, ob der Kopf sie ändert: jedes hält den nächsten, der es ändert
    if (!blind) {
        let fest = [];
        try {
            fest = gesetzeFest(text);
        } catch (e) {
            gruende.push(`${datei} parst nicht: ${e.message}`);
        }
        if (fest.length) gruende.push(`${fest.join(", ")} steht ohne configurable an AnazhRealm (\`Object.defineProperty\`, Default false) — kein Tausch ändert ${fest.length > 1 ? "sie" : "es"} je; als \`static get\` in die Klasse der Zone, die Naht trägt es heiß`); // prettier-ignore
    }
    return { id: datei, heiss: !gruende.length, gruende };
}
// DER LETZTE KALTE WEG EINES BUCHS (rein; das Muster von `kernUebergang`): an der Linie trägt das Buch feste Gesetze, am Kopf keines und
// ist heiß — jede Welt, die den Text der Linie lud, trägt die Namen fest (ECMA-262: kein Tausch ändert sie), die Naht lädt sie EINMAL
// (`neuLaden` beim Namen, stamm/studio-bruecke.js `stammTausch`), danach tauscht sie heiß; `lande` nimmt den Übergang als Annahme der
// Welt. `umfeld`: { seite, naht } wie bei `buchHeiss`. → { id, dateien, grund } | null. Mutante „ohne-befund“: der Kopf zählt nicht (ein
// Übergang zu einem weiter festen Kopf ginge durch — der Selbsttest fällt an ihr)
function buchUebergang(datei, linie, kopf, umfeld, mutante = null) {
    if (linie == null || kopf == null || !STAMM_BUCH.test(String(datei))) return null;
    let alt;
    try {
        alt = gesetzeFest(linie);
    } catch {
        return null;
    }
    if (!alt.length) return null;
    // das Urteil des Kopfs, wo es schon steht (`umfeld.heiss`, die Probe der Bücher), sonst hier — kein Buch zweimal geparst
    if (mutante !== "ohne-befund" && !(umfeld.heiss != null ? umfeld.heiss : buchHeiss(datei, kopf, { ...umfeld, linie }).heiss)) return null;
    return { id: datei, dateien: [datei], grund: `${datei}: an der Linie ${alt.length} Gesetze ohne configurable (${alt.join(", ")}), am Kopf heiß (kern-heiss) — die Naht lädt jede Welt EINMAL, danach heiß` }; // prettier-ignore
}
// DIE BERÜHRTEN BÜCHER (rein bis auf `lies`): `lies(datei)` am Kopf, `liesLinie(datei)` an der Linie | null → [{ id, heiss, gruende }]
function buecherUrteil(dateien, lies, liesLinie = () => null, mutante = null) {
    const N = naht(lies("stamm/studio-bruecke.js"));
    const seite = seiteVon(lies("index.html"));
    return dateien.filter((d) => STAMM_BUCH.test(d)).map((d) => buchHeiss(d, lies(d), { seite, naht: N, linie: liesLinie(d) }, mutante)); // prettier-ignore
}

// DER SELBSTTEST: gebaute Fälle (eine Datei mit Namensraum, eine Familie, eine Familie ohne Kern, eine Bindung am Kopf) und der Baum
// selbst — jeder Kern des Manifests heiß, und je Kern die MUTANTE „eingeschleuste Bindung“ (eine `const` am Kopf seiner letzten Datei)
// wird rot. → [Fehler]
function selbsttest(wurzel, mutante = null) {
    const f = [];
    const T = { "a.js": "var __aCore = {};\nfunction a() {}\n", "f1.js": "(function (root) {\n    const x = 1;\n})(this);\n", "k.js": "(function (root) {\n    root.__kCore = {};\n})(this);\n", "g.js": "var __gCore = { a: 1 };\nvar W = {};\n", "lex.js": "var __lCore = {};\nconst W = {};\nclass K {}\n", "nackt.js": "function b() {}\n" }; // prettier-ignore
    const lies = (d) => (d in T ? T[d] : null);
    const u = (z) => kernHeiss(z, lies, mutante);
    if (!u({ id: "a", scripts: ["a.js"], ns: "__aCore" }).heiss) f.push("eine Datei mit Namensraum steht kalt");
    if (!u({ id: "p", scripts: ["f1.js", "k.js", "g.js"] }).heiss) f.push("eine Familie vor ihrem Kern (die Zeile von phyto) steht kalt");
    if (u({ id: "n", scripts: ["k.js", "nackt.js"] }).heiss) f.push("eine Datei ohne Namensraum am Ende der Zeile steht heiß");
    const L = u({ id: "l", scripts: ["lex.js"], ns: "__lCore" });
    if (L.heiss || !/2 Top-Level-Bindungen/.test(L.gruende.join())) f.push(`zwei Bindungen am Kopf (const, class): ${zeileVon(L)}, Soll KALT mit 2`); // prettier-ignore
    if (wurzel) {
        const M = JSON.parse(fs.readFileSync(path.join(wurzel, "cores.manifest.json"), "utf8"));
        const liesB = (d) => (fs.existsSync(path.join(wurzel, d)) ? fs.readFileSync(path.join(wurzel, d), "utf8") : null);
        for (const k of kerneUrteil(M, liesB, null, mutante)) if (!k.heiss) f.push(`der Baum: ${zeileVon(k)}`);
        for (const c of M) {
            const letzte = c.scripts[c.scripts.length - 1];
            const m = kernHeiss(c, (d) => (d === letzte ? "const __mutante = 1;\n" + liesB(d) : liesB(d)), mutante);
            if (m.heiss) f.push(`die Mutante „eingeschleuste Bindung“ in ${letzte} bleibt heiß — die Probe misst nichts`);
        }
    }
    // DIE BÜCHER DES STAMMS (stoff2): gebaute Fälle an der Regel der Naht des Baums, dann jedes Buch, das die Seite lädt — heiß; und je
    // Buch die MUTANTE „ohne Naht-Ruf“ (der Kern: „ohne Klasse“), die rot werden muss
    if (wurzel) {
        const liesB = (d) => (fs.existsSync(path.join(wurzel, d)) ? fs.readFileSync(path.join(wurzel, d), "utf8") : null);
        const N = naht(liesB("stamm/studio-bruecke.js"));
        const seite = seiteVon(liesB("index.html"));
        const buch = "class AnazhRealm_t_b {\n    _a() {\n        return 1;\n    }\n}\n_stammZonen(AnazhRealm, [AnazhRealm_t_b]);\n";
        const get = (g, k = "") => `${buch}Object.defineProperty(AnazhRealm, "X", {\n    get() {\n        return ${g};\n    },${k}\n});\n`;
        const kern = (c, m) => `var a;\nclass AnazhRealm {\n    constructor() {\n        this.a = ${c};\n    }\n    m() {\n        return ${m};\n    }\n}\nfunction _stammZonen(Ziel, zonen) {\n    return 0;\n}\n`; // prettier-ignore
        const S = new Set([...seite, "stamm/t-b.js"]);
        const u = (d, t, linie = null) => buchHeiss(d, t, { seite: S, naht: N, linie }, mutante);
        const soll = (x, heiss, rx, was) => (x.heiss !== heiss || (rx && !rx.test(x.gruende.join(" · ")))) && f.push(`${was}: ${zeileVon(x)}`); // prettier-ignore
        soll(u("stamm/t-b.js", buch), true, null, "ein Buch mit Naht-Ruf steht kalt");
        soll(u("stamm/t-b.js", buch.replace(/\n_stammZonen[^\n]*\n/, "\n")), false, /0 Naht-Rufe/, "ein Buch ohne Naht-Ruf");
        soll(u("stamm/t-b.js", buch.replace("class AnazhRealm_t_b", "class TB").replace("[AnazhRealm_t_b]", "[TB]")), false, /Stamm-Zwilling/, "eine Klasse ohne AnazhRealm_"); // prettier-ignore
        soll(u("stamm/t-c.js", buch), false, /lädt stamm\/t-c\.js nicht/, "ein Buch, das die Seite nicht lädt");
        soll(u("stamm/t-b.js", get(2), get(1)), false, /X steht ohne configurable/, "ein nicht konfigurierbarer Getter, den der Kopf ändert"); // prettier-ignore
        soll(u("stamm/t-b.js", get(1), get(1)), false, /X steht ohne configurable/, "ein nicht konfigurierbarer Getter, den der Kopf lässt (er hält den nächsten)"); // prettier-ignore
        soll(u("stamm/t-b.js", get(1)), false, /X steht ohne configurable/, "ein nicht konfigurierbarer Getter ohne Linie");
        soll(u("stamm/t-b.js", get(2, "\n    configurable: true,"), get(1, "\n    configurable: true,")), true, null, "ein konfigurierbarer Getter, den der Kopf ändert"); // prettier-ignore
        const zone = buch.replace("    _a() {", "    static get X() {\n        return 2;\n    }\n    _a() {");
        soll(u("stamm/t-b.js", zone, get(1)), true, null, "ein Gesetz als `static get` der Zone");
        const ub = (kopf, linie, m = mutante) => buchUebergang("stamm/t-b.js", linie, kopf, { seite: S, naht: N }, m);
        if (!/1 Gesetze ohne configurable \(X\)/.test((ub(zone, get(1)) || {}).grund)) f.push(`der Übergang fest → Zone wird nicht befunden: ${JSON.stringify(ub(zone, get(1)))}`); // prettier-ignore
        if (ub(zone, zone)) f.push("ein Buch, das an der Linie schon heiß war, trägt einen Übergang");
        if (ub(get(2), get(1))) f.push("ein Übergang zu einem weiter festen Kopf wird befunden");
        if (!ub(get(2), get(1), "ohne-befund")) f.push("Mutante „ohne-befund“ hält den weiter festen Kopf auch — der Fall misst nichts");
        soll(u(N.kern, kern(1, 2), kern(1, 1)), true, null, "der Kern ändert eine Methode");
        soll(u(N.kern, kern(2, 1), kern(1, 1)), false, /konstruktor/, "der Kern ändert seinen Konstruktor");
        soll(u(N.kern, kern(1, 1).replace("constructor() {", "constructor(x) {")), false, /in ihrer Form/, "ein Kern ohne Konstruktor in seiner Form"); // prettier-ignore
        for (const d of [...seite].sort()) {
            const t = liesB(d);
            const x = buchHeiss(d, t, { seite, naht: N }, mutante);
            if (!x.heiss) f.push(`der Baum: ${zeileVon(x)}`);
            const m = d === N.kern ? t.replace("\nclass AnazhRealm {\n", "\nclass AnazhRealmX {\n") : t.replace(/\n_stammZonen\(AnazhRealm, \[/, "\n_stammZonenX(AnazhRealm, ["); // prettier-ignore
            if (buchHeiss(d, m, { seite, naht: N }, mutante).heiss) f.push(`die Mutante „ohne Naht-Ruf“ in ${d} bleibt heiß — die Probe misst nichts`); // prettier-ignore
        }
    }
    return f;
}

// WAS ALS TEXT REIST, TRÄGT SICH SELBST (17.12., 54a1475015: der Form-Werker warf in jeder Welt „ENTWURF_KERN_ROH is not defined“):
// die Werker-Quelle des Einbaus (samen-core entwurfWerkerQuelle) lädt in einem LEEREN Kontext (node vm, kein Name des Moduls sichtbar)
// und baut eine Seite der Weiterreich-Form (WELT.KERN.build(p, ...a) → KERN.build(p, naehe), wie vulkanausbruch-b) → null oder der
// Satz des Bruchs; nie im Browser (die Seite verbietet eval, 254f9b69ec lud deshalb nirgends). Schwelle 0 Würfe
const WERKER_PROBE = "const KERN = { build(p, naehe) { return naehe > 0 ? 7 : 0; } };\nconst WELT = { KERN: { build: (p, ...a) => KERN.build(p, ...a) } };"; // prettier-ignore
function werkerLaedt(quelle) {
    let bau = null;
    try {
        const self = { postMessage: (m) => (bau = m) };
        require("vm").runInNewContext(quelle, { self }, { timeout: 2000 });
        self.onmessage({ data: { id: 1, w: {}, auge: { cx: 0, cy: 0, cz: 0, pix: 1, naehe: 6 }, lage: null } });
    } catch (e) {
        return "die Werker-Quelle wirft beim Laden — " + String((e && e.message) || e);
    }
    return bau && bau.bau === 7 ? null : "die Werker-Quelle baut nicht — " + String((bau && bau.fehler) || "keine Antwort").split("\n")[0]; // prettier-ignore
}
// → null oder der Bruch der Werker-Quelle des Kerns im Baum; `mutante`: ein Name des Moduls vor dem Ruf (der fehlende Vorspann)
function werkerUrteil(wurzel, mutante = null) {
    const SC = require(path.join(wurzel, "samen-core.js")) || globalThis.__samenCore;
    const q = (SC.entwurfWerkerQuelle || globalThis.__samenCore.entwurfWerkerQuelle)(WERKER_PROBE, ["KERN", "WELT"]);
    return werkerLaedt(mutante ? q.replace("const __E", mutante + "\nconst __E") : q);
}

if (require.main === module) {
    const t0 = process.hrtime.bigint(); // die Uhr der Probe selbst (ohne den Start von node): der Haken hat 15 s für alle Glieder
    const wurzel = path.resolve(__dirname, "..", "..");
    if (process.argv.includes("--selbsttest")) {
        const f = selbsttest(wurzel);
        if (!selbsttest(wurzel, "blind").length) f.push("die Mutante „blind“ (die Bindungen zählen nicht) bleibt grün — der Selbsttest misst nichts");
        const wk = werkerUrteil(wurzel);
        if (wk) f.push("die Werker-Quelle des Einbaus: " + wk);
        if (!werkerUrteil(wurzel, "ENTWURF_KERN_ROH.get(1);")) f.push("die Mutante „ENTWURF_KERN_ROH.get(1);“ (ein Name des Moduls im Werker) bleibt grün");
        if (f.length) {
            console.error("SELBSTTEST ROT — " + f.join(" · "));
            process.exit(1);
        }
        console.log("SELBSTTEST GRÜN — jeder Kern des Manifests und jedes Buch des Stamms, das die Seite lädt, tauscht heiß (keine const · let · class am Kopf eines Kerns, je Datei ein Namensraum; je Buch EIN Naht-Ruf, seine Klassen als `class AnazhRealm_…`, kein Gesetz an AnazhRealm ohne configurable (jedes ein `static get` seiner Zone; fest an der Linie → am Kopf in der Zone ist der Übergang, ein weiter fester Kopf nicht), kein Konstruktor des Kerns, der wechselt); eine eingeschleuste Bindung je Kern und ein fehlender Naht-Ruf je Buch werden rot, die Mutante „blind“ fällt"); // prettier-ignore
        process.exit(0);
    }
    // `node scripts/lib/kern-heiss.cjs [datei …] [--gegen <rev>]` — die Kerne und die Bücher des Stamms der Dateien (ohne Datei: alle), je
    // Zeile heiß oder KALT mit Grund, gegen den Text der Linie (`--gegen`, sonst origin/welt); ein kalter hält
    const M = JSON.parse(fs.readFileSync(path.join(wurzel, "cores.manifest.json"), "utf8"));
    const a = process.argv.slice(2);
    const gegen = a.includes("--gegen") ? a[a.indexOf("--gegen") + 1] : "origin/welt";
    const dateien = a.filter((x, i) => !x.startsWith("--") && a[i - 1] !== "--gegen").map((d) => d.replace(/\\/g, "/"));
    const liesB = (d) => (fs.existsSync(path.join(wurzel, d)) ? fs.readFileSync(path.join(wurzel, d), "utf8") : null);
    const U = kerneUrteil(M, liesB, dateien.length ? dateien : null);
    const bd = (dateien.length ? dateien : [...seiteVon(liesB("index.html"))].sort()).filter((d) => STAMM_BUCH.test(d));
    // die Texte der Linie in EINEM Ruf (`git cat-file --batch`; je Buch ein `git show` kostete am belasteten Gerät Sekunden) — und nur
    // die Bücher, deren Blob an der Linie ein anderer ist als im Baum (`git ls-tree`; die Kennung nach git: sha1 von „blob <n>\0“ + Text,
    // die Zeilenenden sind LF, .gitattributes): ein Buch gleich der Linie hat weder Übergang noch Urteil gegen sie (alle 76: 14 MB, 1,5 s)
    const linie = new Map();
    const C = require("child_process");
    const blobVon = (d) => { try { const t = fs.readFileSync(path.join(wurzel, d)); return require("crypto").createHash("sha1").update(`blob ${t.length}\0`).update(t).digest("hex"); } catch { return null; } }; // prettier-ignore
    const lt = bd.length ? C.spawnSync("git", ["-C", wurzel, "ls-tree", gegen, "--", ...bd], { maxBuffer: 1 << 24, windowsHide: true }) : null; // prettier-ignore
    if (lt && lt.status !== 0) {
        console.error(`HAKEN: kein Urteil — git ls-tree ${gegen} endet mit ${lt.status} (${String(lt.stderr || lt.error || "").trim().slice(0, 160)})`); // prettier-ignore
        process.exit(1);
    }
    const anLinie = new Map(String(lt ? lt.stdout : "").split("\n").filter(Boolean).map((z) => [z.split("\t")[1], z.split(/\s+/)[2]])); // prettier-ignore
    const anders = bd.filter((d) => !anLinie.has(d) || anLinie.get(d) !== blobVon(d));
    for (const d of bd) if (anLinie.has(d) && !anders.includes(d)) linie.set(d, liesB(d));
    if (anders.length) {
        const g = C.spawnSync("git", ["-C", wurzel, "cat-file", "--batch"], { input: anders.map((d) => `${gegen}:${d}`).join("\n") + "\n", maxBuffer: 1 << 29, windowsHide: true }); // prettier-ignore
        // ohne die Texte der Linie steht kein Urteil gegen sie — laut und haltend, nie still gegen nichts geurteilt
        if (g.status !== 0) {
            console.error(`HAKEN: kein Urteil — git cat-file --batch gegen ${gegen} endet mit ${g.status} (${String(g.stderr || g.error || "").trim().slice(0, 160)})`); // prettier-ignore
            process.exit(1);
        }
        const b = g.stdout;
        let i = 0;
        for (const d of anders) {
            const nl = b.indexOf(10, i);
            if (nl < 0) break;
            const kopf = b.slice(i, nl).toString().split(" ");
            if (kopf[1] !== "blob") {
                i = nl + 1;
                continue;
            }
            const n = Number(kopf[2]);
            linie.set(d, b.slice(nl + 1, nl + 1 + n).toString("utf8"));
            i = nl + 1 + n + 1;
        }
    }
    const B = buecherUrteil(bd, liesB, (d) => (linie.has(d) ? linie.get(d) : null));
    const kalt = U.filter((u) => !u.heiss);
    const kaltB = B.filter((u) => !u.heiss);
    // die festen Gesetze am Kopf (Soll 0) und der letzte kalte Weg je Buch, das an der Linie welche trug
    const umfeld = { seite: seiteVon(liesB("index.html")), naht: naht(liesB("stamm/studio-bruecke.js")) };
    const fest = bd.reduce((n, d) => n + (() => { try { return gesetzeFest(liesB(d)).length; } catch { return 0; } })(), 0); // prettier-ignore
    const ueber = bd.map((d) => buchUebergang(d, linie.get(d), liesB(d), { ...umfeld, heiss: (B.find((u) => u.id === d) || {}).heiss })).filter(Boolean); // prettier-ignore
    console.log(`KERNE ${U.length ? U.map(zeileVon).join(" · ") : "keiner berührt"}`);
    console.log(`BÜCHER ${B.length ? `${B.length - kaltB.length} von ${B.length} heiß (gegen ${gegen}) · Gesetze ohne configurable ${fest}${kaltB.length ? " · " + kaltB.map(zeileVon).join(" · ") : ""}` : "keines berührt"} · ${Math.round(Number(process.hrtime.bigint() - t0) / 1e6)} ms`); // prettier-ignore
    if (ueber.length) console.log(`ÜBERGANG ${ueber.map((u) => u.grund).join(" · ")}`);
    if (kalt.length) console.error(`HAKEN: ${kalt.map((u) => u.id).join(", ")} reist nur kalt — jede Änderung lädt die Welt; die Bindung fällt in den Namensraum oder wird \`var\` (foundry-core.js Kopf)`); // prettier-ignore
    if (kaltB.length) console.error(`HAKEN: ${kaltB.map((u) => u.id).join(", ")} reist nur kalt — die Seite lädt die Welt neu (stamm/studio-bruecke.js stammTausch); der Grund steht oben beim Namen`); // prettier-ignore
    const werker = !dateien.length || dateien.includes("samen-core.js") ? werkerUrteil(wurzel) : null;
    if (werker) console.error(`HAKEN: samen-core.js entwurfWerkerQuelle — ${werker} (was als Text reist, trägt sich selbst: kein Name des Moduls im Werker)`); // prettier-ignore
    if (kalt.length || kaltB.length || werker) process.exit(1);
}
module.exports = { kernHeiss, kerneUrteil, kernUebergang, lexikalisch, KERN_NS, buchHeiss, buecherUrteil, buchUebergang, gesetzeFest, naht, seiteVon, selbsttest }; // prettier-ignore
