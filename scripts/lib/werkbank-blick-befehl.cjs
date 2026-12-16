"use strict";
// werkbank-blick-befehl.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): blickBefehl · teilenBefehl · BLICK_SPIELER · browserAnschluss · blickSelbsttest · schubUrteil
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { AA, ABNAHME_WEG, Absage, FREMD_FENSTER_MS, PORT, WERK_CODE, WERK_LIB, WL, abnahmeBasis, abnahmeBuchen, abnahmePatch, autorName, ergebnis, fs, gitDa, gitRuf, hat, jsonAb, opt, ordnerFuer, path, root, rufe, saisonWort, schauDruck, sleep, sprossenWechsel, stimmeNeu, stundeWort, stundeZeile, tuerOrt, werkBlob, werkbankRuf, zeitAblage } = WERKBANK_NAMEN; // prettier-ignore

function schubUrteil(vor, nach, leitern, rotGesehen = null, seit = 0, jetzt = Date.now()) {
    const V = new Map(vor.sprossen || []), N = new Map(nach.sprossen || []); // prettier-ignore
    const JV = new Map(vor.sprossenJe || []), JN = new Map(nach.sprossenJe || []); // prettier-ignore
    const rotW = (w) => (w && !/^STILL: /.test(w) ? String(w).split(", ") : null);
    const urteil = new Map();
    const richte = (id) => {
        if (urteil.has(id)) return urteil.get(id);
        const v = rotW(V.get(id)), n = rotW(N.get(id)), jv = JV.get(id), jn = JN.get(id); // prettier-ignore
        // je Wort der schlechteste Wert vor ↔ nach (`[wort, wert, richtung, soll]`): schlechter heißt weiter vom Soll in seiner Richtung
        const schlechter = (jn?.masse || []).filter(([w, x, r]) => { const a = (jv?.masse || []).find((m) => m[0] === w); return a && x !== null && a[1] !== null && (r === "≤" || r === "<" ? x > a[1] : x < a[1]); }).map(([w, x]) => `${w} ${(jv.masse.find((m) => m[0] === w) || [])[1]} → ${x}`); // prettier-ignore
        const rotOrte = (jn?.orte || []).filter(([, w]) => w).map(([o]) => o);
        const kannte = new Set((jv?.orte || []).map(([o]) => o));
        const zuletzt = rotGesehen ? rotGesehen.get(id) : null;
        let u = null;
        if (leitern.has(id.replace(/ S\d+$/, ""))) u = null;
        else if (v && n && n.every((w) => v.includes(w)) && !schlechter.length) u = `stand vor deinem Tausch schon ROT (${v.join(", ")}), kein Wert schlechter`; // prettier-ignore
        else if (jv && rotOrte.length && rotOrte.every((o) => !kannte.has(o))) u = `reißt nur an Orten, die die Welt erst nach dem Tausch sah (${rotOrte.slice(0, 3).join(", ")}) — sie kippt am Ort des Spielers, nicht an deinem Kopf`; // prettier-ignore
        else if (!schlechter.length && zuletzt != null && zuletzt < seit && seit - zuletzt <= FREMD_FENSTER_MS) u = `die Welt trug sie ROT vor deinem Kopf (zuletzt vor ${Math.round((jetzt - zuletzt) / 1000)} s)`; // prettier-ignore
        const r = { eigen: !u, grund: u && `${u}, dein Kopf trägt die Leiter nicht`, schlechter };
        urteil.set(id, r);
        return r;
    };
    const aus = { eigen: [], fremd: [] };
    const nimm = (z, id) => {
        const r = richte(id);
        if (r.eigen) aus.eigen.push(r.schlechter.length ? `${z} — schlechter: ${r.schlechter.join(", ")}` : z);
        else aus.fremd.push(`${z} — ${r.grund}`);
    };
    for (const z of stimmeNeu(vor, nach, true)) {
        const m = /^Bruch-Buch: SPROSSE (\S+ S\d+) ROT: /.exec(z);
        if (m) nimm(z, m[1]);
        else aus.eigen.push(z);
    }
    for (const z of sprossenWechsel(vor.sprossen, nach.sprossen)) if (/: GRÜN → ROT/.test(z)) nimm(z, z.replace(/^SPROSSE (.+?): .*$/, "$1"));
    return aus;
}

