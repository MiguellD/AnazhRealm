"use strict";
// werkbank-wort-griff.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): wortGriff · worteKopf · wundenZeilen · wundenKopf · erwachenBefehl · werkWacheWecken
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { Absage, HL, PORT, SELBST, SKRIPTE, WERK, WERKBANK, WERK_HL, WERK_WUNDEN, WL, ablage, argv, ausDatei, autorName, buchVon, fs, gitKennung, gitRuf, gitZeile, hat, klonWert, nervDateien, nervEigen, nervZeilen, opt, path, prozessJetzt, root, rufe, selbsttestEnde, studioBildArt, werkBlob, werkBroker, werkJson, werkbankRuf } = WERKBANK_NAMEN; // prettier-ignore

// DER WÄCHTER LÄUFT EINMAL JE GERÄT (sein Zeichen im Temp des Geräts): lebt er nicht, startet ihn der Rufer abgelöst
// Der Wächter trägt seinen Code im Zeichen (`code`, der Blob seiner werkbank.cjs beim Start): ein Wächter älteren Codes, dessen
// Rufer den Stand der Linie trägt, wird abgelöst (wie der Halter, `studioCode`) — danach erneuert er sich selbst (`abgleich`)
const WERK_CODE = werkBlob(fs.readFileSync(WERKBANK));
// die Blobs seiner Bibliothek (scripts/lib, rekursiv) — gelesen beim Start des Wächters (`buchWache`), Pfad wie git ihn nennt (werk 18)
WERKBANK_NAMEN.werkLibKarte = null;
const WERK_LIB = () => {
    if (WERKBANK_NAMEN.werkLibKarte) return WERKBANK_NAMEN.werkLibKarte;
    WERKBANK_NAMEN.werkLibKarte = new Map();
    const geh = (ab) => {
        for (const e of fs.readdirSync(ab, { withFileTypes: true })) {
            const p = path.join(ab, e.name);
            if (e.isDirectory()) geh(p);
            else if (e.isFile()) WERKBANK_NAMEN.werkLibKarte.set(path.relative(path.resolve(SKRIPTE, ".."), p).replace(/\\/g, "/"), werkBlob(fs.readFileSync(p)));
        }
    };
    try {
        geh(path.join(SKRIPTE, "lib"));
    } catch {
        /* ohne Bibliothek zählt nur werkbank.cjs */
    }
    return WERKBANK_NAMEN.werkLibKarte;
};
const WERK_ZEICHEN = path.join(require("os").tmpdir(), "anazh-werk-wache.json");
// DER WÄCHTER ENTSTEHT AUSSERHALB JEDER SITZUNG (dienst 1, scripts/lib/erwachen.cjs `dienstStarten`): bis 7.12. war er ein losgelöstes Kind
// des Rufers — im Job-Objekt der Sitzung, die ihn weckte (jede Macher-Antwort weckt ihn im Wunden-Kopf); jetzt ohne Ahn, sein Log im Baum
function werkWacheStarte(datei, broker) {
    const baum = path.resolve(path.dirname(datei), "..");
    // (A38) der Tod des alten Zeichens wird hier Geschichte, bevor sein Zeichen und sein Log weichen (Armstrong 2003: kein stiller Ausgang)
    const N = WERKBANK_NAMEN, json = (d) => { try { return JSON.parse(fs.readFileSync(d, "utf8")); } catch { return null; } }; // prettier-ignore
    const alt = json(WERK_ZEICHEN), altLog = alt && alt.baum ? path.join(path.resolve(baum, "..", String(alt.baum)), "artifacts", "werkbank", "buch-wache.log") : null; // prettier-ignore
    const letzte = () => { try { return N.wacheLetzteZeile(fs.readFileSync(altLog, "utf8").slice(-8192)); } catch { return null; } }; // prettier-ignore
    const tod = N.wacheTodGefunden(alt, json(N.WACHE_TOD), require("./erwachen.cjs").lebt, Date.now(), alt ? letzte() : null);
    if (tod) fs.writeFileSync(N.WACHE_TOD, JSON.stringify(tod));
    const kind = require("./erwachen.cjs").dienstStarten({ datei, argv: ["buch", "--wache", "--port", String(PORT), "--broker", broker], cwd: baum, env: { WERKBANK_AUTOR: "buch" }, log: path.join(baum, "artifacts", "werkbank", "buch-wache.log") }); // prettier-ignore
    fs.writeFileSync(WERK_ZEICHEN, JSON.stringify({ pid: kind.pid, broker, baum: path.basename(path.resolve(path.dirname(datei), "..")), code: werkBlob(fs.readFileSync(datei)), seit: Date.now() })); // prettier-ignore
    return kind;
}
// DER BAUM DER WACHE IST DER BAUM DER LINIE (wache1; Übergabe tuer8: die Wache pid 345452 lief seit 9.12. 00:11 aus AnazhRealm-bewohner,
// einem Macher-Baum — `buch` startete sie aus dem Baum des RUFERS, `__filename`, und das Wecken fiel ohne Linie auf `root` zurück; ein
// Macher-Baum trägt WIP und wechselt unter dem Wächter, werk11 5.12.: der Nachfolger starb binnen 1 s stumm): jeder Start nimmt den Baum
// der Welt — die Linie im Wunden-Blatt (der Baum der Tür, `ort.linie`), sonst `git config werkbank.weltbaum` (die Folge schreibt ihn,
// `erwachen` liest ihn) —, nie den des Rufers. Kennt das Gerät keinen, startet kein Wächter: ein lebender löst sich selbst ab (`abgleich`),
// ein toter hebt `erwachen`. (rein) `kandidaten` Pfade in Rang-Folge, `da(p)` trägt p scripts/werkbank.cjs → der Pfad | null
const wacheBaumWahl = (kandidaten, da) => kandidaten.filter((p) => typeof p === "string" && p.trim()).map((p) => path.resolve(p)).find((p) => da(p)) || null; // prettier-ignore
const wacheBaum = (linie = null) => wacheBaumWahl([linie, (werkJson(WERK_WUNDEN) || {}).linie, klonWert("werkbank.weltbaum")], (p) => fs.existsSync(path.join(p, "scripts", "werkbank.cjs"))); // prettier-ignore
function werkWacheSichern(broker) {
    let alt = null;
    try {
        const z = JSON.parse(fs.readFileSync(WERK_ZEICHEN, "utf8"));
        process.kill(z.pid, 0);
        const linie = gitKennung("origin/welt:scripts/werkbank.cjs");
        if (z.broker === broker && (z.code === linie || WERK_CODE !== linie)) return { pid: z.pid, neu: false };
        alt = { pid: z.pid, seit: z.seit }; // (fluss 31, OMEN 03:18) die Zahl des Zeichens endet nur mit ihrer Startzeit
    } catch {
        /* kein lebender Wächter */
    }
    // (wache1) kein Abschuss und kein Start aus dem Baum des Rufers: der Nachfolger kommt aus dem Baum der Linie, der alte liest sein
    // Zeichen im nächsten Abgleich und geht, sobald er im Raum steht (`uebergib`, tuer5)
    const baum = wacheBaum();
    if (!baum) {
        if (alt) return { pid: alt.pid, neu: false };
        throw new Absage("buch: kein Wächter lebt, und das Gerät nennt keinen Baum der Linie (Wunden-Blatt ohne `linie`, `git config werkbank.weltbaum` leer) — `werkbank.cjs erwachen` hebt ihn aus dem Baum der Welt", { hilfe: "" }); // prettier-ignore
    }
    const kind = werkWacheStarte(path.join(baum, "scripts", "werkbank.cjs"), broker);
    return { pid: kind.pid, neu: true, abgeloest: alt, baum: path.basename(baum) };
}
const werkVor = (um, jetzt) => (um ? (jetzt - um < 90e3 ? `vor ${Math.round((jetzt - um) / 1000)} s` : jetzt - um < 5400e3 ? `vor ${Math.round((jetzt - um) / 60e3)} min` : `vor ${((jetzt - um) / 3600e3).toFixed(1)} h`) : "—"); // prettier-ignore
// DIE TABELLE DES HAUPTBUCHS (rein): Geräte mit ihren Arbeitern, dann Buch · wer · Gerät · zuletzt · Zug/Urteil, dann die Konflikte
function werkBuchTafel(B) {
    const j = B.jetzt;
    const z = [`HAUPTBUCH DER WERKSTATT · Raum ${WERK.raum} am ${B.raum.url || "—"} · ${B.raum.offen ? "offen" : `zu${B.raum.fehler ? ` (${B.raum.fehler})` : ""}`} · ${Object.keys(B.geraete).length} Geräte`]; // prettier-ignore
    const zeilen = [];
    for (const [g, S] of Object.entries(B.geraete)) {
        z.push(``, `${g} · ${S.rolle} · Tür ${S.tuer ?? "—"} · Linie ${S.kopf || "—"} · gehört ${werkVor(S.gehoert, j)}${S.alt ? " · ALT" : ""} · ${S.arbeiter.length} Arbeiter`); // prettier-ignore
        for (const a of S.arbeiter) {
            const r = a.reiter ? ` · Studio ${a.reiter.studio} Zug ${a.reiter.zug} ${a.reiter.urteil || ""}${a.reiter.s != null ? ` ${a.reiter.s} s` : ""}` : ""; // prettier-ignore
            z.push(`  ${a.name.slice(0, 20).padEnd(20)} ${String(a.baum).slice(0, 24).padEnd(24)} ${String(a.zweig || "—").slice(0, 16).padEnd(16)} regte sich ${werkVor(a.aktivUm, j)}${a.akt ? ` · Akt ${a.akt.was} ${werkVor(a.akt.um, j)}` : ""}${r} · ${a.buecher.length} Bücher`); // prettier-ignore
            for (const b of a.buecher) zeilen.push([b.buch, a.name, g, werkVor(b.um, j), a.reiter ? `Zug ${a.reiter.zug} ${a.reiter.urteil || ""}` : "—"]); // prettier-ignore
        }
    }
    const rot = new Set(B.konflikte.map((k) => k.buch));
    const breit = [4, 3, 5].map((_, i) => Math.min(48, Math.max(["Buch", "wer", "Gerät"][i].length, ...zeilen.map((r) => r[i].length))));
    z.push("", ` ${"Buch".padEnd(breit[0])}  ${"wer".padEnd(breit[1])}  ${"Gerät".padEnd(breit[2])}  zuletzt      Zug/Urteil`);
    for (const r of zeilen.sort((a, b) => a[0].localeCompare(b[0])))
        z.push(`${rot.has(r[0]) ? "!" : " "}${r[0].slice(0, 48).padEnd(breit[0])}  ${r[1].padEnd(breit[1])}  ${r[2].padEnd(breit[2])}  ${r[3].padEnd(11)}  ${r[4]}`); // prettier-ignore
    z.push("", `KONFLIKTE ${B.konflikte.length}${B.konflikte.map((k) => `\n  ROT ${k.buch}: ${k.wer.map((w) => `${w.name} @ ${w.geraet} (${werkVor(w.um, j)})${w.zurueck ? ` würde Landung ${w.zurueck} zurückdrehen` : ""}`).join(" · ")}`).join("")}`); // prettier-ignore
    return z.join("\n");
}
// DER LESE-GRIFF (`buch [--broker ws://<ip>:4313]`): der Wächter des Geräts steht, die Welt hält den Raum (sonst EIN Akt, der den
// Wunsch in ihren Speicher legt), dann die Tabelle aus `state.werkstatt.buch` der lebenden Welt
async function buchBefehl() {
    const broker = werkBroker();
    const w = werkWacheSichern(broker);
    const lies = async () => (await rufe("/lesen", { code: "return r._werkBuchLesen ? r._werkBuchLesen() : null", name: "buch" })).ergebnis; // prettier-ignore
    let B = await lies();
    if (!B) throw new Error("buch: die Welt trägt das Hauptbuch nicht — stamm/netz-p2p.js steht nicht an ihr (`tausch stamm/netz-p2p.js` oder die Folge)"); // prettier-ignore
    if (B.raum.url !== broker) {
        const o = (await rufe("/eval", { code: `return r._werkRaumAuf(${JSON.stringify(broker)});`, name: "werkstatt-raum" })).ergebnis; // prettier-ignore
        if (!o || !o.ok) throw new Error(`buch: die Welt nahm den Raum nicht — ${JSON.stringify(o)}`);
    }
    const ich = require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40);
    for (let n = 0; n < 40 && !(B && B.raum.offen && B.geraete[ich]); n++) {
        await new Promise((ja) => setTimeout(ja, 250));
        B = await lies();
    }
    console.log(werkBuchTafel(B));
    console.log(`\nWächter pid ${w.pid}${w.neu ? " (neu gestartet)" : ""} · Log ${ablage("buch-wache.log")}`);
    return null;
}

