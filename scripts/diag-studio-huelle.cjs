#!/usr/bin/env node
// diag-studio-huelle.cjs — DIE WAND DER STUDIO-HÜLLE (Studio-Welle 1, K41; Welle 2, K47 die terrain-Familie; Synthese §2.1
// W4a, gate:studio-huelle).
//
// EIN UI-Modul (worlds/huelle/huelle.js) trägt die Regler, die Sitzung (Undo/Redo · Same · Sperre), die Kosten-Leiste
// und die Portal-Brücke aller umgestiegenen Studios UND der Welt-Werkstatt. Die Wand nennt jede Kopie beim Namen:
//   H1 Hand-Regler    ein <input type="range"> von Hand in worlds/<welt>/index.html, ein `type = "range"` in einer Shell
//                     oder in den Werkstatt-Dateien des Stamms (am Regler-Glied) — der EINE Generator ist AnazhHuelle.regler
//   H2 Brücken-Kopie  eine eigene ready-Meldung (`type: "ready"`) oder ein Element-Adapter (`op[0]` je Element des
//                     Programms) außerhalb der Hülle — die EINE Brücke ist AnazhHuelle.bruecke
//   H3 Umstieg        (D3: die Text-Präsenz fiel) die Brücke beweist gate:portal-konformanz je Betreten (readyEcho), die
//                     Sitzung je Studio der Gang (--engine: Strg+Z nimmt den noch offenen Zug zurück, Strg+Umschalt+Z
//                     und Strg+Y bringen ihn wieder — die Folge VERLAUF)
//   H4 Labor = Welt   ein Ofen-Studio (MESHFREI-Kern, die Welt bäckt seine Gestalt über BAKERS_BY_KIND) zeigt den Ofen-Körper
//                     (K45: das tetrapoda-Labor zeigte 1 299 852 △ gegen die Welt-Zeile 62 000, K45-2: das koerperstudio-Labor
//                     332 645 △ gegen 40 000) — am Verhalten im Gang (--engine): L0 der Kosten-Leiste über der Welt-Zeile ist ROT.
//   H5 Ziel-Bild      jede Welt der Hülle trägt ihr Panorama (die Tor-Membran der Heimat liest es, D8) im Export
//                     worlds/tor-ziele.json, gebacken an den Quellen von HEUTE (Stempel SHA-256, `?v=` fällt); ohne
//                     Bild benannt: die übersetzte Welt (ihre Szene reist im enter) und die sandgesicherten
//   H6 EINE ENGINE    (Netz, --engine) die Studio-SEITE worlds/<welt>/index.html im Browser, gezählt ihre Anfragen: eine
//                     Engine-Kopie im Studio-Baum (worlds/*/lib/) oder das r160-UMD (vendor/three.min.js) ist ROT beim
//                     Namen, wer three lädt, lädt die der Welt (vendor/three.webgpu, r184); lädt die Seite die Welt
//                     (ihre Ankunft stamm/dirigent-ankunft.js), ist die isolierte Bühne aufgelöst — ROT. Wer noch fremd lädt, steht in der Ratsche.
//   H11 EINE BÜHNE    ein Studio, das seinen Renderer selbst baut oder das Licht der Welt selbst ruft (`new THREE.WebGPURenderer`,
//                     `__weltLicht.buehne`, `buehneZeichnet`), ist ROT — die EINE Bühne ist AnazhHuelle.buehne (w28-studio-welt)
//   H9 BÜHNE DER WELT (studios.K4, w13-buehne-lack) die Wand steht im Gesetz (welt-licht.js `buehneZeichnet`): jedes Bild einer
//                     Bühne der Welt (garage, schmiede) bricht laut beim Namen, wenn sie neben dem Licht der Welt ein eigenes trägt
//                     — ein Licht neben der Sonne, Sonne oder Belichtung neben dem Gesetz, ein Himmel neben seinem Knoten, ein Stoff
//                     mit eigener Umgebung; der Gang (--engine) liest es über den EINEN Sammler der Seitenfehler. Der Selbsttest
//                     spielt die Täter am echten Gesetz (Faden-Scope, three r184) ein: ein Licht neben der Sonne und eine
//                     Belichtung neben der des Gesetzes — beide beim Namen. An der echten garage (06.11., swiftshader) nannte die
//                     Wand das Haupt der Matrix-Antike („key") und die Belichtung von main (1,04 statt 0,51); die saubere Bühne zeichnet.
//   H10 WERK DER WELT (studios.K4, Labor = Welt) die Wurzel jeder Bühne trägt das Werk, das ihre Übergabe in die Welt schickt: die
//                     erste Zeile der Kosten-Leiste nennt das Maß der Hülle (`werkMass`, die Box der Wurzel gegen die Box des Werks
//                     aus dem Kern der Welt), gelesen im Stand der Öffnung; ein Mesh-Studio ohne Maß ist ROT.
// Ausgenommen, benannt: die zwei sandgesicherten Welten begegnung + schwarm (CSP default-src 'none': sie laden kein
// Skript, ihr Protokoll richtet gate:portal-konformanz). Die terrain-Familie (terrain + gelaende) trägt seit K47 keine
// Ausnahme mehr.
//
//   node scripts/diag-studio-huelle.cjs --selftest   die Täter eingespielt (je Wand H1–H6 die Fälle in `selbsttest`) → rot beim Namen
//   node scripts/diag-studio-huelle.cjs              der Baum gegen H1–H5
//   node scripts/diag-studio-huelle.cjs --panorama [welt,…]   H5: je Welt der Hülle ihr Ziel-Bild backen (worlds/<welt>/panorama.f16,
//                                                    der Stempel in worlds/tor-ziele.json); auf der echten GPU (Lehre 17)
//   node scripts/diag-studio-huelle.cjs --engine     DER GANG je Seite der Hülle: ihre Anfragen (H6), ihre Sitzung (H3),
//                                                    die L0 eines Ofen-Labors (H4); Port STUDIO_HUELLE_PORT (8742)
"use strict";
const { fehlerText, statikServer, starteBrowser, ROOT, hauptLauf, waitFor, wandEnde, ausDatei, path, fs, stammLib, crypto, jsonLesen, jsonSchreiben, fadenScope } = require("./lib/welt-boot.cjs");
const { istHardwareAdapter } = require("./lib/software-gpu.cjs");