// DIE HELLIGKEIT EINES PNG (`pngHelle(puffer)` → { mittel, max, n } in Luma 0–255, Rec. 709): 8 bit, RGB oder RGBA, ohne Zeilensprung
// — der kleine Schnappschuss der Leinwand-Mitte, an dem der Blick ein schwarzes Bild beim Namen nennt (kein Dekoder im Baum). `aus`
// [x0, y0, x1, y1] (Pixel, x1/y1 ausschließlich): nur dieser Ausschnitt zählt — die Mitte im ganzen Bild des Compositors (`leinwandMitte`)
function pngHelle(png, aus = null) {
    if (png.readUInt32BE(0) !== 0x89504e47) throw new Error("pngHelle: kein PNG");
    let o = 8, W = 0, H = 0, typ = 0, tiefe = 0; // prettier-ignore
    const idat = [];
    while (o < png.length) {
        const len = png.readUInt32BE(o), art = png.toString("latin1", o + 4, o + 8); // prettier-ignore
        if (art === "IHDR") (W = png.readUInt32BE(o + 8)), (H = png.readUInt32BE(o + 12)), (tiefe = png[o + 16]), (typ = png[o + 17]);
        if (art === "IDAT") idat.push(png.subarray(o + 8, o + 8 + len));
        o += 12 + len;
    }
    const bpp = typ === 6 ? 4 : typ === 2 ? 3 : 0;
    if (tiefe !== 8 || !bpp) throw new Error(`pngHelle: Farbtyp ${typ} · ${tiefe} bit wird nicht gelesen`);
    const roh = require("zlib").inflateSync(Buffer.concat(idat));
    const z = W * bpp;
    const [x0, y0, x1, y1] = aus ? [Math.max(0, aus[0]), Math.max(0, aus[1]), Math.min(W, aus[2]), Math.min(H, aus[3])] : [0, 0, W, H];
    if (!(x1 > x0 && y1 > y0)) throw new Error(`pngHelle: der Ausschnitt ${JSON.stringify(aus)} liegt nicht im Bild ${W} × ${H}`);
    let vor = Buffer.alloc(z), summe = 0, max = 0, nullN = 0; // prettier-ignore
    for (let y = 0; y < y1; y++) {
        const f = roh[y * (z + 1)];
        const zl = Buffer.from(roh.subarray(y * (z + 1) + 1, (y + 1) * (z + 1)));
        for (let i = 0; i < z; i++) {
            const a = i >= bpp ? zl[i - bpp] : 0, b = vor[i], c = i >= bpp ? vor[i - bpp] : 0; // prettier-ignore
            const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); // prettier-ignore
            zl[i] = (zl[i] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f]) & 255;
        }
        if (y >= y0)
            for (let x = x0; x < x1; x++) {
                const l = 0.2126 * zl[x * bpp] + 0.7152 * zl[x * bpp + 1] + 0.0722 * zl[x * bpp + 2];
                (summe += l), (max = Math.max(max, l)), (nullN += l < 0.5 ? 1 : 0);
            }
        vor = zl;
    }
    const n = (x1 - x0) * (y1 - y0);
    return { mittel: +(summe / n).toFixed(2), max: Math.round(max), n, nullN }; // (`nullN`: die Pixel mit Luma 0, `schwarzUrteil`)
}
// DIE MITTE DER LEINWAND OHNE AUSSCHNITT (treiber 4; die Seite der 4851 stand 7.12. 05:04–05:20 Z auf 32 × 18 px): `Page.captureScreenshot`
// mit `clip` stellt in Chrome die ANSICHT selbst um — content/browser/devtools/protocol/page_handler.cc `CaptureScreenshot`: im Zweig
// `if (clip)` `widget_host->GetView()->SetSize(clip × scale)`, die alte Größe kommt erst in `ScreenshotCaptured` zurück, und das nur,
// solange der Handler lebt (gebunden an `weak_factory_.GetWeakPtr()`). Ohne Sperre gegen zwei Aufnahmen und ohne Rückweg nach dem Ende
// der Sitzung: zwei, die sich überlappen, merken sich die kleine Größe als die alte; eine Sitzung, die mitten in der Aufnahme geht,
// lässt die kleine stehen. Belegt am Log der 4851: Akt 65 (die Übergabe 05:03:49 Z) hielt 2,0 s statt 0,7 s, die alte Tür löste den
// Browser, während ihr Schnappschuss (32 px breit) lief — ab Akt 68 war jeder Blick 1 KB, und kein `clearDeviceMetricsOverride` erreicht
// die Größe der Ansicht. Darum fragt NIE wieder ein Weg der Werkbank einen Ausschnitt: das kleine Bild kommt aus `Page.startScreencast`
// mit `maxWidth`/`maxHeight` (derselbe page_handler.cc: `DetermineSnapshotSize` → `video_consumer_->SetMinAndMaxFrameSize`, der
// Compositor skaliert, die Ansicht bleibt; `Disable` beim Ende der Sitzung stoppt ihn), die Mitte schneidet `pngHelle` aus.
// (rein) `breite` die Breite der Mitte in Pixeln → { methode, params } des EINEN Aufrufs, den der Selbsttest gegen Chrome stellt
const mitteWeg = (breite) => ({ methode: "Page.startScreencast", params: { format: "png", maxWidth: 2 * breite, maxHeight: 2 * breite, everyNthFrame: 1 } }); // prettier-ignore
// (rein) die Mitte der Leinwand `l` [x, y, w, h] (CSS-Pixel) im Bild `W` × `H` des Compositors, dessen Ansicht `meta` (deviceWidth,
// deviceHeight in CSS-Pixeln) trägt → [x0, y0, x1, y1] für `pngHelle`
const mitteAus = ([x, y, w, h], meta, W, H) => {
    const fx = W / (meta && meta.deviceWidth > 0 ? meta.deviceWidth : W), fy = H / (meta && meta.deviceHeight > 0 ? meta.deviceHeight : H); // prettier-ignore
    return [Math.floor((x + w / 4) * fx), Math.floor((y + h / 4) * fy), Math.max(Math.floor((x + w / 4) * fx) + 1, Math.round((x + (3 * w) / 4) * fx)), Math.max(Math.floor((y + h / 4) * fy) + 1, Math.round((y + (3 * h) / 4) * fy))]; // prettier-ignore
};
// das kleine Bild der Mitte, bis zu `folge` Bilder nacheinander (ein weiteres nur, solange `weiter(hh)` es will), jedes höchstens `fristMs`
// — `s.send(methode, params)` und `s.auf(h)` (der Hörer der Bilder, gibt seinen Abschied zurück) sind die Sitzung (puppeteer oder roh)
// → [{ mittel, max, n, nullN }] | null (kein Bild binnen der Frist: ungelesen, nie ein Urteil)
async function leinwandMitte(s, l, { breite, folge = 1, fristMs, weiter = () => false }) {
    const bilder = [];
    let weck = null;
    const ab = s.auf((f) => {
        void s.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
        bilder.push(f);
        if (weck) weck();
    });
    const naechstes = () => (bilder.length ? Promise.resolve(bilder.shift()) : Promise.race([new Promise((ja) => (weck = ja)).then(() => bilder.shift()), sleep(fristMs).then(() => null)])); // prettier-ignore
    const w = mitteWeg(breite);
    try {
        await s.send(w.methode, w.params);
        const hs = [];
        for (let i = 0; i < folge; i++) {
            const f = await naechstes();
            if (!f) return null;
            const png = Buffer.from(f.data, "base64");
            const hh = pngHelle(png, mitteAus(l, f.metadata, png.readUInt32BE(16), png.readUInt32BE(20)));
            hs.push(hh);
            if (!weiter(hh)) break;
        }
        return hs;
    } finally {
        ab();
        await s.send("Page.stopScreencast").catch(() => {});
    }
}
// DAS SCHWARZE BILD IST KEIN ERFOLG (4851 4.12.: über der Leinwand stand `#webgpu-gate`, obwohl die Welt in WebGPU zeichnete; ohne
// das Tor war die Leinwand im Schnappschuss schwarz — der Blick meldete es als Bild): ein sichtbares Tor oder eine Mitte der Leinwand
// unter BLICK_SCHWARZ (die Luma eines unbeleuchteten Bildschirms; die dunkelste Nacht trägt Himmel, Sterne, Lichter darüber) wirft
const BLICK_SCHWARZ = Object.freeze({ mittel: 2, max: 12 });
// DER ANSCHLUSS AN DEN BROWSER EINER WERKBANK (die EINE Naht für den Bild-Posten der Folge und den Slave des Studios): `/status` der
// Tür nennt das Profil der Sitzung (frei an der Tür), sein `DevToolsActivePort` den Browser-Endpunkt (der Endpunkt einer Seite weist
// eine zweite Verbindung ab). Rohes CDP, flach: wer hier spricht, hängt sich NUR an Ziele, die er selbst nennt — kein Auto-Anhängen,
// kein Halt neuer Ziele (puppeteer 24 `connect` setzt beides am ganzen Browser und fragt seinen Ziel-Filter erst NACH dem Anhängen:
// cdp/TargetManager.js `initialize` · `#onAttachedToTarget`). → { cdp(methode, parameter, sitzung), hoere(f), ende(), profil }
// EIN STUDIO HAT KEIN FENSTER (takt 11; Schöpfer 6.12. ≈ 19:00: „ihr habt das system wieder umgangen statt es robuster zu machen,
// dadurch wieder parallelprozesse“): ein Studio zieht im Reiter der Werkstatt der Welt (`studio --halter`, werkstatt-hud `R.rahmen`)
// und stirbt mit seinem Halter (`schluss` → `_werkstattSchliesse`). Jede Seite unter `/__baum/` als eigenes Fenster im Browser der
// Hauptwerkbank stammt aus b915a76f (`Target.createTarget {newWindow}`, gefallen) — die Folge, die die Tür hält, schließt sie je Takt
// und nennt sie beim Namen. → wie viele fielen
async function studioFensterFallen(sag, port = PORT) {
    const B = await browserAnschluss(port, "folge");
    try {
        const { targetInfos } = await B.cdp("Target.getTargets");
        const weg = targetInfos.filter((t) => t.type === "page" && /^https?:\/\/[^/]+\/__baum\//.test(t.url));
        for (const t of weg) await B.cdp("Target.closeTarget", { targetId: t.targetId }).catch(() => {});
        if (weg.length) sag(`${weg.length} Studio-Fenster neben der Welt fiel${weg.length > 1 ? "en" : ""} (${weg.map((t) => new URL(t.url).pathname.split("/").slice(2, 5).join("/")).join(", ")}) — ein Studio zieht im Reiter der Werkstatt, nie in einem eigenen Fenster`); // prettier-ignore
        return weg.length;
    } finally {
        B.ende();
    }
}
async function browserAnschluss(port, wer) {
    const s = await require("./welt-boot.cjs").geraetStatus(port); // (A39d) das Profil ist ein Pfad DIESES Geräts: gefragt wird seine Tür
    const profil = s && s.boot && s.boot.profil;
    if (!profil) throw new Error(`${wer}: die Werkbank :${port} nennt kein Profil — ${JSON.stringify(s).slice(0, 160)}`);
    const fremd = require("./welt-boot.cjs").profilHier(profil, fs.existsSync, port);
    if (fremd) throw new Absage(`${wer}: ${fremd}`, { hilfe: "" });
    let dt;
    try {
        dt = fs.readFileSync(path.join(profil, "DevToolsActivePort"), "utf8").split(/\r?\n/);
    } catch (e) {
        throw new Error(`${wer}: das Profil ${profil} trägt keinen DevTools-Port — ${e.message}`);
    }
    const ws = new WebSocket(`ws://127.0.0.1:${dt[0]}${dt[1]}`);
    const offen = new Map();
    const hoerer = new Set();
    let nr = 0;
    let zu = null; // der Grund, sobald die Verbindung riss
    // DIE FRAGE AN EINER TOTEN VERBINDUNG FÄLLT SOFORT, JEDE FRAGE HAT EINE FRIST (studio1 6.12.: `WebSocket.send` an einer
    // geschlossenen Verbindung verwirft still — WHATWG, undici —, die Frage stand ewig offen: der Halter :4472 hing im `schluss`, seine
    // Tür lebte weiter, der Ruf `studio terrain reihe` wartete ohne Ende). Band: puppeteer 24 `Connection.send` wirft nach dem Schließen
    // sofort „Connection closed.“, jede Frage endet nach `protocolTimeout` (Vorgabe 180 000 ms) — hier CDP_FRIST_MS, die Frist des Rufers
    const cdp = (method, params, sessionId, frist = CDP_FRIST_MS) =>
        new Promise((ja, nein) => {
            if (zu || ws.readyState !== 1) return nein(new Error(`${wer}: ${method} an einer toten Verbindung — ${zu || "der Browser der Werkbank :" + port + " ist nicht verbunden"}`)); // prettier-ignore
            const id = ++nr;
            const uhr = setTimeout(() => offen.delete(id) && nein(new Error(`${wer}: ${method} — der Browser antwortete nicht binnen ${frist / 1000} s`)), frist); // prettier-ignore
            uhr.unref?.();
            offen.set(id, { ja: (x) => (clearTimeout(uhr), ja(x)), nein: (e) => (clearTimeout(uhr), nein(e)), method });
            ws.send(JSON.stringify({ id, method, params: params || {}, ...(sessionId ? { sessionId } : {}) }));
        });
    ws.onmessage = (m) => {
        const d = JSON.parse(m.data);
        if (d.id === undefined) return hoerer.forEach((h) => h(d));
        const o = offen.get(d.id);
        if (!o) return;
        offen.delete(d.id);
        if (d.error) o.nein(new Error(`${wer}: ${o.method} — ${d.error.message}`));
        else o.ja(d.result);
    };
    await new Promise((ja, nein) => ((ws.onopen = ja), (ws.onerror = (e) => nein(new Error(`${wer}: der DevTools-Port ${dt[0]} nahm die Verbindung nicht — ${e.message || "Fehler"}`))))); // prettier-ignore
    // reißt die Verbindung, fällt jede offene Frage beim Namen, und die Hörer erfahren es (`__zu`)
    ws.onclose = () => {
        zu = `der Browser der Werkbank :${port} schloss die Verbindung`;
        for (const o of offen.values()) o.nein(new Error(`${wer}: ${zu} (${o.method})`));
        offen.clear();
        hoerer.forEach((h) => h({ method: "__zu" }));
    };
    return { cdp, hoere: (h) => hoerer.add(h), ende: () => ws.close(), profil, offen: () => !zu };
}
// die Frist EINER Frage an den Browser (ms): darüber ist sie ein Fehler beim Namen, nie ein Hänger (der Rufer des Studios wird nach
// STUDIO_STUMM_MS laut — die Frage endet davor)
const CDP_FRIST_MS = 25000;
// die Seite der Welt im Browser einer Werkbank (rein): `index.html` an der Wurzel des Servers, nie ein Studio unter /worlds/
const istWeltSeite = (url) => /^https?:\/\/[^/]+\/index\.html(?:[?#]|$)/.test(String(url || ""));

// ── DER BLICK DES SPIELERS (`blick [--gier <rad>] [--nick <rad>] [--datei f.jpg]`, fluss 5.12. nach der Vorlage der GTX
// `koordination:bericht/0512-werkzeug/blick-spieler.cjs`): ein Bild der Welt ist erst ein Befund, wenn seine Kamera bekannt ist und
// die Welt steht (DENKWEISE, Rückfall-Zeichen der GTX und Radeon). EIN Akt über `/akt` und `/eval` der Tür, kein Neustart der
// Werkbank: die Kamera der ersten Person mit Gier und Nick (ohne Angabe die des Spielers), nach BLICK_BILDER Bildern der Frame
// NACH dem letzten Pass auf die Leinwand (≤ 1280 × 720, JPEG) — Pose, Alter seit dem Laden, `_weltOffen()` und die Tür in der Antwort
// und in `<bild>.abnahme.json`. VERWEIGERT, solange ein Feld von `_weltOffen()` nicht 0 ist: kein Bild, die offenen Felder beim Namen;
// das Warten liegt beim Rufer, nie in der eval. Sicht, Gier und Nick stehen nach dem Bild wieder, wie der Spieler sie trug.
// Profis: Playwright `toHaveScreenshot` nimmt ein Bild erst, wenn zwei Bilder nacheinander gleich sind (Animationen aus, Schwelle
// 0,2 je Pixel) — feste Kamera und stehende Szene vor dem Vergleich; die Welt weht und lebt, ihr „steht“ ist `_weltOffen()` = 0
const BLICK_BILDER = 20;
// DIE KURZE SPANNE (fluss 25, Koordinator 5.12. 23:31): an der lebenden Meister-Welt steht `_weltOffen()` nie auf 0 — `leute` wuchs
// 1 274 → 1 431 in einer Minute (gelesen 23:35–23:38), der Blick wartete 120 s und fiel ohne Bild. Gewartet wird höchstens BLICK_WARTE.s
// auf die Felder, die das Bild an der Pose braucht (alle außer BLICK_HINTERGRUND — die Leute wachsen im Hintergrund nach); danach
// nimmt der Blick das Bild TROTZDEM (`trotz`) und schreibt die offenen Felder in Antwort und Abnahme. Band: Playwright
// `toHaveScreenshot` wartet 5 s auf zwei gleiche Bilder und urteilt dann, es wartet nie unbegrenzt
const BLICK_WARTE = Object.freeze({ s: 20, alleMs: 1000 });
const BLICK_HINTERGRUND = ["leute"];
// `fov` (Grad, null = wie der Spieler): die NÄHE des Blicks — das Fernglas des Spiels für die Dauer des Bilds; `_kamFov` schreibt das
// Sichtfeld nur, wenn sein Soll sich ändert (stamm/koerper-bewegung.js), der Haken setzt es je Spieler-Pass nach und nimmt es danach zurück
const BLICK_SPIELER = (gier, nick, bilder = BLICK_BILDER, trotz = false, fov = null) => `const st = r.state, TH = T || window.THREE;
    const o = typeof r._weltOffen === "function" ? r._weltOffen() || {} : null, offen = {};
    const alter = { seitLadenS: +(performance.now() / 1000).toFixed(1), spielZeit: +(+st.spielZeit || 0).toFixed(1), uhr: typeof st.timeOfDay === "number" ? +((((st.timeOfDay % 1) + 1) % 1) * 24).toFixed(2) : null, saison: st.season ?? null, phase: typeof st.seasonPhase === "number" ? +st.seasonPhase.toFixed(4) : null, welt: typeof r._weltMetaDa === "function" ? String(r._weltMetaDa().seed || "") || null : null, wetter: st.weather ?? null, sonne: typeof r._sonnenRichtung === "function" ? +((Math.asin(Math.max(-1, Math.min(1, r._sonnenRichtung().y))) * 180) / Math.PI).toFixed(1) : null };
    if (!o) return { verweigert: "die Welt trägt kein _weltOffen()", offen, alter };
    for (const k in o) if (o[k]) offen[k] = o[k];
    const weltOffen = { ...o };
    if (Object.keys(offen).length && !${!!trotz}) return { verweigert: "die Welt baut noch", offen, weltOffen, alter };
    const R = st.renderer, cam = st.camera;
    if (!R || !cam) return { verweigert: "die Welt trägt keinen Renderer oder keine Kamera", offen, weltOffen, alter };
    const vor = { modus: st.cameraMode, gier: st.yaw, nick: st.pitch, fov: cam.fov };
    const soll = { modus: "first", gier: ${gier == null ? "vor.gier" : +gier}, nick: ${nick == null ? "vor.nick" : +nick}, fov: ${fov == null ? "vor.fov" : +fov} };
    const feld = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
    const orig = R.render;
    let n = 0, fang = false, kand = null, bild = null, pk = null, pose = null;
    const haltePose = () => { cam.updateMatrixWorld(true); const p = cam.getWorldPosition(new TH.Vector3()), d = cam.getWorldDirection(new TH.Vector3());
        const L = st.playerMesh && st.playerMesh.position;
        // die Höhe der Kamera über dem TRÄGER des Kapsel-Schritts (_kapselTraegerY, derselbe Boden, auf dem der Leib steht und dem die
        // Kamera folgt; in der Luft NaN → null): das Paar vergleicht damit die Stelle des Spielers, nicht die Höhe des Geländes
        const ty = st._kapselTraegerY, ueberBoden = Number.isFinite(ty) ? +(p.y - ty).toFixed(2) : null;
        return { modus: st.cameraMode, gier: +(+st.yaw).toFixed(3), nick: +(+st.pitch).toFixed(3), fov: cam.fov, kamera: p.toArray().map((v) => +v.toFixed(2)),
            blick: d.toArray().map((v) => +v.toFixed(3)), spieler: L ? [L.x, L.y, L.z].map((v) => +v.toFixed(2)) : null, ueberBoden }; };
    try {
        if (vor.modus !== soll.modus) r.setCameraMode(soll.modus);
        st.yaw = soll.gier; st.pitch = soll.nick; feld(soll.fov);
        if (vor.modus !== soll.modus || vor.gier !== soll.gier || vor.nick !== soll.nick || vor.fov !== soll.fov) await new Promise((ok) => setTimeout(ok, 1500));
        R.render = function (szene, kamera, ...x) {
            if (kamera === cam) { feld(soll.fov); if (kand && !bild) (bild = kand), (pose = pk); if (++n === ${+bilder}) fang = true; }
            const v = orig.call(this, szene, kamera, ...x);
            // nur ein Pass auf die Leinwand zählt (nie ein Ziel wie Schatten oder Spiegel); der letzte vor dem nächsten Spieler-Pass gilt
            if (fang && !bild && !(R.getRenderTarget && R.getRenderTarget())) {
                const L = R.domElement, s = Math.min(1, 1280 / L.width, 720 / L.height), c = document.createElement("canvas");
                [c.width, c.height] = [Math.round(L.width * s), Math.round(L.height * s)];
                c.getContext("2d").drawImage(L, 0, 0, c.width, c.height);
                kand = c.toDataURL("image/jpeg", 0.9); pk = pk || haltePose();
            }
            return v; };
        const t0 = performance.now();
        // ruht die Welt unter einem Studio der Werkstatt (ihre Schleife steht), tickt der Blick sie selbst — er stirbt nie an ihr
        const ruht = () => r._werkstatt && r._werkstatt.ruhe;
        while (!bild && performance.now() - t0 < 20000) { if (ruht()) r._gameLoopTick(performance.now()); await new Promise((ok) => setTimeout(ok, ruht() ? 16 : 50)); }
    } finally {
        R.render = orig;
        [st.yaw, st.pitch] = [vor.gier, vor.nick]; feld(vor.fov);
        if (st.cameraMode !== vor.modus) r.setCameraMode(vor.modus);
    }
    const zurueck = st.cameraMode === vor.modus && st.yaw === vor.gier && st.pitch === vor.nick && cam.fov === vor.fov;
    // DER DAUMEN DES BILDS (platz7 9.12.): die Luma auf 64 × 36, dasselbe Maß wie „das Bild zeigt nichts“ — das Urteil der Serie
    // (fahrt.cjs blickSerie) liest ihn in node, ohne das JPEG zu entschlüsseln
    let daumen = null;
    if (bild) {
        const im = new Image(); im.src = bild; await im.decode();
        const k = document.createElement("canvas"); [k.width, k.height] = [64, 36];
        const g = k.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, 64, 36);
        const d = g.getImageData(0, 0, 64, 36).data; daumen = [];
        for (let i = 0; i < d.length; i += 4) daumen.push(Math.round(10 * (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2])) / 10);
    }
    return { bild, n, pose, weltOffen, alter, zurueck, vor, daumen, ...(${!!trotz} && { offen, trotz: true }) };`;
// DER BEFUND EINER ANTWORT (rein, der Selbsttest liest ihn): Bild nur aus einer Antwort ohne offenes Feld, sonst der Grund beim Namen
function blickBefund(a) {
    const e = (a && a.ergebnis) || null;
    if (!e) return { bild: null, grund: `die Tür gab kein Ergebnis — ${String((a && a.fehler) || JSON.stringify(a)).slice(0, 200)}` };
    const offen = Object.entries(e.offen || {}).filter(([, v]) => v);
    if (e.verweigert || (offen.length && !e.trotz))
        return { bild: null, grund: `VERWEIGERT: ${e.verweigert || "die Welt baut noch"}${offen.length ? ` — offen ${offen.map(([k, v]) => `${k} ${v}`).join(" · ")}` : ""}`, offen: Object.fromEntries(offen), e }; // prettier-ignore
    if (!e.bild) return { bild: null, grund: `kein Frame binnen 20 s (${e.n || 0} Bilder der Spieler-Kamera) — läuft der Loop der Welt?`, e };
    return { bild: Buffer.from(String(e.bild).split(",")[1] || "", "base64"), grund: null, e, ...(offen.length && { offen: Object.fromEntries(offen) }) };
}
// DER VERDACHT (rein, platz7 9.12.): wann ein Einzelbild lügen kann — eine Fläche (σ des Daumens unter BLICK_SERIE.flaecheSigma), eine Welt
// jünger als BLICK_VERDACHT.weltS (die Ankunft baut), ein Tausch jünger als BLICK_VERDACHT.tauschS (die Welt leitet neu ab) → [Grund]
const BLICK_VERDACHT = Object.freeze({ weltS: 120, tauschS: 10 });
const blickTauschS = (tausch) => Math.min(Infinity, ...(tausch || []).map((t) => (Number.isFinite(t.seitS) ? t.seitS : Infinity)));
function blickVerdacht({ e, tausch, flaeche }) {
    const g = [];
    if (flaeche && flaeche.leer) g.push(`Fläche (σ ${flaeche.sigma} Luma)`);
    if (e && e.alter && e.alter.seitLadenS < BLICK_VERDACHT.weltS) g.push(`Welt seit ${e.alter.seitLadenS} s`);
    const ts = blickTauschS(tausch);
    if (ts < BLICK_VERDACHT.tauschS) g.push(`Tausch vor ${ts} s`);
    return g;
}
// DAS PAAR UNTER GLEICHER UHR (A27; 11.12.: zwei Paare ungültig, die Welt-Uhr lief ≈ 3 min zwischen den Bildern, Nacht → Dämmerung):
// `blick --wie <vorher.jpg>` liest `<vorher>.abnahme.json` und stellt Uhr, Saison und Blick des Vorher im Akt (UHR_WEG), dann richtet
// `blickPaar` das Paar. Playwright 2024, page.clock.setFixedTime: Bilder vergleicht man nur unter gefrorener Uhr, Drift 0.
function blickWieLies(datei) {
    const a = path.resolve(root, datei.replace(/\.(jpe?g|png)$/i, "").replace(/\.abnahme\.json$/i, "") + ".abnahme.json");
    if (!fs.existsSync(a)) throw new Absage(`blick --wie: ${path.relative(root, a)} fehlt — nur ein Bild mit Abnahme ist ein Vorher`, { hilfe: "" }); // prettier-ignore
    return JSON.parse(fs.readFileSync(a, "utf8"));
}
function blickWie(ab) {
    const al = (ab && ab.alter) || {}, p = (ab && ab.pose) || {}; // prettier-ignore
    if (typeof al.uhr !== "number") return { grund: "die Abnahme trägt keine Uhr (alter.uhr)" };
    if (!Number.isFinite(+p.gier) || !Number.isFinite(+p.nick) || !Array.isArray(p.spieler)) return { grund: "die Abnahme trägt keine Pose (gier, nick, spieler)" }; // prettier-ignore
    return { stunde: al.uhr, saison: al.saison || null, phase: al.phase ?? null, gier: +p.gier, nick: +p.nick, spieler: p.spieler, welt: al.welt || null }; // prettier-ignore
}
// (werkzeug1 A53, rein) DER VERGLEICH STELLT SEINEN ORT SELBST: der Seed einer Welt (gelaende-core ortSaat „samen@B_L_Zma[~k]“, die
// Heimat nur „samen“) wird der Satz, der die Tür dorthin trägt — statt die Absage „erst reise“, die kein Griff erfüllen konnte (`reise x z`
// wechselt die Welt nie; A45b: 3 gültige Paare ohne Gegenstand). Band: Luo et al. 2014 (FSE, 201 Flaky-Fixes in 51 Projekten) — der
// Order-Dependent-Test, der seinen Zustand vorfindet statt ihn zu stellen, ist eine der drei Hauptklassen
function weltOrtLies(seed) {
    const s = String(seed || "");
    if (!s) return null;
    if (!s.includes("@")) return { samen: s, heim: true };
    const m = /^(.+?)@(-?\d+(?:\.\d+)?)_(-?\d+(?:\.\d+)?)_(-?\d+(?:\.\d+)?(?:e-?\d+)?)(?:~(\d+))?$/.exec(s);
    return m ? { samen: m[1], heim: false, breite: +m[2], laenge: +m[3], zeitMa: +m[4], k: m[5] ? +m[5] : 0 } : null; // prettier-ignore
}
// → null (gleich · kein Ziel · Tür ohne Seed: die Mutante blickt an der stehenden Welt) | {satz} | {grund} (anderer Planet, unlesbar)
function weltWeg(ziel, jetzt) {
    if (!ziel || !jetzt || ziel === jetzt) return null;
    const Z = weltOrtLies(ziel), J = weltOrtLies(jetzt); // prettier-ignore
    if (!Z) return { grund: `der Welt-Ort ${ziel} liest sich nicht (samen@B_L_Z)` };
    if (J && J.samen !== Z.samen) return { grund: `das Ziel ${ziel} liegt auf einem anderen Planeten als die Tür (${jetzt}) — kein Satz reist zwischen Samen` }; // prettier-ignore
    if (Z.heim) return { satz: "reise heim" };
    const zeit = !Z.zeitMa ? "" : Number.isInteger(Z.zeitMa) ? ` ${Z.zeitMa} ma` : ` ${Math.round(Z.zeitMa * 1000)} ka`;
    return { satz: `reise ${Z.breite.toFixed(2)} ${Z.laenge.toFixed(2)}${zeit}` };
}
const WELT_LESEN = "return { saison: r.state.season ?? null, welt: typeof r._weltMetaDa === 'function' ? String(r._weltMetaDa().seed || '') || null : null };"; // prettier-ignore
// trägt die Tür an `ziel` (über /satz, das wartet, bis die Welt steht) und liest nach; der NERV: steht sie danach nicht dort → Absage
// mit beiden Seeds (der Satz reiste an einen anderen Ort als den des Seeds — ein Bruch von weltWeg oder ortSaat, nie ein Paar ohne Gegenstand)
async function weltReisen(ziel, wer) {
    const lies = async () => ((await rufe("/lesen", { code: WELT_LESEN, name: wer }).catch(() => null)) || {}).ergebnis || {};
    const jetzt = await lies();
    const weg = weltWeg(ziel, jetzt.welt);
    if (!weg) return { jetzt, satz: null };
    if (weg.grund) throw new Absage(`${wer}: ${weg.grund}`, { hilfe: "" });
    console.error(`${wer.toUpperCase()} reist an den Welt-Ort ${ziel} (die Tür stand an ${jetzt.welt}): satz „${weg.satz}“`);
    const o = await rufe("/satz", { satz: weg.satz });
    const nach = await lies();
    if (nach.welt !== ziel) throw new Absage(`${wer}: NERV weltReisen — nach „${weg.satz}“ steht die Tür an ${nach.welt}, Soll ${ziel}${o && o.fehler ? ` (${o.fehler})` : ""} · Täter scripts/lib/werkbank-blick-befehl.cjs weltWeg`, { hilfe: "" }); // prettier-ignore
    return { jetzt: nach, satz: weg.satz };
}
// (A53) die Kamera steht über dem Träger des Kapsel-Schritts (`ueberBoden` aus haltePose, ein Wert, den das Bild ohnehin rechnet; Augenhöhe
// 1,6 m, DIN 33402) — null heißt sie trägt; sonst der Grund (unter dem Boden, in der Luft ohne Träger)
function poseUnten(p) {
    const u = p && p.ueberBoden;
    if (!Number.isFinite(u)) return "die Kamera hat keinen Träger unter sich (ueberBoden null: unter dem Gelände oder in der Luft)";
    return u > 0 ? null : `die Kamera steht ${(-u).toFixed(2)} m unter dem Träger`;
}
// (platz6 A134) DAS BILD STEHT, WO DER MACHER ES WILL — drei Zeugen einer Nacht (15.12.): ein `bild` nach gescheiterter Reise schoss
// still an der Heimat statt am Orogen; `+5` kam als y 5 an (PowerShell liest `+5` als Zahl 5), das Auge 68 m unter dem Boden; ein Auge bei
// y 92 unter dem Boden y 97,9. Die Pose nennt ihre Höhe absolut oder ÜBER DEM BODEN (`boden+5`, auch `'+5'`), den Planeten-Ort mit
// `--planet <B>_<L>` (oder `--planet heim`); jede Antwort nennt den Ort der Tür, ein Auge unter dem Boden ist ABSAGE mit dem Boden-Wert.
// Band: ISO 19111:2019 (Höhe trägt ihr Bezugssystem: ellipsoidisch · über Grund — eine Zahl ohne Bezug ist keine Höhe); die Regel des
// Bodens ist die EINE des Urteils (abnahme-urteil `augeUnterBoden`, A112)
const HOEHE_UEBER = /^(?:boden)?\+(\d+(?:[.,]\d+)?)$/i;
const hoeheUeber = (w) => {
    const m = HOEHE_UEBER.exec(String(w == null ? "" : w).trim());
    return m ? +m[1].replace(",", ".") : null;
};
// (platz6 A134) rein: das Höhen-Wort, das die Tür liest — `boden+5`/`+5` → `+5` (die Tür löst `+N` beim Schuss am Boden, werkbank-starte
// `boden`), jede Zahl bleibt; `bildLast` trägt es auf JEDEM Weg zum Bild (bild, schau -- bild, probe -- bild), bis hier nur `bild` (15.12.: NaN)
const hoeheWort = (w) => {
    const h = hoeheUeber(w);
    return h == null ? w : `+${h}`;
};
// rein: `--planet` → { heim } | { breite, laenge } | { grund }
function planetWort(roh) {
    if (roh == null) return null;
    const s = String(roh).trim();
    if (/^heim(at)?$/i.test(s)) return { heim: true };
    const v = s.split(/[\s,;/_]+/).map((x) => Number(x));
    return v.length === 2 && v.every(Number.isFinite) && Math.abs(v[0]) <= 90 ? { breite: v[0], laenge: v[1] } : { grund: `--planet „${s}“: Breite und Länge in Grad als EIN Wort wie im Seed („-22_170“) oder heim` }; // prettier-ignore
}
// ein Hundertstel Grad: der Seed trägt B und L mit zwei Stellen (gelaende-core `ortSaat` toFixed(2)), ±1,1 km am Äquator
const PLANET_TOL_GRAD = 0.01;
// rein: der Planeten-Ort der Tür (ihr Seed) gegen den verlangten → null (er steht dort) | der Grund mit beiden Orten
function planetAbweichung(verlangt, seed) {
    if (!verlangt) return null;
    const J = weltOrtLies(seed);
    const soll = verlangt.heim ? "die Heimat" : `${verlangt.breite} ${verlangt.laenge}`;
    if (!J) return `die Tür trägt keinen lesbaren Welt-Ort (${seed || "kein Seed"}), verlangt ${soll}`;
    if (verlangt.heim) return J.heim ? null : `die Tür steht an ${J.breite} ${J.laenge} (${seed}), verlangt ${soll}`;
    if (J.heim) return `die Tür steht an der HEIMAT (${seed}), verlangt ${soll} — die Reise dorthin kam nicht an`;
    const d = Math.max(Math.abs(J.breite - verlangt.breite), Math.abs(((((J.laenge - verlangt.laenge) % 360) + 540) % 360) - 180));
    return d > PLANET_TOL_GRAD + 1e-9 ? `die Tür steht an ${J.breite} ${J.laenge} (${seed}), verlangt ${soll} (${d.toFixed(2)}° > ${PLANET_TOL_GRAD}°)` : null; // prettier-ignore
}
// rein: das Urteil über den Planeten-Ort (EINE Regel für jeden Weg zum Bild) → null | der Grund mit dem Satz, der dorthin reist
const planetSatz = (P) => (P.heim ? "reise heim" : `reise ${P.breite} ${P.laenge}`);
function planetUrteil(P, seed) {
    const weg = planetAbweichung(P, seed);
    return weg ? `${weg} — das Bild schösse am falschen Ort und unterbleibt; erst \`satz '${planetSatz(P)}'\`` : null; // prettier-ignore
}
// rein: `--planet` REIST (platz6 A134, Koordinator 15.12. 03:07: `probe … --planet -22_170` sagte an der Heimat ab, „erst satz“ — er
// reiste von Hand, 22,6 s, und fuhr die Probe neu): steht die Tür auf DEMSELBEN Planeten an einem anderen Ort, trägt der Satz sie hin
// → null (sie steht dort, kein --planet) | { satz } | { grund } (die Tür trägt keinen lesbaren Seed: von keinem Ort reist ein Satz)
function planetReiseSatz(P, seed) {
    if (!P || P.grund || !planetAbweichung(P, seed)) return null;
    return weltOrtLies(seed) ? { satz: planetSatz(P) } : { grund: planetAbweichung(P, seed) };
}
// DAS FERNE BILD REIST AUF JEDEM WEG (rein, die Tür vor jedem `/bild`; platz6, 15.12. 02:44: `probe gelaende-core.js -- bild -282 40.6 -222 …`
// sagte an der OMEN ab, „die Kamera steht 363 m vom Spieler, jenseits der Welt“ — der Macher hielt die Tür dreimal je Beleg: probe, tausch,
// schau): ob die Tür vor einem Bild fragt, ob seine Kamera jenseits der geladenen Welt steht, und es dann als SCHAU hin und zurück trägt.
// Allein, im Akt der Probe oder jedes anderen Halters ja; nur das Bild, das eine Schau schon trägt (ihr Akt, oder die Last mit
// `fernGetragen`), nie — dort hieße die Absage: die Ankunft trug den Chunk nicht. Ohne endliche Kamera (px, pz) nichts zu fragen
function bildFernFrage(weg, b, imAkt, halterWeg) {
    if (weg !== "/bild" || !b || b.fernGetragen) return false;
    if (!Number.isFinite(Number(b.px)) || !Number.isFinite(Number(b.pz))) return false;
    return !(imAkt && halterWeg === "/schau");
}
// rein: die Höhe des Auges ist ein PLUS über dem Boden (`+5`, die Seite misst sie) — keine absolute y, die eine Regel unter den Boden läse
const hoehePlus = (py) => typeof py === "string" && /^\s*\+\s*\d/.test(py);
// rein: der Name des Bilds nach seinem Urteil — GRÜN `<name>.png`, jedes andere `<name>-rot.png` (die Leser: portraet-setzen, tausch-aus
// `bildBeleg`, lande-abnahme, diag-zug-bild, tuer-wege `griffBild`); das Begleit-JSON trägt denselben Stamm (`*-rot.abnahme.json`)
const bildAblage = (datei, u) => String(datei).replace(/(-rot)?\.png$/i, u === "GRÜN" ? ".png" : "-rot.png");
// `--planet` vor bild, schau -- bild und probe -- bild: der Seed der Tür, eine Lesung; steht sie anderswo, reist der Satz hin (/satz
// wartet, bis die Welt steht) und die zweite Lesung urteilt — die Absage bleibt dem Ort, an den kein Satz trägt — ohne Fahne nichts
async function planetStellen(wer) {
    const P = planetWort(process.argv.includes("--planet") ? opt("--planet") || "" : null);
    if (!P) return null;
    if (P.grund) throw new Absage(`${wer}: ${P.grund}`, { hilfe: "" });
    const lies = async () => {
        const o = await rufe("/lesen", { code: WELT_LESEN, name: `${wer}-planet` }).catch((e) => ({ fehler: e.message }));
        if (!o || o.fehler || !o.ergebnis) throw new Absage(`${wer}: die Tür las ihren Ort nicht — ${(o && o.fehler) || "keine Antwort"}`, { hilfe: "" }); // prettier-ignore
        const J = weltOrtLies(o.ergebnis.welt);
        console.log(`ORT DER TÜR ${o.ergebnis.welt || "?"}${J ? (J.heim ? " · Heimat" : ` · ${J.breite} ${J.laenge}`) : ""} · verlangt ${P.heim ? "Heimat" : `${P.breite} ${P.laenge}`}`); // prettier-ignore
        return o.ergebnis.welt;
    };
    let seed = await lies(), satzRot = ""; // prettier-ignore
    const R = planetReiseSatz(P, seed);
    if (R && R.grund) throw new Absage(`${wer} ROT: ${R.grund}`, { hilfe: "" });
    if (R) {
        const t0 = Date.now();
        console.error(`${wer.toUpperCase()} reist an den Ort von --planet: satz „${R.satz}“ (die Tür stand an ${seed})`);
        const s = await rufe("/satz", { satz: R.satz }).catch((e) => ({ fehler: e.message }));
        if (s && s.fehler) satzRot = ` · der Satz: ${s.fehler}`;
        seed = await lies();
        console.error(`${wer.toUpperCase()} steht nach ${((Date.now() - t0) / 1000).toFixed(1)} s an ${seed}`);
    }
    const grund = planetUrteil(P, seed);
    if (grund) throw new Absage(`${wer} ROT: ${grund}${satzRot}`, { hilfe: "" });
    return P;
}
// rein: die Höhen der Pose aus dem Boden der Welt (`boden` je Auge und Ziel, null ungemessen) → { pose, zeilen } | { grund }
function poseHoehen(a, boden) {
    const p = a.slice(0, 6), zeilen = []; // prettier-ignore
    for (const [i, wer, b] of [[1, "Auge", boden.auge], [4, "Ziel", boden.ziel]]) {
        const h = hoeheUeber(p[i]);
        if (h == null) continue;
        if (!Number.isFinite(b)) return { grund: `${wer} „${p[i]}“ über dem Boden: die Welt kennt an ${p[i - 1]} ${p[i + 1]} keinen Boden` };
        p[i] = String(+(b + h).toFixed(2));
        zeilen.push(`${wer} ${h} m über dem Boden y ${b} → y ${p[i]}`);
    }
    return { pose: p, zeilen };
}
// in der Seite: Seed, Boden an Auge und Ziel und der Befund des Auges (`__augeBoden`, ausgabe-aufnahme A112) — eine Lesung
const POSE_LESEN = (x, ya, z, lx, lz, quelle) => {
    const ab = window.__augeBoden || (0, eval)(`(${quelle})`);
    const grund = (bx, bz) => ab(bx, 0, bz).boden;
    const welt = typeof r._weltMetaDa === "function" ? String(r._weltMetaDa().seed || "") || null : null; // eslint-disable-line no-undef
    return { welt, boden: { auge: grund(x, z), ziel: grund(lx, lz) }, auge: Number.isFinite(ya) ? ab(x, ya, z) : null };
};
// DER GRIFF VOR DEM BILD: löst die Höhen, prüft Planeten-Ort und Boden, nennt den Ort — Absage, bevor die Tür zeichnet
async function poseStellen(a, wer = "bild") {
    // EIN Wort wie der Seed (`-22_170`, auch `-22,170`): die Pose der Werkbank nimmt nur das erste Wort nach einer Fahne aus
    // `--planet` reist zuerst (planetStellen, EIN Weg für bild, schau und probe), dann liest die Pose den Boden der Welt, in der sie steht
    const P = await planetStellen(wer);
    const AB = require("./ausgabe-aufnahme.cjs").augeBoden.toString();
    const lese = async (ya) => {
        const code = `return (${POSE_LESEN})(${+a[0]}, ${ya}, ${+a[2]}, ${+a[3]}, ${+a[5]}, ${JSON.stringify(AB)});`;
        const o = await rufe("/lesen", { code, name: `${wer}-pose` }).catch((e) => ({ fehler: e.message }));
        if (!o || o.fehler || !o.ergebnis) throw new Absage(`${wer}: die Tür las Boden und Ort nicht — ${(o && o.fehler) || "keine Antwort"}`, { hilfe: "" }); // prettier-ignore
        return o.ergebnis;
    };
    const L0 = await lese(hoeheUeber(a[1]) == null ? +a[1] : NaN);
    const H = poseHoehen(a, L0.boden);
    if (H.grund) throw new Absage(`${wer}: ${H.grund}`, { hilfe: "" });
    const L = hoeheUeber(a[1]) == null ? L0 : await lese(+H.pose[1]);
    const J = weltOrtLies(L.welt);
    console.log(`ORT DER TÜR ${L.welt || "?"}${J ? (J.heim ? " · Heimat" : ` · ${J.breite} ${J.laenge}`) : ""}${P ? ` · verlangt ${P.heim ? "Heimat" : `${P.breite} ${P.laenge}`}` : " · kein --planet"} · Boden am Auge y ${L0.boden.auge} · am Ziel y ${L0.boden.ziel}${H.zeilen.length ? ` · ${H.zeilen.join(" · ")}` : ""}`); // prettier-ignore
    const grund = poseUrteil(H.pose, L, P);
    if (grund) throw new Absage(`${wer} ROT: ${grund}`, { hilfe: "" });
    return H.pose;
}
// das Ziel tiefer als 2 m im Grund: das Bild sieht hinab statt nach vorn (15.12.: dreimal Draufsicht, Ziel `+5` kam als y 5 unter Boden y 97)
const ZIEL_GRUND_M = 2;
// rein: die gestellte Pose an der gelesenen Welt (`L` = { welt, boden: { auge, ziel }, auge: augeBoden am Auge }) → null | der Grund der Absage
function poseUrteil(p, L, P) {
    const weg = planetUrteil(P, L.welt);
    if (weg) return weg;
    const unter = require("./abnahme-urteil.cjs").augeUnterBoden(L.auge, +p[1]);
    if (unter) return `${unter} — ABSAGE vor dem Bild; die Höhe über dem Boden: \`bild ${p[0]} boden+5 ${p[2]} ${p.slice(3).join(" ")}\``; // prettier-ignore
    const bz = L.boden && L.boden.ziel;
    if (Number.isFinite(bz) && +p[4] < bz - ZIEL_GRUND_M) return `Ziel y ${p[4]} liegt ${(bz - +p[4]).toFixed(1)} m unter dem Boden y ${bz} — das Bild sähe in den Grund (Draufsicht); \`bild ${p.slice(0, 4).join(" ")} boden+5 ${p[5]}\``; // prettier-ignore
    return null;
}
// der Welt-Ort, den der Brief der Zeile trägt (Felder Welt/Pose der Schlange, A53) — null ohne Brief oder ohne Feld
// `--wo <bedingung>` geht vor dem Brief: der Ort des Gegenstands aus der Funktion des Kerns (werkbank-ort, A58), einmal je Prozess
let _woOrt = null;
function briefOrt() {
    const wo = opt("--wo");
    if (wo) {
        if (!_woOrt) {
            const r = require("./werkbank-ort.cjs").ortFinde(wo);
            console.log(`ORT --wo ${wo}: Welt ${r.welt} · Pose ${r.pose} · ${r.mass} · ${r.ms} ms`);
            _woOrt = { wo, welt: r.welt, pose: r.pose, uhr: r.uhr, zeile: r.zeile, gilt: r.gilt, schwelle: r.schwelle };
        }
        return _woOrt;
    }
    // (platz5 A134) Welt und Pose aus der Zeile des Laufs (brief.cjs ortDesLaufs) — das Feld des Briefs trug sie nicht in jedem Zug
    const f = autorName() ? require("./brief.cjs").ortDesLaufs(root, autorName()) : null;
    return { welt: (f && f.welt) || null, pose: (f && f.pose) || null };
}
// (A127) DAS AUTO-ZIEL: `bild --wo <ding>` bringt das Auge an Ort UND Uhr des Treffers und den Spieler zurück, wo er stand — Blinn
// 1988: die Kamera rahmt das Ziel, das Foto kehrt zum Spieler zurück; Nielsen 1993: 10 s hält die Aufmerksamkeit (Soll Frage → Bild ≤ 60 s)
const HEIM_M = 2; // m: der Spieler gilt als daheim, Pflichtenheft A127 (die Kapsel trägt ihn auf ±0,5 m, die Ankunft hebt ihn auf den Boden)
// (A130) der HIMMEL kehrt mit heim: Wetter, Wort des Spielers und Zug der Welt-Uhr (`WETTER_ZUG_SEK`) gehen in dieselbe Lesung
const HEIM_LESEN = "const p = typeof st !== 'undefined' && st.playerMesh ? st.playerMesh.position : null; return { welt: typeof r._weltMetaDa === 'function' ? String(r._weltMetaDa().seed || '') || null : null, x: p ? p.x : null, z: p ? p.z : null, wetter: r.state.weather || null, wort: r.state.wetterWort || null, zug: Math.floor(r.state.spielZeit / AnazhRealm.WETTER_ZUG_SEK) };"; // prettier-ignore
// der NERV der Heimkehr (rein, O(1), auf den zwei Lesungen, die amOrt ohnehin macht): null heißt daheim, sonst der Grund mit beiden Zahlen;
// der Himmel ist daheim, wenn das Wort des Spielers dasselbe ist und das Wetter ohne Wort nur mit einem neuen Zug der Uhr wechselte
function heimHaelt(vor, nach) {
    if (!vor || !nach) return "die Lesung vorher oder nachher fehlt";
    if (vor.welt !== nach.welt) return `die Welt stand vorher an ${vor.welt}, jetzt an ${nach.welt}`;
    if ((vor.wort || null) !== (nach.wort || null)) return `das Wort des Wetters stand vorher ${vor.wort || "frei"}, jetzt ${nach.wort || "frei"} — der Himmel kehrte nicht heim`; // prettier-ignore
    if (!vor.wort && vor.zug === nach.zug && vor.wetter !== nach.wetter) return `das Wetter stand vorher ${vor.wetter}, jetzt ${nach.wetter} im selben Zug ${vor.zug} der Uhr`; // prettier-ignore
    if (!Number.isFinite(vor.x) || !Number.isFinite(nach.x)) return null;
    const d = Math.hypot(nach.x - vor.x, nach.z - vor.z);
    return d > HEIM_M ? `der Spieler stand vorher ${vor.x.toFixed(1)},${vor.z.toFixed(1)}, jetzt ${nach.x.toFixed(1)},${nach.z.toFixed(1)} (${d.toFixed(1)} m > ${HEIM_M} m)` : null; // prettier-ignore
}
// der Akt am Ort: ohne `--wo` reist die Tür wie bisher an die Welt der Zeile und macht das Bild; mit `--wo` fährt das Bild als Schau
// (hin → Boden und Bauten stehen → /bild → zurück, die Tür hält den Spieler) zur Uhr des Treffers, und danach reist die Welt heim
// `pose` (A134): die sechs Wörter des Rufers — NACH der Reise stellt poseStellen Höhe, Planeten-Ort und Boden, oder es sagt ab
async function amOrt(ort, wer, last, pose) {
    const stellen = async () => {
        if (!pose) return;
        const p = await poseStellen(pose, wer);
        Object.assign(last, { py: +p[1], ly: +p[4] });
    };
    if (!ort || !ort.wo) {
        if (ort && ort.welt) await weltReisen(ort.welt, wer);
        await stellen();
        return rufe("/bild", last);
    }
    const t0 = Date.now();
    const lies = async () => ((await rufe("/lesen", { code: HEIM_LESEN, name: wer }).catch(() => null)) || {}).ergebnis || {};
    const vor = await lies();
    if (ort.uhr != null && last.stunde == null) Object.assign(last, { uhr: ort.uhr / 24, stunde: ort.uhr });
    if (ort.zeile) for (const z of ort.zeile) console.log(`TAFEL-ZEILE ${z}`);
    try {
        if (ort.welt) await weltReisen(ort.welt, wer);
        await stellen();
        // `blick`: die Schau dreht das Auge VOR ihrem Plateau zum Ziel — die Ankunft zählt, was das Bild sieht (V1: bauten 9 offen hinter dem Rücken)
        const blick = [+last.lx, +last.ly, +last.lz].every(Number.isFinite) ? [+last.lx, +last.ly, +last.lz] : undefined;
        // `name: "auto-ziel"` (A127): die Akt-Zeile „schau auto-ziel“ macht sie zum LESER der Tür (tuer-wege.cjs LESE_SCHAU) — sie hält das
        // Heim, stellt Spieler, Blick und Uhr zurück und geht an fremden Paaren vorbei (vorher 42,8–191,8 s Frage bis Bild, fast alles Reihe);
        // hielt sie das Heim nicht, feuert `leserSchauHaelt`
        // A160: der Sprung der Welt-Uhr (`--tage` · `--jahre`) ist eine Eingabe des AKTS — er reitet auf der Schau (die Tür stellt ihn in
        // `uhrHin` und zurück mit ihr); im inneren Bild ging er verloren (das Bild zur Uhr von jetzt, „bild --tage“ ohne WELT-UHR)
        const innen = { ...last, tage: undefined, jahre: undefined };
        return await rufe("/schau", { name: "auto-ziel", x: +last.px, z: +last.pz, blick, warteS: 30, stufen: ["boden", "bauten", "auge"], innen: { weg: "/bild", last: innen }, stunde: last.stunde, tage: last.tage, jahre: last.jahre }); // prettier-ignore
    } finally {
        const tBild = ((Date.now() - t0) / 1000).toFixed(1);
        if (vor.welt && ort.welt && vor.welt !== ort.welt) await weltReisen(vor.welt, wer).catch((e) => console.error(`HEIM ${wer}: die Rückreise brach — ${e.message}`)); // prettier-ignore
        let nach = await lies();
        if (Number.isFinite(vor.x) && Number.isFinite(nach.x) && Math.hypot(nach.x - vor.x, nach.z - vor.z) > HEIM_M) {
            await rufe("/reise", { x: +vor.x.toFixed(2), z: +vor.z.toFixed(2) }).catch((e) => console.error(`HEIM ${wer}: /reise brach — ${e.message}`)); // prettier-ignore
            nach = await lies();
        }
        const d = Number.isFinite(vor.x) && Number.isFinite(nach.x) ? Math.hypot(nach.x - vor.x, nach.z - vor.z).toFixed(1) : "?";
        console.log(`HEIM ${wer}: Welt ${nach.welt} (vorher ${vor.welt}) · Spieler ${d} m von seinem Stand · Himmel ${nach.wetter} ${nach.wort ? `Wort ${nach.wort}` : "frei"} (vorher ${vor.wetter} ${vor.wort ? `Wort ${vor.wort}` : "frei"}) · Frage bis Bild ${tBild} s, bis daheim ${((Date.now() - t0) / 1000).toFixed(1)} s`); // prettier-ignore
        const bruch = heimHaelt(vor, nach);
        if (bruch) {
            console.error(`NERV heimHaelt: ${bruch} (Schwelle ${HEIM_M} m, gleiche Welt, dasselbe Wort des Wetters) · Täter scripts/lib/werkbank-blick-befehl.cjs amOrt`);
            process.exitCode = 1;
        }
    }
}
const blickWieAkt = (wie, jetzt) => ({ stunde: wie.stunde, ...(wie.saison && jetzt && jetzt.saison !== wie.saison && { saison: wie.saison }) }); // prettier-ignore
// das Urteil des Paars ist `paarGleich` der Mappe (Schwellen PAAR: Kamera 0,5 m, Blick 0,035 rad, Uhr 0,1 h) — hier nur die Zahlen dazu
function blickPaar(vorher, nachher) {
    const { paarGleich, PAAR } = require("./mappe.cjs");
    const u = paarGleich(vorher, nachher), ua = ((vorher || {}).alter || {}).uhr, ub = ((nachher || {}).alter || {}).uhr; // prettier-ignore
    const d = Math.abs(ub - ua) % 24, dUhr = Number.isFinite(d) ? Math.round(Math.min(d, 24 - d) * 600) / 10 : null; // prettier-ignore
    const pa = ((vorher || {}).alter || {}).phase, pb = ((nachher || {}).alter || {}).phase; // prettier-ignore
    const dPhase = Number.isFinite(pa) && Number.isFinite(pb) ? +Math.abs(pb - pa).toFixed(4) : null;
    return { ok: !!u.gleich, dUhr, dPhase, grund: u.grund || null, zeile: `PAAR ${u.gleich ? "gültig" : "UNGÜLTIG"} · ΔUhr ${dUhr} min (Band ${PAAR.uhrH * 60} min)${dPhase == null ? "" : ` · ΔPhase ${dPhase}`}${u.gleich ? "" : ` · ${u.grund}`}` }; // prettier-ignore
}
async function blickBefehl() {
    const t0 = Date.now();
    const zahl = (k) => (opt(k) == null ? null : Number(opt(k)));
    const wieDatei = opt("--wie");
    const vorher = wieDatei ? blickWieLies(wieDatei) : null;
    const wie = vorher ? blickWie(vorher) : null;
    if (wie && wie.grund) throw new Absage(`blick --wie ${wieDatei}: ${wie.grund} — das Paar kann die Uhr nicht halten`, { hilfe: "" });
    const [gier, nick] = [zahl("--gier") ?? (wie && wie.gier), zahl("--nick") ?? (wie && wie.nick)];
    if ([gier, nick].some((v) => v !== null && !Number.isFinite(v))) throw new Absage("blick: --gier und --nick nehmen Radiant (Zahl)");
    // `--fov <grad>`: die Nähe des Blicks (5 … 120°); ohne das Wort bleibt das Sichtfeld des Spielers
    const fov = zahl("--fov");
    if (fov !== null && !(fov >= 5 && fov <= 120)) throw new Absage("blick: --fov nimmt Grad zwischen 5 und 120 (das Fernglas des Spiels trägt 25)");
    const akt = await rufe("/akt").catch((e) => ({ fehler: e.message, absage: e instanceof Absage }));
    if (akt.fehler) throw new (akt.absage ? Absage : Error)(`blick: die Tür ${tuerOrt("/eval")} antwortet nicht — ${akt.fehler}`, { hilfe: "" });
    // die Saison reist nur, wenn sie wechselt: `setSeason` springt die Phase in die Mitte der Jahreszeit (bild-himmel setSeason)
    // A53: der Welt-Ort des Vorher (oder ohne --wie der der Zeile im Brief) wird gestellt, nie vorgefunden — ohne Ziel blickt er wie heute
    const ziel = (wie && wie.welt) || briefOrt().welt;
    const { jetzt } = ziel || wie ? await weltReisen(ziel, "blick") : { jetzt: null };
    const uhrAkt = wie ? blickWieAkt(wie, jetzt) : { stunde: stundeWort(), saison: saisonWort() };
    // (A65) die Abnahme trägt, was der Rufer an der Linie maß (`antwortLesen` welt-boot.cjs): ein Bild einer stehenden Tür heißt es selbst
    const tuer = { welt: akt.welt ? String(akt.welt).slice(0, 10) : null, halter: akt.halter || null, ungebucht: (akt.tausch || []).filter((t) => !t.gebucht).map((t) => `${t.nr} ${t.autor} ${t.datei}`), linieVoraus: akt.linieVoraus || null }; // prettier-ignore
    // DER BLICK WARTET LESEND, NIE ABGEWIESEN (fluss 24; Meister 5.12.: ein Blick fiel 35-mal „die Welt baut noch“ — jeder Versuch ein
    // Akt in der Reihe): solange `_weltOffen()` ein Feld trägt, fragt der Rufer neben der Reihe (`/lesen`, je BLICK_WARTE.alleMs) und
    // nimmt die Tür erst, wenn die Welt steht; bis `--warte` s (BLICK_WARTE.s). Band: Kubernetes readiness — der Verkehr geht erst an
    // einen Dienst, der bereit IST, die Probe fragt, nie der Auftrag
    const warteBis = t0 + 1000 * Number(opt("--warte", BLICK_WARTE.s));
    let B = null, abgewiesen = 0, gesagt = 0; // prettier-ignore
    for (;;) {
        const w = await rufe("/lesen", { code: `const o = typeof r._weltOffen === 'function' ? r._weltOffen() || {} : {}; return Object.fromEntries(Object.entries(o).filter((e) => e[1] && !${JSON.stringify(BLICK_HINTERGRUND)}.includes(e[0])));`, name: "blick-steht" }).catch((e) => ({ fehler: e.message })); // prettier-ignore
        const offen = w && w.ergebnis && Object.keys(w.ergebnis).length ? w.ergebnis : null;
        const trotz = Date.now() > warteBis;
        if (!offen || trotz) {
            // `gier`/`nick` reisen beim Namen mit: über den Raum baut der Wächter dort den Code aus ihnen (tuer1, RAUM_RUF.evalNamen)
            const roh = await rufe("/eval", { code: BLICK_SPIELER(gier, nick, BLICK_BILDER, true, fov), name: "blick-spieler", ...uhrAkt, gier, nick, fov }); // prettier-ignore
            B = Object.assign(blickBefund(roh), { stunde: (roh && roh.stunde) || null });
            if (B.bild || !B.offen || trotz) break;
            abgewiesen++;
        } else if (Date.now() - gesagt > 15000) {
            console.error(`BLICK ${tuerOrt("/eval")} wartet lesend auf die stehende Welt — offen ${Object.entries(offen).map(([k, v]) => `${k} ${v}`).join(" · ")} (seit ${Math.round((Date.now() - t0) / 1000)} s, bis ${Math.round((warteBis - t0) / 1000)} s)`); // prettier-ignore
            gesagt = Date.now();
        }
        await sleep(BLICK_WARTE.alleMs);
    }
    if (abgewiesen) console.error(`BLICK ${tuerOrt("/eval")}: ${abgewiesen}× nach dem Lesen doch offen (die Welt regte sich zwischen Lesen und Akt)`);
    const e = B.e || {};
    const al = e.alter ? `Welt seit ${e.alter.seitLadenS} s geladen, Spielzeit ${e.alter.spielZeit} s` : "Alter unbekannt";
    const lv = tuer.linieVoraus;
    // (platz8, A159) der Nerv der Seiten: trägt das Gedächtnis der Welt eine Entwurf-Seite an einem anderen sha als die Linie, an der sie steht
    const el = WERKBANK_NAMEN.entwurfLinieZeile ? WERKBANK_NAMEN.entwurfLinieZeile(akt.entwurfLinie, akt.welt) : null;
    const tz = `Tür: Welt ${tuer.welt || "?"}${el ? ` · ${el}` : ""}${lv && lv.spaet ? ` · LINIE VORAUS ${lv.hinter} Köpfe hinter ${lv.linie} seit ${Math.round(lv.alterS / 60)} min — das Bild zeigt die alte Welt` : ""}${tuer.halter ? ` · hielt Akt ${tuer.halter.nr} ${tuer.halter.autor} · ${tuer.halter.was}` : ""}${tuer.ungebucht.length ? ` · ungebucht ${tuer.ungebucht.join(", ")}` : " · kein ungebuchter Tausch"}`; // prettier-ignore
    if (!B.bild) {
        console.log(`BLICK ${tuerOrt("/eval")} ${B.grund} · ${al} · ${tz} — erneut rufen, wenn die Welt steht`);
        process.exitCode = 2;
        return;
    }
    const datei = zeitAblage(opt("--datei", ""), "blick", "jpg");
    ordnerFuer(datei);
    fs.writeFileSync(datei, B.bild);
    const p = e.pose || {};
    // A53 DER NERV DES GESTELLTEN ORTS: ein Blick am Welt-Ort einer Zeile gilt nur, wenn die Kamera ÜBER dem Träger steht (11.12.: nach
    // „reise 22.49 -139.20“ stand sie unter dem Boden, das Paar hieß gültig und trug keinen Gegenstand) — ohne Ziel blickt er wie heute
    const unten = ziel ? poseUnten(p) : null;
    if (unten) throw new Absage(`blick: NERV Pose — ${unten} am Welt-Ort ${ziel} (Bild ${datei}); \`bild ${(briefOrt().pose || "<px py pz lx ly lz>").split(/[,>]/).join(" ")}\` stellt den Spieler über die gebaute Fläche`, { hilfe: "" }); // prettier-ignore
    // A59 DIE FREMDE POSE: hielt zuletzt ein ANDERER Macher die Tür und steht die Kamera > 2 m neben der Pose der Zeile (oder hat die
    // Zeile keine), heißt der Blick den Halter beim Namen — 12.12.: ein Bildpaar trug den Gras-Hang des Vorgängers statt der Küste
    const name = (a) => String(a || "").split("@")[0];
    const fremd = tuer.halter && tuer.halter.autor && name(tuer.halter.autor) !== name(process.env.WERKBANK_AUTOR) ? tuer.halter.autor : null;
    if (fremd && !wie) {
        const soll = briefOrt().pose ? String(briefOrt().pose).split(">")[0].split(",").map(Number) : null;
        const k = Array.isArray(p.kamera) ? p.kamera : null;
        const weg = soll && k && Number.isFinite(soll[0]) && Number.isFinite(soll[2]) ? Math.hypot(k[0] - soll[0], k[2] - soll[2]) : null;
        if (weg == null || weg > 2) throw new Absage(`blick: die Pose der Tür stammt von ${fremd} (Akt ${tuer.halter.nr} · ${tuer.halter.was})${weg != null ? `, ${Math.round(weg)} m neben der Pose der Zeile` : ", die Zeile nennt keine Pose"} — \`bild --wo <bedingung>\` stellt den Ort, dann blick (Bild ${datei})`, { hilfe: "" }); // prettier-ignore
    }
    // DER BLICK ALS SERIE BEI VERDACHT (platz7 9.12., fahrt.cjs `blickSerie`): zeigt das Bild eine Fläche, ist die Welt jung oder ein
    // Tausch frisch, nimmt der Griff dieselbe Pose noch zweimal über ≥ 2 s und einmal die Gegenrichtung (Gier + π) — ein gesunder Blick
    // bleibt EIN Bild. Bis hier ging die braune Fläche an der OMEN (17:21–17:34, Gier −0,92) als „Schleier der Blende“ an einen Macher
    const FS = require("./fahrt.cjs");
    const verdacht = blickVerdacht({ e, tausch: akt.tausch, flaeche: FS.flaeche(e.daumen) });
    let serie = null;
    if (hat("serie")) verdacht.push("--serie");
    if (verdacht.length && !hat("einzeln")) {
        const nimm = async (g, n) => blickBefund(await rufe("/eval", { code: BLICK_SPIELER(g, n, BLICK_BILDER, true, fov), name: "blick-spieler", ...uhrAkt, gier: g, nick: n, fov })); // prettier-ignore
        const bilder = [{ b: B, t: Date.now() }];
        while (bilder.length < FS.BLICK_SERIE.n) {
            await sleep(1000);
            const b = await nimm(p.gier, p.nick);
            if (!b.bild) break;
            bilder.push({ b, t: Date.now() });
        }
        // der Gegen-Blick spiegelt die Sicht durch das Auge: Gier + π, Nick − (der Himmel über dir ↔ der Boden unter dir)
        const gegen = await nimm(+(((p.gier + Math.PI + Math.PI) % (2 * Math.PI)) - Math.PI).toFixed(3), -p.nick || 0);
        const vorn = datei.replace(/\.(jpe?g|png)$/i, "");
        const dateien = bilder.slice(1).map((x, i) => (fs.writeFileSync(`${vorn}-s${i + 2}.jpg`, x.b.bild), `${vorn}-s${i + 2}.jpg`));
        if (gegen.bild) fs.writeFileSync(`${vorn}-gegen.jpg`, gegen.bild), dateien.push(`${vorn}-gegen.jpg`); // prettier-ignore
        const u = FS.blickSerie({ serie: bilder.map((x) => (x.b.e || {}).daumen), gegen: gegen.bild ? (gegen.e || {}).daumen : null, dauerS: (bilder[bilder.length - 1].t - bilder[0].t) / 1000 }); // prettier-ignore
        serie = { verdacht, urteil: u.urteil, zeile: u.zeile, dBild: u.dBild, sigma: u.flaechen.map((f) => f && f.sigma), gegenSigma: u.gegen && u.gegen.sigma, dateien }; // prettier-ignore
    }
    // DER BELEG DES BILDS (werk 2, das Abnahme-Buch): was die Welt von diesem Autor trug (`/akt` tausch, je Datei der jüngste Blob) und
    // der Code, mit dem dieser Akt lief — die Werkbank und ihre Bibliothek, dazu jede Datei des Baums, die vom Kopf der Welt abweicht
    const traegt = {};
    for (const t of akt.tausch || []) if (t.autor === autorName() && t.blob) traegt[t.datei] = t.blob;
    const code = { "scripts/werkbank.cjs": WERK_CODE, ...Object.fromEntries(WERK_LIB()) };
    const ab = akt.welt ? gitDa("diff", "--name-only", "--no-renames", String(akt.welt)) : null;
    // die Änderung je Datei gegen die Linie unter dem Baum (`abnahmeBasis`: der Ref des Baums aus `lande`, origin/welt, FETCH_HEAD, der
    // Kopf der Welt) — sie trägt das Bild über ein Umsetzen auf eine weitergelaufene Linie (`landeAbnahme`). JEDE Datei der eigenen
    // Änderung steht im Code des Bilds (werk 5): kennt der Klon den Kopf der Welt nicht, fiel sie bis hier aus dem Beleg
    const basis = abnahmeBasis({ welt: akt.welt });
    const eigen = basis ? WERKBANK_NAMEN.baumAenderung(basis) : []; // mit den NEUEN Dateien der Platte (platz5 C51)
    for (const d of [...(ab && ab.status === 0 ? ab.stdout.split("\n").filter(Boolean) : []), ...eigen]) code[d] = fs.existsSync(path.join(root, d)) ? werkBlob(fs.readFileSync(path.join(root, d))) : ABNAHME_WEG; // prettier-ignore
    const zeile ={ bild: datei, wann: new Date().toISOString(), port: PORT, autor: autorName(), pose: p, alter: e.alter, weltOffen: e.weltOffen, ...(B.offen && { offen: B.offen }), zurueck: e.zurueck, vor: e.vor, tuer, bilder: e.n, ...(B.stunde && { stunde: B.stunde }), ...(serie && { serie }), traegt, code }; // prettier-ignore
    const paar = vorher ? blickPaar(vorher, zeile) : null;
    if (paar) zeile.wie = { vorher: wieDatei, ...paar };
    const abnahme = datei.replace(/\.(jpe?g|png)$/i, "") + ".abnahme.json";
    jsonAb(abnahme, zeile);
    const patch = abnahmePatch(basis, eigen);
    abnahmeBuchen({ art: "blick", tuer: PORT, welt: tuer.welt, bild: datei, abnahme, traegt, code, patch });
    console.log(`BLICK ${tuerOrt("/eval")} ${datei} (${Math.round(B.bild.length / 1024)} KB, ${Date.now() - t0} ms) · Pose ${p.modus} Gier ${p.gier} Nick ${p.nick} fov ${p.fov} · Kamera ${(p.kamera || []).join(",")} → ${(p.blick || []).join(",")} · Spieler ${(p.spieler || []).join(",")}`); // prettier-ignore
    const of = Object.entries(B.offen || {}).map(([k, v]) => `${k} ${v}`).join(" · ");
    console.log(`  ${al} · ${of ? `TROTZ OFFEN nach ${Math.round((warteBis - t0) / 1000)} s: ${of}` : `_weltOffen() alle 0 (${Object.keys(e.weltOffen || {}).length} Felder)`} · Sicht ${e.zurueck ? "zurück wie vorher" : "NICHT zurück"} (${e.vor.modus}, Gier ${(+e.vor.gier).toFixed(3)}, Nick ${(+e.vor.nick).toFixed(3)}) · ${tz}`); // prettier-ignore
    stundeZeile(B);
    if (paar) console.log(`  ${paar.zeile} · Vorher ${wieDatei}`);
    // DIE SERIE SPRICHT ZULETZT: LEER ist ein Bruch (Exit 1), IM ÜBERGANG kein Befund (Exit 2, erneut blicken), VERDECKT ein Ding vor dem Auge
    if (serie) console.log(`  ${serie.zeile} · Verdacht: ${serie.verdacht.join(" · ")} · Bilder ${serie.dateien.map((d) => path.basename(d)).join(", ")}`); // prettier-ignore
    else if (e.daumen) console.log(`  EIN BILD (kein Verdacht: σ ${(FS.flaeche(e.daumen) || {}).sigma}, Welt ${e.alter ? e.alter.seitLadenS : "?"} s, jüngster Tausch ${blickTauschS(akt.tausch)} s) — --einzeln nimmt nie eine Serie`); // prettier-ignore
    else console.log("  OHNE DAUMEN: die Tür baut den Blick aus einem älteren Code (kein daumen) — kein Urteil der Serie");
    if (!e.zurueck || (B.stunde && !B.stunde.ok) || (paar && !paar.ok) || (serie && serie.urteil === "LEER")) process.exitCode = 1;
    else if (serie && serie.urteil === "IM ÜBERGANG") process.exitCode = 2;
}
function blickSelbsttest() {
    const f = [];
    const a = blickBefund({ ergebnis: { verweigert: "die Welt baut noch", offen: { chunks: 3, wald: 1 }, bild: "data:image/jpeg;base64,AAAA" } });
    if (a.bild || !/chunks 3/.test(a.grund) || !/wald 1/.test(a.grund)) f.push(`ein offenes Feld gab ${a.bild ? "ein Bild" : "keinen Namen"}: ${a.grund}`);
    const b = blickBefund({ ergebnis: { offen: { karten: 2 }, bild: "data:image/jpeg;base64,AAAA" } });
    if (b.bild || !/karten 2/.test(b.grund)) f.push(`ein offenes Feld ohne Wort gab ein Bild: ${b.grund}`);
    const c = blickBefund({ ergebnis: { offen: {}, bild: "data:image/jpeg;base64,/9j/AA==", n: 21 } });
    if (!c.bild || c.bild[0] !== 0xff || c.grund) f.push("die stehende Welt gab kein Bild");
    const d = blickBefund({ ergebnis: { offen: { leute: 1403, chunks: 2 }, trotz: true, bild: "data:image/jpeg;base64,/9j/AA==", n: 21 } });
    if (!d.bild || !d.offen || d.offen.leute !== 1403) f.push("nach der kurzen Spanne gab die offene Welt kein Bild oder verschwieg ihre Felder");
    if (blickBefund({ fehler: "eval brach" }).bild) f.push("ein Fehler der Tür gab ein Bild");
    // --wie (A27): die Uhr des Vorher reist, die gleiche Saison nicht (Phase), ohne Uhr verweigert; das Paar 3 min daneben bricht
    const V = { alter: { uhr: 23.98, saison: "winter", phase: 0.81 }, pose: { gier: 3.1, nick: -0.2, spieler: [10, 5, 20], kamera: [10, 6.6, 20] } };
    const w1 = blickWie(V), k1 = blickWieAkt(w1, { saison: "winter" }), k2 = blickWieAkt(w1, { saison: "summer" }); // prettier-ignore
    if (k1.stunde !== 23.98 || "saison" in k1 || k2.saison !== "winter" || w1.gier !== 3.1) f.push(`--wie stellte die Uhr des Vorher nicht: ${JSON.stringify([k1, k2])}`); // prettier-ignore
    if (!blickWie({ pose: V.pose }).grund || !blickWie({ alter: V.alter }).grund) f.push("--wie nahm eine Abnahme ohne Uhr oder Pose");
    if (poseUnten({ ueberBoden: 1.6 }) || !poseUnten({ ueberBoden: -3.2 }) || !poseUnten({ ueberBoden: null })) f.push("NERV Pose: die Kamera unter dem Träger blieb still oder die tragende feuerte"); // prettier-ignore
    const gut = blickPaar(V, { alter: { ...V.alter, uhr: 0.02 }, pose: { ...V.pose, gier: 3.1 - 2 * Math.PI } });
    const lief = blickPaar(V, { alter: { ...V.alter, uhr: 23.98 + 0.1 }, pose: { ...V.pose, kamera: [10, 6.6, 21] } });
    if (!gut.ok || lief.ok || !/ΔUhr 6 min/.test(lief.zeile) || !/Kamera 1.00 m/.test(lief.zeile) || gut.dUhr !== 2.4) f.push(`das Paar-Urteil irrte: ${gut.zeile} | ${lief.zeile}`); // prettier-ignore
    // (werkzeug1 A53) der Welt-Ort wird gestellt: Ort-Welt → „reise B L [Zeit]“, Heimat → „reise heim“, anderer Samen → Grund,
    // gleich/ohne Ziel/Tür ohne Seed → null (die Mutante „Zeile ohne Welt-Feld“ blickt an der stehenden Welt wie heute); das Paar fällt
    const VH = { ...V, alter: { ...V.alter, welt: "anazh-realm-seed" } }, kr = "anazh-realm-seed@8.64_-126.46_0"; // prettier-ignore
    const wege = [
        [kr, "anazh-realm-seed", "reise 8.64 -126.46"],
        ["anazh-realm-seed@22.49_-139.20_250", kr, "reise 22.49 -139.20 250 ma"],
        ["anazh-realm-seed@22.49_-139.20_0.5", kr, "reise 22.49 -139.20 500 ka"],
        ["anazh-realm-seed", kr, "reise heim"],
    ];
    for (const [z, j, soll] of wege) if ((weltWeg(z, j) || {}).satz !== soll) f.push(`weltWeg ${z} von ${j}: ${JSON.stringify(weltWeg(z, j))} statt „${soll}“`); // prettier-ignore
    if (!(weltWeg("anderer-samen@1.00_2.00_0", kr) || {}).grund || !(weltWeg("kaputt@x", kr) || {}).grund) f.push("weltWeg reiste zu einem anderen Planeten oder einem unlesbaren Ort"); // prettier-ignore
    if (weltWeg(kr, kr) || weltWeg(null, kr) || weltWeg(kr, null) || weltWeg(blickWie(V).welt, kr)) f.push("weltWeg reiste ohne Ziel, ohne Seed der Tür oder am Ziel"); // prettier-ignore
    if (blickWie(VH).welt !== "anazh-realm-seed") f.push("blickWie verlor den Welt-Ort des Vorher");
    if (blickPaar(VH, { ...VH, alter: { ...VH.alter, welt: kr } }).ok) f.push("das Paar über zwei Welt-Orte stand gültig");
    if (blickBefund({ ergebnis: { offen: {}, bild: null, n: 0 } }).bild) f.push("eine Antwort ohne Frame gab ein Bild");
    // DER VERDACHT (platz7 9.12.): die Fläche der OMEN (σ 1,44), die junge Welt und der frische Tausch rufen die Serie, die stehende Welt nie
    const alt = { alter: { seitLadenS: 1409.6 } };
    if (blickVerdacht({ e: alt, tausch: [{ seitS: 575 }], flaeche: { leer: true, sigma: 1.44 } }).length !== 1) f.push("die Fläche der OMEN rief keine Serie");
    if (blickVerdacht({ e: alt, tausch: [{ seitS: 575 }], flaeche: { leer: false, sigma: 39 } }).length) f.push("die stehende Welt rief eine Serie");
    if (!blickVerdacht({ e: { alter: { seitLadenS: 30 } }, tausch: [], flaeche: null }).length) f.push("die junge Welt rief keine Serie");
    if (!blickVerdacht({ e: alt, tausch: [{ seitS: 575 }, { seitS: 3 }], flaeche: null }).length) f.push("der frische Tausch rief keine Serie");
    // die Welt-Seite, nie ein Studio-Slave im selben Browser
    if (!istWeltSeite("http://localhost:4396/index.html") || !istWeltSeite("http://127.0.0.1:4490/index.html?welt=1")) f.push("istWeltSeite erkennt die Welt nicht");
    if (istWeltSeite("http://127.0.0.1:53766/worlds/portale/index.html") || istWeltSeite("about:blank")) f.push("istWeltSeite nahm ein Studio oder eine leere Seite");
    try {
        new Function("r", "T", "return (async () => {" + BLICK_SPIELER(0.5, -0.1) + "\n})()");
        new Function("r", "T", "return (async () => {" + BLICK_SPIELER(null, null) + "\n})()");
        new Function("r", "T", "return (async () => {" + BLICK_SPIELER(null, null, BLICK_BILDER, true) + "\n})()");
        new Function("r", "T", "return (async () => {" + BLICK_SPIELER(0.5, -0.1, BLICK_BILDER, true, 25) + "\n})()");
        if (!/fov: 25 \}/.test(BLICK_SPIELER(0, 0, BLICK_BILDER, true, 25)) || !/fov: vor\.fov \}/.test(BLICK_SPIELER(0, 0))) f.push("der Blick trägt das Sichtfeld nicht: --fov 25 steht nicht im Soll oder ohne das Wort bleibt nicht das des Spielers");
    } catch (e) {
        f.push(`der Code des Blicks lässt sich nicht lesen: ${e.message}`);
    }
    // (A39d) der Pfad eines Geräts wird an seinem Gerät gelesen: `/status` mit `GERAET_HIER` bleibt an jedem Heim hier (null); die Mutante
    // „das Profil reist“ (ohne Wahl) geht am Meister-Heim an die Tausch-Tür und muss feuern; der Nerv geraet-reist feuert am fremden Pfad
    const WB = require("./welt-boot.cjs");
    const tausch = { host: "LAPTOP-OMEN", port: 4851 };
    const heime = { "Heim Meister": { host: null, port: 4496, quelle: "Heim Radeon", tausch }, "Heim OMEN": { host: "LAPTOP-OMEN", port: 4851, quelle: "Heim OMEN" }, "ohne Heim": { host: null, port: 4496, quelle: "Standard" }, "--geraet": { host: "LAPTOP-OMEN", port: 4851, quelle: "--geraet", tausch } }; // prettier-ignore
    for (const [name, z] of Object.entries(heime)) if (WB.fernDesRufs(() => z, "/status", WB.GERAET_HIER, null) !== null) f.push(`geraet-reist: /status mit GERAET_HIER verließ das Gerät (${name})`);
    if (WB.fernDesRufs(() => heime["Heim Meister"], "/status", null, null) !== "LAPTOP-OMEN") f.push("Mutante „das Profil reist“ feuert nicht: /status ohne Wahl blieb am Meister-Heim hier — der Fall prüft nichts");
    if (!WB.profilHier("X:/nirgends/profil", () => false, 4496)) f.push("der Nerv geraet-reist schwieg am fremden Profil");
    if (WB.profilHier("C:/hier/profil", () => true, 4496) !== null) f.push("der Nerv geraet-reist feuerte am eigenen Profil");
    // (platz6 A134) DIE SECHS BILDER DER NACHT (15.12.): je Zeuge die Wörter des Rufers, der Boden an Auge und Ziel, der Seed der Tür,
    // das verlangte `--planet` und was geschehen MUSS (bild = am richtigen Ort über dem Boden, ROT = Absage vor dem Bild)
    if (hoeheUeber("boden+5") !== 5 || hoeheUeber("+2,5") !== 2.5 || hoeheUeber("5") !== null || hoeheUeber("-5") !== null) f.push("hoeheUeber liest die Höhe über dem Boden falsch"); // prettier-ignore
    if (planetWort("-22_170").breite !== -22 || !planetWort("heim").heim || !planetWort("-22").grund) f.push("planetWort liest den Ort falsch");
    const orogen = "anazh-realm-seed@-22.00_170.00_0", heimat = "anazh-realm-seed"; // prettier-ignore
    if (planetAbweichung({ breite: -22, laenge: 170 }, orogen) || planetAbweichung({ breite: -22.004, laenge: -190 }, orogen)) f.push("planetAbweichung schlug am verlangten Ort an (Rundung oder Längen-Sprung)"); // prettier-ignore
    if (!planetAbweichung({ breite: -22, laenge: 170 }, "anazh-realm-seed@-21.90_170.00_0")) f.push("planetAbweichung schwieg 0,1° daneben");
    const nacht = [
        ["heim statt Orogen", ["1586", "170", "378", "1600", "80", "250"], { auge: 97, ziel: 78 }, heimat, "-22_170", "ROT"],
        ["+5 kam als y 5", ["1586", "boden+30", "378", "1600", "+5", "250"], { auge: 73, ziel: 73 }, orogen, "-22_170", "bild"],
        ["Auge 92 unter 97,9", ["1586", "92", "378", "1600", "80", "250"], { auge: 97.9, ziel: 78 }, orogen, "-22_170", "ROT"],
        ["Draufsicht 1", ["1586", "boden+30", "378", "1600", "boden+5", "250"], { auge: 97, ziel: 97 }, orogen, "-22_170", "bild"],
        ["Draufsicht 2", ["1586", "boden+30", "378", "1600", "boden+5", "250"], { auge: 97, ziel: 99 }, orogen, null, "bild"],
        ["Draufsicht 3", ["1586", "boden+30", "378", "1600", "5", "250"], { auge: 97, ziel: 97 }, orogen, null, "ROT"],
    ];
    // die Welt am Auge wie `augeBoden` sie meldet (Fest unter der Fläche)
    const weltAm = (boden, y) => ({ augeUeberBoden: +(y - boden).toFixed(2), boden, bodenQuelle: "gesetz", imFels: y < boden });
    const nachtLauf = (hoehen, urteil) => nacht.filter(([name, w, boden, seed, planet, soll]) => {
        const H = hoehen(w, boden);
        const ist = H.grund ? "ROT" : urteil(H.pose, { welt: seed, boden, auge: weltAm(boden.auge, +H.pose[1]) }, planetWort(planet)) ? "ROT" : "bild"; // prettier-ignore
        return ist !== soll && name;
    }).length;
    const falsch = nachtLauf(poseHoehen, poseUrteil);
    if (falsch) f.push(`die Nacht: ${falsch} von ${nacht.length} Bildern am falschen Ort oder unter dem Boden (Soll 0)`);
    // Mutanten: „+5 als y 5“ (die Höhe ohne Bezug), „Ort blind“ (kein Planeten-Ort), „Ziel blind“ (die Draufsicht geht durch)
    const ohneBezug = (w) => ({ pose: w.map((x) => String(Number(String(x).replace(/^boden/i, "")))), zeilen: [] });
    if (!nachtLauf(ohneBezug, poseUrteil)) f.push("Mutante „+5 als y 5“ feuert nicht: die Höhe ohne Bezug stellte dieselben Bilder");
    if (!nachtLauf(poseHoehen, (p, L) => poseUrteil(p, L, null))) f.push("Mutante „Ort blind“ feuert nicht: das Bild an der Heimat ging durch");
    if (!nachtLauf(poseHoehen, (p, L, P) => poseUrteil(p, { ...L, boden: { auge: L.boden.auge, ziel: null } }, P))) f.push("Mutante „Ziel blind“ feuert nicht: die Draufsicht ging durch"); // prettier-ignore
    if (!/Boden bei y 97\.9/.test(poseUrteil(["1586", "92", "378", "1600", "80", "250"], { welt: orogen, boden: { auge: 97.9, ziel: 78 }, auge: weltAm(97.9, 92) }, null) || "")) f.push("die Absage unter dem Boden nennt den Boden-Wert nicht"); // prettier-ignore
    if (poseHoehen(["1", "boden+5", "2", "3", "4", "5"], { auge: null, ziel: 0 }).grund == null) f.push("poseHoehen stellte eine Höhe über einem unbekannten Boden");
    // (platz6 A134) schau -- bild 798 boden+5 -190 … (15.12. 02:20 „die Pose ist nicht endlich“): das Höhen-Wort, das bildLast trägt, liest die
    // Regel der Tür (werkbank-starte `boden`: „+N“ über dem Boden, sonst Zahl) endlich; die Mutante (das rohe Wort) ist NaN
    const tuerBoden = (v) => (typeof v === "string" && v[0] === "+" ? 97.9 + Number(v.slice(1)) : Number(v));
    for (const [w, soll] of [["boden+5", 102.9], ["+3", 100.9], ["BODEN+2,5", 100.4], ["12.5", 12.5], [80, 80]]) {
        if (Math.abs(tuerBoden(hoeheWort(w)) - soll) > 1e-9) f.push(`hoeheWort ${JSON.stringify(w)} → ${JSON.stringify(hoeheWort(w))} liest die Tür als ${tuerBoden(hoeheWort(w))}, Soll ${soll}`); // prettier-ignore
    }
    if (Number.isFinite(tuerBoden("boden+5"))) f.push("Mutante „rohes Höhen-Wort“ feuert nicht: die Tür las boden+5 endlich ohne hoeheWort");
    if (!planetUrteil({ heim: true }, orogen) || planetUrteil({ breite: -22, laenge: 170 }, orogen)) f.push("planetUrteil: Heimat verlangt an −22/170 ging durch oder −22/170 an −22/170 fiel"); // prettier-ignore
    if (!/reise heim/.test(planetUrteil({ heim: true }, orogen) || "")) f.push("planetUrteil nennt den Satz der Reise nicht");
    // (platz6 A134) `--planet` REIST: der Fall des Koordinators 03:07 (die Tür an der Heimat, verlangt −22/170) trägt den Satz hin, und
    // zurück an die Heimat „reise heim“; am Ort selbst nichts, ohne Seed die Absage. Die Mutante (die Absage vor A134: nie ein Satz) feuert
    const heimSeed = String(orogen).split("@")[0];
    const fall = [[{ breite: -22, laenge: 170 }, heimSeed, "reise -22 170"], [{ heim: true }, orogen, "reise heim"], [{ breite: -22, laenge: 170 }, orogen, null], [null, heimSeed, null]]; // prettier-ignore
    for (const [P, seed, soll] of fall) {
        const R = planetReiseSatz(P, seed);
        if ((R ? R.satz : null) !== soll) f.push(`planetReiseSatz ${JSON.stringify(P)} an ${seed} → ${JSON.stringify(R)}, Soll ${soll}`);
    }
    if (!(planetReiseSatz({ heim: true }, "") || {}).grund) f.push("planetReiseSatz ohne Seed der Tür nannte keinen Grund");
    const altReise = () => null;
    if (altReise({ breite: -22, laenge: 170 }, heimSeed) === (planetReiseSatz({ breite: -22, laenge: 170 }, heimSeed) || {}).satz) f.push("Mutante „--planet sagt nur ab“ feuert nicht — der Fall prüft nichts"); // prettier-ignore
    // (platz6) der Fall von platz4: das Bild der Probe, Kamera −282/−222, Spieler 1,64/5,15 (363 m) — die Tür fragt und trägt es als Schau;
    // im Akt der Schau und mit `fernGetragen` nie (keine Schau in der Schau); die Mutante (die alte Regel: nur ein Bild von außen) feuert
    const p4 = { px: "-282", py: "40.6", pz: "-222", lx: "-305", ly: "35.3", lz: "-234" };
    const abstand = Math.hypot(-282 - 1.64, -222 - 5.15);
    if (Math.round(abstand) !== 363) f.push(`der Fall von platz4 steht ${abstand.toFixed(1)} m vom Spieler, nicht 363`);
    const faelle = [[["/bild", p4, true, "/probe"], true], [["/bild", p4, false, null], true], [["/bild", p4, true, "/tausch"], true], [["/bild", p4, true, "/schau"], false], [["/bild", { ...p4, fernGetragen: true }, false, null], false], [["/bild", { px: "boden" }, false, null], false], [["/schirm", p4, false, null], false]]; // prettier-ignore
    for (const [a, soll] of faelle) if (bildFernFrage(...a) !== soll) f.push(`bildFernFrage ${a[0]} im Akt ${a[2] ? a[3] : "—"}${a[1].fernGetragen ? " getragen" : ""} → ${!soll}, Soll ${soll}`); // prettier-ignore
    const altFern = (weg, b, imAkt) => weg === "/bild" && !imAkt && Number.isFinite(Number(b.px)) && Number.isFinite(Number(b.pz));
    if (altFern("/bild", p4, true) === bildFernFrage("/bild", p4, true, "/probe")) f.push("Mutante „nur ein Bild von außen reist“ feuert nicht: das Bild der Probe von platz4 sagte ab und ging durch"); // prettier-ignore
    // (platz6) das rote Bild auf der Platte: der Name trägt das Rot, das Begleit-JSON denselben Stamm; `+5` ist kein y 5 (die Regel unter dem Boden)
    const ab = [bildAblage("artifacts/meister-1512/sukzession6-j10.png", "GRÜN"), bildAblage("artifacts/meister-1512/sukzession6-j10.png", "ROT"), bildAblage("a/b-rot.png", "ROT"), bildAblage("a/b.png", "BEKANNT")]; // prettier-ignore
    if (ab.join(" ") !== "artifacts/meister-1512/sukzession6-j10.png artifacts/meister-1512/sukzession6-j10-rot.png a/b-rot.png a/b-rot.png") f.push(`bildAblage: ${ab.join(" ")}`); // prettier-ignore
    if (!/-rot\.abnahme\.json$/.test(ab[1].replace(/\.png$/i, "") + ".abnahme.json")) f.push("bildAblage: die Abnahme des roten Bilds trägt das Rot nicht im Namen");
    if (!hoehePlus(hoeheWort("boden+5")) || !hoehePlus("+1.6") || hoehePlus("92") || hoehePlus(80) || hoehePlus("-3")) f.push("hoehePlus liest das Plus über dem Boden falsch"); // prettier-ignore
    return f;
}

// ── DAS TEILEN AN DER ZWEITEN SEITE (`teilen [<bauplan>] [--an <gerät>] [--provoziere] [--datei f.jpg]`, platz6, Schlange B10a;
// scripts/lib/teilen.cjs): A (diese Tür) baut in der Werkstatt einen eigenen Bauplan aus <bauplan> + einem Teil und teilt ihn
// (`teileWerk`), B (`--an omen`: die Tür des Geräts über den Raum, sonst dieselbe Tür) empfängt den Code mit der Geste des Empfängers
// (`empfangeWerk`) und nimmt das erste Bild mit dem Werk und dasselbe ohne — Abdruck A = B, Pixel des Werks, Teilen → Bild; beide
// Seiten nehmen Werk und Bauplan danach fort. `--provoziere` signiert bei A den Abdruck von Same + 1: der Nerv out of sync bei B feuert.
// DAS BILDPAAR (`--paar --uhr <h> [--gier-a rad]`, platz6, Schlange B10a zweiter Lauf; Karte 2 erleben.schoepfen.teilen#2 „Bildpaar A ↔ B gleich ±
// Rauschen“): beide Seiten zur selben Stunde (die Tür stellt die Welt-Uhr im Akt, UHR_WEG); B nimmt im Ich-Blick das erste ganze Bild,
// dann empfängt A denselben Code und stellt sein freies Auge in B's Lage relativ zum Fuß des Werks (teilen.cjs `paar`) — dieselbe Pose an
// zwei Türen, ohne einen Spieler zu versetzen. Urteil des Paars: Δ Lage des Auges zum Werk (cm), Δ Blick (°), das Werk ganz im Rahmen.
const TEILEN_LIB = () => require("./teilen.cjs");
async function teilenBefehl(a) {
    const T = TEILEN_LIB(), WL = require("./wort.cjs");
    const an = opt("--an", null);
    const host = an ? Object.keys(WL.GERAETE).find((h) => h === an || WL.GERAETE[h].toLowerCase() === String(an).toLowerCase()) : null;
    if (an && !host) throw new Absage(`teilen --an ${an}: kein Gerät dieses Namens (${Object.values(WL.GERAETE).join(" · ")})`);
    if (host && host === WL.geraetHier()) throw new Absage(`teilen --an ${an}: das ist dieses Gerät — ohne --an empfängt dieselbe Tür`);
    const quelle = a[1] && !String(a[1]).startsWith("--") ? a[1] : undefined;
    const gierB = opt("--gier", null) == null ? null : Number(opt("--gier"));
    const stunde = stundeWort(), uhr = stunde == null ? {} : { stunde };
    // `--grund` (platz1, B10b): B lässt den Orts-Grund unter dem empfangenen Werk fallen und wiederkommen — der Fuß über Grund dreimal
    const grund = hat("grund");
    // DER WEG ZUM GRUND (werkzeug1, B10c): ein Lese-Ruf nennt die freie Stelle des Orts-Grunds (teilen.cjs `grundOrtCode`), der Akt `/schau`
    // trägt den Spieler hin, die Seite rechnet DORT (der Grund wechselt, wo er steht), der Akt bringt ihn heim — wie das Paar unten.
    // A geht denselben Weg: ein `/eval` mit Code reist nie über den Raum (wort.cjs RAUM_RUF.evalNamen), der Akt trägt ihn als seinen
    // inneren Griff — so misst der Gang an einer fernen Tür (OMEN) aus dem Baum des Machers, VOR der Landung (11.12.: 0 von 2 Seiten)
    const gw = grund && !host ? ergebnis(await rufe("/lesen", { code: T.grundOrtCode() })) : null;
    if (gw) console.log(`GRUND WEG ${tuerOrt("/lesen")}: ${gw.ok ? `${gw.ort} · Stelle ${gw.x}, ${gw.z} · ${gw.abstandM} m vom Spieler · ${gw.imUmkreis} freie Stellen im Umkreis ${T.TEILEN.hubUmkreis} m (von ${gw.stellen})` : `keiner — ${gw.grund || gw.fehler}`}`); // prettier-ignore
    const amGrund = async (last) => {
        const s = await rufe("/schau", { x: gw.x, z: gw.z, warteS: opt("--warte", 30), stufen: null, innen: { weg: "/eval", last }, ...uhr });
        if (!s || s.fehler || !s.innen) schauDruck(s || {}, "eval");
        return s && s.innen ? s.innen : { ergebnis: { ok: false, grund: `--grund: der Akt /schau am Orts-Grund trug nicht: ${(s && s.fehler) || "keine innere Antwort"}` } }; // prettier-ignore
    };
    const t0 = Date.now();
    const lastA = { code: T.teilenCodeA({ quelle, provoziere: hat("provoziere") }), name: "werk-teilen" };
    const A = ergebnis(gw && gw.ok ? await amGrund(lastA) : await rufe("/eval", lastA));
    const msA = Date.now() - t0;
    if (!A.ok) {
        console.log(`TEILEN A ${tuerOrt("/eval")}: teilt nicht — ${A.grund || A.fehler}`);
        process.exitCode = 1;
        return;
    }
    console.log(`TEILEN A ${tuerOrt("/eval")} · Bauplan ${A.name} (${A.quelle} + 1 Teil = ${A.teile} Teile, Autor ${A.autor}) · Code ${A.laenge} Zeichen · Gestalt ${A.gestalt || "—"} · Abdruck ${A.abdruck} · ${A.ms} ms in der Seite, ${msA} ms Ruf`); // prettier-ignore
    if (hat("paar") && !host) throw new Absage("teilen --paar: das Paar braucht die zweite Tür (--an omen)");
    const tB = Date.now();
    const rb = gw && gw.ok ? await amGrund({ code: T.teilenCodeB(A.code, gierB, null, gw.ort || true), name: "werk-empfang", werkCode: A.code, gier: gierB, grund, ...uhr }) : host ? await werkbankRuf(PORT, "/eval", { name: "werk-empfang", werkCode: A.code, gier: gierB, grund, ...uhr }, undefined, null, { host }) : await rufe("/eval", { code: T.teilenCodeB(A.code, gierB, null, grund), name: "werk-empfang", werkCode: A.code, gier: gierB, grund, ...uhr }); // prettier-ignore
    const wandB = Date.now() - tB;
    const B = ergebnis(rb);
    const wo = host ? `${WL.GERAETE[host]} über den Raum` : tuerOrt("/eval");
    // Teilen → Bild: die Geste bei A bis zum ersten Bild mit Werk bei B — die Geste in der Seite von A (ohne die Reihe der Tür davor), der Weg zu B und zurück ganz (wandB − Dauer in der
    // Seite von B), dazu die Zeit in B bis zum Bild: eine obere Schranke
    // DER WEG DES SPIELS (platz6, B10a zweiter Lauf): über den Raum trägt die Schranke auch die Buchführung der fernen Tür vor und nach
    // dem Akt (Wirkung, Uhr setzen und zurück: an der OMEN 0,7–3,8 s je Ruf, gemessen 9.12.) — sie ist das Messgerät, nie das Teilen.
    // Gerichtet wird der Weg, den das Werk im Spiel geht: die Geste bei A, Hin und Rück des Raums (Wand des Rufers − Zeit der Tür dort,
    // `fern.ms`), die Zeit in B vom Empfang bis zum ganzen Bild; ohne Raum (dieselbe Tür) ist der Weg 0
    const msSchranke = B.ok && B.ganz ? A.ms + Math.max(0, wandB - B.dauer) + B.ganz.ms : null;
    const msWeg = host ? (rb && rb.fern && Number.isFinite(rb.fern.ms) ? Math.max(0, wandB - rb.fern.ms) : null) : 0;
    const msTeilen = B.ok && B.ganz && msWeg != null ? A.ms + msWeg + B.ganz.ms : msSchranke;
    const u = T.teilenUrteil({ a: A, b: B, msTeilen });
    let datei = null;
    if (B.bild) {
        datei = zeitAblage(opt("--datei", ""), "teilen", "jpg");
        ordnerFuer(datei);
        fs.writeFileSync(datei, Buffer.from(String(B.bild).split(",")[1] || "", "base64"));
        jsonAb(datei.replace(/\.(jpe?g|png)$/i, "") + ".abnahme.json", { bild: datei, wann: new Date().toISOString(), autor: autorName(), a: { ...A, code: undefined, teileRoh: undefined }, b: { ...B, bild: undefined, grundBild: undefined }, msTeilen, msWeg, msSchranke, wo, urteil: u }); // prettier-ignore
    }
    // --grund: das Werk auf dem Grund nach der Wiederkehr, dieselbe Pose wie das Bild davor (das Paar vorher · nachher)
    const grundDatei = datei && B.grundBild ? datei.replace(/\.(jpe?g|png)$/i, "") + "-grund.jpg" : null;
    if (grundDatei) fs.writeFileSync(grundDatei, Buffer.from(String(B.grundBild).split(",")[1] || "", "base64"));
    if (!B.ok) console.log(`TEILEN B ${wo}: empfängt nicht — ${B.grund || B.fehler} (${wandB} ms)`);
    else console.log(`TEILEN B ${wo} · Empfang ${B.msEmpfang} ms · erstes Bild mit Werk: ${B.erstes ? `Bild ${B.erstes.bild} nach ${B.erstes.ms} ms` : `keines in ${B.bilder} Bildern`} · ganz: ${B.ganz ? `Bild ${B.ganz.bild} nach ${B.ganz.ms} ms (${B.ganz.zug})` : "nie"} · Rahmen ${(B.rahmen || []).join(",")} · Werk-Pixel ${B.pixel} (${B.anteil == null ? "?" : (100 * B.anteil).toFixed(2)} %, Rauschen ohne Werk ${B.rausch}) · Abdruck A ${A.abdruck} → B ${B.abdruck} (gesehen ${B.gesehen}${B.abdruck !== A.abdruck ? `` : ""}) · Teile A ≠ B ${T.teileAbweichung(A, B).length}${T.teileAbweichung(A, B).length ? ` (${T.teileAbweichung(A, B).slice(0, 4).join(" · ")})` : ""} · Gestalt B ${(B.empfangen && B.empfangen.gestalt) || "—"} · Ort ${(B.ort || []).join(",")} · Spur ${B.spur ? `${B.spur.baupl} Baupläne, ${B.spur.werke} Werke` : "?"} · Sicht ${B.zurueck ? "zurück" : "NICHT zurück"}${datei ? ` · Bild ${datei}` : ""}`); // prettier-ignore
    console.log(`TEILEN → BILD ${msTeilen == null ? "—" : `${Math.round(msTeilen)} ms`} (Soll ≤ ${T.TEILEN.sollMs}; Geste ${A.ms} · Raum hin und rück ${msWeg == null ? "?" : msWeg} · Empfang bis ganz ${B.ganz ? B.ganz.ms : "—"} ms; Schranke mit der Buchführung der Tür ${msSchranke == null ? "—" : Math.round(msSchranke)} ms) · ${u.gruen ? "GRÜN" : `ROT: ${u.rot.join(" · ")}`}`); // prettier-ignore
    if (!u.gruen || !B.zurueck) process.exitCode = 1;
    if (grund) {
        const g = T.grundUrteil(B.grundGang);
        console.log(`GRUND B ${wo}: ${g.satz} · Bild nach der Wiederkehr ${grundDatei || "KEINES"}`);
        if (!g.gruen || !grundDatei) process.exitCode = 1;
    }
    if (!hat("paar") || !B.ok) return;
    // DAS PAAR: A empfängt denselben Code zur selben Stunde, sein Auge in B's Lage zum Werk
    const P = T.paarVon(B);
    if (!P) return console.log(`PAAR: B nennt keine Pose oder keinen Ort des Werks — kein Paar`), (process.exitCode = 1);
    // `--gier-a`: wohin A sich zum Empfang wendet (sein Werk braucht einen tragenden Ort vor ihm; die Pose des Paars nimmt das freie Auge)
    const gierA = opt("--gier-a", null) == null ? gierB : Number(opt("--gier-a"));
    // am Welt-Ort des Werks von B (Akt /schau: der Spieler von A geht hin, die Kopie steht auf B's Ort, der Akt bringt ihn heim) — dasselbe
    // Licht fällt nur am selben Ort zur selben Stunde; der Spieler von A bleibt danach, wo er stand
    const sA = await rufe("/schau", { x: B.pose.kamera[0], z: B.pose.kamera[2], warteS: opt("--warte", 30), stufen: null, innen: { weg: "/eval", last: { code: T.teilenCodeB(A.code, gierA, P), name: "werk-empfang", werkCode: A.code, gier: gierA, ...uhr } }, ...uhr }); // prettier-ignore
    if (!sA || sA.fehler || !sA.innen) schauDruck(sA || {}, "eval");
    const AA = sA && sA.innen ? ergebnis(sA.innen) : { ok: false, grund: `der Akt /schau am Ort von B trug nicht: ${(sA && sA.fehler) || "keine innere Antwort"}` };
    console.log(`PAAR-ORT A ging ${sA && sA.schauS != null ? sA.schauS + " s" : "?"} an B's Ort ${B.pose.kamera[0]},${B.pose.kamera[2]} und heim · Kopie auf ${(AA.ort || []).join(",")} · Werk B ${(B.ort || []).join(",")}`); // prettier-ignore
    const pu = T.paarUrteil({ b: B, a: AA, paar: P });
    const paarDatei = datei ? datei.replace(/\.(jpe?g|png)$/i, "") + "-paar-a.jpg" : zeitAblage("", "teilen-paar-a", "jpg");
    if (AA.paarBild) ordnerFuer(paarDatei), fs.writeFileSync(paarDatei, Buffer.from(String(AA.paarBild).split(",")[1] || "", "base64"));
    if (datei) jsonAb(datei.replace(/\.(jpe?g|png)$/i, "") + ".abnahme.json", { bild: datei, paar: { a: AA.paarBild ? paarDatei : null, b: datei, stunde, pose: { a: AA.paarPose, b: B.pose }, ort: { a: AA.ort, b: B.ort }, drehung: { a: AA.drehung, b: B.drehung == null ? null : B.drehung }, rahmen: { a: AA.paarRahmen, b: B.rahmen }, urteil: pu }, wann: new Date().toISOString(), autor: autorName(), a: { ...A, code: undefined, teileRoh: undefined }, b: { ...B, bild: undefined }, aa: { ...AA, bild: undefined, paarBild: undefined }, msTeilen, msWeg, msSchranke, wo, urteil: u }); // prettier-ignore
    console.log(`PAAR ${tuerOrt("/eval")} ↔ ${wo} · Stunde ${stunde == null ? "— (jede Seite ihre)" : stunde} · Werk-Ort Δ ${pu.ortCm} cm waagrecht, Fuß Δ ${pu.fussCm} cm · Fuß über Grund A ${AA.u == null ? "—" : AA.u} ↔ B ${B.u == null ? "— (B nennt ihn nicht)" : B.u} m (Δ ${pu.uCm == null ? "—" : pu.uCm} cm) · Welt ${pu.welt || "ungeprüft"}: Saat A ${AA.saat || "—"} ↔ B ${B.saat || "—"}, Grund A ${AA.grund == null ? "—" : AA.grund} ↔ B ${B.grund == null ? "—" : B.grund} m · Pixel gleich ${AA.pixelTest && AA.pixelTest.anteil != null ? AA.pixelTest.anteil : "—"}, Größe ${AA.pixelTest && AA.pixelTest.groesse != null ? AA.pixelTest.groesse : "—"} · Auge zum Werk Δ ${pu.lageCm} cm · Blick Δ ${pu.blickGrad}° · Drehung A ${AA.drehung} / B ${B.drehung == null ? "?" : B.drehung} · Rahmen A ${(AA.paarRahmen && AA.paarRahmen.roh || []).join(",")} · B ${(B.rahmen || []).join(",")} · Werk A: Abdruck ${AA.abdruck}, Teile A ≠ A' ${T.teileAbweichung(A, AA).length} · Bild A ${AA.paarBild ? paarDatei : "—"} · ${pu.gruen ? "GRÜN" : `ROT: ${pu.rot.join(" · ")}`}`); // prettier-ignore
    if (!pu.gruen) process.exitCode = 1;
}

Object.assign(WERKBANK_NAMEN, { schubUrteil, pngHelle, mitteWeg, mitteAus, leinwandMitte, BLICK_SCHWARZ, studioFensterFallen, browserAnschluss, CDP_FRIST_MS, istWeltSeite, BLICK_BILDER, BLICK_WARTE, BLICK_HINTERGRUND, BLICK_SPIELER, blickBefund, BLICK_VERDACHT, blickTauschS, blickVerdacht, blickBefehl, blickSelbsttest, TEILEN_LIB, teilenBefehl, weltOrtLies, weltWeg, weltReisen, briefOrt, amOrt, heimHaelt, poseUnten, hoeheUeber, planetWort, planetAbweichung, poseHoehen, poseStellen, hoeheWort, planetUrteil, planetReiseSatz, planetSatz, bildFernFrage, bildAblage, hoehePlus, planetStellen }); // prettier-ignore
module.exports = { binden: () => { ({ AA, ABNAHME_WEG, Absage, FREMD_FENSTER_MS, PORT, WERK_CODE, WERK_LIB, WL, abnahmeBasis, abnahmeBuchen, abnahmePatch, autorName, ergebnis, fs, gitDa, gitRuf, hat, jsonAb, opt, ordnerFuer, path, root, rufe, saisonWort, schauDruck, sleep, sprossenWechsel, stimmeNeu, stundeWort, stundeZeile, tuerOrt, werkBlob, werkbankRuf, zeitAblage } = WERKBANK_NAMEN); } }; // prettier-ignore