// ═══ DER WUNDEN-KOPF (werk10, 5.12.; Schöpfer 18:28: „was sind noch fehler die der macher nicht in echtzeit sieht, ers durch deren
// koordinator … Wir wollen uns selbst keine wände bauen, sondern werkzeuge um besser zu werden“): der Schmerz landet in der Hand, die
// schnitt. Jede Antwort der Werkbank an einen Autor (`WUNDEN_BEFEHLE`, EIN Ort: `hauptLauf`) beginnt mit SEINEN offenen Wunden — je
// EINE Zeile mit Quelle, Datei und Alter: (a) das Nerv-Rot seines Baums, (b) ein Buch, das ein anderer Arbeiter auch offen hält, (c) das
// Rot der Folge an einem seiner eigenen Köpfe, (d) der Rückbau einer Landung und jede fremde Landung seit seinem Stand an einer Datei,
// die er offen hat. Nichts offen = keine Zeile. Gelesen wird nur, was schon geschrieben steht (das Wunden-Blatt des Wächters, die
// Urteile der Nerven) — kein git, keine Seite, kein Warten. Band: ISA-101 / ANSI/ISA-101.01-2015 (High-Performance-HMI: Farbe und
// Text nur für das Abnormale, das Normale schweigt; Hollifield et al., „The High Performance HMI Handbook“ 2008: ein Alarm verlangt
// eine Handlung — EEMUA 191: ≤ 1 Alarm je 10 min im Normalbetrieb, die Zeile steht nur, solange die Wunde offen ist)
const KOPF_NACH = { an: false };
const WUNDEN_BEFEHLE = new Set(["tausch", "erdbau", "studio", "bild", "schirm", "eval", "probe", "buch", "reload", "karte", "blick", "urteil", "lesen", "lies"]); // prettier-ignore
const WUNDE_GERAET_STILL_MS = 15 * 60e3; // ein Gerät, das Macher führte, schweigt länger: die Wunde an den anderen Geräten
const WUNDE_STILL_MS = 120e3; // ein Gerät, dessen Stand so lange schweigt, hält kein Buch mehr (stamm/netz-p2p.js WERK_RAUM.fallMs)
// das Gehörte des vorigen Wächters (rein, takt 10): je Gerät aus seinem Wunden-Blatt, mit der Zeit des Hörens — was länger als
// eine Stunde schweigt (WERK.arbeitMs), bleibt draußen; das stille Gerät (f) und der Haushalt (nur ≤ WUNDE_STILL_MS) lesen es wie zuvor
const fremdAusBlatt = (blatt, jetzt) => new Map(Object.entries((blatt && blatt.fremd) || {}).filter(([, F]) => F && Number.isFinite(F.gehoert) && F.gehoert <= jetzt && jetzt - F.gehoert < WERK.arbeitMs && Array.isArray(F.arbeiter))); // prettier-ignore
// die Zeilen (rein): `blatt` das Wunden-Blatt, `baum` der Pfad des Rufers, `nerv` sein Nerv-Urteil { u, um }, `folge` das der Linie
function wundenZeilen(blatt, baum, nerv, folge, jetzt) {
    const z = [];
    const ich = blatt && blatt.baeume ? blatt.baeume[baum] : null;
    const offen = ich ? ich.offen : [];
    const eigen = [...offen.map((o) => o.d), ...(ich ? ich.gelandet.flatMap((g) => g.dateien) : [])];
    // (a) das Nerv-Rot des eigenen Baums: jede Zeile an einer eigenen Datei oder ohne Datei (die Zeile an fremder Datei trägt der Besitzer)
    if (nerv && nerv.u && Array.isArray(nerv.u.rot) && !nerv.u.laeuft)
        for (const x of nervZeilen(nerv.u))
            if (!nervDateien(x).length || nervEigen(x, eigen)) z.push(`${x.slice(0, 220)} · ${werkVor(nerv.um, jetzt)} (artifacts/glieder-lauf/nerv-letzt.json)`); // prettier-ignore
    // (b) das Buch, das ein anderer offen hält: ein anderer Baum am Gerät oder ein Arbeiter eines anderen Geräts
    const buecher = new Set(offen.map((o) => o.buch));
    const halter = new Map();
    for (const [p, B] of Object.entries((blatt && blatt.baeume) || {}))
        if (p !== baum) for (const o of B.offen) if (buecher.has(o.buch)) halter.set(o.buch, [...(halter.get(o.buch) || []), `${B.name}@${blatt.geraet}`]); // prettier-ignore
    for (const [g, F] of Object.entries((blatt && blatt.fremd) || {}))
        if (jetzt - F.gehoert < WUNDE_STILL_MS) for (const a of F.arbeiter) for (const b of a.buecher) if (buecher.has(b)) halter.set(b, [...(halter.get(b) || []), `${a.name}@${g}`]); // prettier-ignore
    for (const [b, wer] of halter) z.push(`BUCH ${b}: auch offen bei ${[...new Set(wer)].join(" · ")} (Hauptbuch)`);
    // (c) das Rot der Folge an einem eigenen Kopf: ihr Nerv-Urteil, je roter Zeile an einer Datei eines eigenen Kopfs
    if (folge && folge.u && Array.isArray(folge.u.rot) && ich)
        for (const x of nervZeilen(folge.u)) {
            const k = ich.gelandet.find((g) => nervEigen(x, g.dateien));
            if (k) z.push(`FOLGE ${x.slice(5, 220)} · an deinem Kopf ${k.h} · ${werkVor(folge.um, jetzt)} (${folge.datei})`);
        }
    // (c') die Wunde, die eine Folge (dieses oder eines anderen Geräts) an einem eigenen Kopf nannte (`wundenAmTaeter`)
    for (const w of (blatt && blatt.taeter) || [])
        if (path.resolve(w.baum).toLowerCase() === path.resolve(baum).toLowerCase())
            z.push(`FOLGE @${w.geraet}: ${w.zeile} · ${w.autor ? "an deinem stehenden Tausch" : "an deinem Kopf"} ${w.h} ·${werkVor(w.um, jetzt)} (getragen nach ${w.s} s)`);
    // (d) der Rückbau, BEVOR er entsteht: ein Stand, der eine Landung zurückdreht, und jede fremde Landung seit dem eigenen Stand
    for (const o of offen) {
        if (o.zurueck) z.push(`RÜCKBAU ${o.d}: dein Stand würde Landung ${o.zurueck.slice(0, 11)} zurückdrehen (Index oder Baum vor ihr)`); // prettier-ignore
        if (o.vor) z.push(`FREMD ${o.d}: Landung ${o.vor.h.slice(0, 11)} (${o.vor.wer}) seit deinem Stand — erst \`node scripts/werkbank.cjs hebe\` (hebt den Baum samt ungebuchter Arbeit)`); // prettier-ignore
    }
    // (f) DAS STILLE GERÄT (fluss 31; Koordinator 6.12. 10:13: das OMEN war 7 h fort, keiner sah es): ein Gerät, das Macher führte und seit
    // WUNDE_GERAET_STILL_MS schweigt, steht an jedem anderen Gerät mit der Uhrzeit seines letzten Worts
    for (const [g, F] of Object.entries((blatt && blatt.fremd) || {}))
        if (F && F.arbeiter && F.arbeiter.length && jetzt - F.gehoert > WUNDE_GERAET_STILL_MS) z.push(`GERÄT ${g} still seit ${new Date(F.gehoert).toTimeString().slice(0, 5)} — es führte ${F.arbeiter.map((a) => a.name).join(" · ")}`); // prettier-ignore
    // (e) die Seite der Tür hielt den Raum der Werkstatt nicht (der Wächter prüft es je Abgleich und tritt selbst neu bei, `raumWunde`):
    // die Kacheln standen leer, während jeder Stand „gesendet“ hieß — EINE Stunde lang vorn, dann Geschichte
    if (blatt && blatt.raum && jetzt - blatt.raum.um < WERK.arbeitMs) z.push(`WÄCHTER: ${blatt.raum.text} · ${werkVor(blatt.raum.um, jetzt)}`);
    // (g) DIE TÜR STARB (takt 10, `tuerScheinLesen`): ihr letzter Satz — was lief, welcher Akt, welcher Autor — eine Stunde lang vorn
    if (blatt && blatt.tuer && jetzt - blatt.tuer.um < WERK.arbeitMs) z.push(`TÜR: ${blatt.tuer.text.slice(0, 400)} · ${werkVor(blatt.tuer.um, jetzt)}`);
    // das Blatt selbst schweigt: der Wächter des Geräts steht nicht (dann sieht die Hand nichts — das ist selbst eine Wunde)
    if (!blatt) z.push("WÄCHTER: kein Wunden-Blatt am Gerät — `node scripts/werkbank.cjs buch` startet den Wächter");
    // (werkbank1, Koordinator 6.12. 19:20: der Wächter schwieg 19:17–19:31, keiner nannte es) — 60 s über seinem eigenen Abgleich ist er still
    else if (jetzt - blatt.um > WERK.abgleichMs + 60e3) z.push(`WÄCHTER SCHWEIGT: das Wunden-Blatt schweigt seit ${werkVor(blatt.um, jetzt).replace(/^vor /, "")}, sein Abgleich ist ${WERK.abgleichMs / 1000} s (${WERK_WUNDEN}) — die Welt kennt ihr Gerät dennoch (die Tür setzt \`hier\`)`); // prettier-ignore
    // der Baum der Linie (die Welt der Tür, `blatt.linie`) ist kein Macher-Baum — der Wächter überspringt ihn gewollt (werk11: die Zeile
    // stand in jeder Antwort an den Meister, Falsch-Rot lehrt Weghören)
    else if (!ich && Object.keys(blatt.baeume).length && !(blatt.linie && path.resolve(blatt.linie).toLowerCase() === path.resolve(baum).toLowerCase())) z.push(`WÄCHTER: der Baum ${path.basename(baum)} steht nicht im Wunden-Blatt (regte sich nicht in der letzten Stunde, oder der Wächter sah ihn noch nicht)`); // prettier-ignore
    return z;
}
// DER WÄCHTER STIRBT NIE STUMM (werk11, 5.12.: sein Nachfolger starb 20:09 binnen 1 s, das Wunden-Blatt schwieg 23 min, jede Antwort
// nannte es nur): steht das Zeichen des Geräts (es lief hier schon ein Wächter) und lebt sein Prozess nicht, weckt die nächste Antwort
// der Werkbank ihn — aus dem Baum der Linie (`blatt.linie`, der Baum der Tür, ohne WIP), sonst aus diesem Baum, mit dem Dienst seines
// Zeichens; sein Log ist `artifacts/werkbank/buch-wache.log` jenes Baums. Ein Gerät ohne Zeichen bleibt ohne Wächter
function werkWacheWecken(linie) {
    let z;
    try {
        z = JSON.parse(fs.readFileSync(WERK_ZEICHEN, "utf8"));
    } catch {
        return null;
    }
    let lebt = true;
    try {
        process.kill(z.pid, 0);
    } catch (e) {
        lebt = !!(e && e.code === "EPERM"); // er lebt unter fremdem Recht
    }
    // DER ALTE WÄCHTER WIRD ABGELÖST, WO ER SICH NICHT SELBST ABLÖST (fluss 27; brief 2 6.12.: an OMEN und GTX suchte der alte Wächter
    // den neuen Code im falsch gelesenen Linien-Baum, beide riefen `buch` von Hand): trägt das Zeichen einen anderen Code als diese
    // Antwort UND als die Linie (der seltene Weg — erst dann ein git-Ruf), löst ihn die Antwort ab, aus dem Baum, der den Code der Linie
    // trägt: dem Baum der Linie im Blatt, sonst diesem, wenn er sauber auf der Linie steht (ein Macher-Baum mit WIP nie)
    if (lebt) {
        if (z.code === WERK_CODE || z.pid === process.pid) return null;
        const L = gitKennung("origin/welt:scripts/werkbank.cjs");
        if (!/^[0-9a-f]{40}$/.test(L) || z.code === L) return null;
        // (wache1) nur der Baum der Linie (`wacheBaum`) — ein Macher-Baum, der eben sauber auf der Linie steht, wechselt im nächsten Zug
        const von = wacheBaum(linie);
        if (!von || gitRuf("hash-object", path.join(von, "scripts", "werkbank.cjs")).stdout.trim() !== L) return null;
        // (tuer5) kein Abschuss: der alte liest im nächsten Abgleich das Zeichen des neuen und geht erst, wenn dieser im Raum steht (`uebergib`)
        const kind = werkWacheStarte(path.join(von, "scripts", "werkbank.cjs"), z.broker || werkBroker());
        return { alt: z.pid, pid: kind.pid, baum: path.basename(von) };
    }
    const baum = wacheBaum(linie);
    if (!baum) return null; // (wache1) ohne Baum der Linie weckt keine Antwort — `erwachen` hebt ihn aus dem Baum der Welt
    const kind = werkWacheStarte(path.join(baum, "scripts", "werkbank.cjs"), z.broker || werkBroker());
    return { tot: z.pid, pid: kind.pid, baum: path.basename(baum) };
}
function wundenKopf() {
    const t0 = process.hrtime.bigint();
    const json = (p) => {
        try {
            return { u: JSON.parse(fs.readFileSync(p, "utf8")), um: fs.statSync(p).mtimeMs };
        } catch {
            return null;
        }
    };
    const blatt = (json(WERK_WUNDEN) || {}).u || null;
    const baum = path.resolve(root);
    // DAS NERV-URTEIL ÄLTER ALS DER KOPF SCHWEIGT (werk20): es urteilte über einen Baum, den es nicht mehr gibt — die letzte Bewegung
    // von HEAD ist die Zeit seines Reflogs (ohne git-Ruf: `.git` trägt im Arbeitsbaum den Pfad seines git-Verzeichnisses)
    const kopfUm = (() => {
        try {
            const g = path.join(baum, ".git");
            const dir = fs.statSync(g).isFile() ? path.resolve(baum, fs.readFileSync(g, "utf8").replace(/^gitdir:\s*/, "").trim()) : g;
            return fs.statSync(path.join(dir, "logs", "HEAD")).mtimeMs;
        } catch {
            return 0;
        }
    })();
    const nervRoh = json(path.join(baum, "artifacts", "glieder-lauf", "nerv-letzt.json"));
    const nerv = nervRoh && nervRoh.um >= kopfUm ? nervRoh : null;
    const linie = blatt && blatt.linie && path.resolve(blatt.linie) !== baum ? path.join(blatt.linie, "artifacts", "glieder-lauf", "nerv-letzt.json") : null; // prettier-ignore
    const folge = linie ? Object.assign(json(linie) || {}, { datei: linie }) : null;
    let z = wundenZeilen(blatt, baum, nerv, folge, Date.now());
    const ich = autorName();
    if (ich) z = [...(prozessJetzt()[ich] || []).map((x) => `PROZESS ${ich}: ${x}`), ...z];
    let geweckt = null;
    try {
        geweckt = process.env.CI ? null : werkWacheWecken(blatt && blatt.linie);
    } catch (e) {
        z = [`WÄCHTER: lag tot oder alt — NICHT geweckt: ${String((e && e.message) || e).slice(0, 200)} (\`werkbank.cjs erwachen\` hebt ihn)`, ...z.filter((x) => !/^WÄCHTER:/.test(x))]; // prettier-ignore
    }
    if (geweckt) z = [geweckt.alt ? `WÄCHTER: trug alten Code (pid ${geweckt.alt}) — abgelöst aus ${geweckt.baum} (pid ${geweckt.pid}), ohne Hand-Griff` : `WÄCHTER: lag tot (pid ${geweckt.tot}) — geweckt aus ${geweckt.baum} (pid ${geweckt.pid}); das Blatt steht nach seinem ersten Abgleich`, ...z.filter((x) => !/^WÄCHTER:/.test(x))]; // prettier-ignore
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    if (process.env.WERK_WUNDEN_MS) console.log(`WUNDEN-KOPF ${ms.toFixed(1)} ms · ${z.length} Zeilen`);
    if (!z.length) return;
    // DIE WUNDEN STEHEN EINMAL (platz6, Schlange A24; Koordinator Tor 1): ganz, wenn sich eine änderte — sonst EINE Zeile „unverändert“
    const kopf = `WUNDEN ${z.length} · ${path.basename(baum)}${blatt ? ` · Blatt ${werkVor(blatt.um, Date.now())}` : ""}`;
    // ein Vermerk heißt nie ROT/❌ (scripts/lib/urteil-zeile.cjs): die Wunde ist nicht das Urteil DIESES Befehls
    const block = require("./haushalt.cjs").gesagtBlock(kopf, z.map((x) => "  " + vermerk(x)));
    if (block === false) return console.log(`WUNDEN ${z.length} unverändert`);
    if (block === null) for (const x of [kopf, ...z.map((y) => "  " + vermerk(y))]) console.log(x);
    console.log("");
}
const vermerk = (x) => String(x).replace(/[❌⛔]\s*/g, "").replace(/(?<![A-Za-zÄÖÜäöüß])ROT(?![A-Za-zÄÖÜäöüß])/g, "rot");

