"use strict";
// werkbank-tuer-uebergeben.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): tuerUebergeben · tuerDa · wacheBefehl · tuerWegeLader · totenschein · tuerWegeSelbsttest
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { Absage, HALTER_LIB, PORT, STUDIO_HIER, TREPPE, WERKBANK, ablage, argv, autorName, dortBefehl, folgeHueterLebt, fs, gastZugAbnahme, path, root, rufe, sleep, studioAkt, studioGastBaum, studioZugZeilen, tuerFristVorbei, wacheGastArgv, STUDIO_TUEREN, tuerDesGasts, tuerFremd, werkBroker, werkbankRuf } = WERKBANK_NAMEN; // prettier-ignore

// DIE ÜBERGABE DER TÜR (werk 7 5.12.; `uebergabe --port P` und die Folge, wenn eine Landung den Code der Tür nachzog): der Nachfolger
// startet mit dem Aufruf der Tür (`/status` · `boot.aufruf`: ihr Baum, ihre Schalter) und `--uebergabe`, abgelöst, sein Log ist
// `artifacts/werkbank/tuer-<Port>.log`; gewartet wird auf seine Zeile „ÜBERNAHM“ oder seinen Tod — dann der Grund aus seinem Log
// DIE ÜBERGABE WARTET IHRE REIHE AB, BEVOR IHR KIND ENTSTEHT (fluss 23; Meister 5.12. 18:53 und 20:11: das Kind wartete 10–12 s
// hinter einem laufenden Akt — „stadt2 · probe“ — und starb nativ mit 0xC0000409, die Tür blieb alt bis zur nächsten Landung ihres
// Codes). Band: Envoy hot restart — der neue Prozess steht erst ganz bereit, dann übernimmt er die Sockel, der alte leert seine
// laufende Arbeit (`--drain-time-s` 600 s, `--parent-shutdown-time-s` 900 s, envoyproxy.io/docs/envoy/latest/operations/cli), nie
// wird laufende Arbeit abgeschnitten; hier: das Kind entsteht erst an einer FREIEN Tür (kein Halter), tritt vor jeden Akt
// (`tuerEinreihen`), die Lücke bleibt die von heute (1–4 ms). Die REIHE wartet nicht mehr vor (A134 15.12.: bei vier Machern stand
// fast immer ein Akt, die OMEN-Tür trug 6 Köpfe alten Code): der Übergeber merkt die Tür vor (`/akt` `vormerken`, 3 s je Blick), hinter
// dem Halter beginnt nur noch die Übergabe, die Wartenden gehen mit `abgabeLaut` als Brücke an den Nachfolger. Bleibt die Tür TUER_UEBERGABE_WARTE_MS belegt (zwei Fristen eines
// Akts), entsteht kein Kind: die Folge sagt es und versucht es im nächsten Takt (`folgeUebergabeTakt`)
const TUER_UEBERGABE_WARTE_MS = 120000;
// DER STOSS DER LINIE (fluss 33; Wort des Schöpfers 6.12.: „wie eine dynamische strömunsanalyse, die mir beim verändern der geometrie
// direkt jede turbulenz, änderung aufzeigt“ · GTX 13:02, 18 heiße Tausche: Push → sichtbare Wirkung ≈ 21 s, davon im Mittel 7,5 s Warten
// auf den 15-s-Takt der Folge): der Schub weckt die Folge, statt dass sie fragt — der Wächter jedes Geräts schreibt den Stoß (`{ kopf,
// geraet, um }` im Temp des Geräts), die Folge schläft in gezählten Blicken (`folgeSchlaf`, je STOSS_BLICK_MS) und holt beim ersten
// Blick nach dem Stoß. Band: REST Hooks statt Abfrage (Zapier 2013 „Polling Madness“, nach Nordic APIs: geschätzt 98,5 % der Abfragen
// finden nichts); die Latenz einer Abfrage ist im Mittel die Hälfte ihres Takts (7,5 s von 15 s), die eines Stoßes der Weg der Nachricht + ≤ 0,25 s
const LINIE_STOSS = path.join(require("os").tmpdir(), "anazh-werk-linie.json");
const STOSS_BLICK_MS = 250;
function linieStossen(kopf, geraet, datei = LINIE_STOSS) {
    fs.writeFileSync(datei + ".neu", JSON.stringify({ kopf, geraet, um: Date.now() }));
    fs.renameSync(datei + ".neu", datei);
}
function linieStossLesen(datei = LINIE_STOSS) {
    try {
        const s = JSON.parse(fs.readFileSync(datei, "utf8"));
        return s && Number.isFinite(s.um) ? s : null;
    } catch {
        return null;
    }
}
// der Schlaf der Folge: höchstens `ms`, in Blicken à `blick`; ein Stoß jünger als `vorUm` weckt sie → { kopf, geraet, um, wartete } oder null
async function folgeSchlaf(ms, vorUm, lesen = linieStossLesen, blick = STOSS_BLICK_MS) {
    for (let n = 1; n * blick <= ms; n++) {
        await sleep(blick);
        const s = lesen();
        if (s && s.um > vorUm) return { ...s, wartete: n * blick };
    }
    return null;
}
// DIE FRIST JEDES GLIEDS DER FOLGE (A115; Meister 13.12. 20:50–21:09: Landungen brauchten 240–380 s bis zur Welt, die Tür rief zweimal
// LINIE UNGELESEN — die Lesung stand nur am Kopf der Runde, 20 awaits dahinter trugen keine Frist, kein Log nannte das hängende Glied).
// Band: Erlang/OTP gen_server:call (OTP 26, 2023) — jeder Ruf trägt eine Frist, Standard 5000 ms, `infinity` nur beim Namen, der Riss
// nennt den Ort. Hier: ein LESENDES Glied (mit `ersatz`) fällt beim Riss oder bei einer Landung auf seinen Ersatz, die Runde geht weiter;
// ein SCHREIBENDES (ohne `ersatz`: Schritt, Zurück, Übergabe) nennt den Riss und wird abgewartet — zwei Schreiber am Baum wären der Bruch
const FOLGE_LESUNG = { um: 0, kopf: null, landung: 0, landKopf: null, brechen: new Set() };
const gleicherKopf = (a, b) => !!(a && b) && (String(a).startsWith(String(b)) || String(b).startsWith(String(a)));
// → der Wert des Glieds; ein lesendes gibt beim Riss oder Bruch seinen Ersatz, ein Wurf geht durch; `o.zeiten` sammelt [name, ms]
function folgeGlied(name, fristMs, arbeit, o = {}) {
    if (o.mutante === "ohne-frist") return Promise.resolve().then(arbeit);
    const sag = o.sag || ((z) => console.log(`FOLGE ${new Date().toTimeString().slice(0, 8)} ${z}`));
    const lesend = Object.prototype.hasOwnProperty.call(o, "ersatz");
    const t0 = Date.now();
    return new Promise((fertig, fehl) => {
        let aus = false;
        let uhr = null;
        const ende = (f, v) => {
            if (aus) return;
            aus = true;
            clearTimeout(uhr);
            FOLGE_LESUNG.brechen.delete(bruch);
            if (o.zeiten) o.zeiten.push([name, Date.now() - t0]);
            f(v);
        };
        const bruch = (kopf) => (sag(`GLIED BRICHT: ${name} nach ${((Date.now() - t0) / 1000).toFixed(1)} s — die Landung ${String(kopf).slice(0, 8)} geht vor`), ende(fertig, o.ersatz)); // prettier-ignore
        uhr = setTimeout(() => {
            sag(`GLIED RISS: ${name} hielt > ${fristMs / 1000} s${lesend ? " — es fällt auf seinen Ersatz, die Runde geht weiter" : " — es schreibt, die Folge wartet es ab"}`); // prettier-ignore
            if (lesend) ende(fertig, o.ersatz);
        }, fristMs);
        if (lesend && !o.bleibt) FOLGE_LESUNG.brechen.add(bruch);
        Promise.resolve()
            .then(arbeit)
            .then(
                (v) => ende(fertig, v),
                (e) => ende(fehl, e)
            );
    });
}
// die Folge las die Linie (`kopf`) · eine Landung kam (`folgeLandung`): die lesenden Glieder brechen, der Schlaf der Runde wacht
function folgeLinieGelesen(kopf, jetzt = Date.now()) {
    FOLGE_LESUNG.um = jetzt;
    FOLGE_LESUNG.kopf = kopf;
}
function folgeLandung(kopf, jetzt = Date.now()) {
    FOLGE_LESUNG.landung = jetzt;
    FOLGE_LESUNG.landKopf = kopf;
    for (const b of [...FOLGE_LESUNG.brechen]) b(kopf);
}
// DER EIGENE TAKT DER LESUNG (A115): neben der Runde liest das Kind der Folge die Linie, sobald ihre letzte Lesung älter als `taktMs`
// ist — `git ls-remote` (nie fetch: der Schritt holt, zwei Holer stritten um den Ref) und `/weltkopf`; ein neuer Kopf oder ein Stoß
// ist eine Landung (`folgeLandung`) → stop()
function folgeLesungTakt({ taktMs = 15000, blickMs = 1000, kopfFern, melden, stoss = linieStossLesen, sag, mutante = null } = {}) {
    if (mutante === "lesung-im-schritt") return () => {};
    let amWerk = false;
    let stossUm = (stoss() || {}).um || 0;
    const tick = async () => {
        const s = stoss();
        if (s && s.um > stossUm) {
            stossUm = s.um;
            if (s.kopf && FOLGE_LESUNG.kopf && !gleicherKopf(s.kopf, FOLGE_LESUNG.kopf)) folgeLandung(s.kopf);
        }
        if (amWerk || Date.now() - FOLGE_LESUNG.um < taktMs) return;
        amWerk = true;
        try {
            const kopf = await folgeGlied("die Lesung der Linie (ls-remote)", 20000, kopfFern, { ersatz: null, bleibt: true, sag });
            if (!kopf) return;
            const neu = FOLGE_LESUNG.kopf && !gleicherKopf(kopf, FOLGE_LESUNG.kopf);
            folgeLinieGelesen(kopf);
            await folgeGlied("die Meldung der Lesung (/weltkopf)", 10000, () => melden(kopf), { ersatz: null, bleibt: true, sag });
            if (neu) sag(`LESUNG neben der Runde: die Linie steht an ${String(kopf).slice(0, 8)} — die Landung geht vor`), folgeLandung(kopf);
        } finally {
            amWerk = false;
        }
    };
    const h = setInterval(() => tick().catch(() => (amWerk = false)), blickMs);
    if (h.unref) h.unref();
    return () => clearInterval(h);
}
// DER SELBSTTEST (A115): die Mutante „Nachlese hält 300 s“ (hier 300 ms) — die Lesung bleibt im Takt, die Landung bricht das Glied;
// `mutante` „ohne-frist“ / „lesung-im-schritt“ muss ihn rot machen → die Liste der Brüche
async function folgeGliedSelbsttest(mutante = null) {
    const f = [];
    const zeilen = [];
    const sag = (z) => zeilen.push(z);
    const vorher = { um: FOLGE_LESUNG.um, kopf: FOLGE_LESUNG.kopf, landung: FOLGE_LESUNG.landung, landKopf: FOLGE_LESUNG.landKopf };
    folgeLinieGelesen("a1");
    let fern = "a1";
    const gemeldet = [];
    const stop = folgeLesungTakt({ taktMs: 40, blickMs: 10, kopfFern: async () => fern, melden: async () => gemeldet.push(Date.now()), stoss: () => null, sag, mutante }); // prettier-ignore
    const haengt = (p, ms) => Promise.race([p, sleep(ms).then(() => "HÄNGT")]);
    try {
        const t0 = Date.now();
        setTimeout(() => (fern = "b2"), 120);
        const v = await haengt(folgeGlied("die Nachlese", 300, () => new Promise(() => {}), { ersatz: "ersatz", sag, mutante }), 600);
        const dt = Date.now() - t0;
        if (v !== "ersatz" || dt >= 290) f.push(`(1) die Landung bricht die hängende Nachlese vor ihrer Frist: ${v} nach ${dt} ms`);
        const luecke = gemeldet.reduce((m, t, i) => Math.max(m, t - (i ? gemeldet[i - 1] : t0)), 0);
        // die Zahlen des Laufs (Takt 40 ms, Landung bei 120 ms): Landung → Bruch der Nachlese · längste Lücke der Lesung · Lesungen
        f.mass = { bruchMs: dt - 120, lueckeMs: luecke, lesungen: gemeldet.length };
        if (gemeldet.length < 3 || luecke > 100) f.push(`(2) die Lesung bleibt im Takt, während die Nachlese hängt: ${gemeldet.length} Lesungen, Lücke ${luecke} ms`); // prettier-ignore
        if (!zeilen.some((z) => /^GLIED BRICHT: die Nachlese nach [\d.]+ s — die Landung b2/.test(z))) f.push("(3) der Bruch nennt Glied und Landung");
        const r = await haengt(folgeGlied("ein Ruf", 50, () => new Promise(() => {}), { ersatz: 7, sag, mutante }), 300);
        if (r !== 7 || !zeilen.includes("GLIED RISS: ein Ruf hielt > 0.05 s — es fällt auf seinen Ersatz, die Runde geht weiter")) f.push(`(4) ein lesendes Glied reißt beim Namen: ${r}`); // prettier-ignore
        const t1 = Date.now();
        const w = await haengt(folgeGlied("ein Schreiber", 30, () => sleep(80).then(() => "s"), { sag, mutante }), 300);
        if (w !== "s" || Date.now() - t1 < 75 || !zeilen.some((z) => /^GLIED RISS: ein Schreiber .* wartet es ab/.test(z))) f.push(`(5) ein schreibendes Glied nennt den Riss und wird abgewartet: ${w}`); // prettier-ignore
        const e = await folgeGlied("ein Wurf", 50, () => Promise.reject(new Error("w")), { ersatz: 1, sag, mutante }).catch((x) => x.message);
        if (e !== "w") f.push(`(6) der Wurf eines Glieds geht durch: ${e}`);
    } finally {
        stop();
        Object.assign(FOLGE_LESUNG, vorher);
        FOLGE_LESUNG.brechen.clear();
    }
    return f;
}
async function tuerFreiAbwarten(sag = (z) => console.log(z), warteMs = TUER_UEBERGABE_WARTE_MS, akt = () => rufe("/akt")) {
    const t0 = Date.now();
    let gesagt = 0;
    // gezählte Blicke à 250 ms (gate:altlasten Warte-Wand): die Frist ist die Zahl der Blicke, nie die Wanduhr eines belasteten Geräts
    for (let n = 0; ; n++) {
        const a = await akt().catch(() => null);
        // die vorgemerkte Tür (A134, tuer-uebergabe.cjs vormerkWahl) ist frei, sobald ihr Halter endet — die Reihe dahinter reist mit;
        // eine Tür älteren Codes kennt keine Vormerkung, für sie gilt weiter die leere Reihe
        if (a && !a.halter && (a.vorgemerkt || !(a.reihe || []).length)) return Date.now() - t0;
        // die Tür älteren Codes (`tuerAltCode`, A134 07:14): das Kind wartet verbunden auf ihre leere Reihe — der Übergeber wartet nicht vor ihm
        if (require("./tuer-uebergabe.cjs").tuerAltCode(a)) return sag(`die Tür :${PORT} kennt keine Vormerkung (Code älter) — das Kind bindet Chrome und ruft im ersten Blick ihrer leeren Reihe`), Date.now() - t0; // prettier-ignore
        const wer = a && a.halter ? `Akt ${a.halter.nr}: ${a.halter.autor} · ${a.halter.was}` : a ? `${a.reihe.length} Akte in der Reihe` : "die Tür antwortet nicht"; // prettier-ignore
        if (n * 250 >= warteMs) throw new Error(`die Tür :${PORT} blieb ${Math.round((Date.now() - t0) / 1000)} s belegt (${wer}) — kein Kind entstand, die Übergabe versucht es im nächsten Takt`); // prettier-ignore
        if (Date.now() - gesagt >= 15000) sag(`die Übergabe der Tür :${PORT} wartet ihre Reihe ab — ${wer}`), (gesagt = Date.now());
        await sleep(250);
    }
}
// DER STEMPEL DES WERKZEUGS (fluss 23): der Inhalt von werkbank.cjs und scripts/lib/*.cjs — die Tür trägt ihn ab ihrem Start (`/status`
// boot.code), die Folge vergleicht ihn mit dem Code, den sie selbst fährt: weicht er ab, übergibt sich die Tür (auch dann, wenn die
// Übergabe der vorigen Folge fiel). Die heißen Wege der Tür (`TUER_HEISS`, reise1) stehen NICHT im Stempel: sie lädt sie selbst
function werkzeugStempel(dir = root) {
    const h = require("crypto").createHash("sha1");
    const lib = path.join(dir, "scripts", "lib");
    const heiss = new Set(TUER_HEISS.map((d) => path.basename(d)));
    for (const f of [path.join(dir, "scripts", "werkbank.cjs"), ...fs.readdirSync(lib).filter((x) => x.endsWith(".cjs") && !heiss.has(x)).sort().map((x) => path.join(lib, x))]) h.update(fs.readFileSync(f)); // prettier-ignore
    return h.digest("hex").slice(0, 12);
}
// ── DIE TÜR LÄDT IHRE WEGE HEISS (reise1 8.12.; Schöpfer: „teleportieren über raum und zeit … fliessende übergänge“; fahrt1: „ein
// `/fahrt` als EIN Akt geht nicht, weil die Tür ihren eigenen Code nicht heiß tauscht — jede Landung in scripts/ braucht eine Übergabe
// der Tür, heute 4581 ms Lücke“) ── die Wege `TUER_HEISS` (scripts/lib/tuer-wege.cjs `WEGE` und was sie lesen) lebt nicht im Prozess der
// Tür fest: jeder Ruf an einen ihrer Wege fragt die Signatur der Bücher (Größe + Zeit auf der Platte, oder der fremde Text eines
// Tauschs) und lädt sie neu, wenn sie sich änderte — der Zustand (Browser, Seite, Reihe, Gedächtnis) bleibt in der Tür, nur der Code
// des Wegs ist neu. Die Folge übergibt die Tür für sie nicht mehr (`werkzeugStempel` ohne sie), `tausch <weg> --aus <baum>` trägt einen
// Stand aus dem Baum eines Machers hinein, bis er zurücktauscht oder die Platte (die Landung) denselben Text trägt. Bricht das Laden
// (ein Wurf beim Lesen des Moduls), bleibt die vorige Fassung und der Ruf fällt beim Namen. Band: Erlang/OTP Code Loading (Ericsson,
// Reference Manual „Compilation and Code Loading“) — höchstens zwei Fassungen je Modul, ein voll benannter Ruf geht immer an die
// aktuelle, ein laufender Ruf endet in der alten; webpack/Vite HMR — das Modul tauscht, der Zustand bleibt
const TUER_HEISS = Object.freeze(["scripts/lib/fahrt.cjs", "scripts/lib/lebewesen.cjs", "scripts/lib/tuer-wege.cjs"]); // die Reihe des Ladens: wer gelesen wird, vor dem Leser (lebewesen: der Finder der Bahn, platz8 B3d — ohne ihn blieb ein getauschter Finder bis zum Neustart der Wache alt)
const tuerHeissSha = (t) => require("crypto").createHash("sha1").update(String(t)).digest("hex").slice(0, 10);
function tuerWegeLader(dir = root, Mod = require("module")) {
    const fremd = new Map(); // datei → { text, sha, autor, baum, seit }
    const abs = (d) => path.join(dir, d);
    let stand = null, mod = null, geladenUm = null, ladungen = 0; // prettier-ignore
    const signatur = () =>
        TUER_HEISS.map((d) => {
            if (fremd.has(d)) return "f" + fremd.get(d).sha;
            const s = fs.statSync(abs(d));
            return `p${s.size}:${s.mtimeMs}`;
        }).join("|");
    const laden = () => {
        // der fremde Text, den die Platte inzwischen selbst trägt (die Landung), ist kein fremder mehr
        for (const [d, f] of fremd)
            try {
                if (tuerHeissSha(fs.readFileSync(abs(d), "utf8")) === f.sha) fremd.delete(d);
            } catch {}
        const sig = signatur();
        if (sig === stand && mod) return mod;
        const vorher = TUER_HEISS.map((d) => require.cache[abs(d)]);
        try {
            for (const d of TUER_HEISS) delete require.cache[abs(d)];
            for (const d of TUER_HEISS) {
                if (!fremd.has(d)) continue;
                const m = new Mod(abs(d), module);
                [m.filename, m.paths] = [abs(d), Mod._nodeModulePaths(path.dirname(abs(d)))];
                m._compile(fremd.get(d).text, abs(d));
                m.loaded = true;
                require.cache[abs(d)] = m;
            }
            const neu = require(abs(TUER_HEISS[TUER_HEISS.length - 1]));
            if (!neu || !neu.WEGE || typeof neu.WEGE !== "object") throw new Error(`${TUER_HEISS[TUER_HEISS.length - 1]} trägt keine WEGE`);
            [mod, stand, geladenUm] = [neu, sig, Date.now()];
            ladungen++;
            return mod;
        } catch (e) {
            TUER_HEISS.forEach((d, i) => (vorher[i] ? (require.cache[abs(d)] = vorher[i]) : delete require.cache[abs(d)]));
            throw new Error(`die Wege der Tür laden nicht (${String((e && e.message) || e).split("\n")[0]}) — die vorige Fassung bleibt${mod ? "" : " (keine)"}`); // prettier-ignore
        }
    };
    // das Bild der Wege (für `/status` und jede Antwort eines Wegs): welche, seit wann, wie oft geladen, wessen Text fremd lebt
    const bild = () => ({ wege: mod ? Object.keys(mod.WEGE) : [], geladenUm: geladenUm && new Date(geladenUm).toISOString(), ladungen, fremd: [...fremd].map(([d, f]) => ({ datei: d, sha: f.sha, autor: f.autor, baum: f.baum, seitS: Math.round((Date.now() - f.seit) / 1000) })) }); // prettier-ignore
    // DER TAUSCH EINES WEGS (`tausch scripts/lib/tuer-wege.cjs --aus <baum>`): die Texte leben ab jetzt, geladen im selben Ruf — bricht
    // das Laden, fällt der Tausch und die Texte davor bleiben; `zurueck` nimmt die Texte der Platte zurück
    const tausche = (texte, { autor, baum, zurueck }) => {
        const dateien = Object.keys(texte || {});
        const fremdIn = dateien.filter((d) => !TUER_HEISS.includes(d));
        if (!dateien.length || fremdIn.length) return { fehler: `tausch der Tür: ${fremdIn.length ? `${fremdIn.join(", ")} ist kein Weg der Tür (${TUER_HEISS.join(", ")})` : "keine Datei"}` }; // prettier-ignore
        const alt = new Map(fremd);
        for (const d of dateien) zurueck ? fremd.delete(d) : fremd.set(d, { text: String(texte[d]), sha: tuerHeissSha(texte[d]), autor, baum, seit: Date.now() }); // prettier-ignore
        try {
            const m = laden();
            // die Tür wählt ihren Nächsten aus dieser Fassung (`gliedWahl`, A48): ein Text ohne Pacht fällt, die vorige Fassung bleibt
            if (typeof m.gliedWahl !== "function" || typeof m.gliedNach !== "function") throw new Error("der Text trägt die Pacht der Tür nicht (gliedWahl, gliedNach — A48)"); // prettier-ignore
            return { tuer: true, zurueck: !!zurueck, wege: Object.keys(m.WEGE), bauten: dateien.map((d) => ({ datei: d, sha: fremd.has(d) ? fremd.get(d).sha : "platte" })), ...bild() }; // prettier-ignore
        } catch (e) {
            fremd.clear();
            for (const [d, f] of alt) fremd.set(d, f);
            return { fehler: `tausch der Tür: ${e.message}` };
        }
    };
    // DAS BUCH REIST MIT DER TÜR (platz8 15.12., A134; Koordinator 06:45: „ein Tausch gehört der Welt, nicht dem Prozess der Tür“): die
    // Übergabe trägt jeden lebenden Text (Datei, Text, Blob, Autor, Baum, seit) zum Nachfolger, der ihn im ersten Ruf wieder lädt; was
    // die Platte des Nachfolgers schon trägt, fällt in `laden` als gelandet. Ein Buch, das nicht lädt, bleibt beim Namen draußen
    const buch = () => [...fremd].map(([datei, f]) => ({ datei, ...f }));
    const nimm = (liste) => {
        const alt = new Map(fremd);
        for (const f of liste || []) if (f && TUER_HEISS.includes(f.datei) && typeof f.text === "string") fremd.set(f.datei, { text: f.text, sha: tuerHeissSha(f.text), autor: f.autor, baum: f.baum, seit: Number(f.seit) || Date.now() }); // prettier-ignore
        try {
            laden();
            return `DAS BUCH DER WEGE REISTE: ${(liste || []).length} Text${(liste || []).length === 1 ? "" : "e"} kamen, ${fremd.size} leb${fremd.size === 1 ? "t" : "en"} (${[...fremd].map(([d, f]) => `${path.basename(d)} ${f.autor || "?"}`).join(", ") || "alle gelandet"})`; // prettier-ignore
        } catch (e) {
            fremd.clear();
            for (const [d, f] of alt) fremd.set(d, f);
            return `DAS BUCH DER WEGE REISTE NICHT: ${e.message} — die Wege der Platte gelten`;
        }
    };
    return { wege: () => laden().WEGE, modul: () => laden(), tausche, bild, signatur, buch, nimm };
}
WERKBANK_NAMEN.TUER_WEGE = null;
const tuerWege = () => WERKBANK_NAMEN.TUER_WEGE || (WERKBANK_NAMEN.TUER_WEGE = tuerWegeLader());
// der Selbsttest des Laders an einem Wegwerf-Baum (Millisekunden, ohne Tür): die Platte ändert sich → der neue Code antwortet im
// nächsten Ruf; ein getauschter Text lebt, ein werfender fällt und die Fassung davor bleibt; landet derselbe Text, ist er nicht mehr
// fremd; der Stempel der Übergabe bleibt bei einer Änderung der heißen Wege stehen und springt bei jeder anderen → [Fehler]
function tuerWegeSelbsttest() {
    const f = [];
    const dir = fs.mkdtempSync(path.join(require("os").tmpdir(), "tuer-wege-"));
    const lib = path.join(dir, "scripts", "lib");
    const schreib = (n, t, um) => (fs.writeFileSync(path.join(lib, n), t), um && fs.utimesSync(path.join(lib, n), um, um));
    const weg = (w) => `const F = require("./fahrt.cjs"); module.exports = { WEGE: { "/x": () => ({ v: F.v, w: ${w} }) }, gliedWahl: () => 0, gliedNach: () => null };`; // prettier-ignore
    try {
        fs.mkdirSync(lib, { recursive: true });
        fs.writeFileSync(path.join(dir, "scripts", "werkbank.cjs"), "// die Tür");
        schreib("fahrt.cjs", "module.exports = { v: 1 };");
        schreib("lebewesen.cjs", "module.exports = {};"); // jedes Buch aus TUER_HEISS liegt auf der Platte (B3d nahm lebewesen auf)
        schreib("tuer-wege.cjs", weg(1));
        schreib("anders.cjs", "module.exports = 1;");
        const L = tuerWegeLader(dir);
        const x = () => JSON.stringify(L.wege()["/x"]());
        if (x() !== '{"v":1,"w":1}') f.push(`erste Ladung: ${x()}`);
        const s0 = werkzeugStempel(dir);
        schreib("tuer-wege.cjs", weg(3), new Date(Date.now() + 5000));
        if (x() !== '{"v":1,"w":3}') f.push(`die Platte änderte den Weg, der Ruf las die alte Fassung: ${x()} (Mutante: ein Lader ohne frischen Cache)`); // prettier-ignore
        if (werkzeugStempel(dir) !== s0) f.push("der Stempel der Übergabe sprang an einem heißen Weg — die Folge übergäbe die Tür");
        schreib("anders.cjs", "module.exports = 2;");
        if (werkzeugStempel(dir) === s0) f.push("der Stempel der Übergabe blieb bei einer anderen Bibliothek stehen");
        const t = L.tausche({ "scripts/lib/tuer-wege.cjs": weg(7) }, { autor: "probe", baum: "b" });
        if (t.fehler || x() !== '{"v":1,"w":7}' || L.bild().fremd.length !== 1) f.push(`der Tausch lebt nicht: ${JSON.stringify(t).slice(0, 160)} · ${x()}`);
        const kaputt = L.tausche({ "scripts/lib/tuer-wege.cjs": "module.exports = {" }, { autor: "probe" });
        if (!kaputt.fehler || x() !== '{"v":1,"w":7}') f.push(`ein werfender Tausch: ${JSON.stringify(kaputt).slice(0, 120)} · ${x()}`);
        if (!L.tausche({ "scripts/werkbank.cjs": "x" }, { autor: "probe" }).fehler) f.push("die Tür nahm ein Buch, das kein heißer Weg ist");
        schreib("tuer-wege.cjs", weg(7), new Date(Date.now() + 9000)); // die Landung desselben Texts
        if (x() !== '{"v":1,"w":7}' || L.bild().fremd.length) f.push(`die Landung desselben Texts blieb fremd: ${JSON.stringify(L.bild().fremd)}`);
        L.tausche({ "scripts/lib/fahrt.cjs": "module.exports = { v: 2 };" }, { autor: "probe" });
        if (x() !== '{"v":2,"w":7}') f.push(`ein getauschtes Buch, das der Weg liest, kam nicht an: ${x()}`);
        // die Übergabe (A134): der Nachfolger nimmt das Buch und antwortet mit dem lebenden Text; die Mutante ohne Buch fällt auf die Platte
        const buch = L.buch();
        const nach = tuerWegeLader(dir);
        const wort = nach.nimm(JSON.parse(JSON.stringify(buch)));
        if (JSON.stringify(nach.wege()["/x"]()) !== '{"v":2,"w":7}' || nach.bild().fremd[0].autor !== "probe" || !/REISTE: 1 Text kamen, 1 lebt/.test(wort)) f.push(`das Buch der Wege reiste nicht: ${wort} · ${JSON.stringify(nach.wege()["/x"]())}`); // prettier-ignore
        if (JSON.stringify(tuerWegeLader(dir).wege()["/x"]()) === '{"v":2,"w":7}') f.push("die Mutante ohne Buch trug den Tausch — der Fall misst nichts");
        // die Zeile des Falls: der Wurf, nie das Rauschen der Antwort (die Mutante „letzte drei Zeilen“ trüge FREMD LEBT)
        const fz = uebergabeFehlerZeile("\n❌ die Tür :4851 blieb 120 s belegt (Akt 7)\nFREMD LEBT an :4851\nTÜR-CODE ÄLTER (3 Dateien)", "");
        if (!/blieb 120 s belegt/.test(fz) || /FREMD LEBT/.test(fz)) f.push(`die Zeile des Falls trug das Rauschen: ${fz}`);
        if (uebergabeFehlerZeile("", "") !== "(ohne Ausgabe)") f.push("die Zeile des Falls ohne Ausgabe blieb leer");
        x(); // der Lader davor lädt seine Fassung wieder in den Cache
        L.tausche({ "scripts/lib/fahrt.cjs": null }, { autor: "probe", zurueck: true });
        if (x() !== '{"v":1,"w":7}') f.push(`zurück: ${x()}`);
    } catch (e) {
        f.push(`der Lader warf: ${e.message}`);
    } finally {
        for (const n of ["fahrt.cjs", "lebewesen.cjs", "tuer-wege.cjs"]) delete require.cache[path.join(lib, n)];
        fs.rmSync(dir, { recursive: true, force: true });
    }
    return f;
}
// DER BERICHT EINES TOTEN KINDS (fluss 23): die Folge und die Tür schalten beim Start den Bericht des tödlichen Fehlers ein
// (`process.report.reportOnFatalError`, Node schreibt ihn mit nativem und JS-Stapel, nodejs.org/api/report.html); `berichtVon(pid)`
// nennt ihn, sonst „kein Bericht“ (der Abbruch kam ohne tödlichen Fehler von Node — ein nativer Schnellabbruch)
const BERICHTE = () => ablage("berichte");
function berichtEin() {
    try {
        fs.mkdirSync(BERICHTE(), { recursive: true });
        process.report.directory = BERICHTE();
        process.report.reportOnFatalError = true;
    } catch (e) {
        console.error(`[bericht] der Bericht des tödlichen Fehlers ist aus — ${(e && e.message) || e}`);
    }
}
// DER TOTENSCHEIN DER FOLGE (fluss 23; Meister 5.12. 16:51, 20:16, 20:26: „STARB: Ausgang 3221226505“ ohne eine Zeile davor, der Hüter
// lief mit dem Code seines Starts und sah die Ausgabe seines Kinds nie): das Kind schreibt seine letzte Zeile und die letzten drei
// seiner Fehlerausgabe in `folge-<Port>-letzte.json`; ein Ende durch Node (Exit, auch FOLGE_NEU) setzt `sauber`. Die nächste Folge liest
// den Schein beim Start: starb die vorige unsauber, steht sie beim Namen — letzte Zeile, Fehlerausgabe, Bericht — im Folge-Log
// DER SCHEIN DER TÜR (takt 10; Koordinator 6.12.: die Tür starb ≈ 15:24 im Tausch OHNE Bericht — `/akt` leer, kein Satz, kein Täter —,
// die Folge starb dreimal an ECONNREFUSED, der Koordinator startete beide 15:29 von Hand; die neue Tür kannte keinen IPERKA-Stand,
// keinen Autor, keine Nummer): derselbe Schein trägt bei der Tür ihren Zustand (`zustand()`: Aufruf, der haltende Akt, Nummer,
// Gedächtnis je Autor, IPERKA-Stand, Dauern, Orte) — an EINEM Ort, `tuer-<Port>-letzte.json`, geschrieben je Zeile ihres Logs. Die
// nächste Tür liest ihn beim Start (`tuerScheinLesen`), trägt das Gedächtnis weiter und nennt den Tod vorn in `/akt` (`tuerTod`).
// `name` „folge-<Port>“ oder „tuer-<Port>“ → { vor: der Schein des vorigen Prozesses, ende(grund): sauber geschrieben, danach still }
function totenschein(name, sag, zustand = null) {
    const datei = ablage(`${name}-letzte.json`);
    let vor = null;
    try {
        const v = (vor = JSON.parse(fs.readFileSync(datei, "utf8")));
        if (sag && v && v.pid !== process.pid && !v.sauber && !folgeHueterLebt(v.pid))
            sag(`die vorige ${name.startsWith("tuer") ? "Tür" : "Folge"} (Prozess ${v.pid}, seit ${v.seit}) starb ohne Ende durch Node — letzte Zeile: ${String(v.aus || "—").slice(0, 200)} · Fehlerausgabe: ${(v.err || []).join(" | ").slice(0, 400) || "—"} · ${berichtVon(v.pid)}`); // prettier-ignore
    } catch {}
    const s = { pid: process.pid, seit: new Date().toTimeString().slice(0, 8), seitMs: Date.now(), aus: "", err: [], sauber: false };
    let still = false;
    const schreib = () => {
        if (still) return;
        try {
            // ganz oder gar nicht (werkbank1; GTX 6.12. 20:11: der harte Neustart ließ Dateien halb — die Folge las keinen Schein, die Tür
            // kam „nur von Hand wieder“): erst die neue Datei, dann der Tausch des Namens
            fs.writeFileSync(datei + ".neu", JSON.stringify(zustand ? { ...s, um: Date.now(), ...zustand() } : s));
            fs.renameSync(datei + ".neu", datei);
        } catch {}
    };
    const haken = (strom, merke) => {
        const w = strom.write.bind(strom);
        strom.write = (c, ...rest) => {
            const z = String(c).split("\n").map((x) => x.trim()).filter(Boolean);
            if (z.length) z.forEach(merke), schreib();
            return w(c, ...rest);
        };
    };
    haken(process.stdout, (x) => (s.aus = x));
    haken(process.stderr, (x) => s.err.push(x) > 3 && s.err.shift());
    // das Ende durch Node trägt seinen Ausgang (ein Wurf ohne Fang endet mit 1, seine Zeilen stehen in `err`)
    process.on("exit", (code) => ((s.sauber = true), (s.code = code), schreib()));
    schreib();
    // die Übergabe (`/uebergabe`): der Schein endet sauber mit dem Grund und schweigt danach — der Nachfolger schreibt ihn ab jetzt
    return { vor, ende: (grund, mehr = {}) => (Object.assign(s, mehr, { sauber: true, code: 0, grund }), schreib(), (still = true)) };
}
// der Schein der vorigen Tür beim Start (rein bis aufs Lesen): ihr Gedächtnis, solange es jünger als TUER_SCHEIN_MS ist, und ihr Tod
// in EINEM Satz — still, wenn sie sauber mit 0 endete (Übergabe, `/stop`) → { gedaechtnis, tod: { text, um, pid } | null }
const TUER_SCHEIN_MS = 6 * 3600e3;
function tuerScheinLesen(v, jetzt, lebt = folgeHueterLebt, bericht = berichtVon) {
    if (!v || v.pid === process.pid || !Number.isFinite(v.um) || jetzt - v.um > TUER_SCHEIN_MS) return { gedaechtnis: null, tod: null };
    const gedaechtnis = { nr: v.nr || 0, je: v.je || [], schritte: v.schritte || [], dauern: v.dauern || {}, orte: v.orte || null, wiederkehr: (v.wiederkehr || []).filter((t) => jetzt - t < 600e3) }; // prettier-ignore
    if ((v.sauber && !v.code) || lebt(v.pid)) return { gedaechtnis, tod: null };
    const uhr = (t) => new Date(t).toTimeString().slice(0, 5);
    const akt = v.akt ? `im Akt ${v.akt.nr} (${v.akt.autor} · ${v.akt.was}, seit ${Math.round((v.um - v.akt.seit) / 1000)} s)` : "ohne haltenden Akt";
    const wie = v.sauber ? `mit Ausgang ${v.code}` : "ohne Ende durch Node (nativ oder von außen beendet)";
    const text = `die Tür (Prozess ${v.pid}, seit ${v.seit}) starb ${uhr(v.um)} ${wie} ${akt} — letzte Zeile: ${String(v.aus || "—").slice(0, 160)}${(v.err || []).length ? ` · Fehlerausgabe: ${v.err.join(" | ").slice(0, 300)}` : ""} · ${bericht(v.pid)}`; // prettier-ignore
    return { gedaechtnis, tod: { text, um: v.um, pid: v.pid } };
}
function berichtVon(pid) {
    try {
        const f = fs.readdirSync(BERICHTE()).filter((x) => x.includes(`.${pid}.`)).sort().pop();
        if (!f) return "kein Bericht";
        const b = JSON.parse(fs.readFileSync(path.join(BERICHTE(), f), "utf8"));
        const js = ((b.javascriptStack && b.javascriptStack.stack) || [])[0] || "";
        return `Bericht ${path.relative(root, path.join(BERICHTE(), f))}: ${(b.header && b.header.event) || "?"}${js ? ` · ${String(js).trim()}` : ""}`.slice(0, 300); // prettier-ignore
    } catch {
        return "kein Bericht";
    }
}
// DIE TOTE TÜR KOMMT VON SELBST WIEDER (takt 10; 6.12. 15:24 starb die Tür im Tausch, die Folge fiel dreimal an ECONNREFUSED, ihr Hüter
// blieb liegen, die Hand startete beide 15:29): schweigt die Tür (ECONNREFUSED) und lebt ihr Prozess nicht mehr (ihr Schein,
// `totenschein`), startet die Folge sie mit IHREM Aufruf neu (Baum, Schalter; Log `tuer-<Port>.log`) und wartet, bis sie bereit ist —
// die neue Tür liest den Schein, trägt das Gedächtnis weiter und nennt den Tod. Kein Wächter daneben: die Folge ist es, die die Tür
// braucht. Band systemd `Restart=` mit Grenze (DefaultStartLimitBurst 5 je DefaultStartLimitIntervalSec 10 s, freedesktop.org
// systemd-system.conf): hier höchstens 3 Wiederkehren je 10 min wie der Hüter der Folge — dann bleibt sie liegen und sagt es.
// → null (die Tür antwortet), sonst wirft es mit dem Grund
const TUER_WIEDERKEHR = { n: 3, fensterMs: 600e3 };
// DER SCHEIN VON VOR DEM NEUSTART (rein, werkbank1; GTX 6.12. 20:11 neu gebootet): zuletzt geschrieben, bevor das Gerät startete → sein
// Prozess lebt nicht, gleich welche Nummer heute lebt (Windows vergibt Nummern neu)
const scheinVorBoot = (v, jetzt = Date.now(), uptimeS = require("os").uptime()) => (v.um || v.seitMs || 0) < jetzt - uptimeS * 1000;
// DIE LAUFENDE ÜBERGABE IST KEIN TOD (tuer3 8.12.; Radeon 18:24: die Folge startete sich mit dem gelandeten Code neu, im selben Augenblick
// übergab sich die Tür 383164 → 384328 mit 3,3 s Lücke — die Folge las „tot (Prozess 383164)“, startete ihren Aufruf als 361208 und
// damit einen ZWEITEN Chrome mit einer ganzen Welt, zwei Fenster der Werkstatt): der Schein der abgebenden Tür endet sauber und nennt
// ihren Nachfolger (`ende(grund, { nachfolger })`, älterer Code nur im Grund „Übergabe an den Prozess N“) — lebt er, lauscht er binnen
// UEBERGABE_LUECKE_MS. (rein bis auf `lebt`) der Schein → die Nummer des lebenden Prozesses, auf den die Folge wartet, oder null
const UEBERGABE_LUECKE_MS = 60e3;
function tuerScheinLebt(v, lebt = folgeHueterLebt, jetzt = Date.now()) {
    if (!v || scheinVorBoot(v, jetzt)) return null;
    const ueber = v.sauber && !v.code && jetzt - (v.um || 0) < UEBERGABE_LUECKE_MS ? v.nachfolger || Number((/Übergabe an den Prozess (\d+)/.exec(v.grund || "") || [])[1]) || null : null; // prettier-ignore
    return [ueber, v.treppe && v.treppe.nachfolger, v.pid].find((p) => p && lebt(p)) || null;
}
async function tuerDa(sag, akt = () => rufe("/akt")) {
    // DIE FOLGE WARTET AUF IHR EREIGNIS (werk19; diag-apparat Klinge 5 stand 7.12. an jedem Nerv rot mit 2 festen Schlafen hier):
    // je 250 ms die Frage, ob der Prozess `pid` noch lebt — endet er oder vergehen `ms`, fragt die Schleife die Tür neu
    const bisEnde = async (pid, ms) => {
        for (const t = Date.now(); Date.now() - t < ms && folgeHueterLebt(pid); ) await sleep(250);
    };
    // DER HALTENDE PORT DER GEBURT (15.12., folge-4496.log 11:13 und 11:15: sechs Tode der Folge, je „read ECONNRESET nach ~10 ms“):
    // die neue Tür hält ihren Port, bis sie lauscht (`portVorWelt`, jede Verbindung fällt) — ein Reset ist eine Tür, die startet; ohne
    // lebenden Schein wartet die Folge höchstens 40 Blicke (10 s), bis die Geburt ihren Schein schreibt
    let reset = 0;
    for (let blick = 0; ; blick++) {
        const e = await akt().then(() => null, (x) => x);
        if (!e) return null;
        const geburt = /ECONNRESET/.test(String(e.message || e));
        if (!geburt && !/ECONNREFUSED/.test(String(e.message || e))) throw e;
        const datei = ablage(`tuer-${PORT}-letzte.json`);
        let v = null;
        try {
            v = JSON.parse(fs.readFileSync(datei, "utf8"));
        } catch {
            throw new Error(`die Tür :${PORT} schweigt und hinterließ keinen Schein (${path.relative(root, datei)}) — sie kommt nur von Hand wieder`);
        }
        if (!v || !v.aufruf || !v.aufruf.datei) throw new Error(`die Tür :${PORT} schweigt, ihr Schein nennt keinen Aufruf — sie kommt nur von Hand wieder`);
        // ein Schein von vor dem Start des Geräts gehört keinem lebenden Prozess — seine Nummer trägt nach dem Neustart ein Fremder
        // DIE LEBENDE TÜR HAT IHRE TREPPE (fluss 43): ihr Schein nennt ab ihrem ersten Augenblick Nummer und Frist (`treppeBild`), auf
        // Stufe 2 den Nachfolger, der eben startet — die Folge wartet, solange einer lebt und seine Frist läuft; reißt die Frist über
        // die Gnade (die Tür tat ihre Stufe nicht), endet die Folge sie samt Chrome, und die Wiederkehr unten startet sie neu
        const lebt = tuerScheinLebt(v, folgeHueterLebt, Date.now());
        if (lebt) {
            if (!(v.sauber && !v.code) && tuerFristVorbei(v, Date.now())) { // ein sauber übergebener Schein trägt die Treppe der ABGEBENDEN Tür — sie urteilt nie über den Nachfolger
                for (const p of [lebt, v.chrome].filter(Boolean)) try { process.kill(p); } catch {} // prettier-ignore
                sag(`die Tür :${PORT} (Prozess ${lebt}) lebt und kam in ihrer Frist nicht an (Frist ${v.treppe.fristS} s, Ladung seit ${Math.round((Date.now() - v.treppe.ab) / 1000)} s) — die Folge endet sie samt Chrome ${v.chrome || "—"}`); // prettier-ignore
                await bisEnde(lebt, 1000);
                continue;
            }
            if (blick % 15 === 0) sag(`die Tür :${PORT} lauscht noch nicht — ihr Prozess ${lebt} lebt (${v.treppe ? `Treppe ${v.treppe.stufe}, Frist bis ${v.treppe.bis ? new Date(v.treppe.bis).toTimeString().slice(0, 8) : "—"}` : "sie startet"}), die Folge wartet`); // prettier-ignore
            await bisEnde(lebt, 2000);
            continue;
        }
        if (geburt) {
            if (++reset > 40) throw new Error(`die Tür :${PORT} hält ihren Port seit 10 s ohne lebenden Schein (jede Verbindung fällt) — die Folge startet keine zweite daneben`); // prettier-ignore
            await sleep(250);
            continue;
        }
        const jetzt = Date.now();
        const zeiten = (v.wiederkehr || []).filter((t) => jetzt - t < TUER_WIEDERKEHR.fensterMs);
        if (zeiten.length >= TUER_WIEDERKEHR.n) throw new Error(`die Tür :${PORT} starb ${zeiten.length + 1}-mal binnen 10 min — sie bleibt liegen (zuletzt: ${String(v.aus || "—").slice(0, 160)}), die Hand ist dran`); // prettier-ignore
        v.wiederkehr = [...zeiten, jetzt];
        fs.writeFileSync(datei, JSON.stringify(v)); // die neue Tür trägt die Zahl weiter (`tuerScheinLesen`)
        const log = ablage(`tuer-${PORT}.log`);
        const ab = fs.existsSync(log) ? fs.statSync(log).size : 0;
        const argv = v.aufruf.argv.filter((x) => x !== "--uebergabe");
        // außerhalb jeder Sitzung (scripts/lib/erwachen.cjs `dienstStarten`): die Tür stirbt nie mit dem Rufer, der sie hob
        const ER = require("./erwachen.cjs");
        const kind = ER.dienstStarten({ datei: v.aufruf.datei, argv, cwd: path.resolve(path.dirname(v.aufruf.datei), ".."), env: { WERKBANK_AUTOR: "wiederkehr", ...(v.weltOrt ? { WERKBANK_LADE_ORT: JSON.stringify(v.weltOrt) } : {}) }, log }); // prettier-ignore
        const ausVon = () => (ER.lebt(kind.pid) ? null : "sein Prozess endete");
        sag(`die Tür :${PORT} ist tot (Prozess ${v.pid}, zuletzt ${new Date(v.um || jetzt).toTimeString().slice(0, 8)}) — sie kommt wieder: Prozess ${kind.pid} mit ihrem Aufruf (${argv.join(" ")}), Log ${path.relative(root, log)}`); // prettier-ignore
        for (let n = 0; ; n++, await sleep(250)) {
            const neu = fs.readFileSync(log).subarray(ab).toString("utf8");
            // nur SEIN „bereit“: das Log ist allen Starts gemein (18:24 las die Folge das „bereit“ des Übergabe-Kinds 384328 als das ihres 361208)
            if (new RegExp(`^WERKBANK bereit.* Prozess ${kind.pid}(?!\\d)`, "m").test(neu)) return sag(`die Tür :${PORT} ist wieder da nach ${Math.round((Date.now() - jetzt) / 1000)} s (Prozess ${kind.pid})`), null; // prettier-ignore
            // sie lädt so lange, wie ihre Treppe es ihr gibt (die Frist steht in ihrem Schein, gelesen je 2 s)
            const frist = n % 8 === 0 && tuerFristVorbei((() => { try { return JSON.parse(fs.readFileSync(datei, "utf8")); } catch { return null; } })(), Date.now()); // prettier-ignore
            const aus = n % 4 === 3 ? ausVon() : null;
            if (aus != null || frist) throw new Error(`die Wiederkehr der Tür :${PORT} fiel (${aus != null ? aus : "ihre Frist verstrich ohne „bereit“"}): ${neu.trim().split("\n").slice(-3).join(" | ").slice(0, 400)} · ${berichtVon(kind.pid)}`); // prettier-ignore
        }
    }
}
// DER RAUM STIRBT NIE MIT EINEM FENSTER (takt 11; Koordinator 6.12.: 18:28 starb mit seinem Fenster der Signal-Dienst der Radeon,
// Port 4313, der Raum aller drei Geräte — zehn Minuten zeigte keine Welt Kacheln oder Masterliste, niemand meldete es, die Hand hob
// ihn 18:37): die Folge des Geräts, das den Broker hält (`werkBroker` zeigt auf dieses Gerät), klopft je Takt an seinen Port; antwortet
// er nicht (ECONNREFUSED), startet sie `signaling-server.js` ihres Baums losgelöst (Log `signal-<Port>.log`), wartet auf „lauscht“
// und nennt den Tod in EINEM Satz. Dieselbe Grenze wie die Tür (`TUER_WIEDERKEHR`: 3 je 10 min, dann liegen und sagen). → null oder wirft
const raumWiederkehr = [];
async function raumDa(sag, broker = werkBroker()) {
    const m = /^wss?:\/\/([^:/]+):(\d+)/.exec(broker);
    const eigen = m && (/^(127\.0\.0\.1|localhost)$/.test(m[1]) || Object.values(require("os").networkInterfaces()).flat().some((i) => i && i.address === m[1])); // prettier-ignore
    if (!eigen) return null; // ein fremder Broker: sein Gerät hebt ihn
    const port = Number(m[2]);
    const klopf = () => new Promise((ja) => { const s = require("net").connect(port, "127.0.0.1"); const aus = (x) => (s.destroy(), ja(x)); s.once("connect", () => aus(null)); s.once("error", (e) => aus(e.code || String(e))); s.setTimeout(2000, () => aus(null)); }); // prettier-ignore
    const e = await klopf();
    if (e !== "ECONNREFUSED") return null;
    const jetzt = Date.now();
    while (raumWiederkehr.length && jetzt - raumWiederkehr[0] >= TUER_WIEDERKEHR.fensterMs) raumWiederkehr.shift();
    if (raumWiederkehr.length >= TUER_WIEDERKEHR.n) throw new Error(`der Signal-Dienst :${port} starb ${raumWiederkehr.length + 1}-mal binnen 10 min — er bleibt liegen, die Hand ist dran (kein Gerät sieht den Raum)`); // prettier-ignore
    raumWiederkehr.push(jetzt);
    const log = ablage(`signal-${port}.log`);
    fs.mkdirSync(path.dirname(log), { recursive: true });
    const ab = fs.existsSync(log) ? fs.statSync(log).size : 0;
    const ER = require("./erwachen.cjs");
    const kind = ER.dienstStarten({ datei: path.join(root, "signaling-server.js"), argv: [], cwd: root, env: { ANAZH_SIGNALING_PORT: String(port) }, log }); // prettier-ignore
    for (let n = 0; ; n++, await sleep(250)) {
        const neu = fs.readFileSync(log).subarray(ab).toString("utf8");
        const aus = n % 4 === 3 && !ER.lebt(kind.pid) ? "sein Prozess endete" : null;
        if (/lauscht auf/.test(neu)) return sag(`der Signal-Dienst :${port} war tot (kein Gerät sah den Raum: Kacheln und Masterliste leer) — er ist wieder da nach ${((Date.now() - jetzt) / 1000).toFixed(1)} s (Prozess ${kind.pid}, Log ${path.relative(root, log)})`), null; // prettier-ignore
        if (aus != null || n > 120) throw new Error(`der Signal-Dienst :${port} ist tot und kam nicht wieder (${aus != null ? aus : "30 s ohne „lauscht“"}): ${neu.trim().split("\n").slice(-2).join(" | ").slice(0, 300)}`); // prettier-ignore
    }
}
// DER WÄCHTER KOMMT WIEDER (A36, Koordinator 11.12.; der Wächter der OMEN fiel 09:51 mit der Landung A32 aus dem Raum, 60 min hob ihn
// niemand: `werkWacheWecken` weckt ihn mit der nächsten ANTWORT der Werkbank am Gerät — ein Gerät ohne Sitzung gibt keine, `erwachen` rief
// dort niemand; fünf Plätze mit Heim OMEN standen, jeder Griff über den Raum wurde abgesagt): die Folge ist der eine Dienst, der an jedem
// Gerät mit einer Welt immer läuft und Tür und Signal-Dienst schon hält (`tuerDa`, `raumDa`) — sie hält auch den Wächter. Je Takt EIN Blick
// auf das Zeichen des Geräts (eine Datei, ein Signal 0 an den Prozess — kein Ruf, kein Prozess): lebt sein Prozess nicht, hebt sie ihn aus
// dem Baum der Linie (`werkWacheWecken`, derselbe Weg wie jede Antwort), nennt es in EINEM Satz und hält dieselbe Grenze wie die Tür
// (`TUER_WIEDERKEHR`: 3 je 10 min, dann liegen und sagen). Der LEBENDE löst sich weiter selbst ab (`abgleich`) — die Folge rührt ihn nie.
// Band: Armstrong 2003 (Making reliable distributed systems in the presence of software errors, Kap. 5: der Aufseher startet das gefallene
// Kind neu, `one_for_one`, höchstens MaxR Neustarts je MaxT Sekunden — darüber gibt er auf und sagt es). → null oder wirft
const wacheWiederkehr = [];
// GESUND HEISST: ER ANTWORTET IM RAUM, NIE: SEIN PROZESS LEBT (A38; OMEN 11.12.: der Wächter lebte ohne Sockel, `wacheDa` sah `lebt(pid)` und
// hob ihn nie; sein Tod 09:51 trug keinen Grund, der Meister hörte es nach 65 min). Der Wächter schreibt im 15-s-Takt sein Herz neben das
// Zeichen (`WACHE_HERZ` {pid, um, raumUm}: raumUm nur, solange sein Sockel offen ist UND der Raum ihm seit dem Öffnen antwortete); die Folge
// liest es ohne Ruf. Nygard 2007 (Release It!, Health Check: gesund ist, wer antwortet, nicht wer läuft) — Frist 45 s = GERAET.hoertMs
// (drei Takte). Ein Herz eines anderen Prozesses (alter Code ohne Herz, die Ablösung) urteilt nie. (rein) → { gesund } | { tot|krank, grund }
const WACHE_HERZ = require("path").join(require("os").tmpdir(), "anazh-werk-wache-herz.json");
const WACHE_TOD = require("path").join(require("os").tmpdir(), "anazh-werk-wache-tod.json");
const WACHE_HOERT_MS = 45e3;
const uhrHM = (ms) => new Date(ms).toTimeString().slice(0, 5);
function wacheGesund(z, herz, lebt, jetzt, mutante = null) {
    if (!lebt(z.pid)) return { tot: true, grund: "sein Prozess endete" };
    if (mutante === "lebt = gesund" || !herz || herz.pid !== z.pid || !Number.isFinite(herz.um)) return { gesund: true };
    if (jetzt - herz.um > WACHE_HOERT_MS) return { krank: true, grund: `sein Prozess lebt, sein Takt steht seit ${uhrHM(herz.um)}` };
    const raum = Number.isFinite(herz.raumUm) ? herz.raumUm : z.seit || herz.um;
    if (jetzt - raum > WACHE_HOERT_MS) return { krank: true, grund: `sein Prozess lebt, er fehlt im Raum seit ${uhrHM(raum)}` };
    return { gesund: true };
}
// die letzte Zeile, die etwas sagt (rein): leere Zeilen, `Node.js v…` und die Rahmen `    at …` eines Stapels fallen — es bleibt der Fehler
const wacheLetzteZeile = (text) => String(text || "").split(/\r?\n/).map((l) => l.trimEnd()).filter((l) => l.trim() && !/^\s+at /.test(l) && !/^Node\.js v\d/.test(l)).slice(-1)[0] || null; // prettier-ignore
// der Todeszettel des Vorgängers (der Nachfolger trägt ihn in Stand und Antwort, eine Stunde lang) → { um, pid, grund, zeile } | null
function wacheTod(jetzt = Date.now(), datei = WACHE_TOD) {
    try {
        const t = JSON.parse(fs.readFileSync(datei, "utf8"));
        return t && Number.isFinite(t.um) && jetzt - t.um < 3600e3 ? { um: t.um, pid: t.pid, grund: String(t.grund || "").slice(0, 80), zeile: String(t.zeile || "").slice(0, 160) } : null; // prettier-ignore
    } catch {
        return null;
    }
}
// (A38) Armstrong 2003: jeder Ausgang eines Kindes erreicht den Aufseher MIT Grund — gleich WER den Wächter hebt (Folge, Wunde, Hand), der
// Tod des alten Zeichens wird am EINEN Start-Ort Geschichte; liegt sein Zettel schon (wacheDa, gleiche pid), entsteht keiner doppelt
function wacheTodGefunden(z, zettel, lebt, jetzt, zeile, mutante = null) {
    if (mutante === "Wecken stumm" || !z || !(z.pid > 0) || lebt(z.pid) || (zettel && zettel.pid === z.pid)) return null;
    return { um: jetzt, pid: z.pid, grund: "sein Prozess endete (gefunden beim Wecken)", zeile: String(zeile || "(sein Log schweigt)").slice(0, 160) }; // prettier-ignore
}
async function wacheDa(sag, o = {}) {
    const N = WERKBANK_NAMEN;
    const json = (d) => { try { return JSON.parse(fs.readFileSync(d, "utf8")); } catch { return null; } }; // prettier-ignore
    const { linie = root, zeichen = () => json(N.WERK_ZEICHEN), herz = () => json(WACHE_HERZ), lebt = require("./erwachen.cjs").lebt, wecke = (l) => N.werkWacheWecken(l), toete = (pid) => process.kill(pid), warte = () => sleep(100), letzte = (l) => { try { return wacheLetzteZeile(fs.readFileSync(path.join(l, "artifacts", "werkbank", "buch-wache.log"), "utf8").slice(-8192)); } catch { return null; } }, ablegen = (t) => fs.writeFileSync(WACHE_TOD, JSON.stringify(t)), jetzt = Date.now(), mutante = null } = o; // prettier-ignore
    const z = zeichen();
    if (!z || !(z.pid > 0)) return null; // ohne Zeichen lief hier nie ein Wächter (ein Gerät ohne Werkstatt bleibt ohne)
    const g = wacheGesund(z, herz(), lebt, jetzt, mutante);
    if (g.gesund) return null;
    while (wacheWiederkehr.length && jetzt - wacheWiederkehr[0] >= TUER_WIEDERKEHR.fensterMs) wacheWiederkehr.shift();
    if (wacheWiederkehr.length >= TUER_WIEDERKEHR.n) throw new Error(`der Wächter des Geräts starb ${wacheWiederkehr.length + 1}-mal binnen 10 min (${g.grund}) — er bleibt liegen, die Hand ist dran (kein Gerät erreicht dieses über den Raum; Log artifacts/werkbank/buch-wache.log im Baum der Linie)`); // prettier-ignore
    wacheWiederkehr.push(jetzt);
    // der Kranke geht zuerst (das Wecken rührt keinen lebenden Prozess des Zeichens, `werkWacheSichern`); seine letzte Zeile wird der Zettel
    if (g.krank) {
        try {
            toete(z.pid);
        } catch {}
        for (let n = 0; n < 30 && lebt(z.pid); n++) await warte();
        if (lebt(z.pid)) throw new Error(`der Wächter des Geräts ist krank (Prozess ${z.pid}: ${g.grund}) und endet nicht — die Hand ist dran`);
    }
    const tod = { um: jetzt, pid: z.pid, grund: g.grund, zeile: (letzte(linie) || "(sein Log schweigt)").slice(0, 160) };
    ablegen(tod);
    const r = wecke(linie);
    if (!r || !(r.pid > 0)) throw new Error(`der Wächter des Geräts ist tot (Prozess ${z.pid}: ${g.grund}, letzte Zeile „${tod.zeile}“) und kam nicht wieder: kein Baum der Linie trägt scripts/werkbank.cjs (Wunden-Blatt ohne \`linie\`, \`git config werkbank.weltbaum\` leer)`); // prettier-ignore
    return sag(`der Wächter des Geräts war ${g.krank ? "krank" : "tot"} (Prozess ${z.pid}: ${g.grund} · letzte Zeile „${tod.zeile}“) — er ist gehoben: Prozess ${r.pid} aus dem Baum ${r.baum} (Log artifacts/werkbank/buch-wache.log, der Zettel reist mit seinem Stand zum Meister)`), null; // prettier-ignore
}
// DIE ÜBERGABE STARTET AM GERÄT DER TÜR (tuer2 8.12.; `uebergabe --geraet omen` fiel an „Win32_Process.Create fiel“: `/status` reiste
// über den Raum, der Nachfolger aber startete HIER mit dem Pfad der OMEN, D:\omen\wt\offen): antwortet die Tür über den Raum (`fern`),
// ist die Übergabe EIN Befehl am Gerät der Tür (`dortBefehl` → `/befehl uebergabe` an seinen Wächter, der sie dort mit dem Code seines
// Baums fährt); ein Wächter älteren Codes weist den Weg beim Namen ab. Eine TOTE Tür (`/status` trägt `tot`) übergibt keinen Browser: sie
// startet ihren Nachfolger selbst (`/neustart`, Stufe 2 der Treppe) — der Rufer liest dessen „bereit“ in ihrem Log
async function tuerUebergeben(sag = (z) => console.log(z), { port = PORT } = {}) {
    const ruf = (weg, last) => werkbankRuf(port, weg, last);
    const s = await ruf("/status").catch((e) => ({ fehler: e.message }));
    if (s.fern) {
        const b = await dortBefehl(["uebergabe"], ruf);
        if (b.code !== 0) throw new Absage(`die Übergabe an ${s.fern.geraet} fiel dort (Ausgang ${b.code} nach ${Math.round(b.ms / 1000)} s): ${uebergabeFehlerZeile(b.err, b.aus)}`, { hilfe: "" }); // prettier-ignore
        // die Zeile der Übernahme GANZ (tuer10 9.12. 01:53: die Antwort trägt VORHER → NACHHER und ist länger als 400 Zeichen — der Schnitt
        // über die letzten drei Zeilen gab eine Zeile davor zurück, die Übergabe an der OMEN lief, der Rufer las nichts von ihr)
        const zeile = /^WERKBANK ÜBERNAHM.*$/m.exec(b.aus) || [b.aus.trim().split("\n").filter(Boolean).pop() || "(ohne Ausgabe)"];
        return `${zeile[0]} — an ${s.fern.geraet}, gefahren von dessen Wächter in ${Math.round(b.ms / 1000)} s`;
    }
    const auf = s.boot && s.boot.aufruf;
    if (auf && s.tot) {
        sag(`die Tür :${port} ist tot (${String(s.tot).slice(0, 160)}) — sie startet ihren Nachfolger mit dem Code ihres Baums selbst`);
        const t0 = Date.now();
        // (werkzeug1, A39e) DER NEUSTART AM GERÄT, DESSEN LOG DER RUFER LIEST: `/status` antwortete hier (sonst trug er `fern`), also geht
        // `/neustart` nie über den Raum (`GERAET_HIER`) — Log und Schein, die er nennt, liegen an diesem Gerät (Waldo et al. 1994: 0 fremde Pfade)
        const n0 = await werkbankRuf(port, "/neustart", {}, undefined, null, require("./welt-boot.cjs").GERAET_HIER).catch((e) => ({ fehler: e.message })); // prettier-ignore
        if (n0 && n0.fern) throw new Absage(`der Neustart der toten Tür :${port} reiste an ${n0.fern.geraet} — sein Log liegt dort, nie hier`, { hilfe: "" }); // prettier-ignore
        if (!n0 || !n0.neustart) throw new Absage(`die tote Tür :${port} nahm den Neustart nicht: ${String((n0 && n0.fehler) || JSON.stringify(n0)).slice(0, 300)}`, { hilfe: "" }); // prettier-ignore
        // gezählte Blicke à 250 ms bis „bereit“, höchstens die Frist einer Ladung ohne Gedächtnis (TREPPE.ohneMs, 600 s)
        let nach = null;
        for (let n = 0; ; n++, await sleep(250)) {
            const neu = fs.existsSync(n0.log) ? fs.readFileSync(n0.log).subarray(n0.ab).toString("utf8") : "";
            if (/^WERKBANK bereit/m.test(neu)) return `die tote Tür :${port} lebt wieder nach ${Math.round((Date.now() - t0) / 1000)} s (Nachfolger Prozess ${nach || "?"}, Log ${n0.log})`; // prettier-ignore
            if (n % 8 === 7) nach = (() => { try { return JSON.parse(fs.readFileSync(n0.schein, "utf8")).treppe.nachfolger; } catch { return nach; } })(); // prettier-ignore
            const aus = n % 8 === 7 && nach && !folgeHueterLebt(nach) ? "sein Prozess endete" : null;
            if (aus || n * 250 > TREPPE.ohneMs) throw new Absage(`der Neustart der toten Tür :${port} fiel (${aus || `${TREPPE.ohneMs / 1000} s ohne „bereit“`}): ${neu.trim().split("\n").slice(-3).join(" | ").slice(0, 400)}${nach ? ` · ${berichtVon(nach)}` : ""}`, { hilfe: "" }); // prettier-ignore
        }
    }
    // die Tür, die nicht antwortet, ist kein „Code älter als die Übergabe“ (wache1 9.12. 00:13Z: ECONNREFUSED in der Lücke eines anderen
    // Übergebers hieß „nennt keinen Aufruf“) — die Lücke einer laufenden Übergabe überbrückt `werkbankRuf` selbst (welt-boot.cjs)
    if (s.fehler && !s.boot) throw new Absage(`die Tür :${port} antwortet nicht (${String(s.fehler).slice(0, 160)}) — es gibt nichts zu übergeben; eine tote Tür hebt ihr Wecker`, { hilfe: "" }); // prettier-ignore
    if (!auf || !s.boot.abgeloest) throw new Error(`die Tür :${port} ${auf ? "trägt ihren Browser als Kind (er stürbe mit ihr)" : `nennt keinen Aufruf (${String(s.fehler || "ihr Code ist älter als die Übergabe").slice(0, 160)})`} — sie übernimmt neuen Code erst nach EINEM Neustart mit diesem`); // prettier-ignore
    // GENAU EIN ÜBERGEBER JE TÜR (tuer10, scripts/lib/tuer-uebergabe.cjs `sperreNimm`): die Sperre mit Besitzer liegt am EINEN Ort des
    // Geräts; ein zweiter Übergeber zugleich (die Folge nach ihrer Landung, ihr Nachfolger im ersten Takt, der Wächter, eine Hand) erhält
    // ein Wort statt eines zweiten Kinds. Das Kind nennt der Tür ihre Epoche (WERKBANK_UEBERGABE_VON: der Prozess aus `/status`)
    const TU = require("./tuer-uebergabe.cjs");
    const sperre = TU.sperreNimm(port, { pid: process.pid, wer: `${autorName() || "?"} (${path.basename(root)})` });
    if (!sperre.darf) throw new Absage(`die Übergabe der Tür :${port} entfällt: ${sperre.wort}`, { hilfe: "" });
    if (sperre.wort) sag(sperre.wort);
    const vorKopf = s.boot.kopf ? `Kopf ${s.boot.kopf}` : `Code ${s.boot.code || "?"}`;
    // DIE VORMERKUNG: jeder Blick pachtet die Tür 3 s (vormerkNimm) — kein neuer Akt beginnt hinter dem laufenden, bis das Kind übernahm
    const merk = (ms) => ruf("/akt", { vormerken: { ms, wer: `uebergabe ${process.pid}` } });
    try {
        const wartete = await tuerFreiAbwarten(sag, undefined, () => merk(TU.VORMERK_MS));
        const log = ablage(`tuer-${port}.log`);
        fs.mkdirSync(path.dirname(log), { recursive: true });
        const ab = fs.existsSync(log) ? fs.statSync(log).size : 0;
        const ER = require("./erwachen.cjs");
        const kind = ER.dienstStarten({ datei: auf.datei, argv: [...auf.argv.filter((x) => x !== "--uebergabe"), "--uebergabe"], cwd: path.resolve(path.dirname(auf.datei), ".."), env: { WERKBANK_AUTOR: "uebergabe", WERKBANK_UEBERGABE_VON: String(s.boot.pid || "") }, log }); // prettier-ignore
        sperre.setze(kind.pid);
        for (let n = 0; ; n++, await sleep(250)) {
            const neu = fs.readFileSync(log).subarray(ab).toString("utf8");
            const tot = n % 4 === 3 && !ER.lebt(kind.pid) ? "sein Prozess endete" : null;
            const z = /^WERKBANK ÜBERNAHM.*$/m.exec(neu);
            if (!z && n % 4 === 0) void merk(TU.VORMERK_MS).catch(() => {}); // die Pacht lebt, solange der Übergeber lebt
            const nach = z && /· Kopf .* → (\S+) \(Code (\w+)\)/.exec(z[0]);
            if (z) return `${z[0]} (Prozess ${kind.pid}, Log ${path.relative(root, log)}${wartete > 1000 ? `, wartete ${Math.round(wartete / 1000)} s auf die freie Tür` : ""}) · VORHER ${vorKopf} (Prozess ${s.boot.pid || "?"}) → NACHHER ${nach ? `Kopf ${nach[1]} (Code ${nach[2]})` : "ein Nachfolger älteren Codes (ohne Kopf)"}`; // prettier-ignore
            if (tot != null || n > 720 + TU.UEBERGABE_ALT_MS / 250) throw new Absage(`die Übergabe der Tür :${port} fiel, die Tür bleibt bei ihrem Halter (${tot != null ? tot : `${180 + TU.UEBERGABE_ALT_MS / 1000} s ohne Übernahme`}): ${neu.trim().split("\n").slice(-3).join(" | ").slice(0, 400)} · ${berichtVon(kind.pid)}`); // prettier-ignore
        }
    } finally {
        sperre.frei();
        await merk(0).catch(() => {}); // die Pacht fällt mit dem Übergeber, nie erst mit ihrer Frist
    }
}
// DIE ZEILE DES FALLS (rein; A134 15.12.: „fiel dort (Ausgang 1 nach 0 s): FREMD LEBT an :4851“ — die letzten drei Zeilen von stderr
// trugen das Rauschen der Antwort, der Grund stand davor): zuerst die Zeile des Wurfs (❌), sonst die letzten zwei Zeilen ohne Rauschen
const UEBERGABE_RAUSCHEN = /^(FREMD LEBT|TÜR-CODE ÄLTER|FERN ·|\[tür\]|GRIFF)/;
function uebergabeFehlerZeile(err, aus) {
    const zeilen = (t) => String(t || "").split("\n").map((z) => z.trim()).filter(Boolean); // prettier-ignore
    const alle = [...zeilen(err), ...zeilen(aus)];
    const wurf = alle.filter((z) => z.startsWith("❌"));
    const rein = alle.filter((z) => !UEBERGABE_RAUSCHEN.test(z));
    return ((wurf.length ? wurf : rein).slice(-2).join(" | ") || alle.slice(-2).join(" | ") || "(ohne Ausgabe)").slice(0, 400);
}
// DER WÄCHTER FÜHRT JEDEN BEFEHL DER WERKBANK AN SEINEM GERÄT AUS (tuer2 8.12., scripts/lib/wort.cjs `RAUM_RUF.befehl`; Koordinator: „der
// Raum-Weg am Wächter als Ruf, der JEDEN Werkbank-Befehl an der OMEN ausführt“): `werkbank.cjs dort --geraet <g> <befehl …>` reist als
// `/befehl { argv }` an den Wächter jenes Geräts; er startet `werkbank.cjs <argv>` aus SEINEM Baum (der Code der Linie, außerhalb jeder
// Sitzung, unter dem Namen des Rufers, an seiner Tür) und antwortet mit Ausgang, Ausgabe und Fehlern. Die Übergabe ist ein Befehl wie
// jeder (`uebergabe --geraet` → `dort … uebergabe`), das Studio über den Raum der nächste.
// die Zeile des Befehls (rein): argv des Rufers, die Tür des Wächters → { argv } | { fehler }
function wacheBefehlArgv(argv, port) {
    const R = require("./wort.cjs").RAUM_RUF;
    if (!Array.isArray(argv) || !argv.length || argv.some((x) => typeof x !== "string" || x.length > 4000)) return { fehler: "/befehl: `argv` ist eine Liste von Texten, der Befehl zuerst" }; // prettier-ignore
    if (!/^[a-z][\w-]*$/.test(argv[0])) return { fehler: `/befehl: „${argv[0].slice(0, 40)}“ ist kein Befehl der Werkbank` };
    if (R.dienste.includes(argv[0])) return { fehler: `/befehl: \`${argv[0]}\` startet einen Dienst des Geräts — das tut nur sein Wecker (\`erwachen\`), nie ein Ruf über den Raum` }; // prettier-ignore
    // das Gerät des Rufers gilt dort nicht (sonst riefe der Wächter sich selbst über den Raum); ohne `--port` die Tür des Wächters
    const ohne = argv.filter((x, i) => x !== "--geraet" && argv[i - 1] !== "--geraet");
    return { argv: ohne.includes("--port") ? ohne : [...ohne, "--port", String(port)] };
}
// DAS KIND SCHWEIGT NIE STILL (platz6, C61; FUND 4fd46908dc · 7cec16d480 · e29a92eeb3): das Gedächtnis des Gesagten (haushalt.cjs
// gesagtAnlegen) gilt nur am Rufer — das Kind des Wächters trug es unter dem Namen des Rufers an SEINEM Gerät über Läufe hinweg und
// strich Ergebnis und FEHLER eines `studio eval` als „schon gesagt“, Ausgang 1 ohne Antwort (2 von 2 gleichen Rufen); (rein) → env
const wacheKindEnv = (env, wer) => ({ ...env, WERKBANK_AUTOR: wer.autor, WERKBANK_PORT: "", WERKBANK_BAUM: String(wer.baum || ""), WERKBANK_GESAGT: "1" }); // prettier-ignore
async function wacheBefehl({ last, wer, port, sag }) {
    const z = wacheBefehlArgv(last.argv, port);
    if (z.fehler) throw new Error(z.fehler);
    const t0 = Date.now();
    // DER GAST-BAUM (tuer3, `studioFern`): ein Studio eines anderen Geräts läuft im Baum seines Machers an DIESEM Gerät — dessen Code,
    // dessen Dateien, die Welt dieses Geräts als Meister
    const gast = wacheGastArgv(z.argv);
    if (gast && gast.fehler) throw new Error(gast.fehler);
    const g = gast ? studioGastBaum(gast, last.texte || {}, last.binaer || {}) : null;
    const gastMs = Date.now() - t0;
    // (platz6, A22) der Gast-Baum trägt jeden Griff der Hand (scripts/lib/raum-halter.cjs HAND.griffe) — nur das Studio nimmt die Welt als Meister
    const studio = !!g && gast.argv[0] === "studio";
    // (platz9 A21a) DIE TÜR DES GASTS: ohne --tuer fragt der Wächter jede Studio-Tür dieses Geräts nach ihrem Baum (parallel, ≤ 600 ms) und
    // nimmt die des Gast-Baums (`tuerDesGasts`); sie reist als --tuer ins Kind, ins Blatt und in die Abnahme — EINE Tür je Ruf
    if (studio) {
        const halter = await Promise.all(Array.from({ length: STUDIO_TUEREN.bis - STUDIO_TUEREN.von + 1 }, (_, k) => STUDIO_TUEREN.von + k).map(async (tuer) => ({ tuer, baum: ((await studioAkt(tuer, 600).catch(() => null)) || {}).baum || null }))); // prettier-ignore
        if (gast.tuer === null) {
            const w = tuerDesGasts(halter, path.basename(g.pfad), gast.argv[2]);
            if (w.fehler) throw new Error(w.fehler);
            if (w.tuer !== null) Object.assign(gast, { tuer: w.tuer, argv: [...gast.argv, "--tuer", String(w.tuer)] });
        }
        const nerv = gast.argv[2] !== "reihe" && gast.argv[2] !== "oeffne" && gast.tuer !== null ? tuerFremd(halter, gast.tuer, path.basename(g.pfad)) : null; // prettier-ignore
        if (nerv) sag(nerv);
    }
    const argv = studio ? [...gast.argv, ...(gast.argv.includes("--meister") ? [] : ["--meister", String(port)])] : g ? gast.argv : z.argv;
    const datei = g ? path.join(g.pfad, "scripts", "werkbank.cjs") : WERKBANK;
    // SIEH OHNE KIND (der heiße Weg: Speichern → Bild): steht der Halter des Gast-Baums, fragt der Wächter ihn selbst — ein Kind
    // `werkbank.cjs` kostete ≈ 3 s Start, bevor der Zug überhaupt gefragt war
    const halter = studio && gast.argv[2] === "sieh" ? await studioAkt(gast.tuer, 1500) : null;
    if (halter && halter.baum === path.basename(g.pfad)) {
        const o = await werkbankRuf(gast.tuer, "/sieh", { ohneWelt: gast.argv.includes("--ohne-welt"), autor: wer.autor }, undefined, null, STUDIO_HIER).catch((e) => ({ fehler: e.message })); // prettier-ignore
        const fehlt = typeof o.fehler === "string" ? o.fehler : null;
        const aus = fehlt ? "" : studioZugZeilen(o.zug).join("\n") + (o.offen ? `\n  NOCH OFFEN nach ${Math.round(o.gewartetMs / 1000)} s: ein Zug fährt oder eine Änderung steht an — erneut \`sieh\`` : "") + (o.weltOffen ? "\n  DIE WELT URTEILT NOCH — erneut `sieh`" : "") + "\n"; // prettier-ignore
        const code = fehlt || !o.zug || (o.zug.fehler && o.zug.fehler.length) || o.offen || (o.zug.welt && o.zug.welt.rot) ? 1 : 0;
        const ms = Date.now() - t0;
        sag(`BEFEHL für ${wer.autor}: sieh am Halter :${gast.tuer} ohne Kind · ${g.zeile} · Ausgang ${code} · ${ms} ms`);
        const blatt = path.join(g.pfad, "artifacts", "werkbank", `studio-${gast.tuer}.jpg`);
        const abnahme = (!fehlt && o.zug && o.zug.abnahme) || gastZugAbnahme(g.pfad, gast.tuer); // (platz8) der Rufer bucht sie im Buch seines Baums
        return { befehl: { argv, code, ms, aus, err: fehlt ? `studio sieh: ${fehlt}\n` : "", gast: `${g.zeile} in ${gastMs} ms · sieh am Halter ohne Kind ${ms - gastMs} ms`, ...(abnahme ? { abnahme } : {}) }, ...(fs.existsSync(blatt) ? { datei: blatt } : {}) }; // prettier-ignore
    }
    // DIE FRACHT DER HAND (platz6, A22 Lauf 2, scripts/lib/raum-halter.cjs `handFracht`): was ein Griff der Hand ins Abnahme-Buch und in den
    // Blatt-Ort DIESES Geräts schreibt, reist in der Antwort zum Rufer — sonst sähen `lande` und `mappe` an seinem Gerät nichts davon
    const H = HALTER_LIB();
    const frachtVor = !studio && H.HAND.griffe.includes(argv[0]) ? H.handFrachtVor(g ? g.pfad : root) : null;
    // WERKBANK_BAUM (platz6, A22): das Kind nennt der Tür den Baum des RUFERS (`<baum>@<gerät>`, wie jeder Ruf über den Raum), nie den Gast-Baum
    const r = await new Promise((ja) => require("child_process").execFile(process.execPath, [datei, ...argv], { cwd: g ? g.pfad : root, windowsHide: true, maxBuffer: 1 << 25, env: wacheKindEnv(process.env, wer) }, (e, aus, err) => ja({ code: e ? (Number.isInteger(e.code) ? e.code : 1) : 0, aus: String(aus || ""), err: String(err || "") }))); // prettier-ignore
    const ms = Date.now() - t0;
    sag(`BEFEHL für ${wer.autor}: werkbank.cjs ${argv.join(" ").slice(0, 160)}${g ? ` · ${g.zeile}` : ""} · Ausgang ${r.code} · ${ms} ms`);
    const k = 512 * 1024; // das Ende jeder Ausgabe (der Raum trägt Stücke, die Antwort bleibt unter RAUM_RUF.dateiMax)
    // das Bild reist zurück (`rufDatei`): das Bild, das der Griff nennt (`BILD <pfad>` · `BLICK <tür> <pfad> (…)`, jeder Griff — platz6, A22),
    // sonst das Blatt der Studio-Tür (`studio-<tür>.jpg`); das ROTE Bild (`ROT-Bild <pfad>`) reist wie das grüne, sein Urteil im Beleg (A134)
    const bildZ = tuerWege().modul().griffBild(r.aus, r.err);
    const blatt = bildZ ? path.resolve(g ? g.pfad : root, bildZ.pfad) : studio ? path.join(g.pfad, "artifacts", "werkbank", `studio-${gast.tuer}.jpg`) : null;
    const abnahme = studio ? gastZugAbnahme(g.pfad, gast.tuer) : null; // (platz8) der jüngste Zug des Gast-Baums, gebucht beim Rufer
    const bildDatei = blatt && fs.existsSync(blatt) ? blatt : null;
    const fracht = frachtVor ? H.handFracht(frachtVor, { autor: wer.autor, ohne: [bildDatei] }) : null;
    return { befehl: { argv, code: r.code, ms, aus: r.aus.slice(-k), err: r.err.slice(-k), ...(g ? { gast: g.zeile } : {}), ...(abnahme ? { abnahme } : {}), ...(fracht ? { fracht } : {}) }, ...(bildDatei ? { datei: bildDatei } : {}) }; // prettier-ignore
}