// Die Welten auf der Hülle (Studios mit Reglern + die Nebenwelten mit der Brücke allein) und das Gelände-Studio, das als
// Panel über der Welt-Engine lebt (index.html?studio=gelaende: keine eigene Shell, keine Brücke — die Heimat IST die Welt).
const STUDIOS = ["garage", "schmiede", "portale", "klang", "fachwerk", "koerperstudio", "tetrapoda", "terrain"];
const NEBENWELTEN = ["skeleton", "fluid", "translated"];
const GELAENDE = "worlds/gelaende/studio.js";
const SAND = "sandgesichert (CSP default-src 'none'), Protokoll: gate:portal-konformanz";
const AUSGENOMMEN = { begegnung: SAND, schwarm: SAND };
// H13 DER FESTE STAND DER REGLER (huelle10 8.12.): je Studio die Regler-Zeilen `{ id, lab }` seiner Dateien vor huelle8 (ee330f2159^,
// gezählt mit `git grep` über worlds/<studio>) — der Boden, unter den kein Studio fällt. REGLER_KERN: die Zeilen des Vertrags, die
// ein Studio ganz liest (terrain: `ZEILEN = PARAMS_BY_KIND`, je Art des gewählten Rezepts). REGLER_ERBE: wohin ein Regler des Stands
// ging — die Zeile, die ihn heute trägt, das Fach der Bühne, oder sein Fall mit Grund.
const REGLER_STAND = {
    fachwerk: ["budget", "exp", "leute", "lod", "nH", "wohl"],
    fluid: ["energie", "verblassen", "wucht"],
    flur: ["tag"],
    garage: ["anim", "dreh", "explode"],
    klang: ["echo", "laenge", "volume"],
    skeleton: ["hell", "ton"],
    terrain: ["api", "delta", "elong", "fps", "gen", "jahr", "laub", "leaf", "rgh", "rnd", "sicht", "slim", "sph", "str", "trop"],
    tetrapoda: ["alter", "tempo"],
    translated: ["abstand", "hoehe", "umlauf"],
};
const REGLER_KERN = { terrain: [["foundry-core.js", "var PARAMS_BY_KIND = {"]] };
const WALD_FIEL = "der begehbare Wald des Labors fiel mit huelle8 — er ist die Welt selbst („In der Welt ansehen“), kein Zwilling auf der Bühne";
const REGLER_ERBE = {
    terrain: {
        api: { zeile: "apical" }, // die Dials der Pflanze sind die Zeilen des Baums (PARAMS_BY_KIND.tree)
        leaf: { zeile: "leafD" },
        rnd: { zeile: "round" }, // die Dials des Felses sind die Zeilen des Felses (PARAMS_BY_KIND.rock, huelle10)
        rgh: { zeile: "rough" },
        str: { zeile: "strat" },
        jahr: { fach: "jahr" }, // das Jahr des Labors ist das Fach Jahr der Bühne (huelle9)
        fps: { gefallen: WALD_FIEL },
        laub: { gefallen: WALD_FIEL },
        sicht: { gefallen: WALD_FIEL },
    },
    // die Ansicht und das Alter sind Fächer der Erklärung (huelle12 8.12., huelle `ansichtFach`, `alterFach`): dieselbe Zeile in jedem
    // Studio, das die Achse liest
    garage: { explode: { fach: "ansicht" }, dreh: { fach: "ansicht" }, anim: { fach: "gang" } },
    // der Wohlstand ist das Fach Stand der Hülle (B12 zweiter Lauf, `standFach`: der Rang im Vermögen, samen-core STAND_GESETZ)
    fachwerk: { exp: { fach: "ansicht" }, lod: { fach: "stufe" }, wohl: { fach: "stand" } },
    tetrapoda: { alter: { fach: "alter" }, tempo: { fach: "gang" } },
};
// H4 — die Ofen-Studios (die Welt bäckt ihre Gestalt über BAKERS_BY_KIND); der Gang liest ihre L0 an der Kosten-Leiste (keine Ausnahme).
const OFEN_STUDIOS = { tetrapoda: 1, koerperstudio: 1 };
const HAND_RANGE_HTML = /<input\b[^>]*\btype\s*=\s*["']?range\b/gi;
const HAND_RANGE_JS = /\.type\s*=\s*["']range["']|\btype\s*:\s*["']range["']|<input[^>]*type\s*=\s*\\?["']?range/g;
const READY_LITERAL = /type\s*:\s*["']ready["']/g;
const ELEMENT_ADAPTER = /\(\s*op\s*&&\s*op\s*\[\s*0\s*\]\s*\)/g;
// H11 — DIE BÜHNE IST EINE (w28-studio-welt): der Renderer der Welt, ihr Licht an ihrer Uhr, der Vorbau und die Treue sind Glied der Hülle
// (AnazhHuelle.buehne). Bis dahin trug die garage ihren Anschluss (R.init → buehne, Vorbau, Software-Raster) und die schmiede einen
// zweiten ohne Vorbau; der Himmel der Bühne stand hinter dem Vorbau schwarz, eine Uhr reichte keine durch.
const EIGENE_BUEHNE = /new\s+THREE\.WebGPURenderer\s*\(|__weltLicht\s*\.\s*buehne(?:Zeichnet)?\s*\(/g;
const PORT = Number(process.env.STUDIO_HUELLE_PORT || 8742); // der Gang und das Backen
// H6 — EINE ENGINE: die Pfade der Anfragen einer Seite; die Ratsche nennt, wer noch fremd lädt (sie zieht nur an).
const ENGINE_FREMD = /^\/(?:worlds\/[^/]+\/lib\/[^/]+|vendor\/three\.min\.js)$/;
const ENGINE_EINE = "/vendor/three.webgpu.min.js";
// Die Welt ist geladen, wo ihre Ankunft lädt (der Boot hängt an stamm/dirigent-ankunft.js). Den Stamm OHNE Ankunft und die Liste
// der Seite der Welt (/index.html, gelesen als Text) lädt die EINE Bühne (AnazhHuelle.buehne) — bis w28-studio-seiten war jede
// Anfrage an /stamm/ ROT, also jede Seite auf der Bühne (garage, schmiede, portale).
const WELT_GELADEN = /^\/stamm\/dirigent-ankunft\.js$/;
// Die portale fiel aus ihr mit w28-studio-seiten (AnazhHuelle.studio: das Werk der Welt auf der EINEN Bühne), die fachwerk mit
// fachwerk-buehne (ihr r128, ihr Licht und die GLSL-Blende fielen in derselben Welle).
// tetrapoda fiel aus ihr mit huelle6 (8.12.), terrain mit huelle8 (8.12.: r128, elf Beipack-Skripte und sechs Lampen fielen, das Labor
// zeichnet das Werk der Welt auf der EINEN Bühne)
const ENGINE_RATSCHE = { fluid: "r183" };
// H6 OHNE BROWSER (w28-studio-seiten): dieselbe Ratsche am Text der Studio-Seite — ein `<script src>` auf eine Engine-Kopie
// (`…/lib/three*.js`, das r160-UMD `vendor/three.min.js`) ist fremd; der Gang (--engine) zählt dazu die dynamischen Anfragen.
// Gezählt: die Studios auf der EINEN Engine und die, deren Werk die Bühne der Welt zeichnet (`AnazhHuelle.studio`).
const ENGINE_FREMD_SRC = /<script\b[^>]*\bsrc\s*=\s*["'](?:[^"']*\/)?(?:lib\/three[\w.-]*\.js|vendor\/three\.min\.js)/i;
const STUDIO_DER_WELT = /\bAnazhHuelle\s*\.\s*studio\s*\(/;
// H10 — DIE BÜHNE ZEIGT DAS WERK DER WELT (studios.K4, Labor = Welt): die erste Zeile der Kosten-Leiste trägt je Bau das Maß der Hülle
// (`werkMass`: die Box der Wurzel der Bühne gegen die Box des Werks, das der Kern der Welt für ihre Übergabe baut) — ein
// Mesh-Studio ohne Maß ist ROT. Bis w16-studio-welt trug die Wurzel der
// Schmiede ihre Schnitt-Karte (0,433 gegen 0,244 m), die des Fachwerks Parzelle und Flügel (31 × 13,3 × 31 gegen 10,0 × 13,2 × 8,8 m).
// Geurteilt im Stand der Öffnung (Labor = Welt, für JEDES Mesh-Studio ohne Ausnahme): ein Labor-Dial, der keine Zeile des Vertrags
// ist (Phyto-Dial, die Zeit-Achse `jahr` des Fachwerks), ändert die Bühne ohne die Übergabe — das ist eine andere Schuld (studios.K4).
// H3 — DER EINE VERLAUF der Hülle am ersten Hüllen-Schieber: der Zug an seinen Rand, dann im selben Atemzug (der Zug ist noch
// offen) die Tasten; die Folge [vor, Zug, je Taste] liest der Gang, sie wechselt ganz (vor, Zug, vor, Zug …) oder ist ROT.
const VERLAUF = ["Strg+Z", "Strg+Umschalt+Z", "Strg+Z", "Strg+Y", "A", "B"]; // A/B (studios.K2): A zeigt den Stand der Öffnung, B den Zug
const folgeText = (f) => `Schieber ${f[0]} → ${f[1]}` + VERLAUF.map((n, i) => `, ${n} → ${f[i + 2]}`).join("");
// Der Spruch des Gangs (pure Funktion, Gang UND Selbsttest): `netz` je Seite die Pfade ihrer Anfragen (H6), `seiten` je Seite
// die Folge ihrer Sitzung (H3) und die gezeigte L0 eines Ofen-Studios gegen seine Welt-Zeile (H4, die Kosten-Leiste „N / Deckel △").
function pruefeGang(netz, seiten = {}) {
    const rot = [];
    for (const [id, pfade] of Object.entries(netz)) {
        const fremd = [...new Set(pfade.filter((p) => ENGINE_FREMD.test(p)))];
        const welt = pfade.filter((p) => WELT_GELADEN.test(p));
        const ratsche = ENGINE_RATSCHE[id];
        if (welt.length)
            rot.push(`H6 ${id}: die Seite lädt die Welt (${welt.slice(0, 2).join(", ")}) — ein Studio bleibt die isolierte Bühne, nie ein Modus der offenen Welt`);
        if (fremd.length && !ratsche)
            rot.push(`H6 ${id}: die Seite lädt eine fremde Engine (${fremd.slice(0, 3).join(", ")}) statt der EINEN der Welt (${ENGINE_EINE}, r184)`);
        else if (!fremd.length && ratsche)
            rot.push(`H6 ${id}: lädt keine fremde Engine mehr (${ratsche} fiel) — die Ratsche zieht an, ${id} fällt aus ENGINE_RATSCHE`);
        else if (!fremd.length && pfade.some((p) => /^\/vendor\/three/.test(p)) && !pfade.includes(ENGINE_EINE))
            rot.push(`H6 ${id}: three aus vendor/ ohne ${ENGINE_EINE} — die Welt rendert WebGPU r184`);
    }
    for (const [id, { folge: f, kosten }] of Object.entries(seiten)) {
        if (kosten && !OFEN_STUDIOS[id] && id !== "klang" && !(kosten[0] || {}).werkWelt) rot.push(`H10 ${id}: kein Maß des Werks`);
        const fehl = f && (f[0] === f[1] ? 1 : VERLAUF.concat(0, 0).findIndex((_, i) => f[i] !== f[i % 2])); // der erste Schritt, der nicht wechselt
        if (!f && STUDIOS.includes(id)) rot.push(`H3 ${id}: das Studio trägt keine Sitzung (kein Hüllen-Schieber mit Strg+Z)`);
        else if (fehl > 0) rot.push(`H3 ${id}: ${VERLAUF[fehl - 2] || "der Zug"} wirkt nicht (${folgeText(f)}) — der Verlauf der Hülle geht am Schieber vorbei`);
        const [k0 = {}] = kosten || [];
        if (OFEN_STUDIOS[id] && !(+k0.leiste <= +k0.deckel))
            rot.push(`H4 ${id}: Labor L0 ${k0.leiste} △ über der Welt-Zeile ${k0.deckel} — das Labor zeigt nicht den Ofen-Körper`);
    }
    return rot;
}
// H5 — DAS ZIEL-BILD (D8, „Das Tor als Fenster"): jede Welt der Hülle rendert ihr Panorama in IHRER Welt (die Brücke
// `panorama-bitte` → `AnazhHuelle.panorama`, Labor = Welt), gebacken je SHA ihrer Quellen (`--panorama`) und geliefert als
// Datei; die Heimat liest sie (stamm `_torZielBuendel`) und bootet nie eine Ziel-Welt. Die Karte `worlds/tor-ziele.json` nennt je
// Welt Datei und Stempel = SHA-256 über index.html und jede lokale Quelle, die sie lädt (Skript, Stil; `?v=` fällt — die
// Version allein macht kein neues Bild). Ein Stempel, der nicht die Quellen von HEUTE trägt, ist ROT beim Namen; die
// ausgenommenen Welten stehen benannt unter `ohne`.
const TOR_ZIELE = "worlds/tor-ziele.json";
// Ohne Ziel-Bild, benannt: die sandgesicherten Welten (kein Skript, kein Renderer) und die übersetzte Welt (ihre Szene ist
// Spieler-Daten und reist erst im enter — vor dem Betreten hat sie kein Bild; jedes Tor auf sie zeigt kein Fenster).
const OHNE_PANORAMA = Object.assign(
    { translated: "die Szene ist Spieler-Daten und reist erst im enter (stamm PORTAL_TRANSLATED_WORLD) — vor dem Betreten kein Bild" },
    AUSGENOMMEN
);
const PANO = { format: 1, w: 512, h: 256 };
const panoDatei = (id) => `worlds/${id}/panorama.f16`;
const seite = (id) => `worlds/${id}/index.html`; // der Schlüssel einer Welt (Export, Gang, Rahmen)
// Die Quellen einer Welt in der Reihe ihrer index.html (rel zur Wurzel); `lies(rel)` liest Text (die Karte oder die Platte).
function quellenDerWelt(id, lies) {
    const basis = `worlds/${id}`;
    const html = lies(seite(id));
    if (html == null) return null;
    const rels = [seite(id)];
    const re = /<script\b[^>]*\bsrc\s*=\s*["']([^"'?#]+)|<link\b[^>]*\brel\s*=\s*["']stylesheet["'][^>]*\bhref\s*=\s*["']([^"'?#]+)/gi;
    for (let m = re.exec(html); m; m = re.exec(html)) {
        const q = m[1] || m[2];
        if (/^(?:[a-z][\w+.-]*:)?\/\//i.test(q)) continue;
        const rel = path.posix.normalize(path.posix.join(basis, q));
        if (!rels.includes(rel)) rels.push(rel);
    }
    return rels;
}
function panoramaStempel(id, lies) {
    const rels = quellenDerWelt(id, lies);
    if (!rels) return null;
    const h = crypto.createHash("sha256");
    h.update(`panorama ${PANO.format} ${PANO.w}x${PANO.h}\n`);
    for (const rel of rels) {
        const t = lies(rel);
        if (t == null) return null;
        h.update(`${rel}\n${stammLib.sha(t.replace(/\?v=[\w.-]+/g, ""))}\n`);
    }
    return h.digest("hex");
}
const liesAus = (karte) => (rel) => {
    if (rel in karte) return karte[rel];
    const f = path.join(ROOT, rel);
    return fs.existsSync(f) ? ausDatei(f) : null;
};

// Die Werkstatt-Dateien des Stamms: die Dateien, die die Regler-Glieder der Werkstatt tragen (am Glied, nie am Datei-Namen).
const REGLER_GLIED = "_workshopRenderStudioParams";
const WERKSTATT = new Set(["_workshopRenderRecipePanel", REGLER_GLIED].map((m) => stammLib.dateiVon(ROOT, m)));
// Der Baum als Text-Karte (rel → Inhalt): die Wand und ihr Selbsttest lesen DIESELBE Karte.
function baum() {
    const karte = {};
    const w = path.join(ROOT, "worlds");
    for (const id of fs.readdirSync(w)) {
        const d = path.join(w, id);
        if (!fs.statSync(d).isDirectory()) continue;
        for (const f of fs.readdirSync(d)) {
            if (!/\.(html|js)$/.test(f)) continue;
            karte[`worlds/${id}/${f}`] = ausDatei(path.join(d, f));
        }
    }
    for (const rel of WERKSTATT) karte[rel] = ausDatei(rel);
    for (const id in REGLER_KERN) for (const [rel] of REGLER_KERN[id]) karte[rel] = ausDatei(rel);
    // die Zeit der Welt (H15): ihr Kern und die Bücher, die ihr Jahr aus ihr lesen
    for (const rel of ["samen-core.js", "vehicle-core.js", "koerper-core.js", "fachwerk-zeit.js", "fachwerk-core.js"]) karte[rel] = ausDatei(rel);
    karte[TOR_ZIELE] = liesAus({})(TOR_ZIELE);
    return karte;
}

// H12 DIE RUHE DER WELT (w28-studio-seiten): die Tor-Seite auf der EINEN Bühne zeigt jeden Flügel in der Pose der Welt, solange der
// Nutzer nichts drückt — der Flügel-Rückruf der Bühne (`buehne.fluegel(g, act)`, huelle.js) reicht je Flügel die Ruhe der Welt
// (`_tuerFernAnteil`), die Seite gibt sie zurück. VERHALTEN, nicht Text: porta.js läuft im vm gegen die Hülle als Attrappe (sie
// fängt `studio(o)` und den Rückruf), drei Takte ohne Taste müssen die Ruhe zurückgeben, E öffnet die Vorderflügel von der Ruhe
// aus, die Hinterflügel bleiben in ihr. Bis zu diesem Schnitt schrieb jeder Takt `doorAngle 0 / DOOR_OPEN` — das Tor stand zu.
const RUHE_PROBE = 0.37;
function torRuhe(text) {
    const vm = require("vm");
    let o = null,
        act = null;
    const el = () => ({ children: [], appendChild() {}, classList: { toggle() {} }, textContent: "", onclick: null });
    const tasten = [];
    const buehne = { renderer: {}, fluegel: (g, a) => (act = a), passageTakt() {}, passage: () => new Promise(() => {}), passageFort() {} };
    const H = {
        studio: (x) => ((o = x), { szene: {}, kamera: {}, kugel: {}, buehne, teller: { add() {} }, wecke() {}, steht: new Promise(() => {}), kopf: null, bau: () => new Promise(() => {}) }),
        sitzung: () => ({ leiste() {}, schritt: (f) => f(), wuerfeln() {} }),
        regler: () => ({ setzen() {} }),
        kosten: () => ({ neu() {} }),
        bruecke() {},
        knopfMitText() {},
    };
    const PC = { PRESETS: { kathedrale: { lab: "Kathedrale", s: {} } }, PARAMS_BY_KIND: { gate: [] }, TUER_GESETZ: { offen: 1.95 }, PORTAL_RENDER_CONFIG: { lod: { budget: {}, kindStages: {} } }, deriveGate: () => ({}), gateParams: () => ({}) };
    const doc = { getElementById: (id) => (id === "law" || id === "doorPrompt" ? null : el()), createElement: el };
    const welt = { AnazhHuelle: H, document: doc, addEventListener: (n, f) => n === "keydown" && tasten.push(f) };
    welt.window = Object.assign(welt, { __portaCore: PC });
    try {
        vm.runInNewContext(text, welt, { filename: "worlds/portale/porta.js", timeout: 2000 });
    } catch (e) {
        return [`H12 worlds/portale/porta.js: die Seite läuft nicht gegen die Hülle (${e.message})`];
    }
    if (!o || typeof o.takt !== "function" || typeof o.nachBau !== "function") return ["H12 worlds/portale/porta.js: kein Studio auf der EINEN Bühne (AnazhHuelle.studio mit takt und nachBau)"];
    o.nachBau({});
    const lies = (zf) => (act ? (typeof act === "function" ? act({ zf }, RUHE_PROBE) : act) : undefined);
    const rot = [];
    for (let i = 0; i < 3; i++) o.takt(1 / 60);
    const [vorn, hinten] = [lies(0.2), lies(-0.2)];
    if (vorn !== RUHE_PROBE || hinten !== RUHE_PROBE)
        rot.push(`H12 worlds/portale/porta.js: ohne Taste stehen die Flügel bei ${vorn} / ${hinten} statt in der Ruhe der Welt ${RUHE_PROBE} — die Seite überschreibt die Fern-Pose (\`buehne.fluegel\`, das Argument ruhe)`);
    tasten.forEach((f) => f({ key: "e" }));
    o.takt(1 / 60);
    const [v1, h1] = [lies(0.2), lies(-0.2)];
    if (!(v1 > RUHE_PROBE && v1 < RUHE_PROBE + 0.1) || h1 !== RUHE_PROBE)
        rot.push(`H12 worlds/portale/porta.js: E öffnet nicht von der Ruhe aus (vorn ${v1}, hinten ${h1}; Soll vorn knapp über ${RUHE_PROBE}, hinten ${RUHE_PROBE})`);
    return rot;
}

function pruefe(karte) {
    const rot = [];
    if (karte["worlds/portale/porta.js"] != null) rot.push(...torRuhe(karte["worlds/portale/porta.js"]));
    // VERALTET sperrt nicht (D8-Merge, wie K5): ein Panorama, dessen Quellen sich seither änderten, steht benannt
    // „veraltet“, bis jemand backt (`--panorama`) — sonst sperrte jede Welle an einer Studio-Quelle, der Hülle oder einem Kern check:statik
    const veraltet = [];
    const zahl = { bruecken: [] };
    // H1/H2 sind Absenzen über den EINEN Helfer (stammLib.fehlt, kommentarfrei): der Text der Karte, der Täter mit Datei und
    // Zeile; ein eingespielter Täter des Selbsttests liest dieselbe Karte.
    const fehltIn = (rel, rx) => stammLib.fehlt(null, rx, { datei: rel, wandel: karte[rel] });
    for (const rel of Object.keys(karte)) {
        const m = /^worlds\/([^/]+)\//.exec(rel);
        const welt = m ? m[1] : null;
        if (welt === "huelle" || !/\.(html|js)$/.test(rel)) continue;
        const ausgenommen = welt && AUSGENOMMEN[welt];
        // H1 — Hand-Regler
        if (!fehltIn(rel, /\.html$/.test(rel) ? HAND_RANGE_HTML : HAND_RANGE_JS)) rot.push(`H1 ${stammLib.fehlt.wo}: ein Hand-Regler (der EINE Generator ist AnazhHuelle.regler)`);
        if (!welt) continue;
        // H2 — Brücken-Kopie
        if (!fehltIn(rel, READY_LITERAL)) {
            zahl.bruecken.push(welt);
            if (!ausgenommen) rot.push(`H2 ${stammLib.fehlt.wo}: eine eigene ready-Meldung (die EINE Brücke ist AnazhHuelle.bruecke)`);
        }
        // H11 — ein eigener Bühnen-Anschluss in einem Studio
        if (STUDIOS.includes(welt) && /\.js$/.test(rel) && !fehltIn(rel, EIGENE_BUEHNE))
            rot.push(`H11 ${stammLib.fehlt.wo}: ein eigener Bühnen-Anschluss (die EINE Bühne ist AnazhHuelle.buehne: der Renderer der Welt, ihr Licht an ihrer Uhr, Vorbau und Treue)`);
        if (!fehltIn(rel, ELEMENT_ADAPTER))
            rot.push(`H2 ${stammLib.fehlt.wo}: Element-Adapter op[0] (aus "gt" wird "g") — der DSL-Adapter der Hülle liest das Programm ganz`);
    }
    // H6 am Text — je Studio seine Seite gegen die Ratsche (sie zieht nur an); die Zahl: wer auf der EINEN Engine steht, wessen
    // Werk die Bühne der Welt zeichnet
    Object.assign(zahl, { eineEngine: [], werkDerWelt: [] });
    for (const id of STUDIOS) {
        const html = karte[seite(id)];
        if (html == null) continue;
        const fremd = ENGINE_FREMD_SRC.test(html);
        if (fremd && !ENGINE_RATSCHE[id]) rot.push(`H6 ${seite(id)}: lädt eine fremde Engine (${ENGINE_FREMD_SRC.exec(html)[0].replace(/^.*src\s*=\s*["']/i, "")}) statt der EINEN der Welt (${ENGINE_EINE}, r184)`);
        else if (!fremd && ENGINE_RATSCHE[id]) rot.push(`H6 ${seite(id)}: lädt keine fremde Engine mehr (${ENGINE_RATSCHE[id]} fiel) — die Ratsche zieht an, ${id} fällt aus ENGINE_RATSCHE`);
        if (!fremd && html.includes("three-bootstrap.js")) zahl.eineEngine.push(id);
        if (Object.keys(karte).some((rel) => rel.startsWith(`worlds/${id}/`) && /\.js$/.test(rel) && STUDIO_DER_WELT.test(karte[rel]))) zahl.werkDerWelt.push(id);
    }
    // H13 JEDES STUDIO STEHT AUF DER EINEN BÜHNE (huelle8 8.12., Schöpfer 7.12. ≈ 22:20: „sind jetzt alles studios einheitlich … heben
    // wir alle aufs selbe niveau“): jede Seite worlds/<welt>/index.html erklärt sich mit `AnazhHuelle.studio()` (in ihrer Seite oder
    // einer ihrer Dateien), und keine lädt eine Engine-Kopie (`…/lib/three*.js`, das r160-UMD) außer der Ratsche — gezählt über JEDE
    // Welt des Baums, nicht nur die Liste STUDIOS. Ausgenommen beim Namen: die Hülle selbst (sie ist der Kasten) und die fremden
    // Welten (AUSGENOMMEN, trust sandboxed: kein Code der Welt, ihr Kanal ist das Protokoll). Band: Unity HDRP 17.0 (2024), EIN
    // globales Volume (die Sonne 100 000 lx), keine Szene trägt eine eigene Sonne. Bis hier lud terrain three r128 mit sechs Lampen,
    // die Wand sah es nicht: sie zählte nur die acht Namen der Liste.
    // DIE FÄCHER DER BÜHNE (huelle9 8.12., dasselbe Wort des Schöpfers: „welche regler nur in gewissen studios definiert, für andere
    // bereiche noch nicht“): Wetter und Jahr stehen in der Zeile der EINEN Bühne (`B.leiste`, huelle.js) — jedes Studio auf ihr trägt
    // sie, ohne ein Wort seiner Erklärung; nur ein Studio mit eigenem Zeichner (`buehne:` in seiner Erklärung) steht ohne sie. Bis
    // huelle9 trug nur das r128-Labor des terrain ein Wetter und eine Saison, und sie fielen mit ihm (huelle8). Die Wand nennt das Fach
    // beim Namen, das die Zeile verliert, und zählt die Studios, die es tragen.
    const HUELLE = karte["worlds/huelle/huelle.js"] || "";
    for (const [fach, rx, ruf] of [
        ["Wetter", /dataset\.wetter\s*=/, /B\.wetter\s*=/],
        ["Jahr", /dataset\.jahr\s*=/, /B\.jahr\s*=/],
    ])
        if (!rx.test(HUELLE) || !ruf.test(HUELLE)) rot.push(`H13 worlds/huelle/huelle.js: die Zeile der Bühne (B.leiste) trägt das Fach ${fach} nicht — kein Studio stellt es`);
    Object.assign(zahl, { erklaert: [], seiten: [], faecher: [], mitGrund: [] });
    for (const rel of Object.keys(karte)) {
        const m = /^worlds\/([^/]+)\/index\.html$/.exec(rel);
        if (!m || m[1] === "huelle" || AUSGENOMMEN[m[1]]) continue;
        const id = m[1];
        zahl.seiten.push(id);
        const eigene = Object.keys(karte).filter((r) => r.startsWith(`worlds/${id}/`) && /\.(js|html)$/.test(r) && STUDIO_DER_WELT.test(karte[r]));
        if (eigene.length) zahl.erklaert.push(id);
        else rot.push(`H13 ${rel}: das Studio erklärt sich nicht mit AnazhHuelle.studio() — es steht neben der EINEN Bühne (Licht, Uhr, Regler und Zeit der Hülle)`);
        // die Zeile steht, wo die Kopfzeile der Bühne steht: `studio()` auf der EINEN Bühne (ohne eigenen Zeichner) baut sie selbst, eine
        // Seite mit der Bühne der Hülle in eigener Hand (garage, schmiede: `AnazhHuelle.buehne`) legt sie mit `BUEHNE.leiste`
        // DER EIGENE ZEICHNER (huelle10 8.12.): er trägt die Fächer über den EINEN Weg der Hülle (`zeile: { liest: [… "wetter", "jahr" …] }`,
        // huelle.js `zeileFach`) oder nennt seinen Grund (`zeile: { ohne: "…" }`) — ohne beides steht er rot beim Namen
        const dateien = Object.keys(karte).filter((r) => r.startsWith(`worlds/${id}/`) && /\.(js|html)$/.test(r));
        const erkl = eigene.map((r) => (/AnazhHuelle\.studio\(\s*\{[^]{0,1600}/.exec(karte[r]) || [""])[0]).join("\n");
        const eigenZeichner = eigene.length && /[{,\s]buehne\s*:/.test(erkl);
        const liest = /[{,\s]zeile\s*:\s*\{[^}]*?liest\s*:\s*\[([^\]]*)\]/.exec(erkl);
        const grund = /[{,\s]zeile\s*:\s*\{\s*ohne\s*:\s*["'`]([^"'`]{20,})/.exec(erkl);
        // JEDES FACH DER ZEILE GELESEN ODER BEGRÜNDET (huelle11 8.12., dasselbe Wort): je Fach (Uhr · Wetter · Jahr) `liest` oder ein
        // Grund `ohne: { <fach>: "…" }` — und kein Grund, der nur sagt, dass ein Leser FEHLT (huelle.js `GRUND_FEHLT`, zur Laufzeit
        // wirft `zeileFach` dasselbe). Bis huelle11 zählte die Wand nur, ob Wetter UND Jahr gelesen waren.
        const jeGrund = (f) => (new RegExp(`[{,\\s]ohne\\s*:\\s*\\{[^}]*?\\b${f}\\s*:\\s*(["'\`])((?:(?!\\1)[^])*)\\1`).exec(erkl) || [])[2];
        const offen = liest ? ["uhr", "wetter", "jahr"].filter((f) => !new RegExp(`["']${f}["']`).test(liest[1]) && !(jeGrund(f) && jeGrund(f).length >= 20)) : [];
        for (const g of [grund && grund[1], ...["uhr", "wetter", "jahr"].map(jeGrund)].filter(Boolean))
            if (/\bfehlt\b|\bfehlen\b|kein Leser im Studio|noch nicht gelesen/i.test(g)) rot.push(`H13 ${rel}: „${g.slice(0, 70)} …“ ist kein Grund — hat das Fach einen Leser im Kern, liest ihn das Studio (\`zeile: { liest }\`, huelle.js zeileFach)`); // prettier-ignore
        if (liest && offen.length) rot.push(`H13 ${rel}: die Zeile liest ${offen.join(" · ")} nicht und nennt keinen Grund — \`liest\` oder \`ohne: { ${offen[0]}: "…" }\` (huelle.js zeileFach)`); // prettier-ignore
        if ((eigene.length && !eigenZeichner) || dateien.some((r) => /\bBUEHNE\.leiste\(/.test(karte[r])) || (liest && !offen.length)) zahl.faecher.push(id);
        else if (grund) zahl.mitGrund.push(`${id} (${grund[1].slice(0, 60)} …)`);
        else if (eigene.length) rot.push(`H13 ${rel}: ein eigener Zeichner ohne die Zeile der Bühne und ohne Grund — \`zeile: { liest: ["wetter", "jahr", …] }\` (huelle.js zeileFach) oder \`zeile: { ohne: "…" }\``);
        if (!STUDIOS.includes(id) && ENGINE_FREMD_SRC.test(karte[rel]) && !ENGINE_RATSCHE[id])
            rot.push(`H13 ${rel}: lädt eine Engine-Kopie (${ENGINE_FREMD_SRC.exec(karte[rel])[0].replace(/^.*src\s*=\s*["']/i, "")}) statt der EINEN der Welt (${ENGINE_EINE}, r184)`);
    }
    // H13 KEIN REGLER WENIGER ALS VORHER (huelle10 8.12., dasselbe Wort des Schöpfers: „heben wir alle aufs selbe niveau“ — nie unter
    // das Niveau, das ein Studio schon trug): je Studio die Regler-Zeilen (`{ id, lab }` in seinen Dateien, beim terrain dazu die Zeilen
    // des Vertrags foundry-core PARAMS_BY_KIND, die es ganz liest) gegen den festen Stand vor huelle8 (ee330f2159^, als das r128-Labor
    // fiel). Ein Regler des Stands steht heute, oder sein Erbe ist benannt: die Zeile, die ihn trägt, das Fach der Bühne, oder sein Fall
    // mit Grund — sonst ROT beim Namen. Bis huelle10 zählte niemand: die sechs Fels-Dials des Labors fielen still (0 statt 6 Regler).
    const zeilenIn = (text) => [...String(text || "").matchAll(/\{ ?id: ?["']([A-Za-z0-9_]+)["'] ?, ?lab:/g)].map((m) => m[1]);
    const kernBlock = (rel, von) => {
        const t = karte[rel] || "";
        const i = t.indexOf(von);
        return i < 0 ? "" : t.slice(i, t.indexOf("\n};", i));
    };
    zahl.regler = { stand: 0, heute: 0, erbe: 0, gefallen: [] };
    for (const [id, stand] of Object.entries(REGLER_STAND)) {
        const heute = new Set(Object.keys(karte).filter((r) => r.startsWith(`worlds/${id}/`) && /\.(js|html)$/.test(r)).flatMap((r) => zeilenIn(karte[r])));
        for (const [rel, von] of REGLER_KERN[id] || []) zeilenIn(kernBlock(rel, von)).forEach((z) => heute.add(z));
        zahl.regler.stand += stand.length;
        for (const z of stand) {
            const e = (REGLER_ERBE[id] || {})[z];
            if (heute.has(z)) zahl.regler.heute++;
            else if (e && e.zeile && heute.has(e.zeile)) zahl.regler.erbe++;
            else if (e && e.fach && new RegExp(`dataset\\.${e.fach}\\s*=|function ${e.fach}Fach\\(`).test(HUELLE)) zahl.regler.erbe++; // das Fach der Zeile oder der Erklärung
            else if (e && e.gefallen) zahl.regler.gefallen.push(`${id}.${z}`);
            else rot.push(`H13 worlds/${id}: der Regler „${z}“ des Stands vor huelle8 (ee330f2159^) fehlt${e && e.zeile ? ` — sein Erbe „${e.zeile}“ steht nicht` : ""} — zurück als Zeile oder sein Erbe in REGLER_ERBE beim Namen`);
        }
    }
    // H15 — DIE ZEIT DER WELT IST EINE (platz2 9.12., Schlange B12): samen-core `epocheVon` trägt den Beginn je Region aus dem Band
    // (Thomsen 1836; Bronze Ägäis −3200, Mitteleuropa −2200, Norden −1700, China −1900), die Achse steigt im Jahr in jeder Region, der
    // Nerv `zeitKnotenBruch` feuert an fallenden Knoten und schweigt an steigenden, und kein Buch rechnet sein Jahr in eigener Schleife
    {
        const ctx = { Math, Object, Array, Error, Number, String, isFinite, Infinity, globalThis: null };
        ctx.globalThis = ctx;
        require("vm").runInNewContext(karte["samen-core.js"] || "", ctx);
        const SC = ctx.__samenCore;
        const band = [["mediterran", -3200, "bronzezeit"], ["mitteleuropa", -2200, "bronzezeit"], ["nordisch", -1700, "bronzezeit"], ["fernost", -1900, "bronzezeit"], ["mitteleuropa", -800, "eisenzeit"]];
        if (!SC || typeof SC.epocheVon !== "function") rot.push("H15 samen-core.js: die Zeit der Welt fehlt (`epocheVon`)");
        else {
            for (const [r, j, id] of band) if (SC.epocheVon(j, r).id !== id || SC.epocheVon(j - 1, r).id === id) rot.push(`H15 samen-core.js: ${r} ${j} liest ${SC.epocheVon(j, r).id} statt des Beginns ${id} (Band Thomsen 1836)`);
            for (const r of SC.ZEIT_GESETZ.regionen) for (let j = -9700, a = -1; j <= 2100; j += 7) if (SC.epocheVon(j, r).achse < a) rot.push(`H15 samen-core.js: die Achse fällt in ${r} bei ${j}`);
                else a = SC.epocheVon(j, r).achse;
            if (SC.zeitKnotenBruch([-5000, -3000, 1700, 1900]) || !SC.zeitKnotenBruch([1700, 1600])) rot.push("H15 samen-core.js: der Nerv `zeitKnotenBruch` schweigt am Bruch oder feuert ohne");
            // die Unter-Epochen (B12 zweiter Lauf): je Region streng steigend, der Beginn aus der Periodisierung (Spätmittelalter 1250,
            // Renaissance 1500 / Italien 1400, Barock 1650, Gründerzeit 1871), eine Tafel mit fallender Zeile bricht beim Laden
            for (const r of SC.ZEIT_GESETZ.regionen) if (SC.zeitKnotenBruch(SC.ZEIT_GESETZ.phasen.map((p) => p.ab[r]))) rot.push(`H15 samen-core.js: die Unter-Epochen fallen in ${r}`);
            for (const [id, r, j] of [["spaetmittelalter", "mitteleuropa", 1250], ["renaissance", "mitteleuropa", 1500], ["renaissance", "mediterran", 1400], ["barock", "mitteleuropa", 1650], ["gruenderzeit", "mitteleuropa", 1871]]) if (SC.zeitJahr(id, r) !== j || SC.zeitPhase(j, r).id !== id) rot.push(`H15 samen-core.js: ${id} in ${r} beginnt nicht ${j}`); // prettier-ignore
            let tafelBricht = false;
            try { SC.zeitTafel({ mitteleuropa: [["barock", 0], ["renaissance", 1]] }, 0); } catch (e) { tafelBricht = /ordnet die Zeit/.test(e.message); } // prettier-ignore
            if (!tafelBricht) rot.push("H15 samen-core.js: `zeitTafel` lädt eine Tafel, die die Zeit falsch ordnet");
            // DER STAND (B12 zweiter Lauf, Alfani 2017): die Reichen (≥ 10 × Median) um 1500 im Band 3–5 %, der Nerv `standBruch` still
            // auf der Kurve des Gesetzes und laut auf einer Kurve ohne Spreizung
            const reich = SC.standReichAnteil(1500);
            if (!(reich >= 0.03 && reich <= 0.05)) rot.push(`H15 samen-core.js: die Reichen um 1500 ${(reich * 100).toFixed(1)} % außer dem Band 3–5 % (Alfani 2017)`);
            if (SC.standBruch() || !SC.standBruch([[1500, 0.8], [1800, 0.8]])) rot.push("H15 samen-core.js: der Nerv `standBruch` schweigt am Bruch oder feuert ohne");
            if (!(SC.standVermoegen(0.5, 1500) > 0.999 && SC.standVermoegen(0.5, 1500) < 1.001)) rot.push("H15 samen-core.js: der Median des Stands ist nicht das Einfache des Medians");
            // DIE PFLEGE (B12 dritter Lauf, Gyourko & Tracy 2006, ε 0,60): der Median pflegt mit 1, der Reiche (10 × Median) mit
            // 10^−0,6 ≈ 0,25; der Nerv `standPflegeBruch` still am Gesetz, laut an ε 1,5 (außer dem Band) und an einem falschen q
            const qReich = SC.standPflege(10);
            if (SC.standPflege(1) !== 1 || !(qReich > 0.25 && qReich < 0.26)) rot.push(`H15 samen-core.js: die Pflege trägt ihre Quelle nicht (Median ${SC.standPflege(1)}, 10 × Median ${qReich.toFixed(3)} statt 0,251)`); // prettier-ignore
            if (SC.standPflegeBruch(3, SC.standPflege(3)) || !SC.standPflegeBruch(3, 0.5, { eps: 1.5, deckel: [0.25, 4] }) || !SC.standPflegeBruch(3, 0.9)) rot.push("H15 samen-core.js: der Nerv `standPflegeBruch` schweigt am Bruch oder feuert ohne"); // prettier-ignore
            // DER SCHADEN (B12 vierter Lauf, Silva, de Brito et al. 2021): Sw am Stand 0 im Lebensende 0,20–0,30, gepflegt 0; der Nerv
            // `standSchadenBruch` still am Gesetz, laut an einem Lebensende 0,5 (außer dem Band) und an einem falschen Sw
            const sw0 = SC.standSchaden(0);
            if (!(sw0 >= 0.2 && sw0 <= 0.3) || SC.standSchaden(1) !== 0) rot.push(`H15 samen-core.js: der Schaden trägt seine Quelle nicht (Sw Stand 0 ${sw0}, Stand 1 ${SC.standSchaden(1)} statt 0,20–0,30 und 0)`); // prettier-ignore
            if (SC.standSchadenBruch(0.4, SC.standSchaden(0.4)) || !SC.standSchadenBruch(0.4, 0.2, { max: 0.5, band: [0.2, 0.3], potenz: 2 }) || !SC.standSchadenBruch(0.4, 0.29)) rot.push("H15 samen-core.js: der Nerv `standSchadenBruch` schweigt am Bruch oder feuert ohne"); // prettier-ignore
            // DAS LOS DES STANDS (B12 fünfter Lauf, English Housing Survey): Φ(ρ · ln w ÷ σ + √(1 − ρ²) · η); das Verhältnis des
            // Lebensendes im untersten zum obersten Fünftel im Band 1,2–1,7; der Nerv `standLosBruch` still am Gesetz, laut an einem
            // falschen Stand, an einem Stand außerhalb (0, 1) und an ρ 0,6 (Verhältnis außer dem Band)
            const vf = SC.standLosVerhaeltnis(), sl = SC.standLos(1, 1700, 4711), P6 = { ...SC.STAND_LOS, rho: 0.6 };
            if (!(vf >= 1.2 && vf <= 1.7) || !(SC.standLos(3, 1700, 4711) > sl) || SC.standLosBruch(1, 1700, 4711, sl) || !SC.standLosBruch(1, 1700, 4711, sl + 0.01) || !SC.standLosBruch(1, 1700, 4711, 1) || !SC.standLosBruch(1, 1700, 4711, SC.standLos(1, 1700, 4711, P6), P6)) rot.push(`H15 samen-core.js: der Nerv \`standLosBruch\` schweigt am Bruch oder feuert ohne, oder das Los trägt sein Wohl nicht (Fünftel ${vf.toFixed(2)})`); // prettier-ignore
        }
        // die Tafeln der Bücher nennen ihre Zeile beim Namen einer (Unter-)Epoche — ein Jahr als Schwelle einer Tafel ist der Zwilling
        // der Zeit (B12 zweiter Lauf: REGION_HIST, TRACHT, die Legenden EPOCHEN, das Mittelalter des Wagens)
        const tafelJahr = [["fachwerk-zeit.js", /const REGION_HIST=\{|\[(?:-?\d+),\['(?:mittelalterlich|holzhuette|griechisch|russisch|japanisch)/], ["fachwerk-zeit.js", /\{ab:(?:-Infinity|\d+),/], ["vehicle-core.js", /\bmittelalter: 500,/], ["fachwerk-core.js", /return EPOCHEN\[a\]\.jahr - EPOCHEN\[b\]\.jahr;\n\s*\}\);\n\s*\}\n/]]; // prettier-ignore
        for (const [rel, rx] of tafelJahr) if (rx.test(karte[rel] || "")) rot.push(`H15 ${rel}: eine Tafel trägt ihr eigenes Jahr als Schwelle — die Zeile nennt ihre Unter-Epoche (samen-core \`zeitJahr\`, \`zeitTafel\`)`);
        const zwilling = [["vehicle-core.js", /if \(jahr <= J\[i\]\) return i - 1 \+/], ["koerper-core.js", /\(a = P\[i\]\), \(b = P\[i \+ 1\]\)/], ["fachwerk-zeit.js", /for \(const r of Z\) if \(r\.ab <= t\)|while\(j\+1<H\.length&&y>=H\[j\+1\]\[0\]\) j\+\+;/], ["fachwerk-core.js", /EPOCHEN\[(?:achse\[k\]|E\[k\])\]\.jahr(?: \+ d \+ EPOCHEN\[achse\[k\]\]\.spanne)? <= [tj]\) e = /]]; // prettier-ignore
        for (const [rel, rx] of zwilling) if (rx.test(karte[rel] || "")) rot.push(`H15 ${rel}: rechnet sein Jahr in eigener Schleife — die Zeit-Achse ist samen-core \`zeitAchse\` · \`zeitKurve\` · \`zeitStufe\``);
    }
    // H5 — das Ziel-Bild je Welt, gebacken an den Quellen von heute
    let K = null;
    try {
        K = JSON.parse(karte[TOR_ZIELE]);
    } catch (e) {
        rot.push(`H5 ${TOR_ZIELE}: ${karte[TOR_ZIELE] == null ? "fehlt" : "kein JSON (" + e.message + ")"} — node scripts/diag-studio-huelle.cjs --panorama`);
    }
    const soll = [...STUDIOS, ...NEBENWELTEN].filter((id) => !OHNE_PANORAMA[id]);
    Object.assign(zahl, { panorama: 0, soll: soll.length });
    if (K) {
        if (K.format !== PANO.format || K.w !== PANO.w || K.h !== PANO.h)
            rot.push(`H5 ${TOR_ZIELE}: Format ${K.format} ${K.w}×${K.h} statt ${PANO.format} ${PANO.w}×${PANO.h}`);
        const welten = K.welten || {},
            ohne = K.ohne || {};
        const lies = liesAus(karte);
        for (const id of soll) {
            const e = welten[seite(id)];
            const bitte = `node scripts/diag-studio-huelle.cjs --panorama ${id}`;
            if (!e) {
                rot.push(`H5 ${id}: kein Panorama im Export (${TOR_ZIELE}) — ${bitte}`);
                continue;
            }
            if (e.datei !== panoDatei(id)) rot.push(`H5 ${id}: die Datei heißt ${e.datei} statt ${panoDatei(id)}`);
            const f = path.join(ROOT, e.datei || panoDatei(id));
            const groesse = fs.existsSync(f) ? fs.statSync(f).size : -1;
            if (groesse !== PANO.w * PANO.h * 8)
                rot.push(`H5 ${id}: ${e.datei} trägt ${groesse < 0 ? "keine Datei" : groesse + " Bytes"} statt ${PANO.w * PANO.h * 8} (rgba16float ${PANO.w}×${PANO.h}) — ${bitte}`);
            const heute = panoramaStempel(id, lies);
            if (e.stempel !== heute)
                veraltet.push(`H5 ${id}: das Panorama ist veraltet (Stempel ${String(e.stempel).slice(0, 12)} ≠ Quellen ${String(heute).slice(0, 12)}) — ${bitte}`);
            else zahl.panorama++;
        }
        for (const key of Object.keys(welten))
            if (!soll.map(seite).includes(key)) rot.push(`H5 ${key}: ein Panorama ohne Welt der Hülle (verwaist)`);
        for (const [id, grund] of Object.entries(OHNE_PANORAMA))
            if (!ohne[seite(id)]) rot.push(`H5 ${id}: steht nicht benannt unter ohne (${grund})`);
        for (const key of Object.keys(ohne))
            if (!Object.keys(OHNE_PANORAMA).map(seite).includes(key)) rot.push(`H5 ${key}: unter ohne, aber keine ausgenommene Welt`);
    }
    return { rot, zahl, veraltet };
}


// ── SELBSTTEST: die Täter in die Karte gespielt (Fundstelle fehlt → rot, die Linse wandert mit dem Code) ──
function selbsttest() {
    const echt = baum();
    // je Fall [Name, Datei, Fundstelle (Text oder RegExp am Namen), Täter, Soll-Rot] bzw. [..., null, Nicht-Rot]
    const faelle = [
        // H15 (B12 zweiter Lauf): eine Tafel, die wieder ihr eigenes Jahr als Schwelle trägt; eine Unter-Epoche, die in einer Region fällt
        ["H15 die Tracht trägt wieder ein Jahr als Schwelle", "fachwerk-zeit.js", "{ab:'renaissance',      top:'pullover',frau:'kleid', warm:'mantel', bottom:'hose', shoes:'boot',       farben:['black'", "{ab:1500,      top:'pullover',frau:'kleid', warm:'mantel', bottom:'hose', shoes:'boot',       farben:['black'", /^H15 fachwerk-zeit\.js: eine Tafel trägt ihr eigenes Jahr/], // prettier-ignore
        ["H15 der Barock beginnt in Mitteleuropa vor der Renaissance", "samen-core.js", "lab: \"Barock\",              ab: Object.freeze({ mitteleuropa: 1650,", "lab: \"Barock\",              ab: Object.freeze({ mitteleuropa: 1450,", /^H15 samen-core\.js: die Unter-Epochen fallen in mitteleuropa/], // prettier-ignore
        ["H1 ein Hand-Regler in der garage (index.html)", "worlds/garage/index.html", '<div id="sliders"></div>', '<div id="sliders"><input type="range" id="sTaeter" min="0" max="1"></div>', /^H1 worlds\/garage\/index\.html:\d+ .*: ein Hand-Regler/],
        ["H1 ein Werkstatt-Schieber von Hand im Stamm (das Werkstatt-Modul)", stammLib.dateiVon(ROOT, REGLER_GLIED), /(_workshopRenderStudioParams\([^)]*\) \{)/, '$1\n        const _t = document.createElement("input");\n        _t.type = "range";', new RegExp(`^H1 ${stammLib.dateiVon(ROOT, REGLER_GLIED)}:\\d+ .*: ein Hand-Regler`)],
        ["H2 eine eigene ready in der schmiede", "worlds/schmiede/schmiede.js", "AnazhHuelle.bruecke(", 'window.parent.postMessage({ type: "ready", world: "schmiede" }, "*");\nAnazhHuelle.bruecke(', /^H2 worlds\/schmiede\/schmiede\.js:\d+ .*: eine eigene ready/],
        ["H2 der Element-Adapter in der klang (op[0] je Element)", "worlds/klang/klang.js", "AnazhHuelle.bruecke(", 'var __t = function (op) { return String((op && op[0]) || op || ""); };\nAnazhHuelle.bruecke(', /^H2 worlds\/klang\/klang\.js:\d+ .*: Element-Adapter/],
        ["H1 ein Hand-Regler im Gelände-Studio", GELAENDE, "AnazhHuelle.studio(", 'd.innerHTML = `<input type="range">`;\nAnazhHuelle.studio(', /^H1 worlds\/gelaende\/studio\.js:\d+ .*: ein Hand-Regler/],
        ["H2 eine eigene ready im terrain-Labor", "worlds/terrain/phytogenesis.js", "AnazhHuelle.bruecke(", 'foundryPost({ type: "ready", world: "terrain" });\nAnazhHuelle.bruecke(', /^H2 worlds\/terrain\/phytogenesis\.js:\d+ .*: eine eigene ready/],
        ["H11 die schmiede zeichnet an der Bühne der Hülle vorbei (ihr Anschluss bis w28-studio-welt)", "worlds/schmiede/schmiede.js", "BUEHNE.bild(cam);", "if(__weltLicht.buehneZeichnet(BUEHNE.welt,scene,R))R.render(scene,cam);", /^H11 worlds\/schmiede\/schmiede\.js:\d+ .*: ein eigener Bühnen-Anschluss/],
        ["H11 die garage baut ihren Renderer selbst", "worlds/garage/garage.js", "const R=BUEHNE.renderer;", "const R=new THREE.WebGPURenderer({antialias:true});", /^H11 worlds\/garage\/garage\.js:\d+ .*: ein eigener Bühnen-Anschluss/],
        ["H6 die portale lädt wieder das r128 des Labors (am Text der Seite)", "worlds/portale/index.html", '<script type="importmap">', '<script src="../terrain/lib/three-r128.min.js"></script>\n<script type="importmap">', /^H6 worlds\/portale\/index\.html: lädt eine fremde Engine \(\.\.\/terrain\/lib\/three-r128/],
        ["H6 die fachwerk lädt wieder das r128 des Labors (am Text der Seite)", "worlds/fachwerk/index.html", '<script type="importmap">', '<script src="../terrain/lib/three-r128.min.js"></script>\n<script type="importmap">', /^H6 worlds\/fachwerk\/index\.html: lädt eine fremde Engine \(\.\.\/terrain/],
        ["H12 die Tor-Seite schreibt doorAngle 0 in jeden Takt (das Tor steht zu statt in der Fern-Pose)", "worlds/portale/porta.js", "return anteil(t.zf >= 0 ? doorAngle : doorAngleB);", "return (t.zf >= 0 ? doorAngle : doorAngleB) / DOOR_OPEN;",/^H12 worlds\/portale\/porta\.js: ohne Taste stehen die Flügel bei 0 \/ 0 statt in der Ruhe/],
        ["H12 der Flügel-Rückruf verwirft die Ruhe (ruheAnteil bleibt 0)", "worlds/portale/porta.js", "ruheAnteil = ruhe;", "", /^H12 worlds\/portale\/porta\.js: ohne Taste stehen die Flügel bei 0 \/ 0/],
        ["H13 die flur verliert ihre Erklärung (ein Studio neben der Bühne)", "worlds/flur/flur.js", /AnazhHuelle\.studio\(/g, "AnazhHuelle.studioFort(", /^H13 worlds\/flur\/index\.html: das Studio erklärt sich nicht/],
        ["H13 die Zeile der Bühne verliert das Fach Wetter (kein Studio stellt es)", "worlds/huelle/huelle.js", "k.dataset.wetter = wort;", "", /^H13 worlds\/huelle\/huelle\.js: die Zeile der Bühne \(B\.leiste\) trägt das Fach Wetter nicht/],
        ["H13 der Strom verliert seine Zeile (ein eigener Zeichner ohne Zeile und ohne Grund)", "worlds/fluid/fluid.js", /    zeile: \{\n        liest: \[[^\]]*\],\n[^]*?\n    \},\n/, "", /^H13 worlds\/fluid\/index\.html: ein eigener Zeichner ohne die Zeile der Bühne und ohne Grund/],
        ["H13 der Strom verliert den Grund seines Jahrs (ein Fach der Zeile ohne Leser und ohne Grund)", "worlds/fluid/fluid.js", /        ohne: \{ jahr: "[^"]*" \},\n/, "", /^H13 worlds\/fluid\/index\.html: die Zeile liest jahr nicht und nennt keinen Grund/],
        ["H13 das Klang-Studio nennt wieder „ein Leser fehlt“ (kein Grund)", "worlds/klang/klang.js", /ohne: \{ jahr: '[^']*' \}/, "ohne: { jahr: 'das Jahr hört die Welt über die Wärme am Ort, ein Leser im Studio fehlt' }", /^H13 worlds\/klang\/index\.html: „das Jahr hört die Welt .* ist kein Grund/],
        ["H13 der Fels verliert seine Zeilen (die Dials des Labors fallen still)", "foundry-core.js", /    rock: \[\n(?:        \{ id: "\w+".*\n)+    \],\n/, "", /^H13 worlds\/terrain: der Regler „gen“ des Stands vor huelle8/],
        ["H13 das bild lädt wieder das r128 einer Labor-Kopie", "worlds/bild/index.html", /<\/head>/, '<script src="lib/three-r128.min.js"></script>\n</head>', /^H13 worlds\/bild\/index\.html: lädt eine Engine-Kopie \(lib\/three-r128/],
        ["H5 eine Quelle der garage ändert sich, ihr Panorama bleibt (veraltet)", "worlds/garage/garage.js", /$/, "\n/* ein neuer Look */", /^H5 garage: das Panorama ist veraltet/], // ankerfrei: ein Kommentar am Ende der Quelle
        ["H5 eine geteilte Quelle (die Hülle) ändert sich — jede Welt veraltet", "worlds/huelle/huelle.js", "function panorama(", "function panoramaNeu() {}\n    function panorama(", /^H5 skeleton: das Panorama ist veraltet/],
        ["H5 die Version allein macht kein neues Bild (?v= fällt) — die fachwerk bleibt grün", "worlds/fachwerk/index.html", /\?v=[0-9.]+/g, "?v=99.999.9", null, /^H5 fachwerk/],
        ["H5 der Export ohne die fachwerk", TOR_ZIELE, '"worlds/fachwerk/index.html": {', '"worlds/fachwerk-fort/index.html": {', /^H5 fachwerk: kein Panorama im Export/],
        ["H5 eine ausgenommene Welt nicht benannt (begegnung fehlt unter ohne)", TOR_ZIELE, '"worlds/begegnung/index.html":', '"worlds/begegnung-fort/index.html":', /^H5 begegnung: steht nicht benannt unter ohne/],
    ];
    let ok = true;
    const basis = pruefe(echt);
    if (basis.rot.length) {
        console.log("❌ SELBST-TEST Ausgangslage: der echte Baum ist schon rot — " + basis.rot[0]);
        ok = false;
    }
    for (const [name, rel, vor, nach, soll, nichtRot] of faelle) {
        const t = rel && echt[rel];
        const am = vor instanceof RegExp; // ein Methoden-Kopf am NAMEN (gate:apparat Klinge 3)
        if (!t || !(am ? vor.test(t) : t.includes(vor))) {
            console.log(`❌ SELBST-TEST ${name} — Fundstelle fehlt (${rel}: ${String(vor).slice(0, 40)})`);
            ok = false;
            continue;
        }
        const karte = { ...echt, [rel]: am ? t.replace(vor, nach) : t.split(vor).join(nach) };
        const r = pruefe(karte);
        if (nichtRot) {
            const falsch = r.rot.find((x) => nichtRot.test(x));
            console.log(`${falsch ? "❌" : "✅"} SELBST-TEST ${name}${falsch ? " — rot: " + falsch : ""}`);
            if (falsch) ok = false;
            continue;
        }
        const treffer = [...r.rot, ...r.veraltet].find((x) => soll.test(x));
        console.log(`${treffer ? "✅" : "❌"} SELBST-TEST ${name}${treffer ? " — " + treffer : " — nicht rot (" + (r.rot[0] || "grün") + ")"}`);
        if (!treffer) ok = false;
    }
    // H3/H4/H6 — der Spruch des Gangs (dieselbe pure Funktion): die Ratsche fremd, die garage auf der EINEN Engine
    const eine = ["/vendor/three-bootstrap.js", "/vendor/three.module.min.js", ENGINE_EINE];
    const r128 = "/worlds/terrain/lib/three-r128.min.js";
    // die Bühne der Welt liest die Liste der Seite der Welt und lädt den Stamm ohne seine Ankunft (AnazhHuelle.buehne) — GRÜN
    const buehne = [...eine, "/index.html", "/stamm/dirigent-kern.js", "/stamm/siedlung-tor.js"];
    const netz = Object.fromEntries([...STUDIOS, ...NEBENWELTEN].map((id) => [id, ENGINE_RATSCHE[id] ? [r128] : ["garage", "schmiede", "portale", "fachwerk"].includes(id) ? buehne : []]));
    // jedes Studio mit Sitzung (H3), jede Leiste unter ihrem Deckel und mit dem Maß des Werks (H4, H10), der Klang je Ort
    const zeile = { werkBuehne: 2, werkWelt: 2 };
    const wahr = (leiste, gezeichnet, stufe = 0, deckel = 62000, mehr) => ({ kosten: [{ ...zeile, stufe, leiste, gezeichnet, deckel, ...mehr }] });
    const ort = (audio) => ({ kosten: [{ stufe: "sturm", audio, audioDeckel: 2.6667 }] });
    const sitz = { folge: [..."12121212"] };
    const seiten = Object.fromEntries(STUDIOS.map((id) => [id, { ...sitz, ...(id === "klang" ? ort(0.2) : wahr(9000, 9120)) }]));
    const mit = (id, o) => ({ [id]: { ...seiten[id], ...o } });
    const gangFaelle = [
        ["H6 die garage lädt r128 aus der terrain-Familie", { garage: [r128, "/worlds/terrain/lib/OrbitControls.js"] }, /^H6 garage: die Seite lädt eine fremde Engine \(\/worlds\/terrain\/lib\/three-r128/],
        ["H6 die garage auf r184 ohne WebGPU", { garage: ["/vendor/three.module.min.js"] }, /^H6 garage: three aus vendor\/ ohne/],
        ["H6 die klang lädt das r160-UMD", { klang: ["/vendor/three.min.js"] }, /^H6 klang: die Seite lädt eine fremde Engine \(\/vendor\/three\.min\.js/],
        ["H6 die garage aufgelöst in die Welt (index.html?studio=garage)", { garage: [...buehne, "/stamm/dirigent-ankunft.js"] }, /^H6 garage: die Seite lädt die Welt \(\/stamm\/dirigent-ankunft\.js\)/],
        ["H6 die fachwerk lädt wieder r128 (sie fiel aus der Ratsche, fachwerk-buehne)", { fachwerk: [r128, ...eine] }, /^H6 fachwerk: die Seite lädt eine fremde Engine/],
        ["H6 die portale lädt wieder r128 (sie fiel aus der Ratsche, w28-studio-seiten)", { portale: [r128, ...eine] }, /^H6 portale: die Seite lädt eine fremde Engine/],
        ["H3 die garage schreibt den offenen Zug nicht (Strg+Z stumm, 83df2052)", {}, /^H3 garage: Strg\+Z wirkt nicht/, { garage: { folge: [..."122222"] } }],
        ["H3 das Strg+Umschalt+Z der portale wiederholt nicht", {}, /^H3 portale: Strg\+Umschalt\+Z wirkt/, { portale: { folge: [..."121111"] } }],
        ["H3 das Strg+Y der klang wiederholt nicht", {}, /^H3 klang: Strg\+Y wirkt nicht/, { klang: { folge: [..."121211"] } }],
        ["H3 die schmiede verliert ihre Sitzung ganz (nie still)", {}, /^H3 schmiede: das Studio trägt keine Sitzung/, { schmiede: {} }],
        ["H4 das tetrapoda-Labor zeigt 1 299 852 △ (K45)", {}, /^H4 tetrapoda: Labor L0/, mit("tetrapoda", wahr(1299852, 1299852))],
        ["H4 die Kosten-Leiste des koerperstudio nennt keine L0 (nie grün auf der leeren Zeile)", {}, /^H4 koerperstudio: Labor L0 undefined/, { koerperstudio: {} }],
        // H10 (studios.K4): die garage ohne Maß des Werks
        ["H10 die garage ohne Maß", {}, /^H10 garage: kein Maß/, mit("garage", wahr(9000, 9000, 0, 62000, { werkWelt: undefined }))],
        ["H3 A der schmiede zeigt den Zug statt der Öffnung", {}, /^H3 schmiede: A wirkt nicht/, mit("schmiede", { folge: [..."12121222"] })],
    ];
    const gangBasis = pruefeGang(netz, seiten);
    if (gangBasis.length) console.log("❌ SELBST-TEST Gang Ausgangslage: " + gangBasis[0]);
    for (const [name, patch, soll, seitenPatch] of gangFaelle) {
        const treffer = pruefeGang({ ...netz, ...patch }, { ...seiten, ...seitenPatch }).find((x) => soll.test(x));
        console.log(`${treffer ? "✅" : "❌"} SELBST-TEST ${name}${treffer ? " — " + treffer : " — nicht rot"}`);
        if (!treffer) ok = false;
    }
    // H9 — der Täter am Gesetz (Faden-Scope, three r184): ein Licht neben der Sonne (das Haupt der Matrix-Antike) und eine
    // Belichtung neben der des Gesetzes brechen laut beim Namen; dasselbe Bild zeichnet jedes Mesh nach dem Recht der Welt (die
    // Scheibe und die Glut werfen nicht, die Scheibe zeichnet in EINEM Zug, der opake Lack wirft) — den sauberen Fall zeichnen
    // garage und schmiede im Gang. Die gespielte Bühne trägt die Gestalt einer Bühne DIESES Texts (`gesetz`, wie `buehne` sie setzt):
    // ohne sie hielt das Gesetz sie für das Licht eines anderen Texts (studio2 7.12.), und der Täter kam nie an die Wand
    const { THREE: T, __weltLicht: L } = fadenScope(["foundry-core.js", "welt-licht.js"]);
    const werfer = (m) => Object.assign(new T.Mesh(new T.BufferGeometry(), m), { castShadow: true });
    const glut = new T.MeshStandardMaterial();
    glut.userData.__seh = "glut";
    const [scheibe, licht, lack] = [werfer(new T.MeshStandardMaterial({ transparent: true, opacity: 0.42, side: T.DoubleSide })), werfer(glut), werfer(new T.MeshStandardMaterial())];
    let h9 = "";
    try {
        L.buehneZeichnet({ gesetz: L.buehne, sonne: 0, belichtung: 1 }, new T.Scene().add(new T.PointLight(), scheibe, licht, lack), {});
    } catch (e) {
        h9 = e.message;
    }
    const recht = !scheibe.castShadow && scheibe.material.forceSinglePass === true && !licht.castShadow && lack.castShadow && !lack.material.forceSinglePass;
    h9 += ` · Recht der Welt ${recht ? "angewandt" : "NICHT angewandt"} (Scheibe ${scheibe.castShadow ? "wirft" : "-"}/${scheibe.material.forceSinglePass ? "ein Zug" : "zwei Züge"}, Glut ${licht.castShadow ? "wirft" : "-"}, Lack ${lack.castShadow ? "wirft" : "-"})`;
    const h9ok = /ein Licht PointLight .* die Belichtung undefined statt 1 · ein Himmel neben/.test(h9) && recht;
    console.log(`${h9ok ? "✅" : "❌"} SELBST-TEST H9 ${h9}`);
    // DER NERV DES TAUSCHS (schlange1, huelle `tauschHeiss`): provoziert — ein klassisches Buch lädt kalt an seinen Bindungen auf einer
    // Seite mit blob: → er feuert; ohne Bruch (die Hülle selbst, eine Seite ohne blob:) → still
    const H14 = /    function tauschHeiss\(datei, grund, blob\) \{[\s\S]*?\n    \}\n/.exec(echt["worlds/huelle/huelle.js"] || "");
    let h14ok = false;
    if (H14) {
        const nerv = require("vm").runInNewContext(H14[0] + "; tauschHeiss", {});
        const feuert = nerv("foundry-core.js", "trägt Top-Level-Bindungen (const · let · class) — ein zweites Laden bindet sie nicht neu", true); // prettier-ignore
        const still = [nerv("worlds/huelle/huelle.js", "die Hülle selbst — sie trägt die Brücke der Seite", true), nerv("foundry-core.js", "trägt Top-Level-Bindungen", false)]; // prettier-ignore
        h14ok = /^NERV tauschHeiss: foundry-core\.js/.test(feuert || "") && still.every((x) => x === null);
        console.log(`${h14ok ? "✅" : "❌"} SELBST-TEST H14 Nerv tauschHeiss: provoziert → ${feuert ? "feuert" : "still"}, ohne Bruch → ${still.every((x) => x === null) ? "still" : "feuert"}`); // prettier-ignore
    } else console.log("❌ SELBST-TEST H14 die Hülle trägt den Nerv tauschHeiss nicht");
    // DER NAMENSRAUM DER OBERSTEN EBENE (platz1 A52, huelle `namensraumVon`): ein verschachteltes `window.__g =` vor dem Namensraum
    // (boden.js 491 vor 724) nimmt nie den Namen; ohne Namensraum → null (die Mutante bleibt kalt beim Namen); dazu die Klasse über
    // jedes Buch unter worlds/: wie viele nannten mit dem ersten Treffer einen anderen Namen als die oberste Ebene
    const H16 = /    function namensraumVon\(text\) \{[\s\S]*?\n    \}\n/.exec(echt["worlds/huelle/huelle.js"] || "");
    let h16ok = false;
    if (H16) {
        const nsRoh = require("vm").runInNewContext(H16[0] + "; namensraumVon", {});
        const ns = (t) => {
            try {
                return nsRoh(t);
            } catch (e) {
                return `ROT ${e.message}`;
            }
        };
        const faelle = [
            ["(function(){\n    window.__a = {};\n    window.__b = {};\n})();", "ROT zwei Namensräume auf der obersten Ebene: Zeile 2 „__a“ · Zeile 3 „__b“"],
            ["(function(){\n    _r = window.__x = [];\n    window.__y = {};\n})();", "__y"],
            ["(function(){\n    window.__a = window.__a || {};\n    window.__a = {};\n        window.__c = 1;\n})();", "__a"],
            ["(function(){\n    function f(){\n        window.__g = fleck;\n    }\n    window.__boden = { f };\n})();", "__boden"],
            ["(function(){\n        window.__g = g;\n    window.__bodenMoos = {};\n})();", "__bodenMoos"],
            ["var __kern = {};\nfunction f(){ window.__g = 1; }", "__kern"],
            ["// window.__alt = 1\n(function(root){\n    root.__neu = {};\n})(window);", "__neu"],
            ["(function(){ const a = 1; if (window.__x == a) return; })();", null],
            // A52 Stufe 2: im Text, nie im Code — ein String oder ein Zeilen-Kommentar mit `root.__x =` nennt keinen Namensraum
            ['(function(){\n    var s = "window.__falsch = 1";\n})();', null],
            ["(function(){\n    function f(){\n        k.push({ grund: \"kein Namensraum (`var __x =` · `root.__x =`)\" });\n    }\n})();", null],
            ["(function(){\n    var a = 1; // war: window.__alt = 1\n    window.__g = 2;\n})();", "__g"],
            ["(function(){\n    var b = 'x'; window.__echt = {};\n})();", "__echt"],
            // A52 Stufe 3: die Ebene des MODULS — ein Wert in einer Funktion eines klassischen Buchs (koerperstudio `__reiheSichten`)
            // ist nie der Namensraum, auch als flachster Treffer; Spalte 0 ohne Hülle und der Körper der Hülle nach "use strict" schon
            ["const p = 1;\nfunction reihe(){\n  window.__reiheSichten = 'a';\n  return (window.__reiheMass = {});\n}", null],
            ["function f(){}\nwindow.__klassik = { f };", "__klassik"],
            ['"use strict";\n(function(){\n    function f(){\n        window.__g = 1;\n    }\n    window.__boden = {};\n})();', "__boden"],
            ["(async function () {\n    function f(){\n        window.__matrix = 1;\n    }\n    window.__uebersicht = {};\n})();", "__uebersicht"],
            ["(function(){\n    function f(){\n        window.__nur = 1;\n    }\n})();", null],
            ["function start(){\n  window.__app = {};\n}\nstart();", "__app"],
            ["const a = 1;\nfunction f(){ return a; }\nf();", null],
            ["window.__k = {};\nfunction reihe(){\n  window.__reiheMass = 1;\n}\nwindow.reihe = reihe;", "__k"],
            ["(function(){\n    async function bau(){\n        window.__studio = {};\n    }\n    addEventListener('load', bau);\n})();", "__studio"],
        ];
        const falsch = faelle.filter(([t, soll]) => ns(t) !== soll).map(([, soll]) => String(soll));
        // DAS SOLL JE BUCH DER KLASSE (gelesen an der Quelle: der Namensraum, den der Tausch nach dem Laden neu stehen sieht)
        const SOLL = { "gelaende/boden-moos.js": "__bodenMoos", "gelaende/boden.js": "__boden", "huelle/huelle.js": null, "huelle/uebersicht.js": "__uebersicht", "kimm/kimm.js": "__kimm", "koerperstudio/koerperstudio.js": null }; // prettier-ignore
        const sollFalsch = [];
        const erst = /(?:^var |\b(?:root|self|globalThis|window)\.)(__\w+)\s*=(?!=)/m;
        const klasse = [];
        let buecher = 0;
        for (const w of fs.readdirSync(path.join(ROOT, "worlds"), { withFileTypes: true }).filter((e) => e.isDirectory()))
            for (const f of fs.readdirSync(path.join(ROOT, "worlds", w.name)).filter((f) => /\.js$/.test(f))) {
                const t = fs.readFileSync(path.join(ROOT, "worlds", w.name, f), "utf8");
                const a = (erst.exec(t) || [])[1] || null;
                buecher++;
                if (a !== ns(t)) klasse.push(`${w.name}/${f}: ${a} → ${ns(t)}`);
                const k = `${w.name}/${f}`;
                if (k in SOLL ? ns(t) !== SOLL[k] : a !== ns(t)) sollFalsch.push(`${k}: ${ns(t)} statt ${k in SOLL ? SOLL[k] : a}`);
            }
        h16ok = !falsch.length && !sollFalsch.length;
        console.log(`${h16ok ? "✅" : "❌"} SELBST-TEST H16 namensraumVon: ${faelle.length - falsch.length} von ${faelle.length} Fällen${falsch.length ? " — falsch: " + falsch.join(", ") : ""} · richtig gelesen ${buecher - sollFalsch.length} von ${buecher} Büchern (die Klasse ${Object.keys(SOLL).length - sollFalsch.filter((x) => x.split(":")[0] in SOLL).length} von ${Object.keys(SOLL).length})${sollFalsch.length ? " — falsch: " + sollFalsch.join(" · ") : ""} · die Klasse: ${klasse.length} von ${buecher} Büchern unter worlds/ nannten mit dem ersten Treffer einen falschen Namensraum (${klasse.join(" · ") || "-"})`); // prettier-ignore
    } else console.log("❌ SELBST-TEST H16 die Hülle trägt namensraumVon nicht");
    // DER ZUSTAND REIST ALS DATEN (platz1 A120, huelle `datenMarke`; Fall 13.12. 22:22: der Umzug von garage.js warf „Converting
    // circular structure to JSON“): ein Kreis unter Daten und ein Graph mit Kreis werfen nie, gleiche Daten = gleiche Marke, andere
    // Daten = andere, ein Graph trägt seine Art; die Mutante (der alte `JSON.stringify`) muss am Kreis werfen. Dazu die Klasse: die
    // Bücher unter worlds/, die eine Studio-Seite lädt — heiß (Namensraum oder Umzug) n von m
    const H17 = /    function datenMarke\(\) \{[\s\S]*?\n    \}\n/.exec(echt["worlds/huelle/huelle.js"] || "");
    let h17ok = false;
    if (H17 && H16) {
        const vm = require("vm");
        const marke = vm.runInNewContext(H17[0] + "; datenMarke()", { WeakMap, ArrayBuffer, JSON, Object, Array });
        const nsRoh = vm.runInNewContext(H16[0] + "; namensraumVon", {});
        const kreis = { a: 1 };
        kreis.selbst = kreis;
        class Szene { constructor() { this.kinder = [this]; } } // prettier-ignore
        const wirf = (fn) => { try { return fn(); } catch (e) { return `WURF ${e.message}`; } }; // prettier-ignore
        const alt = (v) => JSON.stringify(v, (k, w) => (typeof w === "function" ? String(w) : ArrayBuffer.isView(w) ? Array.from(w) : w));
        const proben = [
            ["Kreis unter Daten wirft nicht", !/^WURF/.test(wirf(() => marke(kreis)))],
            ["Graph mit Kreis trägt seine Art", wirf(() => marke(new Szene())) === "#Object:Szene"],
            ["gleiche Daten = gleiche Marke", marke({ x: [1, 2], f() {} }) === marke({ x: [1, 2], f() {} })],
            ["andere Daten = andere Marke", marke({ x: [1, 2] }) !== marke({ x: [1, 3] }) && marke(new Float32Array([1])) !== marke(new Float32Array([2]))],
            ["die Mutante (JSON.stringify) wirft am Kreis", /^WURF/.test(wirf(() => alt(new Szene())))],
        ];
        const proRot = proben.filter(([, ok]) => !ok).map(([n]) => n);
        // die Klasse: jedes klassische oder Modul-Skript unter worlds/, das eine Studio-Seite (worlds/<s>/index.html) lädt, außer der Hülle
        const heiss = [], kalt = []; // prettier-ignore
        for (const w of fs.readdirSync(path.join(ROOT, "worlds"), { withFileTypes: true }).filter((e) => e.isDirectory())) {
            const seite = path.join(ROOT, "worlds", w.name, "index.html");
            if (!fs.existsSync(seite)) continue;
            // der Seiten-Lauf (huelle `seitenLauf`, `blobErlaubt`): ein klassisches Buch ohne Namensraum zieht als Ganzes um, wenn die CSP blob: lässt
            const html = fs.readFileSync(seite, "utf8");
            const csp = (/http-equiv="Content-Security-Policy"[^>]*content="([^"]*)"/.exec(html) || [])[1] || "";
            const src = /(?:^|;)\s*script-src([^;]*)/.exec(csp) || /(?:^|;)\s*default-src([^;]*)/.exec(csp);
            const blob = !src || /\bblob:/.test(src[1]);
            for (const m of html.matchAll(/<script\b([^>]*)\bsrc="([^"?]+)[^"]*"[^>]*>/g)) {
                const datei = path.posix.normalize(`worlds/${w.name}/${m[2]}`);
                if (!/^worlds\//.test(datei) || datei === "worlds/huelle/huelle.js" || !fs.existsSync(path.join(ROOT, datei))) continue;
                const t = fs.readFileSync(path.join(ROOT, datei), "utf8");
                const n = `${w.name}:${datei.slice(7)}`;
                // der Modul-Lauf (huelle A120): ein Modul läuft neu per import() unter seiner Tausch-Adresse — 'self' genügt, kein blob:
                if (/type="module"/.test(m[1])) heiss.push(n);
                else if (wirf(() => nsRoh(t)) || /^(const|let|class) /m.test(t)) heiss.push(n);
                else if (blob) heiss.push(`${n}`);
                else kalt.push(`${n} (kein Namensraum, die CSP ohne blob:)`);
            }
        }
        h17ok = !proRot.length;
        console.log(`${h17ok ? "✅" : "❌"} SELBST-TEST H17 datenMarke: ${proben.length - proRot.length} von ${proben.length} Proben${proRot.length ? " — rot: " + proRot.join(" · ") : ""} · die Klasse: worlds-Bücher der Studio-Seiten heiß ${heiss.length} von ${heiss.length + kalt.length}${kalt.length ? " (kalt: " + kalt.join(" · ") + ")" : ""}`); // prettier-ignore
    } else console.log("❌ SELBST-TEST H17 die Hülle trägt datenMarke nicht");
    return ok && h9ok && h14ok && h16ok && h17ok && !gangBasis.length;
}

// ── DER GANG (`--engine`, Rezept linse: lokal die GPU, CI swiftshader): je Seite der Hülle EIN Besuch im echten Browser —
// ihre Anfragen (H6), ihre Sitzung (H3) und bei einem Ofen-Studio die L0 der Kosten-Leiste (H4); Spruch: `pruefeGang`. Den
// Schuss einer Seite macht `werkbank start --echt --seite <url>` + `werkbank schirm`; das Gelände-Panel über der Welt bedient
// gate:gelaende-studio Regler für Regler.
async function gang() {
    const s = statikServer();
    await s.lausche(PORT);
    const browser = await starteBrowser({ art: "linse", frist: 120000 });
    const netz = {},
        seiten = {};
    let sauber = 0;
    // STUDIO_HUELLE_NUR=a,b: der Gang über dieselben Seiten allein
    const nur = (process.env.STUDIO_HUELLE_NUR || "").split(",").filter(Boolean);
    try {
        for (const id of [...STUDIOS, ...NEBENWELTEN].filter((x) => !nur.length || nur.includes(x))) {
            const page = await browser.newPage();
            const pfade = (netz[id] = []); // jeden Seitenfehler nennt der EINE Sammler der Weiche (welt-boot), der Lauf wird rot
            page.on("request", (q) => pfade.push(new URL(q.url()).pathname));
            // die Seite steht an IHREM Ereignis, nie an der Wanduhr: eine Nebenwelt lädt ihre Engine im statischen Graphen der Seite
            // (Skript-Marken und statische Modul-Importe — vollständig bei `load`, ihre Brücke fragt keine Datei), ein Studio steht
            // an seiner Kosten-Leiste (das EINE Warten unten: die Zeile trägt ihr Maß erst nach Bühne und Werk)
            await s.zeige(page, 90000, seite(id), "load");
            // H4 + H10: die Kosten-Leiste je Stufe (gezählt, gezeichnet, Deckel) bzw. je Ort (Audio-Graph-ms) — gelesen im STAND
            // DER ÖFFNUNG, vor dem ersten Zug (H3), sobald jede Zeile ihre Gegenzahlen, ihre Zeit und ihre Deckel trägt (das Ofen-Labor
            // erst nach dem Backen); das EINE Warten (welt-boot `waitFor`): ein Hänger endet an der Frist des Browsers, die Stall-Akte
            // nennt die Seite. Bis hier las die Wand NACH dem Zug: ob die Zeilen dann den Bau des Zugs trugen oder noch den der Öffnung,
            // entschied das Tempo (Radeon mit Bank: die Öffnung, swiftshader: der Zug) — H10 urteilte das Rennen, nie das Werk.
            const zeilen = () => [...document.querySelectorAll(".h-kosten-zeile")].map((e) => ({ ...e.dataset }));
            let kosten = null;
            if (STUDIOS.includes(id)) {
                await waitFor(page, `(${zeilen})().every((k) => k.fertig)`, `${id}: jede Zeile der Kosten-Leiste mit Gegenzahl, Zeit und Deckel`);
                kosten = await page.evaluate(zeilen);
            }
            // H3: der Spieler zieht und greift im selben Atemzug die Tasten des VERLAUFs (kein Bild, keine Ruhe dazwischen), je
            // Taste am LEBENDEN Schieber seiner Zeile (die schmiede baut ihre Leiste im Rückweg neu — ein abgehängter trüge nie ans Fenster)
            const z = (seiten[id] = await page.evaluate((verlauf) => {
                const erst = [...document.querySelectorAll(".h-regler input")].find((i) => !i.disabled && i.closest("[data-sitzung]"));
                if (!erst) return {};
                const rid = erst.closest("[data-regler]").dataset.regler,
                    vor = erst.value;
                const inp = () => document.querySelector(`[data-sitzung] [data-regler="${rid}"] input`);
                erst.value = String(+vor === +erst.max ? erst.min : erst.max);
                erst.dispatchEvent(new Event("input", { bubbles: true }));
                const nachTaste = (n) => (
                    n.length < 2
                        ? document.querySelector(`[data-ab="${n}"]`).click()
                        : inp().dispatchEvent(new KeyboardEvent("keydown", { key: n.slice(-1).toLowerCase(), ctrlKey: true, shiftKey: n.includes("Umschalt"), bubbles: true })),
                    inp().value
                );
                return { folge: [vor, erst.value, ...verlauf.map(nachTaste)] };
            }, VERLAUF));
            if (kosten) z.kosten = kosten;
            await page.close();
            const fremd = [...new Set(pfade.filter((p) => ENGINE_FREMD.test(p)))];
            sauber += !fremd.length;
            const engine = fremd.length ? "fremd " + fremd.join(" ") : pfade.includes(ENGINE_EINE) ? "r184 WebGPU" : "ohne three";
            const sitzung = z.folge ? folgeText(z.folge) : "ohne Sitzung"; // den Spruch fällt pruefeGang
            console.log(`  ${id.padEnd(14)} ${String(pfade.length).padStart(3)} Anfragen · ${engine} · ${sitzung}${z.kosten ? " · Kosten " + JSON.stringify(z.kosten) : ""}`);
        }
    } finally {
        await browser.close();
        s.close();
    }
    const rot = pruefeGang(netz, seiten);
    for (const x of rot) console.log("❌ " + x);
    console.log(`${rot.length ? "❌" : "✅"} DER GANG: ${sauber} von ${Object.keys(netz).length} Seiten ohne fremde Engine · ${Object.values(seiten).filter((z) => z.folge).length} Sitzungen`);
    if (rot.length) process.exitCode = 1;
}

// ── DAS ZIEL-BILD BACKEN (H5, `--panorama [welt,…]`): je Welt der Hülle ihre Seite in einem Rahmen (die Heimat ist eine leere
// Seite derselben Herkunft), ihre Brücke meldet `ready`, die Welt wächst, dann `panorama-bitte` → `panorama` (Halbfloat-Texel aus
// IHREM Renderer, `AnazhHuelle.panorama`). Die Datei `worlds/<welt>/panorama.f16` (rgba16float 512 × 256, Zeile 0 unten) und ihr
// Stempel in `worlds/tor-ziele.json`. Das Ziel-Bild ist ein Bild-Urteil (Lehre 17): es backt die echte GPU unter dem GPU-Schloss,
// ein Software-Adapter (swiftshader, LINSE_GPU=software) bricht laut. Port STUDIO_HUELLE_PORT (8742).
async function panoramaBacken(nur) {
    const s = statikServer({ seiten: { "/__panorama.html": '<!DOCTYPE html><meta charset="utf-8"><title>Panorama</title><body style="margin:0"></body>' } });
    await s.lausche(PORT);
    const kp = path.join(ROOT, TOR_ZIELE);
    const K = fs.existsSync(kp) ? jsonLesen(kp) : {};
    const neu = { format: PANO.format, w: PANO.w, h: PANO.h, welten: K.welten || {}, ohne: {} };
    for (const [id, grund] of Object.entries(OHNE_PANORAMA)) neu.ohne[seite(id)] = grund;
    for (const k of Object.keys(neu.welten)) if (!k.startsWith("worlds/") || OHNE_PANORAMA[k.split("/")[1]]) delete neu.welten[k];
    const browser = await starteBrowser({ art: "webgl", frist: 300000, zusatz: ["--window-size=1400,900"] });
    const lies = liesAus({});
    let rot = 0;
    try {
        const page = await browser.newPage();
        await page.setViewport({ width: 1400, height: 900 });
        await s.zeige(page, undefined, "__panorama.html", "load");
        const adapter = String(browser.adapter.renderer || browser.adapter.fehlt); // die Adapter-Zeile der Weiche ([linse-gpu])
        if (!istHardwareAdapter(browser.adapter)) throw new Error(`Panorama auf ${adapter}: das Ziel-Bild backt die echte GPU (Lehre 17)`);
        for (const id of [...STUDIOS, ...NEBENWELTEN]) {
            if (OHNE_PANORAMA[id] || (nur && !nur.includes(id))) continue;
            const t0 = Date.now();
            const reift = ["koerperstudio", "fachwerk", "terrain"].includes(id) ? 9000 : 4000;
            try {
                const P = await page.evaluate(
                    (url, reift, frist) =>
                        new Promise((ja, nein) => {
                            const f = document.createElement("iframe");
                            f.style.cssText = "position:fixed;left:0;top:0;width:1280px;height:720px;border:0";
                            const reqId = `backen-${Date.now()}`;
                            const ende = (e, x) => {
                                clearTimeout(uhr);
                                removeEventListener("message", hoer);
                                f.remove();
                                if (e) nein(e);
                                else ja(x);
                            };
                            const hoer = (ev) => {
                                if (ev.source !== f.contentWindow) return;
                                const m = ev.data;
                                if (!m || typeof m !== "object") return;
                                if (m.type === "ready")
                                    setTimeout(() => f.contentWindow.postMessage({ type: "panorama-bitte", reqId }, "*"), reift);
                                else if (m.type === "panorama" && m.reqId === reqId) {
                                    if (m.fehler) return ende(new Error(`die Welt meldet: ${m.fehler}`));
                                    const u8 = new Uint8Array(m.daten.buffer, m.daten.byteOffset, m.daten.byteLength);
                                    let b = "";
                                    for (let i = 0; i < u8.length; i += 0x8000) b += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
                                    ende(null, { w: m.w, h: m.h, b64: btoa(b) });
                                }
                            };
                            const uhr = setTimeout(() => ende(new Error(`kein Panorama nach ${frist / 1000} s`)), frist);
                            addEventListener("message", hoer);
                            f.src = url;
                            document.body.appendChild(f);
                        }),
                    "/" + seite(id),
                    reift,
                    180000
                );
                const buf = Buffer.from(P.b64, "base64");
                if (P.w !== PANO.w || P.h !== PANO.h || buf.length !== PANO.w * PANO.h * 8)
                    throw new Error(`das Panorama trägt ${P.w}×${P.h} (${buf.length} Bytes) statt ${PANO.w}×${PANO.h}`);
                const u16 = new Uint16Array(buf.buffer, buf.byteOffset, buf.length / 2);
                let hell = 0;
                for (let i = 0; i < u16.length; i += 4) if ((u16[i] & 0x7fff) + (u16[i + 1] & 0x7fff) + (u16[i + 2] & 0x7fff) > 0) hell++;
                if (hell < (PANO.w * PANO.h) / 4) throw new Error(`das Panorama ist leer (${hell} Texel mit Licht)`);
                fs.writeFileSync(path.join(ROOT, panoDatei(id)), buf);
                neu.welten[seite(id)] = { datei: panoDatei(id), stempel: panoramaStempel(id, lies), adapter };
                console.log(`  ✅ ${id.padEnd(14)} ${panoDatei(id)} · ${((Date.now() - t0) / 1000).toFixed(1)} s · ${hell} Texel mit Licht`);
            } catch (e) {
                rot++;
                console.log(`  ❌ ${id.padEnd(14)} ${fehlerText(e)} (die Seitenfehler nennt der Sammler der Weiche)`);
            }
        }
    } finally {
        await browser.close();
        s.close();
    }
    neu.welten = Object.fromEntries(Object.entries(neu.welten).sort());
    jsonSchreiben(kp, neu, 4, "\n");
    if (rot) process.exitCode = 1;
}

hauptLauf(async () => {
    const a = process.argv;
    if (a.includes("--panorama")) {
        const n = a[a.indexOf("--panorama") + 1];
        await panoramaBacken(n && !n.startsWith("--") ? n.split(",") : null);
        return;
    }
    if (a.includes("--engine")) return gang();
    if (a.includes("--selftest")) process.exit(selbsttest() ? 0 : 1);
    const { rot, zahl, veraltet } = pruefe(baum());
    console.log("Studio-Hülle: H1 Hand-Regler · H2 Brücken-Kopie · H3 Umstieg (Studios: " + STUDIOS.join(", ") + "; Nebenwelten: " + NEBENWELTEN.join(", ") + ")");
    console.log(`  eigene ready-Meldungen: ${zahl.bruecken.length} (${zahl.bruecken.join(", ") || "—"}) + die EINE der Hülle`);
    console.log(`  EINE Bühne (H13): ${zahl.erklaert.length} von ${zahl.seiten.length} Studio-Seiten erklären sich mit AnazhHuelle.studio() · ausgenommen: die Hülle selbst, ${Object.keys(AUSGENOMMEN).join(", ")} (fremde Welten, trust sandboxed)`);
    console.log(`  Fächer der Bühne (H13): die Zeile (Uhr · Wetter · Jahr je Fach gelesen oder begründet) in ${zahl.faecher.length} von ${zahl.seiten.length} Studio-Seiten · mit Grund beim Namen ${zahl.mitGrund.length}: ${zahl.mitGrund.join(" · ") || "—"}`);
    console.log(`  Regler je Studio (H13): ${zahl.regler.stand} des Stands vor huelle8 (ee330f2159^) — ${zahl.regler.heute} stehen, ${zahl.regler.erbe} im Erbe (Zeile oder Fach der Bühne), ${zahl.regler.gefallen.length} gefallen beim Namen (${zahl.regler.gefallen.join(", ") || "—"})`);
    console.log(`  EINE Engine (H6): ${zahl.eineEngine.length} von ${STUDIOS.length} Studios (${zahl.eineEngine.join(", ")}) · das Werk der Welt auf der Bühne (AnazhHuelle.studio): ${zahl.werkDerWelt.length} von ${STUDIOS.length} (${zahl.werkDerWelt.join(", ") || "—"})`);
    console.log(`  Ziel-Bild (H5): ${zahl.panorama} von ${zahl.soll} Panoramen an den Quellen von heute (${TOR_ZIELE}), ohne: ${Object.keys(OHNE_PANORAMA).join(", ")}`);
    for (const x of veraltet) console.log("⚠ " + x + " (benannt, sperrt nicht)");
    wandEnde(rot, `gate:studio-huelle: ${STUDIOS.length} Studios + ${NEBENWELTEN.length} Nebenwelten auf der EINEN Hülle, kein Hand-Regler, keine Brücken-Kopie`);
});