// DIE WORTE VOR DER ANTWORT (fluss 31; Koordinator 6.12. 11:06: „Kommunikation ist Zustand, nicht Post“): die ungelesenen Worte an den
// Rufer — an ihn, sein Buch, sein Gerät, alle, oder ein Fund an einer Datei, die sein Baum hält (das Wunden-Blatt nennt seine offenen und
// gelandeten Dateien) — EINE Zeile je Wort, und im selben Zug quittiert (das Protokoll des Geräts, der Wächter trägt es zurück)
// DIE EINE STELLE DES LESENS (werk 18): auch `wort` (die Liste) und das Wecken von `wort --warte` lesen hier — bis 7.12. quittierte die
// Liste nichts und das Wecken nur Stöße, ein Wort ohne Stoß an den Koordinator blieb an der GTX nach drei Lesungen „ungelesen“. Ein
// fremder Text ist ein Vermerk (`vermerk`): ein „ROT“ in einem Wort machte bis hier den Ruf des LESERS rot (die Urteils-Wache, Exit 1).
// `extra` ergänzt den Leser (`koordinator: true` am Wartenden) → die Zahl der gelesenen Worte
function worteKopf(extra = {}, kopf = "WORTE") {
    const autor = autorName();
    if (!autor || autor === "unbenannt") return 0;
    const jetzt = Date.now();
    const W = WL();
    const blatt = werkJson(WERK_WUNDEN);
    const baum = path.resolve(root);
    const B = blatt && blatt.baeume ? blatt.baeume[baum] : null;
    // (tuer3, 19:27) der Rückweg erbt: ein Wort an einen toten Macher meines Buchs ist meins (`wortErbe`, das Urteil `platzTot`); (platz7
    // A21) das Urteil kommt aus seinem eigenen Blatt — der Kopf jeder Antwort lud dafür das Brief-Buch (0,1 s kalt je Griff der Hand)
    const totU = new Map();
    const tot = (n) => (totU.has(n) ? totU.get(n) : (totU.set(n, require("./platz-leben.cjs").platzTot(n, jetzt)), totU.get(n)));
    // (platz8, A20) das Erbe folgt der Zeile (`wortErbe`): die Zeilen der Briefe, gelesen erst, wenn ein Toter adressiert ist
    let zv = null;
    // (platz7 A21) die Zeilen eines Briefs aus dem Blatt des Platzes und dem Strom, den dieser Kopf schon las (`F` unten) — bis hier lud
    // jeder Griff dafür das Brief-Buch und las den Strom ein zweites Mal (52 ms im Faden der Hand)
    const zeilenVon = (n) => (zv || (zv = ((PL, b) => (m) => PL.zeileVon(((b[m] || {}).fuenf || {}).gesetz))(require("./platz-leben.cjs"), require("./platz-leben.cjs").briefeJetzt(jetzt, F).briefe)))(n); // prettier-ignore
    // (platz5, A38) DER LESER IST DER RUFER (`leserGeraet`, RFC 7239 2014): das Kind des Wächters liest für den Rufer an SEINEM Gerät; der
    // Nerv leser-geist wacht an der Quittung, die dieser Kopf schreibt
    const ich = { autor, geraet: W.leserGeraet(), namen: [B && B.name, path.basename(baum)].filter(Boolean), dateien: B ? [...B.offen.map((o) => o.d), ...B.gelandet.flatMap((g) => g.dateien || [])] : [], tot, zeilenVon, ...extra }; // prettier-ignore
    const geist = W.leserGeist(W.wer(autor, ich.geraet));
    if (geist) process.stderr.write(geist + "\n");
    const F = W.wortLesen(jetzt);
    // (platz8, A15) EINMAL je Hörer: ein zweites Wort desselben Schlüssels (`koordKlasse`) quittiert der Koordinator still mit
    let r = W.wortFuerDoppel(F, ich, jetzt);
    // (ankunft2, A15) DAS WORT GEHÖRT DEM LEBEN, IN DAS ES GING: ein Macher liest nur, was nach der Geburt seines Agenten kam (`lebenSeit`,
    // gelesen erst, wenn ein ungelesenes Wort da ist) — das Wort an ein früheres Leben desselben Namens quittiert er still
    if (r.neu.length && !W.istKoordinator(ich)) {
        const seit = W.lebenSeit(autor);
        if (Number.isFinite(seit)) r = W.wortFuerDoppel(F, { ...ich, lebenSeit: seit }, jetzt);
    }
    const { neu, doppel, vorher = [] } = r;
    // (platz8, A15) DER STOSS LIEST NUR STÖSSE: je Stoß EINE Zeile (`stossZeile`, die Handlung vorn), die Zeilen gepackt zu Ereignissen ≤
    // KOORD.zeileMax (der Rufer kappte bei ≈ 500: Mappe und Frage fielen hinten weg); die Post bleibt ungelesen für seine nächste Antwort
    if (extra.nurStoss) {
        const st = neu.filter(W.koordStoss).sort((a, b) => a.um - b.um);
        const still = doppel.filter(W.koordStoss);
        if (!st.length && !still.length) return [];
        const flut = st.length && W.wortFlut(F, ich.geraet, jetzt) && !W.wortFlut(F, ich.geraet, jetzt, W.KOORD, new Set(st.map((w) => w.id))) ? W.wortFlut(F, ich.geraet, jetzt) : null; // prettier-ignore
        // DIE QUITTUNG GILT, WENN DER HÖRER AUSGAB (Koordinator 10.12. 06:2x: „quittiert das sterbende Ohr ein Wort, ist es verloren“): hier
        // quittiert nur das Doppelte; jedes Ereignis trägt die Kennungen seiner Zeilen, der Wartende quittiert sie NACH seinem Druck
        const quittiere = (ids) => ids.length && W.wortAnhaengen(ids.map((id) => ({ g: id, wer: W.wer(autor, ich.geraet), um: Date.now() })));
        quittiere(still.map((w) => w.id));
        const zeilen = [...st.map((w) => ({ z: W.stossZeile(w), id: w.id })), ...(flut ? [{ z: `FLUT ${flut.n} Stöße in ${W.KOORD.flutMs / 60e3} min (EEMUA 191: über ${W.KOORD.flutN}) — ${flut.je} × ${flut.klasse} von ${flut.von}: \`fund scripts/lib/wort.cjs "…"\``, id: null }] : [])]; // prettier-ignore
        let k = 0;
        return W.stossEreignisse(zeilen.map((x) => x.z)).map((text) => {
            const ids = zeilen.slice(k, (k += text.split("\n").length)).map((x) => x.id).filter(Boolean);
            return { text, quittiere: () => quittiere(ids) };
        });
    }
    if (!neu.length && !doppel.length && !vorher.length) return 0;
    const nStoss = W.istKoordinator(ich) ? neu.filter(W.koordStoss).length : null;
    if (neu.length) console.log(`${kopf} ${neu.length} an ${autor}${kopf === "WORTE" ? "" : `@${ich.geraet}`}${nStoss != null ? ` (${nStoss} Stoß · ${neu.length - nStoss} Post)` : ""}${doppel.length ? ` (${doppel.length} doppelt, still quittiert)` : ""}`); // prettier-ignore
    for (const w of neu) {
        const erbe = W.wortErbe(w, ich);
        const kl = W.istKoordinator(ich) ? W.koordKlasse(w) : null;
        // (ankunft2) am Koordinator EINE Zeile je Wort: STOSS oder POST, die Klasse, der Text, der Griff (steht keiner im Text, der der Klasse)
        // (platz8, A15) dieselbe Zeile wie am Stoß (`stossZeile`, ungekürzt): die Handlung vorn
        console.log("  " + (erbe ? `ERBE von ${erbe} (sein Agent endete, du hältst sein Buch) · ` : "") + (kl ? vermerk(W.stossZeile(w, Infinity)) : vermerk(W.wortZeile(w, jetzt)))); // prettier-ignore
    }
    // DER NERV DES OHRS (platz8, A15; EEMUA 191): mehr als KOORD.flutN STÖSSE in 10 min — eine Klasse weckt zu oft, ihr Erzeuger heißt; (ankunft2)
    // EINMAL je Übertritt: nur, wenn erst die eben gelesenen Worte die Schwelle reißen (bis hier stand die Zeile vorn in JEDER Antwort)
    const flut = neu.length && W.istKoordinator(ich) && W.wortFlut(F, ich.geraet, jetzt) && !W.wortFlut(F, ich.geraet, jetzt, W.KOORD, new Set(neu.map((w) => w.id))) ? W.wortFlut(F, ich.geraet, jetzt) : null; // prettier-ignore
    if (flut) console.log(`  FLUT ${flut.n} Stöße in ${W.KOORD.flutMs / 60e3} min (EEMUA 191: über ${W.KOORD.flutN} ist Flut) — die meisten ${flut.je} × ${flut.klasse} von ${flut.von}: \`fund scripts/lib/wort.cjs "…"\` an den Halter von koordKlasse`); // prettier-ignore
    if (neu.length) console.log("");
    W.wortAnhaengen([...neu, ...doppel, ...vorher].map((w) => ({ g: w.id, wer: W.wer(autor, ich.geraet), um: jetzt })));
    return neu.length;
}
// DER GRIFF DES WORTS: ein Wort, ein Fund (an die Halter der Datei: die Bäume dieses Geräts und die Arbeiter der anderen, die ihr Buch
// offen halten — dazu jeder Baum, der sie offen hat oder zuletzt landete), das Lösen eines Gesetzes, oder die Liste mit ihren Lesern
function wortGriff(cmd, a, autor) {
    const W = WL();
    if (!autor || autor === "unbenannt") throw new Absage(`${cmd}: WERKBANK_AUTOR=<name> — ein Wort trägt seinen Sender`);
    const jetzt = Date.now();
    const geraet = W.geraetHier();
    if (cmd === "wort" && hat("los")) {
        const id = String(opt("--los", ""));
        if (!/^[0-9a-f]{10}$/.test(id)) throw new Absage("wort --los <id> — die Kennung steht in eckigen Klammern hinter dem Wort");
        W.wortAnhaengen([{ los: id }]);
        return console.log(`WORT ${id} gelöst — der Wächter trägt es zu allen Geräten`);
    }
    // DER STOSS (werk 14; Schöpfer 6.12. ≈ 21:00: „ein stoss nicht möglich, würde das system robuster machen, oder?“): EIN wartender
    // Lese-Ruf — er hält, bis ein Wort mit Stoß (die rote Kachel, `andonWorte`) an den Rufer im Protokoll des Geräts steht, druckt und
    // quittiert es und endet; der Koordinator hängt ihn als Hintergrund-Ruf an seine Sitzung, sein Ende weckt sie. Kein Takt: das
    // Betriebssystem meldet die Änderung des Protokolls (`fs.watch` am Ordner — der Wächter benennt die Datei beim Verdichten um)
    if (cmd === "wort" && hat("warte")) {
        const baum = path.resolve(root);
        const ich = { autor, geraet, namen: [path.basename(baum)], dateien: [], koordinator: true }; // wer wartet, ist der Koordinator seines Geräts
        // (platz8, A15) GEWECKT WIRD VON JEDEM WORT SEINER KLASSEN (`koordKlasse`: Tor 1 · Tor 2 · Wort eines Machers · ROT WELT beider
        // Türen · Rente), mit oder ohne Stoß — das Wort eines Machers trägt keinen und lag bis hier, bis ein STROM ihn mitnahm; was nicht
        // seine Klasse ist, erreicht ihn nie (das Sieb, scripts/lib/wort.cjs)
        // (ankunft2, A15) GEWECKT WIRD NUR VON EINER ENTSCHEIDUNG (`koordStoss`: Tor 1 · Welt oder Tür steht · ein Platz frei, den der Haushalt
        // trägt · das Wort eines Menschen mit Stoß); die Post (Tor 2, das Wort eines Machers) liest er vorn in seiner nächsten Antwort. Der
        // erste Stoß wartet KOORD.gruppeMs auf seine Nachbarn, eine Klasse, die ihn eben weckte, KOORD.intervallMs (`stossFaellig`,
        // Alertmanager group_wait 30 s · group_interval 5 m); das Wecken liest ALLE offenen Worte. `--immer`: der Ruf endet nie und druckt
        // je Wecken einen Block — EIN Monitor statt eines Neustarts je Wort
        const immer = hat("immer");
        // (platz8, A15; Koordinator 10.12. 04:27–05:57) JEDES EREIGNIS EINE ENTSCHEIDUNG: das Scharfstellen schweigt (bis hier trug jedes
        // Scharfstellen als erstes Ereignis die Zeile „hält, bis …“ — 3 in 90 min ohne Entscheidung); je Wecken nur die Stöße, je Ereignis ≤
        // KOORD.zeileMax, die Ereignisse eines Weckens im Abstand von 1,5 s (jedes kommt einzeln am Rufer an). DAS LEHEN: der neu gestellte
        // Ruf hält, ein früherer endet still vor seinem nächsten Lesen (`ohrLehenHaelt`) — nichts verloren an einen Ruf, den keiner hört
        const lehen = W.wer(autor, geraet);
        W.ohrLehenNimm(lehen);
        return new Promise((ja) => {
            let w = null;
            let uhr = null;
            let druckt = false;
            let zug = null;
            const ende = () => (clearTimeout(uhr), clearTimeout(zug), w && w.close(), ja());
            // gelesen und quittiert wird an der EINEN Stelle (`worteKopf`), je Schlüssel EINMAL
            const pruefe = () => {
                clearTimeout(uhr);
                if (druckt) return;
                if (!W.ohrLehenHaelt(lehen)) return ende();
                const F = W.wortLesen(Date.now());
                const wann = W.stossFaellig(W.wortFuer(F, ich).filter(W.koordStoss), W.stossLetzt(F, ich));
                if (wann == null) return;
                if (wann > Date.now()) return void (uhr = setTimeout(pruefe, wann - Date.now() + 50));
                const ereignisse = worteKopf({ koordinator: true, nurStoss: true });
                if (!Array.isArray(ereignisse) || !ereignisse.length) return;
                druckt = true;
                // je Ereignis: hält das Lehen noch → drucken, DANN quittieren; sonst endet der Ruf und der neue trägt den Rest
                const drucke = (i) => {
                    if (i >= ereignisse.length) return void ((druckt = false), immer ? pruefe() : ende());
                    if (!W.ohrLehenHaelt(lehen)) return ende();
                    console.log(ereignisse[i].text);
                    ereignisse[i].quittiere();
                    zug = setTimeout(() => drucke(i + 1), 1500);
                };
                drucke(0);
            };
            // derselbe Ordner trägt Protokoll und Lehen: ein neu gestellter Ruf weckt den früheren, der still endet
            const horcht = new Set([W.WORT_LOG, W.ohrLehenDatei(lehen)].map((p) => path.basename(p)));
            w = fs.watch(path.dirname(W.WORT_LOG), (_, f) => horcht.has(String(f || "")) && pruefe());
            pruefe();
        });
    }
    let text = String(a[0] || "");
    let an = String(opt("--an", "alle")).split(",").map((x) => x.trim()).filter(Boolean);
    let d = null;
    if (cmd === "fund") {
        d = String(a[0] || "").replace(/\\/g, "/").replace(/^\.\//, "");
        text = String(a[1] || "");
        if (!d || !text.trim()) throw new Absage('fund <datei> "<was du fandest>" — an den, der die Datei hält');
        an = halterVon(d);
    }
    if (!text.trim()) {
        if (cmd === "fund") throw new Absage("fund: der Text fehlt");
        // die Liste LIEST: was an den Rufer ging, steht zuerst und ist quittiert (werk 18 — bis 7.12. las die Liste und quittierte nichts)
        // `wort --ohr` liest nur (quittiert nichts): die Zeile des Ohrs für jeden Rufer
        if (!hat("ohr")) worteKopf();
        // (platz8, A15) DAS OHR in einer Zeile: was an den Koordinator ging ↔ was er hört, dieselbe Stunde, dasselbe Protokoll
        if (W.istKoordinator({ autor }) || hat("ohr")) {
            // (platz8, A15) `--bis HH:MM --spanne <min>`: dasselbe Ohr über ein vergangenes Fenster (heute, Ortszeit) — das Vorher am Protokoll
            const bisM = /^(\d{1,2}):(\d{2})$/.exec(String(opt("--bis", "")));
            const bis = bisM ? new Date(new Date(jetzt).setHours(Number(bisM[1]), Number(bisM[2]), 0, 0)).getTime() : jetzt;
            const spanneMin = Math.max(1, Number(opt("--spanne", 60)) || 60);
            const o = W.wortOhr(geraet, bis, W.WORT_LOG, spanneMin * 60e3);
            const s = (x) => (x == null ? "–" : `${x} s`);
            if (bisM || hat("spanne")) console.log(`OHR GELESEN koordinator@${geraet} · ${spanneMin} min bis ${new Date(bis).toLocaleTimeString("de-CH")}: er las ${o.gelesen} Worte (außerhalb seiner Klassen ${o.gelesenAusser}, mehr als einmal ${o.gelesenDoppelt}, STROM ${o.gelesenStrom}), Tor 2 bis zum Lesen ${s(o.tor2Gelesen)} · DAS GESETZ: Tor 2 bis zum Wecken ${s(o.tor2Wecken)}, ${o.ereignisse} Ereignisse (über ${W.KOORD.zeileMax} Zeichen ${o.ereignisUeber}, das längste ${o.ereignisMax}), Zeichen bis zum Griff höchstens ${o.handlungMax} (Band ${W.KOORD.handlungMax}), der Rohtext eines Stoßes bis ${o.rohMax} (über ${W.KOORD.zeileMax}: ${o.rohUeber})`); // prettier-ignore
            console.log(`OHR koordinator@${geraet} · ${spanneMin} min: an seine Adresse ${o.adressiert} Worte (außerhalb seiner Klassen ${o.ausser}, doppelt ${o.doppeltVorher}) → er hört ${o.gehoert} (${Object.entries(o.je).map(([k, n]) => `${k} ${n}`).join(" · ") || "—"}; außerhalb 0, doppelt ${o.doppelt}), davon Stöße ${o.stoesse} → ${o.wecken} Wecken (gebündelt ${W.KOORD.gruppeMs / 1000} s, je Klasse ${W.KOORD.intervallMs.tor1 / 60e3} min), höchstens ${o.stossMax} in ${W.KOORD.flutMs / 60e3} min (Band EEMUA 191: manageable 2–4 je 10 min) · das Fenster der Faltung reicht ${o.fensterMin ?? "–"} min zurück\n`); // prettier-ignore
            if (hat("ohr")) return null;
        }
        const L = W.wortLeitstand(W.wortLesen(jetzt), 24);
        if (!L.length) return console.log("WORTE: keine an diesem Gerät (die letzten 3 Tage, dazu die angehefteten Gesetze)");
        return console.log(L.map((w) => `${vermerk(W.wortZeile(w, jetzt))}\n    → an ${w.an.join(" · ")} · ${w.gelesen.length ? `gelesen von ${w.gelesen.join(" · ")}` : "ungelesen"}`).join("\n")); // prettier-ignore
    }
    const lang = W.wortZuLang(text); // (platz8, A20) über der Grenze verweigert, nie still gekappt
    if (lang) throw new Absage(`${cmd}: ${lang}`);
    // (ankunft2, A15) `--stoss`: das Wort eines Menschen weckt den wartenden Koordinator — nur für eine Entscheidung, die nur er fällt
    // (Neu-Laden, der Ort des Spielers); ohne Stoß ist es Post, vorn in seiner nächsten Antwort
    const w = W.wortNeu({ von: autor, geraet, an, text, gesetz: hat("gesetz"), datei: d, stoss: hat("stoss") }, jetzt);
    W.wortAnhaengen([{ w }]);
    const anK = w.an.some((a) => /^koordinator(@.*)?$/i.test(a));
    console.log(`${vermerk(W.wortZeile(w, jetzt))}\n→ an ${w.an.join(" · ")}${d && an[0] === "halter" ? ` (kein Arbeiter hält ${d} jetzt offen — jeder Baum, der sie offen hat oder zuletzt landete, hört es)` : ""} — der Wächter trägt es binnen ${WERK.erneuernMs / 1000} s zu allen Geräten; vorn in der nächsten Antwort des Empfängers, gelesen = quittiert (\`werkbank.cjs wort\` nennt die Leser)${anK ? (W.koordStoss(w) ? " · STOSS: es weckt den Koordinator" : " · POST: es weckt den Koordinator nicht — eine Entscheidung, die nur er fällt (Neu-Laden, Ort des Spielers), trägt `--stoss`") : ""}`); // prettier-ignore
    return null;
}
// DER HALTER EINER DATEI (`fund`, der Zähler der Zeugen): jeder Baum, der sie offen hat oder zuletzt landete, jeder fremde Arbeiter an
// ihrem Buch — sonst „halter“ (jeder, der sie hält, hört es)
function halterVon(d) {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, "cores.manifest.json"), "utf8"));
    const buch = buchVon(d, manifest);
    const blatt = werkJson(WERK_WUNDEN) || {};
    const halter = new Set();
    for (const B of Object.values(blatt.baeume || {})) if (B.offen.some((o) => o.d === d || o.buch === buch) || B.gelandet.some((g) => (g.dateien || []).includes(d))) halter.add(B.name); // prettier-ignore
    for (const F of Object.values(blatt.fremd || {})) for (const x of F.arbeiter || []) if (x.buecher.includes(buch)) halter.add(x.name);
    return halter.size ? [...halter] : ["halter"];
}
// das Referenzbild des Pflichtenhefts als Bild des Machers (werk26): `ref` ein Pfad oder ein Name aus referenz/ → die Zeile der Antwort.
// Geschrieben (nie kopiert: die Kopie unter Windows behält die alte Zeit, die Kachel nähme sie nicht als Bild DIESER Aufgabe) mit der
// Zeit des Rufs; ein älteres `bild-referenz-<autor>` weicht
async function referenzAlsBild(ref, autor) {
    let p = null;
    try {
        p = require("./referenz.cjs").istName(ref) ? (await require("./referenz.cjs").hole(root, ref)).pfad : path.resolve(ref);
    } catch (e) {
        return `REFERENZBILD ${ref}: der Griff holt es nicht — ${String((e && e.message) || e).slice(0, 160)} (die Kachel nennt nur den Namen)`;
    }
    if (!p || !studioBildArt(p) || !fs.existsSync(p)) return `REFERENZBILD ${ref}: kein Bild auf der Platte (png, jpg) — die Kachel nennt nur den Namen`; // prettier-ignore
    const ext = /\.jpe?g$/i.test(p) ? ".jpg" : /\.png$/i.test(p) ? ".png" : null;
    if (!ext) return `REFERENZBILD ${ref}: die Kachel trägt png oder jpg — ${path.basename(p)} bleibt ein Name`;
    const name = `bild-referenz-${String(autor).replace(/[^\w-]/g, "_")}`;
    fs.mkdirSync(ablage(), { recursive: true });
    for (const alt of [".jpg", ".png"]) if (alt !== ext) fs.rmSync(ablage(name + alt), { force: true });
    fs.writeFileSync(ablage(name + ext), fs.readFileSync(p));
    return `REFERENZBILD → ${path.relative(root, ablage(name + ext))}: das Bild des Machers an I (der Wächter trägt es zur Kachel, neben das Pflichtenheft)`; // prettier-ignore
}
// DER HAKEN SETZT SICH SELBST (Koordinator 4.12. Kopf 12): `start`, `folge` und `reflex` setzen `core.hooksPath` auf scripts/hooks,
// wenn der Klon keinen trägt (alle Arbeitsbäume eines Klons erben ihn), und sagen es in EINER Zeile; ein anderer Pfad bleibt, beim Namen
function hakenSetzen() {
    const ist = gitRuf("config", "--get", "core.hooksPath").stdout.trim();
    if (ist === "scripts/hooks") return;
    if (ist) return console.log(`HAKEN: core.hooksPath steht auf „${ist}“ — der Takt im Schub (scripts/hooks/pre-push) bleibt aus`);
    const g = gitRuf("config", "core.hooksPath", "scripts/hooks");
    console.log(g.status === 0 ? "HAKEN: core.hooksPath = scripts/hooks gesetzt — ein Schub auf welt fährt ab jetzt den Takt (scripts/hooks/pre-push: Prettier, node --check, Lint, Atlas)" : `HAKEN: core.hooksPath nicht gesetzt — ${gitZeile(g)}`); // prettier-ignore
}
// `erwachen [--still]` (scripts/lib/erwachen.cjs): EINE Antwort über das Gerät — `--still` ist der Wecker der Aufgabenplanung (alle 5 min),
// er schreibt nur, wenn er hob oder Rot sah, in `artifacts/werkbank/erwachen.log` des Baums der Welt
async function erwachenBefehl() {
    const ER = require("./erwachen.cjs");
    if (SELBST) return selbsttestEnde(ER.erwachenSelbsttest(), "die Dienste des Geräts erkennen sich an ihrer Befehlszeile (die Folge der eigenen Tür, nie --einmal, nie ein Ruf), höchstens 3 Hebungen je Dienst in 10 min, die Kette der Ahnen nennt die Sitzung (claude) beim Namen und endet am toten Ahn oder an einer neu vergebenen Nummer, der Haupt-Klon geht nur sauber auf main ohne eigene Köpfe vorwärts, Wecker und Aufgabe tragen Pfade mit Leerzeichen und XML-Zeichen ganz; trocken: die deaktivierte Aufgabe heißt DEAKTIVIERT, ohne Aufgabe steht „kein Halter des Halters eingetragen“, der Leib von erwachen schreibt die Aufgabenplanung nie (Mutante: der Leib von 69710860 wird rot)"); // prettier-ignore
    // DER HALTER DES HALTERS NUR AUF AUSDRÜCKLICHEN RUF (Koordinator 7.12. 04:16): `erwachen plan an|aus|zeige` — `erwachen` selbst liest ihn nur
    if (argv[1] === "plan") {
        const baum = klonWert("werkbank.weltbaum") || root;
        return console.log(ER.planGriff(argv[2], baum, path.join(baum, "artifacts", "werkbank")).join("\n"));
    }
    const HL = WERK_HL();
    const still = hat("still");
    const r = await ER.erwachen({
        root,
        port: PORT,
        still,
        git: (cwd, ...a) => require("child_process").spawnSync("git", a, { cwd, encoding: "utf8", windowsHide: true, maxBuffer: 1 << 26 }),
        akt: (port) => werkbankRuf(port, "/akt"),
        schritteTafel: (s) => require("./schritt.cjs").schritteTafel(s),
        haushaltKopf: () => HL.haushaltKopf(werkJson(HL.HAUSHALT_BLATT), Date.now()),
        eicheZeile: () => {
            const e = werkJson(HL.HAUSHALT_EICHE);
            if (e && e.reset > Date.now()) return null;
            return `${e ? `lief ${new Date(e.reset).toLocaleString("de-DE")} ab` : "fehlt"} — EIN Akt mit den Zahlen der App: \`werkbank.cjs haushalt eiche <prozent> <hh:mm | TT.MM. hh:mm>\` (das Wochen-Fenster mit seinem Datum)`; // prettier-ignore
        },
    });
    if (!still) return console.log(r.zeilen.join("\n"));
    // ein stehendes Rot EINMAL je Wortlaut (die Zahlen in der Zeile zählen nicht), jedes Heben immer
    const sig = path.join(r.ablage, "erwachen-rot.txt");
    const neu = r.rot.map((x) => x.replace(/\d+/g, "#")).join("\n");
    let alt = "";
    try {
        alt = fs.readFileSync(sig, "utf8");
    } catch {}
    if (r.gehoben.length || neu !== alt) fs.appendFileSync(path.join(r.ablage, "erwachen.log"), `${new Date().toISOString()} ${r.zeilen.join("\n")}\n`), fs.writeFileSync(sig, neu); // prettier-ignore
    return null;
}
// DIE HILFE EINES BEFEHLS (werk 8): seine Zeilen im Kopf dieser Datei — `node scripts/werkbank.cjs <befehl> …` und die eingerückten
// Folgezeilen; ohne Befehl der ganze Kopf. Die EINE Quelle des Gebrauchs: `hilfe <befehl>` und jede Absage nennen dieselben Zeilen
// DIE BLÖCKE DES KOPFS (platz7, A24a; rein auf dem Text): je Befehlszeile ein Block { namen, zeilen } samt seinen Folgezeilen
function hilfeBloecke(kopf = ausDatei(WERKBANK).split('"use strict"')[0].trimEnd()) {
    const bloecke = [];
    let b = null;
    for (const z of kopf.split("\n")) {
        const m = /^\/\/\s{3}node scripts\/werkbank\.cjs (\S+(?: \| \S+)*)/.exec(z);
        if (m) bloecke.push((b = { namen: m[1].split(" | "), zeilen: [] }));
        else if (!/^\/\/\s{20,}\S/.test(z)) b = null;
        if (b) b.zeilen.push(z.replace(/^\/\/ {0,3}/, "  "));
    }
    return bloecke;
}
function hilfeZu(befehl) {
    if (!befehl) return ausDatei(WERKBANK).split('"use strict"')[0].trimEnd();
    return hilfeBloecke()
        .filter((b) => b.namen.includes(befehl))
        .flatMap((b) => b.zeilen)
        .join("\n");
}
// DAS REGISTER UND DIE WORTSUCHE (platz7, A24a; Yang et al. 2024, SWE-agent: die zusammengefasste Suche löst 18,0 % gegen 12,0 % der
// iterativen): 10 Läufe am 10.12. suchten die Form eines Griffs 9,4-mal je Lauf im Quelltext oder im ganzen Kopf (37 k Zeichen) —
// `hilfe` ohne Wort ist eine Zeile je Befehl, `hilfe <wort>` (kein Befehl) jeder Block, der das Wort trägt: bis HILFE.ganz Blöcke
// ganz, darüber je Block die Befehlszeile und die Zeilen mit dem Wort
// (platz8 nach Grok G9, A24a) `hilfe` ohne Wort druckt nur die Griffe vorn und eine Zeile für die Linsen — 206 Zeilen zahlte jeder
// Macher in jedem folgenden Ruf; `hilfe --alle` druckt das ganze Register (registerZeilen: die Decke der kurzen Form)
const HILFE = { registerMax: 8000, registerZeile: 80, registerZeilen: 20, zeile: 150, ganz: 3, trefferMax: 60 };
const hilfeKurz = (z, n = HILFE.zeile) => (z.length > n ? z.slice(0, n - 1) + "…" : z);
// DIE ACHT GRIFFE EINES LAUFS VORN (platz6, A21; Koordinator 10.12.: 89 Befehle gleichrangig, ≈ 60 davon Linsen, 0 Rufe `studio` in
// 14 Läufen): Hick 1952 / Hyman 1953, T = b·log2(n+1) — die Wahl unter 89 kostet 6,5 bit, unter 8 Griffen 3,2 bit; die Linsen und der
// Betrieb stehen getrennt darunter. Der Buchstabe nennt, wo im IPERKA-Lauf der Griff fällt
const GRIFFE = [["brief", "I"], ["referenz", "I"], ["schritt", "I–A"], ["studio", "R"], ["tausch", "R"], ["blick", "K"], ["lande", "A"], ["wort", "A"]]; // prettier-ignore
function hilfeRegister(bloecke = hilfeBloecke(), alle = false) {
    const zeile = (b, vor = "") => hilfeKurz(b.zeilen[0].replace(/^ {2}node scripts\/werkbank\.cjs /, `  ${vor}`).replace(/(\S)\s{2,}/g, "$1  "), HILFE.registerZeile); // prettier-ignore
    const griff = (b) => GRIFFE.find(([n]) => b.namen.includes(n));
    const vorn = GRIFFE.flatMap(([n, buchst]) => bloecke.filter((b) => griff(b) && griff(b)[0] === n).map((b) => zeile(b, `${buchst.padEnd(3)} `)));
    const rest = bloecke.filter((b) => !griff(b)).map((b) => zeile(b));
    return [`DIE WERKBANK — ${bloecke.length} Befehle; \`hilfe <befehl>\` druckt seinen Block, \`hilfe <wort>\` (etwa --serie, zurueck, Tür) jeden Block, der das Wort trägt`, `DIE ACHT GRIFFE EINES LAUFS (${GRIFFE.map(([n]) => n).join(" · ")}; der Buchstabe ist der IPERKA-Schritt — den fertigen Weg deiner Zeile druckt \`brief\` als DEIN WEG)`, ...vorn, `DIE LINSEN UND DER BETRIEB — ${rest.length} Befehle (messen, wachen, koordinieren; ein Lauf braucht sie selten)`, ...(alle ? rest : [`  … ${rest.length} weitere: \`hilfe --alle\``])].join("\n"); // prettier-ignore
}
function hilfeSuche(wort, bloecke = hilfeBloecke()) {
    const w = String(wort).toLowerCase();
    const treffer = bloecke.filter((b) => b.zeilen.some((z) => z.toLowerCase().includes(w)));
    if (!treffer.length) return "";
    const kopf = `hilfe „${wort}“: ${treffer.length} Block/Blöcke (${treffer.map((b) => b.namen[0]).join(" · ")})`;
    if (treffer.length <= HILFE.ganz) return [kopf, ...treffer.flatMap((b) => b.zeilen)].join("\n");
    const aus = treffer.flatMap((b) => [hilfeKurz(b.zeilen[0]), ...b.zeilen.slice(1).filter((z) => z.toLowerCase().includes(w)).map((z) => "   … " + hilfeKurz(z.trim(), HILFE.zeile - 5))]); // prettier-ignore
    return [kopf, ...aus.slice(0, HILFE.trefferMax), ...(aus.length > HILFE.trefferMax ? [`  … ${aus.length - HILFE.trefferMax} Zeilen mehr — ein Wort genauer`] : [])].join("\n"); // prettier-ignore
}
// DER NERV DES REGISTERS (rein, auf dem Text, den `hilfe` ohnehin rechnet): das Register trägt jeden Block in einer Zeile und bleibt
// unter HILFE.registerMax Zeichen — sonst liest der Macher wieder den ganzen Kopf (Täter: der Block mit der längsten Zeile)
function hilfeRegisterHaelt(register, bloecke) {
    const zeilen = register.split("\n").filter((z) => z.startsWith("  ")).length; // (A21) die Köpfe der Griffe und Linsen zählen nicht
    if (zeilen > HILFE.registerZeilen) return `NERV hilfeRegister: ${zeilen} Zeilen für ${bloecke.length} Befehle (Soll ≤ ${HILFE.registerZeilen}, der Rest steht hinter \`hilfe --alle\`) — Täter scripts/lib/werkbank-wort-griff.cjs hilfeRegister`; // prettier-ignore
    if (register.length > HILFE.registerMax) return `NERV hilfeRegister: ${register.length} Zeichen > ${HILFE.registerMax} (Yang 2024: das Fenster schlägt die ganze Datei) — Täter scripts/lib/werkbank-wort-griff.cjs hilfeRegister`; // prettier-ignore
    return null;
}

