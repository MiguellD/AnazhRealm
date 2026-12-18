"use strict";
// entwurf saug <gegenstand> — EIN Griff vom Entwurfs-Ordner zur Lücken-Liste (SCHLANGE A69, Glied D8/Rezept).
// Ein Entwurf mit Block (`// KERN-ANFANG` … `// KERN-ENDE`, artifacts/meister-0812/freier-entwurf.md Z. 7–13) läuft im vm:
// lehren(p) n von m · build(p, naehe) Dreiecke und ms an drei Nähen · jeder unbesäte Zufall mit Zeile. Ein Entwurf ohne
// Block bekommt dieselbe Liste aus seinem Quelltext (Funktionen, rein, PARAMETER, Renderer, Bühne) — nie ein stilles Leer.
// Jede Lücke nennt den Leser in Studio und Welt mit Datei:Zeile, frisch aus der Datei gelesen (Khronos glTF-Validator 2.0:
// jeder Befund trägt Zeiger + Schwere), und einen Vorschlag aus dem Entwurf selbst; die Antwort steht in ≤ 10 s
// (Nielsen 1993, Usability Engineering §5.5: 10 s hält die Aufmerksamkeit).
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const WURZEL = path.resolve(__dirname, "..", "..");
require(path.join(WURZEL, "samen-core.js")); // A84: Tafel und Term des Alters aus dem EINEN Samen-Kern (Stempel der Welt und Aufsauger)
const SAMEN = globalThis.__samenCore;
// (A147) `--ordner <pfad>` liest die Entwürfe eines fremden Baums — nur lesend: der Griff schreibt dort keine Bindung
const ORDNER_FREMD = require.main === module && process.argv.includes("--ordner") ? path.resolve(process.argv[process.argv.indexOf("--ordner") + 1]) : null;
const ORDNER = ORDNER_FREMD || path.join(WURZEL, "artifacts", "entwurf");
const NAEHEN = [1, 0.3, 0.05];
const FRIST_MS = 10000;
const BAU_MS = 1500;
// (platz2, A95) die Frist ALLER Rufe in den Block eines Saugs (Lauf, derive, lehren, build, Abgleich) — der Rest der 10 s gehört dem Griff
const BLOCK_MS = 8000;

// (rein) Zeile (1-basiert) des Zeichens i
const zeileAn = (src, i) => {
    let n = 1;
    for (let k = 0; k < i && k < src.length; k++) if (src.charCodeAt(k) === 10) n++;
    return n;
};
// (rein) vom ersten `{` ab i bis zur schließenden Klammer (Zeichenketten und Kommentare übersprungen) → Ende-Index
function klammerEnde(src, i) {
    let k = src.indexOf("{", i);
    if (k < 0) return -1;
    let tiefe = 0;
    for (; k < src.length; k++) {
        const c = src[k];
        if (c === "/" && src[k + 1] === "/") {
            k = src.indexOf("\n", k);
            if (k < 0) return -1;
            continue;
        }
        if (c === "/" && src[k + 1] === "*") {
            k = src.indexOf("*/", k + 2) + 1;
            if (k <= 0) return -1;
            continue;
        }
        if (c === '"' || c === "'" || c === "`") {
            let e = k + 1;
            while (e < src.length && src[e] !== c) e += src[e] === "\\" ? 2 : 1;
            k = e;
            continue;
        }
        if (c === "{") tiefe++;
        else if (c === "}" && --tiefe === 0) return k + 1;
    }
    return -1;
}

// (rein) der Block zwischen den Marken, mit seiner Anfangs-Zeile
function kernBlock(src) {
    const a = src.indexOf("// KERN-ANFANG");
    const e = src.indexOf("// KERN-ENDE");
    if (a < 0 || e < 0 || e < a) return null;
    return { text: src.slice(a, e), zeile: zeileAn(src, a) };
}
// (rein, A147) der Welt-Block des Ergänzers hinter KERN-ENDE (WELT-ANFANG … WELT-ENDE), leer ohne ihn — derselbe Schnitt wie samen-core entwurfWeltBlock
function weltText(src) {
    const k = src.indexOf("// KERN-ENDE"),
        a = k < 0 ? -1 : src.indexOf("// WELT-ANFANG", k),
        b = a < 0 ? -1 : src.indexOf("// WELT-ENDE", a);
    return b < 0 ? "" : "\n" + src.slice(a, b);
}

// was eine Funktion unrein macht: DOM, GPU, Uhr der Maschine, unbesäter Zufall, Netz
const UNREIN = /\b(gl|ctx|document|window|location|navigator|THREE|performance|localStorage|renderer|canvas)\.|requestAnimationFrame|Math\.random|Date\.now|new Date\b|addEventListener|getContext|fetch\(/;

// (rein) alle benannten Funktionen des Quelltexts: function name( · name = (…) => · name = function(
function funktionen(src) {
    const aus = [];
    const re = /\bfunction\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(|\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function\b|\([^()]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/g;
    let m;
    while ((m = re.exec(src))) {
        const name = m[1] || m[2];
        const kopfEnde = re.lastIndex;
        const pfeil = /=>\s*$/.test(src.slice(m.index, kopfEnde));
        let ende;
        if (pfeil && src.slice(kopfEnde).match(/^\s*\{/)) ende = klammerEnde(src, kopfEnde);
        else if (pfeil) {
            const z = src.indexOf("\n", kopfEnde);
            ende = z < 0 ? src.length : z;
        } else ende = klammerEnde(src, kopfEnde);
        if (ende < 0) ende = Math.min(src.length, kopfEnde + 200);
        const rumpf = src.slice(m.index, ende);
        const u = rumpf.match(UNREIN);
        aus.push({ name, zeile: zeileAn(src, m.index), rein: !u, grund: u ? u[0] : "" });
    }
    return aus;
}

// (rein) die erste Zeile, auf die eines der Muster passt → { zeile, text, treffer }
function ersteZeile(src, muster) {
    const zeilen = src.split("\n");
    for (const re of muster)
        for (let i = 0; i < zeilen.length; i++) {
            const m = zeilen[i].match(re);
            if (m) return { zeile: i + 1, text: zeilen[i].slice(Math.max(0, m.index - 30), m.index + 70).trim(), treffer: m[1] !== undefined ? m[1] : m[0] };
        }
    return null;
}
// (rein) alle Zeilen mit Muster
function alleZeilen(src, re) {
    const aus = [];
    src.split("\n").forEach((z, i) => {
        if (re.test(z)) aus.push(i + 1);
    });
    return aus;
}

// (rein) die Liste aus dem Quelltext: Funktionen, rein, PARAMETER, Renderer, Bühne, Saat, Zufall
function saugQuelltext(src) {
    const fn = funktionen(src);
    const renderer = ersteZeile(src, [/(WebGPURenderer)/, /(WebGLRenderer)/, /getContext\(\s*["'](webgl2)/, /getContext\(\s*["'](webgl)/, /getContext\(\s*["'](2d)/]);
    return {
        funktionen: fn.length,
        rein: fn.filter((f) => f.rein).length,
        liste: fn,
        parameter: ersteZeile(src, [/\bconst\s+(PARAMETER)\b/, /\bconst\s+(PARAMS|PRESETS|POPS|CFG|CONFIG|params|P)\s*=\s*(?:Object\.assign\()?\{\s*(?:$|[^}]*?\w\s*:\s*[-+'".\d])/, /(URLSearchParams)/, /(new\s+GUI|lil-gui|dat\.GUI)/]),
        renderer: renderer ? Object.assign(renderer, { art: renderer.treffer === "WebGPURenderer" ? "three WebGPU" : renderer.treffer === "WebGLRenderer" ? "three WebGL" : "roh " + renderer.treffer }) : null,
        kamera: ersteZeile(src, [/PerspectiveCamera\(\s*([\d.]+)/, /\bfov\s*[:=]\s*([\d.]+)/i, /\b(persp)\s*\(/, /\b(ortho)\s*\(/, /\b(camera|kamera|cam)\b/i]),
        belichtung: ersteZeile(src, [/toneMappingExposure\s*=\s*([^;\n]+)/, /\bexposure\s*[:=]\s*([\d.]+)/i, /\b(ACESFilmic|Reinhard|AgX)/i, /\b(belichtung|tonemap)/i]),
        sonne: ersteZeile(src, [/(DirectionalLight)/, /\b(sunDir|sonnenDir|sun_dir|uSun|sonne)\b/i, /\b(sun|light)\b/i]),
        boden: ersteZeile(src, [/(PlaneGeometry)/, /\b(ground|boden|floor|terrain|gelaende)\b/i]),
        uhr: ersteZeile(src, [/(performance\.now)/, /(requestAnimationFrame)/, /(Date\.now)/, /\b(uTime|time|zeit)\b/]),
        saat: ersteZeile(src, [/\b(mulberry\w*|xorshift\w*|sfc32|splitmix\w*|hash\w*)\s*\(/i, /\b(seed|saat)\b/i]),
        stoffe: ersteZeile(src, [/(MeshPhysicalMaterial|MeshStandardMaterial|MeshBasicMaterial|ShaderMaterial|NodeMaterial)/, /\b(material|stoff|albedo|baseColor)\w*\b/i]),
        titel: ersteZeile(src, [/<title>([^<]*)<\/title>/i]),
        zufall: alleZeilen(src, /Math\.random/),
    };
}

// (rein) der Wert eines Parameter-Eintrags · die Tafel → p · die Vorgabe der leeren Zeile: der EINE Satz steht im Samen-Kern
// (A147), das Skelett-Studio der Hülle liest p0 durch dieselben drei
const { parameterWert, parameterP, parameterVorgabe } = SAMEN;
// (rein) Dreiecke einer Bau-Antwort: indices/3 bzw. positions/9, mal Instanzen (Matrizen/16)
function dreiecke(o, tiefe = 0) {
    if (!o || typeof o !== "object" || tiefe > 4) return 0;
    const idx = o.indices || o.index || o.indizes;
    const pos = o.positions || o.position || o.positionen;
    const lang = (a) => (a && typeof a.length === "number" ? a.length : 0);
    // (platz1, A97) die Zahl des Werks zuerst (vulkan · erde zählen selbst); jahreslauf trägt je Schicht {pos, nor, ao, idx}
    if (Number.isFinite(o.dreiecke) && o.dreiecke > 0) return Math.round(o.dreiecke);
    if (!lang(idx) && !lang(pos) && (ArrayBuffer.isView(o.idx) || ArrayBuffer.isView(o.pos))) return Math.round(lang(o.idx) ? lang(o.idx) / 3 : lang(o.pos) / 9);
    if (lang(idx) || lang(pos)) {
        const eigen = lang(idx) ? lang(idx) / 3 : lang(pos) / 9;
        const m = o.matrices || o.matrizen || o.instanzen || o.instances;
        const inst = ArrayBuffer.isView(m) ? m.length / 16 : Array.isArray(m) ? (typeof m[0] === "number" ? m.length / 16 : m.length) : Number.isFinite(o.count) ? o.count : 1;
        return Math.round(eigen * Math.max(1, inst));
    }
    let s = 0;
    for (const v of Array.isArray(o) ? o : Object.values(o)) if (v && typeof v === "object" && !ArrayBuffer.isView(v)) s += dreiecke(v, tiefe + 1);
    return s;
}
// (rein) wahr/falsch je Lehre: Feld ok · wahr · gilt · pass · erfuellt, oder der Wert selbst
const lehreGilt = (l) => (typeof l === "boolean" ? l : l && typeof l === "object" ? !!["ok", "wahr", "gilt", "pass", "erfuellt", "true"].map((k) => l[k]).find((v) => v !== undefined) : !!l);
// (platz1, A97, rein) die Liste der Lehren: ein Feld (Array) · eine Liste unter pruefungen/lehren/liste/checks/tests · ein Objekt Name → Wert
function lehrenListe(L) {
    let liste = [];
    if (Array.isArray(L)) liste = L;
    else if (L && typeof L === "object") {
        const feld = ["pruefungen", "lehren", "liste", "checks", "tests", "ergebnisse"].find((k) => Array.isArray(L[k]));
        liste = feld ? L[feld] : Object.entries(L).map(([name, v]) => Object.assign({ name }, v && typeof v === "object" ? v : { ok: v }));
    }
    const nm = (l) => (l && typeof l === "object" && (l.name || l.id || l.titel || l.lehre)) || "?";
    return { n: liste.filter(lehreGilt).length, m: liste.length, falsch: liste.filter((l) => !lehreGilt(l)).map(nm) };
}

// der Block im vm: Math.random gezählt mit Zeile, Frist je Lauf
// (platz2, A95) DIE WACHE DES BLOCKS: jeder Ruf in den Block läuft IM Kontext unter dem Rest EINER Frist — derive und lehren liefen
// vom Wirt aus ohne Grenze (vulkan: lehren baut zweimal bei 540 und 1080 px, `entwurf saug vulkan` hing > 75 s ohne eine Zeile, der
// Abgleich > 4 min). Jeder Ruf läuft unter dem Profiler (derselbe Faden, 1 ms je Probe); reißt die Frist, nennt der Fehler die Zeile
// des Blocks, an der der GANZE Lauf am meisten rechnete, mit ihrer Kette (Nielsen 1993: nach 10 s verliert der Nutzer den Faden —
// nie still). Nie ein Nachlauf: die ersten 400 ms nannten bei vulkan glutTabelle Z. 192 (rechnet 86 ms und trägt Zahlen), der ganze
// Lauf nennt hash3 ← voronoi3 ← lobusBau Z. 336.
let PROFILER = null;
// `ort` nur für die großen Rufe (derive · build · lehren): der Profiler kostet je Ruf ≈ 20 ms (vulkan-Abgleich 0,6 → 8,3 s mit ihm)
function imBlock(ctx, ausdruck, frist, ruf, ms = Infinity, ort = false) {
    const rest = Math.min(ms, frist - Date.now());
    if (!(rest > 0)) throw Object.assign(new Error(ruf + " nicht gerufen: die Frist " + BLOCK_MS + " ms des Blocks ist verbraucht"), { frist: true });
    if (ort && !PROFILER) {
        PROFILER = new (require("inspector").Session)();
        PROFILER.connect();
        PROFILER.post("Profiler.enable");
        PROFILER.post("Profiler.setSamplingInterval", { interval: 1000 });
    }
    const t0 = Date.now();
    let prof = null;
    if (ort) PROFILER.post("Profiler.start");
    try {
        return vm.runInContext(ausdruck, ctx, { filename: "kern-ruf", timeout: Math.ceil(rest) });
    } catch (e) {
        if (!/timed out/.test(e.message)) throw e;
        const lief = Date.now() - t0;
        if (ort) PROFILER.post("Profiler.stop", (err, r) => (prof = r && r.profile));
        const wo = ort ? stapelImBlock(prof) : "an unbekannter Zeile (Ruf ohne Profiler)";
        throw Object.assign(new Error(ruf + " riss die Zeitgrenze " + Math.round(rest) + " ms — rechnete am meisten " + wo), { frist: true, lief });
    } finally {
        if (ort && !prof) PROFILER.post("Profiler.stop", () => {});
    }
}
// (rein) die Kette des Blocks im Profil: je Probe der innerste Rahmen aus „kern-block", der häufigste gewinnt; seine heißeste Zeile
// und die Block-Funktionen über ihm → „Z. 381 in lobusBau ← build Z. 609 ← lehren Z. 668"
function stapelImBlock(prof) {
    if (!prof || !prof.nodes || !prof.samples) return "an unbekannter Zeile (der Profiler antwortete nicht)";
    const knoten = new Map(prof.nodes.map((n) => [n.id, n]));
    const oben = new Map();
    for (const n of prof.nodes) for (const c of n.children || []) oben.set(c, n.id);
    const imBlk = (n) => n && n.callFrame && n.callFrame.url === "kern-block";
    const zahl = new Map();
    for (const id of prof.samples) {
        let k = id;
        while (k !== undefined && !imBlk(knoten.get(k))) k = oben.get(k);
        if (k !== undefined) zahl.set(k, (zahl.get(k) || 0) + 1);
    }
    if (!zahl.size) return "an unbekannter Zeile (keine Probe im Block)";
    const heiss = [...zahl.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const n = knoten.get(heiss);
    const tick = (n.positionTicks || []).slice().sort((a, b) => b.ticks - a.ticks)[0];
    const kette = [];
    for (let k = oben.get(heiss); k !== undefined; k = oben.get(k)) {
        const m = knoten.get(k);
        if (imBlk(m)) kette.push((m.callFrame.functionName || "?") + " Z. " + (m.callFrame.lineNumber + 1));
    }
    const name = n.callFrame.functionName || "?";
    return (tick ? "Z. " + tick.line + " in " + name : name + " Z. " + (n.callFrame.lineNumber + 1)) + (kette.length ? " ← " + kette.join(" ← ") : "");
}

// (platz1, A97) DER KONTEXT OHNE INTERCEPTOR: ein vm.createContext(objekt) legt um jeden globalen Namen des Blocks einen Abfang-Haken
// (named-property interceptor) — jeder Ruf von hash2, Math.imul, klemm ging durch ihn: jahreslauf build(p, 0,002) > 106 000 ms im
// Kontext gegen 3 053 ms im Wirts-Reich; der Kontext DONT_CONTEXTIFY ist ein gewöhnliches globales Objekt (3 011 ms), seine Namen
// stehen weiter am Kontext (der Abgleich ruft krusteDicke beim Namen). Nielsen 1993: Antwort ≤ 10 s, sonst verliert der Nutzer den Faden.
// Die Namen des Browsers, die ein Block liest, stehen an EINEM Ort; Math ist das eigene des Kontexts, sein random zählt die Zeile.
function blockGlobal(zufall) {
    const ctx = vm.createContext(vm.constants.DONT_CONTEXTIFY);
    ctx.console = { log() {}, warn() {}, error() {} };
    ctx.performance = { now: () => performance.now() };
    if (zufall) {
        const r = ctx.Math.random;
        ctx.Math.random = function () {
            const z = (new Error().stack || "").match(/kern-block:(\d+)/);
            zufall.push(z ? +z[1] : 0);
            return r();
        };
    }
    return ctx;
}
// (A147) DER VERTRAG IN JEDER FORM: oberste Ebene (vulkan), die Hülle `const KERN = (() => { … })()` (archiv, maschinenwesen) und das
// Objekt `const KERN = { PARAMETER, … }` (erde, fremde-atmosphaeren) — der Name aus KERN gilt vor dem der obersten Ebene, feld zählt mit
const VERTRAG_ENDE = "\n;(() => { const W = typeof WELT !== 'undefined' && WELT && typeof WELT === 'object' ? WELT : null; const k = W && W.KERN && typeof W.KERN === 'object' ? W.KERN : typeof KERN !== 'undefined' && KERN && typeof KERN === 'object' ? KERN : {}; const f = (n, v) => (typeof k[n] === 'function' ? k[n] : typeof v === 'function' ? v : null); return Object.assign({}, k, { PARAMETER: k.PARAMETER !== undefined ? k.PARAMETER : typeof PARAMETER !== 'undefined' ? PARAMETER : undefined, derive: f('derive', typeof derive !== 'undefined' ? derive : null), feld: f('feld', typeof feld !== 'undefined' ? feld : null), build: f('build', typeof build !== 'undefined' ? build : null), lehren: f('lehren', typeof lehren !== 'undefined' ? lehren : null), __kernQuelle: W && W.KERN ? 'WELT.KERN' : typeof KERN !== 'undefined' ? 'KERN' : 'Vertrag', __welt: W });  })();"; // prettier-ignore
// der Block in seinem eigenen Kontext: Math.random zählt die Zeile jedes Zufalls, __K trägt die fünf Namen des Vertrags
function blockKontext(block, zufall, ms) {
    const ctx = blockGlobal(zufall);
    const K = vm.runInContext(block.text + VERTRAG_ENDE, ctx, { filename: "kern-block", lineOffset: block.zeile - 1, timeout: Math.max(1, Math.round(ms)) });
    ctx.__block = block;
    ctx.__K = K;
    return { ctx, K };
}
// (platz1, A97, rein) DER WURF MIT KLASSE UND ZEILE: „Feld fehlt .reinekeB · Z. 487 in build" statt der nackten Meldung
function wurfText(e) {
    const msg = String((e && e.message) || e);
    const st = String((e && e.stack) || "");
    const z = /at (?:([\w$.]+) \()?kern-block:(\d+)/.exec(st);
    const feld = /Cannot read properties of (?:undefined|null) \(reading '([^']+)'\)/.exec(msg);
    const name = /^([\w$]+) is not defined/.exec(msg);
    const art = feld ? "Feld fehlt ." + feld[1] : name ? "Name fehlt " + name[1] : /is not a function/.test(msg) ? "kein Ruf" : "wirft";
    return art + " · " + (z ? "Z. " + z[2] + (z[1] ? " in " + z[1].replace(/^Object\./, "") : "") : "Zeile unbekannt") + " — " + msg;
}
// (platz1, A97, rein am Text) DIE NÄHE IN DER EINHEIT DES WERKS: der Kopf von build nennt sie — `naehe = 1000` (zerfall, Meter) →
// 1000 · 300 · 50; `naehe || standardNaehe(1080)` (vulkan, Bildhöhe px) → standardNaehe(1080 · 324 · 54); ein Objekt (`naehe || {}`,
// `naehe.px`) → EINE Stufe: der eigene Ruf des Blocks `build(p, {…})` oder die Vorgabe des Werks. Ohne Kopf die Leiter 1 · 0,3 · 0,05.
function ausdruckEnde(s, i) {
    let tiefe = 0, j = i; // prettier-ignore
    for (; j < s.length; j++) {
        const c = s[j];
        if ("([{".includes(c)) tiefe++;
        else if (")]}".includes(c)) {
            if (!tiefe) break;
            tiefe--;
        } else if (!tiefe && (c === ";" || c === "," || c === "\n")) break;
    }
    return j;
}
const ausdruckAb = (s, i) => s.slice(i, ausdruckEnde(s, i)).trim();
// der Rumpf von build bis zu seiner schließenden Klammer — nie die Funktion danach
function rumpfAb(s, i) {
    const a = s.indexOf("{", i);
    if (a < 0) return "";
    let tiefe = 0;
    for (let j = a; j < s.length; j++) {
        if (s[j] === "{") tiefe++;
        else if (s[j] === "}" && !--tiefe) return s.slice(a + 1, j);
    }
    return s.slice(a + 1);
}
function naeheLeiter(text, stufen = NAEHEN) {
    const zahl = (n) => stufen.map((s) => ({ etikett: String(+(n * s).toPrecision(4)), ausdruck: String(+(n * s).toPrecision(4)), wert: n * s }));
    const kopf = /function\s+build\s*\(\s*[\w$]+\s*,\s*([\w$]+)\s*(=\s*)?/.exec(text);
    if (!kopf) return { art: "Zahl", stufen: zahl(1) };
    const nm = kopf[1];
    const zeile = text.slice(0, kopf.index).split("\n").length;
    const ab = kopf.index + kopf[0].length;
    let vor = kopf[2] ? ausdruckAb(text, ab) : "";
    const rumpf = rumpfAb(text, kopf[2] ? ausdruckEnde(text, ab) : ab);
    if (!vor) {
        const m = new RegExp("\\b" + nm + "\\s*\\|\\|\\s*").exec(rumpf.slice(0, 900));
        if (m) vor = ausdruckAb(rumpf, m.index + m[0].length);
    }
    if (/^\d*\.?\d+(e-?\d+)?$/.test(vor)) return { art: "Zahl", zeile, stufen: zahl(+vor) };
    const ruf = /^([\w$]+)\s*\(\s*(\d*\.?\d+)\s*\)$/.exec(vor);
    if (ruf) return { art: "Ruf", zeile, stufen: stufen.map((s) => ({ etikett: ruf[1] + "(" + +(ruf[2] * s).toPrecision(4) + ")", ausdruck: ruf[1] + "(" + +(ruf[2] * s).toPrecision(4) + ")", wert: ruf[2] * s })) };
    const objekt = vor || new RegExp("\\b" + nm + "\\s*(&&\\s*" + nm + "\\s*)?\\.[\\w$]|\\.\\.\\." + nm + "\\b").test(rumpf);
    if (!objekt) return { art: "Zahl", zeile, stufen: zahl(1) };
    // der eigene Ruf des Blocks mit einem Objekt (fremde-atmosphaeren Z. 427, erde Z. 758) ist die Stufe, die das Werk selbst wählt
    const re = /\bbuild\(\s*[\w$]+\s*,\s*(?=\{)/g;
    for (let m; (m = re.exec(text)); ) {
        const arg = ausdruckAb(text, m.index + m[0].length);
        if (arg.startsWith("{") && arg.endsWith("}")) return { art: "Objekt", zeile, stufen: [{ etikett: "eigener Ruf Z." + text.slice(0, m.index).split("\n").length, ausdruck: "(" + arg + ")", wert: null }] };
    }
    return { art: "Objekt", zeile, stufen: [{ etikett: "Vorgabe des Werks", ausdruck: "undefined", wert: null }] };
}

function saugBlock(block, naehen = NAEHEN, frist = Date.now() + BLOCK_MS) {
    const zufall = [];
    const aus = { fehler: [] };
    let K, ctx;
    try {
        ({ ctx, K } = blockKontext(block, zufall, Math.min(3000, frist - Date.now())));
    } catch (e) {
        aus.fehler.push("Block läuft nicht: " + e.message);
        return Object.assign(aus, { zufall: [...new Set(zufall)] });
    }
    // (platz1, A97) p bleibt p: build und lehren rufen derive selbst (Vertrag PARAMETER → derive(p) → build(p, naehe) → lehren(p)); das
    // Gemisch aus p und derive brach dichte (p.art wurde das Objekt ARTEN[i], ARTEN[p.art].reinekeB warf). derive läuft allein, gemessen.
    const p = parameterP(K.PARAMETER, K);
    aus.parameter = Object.keys(p).length;
    if (!K.PARAMETER) aus.fehler.push("PARAMETER fehlt im Block");
    if (K.derive)
        try {
            ctx.__p = p;
            const t0 = Date.now();
            const d = imBlock(ctx, "__K.derive(__p)", frist, "derive(p)", Infinity, true);
            aus.derive = { felder: d && typeof d === "object" ? Object.keys(d).length : 0, ms: Date.now() - t0 };
            if (!d || typeof d !== "object") aus.fehler.push("derive(p) gibt kein Objekt (" + typeof d + ")");
        } catch (e) {
            aus.fehler.push(e.frist ? e.message : "derive(p) " + wurfText(e));
        }
    else aus.fehler.push("derive fehlt im Block");
    // (platz2, A74) build laeuft IM Kontext unter BAU_MS, die kleinste Naehe zuerst; reisst sie, sind die groesseren laut uebersprungen —
    // die Kosten des Aufsaugers haengen am Griff, nie an der Groesse des Werks (Nielsen 1993: Antwort <= 10 s, sonst verliert der Nutzer den Faden).
    // leere Leiter = der Abgleich: er braucht nur ctx, K und p — kein Bau, keine Lehre (jahreslauf 3 572 ms fuer 20 Punkte war der Bau)
    const nurAbgleich = naehen !== NAEHEN && !naehen.length;
    if (nurAbgleich) aus.nurAbgleich = true;
    else if (K.build) {
        const leiter = naehen === NAEHEN ? naeheLeiter(block.text) : { art: "Zahl", stufen: naehen.map((n) => ({ etikett: String(n), ausdruck: String(n), wert: n })) };
        aus.naehe = { art: leiter.art, zeile: leiter.zeile ? leiter.zeile + block.zeile - 1 : 0, stufen: leiter.stufen.map((s) => s.etikett) };
        const bau = new Map();
        let riss = null;
        for (const st of [...leiter.stufen].sort((a, b) => (a.wert === null ? 0 : a.wert) - (b.wert === null ? 0 : b.wert))) {
            const naehe = st.etikett;
            if (riss) {
                bau.set(naehe, { naehe, fehler: "nicht gebaut: Naehe " + riss.naehe + " riss schon die Grenze " + BAU_MS + " ms" });
                continue;
            }
            const t0 = process.hrtime.bigint();
            try {
                ctx.__p = p;
                const b = imBlock(ctx, "__K.build(__p, " + st.ausdruck + ")", frist, "build(p, " + naehe + ")", BAU_MS, true);
                const n = dreiecke(b);
                bau.set(naehe, n > 0 ? { naehe, dreiecke: n, ms: Number(process.hrtime.bigint() - t0) / 1e6 } : { naehe, dreiecke: 0, fehler: "leer: 0 Dreiecke (weder dreiecke noch indices/idx/positions/pos in der Antwort)", ms: Number(process.hrtime.bigint() - t0) / 1e6 }); // prettier-ignore
            } catch (e) {
                const ms = e.lief !== undefined ? e.lief : Number(process.hrtime.bigint() - t0) / 1e6;
                if (e.frist) riss = { naehe, ms };
                bau.set(naehe, { naehe, fehler: riss && riss.naehe === naehe ? "Zeitgrenze " + BAU_MS + " ms gerissen nach " + ms.toFixed(0) + " ms — " + e.message : wurfText(e), ms });
            }
        }
        aus.bau = leiter.stufen.map((s) => bau.get(s.etikett));
        const ueber = aus.bau.filter((b) => /^nicht gebaut/.test(b.fehler || "")).length;
        if (riss) aus.fehler.push("BAU Naehe " + riss.naehe + " riss die Zeitgrenze " + BAU_MS + " ms" + (ueber ? " — " + ueber + " groessere Naehen nicht gebaut" : aus.bau.length > 1 ? " — die kleineren gebaut" : ""));
        for (const b of aus.bau) if (b.fehler && !/^(nicht gebaut|Zeitgrenze)/.test(b.fehler)) aus.fehler.push("BAU Naehe " + b.naehe + ": " + b.fehler);
    } else aus.fehler.push("build fehlt im Block");
    // lehren nach build: eine Lehre, die selbst baut (vulkan zweimal), nimmt nur den Rest der Frist, nie die Messung des Baus
    if (!nurAbgleich && K.lehren)
        try {
            ctx.__p = p;
            const L = imBlock(ctx, "__K.lehren(__p)", frist, "lehren(p)", Infinity, true);
            aus.lehren = lehrenListe(L);
            if (!aus.lehren.m) aus.fehler.push("lehren(p) leer: keine Lehre in der Antwort");
        } catch (e) {
            aus.fehler.push(e.frist ? e.message : "lehren(p) " + wurfText(e));
        }
    else if (!nurAbgleich) aus.fehler.push("lehren fehlt im Block");
    aus.zufall = [...new Set(zufall)].sort((a, b) => a - b);
    aus.K = K;
    aus.ctx = ctx;
    aus.p = p;
    return aus;
}

// DIE LESER in Studio und Welt — Muster, die Zeile wird bei jedem Ruf frisch gelesen (ein verschobener Leser meldet sich laut)
// die Pflichten stehen EINMAL in der Sprache der Welt (samen-core.js WELT_SPRACHE, A147) — Sauger, Bindung und Skelett-Studio lesen dieselbe
const LESER = SAMEN.WELT_SPRACHE.pflichten;
const LESER_TEXT = new Map();
function leserOrt(l) {
    if (!LESER_TEXT.has(l.datei)) {
        let t = null;
        try {
            t = fs.readFileSync(path.join(WURZEL, l.datei), "utf8");
        } catch {}
        LESER_TEXT.set(l.datei, t);
    }
    const t = LESER_TEXT.get(l.datei);
    if (t === null) return l.datei + ":? (Datei fehlt)";
    const z = alleZeilen(t, l.muster);
    return z.length ? l.datei + ":" + z[0] : l.datei + ":? (Leser verschoben: " + l.muster.source + ")";
}

// (rein bis auf das Lesen der Leser) die Lücken-Liste: je Leser Zustand, Ort, Vorschlag aus dem Entwurf
function luecken(q, blk) {
    const z = (f) => (q[f] ? "Z." + q[f].zeile + " `" + q[f].text + "`" : "fehlt");
    const zahlen = q.zahlen || {};
    return LESER.map((l) => {
        const im = l.aus ? q[l.aus] : null;
        let zustand = "Lücke";
        let vorschlag;
        switch (l.feld) {
            case "Saat":
                vorschlag = q.saat ? "der Zufall des Entwurfs (" + z("saat") + ") nimmt seine Saat aus p.saat — dem seed von spawn_studio" : "eine besäte Folge (mulberry32) aus p.saat statt freiem Zufall";
                if (blk && blk.parameter && !q.zufall.length && /\bsaat|seed\b/i.test(q.parameter ? q.parameter.text : "")) zustand = "passt";
                if (q.zufall.length) vorschlag += " · unbesät: Z." + q.zufall.join(", ");
                break;
            case "Ort":
                vorschlag = "build(p) baut um den Ursprung; " + (q.boden ? "die Bühne " + z("boden") + " bleibt im Entwurf, die Welt setzt den Ort" : "der Entwurf hat keinen Boden, der Ursprung ist sein Fuß");
                break;
            case "Welt-Uhr t":
                vorschlag = q.uhr ? "die Zeit " + z("uhr") + " wird p.t (0..1 Tag) aus der Welt-Uhr statt der Maschinen-Uhr" : "der Entwurf ist zeitlos — p.t fehlt, steht als 0";
                if (q.uhr && !/performance|Date|requestAnimationFrame/.test(q.uhr.treffer)) zustand = "nah";
                break;
            case "Nähe":
                if (blk && blk.bau) {
                    // (platz1, A97) gezählt wird nur, was gebaut ist: der Riss der größten Nähe ist kein „fallen nicht“; ein Objekt-naehe ist EINE Stufe
                    const t = blk.bau.map((b) => b.dreiecke);
                    const da = t.filter((x) => x > 0);
                    zustand = da.length > 1 && da[0] > da[da.length - 1] ? "passt" : "Lücke";
                    const grund = t.length === 1 ? " — naehe ist ein Objekt des Werks, EINE Stufe gebaut: die Stufe 0..2 der Welt braucht eine Zahl im Kopf von build" : da.length < 2 ? " — zu wenig Stufen gebaut (Riss), kein Urteil" : " — fallen nicht mit der Nähe, die Stufe 0..2 der Welt sieht dasselbe Werk"; // prettier-ignore
                    vorschlag = "build(p, naehe) Dreiecke " + t.map((x) => (x > 0 ? x : "—")).join(" → ") + (zustand === "passt" ? " folgen der Nähe" : grund);
                } else vorschlag = "build(p, naehe) mit naehe → Stufe 0..2; ohne Block zeichnet der Entwurf eine feste Auflösung" + (q.parameter ? "; seine Parameter, die der Block trägt: " + z("parameter") : "");
                break;
            case "Stoffnamen":
                if (zahlen.stoffe) {
                    const welt = new Set((q.weltStoffe || []).map((s) => s.toLowerCase()));
                    const treff = zahlen.stoffNamen.filter((n) => welt.has(n.toLowerCase()));
                    vorschlag = zahlen.stoffe + " Stoffe im Entwurf (" + zahlen.stoffNamen.slice(0, 8).join(", ") + (zahlen.stoffNamen.length > 8 ? ", …" : "") + "), " + treff.length + " davon mit Namen der STOFF-Tafel (" + (q.weltStoffe || []).length + " Namen) → je Teil ein Name der Tafel statt eines Farbwerts";
                    if (treff.length && treff.length === zahlen.stoffNamen.length) zustand = "passt";
                } else vorschlag = q.stoffe ? "die Stoffe " + z("stoffe") + " tragen Namen der STOFF-Tafel statt Farbwerten" : "der Entwurf hat keine Stoffe — jede Schicht nennt ihren Stoff";
                break;
            case "spawn_studio-Tag":
                vorschlag = "Tag = Ordner-Name" + (q.titel ? " (Titel " + JSON.stringify(q.titel.treffer.trim()) + ")" : "") + " als Bauplan-Name in _studioStampFor";
                break;
            case "Kamera": {
                const zf = zahlen.fov;
                const hf = leserZahl("worlds/huelle/huelle.js", /PerspectiveCamera\(o\.fov \|\| ([\d.]+)/);
                vorschlag = q.kamera ? "die Sicht des Entwurfs " + z("kamera") + (zf ? " · fov " + zf + (hf ? " (Hülle o.fov || " + hf.wert + ", Z." + hf.zeile + ")" : "") : "") + (zahlen.abstand != null ? " · Abstand zum Ziel " + String(zahlen.abstand).replace(".", ",") : "") + " → die Sicht des Studios nimmt fov und Pose des Entwurfs in den Koordinaten des Werks, nicht aus der Foto-Suche" : "keine Kamera im Entwurf — die Hülle stellt sie";
                if (!q.kamera) zustand = "passt";
                break;
            }
            case "Öffnung/Belichtung":
                vorschlag = q.belichtung ? "die Belichtung " + z("belichtung") + " fällt — der Himmel der Welt führt sie, Stoffe liefern lineare Albedo" : "keine eigene Belichtung — passt zum Himmel der Welt";
                if (!q.belichtung) zustand = "passt";
                break;
            case "Sonne":
                vorschlag = q.sonne ? "die Sonne " + z("sonne") + (zahlen.sonneHoehe != null ? " · Höhe " + zahlen.sonneHoehe + "°" + (zahlen.licht ? " · " + zahlen.licht + " zur Kamera" : "") : "") + (zahlen.lichter && zahlen.lichter.length ? " · Führungslicht " + zahlen.fuehrung + " von " + zahlen.lichter.length + " Lichtern (" + zahlen.lichter.map((l) => l.name).join(", ") + ")" : "") + " → o.sonne der Hülle mit dieser Höhe und Seite; im Werk bleibt keine Licht-Richtung" : "keine eigene Sonne — passt";
                if (!q.sonne) zustand = "passt";
                break;
            case "Boden":
                vorschlag = q.boden ? "der Boden " + z("boden") + (zahlen.bodenL != null ? " · Albedo L* " + String(zahlen.bodenL).replace(".", ",") + " (Z." + zahlen.bodenZeile + ") im Entwurf — das Studio stellt den Grund der Heimat (nachHeimat), der Grund der Bühne folgt dem L* des Entwurfs" : "") + "; das Werk steht mit dem Fuß auf y = 0" : "kein Boden im Entwurf — der Fuß bei y = 0 trägt";
                break;
        }
        return { feld: l.feld, zustand, leser: leserOrt(l), form: l.form, vorschlag };
    });
}

// A82 DAS VORKOMMEN eines Entwurfs: die Achsen, über die sein Gesetzbündel in Raum und Zeit in die Welt einfließt — je Achse der Leser
// der Welt (Datei:Zeile frisch gelesen) und der Parameter des Entwurfs, der sie trägt (TDWG Darwin Core 2023: ein Vorkommen ist
// Taxon + Location + Event, 47 Ort- und 27 Ereignis-Terme — decimalLatitude, habitat, year, month, eventTime — als Felder, nie als Prosa).
// die Achsen stehen EINMAL in der Sprache der Welt (samen-core.js WELT_SPRACHE, A147, neben FADEN) — Sauger, Bindung und Skelett-Studio lesen dieselbe
const VORKOMMEN = SAMEN.WELT_SPRACHE.achsen;

// A84 der Maßstab eines Alters (Einheit des Intervalls und Ereignis seines Beginns) ist EIN Gesetz im Samen-Kern (samen-core.js
// `alterMassstab`, W3C OWL-Time 2022) — derselbe, mit dem der Stempel der Welt das Alter rechnet (stamm/feld-dsl.js `_entwurfAlterP`)
const { alterMassstab, alterInEinheit } = SAMEN;

// (rein) die Parameter eines Entwurfs mit Art: Tafel des Blocks (Bereich → Regler), Schieber der Seite (Regler), Gattungs- und Kultur-Tafeln
function vorkommenParameter(code, B) {
    const P = {};
    const T = B && B.K && B.K.PARAMETER;
    if (Array.isArray(T))
        for (const e of T)
            if (Array.isArray(e)) P[e[0]] = { art: typeof e[1] === "number" && typeof e[2] === "number" ? "regler" : "konstante", quelle: "PARAMETER" + (typeof e[3] === "string" ? " „" + e[3].slice(0, 40) + "“" : "") };
            else if (e) P[e.name || e.id] = Object.assign({ art: e.bereich || e.range ? "regler" : "konstante", quelle: "PARAMETER" + (e.einheit ? " „" + e.einheit + "“" : "") }, typeof e.haengt === "string" && e.haengt.trim() ? { haengt: e.haengt.trim() } : {}, SAMEN.fadenAm(e) ? { faden: SAMEN.fadenAm(e).feld } : {}); // prettier-ignore
    if (T && !Array.isArray(T) && typeof T === "object") for (const k of Object.keys(T)) P[k] = { art: T[k] && (T[k].bereich || T[k].range) ? "regler" : "konstante", quelle: "PARAMETER" };
    for (const m of code.matchAll(/<label>([^<]*)<input\b[^>]*\bid="([\w.-]+)"[^>]*type="?range/g)) P[m[2]] = { art: "regler", quelle: "Schieber „" + m[1].trim() + "“" };
    // die Zeilen-Tafel eines Pults: ['k', 'Etikett', min, max, …] → Regler mit Etikett
    for (const m of code.matchAll(/\[\s*['"]([A-Za-z_]\w*)['"]\s*,\s*['"]([^'"\n]{2,40})['"]\s*,\s*-?[\d.]+(?:e-?\d+)?\s*,\s*-?[\d.]+/g)) if (!P[m[1]]) P[m[1]] = { art: "regler", quelle: "Pult „" + m[2].trim() + "“" }; // prettier-ignore
    for (const m of code.matchAll(/<input\b[^>]*\bid="([\w.-]+)"[^>]*type="?range/g)) if (!P[m[1]]) P[m[1]] = { art: "regler", quelle: "Schieber" };
    const tafel = code.match(/\bconst\s+(PRESETS|POPS|TYPEN|ARTEN|GATTUNGEN)\s*=\s*\{\s*['"]?([^'":\s]+)['"]?\s*:\s*\{([^}]*)\}/);
    if (tafel) {
        P.gattung = { art: "regler", quelle: tafel[1] + " (" + tafel[2] + ", …)" };
        for (const m of tafel[3].matchAll(/([A-Za-z_]\w*)\s*:/g)) if (!P[m[1]]) P[m[1]] = { art: "konstante", quelle: tafel[1] + "." + tafel[2] };
    }
    const kult = code.match(/\bconst\s+(KULTUREN|KULTUR|CULTURES|MARKEN|REGIONEN|STILE)\s*=/);
    if (kult) P.kultur = { art: "regler", quelle: kult[1] };
    return P;
}

// (rein bis auf das Lesen der Leser) je Achse: trägt der Entwurf sie (Parameter → Welt), ist sie nah (die Seite rechnet sie mit eigener
// Uhr oder eigenem Zufall) oder eine Lücke (der Vorschlag nennt den Parameter und seinen Leser der Welt); jeder Parameter hat EINE Art
function vorkommen(q, B, code = "", hand = null) {
    const P = vorkommenParameter(code, B);
    for (const [n, h] of Object.entries(hand || {})) if (h && h.aus !== "Aufsauger") P[n] = Object.assign({ art: h.art, quelle: "Hand", hand: true }, h.achse ? { achse: h.achse } : {});
    const achsen = VORKOMMEN.map((a) => {
        const welt = leserOrt(a);
        const etikett = (n) => (P[n].quelle.match(/„([^“]*)“/) || [])[1] || "";
        // A78 das Feld `haengt` eines Parameters ist sein Term-Satz (Darwin Core: jedes Feld bindet an einen Term) — er trägt jede Achse, die er nennt
        const haengtAn = (n) => !!(P[n].haengt && a.haengt.test(P[n].haengt));
        const namen = Object.keys(P).filter((n) => a.wort.test(n) || P[n].achse === a.achse || haengtAn(n) || (a.etikett && a.etikett.test(etikett(n))));
        for (const n of namen) if (!P[n].achse && !(P[n].hand && P[n].art !== "welt")) Object.assign(P[n], { art: "welt", achse: a.achse });
        const traeger = namen.filter((n) => P[n].achse === a.achse || (haengtAn(n) && P[n].art === "welt"));
        let zustand = traeger.length ? "trägt" : "Lücke";
        if (!traeger.length && a.achse === "Saat" && q.saat) zustand = "nah";
        if (!traeger.length && a.achse === "Tageszeit" && q.uhr) zustand = "nah";
        const gebaut = B && B.bau ? B.bau.filter((b) => typeof b.dreiecke === "number" && b.dreiecke > 0) : [];
        if (!traeger.length && a.achse === "Nähe" && gebaut.length > 1 && gebaut[0].dreiecke > gebaut[gebaut.length - 1].dreiecke) zustand = "trägt";
        const vorschlag =
            zustand === "trägt"
                ? (traeger.length ? "p." + traeger.join(", p.") : "build(p, naehe)") + " ← " + a.form
                : "p." + a.name + " (" + a.dwc + ") ← " + a.form + (zustand === "nah" ? " — die Seite rechnet " + a.achse + " selbst (" + (a.achse === "Saat" ? "Z." + q.saat.zeile + " `" + q.saat.text + "`" : "Z." + q.uhr.zeile + " `" + q.uhr.text + "`") + ")" : "");
        const aus = { achse: a.achse, dwc: a.dwc, zustand, welt, entwurf: traeger, vorschlag };
        // A84 je Träger des Alters sein Maßstab: Ereignis (Beginn des Intervalls) und Einheit — der Stempel rechnet alterInEinheit(Tage, Einheit)
        if (a.achse === "Alter") aus.massstab = Object.fromEntries(traeger.map((n) => [n, alterMassstab([P[n].haengt, etikett(n), n].join(" "))]));
        return aus;
    });
    return { achsen, parameter: P };
}

// DER NERV des Vorkommens (Ratsche, O(Achsen + Parameter)): jede Achse hat einen Leser der Welt an Datei:Zeile, jeder Parameter genau
// eine Art (welt · regler · konstante), jeder Welt-Parameter eine Achse — reißt es, nennt er Ort, Wert und Täter
function vorkommenHaelt(v, wer = "?") {
    const riss = [];
    for (const a of v.achsen) if (/:\?/.test(a.welt)) riss.push("Achse " + a.achse + " ohne Leser (" + a.welt + ")");
    for (const [n, e] of Object.entries(v.parameter)) {
        if (!["welt", "regler", "konstante"].includes(e.art)) riss.push("Parameter " + n + " ohne Art (" + e.art + ")");
        else if (e.art === "welt" && !v.achsen.some((a) => a.achse === e.achse)) riss.push("Welt-Parameter " + n + " ohne Achse");
        if (e.haengt && !e.hand && !v.achsen.some((a) => a.entwurf.includes(n))) riss.push("Parameter " + n + " hängt an „" + e.haengt.slice(0, 40) + "“ ohne Achse");
    }
    // A84 ein Alter ist ein Intervall: sein Träger nennt Einheit oder Ereignis (OWL-Time hasTemporalDuration · hasBeginning), sonst rechnet kein Stempel es
    for (const a of v.achsen) for (const [n, m] of Object.entries(a.massstab || {})) if (!m.einheiten.length && !m.ereignis) riss.push("Alter-Träger " + n + " ohne Einheit und Ereignis");
    return riss.length ? "NERV vorkommen " + wer + ": " + riss.length + " Riss(e) — " + riss.slice(0, 3).join(" · ") + " · Schwelle 0 (Darwin Core 2023: jedes Feld eines Vorkommens hat einen Term) · Täter scripts/lib/entwurf-saug.cjs VORKOMMEN" : null;
}

// (rein) die Bindung: Hand-Zeilen bleiben, das Vorkommen ergänzt, was fehlt
function bindungMit(alt, g, v) {
    const b = Object.assign({ entwurf: g }, alt || {});
    const par = {};
    for (const [n, h] of Object.entries((b.parameter && typeof b.parameter === "object" && b.parameter) || {})) if (h && h.aus !== "Aufsauger") par[n] = Object.assign({}, h, !h.achse && v.parameter[n] && v.parameter[n].achse ? { achse: v.parameter[n].achse } : {}); // prettier-ignore
    // A84 `faden`: der Name des Welt-Felds, dem der Stempel den Parameter bei jedem Bau entnimmt (samen-core FADEN · entfalte)
    for (const [n, e] of Object.entries(v.parameter)) if (!par[n]) par[n] = Object.assign({ art: e.art }, e.achse ? { achse: e.achse } : {}, e.haengt ? { haengt: e.haengt, achsen: v.achsen.filter((a) => a.entwurf.includes(n)).map((a) => a.achse) } : {}, e.faden ? { faden: e.faden } : {}, { quelle: e.quelle, aus: "Aufsauger" }); // prettier-ignore
    b.parameter = par;
    b.vorkommen = {};
    for (const a of v.achsen) b.vorkommen[a.achse] = Object.assign({ zustand: a.zustand, dwc: a.dwc, welt: a.welt, entwurf: a.entwurf, vorschlag: a.vorschlag }, a.massstab ? { massstab: a.massstab } : {}); // prettier-ignore
    return b;
}

// (rein) die größte Abweichung zweier Werte: Zahl, Feld (Länge gleich), Objekt (Tiefe ≤ 8); zwei Funktionen gelten gleich
function abw(a, b, tiefe = 0) {
    if (typeof a === "number" && typeof b === "number") return a === b || (a !== a && b !== b) ? 0 : a !== a || b !== b ? Infinity : Math.abs(a - b);
    if (typeof a === "function" && typeof b === "function") return 0;
    if (a && b && typeof a === "object" && typeof b === "object") {
        if (tiefe > 8) return 0;
        if (Array.isArray(a) !== Array.isArray(b) || (Array.isArray(a) && a.length !== b.length)) return Infinity;
        let m = 0;
        for (const k of Object.keys(a)) {
            m = Math.max(m, abw(a[k], b[k], tiefe + 1));
            if (m === Infinity) break;
        }
        return m;
    }
    return a === b ? 0 : Infinity;
}
function folge(seed) {
    let s = seed >>> 0;
    return () => {
        s = (s + 0x6d2b79f5) >>> 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
// (rein) nur der Code: CSS, Prosa und Kommentare werden Leerzeichen, die Zeilen bleiben (sonst trifft „background" den Boden)
function nurCode(src) {
    const leer = (s) => s.replace(/[^\n]/g, " ");
    let aus = src.replace(/<style[\s\S]*?<\/style>/gi, leer);
    if (/<script/i.test(aus)) aus = aus.replace(/(^|<\/script>)([\s\S]*?)(<script[^>]*>|$)/gi, (m, a, b, c) => a + leer(b) + c);
    return aus.replace(/\/\*[\s\S]*?\*\//g, leer).replace(/(^|[^:"'\\])\/\/[^\n]*/g, (m, a) => a + leer(m.slice(a.length)));
}

// ── HEBEN (SCHLANGE A74, Glied Studios/Rezept): der Entwurf wird EIN Blatt — eine Vorlage, nie ein Kern, nie gelandet, von keiner
// Seite geladen. Reine Funktionen in Abhängigkeits-Folge, in node lauffähig, je Gesetz gegen den Kern-Zwilling an Saat-Punkten
// (Feathers 2004, Working Effectively with Legacy Code: Extract Function + Charakterisierungs-Test) · PARAMETER mit Zeile · Zufall
// an p.saat · die Form-Rufe als Teile-Liste · je Stoff ein Name der STOFF-Tafel oder der nächste nach CIEDE2000 als lauter Vorschlag
// (Sharma, Wu, Dalal 2005: Paar 1 = 2,0425; ≈ 1 ΔE00 ist die Schwelle des Auges).
const UNREIN_HEBEN = new RegExp(UNREIN.source.replace("|Math\\.random", ""));
const SCHLUESSEL = new Set("break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new return super switch this throw try typeof var void while with yield async await of null true false static".split(" ")); // prettier-ignore
const GLOBAL = new Set("Math Object Array Number String Boolean JSON Map Set WeakMap WeakSet Symbol Infinity NaN undefined isFinite isNaN parseInt parseFloat Float32Array Float64Array Uint8Array Uint16Array Uint32Array Int8Array Int16Array Int32Array Uint8ClampedArray ArrayBuffer DataView Error TypeError RangeError Promise BigInt Reflect console arguments globalThis structuredClone".split(" ")); // prettier-ignore
const FORM = { Box: "quader", Cylinder: "zylinder", Sphere: "kugel", Torus: "torus", Cone: "kegel", Plane: "ebene", Circle: "scheibe", Ring: "ring", Tube: "rohr", Lathe: "drehkörper", Extrude: "extrusion", Capsule: "kapsel", Buffer: "puffer", Edges: "kanten", Shape: "fläche", Octahedron: "oktaeder", Icosahedron: "ikosaeder", Dodecahedron: "dodekaeder", TorusKnot: "torusknoten" }; // prettier-ignore
const ROLLE = [
    [/^(m|mat|mt|material|stoff)$/i, "stoff"],
    [/^(g|grp|group|par|parent|ziel|into)$/i, "in"],
    [/^(c?[xyz]\d?|[xyz][0-9ab]|p\d?|pos\w*|a|b|von|bis|axis|achse|rot\w*|r[xyz])$/i, "lage"],
];
const KOPF = [
    "var p = { saat: 1 };",
    "// Mulberry32 (Ettinger 2017): die besäte Folge; __zufall() ersetzt jedes Math.random() des Entwurfs (eigener Name: die Fabrik zufall(saat) des Entwurfs bleibt seine)",
    "function __folge(s) { s = s >>> 0; return function () { s = (s + 0x6d2b79f5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }", // prettier-ignore
    "var __zufall = __folge(p.saat);",
    "function saeen(neu) { p = Object.assign({ saat: 1 }, neu); __zufall = __folge(p.saat); return p; }",
].join("\n");
// (Blatt-Text, nie im Werkbank-Prozess gerufen) die Welt der Hülle im Blatt: THREE als TEILE-SCHREIBER — jedes Mesh trägt Form, Maß,
// Lage und Stoff als Daten, das, was ein Kern herausgibt und eine Shell zeichnet (Fowler 2004, Mocks Aren't Stubs: ein Fake hält
// echten Zustand, eine Attrappe nur die Form) — und jeder andere Welt-Griff (document, renderer, requestAnimationFrame) eine STUMME
// Attrappe: sie ruft nie zurück, zählt als 0 und läuft als leere Folge, so bleibt jede Funktion in node endlich.
function blattWelt() {
    var attrappe = function (name) {
        var fach = {};
        return new Proxy(function () {}, {
            get: function (t, k) {
                if (Object.prototype.hasOwnProperty.call(fach, k)) return fach[k];
                if (k === Symbol.toPrimitive) return (h) => (h === "string" ? "" : 0);
                if (k === Symbol.iterator) return () => [][Symbol.iterator]();
                if (typeof k === "symbol" || k === "then") return undefined;
                if (k === "length") return 0;
                return (fach[k] = attrappe(name + "." + k));
            },
            set: (t, k, v) => ((fach[k] = v), true),
            apply: () => attrappe(name + "()"),
            construct: () => attrappe("new " + name),
        });
    };
    var halb = function (o, name) {
        return new Proxy(o, { get: (t, k) => (k in t || typeof k === "symbol" || k === "then" || k === "toJSON" ? t[k] : (t[k] = attrappe(name + "." + k))) }); // prettier-ignore
    };
    function V(x, y, z, w) {
        this.x = x || 0;
        this.y = y || 0;
        this.z = z || 0;
        if (w !== undefined) this.w = w;
    }
    var v = (f) =>
        function () {
            f.apply(this, arguments);
            return this;
        };
    V.prototype = {
        isVector3: true,
        set: v(function (x, y, z, w) { this.x = x; this.y = y; this.z = z === undefined ? this.z : z; if (w !== undefined) this.w = w; }), // prettier-ignore
        setScalar: v(function (s) { this.x = this.y = this.z = s; }),
        copy: v(function (a) { this.x = a.x; this.y = a.y; this.z = a.z || 0; if (a.w !== undefined) this.w = a.w; }), // prettier-ignore
        clone: function () { return new V(this.x, this.y, this.z, this.w); }, // prettier-ignore
        add: v(function (a) { this.x += a.x; this.y += a.y; this.z += a.z || 0; }),
        sub: v(function (a) { this.x -= a.x; this.y -= a.y; this.z -= a.z || 0; }),
        addVectors: v(function (a, b) { this.x = a.x + b.x; this.y = a.y + b.y; this.z = (a.z || 0) + (b.z || 0); }),
        subVectors: v(function (a, b) { this.x = a.x - b.x; this.y = a.y - b.y; this.z = (a.z || 0) - (b.z || 0); }),
        addScaledVector: v(function (a, s) { this.x += a.x * s; this.y += a.y * s; this.z += (a.z || 0) * s; }),
        multiplyScalar: v(function (s) { this.x *= s; this.y *= s; this.z *= s; }),
        divideScalar: v(function (s) { this.x /= s; this.y /= s; this.z /= s; }),
        negate: v(function () { this.x = -this.x; this.y = -this.y; this.z = -this.z; }),
        lerp: v(function (a, t) { this.x += (a.x - this.x) * t; this.y += (a.y - this.y) * t; this.z += ((a.z || 0) - this.z) * t; }), // prettier-ignore
        lerpVectors: v(function (a, b, t) { this.x = a.x + (b.x - a.x) * t; this.y = a.y + (b.y - a.y) * t; this.z = (a.z || 0) + ((b.z || 0) - (a.z || 0)) * t; }), // prettier-ignore
        crossVectors: v(function (a, b) { var x = a.y * b.z - a.z * b.y, y = a.z * b.x - a.x * b.z; this.z = a.x * b.y - a.y * b.x; this.x = x; this.y = y; }), // prettier-ignore
        cross: function (a) { return this.crossVectors(this.clone(), a); },
        dot: function (a) { return this.x * a.x + this.y * a.y + this.z * (a.z || 0); },
        lengthSq: function () { return this.dot(this); },
        length: function () { return Math.sqrt(this.lengthSq()); },
        normalize: function () { return this.divideScalar(this.length() || 1); },
        setLength: function (l) { return this.normalize().multiplyScalar(l); },
        distanceTo: function (a) { return this.clone().sub(a).length(); },
        toArray: function () { return [this.x, this.y, this.z]; },
        fromArray: v(function (a, i) { i = i || 0; this.x = a[i]; this.y = a[i + 1]; this.z = a[i + 2] || 0; }),
        equals: function (a) { return a.x === this.x && a.y === this.y && (a.z || 0) === this.z; },
        setFromUnitVectors: v(function (a, b) { var r = a.x * b.x + a.y * b.y + a.z * b.z + 1; this.x = a.y * b.z - a.z * b.y; this.y = a.z * b.x - a.x * b.z; this.z = a.x * b.y - a.y * b.x; this.w = r; var l = Math.hypot(this.x, this.y, this.z, r) || 1; this.x /= l; this.y /= l; this.z /= l; this.w /= l; }), // prettier-ignore
        applyQuaternion: v(function () {}),
        applyMatrix4: v(function () {}),
        applyEuler: v(function () {}),
        setFromMatrixPosition: v(function () {}),
        setFromEuler: v(function () {}),
        project: v(function () {}),
        min: v(function (a) { this.x = Math.min(this.x, a.x); this.y = Math.min(this.y, a.y); this.z = Math.min(this.z, a.z || 0); }), // prettier-ignore
        max: v(function (a) { this.x = Math.max(this.x, a.x); this.y = Math.max(this.y, a.y); this.z = Math.max(this.z, a.z || 0); }), // prettier-ignore
    };
    function Farbe(a, g, b) {
        this.r = this.g = this.b = 1;
        if (a !== undefined) this.set(a, g, b);
    }
    Farbe.prototype = {
        isColor: true,
        set: v(function (a, g, b) { if (g !== undefined) { this.r = a; this.g = g; this.b = b; } else if (a && a.isColor) this.copy(a); else if (typeof a === "number") this.setHex(a); else if (typeof a === "string" && /^#[0-9a-f]{6}$/i.test(a)) this.setHex(parseInt(a.slice(1), 16)); }), // prettier-ignore
        setHex: v(function (h) { this.r = ((h >> 16) & 255) / 255; this.g = ((h >> 8) & 255) / 255; this.b = (h & 255) / 255; }),
        setRGB: v(function (r, g, b) { this.r = r; this.g = g; this.b = b; }),
        setScalar: v(function (s) { this.r = this.g = this.b = s; }),
        copy: v(function (c) { this.r = c.r; this.g = c.g; this.b = c.b; }),
        clone: function () { return new Farbe().copy(this); },
        lerp: v(function (c, t) { this.r += (c.r - this.r) * t; this.g += (c.g - this.g) * t; this.b += (c.b - this.b) * t; }),
        lerpColors: v(function (a, c, t) { this.copy(a).lerp(c, t); }),
        multiplyScalar: v(function (s) { this.r *= s; this.g *= s; this.b *= s; }),
        setHSL: v(function () {}),
        offsetHSL: v(function () {}),
        getHex: function () { var k = (x) => Math.max(0, Math.min(255, Math.round(x * 255))); return (k(this.r) << 16) | (k(this.g) << 8) | k(this.b); }, // prettier-ignore
        getHexString: function () { return this.getHex().toString(16).padStart(6, "0"); },
    };
    function Ding(art) {
        this.type = art;
        this.name = "";
        this.position = new V();
        this.rotation = new V();
        this.scale = new V(1, 1, 1);
        this.quaternion = new V(0, 0, 0, 1);
        this.userData = {};
        this.children = [];
        this.parent = null;
        this.visible = true;
    }
    Ding.prototype = {
        isObject3D: true, isMesh: false, isGroup: false, isLine: false, isPoints: false, isSprite: false, isInstancedMesh: false, isLight: false, isCamera: false, // prettier-ignore
        geometry: undefined, material: undefined, castShadow: false, receiveShadow: false, renderOrder: 0, frustumCulled: true, layers: undefined, // prettier-ignore
        add: function () { for (var i = 0; i < arguments.length; i++) { var o = arguments[i]; if (o && o !== this) { if (o.parent) o.parent.remove(o); o.parent = this; this.children.push(o); } } return this; }, // prettier-ignore
        remove: function () { for (var i = 0; i < arguments.length; i++) { var j = this.children.indexOf(arguments[i]); if (j >= 0) { this.children.splice(j, 1); arguments[i].parent = null; } } return this; }, // prettier-ignore
        clear: function () { while (this.children.length) this.remove(this.children[0]); return this; },
        traverse: function (f) { f(this); for (var c of this.children.slice()) c.traverse(f); },
        traverseVisible: function (f) { if (!this.visible) return; f(this); for (var c of this.children.slice()) c.traverseVisible(f); },
        getObjectByName: function (n) { var r; this.traverse((o) => { if (!r && o.name === n) r = o; }); return r; },
        getWorldPosition: function (a) { var w = (a || new V()).copy(this.position); for (var o = this.parent; o; o = o.parent) w.add(o.position); return w; }, // prettier-ignore
        lookAt: function () {}, updateMatrix: function () {}, updateMatrixWorld: function () {}, // prettier-ignore
        rotateX: function (a) { this.rotation.x += a; return this; }, rotateY: function (a) { this.rotation.y += a; return this; }, rotateZ: function (a) { this.rotation.z += a; return this; }, // prettier-ignore
        translateX: function (a) { this.position.x += a; return this; }, translateY: function (a) { this.position.y += a; return this; }, translateZ: function (a) { this.position.z += a; return this; }, // prettier-ignore
        setMatrixAt: function () {}, setColorAt: function () {}, dispose: function () {},
        clone: function () { var o = Object.assign(Object.create(Object.getPrototypeOf(this)), this); o.position = this.position.clone(); o.rotation = this.rotation.clone(); o.scale = this.scale.clone(); o.children = []; o.parent = null; for (var c of this.children) o.add(c.clone()); return o; }, // prettier-ignore
    };
    var gebaut = [];
    var ding = (art, flag) =>
        function (geometry, material, n) {
            var o = new Ding(art);
            if (flag) o[flag] = true;
            // beim Heben (__stapelZeilen) merkt sich jedes Mesh die Quell-Zeilen seines Rufs — der Lauf löst so die offene Stoff-Rolle
            if (flag === "isMesh" && globalThis.__stapelZeilen) gebaut.push({ o: o, z: (String(new Error().stack).match(/entwurf:\d+/g) || []).map((s) => +s.slice(8)) }); // prettier-ignore
            if (art === "Sprite") o.material = geometry;
            else if (geometry !== undefined || material !== undefined) {
                o.geometry = geometry;
                o.material = material;
            }
            if (art === "InstancedMesh") (o.count = n || 0), (o.instanceMatrix = { needsUpdate: false });
            return halb(o, art);
        };
    var Form = (art) =>
        function () {
            // die Ecken-Tafel ist leer (count 0): ein Verformer der Seite läuft durch, die Teile-Liste trägt Form und Maß, nie Ecken
            var leer = () => { var a = { count: 0, itemSize: 3, array: [], needsUpdate: false }; for (var c of ["", "X", "Y", "Z", "W"]) (a["get" + c] = () => 0), (a["set" + c] = function () { return this; }); a.setXYZ = a.setXY = function () { return this; }; return a; }; // prettier-ignore
            var g = halb({ type: art, isBufferGeometry: true, parameters: Array.prototype.slice.call(arguments), attributes: { position: leer(), normal: leer(), uv: leer() }, userData: {} }, art); // prettier-ignore
            g.getAttribute = function (k) { return this.attributes[k]; }; // prettier-ignore
            return g;
        };
    var formMethoden = "translate rotateX rotateY rotateZ scale center computeVertexNormals computeBoundingBox computeBoundingSphere dispose setAttribute setIndex setFromPoints toNonIndexed applyMatrix4 lookAt".split(" "); // prettier-ignore
    var Stoff = (art) =>
        function (o) {
            var s = { type: art, isMaterial: true, userData: {}, transparent: false, opacity: 1, side: 0, needsUpdate: false };
            for (var k in o || {}) s[k] = o[k];
            s.color = new Farbe(o && o.color !== undefined ? o.color : 0xffffff);
            if (o && o.emissive !== undefined) s.emissive = new Farbe(o.emissive);
            s.clone = function () { return Stoff(art)(Object.assign({}, s, { color: s.color.getHex() })); }; // prettier-ignore
            s.dispose = s.setValues = function () {};
            return halb(s, art);
        };
    var bekannt = {
        Vector2: V, Vector3: V, Vector4: V, Euler: V, Quaternion: function (x, y, z, w) { return new V(x, y, z, w === undefined ? 1 : w); }, Color: Farbe, // prettier-ignore
        Object3D: ding("Object3D"), Group: ding("Group", "isGroup"), Scene: ding("Scene"), Mesh: ding("Mesh", "isMesh"), Line: ding("Line", "isLine"), LineSegments: ding("LineSegments", "isLine"), LineLoop: ding("LineLoop", "isLine"), Points: ding("Points", "isPoints"), Sprite: ding("Sprite", "isSprite"), InstancedMesh: ding("InstancedMesh", "isInstancedMesh"), // prettier-ignore
        MathUtils: { clamp: (x, a, b) => Math.max(a, Math.min(b, x)), lerp: (a, b, t) => a + (b - a) * t, degToRad: (d) => (d * Math.PI) / 180, radToDeg: (r) => (r * 180) / Math.PI, smoothstep: (x, a, b) => { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mapLinear: (x, a1, a2, b1, b2) => b1 + ((x - a1) * (b2 - b1)) / (a2 - a1), euclideanModulo: (n, m) => ((n % m) + m) % m, damp: (x, y, l, dt) => x + (y - x) * (1 - Math.exp(-l * dt)) }, // prettier-ignore
    };
    var THREE = new Proxy(bekannt, {
        get: function (t, k) {
            if (k in t || typeof k === "symbol") return t[k];
            if (/Geometry$/.test(k)) {
                var F = Form(k.replace(/(Buffer)?Geometry$/, "") || k);
                return (t[k] = function () {
                    var g = F.apply(null, arguments);
                    for (var m of formMethoden) g[m] = m === "setFromPoints" ? function (pts) { this.parameters = [pts.length]; return this; } : function () { return this; }; // prettier-ignore
                    return g;
                });
            }
            if (/Material$/.test(k)) return (t[k] = Stoff(k));
            if (/Light$/.test(k) || /Camera$/.test(k)) return (t[k] = ding(k, /Light$/.test(k) ? "isLight" : "isCamera"));
            return (t[k] = attrappe("THREE." + k));
        },
    });
    // die Teile eines Baums als Daten: Form und Maß der Geometrie, Lage im Baum (Summe der Eltern-Lagen), Stoff (Name aus der Tafel `stoffe`)
    var teileVon = function (wurzel, stoffe) {
        var aus = [];
        var namen = new Map();
        for (var k in stoffe || {}) namen.set(stoffe[k], k);
        (wurzel && wurzel.traverse ? wurzel : new Ding("leer")).traverse(function (o) {
            if (!o.geometry || !o.geometry.type) return;
            var w = o.getWorldPosition(new V());
            aus.push({ form: o.geometry.type, mass: o.geometry.parameters, lage: [w.x, w.y, w.z], drehung: [o.rotation.x, o.rotation.y, o.rotation.z], stoff: namen.get(o.material) || (o.material && o.material.color ? "#" + o.material.color.getHexString() : null) }); // prettier-ignore
        });
        return aus;
    };
    return { THREE: THREE, attrappe: attrappe, teileVon: teileVon, gebaut: gebaut };
}

// (rein) Zeichenketten und Script-Marken werden Leerzeichen (gleiche Länge, Zeilen bleiben); ' und " enden spätestens am Zeilenende
function ohneText(code) {
    const a = code.split("");
    for (let k = 0; k < a.length; k++) {
        const c = a[k];
        if (c !== '"' && c !== "'" && c !== "`") continue;
        let e = k + 1;
        while (e < a.length && a[e] !== c && !(c !== "`" && a[e] === "\n")) e += a[e] === "\\" ? 2 : 1;
        for (let j = k + 1; j < e && j < a.length; j++) if (a[j] !== "\n") a[j] = " ";
        k = e;
    }
    return a.join("").replace(/<\/?script[^>]*>/gi, (m) => " ".repeat(m.length));
}
// (rein) der Code in den Einschüben `${…}` der Schablonen-Texte: ohneText löscht die Schablone GANZ — ein Kern-Name, den die Bühne nur dort
// nennt (eis 14.12.: `<b>Eis · ${formName(I)}</b>`), fiel aus der Entpackung des Kerns, die Bühne warf ReferenceError und das Werk blieb schwarz
function einschuebe(code) {
    let aus = "";
    for (let k = code.indexOf("${"); k >= 0; k = code.indexOf("${", k + 2)) {
        let e = k + 2, t = 1; // prettier-ignore
        while (e < code.length && t) (t += code[e] === "{" ? 1 : code[e] === "}" ? -1 : 0), e++;
        aus += " " + code.slice(k + 2, t ? e : e - 1);
    }
    return aus;
}
// (rein) die Code-Maske GLEICHER Länge: Kommentare und Texte sind Leerzeichen, die Einschübe ${…} der Schablonen stehen an ihrem Ort
function codeMaske(roh) {
    const nc = nurCode(roh), a = ohneText(nc).split(""); // prettier-ignore
    for (let k = nc.indexOf("${"); k >= 0; k = nc.indexOf("${", k + 2)) {
        let e = k + 2, t = 1; // prettier-ignore
        while (e < nc.length && t) (t += nc[e] === "{" ? 1 : nc[e] === "}" ? -1 : 0), e++;
        const innen = ohneText(nc.slice(k + 2, t ? e : e - 1));
        for (let j = 0; j < innen.length; j++) a[k + 2 + j] = innen[j];
    }
    return a.join("");
}
// (rein) der Text der Bühne: nach KERN-ENDE bis zum letzten </script>, ohne die Naht zwischen klassischem Kern-Skript und Modul
function buehnenRumpf(src) {
    const a = src.indexOf("// KERN-ENDE"), e = src.lastIndexOf("</script>"); // prettier-ignore
    return a < 0 || e < a ? "" : src.slice(src.indexOf("\n", a) + 1, e).replace(/\r/g, "").replace(/^\s*<\/script>\s*<script[^>]*>/, ""); // prettier-ignore
}
// (rein) DER ZUSTAND DES KERNS IN DER BÜHNE (groesse 14.12.: `let POP = POPS.jp, G = POP.g;` im Kern, build() setzt G neu, die Bühne liest
// `g=${G}` — „G is not defined“ in entwurf-groesse.js:536, der Takt der Seite endete im Bild 10): ein let/var des Kerns ist kein Abbild (es
// wäre alt), die Bühne liest und setzt ihn am Kern selbst — `__z.<name>` über Leser und Setzer des Blocks. Nennt die Bühne den Namen auch
// als eigenen (Deklaration, Parameter, Kurzform `{ x }`), ist die Umschrift nicht eindeutig → { halt, name }, sonst { text }
function zustandLesen(rumpf, zustand) {
    if (!zustand.length) return { text: rumpf };
    const maske = codeMaske(rumpf), frei = freieNamen(maske), treffer = []; // prettier-ignore
    for (const n of zustand) {
        let zahl = 0;
        for (const m of maske.matchAll(new RegExp("(?<![\\w$])(?<!(?<!\\.\\.)\\.)" + n.replace(/\$/g, "\\$") + "(?![\\w$])", "g"))) {
            const vor = maske.slice(0, m.index).trimEnd().slice(-1), nach = maske.slice(m.index + n.length).trimStart()[0]; // prettier-ignore
            if (nach === ":" && (vor === "{" || vor === ",")) continue; // der Schlüssel eines Objekts ist kein Leser
            let j = m.index - 1, t = 0; // prettier-ignore
            for (; j >= 0; j--) if (")]}".includes(maske[j])) t++; else if ("([{".includes(maske[j]) && !t--) break; // prettier-ignore
            if ((vor === "{" || vor === ",") && (nach === "}" || nach === ",") && maske[j] === "{") return { halt: "die Bühne nennt den Zustand `" + n + "` des Kerns in einer Kurzform `{ " + n + " }`", name: n }; // prettier-ignore
            treffer.push([m.index, n]);
            zahl++;
        }
        if (zahl && !frei.has(n)) return { halt: "die Bühne nennt „" + n + "“ als eigenen Namen und liest zugleich den Zustand `" + n + "` des Kerns", name: n }; // prettier-ignore
    }
    let text = rumpf;
    for (const [i, n] of treffer.sort((x, y) => y[0] - x[0])) text = text.slice(0, i) + "__z." + n + text.slice(i + n.length);
    return { text };
}
// (rein) die Namen des Kerns, die der Code der Bühne als Bezeichner nennt: nie als Glied (a.x, a?.x), wohl aber gespreizt (...x — jahreslauf
// 14.12.: `new THREE.Vector3(...BETA_R)` fiel am Punkt davor aus der Entpackung, ReferenceError in entwurf-jahreslauf.js:89)
function buehnenNamen(namen, code) {
    return namen.filter((n) => new RegExp("(?<![\\w$])(?<!(?<!\\.\\.)\\.)" + n.replace(/\$/g, "\\$") + "(?![\\w$])").test(code));
}
// (rein) Tiefe der Klammern vor jedem Zeichen
function tiefen(t) {
    const d = new Int16Array(t.length + 1);
    let z = 0;
    for (let k = 0; k < t.length; k++) {
        d[k] = z;
        const c = t[k];
        if (c === "{" || c === "(" || c === "[") z++;
        else if (c === "}" || c === ")" || c === "]") z = Math.max(0, z - 1);
    }
    d[t.length] = z;
    return d;
}
// (rein) vom Index der öffnenden Klammer bis zur schließenden (auf ohneText-Text)
function klammerZu(t, a) {
    let z = 0;
    for (let k = a; k < t.length; k++) {
        const c = t[k];
        if (c === "(" || c === "[" || c === "{") z++;
        else if ((c === ")" || c === "]" || c === "}") && --z === 0) return k;
    }
    return -1;
}
// (rein) die Argumente eines Rufs zwischen a = "(" und e = ")", Text aus dem Original
function argumente(t, src, a, e) {
    const aus = [];
    let z = 0,
        s = a + 1;
    for (let k = a + 1; k <= e; k++) {
        const c = t[k];
        if (k === e || (z === 0 && c === ",")) {
            const x = src.slice(s, k).trim();
            if (x) aus.push({ text: x, von: s, bis: k });
            s = k + 1;
        } else if (c === "(" || c === "[" || c === "{") z++;
        else if (c === ")" || c === "]" || c === "}") z--;
    }
    return aus;
}
// (rein) Zeile je Index über die Zeilen-Anfänge (binär)
function zeilenRechner(src) {
    const za = [0];
    for (let i = 0; i < src.length; i++) if (src.charCodeAt(i) === 10) za.push(i + 1);
    return (i) => {
        let lo = 0,
            hi = za.length - 1;
        while (lo < hi) {
            const m = (lo + hi + 1) >> 1;
            if (za[m] <= i) lo = m;
            else hi = m - 1;
        }
        return lo + 1;
    };
}
// (rein) die Deklarationen auf oberster Ebene: function · const/let/var (je Deklarator) · class → { name, art, von, bis, init, fn }
function oberDeklarationen(t) {
    const d = tiefen(t);
    const aus = [];
    const re = /\b(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(|\b(const|let|var|class)\s+/g;
    let m;
    while ((m = re.exec(t))) {
        if (d[m.index] !== 0 || /[\w$.]/.test(t[m.index - 1] || "")) continue;
        if (m[1]) {
            const e = klammerEnde(t, re.lastIndex);
            if (e < 0) continue;
            aus.push({ name: m[1], art: "function", von: m.index, bis: e, init: m.index, fn: true });
            re.lastIndex = e;
            continue;
        }
        if (m[2] === "class") {
            const n = t.slice(re.lastIndex).match(/^([A-Za-z_$][\w$]*)/);
            const e = klammerEnde(t, re.lastIndex);
            if (n && e > 0) aus.push({ name: n[1], art: "class", von: m.index, bis: e, init: m.index, fn: false });
            if (e > 0) re.lastIndex = e;
            continue;
        }
        const a = re.lastIndex;
        let e = a;
        for (; e < t.length; e++) {
            if (d[e] !== 0) continue;
            const c = t[e];
            if (c === ";") break;
            if (c === "\n") {
                const vor = t.slice(a, e).replace(/\s+$/, "").slice(-1);
                const nach = (t.slice(e, e + 400).match(/^\s*(\S)/) || [])[1] || "";
                if (vor && !/[=,+\-*/?:&|(<>!{[]/.test(vor) && !/[.,?:+\-*/&|=)\]}]/.test(nach)) break;
            }
        }
        let s = a;
        for (let k = a; k <= e; k++) {
            if (k < e && !(d[k] === 0 && t[k] === ",")) continue;
            const stueck = t.slice(s, k);
            const n = stueck.match(/^\s*([A-Za-z_$][\w$]*)\s*(=)?/);
            if (n) {
                const init = n[2] ? s + n[0].length : -1;
                const it = init >= 0 ? t.slice(init, k) : "";
                aus.push({ name: n[1], art: m[2], von: s, bis: k, init, fn: /^\s*(async\s+)?(function\b|\([^()]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/.test(it) });
            } else {
                const ent = stueck.match(/^\s*[{[]([^=]*)[}\]]\s*=/);
                if (ent) for (const nm of ent[1].match(/[A-Za-z_$][\w$]*/g) || []) aus.push({ name: nm, art: m[2], von: s, bis: k, init: -1, fn: false, entpackt: true }); // prettier-ignore
            }
            s = k + 1;
        }
        re.lastIndex = Math.max(e, re.lastIndex);
    }
    return aus;
}
// (rein) die Anweisungen auf oberster Ebene, die keine Deklaration sind (der Anlauf der Seite: `rebuild();animate();`, `scene.add(g)`) —
// je Stück {von, bis} in Quell-Folge, getrennt am `;` der Tiefe 0 (nie vor einem `else`)
function oberAnweisungen(t, decls) {
    const d = tiefen(t);
    const belegt = new Uint8Array(t.length + 1);
    for (const x of decls) {
        let a = x.von;
        let b = x.bis;
        if (x.art !== "function" && x.art !== "class") {
            let k = a - 1;
            while (k >= 0 && /\s/.test(t[k])) k--;
            const w = t.slice(Math.max(0, k - 4), k + 1).match(/(?:^|[^\w$])(const|let|var)$/);
            if (w) a = k + 1 - w[1].length;
            else if (t[k] === ",") a = k;
        }
        let e = b;
        while (e < t.length && /[ \t]/.test(t[e])) e++;
        if (t[e] === ";") b = e + 1;
        belegt.fill(1, a, b);
    }
    const aus = [];
    let i = 0;
    while (i < t.length) {
        if (belegt[i] || d[i] !== 0 || /[\s;]/.test(t[i])) {
            i++;
            continue;
        }
        let k = i;
        let bis = -1;
        for (; k < t.length && !belegt[k]; k++) {
            if (d[k] === 0 && t[k] === ";" && !/^\s*else\b/.test(t.slice(k + 1, k + 40))) break;
            // ein Block-Ende auf eigener Zeile (`if (…) {…} else {…}` ⏎ nächste Anweisung) schließt auch ohne `;` — nie vor else/catch/finally/while
            // und nie, wenn die Zeile danach den Ausdruck fortsetzt (`.then`, `(`, Operator)
            if (t[k] === "}" && (d[k + 1] || 0) === 0 && /^[ \t]*\n\s*(?!else\b|catch\b|finally\b|while\b|[.,)\]?:+\-*/%=&|^(\[`])\S/.test(t.slice(k + 1, k + 60))) { bis = k + 1; break; } // prettier-ignore
        }
        aus.push({ von: i, bis: bis < 0 ? k : bis });
        i = bis < 0 ? k + 1 : bis;
    }
    return aus;
}
// (rein) die freien Namen eines Stücks (ohneText-Text): nicht Eigenschaft, nicht Schlüssel, nicht Schlüsselwort, nicht global, nicht lokal
function freieNamen(t) {
    const lokal = new Set();
    const nimm = (s) => s.split(",").forEach((x) => (x.split("=")[0].match(/[A-Za-z_$][\w$]*/g) || []).forEach((n) => lokal.add(n)));
    // Vorausschau statt Verbrauch: `const a=(()=>{const k1=2…` traegt die innere Deklaration in derselben Zeile
    for (const m of t.matchAll(/\b(?:const|let|var)\s+(?=([^;\n]*))/g))
        for (const st of m[1].split(",")) {
            const n = st.match(/^\s*([A-Za-z_$][\w$]*)\s*(=|$|\b(?:of|in)\b)/);
            if (n) lokal.add(n[1]);
        }
    for (const m of t.matchAll(/\b(?:const|let|var)\s*([{[][^=;]*?[}\]])\s*(?:=|\b(?:of|in)\b)/g)) nimm(m[1]);
    // EINE Deklaration, mehrere Muster (`const [x0, z0] = a, [x1, z1] = b`), die Klasse und ihre Methoden (`fertig() {`) sind eigene Namen
    // des Stücks, keine freien (A128: sukzession hielt an EINBAU mit dem Schatten „Puffer, fertig, Geo, x1“, 4 von 4 eigene Namen)
    for (const m of t.matchAll(/\b(?:const|let|var)\s+(?=([^;\n]*))/g)) for (const e of m[1].matchAll(/,\s*([{[][^=;]*?[}\]])\s*=(?!=)/g)) nimm(e[1]); // prettier-ignore
    for (const m of t.matchAll(/\bclass\s+([A-Za-z_$][\w$]*)/g)) lokal.add(m[1]);
    const methode = new Set();
    for (const m of t.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)\s*\(([^()]*)\)\s*\{/g)) {
        if (SCHLUESSEL.has(m[1])) continue;
        methode.add(m.index);
        nimm(m[2]);
    }
    for (const m of t.matchAll(/\bfunction\s*\*?\s*([A-Za-z_$][\w$]*)?\s*\(([^)]*)\)/g)) {
        if (m[1]) lokal.add(m[1]);
        nimm(m[2]);
    }
    for (const m of t.matchAll(/\(([^()]*)\)\s*=>/g)) nimm(m[1]);
    for (const m of t.matchAll(/([A-Za-z_$][\w$]*)\s*=>/g)) lokal.add(m[1]);
    for (const m of t.matchAll(/\bcatch\s*\(([^)]*)\)/g)) nimm(m[1]);
    const frei = new Set();
    for (const m of t.matchAll(/(?<![\w$])[A-Za-z_$][\w$]*/g)) {
        const n = m[0];
        if (SCHLUESSEL.has(n) || GLOBAL.has(n) || lokal.has(n) || methode.has(m.index)) continue;
        let j = m.index - 1;
        while (j >= 0 && /\s/.test(t[j])) j--;
        if (t[j] === "." && t.slice(j - 2, j + 1) !== "...") continue;
        const nach = t.slice(m.index + n.length, m.index + n.length + 40).match(/^\s*(\S)/);
        if (nach && nach[1] === ":" && (t[j] === "{" || t[j] === ",")) continue;
        frei.add(n);
    }
    return frei;
}
// (rein) ein const-Behaelter, den irgendwo eine Zuweisung oder ein Mutator trifft, ist Zustand — nur das Parameter-Objekt nicht (es ist die Eingabe, im Blatt saeen(P))
function veraendert(t, name, auchP = false) {
    if (!auchP && /^(P|p|PARAMETER|PARAMS|params)$/.test(name)) return false;
    const n = name.replace(/\$/g, "\\$");
    return new RegExp("(?<![\\w$.])" + n + "(?:\\s*\\.\\s*[\\w$]+|\\s*\\[[^\\]\\n]*\\])+\\s*(?:[-+*/|&]?=(?!=)|\\+\\+|--)|(?<![\\w$.])" + n + "\\s*\\.\\s*(?:add|push|set|delete|clear|splice|pop|shift|unshift|sort|reverse|fill)\\s*\\(").test(t); // prettier-ignore
}
// (rein) je Deklaration der Grund, der sie unrein macht (null = rein): Zustand, Welt-Griff, oder ein Ruf auf Unreines
function reinheit(decls, t) {
    const by = new Map();
    for (const d of decls) if (!by.has(d.name)) by.set(d.name, d);
    const memo = new Map();
    const pfad = new Set();
    const pruef = (d) => {
        if (memo.has(d.name)) return memo.get(d.name);
        if (pfad.has(d.name)) return null;
        pfad.add(d.name);
        let r = null;
        if (d.art === "let" || d.art === "var") r = "Zustand " + d.art + " " + d.name;
        else if (d.art === "class") r = "Klasse";
        else if (d.art === "const" && !d.fn && veraendert(t, d.name)) r = "Zustand const " + d.name + " (wird veraendert)";
        else if (d.entpackt) r = "Entpackung";
        else {
            const koerper = t.slice(d.init >= 0 ? d.init : d.von, d.bis);
            const u = koerper.match(UNREIN_HEBEN);
            if (u) r = u[0];
            // wer einen freien Namen beschreibt (auch das Parameter-Objekt: `P.kultur = …`), hat eine Wirkung, keinen Wert
            else if (d.fn) for (const n of d.frei) if (veraendert(koerper, n, true)) (r = r || "schreibt " + n);
        }
        if (!r)
            for (const n of d.frei) {
                const z = by.get(n);
                if (!z) r = "kennt " + n + " nicht";
                else if (z.art === "let" || z.art === "var") r = "liest Zustand " + n;
                else if (z.art === "const" && !z.fn && veraendert(t, n)) r = "liest Zustand " + n + " (const, wird veraendert)";
                else {
                    const g = pruef(z);
                    if (g) r = "ruft " + n + " → " + g.split(" → ").slice(0, 2).join(" → ");
                }
                if (r) break;
            }
        pfad.delete(d.name);
        memo.set(d.name, r);
        return r;
    };
    for (const d of decls) pruef(d);
    return memo;
}
function parameterVon(t, d) {
    const s = t.slice(d.init >= 0 ? d.init : d.von, d.bis);
    const m = s.match(/^\s*(?:async\s+)?function\s*\*?\s*[\w$]*\s*\(([^)]*)\)/) || s.match(/^\s*(?:async\s+)?\(([^)]*)\)\s*=>/) || s.match(/^\s*(?:async\s+)?([A-Za-z_$][\w$]*)\s*=>/); // prettier-ignore
    return m ? m[1].split(",").map((x) => x.split("=")[0].replace(/[{}[\]\s.]/g, "")).filter(Boolean) : [];
}
// (rein) CIE Lab (D65) aus linearem RGB und aus sRGB-Hex (IEC 61966-2-1)
function labAusLinear(v) {
    const [r, g, b] = v;
    const X = 0.4124564 * r + 0.3575761 * g + 0.1804375 * b,
        Y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b,
        Z = 0.0193339 * r + 0.119192 * g + 0.9503041 * b;
    const f = (x) => (x > 216 / 24389 ? Math.cbrt(x) : ((24389 / 27) * x + 16) / 116);
    const fx = f(X / 0.95047),
        fy = f(Y),
        fz = f(Z / 1.08883);
    return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
const linAusHex = (hex) => [16, 8, 0].map((s) => ((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))(((hex >> s) & 255) / 255));
// (rein, A78) die Gegenrichtung: ein linear gehaltenes Hex → sRGB-Hex (IEC 61966-2-1, Gamma-Knick 0,0031308)
const srgbHexAusLinear = (hex) => [16, 8, 0].reduce((a, s) => a | (Math.round(255 * ((c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055))(((hex >> s) & 255) / 255)) << s), 0); // prettier-ignore
// (rein, A78) DER FARBRAUM DES ENTWURFS: three vor r152 (ColorManagement erst ab r152 Vorgabe, three.js Migrationsleitfaden r152)
// mit outputEncoding sRGBEncoding hält jede Hex-Farbe LINEAR; die Welt (r184) liest Hex als sRGB — wörtlich übernommen fällt die
// Albedo (Aufzug-Beton 0x3f4854: Y 0,063 statt 0,278, Band Beton 0,18–0,35, Pomerantz/Akbari LBNL 2003)
// (rein, A78) DER NERV stoffAlbedoImBand: ein Stoff, der sich Beton nennt, trägt eine Albedo (Y aus sRGB-Hex) im Band 0,18–0,35
// (Pomerantz/Akbari, LBNL 2003: Portland-Beton neu 0,35–0,40, gealtert 0,20–0,30; Band mit Toleranz) — still im Band, sonst Ort,
// Wert und Schwelle; O(1) auf dem Hex, das das Heben ohnehin liest
const ALBEDO_BAND = { beton: [0.18, 0.35] };
function stoffAlbedoImBand(name, hex) {
    const art = /beton|concrete|zement|estrich/i.test(String(name)) ? "beton" : "";
    if (!art) return "";
    const [r, g, b] = linAusHex(hex);
    const Y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
    const [lo, hi] = ALBEDO_BAND[art];
    return Y >= lo && Y <= hi ? "" : "Albedo Y " + Y.toFixed(3) + " außerhalb des Bands " + art + " " + lo + "–" + hi + " (0x" + hex.toString(16).padStart(6, "0") + ") · Täter: das Hex des Entwurfs oder sein Farbraum"; // prettier-ignore
}
function entwurfFarbraum(text) {
    const s = String(text || "");
    const v = (s.match(/three@0\.(\d+)\./) || s.match(/three(?:\.min)?\.js[^"'\n]*?\br(\d{3})\b/) || s.match(/\/r(\d{3})\/three/) || [])[1];
    const r = v ? +v : null;
    const aus = /outputEncoding\s*=\s*THREE\.sRGBEncoding/.test(s);
    const linear = r !== null && (r < 152 ? aus && !/ColorManagement\.legacyMode\s*=\s*false/.test(s) : /ColorManagement\.enabled\s*=\s*false/.test(s) && !/outputColorSpace\s*=\s*THREE\.LinearSRGBColorSpace/.test(s)); // prettier-ignore
    // A78 ohne three: der eigene WebGL-Shader rechnet linear und trägt seine Kodierung selbst — die stückweise sRGB-Kurve (IEC 61966-2-1:
    // 1,055·c^(1/2,4) − 0,055) oder die reine Potenz 1/2,2; ohne Kodierung ist, was er schreibt, schon Ausgabe
    if (r === null && !/vendor\/three\./.test(s) && /getContext\(\s*['"](?:webgl2?|experimental-webgl)['"]/.test(s)) {
        const oetf = /pow\([^;]{0,40}1\.0*\/2\.4\)+\s*-\s*0?\.055/.test(s) ? "sRGB-Kurve (IEC 61966-2-1)" : /pow\([^;]{0,40}(?:1\.0*\/2\.2|0\.4545)/.test(s) ? "Gamma 2,2" : null; // prettier-ignore
        return { r, linear: !!oetf, shader: true, grund: oetf ? "eigener WebGL-Shader, rechnet linear, Ausgabe " + oetf + " — Farben sind linear" : "eigener WebGL-Shader ohne Kodierung — Farben sind Ausgabe (sRGB)" }; // prettier-ignore
    }
    return { r, linear, grund: r === null ? (/vendor\/three\./.test(s) ? "three der Welt (vendor) — Hex ist sRGB" : "three-Version unbekannt — Hex gilt als sRGB") : linear ? "three r" + r + " ohne Farbverwaltung, Ausgabe sRGB — Hex ist linear" : "three r" + r + " — Hex ist sRGB" }; // prettier-ignore
}
// (rein) CIEDE2000 (Sharma, Wu, Dalal 2005, Gl. 1–22)
function dE00(x, y) {
    const [L1, a1, b1] = x,
        [L2, a2, b2] = y;
    const rad = Math.PI / 180;
    const Cm = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
    const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
    const a1p = (1 + G) * a1,
        a2p = (1 + G) * a2;
    const C1p = Math.hypot(a1p, b1),
        C2p = Math.hypot(a2p, b2);
    const h = (u, v) => (u === 0 && v === 0 ? 0 : (Math.atan2(v, u) / rad + 360) % 360);
    const h1p = h(a1p, b1),
        h2p = h(a2p, b2);
    let dhp = 0;
    if (C1p * C2p !== 0) {
        dhp = h2p - h1p;
        if (dhp > 180) dhp -= 360;
        else if (dhp < -180) dhp += 360;
    }
    const dLp = L2 - L1,
        dCp = C2p - C1p,
        dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * rad);
    const Lm = (L1 + L2) / 2,
        Cmp = (C1p + C2p) / 2;
    let hm = h1p + h2p;
    if (C1p * C2p !== 0) hm = (Math.abs(h1p - h2p) > 180 ? hm + (hm < 360 ? 360 : -360) : hm) / 2;
    const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad) + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad); // prettier-ignore
    const dTh = 30 * Math.exp(-(((hm - 275) / 25) ** 2));
    const RC = 2 * Math.sqrt(Cmp ** 7 / (Cmp ** 7 + 25 ** 7));
    const SL = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2),
        SC = 1 + 0.045 * Cmp,
        SH = 1 + 0.015 * Cmp * T;
    const RT = -Math.sin(2 * dTh * rad) * RC;
    return Math.sqrt((dLp / SL) ** 2 + (dCp / SC) ** 2 + (dHp / SH) ** 2 + RT * (dCp / SC) * (dHp / SH));
}
const UNBELICHTET = /^(MeshBasic|LineBasic|LineDashed|Sprite|Points|Shader|RawShader)Material$/;
// die STOFF-Tafel der Welt mit Farbe: der Kern antwortet (materials(), Farben linear wie three.js sie hält)
function weltTafel() {
    try {
        const M = require(path.join(WURZEL, "scripts", "lib", "welt-boot.cjs")).studioKern("vehicle-core.js", "__vehicleCore").materials();
        return Object.keys(M)
            .filter((k) => M[k] && M[k].color)
            .map((k) => ({ name: k, lab: labAusLinear([M[k].color.r, M[k].color.g, M[k].color.b]), unbelichtet: UNBELICHTET.test(M[k].type || "") }));
    } catch {
        return [];
    }
}
// (rein) der Name in der Tafel: gleich benannt → Tafel; sonst der nächste nach ΔE00 in derselben Licht-Klasse → Vorschlag
function stoffName(name, hex, unbelichtet, tafel) {
    const gleich = tafel.find((e) => e.name.toLowerCase() === String(name).toLowerCase());
    if (gleich) return { tafel: gleich.name, art: "Tafel", de: 0 };
    const lab = labAusLinear(linAusHex(hex));
    const klasse = tafel.filter((e) => e.unbelichtet === unbelichtet);
    let best = null;
    for (const e of klasse.length ? klasse : tafel) {
        const de = dE00(lab, e.lab);
        if (!best || de < best.de) best = { tafel: e.name, art: "Vorschlag", de: +de.toFixed(2) };
    }
    return best || { tafel: null, art: "ohne Tafel", de: null };
}
// (rein) der Kern-Zwilling im Kern-Text: ein Kommentar „<name> des Entwurfs“ vor einer function (≤ 15 Zeilen), sonst gleicher Name
// nach der Marke „entwurf/<gegenstand>“ → { kname, pos } | null
function zwillingName(txt, name, marke) {
    const zeilen = txt.split("\n");
    // der Name als Verweis, nie als Ruf (`smooth(−0,35, …)` in einer Zeilen-Notiz nennt kein Gesetz), nur in reinen Kommentar-Zeilen
    const reN = new RegExp("\\b" + name.replace(/\$/g, "\\$") + "\\b(?!\\s*\\()");
    const streng = new RegExp("\\b" + name.replace(/\$/g, "\\$") + "\\)?\\s+des Entwurfs", "i");
    for (const pass of [streng, null]) {
        let pos = 0;
        for (let i = 0; i < zeilen.length; i++) {
            const z = zeilen[i];
            const ok = /^\s*(\/\/|\/?\*)/.test(z) && (pass ? pass.test(z) : /des Entwurfs/i.test(z) && reN.test(z));
            if (ok) {
                let p2 = pos;
                for (let j = i; j < Math.min(zeilen.length, i + 16); j++) {
                    const f = zeilen[j].match(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/);
                    if (f) return { kname: f[1], pos: p2 + f.index };
                    p2 += zeilen[j].length + 1;
                }
            }
            pos += z.length + 1;
        }
    }
    const a = txt.indexOf(marke);
    if (a < 0) return null;
    const re = new RegExp("\\bfunction\\s+" + name.replace(/\$/g, "\\$") + "\\s*\\(", "g");
    re.lastIndex = a;
    const m = re.exec(txt);
    return m ? { kname: name, pos: m.index } : null;
}
// die Kern-Zwillinge eines Gegenstands: nur Kerne, die „entwurf/<g>“ nennen; die Funktion aus ihrem Namensraum (Tiefe ≤ 2),
// bei mehreren gleichnamigen die, deren Text an der gefundenen Stelle steht
function zwillingeVon(gegenstand) {
    let man;
    try {
        man = JSON.parse(fs.readFileSync(path.join(WURZEL, "cores.manifest.json"), "utf8"));
    } catch {
        return () => null;
    }
    const marke = "entwurf/" + gegenstand;
    const quellen = [];
    for (const k of man)
        for (const s of k.scripts || []) {
            let txt;
            try {
                txt = fs.readFileSync(path.join(WURZEL, s), "utf8");
            } catch {
                continue;
            }
            if (txt.includes(marke)) quellen.push({ k, s, txt, ns: undefined });
        }
    return (name) => {
        for (const q of quellen) {
            const z = zwillingName(q.txt, name, marke);
            if (!z) continue;
            if (q.ns === undefined)
                try {
                    q.ns = require("./welt-boot.cjs").studioKern(q.k.vertrag || q.s, q.k.ns) || null;
                } catch {
                    q.ns = null;
                }
            const kand = [];
            const sieh = (o, tiefe) => {
                if (!o || tiefe > 2) return;
                for (const k of Object.keys(o)) {
                    let v;
                    try {
                        v = o[k];
                    } catch {
                        continue;
                    }
                    if (k === z.kname && typeof v === "function") kand.push(v);
                    else if (v && typeof v === "object" && !Array.isArray(v) && !ArrayBuffer.isView(v)) sieh(v, tiefe + 1);
                }
            };
            sieh(q.ns, 0);
            const f = kand.find((g) => q.txt.startsWith(String(g), z.pos)) || (kand.length === 1 ? kand[0] : null);
            if (f) return { f, kname: z.kname, wo: q.s + ":" + q.txt.slice(0, z.pos).split("\n").length, kern: q.k.id };
        }
        return null;
    };
}

// (rein bis auf das Laden im vm) der Entwurfs-Text → das Blatt mit allen Tafeln; o.tafel / o.zwilling für den Selbsttest
function hebeQuelle(src, gegenstand, o = {}) {
    const code = nurCode(src);
    const t = ohneText(code);
    const zeile = zeilenRechner(src);
    const decls = oberDeklarationen(t);
    for (const d of decls) {
        d.frei = [...freieNamen(t.slice(d.init >= 0 ? d.init : d.von, d.bis))].filter((n) => n !== d.name);
        d.zeile = zeile(d.von);
    }
    const grund = reinheit(decls, t);
    const by = new Map();
    for (const d of decls) if (!by.has(d.name)) by.set(d.name, d);
    const huelle = (i) => decls.find((d) => d.von <= i && i < d.bis) || null;
    // die reinen Deklarationen in Abhängigkeits-Folge, jede einzeln im vm geladen (ein Fehler trifft nur sie, mit Grund)
    const rein = [...by.values()].filter((d) => !grund.get(d.name) && (d.art === "function" || d.art === "const"));
    const byR = new Map(rein.map((d) => [d.name, d]));
    const reihe = [];
    const besucht = new Set();
    const besuche = (d) => {
        if (besucht.has(d.name)) return;
        besucht.add(d.name);
        for (const n of d.frei) if (byR.has(n)) besuche(byR.get(n));
        reihe.push(d);
    };
    rein.forEach(besuche);
    let zufallStellen = 0;
    const stueck = (d) => {
        const s = d.art === "function" ? src.slice(d.von, d.bis) : "var " + d.name + " = " + src.slice(d.init, d.bis).trim().replace(/;$/, "") + ";";
        return s.replace(/Math\.random\(\)/g, () => (zufallStellen++, "__zufall()"));
    };
    const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {}, info() {} }, __samenCore: SAMEN }); // der Samen-Kern lädt vor jedem Kern, wie in der Seite
    vm.runInContext(KOPF, ctx);
    const geladen = [];
    const fehler = new Map();
    for (const d of reihe) {
        const s = stueck(d);
        try {
            vm.runInContext(s, ctx, { timeout: 500 });
            geladen.push({ d, s });
        } catch (e) {
            fehler.set(d.name, "lädt nicht: " + String((e && e.message) || e).slice(0, 70));
        }
    }
    const imBlatt = new Set(geladen.map((x) => x.d.name));
    // die flache Liste (funktionen()) → je Funktion lauffähig oder ihr Grund
    // DIE HÜLLE: jede übrige Deklaration (Zustand mit seinem Anfangswert, Bauer, Steuerung) in Abhängigkeits-Folge hinter dem Reinen —
    // THREE ist im Blatt der Teile-Schreiber, jeder unbekannte Welt-Name eine stumme Attrappe; der Grund der Unreinheit bleibt als Notiz
    const hReihe = [];
    const hBesucht = new Set(imBlatt);
    const hBesuche = (d) => {
        if (hBesucht.has(d.name)) return;
        hBesucht.add(d.name);
        for (const n of d.frei) if (by.has(n)) hBesuche(by.get(n));
        hReihe.push(d);
    };
    [...by.values()].forEach(hBesuche);
    const hStueck = (d) => {
        if (d.entpackt) return "var " + src.slice(d.von, d.bis).trim() + ";";
        if (d.art === "function") return src.slice(d.von, d.bis);
        if (d.art === "class") return "var " + d.name + " = " + src.slice(d.von, d.bis) + ";";
        return d.init >= 0 ? "var " + d.name + " = " + src.slice(d.init, d.bis).trim().replace(/;$/, "") + ";" : "var " + d.name + ";";
    };
    const huelleStuecke = [];
    const gesehenVon = new Set();
    for (const d of hReihe) {
        if (d.entpackt && gesehenVon.has(d.von)) continue;
        gesehenVon.add(d.von);
        huelleStuecke.push({ d, s: hStueck(d).replace(/Math\.random\(\)/g, () => (zufallStellen++, "__zufall()")) });
    }
    // die Namen, die der Entwurf nirgends deklariert und die ein leerer JS-Kontext nicht kennt: Welt-Griffe → Attrappe
    const leer = vm.createContext({});
    const anweisungen = oberAnweisungen(t, decls);
    const fremd = [...new Set([...decls.flatMap((d) => d.frei), ...anweisungen.flatMap((a) => [...freieNamen(t.slice(a.von, a.bis))])])].filter((n) => !by.has(n) && !/^(p|zufall|saeen|__folge|THREE|console)$/.test(n) && vm.runInContext("typeof " + n, leer) === "undefined"); // prettier-ignore
    const WELT = "var __welt = (" + blattWelt.toString() + ")();\nvar THREE = __welt.THREE, __attrappe = __welt.attrappe, teileVon = __welt.teileVon;\n" + fremd.map((n) => "var " + n + " = __attrappe(" + JSON.stringify(n) + ");").join("\n"); // prettier-ignore
    // DER LAUF: das Blatt in einem eigenen Kontext (die Mikro-Aufgaben in der Frist jedes Stücks), jede Funktion an ihrer Rufstelle gerufen
    const lctx = vm.createContext({ console: { log() {}, warn() {}, error() {}, info() {} }, __stapelZeilen: true, __samenCore: SAMEN }, { microtaskMode: "afterEvaluate" }); // prettier-ignore
    // jedes Stück läuft unter seiner Quell-Zeile (Stapel „entwurf:<Zeile>“), damit ein Mesh seinen Ruf in der Seite kennt
    const anZeile = (d) => ({ filename: "entwurf", lineOffset: zeile(d.entpackt || d.init < 0 ? d.von : d.init) - 1 });
    vm.runInContext(KOPF + "\n" + WELT, lctx, { timeout: 500 });
    for (const x of geladen) vm.runInContext(x.s, lctx, { timeout: 500, ...anZeile(x.d) });
    const hGeladen = [];
    for (const x of huelleStuecke)
        try {
            vm.runInContext(x.s, lctx, { timeout: 300, ...anZeile(x.d) });
            hGeladen.push(x);
        } catch (e) {
            fehler.set(x.d.name, "Hülle lädt nicht: " + String((e && e.message) || e).slice(0, 70));
        }
    const SAEEN = 'saeen(typeof P === "object" && P ? P : {});';
    vm.runInContext(SAEEN, lctx, { timeout: 300 });
    // DER ANLAUF: die Anweisungen der obersten Ebene in Quell-Folge (rebuild(), scene.add(…)) — danach steht der Zustand wie auf der Seite
    const anlauf = [];
    for (const a of anweisungen) {
        const s = src.slice(a.von, a.bis).trim().replace(/Math\.random\(\)/g, "__zufall()");
        try {
            vm.runInContext("(function () {" + s + "\n})()", lctx, { timeout: 300, filename: "entwurf", lineOffset: zeile(a.von) - 1 });
            anlauf.push({ zeile: zeile(a.von), s, lauf: true });
        } catch (e) {
            const z = zeile(a.von);
            anlauf.push({ zeile: z, s, lauf: false, grund: String((e && e.message) || e).slice(0, 70) });
        }
    }
    const imLauf = new Set([...imBlatt, ...hGeladen.map((x) => x.d.name)]);
    // ohne Rufstelle (eine Schnittstelle wie lehren(p), maschineHaelt(D,P)): je Parameter der Zustand gleichen Namens (p → P), sonst eine Attrappe
    const mitStellvertreter = new Set();
    const stellvertreter = (name) => {
        const q = String(lctx[name]);
        const kopf = q.match(/^\s*(?:async\s+)?([A-Za-z_$][\w$]*)\s*=>/) || q.match(/^[^(]*\(([^)]*)\)/); // auch `pp => …` ohne Klammer
        const formal = kopf ? kopf[1].split(",").map((x) => (x.trim().match(/^[A-Za-z_$][\w$]*/) || [""])[0]) : [];
        return formal.filter(Boolean).map((n) => (imLauf.has(n) && n !== name ? n : imLauf.has(n.toUpperCase()) ? n.toUpperCase() : "__attrappe(" + JSON.stringify(n) + ")")); // prettier-ignore
    };
    const ruf = (name) => {
        const r = rufStelle({ t, src, huelle, by, ctx: lctx }, name);
        const ende = "; if (typeof Promise === 'function' && __r instanceof Promise) __r.catch(function () {}); return __r; })()";
        const stv = "var __r = " + name + "(" + stellvertreter(name).join(", ") + ")";
        const versuche = r.args ? [r.vorspann + "\nvar __r = " + name + "(" + r.args.join(", ") + ")", "var __r = " + name + "()", stv] : ["var __r = " + name + "()", stv]; // prettier-ignore
        let erst = null;
        for (const v of versuche)
            try {
                vm.runInContext("(function () {" + v + ende, lctx, { timeout: 250 });
                if (v === stv) mitStellvertreter.add(name);
                return null;
            } catch (e) {
                erst = erst || (r.args ? "wirft an Z." + r.zeile : "wirft ohne Rufstelle") + ": " + String((e && e.message) || e).slice(0, 70);
            }
        return erst;
    };
    const gerufen = new Map();
    const rufe = (n) => (gerufen.has(n) ? gerufen.get(n) : (gerufen.set(n, imLauf.has(n) && typeof lctx[n] === "function" ? ruf(n) : fehler.get(n) || grund.get(n) || "nicht im Blatt"), gerufen.get(n))); // prettier-ignore
    // die flache Liste (funktionen()) → je Funktion gerufen ohne Wurf, oder ihr Grund; die Notiz nennt, was sie in der Welt berührt
    const flach = funktionen(code).filter((f) => f.rein);
    const liste = flach.map((f) => {
        const d = by.get(f.name);
        if (d && d.zeile === f.zeile) {
            const g = rufe(f.name);
            return { name: f.name, zeile: f.zeile, lauf: !g, grund: g || "", huelle: !imBlatt.has(f.name), notiz: grund.get(f.name) || "" };
        }
        const vor = src.split("\n").slice(0, f.zeile - 1).join("\n").length + 1;
        const h = huelle(vor);
        const g = h ? rufe(h.name) : "nicht oben";
        return { name: f.name, zeile: f.zeile, lauf: !g, grund: g ? (h ? "in " + h.name + ": " + g : g) : "", huelle: !h || !imBlatt.has(h.name), notiz: h ? "in " + h.name + ": " + (grund.get(h.name) || "") : "", in: h ? h.name : null }; // prettier-ignore
    });
    // die Teile, die der Lauf wirklich gebaut hat: jeder Baum der Hülle (ein Object3D ohne Eltern) durch den Teile-Schreiber
    const stoffTafel = lctx.M && typeof lctx.M === "object" ? lctx.M : null;
    let teileLauf = 0;
    try {
        for (const x of hGeladen) if (lctx[x.d.name] && lctx[x.d.name].isObject3D === true && !lctx[x.d.name].parent) teileLauf += lctx.teileVon(lctx[x.d.name], stoffTafel).length; // prettier-ignore
    } catch {}
    // PARAMETER: die Einträge der Tafel P (oder PARAMETER) mit Wert und Zeile
    const pd = by.get("P") || by.get("PARAMETER");
    const parameter = [];
    if (pd && pd.init >= 0) {
        const a = t.indexOf("{", pd.init);
        const e = a >= 0 && a < pd.bis ? klammerZu(t, a) : -1;
        if (e > 0)
            for (const arg of argumente(t, src, a, e)) {
                const m = arg.text.match(/^["']?([\w$]+)["']?\s*:\s*([\s\S]*)$/);
                if (!m) continue;
                let wert = m[2].trim();
                try {
                    const v = vm.runInNewContext("(" + wert + ")", {}, { timeout: 50 });
                    if (v === null || ["number", "string", "boolean"].includes(typeof v) || Array.isArray(v)) wert = v;
                } catch {}
                parameter.push({ name: m[1], wert, zeile: zeile(arg.von) });
            }
    }
    const pWert = (n) => (parameter.find((x) => x.name === n) || {}).wert;
    // STOFFE: jedes `new …Material(` mit Name, Farbe, Licht-Klasse → Name der Tafel oder Vorschlag nach ΔE00
    const tafel = o.tafel || weltTafel();
    const stoffe = [];
    const raum = entwurfFarbraum(src);
    for (const m of t.matchAll(/new\s+(?:THREE\.)?(\w*Material)\s*\(/g)) {
        const a = m.index + m[0].length - 1;
        const e = klammerZu(t, a);
        const args = e > 0 ? src.slice(a + 1, e) : "";
        const h = huelle(m.index);
        const vor = t.slice(Math.max(0, m.index - 60), m.index).match(/([A-Za-z_$][\w$]*)\s*[:=]\s*$/);
        const name = vor ? vor[1] : (h ? h.name : "oben") + "@Z" + zeile(m.index);
        let hex = 0xffffff,
            farbe = "Vorgabe weiß";
        const c = args.match(/\bcolor\s*:\s*([^,}\n]+)/);
        if (c) {
            const v = c[1].trim();
            const lit = (s) => (s.match(/0x([0-9a-fA-F]{6})\b/) || s.match(/#([0-9a-fA-F]{6})\b/) || [])[1];
            let x = lit(v);
            if (!x && /^P\.([\w$]+)$/.test(v)) x = ((n) => (typeof n === "number" ? n.toString(16).padStart(6, "0") : lit(String(n || ""))))(pWert(v.slice(2)));
            if (!x && /^[A-Za-z_$][\w$]*$/.test(v) && h) {
                const lok = src.slice(h.von, m.index).match(new RegExp("\\b(?:const|let|var)\\s+" + v + "\\s*=\\s*([^;\\n]+)"));
                if (lok) x = lit(lok[1]) || (/^P\.([\w$]+)/.test(lok[1].trim()) ? ((n) => (typeof n === "number" ? n.toString(16).padStart(6, "0") : null))(pWert(lok[1].trim().slice(2).match(/^[\w$]+/)[0])) : null); // prettier-ignore
                else if (parameterVon(t, h).includes(v)) farbe = "vom Rufer";
            }
            if (x) {
                hex = parseInt(x, 16);
                farbe = "0x" + x.toLowerCase();
                if (raum.linear && !raum.shader) {
                    hex = srgbHexAusLinear(hex);
                    farbe = "0x" + hex.toString(16).padStart(6, "0") + " (sRGB; der Entwurf hält 0x" + x.toLowerCase() + " linear, three r" + raum.r + ")";
                }
            } else if (farbe === "Vorgabe weiß") farbe = "offen: " + v.slice(0, 24);
        }
        const unbelichtet = UNBELICHTET.test(m[1]);
        const bruch = unbelichtet ? "" : stoffAlbedoImBand(name, hex);
        stoffe.push(Object.assign({ name, art3: m[1], zeile: zeile(m.index), farbe, unbelichtet, bruch }, stoffName(name, hex, unbelichtet, tafel))); // prettier-ignore
    }
    // TEILE: die Form-Helfer (eine THREE-Geometrie im Rumpf, oder eine kurze Hülle um einen Helfer) und jeder ihrer Rufe
    const helfer = new Map();
    // ein Helfer gibt das Teil zurück (`return …` oder ein Pfeil ohne Rumpf) — ein Bauer, der nur an gRoot hängt (buildGrund), ist keiner
    const eigenesReturn = (s) => ((dd) => [...s.matchAll(/\breturn\s*[^\s;}]/g)].some((m) => dd[m.index] === 1))(tiefen(s)); // nie das einer inneren Funktion
    const gibtZurueck = (d) => eigenesReturn(t.slice(d.init >= 0 ? d.init : d.von, d.bis)) ||/^\s*(?:async\s+)?(?:\([^()]*\)|[\w$]+)\s*=>\s*[^\s{]/.test(t.slice(d.init >= 0 ? d.init : d.von, d.bis)); // prettier-ignore
    for (const d of decls)
        if ((d.fn || d.art === "function") && gibtZurueck(d)) {
            const g = t.slice(d.von, d.bis).match(/new\s+THREE\.(\w+?)(?:Buffer)?Geometry\s*\(/);
            if (g) helfer.set(d.name, { form: FORM[g[1]] || g[1].toLowerCase(), params: parameterVon(t, d) });
        }
    for (let r = 0; r < 2; r++)
        for (const d of decls)
            if ((d.fn || d.art === "function") && !helfer.has(d.name) && d.bis - d.von < 400 && gibtZurueck(d)) {
                const h = d.frei.find((n) => helfer.has(n));
                if (h) helfer.set(d.name, { form: helfer.get(h).form, params: parameterVon(t, d) });
            }
    // die offene Stoff-Rolle (wandMat(), ein Parameter `mat`) löst der Lauf: das Mesh, dessen Ruf-Stapel die Zeile trägt, nennt seinen Stoff
    const matName = new Map();
    if (stoffTafel) for (const [k, v] of Object.entries(stoffTafel)) if (v && typeof v === "object" && !matName.has(v)) matName.set(v, k);
    const gebaut = (lctx.__welt && lctx.__welt.gebaut) || [];
    const stoffAusLauf = (z) => {
        const g = gebaut.find((x) => x.z.includes(z) && x.o.material && !Array.isArray(x.o.material));
        if (!g) return null;
        const n = matName.get(g.o.material);
        if (n) return { stoff: n, tafel: (stoffe.find((x) => x.name === n) || stoffName(n, 0xffffff, false, tafel)).tafel };
        const c = g.o.material.color;
        if (!c || typeof c.getHexString !== "function") return null;
        let hex = parseInt(c.getHexString(), 16);
        if (raum.linear && !raum.shader) hex = srgbHexAusLinear(hex);
        const s = "0x" + hex.toString(16).padStart(6, "0");
        return { stoff: s, tafel: stoffName(s, hex, UNBELICHTET.test(String(g.o.material.type || "")), tafel).tafel };
    };
    const teile = [];
    if (helfer.size) {
        const re = new RegExp("(?<![\\w$.])(" + [...helfer.keys()].map((n) => n.replace(/\$/g, "\\$")).join("|") + ")\\s*\\(", "g");
        for (const m of t.matchAll(re)) {
            if (/function\s*$/.test(t.slice(Math.max(0, m.index - 12), m.index))) continue;
            const h = huelle(m.index);
            if (h && helfer.has(h.name)) continue;
            const a = m.index + m[0].length - 1;
            const e = klammerZu(t, a);
            if (e < 0) continue;
            const H = helfer.get(m[1]);
            const teil = { form: H.form, helfer: m[1], zeile: zeile(m.index), in: h ? h.name : "oben", lage: {}, mass: {}, stoff: null };
            argumente(t, src, a, e).forEach((arg, i) => {
                const pn = H.params[i] || "arg" + i;
                const rolle = (ROLLE.find(([re2]) => re2.test(pn)) || [null, "mass"])[1];
                const v = arg.text.length > 40 ? arg.text.slice(0, 39) + "…" : arg.text;
                if (rolle === "stoff") {
                    let s = arg.text;
                    if (/^[A-Za-z_$][\w$]*$/.test(s) && h) {
                        // die lokale Bindung, auch hinter einem Komma (`const H=GEST.hebe,hm=new THREE.MeshStandardMaterial(…)`)
                        const lok = src.slice(h.von, m.index).match(new RegExp("(?:\\b(?:const|let|var)\\s+|,\\s*)" + s + "\\s*=\\s*([^;\\n]+)"));
                        if (lok) s = /^new\s+THREE\.\w*Material\b/.test(lok[1].trim()) ? arg.text : lok[1].trim();
                    }
                    const k = /^[A-Za-z_$][\w$]*$/.test(s) && stoffe.some((x) => x.name === s) ? [s, s] : s.match(/^[\w$]+\(\s*['"]([\w$]+)['"]/) || s.match(/\b[\w$]+\.([\w$]+)\b/) || s.match(/\[['"]([\w$]+)['"]\]/);
                    teil.stoff = k ? k[1] : "offen: " + v;
                } else if (rolle === "in") teil.in = v;
                else teil[rolle][pn] = v;
            });
            const st = teil.stoff && stoffe.find((x) => x.name === teil.stoff);
            teil.tafel = st ? st.tafel : teil.stoff && !/^offen/.test(teil.stoff) ? stoffName(teil.stoff, 0xffffff, false, tafel).tafel : null;
            if (!teil.tafel) {
                const l = stoffAusLauf(teil.zeile);
                teil.stoffText = teil.stoff;
                if (l) Object.assign(teil, l, { stoffQuelle: "Lauf" });
            }
            teile.push(teil);
        }
    }
    // ein Zweig, den der Lauf nicht nahm (`if(lam)…wandM`): dieselbe lokale Bindung in derselben Hülle trägt denselben Stoff
    for (const x of teile)
        if (!x.tafel && x.stoffText) {
            const y = teile.find((u) => u.stoffQuelle === "Lauf" && u.in === x.in && u.stoffText === x.stoffText);
            if (y) Object.assign(x, { stoff: y.stoff, tafel: y.tafel, stoffQuelle: "Lauf" });
        }
    // ZWILLING: je Funktion im Blatt ihr Gesetz im Kern
    const zw = o.zwilling || zwillingeVon(gegenstand);
    const zwilling = {};
    const zwF = new Map();
    for (const { d } of geladen)
        if (d.art === "function" || d.fn) {
            const z = zw(d.name);
            if (z) {
                zwilling[d.name] = z.wo + " " + z.kname;
                zwF.set(d.name, z);
            }
        }
    const namen = geladen.map((x) => x.d.name);
    const hNamen = [...new Set(hGeladen.flatMap((x) => (x.d.entpackt ? decls.filter((d) => d.von === x.d.von).map((d) => d.name) : [x.d.name])))];
    const blatt = [
        "// HEBEN " + gegenstand + " — Vorlage aus artifacts/entwurf/" + gegenstand + "/index.html (werkbank entwurf saug " + gegenstand + " --heben, SCHLANGE A74).",
        "// Nie ein Kern, nie gelandet, von keiner Seite geladen: die reinen Funktionen in Abhängigkeits-Folge (node), der Zufall an p.saat,",
        "// PARAMETER mit Zeile, TEILE der Form-Rufe, STOFFE mit Namen der STOFF-Tafel (Vorschlag nach CIEDE2000, Sharma 2005), ZWILLING im Kern.",
        KOPF,
        "// WELT: THREE als Teile-Schreiber (Daten statt Pixel), jeder fremde Griff der Seite als Attrappe (Fowler 2004, Mocks Aren't Stubs)",
        WELT,
        ...geladen.map((x) => "// Z." + x.d.zeile + "\n" + x.s),
        "// ── HÜLLE: Zustand mit Anfangswert und die Funktionen, die ihn schreiben, in Abhängigkeits-Folge (teileVon(<Wurzel>) liest die Teile)",
        ...hGeladen.map((x) => "// Z." + x.d.zeile + "\n" + x.s),
        SAEEN,
        "// ── ANLAUF: die Anweisungen der obersten Ebene der Seite in Quell-Folge (nur die, die im Lauf nicht warfen)",
        ...anlauf.filter((a) => a.lauf).map((a) => "// Z." + a.zeile + "\n(function () {" + a.s + "\n})();"),
        "var PARAMETER = " + JSON.stringify(parameter) + ";",
        "var TEILE = " + JSON.stringify(teile) + ";",
        "var STOFFE = " + JSON.stringify(stoffe) + ";",
        "var ZWILLING = " + JSON.stringify(zwilling) + ";",
        'if (typeof module === "object" && module) module.exports = { p: p, saeen: saeen, zufall: function () { return __zufall(); }, PARAMETER: PARAMETER, TEILE: TEILE, STOFFE: STOFFE, ZWILLING: ZWILLING, THREE: THREE, teileVon: teileVon' + [...new Set([...namen, ...hNamen])].filter((n) => !/^(p|saeen|zufall|THREE|teileVon)$/.test(n)).map((n) => ", " + n + ": " + n).join("") + " };", // prettier-ignore
    ].join("\n");
    return { gegenstand, src, t, ctx, lctx, decls, by, huelle, grund, liste, namen, hNamen, hGeladen, fremd, teileLauf, anlauf, mitStellvertreter, parameter, stoffe, teile, zwilling, zwF, zufallStellen, blatt, fehler, farbraum: raum }; // prettier-ignore
}

// DER GRIFF: entwurf saug <g> --heben [--nach <datei>] → das Blatt, standardmäßig artifacts/werkbank/heben-<g>.cjs
function heben(gegenstand, o = {}) {
    const t0 = Date.now();
    const datei = path.join(ORDNER, gegenstand, "index.html");
    if (!fs.existsSync(datei)) throw new Error("entwurf saug --heben: kein Entwurf „" + gegenstand + "“");
    const H = hebeQuelle(fs.readFileSync(datei, "utf8"), gegenstand, o);
    H.nach = o.nach ? path.resolve(o.nach) : path.join(WURZEL, "artifacts", "werkbank", "heben-" + gegenstand + ".cjs");
    fs.mkdirSync(path.dirname(H.nach), { recursive: true });
    // in node lädt das Blatt den Samen-Kern vor sich, wie die Seite vor jedem Kern (globalThis.__samenCore)
    const samen = path.relative(path.dirname(H.nach), path.join(WURZEL, "samen-core.js")).replace(/\\/g, "/");
    H.blatt = H.blatt.replace(KOPF, 'require(require("path").join(__dirname, ' + JSON.stringify(samen) + "));\n" + KOPF);
    fs.writeFileSync(H.nach, H.blatt);
    H.ms = Date.now() - t0;
    return H;
}
function hebenBericht(H) {
    const o = [];
    const lauf = H.liste.filter((f) => f.lauf);
    o.push("HEBEN " + H.gegenstand + " → " + path.relative(WURZEL, H.nach || "") + " (Vorlage, nie Kern) · " + H.namen.length + " Deklarationen in Abhängigkeits-Folge · Zufall an p.saat: " + H.zufallStellen + " Stellen"); // prettier-ignore
    o.push("  reine Funktionen (flach) " + H.liste.length + " · im Blatt lauffähig in node (gerufen ohne Wurf) " + lauf.length + " · davon in der Hülle " + lauf.filter((f) => f.huelle).length + " · beim Namen mit Grund " + (H.liste.length - lauf.length)); // prettier-ignore
    const an = H.anlauf || [];
    o.push("  ANLAUF " + an.filter((a) => a.lauf).length + " von " + an.length + " Anweisungen der obersten Ebene ohne Wurf · ohne Rufstelle gerufen mit Stellvertretern (Zustand gleichen Namens, sonst Attrappe) " + (H.mitStellvertreter ? H.mitStellvertreter.size : 0)); // prettier-ignore
    for (const a of an.filter((x) => !x.lauf)) o.push("    ANLAUF Z." + String(a.zeile).padEnd(5) + " " + a.s.slice(0, 40).replace(/\s+/g, " ") + " → " + a.grund);
    o.push("  HÜLLE " + (H.hGeladen || []).length + " Stücke Zustand · TEILE gerufen (teileVon über die Wurzeln der Hülle) " + (H.teileLauf || 0) + " · Attrappe " + (H.fremd || []).length + (H.fremd && H.fremd.length ? " (" + H.fremd.slice(0, 10).join(", ") + (H.fremd.length > 10 ? ", …" : "") + ")" : "")); // prettier-ignore
    for (const f of H.liste.filter((x) => !x.lauf)) o.push("    " + f.name.padEnd(18) + " Z." + String(f.zeile).padEnd(5) + " " + f.grund);
    o.push("  PARAMETER " + H.parameter.length + (H.parameter.length ? " (" + H.parameter.slice(0, 6).map((x) => x.name + "=" + JSON.stringify(x.wert) + " Z." + x.zeile).join(", ") + (H.parameter.length > 6 ? ", …" : "") + ")" : "")); // prettier-ignore
    const formen = {};
    for (const x of H.teile) formen[x.form] = (formen[x.form] || 0) + 1;
    o.push("  TEILE " + H.teile.length + " (" + Object.entries(formen).map(([k, v]) => k + " " + v).join(", ") + ") · mit Stoff-Namen der Tafel " + H.teile.filter((x) => x.tafel).length + " von " + H.teile.length + " (die offene Stoff-Rolle gelöst im Lauf " + H.teile.filter((x) => x.stoffQuelle === "Lauf").length + ")"); // prettier-ignore
    for (const x of H.teile.filter((y) => !y.tafel)) o.push("    TEIL ohne Tafel Z." + String(x.zeile).padEnd(5) + " " + x.form + " " + (x.helfer || "") + " in " + x.in + " · " + (x.stoff || "kein Stoff-Argument")); // prettier-ignore
    const direkt = H.stoffe.filter((s) => s.art === "Tafel");
    const vor = H.stoffe.filter((s) => s.art === "Vorschlag");
    o.push("  STOFFE " + H.stoffe.length + " · mit Namen der STOFF-Tafel " + (direkt.length + vor.length) + " von " + H.stoffe.length + " (gleich benannt " + direkt.length + ", VORSCHLAG nach ΔE00 " + vor.length + ")"); // prettier-ignore
    for (const s of vor) o.push("    VORSCHLAG " + s.name.padEnd(16) + " Z." + String(s.zeile).padEnd(5) + " " + s.farbe.padEnd(12) + (s.unbelichtet ? " unbelichtet" : " belichtet  ") + " → " + s.tafel + " ΔE00 " + s.de); // prettier-ignore
    if (H.farbraum) o.push("  FARBRAUM " + H.farbraum.grund + (H.farbraum.linear ? " · " + H.stoffe.filter((s) => /linear/.test(s.farbe)).length + " Stoffe nach sRGB gehoben" : "")); // prettier-ignore
    for (const s of H.stoffe.filter((x) => x.bruch)) o.push("    NERV " + s.name + " Z." + s.zeile + ": " + s.bruch);
    const zw = Object.entries(H.zwilling);
    o.push("  ZWILLING im Kern " + zw.length + (zw.length ? ": " + zw.map(([k, v]) => k + " → " + v).join(" · ") : ""));
    o.push("Antwort in " + H.ms + " ms");
    return o.join("\n");
}

// der allgemeine Abgleich (SCHLANGE A74): jede gehobene reine Funktion mit Kern-Zwilling gegen ihn an Saat-Punkten, die Argumente
// aus der ersten lösbaren Rufstelle des Entwurfs — ohne Hand-Funktion je Gegenstand. Gleich heißt Abweichung ≤ 1e-3 (oder beide werfen gleich).
function rufStelle(H, name, ebene = 0, weit = false) {
    const re = new RegExp("(?<![\\w$.])" + name.replace(/\$/g, "\\$") + "\\s*\\(", "g");
    let grund = "keine Rufstelle";
    for (const m of H.t.matchAll(re)) {
        if (/function\s*$/.test(H.t.slice(Math.max(0, m.index - 12), m.index))) continue;
        const a = m.index + m[0].length - 1;
        const e = klammerZu(H.t, a);
        if (e < 0) continue;
        const args = argumente(H.t, H.src, a, e);
        const cont = H.huelle(m.index);
        const vorspann = [];
        const gesehen = new Set();
        let fehlt = null;
        let lauf = false;
        const loese = (n, tiefe) => {
            if (gesehen.has(n) || fehlt) return;
            gesehen.add(n);
            if (n === "P" || n === "p") return;
            if (cont && cont.name !== name) {
                // die letzte Zuweisung vor dem Ruf im Rufer (Deklaration oder `n = …`): die Definition, die den Ruf erreicht
                const vorher = H.t.slice(cont.von, m.index);
                const zuw = [...vorher.matchAll(new RegExp("(?:\\b(?:const|let|var)\\s+|(?<![\\w$.]))" + n.replace(/\$/g, "\\$") + "\\s*=(?![=>])\\s*", "g"))].pop(); // prettier-ignore
                // die Schleifen-Bindung `for (const n of FELD)`: ihr erstes Glied ist der Wert, mit dem der Ruf zuerst läuft
                const jede = weit && [...vorher.matchAll(new RegExp("\\b(?:const|let|var)\\s+" + n.replace(/\$/g, "\\$") + "\\s+of\\s+", "g"))].pop(); // prettier-ignore
                const lok = jede && (!zuw || jede.index > zuw.index) ? jede : zuw;
                if (lok) {
                    const s = cont.von + lok.index + lok[0].length;
                    let ende = s;
                    for (let tf = 0; ende < H.t.length; ende++) {
                        const c = H.t[ende];
                        if ("([{".includes(c)) tf++;
                        else if (")]}".includes(c)) {
                            if (--tf < 0) break;
                        } else if (tf === 0 && (c === ";" || c === "\n" || c === ",")) break;
                    }
                    if (tiefe < 8) for (const f of freieNamen(H.t.slice(s, ende))) loese(f, tiefe + 1);
                    vorspann.push("var " + n + " = " + (lok === jede ? "(" + H.src.slice(s, ende).trim() + ")[0]" : H.src.slice(s, ende).trim()) + ";"); // prettier-ignore
                    return;
                }
                const pi = parameterVon(H.t, cont).indexOf(n);
                if (pi >= 0) {
                    // ein Parameter des Rufers: das Argument an SEINER Rufstelle (die Kette hinauf, hoechstens drei Rufer)
                    const hoch = ebene < 3 && !cont.name.includes(" ") ? rufStelle(H, cont.name, ebene + 1, weit) : null;
                    if (hoch && hoch.args && hoch.args[pi] != null) {
                        if (hoch.lauf) lauf = true;
                        if (hoch.vorspann) vorspann.push(hoch.vorspann);
                        vorspann.push("var " + n + " = " + hoch.args[pi] + ";");
                        return;
                    }
                    return void (fehlt = "Parameter " + n + " von " + cont.name + (hoch && hoch.grund ? " (" + hoch.grund + ")" : ""));
                }
            }
            const d = H.by.get(n);
            // Zustand (let/var, veraenderter const-Behaelter) im kalt geladenen Stand: sein Initialwert
            if (d && (d.art === "let" || d.art === "var" || (d.art === "const" && !d.fn && !(n in H.ctx))) && d.init >= 0) {
                if (tiefe < 8) for (const f of d.frei) loese(f, tiefe + 1);
                vorspann.push("var " + n + " = " + H.src.slice(d.init, d.bis).trim().replace(/;$/, "") + ";");
                return;
            }
            if (n in H.ctx) return;
            // ein Bauer, den die Reinheit nur fallen ließ, weil er einen Zwischenspeicher beschreibt (quer → QS): sein Wert kommt aus dem Lauf
            if (weit && H.lctx && n in H.lctx && typeof H.lctx[n] === "function") return void (lauf = true);
            fehlt = n;
        };
        // ein Glied-Argument (`lift.plan`), das der Rufer vor dem Ruf zuweist, traegt den Ausdruck dieser Zuweisung
        const texte = args.map((x) => {
            const g = x.text.trim();
            if (!cont || !/^[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)+$/.test(g)) return { text: x.text, frei: H.t.slice(x.von, x.bis) };
            const z = [...H.t.slice(cont.von, m.index).matchAll(new RegExp("(?<![\\w$.])" + g.replace(/[.$]/g, "\\$&") + "\\s*=(?![=>])\\s*", "g"))].pop(); // prettier-ignore
            if (!z) return { text: x.text, frei: H.t.slice(x.von, x.bis) };
            const s = cont.von + z.index + z[0].length;
            const e2 = s + H.t.slice(s).search(/[;\n]/);
            return { text: "(" + H.src.slice(s, e2).trim() + ")", frei: H.t.slice(s, e2) };
        });
        for (const x of texte) for (const f of freieNamen(x.frei)) loese(f, 0);
        if (fehlt) {
            grund = "Rufstelle Z." + zeilenRechner(H.src)(m.index) + " braucht " + fehlt;
            continue;
        }
        return { args: texte.map((x) => x.text), vorspann: vorspann.join("\n"), zeile: zeilenRechner(H.src)(m.index), lauf };
    }
    return { grund };
}
// DIE SIGNATUR ALS RUFSTELLE (A74 platz4): eine Funktion, die der Entwurf nur dem Kern anbietet (form, lehren, maschineHaelt — keine
// Rufstelle in der Seite), bekommt je Parameter den Wert, den der Entwurf selbst unter diesem Namen bindet — Feathers 2004
// (Characterization Test: die Eingabe kommt aus dem Code, nie erfunden). Reihe: p/P = der Punkt · der Vorgabewert der Signatur · die
// erste Bindung `const n = …` irgendwo im Entwurf, deren freie Namen der Lauf kennt · ein Schlüssel der Tafel, in die der Körper mit
// `T[n]` greift · das Feld n der Zeilen einer Tafel (EPOCHE_GESETZ[i].jahr). Ohne Bindung bleibt der Name mit Grund.
function signaturStelle(H, name) {
    const d = H.by.get(name);
    if (!d) return { grund: "keine Rufstelle, keine Deklaration" };
    const s = H.t.slice(d.init >= 0 ? d.init : d.von, d.bis);
    const kopf = s.match(/^\s*(?:async\s+)?function\s*\*?\s*[\w$]*\s*\(([^)]*)\)/) || s.match(/^\s*(?:async\s+)?\(([^)]*)\)\s*=>/);
    if (!kopf) return { grund: "keine Rufstelle, Signatur unlesbar" };
    const koerper = s.slice(kopf.index + kopf[0].length);
    const kennt = (frei, ohne) => frei.every((f) => f === "p" || f === "P" || f === "__i" || (f !== ohne && f in H.ctx));
    const args = [];
    const vorspaene = []; // der Zustand, den eine Nachbarin an ihrer Rufstelle braucht (var lift = …), einmal
    for (const roh of kopf[1].split(",").filter((x) => x.trim())) {
        const [n0, vor] = roh.split("=").map((x) => x.trim());
        const n = n0.replace(/[{}[\]\s.]/g, "");
        if (/^(p|P)$/.test(n)) {
            args.push(n);
            continue;
        }
        if (vor && kennt([...freieNamen(vor)])) {
            args.push("(" + vor + ")");
            continue;
        }
        let gefunden = null;
        for (const m of H.t.matchAll(new RegExp("(?:\\b(?:const|let|var)\\s+|,\\s*)" + n.replace(/\$/g, "\\$") + "\\s*=(?![=>])\\s*", "g"))) {
            const a = m.index + m[0].length;
            let e = a;
            for (let tf = 0; e < H.t.length; e++) {
                const c = H.t[e];
                if ("([{".includes(c)) tf++;
                else if (")]}".includes(c)) {
                    if (--tf < 0) break;
                } else if (tf === 0 && (c === ";" || c === "\n" || c === ",")) break;
            }
            const text = H.src.slice(a, e).trim();
            if (text && kennt([...freieNamen(H.t.slice(a, e))], n)) {
                gefunden = "(" + text + ")";
                break;
            }
        }
        // reicht der Körper den Parameter an eine Nachbarin weiter (planEval(pl, …)), nimmt er deren Argument an ihrer Rufstelle
        if (!gefunden)
            for (const m of koerper.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)\s*\(([^()]*)\)/g)) {
                const k = m[2].split(",").map((x) => x.trim()).indexOf(n);
                if (k < 0 || m[1] === name || typeof H.ctx[m[1]] !== "function") continue;
                const nb = rufStelle(H, m[1]);
                if (nb.args && nb.args[k]) {
                    gefunden = nb.args[k];
                    if ((nb.vorspann || "").trim() && !vorspaene.includes(nb.vorspann)) vorspaene.push(nb.vorspann);
                    break;
                }
            }
        // trägt eine Nachbarin einen gleichnamigen Parameter (planFahrt(y0, y1, …)), nimmt er ihr Argument an ihrer Rufstelle
        if (!gefunden)
            for (const [nn, nd] of H.by) {
                if (nn === name || typeof H.ctx[nn] !== "function") continue;
                const nk = H.t.slice(nd.init >= 0 ? nd.init : nd.von, nd.bis).match(/^\s*(?:async\s+)?function\s*\*?\s*[\w$]*\s*\(([^)]*)\)/);
                const k = nk ? nk[1].split(",").map((x) => x.split("=")[0].trim()).indexOf(n) : -1;
                if (k < 0) continue;
                const nb = rufStelle(H, nn);
                if (nb.args && nb.args[k]) {
                    gefunden = nb.args[k];
                    if ((nb.vorspann || "").trim() && !vorspaene.includes(nb.vorspann)) vorspaene.push(nb.vorspann);
                    break;
                }
            }
        if (!gefunden) {
            const tafel = (koerper.match(new RegExp("(?<![\\w$.])([A-Za-z_$][\\w$]*)\\[\\s*" + n.replace(/\$/g, "\\$") + "\\s*\\]")) || [])[1];
            if (tafel && tafel in H.ctx && H.ctx[tafel] && typeof H.ctx[tafel] === "object") gefunden = "Object.keys(" + tafel + ")[__i % Object.keys(" + tafel + ").length]";
        }
        if (!gefunden)
            for (const [k, v] of Object.entries(H.ctx)) {
                const zeilen = v && typeof v === "object" ? (Array.isArray(v) ? v : Object.values(v)) : [];
                if (zeilen.length > 1 && zeilen.every((z) => z && typeof z === "object" && typeof z[n] === "number")) {
                    gefunden = "Object.values(" + k + ")[__i % Object.values(" + k + ").length]." + n;
                    break;
                }
            }
        if (!gefunden) return { grund: "keine Rufstelle, Parameter " + n + " ohne Bindung im Entwurf" };
        args.push(gefunden);
    }
    return { args, vorspann: vorspaene.join("\n"), zeile: "Signatur " + d.zeile };
}
// (rein) der Pfad der ersten Abweichung ueber 1e-3 zweier Werte: `.lanes[2].y 0.41 ↔ 0.38`
function abwPfad(a, b, pfad = "", tiefe = 0) {
    if (abw(a, b) <= 1e-3) return null;
    if (a && b && typeof a === "object" && typeof b === "object" && tiefe < 8) {
        if (Array.isArray(a) && Array.isArray(b) && a.length !== b.length) return pfad + ".length " + a.length + " ↔ " + b.length;
        for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
            const w = abwPfad(a[k], b[k], pfad + (Array.isArray(a) ? "[" + k + "]" : "." + k), tiefe + 1);
            if (w) return w;
        }
    }
    const f = (v) => (typeof v === "number" ? +v.toPrecision(4) : v && typeof v === "object" ? (Array.isArray(v) ? "[…]" : "{…}") : String(v));
    return (pfad || "Wert") + " " + f(a) + " ↔ " + f(b);
}
// ein Ruf des Entwurfs im Abgleich: in seinem Kontext mit Frist (die Frist eines Stücks beim Laden, 500 ms)
const RUF_MS = 500;
const RUF = new vm.Script("__ruf()");
const RUF_ARG = new vm.Script("__arg()");
const MITSCHNITT = 10; // aufgenommene Rufe je Gesetz im Lauf // die Argumente einer Rufstelle mit derselben Frist: eine Schleife im Vorspann hängt nie
function abgleichBlatt(gegenstand, n = 100, o = {}) {
    const seite = path.join(ORDNER, gegenstand, "index.html");
    const H = o.H || hebeQuelle(o.quelle || fs.readFileSync(seite, "utf8"), gegenstand, o);
    const ctx = H.ctx;
    const r = folge(69);
    const P0 = ctx.P && typeof ctx.P === "object" ? ctx.P : {};
    const voll = (v) => Object.assign({}, ...Object.values(v).filter((x) => x && typeof x === "object" && !Array.isArray(x)), v);
    const pres = ctx.PRESETS && typeof ctx.PRESETS === "object" ? Object.values(ctx.PRESETS).filter((v) => v && typeof v === "object") : [];
    // der Bereich der PARAMETER-Tafel (Feld [name, von, bis] oder { name, bereich|range }) stellt die Punkte gleichverteilt
    const T = ctx.PARAMETER;
    const zeilen = Array.isArray(T) ? T : T && typeof T === "object" ? Object.entries(T).map(([name, e]) => Object.assign({ name }, e && typeof e === "object" ? e : {})) : []; // prettier-ignore
    const bereiche = zeilen.map((e) => (Array.isArray(e) ? { name: e[0], b: [e[1], e[2]] } : e && { name: e.name || e.id, b: e.bereich || e.range })).filter((e) => e && typeof e.name === "string" && Array.isArray(e.b) && typeof e.b[0] === "number" && typeof e.b[1] === "number").map((e) => ({ name: e.name, von: e.b[0], bis: e.b[1] })); // prettier-ignore
    const punkte = Array.from({ length: n }, (_, i) => {
        const p = Object.assign({}, P0, pres.length ? voll(pres[i % pres.length]) : {});
        for (const k of Object.keys(p)) if (typeof p[k] === "number" && !Number.isInteger(p[k])) p[k] *= 0.9 + 0.2 * r();
        for (const e of bereiche) p[e.name] = e.von + (e.bis - e.von) * r();
        // die Tafel mit leeren Zeilen nennt ihre Vorgabe: der Punkt geht durch sie (felswand rundet `gestein` auf eine Zeile der Tafel)
        if (zeilen.some((e) => e && e.wert === null)) for (const k of zeilen) if (k && k.wert === null && typeof k.name === "string") p[k.name] = null; // prettier-ignore
        return parameterVorgabe(ctx, p);
    });
    const gesetze = [];
    let ohne = 0;
    const mitschnitt = new Map();
    // die Kopie eines Arguments im Reich des Laufs (Felder, Typ-Felder, Objekte bis Tiefe 6; eine Funktion bleibt sie selbst)
    const klon = H.lctx ? vm.runInContext("(function k(x, t) { if (t > 6 || x === null || typeof x !== 'object') return x; if (ArrayBuffer.isView(x)) return x.slice(); if (Array.isArray(x)) return x.map(function (v) { return k(v, t + 1); }); var o = {}; for (var s in x) o[s] = k(x[s], t + 1); return o; })", H.lctx) : (x) => x; // prettier-ignore
    for (const name of H.namen) {
        const z = H.zwF.get(name);
        if (!z) {
            if (typeof ctx[name] === "function") ohne++;
            continue;
        }
        const stelle = rufStelle(H, name);
        // ohne lauffähige Rufstelle in der Seite: die Signatur, gebunden aus dem Entwurf (signaturStelle)
        const sig = stelle.args ? null : signaturStelle(H, name);
        // erst die enge Bindung (reiner Kontext, Signatur), dann die weite: Schleifen-Glied und Bauer aus dem Lauf (derive → d)
        const weit = rufStelle(H, name, 0, true);
        const ruf = stelle.args ? stelle : sig.args ? sig : weit.args ? weit : { grund: stelle.grund + " · " + sig.grund };
        if (!ruf.args) {
            gesetze.push({ name, kname: z.kname, punkte: 0, gleich: 0, max: Infinity, wo: z.wo, grund: ruf.grund });
            continue;
        }
        let satz = vergleiche(name, z, ruf);
        // trägt die enge Bindung keinen Vergleich (wirft an jedem Punkt, läuft über die Frist), versucht es die weite
        if (satz.grund && weit.args && weit !== ruf) {
            const w = vergleiche(name, z, weit);
            satz = w.grund ? { ...satz, grund: satz.grund + " · weit: " + w.grund } : w;
        }
        gesetze.push(satz);
    }
    // DER MITSCHNITT (Feathers 2004, Characterization Test: die Eingabe kommt aus dem Lauf, nie erfunden): ein Gesetz, das keine
    // Bindung trägt (matrix tief in baueHaare, fellTon in baueLeib), wird an den Argumenten verglichen, mit denen der Lauf es rief
    for (const [k, g] of gesetze.entries()) {
        const liste = mitschnitt.get(g.name);
        if (!g.grund || !liste || !liste.length) continue;
        const m = vergleiche(g.name, H.zwF.get(g.name), { mitschnitt: liste, lauf: true, zeile: "(Mitschnitt des Laufs)" });
        gesetze[k] = m.grund ? { ...g, grund: g.grund + " · Mitschnitt: " + m.grund } : m;
    }
    return { gesetze, gleich: gesetze.filter((g) => g.punkte && g.gleich === g.punkte).length, von: gesetze.length, ohneZwilling: ohne, hand: 0 };
    // ein Gesetz an einer Rufstelle: Entwurf und Kern an denselben frisch gebauten Argumenten
    function vergleiche(name, z, ruf) {
        let werte;
        const wctx = ruf.lauf && H.lctx ? H.lctx : ctx; // die Argumente eines Bauers aus dem Lauf entstehen im Lauf
        if (ruf.mitschnitt) werte = (P, p, i) => () => klon(ruf.mitschnitt[i], 0);
        else
            try {
                werte = vm.runInContext("(function (P, p, __i) { return function () { " + ruf.vorspann + "\nreturn [" + ruf.args.join(", ") + "]; }; })", wctx); // prettier-ignore
            } catch (e) {
                return { name, kname: z.kname, punkte: 0, gleich: 0, max: Infinity, wo: z.wo, grund: "Rufstelle Z." + ruf.zeile + ": " + e.message };
            }
        // ein Lauf nimmt auf, womit er jedes Gesetz mit Zwilling ruft (je Gesetz die ersten MITSCHNITT Rufe), danach steht der Lauf wie vorher
        const huelle = ruf.lauf && !ruf.mitschnitt ? [...H.zwF.keys()].filter((n) => n !== name && typeof H.lctx[n] === "function") : []; // nie das verglichene Gesetz selbst: seine Argumente sind die der Bindung
        const echt = huelle.map((n) => H.lctx[n]);
        huelle.forEach((n, j) => {
            const f = echt[j];
            if (!mitschnitt.has(n)) mitschnitt.set(n, []);
            const liste = mitschnitt.get(n);
            H.lctx[n] = function (...a) {
                // aufgenommen wird nur ein Ruf, der trägt: wirft er, waren seine Argumente die einer falschen Bindung, nicht des Laufs
                const k = liste.length < MITSCHNITT ? klon(a, 0) : null;
                const r = f.apply(this, a);
                if (k && liste.length < MITSCHNITT) liste.push(k);
                return r;
            };
        });
        try {
            return vergleicheReihe(name, z, ruf, werte, wctx);
        } finally {
            huelle.forEach((n, j) => (H.lctx[n] = echt[j]));
        }
    }
    function vergleicheReihe(name, z, ruf, werte, wctx) {
        let gleich = 0,
            max = 0,
            argFehler = null,
            beideWerfen = 0,
            wurf = "",
            frist = null,
            erste = "";
        // ein Bauer aus dem Lauf (baueHaare über derive und baueLeib) baut je Punkt zwei ganze Leiber: fünf Punkte tragen den Vergleich
        const reihe = ruf.mitschnitt || (ruf.lauf ? punkte.slice(0, 5) : punkte);
        const argMs = ruf.lauf ? 10 * RUF_MS : RUF_MS; // zwei ganze Leiber je Punkt brauchen mehr als einen Ruf
        for (const [i, p] of reihe.entries()) {
            let x, xk;
            try {
                // die Argumente je Seite frisch (ein Netz, in das punkt() schreibt, trägt danach die Wirkung): wirft schon die Rufstelle, ist der Punkt kein Vergleich
                wctx.__arg = werte(p, p, i);
                x = RUF_ARG.runInContext(wctx, { timeout: argMs });
                xk = RUF_ARG.runInContext(wctx, { timeout: argMs });
            } catch (e) {
                argFehler = String((e && e.message) || e);
                max = Infinity;
                erste = erste || "Rufstelle Z." + ruf.zeile + " wirft an Punkt " + i + ": " + argFehler;
                if (/timed out/.test(argFehler)) {
                    frist = "Rufstelle Z." + ruf.zeile + " läuft über " + argMs + " ms an Punkt " + i;
                    break;
                }
                continue;
            }
            let a, b, fa = null, fb = null; // prettier-ignore
            ctx.__ruf = () => (ruf.lauf && name in H.lctx ? H.lctx : name in ctx ? ctx : H.lctx)[name](...x); // ein Lauf ruft im Lauf: dort nimmt der Mitschnitt auf
            try {
                a = RUF.runInContext(ctx, { timeout: argMs }); // eine Schleife ohne Ende an gebundenen Argumenten reißt laut, sie hängt nie
            } catch (e) {
                fa = String((e && e.message) || e);
                if (/timed out/.test(fa)) {
                    frist = "läuft über " + argMs + " ms an Punkt " + i;
                    break;
                }
            }
            try {
                b = z.f(...xk);
            } catch (e) {
                fb = String((e && e.message) || e);
            }
            if (fa && fa === fb) (beideWerfen++, (wurf = fa));
            // verglichen wird der Wert UND die Wirkung auf die Argumente (gitter, punkt, matrix schreiben in ihr Netz)
            const d = fa || fb ? (fa === fb ? 0 : Infinity) : abw([a, x], [b, xk]);
            if (d <= 1e-3) gleich++;
            else erste = erste || (fa || fb ? (fa ? "Entwurf" : "Kern") + " wirft „" + (fa || fb) + "“" : "erste Abweichung " + abwPfad([a, x], [b, xk]));
            max = Math.max(max, d);
        }
        // werfen beide an JEDEM Punkt gleich, ist nichts verglichen: kein Gleich aus dem Fehler
        const grund = frist ? "Entwurf " + frist : argFehler && gleich === 0 ? "Rufstelle Z." + ruf.zeile + " wirft: " + argFehler : beideWerfen === reihe.length ? "beide werfen an jedem Punkt: " + wurf : null; // prettier-ignore
        return { name, kname: z.kname, punkte: grund ? 0 : reihe.length, gleich: grund ? 0 : gleich, max: grund ? Infinity : max, wo: z.wo, ruf: ruf.zeile, grund, erste }; // prettier-ignore
    }
}
// eine Zahl aus dem echten Leser, frisch zur Rufzeit (nie eine Kopie hier)
function leserZahl(datei, re) {
    try {
        const t = fs.readFileSync(path.join(WURZEL, datei), "utf8");
        const m = t.match(re);
        return m ? { wert: +m[1], zeile: zeileAn(t, m.index) } : null;
    } catch {
        return null;
    }
}
const zahl3 = (m) => (m ? [+m[1], +m[2], +m[3]] : null);
const N3 = "\\(\\s*([-\\d.eE+]+)\\s*,\\s*([-\\d.eE+]+)\\s*,\\s*([-\\d.eE+]+)";
// (rein) sRGB-Hex → CIE L* (D65; CIE 15:2004)
function lStern(hex) {
    const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    const v = [0, 2, 4].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
    const Y = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    return Y > 216 / 24389 ? 116 * Math.cbrt(Y) - 16 : (24389 / 27) * Y;
}
// (rein) die Bühne in Zahlen: fov, Kamera, Ziel, Sonne (Höhe, Gegen-/Seiten-/Auflicht), Boden-L*, Stoffe
function buehneZahlen(code) {
    const V = "\\s*=\\s*new\\s+(?:THREE\\.)?(?:V3|Vector3)";
    const camVar = (code.match(/(?:const|let|var)\s+(\w+)\s*=\s*new\s+THREE\.PerspectiveCamera/) || [])[1];
    const lichter = [...code.matchAll(/(?:const|let|var)\s+(\w+)\s*=\s*new\s+THREE\.DirectionalLight\(\s*[^,)]*,\s*([\d.]+)/g)].map((m) => ({ name: m[1], staerke: +m[2] }));
    const fuehrung = lichter.slice().sort((a, b) => b.staerke - a.staerke)[0];
    const fov = (code.match(/PerspectiveCamera\(\s*([\d.]+)/) || [])[1];
    // (A102) auch die Kamera-Tafel der Seite: `KAM = { pos: new THREE.Vector3(…), ziel: new THREE.Vector3(…) }` (zerfall) — die Adresse des Blicks
    const T = "\\s*:\\s*new\\s+(?:THREE\\.)?(?:V3|Vector3)";
    const tafel = code.match(/\b(?:KAM|CAM|KAMERA)\w*\s*=\s*\{[^}]*\}/);
    const cam = (camVar && zahl3(code.match(new RegExp("\\b" + camVar + "\\.position\\.set" + N3)))) || zahl3(code.match(new RegExp("\\bCAM_(?:BASE|POS)\\w*" + V + N3))) || (tafel && zahl3(tafel[0].match(new RegExp("\\b(?:pos|ort|position)" + T + N3)))); // prettier-ignore
    const ziel = zahl3(code.match(new RegExp("(?:\\b" + (camVar || "camera") + "\\.lookAt|target\\.set|\\btarget" + V + "|\\bCAM_(?:LOOK|ZIEL|TARGET)\\w*" + V + ")" + N3))) || (tafel && zahl3(tafel[0].match(new RegExp("\\b(?:ziel|target|look)" + T + N3)))) || [0, 0, 0]; // prettier-ignore
    const sunPos = fuehrung ? zahl3(code.match(new RegExp("\\b" + fuehrung.name + "\\.position\\.set" + N3))) : null;
    const sunDir = sunPos ? null : zahl3(code.match(new RegExp("\\b(?:SUN|SONNE)_?(?:DIR|RICHTUNG)?\\w*" + V + N3, "i")));
    const sun = sunPos || sunDir;
    const aus = { fov: fov ? +fov : null, lichter, fuehrung: fuehrung ? fuehrung.name + " " + String(fuehrung.staerke).replace(".", ",") : null };
    const grad = (r) => Math.round((r * 1800) / Math.PI) / 10;
    if (cam) {
        aus.abstand = Math.round(Math.hypot(...cam.map((v, i) => v - ziel[i])) * 10) / 10;
        const c = cam.map((v, i) => v - ziel[i]);
        // die Pose als Zahl: Richtung von +z gegen +x (az) und Höhe (el), wie referenz-bogen stelle() sie liest
        aus.kamera = { ort: cam, ziel, fov: aus.fov, az: grad(Math.atan2(c[0], c[2])), el: grad(Math.asin(c[1] / (Math.hypot(...c) || 1))) };
    }
    if (sun) {
        const s = sun.map((v, i) => v - (sunPos ? ziel[i] : 0));
        const ls = Math.hypot(...s) || 1;
        aus.sonneHoehe = Math.round((Math.asin(s[1] / ls) * 180) / Math.PI);
        aus.sonne = { az: grad(Math.atan2(s[0], s[2])), hoehe: aus.sonneHoehe };
        if (cam) {
            const c = cam.map((v, i) => v - ziel[i]);
            const d = (s[0] * c[0] + s[2] * c[2]) / ((Math.hypot(s[0], s[2]) || 1) * (Math.hypot(c[0], c[2]) || 1));
            aus.licht = d < -0.34 ? "Gegenlicht" : d > 0.34 ? "Auflicht" : "Seitenlicht";
        }
    }
    // Boden-Albedo: Hex (sRGB) oder vec3/Color (linear, three ColorManagement) am ersten Boden-Namen
    const b = code.match(/(?:ground|boden|floor|terrain|soil)\w*[^\n]*?(?:(?:0x|#)([0-9a-fA-F]{6})|(?:vec3|Color)\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\))/i);
    if (b) {
        const Y = b[1] ? null : 0.2126 * b[2] + 0.7152 * b[3] + 0.0722 * b[4];
        aus.bodenL = Math.round((b[1] ? lStern(b[1]) : Y > 216 / 24389 ? 116 * Math.cbrt(Y) - 16 : (24389 / 27) * Y) * 10) / 10;
        aus.bodenZeile = zeileAn(code, b.index);
    }
    const stoffe = [...code.matchAll(/(?:(?:const|let|var)\s+|\b)(\w+)\s*[:=]\s*new\s+(?:THREE\.)?\w*Material\(/g)].map((m) => m[1]);
    aus.stoffe = [...code.matchAll(/new\s+(?:THREE\.)?\w*Material\(/g)].length;
    aus.stoffNamen = [...new Set(stoffe)];
    const grund = code.match(/(?:scene\.background\s*=\s*new\s+(?:THREE\.)?Color\(|setClearColor\()\s*(?:0x|["']#)([0-9a-fA-F]{6})/);
    if (grund) aus.grundL = Math.round(lStern(grund[1]) * 10) / 10;
    // was die Bühne trägt und das Studio nicht (Leser: worlds/huelle/huelle.js buehne)
    const luecke = [
        [/Bokeh|DepthOfField|\bfocus\b|aperture|\buFocus\b|\bFOCUS_[A-Z]\b|\bcoc\(/i, "Schärfentiefe"],
        [/SpotLight\([^)]*\)[\s\S]{0,400}?\.map\s*=|gobo/i, "Gobo"],
        [/\bfitCam\w*\(|\bfit(?:Camera|ToView)\w*\(/, "Laufzeit-Kamera"],
    ];
    aus.luecken = luecke.filter(([re]) => re.test(code)).map(([, n]) => n);
    // A78 die Nebenlichter und der Nebel MIT ihrer Zahl (die Führung trägt das Studio als Sonne, der Rest fehlt ihm): jede weitere
    // DirectionalLight, Himmel-, Punkt-, Spot- und Flächenlicht mit Stärke, Summe in % der Führung; Nebel mit Dichte bzw. near–far
    const k = (v) => String(v).replace(".", ",");
    const neben = lichter.filter((l) => l !== fuehrung).map((l) => ({ wer: l.name, s: l.staerke }));
    for (const m of code.matchAll(/new\s+(?:THREE\.)?(Hemisphere|Point|Spot|RectArea)Light\(([^)]*)\)/g)) {
        const a = m[2].split(",").map((x) => parseFloat(x));
        const s = m[1] === "Hemisphere" ? a[2] : a[1];
        neben.push({ wer: { Hemisphere: "Himmel", Point: "Punkt", Spot: "Spot", RectArea: "Fläche" }[m[1]], s: Number.isFinite(s) ? s : 1 });
    }
    // an der Seite zur Kamera (Lambert, three legacy: diffus = Albedo · Stärke · N·L; die Fläche zeigt waagrecht zur Kamera, der Himmel
    // trifft eine senkrechte Fläche halb): je Licht sein Beitrag an der Fläche, die das Foto zeigt — Richtung UND Stärke
    const nK = cam && (() => { const c = [cam[0] - ziel[0], 0, cam[2] - ziel[2]], l = Math.hypot(...c) || 1; return c.map((v) => v / l); })(); // prettier-ignore
    const nl = (name) => { const p = nK && name && zahl3(code.match(new RegExp("\\b" + name + "\\.position\\.set" + N3))); if (!p) return null; const d = p.map((v, i) => v - ziel[i]), l = Math.hypot(...d) || 1; return Math.max(0, (d[0] * nK[0] + d[2] * nK[2]) / l); }; // prettier-ignore
    const r2 = (v) => Math.round(v * 100) / 100;
    for (const l of neben) l.seite = r2(l.wer === "Himmel" ? l.s * 0.5 : l.s * (nl(l.wer) ?? 1));
    if (neben.length) {
        const summe = neben.reduce((t, l) => t + (l.s || 0), 0);
        const fs_ = fuehrung && nl(fuehrung.name) != null ? r2(fuehrung.staerke * nl(fuehrung.name)) : null, ss = r2(neben.reduce((t, l) => t + l.seite, 0)); // prettier-ignore
        aus.nebenlichter = { n: neben.length, summe: r2(summe), anteil: fuehrung && fuehrung.staerke ? Math.round((100 * summe) / fuehrung.staerke) : null, seite: ss, fuehrungSeite: fs_, anteilSeite: fs_ ? Math.round((100 * ss) / fs_) : null, je: neben }; // prettier-ignore
        aus.luecken.push(`Nebenlichter ${neben.length} (${neben.map((l) => `${l.wer} ${k(l.s)}`).join(" + ")}${aus.nebenlichter.anteil == null ? "" : ` = ${aus.nebenlichter.anteil} % der Führung ${k(fuehrung.staerke)}`}; an der Seite zur Kamera ${neben.map((l) => `${l.wer} ${k(l.seite)}`).join(" + ")}${fs_ ? ` = ${aus.nebenlichter.anteilSeite} % der Führung ${k(fs_)}` : ""})`); // prettier-ignore
    }
    if (/scene\.environment\s*=/.test(code)) aus.luecken.push(`Umgebungslicht (scene.environment${(code.match(/envMapIntensity\s*:\s*([\d.]+)/) || [])[1] ? `, envMapIntensity bis ${k(Math.max(...[...code.matchAll(/envMapIntensity\s*:\s*([\d.]+)/g)].map((m) => +m[1])))}` : ""})`); // prettier-ignore
    const tm = code.match(/toneMapping\s*=\s*THREE\.(\w+)ToneMapping[\s\S]{0,80}?toneMappingExposure\s*=\s*([\d.]+)/);
    if (tm) aus.luecken.push(`Tonkurve ${tm[1]} · Belichtung ${k(tm[2])}`);
    const nebel = code.match(/new\s+(?:THREE\.)?(FogExp2|Fog)\(\s*[^,)]+(?:,\s*([\d.]+))?(?:,\s*([\d.]+))?/);
    if (nebel) aus.luecken.push(nebel[1] === "FogExp2" ? `Nebel Dichte ${k(nebel[2] || "?")} je m (Sicht ${nebel[2] ? Math.round(Math.sqrt(3.912) / +nebel[2]) : "?"} m, Koschmieder 2 %)` : `Nebel ${k(nebel[2] || "?")}–${k(nebel[3] || "?")} m`); // prettier-ignore
    else if (/scene\.fog\b/.test(code)) aus.luecken.push("Nebel");
    aus.glieder = buehneGlieder(code, cam && ziel ? Math.hypot(...cam.map((v, i) => v - ziel[i])) : null, cam);
    // A78 DIE GLIEDER AM HELLSTEN DIFFUSEN STOFF (Leser: entwurfLichtAnteile über referenz-bogen zeile): kd = Y·(1 − metalness), F0 =
    // 0,04·(1 − m) + Y·m (three MeshStandard), Führung F = kd·Stärke·N·L, Neben N = kd·Σ Seite, Umgebung U = (kd + F0)·L_env·envMapIntensity
    const lin = entwurfFarbraum(code).linear;
    const st = [...code.matchAll(/(\w+)\s*[:=]\s*new\s+(?:THREE\.)?Mesh(?:Standard|Physical|Lambert|Phong)Material\(\s*\{([^}]*)\}/g)].map((m) => { const c = m[2].match(/color\s*:\s*(?:0x|["']#)([0-9a-fA-F]{6})/), me = +((m[2].match(/metalness\s*:\s*([\d.]+)/) || [])[1] || 0), ei = +((m[2].match(/envMapIntensity\s*:\s*([\d.]+)/) || [])[1] || 1); if (!c || /emissive\s*:\s*(?:0x|["']#)(?!0{6})[0-9a-fA-F]{6}/.test(m[2])) return null; const Y = lumLinear(c[1], lin); return { name: m[1], Y, kd: Y * (1 - me), F0: 0.04 * (1 - me) + Y * me, ei }; }).filter(Boolean); // prettier-ignore
    // der mittlere Stoff der Bühne (jeder beleuchtete gleich gewichtet — die Fläche je Stoff kennt erst das Bild): N/F hängt nicht am Stoff
    // (beide ∝ kd), nur U trägt die Metalle (F0) und ihr envMapIntensity
    const mi = (f) => st.reduce((t, s) => t + f(s), 0) / (st.length || 1);
    const hell = st.length ? { name: "Mittel " + st.length + " Stoffe", kd: mi((s) => s.kd), F0: mi((s) => s.F0), ei: mi((s) => ((s.kd + s.F0) * s.ei)) / (mi((s) => s.kd + s.F0) || 1) } : null; // prettier-ignore
    if (hell) {
        const stops = /scene\.environment\s*=/.test(code) ? [...code.matchAll(/addColorStop\(\s*([\d.]+)\s*,\s*["']#([0-9a-fA-F]{6})["']/g)].map((m) => [+m[1], lumLinear(m[2], true)]) : []; // prettier-ignore
        const fS = fuehrung ? fuehrung.staerke * ((nl(fuehrung.name) ?? 1) || 0) : 0;
        const nS = neben.reduce((t, l) => t + (l.seite || 0), 0);
        const fog = nebel && nebel[1] === "FogExp2" && cam ? { rho: +nebel[2], d: Math.hypot(...cam.map((v, i) => v - ziel[i])), Y: lumLinear((code.match(/FogExp2\(\s*(?:0x|["']#)([0-9a-fA-F]{6})/) || [])[1] || "000000", lin) } : null; // prettier-ignore
        aus.lichtAnteil = { stoff: hell.name, F: r2(hell.kd * fS), N: r2(hell.kd * nS), U: r2((hell.kd + hell.F0) * umgebungMittel(stops) * hell.ei), kurve: tm ? tm[1] : null, k: tm ? +tm[2] : 1, nebel: fog }; // prettier-ignore
    }
    // A126 DIE KARTE DER SEITE (Leser: `entwurfWahl` auge): die Beleuchtung einer WAAGRECHTEN Fläche — die Fläche, an der die Welt ihre
    // Blende eicht (welt-licht `belichtungAusLicht`: E waagrecht, die 18-%-Karte auf `zielKarte`) — aus Führung · Himmel · Umgebung der
    // Seite, ohne die Nebenlichter (die trägt die Wahl als Anteil an der Sonne): Führung Stärke · sin(Höhe), Himmel Stärke · Y(Himmelsfarbe)
    // (three r128 legacy, Normale oben), Umgebung ihr Mittel
    const pk = fuehrung && zahl3(code.match(new RegExp("\\b" + fuehrung.name + "\\.position\\.set" + N3)));
    if (pk && ziel) {
        const hm = code.match(/new\s+(?:THREE\.)?HemisphereLight\(\s*(?:0x|["']#)([0-9a-fA-F]{6})["']?\s*,[^,]*,\s*([\d.]+)/);
        const stops = /scene\.environment\s*=/.test(code) ? [...code.matchAll(/addColorStop\(\s*([\d.]+)\s*,\s*["']#([0-9a-fA-F]{6})["']/g)].map((m) => [+m[1], lumLinear(m[2], true)]) : []; // prettier-ignore
        const d = pk.map((v, i) => v - ziel[i]);
        aus.karte = r2(fuehrung.staerke * Math.max(0, d[1] / (Math.hypot(...d) || 1)) + (hm ? +hm[2] * lumLinear(hm[1], entwurfFarbraum(code).linear) : 0) + umgebungMittel(stops)); // prettier-ignore
    }
    return aus;
}

// (rein, A126) DIE WAHL DER SEITE AN DIE EINE BÜHNE (Leser: worlds/huelle/huelle.js buehne `B.wahl`): was die Seite an Licht, Luft
// und Auge setzt, geht als DATEN an die Bühne der Welt, nie als eigene Szene — die Führung trägt die Sonne der Welt, jedes weitere
// Richtlicht ist ein Nebenlicht mit seinem ANTEIL an der Führung, seiner Richtung zum Ziel und seiner Farbe; den Himmel und die
// Umgebung trägt der Himmel der Welt, die Tonkurve ihr Auge (die Belichtung der Seite als Ausgleich in EV); der Nebel der Seite
// (FogExp2 ρ, Transmission e^−(ρd)²) geht als Extinktion β der Luft (Beer-Lambert e^−βd), gleich am Abstand d des Blicks.
// Band: ASC Manual 2013 / Lighting ratio — Führung:Füllung 2:1 bis 8:1, eine Füllung über der Führung (Anteil > 1) bricht das Gesetz
function entwurfWahl(code) {
    const z = buehneZahlen(code);
    const ziel = (z.kamera && z.kamera.ziel) || [0, 0, 0];
    const fs = z.lichter.length ? Math.max(...z.lichter.map((l) => l.staerke)) : 0;
    const r3 = (v) => Math.round(v * 1000) / 1000;
    const farbe = (name) => { const m = code.match(new RegExp("\\b" + name + "\\s*=\\s*new\\s+(?:THREE\\.)?DirectionalLight\\(\\s*(?:0x|[\"']#)([0-9a-fA-F]{6})")); return m ? "#" + m[1].toLowerCase() : "#ffffff"; }; // prettier-ignore
    let fuehrungWeg = false;
    const neben = [];
    for (const l of z.lichter) {
        if (!fuehrungWeg && l.staerke === fs) { fuehrungWeg = true; continue; } // prettier-ignore
        const p = zahl3(code.match(new RegExp("\\b" + l.name + "\\.position\\.set" + N3)));
        if (!p) continue;
        const d = p.map((v, i) => v - ziel[i]), n = Math.hypot(...d) || 1; // prettier-ignore
        neben.push({ wer: l.name, anteil: fs ? r3(l.staerke / fs) : 0, richtung: d.map((v) => r3(v / n)), farbe: farbe(l.name) });
    }
    const tm = code.match(/toneMapping\s*=\s*THREE\.(\w+)ToneMapping[\s\S]{0,80}?toneMappingExposure\s*=\s*([\d.]+)/);
    const fog = code.match(/new\s+(?:THREE\.)?FogExp2\(\s*(?:0x|["']#)?([0-9a-fA-F]{6})?["']?\s*,\s*([\d.]+)/);
    const ei = [...code.matchAll(/envMapIntensity\s*:\s*([\d.]+)/g)].map((m) => +m[1]);
    const ab = z.abstand || 1;
    // A126 DER GRUND DER SEITE: die erste Platte (PlaneGeometry) mit ihrem Stoff und das Raster (GridHelper Weite/Teilung) — der Stoff
    // geht an den EINEN Grund der Bühne, kein zweiter Boden (Kodak R-27: der Grund ist die Bezugsfläche, an ihm misst das Auge die Farbe)
    // dazu ihre Weite (die Platte endet, dahinter steht der Grund der Szene) und die Deckung der Fuge (GridHelper `opacity`)
    const pl = code.match(/PlaneGeometry\(\s*([\d.]+)[^)]*\)\s*,\s*new\s+(?:THREE\.)?Mesh(?:Standard|Physical)Material\(\{([^}]*)\}/);
    const stoffZahl = (k, d) => { const m = pl && pl[2].match(new RegExp("\\b" + k + "\\s*:\\s*([\\d.]+)")); return m ? +m[1] : d; }; // prettier-ignore
    const pf = pl && pl[2].match(/\bcolor\s*:\s*(?:0x|["']#)([0-9a-fA-F]{6})/);
    const gh = code.match(/(\w+)\s*=\s*new\s+(?:THREE\.)?GridHelper\(\s*([\d.]+)\s*,\s*(\d+)/);
    const gd = gh && code.match(new RegExp("\\b" + gh[1] + "\\.material\\.opacity\\s*=\\s*([\\d.]+)"));
    const grund = pf ? { farbe: "#" + pf[1].toLowerCase(), rauheit: stoffZahl("roughness", 1), metall: stoffZahl("metalness", 0), umgebung: stoffZahl("envMapIntensity", 1), raster: gh ? r3(+gh[2] / +gh[3]) : 0, weite: +pl[1], ...(gd ? { fuge: +gd[1] } : {}) } : null; // prettier-ignore
    // DER GRUND DER SZENE (`scene.background`): eine Seite ohne Himmel zeigt hinter ihrer Platte diese Farbe — die Ferne der Bühne
    const hg = code.match(/scene\.background\s*=\s*new\s+(?:THREE\.)?Color\(\s*(?:0x|["']#)([0-9a-fA-F]{6})/);
    return {
        neben,
        grund,
        ...(hg ? { hinter: "#" + hg[1].toLowerCase() } : {}),
        nebel: fog ? { dichte: +fog[2], beta: Math.max(0.001, r3(+fog[2] * +fog[2] * ab)), farbe: "#" + (fog[1] || "000000").toLowerCase(), abstand: ab } : null, // prettier-ignore
        // A126 DAS AUGE DER SEITE: `anzeige` ist das Bild (linear) der 18-%-Karte unter Licht, Belichtung und Tonkurve der Seite — die
        // Bühne legt ihre Blende so, dass dieselbe Karte unter der Kurve der Welt dasselbe Bild trägt (ISO 2720 / Lagarde 2014: die Karte
        // eicht das Auge; three r128 ACESFilmic: Weiß 1,0 → 0,80)
        auge: tm ? { kurve: tm[1], ev: r3(Math.log2(+tm[2])), ...(z.karte && TONKURVE[tm[1]] ? { karte: z.karte, anzeige: r3(TONKURVE[tm[1]](0.18 * z.karte * +tm[2])) } : {}) } : null, // prettier-ignore
        umgebung: /scene\.environment\s*=/.test(code) ? { staerke: ei.length ? Math.max(...ei) : 1 } : null,
    };
}
// (rein) Leuchtdichte Y eines Hex: linear gelesen (three r128 ohne Farbverwaltung, CanvasTexture ohne Kodierung) oder sRGB entschlüsselt
function lumLinear(hex, linear) {
    const c = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (linear ? v : v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); // prettier-ignore
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
// (rein) das Raumwinkel-Mittel eines Verlaufs der Umgebung (equirektangular, v = 0 oben): Gewicht sin θ je Zeile, linear zwischen Stopps
function umgebungMittel(stops) {
    if (!stops.length) return 0;
    const s = [...stops].sort((a, b) => a[0] - b[0]);
    const an = (v) => { if (v <= s[0][0]) return s[0][1]; for (let i = 1; i < s.length; i++) if (v <= s[i][0]) { const t = (v - s[i - 1][0]) / (s[i][0] - s[i - 1][0] || 1); return s[i - 1][1] + t * (s[i][1] - s[i - 1][1]); } return s[s.length - 1][1]; }; // prettier-ignore
    let w = 0, y = 0; // prettier-ignore
    for (let i = 0; i < 180; i++) { const v = (i + 0.5) / 180, g = Math.sin(v * Math.PI); w += g; y += g * an(v); } // prettier-ignore
    return y / w;
}
// DIE TONKURVEN (rein, grau): three r128 ACESFilmic = Hill 2016 RRT+ODT-Fit auf Belichtung/0,6 (Narkowicz 2015: Weiß 1,0 → 0,80) · Khronos
// PBR Neutral 2024 (Schwarz-Versatz 0,04, Schulter ab 0,76) ist die Kurve der Welt (dirigent-ankunft.js tonKurveSetzen) · Reinhard x/(1+x)
const TONKURVE = Object.freeze({
    ACESFilmic: (h) => { const v = h / 0.6; return Math.min(1, Math.max(0, (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081))); }, // prettier-ignore
    Neutral: (h) => { const o = h < 0.08 ? h - 6.25 * h * h : 0.04, c = h - o; if (c < 0.76) return c; return 1 - (0.24 * 0.24) / (c + 0.24 - 0.76); }, // prettier-ignore
    Reinhard: (h) => h / (1 + h),
    Linear: (h) => Math.min(1, h),
});
const lAusY = (Y) => (Y > 216 / 24389 ? 116 * Math.cbrt(Y) - 16 : (24389 / 27) * Y);
const yAusL = (L) => (L > 8 ? ((L + 16) / 116) ** 3 : (L * 27) / 24389);
// (rein) A78 DIE GLIEDER DES LICHTS am L* der Referenz: das Foto ist die Stütze — sein L* rückwärts durch Nebel und Tonkurve des Entwurfs
// zur Leuchte H, dann je Glied der Schritt in L*, der Reihe nach: Nebel (Koschmieder: T = e^−(ρd)²) · Nebenlichter · Umgebung · Tonkurve
// der Welt. a = buehneZahlen().lichtAnteil, lRef = L* der Referenz → { stufen: [{ glied, dL }], summe, ende } (dL > 0: das Glied hellt)
function entwurfLichtAnteile(a, lRef) {
    if (!a || !Number.isFinite(lRef)) return null;
    const kurve = TONKURVE[a.kurve || "Linear"];
    if (!kurve) return { fehler: "Tonkurve " + a.kurve + " ohne Gesetz" };
    let Y = yAusL(lRef);
    const stufen = [];
    const schritt = (glied, Yn) => { stufen.push({ glied, dL: Math.round((lAusY(Y) - lAusY(Yn)) * 10) / 10 }); Y = Yn; }; // prettier-ignore
    if (a.nebel) { const T = Math.exp(-((a.nebel.rho * a.nebel.d) ** 2)); schritt("Nebel", Math.max(0, (Y - a.nebel.Y * (1 - T)) / T)); } // prettier-ignore
    let lo = 0, hi = 64; // prettier-ignore
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (kurve(m) < Y) lo = m; else hi = m; } // prettier-ignore
    let H = (lo + hi) / 2;
    const ganz = a.F + a.N + a.U || 1;
    const glied = (name, teil) => { H *= teil; schritt(name, kurve(H)); }; // prettier-ignore
    if (a.N) glied("Nebenlichter", (a.F + a.U) / ganz);
    if (a.U) glied("Umgebung", a.F / ((a.F + a.U) || 1));
    if (a.kurve !== "Neutral") schritt("Tonkurve " + (a.kurve || "keine") + " → Neutral", TONKURVE.Neutral(H));
    return { stufen, summe: Math.round(stufen.reduce((t, s) => t + s.dL, 0) * 10) / 10, ende: Math.round(lAusY(Y) * 10) / 10 };
}
// NERV lichtAnteilHaelt (Ratsche): ein Licht WEGnehmen kann nur dunkeln — Nebenlichter und Umgebung tragen dL ≥ 0, und die Glieder
// summieren genau L*(Referenz) − L*(Ende) (Teleskop) · still bis zum Bruch, Täter scripts/lib/entwurf-saug.cjs buehneZahlen lichtAnteil
function lichtAnteilHaelt(r, lRef) {
    if (!r || r.fehler) return null;
    const neg = r.stufen.find((s) => /Neben|Umgebung/.test(s.glied) && s.dL < -0.05);
    if (neg) return `NERV lichtAnteil: ${neg.glied} hellt um ${-neg.dL} L* beim WEGnehmen (Soll dL ≥ 0, ein Licht addiert Leuchtdichte) · Täter scripts/lib/entwurf-saug.cjs buehneZahlen lichtAnteil`; // prettier-ignore
    if (Math.abs(r.summe - (lRef - r.ende)) > 0.3) return `NERV lichtAnteil: die Glieder summieren ${r.summe} statt ${Math.round((lRef - r.ende) * 10) / 10} L* (Teleskop) · Täter scripts/lib/entwurf-saug.cjs entwurfLichtAnteile`; // prettier-ignore
    return null;
}
// (rein) A78 das mittlere L* (CIE 1976, sRGB IEC 61966-2-1) der Pixel eines RGBA-Bilds {W, H, u8}, wo die Maske (RGB, Kanal 0 > 127)
// das Werk trägt, ab Zeile y0 (über ihr liegt der Streifen der Bühne) — wie der Bogen `mittel` es je Pixel mittelt
function lMittelMaske(px, maskeRgb, y0 = 0) {
    const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    let s = 0, n = 0; // prettier-ignore
    for (let y = Math.ceil(y0); y < px.H; y++)
        for (let x = 0; x < px.W; x++) {
            const i = y * px.W + x;
            if (maskeRgb[i * 3] <= 127) continue;
            s += lAusY(0.2126 * lin(px.u8[i * 4]) + 0.7152 * lin(px.u8[i * 4 + 1]) + 0.0722 * lin(px.u8[i * 4 + 2]));
            n++;
        }
    return n ? Math.round((s / n) * 10) / 10 : null;
}
// NERV weltFotoHaelt (Zeuge, A78): das Foto im Licht der Welt ist GEMESSEN, `entwurfLichtAnteile` RECHNET dasselbe aus dem Foto der Seite —
// liegen beide weiter als 10 L* auseinander (Band des Pflichtenhefts: L*-Abstand ≤ 10), rechnet eines der Glieder falsch oder der Haken
// nahm ein Licht nicht · still bis zum Bruch, Täter scripts/lib/werkbank-werk-baum.cjs ENTWURF_WELT oder entwurf-saug entwurfLichtAnteile
function weltFotoHaelt(gemessen, gerechnet, band = 10) {
    if (!Number.isFinite(gemessen) || !Number.isFinite(gerechnet)) return null;
    const d = Math.round(Math.abs(gemessen - gerechnet) * 10) / 10;
    return d > band ? `NERV weltFoto: L* im Licht der Welt gemessen ${gemessen} ↔ gerechnet ${gerechnet} (Abstand ${d} > ${band}) · Täter scripts/lib/werkbank-werk-baum.cjs ENTWURF_WELT oder scripts/lib/entwurf-saug.cjs entwurfLichtAnteile` : null; // prettier-ignore
}
// (rein) die Sicht der Reihe aus den Bühnen-Zahlen: Richtung, Höhe, fov der Kamera, Licht relativ zu ihr
function buehneSicht(z, gegenstand) {
    if (!z || !z.kamera || !Number.isFinite(z.kamera.fov)) return null;
    const k = z.kamera;
    const licht = z.sonne ? { az: Math.round((((z.sonne.az - k.az + 540) % 360) - 180) * 10) / 10, el: z.sonne.hoehe } : null;
    return { az: k.az, el: k.el, fov: k.fov, abstand: z.abstand, ziel: k.ziel, gegenstand, luecken: z.luecken || [], licht, lichtAnteil: z.lichtAnteil || null, ...(z.glieder && z.glieder.grund === "geschlossen" ? { glieder: z.glieder } : {}) }; // prettier-ignore
}
// (rein) A89 DIE GLIEDER DER BÜHNE aus dem Quelltext des Entwurfs (Leser: STUDIO_POSE `buehne`, der Halter nimmt getragene Lücken):
// der Grund — „geschlossen“, wo scene.background eine Textur oder einen Würfel trägt (kein Himmel, kein Horizont), „farbe“ bei Color
// oder null — und der Nebel mit seiner Durchlässigkeit am Motiv (FogExp2 T = exp(−(σ·d)²), Fog linear). Koschmieder 1924: unter 2 %
// Kontrastverlust (V = 3,912/σ) sieht das Auge den Nebel nicht; steht er am Motiv darunter, trägt ihn der geschlossene Grund aus dem Foto
const KOSCHMIEDER_EPS = 0.02;
function buehneGlieder(code, abstand, cam) {
    const c = String(code || "");
    const bg = c.match(/scene\.background\s*=\s*([^;\n]+)/);
    const g = { grund: bg ? (/^\s*(?:null\b|new\s+(?:THREE\.)?Color\b)/.test(bg[1]) ? "farbe" : "geschlossen") : null, nebel: null };
    const n = c.match(/new\s+(?:THREE\.)?(FogExp2|Fog)\(\s*[^,)]+(?:,\s*([\d.]+))?(?:,\s*([\d.]+))?/);
    const d = Number.isFinite(abstand) ? abstand : null;
    if (n) {
        const T = d == null ? null : n[1] === "FogExp2" ? Math.exp(-(((+n[2] || 0) * d) ** 2)) : Math.min(1, Math.max(0, ((+n[3] || 1000) - d) / ((+n[3] || 1000) - (+n[2] || 1)))); // prettier-ignore
        g.nebel = { art: n[1], dichte: n[1] === "FogExp2" ? +n[2] || null : null, abstand: d == null ? null : +d.toPrecision(4), T: T == null ? null : +T.toFixed(4) };
    }
    // DAS AUGE: der Zerstreuungskreis des Entwurfs (coc = |1/z_f − 1/z|·uScale, Deckel uMax, in Texeln seines Halbbilds, wo `>>1`
    // es halbiert) als Bruchteil der Bildhöhe, maßstabsfrei: coc/H = min(c0·|1 − z_f/z|, max), z_f relativ zum Abstand der Kamera
    const nz = (re) => +((c.match(re) || [])[1] || NaN);
    const halb = /rtHalf|>>\s*1\b/.test(c) ? 2 : 1;
    const hRef = nz(/\bk\s*=\s*\w+\s*\/\s*([\d.]+)\s*;\s*\w+\.uScale/) || 1080;
    const skala = nz(/uScale\.value\s*=\s*([\d.]+)\s*\*/) || nz(/uScale\s*:\s*\{\s*value\s*:\s*([\d.]+)/);
    const deckel = nz(/uMax\.value\s*=\s*Math\.max\(\s*[\d.]+\s*,\s*([\d.]+)\s*\*/) || nz(/uMax\s*:\s*\{\s*value\s*:\s*([\d.]+)/);
    const fp = zahl3(c.match(new RegExp("\\bFO(?:C|K)US_A\\s*=\\s*new\\s+(?:THREE\\.)?(?:V3|Vector3)" + N3)));
    const zf = cam && fp ? Math.hypot(...cam.map((v, i) => v - fp[i])) : nz(/uFocus\s*:\s*\{\s*value\s*:\s*([\d.]+)/);
    g.schaerfe = /\bcoc\(|\buFocus\b/.test(c) && skala > 0 && deckel > 0 && zf > 0 && d > 0 ? { c0: +((halb * skala) / hRef / zf).toFixed(4), max: +((halb * deckel) / hRef).toFixed(4), fokusRel: +(zf / d).toFixed(3) } : null; // prettier-ignore
    // DIE SONNENFLECKEN (Gobo als Lochkamera, Grebe-Ellis 2025: Sonne 0,533°, Bild : Abstand = 1 : 108): ein Spot mit Maske lässt die
    // Sonne nur durch Kronenlücken — die Flecken liegen im Sonnenraum, ihr Durchmesser ist die Kronenhöhe durch 108
    g.gobo = /SpotLight\([^)]*\)[\s\S]{0,400}?\.map\s*=|gobo/i.test(c) ? goboDerKrone(GOBO_HOCH, GOBO_ANTEIL) : null;
    const zu = g.grund === "geschlossen";
    g.traegt = { nebel: !!(zu && g.nebel && g.nebel.T != null && g.nebel.T >= 1 - KOSCHMIEDER_EPS), schaerfe: !!(zu && g.schaerfe), gobo: !!(zu && g.gobo) }; // prettier-ignore
    return g;
}
// (rein) DER SONNENFLECK (Grebe-Ellis & Quick 2026, Am. J. Phys. 94, 106: Sonne 0,533°): das Lochkamera-Bild einer Kronenlücke in
// der Höhe h (m) hat den Durchmesser d = 2 h tan(0,2665°) = h/107,5 senkrecht zur Sonne, auf der Fläche gestreckt um 1/sin(Einfall)
const SONNE_GRAD = 0.533;
function sonnenFleck(h, einfallGrad = 90) {
    const d = 2 * h * Math.tan(((SONNE_GRAD / 2) * Math.PI) / 180);
    return { d, lang: d / Math.max(1e-3, Math.sin((einfallGrad * Math.PI) / 180)), krone: h / d };
}
// die Lücken des Entwurfs moos (index.html makeGobo: Flecken 6–46 px und 30–80 px im Kegel von 1024 px ≈ 163 cm → d 2–22 cm, h 2–24 m;
// belichtet ≈ 15 % der Fläche nach dem Laub darüber)
const GOBO_HOCH = [2, 24], GOBO_ANTEIL = 0.15; // prettier-ignore
// (rein) die Krone als Raster der Lücken: eine Zelle trägt höchstens einen Fleck ganz (Zelle ≥ 2,07 · größter Halbmesser), die Dichte
// trifft den Anteil belichtet: E[π r²]/Zelle² · Dichte, h = a + (b − a) u², r = h/(2 · krone)
function goboDerKrone(hoch, anteil) {
    const [a, b] = hoch, krone = sonnenFleck(1).krone; // prettier-ignore
    const zelle = +((2.07 * b) / (2 * krone)).toFixed(4);
    const h2 = a * a + (2 * a * (b - a)) / 3 + ((b - a) * (b - a)) / 5;
    const dicht = +Math.min(1, (anteil * zelle * zelle) / ((Math.PI * h2) / (4 * krone * krone))).toFixed(3);
    return { art: "lochkamera", sonneGrad: SONNE_GRAD, krone: +krone.toFixed(2), hoch: [a, b], zelle, dicht, anteil };
}
// DER NERV DER KRONE (Leser: der Halter am eingepassten Bild): die Pose meldet den Faktor, den die Sonne trug — an, d/h gleich dem
// Gesetz (± 5 %), Anteil belichtet im Band des Entwurfs (± 0,03), sonst trug der Fang andere Flecken als der Entwurf
function goboHaelt(g, p) {
    if (!g) return null;
    if (!p) return "NERV goboHaelt: der Entwurf trägt Sonnenflecken, das Bild keine (die Bühne hat keinen Faktor der Sonne oder STUDIO_POSE `buehne.gobo` fehlt) — Täter worlds/huelle/huelle.js goboDerSonne"; // prettier-ignore
    const soll = 1 / sonnenFleck(1).krone;
    if (p.an !== 1 || !(Math.abs(p.dJeH / soll - 1) <= 0.05) || !(Math.abs(p.anteil - g.anteil) <= 0.03)) return `NERV goboHaelt: an ${p.an}, d/h ${p.dJeH} gegen Gesetz ${soll.toFixed(5)} (± 5 %), belichtet ${(+p.anteil).toFixed(3)} gegen ${g.anteil} (± 0,03) — Täter scripts/lib/werkbank-studio-ruhe.cjs STUDIO_POSE Gobo`; // prettier-ignore
    return null;
}
// (rein) Potmesil & Chakravarty 1981: der Zerstreuungskreis als Bruchteil der Bildhöhe, 0 im Fokus, wächst mit |1 − z_f/z| bis zum Deckel
function zerstreuung(z, zf, s) {
    return z > 0 && zf > 0 && s ? Math.min(s.c0 * Math.abs(1 - zf / z), s.max) : 0;
}
// DER NERV DES AUGES (Leser: der Halter am eingepassten Bild): die Pose meldet coc im Fokus, am Grund und den Deckel, den sie zeichnete —
// im Fokus 0, am Grund ≤ Deckel und gleich dem Gesetz (± 1 px), sonst trug der Fang ein anderes Auge als der Entwurf
function schaerfeHaelt(s, p) {
    if (!s) return null;
    if (!p) return "NERV schaerfeHaelt: der Entwurf trägt Schärfentiefe, das Bild keine (STUDIO_POSE `buehne.schaerfe` fehlt) — Täter scripts/lib/werkbank-studio-halter.cjs eingepasst"; // prettier-ignore
    const soll = zerstreuung(p.zGrund, p.zf, s) * p.h;
    if (!(p.cocFokus <= 0.5) || !(p.cocGrund <= s.max * p.h + 1) || !(Math.abs(p.cocGrund - soll) <= 1)) return `NERV schaerfeHaelt: coc im Fokus ${p.cocFokus} px (Soll 0), am Grund ${p.cocGrund} px gegen Gesetz ${soll.toFixed(1)} px (Deckel ${(s.max * p.h).toFixed(1)}) — Täter scripts/lib/werkbank-studio-ruhe.cjs STUDIO_POSE Raster des Grunds`; // prettier-ignore
    return null;
}
// der Entwurf der Reihe: ein Ordner artifacts/entwurf/<g> mit bild.jpg und index.html, dessen <g> ein Wort des Werks ist
function entwurfDerReihe(worte, ordner = ORDNER) {
    const w = new Set(
        String(worte || "")
            .toLowerCase()
            .split(/[^a-zäöüß0-9]+/)
            .filter(Boolean),
    );
    const da = fs.existsSync(ordner) ? fs.readdirSync(ordner) : [];
    const g = da.find((d) => w.has(d.toLowerCase()) && fs.existsSync(path.join(ordner, d, "bild.jpg")) && fs.existsSync(path.join(ordner, d, "index.html")));
    return g ? { gegenstand: g, bild: path.join(ordner, g, "bild.jpg"), html: path.join(ordner, g, "index.html") } : null;
}
// DIE EINHEIT DER SEITE (A71; BIPM 2019, SI-Broschüre: 1 cm = 0,01 m): eine Seite, die „Einheit: 1 = 1 cm“ sagt, zeichnet in
// Zentimetern; die Bühne spricht Meter — (rein) Quelltext → Meter je Einheit der Seite (1 ohne Wort). Auch das Wort im Kopf des Kerns
// zählt (platz8, A134: lebenslauf „Einheit: Zentimeter“ fiel durch und stand 100-fach zu groß); eine Einheit in einer PARAMETER-Zeile
// (`einheit: 'Sprosse/cm2'`) steht in Anführung und zählt nicht
const EINHEIT_M = { mm: 0.001, cm: 0.01, dm: 0.1, m: 1, km: 1000, millimeter: 0.001, zentimeter: 0.01, dezimeter: 0.1, meter: 1, kilometer: 1000 }; // prettier-ignore
function einheitDerSeite(html) {
    const t = String(html || ""), a = t.indexOf("KERN-ANFANG"); // prettier-ignore
    const m = /Einheit\s*:?\s*1\s*(?:=|entspricht)\s*1\s*(mm|cm|dm|m|km)\b/i.exec(t) || /\bEinheit(?:en)?\s*[:=]\s*(Kilometer|Dezimeter|Zentimeter|Millimeter|Meter|km|dm|cm|mm|m)\b/i.exec(a >= 0 ? t.slice(a) : t); // prettier-ignore
    return m ? EINHEIT_M[m[1].toLowerCase()] : 1;
}
// EINE KAMERA (A71; Hartley & Zisserman 2004: P = K[R|t] gilt für EIN Bild; Friedman & Jones 2015, Cryptomatte: die Maske gilt nur
// aus demselben Lauf wie das Bild): `entwurf bild` legt Foto, Maske und Bühne in EINEM Zug, buehne.json trägt den Fingerabdruck des
// Fotos (`foto`: Datei, W, H, sha1) — (rein) Bild-Kopf → { W, H } aus SOF0…2 (JPG) oder IHDR (PNG), null sonst
function bildKopfMass(b) {
    if (!b || b.length < 24) return null;
    if (b[0] === 0x89 && b[1] === 0x50) return { W: b.readUInt32BE(16), H: b.readUInt32BE(20) };
    if (b[0] !== 0xff || b[1] !== 0xd8) return null;
    for (let p = 2; p + 9 < b.length; ) {
        if (b[p] !== 0xff) return null;
        const m = b[p + 1];
        if (m >= 0xc0 && m <= 0xc2) return { W: b.readUInt16BE(p + 7), H: b.readUInt16BE(p + 5) };
        p += 2 + b.readUInt16BE(p + 2);
    }
    return null;
}
// (rein) ein Weltpunkt durch die Kamera der Bühne (Lochkamera, Hartley & Zisserman 2004 Gl. 6.1; oben = +y) → [u, v] in 0…1 des Bilds
function bildPunkt(b, p) {
    const O = b.kamera.ort, T = b.kamera.ziel; // prettier-ignore
    const n = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); }; // prettier-ignore
    const kreuz = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]];
    const pu = (a, c) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2];
    const f = n(T.map((t, i) => t - O[i])), r = n(kreuz(f, [0, 1, 0])), u = kreuz(r, f); // prettier-ignore
    const q = p.map((x, i) => x - O[i]), z = pu(q, f); // prettier-ignore
    const tv = Math.tan((b.fov * Math.PI) / 360), th = tv * (b.aspect || (b.breit && b.hoch ? b.breit / b.hoch : 1)); // prettier-ignore
    return z > 0 ? [0.5 + pu(q, r) / (z * th) / 2, 0.5 - pu(q, u) / (z * tv) / 2] : null;
}
// (rein) die drei Blätter eines Entwurfs → { eine, gruende[] }: das Foto ist das der Bühne (sha1, W×H), die Maske hat sein Raster,
// und die Mitte des Werks (`mitte`, Welt) fällt durch die Kamera der Bühne in den Umriss der Maske (± 5 px des Fotos)
function entwurfEineKamera({ bild, maske, buehne }) {
    if (!buehne) return { eine: false, gruende: ["keine buehne.json"] };
    const g = [];
    const f = buehne.foto;
    if (!bild) g.push("kein Foto");
    if (!f || !f.sha1) g.push("buehne.json ohne Fingerabdruck des Fotos (vor A71 gezeichnet)");
    else if (bild && f.sha1 !== bild.sha1) g.push(`das Foto ist nicht das der Bühne (sha1 ${String(bild.sha1).slice(0, 8)} ≠ ${String(f.sha1).slice(0, 8)})`); // prettier-ignore
    if (f && bild && (f.W !== bild.W || f.H !== bild.H)) g.push(`Foto ${bild.W}x${bild.H} ≠ Bühne ${f.W}x${f.H}`);
    if (buehne.maske && buehne.maske.datei) {
        if (!maske) g.push(`${buehne.maske.datei} fehlt`);
        else if (bild && (maske.W !== bild.W || maske.H !== bild.H)) g.push(`Maske ${maske.W}x${maske.H} ≠ Foto ${bild.W}x${bild.H}`);
    }
    const U = buehne.maske && buehne.maske.umriss;
    const P = U && Array.isArray(buehne.mitte) && buehne.kamera && Number.isFinite(buehne.fov) ? bildPunkt(buehne, buehne.mitte) : null;
    if (P && bild) {
        const tol = 5 / bild.W, tolV = 5 / bild.H; // prettier-ignore
        const aus = [Math.max(0, U[0] - tol - P[0], P[0] - U[2] - tol) * bild.W, Math.max(0, U[1] - tolV - P[1], P[1] - U[3] - tolV) * bild.H]; // prettier-ignore
        if (aus[0] > 0 || aus[1] > 0) g.push(`die Mitte des Werks fällt bei ${Math.round(P[0] * bild.W)},${Math.round(P[1] * bild.H)} px, ${Math.round(Math.hypot(...aus))} px neben dem Umriss der Maske`); // prettier-ignore
    }
    return { eine: g.length === 0, gruende: g, mittePx: P && bild ? [Math.round(P[0] * bild.W), Math.round(P[1] * bild.H)] : null };
}
// (rein, A86) DIE DECKUNG DES MOTIVS (Everingham et al. 2010, PASCAL VOC, IJCV 88: ein Treffer gilt ab IoU > 0,5): die Maske lehrt die
// Farben (Rother et al. 2004, GrabCut: Farbmodell aus der Vorgabe, hier k-Mittel 4 im Werk, 6 im Grund, Lab), das Foto wird danach Pixel
// für Pixel Werk oder Grund — liegt die Maske auf dem Motiv des Fotos, deckt sein Werk die Maske (IoU), aus einer zweiten Kamera nicht.
// Eingang: rgb (0..255) w × h und m (0/1) im selben Raster → IoU 0..1 (0 ohne Werk oder ohne Grund)
const ENTWURF_DECKUNG_MIN = 0.5;
function entwurfDeckung(rgb, w, h, m) {
    const n = w * h, L = new Float32Array(n * 3), lab = require("./referenz-bogen.cjs").KERN().lab; // prettier-ignore
    const fI = [], gI = []; // prettier-ignore
    // das Fenster um die Maske (GrabCut: der Grund ist der Ring um die Vorgabe): Rand je Achse ein Viertel der Kiste, mindestens ein Zehntel
    // des Bilds — ein heller Boden fern vom Werk (motorrad: Fliesen wie der Lack) zählt nicht gegen die Deckung
    let x0 = w, y0 = h, x1 = -1, y1 = -1; // prettier-ignore
    for (let i = 0; i < n; i++) if (m[i]) (x0 = Math.min(x0, i % w)), (x1 = Math.max(x1, i % w)), (y0 = Math.min(y0, (i / w) | 0)), (y1 = Math.max(y1, (i / w) | 0)); // prettier-ignore
    const rx = Math.max(0.25 * (x1 - x0 + 1), 0.1 * w), ry = Math.max(0.25 * (y1 - y0 + 1), 0.1 * h); // prettier-ignore
    const drin = (i) => i % w >= x0 - rx && i % w <= x1 + rx && ((i / w) | 0) >= y0 - ry && ((i / w) | 0) <= y1 + ry;
    for (let i = 0; i < n; i++) if (drin(i)) L.set(lab(rgb[3 * i], rgb[3 * i + 1], rgb[3 * i + 2]), 3 * i), (m[i] ? fI : gI).push(i);
    if (!fI.length || !gI.length) return 0;
    const d2 = (i, c) => (L[3 * i] - c[0]) ** 2 + (L[3 * i + 1] - c[1]) ** 2 + (L[3 * i + 2] - c[2]) ** 2;
    const mittel = (idx, k) => {
        const s0 = [...idx].sort((p, q) => L[3 * p] - L[3 * q]);
        let z = Array.from({ length: k }, (_, j) => [...L.subarray(3 * s0[Math.floor(((j + 0.5) / k) * s0.length)], 3 * s0[Math.floor(((j + 0.5) / k) * s0.length)] + 3)]); // prettier-ignore
        for (let it = 0; it < 6; it++) {
            const s = z.map(() => [0, 0, 0, 0]);
            for (const i of idx) {
                let b = 0;
                for (let j = 1; j < k; j++) if (d2(i, z[j]) < d2(i, z[b])) b = j;
                (s[b][0] += L[3 * i]), (s[b][1] += L[3 * i + 1]), (s[b][2] += L[3 * i + 2]), s[b][3]++;
            }
            z = s.map((v, j) => (v[3] ? [v[0] / v[3], v[1] / v[3], v[2] / v[3]] : z[j]));
        }
        return z;
    };
    const zW = mittel(fI, 4), zG = mittel(gI, 6), nah = (i, z) => z.reduce((a, c) => Math.min(a, d2(i, c)), Infinity); // prettier-ignore
    // DIE GLÄTTE (Boykov & Jolly 2001, der Glätte-Term von GrabCut): ein Pixel gehört zum Motiv, wenn die Mehrheit seiner Nachbarn
    // (Fenster 2 % der Bildbreite) die Farbe des Werks trägt — körniger Boden im Ton des Fells (zerfall: Erde unter einem Kadaver) fällt
    // als Rauschen, die geschlossene Fläche des Werks bleibt (platz5 A102: Deckung der kameragleichen Maske 42,1 % ohne Glätte)
    const roh = new Uint8Array(n);
    for (const i of [...fI, ...gI]) roh[i] = nah(i, zW) < nah(i, zG) ? 1 : 0;
    const R = Math.max(1, Math.round(0.01 * w)), S = new Uint32Array((w + 1) * (h + 1)); // prettier-ignore
    for (let y = 0; y < h; y++) for (let x = 0, z = 0; x < w; x++) (z += roh[y * w + x]), (S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + z); // prettier-ignore
    let schnitt = 0, verein = 0; // prettier-ignore
    for (const i of [...fI, ...gI]) {
        const x = i % w, y = (i / w) | 0, a = Math.max(0, x - R), b = Math.max(0, y - R), c = Math.min(w, x + R + 1), d = Math.min(h, y + R + 1); // prettier-ignore
        const p = 2 * (S[d * (w + 1) + c] - S[b * (w + 1) + c] - S[d * (w + 1) + a] + S[b * (w + 1) + a]) > (c - a) * (d - b) ? 1 : 0;
        (schnitt += p & m[i]), (verein += p | m[i]);
    }
    return verein ? schnitt / verein : 0;
}
// der Leser: das Foto (JPEG/PNG-Bytes, referenz-pose bildLesen verkleinert) und die Maske (rgb W × H, weiß = Werk) im Raster des Fotos
function entwurfDeckungFoto(fotoBuf, maske, W, H) {
    const b = require("./referenz-pose.cjs").bildLesen(fotoBuf);
    if (!b || b.fehlt || !b.w) return 0;
    const m = new Uint8Array(b.w * b.h);
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) m[y * b.w + x] = maske[3 * (Math.min(H - 1, Math.floor(((y + 0.5) * H) / b.h)) * W + Math.min(W - 1, Math.floor(((x + 0.5) * W) / b.w)))] > 127 ? 1 : 0; // prettier-ignore
    return entwurfDeckung(b.rgb, b.w, b.h, m);
}
// DER NERV deckungHaelt (Ratsche, O(1) auf der Deckung, die der Zug ohnehin rechnet): EINE KAMERA heißt, der Umriss der Maske deckt das
// Motiv im Foto — still ab IoU 0,5, sonst Ort, Wert und Täter
// RAHMEN = MOTIV (Rother et al. 2004, GrabCut: das Modell des Grunds lernt aus dem Ring AUSSERHALB der Vorgabe — ohne Grund keine
// IoU, die Deckung ist 0 aus Bauart, nie aus zwei Kameras): deckt das gezeichnete Werk ≥ 95 % des Rahmens (vulkan: Lava 0,997) oder malt
// ein eigener Shader jeden Pixel (Bühne aus den Uniforms: wolken, galaxien), ist das Motiv ein ORT, kein Ding — der Umriss ist der Rahmen,
// benannt mit seiner Fläche; das Urteil tragen Farbe und Stoff (ΔE00, L*, Korn), nie der Umriss
const ENTWURF_RAHMEN_MOTIV = 0.95;
function rahmenMotiv(b, mutante = null) {
    if (!b || mutante === "ohne-rahmen") return null;
    if (b.quelle === "uniform") return { flaeche: 1, von: "uniform" };
    const f = b.maske && b.maske.flaeche;
    return f != null && f >= ENTWURF_RAHMEN_MOTIV ? { flaeche: f, von: "maske" } : null;
}
function deckungHaelt(d, wer = "?", flaeche = null, mutante = null) {
    if (rahmenMotiv({ maske: { flaeche } }, mutante)) return null;
    // eine LEERE Maske ist kein Fehler der Kamera (platz51 A239, vulkanausbruch-b 17.12.: Fläche 0, die Seite erklärt kein Werk und ihr
    // Gelände von Kilometern fiel als Boden über 40 m — der Täter hieß ENTWURF_RAHMEN, die Kameras waren dieselben)
    const leer = flaeche != null && Number(flaeche) === 0;
    const taeter = leer ? "die Seite (die Maske ist leer: sie erklärt kein Werk mit userData.werk, jedes Netz fiel als Boden, Raster oder über 40 m — die Pflicht ihres Ergänzers)" : "scripts/lib/werkbank-werk-baum.cjs ENTWURF_RAHMEN (die Kamera der Maske ist nicht die des Fotos)"; // prettier-ignore
    return d >= ENTWURF_DECKUNG_MIN ? null : `NERV deckung ${wer}: der Umriss der Maske deckt das Motiv im Foto zu ${Math.round(d * 1000) / 10} % · Schwelle ${ENTWURF_DECKUNG_MIN * 100} % (Everingham 2010, PASCAL VOC: IoU > 0,5) · Täter ${taeter}`; // prettier-ignore
}
// der Leser am Ordner: bild.jpg, maske.png, buehne.json lesen → entwurfEineKamera (+ die Datei des Fotos)
function entwurfBlaetter(dir, bild = "bild.jpg") {
    const lies = (d) => (fs.existsSync(d) ? fs.readFileSync(d) : null);
    const bb = lies(path.join(dir, bild));
    const bj = lies(path.join(dir, "buehne.json"));
    const buehne = bj ? JSON.parse(bj.toString("utf8")) : null;
    const mb = buehne && buehne.maske && buehne.maske.datei ? lies(path.join(dir, buehne.maske.datei)) : null;
    const bildK = bb ? { ...bildKopfMass(bb), sha1: require("crypto").createHash("sha1").update(bb).digest("hex") } : null;
    const seite = lies(path.join(dir, "index.html")); // die Seite des Entwurfs ist das Datum des Lesers (EIN Leser, hier)
    const art = seite ? (require("./werkbank-werk-baum.cjs"), require("./werkbank-namen.cjs")).entwurfArt(seite.toString("utf8")) : null;
    return { ...entwurfEineKamera({ bild: bildK, maske: mb ? bildKopfMass(mb) : null, buehne }), bild: bildK, buehne, art };
}
// der Griff: Werk-Worte → { gegenstand, bild, sicht, vorzug } in EINEM Ruf (null, wenn kein Entwurf)
function entwurfBuehne(worte, ordner = ORDNER) {
    const e = entwurfDerReihe(worte, ordner);
    if (!e) return null;
    const html = fs.readFileSync(e.html, "utf8");
    const z = buehneZahlen(nurCode(html));
    // ZUERST DIE BÜHNE DER SEITE (A71; Hartley & Zisserman 2004: P = K[R|t], 11 Freiheiten — die Kamera, die das Bild NAHM, nicht die
    // im Quelltext): `entwurf bild` las sie zur Laufzeit im Rahmen der Schauseite und legte buehne.json + maske.png neben bild.jpg
    const bj = path.join(path.dirname(e.bild), "buehne.json");
    const s0 = buehneSicht(z, e.gegenstand);
    // A126 DIE WAHL TRÄGT SIE: steht der Entwurf als Modul im Studio mit `export const WAHL` (entwurfWahl), gehen Nebenlichter, Nebel,
    // Umgebung und Tonkurve als Zahlen an die EINE Bühne der Hülle (`B.wahl`) — sie sind keine Lücke der Bühne mehr
    if (s0 && s0.luecken && wahlImStudio(e.gegenstand)) s0.luecken = s0.luecken.filter((l) => !WAHL_TRAEGT.test(l));
    if (!fs.existsSync(bj)) return { ...e, zahlen: z, sicht: s0, vorzug: entwurfVorzug(html) };
    const b = JSON.parse(fs.readFileSync(bj, "utf8"));
    // ZWEI KAMERAS GELTEN NICHT: stammt das Foto nicht aus dem Zug der Bühne, misst kein Umriss über zwei Kameras — die Sicht bleibt
    // die des Quelltexts, ohne Maske, der Bruch steht beim Namen in den Lücken (`entwurf blaetter` nennt ihn je Ordner)
    const ek = entwurfBlaetter(path.dirname(e.bild), path.basename(e.bild));
    // A86: die Kiste des Motivs stammt aus EINEM Zug (Bühne und ihre Maske) — sie gilt als Maß, auch wo das Foto ein anderes ist
    if (!ek.eine) return { ...e, zahlen: z, sicht: { ...s0, maske: null, maskeGanz: false, groesse: b.groesse || null, werk: !!b.werk, umriss: (b.maske && b.maske.umriss) || null, abstand: b.abstand, ziel: b.ziel, aspect: b.aspect, fov: b.fov != null ? b.fov : s0 && s0.fov, luecken: [...((s0 && s0.luecken) || []), `ZWEI KAMERAS (${ek.gruende.join(" · ")}) — \`werkbank.cjs entwurf bild ${e.gegenstand}\` legt Foto, Maske und Bühne in einem Zug`] }, vorzug: entwurfVorzug(html) }; // prettier-ignore
    // eine Bühne aus den Uniforms (eigene Shader, kein Szenengraph): Öffnung und Seitenverhältnis gelten, Lage und Blick stehen im Rahmen
    // der Seite, nicht der Schauseite eines Werks — az/el/Abstand bleiben die des Quelltexts, ihre Lücken stehen beim Namen
    const rahmen = rahmenMotiv(b);
    const rahmenL = rahmen ? [`RAHMEN = MOTIV (Fläche ${String(rahmen.flaeche).replace(".", ",")}, ${rahmen.von}): der Umriss ist der Rahmen, das Urteil tragen Farbe und Stoff`] : []; // prettier-ignore
    if (b.quelle === "uniform") return { ...e, zahlen: z, sicht: { ...s0, quelle: "uniform", fov: b.fov != null ? b.fov : s0 && s0.fov, aspect: b.aspect, kameraSeite: b.kamera, luecken: [...((s0 && s0.luecken) || []), ...(b.luecken || []), ...rahmenL], maske: null, maskeGanz: false, rahmen }, vorzug: entwurfVorzug(html) }; // prettier-ignore
    // A86: die Kiste des Motivs reist mit — groesse und werk der Seite, der Umriss der Maske; K.buehneMass liest daraus das Maß
    const sicht = { ...s0, quelle: "seite", az: b.az, el: b.el, fov: b.fov, abstand: b.abstand, ziel: b.ziel, kamera: b.kamera || null, einheit: b.einheit || null, aspect: b.aspect, groesse: b.groesse || null, mitte: b.mitte || null, werk: !!b.werk, umriss: (b.maske && b.maske.umriss) || null, licht: b.licht || (s0 && s0.licht), luecken: [...((s0 && s0.luecken) || []).filter((l) => !/Laufzeit-Kamera/.test(l)), ...rahmenL], maske: b.maske && b.maske.datei ? path.join(path.dirname(e.bild), b.maske.datei) : null, maskeGanz: !!(b.maske && b.maske.ganz), rahmen }; // prettier-ignore
    // DAS FOTO IM LICHT DER WELT (A78): stammt es aus dem Zug dieses Fotos (sein Fingerabdruck), ist es die Referenz von Farbe und L* —
    // Nebenlichter, Umgebung und Tonkurve der Seite trägt es nicht mehr, sie sind keine Lücke der Bühne
    const wd = b.welt && b.welt.datei && path.join(path.dirname(e.bild), b.welt.datei);
    if (wd && fs.existsSync(wd) && b.foto && b.welt.foto === b.foto.sha1) Object.assign(sicht, { welt: wd, weltL: b.welt.L, weltAus: b.welt.aus || [], luecken: sicht.luecken.filter((l) => !WELT_TRAEGT.test(l)) }); // prettier-ignore
    return { ...e, zahlen: z, sicht, vorzug: entwurfVorzug(html) };
}
// die Lücken der Bühne, die das Foto im Licht der Welt schließt (ENTWURF_WELT nimmt sie der Seite)
const WELT_TRAEGT = /^(Nebenlichter|Umgebungslicht|Tonkurve)/;
const WAHL_TRAEGT = /^(Nebenlichter|Umgebungslicht|Tonkurve|Nebel)/;
// (A126) trägt ein Studio das Modul `entwurf-<g>.js` mit seiner WAHL? (der Einbau schreibt sie; ohne Einbau bleibt die Lücke)
function wahlImStudio(g, wurzel = path.join(__dirname, "..", "..", "worlds")) {
    if (!g || !fs.existsSync(wurzel)) return false;
    for (const s of fs.readdirSync(wurzel)) {
        const f = path.join(wurzel, s, "entwurf-" + g + ".js");
        if (fs.existsSync(f) && /^export const WAHL = /m.test(fs.readFileSync(f, "utf8"))) return true;
    }
    return false;
}
// (rein) A78 was ENTWURF_WELT der Seite nimmt, aus ihrem Quelltext: { fuehrung, aus: ["Nebenlichter 3", "Umgebungslicht", "Tonkurve ACESFilmic"] }
function weltLichtAus(html) {
    const z = buehneZahlen(nurCode(String(html || "")));
    return { fuehrung: z.fuehrung, aus: (z.luecken || []).filter((l) => WELT_TRAEGT.test(l)).map((l) => l.replace(/\s*[(·].*$/, "")) };
}
// DIE WAHL DES ENTWURFS (platz3 A71; Hartley & Zisserman 2004: ein Bildabgleich gilt nur über Korrespondenzen DESSELBEN Objekts —
// ohne sie ist jede Überdeckung bedeutungslos): die Reihe neben artifacts/entwurf/<g>/bild.jpg zeigt <g> oder sie nennt keine Zahl
const woerter = (s) => String(s || "").toLowerCase().split(/[^a-zäöüß0-9]+/).filter(Boolean); // prettier-ignore
// (rein) der Gegenstand aus der Referenz der Reihe: …/entwurf/<g>/bild.jpg → <g>, sonst null
function entwurfAusNeben(neben) {
    for (const d of [].concat(neben || [])) {
        const t = String(d).replace(/\\/g, "/").split("/");
        const i = t.lastIndexOf("entwurf");
        if (i >= 0 && t.length === i + 3 && /^bild\.(jpe?g|png)$/i.test(t[i + 2])) return t[i + 1].toLowerCase();
    }
    return null;
}
// (rein) der Vorzug der Entwurfs-Seite: der Knopf, den sie beim Laden anschaltet (`name==='Supersport') b.classList.add('on')`)
function entwurfVorzug(html) {
    const m = /===\s*['"]([^'"]+)['"]\s*\)\s*\w+\.classList\.add\(\s*['"]on['"]/.exec(String(html || ""));
    return m ? m[1].toLowerCase() : null;
}
// (rein) DAS MASS DES ENTWURFS (A71, gleich mit gleich): die Kiste des Werks aus buehne.json (`groesse` in Metern, gemessen in der Seite
// NACH dem Bild) und die Halte seines Vorzugs aus der Parameter-Tafel der Seite (`'Personenlift':{… etagen:6 …}`) → { groesse, halte, vorzug }
const HALTE_WORT = /\b(etagen|halte|haltestellen|stops)\s*:\s*(\d+)/i;
function entwurfMass(html, buehne, vorzug) {
    const groesse = buehne && Array.isArray(buehne.groesse) && buehne.groesse.length === 3 && buehne.groesse.every((v) => Number.isFinite(Number(v))) ? buehne.groesse.map(Number) : null; // prettier-ignore
    let halte = null;
    if (vorzug) {
        const t = new RegExp(`['"]${String(vorzug).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}['"]\\s*:\\s*\\{([^{}]*)\\}`, "i").exec(String(html || ""));
        const h = t && HALTE_WORT.exec(t[1]);
        if (h) halte = Number(h[2]);
    }
    // DER VERTRAG DER WELT (Koordinator 15.12., A134): die Welt rechnet in Metern und misst die Nähe an der Länge L — die Seite nennt
    // beides nie von selbst (lebenslauf: „Einheit: Zentimeter“, derive ohne L). einheitM = Meter je Einheit der Seite (`einheitDerSeite`,
    // ohne Wort 1), L = größte Kante der Kiste × einheitM (BIPM 2019, SI-Broschüre 9. Aufl.: 1 cm = 0,01 m)
    // die Bühne (werkbank-werk-baum) misst die Kiste schon in Metern, wo sie `einheit` nennt — dann zählt die Einheit nicht zweimal
    const einheitM = einheitDerSeite(html);
    const L = groesse ? +(Math.max(...groesse) * (Number(buehne.einheit) > 0 ? 1 : einheitM)).toPrecision(4) : null;
    return { groesse, halte, vorzug: vorzug || null, einheitM, L: L > 0 ? L : null };
}
// der Leser: Gegenstand → das Maß seines Entwurfs (null ohne buehne.json — dann hat die Seite ihre Kiste nie genannt)
function entwurfMassVon(g, ordner = ORDNER) {
    const d = path.join(ordner, String(g || ""));
    const bj = path.join(d, "buehne.json");
    if (!g || !fs.existsSync(bj)) return null;
    const seite = path.join(d, "index.html"); // die Seite des Entwurfs ist das Datum des Lesers, kein Quelltext des Spiels
    const html = fs.readFileSync(seite, "utf8");
    return entwurfMass(html, JSON.parse(fs.readFileSync(bj, "utf8")), entwurfVorzug(html));
}
// (rein) DIE GESTALT DES ENTWURFS (A71; Hartley & Zisserman 2004: ein Bildabgleich gilt nur zwischen Ansichten DESSELBEN Objekts): unter
// den Gestalten des Kerns [{ gestalt, name, groesse:[x,y,z], halte }] die mit dem nächsten Maß — relativer Fehler der Höhe plus der der
// Halte, wo beide sie nennen (die Höhe allein trennt Personenlift 19,70 m nicht von Panorama 19,75 m); liegt selbst die nächste Höhe
// über `tol` (20 %) neben der des Entwurfs, ist es nicht dasselbe Ding: `rot` mit beiden Zahlen
function gestaltDesEntwurfs(soll, kandidaten, tol = 0.2) {
    const hs = soll && soll.groesse ? Number(soll.groesse[1]) : NaN;
    if (!(hs > 0)) return null;
    let best = null;
    for (const k of kandidaten || []) {
        const h = k && k.groesse ? Number(k.groesse[1]) : NaN;
        if (!(h > 0)) continue;
        const dh = (h - hs) / hs;
        const dz = soll.halte > 0 && k.halte > 0 ? Math.abs(k.halte - soll.halte) / soll.halte : 0;
        if (!best || Math.abs(dh) + dz < best.d) best = { gestalt: k.gestalt, name: k.name || null, hoehe: h, halte: k.halte > 0 ? k.halte : null, dh, dz, d: Math.abs(dh) + dz }; // prettier-ignore
    }
    if (!best) return null;
    const m = (x) => (Math.round(x * 100) / 100).toString().replace(".", ",");
    const pz = `${best.dh >= 0 ? "+" : "−"}${Math.round(Math.abs(best.dh) * 100)} %`;
    const ent = `Entwurf ${soll.vorzug || "?"} ${m(hs)} m${soll.halte ? ` · ${soll.halte} Halte` : ""}`;
    const werk = `Werk Gestalt ${best.gestalt}${best.name ? ` ${best.name}` : ""} ${m(best.hoehe)} m${best.halte ? ` · ${best.halte} Halte` : ""}`;
    const rot = Math.abs(best.dh) > tol ? `GLEICH MIT GLEICH ROT: die nächste Gestalt steht ${pz} neben der Höhe des Entwurfs (${werk} gegen ${ent}, Band ±${Math.round(tol * 100)} %) — kein Vergleich desselben Dings` : null; // prettier-ignore
    return { ...best, rot, zeile: `GLEICH MIT GLEICH · ${ent} ↔ ${werk} · Höhe ${pz}${best.dz ? ` · Halte ${Math.round(best.dz * 100)} % daneben` : ""} (aus ${kandidaten.length} Gestalten des Kerns)` }; // prettier-ignore
}
// (rein) der Same, der die Gestalt g stellt, wenn die Seite `gestalt = 1 + Same % V` rechnet (fachwerk.js `werkDerBuehne`), zuerst
// geraten, dann die übrigen 1 … V — die Seite bestätigt jeden Versuch über `bruecke.werk().seed`
function gestaltSame(g, V) {
    const r = g > 1 ? g - 1 : V;
    return [r, ...Array.from({ length: V }, (_, i) => i + 1).filter((s) => s !== r)];
}
// (rein) passt, was die Seite zeigt, zum Gegenstand? — ein Wort des Gezeigten IST der Gegenstand (motorrad_supersport → motorrad)
// ein Name mit Bindestrich (vulkanausbruch-b, fremde-atmosphaeren) ist eine FOLGE von Wörtern — `woerter` trennt ihn, ein einzelnes
// Wort des Gezeigten trug ihn nie (platz5 A147: das Skelett-Studio zeigte vulkanausbruch-b und hieß fremd)
const wortFolge = (g, s) => { const a = woerter(g), b = woerter(s); return a.length > 0 && b.some((_, i) => a.every((w, j) => b[i + j] === w)); }; // prettier-ignore
function gegenstandPasst(g, gezeigt) {
    return !!g && wortFolge(g, gezeigt);
}
// (rein) das Wort der Brücke, das den Gegenstand zeigt: genau g · das Wort mit g UND dem Vorzug · das erste mit g — sonst null
function wahlDesEntwurfs(g, dsl, vorzug) {
    const L = [].concat(dsl || []).map(String);
    if (!g) return null;
    const mit = L.filter((w) => wortFolge(g, w));
    // die eingebaute Art des Entwurfs (A102, foundry-bruecke ENTWURF → entwurf_<g>) ist SEIN Werk — eine Hand-Gestalt daneben ist der Zwilling,
    // auch wenn sie GENAU g heißt (platz2 A138: die Ausstattung „aufzug“ des Fachwerks, ein Tretrad, stand statt des Personenlifts)
    if (L.includes("entwurf_" + g)) return "entwurf_" + g;
    if (L.includes(g)) return g;
    return mit.find((w) => vorzug && woerter(w).includes(vorzug)) || mit[0] || null;
}
// (rein) die Zeile der Gegenprobe: gezeigt ≠ Entwurf → ROT mit beiden Namen, nie eine Zahl; passt → null
function entwurfFremd(g, gezeigt, wort) {
    if (!g || gegenstandPasst(g, gezeigt)) return null;
    const was = String(gezeigt || "—").replace(/\s+/g, " ").trim().slice(0, 80) || "—";
    return `ENTWURF ${g} neben, die Seite zeigt „${was}“ — ${wort ? `das Wort „${wort}“ an die Brücke stellte ihn nicht` : `ihre Brücke trägt kein Wort mit „${g}“`}: kein Abgleich, keine Zahl`; // prettier-ignore
}
// (rein) die EINE Zeile der Reihe zum Entwurf: welcher die Sicht trägt — oder laut, dass die Wahl der Seite keinen trifft
function entwurfZeile(eb, wahl, liste) {
    const w = String(wahl || "—").replace(/\s+/g, " ").trim().slice(0, 80);
    if (eb && eb.sicht) return `ENTWURF ${eb.gegenstand} (Wahl: ${w}) — bild.jpg ist Referenz 1, die Sicht steht aus seiner Bühne: Richtung ${eb.sicht.az}° · Höhe ${eb.sicht.el}° · fov ${eb.sicht.fov}°`; // prettier-ignore
    if (eb) return `ENTWURF ${eb.gegenstand} (Wahl: ${w}) — seine Bühne nennt keine Kamera, die Sicht wird gesucht`;
    return `ENTWURF keiner: die Wahl der Seite (${w}) nennt keinen der Entwürfe (${(liste || []).join(" · ") || "—"}) — die Sicht wird gesucht`; // prettier-ignore
}
// die Stoff-Namen der Welt, frisch aus ihrem Leser (vehicle-core.js STOFF)
function weltStoffe() {
    // der Kern selbst antwortet (materials() gibt die Tafel heraus, die jede Shell liest) — nie sein Quelltext (Quelltext-Wand)
    try {
        return Object.keys(require(path.join(WURZEL, "scripts", "lib", "welt-boot.cjs")).studioKern("vehicle-core.js", "__vehicleCore").materials());
    } catch {
        return [];
    }
}
// die Gesetze aus rezept.md an ihre Funktion gebunden: rein oder nicht, mit Zeile
function rezeptGesetze(ordner, code, fn) {
    let md;
    try {
        md = fs.readFileSync(path.join(ordner, "rezept.md"), "utf8");
    } catch {
        return null;
    }
    const zeilen = code.split("\n");
    const gesetze = [];
    const binde = (text) =>
        [...new Set([...String(text).matchAll(/`([^`]+)`/g)].flatMap((x) => x[1].split(/[\s,·/+()]+/)).filter((w) => /^[A-Za-z_$][\w$]*$/.test(w)))].map((n) => {
            const f = fn.find((x) => x.name === n);
            if (f) return n + " Z." + f.zeile + (f.rein ? " rein" : " unrein (" + f.grund + ")");
            const g = zeilen.findIndex((z) => new RegExp("\\b(?:float|vec[234]|mat[34]|void|bool|int)\\s+" + n + "\\s*\\(").test(z));
            if (g >= 0) return n + " Z." + (g + 1) + " Shader";
            const i = zeilen.findIndex((z) => new RegExp("\\b(?:const|let|var)\\s+" + n + "\\b").test(z));
            return i < 0 ? n + " fehlt" : n + " Z." + (i + 1) + (/^(VS|FS|CS)_/.test(n) ? " Shader" : " Wert");
        });
    for (const r of rezeptGesetzeIn(md)) gesetze.push({ nr: r.nr, name: r.name, bind: binde(r.funktion) });
    gesetze.nerv = rezeptNerv(md, gesetze.length);
    return gesetze;
}
// (rein) DIE GESETZE EINES REZEPTS, EIN Leser für jeden Griff (Sauger und Erkenner, werkbank-gesetz-erkennen.cjs; platz7 15.12., A139:
// 5 von 20 Entwürfen lasen im Erkenner 0 Gesetze, weil er nur die Liste las): zuerst jede Tafel, deren Kopf „Gesetz" oder „Funktion"
// trägt (die Nummer-Spalte ist frei), ohne Tafel die gereihte Liste unter dem Gesetz-Kopf → [{ nr, name, funktion, text }];
// `funktion` ist die Zelle, die die Funktionen in `…` nennt, `text` die ganze Zeile (Formel, Quelle, Kosten)
function rezeptGesetzeIn(md) {
    let inTafel = false;
    let vorige = [];
    const reihen = [];
    for (const z of String(md || "").split(/\r?\n/)) {
        if (!/^\s*\|/.test(z)) {
            inTafel = false;
            continue;
        }
        const zellen = z.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        if (zellen.every((c) => /^[-: ]*$/.test(c))) {
            inTafel = vorige.some((c) => /Gesetz|Funktion/i.test(c)); // der Kopf steht über dem Trenner
            continue;
        }
        vorige = zellen;
        if (!inTafel) continue;
        const mitNr = /^\d+$/.test(zellen[0]);
        const rest = mitNr ? zellen.slice(1) : zellen;
        reihen.push({ nr: mitNr ? +zellen[0] : reihen.length + 1, name: (rest[0] || "").replace(/\*/g, "").split("·")[0].trim(), funktion: rest[1] || "", text: rest.join(" · ") }); // prettier-ignore
    }
    if (reihen.length) return reihen;
    return rezeptListe(md).map((r) => ({ ...r, funktion: r.text }));
}
// (rein) DIE GEREIHTE LISTE DER GESETZE (platz8 15.12., A134; 11 von 20 Rezepten lasen 0 Gesetze, darunter zerfall mit neun unter
// „**2 · Gesetze nach Bildanteil**“): der Kopf ist jede Form, die die Entwürfe schreiben — `## 2 Gesetze …`, `**2. Die Gesetze …**`,
// `2. **Gesetze, gereiht …**` — und endet am nächsten Kopf derselben Form; jede Zeile `n. …` oder `- …` ist ein Gesetz, ihr Name das Fette
// am Anfang oder der Text vor dem ersten Trenner (— · :) → [{ nr, name, text }]
// — trägt das Rezept keinen Gesetz-Kopf, liest es die Kette (`2. **Die Kette …**` bei aufzug und motorrad: derive → build → Betrieb)
function rezeptListe(md, wort = "Gesetz", mutante) {
    const L = String(md || "").split(/\r?\n/);
    const formen = (mutante === "kopf-blind" ? (f) => f.slice(0, 1) : (f) => f)([
        [new RegExp(`^(#+)\\s.*${wort}`, "i"), (k) => new RegExp(`^#{1,${k[1].length}}\\s`)],
        [new RegExp(`^\\*\\*[^*]*${wort}[^*]*\\*\\*`, "i"), () => /^\*\*\d/],
        [new RegExp(`^\\d+\\.\\s+\\*\\*[^*]*${wort}[^*]*\\*\\*`, "i"), () => /^\d+\.\s+\*\*/],
    ]);
    let ab = -1;
    let ende = null;
    for (let i = 0; i < L.length && ab < 0; i++)
        for (const [kopf, bis] of formen) {
            const k = kopf.exec(L[i]);
            if (k) (ab = i), (ende = bis(k));
            if (k) break;
        }
    const aus = [];
    for (let i = ab + 1; ab >= 0 && i < L.length && !ende.test(L[i]); i++) {
        const m = /^\s{0,3}(?:(\d+)\.|[-*])\s+(.+)/.exec(L[i]);
        if (!m) continue;
        const t = m[2];
        const fett = /^\*\*([^*]+)\*\*/.exec(t);
        const name = (fett ? fett[1] : t.split(/\s+[—·]\s+|:\s/)[0]).replace(/`/g, "").replace(/[.:]+$/, "").trim().slice(0, 60);
        aus.push({ nr: m[1] ? +m[1] : aus.length + 1, name, text: t });
    }
    return aus.length || wort !== "Gesetz" ? aus : rezeptListe(md, "Kette", mutante);
}
// (rein) DER NERV DES LESERS: las er 0 Gesetze, obwohl das Rezept ≥ 3 gereihte Zeilen mit `Funktion` trägt, ist der Leser blind, nicht
// das Rezept (vorher 11 von 20 so) → die Meldung mit Ort und Zahl, sonst ""
function rezeptNerv(md, n) {
    const reihen = String(md || "").split(/\r?\n/).filter((z) => /^\s{0,3}(?:\d+\.|[-*])\s+.*`[A-Za-z_$][\w$]*`/.test(z)).length;
    return n === 0 && reihen >= 3 ? "NERV rezept-blind: 0 Gesetze gelesen, " + reihen + " gereihte Zeilen mit `Funktion` im Rezept (Schwelle 3) · Täter rezeptListe (scripts/lib/entwurf-saug.cjs)" : "";
}

// DER GRIFF: Ordner → Lücken-Liste in EINEM Ruf
function saug(gegenstand) {
    const t0 = Date.now();
    const datei = path.join(ORDNER, gegenstand, "index.html");
    if (!fs.existsSync(datei)) {
        const da = fs.existsSync(ORDNER) ? fs.readdirSync(ORDNER).filter((d) => fs.existsSync(path.join(ORDNER, d, "index.html"))) : [];
        throw new Error("entwurf saug: kein Entwurf „" + gegenstand + "“ (" + da.join(", ") + ")");
    }
    const src = fs.readFileSync(datei, "utf8");
    const blk = kernBlock(src);
    const code = nurCode(src);
    const q = saugQuelltext(code);
    q.titel = saugQuelltext(src).titel;
    q.zahlen = buehneZahlen(code);
    q.weltStoffe = weltStoffe();
    q.gesetze = rezeptGesetze(path.join(ORDNER, gegenstand), code, q.liste);
    const B = blk ? saugBlock(blk) : null;
    if (B) q.zufall = [...new Set([...q.zufall, ...B.zufall])].sort((a, b) => a - b);
    const L = luecken(q, B);
    const V = vorkommen(q, B, src, (bindungVon(gegenstand) || {}).parameter);
    return { gegenstand, block: !!blk, blockZeile: blk ? blk.zeile : 0, q, B, L, V, ms: Date.now() - t0 };
}
function bindungVon(g) {
    try {
        return JSON.parse(fs.readFileSync(path.join(ORDNER, g, "bindung.json"), "utf8"));
    } catch {
        return null;
    }
}
// DER LEICHTE GRIFF des Vorkommens (A82): Seite, Block ohne Bau, Hand-Bindung — die Kosten hängen am Griff, nie an der Größe des Werks
function saugVorkommen(g) {
    const t0 = Date.now();
    const seite = path.join(ORDNER, g, "index.html"); // die Seite des Entwurfs ist das Datum des Lesers, kein Quelltext des Spiels
    const src = fs.readFileSync(seite, "utf8");
    const blk = kernBlock(src);
    const q = saugQuelltext(nurCode(src));
    let B = null;
    if (blk)
        try {
            const ctx = blockGlobal(null);
            B = { K: vm.runInContext(blk.text + weltText(src) + VERTRAG_ENDE, ctx, { filename: "kern-block", timeout: 3000 }) }; // prettier-ignore
        } catch (e) {
            B = { K: {}, fehler: ["Block läuft nicht: " + e.message] };
        }
    const alt = bindungVon(g);
    return { g, q, B, src, alt, V: vorkommen(q, B, src, alt && alt.parameter), allein: vorkommen(q, B, src, null), ms: Date.now() - t0 };
}

// A147 DIE GEMESSENE MATRIX (Glied 2 der Kette): jede Ursache der Tafel fährt ALLEIN über ihren Bereich, gelesen wird, was sich an der
// FORM bewegt — Größen aus derive, Kanäle aus feld, Dreiecke aus build. Morris 1991 (Technometrics 33:161): ein-Faktor-Schritte auf p
// Stufen über den Bereich, p = 4…8; hier 5 Stufen, Schwelle 1e-9 relativ (derive) bzw. 1e-6 (feld, Float32). Frist je Entwurf 2 s.
// der Gang selbst steht EINMAL in samen-core.js (MORRIS, morrisGang — dasselbe fährt das Skelett-Studio im Browser); hier nur die Frist des Saugers
const MATRIX = Object.freeze(Object.assign({}, SAMEN.MORRIS, { soll: 2000, frist: 1950, rechnen: 1650 }));
const { ursachenDerTafel, formFlach, formWeicht } = SAMEN;
// (rein) das Zeichen eines Baus: Dreiecke und die Summe seiner Lagen (gestichprobt) — ändert sich eins, bewegt die Ursache die Form
function formZeichen(b) {
    let s = 0;
    const lauf = (o, t) => {
        if (!o || typeof o !== "object" || t > 4) return;
        for (const k of ["positions", "position", "pos", "positionen"]) {
            const a = o[k];
            if (a && typeof a.length === "number") for (let i = 0, st = Math.max(1, Math.floor(a.length / 4096)); i < a.length; i += st) s += Number.isFinite(a[i]) ? a[i] : 0; // prettier-ignore
        }
        if (!ArrayBuffer.isView(o)) for (const v of Array.isArray(o) ? o : Object.values(o)) if (v && typeof v === "object" && !ArrayBuffer.isView(v)) lauf(v, t + 1); // prettier-ignore
    };
    lauf(b, 0);
    return { dreiecke: dreiecke(b), summe: s };
}
// die Messung im Kontext des Blocks: jede Ursache allein (p0 + eine Zeile), derive und feld an sechs Orten; danach baut build die Ursachen,
// die derive und feld nicht bewegen, an der kleinsten Nähe bei min und max — solange die Frist reicht, sonst „nicht gemessen (Frist)“
function matrixMessen(blk, o = {}) {
    const t0 = Date.now();
    const frist = t0 + (o.frist || MATRIX.frist);
    const M = { ursachen: [], groessen: 0, kanaele: 0, rauschen: [], fehler: [], bau: { gemessen: 0, von: 0 }, naehe: null, ms: 0 };
    const zufall = [];
    let ctx, K;
    try {
        ({ ctx, K } = blockKontext(blk, zufall, Math.min(3000, frist - Date.now())));
    } catch (e) {
        M.fehler.push("Block läuft nicht: " + e.message);
        M.ms = Date.now() - t0;
        return M;
    }
    if (!K.PARAMETER && !K.derive) M.fehler.push("kein Vertrag im Block: weder PARAMETER noch derive — keine Ursache zu fahren");
    const p0 = parameterP(K.PARAMETER, K);
    const U = ursachenDerTafel(K.PARAMETER, p0);
    ctx.__orte = MATRIX.orte;
    // feld kennt drei Rufe der Entwürfe — der EINE Rufer steht in samen-core (feldRufer), sein Text läuft im vm des Blocks
    vm.runInContext("var __feldRuf = (" + SAMEN.feldRufer.toString() + ")(__K);", ctx);
    const feldRuf = "__feldRuf(__p, __d, __orte, " + MATRIX.kanaele + ")";
    const rechne = (p, mitFeld) => {
        ctx.__p = p;
        ctx.__d = undefined;
        const d = K.derive ? formFlach(imBlock(ctx, "__d = __K.derive(__p)", frist, "derive(p)")) : null;
        ctx.__p = p;
        const f = mitFeld ? imBlock(ctx, feldRuf, frist, "feld(p, x, z)") : null;
        return { d, f };
    };
    // zwei Gänge (Morris 1991: je Ursache allein, Stufen über den Bereich): der EINE Gang samen-core morrisGang
    const G = SAMEN.morrisGang(U, p0, rechne, { feld: !!K.feld, um: () => Date.now() > t0 + MATRIX.rechnen, wurf: wurfText, fristGrund: "Frist " + MATRIX.rechnen + " ms des Rechnens verbraucht" }); // prettier-ignore
    Object.assign(M, { ursachen: G.ursachen, groessen: G.groessen, kanaele: G.kanaele, rauschen: G.rauschen });
    M.fehler.push(...G.fehler);
    // der Nerv der Höhe (A219): ein Objekt aus feld ohne `hoehe`/`h`/`y` hat keinen Kanal 0, der Höhe heißt
    const ohneHoehe = K.feld ? vm.runInContext("__feldRuf.ohneHoehe", ctx) : null;
    if (ohneHoehe) M.fehler.push(`feld gibt ein Objekt ohne hoehe/h/y (${Array.from(ohneHoehe).join(", ")}) — Kanal 0 ist keine Höhe`);
    // der Bau: kleinste Nähe, Grund-Zeichen; dann die toten Ursachen bei min und max, und die Nähe von der kleinsten zur größten Stufe
    if (K.build && Date.now() < frist) {
        const leiter = naeheLeiter(blk.text);
        const st = [...leiter.stufen].sort((a, b) => (a.wert === null ? 0 : a.wert) - (b.wert === null ? 0 : b.wert));
        const baue = (p, s) => {
            ctx.__p = p;
            const z0 = zufall.length;
            const r = formZeichen(imBlock(ctx, "__K.build(__p, " + s.ausdruck + ")", frist, "build(p, " + s.etikett + ")", BAU_MS));
            r.unbesaet = zufall.length > z0;
            return r;
        };
        try {
            const t1 = Date.now();
            const f0 = baue(Object.assign({}, p0), st[0]);
            const preis = Date.now() - t1;
            const offen = M.ursachen.filter((z) => z.stand === "tot");
            M.bau.von = offen.length;
            if (f0.unbesaet) M.fehler.push("build zieht freien Zufall — der Bau urteilt nicht über die Form");
            else {
                // je Ursache JEDE Stufe ihres Bereichs (Morris 1991: der Elementar-Effekt liegt auch innen — eine Ursache, die erst in
                // der Mitte formt, ist nicht tot) an JEDER Stufe der Nähe (eine, die erst nah formt, ebenso); die Grundform je Nähe einmal
                const grund = new Map([[st[0], f0]]);
                const basis = (s) => (grund.has(s) || grund.set(s, baue(Object.assign({}, p0), s)), grund.get(s));
                for (const z of offen) {
                    const u = U.find((x) => x.name === z.name);
                    let ganz = true;
                    suche: for (const s of st)
                        for (const w of u.werte) {
                            if (Date.now() + 2 * preis + 50 > frist) {
                                ganz = false;
                                break suche;
                            }
                            const f = basis(s), a = baue(Object.assign({}, p0, { [z.name]: w }), s); // prettier-ignore
                            if (a.dreiecke !== f.dreiecke || formWeicht(f.summe, a.summe, MATRIX.epsFeld)) {
                                Object.assign(z, { stand: "formt", bau: [f.dreiecke, a.dreiecke], bauBei: z.name + " = " + w + (st.length > 1 ? " · Nähe " + s.etikett : "") }); // prettier-ignore
                                break suche;
                            }
                        }
                    if (z.stand === "formt" || ganz) (M.bau.gemessen++, (z.ganzGebaut = true));
                }
            }
            if (st.length > 1 && Date.now() + 4 * preis + 50 < frist) {
                const g = baue(Object.assign({}, p0), st[st.length - 1]);
                M.naehe = { stufen: [st[0].etikett, st[st.length - 1].etikett], dreiecke: [f0.dreiecke, g.dreiecke] };
            }
        } catch (e) {
            M.fehler.push("build(p) " + (e.frist ? e.message : wurfText(e)).slice(0, 120));
        }
        // tot heißt nur, was die Frist GANZ baute (jede Stufe des Bereichs, jede Nähe) ohne Form — was sie nicht baute, steht „nicht gemessen“
        for (const z of M.ursachen) if (z.stand === "tot" && M.bau.von && !z.ganzGebaut) (z.stand = "nicht gemessen"), (z.grund = "build nicht ganz gemessen (Frist)"); // prettier-ignore
        for (const z of M.ursachen) delete z.ganzGebaut;
    }
    M.ms = Date.now() - t0;
    return M;
}
// (rein) DER ZWILLING: rechnet das Heim-Buch dieselbe Größe schon (eine Funktion `<name>Am(…)`, deren Name der Entwurf oder eine seiner
// bewegten Größen ist — fluss → gelaende-core.js flussAm), steht die Achse als Zwilling mit Datei:Zeile; am Ort (x, z) ist es die Achse Ort
function zwillingIm(text, datei, g, namen) {
    if (!text) return null;
    const wer = new Set([g, ...namen].map((n) => String(n).toLowerCase().replace(/[^a-zäöüß]/g, "")).filter((n) => n.length >= 4));
    for (const m of text.matchAll(/function\s+([a-z][\wäöüß$]*?)Am\s*\(([^)]*)\)/g)) {
        if (!wer.has(m[1].toLowerCase())) continue;
        const arg = m[2].split(",").map((s) => s.trim());
        return { name: m[1] + "Am", ort: datei + ":" + text.slice(0, m.index).split("\n").length, achse: arg.includes("x") && arg.includes("z") ? "Ort" : "Art" };
    }
    return null;
}
// (rein) je Achse der GEMESSENE Stand: „trägt“ nur mit Zahl (Größen + Kanäle + Bau der Träger, die die Form bewegen), „Zwilling“ mit
// Datei:Zeile des Heims, sonst „offen“ mit Grund — „gilt nicht“ schreibt die Maschine nie
function matrixAchsen(M, V) {
    const U = new Map(M.ursachen.map((z) => [z.name, z]));
    return V.achsen.map((a) => {
        const tr = a.entwurf.filter((n) => U.has(n));
        const formt = tr.filter((n) => U.get(n).stand === "formt");
        const zahl = formt.reduce((s, n) => s + U.get(n).groessen.length + U.get(n).kanaele.length + (U.get(n).bau ? 1 : 0), 0);
        const aus = { achse: a.achse, zustand: formt.length && zahl > 0 ? "trägt" : "offen", zahl, traeger: formt };
        if (a.achse === "Nähe" && M.naehe && M.naehe.dreiecke[0] !== M.naehe.dreiecke[1]) Object.assign(aus, { zustand: "trägt", zahl: Math.abs(M.naehe.dreiecke[1] - M.naehe.dreiecke[0]), traeger: ["build(p, naehe)"], grund: "Dreiecke " + M.naehe.dreiecke.join(" → ") + " (Nähe " + M.naehe.stufen.join(" → ") + ")" }); // prettier-ignore
        else if (aus.zustand === "offen") aus.grund = !a.entwurf.length ? "kein Parameter trägt die Achse" : !tr.length ? "p." + a.entwurf.join(", p.") + " steht nicht in der Tafel des Kerns" : "p." + tr.join(", p.") + " " + tr.map((n) => U.get(n).stand + (U.get(n).grund ? " (" + U.get(n).grund + ")" : "")).join(", "); // prettier-ignore
        else aus.grund = formt.map((n) => "p." + n + " bewegt " + U.get(n).groessen.length + " Größen, " + U.get(n).kanaele.length + " Kanäle" + (U.get(n).bau ? ", Dreiecke " + U.get(n).bau.join("/") : "")).join(" · "); // prettier-ignore
        if (M.zwilling && M.zwilling.achse === a.achse) Object.assign(aus, { zustand: "Zwilling", ort: M.zwilling.ort, grund: "das Heim rechnet " + M.zwilling.name + " schon (" + M.zwilling.ort + ")" + (aus.grund ? " · " + aus.grund : "") }); // prettier-ignore
        return aus;
    });
}
// (rein) je Pflicht der Stand: die Pflicht mit Achse (samen-core WELT_PFLICHTEN `achse`) erbt deren GEMESSENEN Stand, die übrigen lesen
// den Quelltext der Seite (luecken: passt → trägt, aus „Quelltext“)
function matrixPflichten(A, L) {
    return LESER.map((l) => {
        const a = l.achse && A.find((x) => x.achse === l.achse);
        if (a) return { pflicht: l.feld, zustand: a.zustand, zahl: a.zahl, aus: "Achse " + a.achse, grund: a.grund };
        const q = L.find((x) => x.feld === l.feld) || {};
        return { pflicht: l.feld, zustand: q.zustand === "passt" ? "trägt" : "offen", zahl: q.zustand === "passt" ? 1 : 0, aus: "Quelltext", grund: String(q.vorschlag || "").slice(0, 160) }; // prettier-ignore
    });
}
// DER NERV der Matrix (Ratsche, O(Achsen + Ursachen)): „trägt“ ohne Zahl > 0, eine Ursache mit Bereich ohne gemessenen Stand oder ein
// Stand „gilt nicht“ aus der Maschine — reißt es, nennt er Ort, Wert und Täter
function matrixHaelt(M, A, wer = "?") {
    const riss = [];
    for (const a of A) {
        if (a.zustand === "trägt" && !(a.zahl > 0)) riss.push("Achse " + a.achse + " trägt mit Zahl " + a.zahl);
        if (a.zustand === "gilt nicht") riss.push("Achse " + a.achse + " „gilt nicht“ aus der Maschine");
        if (a.zustand === "Zwilling" && !/:\d+$/.test(a.ort || "")) riss.push("Zwilling " + a.achse + " ohne Datei:Zeile");
    }
    for (const z of M.ursachen) if (!["formt", "tot", "wirft", "ohne Bereich", "nicht gemessen"].includes(z.stand)) riss.push("Ursache " + z.name + " ohne Stand (" + z.stand + ")");
    return riss.length ? "NERV matrix " + wer + ": " + riss.length + " Riss(e) — " + riss.slice(0, 3).join(" · ") + " · Schwelle 0 (Morris 1991: jeder Faktor hat seinen Elementar-Effekt) · Täter scripts/lib/entwurf-saug.cjs matrixMessen" : null; // prettier-ignore
}
// DER EINE SCHREIBER (A147): Vorkommen + gemessene Matrix + Stand je Achse und Pflicht in EINE Bindung — `--vorkommen` und `entwurf saug`
// lesen denselben; Hand-Zeilen bleiben (bindungMit)
function bindungMessen(g) {
    const r = saugVorkommen(g);
    const kb = kernBlock(r.src);
    const blk = kb && { text: kb.text + weltText(r.src), zeile: kb.zeile }; // EIN Kern: WELT.KERN, wo der Welt-Block ihn trägt (VERTRAG_ENDE)
    const M = blk ? matrixMessen(blk) : { ursachen: [], groessen: 0, kanaele: 0, rauschen: [], fehler: ["die Seite trägt keinen KERN-Block"], bau: { gemessen: 0, von: 0 }, naehe: null, ms: 0 }; // prettier-ignore
    let H = null;
    try {
        H = heimVon(g);
    } catch {}
    const bewegt = [...new Set(M.ursachen.flatMap((z) => z.groessen))];
    M.zwilling = H && H.kern ? zwillingIm(((f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : ""))(path.join(WURZEL, H.kern)), H.kern, g, bewegt) : null;
    const A = matrixAchsen(M, r.V);
    const Pf = matrixPflichten(A, luecken(r.q, null));
    const b = bindungMit(r.alt, g, r.V);
    b.matrix = { ms: M.ms, groessen: M.groessen, kanaele: M.kanaele, heim: H && H.kern ? H.kern : null, zwilling: M.zwilling, naehe: M.naehe, bau: M.bau, rauschen: M.rauschen, fehler: M.fehler, ursachen: Object.fromEntries(M.ursachen.map((z) => [z.name, Object.assign({ stand: z.stand, groessen: z.groessen.length, kanaele: z.kanaele }, z.bau ? { bau: z.bau } : {}, z.grund ? { grund: z.grund } : {})])) }; // prettier-ignore
    // der EINE Kern, aus dem die Matrix rechnete, und der sha des Kern-Blocks — ändert der Ergänzer ihn, steht ein anderer sha hier (ROT am Täter)
    const KB = (r.B && r.B.K) || {}, UE = KB.__welt && Array.isArray(KB.__welt.UEBERSCHRIEBEN) ? KB.__welt.UEBERSCHRIEBEN : []; // prettier-ignore
    b.kern = { quelle: KB.__kernQuelle || "Vertrag", sha: kb ? require("crypto").createHash("sha256").update(kb.text).digest("hex").slice(0, 12) : null, welt: !!KB.__welt, ueberschrieben: UE.length, namen: UE.map((x) => x && x.name) }; // prettier-ignore
    for (const a of A) b.vorkommen[a.achse].gemessen = Object.assign({ zustand: a.zustand, zahl: a.zahl, traeger: a.traeger }, a.grund ? { grund: a.grund } : {}, a.ort ? { ort: a.ort } : {}); // prettier-ignore
    b.pflichten = Object.fromEntries(Pf.map((x) => [x.pflicht, { zustand: x.zustand, zahl: x.zahl, aus: x.aus, grund: x.grund }]));
    // A170 DER SPIEGEL: dieselbe reine Funktion wie das Skelett-Studio (samen-core entwurfSpiegel) über SPIEGEL_SAETZE Sätze aus der Saat
    const sp = spiegelMessen({ K: KB, W: KB.__welt || null, ueberschrieben: UE });
    b.spiegel = sp;
    // A216 DER ORT DER URSACHEN: die drei Orte des Planeten, an denen dieselben Ursachen gelten wie im Bild der Seite (ohne `ms`: Inhalt)
    const ort = ursachenOrt(g);
    if (ort) b.ort = { fein: ort.fein, soll: ort.soll, nirgends: ort.nirgends, orte: ort.orte };
    return { r, M, A, Pf, b, sp, ort, nerv: [matrixHaelt(M, A, g), SAMEN.entwurfSpiegelHaelt(sp), ursachenOrtHaelt(ort)].filter(Boolean).join("\n  ") || null }; // prettier-ignore
}
// A170 die Sätze des Spiegels: 64 aus der Saat 1 über GROESSEN (Morris 1991 nennt r = 10–50 Bahnen genug für das Band der Effekte)
const SPIEGEL_SAETZE = 64;
// die Bücher, die die Teile nennen, im node geladen (samen-core ENTWURF_BUECHER: der Name des Kerns im Wirt) — nur, wenn ein Teil sie ruft
function spiegelBuecher(W) {
    for (const t of (W && Array.isArray(W.SPIEGEL) && W.SPIEGEL) || []) {
        const datei = String((t && t.buch) || "").split(/\s+/)[0];
        const ns = SAMEN.ENTWURF_BUECHER[datei];
        if (ns && !globalThis[ns] && fs.existsSync(path.join(WURZEL, datei))) require(path.join(WURZEL, datei));
    }
    return SAMEN.entwurfBuecher(globalThis);
}
function spiegelMessen(E) {
    return SAMEN.entwurfSpiegel(E, spiegelBuecher(E.W), SAMEN.entwurfSpiegelSaetze(E.W && E.W.GROESSEN, { n: SPIEGEL_SAETZE }));
}
// (rein) die Zeile des Spiegels in der Tafel: je Teil das Verhältnis Entwurf/Buch (Median, 5–95 %) oder der Grund beim Namen
function spiegelZeile(sp) {
    const f = (v) => (v == null ? "—" : String(+v.toPrecision(3)).replace(".", ","));
    if (!sp.genannt) return "SPIEGEL 0 Teile genannt" + (sp.offen.length ? " · offen " + sp.offen.length + ": " + sp.offen.map((o) => o.gesetz).join(", ") : "");
    return "SPIEGEL " + sp.gemessen + " von " + sp.genannt + " Teilen mit Verhältnis über " + sp.saetze + " Sätze · " + sp.teile.map((t) => t.gesetz + (t.verhaeltnis ? " ×" + f(t.verhaeltnis.med) + " (" + f(t.verhaeltnis.q05) + "–" + f(t.verhaeltnis.q95) + ")" : " " + t.stand + ": " + t.fehler)).join(" · "); // prettier-ignore
}
// DIE TAFEL der Matrizen: je Entwurf messen, im eigenen Baum die Bindung schreiben (ein fremder Ordner bleibt unberührt), die Summe am Fuß
function matrixTafel(namen = entwuerfe(), o = {}) {
    const t0 = Date.now();
    const z = [];
    let gem = 0, ursachen = 0, mitStand = 0, langsam = 0, geschrieben = 0; // prettier-ignore
    for (const g of namen) {
        // ein Name ohne Seite ist ein lauter Halt, nie still übergangen (Koordinator 16.12.: `--matrix moos-b` rechnete alle 22)
        if (!fs.existsSync(path.join(ORDNER, g, "index.html"))) throw new Error("entwurf " + g + ": keine Seite " + path.join(ORDNER, g, "index.html") + " — der Name wählt genau einen Entwurf"); // prettier-ignore
        let m;
        try {
            m = bindungMessen(g);
        } catch (e) {
            z.push("MATRIX " + g.padEnd(22) + " wirft: " + e.message.slice(0, 160));
            continue;
        }
        // (platz8 A159) geschrieben wird nur, was sich inhaltlich ändert: die Laufzeit `ms` ist Rauschen des Geräts, kein Inhalt —
        // bis hier schrieb jeder Lauf 22 verfolgte bindung.json um, auch wenn keine Ursache, kein Stand und kein sha anders stand
        const datei = path.join(ORDNER, g, "bindung.json");
        const neu = JSON.stringify(m.b, null, 2) + "\n";
        const ohneMs = (s) => s.replace(/"ms": [\d.e+-]+/g, '"ms": 0');
        const alt = fs.existsSync(datei) ? fs.readFileSync(datei, "utf8") : null;
        if (o.schreiben !== false && !ORDNER_FREMD && (alt === null || ohneMs(alt) !== ohneMs(neu))) (fs.writeFileSync(datei, neu), geschrieben++);
        const U = m.M.ursachen;
        ursachen += U.length;
        mitStand += U.filter((x) => x.stand !== "nicht gemessen").length;
        if (U.length && !m.M.fehler.some((f) => /Block läuft nicht|derive\(p\)/.test(f))) gem++;
        if (m.M.ms > MATRIX.soll) langsam++;
        z.push(matrixZeile(g, m));
        if (m.ort) z.push(ursachenZeile(m.ort));
    }
    z.push("MATRIX-TAFEL · Entwürfe mit gemessener Matrix " + gem + " von " + namen.length + " · Ursachen mit gemessenem Stand " + mitStand + " von " + ursachen + " · über " + MATRIX.soll + " ms: " + langsam + " · " + (ORDNER_FREMD || o.schreiben === false ? "nur gelesen (" + ORDNER + ")" : "bindung.json geschrieben " + geschrieben + " von " + namen.length + " (nur geänderter Inhalt)") + " · " + (Date.now() - t0) + " ms"); // prettier-ignore
    return z.join("\n");
}
// (rein) die Zeile der Tafel eines Entwurfs
function matrixZeile(g, m) {
    const U = m.M.ursachen;
    const n = (s) => U.filter((z) => z.stand === s).length;
    const tr = m.A.filter((a) => a.zustand === "trägt");
    return "MATRIX " + g.padEnd(22) + " Ursachen " + String(U.length).padStart(3) + " (formt " + n("formt") + " · tot " + n("tot") + " · wirft " + n("wirft") + " · ohne Bereich " + n("ohne Bereich") + " · nicht gemessen " + n("nicht gemessen") + ") · derive " + m.M.groessen + " Größen · feld " + m.M.kanaele + " Kanäle · Achsen trägt " + tr.length + " von " + m.A.length + " (" + tr.map((a) => a.achse + " " + a.zahl).join(", ") + ")" + (m.M.zwilling ? " · Zwilling " + m.M.zwilling.achse + " " + m.M.zwilling.ort : "") + " · Pflichten trägt " + m.Pf.filter((x) => x.zustand === "trägt").length + " von " + m.Pf.length + " · " + m.M.ms + " ms" + (m.sp ? "\n  " + spiegelZeile(m.sp) : "") + (m.M.fehler.length ? "\n  " + m.M.fehler.join(" · ") : "") + (m.nerv ? "\n  " + m.nerv : ""); // prettier-ignore
}

function bericht(r) {
    const { q, B, L } = r;
    const o = [];
    o.push("ENTWURF " + r.gegenstand + " · " + (r.block ? "Block ab Z." + r.blockZeile : "OHNE Block — die Liste aus dem Quelltext"));
    if (B) {
        o.push("  lehren(p): " + (B.lehren ? B.lehren.n + " von " + B.lehren.m + " wahr" + (B.lehren.falsch.length ? " (falsch: " + B.lehren.falsch.join(", ") + ")" : "") : "—"));
        if (B.naehe && B.naehe.art !== "Zahl") o.push("  naehe: " + (B.naehe.art === "Ruf" ? "Ruf des Werks" : "eine Stufe — naehe ist ein Objekt des Werks") + (B.naehe.zeile ? " (Kopf Z." + B.naehe.zeile + ")" : ""));
        else if (B.naehe && B.naehe.stufen[0] !== "1") o.push("  naehe: Zahl in der Einheit des Werks (Kopf Z." + B.naehe.zeile + ")");
        for (const b of B.bau || []) o.push("  build(p, " + b.naehe + "): " + (b.fehler ? b.fehler : b.dreiecke + " Dreiecke in " + b.ms.toFixed(1) + " ms"));
        for (const f of B.fehler) o.push("  ROT " + f);
    }
    const unrein = q.liste.filter((f) => !f.rein);
    o.push("  Funktionen " + q.funktionen + " · rein " + q.rein + " · unrein " + unrein.length + (unrein.length ? " (" + unrein.slice(0, 6).map((f) => f.name + " Z." + f.zeile + " " + f.grund).join(", ") + (unrein.length > 6 ? ", …" : "") + ")" : ""));
    o.push("  PARAMETER " + (q.parameter ? "Z." + q.parameter.zeile + " `" + q.parameter.text + "`" : "fehlt — keine Tafel, kein Bereich"));
    o.push("  Renderer " + (q.renderer ? q.renderer.art + " Z." + q.renderer.zeile : "fehlt"));
    o.push("  Zufall unbesät: " + (q.zufall.length ? q.zufall.length + " (Z." + q.zufall.join(", ") + ")" : "0"));
    if (q.gesetze) {
        const geb = q.gesetze.filter((g) => g.bind.length && g.bind.every((b) => !/ fehlt$/.test(b)));
        const rein = q.gesetze.filter((g) => g.bind.length && g.bind.every((b) => / (rein|Wert|Shader)$/.test(b)));
        if (!q.gesetze.length) o.push("  rezept.md: Gesetze 0 — LÜCKE: weder Gesetz-Tafel noch gereihte Liste, kein Gesetz ist an eine Funktion gebunden" + (q.gesetze.nerv ? " · " + q.gesetze.nerv : ""));
        else o.push("  rezept.md: Gesetze " + q.gesetze.length + " · gebunden " + geb.length + " · rein " + rein.length);
        for (const g of q.gesetze) o.push("    " + String(g.nr).padStart(2) + " " + g.name.slice(0, 34).padEnd(34) + " " + (g.bind.length ? g.bind.join(" · ") : "ohne Funktions-Namen im Rezept"));
    } else o.push("  rezept.md fehlt — keine Gesetze zu binden");
    o.push("LÜCKEN " + L.filter((l) => l.zustand !== "passt").length + " von " + L.length);
    for (const l of L) o.push("  " + (l.zustand === "passt" ? "passt " : l.zustand === "nah" ? "nah   " : "LÜCKE ") + l.feld.padEnd(19) + l.leser + "\n         " + l.vorschlag);
    o.push("Antwort in " + r.ms + " ms" + (r.ms > FRIST_MS ? " — ROT über " + FRIST_MS + " ms" : ""));
    return o.join("\n");
}

// Selbsttest: ein kleiner Entwurf mit Block (2 von 3 Lehren, Nähe senkt Dreiecke, ein unbesäter Zufall in Z. 9) und einer ohne
// ── DER EINBAU (platz1, A97, Glied studio/Rezept): der Sauger zieht den KERN eines freien Entwurfs WORTGLEICH als Namensraum in einen
// Kern und beweist im selben Ruf — jeder Name gleich (Funktion Zeichen für Zeichen, Wert Bit für Bit), der Vertrag PARAMETER → derive →
// build → lehren an gleicher Saat Differenz 0, kein freier Name des Kerns vom Wirt beschattet. Bis 13.12. tat das je Entwurf ein
// Einbauer von Hand (einziehen.cjs / einbau.cjs + zahlengleich.cjs, 76–95 Rufe je Entwurf).
// Panko 2008 (arXiv 0802.3457): beim Übertrag von Hand irren 1–5 % der Zellen, Mittel 3,9 % über 14 Studien — die Maschine trägt 0.
const EINBAU_NAME = /^(?:function\s+([A-Za-z_]\w*)|const\s+([A-Za-z_]\w*)\s*=)/gm;
const EINBAU_EXPORT = /^\s*if\s*\(\s*typeof module\b.*\bmodule\.exports\b/;
// (rein) der Kern des Entwurfs: der Text zwischen KERN-ANFANG und KERN-ENDE ohne die Zeile module.exports, seine Namen der obersten Ebene
function einbauKern(src) {
    const a = src.indexOf("// KERN-ANFANG"), e = src.indexOf("// KERN-ENDE"); // prettier-ignore
    if (a < 0 || e < a) return null;
    const kern = src.slice(src.indexOf("\n", a) + 1, e).replace(/\r/g, "").split("\n").filter((z) => !EINBAU_EXPORT.test(z)).join("\n").replace(/\s+$/, ""); // prettier-ignore
    // JEDER Deklarator der obersten Ebene ist ein Name des Kerns (eis: `const LAT = …, LON = …, TZ = -9, D2R = …` — bis 14.12. trug nur
    // der erste, die Bühne warf „D2R is not defined“); let/var bleiben im Kern (ein Abbild eines Zustands wäre alt), Entpacktes ebenso
    // DIE OBERSTE EBENE NACH DEM BAU, NIE NACH DER SPALTE (platz7 16.12., felswand: `zeichne(bau, T)` trägt seinen Rumpf ab Spalte 0 —
    // `const sonneV = …` stand als Name des Kerns im Namensraum, „sonneV is not defined“, der Einbau zog nie ein): ein Treffer der
    // Spalten-Regel gilt nur, wenn die Klammer-Tiefe ihn oben findet (ECMA-262 §16.1 ScriptBody: nur die Aussagen des Skripts selbst)
    const ober = oberDeklarationen(ohneText(nurCode(kern)));
    const oben = new Set(ober.map((d) => d.name));
    const erste = [...kern.matchAll(EINBAU_NAME)].map((m) => m[1] || m[2]).filter((n) => oben.has(n));
    const jede = ober.filter((d) => !d.entpackt && /^(function|const|class)$/.test(d.art)).map((d) => d.name); // prettier-ignore
    // DER ZUSTAND: die let/var der obersten Ebene, die die Bühne als Bezeichner nennt — sie reisen als Leser und Setzer (zustandLesen)
    const lv = ober.filter((d) => !d.entpackt && /^(let|var)$/.test(d.art)).map((d) => d.name); // prettier-ignore
    return { kern, namen: [...erste, ...jede].filter((n, i, a) => a.indexOf(n) === i), zustand: lv.length ? buehnenNamen(lv, codeMaske(buehnenRumpf(src))) : [] }; // prettier-ignore
}
// (rein) DIE BÜHNE DES ENTWURFS als Modul des Studios (A102): der Text nach KERN-ENDE bis </script> WORTGLEICH in einer Funktion
// `buehne(wirt)`, die Seite in einem Sandkasten: ihre Importe stehen oben (der Namensraum aus three/webgpu heißt __THREE, die Seite
// liest ein THREE, dessen WebGPURenderer der Renderer des Wirts ist), die Namen des Kerns liest sie aus dem Namensraum des Spiels
// (`wirt.kern`, der zahlengleich eingezogene Kern — nie die Abschrift der Seite), document/addEventListener/location sind Attrappen,
// `window` ist das Fenster der Seite: was sie dort ablegt (window.ZERFALL = {…}), ist ihre Oberfläche. Nichts wird von Hand
// abgeschrieben (DORA 2019: Durchlaufzeit einer Änderung < 1 h; einbauer2 brauchte 157 Rufe für die Hand-Bühne des Zerfalls).
// DAS WERK EINER SEITE OHNE ERKLÄRUNG (A128): die Regel der Maske des Studio-Bilds (scripts/lib/werkbank-werk-baum.cjs ENTWURF_WERK —
// `__azWerkAus`: Netze über 40 m, flache Platten über 2 m und Innenseiten sind Bühne; `__azBoden`: Boden ist, was über der größten Lücke
// > 3 liegt, Jenks 1967), gelesen aus der Seite, die `entwurf bild` der Maske gibt (`entwurfSeite`) — EINE Quelle: was die Maske Werk
// nennt, setzt die Welt. (rein am Text) → der Text der zwei Funktionen für das Modul der Bühne (three heißt dort __THREE) oder null
function werkRegelDerMaske() {
    require("./werkbank-werk-baum.cjs");
    const seite = require("./werkbank-namen.cjs").entwurfSeite('<script src="three.min.js"></script>', "", false, "", true, 1);
    const m = /const wb=new THREE\.Box3\(\),[\s\S]*?return B\};/.exec(String(seite || ""));
    if (!m) return null;
    const t = m[0].replace("window.__azWerkKiste=", "const __azWerkKiste=").replace("window.__azWerkAus=function", "const __azWerkAus=function").replace("window.__azBoden=function", "const __azBoden=function").replace(/\bTHREE\./g, "__THREE.").replace(/\s*\n\s*/g, "\n"); // prettier-ignore
    // die Zeilen bleiben Zeilen (platz51 18.12., Fund d053b43a44): `bodenAb`/`grundTraegt` tragen `// prettier-ignore` im Text ihrer
    // Funktion, und auf eine Zeile gezogen schluckte der Kommentar den Rest — „Unexpected token ')'“ im Selbsttest (1 von 168 rot)
    return /const __azWerkAus=function/.test(t) && /const __azBoden=function/.test(t) && !/\bwindow\./.test(t) ? t : null;
}
// DIE BÜHNE EINER LEINWAND-SEITE (A128): die Seite trägt kein three, sie zeichnet mit eigenem WebGL auf `<canvas id>` (Strahlen-Marsch,
// Pfad-Verfolger). Der Bauer gibt ihr eine ECHTE Leinwand und ihre Shader-Texte (`<script type="x-shader" id>`), ihr Takt läuft über
// LEINWAND.bilder Bilder und schläft dann (Kosten an Änderung, nie an Dauer; `fenster.__wecke(n)` weckt ihn); das Werk der Welt ist
// eine TAFEL mit ihrem Bild, LEINWAND.hoch m hoch (die Augenhöhe 1,6 m liegt im Bild) — beim Namen: ART „leinwand“, kein Netz des Gesetzes
const LEINWAND = Object.freeze({ breit: 1280, hoch: 2, bilder: 600 });
function einbauLeinwand(src, rumpf, K, ns, g, kernDatei) {
    const ids = [...src.matchAll(/<canvas\b[^>]*\bid\s*=\s*["']([\w-]+)["']/g)].map((m) => m[1]);
    if (!ids.length) return { fehler: "die Leinwand-Seite trägt kein `<canvas id=…>`" };
    const texte = {};
    for (const m of src.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
        const id = /\bid\s*=\s*["']([\w-]+)["']/.exec(m[1]);
        if (id && /\btype\s*=\s*["']x-/.test(m[1])) texte[id[1]] = m[2].replace(/\r/g, "");
    }
    const code = ohneText(nurCode(rumpf)) + einschuebe(nurCode(rumpf));
    const namen = buehnenNamen(K.namen, code);
    const text = [
        "// DIE BÜHNE DES ENTWURFS " + g + " — GESCHRIEBEN von `werkbank entwurf einbau " + g + "` aus artifacts/entwurf/" + g + "/index.html (BÜHNE nach",
        "// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: " + (kernDatei || "?") + " " + ns + " (wirt.kern).",
        "// DIE ART IST LEINWAND: die Seite zeichnet mit eigenem WebGL (kein three, keine Szene) — bauer({ kern, suche, p }) → { gruppe, fenster }:",
        "// eine Tafel " + LEINWAND.hoch + " m hoch mit dem Bild der Seite; Licht und Luft der Welt erreichen sie nicht, sie trägt ihr eigenes Licht im Bild",
        'import * as __THREE from "three/webgpu";',
        "export const KERN = " + JSON.stringify({ entwurf: g, datei: kernDatei, ns, namen, sha: entwurfSha(src) }) + ";",
        "export const WAHL = " + JSON.stringify(entwurfWahl(nurCode(src))) + ";",
        'export const ART = "leinwand";',
        "export async function bauer(wirt) {",
        "const __b = Math.min(" + LEINWAND.breit + ", wirt.breite || " + LEINWAND.breit + "), __h = Math.round((__b * 9) / 16), __cv = {};",
        "const __bild = globalThis.document.createElement('canvas'), __tx = new __THREE.CanvasTexture(__bild);",
        "__tx.colorSpace = __THREE.SRGBColorSpace;",
        "// nach jedem Bild der Seite reist ihre Leinwand in das Bild der Tafel (im selben Takt: auch ohne preserveDrawingBuffer steht sie noch)",
        "const __nach = () => { const c = __cv[" + JSON.stringify(ids[0]) + "]; if (!c || !c.width || !c.height) return; if (__bild.width !== c.width || __bild.height !== c.height) { __bild.width = c.width; __bild.height = c.height; } __bild.getContext('2d').drawImage(c, 0, 0); __tx.needsUpdate = true; }; // prettier-ignore",
        "// DER TAKT DER SEITE: " + LEINWAND.bilder + " Bilder (wirt.bilder setzt sie), dann schläft er; __wecke(n) nimmt den letzten Ruf wieder auf",
        "let __rest = wirt.bilder > 0 ? wirt.bilder : " + LEINWAND.bilder + ", __schlaf = null;",
        "const __raf = (f) => (__rest-- > 0 ? globalThis.requestAnimationFrame((t) => { f(t); __nach(); }) : ((__schlaf = f), 0)); // prettier-ignore",
        "const fenster = await seite(wirt, { cv: __cv, raf: __raf, b: __b, h: __h });",
        "__nach();",
        "fenster.__wecke = (n) => { __rest = n > 0 ? n : " + LEINWAND.bilder + "; const f = __schlaf; __schlaf = null; if (f) __raf(f); };",
        "const __c = __cv[" + JSON.stringify(ids[0]) + "], __seite = __c && __c.height ? __c.width / __c.height : 16 / 9;",
        "const __tafel = new __THREE.Mesh(new __THREE.PlaneGeometry(" + LEINWAND.hoch + " * __seite, " + LEINWAND.hoch + "), new __THREE.MeshBasicMaterial({ map: __tx, side: __THREE.DoubleSide, toneMapped: false })); // prettier-ignore",
        "__tafel.position.y = " + LEINWAND.hoch / 2 + ";",
        "__tafel.userData.werk = true;",
        "const gruppe = new __THREE.Group();",
        "gruppe.add(__tafel);",
        "gruppe.userData.einheit = 1;",
        "gruppe.userData.art = ART;",
        "gruppe.userData.werk = { kind: 'entwurf', preset: KERN.entwurf, seed: (wirt.p && wirt.p.saat) || 0 };",
        "gruppe.userData.sicht = { ort: [0, " + LEINWAND.hoch / 2 + ", " + +(LEINWAND.hoch * 1.6).toFixed(2) + "], ziel: [0, " + LEINWAND.hoch / 2 + ", 0], fov: 40 };",
        "return { gruppe, fenster };",
        "}",
        "async function seite(wirt, __T) {",
        "const __k = wirt.p ? Object.assign({}, wirt.kern, ...['szene', 'standard'].filter((n) => typeof wirt.kern[n] === 'function').map((n) => ({ [n]: () => Object.assign(wirt.kern[n](), wirt.p) }))) : wirt.kern; // prettier-ignore",
        ...(namen.length ? ["const { " + namen.join(", ") + " } = __k;"] : []),
        ...((K.zustand || []).length ? ["const __z = wirt.kern; // der Zustand des Kerns (" + K.zustand.join(", ") + "): gelesen am Kern selbst, nie ein Abbild"] : []), // prettier-ignore
        "const __nichts = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator] : __nichts), apply: () => __nichts, construct: () => __nichts, set: () => true }); // prettier-ignore",
        "const __el = () => new Proxy({ value: '', textContent: '', innerHTML: '', style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, addEventListener() {}, appendChild() {} }, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : __nichts) }); // prettier-ignore",
        "// das Dokument der Seite: ihre Leinwand ist echt (Maß des Wirts, nie das Fenster des Spiels), ihre Shader-Texte reisen mit, der Rest ist stumm",
        "const __texte = " + JSON.stringify(texte) + ";",
        "const __leinwand = (id) => __T.cv[id] || (__T.cv[id] = Object.assign(globalThis.document.createElement('canvas'), { width: __T.b, height: __T.h }));",
        "const document = { body: __el(), hidden: false, title: '', getElementById: (id) => (" + JSON.stringify(ids) + ".includes(id) ? __leinwand(id) : id in __texte ? { textContent: __texte[id] } : __el()), createElement: (t) => (t === 'canvas' ? globalThis.document.createElement('canvas') : __el()), querySelector: __el, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {} }; // prettier-ignore",
        "const addEventListener = () => {}, location = { search: wirt.suche || '', hash: '', pathname: '/', href: '', origin: '', host: '', hostname: '', protocol: 'https:', reload() {}, assign() {}, replace() {} }, innerWidth = __T.b, innerHeight = __T.h, devicePixelRatio = 1; // prettier-ignore",
        "const requestAnimationFrame = __T.raf, cancelAnimationFrame = () => {}, fetch = () => Promise.resolve({ ok: false, text: async () => '', json: async () => ({}) }); // prettier-ignore",
        "const window = (() => { const eigen = { document, location, addEventListener, innerWidth, innerHeight, devicePixelRatio, requestAnimationFrame, cancelAnimationFrame, fetch }; return new Proxy(globalThis, { get: (o, k) => (k in eigen ? eigen[k] : ((v) => (typeof v === 'function' && !/^[A-Z]/.test(String(k)) ? v.bind(o) : v))(Reflect.get(o, k, o))), set: (o, k, v) => ((eigen[k] = v), true), has: (o, k) => k in eigen || k in o }); })(); // prettier-ignore",
        rumpf.replace(/^\n+|\s+$/g, ""),
        "return window;",
        "}",
        "",
    ].join("\n");
    return { text, namen: namen.length, importe: 1, zeilen: rumpf.split("\n").length, leinwand: ids[0] };
}
function einbauBuehne(src, K, ns, g, kernDatei) {
    const a = src.indexOf("// KERN-ENDE"), e = src.lastIndexOf("</script>"); // prettier-ignore
    if (a < 0 || e < a) return { fehler: "keine BÜHNE nach KERN-ENDE" };
    const regel = werkRegelDerMaske(), em = einheitDerSeite(src); // prettier-ignore
    if (!regel) return { fehler: "die Regel der Maske (ENTWURF_WERK, __azWerkAus/__azBoden) ließ sich nicht lesen — " + zeileIn("scripts/lib/werkbank-werk-baum.cjs", /^const ENTWURF_WERK = /) };
    // steht der Kern in einem klassischen <script> und die Bühne in einem eigenen <script type="module">, fällt die Naht dazwischen
    let rumpf = buehnenRumpf(src);
    if (/<\/?script\b/.test(rumpf)) return { fehler: "die Bühne trägt HTML zwischen den Skripten — nur EIN Skript nach KERN-ENDE" };
    const Z = zustandLesen(rumpf, K.zustand || []);
    if (Z.halt) return { fehler: Z.halt + " — " + zeileIn("artifacts/entwurf/" + g + "/index.html", new RegExp("^\\s*(?:let|var)\\b.*(?<![\\w$.])" + Z.name.replace(/\$/g, "\\$") + "(?![\\w$])")) }; // prettier-ignore
    rumpf = Z.text;
    const importe = [];
    rumpf = rumpf.replace(/^import\b[^;]*?from\s*(['"])[^'"]+\1;?[ \t]*$/gm, (m) => (importe.push(m), ""));
    // die Importe des Skripts VOR KERN-ANFANG gehören der Bühne, der Kern ist rein (sukzession 14.12.: `import { Fn, uniform, … } from
    // 'three/tsl'` stand über dem Kern, die Bühne trug nur three/webgpu — „uniform is not defined“ in entwurf-sukzession.js:99)
    const ka = src.indexOf("// KERN-ANFANG"), kopf = []; // prettier-ignore
    if (ka > 0) src.slice(Math.max(0, src.lastIndexOf("<script", ka)), ka).replace(/\r/g, "").replace(/^import\b[^;]*?from\s*(['"])[^'"]+\1;?[ \t]*$/gm, (m) => (kopf.push(m), "")); // prettier-ignore
    // die einzeiligen Namen des Kopfs VOR KERN-ANFANG, die die Bühne liest, ziehen mit in die Seite (B15a moos: `const T0 =
    // performance.now()` stand über dem Kern — „T0 is not defined“, entwurf-moos.js:864)
    if (ka > 0) {
        const mit = [];
        for (const z of src.slice(Math.max(0, src.lastIndexOf("<script", ka)), ka).replace(/\r/g, "").split("\n")) {
            const m = z.match(/^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=[^;]*;\s*$/);
            if (m && new RegExp("(?<![\\w$.])" + m[1].replace(/\$/g, "\\$") + "(?![\\w$])").test(rumpf)) mit.push(z.trim());
        }
        if (mit.length) rumpf = mit.join("\n") + "\n" + rumpf;
    }
    // die Seite auf three/webgpu und die klassische Modul-Seite (moos: `import * as THREE from 'three'` + addons) — beide Köpfe ziehen
    // mit; die klassische nimmt der Tausch der Migration unten (moos 15.12.: ihr Kopf blieb draußen, die Linsen fielen aus der Bühne,
    // „FullScreenQuad is not defined“ in entwurf-moos.js:727)
    if (kopf.some((z) => /^import\s*\*\s*as\s+THREE\s+from\s*['"]three(?:\/webgpu)?['"]/.test(z))) importe.unshift(...kopf.filter((m) => !importe.includes(m))); // prettier-ignore
    // DIE KLASSISCHE SEITE (r128 vom CDN, ohne Import): sie liest das globale THREE — die Bühne gibt ihr three/webgpu mit dem Tausch der
    // Migration (three.js r152/r155: outputEncoding → outputColorSpace, Legacy-Licht × π, Farben ohne ColorManagement wie vor r139)
    // DIE KLASSISCHE MODUL-SEITE (moos: `import * as THREE from 'three'` + Linsen aus three/addons): three wird three/webgpu mit demselben
    // Tausch der Migration, jede Linse (FullScreenQuad, UnrealBloomPass) zeichnet nur auf den stummen Renderer und ist stumm wie er (B15a
    // moos: ohne sie warf die Bühne „FullScreenQuad is not defined“, entwurf-moos.js:720, das Studio stand ohne Werk neben bild.jpg)
    const linsen = [];
    const modulKlassisch = importe.some((z) => /^import\s*\*\s*as\s+THREE\s+from\s*['"]three['"]/.test(z));
    for (let i = importe.length - 1; i >= 0; i--) {
        if (/^import\s*\*\s*as\s+THREE\s+from\s*['"]three['"]/.test(importe[i])) importe.splice(i, 1);
        else if (modulKlassisch && /from\s*['"]three\/addons\//.test(importe[i])) {
            const m = importe[i].match(/\{([^}]*)\}/);
            if (m) linsen.push(...m[1].split(",").map((s) => s.trim().split(/\s+as\s+/).pop()).filter(Boolean));
            importe.splice(i, 1);
        }
    }
    const klassisch = !importe.length && /\bTHREE\./.test(rumpf);
    if (klassisch) importe.push('import * as THREE from "three/webgpu";');
    const nsImp = importe.findIndex((z) => /^import\s*\*\s*as\s+THREE\s+from\s*['"]three\/webgpu['"]/.test(z));
    // DIE LEINWAND-SEITE (eis, felswand, groesse, wolken): kein three, sie zeichnet selbst auf eine WebGL-Leinwand — ihr Werk ist ihr Bild
    if (nsImp < 0 && !importe.length && /\.getContext\(\s*['"]webgl2?['"]/.test(rumpf)) return einbauLeinwand(src, rumpf, K, ns, g, kernDatei);
    if (nsImp < 0) return { fehler: "die Bühne importiert kein `* as THREE from 'three/webgpu'` und zeichnet auf keine WebGL-Leinwand" };
    importe[nsImp] = importe[nsImp].replace(/\bTHREE\b/, "__THREE");
    // jeder Name des Kerns, den die Bühne als Bezeichner nennt (nicht nach "."), kommt aus wirt.kern — ein inneres const desselben Namens
    // (z. B. `const P` in einer Hilfe) verdeckt ihn nur dort; die Bühne liegt in einem eigenen Block, ein Zuviel ist harmlos, ein Zuwenig wirft
    const code = ohneText(nurCode(rumpf)) + einschuebe(nurCode(rumpf));
    const namen = buehnenNamen(K.namen, code);
    const text = [
        "// DIE BÜHNE DES ENTWURFS " + g + " — GESCHRIEBEN von `werkbank entwurf einbau " + g + "` aus artifacts/entwurf/" + g + "/index.html (BÜHNE nach",
        "// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: " + (kernDatei || "?") + " " + ns + " (wirt.kern).",
        "// bauer({ kern, suche, p }) → { gruppe, fenster }: das Werk der Seite ohne Szene; Licht, Grund, Luft und Auge trägt die EINE Bühne der Hülle (WAHL).",
        ...importe,
        "export const KERN = " + JSON.stringify({ entwurf: g, datei: kernDatei, ns, namen, sha: entwurfSha(src) }) + ";",
        "// DIE WAHL DER SEITE (entwurfWahl): Nebenlichter, Grund, Nebel, Auge und Umgebung als Zahlen an die EINE Bühne der Hülle (B.wahl) — der",
        "// Entwurf trägt keine eigene Szene; das Studio stellt das Werk des Bauers auf die Bühne der Welt",
        "export const WAHL = " + JSON.stringify(entwurfWahl(nurCode(src))) + ";",
        "// DER BAUER (die Art der Welt): die Seite auf einem stummen Renderer — was sie in ihre Szene legt (Gitter, Instanzen, Gruppen",
        "// mit IHREN Stoffen), ohne Licht, Kamera und Linse; wirt.p setzt Parameter über die Vorgabe des Kerns (szene/standard)",
        "export async function bauer(wirt) {",
        "const __stumm = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => 0 : __stumm), apply: () => __stumm, construct: () => __stumm, set: () => true }); // prettier-ignore",
        "const __szenen = [], Scene = class extends __THREE.Scene { constructor() { super(); __szenen.push(this); } };",
        "const __kameras = [], PerspectiveCamera = class extends __THREE.PerspectiveCamera { constructor(...a) { super(...a); __kameras.push(this); } }; // prettier-ignore",
        "// DIE NÄHE (Kosten je Nähe aus dem Kern): wirt.naehe (Pixel, die das Werk am Schirm des Wirts füllt) geht als Adresse `naehe` an die",
        "// Seite; ohne sie misst die Seite an IHRER Kamera auf dem Schirm des Wirts — der stumme Renderer trägt dessen Maß, nie 0 (zerfall:",
        "// naeheJetzt() las domElement.height = 0 → build(p, 0), die gröbste Stufe, 48 532 Dreiecke, der Streifen des Kleids zerfiel im Gitter)",
        "const __schirm = { width: wirt.breite || globalThis.innerWidth || 1920, height: wirt.hoehe || globalThis.innerHeight || 1080, style: {}, toBlob: () => {}, addEventListener() {}, removeEventListener() {} }; // prettier-ignore",
        "// er trägt auch das Koordinatensystem des Wirts (three r17x: die Kamera rechnet ihre Projektion für renderer.coordinateSystem; die Seite",
        "// des Vulkans liest es, ein stummer Renderer ohne es ließ ihre Projektion ohne System)",
        "// und sein Können: die höchste Anisotropie ist die der WebGPU-Spezifikation (W3C 2024, GPUSamplerDescriptor maxAnisotropy ≤ 16) — der",
        "// stumme Wert 0 ließ die GPU jeden Sampler der Seite verwerfen (platz2 A138, aufzug: „Max anisotropy (0) is less than 1“)",
        "const __kann = new Proxy({ getMaxAnisotropy: () => 16 }, { get: (o, k) => (k in o ? o[k] : __stumm[k]) }); // prettier-ignore",
        "const __r = new Proxy(__stumm, { get: (t, k) => (k === 'domElement' ? __schirm : k === 'coordinateSystem' ? __THREE.WebGPUCoordinateSystem : k === 'capabilities' ? __kann : __stumm[k]) }); // prettier-ignore",
        "if (wirt.naehe > 0) { const s = new URLSearchParams(wirt.suche || ''); s.set('naehe', String(wirt.naehe)); wirt = { ...wirt, suche: '?' + s }; } // prettier-ignore",
        "// die Ziele des WebGL-Renderers (Würfel-, Bild- und Spiegel-Ziel, die Würfel-Kamera) zeichnen nur auf IHN — r163 trägt sie nicht mehr",
        "// unter three/webgpu, die Seite brach am Konstruktor (B15a moos: `new WebGLCubeRenderTarget` → „is not a constructor“); sie sind stumm",
        "// wie er, das Werk der Seite (Netze und Stoffe) baut weiter",
        "const fenster = await seite(wirt, { WebGPURenderer: function () { return __r; }, RenderPipeline: function () { return __stumm; }, PostProcessing: function () { return __stumm; }, PMREMGenerator: function () { return __stumm; }, WebGLRenderTarget: function () { return __stumm; }, WebGLCubeRenderTarget: function () { return __stumm; }, CubeCamera: function () { return __stumm; }, __steuerung: function () { return __stumm; }, Scene, PerspectiveCamera }); // prettier-ignore",
        "const gruppe = new __THREE.Group();",
        "// nennt die Seite ihr Werk (userData.werk === true, wie die Maske es liest), ist nur das Werk die Gruppe — Boden, Gitter und Grund bleiben Bühne",
        "// das Werk ist die ERSTE Szene der Seite (die, die sie zeichnet) — spätere sind Werkzeug (zerfall: die Spiegel-Umwelt, eine Kugel r 10 m",
        "// für PMREMGenerator.fromScene; sie im Werk blähte die Kiste auf 36 m, das Studio rahmte eine Kugel statt des Leichnams)",
        "// das erklärte Werk liegt, wo die Seite es hängt (zerfall: tier in g neben dem Boden, eine Ebene tief): der Sucher steigt bis zum ersten",
        "// erklärten Knoten je Ast, attach hält seinen Ort in der Welt (Object3D.attach) — nur die Kinder der Szene zu lesen stellte den Boden mit",
        "const __s0 = __szenen[0], __erkl = []; if (__s0) { __s0.updateMatrixWorld(true); (function __such(o) { for (const c of [...o.children]) c.userData && c.userData.werk === true ? __erkl.push(c) : __such(c); })(__s0); } // prettier-ignore",
        "for (const o of __erkl) if (o.isMesh || o.isPoints || o.isLine || (o.isGroup && o.children.length)) gruppe.attach(o);",
        "// DAS WERK OHNE ERKLÄRUNG (A128): nennt die Seite keines, gilt die Regel der Maske ihres Studio-Bilds (scripts/lib/werkbank-werk-baum.cjs",
        "// ENTWURF_WERK, wortgleich; Jenks 1967: Boden ist, was über der größten Lücke > 3 liegt) — jedes Kind der Szene, das ein Netz des Werks",
        "// trägt, tritt in EINE Gruppe mit userData.werk; Boden, Himmel, Gitter und Schilder bleiben Bühne. Ohne ein Netz des Werks bleibt die",
        "// Gruppe leer, und die Welt sagt es (stamm/feld-dsl.js _entwurfBauen)",
        "if (__s0 && !__erkl.length) { const __azE = " + em + "; " + regel + " __s0.updateMatrixWorld(true); const __B = __azBoden(__s0, null), __W = new __THREE.Group(), __raus = []; __W.userData.werk = true; for (const c of [...__s0.children]) { let n = 0; c.traverse((o) => { if (o.isMesh) (__B.has(o) || __azWerkAus(o, null) ? __raus.push(o) : n++); else if (o.isGridHelper || o.isSprite) __raus.push(o); }); if (n) __W.add(c); } for (const o of __raus) o.removeFromParent(); if (__W.children.length) gruppe.add(__W); } // prettier-ignore",
        "// DAS LICHT IST DER BÜHNE (platz2 A138, aufzug: die Kabinen-Leuchte, ein PointLight im erklärten Werk, ließ die Bühne der Welt verweigern):",
        "// ein Licht im Werk tritt aus — sein Glühen trägt der Stoff (emissive), Sonne und Nebenlichter trägt die EINE Bühne (WAHL)",
        "{ const __l = []; gruppe.traverse((o) => { if (o.isLight) __l.push(o); }); for (const o of __l) o.removeFromParent(); } // prettier-ignore",
        "// DIE EINHEIT DER SEITE (einheitDerSeite, „Einheit: 1 = 1 cm“): Meter je Einheit — die Welt spricht Meter (BIPM 2019) und stellt das Werk damit",
        "gruppe.userData.einheit = " + em + ";",
        "gruppe.userData.werk = { kind: 'entwurf', preset: KERN.entwurf, seed: (wirt.p && wirt.p.saat) || 0 };",
        "// DIE SICHT DER ADRESSE: die Kamera der Seite (Ort, Blick, Öffnung), wie der Entwurf sich selbst zeigt — das Ziel ist der Punkt",
        "// ihrer Achse, der dem Mittelpunkt des Werks am nächsten liegt; das Studio rahmt das Werk dort (studioSeiteDesWerks)",
        "const __k0 = __kameras[__kameras.length - 1];",
        "if (__k0) { __k0.updateMatrixWorld(true); const b = new __THREE.Box3().setFromObject(gruppe), c = b.isEmpty() ? new __THREE.Vector3() : b.getCenter(new __THREE.Vector3()), d = __k0.getWorldDirection(new __THREE.Vector3()), z = __k0.position.clone().addScaledVector(d, Math.max(0.01, c.clone().sub(__k0.position).dot(d))); gruppe.userData.sicht = { ort: __k0.position.toArray(), ziel: z.toArray(), fov: __k0.fov }; } // prettier-ignore",
        "return { gruppe, fenster };",
        "}",
        "async function seite(wirt, tausch) {",
        "const __k = wirt.p ? Object.assign({}, wirt.kern, ...['szene', 'standard'].filter((n) => typeof wirt.kern[n] === 'function').map((n) => ({ [n]: () => Object.assign(wirt.kern[n](), wirt.p) }))) : wirt.kern; // prettier-ignore",
        "const { " + namen.join(", ") + " } = __k;",
        ...((K.zustand || []).length ? ["const __z = wirt.kern; // der Zustand des Kerns (" + K.zustand.join(", ") + "): gelesen am Kern selbst, nie ein Abbild"] : []), // prettier-ignore
        ...(klassisch
            ? [
                  "// r128 → three/webgpu (Migration r152/r155): der Renderer ist der des Wirts, Encoding heißt Farbraum, Legacy-Licht trägt × π",
                  "const __pi = (C) => class extends C { constructor(...a) { super(...a); this.intensity *= Math.PI; } }; // prettier-ignore",
                  "const __T = Object.assign({}, __THREE, { WebGLRenderer: tausch.WebGPURenderer, sRGBEncoding: __THREE.SRGBColorSpace, LinearEncoding: __THREE.LinearSRGBColorSpace, DirectionalLight: __pi(__THREE.DirectionalLight), HemisphereLight: __pi(__THREE.HemisphereLight), AmbientLight: __pi(__THREE.AmbientLight) }, tausch); // prettier-ignore",
              ]
            : ["const __T = Object.assign({}, __THREE, tausch);"]),
        "// DIE STEUERUNG DER SEITE IST STUMM (platz2 A138, aufzug: THREE.OrbitControls aus examples/js warf im Bauer): eine *Controls ist Eingabe",
        "// der Maus an der Kamera der Seite, nie Werk — die Kamera des Wirts führt; jeder andere fehlende Name wirft weiter beim Namen",
        "const THREE = new Proxy(__T, { get: (o, k) => (k in o || typeof k !== 'string' || !/Controls$/.test(k) ? o[k] : tausch.__steuerung) }); // prettier-ignore",
        ...(linsen.length ? ["// die Linsen der Seite (three/addons) zeichnen nur auf den stummen Renderer — stumm wie er", "const " + linsen.map((n) => n + " = tausch.__steuerung").join(", ") + ";"] : []), // prettier-ignore
        "// das Dokument der Seite: ihre Knöpfe und Regler sind stumm (jeder unbekannte Griff ein stummer Knoten), eine Leinwand ist echt —",
        "// die Seite malt Umgebung und Rauch auf getContext('2d')",
        "const __nichts = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator] : __nichts), apply: () => __nichts, construct: () => __nichts, set: () => true }); // prettier-ignore",
        "const __el = () => new Proxy({ value: '', textContent: '', innerHTML: '', style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, addEventListener() {}, appendChild() {} }, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : __nichts) }); // prettier-ignore",
        "const document = new Proxy({ body: __el(), hidden: false, getElementById: __el, createElement: (t) => (t === 'canvas' && globalThis.document ? globalThis.document.createElement('canvas') : __el()), querySelector: __el, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, title: '' }, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : __nichts) }); // prettier-ignore", // jedes weitere Glied des Dokuments ist stumm, nie ein Wurf (jahreslauf 14.12.: document.addEventListener is not a function)
        "const addEventListener = () => {}, location = { search: wirt.suche || '', hash: '', pathname: '/', href: '', origin: '', host: '', hostname: '', protocol: 'https:', reload() {}, assign() {}, replace() {} }; // prettier-ignore",
        "// das Fenster der Seite liest Getter und Methoden des echten Fensters AN IHM (Object.create(globalThis) rief sie am falschen Träger:",
        "// „Illegal invocation“ bei devicePixelRatio, requestAnimationFrame — platz6 A107) und schreibt in sein eigenes Fach, nie ins Spiel",
        "const window = (() => { const eigen = {}; return new Proxy(globalThis, { get: (o, k) => (k in eigen ? eigen[k] : ((v) => (typeof v === 'function' && !/^[A-Z]/.test(String(k)) ? v.bind(o) : v))(Reflect.get(o, k, o))), set: (o, k, v) => ((eigen[k] = v), true), has: (o, k) => k in eigen || k in o }); })(); // prettier-ignore",
        ...(klassisch
            ? [
                  "// r128: animate() zeichnet EINMAL (die Schleife ist die des Wirts); Farben wie vor r139, ohne ColorManagement (Hex ist linear)",
                  "const requestAnimationFrame = () => 0, cancelAnimationFrame = () => {};",
                  "const __cm = __THREE.ColorManagement.enabled;",
                  "__THREE.ColorManagement.enabled = false;",
                  "try {",
              ]
            : []),
        rumpf.replace(/^\n+|\s+$/g, ""),
        ...(klassisch ? ["} finally {", "__THREE.ColorManagement.enabled = __cm;", "}"] : []),
        "return window;",
        "}",
        "",
    ].join("\n");
    return { text, namen: namen.length, importe: importe.length, zeilen: rumpf.split("\n").length };
}
// (rein) der Block zwischen den Marken NS-ANFANG / NS-ENDE — gehört dem Sauger, ein zweiter Lauf schreibt ihn gleich (idempotent)
// — der Kern steht um 8 Spalten eingerückt (A111, platz7: an Spalte 0 läse die Hülle kern-heiss.cjs jede Bindung als Buch-Bindung und
// der heiße Tausch fiele kalt), nie eine Zeile, die in einer Vorlage `…` beginnt (ihr Wert bliebe sonst nicht wortgleich)
function einruecken(kern) {
    const zeilen = kern.split("\n"), aus = [];
    let art = null; // null · ' · " · ` · / (Block-Kommentar)
    for (const z of zeilen) {
        aus.push(art === "`" || !z ? z : "        " + z);
        for (let k = 0; k < z.length; k++) {
            const c = z[k];
            if (art === "/") { if (c === "*" && z[k + 1] === "/") (art = null), k++; continue; } // prettier-ignore
            if (art) { if (c === "\\") k++; else if (c === art) art = null; continue; } // prettier-ignore
            if (c === "/" && z[k + 1] === "/") break;
            if (c === "/" && z[k + 1] === "*") (art = "/"), k++;
            else if (c === "'" || c === '"' || c === "`") art = c;
        }
        if (art === "'" || art === '"') art = null;
    }
    return aus.join("\n");
}
// (rein, platz8 A142) DER SHA DER SEITE: SHA-256 des Blocks nach der Zeile KERN-ANFANG bis KERN-ENDE, wie er im Netz steht, 12 Zeichen —
// dieselbe Rechnung wie der Anschluss der Welt (stamm/studio-bruecke.js `_entwurfSeiteLaden`); jede Kopie trägt ihn, der Nerv vergleicht
function entwurfSha(src) {
    const a = src.indexOf("// KERN-ANFANG"), b = src.indexOf("// KERN-ENDE"); // prettier-ignore
    if (a < 0 || b < a) return null;
    return require("crypto").createHash("sha256").update(src.slice(src.indexOf("\n", a) + 1, b), "utf8").digest("hex").slice(0, 12);
}
function einbauBlock(ns, g, kern, namen, zustand, sha) {
    // die Kopie nennt ihre Seite und deren sha (A142): ohne beide ist sie kein Gedächtnis, `_entwurfKopieRiss` reißt — darum
    // schreibt der Einbau keinen Block ohne sha (A139 platz7: 9 von 11 Kopien trugen keinen, weil der sha hier wahlfrei war)
    if (!/^[0-9a-f]{12}$/.test(sha || "")) throw new Error("einbauBlock " + g + ": kein sha der Seite (KERN-ANFANG/KERN-ENDE fehlt?) — kein Block ohne sha");
    kern = einruecken(kern);
    const leser = (zustand || []).map((n) => "get " + n + "() { return " + n + "; }, set " + n + "(__v) { " + n + " = __v; }");
    leser.push("ENTWURF: " + JSON.stringify(g), "SHA: " + JSON.stringify(sha));
    return [
        "    // " + ns + "-ANFANG — der KERN des freien Entwurfs artifacts/entwurf/" + g + "/index.html WORTGLEICH, " + namen.length + " Namen; geschrieben",
        "    // von `werkbank entwurf einbau " + g + "` (scripts/lib/entwurf-saug.cjs), NIE von Hand ändern — der Beweis zahlengleich im selben Ruf.",
        "    // prettier-ignore",
        "    const " + ns + " = (function () {",
        kern,
        "        return { " + [...namen, ...leser].join(", ") + " };",
        "    })();",
        "    // " + ns + "-ENDE",
    ].join("\n"); // prettier-ignore
}
// (rein) der Namensraum NS in einem Kern-Text: mit Marken (Sauger, einziehen.cjs, einbau.cjs) oder als `NS = (function () {` der Hand
// → { von, bis, text (lauffähig), rumpf (zwischen Kopf und return), markiert } oder null
function namensraumAus(t, ns) {
    const anf = "    // " + ns + "-ANFANG", end = "    // " + ns + "-ENDE"; // prettier-ignore
    const kopf = new RegExp("^[ \\t]*(?:const|var|let)\\s+" + ns + "\\s*=\\s*\\(function\\s*\\(\\)\\s*\\{[ \\t]*\\n", "m");
    let von = t.indexOf(anf), bis = -1, markiert = von >= 0; // prettier-ignore
    if (markiert) {
        const j = t.indexOf(end, von);
        if (j < 0) return null;
        bis = j + end.length;
    }
    const k = kopf.exec(markiert ? t.slice(von, bis) : t);
    if (!k) return null;
    const ka = (markiert ? von : 0) + k.index;
    if (!markiert) {
        const e = klammerEnde(t, ka);
        if (e < 0 || !/^\)\(\);?/.test(t.slice(e, e + 4))) return null;
        von = ka;
        bis = e + t.slice(e, e + 4).match(/^\)\(\);?/)[0].length;
    }
    const innen = t.slice(ka + k[0].length, bis);
    let r = -1;
    for (const m of innen.matchAll(/\n[ \t]*return\s*\{/g)) r = m.index;
    return { von, bis, text: t.slice(von, bis), rumpf: (r >= 0 ? innen.slice(0, r) : innen).replace(/\s+$/, ""), markiert };
}
// (rein) den Block in den Wirt legen: Marken ersetzen · ohne Marken vor dem letzten `Object.assign(N, {` oder dem Anker `vor` · eine
// Hand-Fassung ohne Marken bleibt stehen (verglichen, nie überschrieben) → { text, art: neu | ersetzt | gleich | Hand | leer, fehler }
function einbauLegen(wirt, ns, block, vor) {
    if (!wirt) return { text: block + "\n", art: "leer" };
    const alt = namensraumAus(wirt, ns);
    if (alt && !alt.markiert) return { text: wirt, art: "Hand", alt };
    if (alt) return alt.text === block ? anmelden({ text: wirt, art: "gleich" }, ns) : anmelden({ text: wirt.slice(0, alt.von) + block + wirt.slice(alt.bis), art: "ersetzt" }, ns); // prettier-ignore
    // der Anker ist eine Rechnung (A128): der Export des Kerns selbst — `Object.assign(N, {` oder sein Export-Literal — trägt den Block
    // davor und den Namen darin; `vor` bleibt der Griff für einen Kern, der keinen der beiden Exporte schreibt
    const lit = vor ? null : exportLiteral(wirt);
    const n = wirt.lastIndexOf("\n    Object.assign(N, {");
    const k = vor ? wirt.indexOf(vor) : n >= 0 ? n : lit ? lit.von : -1;
    if (k < 0) return { text: wirt, art: "neu", fehler: "kein Anker im Wirt: " + (vor ? "„" + vor + "“ fehlt" : "weder `Object.assign(N, {` noch ein Export-Literal `root.__<x>Core = {` — --vor <Text der Zeile> nennt ihn") };
    const i = vor ? wirt.lastIndexOf("\n", k) : k;
    return anmelden({ text: wirt.slice(0, i) + "\n" + block + wirt.slice(i), art: "neu" }, ns);
}
// (rein) das Export-Literal eines Kerns: `root.__xCore = {` · `root.__xCore = Object.freeze({` · `const api = Object.freeze({` mit
// `root.__xCore = api;` → { von: vor seiner Zeile und den Kommentar-Zeilen, die es tragen · innen: hinter der Kopfzeile · einzug } | null
function exportLiteral(t) {
    let lit = [...t.matchAll(/\n([ \t]*)root\.__\w+Core = (?:Object\.freeze\()?\{\r?\n/g)].pop();
    if (!lit) {
        const zu = [...t.matchAll(/\n[ \t]*root\.__\w+Core = ([A-Za-z_$][\w$]*);/g)].pop();
        if (zu) lit = [...t.matchAll(new RegExp("\\n([ \\t]*)(?:const|var|let) " + zu[1].replace(/\$/g, "\\$") + " = (?:Object\\.freeze\\()?\\{\\r?\\n", "g"))].pop();
    }
    if (!lit) return null;
    let von = lit.index;
    for (;;) {
        const j = t.lastIndexOf("\n", von - 1);
        // die Marke `// NS-ENDE` eines stehenden Blocks ist KEIN Kommentar des Exports: stiege der Anker über sie, läge der zweite Entwurf
        // IN den Marken des ersten und dessen nächster Lauf strich ihn (14.12. planet-core: EIS strich FREMDE_ATMOSPHAEREN, der Kern brach)
        if (j < 0 || !/^\n[ \t]*\/\//.test(t.slice(j, von)) || /^\n[ \t]*\/\/ [A-Z][A-Z0-9_]*-ENDE[ \t]*\r?$/.test(t.slice(j, von))) break;
        von = j;
    }
    const zu = /\n[ \t]*\}\)?;/.exec(t.slice(lit.index + lit[0].length));
    return { von, innen: lit.index + lit[0].length, bis: zu ? lit.index + lit[0].length + zu.index : t.length, einzug: lit[1] };
}
// (rein) die Art der Welt meldet sich im Kern an (A102): die Zeile `<g>: { ns, buehne }` im Block `ENTWURF: {` des Exports —
// ersetzt, wo sie steht, sonst eingelegt; fehlt der Block, steht er hinter `PARAMS_BY_KIND:` → { text, art: neu | ersetzt | gleich, fehler }
function artMelden(text, g, ns, buehne, mass) {
    // ein Name mit Bindestrich (fremde-atmosphaeren) ist kein Bezeichner: er steht als Zeichenkette, sonst bricht der ganze Kern am Lesen
    const schl = /^[A-Za-z_$][\w$]*$/.test(g) ? g : JSON.stringify(g), gRe = g.replace(/[^\w]/g, "\\$&"); // prettier-ignore
    // der Vertrag der Welt (`entwurfMass`): einheitM und L stehen hinter der Bühne, die Brücke trägt sie ins Rezept (fx)
    const massTeil = ["einheitM", "L"].filter((k) => mass && mass[k] > 0 && !(k === "einheitM" && mass[k] === 1)).map((k) => `, ${k}: ${mass[k]}`).join(""); // prettier-ignore
    const zeile = "            " + schl + ": { ns: " + JSON.stringify(ns) + ", buehne: " + JSON.stringify(buehne) + massTeil + " },";
    const nl = text.includes("\r\n") ? "\r\n" : "\n";
    const b = text.search(/\n[ \t]*ENTWURF: \{/);
    if (b >= 0) {
        const auf = text.indexOf("{", b), zu = text.indexOf(nl + "        },", auf); // prettier-ignore
        if (zu < 0) return { text, fehler: "der Block ENTWURF schließt nicht (`        },`)" };
        const innen = text.slice(auf + 1, zu), m = innen.match(new RegExp("(\\r?\\n)[ \\t]*\"?" + gRe + "\"?: \\{[^\\r\\n]*")); // prettier-ignore
        if (m) {
            const von = auf + 1 + m.index + m[1].length, bis = auf + 1 + m.index + m[0].length;
            // die Felder der Art hinter `buehne` (die Tat der Welt, `tat: "brand"`) trägt der Einbau weiter — bis A139 schrieb er die
            // Zeile nur aus ns und buehne und löschte die Tat der sukzession bei jedem `entwurf integriere`
            const rest = ((/buehne: "[^"]*"(, [^\r\n]*?) \},?\s*$/.exec(text.slice(von, bis)) || [])[1] || "").replace(/, (?:einheitM|L): [\d.e+-]+/g, ""); // prettier-ignore
            const z = rest ? zeile.slice(0, -3) + rest + " }," : zeile;
            return text.slice(von, bis) === z ? { text, art: "gleich" } : { text: text.slice(0, von) + z + text.slice(bis), art: "ersetzt" }; // prettier-ignore
        }
        return { text: text.slice(0, zu) + nl + zeile + text.slice(zu), art: "neu" };
    }
    const k = text.search(/\n[ \t]*PARAMS_BY_KIND:[^\n]*\n/);
    // ein Kern ohne Regler-Tafel (gelaende, planet, die Familie phyto) trägt den Block als erste Zeile seines Export-Literals — derselbe
    // Anker wie der Namensraum (`anmelden`); nur ein Text ganz ohne Export hält
    const lit = k < 0 ? exportLiteral(text) : null;
    if (k < 0 && !lit) return { text, fehler: "der Export trägt weder `ENTWURF: {` noch `PARAMS_BY_KIND:` noch ein Export-Literal `root.__<x>Core = {` als Anker" }; // prettier-ignore
    const e = lit ? lit.innen : text.indexOf("\n", k + 1) + 1;
    return { text: text.slice(0, e) + "        ENTWURF: {" + nl + zeile + nl + "        }," + nl + text.slice(e), art: "neu" };
}
// (rein) der Namensraum einer FAMILIE reist in ihren Export (A128): ein Glied der Familie (phyto-jahr.js) legt NS auf die Naht N, das
// Spiel liest aber `__<x>Core.NS` — der Export der Familie (phyto-core.js, er liest die Naht) trägt die Zeile `NS: N.NS,`; ohne sie
// nennt ENTWURF einen Namensraum, den kein Leser findet → { text, art: neu | gleich, fehler }
function familieMelden(text, ns, quelle) {
    const lit = exportLiteral(text);
    if (!lit) return { text, fehler: "der Export der Familie trägt kein Literal `root.__<x>Core = {`" };
    if (!/\n[ \t]*const N = root\.__\w+Naht;/.test(text.slice(0, lit.von))) return { text, fehler: "der Export der Familie liest keine Naht (`const N = root.__<x>Naht;`)" }; // prettier-ignore
    const steht = new RegExp("^[ \\t]+" + ns + ":[ \\t]*([^,\\n]*)", "m").exec(text.slice(lit.innen, lit.bis));
    // `NS: NS` liest dieselbe Naht, wo der Kopf NS aus ihr entpackt (`const { …, DICHTE, … } = N;`, phyto-core.js A107)
    const entpackt = (/\n[ \t]*const \{([^}]*)\} = N;/.exec(text.slice(0, lit.von)) || [, ""])[1].split(",").map((s) => s.trim()).includes(ns); // prettier-ignore
    if (steht && steht[1].trim() !== "N." + ns && !(entpackt && steht[1].trim() === ns)) return { text, fehler: "der Name " + ns + " ist im Export der Familie vergeben (`" + ns + ": " + steht[1].trim() + "`) — der Namensraum des Entwurfs braucht einen freien Namen (nameFrei)" }; // prettier-ignore
    if (steht) return { text, art: "gleich" };
    const nl = text.includes("\r\n") ? "\r\n" : "\n";
    return { text: text.slice(0, lit.innen) + "        " + ns + ": N." + ns + ", // " + quelle + nl + text.slice(lit.innen), art: "neu" };
}
// (rein) DER NAME IST FREI ODER ER WEICHT (A128): trägt das Heim oder der Export seiner Familie den Namen schon — ein Gesetz
// `const LEBENSLAUF =`, ein Export-Schlüssel `LEBENSLAUF: LEBENSLAUF` —, heißt der Namensraum des Entwurfs ENTWURF_<NS>; sonst zeigt
// ENTWURF.<g>.ns auf die Tafel des Gesetzes und das Rezept baut aus dem falschen Buch. Die eigene Export-Zeile `NS: N.NS` zählt nicht
function nameFrei(ns, texte) {
    const vergeben = new RegExp("(?:^|\\n)[ \\t]*(?:(?:const|let|var|function)\\s+" + ns + "\\b|" + ns + "\\s*:(?!\\s*N\\." + ns + "\\b))");
    return texte.some((t) => t && vergeben.test(t)) ? "ENTWURF_" + ns : ns;
}
// der Export, den das Spiel liest: der Kern selbst, wo er sein Literal trägt — sonst das Glied SEINER Familie (cores.manifest.json,
// dieselbe Zeile `scripts`, hinter ihm), das die Naht liest und das Literal schreibt → { datei, text, familie }
function exportDatei(kernDatei) {
    const lies = (d) => (d && fs.existsSync(path.join(WURZEL, d)) ? fs.readFileSync(path.join(WURZEL, d), "utf8") : null);
    const kt = lies(kernDatei);
    if (kt === null || exportLiteral(kt)) return { datei: kernDatei, text: kt, familie: false };
    let man = [];
    try {
        const j = JSON.parse(fs.readFileSync(path.join(WURZEL, "cores.manifest.json"), "utf8"));
        man = Array.isArray(j) ? j : j.cores || j.kerne || [];
    } catch (e) {
        man = [];
    }
    for (const e of man) {
        const s = e.scripts || [], i = s.indexOf(kernDatei); // prettier-ignore
        if (i < 0) continue;
        for (const d of s.slice(i + 1)) {
            const t = lies(d);
            if (t !== null && exportLiteral(t) && /\n[ \t]*const N = root\.__\w+Naht;/.test(t)) return { datei: d, text: t, familie: true };
        }
    }
    return { datei: kernDatei, text: kt, familie: false };
}
// (rein) der Namensraum meldet sich im Kern an: NS steht im letzten `Object.assign(N, {` des Wirts, sonst liest ihn kein Spiel
// (window.__<kern>Core.NS) — ein eingelegter Block ohne Anmeldung ist ein toter Zwilling; „gleich“ ohne Anmeldung wird „angemeldet“
function anmelden(L, ns) {
    const marke = "\n    Object.assign(N, {", j = L.text.lastIndexOf(marke); // prettier-ignore
    const angemeldet = () => (L.art === "gleich" ? "angemeldet" : L.art);
    if (j >= 0) return new RegExp("\\n\\s+" + ns + ",").test(L.text.slice(j)) ? L : { text: L.text.slice(0, j + marke.length) + "\n        " + ns + "," + L.text.slice(j + marke.length), art: angemeldet() }; // prettier-ignore
    // ein Kern ohne N (vehicle-core: das Export-Literal `root.__vehicleCore = {`) trägt den Namensraum als erste Zeile seines Literals
    const lit = exportLiteral(L.text);
    if (!lit) return L;
    const e = lit.innen;
    if (new RegExp("^[ \\t]+" + ns + ": " + ns + ",$", "m").test(L.text.slice(e, lit.bis))) return L;
    const ez = (/^([ \t]+)\S/m.exec(L.text.slice(e, lit.bis)) || [0, lit.einzug + "    "])[1]; // der Einzug der Nachbarn im Literal
    return { text: L.text.slice(0, e) + ez + ns + ": " + ns + ",\n" + L.text.slice(e), art: angemeldet() };
}
// (rein) Gleichheit Bit für Bit: Zahlen Object.is, Typed Arrays je Element, Objekte je Schlüssel; Funktionen zählen am Text → null | „pfad: a ≠ b"
function gleichTief(a, b, pfad = "", seen = new Set()) {
    if (typeof a === "function" || typeof b === "function") return typeof a === typeof b ? null : pfad + ": Funktion ≠ " + typeof b;
    if (typeof a === "number" && typeof b === "number") return Object.is(a, b) ? null : pfad + ": " + a + " ≠ " + b;
    if (ArrayBuffer.isView(a) || ArrayBuffer.isView(b)) {
        if (!ArrayBuffer.isView(a) || !ArrayBuffer.isView(b) || a.length !== b.length || a.constructor.name !== b.constructor.name) return pfad + ": " + (a && a.constructor.name) + "(" + (a && a.length) + ") ≠ " + (b && b.constructor.name) + "(" + (b && b.length) + ")"; // prettier-ignore
        for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) return pfad + "[" + i + "]: " + a[i] + " ≠ " + b[i];
        return null;
    }
    if (a && b && typeof a === "object" && typeof b === "object") {
        if (seen.has(a)) return null;
        seen.add(a);
        if (a instanceof Map || a instanceof Set) return gleichTief([...a], [...b], pfad, seen);
        const ka = Object.keys(a), kb = Object.keys(b); // prettier-ignore
        const z = ka.findIndex((k, i) => k !== kb[i]);
        if (ka.length !== kb.length || z >= 0) return pfad + ": " + (z >= 0 ? "Schlüssel " + z + " „" + ka[z] + "“ ≠ „" + kb[z] + "“" : ka.length + " ≠ " + kb.length + " Schlüssel"); // prettier-ignore
        for (const k of ka) {
            const d = gleichTief(a[k], b[k], pfad + "." + k, seen);
            if (d) return d;
        }
        return null;
    }
    return a === b || (a !== a && b !== b) ? null : pfad + ": " + String(a).slice(0, 40) + " ≠ " + String(b).slice(0, 40);
}
// ein lauffähiger Text in einem eigenen Kontext ohne Interceptor → das Objekt seiner Namen (Ausdruck `ende`)
function einbauLauf(text, ende, frist) {
    const ctx = blockGlobal(null);
    const ns = vm.runInContext(text + "\n;" + ende, ctx, { filename: "kern-block", timeout: Math.max(1, Math.round(frist - Date.now())) });
    return { ctx, ns };
}
// zwei Namensräume an derselben Saat: jeder Name (Funktion am Text, Wert Bit für Bit), dann der Vertrag derive(p) · build(p, kleinste
// Nähe) · lehren(p) — vor jedem Ruf dieselbe Folge als Math.random beider Kontexte → { pruef: [{ name, ok, ist }], gleich, von, wort, wortVon }
function einbauVergleich(A, B, namen, naehe, frist, vorA = null) {
    const pruef = [];
    const werte = {};
    let wort = 0, wortVon = 0; // prettier-ignore
    for (const n of namen) {
        const a = A.ns[n], b = B.ns[n]; // prettier-ignore
        if (typeof a === "function") {
            wortVon++;
            // der Einzug zählt nicht (der Kern der Hand rückt ein, tetrapoda ZERFALL um 8): Zeile für Zeile ohne Rand
            const ohneRand = (f) => String(f).split("\n").map((z) => z.trim()).join("\n");
            const ok = typeof b === "function" && ohneRand(a) === ohneRand(b);
            if (ok) wort++;
            pruef.push({ name: n, ok, ist: ok ? "Text gleich" : typeof b !== "function" ? "fehlt im Kern" : "Text weicht ab" });
        } else {
            const d = n in B.ns ? gleichTief(a, b, n) : n + " fehlt im Kern";
            pruef.push({ name: n, ok: !d, ist: d || "Bit für Bit" });
        }
    }
    const rufe = [["derive(p)", "__K.derive(__p)", "derive"], ["build(p, " + naehe + ")", "__K.build(__p, " + naehe + ")", "build"], ["lehren(p)", "__K.lehren(__p)", "lehren"]]; // prettier-ignore
    for (const [name, ausdruck, f] of rufe) {
        if (typeof A.ns[f] !== "function") continue;
        // die Frist ist fair: der Kern bekommt mindestens das Anderthalbfache dessen, was der Entwurf brauchte (mikroben: 9,3 s gegen 8 s riss nur die Uhr)
        const ruf = (S, block = BLOCK_MS) => {
            S.ctx.__K = S.ns;
            S.ctx.__p = parameterP(S.ns.PARAMETER, S.ns);
            S.ctx.Math.random = folge(20261213);
            // die Uhr ist ein Eingang wie der Zufall: beide Seiten lesen dieselbe Schritt-Uhr (sukzession misst zeit.nah mit Date.now)
            let u = 0;
            S.ctx.Date.now = () => (u += 1);
            S.ctx.performance = { now: () => u++ };
            const t0 = Date.now();
            try {
                return { wert: imBlock(S.ctx, ausdruck, Math.max(frist, Date.now() + block), name), ms: Date.now() - t0 };
            } catch (e) {
                return { fehler: e.frist ? e.message : wurfText(e), ms: Date.now() - t0 };
            }
        };
        const a = vorA && vorA[f] ? vorA[f] : ruf(A), b = (werte[f] = ruf(B, Math.max(BLOCK_MS, a.fehler ? 0 : 1.5 * (a.ms || 0)))); // prettier-ignore
        const d = a.fehler || b.fehler ? (a.fehler === b.fehler ? null : "Entwurf " + (a.fehler || "läuft") + " (" + a.ms + " ms) · Kern " + (b.fehler || "läuft") + " (" + b.ms + " ms)") : gleichTief(a.wert, b.wert, f); // prettier-ignore
        pruef.push({ name, ok: !d, ist: d || (a.fehler ? "beide werfen gleich: " + a.fehler : "Differenz 0") });
    }
    return { pruef, gleich: pruef.filter((x) => x.ok).length, von: pruef.length, wort, wortVon, werte };
}
// (rein) Namen, die ein Kern-Text auf irgendeiner Ebene deklariert (der Wirt eines Namensraums) — dazu die Namen des CommonJS-Moduls
function wirtNamen(t) {
    const s = new Set(["module", "exports", "require", "__dirname", "__filename"]);
    for (const m of ohneText(nurCode(t)).matchAll(/\b(?:function\s*\*?\s*|(?:var|let|const|class)\s+)([A-Za-z_$][\w$]*)/g)) s.add(m[1]);
    return s;
}
// (rein) je Name sein Text auf oberster Ebene eines Rumpfs, Einzug je Zeile gestrichen → Map name → Text
function namenTexte(rumpf) {
    const m = new Map();
    for (const d of oberDeklarationen(rumpf)) if (!m.has(d.name)) m.set(d.name, rumpf.slice(d.von, d.bis).split("\n").map((z) => z.trim()).join("\n"));
    return m;
}
// ── DAS HEIM EINES ENTWURFS IST EINE RECHNUNG (platz3, A128, Glied D8/Rezept; Schöpfer 13.12.: „das integrieren, bis zum seed, binnen
// minuten“): Kern und Studio kommen aus dem, was steht — cores.manifest.json (die Gesetzbücher), der Namensraum im Kern (die Marke des
// Einbaus, die Zeile ENTWURF.<g>), sonst der Wortschatz von KERN-Block und Rezept gegen jedes Skript des Manifests; das Studio ist die Welt des
// Kerns (sein Name, sein Buch, sonst die Welt, die ihn lädt und dem Entwurf im Wortschatz am nächsten steht). Das Hand-Feld `einbau`
// der Bindung gilt für Kern und Studio nur noch als Ausnahme MIT `grund`; ohne Grund liest es keiner mehr.
// Zhou, Zhang, Lo 2012 (ICSE, rVSM): der Wortschatz-Rang allein legt die richtige Datei bei 62,60 % unter die ersten zehn von 12 863 —
// ein Signal, kein Urteil: darum zuerst die Struktur, und der Nerv `heimHaelt` hält, wo der Erste nicht klar vor dem Zweiten liegt.
// Die Schwellen kommen aus der Blind-Probe an den sechs stehenden Heimen (`--heim --blind`, 14.12.): fünf Treffer mit Wert ≥ 0,0835 und
// Abstand ≥ × 1,16, der eine Fehlgriff (jahreslauf) mit × 1,06 — darunter hält der Nerv, der Entwurf bleibt offen mit Datei:Zeile.
const HEIM = Object.freeze({ abstand: 1.1, wert: 0.08, wort: 4 });
let _heimBestand = null;
// (rein) der Wortschatz eines Texts: Wörter ab vier Buchstaben, Höcker-Schrift geteilt, klein → Map Wort → Anzahl
function heimWorte(text) {
    const m = new Map();
    for (const w of String(text).replace(/([a-zäöüß])([A-ZÄÖÜ])/g, "$1 $2").toLowerCase().match(/[a-zäöüß]+/g) || []) if (w.length >= HEIM.wort) m.set(w, (m.get(w) || 0) + 1); // prettier-ignore
    return m;
}
// (rein) der Rang der Dokumente zur Frage: tf-idf-Kosinus (1 + ln tf) · ln(N / df) — ein Wort, das jedes Dokument trägt, wiegt nichts
function heimRang(frage, doks) {
    const df = new Map();
    for (const d of doks) for (const w of d.worte.keys()) df.set(w, (df.get(w) || 0) + 1);
    const gew = (n, w) => (1 + Math.log(n)) * Math.log(doks.length / (df.get(w) || doks.length));
    let nq = 0;
    for (const [w, n] of frage) nq += gew(n, w) ** 2;
    const rang = doks.map((d) => {
        let dot = 0, nd = 0; // prettier-ignore
        for (const [w, n] of d.worte) {
            const x = gew(n, w), q = frage.get(w); // prettier-ignore
            nd += x * x;
            if (q) dot += x * gew(q, w);
        }
        return { name: d.name, wert: nd > 0 && nq > 0 ? +(dot / Math.sqrt(nd * nq)).toFixed(4) : 0 };
    });
    return rang.sort((a, b) => b.wert - a.wert || (a.name < b.name ? -1 : 1));
}
// (rein) DER NERV DES HEIMS: der Erste des Rangs liegt um HEIM.abstand vor dem Zweiten — sonst ist das Heim geraten, nicht gerechnet,
// und der Einbau schriebe in ein fremdes Buch. Still → "", gerissen → die Zeile mit Wert, Schwelle und Täter
function heimHaelt(g, rang, patt = "") {
    const [a, b] = rang;
    if (!a || !(a.wert > 0)) return "NERV heimHaelt: " + g + " — kein Kern des Manifests teilt den Wortschatz von KERN-Block und Rezept (Erster " + (a ? a.name + " " + a.wert : "fehlt") + ") · Schwelle > 0 · Täter scripts/lib/entwurf-saug.cjs heimVon"; // prettier-ignore
    if (a.wert < HEIM.wert) return "NERV heimHaelt: " + g + " — " + a.name + " teilt nur " + a.wert + " des Wortschatzes (kein Buch des Manifests trägt die Domäne) · Schwelle " + HEIM.wert + " · Täter scripts/lib/entwurf-saug.cjs heimVon"; // prettier-ignore
    if (!patt && b && a.wert < b.wert * HEIM.abstand) return "NERV heimHaelt: " + g + " — " + a.name + " " + a.wert + " liegt nur × " + (a.wert / b.wert).toFixed(2) + " vor " + b.name + " " + b.wert + " · Schwelle × " + HEIM.abstand + " · Täter scripts/lib/entwurf-saug.cjs heimVon"; // prettier-ignore
    return "";
}
// (rein) DAS PATT IN DER FAMILIE (A128): liegen Erster und Zweiter des Rangs in EINER Familie (dieselbe Export-Datei, eine Naht), ist das
// Heim die Familie und nicht geraten — der Erste trägt den Block, der Abstand misst sich am ersten Kern AUSSERHALB der Familie (der eine
// Fehlgriff der Blind-Probe, jahreslauf × 1,06, lag in der Familie phyto). → { familie, naechster } oder null
function heimFamilie(rang, familie) {
    const [a, b] = rang;
    if (!a || !b) return null;
    const f = familie(a.name);
    if (!f || familie(b.name) !== f) return null;
    return { familie: f, naechster: rang.find((x) => familie(x.name) !== f) || null };
}
// (rein) DIE LEITER BRICHT, WO DER WORTSCHATZ NICHT URTEILT (A128): die Zeile der Schlange (INDEX.txt → C<n> → worte.json) trägt die
// Leiter des Schöpfers (planet.geologie.vulkan); genau EIN Glied, das ein Buch des Manifests benennt (id), und dieses Buch mit genau
// EINEM Skript ist das Heim — zwei Glieder, zwei Skripte oder keines → null, der Nerv bleibt. → { kern, id } oder null
function leiterHeim(leiter, skripte) {
    if (!leiter) return null;
    const ids = new Set(skripte.map((s) => s.id));
    const treffer = [...new Set(String(leiter).split("."))].filter((w) => ids.has(w));
    if (treffer.length !== 1) return null;
    const eigen = skripte.filter((s) => s.id === treffer[0]);
    return eigen.length === 1 ? { kern: eigen[0].datei, id: treffer[0] } : null;
}
// die Leiter eines Entwurfs: seine C-Zeile im INDEX der Entwürfe, ihre Sprosse in worte.json der Schlange (EIN git-Ruf je Prozess)
let _worte;
function leiterVon(g) {
    let idx = "";
    try {
        idx = fs.readFileSync(path.join(ORDNER, "INDEX.txt"), "utf8");
    } catch (e) {
        return null;
    }
    const z = new RegExp("^" + g.replace(/[^\w]/g, "\\$&") + " · ([^·\\n]*)·", "m").exec(idx);
    const c = z && /\bC(\d+)\b/.exec(z[1]);
    if (!c) return null;
    if (_worte === undefined) {
        try {
            _worte = JSON.parse(require("child_process").execFileSync("git", ["show", "origin/punkte-maschine:plan/worte.json"], { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 << 20 })); // prettier-ignore
        } catch (e) {
            _worte = null;
        }
    }
    const s = _worte && _worte.sprossen && _worte.sprossen[+c[1] - 1];
    return s && s.leiter ? { zeile: "C" + c[1], leiter: s.leiter } : null;
}
// der Bestand, über den die Rechnung läuft: jedes Skript des Manifests im Wortlaut, sein Buch (id) und EIN Schlüssel über alles
function heimBestand() {
    if (_heimBestand) return _heimBestand;
    const h = require("crypto").createHash("sha1");
    let man = "[]";
    try {
        man = fs.readFileSync(path.join(WURZEL, "cores.manifest.json"), "utf8");
    } catch (e) {
        man = "[]";
    }
    h.update(man);
    const j = JSON.parse(man);
    const skripte = [];
    for (const e of Array.isArray(j) ? j : j.cores || j.kerne || []) {
        for (const s of e.scripts || []) {
            if (skripte.some((x) => x.datei === s) || !fs.existsSync(path.join(WURZEL, s))) continue;
            const text = fs.readFileSync(path.join(WURZEL, s), "utf8").replace(/\r/g, "");
            h.update(s + "\0" + text);
            skripte.push({ datei: s, id: e.id, text, worte: null });
        }
    }
    let welten = [];
    try {
        welten = fs.readdirSync(path.join(WURZEL, "worlds"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort(); // prettier-ignore
    } catch (e) {
        welten = [];
    }
    h.update(welten.join("\0"));
    return (_heimBestand = { skripte, weltNamen: welten, welten: null, k: h.digest("hex").slice(0, 16) });
}
// die Welten als Dokumente: index.html und die Skripte der obersten Ebene, ohne die Bühnen der Entwürfe (entwurf-<g>.js)
function heimWelten(B) {
    if (B.welten) return B.welten;
    B.welten = B.weltNamen.map((n) => {
        const ord = path.join(WURZEL, "worlds", n);
        const text = fs.readdirSync(ord).filter((f) => /^index\.html$|\.(c|m)?js$/.test(f) && !/^entwurf-/.test(f)).sort().map((f) => fs.readFileSync(path.join(ord, f), "utf8")).join("\n"); // prettier-ignore
        return { name: "worlds/" + n, text, worte: heimWorte(text) };
    });
    return B.welten;
}
// wo der Namensraum eines Entwurfs im Bestand schon STEHT: die Marke des Einbaus (einbauBlock) oder die Zeile ENTWURF.<g> (artMelden)
function heimStehend(g, skripte) {
    const gq = g.replace(/[^\w]/g, ".");
    const marke = new RegExp("^[ \\t]*// (\\w+)-ANFANG — der KERN des freien Entwurfs artifacts/entwurf/" + gq + "/index\\.html", "m");
    const art = new RegExp("^[ \\t]*[\"']?" + gq + "[\"']?\\s*:\\s*\\{\\s*ns\\s*:\\s*[\"'](\\w+)[\"']", "m");
    const aus = [];
    for (const s of skripte) {
        const m = marke.exec(s.text) || art.exec(s.text);
        if (m) aus.push({ datei: s.datei, ns: m[1], art: marke.test(s.text) ? "Marke des Einbaus" : "Zeile ENTWURF." + g, ort: s.datei + ":" + (s.text.slice(0, m.index).split("\n").length + (m[0][0] === "\n" ? 1 : 0)) }); // prettier-ignore
    }
    return aus;
}
// das Studio des Kerns: sein Name (x-core.js → worlds/x) · sein Buch im Manifest (id) · sonst die Welt, die ihn lädt und dem Entwurf
// im Wortschatz am nächsten steht
const studioKarte = (html) => /"three\/webgpu"\s*:/.test(html);
const studioTraegt = (rel) => ((p) => fs.existsSync(p) && studioKarte(fs.readFileSync(p, "utf8")))(path.join(WURZEL, rel, "index.html"));
function heimStudio(kern, B, frage) {
    if (!kern) return { studio: null, wie: "", welten: [] };
    // ein Studio ist ein Ordner unter worlds/ MIT index.html (werkbank-studio-ruhe.cjs `studioSeite`): worlds/wolken trägt nur Daten,
    // die Bühne dorthin stand in keinem Studio (14.12.: „wolken ist kein Studio dieses Baums“)
    // — und seine Seite löst `three/webgpu` auf (importmap): jede Bühne importiert es, worlds/flur trägt keine Karte der Importe und
    // warf an jeder Bühne „Failed to resolve module specifier three/webgpu“ (jahreslauf, fremde-atmosphaeren)
    const traegt = studioKarte, da = studioTraegt;
    const basis = path.basename(kern);
    const nah = "worlds/" + basis.replace(/-core\.js$|\.js$/, "");
    if (da(nah)) return { studio: nah, wie: "Name des Kerns", welten: [] };
    const e = B.skripte.find((s) => s.datei === kern);
    if (e && da("worlds/" + e.id)) return { studio: "worlds/" + e.id, wie: "Buch " + e.id + " des Manifests", welten: [] };
    const rang = heimRang(frage, heimWelten(B).filter((w) => w.text.includes(basis) && traegt(w.text)).map((w) => ({ name: w.name, worte: w.worte }))); // prettier-ignore
    return { studio: rang.length ? rang[0].name : null, wie: rang.length ? "lädt " + basis + ", im Wortschatz am nächsten (" + rang.length + " Welten laden ihn)" : "", welten: rang.slice(0, 3) }; // prettier-ignore
}
// DAS BUCH DER ENTWÜRFE (GESCHICHTE, A128 — Koordinator 14.12.: „ein einmal gerechnetes Heim kippt nie mehr, weil ein anderer einen Kern
// ändert“ · „was du gelandet hast, zählt die Tafel selbst“): das Buch trägt je Entwurf sein HEIM (Kern, Studio, Wert, Abstand, Tag der
// Rechnung) und seinen letzten LAUF der lebenden Stationen mit Schlüssel. Ein Ereignis mit Zeit, gelandet wie Code: der Wortschatz-Rang
// (rVSM, Zhou 2012) hängt an JEDEM Kern, sein Abstand × 1,1 kippte an einer fremden Änderung (fremde-atmosphaeren 14.12.: planet-core
// 0,1091 gegen gelaende-core 0,1001, × 1,09) — die Rechnung fällt EINMAL, das Buch hält sie, eine Marke im Kern geht vor.
// EIN BLATT JE ENTWURF (A136, Koordinator 14.12.: zwei Macher hielten an einer Landung dieselbe Buch-Datei, platz4 wurde verweigert):
// scripts/lib/entwurf-buch/<g>.json — wer einen Entwurf führt, hält nur sein Blatt; EIN Leser (buchLesen), EIN Schreiber (buchSchreiben)
const BUCH = path.join(__dirname, "entwurf-buch");
const buchOrt = (g) => "scripts/lib/entwurf-buch/" + g + ".json";
const buchFach = new Map();
function buchLesen(g) {
    if (!buchFach.has(g)) {
        const f = path.join(BUCH, g + ".json");
        buchFach.set(g, fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {});
    }
    return buchFach.get(g);
}
function buchSchreiben(g) {
    fs.mkdirSync(BUCH, { recursive: true });
    fs.writeFileSync(path.join(BUCH, g + ".json"), JSON.stringify(buchLesen(g), null, 4) + "\n");
}
// ein sauberes Heim (steht | gerechnet, ohne Nerv, mit Studio) tritt in das Blatt seines Entwurfs; steht die Marke heute in einem anderen
// Kern als das Blatt sagt, gilt die Marke und das Blatt folgt. `art` setzt der Einbau: seine Marke steht ab diesem Ruf im Kern
function heimEintragen(g, H, art) {
    const b = buchLesen(g), e = b.heim; // prettier-ignore
    if (!H.kern || H.nerv || !H.studio || !["steht", "gerechnet"].includes(art || H.art) || (e && e.kern === H.kern && e.studio === H.studio)) return "";
    b.heim = { kern: H.kern, studio: H.studio, art: art || H.art, wert: H.wert, abstand: H.abstand, zeit: new Date().toISOString().slice(0, 10) };
    buchSchreiben(g);
    return g + " → " + H.kern + " · " + H.studio + (e ? " (vorher " + e.kern + " · " + e.studio + ")" : "");
}
// (Griff `--heim --fest`) jedes saubere Heim aller Entwürfe — der Einbau schreibt das seine selbst (einbau), der Griff holt Ältere nach
const heimFestigen = () => entwuerfe().map((g) => heimEintragen(g, heimVon(g))).filter(Boolean);
// DIE RECHNUNG: g → { ns, kern, studio, art: steht | gerechnet | Ausnahme | Griff | offen, wert, abstand, grund, ort (Datei:Zeile), nerv }.
// `blind` rechnet, als stünde der Entwurf noch nirgends (ohne Hand-Feld, ohne Marke, ohne den eigenen Block im Kern) — die Probe der
// Rechnung an dem, was schon steht
function heimVon(g, o = {}) {
    const B = heimBestand();
    const bind = (bindungVon(g) || {}).einbau || {};
    const ausnahme = !o.blind && typeof bind.grund === "string" && bind.grund.trim() ? bind : {};
    const H = { g, ns: o.name || ausnahme.name || g.toUpperCase().replace(/[^A-Z0-9]+/g, "_"), kern: null, studio: null, art: "offen", wert: 0, abstand: 0, grund: "", ort: "", wie: "", rang: [], welten: [], nerv: "", k: "" }; // prettier-ignore
    const seite = path.join(ORDNER, g, "index.html");
    const K = fs.existsSync(seite) ? einbauKern(fs.readFileSync(seite, "utf8")) : null;
    const rez = path.join(ORDNER, g, "rezept.md");
    const frage = heimWorte((K ? K.kern : "") + "\n" + g + "\n" + (fs.existsSync(rez) ? fs.readFileSync(rez, "utf8") : ""));
    // EIN HEIM: wo die Marke des Einbaus steht, wohnt der Entwurf — die Zeile ENTWURF.<g> im Kopf seiner Familie (die Naht, phyto-core.js
    // exportiert, was phyto-wald.js trägt) ist sein Export, kein zweites Heim; ohne Marke zählt die Zeile
    const stAlle = heimStehend(g, B.skripte), stMarke = stAlle.filter((x) => x.art === "Marke des Einbaus");
    const st = stMarke.length ? stMarke : stAlle;
    const manOrt = (datei) => zeileIn("cores.manifest.json", new RegExp('"' + String(datei).replace(/[.\\/]/g, "\\$&") + '"'));
    // das Heim im Buch gilt, solange sein Kern im Bestand steht; `blind` (die Probe der Rechnung) liest es nicht
    const buchHeim = o.blind ? null : ((e) => (e && B.skripte.some((s) => s.datei === e.kern) ? e : null))(buchLesen(g).heim);
    if (o.kern) Object.assign(H, { kern: o.kern, art: "Griff", grund: "--kern am Griff", ort: manOrt(o.kern) });
    else if (ausnahme.kern) Object.assign(H, { kern: ausnahme.kern, art: "Ausnahme", grund: "Ausnahme von Hand: " + ausnahme.grund, ort: zeileIn("artifacts/entwurf/" + g + "/bindung.json", /"grund"/) }); // prettier-ignore
    else if (!o.blind && st.length === 1) Object.assign(H, { kern: st[0].datei, ns: o.name || st[0].ns, art: "steht", grund: "der Namensraum steht im Kern (" + st[0].art + ")", ort: st[0].ort }); // prettier-ignore
    else if (!o.blind && st.length > 1) Object.assign(H, { grund: "der Namensraum des Entwurfs steht in " + st.length + " Kernen (" + st.map((x) => x.ort).join(", ") + ")", ort: st[0].ort, nerv: "NERV heimHaelt: " + g + " — der Namensraum steht in " + st.length + " Kernen · Schwelle 1 · Täter scripts/lib/entwurf-saug.cjs heimVon" }); // prettier-ignore
    else if (buchHeim) Object.assign(H, { kern: buchHeim.kern, art: "gerechnet", wert: buchHeim.wert, abstand: buchHeim.abstand, grund: (buchHeim.art === "steht" ? "stand am " + buchHeim.zeit + " als Marke des Einbaus in " + buchHeim.kern : "gerechnet am " + buchHeim.zeit + " (" + buchHeim.kern + " " + buchHeim.wert + ", × " + buchHeim.abstand + ")") + " und im Buch der Entwürfe gehalten — das Heim ist Geschichte, es kippt nicht am Wortschatz fremder Kerne", ort: zeileIn(buchOrt(g), /"heim": \{/) }); // prettier-ignore
    else if (!K) Object.assign(H, { grund: "die Seite trägt keinen KERN-Block", ort: zeileIn("artifacts/entwurf/" + g + "/index.html", /<script/i) });
    else {
        // blind: der eigene Block und die eigene Zeile ENTWURF.<g> zählen nicht zum Wortschatz ihres Kerns
        const ohne = (s) => {
            let t = s.text;
            for (const x of stAlle.filter((y) => y.datei === s.datei)) {
                const alt = namensraumAus(t, x.ns);
                if (alt) t = t.slice(0, alt.von) + t.slice(alt.bis);
                t = t.replace(new RegExp("^[ \\t]*[\"']?" + g.replace(/[^\w]/g, ".") + "[\"']?\\s*:\\s*\\{\\s*ns\\s*:.*$", "m"), "");
            }
            return heimWorte(t);
        };
        const doks = B.skripte.map((s) => ({ name: s.datei, worte: o.blind && st.some((y) => y.datei === s.datei) ? ohne(s) : s.worte || (s.worte = heimWorte(s.text)) })); // prettier-ignore
        const voll = heimRang(frage, doks);
        H.rang = voll.slice(0, 3);
        const [a, b] = H.rang;
        H.wert = a ? a.wert : 0;
        H.abstand = a && b && b.wert > 0 ? +(a.wert / b.wert).toFixed(2) : 99;
        // DAS PATT BRICHT DER NAME: liegt der Erste nur knapp vorn, entscheidet unter den ersten drei das EINE Skript, dessen Namensteil
        // den Entwurf beginnt (jahreslauf → phyto-jahr.js) — der Name ist Struktur, er wiegt nur, wo der Wortschatz nicht urteilt
        const gN = g.toLowerCase().replace(/[^a-z0-9]/g, "");
        const nah = H.rang.filter((x) => x.wert >= HEIM.wert && path.basename(x.name, ".js").split("-").some((w) => w !== "core" && w.length >= HEIM.wort && gN.startsWith(w))); // prettier-ignore
        const patt = a && b && a.wert < b.wert * HEIM.abstand && nah.length === 1 ? nah[0] : null;
        // DAS PATT IN DER FAMILIE: ohne Namen, der es bricht, zählt der Abstand zum ersten Kern außerhalb der Familie (heimFamilie)
        const fam = !patt && a && b && a.wert < b.wert * HEIM.abstand ? heimFamilie(voll, (n) => (exportDatei(n) || {}).datei || n) : null;
        H.nerv = heimHaelt(g, fam ? [a, fam.naechster].filter(Boolean) : H.rang, patt ? patt.name : "");
        const k = patt || a;
        H.ort = k ? manOrt(k.name) : "cores.manifest.json:1";
        let lh;
        if (!H.nerv && fam) Object.assign(H, { kern: a.name, art: "gerechnet", grund: "Patt in der Familie " + fam.familie + " (" + a.name + " " + a.wert + " × " + H.abstand + " vor " + b.name + "), das Heim ist die Familie: " + a.name + (fam.naechster ? ", × " + (a.wert / fam.naechster.wert).toFixed(2) + " vor " + fam.naechster.name + " " + fam.naechster.wert : "") }); // prettier-ignore
        else if (!H.nerv && patt) Object.assign(H, { kern: patt.name, art: "gerechnet", wert: patt.wert, grund: "Patt im Wortschatz (" + a.name + " " + a.wert + " × " + H.abstand + " vor " + b.name + "), der Name bricht es: " + patt.name + " " + patt.wert }); // prettier-ignore
        else if (!H.nerv) Object.assign(H, { kern: a.name, art: "gerechnet", grund: "Wortschatz von KERN-Block und Rezept: " + a.name + " " + a.wert + ", × " + H.abstand + " vor " + (b ? b.name + " " + b.wert : "keinem") }); // prettier-ignore
        else if ((lh = ((L) => L && Object.assign(leiterHeim(L.leiter, B.skripte) || {}, L))(leiterVon(g))) && lh.kern) Object.assign(H, { kern: lh.kern, art: "gerechnet", nerv: "", grund: "der Wortschatz urteilt nicht (" + H.nerv.replace(/^NERV heimHaelt: [^—]*— /, "").replace(/ · Täter.*$/, "") + "), die Leiter der Schlange bricht es: " + lh.zeile + " " + lh.leiter + " nennt das Buch " + lh.id + " → " + lh.kern, ort: manOrt(lh.kern) }); // prettier-ignore
        else H.grund = "das Heim ist nicht gerechnet: " + (a ? a.name + " " + a.wert : "kein Kern") + (b ? " gegen " + b.name + " " + b.wert + " (× " + H.abstand + ")" : "") + " · Schwellen Wert " + HEIM.wert + ", Abstand × " + HEIM.abstand + " · eine Ausnahme nennt bindung.json einbau { kern, grund }"; // prettier-ignore
    }
    // der Name weicht, wo das Heim oder der Export seiner Familie ihn schon trägt (nameFrei) — nur für einen Entwurf, der noch nicht steht
    if (H.kern && H.art !== "steht" && !o.blind && !o.name && !ausnahme.name) {
        const eigen = B.skripte.find((s) => s.datei === H.kern), X = exportDatei(H.kern); // prettier-ignore
        H.ns = nameFrei(H.ns, [eigen && eigen.text, X && X.text]);
    }
    // das Studio reist mit dem Heim: auch „lädt den Kern, im Wortschatz am nächsten“ ist ein Rang, der an fremden Welten kippt
    // — das Buch hält ein Studio nur, solange es eines IST (index.html mit der Karte der Importe): wolken und flur standen im Buch und in keinem Studio
    const imBuch = buchHeim && buchHeim.kern === H.kern && buchHeim.studio && studioTraegt(buchHeim.studio);
    const S = ausnahme.studio ? { studio: ausnahme.studio, wie: "Ausnahme von Hand: " + ausnahme.grund, welten: [] } : imBuch ? { studio: buchHeim.studio, wie: "im Buch der Entwürfe seit " + buchHeim.zeit, welten: [] } : heimStudio(H.kern, B, frage); // prettier-ignore
    Object.assign(H, { studio: S.studio, wie: S.wie, welten: S.welten });
    return H;
}
// die Tafel der Heime (`node scripts/lib/entwurf-saug.cjs --heim [--blind]`): je Entwurf Kern, Wert, Abstand, Studio — und das
// Hand-Feld der Bindung daneben, wo eines steht (blind: die Probe der Rechnung, n von m getroffen)
function heimTafel(o = {}) {
    const z = [];
    let hand = 0, trifft = 0; // prettier-ignore
    for (const g of entwuerfe()) {
        const H = heimVon(g, o);
        const bind = (bindungVon(g) || {}).einbau || {};
        const soll = (o.blind ? (heimStehend(g, heimBestand().skripte)[0] || {}).datei : null) || (bind.grund && bind.kern) || null;
        if (soll) hand++;
        if (soll && soll === (H.kern || (H.rang[0] || {}).name)) trifft++;
        z.push(g.padEnd(22) + (H.art + (H.nerv ? " (NERV)" : "")).padEnd(18) + String(H.kern || (H.rang[0] || {}).name || "—").padEnd(22) + (H.rang.length ? " " + H.rang.map((r) => r.name + " " + r.wert).join(" · ") + " (× " + H.abstand + ")" : " " + H.ort) + " → " + (H.studio || "kein Studio") + (H.welten.length ? " [" + H.welten.map((r) => r.name.replace("worlds/", "") + " " + r.wert).join(" · ") + "]" : H.wie ? " (" + H.wie + ")" : "") + (soll ? " | Soll " + soll + (bind.studio ? " " + bind.studio : "") + (soll === (H.kern || (H.rang[0] || {}).name) ? " TRIFFT" : " DANEBEN") : "")); // prettier-ignore
    }
    return z.join("\n") + "\nHEIM" + (o.blind ? " BLIND" : "") + ": " + trifft + " von " + hand + " stehenden Heimen getroffen · Bestand " + heimBestand().skripte.length + " Skripte, " + heimBestand().weltNamen.length + " Welten · Schlüssel " + heimBestand().k; // prettier-ignore
}
// die Quellen, aus denen eine Bühne entsteht: die Vorlage heute und am Kopf (eine Zeile einer älteren Vorlage ist kein Hand-Code)
// und die Seite selbst — was in keiner steht, schrieb ein Macher
let _vorlageKopf = null;
function buehneQuellen(seite) {
    if (_vorlageKopf === null) {
        try {
            _vorlageKopf = require("child_process").execFileSync("git", ["show", "HEAD:scripts/lib/entwurf-saug.cjs"], { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }); // prettier-ignore
        } catch (e) {
            _vorlageKopf = "";
        }
    }
    return [fs.readFileSync(__filename, "utf8"), _vorlageKopf, String(seite || "")];
}
// DIE PRÄGUNG: die letzte Zeile einer Bühne trägt den Fingerabdruck (SHA-1) des Texts davor, wie der Einbau ihn schrieb — eine Hand
// an der Datei bricht ihn; `praegungTraegt` → true (unberührt) · false (berührt) · null (alte Bühne ohne Prägung)
const PRAEGUNG = "// PRÄGUNG DES EINBAUS ";
function praegen(text) {
    const t = String(text).replace(/\n*$/, "\n");
    return t + PRAEGUNG + require("crypto").createHash("sha1").update(t).digest("hex").slice(0, 16) + " — eine Hand an dieser Datei bricht sie, der nächste Einbau hält dann\n"; // prettier-ignore
}
function praegungTraegt(alt) {
    const m = /(^|\n)\/\/ PRÄGUNG DES EINBAUS ([0-9a-f]{16})[^\n]*\n?$/.exec(String(alt));
    if (!m) return null;
    const t = String(alt).slice(0, m.index + m[1].length);
    return require("crypto").createHash("sha1").update(t).digest("hex").slice(0, 16) === m[2];
}
// die erste Zeile der alten Bühne, die die neue nicht trägt und deren Anfang (20 Zeichen) in keiner Quelle steht (als Text oder als
// Zeichenkette der Vorlage) — eine Zeile der Vorlage mit eingesetzten Namen trägt ihren Anfang wortgleich; { zeile, text } oder null.
// Kurze Zeilen (Klammern, Schluss eines Blocks) zählen nicht, sie stehen überall. Mit `streng` (die Prägung brach) zählt jede Zeile.
// `geschichte(k)` fragt die älteren Vorlagen (moos 15.12.: eine Zeile der Vorlage von 34eaffc312 stand in der Bühne, heute in keiner)
function vorlageGeschichte(k) {
    try {
        return !!require("child_process").execFileSync("git", ["log", "-1", "--format=%h", "-S", JSON.stringify(k).slice(1, -1), "--", "scripts/lib/entwurf-saug.cjs"], { cwd: WURZEL, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); // prettier-ignore
    } catch (e) {
        return false;
    }
}
// die Paare [Anfang, Ende] der Vorlage: jede Zeile `"A" + … + "B"` der Quellen, beide Teile zusammen ≥ 12 Zeichen (ein Paar trägt
// eine Zeile nur ganz: Anfang UND Ende wortgleich, dazwischen der eingesetzte Wert)
const _paare = new WeakMap();
function vorlagePaare(quellen) {
    if (_paare.has(quellen)) return _paare.get(quellen);
    const P = [];
    const lit = (s) => JSON.parse('"' + s + '"');
    for (const q of quellen) for (const m of String(q).matchAll(/"((?:[^"\\\n]|\\.)+)"\s*\+(?:[^"\n]|"(?:[^"\\\n]|\\.)*")*?\+\s*"((?:[^"\\\n]|\\.)+)"/g)) {
        try {
            const a = lit(m[1]).replace(/^\s+/, ""), b = lit(m[2]).replace(/\s+$/, ""); // prettier-ignore
            if (a.length + b.length >= 12) P.push([a, b]);
        } catch (e) {
            continue; // kein Zeichenketten-Literal (ein Rest aus Regex oder Kommentar): es trägt kein Paar
        }
    }
    _paare.set(quellen, P);
    return P;
}
// DIE GEBURT DER BÜHNE (platz7 16.12., felswand: die ungeprägte Bühne von 34eaffc312 trug die Seite von damals wortgleich — die Seite
// wuchs seither, ihre alten Zeilen stehen in keiner Quelle mehr und hielten als Hand): die Zeilen, die der Einbau beim ersten Schreiben
// der Datei setzte (der Kopf, der sie anlegte), schrieb keine Hand — eine Hand kommt erst in einem späteren Kopf. → Set der Zeilen
function buehneGeburt(datei) {
    try {
        const git = (...a) => require("child_process").execFileSync("git", a, { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }); // prettier-ignore
        const h = git("log", "--diff-filter=A", "--format=%h", "--", datei).trim().split("\n").pop();
        return new Set(h ? git("show", h + ":" + datei).replace(/\r/g, "").split("\n").map((x) => x.trim()) : []);
    } catch (e) {
        return new Set(); // die Datei hat keine Geschichte (neu im Baum): jede Zeile prüft die Quelle
    }
}
function buehneHandZeile(alt, neu, quellen, streng, geschichte, geburt = new Set()) {
    const neuZ = new Set(String(neu).split("\n").map((x) => x.trim()));
    const A = String(alt).split("\n");
    for (let i = 0; i < A.length; i++) {
        const t = A[i].trim();
        if (t.startsWith(PRAEGUNG) || neuZ.has(t) || (!streng && t.length < 16)) continue;
        if (streng && t) return { zeile: i + 1, text: t };
        if (geburt.has(t)) continue;
        // ANFANG ODER ENDE (platz7 16.12., felswand: die Vorlage `"// eine Tafel " + LEINWAND.hoch + " m hoch …"` setzt eine Zahl in
        // die ersten 20 Zeichen — die eigene Zeile des alten Einbaus hielt als Hand, der Einbau zog nie ein): eine Zeile der Vorlage mit
        // EINEM eingesetzten Wert trägt ihren Anfang oder ihr Ende (20 Zeichen) wortgleich; die Hand trägt keines von beiden
        // — und ein Wert in der Mitte (`"const { " + namen.join(", ") + " } = __k;"`): Anfang UND Ende stehen als EIN Paar der Vorlage
        const traegt = (s) => quellen.some((q) => q.includes(s) || q.includes(JSON.stringify(s).slice(1, -1)));
        const k = t.slice(0, 20), e = t.slice(-20); // prettier-ignore
        if (vorlagePaare(quellen).some(([a, b]) => t.length > a.length + b.length && t.startsWith(a) && t.endsWith(b))) continue;
        if (!traegt(k) && !traegt(e) && !(geschichte && (geschichte(k) || geschichte(e)))) return { zeile: i + 1, text: t }; // prettier-ignore
    }
    return streng ? { zeile: A.length, text: "(die Prägung brach)" } : null;
}
// DER GRIFF: `werkbank entwurf einbau <g> [--kern <datei>] [--name <NS>] [--vor <Anker>] [--gegen <ref>] [--trocken]` — EIN Ruf vom
// Entwurf bis zahlengleich im Kern. Kern und Studio rechnet `heimVon` (oder der Griff nennt --kern); ohne Heim ein leerer Wirt.
function einbau(g, o = {}) {
    const t0 = Date.now();
    const frist = t0 + 2 * BLOCK_MS;
    const seite = path.join(ORDNER, g, "index.html"); // die Seite des Entwurfs ist das Datum des Saugers, kein Quelltext des Spiels
    const aus = { g, fehler: [], schatten: [] };
    if (!fs.existsSync(seite)) return Object.assign(aus, { fehler: ["kein Entwurf " + seite] });
    const src = fs.readFileSync(seite, "utf8");
    const K = einbauKern(src);
    if (!K) return Object.assign(aus, { fehler: ["KERN-ANFANG/KERN-ENDE fehlt in " + seite] });
    let bind = {};
    try {
        bind = JSON.parse(fs.readFileSync(path.join(ORDNER, g, "bindung.json"), "utf8")).einbau || {};
    } catch (e) {
        bind = {};
    }
    const H = o.heim || heimVon(g, { kern: o.kern, name: o.name }); // das Heim ist eine Rechnung (A128), kein Hand-Feld
    const ns = o.name || H.ns;
    const kernDatei = H.kern;
    Object.assign(aus, { ns, heim: H, kern: kernDatei || "(leerer Wirt)", namen: K.namen.length, zeilen: K.kern.split("\n").length });
    const block = einbauBlock(ns, g, K.kern, K.namen, K.zustand, entwurfSha(src));
    const ziel = kernDatei ? path.join(WURZEL, kernDatei) : null;
    if (ziel && !fs.existsSync(ziel)) return Object.assign(aus, { fehler: ["kein Kern " + kernDatei] });
    const wirt = ziel ? fs.readFileSync(ziel, "utf8").replace(/\r/g, "") : "";
    const L = einbauLegen(wirt, ns, block, o.vor || (bind.grund ? bind.vor : undefined));
    aus.art = L.art;
    if (L.fehler) aus.fehler.push(L.fehler);
    // der Schatten: ein freier Name des Kerns, den der Wirt deklariert, läse im Kern etwas anderes als im Entwurf
    const wirtOhne = L.art === "Hand" ? wirt.slice(0, L.alt.von) + wirt.slice(L.alt.bis) : wirt;
    const frei = [...freieNamen(ohneText(nurCode(K.kern)))].filter((n) => !K.namen.includes(n));
    const W = wirtNamen(wirtOhne);
    aus.frei = frei;
    aus.schatten = frei.filter((n) => W.has(n));
    // der Entwurf, wie er steht, gegen den Block des Saugers, wie er im Kern steht (aus dem geschriebenen Text gelesen)
    const kb = kernBlock(src);
    const leiter = naeheLeiter(kb.text);
    const st = [...leiter.stufen].sort((a, b) => (a.wert === null ? 0 : a.wert) - (b.wert === null ? 0 : b.wert))[0];
    aus.naehe = st.etikett;
    let nahe = st.ausdruck;
    const im = L.art === "Hand" ? block : (namensraumAus(L.text, ns) || { text: "" }).text;
    try {
        const E = einbauLauf(kb.text, "({ " + K.namen.join(", ") + " })", frist);
        const S = einbauLauf(im, ns, frist);
        // die Nähe als Zahl: ein Ausdruck wie standardNaehe(54) liest einen Namen der Bühne, den der Kern nicht trägt — der Entwurf rechnet ihn
        if (st.ausdruck !== undefined && !/^[\d.]+$/.test(String(st.ausdruck).trim())) nahe = String(imBlock(E.ctx, "(" + st.ausdruck + ")", frist, "Nähe"));
        aus.beweis = einbauVergleich(E, S, K.namen, nahe, frist);
        // die Hand: der Namensraum an `--gegen <ref>` oder die Hand-Fassung ohne Marken im Wirt — Name für Name am Text, dann die Zahlen
        const handText = o.gegen ? require("child_process").execFileSync("git", ["show", o.gegen + ":" + kernDatei], { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 << 20 }).replace(/\r/g, "") : L.art === "Hand" ? wirt : null; // prettier-ignore
        if (handText) {
            const H = namensraumAus(handText, ns);
            if (!H) aus.hand = { fehler: "kein Namensraum " + ns + " in " + (o.gegen || "dem Wirt") };
            else {
                const ht = namenTexte(H.rumpf), st2 = namenTexte(K.kern); // prettier-ignore
                const gleich = K.namen.filter((n) => ht.get(n) === st2.get(n));
                aus.hand = { ort: (o.gegen || "Wirt") + ":" + kernDatei + ":" + zeileAn(handText, H.von), rumpfGleich: H.rumpf === K.kern, namenGleich: gleich.length, namenVon: K.namen.length, nurHand: [...ht.keys()].filter((n) => !st2.has(n)), anders: K.namen.filter((n) => !gleich.includes(n)) }; // prettier-ignore
                try {
                    // die Hand hat ihre eigene Frist; der Sauger rechnet nicht zweimal (seine Werte aus dem ersten Beweis)
                    const fh = Date.now() + 2 * BLOCK_MS;
                    const HL = einbauLauf(H.text, ns, fh);
                    aus.hand.beweis = einbauVergleich(einbauLauf(im, ns, fh), HL, K.namen, nahe, fh, aus.beweis.werte); // frisch: Zustand wie _n vor dem ersten Ruf
                } catch (e) {
                    aus.hand.lauf = "läuft nicht allein (" + wurfText(e) + ") — die Hand liest Namen des Wirts";
                }
            }
        }
    } catch (e) {
        aus.fehler.push("Beweis riss: " + (e.frist ? e.message : wurfText(e)));
    }
    const b = aus.beweis;
    aus.zieht = !aus.fehler.length && !aus.schatten.length && b && b.gleich === b.von && L.art !== "Hand";
    if (aus.zieht && ziel && !o.trocken && L.art !== "gleich") fs.writeFileSync(ziel, L.text);
    aus.geschrieben = !!(aus.zieht && ziel && !o.trocken && L.art !== "gleich");
    // die Bühne reist im selben Ruf: worlds/<studio>/entwurf-<g>.js, das Studio des Kerns aus derselben Rechnung (heimStudio)
    const studio = H.studio;
    // die Bühne liest die Namen des Kerns aus dem Namensraum des Spiels — auch über einer Hand-Fassung (ihr Abstand steht in HAND)
    // — und NUR über einem Kern, der steht: zog der Block nicht (mikroben 14.12.: 28 von 29), schrieb der Ruf bis dahin Bühne und Zeile
    // ENTWURF.<g> in den Kopf der Familie, `heimStehend` las die Zeile als „steht“ und das Heim kippte dorthin (phyto-wald → phyto-core)
    if ((aus.zieht || L.art === "Hand") && !aus.fehler.length && !aus.schatten.length && studio && fs.existsSync(path.join(WURZEL, studio))) {
        const B = einbauBuehne(src, K, ns, g, kernDatei);
        if (B.fehler) aus.fehler.push("Bühne: " + B.fehler);
        else {
            B.text = praegen(B.text);
            const datei = path.join(WURZEL, studio, "entwurf-" + g + ".js");
            const alt = fs.existsSync(datei) ? fs.readFileSync(datei, "utf8").replace(/\r/g, "") : null;
            aus.buehne = { datei: studio + "/entwurf-" + g + ".js", zeilen: B.zeilen, namen: B.namen, importe: B.importe, art: alt === B.text ? "gleich" : alt === null ? "neu" : "erneuert" }; // prettier-ignore
            // DIE HAND DES MACHERS BLEIBT (Koordinator 15.12.: EINBAU schrieb über den Guss von platz5 in entwurf-vulkan.js): eine
            // Zeile der alten Bühne, die weder die Vorlage (heute oder am Kopf) noch die Seite trägt, schrieb ein Macher — der Ruf hält
            const pr = alt === null || alt === B.text ? true : praegungTraegt(alt);
            const hand = pr === true ? null : buehneHandZeile(alt, B.text, buehneQuellen(src), pr === false, vorlageGeschichte, pr === null ? buehneGeburt(aus.buehne.datei) : undefined); // prettier-ignore
            if (hand) aus.fehler.push("Bühne: NERV einbauHandUeberschrieben — Hand-Code des Machers in " + aus.buehne.datei + ":" + hand.zeile + " („" + hand.text.slice(0, 80) + "“) — die Vorlage trägt die Zeile nicht, der Einbau schreibt nicht darüber; die Hand zieht in die Vorlage (" + zeileIn("scripts/lib/entwurf-saug.cjs", /^function buehneHandZeile/) + ") oder in den Kern"); // prettier-ignore
            if (!o.trocken && alt !== B.text && !hand) fs.writeFileSync(datei, B.text);
            aus.buehne.geschrieben = !o.trocken && alt !== B.text && !hand;
            // DIE ART DER WELT (A102): der Kern nennt den Entwurf in `ENTWURF` (Name → Namensraum + Bühne) — die Brücke baut daraus
            // das Rezept entwurf_<g>, `spawn_studio entwurf_<g>` setzt ihn; ohne die Zeile kennt das Spiel den Entwurf nicht
            // der Export ist der des Kerns oder — bei einem Glied einer Familie — der ihres Kopfs; dort stehen ENTWURF und der Namensraum
            const ex = exportDatei(kernDatei);
            let A = ex.text === null ? { fehler: "kein Kern " + kernDatei } : artMelden(ex.text, g, ns, aus.buehne.datei, entwurfMassVon(g));
            if (!A.fehler && ex.familie) {
                const F = familieMelden(A.text, ns, "Entwurf " + g + " — der Namensraum des Glieds " + kernDatei + " (geschrieben von `werkbank entwurf einbau`)"); // prettier-ignore
                A = F.fehler ? F : { text: F.text, art: A.art === "gleich" ? F.art : A.art };
            }
            if (A.fehler) aus.fehler.push("Art: " + A.fehler + (ex.familie ? " (" + ex.datei + ")" : ""));
            else {
                aus.art = { art: A.art, datei: ex.datei, zeile: "ENTWURF." + g + " → " + ns + " · " + aus.buehne.datei, geschrieben: !o.trocken && A.art !== "gleich" }; // prettier-ignore
                if (aus.art.geschrieben) fs.writeFileSync(path.join(WURZEL, ex.datei), A.text);
                // zieht die Bühne in ein anderes Studio, fällt die alte Datei im selben Ruf (kein Zwilling) — nur eine, die der Sauger schrieb
                const vorher = (new RegExp("\\n[ \\t]*\"?" + g.replace(/[^\w]/g, "\\$&") + "\"?: \\{[^\\r\\n]*buehne: \"([^\"]+)\"").exec(ex.text) || [])[1];
                const va = vorher && vorher !== aus.buehne.datei ? path.join(WURZEL, vorher) : null;
                if (aus.art.geschrieben && va && fs.existsSync(va) && fs.readFileSync(va, "utf8").startsWith("// DIE BÜHNE DES ENTWURFS " + g + " ")) { fs.unlinkSync(va); aus.buehne.gefallen = vorher; } // prettier-ignore
            }
        }
    }
    // DAS HEIM TRITT INS BLATT (A136): vulkan und galaxien zogen ein, ihr Heim stand nie im Buch — nur der Griff `--heim --fest` schrieb es,
    // und keiner fuhr ihn nach ihrem Einbau. Der Ruf, der die Marke in den Kern legt, legt das Heim in das Blatt des Entwurfs
    if (aus.zieht && !o.trocken && !aus.fehler.length) aus.heim = heimEintragen(g, H, "steht");
    aus.ms = Date.now() - t0;
    return aus;
}
function einbauBericht(r) {
    const z = [];
    z.push("EINBAU " + r.g + " → " + (r.kern || "?") + " " + (r.ns || "") + " · " + (r.namen || 0) + " Namen, " + (r.zeilen || 0) + " Zeilen · " + ((r.art && typeof r.art === "object" ? r.art.art : r.art) || "—") + (r.geschrieben ? " · geschrieben" : r.zieht ? " · nicht geschrieben (" + (((r.art && r.art.art) || r.art) === "gleich" ? "steht gleich" : "trocken") + ")" : "") + " · " + r.ms + " ms"); // prettier-ignore
    const b = r.beweis;
    if (b) z.push("  ZAHLENGLEICH Entwurf ↔ Kern: " + b.gleich + " von " + b.von + " Prüfungen Differenz 0 (Namen " + (b.von - b.pruef.filter((x) => /\(p/.test(x.name)).length) + ", Vertrag an Nähe " + r.naehe + ") · Funktionen wortgleich " + b.wort + " von " + b.wortVon); // prettier-ignore
    if (b) for (const x of b.pruef.filter((x) => !x.ok).slice(0, 8)) z.push("    ROT " + x.name + " — " + x.ist);
    if (b) for (const x of b.pruef.filter((x) => x.ok && /\(p/.test(x.name))) z.push("    " + x.name + " " + x.ist);
    z.push("  SCHATTEN " + r.schatten.length + (r.schatten.length ? " — der Wirt deklariert " + r.schatten.join(", ") : "") + " · freie Namen des Kerns " + ((r.frei || []).join(", ") || "keine")); // prettier-ignore
    const h = r.hand;
    if (h && h.fehler) z.push("  HAND " + h.fehler);
    else if (h) {
        z.push("  HAND " + h.ort + " · Rumpf " + (h.rumpfGleich ? "Zeichen für Zeichen gleich" : "weicht ab") + " · Namen wortgleich " + h.namenGleich + " von " + h.namenVon + (h.anders.length ? " (anders: " + h.anders.slice(0, 8).join(", ") + ")" : "") + (h.nurHand.length ? " · nur in der Hand: " + h.nurHand.slice(0, 8).join(", ") : "")); // prettier-ignore
        if (h.beweis) z.push("  HAND ↔ SAUGER zahlengleich " + h.beweis.gleich + " von " + h.beweis.von + (h.beweis.gleich < h.beweis.von ? " — " + h.beweis.pruef.filter((x) => !x.ok).slice(0, 4).map((x) => x.name + ": " + x.ist).join(" · ") : "")); // prettier-ignore
        if (h.lauf) z.push("  HAND " + h.lauf);
    }
    const bu = r.buehne;
    if (bu) z.push("  BÜHNE " + bu.datei + " · " + bu.zeilen + " Zeilen wortgleich aus der Seite, " + bu.namen + " Namen aus dem Kern, " + bu.importe + " Importe · " + bu.art + (bu.geschrieben ? " · geschrieben" : "")); // prettier-ignore
    for (const f of r.fehler) z.push("  FEHLT " + f);
    z.push("  " + (r.zieht ? "ZIEHT EIN" : "ZIEHT NICHT EIN"));
    return z.join("\n");
}
// alle Entwürfe trocken: je Entwurf sein Kern aus der Heim-Rechnung (heimVon) oder der leere Wirt → „zieht ein n von 18"
function einbauAlle() {
    const t0 = Date.now();
    const da = entwuerfe();
    const R = da.map((g) => einbau(g, { trocken: true }));
    // ehrlich getrennt: in den gerechneten Kern (heimVon) · nur der Block zahlengleich, Wirt leer (der Kern ist noch nicht benannt)
    const n = R.filter((r) => r.zieht && r.kern !== "(leerer Wirt)").length;
    const m = R.filter((r) => r.zieht && r.kern === "(leerer Wirt)").length;
    const k = R.filter((r) => r.namen).length;
    return R.map((r) => einbauBericht(r).split("\n").filter((z, i) => i === 0 || /ZAHLENGLEICH|ROT|SCHATTEN [1-9]|FEHLT|ZIEHT/.test(z)).join("\n")).join("\n") + "\nEINBAU ALLE: zieht in den benannten Kern " + n + " von " + da.length + " · Block zahlengleich im leeren Wirt " + m + " weitere · mit KERN-Block " + k + " von " + da.length + " (trocken) in " + (Date.now() - t0) + " ms"; // prettier-ignore
}

// (platz8 A159) DER ALTE WEG DER KETTE FIEL BEIM NAMEN: die sechs Stationen (Einbau · Bühne · Rezept · Studio · gesetzt · Welt —
// integriereFest, integriereWeiter/Folgt, die Tafel integriereTafel/Bericht/HalteZeile, das Gedächtnis integriereSchluessel/Erinnert/
// Landen mit `lauf` im Buch, integriereLiveWahl, das Urteil am Pixel integriereWerkImBild/NebenFoto/Ort/Ziel/Tele) — die EINE Kette ist
// scripts/lib/entwurf-kette.cjs (Aufnahme · Ergänzt · Eingewoben · Gerufen · Bild). Hier bleiben die Zeile im Baum, die Stunde der
// Sonne (`bild --entwurf`, werkbank-starte) und der Ort im Buch (der Zweig Bild der Kette)
const MITTAG = 12;
// die Zeile, an der eine Datei des Baums ein Muster trägt (gelesen, nie aus dem Kopf): `<datei>:<n>`, ohne Treffer Zeile 1
function zeileIn(rel, muster) {
    let n = 1;
    try {
        const i = fs.readFileSync(path.join(WURZEL, rel), "utf8").split("\n").findIndex((x) => muster.test(x)); // prettier-ignore
        n = i < 0 ? 1 : i + 1;
    } catch (e) {
        n = 1;
    }
    return String(rel).replace(/\\/g, "/") + ":" + n;
}
// DIE STUNDE DES FOTOS (A128, Koordinator 14.12.: „Fleck und Bild eines gesetzten Entwurfs sind eine FUNKTION der Sonne der Stunde,
// die Stunde kommt aus dem Licht des Fotos“): die Höhe der Sonne des Fotos (buehne.json `sonne.hoehe`, sonst `licht.el`) gegen die
// Bahn der Sonne der Welt (`bahn`: [[stunde, höhe in Grad], …], gerechnet von der Seite) → die Stunde am Vormittag, deren Sonne so hoch
// steht; steht die Sonne des Fotos höher als der Mittag der Welt, der Mittag; nennt das Foto keine Sonne, MITTAG (Mittag)
function integriereStunde(buehne, bahn) {
    const s = buehne && buehne.sonne, l = buehne && buehne.licht; // prettier-ignore
    const el = s && Number.isFinite(+s.hoehe) ? +s.hoehe : l && Number.isFinite(+l.el) ? +l.el : null;
    if (el == null) return { h: MITTAG, el: null, quelle: "das Foto nennt keine Sonne (buehne.json sonne/licht), Mittag" };
    const B = (Array.isArray(bahn) ? bahn : []).filter((p) => Array.isArray(p) && p[0] <= MITTAG && Number.isFinite(p[1]));
    if (!B.length) return { h: MITTAG, el, quelle: "die Welt nannte keine Bahn der Sonne, Mittag" };
    const best = B.reduce((m, p) => (Math.abs(p[1] - el) < Math.abs(m[1] - el) ? p : m), B[0]);
    return { h: +(+best[0]).toFixed(2), el, quelle: `die Sonne des Fotos ${el}° hoch — die Welt ${(+best[1]).toFixed(1)}° um ${(+best[0]).toFixed(2)} Uhr` };
}
// DIE SONNE EINES ENTWURFS (platz3 A138, platz7 A139): die Bühne des Fotos (buehne.json `sonne`/`licht`); nennt sie keine, die Sonne der
// Seite (`entwurfBuehne` → buehneZahlen.sonne, sonst sicht.licht.el) — EIN Leser für `integriere` und `bild --entwurf` → buehne-artig | null
function entwurfSonne(g, buehne, ordner = ORDNER) {
    if (buehne === undefined) buehne = (() => { try { return JSON.parse(fs.readFileSync(path.join(ordner, g, "buehne.json"), "utf8")); } catch (e) { return null; } })(); // prettier-ignore
    if (buehne && (buehne.sonne || buehne.licht)) return buehne;
    const ebS = (() => { try { const e = entwurfBuehne(g); return e && ((e.zahlen && e.zahlen.sonne && Number.isFinite(+e.zahlen.sonne.hoehe) && { hoehe: +e.zahlen.sonne.hoehe }) || (e.sicht && e.sicht.licht && Number.isFinite(+e.sicht.licht.el) && { hoehe: +e.sicht.licht.el })); } catch (e) { return null; } })(); // prettier-ignore
    return ebS ? Object.assign({}, buehne, { sonne: ebS }) : buehne;
}
// DIE BAHN DER SONNE DER WELT am Vormittag (IN DER SEITE, serialisiert): [[stunde, höhe in Grad], …] von 5 bis 12 Uhr je Viertelstunde —
// dieselbe Bahn wie Licht und Himmel (`__weltLicht.sonnenWinkel` → `_dayNightSunDirection`); `integriereStunde` liest sie
function sonneBahnSeite() {
    const r = globalThis.anazhRealm, wl = globalThis.__weltLicht; // prettier-ignore
    if (!r || !wl || typeof r._dayNightSunDirection !== "function") return { bahn: [] };
    const B = [];
    for (let h = 5; h <= 12.001; h += 0.25) { const d = r._dayNightSunDirection(wl.sonnenWinkel(h / 24)).clone().normalize(); B.push([h, +((Math.asin(Math.max(-1, Math.min(1, d.y))) * 180) / Math.PI).toFixed(2)]); } // prettier-ignore
    // (platz51 A239) der ganze Tag als Richtung je Viertelstunde — die Stunde der EINSTELLUNG (einstellungStunde) liest Höhe und Azimut
    const T = [];
    for (let h = 0; h < 24; h += 0.25) { const d = r._dayNightSunDirection(wl.sonnenWinkel(h / 24)).clone().normalize(); T.push([h, +d.x.toFixed(4), +d.y.toFixed(4), +d.z.toFixed(4)]); } // prettier-ignore
    return { bahn: B, tag: T };
}
// (platz5 A145, kette.md Glied 4) DER ZWEIG GELÄNDE-FORM DER KETTE: eine Seite, deren Welt-Block als VORKOMMEN die Gelände-Form nennt,
// hat kein Werk zum Setzen — ihr Ort ist ein Eintrag ihres Buchs. Rein: Seite → KERN + WELT → das Buch (planet-core planetVulkane am
// Anker des Planeten) → je Art der Eintrag an Land mit dem kleinsten R (der Rahmen des Bilds), in Grad wie der Satz `reise B L`.
// Band: Land 0,3–4 km über dem Meer (Siebert, Simkin & Kimberly 2010, Volcanoes of the World: Gipfel der Bogen- und Hotspot-Vulkane)
const GELAENDE_ORT = Object.freeze({ landMinKm: 0.3, landMaxKm: 4, arten: Object.freeze({ bogen: 1, hotspot: 2 }), radiusKm: 20100, fensterTage: 900, fensterRaster: 4, fensterMax: 49, aktiv: 0.9, orteJetzt: 3, stunde: 10 }); // prettier-ignore

// DER VERTRAG DER UHR (platz8 A159, Koordinator 16.12.: „der Halter gibt der Entwurf-Seite dieselben Zahlen wie der Welt … kein
// Vulkan-Sonderfall“): die Welt-Uhr (Tag, Stunde) geht in jede Größe der Seite mit der Achse `Tageszeit`, in IHRER Einheit — Tage
// (`d`: Tag + Stunde/24, vulkan weltTag), Bruchteil des Tags (`0..1 Tag`, fluss/moos stunde), Stunden (`h`); rein, ohne Seite
// (Lehre der Hülle: weltUhr = heimatStand.uhr, 1 d = 24 h). Eine Größe ohne lesbare Einheit nennt `fehlt` beim Namen
function uhrEingang(GROESSEN, tag, stunde) {
    const w = {}, fehlt = []; // prettier-ignore
    for (const q of GROESSEN || []) {
        if (!q || q.achse !== "Tageszeit" || !/^\w+$/.test(String(q.name))) continue;
        const e = String(q.einheit || "");
        if (e === "d") w[q.name] = Math.floor(Number(tag) || 0) + stunde / 24;
        else if (/^0\s*(\.\.|–|-)\s*1/.test(e) || Number(q.max) === 1) w[q.name] = stunde / 24;
        else if (e === "h" || Number(q.max) === 24) w[q.name] = stunde;
        else fehlt.push(`${q.name} (Einheit „${e}“)`);
    }
    return { w, fehlt, namen: Object.keys(w) };
}
// DIE SONNE DER SEITE ALS URSACHE (platz8 A159, Koordinator 16.12.: „die Sonne der Seite bekommt den Sonnenstand der Welt — Welt 41,6°
// gegen Seite 21° ist kein Vergleich“): die Größen mit der Achse `Sonne` in Grad (Höhe über dem Horizont) — der Griff setzt sie auf die
// Höhe der Welt-Sonne zur Stunde des Bilds; trägt keine Größe sie, rechnet die Seite ihre Sonne selbst (Breite, Tag, Stunde) und das ist
// ein Fund an ihren Ergänzer. Rein → [Name, …]
function sonneNamen(GROESSEN) {
    return (GROESSEN || []).filter((q) => q && /^sonne/i.test(String(q.achse || "")) && /°|grad/i.test(String(q.einheit || "")) && /^\w+$/.test(String(q.name))).map((q) => String(q.name)); // prettier-ignore
}
// DER NERV DER UHR: welche Zahlen des Kerns trägt die Uhr (bindung zur Stunde der Welt ↔ zwölf Stunden später: was sich ändert), und
// liest die Seite jede davon aus ihrer Adresse (die Schleife über KERN.PARAMETER mit `Q.has(q.name)` oder ein `Q.get('<name>')`)? Kommt
// eine nicht an, bricht das Paar beim Namen, statt ein Bild zu anderer Stunde neben die Welt zu legen
// DIE NAMEN DER ADRESSE (Koordinator 16.12.: „der Leser der Seiten bildet aus dem Vorkommen eine Adresse in den Namen, die DIESE Seite
// in PARAMETER nennt, Liste oder Objekt“): vulkanausbruch-b trägt eine Liste {name}, moos-b ein Objekt {name: {…}}; jede Seite liest
// die Namen ihres PARAMETER aus `location.search` in ihrer eigenen Form — EIN Leser hier, keine Zeile je Seite
function parameterNamen(KERN) {
    const P = KERN && KERN.PARAMETER;
    if (Array.isArray(P)) return P.map((q) => q && String(q.name)).filter((n) => n && /^\w+$/.test(n));
    return P && typeof P === "object" ? Object.keys(P).filter((n) => /^\w+$/.test(n)) : [];
}
// die Zahlen der Uhr kommen nur über Namen der Adresse an: bewegt die Stunde keinen Namen aus PARAMETER, nennt `nicht` die Größen
// der Uhr beim Namen (das Paar hält), statt ein Bild zu anderer Stunde neben die Welt zu legen
function uhrKommtAn(src, KERN, pBild, pGegen, uhrNamen = []) {
    const traeger = parameterNamen(KERN).filter((n) => Number.isFinite(Number(pBild[n])) && Number(pBild[n]) !== Number(pGegen[n])); // prettier-ignore
    return { traeger, nicht: traeger.length || !uhrNamen.length ? [] : uhrNamen.map((n) => `${n} (kein Name aus PARAMETER folgt der Stunde)`) }; // prettier-ignore
}
// `tagJetzt`: der Tag der Prozesse der Welt (`_weltTag`), ab dem das Fenster eines Ereignisses gesucht wird (trocken 0)
// (platz8 A159, rein) DIE POSEN DES PAARS an der Seite, in IHREN Metern (Schlot bei 0,0): die Adresse trägt den Zustand der Welt am Tag des
// Bilds (typ und jeder Name aus KERN.PARAMETER — die Seite liest sie aus `location.search`), die Posen sind die eines Spielers, nie
// 10 km weit und 4,8 km hoch (Koordinator 16.12.): „spieler“ im Abstand 2 H vom Schlot, Auge auf halber Höhe der Form, Blick zur Achse;
// „fuss“ steht auf dem Grund vor der Form (Koordinator 16.12.: „Schlot, Flanke und Fuss müssen im Bild liegen, gerechnet aus Höhe und
// Radius der Form“): der Abstand D, in dem der Schlot (Höhe H auf der Achse) und der nahe Fuß (Abstand D − R) zusammen 0,9 des Sichtfelds
// füllen — ∠Schlot + ∠Fuß = atan((H − a)/D) + atan(a/(D − R)) — und der ferne Rand des Fußes (± R quer) in der Breite liegt; der Blick
// zielt auf die Mitte beider Winkel. Band: Augenhöhe a 1,55–1,7 m (DIN 33402: Augenhöhe stehend 1,50–1,70 m), Sichtfeld senkrecht 35°
// wie die Seite, Bild 16:9
const POSE_FUSS = Object.freeze({ auge: 1.55, fov: 35, seite: 16 / 9, fuellen: 0.9 });
// die erste Pose `form` (Koordinator 16.12.): Abstand 2,5 R, Auge 0,4 H über dem eigenen Grund, Ziel auf halber Höhe, eine Richtung für beide Seiten
const POSE_FORM = Object.freeze({ abstandR: 2.5, augeH: 0.4, zielH: 0.5, richtung: 0.35 });
function fussPose(H, R, a = POSE_FUSS.auge) {
    const v = (POSE_FUSS.fov * Math.PI) / 180, voll = POSE_FUSS.fuellen * v; // prettier-ignore
    const quer = POSE_FUSS.fuellen * Math.atan(Math.tan(v / 2) * POSE_FUSS.seite); // der halbe Winkel der Breite
    const winkel = (D) => Math.atan((H - a) / D) + Math.atan(a / (D - R));
    let lo = R + a, hi = Math.max(R / Math.tan(quer), R + 1) * 1.0001; // prettier-ignore
    while (winkel(hi) > voll) hi *= 2;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (winkel(m) > voll) lo = m; else hi = m; } // prettier-ignore
    const D = Math.max(hi, R / Math.tan(quer));
    const blick = (Math.atan((H - a) / D) - Math.atan(a / (D - R))) / 2; // die Mitte zwischen Schlot und Fuß
    return { D, blick, schlot: Math.atan((H - a) / D), fuss: -Math.atan(a / (D - R)), rand: Math.atan(R / D), halb: v / 2, halbQuer: Math.atan(Math.tan(v / 2) * POSE_FUSS.seite) }; // prettier-ignore
}
function seitePosen(K, p, d) {
    if (!K || !p) return { adresse: "", posen: null, gipfel: null };
    const r3 = (x) => Math.round(Number(x) * 1000) / 1000;
    const boden = (x, z) => { try { const v = typeof K.gelaende === "function" ? K.gelaende(p, x, z) : null; const y = Array.isArray(v) ? v[0] : v; return Number.isFinite(y) ? y : 0; } catch (e) { return 0; } }; // prettier-ignore
    const H = Math.max(Number(d && d.H) || 0, 30), R = Math.max(Number(d && d.R) || 0, H); // prettier-ignore
    const yaw = POSE_FORM.richtung, sy = Math.sin(yaw), cy = Math.cos(yaw); // prettier-ignore
    // der Grund am Fuß trägt die Form; der Schlot steht H darüber oder am Gipfel, was höher liegt
    const yFuss = boden(sy * R, cy * R), hoch = Math.max(boden(0, 0), yFuss + H) - yFuss; // prettier-ignore
    const fp = fussPose(hoch, R), ya = boden(sy * fp.D, cy * fp.D) + POSE_FUSS.auge; // prettier-ignore
    // der Blick aus dem Grund, auf dem das Auge wirklich steht: die Mitte zwischen dem Winkel zum Schlot und dem zum nahen Fuß
    const blick = (Math.atan((yFuss + hoch - ya) / fp.D) + Math.atan((yFuss - ya) / (fp.D - R))) / 2;
    // DER EINE VERTRAG DER POSE (Koordinator 16.12.: „eine Pose = Abstand, Richtung, Höhe über dem EIGENEN Grund, Zielhöhe über dem Grund“):
    // jede Seite stellt Auge und Ziel über IHREN Grund — die Welt als `+N` (die Tür löst es am Boden, blick-befehl hoeheWort), die Seite
    // mit `K.gelaende`; das Ziel steht auf der Linie Achse → Auge im Abstand `zielAb` von der Achse (am Fuß R: dort ist der Grund der Fuß
    // der Form, nicht ihr Gipfel). Lauf 6: die Welt rechnete die Höhe selbst um und stellte das Auge 2002–2074 m über ihren Boden
    const vertrag = (D, ueber, zielUeber) => ({ ansicht: "ganzes", D: r3(D), richtung: yaw, ueber: r3(ueber), zielAb: r3(R), zielUeber: r3(Math.max(0.5, zielUeber)) }); // prettier-ignore
    const posen = {
        // `form` zeigt die ganze Form frei: 2,5 R vom Schlot, das Auge 0,4 H über dem eigenen Grund (über Gras und Bäumen), Ziel auf halber Höhe
        form: vertrag(POSE_FORM.abstandR * R, POSE_FORM.augeH * hoch, POSE_FORM.zielH * hoch),
        spieler: vertrag(Math.max(2 * hoch, 1.2 * R), 1.7, POSE_FORM.zielH * hoch),
        fuss: vertrag(fp.D, POSE_FUSS.auge, ya + (fp.D - R) * Math.tan(blick) - yFuss),
    };
    for (const v of Object.values(posen)) Object.assign(v, poseAufGrund(v, boden));
    const teile = [];
    if (typeof p.typ === "string" && /^\w+$/.test(p.typ)) teile.push("typ=" + p.typ);
    for (const n of parameterNamen(K)) if (Number.isFinite(Number(p[n]))) teile.push(n + "=" + r3(p[n]));
    return { adresse: teile.join("&"), posen, gipfel: r3(yFuss + hoch), form: { gipfel: r3(yFuss + hoch), fussY: r3(yFuss), R: r3(R) } };
}
// (rein) der Vertrag auf einem Grund: Auge und Ziel in den Koordinaten dessen, der `boden(x, z)` trägt, die Achse bei (ax, az)
function poseAufGrund(v, boden, ax = 0, az = 0) {
    const sy = Math.sin(v.richtung), cy = Math.cos(v.richtung), r3 = (x) => Math.round(Number(x) * 1000) / 1000; // prettier-ignore
    const ex = ax + sy * v.D, ez = az + cy * v.D, zx = ax + sy * v.zielAb, zz = az + cy * v.zielAb; // prettier-ignore
    return { auge: [ex, boden(ex, ez) + v.ueber, ez].map(r3), ziel: [zx, boden(zx, zz) + v.zielUeber, zz].map(r3) };
}
// (rein) DAS MOTIV IM BLICK der Seite: Gipfel und die beiden Fuß-Ränder quer zur Blickrichtung liegen im Rahmen (Sichtfeld fov senkrecht,
// Seitenverhältnis 16:9) — Anteil der drei Punkte im Rahmen; 1 heißt die ganze Form im Blick
function motivImBlick(pose, form, fov = POSE_FUSS.fov, seite = POSE_FUSS.seite) {
    const [ex, ey, ez] = pose.auge, [tx, ty, tz] = pose.ziel; // prettier-ignore
    const f = norm3([tx - ex, ty - ey, tz - ez]), r = norm3([f[2], 0, -f[0]]), u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]; // prettier-ignore
    const tv = Math.tan((fov * Math.PI) / 360), th = tv * seite, cy = Math.cos(pose.richtung), sy = Math.sin(pose.richtung); // prettier-ignore
    const punkte = [[0, form.gipfel, 0], [cy * form.R, form.fussY, -sy * form.R], [-cy * form.R, form.fussY, sy * form.R]];
    const im = punkte.filter(([x, y, z]) => { const d = [x - ex, y - ey, z - ez], t = dot3(d, f); return t > 0 && Math.abs(dot3(d, r) / t) <= th && Math.abs(dot3(d, u) / t) <= tv; }); // prettier-ignore
    return im.length / punkte.length;
}
// (platz51 A239, Koordinator 17.12.: „links bild.jpg, rechts der Einbau mit denselben Ursachen, Auge, Brennweite, Stunde — Pose aus
// EINSTELLUNG … das Paar beweist die Form, nicht den Entwurf“) DIE POSE DER EINSTELLUNG (rein): Auge und Ziel der Seite (samen-core
// entwurfEinstellung, Schlot bei 0,0) als Vertrag über dem EIGENEN Grund — Abstand und Richtung des Auges zur Achse, seine Höhe über
// `boden`, das Ziel in eigener Richtung und Höhe über dem Grund, das fov der Seite. Das Ziel ist eine RICHTUNG: liegt es unter dem
// Grund der Seite (ein Ziel im Kegel), rückt es auf dem Strahl des Auges vor, bis es ≥ 0,5 m über dem Grund steht — derselbe Blick,
// und die Tür der Welt liest die Höhe nur als `+N` über ihrem Grund (werkbank-blick-befehl hoehePlus)
// (platz51 A239, Koordinator 17.12. 20:51: „pose.kamera y 2843,99 = boden 457,06 + 2386,93 … es sind Meter im RAUM DES WERKS … Bilde
// Auge und Ziel mit DERSELBEN Lage ab, mit der der Lauf das Werk setzt (Anker am Schlot)“) DER ANKER AM SCHLOT: der Lauf der Welt legt
// das Feld der Seite um den Schlot (stamm/gelaende-boden.js _gelaendeFormRufen: Gitter um v.x/v.z, Höhe h − Fernfeld) — ein Punkt des
// Werks steht in der Welt bei Schlot der Welt + (y − Schlot der Seite), nie bei Grund + y. `schlot` ist der Grund der Seite bei 0,0;
// liest `boden` keine Zahl (die Seite gibt ein Float32Array, `Array.isArray` sah es nicht: Grund 0, das Auge 2 386,93 m „über dem
// Grund“), steht `fehlt` beim Namen — nie eine stille 0
function einstellungPose(e, boden) {
    const r3 = (x) => Math.round(Number(x) * 1000) / 1000;
    const [ax, ay, az] = e.auge.map(Number), [zx0, zy0, zz0] = e.ziel.map(Number), q = (s) => [ax + s * (zx0 - ax), ay + s * (zy0 - ay), az + s * (zz0 - az)]; // prettier-ignore
    const schlot = boden(0, 0), bA = boden(ax, az); // prettier-ignore
    if (!Number.isFinite(schlot) || !Number.isFinite(bA)) return { ansicht: "einstellung", fehlt: `der Grund der Seite gibt keine Zahl (Schlot ${schlot}, am Auge ${bA}) — KERN.gelaende(p, x, z)[0]` }; // prettier-ignore
    let s = 1;
    while (s > 0.02 && q(s)[1] - boden(q(s)[0], q(s)[2]) < 0.5) s -= 0.02;
    const [zx, zy, zz] = q(s);
    return { ansicht: "einstellung", D: r3(Math.hypot(ax, az)), richtung: Math.atan2(ax, az), ueber: r3(ay - bA), zielAb: r3(Math.hypot(zx, zz)), zielRichtung: Math.atan2(zx, zz), zielUeber: r3(zy - boden(zx, zz)), schlot: r3(schlot), augeAmSchlot: r3(ay - schlot), zielAmSchlot: r3(zy - schlot), fov: Number(e.fov), auge: [ax, ay, az].map(r3), ziel: [zx, zy, zz].map(r3) }; // prettier-ignore
}
// (rein) der Grund einer Seite als Zahl: KERN.gelaende(p, x, z) gibt Zahl, Array oder Float32Array — [0] ist die Höhe; NaN, wenn nichts
function grundDerSeite(K, p) {
    return (x, z) => { try { const y = typeof K.gelaende === "function" ? K.gelaende(p, x, z) : NaN; return Number(Array.isArray(y) || ArrayBuffer.isView(y) ? y[0] : y); } catch (er) { return NaN; } }; // prettier-ignore
}
// (rein, platz51 A239; Koordinator 17.12.: „die Stunde ist die der EINSTELLUNG am ABEND (17,99 h; der Griff nahm 6,5 h, Sonne 26,5°
// daneben)“) DIE UHR DER EINSTELLUNG: die Größe `stunde` der Seite in ihrer Einheit (h · 0–1 Tag) an p der EINSTELLUNG; nennt ihr Titel
// die Ortszeit „bei t = 0“, läuft die Uhr des Ereignisses `t` (s) weiter (vulkanausbruch-b: 16,597 h + 5 024 s = 17,993 h) → Stunde | null
function einstellungUhr(e, listen) {
    const p = (e && e.p) || {};
    for (const L of listen || []) {
        const q = (Array.isArray(L) ? L : []).find((x) => x && x.name === "stunde" && Number.isFinite(Number(p.stunde)));
        if (!q) continue;
        const u = String(q.einheit || ""), v = Number(p.stunde), h0 = u === "h" || Number(q.max) === 24 ? v : /^0\s*(\.\.|–|-)\s*1/.test(u) || Number(q.max) === 1 ? v * 24 : NaN; // prettier-ignore
        if (!Number.isFinite(h0)) continue;
        const t = /t\s*=\s*0/.test(String(q.titel || "")) ? Number(e.t != null ? e.t : p.t) || 0 : 0;
        return Math.round((((h0 + t / 3600) % 24) + 24) % 24 * 1000) / 1000;
    }
    return null;
}
// DIE STUNDE DER EINSTELLUNG (rein): die Richtung zur Sonne der Seite (`sonne`) gegen die Bahn der Welt über den GANZEN Tag (`tag`:
// [[stunde, x, y, z], …], sonneBahnSeite) — die Stunde, deren Sonne ihr am nächsten steht, Höhe UND Azimut (die Dämmerung des Abends ist
// nicht die des Morgens); steht sie mehr als 14° daneben (samen-core entwurfSonneHaelt, Koenderink et al. 2004), kann die Welt an Ort und
// Tag diese Sonne nicht zeigen — der Grund steht beim Namen, nie eine gestimmte Stunde
// — trägt die EINSTELLUNG ihre Uhr (`uhr`, einstellungUhr), ist sie eine SONNEN-Stunde, nicht die Uhr der Tür (Koordinator 17.12. 21:25:
// „--uhr 0.72 gab an 91.78° Ost einen HELLEN Tag … stelle die Uhr so, dass die SONNE der Welt am Ort die Höhe der EINSTELLUNG hat“): die
// Stunde der Bahn (Uhr der Tür), an der die Sonne der Welt die Höhe der Seiten-Sonne kreuzt, im selben Gang (Abend sinkt, Morgen steigt),
// zwischen zwei Vierteln linear; das Azimut dreht danach einstellungGedreht. Kreuzt sie nie (Polartag), die Viertelstunde mit der
// kleinsten Höhen-Differenz im selben Gang, der Winkel nennt den Rest.
function einstellungStunde(sonne, tag, uhr) {
    const T = (Array.isArray(tag) ? tag : []).filter((p) => Array.isArray(p) && p.length === 4 && p.every(Number.isFinite));
    if (!T.length) return { h: null, winkel: null, grund: "die Welt nannte keine Bahn der Sonne über den Tag (sonneBahnSeite)" };
    const halt = (p) => globalThis.__samenCore.entwurfSonneHaelt(sonne.map(Number), p.slice(1));
    if (uhr != null && Number.isFinite(Number(uhr))) {
        const el = (v) => (Math.asin(Math.max(-1, Math.min(1, Number(v[1]) / (Math.hypot(Number(v[0]), Number(v[1]), Number(v[2])) || 1)))) * 180) / Math.PI; // prettier-ignore
        const e0 = el(sonne), sinkt = ((Number(uhr) % 24) + 24) % 24 >= 12, n = T.length, gang = (i) => el(T[(i + 1) % n].slice(1)) < el(T[i].slice(1)) === sinkt; // prettier-ignore
        let p = null;
        for (let i = 0; i < n && !p; i++) {
            const a = T[i], b = T[(i + 1) % n], da = el(a.slice(1)) - e0, db = el(b.slice(1)) - e0;
            if (!gang(i) || da * db > 0 || da === db) continue;
            const u = da / (da - db), v = [1, 2, 3].map((j) => a[j] + (b[j] - a[j]) * u), L = Math.hypot(...v) || 1;
            p = [(a[0] + 0.25 * u) % 24, ...v.map((x) => x / L)];
        }
        const kreuzt = !!p;
        if (!p) p = T.filter((_, i) => gang(i)).reduce((m, x) => (!m || Math.abs(el(x.slice(1)) - e0) < Math.abs(el(m.slice(1)) - e0) ? x : m), null) || T[0]; // prettier-ignore
        const w = halt(p);
        return { h: Math.round(p[0] * 1000) / 1000, winkel: Math.round(w.winkel * 10) / 10, grund: w.grund, quelle: `die Höhe der Sonne der EINSTELLUNG (${Math.round(e0 * 10) / 10}°, ${sinkt ? "Abend" : "Morgen"}, Sonnen-Stunde ${Number(uhr)} h)${kreuzt ? "" : " — die Welt kreuzt diese Höhe am Ort nicht, die nächste Viertelstunde"}`, hoehe: Math.round(e0 * 100) / 100, hoeheWelt: Math.round(el(p.slice(1)) * 100) / 100, welt: p.slice(1) }; // prettier-ignore
    }
    let best = null;
    for (const p of T) { const w = halt(p); if (!best || w.winkel < best.winkel) best = { h: p[0], winkel: w.winkel, grund: w.grund, welt: p.slice(1) }; } // prettier-ignore
    return { h: best.h, winkel: Math.round(best.winkel * 10) / 10, grund: best.grund, quelle: "die Sonne der EINSTELLUNG", welt: best.welt };
}
// DIE EINSTELLUNG GEDREHT UM DAS LOT DES ANKERS (rein, platz51 A239; Koordinator 17.12. 21:19: „DREH die EINSTELLUNG um die Lotachse
// durch den Anker, bis das Azimut ihrer Sonne das der Welt-Sonne zu dieser Stunde ist (Auge und Ziel mit, der Kegel ist rund)“): die
// Stunde bleibt die Ursache, gedreht wird der Blick. Azimut atan2(x, z) wie die Pose (Auge = [sin richtung, ·, cos richtung] · D);
// Auge, Ziel und Sonne drehen um φ, die Höhen bleiben; der Rest ist der Unterschied der Sonnenhöhe gegen die Schwelle 14°
// (Koenderink et al. 2004, samen-core PAAR_SONNE_GRAD) → { pose, phi, gedrehtGrad, sonne, winkel, grund }
function einstellungGedreht(pose, sonne, welt, extra = 0) {
    const halt = (a) => globalThis.__samenCore.entwurfSonneHaelt(a, welt.map(Number));
    const az = (v) => Math.atan2(Number(v[0]), Number(v[2])), flach = (v) => Math.hypot(Number(v[0]), Number(v[2])); // prettier-ignore
    if (!pose || pose.fehlt || !Array.isArray(sonne) || !Array.isArray(welt)) return { pose, phi: 0, gedrehtGrad: 0, sonne, winkel: null, grund: "ohne Pose oder ohne Sonne kein Drehen" }; // prettier-ignore
    const phi = (flach(sonne) < 1e-6 || flach(welt) < 1e-6 ? 0 : az(welt) - az(sonne)) + (Number(extra) || 0), c = Math.cos(phi), s = Math.sin(phi); // prettier-ignore
    const dreh = (v) => (Array.isArray(v) ? [Number(v[0]) * c + Number(v[2]) * s, Number(v[1]), Number(v[2]) * c - Number(v[0]) * s] : v);
    const S2 = dreh(sonne), w = halt(S2), r1 = (x) => Math.round(x * 10) / 10, r3 = (x) => Math.round(x * 1000) / 1000; // prettier-ignore
    const g = r1(((((phi * 180) / Math.PI) % 360) + 540) % 360 - 180);
    const zr = pose.zielRichtung == null ? pose.richtung : pose.zielRichtung;
    return { pose: Object.assign({}, pose, { richtung: pose.richtung + phi, zielRichtung: zr + phi, auge: dreh(pose.auge).map(r3), ziel: dreh(pose.ziel).map(r3), gedrehtGrad: g }), phi, gedrehtGrad: g, sonne: S2.map(r3), winkel: r1(w.winkel), grund: w.grund }; // prettier-ignore
}
// DIE WEITE DER DREHUNG, in der die Sonne noch hält (rein, platz51; Koordinator 18.12. 18:06: „Sonne ≤ 14° UND Büschel in der Mitte“):
// die größte Abweichung Δ (Grad, halbe Schritte) zur Drehung φ der Sonne, für die einstellungGedreht(…, ±Δ) die Schwelle 14° trägt
// (Koenderink et al. 2004, samen-core PAAR_SONNE_GRAD) — das Vorkommen, dessen Drehung in ±Δ um φ liegt, trägt Werk UND Sonne
function einstellungDrehWeite(pose, sonne, welt) {
    const haelt = (a) => !einstellungGedreht(pose, sonne, welt, (a * Math.PI) / 180).grund && !einstellungGedreht(pose, sonne, welt, (-a * Math.PI) / 180).grund; // prettier-ignore
    if (!haelt(0)) return 0;
    let a = 0;
    while (a < 180 && haelt(a + 0.5)) a += 0.5;
    return a;
}
// DIE FLÄCHE DREHT IHREN BLICK ZUR SONNE DER WELT (rein, platz51 S11; Koordinator 17.12. 21:19: „DREH die EINSTELLUNG um die Lotachse
// durch den Anker …“; Bogen 18.12.: Fläche moos-b 54,4° daneben): die Fläche hängt an keinem Lauf, ihr Blick ist frei. Die Stunde ist die,
// an der die Sonne der Welt die HÖHE der Seiten-Sonne kreuzt (einstellungStunde mit Uhr); trägt die Seite keine Uhr, Morgen (6 h) oder
// Abend (18 h), je der kleinere Rest nach dem Drehen, dann der kleinere Dreh; das Azimut dreht einstellungGedreht. Der Rest gegen 14°
// (Koenderink et al. 2004, samen-core PAAR_SONNE_GRAD) bleibt beim Namen. Linie und Form: unverändert (ihr Blick hängt am Lauf / am Ort)
// → { St (h, winkel, grund, quelle, gedreht), EA (die gedrehte EINSTELLUNG) }
function flaecheSonneGedreht(art, E0, St0, uhr) {
    if (art !== "flaeche" || !E0 || !Array.isArray(E0.sonne) || !St0 || !Array.isArray(St0.welt)) return { St: St0, EA: E0 };
    const frei = uhr == null || !Number.isFinite(Number(uhr));
    const kand = (frei ? [6, 18].map((u) => einstellungStunde(E0.sonne, St0.tag, u)).concat([St0]) : [St0]).filter((k) => k && Array.isArray(k.welt)); // prettier-ignore
    const D = kand.map((k) => ({ k, D: einstellungGedreht(E0, E0.sonne, k.welt) })).filter((x) => Number.isFinite(x.D.winkel));
    if (!D.length) return { St: St0, EA: E0 };
    const b = D.sort((p, q) => p.D.winkel - q.D.winkel || Math.abs(p.D.gedrehtGrad) - Math.abs(q.D.gedrehtGrad))[0];
    return { St: Object.assign({}, b.k, { winkel: b.D.winkel, grund: b.D.grund, gedreht: b.D.gedrehtGrad }), EA: Object.assign({}, b.D.pose, { sonne: b.D.sonne }) }; // prettier-ignore
}
// DER BERG GLEICH GROSS IM RAHMEN (rein, platz51 A239; Koordinator 17.12. 21:36: „das Auge 1,548 m über dem GRUND DER WELT …, die Sonne
// zum Blick …, und den Berg gleich GROSS im Rahmen … skaliere den Abstand am Lot des Ankers mit dem Verhältnis der Höhen“). Die Lochkamera
// bildet eine Höhe H im Abstand D auf f·H/D ab (Hecht, Optics 2002, §5.2): gleiche Größe heißt D_Welt = D_Seite · H_Welt / H_Seite.
// H = Schlot über dem Fuß, der Fuß der tiefste Grund ZWISCHEN Schlot und Auge (was das Auge als Fuß des Bergs sieht), jede Seite aus ihrem
// eigenen Grund: `sp`/`wp` = Grund entlang des Strahls des Auges je `schritt` m ab dem Schlot (Seite / Welt, Index 0 = Schlot). Der Fuß der
// Welt hängt am neuen Abstand, darum steht D als Fixpunkt (6 Schritte). Das Auge steht `pose.ueber` über dem Grund der Welt; das Ziel hält
// den Schlot an derselben Stelle des Rahmens (dieselbe Abweichung in Gier und Neigung zwischen Blick und Schlot wie in der Seite), im
// Abstand des Schlots. Die Pose ist die gedrehte (einstellungGedreht), Auge und Ziel um den Anker → { pose, k, hSeite, hWelt, D, grund }
function einstellungImRahmen(pose, sp, wp, schritt, dFest) {
    const r3 = (x) => Math.round(Number(x) * 1000) / 1000, okL = (a) => Array.isArray(a) && a.length > 2 && a.every(Number.isFinite); // prettier-ignore
    if (!pose || pose.fehlt || !okL(sp) || !okL(wp) || !(schritt > 0)) return { pose, k: 1, grund: "ohne Pose oder ohne Grund entlang des Strahls kein Rahmen" }; // prettier-ignore
    const bei = (a, r) => { const i = Math.max(0, Math.min(a.length - 1, r / schritt)), j = Math.floor(i), u = i - j; return j + 1 < a.length ? a[j] + (a[j + 1] - a[j]) * u : a[j]; }; // prettier-ignore
    const fuss = (a, r) => Math.min(...a.slice(0, Math.max(2, Math.min(a.length, Math.ceil(r / schritt) + 1))));
    const D = Number(pose.D), hSeite = sp[0] - fuss(sp, D);
    if (!(hSeite > 1)) return { pose, k: 1, hSeite: r3(hSeite), grund: `der Berg der Seite steht ${r3(hSeite)} m über seinem Fuß — kein Maß` };
    const Dmax = (wp.length - 1) * schritt;
    let Dw = D, hWelt = 0;
    if (dFest > 0) (Dw = Math.min(Dmax, Math.max(1, dFest))), (hWelt = wp[0] - fuss(wp, Dw));
    else for (let n = 0; n < 6; n++) (hWelt = wp[0] - fuss(wp, Dw)), (Dw = Math.min(Dmax, Math.max(1, (D * hWelt) / hSeite)));
    const ri = Number(pose.richtung), E = [Math.sin(ri) * Dw, bei(wp, Dw) + Number(pose.ueber), Math.cos(ri) * Dw];
    const gier = (v) => Math.atan2(v[0], v[2]), neig = (v) => Math.atan2(v[1], Math.hypot(v[0], v[2])), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; // prettier-ignore
    const v = sub(pose.ziel.map(Number), pose.auge.map(Number)), s = sub([0, Number(pose.schlot), 0], pose.auge.map(Number)), s2 = sub([0, wp[0], 0], E); // prettier-ignore
    const g2 = gier(s2) + gier(v) - gier(s), n2 = neig(s2) + neig(v) - neig(s), L = Math.hypot(...s2);
    const Z = [E[0] + Math.sin(g2) * Math.cos(n2) * L, E[1] + Math.sin(n2) * L, E[2] + Math.cos(g2) * Math.cos(n2) * L];
    const k = Dw / D;
    return { pose: Object.assign({}, pose, { D: r3(Dw), auge: E.map(r3), ziel: Z.map(r3), ueberWelt: r3(Number(pose.ueber)), imRahmen: r3(k) }), k: r3(k), hSeite: r3(hSeite), hWelt: r3(hWelt), D: r3(Dw), grund: Dw >= Dmax ? `der Abstand stößt an das Ende des Strahls (${Dmax} m)` : null }; // prettier-ignore
}
// DER GRUND UNTEN IM RAHMEN (rein): `fein` = Grund je 1 m ab dem Auge zum Schlot (Index 0 unter dem Auge), der untere Rand des Rahmens
// neigt um `neigUnten` (rad, Neigung des Blicks minus halbes Sichtfeld). → der Abstand, in dem der untere Rand den Grund trifft, oder null
function vordergrundUnten(fein, augeY, neigUnten) {
    if (!Array.isArray(fein) || !Number.isFinite(augeY) || !Number.isFinite(neigUnten)) return null;
    const t = Math.tan(neigUnten);
    for (let i = 1; i < fein.length; i++) if (fein[i] >= augeY + t * i) return i;
    return null;
}
// DER STRAHL ÜBER DEM KRONENDACH (rein, platz51 A239; Koordinator 17.12. 23:06: „Deckung 0 auf 400 m gibt es in einem Waldland nicht —
// das Kronendach ist ein Höhenfeld = Grund + Baumhöhe der Art dort, wo die Deckung steht … der Strahl vom Auge ist frei, wenn er an jedem
// Tastpunkt über dem Kronendach liegt“). Wald heißt Kronen-Deckung ≥ 10 % (FAO, Global Forest Resources Assessment 2020, Terms and
// Definitions: „canopy cover of more than 10 percent“); seine Höhe ist die Wipfel-Höhe der höchsten der fünf Wald-Arten (`hoeheM` des
// Phänotyps, dieselbe Zahl, mit der die Krone gebaut wird: gelaende-fern `_fernJahrArten`), ein Bau BAU_HOEHE 10 m.
// `taster` = [{ d (m vor dem Auge, waagrecht), g (Grund), deck (0…1), bau }], `ziele` = [{ d (m vor dem Auge), y }] → je Ziel frei (bool);
// die letzten STRAHL_RAND m vor dem Ziel tragen sein eigener Hang (das Ziel steht 2 m über der Flanke)
const BAU_HOEHE = 10, DECK_WALD = 0.1, STRAHL_RAND = 50; // prettier-ignore
const kronenDach = (p, H) => Math.max(p.g, p.deck >= DECK_WALD ? p.g + H : -Infinity, p.bau ? p.g + BAU_HOEHE : -Infinity);
function strahlFrei(augeY, taster, ziele, H) {
    if (!Number.isFinite(augeY) || !(H >= 0)) return (ziele || []).map(() => false);
    const T = (taster || []).filter((p) => p && p.d > 0 && Number.isFinite(p.g)).map((p) => ({ d: p.d, dach: kronenDach(p, H) })); // prettier-ignore
    return (ziele || []).map((z) => {
        if (!z || !(z.d > STRAHL_RAND) || !Number.isFinite(z.y)) return false;
        for (const p of T) if (p.d < z.d - STRAHL_RAND && p.dach > augeY + ((z.y - augeY) * p.d) / z.d) return false;
        return true;
    });
}
// DIE TASTPUNKTE DES STRAHLS (rein): dicht je STRAHL_NAH m auf den ersten STRAHL_NAH_BIS m vor dem Auge (dort steht der Wald, der den Blick
// schließt), danach je STRAHL_FERN m bis STRAHL_RAND vor dem Schlot (im Abstand D) — dieselbe Folge rechnet die Welt im Auftrag
const STRAHL_NAH = 5, STRAHL_NAH_BIS = 300, STRAHL_FERN = 200; // prettier-ignore
function strahlTaster(D) {
    const aus = [];
    for (let d = STRAHL_NAH; d <= STRAHL_NAH_BIS; d += STRAHL_NAH) aus.push(d);
    for (let d = STRAHL_NAH_BIS + STRAHL_FERN; d < D - STRAHL_RAND; d += STRAHL_FERN) aus.push(d);
    return aus;
}
const STRAHL_TAST = { nah: STRAHL_NAH, nahBis: STRAHL_NAH_BIS, fern: STRAHL_FERN, rand: STRAHL_RAND };
// DER PUNKT IM RAHMEN (rein): die Lochkamera der Welt (three.js PerspectiveCamera: `fov` senkrecht in Grad, `aspekt` = B ÷ H, oben = +y) —
// liegt `p` vor dem Auge und in |ndc| ≤ 0,95 (dieselbe Grenze wie kamera-nah `drin`)? → bool
function imRahmen(auge, ziel, p, fov, aspekt) {
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; // prettier-ignore
    const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const norm = (a) => { const l = Math.hypot(...a); return l > 0 ? a.map((x) => x / l) : a; }; // prettier-ignore
    const f = norm(sub(ziel, auge)), r = norm(kreuz(f, [0, 1, 0])), u = kreuz(r, f), v = sub(p, auge), z = dot(v, f); // prettier-ignore
    if (!(z > 0)) return false;
    const t = Math.tan((Number(fov) * Math.PI) / 360);
    return Math.abs(dot(v, r) / (z * t * aspekt)) <= 0.95 && Math.abs(dot(v, u) / (z * t)) <= 0.95;
}
// DER FREIE KEGEL EINES STANDS (rein): je Punkt des Kegels (Schlot = Punkt 0, dann die Flanke abwärts) frei, wenn der Strahl über dem
// Kronendach läuft UND der Punkt im Rahmen steht → { frei (Zahl freier Punkte), oben (frei vom Schlot abwärts ohne Lücke), schlot, imRahmen }
const STRAHL_SOLL = 6;
function standStrahl(augeY, taster, ziele, H, imR) {
    const s = strahlFrei(augeY, taster, ziele, H), ok = s.map((x, j) => x && (!imR || imR[j] !== false)); // prettier-ignore
    let oben = 0;
    while (oben < ok.length && ok[oben]) oben++;
    return { frei: ok.filter(Boolean).length, oben, schlot: !!ok[0], imRahmen: imR ? imR.filter(Boolean).length : ok.length, n: ok.length, strahl: s }; // prettier-ignore
}
// DER STAND (rein): die Reihe der geprüften Stände [{ grad, f, frei, oben, unten, imBand }] in der Folge des Kameramanns (Koordinator 17.12.
// 23:06: „Schlot und die oberen 6 von 10 Flanken-Punkten frei; Reihung nach der Zahl freier Punkte, dann nach Vordergrund im unteren Viertel“) ·
// näher am Lot des Ankers und am Abstand des Rahmens. Grund beim Namen, wenn keiner das Soll trägt → { stand, n, soll, grund }
const standGut = (s) => s.unten != null && s.unten >= 3 && s.unten <= 30;
const standSoll = (s) => s.oben >= STRAHL_SOLL;
// (Koordinator 17.12. 23:22: das Dach in node ist strenger als die Welt — 0 von 1229 trugen das Soll, die Welt las an einem Stand mit 6
// von 10 den ganzen Kegel, der erste Schuss ging an +17° mit verdecktem Schlot) nach dem Soll zählt die Sonne im Band 14° (ein Stand
// außerhalb trägt ROT), dann `oben` — dasselbe Maß wie die Welt (S.kegelSichtbar: der Kegel vom Schlot abwärts bis zum ersten verdeckten
// Punkt) —, erst dann die Zahl freier Punkte
const imBand = (s) => (s.imBand === false ? 0 : 1);
function standVor(a, b) {
    const t = [
        (standSoll(b) ? 1 : 0) - (standSoll(a) ? 1 : 0),
        imBand(b) - imBand(a),
        b.oben - a.oben,
        b.frei - a.frei,
        (standGut(b) ? 1 : 0) - (standGut(a) ? 1 : 0),
        Math.abs(a.grad) - Math.abs(b.grad),
        Math.abs(a.f - 1) - Math.abs(b.f - 1),
    ].find((x) => x !== 0 && !Number.isNaN(x));
    return t || 0;
}
function einstellungStand(st) {
    const L = (st || []).filter((s) => s && Number.isFinite(s.frei));
    if (!L.length) return { stand: null, n: 0, soll: 0, grund: "kein Stand geprüft" };
    const c = einstellungReihe(L, 1)[0], soll = L.filter(standSoll).length, g = []; // prettier-ignore
    if (!standSoll(c)) g.push(`kein geprüfter Stand sieht den Schlot und die oberen ${STRAHL_SOLL} von ${c.n} Flanken-Punkten über dem Kronendach (der beste ${c.frei} frei, ${c.oben} vom Schlot abwärts)`); // prettier-ignore
    if (!L.some(standGut)) g.push("kein geprüfter Stand trägt 3–30 m Grund unten im Rahmen");
    return { stand: c, n: L.length, soll, grund: g.length ? g.join(" · ") : null };
}
// DIE REIHE DER STÄNDE (rein, platz51 A239): alle Stände in der Folge `standVor`; je Richtung des Bogens zuerst ihr bester (ein Hang, der den
// Strahl einer Richtung verdeckt, verdeckt meist alle ihre Abstände), dann die übrigen → die ersten n
function einstellungReihe(st, n = 2) {
    const alle = (st || []).filter((s) => s && Number.isFinite(s.frei)).sort(standVor), je = new Set(); // prettier-ignore
    const erste = alle.filter((s) => !je.has(s.grad) && je.add(s.grad));
    return [...erste, ...alle.filter((s) => !erste.includes(s))].slice(0, n);
}
// DIE RINGE DES BOGENS (rein; Koordinator 17.12. 23:06: „findet der Bogen ±14° keinen, weite in Ringen: Sonne neben der Seite bis 25°,
// Abstand ±35 %“): Ring 1 je 1° × je 2 % in ±14° (Sonne im Band, Koenderink 2004) × ±20 %; Ring 2 je 1° × je 5 % in ±25° × ±35 % ohne Ring 1
const STAND_RINGE = [
    { ring: 1, grad: 14, sonne: null, fakt: Array.from({ length: 21 }, (_, i) => Math.round((0.8 + i * 0.02) * 100) / 100) },
    { ring: 2, grad: 25, sonne: 25, fakt: Array.from({ length: 15 }, (_, i) => Math.round((0.65 + i * 0.05) * 100) / 100) },
];
// DIE PUNKTE DES KEGELS (rein): `wp` = Grund der Welt je `schritt` m ab dem Schlot zum Auge (Index 0 = Schlot), das Auge im Abstand D → n
// Punkte der Flanke, die dem Auge zugewandt ist, vom Schlot abwärts bis zum Fuß (tiefster Grund zwischen Schlot und Auge), je
// [r (m ab dem Schlot zum Auge), y (2 m über der Flanke)] — die Welt prüft jeden gegen ihre Tiefe (kamera-nah, jeder Zeichner zählt)
function kegelPunkte(wp, schritt, D, n = 10) {
    if (!Array.isArray(wp) || !(wp.length > 2) || !(D > schritt) || !(n > 1)) return [];
    const iD = Math.min(wp.length - 1, Math.floor(D / schritt)), top = wp[0], fuss = Math.min(...wp.slice(0, iD + 1)); // prettier-ignore
    if (!(top - fuss > 1)) return [];
    const aus = [];
    for (let j = 0; j < n; j++) {
        const y = top - ((top - fuss) * j) / (n - 1);
        let i = 0;
        while (i < iD && wp[i] > y) i++;
        const u = i > 0 && wp[i - 1] !== wp[i] ? (wp[i - 1] - y) / (wp[i - 1] - wp[i]) : 0;
        aus.push([Math.round((i > 0 ? i - 1 + u : 0) * schritt * 10) / 10, Math.round((y + 2) * 100) / 100]);
    }
    return aus;
}
// DER SICHTBARE KEGEL IM RAHMEN (rein): die Abnahme der Welt (`ziel` aus kamera-nah: `frei`, `vor` „an Punkt i …“ am ERSTEN verdeckten Punkt)
// über die Punkte [Blickziel, Kegel 1…n vom Schlot abwärts] → der Anteil des Kegels, der vom Schlot abwärts frei ist (eine untere Schranke:
// Vordergrund verdeckt von unten). Index 0 verdeckt → 0; ein verdeckter Punkt zählt vor einem ungemessenen (`frei` null) → 0…1, null ohne Zahl
function kegelSichtbar(ziel, n) {
    if (!ziel || !(n > 0)) return null;
    const m = String(ziel.vor || "").match(/^an Punkt (\d+) /);
    if (m) return Math.round((Math.min(n, Math.max(0, Number(m[1]) - 1)) / n) * 1000) / 1000;
    if (ziel.vor) return 0;
    return ziel.frei === true ? 1 : null;
}
// DER STAND, DEN DIE WELT FREI SIEHT (rein, platz51 A239; Koordinator 17.12. 22:46: „EIN Schuss am besten Stand; ein zweiter nur, wenn die
// Welt ‚Blickziel verdeckt‘ sagt“): `lesungen` in der Folge der Reihe je { kegel 0…1 (kegelSichtbar), frei } → der erste mit freiem
// Blickziel oder Kegel ≥ KEGEL_SOLL; sonst der mit dem größten sichtbaren Kegel, beim Namen
const KEGEL_SOLL = 0.8;
function standDerWelt(lesungen) {
    const L = (lesungen || []).map((x, i) => Object.assign({ i }, x)).filter((x) => Number.isFinite(x.kegel));
    if (!L.length) return { wahl: null, n: 0, grund: "die Welt las keinen Stand der Reihe" };
    const gut = L.find((x) => x.frei || x.kegel >= KEGEL_SOLL);
    if (gut) return { wahl: gut, n: L.length, grund: null };
    const wahl = L.reduce((a, b) => (b.kegel > a.kegel ? b : a));
    return { wahl, n: L.length, grund: `an keinem der ${L.length} geschossenen Stände steht der Kegel im Rahmen (Soll ≥ ${KEGEL_SOLL * 100} % vom Schlot abwärts sichtbar) — geschossen der beste, ${Math.round(wahl.kegel * 100)} %` }; // prettier-ignore
}
// DER TAG DES KLAREN ABENDS (rein, platz51 A239; Koordinator 17.12. 22:00: „die EINSTELLUNG trägt einen klaren Abend … nimm im Fenster
// des Ausbruchs die Stunde gleicher Sonnenhöhe mit der geringsten Decke“): unter den Tagen [{ tag, deckung, wort }] des Fensters (dieselbe
// Sonnen-Stunde je Tag) der mit der geringsten Deckung der Welt am Schlot; gleich bedeckt → der frühere. Band: klar heißt höchstens FEW,
// 2/8 Okta (WMO/ICAO Annex 3, METAR: FEW 1–2, SCT 3–4, BKN 5–7, OVC 8 Okta) — darüber steht der Grund beim Namen → { wahl, n, grund }
const KLAR_DECKUNG = 0.25;
function einstellungTag(tage) {
    const L = (tage || []).filter((x) => x && Number.isFinite(x.tag) && Number.isFinite(x.deckung));
    if (!L.length) return { wahl: null, n: 0, grund: "die Welt nannte für keinen Tag des Fensters ihre Decke" };
    const wahl = L.reduce((a, b) => (b.deckung < a.deckung - 1e-9 || (Math.abs(b.deckung - a.deckung) <= 1e-9 && b.tag < a.tag) ? b : a));
    return { wahl, n: L.length, grund: wahl.deckung > KLAR_DECKUNG ? `auch der klarste Tag trägt ${Math.round(wahl.deckung * 8 * 10) / 10}/8 Okta (Schwelle FEW ≤ 2/8, WMO/ICAO)` : null }; // prettier-ignore
}
// DIE PHASE DES AUSBRUCHS (rein, platz51 A239; Koordinator 17.12. 23:22: „links Paroxysmus mit Glut, Funken und großer Fahne, rechts
// ein ruhiger Berg — die Welt steht in einer ANDEREN PHASE des Ausbruchs als die EINSTELLUNG“): was das Bild des Kerns zu p.t zeigt, aus
// denselben Zahlen, die `zeichne` setzt — die stehende Säule Hsaeule · saeuleStetig · aktiv (Zeile 17), die Explosionen der letzten
// zehn Minuten 600 · (explRate + explMini) · aktiv (Zeile 4–11, saeuleLeer) und die Fontäne fontaene · aktiv. K ist der Kern (WELT.KERN)
function ausbruchPhase(K, p) {
    const d = K.derive(p), A = Number(K.aktiv(p, p.t)) || 0; // prettier-ignore
    const r = (x, n = 100) => Math.round((Number(x) || 0) * n) / n;
    const stetig = (d.saeuleStetig || 0) * A, puffe = 600 * ((d.explRate || 0) + (d.explMini || 0)) * A, font = (d.fontaene || 0) * A; // prettier-ignore
    // die Säule im Bild: über dem Krater steht in zehn Minuten eine stetige Säule oder der Kopf einer Explosion, der bis Hsaeule steigt
    // (kopfDeckel der Seite) — Höhe H · max(stetig, min(1, Puffe)); die Glut: glühende Bomben je Explosion, die Fontäne als Dauerglut
    const bildH = (d.Hsaeule || 0) * Math.max(stetig, Math.min(1, puffe));
    return { t: Math.round(Number(p.t)), aktiv: r(A), bildH: Math.round(bildH), H: Math.round(d.Hsaeule || 0), stetig: r(stetig), puffe: r(puffe, 10), fontaene: r(font), glut: r(puffe + 10 * font, 10) }; // prettier-ignore
}
// DER ABSTAND ZWEIER PHASEN (rein): |ln| des Verhältnisses der Säule im Bild plus |ln| des Verhältnisses der Glut (+1 je Seite: eine
// ruhige Glut ist kein Unendlich) — 0 heißt dasselbe Bild des Ausbruchs; Band der Zahl des Koordinators: Säule Welt ÷ Seite ≥ 0,7
// (|ln 0,7| = 0,36). Ohne Säule auf einer Seite zählt die Säule als 1 m: kein Teilen durch 0
function phaseAbstand(w, s) {
    if (!w || !s) return Infinity;
    const l = (a, b) => Math.abs(Math.log(a / b));
    return l(Math.max(1, w.bildH), Math.max(1, s.bildH)) + l(1 + w.glut, 1 + s.glut);
}
// DER ABEND DER PHASE (rein, platz51 A239; Koordinator 17.12. 23:22: „gesucht ist der Abend gleicher Sonnenhöhe, an dem die Welt der
// Seite am nächsten steht (Säulenhöhe, Glut), dann das Wetter“): unter den Tagen [{ tag, deckung, phase }] gelten die, deren Abstand
// zur Phase der Seite höchstens PHASE_TOL über dem kleinsten liegt (0,1: ≈ 10 % der Säule), unter ihnen der klarste (einstellungTag)
const PHASE_TOL = 0.1;
// DER ORT DER PHASE (rein): die Orte [{ in, R, phaseAbstand }] — die im Band (Abstand ≤ kleinster + PHASE_TOL) zuerst, darin der frühste
// Ausbruch, dann der kleinste Kegel; dahinter der Rest nach dem Abstand. Ohne Phase der Seite: nur der Ausbruch am Tag der Welt, nach
// dem Kegel (der Weg vor A239)
function ortePhase(L, mitPhase) {
    if (!mitPhase) return L.filter((o) => !(o.in > 0)).sort((a, b) => a.R - b.R);
    const ab = (o) => (Number.isFinite(o.phaseAbstand) ? o.phaseAbstand : Infinity);
    const m = Math.min(...L.map(ab)), im = (o) => (ab(o) <= m + PHASE_TOL ? 0 : 1); // prettier-ignore
    return [...L].sort((a, b) => im(a) - im(b) || (im(a) ? ab(a) - ab(b) : (a.in || 0) - (b.in || 0)) || a.R - b.R);
}
function einstellungPhaseTag(tage, seite) {
    const L = (tage || []).filter((x) => x && Number.isFinite(x.tag));
    const ab = L.map((x) => phaseAbstand(x.phase, seite)), m = Math.min(...ab); // prettier-ignore
    if (!L.length || !Number.isFinite(m)) return Object.assign(einstellungTag(L), { abstand: null, inPhase: L.length });
    const nah = L.filter((x, i) => ab[i] <= m + PHASE_TOL);
    const T = einstellungTag(nah);
    // (Koordinator 17.12. 23:50: „wenn die Phase nur einen Abend lässt, ist das Wetter keine Wahl mehr und das Rot nennt das so“) —
    // die Decke ist wolken-core `wolkeAm` (bild-himmel.js _wolkenAmOrt: Front, Feuchte, Regen, Temperatur), die Fahne zählt sie nicht
    if (T.grund && nah.length === 1) T.grund = `die Phase lässt nur 1 von ${L.length} Abenden, das Wetter ist keine Wahl — er trägt ${Math.round(T.wahl.deckung * 80) / 10}/8 Okta (Schwelle FEW ≤ 2/8, WMO/ICAO; die Decke des Wetters, ohne die Fahne)`; // prettier-ignore
    return Object.assign(T, { abstand: T.wahl ? Math.round(phaseAbstand(T.wahl.phase, seite) * 100) / 100 : null, inPhase: nah.length, n: L.length }); // prettier-ignore
}
// DER SCHLÜSSEL DES PAARS (rein, platz51 A239; Koordinator 17.12.: „ein Gedächtnis, dessen Schlüssel nicht jede Eingabe trägt, ist die
// Wand“, DENKWEISE Satz 8): das Paar bild.jpg | Welt ist ein Gedächtnis seiner Eingaben — Seite, Vertrag der EINSTELLUNG, Tür, Kopf des
// Codes der Tür, Kopf ihrer Welt, die fremden lebenden Tausche, Stunde, Skala der Szene. Fehlt eine, gibt es keinen Schlüssel: kein
// Treffer, das Paar wird geschossen — nie ein altes Bild unter neuem Namen
const PAAR_EINGABEN = ["seite", "vertrag", "tuer", "kopf", "welt", "fremd", "stunde", "skala"];
function paarSchluessel(e) {
    const o = e || {};
    const fehlt = PAAR_EINGABEN.filter((k) => o[k] == null || o[k] === "" || (typeof o[k] === "number" && !Number.isFinite(o[k])));
    const werte = PAAR_EINGABEN.map((k) => (Array.isArray(o[k]) ? [...o[k]].map(String).sort() : o[k]));
    return { schluessel: fehlt.length ? null : JSON.stringify(werte), fehlt, n: PAAR_EINGABEN.length - fehlt.length, von: PAAR_EINGABEN.length };
}
// DIE HELLIGKEIT EINES BILDS (rein): das Mittel der Luma (Rec. 709: 0,2126 R + 0,7152 G + 0,0722 B, 0–255) über jedes Pixel von
// { W, H, u8 RGBA } (abnahme-urteil pngLesen) — null ohne Bild
function lumaMittel(img) {
    if (!img || !img.u8 || !(img.W > 0) || !(img.H > 0)) return null;
    const u = img.u8, n = img.W * img.H;
    let s = 0;
    for (let i = 0; i < n; i++) s += 0.2126 * u[4 * i] + 0.7152 * u[4 * i + 1] + 0.0722 * u[4 * i + 2];
    return Math.round((s / n) * 10) / 10;
}
// DER NERV DER BELICHTUNG (rein): steht die Sonne der Welt im 14°-Band der EINSTELLUNG (Koenderink et al. 2004), zeigt die Welt dasselbe
// Licht wie die Seite — liegt ihr Bild dann unter der HÄLFTE der Luma von bild.jpg (eine Blendenstufe, ISO 2720: Faktor 2 je Stufe), ist
// das Paar nicht gleich belichtet: ROT mit beiden Zahlen, nie nachgestimmt. Außerhalb des Bands schweigt er (das Licht ist ein anderes)
function belichtungZeile(links, rechts, imBand) {
    if (!imBand || !Number.isFinite(links) || !Number.isFinite(rechts) || links <= 0) return "";
    return rechts < 0.5 * links ? `ROT Belichtung: das Welt-Bild trägt Luma ${rechts}, unter der Hälfte von bild.jpg (${links}) bei Sonne im 14°-Band — mehr als eine Blendenstufe dunkler` : ""; // prettier-ignore
}
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm3 = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }; // prettier-ignore

// die Seite als Gesetz: KERN + WELT geladen, der EINE Kern (samen-core entwurfEinKern) und die Arten über den EINEN Leser des
// Vertrags (samen-core entwurfVorkommen: Objekt oder Liste, a4a505c2f4) — null ohne Seite, `fehler` ohne Kern, Welt-Block oder Lauf
function seiteGesetz(g) {
    const seite = path.join(ORDNER, g, "index.html");
    if (!fs.existsSync(seite)) return null;
    const src = fs.readFileSync(seite, "utf8");
    const welt = weltText(src), k = kernBlock(src); // prettier-ignore
    if (!k) return { g, src, welt, fehler: "die Seite trägt keinen KERN-Block" };
    if (!welt) return { g, src, welt, fehler: "die Seite trägt keinen Welt-Block (WELT-ANFANG): keine Größe nennt eine Ursache der Welt" };
    let law;
    try {
        law = new Function(k.text + welt + "\n;return { KERN: typeof KERN === 'undefined' ? null : KERN, WELT: typeof WELT === 'undefined' ? null : WELT, EINSTELLUNG: typeof EINSTELLUNG === 'undefined' ? undefined : EINSTELLUNG };")(); // prettier-ignore
    } catch (e) {
        return { g, src, welt, fehler: `die Seite ${g} lädt nicht: ${String(e.message).split("\n")[0]}` };
    }
    require(path.join(WURZEL, "samen-core.js"));
    const E = globalThis.__samenCore.entwurfEinKern(law);
    return { g, src, welt, law, E, VV: globalThis.__samenCore.entwurfVorkommen(E.W) };
}

// (platz5 A216) DER ORT DER URSACHEN — EINE Suche für jede Art (Koordinator 16.12.: der Fluss, 54 m breit, wurde Tage an einem 2-m-Bach
// der Wüste gerichtet): die Größen der Seite mit Achse Ort/Standort sind die Ursachen ihres Bilds (`wert`); je Größe liest das Buch,
// das sie SELBST nennt (planetKlima-Feld, planetVulkane-Eintrag, flussLaeufe-Glied, die Breite des Orts) → grob der Planet im Gitter
// an Land, fein das Buch der Art am Ort (der Eintrag der Vulkane, das Glied der Läufe in der Reise-Welt) → die drei nächsten Orte mit
// Satz `reise B L`, x, z und dem Abstand je Größe; was der Planet nirgends trägt, steht beim Namen. Abstand je Größe im Band der Seite
// (min–max), über mehr als 20× logarithmisch. Band des Laufs: Parker et al. 2007 (JGR 112 F04005, 72 Kiesbett-Flüsse) B ∝ Q^0,4 —
// 54 m Breite verlangen ≈ 10³-mal den Abfluss eines 2-m-Bachs, das trägt kein Ort mit 2 mm Spende, nur ein Glied mit Einzug und Regen
// fein: so viele Reise-Welten (die nächsten im Klima) fragt der Kern nach dem Glied der Ursachen des Bilds — A250 fluss: 3 Welten
// trugen Gefälle Glied ÷ Seite 0,35 und Korn 0,075 (außer 0,5–2), 10 Welten 0,60 und 0,66 (im Band) in 5,8 s; mit dem Klima im Wert
// (Holdridge 1947) trugen 10 und 20 Welten keinen Ort mit Klima UND Güte im Band (bester 1,25/7 °C bei Güte 0,61), 30 Welten
// 48/156: tJahrC 4,01/7, Niederschlag 678/547,5 mm, Güte 0,672 in 24,6 s
const URSACHEN_ORT = Object.freeze({ raster: 4, polBis: 72, fein: 30, orte: 3, dekaden: 20 }); // prettier-ignore
const KLIMA_ALIAS = Object.freeze({ regenMm: "niederschlagMm", spendeMm: "abflussMm", hoeheM: "hoeheKm" });
const RAD_ORT = Math.PI / 180;
const gradVon = (x) => +((x * 180) / Math.PI).toFixed(2);
// (rein) der Leser einer Größe aus dem Buch, das sie nennt: {art: planet|vulkan|linie|ort|klima, lies(c)} oder null (kein Buch des Planeten)
function ursachenLeser(gr, Kl) {
    const n = gr.name, b = String(gr.buch || ""); // prettier-ignore
    const inGrad = /°/.test(String(gr.einheit || "")), breite = (rad) => (inGrad ? rad / RAD_ORT : rad); // prettier-ignore
    if (n === "g") return { art: "planet", lies: (c) => c.g };
    if (/planetVulkane/.test(b)) return { art: "vulkan", lies: (c) => (!c.v ? undefined : n === "breite" ? breite(c.v.breite) : c.v[n]) };
    if (/flussLaeufe|glied\./.test(b)) return { art: "linie", lies: (c) => (c.glied ? c.glied[n] : undefined) };
    if (n === "breite" || /planetAnker/.test(b)) return { art: "ort", lies: (c) => breite(c.b * RAD_ORT) };
    const m = /planetKlima\b\s*\.?\s*(\w+)?/.exec(b);
    const f = m && m[1] && m[1] in Kl ? m[1] : KLIMA_ALIAS[n] in Kl ? KLIMA_ALIAS[n] : n in Kl ? n : null;
    if (!f) return null;
    const skala = /×\s*1000/.test(b) || n === "hoeheM" ? 1000 : 1;
    return { art: "klima", lies: (c) => c.Kl[f] * skala };
}
// (rein) der Abstand einer Größe im Band der Seite: 0 am Soll, 1 über das ganze Band; über Dekaden in ln
function ursachenAbstand(gr, ist) {
    if (!Number.isFinite(ist)) return null;
    const a = gr.wert, lo = gr.min, hi = gr.max; // prettier-ignore
    if (lo > 0 && a > 0 && hi / lo > URSACHEN_ORT.dekaden) return Math.abs(Math.log(Math.max(ist, lo) / a)) / Math.log(hi / lo);
    return Math.abs(ist - a) / (hi - lo || 1);
}
// die Vulkane des Planeten an Land (Band GELAENDE_ORT): die EINE Kandidaten-Liste der Gelände-Form, für Ursachen-Ort und Integration
// (platz51 A239, Sekunden 171 → 60) EIN GEDÄCHTNIS je Prozess: Ursachen-Ort und Integration riefen dieselbe Scheibe und dieselbe
// Vulkan-Kappe je einmal (cpu-Profil des trockenen Laufs: planetVulkane 54,8 s in zwei gleichen Rufen); der Schlüssel trägt jede Eingabe
// (Hash und Version des Plans, Zeit der Scheibe, Anker, Radius) — wegwerfbar, nie falsch
const _planetGedaechtnis = new Map();
function scheibeDerWelt(P, eingang) {
    const plan = P.planetPlan(eingang, P.PLANET_ERDE), s = `scheibe|${plan.k}|${plan.version}|0`; // prettier-ignore
    if (!_planetGedaechtnis.has(s)) _planetGedaechtnis.set(s, { plan, S: P.planetScheibe(plan, 0) });
    return _planetGedaechtnis.get(s);
}
function vulkanKandidaten(P, plan, Sch, og) {
    const A = P.planetAnker(plan, 0, og);
    const schl = `vulkane|${plan.k}|${plan.version}|${Sch.zeitMa || 0}|${A.breite}|${A.laenge}|${GELAENDE_ORT.radiusKm}|${GELAENDE_ORT.landMinKm}|${GELAENDE_ORT.landMaxKm}`; // prettier-ignore
    if (_planetGedaechtnis.has(schl)) return _planetGedaechtnis.get(schl);
    // über Prozesse hinweg: die Liste des ganzen Planeten (radiusKm 20 100 = die halbe Runde, 30,6 s im Profil) als Datei, deren Name den
    // Schlüssel UND Größe und Zeit des Buchs planet-core.js hasht — ändert sich das Buch, gilt ein neuer Name; die Datei ist wegwerfbar
    const cr = require("crypto"), os = require("os"), st = fs.statSync(path.join(WURZEL, "planet-core.js")); // prettier-ignore
    const datei = path.join(os.tmpdir(), "anazh-vulkane-" + cr.createHash("sha1").update(`${schl}|${st.size}|${st.mtimeMs}`).digest("hex").slice(0, 16) + ".json"); // prettier-ignore
    try {
        const r = JSON.parse(fs.readFileSync(datei, "utf8"));
        if (Array.isArray(r.liste) && Array.isArray(r.land)) return _planetGedaechtnis.set(schl, r).get(schl);
    } catch (e) {
        /* kein Gedächtnis: die Funktion rechnet */
    }
    const liste = [];
    P.planetVulkane(Sch, A.breite, A.laenge, GELAENDE_ORT.radiusKm, liste);
    // AN LAND HEISST, WAS DIE REISE AN LAND NENNT (platz51 A239, OMEN 17.12.: der Bogen 9012750106 trug einen Gipfel von 0,3–4 km, die
    // Reise sagte an 13.68 103.25 „liegt Meer, 133 km vor der Küste“ und das Paar hielt am Glied Reise): derselbe Punkt wie voxel-worker
    // `planetOrtAuftrag` — die Höhe am Fuß 16 km an der auf 0,01° gerundeten Adresse des Satzes `reise B L`, Land über dem Meer der Zeit
    // (planet-core planetKuesteDerZeit, Versatz planetMeerVersatz); ein Gipfel im Meer ist eine Insel ohne Ort und wird nie gerufen
    const versatz = P.planetMeerVersatz(plan, Sch.zeitMa || 0), p = {}, r2 = (x) => (Math.round((x * 18000) / Math.PI) / 100) * (Math.PI / 180); // prettier-ignore
    const amLand = (v) => (P.planetPunkt(Sch, r2(v.breite), r2(v.laenge), 16, p), P.planetKuesteDerZeit(p.hoeheM, p.kont, versatz).land);
    const r = { liste, land: liste.filter((v) => v.hoeheKm > GELAENDE_ORT.landMinKm && v.hoeheKm < GELAENDE_ORT.landMaxKm && amLand(v)) };
    _planetGedaechtnis.set(schl, r);
    try {
        fs.writeFileSync(datei, JSON.stringify(r));
    } catch (e) {
        /* das Gedächtnis ist wegwerfbar: ohne Datei rechnet der nächste Ruf */
    }
    return r;
}
// (rein) das Klima eines Orts, wie die WELT es dort liest: planetKlima in Bogenmaß (planetRichtung wie planetPunkt) für jede Größe, und
// Jahresmittel, Niederschlag, Spende aus der EINEN Quelle der Welt — ortGesetz(reiseTeil).klimaHeute = Heimat + Δ des Planeten
// (planet-core planetOrt; gelaende-core ortWuchs liest dasselbe). Bis 18.12. las die Wahl planetKlima in GRAD: an 48/84 1,25 °C und
// 537 mm gegen die Welt 9,29 °C und 208 mm (fund 1bdfc37eea)
function klimaDerWelt(k, plan, S, og, b, l) {
    const { P, G } = k, Kl = {}; // prettier-ignore
    P.planetKlima(S, b * RAD_ORT, l * RAD_ORT, -1, Kl);
    const kh = G.ortGesetz(G.reiseTeil(P, { plan, S, og }, k.EINGANG, null, b, l).teil).klimaHeute;
    if (kh && Number.isFinite(kh.sommer) && Number.isFinite(kh.winter)) Kl.tJahrC = (kh.sommer + kh.winter) / 2;
    if (kh && Number.isFinite(kh.niederschlagMm)) Kl.niederschlagMm = kh.niederschlagMm;
    if (kh && Number.isFinite(kh.spendeMm)) Kl.abflussMm = kh.spendeMm;
    return Kl;
}
// (rein, O(1)) DER NERV DES KLIMAS DER WAHL: am gewählten Ort liest die Wahl dasselbe Jahresmittel (±0,05 °C) und denselben Niederschlag
// (±1 mm) wie die geladene Welt (lage.ort.klimaHeute). Mutante „Grad“ (48/84: 1,25 °C, 537 mm gegen 9,29 °C, 208 mm) reißt ihn
function klimaWieWelt(Kl, kh) {
    if (!Kl || !kh || !Number.isFinite(kh.sommer)) return true;
    return Math.abs(Kl.tJahrC - (kh.sommer + kh.winter) / 2) <= 0.05 && Math.abs(Kl.niederschlagMm - kh.niederschlagMm) <= 1;
}
{
    const kh = { sommer: 17.4, winter: 1.18, niederschlagMm: 207.9 };
    if (!klimaWieWelt({ tJahrC: 9.29, niederschlagMm: 207.9 }, kh) || klimaWieWelt({ tJahrC: 1.25, niederschlagMm: 536.84 }, kh))
        throw new Error("entwurf-saug.cjs: Selbsttest klimaWieWelt (Soll still an 9,29 °C / 207,9 mm, feuert an der Mutante Grad)");
}
let _ursachenGitter = null;
// das Gitter des Planeten an Land mit dem Klima der Welt je Punkt — einmal je Prozess (eine Funktion des Plans, wegwerfbar)
function ursachenGitter(k, plan, S, og) {
    if (_ursachenGitter) return _ursachenGitter;
    const { P } = k, R = URSACHEN_ORT.raster, z = []; // prettier-ignore
    for (let b = -URSACHEN_ORT.polBis; b <= URSACHEN_ORT.polBis; b += R)
        for (let l = -180; l < 180; l += R) {
            if (!(P.planetPunkt(S, b * RAD_ORT, l * RAD_ORT, 16) > 0)) continue;
            z.push({ b, l, Kl: klimaDerWelt(k, plan, S, og, b, l), g: plan.koerper.g });
        }
    return (_ursachenGitter = z);
}
function ursachenOrt(g, o = {}) {
    const t0 = Date.now();
    const s = o.seite || seiteGesetz(g);
    if (!s) return null;
    if (s.fehler) return { g, arten: [], fein: "ohne Welt", soll: [], nirgends: [s.fehler], orte: [], ms: Date.now() - t0 };
    const ORT = require("./werkbank-ort.cjs");
    const k = ORT.kerne(WURZEL), { P, G } = k; // prettier-ignore
    const { plan, S } = scheibeDerWelt(P, k.EINGANG), og = G.ortGesetz(); // prettier-ignore
    const A0 = P.planetAnker(plan, 0, og), Kl0 = klimaDerWelt(k, plan, S, og, gradVon(A0.breite), gradVon(A0.laenge)); // der Anker trägt Bogenmaß (planet-core ankerAmSchluessel) // prettier-ignore
    const GR = ((s.E.W && s.E.W.GROESSEN) || []).filter((x) => x && /^(Ort|Standort)$/.test(x.achse));
    const soll = [], nirgends = []; // prettier-ignore
    for (const gr of GR) {
        const l = Number.isFinite(gr.wert) && Number.isFinite(gr.min) && Number.isFinite(gr.max) && !gr.fund ? ursachenLeser(gr, Kl0) : null;
        if (l) soll.push(Object.assign({ gr }, l));
        else nirgends.push(gr.name + " (" + (gr.fund ? "Fund der Seite" : String(gr.buch || "ohne Buch").split(/[\s(]/).slice(0, 2).join(" ")) + ")");
    }
    const arten = s.VV.map((v) => v.art);
    if (!soll.length) return { g, arten, soll: [], nirgends: nirgends.length ? nirgends : ["keine Größe mit Achse Ort/Standort"], orte: [], ms: Date.now() - t0 };
    // der Abstand des Orts ist der der SCHWÄCHSTEN Größe (Minimax, Wald 1945: ein Ort ist so gut wie seine schlechteste Ursache —
    // dieselbe Regel wie samen-core laufSchwaechste), das Mittel der Quadrate trennt nur Gleiche (Gewicht 1e-3)
    const mass = (c) => {
        let q = 0, n = 0, max = 0; // prettier-ignore
        const je = {};
        for (const x of soll) {
            const ist = x.lies(c), d = ursachenAbstand(x.gr, ist); // prettier-ignore
            if (d == null) continue;
            je[x.gr.name] = { soll: x.gr.wert, ist: +ist.toPrecision(3), d: +d.toFixed(3) };
            (q += d * d), n++, (max = Math.max(max, d));
        }
        return { d: n ? max + 1e-3 * Math.sqrt(q / n) : Infinity, je, n };
    };
    const hat = (a) => soll.some((x) => x.art === a);
    let fein = "klima", kand; // prettier-ignore
    if (hat("vulkan")) {
        // fein die Gelände-Form: der Eintrag des Buchs (planetVulkane) an Land, die Art der Seite, mit dem Klima an seinem Ort
        const artW = ((s.E.W.GROESSEN || []).find((x) => x && x.name === "art") || {}).wert, art = GELAENDE_ORT.arten[artW]; // prettier-ignore
        fein = "vulkan";
        kand = vulkanKandidaten(P, plan, S, og)
            .land.filter((v) => !art || v.art === art)
            .map((v) => { const b = gradVon(v.breite), l = gradVon(v.laenge); return { b, l, v, Kl: klimaDerWelt(k, plan, S, og, b, l), g: plan.koerper.g }; }); // prettier-ignore
    } else {
        kand = ursachenGitter(k, plan, S, og);
        if (hat("linie")) {
            // fein der Lauf AUS DEM BILD (A250, Koordinator 18.12.: „die Ursachen kommen aus EINSTELLUNG.p, nicht aus GRÖSSEN“): die
            // Reise-Welt an den nächsten Zellen des Klimas, der Kern samen-core entwurfOrtAusUrsachen wählt je Welt das Glied der
            // Ursachen der EINSTELLUNG (Breite, Gefälle, Korn) im EINEN Fenster um die Landung — derselbe Ruf wie Paar und Foto
            fein = "linie";
            const ein = globalThis.__samenCore.entwurfEinstellung(s.law);
            let lauf;
            try {
                lauf = ein.e ? einstellungLauf(s.law.KERN, ein.e) : { fehlt: (ein.fehlt || []).join(", ") || "keine EINSTELLUNG" };
            } catch (e) {
                lauf = { fehlt: `KERN.ansicht/feld der Seite wirft: ${String(e.message).split("\n")[0]}` };
            }
            const grob = kand.map((c) => [c, mass(c).d]).sort((p, q) => p[1] - q[1]).slice(0, URSACHEN_ORT.fein); // prettier-ignore
            if (lauf.fehlt) nirgends.push(`der Lauf der EINSTELLUNG: ${lauf.fehlt}`), (kand = []);
            else {
                const welt = (c) => () => { const W = ORT.reiseWelt(k, plan, S, og, c.b, c.l, 0); return { L: W.lage, landung: W.landung }; }; // prettier-ignore
                // das Klima des Orts (die Größen der Seite, die LAUF_DER_SEITE.klima nennt, ist/soll aus planetKlima) zählt im Wert
                const klima = (c) => { const j = mass(c).je; return Object.fromEntries(LAUF_DER_SEITE.klima.filter((n) => j[n]).map((n) => [n, [j[n].ist, j[n].soll]])); }; // prettier-ignore
                // der Bewuchs des Ufers ist der der Welt (phyto forestAuwald über dem Wuchs der Lage), derselbe Kern wie Spiegel und Studio
                require("./welt-boot.cjs").kernRequire("phyto-core.js");
                const OU = entwurfOrtAusUrsachen(G, ein.e, lauf, grob.map(([c]) => ({ b: c.b, l: c.l, klima: klima(c), welt: welt(c) })));
                if (OU.halt) nirgends.push(`ORT HÄLT: ${OU.halt} (samen-core entwurfOrtAusUrsachen, LAUF_DER_SEITE.mind)`);
                if (!laufKlimaHaelt(OU)) nirgends.push(`NERV laufKlimaHaelt: gewählt ${OU.je[0].b}/${OU.je[0].l} Klima ${JSON.stringify(OU.je[0].klima.je)} außer Band 0,5–2, ein Ort der Liste trägt es (Holdridge 1947; samen-core entwurfOrtAusUrsachen)`); // prettier-ignore
                const c0 = OU.ort && grob.find(([q]) => q.b === OU.ort.b && q.l === OU.ort.l);
                const kh0 = OU.W && OU.W.L && OU.W.L.ort && OU.W.L.ort.klimaHeute;
                if (c0 && !klimaWieWelt(c0[0].Kl, kh0)) nirgends.push(`NERV klimaWieWelt: gewählt ${OU.ort.b}/${OU.ort.l} liest ${c0[0].Kl.tJahrC} °C ${c0[0].Kl.niederschlagMm} mm, die Welt ${(kh0.sommer + kh0.winter) / 2} °C ${kh0.niederschlagMm} mm (entwurf-saug klimaDerWelt)`); // prettier-ignore
                kand = [];
                const haelt = [];
                for (const j of OU.je) {
                    const c = grob.find(([q]) => q.b === j.b && q.l === j.l)[0];
                    if (!j.wahl.beste) nirgends.push(`kein Lauf über dem Spiegel in ± ${j.fenster.halb} m um die Landung bei ${c.b}/${c.l}`);
                    else if (!(j.wert >= LAUF_DER_SEITE.mind)) haelt.push(`reise ${c.b} ${c.l} hält: ${j.schwach ? j.schwach.join(" Güte ") : "kahl"} (Wert ${j.wert})`);
                    else kand.push(Object.assign({}, c, { x: j.wahl.beste.x, z: j.wahl.beste.z, wert: j.wert, bewuchs: j.ursachen.Bewuchs, wahl: Object.assign({}, j.wahl, { halb: j.fenster.halb, ort: `reise ${c.b} ${c.l}` }), fenster: j.fenster })); // prettier-ignore
                }
                // die nächsten drei, die unter der Güte der Seite halten, mit ihrer schwächsten Ursache — der Rest als Zahl
                nirgends.push(...haelt.slice(0, 3), ...(haelt.length > 3 ? [`${haelt.length - 3} weitere Orte halten unter ${LAUF_DER_SEITE.mind}`] : [])); // prettier-ignore
            }
        }
    }
    // die Ursachen des Bilds je Glied (Breite, Gefälle, Korn: ist/soll) neben den Größen des Klimas; die Folge trägt der Kern (wert)
    const bild = (w) => Object.fromEntries(Object.entries((w && w.beste && w.beste.je) || {}).filter(([, v]) => v).map(([n, v]) => [n === "breite" ? "breiteM" : n, { ist: v[0], soll: v[1] }])); // prettier-ignore
    const orte = kand
        .map((c) => [c, mass(c)])
        .sort((p, q) => (p[0].wert != null && q[0].wert != null ? q[0].wert - p[0].wert : p[1].d - q[1].d))
        .slice(0, URSACHEN_ORT.orte)
        .map(([c, m]) => Object.assign({ reise: `reise ${c.b} ${c.l}`, breite: c.b, laenge: c.l, x: c.x == null ? null : c.x, z: c.z == null ? null : c.z, abstand: +m.d.toFixed(3), je: Object.assign({}, m.je, bild(c.wahl), c.bewuchs ? { Bewuchs: { ist: c.bewuchs[0], soll: c.bewuchs[1] } } : {}) }, c.wahl ? { wert: c.wert, fenster: c.fenster } : {}, c.v ? { vulkan: c.v.id } : {})); // prettier-ignore
    // x, z eines Orts ohne Glied: die Landung der Reise-Welt, dieselbe wie `reise B L`
    for (const e of orte) if (e.x == null) { const W = ORT.reiseWelt(k, plan, S, og, e.breite, e.laenge, 0); (e.x = Math.round(W.landung.x)), (e.z = Math.round(W.landung.z)); } // prettier-ignore
    // der Ort des Paars (A250): der erste, sein Glied und sein Fenster — Paar und Foto fahren dorthin
    const erst = kand.length && orte[0] && orte[0].fenster ? kand.find((c) => c.b === orte[0].breite && c.l === orte[0].laenge) : null; // prettier-ignore
    return Object.assign({ g, arten, fein, kandidaten: kand.length, soll: soll.map((x) => x.gr.name), nirgends, orte, ms: Date.now() - t0 }, erst ? { ort: { b: erst.b, l: erst.l, x: erst.x, z: erst.z }, wahl: erst.wahl, fenster: erst.fenster } : {}); // prettier-ignore
}
// NERV ursachenOrt: trägt die Seite Ursachen, die das Buch liest, und findet die Suche keinen Ort, ist die Kette gerissen (Schwelle 1 Ort)
function ursachenOrtHaelt(r) {
    if (!r || !r.soll.length || r.orte.length) return null;
    return `NERV ursachenOrt: ${r.g} — ${r.soll.length} Ursachen (${r.soll.join(", ")}) lesbar, 0 Orte (${r.nirgends.slice(-1)[0] || "—"}) · Schwelle 1 · Täter scripts/lib/entwurf-saug.cjs ursachenOrt`; // prettier-ignore
}
// (rein) die Zeile des Orts in der Tafel: die drei Orte mit Satz und Abstand, was der Planet nirgends trägt
function ursachenZeile(r) {
    if (!r) return "";
    const je = (e) => Object.entries(e.je).map(([n, v]) => n + " " + v.ist + "/" + v.soll).join(" ");
    return "ORT " + r.g.padEnd(22) + " " + (r.orte.length ? r.orte.map((e, i) => (i + 1) + ". " + e.reise + " x/z " + e.x + "/" + e.z + " Abstand " + e.abstand + (e.wert == null ? "" : " Wert " + e.wert) + " (" + je(e) + ")").join(" · ") : "kein Ort") + (r.nirgends.length ? " · nirgends: " + r.nirgends.join(", ") : "") + " · " + r.fein + " · " + r.ms + " ms"; // prettier-ignore
}
// (A216, Koordinator 17.12.: „die Stelle des Paars ist der Lauf der Welt, dessen Ursachen der Seite entsprechen … nicht der nächste Lauf am
// Spieler“) DER LAUF DER SEITE: aus den Gliedern der Läufe der stehenden Welt (gelaende-core flussLaeufe, je Glied über dem Spiegel)
// der, dessen Breite der Breite der Seite am nächsten kommt — Güte min(b/soll, soll/b), gleich gut der nähere zum Ursprung. Rein und
// ohne Bezug nach außen: die Welt ruft dieselbe Funktion als Text (der Rufer der Linie), node am Ort aus den Ursachen (`ursachenOrt`). Band:
// Güte ≥ 0,5 (die Breite des Laufs ist mindestens die Hälfte der Seite; Leopold & Maddock 1953: Breite ∝ Abfluss^0,5, die Hälfte der
// Breite ist ein Viertel des Abflusses — darunter steht ein anderes Gewässer im Bild). Seit A246 wohnen LAUF_DER_SEITE, laufWahl,
// einstellungArtPose und einstellungLauf im Samen-Kern: Welt, Werkbank und Skelett-Studio rufen DIESELBE Funktion
// A250 der Lauf in node ist der Ort aus den Ursachen (ursachenOrt → samen-core entwurfOrtAusUrsachen); ein Lauf der Heimat fiel
const { LAUF_DER_SEITE, laufWahl, laufUrsachen, laufUrsacheHaelt, laufBreiteImBand, einstellungArtPose, einstellungLauf, entwurfOrtAusUrsachen, laufKlimaHaelt } = globalThis.__samenCore; // prettier-ignore
// (rein) die Zeile der Wahl: Soll, der Gewählte mit Breite zur Seite, die fünf Besten mit Breite, Einzug und Abstand vom Ursprung;
// trägt die Wahl die Ursachen (A250), je Glied Gefälle und Korn ist/soll und die Güte
function laufWahlZeile(w) {
    if (!w) return "LAUF DER SEITE: nicht gerechnet";
    const u = (x) => (x.je && x.je.S ? ", S " + x.je.S[0] + "/" + x.je.S[1] : "") + (x.je && x.je.D50 ? ", D50 " + x.je.D50[0] + "/" + x.je.D50[1] + " m" : "") + (x.je && x.je.S ? ", Güte " + x.guete : ""); // prettier-ignore
    const e = (x) => x.breite + " m (" + x.zuSeite + u(x) + ", A " + x.Akm2 + " km², " + x.x + "/" + x.z + ", " + x.ab + " m vom Ursprung)";
    return "LAUF DER SEITE: Soll " + w.soll + " m · " + w.glieder + " Glieder über dem Spiegel" + (w.halb ? " in ±" + w.halb + " m" : "") + " · gewählt " + (w.beste ? e(w.beste) : "keiner") + " · die " + w.liste.length + " besten: " + w.liste.map(e).join(" · ") + (w.ms != null ? " · " + w.ms + " ms" : ""); // prettier-ignore
}

function integriereGelaende(g, tagJetzt) {
    const s = seiteGesetz(g);
    if (!s || !/gelaendeform/.test(s.welt || "")) return null;
    if (s.fehler) return { g, fehler: s.fehler };
    const { src, law, E, VV } = s;
    const V = VV.find((v) => v.art === "gelaendeform");
    if (!V) return null;
    const ereignis = VV.some((v) => v.art === "ereignis") && E.K && typeof E.K.aktiv === "function";
    tagJetzt = Number(tagJetzt) || 0;
    const ein = globalThis.__samenCore.entwurfEinstellung(law); // der EINE Leser des Vertrags EINSTELLUNG (samen-core, A196)
    if (!/planetVulkane/.test(String(V.buch))) return { g, fehler: `das Buch ${V.buch} der Gelände-Form kennt der Zweig nicht (nur planet-core planetVulkane)` }; // prettier-ignore
    const P = require(path.join(WURZEL, "planet-core.js"));
    require(path.join(WURZEL, "gelaende-core.js"));
    const { plan, S: Sch } = scheibeDerWelt(P, globalThis.__samenCore.EINGANG);
    const { land: liste } = vulkanKandidaten(P, plan, Sch, globalThis.__gelaendeCore.ortGesetz());
    const Kl = {}, grad = gradVon; // prettier-ignore
    let gebunden = 0;
    const orte = [], jetzt = [], spaeter = {}; // prettier-ignore
    // (platz51 A239) DIE PHASE DER SEITE: was ihr Kern an der EINSTELLUNG zeigt (ausbruchPhase) — die Orte, die jetzt ausbrechen, stehen
    // nach dem Abstand ihrer Phase zu ihr, dann nach dem kleinsten Kegel (bis hier nur nach dem Kegel: ein ruhiger Berg neben Glut)
    let phaseSeite = null;
    try {
        phaseSeite = ereignis && ein.e ? ausbruchPhase(E.K, ein.e.p) : null;
    } catch (e) {
        phaseSeite = null;
    }
    for (const [name, art] of Object.entries(GELAENDE_ORT.arten)) {
        let best = null;
        for (const v of liste) {
            if (v.art !== art || !(v.hoeheKm > GELAENDE_ORT.landMinKm && v.hoeheKm < GELAENDE_ORT.landMaxKm)) continue;
            P.planetKlima(Sch, grad(v.breite), grad(v.laenge), -1, Kl);
            let d, pTag;
            try {
                d = E.K.derive((pTag = E.W.bindung(Object.assign({}, v, { g: plan.koerper.g, regenMm: Kl.niederschlagMm }))));
            } catch (e) {
                continue;
            }
            if (!(d && d.R > 0)) continue;
            gebunden++;
            // DAS FENSTER DES EREIGNISSES: trägt die Seite auch die Art `ereignis`, gilt ein Ort nur mit dem ersten Tag ab `tagJetzt`, an dem
            // das Gesetz der Seite ihn ausbrechen lässt (K.aktiv ≥ 0,9) — die meisten Vulkane ruhen; Horizont 900 Tage im Raster 4 Tage
            // (Siebert, Simkin & Kimberly 2010: 50–70 Ausbrüche je Jahr auf der Erde, ein Ausbruch dauert im Median ≈ 7 Wochen)
            let tag = null;
            if (ereignis) {
                for (let t = 0; t < GELAENDE_ORT.fensterTage && tag == null; t += GELAENDE_ORT.fensterRaster) {
                    let p;
                    try {
                        p = E.W.bindung(Object.assign({}, v, { g: plan.koerper.g, regenMm: Kl.niederschlagMm, weltTag: tagJetzt + t }));
                        if (E.K.aktiv(p, p.t) >= GELAENDE_ORT.aktiv) (tag = t), (pTag = p);
                    } catch (e) {
                        break;
                    }
                }
                if (tag == null) continue;
            }
            // (platz51 A239) DAS FENSTER DES AUSBRUCHS: ab `tag` Tag für Tag, solange das Gesetz der Seite ihn ausbrechen lässt (K.aktiv ≥ 0,9),
            // höchstens `fensterMax` Tage (Siebert, Simkin & Kimberly 2010: ein Ausbruch dauert im Median ≈ 7 Wochen) — der Griff wählt darin
            // den Tag mit der geringsten Decke (einstellungTag)
            const e = { name, art, id: v.id, breite: grad(v.breite), laenge: grad(v.laenge), R: Math.round(d.R), H: Math.round(d.H || 0), in: tag, bis: tag, tag: tag == null ? null : Math.round((tagJetzt + tag) * 10) / 10 }; // prettier-ignore
            // die Seite zur Stunde des Bilds der Welt (der Akt springt `in` ganze Tage und stellt die Stunde): dieselbe Uhr, dieselben Zahlen
            const roh = Object.assign({}, v, { g: plan.koerper.g, regenMm: Kl.niederschlagMm }), tagBild = tagJetzt + (tag || 0); // prettier-ignore
            const uhr = uhrEingang(E.W.GROESSEN, tagBild, GELAENDE_ORT.stunde);
            const pBild = E.W.bindung(Object.assign({}, roh, uhr.w)), pGegen = E.W.bindung(Object.assign({}, roh, uhrEingang(E.W.GROESSEN, tagBild, (GELAENDE_ORT.stunde + 12) % 24).w)); // prettier-ignore
            const an = uhrKommtAn(src, law.KERN, pBild, pGegen, uhr.namen);
            e.uhr = { stunde: GELAENDE_ORT.stunde, eingang: uhr.w, traeger: an.traeger, nicht: an.nicht.concat(uhr.fehlt), keine: !uhr.namen.length }; // prettier-ignore
            if (phaseSeite) (e.phase = ausbruchPhase(E.K, pBild)), (e.phaseAbstand = Math.round(phaseAbstand(e.phase, phaseSeite) * 100) / 100); // prettier-ignore
            Object.assign(e, seitePosen(law.KERN, pBild, d));
            // (platz51 A239) DAS PAAR IST DIE EINSTELLUNG: links bild.jpg, rechts die Welt aus dem Auge der Seite über ihrem eigenen Grund
            // (K.gelaende mit den Ursachen der EINSTELLUNG) — ohne Vertrag keine Pose, der Grund steht in `einstellung.fehlt`
            e.posen = ein.e ? { einstellung: einstellungPose(ein.e, grundDerSeite(law.KERN, ein.e.p)) } : null; // prettier-ignore
            e.roh = roh;
            // DER BEWEIS EINES EREIGNISSES IST SEIN TAG (A159, 16.12.; Koordinator: „Form gezeichnet und Ereignis aktiv, an Ort und Tag, wo es
            // läuft“): mit Ereignis zählen die Orte, die am Tag der Welt ausbrechen (je Art beliebig viele, zusammen die `orteJetzt` kleinsten
            // Kegel); wer erst später ausbricht, ruht und wird beim Namen genannt, nie gerufen. Ohne Ereignis je Art der kleinste Kegel
            // (platz51 A239, Koordinator 17.12. 23:22: „wähle nach der PHASE“) — mit der Phase der Seite ist jeder Ort im Horizont ein Kandidat:
            // ein späterer wird gerufen, wenn nur er der Phase der Seite nahe steht (der Akt springt die Welt-Uhr um `in` Tage, uhrHin)
            if (ereignis && tag > 0 && !phaseSeite) {
                if (!spaeter[name] || tag < spaeter[name].in) spaeter[name] = e;
                continue;
            }
            if (ereignis && tag > 0 && (!spaeter[name] || tag < spaeter[name].in)) spaeter[name] = e;
            if (ereignis) jetzt.push(e);
            else if (!best || d.R < best.R) best = e;
        }
        if (best) orte.push(best);
    }
    if (ereignis) orte.push(...ortePhase(jetzt, !!phaseSeite).slice(0, GELAENDE_ORT.orteJetzt));
    // das Fenster rechnet nur, wer gerufen wird: ab `in` Tag für Tag, solange K.aktiv ≥ 0,9 (vorher je gebundenem Vulkan: +11 s im Lauf)
    if (ereignis)
        for (const o of orte)
            for (let t = o.in + 1; t < o.in + GELAENDE_ORT.fensterMax; t++) {
                try {
                    const p = E.W.bindung(Object.assign({}, o.roh, { weltTag: tagJetzt + t }));
                    if (!(E.K.aktiv(p, p.t) >= GELAENDE_ORT.aktiv)) break;
                } catch (e) {
                    break;
                }
                o.bis = t;
            }
    const spaetNamen = Object.values(spaeter).filter((s) => !orte.some((o) => o.name === s.name));
    // (platz51 A239) die Orte der Ursachen rechnet erst, wer sie liest: ≈ 20 s des Planeten-Gitters standen vor dem ersten Ort der Reise
    let ur;
    // DIE URSACHEN DER WELT ZUR STUNDE DER EINSTELLUNG (platz51 A239): derselbe Eintrag, derselbe Tag, die Stunde des Paars → p und
    // `aktiv` der Welt neben t und `aktiv` der Seite — trägt die Welt den Ausbruch nicht, steht es beim Namen, nie ein gestimmtes t
    const zurStunde = (o, h) => { const p = E.W.bindung(Object.assign({}, o.roh, uhrEingang(E.W.GROESSEN, tagJetzt + (o.in || 0), h).w)); const a = (q) => (ereignis ? Math.round(E.K.aktiv(q, q.t) * 100) / 100 : null); return { p, t: Math.round(Number(p.t)), aktiv: a(p), phase: ereignis ? ausbruchPhase(E.K, p) : null, seite: ein.e ? { t: Math.round(Number(ein.e.p.t)), aktiv: a(ein.e.p), phase: ereignis ? ausbruchPhase(E.K, ein.e.p) : null } : null }; }; // prettier-ignore
    return { g, buch: String(V.buch), eintraege: liste.length, gebunden, orte, ereignis, tagJetzt, spaeter: spaetNamen, rKm: Sch.R, einstellung: { e: ein.e, quelle: ein.quelle, fehlt: ein.fehlt, abstand: ein.abstand, grund: ein.e && law.KERN ? grundDerSeite(law.KERN, ein.e.p) : null, uhr: ein.e ? einstellungUhr(ein.e, [law.KERN && law.KERN.PARAMETER, E.W.GROESSEN]) : null, jahr: ein.e ? require("./fahrt.cjs").jahrDerSeite(ein.e, law.KERN && law.KERN.PARAMETER, E.W.GROESSEN) : null }, zurStunde, phaseSeite, get ursachen() { return ur || (ur = ursachenOrt(g, { seite: s })); } }; // prettier-ignore
}

// (platz8 A159, Koordinator 16.12.: „jede Art nennt ihren Ort — kein Sonderfall je Entwurf: der Rufer einer Art kennt seine Orte“)
// DER ZWEIG DER ART: Fläche und Linie stehen in der Welt, wo der Spieler steht (ihr Rufer rechnet sie im Fenster ums Auge) — der Griff
// reist nicht, er fragt den Rufer (Fläche: die nächste tragende Zelle, studio-bruecke _entwurfBelagSuche; Linie: der Punkt der Bahn in
// der Mitte des Fensters, wasser-hydro _linieWerkTakt). Die Pose ist die EINSTELLUNG der Seite (einstellungArtPose), keine Pose der Art
const ARTEN_MIT_ORT = Object.freeze(["flaeche", "linie"]);
// (rein) die Arten einer Seite, die ihren Ort selbst nennen, mit EINSTELLUNG und Uhr der Seite → null | { fehler } | { art, buch, … }
function integriereArt(g, tagJetzt) {
    const s = seiteGesetz(g);
    if (!s || !s.welt || /KERN-Block/.test(s.fehler || "")) return null;
    if (s.fehler) return { g, fehler: s.fehler };
    const { src, law, E } = s;
    const V = s.VV.find((v) => ARTEN_MIT_ORT.includes(v.art));
    if (!V) return null;
    // die Uhr der Seite zur Stunde des Bilds: welche Zahl des Kerns trägt sie, liest die Seite sie aus ihrer Adresse
    const uhr = uhrEingang(E.W.GROESSEN, Number(tagJetzt) || 0, GELAENDE_ORT.stunde);
    let an;
    try {
        an = uhrKommtAn(src, law.KERN, E.W.bindung(Object.assign({}, uhr.w)), E.W.bindung(Object.assign({}, uhrEingang(E.W.GROESSEN, Number(tagJetzt) || 0, (GELAENDE_ORT.stunde + 12) % 24).w)), uhr.namen); // prettier-ignore
    } catch (e) {
        an = { traeger: [], nicht: [`bindung der Seite wirft: ${String(e.message).split("\n")[0]}`] };
    }
    const r3 = (x) => Math.round(Number(x) * 1000) / 1000;
    const adresse = Object.entries(uhr.w).map(([n, v]) => n + "=" + r3(v)).join("&"); // prettier-ignore
    const ein = (({ e, quelle, fehlt, abstand }) => ({ e, quelle, fehlt, abstand }))(globalThis.__samenCore.entwurfEinstellung(law));
    ein.uhr = ein.e ? einstellungUhr(ein.e, [law.KERN && law.KERN.PARAMETER, E.W.GROESSEN]) : null;
    ein.jahr = ein.e ? require("./fahrt.cjs").jahrDerSeite(ein.e, law.KERN && law.KERN.PARAMETER, E.W.GROESSEN) : null; // die Zeit im Paar: der Jahres-Bruchteil der Seite (fahrt.cjs)
    if (V.art === "linie" && ein.e) {
        try {
            ein.lauf = einstellungLauf(law.KERN, ein.e);
        } catch (e) {
            ein.lauf = { fehlt: `KERN.ansicht/feld der Seite wirft: ${String(e.message).split("\n")[0]}` };
        }
        ein.grund = grundDesLaufs(law.KERN, ein.e);
    }
    return { g, art: V.art, buch: String(V.buch || ""), einstellung: ein, adresse, sonne: sonneNamen(E.W.GROESSEN), uhr: { stunde: GELAENDE_ORT.stunde, eingang: uhr.w, traeger: an.traeger, nicht: an.nicht.concat(uhr.fehlt), keine: !uhr.namen.length }, ursachen: ursachenOrt(g, { seite: s }) }; // prettier-ignore
}
// (rein; platz51 A239, Koordinator 18.12.: „der Vordergrund der Welt gegen den Vordergrund der SEITE an derselben Einstellung“)
// DER GRUND DER SEITE IM RAHMEN DER EINSTELLUNG (Linie): die gepinnte EINSTELLUNG liegt starr auf der Ansicht des Gesetzes
// (samen-core einstellungLauf: Drehung um das Auge, Versatz Auge → Auge); ein Punkt (x, z) der EINSTELLUNG geht zurück in den
// Rahmen des Kerns und liest dort KERN.feld — der Boden, in der Höhe der EINSTELLUNG (Versatz Auge-Höhe Seite ↔ Ansicht)
// K { ansicht, feld } · e { p, auge, ziel } → (x, z) => Höhe | null (ohne Ansicht)
function grundDesLaufs(K, e) {
    if (!K || typeof K.ansicht !== "function" || typeof K.feld !== "function" || !e || !e.p || !e.auge || !e.ziel) return null; // prettier-ignore
    let A;
    try {
        A = K.ansicht(e.p, "Einstellung");
    } catch (x) {
        return null;
    }
    if (!A || !A.auge || !A.ziel) return null;
    const th = Math.atan2(e.ziel[2] - e.auge[2], e.ziel[0] - e.auge[0]) - Math.atan2(A.ziel[2] - A.auge[2], A.ziel[0] - A.auge[0]); // prettier-ignore
    const co = Math.cos(-th), si = Math.sin(-th), dy = Number(e.auge[1]) - Number(A.auge[1]); // prettier-ignore
    return (x, z) => {
        const u = x - e.auge[0], v = z - e.auge[2]; // prettier-ignore
        const f = K.feld(e.p, A.auge[0] + co * u - si * v, A.auge[2] + si * u + co * v);
        return f && Number.isFinite(f.hoehe) ? f.hoehe + dy : null;
    };
}
// (rein; platz51 A239, Koordinator 17.12.: „EIN Weg für jede Senke — links bild.jpg selbst, rechts die Welt an entwurfEinstellung“)
// DIE EINSTELLUNG AM ORT DES RUFERS: das Ziel der Seite steht auf dem Ort, den die Welt nennt (Fläche die tragende Zelle, Linie der
// Spiegel der Bahn), das Auge im selben Abstand und derselben Richtung wie auf der Seite; Höhen über dem Nullpunkt der Seite liegen
// über der Höhe des Orts (absolut — „+N“ über dem Grund lag am Ufer unter dem Spiegel, platz8 A159). Gedreht wird nichts: der Blick
// gegen den Lauf der Welt steht als Zahl in der Zeile (`gegenLauf`, Grad)
// e { auge, ziel, fov } · ort { x, y, z [, tx, tz, breite] } [· lauf aus einstellungLauf] → { welt: { px, py, pz, lx, ly, lz }, ueber, D, gegenLauf }
// MIT `lauf` (die Linie, Koordinator 17.12.: „Auge UND Ziel gehen durch DIESELBE Abbildung Werk → Welt“ — bis hier stand py 1,1 m
// absolut neben ly 31 m am Lauf, das Auge unter dem Boden, 46° zum Lauf): Scheitel → Punkt der Bahn, Tangente → Lauf der Welt,
// quer im Wasser ∝ Breite (Ufer → Ufer), an Land Meter ab dem Ufer; das Auge über dem Boden der Welt (flaecheAuge), das Ziel über
// ihrem Spiegel — dieselbe Lesart wie der Einbau der Linie (fluss bauLinie: das Werk folgt der Bahn der Welt, Höhe aus ihrem Grund)
// (seit A246 im Samen-Kern: einstellungArtPose) — (rein; platz51 A239) DER RAHMEN DES LAUFS DER EINSTELLUNG: das Gesetz der Seite nennt den Lauf ihres Bilds (KERN.ansicht
// „Einstellung“: Scheitel, Tangente — fluss: knien am Gleithang, Auge 0,85 m über dem Boden, Ziel über dem Spiegel). Die gepinnte
// EINSTELLUNG stammt aus einem früheren Kern; sie liegt starr auf der Ansicht des Gesetzes (Drehung und Versatz von Auge → Ziel),
// so trägt sie Scheitel und Tangente mit. Ausgabe in Metern des Laufs: (s längs stromab, n quer, links +), die Ufer am Scheitel
// je Seite (trocken, sobald Boden > Spiegel + 0,02 m — dieselbe Suche wie das Gesetz), Auge über Boden, Ziel über Spiegel
// → { auge: [s, n], ziel: [s, n], ufer: [links, rechts], ueberBoden, ueberSpiegel, drehung, rest } | { fehlt } — seit A246 im Samen-Kern

// DER GRUND AM ORT (platz8 A159, Koordinator 16.12.: „heute fand ich beide von Hand mit fünf Rufen; ein Griff, der den Grund nennt,
// spart sie“): aus dem, was der Ruf nach der Reise ohnehin zurückgibt (Stand, Form x/z in m vom Ort, Ort der Reise-Welt in Grad wie
// werkbank-ort `ortTeil`), nennt EINE reine Funktion die zwei Gründe, an denen ein Ort fällt — die Welt ruft die Form nicht, oder das
// Werk steht nicht am Buch. Schwelle: das Buch nennt den Ort auf 0,01° (1° = 111,2 km → 1,1 km je Achse), also max(1,5 km, R der Form)
// → { grund: null | Text, km: Abstand Buch ↔ Schlot | null }
function integriereGrund(o, nach, rKm) {
    if (!nach || nach.fehler) return { grund: `die Welt ruft die Form am Ort nicht — ${nach ? String(nach.fehler).split("\n")[0] : "kein Ruf"}`, km: null }; // prettier-ignore
    if (!Number.isFinite(nach.fx)) return { grund: `die Welt ruft die Form am Ort nicht — Stand „${String(nach.stand).split(" · ")[0]}“ (Täter der Rufer stamm/gelaende-boden.js _gelaendeFormRufen oder das Gesetz der Reise-Welt)`, km: null }; // prettier-ignore
    if (!Array.isArray(nach.ort) || !(rKm > 0)) return { grund: null, km: null };
    const RAD = Math.PI / 180, b0 = nach.ort[0], dl = ((((o.laenge - nach.ort[1]) % 360) + 540) % 360) - 180; // prettier-ignore
    const xB = rKm * 1000 * Math.cos(b0 * RAD) * dl * RAD, zB = -rKm * 1000 * (o.breite - b0) * RAD; // prettier-ignore
    const km = Math.round(Math.hypot(nach.fx - xB, nach.fz - zB) / 100) / 10, schwelle = Math.max(1.5, (Number(o.R) || 0) / 1000); // prettier-ignore
    if (km <= schwelle) return { grund: null, km };
    return { grund: `das Werk steht nicht am Buch — Abstand Buch ↔ Schlot ${km} km über ${schwelle} km (Buch ${o.breite} ${o.laenge}, Ort der Welt ${b0} ${nach.ort[1]}; Täter planet-core planetVulkanDesOrts oder die Reise)`, km }; // prettier-ignore
}

function selbsttest() {
    const roh = [
        "<html><title>probe</title><script>",
        "// KERN-ANFANG",
        "const PARAMETER = [{ name: 'r', bereich: [1, 3], wert: 2, quelle: 'Probe' }, { name: 'saat', bereich: [0, 9], wert: 4 }];",
        "function derive(p) { return { d: p.r * 2 }; }",
        "function hoehe(p) { return p.r * 2; }",
        "function build(p, naehe) {",
        "  const n = Math.max(1, Math.round(64 * naehe));",
        "  const indices = new Uint32Array(n * 3);",
        "  const z = Math.random();",
        "  return { stamm: { positions: new Float32Array(9), indices, matrices: new Float32Array(32) } };",
        "}",
        "function lehren(p) { return [{ name: 'a', ok: true }, { name: 'b', ok: true }, { name: 'c', ok: false }]; }",
        "// KERN-ENDE",
        "const renderer = new THREE.WebGLRenderer(); renderer.toneMappingExposure = 1.2;",
        "function zeichne() { requestAnimationFrame(zeichne); }",
        "</script></html>",
    ].join("\n");
    const fall = [];
    const pruef = (name, ok, ist) => fall.push({ name, ok: !!ok, ist });
    const blk = kernBlock(roh);
    pruef("Block gefunden ab Z.2", blk && blk.zeile === 2, blk && blk.zeile);
    // die gemessene Matrix (A147): r formt d, saat ist tot; der KERN-Objekt-Block mit feld(d, x, z, out) trägt einen Kanal
    const MX = matrixMessen(blk);
    const standVon = (M, n) => (M.ursachen.find((z) => z.name === n) || {}).stand;
    // saat bewegt derive und feld nicht, und build zieht freien Zufall — der Bau urteilt nicht, also heißt saat „nicht gemessen“, nie falsch tot
    pruef("Matrix: r formt, saat nicht gemessen (build unbesät)", standVon(MX, "r") === "formt" && standVon(MX, "saat") === "nicht gemessen", standVon(MX, "r") + "/" + standVon(MX, "saat")); // prettier-ignore
    const MK = matrixMessen(kernBlock("// KERN-ANFANG\nconst KERN = { PARAMETER: [{ name: 'k', bereich: [0, 1], wert: 0.5 }], derive(p) { return { h: 1 }; }, feld(d, x, z, o) { if (!d || d.h !== 1) throw new Error('p statt d'); o[0] = x * 0 + 0.5; return o; } };\n// KERN-ENDE")); // prettier-ignore
    pruef("Matrix: KERN-Objekt, feld(d, …) gerufen, k tot", MK.kanaele === MATRIX.kanaele && !MK.fehler.length && standVon(MK, "k") === "tot", MK.kanaele + "/" + MK.fehler.join("|"));
    pruef("Nerv matrix: trägt ohne Zahl feuert", !!matrixHaelt(MX, [{ achse: "Saat", zustand: "trägt", zahl: 0 }], "probe"), "still");
    pruef("Nerv matrix: still ohne Bruch", matrixHaelt(MX, [{ achse: "Saat", zustand: "trägt", zahl: 1 }, { achse: "Ort", zustand: "Zwilling", ort: "a.js:3" }], "probe") === null, "feuert"); // prettier-ignore
    const B = saugBlock(blk);
    pruef("lehren 2 von 3", B.lehren && B.lehren.n === 2 && B.lehren.m === 3, B.lehren && B.lehren.n + "/" + B.lehren.m);
    pruef("Dreiecke fallen mit der Nähe (128 → 38 → 6)", B.bau && B.bau[0].dreiecke === 128 && B.bau[2].dreiecke === 6, B.bau && B.bau.map((b) => b.dreiecke).join(","));
    pruef("unbesäter Zufall in Z.9", B.zufall.join() === "9", B.zufall.join());
    const q = saugQuelltext(roh);
    pruef("Funktionen 5, rein 3 (build: Math.random, zeichne: requestAnimationFrame)", q.funktionen === 5 && q.rein === 3, q.funktionen + "/" + q.rein);
    pruef("Renderer three WebGL", q.renderer && q.renderer.art === "three WebGL", q.renderer && q.renderer.art);
    const L = luecken(q, B);
    pruef("10 Leser, jeder mit Datei:Zeile", L.length === 10 && L.every((l) => /:\d+$/.test(l.leser)), L.filter((l) => !/:\d+$/.test(l.leser)).map((l) => l.leser).join(" | "));
    pruef("Nähe passt", L.find((l) => l.feld === "Nähe").zustand === "passt", L.find((l) => l.feld === "Nähe").zustand);
    // die gereihte Liste in den Formen der Entwürfe (zerfall · sprache · dichte · aufzug); die Mutante „kopf-blind“ liest nur `## …`
    const rz = {
        zerfall: "**2 · Gesetze nach Bildanteil**\n\n1. `derive`/`leibPunkt`: die Lage\n2. `faul` — der Zerfall\n3. `knochen` · Knochen\n\n**3 · Formen**\n- `x` nicht",
        sprache: "**2. Gesetze**\n1. **Selbstschwingung** — `synth`\n2. **Bernoulli** — `synth`\n**3. Formen**\n- `y`",
        dichte: "2. **Gesetze, gereiht**\n   - **Packung** · `pack`\n   - **Druck** · `druck`\n3. **Formen**\n   - `z`",
        aufzug: "1. **Ein Satz:** x\n2. **Die Kette:**\n   - `derive()` — Maße\n   - `planFahrt` / `planEval` — Fahrplan\n3. **Die Formen:** y",
    };
    const soll = { zerfall: "3 knochen", sprache: "2 Bernoulli", dichte: "2 Druck", aufzug: "2 planFahrt / planEval" };
    const ist = (m) => Object.keys(rz).map((k) => { const r = rezeptListe(rz[k], "Gesetz", m); return r.length + " " + (r[r.length - 1] || {}).name; }); // prettier-ignore
    pruef("Rezept-Liste liest alle vier Kopf-Formen (zerfall 3 · sprache 2 · dichte 2 · aufzug-Kette 2)", ist().join("|") === Object.values(soll).join("|"), ist().join("|"));
    pruef("Mutante kopf-blind fällt (die Formen ohne `##` lesen 0)", ist("kopf-blind").join("|") !== Object.values(soll).join("|"), ist("kopf-blind").join("|"));
    pruef("Nerv rezept-blind: feuert bei 0 aus drei gereihten Funktionen, still bei 3", !!rezeptNerv(rz.zerfall, 0) && !rezeptNerv(rz.zerfall, 3), rezeptNerv(rz.zerfall, 0));
    // A74 EIN allgemeiner Weg (das Blatt): der Block hat keinen eigenen Abgleich mehr, die Punkte stellt die PARAMETER-Tafel
    const zwP = (name) => (name === "hoehe" ? { f: (p) => p.r * 2, kname: "hoehe", wo: "probe" } : name === "derive" ? { f: (p) => ({ d: p.r * 3 }), kname: "derive", wo: "probe" } : null); // prettier-ignore
    const A = abgleichBlatt("probe-ohne-hand", 20, { quelle: roh, zwilling: zwP });
    const h = A.gesetze.find((g) => g.name === "hoehe");
    const d = A.gesetze.find((g) => g.name === "derive");
    pruef("Abgleich ohne Hand am Blatt: hoehe gleich an 20 Punkten der Tafel, derive weicht ab, 0 Hand-Einträge", h && d && h.gleich === 20 && h.punkte === 20 && d.gleich < d.punkte && A.hand === 0, A.gleich + " von " + A.von + " " + JSON.stringify(d)); // prettier-ignore
    const t0 = Date.now();
    const E = require("./entwurf-abgleich.cjs").abgleich("probe-ohne-hand", roh, null, 5);
    pruef("entwurf-abgleich nimmt den Block auf dem allgemeinen Weg (4 Funktionen, 0 Hand)", E.hand === 0 && E.von + E.ohneZwilling === 4, E.von + " Gesetze + " + E.ohneZwilling + " ohne Zwilling, hand " + E.hand + " in " + (Date.now() - t0) + " ms"); // prettier-ignore
    // A74 DIE SIGNATUR: eine Funktion ohne Rufstelle in der Seite bekommt ihre Argumente aus dem Entwurf selbst (Feathers 2004)
    const sigQ = [
        "<html><script>",
        "const EPOCHEN = [{ jahr: 1850, a: 1 }, { jahr: 1950, a: 2 }];",
        "const FORMEN = { kurz: { l: 1 }, lang: { l: 3 } };",
        "const tiefe = 4;",
        "function mitP(p) { return p.saat; }",
        "function mitVorgabe(p, naehe = 0.5) { return naehe * 2; }",
        "function mitTiefe(tiefe) { return tiefe + 1; }",
        "function mitSchluessel(name) { return FORMEN[name].l; }",
        "function mitFeld(E, jahr) { return jahr >= E.jahr; }",
        "function mitNetz(mesh) { return mesh.rotation.x; }",
        "function nutze() { const E = EPOCHEN[0]; return E.a; }",
        "</script></html>",
    ].join("\n");
    const HS = hebeQuelle(sigQ, "probe-sig", { zwilling: () => null });
    const sg = (n) => signaturStelle(HS, n);
    pruef("Signatur: p bleibt der Punkt", (sg("mitP").args || []).join() === "p", JSON.stringify(sg("mitP")));
    pruef("Signatur: der Vorgabewert bindet (naehe = 0.5)", (sg("mitVorgabe").args || [])[1] === "(0.5)", JSON.stringify(sg("mitVorgabe")));
    pruef("Signatur: gleichnamige Konstante des Entwurfs bindet (tiefe = 4)", (sg("mitTiefe").args || []).join() === "(4)", JSON.stringify(sg("mitTiefe")));
    pruef("Signatur: Schlüssel einer Tafel (FORMEN[name])", /Object\.keys\(FORMEN\)/.test((sg("mitSchluessel").args || []).join()), JSON.stringify(sg("mitSchluessel")));
    pruef("Signatur: Feld der Zeilen einer Tafel (EPOCHEN[i].jahr)", /EPOCHEN\)\[.*\]\.jahr$/.test((sg("mitFeld").args || [])[1] || ""), JSON.stringify(sg("mitFeld")));
    pruef("Signatur: ein Netz ohne Bindung nennt den Parameter beim Namen", !sg("mitNetz").args && /Parameter mesh ohne Bindung/.test(sg("mitNetz").grund), JSON.stringify(sg("mitNetz")));
    pruef("der Samen-Kern lädt vor dem Entwurf (__samenCore.zeitAchse)", typeof (HS.ctx.__samenCore && HS.ctx.__samenCore.zeitAchse) === "function", typeof HS.ctx.__samenCore);
    const leer = saugQuelltext("<html><body>nichts</body></html>");
    pruef("ohne alles: nie still leer (PARAMETER fehlt, Renderer fehlt)", leer.parameter === null && leer.renderer === null && luecken(leer, null).length === 10, "");
    const bz = (s) => buehneZahlen(nurCode("<style>body{background:#fff}</style><script>" + s + "</script>"));
    const gegen = bz("const camera=new THREE.PerspectiveCamera(34,1,0.1,99);camera.position.set(0,2,10);\nconst sun=new THREE.DirectionalLight(0xffffff,3);sun.position.set(0,5,-20);\nconst groundMat=new THREE.MeshStandardMaterial({color:0x777777});");
    pruef("Bühne: fov 34, Sonne hinter dem Ziel = Gegenlicht, Boden-L* 50 ± 1, 1 Stoff, CSS zählt nicht", gegen.fov === 34 && gegen.licht === "Gegenlicht" && Math.abs(gegen.bodenL - 50) < 1 && gegen.stoffe === 1, JSON.stringify(gegen));
    const auf = bz("const camera=new THREE.PerspectiveCamera(50,1,0.1,99);camera.position.set(0,2,10);\nconst sun=new THREE.DirectionalLight(0xffffff,3);sun.position.set(1,9,12);");
    pruef("Bühne: Sonne hinter der Kamera = Auflicht, Höhe > 30°", auf.licht === "Auflicht" && auf.sonneHoehe > 30, JSON.stringify(auf));
    // A126: die WAHL der Seite — Führung fällt (die Sonne der Welt), Füllung 0,8/2,6 = 0,308 mit Richtung und Farbe, Nebel β = ρ²·d
    const wa = entwurfWahl(nurCode("<script>const camera=new THREE.PerspectiveCamera(36,1,0.1,99);camera.position.set(3,0,4);camera.lookAt(0,0,0);\nconst floor=new THREE.Mesh(new THREE.PlaneGeometry(60,60),\n  new THREE.MeshStandardMaterial({color:0x0a0f15,roughness:0.55,metalness:0.4,envMapIntensity:1.2}));\nconst grid=new THREE.GridHelper(60,60,0x1c3340,0x0f1820);grid.material.opacity=0.5;\nscene.background=new THREE.Color(0x070b10);\nscene.fog=new THREE.FogExp2(0x070b10,0.024);\nrenderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;\nconst key=new THREE.DirectionalLight(0xffffff,2.6);key.position.set(4,8,3.5);\nconst fill=new THREE.DirectionalLight(0x4f8fa6,0.8);fill.position.set(0,0,-5);</script>")); // prettier-ignore
    pruef("Wahl: 1 Nebenlicht fill Anteil 0,308 Richtung (0,0,−1) #4f8fa6, Nebel β 0,003, Auge ACESFilmic +0,057 EV, ohne eigene Szene", wa.neben.length === 1 && wa.neben[0].wer === "fill" && wa.neben[0].anteil === 0.308 && wa.neben[0].richtung.join() === "0,0,-1" && wa.neben[0].farbe === "#4f8fa6" && wa.nebel && wa.nebel.beta === 0.003 && wa.auge.kurve === "ACESFilmic" && wa.auge.ev === 0.057, JSON.stringify(wa)); // prettier-ignore
    pruef("Wahl: der Grund der Seite #0a0f15 Rauheit 0,55 Metall 0,4 Umgebung 1,2 Raster 1 m", wa.grund && wa.grund.farbe === "#0a0f15" && wa.grund.rauheit === 0.55 && wa.grund.metall === 0.4 && wa.grund.umgebung === 1.2 && wa.grund.raster === 1, JSON.stringify(wa.grund)); // prettier-ignore
    pruef("Wahl: Platte 60 m, Fuge deckt 0,5, hinter der Platte #070b10", wa.grund.weite === 60 && wa.grund.fuge === 0.5 && wa.hinter === "#070b10", JSON.stringify(wa.grund) + " " + wa.hinter); // prettier-ignore
    // A126 das Auge der Seite: die waagrechte Karte unter key 2,6 bei sin(Höhe) 8/9,6 = 2,17 → ACES(0,18 · 2,17 · 1,04) = 0,484
    pruef("Wahl: das Auge der Seite trägt die Karte 2,17 und ihr Bild 0,484 (ACESFilmic, Belichtung 1,04)", wa.auge.karte === 2.17 && Math.abs(wa.auge.anzeige - 0.484) < 0.002, JSON.stringify(wa.auge)); // prettier-ignore
    // A71: die ganze Bühne als Zahl — Pose, Sonne relativ, Lücken
    const mot = bz("const camera=new THREE.PerspectiveCamera(36,1,0.1,99);camera.position.set(3.2,1.6,3.9);\nconst o={};o.target=new THREE.Vector3(-0.05,0.72,0);\nconst key=new THREE.DirectionalLight(0xffffff,2.5);key.position.set(4,8,3.5);");
    pruef("Bühne: Ziel aus target=new Vector3, Pose az 39,8 el 9,8 fov 36", mot.kamera && Math.abs(mot.kamera.az - 39.8) < 0.3 && Math.abs(mot.kamera.el - 9.8) < 0.3 && mot.kamera.fov === 36, JSON.stringify(mot.kamera));
    // A102: die Kamera-Tafel der Seite (zerfall) — KAM = { pos, ziel } trägt die Adresse des Blicks, ohne position.set
    const kamTafel = bz("const camera = new THREE.PerspectiveCamera(27, 1, 0.05, 20);\nconst KAM = { pos: new THREE.Vector3(0.05, 0.66, 0.31), ziel: new THREE.Vector3(0.01, 0.02, 0.01) };");
    pruef("Bühne: Kamera-Tafel KAM { pos, ziel } → az 7,6 el 64,9 fov 27", kamTafel.kamera && Math.abs(kamTafel.kamera.az - 7.6) < 0.3 && Math.abs(kamTafel.kamera.el - 64.9) < 0.5 && kamTafel.kamera.fov === 27, JSON.stringify(kamTafel.kamera)); // prettier-ignore
    const auz = bz("const camera=new THREE.PerspectiveCamera(34,1,0.1,99);camera.position.set(7.5,4.5,10.5);\noc.target.set(0,1.4,0);\nscene.fog=new THREE.Fog(0xffffff,10,90);\nscene.background=new THREE.Color(0x808080);\nconst s=new THREE.DirectionalLight(0xffffff,2);s.position.set(0,9,-9);\nconst h=new THREE.HemisphereLight(0xffffff,0x444444,1);");
    pruef("Bühne: target.set, az 35,5 el 13,5, Nebel + Nebenlichter als Lücke, Grund-L* 54", auz.kamera && Math.abs(auz.kamera.az - 35.5) < 0.3 && Math.abs(auz.kamera.el - 13.5) < 0.3 && auz.luecken.includes("Nebel 10–90 m") && auz.luecken.some((l) => /^Nebenlichter 1 \(Himmel 1/.test(l)) &&Math.abs(auz.grundL - 53.6) < 1, JSON.stringify([auz.kamera, auz.luecken, auz.grundL]));
    const si = buehneSicht(auz, "aufzug");
    pruef("Sicht: Sonne relativ zur Kamera (Gegenlicht ≈ ±145°), fov 34", si && si.fov === 34 && Math.abs(Math.abs(si.licht.az) - 144.5) < 1 && si.licht.el > 30, JSON.stringify(si && si.licht));
    // DIE POSE AM FUSS: Schlot, Flanke und Fuß im Bild, aus Höhe und Radius — der weite Schild (4,8 km auf 10 km), der Kegel, der Dom
    const imBild = (f, H, R) => f.schlot - f.blick <= f.halb && f.blick - f.fuss <= f.halb && f.rand <= f.halbQuer && f.D > R; // prettier-ignore
    const formen = [[4800, 10000], [300, 900], [1200, 1300]].map(([H, R]) => [H, R, fussPose(H, R)]); // prettier-ignore
    pruef("Fuß-Pose: Schlot, Flanke und Fuß im Bild je Form (Schild, Kegel, Dom)", formen.every(([H, R, f]) => imBild(f, H, R)), JSON.stringify(formen.map(([H, R, f]) => [H, R, Math.round(f.D), +((f.schlot * 180) / Math.PI).toFixed(1), +((f.fuss * 180) / Math.PI).toFixed(1)]))); // prettier-ignore
    // Mutante „Fuß bei 1,05 R“: das alte Auge am Fuß sieht den Schlot nicht mit dem Fuß zusammen
    const fussAlt = (H, R) => { const D = 1.05 * R, v = (35 * Math.PI) / 180; return { D, blick: Math.atan(H / D), schlot: Math.atan(H / D), fuss: -Math.atan(1.55 / (D - R)), rand: Math.atan(R / D), halb: v / 2, halbQuer: Math.atan(Math.tan(v / 2) * 16 / 9) }; }; // prettier-ignore
    pruef("Fuß-Pose: die Mutante „Fuß bei 1,05 R“ fällt", !formen.every(([H, R]) => imBild(fussAlt(H, R), H, R)), "");
    // DER VERTRAG DER POSE: auf einem Grund mit Kegel (Achse 0 m, Kegel bis R) trägt das Auge seine Höhe über dem Grund, das Ziel hängt am Gipfel
    const kegel = { PARAMETER: [], gelaende: (p, x, z) => 40 + Math.max(0, 2000 * (1 - Math.hypot(x, z) / 3600)) };
    const sp = seitePosen(kegel, {}, { H: 2000, R: 3600 });
    const pf = sp.posen.form;
    pruef("Pose form: 2,5 R, Auge 0,4 H über dem eigenen Grund, Ziel H/2 über dem Grund am Fuß, Fuß 1,55 m (DIN 33402)", pf.D === 9000 && pf.ueber === 800 && pf.zielUeber === 1000 && pf.auge[1] === 840 && pf.ziel[1] === 1040 && sp.posen.fuss.ueber === 1.55 && Math.abs(sp.gipfel - 2040) < 1, JSON.stringify([pf.D, pf.ueber, pf.auge, pf.ziel, sp.gipfel])); // prettier-ignore
    pruef("Pose form: Gipfel und beide Fuß-Ränder im Blick (3 von 3)", motivImBlick(pf, sp.form) === 1, String(motivImBlick(pf, sp.form)));
    // Mutante „Lauf 6“: das Auge 2 km über dem Grund, das Ziel am Grund (die Welt rechnete die Höhe selbst um: Wiese von oben) — der Gipfel fällt aus dem Blick
    const lauf6 = { ...pf, ...poseAufGrund({ ...pf, ueber: 2040, zielUeber: 0.5 }, (x, z) => kegel.gelaende(null, x, z)) };
    pruef("Pose: die Mutante „Auge 2 km über dem Grund“ verliert das Motiv", motivImBlick(lauf6, sp.form) < 1, String(motivImBlick(lauf6, sp.form))); // prettier-ignore
    {
        // DIE POSE DER ART IST DIE EINSTELLUNG: das Ziel der Seite liegt auf dem Ort des Rufers, das Auge um (Auge − Ziel) daneben, Höhen über dem Ort
        const E = { auge: [-292, 1.1, 203.8], ziel: [-201, 0.4, 180], fov: 62 }, oL = { x: 10, y: 48, z: -4, tx: 1, tz: 0 }; // prettier-ignore
        const p = einstellungArtPose(E, oL);
        pruef("Pose Art: Ziel auf dem Ort, Auge um Auge − Ziel versetzt, Höhen über dem Ort", p.welt.lx === 10 && p.welt.lz === -4 && p.welt.ly === 48.4 && p.welt.px === -81 && p.welt.pz === 19.8 && p.welt.py === 49.1 && p.ueber === 1.1, JSON.stringify(p)); // prettier-ignore
        pruef("Pose Art: der Blick der Seite geht mit der Bahn (gegenLauf < 90°)", p.gegenLauf < 90, String(p.gegenLauf));
        const mut = einstellungArtPose(E, { ...oL, tx: -1 });
        pruef("Pose Art: die Mutante „Bahn umgekehrt“ meldet gegen den Lauf (> 90°)", mut.gegenLauf > 90, String(mut.gegenLauf));
        pruef("Pose Art: ohne EINSTELLUNG keine Pose (kein Ersatz-Auge)", einstellungArtPose(null, oL) === null, "");
        const hang = einstellungArtPose(E, oL, 60);
        pruef("Pose Art: das Auge steht über der Fläche unter IHM (Hang 60 m), das Ziel über dem Ort", hang.welt.py === 61.1 && hang.welt.ly === 48.4 && hang.unter === 60, JSON.stringify(hang.welt)); // prettier-ignore
        // die Fläche dreht ihren Blick zur Sonne der Welt: Bahn bei 47° N, Deklination 10°, Seiten-Sonne 21° hoch aus 130° (Vorversuch 32,2° → 0°)
        const rd = Math.PI / 180, phi = 47 * rd, dk = 10 * rd, tag = Array.from({ length: 96 }, (_, q) => { const H = (q / 4 - 12) * 15 * rd, sh = Math.sin(phi) * Math.sin(dk) + Math.cos(phi) * Math.cos(dk) * Math.cos(H), ce = Math.cos(Math.asin(sh)), az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(dk) * Math.cos(phi)); return [q / 4, -Math.sin(az) * ce, sh, Math.cos(az) * ce]; }); // prettier-ignore
        const EF = { auge: [-1.2, 0.85, 1.5], ziel: [0, 0.1, 0], fov: 50, sonne: [Math.sin(130 * rd) * Math.cos(21 * rd), Math.sin(21 * rd), Math.cos(130 * rd) * Math.cos(21 * rd)] }; // prettier-ignore
        const S0 = Object.assign(einstellungStunde(EF.sonne, tag), { tag }), FG = flaecheSonneGedreht("flaeche", EF, S0, null);
        const dA = (v) => Math.hypot(v[0], v[2]), pA = Math.hypot(EF.auge[0] - EF.ziel[0], EF.auge[2] - EF.ziel[2]), qA = Math.hypot(FG.EA.auge[0] - FG.EA.ziel[0], FG.EA.auge[2] - FG.EA.ziel[2]); // prettier-ignore
        pruef("Sonne Fläche: der gedrehte Blick trägt die Sonne der Welt ≤ 14° (vorher > 14°), Abstand Auge–Ziel bleibt", S0.winkel > 14 && FG.St.winkel <= 14 && Math.abs(pA - qA) < 0.01 && dA(FG.EA.auge) > 0 && FG.St.gedreht != null, `${S0.winkel} → ${FG.St.winkel} · ${FG.St.gedreht}° · ${pA} ${qA}`); // prettier-ignore
        pruef("Sonne Fläche: die Linie dreht nie (ihr Blick hängt am Lauf)", flaecheSonneGedreht("linie", EF, S0, null).EA === EF, "");

        // DER LAUF DER LINIE: ein gerader Fluss der Seite (50 m Wasser, Ufer 0,2 m über dem Spiegel), die Ansicht des Gesetzes am Scheitel 0/0
        // stromab +x; die gepinnte EINSTELLUNG liegt um 90° gedreht und versetzt — der Rahmen trägt sie zurück in Metern des Laufs
        const KL = { feld: (p, x, z) => ({ hoehe: Math.abs(z) < 25 ? -1 : 0.2, wasser: 0 }), ansicht: () => ({ auge: [-3, 1.05, 28], ziel: [80, 0.4, -7], scheitel: [0, 0], tangente: [1, 0] }) }; // prettier-ignore
        const EL = { p: {}, auge: [100, 1.1, 100], ziel: [135, 0.4, 183], fov: 62 };
        const L = einstellungLauf(KL, EL);
        pruef("Lauf: die EINSTELLUNG im Rahmen ihres Laufs (s, n), Ufer je Seite, Auge über Boden, Ziel über Spiegel", L.auge[0] === -3 && L.auge[1] === 28 && L.ziel[0] === 80 && L.ziel[1] === -7 && L.ufer[0] === 25 && L.ufer[1] === 25 && L.ueberBoden === 0.85 && L.ueberSpiegel === 0.4 && L.drehung === 90, JSON.stringify(L)); // prettier-ignore
        pruef("Lauf: ohne Ansicht des Gesetzes nennt er, was fehlt (kein Ersatz-Rahmen)", !!einstellungLauf({ feld: KL.feld }, EL).fehlt, "");
        const pL = einstellungArtPose(EL, { x: 10, y: 48, z: -4, tx: 1, tz: 0, breite: 2.6 }, 48.2, L);
        pruef("Pose Linie: Auge 4,3 m links der Bahn (3 m hinter dem Ufer), 0,85 m über dem Boden der Welt, Ziel 80 m stromab über dem Spiegel", pL.welt.px === 7 && pL.welt.pz === 0.3 && pL.welt.py === 49.05 && pL.welt.lx === 90 && pL.welt.lz === -4.364 && pL.welt.ly === 48.4 && pL.ueberSpiegel === 1.05, JSON.stringify(pL)); // prettier-ignore
        const pM = einstellungArtPose(EL, { x: 10, y: 48, z: -4, tx: 1, tz: 0, breite: 2.6 }, 48.2);
        pruef("Pose Linie: mit dem Lauf schaut sie stromab (< 10°), die Mutante „ohne Drehung“ schräg dazu (> 30°)", pL.gegenLauf < 10 && pM.gegenLauf > 30, pL.gegenLauf + " / " + pM.gegenLauf); // prettier-ignore
    }
    {
        // DER LAUF DER SEITE (laufWahl): der Bach am Ursprung (2,6 m) ist nie der Ort eines 54-m-Flusses; gewählt wird die Breite, die der
        // Seite am nächsten kommt, gleich gut der nähere; ein Glied unter dem Spiegel zählt nicht. Mutante „der nächste Lauf“ → Güte 0,05
        const gl = (b, x, z, bb = 5) => ({ breite: b, A: b * b * 1e5, bb, bahn: [{ x, z }, { x: x + 1, z }, { x: x + 2, z }] }); // prettier-ignore
        const LF = [{ glieder: [gl(2.6, 10, 0), gl(100, 3000, 0), gl(30, 11000, 0)] }, { glieder: [gl(27, 100, 0), gl(54, 50, 0, -1), gl(30, 500, 0)] }]; // prettier-ignore
        const w = laufWahl(LF, 0, 54, 5);
        pruef("Lauf der Seite: gewählt 30 m beim näheren (501 m), Güte 0,556 — nie der Bach am Ursprung, nie das Glied unter dem Spiegel", w.beste && w.beste.breite === 30 && w.beste.ab === 501 && w.beste.guete === 0.556 && w.liste.length === 5 && !w.liste.some((e) => e.breite === 54), JSON.stringify(w.beste)); // prettier-ignore
        const naechst = w.liste.slice().sort((a, b) => a.ab - b.ab)[0];
        pruef("Lauf der Seite: die Mutante „der nächste Lauf am Spieler“ hielte 2,6 m (Güte < 0,5), die Wahl ≥ 0,5", naechst.breite === 2.6 && naechst.zuSeite < LAUF_DER_SEITE.mind && w.beste.zuSeite >= LAUF_DER_SEITE.mind, naechst.zuSeite + " / " + w.beste.zuSeite); // prettier-ignore
        pruef("Lauf der Seite: ohne Lauf über dem Spiegel keiner gewählt", laufWahl([{ glieder: [gl(54, 0, 0, -1)] }], 0, 54).beste === null, "");
        pruef("Lauf der Seite: die Wahl läuft als Text in der Welt (keine Bindung nach außen)", new Function("return (" + laufWahl.toString() + ")")()(LF, 0, 54, 5).beste.ab === 501, ""); // prettier-ignore
        // (A250, platz54) DER GRIFF DER LINIE AN DIESEM MODUL: `entwurf integriere` (werkbank.cjs, S = dieses Modul) ruft für die Linie
        // die Folge laufUrsachen → laufWahl → laufBreiteImBand → laufUrsacheHaelt an den EXPORTEN — c60c32d171 rief S.laufUrsachen,
        // das nur im Samen-Kern wohnte, und der Griff stürzte mit TypeError. Mutante „ohne laufUrsachen“ wirft.
        const griffLinie = (X) => { try { const U = X.laufUrsachen({ p: { S: 0.0025, D50: 0.035 } }, { ufer: [27, 27] }), w = X.laufWahl(LF, 0, Object.assign(U, { korn: (g, s) => s * 14 }), 5); return w.beste && X.laufBreiteImBand(w) === true && typeof X.laufUrsacheHaelt(w.beste) === "boolean" ? "" : "Folge ohne Wahl"; } catch (e) { return e.message; } }; // prettier-ignore
        const gL0 = griffLinie(module.exports), gL1 = griffLinie(Object.assign({}, module.exports, { laufUrsachen: undefined }));
        pruef("Griff der Linie: die Folge der Werkbank läuft an den Exporten, die Mutante „ohne laufUrsachen“ wirft", gL0 === "" && /laufUrsachen/.test(gL1), gL0 + " / " + gL1); // prettier-ignore
    }
    {
        // DAS GEDÄCHTNIS DES PAARS trägt jede Eingabe: andere Tür, anderer Kopf, andere Stunde oder Skala → ein anderer Schlüssel; eine fehlende → keiner
        const E = { seite: "a1", vertrag: "[1]", tuer: ":4496", kopf: "f2956d6668", welt: "f2956d6668", fremd: [], stunde: 14, skala: 1 };
        const k0 = paarSchluessel(E);
        pruef("Paar: der Schlüssel trägt alle acht Eingaben", k0.schluessel && k0.n === 8 && k0.von === 8, JSON.stringify(k0));
        const anders = ["tuer", "kopf", "welt", "stunde", "skala"].filter((k) => paarSchluessel({ ...E, [k]: k === "stunde" || k === "skala" ? 0.5 : ":4851" }).schluessel === k0.schluessel); // prettier-ignore
        pruef("Paar: die Mutante „andere Tür, anderer Kopf, andere Stunde, halbe Skala“ trifft das alte Paar nie", anders.length === 0, anders.join(", ")); // prettier-ignore
        pruef("Paar: ein fremder lebender Tausch ändert den Schlüssel", paarSchluessel({ ...E, fremd: ["platz52 stamm/gelaende-chunks.js@ab"] }).schluessel !== k0.schluessel, ""); // prettier-ignore
        const ohne = paarSchluessel({ ...E, kopf: null });
        pruef("Paar: ohne Kopf der Tür kein Schlüssel (kein Treffer), die Lücke beim Namen", ohne.schluessel === null && ohne.fehlt.join() === "kopf", JSON.stringify(ohne)); // prettier-ignore
        const hell = { W: 2, H: 1, u8: new Uint8Array([200, 200, 200, 255, 100, 100, 100, 255]) }, dunkel = { W: 1, H: 1, u8: new Uint8Array([40, 40, 40, 255]) }; // prettier-ignore
        pruef("Luma: das Mittel zweier Grautöne", lumaMittel(hell) === 150 && lumaMittel(null) === null, String(lumaMittel(hell)));
        pruef("Belichtung: rechts unter der Hälfte bei Sonne im Band feuert ROT mit beiden Zahlen", /^ROT Belichtung: .*Luma 40, .*\(150\)/.test(belichtungZeile(150, lumaMittel(dunkel), true)), belichtungZeile(150, 40, true)); // prettier-ignore
        pruef("Belichtung: still bei gleicher Helligkeit und außerhalb des Bands", belichtungZeile(150, 120, true) === "" && belichtungZeile(150, 40, false) === "", ""); // prettier-ignore
    }
    {
        // DER VERTRAG DER UHR: Tage (vulkan weltTag), Bruchteil (fluss/moos stunde), Stunden; der Nerv still, wenn die Seite die Adresse
        // liest, und feuert beim Namen, wenn sie sie nicht liest oder die Größe keine lesbare Einheit trägt
        const Gr = [{ name: "weltTag", achse: "Tageszeit", einheit: "d" }, { name: "stunde", achse: "Tageszeit", einheit: "0..1 Tag" }, { name: "h", achse: "Tageszeit", einheit: "h" }, { name: "x", achse: "Tageszeit", einheit: "?" }]; // prettier-ignore
        const u = uhrEingang(Gr, 3.7, 10), Kp = { PARAMETER: [{ name: "t" }, { name: "stunde" }] }; // prettier-ignore
        pruef("Uhr: Tag 3,7 um 10 Uhr → weltTag 3,4167 · stunde 0,4167 · h 10 · x beim Namen", Math.abs(u.w.weltTag - 3.41667) < 1e-4 && Math.abs(u.w.stunde - 10 / 24) < 1e-9 && u.w.h === 10 && /^x /.test(u.fehlt[0] || ""), JSON.stringify(u)); // prettier-ignore
        // die Sonne als Ursache: nur die Größe mit Achse Sonne in Grad, nie der Sonnenabstand in AE (fluss `sonne`) oder die Tageszeit
        const sN = sonneNamen([{ name: "sonneH", achse: "Sonne", einheit: "°" }, { name: "sonne", achse: "Himmelskörper", einheit: "AE" }, { name: "stunde", achse: "Tageszeit", einheit: "0..1 Tag" }]); // prettier-ignore
        pruef("Sonne der Seite: die Größe mit Achse Sonne in Grad (sonneH), nie der Abstand in AE oder die Stunde", sN.join() === "sonneH" && !sonneNamen(null).length, JSON.stringify(sN)); // prettier-ignore
        // die Namen in beiden Formen der Seiten: Liste (vulkanausbruch-b) und Objekt (moos-b); ohne Namen, der der Stunde folgt, feuert der Nerv
        const Ko = { PARAMETER: { t: { min: 0 }, feucht: { min: 0 } } }, a1 = uhrKommtAn("", Kp, { t: 36000, stunde: 0 }, { t: 79200, stunde: 0 }, ["t"]), a2 = uhrKommtAn("", Ko, { t: 36000 }, { t: 79200 }, ["t"]), a3 = uhrKommtAn("", { PARAMETER: { feucht: {} } }, { t: 36000 }, { t: 79200 }, ["t"]); // prettier-ignore
        pruef("Uhr-Nerv: still, wo ein Name aus PARAMETER (Liste oder Objekt) der Stunde folgt · feuert beim Namen, wo keiner folgt", a1.traeger.join() === "t" && !a1.nicht.length && a2.traeger.join() === "t" && !a2.nicht.length && /^t /.test(a3.nicht[0] || "") && parameterNamen(Ko).join() === "t,feucht", JSON.stringify([a1, a2, a3])); // prettier-ignore
    }
    {
        // A216 der Ort der Ursachen: jede Größe liest das Buch, das sie nennt (Feld des Klimas, Alias, Glied, Vulkan, Breite), der Abstand
        // ist 0 am Soll und über Dekaden in ln; der Nerv feuert, wo Ursachen lesbar sind und kein Ort steht, und schweigt mit Ort
        const Kl = { abflussMm: 300, niederschlagMm: 600, hoeheKm: 0.4 }, c = { Kl, b: 48, g: 9.81, glied: { einzugKm2: 2 }, v: { breite: 0.25, hoeheKm: 1.2 } }; // prettier-ignore
        const L = (gr) => { const l = ursachenLeser(gr, Kl); return l && [l.art, l.lies(c)]; }; // prettier-ignore
        const r = [L({ name: "spendeMm", buch: "planetKlima abflussMm" }), L({ name: "regenMm", buch: "planet-core.js planetKlima" }), L({ name: "hoeheM", buch: "planetKlima .hoeheKm × 1000" }), L({ name: "einzugKm2", buch: "flussLaeufe glied.A" }), L({ name: "hoeheKm", buch: "planet-core.js planetVulkane" }), L({ name: "breite", einheit: "°", buch: "planetAnker" }), L({ name: "tC", buch: "wolken-core.js wolkeAm" })]; // prettier-ignore
        const d0 = ursachenAbstand({ wert: 1.12, min: 0.05, max: 7e6 }, 1.12), d1 = ursachenAbstand({ wert: 1.12, min: 0.05, max: 7e6 }, 11.2), d2 = ursachenAbstand({ wert: 7, min: -25, max: 30 }, 18); // prettier-ignore
        const still = ursachenOrtHaelt({ g: "p", soll: ["a"], nirgends: [], orte: [{}] }), feuert = ursachenOrtHaelt({ g: "p", soll: ["a"], nirgends: ["kein Lauf"], orte: [] }); // prettier-ignore
        pruef("Ursachen-Ort: Leser je Buch (Klima · Alias · ×1000 · Glied · Vulkan · Breite · kein Leser) · Abstand 0 am Soll, ln über Dekaden · Nerv still mit Ort, feuert ohne", JSON.stringify(r) === JSON.stringify([["klima", 300], ["klima", 600], ["klima", 400], ["linie", 2], ["vulkan", 1.2], ["ort", 48], null]) && d0 === 0 && Math.abs(d1 - Math.log(10) / Math.log(1.4e8)) < 1e-9 && Math.abs(d2 - 0.2) < 1e-9 && still === null && /NERV ursachenOrt: p/.test(feuert || ""), JSON.stringify([r, d0, d1, d2, feuert])); // prettier-ignore
    }
    {
        // der Grund am Ort: kein Ruf · Stand ohne Form · Schlot 131 km neben dem Buch (16.12., -27.1 91.78) · Schlot am Buch (still)
        const o = { breite: -27.1, laenge: 91.78, R: 900 }, rK = 6371, gr = (n) => integriereGrund(o, n, rK); // prettier-ignore
        const G = [gr(null), gr({ stand: "keine Reise-Welt" }), gr({ stand: "x", fx: 131000, fz: 0, ort: [-27.1, 91.78] }), gr({ stand: "x", fx: 400, fz: -300, ort: [-27.1, 91.78] }), gr({ stand: "x", fx: 0, fz: 0, ort: [-27.1, -268.22] })]; // prettier-ignore
        const ok = /ruft die Form am Ort nicht/.test(G[0].grund) && /ruft die Form am Ort nicht — Stand „keine Reise-Welt“/.test(G[1].grund) && /steht nicht am Buch — Abstand Buch ↔ Schlot 131 km/.test(G[2].grund) && G[3].grund === null && G[3].km === 0.5 && G[4].grund === null; // prettier-ignore
        pruef("Grund am Ort: die Welt ruft die Form nicht · das Werk steht 131 km neben dem Buch · am Buch still (auch über die Datumsgrenze)", ok, G.map((x) => x.grund || x.km).join(" | ")); // prettier-ignore
    }
    pruef("Sicht ohne Kamera: null, nie eine erfundene Pose", buehneSicht(gegen, "x") === null || (gegen.kamera && gegen.kamera.az === 0), JSON.stringify(gegen.kamera));
    const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "entwurf-"));
    fs.mkdirSync(path.join(tmp, "motorrad"));
    fs.writeFileSync(path.join(tmp, "motorrad", "bild.jpg"), "");
    fs.writeFileSync(path.join(tmp, "motorrad", "index.html"), "");
    fs.mkdirSync(path.join(tmp, "moos"));
    fs.writeFileSync(path.join(tmp, "moos", "index.html"), "");
    const treff = entwurfDerReihe("wagen kind:motorrad preset scrambler", tmp);
    pruef("Entwurf der Reihe: Wort motorrad trifft, moos ohne bild.jpg und auto treffen nicht", treff && treff.gegenstand === "motorrad" && !entwurfDerReihe("moos auto", tmp), treff && treff.gegenstand);
    const wahlGarage = entwurfDerReihe("garage Group motorrad_supersport motorrad_supersport", tmp);
    pruef("Wahl der Seite: presetId motorrad_supersport trifft motorrad (der Unterstrich trennt)", wahlGarage && wahlGarage.gegenstand === "motorrad", wahlGarage && wahlGarage.gegenstand); // prettier-ignore
    // A71 EINE KAMERA: der Nerv provoziert (fremdes Foto, Maske im anderen Raster, Bühne ohne Fingerabdruck) → er nennt; ohne Bruch still
    const jpg = (W, H) => Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 17, 8, H >> 8, H & 255, W >> 8, W & 255, 3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1]); // prettier-ignore
    const png = (W, H) => { const b = Buffer.alloc(33); b.set([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]); b.writeUInt32BE(W, 16); b.writeUInt32BE(H, 20); return b; }; // prettier-ignore
    const km = bildKopfMass(jpg(830, 420)), kp = bildKopfMass(png(1280, 900));
    pruef("A71 Kopf des Bilds: JPG 830x420 aus SOF0, PNG 1280x900 aus IHDR, Fremdes null", km && km.W === 830 && km.H === 420 && kp && kp.W === 1280 && kp.H === 900 && bildKopfMass(Buffer.from("hallo welt, kein bild hier")) === null, JSON.stringify([km, kp])); // prettier-ignore
    const fo = { datei: "bild.jpg", W: 1280, H: 900, sha1: "aa11" };
    const still = entwurfEineKamera({ bild: { W: 1280, H: 900, sha1: "aa11" }, maske: { W: 1280, H: 900 }, buehne: { foto: fo, maske: { datei: "maske.png" } } }); // prettier-ignore
    const laut = entwurfEineKamera({ bild: { W: 830, H: 420, sha1: "bb22" }, maske: { W: 1280, H: 900 }, buehne: { foto: fo, maske: { datei: "maske.png" } } }); // prettier-ignore
    const alt = entwurfEineKamera({ bild: { W: 1280, H: 900, sha1: "aa11" }, maske: null, buehne: { quelle: "uniform" } });
    const kb = { foto: fo, maske: { datei: "maske.png", umriss: [0.45, 0.4, 0.55, 0.6] }, kamera: { ort: [0, 1, 5], ziel: [0, 1, 0] }, fov: 50, aspect: 1280 / 900 }; // prettier-ignore
    const mitteIn = entwurfEineKamera({ bild: { W: 1280, H: 900, sha1: "aa11" }, maske: { W: 1280, H: 900 }, buehne: { ...kb, mitte: [0, 1, 0] } }); // prettier-ignore
    const mitteNeben = entwurfEineKamera({ bild: { W: 1280, H: 900, sha1: "aa11" }, maske: { W: 1280, H: 900 }, buehne: { ...kb, mitte: [1, 1, 0] } }); // prettier-ignore
    pruef("A71 Mitte des Werks durch die Kamera der Bühne: auf der Achse = Bildmitte im Umriss still, 1 m daneben nennt die px", mitteIn.eine && mitteIn.mittePx[0] === 640 && mitteIn.mittePx[1] === 450 && !mitteNeben.eine && /px neben dem Umriss/.test(mitteNeben.gruende[0]), JSON.stringify([mitteIn, mitteNeben])); // prettier-ignore
    pruef("A71 eine Kamera: gleiches Foto still, fremdes Foto nennt sha1 + Raster + Maske, Bühne ohne Fingerabdruck nennt ihn", still.eine && !still.gruende.length && !laut.eine && laut.gruende.length === 3 && /sha1 bb22 ≠ aa11/.test(laut.gruende[0]) && /Maske 1280x900 ≠ Foto 830x420/.test(laut.gruende[2]) && !alt.eine && /Fingerabdruck/.test(alt.gruende[0]) && !entwurfEineKamera({ buehne: null }).eine, JSON.stringify([still, laut, alt])); // prettier-ignore
    pruef("A71 Einheit der Seite: „Einheit: 1 = 1 cm“ → 0,01 m, „1 = 1 m“ → 1, ohne Wort 1 (moos zeichnet in cm)", einheitDerSeite("//  Einheit: 1 = 1 cm.  y = oben.") === 0.01 && einheitDerSeite("Einheit 1 = 1 m") === 1 && einheitDerSeite("<p>x</p>") === 1, einheitDerSeite("//  Einheit: 1 = 1 cm.")); // prettier-ignore
    const mt = path.join(tmp, "motorrad");
    const bildB = jpg(1280, 900);
    fs.writeFileSync(path.join(mt, "bild.jpg"), bildB);
    fs.writeFileSync(path.join(mt, "maske.png"), png(1280, 900));
    fs.writeFileSync(path.join(mt, "buehne.json"), JSON.stringify({ quelle: "seite", az: -54, el: 19, fov: 36, abstand: 4.2, ziel: [0, 0.8, 0], foto: { datei: "bild.jpg", W: 1280, H: 900, sha1: require("crypto").createHash("sha1").update(bildB).digest("hex") }, maske: { datei: "maske.png", ganz: true } })); // prettier-ignore
    const b1 = entwurfBuehne("motorrad", tmp);
    fs.writeFileSync(path.join(mt, "bild.jpg"), jpg(830, 420));
    const b2 = entwurfBuehne("motorrad", tmp);
    pruef("A71 der Leser misst nie über zwei Kameras: eine Kamera → Maske und az der Bühne, fremdes Foto → keine Maske, ZWEI KAMERAS in den Lücken", b1 && b1.sicht.maske && b1.sicht.az === -54 && b2 && b2.sicht.maske === null && (b2.sicht.luecken || []).some((l) => /^ZWEI KAMERAS \(das Foto ist nicht das der Bühne/.test(l)), JSON.stringify([b1 && b1.sicht.maske, b2 && b2.sicht.luecken])); // prettier-ignore
    fs.rmSync(tmp, { recursive: true, force: true });
    // A86 DIE DECKUNG: gleiche Kisten 1, halb verschoben 1/3, fremd 0, ohne Umriss 0; die Mutante STARTSICHT (der Streifen des
    // Rückzugs, Moos-Teppich 6,5 % des Bilds in einem Band) reißt am Motiv der Seitenmitte, der Nerv feuert, eine Kamera bleibt still
    {
        // das Foto: ein grünes Polster (x 20–44, y 18–36) vor hellem Grund mit dunklem Band oben; die Masken im Raster des Fotos
        const w = 64, h = 48, px = Buffer.alloc(w * h * 3, 200); // prettier-ignore
        const setze = (x0, y0, x1, y1, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) px.set(f, 3 * (y * w + x)); }; // prettier-ignore
        setze(0, 0, w, 8, [40, 40, 50]);
        setze(20, 18, 44, 36, [40, 120, 30]);
        setze(26, 24, 34, 30, [20, 70, 15]); // der Schatten im Polster
        const maske = (x0, y0, x1, y1) => { const m = Buffer.alloc(w * h * 3); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) m.fill(255, 3 * (y * w + x), 3 * (y * w + x) + 3); return m; }; // prettier-ignore
        const foto = require("./fahrt.cjs").pngRgb(px, w, h);
        const dEine = entwurfDeckungFoto(foto, maske(20, 18, 44, 36), w, h);
        const dStreifen = entwurfDeckungFoto(foto, maske(2, 26, 62, 29), w, h);
        const dFremd = entwurfDeckungFoto(foto, maske(46, 10, 62, 20), w, h);
        pruef("A86 eine Kamera: die Maske auf dem Polster des Fotos deckt sein Werk ≥ 90 %, der Nerv bleibt still", dEine >= 0.9 && deckungHaelt(dEine, "moos") === null, dEine); // prettier-ignore
        pruef("A86 Mutante Startsicht: der Streifen des Rückzugs quer durch Polster und Grund deckt < 50 %, der Nerv feuert mit Schwelle und Täter", dStreifen < ENTWURF_DECKUNG_MIN && /NERV deckung moos: .* Schwelle 50 % .*Täter .*ENTWURF_RAHMEN/.test(deckungHaelt(dStreifen, "moos") || ""), dStreifen); // prettier-ignore
        pruef("A86 eine zweite Kamera neben dem Motiv deckt < 50 %", dFremd < ENTWURF_DECKUNG_MIN, dFremd);
        // A134 die Hand des Machers bleibt: die geprägte Bühne trägt (true), eine Zeile der Hand bricht die Prägung und hält an ihrer
        // Zeile; die alte Bühne ohne Prägung hält nur an einer Zeile, deren Anfang keine Quelle trägt; Mutante „Hand-Code überschrieben“
        // (die Prüfung blind: jede Bühne gilt als unberührt) ließe den Guss von platz5 fallen — sie muss rot sein
        const bNeu = praegen("// DIE BÜHNE DES ENTWURFS v\nconst fenster = await seite(wirt, { a: 1 });\n"), bHand = bNeu.replace("\nconst fenster", "\nconst guss = { Q: 1, tau: 7200 }; // C8\nconst fenster"); // prettier-ignore
        const qH = ["\"const fenster = await seite(wirt, { \" + x", "// DIE BÜHNE DES ENTWURFS \" + g"], hAlt = "// DIE BÜHNE DES ENTWURFS v\nconst fenster = await seite(wirt, { b: 2 });\n", hGuss = hAlt + "// ---------- DER GUSS ALS EREIGNIS (C8 platz5)\n"; // prettier-ignore
        const handUeber = (alt, neu, q, mut) => { const pr = mut === "Hand-Code überschrieben" ? true : praegungTraegt(alt); return pr === true ? null : buehneHandZeile(alt, neu, q, pr === false); }; // prettier-ignore
        const hz = handUeber(bHand, bNeu, qH);
        pruef("A134 Mutante Hand-Code überschrieben: geprägt trägt, die Hand bricht die Prägung und hält an Zeile 2, die alte Bühne mit Guss hält an Zeile 3, ohne Guss nicht; die blinde Prüfung lässt den Guss fallen", praegungTraegt(bNeu) === true && praegungTraegt(bHand) === false && praegungTraegt(hAlt) === null && hz && hz.zeile === 2 && handUeber(hAlt, bNeu, qH) === null && handUeber(hGuss, bNeu, qH) && handUeber(hGuss, bNeu, qH).zeile === 3 && handUeber(bHand, bNeu, qH, "Hand-Code überschrieben") === null, JSON.stringify(hz)); // prettier-ignore
        // die Mutante „nur der Anfang zählt“ (felswand 16.12.): die alte Leinwand-Zeile mit eingesetzter Höhe ist Vorlage, keine Hand
        const qT = ['"// eine Tafel " + h + " m hoch mit dem Bild der Seite; Licht und Luft"', '"const { " + namen.join(", ") + " } = __k;",', '"const __texte = " + JSON.stringify(texte) + ";",'], tAlt = "// DIE BÜHNE DES ENTWURFS v\n// eine Tafel 2 m hoch mit dem Bild der Seite; Licht und Luft\nconst { W0, build } = __k;\nconst __texte = {\"vs\":\"#version 300 es\\nvoid main(){}\"};\n"; // prettier-ignore
        pruef("Bühne: eine Zeile der Vorlage mit eingesetztem Wert im Anfang oder in der Mitte hält nie als Hand, der Guss hält weiter", handUeber(tAlt, bNeu, [...qH, ...qT]) === null && handUeber(tAlt + "// ---------- DER GUSS ALS EREIGNIS (C8 platz5)\n", bNeu, [...qH, ...qT]).zeile === 5, JSON.stringify(handUeber(tAlt, bNeu, [...qH, ...qT]))); // prettier-ignore
        // die Mutante „die Geburt vergessen“ (felswand 16.12.): eine Zeile der alten Seite, die der Einbau beim Anlegen schrieb, ist keine Hand
        const gAlt = "// DIE BÜHNE DES ENTWURFS v\nconst Q=new URLSearchParams(location.search);\n", gG = new Set([gAlt.split("\n")[1]]), gH = buehneHandZeile(gAlt, bNeu, qH, false, null); // prettier-ignore
        pruef("Bühne: die Zeilen der Geburt der Bühne halten nie als Hand, ohne Geburt hält dieselbe Zeile, der spätere Guss hält weiter", gH && gH.zeile === 2 && buehneHandZeile(gAlt, bNeu, qH, false, null, gG) === null && buehneHandZeile(gAlt + "// ---------- DER GUSS ALS EREIGNIS (C8 platz5)\n", bNeu, qH, false, null, gG).zeile === 3, JSON.stringify(gH)); // prettier-ignore
        // RAHMEN = MOTIV: vulkan (Werk 0,997 des Rahmens, Deckung 0 aus Bauart) und eine Bühne aus Uniforms tragen ihren benannten Fall,
        // ein Ding mit 60 % Fläche und 0 Deckung bleibt rot; die Mutante ohne den Fall reißt vulkan wieder an der Deckung
        const rV = rahmenMotiv({ maske: { flaeche: 0.997 } }), rU = rahmenMotiv({ quelle: "uniform" }), rD = rahmenMotiv({ maske: { flaeche: 0.6 } }); // prettier-ignore
        pruef("A239 leere Maske: der Nerv feuert und nennt die Seite, nie ENTWURF_RAHMEN; eine Maske mit Fläche nennt weiter die Kamera", /Täter die Seite \(die Maske ist leer/.test(deckungHaelt(0, "vulkanausbruch-b", 0) || "") && /Täter .*ENTWURF_RAHMEN/.test(deckungHaelt(0.2, "moos", 0.3) || ""), deckungHaelt(0, "vulkanausbruch-b", 0)); // prettier-ignore
        pruef("Rahmen = Motiv: vulkan 0,997 und Uniform-Bühne benannt, still am Nerv; ein Ding (0,6) bleibt rot; Mutante ohne-rahmen reißt vulkan", rV && rV.von === "maske" && rU && rU.flaeche === 1 && rD === null && deckungHaelt(0, "vulkan", 0.997) === null && /NERV deckung vulkan/.test(deckungHaelt(0, "vulkan", 0.997, "ohne-rahmen") || "") && /NERV deckung moos/.test(deckungHaelt(0, "moos", 0.6) || ""), JSON.stringify([rV, rU, rD])); // prettier-ignore
        pruef("A86 ohne Werk oder ohne Grund keine Deckung (0)", entwurfDeckungFoto(foto, maske(0, 0, 0, 0), w, h) === 0 && entwurfDeckungFoto(foto, maske(0, 0, w, h), w, h) === 0, entwurfDeckungFoto(foto, maske(0, 0, w, h), w, h)); // prettier-ignore
    }
    pruef("A71 Gegenstand aus neben: …/entwurf/motorrad/bild.jpg → motorrad, ein fremdes Bild → null", entwurfAusNeben(["artifacts\\entwurf\\motorrad\\bild.jpg"]) === "motorrad" && entwurfAusNeben(["referenz/anker/x/bild.jpg"]) === null, entwurfAusNeben(["artifacts/entwurf/motorrad/bild.jpg"])); // prettier-ignore
    pruef("A71 Gegenprobe: gt neben motorrad ist fremd (ROT mit beiden Namen), motorrad_supersport passt", !gegenstandPasst("motorrad", "gt gt vehicle gt") && gegenstandPasst("motorrad", "vehicle motorrad_supersport") && /ENTWURF motorrad neben, die Seite zeigt „gt“.*keine Zahl/.test(entwurfFremd("motorrad", "gt", "motorrad_supersport")) && entwurfFremd("motorrad", "motorrad_cafe", "x") === null, entwurfFremd("motorrad", "gt", "motorrad_supersport")); // prettier-ignore
    const dslG = ["gt", "supersport", "motorrad_cafe", "motorrad_supersport", "probefahrt"];
    pruef("A71 Wort des Entwurfs: der Vorzug der Seite (supersport) vor der Reihenfolge, genau g vor allem, ohne Treffer null", wahlDesEntwurfs("motorrad", dslG, "supersport") === "motorrad_supersport" && wahlDesEntwurfs("motorrad", dslG, null) === "motorrad_cafe" && wahlDesEntwurfs("aufzug", ["haus", "aufzug", "dorf"], null) === "aufzug" && wahlDesEntwurfs("aufzug", ["aufzug", "entwurf_aufzug"], null) === "entwurf_aufzug" && wahlDesEntwurfs("moos", dslG, null) === null, wahlDesEntwurfs("motorrad", dslG, "supersport")); // prettier-ignore
    pruef("A71 Vorzug aus der Entwurfs-Seite: der Knopf, den sie anschaltet", entwurfVorzug("if(name==='Supersport')b.classList.add('on');") === "supersport" && entwurfVorzug("<html></html>") === null, entwurfVorzug("if(name==='Supersport')b.classList.add('on');")); // prettier-ignore
    pruef("A147 ein Name mit Bindestrich ist eine Wortfolge: vulkanausbruch-b passt zu „Skelett vulkanausbruch-b“, nie zu vulkanausbruch allein", gegenstandPasst("vulkanausbruch-b", "Skelett-Studio · vulkanausbruch-b") && !gegenstandPasst("vulkanausbruch-b", "vulkanausbruch") && gegenstandPasst("motorrad", "motorrad_supersport"), 0); // prettier-ignore
    // A147 DER NERV ENTWURF-TIEFE (samen-core entwurfTiefeHaelt): Mutante „Klammer offen“ feuert, jede Seite des Ablage-Ordners schweigt
    const tiefeWund = SAMEN.entwurfBlockNamen("const A = 1;\nfunction f() {\n  const B = 2;\n"); // Mutante „Klammer offen“
    const tiefeSeiten = (() => { const d = path.join(__dirname, "..", "..", "artifacts", "entwurf"); let n = 0, falsch = 0; for (const g of fs.existsSync(d) ? fs.readdirSync(d) : []) { const f = path.join(d, g, "index.html"); const b = fs.existsSync(f) ? SAMEN.entwurfKernBlock(fs.readFileSync(f, "utf8")) : null; if (b == null) continue; n++; if (!SAMEN.entwurfTiefeHaelt(SAMEN.entwurfBlockNamen(b))) falsch++; } return { n, falsch }; })(); // prettier-ignore
    pruef(`A147 NERV ENTWURF-TIEFE: Mutante „Klammer offen“ feuert (Tiefe ${tiefeWund.rest}), ${tiefeSeiten.falsch} von ${tiefeSeiten.n} Kern-Blöcken enden nicht bei 0`, !SAMEN.entwurfTiefeHaelt(tiefeWund) && tiefeSeiten.falsch === 0 && tiefeSeiten.n > 0, JSON.stringify(tiefeSeiten)); // prettier-ignore
    pruef("A71 gereichte Wahl findet keinen Entwurf: nur das Gezeigte zählt (gt mit Wahl-JSON presetId motorrad ist fremd)", !gegenstandPasst("motorrad", "garage vehicle gt") && entwurfFremd("aufzug", "haus", null) !== null, entwurfFremd("aufzug", "haus", null)); // prettier-ignore
    // A71 GLEICH MIT GLEICH: die Gestalten des Kerns aufzug (fachwerk-core aufzugMass 1 … 6: Höhe der Kiste, Halte)
    const kandA = [["Personenlift", 19.7, 6], ["Panorama", 19.75, 5], ["Bettenlift", 24.7, 7], ["Homelift", 9.4, 3], ["Express", 49.05, 12], ["Autoaufzug", 14.65, 4]].map(([name, h, halte], i) => ({ gestalt: i + 1, name, groesse: [2, h, 2], halte })); // prettier-ignore
    const tafel = "const PRESETS={'Personenlift':{schachtB:1.80,etagen:6,geschossH:2.90},'Panorama':{etagen:5}};";
    const em = entwurfMass(tafel, { groesse: [4.8, 19.9, 4.8] }, "personenlift");
    pruef("A71 Maß des Entwurfs: Kiste aus buehne.json, Halte aus der Tafel seines Vorzugs", em.groesse[1] === 19.9 && em.halte === 6 && entwurfMass(tafel, { groesse: [4.8, 19.9, 4.8] }, "panorama").halte === 5, JSON.stringify(em)); // prettier-ignore
    const em0 = entwurfMass(tafel, {}, null);
    pruef("A71 Maß ohne Kiste und ohne Vorzug: null, nie eine erfundene Zahl", em0.groesse === null && em0.halte === null, JSON.stringify(em0)); // prettier-ignore
    const ga = gestaltDesEntwurfs(em, kandA);
    pruef("A71 Gestalt neben dem Personenlift-Entwurf (19,9 m, 6 Halte): Gestalt 1 Personenlift, nie Homelift, Zeile GLEICH MIT GLEICH", ga && ga.gestalt === 1 && ga.name === "Personenlift" && !ga.rot && /^GLEICH MIT GLEICH · Entwurf personenlift 19,9 m · 6 Halte ↔ Werk Gestalt 1 Personenlift 19,7 m · 6 Halte · Höhe −1 %/.test(ga.zeile), ga && ga.zeile); // prettier-ignore
    const gp = gestaltDesEntwurfs({ groesse: [4, 19.74, 4], halte: null }, kandA), gh = gestaltDesEntwurfs({ groesse: [4, 19.74, 4], halte: 6 }, kandA); // prettier-ignore
    pruef("A71 die Halte trennen, was die Höhe nicht trennt: 19,74 m ohne Halte Panorama, mit 6 Halten Personenlift", gp.gestalt === 2 && gh.gestalt === 1, `${gp.name} / ${gh.name}`); // prettier-ignore
    const gr = gestaltDesEntwurfs({ groesse: [1, 3, 1], halte: null, vorzug: "kiste" }, kandA);
    pruef("A71 über 20 % daneben ist ROT mit beiden Zahlen (3 m gegen Homelift 9,4 m)", gr && /ROT.*\+213 %.*9,4 m.*3 m/.test(gr.rot || "") && gestaltDesEntwurfs({ groesse: [1, 0, 1] }, kandA) === null && gestaltDesEntwurfs(em, []) === null, gr && gr.rot); // prettier-ignore
    const s1 = gestaltSame(1, 6), s4 = gestaltSame(4, 6);
    pruef("A71 Same der Gestalt (1 + Same % V): zuerst geraten (6 für 1, 3 für 4), dann jede andere einmal", s1[0] === 6 && s4[0] === 3 && new Set(s4).size === 6 && s4.every((s) => s >= 1 && s <= 6), `${s1} | ${s4}`); // prettier-ignore
    const ev = entwurfMassVon("aufzug");
    pruef("A71 Maß des echten Entwurfs aufzug: buehne.json 19,9 m, Vorzug personenlift mit 6 Halten", ev && ev.groesse && ev.groesse[1] === 19.9 && ev.halte === 6 && ev.vorzug === "personenlift" && entwurfMassVon("gibtsnicht") === null, JSON.stringify(ev)); // prettier-ignore
    const zl = entwurfZeile(null, "gt gt", ["aufzug", "motorrad"]);
    const zt = entwurfZeile({ gegenstand: "aufzug", sicht: si }, "aufzug", []);
    pruef("Zeile: ohne Treffer laut mit Wahl und Liste, mit Treffer Gegenstand und fov", /ENTWURF keiner.*gt gt.*aufzug · motorrad/.test(zl) && /ENTWURF aufzug.*fov 34/.test(zt), zl + " | " + zt); // prettier-ignore
    // (platz2, A74) die Vorlage --heben und der allgemeine Abgleich
    const de = dE00([50, 2.6772, -79.7751], [50, 0, -82.7485]);
    pruef("ΔE00 Paar 1 nach Sharma 2005 = 2,0425", Math.abs(de - 2.0425) < 1e-4, de);
    const fn = freieNamen("const a=(()=>{const k1=2;return k1+Q})();for(const cn in X){cn}");
    pruef("freie Namen: innere Deklaration derselben Zeile und for-in sind lokal, Q und X frei", fn.has("Q") && fn.has("X") && !fn.has("k1") && !fn.has("cn"), [...fn].join(","));
    const fk2 = freieNamen("class Puffer{fertig(n){return this.a.slice(0,n)}} const [x0,z0]=P[i],[x1,z1]=P[j]; new Puffer(3).fertig(x1+Q); frei(z1)");
    pruef("freie Namen: Klasse, Methode und das zweite Muster einer Deklaration sind eigene Namen, Q und frei bleiben frei", fk2.has("Q") && fk2.has("frei") && fk2.has("P") && !["Puffer", "fertig", "x1", "z1", "n"].some((n) => fk2.has(n)), [...fk2].join(",")); // prettier-ignore
    const hs = [
        "const P={a:2,b:0.5};",
        "const M={steel:new THREE.MeshStandardMaterial({color:0x8a8f96}),stahl:new THREE.MeshStandardMaterial({color:0x8a8f97})};",
        "function box(w,h,d,m){return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);}",
        "function B(x,y,z,w,h,d,m){const o=box(w,h,d,m);o.position.set(x,y,z);return o;}",
        "function d(p){return {s:p.a*p.b};}",
        "function law(D,p){return D.s+p.a;}",
        "function rauschen(){return Math.random();}",
        "function setze(k){P.k=k;}",
        "let DER=d(P);",
        "function bau(){DER=d(P);/*" + "ein Bauer ist lang, eine Hülle unter 400 Zeichen wäre selbst ein Helfer ".repeat(6) + "*/return [B(0,1,2,.5,.5,.5,M.steel), law(DER,P), rauschen()];}", // prettier-ignore
    ].join("\n"); // prettier-ignore
    const lab = labAusLinear(linAusHex(0x8a8f96));
    const H = hebeQuelle(hs, "probe", { tafel: [{ name: "steel", lab, unbelichtet: false }], zwilling: () => null });
    pruef("Reinheit transitiv: B ruft box → THREE, setze schreibt P, law und d rein", /THREE/.test(H.grund.get("B") || "") && /schreibt P/.test(H.grund.get("setze") || "") && !H.grund.get("law") && !H.grund.get("d"), [...H.grund].map((x) => x.join(":")).join(" ")); // prettier-ignore
    const ex = { exports: {} };
    let zwei = [];
    try {
        vm.runInNewContext(H.blatt, { module: ex, Math, Object, console: { log() {} } });
        const e = ex.exports;
        e.saeen({ saat: 7 });
        const r1 = e.rauschen();
        e.saeen({ saat: 7 });
        const r2 = e.rauschen();
        e.saeen({ saat: 8 });
        zwei = [r1, r2, e.rauschen(), e.law({ s: 1 }, { a: 2 })];
    } catch (e) {
        zwei = [String(e.message)];
    }
    pruef("Blatt läuft im leeren Kontext, Zufall an p.saat (7 → gleich, 8 → anders), law rechnet 3", zwei.length === 4 && zwei[0] === zwei[1] && zwei[0] !== zwei[2] && zwei[3] === 3 && H.zufallStellen === 1, zwei.join(",") + " Stellen " + H.zufallStellen); // prettier-ignore
    const tl = H.teile.find((x) => x.helfer === "B");
    pruef("Teile-Liste: B(0,1,2,.5,.5,.5,M.steel) trägt Form, Lage, Maß und Stoff steel", tl && /box|quader/i.test(tl.form) && /"x":"0".*"z":"2"/.test(JSON.stringify(tl.lage)) && /\.5/.test(JSON.stringify(tl.mass)) && tl.stoff === "steel", JSON.stringify(H.teile)); // prettier-ignore
    const st = JSON.stringify(H.stoffe);
    pruef("Stoff: steel trifft die Tafel, stahl ist ein gezählter Vorschlag steel mit ΔE00 < 1", H.stoffe.length === 2 && /Tafel/.test(st) && /Vorschlag/.test(st) && H.stoffe.every((s) => /steel/.test(JSON.stringify(s))), st.slice(0, 200)); // prettier-ignore
    const zw = zwillingName("// Gesetz (law des Entwurfs), ohne Welt\nfunction kernLaw(D,p){}\n// x: smooth(1) des Entwurfs\nfunction glatt(){}", "law", "@@");
    const zs = zwillingName("// Notiz: smooth(1, 2) des Entwurfs\nfunction glatt(){}", "smooth", "@@");
    pruef("Zwilling aus dem Kommentar: law → kernLaw, ein Ruf smooth(…) in der Notiz nennt keinen", zw && zw.kname === "kernLaw" && !zs, JSON.stringify([zw, zs]));
    const glz = (f) => {
        H.zwF = new Map([["law", { f, kname: "kernLaw", wo: "probe" }]]);
        const A = abgleichBlatt("probe", 5, { H });
        const g = A.gesetze.find((x) => x.name === "law");
        return g ? g.gleich + "/" + g.punkte : "fehlt";
    };
    const gl = [glz((D, p) => D.s + p.a), glz((D, p) => D.s + p.a + 1)];
    pruef("allgemeiner Abgleich: law(DER,P) mit DER aus der Zuweisung im Rufer — Zwilling gleich 5/5, verschoben 0/5", gl[0] === "5/5" && gl[1] === "0/5", gl.join(" ")); // prettier-ignore
    // A74 die Hülle: der Anlauf der Seite füllt den Zustand, Stellvertreter rufen eine Schnittstelle ohne Rufstelle, der Lauf löst die
    // offene Stoff-Rolle, ein Bauer ohne return ist kein Helfer, das Blatt baut in node die Teile (Fake statt Attrappe, Fowler 2004)
    const hh = [
        "const P={a:2};",
        "const M={steel:new THREE.MeshStandardMaterial({color:0x8a8f96})};",
        "const scene=new THREE.Scene();",
        "let gK=null;",
        "function box(w,h,d,m){return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);}",
        "function wandMat(){return M.steel;}",
        "function baue(){gK=new THREE.Group();const o=box(1,1,1,wandMat());o.position.set(0,2,0);gK.add(o);gK.add(new THREE.Mesh(new THREE.SphereGeometry(0.1),M.steel));scene.add(gK);/*" + "ein Bauer der Seite ".repeat(20) + "*/}", // prettier-ignore
        "function fmt(pp){return pp.step>=1?'a':'b';}",
        "function wirf(){throw new Error('probe wirft');}",
        "function warte(){return new Promise(function(r){setTimeout(r,1e9);});}",
        "if(P.a>1){baue();}",
        "else{gK=null;}",
        "requestAnimationFrame(function t(){requestAnimationFrame(t);});",
        "unbekannt.machWas();",
    ].join("\n"); // prettier-ignore
    const t74 = Date.now();
    const H2 = hebeQuelle(hh, "probe", { tafel: [{ name: "steel", lab, unbelichtet: false }], zwilling: () => null });
    const ms74 = Date.now() - t74;
    const an = H2.anlauf || [];
    pruef("Anlauf: drei Anweisungen der obersten Ebene (if … else ist EINE), alle ohne Wurf — unbekannt wird Attrappe, rAF endet", an.length === 3 && /else/.test(an[0].s) && an.every((a) => a.lauf) && ms74 < 5000, JSON.stringify(an.map((a) => [a.zeile, a.lauf, a.grund])) + " " + ms74 + " ms"); // prettier-ignore
    const li = (n) => H2.liste.find((f) => f.name === n) || {};
    pruef("Stellvertreter: fmt(pp) ohne Rufstelle läuft mit einer Attrappe für pp, wirf wird beim Namen mit Grund genannt, warte bleibt endlich", li("fmt").lauf && H2.mitStellvertreter.has("fmt") && !li("wirf").lauf && /probe wirft/.test(li("wirf").grund) && li("warte").lauf, JSON.stringify(H2.liste.map((f) => [f.name, f.lauf, f.grund]))); // prettier-ignore
    const tb = H2.teile.find((x) => x.helfer === "box");
    pruef("Stoff aus dem Lauf: box(1,1,1,wandMat()) trägt steel, die Rolle gelöst an der Zeile des Rufs", tb && tb.stoff === "steel" && tb.stoffQuelle === "Lauf", JSON.stringify(H2.teile)); // prettier-ignore
    pruef("Helfer: baue baut ohne return und ist kein Helfer, box ist einer", !H2.teile.some((x) => x.helfer === "baue") && !!tb, JSON.stringify(H2.teile.map((x) => x.helfer))); // prettier-ignore
    const ex2 = { exports: {} };
    let tv = [];
    try {
        vm.runInNewContext(H2.blatt, { module: ex2, Math, Object, console: { log() {} } });
        tv = ex2.exports.teileVon(ex2.exports.scene, ex2.exports.M); // die Stoff-Tafel der Seite nennt den Namen
    } catch (e) {
        tv = [String(e.message)];
    }
    const tq = tv.find((x) => x && x.form === "Box") || {};
    pruef("Blatt in node: der Anlauf baut die Szene, teileVon nennt Box Maß 1·1·1 auf Lage 0·2·0 aus steel und die Kugel", tv.length === 2 && JSON.stringify(tq.mass) === "[1,1,1]" && JSON.stringify(tq.lage) === "[0,2,0]" && tq.stoff === "steel" && tv.some((x) => x.form === "Sphere"), JSON.stringify(tv)); // prettier-ignore
    const v3 = blattWelt().THREE;
    const vek = new v3.Vector3(1, 2, 3).clone().sub(new v3.Vector3(1, 1, 1));
    const ecken = new v3.BoxGeometry(1, 1, 1).getAttribute("position");
    pruef("Teile-Schreiber: Vector3.clone ist ein Vektor (sub rechnet 0·1·2), die Ecken-Tafel ist leer und lesbar", vek.x === 0 && vek.y === 1 && vek.z === 2 && ecken && ecken.count === 0 && ecken.getX(0) === 0, JSON.stringify(vek) + " " + JSON.stringify(ecken && ecken.count)); // prettier-ignore
    const bzt = saugBlock({ text: "var PARAMETER={a:{v:1}};function derive(p){return {};}function lehren(p){return [];}function build(p,n){if(n>0.5)for(;;){}return {indices:[0,1,2]};}", zeile: 1 }); // prettier-ignore
    pruef("BAU unter der Zeitgrenze: Nähe 1 reißt laut, 0,05 und 0,3 gebaut, die Antwort hängt nicht", bzt.bau && /Zeitgrenze/.test(bzt.bau[0].fehler || "") && !bzt.bau[1].fehler && !bzt.bau[2].fehler && bzt.fehler.some((f) => /^BAU Naehe 1/.test(f)), JSON.stringify(bzt.bau)); // prettier-ignore
    // A95: der Mutant „Schleife ohne Fortschritt" in lehren (Z. 13 des Werks) — die Wache reißt binnen der Frist und nennt Zeile und Kette
    const t95 = Date.now();
    const shl = saugBlock({ text: "var PARAMETER={a:{v:1}};\nfunction derive(p){return {};}\nfunction build(p,n){return [];}\nfunction lehren(p){var x=0;\nwhile(x<1){x=Math.sqrt(x*x);}\nreturn [];}", zeile: 10 }, [1], Date.now() + 500); // prettier-ignore
    const shlF = shl.fehler.find((f) => /^lehren\(p\) riss/.test(f)) || "";
    pruef("WACHE: die Schleife ohne Fortschritt in lehren endet binnen 1,5 s mit Zeile und Ort", /Z\. 1[34] in lehren/.test(shlF) && Date.now() - t95 < 1500, shlF + " · " + (Date.now() - t95) + " ms"); // prettier-ignore
    pruef("WACHE: ohne Probe im Block sagt die Kette es laut", /unbekannter Zeile/.test(stapelImBlock({ nodes: [{ id: 1, callFrame: { url: "x", functionName: "f", lineNumber: 0 } }], samples: [1] })) && /unbekannter Zeile/.test(stapelImBlock(null))); // prettier-ignore
    // A78: der Farbraum (r128 + sRGB-Ausgabe → linear, r152 → sRGB, ohne Version → sRGB) und der Nerv am Beton (provoziert → feuert, im Band → still)
    const fr = [entwurfFarbraum('<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"></script>R.outputEncoding=THREE.sRGBEncoding;'), entwurfFarbraum("three@0.152.0/build R.outputEncoding=THREE.sRGBEncoding;"), entwurfFarbraum("three@0.128.0/x"), entwurfFarbraum("")]; // prettier-ignore
    pruef("Farbraum: r128 mit sRGB-Ausgabe hält linear, r152 und r128 ohne sRGB-Ausgabe und ohne Version sRGB; 0x3f4854 → 0x88919b", fr.map((x) => x.linear).join() === "true,false,false,false" && srgbHexAusLinear(0x3f4854) === 0x88919b && srgbHexAusLinear(0x353c46) === 0x7e858f, JSON.stringify(fr) + " " + srgbHexAusLinear(0x3f4854).toString(16)); // prettier-ignore
    const nv = [stoffAlbedoImBand("betonH", 0x3f4854), stoffAlbedoImBand("betonH", 0x88919b), stoffAlbedoImBand("steel", 0x101010)];
    pruef("Nerv stoffAlbedoImBand: Beton linear-als-sRGB (Y 0,063) feuert, sRGB (Y 0,278) still, Stahl nie", /0,063|0\.063/.test(nv[0]) && !nv[1] && !nv[2], JSON.stringify(nv)); // prettier-ignore
    const hr = hebeQuelle('<script src="three@0.128.0/build/three.min.js"></script><script>R.outputEncoding=THREE.sRGBEncoding;const M={beton:new THREE.MeshStandardMaterial({color:0x3f4854})};</script>', "probe", { tafel: [{ name: "beton", lab: [60, 0, 0], unbelichtet: false }], zwilling: () => null }); // prettier-ignore
    pruef("Heben r128: beton kommt als sRGB 0x88919b, der Nerv steht still", hr.stoffe.length === 1 && /^0x88919b/.test(hr.stoffe[0].farbe) && !hr.stoffe[0].bruch, JSON.stringify(hr.stoffe)); // prettier-ignore
    const sh = [entwurfFarbraum("c.getContext('webgl2');c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,st);"), entwurfFarbraum("getContext('webgl2');o=pow(c,vec3(1./2.2));"), entwurfFarbraum("getContext('webgl2');o=c;")]; // prettier-ignore
    pruef("Farbraum Shader: sRGB-Kurve und Gamma 2,2 rechnen linear, ohne Kodierung ist es Ausgabe", sh.map((x) => x.shader + "/" + x.linear).join() === "true/true,true/true,true/false" && /IEC 61966/.test(sh[0].grund) && /2,2/.test(sh[1].grund), JSON.stringify(sh)); // prettier-ignore
    const la = { stoff: "Mittel 28 Stoffe", F: 0.27, N: 0.28, U: 0.16, kurve: "ACESFilmic", k: 1.04, nebel: null }; // die Bühne des Aufzugs
    const lr = entwurfLichtAnteile(la, 61.8), lb = entwurfLichtAnteile({ ...la, N: -0.1 }, 61.8); // prettier-ignore
    pruef("Glieder des Lichts an der Bühne des Aufzugs: Neben + Umgebung + Tonkurve erklären ≥ 22 von 28 L*, die Nebenlichter sind das größte, der Nerv still", lr && lr.summe >= 22 && lr.stufen.reduce((m, s) => (s.dL > m.dL ? s : m)).glied === "Nebenlichter" && !lichtAnteilHaelt(lr, 61.8), JSON.stringify(lr)); // prettier-ignore
    pruef("Nerv lichtAnteil feuert, wenn ein Nebenlicht beim Wegnehmen hellt", /NERV lichtAnteil/.test(lichtAnteilHaelt(lb, 61.8) || ""), JSON.stringify(lb)); // prettier-ignore
    // A78 das Foto im Licht der Welt: L* in der Maske (Weiß 100, sRGB-Grau 119 → 50,0, Schwarz außerhalb zählt nicht) · der Zeuge
    const lp = { W: 2, H: 2, u8: Uint8Array.from([255, 255, 255, 255, 119, 119, 119, 255, 0, 0, 0, 255, 0, 0, 0, 255]) }; // prettier-ignore
    const lm = lMittelMaske(lp, Uint8Array.from([255, 255, 255, 255, 255, 255, 0, 0, 0, 0, 0, 0]));
    pruef("lMittelMaske: Weiß und sRGB-Grau 119 in der Maske mitteln (100 + 50,0) / 2, das Schwarz außerhalb zählt nicht", Math.abs(lm - 75) <= 0.2, String(lm)); // prettier-ignore
    pruef("Nerv weltFoto: gemessen 31 ↔ gerechnet 27,6 still, 45 ↔ 27,6 feuert mit Täter", !weltFotoHaelt(31, 27.6) && /NERV weltFoto.*Täter/.test(weltFotoHaelt(45, 27.6) || ""), String(weltFotoHaelt(45, 27.6))); // prettier-ignore
    // A82 das Vorkommen: Saat und Tag des Jahres tragen, Kultur ist Lücke mit Vorschlag, jede Achse hat Datei:Zeile, der Nerv still · provoziert feuert er
    const vk = vorkommen(saugQuelltext(""), { K: { PARAMETER: [{ name: "saat", bereich: [0, 9] }, { name: "r", bereich: [1, 3] }, { name: "dicke" }] } }, '<label>Tag des Jahres <input id="doy" type="range" min="1" max="365"></label>'); // prettier-ignore
    const va = (n) => vk.achsen.find((a) => a.achse === n);
    pruef("Vorkommen: 9 Achsen mit Leser an Datei:Zeile, Saat und Jahreszeit tragen, Kultur Lücke mit p.kultur, r Regler, dicke Konstante, Nerv still", vk.achsen.length === VORKOMMEN.length && vk.achsen.every((a) => /:\d+$/.test(a.welt)) && va("Saat").zustand === "trägt" && va("Jahreszeit").entwurf[0] === "doy" && va("Kultur").zustand === "Lücke" && /p\.kultur/.test(va("Kultur").vorschlag) && vk.parameter.r.art === "regler" && vk.parameter.dicke.art === "konstante" && !vorkommenHaelt(vk), JSON.stringify(vk.achsen.map((a) => a.achse + ":" + a.zustand))); // prettier-ignore
    const vb = { achsen: [Object.assign({}, vk.achsen[0], { welt: "x.js:? (Leser verschoben: y)" })], parameter: { q: { art: "?" }, w: { art: "welt", achse: "Mond" } } };
    pruef("Nerv vorkommen feuert: Achse ohne Leser, Parameter ohne Art, Welt-Parameter ohne Achse (3 Risse, Täter VORKOMMEN)", /NERV vorkommen probe: 3 Riss.*Täter .*VORKOMMEN/.test(vorkommenHaelt(vb, "probe") || ""), String(vorkommenHaelt(vb, "probe"))); // prettier-ignore
    const bh = bindungMit({ weg: "Hand", parameter: { gattung: { art: "welt", feld: "Hand" } } }, "probe", vk);
    pruef("Bindung: die Hand-Zeile bleibt, das Vorkommen ergänzt saat, doy und 9 Achsen", bh.weg === "Hand" && bh.parameter.gattung.feld === "Hand" && bh.parameter.saat.art === "welt" && bh.parameter.doy.achse === "Jahreszeit" && Object.keys(bh.vorkommen).length === VORKOMMEN.length, JSON.stringify(Object.keys(bh.parameter))); // prettier-ignore
    // A78 `haengt` trägt: „Klima · Jahreszeit · Tageszeit“ trägt drei Achsen, „Zeit (Stunden bis Monate): Welt-Uhr t“ die Tageszeit, nie die Jahreszeit; ein Satz ohne Achse reißt den Nerv
    const vh = vorkommen(saugQuelltext(""), { K: { PARAMETER: [{ name: "temperatur", bereich: [-5, 38], haengt: "Klima · Jahreszeit · Tageszeit" }, { name: "stunden", bereich: [0, 2400], haengt: "Zeit (Stunden bis Monate): Welt-Uhr t" }, { name: "korn", bereich: [1, 9], haengt: "Ort · Gestein" }, { name: "x", bereich: [0, 1], haengt: "Gestein" }] } }); // prettier-ignore
    const vt = (n) => vh.achsen.find((a) => a.achse === n).entwurf;
    pruef("haengt: temperatur trägt Standort+Jahreszeit+Tageszeit, stunden nur Tageszeit, korn Ort, Epoche leer, „Gestein“ allein reißt den Nerv (1 Riss)", vt("Standort").includes("temperatur") && vt("Jahreszeit").join() === "temperatur" && vt("Tageszeit").join() === "temperatur,stunden" && vt("Ort").join() === "korn" && !vt("Epoche").length && /1 Riss.*x hängt an „Gestein“ ohne Achse/.test(vorkommenHaelt(vh, "probe") || ""), JSON.stringify(vh.achsen.map((a) => a.achse + ":" + a.entwurf.join("+"))) + " " + vorkommenHaelt(vh, "probe")); // prettier-ignore
    const bhg = bindungMit(null, "probe", vh);
    pruef("Bindung trägt haengt und die Achsen des Satzes (temperatur → Standort, Jahreszeit, Tageszeit)", bhg.parameter.temperatur.haengt === "Klima · Jahreszeit · Tageszeit" && bhg.parameter.temperatur.achsen.join() === "Standort,Jahreszeit,Tageszeit", JSON.stringify(bhg.parameter.temperatur)); // prettier-ignore
    // A84 das Alter: „Jahre seit Keimung“ trägt das Alter (nie die Epoche), „Zeit · Jahrhunderte (seit dem Brand)“ mit unitCentury und Ereignis
    // Brand, „Zeit · Sekunden“ die Tageszeit, alter_Ma bleibt Epoche; ein Alter ohne Einheit und Ereignis reißt den Nerv
    const vz = vorkommen(saugQuelltext(""), { K: { PARAMETER: [{ name: "alter", bereich: [0, 400], einheit: "Jahre seit Keimung (je Keimling)" }, { name: "krone", bereich: [0, 30], haengt: "Zeit · Jahrhunderte (seit dem Brand)" }, { name: "wind", bereich: [0, 1], haengt: "Zeit · Sekunden" }, { name: "alter_Ma", bereich: [0, 4000] }] } }); // prettier-ignore
    const vza = (n) => vz.achsen.find((a) => a.achse === n);
    pruef("Alter: alter und krone tragen das Alter (Jahr · Jahrhundert, Ereignis Keimung · Brand), wind die Tageszeit, alter_Ma die Epoche, Nerv still", vza("Alter").entwurf.join() === "alter,krone" && vza("Alter").massstab.krone.einheiten.join() === "unitCentury" && vza("Alter").massstab.krone.ereignis === "brand" && vza("Alter").massstab.alter.einheiten.join() === "unitYear" && vza("Tageszeit").entwurf.includes("wind") && vza("Epoche").entwurf.join() === "alter_Ma" && !vorkommenHaelt(vz), JSON.stringify(vz.achsen.map((a) => a.achse + ":" + a.entwurf.join("+"))) + " " + vorkommenHaelt(vz)); // prettier-ignore
    const vzb = { achsen: [{ achse: "Alter", welt: "a.js:1", entwurf: ["d"], massstab: { d: alterMassstab("Dauer") } }], parameter: {} };
    pruef("Nerv vorkommen feuert: ein Alter-Träger ohne Einheit und Ereignis (1 Riss); 730,485 Tage sind 2 Jahre", /1 Riss.*Alter-Träger d ohne Einheit/.test(vorkommenHaelt(vzb, "probe") || "") && Math.abs(alterInEinheit(730.485, "unitYear") - 2) < 1e-9, String(vorkommenHaelt(vzb, "probe"))); // prettier-ignore
    // A89 die Glieder der Bühne: Würfel-Grund + dünner Nebel am Motiv (T ≥ 0,98) trägt; Color-Grund ist kein geschlossener; dichter Nebel trägt nicht
    const gm = buehneGlieder("scene.background=cubeRT.texture;scene.fog=new THREE.FogExp2(FOG_COL,0.0007);", 20.7);
    const gf = buehneGlieder("scene.background=new THREE.Color(0x070b10);scene.fog=new THREE.FogExp2(0x070b10,0.05);", 20);
    const gd = buehneGlieder("scene.background=tex;scene.fog=new THREE.FogExp2(c,0.05);", 20);
    pruef("Glieder: Würfel geschlossen + Nebel T 0,9998 trägt · Color „farbe“ trägt nicht · dichter Nebel T 0,3679 trägt nicht", gm.grund === "geschlossen" && gm.nebel.T === 0.9998 && gm.traegt.nebel && gf.grund === "farbe" && !gf.traegt.nebel && gd.grund === "geschlossen" && gd.nebel.T === 0.3679 && !gd.traegt.nebel, JSON.stringify([gm, gf, gd])); // prettier-ignore
    // A89 das Auge: coc des Halbbilds (Faktor 2), z_f = |CAM_BASE − FOCUS_A|; ohne coc kein Glied; der Nerv feuert auf ein Bild ohne Unschärfe
    const gAuge = buehneGlieder("scene.background=cubeRT.texture;const CAM_BASE=new V3(4,12.2,14),FOCUS_A=new V3(0.5,7.6,-0.5);const rtHalf=1;float coc(float z){};const k=Hh/1080;dofUniforms.uScale.value=520*k;dofUniforms.uMax.value=Math.max(12,42*k);sun.map=gobo;", 20.71, [4, 12.2, 14]); // prettier-ignore
    const pa = { zf: 15.61, zGrund: 160, h: 760, cocFokus: 0, cocGrund: zerstreuung(160, 15.61, gAuge.schaerfe) * 760 };
    pruef("Auge: c0 0,0617 · Deckel 0,0778 · Fokus 0,754 trägt, Gobo Lochkamera; Nerv still am Gesetz, feuert auf coc 0 am Grund und ohne Bild", gAuge.schaerfe && gAuge.schaerfe.c0 === 0.0617 && gAuge.schaerfe.max === 0.0778 && gAuge.schaerfe.fokusRel === 0.754 && gAuge.traegt.schaerfe && gAuge.traegt.gobo && !gm.schaerfe && !gm.traegt.schaerfe && !schaerfeHaelt(gAuge.schaerfe, pa) && /schaerfeHaelt/.test(schaerfeHaelt(gAuge.schaerfe, { ...pa, cocGrund: 0 }) || "") && /fehlt/.test(schaerfeHaelt(gAuge.schaerfe, null) || ""), JSON.stringify(gAuge)); // prettier-ignore
    const gb = gAuge.gobo, gbStill = gb && { an: 1, dJeH: 1 / gb.krone, anteil: gb.anteil };
    pruef("Gobo: Lochkamera 1:107,5 (Sonne 0,533°), Fleck in 24 m = 0,223 m; Nerv still am Gesetz, feuert ohne Bild, auf falsche Kegel-Breite und falschen Anteil", gb && Math.abs(gb.krone - 107.5) < 0.5 && Math.abs(sonnenFleck(24).d - 0.2233) < 0.002 && !goboHaelt(gb, gbStill) && /fehlt/.test(goboHaelt(gb, null) || "") && /goboHaelt/.test(goboHaelt(gb, { ...gbStill, dJeH: 2 / gb.krone }) || "") && /goboHaelt/.test(goboHaelt(gb, { ...gbStill, anteil: 0.4 }) || "") && goboHaelt(null, gbStill) === null, JSON.stringify(gb)); // prettier-ignore
    // A97 der Kontext ohne Interceptor: 2 Mio. Rufe einer Block-Funktion mit Math.imul — im Kontext mit Abfang-Haken Faktor ≥ 35
    const flink = saugBlock({ text: "var PARAMETER={a:{v:1}};\nfunction derive(p){return {};}\nfunction h(i){return Math.imul(i,2654435761)>>>0;}\nfunction build(p,n){var s=0;for(var i=0;i<2e6;i++)s+=h(i)&1;return {dreiecke:1+(s&1)};}\nfunction lehren(p){return [{name:'a',ok:true}];}", zeile: 1 }, [1]); // prettier-ignore
    pruef("Kontext ohne Interceptor: 2 Mio. Rufe einer Block-Funktion unter 250 ms", flink.bau && !flink.bau[0].fehler && flink.bau[0].ms < 250 && !flink.fehler.length, JSON.stringify(flink.bau) + " " + flink.fehler.join(" | ")); // prettier-ignore
    // A97 der Wurf nennt Klasse und Zeile; p bleibt p (derive mischt nicht in p — dichte: ARTEN[p.art] warf „reinekeB“)
    const wurf = saugBlock({ text: "var PARAMETER={art:{wert:0},h:{wert:1}};\nvar ARTEN=[{k:2}];\nfunction derive(p){return {art:ARTEN[p.art]};}\nfunction build(p,n){var a=ARTEN[p.art].k;\nvar s=p.stufe.hoehe;\nreturn {dreiecke:a};}\nfunction lehren(p){return {pruefungen:[{titel:'k',ok:ARTEN[p.art].k===2},{titel:'x',ok:false}]};}", zeile: 10 }, [1]); // prettier-ignore
    pruef("Wurf: „Feld fehlt .hoehe · Z. 14 in build“, p bleibt p, Lehren aus dem Feld pruefungen 1 von 2 (falsch: x)", /Feld fehlt \.hoehe · Z\. 14 in build/.test((wurf.bau && wurf.bau[0].fehler) || "") && wurf.lehren && wurf.lehren.n === 1 && wurf.lehren.m === 2 && wurf.lehren.falsch[0] === "x", JSON.stringify(wurf.bau) + " " + JSON.stringify(wurf.lehren)); // prettier-ignore
    // A97 die Nähe in der Einheit des Werks
    const nl = (t) => naeheLeiter(t).stufen.map((s) => s.etikett).join("/");
    const nz = nl("function build(p, naehe = 1000) { return naehe; }"), nr = nl("function build(p, naehe) {\n  naehe = naehe || standardNaehe(1080);\n  const k = naehe.kamera; }"); // prettier-ignore
    const no = nl("function build(p, naehe) { const n = Object.assign({ b: 1 }, naehe || {}); }\nfunction lehren(p) { build(p, { b: 480, h: 270 }); }"), nVor = nl("function build(p, naehe = {}) { const n = { ...naehe }; }"), n1 = nl("function build(p, n) { return 64 * n; }\nfunction f(n) { return n.x; }"); // prettier-ignore
    pruef("Nähe: = 1000 → 1000/300/50 · || standardNaehe(1080) → 1080/324/54 · Objekt → der eigene Ruf · {} → Vorgabe · ohne Kopf 1/0,3/0,05", nz === "1000/300/50" && nr === "standardNaehe(1080)/standardNaehe(324)/standardNaehe(54)" && no === "eigener Ruf Z.2" && nVor === "Vorgabe des Werks" && n1 === "1/0.3/0.05", [nz, nr, no, nVor, n1].join(" · ")); // prettier-ignore
    // A97 der Einbau: wortgleich hinein, zahlengleich bewiesen; die veränderte Konstante, der Schatten und die Hand feuern
    const ein = "<script>\n// KERN-ANFANG\nconst K = 3;\nconst PARAMETER = [{ name: 'r', bereich: [1, 3], wert: 2 }];\nfunction derive(p) { return { d: p.r * K, z: Math.random() }; }\nfunction build(p, naehe = 1) { return { pos: new Float32Array([K, naehe, Math.random()]) }; }\nfunction lehren(p) { return [{ name: 'k', ok: derive(p).d === 6 }]; }\nif (typeof module !== 'undefined') module.exports = { derive };\n// KERN-ENDE\n</script>"; // prettier-ignore
    const EK = einbauKern(ein);
    const wirt0 = "(function () {\n    const N = {};\n    function rand() { return 4; }\n    Object.assign(N, {\n        rand,\n    });\n})();\n";
    const L0 = einbauLegen(wirt0, "PROBE", einbauBlock("PROBE", "probe", EK.kern, EK.namen, null, "0123456789ab"));
    const fe = Date.now() + BLOCK_MS;
    const EA = einbauLauf(kernBlock(ein).text, "({ " + EK.namen.join(", ") + " })", fe);
    const V0 = einbauVergleich(EA, einbauLauf(namensraumAus(L0.text, "PROBE").text, "PROBE", fe), EK.namen, "0.05", fe);
    pruef("Einbau: 5 Namen ohne module.exports, neu vor Object.assign, 8 von 8 Differenz 0, zweiter Lauf steht gleich", EK.namen.join() === "K,PARAMETER,derive,build,lehren" && L0.art === "neu" && L0.text.indexOf("PROBE-ENDE") < L0.text.indexOf("Object.assign(N") && V0.gleich === 8 && V0.von === 8 && einbauLegen(L0.text, "PROBE", einbauBlock("PROBE", "probe", EK.kern, EK.namen, null, "0123456789ab")).art === "gleich", EK.namen.join() + " · " + L0.art + " · " + V0.gleich + "/" + V0.von); // prettier-ignore
    // die Mutante „der Rumpf ab Spalte 0“ (felswand 16.12.): `const innen` in einer Funktion ist kein Name des Kerns
    const EZ = einbauKern("<script>\n// KERN-ANFANG\nfunction zeichne(b) {\nconst innen = b + 1;\n  return { innen };\n}\nconst K = 2;\n// KERN-ENDE\n</script>"); // prettier-ignore
    pruef("Einbau: der Rumpf ab Spalte 0 trägt keinen Namen des Kerns (zeichne, K — nie innen)", EZ.namen.join() === "zeichne,K", EZ.namen.join()); // prettier-ignore
    const spalte0 = (L0.text.match(/^(const|let|var|function|async function|class) [A-Za-z_$]/gm) || []).length;
    const vorl = einruecken("const a = `x\n  y`;\n/* b\nc */ const d = '`';\nconst e = 1;");
    pruef("Einbau: der Block trägt keine Bindung an Spalte 0 (die Hülle läse den Kern als klassisches Buch, der heiße Tausch fiele kalt), die Vorlage bleibt wortgleich", spalte0 === 0 && /^(const|function) /m.test(EK.kern) && vorl === "        const a = `x\n  y`;\n        /* b\n        c */ const d = '`';\n        const e = 1;", "Spalte 0 im Wirt: " + spalte0 + " · " + JSON.stringify(vorl).slice(0, 120)); // prettier-ignore
    const V1 = einbauVergleich(EA, einbauLauf(namensraumAus(L0.text.replace("const K = 3;", "const K = 4;"), "PROBE").text, "PROBE", fe), EK.namen, "0.05", fe);
    const A0 = einbauLegen(wirt0.replace("        rand,\n", ""), "PROBE", einbauBlock("PROBE", "probe", EK.kern, EK.namen, null, "0123456789ab")); // prettier-ignore
    pruef("Einbau: PROBE meldet sich im Object.assign(N) an, ohne Anmeldung wird „gleich“ zu „angemeldet“", /Object\.assign\(N, \{\n {8}PROBE,\n {8}rand,/.test(L0.text) && /PROBE,\n {4}\}\)/.test(A0.text) && anmelden({ text: wirt0, art: "gleich" }, "PROBE").art === "angemeldet", L0.art + " · " + A0.art); // prettier-ignore
    const B0 = einbauBuehne(ein.replace("</script>", "import * as THREE from 'three/webgpu';\nconst w = build(standard());\nwindow.X = w;\n</script>"), EK, "PROBE", "probe", "probe-core.js"); // prettier-ignore
    const B1 = einbauBuehne(ein.replace("</script>", "const w = build({});\n</script>"), EK, "PROBE", "probe", "probe-core.js");
    pruef("Bühne: wortgleich nach KERN-ENDE, build aus dem Kern, ohne three/webgpu-Import feuert", !B0.fehler && B0.namen === 1 && /export async function bauer/.test(B0.text) && /window\.X = w;/.test(B0.text) && !!B1.fehler, (B0.fehler || B0.namen) + " · " + (B1.fehler || "still")); // prettier-ignore
    const B2 = einbauBuehne(ein.replace("</script>", "const gl = document.getElementById('c').getContext('webgl2');\nconst w = build({});\nrequestAnimationFrame(() => gl.clear(0));\n</script>").replace("<script", '<canvas id="c"></canvas>\n<script'), EK, "PROBE", "probe", "probe-core.js"); // prettier-ignore
    pruef("Bühne: die Leinwand-Seite (WebGL ohne three) wird eine Tafel mit ihrem Bild — ART leinwand, der Rumpf wortgleich, der Takt gedeckelt", !B2.fehler && B2.leinwand === "c" && /export const ART = "leinwand"/.test(B2.text) && /export async function bauer/.test(B2.text) && /requestAnimationFrame\(\(\) => gl\.clear\(0\)\);/.test(B2.text) && LEINWAND.bilder === 600, B2.fehler || B2.leinwand + " · " + B2.zeilen + " Zeilen"); // prettier-ignore
    // A128 das Werk ohne Erklärung: die Bühne trägt die Regel der Maske wortgleich (zwei Funktionen, three als __THREE, kein window) und die
    // Einheit der Seite; die Regel selbst feuert: ein Netz über 40 m ist Bühne, ein Würfel von 1 m Werk, eine Platte von 60 m unter ihm Boden
    const RG = werkRegelDerMaske() || "";
    const rgLauf = (() => { try { const V = function (x, y, z) { this.x = x || 0; this.y = y || 0; this.z = z || 0; }; const Box = function () { this.min = null; this.max = null; }; Box.prototype = { setFromObject(o) { this.min = o.k ? [0, 0, 0] : null; this.max = o.k ? o.k.slice() : null; return this; }, getSize(v) { const m = this.max || [0, 0, 0], n = this.min || [0, 0, 0]; v.x = m[0] - n[0]; v.y = m[1] - n[1]; v.z = m[2] - n[2]; return v; }, isEmpty() { return !this.max; }, union(b) { if (!b.max) return this; if (!this.max) { this.min = b.min.slice(); this.max = b.max.slice(); } else for (let i = 0; i < 3; i++) { this.min[i] = Math.min(this.min[i], b.min[i]); this.max[i] = Math.max(this.max[i], b.max[i]); } return this; }, clone() { const b = new Box(); b.min = this.min && this.min.slice(); b.max = this.max && this.max.slice(); return b; } }; const netz = (k) => ({ isMesh: true, k, material: {} }), w = netz([1, 1, 1]), platte = netz([60, 0.5, 60]), fern = netz([50, 50, 50]), sz = { traverseVisible(f) { [w, platte, fern].forEach(f); } }; const G = new Function("__THREE", "__azE", "netze", "sz", RG + " const W = {}, wand = { isMesh: true, k: [0.14, 21, 6], material: {}, parent: W }; return { aus: netze.map((o) => __azWerkAus(o, null)), erklaert: [__azWerkAus(wand, W), __azWerkAus(netze[0], W)], boden: __azBoden(sz, null).size };"); return JSON.stringify(G({ Box3: Box, Vector3: V, BackSide: 1 }, 1, [w, platte, fern], sz)); } catch (e) { return "Riss: " + e.message; } })(); // prettier-ignore
    pruef("Bühne: das Werk ohne Erklärung liest die Regel der Maske (wortgleich, __THREE, kein window), die Einheit der Seite steht; Würfel 1 m Werk, Platte 60 m und Netz 50 m Bühne; im ERKLÄRTEN Werk ist die Wand 0,14 × 21 m Werk, ein Netz draußen Bühne", /const __azWerkAus=function/.test(B0.text || "") && /__azBoden\(__s0, null\)/.test(B0.text || "") && /gruppe\.userData\.einheit = 1;/.test(B0.text || "") && !/window\.__az/.test(B0.text || "") && rgLauf === '{"aus":[false,true,true],"erklaert":[false,true],"boden":0}', RG.length + " Zeichen · " + rgLauf); // prettier-ignore
    pruef("Einbau: K = 4 im Kern feuert an K, derive, build, lehren (4 von 8)", V1.gleich === 4 && ["K", "derive(p)", "build(p, 0.05)", "lehren(p)"].every((n) => V1.pruef.find((x) => x.name === n && !x.ok)), V1.pruef.filter((x) => !x.ok).map((x) => x.name).join(",")); // prettier-ignore
    const fk = [...freieNamen(ohneText(nurCode(EK.kern.replace("Math.random()", "rand()"))))].filter((n) => !EK.namen.includes(n) && wirtNamen(wirt0).has(n));
    const LH = einbauLegen("(function () {\n    var PROBE = (function () {\n        const K = 3;\n        return { K };\n    })();\n})();\n", "PROBE", "x");
    pruef("Einbau: rand() liest der Wirt → Schatten rand · Hand ohne Marken bleibt stehen (Hand, Rumpf const K = 3)", fk.join() === "rand" && LH.art === "Hand" && LH.alt.rumpf.trim() === "const K = 3;", fk.join() + " · " + LH.art); // prettier-ignore
    // der Name eines Gesetzes ist vergeben: die Familie meldet ihn nicht „gleich“, der Entwurf weicht auf ENTWURF_<NS>; die eigene Zeile zählt nicht
    const famG = "(function (root) {\n    const N = root.__xNaht;\n    const LAUF = Object.freeze({ a: 1 });\n    root.__xCore = {\n        LAUF: LAUF,\n        JAHR: N.JAHR, // Entwurf jahr\n    };\n})(this);\n";
    pruef("Name: ein Gesetz gleichen Namens hält die Familie (Fehler statt gleich), der Entwurf weicht auf ENTWURF_LAUF, der eigene Export bleibt", /vergeben/.test(familieMelden(famG, "LAUF", "").fehler || "") && nameFrei("LAUF", [famG]) === "ENTWURF_LAUF" && nameFrei("JAHR", [famG]) === "JAHR" && nameFrei("LAUFEN", [null, famG]) === "LAUFEN" && familieMelden(famG, "ENTWURF_LAUF", "x").art === "neu", nameFrei("LAUF", [famG]) + " · " + nameFrei("JAHR", [famG])); // prettier-ignore
    const ex0 = "    return {\n        PARAMS_BY_KIND: { kreatur: PARAMS },\n        X: 1,\n";
    const M0 = artMelden(ex0, "zerfall", "ZERFALL", "worlds/t/entwurf-zerfall.js"), M1 = artMelden(M0.text, "zerfall", "ZERFALL", "worlds/t/entwurf-zerfall.js"); // prettier-ignore
    const M2 = artMelden(M1.text, "riss", "RISS", "worlds/t/entwurf-riss.js"), M3 = artMelden(M2.text, "zerfall", "ZERFALL", "worlds/t/zwei.js"); // prettier-ignore
    // ein Kern ohne Regler-Tafel und eine Familie: der Block steht als erste Zeile im Export-Literal, der Namensraum des Glieds reist mit
    const fam0 = "(function (root) {\n    const N = root.__xNaht;\n    // der Export\n    root.__xCore = {\n        a: a,\n    };\n})(this);\n";
    const M4 = artMelden(fam0, "jahr", "JAHR", "worlds/t/entwurf-jahr.js"), F4 = familieMelden(M4.text, "JAHR", "Entwurf jahr"), F5 = familieMelden(F4.text, "JAHR", "Entwurf jahr"); // prettier-ignore
    pruef("Art: ohne PARAMS_BY_KIND steht ENTWURF als erste Zeile im Export-Literal, die Familie trägt NS: N.NS einmal, ohne Naht fehlt", M4.art === "neu" && /root\.__xCore = \{\n        ENTWURF: \{\n            jahr: \{ ns: "JAHR"/.test(M4.text) && artMelden(M4.text, "jahr", "JAHR", "worlds/t/entwurf-jahr.js").art === "gleich" && F4.art === "neu" && /root\.__xCore = \{\n        JAHR: N\.JAHR, \/\/ Entwurf jahr\n        ENTWURF: \{/.test(F4.text) && F5.art === "gleich" && !!familieMelden(fam0.replace("const N = root.__xNaht;", ""), "JAHR", "").fehler, [M4.art, F4.art, F5.art].join()); // prettier-ignore
    const M6 = artMelden(M4.text, "fremde-luft", "FREMDE_LUFT", "worlds/t/entwurf-fremde-luft.js");
    pruef("Art: ein Name mit Bindestrich steht als Zeichenkette im Block ENTWURF (der Kern bleibt lesbar), der zweite Ruf findet ihn wieder", M6.art === "neu" && /\n            "fremde-luft": \{ ns: "FREMDE_LUFT"/.test(M6.text) && !/\n\s*fremde-luft: /.test(M6.text) && artMelden(M6.text, "fremde-luft", "FREMDE_LUFT", "worlds/t/entwurf-fremde-luft.js").art === "gleich" && artMelden(M6.text.replace('"fremde-luft": {', "fremde-luft: {"), "fremde-luft", "FREMDE_LUFT", "worlds/t/entwurf-fremde-luft.js").art === "ersetzt", M6.art); // prettier-ignore
    pruef("Art: ENTWURF entsteht nach PARAMS_BY_KIND, zweiter Lauf gleich, dritte Art neu im Block, neue Bühne ersetzt, ohne Anker fehlt", M0.art === "neu" && M1.art === "gleich" && M2.art === "neu" && M3.art === "ersetzt" && (M3.text.match(/zerfall:/g) || []).length === 1 && M3.text.includes("riss:") && !!artMelden("x", "a", "A", "b").fehler, [M0.art, M1.art, M2.art, M3.art].join()); // prettier-ignore
    const T0 = M3.text.replace('buehne: "worlds/t/zwei.js" },', 'buehne: "worlds/t/zwei.js", tat: "brand" },'), T1 = artMelden(T0, "zerfall", "ZERFALL", "worlds/t/drei.js"); // prettier-ignore
    pruef("Art: der Einbau trägt die Tat der Art weiter (A139: `tat: \"brand\"` der sukzession fiel bei jedem integriere)", T1.art === "ersetzt" && T1.text.includes('zerfall: { ns: "ZERFALL", buehne: "worlds/t/drei.js", tat: "brand" },') && artMelden(T1.text, "zerfall", "ZERFALL", "worlds/t/drei.js").art === "gleich", T1.art); // prettier-ignore
    // (platz8, A134) der Vertrag der Welt: die Seite in cm trägt einheitM 0,01 und L in Metern hinter der Bühne, vor der Tat; ein Meter-Entwurf schreibt kein einheitM
    const VM = entwurfMass("// KERN-ANFANG\n// Einheit: Zentimeter, y nach oben\n{ name: 'd', einheit: 'Sprosse/cm2' }", { groesse: [42.06, 27.33, 44.04] }), T2 = artMelden(T1.text, "zerfall", "ZERFALL", "worlds/t/drei.js", VM); // prettier-ignore
    pruef("Vertrag: Entwurf in cm trägt einheitM 0,01 und L 0,4404 m (sonst 100-fach zu groß), die Tat bleibt, ein zweiter Lauf ist gleich", VM.einheitM === 0.01 && VM.L === 0.4404 && T2.text.includes('buehne: "worlds/t/drei.js", einheitM: 0.01, L: 0.4404, tat: "brand" },') && artMelden(T2.text, "zerfall", "ZERFALL", "worlds/t/drei.js", VM).art === "gleich" && entwurfMass("// KERN-ANFANG\n{ einheit: 'm' }", { groesse: [2, 1, 3] }).einheitM === 1 && !artMelden(T1.text, "zerfall", "ZERFALL", "worlds/t/drei.js", { einheitM: 1, L: 3 }).text.includes("einheitM"), JSON.stringify(VM)); // prettier-ignore
    // (A128, 14.12.) zwei Entwürfe in EINEM Kern mit Export-Literal: der zweite liegt HINTER der Marke des ersten, dessen nächster Lauf lässt ihn stehen
    const zw0 = "(function (root) {\n    const a = 1;\n    // der Export\n    root.__xCore = {\n        a: a,\n    };\n})(this);\n";
    const zwA = einbauLegen(zw0, "EINS", einbauBlock("EINS", "eins", "const e = 1;", ["e"], null, "0123456789ab")), zwB = einbauLegen(zwA.text, "ZWEI", einbauBlock("ZWEI", "zwei", "const z = 2;", ["z"], null, "0123456789ab")); // prettier-ignore
    const zwC = einbauLegen(zwB.text, "EINS", einbauBlock("EINS", "eins", "const e = 11;", ["e"], null, "0123456789ab"));
    pruef("Legen: der zweite Entwurf eines Kerns liegt hinter der Marke des ersten, dessen neuer Lauf streicht ihn nicht", zwA.art === "neu" && zwB.art === "neu" && zwC.art === "ersetzt" && zwB.text.indexOf("// ZWEI-ANFANG") > zwB.text.indexOf("// EINS-ENDE") && zwC.text.includes("const ZWEI = (function") && zwC.text.includes("const e = 11;"), [zwA.art, zwB.art, zwC.art, zwB.text.indexOf("// ZWEI-ANFANG") > zwB.text.indexOf("// EINS-ENDE"), zwC.text.includes("const ZWEI = (function")].join()); // prettier-ignore
    const kn = einbauKern("// KERN-ANFANG\nconst LAT = 63.876, LON = -160.788, TZ = -9, D2R = Math.PI / 180;\nlet zaehler = 0;\nfunction f(x) {\n    const innen = 1;\n    return x * D2R + innen;\n}\n// KERN-ENDE\n"); // prettier-ignore
    pruef("Kern: jeder Deklarator der obersten Ebene ist ein Name (const a, b, c), let und Inneres nicht", kn.namen.join() === "LAT,f,LON,TZ,D2R", kn.namen.join());
    const zq = "<script type=\"module\">\n// KERN-ANFANG\nlet zaehler = 0, ruhe = 1;\nfunction hoch() {\n    zaehler++;\n}\n// KERN-ENDE\nimport * as THREE from 'three/webgpu';\nhoch();\nconst o = { zaehler: 1 };\nconst s = `n=${zaehler} ` + o.zaehler;\n</script>"; // prettier-ignore
    const ZK = einbauKern(zq), ZB = einbauBuehne(zq, ZK, "ZP", "zp", "zp-core.js"), ZH = einbauBuehne(zq.replace("const o = { zaehler: 1 };", "const zaehler = 2;"), ZK, "ZP", "zp", "zp-core.js"); // prettier-ignore
    const ZN = new Function(einbauBlock("ZP", "zp", ZK.kern, ZK.namen, ZK.zustand, entwurfSha(zq)) + "\nreturn ZP;")();
    ZN.hoch();
    const zn1 = ZN.zaehler;
    ZN.zaehler = 5;
    pruef("Bühne: ein let des Kerns, das die Bühne liest, reist als Leser und Setzer (lebend, nie Abbild); Schlüssel und Glied bleiben, ein eigener Name gleicher Schrift hält", ZK.zustand.join() === "zaehler" && !ZB.fehler && ZB.text.includes("n=${__z.zaehler} ` + o.zaehler") && ZB.text.includes("{ zaehler: 1 }") && ZB.text.includes("const __z = wirt.kern;") && zn1 === 1 && ZN.zaehler === 5 && /eigenen Namen.*zp\/index\.html:\d+/.test(ZH.fehler || "") && !/get /.test(einbauBlock("PROBE", "probe", EK.kern, EK.namen, EK.zustand, "0123456789ab")), ZK.zustand.join() + " · " + (ZB.fehler || "") + " · " + zn1 + " · " + (ZH.fehler || "kein Halt")); // prettier-ignore
    const shaZ = require("crypto").createHash("sha256").update("let zaehler = 0, ruhe = 1;\nfunction hoch() {\n    zaehler++;\n}\n").digest("hex").slice(0, 12); // prettier-ignore
    const ZS = new Function(einbauBlock("ZP", "zp", ZK.kern, ZK.namen, ZK.zustand, entwurfSha(zq)) + "\nreturn ZP;")();
    pruef("Sha (A142): die Kopie im Kern und die Bühne tragen den sha des Blocks wie der Anschluss (nach der Zeile KERN-ANFANG bis KERN-ENDE, 12 Zeichen)", entwurfSha(zq) === shaZ && ZS.SHA === shaZ && ZS.ENTWURF === "zp" && ZB.text.includes('"sha":"' + shaZ + '"') && entwurfSha("<p>ohne</p>") === null, entwurfSha(zq) + " · " + ZS.SHA + " · " + ZS.ENTWURF); // prettier-ignore
    let ohneSha = "geschrieben";
    try { einbauBlock("ZP", "zp", ZK.kern, ZK.namen, ZK.zustand, entwurfSha("<p>ohne</p>")); } catch (e) { ohneSha = /kein sha/.test(e.message) ? "verweigert" : e.message; } // prettier-ignore
    pruef("Sha (A139): ohne sha der Seite schreibt der Einbau keinen Block (die Mutante null wird verweigert)", ohneSha === "verweigert", ohneSha);
    const es = "el.innerHTML = `<b>Eis · ${formName(I)}</b> ${g({ a: 1 })}`; const s = 'fest';";
    pruef("Bühne: ein gespreizter Kern-Name (...x) reist mit, ein Glied gleichen Namens (a.x, a?.x) nicht", buehnenNamen(["BETA_R", "tiefe", "weit", "P$"], "f(...BETA_R); o.tiefe = 1; q?.weit; g(P$)").join() === "BETA_R,P$", buehnenNamen(["BETA_R", "tiefe", "weit", "P$"], "f(...BETA_R); o.tiefe = 1; q?.weit; g(P$)").join()); // prettier-ignore
    pruef("Bühne: ein Kern-Name im Einschub ${…} einer Schablone reist mit, der Text der Schablone nicht", !/formName/.test(ohneText(es)) && /\bformName\(I\)/.test(einschuebe(es)) && /g\(\{ a: 1 \}\)/.test(einschuebe(es)) && !/Eis|fest/.test(einschuebe(es)) && einschuebe("ohne") === "", einschuebe(es)); // prettier-ignore
    // (A128) das Heim: der Rang ordnet nach Wortschatz; der Nerv steht still bei klarem Abstand und feuert bei Patt, dünnem Wert und Wert 0
    const heimD = ["wald.js|baum baum krone stamm wurzel laub", "wagen.js|achse felge motor getriebe laub", "klang.js|welle klangfarbe frequenz laub"].map((x) => ({ name: x.split("|")[0], worte: heimWorte(x.split("|")[1]) })); // prettier-ignore
    const heimR = heimRang(heimWorte("kroneBreite stamm baum"), heimD);
    const heimKnapp = [{ name: "a.js", wert: 0.2 }, { name: "b.js", wert: 0.19 }]; // prettier-ignore
    const heimN = [heimHaelt("p", heimR), heimHaelt("p", heimKnapp), heimHaelt("p", [{ name: "a.js", wert: 0.05 }]), heimHaelt("p", [{ name: "a.js", wert: 0 }]), heimHaelt("p", heimKnapp, "b.js")]; // prettier-ignore
    pruef("Heim: der Wortschatz ordnet wald.js vor wagen.js (laub trägt jedes Buch und wiegt nichts); der Nerv steht still bei klarem Abstand, feuert bei × 1.05, bei Wert 0.05 und bei Wert 0, still mit Patt-Brecher", heimR[0].name === "wald.js" && heimR[0].wert > HEIM.wert && heimR[1].wert === 0 && !heimN[0] && /liegt nur × 1\.05/.test(heimN[1]) && /teilt nur 0\.05/.test(heimN[2]) && /kein Kern des Manifests/.test(heimN[3]) && !heimN[4], heimR.map((x) => x.name + " " + x.wert).join(" · ") + " · Nerv " + heimN.map((x) => (x ? "feuert" : "still")).join(",")); // prettier-ignore
    // (A128) das Patt in der Familie: a und b in einer Familie → der Abstand zählt gegen den Ersten draußen; zwei Familien → null (Nerv hält)
    const famR = [{ name: "a.js", wert: 0.2 }, { name: "b.js", wert: 0.19 }, { name: "c.js", wert: 0.1 }, { name: "d.js", wert: 0.09 }]; // prettier-ignore
    const famEin = heimFamilie(famR, (n) => (n === "a.js" || n === "b.js" ? "ab-core.js" : n)), famZwei = heimFamilie(famR, (n) => n), famEng = heimFamilie([famR[0], famR[1], { name: "c.js", wert: 0.19 }], (n) => (n === "c.js" ? n : "ab-core.js")); // prettier-ignore
    pruef("Heim: ein Patt in EINER Familie misst den Abstand am ersten Kern außerhalb (still bei × 2.00, feuert bei × 1.05), ein Patt zweier Familien bleibt ein Patt", !!famEin && famEin.familie === "ab-core.js" && famEin.naechster.name === "c.js" && !heimHaelt("p", [famR[0], famEin.naechster]) && famZwei === null && /liegt nur × 1\.05/.test(heimHaelt("p", [famR[0], famEng.naechster])), "Familie " + (famEin && famEin.familie) + " · draußen " + (famEin && famEin.naechster.name) + " · zwei Familien " + famZwei); // prettier-ignore
    // (A128) die Leiter bricht, wo der Wortschatz nicht urteilt: EIN Glied nennt EIN Buch mit EINEM Skript → sein Kern; zwei Glieder, zwei Skripte, keines → null
    const lSk = [{ id: "planet", datei: "planet-core.js" }, { id: "wolken", datei: "wolken-core.js" }, { id: "phyto", datei: "phyto-core.js" }, { id: "phyto", datei: "phyto-wald.js" }]; // prettier-ignore
    const lEin = leiterHeim("planet.geologie.vulkan", lSk), lZwei = leiterHeim("planet.wetter.wolken", lSk), lFam = leiterHeim("leben.phyto.dichte", lSk), lKein = leiterHeim("mensch.kultur.sprache", lSk); // prettier-ignore
    pruef("Heim: die Leiter der Schlange nennt planet-core.js für planet.geologie.vulkan; zwei Glieder (planet, wolken), ein Buch mit zwei Skripten und kein Glied bleiben null", !!lEin && lEin.kern === "planet-core.js" && lZwei === null && lFam === null && lKein === null, "vulkan " + (lEin && lEin.kern) + " · zwei " + lZwei + " · Familie " + lFam + " · keines " + lKein); // prettier-ignore
    // (A128) der Anker: der Export des Kerns trägt den Block davor und den Namen darin — Literal · Object.freeze · Alias; ohne Export fehlt er
    const ankerBlk = einbauBlock("PROBE", "probe", EK.kern, EK.namen, null, "0123456789ab");
    const ankerA = "(function (root) {\n    const a = 1;\n    // der Export\n    root.__probeCore = {\n        a,\n    };\n})(this);\n";
    const ankerB = ankerA.replace("root.__probeCore = {", "root.__probeCore = Object.freeze({").replace("    };", "    });");
    const ankerC = "(function (root) {\n  const a = 1;\n  const api = Object.freeze({\n    a,\n  });\n  root.__probeCore = api;\n})(this);\n";
    const ankerL = [ankerA, ankerB, ankerC, "(function () {\n    const a = 1;\n})();\n"].map((w) => einbauLegen(w, "PROBE", ankerBlk));
    const ankerOk = ankerL.slice(0, 3).map((L) => L.art === "neu" && !L.fehler && L.text.indexOf("PROBE-ENDE") < L.text.search(/\/\/ der Export|const api = /) && /\{\n[ \t]+PROBE: PROBE,\n[ \t]+a,\n/.test(L.text) && einbauLegen(L.text, "PROBE", ankerBlk).art === "gleich"); // prettier-ignore
    pruef("Anker: ohne Object.assign(N) trägt das Export-Literal des Kerns den Block davor und den Namen darin (Literal, Object.freeze, Alias api), zweiter Lauf gleich, ohne Export fehlt der Anker", ankerOk.every(Boolean) && /^ {4}PROBE: PROBE,$/m.test(ankerL[2].text) && /weder .Object\.assign/.test(ankerL[3].fehler || ""), ankerOk.join() + " · " + (ankerL[3].fehler || "still").slice(0, 40)); // prettier-ignore
    // (A128) die Stunde: Foto 30° hoch auf der Bahn → 8 Uhr, ohne Sonne → Mittag, höher als der Mittag der Welt → Mittag
    const bahn = [[6, 0], [8, 30], [10, 50], [12, 60], [14, 50]];
    const stH = [integriereStunde({ sonne: { hoehe: 31 } }, bahn).h, integriereStunde({ sonne: null, licht: null }, bahn).h, integriereStunde({ licht: { el: 70 } }, bahn).h]; // prettier-ignore
    pruef("Stunde: die Stunde folgt der Sonne des Fotos, ohne Sonne der Mittag", stH.join() === "8,12,12", stH.join());
    // A170 DER SPIEGEL an einem Probe-Block (keine Seite eines Entwurfs): drei Teile gegen gelaende-core.js hackLaenge (Hack 1957,
    // L = 1,27 km·(A/km²)^0,6) — eines gleich (×1), eines verschieden (×1,5), eines ohne Buch; ohne SPIEGEL 0 Teile
    const spWelt = [
        "const KERN = { PARAMETER: [{ name: 'A', bereich: [1e5, 1e9], wert: 1e7 }], derive(p) { return { A: p.A }; } };",
        "// KERN-ENDE",
        "// WELT-ANFANG",
        "const WELT = (() => { const dl = (A) => 1270 * Math.pow(A / 1e6, 0.6);",
        "  const GROESSEN = [{ name: 'A', achse: 'Größe', einheit: 'm²', min: 1e5, max: 1e9, log: true, wert: 1e7 }];",
        "  const SPIEGEL = [",
        "    { gesetz: 'Laenge gleich', einheit: 'm', entwurf: (p) => dl(p.A), buch: 'gelaende-core.js hackLaenge', welt: (B, p) => B['gelaende-core.js'].hackLaenge(p.A), urteil: 'lesen' },",
        "    { gesetz: 'Laenge verschieden', einheit: 'm', entwurf: (p) => 1.5 * dl(p.A), buch: 'gelaende-core.js hackLaenge', welt: (B, p) => B['gelaende-core.js'].hackLaenge(p.A), urteil: 'heben' },",
        "    { gesetz: 'ohne Buch', einheit: 'm', entwurf: (p) => dl(p.A), buch: 'gelaende-core.js gibtEsNicht', welt: (B, p) => B['gelaende-core.js'].gibtEsNicht(p.A), urteil: 'ergaenzen' },",
        "  ];",
        "  return { GROESSEN, bindung: (w) => ({ A: w.A }), SPIEGEL, UEBERSCHRIEBEN: [{ name: 'derive', was: 'Probe' }] }; })();",
        "// WELT-ENDE",
    ].join("\n");
    const spK = (txt) => vm.runInContext(txt + VERTRAG_ENDE, blockGlobal(null), { filename: "spiegel-probe" });
    const KS = spK(spWelt);
    const SP = spiegelMessen({ K: KS, W: KS.__welt, ueberschrieben: KS.__welt.UEBERSCHRIEBEN });
    const tS = (n) => SP.teile.find((t) => t.gesetz === n) || {};
    const vm1 = tS("Laenge gleich").verhaeltnis, vm2 = tS("Laenge verschieden").verhaeltnis; // prettier-ignore
    pruef("Spiegel: gleich ×1, verschieden ×1,5, ohne Buch beim Namen, 3 Teile über 64 Sätze", SP.genannt === 3 && SP.gemessen === 2 && SP.saetze === SPIEGEL_SAETZE && vm1 && Math.abs(vm1.med - 1) < 1e-9 && vm2 && Math.abs(vm2.med - 1.5) < 1e-9 && tS("ohne Buch").stand === "ohne Buch" && /gibtEsNicht fehlt in gelaende-core\.js/.test(tS("ohne Buch").fehler), spiegelZeile(SP)); // prettier-ignore
    const KO = spK(spWelt.replace("SPIEGEL, UEBERSCHRIEBEN", "UEBERSCHRIEBEN"));
    const SO = spiegelMessen({ K: KO, W: KO.__welt, ueberschrieben: KO.__welt.UEBERSCHRIEBEN });
    pruef("Spiegel: ohne SPIEGEL 0 Teile genannt, UEBERSCHRIEBEN als offene Zeile", SO.genannt === 0 && SO.offen.length === 1 && SO.offen[0].gesetz === "derive", spiegelZeile(SO)); // prettier-ignore
    const SR = SAMEN.entwurfSpiegelSaetze([{ name: "A", achse: "Größe", min: 1, max: 9, wert: 5 }, { name: "k", achse: "Art", werte: ["a", "b"] }], { achse: "Größe" }); // prettier-ignore
    pruef("Spiegel: Sätze entlang einer Achse, die übrigen in Ruhe", SR.map((w) => w.A + w.k).join() === "1a,3a,5a,7a,9a", SR.map((w) => w.A + w.k).join()); // prettier-ignore
    const nervStill = SAMEN.entwurfSpiegelHaelt(SP), nervRiss = SAMEN.entwurfSpiegelHaelt({ teile: [{ gesetz: "x", stand: "gemessen", n: 3, entwurf: { q05: 2, med: 1, q95: 3 } }, { gesetz: "y", stand: "wirft" }] }); // prettier-ignore
    pruef("Spiegel: der Nerv schweigt am Probe-Block und feuert an ungeordnetem Band und Stand ohne Grund", !nervStill && /2 Riss/.test(nervRiss || ""), nervStill + " / " + nervRiss); // prettier-ignore
    return fall;
}

const entwuerfe = () => (fs.existsSync(ORDNER) ? fs.readdirSync(ORDNER).filter((d) => fs.existsSync(path.join(ORDNER, d, "index.html"))) : []);

module.exports = { integriereGelaende, integriereGrund, integriereArt, ursachenOrt, ursachenZeile, ursachenAbstand, URSACHEN_ORT, laufWahl, laufUrsachen, laufUrsacheHaelt, laufBreiteImBand, entwurfOrtAusUrsachen, laufWahlZeile, LAUF_DER_SEITE,einstellungArtPose, einstellungLauf, paarSchluessel, lumaMittel, belichtungZeile,ARTEN_MIT_ORT, seitePosen, poseAufGrund, motivImBlick, POSE_FORM, uhrEingang, sonneNamen, uhrKommtAn, GELAENDE_ORT, entwurfSonne, sonneBahnSeite, einstellungPose, einstellungUhr, grundDerSeite, einstellungStunde, einstellungGedreht, einstellungDrehWeite, flaecheSonneGedreht, einstellungImRahmen, vordergrundUnten, einstellungStand, einstellungReihe, strahlFrei, strahlTaster, STRAHL_TAST, imRahmen, standStrahl, STRAHL_SOLL, STAND_RINGE, kegelPunkte, kegelSichtbar, standDerWelt, KEGEL_SOLL, einstellungTag, ausbruchPhase, phaseAbstand, einstellungPhaseTag, ortePhase, PHASE_TOL, rezeptListe, rezeptGesetzeIn, saug, bericht, entwuerfe,saugBlock, imBlock, stapelImBlock, blockKontext, blockGlobal, naeheLeiter, wurfText, lehrenListe, parameterP, BLOCK_MS, saugQuelltext, luecken, VORKOMMEN, alterMassstab, alterInEinheit, vorkommen, vorkommenParameter, saugVorkommen, vorkommenHaelt, bindungMit, MATRIX, VERTRAG_ENDE, ursachenDerTafel, formFlach, formZeichen, matrixMessen, zwillingIm, matrixAchsen, matrixPflichten, matrixHaelt, bindungMessen, matrixTafel, matrixZeile, signaturStelle, rufStelle, kernBlock, funktionen, dreiecke, selbsttest, LESER, buehneZahlen, buehneSicht, buehneGlieder, zerstreuung, schaerfeHaelt, sonnenFleck, goboDerKrone, goboHaelt, KOSCHMIEDER_EPS, entwurfDerReihe, entwurfBuehne, einheitDerSeite, bildKopfMass, entwurfEineKamera, entwurfDeckung, entwurfDeckungFoto, deckungHaelt, ENTWURF_DECKUNG_MIN, rahmenMotiv, ENTWURF_RAHMEN_MOTIV,entwurfBlaetter, entwurfZeile, entwurfAusNeben, entwurfVorzug, entwurfMass, entwurfMassVon, gestaltDesEntwurfs, gestaltSame, gegenstandPasst, wahlDesEntwurfs, entwurfFremd, heben, hebenBericht, hebeQuelle, abgleichBlatt, dE00, zwillingName, entwurfFarbraum, entwurfLichtAnteile, lichtAnteilHaelt, lMittelMaske, weltFotoHaelt, weltLichtAus, einbau, einbauBericht, einbauAlle, zeileIn, integriereStunde, heimFestigen, buchLesen, LEINWAND, einbauLeinwand, HEIM, heimWorte, heimRang, heimHaelt, heimBestand, heimStehend, heimStudio, heimVon, heimTafel, einbauKern, einbauBlock, einbauLegen, namensraumAus, gleichTief }; // prettier-ignore

if (require.main === module) {
    const a = process.argv.slice(2);
    if (a[0] === "--selbst") {
        const f = selbsttest();
        for (const x of f) console.log((x.ok ? "ok   " : "ROT  ") + x.name + (x.ok ? "" : " · ist " + x.ist));
        const rot = f.filter((x) => !x.ok).length;
        console.log(rot ? "SELBSTTEST ROT: " + rot + " von " + f.length + " Fällen" : "SELBSTTEST GRÜN: " + f.length + " von " + f.length);
        process.exitCode = rot ? 1 : 0;
    } else if (a[0] === "--heim") {
        // DER GRIFF (A128): das Heim jedes Entwurfs als Rechnung; --blind prüft sie an den Heimen, die schon stehen
        const t0 = Date.now();
        // --fest schreibt jedes saubere Heim in das Blatt seines Entwurfs (scripts/lib/entwurf-buch/<g>.json), dort kippt es nicht mehr
        if (a.includes("--fest")) console.log("HEIM FEST: " + (heimFestigen().join("\n           ") || "nichts Neues — jedes saubere Heim steht im Buch"));
        console.log(heimTafel({ blind: a.includes("--blind") }) + " · " + (Date.now() - t0) + " ms");
    } else if (a[0] === "--alle" && !a.includes("--einbau")) {
        const da = entwuerfe();
        const t0 = Date.now();
        for (const g of da) console.log(bericht(saug(g)) + "\n");
        console.log("ALLE " + da.length + " Entwürfe mit Liste in " + (Date.now() - t0) + " ms");
    } else if (a[0] === "--matrix") {
        // DER GRIFF (A147): die gemessene Matrix je Entwurf in bindung.json, die Tafel am Fuß; `--ordner <pfad>` liest einen fremden Baum
        console.log(matrixTafel(a[1] && !a[1].startsWith("--") ? [a[1]] : entwuerfe()));
    } else if (a[0] === "--vorkommen") {
        // DER GRIFF (A82): je Entwurf sein Vorkommen in der Welt — die Achsen, ihr Leser, der tragende Parameter — in bindung.json, Hand-Zeilen bleiben
        const da = a[1] && !a[1].startsWith("--") ? [a[1]] : entwuerfe();
        const t0 = Date.now();
        let gebunden = 0;
        const zahl = {};
        for (const g of da) {
            // A147 EIN Schreiber: bindungMessen trägt Vorkommen und gemessene Matrix in dieselbe Bindung
            const m = bindungMessen(g);
            const r = m.r;
            const alt = r.alt;
            const b = m.b;
            if (!ORDNER_FREMD) fs.writeFileSync(path.join(ORDNER, g, "bindung.json"), JSON.stringify(b, null, 2) + "\n");
            gebunden++;
            console.log(matrixZeile(g, m));
            const nerv = vorkommenHaelt(r.V, g);
            const traegt = r.V.achsen.filter((x) => x.zustand === "trägt");
            for (const x of traegt) zahl[x.achse] = (zahl[x.achse] || 0) + 1;
            const arten = Object.values(b.parameter).reduce((m, e) => ((m[e.art] = (m[e.art] || 0) + 1), m), {});
            // die Gegenprobe an der Hand: wie viele Hand-Parameter erkennt der Aufsauger allein mit derselben Art
            const handN = Object.entries((alt && alt.parameter) || {}).filter(([, h]) => h && h.aus !== "Aufsauger");
            const allein = r.allein.parameter;
            const gleich = handN.filter(([n, h]) => allein[n] && allein[n].art === h.art).length;
            if (handN.length) arten.hand = gleich + " von " + handN.length + " gleich erkannt";
            // die Parameter, die der Stempel bei jedem Bau aus Ort, Uhr und Saat rechnet: Träger des Alters + Fäden des Felds
            const alterT = (r.V.achsen.find((x) => x.achse === "Alter") || { entwurf: [] }).entwurf;
            const folgen = Object.keys(b.parameter).filter((n) => b.parameter[n].faden || alterT.includes(n));
            if (folgen.length) arten.folgen = folgen.join("+");
            zahl.folgen = (zahl.folgen || 0) + folgen.length;
            console.log("VORKOMMEN " + g.padEnd(20) + " trägt " + traegt.length + " von " + r.V.achsen.length + " (" + traegt.map((x) => x.achse + "=" + (x.entwurf.join("+") || "build")).join(", ") + ") · Parameter " + Object.keys(b.parameter).length + " " + JSON.stringify(arten) + (alt ? " · Hand-Zeilen " + Object.keys(alt).filter((k) => k !== "vorkommen").length + " bleiben" : " · neu") + " · " + r.ms + " ms" + (nerv ? "\n  " + nerv : "")); // prettier-ignore
        }
        console.log("VORKOMMEN " + gebunden + " von " + da.length + " Entwürfen gebunden in " + (Date.now() - t0) + " ms · je Achse tragend: " + VORKOMMEN.map((x) => x.achse + " " + (zahl[x.achse] || 0)).join(" · ") + " · Parameter folgen Ort Uhr Saat " + (zahl.folgen || 0)); // prettier-ignore
    } else if (a[0] === "--farbraum") {
        // DER GRIFF (A78): je Entwurf der Farbraum aus seiner Seite, wie viele gehobene Stoffe ihr Hex wechseln, der Nerv vorher → nachher
        const sum = [0, 0, 0, 0];
        for (const g of entwuerfe()) {
            const seite = path.join(ORDNER, g, "index.html"); // die Seite des Entwurfs ist das Datum des Lesers, kein Quelltext des Spiels
            const H = hebeQuelle(fs.readFileSync(seite, "utf8"), g);
            const um = H.stoffe.filter((s) => /linear/.test(s.farbe));
            const vor = H.stoffe.filter((s) => !s.unbelichtet && stoffAlbedoImBand(s.name, parseInt(((s.farbe.match(/hält 0x([0-9a-f]{6})/) || s.farbe.match(/^0x([0-9a-f]{6})/) || [])[1] || "ffffff"), 16))).length; // prettier-ignore
            const nach = H.stoffe.filter((s) => s.bruch).length;
            [H.stoffe.length, um.length, vor, nach].forEach((x, i) => (sum[i] += x));
            sum[4] = (sum[4] || 0) + (/unbekannt/.test(H.farbraum.grund) ? 0 : 1);
            sum[5] = (sum[5] || 0) + 1;
            console.log(g.padEnd(16) + " " + H.farbraum.grund.padEnd(62) + " · Stoffe " + um.length + " von " + H.stoffe.length + " gehoben · Nerv Albedo " + vor + " → " + nach); // prettier-ignore
        }
        console.log("FARBRAUM alle Entwürfe: benannt " + sum[4] + " von " + sum[5] + " · " + sum[1] + " von " + sum[0] + " Stoffen nach sRGB gehoben · Nerv Albedo " + sum[2] + " → " + sum[3]); // prettier-ignore
    } else if (a[0] === "--licht") {
        // DER GRIFF (A78): die Glieder des Lichts eines Entwurfs am L* seiner Referenz — `--licht <entwurf> <L* der Referenz>`
        const seite = path.join(ORDNER, a[1], "index.html"); // die Seite des Entwurfs ist das Datum des Lesers, kein Quelltext des Spiels
        const z = buehneZahlen(fs.readFileSync(seite, "utf8"));
        const r = entwurfLichtAnteile(z.lichtAnteil, +String(a[2]).replace(",", "."));
        console.log("LICHT " + a[1] + " · " + JSON.stringify(z.lichtAnteil) + "\n  " + (r ? r.stufen.map((s) => s.glied + " " + s.dL).join(" · ") + " = " + r.summe + " L* · Ende " + r.ende : "—") + (lichtAnteilHaelt(r, +String(a[2]).replace(",", ".")) ? "\n  " + lichtAnteilHaelt(r, +String(a[2]).replace(",", ".")) : "")); // prettier-ignore
    } else if (a.includes("--einbau")) {
        const opt = (k) => (a.indexOf(k) >= 0 ? a[a.indexOf(k) + 1] : undefined);
        const o = { kern: opt("--kern"), name: opt("--name"), vor: opt("--vor"), gegen: opt("--gegen"), trocken: a.includes("--trocken") };
        console.log(a[0] === "--alle" ? einbauAlle() : einbauBericht(einbau(a[0], o)));
    } else if (a.includes("--heben")) {
        const ni = a.indexOf("--nach");
        console.log(hebenBericht(heben(a[0], { nach: ni >= 0 ? a[ni + 1] : null })));
    } else console.log(bericht(saug(a[0] || "groesse")));
}