Object.assign(WERKBANK_NAMEN, { TUER_UEBERGABE_WARTE_MS, LINIE_STOSS, STOSS_BLICK_MS, linieStossen, linieStossLesen, folgeSchlaf, FOLGE_LESUNG, folgeGlied, folgeLinieGelesen, folgeLandung, folgeLesungTakt, folgeGliedSelbsttest, tuerFreiAbwarten, werkzeugStempel, TUER_HEISS, tuerHeissSha, tuerWegeLader, tuerWege, tuerWegeSelbsttest, BERICHTE, berichtEin, totenschein, TUER_SCHEIN_MS, tuerScheinLesen, berichtVon, TUER_WIEDERKEHR, scheinVorBoot, UEBERGABE_LUECKE_MS, tuerScheinLebt, tuerDa, raumWiederkehr, raumDa, wacheWiederkehr, WACHE_HERZ, WACHE_TOD, wacheGesund, wacheLetzteZeile, wacheTod, wacheTodGefunden, wacheDa, tuerUebergeben, wacheBefehlArgv, wacheKindEnv, wacheBefehl }); // prettier-ignore
module.exports = { binden: () => { ({ Absage, HALTER_LIB, PORT, STUDIO_HIER, TREPPE, WERKBANK, ablage, argv, autorName, dortBefehl, folgeHueterLebt, fs, gastZugAbnahme, path, root, rufe, sleep, studioAkt, studioGastBaum, studioZugZeilen, tuerFristVorbei, wacheGastArgv, STUDIO_TUEREN, tuerDesGasts, tuerFremd, werkBroker, werkbankRuf } = WERKBANK_NAMEN); } }; // prettier-ignore