Object.assign(WERKBANK_NAMEN, { WERK_CODE, WERK_LIB, WERK_ZEICHEN, werkWacheStarte, wacheBaumWahl, wacheBaum, werkWacheSichern, werkVor, werkBuchTafel, buchBefehl, KOPF_NACH, WUNDEN_BEFEHLE, WUNDE_GERAET_STILL_MS, WUNDE_STILL_MS, fremdAusBlatt, wundenZeilen, werkWacheWecken, wundenKopf, vermerk, worteKopf, wortGriff, halterVon, referenzAlsBild, hakenSetzen, erwachenBefehl, hilfeZu, hilfeBloecke, hilfeRegister, hilfeSuche, hilfeRegisterHaelt, HILFE, GRIFFE }); // prettier-ignore
module.exports = { binden: () => { ({ Absage, HL, PORT, SELBST, SKRIPTE, WERK, WERKBANK, WERK_HL, WERK_WUNDEN, WL, ablage, argv, ausDatei, autorName, buchVon, fs, gitKennung, gitRuf, gitZeile, hat, klonWert, nervDateien, nervEigen, nervZeilen, opt, path, prozessJetzt, root, rufe, selbsttestEnde, studioBildArt, werkBlob, werkBroker, werkJson, werkbankRuf } = WERKBANK_NAMEN); } }; // prettier-ignore
