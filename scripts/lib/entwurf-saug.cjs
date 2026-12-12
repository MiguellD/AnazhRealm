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
const ORDNER = path.join(WURZEL, "artifacts", "entwurf");
const NAEHEN = [1, 0.3, 0.05];
const FRIST_MS = 10000;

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

// (rein) der Wert eines Parameter-Eintrags: wert · szene · value · default · Mitte des Bereichs
function parameterWert(e) {
    if (typeof e === "number" || typeof e === "string" || typeof e === "boolean") return e;
    if (!e || typeof e !== "object") return e;
    for (const k of ["wert", "szene", "value", "scene", "default", "def"]) if (e[k] !== undefined) return e[k];
    const b = e.bereich || e.range;
    if (Array.isArray(b) && b.length >= 2) return (b[0] + b[1]) / 2;
    return undefined;
}
// (rein) die Parameter-Tafel → p
function parameterP(T) {
    const p = {};
    if (Array.isArray(T)) for (const e of T) p[e.name || e.id] = parameterWert(e);
    else if (T && typeof T === "object") for (const k of Object.keys(T)) p[k] = parameterWert(T[k]);
    return p;
}
// (rein) Dreiecke einer Bau-Antwort: indices/3 bzw. positions/9, mal Instanzen (Matrizen/16)
function dreiecke(o, tiefe = 0) {
    if (!o || typeof o !== "object" || tiefe > 4) return 0;
    const idx = o.indices || o.index || o.indizes;
    const pos = o.positions || o.position || o.positionen;
    const lang = (a) => (a && typeof a.length === "number" ? a.length : 0);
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

// der Block im vm: Math.random gezählt mit Zeile, Frist je Lauf
function saugBlock(block, naehen = NAEHEN) {
    const zufall = [];
    const M = Object.create(Math);
    M.random = function () {
        const z = (new Error().stack || "").match(/kern-block:(\d+)/);
        zufall.push(z ? +z[1] : 0);
        return Math.random();
    };
    const ctx = vm.createContext({ Math: M, console: { log() {}, warn() {}, error() {} }, Float32Array, Uint32Array, Uint16Array, Int32Array, Uint8Array, Float64Array, Array, Object, JSON, Number, Map, Set });
    const ende = "\n;({ PARAMETER: typeof PARAMETER !== 'undefined' ? PARAMETER : undefined, derive: typeof derive === 'function' ? derive : null, build: typeof build === 'function' ? build : null, lehren: typeof lehren === 'function' ? lehren : null });";
    const aus = { fehler: [] };
    let K;
    try {
        K = vm.runInContext(block.text + ende, ctx, { filename: "kern-block", lineOffset: block.zeile - 1, timeout: 3000 });
    } catch (e) {
        aus.fehler.push("Block läuft nicht: " + e.message);
        return Object.assign(aus, { zufall: [...new Set(zufall)] });
    }
    const p0 = parameterP(K.PARAMETER);
    aus.parameter = Object.keys(p0).length;
    if (!K.PARAMETER) aus.fehler.push("PARAMETER fehlt im Block");
    let p = p0;
    if (K.derive)
        try {
            const d = K.derive(p0);
            if (d && typeof d === "object") p = Object.assign({}, p0, d);
        } catch (e) {
            aus.fehler.push("derive(p) wirft: " + e.message);
        }
    else aus.fehler.push("derive fehlt im Block");
    if (K.lehren)
        try {
            const L = K.lehren(p);
            const liste = Array.isArray(L) ? L : L && typeof L === "object" ? Object.entries(L).map(([name, v]) => Object.assign({ name }, typeof v === "object" ? v : { ok: v })) : [];
            aus.lehren = { n: liste.filter(lehreGilt).length, m: liste.length, falsch: liste.filter((l) => !lehreGilt(l)).map((l) => l.name || l.id || "?") };
        } catch (e) {
            aus.fehler.push("lehren(p) wirft: " + e.message);
        }
    else aus.fehler.push("lehren fehlt im Block");
    if (K.build)
        aus.bau = naehen.map((naehe) => {
            const t0 = process.hrtime.bigint();
            try {
                const b = K.build(p, naehe);
                return { naehe, dreiecke: dreiecke(b), ms: Number(process.hrtime.bigint() - t0) / 1e6 };
            } catch (e) {
                return { naehe, fehler: e.message };
            }
        });
    else aus.fehler.push("build fehlt im Block");
    aus.zufall = [...new Set(zufall)].sort((a, b) => a - b);
    aus.K = K;
    aus.ctx = ctx;
    aus.p = p;
    return aus;
}

// DIE LESER in Studio und Welt — Muster, die Zeile wird bei jedem Ruf frisch gelesen (ein verschobener Leser meldet sich laut)
const LESER = [
    { feld: "Saat", datei: "stamm/feld-dsl.js", muster: /spawn_studio:\s*\(/, form: "spawn_studio(what, ort, count, SEED, ov) → _spawnStudioWerk", aus: "saat" },
    { feld: "Ort", datei: "stamm/feld-dsl.js", muster: /spawn_studio:\s*\(/, form: "spawn_studio(what, ORT, …) — das Werk steht in lokalen Koordinaten um seinen Ursprung", aus: "boden" },
    { feld: "Welt-Uhr t", datei: "worlds/huelle/huelle.js", muster: /weltUhr\s*=/, form: "weltUhr = heimatStand.uhr (B.uhr(u) 0..1, B.weltStunde)", aus: "uhr" },
    { feld: "Nähe", datei: "worlds/huelle/huelle.js", muster: /type:\s*"build-asset"/, form: "build-asset(preset, seed, LOD, ov) — Stufe 0..2 aus Abstand und Pixel", aus: null },
    { feld: "Stoffnamen", datei: "vehicle-core.js", muster: /const STOFF = \{/, form: "STOFF-Tafel / materials() — benannte Stoffe, Farbe aus stoffFarbe(m)", aus: "stoffe" },
    { feld: "spawn_studio-Tag", datei: "stamm/werkstatt-vorschau.js", muster: /_studioStampFor\(blueprintName/, form: "_studioStampFor(blueprintName, ov) — der Tag ist der Bauplan-Name", aus: "titel" },
    { feld: "Kamera", datei: "worlds/huelle/huelle.js", muster: /function buehne\(o\)/, form: "buehne(o): Kamera und Ziel der Hülle (o.ziel)", aus: "kamera" },
    { feld: "Öffnung/Belichtung", datei: "stamm/bild-himmel.js", muster: /toneMappingExposure = k/, form: "renderer.toneMappingExposure = k (Himmel führt die Belichtung)", aus: "belichtung" },
    { feld: "Sonne", datei: "worlds/huelle/huelle.js", muster: /function buehne\(o\)/, form: "buehne(o): o.sonne, o.sonnenWeite — die Sonne der Welt", aus: "sonne" },
    { feld: "Boden", datei: "worlds/huelle/huelle.js", muster: /nachHeimat/, form: "nachHeimat({saat}): der Boden der Heimat trägt das Werk", aus: "boden" },
];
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
                    const t = blk.bau.map((b) => b.dreiecke);
                    zustand = t[0] > t[t.length - 1] ? "passt" : "Lücke";
                    vorschlag = "build(p, naehe) Dreiecke " + t.join(" → ") + (zustand === "passt" ? " folgen der Nähe" : " — fallen nicht mit der Nähe, die Stufe 0..2 der Welt sieht dasselbe Werk");
                } else vorschlag = "build(p, naehe) mit naehe → Stufe 0..2; der Entwurf zeichnet eine feste Auflösung" + (q.parameter ? " (" + z("parameter") + ")" : "");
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

// der Abgleich eines Entwurfs MIT Block, ohne Hand-Eintrag: jede Block-Funktion gegen die gleichnamige des Kerns an denselben Punkten
function kernZwilling(name) {
    let man;
    try {
        man = JSON.parse(fs.readFileSync(path.join(WURZEL, "cores.manifest.json"), "utf8"));
    } catch {
        return null;
    }
    const re = new RegExp("\\bfunction\\s+" + name + "\\s*\\(");
    for (const k of man)
        for (const s of k.scripts || []) {
            let t;
            try {
                t = fs.readFileSync(path.join(WURZEL, s), "utf8");
            } catch {
                continue;
            }
            if (!re.test(t)) continue;
            try {
                const ns = require("./welt-boot.cjs").studioKern(k.vertrag || s, k.ns);
                const f = ns && (typeof ns[name] === "function" ? ns[name] : Object.values(ns).map((v) => v && typeof v === "object" && v[name]).find((v) => typeof v === "function"));
                if (f) return { f, wo: s, kern: k.id };
            } catch {}
        }
    return null;
}
function abw(a, b) {
    if (typeof a === "number" && typeof b === "number") return Math.abs(a - b);
    if (a && b && typeof a === "object" && typeof b === "object") {
        let m = 0;
        for (const k of Object.keys(a)) m = Math.max(m, abw(a[k], b[k]));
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
function abgleichBlock(src, n = 100, zwilling = kernZwilling) {
    const blk = kernBlock(src);
    if (!blk) throw new Error("entwurf-saug: kein Block KERN-ANFANG … KERN-ENDE");
    const B = saugBlock(blk, [1]);
    if (!B.K) throw new Error("entwurf-saug: " + B.fehler.join(" · "));
    const T = B.K.PARAMETER;
    const bereiche = (Array.isArray(T) ? T : T ? Object.entries(T).map(([name, e]) => Object.assign({ name }, typeof e === "object" ? e : { wert: e })) : []).filter((e) => Array.isArray(e.bereich || e.range));
    const r = folge(69);
    const punkte = Array.from({ length: n }, () => {
        const p = Object.assign({}, B.p);
        for (const e of bereiche) {
            const [a, b] = e.bereich || e.range;
            p[e.name || e.id] = a + (b - a) * r();
        }
        return p;
    });
    const namen = funktionen(blk.text)
        .map((f) => f.name)
        .filter((nm, i, a) => a.indexOf(nm) === i && typeof B.ctx[nm] === "function");
    const gesetze = namen.map((name) => {
        const z = zwilling(name);
        if (!z) return { name, punkte: 0, gleich: false, max: null, wo: "kein Kern-Zwilling" };
        let max = 0;
        for (const p of punkte)
            try {
                max = Math.max(max, abw(B.ctx[name](p), z.f(p)));
            } catch (e) {
                max = Infinity;
            }
        return { name, punkte: punkte.length, gleich: max <= 1e-3, max, wo: z.wo };
    });
    return { gesetze, gleich: gesetze.filter((g) => g.gleich).length, von: gesetze.length, hand: 0 };
}

// (rein) nur der Code: CSS, Prosa und Kommentare werden Leerzeichen, die Zeilen bleiben (sonst trifft „background" den Boden)
function nurCode(src) {
    const leer = (s) => s.replace(/[^\n]/g, " ");
    let aus = src.replace(/<style[\s\S]*?<\/style>/gi, leer);
    if (/<script/i.test(aus)) aus = aus.replace(/(^|<\/script>)([\s\S]*?)(<script[^>]*>|$)/gi, (m, a, b, c) => a + leer(b) + c);
    return aus.replace(/\/\*[\s\S]*?\*\//g, leer).replace(/(^|[^:"'\\])\/\/[^\n]*/g, (m, a) => a + leer(m.slice(a.length)));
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
    const cam = (camVar && zahl3(code.match(new RegExp("\\b" + camVar + "\\.position\\.set" + N3)))) || zahl3(code.match(new RegExp("\\bCAM_(?:BASE|POS)\\w*" + V + N3)));
    const ziel = zahl3(code.match(new RegExp("(?:\\b" + (camVar || "camera") + "\\.lookAt|target\\.set|\\btarget" + V + "|\\bCAM_(?:LOOK|ZIEL|TARGET)\\w*" + V + ")" + N3))) || [0, 0, 0];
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
        [/\b(?:THREE\.)?Fog(?:Exp2)?\(|scene\.fog\b/, "Nebel"],
        [/Bokeh|DepthOfField|\bfocus\b|aperture/i, "Schärfentiefe"],
        [/SpotLight\([^)]*\)[\s\S]{0,400}?\.map\s*=|gobo/i, "Gobo"],
        [/\bfitCam\w*\(|\bfit(?:Camera|ToView)\w*\(/, "Laufzeit-Kamera"],
        [/(?:Hemisphere|Point|Spot|RectArea)Light\(/, "Nebenlichter"],
    ];
    aus.luecken = luecke.filter(([re]) => re.test(code)).map(([, n]) => n);
    if (lichter.length > 1) aus.luecken.push("Nebenlichter " + (lichter.length - 1));
    aus.luecken = [...new Set(aus.luecken)];
    return aus;
}
// (rein) die Sicht der Reihe aus den Bühnen-Zahlen: Richtung, Höhe, fov der Kamera, Licht relativ zu ihr
function buehneSicht(z, gegenstand) {
    if (!z || !z.kamera || !Number.isFinite(z.kamera.fov)) return null;
    const k = z.kamera;
    const licht = z.sonne ? { az: Math.round((((z.sonne.az - k.az + 540) % 360) - 180) * 10) / 10, el: z.sonne.hoehe } : null;
    return { az: k.az, el: k.el, fov: k.fov, abstand: z.abstand, ziel: k.ziel, gegenstand, luecken: z.luecken || [], licht };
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
// der Griff: Werk-Worte → { gegenstand, bild, sicht, vorzug } in EINEM Ruf (null, wenn kein Entwurf)
function entwurfBuehne(worte, ordner = ORDNER) {
    const e = entwurfDerReihe(worte, ordner);
    if (!e) return null;
    const html = fs.readFileSync(e.html, "utf8");
    const z = buehneZahlen(nurCode(html));
    return { ...e, zahlen: z, sicht: buehneSicht(z, e.gegenstand), vorzug: entwurfVorzug(html) };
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
// (rein) passt, was die Seite zeigt, zum Gegenstand? — ein Wort des Gezeigten IST der Gegenstand (motorrad_supersport → motorrad)
function gegenstandPasst(g, gezeigt) {
    return !!g && woerter(gezeigt).includes(String(g).toLowerCase());
}
// (rein) das Wort der Brücke, das den Gegenstand zeigt: genau g · das Wort mit g UND dem Vorzug · das erste mit g — sonst null
function wahlDesEntwurfs(g, dsl, vorzug) {
    const L = [].concat(dsl || []).map(String);
    if (!g) return null;
    const mit = L.filter((w) => woerter(w).includes(g));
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
    // jede Tafel, deren Kopf „Gesetz" trägt; die Nummer-Spalte ist frei
    let inTafel = false;
    let vorige = [];
    const reihen = [];
    for (const z of md.split("\n")) {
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
        if (inTafel) reihen.push(/^\d+$/.test(zellen[0]) ? [zellen[0], zellen[1] || "", zellen[2] || ""] : [String(reihen.length + 1), zellen[0], zellen[1] || ""]);
    }
    for (const r of reihen) {
        const m = [null, ...r];
        const namen = [...m[3].matchAll(/`([^`]+)`/g)].flatMap((x) => x[1].split(/[\s,·]+/)).filter((w) => /^[A-Za-z_$][\w$]*$/.test(w));
        const bind = namen.map((n) => {
            const f = fn.find((x) => x.name === n);
            if (f) return n + " Z." + f.zeile + (f.rein ? " rein" : " unrein (" + f.grund + ")");
            const g = zeilen.findIndex((z) => new RegExp("\\b(?:float|vec[234]|mat[34]|void|bool|int)\\s+" + n + "\\s*\\(").test(z));
            if (g >= 0) return n + " Z." + (g + 1) + " Shader";
            const i = zeilen.findIndex((z) => new RegExp("\\b(?:const|let|var)\\s+" + n + "\\b").test(z));
            return i < 0 ? n + " fehlt" : n + " Z." + (i + 1) + (/^(VS|FS|CS)_/.test(n) ? " Shader" : " Wert");
        });
        gesetze.push({ nr: +m[1], name: m[2].replace(/\*/g, "").split("·")[0].trim(), bind });
    }
    // ohne Tafel: die nummerierte Liste „n. **Name.** …" unter „Gesetze" — ihre Funktion nennt das Rezept nicht
    if (!gesetze.length) {
        const ab = md.search(/^#+[^\n]*Gesetz/im);
        const teil = ab < 0 ? "" : md.slice(ab).split(/\n#+ /)[0];
        for (const m of teil.matchAll(/^(\d+)\.\s+\*\*([^*]+)\*\*/gm)) gesetze.push({ nr: +m[1], name: m[2].replace(/\.$/, ""), bind: [] });
    }
    return gesetze;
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
    return { gegenstand, block: !!blk, blockZeile: blk ? blk.zeile : 0, q, B, L, ms: Date.now() - t0 };
}

function bericht(r) {
    const { q, B, L } = r;
    const o = [];
    o.push("ENTWURF " + r.gegenstand + " · " + (r.block ? "Block ab Z." + r.blockZeile : "OHNE Block — die Liste aus dem Quelltext"));
    if (B) {
        o.push("  lehren(p): " + (B.lehren ? B.lehren.n + " von " + B.lehren.m + " wahr" + (B.lehren.falsch.length ? " (falsch: " + B.lehren.falsch.join(", ") + ")" : "") : "—"));
        for (const b of B.bau || []) o.push("  build(p, " + b.naehe + "): " + (b.fehler ? "wirft " + b.fehler : b.dreiecke + " Dreiecke in " + b.ms.toFixed(1) + " ms"));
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
        if (!q.gesetze.length) o.push("  rezept.md: Gesetze 0 — LÜCKE: weder Gesetz-Tafel noch gereihte Liste, kein Gesetz ist an eine Funktion gebunden");
        else o.push("  rezept.md: Gesetze " + q.gesetze.length + " · gebunden " + geb.length + " · rein " + rein.length);
        for (const g of q.gesetze) o.push("    " + String(g.nr).padStart(2) + " " + g.name.slice(0, 34).padEnd(34) + " " + (g.bind.length ? g.bind.join(" · ") : "ohne Funktions-Namen im Rezept"));
    } else o.push("  rezept.md fehlt — keine Gesetze zu binden");
    o.push("LÜCKEN " + L.filter((l) => l.zustand !== "passt").length + " von " + L.length);
    for (const l of L) o.push("  " + (l.zustand === "passt" ? "passt " : l.zustand === "nah" ? "nah   " : "LÜCKE ") + l.feld.padEnd(19) + l.leser + "\n         " + l.vorschlag);
    o.push("Antwort in " + r.ms + " ms" + (r.ms > FRIST_MS ? " — ROT über " + FRIST_MS + " ms" : ""));
    return o.join("\n");
}

// Selbsttest: ein kleiner Entwurf mit Block (2 von 3 Lehren, Nähe senkt Dreiecke, ein unbesäter Zufall in Z. 9) und einer ohne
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
    const A = abgleichBlock(roh, 20, (name) => (name === "hoehe" ? { f: (p) => p.r * 2, wo: "probe" } : name === "derive" ? { f: (p) => ({ d: p.r * 3 }), wo: "probe" } : null));
    const h = A.gesetze.find((g) => g.name === "hoehe");
    const d = A.gesetze.find((g) => g.name === "derive");
    pruef("Abgleich ohne Hand: hoehe gleich, derive weicht ab, 0 Hand-Einträge", h.gleich && !d.gleich && A.hand === 0, A.gleich + " von " + A.von);
    const t0 = Date.now();
    const E = require("./entwurf-abgleich.cjs").abgleich("probe-ohne-hand", roh, null, 5);
    pruef("entwurf-abgleich nimmt den Block ohne GEGENSTAND-Eintrag (4 Funktionen, 0 Hand)", E.hand === 0 && E.von === 4, E.von + " Gesetze, hand " + E.hand + " in " + (Date.now() - t0) + " ms");
    const leer = saugQuelltext("<html><body>nichts</body></html>");
    pruef("ohne alles: nie still leer (PARAMETER fehlt, Renderer fehlt)", leer.parameter === null && leer.renderer === null && luecken(leer, null).length === 10, "");
    const bz = (s) => buehneZahlen(nurCode("<style>body{background:#fff}</style><script>" + s + "</script>"));
    const gegen = bz("const camera=new THREE.PerspectiveCamera(34,1,0.1,99);camera.position.set(0,2,10);\nconst sun=new THREE.DirectionalLight(0xffffff,3);sun.position.set(0,5,-20);\nconst groundMat=new THREE.MeshStandardMaterial({color:0x777777});");
    pruef("Bühne: fov 34, Sonne hinter dem Ziel = Gegenlicht, Boden-L* 50 ± 1, 1 Stoff, CSS zählt nicht", gegen.fov === 34 && gegen.licht === "Gegenlicht" && Math.abs(gegen.bodenL - 50) < 1 && gegen.stoffe === 1, JSON.stringify(gegen));
    const auf = bz("const camera=new THREE.PerspectiveCamera(50,1,0.1,99);camera.position.set(0,2,10);\nconst sun=new THREE.DirectionalLight(0xffffff,3);sun.position.set(1,9,12);");
    pruef("Bühne: Sonne hinter der Kamera = Auflicht, Höhe > 30°", auf.licht === "Auflicht" && auf.sonneHoehe > 30, JSON.stringify(auf));
    // A71: die ganze Bühne als Zahl — Pose, Sonne relativ, Lücken
    const mot = bz("const camera=new THREE.PerspectiveCamera(36,1,0.1,99);camera.position.set(3.2,1.6,3.9);\nconst o={};o.target=new THREE.Vector3(-0.05,0.72,0);\nconst key=new THREE.DirectionalLight(0xffffff,2.5);key.position.set(4,8,3.5);");
    pruef("Bühne: Ziel aus target=new Vector3, Pose az 39,8 el 9,8 fov 36", mot.kamera && Math.abs(mot.kamera.az - 39.8) < 0.3 && Math.abs(mot.kamera.el - 9.8) < 0.3 && mot.kamera.fov === 36, JSON.stringify(mot.kamera));
    const auz = bz("const camera=new THREE.PerspectiveCamera(34,1,0.1,99);camera.position.set(7.5,4.5,10.5);\noc.target.set(0,1.4,0);\nscene.fog=new THREE.Fog(0xffffff,10,90);\nscene.background=new THREE.Color(0x808080);\nconst s=new THREE.DirectionalLight(0xffffff,2);s.position.set(0,9,-9);\nconst h=new THREE.HemisphereLight(0xffffff,0x444444,1);");
    pruef("Bühne: target.set, az 35,5 el 13,5, Nebel + Nebenlichter als Lücke, Grund-L* 54", auz.kamera && Math.abs(auz.kamera.az - 35.5) < 0.3 && Math.abs(auz.kamera.el - 13.5) < 0.3 && auz.luecken.includes("Nebel") && auz.luecken.includes("Nebenlichter") && Math.abs(auz.grundL - 53.6) < 1, JSON.stringify([auz.kamera, auz.luecken, auz.grundL]));
    const si = buehneSicht(auz, "aufzug");
    pruef("Sicht: Sonne relativ zur Kamera (Gegenlicht ≈ ±145°), fov 34", si && si.fov === 34 && Math.abs(Math.abs(si.licht.az) - 144.5) < 1 && si.licht.el > 30, JSON.stringify(si && si.licht));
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
    fs.rmSync(tmp, { recursive: true, force: true });
    pruef("A71 Gegenstand aus neben: …/entwurf/motorrad/bild.jpg → motorrad, ein fremdes Bild → null", entwurfAusNeben(["artifacts\\entwurf\\motorrad\\bild.jpg"]) === "motorrad" && entwurfAusNeben(["referenz/anker/x/bild.jpg"]) === null, entwurfAusNeben(["artifacts/entwurf/motorrad/bild.jpg"])); // prettier-ignore
    pruef("A71 Gegenprobe: gt neben motorrad ist fremd (ROT mit beiden Namen), motorrad_supersport passt", !gegenstandPasst("motorrad", "gt gt vehicle gt") && gegenstandPasst("motorrad", "vehicle motorrad_supersport") && /ENTWURF motorrad neben, die Seite zeigt „gt“.*keine Zahl/.test(entwurfFremd("motorrad", "gt", "motorrad_supersport")) && entwurfFremd("motorrad", "motorrad_cafe", "x") === null, entwurfFremd("motorrad", "gt", "motorrad_supersport")); // prettier-ignore
    const dslG = ["gt", "supersport", "motorrad_cafe", "motorrad_supersport", "probefahrt"];
    pruef("A71 Wort des Entwurfs: der Vorzug der Seite (supersport) vor der Reihenfolge, genau g vor allem, ohne Treffer null", wahlDesEntwurfs("motorrad", dslG, "supersport") === "motorrad_supersport" && wahlDesEntwurfs("motorrad", dslG, null) === "motorrad_cafe" && wahlDesEntwurfs("aufzug", ["haus", "aufzug", "dorf"], null) === "aufzug" && wahlDesEntwurfs("moos", dslG, null) === null, wahlDesEntwurfs("motorrad", dslG, "supersport")); // prettier-ignore
    pruef("A71 Vorzug aus der Entwurfs-Seite: der Knopf, den sie anschaltet", entwurfVorzug("if(name==='Supersport')b.classList.add('on');") === "supersport" && entwurfVorzug("<html></html>") === null, entwurfVorzug("if(name==='Supersport')b.classList.add('on');")); // prettier-ignore
    pruef("A71 gereichte Wahl findet keinen Entwurf: nur das Gezeigte zählt (gt mit Wahl-JSON presetId motorrad ist fremd)", !gegenstandPasst("motorrad", "garage vehicle gt") && entwurfFremd("aufzug", "haus", null) !== null, entwurfFremd("aufzug", "haus", null)); // prettier-ignore
    const zl = entwurfZeile(null, "gt gt", ["aufzug", "motorrad"]);
    const zt = entwurfZeile({ gegenstand: "aufzug", sicht: si }, "aufzug", []);
    pruef("Zeile: ohne Treffer laut mit Wahl und Liste, mit Treffer Gegenstand und fov", /ENTWURF keiner.*gt gt.*aufzug · motorrad/.test(zl) && /ENTWURF aufzug.*fov 34/.test(zt), zl + " | " + zt); // prettier-ignore
    return fall;
}

const entwuerfe = () => (fs.existsSync(ORDNER) ? fs.readdirSync(ORDNER).filter((d) => fs.existsSync(path.join(ORDNER, d, "index.html"))) : []);

module.exports = { saug, bericht, entwuerfe, saugBlock, saugQuelltext, luecken, abgleichBlock, kernBlock, funktionen, dreiecke, selbsttest, LESER, buehneZahlen, buehneSicht, entwurfDerReihe, entwurfBuehne, entwurfZeile, entwurfAusNeben, entwurfVorzug, gegenstandPasst, wahlDesEntwurfs, entwurfFremd }; // prettier-ignore

if (require.main === module) {
    const a = process.argv.slice(2);
    if (a[0] === "--selbst") {
        const f = selbsttest();
        for (const x of f) console.log((x.ok ? "ok   " : "ROT  ") + x.name + (x.ok ? "" : " · ist " + x.ist));
        const rot = f.filter((x) => !x.ok).length;
        console.log(rot ? "SELBSTTEST ROT: " + rot + " von " + f.length + " Fällen" : "SELBSTTEST GRÜN: " + f.length + " von " + f.length);
        process.exitCode = rot ? 1 : 0;
    } else if (a[0] === "--alle") {
        const da = entwuerfe();
        const t0 = Date.now();
        for (const g of da) console.log(bericht(saug(g)) + "\n");
        console.log("ALLE " + da.length + " Entwürfe mit Liste in " + (Date.now() - t0) + " ms");
    } else console.log(bericht(saug(a[0] || "groesse")));
}
