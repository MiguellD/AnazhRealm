"use strict";
// werkbank-studio-ruhe.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): STUDIO_RUHE · STUDIO_LAST · STUDIO_POSE · STUDIO_INSTALL · STUDIO_STEHT · STUDIO_TUER
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { Absage, SKRIPTE, TEILEN_LIB, WERKBANK, fs, opt, path, root, studioDrei } = WERKBANK_NAMEN; // prettier-ignore

function teilenSelbsttestGanz() {
    const f = TEILEN_LIB().teilenSelbsttest();
    try {
        new Function("r", "T", "return (async () => {" + TEILEN_LIB().teilenCodeA() + "\n})()");
        new Function("r", "T", "return (async () => {" + TEILEN_LIB().teilenCodeA({ provoziere: true }) + "\n})()");
        new Function("r", "T", "return (async () => {" + TEILEN_LIB().teilenCodeB("anazh-werk:abc") + "\n})()");
        new Function("r", "T", "return (async () => {" + TEILEN_LIB().teilenCodeB("anazh-werk:abc", 0.5, { versatz: [0, 1.7, -6], blick: [0, -0.1, 1], drehung: 0, ort: [3, 40, -2] }) + "\n})()");
    } catch (e) {
        f.push(`der Code des Teilens lässt sich nicht lesen: ${e.message}`);
    }
    if (!require("./wort.cjs").RAUM_RUF.evalNamen.includes("werk-empfang")) f.push("werk-empfang reist nicht über den Raum");
    return f;
}

// ── DER STUDIO-GRIFF (fluss, Schöpfer 5.12.: „wieso nicht die dinge im leichten studio … und erst am schluss im gesamtsystem“ ·
// 13:53: „Studio headless, wieso nicht als slaves in der hauptwerkbank? … wieso nicht echtzeit“) ──
// `studio <name> [reihe|sieh|eval|lesen|bild|tausch|ende]`: die leichte Seite `worlds/<name>/index.html` DIESES Baums als SLAVE der
// Hauptwerkbank des Geräts — ein REITER in der Werkstatt ihrer Welt (Schöpfer 5.12. 15:24: „oben im ui ein studio tab … wie in einem
// browser mehrere tabs“; rohes CDP über `browserAnschluss`, ihre Tür aus `git config werkbank.welt`), gehalten von EINEM Halter-Prozess
// an der Studio-Tür (`--tuer`, STUDIO_TUEREN 4470–4489). Kein eigener Browser, kein Fenster neben der Welt (bis 5.12. eines je Studio); verdeckt
// zeichnet der Rahmen nur im Zug, vorn ruht die Welt (stamm/werkstatt-hud.js `_werkstattStand`); der Halter fasst NUR seinen Reiter an
// und schließt beim Ende nur ihn. Das Studio prüft das Werk (Gestalt, Maß, Gesetz), die Welt prüft das Bild (DENKWEISE Satz 3).
// ECHTZEIT: der Halter kennt jede Datei, die die Seite las (Pfad und Stand), prüft sie im Takt STUDIO_TAKT_MS und fährt, sobald eine
// sich änderte und der Baum STUDIO_STILL_MS ruht, EINEN Zug (`studioTakt`): laden → LAST → `--nach` → die Sichten (STUDIO_POSE) →
// `--mass` → der Bogen Vorher (erster Zug der Reihe) · Nachher · Referenz mit der Zeile, auf der festen Adresse `studio-<tür>.jpg`.
// Der Macher: einmal `reihe`, dann Edit → `sieh` → Bild lesen. Profis: webpack `watchOptions.aggregateTimeout` (Vorgabe 20 ms, Beispiel
// 600 ms: Änderungen einer Ruhe = EIN Bau) · Flutter Hot Reload, Edit → Bild 978 ms (Beispiel der Doku) · Unity „Prefab Mode in isolation“.
// (platz6, A21a; Koordinator 10.12.: „`studio sieh` ohne `--tuer` tauscht an einer fremden Tür“) ohne `--tuer` die Tür DIESES Baums: das
// jüngste Protokoll seines Halters (`artifacts/werkbank/studio-<tür>.log`, der Halter schreibt es im Baum) — bis hier fiel jeder Griff
// ohne Tür auf 4470, wo der Halter eines anderen Macherbaums stand; ein Baum ohne Protokoll nimmt 4470 (die Absage des fremden Baums greift)
const tuerDesBaums = () => {
    try {
        const d = path.join(root, "artifacts", "werkbank");
        const l = fs.readdirSync(d).filter((x) => /^studio-447\d\.log$/.test(x)).map((x) => ({ t: Number(x.slice(7, 11)), m: fs.statSync(path.join(d, x)).mtimeMs })); // prettier-ignore
        return l.length ? l.sort((a, b) => b.m - a.m)[0].t : null;
    } catch {
        return null;
    }
};
const STUDIO_TUER = Number(opt("--tuer", process.env.WERKBANK_STUDIO_TUER || tuerDesBaums() || 4470));
// DER HERZSCHLAG EINES MACHERS (fluss 24): 10 min ohne Laut, und er lebt nicht — der Wächter führt ihn nicht mehr als Arbeiter
// (`werkArbeiterEnde`), sein Halter schließt den Reiter. Band: Slack „away“ nach 10 min ohne Regung (Slack Developer Docs)
const HERZ_MS = 10 * 60000;
const STUDIO_RUHE_MS = HERZ_MS; // ohne Ruf und ohne Zug schließt der Halter nach HERZ_MS selbst sein Fenster (bis 5.12.: 30 min) — kein verwaistes
const STUDIO_TAKT_MS = 250; // der Blick auf die gelesenen Dateien
const STUDIO_STILL_MS = 150; // so lange ruht der Baum, bevor ein Zug fährt (alle Dateien einer Änderung = EIN Zug)
const STUDIO_LUECKE_MS = 1500; // so lange ruht eine gelesene Datei, die fehlt oder leer ist (`studioTakt`, die Lücke eines Checkouts)
const STUDIO_BILDTAKT_MS = 2000; // ein Bild-Takt der Seite (requestAnimationFrame) kommt binnen 2 s, sonst zeichnet der Rahmen nicht (studio1 6.12.)
const STUDIO_SCHEIBE = 1 << 21; // Zeichen je Scheibe eines großen Bilds aus der Seite (`grossHolen`): 2 MiB, weit unter dem Riss bei ≈ 8 MB
const STUDIO_LEER_SPANNE = 3;// hellstes − dunkelstes Pixel ≤ 3 auf 64 × 36: eine Fläche ohne Werk, kein Bild
const INHALT_SCHATTEN_PP = 10; // werk19: so viele Prozent-Punkte darf die dunkle Fläche (Luma < 48 auf 64 × 36) gegen den ersten Zug der Reihe wandern, dann ist der Inhalt ROT
// DIE WELT STEHT, BEVOR DER RAHMEN LÄDT (studio1 6.12.; Schöpfer: „die lokale welt der geräte startet zwischen ihrer arbeit neu und die
// verbindung zum studiomacher wird nicht reaktiviert“): die Meister-Welt lud an einem Tag 30-mal neu, je 65–70 s bis zu ihrem ersten
// Weltbild (`state._weltbildDa`, der EINE Schreiber `_weltbildSteht`) und danach im Nachlauf ohne Bild-Budget (`state._nachlauf`) —
// ein Rahmen desselben Ursprungs, der dann lädt, teilt den Haupt-Faden mit ihr (koerperstudio: 98 s Laden, ROT „die Brücke rief
// nicht“). Seit takt 11 lädt der Rahmen in seinem EIGENEN Prozess (`ORT`, ein Rahmen fremder Site): Zug und Wiederkehr warten nur,
// bis die SEITE der Welt ihre Werkstatt trägt (der Platz des Reiters), nie auf ihr Weltbild — höchstens STUDIO_WELT_MS
const STUDIO_WELT_MS = 180000;
// DAS LEBEN DES SLAVES (studio1 6.12.; Band: der Vite-Client pingt nach dem Riss alle 1000 ms, puppeteer endet jede Frage nach
// `protocolTimeout`): nach einem Riss sucht der Halter die Welt-Seite im Takt STUDIO_WIEDER_TAKT_MS höchstens STUDIO_WIEDER_MS lang
// (die Heilung der Meister-Welt „Browser und Seite neu“ steht in 4–10 s); sein Aufräumen beim Schluss hat STUDIO_SCHLUSS_MS; der
// Rufer wird laut, sobald die Tür des Halters STUDIO_STUMM_MS nicht antwortet oder EIN Glied der Kette länger als STUDIO_GLIED_MS läuft
const STUDIO_WIEDER_TAKT_MS = 1000;
const STUDIO_WIEDER_MS = 90000;
const STUDIO_SCHLUSS_MS = 3000;
const STUDIO_STUMM_MS = 10000;
const STUDIO_GLIED_MS = 300000;
const RB_LIB = () => require("./referenz-bogen.cjs"); // der Referenz-Bogen (werk17): Einpassen, vier Werte, benannte Maße
const FAHRT_LIB = () => require("./fahrt.cjs"); // die Fahrt (fahrt1): Achse → Schritte → Maß → Sprung, für Studio und Welt
// DAS GEDÄCHTNIS DER SICHT (werk30): je Referenz die Sicht, in die EINPASSEN das Werk stellte — EINMAL gesucht, von jeder späteren
// Reihe jedes Baums am Gerät gelesen (Schlüssel `sichtSchluessel`: Inhalt der Referenz × Rahmen × Art × Preset × Stand des Suchers);
// wegwerfbar, nie falsch: ein anderer Schlüssel sucht neu, `reihe --sicht-neu` sucht und überschreibt
const STUDIO_SICHT_DATEI = path.join(require("os").homedir(), ".anazh-werk-sicht.json");
function studioSichtGedaechtnis(schluessel, neu, datei = STUDIO_SICHT_DATEI) {
    let m = {};
    try {
        m = JSON.parse(fs.readFileSync(datei, "utf8"));
    } catch {}
    if (neu === undefined) return m[schluessel] || null;
    m[schluessel] = neu;
    const alle = Object.keys(m).sort((a, b) => String(m[a].wann).localeCompare(String(m[b].wann)));
    for (const k of Object.keys(m)) if (!RB_LIB().sichtGilt(k)) delete m[k]; // der Eintrag eines alten Suchers fällt (werk30: der Wolf von hinten unter Stand 1)
    for (const k of alle.filter((x) => m[x]).slice(0, Math.max(0, alle.length - 400))) delete m[k];
    fs.writeFileSync(datei, JSON.stringify(m));
    return neu;
}
// die Stunde der Bühne des Studios (huelle `B.uhrIst`), 0 … 1, sonst null
const STUDIO_UHR = `(() => { const B = ((window.__studio || {}).buehnen || []).filter((b) => b && typeof b.uhrIst === "function").pop(); const u = B ? Number(B.uhrIst()) : NaN; return u >= 0 && u <= 1 ? +u.toFixed(4) : null; })()`; // prettier-ignore
const STUDIO_REISE = "anazh.huelle.reise"; // der Schlüssel des reisenden Werks der Hülle (worlds/huelle/huelle.js `REISE`)
// die Seite des Studios (nur ein Name unter worlds/ mit index.html, nie ein Pfad hinaus); `<studio>.<seite>` nennt eine weitere
// leichte Seite desselben Ordners (platz5, A147: `huelle.skelett` = worlds/huelle/skelett.html, das Skelett-Studio der Hülle)
function studioSeite(name, wurzel = root) {
    const alle = () => fs.readdirSync(path.join(wurzel, "worlds")).filter((n) => fs.existsSync(path.join(wurzel, "worlds", n, "index.html")));
    const m = /^([\w-]+)(?:\.([\w-]+))?$/.exec(String(name || ""));
    const datei = m && (m[2] ? m[2] + ".html" : "index.html");
    if (!m || !fs.existsSync(path.join(wurzel, "worlds", m[1], datei)))
        throw new Absage(`studio: „${name || ""}“ ist kein Studio dieses Baums — gemeint: \`studio ${WERKBANK_NAMEN.studioNaechstes(String((m && m[1]) || name || ""), alle())}\` (alle: ${alle().join(" · ")})`, { hilfe: "" }); // prettier-ignore
    return `worlds/${m[1]}/${datei}`;
}
// die Dateien, die sich seit dem Lesen der Seite änderten (gelesen: Datei → Stand beim Lesen, `null` = fehlte beim Lesen; eine
// verschwundene zählt, eine fehlende erst, wenn sie entsteht); `mitStand` hängt Stand UND Größe an („a.js@123#4096“, der Abdruck des
// Takts) — ein `git checkout`, das die Datei erst kürzt und dann schreibt, gab zwei Züge (Fund werk 2, 5.12.: der erste las sie halb
// geschrieben); die Ruhe fährt erst, wenn Größe und Stand zweimal nacheinander gleich stehen (`studioTakt`)
function studioGeaendert(gelesen, stand = (d) => fs.statSync(d).mtimeMs, mitStand = false, groesse = (d) => fs.statSync(d).size) {
    const ab = [];
    for (const [d, t] of gelesen) {
        let s = "weg";
        try {
            s = stand(d);
        } catch {}
        if (t === null ? s === "weg" : s !== "weg" && !(s > t)) continue;
        const r = path.relative(root, d).replace(/\\/g, "/");
        let g = "weg";
        if (mitStand && s !== "weg")
            try {
                g = groesse(d);
            } catch {}
        ab.push(mitStand ? `${r}@${s}#${g}` : r);
    }
    return ab;
}
// EIN SPEICHERN IST EIN EREIGNIS (speichern1 9.12.; Wort des Schöpfers über A3: „Ein Speichern ist ein Ereignis“): nach seinem Zug gilt
// der Stand jeder Datei des Abdrucks (`studioGeaendert(…, true)`: „a.js@123#4096“) als gelesen, wie der Zug auch endete — bis hier galt
// eine Datei erst als gelesen, wenn die Seite sie holte; ein Zug, dessen Tausch brach (das alte Buch bleibt, die Seite holt nichts),
// fuhr darum alle STUDIO_STILL_MS mit DEMSELBEN Speichern neu (Radeon 9.12.: 718 Züge „STAMM-TAUSCH … kein tauschbares Buch der
// Seite“, Speichern → Bild 25,6 · 53,4 · 81,8 · 112,6 · 142,8 s an einem Kommentar). Der Bruch steht EINMAL im Zug, das nächste
// Speichern fährt den nächsten. `mutante` „ohne Ereignis“: der alte Weg (der Selbsttest fällt an ihr) → die gesetzten Pfade
function studioGelesenNach(gelesen, ab, wurzel = root, mutante = null) {
    const gesetzt = [];
    if (mutante === "ohne Ereignis") return gesetzt;
    for (const x of ab || []) {
        const m = /^(.*)@([^@#]+)(?:#[^@]*)?$/.exec(String(x));
        if (!m) continue;
        const fp = path.join(wurzel, m[1]);
        if (!gelesen.has(fp)) continue;
        const s = m[2] === "weg" ? null : Number(m[2]);
        if (s !== null && !Number.isFinite(s)) continue;
        const alt = gelesen.get(fp);
        gelesen.set(fp, s === null || alt === null ? s : Math.max(alt, s));
        gesetzt.push(m[1]);
    }
    return gesetzt;
}
// DER ZUG IST GANZ ODER ROT (platz5 A41; Haerder & Reuter 1983: Atomarität — 0 halbe Zustände): `gewollt` = die Bücher des Zugs, `t` = die
// Antwort der Hülle (`getauscht` · `kalt` · `fehler`). Bis hier hieß jeder Zug mit EINEM getauschten Buch „tausch“ samt ALLEN gewollten —
// brach der Stamm am ersten Buch (huelle `stammTausch`), stand das zweite alt und das Bild auch, ohne Rot. Rein: die gewollten, die die
// Hülle nicht getauscht nennt, mit dem ersten Grund, den sie nannte; ein kalter Zug lädt die Seite (alle neu) — dort nichts
function studioZugGanz(gewollt, t) {
    if (!t || (t.kalt && t.kalt.length)) return [];
    const da = new Set((t.getauscht || []).map((x) => String((x && x.datei) || x)));
    const grund = (t.fehler || [])[0] || "die Hülle nannte es nicht getauscht";
    return (gewollt || []).filter((d) => !da.has(String(d))).map((datei) => ({ datei: String(datei), grund }));
}
// DER WEG EINES ZUGS, DER NICHT LUD (rein; platz5 A41, W3C WebGPU 2024 §22: ein ungültiges Programm macht 1 von 1 Befehlspuffer
// ungültig): „tausch“ hieß bis hier auch der Zug, dessen Stoff erst im Bild warf — die Seite stand schwarz, der Zug grün. Die Hülle
// nennt den Wurf als „FEHLER STOFF“ (huelle `B.bild`): der Weg heißt `stoff` — getauscht, aber das Bild hält die letzte gute Fassung
function studioZugWeg(t) {
    const fehler = (t && t.fehler) || [];
    if (!(t && t.getauscht && t.getauscht.length)) return fehler.length ? "brach" : "steht";
    return fehler.some((f) => /^FEHLER STOFF/.test(String(f))) ? "stoff" : "tausch";
}
// DER GEBROCHENE TAUSCH LÄDT DAS STUDIO (rein; platz1 A52, Vite HMR 2024: ein Update, das kein Modul annimmt, endet im vollen Neu-Laden —
// nie im stehenden Alt-Bild): `brach` hieß bis hier der Zug ohne Bild (gelaende :4475 11.12., boden.js — 0 von 2 Zügen mit Bild). Rein:
// tauschte die Hülle nichts und nannte einen Fehler, wird jede gewollte Datei kalt mit dem Grund — der Halter lädt die STUDIO-Seite neu
function studioBruchKalt(gewollt, t) {
    if (!t || (t.kalt && t.kalt.length) || (t.getauscht && t.getauscht.length) || !(t.fehler && t.fehler.length)) return [];
    const grund = `der Tausch brach — ${String(t.fehler[0]).split("\n")[0]}`;
    const d = (gewollt || []).map(String);
    return (d.length ? d : ["-"]).map((datei) => ({ datei, grund }));
}
// DER TAKT DER ECHTZEIT (rein): `abdruck` = die geänderten Dateien mit Stand (leer = nichts geändert). Ein Zug fährt erst, wenn der
// Abdruck seit `still` ms gleich blieb — ein Macher, der drei Dateien speichert, bekommt EINEN Zug, nicht drei halbe
// DIE LÜCKE (abgenommen 5.12., `git checkout -- koerper-core.js`: Zug 18 lud die Seite, als das Buch fehlte — `__koerperCore` undefiniert —,
// Zug 19 nach ihm; Vermutung: git löscht und legt neu an, die Lücke überdauerte die Ruhe): eine gelesene Datei, die fehlt oder leer ist,
// ruht erst nach STUDIO_LUECKE_MS — ein echtes Löschen fährt danach seinen Zug, ein Neuanlegen fährt nur EINEN
function studioTakt(z, abdruck, jetzt, still = STUDIO_STILL_MS) {
    if (!abdruck) return { abdruck: "", seit: null, zug: false };
    if (abdruck !== z.abdruck) return { abdruck, seit: jetzt, zug: false };
    const ruhe = /@weg#|#0(||$)/.test(abdruck) ? Math.max(still, STUDIO_LUECKE_MS) : still;
    return { abdruck, seit: z.seit, zug: jetzt - z.seit >= ruhe };
}
// DIE SICHTEN DER REIHE (rein): „frontal=0,1.10,0.55>0,1.10,0;profil=…“ → [{ name, ort, ziel }] — Ort > Ziel in Metern
function studioSichten(text) {
    return String(text || "")
        .split(";")
        .map((t) => t.trim())
        .filter(Boolean)
        .map((t) => {
            const m = /^([\w-]+)=([^>]+)>(.+)$/.exec(t);
            if (!m) throw new Absage(`studio reihe --sichten: „${t}“ — erwartet name=x,y,z>x,y,z (Ort > Ziel in Metern)`);
            return { name: m[1], ort: studioDrei(m[2], `--sichten ${m[1]} Ort`), ziel: studioDrei(m[3], `--sichten ${m[1]} Ziel`) };
        });
}
// DIE FELDER DES KORNS (`--feld "Cv=x0,y0,x1,y1>x0,y0,x1,y1;R=…"`): je Name ein Rechteck im Werk (Vorher und Nachher) und eines in der
// Referenz, in Bruchteilen ihres Bilds (0 … 1) — der Bogen misst in beiden dasselbe (`STUDIO_KORN`) und schreibt die Zahl ins Bild
function studioFelder(text) {
    const vier = (s, wo) => {
        const v = String(s).split(",").map(Number);
        if (v.length !== 4 || v.some((x) => !(x >= 0 && x <= 1)) || !(v[2] > v[0] && v[3] > v[1])) throw new Absage(`studio reihe --feld ${wo}: „${s}“ — erwartet x0,y0,x1,y1 in 0 … 1 (x1 > x0, y1 > y0)`); // prettier-ignore
        return v;
    };
    return String(text || "")
        .split(";")
        .map((t) => t.trim())
        .filter(Boolean)
        .map((t) => {
            const m = /^([\w-]+)=([^>]+)>(.+)$/.exec(t);
            if (!m) throw new Absage(`studio reihe --feld: „${t}“ — erwartet name=x0,y0,x1,y1>x0,y0,x1,y1 (Werk > Referenz)`);
            return { name: m[1], werk: vier(m[2], m[1] + " Werk"), ref: vier(m[3], m[1] + " Referenz") };
        });
}
// DIE ZEILE DES MASSES (rein): `mass` aus `--mass` = { name: zahl | { wert, band: [lo, hi] } }, `vor` = das Maß des Zugs davor; je
// Kennwert Wert (Δ gegen den Zug davor) [Band], ROT außerhalb des Bands → { zeile, rot }
function studioMassZeile(mass, vor) {
    if (mass == null) return { zeile: "", rot: false };
    if (typeof mass !== "object") return { zeile: `MASS ${String(mass).slice(0, 160)}`, rot: false };
    const w = (x) => (x && typeof x === "object" ? x.wert : x);
    const f = (n) => (typeof n === "number" ? String(+n.toFixed(3)) : JSON.stringify(n));
    let rot = false;
    const teile = Object.entries(mass).map(([k, x]) => {
        const v = w(x), a = vor && typeof vor === "object" ? w(vor[k]) : undefined; // prettier-ignore
        const d = typeof v === "number" && typeof a === "number" && v !== a ? ` (${v > a ? "+" : "−"}${f(Math.abs(v - a))})` : "";
        const b = x && typeof x === "object" && Array.isArray(x.band) ? x.band : null;
        const aus = !!b && !(v >= b[0] && v <= b[1]);
        if (aus) rot = true;
        return `${k} ${f(v)}${d}${b ? ` [${b[0]}…${b[1]}]${aus ? " ROT" : ""}` : ""}`;
    });
    return { zeile: `MASS ${teile.join(" · ")}${rot ? " · ROT" : ""}`, rot };
}
// ein geworfener Fehler der Seite in einer Zeile, mit Datei:Zeile (`Runtime.exceptionThrown` · `Runtime.evaluate`)
function studioCdpFehler(x) {
    if (!x) return "Fehler ohne Angabe";
    const t = (x.exception && (x.exception.description || x.exception.value)) || x.text || "Fehler";
    const ort = x.url ? ` (${x.url.replace(/^https?:\/\/[^/]+\//, "").replace(/\?.*$/, "")}:${(x.lineNumber || 0) + 1})` : "";
    return (String(t).split("\n")[0] + ort).slice(0, 300);
}
// DER HAKEN DER SEITE (vor ihrem ersten Skript, ohne eine Zeile im Studio): die Brücke der Hülle (`AnazhHuelle.bruecke(opt)`) und jede
// Bühne (`AnazhHuelle.buehne`) merken sich — so spricht der Griff dieselben Wörter wie die Welt durchs Tor (`opt.wort`), liest das Werk
// (`opt.werk`), seine Kamera (`opt.panorama`) und wartet, bis das Licht der Bühne steht (`B.steht`)
function STUDIO_INSTALL() {
    const S = (window.__studio = { bruecke: null, buehnen: [] });
    let H;
    Object.defineProperty(window, "AnazhHuelle", {
        configurable: true,
        enumerable: true,
        get: () => H,
        set(v) {
            if (v && typeof v.bruecke === "function" && !v.bruecke.__studio) {
                const b = v.bruecke;
                v.bruecke = Object.assign(function (o) {
                    S.bruecke = o || {};
                    return b.apply(this, arguments);
                }, { __studio: true });
            }
            if (v && typeof v.buehne === "function" && !v.buehne.__studio) {
                const u = v.buehne;
                v.buehne = Object.assign(function () {
                    const B = u.apply(this, arguments);
                    if (B) S.buehnen.push(B);
                    return B;
                }, { __studio: true });
            }
            // das Studio der Hülle baut seine Bühne INNEN (`studio(o)` → `S.buehne`, fachwerk): sie zählt wie jede andere (studio1 6.12.:
            // ohne sie las der Abzug die Leinwand einer Bühne, die nur bei Änderung zeichnet — am OMEN und hier schwarz)
            if (v && typeof v.studio === "function" && !v.studio.__studio) {
                const u = v.studio;
                v.studio = Object.assign(function (o) {
                    // DIE TAKT-UHR DES STUDIOS (werk30): jede Bewegung der Seite läuft über `o.takt(dt, S)` — der Haken zählt ihre Uhr
                    // (`S.takt.uhr`, die Summe der dt) und hält sie auf Zuruf (`stelle(h)`: EIN Schritt dt = h − uhr, dann `ruhe` Schritte
                    // mit dt 0, bis die Federn der Pose stehen; solange `halt` steht, bekommt jeder Takt dt 0). So zeigt jeder Zug einer
                    // Reihe die Bewegung in DERSELBEN Phase (kleid2 8.12.: die Figur drehte sich zwischen Vorher und Nachher)
                    if (o && typeof o.takt === "function" && !o.takt.__studio) {
                        const takt = o.takt, U = (S.takt = { uhr: 0, halt: null, s: null }); // prettier-ignore
                        o.takt = Object.assign(function (dt, s) {
                            if (s) U.s = s;
                            const d = U.halt != null ? U.halt - U.uhr : dt;
                            U.uhr += d;
                            return takt.call(this, d, s);
                        }, { __studio: true });
                        U.stelle = (h, ruhe = 60) => {
                            U.halt = h;
                            for (let i = 0; i < ruhe; i++) o.takt(0, U.s);
                            return U.uhr;
                        };
                    }
                    const X = u.apply(this, arguments);
                    if (X && S.takt && !S.takt.s) S.takt.s = X;
                    if (X && X.buehne && !S.buehnen.includes(X.buehne)) S.buehnen.push(X.buehne);
                    return X;
                }, { __studio: true });
            }
            // DIE WAHL DER SEITE (platz3 A71): jede Sitzung (`AnazhHuelle.sitzung(opt)`) merkt ihr opt — `opt.zustand()` nennt live,
            // was die Seite gewählt hat (Garage presetId, Fachwerk Ausstattung); die Reihe findet daraus den Entwurf ihres Gegenstands
            if (v && typeof v.sitzung === "function" && !v.sitzung.__studio) {
                const u = v.sitzung;
                v.sitzung = Object.assign(function (o) {
                    (S.sitzungen = S.sitzungen || []).push(o || {});
                    return u.apply(this, arguments);
                }, { __studio: true });
            }
            H = v;
        },
    });
}
// DER STAND DES WERKS in der Seite: das Werk der Brücke, sein Maß gegen das Werk der Welt (huelle `werkMass` · `werkUrteil`) und die Pose
const STUDIO_STAND = `(async () => {
    const S = window.__studio || {}, b = S.bruecke, H = window.AnazhHuelle;
    let werk = null, mass = null, urteil = null, pose = null;
    try { werk = b && b.werk ? b.werk() : null; } catch (e) { werk = { fehler: String(e.message || e) }; }
    try { mass = H && H.werkMass ? H.werkMass() : null; urteil = mass && H.werkUrteil ? H.werkUrteil(mass) : null; } catch (e) { mass = { fehler: String(e.message || e) }; }
    try {
        const q = b && b.panorama ? await b.panorama() : null, k = q && q.kamera, T = (q && q.THREE) || window.THREE;
        if (k && T) { k.updateMatrixWorld(true); const p = k.getWorldPosition(new T.Vector3()), d = k.getWorldDirection(new T.Vector3());
            pose = { ort: p.toArray().map((v) => +v.toFixed(3)), blick: d.toArray().map((v) => +v.toFixed(3)), fov: k.fov }; }
    } catch (e) { pose = { fehler: String(e.message || e) }; }
    const sichten = [...document.querySelectorAll("[data-ansicht]")].map((k) => k.textContent.trim());
    return { bruecke: !!b, reise: !!(b && b.reise), werk, mass, urteil, pose, sichten, fenster: [innerWidth, innerHeight] };
})()`;
// DIE LAST DES WERKS (der passive Nerv der Werkstatt, Schöpfer 5.12.: „hotswaps, wir erkennen ob alles stabil bleibt, und weiter
// gehts“): nach JEDEM Laden der Seite baut der Kern, der die Art trägt (wie `werkMass`: `PARAMS_BY_KIND` + `buildInstance`), das Werk
// der Brücke in jeder Stufe seiner Art (`PORTAL_RENDER_CONFIG.lod.kindStages`) und zählt Dreiecke, Meshes und die Bauzeit (die
// kleinste aus höchstens drei Bauten in 250 ms) gegen die Zeile seines Budgets — für jedes Studio der Bühne, ohne Griff von Hand.
// Über der Zeile dünnt das Detail-Gesetz still aus: darum steht die Mesh-Zahl gegen das Laden davor
// DAS WERK DER REIHE (Fund der Abnahme werk 2, 5.12.: die Zeile las „gate kathedrale Same 1“ der Brücke, während `--nach` einen
// Menschen goss): trägt die Reihe ein `--nach`, misst die Last das Werk, das `--nach` zurückgibt ({ kind|art, preset|rezept, seed }),
// sonst `window.__g.userData.werk`; baut kein Kern die Art (oder fehlt der Same), zählt sie die gegossene Gruppe `window.__g` — und
// kennt sie kein Werk, sagt sie es laut, nie das der Brücke
// (werkzeug2) VOR `--nach`: die Seite merkt jedes Objekt ihrer Bühnen (eine WeakSet, kein Halten) und das alte window.__g — nach dem
// Ausdruck ist das Werk, was neu dazukam (`STUDIO_LAST`) → die Zahl der gemerkten Objekte
function STUDIO_NACH_VOR() {
    const S = window.__studio || {}, vor = new WeakSet(); // prettier-ignore
    let n = 0;
    const szenen = new Set([S.szene, ...(S.buehnen || []).map((B) => B && B.szene)].filter((s) => s && typeof s.traverse === "function")); // prettier-ignore
    for (const sz of szenen) sz.traverse((o) => (vor.add(o), n++));
    window.__studioNachVor = { vor, g: window.__g || null };
    window.__studioNachRoh = undefined;
    return n;
}
function STUDIO_LAST(a) {
    const S = window.__studio || {}, b = S.bruecke; // prettier-ignore
    const art = (x) => (x && typeof x === "object" && (x.kind || x.art) && (x.preset || x.rezept) ? { kind: x.kind || x.art, preset: x.preset || x.rezept, seed: Number.isInteger(x.seed) ? x.seed : null, ov: x.ov, lod: x.lod | 0 } : null); // prettier-ignore
    let w = null, von = "Brücke"; // prettier-ignore
    let G = a && a.reihe ? window.__g : null;
    if (a && a.reihe) {
        // (werkzeug2) DAS WERK IST DAS DELTA DER SZENE: was `--nach` zurückgab (ein Object3D), als window.__g NEU setzte oder NEU in eine
        // Bühne legte (`STUDIO_NACH_VOR` merkte jedes Objekt davor) — kein Studio markiert sein Werk mehr von Hand (kimm, Graben, Krater)
        const V = window.__studioNachVor, roh = window.__studioNachRoh, wa = art(a.nach); // prettier-ignore
        const tris = (g) => { let n = 0; g.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.attributes && o.geometry.attributes.position) n += ((o.isInstancedMesh ? o.count : 1) * (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count)) / 3; }); return n; }; // prettier-ignore
        let neu = null, neuVon = null, wurzeln = 0; // prettier-ignore
        if (roh && roh.isObject3D) (neu = roh), (neuVon = "--nach gab das Object3D");
        else if (V && G && G.isObject3D && G !== V.g) (neu = G), (neuVon = "window.__g neu");
        else if (V && V.vor) {
            const kand = [], szenen = new Set([S.szene, ...(S.buehnen || []).map((B) => B && B.szene)].filter((s) => s && typeof s.traverse === "function")); // prettier-ignore
            for (const sz of szenen) sz.traverse((o) => { if (!V.vor.has(o) && o.parent && V.vor.has(o.parent)) { const n = tris(o); if (n > 0) kand.push({ o, n, x: art(o.userData && o.userData.werk) }); } }); // prettier-ignore
            wurzeln = kand.length;
            // die Wurzel mit dem Werk von --nach zuerst, dann die markierte, dann die ungezeichnete mit den meisten Dreiecken (der Krater legt
            // Gruppe und Umland: die Gruppe trägt das Werk); eine Wurzel, die ein ANDERES Werk trägt, ist nie das Werk eines --nach mit Art
            const gross = (l) => l.sort((p, q) => q.n - p.n)[0];
            const k = wa ? kand.find((k) => k.x && k.x.kind === wa.kind && k.x.preset === wa.preset) || gross(kand.filter((k) => !k.x)) : gross(kand.filter((k) => k.x)) || gross(kand); // prettier-ignore
            if (k) (neu = k.o), (neuVon = `Delta der Szene (${wurzeln} neue Wurzel${wurzeln === 1 ? "" : "n"})`);
        }
        if (neu) G = window.__g = neu;
        const wg = art(G && G.userData && G.userData.werk);
        const wd = G && G === neu && !wg ? { kind: a.studio || "werk", preset: G.name || G.type || "Object3D", seed: null, lod: 0 } : null; // prettier-ignore
        w = wa || wg || wd;
        von = wa ? (neu ? `--nach · ${neuVon}` : "--nach") : neuVon || "window.__g";
        if (!w) return { werk: null, unbekannt: "Werk der Reihe unbekannt — --nach gab kein Werk { kind, preset, seed } und kein Object3D, legte nichts Neues mit Dreiecken in die Bühne, und window.__g.userData.werk fehlt" }; // prettier-ignore
    } else {
        try {
            w = art(b && b.werk ? b.werk() : null);
        } catch {}
        if (!w) return null;
    }
    const name = `${w.kind} ${w.preset} Same ${w.seed == null ? "?" : w.seed}`;
    const K = Object.keys(window)
        .filter((n) => /^__\w+Core$/.test(n))
        .map((n) => window[n])
        .filter((k) => k && k.PARAMS_BY_KIND && k.PARAMS_BY_KIND[w.kind] && typeof k.buildInstance === "function")[0];
    if (!K || w.seed == null) {
        // der Guss der Bühne: baut kein Kern die Art, legt die Bühne sie (huelle `_buehneWasser` → `boden-see`) — die gegossene
        // Gruppe mit `userData.werk` der Art von --nach IST das Werk der Reihe und wird `window.__g`, so rahmen Seite und Referenz sie
        let guss = null, buehnen = 0; // prettier-ignore
        if (a && a.reihe && (!G || typeof G.traverse !== "function")) {
            // die jüngste Bühne zuerst: ein Tausch von worlds/<studio> lässt die alte neben der neuen in `S.buehnen`
            for (const B of [...(S.buehnen || [])].reverse()) {
                buehnen += B && B.szene ? 1 : 0;
                if (guss || !B || !B.szene || typeof B.szene.traverse !== "function") continue;
                B.szene.traverse((o) => {
                    const x = !guss && o.userData && art(o.userData.werk);
                    if (x && x.kind === w.kind && x.preset === w.preset) guss = o;
                });
            }
            if (guss) G = window.__g = guss;
        }
        if (!G || typeof G.traverse !== "function") return a && a.reihe ? { werk: name, von, unbekannt: `kein Kern baut die Art ${w.kind} (buildInstance), keine Gruppe window.__g und kein Guss mit userData.werk ${w.kind} ${w.preset} in ${buehnen} Bühnen` } : null; // prettier-ignore
        if (guss) von += " · Guss der Bühne";
        const z = { stufe: w.lod, zeile: null, ms: null, buehne: true, tris: 0, meshes: 0 };
        G.traverse((o) => {
            if (!o.isMesh || !o.geometry) return;
            z.meshes += 1;
            z.tris += ((o.isInstancedMesh ? o.count : 1) * (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count)) / 3;
        });
        z.tris = Math.round(z.tris);
        return { werk: name, art: { kind: w.kind, preset: w.preset }, von, stufen: [z] };
    }
    const lod = (K.PORTAL_RENDER_CONFIG && K.PORTAL_RENDER_CONFIG.lod) || {};
    const stufen = (lod.kindStages && lod.kindStages[w.kind]) || [0];
    const zeilen = (lod.budget && lod.budget[w.kind]) || {};
    return {
        werk: name,
        art: { kind: w.kind, preset: w.preset },
        von,
        stufen: stufen.map((s) => {
            const z = { stufe: s, zeile: zeilen[s] && zeilen[s].tris ? zeilen[s].tris : null, ms: Infinity };
            // DER STEIN AUSSER DER ZEILE (E8.1): die Zeile, die `ohneVerband` nennt, zählt den Stein dieses Verbands nicht — wie der
            // Bau selbst (fachwerk buildInstance `ohneStein`), der Ausgang (phyto-core `budgetFrei`, Stoff `mat.verband`) und die
            // Kosten-Leiste der Seite (huelle „Stein frei“). Bis hier stand das Haus hier ROT, wo es nur durch seinen Backstein über
            // der Zeile lag (viktorianisch Same 3: 149 306 roh, 38 206 gegen 132 000)
            const vb = zeilen[s] && zeilen[s].ohneVerband > 0 ? zeilen[s].ohneVerband : 0;
            try {
                // das Minimum aus höchstens drei Bauten; ein Bau über 80 ms misst einmal (drei blieben sonst nicht unter ≈ 250 ms)
                for (let i = 0; i < 3 && !(i > 0 && z.ms > 80); i++) {
                    const t = performance.now(), g = K.buildInstance(w.preset, w.seed, s, w.ov); // prettier-ignore
                    z.ms = Math.min(z.ms, performance.now() - t);
                    z.tris = z.meshes = z.frei = 0;
                    g.traverse((o) => {
                        if (!o.isMesh || !o.geometry) return;
                        const n = o.isInstancedMesh ? o.count : 1;
                        z.meshes += 1;
                        const d = (n * (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count)) / 3;
                        if (vb && o.material && o.material.userData && o.material.userData.__verband === vb) z.frei += d;
                        z.tris += d;
                    });
                }
                z.tris = Math.round(z.tris);
                z.frei = Math.round(z.frei);
                z.ms = +z.ms.toFixed(1);
            } catch (e) {
                z.fehler = String(e.message || e).slice(0, 160);
                z.ms = null;
            }
            return z;
        }),
    };
}
// die Zeile der Last: je Stufe „Dreiecke von Zeile (Δ) · Meshes (Δ) · ms“, ROT über der Zeile; `vor` = das Laden davor (dasselbe Werk)
// (rein; platz9, A21a) DIE REIHE OHNE WERK VERWEIGERT: trägt die Reihe ein `--nach`, das kein Werk gab (die Last kennt keins), legt
// der Zug KEIN Bild neben die Referenz — das Bild der Bühne zeigte das Vorgabe-Werk der Brücke unter dem Namen der Reihe (platz7 Zug 59,
// C56: sechs von sechs Feldern Lagerfeuer statt Graben) → Text der Verweigerung | null
function studioOhneWerk(nach, last) {
    if (!nach || !last || last.werk || !last.unbekannt) return null;
    return `VERWEIGERT: ${last.unbekannt} — kein Bild neben die Referenz (das Bild zeigte das Werk der Brücke, nie das der Reihe); \`--nach\` gibt { kind, preset, seed } oder ein Object3D zurück, setzt window.__g oder legt sein Werk neu in die Bühne`; // prettier-ignore
}
// (rein; platz5, C51) DIE EINGEPASSTE REIHE MISST DAS WERK DES RUFERS: nennt die Wahl des Zugs kein Werk (kein `--nach`, das eines
// gab, kein `--werk`, keines der Brücke — die Fußzeile „Wahl Vorgabe“), legt der Bogen KEIN Werk in die Sicht der Referenz; sonst
// stellte er still, was die Szene gerade trägt (gelaende :4475 Zug 54: das Lagerfeuer der Bühne neben dem Moos-Foto, ΔE00 31,6
// unbelegt) → Text der Verweigerung | null
function studioEingepasstOhneWerk(wahl, neben) {
    if (!neben || !neben.length || !wahl || wahl.werk || wahl.gereicht || wahl.nach) return null;
    return "VERWEIGERT eingepasst: die Reihe nennt kein Werk (Wahl Vorgabe) — kein Bogen neben die Referenz (er zeigte, was die Szene trägt, nie das Werk der Reihe); `--nach` gibt { kind, preset, seed } zurück und legt window.__g, oder `--werk` reicht es"; // prettier-ignore
}
// (rein; platz5, C51) DAS JAHR DER REIHE: die Bühne stand im Jahr der Heimat-Welt (Dezember → Schnee auf dem Moos, L* 93,6 gegen 59,1
// des Fotos). Die Reihe steht im Jahr des Rufers (`--jahr` 0..1 oder fruehling|sommer|herbst|winter), sonst im Tag der Aufnahme ihrer
// Referenz („aufgenommen JJJJ-MM-TT“ in der INDEX-Zeile), sonst im Hochsommer. Phase 0 = Frühlingsanfang (Tag 79,5 des Jahrs, die
// Tagundnachtgleiche um den 20. März); Halling 2013, geograph 3694361, aufgenommen 2013-10-05 → Phase 0,54 → { jahr, grund }
const JAHR_WORTE = { fruehling: 0.125, sommer: 0.375, herbst: 0.625, winter: 0.875 };
// (werkzeug2, A26) die Phase ist die Jahreszeit des ORTS: planet-core `sonnenLauf(phase, ε, sued)` legt Phase 0 im Süden auf den
// Frühling des Südens (λ = 180°, die Gleiche um den 22./23. September, Tag 264,8) — Wolfe Creek 27.4. stand mit δ −13,8° statt +13,8°
function jahrAusDatum(j, m, t, breite) {
    const tag = (Date.UTC(j, m - 1, t) - Date.UTC(j, 0, 1)) / 864e5;
    return +(((((tag - (breite < 0 ? 264.8 : 79.5)) / 365.25) % 1) + 1) % 1).toFixed(4);
}
const breiteDerZeile = (z) => {
    const o = /Ort\s+(\d+(?:[.,]\d+)?)\s*°?\s*([NS])\b/.exec(String(z || ""));
    return o ? (o[2] === "S" ? -1 : 1) * Number(o[1].replace(",", ".")) : null;
};
function jahrDerReihe(wort, zeilen) {
    if (wort != null && wort !== "") {
        const w = String(wort).trim().toLowerCase();
        const n = w in JAHR_WORTE ? JAHR_WORTE[w] : Number(w.replace(",", "."));
        if (!(n >= 0 && n <= 1)) throw new Absage(`studio reihe --jahr „${wort}“ — erwartet 0..1 (0 = Frühlingsanfang) oder fruehling|sommer|herbst|winter`); // prettier-ignore
        return { jahr: n, grund: `--jahr ${w}` };
    }
    for (const z of zeilen || []) {
        const m = /aufgenommen\s+(\d{4})-(\d{2})-(\d{2})/.exec(String(z || ""));
        const b = breiteDerZeile(z);
        if (m) return { jahr: jahrAusDatum(+m[1], +m[2], +m[3], b), grund: `die Referenz, aufgenommen ${m[1]}-${m[2]}-${m[3]}${b < 0 ? " (Jahreszeit des Südens)" : ""}` }; // prettier-ignore
    }
    return { jahr: JAHR_WORTE.sommer, grund: "Vorgabe Hochsommer (weder --jahr noch ein Aufnahme-Tag der Referenz)" };
}
// (rein; platz6, C61) DIE STUNDE DER REIHE: die Bühne stand in der Stunde der Heimat-Welt (nachts → die Seite schwarz, der Spiegel misst
// Rauschen). Die Reihe steht in der Stunde des Rufers (`--uhr`, 0..1), sonst in der Uhr der Sonne ihrer Referenz (`uhrDerSonne`: die
// Höhe el der Spalte LICHT auf der Bahn der Bühne, SONNEN_UHR_CODE), sonst am Mittag; see-spiegel/001 el 42° → { uhr, grund }
function stundeDerReihe(uhr, licht, uhrDerSonne) {
    if (uhr != null && uhr !== "") {
        if (!(uhr >= 0 && uhr <= 1)) throw new Absage(`studio reihe --uhr „${uhr}“ — erwartet 0..1 oder eine Stunde 0..24`);
        return { uhr: +uhr, grund: "--uhr" };
    }
    const el = licht && Number.isFinite(licht.el) ? licht.el : null;
    if (el != null && Number.isFinite(uhrDerSonne) && uhrDerSonne >= 0 && uhrDerSonne <= 1)
        return { uhr: +uhrDerSonne.toFixed(4), grund: `die Sonne der Referenz, el ${el}°` };
    return { uhr: 0.5, grund: el == null ? "Vorgabe Mittag (weder --uhr noch eine Sonnenhöhe der Referenz)" : "Vorgabe Mittag (die Seite rechnet keine Uhr der Sonne)" }; // prettier-ignore
}
// (rein; werkzeug2, A26) DIE SONNE DER REFERENZ: eine geschätzte Pose (`unsicher`, Höhe aus dem Bild geraten) ist KEINE Sonne — das Moos
// von geograph 3694361 stand mit el 4° statt 32,3° (Cooper 1969: δ −5,9° am 5.10., Breite 51,79° N, Mittag 90 − 51,79 − 5,9). Die Sonne
// kommt aus einem sicheren LICHT der Hand, sonst aus Ort und Tag der Aufnahme („aufgenommen JJJJ-MM-TT[ HH:MM]“ · „Ort B N|S L E|W“ der
// INDEX-Zeile) über `bahnImJahr` auf der Seite, ohne Uhrzeit am wahren Mittag; fehlt beides, nennt sie den Grund → { el } | { ort } | { fehlt }
function sonneDerReferenz(licht, zeilen) {
    if (licht && Number.isFinite(licht.el) && !licht.unsicher && !licht.fehler) return { el: licht.el, grund: `LICHT der Referenz, el ${licht.el}°` }; // prettier-ignore
    const z = (zeilen || []).map((s) => String(s || "")).join(" ");
    const d = /aufgenommen\s+(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?/.exec(z);
    const o = /Ort\s+(\d+(?:[.,]\d+)?)\s*°?\s*([NS])\b(?:\s+(\d+(?:[.,]\d+)?)\s*°?\s*([EWO])\b)?/.exec(z);
    const weg = licht && Number.isFinite(licht.el) ? `die Pose ist geschätzt (el ${licht.el}°, ${licht.fehler || "unsicher"})` : "kein LICHT der Hand"; // prettier-ignore
    if (!d || !o) return { fehlt: `${weg} und ${!d ? "kein „aufgenommen JJJJ-MM-TT“" : "kein „Ort <Breite> N|S“"} in der INDEX-Zeile${/ohne Sonne:/.test(z) ? ` (${/ohne Sonne:\s*([^;"]*)/.exec(z)[1].trim()})` : ""}` }; // prettier-ignore
    const breite = (o[2] === "S" ? -1 : 1) * Number(o[1].replace(",", "."));
    const laenge = o[3] != null ? (o[4] === "W" ? -1 : 1) * Number(o[3].replace(",", ".")) : null;
    if (!(Math.abs(breite) <= 90)) return { fehlt: `Ort ${o[1]} ${o[2]} liegt außerhalb ±90°` };
    // die Uhr der Kamera ist Zonenzeit, die Bahn rechnet wahre Sonnenzeit (Meteor 002: 12:41 MST = 12:10 wahr, sonst 1,25° zu tief)
    const sz = d[4] != null && laenge != null ? sonnenZeitAusUhr(+d[1], +d[2], +d[3], +d[4] + +d[5] / 60, breite, laenge) : null; // prettier-ignore
    const uhr = sz ? sz.uhr : d[4] != null ? +((+d[4] + +d[5] / 60) / 24).toFixed(4) : null;
    const wann = uhr == null ? ", wahrer Mittag" : sz ? ` ${d[4]}:${d[5]} (UTC${sz.zone + sz.sommer >= 0 ? "+" : ""}${sz.zone + sz.sommer}, ${sz.tafel}, wahr ${String(Math.floor(uhr * 24)).padStart(2, "0")}:${String(Math.round((uhr * 24 * 60) % 60)).padStart(2, "0")})` : ` ${d[4]}:${d[5]} (Kamera-Uhr ohne Länge)`; // prettier-ignore
    const nerv = sz ? sonnenZeitNerv(+d[4] + +d[5] / 60, sz.uhr, `Ort ${breite}° ${laenge}°`) : null;
    return { ort: { breite, jahr: jahrAusDatum(+d[1], +d[2], +d[3], breite), uhr }, nerv, grund: `Ort ${breite}° und Tag ${d[1]}-${d[2]}-${d[3]}${wann} der Referenz${nerv ? ` · ${nerv}` : ""}` }; // prettier-ignore
}
// (rein; platz1 C8) DIE KAMERA DER BÜHNE ALS SICHT DER REFERENZ: nennt der Quelltext eines Entwurfs keine Kamera in Zahlen (sie steht
// erst zur Laufzeit, `camera.position.fromArray(bau.naehe.kamera)`), trägt die Bühne sie als `userData.sicht` { ort, ziel, fov } — bild.jpg
// ist das Bild DIESER Kamera; Richtung um +z und Höhe aus Ort − Ziel, Abstand und Ort 1 m = 1 m (Hartley & Zisserman 2004: 11 Freiheitsgrade,
// alle stehen in der Kamera der Seite) → die Bühne für referenz-bogen EINPASSEN (`a.buehne`, Kamera der Seite in Metern) | null
function sichtDerBuehne(si) {
    const ok = (p) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
    if (!si || !ok(si.ort) || !ok(si.ziel) || !(si.fov > 0)) return null;
    const [dx, dy, dz] = [0, 1, 2].map((i) => si.ort[i] - si.ziel[i]);
    const abstand = Math.hypot(dx, dy, dz);
    if (!(abstand > 0)) return null;
    const az = Math.round(((Math.atan2(dx, dz) * 180) / Math.PI) * 10) / 10, el = Math.round(((Math.asin(dy / abstand) * 180) / Math.PI) * 10) / 10; // prettier-ignore
    // (A246) trägt die Bühne das Licht ihres Auges (skelett `paarZeichnen`: die Sonne der EINSTELLUNG relativ zur Kamera), geht es mit
    const licht = si.licht && Number.isFinite(si.licht.az) && Number.isFinite(si.licht.el) ? { az: si.licht.az, el: si.licht.el, quelle: `Paar der ${si.quelle || "Bühne"}` } : null; // prettier-ignore
    return { az, el, fov: si.fov, abstand, ziel: si.ziel.slice(), einheit: 1, kamera: { ort: si.ort.slice(), ziel: si.ziel.slice() }, quelle: si.quelle || "Kamera der Bühne", ...(licht ? { licht } : {}) }; // prettier-ignore
}
// (rein; platz1 C8) DIE SONNE DER SEITE: ein freier Entwurf hat kein Aufnahme-Datum, er hat sein eigenes Licht — die Höhe seiner Sonne aus
// der Bühne (mit Kamera `sicht.licht`, ohne Kamera die Führung der Zahlen: DirectionalLight · SUN_DIR), sonst aus der Beleuchtungsstärke
// seines Himmels (`*_lux` der Parameter-Tafel) über die Dämmerung (klarer Himmel 0° ≈ 400 lx, −6° ≈ 3,4 lx am Ende der bürgerlichen
// Dämmerung, log-linear; darüber el = asin(E / 100 000 lx), die Sonne im Zenit) → { el, grund } | { fehlt }
function sonneDerSeite(eb, html) {
    if (!eb) return { fehlt: "kein Entwurf zur Referenz" };
    const g = eb.gegenstand || "?";
    const l = eb.sicht && eb.sicht.licht;
    if (l && Number.isFinite(l.el)) return { el: l.el, grund: `Sonne aus der Bühne des Entwurfs ${g}, el ${l.el}°` };
    // (A246) die Sonne der EINSTELLUNG in Zahlen (freier-entwurf.md: `sonne` die Richtung zur Sonne) — dieselbe, die das Paar trägt
    const se = /\bEINSTELLUNG\s*=\s*\{[\s\S]{0,800}?\bsonne\s*:\s*\[\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\]/.exec(String(html || "")); // prettier-ignore
    const sv = se ? [+se[1], +se[2], +se[3]] : null;
    if (sv && sv.every(Number.isFinite) && Math.hypot(...sv) > 0) {
        const el = Math.round(((Math.asin(sv[1] / Math.hypot(...sv)) * 180) / Math.PI) * 10) / 10;
        return { el, grund: `Sonne aus der EINSTELLUNG der Seite ${g}, el ${String(el).replace(".", ",")}°` };
    }
    const s = eb.zahlen && eb.zahlen.sonne;
    if (s && Number.isFinite(s.hoehe)) return { el: s.hoehe, grund: `Sonne aus dem Licht der Seite ${g} (${(eb.zahlen && eb.zahlen.fuehrung) || "Richtung der Sonne"}), el ${s.hoehe}°` }; // prettier-ignore
    // die Höhe der Sonne als Regler der Seite (felswand `sunEl: 12`, fremde-atmosphaeren `['sonneHoehe', 0, 90, '…', 2.4]`)
    const H = "(?:sunEl|sun_el|sonneHoehe|sonnenHoehe|sonne_hoehe)";
    const r = new RegExp(`\\[\\s*['"]${H}['"]\\s*,\\s*[-\\d.]+\\s*,\\s*[-\\d.]+\\s*,\\s*(?:'[^']*'|"[^"]*")\\s*,\\s*(-?[\\d.]+)`).exec(String(html || "")) || new RegExp(`\\b${H}\\s*:\\s*(-?[\\d.]+)`).exec(String(html || "")); // prettier-ignore
    if (r && Number.isFinite(+r[1])) return { el: +r[1], grund: `Sonne aus dem Regler der Seite ${g}, el ${String(+r[1]).replace(".", ",")}°` }; // prettier-ignore
    const m = /\b\w*_lux\b[^}]*?\bwert\s*:\s*([\d.]+)/.exec(String(html || ""));
    const E = m ? +m[1] : NaN;
    if (E > 0) {
        const el = Math.round((E <= 400 ? Math.max(-18, (-6 * Math.log10(400 / E)) / Math.log10(400 / 3.4)) : (Math.asin(Math.min(1, E / 100000)) * 180) / Math.PI) * 10) / 10; // prettier-ignore
        return { el, grund: `Himmel der Seite ${g} ${String(E).replace(".", ",")} lx → Sonne el ${String(el).replace(".", ",")}° (Dämmerung: 400 lx bei 0°, 3,4 lx bei −6°)` }; // prettier-ignore
    }
    return { fehlt: `die Seite ${g} trägt weder eine Sonne (DirectionalLight, SUN_DIR) noch eine Beleuchtungsstärke des Himmels (*_lux)` }; // prettier-ignore
}
// (rein; werkzeug2, A26) DIE ZONE AM ORT: Zonenzeit und Sommerzeit einer Kamera-Uhr aus Breite, Länge und Tag — Nordamerika an
// Längenbändern (Arizona ohne Sommerzeit; Energy Policy Act 2005: ab 2007 2. So März bis 1. So Nov, davor 1. So Apr bis letzter So
// Okt), Europa WEZ/MEZ/OEZ (Richtlinie 2000/84/EG: letzter So März bis letzter So Okt), sonst nautisch round(L/15) → { zone, sommer, tafel }
function zoneAm(b, l, Y, M, D) {
    const so = (m, n) => {
        if (n > 0) return 1 + ((7 - new Date(Date.UTC(Y, m - 1, 1)).getUTCDay()) % 7) + 7 * (n - 1);
        const e = new Date(Date.UTC(Y, m, 0));
        return e.getUTCDate() - e.getUTCDay();
    };
    const tag = M * 100 + D;
    const zwischen = (m1, d1, m2, d2) => tag >= m1 * 100 + d1 && tag < m2 * 100 + d2;
    if (b >= 24 && b <= 72 && l >= -170 && l <= -52) {
        const arizona = b >= 31.3 && b <= 37 && l >= -114.8 && l <= -109.05;
        const zone = l < -141 ? -9 : l < -114.5 ? -8 : l < -101.5 ? -7 : l < -86.5 ? -6 : l > -67.5 && b > 44 ? -4 : -5;
        const sommer = !arizona && (Y >= 2007 ? zwischen(3, so(3, 2), 11, so(11, 1)) : zwischen(4, so(4, 1), 10, so(10, -1))) ? 1 : 0;
        return { zone, sommer, tafel: arizona ? "Arizona ohne Sommerzeit" : "Nordamerika" };
    }
    if (b >= 35 && b <= 72 && l >= -25 && l <= 45) {
        const eu = Y >= 1996 && zwischen(3, so(3, -1), 10, so(10, -1)) ? 1 : 0;
        if (b >= 63 && l < -13) return { zone: 0, sommer: 0, tafel: "Island" };
        if ((b >= 49.9 && b <= 61 && l >= -10.7 && l <= 1.8 && !(l > 1.5 && b < 51)) || (b >= 36.9 && b <= 42.2 && l >= -9.6 && l <= -6.2)) return { zone: 0, sommer: eu, tafel: "WEZ" }; // prettier-ignore
        if ((b >= 35.8 && b <= 42.1 && l >= 26 && l <= 45) || l >= 32 || (b > 51.3 && b < 56.2 && l > 23.5)) return { zone: 3, sommer: 0, tafel: "Türkei/Belarus/Russland" }; // prettier-ignore
        return l >= 22.5 ? { zone: 2, sommer: eu, tafel: "OEZ" } : { zone: 1, sommer: eu, tafel: "MEZ" };
    }
    // (werkzeug2, A26 c2) die Zonen, an denen die nautische Zone um ≥ 30 min irrt (IANA tz database 2024: Asia/Kolkata +5:30,
    // Asia/Kathmandu +5:45, Asia/Shanghai +8 über 60° Länge, Australia/Perth +8, Darwin/Adelaide +9:30, Brisbane/Sydney +10 —
    // Sommerzeit Süd ab 2008 1. So Okt bis 1. So Apr —, Africa/Johannesburg +2, America/Argentina −3)
    if (b >= 26.3 && b <= 30.5 && l >= 80 && l < 88.2) return { zone: 5.75, sommer: 0, tafel: "Nepal" };
    if ((b >= 26.7 && b <= 28.4 && l >= 88.7 && l <= 92.2) || (b >= 20.6 && b < 26.7 && l >= 88.7 && l <= 92.7)) return { zone: 6, sommer: 0, tafel: "Bhutan/Bangladesch" }; // prettier-ignore
    if (b >= 24 && b < 46 && l >= 124.5 && l <= 146 && !(b > 42 && l < 131)) return { zone: 9, sommer: 0, tafel: "Korea/Japan" };
    if ((b >= 23 && b <= 53.6 && l >= 97.5 && l <= 135 && !(l >= 124.5 && b < 43)) || (b > 28.6 && b <= 36 && l > 79 && l < 97.5)) return { zone: 8, sommer: 0, tafel: "China/Mongolei" }; // prettier-ignore
    if (b >= 6 && b <= 35.5 && l >= 72.5 && l < 97.5 && !(b > 29 && l < 74.6) && !(l > 94.7 && b < 27.3)) return { zone: 5.5, sommer: 0, tafel: "Indien" }; // prettier-ignore
    if (b >= -44 && b <= -10 && l >= 112.5 && l <= 154) {
        const sued = (Y >= 2008 ? tag >= 1000 + so(10, 1) || tag < 400 + so(4, 1) : tag >= 1000 + so(10, -1) || tag < 300 + so(3, -1)) ? 1 : 0; // prettier-ignore
        if (l < 129) return { zone: 8, sommer: 0, tafel: "Westaustralien" };
        if (l < 138 && b > -26) return { zone: 9.5, sommer: 0, tafel: "Nordterritorium" };
        if (l < 141 && b <= -26) return { zone: 9.5, sommer: sued, tafel: "Südaustralien" };
        if (b > -29 && l < 153.6) return { zone: 10, sommer: 0, tafel: "Queensland" };
        return { zone: 10, sommer: sued, tafel: "Neusüdwales/Victoria/Tasmanien" };
    }
    if (b >= -35 && b <= -15 && l >= 11.5 && l <= 41 && !(b > -18 && l < 21)) return { zone: 2, sommer: 0, tafel: "Südliches Afrika" };
    if (b >= -55 && b <= -21.8 && l >= -69.5 && l <= -53.5) return { zone: -3, sommer: 0, tafel: "Argentinien" };
    return { zone: Math.round(l / 15), sommer: 0, tafel: "nautisch" };
}
// (rein; werkzeug2, A26) DIE WAHRE SONNENZEIT EINER KAMERA-UHR (NOAA GML 2005 nach Meeus 1998: time_offset = eqtime + 4·L − 60·tz
// min, Zeitgleichung −14..+16 min, Spencer 1971) → { uhr (0..1, 0,5 = wahrer Mittag), zone, sommer, eqt }; Meteor 002 12:41 → 0,5072
function sonnenZeitAusUhr(Y, M, D, stunde, breite, laenge) {
    const n = Math.round((Date.UTC(Y, M - 1, D) - Date.UTC(Y, 0, 1)) / 864e5) + 1;
    const g = ((2 * Math.PI) / 365) * (n - 1 + (stunde - 12) / 24);
    const eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g)); // prettier-ignore
    const z = zoneAm(breite, laenge, Y, M, D);
    const min = stunde * 60 + eqt + 4 * laenge - 60 * (z.zone + z.sommer);
    return { uhr: +((((min / 1440) % 1) + 1) % 1).toFixed(4), zone: z.zone, sommer: z.sommer, tafel: z.tafel, eqt: +eqt.toFixed(2) };
}
// DER NERV DER SONNENZEIT (rein, O(1), still bis zum Bruch): keine Zonenzeit der Erde weicht mehr als ≈ 3 h von der wahren Sonnenzeit ab
// (Kashgar 76° E in UTC+8: 2 h 56 min; Galicien 8,5° W in MESZ: 2 h 34 min) — über SONNEN_NERV_MIN irrt die Zone-Tafel → Text | null
const SONNEN_NERV_MIN = 210;
function sonnenZeitNerv(stunde, uhr, wo) {
    const d = Math.abs(((((uhr * 24 - stunde) * 60) % 1440) + 2160) % 1440 - 720);
    return d > SONNEN_NERV_MIN ? `NERV sonnenzeit: ${wo || "die Referenz"} — Kamera ${stunde.toFixed(2)} h → wahr ${(uhr * 24).toFixed(2)} h, ${Math.round(d)} min Abstand (Schwelle ${SONNEN_NERV_MIN} min, Kashgar 176 min) — Täter scripts/lib/werkbank-studio-ruhe.cjs zoneAm` : null; // prettier-ignore
}
// (Seite; werkzeug2, A26) die Höhe der Sonne am Ort und Tag der Referenz: dieselbe Bahn wie die Welt (`bahnImJahr`, planet-core
// `sonnenLauf`), nur Breite und Phase der Aufnahme; ohne den Weg der Welt bricht sie beim Namen
function STUDIO_SONNE_DER_REFERENZ(a) {
    const L = window.__weltLicht, B = ((window.__studio || {}).buehnen || [])[0]; // prettier-ignore
    if (!L || typeof L.bahnImJahr !== "function" || typeof L.sonnenRichtung !== "function") return { fehlt: "die Seite trägt kein __weltLicht.bahnImJahr" }; // prettier-ignore
    const bahn = L.bahnImJahr(Object.assign({}, B && B.welt && B.welt.bahn, { breite: (a.breite * Math.PI) / 180, schiefe: (23.44 * Math.PI) / 180 }), a.jahr); // prettier-ignore
    const v = L.sonnenRichtung(L.sonnenWinkel(a.uhr == null ? 0.5 : a.uhr), bahn);
    // der Azimut absolut von Nord über Ost (`himmelsOrt`: +x Ost, +z Süd) — die Blickrichtung des Fotos kennt nur das LICHT der Hand
    const az = ((((Math.atan2(v[0], -v[2]) * 180) / Math.PI) % 360) + 360) % 360;
    return { el: +((Math.asin(Math.max(-1, Math.min(1, v[1]))) * 180) / Math.PI).toFixed(2), az: +az.toFixed(1), dekl: +((bahn.dekl * 180) / Math.PI).toFixed(2) }; // prettier-ignore
}
// (Seite; werkzeug2, A26) DIE HELLE DES FOTOS: das mittlere L* (CIE 1976, sRGB IEC 61966-2-1) der Referenz auf 64 × 64 → { l } | { fehlt }
function STUDIO_HELLE_DER_REFERENZ(a) {
    return new Promise((fertig) => {
        const im = new Image();
        im.onerror = () => fertig({ fehlt: "die Seite dekodiert die Referenz nicht" });
        im.onload = () => {
            const c = document.createElement("canvas");
            c.width = c.height = 64;
            const x = c.getContext("2d");
            x.drawImage(im, 0, 0, 64, 64);
            const d = x.getImageData(0, 0, 64, 64).data;
            const lin = (u) => ((u /= 255) <= 0.04045 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.4));
            let s = 0;
            for (let i = 0; i < d.length; i += 4) {
                const Y = 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]);
                s += Y > 216 / 24389 ? 116 * Math.cbrt(Y) - 16 : (24389 / 27) * Y;
            }
            fertig({ l: +(s / (d.length / 4)).toFixed(1) });
        };
        im.src = a.bild;
    });
}
// DER NERV DER KAMERA-UHR (rein, O(1), still bis zum Bruch; werkzeug2, A26): eine EXIF-Uhr lügt (Kamera nie gestellt, fremde Zone).
// Unter der bürgerlichen Dämmerung (−6°, US Naval Observatory: danach trägt der Himmel kein Tageslicht) ist kein Foto taghell — das
// mittlere L* eines Tagesbilds liegt um Mittelgrau (18 % → L* 49,5, CIE 1976); ab L* 40 widerspricht das Bild der Uhr → Text | null
const DAEMMERUNG_GRAD = -6;
const TAGHELL_LSTERN = 40;
function uhrWiderBild(el, lStern, wo) {
    return Number.isFinite(el) && Number.isFinite(lStern) && el < DAEMMERUNG_GRAD && lStern >= TAGHELL_LSTERN ? `NERV kamerauhr: ${wo || "die Referenz"} — die Uhr stellt die Sonne auf el ${el}° (< ${DAEMMERUNG_GRAD}°, Nacht), das Foto ist taghell (L* ${lStern} ≥ ${TAGHELL_LSTERN}) — die Zeile bleibt ohne Uhr, wahrer Mittag des Tags — Täter die Kamera-Uhr der Aufnahme (scripts/lib/referenz.cjs uhrDerAufnahme)` : null; // prettier-ignore
}
function jahrInAdresse(query, jahr) {
    const q = String(query || "");
    if (typeof jahr !== "number" || !(jahr >= 0 && jahr <= 1) || /(^|&)jahr=/.test(q)) return q;
    return `${q ? q + "&" : ""}jahr=${+jahr.toFixed(4)}`;
}
// (rein; platz5, C51) DIE SEITE ZEIGT DAS WERK DES RUFERS: trägt die Reihe `--nach` und keine `--sichten`, war die Seite die Kamera der
// Bühne (gelaende :4475: das Lagerfeuer neben dem Moos). Die Seite rahmt window.__g wie `S.rahmen` der Hülle (25° neben der Achse,
// Neigung 0,2, Abstand rad·1,12/sin(fov/2)) → Code, der { ort, ziel } oder null gibt; null verweigert beim Namen
function studioSeiteDesWerks(fov) {
    const f = Number(fov) > 0 ? Number(fov) : 50;
    // (A102) trägt das Werk die Sicht seiner Adresse (`userData.sicht` { ort, ziel, fov } in seinen Koordinaten — der Bauer eines Entwurfs
    // nimmt sie von der Kamera seiner Seite), steht die Seite dort: der Entwurf zeigt sich im Studio so, wie er sich selbst zeigt
    return `(() => { const g = window.__g; if (!g || !g.traverse) return null; g.updateMatrixWorld(true); const si = g.userData && g.userData.sicht; if (si && si.ort && si.ziel) { const w = (a) => { const v = g.localToWorld(new (g.position.constructor)(a[0], a[1], a[2])); return [v.x, v.y, v.z]; }; return { ort: w(si.ort), ziel: w(si.ziel), fov: si.fov || null }; } let b = null; g.traverse((m) => { if (!m.geometry || m.visible === false) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); if (!m.geometry.boundingBox) return; const x = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); b = b ? b.union(x) : x; }); if (!b || b.isEmpty()) return null; const c = b.getCenter(b.min.clone()); const rad = Math.max(0.05, b.getSize(b.min.clone()).length() / 2); const weit = (rad * 1.12) / Math.sin((${f} * Math.PI) / 360); const az = 0.44, ne = 0.2; return { ort: [c.x + Math.sin(az) * Math.cos(ne) * weit, c.y + Math.sin(ne) * weit, c.z + Math.cos(az) * Math.cos(ne) * weit], ziel: [c.x, c.y, c.z] }; })()`; // prettier-ignore
}
const STUDIO_SEITE_OHNE_WERK = "VERWEIGERT Seite: `--nach` legte kein window.__g mit Geometrie — kein Bild der Bühnenkamera unter dem Namen des Werks (es zeigte, was die Bühne trägt)"; // prettier-ignore
function studioLastZeile(last, vor) {
    if (last.unbekannt) return `  LAST ${last.werk ? `${last.werk} (${last.von}) — ` : ""}${last.unbekannt}`;
    const t = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
    const d = (a, b) => (b == null || a === b ? "" : ` (${a > b ? "+" : "−"}${t(Math.abs(a - b))})`);
    let rot = false;
    const teile = last.stufen.map((s) => {
        if (s.fehler) return ((rot = true), `Stufe ${s.stufe} BAUT NICHT: ${s.fehler}`);
        const v = vor && vor.werk === last.werk ? vor.stufen.find((x) => x.stufe === s.stufe && !x.fehler) : null;
        const ueber = s.zeile != null && s.tris - (s.frei || 0) > s.zeile;
        if (ueber) rot = true;
        const duenn = v && s.meshes < v.meshes ? " FALLEN" : "";
        return `Stufe ${s.stufe} ${t(s.tris)}${s.zeile != null ? " von " + t(s.zeile) : ""} Dreiecke${d(s.tris, v && v.tris)}${s.frei > 0 ? " (Stein frei " + t(s.frei) + ")" : ""}${ueber ? " ÜBER DER ZEILE" : ""} · ${s.meshes} Meshes${d(s.meshes, v && v.meshes)}${duenn} · ${s.buehne ? "gegossen von der Bühne" : s.ms + " ms"}`; // prettier-ignore
    });
    return `  LAST ${last.werk}${last.von && last.von !== "Brücke" ? ` (${last.von})` : ""} · ${teile.join(" | ")} · ${rot ? "ROT" : "GRÜN"}${vor && vor.werk === last.werk ? "" : " · erstes Laden, kein Vorher"}`;
}
// DAS RUHIGE BILD DER SEITE OHNE POSE (`ruhigesBild`; läuft im Rahmen): die größte Leinwand des Rahmens nach einem Bild (ein verdeckter
// Rahmen zeigt sich keinem Abzug der Welt). Eine Seite ohne Leinwand (skeleton: die Leere aus DOM und CSS) zeigt ihr ZIEL-BILD — dasselbe,
// das die Tor-Membran der Heimat malt (Hülle `panorama().bild(ctx, w, h)`; studio1 6.12.). EIN BILD ZÄHLT NUR, WENN ES ETWAS ZEIGT (studio1
// 6.12.: am OMEN lieferte der Rahmen nur schwarze Bilder, an der Radeon zeigte koerperstudio Vorher und Nachher schwarz): je Abzug wartet
// er höchstens `takt` ms auf einen Bild-Takt der Seite und liest die Leinwand IM Takt (Khronos WebGL 1.0 §2.2: ohne preserveDrawingBuffer
// ist der Puffer nach dem Zusammensetzen gelöscht); eine Bühne der Hülle zeichnet nur bei Änderung (huelle.js `studio`: `wach`) — für den
// Abzug zeichnet sie EIN Bild durch ihr Tor (`B.bild(kamera)`), im selben Schritt kopiert. DIE RUHE: zwei Abzüge nacheinander mit
// gleichem Hash über alle Pixel (FNV-1a über die RGBA-Wörter), höchstens `hoechstens`; erst dann misst er 64 × 36 (hellstes Pixel unter
// `schwarz` oder eine Spanne ≤ `leer`: ein lauter Fehler, nie ein Bild) und kodiert EINMAL. → { b64, gleich: n | null }
async function STUDIO_RUHE({ hoechstens, art, takt, schwarz, leer, frist = 21000 }) {
    const S = window.__studio || {}, br = S.bruecke; // prettier-ignore
    // (platz8 A134) EINE FRIST IN DER SEITE, UNTER DER DES BROWSERS (Radeon 15.12.: die Meister-Welt nahm 95 % der GPU, :4470 fiel mit
    // „Runtime.evaluate — der Browser antwortete nicht binnen 25 s“ ohne Grund; die Warter der Seite summierten Werk 20 s + 12 Abzüge × Takt
    // 2 s über die Frist von CDP_FRIST_MS): jeder Warter nimmt nur den Rest bis `bis`; läuft sie ab, gilt der letzte Abzug, ohne ihn fällt
    // EINE Zeile „Studio gab kein Bild“ mit Stufe, Reiter, Bild-Takt und GPU-Rückweg. Band: RAIL (Google 2020) — Abzug ≤ 100 ms je Bild
    const t0 = performance.now(), bis = t0 + frist, rest = () => Math.max(0, bis - performance.now()); // prettier-ignore
    const lage = { stufe: "Anfang", takt: null, rueck: null };
    const keinBild = (warum) => new Error("Studio gab kein Bild: " + warum + " — Stufe " + lage.stufe + " nach " + Math.round(performance.now() - t0) + " ms · Reiter " + document.visibilityState + " · Bild-Takt " + (lage.takt == null ? "keiner" : lage.takt + " ms") + " · GPU-Rückweg " + (lage.rueck == null ? "ungemessen" : lage.rueck + " ms") + (document.visibilityState !== "visible" || lage.takt > 900 ? " (der Reiter steht verdeckt: Chrome drosselt seinen Takt)" : lage.rueck > 250 ? " (die GPU ist voll: das Lesen der Leinwand wartet auf sie)" : "")); // prettier-ignore
    const taktMessen = async (ms) => {
        const a = performance.now();
        const ok = await Promise.race([new Promise((r) => requestAnimationFrame(() => r(true))), new Promise((r) => setTimeout(() => r(false), ms))]); // prettier-ignore
        if (ok) lage.takt = Math.round(performance.now() - a);
        return ok;
    };
    const schuss = async () => {
        // die Bühne der Brücke (wie `STUDIO_POSE`): ein Tausch von worlds/bild ließ die alte neben der neuen in `S.buehnen`, der Abzug
        // nahm die erste — die alte — und las ein schwarzes Bild (steht1 7.12.)
        const alle = (S.buehnen || []).filter((x) => x && typeof x.bild === "function" && x.renderer && x.renderer.domElement);
        const P = alle.length && br && typeof br.panorama === "function" ? await br.panorama() : null;
        const B = (P && alle.find((x) => x.renderer === P.renderer)) || alle[0];
        // eine Bühne zeichnet ihr Bild selbst (`B.bild`, im selben Schritt kopiert) — nur eine Seite ohne sie braucht den Bild-Takt des
        // Reiters (steht1 7.12.: der verdeckte Reiter gibt rAF ≈ 1 Hz, sechs Abzüge mit je einem Takt rissen die Frist von 25 s)
        // DIE TAFEL DES STUDIOS (A206, das Paar des Skelett-Studios): reicht die Brücke ihr fertiges Bild (`panorama().tafel`, erst
        // nachdem es steht), ist sie der Abzug — nie die Bühne dahinter, die ohne Tafel nur Himmel und Boden trug
        const tafel = P && P.tafel && P.tafel.width > 0 ? P.tafel : null;
        lage.stufe = "Bild-Takt";
        const ok = tafel || (B && P && P.kamera) ? true : await taktMessen(Math.min(takt, rest()));
        if (!ok) throw keinBild("der Rahmen zeichnet nicht — kein Bild-Takt (requestAnimationFrame) binnen " + takt / 1000 + " s");
        let L = null;
        if (tafel) L = tafel;
        else if (B && P && P.kamera) {
            // DER VORBAU IST KEIN BILD-TAKT (platz2 A138): eine kalt geladene Seite baut ihr Werk in Raten (aufzug: 3 Vorbauten,
            // der dritte 3470 ms im Faden für 212 Objekte) — der Takt von 2 s fiel in den Bau und warf „kein Bild“. Der Abzug wartet
            // wie jeder Leser ohne Loop auf `B.werkSteht` (höchstens bis zur Frist), erst dann zählt der Takt
            lage.stufe = "Werk steht";
            if (typeof B.werkSteht === "function") await Promise.race([B.werkSteht(P.kamera), new Promise((r) => setTimeout(r, Math.max(0, rest() - takt)))]); // prettier-ignore
            lage.stufe = "Bühne gibt Bild";
            const bisB = performance.now() + Math.min(takt, rest());
            let gab = false;
            while (!(gab = B.bild(P.kamera)) && performance.now() < bisB) await new Promise((r) => setTimeout(r, 50));
            if (!gab) throw keinBild("die Bühne gab binnen " + takt / 1000 + " s kein Bild frei — es hält " + (B.haelt || (B.luecke && B.luecke.n ? "Bürger warten: " + B.luecke.n + " (" + (B.luecke.zeuge || "") + ")" : "kein Tor")) + " · Vorbauten " + JSON.stringify(((B.kalt && B.kalt.vorbauReihe) || []).slice(-3))); // prettier-ignore
            L = B.renderer.domElement;
        } else L = [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * a.height)[0] || null;
        const q = document.createElement("canvas");
        if (L) {
            // DIE SPUR NEBEN DEM BILD (spur2 9.12., huelle `spurFach`): steht das Fach offen, steht seine Leinwand unter der Szene im
            // Abzug, wie im Fenster des Studios — der Renderer allein zeigt keine Zeit (LEHRE spur1); nie über der Szene
            // (offen heißt: der Leib des Fachs steht nicht auf „none“ — `offsetParent` ist in einem verdeckten Reiter immer null, die Seite hat
            // dort kein Layout; so fiel die offene Spur aus jedem Abzug, außer der Reiter lag vorn)
            const sp = [...document.querySelectorAll(".h-spur-bild")].find((c) => c.width > 0 && c.parentNode && c.parentNode.style.display !== "none");
            const m = sp ? Math.max(1, Math.min(3, (0.6 * L.width) / sp.width)) : 1; // die Spur lesbar: ≈ 60 % der Breite, höchstens 3-fach
            [q.width, q.height] = [L.width, L.height + (sp ? Math.round(sp.height * m) + 8 : 0)];
            const g = q.getContext("2d", { willReadFrequently: true });
            g.drawImage(L, 0, 0);
            if (sp) ((g.fillStyle = "#1b1b1d"), g.fillRect(0, L.height, q.width, q.height - L.height), g.drawImage(sp, Math.max(0, (q.width - sp.width * m) / 2), L.height + 4, sp.width * m, sp.height * m)); // prettier-ignore
            return q;
        }
        const p = br && typeof br.panorama === "function" ? await br.panorama() : null;
        if (!p || typeof p.bild !== "function") throw new Error("der Rahmen trägt keine Leinwand und seine Brücke kein Ziel-Bild (panorama().bild)"); // prettier-ignore
        [q.width, q.height] = [Math.max(320, innerWidth || 960), Math.max(180, innerHeight || 540)];
        p.bild(q.getContext("2d", { willReadFrequently: true }), q.width, q.height);
        return q;
    };
    const hash = (q) => {
        const d = new Uint32Array(q.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, q.width, q.height).data.buffer);
        let h = 0x811c9dc5;
        for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 0x01000193);
        return q.width + "x" + q.height + ":" + (h >>> 0);
    };
    let [q, alt, gleich] = [null, null, null];
    for (let i = 1; i <= hoechstens; i++) {
        let n;
        try {
            n = await schuss();
        } catch (e) {
            if (q) break; // die Frist lief im Abzug ab: der letzte Abzug ist das Bild, die Ruhe bleibt offen (`gleich` null)
            throw e;
        }
        lage.stufe = "GPU-Rückweg";
        const a = performance.now();
        const h = hash(n); // getImageData wartet, bis die GPU die Leinwand gezeichnet hat — die Zeit ist der Rückweg
        lage.rueck = Math.round(performance.now() - a);
        q = n;
        if (h === alt) {
            gleich = i;
            break;
        }
        alt = h;
        if (rest() < 2 * lage.rueck + 300) break;
        if (i < hoechstens) await new Promise((r) => setTimeout(r, 120));
    }
    if (!q) throw keinBild("kein Abzug binnen der Frist von " + frist / 1000 + " s");
    const k = document.createElement("canvas");
    [k.width, k.height] = [64, 36];
    const g = k.getContext("2d", { willReadFrequently: true });
    g.drawImage(q, 0, 0, 64, 36);
    const d = g.getImageData(0, 0, 64, 36).data;
    let [s, hi, lo, sch] = [0, 0, 255, 0];
    for (let i = 0; i < d.length; i += 4) {
        const l = ((0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) * d[i + 3]) / 255;
        [s, hi, lo, sch] = [s + l, Math.max(hi, l), Math.min(lo, l), sch + (l < 48 ? 1 : 0)];
    }
    const M = { mittel: Math.round(s / 2304), hell: Math.round(hi), dunkel: Math.round(lo), schatten: Math.round((100 * sch) / 2304) }; // schatten: % der Pixel unter Luma 48 (werk19)
    if (M.hell < schwarz || M.hell - M.dunkel <= leer)
        throw new Error("das Bild zeigt nichts — " + (M.hell < schwarz ? "schwarz" : "eine Fläche") + " (Luma " + M.mittel + " im Mittel, hellstes " + M.hell + ", dunkelstes " + M.dunkel + " auf 64 × 36): die Seite hat ihr Werk nicht gezeichnet" + (br ? "" : " (die Brücke rief nicht)")); // prettier-ignore
    // das Bild bleibt in der Seite, der Halter liest es in Scheiben (`grossHolen`) — nie als EINE Antwort durch CDP
    window.__studioGross = q.toDataURL(art, 0.9).split(",")[1];
    return { gross: window.__studioGross.length, gleich, mitte: M };
}
// DIE BÜHNE STEHT UND ZEICHNET (`stehtNach`; läuft im Rahmen; steht1 7.12., Fund 071827a85c: jeder Zug im Studio trug „die Bühne stand
// nicht binnen 30 s (B.steht)“, obwohl die Bühne nach 1,6–3,1 s stand — der Warter hoffte nach `B.steht` auf n `requestAnimationFrame`,
// der verdeckte Reiter der Werkstatt liefert keinen, und die Wand von `lande` las das lebende Bild als tot). WHATWG HTML 2026 „update
// the rendering“ läuft nur für sichtbare Dokumente: rAF im verdeckten Reiter 0 Hz. Wie die Render-Farm (Unreal Movie Render Queue,
// Puppeteer `waitForFunction`) wartet er nie auf den Takt des Bildschirms: nach `B.steht` zeichnet er je Bühne die n Bilder SELBST durch
// ihr EINES Tor (`B.bild` mit der Kamera der Brücke, wie der Abzug `STUDIO_RUHE`; false = Vorbau, Licht oder Leine — 50 ms später neu)
// und wartet auf das Ende der GPU-Arbeit (W3C WebGPU `onSubmittedWorkDone`, der Zaun). rAF nur, wo keine Bühne selbst zeichnen kann und
// der Reiter sichtbar ist. Am Deckel `frist` nennt er die Stufe, an der er stand. → true | "<Stufe>"
async function STUDIO_STEHT({ n, frist }) {
    let stufe = "B.steht";
    let aus = false; // der Deckel fiel: kein Abzug läuft danach in der Seite weiter
    const lauf = (async () => {
        const S = window.__studio || {};
        const bs = (S.buehnen || []).filter(Boolean);
        for (const B of bs) await B.steht;
        stufe = "panorama() der Brücke";
        const P = S.bruecke && typeof S.bruecke.panorama === "function" ? await S.bruecke.panorama() : null;
        const K = P && P.kamera;
        // die Bühne der Brücke zeichnet (ein Tausch von worlds/bild ließ die alte neben der neuen in `S.buehnen`, steht1 7.12.)
        const zeichnend = bs.filter((B) => typeof B.bild === "function");
        // ohne panorama() der Brücke (translated, die Übersicht: P null) zeichnet jede Bühne selbst (werk28, Fund 90fa6146a8)
        const eigene = P && zeichnend.find((B) => B.renderer && B.renderer === P.renderer);
        // eine Tafel der Brücke (`panorama().tafel`) steht schon, wenn panorama() zurückkehrt — die Bühne zeichnet dann nichts nach
        const selbst = !K || P.tafel ? [] : eigene ? [eigene] : zeichnend;
        for (const B of selbst) {
            for (let i = 0; i < n; i++) {
                stufe = `B.bild ${i + 1} von ${n} (B.darf: Vorbau, Licht oder Leine)`;
                while (!aus && !B.bild(K)) await new Promise((r) => setTimeout(r, 50));
            }
            const q = B.renderer && B.renderer.backend && B.renderer.backend.device && B.renderer.backend.device.queue;
            stufe = "die Schlange der GPU (onSubmittedWorkDone)";
            if (q && typeof q.onSubmittedWorkDone === "function") await q.onSubmittedWorkDone();
        }
        // ohne Bühne, die selbst zeichnet: der Bild-Takt des Reiters, solange er kommt (ein Rahmen außer Sicht gibt ≈ 1 Hz oder keinen,
        // obwohl `visibilityState` „visible“ sagt) — bleibt er 2 s aus, urteilt der Abzug über das Bild, nie dieser Warter
        if (!selbst.length && document.visibilityState === "visible")
            for (let i = 0; i < n; i++) {
                stufe = `Bild-Takt ${i + 1} von ${n} (requestAnimationFrame)`;
                if (!(await Promise.race([new Promise((r) => requestAnimationFrame(() => r(true))), new Promise((r) => setTimeout(() => r(false), 2000))]))) break; // prettier-ignore
            }
        return true;
    })();
    return Promise.race([lauf, new Promise((r) => setTimeout(() => ((aus = true), r(stufe)), frist))]);
}
// DIE POSE DES STUDIO-BILDS (`bild --kamera x,y,z --ziel x,y,z [--fov f]`): das Bild im Winkel der Referenz, Vorher und Nachher mit
// derselben Kamera — ein Klon der Kamera der Brücke (`panorama().kamera`) an Ort und Ziel, gezeichnet durch das EINE Tor der Bühne
// (`B.werkSteht` · `B.bild`, der Vorbau und die Treue der Welt), ohne Bühne durch `renderer.render` der Brücke; die Leinwand im selben
// Takt gelesen. Wie Playwright `toHaveScreenshot`: das Bild gilt, wenn zwei Bilder nacheinander gleich sind (höchstens 12), sonst
// steht es UNRUHIG beim Namen. Danach weckt ein `resize` die Seite, die wieder mit ihrer eigenen Kamera zeichnet
async function STUDIO_POSE({ ort, ziel, fov, merke, buehne, nurWerk }, werkKiste) {
    if (nurWerk && typeof werkKiste !== "function") return { fehlt: "STUDIO_POSE nurWerk ohne den Rechner der Kiste (ruf(STUDIO_POSE, a, werkKiste))" };
    const S = window.__studio || {}, b = S.bruecke; // prettier-ignore
    const q = b && b.panorama ? await b.panorama() : null;
    const T = (q && q.THREE) || window.THREE;
    if (!q || !q.kamera || !T) return { fehlt: "die Brücke der Seite trägt kein panorama() mit Kamera — kein Eingang für eine gesetzte Pose" };
    const B = (S.buehnen || []).find((x) => x.renderer && x.renderer.domElement === (q.renderer || {}).domElement) || (S.buehnen || [])[0] || null;
    const K = q.kamera.isPerspectiveCamera ? q.kamera.clone() : new T.PerspectiveCamera(fov || 35, innerWidth / innerHeight, 0.05, 600);
    if (fov) K.fov = fov;
    K.up.set(0, 1, 0);
    K.position.set(ort[0], ort[1], ort[2]);
    K.lookAt(new T.Vector3(ziel[0], ziel[1], ziel[2]));
    K.updateProjectionMatrix();
    K.updateMatrixWorld(true);
    // EIN WERK MIT EIGENER BÜHNE (A102, `buehne()` eines Entwurfs: userData.zeichne): es zeichnet sich in der Pose K mit seinen Lichtern,
    // seiner Umgebung, seinem Boden und seiner Kette auf dem Renderer der Bühne — die Bühne legt nichts daneben
    const G0 = window.__g, eigen = G0 && G0.userData && typeof G0.userData.zeichne === "function" ? G0.userData.zeichne : null; // prettier-ignore
    const R = B ? B.renderer : q.renderer;
    const zeichne = eigen ? () => eigen(K) : B ? () => B.bild(K) : () => (q.renderer.render(q.scene, K), true);
    // der Takt zwischen zwei Abzügen: eine Bühne zeichnet selbst (50 ms, die Zeit für Vorbau und Licht) — den Bild-Takt des Reiters
    // braucht nur die Seite ohne sie (steht1 7.12.: der verdeckte Reiter gibt rAF ≈ 1 Hz, zwölf Abzüge standen dann ≥ 12 s)
    const takt = B ? () => new Promise((ok) => setTimeout(ok, 50)) : () => new Promise((ok) => requestAnimationFrame(() => ok()));
    if (B && B.werkSteht && !eigen) await B.werkSteht(K);
    // je Bild EIN Abzug der Leinwand im Takt des Zeichnens (eine 2D-Kopie), verglichen an einem Daumen von 256 px Breite — kodiert wird
    // nur das letzte (ein PNG je Versuch kostete am Studio-Slave ≈ 2 s je Sicht); `merke` legt es als Leinwand in die Seite (der Bogen
    // des Zugs liest es dort, kein Weg durch node)
    const fang = () => {
        const L = R.domElement, c = new OffscreenCanvas(L.width, L.height); // prettier-ignore
        c.getContext("2d").drawImage(L, 0, 0);
        return c;
    };
    const daumen = (c) => {
        const d = new OffscreenCanvas(256, Math.max(1, Math.round((256 * c.height) / c.width)));
        const g = d.getContext("2d", { willReadFrequently: true });
        g.drawImage(c, 0, 0, d.width, d.height);
        return g.getImageData(0, 0, d.width, d.height).data;
    };
    // DIE GESCHWISTER (platz2 A71; Hartley & Zisserman 2004: verglichen wird nur dasselbe Objekt): was ein Studio als Reihe NEBEN das
    // Werk stellt (`userData.geschwister`, garage gReihe), steht im eingepassten Bild nicht — ausgeblendet für die Abzüge, danach wie vorher
    const geschw = [];
    for (const sz of new Set([B && B.szene, q.scene].filter((x) => x && typeof x.traverse === "function")))
        sz.traverse((o) => {
            if (o.visible && o.userData && o.userData.geschwister) geschw.push(o);
        });
    for (const o of geschw) o.visible = false;
    // C8 DIE SICHT DES ENTWURFS ZEIGT DAS WERK UND SEINEN GRUND (platz5, Koordinator 15.12.: das Lagerfeuer am Ursprung der Bühne
    // gelaende stand im Rahmen der Lava, ΔE00 14 mit ihm, 24 ohne — der Maßstab sah das Werk nicht an): in der Sicht eines Entwurfs
    // (`nurWerk`) fällt für die Abzüge jede Gestalt, die weder das Werk (`window.__g`, sonst das erste `userData.werk`) noch einer
    // seiner Vorfahren noch Grund ist (`userData.grund`/`himmel`, `boden-*`, die Ebene 1 × 1 der Hülle) — Lichter bleiben; danach wie vorher
    const fremd = [];
    let fremdImRahmen = 0;
    const W0 = nurWerk ? (window.__g && window.__g.isObject3D ? window.__g : null) || szenenWerk() : null; // prettier-ignore
    function szenenWerk() {
        let w = null;
        for (const sz of new Set([B && B.szene, q.scene].filter((x) => x && typeof x.traverse === "function"))) sz.traverse((o) => !w && o !== sz && o.userData && o.userData.werk && (w = o)); // prettier-ignore
        return w;
    }
    if (W0) {
        const szn = [...new Set([B && B.szene, q.scene].filter((x) => x && typeof x.traverse === "function"))];
        const kette = new Set();
        for (let p = W0; p; p = p.parent) kette.add(p);
        const grund = (o) => !!(o.userData && (o.userData.grund || o.userData.himmel)) || /^boden-/.test(o.name || "") || (o.isMesh && o.geometry && o.geometry.type === "PlaneGeometry" && o.geometry.parameters && o.geometry.parameters.width === 1 && szn.includes(o.parent)); // prettier-ignore
        const sicht = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(K.projectionMatrix, K.matrixWorldInverse));
        // FREMD IST, WAS DIE KISTE DES WERKS NICHT BERÜHRT (Koordinator 15.12.: das Moos-Polster neben der Kuppel `__g` fiel als Geschwister,
        // UMRISS 73 → 8 %): eine Gestalt, deren Kiste die des Werks schneidet, trägt das Werk (Polster, Substrat, Saum) — in sie steigt der
        // Gang ab und nimmt nur ihre Teile außerhalb; das Lagerfeuer 3 m neben der Zehe berührt sie nie. Die Kiste rechnet EIN Rechner
        // für Rahmen, Maske und Sicht (`werkKiste`, scripts/lib/werkbank-werk-baum.cjs, platz8 A134) — das benannte Werk gibt die eigene
        // KEIN CODE AUS TEXT IN DER SEITE (platz51 A239; CSP Level 3, W3C 2023: ohne 'unsafe-eval' wirft jeder Bau von Code aus Text — die
        // Erlaubnis des Inspektors hält nur bis zum ersten `await`): der Rechner reist als Quelltext IM Ausdruck des Halters (`ruf(…, werkKiste)`)
        const kW = werkKiste(T, null, W0, null, null);
        const geh = (o) => {
            for (const c of o.children) {
                if (c === W0 || !c.visible || c.isLight || c.isCamera || grund(c)) continue;
                let zeigt = false, licht = false; // prettier-ignore
                c.traverse((m) => ((zeigt = zeigt || ((m.isMesh || m.isPoints || m.isLine || m.isSprite) && m.visible)), (licht = licht || !!m.isLight)));
                if (!zeigt) continue;
                const bx = new T.Box3().setFromObject(c);
                if (kette.has(c) || licht || (!kW.isEmpty() && bx.intersectsBox(kW))) {
                    if (c.children.length) geh(c);
                    continue;
                }
                fremd.push(c);
                if (!bx.isEmpty() && sicht.intersectsBox(bx)) fremdImRahmen++;
            }
        };
        for (const sz of szn) geh(sz);
        for (const o of fremd) (o.visible = false), geschw.push(o);
    }
    // A89 DIE GESCHLOSSENE BÜHNE (Leser: referenz-bogen geschlossenHaelt): trägt der Entwurf statt des Himmels einen Grund (Textur, Würfel),
    // steht hinter dem Werk sein Foto als Verlauf der Zeilenbänder (EINPASSEN grundBuehne), die Kuppel (`userData.himmel`) ist aus und die
    // Ferne endet hinter dem Werk — Horizont, Hang und fremde Flächen fallen; danach wie vorher. Ohne `buehne` byte-gleich
    const szenen = [...new Set([B && B.szene, q.scene].filter((x) => x && typeof x.traverse === "function"))];
    const himmel = [], grundAlt = []; // prettier-ignore
    let zu = null, farAlt = null, schaerfeZu = null; // prettier-ignore
    // A89 DAS AUGE DES ENTWURFS (Potmesil & Chakravarty 1981: coc/H = min(c0·|1 − z_f/z|, Deckel); Nerv entwurf-saug schaerfeHaelt): die
    // Tafel steht in EINER Tiefe, ihr Zerstreuungskreis ist eine Zahl — das Foto des Grunds (Referenz im Ausschnitt, ausserhalb der Maske,
    // im Rahmen) als Raster aus Zellen der halben Kreisgröße, leere Zellen (hinter dem Motiv) aus den Nachbarn; das Werk bleibt scharf
    if (buehne && buehne.nr != null) {
        const Z = (window.__studioRef || {})[buehne.nr];
        if (!Z || !Z.bild || !Z.ref) {
            for (const o of geschw) o.visible = true;
            return { fehlt: `die Referenz im Ausschnitt fehlt für den Grund der Bühne (__studioRef[${buehne.nr}])` };
        }
        const tief = buehne.far * 0.98, s = buehne.schaerfe, Hs = R.domElement.height || 540, zf = s ? s.fokusRel * buehne.motiv : 0; // prettier-ignore
        const kreis = s ? Math.min(s.c0 * Math.abs(1 - zf / tief), s.max) : 2 / 16;
        const ny = Math.max(8, Math.min(256, Math.ceil(2 / kreis))), nx = Math.max(1, Math.round(ny * K.aspect)); // prettier-ignore
        const { w, h } = Z, ra = Z.rahmen || [0, 0, 1, 1]; // prettier-ignore
        const lc = new OffscreenCanvas(w, h), lg = lc.getContext("2d", { willReadFrequently: true }); // prettier-ignore
        lg.drawImage(Z.bild, 0, 0, w, h);
        const px = lg.getImageData(0, 0, w, h).data, su = new Float64Array(nx * ny * 4); // prettier-ignore
        for (let y = Math.ceil(ra[1] * h); y < Math.floor(ra[3] * h); y++)
            for (let x = Math.ceil(ra[0] * w); x < Math.floor(ra[2] * w); x++) {
                const i = y * w + x;
                if (Z.ref[i]) continue;
                const k = 4 * (Math.min(ny - 1, Math.floor((y * ny) / h)) * nx + Math.min(nx - 1, Math.floor((x * nx) / w)));
                (su[k] += px[4 * i]), (su[k + 1] += px[4 * i + 1]), (su[k + 2] += px[4 * i + 2]), su[k + 3]++;
            }
        for (let k = 0; k < su.length; k += 4) if (su[k + 3]) (su[k] /= su[k + 3]), (su[k + 1] /= su[k + 3]), (su[k + 2] /= su[k + 3]), (su[k + 3] = 1); // prettier-ignore
        for (let leer = 1, runde = 0; leer && runde < nx + ny; runde++) {
            const alt = su.slice();
            leer = 0;
            for (let j = 0; j < ny; j++)
                for (let i = 0; i < nx; i++) {
                    const k = 4 * (j * nx + i);
                    if (alt[k + 3]) continue;
                    let n = 0, r = 0, gg = 0, b = 0; // prettier-ignore
                    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                        const ii = i + di, jj = j + dj, q = 4 * (jj * nx + ii); // prettier-ignore
                        if (ii < 0 || jj < 0 || ii >= nx || jj >= ny || !alt[q + 3]) continue;
                        (r += alt[q]), (gg += alt[q + 1]), (b += alt[q + 2]), n++;
                    }
                    if (n) (su[k] = r / n), (su[k + 1] = gg / n), (su[k + 2] = b / n), (su[k + 3] = 1);
                    else leer++;
                }
        }
        const c = document.createElement("canvas");
        (c.width = nx), (c.height = ny);
        const g = c.getContext("2d"), id = g.createImageData(nx, ny); // prettier-ignore
        for (let k = 0; k < su.length; k += 4) (id.data[k] = su[k]), (id.data[k + 1] = su[k + 1]), (id.data[k + 2] = su[k + 2]), (id.data[k + 3] = 255); // prettier-ignore
        g.putImageData(id, 0, 0);
        const tex = new T.CanvasTexture(c);
        (tex.colorSpace = T.SRGBColorSpace), (tex.magFilter = T.LinearFilter), (tex.minFilter = T.LinearFilter);
        // die Tafel ist 1,02 mal so groß wie der Schirm: das Raster liegt auf dem Schirm, sein Rand zieht sich hinaus
        tex.repeat.set(1.02, 1.02), tex.offset.set(-0.01, -0.01);
        if (s) schaerfeZu = { zf: +zf.toFixed(3), zGrund: +tief.toFixed(3), h: Hs, cocFokus: 0, cocGrund: +((2 * Hs) / ny).toFixed(2), gesetz: +(kreis * Hs).toFixed(2), zellen: [nx, ny] }; // prettier-ignore
        // die Treue der Bühne (welt-licht `buehneTreu`) verbietet `scene.background` und will die Kuppel in der Szene: sie wird
        // unsichtbar, der Grund ist eine Tafel vor der Ferne, die den Kegel der Kamera füllt (ohne Licht, ohne Tonkurve, ohne Nebel)
        const kup = B && B.welt && B.welt.kuppel;
        for (const sz of szenen)
            sz.traverse((o) => {
                if (o.visible && ((o.userData && o.userData.himmel) || o === kup)) himmel.push(o);
            });
        for (const o of himmel) o.visible = false;
        (farAlt = K.far), (K.far = buehne.far);
        K.updateProjectionMatrix();
        const hoch = 2 * tief * Math.tan((K.fov * Math.PI) / 360);
        const stoff = new T.MeshBasicMaterial({ map: tex, depthWrite: false, fog: false, toneMapped: false });
        const tafel = new T.Mesh(new T.PlaneGeometry(hoch * K.aspect * 1.02, hoch * 1.02), stoff);
        tafel.position.copy(K.position).addScaledVector(K.getWorldDirection(new T.Vector3()), tief);
        tafel.quaternion.copy(K.quaternion);
        (tafel.renderOrder = -1), (tafel.frustumCulled = false), (tafel.name = "A89-grund"), tafel.updateMatrixWorld(true);
        const sz0 = szenen[0];
        sz0.add(tafel);
        grundAlt.push(() => (sz0.remove(tafel), tafel.geometry.dispose(), stoff.dispose(), tex.dispose()));
        let sichtbar = 0;
        for (const sz of szenen) sz.traverse((o) => o.visible && ((o.userData && o.userData.himmel) || o === kup) && sichtbar++);
        zu = { himmelAus: himmel.length, himmelSichtbar: sichtbar, grund: true, far: +K.far.toPrecision(4), motiv: buehne.motiv, r: buehne.r, ...(schaerfeZu ? { schaerfe: schaerfeZu } : {}) }; // prettier-ignore
        // DER DURCHLASS DER KRONE (A89 Gobo): die Lochkamera-Flecken des Entwurfs als Faktor der Sonne der Bühne (huelle goboDerSonne,
        // Grebe-Ellis & Quick 2026: D = h/108) — nur für diese Abzüge an, danach genau 1
        const G = B && B.gobo, gb = buehne.gobo; // prettier-ignore
        if (G && gb) {
            [G.an.value, G.kreis.value, G.dicht.value, G.zelle.value, G.saat.value] = [1, 1 / (2 * gb.krone), gb.dicht, gb.zelle, gb.saat || 0];
            G.hoch.value.set(gb.hoch[0], gb.hoch[1]);
            grundAlt.push(() => (G.an.value = 0));
            zu.gobo = true;
        }
    }
    let alt = null, n = 0, bild = null; // prettier-ignore
    try {
    for (; n < 12; n++) {
        let ok = false;
        for (let j = 0; j < 120 && !(ok = zeichne()); j++) await takt();
        if (!ok) return { fehlt: `die Bühne gab binnen 120 Takten kein Bild frei — es hält ${(B && B.haelt) || (B && B.luecke && B.luecke.n ? `Bürger warten: ${B.luecke.n}` : "kein Tor")}` }; // prettier-ignore
        bild = fang();
        const d = daumen(bild);
        if (alt && d.length === alt.length && d.every((v, i) => v === alt[i])) break;
        alt = d;
        await takt();
    }
    if (zu && zu.gobo === true) zu.gobo = B.gobo.stand();
    } finally {
        for (const o of geschw) o.visible = true;
        for (const o of himmel) o.visible = true;
        for (const weg of grundAlt) weg();
        if (farAlt != null) (K.far = farAlt), K.updateProjectionMatrix();
    }
    let gross = 0;
    if (merke) (window.__studioSicht = window.__studioSicht || {})[merke] = bild;
    else {
        const blob = await bild.convertToBlob({ type: "image/png" });
        const url = await new Promise((ok) => {
            const f = new FileReader();
            f.onload = () => ok(f.result);
            f.readAsDataURL(blob);
        });
        // das Bild bleibt in der Seite, der Halter liest es in Scheiben (`grossHolen`) — nie als EINE Antwort durch CDP
        window.__studioGross = url.slice(url.indexOf(",") + 1);
        gross = window.__studioGross.length;
    }
    const d = K.getWorldDirection(new T.Vector3());
    dispatchEvent(new Event("resize"));
    return { gross, gleich: n < 12 ? n + 1 : null, geschwister: geschw.length - fremd.length, ...(nurWerk ? { fremd: { imRahmen: fremdImRahmen, aus: fremd.length, werk: !!W0 } } : {}), ...(zu ? { geschlossen: zu } : {}), pose: { ort, ziel, blick: d.toArray().map((v) => +v.toFixed(3)), fov: K.fov, gesetzt: true, durch: B ? "Bühne" : "panorama" } }; // prettier-ignore
}
// DIE SICHT DER SEITE (`bild --sicht <Name>`): ein Knopf `[data-ansicht]` der Seite (die Garage: Perspektive · Isometrie · Seite), über
// ihren echten Weg geklickt; das Bild gilt, wenn zwei Abzüge nacheinander gleich sind (die Kugel rastet gedämpft ein). Dazu die Zeile der
// Bühne jedes Studios (`[data-buehne]`, huelle `B.leiste`: frueh · mittag · spaet · welt · nackt) — die Uhr des Studios über ihren Regler
// (studio2 7.12.: das Studio zur Stunde der Welt neben ihr Bild, ohne schreibendes eval)
function STUDIO_SICHT(n) {
    const alle = [...document.querySelectorAll("[data-ansicht], [data-buehne]")];
    const k = alle.find((x) => x.dataset.ansicht === n || x.dataset.buehne === n || x.textContent.trim().toLowerCase() === String(n).toLowerCase()); // prettier-ignore
    if (!k) return { fehlt: alle.length ? `die Seite bietet die Sicht „${n}“ nicht — ${alle.map((x) => x.textContent.trim()).join(" · ")}` : "die Seite bietet keine Sichten ([data-ansicht], [data-buehne])" }; // prettier-ignore
    k.click();
    return { sicht: k.textContent.trim() };
}
// DER DAUMEN EINER KACHEL (fahrt1, scripts/lib/fahrt.cjs `daumen`): die Leinwand, die STUDIO_POSE mit `merke` ließ, als Luma auf
// 64 × 36 (dasselbe Maß wie die Ruhe) — der Halter rechnet ΔBild und Sprung in node, mit derselben Funktion wie die Welt
function STUDIO_DAUMEN(name) {
    const b = (window.__studioSicht || {})[name];
    if (!b) return null;
    const k = new OffscreenCanvas(64, 36), g = k.getContext("2d", { willReadFrequently: true }); // prettier-ignore
    g.drawImage(b, 0, 0, 64, 36);
    const d = g.getImageData(0, 0, 64, 36).data, L = []; // prettier-ignore
    for (let i = 0; i < d.length; i += 4) L.push(Math.round(0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]));
    return L;
}
// DER REGLER ÜBER SEINEN ECHTEN WEG (fahrt1, `reihe --fahrt regler:<id>=a>b:n`): die Zeile der Hülle `[data-regler=id]`, ihr Schieber
// bekommt den Wert und das Ereignis `input` wie unter der Hand des Spielers (huelle `regler`: Eingabe → Ruhe → nachRuhe → Neubau)
// DER REGLER WIRKT IM BILD-TAKT (gemessen 8.12., fachwerk pitchDeg 20 → 60: ΔBild 1,41 · 0 · 1,39 · 0 — jeder zweite Schritt zeigte das
// Haus davor): eine Zeile ohne Ruhe (`ruheMs: 0`) baut erst im nächsten `requestAnimationFrame` (huelle `imBild`), und der verdeckte
// Reiter gibt ihn nur, solange ein Zug zieht — darum wartet der Regler auf ZWEI Bild-Takte (≤ 3 s) und dann auf eine Ruhe von 250 ms
// (die Zeilen mit Ruhe: 120–200 ms); kam kein Takt, sagt er es (`takt: false`)
async function STUDIO_REGLER({ id, x }) {
    const z = document.querySelector(`[data-regler="${String(id).replace(/"/g, "")}"] input[type=range]`);
    if (!z) return { fehlt: `die Seite trägt keinen Regler „${id}“ — ${[...document.querySelectorAll("[data-regler]")].map((e) => e.getAttribute("data-regler")).join(" · ") || "keinen"}` }; // prettier-ignore
    const alt = Number(z.value);
    z.value = String(x);
    z.dispatchEvent(new Event("input", { bubbles: true }));
    const takt = await new Promise((ok) => {
        let n = 0;
        const f = () => (++n >= 2 ? ok(true) : requestAnimationFrame(f));
        requestAnimationFrame(f);
        setTimeout(() => ok(false), 3000);
    });
    await new Promise((ok) => setTimeout(ok, 250));
    return { alt, ist: Number(z.value), min: Number(z.min), max: Number(z.max), takt };
}
// die Pose in einer Zeile (Kopf des Rufers, Etikett des `--neben`-Bilds): gesetzt Ort → Ziel, sonst Ort → Blick der Seite, dazu fov, Sicht
function studioPoseZeile(p) {
    if (!p || !p.ort) return "Pose unbekannt";
    const z = (v) => v.map((x) => +(+x).toFixed(2)).join(",");
    return `Pose ${p.gesetzt ? "gesetzt " + z(p.ort) + " → Ziel " + z(p.ziel) : z(p.ort) + " → Blick " + z(p.blick)} fov ${p.fov}${p.sicht ? " · Sicht " + p.sicht : ""}`; // prettier-ignore
}
// DER HALTER TRÄGT SEINEN CODE (fluss 5.12.: das Etikett „+ cripts/werkbank.cjs“ der Garage neben dem 911 schrieb ein Halter, dessen
// Code ein ungebuchter Stand des Griffs war — ein Halter lebt 30 min, der Rufer ändert sich mit jedem Edit): der Stand von werkbank.cjs
// und welt-boot.cjs beim Start; weicht er vom Stand auf der Platte ab, schließt der Rufer den Halter und weckt einen neuen. Dazu der Generator
// (entwurf-saug.cjs, im Halter `ES`: Wahl, Maß und Gestalt des Entwurfs) — platz2 A138: sein Edit erreichte die Hand nie, sie stellte weiter die Hand-Gestalt
const studioCode = () => [WERKBANK, ...WERKBANK_NAMEN.WERKBANK_TEILE, path.join(SKRIPTE, "lib", "welt-boot.cjs"), path.join(SKRIPTE, "lib", "referenz-bogen.cjs"), path.join(SKRIPTE, "lib", "fahrt.cjs"), path.join(SKRIPTE, "lib", "entwurf-saug.cjs")].map((d) => Math.round(fs.statSync(d).mtimeMs)).join(",");

Object.assign(WERKBANK_NAMEN, { teilenSelbsttestGanz, STUDIO_NACH_VOR, sonneDerReferenz, sonneDerSeite, sichtDerBuehne, zoneAm, sonnenZeitAusUhr, sonnenZeitNerv, STUDIO_SONNE_DER_REFERENZ, STUDIO_HELLE_DER_REFERENZ, uhrWiderBild, STUDIO_TUER, HERZ_MS, STUDIO_RUHE_MS, STUDIO_TAKT_MS, STUDIO_STILL_MS, STUDIO_LUECKE_MS, STUDIO_BILDTAKT_MS, STUDIO_SCHEIBE, STUDIO_LEER_SPANNE, INHALT_SCHATTEN_PP, STUDIO_WELT_MS, STUDIO_WIEDER_TAKT_MS, STUDIO_WIEDER_MS, STUDIO_SCHLUSS_MS, STUDIO_STUMM_MS, STUDIO_GLIED_MS, RB_LIB, FAHRT_LIB, STUDIO_SICHT_DATEI, studioSichtGedaechtnis, STUDIO_UHR, STUDIO_REISE, studioSeite, studioGeaendert, studioGelesenNach, studioZugGanz, studioZugWeg, studioBruchKalt, studioTakt, studioSichten, studioFelder, studioMassZeile, studioCdpFehler, STUDIO_INSTALL, STUDIO_STAND, STUDIO_LAST, studioLastZeile, studioOhneWerk, studioEingepasstOhneWerk, jahrDerReihe, stundeDerReihe, jahrInAdresse, studioSeiteDesWerks, STUDIO_SEITE_OHNE_WERK, STUDIO_RUHE, STUDIO_STEHT, STUDIO_POSE, STUDIO_SICHT, STUDIO_DAUMEN, STUDIO_REGLER, studioPoseZeile, studioCode }); // prettier-ignore
module.exports = { binden: () => { ({ Absage, SKRIPTE, TEILEN_LIB, WERKBANK, fs, opt, path, root, studioDrei } = WERKBANK_NAMEN); } }; // prettier-ignore
