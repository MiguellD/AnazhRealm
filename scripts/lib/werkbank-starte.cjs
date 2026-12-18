"use strict";
// werkbank-starte.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): starte
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { AA, ABRUF_MUSTER, ABRUF_VERZUG, AT, AU, AUSGABE_INSTALL, Absage, BAND, BELEG_INSTALL, BILD_ART, BILD_DES_AKTS, BILD_PULS, BILD_PULS_SEITE, BOE, BRUCH_STAND_JS, DIAET, DROSSEL, ECHT, FALTE_INSTALL, FLUSS_INSTALL, FOLGE_OHNE_WELT, GPU_BAND, GPU_DES_AKTS, GPU_FEHLER, GPU_FEHLER_INSTALL, GPU_FEHLER_OBJEKT, HL, HOLZ, KARTE_BUCHUNG, KARTE_STAND, LADE_KLASSE_OHNE, LADE_ORT_ERBE, LEER_SEITE, LESE_NEBEN_MS, LL, OHNE_WELT, PIPELINE_VERZUG, PORT, RAUM_LEER_MB, SCHAU_DING_TEXT, SCHAU_NAH_M, SCHAU_RUHE_MS, SCHAU_RUHT, SCHWARZ, SEITEN_PORT, SERIE, SICHT, SK, SP, SPEICHER_SEITE, STAMM_BUCH, STAND, START_MESSORT, START_ORT, SW_LIB, TAUSCH_ABLEITUNG, TAUSCH_BAND, TAUSCH_NAHT, TREPPE, TREPPE_NEU, TREPPE_UHR, TUER_HEISS, TUER_WERKZEUGE, UEBERGABE, WACHE, WARTEN_SEITE, WERKBANK, WERK_BRIEFE, WERK_HL, WERK_WUNDEN, WIESE_INSTALL, WIRKUNG_LESEN_MS, WL, WW, ZAEHLER_INSTALL, ZEUGEN_FALSCH, ZL, ZZ, ablage, ableitungFortschritt, ableitungOffenSeite, ankunftHeilNerv, ankunftStill, ausDatei, bandEinschwingen, bandProben, berichtEin, bildGriff, bildNachAbleitung, bildUhrSeite, bildUrteil, blickKlassen, boeUrteil, boeVarianz, briefAnnehmen, browserAbgeben, browserUebernehmen, buchNamen, buchZeile, echtSeite, evalName, fadenNamen, fehlerText, fremdLebt, fremdZeile, fs, gangLauf, geschichteWahl, gitBlob, gitKennung, gitRuf, gitStand, gliederDerSeite, gpuUrteil, griffZeilen, halteBis, halterGriff, halterSperre, halterSperreZeile, hat, heapBuecher, heapStichprobe, http, istWeltSeite, jsonAb, jsonLesen, jsonSchreiben, kaltBuecher, kaltFrachtLaden, kaltFrachtSetzen, kaltFrachtWandle, frachtRand, frachtRandMuster, zugUeberdeckt, kaltImAkt, kaltOhneWortNerv, kernStand, kleinStufe, ladeBild, ladeBuchNeu, ladeBuchen, ladeOrt, ladeOrtPaar, ladungAnkunft, ladungKurz, landungenBild, leinwandMitte, leserHoertUmzug, linieLesung, linieUebergang, loopGabe, streifenAbgleich, streifenNerv, tuerStreifenSoll, loopVorUrteil, luma709, mitte, mitteWert, mitteZeile, nachreichLauf, namenFehlen, namenLeser, ohneStand, ordnerFuer, ortNachLaden, ortZug, path, pngDatei, portVorWelt, profilVorStart, prozessSchreiben, pulsSeite, raumZeile, root, rufe, schauGlieder, schauOrt, schirmBild, schirmBuchNeu, schirmBuchen, schirmKurz, schnappWahl, schrittText, schubUrteil, schwarzUrteil, seitenAbbruch, seitenStimmeSeite, seitenTeile, selbstTaeter, spielRot, navigationsWurf, SELBST_EREIGNIS_MS, serieOhneWiederkehr, sleep, sollAblage, sollIstSchreiben, speicherFalte, heapJeTauschNerv, seiteJeTauschNerv, speicherOrte, speicherReise, stammLib, startFenster, startePuppeteer, statikServer, statusSeite, stichSeiteNerv, stichSeiteWahl, stoffBruchSeite, stoffBruchUrteil, aktRestMs, blobHaltUrteil, stromSeite, tauschAbsage, tauschArgs, tauschGebuchtJe, tauschLadungNerv, tauschRueckGrund, tauschRueckzug, tauschWacheBilder, tierZahl, totenschein, treppeBlind, treppeLadeS, treppeRuht, treppeSchritt, treppeStapel, treppeStieg, treppeVomSchein, treppeVon, treppeWortVon, tuerAufrufErbe, tuerCodeStand, tuerEinreihen, tuerScheinLesen, tuerWache, tuerWahl, tuerWege, umstellen, umzugEnde, umzugHalter, umzugLaeuftZeile, umzugStand, urteilLeitern, vorhangStill, vramAbgriff, wacheFrist, wacheGroesse, wacheNachAbleitung, wacheZeile, weltFassung, weltHeilen, weltStudioSeiten, werkJson, werkbankRuf, werkzeugStempel, werkzeugeFehlen, wetterUrteil, werkBuehneHaelt, schauDingHaelt, werkImRahmen, werkBildMitteHaelt, werkSpielerHaelt, poseGenommen, wirkungZeile, zeitAblage, zeugenBild, zugFrischNerv, zugHalbNerv, zugKaltText, zugKaltUrteil, zugOhneRufer, zugOrdnung, zugReihe, zurueckDateien, zurueckImBaum } = WERKBANK_NAMEN; // prettier-ignore

async function starte() {
    startFenster(), echtSeite(); // die Schalter des Starts urteilen vor dem ersten Griff (eine falsche Angabe ist eine Absage)
    // DIE WEICHE DER CI (welt-boot `starteBrowser`): die Werkbank zeichnet — eine CPU-Gruppe der CI trägt sie nie, ihre Stelle ist
    // die Karte (check.yml `echt`). Bis w27-swift-raus fuhren gate:nah-fern und gate:schatten-terminator so still swiftshader.
    if (process.env.CI_KLASSE === "cpu")
        throw new Error("CI_KLASSE=cpu: die Werkbank zeichnet — ihre Stelle ist die Karte");
    // DER PORT VOR DER WELT (tuer3, `portVorWelt`): ein Start ohne Übergabe hält seinen Port, bevor er Profil, Schein oder Chrome berührt
    const portHalt = UEBERGABE ? null : await portVorWelt(PORT);
    const { linsenWebGpuArgs, adapterZeile, echteWebGpuArgs } = require("./software-gpu.cjs");
    // DIE KALTE FRACHT (werk29, `kaltFrachtSetzen`): je Datei der Text eines Tauschs, der nicht heiß ging — der Seiten-Server liefert ihn
    // jeder Ladung (Tür, Folge, die Seite selbst, ihre Fäden), solange die Linie die Datei nicht bewegt. datei → { text, blob, amKopf, autor, nr, baum, grund, seit }
    // DER RAND DER SEITE (A103, `frachtRand`): bei ECHT liefert save-server die Seite, der Server der Tür hört keine Anfrage — die Fracht
    // steht dann am Netz-Rand der Seite (eigene CDP-Sitzung, angelegt in der Geburt); jede Änderung der Fracht gleicht ihre Muster ab
    let randCdp = null;
    let randZuletzt = "";
    const frachtRandAbgleich = () => {
        if (!ECHT || !randCdp) return;
        const m = frachtRandMuster(kaltFracht, weltTraegt);
        if (m.map((x) => x.urlPattern).join("\n") === randZuletzt) return;
        randZuletzt = m.map((x) => x.urlPattern).join("\n");
        (m.length ? randCdp.send("Fetch.enable", { patterns: m }) : randCdp.send("Fetch.disable")).catch((e) => console.log(`[tür] RAND DER SEITE: ${e.message}`)); // prettier-ignore
    };
    const RandMap = class extends Map {
        set(k, v) { super.set(k, v); frachtRandAbgleich(); return this; } // prettier-ignore
        delete(k) { const r = super.delete(k); if (r) frachtRandAbgleich(); return r; } // prettier-ignore
        clear() { super.clear(); frachtRandAbgleich(); } // prettier-ignore
    };
    const kaltFracht = new RandMap();
    // (platz8, A134, `kaltFrachtWandle` … `heiss`) DIE STEHENDE WELT LIEFERT, WAS SIE TRÄGT: zwischen dem Ende ihres Ladens und der nächsten
    // Navigation bekommt jeder frische Abruf einer Datei, die die Welt heiß trägt, deren Text (`weltTraegt`), nie die Linie
    const weltSteht = { ja: false };
    const heissJetzt = () => (weltSteht.ja && !boot.ladend ? weltTraegt : null);
    const seiten = statikServer({ wandle: kaltFrachtWandle(kaltFracht, (d) => gitKennung(`HEAD:${d}`) || null, null, heissJetzt) });
    // DIE TÜR WARTET AUF IHRE SEITE (tuer2 8.12.; Radeon 15:39:41: der save-server :4396 starb mit dem Chrome der Welt, drei Heilungen
    // fielen binnen 44 s an „net::ERR_CONNECTION_REFUSED at http://localhost:4396“, die Welt lag 7 min tot, bis die Hand sie kalt
    // startete — der Wecker hob den Server erst 15:44:58): der save-server ist die Abhängigkeit der echten Tür (systemd `Requires=` +
    // `After=`) — Start und jede Heilung fragen ihn zuerst; schweigt er an einem Port DIESES Geräts, hebt die Tür ihn aus ihrem Baum
    // (dieselbe Grenze wie der Wecker, `hebungDarf` über `erwachen-hebungen.json`: 3 je 10 min) und wartet gezählte Blicke, bis er
    // bereit ist. Band: Kubernetes readinessProbe — kein Verkehr vor bereit, Vorgabe periodSeconds 10 × failureThreshold 3 = 30 s;
    // hier 120 Blicke à 500 ms = 60 s. → null (er war da) · die Zeile (er kam) · wirft beim Namen (er kam nicht)
    async function seiteBereit() {
        if (!ECHT) return null;
        const url = echtSeite();
        const da = () => new Promise((r) => http.get(url + "/", { agent: false, timeout: 2000 }, (res) => (res.resume(), r(res.statusCode === 200))).on("error", () => r(false)).on("timeout", function () { this.destroy(); r(false); })); // prettier-ignore
        if (await da()) return null;
        const t0 = Date.now();
        const m = /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::(\d+))?$/.exec(url);
        const sPort = m ? Number(m[1] || 80) : 0;
        let gehoben = null;
        if (sPort && fs.existsSync(path.join(root, "save-server.js"))) {
            const ER = require("./erwachen.cjs");
            const hebFile = ablage("erwachen-hebungen.json");
            let heb = {};
            try {
                heb = JSON.parse(fs.readFileSync(hebFile, "utf8"));
            } catch {}
            const name = `save :${sPort}`;
            const d = ER.hebungDarf(heb[name], t0);
            if (d.darf) {
                heb[name] = [...(heb[name] || []).filter((t) => t0 - t < ER.ERWACHEN.fensterMs), t0];
                fs.mkdirSync(path.dirname(hebFile), { recursive: true });
                fs.writeFileSync(hebFile, JSON.stringify(heb));
                gehoben = ER.dienstStarten({ datei: path.join(root, "save-server.js"), argv: [], cwd: root, env: { PORT: String(sPort) }, log: ablage(`save-${sPort}.log`) }).pid; // prettier-ignore
            } else gehoben = `nicht gehoben (${d.n}-mal binnen 10 min, der Wecker hält ihn)`;
        }
        for (let n = 1; n <= 120; n++) {
            await sleep(500);
            if (await da()) return `der save-server ${url} schwieg — ${typeof gehoben === "number" ? `die Tür hob ihn (Prozess ${gehoben}, außerhalb jeder Sitzung)` : "er kam wieder"}, bereit nach ${((Date.now() - t0) / 1000).toFixed(1)} s`; // prettier-ignore
        }
        throw new Error(`der save-server ${url} antwortet nicht binnen 60 s (${typeof gehoben === "number" ? `gehoben als Prozess ${gehoben}, Log ${ablage(`save-${sPort}.log`)}` : gehoben || "ein fremdes Gerät, die Tür hebt ihn nicht"})`); // prettier-ignore
    }
    // DIE KALTE ABLÖSUNG (platz5, `uebergabeKaltWahl`): der Nachfolger ohne Browser beendet die alte Tür (ihr Browser ist fort, sie lauscht
    // nur noch als Hülle) und startet die Tür mit ihrem Aufruf neu — derselbe Weg wie Stufe 2 der Treppe (`tuerNeustart`), am Ort ihres
    // Scheins (`weltOrt`, WERKBANK_LADE_ORT); die Zeile „ÜBERNAHM KALT“ nennt dem Übergeber Kopf und Code, dann endet er 0
    async function uebergabeKalt(a, grund) {
        const ER = require("./erwachen.cjs");
        let schein = null;
        try {
            schein = jsonLesen(ablage(`tuer-${PORT}-letzte.json`));
        } catch {}
        const altPid = Number(a.pid || process.env.WERKBANK_UEBERGABE_VON) || null;
        delete process.env.WERKBANK_UEBERGABE_VON; // die Epoche gilt diesem einen Ruf, nie der neuen Tür
        const ort = schein && (!altPid || schein.pid === altPid) ? schein.weltOrt || null : null;
        if (altPid && altPid !== process.pid && ER.lebt(altPid)) {
            try {
                process.kill(altPid);
            } catch {}
            for (let n = 0; n < 40 && ER.lebt(altPid); n++) await sleep(250);
            if (ER.lebt(altPid)) throw new Error(`start --uebergabe: ${grund} — die alte Tür (Prozess ${altPid}) endet nicht binnen 10 s`);
        }
        const auf = a.aufruf && a.aufruf.datei ? a.aufruf : { datei: WERKBANK, argv: process.argv.slice(2) };
        const kind = ER.dienstStarten({ datei: auf.datei, argv: auf.argv.filter((x) => x !== "--uebergabe"), cwd: path.resolve(path.dirname(auf.datei), ".."), env: { WERKBANK_AUTOR: "uebergabe", ...(ort ? { WERKBANK_LADE_ORT: JSON.stringify(ort) } : {}) }, log: ablage(`tuer-${PORT}.log`) }); // prettier-ignore
        const kopf = require("./tuer-uebergabe.cjs").codeKopf(root);
        console.log(`WERKBANK ÜBERNAHM KALT die Tür :${PORT} vom Prozess ${altPid || "?"} — ${grund}: die alte Tür ist abgelöst, die neue (Prozess ${kind.pid}) gebiert ${ort && ort.ort ? `am Ort ${JSON.stringify(ort.ort)}` : "am Ort des Starts"} · Kopf ${a.kopf || "?"} → ${kopf || "?"} (Code ${werkzeugStempel()})`); // prettier-ignore
        process.exit(0);
    }
    if (ECHT) {
        // Der Flugschreiber schreibt nur vom save-server-Ursprung (isSaveServerHost) — ohne ihn kein Echt-Lauf; schweigt er, wartet der Start
        const sw = await seiteBereit();
        if (sw) console.log(`[start] ${sw}`);
    } else if (!UEBERGABE) await seiten.lausche(SEITEN_PORT); // die Übergabe lauscht erst, wenn die alte Tür ging (unten)
    // DIE ÜBERGABE: das Profil des lebenden Browsers nennt die alte Tür (`/status` · `boot.profil`) — die erste Geburt übernimmt ihn
    let uebernimm = null;
    if (UEBERGABE) {
        const WB = require("./welt-boot.cjs");
        const alt = await WB.geraetStatus(PORT).catch((e) => ({ fehler: e.message })); // (A39d) Profil = Pfad dieses Geräts
        if (!alt.boot || !alt.boot.profil) throw new Error(`start --uebergabe: die Tür :${PORT} nennt kein Profil — ${String(alt.fehler || JSON.stringify(alt)).slice(0, 300)}`); // prettier-ignore
        // DER NACHFOLGER OHNE BROWSER GEBIERT KALT (platz5, tuer-uebergabe.cjs `uebergabeKaltWahl`; :4496 15.12. 09:49 → 10:58 tot, jeder
        // Nachfolger warf „kein Browser zum Übernehmen“): antwortet der DevTools-Port des Profils dreimal nicht, löst er die alte Tür ab
        const ws = WB.devPort(alt.boot.profil);
        const dtPort = ws && Number((/:(\d+)\//.exec(ws) || [])[1]);
        const dtDa = () => new Promise((r) => http.get(`http://127.0.0.1:${dtPort}/json/version`, { agent: false, timeout: 3000 }, (res) => (res.resume(), r(res.statusCode === 200))).on("error", () => r(false)).on("timeout", function () { this.destroy(); r(false); })); // prettier-ignore
        let antwortet = false;
        for (let n = 0; dtPort && !antwortet && n < 3; n++) antwortet = await dtDa();
        const TUK = require("./tuer-uebergabe.cjs");
        const lage = { portDatei: !!dtPort, antwortet, profil: alt.boot.profil };
        const kalt = TUK.uebergabeKaltWahl(lage);
        const kaltNerv = TUK.uebergabeKaltHaelt(lage, kalt);
        if (kaltNerv) console.log(`NERV ${kaltNerv.ort}: ${kaltNerv.vorher} → ${kaltNerv.jetzt} (Schwelle ${kaltNerv.schwelle}) · Täter scripts/lib/tuer-uebergabe.cjs uebergabeKaltWahl`); // prettier-ignore
        if (kalt.kalt) return uebergabeKalt(alt.boot, kalt.grund);
        // ein Browser, den die alte Tür als Kind startete (ihr Code vor der Übergabe), stürbe mit ihrem Ende (der Job des Prozesses unter
        // Windows) — die Welt fiele: dann KEINE Übergabe, sondern das Wort, was zuerst geschehen muss
        if (!alt.boot.abgeloest) throw new Error(`start --uebergabe: der Browser der Tür :${PORT} ist ihr Kind, nicht abgelöst — er stürbe mit ihr. Die Tür EINMAL mit diesem Code neu starten, danach übergibt sie sich ohne Laden`); // prettier-ignore
        uebernimm = { profil: alt.boot.profil, serie: alt.boot.serie || null };
    }
    // DIE ÜBERGABE ÄNDERT DIE GRÖSSE DER SEITE NIE (werk23; 4851 7.12. 15:29 und 16:39: 12 s nach „ÜBERNAHM“ stürzte die Seite, die Welt
    // lud neu): die Größe der Seite ist eine Emulation JE CDP-SITZUNG — die echte Tür startet mit 1920 × 1080 (`ECHT_FENSTER`), der
    // Nachfolger hängte sich ohne an; als die alte Sitzung ging, fiel ihre Emulation, die Leinwand sprang auf das Fenster (4496 nach der
    // Übergabe gemessen: 1924 × 1105) und jedes Ziel der Größe des Schirms entstand neu, unter der vollen Welt. Jetzt hält der
    // Nachfolger die gemessene Größe der Seite in SEINER Sitzung, bevor die alte geht (`ueberFenster`); jede neue Seite einer Ladung
    // nimmt die Größe des Rezepts. Band: Puppeteer `connect({ defaultViewport })` — die Emulation lebt in der Sitzung, die sie setzt
    const ECHT_FENSTER = { width: 1920, height: 1080, deviceScaleFactor: 1 };
    let ueberFenster = null;
    // DAS PROFIL DER MESS-SERIE: ohne eigenes Profil legte puppeteer je Start ein namenloses an — jede Zahl war eine
    // Erst-Boot-Zahl („17 von 319 von der Platte"). Benannt (`--serie`) unter der Ablage, sonst das Scratch-Profil des EINEN
    // Starters (welt-boot `startePuppeteer`: es stirbt mit dem Browser, am Prozess-Ende und am Signal, ein toter Lauf wird gefegt).
    const profil = SERIE && ablage("profil-" + SERIE.replace(/[^a-z0-9_-]+/gi, "_"));
    const serieNeu = profilVorStart(profil, { uebergabe: UEBERGABE });
    const bootArt = () => (boot.serieNeu && boot.ladungen <= 1 ? "erst" : "zweit");
    // die Boot-Zeile jeder Messung: Erst- oder Zweit-Boot, die Serie und die Ladungen der Seite
    const bootZeile = () => ({ art: bootArt(), serie: boot.serie, ladungen: boot.ladungen });
    // DIE WELT HEILT SICH SELBST (fluss 3, Schöpfer 4.12. 20:41: „deine werkbank abgestürzt, nicht bemerkt oder gewollt?“ — die
    // Meister-Welt starb 20:37 am V8-OOM, die Werkbank lebte mit totem Browser weiter, jeder Akt fiel, 5 min tote Welt bis zur Hand):
    // Browser und Seite entstehen in EINER Geburt (`geburt`), die der Tod wieder ruft (`heilen`, unten bei der Tür) — derselbe
    // Prozess, dieselbe Tür, dieselbe Serie; was über den Tod reist (Fehler, Tausche, der Kopf der Welt, die Wachen), steht davor
    let browser = null;
    let page = null;
    let abbrechen = null;
    let kopfCdp = null; // die Sitzung der Seite für den Speicher je Akt (`speicherLesen`)
    let wacheCdp = null; // die eigene Sitzung der Wache des Haupt-Fadens (`tuerWache`, angelegt in der Geburt, solange die Seite ruht)
    // DIE BELEGUNG: der Lauf ruft die Spur vor seinem ersten gemessenen Takt an (`/lauf`)
    const spur = { an: null };
    let wirt = null; // DIE WIRT-WACHE zwischen `/wirt` nimm und gib: { heapVor } — solange trägt jeder `/eval` die Marke
    const totArbeit = new Set(); // die Arbeit jedes tragenden Rufers, bis sie in der Seite endet (unten, `x-rufer`; ihr Leser: `/wirt` gib)
    const TOT_ENDE_MS = 30000; // so lange wartet die Wache auf sie: ein Bild oder ein Schlaf weit, ein synchroner Schritt bis zum Abbruch (≤ 11 s)
    const fehler = [];
    // DIE LETZTE ROTE ZEILE DER SEITE mit ihrer Zeit (werk28): ein Laden an der Tür vorbei nennt, was die alte Seite zuletzt warf
    const seitenBruch = { um: 0, text: "" };
    // DAS LADEN AN DER TÜR VORBEI (werk28, `framenavigated`): { um, text, aktNr } — der Grund im Buch, im Akt und in der Geschichte
    const selbstLaden = { letzt: null };
    const zerstoert = { n: 0 };
    // DIE TAUSCHE SEIT DEM LADEN DER SEITE (omen-c, der Leser an der stehenden Welt): jeder Tausch der Tür mit Autor, Datei und der
    // Prüfsumme der Fassung, die die Seite las (`tauschMerken`) — `/akt` nennt je Eintrag, ob sie am Kopf gebucht ist. Ein neues
    // Dokument (`load`) beginnt die Liste neu; eine Datei der Welt, die der Baum beim Laden ungebucht trug, steht als Autor „laden“
    const tauschSeitLaden = [];
    // DIE GESCHICHTE ÜBER DAS LADEN (werk23, der Tausch ist eine Transaktion, Teil 3): beim `load` die fremden Blobs, die lebten (der
    // letzte Eintrag je Datei trägt `fremd`), mit dem Text, den die Welt trug — `lade` spielt sie nach dem Einrichten wieder ein
    // (`geschichteSpielen`); bis dahin wartet sie hier, ein zweites `load` davor fügt nur hinzu
    const geschichte = [];
    // (ankunft2, A23) die Akte, deren kalte Fracht vor dem Laden fiel — die Geschichte spielt ihre heißen Dateien nicht ohne sie
    const zugGefallen = new Set();
    // DIE GESTOSSENE ZEILE DER SEITE (werk20, `SW_LIB().STROM_BINDUNG`): an den Autor des letzten Tauschs (mit seinen Dateien) und an den
    // Koordinator — EIN Wort mit Stoß im Protokoll des Geräts, eine Zeile im Log der Tür
    const stromStoss = (zeile) => {
        const n = Math.max(0, ...tauschSeitLaden.map((t) => t.nr || 0));
        const l = tauschSeitLaden.filter((t) => n > 0 && t.nr === n);
        // der Tausch, der eben läuft, ist der jüngste (seine Zeile kommt, bevor die Tür ihn bucht — ein gehaltener Haupt-Faden)
        let lauf = null;
        try {
            lauf = tuer.halter && tuer.halter.weg === "/tausch" && tuer.halter.nr > n ? { autor: tuer.halter.autor, was: `${tuer.halter.was || "tausch"} (läuft)`, um: tuer.halter.seit || Date.now() } : null; // prettier-ignore
        } catch {
            /* die Tür steht noch nicht (die Seite stieß vor ihrem ersten Akt) */
        }
        const W = WL();
        const w = SW_LIB().stromWort(zeile, { ort: `:${PORT} welt`, tausch: lauf || (l.length ? { autor: l[0].autor, was: l.map((t) => t.datei).join(", "), um: l[l.length - 1].seit } : null), jetzt: Date.now() }); // prettier-ignore
        if (w.still) return console.log(`[tür] ${w.text} — still: ${w.still}`);
        console.log(`[tür] ${w.text} → ${w.an.join(", ")}`);
        try {
            W.wortAnhaengen([{ w: W.wortNeu({ von: "strom", geraet: W.geraetHier(), an: w.an, text: w.text, stoss: true }, Date.now()) }]);
        } catch (e) {
            console.log(`[tür] STROM: das Wort fiel (${fehlerText(e).split("\n")[0]}) — die Zeile steht nur hier`);
        }
    };
    // DER KOPF DER WELT (die Folge vergleicht Welt ↔ Linie, nie Baum ↔ Linie): beim Laden der Kopf des Baums, nach jedem ganzen
    // Schritt der Folge der Kopf, den sie brachte (`/weltkopf`); `/akt` und `werkbank karte` nennen ihn
    const welt = { kopf: null, ladeKopf: null };
    // WAS DIE WELT TRÄGT (fluss 4, die Tür sagt die Wahrheit): je Datei der Text, den die Seite nach ihrem letzten Tausch las — der
    // Stand, auf den eine Probe zurücktauscht. Ohne Eintrag trägt sie die Fassung ihres Ladens (`welt.ladeKopf`). Bis hier tauschte die
    // Probe auf `git show <welt.kopf>` zurück: lag ein GRÜNER Schub derselben Datei noch nicht im Baum der Welt, nahm jede spätere Probe
    // ihn still heraus, und die Folge (sie liest den letzten Tausch je Datei) meldete „die Welt trägt … schon“ über dem alten Stand
    // (stamm/gelaende-fern.js, 4.12. 21:36)
    const weltTraegt = new RandMap(); // am Rand der ECHT-Seite steht jede Datei, die die Welt heiß trägt (`frachtRandMuster`)
    // Der Zeuge des vollen Stempel-Pools (r184 warnt nur EINMAL je Seite — warnOnce): die Zahl zählt
    // `__stempelWache` (scripts/lib/zerlege-linse.cjs), die Warnung belegt, dass es geschah.
    const stempelWarnung = { n: 0 };
    // Der Tod der Seite beim NAMEN: jedes Ende (Absturz, Schließen, Navigation) landet mit Uhrzeit im Werkbank-Log — und fortgeschrieben
    // in `artifacts/werkbank/seite-<Port>.log` (OMEN 4.12. 20:48: das Log der Werkbank fiel beim Neustart ihres Starters, die Absturz-
    // Zeile mit ihm; diese Datei wird nur fortgeschrieben, nie neu angelegt)
    const todLog = ablage(`seite-${PORT}.log`);
    const tod = (was) => {
        const z = `[seite] ${new Date().toISOString()} ${was}`;
        console.log(z);
        if (!/^navigiert /.test(was)) fs.promises.mkdir(path.dirname(todLog), { recursive: true }).then(() => fs.promises.appendFile(todLog, z + "\n")).catch(() => {}); // prettier-ignore
    };
    // DER ZUSTAND DER HEILUNG (`heilen`): `an` trägt Grund und Beginn, solange die Welt neu entsteht; `ende` setzt `/stop` (ein gewollter Tod heilt nie)
    // das Erbe der Welt (A83): trug die sterbende Tür eine Reise-Welt, gilt ihr Ort erst, wenn die Reise wieder steht (Ende des Starts)
// (A100) die Streifen der Tür: Soll-Quellen (heil { text, bis } · schau Text) und der Abgleich `jetzt` (gesetzt im Takt der Tür)
const streifen = { heil: null, schau: null, gesetzt: new Set(), jetzt: null };
const heil = { an: null, n: 0, ende: false, ort: LADE_ORT_ERBE && !LADE_ORT_ERBE.reise ? LADE_ORT_ERBE.ort : null, blick: LADE_ORT_ERBE && !LADE_ORT_ERBE.reise ? LADE_ORT_ERBE.blick : null, welt: LADE_ORT_ERBE && LADE_ORT_ERBE.reise ? LADE_ORT_ERBE : null }; // prettier-ignore
    // DIE WERKZEUGE DER SEITE GEHÖREN DIESER TÜR (fluss 33; OMEN 4851 6.12. 12:59–13:17: nach /reload der Folge und der Übergabe des
    // Wächters fehlten der Seite `__loop` und `__buehne`, jedes `bild` fiel an „__loop is not defined“, der Herzschlag prüfte nur THREE,
    // die Welt des Meisters reiste zweimal nach Nami, um das Bild zu nehmen): `einrichten` stempelt die Seite mit diesem Prozess,
    // jeder Akt liest den Stempel im selben Ruf wie sein Zeichen, jeder Schlag des Herzens mit dem Bild — fehlt er, richtet die Tür
    // die Werkzeuge neu ein und sagt es (`werk`, `/akt` → `werkzeuge`, die Folge nennt es)
    const WERKZEUG_STEMPEL = `${process.pid}:${Date.now()}`;
    const werk = { n: 0, letzt: null, laeuft: false };
    // `aufruf`: Baum und Schalter dieser Tür — die Übergabe (`tuerUebergeben`) startet den Nachfolger genau so
    const boot = { serie: SERIE || null, profil: profil || null, serieNeu, ladungen: 0, ladeBuch: ladeBuchNeu(), schirmBuch: schirmBuchNeu(), aufruf: { datei: WERKBANK, argv: process.argv.slice(2) }, code: werkzeugStempel(), pid: process.pid, t0: Date.now(), kopf: require("./tuer-uebergabe.cjs").codeKopf(root) }; // prettier-ignore
    // (ankunft2, A23 Lauf 2) DER CODE DER TÜR GEGEN DIE LINIE (`tuerCodeStand`, `/akt` tuer und jede Antwort): ein Gedächtnis je Paar (Kopf
    // des Codes, Kopf der Welt) — EIN git-Ruf, wenn die Folge die Welt weiterzieht oder die Tür sich übergibt, nie je Antwort
    let tuerCodeGedaechtnis = { schluessel: null, stand: null };
    const tuerCode = () => {
        const linie = (welt && welt.kopf) || null;
        const k = `${boot.kopf}|${linie}`;
        if (tuerCodeGedaechtnis.schluessel !== k) {
            // `kopf...linie`: nur, was die Linie seit der Gabel änderte — eine Tür, deren Code die Linie schon trägt, ist nie „älter“
            const g = boot.kopf && linie ? gitRuf("diff", "--name-only", `${boot.kopf}...${linie}`, "--", "scripts/werkbank.cjs", "scripts/lib") : null; // prettier-ignore
            tuerCodeGedaechtnis = { schluessel: k, stand: tuerCodeStand({ kopf: boot.kopf, linie, geaendert: g && g.status === 0 ? g.stdout.split(/\r?\n/).filter(Boolean) : [], heiss: TUER_HEISS, port: PORT }) }; // prettier-ignore
        }
        // (A65) die Lesung der Linie je Ruf (O(1)): ungelesen über der Schwelle heißt `neuer` null — „nicht älter“ weiß die Tür dann nicht
        const L = linieLesung({ gelesen: welt.linie && welt.linie.t, linie: welt.linie && welt.linie.kopf, welt: linie, takt: welt.linie && welt.linie.takt, geteilt: !!welt.geteilt, t0: boot.t0, port: PORT }); // prettier-ignore
        const s = tuerCodeGedaechtnis.stand;
        // (A134) die ungebuchte Arbeit des Tür-Baums, wie die Folge sie zuletzt las (leer = [], null: die Folge trägt Code vor A134)
        const LW = Object.assign({}, L, { wip: (welt.linie && welt.linie.wip) || null });
        return L.still ? Object.assign({}, s, { neuer: null, zeile: s.zeile || L.zeile, lesung: LW }) : Object.assign({}, s, { lesung: LW });
    };
    berichtEin(); // der Bericht des tödlichen Fehlers (fluss 23): die Tür schreibt ihn, `berichtVon` nennt ihn
    let tuerWiederkehr = []; // die Wiederkehren der Tür in den letzten 10 min (die Folge trägt sie in den Schein, `tuerWiederkehrFolge`)
    // DIE TREPPE DER RÜCKKEHR (fluss 43, `treppeSchritt`): die Uhr jeder Ladung, ihr Gedächtnis aus dem Schein des Vorgängers
    let treppe = treppeVomSchein(null, Date.now());
    const treppeBild = () => ({ stufe: treppe.stufe, nachfolger: treppe.nachfolger || null, um: Date.now(), uhr: TREPPE_UHR, dauern: treppe.dauern, fristS: Math.round(treppe.frist / 1000), ab: treppe.ab, ruhtS: Math.round((treppe.ruhtMs || 0) / 1000), bis: treppe.ab ? treppe.ab + (treppe.ruhtMs || 0) + treppe.frist : null, herkunft: treppe.herkunft ?? null, seite: treppe.seite ?? null, wechsel: !!treppe.wechsel, tuerLadung: !!treppe.tuerLadung, fremd: !!treppe.fremd, nav: treppe.nav !== false, tatAb: treppe.tatAb ?? null }); // prettier-ignore — (A157) die Herkunft der Seite reist mit, `treppeVomSchein`
    // DER SCHEIN DER TÜR AB IHREM ERSTEN AUGENBLICK (fluss 43; GTX 6.12. 23:11, 23:21, 23:23: der Schein nannte bis zum Lauschen — nach
    // dem Laden, an der 1050 Minuten — den TOTEN Vorgänger 7196; jede Folge las ihn als frischen Tod und startete neben der ladenden Tür
    // eine weitere, drei Browserfenster): ein Start ohne Übergabe schreibt ihn sofort mit SEINER Nummer, seinem Aufruf, seinem Chrome
    // und seiner Treppe — die Folge sieht einen lebenden Prozess mit Frist und wartet; was vor dem Lauschen noch nicht steht, fehlt im
    // Schein (der Zustand der Tür entsteht erst unten)
    const scheinZustand = () => {
        const z = { port: PORT, aufruf: boot.aufruf, profil: boot.profil, chrome: (browser && browser.abgeloest && browser.abgeloest.pid) || null, treppe: treppeBild(), wiederkehr: tuerWiederkehr, weltOrt: heil.welt || heil.ort ? { ...(heil.welt || {}), ort: heil.ort || (heil.welt && heil.welt.ort), blick: heil.blick || (heil.welt && heil.welt.blick) } : null }; // prettier-ignore // prettier-ignore
        try {
            Object.assign(z, { akt: tuer.halter ? { nr: tuer.halter.nr, autor: tuer.halter.autor, was: tuer.halter.was, seit: tuer.halter.seit } : null, ...SCHRITT_LIB.tuerGedaechtnis(tuer, speicher.orte, tuerWiederkehr) }); // prettier-ignore — dasselbe Gefäß wie die Übergabe (werk10)
        } catch {}
        return z;
    };
    let tuerSchein = UEBERGABE ? null : totenschein(`tuer-${PORT}`, null, scheinZustand);
    if (tuerSchein) {
        treppe = treppeVomSchein(tuerSchein.vor, Date.now());
        tuerWiederkehr = (tuerScheinLesen(tuerSchein.vor, Date.now()).gedaechtnis || {}).wiederkehr || [];
        if (treppe.stufe === 2) console.log(`[tür] DIE TREPPE 2: diese Tür ist der Neustart ihres Vorgängers ${tuerSchein.vor.pid} — kommt ihre Welt in ${Math.round(treppe.frist / 1000)} s nicht an, sperrt die Treppe laut`); // prettier-ignore
    }
    const geburt = async () => {
    const ueber = uebernimm;
    uebernimm = null; // nur die erste Geburt übernimmt — die Heilung gebiert neu
    if (ueber) browser = await browserUebernehmen(ueber.profil, { protocolTimeout: 10800000 });
    else browser = await startePuppeteer({
        __rezept: ECHT ? "echt" : "linse", // der Start nennt sein Rezept (welt-boot startePuppeteer, z396)
        abgeloest: true, // der Browser überlebt seinen Prozess — die Tür kann sich übergeben (welt-boot starteAbgeloest)
        tuer: PORT, // die Tür der offenen Welt startet (und heilt) ihren Browser selbst; jede andere fällt an der Schranke (welt-boot `zweiteWeltUrteil`)
        ohneWelt: OHNE_WELT, // (werk22) die Tür ohne Welt lädt keine Welt — der Rauch im Schub startet sie neben der offenen
        headless: !ECHT,
        userDataDir: profil,
        protocolTimeout: 10800000,
        defaultViewport: ECHT ? ECHT_FENSTER : null,
        // Echt: der Hardware-Adapter im Fenster; sonst die Weiche (lokal der Hardware-Adapter headless, in der CI swiftshader)
        // — die Schalter je Plattform trägt das EINE Rezept.
        args: ECHT ? [...echteWebGpuArgs(), "--window-size=1940,1200"] : linsenWebGpuArgs(),
    });
    // /status NENNT DAS PROFIL IMMER (`boot.profil`): die Proben der Punkte-Maschine hängen sich über sein DevToolsActivePort an
    // den Browser der Sitzung — die Serie ihr benanntes, sonst das Scratch-Profil des Starters (`browser.profil`). Bis hier nannte
    // /status ohne --serie keins (z216, w11-profil-leck): neun Stationen der Sitzung blieben an jedem Kopf UNGEMESSEN.
    boot.profil = profil || browser.profil;
    boot.abgeloest = !!browser.abgeloest; // /status nennt es: nur ein abgelöster Browser überlebt die Übergabe
    await adapterZeile(browser);
    // übernommen: die Seite der Werkbank SUCHEN (die Welt oder die Seite ohne Welt), nie laden, nie eine fremde schließen
    page = ueber ? (await browser.pages()).find((p) => istWeltSeite(p.url()) || p.url().startsWith(LEER_SEITE.slice(0, 40))) : await browser.newPage(); // prettier-ignore
    if (!page) throw new Error(`start --uebergabe: der Browser von ${ueber.profil} trägt keine Seite der Werkbank (${(await browser.pages()).map((p) => p.url().slice(0, 60)).join(" | ")})`); // prettier-ignore
    // die Größe der übernommenen Seite gilt in DIESER Sitzung, bevor die alte geht (oben, `ueberFenster`)
    if (ueber) {
        ueberFenster = await page.evaluate(() => ({ width: innerWidth, height: innerHeight, deviceScaleFactor: devicePixelRatio }));
        await page.setViewport(ueberFenster);
        console.log(`[start] die übernommene Seite behält ${ueberFenster.width} × ${ueberFenster.height} (×${ueberFenster.deviceScaleFactor})${ECHT && (ueberFenster.width !== ECHT_FENSTER.width || ueberFenster.height !== ECHT_FENSTER.height) ? ` — das Rezept trägt ${ECHT_FENSTER.width} × ${ECHT_FENSTER.height}, die nächste Ladung nimmt es` : ""}`); // prettier-ignore
    }
    if (!ueber)
    // DER BROWSER TRÄGT GENAU DIE EINE SEITE DER WERKBANK (4.12., `start --serie meister3`: Chrome stellte aus dem gehaltenen Profil die
    // Sitzung des alten Laufs wieder her — eine zweite Welt-Seite neben der neuen, zwei Welten auf EINER GPU): die Wurzel ist das
    // Profil (`serieOhneWiederkehr` vor dem Start: sauber beendet, Start ohne Wiederherstellung); was dennoch neben der Seite der
    // Werkbank steht — eine wiederhergestellte Seite, der leere Start-Tab —, schließt der Start und nennt es beim Namen
    for (const p of await browser.pages()) {
        if (p === page) continue;
        const url = p.url();
        await p.close().catch(() => {});
        if (url && url !== "about:blank") console.log(`[start] geschlossen: eine zweite Seite ${url} — der Browser trägt genau die eine Welt der Werkbank`); // prettier-ignore
    }
    // DER TOD RUFT DIE HEILUNG (`heilen`): der Riss des Browsers kommt an jedem Tod an — die Wache des Starters (welt-boot
    // `todesWache`) schließt ihn nach dem Absturz der Seite, ein Abschuss von außen trennt ihn selbst; nur der eigene, der jetzt trägt
    const dieser = browser;
    browser.on("disconnected", () => {
        // die Übergabe löst die Verbindung GEWOLLT (`browserAbgeben`, heil.ende): der Browser lebt beim Nachfolger — kein Tod im Log
        // (werk23; 4851 7.12. 16:39: „Browser getrennt“ stand nach „ÜBERNAHM“ und las sich als Riss)
        // (platz5, tuer-uebergabe.cjs `abgabeTodWahl`; :4496 15.12. 09:49:38Z) gelöst ist er nur nach `browserAbgeben` (heil.geloest) —
        // stirbt er, während die Abgabe nur gesetzt ist, nimmt sich die Tür zurück und heilt, statt als Hülle ohne Browser zu lauschen
        const art = require("./tuer-uebergabe.cjs").abgabeTodWahl({ abgegeben: heil.ende ? heil.abgegeben : null, geloest: !!heil.geloest });
        if (art === "abgegeben") return tod(`Browser abgegeben an den Prozess ${heil.abgegeben} (die Verbindung dieses Prozesses ist gelöst, der Browser lebt)`); // prettier-ignore
        tod("Browser getrennt");
        // (platz7, A151) die EINE Rücknahme `abgabeZurueck` — sie heilt auch den toten Browser
        if (art === "zurueck" && dieser === browser) return void abgabeZurueck(`der Browser starb während der Abgabe an den Prozess ${heil.abgegeben} (${dieser.todGrund || "ohne Abbau"})`, heil.abgegeben); // prettier-ignore
        if (dieser === browser && heil.bereit && !heil.ende) void heilen(dieser.todGrund ? `ABSTURZ der Seite: ${dieser.todGrund}` : "der Browser riss ohne Abbau (der Prozess ist fort)", { browser: true });
    });
    await seiteGebaeren();
    };
    // DIE SEITE ENTSTEHT EINMAL JE REITER (fluss 50): was die Tür an der Seite der Welt einrichtet — Sitzungen, Skripte jedes neuen
    // Dokuments, Hörer —, in der Geburt UND in jeder Ladung (`raumLeeren`: die Welt lädt in einem neuen Reiter); `page` ist die neue
    const seiteGebaeren = async () => {
    if (DROSSEL > 1) {
        await (await page.target().createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: DROSSEL });
        console.log(`[drossel] Haupt-Faden ×${DROSSEL}`);
    }
    if (PIPELINE_VERZUG > 0) {
        await page.evaluateOnNewDocument((ms) => {
            const P = globalThis.GPUDevice && GPUDevice.prototype;
            if (!P) return;
            let schlange = Promise.resolve();
            for (const n of ["createRenderPipelineAsync", "createComputePipelineAsync"]) {
                const ur = P[n];
                P[n] = function (d) {
                    const p = ur.call(this, d);
                    const steht = schlange.then(() => p).then((x) => new Promise((ja) => setTimeout(() => ja(x), ms)));
                    schlange = steht.catch(() => {});
                    return steht;
                };
            }
        }, PIPELINE_VERZUG);
        console.log(`[drossel] jede asynchrone Pipeline +${PIPELINE_VERZUG} ms`);
    }
    if (ABRUF_VERZUG > 0) {
        await page.evaluateOnNewDocument(
            (ms, muster) => {
                const ur = globalThis.fetch;
                const trifft = new RegExp(muster || ".");
                globalThis.fetch = function (...a) {
                    const p = ur.apply(this, a);
                    if (!trifft.test(String(a[0] && a[0].url ? a[0].url : a[0]))) return p;
                    return p.then((r) => new Promise((ja) => setTimeout(() => ja(r), ms)));
                };
            },
            ABRUF_VERZUG,
            ABRUF_MUSTER
        );
        console.log(`[drossel] jeder Abruf der Seite${ABRUF_MUSTER ? ` /${ABRUF_MUSTER}/` : ""} +${ABRUF_VERZUG} ms`);
    }
    // DER ABBRUCH DER SEITE (welt-boot `seitenAbbruch`, w18-mensch-deckel): angelegt, solange die Seite ruht; der Leser ist der Rufer,
    // der vor seiner Antwort stirbt (`x-rufer`, unten) — die Zeile `[abbruch]` im Log nennt ihn
    abbrechen = await seitenAbbruch(page);
    kopfCdp = await page.createCDPSession();
    wacheCdp = await page.createCDPSession(); // die Wache des Haupt-Fadens (unten, `WACHE`) fragt über ihre eigene Sitzung
    if (ECHT) {
        const rand = (randCdp = await page.createCDPSession());
        const MIME = require("./welt-boot.cjs").MIME;
        rand.on("Fetch.requestPaused", (p) => {
            const b = frachtRand(kaltFracht, (d) => gitKennung(`HEAD:${d}`) || null, p.request.url, null, heissJetzt);
            const typ = MIME[path.extname(new URL(p.request.url).pathname)] || "application/octet-stream";
            const z = b ? rand.send("Fetch.fulfillRequest", { requestId: p.requestId, responseCode: 200, responseHeaders: [{ name: "Content-Type", value: `${typ}; charset=utf-8` }, { name: "Cache-Control", value: "no-store" }], body: b.toString("base64") }) : rand.send("Fetch.continueRequest", { requestId: p.requestId }); // prettier-ignore
            if (b) console.log(`[tür] RAND DER SEITE liefert die Fracht: ${p.request.url}`);
            z.catch((e) => console.log(`[tür] RAND DER SEITE: ${e.message}`));
        });
        frachtRandAbgleich();
    }
    // die Größe der Seite: übernommen bleibt sie (`ueberFenster`), sonst die des Rezepts — auch die neue Seite einer Ladung nach einer
    // Übergabe (ihr Browser hängt ohne Emulation am Nachfolger)
    if (ueberFenster) ueberFenster = null;
    else await page.setViewport(ECHT ? ECHT_FENSTER : startFenster());
    await page.exposeFunction("__spurAn", () => spur.an && spur.an());
    // DIE STRÖMUNG VON INNEN (werk20, scripts/lib/strom-wache.cjs): die Wache der Seite stößt ihre Zeile über diese Bindung — die Tür
    // legt sie als Wort an den, der zuletzt tauschte, und an den Koordinator des Geräts (vorn in deren nächster Antwort, `wort --warte`
    // weckt er); kein Schlag fragt danach, Stille heißt heil
    await page.exposeFunction(SW_LIB().STROM_BINDUNG, (z) => void stromStoss(z));
    await page.evaluateOnNewDocument(SW_LIB().STROM_WACHE_INSTALL({ quelle: "welt" }));
    await page.evaluateOnNewDocument(WARTEN_SEITE); // die Seiten-Werkzeuge jeder Seite (`r`, sleep, das Warten), wie welt-boot
    await page.evaluateOnNewDocument(FALTE_INSTALL);
    await page.evaluateOnNewDocument(require("./gesicht-proben.cjs").GESICHT_INSTALL); // die Proben der Iris (`bild --klasse …:kopf/`)
    await page.evaluateOnNewDocument(vramAbgriff);
    // DER AKT ÜBER DAS NEU-LADEN (die EINE Tür, unten): ein Akt, der die Seite neu lädt, bleibt ihr Akt — sein Name wandert über den
    // Speicher der Sitzung; `__bruchZeilen` liest das Bruch-Buch mit dem Akt jeder Zeile (Nummer · Autor · Befehl)
    await page.evaluateOnNewDocument(() => {
        try {
            window.__werkAkt = JSON.parse(sessionStorage.getItem("werkAkt") || "null");
        } catch {
            window.__werkAkt = null;
        }
        // die Zeile trägt den Code des Bruchs (`wo`, `_bruchMelden`): nach einem Neu-Laden findet `folgeAnkunft` den Kopf an ihm
        window.__bruchZeilen = () =>
            [...((window.r && window.r._bruchBuch) || new Map())].map(([k, e]) => {
                const z = e && e.wo ? `${k} · im Code ${e.wo}` : k;
                return e && e.akt ? `${z} [Akt ${e.akt.nr} · ${e.akt.autor} · ${e.akt.was}]` : z;
            });
    });
    // DER PIXEL-ZENSUS (`start --pixel`, scripts/lib/pixel-zensus.cjs): Deskriptor je Pipeline und Text je Modul ab Dokument-Start
    if (hat("pixel")) await page.evaluateOnNewDocument(require("./pixel-zensus.cjs").PIXEL_INSTALL);
    // DIE GPU-FEHLER-LINSE (V-D7): jede WebGPU-Validierung mit Pass und Objekt beim Namen (scripts/lib/gpu-fehler.cjs).
    if (GPU_FEHLER) await page.evaluateOnNewDocument(GPU_FEHLER_INSTALL);
    if (START_ORT) await ortZug(page, START_ORT);
    page.on("load", () => {
        const letzt = new Map(tauschSeitLaden.map((t) => [t.datei, t]));
        // (platz8, A134, `zugUeberdeckt`) trägt ein anderer Autor eine Datei eines Zugs, fällt der ganze Zug vor dem Laden — nie halb nachgespielt
        const ueberdeckt = zugUeberdeckt(tauschSeitLaden, kaltFracht);
        for (const nr of ueberdeckt.keys()) zugGefallen.add(nr);
        if (ueberdeckt.size) console.log(`[tür] ZUG ÜBERDECKT, FÄLLT GANZ: ${[...ueberdeckt].map(([nr, w]) => `Akt ${nr} (${w})`).join(" · ")} — sein Macher tauscht neu`); // prettier-ignore
        // was die kalte Fracht trägt, lädt die Seite schon (der Seiten-Server) — die Geschichte spielt es nie heiß nach
        for (const t of letzt.values()) if (t.fremd && t.blob && weltTraegt.has(t.datei) && !kaltFracht.has(t.datei) && !geschichte.some((g) => g.datei === t.datei)) geschichte.push(Object.assign({}, t, { text: weltTraegt.get(t.datei) })); // prettier-ignore
        tauschSeitLaden.splice(0);
        weltTraegt.clear();
        welt.kopf = welt.ladeKopf = gitKennung("HEAD") || null;
        // DIE KALTE FRACHT STEHT IN DER LISTE DER TAUSCHE (werk29): jede Datei, die der Server dieser Seite statt der Linie lieferte, mit
        // ihrem Autor, Baum und Grund — `/akt` nennt sie FREMD, die Folge sieht sie, der Beleg eines Bilds trägt sie (`traegtVon`)
        for (const [d, e] of kaltFracht) {
            const amKopf = gitKennung(`${welt.kopf}:${d}`) || null;
            if (amKopf !== e.amKopf) continue; // die Linie bewegte sie: der Server lieferte die Linie
            weltTraegt.set(d, e.text);
            tauschSeitLaden.push({ nr: e.nr, autor: e.autor, datei: d, seit: e.seit, kopf: welt.kopf, blob: e.blob, amKopf, fremd: { baum: e.baum }, kalt: e.grund }); // prettier-ignore
        }
        weltSteht.ja = true; // ab hier liefert der Server jedem frischen Abruf, was die Welt trägt (`heissJetzt`)
        // auch an der echten Seite (`--echt --seite`: der Server des Baums, 4851 und der Meister): was der Baum beim Laden schmutzig trug, nennt
        // die Tür — eine Seite, die einen anderen Baum liest, trägt höchstens eine Datei zu viel (der Leser schließt dann aus, nie still ein)
        const kopf = gitKennung("HEAD");
        require("child_process").execFile("git", ["--no-optional-locks", "status", "--porcelain", "--untracked-files=no"], { cwd: root, maxBuffer: 1 << 24 }, (e, aus) => {
            for (const z of e ? [] : String(aus).split("\n")) {
                const datei = z.slice(3).trim().replace(/^.* -> /, "");
                if (!datei || FOLGE_OHNE_WELT.test(datei)) continue;
                let blob = null;
                try {
                    const buf = fs.readFileSync(path.join(root, datei));
                    blob = gitBlob(datei, buf);
                    if (!weltTraegt.has(datei)) weltTraegt.set(datei, buf.toString("utf8"));
                } catch {}
                tauschSeitLaden.push({ nr: null, autor: "laden", datei, seit: Date.now(), kopf, blob, amKopf: gitKennung(`${kopf}:${datei}`) }); // prettier-ignore
            }
        });
    });
    page.on("pageerror", (e) => {
        fehler.push(fehlerText(e).split("\n")[0]);
        Object.assign(seitenBruch, { um: Date.now(), text: fehlerText(e).split("\n")[0] });
    });
    const diese = page;
    page.on("error", (e) => tod("ABSTURZ " + fehlerText(e)));
    page.on("close", () => tod(diese === page ? "GESCHLOSSEN" : "der alte Reiter schloss — die Welt lädt im neuen (Schleuse der Ladung)"));
    page.on("framenavigated", (f) => {
        if (f !== diese.mainFrame()) return;
        weltSteht.ja = false; // das neue Dokument lädt, was der Server und die Fracht liefern; die Geschichte spielt danach heiß
        tod("navigiert " + f.url());
        // EINE LADUNG AN DER TÜR VORBEI (die Seite lud sich selbst: ihr Welt-Wechsel, ein Klick, ein Absturz des Renderers ohne
        // Heilung): trägt das neue Dokument keinen Grund, ist es ein BRUCH DER TÜR. Sie NENNT IHREN AUSLÖSER (werk28; Fund d1f0bcc526:
        // 8.12. 00:11:44 lud die Meister-Welt mitten in Akt 2080, die Tür schrieb „kein Täter genannt“, `/akt` „Ladung: selbst“, und die
        // fremden Tausche davor fielen still): im Augenblick des Ereignisses der Akt, der die Tür hält oder eben endete, und die letzte
        // rote Zeile der alten Seite; im neuen Dokument die Art (`reload` · `navigate`, `wasDiscarded`: Chrome verwarf den Reiter). Der
        // Grund steht im Buch der Ladungen (Klasse „selbst“ — mit Täter, takt 15 strich sie ohne), in der Antwort des haltenden Akts
        // (`neuGeladen`) und als Satz der Geschichte, die `werkzeugeDa` danach wieder einspielt (`geschichteSpielen`)
        if (boot.ladend) return;
        const jetzt = Date.now();
        let halter = null;
        let zuvor = null;
        try {
            halter = tuer.halter;
            zuvor = puls.letzterAkt;
        } catch {} // die erste Geburt: Tür und Puls stehen noch nicht
        const s0 = selbstTaeter({ halter, zuvor, bruch: seitenBruch, jetzt });
        selbstLaden.letzt = { um: jetzt, text: s0.text, aktNr: s0.aktNr };
        if (halter) halter.selbstGeladen = s0.text;
        if (selbstLaden.kam) selbstLaden.kam();
        setTimeout(() => {
            if (boot.ladend || diese !== page) return;
            diese.evaluate(() => (window.__ladeGrund ? null : { url: location.href, art: (performance.getEntriesByType("navigation")[0] || {}).type || null, verworfen: !!document.wasDiscarded })).then((n) => { // prettier-ignore
                if (!n || boot.ladend) return;
                const s = selbstTaeter({ halter, zuvor, bruch: seitenBruch, jetzt, art: n.art, verworfen: n.verworfen });
                const z = ladeBuchen(boot.ladeBuch, { klasse: "selbst", text: `${s.text} (${n.url.slice(0, 80)})`, autor: s.autor }, jetzt);
                selbstLaden.letzt = { um: jetzt, text: z.text, aktNr: s.aktNr };
                if (halter) halter.selbstGeladen = z.text;
                console.log(`[tür] BRUCH DER TÜR: ${z.text}`);
                fehler.push(`[tür] BRUCH DER TÜR: ${z.text}`);
                return diese.evaluate((g) => void (window.__ladeGrund = g), z);
            }, () => {});
        }, 1500);
    });
    // WebGPU-Validierung meldet sich nur als Konsolen-Fehler (kein pageerror) — die Wahrheit über schwarze Bilder.
    page.on("console", (m) => {
        if (/Destroyed texture|Destroyed buffer/.test(m.text())) zerstoert.n++;
        if (/TimestampQueryPool \[render\]: Maximum number of queries exceeded/.test(m.text())) stempelWarnung.n++;
        if (m.type() === "error" || /WebGPU|GPUValidation|Invalid/.test(m.text())) {
            fehler.push(("[konsole] " + m.text()).split("\n").slice(0, 3).join(" | ").slice(0, 400));
            Object.assign(seitenBruch, { um: Date.now(), text: m.text().split("\n")[0].slice(0, 200) });
        }
        // (platz3, A128) die rote Zeile des EINEN Melders des Spiels (`spielRot`: console.log „[…] [ERROR] …“) ist die letzte rote Zeile
        // der Seite — lädt sie sich danach selbst, nennt der BRUCH DER TÜR ihren Grund (`selbstTaeter`)
        const rot = spielRot(m.text());
        if (rot) Object.assign(seitenBruch, { um: Date.now(), text: rot });
        if (fehler.length > 200) fehler.splice(0, fehler.length - 200);
    });
    };
    await geburt();
    const loopAus = () => page.evaluate("__loop()"); // die Welt steht zwischen den Befehlen
    // ein Seiten-Werkzeug beim Namen (`window[name](k)`)
    const seite = (name, k) => page.evaluate((n, k) => window[n](k), name, k);
    // JEDE LADUNG NENNT IHREN GRUND (`grund`: { klasse, text, autor }, das Buch der Ladungen `ladeBuchen`): er steht im Log der Tür,
    // im Buch (`/akt ladungen`) und in der Seite (`__ladeGrund`, die Folge liest ihn an „die Welt steht nach …“)
    // DIE NAVIGATION WARTET AM FORTSCHRITT (werkbank1; GTX 4490 6.12. 18:58:44 UTC: HEILUNG 10 FIEL an „Navigation timeout of 60000 ms
    // exceeded“ — auf der 1050 kommt DOMContentLoaded nach mehr als 60 s, die Heilung startete Browser und Seite von vorn): sie fällt erst,
    // wenn die Seite `BILD_PULS.ladeMs` lang keinen Abruf beendet, keinen Rahmen wechselt und nichts in die Konsole schreibt
    const navAmFortschritt = async (url) => {
        let regung = Date.now();
        let uhr = null;
        const reg = () => (regung = Date.now());
        const hoerer = ["requestfinished", "requestfailed", "console", "framenavigated", "domcontentloaded"];
        for (const e of hoerer) page.on(e, reg);
        const p = page;
        try {
            await Promise.race([
                p.goto(url, { waitUntil: "domcontentloaded", timeout: 0 }),
                new Promise((_, nein) => (uhr = setInterval(() => Date.now() - regung >= BILD_PULS.ladeMs && nein(new Error(`die Navigation regt sich seit ${Math.round((Date.now() - regung) / 1000)} s nicht (kein Abruf, kein Rahmen, keine Zeile der Konsole) — die Seite kommt nicht an`)), 5000))), // prettier-ignore
            ]);
        } finally {
            clearInterval(uhr);
            for (const e of hoerer) p.off(e, reg);
        }
    };
    // DAS LADEN IN EINEN LEEREN RAUM (fluss 50; Meister 4496 7.12. 02:51:10: `reload` von Hand bei 1 494 MB in 15 Isolaten, 16 s
    // später V8-OOM CALL_AND_RETRY_LAST — die Heilung im neuen Browser kam an, das Laden im alten Dokument nicht): bis hier lud jede
    // Ladung per `goto` im SELBEN Reiter, im selben Renderer-Prozess — die neue Welt bootete mit ihren Fäden in den EINEN Käfig der
    // Zeiger, in dem die alte noch lag, bis ihr Collector sie fand. Jetzt ist die Ladung eine Schleuse: ein neuer Reiter (eine eigene
    // Gruppe von Browsing-Kontexten, ein eigener Prozess), eingerichtet wie in der Geburt (`seiteGebaeren`), dann schließt der alte —
    // mit ihm sein Prozess, seine Fäden, sein GPU-Gerät —, und erst dann bootet die Welt. Der Haufen der neuen Seite vor dem Boot
    // steht in der Antwort des Akts (`wirkung`) und im Buch der Ladungen. Band: Chromium docs/process_model_and_site_isolation.md —
    // Reiter ohne Beziehung „can safely run in separate processes“, einen Prozess teilen gleiche Orte erst über der weichen Grenze
    // (Beispiel 100 Prozesse); V8 Pointer Compression (2020): EIN Käfig von 4 GiB je Prozess für alle seine Isolate
    const RAUM = Object.freeze({ leerMb: RAUM_LEER_MB, schliessMs: 10000, mitgabeMs: 1000, prozessMs: 2000, geraetMs: 8000, endeMs: 20000, endeTaktMs: 250 }); // prettier-ignore
    // die Renderer des Browsers (CDP SystemInfo.getProcessInfo an der Sitzung des Browsers) → [{ id, cpu }] | null; `c` eine offene
    // Sitzung des Browsers (das Warten auf das Ende fragt je Takt, ohne je eine neue Sitzung zu gebären)
    const renderer = async (c0) => {
        const c = c0 || (await browser.target().createCDPSession().catch(() => null));
        if (!c) return null;
        const p = await Promise.race([c.send("SystemInfo.getProcessInfo").catch(() => null), sleep(RAUM.prozessMs).then(() => null)]); // prettier-ignore
        if (!c0) void c.detach().catch(() => {});
        return p && p.processInfo ? p.processInfo.filter((x) => x.type === "renderer").map((x) => ({ id: x.id, cpu: x.cpuTime || 0 })) : null; // prettier-ignore
    };
    // DIE ALTE WELT GEHT GANZ, BEVOR DIE NEUE PARST (ankunftg4, same.massstab.sprung#1; Schöpfer 7.12. 04:26: „das Gehen der alten Seite
    // kostet die neue nie ihre Zeit“). GTX 1050 4490 7.12., Ladung 6 (09:28:54Z): der alte Reiter schloss nach 0,33 s, die neue Seite
    // navigierte 1,4 s später — und ihr erster Skript-Abruf kam erst bei 69,51 s, der Haupt-Faden stand 66 s; ob der alte Prozess da
    // noch lebte, las die Tür erst 90 s später („ging“). Das Schließen (Target.closeTarget) wartet nur, bis der Reiter fort ist — nie auf
    // den Prozess und nie auf sein GPU-Gerät, das der GPU-Prozess derselben Karte zur selben Zeit abbaut, in der die neue Seite ihr erstes
    // Bild zeichnet. Jetzt geht die alte Welt in Schritten mit Uhr, VOR dem neuen Dokument: (1) ihr Loop steht, ihr Gerät wird zerstört
    // (`GPUDevice.destroy`, das Warten auf `lost` bis `geraetMs`); (2) der Reiter schließt; (3) die Tür wartet, bis der Renderer der Welt
    // (der mit der meisten CPU-Zeit unter denen vor dem neuen Reiter) aus der Liste des Browsers fällt, bis `endeMs`. Erst dann navigiert
    // die neue Seite. `gehen` { geraet, geraetMs, pid, endeMs, lebt } steht in der Zeile der Ladung (`raumZeile`) und in `/akt.ankunft.ladung`.
    // Band: Chromium „Back/forward cache“ und „Page Lifecycle“ (web.dev, 2020–24): unload-/pagehide-Arbeit des alten Dokuments liegt vor
    // dem Commit des neuen; WebGPU (W3C 2024) `destroy()` gibt alle Ressourcen des Geräts frei, `lost` löst mit „destroyed“
    const weltGehen = async (alt) => {
        const t0 = Date.now();
        // was die gehende Welt noch sagt (ihr Gerät verloren, zerstörte Puffer im letzten Bild), ist kein Fehler der Welt, die kommt
        for (const e of ["console", "pageerror"]) alt.removeAllListeners(e);
        const geraet = await Promise.race([
            alt
                .evaluate(async () => {
                    const R = window.anazhRealm && anazhRealm.state && anazhRealm.state.renderer;
                    if (R && typeof R.setAnimationLoop === "function") R.setAnimationLoop(null);
                    const d = R && R.backend && R.backend.device;
                    if (!d || typeof d.destroy !== "function") return "ohne Gerät";
                    d.destroy();
                    return `zerstört (${(await d.lost).reason || "?"})`;
                })
                .catch((e) => `warf: ${fehlerText(e).split("\n")[0].slice(0, 80)}`),
            sleep(RAUM.geraetMs).then(() => `nach ${RAUM.geraetMs / 1000} s nicht verloren`),
        ]);
        return { geraet, geraetMs: Date.now() - t0 };
    };
    const prozessEnde = async (rVor, gehen) => {
        const w = (rVor || []).reduce((a, x) => (!a || x.cpu > a.cpu ? x : a), null);
        if (!w) return Object.assign(gehen, { pid: null, endeMs: null, lebt: null });
        const c = await browser.target().createCDPSession().catch(() => null);
        const t0 = Date.now();
        let lebt = true;
        try {
            while (Date.now() - t0 < RAUM.endeMs) {
                const r = await renderer(c);
                if (r && !r.some((x) => x.id === w.id)) {
                    lebt = false;
                    break;
                }
                await sleep(RAUM.endeTaktMs);
            }
        } finally {
            if (c) void c.detach().catch(() => {});
        }
        return Object.assign(gehen, { pid: w.id, endeMs: Date.now() - t0, lebt });
    };
    const raumLeeren = async () => {
        const t0 = Date.now();
        const alt = page;
        const haufen = () => Promise.resolve().then(() => heapLesen()).catch(() => null); // vor dem ersten Akt steht `heapLesen` noch nicht
        const vor = await haufen();
        const rVor = await renderer();
        // der Akt, der lädt, bleibt der Akt des neuen Dokuments (`__werkAkt`; im alten Reiter reiste er über den Speicher der Sitzung)
        const mitgabe = await Promise.race([alt.evaluate(() => sessionStorage.getItem("werkAkt")).catch(() => null), sleep(RAUM.mitgabeMs).then(() => null)]); // prettier-ignore
        const gehen = await weltGehen(alt);
        page = await browser.newPage();
        await seiteGebaeren();
        const mit = mitgabe ? (await page.evaluateOnNewDocument((s) => { try { sessionStorage.setItem("werkAkt", s); window.__werkAkt = JSON.parse(s); } catch {} }, mitgabe)).identifier : null; // prettier-ignore
        await Promise.race([alt.close({ runBeforeUnload: false }).catch(() => {}), sleep(RAUM.schliessMs)]);
        stichCdp = null; // die Sitzung der Stichprobe (`/puffer`) hing am alten Reiter
        await prozessEnde(rVor, gehen);
        let leer = await haufen();
        if (leer && leer.mb > RAUM.leerMb) (await sammeln().catch(() => {}), (leer = (await haufen()) || leer));
        return { vorMb: vor ? Math.round(vor.mb) : null, isolateVor: vor ? vor.isolate.length : null, leerMb: leer ? Math.round(leer.mb) : null, ms: Date.now() - t0, mit, rVor: rVor && rVor.map((x) => x.id), gehen }; // prettier-ignore
    };
    // DIE LADUNG SAGT SICH AN (OMEN :4851 15.12. 01:27: der Zug von platz4 brach nach 126 s an „Execution context was destroyed …
    // navigation“, ohne Grund und Datei): bevor die Seite neu lädt, hört jeder lebende und wartende Akt den Grund — gesetzt, sobald die Tür steht
    let ladeAnsage = () => {};
    const lade = async (grund, nav) => {
        boot.ladungen++;
        // die kalte Fracht vor dem Laden (werk29, `kaltFrachtLaden`): mit einer Heilung fällt sie ganz, sonst, was die Linie bewegte
        // (ankunft2, A23) je Akt: die heißen fremden Dateien desselben Zugs zählen mit, und ein gefallener Akt fällt auch aus der Geschichte
        const lebendJe = [...new Map(tauschSeitLaden.map((t) => [t.datei, t])).values()].filter((t) => t.fremd);
        const frachtFiel = kaltFrachtLaden(kaltFracht, { heilung: /Heilung/.test(String((grund && grund.klasse) || "")), linie: (d) => gitKennung(`HEAD:${d}`) || null, lebend: lebendJe }); // prettier-ignore
        for (const x of frachtFiel) console.log(`[tür] KALTE FRACHT FÄLLT: ${x.datei} ${String(x.blob).slice(0, 8)} von ${x.autor} — ${x.warum}`);
        for (const nr of frachtFiel.akte) zugGefallen.add(nr);
        const z = ladeBuchen(boot.ladeBuch, grund);
        ladeAnsage(z);
        // die Uhr der Treppe läuft ab hier (`treppeSchritt`) — vor der Zeile, damit der Schein sie mit ihr trägt. HALB (treppe1, `treppeVon`):
        // die Ladung trägt fremde Texte über der Linie — die kalte Fracht des Seiten-Servers oder fremde Tausche, die die Geschichte nachspielt;
        // eine Heilung trägt keine (Fracht und Geschichte fallen mit ihr)
        const halb = !/Heilung/.test(String((grund && grund.klasse) || "")) && (kaltFracht.size > 0 || geschichte.length > 0 || tauschSeitLaden.some((x) => x.fremd)); // prettier-ignore
        Object.assign(treppe, { ab: Date.now(), ruhtMs: 0, seite: null, wechsel: false, tuerLadung: true, nav: !nav, halb, fremd: false }); // prettier-ignore
        treppe.frist = treppeVon(treppe.stufe, { ladeS: 0, dauern: treppe.dauern, halb }).fristMs;
        console.log(`[tür] LADUNG ${boot.ladeBuch.n}: ${z.klasse}${z.text ? ` — ${z.text}` : ""}${z.autor ? ` (${z.autor})` : ""} · Frist der Ankunft ${Math.round(treppe.frist / 1000)} s (Treppe ${treppe.stufe}${treppe.halb ? ", die halbe Welt: fremde Fracht oder Geschichte über der Linie" : ""})`);
        // die leere Seite ist die Ladung der Tür, kein Selbst-Laden: `ladend` hält den Bruch-Melder (`framenavigated`) wie bei der Welt —
        // ohne ihn las er sie nach 1,5 s als BRUCH (8.12. 10:38 und 10:40: tür-rauch ROT im Schub, sobald /status später kam)
        if (OHNE_WELT) {
            boot.ladend = true;
            try {
                return void (await page.goto(LEER_SEITE));
            } finally {
                boot.ladend = false;
            }
        }
        const basis = ECHT ? echtSeite() : `http://127.0.0.1:${SEITEN_PORT}`;
        // DER ORT VOR DEM LADEN (`ladeOrt`, werk9): der des Spielers, sonst der Start-Ort der Tür — jeder Weg erbt ihn hier
        const vor = ladeOrt(heil, START_MESSORT, nav);
        boot.ladend = true;
        let raum = null;
        try {
            // die Seite lud sich selbst (`nav`: der Wechsel der Welt im Spiel) — ihr Dokument wechselt in IHREM Reiter, die Tür wartet nur
            if (!nav && page.url() !== "about:blank") raum = await raumLeeren();
            await (nav || navAmFortschritt(`${basis}/index.html${HOLZ ? `?holz=${HOLZ}` : ""}`));
        } finally {
            boot.ladend = false;
            if (raum && raum.mit) await page.removeScriptToEvaluateOnNewDocument(raum.mit).catch(() => {});
        }
        if (raum) {
            const rn = raum.rVor ? await renderer() : null;
            const rNach = rn ? rn.map((x) => x.id) : null;
            raum.prozess = rNach ? { ging: raum.rVor.filter((x) => !rNach.includes(x)), neu: rNach.filter((x) => !raum.rVor.includes(x)) } : null; // prettier-ignore
            delete raum.mit;
            delete raum.rVor;
            z.raum = raum; // `/akt.ladungen.letzte` und die Antwort des Akts (`wirkung`) tragen ihn
            if (tuer.halter) tuer.halter.raum = raum;
            tod(`LADUNG ${boot.ladeBuch.n} ${raumZeile(raum)}`);
        }
        await page.evaluate((g) => void (window.__ladeGrund = g), z).catch(() => {});
        // DIE WELT LIEGT VORN (koordinator 4.12.: nach dem Schließen einer Geister-Seite lag ein leerer Tab vorn — die Welt bekam 8 min
        // kein Bild, `requestAnimationFrame` steht in einem verdeckten Tab, ein Tausch der Folge hielt die Tür 484 s): jede Ladung holt sie
        await page.bringToFront();
        await einrichten();
        // DER SPIELER KOMMT AN SEINEN ORT UND BLICK (werk9; vorher nur in der Heilung, fluss 46): steht er nach dem Laden weiter als
        // LADE_ORT_M vom Ort, stellt die Tür ihn bei ruhendem Loop dorthin; `/akt.ladungen.letzte[].ort` nennt vor → kam → nach
        // DIE WELT KEHRT WIEDER (A83): die geladene Seite bootet die Welt des Starts — trug die Tür eine Reise-Welt, reist sie zurück,
        // bevor ihr Ort gilt (der erste Start der Tür reist am Ende des Starts, `boot.reise` steht erst danach)
        if (heil.welt && heil.welt.reise && boot.reise) await boot.reise({ id: "erbe", reise: heil.welt.reise });
        if (vor) {
            await loopAus();
            const lies = () => page.evaluate(() => { const p = window.st && st.playerMesh && st.playerMesh.position; return p && Number.isFinite(p.x) ? [Math.round(p.x), Math.round(p.z)] : null; }); // prettier-ignore
            const stellen = (v) => umstellen(v.ort[0], v.ort[1], { ort: `${v.ort[0]} ${v.ort[1]}`, dorfZug: v.dorfZug });
            const blicke = (b) => page.evaluate(([g, n]) => void ((st.yaw = g), (st.pitch = n)), b);
            const adresse = () => page.evaluate(() => (window.r && typeof r._reiseOrtSchluessel === "function" ? r._reiseOrtSchluessel() : null)); // prettier-ignore
            z.ort = await ortNachLaden(vor, { lies, stellen, blicke, adresse });
            [heil.ort, heil.blick, heil.adresse] = [z.ort.nach, z.ort.fremd ? null : vor.blick, z.ort.fremd ? null : heil.adresse];
            console.log(`[tür] LADUNG ${boot.ladeBuch.n} am Ort: vor ${z.ort.vor.join(" ")} (${z.ort.quelle}) → kam ${z.ort.kam ? z.ort.kam.join(" ") : "ohne Spieler"} → nach ${z.ort.nach.join(" ")}${z.ort.gestellt ? " (gestellt)" : ""}${z.ort.fremd ? ` (der Stand gehört ${z.ort.fremd.split(" → ")[0]}, die Seite steht an ${z.ort.fremd.split(" → ")[1]}: sie bleibt, wo sie ankam)` : ""}`); // prettier-ignore
        }
        // DIE GESCHICHTE KOMMT WIEDER (werk23, Teil 3 der Transaktion): nach Einrichten und Ort die fremden Blobs, die vor dem Laden lebten
        if (geschichte.length)
            await geschichteSpielen(z).catch((e) => {
                z.geschichte = { fehler: fehlerText(e).split("\n")[0] };
                console.log(`[tür] GESCHICHTE ROT: das Wiedereinspielen warf — ${z.geschichte.fehler}`);
            });
        return z;
    };
    // DIE WERKZEUGE DER SEITE (nach jedem Laden; die Übergabe richtet sie in der LEBENDEN Seite neu ein — der neue Tür-Code lebt ohne Laden)
    const einrichten = async () => {
        // DIE SEITE IST BEREIT, WENN IHR MOTOR STEHT (Koordinator 5.12.: die GTX 4490 stand nach `/reload` tot, jede eval warf „THREE
        // is not defined“): das Modul `vendor/three-bootstrap.js` setzt `window.THREE` vor jedem defer-Buch (WHATWG: Module vor defer,
        // beide vor DOMContentLoaded) — fehlt THREE hier, lud es nicht und kein Buch des Stamms lebt. Die Ladung bricht beim Namen
        // samt dem Wurf des Browsers, statt eine Seite ohne Motor als geladen zu melden; der Herzschlag heilt sie (`gebrochen`)
        if (await page.evaluate(() => typeof THREE === "undefined"))
            throw new Error(`BOOT GEBROCHEN: THREE fehlt nach dem Laden der Seite — vendor/three-bootstrap.js lud nicht${fehler.filter((z) => /three|bootstrap|module|Modul|net::/i.test(z)).slice(-2).map((z) => ` · ${z}`).join("")}`); // prettier-ignore
        for (const i of [AUSGABE_INSTALL, LL.LINSEN_INSTALL, ZAEHLER_INSTALL, BAND.EINSCHWING_INSTALL, FLUSS_INSTALL, DIAET.DIAET_INSTALL, SICHT.SICHT_INSTALL])
            await page.evaluate(i);
        // DIE LEBENDE WELT (`welt.lebt`, die Folge sagt es): die Seite weiß es selbst — `__weltStehtNach` wartet dann nie auf Ruhe
        await page.evaluate((l) => void (window.__weltLebt = l), !!welt.lebt);
        // DIE WELT KENNT IHR GERÄT OHNE DEN WÄCHTER (werkbank1, Schöpfer 6.12. 19:20: nach dem Reload um 19:00 war `hier` null, der Wächter
        // schwieg 19:17–19:31, die Slave-Welt zeigte die Kacheln aller Geräte): die Tür nennt es bei jedem Einrichten — nach jeder Ladung
        // und in der Übergabe —, derselbe Name wie der Wächter (`werk-stand` geraet); ohne ihn zeigt ein Slave nichts Fremdes (`_werkstattBuch`)
        await page.evaluate((h) => void ((window.anazhRealm.state.werkstatt || (window.anazhRealm.state.werkstatt = {})).hier = h), require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40)); // prettier-ignore
        // DER TAKT DER WERKBANK: die Bühne, der Ort und ein Takt des Loops (ein Wurf des Loops bricht die Probe nicht), sein
        // Versprechen ist das nächste Bild — wer im Schritt der Seite taktet (Ort, Band, Albedo-Tafel), wartet darauf, nie an der
        // Wanduhr (Lehre 26; bis 31.10. schliefen Band und Tafel je Takt 50 ms, der Ort trug denselben Takt als Zwilling); dazu die
        // ungebauten Werke in der Mesh-Zone (`architectureCullingRadius` um den Spieler)
        await page.evaluate(() => {
            // DER LOOP der Werkbank: an (der Spiel-Loop über rAF) oder aus (die Welt steht zwischen den Befehlen)
            window.__loop = (an, r = anazhRealm) => r.state.renderer.setAnimationLoop(an ? (t) => r._gameLoopTick(t) : null);
            // DER LOOP LÄUFT (die Bild-Schleife des Spiels hängt am Renderer — nicht ruhend unter einem Studio, nicht von einem Akt angehalten)
            window.__loopLaeuft = (R = anazhRealm.state.renderer) => { try { return !!(R && typeof R.getAnimationLoop === "function" && R.getAnimationLoop()); } catch { return false; } }; // prettier-ignore
            // KEIN AKT HÄLT DIE WELT AN (fluss 48; Schöpfer 7.12.: „wird durch den hotswap etwas gewechselt das die welten bricht?“ —
            // gelesen an 4496 01:36, eine `schau` 196 −181 an der lebenden Welt: 33 Bilder über 100 ms, das längste 960 ms, und die Uhr
            // der Welt sprang von 0,5247 auf 0,5 und stand, bis die Schau ging): bis hier tickte jedes Warten eines Akts die Welt SELBST
            // (`_gameLoopTick` zusätzlich zum laufenden Loop — zwei Takte je Bild) und stellte je Takt die Bühne (Mittag, Sonne, Sommer).
            // Läuft der Loop, IST der Takt der Werkbank das nächste Bild der Welt: sie zeichnet, der Akt wartet auf sie (ein Wurf des
            // Bilds steht über die Fehler-Grenze des Loops, `_loopErrorCount`). Ruht der Loop (die Probe, der Zug, die ruhende Welt),
            // tickt die Werkbank wie bisher — die Bühne nur an einer Welt, die nicht lebt (`__weltLebt`): die Uhr des Spielers bleibt seine.
            // Band: Chrome „Optimize long tasks“ (web.dev, Walton 2022–24): eine Aufgabe über 50 ms ist lang, gib nach je 50 ms ab
            window.__werkTakt = () => {
                const st = anazhRealm.state;
                if (__loopLaeuft()) {
                    const n0 = st._loopErrorCount | 0;
                    if (window.__ortSchritt) __ortSchritt(); // die Stellgrößen des Orts gelten auch im Bild der Welt
                    return new Promise(requestAnimationFrame).then(() => {
                        if ((st._loopErrorCount | 0) > n0) window.__werkWurf = `das Bild der Welt warf ${(st._loopErrorCount | 0) - n0}-mal (Bruch-Buch: „Loop-Frame-Fehler“)`; // prettier-ignore
                    });
                }
                try {
                    if (!window.__weltLebt) __buehne();
                    if (window.__ortSchritt) __ortSchritt();
                    r._gameLoopTick(performance.now());
                } catch (e) {
                    window.__werkWurf = String((e && e.message) || e); // der Wurf beim Namen (Leser: `folge`) — er bricht die Probe weiter nicht
                }
                return new Promise(requestAnimationFrame);
            };
            // DIE SCHEIBE (fluss 48, der EINE Griff jedes Lesens und Wartens der Tür in der Seite — fluss 47 schrieb ihn je Leser neu): wer
            // in einer Schleife über die Welt geht, ruft `await __scheibe()` je Einheit; seit der letzten Abgabe mehr als `ms` (40) im Faden,
            // gibt er ihn ab (`scheduler.yield`, sonst eine neue Aufgabe) — die Welt zeichnet dazwischen. Band: web.dev „Optimize long
            // tasks“ — Frist 50 ms, `scheduler.yield()` ab Chrome 129
            window.__scheibe = ((t0) => async (ms = 40) => {
                if (performance.now() - t0 < ms) return false;
                await (globalThis.scheduler && typeof scheduler.yield === "function" ? scheduler.yield() : new Promise((ja) => setTimeout(ja)));
                t0 = performance.now();
                return true;
            })(performance.now());
            // DIE UHR DES BILDS (fluss 48, der Leser von `wirkung`): je Bild des Browsers (rAF) fragt sie, ob die Welt ein neues Bild
            // zeichnete (`renderer.info.render.calls`), und schreibt die Lücke dem Akt zu, der in ihr lief (`__werkAkt`, die Tür setzt ihn
            // um jeden Akt) — das längste Bild, die Bilder und die über 100 ms. `lesen(nr)` zählt auch die offene Lücke bis jetzt (eine Welt,
            // die seit dem Beginn des Akts nicht zeichnete, steht mit ihr). Kein Haken in der Welt: sie liest, was der Renderer zählt
            if (!window.__bildUhr) {
                const U = (window.__bildUhr = { je: new Map(), calls: -1, t: performance.now(), akt: null });
                U.marke = (a) => {
                    if (!a || !a.nr || U.je.has(a.nr)) return;
                    U.je.set(a.nr, { ab: performance.now(), max: 0, n: 0, lang: 0 });
                    if (U.je.size > 40) U.je.delete(U.je.keys().next().value);
                };
                const buche = (nr, j) => {
                    const e = U.je.get(nr);
                    if (!e) return;
                    const d = j - Math.max(U.t, e.ab);
                    if (d > e.max) e.max = d;
                    if (d > 100) e.lang++;
                    e.n++;
                };
                U.lesen = (nr) => {
                    const e = U.je.get(nr);
                    if (!e) return null;
                    const offen = performance.now() - Math.max(U.t, e.ab);
                    return { maxMs: Math.round(Math.max(e.max, offen)), bilder: e.n, ueber100: e.lang + (offen > 100 ? 1 : 0), dauerMs: Math.round(performance.now() - e.ab) }; // prettier-ignore
                };
                const f = () => {
                    try {
                        const R = anazhRealm.state.renderer, c = R && R.info && R.info.render ? R.info.render.calls : -1, j = performance.now(), a = window.__werkAkt; // prettier-ignore
                        if (a) U.marke(a);
                        if (c !== U.calls) {
                            for (const nr of new Set([U.akt, a && a.nr])) if (nr) buche(nr, j);
                            [U.calls, U.t, U.akt] = [c, j, a ? a.nr : null];
                        }
                    } catch {}
                    requestAnimationFrame(f);
                };
                requestAnimationFrame(f);
            }
            window.__ungebaut = (r = anazhRealm, st = r.state, pm = st.playerMesh.position) =>
                (st.architectures || []).filter(
                    (e) =>
                        (e.position.x - pm.x) ** 2 + (e.position.z - pm.z) ** 2 <= (st.architectureCullingRadius || 0) ** 2 &&
                        !r._archIsRendered(e)
                ).length;
        });
        // dazu die Orte aus der Welt (`__weltOrt`: eben · hang · hangfuss · ufer — der Wasser-Ort der Soll-Tafel, K63-n4)
        // die Wache der Strömung auch in die STEHENDE Seite (eine Übergabe der Tür übernimmt ein Dokument, das ihr Haken nie sah)
        for (const i of [`window.__tierZahl = ${tierZahl};`, STAND.STAND_INSTALL, require("./welt-orte.cjs").WELT_ORTE_INSTALL, require("./lebewesen.cjs").LEBEWESEN_INSTALL, ZL.ZERLEGE_INSTALL, SK.SHADER_INSTALL, ZZ.ZIEL_INSTALL, HL.HAENGER_INSTALL, SW_LIB().STROM_WACHE_INSTALL({ quelle: "welt" })])
            await page.evaluate(i);
        // DER STEMPEL DER WERKZEUGE (fluss 33, `werkzeugeDa`): erst wenn alle stehen — ein neues Dokument oder ein Einrichten, das
        // mittendrin fiel, trägt ihn nicht, und der nächste Akt oder Schlag richtet sie neu ein
        await page.evaluate((s) => void (window.__werkzeugStempel = s), WERKZEUG_STEMPEL);
        // DIE SEITE IST GELADEN, WENN IHR ERSTES BILD DIE KETTE ENTSCHIED (w18-grund-post): die Post-Kette entsteht erst im ersten
        // gezeichneten Bild (`_ensurePostProcessing` in `_loopRender`), und `loopAus` hält die Welt danach still. Bis hier galt die Seite
        // mit dem Backend als geladen — vor ihrem ersten Bild: nach `/reload` stand die Kette in 2 von 3 Ladungen nie (Radeon 94d9c5a6,
        // die Tür der Grundstellung), und die Sitzung endete an „zeichner.postKette fort“ (GTX und Radeon, 102 von 113 Stationen
        // UNGEMESSEN). Gewartet wird, bis das Spiel die Kette gebaut hat — oder seine Weiche sie fallen ließ (`postProcessingFailed`)
        // oder das Gerät verloren ist: beides nennt danach die Zeichenkette der Sitzung beim Namen, nie hängt die Ladung daran (alle
        // drei setzt erst der bereite Renderer)
        await page.evaluate(() => __weltDa(() => st.postProcessing || st.postProcessingFailed || st._deviceLost));
        if (GPU_FEHLER) await page.evaluate(GPU_FEHLER_OBJEKT);
    };
    // DIE WERKZEUGE FEHLEN (fluss 33): `stempel` ist, was die Seite trägt (gelesen im Zeichen des Akts oder im Schlag des Herzens),
    // `wo` der Leser — trägt sie nicht den Stempel dieser Tür, richtet `einrichten` sie im haltenden Akt neu ein (nach dem Laden des
    // Dokuments, falls es eben neu entsteht); die Zeile nennt die fehlenden Namen, die Zeit und den Leser
    const werkzeugeDa = async (stempel, wo) => {
        if (OHNE_WELT || stempel === WERKZEUG_STEMPEL) return null;
        const t0 = Date.now();
        await page.waitForFunction(() => document.readyState !== "loading" && typeof THREE !== "undefined", { timeout: 60000 }).catch(() => {}); // prettier-ignore
        const fehlten = await page.evaluate((n) => n.filter((x) => typeof window[x] !== "function"), TUER_WERKZEUGE).catch(() => []); // prettier-ignore
        await einrichten();
        // DIE GESCHICHTE NACH EINEM LADEN AN DER TÜR VORBEI (werk28; 8.12. 00:11:44 fiel fell1s Tausch von tetrapoda-core still, weil nur
        // `lade` sie wieder einspielte): dasselbe Glied wie nach jeder Ladung der Tür, mit dem Auslöser als Grund
        if (geschichte.length && !boot.ladend) {
            const S = selbstLaden.letzt || {};
            await geschichteSpielen({ klasse: "selbst", text: S.text || "die Seite lud an der Tür vorbei", aktNr: S.aktNr ?? null }).catch((e) => console.log(`[tür] GESCHICHTE ROT: das Wiedereinspielen nach dem Laden an der Tür vorbei warf — ${fehlerText(e).split("\n")[0]}`)); // prettier-ignore
        }
        if (welt.lebt && !tuer.halter) await page.evaluate(() => (window.__buehneAus && __buehneAus(), __loop(true))).catch(() => {});
        werk.n++;
        werk.letzt = { n: werk.n, wo, fehlten, ms: Date.now() - t0, um: new Date().toISOString(), stempel: stempel || null };
        tod(`WERKZEUGE FEHLTEN der Seite (${fehlten.join(", ") || `Stempel ${stempel || "keiner"} ≠ ${WERKZEUG_STEMPEL}`}) — ${wo}: die Tür richtete sie in ${werk.letzt.ms} ms neu ein (${werk.n}. Mal)`); // prettier-ignore
        return werk.letzt;
    };
    // DER TAKT DER TREPPE (fluss 43, `treppeSchritt`): je TREPPE.taktMs EIN Blick in die Seite (höchstens blickMs, nie zwei offen) —
    // eigen, nie der Herzschlag (er ruht, solange ein Akt die Tür hält, und eine hängende Heilung IST ein Akt)
    // DIE BINDUNGEN, DIE DER TREPPE-TAKT LIEST, STEHEN VOR SEINEM START (zug1, Fund 30f954aaf8; Nerv `taktVorZeile`): der Takt läuft ab
    // dem ersten Laden — was er liest, muss vor `setInterval` entstanden sein, sonst wirft jeder Takt „Cannot access … before initialization“
    const tuer = { nr: 0, halter: null, reihe: [], je: new Map(), letzter: null, schritte: new Map(), dauern: {}, nachreich: new Map(), lesen: new Map() };
    ladeAnsage = (z) => {
        for (const a of [tuer.halter, ...tuer.reihe]) if (a && a.weg !== "/reload" && typeof a.laut === "function") a.laut(`SEITE LÄDT NEU wegen ${(z && z.klasse) || "?"}${z && z.text ? ` — ${String(z.text).slice(0, 160)}` : ""}${z && z.autor ? ` (${z.autor})` : ""} · dein Akt ${a.nr} (${a.autor || "?"} · ${a.was || a.weg || "?"}) ${a === tuer.halter ? "hält die Seite — sein Faden bricht mit der Ladung" : "wartet und läuft danach an der frischen Welt"}`); // prettier-ignore
    };
    const SCHRITT_LIB = require("./schritt.cjs");
    const UMZUG_WEG = /^\/(umstellen|reload|heilen|tausch|schau|reise|fahrt)\b/; // die Heilung (`heilen`) ist ein Umzug: sie läuft zu Ende, laut je TUER_HALT_MS
    // der Blob einer Datei am Kopf, dem die Welt folgt (`fremdLebt`: ein gelandeter fremder Blob ist die Linie) — ein git-Ruf je Kopf und Datei
    const linieBlobs = new Map();
    const linieBlob = (d) => {
        if (!welt.kopf) return null;
        const k = `${welt.kopf}:${d}`;
        if (!linieBlobs.has(k)) {
            if (linieBlobs.size > 64) linieBlobs.clear();
            linieBlobs.set(k, gitKennung(k) || null);
        }
        return linieBlobs.get(k);
    };
    // DIE LEBENDEN HALTER DER TÜR (schloss1, `halterSperre`): die fremden Blobs der Welt (`fremdLebt`) und die fremden Texte ihrer Wege
    // (`tuerWegeLader`) — EINE Liste für jede Antwort (`fremd`), den Tausch und die Probe (die Sperre am Beginn des Akts)
    const lebendeHalter = () => [
        ...fremdLebt(tauschSeitLaden, Date.now(), null, linieBlob),
        ...(WERKBANK_NAMEN.TUER_WEGE ? WERKBANK_NAMEN.TUER_WEGE.bild().fremd.map((f) => ({ datei: f.datei, autor: f.autor, baum: f.baum || null, blob: f.sha, seitS: f.seitS, nr: null, tuer: true })) : []), // prettier-ignore
    ];
    // DIE EINE SPERRE EINES GRIFFS (platz8, A134): dieselbe Rechnung für die Wahl der Reihe (`tuerWeiter`: wartet er hinter einem Halter?)
    // und den Beginn des Akts (die Absage, die bleibt) — `zugSperre` über die lebenden Halter, `--auf`, und die Beendeten (der Rufer bringt,
    // was sein Gerät weiß, `b.tot`; die Tür, was ihres weiß, `platzEndeUm` aus scripts/lib/platz-leben.cjs)
    // (A134) der lebende Zug ist ein GANZES: dazu jede Datei, die sein Autor seit dem Laden schrieb und seither kein anderer (`zugGlieder`)
    const zugLebend = () => WERKBANK_NAMEN.zugGlieder(tauschSeitLaden, lebendeHalter());
    const zugUrteil = (weg, b, autor, lebend = zugLebend()) => {
        const traegt = (d) => lebend.some((x) => x.datei === d);
        const auf = String(b.auf || "").split(",").map((x) => x.trim()).filter(Boolean); // prettier-ignore
        const griff = lebend.length ? halterGriff(weg, b, jsonLesen("cores.manifest.json"), traegt, (d, t) => gitBlob(d, Buffer.from(String(t)))) : []; // prettier-ignore
        const tot = [...(Array.isArray(b.tot) ? b.tot.filter((t) => t && typeof t === "object") : []), ...[...new Set(lebend.map((x) => x.autor))].map((a) => ({ autor: a, um: WERKBANK_NAMEN.platzEndeUm(a) })).filter((t) => t.um).map((t) => ({ autor: t.autor, vorS: Math.max(0, Math.round((Date.now() - t.um) / 1000)) }))]; // prettier-ignore
        const Z = lebend.length ? WERKBANK_NAMEN.zugSperre(lebend, griff, autor, auf, tot, weg === "/tausch" && !!(b.texte || b.zurueck) && !b.tuer) : { verweigert: [], faellt: [] }; // prettier-ignore
        return { lebend, auf, griff, tot, Z };
    };
    const halterMelde = (an, text) => {
        try {
            WL().wortAnhaengen(an.map((x) => ({ w: WL().wortNeu({ von: "halter", geraet: WL().geraetHier(), an: [x], text, stoss: true }) }))); // prettier-ignore
        } catch {
            /* die Zeile steht trotzdem in der Reihe und beim Rufer */
        }
    };
    const treppeSperre = { an: null, los: null };
    const treppeBlick = { offen: null };
    // STUFE 2 — DER NEUSTART DER TÜR (EIN Weg für die Treppe, die dritte gefallene Heilung und die tote Tür, die `uebergabe` ruft, tuer2):
    // die Tür startet ihren Nachfolger mit IHREM Aufruf (der Code ihres Baums, `tuerUebergeben` ohne Übergabe) und geht — ihr Schein endet
    // mit der Stufe (der Nachfolger liest sie, `treppeVomSchein`: fällt auch er, sperrt Stufe 3), ihr Browser stirbt mit ihr (welt-boot
    // `anhaengen`). Der Wächter hängt nie an der Folge: auch eine Tür ohne `folge --lebt` kommt so zurück (der Schein nennt den
    // Nachfolger, BEVOR er seinen eigenen schreibt — keine Folge liest dazwischen einen toten Prozess)
    const tuerNeustart = async (text, autor) => {
        heil.ende = true;
        treppe.stufe = Math.max(treppe.stufe, 2);
        seiten.close();
        try {
            steuer.close(); // vor dem Lauschen (Stufe 2 im ersten Laden) steht sie noch nicht
        } catch {}
        await Promise.race([browser.close().catch(() => {}), sleep(5000)]);
        // der Nachfolger außerhalb jeder Sitzung (scripts/lib/erwachen.cjs `dienstStarten`)
        const kind = require("./erwachen.cjs").dienstStarten({ datei: boot.aufruf.datei, argv: boot.aufruf.argv.filter((x) => x !== "--uebergabe"), cwd: path.resolve(path.dirname(boot.aufruf.datei), ".."), env: { WERKBANK_AUTOR: autor, ...(heil.ort || heil.welt ? { WERKBANK_LADE_ORT: JSON.stringify({ ...(heil.welt || {}), ort: heil.ort || (heil.welt && heil.welt.ort), blick: heil.blick || (heil.welt && heil.welt.blick) }) } : {}) }, log: ablage(`tuer-${PORT}.log`) }); // prettier-ignore
        treppe.nachfolger = kind.pid;
        tod(`NEUSTART DER TÜR: ${text} — Nachfolger Prozess ${kind.pid} mit dem Code ihres Baums`);
        if (tuerSchein) tuerSchein.ende(`${text} — Nachfolger Prozess ${kind.pid}`, { nachfolger: kind.pid });
        process.exit(TREPPE_NEU);
    };
    const treppeTakt = async () => {
        if (treppe.laeuft || heil.ende || !page || OHNE_WELT || (UEBERGABE && !heil.bereit)) return;
        // DIE UHR RUHT UNTER EINEM AKT, der den Loop gewollt hält (nie ein Umzug: er treibt die Ankunft selbst) — die Frist wartet mit
        // (je Takt wächst ihre Ruhe `ruhtMs`, der Beginn bleibt — `treppeRuht`, A17), statt eine Welt neu zu starten, die ein Macher eben anhält
        if (treppe.tuer && tuer.halter && !UMZUG_WEG.test(tuer.halter.weg || "")) return void treppeRuht(treppe);
        // DIE ANKUNFT TREIBT SICH SELBST (Koordinator 6.12. 23:45: nach dem Start von Hand 23:36 ruhte die Meister-Welt „zwischen den
        // Akten (ohne folge --lebt)“, die Folge stand stumm — boden 447,8 s statt 95,7 s; „eine Welt, die lädt, darf nicht davon
        // abhängen, dass ein Leser sie tickt“): solange eine Ladung nicht ankam und kein Akt die Tür hält, läuft ihr Loop — ohne lebende
        // Welt hält ihn die Tür nach der Ankunft wieder an (die Ruhe zwischen den Akten bleibt, die Ankunft hängt nie an ihr)
        if (treppe.tuer && !welt.lebt && !tuer.halter && treppe.ab && !treppe.treibt) {
            treppe.treibt = true;
            await Promise.race([page.evaluate(() => (window.__buehneAus && __buehneAus(), __loop(true))).catch(() => {}), sleep(TREPPE.blickMs)]); // prettier-ignore
        }
        treppe.laeuft = true;
        try {
            if (!treppeBlick.offen) treppeBlick.offen = page.evaluate(BILD_PULS_SEITE).catch(() => null).finally(() => (treppeBlick.offen = null)); // prettier-ignore
            const s = pulsSeite(await Promise.race([treppeBlick.offen, sleep(TREPPE.blickMs).then(() => null)]));
            const stufeVor = treppe.stufe;
            // (platz8, A134) der Akt, der läuft oder zuletzt ging — jede Stufe nennt ihn, unter einer Schau oder Fahrt wartet sie sein Ende
            const H = tuer.halter;
            const akt = H ? { nr: H.nr, autor: H.autor, was: H.was, weg: H.weg, seit: H.seit, laeuft: true } : tuer.zuvor || null;
            const T = treppeSchritt(treppe, s, Date.now(), !!treppe.tuer && !heil.an, null, treppeStapel(lebendeHalter().filter((x) => !x.tuer), s && s.wurfWo, (d) => weltTraegt.get(d)), akt); // prettier-ignore
            if (T.tat === "aktwurf") {
                tod(T.text);
                SCHRITT_LIB.schrittAn(tuer.schritte, T.autor, T.text, "tür", Date.now());
                return;
            }
            const nerv = treppeStieg(stufeVor, treppe.stufe, T.tat);
            if (nerv) tod(nerv);
            // DER NERV DER BLINDEN TREPPE (A17, `treppeBlind`): einmal je Ladung, im Log der Tür und im Bruch-Buch der Seite
            const blind = treppe.blindAb !== treppe.ab ? treppeBlind(treppe, s) : null;
            if (blind) (treppe.blindAb = treppe.ab), tod(blind), void page.evaluate((t) => r._bruchMelden(t), blind).catch(() => {}); // prettier-ignore
            // DIE TREPPE 0 (tuer4): der jüngste fremde Tausch auf die Linie — ein Akt der Tür wie jeder Rücktausch (`/tausch --zurueck`,
            // er wartet auf den Halter, tauscht atomar, die Wache nimmt den Weg zur Linie nie zurück), das Wort steht vorn bei seinem Macher
            if (T.tat === "zurueck") {
                tod(T.text);
                const o = await werkbankRuf(PORT, "/tausch", { datei: T.dateien[0], mit: T.dateien.slice(1), zurueck: true, auf: T.autor }, undefined, { autor: "treppe", baum: "treppe" }).catch((e) => ({ fehler: String(e.message || e) })); // prettier-ignore
                const z = `${T.text} — ${o && o.fehler ? `der Rücktausch fiel (${String(o.fehler).slice(0, 160)}); wirft sie weiter, lädt die Treppe 1 die ganze Seite` : "zurückgetauscht, die Welt trägt die Linie"}. Dein Tausch bleibt ROT, bis du ihn heilst`; // prettier-ignore
                tod(z);
                SCHRITT_LIB.schrittAn(tuer.schritte, T.autor, z, "tür", Date.now());
                return;
            }
            if (T.tat === "angekommen") {
                if (T.text) tod(T.text);
                // DER RAUM BEI DER TREPPE (fluss 51): die jüngste Ladung durch die Schleuse trägt die Sekunde, in der sie BEREIT war (Renderer
                // bereit, Ladeschirm weg — wer spielt, ist da); ob der Blick ganz ist, sagt erst die Ankunft (`raumAnkunft`, der Herzschlag)
                const L = boot.ladeBuch.letzte.at(-1);
                if (L && L.raum && L.raum.bereitS == null) L.raum.bereitS = Math.round((Date.now() - Date.parse(L.um)) / 1000);
                if (treppe.treibt && !welt.lebt && !tuer.halter) await Promise.race([page.evaluate(() => __loop()).catch(() => {}), sleep(TREPPE.blickMs)]); // prettier-ignore
                treppe.treibt = false;
                if (treppeSperre.an) (heil.tot = null), (treppeSperre.an = null);
                return;
            }
            if (!T.tat) return;
            const klasse = { heilen: "Treppe 1: am Ort neu", neustart: "Treppe 2: Neustart der Tür", sperre: "Treppe 3: gesperrt" }[T.tat];
            ladeBuchen(boot.ladeBuch, { klasse, text: T.text, autor: "treppe" });
            tod(T.text);
            // DAS WORT DER STUFE (platz2, `treppeWortVon`): an den Koordinator, den Macher am Kopf der Datei des Täters und die fremden Autoren
            try {
                const W = WL();
                const d = T.taeter && T.taeter.datei;
                const g = d ? gitRuf("log", "-1", "--format=%h %s%x00%b", "--", d) : null;
                const [kurz, rumpf] = g && g.status === 0 && g.stdout.trim() ? g.stdout.split("\0") : [null, ""];
                const kopf = kurz ? { kurz: kurz.trim().slice(0, 90), macher: (/^(?:GLIED|NERV|LEHRE|GRIFF|SCHLANGE) ([a-z][\w-]*\d+):/m.exec(rumpf || "") || [])[1] || null } : null; // prettier-ignore
                const z = treppeWortVon(T, PORT, lebendeHalter().filter((x) => !x.tuer), kopf);
                tod(`${z.text} → ${[...z.an, `koordinator@${W.geraetHier()}`].join(", ")}`);
                W.wortAnhaengen([{ w: W.wortNeu({ von: "tuer", geraet: W.geraetHier(), an: [...z.an, `koordinator@${W.geraetHier()}`], text: z.text, stoss: true, fall: W.fallSchluessel({ klasse: `ankunft${T.tat}`, tuer: PORT, seit: treppe.ab }) }, Date.now()) }]); // prettier-ignore
            } catch (e) {
                tod(`TREPPE: das Wort fiel (${fehlerText(e).split("\n")[0]}) — die Zeile steht nur hier`);
            }
            if (T.tat === "heilen") return void heilen(T.text, { browser: !s });
            if (T.tat === "sperre") {
                heil.tot = treppeSperre.an = T.text;
                await Promise.race([page.evaluate((t) => r._bruchMelden(t), T.text).catch(() => {}), sleep(TREPPE.blickMs)]);
                if (treppeSperre.los) treppeSperre.los();
                return;
            }
            await tuerNeustart(T.text, "treppe");
        } finally {
            treppe.laeuft = false;
        }
    };
    setInterval(() => void treppeTakt().catch((e) => tod(`die Treppe warf: ${fehlerText(e).split("\n")[0]}`)), TREPPE.taktMs).unref(); // prettier-ignore
    if (!UEBERGABE) {
        // der erste Laden wartet auf die Seite — oder auf die Sperre der Treppe (Stufe 3): dann lauscht die Tür LAUT über der hängenden
        // Welt, statt stumm hinter ihr zu warten (die Folge, `/akt` und jeder Macher lesen den Term)
        const gesperrt = new Promise((ja) => (treppeSperre.los = ja));
        await Promise.race([lade({ klasse: "Start der Tür", text: `:${PORT}` }).then(() => !OHNE_WELT && !treppeSperre.an && loopAus()), gesperrt]); // prettier-ignore
        treppeSperre.los = null;
    } else if (!OHNE_WELT) {
        welt.lebt = await page.evaluate(() => !!window.__weltLebt); // ihr Wort gilt weiter (die Folge sagte es der alten Tür)
        await einrichten();
    }

    // DER ORT (spec/profiband/haushalt.json `messorte`): mit `--ort` steht der Spieler am Ort und blickt in seine Richtung,
    // der Dorf-Zug folgt dem Ort, und der Ort-Takt läuft in JEDEM Takt der Werkbank (`__ortSchritt`). Ohne `--ort` bleiben
    // Zug und Blick, der Ort-Takt ist leer.
    // Der Ort, an dem die Werkbank zuletzt umstellte (`umstellen --ort`) — die Albedo-Tafel nennt ihn.
    let aktOrt = null;
    // DER STAND dieser Aufstellung ([x, z], wie `umstellen` ihn meldet): an einem Ort mit Pose aus dem Plan (`ortPose`) der Messort
    // der Band — die Spec trägt dort keinen (stadt) oder nur den Start (dorf), `/band` las `ort.spieler` und brach (w27-ort-pose)
    let aktStand = null;
    // DIE SICHT des gestellten Orts: Ego oder Third-Person — der Ort wird in ihr aufgestellt, die Band richtet die
    // Ratsche dieses Orts × Geräts × Sicht.
    let aktSicht = null;
    // DIE STICHPROBE DES JS-HEAPS (`/puffer` mit `stichprobe`, draw-zaehler `heapStichprobe`): EINE offene Sitzung — ein Ablösen
    // beendete das Sampling
    let stichCdp = null;
    // DIE WELT DES ORTS (Toggle-Ort, haushalt.json `welt`): die Prüfbühne ist eine geborene Welt — sie betritt die
    // Seite wie im Spiel durch DIE TÜR (`importWorldBeside` mit `reload`: Sperre, Zeiger, Wechsel am Ort). Steht die Seite schon in ihr
    // (derselbe slug), bleibt sie; ein Import, der nicht greift, oder eine Seite, die danach in einer anderen Welt steht, bricht laut.
    const weltDesOrts = async (ort) => {
        const json = jsonLesen(path.join("spec", ort.welt));
        const slug = json.worldMeta?.slug;
        if (!slug) throw new Error(`Messort ${ort.id}: die Welt ${ort.welt} trägt keinen worldMeta.slug`);
        const steht = () => page.evaluate((s) => st.worldMeta?.slug === s, slug);
        if (await steht()) return { slug, neu: false };
        // DIE ANKUNFT WIE IM SPIEL: die Ziel-Welt kommt mit laufendem Takt an (der Neuladen bootete die Seite mit ihm bis
        // `loopAus`), bis ihr Genesis-Ort steht — erst ihr Takt am Ankunfts-Ort setzt ihn (`_tickGenesisOrt`: jedes Tor des Plans
        // auf seinem Slot, `worldMeta.genesisOrt.steht`); mit ruhendem Takt stand die Prüfbühne ohne ihn (nur ihre 7 Prüfkörper,
        // die Nah-Deckung der Aufnahme fand keine Instanz-Gruppe)
        const res = await page.evaluate((j) => {
            const x = r.importWorldBeside(j, { reload: true });
            return x?.ok ? (__loop(1), { id: x.worldId }) : { fehler: JSON.stringify(x).slice(0, 200) };
        }, json);
        if (res.fehler)
            throw new Error(`Messort ${ort.id}: die Welt ${ort.welt} ließ sich nicht importieren (${res.fehler})`);
        // DER HAKEN DES START-ORTS (w4-proben-tempo, 30.10.): `start --ort <ohne Dorf-Zug>` legt `__anazhAutoSettlement = false` vor JEDE
        // Ladung — in der Ziel-Welt lebte der Dorf-Takt darum nie, und mit ihm nie ihr Genesis-Ort (`_dorfTaktLebt` in `_tickGenesisOrt`,
        // stamm/siedlung-ort.js:2776): die Ankunft wartete ohne Frist (die Sitzung bootet seit 30.10. mit `--ort wiese`; schatten.K1#1 GTX
        // 379e5f56 ≥ 90 s „zuletzt: fenster“, swiftshader 28 min ohne Ring). Die Ankunft hebt ihn wie im Spiel, bis der Ring steht; den
        // Zug des Orts stellt danach `umstellen` (die Bühne: dorfZug false)
        await lade(
            { klasse: "die Welt des Orts", text: `${ort.id} → ${slug}` },
            page.evaluate(() => {
                delete window.__anazhAutoSettlement;
                return __weltDa(() => st.worldMeta.genesisOrt?.steht);
            })
        );
        await loopAus();
        if (!(await steht())) throw new Error(`Messort ${ort.id}: nach dem Wechsel steht die Seite nicht in ${slug}`);
        return { slug, neu: true, id: res.id };
    };
    // DIE REISE DES ORTS (haushalt.json `reise`, kultur-aus-klima): der Ort liegt an einer anderen Stelle des Planeten der Welt — die
    // Werkbank spricht den Satz des Spielers („reise <Breite> <Länge>“) durch die EINE Tür der Konsole (`_chatDispatchLegacyCommand`:
    // der Planet-Faden rechnet den Ort, `_reiseBetreten` gebiert seine Welt, der Wechsel am Ort), wie im Spiel; die Welt des Orts ist eine
    // Funktion von Samen, Lage und VERSION, nie eine Hand-Pose. Steht die Seite schon an ihm, bleibt sie. Antwortet der Satz mit Meer, der
    // Form oder einer Absage, oder steht die Seite danach an einem anderen Ort, bricht die Aufstellung laut.
    const reiseDesOrts = async (ort) => {
        const [b, l] = ort.reise.split(/\s+/).slice(1).map((s) => Math.round(Number(s.replace(",", ".")) * 100) / 100);
        const da = () => page.evaluate(([b, l]) => { const t = r._gelaende().ort.teil; return !!t && t.breite === b && t.laenge === l; }, [b, l]); // prettier-ignore
        if (await da()) return { satz: ort.reise, neu: false };
        const res = await page.evaluate(async (satz) => {
            const aus = [];
            __loop(1);
            r._chatDispatchLegacyCommand(satz, null, (z) => aus.push(z));
            await __weltDa(() => aus.length > 0);
            const zeile = aus.map((z) => (Array.isArray(z) ? z[0] : String(z))).join(" · ");
            if (!aus.some((z) => Array.isArray(z) && z[0] === "chat.befehl.reise.ziel")) return { fehler: `${zeile} ${JSON.stringify(aus).slice(0, 300)}` };
            if ((await r.erwacht) === false) return { fehler: "die Welt des Orts erwacht nicht" };
            await __weltDa(() => r.state.voxelWorkerReady);
            const t = r._gelaende().ort.teil;
            return { zeile, welt: r.state.worldMeta.worldId, saat: r.state.worldMeta.seed, ort: t && [t.breite, t.laenge] };
        }, ort.reise);
        await loopAus();
        if (res.fehler) throw new Error(`Messort ${ort.id}: „${ort.reise}“ kam nicht an — ${res.fehler}`);
        if (!(await da())) throw new Error(`Messort ${ort.id}: nach „${ort.reise}“ steht die Seite bei ${res.ort}, nicht bei ${b} ${l}`);
        return Object.assign({ satz: ort.reise, neu: true }, res);
    };
    boot.reise = reiseDesOrts; // die Ladung (`lade`) reist mit ihm in die Welt des Erbes zurück (A83)
    // Der Adapter-Text des Geräts (WebGPU `adapterInfo`: Hersteller · Architektur · Beschreibung) — EIN Leser für Albedo und Band.
    const geraetInfo = () =>
        page.evaluate(async () => {
            const a = navigator.gpu ? await navigator.gpu.requestAdapter() : null;
            const i = a?.info ? a.info : null;
            return i ? [i.vendor, i.architecture, i.description].filter(Boolean).join(" ") : null;
        });
    // eine Funktions-Deklaration (werk9): auch die erste Ladung der Tür (`lade`, oben) stellt den Spieler an den Start-Ort
    function umstellen(x, z, o) {
        return page.evaluate(
            async (x, z, o) => {
                // DER ANKER des Orts (haushalt.json `anker`): die Stamm-Methode nennt, wo der Ort in DIESER Welt steht —
                // steht er mehr als 1 m neben dem Spieler-Platz der Spec, bricht die Aufstellung laut ab (sonst urteilte
                // die Messung über einen leeren Rand).
                if (o?.anker) {
                    const a = r[o.anker]();
                    if (!a || !Number.isFinite(a.x) || !Number.isFinite(a.z) || Math.hypot(a.x - x, a.z - z) > 1)
                        throw new Error(
                            `Messort ${o.ort}: der Anker ${o.anker} steht bei ${a ? a.x + " " + a.z : "?"}, der Ort bei ${x} ${z} — ` +
                                "der Ort wandert mit der Welt (spec/profiband/haushalt.json)"
                        );
                }
                window.__ortTakt = o?.takt || [];
                // die Zeit des Orts (unten, nach den Worten) — bis dahin hält die Bühne Mittag, Sonne und Sommer
                window.__ortZeit = null;
                // DIE STELLGRÖSSEN des Orts (Toggle-Ort, haushalt.json `stell`): der Regler hält sie je Takt fest — sonst
                // wanderten Lade-Ring (und mit ihm der Laub-Rand, `_laubRand`) je Sitzung (der Ring wächst nur bei Kopfraum und vollem Ring,
                // `_activeRingRadius`) und mit ihnen die Bank. `ring` setzt Ziel UND aktiven Ring, wie der Null-Renderer es tut.
                const FELD = {
                    architectureCullingRadius: ["architectureCullingRadius"],
                    dichte: ["_foliageDensityScale"],
                    perfTargetMs: ["perfTargetMs"],
                    ring: ["chunkRingRadius", "_activeRingRadius"],
                };
                const stell = o?.stell || null;
                for (const k of Object.keys(stell || {}))
                    if (!FELD[k])
                        throw new Error(
                            `Messort ${o.ort}: unbekannte Stellgröße „${k}" (${Object.keys(FELD).join(", ")})`
                        );
                window.__ortStell = stell
                    ? () => {
                          for (const [k, v] of Object.entries(stell)) for (const f of FELD[k]) r.state[f] = v;
                      }
                    : null;
                window.__ortSchritt = () => {
                    if (window.__ortStell) __ortStell();
                    const pm = r.state.playerMesh.position;
                    for (const m of window.__ortTakt) r[m](pm);
                };
                if (window.__ortStell) __ortStell();
                if (o && Number.isFinite(o.gier)) {
                    r.state.yaw = o.gier;
                    r.state.pitch = 0;
                }
                // DIE GRÜNDUNG (haushalt.json `gruendung`, die Stadt): Same und Größe aus dem Wort, der Ort am Anker der Spec (bis w25-stadt-takt-3 sprach der Spieler sein Wort am Anlauf mit dem Blick des Orts, wie im
                // Spiel (Chat)) — die Siedlung steht danach am Anker der Spec (±1 mm, sonst laut: die Ort-Wahl wanderte mit der Welt; der
                // Richter des Verkehrs stellt die Stadt genau dorthin — bis w12-verkehr ±1 m, und 0,28 m daneben stand eine andere
                // Stadt: 295 statt 300 Häuser, vier statt einer Wende, gate:fahr-leben --verkehr GRÜN, die Radeon 7 von 20); eine Welt,
                // die sie trägt, gründet nicht neu. Die Bahn des Orts (`bahn`, die Hauptgasse) liegt Meter für Meter auf ihrem Weg (`_aufWeg`).
                const g = o?.gruendung;
                const zellen = () => Object.values(r.state.worldMeta.settlementCells || {});
                const steht = () =>
                    !!g && !!zellen().find((c) => String(c.seed) === g.wort.split(" ")[1] && Math.hypot(c.x - g.anker[0], c.z - g.anker[1]) <= 1e-3);
                // DER ANLAUF (haushalt.json `anlauf`): dort steht der Spieler zuerst und schwingt ein — er gründet die Stadt, der Zug baut
                // kein Haus auf ihm, eine Stadt erwacht erst, wenn er naht —, dann steht er am Ort: am Boden oder auf dem Dach (`dach`, m).
                // DER ANLAUF GRÜNDET, ER MISST NICHTS (Runde 4 GTX an 6066c757: 5 von 21 Stationen an stadt-voll „Frist der Probe 64 s
                // gerissen“ ohne eine Zeile): die Sitzung stellt vor dem Deckel um (punkte.cjs probeOrt), die Probe ruft `K.messort` noch
                // einmal, und je Ruf ging der Spieler 437 m vor die STEHENDE Stadt — ihr Verkehr fiel (nearM 260 m) und wuchs neu: Ruf 2
                // 74,2 s (die Welt am Anlauf 13,8 · der Verkehr 20,1 · die Welt an der Pose 38,9), Ruf 1 124,5 s. Steht die Stadt des Orts
                // schon an ihrem Anker, tritt der Spieler gleich an ihn; der Verkehr und die Pose warten unten wie nach dem Anlauf
                const gegruendet = steht();
                const a = gegruendet ? g.anker : o?.anlauf || [x, z];
                r.state.playerMesh.position.set(a[0], r._voxelSurfaceY(a[0], a[1]) + 1.8, a[1]);
                window.__ortBahn = o?.bahn || null;
                if (g) {
                    // DER SPIELER STEHT SICHER, BEVOR ER SPRICHT (koordinator 4.12.): am Anlauf wartet das Wort, bis der Boden um ihn
                    // gebaut ist (der innere Ring, `_builtRingRadius` ≥ 1), dann tritt er neu auf den Grund — bis hier sprach er im
                    // ersten Takt am Anlauf, über einem Boden, den `_voxelSurfaceY` noch aus der Ferne las, und fiel oder stand im Hang
                    if (!steht()) {
                        await __gebautNach(`Messort ${o.ort}: der Boden am Anlauf vor dem Wort`, {
                            fertig: () => r._builtRingRadius() >= 1,
                            takt: __werkTakt,
                            max: 1800,
                            warum: () => `der Ring steht bei ${r._builtRingRadius()}`,
                        });
                        r.state.playerMesh.position.set(a[0], r._voxelSurfaceY(a[0], a[1]) + 1.8, a[1]);
                    }
                    if (!steht()) {
                        // DIE STADT AM ANKER DER SPEC, nie am Fenster (w25-stadt-takt-3): das Wort ohne Ort misst den Anker vor dem
                        // Spieler durch den Bildwinkel der Welt-Kamera (`_siedlungsAnker`, fov × Seitenverhältnis) — das Fenster des
                        // Windows-Läufers rückte die Stadt um 5,3 mm (GTX 048c472e: 662,7171/422,3055 statt 662,7200/422,3099), und
                        // jede Probe am Ort stand still. Gegründet wird mit dem Ort des Ankers, wie der Richter des Verkehrs
                        // (fahr-proben `verkehr`); ein Wunsch-Ort, der den Spieler nicht berührt, bleibt, wie er ist.
                        const [, seed, nH] = g.wort.split(" ").map(Number);
                        // DER AKT IST DIE BEREIT-BEDINGUNG (w27-ort-pose): die Probe wartet auf sein Versprechen (`spawnSettlement`,
                        // Buch · Export · Ort-Wahl im Faden · Zug), dann urteilt sie mit den Zellen. Bis hier zählte ein Deckel jeden
                        // Gang ohne Takt (120 × 250 ms): 30 s Wanduhr, und die GTX 1050 brauchte länger — „DER BAU STEHT NICHT: die
                        // Gründung nach 120 Takten" an stadt und stadt-voll (78d37554, 41 s); davor zählte er nur stille Gänge (900 s).
                        // Das Gesetz der Siedlung im Buch zuerst (wie der Richter des Verkehrs): sonst gab der Akt nach seiner Frist
                        // (45 s) an der kalten GTX 1050 ohne Stadt auf
                        await __weltDa(() => AnazhRealm._siedlungGesetz());
                        await r.spawnSettlement({ verlangt: "human", seed, nH, position: { x: g.anker[0], y: 0, z: g.anker[1] } });
                    }
                    if (!steht())
                        throw new Error(`Messort ${o.ort}: „${g.wort}" steht nicht am Anker ${g.anker} (${JSON.stringify(zellen())})`);
                }
                if (o) window.__anazhAutoSettlement = o.dorfZug; // der Zug des Orts (haushalt.json `dorfZug`)
                if (o?.kamera) r.setCameraMode(o.kamera);
                // DIE ZEIT DES ORTS (haushalt.json `zeit`, messort-zeit): eine Szene ist ein Ort mit Uhr, Tag und Wetter, und dies ist ihr
                // EINER Leser. Er spricht sie mit den Worten des Spielers (band-urteil `ortZeitWorte`): die Sätze gehen durch den Chat
                // (`processChatCommand` → DSL, Quelle „human“), der Tag durch den Welt-Akt `set_season` (das Programm der Welt-KI zum
                // Wort „fruehling“). Der Halt der Messung (`_messHalt`) verweigert jeden Welt-Akt und jedes Wetter-Wort: er weicht nur
                // für die Worte, wie in der Bühne (`__wetterSetzen`), und der Übergang des Wetters fällt. Dann prüft der Leser die
                // Welt, nie die Worte: Uhr, Wetter und Saison, die sie nahm, gegen die Zeit des Orts — sonst bricht er laut. Die Bühne
                // hält danach, was die Welt nahm (`__ortZeit`, ausgabe-aufnahme `buehne`), je Takt und in jedem Bild. NACH DEM SPRUNG
                // DER UHR WARTET ER, BIS DAS BILD STEHT: der Himmel der neuen Stunde frisch (wie `__weltStehtWarten` vor dem Schuss),
                // und das Einschwingen unten wartet auf das Licht des Orts (`_bildSichtSteht` in `_weltSteht`) — sonst trüge die
                // Belichtung die Stunde davor, und der Boden brennt aus.
                let zeit = null;
                if (o?.zeit) {
                    const Z = o.zeit;
                    for (const s of Z.saetze)
                        if (!r.parseChatToDsl(s)) throw new Error(`Messort ${o.ort}: „${s}“ ist kein Satz des Spielers (zeit)`);
                    const halt = st.weatherEffectTime;
                    st.weatherEffectTime = 0;
                    const log = [];
                    try {
                        for (const s of Z.saetze) r.processChatCommand(s);
                        for (const a of Z.akte) log.push(...(r.dslRun(a, { source: "human" })?.log || []));
                    } finally {
                        st.weatherEffectTime = halt;
                        window.__wetterHalten();
                    }
                    window.__uebergangFaellt(r);
                    const soll = {
                        uhr: Z.soll.uhr,
                        wetter: r.parseChatToDsl(`setze wetter ${Z.soll.wetter}`).program[1],
                        saison: AnazhRealm.JAHRESZEITEN[String(Z.soll.tag).toLowerCase()],
                    };
                    const ist = { uhr: st.timeOfDay, wetter: st.weather, saison: st.season };
                    const bruch = Object.keys(soll)
                        .filter((k) => (k === "uhr" ? !(Math.abs(ist.uhr - soll.uhr) <= 1e-9) : ist[k] !== soll[k]))
                        .map((k) => `${k} ${ist[k]}, der Ort will ${soll[k]}`);
                    if (bruch.length)
                        throw new Error(`Messort ${o.ort}: die Zeit steht nicht — ${bruch.join(" · ")} (Log ${JSON.stringify(log).slice(0, 300)})`);
                    window.__ortZeit = ist;
                    r._applyDayNightToScene();
                    await r._himmelFrisch();
                    r._applyDayNightToScene();
                    zeit = Object.assign({ worte: [...Z.saetze, ...Z.akte.map((a) => JSON.stringify(a))] }, window.__ortZeit);
                }
                // eingeschwungen, wenn der Ring an seinem Ziel gebaut ist, dann DIE WELT STEHT (A9, `__weltStehtNach` hält den Regler) —
                // in Bau-Ereignissen, nie an der Wanduhr. Der Ort schwingt unter REGLER VOLL ein (die Bedingung der Messung, E): der Ring
                // steht an seinem Ziel, gehalten wie `stell.ring`, nie nach der Last der Nachbarn auf der geteilten GPU (A9, Mess-Wiese:
                // Ring 2 statt 4, boden-nah 2,391 statt 1,814 — die nahen Kronen fehlten)
                const ziel = stell?.ring ? stell.ring : Math.min(12, st.chunkRingRadius || 4);
                const decke = st.perfTargetMs;
                // … der volle Regler nur an einer ruhenden Welt (fluss 48): läuft ihr Loop, kommt der Ort im Budget des Spielers an —
                // 1000 ms je Bild hießen dort Bilder bis 960 ms, die der Spieler sah (Schau an 4496, 7.12. 01:36)
                if (!__loopLaeuft()) st.perfTargetMs = 1000;
                // DER TAKT DES ORTS geht im Schritt der Seite (der Takt der Werkbank und sein Bild, `__werkTakt`; bis 31.10. sein eigener
                // Zwilling) — bis 30.10. schlief er 50 ms je Takt: an der Radeon (Mess-Sitzung, Ort wiese) waren 27–30 s von 40–48 s
                // Ring-Zeit dieser Schlaf (537–607 Takte × 50 ms), nicht das Streaming; die Ankunft des Spielers geht im Bild-Takt
                const takt = () => {
                    if (st._activeRingRadius < ziel) st._activeRingRadius = ziel;
                    return __werkTakt();
                };
                let takte = 0;
                try {
                    // DIE SCHAU STELLT NUR (platz3 B3d, tuer-wege.cjs `schauAnkunft`): ihr Plateau über das, was die Ankunft im Blick offen
                    // hat (`SCHAU_RUHT`), ist ihre Ankunft — der volle Ring und die Ruhe der Welt davor waren am Hang 12,3 von 27,4 s
                    if (o?.ring !== false) {
                        takte = await __gebautNach(`Messort ${o ? o.ort : `${x} ${z}`}: der Ring ${ziel}`, {
                            fertig: () => r._builtRingRadius() >= ziel,
                            takt,
                            max: 1800,
                            warum: () => `der Ring steht bei ${r._builtRingRadius()}`,
                        });
                        takte += await __weltStehtNach(takt);
                    }
                    // die Bahn der Gründung erst, wenn die Welt am Anlauf steht: der Zug legt die Wege der Stadt nach ihrem Gedächtnis
                    const k = (g && o.bahn) || [];
                    for (let i = 1; i < k.length; i++)
                        for (let s = 0, l = Math.hypot(k[i][0] - k[i - 1][0], k[i][1] - k[i - 1][1]); s <= l; s++) {
                            const x = k[i - 1][0] + ((k[i][0] - k[i - 1][0]) * s) / l, z = k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * s) / l;
                            if (!r._aufWeg(x, z, 0)) throw new Error(`Messort ${o.ort}: die Bahn verlässt die Gasse bei ${x.toFixed(1)} ${z.toFixed(1)}`);
                        }
                    // DIE STADT STEHT, BEVOR DIE POSE FRAGT (w27-ort-pose-voll): `_ortPose` bricht beim Namen, solange der Verkehr
                    // einer städtischen Siedlung nicht steht — er entsteht mit ihrer Liste, wenn der Spieler naht (`_tickBewohner`,
                    // binnen `nearM` 260 m; der Anlauf liegt 264 m vor stadt und 437 m vor stadt-voll). Der Ort tritt an den Anker
                    // seiner Gründung, bis jede städtische Siedlung im Nah-Ring ihren Verkehr trägt. Bis hier fragte der erste Gang
                    // vom Anlauf: die Pose kam ohne Spur (die Mitte des Platzes), dort weckte der Spieler die Stadt, und erst der
                    // zweite Gang sah die Spur — still
                    if (o?.ortPose) {
                        // DER ORT IST EINE FUNKTION DES PLANS, NICHT DES WACHEN STANDS (fluss 2, 4.12.: `umstellen --ort dorf` aus 1,8 km brach mit
                        // „_ortPose: keine Siedlung binnen 200 m um -1168 -652“ — die Siedlung wacht erst, wenn der Spieler naht,
                        // `_tickBewohner`): der Spieler tritt an den Anker (die Gründung oder der Ort der Spec), und der Ort wartet im
                        // Takt der Welt, bis die Siedlung dort wacht; erst dann fragt die Pose
                        const a = g ? g.anker : [x, z];
                        r.state.playerMesh.position.set(a[0], r._voxelSurfaceY(a[0], a[1]) + 1.8, a[1]);
                        const wach = () => [...(r._bewohnerSiedlungen || new Map()).values()].some((S) => !S.gemeldet && Math.hypot(S.ox - a[0], S.oz - a[1]) < 200); // prettier-ignore
                        takte += await __gebautNach(`Messort ${o.ort}: die Siedlung am Anker`, {
                            fertig: wach,
                            takt,
                            max: 1800,
                            warum: () => `keine wache Siedlung binnen 200 m um ${a.map((v) => Math.round(v)).join(" ")}`,
                        });
                        const [p, nah] = [r.state.playerMesh.position, AnazhRealm.AUTO_SETTLEMENT.nearM];
                        const schlaeft = () =>
                            [...(r._bewohnerSiedlungen || new Map()).values()].filter(
                                (S) => S.plan.staedtisch && !S.verkehr && Math.hypot(S.ox - p.x, S.oz - p.z) <= nah
                            );
                        takte += await __gebautNach(`Messort ${o.ort}: der Verkehr der Siedlung`, {
                            fertig: () => !schlaeft().length,
                            takt,
                            max: 1800,
                            warum: () => `ohne Verkehr im Nah-Ring: ${schlaeft().map((S) => S.key).join(", ")}`,
                        });
                    }
                    // DIE MENGE STEHT, BEVOR DER ORT STEHT (Koordinator 4.12. 01:50, A's Leser `_bewohnerMengeSteht`): ein Messort, dessen
                    // Bild Bewohner verlangt (`imBild.bewohner`), steht erst, wenn jede Siedlung mit Plan binnen `nearM` um seinen Anker
                    // ihre Menge trägt — Liste, Werk und Leute wie `_weltOffen` sie zählt. Gefragt im Takt der Welt, kein Schlaf, kein
                    // Sekunden-Deckel (der Deckel zählt nur Gänge, in denen weder die Welt noch eine nahe Menge Arbeit offen hat). Bis hier las stadt-voll gleich nach
                    // dem Umstellen: absicht#1, absicht#2 und generationen#1 „keine Bewohner am Messort“ (die Liste stand 150–190 s nach
                    // Loop-an, die Leute ≈ 400 s danach)
                    if (o?.imBild?.bewohner) {
                        if (typeof r._bewohnerMengeSteht !== "function") throw new Error(`Messort ${o.ort}: der Leser r._bewohnerMengeSteht fehlt`);
                        const [a, nah] = [g ? { x: g.anker[0], z: g.anker[1] } : r.state.playerMesh.position, AnazhRealm.AUTO_SETTLEMENT.nearM];
                        const nahe = () =>
                            [...(r._bewohnerSiedlungen || new Map()).values()].filter((S) => S && S.plan && Math.hypot(S.ox - a.x, S.oz - a.z) <= nah);
                        const offen = () => nahe().filter((S) => !r._bewohnerMengeSteht(S));
                        takte += await __gebautNach(`Messort ${o.ort}: die Menge der Siedlung`, {
                            fertig: () => nahe().length > 0 && !offen().length,
                            takt,
                            max: 1800,
                            // ein Gang zählt nicht, solange an einer nahen Menge gearbeitet wird (Liste im Werk, Leute in der Ankunft)
                            offen: () => offen().some((S) => S.listeWerk || S.liste),
                            warum: () => (nahe().length ? `die Menge steht nicht: ${offen().map((S) => S.key).join(", ")}` : `keine Siedlung mit Plan binnen ${nah} m`),
                        });
                    }
                    // DIE POSE AUS DEM PLAN (`ortPose`, w27-ort-pose): der Ort steht auf dem Platz seiner Siedlung und blickt auf
                    // ihren ersten freien Bau (`_ortPose`) — gerechnet hier, nie eine Zahl der Spec. IN ZWEI GÄNGEN: der Bestand der
                    // Welt um den Platz (`_blockerUmPlatz`) ist erst gebaut, wenn der Spieler dort steht — der zweite Gang
                    // fragt den Blick am Platz neu (nur noch den Blick: die Spur steht seit dem Warten oben schon im ersten, der
                    // Stand beider Gänge ist derselbe). Ohne Siedlung, Platz, Verkehr oder freien Bau bricht der Stamm beim Namen
                    for (let gang = o?.ortPose ? 2 : 1; gang--; ) {
                        // DIE POSE WARTET AUF IHREN STAND (w28-stadt-grammatik): das Gesetz der Pose sagt selbst, welcher Bruch mit dem
                        // Takt der Welt vergeht (`_ortPose` wirft ihn mit der Marke `warten`: der Verkehr steht noch nicht · an der
                        // Trasse trägt die Route keines fahrenden Wagens gerade einen Stand — in der geschlossenen Bauflucht der Stadt
                        // nicht an jedem Meter). Jeder Gang wartet bei JEDER Regel Takt um Takt genau auf diese Marke und fragt dann
                        // ohne einen Takt dazwischen; ein Bruch ohne Marke wirft sofort beim Namen, der Deckel nennt den letzten
                        // Grund. Bis hier fragte der Ort an der Trasse, sobald EIN Wagen fuhr (ein Stellvertreter): am Messort stadt
                        // brach er mit „kein Stand an der Trasse (1 Wagen in Fahrt von 9)“, 41 Takte später trug die Pose
                        if (o?.ortPose) {
                            let grund = "";
                            takte += await __gebautNach(`Messort ${o.ort}: der Stand der Pose`, {
                                fertig: () => {
                                    try {
                                        r._ortPose(g ? g.anker : [x, z], o.ortPose);
                                        return true;
                                    } catch (e) {
                                        if (!e.warten) throw e;
                                        grund = e.message;
                                        return false;
                                    }
                                },
                                takt,
                                max: 1800,
                                warum: () => grund,
                            });
                        }
                        var P = o?.ortPose && r._ortPose(g ? g.anker : [x, z], o.ortPose);
                        if (P) [x, z, r.state.yaw, r.state.pitch] = [P.x, P.z, P.gier, P.nick || 0]; // der Nick der Pose (trasse: über die Dächer der Wagen, die dem Auge entgegenfahren)
                        if (o?.anlauf || P) {
                            // DIE HÖHE DES DACHS AUS DER LESUNG DER STATION (Koordinator 4.12. 02:45; die Hand-Zahl 186 m stand unter
                            // B's neuem Turm 28 m zu tief, Träger 122,07): `dach` ist eine Zahl oder die Quelle `{ quelle: "turm", zelle }`
                            // — die Traufe des höchsten Turms des Orts, `_fernOrt(zelle).turm.dachY` (begehbar: das Flachdach), dieselbe
                            // Lesung wie mensch.stadt.vertikal S2; der Spieler tritt auf seinen Turm (turm.x/z). Fehlt sie: Bruch beim Namen
                            let dach = o.dach;
                            if (dach && typeof dach === "object") {
                                const q = dach;
                                const t = q.quelle === "turm" && q.zelle ? (await r._fernOrt(q.zelle))?.turm : null;
                                dach = t ? t.dachY : NaN;
                                if (!Number.isFinite(dach) || !Number.isFinite(t.x) || !Number.isFinite(t.z))
                                    throw new Error(`Messort ${o.ort}: das Dach der Quelle fehlt (${JSON.stringify(q)} → ${t ? `turm ${t.x}/${t.z} dachY ${t.dachY}` : "kein Turm"})`);
                                [x, z] = [t.x, t.z];
                            }
                            r.state.playerMesh.position.set(x, dach ? dach + AnazhRealm.PLAYER_FOOT_OFFSET : r._voxelSurfaceY(x, z) + 1.8, z);
                            takte += await __weltStehtNach(takt);
                            // der Träger der Kapsel (`_stepCharacter`): steht der Spieler auf dem Bau in der Höhe des Dachs? DAS DACH WARTET
                            // AUF SEINEN TRÄGER im Takt der Welt (4.12. c9120327: der Spieler fiel durch den Turm auf den Grund, Träger 116,15,
                            // ohne Struktur — die Kiste des Dachs stand noch nicht): bis sie trägt, tritt er je Takt neu auf die Höhe des Dachs;
                            // trägt sie nie, wirft der Deckel beim Namen
                            if (dach)
                                takte += await __gebautNach(`Messort ${o.ort}: das Dach bei ${dach} m`, {
                                    fertig: () => {
                                        const ja = !!r.state._kapselStruktur && Math.abs(r.state._kapselTraegerY - dach) < 0.5;
                                        if (!ja) r.state.playerMesh.position.set(x, dach + AnazhRealm.PLAYER_FOOT_OFFSET, z);
                                        return ja;
                                    },
                                    takt,
                                    max: 1800,
                                    warum: () => `kein Dach bei ${dach} m (Träger ${r.state._kapselTraegerY}, Struktur ${!!r.state._kapselStruktur})`,
                                });
                        }
                    }
                } finally {
                    st.perfTargetMs = decke;
                }
                // DAS GEHOBENE AUGE (`auge` m, same.massstab.spanne#1): der Ort steht über dem Leib — die Höhe des Verbs `steigen`
                // (`augeHoehe`, der Leser `_augeHeben` im Loop der Kamera), die Welt schwingt am gehobenen Auge ein. Steht das Auge
                // nicht auf seiner Höhe über dem Grund der Saat (`_augeAn`), bricht der Ort beim Namen
                let auge = null;
                if (o?.auge) {
                    r.state.augeHoehe = o.auge;
                    takte += await __weltStehtNach(takt);
                    const c = r.state.camera.position;
                    auge = +(c.y - r._augeAn(null, c.x, c.z, 0)).toFixed(2);
                    if (!(Math.abs(auge - o.auge) <= 0.5))
                        throw new Error(`Messort ${o.ort}: das Auge steht ${auge} m über dem Grund statt ${o.auge} m (augeHoehe ${r.state.augeHoehe})`);
                }
                // ein Dorf, das vor dem Ort losging (ein Ort ohne Dorf-Zug, der Zug lief im Boot): sein Plan schwebt — Wege und
                // Platz stehen, der Wald weicht, das Dorf wächst nie. Beim Namen (die Folge startet mit `start --ort`).
                const q = r._autoSettlementQueue;
                const dorfSchwebt =
                    o?.dorfZug === false && (q || r._autoSettlementPendingKey)
                        ? q?.plan?.slots
                            ? `Plan ${q.idx}/${q.plan.slots.length} (Zelle ${q.cellKey})`
                            : `Export ${r._autoSettlementPendingKey || "?"}`
                        : null;
                return {
                    takte,
                    steht: r._weltSteht(),
                    spieler: [x, z],
                    blick: P && [P.ziel.x, P.ziel.z],
                    chunks: r.state.voxelChunks ? r.state.voxelChunks.size : 0,
                    gier: +r.state.yaw.toFixed(4),
                    dorfZug: window.__anazhAutoSettlement !== false,
                    // was das Dorf am Ende des Umzugs noch baut (`_dorfOffen`): die lebende Welt baut es nach dem Akt weiter
                    dorfOffen: r._dorfOffen ? r._dorfOffen() : null,
                    ortTakt: window.__ortTakt,
                    dorfSchwebt,
                    // der Weg des Spielers: „gegangen“ (über den Anlauf: gegründet oder die Stadt fehlte) · „stand“ (die Stadt stand
                    // am Anker, kein Anlauf) · null (ein Ort ohne Anlauf)
                    anlauf: o?.anlauf ? (gegruendet ? "stand" : "gegangen") : null,
                    auge,
                    // die Zeit des Orts: seine Worte und was die Welt nahm (nur ein Ort mit `zeit` trägt sie) — unter `ortZeit` wie
                    // `__ortZeit`: der Schlüssel `zeit` ist das Urteil der Böe (`bild --zeit`, `zeit.rot` am Ende des Befehls), und
                    // unter ihm brach `umstellen --ort ufer` nach 869 s am Ende mit TypeError ab (25.11.)
                    ...(zeit && { ortZeit: zeit }),
                };
            },
            x,
            z,
            o || null
        );
    }

    const bild = (k) =>
        page.evaluate(async (k) => {
            // DER TOD DES RUFERS IN DER SEITE (werkbank-abbruch, 29.11.): die Epoche des Abbruchs (welt-boot `seitenAbbruch`) trifft nur
            // einen Schlaf oder Takt, der VOR ihr begann — das Bild prüft sie darum nach jeder Phase selbst und wirft beim Namen
            const e0 = globalThis.__abbruchEpoche;
            const lebt = (wo) => {
                if (globalThis.__abbruchEpoche !== e0) throw new Error(`ABGEBROCHEN: der Rufer ist fort (${wo})`);
            };
            const rend = r.state.renderer;
            const boden = (x, z, v) =>
                typeof v === "string" && v[0] === "+" ? r._voxelSurfaceY(x, z) + Number(v.slice(1)) : Number(v);
            // DAS GESICHT (`--gesicht <m>`): die Kamera steht <m> vor dem Kopf des Spielers (sein Kopf-Gelenk, 8 cm darüber
            // die Augenhöhe, seine Blick-Richtung) und blickt ihn an — die Pose kommt aus dem Leib, nie von Hand
            let gpos = null;
            if (k.gesicht != null) {
                const T = THREE;
                const pm = r.state.playerMesh;
                let kopf = null;
                pm.updateMatrixWorld(true);
                pm.traverse((o) => {
                    if (!kopf && o.name === "head") kopf = o;
                });
                if (!kopf) throw new Error("--gesicht: der Spieler trägt kein Kopf-Gelenk „head“");
                const h = kopf.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.08, 0));
                const fw = new T.Vector3(0, 0, 1).applyQuaternion(pm.getWorldQuaternion(new T.Quaternion()));
                const c = h.clone().addScaledVector(fw, Number(k.gesicht));
                gpos = [c.x, c.y, c.z, h.x, h.y, h.z];
            }
            const bundlesNeu = window.__bundlesNeu;
            // DIE ARMLÄNGE (material.K2, `--arm <m> --klasse <regex>`): der Ego-Blick des Spielers (das Rig `_loopCamera`) zielt auf
            // die Klasse IM AUSGABE-BILD — die Tiefe mit und ohne ihre Objekte trennt ihre Pixel, der Strahl des Auges geht durch das
            // nächste zur Bildmitte, die Kamera steht <m> vor dem Treffer auf ihm; zeigt der Blick keines, ist die Pose ROT beim
            // Namen. Bis mk2-mikro traf der Arm die Bildmitte (durch die Pflanzen, `_fieldRaycast`): die Kuppe des Fels im Gras lag
            // daneben, die Station maß 0 Fels-Pixel. `mitte(S, i)`: der Welt-Punkt des Tiefe-Pixels i (ohne i die Bildmitte).
            const mitte = (S, i = (S.th >> 1) * S.tw + (S.tw >> 1)) => S.punkt(i);
            if (k.arm != null) {
                if (r.state.cameraMode !== "first" || !k.klasse) throw new Error("--arm: Ego (--sicht ego) und --klasse");
                for (let i = 0; i < 30; i++) r._loopCamera(performance.now() + i * 100);
                const a = r.state.camera.position.clone();
                const tiefe = async () => (await __ausgabeAufnahme(64, 36, 1, { satz: "messung", tiefe: true }), await __spiegelDaten());
                const re = new RegExp(k.klasse),
                    aus = [],
                    S = await tiefe();
                r.state.scene.traverse((o) => o.visible === true && o.isMesh && re.test(r._taeterKlasse(o)) && aus.push(o));
                aus.forEach((o) => (o.visible = false));
                bundlesNeu();
                const O = await tiefe();
                aus.forEach((o) => (o.visible = true));
                bundlesNeu();
                const ab = (j) => ((j % S.tw) - S.tw / 2) ** 2 + (Math.floor(j / S.tw) - S.th / 2) ** 2;
                let i = -1;
                S.tiefe.forEach((z, j) => z !== O.tiefe[j] && (i < 0 || ab(j) < ab(i)) && (i = j));
                if (i < 0) throw new Error(`--arm: POSE /${k.klasse}/ steht nicht im Ausgabe-Bild des Ego-Blicks (${aus.length} Objekte)`);
                const hit = mitte(S, i);
                const c = hit.clone().addScaledVector(hit.clone().sub(a).normalize(), -Number(k.arm));
                gpos = [c.x, c.y, c.z, hit.x, hit.y, hit.z];
            }
            // DIE FOLGE (`--folge "<Rumpf>" [--seitlich 5] [--hoehe 1.4]`, netz 7.12., ausgabe-aufnahme `folgePose`): der Rumpf (wie `lies`)
            // liest das Ziel IM AKT des Bilds — { pos, richtung, blick?, leib?, name? } —, und von hier bis nach dem Schuss ruhen Wagen
            // und Tiere (`__halten` wagen · tiere, gelöst in `__folgeLoesen`): was fährt, steht im Bild, wo der Rumpf es las. Sein Leib
            // geht in die Gestalt des benannten Ziels (`__zielLeiber`): steht er nicht im Bild, ist das Bild ROT beim Namen. Bis hier las
            // ein Macher die Pose mit `lies` und schoss danach — der Büffel in Nami fuhr dazwischen 41 m weiter, das Bild stand GRÜN
            let folge = null;
            if (k.folge != null) {
                const vor = new Set(window.__gehalten || []);
                window.__folgeLoesen = () => {
                    for (const q of ["wagen", "tiere"]) if (!vor.has(q)) window.__gehalten?.delete(q);
                    window.__zielLeiber = window.__folgeLoesen = null;
                };
                // DIE FOLGE WARTET AUF IHR ZIEL und baut ihren Rumpf EINMAL (`__folgeLesen`, ausgabe-aufnahme `folgeLesen`: die CSP der
                // Seite, das Warten, das Halten von Wagen und Tieren — der Selbsttest liest sie unter derselben CSP)
                // (der Akt hält den Loop: solange die Folge wartet, läuft er — echte Bilder der Seite, gelesen wird zwischen ihnen; danach
                // ruht er wieder. Akt 1056 an Nami: die Hand-Takte rechneten im gehaltenen Loop, das Bild der Seite stand 12 024 ms)
                const f = await __folgeLesen(k.folge, r, THREE, () => __halten(["wagen", "tiere"]));
                const P = __folgePose(f, k.seitlich ?? 5, k.hoehe ?? 1.4);
                if (P.fehler) throw new Error(P.fehler);
                gpos = P.pose;
                window.__zielLeiber = f.leib ? [].concat(f.leib) : null;
                const z2 = (a) => a.map((v) => +(+v).toFixed(2));
                folge = { name: String(f.name || "folge"), pos: z2(f.pos), richtung: z2(f.richtung), pose: z2(gpos), leiber: window.__zielLeiber ? window.__zielLeiber.length : 0 }; // prettier-ignore
            }
            const px = gpos ? gpos[0] : Number(k.px),
                pz = gpos ? gpos[2] : Number(k.pz),
                lx = gpos ? gpos[3] : Number(k.lx),
                lz = gpos ? gpos[5] : Number(k.lz);
            const py = gpos ? gpos[1] : boden(px, pz, k.py),
                ly = gpos ? gpos[4] : boden(lx, lz, k.ly);
            // DIE POSE IST ENDLICH (GTX 3.12.: ein `/bild` ohne Pose stellte die Kamera auf NaN, jeder Takt warf vor dem Zeichnen, die
            // Welt fror ohne rote Zeile ein — an der EINEN Welt eines Geräts hält das jeden Macher an): der Akt fällt vor dem Griff
            if (![px, py, pz, lx, ly, lz].every((v) => Number.isFinite(v)))
                throw new Error("bild: die Pose ist nicht endlich (Ort " + [px, py, pz].join("/") + ", Ziel " + [lx, ly, lz].join("/") + ") — sechs Zahlen `px py pz lx ly lz` oder `--gesicht`/`--arm`");
            rend.setAnimationLoop(null);
            // DIE KLASSE (die Soll-Tafel): das Bild in voller Puffer-Größe — Dither und Kanten leben im Pixel des Schirms
            if (k.klasse) {
                const db = rend.getDrawingBufferSize(new THREE.Vector2());
                k.w = Math.round(db.x);
                k.h = Math.round(db.y);
            }
            // die Kamera VOR der Bühne: die Bühne setzt Tag und Nacht neu, und das Licht des Auges steht an der Kamera
            // (`_dayNightApplyAugenLicht`, seine Stärke aus dem Himmel am Auge) — danach gesetzt, stand es an der Kamera des
            // letzten Schusses (das Auge in der Höhle schwarz, Helligkeit 0, das Licht lag draußen unter dem Himmel)
            const cam = r.state.camera,
                fov0 = cam.fov; // `--fov v`: das Blickfeld (vertikal) dieses Schusses, danach wieder das des Spiels
            if (k.fov) (cam.fov = Number(k.fov)), cam.updateProjectionMatrix();
            // DIE SONDE NIMMT DIE FREIE SICHT DES SPIELS (erleben.bild.kamera S1, `setCameraMode("frei")`): in ihr ist die Kamera das
            // Auge, kein Rig setzt sie je Takt auf den Kopf des Spielers zurück — der Haus-Cull und jede Stufen-Wahl messen von der
            // Pose, die das Bild zeichnet. Bis hier stellte die Sonde die Kamera hinter den Rücken des Rigs: der Cull (er läuft nach
            // dem Rig) bestellte für den Kegel des Spielers (Markt von Lusi, 846 64 470 → 800 57 430: 32 Häuser im Bild diesseits
            // 150 m als Kiste der Ferne, in der freien Sicht 0). Nach dem Schuss wieder die Sicht des Spiels (`__bildSichtZurueck`).
            window.__bildSichtZurueck = () => {
                const v = window.__bildSicht;
                window.__bildSicht = null;
                if (v && r.state.cameraMode === "frei") r.setCameraMode(v);
            };
            if (r.state.cameraMode !== "frei") (window.__bildSicht = r.state.cameraMode), r.setCameraMode("frei");
            cam.position.set(px, py, pz);
            cam.lookAt(lx, ly, lz + 1e-4);
            cam.updateMatrixWorld(true);
            // `--uhr u` (0..1, 0,5 = Mittag): die Bühne mit Sonne und Sommer zu dieser Stunde — die Uhr ist ihr Wort (`__buehne`
            // liest `k.uhr`, dieselbe EINE Uhr wie die Licht-Bilanz der Zelle; bis w4-himmel-uhr stand die Welt erst auf Mittag, dann
            // sprang der Uhr-Schreiber); Himmel und Umgebung springen mit ihr, die Leuchtquellen folgen ihr (der Pool zu seinem
            // Fixpunkt in der Bühne)
            __buehne(k);
            if (r.state.playerMesh) r.state.playerMesh.visible = !!k.spieler;
            // DAS ZIEL des Bilds ist der Blick-Punkt: die Aufnahme prüft, ob es im Bild und frei ist, und die Blick-Wahl
            // sucht bis zu `wahl` Posen um den Ort (Standard drei Runden, 42; `--wahl 0` schießt nur die genannte Pose).
            // Das Ziel einer Pose aus dem Leib (`--gesicht`, `--arm`) ist der Kopf oder die Fläche auf Armlänge, kein Werk hinter
            // einer Kuppe: sein Fuß (ausgabe-aufnahme `punkte`, ein Ziel 0,6–40 m über dem Boden) liegt unter dem Bild — 0,7 m vor
            // dem Gesicht 1,4 m tiefer, haar.K2#1 „Ziel Blickziel nicht im Bild (ndc [0,0])“ auf beiden Geräten —, `fuss: false`
            // `k.fuss === false` (die Zellen am Spawn): das Ziel ist der Anker des Blicks im Ring, kein Werk — sein Fuß ist kein Beweis
            // (die Folge ist ein BENANNTES Ziel: ohne Gestalt an ihm ROT, nie der Blickpunkt als Szene; ihre Pose wählt keine Blick-Wahl um)
            // EIN LEBEWESEN ALS ZIEL (werk 33, `tier <art>` · `leib <name>`): die Blick-Wahl hält das Auge in seiner Höhe (`wahlReihe` leben),
            // und „im Bild“ heißt danach: es deckt Pixel der Maske (`__sichtung`, scripts/lib/lebewesen.cjs) — `--arten` nennt sie ohne Ziel
            const leben = !!k.ziel && /^\s*(?:[^:]+:)?\s*(tier|leib)\s+\S/i.test(String(k.ziel));
            const ziel = { x: lx, y: ly, z: lz, name: k.ziel || (folge ? folge.name : "Blickziel"), benannt: !!k.ziel || !!folge, punkte: k.punkte, fuss: gpos ? false : k.fuss !== "false" && k.fuss, ...(leben && { leben: true }), ...(Array.isArray(k.ohne) && k.ohne.length && { ohne: k.ohne }) }; // prettier-ignore
            const wahl = k.wahl != null ? Number(k.wahl) : folge ? 0 : 42;
            // DAS TIER STEHT (w28-linse-wahr, C): zwischen Wahl und Schuss hält der Halter die Tiere an ihrem Ort (`__halten` tiere, x/z) —
            // bis hier ging das Tier am Ziel fort, ehe der Schuss fiel (nah/tier-wiese, -genesis, -stadt, -dorf: GRÜN ohne Tier)
            const hielt = !!window.__gehalten?.has("tiere");
            __halten(["tiere"]);
            // DIE WAHL VOR DEM EINEN SCHUSS (w18-abnahme-sicht-3): die Blick-Wahl stellt die Kamera (sie urteilt ihre Pose in deren Welt), der
            // Schuss steht dort und trägt ihr Ergebnis. Bis dahin lief die Wahl in einem ersten ganzen Schuss, dessen Bild der zweite
            // verwarf (zweimal Erst-Zeichnung, Rückstrahl, 33 Bilder und Abnahme). Ohne Wahl (`--wahl 0`) wartet der Schuss, bis die Welt
            // an der Pose steht (`__weltStehtWarten`), und jeder Schuss beginnt seine Geschichte neu
            if (wahl > 0 && window.__buehneUhr) await __weltStehtWarten();
            lebt("die Welt stand");
            // DAS BILD ZEIGT, WAS DER SPIELER SIEHT (erleben.bild.kamera S1, „Schärfe wie im Spiel“): das Bild des Blicks — ohne
            // Klassen-Teilung (`--klasse`) und ohne Zeit-Paare (`--zeit`), die die Szene wie eine Station messen — zeichnet in der Skala
            // des Spiels an diesem Gerät: der Halter der Skala (`__halten` skala, w28-bild-preis: der Inhalt einer Station urteilt nie das
            // Gerät) steht für diesen Akt offen (`__offen`), wie im Preis-Lauf. Bis hier zeichnete jedes Bild der Macher in SZENE_SKALA
            // 0,75 statt in der des Spiels — das Gesetz des Standbilds nannte jedes unscharf (Daetert 5.12.: 11 von 11)
            const skalaOffen = !k.klasse && k.zeit == null && !(window.__offen ||= new Set()).has("skala") && !!window.__offen.add("skala");
            let auf;
            try {
                window.__wahlMaske = null;
                const gewaehlt = wahl > 0 ? await __blickWahl({ ziel, wahl }) : null;
                lebt("die Blick-Wahl");
                try {
                    if (r.state.fernRing) r._tickFeldPass(r.state.fernRing);
                } catch {}
                // das ROTE Bild kommt zurück (`rotBild`: die Werkbank legt es als `*-rot.png` ab und meldet ROT), das Bild aus Bewegung
                // wartet auf keine stehende Welt (`bewegt`)
                auf = await __ausgabeAufnahme(k.w, k.h, 1, { ziel, wahl: gewaehlt, rotBild: true, bewegt: !!k.bewegt });
                lebt("die Aufnahme");
                // DIE MASKE AM BILD (werk 33): an der Pose des Schusses, die Tiere noch gehalten — das Ziel deckt Pixel, sonst ROT beim
                // Namen; je Bild die Arten mit ihren Pixeln (leben.tiere.arten#1). Fehlt der Griff in der Seite, steht es ROT, nie still
                if (leben || k.arten) {
                    if (typeof window.__sichtung !== "function") throw new Error("bild: die Seite trägt die Sichtung nicht (`__sichtung`, scripts/lib/lebewesen.cjs LEBEWESEN_INSTALL) — die Tür richtet sie beim nächsten Akt ein"); // prettier-ignore
                    // die Wahl sah die Maske an genau dieser Pose schon (`__wahlMaske`, die Tiere gehalten) — sonst die Sichtung hier
                    const W0 = window.__wahlMaske;
                    window.__wahlMaske = null;
                    const da = leben && W0 && W0.kamera.every((v, i) => Math.abs(v - r.state.camera.position.getComponent(i)) < 1e-3);
                    window.__sichtungAbnahme(auf.abnahme, da ? W0.maske : await window.__sichtung(r, leben ? k.ziel : null, [lx, lz]));
                    lebt("die Maske");
                }
                // DAS SPIELBILD AN DER POSE (erleben.bild.kamera S1, „Licht wie im Spiel“): nahm das Gesetz den Schuss als Standbild
                // (`_standbildTuer`), zeichnet die Welt EIN Bild wie im Loop an derselben Pose auf die Leinwand — dort bucht es und misst
                // sein Licht. Bis hier stellte `__bildSichtZurueck` (unten) die Sicht des Spielers zurück, ehe ein Spielbild an der Pose
                // fiel: das Licht-Maß blieb offen (Daetert 5.12.: 11 von 11)
                if (r._standbildTuer) window.__loopBild();
            } finally {
                if (!hielt) window.__gehalten.delete("tiere");
                if (skalaOffen) window.__offen.delete("skala");
            }
            // Die Welt RUHT zwischen den Befehlen (nur `umstellen` tickt): im Leerlauf fraß der Loop unter
            // swiftshader ~3 Kerne und verfälschte jede andere Messung.
            // die Tiefe und Kamera des Schusses (A13, die Achse der Spiegel-Treue), ehe ein weiterer Schuss sie überschreibt
            const spiegel = (window.__letzteSpiegel = k.klasse ? auf.tiefe : null);
            const u8 = auf.u8,
                W = k.w,
                H = k.h;
            // DIE KLASSEN IM BILD (scripts/lib/abnahme-urteil.cjs): an derselben Pose unter der EINEN Uhr G, G2 (das
            // Rauschen) und je Teil-Klasse (`_taeterKlasse`) O ohne sie; jedes Pixel höchstens EINER Klasse, die Maße aus dem Bild. `k.abstand`: je 2×2-Block der Teilung der Strahl der Block-Mitte bis zum gezeichneten Boden
            // (`_bodenSichtAt`), gezählt je Klasse in Abstands-Bändern, dazu cos θ des Blicks je Band. Solange Objekte verborgen
            // sind, ruhen die Schreiber im Render-Pfad: die Nah-Wiese (ihr Takt setzt je Kachel `visible`) und der Blick des Bilds
            // (`_ruheImBild`: die Plätze des Tier-Satzes setzen über `_instanzZahl` ihr `visible`, ein geweckter Leib sein Feld —
            // tiere.K1 Herde am Hang: der Hirsch im Satz zeichnete in G und O und fehlte der Maske); jedes Bündel nimmt neu auf,
            // danach steht alles wie vorher.
            let klasse = null;
            if (k.klasse) {
                const re = new RegExp(k.klasse);
                const zeichnet = (o) =>
                    o.visible === true && !!o.geometry && (o.isMesh || o.isLine || o.isPoints || o.isSprite);
                // DER KOPF IN STOFFEN (die Kopf-Klasse des Stamms, `_kopfKlasse`): jeder Leib eines Menschen — der Spieler, jeder
                // Bewohner — teilt sich in `<leib>:kopf/<Stoff>` und `<leib>:leib/<Stoff>`; wählt der Ausdruck den Leib selbst
                // (`^spieler$`), ist er EINE Klasse, sonst zeigt die Teilung jeden Stoff des Kopfs für sich (`^bewohner:kopf/`).
                // Bis w4-bewohner-wache teilte die Werkbank selbst, nur den Spieler und nur unter `--gesicht`
                const teilName = (o) => {
                    const [grob, fein] = r._kopfKlasse(o);
                    return re.test(grob) ? grob : fein;
                };
                const teile = new Map();
                const nimm = (kl, o) => teile.set(kl, [...(teile.get(kl) || []), o]);
                // DER BAU-SATZ IN BEREICHEN (`_bauSatzArt` · `_tickBauSatz`): ein Bau-Satz zeichnet die Instanz-Gruppen
                // vieler Exemplare als EIN Mesh — die Teilung führt jeden Bereich beim Namen seiner Gruppe (`_taeterGruppe`:
                // Exemplar und Stufe, f:drachentor:L1), nie den Satz. Ein Bereich verbirgt sich, indem er den Satz verlässt
                // (`_chunkSatzAus`), und kehrt über den EINEN Weg zurück (`_bauSatzMarke` → `_tickBauSatz`); ein Nur-Wurf-Satz
                // zeichnet nie ins Bild und bleibt, wie er ist.
                const bauSaetze = new Map();
                for (const [art, s] of r.state.chunkSaetze || [])
                    if (s.mesh?.userData?.bauSatz && !s.spec.nurWurf)
                        bauSaetze.set(s.mesh, { art, s });
                // DIE KARTE IN ARTEN (w4-laub-karte): der EINE Karten-Atlas zeichnet jede Art aus EINER Gruppe
                // (`IMPOSTOR_ATLAS_GRUPPE`) — die Teilung führt jede Art beim Namen ihrer Zelle (`_instanzKlasse`: `fimp:<art>:L2`,
                // die Schicht der Instanz in aKarte.x), nie die Gruppe: das Urteil der schlechtesten Teil-Klasse sieht die Art, ein Mittel über
                // den Atlas verbarg sie. Eine Art verbirgt sich, indem ihre Instanzen für den Schuss unter die Welt ziehen (die
                // Matrix, gemerkt an der Slot-Marke `slotRef` — die Wahl je Pass ordnet die Slots um), und kehrt danach an ihre
                // Marke zurück.
                const kg = r.state.archInstanceGroups?.get(r.constructor.IMPOSTOR_ATLAS_GRUPPE),
                    arten = new Map();
                if (kg?.mesh?.geometry.attributes.aKarte) {
                    const art = new Map([...r._kartenAtlas.zellen.values()].map((z) => [z.idx, r.constructor._instanzKlasse(z.key)]));
                    for (let i = 0; i < kg.liveCount; i++) {
                        const kl = art.get(Math.round(kg.mesh.geometry.attributes.aKarte.array[i * 4]));
                        arten.set(kl, [...(arten.get(kl) || []), kg.slotRef[i]]);
                    }
                }
                r.state.scene.traverse((o) => {
                    if (!zeichnet(o)) return;
                    const bs = bauSaetze.get(o);
                    if (bs) {
                        // ruft die Klasse den Satz beim Namen (`^formationenSatz$`, material.K2), sind seine Bereiche EINE Klasse
                        for (const key of bs.s.bloecke.keys()) {
                            const kl = re.test(o.name) ? o.name : r._taeterGruppe(key);
                            if (re.test(kl)) nimm(kl, { bereich: true, art: bs.art, key, mesh: o });
                        }
                        return;
                    }
                    if (o === kg?.mesh && arten.size) return arten.forEach((refs, kl) => re.test(kl) && nimm(kl, { refs, mesh: o, y: [] }));
                    const kl = teilName(o);
                    if (re.test(kl)) nimm(kl, o);
                });
                if (!teile.size)
                    throw new Error(
                        `Klasse /${k.klasse}/: kein gezeichnetes Objekt in der Szene — die Soll-Messung braucht ihr Exemplar`
                    );
                const namen = [...teile.keys()].sort();
                if (namen.length > 250) throw new Error(`Klasse /${k.klasse}/: ${namen.length} Teil-Klassen (höchstens 250)`);
                const alle = [].concat(...teile.values());
                // der Wurf eines Bereichs ist der seines Satzes: der Satz wirft für die Messung nicht
                const wurf = new Map(alle.map((o) => (o.bereich || o.refs ? o.mesh : o)).map((o) => [o, o.castShadow]));
                // die Instanzen einer Karten-Art: unter die Welt (y −10⁷) und zurück auf ihre Höhe, am Slot ihrer Marke
                const zieht = (o, weg) => {
                    const a = o.mesh.instanceMatrix.array;
                    o.refs.forEach((f, j) => {
                        const i = f.slot * 16 + 13;
                        if (weg) o.y[j] = a[i];
                        a[i] = weg ? -1e7 : o.y[j];
                    });
                    o.mesh.instanceMatrix.needsUpdate = true;
                    r._archMeshBundleTouch(o.mesh);
                };
                // DIE VERBORGENE BLEIBT VERBORGEN (abnahme-urteil `verborgenHalten`): der Takt jedes Bilds stempelt die Zahl der
                // Senken (die Nah-Streu `_nahStreuBestand` → `_instanzZahl`, visible = n > 0) — ohne die Wache zeigte er die
                // verborgene Klasse wieder, ihr Fehlen änderte keine Tiefe (luftwasser.K4#1, Radeon 105c9bd3: 96 Blumen gezeichnet,
                // Blüten-Pixel 0 an jedem Ort)
                const verborgen = new Set();
                const verbirg = (o) =>
                    o.bereich ? r._chunkSatzAus(o.art, o.key) : o.refs ? zieht(o, true) : (verborgen.add(o), (o.visible = false));
                const zeig = (o) =>
                    o.bereich ? r._bauSatzMarke(o.key, o.art) : o.refs ? zieht(o, false) : (verborgen.delete(o), (o.visible = true));
                const ruhen = ["_tickNahWiese", "_ruheImBild"].map((m) => [m, Object.hasOwn(r, m), r[m]]);
                for (const [m] of ruhen) r[m] = () => 0;
                const verborgenLassen = __verborgenHalten(r.constructor, verborgen);
                // verbirgt der Schuss die Strähnen des Spielers, ist sein Kopf kahl: die Kappe gehört zum Haar (`_kopfKahl`, haar.K2)
                const schuss = async (aus) => {
                    for (const o of aus) verbirg(o);
                    r._kopfKahl(aus);
                    bundlesNeu();
                    try {
                        return (await __ausgabeAufnahme(W, H, 1, { satz: "messung", rueckstrahl: aus.length ? "halten" : null })).u8; // ohne Teil steht das Licht von unten wie in G
                    } finally {
                        for (const o of aus) zeig(o);
                        r._kopfKahl([]);
                        r._tickBauSatz(Infinity);
                        bundlesNeu();
                    }
                };
                // DIE KENNUNG DER KLASSE (w28-kante-mass, abnahme-urteil `kennTeilung`): je Schuss ohne Teil `KENN_N` Bilder der Tiefe des
                // Szenen-Passes ab dem Neubeginn der Folge (`__ausgabeAufnahme` tiefe: dieselbe TRAA-Folge und Dither-Phase wie das
                // Bild, ohne Farbe und Geschichte; `__spiegelDaten` je Bild). Ein gemessener Stoff, der keine Tiefe schreibt (der Film
                // der Membran), schreibt sie für diese Bilder — sonst trüge er keine Kennung —, danach steht jeder Stoff wie vorher.
                // `auge`: die Spur des Auges (`gesichtMasse` spur) liest die WIRKUNG seines Fehlens im Bild, nur für sie ein Farb-Schuss.
                const KENN_N = 8;
                const auge = (n) => /:kopf\/auge$/.test(n);
                const ohneTiefe = new Set(
                    [...wurf.keys()].flatMap((o) => [].concat(o.material || [])).filter((s) => s && s.depthWrite === false)
                );
                const tiefen = async (aus) => {
                    for (const s of ohneTiefe) ((s.depthWrite = true), (s.needsUpdate = true));
                    for (const o of aus) verbirg(o);
                    r._kopfKahl(aus);
                    bundlesNeu();
                    try {
                        await __ausgabeAufnahme(64, 36, 1, { satz: "messung", tiefe: true });
                        for (const D = []; ; window.__loopBild()) {
                            const S = await __spiegelDaten();
                            D.push(S.tiefe);
                            if (D.length >= KENN_N) return { D, tw: S.tw, th: S.th };
                        }
                    } finally {
                        for (const o of aus) zeig(o);
                        r._kopfKahl([]);
                        r._tickBauSatz(Infinity);
                        for (const s of ohneTiefe) ((s.depthWrite = false), (s.needsUpdate = true));
                        bundlesNeu();
                    }
                };
                // DIE KARTE OHNE IHRE RINDE (w28-karte-stamm, für abnahme-urteil `rindeAus`): die Zellen des Atlas, die im Bild
                // Instanzen tragen, backen einmal OHNE ihre Texel unter dem Kronen-Fuß — die Wahl der Ablage (`KARTE_RECHNER_WGSL`
                // bc1) hält für diesen Gang zusätzlich die Zeile des Texels gegen `saum.fuss` seines Rings, derselbe Fuß, an dem
                // das Gesetz Band und Stamm trennt —, ein Schuss; dann backen sie wieder ganz, ein Schuss. Der Satz der Programme
                // ohne Rinde bleibt je Sitzung stehen (ein Bau), der Satz der Welt kehrt unberührt zurück. Trägt die Ablage die
                // Zeile der Wahl nicht mehr, bricht die Messung laut — nie zählt die Rinde still wieder als Laub.
                const karteRinde = async (fn) => {
                    const A = r.constructor,
                        text = A.KARTE_RECHNER_WGSL,
                        WAHL = "let o = kk > 0.0 && (kk > gr || (kk == gr && (y - gf.y) * gf.z + (x - gf.x) < gj));";
                    if (typeof text !== "string" || text.split(WAHL).length !== 2)
                        throw new Error("die Rinde der Karte: die Ablage (KARTE_RECHNER_WGSL bc1) trägt die Zeile ihrer Wahl nicht");
                    const at = r._kartenAtlas,
                        schicht = kg.mesh.geometry.attributes.aKarte.array,
                        imBild = new Set(Array.from({ length: kg.liveCount }, (_, i) => Math.round(schicht[i * 4])));
                    const backe = async (wgsl, satz) => {
                        A.KARTE_RECHNER_WGSL = wgsl;
                        r._karteRechnerSatz = satz;
                        const q = r._impostorBakeQueue || (r._impostorBakeQueue = []);
                        for (const z of at.zellen.values()) {
                            if (!z || !z.gebacken || z.gescheitert || !imBild.has(z.idx)) continue;
                            z._weltNeu = true;
                            if (!q.includes(z.key)) q.push(z.key);
                        }
                        // der EINE Deckel (welt-boot `deckel`): solange die Schlange der Karten trägt, hat die Welt offen
                        // (`_weltOffen().karten`) — er wirft beim Namen, wenn sie hängt, nie an der Wanduhr
                        for (const weiter = __deckel("die Karte der Laub-Linse backt (ohne Rinde und wieder ganz)", 120); q.length && weiter(); ) {
                            r._tickImpostorBake();
                            await sleep(25);
                        }
                    };
                    // DIE PLATTE BLEIBT UNBERÜHRT: ein Bake reicht seine Bytes auf die Platte der Schale, solange die Zelle ihren
                    // Liefer-Schein trägt (`z._liefer`, `_karteAblage`) — die Karte ohne Rinde läge dort unter dem Gesetz-SHA der
                    // ganzen. Für beide Gänge ruht der Schein jeder Zelle und kehrt danach zurück.
                    const welt = r._karteRechnerSatz,
                        scheine = new Map([...at.zellen.values()].filter(Boolean).map((z) => [z, z._liefer]));
                    let ohne;
                    try {
                        for (const z of scheine.keys()) z._liefer = null;
                        await backe(
                            text.replace(WAHL, WAHL.slice(0, -1) + " && (f32(y - gf.y) + 0.5) * f32(1u << p.k) <= saum.fuss[gv0 / jeRing()];"),
                            window.__karteSatzOhneRinde
                        );
                        window.__karteSatzOhneRinde = r._karteRechnerSatz;
                        ohne = await fn();
                    } finally {
                        try {
                            await backe(text, welt);
                        } finally {
                            for (const [z, schein] of scheine) z._liefer = schein;
                        }
                    }
                    return { ohne, voll: await fn() };
                };
                try {
                    for (const o of wurf.keys()) o.castShadow = false;
                    const G = await schuss([]);
                    const G2 = await schuss([]);
                    const Os = [];
                    for (const n of namen) Os.push(auge(n) ? await schuss(teile.get(n)) : null);
                    const tK = performance.now();
                    const KG = await tiefen([]);
                    const Z = [];
                    for (const n of namen) Z.push(__kennZaehl(KG.D, (await tiefen(teile.get(n))).D));
                    // die Kennung beim Namen: Bilder, Skala der Tiefe, Zeit, und wie viele Tiefe-Pixel von G zwischen dem ersten und
                    // dem letzten Bild wechseln (die Blende dithert: 0 hieße, die Bilder stünden still und die Deckung wäre EIN Bild)
                    const kenn = { n: KENN_N, tw: KG.tw, th: KG.th, ms: Math.round(performance.now() - tK), wechsel: 0 };
                    for (let s = 0, a = KG.D[0], b = KG.D[KENN_N - 1]; s < a.length; s++) kenn.wechsel += a[s] !== b[s];
                    // DAS BILD OHNE FILM (D8, K5 milchweiss): misst die Tafel die Membran, zeichnet derselbe Schuss sie noch einmal
                    // mit ihrem Ziel allein (`__membranOhneFilm`) — Milch ist, was der Film dem Ziel hinzufügt, nie ein blasses Ziel
                    let ohneFilm = null;
                    if (teile.has("portal-membran")) {
                        __membranOhneFilm(true);
                        try {
                            ohneFilm = await schuss([]);
                        } finally {
                            __membranOhneFilm(false);
                        }
                    }
                    const schwelle = 18;
                    const rauschen = __bildRauschen(G, G2, W, H, schwelle);
                    const { teil, misch, gemischt } = __kennTeilung(Z, KENN_N, KG.tw, KG.th, W, H);
                    // DIE RINDE DER KARTE IST KEIN LAUB (w28-karte-stamm, abnahme-urteil `rindeAus`): trägt die Teilung Arten des
                    // Karten-Atlas, verlässt jedes Pixel, das die Karte ohne Rinde von der ganzen trennt, seine Klasse — es ist Außen
                    // wie das Holz der Netz-Stufen (bis hier las der gerade Stamm der Karte als Laub-Kante). `rinde` nennt je Art die
                    // Zahl und `treu`, wie weit der Schuss nach dem Gang von G abweicht (die Karte steht wieder wie vorher). Wer nur
                    // Pixel zählt (`nurPixel`), zählt die Karte samt Stamm: kein Bake-Gang je Schuss.
                    const kartenTeil = namen.map((n) => teile.get(n).some((o) => o.refs));
                    let rinde = null;
                    if (!k.nurPixel && kartenTeil.some(Boolean)) {
                        const paar = await karteRinde(() => tiefen([]));
                        const zahl = __rindeAus(teil, __kennZaehl(paar.voll.D, paar.ohne.D), KENN_N, KG.tw, KG.th, W, H, kartenTeil);
                        let anders = 0;
                        for (let s = 0, a = paar.voll.D[0], b = KG.D[0]; s < a.length; s++) anders += a[s] !== b[s];
                        rinde = {
                            pixel: Object.fromEntries(namen.map((n, j) => [n, zahl[j]]).filter((_e, j) => kartenTeil[j])),
                            treu: +(anders / KG.D[0].length).toFixed(6), // der Anteil der Tiefe, die nach dem Bake-Gang anders steht als in G
                        };
                    }
                    // die Teilung des Schusses für ein folgendes `eval` (der Pulk der Herde, tiere.K1): je Pixel 1 + Index in `namen`
                    window.__letzteTeilung = { teil, namen, W, H };
                    const klassen = {};
                    // das Außen der Silhouette (`klassenMasse` kante): kein gemessener Teil — Himmel, Boden, Holz
                    const aussen = new Uint8Array(W * H);
                    for (let p = 0; p < W * H; p++) aussen[p] = teil[p] === 0 ? 1 : 0;
                    // DIE TREUE ZUM ZIEL (D8, abnahme-urteil `zielTreue`): je Pixel der Membran-Klasse der Strahl der Kamera auf die Ebene
                    // jeder wachen Membran, von dort die Stellvertreter-Kugel (`MEMBRAN_GESETZ.film.kugel`) → das Ziel-Panorama
                    // (`r._torZielDaten(rec)`). r = Spearman zwischen der Luma des Bilds und der des Ziels
                    // — rang-treu über Belichtung, Tonkurve und sRGB. Die Welle (≤ Amplitude) und die Brechung des Films sind nicht gerechnet.
                    const zielTreue = (m) => {
                        const T = THREE;
                        const cam = r.state.camera;
                        cam.updateMatrixWorld(true);
                        const recs = [];
                        for (const rec of r._portalMembranes ? r._portalMembranes.values() : []) {
                            if (!rec.mesh || !rec.mesh.visible || !rec.mesh.parent) continue;
                            const Z = r._torZielDaten(rec);
                            if (!Z)
                                return { r: null, pixel: 0, grund: `die Membran ${rec.entry.type} hält kein Ziel-Panorama` };
                            const film = rec.tor.gesetz.film;
                            if (!film || !(film.kugel > 0)) return { r: null, pixel: 0, grund: "MEMBRAN_GESETZ ohne film.kugel" };
                            rec.mesh.updateMatrixWorld(true);
                            recs.push({ Z, inv: rec.mesh.matrixWorld.clone().invert(), mu: rec.tor.mu, R: rec.tor.mu.height * film.kugel });
                        }
                        const o = new T.Vector3(),
                            q = new T.Vector3(),
                            ol = new T.Vector3(),
                            dl = new T.Vector3();
                        const bild = [],
                            ziel = [];
                        for (let y = 0; y < H; y++)
                            for (let x = 0; x < W; x++) {
                                const p = y * W + x;
                                if (m[p] !== 1) continue;
                                o.setFromMatrixPosition(cam.matrixWorld);
                                q.set(((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2, 0.5).unproject(cam).sub(o).normalize().add(o);
                                let best = null;
                                for (const R of recs) {
                                    ol.copy(o).applyMatrix4(R.inv);
                                    dl.copy(q).applyMatrix4(R.inv).sub(ol);
                                    if (Math.abs(dl.z) < 1e-9) continue;
                                    const t = -ol.z / dl.z;
                                    if (t <= 0 || (best && t >= best.t)) continue;
                                    const hx = ol.x + dl.x * t,
                                        hy = ol.y + dl.y * t;
                                    const mu = R.mu;
                                    const u = (hx - mu.left) / mu.spanW;
                                    if (!(u >= 0 && u <= 1) || hy < mu.baseY) continue;
                                    const fi = u * (mu.profil.length - 1),
                                        i0 = Math.floor(fi),
                                        i1 = Math.min(mu.profil.length - 1, i0 + 1);
                                    const top = mu.baseY + (mu.profil[i0] + (mu.profil[i1] - mu.profil[i0]) * (fi - i0)) * mu.height;
                                    if (hy > top) continue;
                                    best = { t, R, hx, hy, d: dl.clone().normalize() };
                                }
                                if (!best) continue;
                                const { R, d } = best;
                                const ox = best.hx,
                                    oy = best.hy - R.mu.centerY;
                                const bq = ox * d.x + oy * d.y,
                                    cq = ox * ox + oy * oy - R.R * R.R;
                                const tq = -bq + Math.sqrt(Math.max(bq * bq - cq, 0));
                                const vx = ox + d.x * tq,
                                    vy = oy + d.y * tq,
                                    vz = d.z * tq;
                                const vl = Math.hypot(vx, vy, vz) || 1;
                                const uu = Math.atan2(vz / vl, vx / vl) / (2 * Math.PI) + 0.5;
                                const vv = Math.asin(Math.max(-1, Math.min(1, vy / vl))) / Math.PI + 0.5;
                                const Z = R.Z;
                                const zx = Math.min(Z.w - 1, Math.max(0, Math.floor(uu * Z.w))),
                                    zy = Math.min(Z.h - 1, Math.max(0, Math.floor(vv * Z.h)));
                                const zi = (zy * Z.w + zx) * 4;
                                ziel.push(luma709(Z.daten, zi));
                                bild.push(luma709(u8, p * 4));
                            }
                        const P = bild.length;
                        if (P < 50) return { r: null, pixel: P, grund: "kein Pixel der Klasse trifft eine Apertur" };
                        const raenge = (a) => {
                            const idx = a.map((_v, i) => i).sort((i, j) => a[i] - a[j]);
                            const rg = new Float64Array(a.length);
                            for (let k = 0; k < idx.length; ) {
                                let e = k;
                                while (e + 1 < idx.length && a[idx[e + 1]] === a[idx[k]]) e++;
                                for (let z = k; z <= e; z++) rg[idx[z]] = (k + e) / 2;
                                k = e + 1;
                            }
                            return rg;
                        };
                        const ra = raenge(bild),
                            rb = raenge(ziel);
                        const mittel = (P - 1) / 2;
                        let sab = 0,
                            saa = 0,
                            sbb = 0;
                        for (let i = 0; i < P; i++) {
                            sab += (ra[i] - mittel) * (rb[i] - mittel);
                            saa += (ra[i] - mittel) ** 2;
                            sbb += (rb[i] - mittel) ** 2;
                        }
                        if (!(saa > 0 && sbb > 0)) return { r: null, pixel: P, grund: "Bild oder Ziel ohne Struktur in der Öffnung" };
                        return { r: +(sab / Math.sqrt(saa * sbb)).toFixed(3), pixel: P, grund: null };
                    };
                    // DIE MASSE, DIE DAS URTEIL LIEST (w4-proben-tempo2, 31.10.): `nurPixel` zählt je Klasse nur ihre Pixel — ein
                    // Aufrufer, der nur sie liest (das Jahr der Vegetation, die Wiese, die Herde am Hang), trug je Schuss die ganzen Maße
                    // (Zweiton, Milch, Kante, Spiegel, Mikro; Radeon 2134b209 1,1–3,6 s je Schuss, an den Kronen 4,7 von 20,5 s). Die Pixel
                    // zählt der Gang, der die Maske legt (w4-stationen-schnell-a: ein `filter(Boolean)` je Klasse dahinter trug vier Klassen
                    // der Wiese 145 ms je Schuss auf 1920 × 1080)
                    namen.forEach((n, j) => {
                        const m = new Uint8Array(W * H);
                        let px = 0;
                        for (let p = 0; p < W * H; p++) px += m[p] = teil[p] === j + 1 ? 1 : 0;
                        const mb = /^portal-membran$/.test(n);
                        const ms = k.nurPixel ? { pixel: px } : __klassenMasse(u8, m, W, H, aussen, mb ? ohneFilm : null, spiegel);
                        if (mb && ms.pixel) ms.ziel = zielTreue(m);
                        if (ms.pixel) klassen[n] = Object.assign({ objekte: teile.get(n).length }, ms);
                    });
                    // DIE FARBE JE KLASSE (der Inhalt des Orts, `inhaltUrteil`): das Mittel ihrer Pixel in linearem Licht
                    if (k.inhalt) {
                        const s = namen.map(() => [0, 0, 0]);
                        for (let p = 0, i = 0; p < W * H; p++, i += 4)
                            if (teil[p]) for (let c = 0; c < 3; c++) s[teil[p] - 1][c] += srgbLin(u8[i + c]);
                        namen.forEach((n, j) => klassen[n] && (klassen[n].farbe = s[j].map((x) => +(x / klassen[n].pixel).toFixed(5))));
                    }
                    // DIE PROBEN DES GESICHTS: je Vertex des Kopfs sein Zug (Iris am Gelenk, auf der
                    // Kopf-Haut der Ton seiner Ecke, `aTon` — koerper `menschTon`: Haut, Lippe, Höhle, Haar-Kappe), projiziert auf den
                    // Schirm; `K.gesichtMasse` (koerper-core) liest das BILD dort, wo die Teilung den Teil des Vertex zeigt. Die Töne
                    // kommen aus dem Leib selbst, nie von Hand — bis mensch.K4 aus der Farbe der Ecke, die die Verdeckung der Haut dunkelt.
                    // Die Maße gehören der Klasse, die die Kopf-Haut eines Leibs wählt (mensch-kopf `^spieler:kopf/`, `^bewohner:kopf/`);
                    // wählt sie sie nicht (haar `^spieler:kopf/hair$`), misst sie kein Gesicht — bis dahin warf jeder Haar-Schuss „keine
                    // Kopf-Haut am Gelenk head“ (haar.K2#1 third, beide Geräte). DAS GESICHT IST EINES: das des sichtbaren gewählten
                    // Leibs, der der Kamera am nächsten steht (`_leibWurzel`, `_menschLeib`: der Spieler oder ein Bewohner — vor
                    // der Wache steht um 7,2 Uhr die zweite daneben; ein Bewohner außerhalb der Nah-Wahl trägt sichtbare Teile unter
                    // seiner verborgenen Wurzel, am Start-Dorf 77 von 81 Leibern); die Pose (`--gesicht` vor dem Spieler oder die
                    // Kamera vor einem Bewohner) ist nur die Pose. Bis w4-bewohner-wache kannte das Gesicht nur den Spieler unter
                    // `--gesicht`.
                    let gesicht = null;
                    const kopfHaut = /:kopf\/(haut|skin)$/;
                    if (namen.some((n) => kopfHaut.test(n))) {
                        const T = THREE;
                        const K = window.__koerperCore;
                        if (!K || typeof K.menschTon !== "function" || typeof K.gesichtMasse !== "function" || !K.KOPF_SOLL)
                            throw new Error("--gesicht: koerper-core ohne menschTon/gesichtMasse/KOPF_SOLL in der Seite");
                        const ab = (L) => L.position.distanceTo(cam.position);
                        const [wahlLeib] = namen
                            .filter((n) => kopfHaut.test(n))
                            .flatMap((n) => teile.get(n).map(r._leibWurzel, r))
                            .filter((L) => L.visible)
                            .sort((a, b) => ab(a) - ab(b));
                        const knochen = (o, i) => {
                            const si = o.geometry.attributes.skinIndex,
                                sw = o.geometry.attributes.skinWeight;
                            if (!si || !o.skeleton) return o.parent?.name === "head" ? "head" : null;
                            let best = null,
                                bw = 0;
                            for (let c = 0; c < 4; c++) {
                                const wt = sw.getComponent(i, c);
                                if (wt > bw) {
                                    bw = wt;
                                    best = o.skeleton.bones[si.getComponent(i, c)].name;
                                }
                            }
                            return best;
                        };
                        const ZUG = new Map([
                            [K.menschTon("skin"), "haut"],
                            [K.menschTon("lips"), "lippe"],
                            [K.menschTon("socket"), "hoehle"],
                            [K.menschTon("haarKappe"), "kappe"],
                            [K.menschTon("braue"), "braue"],
                        ]);
                        const v = new T.Vector3();
                        // DIE ALBEDO DER ECKE (das Licht des Gesichts, `gesichtMasse` weiss): ihre Farbe im Guss (linear), für einen
                        // Bewohner mal dem Verhältnis seiner Palette zu der seiner Gestalt am Ton der Ecke (`_tonFaktor`, die Ton-Tafel)
                        const tafel = r.state.tonTafel?.image ? r.state.tonTafel.image : null;
                        const albedo = (o, i) => {
                            const c = o.geometry.attributes.color;
                            if (!c) return null;
                            const a = [c.getX(i), c.getY(i), c.getZ(i)];
                            const z = o.userData?.__ton;
                            const ta = o.geometry.attributes.aTon;
                            if (z && tafel && ta && (z[0] || z[1])) {
                                const t = Math.round(ta.getX(i));
                                const zeile = (j) => tafel.data.subarray((j * tafel.width + t) * 4, (j * tafel.width + t) * 4 + 3);
                                const [x, y] = [zeile(z[0]), zeile(z[1])];
                                for (let ch = 0; ch < 3; ch++) a[ch] *= x[ch] / Math.max(1e-4, y[ch]);
                            }
                            return a;
                        };
                        const roh = [];
                        let minY = Infinity,
                            maxY = -Infinity,
                            nm = 0;
                        const mitte = new T.Vector3();
                        for (const [n, os] of teile) {
                            if (!/:kopf\/(auge|haut|skin)$/.test(n)) continue;
                            const kix = namen.indexOf(n) + 1;
                            for (const o of os) {
                                if (r._leibWurzel(o) !== wahlLeib) continue;
                                // DAS BILD DER ECKE (`gesichtMasse` bild): ob die Kamera dieses Schusses ihr Teil zeichnet (seine Ebene).
                                // Der Wurf-Zwilling (die Grobstufe auf SHADOW_TWIN_LAYER, `_gelenkStufe`) trägt dieselbe Klasse und
                                // wirft nur; bis w14-gesicht-fern lagen seine 6 299 Ecken der Kopf-Haut als Haut-Proben in jedem
                                // Bildpunkt von Lippe und Höhle (Kamera des Spiels, Radeon 341ad089: 198 von 198 Lippen-Proben in
                                // zwei Zonen, gesicht 0,333 mit Lippe und Höhle ungemessen). Mitte und Haarlinie liest nur der Kopf im Bild.
                                const bild = o.layers.test(cam.layers);
                                const pa = o.geometry.attributes.position;
                                const gf = /\/auge$/.test(n) ? __gesichtFlaeche(o, cam, T) : null; // die Fläche je Ecke (lib/gesicht-proben)
                                for (let i = 0; i < pa.count; i++) {
                                    const kn = knochen(o, i);
                                    let z = null,
                                        seite = null;
                                    if (/\/auge$/.test(n) && /^iris[LR]$/.test(kn)) {
                                        z = "iris";
                                        seite = kn;
                                    } else if (kn === "head" && /\/(haut|skin)$/.test(n)) {
                                        const ta = o.geometry.attributes.aTon;
                                        if (!ta) throw new Error(`--gesicht: ${n} trägt keinen Ton je Ecke (aTon, koerper menschTon)`);
                                        z = ZUG.get(Math.round(ta.getX(i))) || null;
                                    }
                                    if (!z) continue;
                                    o.getVertexPosition(i, v);
                                    v.applyMatrix4(o.matrixWorld);
                                    if (bild && z !== "iris" && z !== "braue") {
                                        minY = Math.min(minY, v.y);
                                        maxY = Math.max(maxY, v.y);
                                        mitte.add(v);
                                        nm++;
                                    }
                                    const ndc = v.clone().project(cam);
                                    roh.push({
                                        z,
                                        seite,
                                        bild,
                                        k: kix,
                                        a: z === "iris" ? null : albedo(o, i),
                                        g: z === "iris" ? gf[i] : undefined,
                                        w: v.clone(),
                                        d: v.distanceTo(cam.position),
                                        x: Math.floor(((ndc.x + 1) / 2) * W),
                                        y: Math.floor(((1 - ndc.y) / 2) * H),
                                    });
                                }
                            }
                        }
                        mitte.divideScalar(Math.max(1, nm));
                        const zurCam = cam.position.clone().sub(mitte);
                        const yHaar = minY + K.KOPF_SOLL.haarLinie * (maxY - minY);
                        const median = {};
                        for (const sd of ["irisL", "irisR"]) {
                            const ds = roh
                                .filter((p) => p.bild && p.seite === sd)
                                .map((p) => p.d)
                                .sort(aufsteigend);
                            median[sd] = ds.length ? rang(ds) : null;
                        }
                        // DER STRAHL DER KAMERA ZUR IRIS (KOPF_SOLL augeFrei: „Strahl", die Lider sind das Rig): je vordere Iris-Probe,
                        // ob der Strahl von der Kamera dieses Schusses sie erreicht, ohne Haut, Lid, Braue oder Haar des Kopfs zu kreuzen —
                        // die Verdeckung ist Geometrie und gilt unter jedem Bildpunkt; das Bild zeigt, DASS das Auge steht (`spur`).
                        // Bis w12-gesicht entschied das Pixel allein: an der Kamera des Spiels (6 m) trägt die Iris 1,3 Bildpunkte
                        const decke = [];
                        for (const [n, os] of teile)
                            if (!/:kopf\/auge$/.test(n)) for (const o of os) if (o.isMesh && r._leibWurzel(o) === wahlLeib) decke.push(o);
                        for (const o of decke) (o.isSkinnedMesh ? o : o.geometry).computeBoundingSphere();
                        const strahl = new T.Raycaster();
                        const richt = new T.Vector3();
                        // der Täter beim Namen: je verdeckte Probe die Klasse des ersten Treffers (Haut, Haar und Braue), das Lid als
                        // `<leib>:kopf/lid` — das Lid in seiner Lage ist die Lidspalte (lib/gesicht-proben `gesichtStrahl`, `gesichtMasse` lid)
                        const decktZu = {};
                        const frei = (p) => {
                            const s = __gesichtStrahl(strahl, richt, cam, p, decke, knochen);
                            const nm = s.treffer ? r._kopfKlasse(s.treffer)[1] : s.lid ? `${r._menschLeib(wahlLeib)}:kopf/lid` : null;
                            if (nm) decktZu[nm] = (decktZu[nm] || 0) + 1;
                            return s;
                        };
                        const proben = roh
                            .filter((p) => p.x >= 0 && p.y >= 0 && p.x < W && p.y < H)
                            .map((p) => {
                                const vorn = p.z === "iris" ? p.d < median[p.seite] : p.w.clone().sub(mitte).dot(zurCam) > 0;
                                const fr = p.z === "iris" && vorn ? frei(p) : null;
                                return {
                                    ...p,
                                    frei: fr ? fr.frei : undefined,
                                    lid: fr ? fr.lid : undefined,
                                    vorn,
                                    kalotte: p.z !== "iris" && p.w.y > yHaar,
                                };
                            });
                        const haarK = namen.map((n, j) => (n === `${r._menschLeib(wahlLeib)}:kopf/hair` ? j + 1 : 0)).filter(Boolean);
                        if (!nm) throw new Error("--gesicht: keine Kopf-Haut am Gelenk head");
                        // DIE SPUR DES AUGES (`gesichtMasse` augeFrei): je Teil des Auges, wo sein Fehlen das Pixel über der Schwelle
                        // ändert — dort steht es im Bild, auch wo ein Lid den Bildpunkt mit ihm teilt (die Iris unter einem Bildpunkt)
                        const spur = {};
                        namen.forEach((n, j) => {
                            if (!/:kopf\/auge$/.test(n)) return;
                            const O = Os[j],
                                m = new Uint8Array(W * H);
                            for (let p = 0, i = 0; p < W * H; p++, i += 4)
                                m[p] = Math.abs(G[i] - O[i]) + Math.abs(G[i + 1] - O[i + 1]) + Math.abs(G[i + 2] - O[i + 2]) > schwelle ? 1 : 0;
                            spur[j + 1] = m;
                        });
                        const ungefenstert = K.gesichtMasse(u8, teil, W, H, proben, haarK, { gemischt, spur });
                        // DAS GESICHT IM MESS-FENSTER (w27-traa-fenster): an der Kamera des Spiels trägt die Iris ≈ 1 Bildpunkt, Lippe
                        // und Höhle wenige — ihre Züge las die Linse nach der Phase des Bildpunkts (gesicht 0,667 / 0,5 und lippeA
                        // 12,62 / 14,25 / 15,08 an derselben Pose, 6,11–6,13 m). Derselbe Blick, dieselbe Welt, k-fach vergrößert um
                        // die Mitte des Kopfs: die zeitliche Auflösung trägt das Fenster (`state.messFenster`, bild-kosten), die Teilung,
                        // die Spur und die Proben stehen im Fenster; Strahl, Vorderseite und Kalotte bleiben die des Spiels. Wählt die
                        // TRAA es nicht (kein Träger), misst die Linse nichts — sonst läse sie wieder die Phase.
                        const fk = 4; // vierfach: die Iris von ≈ 1 auf ≈ 4 Bildpunkte je Achse (≥ 2 × 2 rein, koerper `gesichtMasse`)
                        const mc = mitte.clone().project(cam);
                        const F = { k: fk, cx: (mc.x + 1) / 2, cy: (1 - mc.y) / 2, getragen: 0 };
                        // DIE WAHL STEHT (Bedingung des Koordinators): die Lage des Hauptbilds (`_passLageGen`, ihre Generation) vor
                        // und nach den Fenster-Schüssen — wählt jeder Pass aus der Projektion des Spiels (`_wahlMatrix`), bleibt sie
                        // dieselbe, und jeder Leser (Abschnitte, Instanzen, Streu, Werfer) behält die Wahl des Spiel-Bilds
                        // — dazu die Kaskaden (Projektion und Lage jeder Schatten-Kamera, größte Abweichung im Fenster-Schuss)
                        const lageGen = () => r._passLagen?.get("haupt")?.gen ?? null;
                        const kaskaden = () => (r.state.csmNode?.lights || []).flatMap((l) => [...l.shadow.camera.projectionMatrix.elements, ...l.shadow.camera.matrixWorld.elements]); // prettier-ignore
                        const [genVor, kVor] = [lageGen(), kaskaden()];
                        r.state.messFenster = F;
                        const Gf = [],
                            Osf = [];
                        let genErst = null,
                            kIn = [],
                            KGf = null;
                        const Zf = [];
                        try {
                            Gf.push(await schuss([]));
                            [genErst, kIn] = [lageGen(), kaskaden()];
                            for (const n of namen) Osf.push(auge(n) ? await schuss(teile.get(n)) : null);
                            KGf = await tiefen([]);
                            for (const n of namen) Zf.push(__kennZaehl(KGf.D, (await tiefen(teile.get(n))).D));
                        } finally {
                            delete r.state.messFenster;
                        }
                        const wahl = { gen: [genVor, genErst, lageGen()] };
                        wahl.steht = wahl.gen.every((g) => g === genVor);
                        wahl.kaskaden = kVor.length === kIn.length && kVor.length ? Math.max(...kVor.map((x, i) => Math.abs(x - kIn[i]))) : null;
                        const fenster = { k: fk, mitte: [+F.cx.toFixed(4), +F.cy.toFixed(4)], getragen: F.getragen, wahl };
                        if (!F.getragen || !wahl.steht) {
                            const grund = !F.getragen
                                ? "das Mess-Fenster ohne Träger (die zeitliche Auflösung setzte es nicht) — die Linse läse die Phase des Bildpunkts"
                                : `die Wahl folgte dem Fenster (Lage des Hauptbilds ${wahl.gen.join(" → ")}) — die Linse mäße eine andere Welt als die gezeichnete`;
                            gesicht ={ augeFrei: null, augeFreiGrund: grund, lippeL: null, lippeA: null, hoehleL: null, hoehleA: null, haarDeckung: null, weiss: null, irisDecke: decktZu, fenster, ungefenstert }; // prettier-ignore
                        } else {
                            const tf = __kennTeilung(Zf, KENN_N, KGf.tw, KGf.th, W, H);
                            const camF = cam.clone();
                            camF.setViewOffset(W * fk, H * fk, F.cx * W * fk - W / 2, F.cy * H * fk - H / 2, W, H);
                            const vf = new T.Vector3();
                            const probenF = proben
                                .map((p) => {
                                    vf.copy(p.w).project(camF);
                                    return { ...p, x: Math.floor(((vf.x + 1) / 2) * W), y: Math.floor(((1 - vf.y) / 2) * H) };
                                })
                                .filter((p) => p.x >= 0 && p.y >= 0 && p.x < W && p.y < H);
                            const spurF = {};
                            namen.forEach((n, j) => {
                                if (!/:kopf\/auge$/.test(n)) return;
                                const [Gx, O] = [Gf[0], Osf[j]],
                                    m = new Uint8Array(W * H);
                                for (let p = 0, i = 0; p < W * H; p++, i += 4)
                                    m[p] = Math.abs(Gx[i] - O[i]) + Math.abs(Gx[i + 1] - O[i + 1]) + Math.abs(Gx[i + 2] - O[i + 2]) > schwelle ? 1 : 0;
                                spurF[j + 1] = m;
                            });
                            gesicht = Object.assign(K.gesichtMasse(Gf[0], tf.teil, W, H, probenF, haarK, { gemischt: tf.gemischt, spur: spurF }), {
                                irisDecke: decktZu,
                                fenster,
                                ungefenstert,
                            });
                        }
                    }
                    let abstand = null;
                    if (k.abstand) {
                        const T = THREE;
                        // die Bänder: die festen Ringe des Gesetzes (vegetation.K1: 2–5 · 5–10 · 10–20 · 20–40 m) und der Ring der Nah-Wiese
                        // (ihr Radius in DIESER Welt) sind Kanten
                        const ring = r.constructor.NAH_WIESE ? r.constructor.NAH_WIESE.radius : null;
                        // `--kanten a,b`: weitere Kanten für EINE Messung (wiese-fern: die Deckung der Ferne 30–60 m)
                        const baender = [...new Set([0, 2, 5, 10, 20, 40, ring, 80, 200, ...(k.kanten || [])].filter((x) => x != null))].sort( // prettier-ignore
                            (a, b2) => a - b2
                        );
                        const zahl = {},
                            cosS = baender.slice(1).map(() => 0),
                            cosN = baender.slice(1).map(() => 0),
                            ftK = new Map(); // DIE FARBTON-STREUUNG (W1): je 2-m-Kachel des Bodens in 2–5 m die Proben
                        const pos = cam.position.clone();
                        const v = new T.Vector3();
                        const band = (d) => {
                            for (let b = 0; b < baender.length - 1; b++) if (d < baender[b + 1]) return b;
                            return -1;
                        };
                        // DER MARSCH JE POSE EINMAL (w4-stationen-schnell-a): der Treffer je 2×2-Block hängt nur an der Kamera und am
                        // gezeichneten Boden, nie an Saison, Uhr oder Klasse — ein Schuss an derselben Kamera über demselben Boden (das
                        // Jahr der Vegetation: drei Jahreszeiten an EINER Pose, vegetation.K5) liest den Treffer des vorigen
                        // (`window.__abstandSpeicher`); ein Block, den der vorige nicht marschierte, marschiert jetzt. Die Matrizen der
                        // Kamera und der Abdruck des Bodens (je Chunk Stufe, Netz und der INHALT seiner Karte und seiner Ziel-Karte; das
                        // Auge der Stufen, der Geomorph, die vorläufigen Säulen — alles, was `_bodenSichtAt` liest) fallen den Speicher
                        // bei jeder Änderung. Bis dahin rief jeder Wiesen-Schuss `_bodenSichtAt` ~20,8 Mio.-mal (≈ 1 µs je Ruf, die
                        // Mess-Wiese in der Null-Welt 20,5 s; GTX b4bcf19c je Wiesen-Schuss 30 s, die Krone 6–8 s). DER INHALT, NIE DIE
                        // IDENTITÄT (w12-wintergras): die Saison baut die Chunks im Band der Schneegrenze und am Pegel neu (`_schneeTakt`,
                        // `_pegelTakt`: neue Farbe, dieselben Höhen) — der Abdruck aus Eintrag, Karte und Netz fiel mit jedem Neubau, die
                        // Wiese des Jahrs marschierte an EINER Kamera dreimal (Radeon 79595d21: 19,2 · 17,4 · 16,4 s)
                        const abdruck = () => {
                            const a = [...cam.matrixWorld.elements, ...cam.projectionMatrix.elements, W, H, st.stufeAuge?.x, st.stufeAuge?.z];
                            for (const [k, e] of st.voxelChunks) a.push(k, e.lod, !e.mesh, e.surfMap?.join(), e.surfMapZiel?.join());
                            for (const s of st.saeulenVorlaeufig?.values() || []) a.push(s.x, s.z, s.rr, s.krone);
                            return a.concat(st.atmoUniforms?.geomorph?.value);
                        };
                        let speicher = window.__abstandSpeicher;
                        const vor = abdruck();
                        if (!(speicher?.abdruck?.length === vor.length && vor.every((x, i) => x === speicher.abdruck[i])))
                            speicher = window.__abstandSpeicher = { treffer: new Float64Array(W * H).fill(NaN) };
                        for (let y0 = 0; y0 < H; y0 += 2)
                            for (let x0 = 0; x0 < W; x0 += 2) {
                                let jemand = false;
                                for (let q = 0; q < 4; q++) {
                                    const x = x0 + (q & 1),
                                        y = y0 + (q >> 1);
                                    if (x < W && y < H && teil[y * W + x]) jemand = true;
                                }
                                if (!jemand) continue;
                                v.set(((x0 + 1) / W) * 2 - 1, -(((y0 + 1) / H) * 2 - 1), 0.5)
                                    .unproject(cam)
                                    .sub(pos)
                                    .normalize();
                                if (v.y >= -1e-4) continue;
                                // der Strahl bis zum gezeichneten Boden: Schritte wachsen mit dem Abstand, dann halbiert
                                const blk = y0 * W + x0;
                                let hit = speicher.treffer[blk];
                                if (Number.isNaN(hit)) {
                                    let t0 = 0,
                                        t = 0.2;
                                    hit = -1;
                                    while (t < baender[baender.length - 1]) {
                                        const gy = r._bodenSichtAt(pos.x + v.x * t, pos.z + v.z * t);
                                        if (gy != null && pos.y + v.y * t <= gy) {
                                            let a = t0,
                                                b = t;
                                            for (let it = 0; it < 8; it++) {
                                                const m2 = (a + b) / 2;
                                                const g2 = r._bodenSichtAt(pos.x + v.x * m2, pos.z + v.z * m2);
                                                if (g2 != null && pos.y + v.y * m2 <= g2) b = m2;
                                                else a = m2;
                                            }
                                            hit = b;
                                            break;
                                        }
                                        t0 = t;
                                        t += Math.max(0.05, 0.04 * t);
                                    }
                                    speicher.treffer[blk] = hit;
                                }
                                if (hit < 0) continue;
                                const d = Math.hypot(v.x * hit, v.z * hit);
                                const bi = band(d);
                                if (bi < 0) continue;
                                const kk = d >= 2 && d < 5 && x0 + 1 < W && y0 + 1 < H && `${Math.floor((pos.x + v.x * hit) / 2)},${Math.floor((pos.z + v.z * hit) / 2)}`;
                                if (kk) __farbtonProbe(ftK.get(kk) || ftK.set(kk, [0, 0, 0, 0]).get(kk), u8, (y0 * W + x0) * 4, W);
                                // DER WEG IST KEINE LÜCKE DER WIESE (w24-wiese-ferne): ein Boden-Pixel, dessen Treffer auf dem Weg liegt (das EINE
                                // Pfad-Feld `_pfadFeldAt` über der Hälfte — dort steht keine Karte der Ferne), zählt als `bodenSatz:weg`, nie als
                                // Grund der Wiese (vegetation.K1 liest als Grund nur `bodenSatz`): bis dahin hielt ein Ring nur „satt", solange Gras
                                // den Weg bedeckte (Mess-Wiese, 20–40 m: 581 Pixel Weg, LAI 0,88)
                                const weg = r._pfadFeldAt(pos.x + v.x * hit, pos.z + v.z * hit, pos.y + v.y * hit) > 0.5;
                                for (let q = 0; q < 4; q++) {
                                    const x = x0 + (q & 1),
                                        y = y0 + (q >> 1);
                                    const c = x < W && y < H ? teil[y * W + x] : 0;
                                    if (!c) continue;
                                    const n = weg && namen[c - 1] === "bodenSatz" ? "bodenSatz:weg" : namen[c - 1];
                                    (zahl[n] || (zahl[n] = baender.slice(1).map(() => 0)))[bi]++;
                                    cosS[bi] += -v.y;
                                    cosN[bi]++;
                                }
                            }
                        // der Abdruck NACH dem Marsch: was der Leser unterwegs anlegt (die Ziel-Karte eines Chunks im Geomorph), trägt der
                        // nächste Schuss schon — derselbe Boden
                        speicher.abdruck = abdruck();
                        abstand = {
                            baender,
                            ring,
                            augeUeberBoden: window.__augeBoden(pos.x, pos.y, pos.z).augeUeberBoden, // A112: dieselbe Höhe wie die Pose der Abnahme
                            cos: cosS.map((s, b) => (cosN[b] ? +(s / cosN[b]).toFixed(4) : null)),
                            klassen: zahl,
                            farbton: { kachel: 2, band: [2, 5], belichtung: +r.state.renderer.toneMappingExposure.toFixed(4) },
                        };
                        abstand.farbton.kacheln = [...ftK].map(([kk, a]) => [kk, a[0], +a[1].toFixed(3), +a[2].toFixed(3), a[3]]);
                    }
                    // die Maske: jede Klasse in ihrem Ton über dem Bild, der Rest blau-grau
                    const ton = [
                        [255, 80, 80],
                        [80, 255, 80],
                        [80, 120, 255],
                        [255, 220, 60],
                        [255, 80, 255],
                        [60, 230, 230],
                        [255, 150, 40],
                        [180, 120, 255],
                    ];
                    const mu8 = new Uint8Array(W * H * 4);
                    for (let p = 0; p < W * H; p++) {
                        const i = p * 4;
                        const c = teil[p];
                        if (c) {
                            const f = ton[(c - 1) % ton.length];
                            for (let ch = 0; ch < 3; ch++) mu8[i + ch] = Math.round(0.6 * u8[i + ch] + 0.4 * f[ch]);
                        } else {
                            const g = 0.25 * luma709(u8, i);
                            mu8[i] = g;
                            mu8[i + 1] = g;
                            mu8[i + 2] = g + 40;
                        }
                        // das Alpha setzt `__png` deckend (welt-boot)
                    }
                    klasse = {
                        ausdruck: k.klasse,
                        schwelle,
                        rauschen,
                        misch,
                        kenn,
                        rinde,
                        toene: namen.map((n, j) => `${n}=${ton[j % ton.length].join("/")}`),
                        klassen,
                        abstand,
                        gesicht,
                        // die Armlänge, wie die Tiefe der Bildmitte sie misst
                        arm: k.arm == null ? undefined : { soll: +k.arm, ist: +(mitte(spiegel) || cam.position).distanceTo(cam.position).toFixed(3) },
                        maske: __png(mu8, W, H),
                    };
                } finally {
                    for (const [o, c] of wurf) o.castShadow = c;
                    bundlesNeu();
                    r._schattenAlleNeu();
                    verborgenLassen();
                    for (const [m, eigen, alt] of ruhen)
                        if (eigen) r[m] = alt;
                        else delete r[m];
                }
            }
            // DIE ZEIT (`--zeit Δt`, vegetation.K2): an der Pose des Bilds je Paar zwei Ausgabe-Bilder Δt auseinander unter der
            // Bild-Uhr der Bühne (`__buehneUhr.T`), am Kamm und im Tal der Böe in der Mitte des Nah-Felds (7,5 m vor dem Auge; das
            // größte und das kleinste Böen-Maß des EINEN Winds am Ort `_windAt` in der Minute ab der Bühnen-Uhr — die Laufzeit der
            // wandernden Böe bis dorthin); je Paar der Rausch-Boden derselben Uhren bei Wind 0 (die Böen-Drift `_windWob` 0: Gras
            // und Krone ruhen). Das Nah-Feld (0–15 m) aus der Tiefe des Schusses (`mitte`); die Varianz misst `boeVarianz`.
            // Headless (swiftshader, Mess-Wiese, Δt 0,25 s): Kamm 2999 über Boden 0,001, Tal 878 — Kamm/Tal 3,42, Nah-Feld 53,6 %;
            // Wind 0 (`_windWob` 0) ROT, Kamm = Boden.
            let zeit = null;
            if (k.zeit != null) {
                const U = window.__buehneUhr,
                    T0 = U.T,
                    S = auf.tiefe,
                    nah = new Uint8Array(W * H);
                for (let p = 0; p < W * H; p++) {
                    const P = mitte(S, Math.floor(((Math.floor(p / W) + 0.5) * S.th) / H) * S.tw + Math.floor((((p % W) + 0.5) * S.tw) / W));
                    nah[p] = P?.distanceTo(cam.position) <= k.nahM ? 1 : 0;
                }
                const q = cam.getWorldDirection(new THREE.Vector3()).setY(0).setLength(k.nahM / 2).add(cam.position),
                    boe = Array.from({ length: 1200 }, (_, i) => [T0 + i / 20, r._windAt(q.x, q.z, T0 + i / 20).boe]).sort((a, b) => a[1] - b[1]),
                    wob = Object.getOwnPropertyDescriptor(r, "_windWob");
                const schuss = async (t, still) => {
                    U.T = t;
                    if (still) r._windWob = () => 0;
                    try {
                        return new Uint8Array((await __ausgabeAufnahme(W, H, 1, { satz: "messung" })).u8);
                    } finally {
                        if (wob) Object.defineProperty(r, "_windWob", wob);
                        else delete r._windWob;
                    }
                };
                const paar = async ([t, boe]) => {
                    const o = { t, boe, v: 0, boden: 0 };
                    for (const tq of [t, t + k.viertel]) {
                        const [a, b, a0, b0] = [await schuss(tq), await schuss(tq + k.zeit), await schuss(tq, 1), await schuss(tq + k.zeit, 1)];
                        o.v += __boeVarianz(a, b, nah);
                        o.boden += __boeVarianz(a0, b0, nah);
                        o.bilder = o.bilder || [__png(a, W, H), __png(b, W, H)];
                    }
                    return o;
                };
                try {
                    zeit = { dt: k.zeit, nahAnteil: nah.reduce(addiere, 0) / (W * H), tempo: r._boeWeg(T0 + 1) - r._boeWeg(T0), kamm: await paar(boe.at(-1)), tal: await paar(boe[0]) };
                } finally {
                    U.T = T0;
                }
            }
            const lum = (i) => luma709(u8, i);
            let n = 0,
                l = 0,
                k2 = 0;
            for (let y = Math.floor(H / 2); y < H - 1; y++)
                for (let x = 0; x < W - 1; x++) {
                    const i = (y * W + x) * 4;
                    const a = lum(i);
                    l += a;
                    k2 += Math.abs(a - lum(i + 4)) + Math.abs(a - lum(i + W * 4));
                    n++;
                }
            (cam.fov = fov0), cam.updateProjectionMatrix();
            window.__bildSichtZurueck();
            // das Aufholen am Auge dieses Schusses (`nahFolgt`): je Glied beim Namen, einmal gelesen
            const aufholen = window.__aufholen;
            window.__aufholen = null;
            return {
                kamera: auf.abnahme.pose.kamera.map((v) => +v.toFixed(2)),
                abnahme: auf.abnahme,
                hell: +(l / n).toFixed(1),
                kontrast: +(k2 / (2 * n)).toFixed(2),
                dc: auf.info.drawCalls,
                dreiecke: auf.info.triangles,
                ms: Math.round(auf.ms),
                ...(aufholen && { aufholen }),
                klasse,
                zeit,
                ...(folge && { folge }),
                png: __png(u8, W, H),
            };
            // (die Folge löst Wagen und Tiere nach dem Schuss, auch nach einem Bruch: `__folgeLoesen`)
        }, k).finally(() => page.evaluate(() => void (window.__bildSichtZurueck && window.__bildSichtZurueck(), window.__folgeLoesen && window.__folgeLoesen())).catch(() => {})); // ein Bruch im Bild lässt die Welt nie in der freien Sicht stehen

    // DIE EINE TÜR IN DIE OFFENE WELT (heiss-tausch-2 Scheibe A; Wort des Schöpfers 3.12. 10:40 „kriegen wir das nicht robuster
    // hin“): jeder Ruf, der die Welt berührt (Bild, eval, Tausch, umstellen, Neu-Laden, der Schritt der Folge …), ist ein AKT mit
    // Nummer · Autor (`x-autor`, sonst „unbenannt“) · Befehl und geht durch EINE Reihe — einer zur Zeit, in der Folge seiner Ankunft
    // (das Postfach eines Erlang-Prozesses: eine Nachricht nach der anderen). Wer wartet, liest den Halter beim Namen (`/akt`, frei:
    // der Rufer fragt ihn, solange er wartet); ein Rufer, der vor seinem Beginn geht, verlässt die Reihe still für die anderen;
    // jeder Bruch der Seite trägt den Akt, in dessen Fenster er fiel (`__werkAkt`, `_bruchMelden`). Bis hier liefen die Rufe
    // ineinander: am 3.12. 10:25 fiel ein Bild in das Neu-Laden der Folge, beide standen 10 min stumm, danach stand „ROT: DIE WELT
    // STEHT NICHT MEHR … der Rufer ist fort“ am Kopf eines anderen. Frei (kein Akt): nur, was die Welt nicht berührt
    // `je`: das Gedächtnis der Tür je Autor (sein letzter Akt: Nummer, Befehl, Beginn) — `werkbank wer` liest es an `/akt`
    // `schritte`: der IPERKA-Stand je Autor (scripts/lib/schritt.cjs, brief1 5.12.) — `/akt` → `schritte`, `dauern` die des Tages je Buchstabe
    // (die Reihe `tuer` selbst steht vor dem treppeTakt — der Takt liest sie ab dem ersten Laden, `taktVorZeile`)
    // DIE LESE-AKTE NEBEN DEM HALTENDEN AKT (koordinator 4.12., die Tür B): `/status` und `/lesen` (ein eval, der nur liest — `karte`)
    // ändern die Welt nicht und gehen an der Reihe vorbei; bis hier wartete jede Karte hinter einem Bild des Meisters (> 60 s)
    const TUER_FREI = new Set(["/akt", "/stop", "/weltkopf", "/status", "/lesen", "/schritt"]);
    // DER HALTENDE AKT ENDET LAUT (die Tür B): wer die Welt länger als TUER_HALT_MS hält, dessen Arbeit bricht die Werkbank ab, sein
    // Rufer bekommt den Fehler mit Namen und Dauer (nie 0 byte), das Bruch-Buch und `/akt` (`laut`) nennen ihn; ausgenommen der
    // Umzug (ein halber zerbricht die Welt) und die Folge (sie hat Vorrang und führt die Welt an die Linie)
    const TUER_HALT_MS = 60000;
    // wie lange Bild und Probe auf den Boden im Blick warten (`_ankunftOffen().boden`; nach einem Boden-Tausch baut die Welt am
    // Radeon 73 Kacheln in ≈ 50 s neu, die im Blick zuerst) — gewartet wird, SOLANGE die Zahl fällt (`bodenWeiter`); das Bild steht
    // im haltenden Akt, sein Deckel lässt dem Schuss 15 s; die Probe ist von der Uhr der Tür frei, ihr Deckel ist BODEN_DECKEL_MS
    const BILD_BODEN_MS = TUER_HALT_MS - 15000;
    // der Wärter in der Seite: zählt `_ankunftOffen().boden` im Takt der Welt, merkt den letzten Fall, fragt `bodenWeiter` (als Text)
    const bodenAbwarten = (deckel) =>
        page.evaluate(`(async (weiter, still, deckel) => {
            const offen = () => (typeof r._ankunftOffen === "function" ? r._ankunftOffen().boden | 0 : 0);
            const lauf = () => (r._tauschLauf && !r._tauschLauf.fertig ? String(r._tauschLauf.was || "?") : null);
            const w0 = performance.now(), o0 = offen();
            let min = o0, fiel = w0;
            for (;;) {
                const o = offen(), t = performance.now(), l = lauf();
                if (o < min || l) [min, fiel] = [o, t];
                if (!weiter({ offen: o, wartMs: t - w0, fielMs: fiel - w0, lauf: l }, still, deckel)) break;
                await __werkTakt();
            }
            const t = performance.now();
            return { offen0: o0, offen: offen(), lauf: lauf(), wartS: +((t - w0) / 1000).toFixed(1), stillS: +((t - fiel) / 1000).toFixed(1) };
        })(${WERKBANK_NAMEN.bodenWeiter}, ${WERKBANK_NAMEN.BODEN_STILL_MS}, ${Math.max(0, Math.round(deckel))})`);
    // wie lange `tausch --aus` auf das Urteil der Naht wartet (`_tauschZeichnetNach`: 30 gezeichnete Bilder, bei 10 FPS 3 s)
    const TAUSCH_NAHT_MS = 5000;
    // die Akte, die am neuen Buch messen (fluss 25, `_fadenQuittAbwarten`), und wie lange sie auf die Quittung eines Fadens warten:
    // die Hälfte der Frist der Tür — der Rest bleibt der Arbeit des Akts
    const QUITT_WEG = /^\/(eval|bild|probe|sieh|sicht|zaehlen|stufen|einschwingen|licht|albedo|gang|lauf|fluss|zerlegen)$/;
    const QUITT_FRIST_MS = 30000;
    // die Akte, die die Welt zur Stunde h geben (werk21, `--uhr <h>`: `schirm`, `bild`, `blick` über `/eval`; werk23: JEDER lesende Akt —
    // `lies` über `/lesen`, `schau` —, an dieser EINEN Stelle: `uhrHin` vor dem Lesen, das Lesen in der Stunde, `uhrZurueck` in `send`)
    // (reise1) die Wege der Tür `reise` und `fahrt` ebenso: Stunde und Jahreszeit sind Eingaben des Akts VOR dem Sprung
    const UHR_WEG = /^\/(schirm|bild|eval|lesen|schau|reise|fahrt)$/;
    // ein Lesen MIT Stunde stellt die Uhr der geteilten Welt: es hält die Tür als Akt (die Reihe), nie frei neben einem anderen Akt
    const uhrLesen = (weg, b) => weg === "/lesen" && !!b && (b.stunde != null || b.saison != null);
    // wie lange der Rücktausch der Probe auf das Ende eines laufenden Hin-Tauschs wartet (fluss 47: 6.12. lief er nach dem Schnitt der
    // Wache noch 53 s) — der Halt der Tür bleibt unter TUER_HALT_MS, der Rest der Frist trägt die Wache
    const PROBE_RUECK_MS = 45000;
    // das Gedächtnis der Welt nach der Probe (Seite, `/probe`): je Schlüssel von `worldMeta`, den die Probe bewegte, der Stand davor;
    // trug sie den Erdbau oder die Zellen der Orte, leiten die Pläne sich am Buch von jetzt neu ab (`_ortePlaeneNeu`). → { zurueck: [Schlüssel] }
    const PROBE_GEDAECHTNIS_ZURUECK = async () => {
        const V = window.__probeGedaechtnis;
        delete window.__probeGedaechtnis;
        if (!V) return { rot: "kein Stand vor der Probe" };
        const w = r.state.worldMeta || (r.state.worldMeta = {});
        const zurueck = [];
        for (const k of new Set([...Object.keys(V), ...Object.keys(w)])) {
            if (JSON.stringify(w[k]) === V[k]) continue;
            zurueck.push(k);
            if (V[k] === undefined) delete w[k];
            else w[k] = JSON.parse(V[k]);
        }
        const orte = zurueck.some((k) => k === "erdbau" || k === "settlementCells");
        if (orte && typeof r._ortePlaeneNeu === "function") r._ortePlaeneNeu(["ortPlan", "exportSettlement"]);
        return { zurueck, ...(orte ? { orteNeu: true } : {}) };
    };
    // DIE EINE ANTWORT-FRIST eines Bilds an der lebenden Welt (Nielsen 1993, 10 s — die Grenze, an der der Autor bei seiner Aufgabe
    // bleibt; platz5 B3d 10.12.: die Frist galt nur dem Warten, der Schuss lief danach offen bis 35 s — `bild` am Spawn kehrte nach
    // 18,3 s ein, als Schau am Hang nach 27,5 s): Ruhe bis BILD_RUHE_MS, die Geschichte des Schusses bis BILD_SCHUSS_MS, der Rest
    // (Rücklese, Abnahme, PNG, Weg) bleibt in der Frist
    const BILD_FRIST_MS = 10000;
    const { ruheMs: BILD_RUHE_MS } = require("./tuer-wege.cjs").BILD_FRIST_BAND; // EINE Quelle: der Schuss selbst ist `bildFrist`
    const tuerLaut = [];
    // die Akte, die ihren Rufer nicht überleben (unten, KEIN AKT ÜBERLEBT SEINEN RUFER): 4 s Gnade, der Abbruch antwortet binnen 1 s
    // AUCH DER EVAL (koordinator, 4.12. 02:25 am Meister): Akt 185 (holz · eval) hielt die Tür 369 s nach dem Tod seines Rufers — ein
    // Versprechen in der Seite, das nie endet; zwei Macher standen dahinter, die Welt brauchte den Neustart. Der Umzug bleibt ausgenommen
    // (der Tausch nicht mehr: er ist ein Zug, unten UMZUG_WEG)
    const [VERWAIST_WEG, VERWAIST_MS] = [/^\/(bild|eval)\b/, 4000];
    // die Wege, die die Welt umziehen: ihr Rufer bricht sie nie ab (unten, DER UMZUG LÄUFT ZU ENDE)
    // DER TAUSCH IST EIN ZUG (fluss 28; Koordinator 6.12. 05:02: die Frist beendete Akt 1714 (folge · tausch, 10 Bücher von nexus 3)
    // nach 64 s mitten im Zug — die Seite trug 7 von 10 Büchern, Daetert stand HALB: Bauten 416 → 212, Bewohner 695 → 71, die Folge
    // tauschte „den Rest“ und nannte den Kopf grün, ein Macher maß 12 min an der halben Stadt, erst ein reload von Hand heilte): ein
    // Tausch kommt GANZ an oder die Welt lädt frisch — er läuft zu Ende wie ein Umzug (laut je TUER_HALT_MS, kein Rufer bricht ihn), und
    // hält er ZUG_HART_MS, lädt die Tür die Seite frisch (`zugFrisch`), nie bleibt eine halb getauschte Welt stehen
    const ZUG_HART_MS = 3 * TUER_HALT_MS;
    // DIE WACHE DES HAUPT-FADENS (fluss 28, `tuerWache` oben): fragt den Haupt-Faden, solange die Arbeit eines Rufers in der Seite läuft
    let leseNr = 900000; // die Zeichen der lesenden Rufe (`/lesen` ausserhalb eines Akts) — eigener Zahlenraum neben den Akten
    const wache = tuerWache({ cdp: () => wacheCdp, abbrechen: () => abbrechen(), heile: () => page.evaluate(() => [window.__schussHeilen && window.__schussHeilen("die Wache des Haupt-Fadens"), window.__reglerHeilen && window.__reglerHeilen("die Wache des Haupt-Fadens")].filter(Boolean).join(" · ") || null), laut: (e) => (tuerLaut.push(e), tuerLaut.splice(0, Math.max(0, tuerLaut.length - 20))), schritt: (autor, text) => SCHRITT_LIB.schrittAn(tuer.schritte, autor, text, "tür", Date.now()), log: (z) => console.log(z) }); // prettier-ignore
    // ein Tausch merkt sich die Fassung, die der Server der Seite JETZT trägt (git-Prüfsumme, Zeilenenden wie der Baum), und den Kopf;
    // ein Griff, der nicht liest, bleibt ohne Prüfsumme — ungebucht (fail-closed)
    const tauschMerken = async (akt, dateien) => {
        const kopf = gitKennung("HEAD");
        const genannt = [];
        for (const u of dateien) {
            let datei = String(u), blob = null;
            try {
                const basis = new URL(".", page.url()), url = new URL(u, basis);
                datei = decodeURIComponent(url.pathname).slice(decodeURIComponent(basis.pathname).length);
                const r = await fetch(url.origin + url.pathname, { cache: "no-store" });
                if (r.ok) {
                    const buf = Buffer.from(await r.arrayBuffer());
                    blob = gitBlob(datei, buf);
                    weltTraegt.set(datei, buf.toString("utf8"));
                }
            } catch {}
            genannt.push(datei);
            tauschSeitLaden.push({ nr: akt.nr, autor: akt.autor, datei, seit: Date.now(), kopf, blob, amKopf: gitKennung(`${kopf}:${datei}`) }); // prettier-ignore
        }
        return genannt;
    };
    // DER TAUSCH IN DER SEITE (die EINE Naht für `/tausch` und `/probe`): `stammTausch` · `fadenTausch` · `kernTausch` lesen ihren Text
    // wie immer über `fetch` — trägt der Akt den Text selbst (`texte`: Pfad → Inhalt, aus dem Baum des Rufers oder vom Kopf der Welt),
    // antwortet die Seite für genau diese Pfade mit ihm, solange der Tausch läuft; jede andere Datei geht an den Server der Seite.
    // So tauscht die Welt einen Stand, den ihr Baum nie trägt.
    // DER GELADENE TEXT KOMMT VON DER TÜR (fluss 22, `getragen`): je Datei, die das Urteil vergleicht (die Zeile des Kerns und die
    // Zeilen, die ihn lesen, oder das Buch), legt die Tür VOR dem Tausch den Text in `_buchTexte`, den die Seite trägt — aus der
    // EINEN Quelle `weltFassung` (der letzte Tausch, sonst `git show <Kopf des Ladens>`), nur wo die Seite noch keinen eigenen hat.
    // Bis hier las die Seite den Speicher des Browsers, den ihr eigener Abruf eben neu geschrieben hatte
    const ladeText = new Map(); // `${ladeKopf}:${datei}` → Text (ein Kopf ändert sich nie; ein git-Ruf ≈ 0,6 s)
    const getragenFuer = async (arg, texte) => {
        const dateien = new Set(arg.datei ? [arg.datei] : []);
        if (arg.kern) {
            let M = [];
            try {
                M = JSON.parse((texte && texte["cores.manifest.json"]) || fs.readFileSync(path.join(root, "cores.manifest.json"), "utf8"));
            } catch {}
            for (const c of M) if (c && (c.id === arg.kern || (c.liest || []).includes(arg.kern))) for (const d of c.scripts) dateien.add(d);
        }
        const hat = new Set(await page.evaluate((ds) => ds.filter((d) => r._buchTexte && r._buchTexte.has(d)), [...dateien]));
        const aus = {};
        for (const k of ladeText.keys()) if (!k.startsWith(`${welt.ladeKopf}:`)) ladeText.delete(k); // ein neues Laden, ein neuer Kopf
        for (const d of dateien) {
            if (hat.has(d)) continue;
            try {
                aus[d] = weltTraegt.has(d) ? weltTraegt.get(d) : ladeText.get(`${welt.ladeKopf}:${d}`);
                if (aus[d] === undefined) ladeText.set(`${welt.ladeKopf}:${d}`, (aus[d] = weltFassung(weltTraegt, d, welt.ladeKopf, (ref) => gitRuf("show", ref), null))); // prettier-ignore
                if (aus[d] === null) delete aus[d]; // (platz3, A128) die Datei trug die Welt nie: unbekannt, das Urteil sagt „bauer“ laut
            } catch {
                delete aus[d]; // die Datei trug der Kopf des Ladens nicht: unbekannt, das Urteil sagt „bauer“ laut
            }
        }
        return aus;
    };
    // die Probe fragt das Urteil VOR dem Tausch (`kernUrteil`): derselbe geladene Text liegt vorher in der Seite
    const getragenLegen = async (arg, texte) =>
        page.evaluate((getragen) => {
            const B = r._buchTexte || (r._buchTexte = new Map());
            for (const [d, t] of Object.entries(getragen)) if (!B.has(d)) B.set(d, t);
        }, await getragenFuer(arg, texte));
    // jeder Griff gibt zuerst her, was die Griffe davor ersetzten (`tauschAbschied`, takt 12) — die Antwort trägt es (`abschied`)
    // (platz3, A128) DER WURF DER NAVIGATION KOMMT VOR IHREM EREIGNIS (OMEN 14.12. Akt 8399–8405: der Zug endete am rohen „Execution
    // context was destroyed“, 0 Dateien lagen, auch mit `--kalt`): trägt ein Griff des Zugs den Wurf einer Navigation (`navigationsWurf`)
    // und der Akt noch keinen Täter, wartet er das Ereignis `framenavigated` ab (höchstens SELBST_EREIGNIS_MS) — danach geht er den
    // Weg, den das Gesetz für die selbst geladene Seite nennt (`kaltImAkt`: EINMAL kalt mit den Texten des Akts), mit dem Grund beim Namen
    const selbstAbwarten = (akt, wurf) => {
        if (!wurf || akt.selbstGeladen || !navigationsWurf(wurf)) return Promise.resolve();
        return new Promise((r) => {
            const z = setTimeout(r, SELBST_EREIGNIS_MS);
            selbstLaden.kam = () => (clearTimeout(z), r());
        }).then(() => void (selbstLaden.kam = null));
    };
    // DER ZUG IST ATOMAR (platz8, A134; stamm/studio-bruecke.js `zugOeffnen`): vor dem ersten Glied öffnet die Tür den Zug, jedes Glied
    // stellt nur sein Buch, nach dem letzten lesen die Leser den ganzen Zug (`zugZu`); `fehler` dort fällt wie ein Glied, das warf
    const zugAuf = () => page.evaluate(() => (typeof r.zugOeffnen === "function" ? r.zugOeffnen() : null)).catch(() => null); // prettier-ignore
    const zugZu = () =>
        page
            .evaluate(async () => (typeof r.zugSchliessen === "function" ? r.zugSchliessen() : null))
            .catch((e) => ({ fehler: `der Schluss des Zugs warf — ${String((e && e.message) || e).slice(0, 200)}` }));
    // (platz4) DER LAUFENDE TAUSCH GILT AM RAND (`tauschVorAn`): jeder Griff legt die Texte seiner Dateien VOR dem Abruf in `weltTraegt`
    // (Rand und Server der Tür lesen sie), fällt er, steht der Stand davor wieder; danach beweist er sich (`tauschTraegtNicht`): trägt die
    // Seite für eine seiner Dateien einen anderen Text als den gebrachten, ist der Griff ein Wurf beim Namen, nie „heiß getauscht“
    const gliedDateien = (arg, texte) => {
        if (arg.dateien) return arg.dateien;
        if (arg.datei) return [arg.datei];
        let M = [];
        try {
            M = JSON.parse((texte && texte["cores.manifest.json"]) || fs.readFileSync(path.join(root, "cores.manifest.json"), "utf8"));
        } catch {}
        return ["cores.manifest.json", ...((M.find((c) => c && c.id === arg.kern) || {}).scripts || [])];
    };
    const seitenTausch = async (arg, texte) => {
        const abschied = await tauschAbschied();
        const eigen = texte ? gliedDateien(arg, texte) : [];
        const getragen = await getragenFuer(arg, texte); // der Text VOR diesem Griff
        const lauf = WERKBANK_NAMEN.tauschVorAn(weltTraegt, texte, eigen);
        let o;
        try {
            o = await seitenGriff(arg, texte, getragen, eigen);
        } catch (e) {
            lauf.zurueck();
            throw e;
        }
        const seite = o.seite;
        delete o.seite;
        const falsch = o.ok && !o.ok.neuLaden ? WERKBANK_NAMEN.tauschTraegtNicht(seite, texte, eigen) : [];
        if (falsch.length) o = { fehler: WERKBANK_NAMEN.tauschTraegtNichtZeile(falsch, seite, texte), genommen: falsch };
        if (!o.ok || o.ok.neuLaden) lauf.zurueck();
        return abschied ? Object.assign(o, { abschied }) : o;
    };
    const seitenGriff = async (arg, texte, getragen, eigen) =>
        page.evaluate(
            async (id, datei, texte, getragen, eigen) => {
                const B = r._buchTexte || (r._buchTexte = new Map());
                for (const [d, t] of Object.entries(getragen)) if (!B.has(d)) B.set(d, t);
                const vorB = new Map(B); // (A134, `tauschNahm`) was die Seite vor dem Griff trug: ein Wurf danach nennt, was sie schon nahm
                const echt = window.fetch;
                const basis = decodeURIComponent(new URL(".", location.href).pathname);
                // (platz4) der Text, den der Griff für jede seiner Dateien wirklich holte — auch vorbei an `texte`, wo der Pfad nicht passt
                // (der Beweis des Tauschs, `tauschTraegtNicht`; f484a831: der Abruf kam vom Rand mit dem Text des vorigen Tauschs)
                const seite = {};
                const eigenAn = (voll) => (eigen || []).find((d) => voll === "/" + d || voll.endsWith("/" + d));
                if (texte)
                    window.fetch = async (u, o) => {
                        const voll = decodeURIComponent(new URL(typeof u === "string" ? u : u.url, location.href).pathname);
                        const p = voll.slice(basis.length), d = eigenAn(voll);
                        if (texte[p] === undefined) {
                            const a = await echt(u, o);
                            if (d && a.ok) seite[d] = await a.clone().text();
                            return a;
                        }
                        if (d) seite[d] = texte[p];
                        return new Response(texte[p], { status: 200, headers: { "Content-Type": "text/javascript" } });
                    };
                try {
                    if (datei && datei === AnazhRealm.FADEN_QUELLE.faden) return { ok: await r.fadenTausch(datei), seite };
                    return { ok: datei ? await r.stammTausch(datei) : await r.kernTausch(id), seite };
                } catch (e) {
                    // DER ORT DES WURFS (koordinator 12.12., Akt 6515/6517 an :4496: „vehicle: der heiße Weg warf — Cannot read properties
                    // of null (reading 'x')“ in drei Akten ohne Ort, vier Leser kamen in Frage): die erste Zeile des Stapels, die eine
                    // Datei der Seite nennt, als „<funktion> <datei>:<zeile>“ — sonst die erste Zeile des Stapels, wie sie steht
                    const stapel = String((e && e.stack) || "");
                    const d = /\n\s*at\s+(?:async\s+)?(?:([^\s(]+)\s+\()?https?:\/\/[^/\s]+\/([^?\s:)]+\.js)[^:\s)]*:(\d+):\d+/.exec(stapel);
                    const roh = /\n\s*at\s+([^\n]{1,120})/.exec(stapel);
                    const ort = d ? `${d[1] ? d[1].replace(/^(?:Object|AnazhRealm)\./, "") + " " : ""}${d[2]}:${d[3]}` : roh ? roh[1].trim() : "";
                    const genommen = [...B].filter(([d, t]) => vorB.get(d) !== t).map(([d]) => d);
                    const nahm = genommen.length ? ` · die Seite trug schon ${genommen.join(", ")} — es geht mit zurück` : "";
                    return { fehler: String((e && e.message) || e) + (ort ? ` · bei ${ort}` : "") + nahm, ...(genommen.length ? { genommen } : {}) }; // prettier-ignore
                } finally {
                    window.fetch = echt;
                }
            },
            arg.kern || null,
            arg.datei || null,
            texte || null,
            getragen,
            eigen || []
        );
    // DER TAUSCH IST EINE TRANSAKTION (werk23 7.12.; Wort des Schöpfers 17:0x „hotswaps in milisekunden, macher iterieren im studio, in der
    // gemeinsamenwelt nach vorn und wieder zurück tauschen bis zur abgabe … wie machen es die profis“; Koordinator 17:08, der Fall an der
    // 4496: diaet1 tauschte stamm/dirigent-regler.js fa097082 ohne `_geraeteMessungAblage`, bild-kosten rief sie in jedem Bild weiter, und
    // jedes `bild` aller Macher brach). Band: Unreal Multi-User Editing (jede Änderung ist eine Transaktion der Sitzung, das Archiv baut eine
    // neue Sitzung mit denselben Änderungen) und Argo Rollouts (fällt die Analyse, failureLimit 3, bricht der Rollout ab und die stabile
    // Revision dient weiter). Drei Teile an EINER Stelle, dem Tausch der Tür (`tausch --aus` · der Zug der Folge · das einzelne Buch):
    // 1. ATOMAR (`tauschLuecke`, vor dem ersten Griff): ein Glied, das der Tausch aus einem Buch nimmt (`AnazhRealm.<name> =` oder eine
    //    Methode der Klasse, `namenFehlen`) und das ein Buch der Welt noch ruft, ist ein Fehler der Antwort — der Tausch läuft nicht. Die
    //    Leser: der Kopf des Ladens, darüber jeder Text, den die Welt seither trägt (`weltTraegt`), darüber die neuen Texte
    // 2. SELBST-RÜCKZUG (`tauschWache` → `tauschRueckGrund`): wirft ein Bild nach dem Tausch, zeichnet die Welt nicht (die Naht HALB), ist
    //    die Mitte schwarz bei Zeichen-Rufen oder steigt die Bildzeit über das Band, tauscht DERSELBE Akt die alten Texte zurück und nennt
    //    den Grund — die Liste der Tausche und `weltTraegt` stehen wieder wie vor ihm
    // 3. DIE GESCHICHTE ÜBERLEBT DAS LADEN (`geschichte` → `geschichteSpielen`): die fremden Blobs, die beim Laden lebten (der letzte
    //    Eintrag je Datei trägt `fremd`), spielt `lade` nach dem Einrichten in EINEM Zug wieder ein — die Welt ist Linie + Geschichte
    //    (DENKWEISE Satz 8); was die Linie seither trägt, fällt still aus ihr, eine Heilung lässt sie beim Namen fallen
    const tauschLuecke = (neu) => {
        const js = Object.entries(neu || {}).filter(([d, t]) => /\.m?js$/.test(d) && typeof t === "string");
        if (!js.length) return [];
        const kopf = welt.ladeKopf || welt.kopf || gitKennung("HEAD");
        const alt = (d) => {
            return weltFassung(weltTraegt, d, kopf, (ref) => gitRuf("show", ref), ""); // eine neue Datei nimmt nichts
        };
        const ueber = new Map([...weltTraegt].filter(([d]) => /\.m?js$/.test(d)));
        for (const [d, t] of js) ueber.set(d, t);
        return namenFehlen(new Map(js.map(([d]) => [d, alt(d)])), new Map(js), (n, art) => namenLeser(n, kopf, gitRuf, art, ueber, ["stamm", "worlds", "src"])); // prettier-ignore
    };
    // DER ARBEITER BEIM ERSTEN LADEN (werk23, Koordinator 17:24): ein Faden des Gesetzes (`_gesetzFaedenJe`), dessen ERSTER Auftrag
    // seit seiner Geburt (Nummer 1 — die Fäden zählen ab 1, `_gauFrage` · `_planetAuftrag`) noch offen ist, rechnet das Laden der Welt;
    // eine Quittung hinter ihm wartet auf das Laden, nie auf den Tausch. → die Zeile beim Namen oder null (auch ohne Seite)
    const erstesLaden = () =>
        page
            .evaluate(() => {
                const aus = [];
                for (const x of typeof r._gesetzFaedenJe === "function" ? r._gesetzFaedenJe().values() : []) {
                    const p = x.pending;
                    if (p && p.size && p.has(1)) aus.push(`${x.faden} (${p.size} Aufträge offen)`);
                }
                return aus.length ? `Arbeiter noch beim ersten Laden: ${aus.join(", ")} · ${Math.round(performance.now() / 1000)} s nach dem Laden der Seite` : null; // prettier-ignore
            })
            .catch(() => null);
    const lueckeText = (l) => `ATOMAR: ${l.join(" · ")} — der Tausch läuft nicht; tausche die Leser im selben Zug mit (\`tausch <a> <b> --aus <baum>\`)`; // prettier-ignore
    // vor dem Tausch (Seite, der Loop läuft noch): die Marke der Naht, die Würfe bis hier, das Bruch-Buch, die Bildzeit der letzten Bilder
    // … und die Stoffe, die schon vorher nicht zeichneten (`stoffBruchSeite`): nur ein neuer Bruch ist des Tauschs
    const tauschWacheVor = async (wer) => Object.assign(await tauschWacheVorSeite(wer), { stoff: await page.evaluate(stoffBruchSeite).catch(() => null) }); // prettier-ignore
    const tauschWacheVorSeite = (wer) =>
        page.evaluate(async (B, offenQuelle, uhrQuelle, art, wer) => {
            const st = anazhRealm.state;
            const neben = (ms) => new Promise((ja) => setTimeout(ja, ms));
            window.__tauschNahtVor = (r._tauschZeichnet || []).slice(-1)[0] || null;
            // was vor dem Tausch schon offen stand (`ableitungOffenSeite`): die Ableitung DIESES Tauschs ist nur, was darüber liegt
            const ableitungVor = new Function(`return (${offenQuelle})`)()(null);
            // die gezeichneten Bilder (`bildUhrSeite`, dieselbe Uhr wie nach dem Tausch): höchstens `vor` in `vorMs`
            const uhr = new Function(`return (${uhrQuelle})`)();
            const z = {};
            const d = [];
            // die GPU-Fehler über dem Fenster des Vorher (`_gpuWache.n`, stoff-instanz) und was das letzte Bild zeichnete (`vorherKrank`)
            const gpuN = () => (r._gpuWache ? r._gpuWache.n | 0 : 0);
            const g0 = gpuN();
            if (__loopLaeuft()) {
                uhr(z);
                const t0 = performance.now();
                while (d.length < B.vor && performance.now() - t0 < B.vorMs) {
                    await Promise.race([new Promise(requestAnimationFrame), neben(200)]);
                    d.push(...uhr(z));
                }
            }
            const reihe = d.slice(0, B.vor);
            const s = reihe.slice().sort((a, b) => a - b);
            const ri = st.renderer && st.renderer.info && st.renderer.info.render;
            // A214: die Marke des Tauschs für die Abnahme — jede Meldung der GPU-Wache über `n` kam nach DIESEM Tausch (`m.gpuTausch`)
            window.__tauschGpu = { ...(wer || {}), n: gpuN(), um: Date.now() };
            return { wurf: (st._loopErrorCount | 0) + ((st._ketteWurf && st._ketteWurf.gesamt) | 0), loop: st._loopErrorCount | 0, bruch: r._bruchBuch ? r._bruchBuch.size : 0, bildMs: s.length ? s[s.length >> 1] : null, reihe, art, ableitungVor, gpu: gpuN() - g0, rufe: ri && d.length ? ri.drawCalls | 0 : null, dreiecke: ri ? ri.triangles | 0 : null }; // prettier-ignore
        }, TAUSCH_BAND, String(ableitungOffenSeite), String(bildUhrSeite), BILD_ART, wer || null);
    // nach dem ersten Takt (Seite): erst die Bilder der ABLEITUNG (tuer6, `ableitungOffenSeite` je TAUSCH_ABLEITUNG.blickMs über dem
    // Stand davor; geschlossen, wenn `ruhig` Blicke in Folge nichts offen sehen — das Bild des ersten ist ihr Ende), höchstens
    // TAUSCH_ABLEITUNG.ms; danach die Bilder bis zum Urteil der Naht je Buch (und mindestens `nach`), höchstens `bis` Bilder und
    // TAUSCH_NAHT_MS (die Naht urteilt nach 30, `_tauschZeichnetNach`; ein Griff ohne Naht hält die Tür so nie länger) — ein Wurf
    // beendet das Warten sofort. Die Seite liefert die Bildzeiten (`d`), das Urteil rechnet die Tür (`bildNachAbleitung`).
    // → { wurf, wurfZeile, naht, d, ableitung: { ende, endeMs, ms, offen }, leinwand, rufe } | { ruht } (der Loop steht: kein Bild urteilt)
    const tauschWacheSeite = (vor, n) => page.evaluate(tauschWacheBilder, vor, n, TAUSCH_BAND, TAUSCH_NAHT_MS, TAUSCH_ABLEITUNG, String(ableitungOffenSeite), String(bildUhrSeite), BILD_ART, String(ableitungFortschritt)); // prettier-ignore
    // die Seite liefert die Bilder, die Tür urteilt (`bildNachAbleitung`): `bildMs` der Median nach dem Ende der Ableitung, `urteilAb` das
    // erste geurteilte Bild, `ableitung.mitteMs` der Median ihrer eigenen Bilder (die Geschichte, beim Namen in der Antwort)
    const tauschWache = async (vor, n) => {
        const w = await tauschWacheSeite(vor, n);
        if (w.ruht) return w;
        const { d, ...rest } = w;
        const u = bildNachAbleitung(d, w.ableitung.ende);
        const e = w.ableitung.ende;
        const mitte = e > 0 ? d.slice(0, e).sort((a, b) => a - b)[e >> 1] : null;
        return { ...rest, bildMs: u.ms, bilder: d.length, urteilAb: u.ab, reihe: d.slice(u.ab), ableitung: { ...w.ableitung, bilder: e == null ? d.length : e, mitteMs: mitte } }; // prettier-ignore
    };
    // die Wache mit dem Schnappschuss der Mitte (`schwarzLesen`, nur bei Zeichen-Rufen) → { w, grund } — `grund` null: der Tausch bleibt
    const tauschPruefen = async (vor, n, amOrt = false) => {
        const w = await tauschWache(vor, n).catch((e) => ({ ruht: true, ungelesen: fehlerText(e).split("\n")[0] }));
        if (!w.ruht) w.stoff = await page.evaluate(stoffBruchSeite).catch(() => null);
        const hs = !w.ruht && w.rufe > 0 && w.leinwand ? await schwarzLesen(w.leinwand).catch(() => null) : null;
        // der Nerv der Wache (still bis zum Bruch): ein Urteil an einem Bild der offenen Ableitung steht laut in der Tür und in der Antwort
        // … und der Nerv der Größe: vorher und nachher dieselbe Art (`wacheGroesse`) … und der Nerv der Frist (A31b, `wacheFrist`)
        // … und das kranke Vorher (A160, `vorherKrank`): die Bildzeit urteilt nicht, laut beim Namen
        const krank = WERKBANK_NAMEN.vorherKrank(vor);
        const nerv = [wacheNachAbleitung(w), wacheGroesse(vor, w), wacheFrist(w, TAUSCH_NAHT_MS), WERKBANK_NAMEN.schwarzUhr(hs, w.rufe), krank && `die Bildzeit urteilt nicht — ${krank}${WERKBANK_NAMEN.dreieckeZeile(vor, w)}`].filter(Boolean).join(" · ") || null; // prettier-ignore
        if (nerv) (w.nerv = nerv), console.log(`[tür] ${nerv}`);
        return { w, grund: tauschRueckGrund(vor, w, hs, TAUSCH_BAND, amOrt) };
    };
    // der Rücktausch derselben Transaktion: die getauschten Griffe rückwärts auf ihre Texte davor, bei stehendem Loop → die Brüche
    const tauschZurueck = async (getauscht, vorText) => {
        const lebt = await page.evaluate(() => (__loop(), !!window.__weltLebt));
        const fehl = [];
        try {
            await zugAuf();
            for (const x of [...getauscht].reverse()) {
                const v = vorText[x.kern || x.datei];
                if (!v || Object.values(v).some((t) => typeof t !== "string")) {
                    fehl.push(`${x.kern || x.datei}: die Welt trug es vor dem Tausch nicht — kein Text, auf den es zurück kann`);
                    continue;
                }
                const o = await seitenTausch(x, v).catch((e) => ({ fehler: fehlerText(e).split("\n")[0] }));
                if (o.fehler) fehl.push(`${x.kern || x.datei}: ${o.fehler}`);
            }
            const z = await zugZu();
            if (z && z.fehler) fehl.push(`die Leser des Rücktauschs: ${z.fehler}`);
        } finally {
            if (lebt) await page.evaluate(() => __loop(true)).catch(() => {});
        }
        return fehl;
    };
    // der Stand vor einem Tausch aus dem Baum der Welt (der Zug der Folge, das einzelne Buch): je Griff die Texte, die die Welt trägt,
    // die neuen Texte des Baums (für `tauschLuecke`), die Länge der Liste und die getragenen Texte — der Rückzug stellt beide zurück
    const tauschVorStand = (liste) => {
        const M = jsonLesen("cores.manifest.json") || [];
        const dateien = (x) => (x.datei ? [x.datei] : ["cores.manifest.json", ...((M.find((c) => c && c.id === x.kern) || {}).scripts || [])]);
        const kopf = welt.ladeKopf || welt.kopf || gitKennung("HEAD");
        const text = (d) => {
            return weltFassung(weltTraegt, d, kopf, (ref) => gitRuf("show", ref), null); // die Welt trug sie nie: ihr Vorher ist nichts
        };
        const vorText = Object.fromEntries(liste.map((x) => [x.kern || x.datei, Object.fromEntries(dateien(x).map((d) => [d, text(d)]))]));
        const neu = {};
        for (const x of liste)
            for (const d of dateien(x))
                try {
                    neu[d] = fs.readFileSync(path.join(root, d), "utf8");
                } catch {}
        return { vorText, neu, n: tauschSeitLaden.length, traegt: new Map(weltTraegt) };
    };
    const tauschStandZurueck = (s) => {
        tauschSeitLaden.splice(s.n);
        weltTraegt.clear();
        for (const [d, t] of s.traegt) weltTraegt.set(d, t);
    };
    // DER KALTE TAUSCH (werk29, `kaltFrachtSetzen`): ein Tausch aus dem Baum, der nicht heiß geht (die Seite sagt `neuLaden`, sie lud sich im
    // Akt selbst, oder das Buch ist die Naht des Tauschs), lädt die Welt EINMAL mit GENAU seinen Texten — die Fracht des Seiten-Servers —,
    // nennt sich als Ladung mit Grund und liest danach an der Adresse der Seite, welchen Blob sie trägt. Bis hier: „ein Blob aus dem Baum
    // lädt die geteilte Welt nie neu“, oder die Seite lud sich selbst und kam mit der Linie an (Akt 2158). → die Antwort des Akts
    const kaltTauschen = async ({ texte, akt, aus, grund, zurueck, t0, schritte }) => {
        if (ECHT) return { fehler: `kalt: ${grund} — die Seite liest den save-server des Baums (--echt), die kalte Fracht reist dort nicht; probiere an einer Tür ohne --echt` }; // prettier-ignore
        const linie = (d) => gitKennung(`HEAD:${d}`) || null;
        const { gesetzt, geloest } = kaltFrachtSetzen(kaltFracht, texte, { autor: akt.autor, nr: akt.nr, baum: aus, grund, linie, blob: gitBlob });
        // die Liste der Tausche trägt den Akt VOR dem Laden: die Geschichte sieht ihn als letzten Tausch je Datei und spielt nie einen älteren nach
        const kopf = welt.kopf || gitKennung("HEAD");
        const bauten = Object.entries(texte).map(([d, t]) => ({ datei: d, blob: gitBlob(d, t), fremd: gesetzt.includes(d), kalt: true }));
        for (const x of bauten) {
            weltTraegt.set(x.datei, texte[x.datei]);
            tauschSeitLaden.push({ nr: akt.nr, autor: akt.autor, datei: x.datei, seit: Date.now(), kopf, blob: x.blob, amKopf: linie(x.datei), ...(x.fremd ? { fremd: { baum: aus }, kalt: grund } : {}) }); // prettier-ignore
        }
        const name = bauten.map((x) => `${x.datei} ${String(x.blob).slice(0, 8)}`).join(" · ");
        console.log(`[tür] KALTER TAUSCH Akt ${akt.nr} (${akt.autor}${zurueck ? " · zurück" : ""}): ${grund} — die Welt lädt EINMAL mit ${name}${geloest.length ? ` · die Linie für ${geloest.join(", ")}` : ""}`); // prettier-ignore
        await lade({ klasse: "kalt: Tausch ohne heißen Weg", text: `${grund} · ${name}`.slice(0, 280), autor: akt.autor });
        if (schritte) schritte.push(["kalt laden", Date.now() - t0, null]);
        await loopAus();
        const ankunft = await ankunftLesen();
        // DIE SEITE TRÄGT DIE BLOBS: je Datei, was die Seite an ihrer Adresse liest (dieselbe Quelle, aus der sie eben lud)
        const lies = await page.evaluate(async (ds) => { const o = {}; for (const d of ds) { try { const r = await fetch(d, { cache: "no-store" }); o[d] = r.ok ? await r.text() : null; } catch { o[d] = null; } } return o; }, bauten.map((x) => x.datei)).catch(() => ({})); // prettier-ignore
        const seite = Object.fromEntries(bauten.map((x) => [x.datei, typeof lies[x.datei] === "string" ? gitBlob(x.datei, lies[x.datei]) : null]));
        const falsch = bauten.filter((x) => seite[x.datei] !== x.blob);
        // DIE TREPPE DER HALBEN WELT (treppe1, `treppeVon`): die Antwort nennt, bis wann die halbe Welt im Band des Geräts stehen muss —
        // steht sie dann nicht, lädt die Treppe 1 die ganze Seite (die Fracht fällt), der Macher liest es hier statt im Log der Tür
        const V = treppeVon(treppe.stufe, { ladeS: treppeLadeS(treppe, Date.now()), dauern: treppe.dauern, halb: treppe.halb, kann: true }); // prettier-ignore
        const treppeZeile = { stufe: treppe.stufe, halb: V.halb, fristS: Math.round(V.fristMs / 1000), steht: !treppe.ab, text: treppe.ab ? `die ${V.halb ? "halbe " : ""}Welt hat ${Math.round(V.fristMs / 1000)} s ab ihrer Ladung — steht sie dann nicht, ${V.halb ? "lädt die Treppe 1 die ganze Seite, die Fracht fällt" : "lädt die Treppe 1 am Ort neu"}` : `die ${V.halb ? "halbe " : ""}Welt kam an (Treppe ${treppe.stufe})` }; // prettier-ignore
        const o = { kern: bauten.map((x) => x.datei).join(" + "), kalt: grund, neuGeladen: true, neuLaden: `kalt: ${grund}`, zug: [], takte: 0, aus, zurueck: !!zurueck, bauten, seite, ankunft, treppe: treppeZeile, schritte, stehtMs: Date.now() - t0 }; // prettier-ignore
        if (falsch.length) o.fehler = `KALT: die neu geladene Seite liest ${falsch.map((x) => `${x.datei} als ${String(seite[x.datei]).slice(0, 8)}, der Tausch trug ${String(x.blob).slice(0, 8)}`).join(" · ")}`; // prettier-ignore
        return o;
    };
    // DIE GESCHICHTE NACH DEM LADEN (Teil 3; `lade` ruft sie nach dem Einrichten, z die Zeile der Ladung → `z.geschichte`)
    const geschichteSpielen = async (z) => {
        const G = geschichte.splice(0);
        const kopf = welt.ladeKopf || gitKennung("HEAD");
        const name = (g) => `${g.datei} ${String(g.blob).slice(0, 8)} von ${g.autor}`;
        const laut = (zeile, feld) => {
            console.log(`[tür] GESCHICHTE ${zeile}`);
            z.geschichte = feld;
        };
        // DIE WAHL (`geschichteWahl`, rein): der Akt, in dem die Seite sich selbst lud (werk28), die Heilung und jede Datei, die die Linie
        // seit dem Tausch bewegte, fallen beim Namen — ihr Macher tauscht neu; was die Linie trägt, trägt die Welt schon
        const W = geschichteWahl(G, { linie: (d) => gitKennung(`${kopf}:${d}`), heilung: /Heilung/.test(String(z.klasse || "")), imAkt: z.aktNr != null ? z.aktNr : null, gefallen: new Set(zugGefallen) }); // prettier-ignore
        zugGefallen.clear();
        if (W.faellt.length) console.log(`[tür] GESCHICHTE FÄLLT: ${W.faellt.map((x) => `${name(x.g)} (${x.warum})`).join(" · ")} — ihr Macher tauscht neu`); // prettier-ignore
        // der Nerv des halben Zugs (A23): still, solange kein Akt spielt, von dem eine Datei fiel
        const halbNerv = zugHalbNerv(W.spielen, W.faellt);
        if (halbNerv) console.log(`[tür] ${halbNerv}`);
        const offen = W.spielen;
        if (!offen.length) return W.faellt.length ? void (z.geschichte = { faellt: W.faellt.map((x) => `${name(x.g)} (${x.warum})`) }) : undefined; // prettier-ignore
        const texte = Object.fromEntries(offen.map((g) => [g.datei, g.text]));
        const luecke = tauschLuecke(texte);
        if (luecke.length) return laut(`FÄLLT: ${offen.map(name).join(" · ")} — ${lueckeText(luecke)}`, { faellt: offen.map(name), fehler: lueckeText(luecke) }); // prettier-ignore
        const traegt = (d) => weltFassung(weltTraegt, d, kopf, (ref) => gitRuf("show", ref), null); // (platz3, A128) nie getragen: nichts
        const manifest = JSON.parse(texte["cores.manifest.json"] || traegt("cores.manifest.json"));
        const args = tauschArgs(texte, manifest);
        const hinText = (x) => Object.fromEntries(x.dateien.map((d) => [d, texte[d] !== undefined ? texte[d] : traegt(d)]));
        const vorText = Object.fromEntries(args.map((x) => [x.kern || x.datei, Object.fromEntries(x.dateien.map((d) => [d, traegt(d)]))])); // prettier-ignore
        const t0 = Date.now();
        const lebt = await page.evaluate(() => (__loop(), !!window.__weltLebt));
        const getauscht = [];
        let fehler = null;
        try {
            await zugAuf();
            for (const x of zugReihe(args, manifest, undefined, undefined, umzugStand((d) => texte[d], traegt))) {
                const o = await seitenTausch(x, hinText(x)).catch((e) => ({ fehler: fehlerText(e).split("\n")[0] }));
                if (o.fehler || o.ok.neuLaden) {
                    fehler = `${x.kern || x.datei}: ${o.fehler || `tauscht nicht heiß (${o.ok.neuLaden})`}`;
                    // ATOMAR SAMT DEM BUCH, DAS NEIN SAGT (tuer4): ein Buch der Wurzel setzt seinen Namensraum, BEVOR es neuLaden sagt
                    // (`_wurzelTausch`) — es geht mit zurück, sonst trägt die Seite seinen Text neben den Büchern der Linie (OMEN 18:53)
                    if ((o.ok && o.ok.neuLaden) || WERKBANK_NAMEN.tauschNahm(o)) getauscht.push(x); // (A134) der Wurf nach dem Namensraum auch
                    break;
                }
                getauscht.push(x);
            }
            if (!fehler) {
                const z = await zugZu();
                if (z && z.fehler) fehler = `die Leser des Zugs: ${z.fehler}`;
            }
            if (!fehler) {
                const t = await page.evaluate(async () => ((window.__werkWurf = null), await __werkTakt(), window.__werkWurf));
                if (t) fehler = `der erste Takt warf: ${t}`;
            }
            if (fehler) {
                await zugAuf();
                for (const x of getauscht.reverse()) await seitenTausch(x, vorText[x.kern || x.datei]).catch(() => null);
                await zugZu();
            }
        } finally {
            if (lebt) await page.evaluate(() => __loop(true)).catch(() => {});
        }
        if (fehler) return laut(`FÄLLT: ${offen.map(name).join(" · ")} — ${fehler}; die Welt steht auf der Linie`, { faellt: offen.map(name), fehler }); // prettier-ignore
        for (const x of args) for (const [d, txt] of Object.entries(hinText(x))) weltTraegt.set(d, txt);
        for (const g of offen) tauschSeitLaden.push(Object.assign(Object.fromEntries(Object.entries(g).filter(([k]) => k !== "text")), { kopf, amKopf: gitKennung(`${kopf}:${g.datei}`), wieder: Date.now() })); // prettier-ignore
        laut(`: ${offen.length} fremde Tausch(e) nach dem Laden wieder eingespielt in ${Date.now() - t0} ms — ${offen.map(name).join(" · ")}`, { gespielt: offen.map(name), ms: Date.now() - t0 }); // prettier-ignore
    };
    // DIE STIMME DER WELT IM AKT (die Probe, vorher und nachher): das Bruch-Buch, der Wurf, je Sprosse ihr Rot, die Bildzeit (Median
    // von 15 Takten der Werkbank) — gelesen in der Seite, ohne zweiten Akt
    // DIE STRÖMUNG IM AKT (fluss 32): dieselben 15 Takte tragen die Lesung `stromSeite` (Aufrufe, Dreiecke, Bücher, Stocker, Gruppen
    // im Blick) — die Probe nennt ihr Delta wie der Tausch (`stromUrteil`), ohne einen Takt mehr
    const seitenStimme = () =>
        page.evaluate(`(${seitenStimmeSeite})(${stromSeite}, ${blickKlassen}, ${gliederDerSeite})`).then(async (s) => Object.assign(await page.evaluate(BRUCH_STAND_JS), s));
    // DER RUF IM AKT (die Probe fährt ihren inneren Akt — `/eval`, `/bild`, `/schirm` — durch denselben Server, ohne die Tür ein
    // zweites Mal anzustehen): das Zeichen des haltenden Akts und das Geheimnis dieser Werkbank
    const IM_AKT_GEHEIM = require("crypto").randomBytes(12).toString("hex");
    const imAktRuf = (akt, weg, last) =>
        new Promise((ja, nein) => {
            const q = http.request({ host: "127.0.0.1", port: PORT, path: weg, method: "POST", agent: false, headers: { "Content-Type": "application/json", "x-im-akt": String(akt.nr), "x-akt-geheim": IM_AKT_GEHEIM, "x-autor": akt.autor } }, (a) => { // prettier-ignore
                let d = "";
                a.setEncoding("utf8").on("data", (c) => (d += c));
                a.on("end", () => {
                    try {
                        ja(JSON.parse(d));
                    } catch {
                        nein(new Error(`${weg} im Akt: keine Antwort (${d.length} byte)`));
                    }
                });
            });
            q.on("error", nein);
            q.end(JSON.stringify(last || {}));
        });
    // gebucht: die getauschte Fassung ist Byte für Byte die des Kopfs von jetzt — oder die des Kopfs von damals, und der von jetzt
    // trägt dieselbe Datei bis auf die Nummer der Versions-Stufe (`tauschGebuchtJe`); das Urteil je (Kopf damals, jetzt, Datei, Fassung)
    // einmal. DIE KOSTEN AN DER ÄNDERUNG (fluss 20, Gebot 7; Meister 5.12. 16:51: der Tausch-Akt der Folge hielt die Tür 65 s — fünf
    // git-Rufe je Tausch seit dem Laden, 62 Akte, ≈ 0,94 s je Ruf, die Frist riss, die Seite lud neu): `nur` (die Dateien DIESES Tauschs)
    // wählt VOR jedem git-Ruf, und die offenen Einträge fragen git zusammen — zwei Rufe, nie einer je Akt der Geschichte
    const tauschGebucht = new Map();
    let tauschGebuchtAm = null;
    // DER KOPF DES BAUMS FÜR `/akt` (fluss 24; Meister 5.12.: `/akt` kostete 68–81 ms, ein git-Ruf synchron im Faden der Tür — jeder
    // wartende Rufer fragt `/akt` je 1,5 s, sechs Wartende hielten die Tür ≈ 0,3 s je Sekunde zu, jeder Lese-Ruf stand dahinter):
    // der Kopf gilt KOPF_FRIST_MS, dann frisch — der Faden der Tür rechnet nie git für jeden Blick
    const KOPF_FRIST_MS = 2000;
    const kopfJetzt = { sha: null, um: 0 };
    const tauschBild = (nur = null) => {
        const liste = nur ? tauschSeitLaden.filter((t) => nur.includes(t.datei)) : tauschSeitLaden;
        if (!liste.length) return [];
        if (nur || Date.now() - kopfJetzt.um > KOPF_FRIST_MS) Object.assign(kopfJetzt, { sha: gitKennung("HEAD"), um: Date.now() }); // prettier-ignore
        const jetzt = kopfJetzt.sha;
        if (tauschGebuchtAm !== jetzt) (tauschGebucht.clear(), (tauschGebuchtAm = jetzt)); // der Schlüssel trägt den Kopf: ein alter ist tot
        const k = (t) => [t.kopf, t.datei, t.blob].join("|");
        const offen = [...new Map(liste.filter((t) => !tauschGebucht.has(k(t))).map((t) => [k(t), t])).values()];
        try {
            for (const [t, v] of tauschGebuchtJe(offen, jetzt)) tauschGebucht.set(k(t), v);
        } catch (e) {
            console.log(`[tür] gebucht ungelesen (${offen.length} Einträge, bleiben ungebucht): ${String(e.message || e).slice(0, 160)}`);
        }
        return liste.map((t) => ({ nr: t.nr, autor: t.autor, datei: t.datei, ...(t.methode ? { methode: t.methode } : {}), seitS: Math.round((Date.now() - t.seit) / 1000), kopf: t.kopf.slice(0, 10), blob: t.blob, gebucht: tauschGebucht.get(k(t)) === true })); // prettier-ignore
    };
    const aktBild = (a) => a && { nr: a.nr, autor: a.autor, was: a.was, id: a.id, seitS: Math.round((Date.now() - (a.seit || a.ankunft)) / 1000), ...(a.haelt && { haelt: a.haelt[a.haelt.length - 1] }) }; // prettier-ignore
    const aktZeile = (a) => `Akt ${a.nr}: ${a.autor} · ${a.was}, seit ${Math.round((Date.now() - a.seit) / 1000)} s`;
    const gliedJetzt = () => tuerWege().modul().gliedBild(tuer.glied, Date.now()); // das offene Paar: Halter, Rest, Akte (A48)
    // DAS GLIED FÄLLT MIT SEINEM MACHER (platz8, A134, scripts/lib/tuer-wege.cjs `gliedEndet`): endete der Halter der Pacht — sein Wort
    // (`/schritt lande`, `platzEnde`) oder das Urteil seines Transkripts (`platzEndeGrund`) —, gibt die Pacht Tür und Dateien frei, mit
    // dem Wortlaut seines Grunds; die Reihe bucht vorher ihre Zeit auf ihn (`reiheBuchen`)
    const gliedFaellt = (ende) => {
        const P = tuerWege().modul();
        const jetzt = Date.now();
        P.reiheBuchen(tuer.reihe, tuer.halter, tuer.glied, jetzt);
        const z = P.gliedEndet(tuer.glied, ende, jetzt);
        if (!z) return false;
        console.log(`[tür] ${z}`);
        tuer.glied = null;
        clearTimeout(tuer.gliedUhr);
        return true;
    };
    const tuerWeiter = () => {
        // DAS BUCH DER REIHE (A60, `reiheBuchen`): jeder Wartende bucht seine Zeit auf den, der ihn hielt — die Antwort nennt ihn
        const P = tuerWege().modul();
        P.reiheBuchen(tuer.reihe, tuer.halter, tuer.glied, Date.now());
        if (tuer.halter || !tuer.reihe.length) return;
        // DER GRIFF WARTET HINTER DEM HALTER (platz8, A134, `zugWartet`): ein Tausch oder eine Probe, die einen lebenden fremden Zug träfe,
        // bleibt in der Reihe mit dessen Grund und tritt ein, sobald der Halter zurücktauscht (sein Akt endet → hier), landet (`/schritt
        // lande` → hier) oder endet (dasselbe Wort, `platzEnde`; die Tür liest `platzEndeUm` bei jeder Wahl neu) — nie eine Frist. Der
        // Halter hört EINMAL, wer wartet; die Verklemmung fällt am jüngsten Wartenden (`sperrKreis`), er tritt ein und hört die Absage
        const lebend = tuer.reihe.some((a) => a.sperre) ? zugLebend() : [];
        for (const a of tuer.reihe) {
            // (A134) der offene Heil-Fall geht vor jeden Halter: kein Akt eines Machers beginnt an einem toten Bild (`heilWartet`)
            const h = WERKBANK_NAMEN.heilWartet(tuer.heilFall, a);
            const w = h || (a.sperre && lebend.length && !a.kreis ? WERKBANK_NAMEN.zugWartet(a.sperre(lebend).Z) : null);
            if (w && a.gemeldet !== w.grund) {
                a.gemeldet = w.grund;
                console.log(`[tür] Akt ${a.nr} (${a.autor} · ${a.was}) wartet hinter ${w.grund}`);
                if (h) halterMelde([a.autor], `dein „${a.was}“ wartet an :${PORT} hinter ${w.grund} — die Tür nimmt die fremden Akte auf die Linie und lädt am Ort neu, dein Akt fährt danach`); // prettier-ignore
                else halterMelde(w.auf, `${a.autor} wartet an :${PORT} mit „${a.was}“ hinter deinem Zug (${w.grund}) — lande ihn oder tausch zurück, sein Griff fährt danach`); // prettier-ignore
            }
            a.wartet = w;
        }
        const kreis = WERKBANK_NAMEN.sperrKreis(tuer.reihe.filter((a) => a.wartet).map((a) => ({ autor: a.autor, ankunft: a.ankunft, auf: a.wartet.auf, a })));
        if (kreis) ((kreis.a.wartet = null), (kreis.a.kreis = true), console.log(`[tür] Akt ${kreis.a.nr} (${kreis.a.autor}) VERKLEMMUNG mit ${kreis.auf.join(", ")} — der jüngste Wartende tritt ein`)); // prettier-ignore
        // DIE PACHT (A48, scripts/lib/tuer-wege.cjs `gliedWahl`): in einem offenen Paar tritt nur sein Halter ein, der Leser geht durch (A60) —
        // der fremde Schreiber wartet bis zur Freigabe oder zur Frist (`tuer.gliedUhr` weckt die Reihe an `glied.bis`)
        const jetzt = Date.now();
        if (P.gliedOffen(tuer.glied, jetzt)) gliedFaellt(WERKBANK_NAMEN.platzEndeGrund(tuer.glied.autor, jetzt));
        // die Vormerkung des Übergebers (A134, tuer-uebergabe.cjs vormerkWahl): hinter ihr beginnt nur die Übergabe, die Reihe reist dann mit
        const vm = require("./tuer-uebergabe.cjs").vormerkWahl(tuer.reihe, tuer.vorgemerkt, jetzt);
        if (vm && vm.i < 0) return (clearTimeout(tuer.vormerkUhr), void (tuer.vormerkUhr = setTimeout(tuerWeiter, vm.weckMs)));
        const i = vm ? vm.i : P.gliedWahl(tuer.reihe, tuer.letzter, tuer.glied, jetzt, tuerWahl);
        if (i < 0) {
            clearTimeout(tuer.gliedUhr);
            // die Uhr weckt an der Frist, spätestens alle GLIED_ENDE.pruefMs — dann fragt die Tür das Urteil seines Machers neu
            if (P.gliedOffen(tuer.glied, jetzt)) tuer.gliedUhr = setTimeout(tuerWeiter, Math.min(tuer.glied.bis - jetzt + 50, P.GLIED_ENDE.pruefMs)); // prettier-ignore
            return;
        }
        const a = (tuer.halter = tuer.reihe.splice(i, 1)[0]);
        tuer.letzter = a.autor;
        a.seit = Date.now();
        (tuer.autoren || (tuer.autoren = new Map())).set(a.autor, a.seit); // wer an der Tür wirkte (`blobHaltUrteil`)
        a.reihe = P.reiheZeile(a.seit - a.ankunft, a.halterMs);
        // (platz3, A184) NERV KERN-TAUSCH WARTET: ein Tausch oder eine Probe über 60 s vor der Tür nennt den Halter der Reihe rot
        for (const nerv of [P.gliedHaelt(tuer.glied, a, a.seit), P.reiheHaelt(a), WERKBANK_NAMEN.kernTauschWartet(a, a.seit)]) if (nerv) (tod(nerv), void page.evaluate((t) => r._bruchMelden(t), nerv).catch(() => {})); // prettier-ignore
        a.los(true);
        // die Folge ist frei, nur ihr TAUSCH und ihr STAND nicht (koordinator 4.12.: ein Tausch der Folge hielt die Tür 484 s, ihr Stand
        // wartete auf eine lebende Welt) — fällt der Tausch, lädt sie neu; fällt der Stand, steht er beim Namen
        if (!UMZUG_WEG.test(a.weg || "") && a.weg !== "/probe" && (a.autor !== "folge" || /^\/(tausch|eval)\b/.test(a.weg || ""))) a.uhr = setTimeout(() => tuerHaltLaut(a), TUER_HALT_MS); // prettier-ignore
        // der Umzug läuft zu Ende, doch er schweigt nie: je TUER_HALT_MS nennt die Welt, wer ihn hält (`umzugHalter`) — im Log, in `/akt`
        // (`halter.haelt`, die wartenden Rufer lesen es) und in seiner Antwort (`haelt`)
        else if (UMZUG_WEG.test(a.weg || "")) a.uhr = setInterval(() => umzugHaelt(a), TUER_HALT_MS);
    };
    const umzugHaelt = async (a) => {
        if (tuer.halter !== a) return;
        const h = await page
            .evaluate(() => [r._weltOffen ? r._weltOffen() : null, globalThis.__wartet || null, r._weltStand || null, r._weltWechselWartet ? { was: r._weltWechselWartet.was, s: Math.round((performance.now() - r._weltWechselWartet.seit) / 1000) } : null]) // prettier-ignore
            .then(([o, w, s, x]) => umzugHalter(o, w, s, x), (e) => `die Seite antwortet nicht (${String((e && e.message) || e).slice(0, 120)})`); // prettier-ignore
        if (tuer.halter !== a) return;
        // JEDER UMZUG HAT EIN ENDE (bruch1, `umzugEnde`): nicht nur der Tausch — die Frist ZUG_HART_MS verstrich (ein fortgegangener Rufer ist kein Ende, `zugOhneRufer`)
        const ende = umzugEnde(a, Date.now(), ZUG_HART_MS);
        if (ende) return zugFrisch(a, h, ende.grund);
        const text = `TÜR: Akt ${a.nr} (${a.autor} · ${a.was}) zieht die Welt seit ${Math.round((Date.now() - a.seit) / 1000)} s um — er läuft zu Ende; es hält: ${h}`; // prettier-ignore
        (a.haelt || (a.haelt = [])).push(text);
        console.log(`[tür] ${text}`);
        tuerLaut.push({ nr: a.nr, autor: a.autor, was: a.was, s: Math.round((Date.now() - a.seit) / 1000), um: new Date().toISOString(), haelt: h }); // prettier-ignore
        tuerLaut.splice(0, Math.max(0, tuerLaut.length - 20));
    };
    // der Zug, der nicht ankommt: abbrechen UND frisch laden (die Seite liest die Bücher des Baums, also das Ziel des Zugs) — die Antwort
    // des Akts sagt `neuGeladen` (unten im Fang des Akts), die Folge liest eine ganze Welt
    // (bruch1) jeder Umzug außer der Heilung an seiner Frist (`umzugEnde`): der Grund beim Namen, ein Wort mit Fall an Täter und Koordinator
    // Ereignis, scripts/lib/wort.cjs `fallSchluessel`), und hält der Akt die Tür nach dem frischen Lauf noch, entlässt sie ihn (`tuerAus`)
    const zugFrisch = async (a, h, grund = null) => {
        if (a.frisch) return;
        // NERV LADEN OHNE FRIST (platz5, `zugFrischNerv`): die Tür lädt einen Umzug nur an seiner Frist — still bis zum Bruch
        const nerv = zugFrischNerv(a, Date.now(), ZUG_HART_MS);
        if (nerv) (tod(nerv), void page.evaluate((t) => r._bruchMelden(t), nerv).catch(() => {}));
        // NERV TAUSCH IN DIE LADUNG (A137, `tauschLadungNerv`): der Tausch begann, als die Ladung davor nicht ankam
        const inLadung = tauschLadungNerv(a, treppe.ab);
        if (inLadung) (tod(inLadung), void page.evaluate((t) => r._bruchMelden(t), inLadung).catch(() => {}));
        const zug = /^\/tausch\b/.test(a.weg || "");
        const text = `TÜR: Akt ${a.nr} (${a.autor} · ${a.was}) ${grund ? `${zug ? "tauschte" : "zog um"} — ${grund}` : `tauschte ${Math.round((Date.now() - a.seit) / 1000)} s ohne Ankunft`} — die Welt lädt frisch (ein ${zug ? "Zug" : "Umzug"} kommt ganz an oder gar nicht; es hielt: ${h})`; // prettier-ignore
        a.frisch = text;
        clearInterval(a.uhr);
        console.log(`[tür] ${text}`);
        tuerLaut.push({ nr: a.nr, autor: a.autor, was: a.was, s: Math.round((Date.now() - a.seit) / 1000), um: new Date().toISOString(), frisch: true }); // prettier-ignore
        tuerLaut.splice(0, Math.max(0, tuerLaut.length - 20));
        try {
            const W = WL();
            const g = W.geraetHier();
            const an = [...(/^[a-z][\w-]*\d$/i.test(String(a.autor)) ? [a.autor] : []), `koordinator@${g}`];
            W.wortAnhaengen([{ w: W.wortNeu({ von: "tuer", geraet: g, an, text: `ROT WELT :${PORT} — ${text}`.slice(0, 900), stoss: true, fall: W.fallSchluessel({ klasse: "umzug", tuer: PORT, taeter: [a.autor], blobs: [String(a.nr)] }) }, Date.now()) }]); // prettier-ignore
        } catch (e) {
            console.log(`[tür] UMZUG: das Wort fiel (${fehlerText(e).split("\n")[0]}) — die Zeile steht nur hier`);
        }
        await abbrechen().catch(() => -1);
        await lade({ klasse: zug ? "Zug ohne Ankunft" : "Umzug ohne Ende", text, autor: a.autor }).catch((e) => console.log(`[tür] der frische Lauf nach Akt ${a.nr} fiel: ${fehlerText(e).split("\n")[0]}`)); // prettier-ignore
        if (tuer.halter === a) (a.verwaist = true), tuerAus(a);
    };
    // DIE HEILUNG HAT EINEN AUSGANG (fluss 42 → fluss 43): die feste Zahl (600 s nach dem Laden der Heilung, die Tür frei, die Welt hängend)
    // fiel — ihre Uhr ist die Treppe (`treppeSchritt`, die Frist des Geräts): kommt die Heilung nicht an, startet die Tür neu (Stufe 2)
    const tuerHaltLaut = async (a) => {
        if (tuer.halter !== a) return;
        // DER AKT OHNE ERGEBNIS NENNT, WAS HIELT (fluss 25; Meister 5.12.: vier Bilder von stadt 3 und wuchs 3 endeten an der Frist, der
        // Rufer las nur „hielt die Welt 60 s“): was die Seite in diesem Augenblick baut und worauf sie wartet (`umzugHalter`, dieselbe Lesung
        // wie am Umzug), in höchstens 1 s gelesen
        const h = await Promise.race([page.evaluate(() => [r._weltOffen ? r._weltOffen() : null, globalThis.__wartet || null, r._weltStand || null, r._weltWechselWartet ? { was: r._weltWechselWartet.was, s: Math.round((performance.now() - r._weltWechselWartet.seit) / 1000) } : null]).then(([o, w, s, x]) => umzugHalter(o, w, s, x), () => null), sleep(1000).then(() => null)]); // prettier-ignore
        if (tuer.halter !== a) return;
        const text = `TÜR: Akt ${a.nr} (${a.autor} · ${a.was}) hielt die Welt ${Math.round((Date.now() - a.seit) / 1000)} s — beendet (Frist ${TUER_HALT_MS / 1000} s; teile die Arbeit in Akte unter der Frist)${h ? ` — in der Seite hielt: ${h}` : " — die Seite antwortete in 1 s nicht (ihr Haupt-Faden rechnet)"}`; // prettier-ignore
        a.verwaist = true;
        if (a.laut) a.laut(text);
        const n = await abbrechen();
        console.log(`[tür] ${text} · ${n} Abbruch`);
        tuerLaut.push({ nr: a.nr, autor: a.autor, was: a.was, s: Math.round((Date.now() - a.seit) / 1000), um: new Date().toISOString() });
        tuerLaut.splice(0, Math.max(0, tuerLaut.length - 20));
        await page.evaluate((t) => r._bruchMelden(t), text).catch(() => {});
        tuerAus(a);
    };
    // DER LOOP GEHT MIT DEM AKT ZURÜCK (fluss 30; Tür 4496 6.12. 07:00–07:02: zwei `schirm`-Akte endeten an der Frist, der Loop blieb
    // aus, „DAS BILD IST TOT … der Spiel-Loop ist aus“; GTX 4490 05:47–07:20 im Ladeschirm, `getAnimationLoop()` null nach `/reload`
    // `lade(); loopAus()`, die Heilung lud zweimal neu und kreiste): wer die Welt hält, darf den Loop anhalten — wenn er sie VERLÄSST,
    // gleich wie (Ende, Frist, Rufer fort, Wurf), läuft er in der lebenden Welt wieder. EINE Stelle für jeden Akt: hier, bevor der
    // Nächste eintritt (die Seite nimmt die Rufe in ihrer Reihe, sein erster Griff kommt danach)
    const tuerAus = (a) => {
        clearTimeout(a.uhr);
        tuerWege().modul().reiheBuchen(tuer.reihe, tuer.halter, tuer.glied, Date.now()); // der Halter bucht, bevor er geht (A60)
        const fristNerv = a.seit && tuerWege().modul().bildFristHaelt(a, Date.now() - a.seit); // die Schussfrist hielt ihr Band (A60)
        if (fristNerv) (tod(fristNerv), void page.evaluate((t) => r._bruchMelden(t), fristNerv).catch(() => {}));
        if (tuer.halter === a) {
            const gabe = loopGabe(welt.lebt, a, tuer.halter);
            tuer.zuvor = { nr: a.nr, autor: a.autor, was: a.was, weg: a.weg, ende: Date.now(), laeuft: false }; // der Zeuge der Treppe (A134)
            tuer.halter = null;
            if (gabe) void Promise.race([page.evaluate(() => (window.__buehneAus && __buehneAus(), window.__loop && __loop(true))).catch(() => {}), sleep(BILD_PULS.evalMs)]); // prettier-ignore
            a.entlassen = true;
        }
        // DAS SPÄTE ENDE (takt 9; GTX Tür 4490 6.12. 14:43: ein `bild` endete an der Frist von 60 s, das Fenster blieb schwarz, bis
        // `__loop(true)` von Hand kam): die Frist entlässt den Akt, seine Arbeit rechnet in der Seite weiter und hält den Loop wieder an
        // (Bild, Schirm, Schau). Endet sie wirklich und hält keiner die Welt, läuft der Loop der lebenden Welt — wie an jedem Ende
        else if (a.entlassen && !tuer.halter && welt.lebt) void Promise.race([page.evaluate(() => (window.__buehneAus && __buehneAus(), window.__loop && __loop(true))).catch(() => {}), sleep(BILD_PULS.evalMs)]); // prettier-ignore
        else if (tuer.reihe.includes(a)) (tuer.reihe.splice(tuer.reihe.indexOf(a), 1), a.los(false));
        tuerWeiter();
    };
    // DER SPEICHER DER SEITE AM ENDE JEDES AKTS (fluss 3, 4.12.: die Meister-Welt starb 20:37 am V8-OOM „young object promotion failed“ in
    // einem Isolat von 137 MB, bei 17,7 GB freiem Commit des Systems — das Abbild, Parameter der Ausnahme 0xe0000008: Größe 0 · Grenze
    // 63,0 GB · frei 17,7 GB, partition_alloc oom.cc): die Grenze ist der Käfig der Zeiger, EIN Käfig von 4 GiB für ALLE Isolate einer
    // Seite — Haupt-Faden und jeder Faden (V8 docs heap/pointer-compression: „a single cage shared across all isolates in a process“).
    // Gelesen je Akt, ohne Mess-Lauf: der belegte Heap (`totalSize`, CDP Runtime.getHeapUsage) der Seite und jedes ihrer Fäden, die
    // Grenze der Seite (`performance.memory.jsHeapSizeLimit`, gedeckelt am Käfig), der Ort des Spielers (der Ort der Heilung) und die
    // Sprossen, die jetzt ROT stehen (das Gedächtnis des fremden Rots, `/probe`). Ein Faden, der binnen SPEICHER.fristMs nicht antwortet
    // (er rechnet), zählt als still — nie wartet die Tür auf ihn
    const SPEICHER = Object.freeze({ kaefigMb: 4096, rotAnteil: 0.75, heilAnteil: 0.9, warnMs: 300e3, fristMs: 400, stichMs: 1500, stichByte: 4194304, gcMs: 5000, messMs: 500, messDeckelMs: 15 * 60e3, abschiedMs: 3000, reiseMs: 3000 }); // prettier-ignore
    const speicher = { mb: null, je: new Map(), buecher: null, grenzeMb: null, isolate: null, isolateUm: 0, orte: [], heap: null, wache: { stufe: 0, spur: [], spurNr: null, limitMb: 0 } }; // prettier-ignore
    // DAS BUCH, DAS LIEGEN LÄSST (takt 11; Koordinator 6.12.: „einheit8 · bild: +1728 MB in 10 Akten“ — gemessen 18:22 an fünf
    // Bild-Akten: die Seite hielt nach dem Collector +41 MB, die lebende Stichprobe 10 MB; der Stand-Hub (das Minimum von 60 s des
    // belegten Heaps, gebucht beim nächsten endenden Akt) buchte einem `puffer`-Akt, der zweimal aufräumt, +342 MB): je Akt die
    // LEBENDEN Bytes je BUCH aus der Stichprobe von V8 in jedem Isolat (`heapBuecher`; Seite und jeder Faden — EIN Käfig von 4 GiB für
    // alle, V8 9.2), ihr Zuwachs seit dem Akt davor. Die Stichprobe läuft passiv ab dem ersten Akt je Isolat, alle 4 MiB eine
    // (Band: Node `v8.startSamplingHeapProfiler`, Vorgabe 512 KiB, „safe for production“ — nodejs.org/learn/diagnostics/memory);
    // stirbt ein Faden, gibt sein Buch zurück, was er hielt; antwortet einer nicht binnen `stichMs`, zählt er diesmal nicht.
    // DIE LESUNG KOSTET DIE SEITE IHRE PROBEN (netz 7.12.): `getSamplingProfile` baut und schickt den Baum aller lebenden Proben im
    // Haupt-Faden der Seite — bei 512 KiB je Probe (≈ 1000 Proben in 500 MB) stand das Bild jedes Akts 300–600 ms (trivialer
    // `eval`: 391 · 403 · 546 ms). Ein Achtel der Proben ist ein Achtel des Baums; die Zahl bleibt erwartungstreu (jede Probe zählt
    // ihren Abstand), ihr Rauschen je Akt ±4 MiB — gelesen wird ein Zurücklassen in MB, nie ein Byte
    const stich = { an: new WeakSet(), je: new Map(), hoch: new WeakMap(), aus: new WeakMap() };
    // `buchen` false (fluss 52, die Reise): nur lesen, was lebt — die Buchung des Akts (`stich.je`, gegen die der nächste Akt seinen
    // Zuwachs misst) bleibt, wie sie war; dazu `stellen`, die lebenden Bytes je Stelle im Buch („gelaende-core netzNeu:617“)
    const stichLesen = async (buchen = true) => {
        const stellen = buchen ? null : new Map();
        let frisch = 0; // Isolate, deren Stichprobe eben begann (oder die diesmal nicht antworteten)
        let seite = null; // was die Seite in diesem Akt tat (`stichSeiteWahl` → `stichSeiteZeile`)
        const karte = buchNamen();
        const ws = page.workers();
        const namen = fadenNamen(ws.map((f) => f.url()), ws.map((f) => fadenSelbst.get(f)));
        const quellen = [[kopfCdp, "seite"], ...ws.map((f, i) => [f.client, namen[i]])];
        const frist = (p) => Promise.race([p, sleep(SPEICHER.stichMs).then(() => "frist")]);
        const neu = new Map();
        await Promise.all(
            quellen.map(async ([c, name]) => {
                if (!c) return;
                if (!stich.an.has(c)) {
                    stich.an.add(c);
                    frisch++;
                    // (eine Stichprobe, die ein früherer Prozess der Tür im selben Isolat begann, läuft mit SEINEM Abstand weiter — sie
                    // endet, und die neue beginnt mit `stichByte`)
                    return void (await frist(c.send("HeapProfiler.enable").then(() => c.send("HeapProfiler.stopSampling").catch(() => null)).then(() => c.send("HeapProfiler.startSampling", { samplingInterval: SPEICHER.stichByte }))).catch(() => stich.an.delete(c))); // prettier-ignore
                }
                // die Seite nur am Wachsen (`stichSeiteWahl`): sonst trägt ihr Buch die letzte Lesung, und die Welt zeichnet durch
                let wahl = null;
                if (buchen && c === kopfCdp && stich.je.has(c)) {
                    const h = await frist(c.send("Runtime.getHeapUsage")).catch(() => null);
                    wahl = stichSeiteWahl(h && h !== "frist" ? h.totalSize : null, stich.hoch.get(c));
                    stich.hoch.set(c, wahl.hoch);
                    // die Seite trägt ihr Buch und sagt es (`stichSeiteZeile`); die Lesung nennt die Akte, über die ihr Zuwachs lief
                    seite = wahl.lesen ? { gelesen: true, wuchs: wahl.wuchs, akte: (stich.aus.get(c) || 0) + 1 } : { gelesen: false, wuchs: wahl.wuchs, akte: (stich.aus.get(c) || 0) + 1 }; // prettier-ignore
                    stich.aus.set(c, wahl.lesen ? 0 : seite.akte);
                    if (!wahl.lesen) return void neu.set(c, stich.je.get(c));
                }
                const t0 = Date.now();
                const p = await frist(c.send("HeapProfiler.getSamplingProfile")).catch(() => (stich.an.delete(c), null));
                const nerv = stichSeiteNerv({ wahl, ms: Date.now() - t0 });
                if (nerv) (console.log(`[tür] ${nerv}`), void page.evaluate((t) => window.anazhRealm && anazhRealm._bruchMelden && anazhRealm._bruchMelden(t), nerv).catch(() => {})); // prettier-ignore
                if (p && p !== "frist") {
                    neu.set(c, heapBuecher(p.profile, karte, name));
                    if (stellen) heapBuecher(p.profile, karte, name, true).forEach((x, k) => stellen.set(k, (stellen.get(k) || 0) + x)); // prettier-ignore
                } else if (p === "frist" && stich.je.has(c)) neu.set(c, stich.je.get(c));
            })
        );
        const d = new Map();
        const buche = (m, v) => m && m.forEach((x, b) => d.set(b, (d.get(b) || 0) + v * x));
        for (const [c, m] of neu) if (stich.je.has(c)) (buche(m, 1), buche(stich.je.get(c), -1));
        for (const [c, m] of stich.je) if (!neu.has(c) && !quellen.some(([q]) => q === c)) buche(m, -1); // der Faden ging, sein Buch gab zurück
        if (buchen) stich.je = neu;
        const lebt = new Map();
        for (const m of neu.values()) m.forEach((x, b) => lebt.set(b, (lebt.get(b) || 0) + x));
        return { d, lebt, stellen, frisch, seite };
    };
    // EINE LESUNG JE AKT (fluss 49): was der Akt liegen ließ, gelesen EINMAL — vor seiner Antwort (neben der Uhr des Bilds, `wirkung`
    // trägt es zum Macher) und gebucht danach (`speicherZeile`: die Zeile im Log, `speicher.je`); dieselbe Zusage für beide Leser
    // → Promise<{ mb, buecher, B } | null>
    const aktLiegen = (akt) =>
        akt.liegen ||
        (akt.liegen = stichLesen().then(
            (B) => (B ? { mb: [...B.d.values()].reduce((a, x) => a + x, 0) / 1048576, buecher: buchZeile(B.d, 1048576), seite: B.seite, B } : null),
            () => null
        ));
    // DER SCHNAPPSCHUSS DER LEINWAND (`schwarzUrteil`): die Mitte der Leinwand `[x, y, w, h]` (CSS-Pixel) auf SCHWARZ.breite px, als PNG
    // vom Compositor (`leinwandMitte`, ohne Ausschnitt — die Ansicht bleibt, wie sie ist) — ist es schwarz, folgt das nächste Bild, bis
    // SCHWARZ.folge; jedes höchstens SCHWARZ.fristMs (ein verdeckter Tab zeichnet nicht: dann ungelesen, nie ein Urteil)
    // → [{ mittel, max, n, nullN }] | null
    let schnappKlein = 0; // wie oft in Folge die Tür die Seite klein sah (`kleinStufe`)
    let schnappOffen = null; // das offene kleine Bild dieser Tür (`schnappWahl`)
    const schwarzLesen = async ([x, y, w, h]) => {
        if (!(w > 1 && h > 1) || !kopfCdp) return null;
        const wahl = schnappWahl([x, y, w, h], schnappOffen);
        if (wahl === "warten") return null;
        if (wahl === "heilen") {
            const stufe = kleinStufe(++schnappKlein);
            const mass = `${Math.round(w)} × ${Math.round(h)} px`;
            if (stufe === "fenster") {
                // der Weg von `werkbank fenster` (scripts/lib/schirm-proben.cjs `fensterStellen`): das Fenster, das die Seite trug, sonst das
                // des Befehls; binnen der Frist eines Werkzeug-Akts
                const vp = page.viewport();
                const [fw, fh] = vp && vp.width >= SCHWARZ.heilPx && vp.height >= SCHWARZ.heilPx ? [vp.width, vp.height] : SP.FENSTER_VORGABE;
                const t0 = Date.now();
                const fehler = await SP.fensterStellen(page, fw, fh, SCHWARZ.heilMs).then(() => null, (e) => fehlerText(e).split("\n")[0].slice(0, 120)); // prettier-ignore
                console.log(`[tür] DIE SEITE IST KLEIN (${mass}): die Tür stellt das Fenster wie \`werkbank fenster ${fw} ${fh}\` — ${fehler ? `der Weg warf: ${fehler}` : `die Leinwand steht wieder ${fw} px breit (${Date.now() - t0} ms)`}; bleibt sie klein, nimmt die Tür einen neuen Browser`); // prettier-ignore
            } else if (stufe === "browser") {
                void heilen(`DIE SEITE BLEIBT KLEIN (${mass}) nach dem Weg von \`werkbank fenster\` — Browser und Seite neu`, { browser: true }); // prettier-ignore
            } else if (stufe === "rot") {
                const z = `ROT: DIE SEITE IST KLEIN (${mass}) auch nach Fenster und neuem Browser — ein Weg außerhalb der Werkbank stellt die Ansicht klein (kein Weg der Werkbank fragt einen Ausschnitt, \`mitteWeg\`)`; // prettier-ignore
                console.log(`[tür] ${z}`);
                void page.evaluate((t) => window.anazhRealm && window.anazhRealm._bruchMelden && window.anazhRealm._bruchMelden(t), z).catch(() => {}); // prettier-ignore
            }
            return null;
        }
        schnappKlein = 0; // die Seite hat ihre Größe: ein neues Schrumpfen ist ein neuer Fall
        const c = kopfCdp;
        const s = { send: (m, p) => c.send(m, p), auf: (h) => (c.on("Page.screencastFrame", h), () => c.off("Page.screencastFrame", h)) };
        const t0 = Date.now();
        let warf = null;
        const p = leinwandMitte(s, [x, y, w, h], { breite: SCHWARZ.breite, folge: SCHWARZ.folge, fristMs: SCHWARZ.fristMs, weiter: (hh) => hh.nullN / hh.n >= SCHWARZ.anteil }).catch((e) => ((warf = fehlerText(e).split("\n")[0].slice(0, 120)), null)); // prettier-ignore
        schnappOffen = p;
        try {
            const hs = await p;
            // (platz1, A5a zu) UNTER DEM LADESCHIRM LIEST DIE MITTE DEN SCHIRM (schwarzUrteil urteilt dort nicht, orhangStill richtet)
            // (platz6 A158) und DIE HÖHE DER SONNE (sin, `_sonnenRichtung` — die Bahn von Licht und Himmel): unter der bürgerlichen
            // Dämmerung darf das Bild dunkel sein, tot ist dann nur ein Bild, in dem nichts lebt (`schwarzUrteil`, `SCHWARZ.nachtSin`)
            const seite = hs && (await page.evaluate(() => { const r = window.anazhRealm; let sonne = null; try { sonne = r && r._sonnenRichtung ? r._sonnenRichtung().y : null; } catch (e) { sonne = null; } return { vh: !!(r && r._ladeschirmSteht && r._ladeschirmSteht()), sonne }; }).catch(() => null)); // prettier-ignore
            if (seite) for (const h of hs) if (h) (h.vorhang = seite.vh || undefined), (h.sonne = Number.isFinite(seite.sonne) ? seite.sonne : undefined); // prettier-ignore
            // EINE Zeile je Tür, wenn das kleine Bild kommt, und EINE, wenn es SCHWARZ.ungelesen Mal in Folge ausbleibt (nie still taub)
            if (hs && !schnappStand.kam) (schnappStand.kam = true), console.log(`[tür] das kleine Bild der Mitte kommt vom Compositor (Screencast, ${hs[0].n} Pixel, ${Date.now() - t0} ms) — kein Ausschnitt, die Ansicht bleibt ${Math.round(w)} × ${Math.round(h)}`); // prettier-ignore
            schnappStand.aus = hs ? 0 : schnappStand.aus + 1;
            if (schnappStand.aus === SCHWARZ.ungelesen) console.log(`[tür] DAS KLEINE BILD BLEIBT AUS: ${SCHWARZ.ungelesen} Akte in Folge ohne Bild des Compositors binnen ${SCHWARZ.fristMs} ms${warf ? ` (zuletzt warf es: ${warf})` : ""} — das schwarze Bild bleibt ungelesen`); // prettier-ignore
            return hs;
        } finally {
            if (schnappOffen === p) schnappOffen = null;
        }
    };
    // ob das kleine Bild in dieser Tür schon kam, wie oft es in Folge ausblieb, Luma und Schwarz der letzten Mitte, und DAS URTEIL DER
    // LETZTEN MITTE (wache1, `/akt` → `schwarz`): { tot, luma, schwarz, um, akt, tausch } — die Wache des Geräts liest es im eigenen Takt
    const schnappStand = { kam: false, aus: 0, mitte: null, urteil: null, leinwand: null };
    // DIE GESCHICHTE DES BODENS JE AKT (wache1): die jüngsten Akte, die die Welt bleibend änderten — `/akt` → `erdbau`, die Wache spricht sie
    // beim Autor aus (`erdbauLebt`); der Spieler des Schöpfers gräbt nie in einem Akt
    const erdbauBuch = [];
    // DER TÄTER-KANDIDAT EINES TOTEN BILDS: der letzte Tausch seit dem Laden (Akt, Autor, seine Dateien) → die Zeile
    const tauschLetzt = () => {
        const n = Math.max(0, ...tauschSeitLaden.map((t) => t.nr || 0));
        const l = tauschSeitLaden.filter((t) => n > 0 && t.nr === n);
        return l.length ? { nr: n, autor: l[0].autor, dateien: l.map((t) => t.datei) } : null;
    };
    // (platz1, A5a zu) DER TAUSCH VOR DEM FALL: der jüngste Tausch der letzten `ms` (ein Tausch-Akt hält die Tür ≈ 25 s, der Schlag
    // danach sieht den Fall binnen eines Takts) — älter ist er kein Täter, der Fall kam ohne Tausch (`weltHeilen` lädt dann am Ort neu)
    const TAUSCH_VOR_FALL_MS = 30e3;
    const tauschFrisch = (ms) => {
        const l = tauschSeitLaden.filter((t) => t.nr > 0 && Date.now() - (t.wieder || t.seit) <= ms);
        return l.length ? Math.max(...l.map((t) => t.nr)) : null;
    };
    const tauschKandidat = () => {
        const l = tauschLetzt();
        return l ? `der letzte Tausch, Akt ${l.nr} (${l.autor}): ${l.dateien.join(", ")}` : "kein Tausch seit dem Laden der Seite";
    };
    // DAS SCHWARZ-URTEIL BLEIBT STEHEN, BIS EIN BILD ES WIDERLEGT (wache1; Radeon 8.12. 23:26:40: „DAS BILD IST TOT … am Ende von Akt 3214“
    // stand nur in der Antwort des Akts und im Log — die Welt blieb schwarz, bis der schirm des Koordinators es fand): jedes kleine Bild der
    // Mitte bucht sein Urteil; der Akt, der es zuerst schwarz sah, bleibt beim Urteil, bis ein Bild es widerlegt. `hs` die Helligkeiten,
    // `rufe` die Zeichen-Rufe, `akt` { nr, autor, was } | null (der Herzschlag liest nach, ohne eigenen Akt)
    const schwarzBuchen = (hs, rufe, akt) => {
        const m = mitteWert(hs);
        if (!m) return;
        const tot = schwarzUrteil(hs, rufe);
        const uhr = WERKBANK_NAMEN.schwarzUhr(hs, rufe); // der Nerv der Uhr (A158): still, solange die Sonne gelesen ist
        if (uhr) console.log(`[tür] ${uhr}`);
        const vor = schnappStand.urteil && schnappStand.urteil.tot ? schnappStand.urteil : null;
        schnappStand.urteil = { tot, luma: m.luma, schwarz: m.schwarz, um: Date.now(), akt: tot && vor ? vor.akt : akt, tausch: tot && vor ? vor.tausch : tauschLetzt(), seit: tot ? (vor ? vor.seit : Date.now()) : null }; // prettier-ignore
    };
    const sprossenRot = new Map(); // je Sprosse der letzte Augenblick, an dem die Welt sie ROT trug (`speicherLesen`, `/probe`)
    const speicherLesen = async () => {
        const frist = (p) => Promise.race([p.catch(() => null), sleep(SPEICHER.fristMs).then(() => null)]);
        const [kopf, w] = await Promise.all([
            frist(kopfCdp.send("Runtime.getHeapUsage")),
            frist(page.evaluate(() => {
                // der Ort der Heilung nur aus einer STEHENDEN Welt (fluss 46): kein Ladeschirm, kein Wechsel am Ort, die Ankunft steht —
                // eine ankommende oder doppelt gebootete Seite trägt den Spieler am Ursprung (OMEN 7.12. 00:22:57 „am Ort 0 0“)
                const p = window.st && st.playerMesh && st.playerMesh.position;
                const A = window.r && typeof r._ankunftStufenBild === "function" ? r._ankunftStufenBild(1)[0] : null;
                const steht = !!(window.r && !r._weltTausch && !(typeof r._ladeschirmSteht === "function" && r._ladeschirmSteht()) && (!A || A.steht != null)); // prettier-ignore
                const rot = [...((window.r && r._sprossenStand) || new Map())].filter(([, s]) => s && !s.schweigt && s.rot && s.rot.length).map(([id]) => id); // prettier-ignore
                // die Welt, die sie trägt (A83): der Reise-Satz ihres Teils der Erde, Kennung und Saat — das Erbe der Wiederkehr
                const t = steht && typeof r._gelaende === "function" && r._gelaende().ort ? r._gelaende().ort.teil : null;
                const m = steht && r.state && r.state.worldMeta;
                const welt = m ? { reise: t && Number.isFinite(t.breite) ? `reise ${t.breite} ${t.laenge}` : null, welt: m.worldId != null ? String(m.worldId) : null, saat: m.seed != null ? m.seed : null } : null; // prettier-ignore
                return { adresse: steht && typeof r._reiseOrtSchluessel === "function" ? r._reiseOrtSchluessel() : null, ort: steht && p && Number.isFinite(p.x) ? [Math.round(p.x), Math.round(p.z)] : null, blick:steht && Number.isFinite(st.yaw) && Number.isFinite(st.pitch) ? [st.yaw, st.pitch] : null, grenze: performance.memory ? performance.memory.jsHeapSizeLimit : null, rot, welt }; // prettier-ignore
            })),
        ]);
        if (!kopf) return null;
        const H = await heapLesen(kopf);
        const faeden = H.faeden;
        // der Stand ist (Adresse, x, z) (A162): gemerkt nur, wo die Seite steht, mit der Adresse, an der sie stand
        if (w && w.ort) [heil.ort, heil.blick, heil.welt, heil.adresse] = [w.ort, w.blick, w.welt || heil.welt, w.adresse || null];
        if (w) for (const id of w.rot) sprossenRot.set(id, Date.now());
        const grenze = Math.min(SPEICHER.kaefigMb, w && w.grenze ? w.grenze / 1048576 : SPEICHER.kaefigMb);
        return { mb: H.mb, seite: H.seite, faeden: faeden.length, still: faeden.filter((h) => !h).length, grenze, isolate: H.isolate }; // prettier-ignore
    };
    // die Heaps je Isolat mit Namen (CDP, ohne die Seite zu fragen — liest auch mitten im Tausch): `kopf` die Lesung der Seite, sonst gelesen
    const fadenSelbst = new WeakMap(); // je Faden aus einem Blob sein `self.name` (einmal gefragt)
    const heapLesen = async (kopf, gehalten = false, fristMs = SPEICHER.fristMs) => {
        const frist = (p) => Promise.race([p.catch(() => null), sleep(fristMs).then(() => null)]);
        // `gehalten`: das Lebende (belegt + Puffer) statt der Seiten des Isolats — gelesen nach dem Collector (`speicherGehalten`)
        const mb = (h) => (h ? (gehalten ? h.usedSize + (h.backingStorageSize || 0) : h.totalSize) / 1048576 : 0);
        const ws = page.workers();
        const [k, ...faeden] = await Promise.all([kopf || frist(kopfCdp.send("Runtime.getHeapUsage")), ...ws.map((f) => frist(f.client.send("Runtime.getHeapUsage")))]); // prettier-ignore
        if (!k) return null;
        // ein Faden, der in der Frist nicht antwortet (er rechnet gerade), wird beim nächsten Lesen wieder gefragt — gemerkt wird nur ein
        // Name (21:16: 19 Fäden „blob OHNE NAMEN“ nach `reise heim` — eine im Ortswechsel verfallene Frage hielt den Namen für immer leer)
        await Promise.all(ws.filter((f) => /^blob:/.test(f.url()) && !fadenSelbst.has(f)).map((f) => frist(f.evaluate(() => self.name || null)).then((n) => n && fadenSelbst.set(f, n)))); // prettier-ignore
        const namen = fadenNamen(ws.map((f) => f.url()), ws.map((f) => fadenSelbst.get(f)));
        const isolate = [{ name: "seite", mb: mb(k) }, ...ws.map((f, i) => ({ name: namen[i], mb: faeden[i] ? mb(faeden[i]) : null }))];
        // DAS NETZ JE ISOLAT (fluss 54): die gehaltene Lesung (die Reise) fragt jedes Isolat nach seinem Netz-Gedächtnis (gelaende-core
        // `netzGedaechtnis`, eine reine Lesung des Kerns: Knoten je Ebene, Netze, Erneuerungen) — `/akt` speicher.orte[].knoten und die
        // Zeile jeder Reise nennen es; die Obergrenze des Netzes (`NETZ_DECKEL`) misst sich an dieser Zahl
        if (gehalten) {
            const netz = () => { const G = self.__gelaendeCore; return G && typeof G.netzGedaechtnis === "function" ? G.netzGedaechtnis() : null; }; // prettier-ignore
            const N = await Promise.all([frist(page.evaluate(netz)), ...ws.map((f) => frist(f.evaluate(netz)))]);
            N.forEach((n, i) => n && (isolate[i].netz = n));
            speicher.netz = new Map(isolate.filter((x) => x.netz).map((x) => [x.name, x.netz]));
        }
        // die Seite in den Einheiten ihrer Grenze (A148): `belegtMb` der V8-Heap (`usedSize`, Chromiums used_heap_size — was gegen
        // heap_size_limit läuft), `gehaltenMb` dazu die Puffer außerhalb des Heaps (`backingStorageSize`, ArrayBuffer der Geometrie)
        const seiteMb = { belegtMb: k.usedSize / 1048576, gehaltenMb: (k.usedSize + (k.backingStorageSize || 0)) / 1048576 };
        return { mb: isolate.reduce((s, x) => s + (x.mb || 0), 0), seite: mb(k), seiteMb, faeden, isolate };
    };
    // DER SPEICHER DES TAUSCHS (fluss 30): vor dem ersten Griff eine Lesung, während des Tauschs je SPEICHER.messMs eine (die Spitze), nach
    // dem ersten Takt die letzte — die Antwort trägt `speicher { vorMb, spitzeMb, nachMb, isolate }` (`speicherFalte`)
    // `abschied` (takt 12, `tauschAbschied`): was die Naht vor dem ersten Griff hergab — die Antwort nennt es in ihrer Zeile
    let seiteNachSammeln = null; // {mb: {belegtMb, gehaltenMb}, kaefigMb, um} — Seite und Käfig nach dem Collector des letzten Tauschs (A148, A250)
    // DIE WACHE DER GRENZE LIEST JEDE LESUNG (platz54 A250, Koordinator 18.12. 18:55: zwei V8-OOM an :4496 ohne Stoß davor — der freie
    // Takt kehrte um, solange ein Akt die Tür hielt, und las die Seite allein, nie die Fäden im selben Käfig): jede Lesung des Heaps —
    // der freie Takt alle 15 s auch unter einem Halter, der Messer des Tauschs alle SPEICHER.messMs, die Naht nach dem Collector — geht
    // durch `heapLesungKaefig` → `heapGrenzeUrteil`; je Tausch EINE Spur mit dem Käfig nach dem Collector desselben Tauschs; über 85 %
    // EIN Stoß je 5-%-Stufe. Band: V8 `AddNearHeapLimitCallback` — der Ruf VOR der Grenze. `/akt` → speicher.heap
    const heapWache = (H) => {
        const W8 = speicher.wache;
        const lesung = WERKBANK_NAMEN.heapLesungKaefig(H, SPEICHER.kaefigMb, W8.limitMb);
        if (!lesung) return;
        if (lesung.mb < 0.7 * lesung.limitMb && W8.stufe) [W8.stufe, W8.spur] = [0, []]; // die Welt lud kalt
        const t = tauschSeitLaden[tauschSeitLaden.length - 1];
        const s = seiteNachSammeln;
        if (t && W8.spurNr !== t.nr && s && s.um >= t.seit && s.kaefigMb > 0) (W8.spurNr = t.nr), W8.spur.push({ autor: t.autor, was: t.datei, mb: Math.round(s.kaefigMb) }); // prettier-ignore
        speicher.heap = { ...lesung, prozent: Math.round((100 * lesung.mb) / lesung.limitMb), um: Date.now(), spur: W8.spur.slice(-8) };
        const hg = WERKBANK_NAMEN.heapGrenzeUrteil(lesung, W8.spur);
        if (!hg || W8.stufe >= hg.stufe) return;
        W8.stufe = hg.stufe;
        console.log(`[tür] ${hg.zeile}`);
        try {
            const W = require("./wort.cjs");
            const g = W.geraetHier();
            W.wortAnhaengen([{ w: W.wortNeu({ von: `tuer-${PORT}`, geraet: g, an: [`koordinator@${g}`], text: `:${PORT} ${hg.zeile}`, stoss: true }, Date.now()) }]); // prettier-ignore
        } catch (e) {
            console.log(`[werkbank] der Stoß der Heap-Grenze warf: ${fehlerText(e).split("\n")[0]}`);
        }
    };
    const speicherMesser = async (abschied = null) => {
        const L = [];
        let liest = null; // die laufende Lesung — nie zwei zugleich
        const nimm = () => liest || (liest = heapLesen().catch(() => null).then((h) => ((liest = null), h && (L.push(h), heapWache(h))))); // prettier-ignore
        await nimm();
        const uhr = setInterval(() => void nimm(), SPEICHER.messMs);
        const deckel = setTimeout(() => clearInterval(uhr), SPEICHER.messDeckelMs);
        // DIE NAHT AM ENDE DESSELBEN TAUSCHS (A63, `heapJeTausch`): nach der letzten Lesung sammelt die Tür in jedem Isolat und liest,
        // was bleibt — bis hier stand der Hub (OMEN 14.12.: 965 → 1 815 MB) bis zum nächsten Griff, ein ruhender Faden gab ihn nie her
        let gesammelt = null;
        return {
            nach: async () => {
                await liest;
                await nimm();
                clearInterval(uhr);
                const t = Date.now();
                await sammeln();
                const g = await heapLesen().catch(() => null);
                // die Seite nach dem Collector gegen die Seite nach dem Collector des VORIGEN Tauschs (A148): erst das ist, was ein Tausch
                // liegen lässt — der Hub vor der Sammlung ist Müll, den die Grenze nie sieht
                if (g) gesammelt = { mb: g.mb, isolate: g.isolate, ms: Date.now() - t, seite: g.seiteMb, seiteVorher: seiteNachSammeln && seiteNachSammeln.mb }; // prettier-ignore
                if (g) (seiteNachSammeln = { mb: g.seiteMb, kaefigMb: g.mb, um: Date.now() }), heapWache(g);
                abschiedUm = Date.now(); // der nächste Griff desselben Zugs findet gesammelt vor
            },
            ende: () => (clearInterval(uhr), clearTimeout(deckel), speicherFalte(L, abschied, gesammelt)),
        };
    };
    // DER COLLECTOR IN JEDEM ISOLAT (die Seite und jeder Faden — EIN Käfig von 4 GiB für alle): der EINE Griff des Aufräumens; Leser
    // die Reise (`speicherGehalten`), die Schwelle (`speicherZeile`) und die Naht des Tauschs (`tauschAbschied`)
    const sammeln = () => {
        const gc = (c) => Promise.race([c.send("HeapProfiler.collectGarbage").catch(() => null), sleep(SPEICHER.gcMs)]);
        return Promise.all([gc(kopfCdp), ...page.workers().map((f) => gc(f.client))]);
    };
    // DER SPEICHER DER REISE (takt 7; Schöpfer 6.12.: „wir speichern, entfalten dinge aus dem samen die der ort trägt aber der
    // bildschirm nicht sieht“ — die Meister-Welt starb 13:12 am V8-OOM nach zwei Reisen Markt ↔ Nami): vor und nach jedem Umstellen
    // räumt die Werkbank in JEDEM Isolat auf (HeapProfiler.collectGarbage) und liest, was lebt — die Antwort von `umstellen` nennt,
    // was die Reise entfaltete und was der verlassene Ort zurückgab (`speicherReise`), `/akt` je Ort den Stand seiner Ankunft
    // DER HALTER DES RESTS (fluss 52; Meister 7.12. 04:27: Ort „-3695 -942“ Ankunft 1 473 → zuletzt 2 009 MB, Rest 536 MB — wer ihn
    // hielt, stand nirgends): dieselbe Lesung trägt die Seite, aus der sie kommt (`herkunft`, eine Rückkehr misst nur in DERSELBEN
    // Seite), die lebenden Bytes je Buch (die Stichprobe nach dem Collector, ohne die Buchung des Akts zu verschieben) und die GPU je
    // Art (r184 `renderer.info.memory`: Texturen, Puffer, Speicher-Puffer, Programme in Bytes) — `speicherReise` nennt beim Rest den
    // Halter. Band: Unreal Texture Streaming — ein festes Budget (`r.Streaming.PoolSize`, Vorgabe 1 000 MB), nie die Summe der Orte
    const speicherGehalten = async () => {
        await sammeln();
        // der Haufen ZUERST, die Stichprobe danach (Meister 4496 7.12. 05:02: beide zugleich — `getSamplingProfile` baut seinen Baum im
        // Haupt-Faden der Seite, `getHeapUsage` riss seine Frist von 400 ms, und die Reise trug zweimal keinen Speicher). Auch allein riss
        // sie (05:10, an 3000 -2500: der Collector aller Isolate davor, das Bild der Ankunft hält den Faden über 1 s) — die Reise liest
        // selten und wartet SPEICHER.reiseMs, die Lesung je Akt bleibt bei `fristMs`
        const H = await heapLesen(null, true, SPEICHER.reiseMs).catch(() => null);
        if (!H) return null;
        const B = await stichLesen(false).catch(() => null);
        const S = await page.evaluate(SPEICHER_SEITE).catch(() => null);
        // die Bücher gelten nur, wenn jedes Isolat seine Stichprobe schon trug (`frisch`: eben begonnen — sie zählte noch nichts), und
        // nur gegen eine Lesung derselben Stichprobe (`stich`: jede Tür beginnt sie neu — ihr Prozess)
        const buch = B && B.frisch <= 1; // ein neuer Faden allein (er zählt 0) nimmt der Reise die Bücher nicht
        return Object.assign(H, { herkunft: S ? S.herkunft : null, gpu: S ? S.gpu : null, buecher: buch ? B.lebt : null, stellen: buch ? B.stellen : null, stich: process.pid }); // prettier-ignore
    };
    // EIN TAUSCH GIBT HER, WAS ER ERSETZT (takt 12; Worte des Schöpfers 6.12. ≈ 15:07 „… schlau handelt, nicht speicher überfüllt,
    // ram etc.“): bevor ein Tausch Neues baut, gibt die Seite her, was die Tausche und Akte davor ersetzten — der Collector läuft in
    // JEDEM Isolat (`sammeln`). Gemessen an der 4496 (6.12.): die Ableitung des Tauschs in Akt 513 hob die Seite von 1 104 auf
    // 2 561 MB (Akt 514), 60 s später standen ohne einen Griff 1 230 MB — der Hub war Müll, den kein Isolat sammelte: jedes urteilt
    // nach SEINEM Heap, keines nach dem EINEN Käfig aller (V8 docs heap/pointer-compression); ein zweiter Tausch in dieser Minute baute
    // auf ihn (OMEN 17:58: V8-OOM 8 s nach zwei Zügen im Abstand von 4 s; Akt 483, ein Tausch-Paar: 951 → 2 113 MB). Der Vorversuch im
    // Node-Faden (`fadenWieImSpiel`, gelaende-core dreimal per `kern-neu`): 0 von 3 alten Fassungen leben — kein Halter hält das alte
    // Buch, es fehlte nur der Collector an der Naht. Band: Chrome sammelt für eine Messung aller Isolate erst nach 20 s
    // (web.dev „measureUserAgentSpecificMemory“: „forces a garbage collection after a timeout … 20 seconds“); Unity Manual „Garbage
    // collection best practices“: gesammelt wird an der Naht, an der das Alte geht (der Ladeschirm), nie mitten im Spiel. Je Folge von
    // Griffen ohne Takt dazwischen (die Bücher EINES Zugs) EINMAL: nach einem Abschied hält SPEICHER.abschiedMs den nächsten zurück.
    // → { vorMb, nachMb, ms } (belegt vor und nach dem Collector) oder null
    let abschiedUm = 0;
    const tauschAbschied = async () => {
        if (Date.now() - abschiedUm < SPEICHER.abschiedMs) return null;
        const t = Date.now();
        const vor = await heapLesen().catch(() => null);
        await sammeln();
        const nach = await heapLesen().catch(() => null);
        abschiedUm = Date.now();
        return vor && nach ? { vorMb: Math.round(vor.mb), nachMb: Math.round(nach.mb), ms: abschiedUm - t } : null;
    };
    // DIE ANKUNFT IN STUFEN (takt 8): die jüngste Ankunft der Seite (`_ankunftStufenBild`) — in der Antwort jedes Akts, der den Ort
    // wechselt (`umstellen`, `reload`, ein kalter `tausch`): was zur Antwort schon steht, mit Sekunden; `/akt` → `ankunft` folgt ihr
    const ankunftLesen = () => Promise.race([page.evaluate(() => (typeof r._ankunftStufenBild === "function" ? r._ankunftStufenBild(1)[0] || null : null)).catch(() => null), sleep(1000).then(() => null)]); // prettier-ignore
    // die Zeile des Akts und sein Urteil: das Delta gegen den Akt davor, je Autor · Befehl summiert (`/akt` nennt die größten — der Täter
    // des Wachstums beim Namen); über der Schwelle (SPEICHER.rotAnteil des Käfigs: das letzte Viertel trägt den Zuwachs eines Akts und die
    // Evakuierung des Mark-Compact, an der die Seite starb) hört es jeder Macher, über SPEICHER.heilAnteil ROT mit Autor und Befehl — die
    // Werkbank lädt die Welt am Ort neu, BEVOR sie stirbt
    const speicherZeile = async (akt) => {
        let s = await speicherLesen().catch(() => null);
        if (!s) return "";
        // WAS STEHT, NICHT DER HUB (fluss 4; Meister 4.12.: die Tür zeigte 21:41:09 2 783 MB, 21:41:42 1 731 — über 1 GB fiel mit dem
        // Aufräumen in 30 s): die Zeile je Autor rechnet am STAND (das Minimum der Lesungen der letzten SPEICHER.standMs), nie am Hub eines
        // Akts; und bevor die Schwelle die Welt neu lädt, räumt die Werkbank selbst auf (HeapProfiler.collectGarbage in Seite und Fäden)
        // und urteilt über das, was danach steht
        if (s.mb >= SPEICHER.rotAnteil * s.grenze && akt.weg !== "/heilen") {
            await sammeln();
            s = (await speicherLesen().catch(() => null)) || s;
        }
        // was der Akt liegen ließ: die lebenden Bytes je Buch seit dem Akt davor (`aktLiegen` — dieselbe Lesung, die seine Antwort trug)
        const L = await aktLiegen(akt);
        const B = L && L.B;
        const MB = 1048576;
        const d = L ? L.mb : 0;
        speicher.mb = s.mb;
        speicher.grenzeMb = s.grenze;
        speicher.isolate = s.isolate || null;
        speicher.isolateUm = Date.now();
        if (B) speicher.buecher = B.lebt;
        const k = `${akt.autor} · ${akt.was.split(" ")[0]}`;
        const j = speicher.je.get(k) || { mb: 0, n: 0, buch: new Map() };
        j.mb += d;
        j.n++;
        if (B) B.d.forEach((x, b) => j.buch.set(b, (j.buch.get(b) || 0) + x / MB));
        speicher.je.set(k, j);
        const liegen = B ? buchZeile(B.d, MB) : "";
        const zeile = ` · Speicher ${Math.round(s.mb)} MB in ${s.faeden + 1} Isolaten (Seite ${Math.round(s.seite)}${s.still ? `, ${s.still} Fäden still` : ""}) von ${Math.round(s.grenze)} · liegen ${d >= 0 ? "+" : ""}${Math.round(d)} MB${liegen ? ` (${liegen})` : ""}`; // prettier-ignore
        // DIE SCHWELLE SPRICHT ZU JEDEM MACHER (fluss 49): steht nach dem Collector über SPEICHER.rotAnteil des Käfigs, hört es JEDER
        // Macher der Tür vorn in seiner nächsten Antwort, mit den drei größten Zurücklassern beim Namen (`speicher.je`) — er gibt frei,
        // was sein Ruf hält, die Welt bleibt stehen. Bis hier war das Neu-Laden bei 75 % die einzige Antwort: vier Macher verloren die
        // stehende Welt, keiner erfuhr, wer sie füllte. Geladen wird erst ab SPEICHER.heilAnteil — die letzte Wehr vor dem Tod
        if (akt.weg !== "/heilen" && s.mb >= SPEICHER.heilAnteil * s.grenze) {
            const text = `SPEICHER ROT: Akt ${akt.nr} (${akt.autor} · ${akt.was}) hob die Seite auf ${Math.round(s.mb)} MB (${d >= 0 ? "+" : ""}${Math.round(d)}) von ${Math.round(s.grenze)} — über ${Math.round(SPEICHER.heilAnteil * 100)} % des Käfigs nach dem Collector (größte Zurücklasser: ${speicherTaeter() || "keiner gebucht"}); die Werkbank lädt die Welt am Ort neu, bevor sie stirbt`; // prettier-ignore
            tod(text);
            void heilen(text, { browser: false });
        } else if (akt.weg !== "/heilen" && s.mb >= SPEICHER.rotAnteil * s.grenze) speicherWarnt(s, akt);
        return zeile;
    };
    // die drei größten Zurücklasser (Autor · Griff aus `speicher.je`, nur wer liegen ließ) → „takt22 · eval +412 MB · …“ | ""
    const speicherTaeter = () =>
        [...speicher.je]
            .filter(([, v]) => v.mb >= 1)
            .sort((a, b) => b[1].mb - a[1].mb)
            .slice(0, 3)
            .map(([k, v]) => `${k} +${Math.round(v.mb)} MB`)
            .join(" · ");
    // DIE WARNUNG AN JEDEN MACHER (fluss 49, Leser `speicherZeile`): je SPEICHER.warnMs EINMAL eine Zeile an jeden Autor, den die Tür
    // kennt (`tuer.schritte` — sie steht vorn in seiner nächsten Antwort, `schrittAbholen`), und ins Log
    let warntUm = 0;
    const speicherWarnt = (s, akt) => {
        if (Date.now() - warntUm < SPEICHER.warnMs) return;
        warntUm = Date.now();
        const z = `SPEICHER ${Math.round(s.mb)} von ${Math.round(s.grenze)} MB (${Math.round((100 * s.mb) / s.grenze)} %) nach dem Collector, zuletzt Akt ${akt.nr} (${akt.autor} · ${akt.was.split(" ")[0]}) — die größten Zurücklasser: ${speicherTaeter() || "keiner gebucht"}; gib frei, was dein Ruf hält — ab ${Math.round(SPEICHER.heilAnteil * 100)} % lädt die Werkbank die Welt neu`; // prettier-ignore
        for (const autor of tuer.schritte.keys()) SCHRITT_LIB.schrittAn(tuer.schritte, autor, z, "speicher", Date.now());
        console.log(`[tür] ${z}`);
    };
    // DIE HEILUNG (fluss 3): stirbt die Seite (der Browser riss) oder steht ihr Speicher ROT, bringt die Werkbank die Welt SELBST zurück —
    // als Akt der Tür vor jedem Wartenden (der Haltende fällt an der toten Seite von selbst): ein neuer Browser am selben Profil (nach dem
    // Tod) oder die Seite neu (vor ihm), dann der Ort des Spielers (`heil.ort`, am Ende jedes Akts gelesen) und die lebende Bühne. Solange
    // sie läuft, antwortet jeder freie Ruf „DIE WELT HEILT seit n s“ (die Folge liest es, `/akt` trägt `heilt`), jeder Akt wartet in der
    // Reihe; das Ende steht im Log, in `seite-<Port>.log` und als Streifen über der neuen Seite. Fällt die Geburt, versucht sie es
    // nach HEIL_PAUSE_MS neu, dreimal — dann steht die Welt laut tot (`heil.tot`), nie still
    const HEIL_PAUSE_MS = 10000;
    // der Stand des Herzschlags (`bildPuls`): `aktEnde` das Ende des letzten Akts, der die Welt änderte (Umstellen, Neu-Laden, Tausch,
    // Heilung — danach lädt die Seite, ihr stummer Haupt-Faden ist ein Stau, kein Tod), `geheilt` die Zeit der letzten Heilung des Schlags
    // `anstoss` die Zeit des Anstoßes am stehenden Bild (`bildGriff`) — bis das Bild wieder lebt
    // (A146) `heilungen` die Zeiten der Heilungen des Schlags in der letzten Stunde (`heilPause`), `verlorenSeit` der erste Schlag des
    // verlorenen Geräts, `wartet` der Griff, der zuletzt im Log stand, ohne zu heilen
    const puls = { stand: null, jetzt: null, tot: null, laeuft: false, aktEnde: null, geheilt: null, heilungen: [], verlorenSeit: null, wartet: null, letzterAkt: null, anstoss: null, schwarz: null, ankunftStill: null, vorhangStill: null, ankunftNerv: null }; // prettier-ignore
    // (platz8, A159) NERV entwurfLinie in `/akt`: je Welt-Seite, deren sha im Gedächtnis der Welt nicht der des Kopfs der Linie ist, an
    // dem sie steht — Seite, Soll, Ist und wer sie zuletzt tauschte (ein Macher mit `tausch --aus` ist kein Bruch der Folge)
    const entwurfLinieBild = () => {
        const kopf = welt.kopf || welt.ladeKopf;
        if (!kopf || !Array.isArray(puls.entwurf)) return null;
        try {
            return WERKBANK_NAMEN.entwurfLinieNerv(puls.entwurf, (g) => WERKBANK_NAMEN.entwurfLinieSha(kopf, g)).map((x) => { const t = [...tauschSeitLaden].reverse().find((t) => t.datei === `artifacts/entwurf/${x.seite}/index.html`) || {}; return { ...x, kopf: String(kopf).slice(0, 10), von: t.autor || null, vonKopf: t.kopf || null }; }); // prettier-ignore
        } catch (e) {
            return [{ seite: "?", fehler: `der sha der Linie liest nicht: ${String((e && e.message) || e).slice(0, 160)}` }];
        }
    };
    // DER TÄTER DES VERLUSTS (A146, `karteTaeter`): das Fenster, das die Karte zur Zeit des Verlusts hielt, einmal je Verlust beim Namen —
    // im Log der Seite und als gestoßenes Wort an den Koordinator des Geräts und den Macher des Fensters
    const karteTaeterNennen = (seit, text) => {
        if (puls.taeterSeit === seit) return;
        puls.taeterSeit = seit;
        const e = WERKBANK_NAMEN.karteTaeter(WERKBANK_NAMEN.karteLesen(), seit || Date.now());
        const z = e ? `DER VERLUST HAT EINEN TÄTER: ${e.fenster} (${e.autor || "ohne Autor"}) hielt die Karte${e.ms ? `, sein längstes Bild ${e.ms} ms` : ""}${e.ende == null ? " und ist noch offen" : ` bis ${Math.round((seit - e.ende) / 1000)} s vor dem Verlust`}` : "DER VERLUST OHNE TÄTER: kein Fenster der Werkbank trug sich zur Zeit des Verlusts in das Buch der Karte ein (die Welt selbst hielt sie)"; // prettier-ignore
        tod(z);
        try {
            const W = WL();
            const an = [`koordinator@${W.geraetHier()}`].concat(e && e.autor ? [e.autor] : []);
            W.wortAnhaengen([{ w: W.wortNeu({ von: `tuer-${PORT}`, geraet: W.geraetHier(), an, text: `WELT :${PORT} — ${z} · ${String(text).slice(0, 300)}`.slice(0, 900), stoss: true }, Date.now()) }]); // prettier-ignore
        } catch (x) {
            tod(`DER TÄTER DES VERLUSTS: das Wort fiel (${fehlerText(x).split("\n")[0]}) — die Zeile steht nur hier`);
        }
    };
    // DER RAUM BEI DER ANKUNFT (fluss 51; Koordinator 7.12.: „`raum.stehtS` 82, `ankunft.steht` 275,7 — welche Zahl ist wahr?“): die
    // Treppe nennt BEREIT (Renderer bereit, Ladeschirm weg), die Seite nennt STEHT erst, wenn jede Stufe im Blick schließt
    // (`_ankunftStufenTakt`, stamm/dirigent-takt.js) — bis hier trug die Zeile das Bereit als „die Welt stand“. Jetzt trägt die jüngste
    // Ladung durch die Schleuse das Steht der Ankunft „laden“ ihres Dokuments, mit den Seiten der Isolate und was davon lebt
    const raumAnkunft = (a) => {
        const L = boot.ladeBuch.letzte.at(-1);
        const neu = L && ladungAnkunft(L.raum, a, L.um);
        if (neu) {
            const k = puls.letzterAkt;
            if (neu.abgeloest && k) neu.abgeloest.durch += ` (Akt ${k.nr}: ${k.autor} · ${k.was})`;
            Object.assign(L.raum, neu);
            if (neu.abgeloest) tod(`LADUNG ${raumZeile(L.raum)}`);
        }
        if (!L || !L.raum || L.raum.stehtS != null || L.raum.liest || a.art !== "laden" || a.steht == null || Date.parse(a.um) < Date.parse(L.um) - 5000) return; // prettier-ignore
        L.raum.liest = true;
        void Promise.all([heapLesen(), heapLesen(null, true)]).then(([h, g]) => { delete L.raum.liest; Object.assign(L.raum, { stehtS: Math.round(a.steht), nachMb: h ? Math.round(h.mb) : null, lebtMb: g ? Math.round(g.mb) : null, stufen: a.stufen }); tod(`LADUNG ${raumZeile(L.raum)}`); }, () => delete L.raum.liest); // prettier-ignore
    };
    // DIE TÜR NIMMT SICH ZURÜCK (platz7, A151; tuer-uebergabe.cjs `abgabeWacheWahl`): die EINE Rücknahme einer Abgabe, deren Stand das
    // lebende Kind nie erreichte — gerufen von der Wache (je Sekunde), vom Akt, den die Tür als Brücke abwiese, von der geschlossenen
    // Leitung und vom Wurf zwischen Abgabe und Stand; sie dient weiter, nennt es laut (Stoß an den Koordinator) und heilt einen toten Browser
    function abgabeZurueck(grund, pid, haengtMs = heil.abgabeSeit ? Date.now() - heil.abgabeSeit : null) {
        if (!heil.abgegeben || heil.abgegeben !== pid || heil.geloest) return false;
        clearInterval(heil.abgabeUhr);
        heil.abgabeUhr = null;
        heil.abgegeben = null;
        heil.abgabeSeit = null;
        heil.ende = false;
        const z = `:${PORT} DIE TÜR NAHM SICH ZURÜCK: ${grund} — ${haengtMs == null ? "?" : (haengtMs / 1000).toFixed(1)} s in „übergibt sich“ ohne Nachfolger, die Tür dient weiter (Prozess ${process.pid})`; // prettier-ignore
        tod(z);
        const nerv = require("./tuer-uebergabe.cjs").abgabeWacheHaelt({ grund, haengtMs });
        if (nerv && page) void page.evaluate((t) => r._bruchMelden(t), `NERV ${nerv.ort}: ${nerv.vorher} → ${nerv.jetzt} (Schwelle ${nerv.schwelle}) · Täter scripts/lib/werkbank-starte.cjs abgabeZurueck`).catch(() => {}); // prettier-ignore
        try {
            const W = require("./wort.cjs");
            const g = W.geraetHier();
            W.wortAnhaengen([{ w: W.wortNeu({ von: `tuer-${PORT}`, geraet: g, an: [`koordinator@${g}`], text: z.slice(0, 900), stoss: true }, Date.now()) }]); // prettier-ignore
        } catch (e) {
            console.log(`[tür] Stoß der Rücknahme fiel: ${(e && e.message) || e}`);
        }
        const offen = heil.abgabeHeil;
        heil.abgabeHeil = null;
        if (browser && !browser.isConnected() && heil.bereit) void heilen("der Browser riss, während die Tür sich übergab", { browser: true });
        else if (offen) void heilen(`${offen.grund} (nach der Rücknahme)`, { browser: offen.neu });
        tuerWeiter();
        return true;
    }
    // die Wache der Abgabe: je ABGABE_WACHE.pruefMs fragt sie, ob das Kind lebt (O(1), `process.kill(pid, 0)`), bis der Stand ging
    function abgabeWacheStellen(pid) {
        const TUA = require("./tuer-uebergabe.cjs");
        clearInterval(heil.abgabeUhr);
        heil.abgabeSeit = Date.now();
        heil.abgabeUhr = setInterval(() => {
            const w = TUA.abgabeWacheWahl({ abgegeben: heil.abgegeben, geloest: !!heil.geloest, seit: heil.abgabeSeit });
            if (heil.abgegeben !== pid || heil.geloest) return clearInterval(heil.abgabeUhr);
            if (w) abgabeZurueck(w.grund, pid, w.haengtMs);
        }, TUA.ABGABE_WACHE.pruefMs);
        if (heil.abgabeUhr.unref) heil.abgabeUhr.unref();
    }
    async function heilen(grund, { browser: neu = false } = {}, versuch = 1) {
        if (heil.an || heil.ende) return;
        if (versuch === 1) wache.taeter(grund); // die Wunde steht beim Macher, dessen Arbeit eben in der Seite lief (`tuerWache`)
        const t0 = Date.now();
        heil.an = { grund, seit: t0, n: ++heil.n, neu };
        treppe.stufe = Math.max(treppe.stufe, 1); // jede Heilung ist die Stufe 1 der Treppe — kommt sie nicht an, startet die Tür neu
        tod(`HEILUNG ${heil.n}${versuch > 1 ? ` (Versuch ${versuch})` : ""}: ${grund} — die Werkbank bringt die Welt am Ort zurück`);
        const akt = { nr: ++tuer.nr, autor: "werkbank", was: "heilen", weg: "/heilen", id: "", ankunft: t0, art: "aendert" };
        const drin = new Promise((ja) => (akt.los = ja));
        tuer.reihe.unshift(akt);
        tuerWeiter();
        // (platz7, A151) reiste die Heilung mit der Abgabe aus der Reihe, lädt sie nicht neben dem Kind — nimmt sich die Tür zurück, heilt sie neu
        if ((await drin) === false && heil.ende) return void ((heil.an = null), (heil.abgabeHeil = { grund, neu }));
        let fiel = null;
        try {
            // die Heilung lädt erst, wenn ihr save-server antwortet (`seiteBereit`: wartet, hebt ihn, nennt ihn beim Namen)
            const sw = await seiteBereit();
            if (sw) tod(`HEILUNG ${heil.n}: ${sw}`);
            if (neu) {
                await browser.close().catch(() => {});
                if (SERIE) serieOhneWiederkehr(profil);
                await geburt();
                stichCdp = null;
                wirt = null;
            }
            // der Spieler kommt an seinen Ort und Blick in der Ladung selbst (`ladeOrt` in `lade`, werk9 — wie jeder andere Weg)
            const z = await lade({ klasse: "Heilung", text: grund });
            const [ort, blick] = z && z.ort ? [z.ort.nach, heil.blick] : [null, null];
            await loopAus();
            if (welt.lebt) await page.evaluate(() => (window.__buehneAus && __buehneAus(), __loop(true)));
            speicher.mb = null;
            const grad = (w) => Math.round((w * 180) / Math.PI);
            const text = `DIE WELT HEILTE nach ${((Date.now() - t0) / 1000).toFixed(0)} s: ${grund} — ${neu ? "Browser und Seite" : "die Seite"} neu, der Spieler am Ort ${ort ? ort.join(" ") : "des Starts"}${blick ? `, Blick ${grad(blick[0])}° · ${grad(blick[1])}°` : ""} (Heilung ${heil.n})`; // prettier-ignore
            tod(text);
            await page.evaluate((t) => r._bruchMelden(t), text).catch(() => {});
            // (A100) der Heil-Streifen ist ein Soll mit Frist (120 s), der Takt der Streifen setzt und nimmt ihn — auch über eine Übergabe
            streifen.heil = { text, bis: Date.now() + 120000 };
            if (streifen.jetzt) await streifen.jetzt().catch(() => {});
        } catch (e) {
            fiel = fehlerText(e).split("\n")[0];
            tod(`HEILUNG ${heil.n} FIEL nach ${((Date.now() - t0) / 1000).toFixed(0)} s: ${fiel}`);
        } finally {
            heil.an = null;
            tuer.heilFall = null; // (A134) der Fall schließt mit dem Neu-Lauf, die Reihe tritt ein (`tuerAus` → `tuerWeiter`)
            puls.aktEnde = Date.now();
            puls.letzterAkt = { nr: akt.nr, autor: "werkbank", was: "heilen", ende: puls.aktEnde };
            tuerAus(akt);
        }
        if (!fiel) return (heil.tot = null);
        // DREI HEILUNGEN FIELEN → DIE TÜR STARTET NEU (tuer2; Radeon 8.12. 15:40:25 stand hier „die Werkbank braucht die Hand“, die Welt
        // lag 7 min tot, bis der Koordinator sie stoppte und kalt startete): die Grenze der Wiederholung reicht den Fehler eine Stufe
        // hinauf, wie ein Supervisor, der seine Intensität überschreitet (Erlang/OTP sup_princ: Vorgabe 1 Neustart je 5 s, darüber endet
        // er und sein Eltern-Supervisor entscheidet) — hier Stufe 2 der Treppe (`tuerNeustart`); fiel schon der Neustart, sperrt die Tür
        // laut (Stufe 3), und `uebergabe` startet sie neu, wenn ihr Baum neuen Code trägt
        if (versuch >= 3 && treppe.stufe < 2) return void (await tuerNeustart(`DREI HEILUNGEN FIELEN (zuletzt ${fiel})`, "heilung"));
        if (versuch >= 3) return void tod((heil.tot = `DIE WELT IST TOT: drei Heilungen fielen auch nach dem Neustart der Tür (zuletzt ${fiel}) — \`uebergabe\` startet sie mit dem Code ihres Baums neu`)); // prettier-ignore
        setTimeout(() => void heilen(grund, { browser: true }, versuch + 1), HEIL_PAUSE_MS).unref();
    }
    // DER HERZSCHLAG DER TÜR (fluss 8, `bildUrteil`): je `BILD_PULS.alleMs` EIN Lese-Wert der Seite (nie ein Akt, nie ein Pixel); ist das
    // Bild tot, steht es mit Grund im Log und in `seite-<Port>.log`, `/akt` trägt es (`bild`, `tot`), das Bruch-Buch der Seite nennt es,
    // und die Werkbank heilt die Welt am Ort (`heilen` — dieselbe Heilung wie beim Tod des Browsers); die Folge sagt es ROT
    // DIE TAT DES ZUGS OHNE RUFER (platz5, `zugOhneRufer`): die Zeile im Log der Seite, der Schritt vorn beim Macher, und der angekommene
    // Zug fällt als Akt der Tür auf die Linie — derselbe Weg wie die Treppe 0 (`/tausch --zurueck --auf`: er wartet auf den Halter, tauscht
    // atomar über die Seite, die Wache nimmt den Weg zur Linie nie zurück); ein kalt angekommener bleibt (sein Rücktausch wäre ein zweites Laden)
    const zugOhneRuferTat = (Z) => {
        tod(Z.text);
        SCHRITT_LIB.schrittAn(tuer.schritte, Z.autor, `${Z.text} — tausch noch einmal, wenn du die Strömung lesen willst`, "tür", Date.now());
        if (Z.tat !== "zurueck") return;
        void werkbankRuf(PORT, "/tausch", { datei: Z.dateien[0], mit: Z.dateien.slice(1), zurueck: true, auf: Z.autor }, undefined, { autor: "tuer", baum: "tuer" }) // prettier-ignore
            .then((o) => tod(`DER ZUG OHNE RUFER: Akt ${Z.nr} (${Z.autor}) ${o && o.fehler ? `— der Rücktausch fiel: ${String(o.fehler).slice(0, 200)}` : "liegt über die Seite auf der Linie, ohne Laden"}`)) // prettier-ignore
            .catch((e) => tod(`DER ZUG OHNE RUFER: der Rücktausch von Akt ${Z.nr} warf: ${fehlerText(e).split("\n")[0]}`));
    };
    // DIE TAT DER HEILUNG (tuer9, `weltHeilen`): der Grund im Log der Seite, das Wort an die Autoren und den Koordinator (gestoßen), der
    // Rücktausch als Akt der Tür (über ihre Stimme, der Weg der Treppe 0), der Neu-Lauf als Zeile im
    // Buch der Ladungen — `heilen` lädt
    const weltTat = (H) => {
        tod(H.text);
        try {
            const W = WL();
            W.wortAnhaengen([{ w: W.wortNeu({ von: "tuer", geraet: W.geraetHier(), an: [...H.an, `koordinator@${W.geraetHier()}`], text: `WELT :${PORT} — ${H.text}`.slice(0, 900), stoss: true }, Date.now()) }]); // prettier-ignore
        } catch (e) {
            tod(`HEILUNG: das Wort fiel (${fehlerText(e).split("\n")[0]}) — die Zeile steht nur hier`);
        }
        // (platz1, A5a) die Art des Zeugen trägt der Text vorn (SCHWARZ · ANKUNFT) — sie nennt Zeile, Klasse der Ladung und Rufer des Rücktauschs
        const W0 = (/^(ANKUNFT|VORHANG)\b/.exec(H.text) || [null, "SCHWARZ"])[1];
        if (H.tat === "heilen") {
            return void ladeBuchen(boot.ladeBuch, { klasse: W0 === "ANKUNFT" ? "Ankunft still: am Ort neu" : W0 === "VORHANG" ? "Vorhang steht: am Ort neu" : "Antwortlos: am Ort neu", text: H.text, autor: "tuer" }); // prettier-ignore
        }
        if (H.tat !== "zurueck") return;
        for (const a of H.akte) {
            SCHRITT_LIB.schrittAn(tuer.schritte, a.autor, `${H.text} — dein Tausch bleibt ROT, bis du ihn heilst`, "tür", Date.now());
            void werkbankRuf(PORT, "/tausch", { datei: a.dateien[0], mit: a.dateien.slice(1), zurueck: true, auf: a.autor }, undefined, { autor: W0.toLowerCase(), baum: W0.toLowerCase() }) // prettier-ignore
                .then((o) => tod(`${W0}: Akt ${a.nr} (${a.autor}) ${o && o.fehler ? `— der Rücktausch fiel: ${String(o.fehler).slice(0, 200)}` : "liegt auf der Linie"}`)) // prettier-ignore
                .catch((e) => tod(`${W0}: der Rücktausch von Akt ${a.nr} warf: ${fehlerText(e).split("\n")[0]}`));
        }
    };
    const bildPuls = async () => {
        if (puls.laeuft || !heil.bereit || heil.ende) return;
        puls.laeuft = true;
        try {
            // (A134) ein wartender Akt hält die Tür nicht (`tuerRuht`) — der Schlag liest das Bild, während die Reihe auf die Heilung wartet
            const ruht = heil.an ? "die Welt heilt" : WERKBANK_NAMEN.tuerRuht(tuer.halter, tuer.reihe) ? "ein Akt hält die Tür" : !welt.lebt ? "die Welt ruht zwischen den Akten (ohne folge --lebt)" : null; // prettier-ignore
            const s = ruht ? null : pulsSeite(await Promise.race([page.evaluate(BILD_PULS_SEITE).catch(() => null), sleep(BILD_PULS.evalMs).then(() => null)])); // prettier-ignore
            // begann während des Lesens ein Akt oder die Heilung, ruht der Schlag (der Akt hält den Loop gewollt an)
            const spaet = heil.an || WERKBANK_NAMEN.tuerRuht(tuer.halter, tuer.reihe) ? "ein Akt hält die Tür" : null;
            // DIE WERKZEUGE FEHLEN (fluss 33): vor jedem anderen Urteil — ohne `__loop` lief auch der Loop nie wieder (der Griff unten warf
            // still); die Tür nimmt sich selbst als Akt vorn in die Reihe und richtet sie ein
            if (!ruht && !spaet && werkzeugeFehlen(s, WERKZEUG_STEMPEL) && !werk.laeuft) {
                werk.laeuft = true;
                const akt = { nr: ++tuer.nr, autor: "werkbank", was: "werkzeuge", weg: "/werkzeuge", id: "", ankunft: Date.now(), art: "aendert" }; // prettier-ignore
                const drin = new Promise((ja) => (akt.los = ja));
                tuer.reihe.unshift(akt);
                tuerWeiter();
                return void (await drin
                    .then(async (ja) => {
                        if (ja === false) return; // (platz7, A151) reiste mit der Abgabe: das Kind liest die Werkzeuge selbst
                        const w = await page.evaluate(() => window.__werkzeugStempel || null).catch(() => undefined);
                        if (w !== undefined) await werkzeugeDa(w, "der Herzschlag der Tür");
                    })
                    .catch((e) => tod(`die Werkzeuge kamen im Herzschlag nicht zurück: ${fehlerText(e).split("\n")[0]}`))
                    .finally(() => ((werk.laeuft = false), (puls.aktEnde = Date.now()), tuerAus(akt))));
            }
            if (loopVorUrteil(s, welt.lebt, ruht || spaet)) {
                console.log("[tür] der Loop der lebenden Welt stand aus, ohne dass ein Akt sie hält — er läuft wieder, das nächste Schlagen urteilt");
                return void (await Promise.race([page.evaluate(() => (window.__buehneAus && __buehneAus(), __loop(true))).catch(() => {}), sleep(BILD_PULS.evalMs)])); // prettier-ignore
            }
            const u = bildUrteil(puls.stand, s, { jetzt: Date.now(), ruht: ruht || spaet, aktEnde: puls.aktEnde });
            puls.stand = u.stand;
            if (!(ruht || spaet)) schirmBuchen(boot.schirmBuch, s, { jetzt: Date.now(), ladeBuch: boot.ladeBuch, akt: puls.letzterAkt, selbst: selbstLaden.letzt });
            puls.jetzt = u.bild;
            // DAS SCHWARZE BILD WIRD NACHGELESEN, NUR SOLANGE ES SCHWARZ STEHT (wache1): der Schlag liest die Mitte, wenn das letzte Urteil tot
            // war — so steht das Urteil in `/akt` frisch (die Wache urteilt zwei Lesungen) und fällt, sobald die Welt wieder zeichnet; eine
            // lebende Welt kostet den Schlag kein Bild (Kosten an der Änderung, nie im Takt)
            if (!(ruht || spaet) && s && s.rufe > 0 && schnappStand.urteil && schnappStand.urteil.tot && schnappStand.leinwand) schwarzBuchen(await schwarzLesen(schnappStand.leinwand).catch(() => null), s.rufe, null); // prettier-ignore
            // DIE WELT, DIE NICHT ANTWORTET, HEILT SICH SELBST (tuer9, `weltHeilen`): das Schwarz der Mitte — die Tür nimmt die fremden Akte auf
            // die Linie, dann läuft die Seite am Ort neu, einmal je Fall, ein zweiter binnen 10 min ist ein Wort; jede Tat mit Grund im Log und
            // als Wort (den Wurf der Welt richtet die Treppe, `treppeSchritt`)
            // (platz8, A134) DAS SCHWARZ GEHT VOR DIE REIHE (`heilUrteilt`): das Urteil, das die Akte an ihrem Ende selbst buchen, urteilt
            // auch bei gehaltener Tür — öffnet es den Fall, wartet die Reihe der Macher (`tuer.heilFall`, `heilWartet` in `tuerWeiter`)
            if (WERKBANK_NAMEN.heilUrteilt(!(ruht || spaet), heil.an, schnappStand.urteil)) {
                // (platz1, A5a) DIE STILLE ANKUNFT (`ankunftStill`): die Ankunft regt sich die Frist des Geräts nicht, die Seite spielt —
                // derselbe Heiler wie das Schwarz; eine stumme Lesung hält den Stand (das Schweigen richtet `bildUrteil`)
                // der Tausch vor dem Fall (`weltHeilen` nimmt nur ihn): der jüngste binnen TAUSCH_VOR_FALL_MS, sonst kam der Fall ohne Tausch
                const vorFall = tauschFrisch(TAUSCH_VOR_FALL_MS);
                const AS = s ? ankunftStill(puls.ankunftStill, s, Date.now(), treppe.frist, treppe.wurfAb != null, null, vorFall) : { stand: puls.ankunftStill, u: null }; // prettier-ignore
                puls.ankunftStill = AS.stand;
                // (platz1, A5a zu) DER VORHANG (`vorhangStill`): ein Zustand mit Frist, kein totes Bild — die Ladung richtet die Treppe
                const VS = s ? vorhangStill(puls.vorhangStill, s, Date.now(), treppe.ab != null, vorFall) : { stand: puls.vorhangStill, u: null };
                puls.vorhangStill = VS.stand;
                const SU = schnappStand.urteil;
                const U = SU && SU.tot ? { ...SU, art: "schwarz", taeter: SU.akt && SU.akt.tausch ? SU.akt.nr : null } : VS.u || AS.u;
                const H = weltHeilen(U, lebendeHalter().filter((x) => !x.tuer), puls.schwarz, Date.now());
                puls.schwarz = H.f;
                // DER NERV ANKUNFT OHNE HEILER (`ankunftHeilNerv`): einmal je Fall, im Log der Tür und im Bruch-Buch der Seite
                const nerv = AS.u && puls.ankunftNerv !== AS.u.seit ? ankunftHeilNerv(AS.u, H.f, Date.now()) : null;
                if (nerv) (puls.ankunftNerv = AS.u.seit), tod(nerv), void page.evaluate((t) => r._bruchMelden(t), nerv).catch(() => {}); // prettier-ignore
                if (H.tat) weltTat(H);
                if (H.tat === "zurueck" || H.tat === "heilen") tuer.heilFall = { text: H.text, seit: Date.now() };
                else if (tuer.heilFall && !H.f.fall) (tod(`HEIL-FALL ZU nach ${Math.round((Date.now() - tuer.heilFall.seit) / 1000)} s: das Bild lebt — die Reihe tritt ein`), (tuer.heilFall = null), tuerWeiter()); // prettier-ignore
                if (H.tat === "heilen") return void heilen(H.text, { browser: false });
            }
            // DIE LEISTUNG DER WELT (werk11): `_leistung` der Seite (FPS · Bildzeit · p95 · leitstand_ms), derselbe Wert wie die Leiste — `/akt` → `leistung`
            if (s && s.leistung) puls.leistung = s.leistung;
            // DIE WACHE ALS EIGENES BUCH (Koordinator 14:05): ihr Preis je Bild steht neben der Leistung der Welt — `/akt.leistung.wache`
            if (s) puls.wache = s.wache || null;
            // DIE ANKUNFT IN STUFEN (takt 8, `_ankunftStufenBild`): je Schlag die jüngste — `/akt` → `ankunft`
            if (s && s.ankunft) puls.ankunft = s.ankunft;
            if (s && s.ankunft) raumAnkunft(s.ankunft);
            if (s && s.platte) puls.platte = s.platte; // DIE PLATTE DER SEITE (einheit15, `_platteBild`) — `/akt.speicher.platte`
            // DIE GLIEDER JE BUCH (fluss 38, `gliederDerSeite`: die STROM.glieder teuersten je Buch) — `/akt` → `glieder`, der Wächter trägt sie ins Hauptbuch
            if (s && s.glieder) puls.glieder = s.glieder;
            if (s && s.entwurf !== undefined) puls.entwurf = s.entwurf; // (platz8, A159) die Welt-Seiten am sha — `/akt.entwurfLinie`
            if (!u.tot) return void ((puls.tot = null), (puls.anstoss = null), (puls.verlorenSeit = null), (puls.wartet = null));
            if (puls.tot) return; // derselbe Tod steht schon, die Heilung läuft oder fiel laut
            // DER GRIFF FOLGT DEM GRUND (`bildGriff`, fluss 46): ein verdeckter Tab kommt nach vorn; ein Bild, das bei antwortender Seite
            // steht, bekommt ZUERST den Anstoß (Bühne aus, Loop an — kein Laden, die Welt bleibt, die Zeile nennt den Akt davor), erst
            // das zweite Urteil lädt am Ort neu; die Heilung kreist nie (Koordinator 5.12.: OMEN 4851 kreiste Laden → Stau → „tot“ → Laden)
            // (A146) DAS VERLORENE GERÄT fragt je Schlag die Karte der Seite (`KARTE_SEITE`) und heilt mit wachsender Pause (`geraetGriff`)
            const jetzt = Date.now();
            const verloren = !!(s && s.verloren);
            if (verloren && puls.verlorenSeit == null) puls.verlorenSeit = jetzt;
            const karte = verloren ? await Promise.race([page.evaluate(WERKBANK_NAMEN.KARTE_SEITE).catch(() => null), sleep(BILD_PULS.evalMs).then(() => null)]) : null; // prettier-ignore
            const g = bildGriff(u, s, { anstoss: puls.anstoss, letzterAkt: puls.letzterAkt, geheilt: puls.geheilt, heilungen: puls.heilungen, karte, seit: puls.verlorenSeit, jetzt }); // prettier-ignore
            // WARTEN HÄLT DEN TOD NIE (A146): „wartet“, „ohne karte“ und „kreist“ stehen einmal je Griff im Log, der nächste Schlag urteilt neu
            if (g.griff === "wartet" || g.griff === "ohne karte" || g.griff === "kreist") {
                if (puls.wartet !== g.griff) {
                    puls.wartet = g.griff;
                    const z = `DAS BILD IST TOT: ${u.tot} — ${g.zeile}`;
                    tod(z);
                    if (verloren) karteTaeterNennen(puls.verlorenSeit, z);
                }
                return;
            }
            if (g.griff === "anstoss") {
                puls.anstoss = Date.now();
                puls.stand = null; // das nächste Urteil zählt ab dem Anstoß
                puls.jetzt = { ...u.bild, tot: null, anstoss: `${u.tot} — ${g.zeile}` };
                console.log(`[tür] DAS BILD STAND: ${u.tot} — ${g.zeile}`);
                return void (await Promise.race([page.evaluate(() => (window.__buehneAus && __buehneAus(), window.__loop && __loop(true))).catch(() => {}), sleep(BILD_PULS.evalMs)])); // prettier-ignore
            }
            puls.tot = u.tot;
            const text = `DAS BILD IST TOT: ${u.tot} — ${g.zeile}`;
            tod(text);
            await Promise.race([page.evaluate((t) => r._bruchMelden(t), text).catch(() => {}), sleep(BILD_PULS.evalMs)]);
            if (g.griff === "vorn") await page.bringToFront().catch((e) => tod(`der Tab kam nicht nach vorn: ${fehlerText(e).split("\n")[0]}`));
            else if (g.griff === "heilen") {
                puls.geheilt = Date.now();
                puls.heilungen = puls.heilungen.filter((t) => puls.geheilt - t < WERKBANK_NAMEN.HEIL_PAUSE.stundeMs).concat(puls.geheilt);
                if (verloren && puls.wartet == null) karteTaeterNennen(puls.verlorenSeit, text);
                puls.verlorenSeit = null;
                puls.wartet = null;
                void heilen(text, { browser: false });
            }
        } finally {
            puls.laeuft = false;
        }
    };
    // ein Wurf des Schlags steht beim Namen und reißt nie die Werkbank (eine verworfene Zusage beendete den Prozess)
    setInterval(() => void bildPuls().catch((e) => tod(`der Herzschlag des Bilds warf: ${fehlerText(e).split("\n")[0]}`)), BILD_PULS.alleMs).unref(); // prettier-ignore
    // (A65) DIE UNGELESENE LINIE SAGT SICH SELBST: am Übergang frisch → ungelesen steht der Streifen über dem Spiel, die Konsole der Tür
    // nennt es und EIN Stoß geht an den Koordinator des Geräts (je Lesung einmal); liest die Folge wieder, fällt der Streifen
    // (A100) DIE STREIFEN SIND EINE FUNKTION DER LESUNG: je Takt das Soll (`tuerStreifenSoll`) gegen die Säule der Seite — der Streifen
    // eines früheren Prozesses (Übergabe) fällt im ersten Takt, nie hält ihn ein Übergang (OMEN :4851 13.12.: 4 h 46 min ohne Ursache)
    streifen.jetzt = async () => {
        const L = tuerCode().lesung;
        const soll = tuerStreifenSoll({ lesung: L, heil: streifen.heil, schau: streifen.schau });
        const ist = await page.evaluate((ids) => Object.fromEntries(ids.map((id) => [id, document.getElementById(id)]).filter((x) => x[1]).map(([id, b]) => [id, b.textContent])), Object.keys(soll)); // prettier-ignore
        const w = streifenAbgleich(soll, ist);
        if (!w.length) return;
        const nerv = streifenNerv(w, streifen.gesetzt, ist);
        if (nerv) console.log(`[werkbank] ${nerv}`);
        await page.evaluate((w) => w.forEach(([id, t]) => r._kernBanner && r._kernBanner(id, t)), w);
        for (const [id, t] of w) t == null ? streifen.gesetzt.delete(id) : streifen.gesetzt.add(id);
    };
    const streifenTakt = () => void streifen.jetzt().catch((e) => console.log(`[werkbank] der Abgleich der Streifen warf: ${fehlerText(e).split("\n")[0]}`)); // prettier-ignore
    streifenTakt();
    // (platz8 A134) DER BLOB, DER DIE TÜR HÄLT (`blobHaltUrteil`): je Takt die Ankunft jedes lebenden fremden Blobs (der erste freie Takt
    // mit Boden 0 nach ihm), dann EIN Stoß je Akt an den Koordinator des Geräts, der den Halter beim Namen nennt
    const blobHalt = { gemeldet: new Set() };
    const blobHaltTakt = async () => {
        const offen = tauschSeitLaden.filter((t) => t.fremd && !t.angekommen);
        if (offen.length && !tuer.halter && (await page.evaluate(() => (typeof r._ankunftOffen === "function" ? r._ankunftOffen().boden | 0 : null)).catch(() => null)) === 0) for (const t of offen) t.angekommen = Date.now(); // prettier-ignore
        const F = require("./tuer-wege.cjs").BILD_FRIST_BAND;
        const andere = [...(tuer.autoren || [])].concat(tuer.reihe.map((a) => [a.autor, Date.now()]));
        for (const e of blobHaltUrteil(tauschSeitLaden, Date.now(), { bildMs: F.ankunftMs + F.schussMs + F.reserveMs, deckelMs: WERKBANK_NAMEN.BODEN_DECKEL_MS, andere, linie: linieBlob })) {
            if (blobHalt.gemeldet.has(e.nr)) continue;
            blobHalt.gemeldet.add(e.nr);
            console.log(`[tür] ${e.zeile}`);
            const W = require("./wort.cjs");
            const g = W.geraetHier();
            W.wortAnhaengen([{ w: W.wortNeu({ von: `tuer-${PORT}`, geraet: g, an: [`koordinator@${g}`], text: `:${PORT} ${e.zeile}`, stoss: true }, Date.now()) }]); // prettier-ignore
        }
        // DIE WELT SIEHT IHRE GRENZE KOMMEN (`heapGrenzeUrteil`): im freien Takt der Heap der Seite, je neuem Tausch seit dem Laden EINE
        // Spur {autor, was, mb}; über 85 % der Grenze EIN Stoß je 5-%-Stufe mit den Haltern. A250: der Takt liest AUCH unter einem
        // Halter (`heapLesen` ist CDP allein, nie ein page.evaluate) und den Käfig aus Seite UND Fäden (`heapWache`) — zweimal starb
        // :4496 an CALL_AND_RETRY_LAST, während ein Tausch die Tür hielt und die Wache umkehrte
        if (!tuer.halter && !speicher.wache.limitMb) speicher.wache.limitMb = await page.evaluate(() => (performance.memory ? Math.round(performance.memory.jsHeapSizeLimit / 1048576) : 0)).catch(() => 0); // prettier-ignore
        heapWache(await heapLesen().catch(() => null));
    };
    let linieStill = null;
    setInterval(() => {
        streifenTakt();
        void blobHaltTakt().catch((e) => console.log(`[werkbank] der Takt des haltenden Blobs warf: ${fehlerText(e).split("\n")[0]}`));
        const L = tuerCode().lesung;
        const u = linieUebergang(linieStill, L);
        linieStill = u.schl;
        if (!u.tat) return;
        if (u.tat === "heil") return console.log(`[werkbank] die Linie ist wieder gelesen (${L.linie || "?"})`);
        console.log(`[werkbank] ${L.zeile}`);
        // der Stoß an den Koordinator erst über zwei Schwellen (`linieLesung` stoss): ein langsames Holen der lebenden Folge bleibt Kachel und Log
        if (u.tat !== "stoss") return;
        try {
            const W = require("./wort.cjs");
            const g = W.geraetHier();
            W.wortAnhaengen([{ w: W.wortNeu({ von: `tuer-${PORT}`, geraet: g, an: [`koordinator@${g}`], text: L.zeile, stoss: true }, Date.now()) }]); // prettier-ignore
        } catch (e) {
            console.log(`[werkbank] der Stoß der ungelesenen Linie warf: ${fehlerText(e).split("\n")[0]}`);
        }
    }, 15000).unref();
    // DER NACHFOLGER URTEILT ERST NACH DER ÜBERGABE (fluss 28; Tür 4496 6.12. 04:31:31: der neue Prozess schlug schon, während der
    // alte noch den Akt 1642 „himmel1 · probe“ hielt — seine Tür kannte keinen Halter, der Haupt-Faden stand seit 20 s, „DAS BILD IST
    // TOT“, die Welt lud für fünf Macher neu): der Schlag und die Heilung eines Nachfolgers beginnen, wenn die alte Tür abgab (unten)
    heil.bereit = !UEBERGABE;
    const steuer = http.createServer((req, res) => {
        let d = "";
        const stuecke = []; // der Körper als Bytes: `koerperText` (werkbank-tausch-aus.cjs) liest ihn byte-gleich, nie Stück für Stück als Text
        req.on("data", (c) => stuecke.push(c));
        req.on("end", async () => {
            d = WERKBANK_NAMEN.koerperText(stuecke);
            let akt = null;
            let tauschMess = null; // der Speicher eines Tauschs (`speicherMesser`) — die Antwort trägt ihn
            const send = (o) => {
                if (res.headersSent || res.__sendet) return;
                // DIE UHR KOMMT ZURÜCK, BEVOR DIE ANTWORT GEHT (werk21, `--uhr`): die Stunde vorher + die gelaufene Spielzeit; das Urteil des
                // Sprungs (was im ersten Bild folgte, was die Stunde hält) steht in der Antwort (`uhr`)
                if (akt && akt.stunde && !akt.stundeZu && page) {
                    const SW = require("./strom-wache.cjs");
                    akt.stundeZu = page.evaluate(SW.uhrZurueck, akt.stunde).catch((e) => ({ fehler: fehlerText(e).split("\n")[0] })); // prettier-ignore
                    return void akt.stundeZu.then((z) => {
                        const U = SW.uhrUrteil(akt.stunde, z && !z.fehler ? z : null);
                        console.log(`[tür] Akt ${akt.nr} (${akt.autor} · ${akt.was}) ${U.zeile}`);
                        send(Object.assign({}, o, { stunde: U }));
                    });
                }
                res.__sendet = true;
                if (akt && akt.baumZurueck) o = { ...o, baum: akt.baumZurueck }; // (A134) was der Rücktausch im Baum der Tür auf HEAD stellte
                // DER ZUG OHNE RUFER (platz5, `zugOhneRufer`): ging der Rufer eines Tauschs vor dieser Antwort, nimmt die Tür den angekommenen Zug
                // als eigenen Akt auf die Linie — nie ein Laden der Welt, weil ein Rufer ging
                const ohneRufer = zugOhneRufer(akt, o, lebendeHalter().filter((x) => !x.tuer));
                if (ohneRufer) zugOhneRuferTat(ohneRufer);
                // DER AKT, IN DEM DIE SEITE SICH SELBST LUD (werk28): seine Antwort sagt es beim Namen, samt den fremden Tauschen, die das
                // Laden abwarf und die Tür nach dem Einrichten wieder einspielt (`geschichteSpielen`)
                if (akt && akt.selbstGeladen && !o.neuGeladen) {
                    const warten = geschichte.filter((g) => g.nr !== akt.nr).map((g) => `${g.datei} von ${g.autor}`);
                    o = Object.assign({}, o, { neuGeladen: true, neuLaden: `selbst — ${akt.selbstGeladen}${warten.length ? ` · abgeworfen, die Tür spielt sie wieder ein: ${warten.join(" · ")}` : ""}` }); // prettier-ignore
                }
                if (tauschMess) o =Object.assign({}, o, { speicher: tauschMess.ende() });
                // DER NERV DES TAUSCHS, DER NICHT HERGIBT (A63, `heapJeTauschNerv`): still im Soll, sonst der Bruch beim Akt als Täter
                const heapNerv = o.speicher && akt ? heapJeTauschNerv(o.speicher, `${akt.autor} · ${akt.was}`.slice(0, 160)) : null;
                if (heapNerv) (tod(heapNerv), void page.evaluate((t) => r._bruchMelden(t), heapNerv).catch(() => {}));
                // DER NERV DER SEITE (A148, `seiteJeTauschNerv`): die Seite nach dem Collector gegen die des vorigen Tauschs
                const seiteNerv = o.speicher && akt ? seiteJeTauschNerv(o.speicher, `${akt.autor} · ${akt.was}`.slice(0, 160)) : null;
                if (seiteNerv) (tod(seiteNerv), void page.evaluate((t) => r._bruchMelden(t), seiteNerv).catch(() => {}));
                // DIE TÜR ZEIGT IN JEDER ANTWORT, WESSEN FREMDER BLOB LEBT (`fremdLebt`, `tausch --aus`): der Rufer sieht vor allem anderen,
                // dass die Welt hier nicht die Linie trägt — wer misst, misst daneben
                // (schloss1) dazu die fremden Texte der Tür-Wege (`tuerWegeLader`): EINE Liste der lebenden Halter, die auch der Tausch prüft
                const fr = lebendeHalter();
                if (fr.length) o = Object.assign({}, o, { fremd: fr, fremdZeile: fremdZeile(fr, PORT) });
                // (A134) DER RISS AM BILD (`zugGerissen`): schrieb ein anderer seit deinem Tausch eine deiner Dateien, nennt jede Antwort es rot
                const rz = akt && akt.autor ? WERKBANK_NAMEN.zugGerissen(tauschSeitLaden, akt.autor, linieBlob) : [];
                if (rz.length) o = Object.assign({}, o, { gerissen: rz, gerissenZeile: WERKBANK_NAMEN.zugGerissenZeile(rz, PORT) });
                // (A134, Akt 10237) DAS BILD UNTER FREMDEM TAUSCH (`bildUnterFremd`): hält ein anderer einen Blob, nennt die Antwort ihn rot
                const uf = akt && akt.autor ? WERKBANK_NAMEN.bildUnterFremd(fr, akt.autor) : [];
                if (uf.length) o = Object.assign({}, o, { unterFremd: uf, unterFremdZeile: WERKBANK_NAMEN.bildUnterFremdZeile(uf, PORT) });
                // (ankunft2, A23 Lauf 2) trägt die Tür älteren Code als die Linie ihrer Welt, sagt es jede Antwort mit dem Griff der Übergabe
                const tc = tuerCode();
                if (tc && tc.zeile) o = Object.assign({}, o, { tuerAlt: tc.zeile });
                res.setHeader("Content-Type", "application/json");
                // jede Antwort trägt ihre Dauer und ihren Akt — ein Akt dazu, wie lange er in der Reihe wartete (`wartete`, ms: der Rufer
                // sieht, ob sein Lesen neben die Reihe gehört, `lies`)
                // DER SCHRITT OHNE RUF: ein Tausch-Akt ist R (der erste nach E) oder ein Versuch in K mit seinem Urteil; und jede Antwort an
                // einen Autor trägt vorn, was sein Koordinator ihm legte (`schritt --an`) — kein Warten, kein Postfach
                const wer = String(req.headers["x-autor"] || "");
                if (akt && akt.weg === "/tausch") {
                    const r = SCHRITT_LIB.schrittFort(tuer.schritte.get(akt.autor), { zug: !o.fehler }, Date.now(), tuer.dauern, akt.autor, werkJson(WERK_BRIEFE) || {});
                    if (r.e) tuer.schritte.set(akt.autor, r.e);
                    if (r.zeile) SCHRITT_LIB.schrittAn(tuer.schritte, akt.autor, r.zeile, "tür", Date.now());
                }
                // (platz5 A134) DAS BILD OHNE RUF: die Antwort eines Bild- oder Tausch-Akts legt Datei, Urteil und Strömung in die Kachel des Machers
                if (akt && (akt.artAkt === "bild" || akt.weg === "/tausch") && tuer.schritte.has(akt.autor) && SCHRITT_LIB.bildInKachel(tuer.schritte, akt.autor, SCHRITT_LIB.bildDesAkts(akt.weg, o), Date.now())) prozessSchreiben(tuer); // prettier-ignore
                const koordinator = wer && wer !== "unbenannt" ? SCHRITT_LIB.schrittAbholen(tuer.schritte, wer) : [];
                // DIE WIRKUNG DES AKTS (fluss 46 → fluss 48): was er an der Welt ließ — wie lange er die Tür hielt, das LÄNGSTE BILD der
                // Welt während des Akts (die Uhr des Bilds in der Seite, gemessen — bis hier stand hier „das Bild ruhte“ als Behauptung),
                // am Tausch die Methoden, die ein eigenes Feld der Welt verdeckt (kein Tausch erreicht sie), und ob die Welt steht
                const ende = (bild, liegen, schwarz = null, gpu = null) => {
                    // DAS SCHWARZE BILD IST TOT (`schwarzUrteil`): laut beim Akt, mit dem letzten Tausch als Täter-Kandidat — kein Neuladen
                    // (werk22; OMEN 7.12. 15:25 und 16:00: zweimal schwarz am Ende eines `zaehlen`, der Nerv nannte den letzten Tausch) — der
                    // erste Täter-Kandidat ist DIESER Akt, der letzte Tausch der zweite; die Zeile steht als ERSTES Feld der Antwort (`bildTot`)
                    // und als erste Zeile des Befehls (`befehlUrteil`), vor jedem anderen Wort
                    const tot = schwarz && schwarz.urteil && akt ? `DAS BILD IST TOT — ${schwarz.urteil} · am Ende von Akt ${akt.nr} (${akt.autor} · ${akt.was}) · Täter-Kandidat 1: dieser Akt (${akt.was}) · 2: ${tauschKandidat()} · steht es zwei Lesungen, heilt die Tür selbst (fremde Akte auf die Linie, dann am Ort neu, einmal je Fall)` : null; // prettier-ignore
                    if (tot) (tod(tot), void page.evaluate((t) => r._bruchMelden(t), tot).catch(() => {}));
                    // DIE GPU DES AKTS (treiber 1, `gpuUrteil`): die längste Arbeit beim Namen in der Wirkung, das Rot in der Antwort (`gpu.rot`:
                    // `befehlUrteil` und die Probe enden damit ROT) und im Log der Tür
                    const gu = gpu ? gpuUrteil(gpu) : null;
                    if (gu && gu.rot.length && akt) console.log(`[tür] ROT GPU · Akt ${akt.nr} (${akt.autor} · ${akt.was}): ${gu.rot.join(" · ")}`);
                    // DAS AUGE DES AKTS (werk19): Luma und Schwarz der Mitte, vorher (der Akt davor) → nachher — jede Antwort nennt, was im Bild steht
                    const mitte = mitteZeile(schnappStand.mitte, schwarz && schwarz.mitte, bild && bild.rufe);
                    if (schwarz && schwarz.mitte) schnappStand.mitte = schwarz.mitte;
                    if (bild && bild.erdbau && akt) erdbauBuch.unshift({ nr: akt.nr, autor: akt.autor, was: String(akt.was).slice(0, 80), um: Date.now(), ...bild.erdbau }), erdbauBuch.splice(8);
                    const wirkung = akt && akt.seit ? wirkungZeile(Date.now() - akt.seit, bild, heil.an ? `heilt (${heil.an.grund.slice(0, 80)})` : heil.tot ? "ist tot" : "steht", liegen, tot, akt.raum, mitte) + (gu ? ` · ${gu.zeile}` : "") + wacheZeile(puls.wache) : null; // prettier-ignore
                    res.end(JSON.stringify(Object.assign(tot ? { bildTot: tot } : {}, { ms: Date.now() - t0 }, akt ? { akt: akt.nr, ...(akt.seit ? { wartete: akt.seit - akt.ankunft } : {}), ...(akt.reihe ? { reihe: akt.reihe } : {}), ...(akt.quitt ? { quittung: akt.quitt } : {}), ...(wirkung ? { wirkung } : {}), ...(bild ? { bildUhr: bild } : {}), ...(gu ? { gpu: { zeile: gu.zeile, rot: gu.rot, lang: (gpu.buch && gpu.buch.lang) || [] } } : {}) } : {}, o, koordinator.length ? { koordinator } : {}))); // prettier-ignore
                };
                if (!(akt && akt.seit) || OHNE_WELT || !page) return ende(null);
                // neben der Uhr des Bilds die EINE Speicher-Lesung des Akts (`aktLiegen`, fluss 49) — beide in derselben Frist
                // DIE LESUNG LIEST IN DER LEBENDEN WELT (netz 7.12., Koordinator: „300–600 ms Stand bei JEDEM Akt aller Macher“): die Arbeit
                // des Akts ist getan — hält er den Loop, gibt er ihn VOR der Lesung zurück (derselbe Griff wie `tuerAus`, die Tür bleibt
                // seine, kein Nächster liest mit); bis hier lasen Stichprobe und Uhr im gehaltenen Loop, und jede Lesung war ein Bild
                const lebt = loopGabe(welt.lebt, akt, tuer.halter) ? Promise.race([page.evaluate(() => (window.__buehneAus && __buehneAus(), window.__loop && __loop(true))).catch(() => {}), sleep(BILD_PULS.evalMs)]) : Promise.resolve(); // prettier-ignore
                const liegen = lebt.then(() => Promise.race([aktLiegen(akt), sleep(WIRKUNG_LESEN_MS).then(() => null)]));
                const bild = lebt.then(() => Promise.race([page.evaluate(BILD_DES_AKTS, akt.nr, akt.weg === "/tausch"), sleep(WIRKUNG_LESEN_MS).then(() => ({ ungelesen: `die Seite antwortete nicht binnen ${WIRKUNG_LESEN_MS} ms` }))]).catch((e) => ({ ungelesen: fehlerText(e).split("\n")[0].slice(0, 120) }))); // prettier-ignore
                // das Bild der Leinwand am Ende des Akts (`schwarzLesen`, ein Schnappschuss — ein zweiter nur, wenn der erste schwarz war)
                const schwarz = bild.then((u) => (u && u.leinwand && u.rufe > 0 ? schwarzLesen(u.leinwand).then((hs) => ((schnappStand.leinwand = u.leinwand), schwarzBuchen(hs, u.rufe, { nr: akt.nr, autor: akt.autor, was: akt.was, tausch: akt.weg === "/tausch" }), { urteil: schwarzUrteil(hs, u.rufe), mitte: mitteWert(hs) })) : null)).catch(() => null); // prettier-ignore
                const gpu = lebt.then(() => Promise.race([page.evaluate(GPU_DES_AKTS, akt.seit, GPU_BAND.schlangeMs), sleep(GPU_BAND.schlangeMs + 1000).then(() => ({ ungelesen: `die Seite antwortete nicht binnen ${GPU_BAND.schlangeMs + 1000} ms` }))]).catch((e) => ({ ungelesen: fehlerText(e).split("\n")[0].slice(0, 120) }))); // prettier-ignore
                Promise.all([bild, liegen, schwarz, gpu]).then(([b, l, s, g]) => ende(b, l, s, g)); // prettier-ignore
            };
            let b = {};
            try {
                b = d ? JSON.parse(d) : {};
            } catch {}
            const t0 = Date.now();
            // DIE HEILUNG UND DER SPEICHER IN `/akt` (fluss 3): `heilt` (Grund, seit), `tot` (drei Heilungen fielen), der Speicher der Seite und je
            // Autor · Befehl, was seine Akte am Speicher ließen (die größten zuerst — der Täter des Wachstums beim Namen)
            // `je`: je Autor · Griff, was seine Akte liegen ließen, mit den Büchern, die es halten; `buecher`: die lebenden Bytes je Buch
            // (die Stichprobe seit dem ersten Akt je Isolat), die größten zuerst
            const speicherBild = () => ({ heap: speicher.heap ? { ...speicher.heap, vorS: Math.round((Date.now() - speicher.heap.um) / 1000) } : null, mb: speicher.mb == null ? null : Math.round(speicher.mb),grenzeMb: speicher.grenzeMb && Math.round(speicher.grenzeMb), faeden: speicher.isolate ? ((speicherFalte([{ mb: 0, isolate: speicher.isolate }]) || {}).isolate || []).map((x) => (speicher.netz && speicher.netz.has(x.name) ? { ...x, knoten: speicher.netz.get(x.name).knoten, netze: speicher.netz.get(x.name).netze, erneuert: speicher.netz.get(x.name).erneuert } : x)) : null, faedenVorS: speicher.isolateUm ? Math.round((Date.now() - speicher.isolateUm) / 1000) : null, je: [...speicher.je].sort((a, b) => b[1].mb - a[1].mb).slice(0, 8).map(([k, v]) => `${k}: ${v.mb >= 0 ? "+" : ""}${Math.round(v.mb)} MB in ${v.n} Akten${v.buch && buchZeile(v.buch) ? ` — ${buchZeile(v.buch)}` : ""}`), buecher: speicher.buecher ? [...speicher.buecher].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([b, x]) => [b, Math.round(x / 1048576)]) : null, orte: speicher.orte.map(ohneStand), platte: puls.platte || null }); // prettier-ignore
            const heiltBild = () => (heil.an ? { grund: heil.an.grund, seitS: Math.round((Date.now() - heil.an.seit) / 1000), n: heil.an.n } : null);
            // WAS DAS SYSTEM VERURSACHT (werk 14, `kachelStufe`): ein Akt in der Reihe hinter einem fremden wartet auf die Tür, eine
            // heilende Welt hält alle — die Kachel färbt „wartet“ mit der Ursache, nie den Stillstand des Machers
            // (werk 15) eine LADENDE Welt (Ladeschirm, oder die Ankunft steht noch nicht — dieselben zwei wie `weltZeile`) hält alle ebenso:
            // ihr Tausch und ihr Bild warten auf sie, nie auf den Macher
            const weltLaedt = () => (boot.schirmBuch && boot.schirmBuch.jetzt ? `welt lädt (${schirmKurz(boot.schirmBuch.jetzt)})` : puls.ankunft && puls.ankunft.steht == null ? `welt lädt (${puls.ankunft.art || "Ankunft"})` : null); // prettier-ignore
            const tuerWarten = () => ({ ...(weltLaedt() ? { "*": weltLaedt() } : {}), ...Object.fromEntries(tuer.reihe.filter((a) => a !== tuer.halter && a.autor).map((a) => [a.autor, `tür (${a.wartet ? `wartet hinter ${a.wartet.grund}` : tuer.halter ? tuer.halter.autor : "frei"}${gliedJetzt() && gliedJetzt().autor !== a.autor ? `, Paar von ${gliedJetzt().autor} noch ${gliedJetzt().restS} s` : ""})`])), ...(heil.an ? { "*": "welt heilt" } : {}) }); // prettier-ignore
            if (req.url === "/akt" && b.vormerken) tuer.vorgemerkt = require("./tuer-uebergabe.cjs").vormerkNimm(b.vormerken, Date.now()); // der Übergeber pachtet die Tür je Blick 3 s
            if (req.url === "/akt") SCHRITT_LIB.schrittAltern(tuer.schritte, Object.fromEntries(tuer.je), Date.now()); // der Beendete verlässt das Gedächtnis
            if (req.url === "/akt") return send({ halter: aktBild(tuer.halter), glied: gliedJetzt(), vorgemerkt: tuer.vorgemerkt && tuer.vorgemerkt.bis > Date.now() ? tuer.vorgemerkt : null, reihe: tuer.reihe.map(aktBild), je: Object.fromEntries(tuer.je), nachreich: [...tuer.nachreich].map(([baum, n]) => ({ baum, ich: n.ich || null, was: n.was, seitS: Math.round((Date.now() - n.seit) / 1000) })), tausch: tauschBild(), ladeSchmutz: tauschSeitLaden.filter((t) => t.autor === "laden").map((t) => t.datei), welt: welt.kopf, entwurfLinie: entwurfLinieBild(), folgeHaelt: welt.folgeHaelt || null, laut: tuerLaut, heilt: heiltBild(), tot: heil.tot || puls.tot || (browser && !browser.isConnected() && !heil.an ? `die Tür :${PORT} steht ohne Browser (er riss${heil.abgegeben ? ` in der Abgabe an ${heil.abgegeben}` : ""}, keine Heilung läuft) — tot` : null), schwarz: schnappStand.urteil, schwarzHeil: puls.schwarz, vorhangSteht: puls.vorhangStill, ankunftHaengt: puls.ankunftStill ? { ...puls.ankunftStill, stillS: puls.ankunftStill.fall ? Math.round((Date.now() - puls.ankunftStill.fall.seit) / 1000) : null } : null, erdbau: erdbauBuch, tuerTod: boot.tuerTod || null, uebernahme: boot.uebernahme || null, tuer: { pid: process.pid, kopf: boot.kopf || null, code: boot.code || null, linie: tuerCode() }, bild: puls.jetzt, werkzeuge: werk.letzt, leistung: puls.leistung || puls.wache ? { ...(puls.leistung || {}), wache: puls.wache || null } : null, glieder: puls.glieder || null, ankunft: puls.ankunft ? { ...puls.ankunft, ladung: ladungKurz(boot.ladeBuch) } : null, lebt: !!welt.lebt, ladungen: ladeBild(boot.ladeBuch), treppe: { ...treppeBild(), steht: !treppe.ab }, ladeschirm: schirmBild(boot.schirmBuch, puls), profil: boot.profil || null, speicher: speicherBild(), haushalt: werkJson(WERK_HL().HAUSHALT_BLATT), karte: { stand: werkJson(KARTE_STAND), buchung: werkJson(KARTE_BUCHUNG) }, landungen: landungenBild(), wunden: ((werkJson(WERK_WUNDEN) || {}).taeter || []).map((w) => ({ kopf: w.kopf, baum: path.basename(w.baum), geraet: w.geraet, s: w.s, um: w.um })), zeugen: zeugenBild(werkJson(ZEUGEN_FALSCH), Date.now()), schritte: SCHRITT_LIB.schrittBild(tuer.schritte, tuer.dauern, Date.now(), Object.fromEntries(tuer.je), werkJson(WERK_BRIEFE) || {}, tuerWarten(), true), mass: SCHRITT_LIB.geraetMass(tuer.schritte), lesen: Object.fromEntries(tuer.lesen) }); // prettier-ignore
            // DER IPERKA-STAND (`werkbank.cjs schritt`): { buchstabe, zeile } vom Macher, { studio } vom Studio-Griff, { lande } vom Griff `lande`
            // (die Zeile an einen Macher ist das WORT, `werkbank.cjs wort --an` — scripts/lib/wort.cjs, über alle Geräte)
            if (req.url === "/schritt") {
                const von = String(req.headers["x-autor"] || "unbenannt");
                if (von === "unbenannt") return send({ fehler: "schritt: der Rufer trägt keinen Namen — WERKBANK_AUTOR=<name>" });
                // DER PULS DES PLATZES (tuer3, `platzPuls`): der Wächter des Geräts, an dem sein Agent lebt, nennt der Heim-Tür nur „er lebt“ —
                // der Kontakt rückt, Buchstabe, Blätter und Brief bleiben; ein A oder ein unbekannter Macher bleibt, wie er ist
                if (b.puls) {
                    const e = tuer.schritte.get(von);
                    // (tuer4; Koordinator 20:15: tiere1 und rad1, Heim OMEN, Agent an der Radeon, fehlten an der OMEN — ein Platz, dessen Macher
                    // an seiner Heim-Tür noch nichts rief, hatte keinen Eintrag, und der Puls rückte nichts): der Puls eines Gasts (Macher-Name,
                    // `x-baum` <baum>@<gerät>) ohne Eintrag legt ihn als „?“ — die Kachel zählt ihn ab dem ersten Puls, sein `schritt I` setzt fort
                    const gast = String(req.headers["x-baum"] || "");
                    if (!e && /\d$/.test(von) && /@/.test(gast)) {
                        const t = Date.now();
                        tuer.schritte.set(von, { buchstabe: "?", zeile: "der Platz lebt — an dieser Tür noch kein Schritt", seit: t, aufgabe: t, versuche: 0, an: [], baum: gast, kontakt: t }); // prettier-ignore
                        return send({ puls: true, neu: true });
                    }
                    const lebt = !!(e && e.buchstabe !== "A");
                    if (lebt) tuer.schritte.set(von, { ...e, kontakt: Date.now() });
                    return send({ puls: lebt });
                }
                const r = SCHRITT_LIB.schrittFort(tuer.schritte.get(von), b.lande !== undefined ? { lande: String(b.lande) } : b.landet ? { art: "landet", ...(b.rot ? { rot: String(b.rot).slice(0, 200) } : {}) } : b.studio ? { art: b.sieh ? "sieh" : "studio" } : { buchstabe: b.buchstabe, zeile: b.zeile, ...(b.blatt !== undefined ? { blatt: b.blatt } : {}), ...(b.brief && Number.isFinite(b.brief.um) ? { briefUm: b.brief.um } : {}), ...(b.brief && typeof b.brief === "object" ? { karte: SCHRITT_LIB.karteBilder(SCHRITT_LIB.briefSicht(b.brief)) } : {}) }, Date.now(), tuer.dauern, von, werkJson(WERK_BRIEFE) || {}); // prettier-ignore
                if (r.fehler) return send({ fehler: r.fehler });
                if (b.brief && typeof b.brief === "object") briefAnnehmen(von, b.brief);
                // EIN GELANDETER HALTER HÄLT NICHTS (tuer3, Koordinator 17:35: die OMEN nannte nach der Landung von patina5 noch FREMD LEBT für
                // drei seiner Dateien): seine Blobs sind die Linie, die Folge trägt sie — sie sperren keinen Griff und stehen nicht mehr als fremd
                if (b.lande !== undefined) for (const t of tauschSeitLaden) if (t.autor === von && t.fremd) (t.gelandet = t.fremd), (t.fremd = null); // prettier-ignore
                // (A134) seine Pacht fällt mit dem Wortlaut seines Worts (`gliedFaellt`), wer hinter ihm wartete, tritt jetzt ein
                if (b.lande !== undefined && tuer.glied && tuer.glied.autor === von) gliedFaellt({ um: Date.now(), grund: typeof b.lande === "string" && b.lande ? b.lande : `${von} landete` }); // prettier-ignore
                if (b.lande !== undefined) tuerWeiter();
                // (platz7, A28) DIE EDITS DES PLATZES fallen mit ihm: was er an dieser Tür grub, nimmt die Welt als Ereignis zurück (vorlauf2),
                // nie ein Gegen-Ereignis — bis hier standen platz5s drei Löcher an der OMEN nach seiner Rente (10.12.)
                const ks = b.lande !== undefined && page ? SCHRITT_LIB.erdbauDesPlatzes(erdbauBuch, von) : [];
                if (ks.length) {
                    const z = await page.evaluate((K) => K.map((k) => { try { return !!r._editZuruecknehmen(k); } catch { return false; } }), ks).catch(() => []); // prettier-ignore
                    for (const e of erdbauBuch) for (const x of e.neu || []) if (ks.includes(x.kennung)) x.zurueck = Date.now();
                    console.log(`[werkbank] ${von} endet: ${z.filter(Boolean).length} von ${ks.length} Erdbau-Edits zurück (${ks.join(" · ")})`);
                }
                tuer.schritte.set(von, r.e);
                // (platz5 A134) das Bild des Studios (`studio <name> sieh`) steht mit seiner Strömung in der Kachel, ohne weiteren Ruf
                if (b.studio && (b.bild || b.zeile)) SCHRITT_LIB.bildInKachel(tuer.schritte, von, { art: "bild", datei: typeof b.bild === "string" ? b.bild : null, zeile: String(b.zeile || "").replace(/\s+/g, " ").trim().slice(0, 200) }, Date.now()); // prettier-ignore
                if (r.zeile) SCHRITT_LIB.schrittAn(tuer.schritte, von, r.zeile, "tür", Date.now()); // (werk 7) der verweigerte Studio-Zug: vorn in der Antwort des Studio-Griffs
                // DER NERV (werkbank1): die Prozesse neben der Tür, die der Ruf des Machers sah — je an die Kachel ihres Machers (sonst des Rufers), ROT als Prozess-Wunde
                if (Array.isArray(b.nerv)) SCHRITT_LIB.nervSetzen(tuer.schritte, von, b.nerv, Date.now());
                const fiel = SCHRITT_LIB.schrittBaum(tuer.schritte, von, req.headers["x-baum"]); // ein Baum, ein Macher: kein Geist
                prozessSchreiben(tuer);
                // die Antwort urteilt mit DENSELBEN Briefen wie `/akt` (ohne sie stand vor jedem Ruf „ohne Brief gestartet“)
                return send({ schritt: SCHRITT_LIB.schrittBild(new Map([[von, tuer.schritte.get(von)]]), tuer.dauern, Date.now(), Object.fromEntries(tuer.je), werkJson(WERK_BRIEFE) || {})[von], ...(fiel.length ? { fiel } : {}) }); // prettier-ignore
            }
            // DAS NACHREICHEN (fluss 41, `nachreichImpuls` → `nachreichLauf`): ein Griff legt sein Vorher ab — die Tür urteilt an der
            // geschlossenen Welt, je Baum der jüngste; kein Akt, kein Prozess, die Antwort sofort
            if (req.url === "/nachreich") {
                if (!b || !b.vor || !b.was) return send({ fehler: "nachreich: das Blatt trägt kein Vorher (`vor`) oder keinen Namen (`was`)" });
                const baum = String(req.headers["x-baum"] || "ohne-baum");
                const id = `${baum}-${Date.now().toString(36)}`;
                tuer.nachreich.set(baum, { ...b, id, seit: Date.now() });
                nachreichLauf(tuer.nachreich, baum, id).catch((e) => console.log(`[nachreich] ${b.was} (${baum}) warf: ${fehlerText(e).split("\n")[0]}`)); // prettier-ignore
                return send({ nachreich: id });
            }
            // DIE TOTE TÜR NENNT IHREN AUFRUF UND STARTET NEU (tuer2; Radeon 8.12. 15:47: die tote Tür sperrte auch `/status`, `uebergabe`
            // fiel an „nennt keinen Aufruf“, der Koordinator stoppte sie und startete sie von Hand): `/status` trägt an der toten Tür
            // `boot` (ihr Aufruf), ohne die tote Seite zu fragen; `/neustart` nimmt Stufe 2 der Treppe (`tuerNeustart`) — NUR an einer
            // toten Tür (eine lebende übergibt sich mit ihrem Browser). Die Antwort nennt Log und Schein, an denen der Rufer die Ankunft liest
            if (heil.tot && req.url === "/status") return send({ tot: heil.tot, boot: Object.assign({ art: bootArt() }, boot) });
            // (A39b) DIE MEISTER-TÜR LÄDT FÜR KEINEN MACHER: laden, neu starten und stoppen prüft die Tür selbst (scripts/lib/wort.cjs
            // `tuerWegAbsage`, OWASP 2021 A01 verweigern als Vorgabe) — vor jedem ladenden Weg, an der toten wie an der lebenden Tür
            const meisterAbsage = require("./wort.cjs").tuerWegAbsage({ geraet: require("os").hostname(), port: PORT, weg: req.url, autor: req.headers["x-autor"] }); // prettier-ignore
            if (meisterAbsage) return console.log(`[tür] ${meisterAbsage.split(" — ")[0]}`), send({ fehler: meisterAbsage, abgesagt: true });
            if (req.url === "/neustart") {
                if (!heil.tot) return send({ fehler: `/neustart: die Tür :${PORT} lebt — sie übergibt sich (\`uebergabe\`), neu startet nur eine tote` }); // prettier-ignore
                const log = ablage(`tuer-${PORT}.log`);
                const wer = String(req.headers["x-autor"] || "unbenannt").slice(0, 40);
                res.on("finish", () => void tuerNeustart(`die tote Tür startet neu auf Ruf von ${wer} (${String(heil.tot).slice(0, 160)})`, "uebergabe").catch((e) => tod(`NEUSTART fiel: ${fehlerText(e).split("\n")[0]}`))); // prettier-ignore
                return send({ neustart: true, log, ab: fs.existsSync(log) ? fs.statSync(log).size : 0, schein: ablage(`tuer-${PORT}-letzte.json`) }); // prettier-ignore
            }
            // ein freier Ruf an die Seite, während sie neu entsteht (oder tot steht), fällt laut mit dem Grund — nie ein Wurf der toten Seite
            if ((heil.an || heil.tot) && req.url !== "/stop" && TUER_FREI.has(req.url)) return send({ fehler: heil.an ? `DIE WELT HEILT seit ${heiltBild().seitS} s — ${heil.an.grund}` : heil.tot, heilt: heiltBild() }); // prettier-ignore
            if (req.url === "/weltkopf") {
                // `lebt`: die Folge sagt, die Welt LEBT zwischen den Akten (`folge --lebt`) — jeder Akt gibt am Ende seine Bühne zurück
                if (typeof b.lebt === "boolean") {
                    welt.lebt = b.lebt;
                    // wird die Welt lebend erklärt und hält sie kein Akt, läuft ihr Loop ab jetzt (nie erst am Ende des nächsten Akts)
                    await page.evaluate((l, frei) => void ((window.__weltLebt = l), l && frei && window.__loop && (window.__buehneAus && __buehneAus(), __loop(true))), b.lebt, !tuer.halter).catch(() => {}); // prettier-ignore
                }
                const k = b.kopf && gitKennung(`${b.kopf}^{commit}`);
                if (k) welt.kopf = k;
                // (A134) der Halt der Folge (Datei, Grund, seit) steht im Stand der Tür, bis die Folge ihn fallen meldet — `akt.folgeHaelt`
                if (b.haelt !== undefined) welt.folgeHaelt = b.haelt && typeof b.haelt === "object" ? { datei: b.haelt.datei ? String(b.haelt.datei).slice(0, 200) : null, grund: String(b.haelt.grund || "").slice(0, 240), seit: Number(b.haelt.seit) || Date.now() } : null; // prettier-ignore
                // (A65) die Lesung der Linie: die Folge nennt je Takt, was sie las (`linie`, `takt`) — der Blick der Tür trägt seine Zeit
                const gl = typeof b.linie === "string" && /^[0-9a-f]{7,40}$/.test(b.linie) ? b.linie : k;
                if (gl) welt.linie = { kopf: gl, t: Date.now(), takt: Number(b.takt) > 0 ? Number(b.takt) : (welt.linie && welt.linie.takt) || null, wip: Array.isArray(b.wip) ? b.wip.slice(0, 20).map(String) : (welt.linie && welt.linie.wip) || null }; // prettier-ignore
                welt.geteilt = true; // eine Folge meldet sich: die Welt ist geteilt (die Tür des Orts gehört dem Meister)
                return send(k || !b.kopf ? { welt: welt.kopf, lebt: !!welt.lebt } : { fehler: `kein Kopf: ${b.kopf}` });
            }
            const imAkt = req.headers["x-akt-geheim"] === IM_AKT_GEHEIM && tuer.halter && String(tuer.halter.nr) === String(req.headers["x-im-akt"]); // prettier-ignore
            // DIE TÜR SAGT DIE WAHRHEIT (fluss 6): an der geteilten Welt (eine Folge meldete sich, oder der Meister startete sie) stellt
            // NUR der Meister den Spieler um — jeder andere Rufer fällt beim Namen, der Spieler bleibt, wo er steht
            const rufer = String(req.headers["x-autor"] || "unbenannt");
            // KEIN MACHER STEHT VOR EINER WAND (takt 13; Schöpfer 6.12. ≈ 20:00: „wieso gesperrt, dir wieder eigene wände gestellt?“):
            // bis hier wies die geteilte Welt jedes `umstellen` außer dem des Meisters ab (d7a9e304), und ein Bild, dessen Kamera jenseits
            // der geladenen Welt stand, fiel mit dem Rat, umzustellen — eine Wand, die auf die andere zeigte. Jetzt fährt beides als
            // SCHAU in EINEM Akt (hin, das Bild am Ort, zurück; die Welt steht danach, wo sie stand): `umstellen` eines Machers mit dem
            // Schirm am Ort, ein fernes `bild` mit seiner Pose. Ihre eigenen Wege (`imAkt`) nimmt die Tür von jedem Rufer
            if (req.url === "/umstellen" && !imAkt && (welt.geteilt || process.env.WERKBANK_AUTOR === "meister") && rufer !== "meister") {
                req.url = "/schau";
                b = { ort: b.ort, pose: b.pose, sicht: b.sicht, x: b.x, z: b.z, innen: { weg: "/schirm", last: { datei: b.datei } }, umstellen: true };
            }
            // (platz6) auf JEDEM Weg — allein, im Akt der Probe, jedes Halters außer der Schau selbst (`bildFernFrage`, blick-befehl): bis
            // hier fuhr nur ein Bild von außen als Schau, `probe … -- bild <fern>` sagte ab, und der Macher hielt die Tür dreimal je Beleg
            if (WERKBANK_NAMEN.bildFernFrage(req.url, b, imAkt, imAkt && tuer.halter ? tuer.halter.weg : null)) {
                const fern = await page.evaluate((x, z) => !!st.voxelChunks && !st.voxelChunks.has(`${Math.floor(x / r._voxelChunkConfig(0).span)},${Math.floor(z / r._voxelChunkConfig(0).span)}`), +b.px, +b.pz).catch(() => false); // prettier-ignore
                // DAS FERNE BILD IST EINE SCHNELLREISE (platz8, B3d; Cerny 2019: 15 s → 0,8 s): wie die Fahrt wartet die Schau auf den
                // Boden (Deckel 8 s, `WEGE_BAND.warteS`) und schießt im Regler der Welt (`frei`) — bis hier hob `voll` die Decke auf
                // 1000 ms und wartete, bis der frisch erreichte Ring in loadScale 1 stand: an der Hang-Pose hielt der Akt die Welt 180 s
                // (A160) der Sprung der Welt-Uhr (`--tage` · `--jahre`) reitet auf der Schau, nicht im inneren Bild — dort fiel er still
                if (fern) [req.url, b] = ["/schau", { x: +b.px, z: +b.pz, stufen: ["boden"], warteS: 8, tage: b.tage, jahre: b.jahre, innen: { weg: "/bild", last: { ...b, tage: undefined, jahre: undefined, regler: b.regler || "frei", fernGetragen: true } } }]; // prettier-ignore
            }
            // ein Tausch ohne Ziel (weder kern noch datei noch zug) kommt von einem Rufer, der neuer ist als diese Tür: sein Wort
            // fällt mit dem Satz statt mit `kernTausch(null)` und dem Wurf des Banners
            if (req.url === "/tausch" && WERKBANK_NAMEN.tauschOhneZiel(b))
                return send({ fehler: `der Tausch trägt kein Ziel — es fehlt eines von ${WERKBANK_NAMEN.TAUSCH_ZIEL.join(" · ")}, es kam nur ${Object.keys(b).join(" · ") || "nichts"} (der Rufer baut sein Wort wie werkbank-tausch-aus.cjs \`last\`)`, ohneZiel: true }); // prettier-ignore
            // DIE LADENDE TÜR WEIST DEN TAUSCH AB (OMEN 7.12. 14:06: während 4851 kalt lud, tauschte ein Macher, ein Bild hielt 5,2 s — die
            // Absprache per Wort „kein Tausch, bis ich steht sage“ las er erst danach): solange ein Laden läuft oder wartet oder die Ankunft
            // nicht steht, fällt jeder Tausch beim Namen, sofort, ohne Akt — die Tür kennt den Zustand; die Absprache per Wort fällt
            // (werk23, Koordinator 17:24) die PROBE tauscht wie der Tausch: dieselbe Abweisung; und der ARBEITER beim ersten Laden hält
            // ebenso — nach einem Laden der 4496 hielt der Gau-Faden (`_gauFrage`) seinen ersten Auftrag über 60 s, jede Quittung eines
            // Tauschs wartete dahinter bis zur Frist (28,8 s), bewohner31 fiel zweimal ROT (Akt 1790, 1796) mit sauberem Kern
            if ((req.url === "/tausch" || req.url === "/probe") && !b.selbsttest && !imAkt && !b.tuer) {
                const laden = [tuer.halter, ...tuer.reihe].find((a) => a && a.weg === "/reload");
                // nur ein LADEN hält (Akt /reload, Ladeschirm, eine Ankunft nach dem Laden) — nie die offene Ankunft eines Tauschs: gemessen
                // 4496 13:22, nach dem Tausch von bewohner29 stand „leute offen“ 72 s und länger; sein heilender Tausch muss durch
                const A = puls.ankunft;
                // (ankunft2, A23; OMEN 9.12. 19:22 → 19:50: eine Ankunft „laden“, deren Seite stand, deren Stufe aber nie schloss, hielt jeden
                // Tausch ab — auch die Folge, die die Linie bringt, und `--zurueck`; die Welt blieb 28 min bei 5478dc874b) — der Weg ZUR Linie
                // geht durch eine offene Ankunft, nur ein Ladeschirm hält ihn; jede Abweisung nennt, was die Ankunft hält
                const zurLinie = String(req.headers["x-autor"] || "") === "folge" || !!b.zurueck;
                // (A137, `tauschAbsage`) die Treppe hält die Wahrheit „angekommen“ (`treppe.ab` ab jeder Ladung bis zur Ankunft) — die
                // Ankunft der Seite kann vom Bild davor stehen, während `zugFrisch` lädt (GTX 14.12. 11:08: drei Akte hielten je 210 s)
                const lage = { laden, schirm: boot.schirmBuch && boot.schirmBuch.jetzt ? schirmKurz(boot.schirmBuch.jetzt) : null, ankunft: A, treppe, zurLinie, ohneWelt: OHNE_WELT, jetzt: Date.now() }; // prettier-ignore
                // (platz3, A184) kein Auftrag eines Fadens hält den Tausch: wer das Buch nicht quittiert, gebiert der Tausch neu (`_fadenNeuGebaeren`)
                const ab = tauschAbsage(lage);
                if (ab) {
                    console.log(`[tür] Tausch von ${req.headers["x-autor"] || "unbenannt"} abgewiesen: ${ab.grund}`);
                    return send({ fehler: `${ab.grund}, die Welt steht nicht — tausch nach steht (\`/akt\` → ankunft.steht)`, laedt: true, restS: ab.restS }); // prettier-ignore
                }
            }
            if ((!TUER_FREI.has(req.url) || uhrLesen(req.url, b)) && !imAkt) {
                const ding = b.kern || (STAMM_BUCH.test(String(b.datei)) ? b.datei : "") || b.ort || b.name || ""; // das getauschte Buch, der Ort — nie die Datei eines Bilds
                akt = { nr: ++tuer.nr, autor: String(req.headers["x-autor"] || "unbenannt"), was: req.url.slice(1) + (ding ? " " + ding : ""), id: String(req.headers["x-akt-id"] || ""), ankunft: Date.now() }; // prettier-ignore
                akt.weg = req.url;
                // (platz8, A134) der Griff eines Tauschs oder einer Probe kennt seine Sperre schon in der Reihe: `tuerWeiter` lässt ihn hinter
                // einem lebenden Halter warten, statt ihn am Beginn abzusagen — dieselbe `zugUrteil` wie am Beginn, kein zweiter Weg
                if ((req.url === "/tausch" || req.url === "/probe") && b && !b.selbsttest) akt.sperre = (lebend) => zugUrteil(akt.weg, b, akt.autor, lebend); // prettier-ignore
                // DIE ART DES AKTS (Koordinator 4.12., der Ring der Meister-Welt brach an jedem Lese-Takt der Folge): „liest“ nur ein eval,
                // dessen Rufer es so erklärt (`art: "liest"`, der Neben-Ruf einer Werkbank ohne `/lesen`); jeder andere Akt ändert die Welt
                // oder führt die Kamera (tausch, probe, bild, umstellen, reload, eval …) und bricht das Fenster des Preises
                akt.art = req.url === "/eval" && b && b.art === "liest" ? "liest" : "aendert";
                if (leserHoertUmzug(tuer.halter, req.url, akt.art, UMZUG_WEG)) return send({ fehler: umzugLaeuftZeile(tuer.halter), tauschLaeuft: aktBild(tuer.halter) }); // prettier-ignore
                akt.laut = (text) => send({ fehler: text, laut: true });
                // der Späte nach der Abgabe (A134): die Tür ist schon des Nachfolgers — er bekommt die Brücke, nie ECONNRESET
                // (platz7, A151) lebt der Nachfolger nicht und ist der Browser nicht gelöst, nimmt die Tür sich zurück und dient DIESEM Akt
                if (heil.abgegeben) {
                    const TUA = require("./tuer-uebergabe.cjs");
                    const w = TUA.abgabeWacheWahl({ abgegeben: heil.abgegeben, geloest: !!heil.geloest, seit: heil.abgabeSeit });
                    if (!w || !abgabeZurueck(`${w.grund} (bemerkt am Akt ${akt.nr} von ${akt.autor})`, heil.abgegeben, w.haengtMs)) return akt.laut(TUA.abgabeLaut(heil.abgegeben, "?", akt.nr)); // prettier-ignore
                }
                const vor = tuer.halter;
                const drin = new Promise((ja) => (akt.los = ja));
                res.on("close", () => {
                    if (!res.writableEnded && tuer.halter !== akt && tuer.reihe.includes(akt)) {
                        console.log(`[tür] Akt ${akt.nr} (${akt.autor} · ${akt.was}): der Rufer ging vor seinem Beginn — die Reihe läuft weiter`);
                        tuerAus(akt);
                    }
                });
                // DIE FOLGE HAT VORRANG (die Tür B): sie tritt vor jeden wartenden Akt, der nicht selbst die Folge ist — die Welt
                // steht an der Linie, bevor ein Macher an ihr misst (heute stand der Meister 16–27 Köpfe hinter ihr)
                tuerEinreihen(tuer.reihe, akt);
                if (vor) console.log(`[tür] Akt ${akt.nr} (${akt.autor} · ${akt.was}) wartet auf ${aktZeile(vor)}`);
                tuerWeiter();
                // DIE GRENZE DES LESERS (platz8 A134, `leserGrenze`): ein Leser, der nach REIHE_BAND.leserWartetS noch hinter einem fremden
                // Halter oder einer Tür ohne Akt steht, kehrt mit dem Halter beim Namen zurück — vorher stand er an der OMEN 201 s stumm
                const TW = tuerWege().modul();
                if (TW.gliedLiest(akt)) {
                    akt.grenzeUhr = setTimeout(() => {
                        if (res.writableEnded || tuer.halter === akt || !tuer.reihe.includes(akt)) return;
                        TW.reiheBuchen(tuer.reihe, tuer.halter, tuer.glied, Date.now());
                        const z = TW.leserGrenze(akt, tuer.halter, Date.now());
                        if (!z) return;
                        console.log(`[tür] ${z.split(" — ")[0]}`);
                        send({ fehler: z, leserGrenze: true, halter: tuer.halter ? aktBild(tuer.halter) : null });
                        tuerAus(akt);
                    }, TW.REIHE_BAND.leserWartetS * 1000);
                }
                const los = await drin;
                clearTimeout(akt.grenzeUhr);
                if (!los) return; // der Rufer ging, bevor er dran war: sein Akt endet ohne einen Griff
                const wartete = Date.now() - akt.ankunft;
                console.log(`[tür] Akt ${akt.nr} beginnt: ${akt.autor} · ${akt.was}${wartete > 500 ? ` (wartete ${Math.round(wartete / 1000)} s)` : ""} · ${new Date().toISOString()}`); // die Zeit für `gpu-tod`
                tuer.je.set(akt.autor, { nr: akt.nr, was: akt.was, seit: Date.now() });
                // DIE ART DES AKTS am Eintrag des Machers (fluss 31, `prozessWunden`): ein Tausch, ein eigenes Bild — das Blatt des Prozesses steht neu
                // der Impuls des Studio-Halters (`/probe` mit `studio`, studio3 6.12.) ist ein Zug am Werktisch: R, nie das Bild K des Machers
                const artAkt = /^probe\b/.test(akt.was) && b && typeof b.studio === "string" ? "studio" : /^tausch\b/.test(akt.was) ? "tausch" : /^(bild|schirm|probe|blick)\b/.test(akt.was) ? "bild" : /^(lesen|lies|karte|eval|urteil)\b/.test(akt.was) ? "lesen" : null; // prettier-ignore
                akt.artAkt = artAkt;
                // das Ende eines Wartens in der Reihe ist ein Lebenszeichen der Kachel (werk 14): die Zeit hinter der Tür zählt nie als Stillstand
                // (werk 7) ein verweigerter abgeleiteter Sprung (Tausch → R, Bild → K; seit platz5 A134 weigert sich keiner am Blatt) stünde vorn in der Antwort dieses Akts
                for (const art of [wartete > 500 && tuer.schritte.has(akt.autor) ? "gewartet" : null, artAkt].filter(Boolean)) {
                    const r = SCHRITT_LIB.schrittFort(tuer.schritte.get(akt.autor), { art }, Date.now(), tuer.dauern, akt.autor, werkJson(WERK_BRIEFE) || {});
                    tuer.schritte.set(akt.autor, r.e);
                    // (tuer1) ein Rufer eines anderen Geräts (`x-baum` <baum>@<gerät>) führt seine Blätter an der Tür SEINES Geräts — hier
                    // fehlen sie immer; die Weigerung „R ohne Pflichtenheft“ wäre ein falscher Zeuge in jeder seiner Antworten
                    if (r.zeile && !/@/.test(String(req.headers["x-baum"] || ""))) SCHRITT_LIB.schrittAn(tuer.schritte, akt.autor, r.zeile, "tür", Date.now()); // prettier-ignore
                }
                SCHRITT_LIB.schrittBaum(tuer.schritte, akt.autor, req.headers["x-baum"]); // ein Baum, ein Macher: der Geist und der alte Name fallen
                prozessSchreiben(tuer);
                const zeichen = { nr: akt.nr, autor: akt.autor, was: akt.was, art: akt.art };
                const stempel = await page
                    .evaluate((a) => {
                        window.__werkAkt = a;
                        // (wache1) der Stand der Geschichte des Bodens beim Beginn des Akts — sein Ende liest, was er neu trägt (`BILD_DES_AKTS` → `erdbau`)
                        const wm = window.anazhRealm && anazhRealm.state && anazhRealm.state.worldMeta;
                        window.__werkEdits0 = wm && Array.isArray(wm.voxelEdits) ? wm.voxelEdits.length : null;
                        if (window.__bildUhr) __bildUhr.marke(a); // die Uhr des Bilds zählt ab hier für diesen Akt (`wirkung`)
                        try {
                            sessionStorage.setItem("werkAkt", JSON.stringify(a));
                        } catch {}
                        return window.__werkzeugStempel || null;
                    }, zeichen)
                    .catch(() => undefined);
                // DIE WERKZEUGE STEHEN, BEVOR DER AKT GREIFT (fluss 33): im selben Ruf gelesen — ein Akt nach einer Ladung an der Tür
                // vorbei (die Seite lud sich selbst, eine Übergabe mitten im Laden) fällt nie mehr an „__loop is not defined“
                if (stempel !== undefined && req.url !== "/reload" && req.url !== "/uebergabe")
                    await werkzeugeDa(stempel, `Akt ${akt.nr} (${akt.autor} · ${akt.was})`).catch((e) => tod(`die Werkzeuge kamen vor Akt ${akt.nr} nicht zurück: ${fehlerText(e).split("\n")[0]}`)); // prettier-ignore
            }
            // DER RUFER TRÄGT SEINE ARBEIT (w18-mensch-deckel): wer über `werkbankRuf` ruft (Kopf `x-rufer: traegt`), dessen Arbeit lebt in
            // der Seite, solange er lebt — stirbt er vor der Antwort (der Deckel der Punkte-Maschine beendet den Prozess der Probe), bricht
            // die Werkbank sie ab (welt-boot `seitenAbbruch`). Ein Ruf mit eigener Frist (der Zapfen der Sitzung, die Grundstellung) trägt den Kopf
            // nie: seine Frist ist kein Abbruch. Bis hier rechnete die Seite nach dem Deckel weiter (Radeon 5fb21e29: mensch.K1#1 am
            // Deckel 45 s, die Grundstellung vor mensch.K5#1 „/eval ohne Antwort binnen 60 s“, die Sitzung tot)
            // DIE ARBEIT DES RUFERS (rauch-nan Kopf 3): von ihrem Eingang bis zu ihrem Ende in der Seite steht sie in `totArbeit`, mit der
            // Zeit seines Tods — die Wache (`/wirt` gib, der Läufer ruft sie erst nach dem Ende der Probe) liest erst, wenn keine mehr läuft (an der Radeon las sie den Kontext einer Leiter, die über ihren
            // Deckel Bild um Bild weiter wartete: „Kontext gehalten“, aufwaerts#1 UNGEMESSEN)
            const lauf = { weg: req.url, name: "", tot: 0, fertig: false };
            lauf.ende = new Promise((ja) => (lauf.endet = ja));
            // die Wache des Haupt-Fadens (`tuerWache`) fragt, solange diese Arbeit in der Seite läuft; sie SCHNEIDET nur Code eines Machers
            // (`/eval`, `/lesen` — auch im Akt einer Probe), nie die Folge, nie einen Tausch — auch nicht den der Probe (takt 6: der Schnitt
            // mitten im Tausch ihres Buchs ließ einen halben Stand, der Rücktausch brach, die Welt lud neu — 8 von 33 Ladungen der
            // Meister-Welt 6.12. 04:13 → 12:41, je 65–70 s für jeden Macher; ein Tausch, der nie endet, fällt am Schlag des Bilds nach 20 s)
            if (akt || imAkt || req.url === "/lesen")
                lauf.wache = wache.an({ autor: akt ? akt.autor : imAkt ? tuer.halter.autor : rufer, was: akt ? akt.was : req.url.slice(1), akt: akt || (imAkt ? tuer.halter : null), schneidet: /^\/(eval|lesen)$/.test(req.url) }); // prettier-ignore
            // ein freier Ruf (`/lesen`, `/status`) läuft neben dem Halter: stirbt SEIN Rufer, bricht nichts ab — der Abbruch träfe die Arbeit des Halters
            if (req.headers["x-rufer"] === "traegt" && !TUER_FREI.has(req.url)) {
                totArbeit.add(lauf);
                res.on("close", async () => {
                    if (res.writableEnded || lauf.fertig) return;
                    lauf.tot = Date.now();
                    // DER UMZUG LÄUFT ZU ENDE (omen-c, 4.12.): ein abgebrochenes Umstellen oder Neu-Laden hinterlässt eine halb umgezogene
                    // Welt (4851 am b4c89f79: `umstellen stadt-voll` nach 400 s abgebrochen — der Spieler auf [NaN, 70,5, NaN], 1 Chunk);
                    // er hält die Tür bis zu seinem Ende, nie ein Abbruch mitten im Zug
                    if (UMZUG_WEG.test(req.url)) return console.log(`[abbruch] ${req.url}${lauf.name ? " " + lauf.name : ""}: der Rufer ist fort — der Umzug läuft zu Ende (zugOhneRufer: kein Abbruch, kein Laden), die Heilung ebenso`); // prettier-ignore
                    console.log(`[abbruch] ${req.url}${lauf.name ? " " + lauf.name : ""}: der Rufer ist fort, ${await abbrechen()} Abbruch`);
                });
            }
            // KEIN AKT ÜBERLEBT SEINEN RUFER (omen-c, 4.12.): ein Bild oder Tausch, dessen Rufer vor der Antwort ging, hält die Tür höchstens
            // `VERWAIST_MS` weiter — dann bricht die Werkbank die Arbeit in der Seite ab (`abbrechen`, die Epoche zuerst) und die Reihe läuft
            // weiter; das späte Ende des Akts räumt die Marke des Nächsten nicht. Bis hier hielt das Bild von mensch.bau.innen#3 (Akt 441,
            // die Probe tot an ihrer Frist) die Tür der 4851 über 6 min, ein Tausch (Akt 73) 450 s — jede Probe danach stand an ihrem Deckel
            if (akt && VERWAIST_WEG.test(req.url)) {
                const fort = () => {
                    if (res.writableEnded || lauf.fertig) return;
                    const tot = Date.now();
                    setTimeout(async () => {
                        if (lauf.fertig || tuer.halter !== akt) return;
                        akt.verwaist = true;
                        const n = await abbrechen();
                        console.log(`[tür] Akt ${akt.nr} (${akt.autor} · ${akt.was}): der Rufer ist seit ${((Date.now() - tot) / 1000).toFixed(1)} s fort — ${n} Abbruch, die Reihe läuft weiter`); // prettier-ignore
                        tuerAus(akt);
                    }, VERWAIST_MS);
                };
                // ging der Rufer schon, ehe dieser Akt hier ankam (zwischen seinem Beginn und hier liegt die Marke in der Seite): sofort
                if (!res.socket || res.socket.destroyed) fort();
                else res.on("close", fort);
            }
            // DER UMZUG OHNE RUFER LÄUFT ZU ENDE (platz5, `zugOhneRufer`; bis hier bruch1: abbrechen und frisch laden — Radeon 9.12. 12:24Z ging
            // der Rufer von Akt 4095 (platz2 · tausch) nach 0 s, LADUNG 5 lud die Meister-Welt kalt, jeder Macher stand ≈ 2 min): die Tür merkt
            // den Tod (`ruferFort`), der Umzug läuft atomar zu Ende, seine Frist (ZUG_HART_MS, `umzugEnde`) bleibt die Wehr gegen eine hängende
            // Seite, und ein angekommener Tausch fällt nach seiner Antwort als Akt der Tür auf die Linie (`send` → `zugOhneRuferTat`)
            if (akt && UMZUG_WEG.test(req.url)) {
                const fort = () => {
                    if (res.writableEnded || lauf.fertig || akt.ruferFort) return;
                    akt.ruferFort = Date.now();
                    console.log(`[tür] Akt ${akt.nr} (${akt.autor} · ${akt.was}): der Rufer ging vor der Antwort — der Umzug läuft zu Ende, kein Laden (zugOhneRufer)`); // prettier-ignore
                };
                if (!res.socket || res.socket.destroyed) fort();
                else res.on("close", fort);
            }
            // DIE STEMPEL-WACHE (scripts/lib/zerlege-linse.cjs): sobald der Pool steht, zählt sie jede verweigerte Abfrage.
            const stempel = () =>
                page
                    .evaluate(() => (window.__stempelWache ? __stempelWache() : null))
                    .then((w) => Object.assign({ warnung: stempelWarnung.n }, w || {}))
                    .catch(() => null);
            // DER KURZE LAUF vor der Bedienung: 1 s einschwingen, 0,5 s echter Loop, die Tiere gehalten
            // — ein LESER (fluss 28): ohne Bühne, die Tiere frei; Uhr, Wetter, Saison und Ort bleiben, wie der Spieler sie sieht
            const kurzLauf = (regler) => page.evaluate(ZL.lauf, { sek: 0.5, ein: 1, regler, tiere: "frei", buehne: false });
            // der Stempel zählt die Abfragen, die ein AKT verweigert bekam — ein freier Ruf (`/lesen`, `/status`) trägt keinen Akt und
            // zahlt keinen zweiten Ruf an die Seite (fluss 24: ein Lese-Ruf waren zwei page.evaluate, je ≈ ein Bild der Welt)
            if (akt) await stempel();
            try {
                // DIE STUNDE DES BLICKS (werk21, scripts/lib/strom-wache.cjs `uhrHin`): `schirm|bild|blick|lies|schau --uhr <h>` stellt die
                // Stunde IM Akt, das Gelesene ist die Welt zur Stunde h, `send` stellt die Uhr zurück, bevor die Antwort geht — kein zweiter
                // Akt dazwischen. Im `try` (werk23): ein Fehler der Stunde endet den Akt wie jeder andere (bis hier hielt er die Tür 60 s)
                // (reise1) die Jahreszeit (`saison`, ein Wort der Welt) ist dieselbe Eingabe: mit oder ohne Stunde, zurück mit ihr
                // (A134) der Sprung der Welt-Uhr um Tage und Jahre (`--tage` · `--jahre`) ist dieselbe Eingabe des Akts, zurück mit ihr
                // (A139) die Stunde aus der Sonne der Bühne eines Entwurfs (`--entwurf <g>` → `stundeEntwurf`): EIN Leser (`entwurfSonne`), EINE Bahn
                // der Welt (`sonneBahnSeite`), EIN Gesetz (`integriereStunde`, A128) — dieselbe Stunde, die `integriere` setzt; die Stunde des Rufs geht vor
                if (akt && b && b.stundeEntwurf != null && b.stunde == null && UHR_WEG.test(req.url) && page) {
                    const ES = require("./entwurf-saug.cjs"), gE = String(b.stundeEntwurf); // prettier-ignore
                    const sE = ES.entwurfSonne(gE);
                    if (!sE || !(sE.sonne || sE.licht)) return akt.laut(`entwurf ${gE}: die Bühne trägt keine Sonne (buehne.json sonne/licht, die Seite keine) — der Griff ist --stunde <0..1>`); // prettier-ignore
                    const bahn = await page.evaluate(ES.sonneBahnSeite).catch((e) => ({ fehler: fehlerText(e).split("\n")[0] }));
                    if (!bahn || bahn.fehler || !(bahn.bahn || []).length) return akt.laut(`entwurf ${gE}: die Welt nannte keine Bahn der Sonne (${(bahn && bahn.fehler) || "__weltLicht, _dayNightSunDirection"})`); // prettier-ignore
                    const St = ES.integriereStunde(sE, bahn.bahn);
                    (b.stunde = St.h), (b.stundeVon = `--entwurf ${gE}: ${St.quelle}`);
                }
                if (akt && b && (b.stunde != null || b.saison != null || b.tage != null || b.jahre != null) && UHR_WEG.test(req.url) && page) {
                    const SW = require("./strom-wache.cjs");
                    const u = await page.evaluate(SW.uhrHin, { h: b.stunde == null ? null : Number(b.stunde), saison: b.saison == null ? null : String(b.saison), tage: Number(b.tage) || 0, jahre: Number(b.jahre) || 0, stundeVon: b.stundeVon || null, nr: akt.nr, autor: akt.autor }, SW.UHR_BAND).catch((e) => ({ fehler: fehlerText(e).split("\n")[0] })); // prettier-ignore
                    if (u && u.fehler && !u.vor) return akt.laut(`${b.stunde != null ? `uhr ${b.stunde} ` : ""}${b.saison != null ? `saison ${b.saison} ` : ""}${b.tage != null ? `tage ${b.tage} ` : ""}${b.jahre != null ? `jahre ${b.jahre}` : ""}: ${u.fehler}`); // prettier-ignore
                    akt.stunde = u;
                }
                // DER AKT MISST AM NEUEN BUCH (fluss 25; Meister 5.12.: 18 Tausche „fährt unbestätigt“, die Probe von stadt 3 exportierte den
                // Plan am alten Buch): steht nach einem Tausch die Quittung eines Fadens offen (er rechnete noch, als `kern-neu` kam), wartet
                // jeder Akt, der die Welt misst oder ändert, sie ab — die Antwort nennt die Wartezeit je Faden (`quittung`), nach
                // QUITT_FRIST_MS fällt er LAUT mit dem Namen des Fadens und dem, was vor ihm rechnet (die Seite `_fadenQuittAbwarten`)
                if (akt && QUITT_WEG.test(req.url)) {
                    const q = await page.evaluate((f) => (typeof r._fadenQuittAbwarten === "function" ? r._fadenQuittAbwarten(f) : null), QUITT_FRIST_MS).catch((e) => ({ fehler: fehlerText(e).split("\n")[0] })); // prettier-ignore
                    // (werk23) wartete die Quittung hinter dem ersten Auftrag eines Arbeiters seit dem Laden, ist es das Laden, nie ein Rot
                    const erst = q && q.fehler ? await erstesLaden() : null;
                    if (erst) return send({ fehler: `${erst} — die Quittung wartete dahinter (${q.fehler.slice(0, 200)}); der Akt fällt ohne Rot, ruf ihn, wenn der Arbeiter antwortet`, laedt: true }); // prettier-ignore
                    if (q && q.fehler) return akt.laut(q.fehler);
                    if (q) akt.quitt = q;
                }
                // DER SCHIRM IST EIN LESER (fluss 30; Tür 4496 6.12. 07:00–07:02: Akt 1966 und 1969 `schirm` hielten die Welt je 60 s
                // bis zur Frist, beide Bilder SCHWARZ, danach „DAS BILD IST TOT … der Spiel-Loop ist aus“ — der kurze Lauf ersetzte den
                // Loop des Spiels durch seinen Mess-Takt, wartete die Quittung der Fäden und die GPU-Schlange ab und schoss 300 ms nach
                // dem Neustart des Loops, bei 2,5-s-Bildern vor dem ersten neuen Bild): läuft der Loop (die lebende Welt), nimmt er das
                // Bild, das der Spieler JETZT sieht, ohne zu warten, ohne den Takt anzufassen; steht er (die Welt ruht zwischen den Akten),
                // läuft er drei Bilder echten Loop und steht danach wieder, wie er stand. Kein Regler, keine Bühne, keine Ruhe
                // DIE MAPPE ALS BILD (scripts/lib/mappe.cjs): die Seite des Machers in einem Reiter dieses Browsers, ganz geschossen, der Reiter
                // geht und die Welt steht wieder vorn — die Welt selbst liest und ändert nichts
                if (req.url === "/mappe") {
                    if (!/\.html$/i.test(String(b.html || "")) || !fs.existsSync(b.html) || !/\.(png|jpe?g)$/i.test(String(b.datei || ""))) return send({ fehler: "/mappe: { html: <seite.html>, datei: <bild.png|jpg>, breit?, hoch? }" }); // prettier-ignore
                    const t0 = Date.now();
                    const reiter = await browser.newPage();
                    // (platz3, A67) das Standbild eines Entwurfs (werkbank-werk-baum.cjs `entwurfBild`): sein Fenster, geschossen nach zwei
                    // gezeichneten Bildern (MDN 2024: zwei requestAnimationFrame = ein Bild steht), als JPG im Fenster; die Mappe bleibt PNG, ganz
                    const jpg = /\.jpe?g$/i.test(b.datei);
                    const breit = Math.min(3840, Math.max(320, Math.round(Number(b.breit) || 1280)));
                    const hoch = Math.min(2160, Math.max(240, Math.round(Number(b.hoch) || 900)));
                    try {
                        await reiter.setViewport({ width: breit, height: hoch });
                        await reiter.goto(require("url").pathToFileURL(b.html).href, { waitUntil: "load", timeout: 20000 });
                        await reiter.evaluate(() => new Promise((ja) => requestAnimationFrame(() => requestAnimationFrame(ja))));
                        const sichtFehler = await reiter.evaluate(() => window.__sichtFehler || null);
                        if (sichtFehler) return send({ fehler: `/mappe: die Sicht der Seite warf „${String(sichtFehler).slice(0, 200)}“ — kein Bild in falscher Sicht` }); // prettier-ignore
                        ordnerFuer(b.datei);
                        await reiter.screenshot(jpg ? { path: b.datei, type: "jpeg", quality: 90 } : { path: b.datei, fullPage: true });
                    } finally {
                        await reiter.close().catch(() => {});
                        await page.bringToFront().catch(() => {});
                    }
                    return send({ datei: b.datei, ms: Date.now() - t0 });
                }
                if (req.url === "/schirm") {
                    const t0 = Date.now();
                    const lief = await page.evaluate(() => { const R = anazhRealm.state.renderer; return typeof R.getAnimationLoop === "function" && !!R.getAnimationLoop(); }); // prettier-ignore
                    // steht der Loop, zählt der Schirm drei neue Bilder unter dem EINEN Deckel (`__deckel`, 120 Gänge) — nie die Wanduhr
                    if (!lief) await page.evaluate(async () => { const R = anazhRealm.state.renderer, n0 = R.info.render.calls; __loop(1); for (const weiter = __deckel("der Schirm zählt drei Bilder", 120, false); R.info.render.calls < n0 + 3 && weiter(); ) await new Promise(requestAnimationFrame); }); // prettier-ignore
                    const datei = zeitAblage(b.datei, "schirm", "png");
                    ordnerFuer(datei);
                    // DER SCHIRM OHNE HUD (`ohneHud`, reise1 8.12.; fahrt1: „das Reise-Bild trägt das HUD des Spielers“): dieselbe Leinwand, jedes
                    // andere Element unsichtbar (dieselbe Regel wie `/bedienung`) — nur für diesen Schuss, danach steht das HUD wieder
                    if (b.ohneHud) await page.evaluate(() => { if (!document.getElementById("__ohne-hud-stil")) { const s = document.createElement("style"); s.id = "__ohne-hud-stil"; s.textContent = "body.__ohne-hud *:not(#world-canvas) { visibility: hidden !important; }"; document.head.appendChild(s); } document.body.classList.add("__ohne-hud"); }); // prettier-ignore
                    try {
                        await page.screenshot({ path: datei });
                    } finally {
                        if (b.ohneHud) await page.evaluate(() => document.body.classList.remove("__ohne-hud")).catch(() => {});
                    }
                    const schussMs = Date.now() - t0;
                    if (!lief) await loopAus();
                    // DER LEIB GANZ AM SCHIRM (leib-nah-ganz, ausgabe-aufnahme `leiberMessen`): die Tiefe des letzten Bilds des echten Loops —
                    // jeder Leib näher als 6 m zeichnet jedes seiner Teile, sonst steht er ROT beim Namen (Leib, Teil, Stoff)
                    const leiber = await page.evaluate(async () => {
                        const nahe = anazhRealm.state.scenePass ? __leiberNah() : [];
                        return nahe.length ? __leiberMessen(await __spiegelDaten(), nahe) : null;
                    });
                    return send({ datei, leiber, loop: lief ? "lief" : "stand — drei Bilder echter Loop", schussMs, ms: Date.now() - t0 });
                }
                // DAS FENSTER (scripts/lib/schirm-proben.cjs `fensterRoute`): Viewport wechseln wie ein Spieler (Fenster ziehen, Vollbild) —
                // wechselte der Schirm seit dem letzten Takt der Welt, lebt sie an ihm, ehe der Befehl antwortet; sonst `takte: 0`, sofort
                if (req.url === "/fenster") return send(await SP.fensterRoute(page, b));
                // DIE STUFEN AM SCHIRM (`werkbank stufen`, scripts/lib/schirm-proben.cjs): der Weg jedes Bilds mit dem Stufen-Zensus davor und danach
                if (req.url === "/stufen") return send(await SP.stufenRoute(page, b));
                if (req.url === "/latenz") {
                    const cdp = await page.target().createCDPSession(), proben = {}, vp = page.viewport();
                    const taste = { gehen: ["KeyW", "w", 87], wechsel: ["KeyV", "v", 86], springen: ["Space", " ", 32], einsteigen: ["KeyE", "e", 69] }; // hieb klickt
                    const tu = (verb, type, [code, key, vk] = taste[verb] || []) =>
                        code
                            ? cdp.send("Input.dispatchKeyEvent", { type, code, key, windowsVirtualKeyCode: vk })
                            : cdp.send("Input.dispatchMouseEvent", { type: type === "keyDown" ? "mousePressed" : "mouseReleased", x: vp.width / 2, y: vp.height / 2, button: "left", clickCount: 1 });
                    for (const type of ["keyDown", "keyUp"]) await tu("hieb", type); // der Klick fängt den Zeiger, wie beim Spieler
                    await page.evaluate(HL.latenzAn, { verzug: +b.verzug || 0 });
                    let bildMs = null;
                    try {
                        for (const sicht of String(b.sichten).split(","))
                            for (const verb of String(b.verben).split(",")) {
                                const reihe = (proben[`${sicht}/${verb}`] = []);
                                for (let i = 0; i < +b.proben; i++) {
                                    const s = sicht === "ego" ? "first" : "third";
                                    if (!taste[verb] && verb !== "hieb") throw new Error(`latenz: kein Verb ${verb}`);
                                    if (!(await page.evaluate((s, z, v) => __latenz.bereit(s, z, v), s, verb !== "wechsel", verb))) {
                                        reihe.push({ unruhe: true });
                                        if (reihe.filter((p) => p.unruhe).length < 3) continue;
                                        throw new Error(`latenz ${sicht}/${verb}: keine Ruhe (8 stille in 240 Bildern) — der Leib steht nicht`);
                                    }
                                    await tu(verb, "keyDown");
                                    if (verb === "hieb") await tu(verb, "keyUp"); // gehalten mahlte der Hieb nach
                                    reihe.push(await page.evaluate(() => __latenz.treffer()));
                                    await tu(verb, "keyUp");
                                }
                            }
                    } finally {
                        bildMs = await page.evaluate(() => __latenz.ende());
                        await cdp.detach();
                    }
                    return send(Object.assign(HL.latenzUrteil(proben, bildMs), { ort: aktOrt }));
                }
                // DIE BEDIENUNG (spielgang.K3): die HUD-Maske aus dem Bild des Spielers (Canvas + DOM, der Loop steht) — der
                // Anteil der Pixel, die sich mit verborgenem HUD ändern —, dann HUD (Klick je Hotbar-Platz) und Menü (Tab und I,
                // Esc schließt) als echte Eingabe im laufenden Loop; die INP je Gruppe misst das Bedienungs-Ohr (`_bedienungInp`).
                if (req.url === "/bedienung") {
                    const r = "anazhRealm";
                    // DIE STAFFEL 2 (spielgang.K3#2): die EINE Seiten-Probe (`__bedienung2`, welt-boot) vor und nach dem echten Reload
                    if (+b.staffel === 2) {
                        await page.evaluate("__loop(1)");
                        const vor = await page.evaluate("__bedienung2()");
                        await lade({ klasse: "Bedienung Staffel 2", text: "das echte Neu-Laden der Probe", autor: akt && akt.autor });
                        await page.waitForFunction(`!${r}._ladeschirmSteht()`, { timeout: 600000 });
                        await page.evaluate("__loop(1)");
                        const o = await page.evaluate((v) => __bedienung2(v), vor);
                        await loopAus();
                        return send(Object.assign(o, { ort: aktOrt }));
                    }
                    await kurzLauf("frei");
                    if (await page.evaluate(`${r}._ladeschirmSteht()`)) throw new Error("bedienung: der Ladeschirm steht — kein Bild des Spielers");
                    // der Klick fängt den Zeiger wie beim Spieler: im Spiel (`body.im-spiel`), die Übergänge laufen aus
                    await page.bringToFront();
                    await page.keyboard.press("Escape"); // jede offene Schublade fällt, wie beim Spieler
                    await page.click("#world-canvas"); // die Mitte der Leinwand, wie der Spieler
                    // der Fang ist ein EREIGNIS: `pointerlockchange` kommt nach dem Klick über den Browser-Prozess zurück — die
                    // Linse wartet auf ihn (bis 2 s), statt den Zustand im selben Atemzug zu lesen (GTX c351b318 „OHNE
                    // Zeiger-Fang", 13,33 %; headless am alten Lesen 2 von 8 Läufen); ohne Fang bleibt imSpiel false
                    const imSpiel = await page
                        .waitForFunction(`${r}.state.isPointerLocked && Promise.all(document.getAnimations().map((a) => a.finished))`, { timeout: 2000 })
                        .then(Boolean, () => false);
                    await page.addStyleTag({ content: "body.__ohne-hud *:not(#world-canvas) { visibility: hidden !important; }" });
                    const bild = async (an) => (await page.evaluate(`document.body.classList.toggle("__ohne-hud", ${!an})`), AU.pngLesen(await page.screenshot()));
                    const [mit, ohne] = [await bild(true), await bild(false), await bild(true)];
                    await page.evaluate("document.exitPointerLock()");
                    let deckt = 0;
                    for (let i = 0; i < mit.u8.length; i += 4) deckt += [0, 1, 2].some((k) => Math.abs(mit.u8[i + k] - ohne.u8[i + k]) > 12);
                    const bilder = () => page.evaluate("new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))");
                    await page.evaluate("__loop(1)");
                    const inp = {};
                    for (const art of ["hud", "menue"]) {
                        await page.evaluate(`${r}._inp.je.clear(); ${r}._inp.n0 = performance.interactionCount`);
                        for (let i = 0; i < +b.runden; i++)
                            for (const ziel of art === "hud" ? await page.$$("#hotbar .hotbar-slot") : ["Tab", "Tab", "KeyI", "Escape"]) {
                                await (art === "hud" ? ziel.click() : page.keyboard.press(ziel));
                                await bilder();
                            }
                        inp[art] = await page.evaluate(`${r}._bedienungInp()`);
                    }
                    await loopAus();
                    return send({ deckungPct: +((100 * deckt) / (mit.W * mit.H)).toFixed(2), bild: [mit.W, mit.H], imSpiel, inp, ort: aktOrt });
                }
                if (req.url === "/gpu-bank")
                    return send(
                        await page.evaluate(ZL.gpuBank, { n: +b.n || 12, runden: +b.runden || 3 })
                    );
                // DIE WACHEN der Mess-Folge (scripts/omen-messfolge.cjs, nach jedem Schritt): der Stempel-Pool, das Buch des
                // Wetter-Spions seit `seit` und das des Welt-Akt-Spions seit `seitWelt`, der gestellte Ort (Aufstellung,
                // Dorf-Zug, Ort-Takt, Gier, Spieler), das Fenster (Viewport und Zeichen-Puffer), die Seiten-Fehler — das Urteil
                // spricht die Folge (`wachenUrteil`); dazu die Tiere (`tierZahl`: ein Weltzustand neben jeder Messung, kein
                // Urteil).
                if (req.url === "/wache") {
                    const w = await page.evaluate(
                        (a) => {
                            const st = r.state;
                            const pm = st.playerMesh.position;
                            const db = st.renderer.getDrawingBufferSize(new THREE.Vector2());
                            return {
                                wetter: __wetterBuch(a.seit),
                                weltakt: __weltaktBuch(a.seitWelt),
                                ort: {
                                    dorfZug: window.__anazhAutoSettlement !== false,
                                    ortTakt: window.__ortTakt || [],
                                    gier: st.yaw,
                                    spieler: [pm.x, pm.z].map((x) => +x.toFixed(1)),
                                    kamera: st.cameraMode,
                                },
                                fenster: { innen: [window.innerWidth, window.innerHeight], puffer: [db.x, db.y] },
                                tiere: __tierZahl(),
                                version: r.constructor.VERSION,
                            };
                        },
                        { seit: Number(b.seit) || 0, seitWelt: Number(b.seitWelt) || 0 }
                    );
                    w.ort.ort = aktOrt;
                    w.ort.sicht = BAND.sichtSchluessel(BAND.ladeSpec().haushalt, w.ort.kamera);
                    return send(
                        Object.assign(w, {
                            stempel: await stempel(),
                            boot: bootZeile(),
                            echt: ECHT,
                            fehler: fehler.slice(),
                            zerstoert: zerstoert.n,
                        })
                    );
                }
                if (req.url === "/status") {
                    // die Tür antwortet, auch wenn die Seite noch keinen Spieler trägt oder gerade navigiert (`statusSeite`): `boot` (das
                    // Profil, an dem jeder Reiter der Werkstatt hängt) kommt aus der Tür, nie aus der Seite
                    const s = OHNE_WELT ? { ohneWelt: await page.evaluate(() => ({ id: window.__seitenId, ticks: window.__ticks })) } : await page.evaluate(`(${statusSeite})(window)`).catch((e) => ({ spieler: null, seiteFehler: String((e && e.message) || e).split("\n")[0] })); // prettier-ignore
                    return send(
                        Object.assign(s, {
                            boot: Object.assign({ art: bootArt() }, boot),
                            // die heißen Wege der Tür (reise1): geladen beim Fragen — ein Weg, der nicht lädt, steht hier beim Namen
                            wege: (() => { try { tuerWege().wege(); return tuerWege().bild(); } catch (e) { return { fehler: e.message, ...tuerWege().bild() }; } })(), // prettier-ignore
                            zerstoert: zerstoert.n,
                            stempel: await stempel(),
                            fehler: fehler.slice(-12),
                            gpuFehler: await page
                                .evaluate(() => {
                                    const F = window.__gpuFehler;
                                    return F ? { device: F.device.length, drawsOhneSlot: F.draws.length } : null;
                                })
                                .catch(() => null),
                        })
                    );
                }
                // DIE GPU-FEHLER-LINSE (V-D7): jede Device-Meldung und jeder Draw ohne gesetzten Vertex-Slot, mit Objekt.
                if (req.url === "/gpu-fehler") {
                    // `--selbsttest`: ein zerstörter Quell-Puffer einer Kopie MUSS als zerstörte Bindung beim Namen stehen
                    if (b.selbsttest) await page.evaluate(() => { const d = st.renderer.backend.device, U = GPUBufferUsage, [q, z] = [0, 1].map(() => d.createBuffer({ size: 16, usage: U.COPY_SRC | U.COPY_DST })), e = d.createCommandEncoder({ label: "selbsttest" }); e.copyBufferToBuffer(q, 0, z, 0, 16); const c = e.finish(); q.destroy(); d.queue.submit([c]); }); // prettier-ignore
                    return send(await page.evaluate(() => window.__gpuFehler || { fehlt: "Abgriff nicht installiert" }));
                }
                // DIE SCHAU (takt 8; Schöpfer 6.12.: „die macher können ihre systeme nicht in der lokalen welt durch hotswaps testen … die
                // stehen aktuell nur immer und schauen an die selbe wand“): jeder Macher reiht seine Schau in die Reihe der Tür — der Ort
                // (`ort` oder `x`/`z`), worauf er wartet (`stufen` der Ankunft, Deckel `warteS`), was er dort liest (`innen`: eval · bild ·
                // schirm, wie die Probe). In EINEM Akt: hin (`umstellen`), warten, bis die Stufen stehen (die Uhr der Ankunft,
                // `_ankunftStufenBild`, im Takt der Welt), der innere Akt, zurück an den Ort, an dem die Welt stand, und warten, bis er wieder
                // steht. Der Schirm nennt, wessen Schau läuft (`schau-banner`), `/akt` den Halter und wer wartet. Kein Meister dazwischen;
                // der Spieler steht danach, wo er stand. Band: Cerny (Sony, Wired 2019) — Schnellreise PS4 Pro 15 s → PS5 0,8 s
                if (req.url === "/schau") {
                    const t0 = Date.now();
                    const sek = (t) => +((Date.now() - t) / 1000).toFixed(1);
                    // der Akt der Schau: ihr eigener, oder — ruft ein Weg der Tür sie IM Akt (`/reise`, `/fahrt`, reise1) — der haltende
                    const sa = akt || (imAkt ? tuer.halter : null);
                    if (!sa) return send({ fehler: "schau: kein Akt hält die Tür — die Schau läuft nur als Akt" });
                    // DIE SCHAU MIT ZIEL (takt 9; Schöpfer 6.12.: „ein karren kam nur 12m zum spieler, bild habe ich desshalb keine?“): das
                    // Auge folgt einem Ding, das die Welt beim Namen führt (`--ziel "wagen 0"`, `"Nami:wagen 3"`, `"leib Grafre"`, `"bau 12"`,
                    // `"bau markt"`, `"tier hirsch"` — SCHAU_DING, nie ein zweites Verzeichnis). WAS DAS AUGE SIEHT, STEHT ZUERST: ohne Ziel
                    // wartet die Schau auf Boden und Bauten (Leute und Wagen nur auf Verlangen, `--stufen` — sie hielten jede Schau 33–77 s),
                    // mit Ziel auf den Boden und das Ding mit seiner Gestalt; das Bild nimmt die Pose am Ding (die Blick-Wahl des Bilds sucht
                    // den freien Blick), ein `eval` liest es als `__schauDing`. Zurück wartet jede Schau auf Boden und Bauten (was das Auge am
                    // Ort zuerst sieht) — Leute und Wagen kommen weiter an, `/akt` nennt ihre Sekunden
                    const dingArt = b.ziel ? (/^\s*(?:[^:]+:)?\s*(wagen|leib|bau|tier|werk|lava|leichnam|vulkan)\b/i.exec(String(b.ziel)) || [])[1] : null;
                    // DIE BÜHNE DES ENTWURFS (A76): ein Werk-Ziel trägt die Pose seiner Bühne (`artifacts/entwurf/<wort>/buehne.json`, `werkBuehnePose`)
                    const buehneDatei = dingArt && dingArt.toLowerCase() === "werk" ? path.join(root, "artifacts", "entwurf", String(b.ziel).trim().split(/\s+/).pop().toLowerCase(), "buehne.json") : null; // prettier-ignore
                    // (A59) jedes Ding-Ziel trägt den Bezugspunkt des Rufs (`x z`, sonst der Spieler) in den Finder — „bau 1“ nächst dem Ort
                    const dingZiel = dingArt ? { ziel: b.ziel, buehne: buehneDatei && fs.existsSync(buehneDatei) ? JSON.parse(fs.readFileSync(buehneDatei, "utf8")) : null, x: b.x != null ? +b.x : undefined, z: b.z != null ? +b.z : undefined } : b.ziel; // prettier-ignore
                    if (b.ziel && !dingArt) return send({ fehler: `schau: das Ziel „${b.ziel}“ ist keins von wagen <nr> · leib <name|nr> · bau <nr|rolle> · tier <art> · werk <wort> · lava · leichnam [<art>] [vor <h>] · vulkan (vorn optional „<Siedlung>:“); die Welt bleibt unberührt` }); // prettier-ignore
                    const stufen = Array.isArray(b.stufen) && b.stufen.length ? b.stufen : dingArt ? ["boden"] : ["boden", "bauten"]; // prettier-ignore
                    const heimStufen = Array.isArray(b.stufen) && b.stufen.length ? b.stufen : ["boden", "bauten"];
                    const warteMs = 1000 * (Number(b.warteS) || 90);
                    const heim = await page.evaluate(() => ({ x: st.playerMesh.position.x, z: st.playerMesh.position.z, gier: st.yaw, nick: st.pitch, kamera: st.cameraMode })); // prettier-ignore
                    // `schau: true` (platz3 B3d, `schauAnkunft`): eine freie Stelle stellt nur, das Plateau der Schau ist ihre Ankunft
                    const zurueckLast = aktOrt ? { ort: aktOrt, sicht: aktSicht || undefined } : { x: +heim.x.toFixed(2), z: +heim.z.toFixed(2), schau: true }; // prettier-ignore
                    const ziel = b.ort ? { ort: b.ort, pose: b.pose, sicht: b.sicht } : { x: +b.x, z: +b.z, schau: true };
                    // DAS WERK FINDET SEINEN ORT (A76a): `schau --ziel "werk <wort>"` ohne `<x> <z>` fragt die Seite nach der Lage des Werks
                    // (A59) jedes Ding findet so seinen Ort (`lava`, `bau 1`, `wagen 3` — ein Griff vom Namen zum Bild); trägt die Welt es an
                    // dieser Saat nicht, sagt die Antwort es beim Namen des Finders, nie „der Ort fehlt“
                    if (dingArt && !b.ort && !(Number.isFinite(ziel.x) && Number.isFinite(ziel.z))) {
                        const L = await page.evaluate((d, t) => { const L = (0, eval)("(" + t + ")")(d); return L && { lage: L.lage, fehler: L.fehler }; }, dingZiel, SCHAU_DING_TEXT).catch((e) => ({ fehler: String(e && e.message) })); // prettier-ignore
                        if (L && Array.isArray(L.lage)) [ziel.x, ziel.z] = L.lage;
                        else return send({ fehler: `schau --ziel „${b.ziel}“: ${(L && L.fehler) || "der Finder nennt keine Lage"}; die Welt bleibt unberührt` }); // prettier-ignore
                    }
                    if (!b.ort && !(Number.isFinite(ziel.x) && Number.isFinite(ziel.z))) return send({ fehler: "schau: der Ort fehlt — `--ort <id>` oder `<x> <z>`; die Welt bleibt unberührt" }); // prettier-ignore
                    const banner = (t) => ((streifen.schau = t || null), streifen.jetzt ? streifen.jetzt().catch(() => {}) : null);
                    // das Warten im Takt der Welt (der Akt hält den Loop): bis jede verlangte Stufe TRÄGT (`SCHAU_RUHT`: leer, oder seit
                    // SCHAU_RUHE_MS ohne neues Minimum ihres Offenen) — mit Ziel auch, bis das Ding gefunden ist und seine Gestalt trägt
                    // (`steht`), solange die Welt um es (Boden, Bauten, Leute, Wagen) noch fortschreitet; der Deckel `warteS` bleibt
                    // … und am Bestand (`haelt`, C294): nennt der Finder das Tier im Bestand (`d.bestand`: Zahl, noch kein Leib), hält der
                    // Griff den Ort, bis die Zeichnung (`_bestandAnkunftTakt`) seine Leiber stellt — nie bis die Bühne ruht
                    const warten = (stufen, ding, bisSteht = false, haelt = false) => page.evaluate(async (stufen, ms, ding, finde, bisSteht, ruht, ruheMs, haelt) => {
                        const a0 = performance.now(), A = () => (typeof r._ankunftStufenBild === "function" ? r._ankunftStufenBild(1)[0] || null : null); // prettier-ignore
                        const [RUHT, F] = [(0, eval)("(" + ruht + ")"), ding ? (0, eval)("(" + finde + ")") : null]; // prettier-ignore
                        // was die Ankunft IM BLICK offen hat (einheit13, `_ankunftOffen`: dieselbe Frage wie die Uhr der Ankunft)
                        const zahlen = (ks) => {
                            // `auge` (A114, 13.12.: die Schau am Toten trug ihr Plateau mit „Auge 194“ offen, die Abnahme A118 nahm genau das
                            // ROT ab — zwei Fragen für EINE Ankunft) fragt dieselbe Quelle wie `buehne.ankunft` (`_weltOffen().auge`)
                            const o = r._ankunftOffen(), w = ks.includes("auge") && typeof r._weltOffen === "function" ? r._weltOffen() : {}, z = {}; // prettier-ignore
                            for (const k of ks) z[k] = (k === "auge" ? w.auge : o[k]) | 0;
                            return z;
                        };
                        const [mem, memWelt] = [{}, {}];
                        let [d, offen, takte] = [ding ? F(ding) : null, [], 0];
                        for (;;) {
                            const jetzt = performance.now();
                            offen = RUHT(mem, zahlen(stufen), jetzt, ruheMs);
                            const dingWartet = d && (bisSteht ? !d.steht : !!d.fehler) && ((haelt && d.bestand) || RUHT(memWelt, zahlen(["boden", "bauten", "leute", "wagen"]), jetzt, ruheMs).length); // prettier-ignore
                            if ((!offen.length && !dingWartet) || jetzt - a0 >= ms) break;
                            await __werkTakt();
                            if (ding) d = F(ding);
                            takte++;
                        }
                        const [a, z, wartS] = [A(), zahlen(stufen), +((performance.now() - a0) / 1000).toFixed(1)];
                        if (d) window.__schauDing = d.ding;
                        if (d) delete d.ding;
                        return Object.assign(a || {}, { wartS, takte, offen: Object.fromEntries(stufen.filter((k) => z[k] > 0).map((k) => [k, z[k]])), deckel: offen.length > 0 }, d && { ding: Object.assign(d, { dingS: d.steht ? wartS : null }) }); // prettier-ignore
                    }, stufen, warteMs, ding || null, SCHAU_DING_TEXT, bisSteht, SCHAU_RUHT.toString(), WERKBANK_NAMEN.schauRuheMs(warteMs), haelt);
                    const aus = { autor: sa.autor, ziel: b.ort || `${ziel.x} ${ziel.z}`, heim: aktOrt || `${Math.round(heim.x)} ${Math.round(heim.z)}`, stufen, ...(b.ziel && { ding: b.ziel }), ...(b.umstellen && { umstellen: "die geteilte Welt fährt dein umstellen als Schau: hin, das Bild am Ort, zurück — für eval oder bild am Ort `schau <x> <z> -- eval|bild …`" }) }; // prettier-ignore
                    try {
                        await banner(`SCHAU ${sa.autor}: ${aus.ziel}${b.ziel ? ` · ${b.ziel}` : ""} — ${b.was || (b.innen ? b.innen.weg.slice(1) : "sehen")}`);
                        // DER ORT BLEIBT GEHALTEN (takt 14, `_stromHalten` im Stamm): der Markt, den die Schau verlässt, bleibt geladen,
                        // bis sie zurück ist — Boden, Horizont, Bauten und Leute stehen dort, wenn das Auge heimkehrt (bis hier baute
                        // er nach jeder Schau neu: zurück 11,6 + warten 17,9 s). Die Frist deckt beide Warten und das Innen-Glied
                        await page.evaluate((h, s) => r._stromHalten(h.x, h.z, s), heim, (2 * warteMs) / 1000 + 120);
                        // das Glied vor dem Ort (A162, `reiseGlieder`): Heim lesen, Banner, den Ort halten — bis hier „ungenannt“
                        aus.vorS = sek(t0);
                        const t1 = Date.now();
                        // DAS GLIED DER SCHAU IM SCHEIN (A83): jede Zeile des Logs schreibt den Totenschein — stirbt die Tür in der Schau,
                        // nennt seine letzte Zeile das Glied (hin · warten · Ding) mit Ziel und Ding
                        console.log(`[tür] SCHAU ${sa.autor} Glied hin: ${aus.ziel}${b.ziel ? ` · ${b.ziel}` : ""}`);
                        const hin = await imAktRuf(sa, "/umstellen", ziel);
                        if (hin.fehler) throw new Error(`hin: ${hin.fehler}`);
                        aus.hin = { umstellenS: sek(t1), speicher: hin.speicher };
                        // DER BLICK DER REISE (A60, `reise --blick`): das Auge steht nach der Ankunft vor dem ersten Bild auf dem Ziel
                        if (Array.isArray(b.blick) && b.blick.every(Number.isFinite)) aus.hin.blick = await page.evaluate(async (l) => { if (st.cameraMode !== "first") r.setCameraMode("first"); await __werkTakt(); const c = st.camera.position; [st.yaw, st.pitch] = [Math.atan2(l[0] - c.x, l[2] - c.z), Math.atan2(l[1] - c.y, Math.hypot(l[0] - c.x, l[2] - c.z))]; await __werkTakt(); return [+st.yaw.toFixed(3), +st.pitch.toFixed(3)]; }, b.blick); // prettier-ignore
                        // DAS ERSTE BILD NACH DEM SPRUNG (`erst`, reise1 8.12.; Satz 8 der Denkweise als Fähigkeit): der innere Ruf gleich
                        // nach der Ankunft, vor jedem Warten — mit dem, was die Ankunft in diesem Augenblick offen hatte (`_ankunftOffen`);
                        // das Innen-Glied danach ist das gestandene Bild. Beide im SELBEN Akt, am selben Ort, zur selben Zeit
                        if (b.erst && b.erst.weg) {
                            const te = Date.now();
                            const offen = await page.evaluate(() => Object.fromEntries(Object.entries((typeof r._ankunftOffen === "function" && r._ankunftOffen()) || {}).filter((e) => e[1]))).catch((e) => ({ fehler: fehlerText(e).split("\n")[0] })); // prettier-ignore
                            aus.erst = Object.assign(await imAktRuf(sa, b.erst.weg, b.erst.last), { offen, erstS: sek(te) });
                        }
                        console.log(`[tür] SCHAU ${sa.autor} Glied warten: ${stufen.join("+")}${b.ziel ? ` · ${b.ziel}` : ""} nach ${sek(t1)} s`); // prettier-ignore
                        aus.hin.ankunft = await warten(stufen, dingZiel);
                        aus.hin.wartS = aus.hin.ankunft.wartS;
                        let D = aus.hin.ankunft.ding;
                        // DAS AUGE GEHT ZUM BESTAND (C294, 13.12.: `schau -1092 -726 --ziel leichnam wildschwein vor 72` endete rot, die Rotte
                        // lebte als Zahl 30 m daneben — Leiber 0 im Ring): der Spieler tritt an das Tier des Bestands, das der Finder nennt,
                        // und die Schau hält den Ort, bis die Zeichnung seine Leiber stellt
                        if (D && D.fehler && D.bestand) {
                            const t3 = Date.now();
                            const zum = await imAktRuf(sa, "/umstellen", { x: D.bestand.x, z: D.bestand.z, schau: true });
                            if (zum.fehler) throw new Error(`an den Bestand: ${zum.fehler}`);
                            aus.bestand = { ort: [D.bestand.x, D.bestand.z], leiberVorher: D.leiber, umstellenS: sek(t3) };
                            const an = await warten(["boden"], dingZiel, false, true);
                            Object.assign(aus.bestand, { wartS: an.wartS, takte: an.takte });
                            aus.hin.wartS += an.wartS;
                            D = an.ding;
                            aus.bestand.leiberNachher = D && D.leiber != null ? D.leiber : null;
                        }
                        // DAS AUGE GEHT ZUM DING (takt 9: `wagen 0` am Markt stand 162 m vom Spieler — die Gestalt der Nähe entsteht am Spieler,
                        // nie an der Kamera, das Bild hätte das ferne Bild des Wagens gezeigt): der Spieler tritt an die Pose des Dings, die
                        // Schau wartet auf Boden und die Gestalt des Dings dort
                        // EIN LEBEWESEN (werk 31, `LEBEWESEN`) steht erst in seiner feinen Stufe (Leib mit Fell, Bewohner mit Rig): trägt es
                        // sie nicht, tritt der Spieler an seine Pose, wie nah es auch ist — die Blase ist das Auge, das schaut —, und die Tiere
                        // halten ihren Ort (`__halten` tiere, derselbe Halter wie der Schuss: der Fuchs flieht nicht vor dem Auge, das ihn sucht)
                        const lebt = D && !D.fehler && D.gezeichnet !== undefined;
                        if (lebt && dingArt === "tier") aus.hieltTiere = await page.evaluate(() => { const h = !!window.__gehalten?.has("tiere"); __halten(["tiere"]); return h; }); // prettier-ignore
                        if (D && !D.fehler && !D.fern && (D.abstandM > SCHAU_NAH_M || !D.steht || D.immerNah)) {
                            const t2 = Date.now();
                            if (D.abstandM > SCHAU_NAH_M || lebt || D.immerNah) {
                                // am Werk steht der Spieler HINTER dem Auge (A81 `werkSpielerStand`), nie auf seiner Lage im Bild
                                const nah = await imAktRuf(sa, "/umstellen", { x: D.stand ? D.stand.x : D.pose.px, z: D.stand ? D.stand.z : D.pose.pz, schau: true }); // prettier-ignore
                                if (nah.fehler) throw new Error(`an das Ding: ${nah.fehler}`);
                            }
                            aus.nah = { umstellenS: sek(t2) };
                            aus.nah.ankunft = await warten(["boden", "auge"], dingZiel, true);
                            aus.nah.wartS = aus.nah.ankunft.wartS;
                            D = aus.nah.ankunft.ding;
                        }
                        // (platz5, A152b) EIN ROTES BILD IST AUCH EIN BILD: steht das Ziel nicht, kennt die Ankunft aber seine Pose, schießt das
                        // Bild trotzdem — der Grund reist als `vorRot` vorn ins Urteil, das Bild als `*-rot.png` zum Rufer; ohne Pose bleibt der Wurf
                        const zielRot = b.ziel && !(D && D.steht) ? `das Ziel „${b.ziel}“ ${D ? (D.fehler || `steht nicht (${D.name || "ohne Gestalt"})`) : "fand die Ankunft nicht"} nach ${aus.hin.wartS + ((aus.nah && aus.nah.wartS) || 0)} s` : null; // prettier-ignore
                        // das Bild am Ding: ohne Pose der Rufer steht das Auge am Ding (`D.pose`), die Blick-Wahl des Bilds sucht den freien Blick
                        const innen = b.innen || (b.ziel ? { weg: "/bild", last: {} } : null);
                        const bildPose = innen && innen.weg === "/bild";
                        if (zielRot && !(bildPose && D && D.pose)) throw new Error(zielRot);
                        if (zielRot) innen.last.vorRot = [...(innen.last.vorRot || []), zielRot];
                        if (bildPose && D && !Number.isFinite(Number(innen.last.px))) Object.assign(innen.last, D.pose, { ziel: b.ziel, ort: undefined, schauPose: true }, D.buehne && innen.last.wahl == null && { wahl: 0 }, Array.isArray(D.ohne) && { ohne: D.ohne }); // prettier-ignore — die Pose der Bühne wählt keine Blick-Wahl um (A76); die Gestalt des Hauses (A59) reist mit ins Bild
                        // DER NERV DES DINGS (A59): das Auge ≤ 58,6 m vom Ding, ein Haus im Bild trägt seine Gestalt — still bis zum Bruch
                        const nd = schauDingHaelt(D);
                        if (nd) (aus.nervDing = nd), console.log(`[schau] ${nd}`);
                        // A152 laut: der Vulkan nennt sein Maß, und ob der Grund im Bild seine Form tragen kann (die Decke der Chunks)
                        if (D && D.vulkan) aus.vulkan = Object.assign({ name: D.name }, D.vulkan);
                        // DER NERV DER POSE AM WERK (A77): Abstand, Höhenwinkel, die 8 Ecken im Rahmen und die Mitte der Kiste bei 50 ± 8 % der
                        // Höhe — die Antwort trägt den Rahmen (`rahmen.mitte`), ein Riss steht als `nerv` mit Wert vorher → jetzt beim Namen
                        if (D && D.buehne && D.pose && D.pose.punkte && dingZiel && dingZiel.buehne) {
                            aus.rahmen = { ...werkImRahmen(D.pose, D.aspect || 16 / 9), kiste: D.kiste };
                            const br = werkBuehneHaelt(D.pose, dingZiel.buehne, D.skala || 1, D.aspect || 16 / 9);
                            if (br) (aus.nerv = br), console.log(`[schau] NERV werkBuehneHaelt: ${br.vorher} → ${br.jetzt} (${br.schwelle}) · Täter ${br.taeter}`); // prettier-ignore
                        }
                        // DER NERV DES STANDS (A81; A114: jedes Ding, an dessen Stand der Spieler tritt — der Leichnam trägt keine Bühnen-Datei,
                        // sein Spieler stand bis 13.12. auf ihm): der Fuß des Spielers, wie die Welt ihn nach der Ankunft trägt, steht nie im Bildwinkel
                        if (D && D.immerNah && D.pose && D.stand) {
                            const fuss = await page.evaluate(() => { const q = typeof st !== "undefined" && st && st.playerMesh; return q ? [q.position.x, q.position.y, q.position.z] : null; }).catch(() => null); // prettier-ignore
                            aus.stand = { ...D.stand, fuss: fuss && fuss.map((q) => +q.toFixed(2)) };
                            const sp = fuss && werkSpielerHaelt(D.pose, fuss, D.aspect || 16 / 9);
                            if (sp) (aus.nerv = sp), console.log(`[schau] NERV werkSpielerHaelt: ${sp.vorher} → ${sp.jetzt} (${sp.schwelle}) · Täter ${sp.taeter}`); // prettier-ignore
                        }
                        // DER ORT VOR DEM BILD (takt 13, `schauOrt`): das Ziel ist das Ding (sein Blickpunkt), sonst der Blickpunkt des Bilds,
                        // sonst der Ort der Schau. Ein Schirm oder eval am Ding blickt auf es (Ego, Gier und Nick zum Ding — bis hier nahm der
                        // Schirm den Blick, den der Spieler am Markt trug); dann liest die Schau das Auge, wie die Kamera es trägt. Ein Auge am
                        // falschen Ort oder mit dem Ziel außerhalb des Bildwinkels ist ein WURF: kein Bild, ROT beim Namen
                        const L = innen && innen.last ? innen.last : {};
                        const blick = D ? [D.pose.lx, D.pose.ly, D.pose.lz] : bildPose && Number.isFinite(Number(L.lx)) ? [+L.lx, +L.ly, +L.lz] : Array.isArray(b.blick) && b.blick.every(Number.isFinite) ? b.blick : null; // prettier-ignore
                        const ort = b.ort ? (Array.isArray(hin.spieler) ? hin.spieler : [NaN, NaN]) : [ziel.x, ziel.z]; // der Platz des Orts, wie `umstellen` ihn stellte
                        let auge, vorn;
                        if (bildPose && Number.isFinite(Number(L.px))) {
                            auge = [+L.px, +L.py, +L.pz];
                            const d = blick ? Math.hypot(blick[0] - auge[0], blick[1] - auge[1], blick[2] - auge[2]) : 0;
                            vorn = blick && d > 0 ? blick.map((v, i) => (v - auge[i]) / d) : null;
                        } else {
                            // (platz5, A152b) DER SCHIRM AM DING NIMMT SEINE POSE: kennt die Ankunft die Pose des Dings (`D.pose`), steht das
                            // Auge des Schirms in der freien Sicht genau dort (wie `/bild`, die Kamera ist das Auge, kein Rig zieht sie zurück) —
                            // bis hier drehte der Schirm nur Gier und Nick am Kopf des Spielers (15.12. Vulkan: Auge y 159 unter der Krone statt
                            // 196, der Horizont schief). Nach dem inneren Ruf steht wieder die Sicht des Spiels
                            const pose = D && D.pose && [D.pose.px, D.pose.py, D.pose.pz].every(Number.isFinite) ? D.pose : null;
                            const K = await page.evaluate(async (blick, pose) => {
                                if (pose) {
                                    if (st.cameraMode !== "frei") (window.__schauSicht = st.cameraMode), r.setCameraMode("frei");
                                    st.camera.position.set(pose.px, pose.py, pose.pz);
                                    st.camera.lookAt(pose.lx, pose.ly, pose.lz + 1e-4);
                                } else if (blick) {
                                    if (st.cameraMode !== "first") r.setCameraMode("first");
                                    await __werkTakt();
                                    const c = st.camera.position;
                                    [st.yaw, st.pitch] = [Math.atan2(blick[0] - c.x, blick[2] - c.z), Math.atan2(blick[1] - c.y, Math.hypot(blick[0] - c.x, blick[2] - c.z))]; // prettier-ignore
                                }
                                await __werkTakt();
                                st.camera.updateMatrixWorld();
                                const e = st.camera.matrixWorld.elements;
                                return { auge: [e[12], e[13], e[14]], vorn: [-e[8], -e[9], -e[10]] };
                            }, blick, pose);
                            [auge, vorn] = [K.auge, blick ? K.vorn : null];
                        }
                        const zielPunkt = blick || [ort[0], null, ort[1]];
                        const grenzeM = D ? Math.max(SCHAU_NAH_M, 1.5 * Math.hypot(D.pose.px - D.pose.lx, D.pose.pz - D.pose.lz)) : (bildPose || Array.isArray(b.blick)) && blick ? Infinity : SCHAU_NAH_M; // prettier-ignore
                        aus.ort = schauOrt({ auge, vorn, ziel: zielPunkt, grenzeM });
                        const sichtZurueck = () => page.evaluate(() => { const v = window.__schauSicht; window.__schauSicht = null; if (v && st.cameraMode === "frei") r.setCameraMode(v); }); // prettier-ignore
                        if (aus.ort.wurf) await sichtZurueck();
                        if (aus.ort.wurf) throw new Error(`WURF — ${aus.ort.wurf}: das Auge bei ${aus.ort.auge.join(" ")}, das Ziel ${aus.ort.ziel.join(" ")} — kein Bild am falschen Ort`); // prettier-ignore
                        if (innen) {
                            const t3 = Date.now();
                            // das Plateau der Schau trug die Ankunft: ihr Schuss wartet keine zweite Ruhe (`bildFrist` `getragen`, platz3 B3d)
                            // — nur, wo das Auge des Bilds das der Schau ist (ohne Pose des Rufers oder die Pose des Dings). Nennt der Rufer ein
                            // EIGENES Auge, sah das Plateau einen anderen Blick (platz7, A134: `schau 806 6 -- bild 760 160 -40 …` schoss nach 3
                            // Takten „an der Grenze 0 s“ mit Bauten 1 und Auge 7 offen, ROT): dort wartet der Schuss die Ankunft seines Blicks
                            // selbst ab (`ankunftMs` 10 s, Nielsen 1993), beim Bruch nennt die Abnahme den Täter je Stufe
                            // Ein FERNES Ding (A152 Vulkan, `D.fern`: das Auge fährt das Bild selbst hin, der Spieler bleibt) ist ein eigenes
                            // Auge — 15.12. an :4496 schoss das Bild 0,3 s nach der Ankunft, „Ankunft im Blick offen: eiche ohne Bild 40 m“
                            const eigen = (Number.isFinite(Number(innen.last && innen.last.px)) && !innen.last.schauPose) || !!(D && D.fern); // prettier-ignore
                            try {
                                aus.innen = await imAktRuf(sa, innen.weg, bildPose && !eigen ? { ...innen.last, getragen: true } : innen.last);
                            } finally {
                                await sichtZurueck();
                            }
                            [aus.innenS, aus.innenWeg] = [sek(t3), innen.weg.slice(1)];
                        }
                    } catch (e) {
                        aus.fehler = String((e && e.message) || e);
                    } finally {
                        const t4 = Date.now();
                        const z = await imAktRuf(sa, "/umstellen", zurueckLast).catch((e) => ({ fehler: String(e.message || e) }));
                        if (z.fehler) aus.zurueckRot = `zurück an ${aus.heim}: ${z.fehler}`;
                        await page.evaluate((h) => ((st.yaw = h.gier), (st.pitch = h.nick), h.kamera && st.cameraMode !== h.kamera && r.setCameraMode(h.kamera)), heim).catch(() => {}); // prettier-ignore
                        await page.evaluate(() => void (window.__schauDing = null)).catch(() => {});
                        if (aus.hieltTiere === false) await page.evaluate(() => void window.__gehalten?.delete("tiere")).catch(() => {}); // der Halt der Tiere geht mit der Schau
                        delete aus.hieltTiere;
                        aus.zurueck = { umstellenS: sek(t4), speicher: z.speicher || null };
                        if (!z.fehler) {
                            aus.zurueck.ankunft = await warten(heimStufen, null);
                            aus.zurueck.wartS = aus.zurueck.ankunft.wartS;
                        }
                        const t5 = Date.now();
                        await page.evaluate(() => r._stromLassen()).catch((e) => (aus.haltRot = String(e.message || e)));
                        // DAS HEIM NACH DER REISE (ankunft7): was der gehende Halt zuletzt hielt (`_stromHeimLetzt`, gehalten ↔ neu gebaut)
                        aus.heimHalt = await page.evaluate(() => r._stromHeimLetzt || { fehlt: "der Halt ging ohne Heim-Bild (stamm/gelaende-fern.js `_stromLassen`)" }).catch((e) => ({ fehlt: String(e.message || e) })); // prettier-ignore
                        await banner(null);
                        aus.lassenS = sek(t5); // das Glied nach dem Heim (A162): den gehaltenen Ort lassen, sein Heim-Bild lesen
                    }
                    aus.schauS = sek(t0);
                    aus.glieder = schauGlieder(aus);
                    // NERV schauHaelt (platz3 B3d): die Schau über 10 s (Nielsen 1993) nennt ihr längstes Glied, still bis zum Bruch
                    const schauNerv = tuerWege().modul().schauHaelt(aus);
                    if (schauNerv) (tod(schauNerv), void page.evaluate((t) => r._bruchMelden(t), schauNerv).catch(() => {}));
                    // NERV leserSchauHaelt (A127): die Lese-Schau des Auto-Ziels ging an der Pacht vorbei — hielt sie das Heim?
                    const leserNerv = tuerWege().modul().leserSchauHaelt(sa, aus);
                    if (leserNerv) (tod(leserNerv), (aus.nerv = leserNerv), void page.evaluate((t) => r._bruchMelden(t), leserNerv).catch(() => {})); // prettier-ignore
                    console.log(`[tür] Akt ${sa.nr} (${sa.autor} · schau): ${aus.glieder}${aus.ort ? ` · Auge ${aus.ort.abstandM} m vom Ziel${aus.ort.blickGrad != null ? `, ${aus.ort.blickGrad}° neben dem Blick` : ""}` : ""}${aus.fehler ? ` · ROT ${aus.fehler.slice(0, 160)}` : ""}`); // prettier-ignore
                    return send(aus);
                }
                if (req.url === "/umstellen") {
                    // DER SPEICHER DER REISE (takt 7, `speicherReise`): das Lebende am verlassenen Ort, dann am neuen
                    // der Halt einer Schau ist keine Reise (`schauAnkunft` speicher, platz3 B3d): er liest den Speicher nicht
                    const { speicher: reist, ...ankunftArt } = tuerWege().modul().schauAnkunft(b);
                    const sv = reist ? await speicherGehalten() : null;
                    const von = aktOrt || (heil.ort ? heil.ort.join(" ") : "Start");
                    const speicherNach = async (ort) => {
                        if (!reist) return null;
                        const R = speicherReise(sv, await speicherGehalten(), von, ort, speicher.orte);
                        speicher.orte = speicherOrte(speicher.orte, R);
                        return ohneStand(R);
                    };
                    if (b.ort) {
                        const { ort, haushalt } = BAND.ladeSpec(b.ort);
                        // die Sicht des Orts: verlangt (`--sicht`) oder Ego, der Start jeder Welt — nie die zuletzt gespeicherte
                        // (`anazhRealmCameraMode` überlebt im Profil der Serie den Zweit-Boot)
                        const sicht = b.sicht || "ego";
                        if (!haushalt.sichten[sicht])
                            throw new Error(`keine Sicht „${sicht}" (${Object.keys(haushalt.sichten).join(", ")})`);
                        aktOrt = ort.id;
                        aktSicht = sicht;
                        const welt = ort.welt ? await weltDesOrts(ort) : null;
                        const reise = ort.reise ? await reiseDesOrts(ort) : null;
                        // DIE POSE (Toggle-Ort): eine Station des Orts mit eigenem Spieler-Platz und Blick
                        const pose = b.pose ? (ort.posen || []).find((p) => p.id === b.pose) : null;
                        if (b.pose && !pose)
                            throw new Error(
                                `Messort ${ort.id}: keine Pose „${b.pose}" (posen: ${(ort.posen || []).map((p) => p.id).join(", ")})`
                            );
                        const stelle = pose || ort;
                        // ein Ort mit Pose aus dem Plan (`ortPose`) trägt keine: er beginnt am Anlauf
                        const o = await umstellen(...(stelle.spieler || stelle.anlauf), {
                            ort: ort.id,
                            ortPose: ort.ortPose,
                            anker: ort.anker || null,
                            gier: stelle.blick && BAND.ortGier(stelle),
                            dorfZug: ort.dorfZug,
                            takt: ort.ortTakt,
                            stell: ort.stell || null,
                            kamera: haushalt.sichten[sicht].kamera,
                            gruendung: ort.gruendung || null,
                            bahn: ort.bahn || null,
                            anlauf: ort.anlauf || null,
                            dach: ort.dach || null,
                            auge: ort.auge || null,
                            // die Zeit des Orts (`zeit`): die Worte des EINEN Lesers und die Zeit, gegen die er die Welt prüft
                            zeit: ort.zeit ? Object.assign(BAND.ortZeitWorte(ort.zeit), { soll: ort.zeit }) : null,
                        });
                        aktStand = o.spieler;
                        // DIE WIESE: ein Ort mit Wiesen-Gesetz (`wiese`) hält es in der Welt, die eben stand — dieselbe
                        // Messung wie gate:profiband H1 (scripts/lib/welt-orte.cjs), dazu das Gras der gebauten Boden-Karte. Ein
                        // Ort, der keine Wiese ist, bricht die Aufstellung laut.
                        let wiese = null;
                        if (ort.wiese && !pose) {
                            wiese = await page.evaluate(
                                (install, x, z, blick, S) => {
                                    (0, eval)(install + "\n//# sourceURL=werkbank/wiese.js");
                                    const m = __wieseMessen(r, x, z, blick, S);
                                    return { messung: m, befunde: __wieseUrteil(m, S, true) };
                                },
                                WIESE_INSTALL,
                                ort.spieler[0],
                                ort.spieler[1],
                                ort.blick,
                                ort.wiese
                            );
                            if (wiese.befunde.length)
                                throw new Error(`Messort ${ort.id} ist keine Wiese: ${wiese.befunde.join(" · ")}`);
                        }
                        // DER BELEG: ein Ort am Wasser (`beleg`, messort-zeit) hält seine Art in der Welt, die eben stand —
                        // dieselbe Messung wie gate:profiband H1 (scripts/lib/welt-orte.cjs `belegMessen`): das Meer und der
                        // Watt-Hang, der Fluss und der Jungwuchs. Die Zahlen urteilt H1 am Gesetz (die Welt hebt den Fluss mit
                        // ihrem Pegel); hier stehen sie in der Antwort. Ein Ort, der seinen Beleg nicht trägt, bricht laut.
                        let beleg = null;
                        if (ort.beleg && !pose) {
                            beleg = await page.evaluate(
                                (install, x, z, blick, B) => {
                                    (0, eval)(install + "\n//# sourceURL=werkbank/beleg.js");
                                    const m = __belegMessen(r, x, z, blick, __belegSicht(r, __wieseMessen, __wieseGesetz));
                                    return { messung: m, befunde: __belegUrteil(m, B, false) };
                                },
                                BELEG_INSTALL,
                                ort.spieler[0],
                                ort.spieler[1],
                                ort.blick,
                                ort.beleg
                            );
                            if (beleg.befunde.length)
                                throw new Error(`Messort ${ort.id} trägt seinen Beleg nicht: ${beleg.befunde.join(" · ")}`);
                        }
                        const sp = await speicherNach(ort.id);
                        return send(Object.assign({ ort: ort.id, sicht, pose: pose ? pose.id : null, welt, ...(reise && { reise }), spieler: stelle.spieler, wiese, ...(beleg && { beleg }) }, o, { speicher: sp, ankunft: await ankunftLesen() }, akt && akt.haelt && { haelt: akt.haelt })); // prettier-ignore
                    }
                    aktOrt = null;
                    aktSicht = null;
                    aktStand = null;
                    // DIE FREIE STELLE IST EIN ORT OHNE SPEC (OMEN D 4.12.: `umstellen 619 -3497` brachte Zelle 2,−14 nach 250 s nicht,
                    // arch 0; `--ort hochhaus-dach` am selben Fleck ließ 27 Bauten wachsen): derselbe EINE Weg wie `--ort`, mit dem Zug der
                    // Welt wie im Spiel (`dorfZug` an). Bis hier ging sie ohne Ort, und der Haken `__anazhAutoSettlement` des VORIGEN Orts
                    // blieb stehen — nach wiese, genesis, buehne, kueste oder ufer (`dorfZug: false`) erwachte an keiner freien Stelle je
                    // ein Dorf, die Seite lebte, der Zug schlief
                    const o = await umstellen(+b.x, +b.z, { ort: `${+b.x} ${+b.z}`, dorfZug: true, ...ankunftArt });
                    const sp = await speicherNach(`${Math.round(+b.x)} ${Math.round(+b.z)}`);
                    return send(Object.assign(o, { speicher: sp, ankunft: await ankunftLesen() }, akt && akt.haelt && { haelt: akt.haelt }));
                }
                if (req.url === "/bild") {
                    // DER TOD DES RUFERS (werkbank-abbruch, 29.11.): der /bild ist eine Kette von Schritten im Knoten (umstellen → bild),
                    // jeder ein eigener page.evaluate mit frischer Epoche — starb der Rufer dazwischen, lief der nächste Schritt zu Ende
                    // (platten#1 GTX 1060: „endete 25.3 s · 46.0 s · 30.3 s nach dem Tod des Rufers“). Nach jedem Schritt prüft er `lauf.tot`
                    const lebt = (wo) => {
                        if (lauf.tot) throw new Error(`ABGEBROCHEN: der Rufer ist fort (${wo}, ${((Date.now() - lauf.tot) / 1000).toFixed(1)} s nach seinem Tod)`);
                    };
                    // DIE KAMERA NIMMT IHRE POSE, DER SPIELER BLEIBT (fluss 4, 4.12.: „wetter 4“ maß den Spieler der Meister-Welt nach
                    // EINEM Bild-Akt von 0/0 auf −64/−48, später auf −1055/−560 — der Akt setzte ihn still auf die xz-Lage seiner
                    // Kamera, sobald sie mehr als einen Chunk neben ihm stand; vier Machern wanderte die Welt unter den Füßen weg). Die
                    // Welt lädt um den Spieler: steht die Kamera auf einem Chunk, den die Welt trägt, zeigt das Bild sie von dort, mit dem
                    // Abstand beim Namen (`spieler`: Ring, Wald und Stufen der Nähe stehen am Spieler — laub-kante, fimp:atlas:L2 0,6737);
                    // trägt die Welt am Ort der Kamera keinen Chunk, fährt die Tür das Bild als Schau (takt 13: hin, das Bild, zurück — die
                    // Pforte vor dem Akt); fehlt ihr der Chunk auch dort, fällt der Akt ROT beim Namen
                    // DIE WELT KOMMT EBEN AN (takt 9; einheit 6, 15:30: nach einem Kern-Tausch, der das Gelände am Ort neu ableitet, las die
                    // Lage `st.voxelChunks` null — „Cannot read properties of null (reading has)“): der Bild-Akt wartet im Takt der Welt, bis
                    // ihr Buch der Chunks wieder steht (höchstens 30 s), dann fragt er
                    const lage = await page.evaluate(async (x, z) => {
                        for (const a0 = performance.now(); !st.voxelChunks && performance.now() - a0 < 30000; ) await __werkTakt();
                        if (!st.voxelChunks) throw new Error("bild: die Welt trägt 30 s nach dem Akt kein Buch der Chunks (`st.voxelChunks`) — sie kam nicht an");
                        const p = st.playerMesh.position, S = r._voxelChunkConfig(0).span; // prettier-ignore
                        const frei = Number.isFinite(x) && Number.isFinite(z);
                        // (platz7, A134) DER CHUNK DER KAMERA IM RING KOMMT AN: nach dem Sprung der Uhr (+10 J) baute der Ring neu, das
                        // Bild fiel nach 125 ms ROT, obwohl die Kamera EINEN Chunk neben dem Spieler stand (760 −40 ↔ 806 6, Ring 3). Liegt
                        // ihr Chunk im Ring, wartet das Bild ihn im Takt ab (Frist 10 s = `__ankunftMs`; Nielsen 1993: 10 s Grenze der
                        // Aufmerksamkeit), beim Bruch nennt es den Halter: den Faden der Chunks (`st.voxelWorkerPending`)
                        const key = frei ? `${Math.floor(x / S)},${Math.floor(z / S)}` : "", cfg = r._voxelChunkConfig(0); // prettier-ignore
                        const pc = st.lastPlayerVoxelChunk, imRing = frei && pc && Math.max(Math.abs(Math.floor(x / S) - pc.cx), Math.abs(Math.floor(z / S) - pc.cz)) <= cfg.ringRadius; // prettier-ignore
                        const w0 = performance.now();
                        while (imRing && !st.voxelChunks.has(key) && performance.now() - w0 < 10000) await __werkTakt();
                        const warteteMs = Math.round(performance.now() - w0), faden = st.voxelWorkerPending ? st.voxelWorkerPending.size : 0; // prettier-ignore
                        // (platz8, A134) DER BODEN STEHT VOR DEM SCHUSS: nach `tausch gelaende-core.js` baute die Welt 73 Kacheln neu, das
                        // Bild schoss nach 10 s mit 16–51 offenen hinein — es wartet, bis die Ankunft im Blick keinen Boden mehr offen hat
                        // (`_ankunftOffen().boden`, dieselbe Frage wie Schau und Uhr der Ankunft, mit dem Neubau `bodenNeubauOffen`)
                        return { vorher: [+p.x.toFixed(2), +p.z.toFixed(2)], abstandM: frei ? Math.round(Math.hypot(p.x - x, p.z - z)) : 0, spanM: S, ring: cfg.ringRadius, geladen: !frei || st.voxelChunks.has(key), imRing: !!imRing, key, warteteMs, faden }; // prettier-ignore
                    }, +b.px, +b.pz);
                    // (`bodenAbwarten`) der Boden wartet, solange er fällt — Deckel BILD_BODEN_MS im haltenden Akt
                    lage.boden = await bodenAbwarten(BILD_BODEN_MS);
                    const bodenU = WERKBANK_NAMEN.bodenUrteil(lage.boden, WERKBANK_NAMEN.BODEN_STILL_MS, BILD_BODEN_MS);
                    lage.boden.zeile = bodenU.zeile;
                    // (platz5, A152b) EIN ROTES BILD IST AUCH EIN BILD (Koordinator 15.12. 22:24): was das Bild vor dem Zeichnen ROT nennt —
                    // der Boden fällt, der Chunk der Kamera fehlt, das Auge steht im Fels, der Stoff bricht, die Schau fand ihr Ziel nicht
                    // (`b.vorRot`) —, warf bis hier OHNE Datei (Meister-Welt 22:17: 2 rote Abnahmen, 0 Bilder). Jetzt schießt es trotzdem,
                    // der Grund steht vorn im Urteil, die Datei liegt als `*-rot.png` neben ihm und reist als `ROT-Bild` zum Rufer
                    const vorRot = (Array.isArray(b.vorRot) ? b.vorRot : []).map((g) => ({ schluessel: "bild.vor", grund: String(g) }));
                    const vorRotWurf = (grund) => vorRot.push({ schluessel: "bild.vor", grund });
                    if (bodenU.rot) vorRotWurf(`bild: ${bodenU.rot} — Halter: der Neubau der Kacheln (_tickDirtyVoxelChunks, gelaende-chunks.js; Faden ${lage.faden})`); // prettier-ignore
                    if (!lage.geladen && lage.imRing)
                        vorRotWurf(`bild: der Chunk der Kamera (${lage.key}, ${lage.abstandM} m vom Spieler ${lage.vorher.join(" ")}) liegt im Ring ${lage.ring} je ${lage.spanM} m und kam in ${(lage.warteteMs / 1000).toFixed(1)} s nicht an (Frist 10 s) — Halter: der Faden der Chunks (st.voxelWorkerPending ${lage.faden})`); // prettier-ignore
                    else if (!lage.geladen)
                        vorRotWurf(`bild: die Kamera (${b.px} ${b.pz}) steht ${lage.abstandM} m vom Spieler (${lage.vorher.join(" ")}), jenseits der Welt, die um ihn geladen ist (Ring ${lage.ring} je ${lage.spanM} m) — die Welt trägt den Chunk der Kamera nicht (die Tür trägt jedes ferne Bild als Schau dorthin — dieses trug schon eine Schau, ihre Ankunft brachte den Chunk nicht)`); // prettier-ignore
                    // DIE BEWEGUNG (`--bewegung <Taste>[:m]`, w28-linse-wahr F): das Bild AUS Bewegung — der Loop läuft mit der gehaltenen
                    // Taste, bis sie den Leib m Meter trug (5; `halteBis`, am Ereignis), dann ruht er MIT der Taste: die Welt friert mitten im
                    // Gang ein (sie steht nie: `bewegt`), der Schuss steht an der Kamera des Spiels. Bis hier ruhte der Loop zwischen den
                    // Befehlen, und die Fahrt der Augen-Karte (W gehalten) zeigte acht pixelgleiche Bilder
                    const taste = b.bewegung ? String(b.bewegung).split(":") : null;
                    if (taste) {
                        const weg = Number(taste[1]) || 5;
                        const p0 = await page.evaluate(() => (__loop(true), [pm.position.x, pm.position.z]));
                        const h = await halteBis(page, { taste: taste[0], ziel: (p, d) => Math.hypot(pm.position.x - p[0], pm.position.z - p[1]) >= d, args: [p0, weg], los: async () => (await page.evaluate(() => __loop(false)), await page.keyboard.up(taste[0])) }); // prettier-ignore
                        if (!h.erreicht) vorRotWurf(`--bewegung ${b.bewegung}: die Taste trug den Leib in ${h.ms} ms keine ${weg} m`);
                        const kam = await page.evaluate(() => {
                            r._loopCamera(performance.now());
                            const c = r.state.camera;
                            return [...c.position.toArray(), ...c.getWorldDirection(new THREE.Vector3()).multiplyScalar(20).add(c.position).toArray()];
                        });
                        Object.assign(b, { px: kam[0], py: kam[1], pz: kam[2], lx: kam[3], ly: kam[4], lz: kam[5], wahl: 0, bewegt: true });
                    }
                    // (platz7, A134) DIE FESTE POSE IST DIE POSE: nennt der Rufer ein Auge ohne `--wahl`, schießt das Bild genau dort (Wahl 0).
                    // Bis hier rückte die Blick-Wahl (42 Posen) es um und A81 nannte das Bild danach ROT — `schau 806 6 -- bild 760 160 -40 …`
                    // nach dem Sprung der Uhr: verlangt 760 160 −40 → genommen 835 189 35 (110 m), kein Bild. Der Nerv A81 bleibt der Zeuge
                    const festPose = b.wahl == null && b.folge == null && !b.schauPose && [b.px, b.py, b.pz].every((v) => v != null && v !== "" && Number.isFinite(Number(v))); // prettier-ignore
                    if (festPose) b.wahl = 0;
                    // (platz8, A134) DAS AUGE UNTER DEM BODEN VOR DEM BILD: die Welt kennt den Boden als Funktion (`__augeBoden`, A112) —
                    // die feste Pose, deren Auge im Fest unter der obersten Fläche steht, verweigert die Tür mit EINER Zeile, bevor sie
                    // zeichnet (platz3 22:58–23:05 an :4851: vier Bilder an Auge y 45 bei Boden y 91 verfielen erst im Urteil danach,
                    // eins davon als Probe nach 27 s). Die Regel ist die EINE des Urteils (abnahme-urteil `augeUnterBoden`)
                    // (platz6) das PLUS ist die Höhe ÜBER dem Boden (`boden+5` → `+5`, blick-befehl hoeheWort; die Seite misst sie): bis hier
                    // las diese Regel `+5` als y 5 absolut, „Auge 92,9 m unter dem Boden“, und das Bild fiel vor dem Zeichnen — ohne Datei
                    if (festPose && !b.bewegt && !WERKBANK_NAMEN.hoehePlus(b.py)) {
                        const unter = await page.evaluate((x, y, z, quelle) => (window.augeUnterBoden || (0, eval)(`(${quelle})`))(window.__augeBoden(x, y, z), y), +b.px, +b.py, +b.pz, AU.augeUnterBoden.toString()); // prettier-ignore
                        if (unter) vorRotWurf(`bild: ${unter} — nimm \`schau ${Math.round(+b.px)} ${Math.round(+b.pz)} -- bild\``); // prettier-ignore
                    }
                    // (platz8, A134) DER STOFF, DER NICHT ZEICHNET (`stoffBruchSeite`): eine Pipeline im Fehler überspringt three still — der
                    // schwarze Hang (platz6, 15.12.: der Zug ohne stamm/stoff-material.js) stand grün im Bild; jetzt ROT beim Stoff vor dem Zeichnen
                    const stoffBruch = stoffBruchUrteil(await page.evaluate(stoffBruchSeite).catch(() => null), null);
                    if (stoffBruch) vorRotWurf(`bild: ${stoffBruch} — Halter: das Buch des Stoffs (stamm/stoff-*.js) oder der Zug, der ihn brach`); // prettier-ignore
                    // DER INHALT DES ORTS (`imBild`, w27-ort-pose; D der Augen-Karte, w28-linse-wahr): was der Ort IST, zeigt das Bild — je
                    // Klasse der Teilung ein Mindest-Anteil seiner Pixel und das Band ihrer Farbe (`inhaltUrteil`); ein Messort ohne imBild ist
                    // ROT. Der Anteil gilt der Leinwand der Klasse (1920 × 1080: dort zählt die Teilung, nie in `--w`/`--h`). DIE FAMILIE EINES
                    // SCHLÜSSELS (`inhaltFamilie`), EIN Leser für den Ausdruck und das Urteil
                    const spec = b.ort ? BAND.ladeSpec(b.ort) : null;
                    const inhalt = spec?.ort.imBild;
                    if (b.ort && !(inhalt && Object.keys(inhalt).length)) throw new Error(`ABNAHME ROT [der Messort ${b.ort} trägt kein imBild — sein Inhalt bliebe ungefragt]`); // prettier-ignore
                    // der Inhalt liest je Klasse Pixel und Farbe — die Maße der Tafel (`nurPixel` aus) nur, wo sie geschrieben wird
                    if (inhalt) [b.klasse, b.inhalt, b.nurPixel] = [Object.keys(inhalt).map((k) => AA.inhaltFamilie(k).source).join("|"), true, !b.ist && !b.messung];
                    // DIE LEINWAND: die Klasse misst im Pixel des Schirms (1920 × 1080 wie ihre Messungen), jedes andere Bild in seinem Maß —
                    // das Fenster wie ein Spieler (`/fenster`), nie kleiner als das Bild (die Abnahme: `leinwandRot`); danach das Fenster der Sitzung
                    const vp = page.viewport();
                    const [vw, vh] = b.klasse ? [1920, 1080] : vp ? [Math.max(vp.width, +b.w || 640), Math.max(vp.height, +b.h || 360)] : [];
                    const fenster = !!vw && !(vp && vp.width === vw && vp.height === vh);
                    if (fenster) {
                        await page.setViewport({ width: vw, height: vh, deviceScaleFactor: 1 });
                        await page.waitForFunction((w) => st.renderer.domElement.clientWidth === w, {}, vw);
                    }
                    if (b.zeit != null) await page.evaluate(`window.__boeVarianz = ${boeVarianz}`);
                    // DIE VOLLE WELT IM BILD (`--regler voll|frei`; 3.12. 01:41, Folge-Welt der Radeon, Ort dorf): der Regler des Spiels
                    // zielt auf 17 ms (PERF_TARGET_MS) — an einem Gerät mit drei offenen Welten und dem Puls (Bildzeit 130 ms) stand er
                    // nach zehn Minuten bei loadScale 0, die Laub-Dichte am Boden 0,22: 178925 Dreiecke und 71 Zeichen-Aufrufe statt
                    // 390904 und 108. Jedes Bild des Auges zeigte diese ausgedünnte Welt, und ein Bildpaar vorher ↔ nachher verglich zwei
                    // Stände des Reglers. Das Bild des Auges zeigt das GESETZ, nicht die Mitlast (wie das Band: `bandEinschwingen`): die
                    // Decke geht hoch, der Loop läuft, bis loadScale und Dichte bei 1 stehen (gemessen 10 s), danach die Decke zurück.
                    // Die Klassen-Messung (`--klasse`, `--ort`, `--ist`) bleibt beim Stand ihrer Tafel (`frei`), bis sie neu geschrieben ist
                    const regler = b.regler || (b.klasse || b.ort || b.ist ? "frei" : "voll");
                    if (!/^(voll|frei)$/.test(regler)) throw new Error(`--regler erwartet voll oder frei, nicht „${regler}“`);
                    let o;
                    let voll = null;
                    // DIE FRIST DES BILDS AN DER LEBENDEN WELT (koordinator 4.12.: ein Bild an der Meister-Welt endete an der 60-s-Wand —
                    // es wartete auf eine Welt ohne Regung, die unter `folge --lebt` nie kommt): ab hier BILD_RUHE_MS für die Ruhe,
                    // danach schießt es und nennt, was noch strömte. Die Tafel (`--ist`) schreibt nur eine stehende Welt
                    // Die Frist ist ein EREIGNIS der Seite (zwei Uhren setzen `__standUm` und `__bildBisUm`), nie ein Vergleich mit der
                    // Wanduhr in der Schleife (die Warte-Wand, welt-boot `scanWarteWand`)
                    // DIE FRIST DES SCHUSSES (fluss 25; Koordinator 5.12. 23:31: seit 22:52 entstand an der Meister-Welt kein `bild` eines Machers,
                    // 14 Akte starben stumm an der 60-s-Wand — gemessen 23:38 an drei eigenen Akten, auch `--wahl 0`: die Welt zeichnete 3 Bilder
                    // je Sekunde, p95 2,5 s je Bild, der Schuss braucht Erst-Zeichnung + 33 Bilder Geschichte): ab BILD_SCHUSS_MS schließt der
                    // Schuss Erst-Zeichnung und Geschichte, wo sie stehen, und schreibt es ins Bild (`__bildKurz` → `buehne.stroemte`) —
                    // ein Bild mit ehrlichem Vermerk statt keines. Nach dem Akt fällt jede Frist (`__standFrist` aus), kein fremder Schuss erbt sie
                    // DIE EINE FRIST (A60, `bildFrist` in scripts/lib/tuer-wege.cjs): aus der Restfrist des Halters abgeleitet — der eigene Akt
                    // hat TUER_HALT_MS, das Bild im Umzug (Schau, Reise, Fahrt) den Rest von ZUG_HART_MS (platz51 18.12.: ohne Rest kappte es erst nach
                    // 5 min, die Fahrt bei 1 200 ms je Bild lief über 180 s und die Tür lud die Meister-Welt frisch) — und an JEDER Welt scharf; bis hier stand der Schuss nur
                    // an der lebenden Welt unter Frist, an der Tür-Welt wartete die Erst-Zeichnung 120 s und die Tür beendete ihn bei 60 s
                    const fh = akt || (imAkt ? tuer.halter : null);
                    // (platz51 A239) `bisUm` ist die Frist des Rufers (die Fahrt je Schritt, gRPC Deadlines): ihr Rest nach dem Boden kappt die Ankunft
                    const frist = tuerWege().modul().bildFrist({ lebt: welt.lebt, ist: !!b.ist, getragen: !!b.getragen, restMs: fh && fh.seit ? aktRestMs(fh, Date.now(), UMZUG_WEG.test(fh.weg || "") ? ZUG_HART_MS : TUER_HALT_MS) : null, bisMs: Number.isFinite(+b.bisUm) && +b.bisUm > 0 ? +b.bisUm - Date.now() : null }); // prettier-ignore
                    if (akt) akt.frist = frist;
                    // A118: `__standRuheMs` spannt die Ruhe-Frist nach jedem Fortschritt im Blick neu, `__ankunftUm` ist die Grenze der Ankunft (Nielsen 10 s)
                    await page.evaluate((f, fs, fa, ft, br) => { window.__ankunftBraucht = br; clearTimeout(window.__standUhr), clearTimeout(window.__bildBisUhr), clearTimeout(window.__ankunftUhr); window.__standFrist = !!f; window.__standUm = window.__bildBisUm = window.__ankunftUm = false; [window.__standRuheMs, window.__ankunftMs, window.__standRuheTakte, window.__ankunftTakte, window.__ankunftKappeMs] = [f, fa, ...ft]; if (f) (window.__standUhr = setTimeout(() => (window.__standUm = true), f)), (window.__ankunftUhr = setTimeout(() => (window.__ankunftUm = true), fa)); window.__bildBisUhr = setTimeout(() => (window.__bildBisUm = true), fs); window.__standStroemte = window.__bildKurz = window.__standAnkunft = null; }, frist.ruheMs, frist.schussMs, frist.ankunftMs, [frist.ruheTakte, frist.ankunftTakte, frist.kappeMs], Array.isArray(b.braucht) ? b.braucht.map(String) : null); // (A241) je Bild neu: kein Bild erbt das Braucht der Fahrt `hoehe` // prettier-ignore
                    try {
                        lebt("vor dem Bild");
                        if (regler === "voll")
                            voll = await page.evaluate(async (uhrMs) => {
                                const s = r.state;
                                // ohne Regler (der Boot vor dem ersten Takt) und am Null-Renderer (die Dichte steht dort voll) gibt es nichts zu heben
                                if (!s.perfSense || (s.renderer && s.renderer._isHeadlessNull)) return null;
                                const decke = s.perfTargetMs;
                                const stand = () => ({ loadScale: +s.perfSense.loadScale.toFixed(3), dichte: +(s._foliageDensityScale ?? 1).toFixed(3) });
                                const istVoll = (q) => q.loadScale >= 0.999 && q.dichte >= 0.999;
                                const vorher = stand();
                                const t0 = performance.now();
                                if (!istVoll(vorher)) {
                                    // DIE SCHULD DES REGLERS (ausgabe-aufnahme `reglerHeilen`): der Fund VOR dem Heben, zurück am Ende des
                                    // Bilds, am Abbruch und spätestens an der Uhr der Seite (`uhrMs`) — die Welt bleibt, wie der Griff sie fand
                                    window.__reglerHeilen("der nächste Griff");
                                    window.__reglerSchuld = { fund: { decke, loadScale: s.perfSense.loadScale, pidPrevErr: s.perfSense.pidPrevErr, dichte: s._foliageDensityScale }, uhr: setTimeout(() => console.warn(window.__reglerHeilen("die Uhr der Seite")), uhrMs) }; // prettier-ignore
                                    // DIE VOLLE WELT IST EIN WORT, KEIN WACHSEN (platz5 B3d 10.12., Satz 8 der Denkweise: entfalten statt
                                    // nachjustieren): bis hier hob der Griff die Decke und wartete, bis der PID loadScale und die Laub-Dichte
                                    // hochzog — die Dichte wächst nur in Ruhe und nie, solange die Welt streamt (dirigent-regler `wand`), am
                                    // Spawn der OMEN 6,2 s bis zur Frist, und sie stand dort bei 0,604. Der Griff setzt die Stellglieder auf
                                    // ihr Ziel; unter der Decke 1000 ms ist das Ziel des Reglers selbst 1, er hält sie; die Heilung gibt zurück
                                    s.perfTargetMs = 1000;
                                    s.perfSense.loadScale = 1;
                                    s.perfSense.pidPrevErr = 0;
                                    s._foliageDensityScale = 1;
                                    if (!istVoll(stand())) throw new Error(`der Regler nahm die volle Welt nicht: ${JSON.stringify(stand())} — ${window.__reglerHeilen("der Wurf des Setzens")}`); // prettier-ignore
                                }
                                return { decke, vorher, ms: Math.round(performance.now() - t0) };
                            }, BILD_FRIST_MS + 60000);
                        lebt("die volle Welt");
                        o = await bild(Object.assign({ w: 640, h: 360, nahM: BOE.nahM, viertel: BOE.viertel }, b));
                    } finally {
                        // die Welt, wie der Griff sie fand: Decke, loadScale, Fehler des PID und Laub-Dichte (bis hier nur die Decke)
                        if (voll) voll.zurueck = await page.evaluate(() => window.__reglerHeilen("das Ende des Bilds")).catch((e) => `ROT: der Regler blieb gehoben — ${e.message}`); // prettier-ignore
                        if (fenster) await page.setViewport(vp);
                        await page.evaluate(() => { clearTimeout(window.__standUhr), clearTimeout(window.__bildBisUhr), clearTimeout(window.__ankunftUhr); window.__standFrist = window.__bildBisUm = false; }).catch(() => {}); // prettier-ignore
                    }
                    lebt("das Bild");
                    // die Lage des Spielers vor ↔ nach dem Akt (der Beweis: der Bild-Akt verschiebt ihn um 0 m)
                    const nach = await page.evaluate(() => [+st.playerMesh.position.x.toFixed(2), +st.playerMesh.position.z.toFixed(2)]);
                    o.boden = lage.boden; // die Wartezeit auf den Boden im Blick, mit seinen offenen Kacheln vorher → beim Schuss
                    o.spieler = { vorher: lage.vorher, nachher: nach, verschobenM: +Math.hypot(nach[0] - lage.vorher[0], nach[1] - lage.vorher[1]).toFixed(2), kameraAbstandM: lage.abstandM, ...(lage.abstandM > lage.spanM && { nah: `die Kamera steht ${lage.abstandM} m vom Spieler — Wald, Ring und Stufen der Nähe stehen an ihm, das Bild zeigt die Welt, wie sie um ihn geladen ist` }) }; // prettier-ignore
                    if (voll) o.regler = { voll: true, vorher: voll.vorher, ms: voll.ms, zurueck: voll.zurueck };
                    // DAS URTEIL DES BILDS: die Abnahme der Seite (`rot`, das Bild kommt auch ROT zurück), der Inhalt des Orts und seine Ratsche
                    // (`bekannt`: ROT wie an main reißt nicht, `ortUrteil`); ein ROT-Bild liegt als `*-rot.png` neben seinem Grund
                    const m = o.abnahme;
                    const kopfAlt = m.ok ? "ABNAHME GRÜN" : `ABNAHME ROT [${m.rot.map((q) => q.grund).join(" · ")}]`;
                    const rot = m.rot.map((q) => ({ schluessel: AA.rotSchluessel(q, m), grund: q.grund }));
                    // die Uhr des Bilds: das Wort der Zelle, sonst die Zeit des Orts, die die Bühne hält (`__ortZeit`), sonst Mittag
                    const uhrBild = b.uhr != null ? b.uhr : await page.evaluate(() => (window.__ortZeit ? window.__ortZeit.uhr : null));
                    const iu = inhalt && AA.inhaltUrteil(inhalt, spec.haushalt.inhaltBand, o.klasse?.klassen, m.bild.w * m.bild.h, uhrBild);
                    if (iu) rot.push(...iu.rot), (m.inhalt = iu);
                    // DER HIMMEL IM BILD (abnahme-urteil `himmelUrteil`, fernost1 7.12.: der schwarze Himmel der Front 4ed99136c1 kam GRÜN
                    // durch): die Luma je Drittel aus dem PNG des Schusses, das obere Drittel bei Tag und gegen das Bild vor dem Tausch (`--vorher`)
                    if (o.png) {
                        const px = AU.pngLesen(Buffer.from(String(o.png).split(",")[1], "base64"));
                        m.bild.drittel = AU.drittelLuma(px.u8, px.W, px.H);
                        m.bild.baender = AU.baenderLuma(px.u8, px.W, px.H); // die Vorhänge: Kontrast der Spalten im mittleren Drittel
                    }
                    rot.push(...AU.himmelUrteil(m, b.vorher ? b.vorher.oben : null));
                    // DIE FESTE POSE (A81 `poseGenommen`): verlangt der Rufer ein Auge (`--px --py --pz` ohne `--wahl`, keine Folge, nicht
                    // die Pose der Schau) und schoss das Bild ein anderes, steht es ROT mit verlangt ↔ genommen — bis hier ging das still
                    // DAS PLUS (platz3 A92, Fund bee3c417da): `+1.6` ist die Höhe über dem Boden (`boden` im Bild) — Number() las sie absolut
                    // und nannte 44 m Abweichung, wo das Auge stand; die Höhe des Plus misst die Seite, hier zählt die Ebene
                    const plus = typeof b.py === "string" && b.py[0] === "+";
                    const fest = [b.px, b.py, b.pz].map(Number);
                    if (plus && m.pose && m.pose.kamera) fest[1] = +m.pose.kamera[1];
                    const pg = fest.every(Number.isFinite) && (b.wahl == null || festPose) && b.folge == null && !b.schauPose && m.pose && poseGenommen(fest, m.pose.kamera); // prettier-ignore
                    if (pg) rot.push({ schluessel: pg.schluessel, grund: pg.grund }), (o.pose = { verlangt: fest, genommen: m.pose.kamera.map((v) => +v.toFixed(2)) }); // prettier-ignore
                    // DIE MITTE AM GENOMMENEN BILD (A77 `werkBildMitteHaelt`): die Gestalt-Punkte der Pose der Schau durch die Kamera, die
                    // schoss — bis hier las der Nerv nur die verlangte Pose, das Motorrad stand im Bild bei 65 % der Höhe und er schwieg
                    const bm = b.schauPose && Array.isArray(b.punkte) && m.pose && werkBildMitteHaelt(m.pose.kamera, m.pose.blick, m.pose.fov, m.bild && m.bild.h ? m.bild.w / m.bild.h : 16 / 9, b.punkte); // prettier-ignore
                    if (bm) (m.rahmen = bm.rahmen), bm.riss && (rot.push({ schluessel: "rahmen.mitte", grund: `NERV ${bm.riss.ort}: ${bm.riss.vorher} → ${bm.riss.jetzt} (${bm.riss.schwelle}) · Täter ${bm.riss.taeter}` }), console.log(`[bild] NERV ${bm.riss.ort}: ${bm.riss.jetzt}`)); // prettier-ignore
                    rot.unshift(...vorRot); // was vor dem Zeichnen ROT war, steht vorn im Urteil — das Bild liegt trotzdem
                    const U = AA.ortUrteil(rot, spec?.ort.bekannt, b.ort);
                    [m.zeile, m.urteil] = [U.kopf + m.zeile.slice(kopfAlt.length) + (iu ? ` · ${iu.zeile}` : ""), U.u];
                    if (m.buehne && m.buehne.stroemte) m.zeile += ` · STRÖMTE an der Frist ${BILD_RUHE_MS / 1000} s: ${m.buehne.stroemte}`;
                    // DAS ROTE BILD LIEGT IMMER AUF DER PLATTE (Koordinator 15.12. 02:44: „ein rotes Bild ist der wichtigste Beleg“): `--ist`
                    // an einem nicht grünen Bild warf bis hier VOR dem Schreiben — die Tafel bleibt, das Bild liegt als `*-rot.png` (EINE Regel:
                    // `bildAblage`, blick-befehl) mit seinem `*-rot.abnahme.json` und reist als `ROT-Bild` zum Rufer
                    const datei = WERKBANK_NAMEN.bildAblage(zeitAblage(b.datei, "bild", "png"), U.u);
                    ordnerFuer(datei);
                    pngDatei(datei, o.png);
                    if (b.ist && U.u !== "GRÜN") {
                        delete o.png, (o.abnahme.stand.sha = gitStand());
                        jsonSchreiben(datei.replace(/\.png$/i, "") + ".abnahme.json", o.abnahme);
                        throw new Error(`--ist ${b.ist}: das Bild ist nicht GRÜN, die Tafel bleibt — ${m.zeile} · ROT-Bild ${datei}`);
                    }
                    delete o.png;
                    // DIE ZEIT: die zwei Bilder am Kamm neben dem Bild (`-zeit-0.png`, `-zeit-1.png`), das Urteil der Böe dazu
                    if (o.zeit) {
                        o.zeit.kamm.bilder.forEach((u, i) => pngDatei(datei.replace(/\.png$/i, `-zeit-${i}.png`), u));
                        delete o.zeit.kamm.bilder, delete o.zeit.tal.bilder;
                        Object.assign(o.zeit, boeUrteil(o.zeit));
                    }
                    // DIE KLASSE: die Maske neben dem Bild, die Maße im Begleit-JSON
                    if (o.klasse) {
                        const mdatei = datei.replace(/\.png$/i, "") + ".maske.png";
                        pngDatei(mdatei, o.klasse.maske);
                        o.klasse.maske = mdatei;
                        if (b.arm != null) o.klasse.urteil = AU.armUrteil(o.klasse);
                        o.abnahme.klasse = o.klasse;
                    }
                    // DAS BEGLEIT-JSON: die Abnahme des Bilds mit dem Stand des Arbeitsbaums (SHA, geändert ja/nein)
                    o.abnahme.stand.sha = gitStand();
                    // DIE MESSUNG DER KLASSE: der Block, den `--ist <id>[:L<n>|:wirkung]` in die Soll-Tafel schreibt und die Zellen am Spawn
                    // (`b.messung`, die Station zug/a-spawn.sh im Zweig koordination) je Zelle urteilen — ihr Bild beim Namen der Zelle
                    const kl = o.klasse;
                    const messung = (bild) => ({
                        werkzeug: "bild",
                        datum: new Date().toISOString(),
                        stand: { ...o.abnahme.stand },
                        geraet: { backend: o.abnahme.geraet.backend, adapter: o.abnahme.geraet.adapter },
                        leinwand: [o.abnahme.bild.w, o.abnahme.bild.h],
                        kamera: o.kamera,
                        ausdruck: kl.ausdruck,
                        schwelle: kl.schwelle,
                        rauschen: kl.rauschen,
                        misch: kl.misch,
                        klassen: kl.klassen,
                        abstand: kl.abstand,
                        gesicht: kl.gesicht || null,
                        bild,
                    });
                    if (b.messung && kl) o.messung = messung();
                    if (b.ist) {
                        if (!kl) throw new Error("--ist braucht --klasse (die Teilung des Bilds)");
                        if (!Object.keys(kl.klassen).length)
                            throw new Error(`--ist ${b.ist}: die Klasse zeichnet kein Pixel im Bild — die Tafel bleibt, wie sie war`);
                        // DER ORT DES BILDS (abnahme-urteil `bildPfadFehler`): das Bild der Tafel liegt beim Namen des
                        // Ziels unter artifacts/soll-tafel/ (gitignored, lokal) — nie im Scratch, auf den die Tafel nicht zeigen
                        // darf; kopiert erst, wenn die Tafel die Messung genommen hat (eine abgewiesene ersetzt kein Bild)
                        // MEHRERE ZIELE (D8, `--ist tor-fern:L1,tor-bunt:L1,tor-ziel:L1`): derselbe Schuss misst je Ziel sein
                        // Maß — das erste Ziel trägt den Schuss, jedes weitere nennt ihn (W1-n1, `sollIstSchreiben`)
                        const ziele = String(b.ist).split(",").filter(Boolean);
                        const ablage = sollAblage(ziele[0], ".png");
                        o.ist = sollIstSchreiben(b.ist, messung(path.relative(root, ablage).split(path.sep).join("/")));
                        if (ablage !== datei) {
                            fs.copyFileSync(datei, ablage);
                            fs.copyFileSync(kl.maske, sollAblage(ziele[0], ".maske.png"));
                        }
                    }
                    // die Maske des Bilds (werk 33, `__sichtung`): ihr Bild neben dem Bild (`*.leiber.png`: das Ziel rot, jeder andere Leib in
                    // der Farbe seiner Art), Ziel, je Art die Pixel und je Leib Pixel und Blöcke ganz im Begleit-JSON
                    const M = o.abnahme.maske;
                    if (M && M.bild) {
                        const png = M.bild;
                        M.bild = datei.replace(/\.png$/i, "") + ".leiber.png";
                        pngDatei(M.bild, png);
                    }
                    const begleit = datei.replace(/\.png$/i, "") + ".abnahme.json";
                    jsonSchreiben(begleit, o.abnahme);
                    if (b.ist && sollAblage(String(b.ist).split(",")[0], ".png") !== datei)
                        fs.copyFileSync(begleit, sollAblage(String(b.ist).split(",")[0], ".abnahme.json"));
                    const zeile = o.abnahme.zeile;
                    if (M) o.maske = { soll: M.soll, block: M.block, schatten: M.schatten, ms: M.ms, ziel: M.ziel, arten: M.arten, artenImBild: M.artenImBild, bild: M.bild, je: M.je.slice(0, 8).map((q) => `${q.ziel ? "ZIEL " : ""}${q.name} ${q.px} px${q.kern != null ? ` (${q.kern} Blöcke)` : ""} ${q.abstandM} m`) }; // prettier-ignore
                    delete o.abnahme;
                    // DER GRUND DES PAARS (platz5 A134, Fund platz3: Station 6 WELT hielt am Bild OHNE Werk, Flachbild σ 2,7 < 4): das Bild ohne
                    // Werk ist nur der Hintergrund, gegen den `integriereWerkImBild` das Werk abzieht — sein Urteil trägt das Bild MIT Werk;
                    // `paarGrund` legt es mit seinem Urteil ab (`*-rot.png`, `abnahme` nennt den Grund) statt zu werfen
                    if (U.u === "ROT" && !b.paarGrund) throw new Error(`${zeile} · ROT-Bild ${datei}`);
                    return send(Object.assign(o, { abnahme: zeile, datei, gesamtMs: Date.now() - t0 }));
                }
                // DAS PRÄGEN ALS AKT DER STEHENDEN TÜR (fluss 27; ein Golden prägte nur ein EIGENER Browser, die Schranke der zweiten Welt
                // sperrte ihn, solange eine Welt lebt — 32 Goldens lagen offen, ein Macher der GTX wartete): ein Reiter DIESES Browsers lädt
                // die Seite des Workers vom Server des Rufers (seine Kerne, `asset-worker-harness` `awSeite`) und baut genau die genannten
                // Fälle; die Welt läuft weiter, ihr Reiter kommt danach nach vorn. Die Bytes reisen roh, der Rufer prägt sie mit seiner Lib
                if (req.url === "/praege") {
                    const url = String(b.url || "");
                    if (!/^http:\/\/127\.0\.0\.1:\d+\/__aw\.html$/.test(url)) throw new Error(`praege: „${url.slice(0, 80)}“ ist keine Seite des Workers am Gerät`); // prettier-ignore
                    const faelle = (Array.isArray(b.faelle) ? b.faelle : []).slice(0, 96).map((c) => ({ presetId: String(c.presetId), seed: Number(c.seed), lod: Number(c.lod), season: String(c.season) })); // prettier-ignore
                    let p = null;
                    try {
                        p = await browser.newPage();
                        await p.goto(url, { waitUntil: "domcontentloaded" });
                        await p.waitForFunction("window.__AW && (window.__AW.ready || window.__AW.error)", { timeout: 120000, polling: 200 });
                        const st = await p.evaluate(() => window.__AW);
                        if (st.error) throw new Error("praege: der Worker bootet nicht — " + st.error);
                        const aus = [];
                        for (const c of faelle) aus.push(await p.evaluate((m) => window.__build(m), c));
                        return send({ faelle: aus, ms: Date.now() - t0 });
                    } finally {
                        if (p) await p.close().catch(() => {});
                        await page.bringToFront().catch(() => {});
                    }
                }
                // zwischen `/wirt` nimm und gib trägt jeder Rumpf die Marke der Wirt-Wache (scripts/lib/wirt-wache.cjs `evalRumpf`)
                if (req.url === "/eval" || req.url === "/lesen") {
                    // DER NAME DES TEXTS (w28-seiten-stille, die Stille mit Arbeit an siedlung.K1#2 12.11.: jeder Rahmen der Probe hieß
                    // „(ohne Datei)"): der eval-Text trägt `//# sourceURL=werkbank/eval/<Name>.js` — der Name des Rufers (`name`),
                    // sonst die erste benannte Funktion des Texts, sonst die Nummer des Rufs. Jeder Stapel, jede Halden-Stichprobe und
                    // jede Akte nennt so die Stelle der Probe. Der Rumpf endet auf einer eigenen Zeile: ein Text, der mit einem
                    // Zeilen-Kommentar schließt, nimmt das Ende des Rahmens nicht mehr mit.
                    const url = evalName(b);
                    lauf.name = url;
                    // DER LESENDE RUF IST EIN AKT FÜR DEN MELDER (fluss 29; Koordinator 6.12.: „die Kachel ist bestellt“ aus `getTerrainHeightAt`
                    // fiel in lesenden Rufen von Machern 200 m+ vom Spieler, ohne Akt-Zeichen — der Leitstand färbte es als Rot des Geräts, die
                    // Folge schrieb es dem Kopf ed7fdddf zu): ein `/lesen` außerhalb eines Akts trägt für seine Dauer ein eigenes Zeichen
                    // (`__werkAkt`, Nummer · Rufer · lesen) — `_bruchMelden` hängt es an, `bruchFremd` nimmt die Zeile aus dem Rot jedes Kopfs,
                    // und die Antwort trägt die Brüche genau dieses Rufs vorn (`brueche`). Das Gesetz bleibt laut; nur der Besitzer wechselt
                    const zeichen = req.url === "/lesen" && !akt && !imAkt ? { nr: ++leseNr, autor: rufer, was: "lesen" } : null;
                    const umzug = req.url === "/lesen" && !akt && !imAkt && leserHoertUmzug(tuer.halter, req.url, null, UMZUG_WEG) ? tuer.halter : null; // prettier-ignore
                    const rechnet = wache.rennen(
                        lauf.wache,
                        page.evaluate(
                            (rumpf, code, marke, z) => {
                                const eigen = z && !window.__werkAkt;
                                if (eigen) window.__werkAkt = z;
                                const frei = () => eigen && window.__werkAkt === z && (window.__werkAkt = null);
                                try {
                                    const e = new Function("r", "T", "__wirtMarke", rumpf)(r, THREE, marke ? (0, eval)(`(${marke})`)(window, code) : null); // prettier-ignore
                                    if (e && typeof e.then === "function") return e.finally(frei);
                                    frei();
                                    return e;
                                } catch (err) {
                                    frei();
                                    throw err;
                                }
                            },
                            WW.evalRumpf(b.code, url),
                            b.code,
                            wirt ? String(WW.wirtMarke) : null,
                            zeichen
                        )
                    );
                    const WARTET = {};
                    const o = umzug ? await Promise.race([rechnet, sleep(LESE_NEBEN_MS).then(() => WARTET)]) : await rechnet;
                    if (o === WARTET) {
                        rechnet.catch(() => {});
                        return send({ fehler: umzugLaeuftZeile(umzug), tauschLaeuft: aktBild(umzug) });
                    }
                    // DER LESE-RUF ZÄHLT SICHTBAR (werk21; champion.md bis hier: „höchstens drei je Kopf“, von keiner Tür gezählt): je Autor
                    // Zahl und ms der Welt, die seine Lese-Rufe hielten — in jeder Antwort (`lies`) und in `/akt` (`lesen`); die Zahl ist der Preis, kein Deckel
                    const L = req.url === "/lesen" ? tuer.lesen.get(rufer) || tuer.lesen.set(rufer, { n: 0, ms: 0 }).get(rufer) : null;
                    if (L) (L.n++, (L.ms += Date.now() - t0));
                    const lies = L ? { lies: { n: L.n, ms: L.ms } } : {};
                    if (zeichen) {
                        const marke = ` [Akt ${zeichen.nr} · ${rufer} · lesen]`;
                        const brueche = await page.evaluate(() => (window.__bruchZeilen ? window.__bruchZeilen() : [])).catch(() => []);
                        const mein = brueche.filter((z) => z.endsWith(marke)).map((z) => z.slice(0, -marke.length));
                        if (mein.length) return send({ brueche: mein.map((z) => `dein Lese-Ruf meldete: ${z}`), ergebnis: o, ...lies });
                    }
                    return send({ ergebnis: o, ...lies });
                }
                // DIE WIRT-WACHE (scripts/lib/wirt-wache.cjs; Leser: der Läufer der Punkte-Maschine vor dem Preis-Lauf): `nimm` vor der
                // Probe (das Gedächtnis der Seite, der Heap nach dem Collector, die Marken an), `gib` nach ihr — jede Abweichung am Wirt
                // beim Namen und zurück, die Marken, deren Kontext noch jemand hält, der Heap danach und das Urteil (UNGEMESSEN beim Grund)
                if (req.url === "/wirt") {
                    const heap = async () => {
                        const cdp = await page.target().createCDPSession();
                        for (let i = 0; i < 3; i++) await cdp.send("HeapProfiler.collectGarbage");
                        const u = await cdp.send("Runtime.getHeapUsage");
                        await cdp.detach();
                        return +((u.usedSize + u.backingStorageSize) / 1048576).toFixed(1);
                    };
                    const lies = (gib) => page.evaluate((c) => new Function("r", c)(r), WW.wirtCode(gib));
                    if (!b.gib) {
                        const g = await lies(false);
                        wirt = { heapVor: b.heap ? await heap() : null };
                        await page.evaluate(() => delete window.__wirtMarken);
                        return send({ genommen: true, glieder: g.glieder, heapVor: wirt.heapVor });
                    }
                    const vor = wirt;
                    wirt = null;
                    // ERST ENDET DIE ARBEIT TOTER RUFER (rauch-nan Kopf 3): sie endet an ihrem nächsten Schlaf oder Bild mit ihrem finally
                    // (welt-boot `sleep` · `seitenTakt`); eine abgebrochene, deren Versprechen niemand mehr hält, meldet der Collector
                    // („Promise was collected“). Was nach TOT_ENDE_MS noch läuft, steht beim Namen — UNGEMESSEN, nie ein Urteil über ihr
                    const t1 = Date.now();
                    const andere = () => [...totArbeit].filter((l) => l !== lauf); // die Wache selbst (ein Ruf der Werkbank-Zeile trägt) wartet nie auf sich
                    if (andere().length) await heap();
                    if (andere().length) await Promise.race([Promise.all(andere().map((l) => l.ende)), sleep(TOT_ENDE_MS)]);
                    const tot = andere().map((l) => `${l.weg}${l.name ? " " + l.name : ""} (${l.tot ? "Rufer tot seit " + ((Date.now() - l.tot) / 1000).toFixed(1) + " s" : "Rufer lebt"})`);
                    if (Date.now() - t1 > 100) console.log(`[wirt] wartete ${Date.now() - t1} ms auf die Arbeit der Probe${tot.length ? ", läuft noch: " + tot.join(" | ") : ""}`);
                    let ab = await lies(true);
                    // die Seite ist neu seit `nimm` (eine Probe lud sie): an ihr steht nichts der Probe; das Gedächtnis nimmt der nächste `nimm`
                    if (vor && ab.fehler) ab = { anders: [], wie: {}, erklaert: [], bleibt: [], neu: true };
                    const heapNach = b.heap ? await heap() : null;
                    const haelt = await page.evaluate((m) => (0, eval)(`(${m})`)(window), String(WW.markenLies));
                    return send(Object.assign(WW.wirtUrteil({ ab: vor ? ab : { fehler: "nimm fehlt" }, haelt, heapVor: vor && vor.heapVor, heapNach, tot }), { neu: !!ab.neu, totMs: Date.now() - t1 }));
                }
                // DER HEISSE TAUSCH EINES KERNS (heiss-tausch-1): die offene Seite liest das Gesetzbuch neu (`kernTausch`, die EINE Tür des
                // Stamms) und leitet ab, was die Welt aus ihm erzeugt — danach EIN Takt der Werkbank ohne Wurf, und `bild` (das selbst
                // einschwingt) zeigt die Änderung in derselben Sitzung. Ein Tausch, der bricht,
                // nennt den Grund (das alte Buch bleibt); eine Linse, die am Wirt das alte Buch findet (`alt`), ebenso.
                // DIE SPERRE DES EINEN HALTERS (schloss1, `halterSperre`): vor jedem Griff des Akts — die Reihe ist seriell, kein zweiter
                // Griff rennt dazwischen — fällt jeder Tausch und jede Probe, die einen fremden lebenden Blob überschriebe, beim Namen; der
                // Halter hört es als Wort (Perforce: „also opened by“ steht bei beiden). `--auf <halter>` übernimmt ihn, und auch das hört er
                // DIE FRACHT IST BYTE-GLEICH (A134, `frachtBricht`): was die Tür als `traegt` bucht, ist der Text, den der Rufer schickte — oder der
                // Akt fällt SOFORT rot mit beiden Blobs, bevor ein Buch getauscht ist
                const frachtRot = (req.url === "/tausch" || req.url === "/probe") && b.texte ? WERKBANK_NAMEN.frachtBricht(b.texte, b.blobe) : [];
                if (frachtRot.length) return console.log(`[tür] ${WERKBANK_NAMEN.frachtBrichtZeile(frachtRot, PORT)}`), send({ fehler: WERKBANK_NAMEN.frachtBrichtZeile(frachtRot, PORT), fracht: frachtRot, ms: Date.now() - t0 }); // prettier-ignore
                let zugRest = [];
                let zugFiel = null;
                if ((req.url === "/tausch" || req.url === "/probe") && !b.selbsttest) {
                    const akt0 = akt || { nr: "innen", autor: rufer, was: req.url.slice(1) };
                    // EIN TAUSCH IST EIN ZUG (platz1, A63, `zugSperre`): die Sperre gilt dem ganzen Akt des Halters — lebt er, wartete der Griff
                    // in der Reihe hinter ihm (A134, `tuerWeiter`); ist er übernommen (`--auf`) oder beendet (`tot`), geht der Rest seines Zugs
                    // im selben Akt zur Linie (`zugRest`, unten). Verweigert wird hier nur noch der ganze Zug, der im Akt nicht fallen kann, das
                    // Opfer einer Verklemmung (`akt.kreis`) und der innere Akt ohne Reihe
                    const { lebend, auf, tot, Z } = zugUrteil(req.url, b, akt0.autor);
                    const zugTraeger = (L) => L.flatMap((z) => z.dateien.map((d) => ({ datei: d, autor: z.autor, blob: (lebend.find((x) => x.datei === d) || {}).blob || "" })));
                    const h = Z.verweigert.length ? zugTraeger(Z.verweigert) : [];
                    const ueber = zugTraeger(Z.faellt);
                    zugRest = Z.faellt.flatMap((z) => z.rest);
                    zugFiel = Z.faellt.length ? WERKBANK_NAMEN.zugFaelltZeile(Z.faellt, PORT) : null;
                    const wer = (L) => [...new Set(L.map((x) => x.autor))];
                    const melde = halterMelde;
                    if (h.length) {
                        const zeile = `${akt0.kreis ? `VERKLEMMUNG an :${PORT}: du wartetest auf ${Z.verweigert.map((z) => z.autor).join(", ")}, und er auf dich (Gray & Reuter 1993: der jüngste Wartende fällt) — ` : ""}${WERKBANK_NAMEN.zugSperreZeile(Z.verweigert, PORT)}`; // prettier-ignore
                        console.log(`[tür] Akt ${akt0.nr} (${akt0.autor} · ${akt0.was}) VERWEIGERT: ${zeile}`);
                        melde(wer(h), `${akt0.autor} wollte „${akt0.was}“ an :${PORT} und wurde verweigert — dein lebender Zug ${Z.verweigert.map((z) => `Akt ${z.nr} (${z.dateien.join(", ")})`).join(" · ")} bleibt; lande ihn, tausch zurück, oder ${akt0.autor} übernimmt ihn ganz mit \`--auf\``); // prettier-ignore
                        return send({ fehler: zeile, halter: h, zuege: Z.verweigert, verweigert: true });
                    }
                    if (ueber.length) {
                        console.log(`[tür] Akt ${akt0.nr} (${akt0.autor} · ${akt0.was}) ${zugFiel}${auf.length ? ` (--auf ${auf.join(",")})` : ""}${tot.length ? ` (beendet: ${tot.map((t) => t.autor).join(",")})` : ""}`); // prettier-ignore
                        melde(wer(ueber), `${akt0.autor} nahm an :${PORT} deinen ganzen Zug ${Z.faellt.map((z) => `Akt ${z.nr} (${z.dateien.join(", ")})`).join(" · ")} („${akt0.was}“) — ${zugRest.length ? `${zugRest.join(", ")} ging zur Linie, ` : ""}die Welt trägt jetzt seinen`); // prettier-ignore
                    }
                }
                // DER TAUSCH EINES WEGS DER TÜR (reise1, `tuerWegeLader`): `tuer` { datei: text } (oder `zurueck`) — der Code der Tür, nie
                // ein Buch der Welt: die Seite bleibt unberührt, die Antwort nennt die Wege, die jetzt leben
                if (req.url === "/tausch" && b.tuer) return send(tuerWege().tausche(b.tuer, { autor: akt ? akt.autor : rufer, baum: (b.aus && b.aus.baum) || null, zurueck: !!b.zurueck })); // prettier-ignore
                // der Abschied VOR der ersten Lesung (takt 12): die Spitze steht über dem, was nach dem Hergeben blieb
                if (req.url === "/tausch") tauschMess = await speicherMesser(await tauschAbschied());
                // DER EIGENE BLOB IN DER LAUFENDEN WELT (huelle 7.12., Wort des Schöpfers „wichtig für die echtzeit … eigene dateien die
                // macher in die welt und studio tauschen“): `texte` trägt den Inhalt aus dem Baum des Machers (`aus.baum`), die Welt tauscht
                // ihn heiß wie die Probe (`seitenTausch` mit Texten, bei stehendem Loop, atomar je Kopf) — und tauscht NICHT zurück: sie
                // läuft in diesem Stand weiter, bis der Macher zurücktauscht (`zurueck`: der Text am Kopf der Welt) oder landet (ein Neu-Laden
                // spielt ihn wieder ein, `geschichteSpielen`). Die Naht urteilt nach dem Tausch (`_tauschZeichnetNach` → `naht`), die Liste der Tausche trägt den Blob mit
                // `fremd` (`fremdLebt`: jede Antwort der Tür zeigt ihn), die Folge sieht ihn wie jeden Tausch (`folgeTraegt`: landet
                // derselbe Blob, tauscht sie nicht noch einmal; landet ein anderer, tauscht sie die Linie). Ein Buch, das nicht heiß
                // tauscht, bricht beim Namen — ein fremder Blob lädt die geteilte Welt nie neu. Bis hier ging ein Stand, der nicht Kopf
                // der Welt war, nur als Probe hinein (hin, Bild, zurück), und die Probe sah einen anderen Zustand als das Spiel
                // (fernost1 7.12.: die Front 4ed99136c1 hell in der Probe, schwarz im Spiel nach lande)
                if (req.url === "/tausch" && (b.texte || b.zurueck)) {
                    const t0 = Date.now();
                    const kopf = welt.kopf || gitKennung("HEAD");
                    // (platz3, A128) eine Datei, die die Welt nie trug, ist nichts (`nie`): bis hier warf der Leser der Studio-Seiten (Zeile
                    // `weltStudioSeiten` unten) an der Bühne eines Entwurfs, die eine getauschte index.html nennt, und kein Tausch ging mehr
                    const traegt = (d) => weltFassung(weltTraegt, d, welt.ladeKopf || kopf, (ref) => gitRuf("show", ref), null);
                    const amKopf = (d) => {
                        const g = gitRuf("show", `${kopf}:${d}`);
                        if (g.status !== 0) throw new Error(`${d} steht nicht am Kopf der Welt ${kopf.slice(0, 8)} — kein Rücktausch dorthin`);
                        return g.stdout;
                    };
                    const manifest0 = JSON.parse((b.texte && b.texte["cores.manifest.json"]) || traegt("cores.manifest.json"));
                    const zeileK = b.kern ? manifest0.find((c) => c.id === b.kern) : null;
                    if (b.zurueck && b.kern && !zeileK) return send({ kern: b.kern, fehler: `zurück: ${b.kern} ist kein Kern des Manifests` });
                    // DER RÜCKTAUSCH JE DATEI (werk29, `zurueckDateien`): eine Datei beim Namen nur sie, ein Kern nur die Dateien, deren letzter Tausch
                    // DEINER ist — bis hier nahm ein Kern alle seine Dateien zurück, samt fremder Blobs (Akt 2153)
                    const zd = b.zurueck ? zurueckDateien({ wort: b.datei || b.kern, zeile: b.datei ? null : zeileK, mit: Array.isArray(b.mit) ? b.mit : [], tausch: tauschSeitLaden, autor: akt.autor }) : null; // prettier-ignore
                    if (zd && zd.fehler) return send({ kern: b.kern, fehler: zd.fehler });
                    // (A134) DER RÜCKZUG IST DER GANZE ZUG (`rueckZug`): jede Datei, deren letzter Tausch hier dein fremder Blob ist, geht mit
                    const rz = zd ? WERKBANK_NAMEN.rueckZug(zd.dateien, tauschSeitLaden, akt.autor) : null;
                    if (rz && rz.mit.length) (zd.dateien = rz.dateien), console.log(`[tür] RÜCKZUG GANZ Akt ${akt.nr} (${akt.autor}): nimmt den Zug mit — ${rz.mit.join(", ")}`); // prettier-ignore
                    const liegtFeld = (grund, extra = []) => { const L = zd ? [...WERKBANK_NAMEN.rueckLiegt(tauschSeitLaden, akt.autor, zd.dateien), ...extra] : []; return L.length ? { liegt: L, liegtZeile: WERKBANK_NAMEN.rueckLiegtZeile(L, PORT, grund) } : {}; }; // prettier-ignore
                    // (A134) DER RÜCKTAUSCH ERREICHT DEN BAUM DER TÜR (`zurueckImBaum`): eine genannte Datei, die im Baum gegen HEAD schmutzig
                    // ist, geht auf HEAD (ihr WIP als Flicken unter <git-dir>/werkbank-wip/) — so löst derselbe Griff, auch über den Raum, den Halt
                    // der Folge an ungebuchter Arbeit (`folgeWip` konflikt); bis hier blieb der Baum, und die Folge hielt (OMEN 16:53, Akt 9274/9276/9294)
                    if (zd) {
                        const wipOrt = path.resolve(root, gitRuf("rev-parse", "--git-path", "werkbank-wip").stdout.trim() || ".git/werkbank-wip");
                        const bz = zurueckImBaum(zd.dateien, { git: gitRuf, ablegen: (n, t) => (fs.mkdirSync(wipOrt, { recursive: true }), fs.writeFileSync(path.join(wipOrt, n), t), path.join(wipOrt, n)), autor: akt.autor }); // prettier-ignore
                        if (bz.zurueck.length || bz.fehler.length) akt.baumZurueck = bz;
                        for (const x of bz.zurueck) console.log(`[tür] Akt ${akt.nr} (${akt.autor}) zurück im Baum der Tür: ${x.datei} auf HEAD, WIP in ${x.wip}`);
                        for (const x of bz.fehler) console.log(`[tür] Akt ${akt.nr} (${akt.autor}) zurück im Baum der Tür ROT: ${x}`);
                    }
                    // (A120) DIE DATEI OHNE KOPF ZURÜCK: eine Datei der Fracht, die der Kopf nicht trägt, fällt aus der Fracht — kein Griff der
                    // Seite, kein Rücktausch an den Kopf (ein Modul der Seite bleibt in seiner letzten Fassung, bis ein Leser es neu ruft)
                    // (platz3, A128) dasselbe für das heiß getauschte Modul ohne Kopf (die neue Bühne vor ihrer Landung): `amKopf` warf an ihm
                    const dienLos = zd ? zd.dateien.filter((d) => (kaltFracht.has(d) || weltTraegt.has(d)) && !gitKennung(`${kopf}:${d}`)) : []; // prettier-ignore
                    for (const d of dienLos) kaltFracht.delete(d), weltTraegt.delete(d), tauschSeitLaden.push({ nr: akt.nr, autor: akt.autor, datei: d, seit: Date.now(), kopf, blob: null, amKopf: null }); // prettier-ignore
                    if (zd && dienLos.length) zd.dateien = zd.dateien.filter((d) => !dienLos.includes(d));
                    if (zd && dienLos.length && !zd.dateien.length) return send({ zug: [], takte: 0, zurueck: true, bauten: dienLos.map((d) => ({ datei: d, blob: null, fremd: false })), naht: [], schritte: [], stehtMs: Date.now() - t0 }); // prettier-ignore
                    const texte0 = b.zurueck ? Object.fromEntries(zd.dateien.map((d) => [d, amKopf(d)])) : b.texte;
                    // der Rest eines gefallenen fremden Zugs (`zugSperre`) geht im SELBEN Akt zur Linie — nie bleibt er halb stehen
                    const texte = zugRest.length ? { ...texte0, ...Object.fromEntries(zugRest.filter((d) => texte0[d] === undefined).map((d) => [d, amKopf(d)])) } : texte0; // prettier-ignore
                    const manifest = b.zurueck ? manifest0 : JSON.parse(texte["cores.manifest.json"] || traegt("cores.manifest.json"));
                    const nahtT = traegt(TAUSCH_NAHT);
                    const KU = zugKaltUrteil({ dateien: Object.keys(texte), texte, manifest, naht: kaltBuecher(null, nahtT), seite: weltStudioSeiten(traegt("index.html"), (d) => (texte[d] !== undefined ? texte[d] : traegt(d))), teil: seitenTeile(null, nahtT) }); // prettier-ignore
                    const args = tauschArgs(texte, manifest);
                    if (!args.length) return send({ fehler: "tausch --aus: keine Datei im Akt", ms: Date.now() - t0 });
                    const hinText = (x) => Object.fromEntries(x.dateien.map((d) => [d, texte[d] !== undefined ? texte[d] : traegt(d)]));
                    // (platz3, A128) DER STAND DAVOR EINER NEUEN DATEI IST NICHTS (`weltFassung` mit `nie`): die Bühne eines neuen Entwurfs trug die
                    // Welt nie — ihr Vorher ist null (`von: null` in den Bauten, der kalte Stand davor lässt sie aus), sie tauscht als Modul
                    // der Seite heiß (`_seitenModulTausch` legt sie ins Register) oder lädt mit dem Wort des Rufers kalt aus der Fracht
                    const vorher = (d) => weltFassung(weltTraegt, d, welt.ladeKopf || kopf, (ref) => gitRuf("show", ref), null);
                    const vorText = Object.fromEntries(args.map((x) => [x.kern || x.datei, Object.fromEntries(x.dateien.map((d) => [d, vorher(d)]))])); // prettier-ignore
                    // fällt der Zug, geht ein Modul der Seite, das die Welt nie trug, nicht zurück: die Bücher, die es nennen, stehen wieder
                    // auf ihrem Text davor, es bleibt ohne Leser im Register (A120) — sonst hieße es ein gebrochener Rücktausch und lüde kalt
                    const mitVorher = (x) => !(x.datei && (vorText[x.datei] || {})[x.datei] === null && /^export\s/m.test(String(texte[x.datei] || ""))); // prettier-ignore
                    const schritte = [];
                    akt.schritte = schritte; // der Wurf am äußeren Fänger nennt, bis zu welchem Glied der Zug kam
                    let ab = Date.now();
                    const schritt = (n) => (schritte.push([n, Date.now() - ab, lauf.wache ? wache.stueck(lauf.wache) : null]), (ab = Date.now())); // prettier-ignore
                    // 1. ATOMAR (`tauschLuecke`): ein Glied, das der Tausch nimmt und ein Buch der Welt noch ruft — der Tausch läuft nicht
                    const luecke = tauschLuecke(Object.assign({}, ...args.map(hinText)));
                    schritt("atomar");
                    if (luecke.length) return send({ kern: args.map((x) => x.kern || x.datei).join(" + "), fehler: lueckeText(luecke), luecke, schritte, ms: Date.now() - t0 }); // prettier-ignore
                    // KALT (werk29, `kaltTauschen`): das Buch ist die Naht des Tauschs (der Rufer sagt es, `kaltBuecher`), die Seite sagt
                    // `neuLaden`, oder sie lud sich in diesem Akt selbst — dann lädt die Welt EINMAL mit genau den Texten des Akts
                    // (ankunft2, A23 Lauf 2) DAS URTEIL VOR DEM ERSTEN GRIFF (`zugKaltUrteil`, dieselbe Funktion wie der Rufer): eine Studio-Seite, die
                    // die Welt nicht lädt, fällt beim Namen; ein kalter Zug ohne das Wort des Rufers (`kaltWort`, `--kalt`) tauscht nichts — beides,
                    // bevor der Loop ruht
                    schritt("kalt-urteil");
                    if (KU.fremd.length) return send({ kern: args.map((x) => x.kern || x.datei).join(" + "), fehler: `FREMD IM ZUG DER WELT: ${zugKaltText(KU.fremd)} — die Tür tauschte nichts`, schritte, ms: Date.now() - t0 }); // prettier-ignore
                    let kalt = (typeof b.kalt === "string" && b.kalt) || (KU.kalt.length ? zugKaltText(KU.kalt) : null);
                    // der Weg ZURÜCK zur Linie braucht kein Wort (die Linie ist der stabile Stand; Treppe, Tür und Schwarz-Heilung gehen ihn auch)
                    if (kalt && !b.kaltWort && !b.zurueck && akt.autor !== "folge") {
                        console.log(`[tür] Akt ${akt.nr} (${akt.autor} · ${akt.was}) KALT OHNE WORT verweigert: ${String(kalt).slice(0, 300)}`);
                        return send({ kern: args.map((x) => x.kern || x.datei).join(" + "), fehler: `KALT OHNE WORT: ${kalt} — die Tür tauschte nichts, die Welt lädt nicht; das Wort, das sie lädt: \`--kalt\``, kaltOhneWort: true, schritte, ms: Date.now() - t0 }); // prettier-ignore
                    }
                    const wv = await tauschWacheVor({ nr: akt && akt.nr, autor: akt && akt.autor, was: args.map((x) => x.kern || x.datei).join(" + "), zurueck: !!b.zurueck }); // prettier-ignore;
                    const lebt = await page.evaluate(() => (__loop(), !!window.__weltLebt));
                    const zug = [];
                    const getauscht = [];
                    // DER ZUG AUS KERN UND BUCH IST EIN AKT (zug1, `zugOrdnung`): die Kerne zuerst, an der Pflicht prüft die Tür, dass jeder
                    // Kern steht und kein Halter am Wirt das alte Buch trägt, dann die Bücher, danach EIN Takt und die Wache. Jeder Griff
                    // liest die Texte des GANZEN Zugs (`zugText`): die Pflicht des Kerns (`_pflichtLeser`) fragt die Leser im Stand nach
                    // dem Zug — bis hier las sie das alte Buch vom Server und verweigerte einen Schlüssel, den das neue Buch nicht mehr liest.
                    // Fällt ein Glied (Wurf, Pflicht, erster Takt), tauscht derselbe Akt ALLE getauschten zurück (0 von N) — bis hier lud
                    // ein Wurf mitten im Zug die geteilte Welt kalt mit den Texten des halben Zugs; kalt lädt sie nur, wenn die Seite es
                    // verlangt (`neuLaden`, die Naht, Bindungen auf oberster Ebene) oder der Rücktausch selbst bricht
                    // (ankunft2, A23) `--zurueck` geht die Reihe rückwärts: Bücher, Kerne gegen ihr Lesen, Naht, Hülle — ohne Pflicht
                    const ordnung = zugOrdnung(args, manifest, { stand: umzugStand((d) => texte[d], traegt), zurueck: !!b.zurueck });
                    const zugText = Object.assign({}, ...args.map(hinText));
                    let faellt = null;
                    try {
                        if (!kalt) await zugAuf();
                        for (const [i, x] of (kalt ? [] : ordnung.reihe).entries()) {
                            if (i === ordnung.pflicht && ordnung.kerne.length && ordnung.buecher.length) {
                                const halter = zug.filter((z) => ordnung.kerne.some((k) => (k.kern || k.datei) === z.kern) && z.alt.length);
                                schritt("pflicht");
                                if (halter.length) {
                                    faellt = `PFLICHT: ${halter.map((z) => `${z.kern} — am Wirt hält das alte Buch: ${z.alt.slice(0, 3).join(", ")}`).join(" · ")} — die Bücher folgen nicht`; // prettier-ignore
                                    break;
                                }
                            }
                            const o = await wache.rennen(lauf.wache, seitenTausch(x, zugText)).catch((e) => ({ fehler: fehlerText(e).split("\n")[0] }));
                            await selbstAbwarten(akt, o.fehler);
                            schritt(`tausch ${x.kern || x.datei}`);
                            // (ankunft2, A23 Lauf 2) sagt die Seite erst im Akt „neu laden“ und der Rufer sagte kein `--kalt`, fällt der Zug ganz —
                            // samt dem Buch, das nein sagte (es setzte seinen Namensraum vielleicht schon, tuer4) — statt die geteilte Welt zu laden
                            if (kaltImAkt({ neuLaden: o.ok && o.ok.neuLaden, selbst: !!akt.selbstGeladen, wort: !!b.kaltWort, zurueck: !!b.zurueck, autor: akt.autor }) === "faellt") { // prettier-ignore
                                getauscht.push(x);
                                faellt = `${x.kern || x.datei} verlangt kalt (${String(o.ok.neuLaden).slice(0, 160)}) — ohne das Wort des Rufers (\`--kalt\`) lädt die Tür die Welt nicht`; // prettier-ignore
                                break;
                            }
                            if (akt.selbstGeladen || (o.ok && o.ok.neuLaden)) {
                                kalt = akt.selbstGeladen ? `${x.kern || x.datei}: die Seite lud sich im Tausch selbst (${String(akt.selbstGeladen).slice(0, 300)})` : `${x.kern || x.datei}: ${o.ok.neuLaden}`; // prettier-ignore
                                break;
                            }
                            if (o.fehler) {
                                if (WERKBANK_NAMEN.tauschNahm(o)) getauscht.push(x); // (A134) warf es nach dem Namensraum, geht es mit zurück
                                faellt = `${x.kern || x.datei}: der heiße Weg warf — ${String(o.fehler).slice(0, 300)}`;
                                break;
                            }
                            getauscht.push(x);
                            zug.push({ kern: x.kern || x.datei, ms: o.ok.ms, alt: o.ok.alt || [], ...(o.ok.wartet ? { wartet: o.ok.wartet } : {}), ...(o.ok.amOrt ? { amOrt: o.ok.amOrt } : {}), ...(o.ok.abgeleitet ? { abgeleitet: o.ok.abgeleitet } : {}) }); // prettier-ignore
                        }
                        // (A134) jedes Glied steht: erst jetzt lesen die Leser den ganzen Zug; wirft einer, fällt der Zug wie ein Glied
                        if (!kalt && !faellt) {
                            const z = await zugZu();
                            schritt(`leser des zugs${z && z.glieder ? ` (${z.glieder})` : ""}`);
                            if (z && z.fehler) faellt = `die Leser des Zugs: ${String(z.fehler).slice(0, 300)}`;
                            else if (z && z.leser && z.leser.length) zug.forEach((e) => { const l = z.leser.find((s) => s.startsWith(`KERN-TAUSCH ${e.kern}`) || s.startsWith(`STAMM-TAUSCH ${e.kern}`)); if (l) e.abgeleitet = [l]; }); // prettier-ignore
                        }
                        const t = kalt || faellt ? null : await page.evaluate(async () => ((window.__werkWurf = null), await __werkTakt(), window.__werkWurf)).catch((e) => fehlerText(e).split("\n")[0]); // prettier-ignore
                        await selbstAbwarten(akt, t);
                        if (!kalt && !faellt) schritt("takt");
                        // lud die Seite sich unter dem ersten Takt selbst, ist nichts zurückzutauschen (das Dokument ist neu) — der kalte Weg
                        if (t && akt.selbstGeladen) kalt = `der erste Takt nach dem Zug: die Seite lud sich selbst (${String(akt.selbstGeladen).slice(0, 300)})`; // prettier-ignore
                        else if (t) faellt = `der erste Takt nach dem Zug warf — ${String(t).slice(0, 200)}`;
                        if (faellt && !b.zurueck) {
                            const rf = await tauschZurueck(getauscht.filter(mitVorher), vorText);
                            schritt("zurück (Zug)");
                            // bricht der Rücktausch, lädt die Welt EINMAL mit dem Stand davor — nie bleibt ein halber Zug stehen
                            if (rf.length) kalt = `${faellt} · der Rücktausch brach: ${rf.join(" · ").slice(0, 200)}`;
                        } else if (faellt && WERKBANK_NAMEN.rueckFaellt({ kaltGeht: !ECHT }) === "kalt") kalt = faellt; // der Weg zurück zur Linie geht kalt, wenn er heiß fällt (tuer4: die Linie bleibt)
                        else if (faellt) {
                            // (A134) die Fracht reist an dieser Tür nicht (--echt): derselbe Akt stellt das Zurückgenommene wieder vor — der Zug steht ganz
                            const rf = await tauschZurueck(getauscht.filter(mitVorher), vorText);
                            schritt("vor (Rückzug)");
                            if (rf.length) faellt = `${faellt} · der Vortausch brach: ${rf.join(" · ").slice(0, 200)}`;
                        }
                    } finally {
                        if (lebt && !kalt) await page.evaluate(() => __loop(true)).catch(() => {});
                    }
                    if (faellt && !kalt) {
                        await tauschMess.nach();
                        console.log(`[tür] ZUG FÄLLT GANZ Akt ${akt.nr} (${akt.autor} · ${ordnung.reihe.map((x) => x.kern || x.datei).join(" → ")}): ${faellt} — ${getauscht.length} von ${ordnung.reihe.length} zurück`); // prettier-ignore
                        return send({ kern: ordnung.reihe.map((x) => x.kern || x.datei).join(" + "), fehler: `ZUG FÄLLT GANZ: ${faellt} — derselbe Akt tauschte ${getauscht.length} von ${ordnung.reihe.length} Griffen zurück auf den Stand davor (Reihe ${ordnung.reihe.map((x) => x.kern || x.datei).join(" → ")})`, zurueckGenommen: getauscht.length > 0, zug, schritte, ms: Date.now() - t0, ...(b.zurueck ? liegtFeld(faellt) : {}) }); // prettier-ignore
                    }
                    if (kalt && faellt && !b.zurueck) {
                        // der Stand davor, kalt: die Texte, die die Welt vor dem Zug trug
                        const vor =Object.fromEntries(Object.values(vorText).flatMap((v) => Object.entries(v)).filter(([, t]) => typeof t === "string"));
                        const o = await kaltTauschen({ texte: vor, akt, aus: null, grund: kalt, zurueck: true, t0, schritte });
                        await tauschMess.nach();
                        return send(Object.assign(o, { fehler: `ZUG FÄLLT GANZ, kalt auf den Stand davor: ${kalt}` }));
                    }
                    if (kalt) {
                        // DER NERV DES KALTEN WEGS (`kaltOhneWortNerv`): eine Ladung ohne Wort, ohne gefallenen Zug, ohne Selbst-Laden — der Bruch beim Namen
                        const nerv = kaltOhneWortNerv({ kalt, wort: !!b.kaltWort, faellt, selbst: !!akt.selbstGeladen, zurueck: !!b.zurueck, autor: akt.autor }); // prettier-ignore
                        if (nerv) tod(`Akt ${akt.nr} ${nerv}`);
                        const o = await kaltTauschen({ texte, akt, aus: (b.aus && b.aus.baum) || null, grund: kalt, zurueck: !!b.zurueck, t0, schritte }); // prettier-ignore
                        await tauschMess.nach();
                        if (b.zurueck && o.fehler) Object.assign(o, liegtFeld(o.fehler, Object.entries(o.seite || {}).filter(([d, s]) => s && (o.bauten || []).some((x) => x.datei === d && x.blob !== s)).map(([d, s]) => ({ datei: d, blob: String(s).slice(0, 8) })))); // prettier-ignore
                        return send(o);
                    }
                    // 2. DIE WACHE NACH DEM TAUSCH (`tauschPruefen`: die Naht je Buch, ein Wurf, die schwarze Mitte, die Bildzeit am Band) —
                    // fällt sie, tauscht DIESER Akt zurück, und die Liste der Tausche trägt ihn nie
                    const { w, grund } = await tauschPruefen(wv, args.length, zug.some((x) => x.amOrt));
                    const naht = w.naht || (w.ruht ? [{ urteil: "ohne Bild", grund: w.ungelesen || "der Loop ruht" }] : []);
                    const bild = { vorMs: wv.bildMs, nachMs: w.bildMs, bilder: w.bilder, ...(w.ableitung ? { ableitung: w.ableitung } : {}), ...(w.nerv ? { nerv: w.nerv } : {}) };
                    schritt("wache");
                    // DER WEG ZUR LINIE WIRD NIE ZURÜCKGENOMMEN (tuer4; ferne1 8.12. Akt 2881: sein `tausch --zurueck` auf die Linie fiel am
                    // Band der Bildzeit 25 → 215,6 ms — dieselbe Zahl wie in 2844, 2845, 2846 —, die Wache tauschte ihn zurück auf seinen
                    // fremden Stand, und der rote Diagnose-Horizont stand weiter in der Meister-Welt, bis ein zweiter Ruf durchging): die
                    // Linie ist der letzte stabile Stand; was die Wache an ihr misst, ist ihr Rot, nie ein Grund, den fremden Blob zu halten
                    if (grund && b.zurueck) console.log(`[tür] DIE LINIE BLEIBT Akt ${akt.nr} (${akt.autor} · ${args.map((x) => x.kern || x.datei).join(" + ")} --zurueck): die Wache nannte „${String(grund).slice(0, 200)}“ — das Rot der Linie, kein Rückzug auf den fremden Stand`); // prettier-ignore
                    if (tauschRueckzug(grund, !!b.zurueck)) {
                        const rf = await tauschZurueck(getauscht.filter(mitVorher), vorText);
                        schritt("zurück (Wache)");
                        await tauschMess.nach();
                        console.log(`[tür] SELBST-RÜCKZUG Akt ${akt.nr} (${akt.autor} · ${args.map((x) => x.kern || x.datei).join(" + ")}): ${grund}${rf.length ? ` · der Rücktausch brach: ${rf.join(" · ")}` : ""}`); // prettier-ignore
                        return send({ kern: args.map((x) => x.kern || x.datei).join(" + "), fehler: `SELBST-RÜCKZUG: ${grund} — derselbe Akt tauschte zurück auf den Stand davor${rf.length ? ` (der Rücktausch brach: ${rf.join(" · ")})` : ""}`, zurueckGenommen: true, zug, naht, bild, schritte, ms: Date.now() - t0 }); // prettier-ignore
                    }
                    // DIE LISTE DER TAUSCHE trägt jeden Text mit seinem Blob; `fremd`, wo er nicht der Kopf der Welt ist (ein Rücktausch nie)
                    const bauten = [];
                    for (const x of args)
                        for (const [d, txt] of Object.entries(hinText(x))) {
                            weltTraegt.set(d, txt);
                            const blob = gitBlob(d, txt);
                            const kopfBlob = gitKennung(`${kopf}:${d}`);
                            const fremd = !b.zurueck && blob !== kopfBlob;
                            tauschSeitLaden.push({ nr: akt.nr, autor: akt.autor, datei: d, seit: Date.now(), kopf, blob, amKopf: kopfBlob, wurfVor: wv && Number.isFinite(wv.loop) ? wv.loop : null, ...(fremd ? { fremd: { baum: (b.aus && b.aus.baum) || null } } : {}) }); // prettier-ignore
                            // `von` (tuer3): der Blob, den die Welt VOR diesem Tausch trug — heiß gilt nur gegen ihn; `lande` verlangt ihn gleich der Linie
                            const vt = (vorText[x.kern || x.datei] || {})[d];
                            bauten.push({ datei: d, blob, fremd, von: vt == null ? null : gitBlob(d, vt) });
                            // der heiße Tausch einer Datei der kalten Fracht löst sie (die Seite trägt jetzt diesen Text; ein Laden spielt ihn als Geschichte)
                            if (texte[d] !== undefined && kaltFracht.delete(d)) console.log(`[tür] KALTE FRACHT FÄLLT: ${d} — heiß getauscht in Akt ${akt.nr} (${akt.autor})`); // prettier-ignore
                        }
                    await tauschMess.nach();
                    // DER NERV DES HALBEN FREMDEN ZUGS (A63, `zugHalbLebtNerv`): still, solange jeder fremde Zug ganz lebt oder ganz fiel
                    const zugNerv = WERKBANK_NAMEN.zugHalbLebtNerv(tauschSeitLaden);
                    if (zugNerv) {
                        console.log(`[tür] ${zugNerv}`);
                        await page.evaluate((t) => r._bruchMelden(t), zugNerv).catch(() => {});
                    }
                    return send({ zug, takte: 1, aus: (b.aus && b.aus.baum) || null, zurueck: !!b.zurueck, bauten, naht, bild, schritte, stehtMs: Date.now() - t0, ...(zugFiel ? { zugFiel } : {}), ...(zugNerv ? { zugNerv } : {}) }); // prettier-ignore
                }
                // DER ZUG DER FOLGE UND DAS EINZELNE BUCH SIND EINE TRANSAKTION (werk23, Teile 1 und 2; bis hier fielen beide halb: ein
                // Fehler im dritten Buch eines Zugs ließ die ersten zwei getauscht, ein werfender erster Takt ließ den Zug stehen)
                // DER ZUG TAUSCHT ATOMAR (Koordinator 4.12. 18:10: der Kopf von tag berührte dirigent-takt.js UND
                // siedlung-bewohner.js; die Folge tauschte das erste Buch, der erste Takt lief, das zweite fehlte — „this._bewohnerOffen
                // is not a function“, Neu-Laden; ebenso dirigent-ankunft): alle Bücher eines Kopfs (`zug`: je { kern } oder { datei })
                // tauschen bei stehendem Loop (die lebende Welt tickt sonst in jedem `await` des Tauschs), DANN der erste Takt.
                // Band: webpack HMR — ein Update wendet alle geänderten Module eines Hashs an, bevor ein Handler läuft. Ein Buch des
                // Stamms (`datei`, heiss-tausch-2) tauscht durch `stammTausch`, der Faden des Gesetzes durch `fadenTausch`, ein Kern
                // durch `kernTausch`
                if (req.url === "/tausch") {
                    const t0 = Date.now();
                    const einzeln = !Array.isArray(b.zug);
                    const name = (x) => x.kern || x.datei;
                    // die Reihe des Zugs ist die des Lesens (`zugReihe`), wie auch immer der Rufer sie reichte — und ein Glied, das von einem
                    // Buch ins andere zieht, verlässt den Geber, bevor der Nehmer es nimmt (`umzugReihe`, die Texte aus dem Stand davor)
                    const vs = tauschVorStand(einzeln ? [b] : b.zug);
                    const ordnung = einzeln ? { reihe: [b], pflicht: 1, kerne: [], buecher: [] } : zugOrdnung(b.zug, jsonLesen("cores.manifest.json"), { stand: (d) => ({ alt: (vs.vorText[d] || {})[d] ?? null, neu: vs.neu[d] ?? null }) }); // prettier-ignore
                    const reihe = ordnung.reihe;
                    const luecke = tauschLuecke(vs.neu);
                    if (luecke.length) return send({ kern: reihe.map(name).join(" + "), fehler: lueckeText(luecke), luecke, zug: [], ms: Date.now() - t0 }); // prettier-ignore
                    const wv = await tauschWacheVor({ nr: akt && akt.nr, autor: akt && akt.autor, was: reihe.map(name).join(" + "), zurueck: !!b.zurueck }); // prettier-ignore;
                    const lebt = await page.evaluate(() => (__loop(), !!window.__weltLebt));
                    const zug = [];
                    const griffDateien = [];
                    const getauscht = [];
                    let fehler = null;
                    let letzt = null;
                    try {
                        await zugAuf();
                        for (const [i, x] of reihe.entries()) {
                            // DIE PFLICHT ZWISCHEN KERN UND BUCH (zug1, `zugOrdnung`): hält am Wirt noch das alte Buch eines Kerns, folgen
                            // seine Leser nicht — der ganze Zug fällt zurück
                            if (i === ordnung.pflicht && ordnung.kerne.length && ordnung.buecher.length) {
                                const halter = zug.filter((z) => ordnung.kerne.some((k) => k.kern === z.kern) && z.alt.length);
                                if (halter.length) {
                                    fehler = `PFLICHT: ${halter.map((z) => `${z.kern} — am Wirt hält das alte Buch: ${z.alt.slice(0, 3).join(", ")}`).join(" · ")} — die Bücher folgen nicht`; // prettier-ignore
                                    break;
                                }
                            }
                            // (platz48, A245; Meister 17.12. 14:29 Kopf e8a6e00a: der Zug gelaende + wasser-zellen.js + voxel-worker.js lief
                            // ganz, Kern zuerst, und doch warf „GK.wasserEcke is not a function“ 17-mal) DER ZUG TRÄGT DEN TEXT DES BAUMS: ohne
                            // Texte holte die Seite jedes Buch vom Server, und der liefert seit A134 jedem Abruf, was die Welt TRÄGT
                            // (`weltTraegt`) — beim nächsten Kopf also den Text des vorigen; der Kern kam alt an, seine Leser neu. Jetzt
                            // reicht der Zug die Texte des Baums (`vs.neu`, dieselben, an denen `tauschLuecke` misst): `tauschVorAn` legt sie
                            // vor dem Abruf in die EINE Quelle des Rands (Faden, Worker, `?v=`-Import holen sie), und `tauschTraegtNicht`
                            // beweist je Glied, dass die Seite sie trägt. Band: webpack HMR (ein Update liefert jedem Abruf das neue Modul)
                            const o = await seitenTausch(x, vs.neu);
                            if (o.fehler) {
                                if (WERKBANK_NAMEN.tauschNahm(o)) getauscht.push(x); // (A134) warf es nach dem Namensraum, geht es mit zurück
                                fehler = einzeln ? o.fehler : `${name(x)}: ${o.fehler}`;
                                break;
                            }
                            // ein Buch, das die Sitzung nicht tauscht (`KERN_TAUSCH[id].neuLaden`), sagt es laut — die Werkbank lädt die Seite
                            // neu, die Antwort trägt den Grund und die Zeit (nie ein stiller Rückfall)
                            // (ankunft2, A23 Lauf 2) nur die Folge (die Linie) oder ein Rufer mit `--kalt` lädt so; sonst fällt der Zug ganz
                            if (kaltImAkt({ neuLaden: o.ok.neuLaden, wort: !!b.kaltWort, autor: (akt && akt.autor) || "" }) === "faellt") {
                                getauscht.push(x);
                                fehler = `${name(x)} verlangt kalt (${String(o.ok.neuLaden).slice(0, 160)}) — ohne das Wort des Rufers (\`--kalt\`) lädt die Tür die Welt nicht`; // prettier-ignore
                                break;
                            }
                            if (o.ok.neuLaden) {
                                const nerv = kaltOhneWortNerv({ kalt: o.ok.neuLaden, wort: !!b.kaltWort, autor: (akt && akt.autor) || "" });
                                if (nerv) tod(`Akt ${(akt && akt.nr) || "?"} ${nerv}`);
                                console.log(`[tür] LÄDT NEU: ${name(x)} — ${o.ok.neuLaden}`); // der Grund vor dem Laden (fluss 21)
                                await lade({ klasse: "kalt: Buch ohne heißen Weg", text: `${name(x)} — ${o.ok.neuLaden}`, autor: akt && akt.autor });
                                await loopAus();
                                return send(Object.assign(o.ok, einzeln ? {} : { kern: name(x), zug }, { neuGeladen: true, stehtMs: Date.now() - t0, ankunft: await ankunftLesen() })); // prettier-ignore
                            }
                            getauscht.push(x);
                            letzt = o.ok;
                            griffDateien.push(...(await tauschMerken(akt, x.datei ? [o.ok.datei || x.datei, ...(o.ok.mit || [])] : o.ok.dateien || [])));
                            // je Faden „fährt neu“ (fluss 23: die Fäden bestätigen ihren Tausch; wer alt fährt, steht in `alt`)
                            zug.push({ kern: name(x), ms: o.ok.ms, alt: o.ok.alt || [], ...(o.ok.wartet ? { wartet: o.ok.wartet } : {}), ...(o.ok.fahrtNeu ? { fahrtNeu: o.ok.fahrtNeu } : {}), ...(o.ok.amOrt ? { amOrt: o.ok.amOrt } : {}), ...(o.ok.abgeleitet ? { abgeleitet: o.ok.abgeleitet } : {}), ...(o.ok.fassung ? { fassung: o.ok.fassung } : {}) }); // prettier-ignore
                        }
                        // NACH DEM TAUSCH STEHT DIE WELT, WENN DAS BUCH GELADEN IST UND DER NÄCHSTE TAKT OHNE WURF LIEF (koordinator 4.12.,
                        // gemessen von „form“: ein Türhalt von 390 s lag nicht im Tausch, er lag in `__weltStehtNach`). Das Einschwingen
                        // gehört dem, der danach misst (`bild`, die Stimme der Folge) — nie der Tür des Tauschs
                        // (A134) jedes Glied steht: erst jetzt lesen die Leser den ganzen Zug; wirft einer, fällt der Zug wie ein Glied
                        const zl = fehler ? null : await zugZu();
                        if (zl && zl.fehler) fehler = `die Leser des Zugs: ${String(zl.fehler).slice(0, 300)}`;
                        else if (zl && zl.leser && zl.leser.length) zug.forEach((e) => { const l = zl.leser.find((s) => s.startsWith(`KERN-TAUSCH ${e.kern}`) || s.startsWith(`STAMM-TAUSCH ${e.kern}`)); if (l) e.abgeleitet = [l]; }); // prettier-ignore
                        if (zl && zl.leser && zl.leser.length && letzt && einzeln) letzt.abgeleitet = zl.leser;
                        if (!fehler) {
                            const t = await page.evaluate(async () => ((window.__werkWurf = null), await __werkTakt(), window.__werkWurf));
                            if (t) fehler = einzeln ? `der erste Takt nach dem Tausch warf: ${t}` : `der erste Takt nach dem Zug (${zug.length} Bücher) warf: ${t}`; // prettier-ignore
                        }
                        if (fehler && !getauscht.length) await zugZu();
                    } finally {
                        if (lebt) await page.evaluate(() => __loop(true)).catch(() => {});
                    }
                    const pr = fehler ? null : await tauschPruefen(wv, getauscht.length, zug.some((x) => x.amOrt));
                    const grund = fehler || (pr && pr.grund ? `SELBST-RÜCKZUG: ${pr.grund}` : null);
                    const naht = pr ? pr.w.naht || [] : [];
                    const bild = pr ? { vorMs: wv.bildMs, nachMs: pr.w.bildMs, bilder: pr.w.bilder, ...(pr.w.ableitung ? { ableitung: pr.w.ableitung } : {}), ...(pr.w.nerv ? { nerv: pr.w.nerv } : {}) } : null;
                    if (grund) {
                        // ATOMAR JE KOPF: die schon getauschten zurück auf den Stand davor, die Liste der Tausche und die Texte der Welt mit
                        const rf = getauscht.length ? await tauschZurueck(getauscht, vs.vorText) : [];
                        tauschStandZurueck(vs);
                        await tauschMess.nach();
                        const z = `${grund} — derselbe Akt tauschte ${getauscht.length} von ${reihe.length} Büchern zurück auf den Stand davor${rf.length ? ` (der Rücktausch brach: ${rf.join(" · ")})` : ""}`; // prettier-ignore
                        if (pr) console.log(`[tür] SELBST-RÜCKZUG Akt ${akt.nr} (${akt.autor} · ${reihe.map(name).join(" + ")}): ${z}`);
                        return send({ kern: reihe.map(name).join(" + "), fehler: z, zurueckGenommen: getauscht.length > 0, zug, naht, bild, ms: Date.now() - t0 }); // prettier-ignore
                    }
                    await tauschMess.nach();
                    const griff = griffZeilen(tauschBild(griffDateien), griffDateien, akt.autor);
                    return send(einzeln ? Object.assign(letzt, { takte: 1, naht, bild, stehtMs: Date.now() - t0, griff }) : { zug, takte: 1, naht, bild, stehtMs: Date.now() - t0, griff }); // prettier-ignore
                }
                // DIE PROBE (koordinator 4.12., Wort des Schöpfers „keine warteschlangen, wir dürfen nicht träge werden“): der Macher
                // bringt den INHALT seiner Dateien aus dem eigenen Baum (`texte`), die Welt tauscht ihn heiß, fährt den inneren Akt
                // (`innen`: eval · bild · schirm, oder keiner — dann nur die Stimme), und tauscht im `finally` den Stand ihres Kopfs zurück
                // (`git show <welt.kopf>:<datei>`) — wirft der Akt, läuft die Frist ab oder stirbt der Rufer, die Welt steht wieder am Kopf.
                // Der Baum der Welt wird nie beschrieben. Alles in EINEM Türhalt unter TUER_HALT_MS; ein Buch, das nicht heiß tauscht, bricht
                // die Probe vor jedem Griff. Bis hier: fünf Schritte des Machers (cp · tausch · Akt · checkout · tausch) und WIP im Baum der Welt
                if (req.url === "/probe") {
                    const t0 = Date.now();
                    const texte = b.texte || {};
                    const kopf = welt.kopf || gitKennung("HEAD");
                    // der Stand, den die Welt JETZT trägt (`weltTraegt`, sonst die Fassung ihres Ladens) — dorthin tauscht die Probe zurück
                    const traegt = (d) => weltFassung(weltTraegt, d, welt.ladeKopf || kopf, (ref) => gitRuf("show", ref), null); // (platz3, A128) nie getragen: nichts
                    const manifest = JSON.parse(texte["cores.manifest.json"] || traegt("cores.manifest.json"));
                    const args = tauschArgs(texte, manifest);
                    // der Text der Probe je Tausch: die Dateien des Rufers, das Übrige des Kerns vom Kopf der Welt
                    const hinText = (x) => Object.fromEntries(x.dateien.map((d) => [d, texte[d] !== undefined ? texte[d] : traegt(d)]));
                    const rueckText = (x) => Object.fromEntries(x.dateien.map((d) => [d, traegt(d)]));
                    // DIE PROBE MISST VON DER LINIE (platz6 A117, `probeQuer`): `von` und die Linie aus EINER Rechnung, hier vor dem ersten
                    // Griff — trägt die Welt ein Buch der Probe anders als den Kopf ihrer Linie, nimmt die Probe nichts und nennt es
                    const vonBlob = (d) => { try { return gitBlob(d, traegt(d)); } catch { return null; } }; // prettier-ignore
                    // (platz5 A134, Fund 22c7737cb2) die Linie nennt der Rufer aus der Quelle der Landung (`probeLinie`), nie `welt.kopf`
                    const linie = WERKBANK_NAMEN.probeLinie(b.linie, Object.keys(texte));
                    if (linie.fehler) return send({ fehler: linie.fehler, ms: Date.now() - t0 });
                    const quer = WERKBANK_NAMEN.probeQuer(Object.fromEntries(Object.keys(texte).map((d) => [d, vonBlob(d)])), linie.blobs); // prettier-ignore
                    if (quer.length) return send({ fehler: `PROBE QUER ZUR LINIE: die Welt trägt ${quer.map((q) => `${q.d} ${String(q.von).slice(0, 8)}`).join(", ")}, die Linie ${linie.kopf.slice(0, 8)} ${quer.map((q) => q.linie.slice(0, 8)).join(", ")} — die Probe nahm nichts`, quer, kopf: linie.kopf, ms: Date.now() - t0 }); // prettier-ignore
                    // (platz8 A134, Koordinator 15.12. 08:37, Stoß 0a5725f455: die Probe von gelaende-core.js allein trug einen Kern ohne
                    // `lavaStrom`, der Stamm der Welt rief ihn — 1 724 Würfe, die OMEN lud neu) DIE PROBE IST EIN ZUG WIE DER TAUSCH: dieselbe
                    // Glied-Prüfung (`tauschLuecke`) über den Stand, der nach dem Hin in der Welt lebt, VOR dem ersten Griff, mit Datei:Zeile
                    const luecke = tauschLuecke(Object.assign({}, ...args.map(hinText)));
                    if (luecke.length) return send({ kern: args.map((x) => x.kern || x.datei).join(" + "), fehler: lueckeText(luecke), luecke, ms: Date.now() - t0 }); // prettier-ignore
                    // (platz8 A134) die Frist des inneren Akts gilt ab SEINEM Anfang (`akt.innenAb`, `aktRestMs`); die Schritte davor tragen je ihre
                    // eigene Bedingung — die Wache, die Quittung (QUITT_FRIST_MS), den fallenden Boden (`bodenWeiter`)
                    const frist = Math.max(5000, TUER_HALT_MS - 5000 - Number(b.rueckMs || 0));
                    // DIE WELT STEHT NUR IM ZUG (Hülle 21; Akt 1050, 7.12.: die Probe von fachwerk mit Bild hielt die Tür 83,7 s, die Welt
                    // stand 64 s am Stück — Fernosts Probe 1051 ohne fachwerk 66,9 s Tür bei 6,3 s Haupt-Faden; ein Folge-Tausch desselben
                    // Buchs 4–5 s): bis hier ruhte der Loop vom ersten bis zum letzten Griff — Urteil, Zug, Quittung, innerer Akt, Stimme,
                    // Rücktausch, Gedächtnis —, und jedes Warten darin (die Quittung der Fäden, der Regler des Bilds) war ein stehendes Bild
                    // der Welt. Jetzt ruht er wie im Zug der Folge (`/tausch` mit `zug`) nur, solange die Bücher tauschen (hin und zurück:
                    // atomar, sonst tickt sie zwischen zwei Büchern eines Kopfs); dazwischen lebt die Welt, und die Stimme und der innere Akt
                    // gehen ihre Takte im Bild der lebenden Welt (`__werkTakt` folgt dem Loop). `schritte` nennt je Schritt seine ms,
                    // `steht` die Zeit, die die Welt in den Zügen ruhte
                    const lebt = await page.evaluate(() => !!window.__weltLebt);
                    const schritte = [];
                    let schrittAb = Date.now();
                    const schritt = (n) => (schritte.push([n, Date.now() - schrittAb, lauf.wache ? wache.stueck(lauf.wache) : null]), (schrittAb = Date.now())); // [Name, ms, das längste Stück des Haupt-Fadens darin]
                    let stehtAb = null;
                    let stehtMs = 0;
                    const ruht = async () => {
                        await page.evaluate(() => __loop());
                        if (stehtAb === null) stehtAb = Date.now();
                    };
                    const lebtWeiter = async () => {
                        if (stehtAb !== null) (stehtMs += Date.now() - stehtAb), (stehtAb = null);
                        if (lebt) await page.evaluate(() => __loop(true)).catch(() => {});
                    };
                    if (!lebt) await ruht();
                    const vor = await seitenStimme();
                    schritt("stimme vorher");
                    // DIE PROBE HINTERLÄSST NICHTS (fluss 25; Meister 5.12.: die Probe-Akte von stadt 3 setzten das Gedächtnis des Start-Orts
                    // auf 282 Häuser — der Tausch ließ den Ort am neuen Buch wachsen, `_ortePlaeneNeu` → `_ortWaechst`, der Rücktausch
                    // schrumpft ihn nie): das Gedächtnis der Welt (`worldMeta`, je Schlüssel) steht vor dem ersten Griff in der Seite; nach
                    // dem Rücktausch kehrt jeder Schlüssel, den die Probe bewegte, zurück, der Plan der Orte leitet sich am alten Buch neu ab,
                    // und die Antwort nennt beim Namen, was zurückkam (`gedaechtnis`)
                    await page.evaluate(() => { const w = r.state.worldMeta || {}; window.__probeGedaechtnis = Object.fromEntries(Object.keys(w).map((k) => [k, JSON.stringify(w[k])])); }); // prettier-ignore
                    const hin = [];
                    const aus = { kopf: linie.kopf.slice(0, 10), baum: b.baum || null, tausch: [], vorher: vor, von: Object.fromEntries(Object.keys(texte).map((d) => { const t = traegt(d); return [d, t == null ? null : gitBlob(d, t)]; })) }; // prettier-ignore
                    try {
                        // DIE ANKUNFT IST EIN URTEIL ÜBER DIE ÄNDERUNG (fluss 19, `kernUrteil` der Seite über DIESE Texte, nie die Zeile):
                        // verlangt ein geänderter Bauer der Welt die Ankunft am Ort, stünden vorher ↔ nachher nicht in derselben Welt, und der
                        // Rücktausch hieße eine zweite — die Probe nimmt es nicht, VOR jedem Griff, beim Namen; der Ofen und ein Kommentar fließen
                        for (const x of args.filter((y) => y.kern)) {
                            await getragenLegen(x, texte);
                            const u = await wache.rennen(lauf.wache, page.evaluate((id, t) => r.kernUrteil(id, t), x.kern, hinText(x)));
                            schritt(`urteil ${x.kern}`);
                            // (platz5 A134) ein Gesetz, das am Ort NEU ankommt, hat kein Vorher in derselben Welt: die Antwort trägt den
                            // Befund (`ankunft`), der Rufer bucht ihn, und die Wand nimmt als Beleg das Studio-Bild dieses Blobs
                            if (u.ankunft) aus.ankunft = { kern: x.kern, dateien: Object.keys(hinText(x)), grund: `${x.kern} kommt am Ort neu an (verlangt von ${u.welt.slice(0, 4).join(", ")})` }; // prettier-ignore
                            if (u.ankunft) throw new Error(`${x.kern} kommt am Ort neu an — geändert ${u.geaendert.slice(0, 4).join(", ") || "(der Rumpf)"}, verlangt von ${u.welt.slice(0, 4).join(", ")} (Urteil nach ${Date.now() - t0} ms) — die Probe nimmt es nicht, die Folge tauscht es`); // prettier-ignore
                        }
                        await ruht();
                        await zugAuf();
                        for (const x of zugReihe(args, manifest, undefined, undefined, umzugStand((d) => texte[d], traegt))) {
                            hin.push(x); // vor dem Tausch: schneidet die Wache mitten in ihm, tauscht der Rücktausch auch dieses Buch zurück
                            const o = await wache.rennen(lauf.wache, seitenTausch(x, hinText(x)));
                            schritt(`hin ${x.kern || x.datei}`);
                            if (o.abschied) (aus.abschied || (aus.abschied = [])).push(Object.assign({ wo: "hin" }, o.abschied));
                            // DIE PROBE TAUSCHT NUR ZURÜCK, WAS SIE TAUSCHTE (fluss 30; takt 3 6.12. 07:24:57: der Rücktausch eines Buchs, das die
                            // Seite nie annahm, brach, die Probe lud die Meister-Welt neu und tötete den Folge-Akt von 50179cbc — „Promise was
                            // collected“, halbe Welt, zweites Laden 07:26:23): sagt der Tausch selbst nein (`fehler`, `neuLaden`), verlässt das Buch
                            // die Liste des Rücktauschs; nur ein Schnitt der Wache mitten im Tausch (der Stand ungewiss) lässt es darin
                            // (platz8 A134, Akt 7622) … ausser die Seite trug es schon (`tauschNahm`: der Wurf kam NACH dem Namensraum) — dann geht es mit zurück
                            if (o.fehler ? !WERKBANK_NAMEN.tauschNahm(o) : o.ok.neuLaden) hin.pop();
                            if (o.fehler) throw new Error(`Tausch ${x.kern || x.datei}: ${o.fehler}`);
                            if (o.ok.neuLaden) throw new Error(`${x.kern || x.datei} tauscht nicht heiß (${o.ok.neuLaden}) — die Probe trägt nur heiß tauschbare Bücher; der kalte Weg mit deinen Blobs: \`tausch <datei> --aus <baum>\` (die Welt lädt EINMAL mit genau ihnen, dann \`bild\`)`); // prettier-ignore
                            aus.tausch.push(`${x.kern || x.datei} ${o.ok.ms || ""}`.trim());
                            // ein Bauer der Welt (`stammTausch` → `amOrt`): die Welt kam am Ort neu an, der Zustand reiste — vorher ↔ nachher
                            // stehen in zwei Ankünften, das sagt die Antwort beim Namen (der Rücktausch kommt ebenso am Ort an)
                            if (o.ok.amOrt) (aus.amOrt = aus.amOrt || []).push(`${x.datei}: ${o.ok.amOrt}`);
                        }
                        // (A134) jedes Glied steht: erst jetzt lesen die Leser den ganzen Zug
                        const zh = await zugZu();
                        schritt("leser des zugs");
                        if (zh && zh.fehler) throw new Error(`die Leser des Zugs: ${zh.fehler}`);
                        await lebtWeiter(); // der Zug steht: die Welt lebt, während die Fäden quittieren und der innere Akt fährt
                        // die Fäden quittieren den Tausch der Probe, bevor ihr innerer Akt oder ihre Stimme misst (`_fadenQuittAbwarten`)
                        const q = await page.evaluate((f) => (typeof r._fadenQuittAbwarten === "function" ? r._fadenQuittAbwarten(f) : null), QUITT_FRIST_MS); // prettier-ignore
                        if (q) aus.quittung = q;
                        schritt("quittung");
                        // (platz8, A134) DER BODEN STEHT, BEVOR DIE PROBE MISST UND ZURÜCKTAUSCHT: nach `gelaende-core.js` gab die Probe nach
                        // 24–34 s zurück, 16–51 Kacheln standen noch im Neubau — sie wartet im Takt der Welt auf `_ankunftOffen().boden` 0
                        // — solange die Zahl fällt (`bodenWeiter`, Deckel BODEN_DECKEL_MS); die Probe ist von der Uhr der Tür frei, die
                        // Wartezeit des Bodens verlängert ihre Frist, der innere Akt behält seinen Rest
                        aus.boden = await bodenAbwarten(WERKBANK_NAMEN.BODEN_DECKEL_MS);
                        const bodenU = WERKBANK_NAMEN.bodenUrteil(aus.boden, WERKBANK_NAMEN.BODEN_STILL_MS, WERKBANK_NAMEN.BODEN_DECKEL_MS);
                        aus.boden.zeile = bodenU.zeile;
                        schritt("boden steht");
                        if (bodenU.rot) throw new Error(`${bodenU.rot} — Halter: der Neubau der Kacheln (_tickDirtyVoxelChunks, gelaende-chunks.js); die Probe misst nie eine halb gebaute Welt`); // prettier-ignore
                        // DIE STIMME NACHHER VOR DEM INNEREN AKT (werk24; fund diaet1, Akt 1813: ein unverändertes Buch stand ROT „GLIED
                        // _loopRender 0,17 → 53,8 ms“): die Glieder sind das Mittel der letzten Sekunde (`perfSense.teil`), und der Bild-Akt
                        // zeichnet in ihr seine Aufnahme — gemessen wurde die Last der Kamera, nie das Buch. Die Strömung liest die Welt
                        // nach dem Tausch und vor jedem Werkzeug; was der innere Akt selbst bricht, trägt er in `innen.fehler`
                        aus.nachher = await wache.rennen(lauf.wache, seitenStimme());
                        schritt("stimme nachher");
                        if (b.innen) {
                            // DIE FRIST DES INNEREN AKTS IST SEINE (Akt 1189, 7.12.: Urteil 68,9 s und Hin 37,7 s an einer stockenden Welt ließen
                            // ihm −52 s; platz8 15.12.: der wartende Boden ließ dem Schuss 1 s) — ab hier, der Bild-Akt liest denselben Anfang
                            akt.innenAb = Date.now();
                            const rest = frist;
                            let uhr = null;
                            const ab = new Promise((_, nein) => (uhr = setTimeout(() => nein(new Error(`der innere Akt ${b.innen.weg} lief über die Frist der Probe (${Math.round(frist / 1000)} s)`)), rest))); // prettier-ignore
                            try {
                                aus.innen = await Promise.race([imAktRuf(akt, b.innen.weg, b.innen.last), ab]);
                            } catch (e) {
                                await abbrechen();
                                throw e;
                            } finally {
                                clearTimeout(uhr);
                                schritt(`innen ${b.innen.weg}`);
                                await lebtWeiter(); // der Bild-Akt legt den Loop nach seinem Regler still — die Welt lebt weiter
                            }
                        }
                        // DER SCHUB IST DER TAUSCH (Koordinator 4.12. K1, Wort des Schöpfers „sauberer p2p fluss, ohne konflikte“): trägt der
                        // Akt `bleibt` (der Kopf des Schubs), urteilt die Welt selbst — ein neuer Bruch, ein Wurf oder eine Sprosse, die
                        // GRÜN → ROT kippt, ist ROT und tauscht zurück; sonst BLEIBT der Tausch, gemerkt mit der Fassung des Schubs (die
                        // Folge erkennt sie am Blob und tauscht nicht noch einmal)
                        if (b.bleibt) {
                            // DAS FREMDE ROT HÄLT NICHT (fluss 3, 4.12.: „auge 7“ hielt dreimal an mensch.nahrung.erdbau S3 — ein Rot, das in der
                            // lebenden Welt schon vor seinem Kopf stand, an keinem seiner Bücher): ein Kipp GRÜN → ROT hält nur, wenn der Kopf
                            // die Leiter trägt oder die Welt die Sprosse vor dem Akt nie ROT trug (`sprossenRot`); sonst steht er als FREMD
                            const k = schubUrteil(vor, aus.nachher, new Set(b.leitern || urteilLeitern(Object.values(texte))), sprossenRot, akt.seit); // prettier-ignore
                            aus.fremd = k.fremd;
                            aus.rot = k.eigen;
                            if (!aus.rot.length) {
                                for (const d of Object.keys(texte)) tauschSeitLaden.push({ nr: akt.nr, autor: akt.autor, datei: d, seit: Date.now(), kopf: String(b.bleibt), blob: gitBlob(d, Buffer.from(texte[d])), amKopf: "" }); // prettier-ignore
                                for (const x of hin) for (const [d, t] of Object.entries(hinText(x))) weltTraegt.set(d, t);
                                hin.splice(0);
                                aus.bleibt = true;
                            }
                        }
                    } catch (e) {
                        aus.fehler = String((e && e.message) || e);
                        // (werk23) die Quittung wartete hinter dem ersten Auftrag eines Arbeiters seit dem Laden: das Laden, nie ein Rot
                        const erst = /FADEN-QUITTUNG/.test(aus.fehler) ? await erstesLaden() : null;
                        if (erst) Object.assign(aus, { fehler: `${erst} — die Quittung der Probe wartete dahinter; sie fällt ohne Rot, ruf sie, wenn der Arbeiter antwortet (${aus.fehler.slice(0, 200)})`, laedt: true }); // prettier-ignore
                    } finally {
                        if (lauf.wache) aus.hauptFadenMs = lauf.wache.max; // der längste Halt der Probe bis zum Rücktausch: gemessen, nie geschnitten
                        // DER STAND DES KOPFS KOMMT ZURÜCK, was auch geschah. DER RÜCKTAUSCH LÄDT NIE (fluss 47; Tür-Log 4496 6.12. 14:15: der
                        // Rücktausch von stamm/stoff-material.js traf den Hin-Tausch, den die Wache geschnitten hatte, „läuft seit 53 s“ — die
                        // Welt lud neu): läuft der Hin-Tausch in der Seite noch (`_tauschLauf`), wartet der Rücktausch sein Ende ab, höchstens
                        // PROBE_RUECK_MS, und tauscht EINMAL; bricht er dann, bleibt die Welt stehen, das Buch steht ROT beim Namen im
                        // Bruch-Buch und in der Antwort, und die Tür merkt, dass die Welt für dieses Buch nicht den Kopf trägt (die Folge
                        // tauscht es vorwärts, `folgeTraegt`). Die übrigen Bücher kommen trotzdem zurück. Band: Erlang/OTP release_handler —
                        // eine Installation zur Zeit; schlägt eine fehl, läuft das System weiter (erlang.org/doc/system/release_handling)
                        const frei = () => page.evaluate(async (ms) => { const t = performance.now(); while (r._tauschLauf && performance.now() - t < ms) await new Promise((a) => setTimeout(a, 250)); return r._tauschLauf ? r._tauschLauf.was : null; }, PROBE_RUECK_MS).catch((e) => String(e.message || e)); // prettier-ignore
                        if (hin.length) await ruht().catch(() => {}); // der Rücktausch ist ein Zug wie der Hin-Tausch: atomar
                        schritt("bis zum Rücktausch");
                        await zugAuf(); // (A134) ein offener Hin-Zug nimmt den Rücktausch auf — die Leser lesen den Stand des Kopfs
                        for (const x of hin.reverse()) {
                            const zurueck = () => seitenTausch(x, rueckText(x)).catch((e) => ({ fehler: String(e.message || e) }));
                            let o = await zurueck();
                            if (o.fehler && /läuft seit/.test(o.fehler)) {
                                const haengt = await frei();
                                o = haengt ? { fehler: `${o.fehler} — nach ${PROBE_RUECK_MS / 1000} s läuft noch ${haengt}` } : await zurueck();
                            }
                            schritt(`zurück ${x.kern || x.datei}`);
                            if (o.abschied) (aus.abschied || (aus.abschied = [])).push(Object.assign({ wo: "zurück" }, o.abschied));
                            // DER RÜCKTAUSCH NACH EINER VERWAISTEN KETTE (Hülle 17, Probe 979): die Seite urteilte „nichts“, die Fäden trugen
                            // weiter die Probe — sie sagt es (`halb`, studio-bruecke `_tauschHalbUrteil`), und die Probe steht damit ROT
                            if (!o.fehler && o.ok && o.ok.halb) o = Object.assign({}, o, { fehler: o.ok.halb });
                            if (!o.fehler) continue;
                            const buch = x.kern || x.datei;
                            aus.rueckRot = `${aus.rueckRot ? `${aus.rueckRot} | ` : ""}Rücktausch ${buch}: ${o.fehler} — die Welt bleibt, ${buch} trägt nicht den Kopf ${kopf.slice(0, 8)}`; // prettier-ignore
                            await page.evaluate((t) => r._bruchMelden(t), `PROBE: Rücktausch ${buch} brach (${o.fehler}) — die Welt bleibt stehen, ${buch} trägt nicht den Kopf`).catch(() => {}); // prettier-ignore
                            for (const d of x.dateien) tauschSeitLaden.push({ nr: akt.nr, autor: akt.autor, datei: d, seit: Date.now(), kopf: "probe", blob: null, amKopf: "" }); // prettier-ignore
                        }
                        const zr = await zugZu();
                        schritt("leser des rücktauschs");
                        if (zr && zr.fehler) aus.rueckRot = `${aus.rueckRot ? `${aus.rueckRot} | ` : ""}die Leser des Rücktauschs: ${zr.fehler}`; // prettier-ignore
                        aus.zurueck = hin.map((x) => x.kern || x.datei).filter((k) => !(aus.rueckRot || "").includes(`Rücktausch ${k}:`));
                        // DER NERV DES HALBEN ZUGS (A134, `rueckHalb`): je Datei jedes Kerns des Zugs die Länge, die die Seite trägt, gegen die der Linie
                        // (platz8 A134, Koordinator 05:05, Akt 7681: „Seite 1155669 ↔ Soll 1155670“ — gelaende-core.js trägt auf der Linie ein BOM,
                        // die Seite lädt den Text ohne): beide Seiten zählen den Text, wie die Seite ihn lädt — das BOM (U+FEFF, Unicode 15 §23.8) fällt vorn ab
                        const sollL = Object.fromEntries(args.filter((x) => x.kern).flatMap((x) => Object.entries(rueckText(x))).filter(([, t]) => typeof t === "string").map(([d, t]) => [d, t.replace(/^﻿/, "").length])); // prettier-ignore
                        const istL = await page.evaluate((ds) => Object.fromEntries(ds.map((d) => [d, r._buchTexte && r._buchTexte.has(d) ? String(r._buchTexte.get(d)).replace(/^﻿/, "").length : null])), Object.keys(sollL)).catch(() => null); // prettier-ignore
                        const halbN = WERKBANK_NAMEN.rueckHalb(sollL, istL);
                        if (halbN.length) {
                            const zeileN = WERKBANK_NAMEN.rueckHalbZeile(halbN, kopf, sollL, istL);
                            aus.rueckRot = `${aus.rueckRot ? `${aus.rueckRot} | ` : ""}${zeileN}`;
                            await page.evaluate((t) => r._bruchMelden(t), zeileN).catch(() => {});
                            for (const d of halbN) tauschSeitLaden.push({ nr: akt.nr, autor: akt.autor, datei: d, seit: Date.now(), kopf: "probe", blob: null, amKopf: "" }); // prettier-ignore
                        }
                        aus.gedaechtnis = await page.evaluate(PROBE_GEDAECHTNIS_ZURUECK).catch((e) => ({ rot: String((e && e.message) || e) }));
                        if (aus.gedaechtnis && aus.gedaechtnis.rot) await page.evaluate((t) => r._bruchMelden(t), `PROBE: das Gedächtnis der Welt kehrt nicht zurück — ${aus.gedaechtnis.rot}`).catch(() => {}); // prettier-ignore
                        schritt("gedächtnis");
                        await lebtWeiter();
                        aus.schritte = schritte;
                        aus.stehtMs = stehtMs;
                    }
                    return send(Object.assign(aus, { probeMs: Date.now() - t0, griff: griffZeilen(tauschBild(Object.keys(texte)), Object.keys(texte), akt.autor) }));
                }
                if (req.url === "/methode") {
                    // `--quelle <datei>`: die Methode aus einem anderen Stand (die Basis eines A/B in EINER Welt)
                    // die Quelle ist eine Stamm-Datei oder ein Baum (scripts/lib/stamm.cjs: beide Formen, laut)
                    const quelle = stammLib.text(b.quelle ? path.resolve(b.quelle) : root);
                    // die Methode am AST (scripts/lib/stamm.cjs `glieder`, Lehre 12): ihr Funktions-Ausdruck mit async und Gang
                    const g = stammLib.glieder(quelle).find((x) => x.name === b.name && x.art === "method" && !x.statisch), f = g?.knoten.value;
                    if (!f) return send({ fehler: `Methode ${b.name} nicht gefunden` });
                    // der getauschte Rumpf beim Namen (`werkbank/methode/<Name>.js`, wie /eval): ein Stapel nennt den Tausch, nie „(ohne Datei)"
                    const src = `(${f.async ? "async " : ""}function${f.generator ? "*" : ""} ${b.name}${quelle.slice(f.start, f.end)})\n//# sourceURL=werkbank/methode/${String(b.name).replace(/[^\w$]/g, "_")}.js`; // prettier-ignore
                    const o = await page.evaluate(
                        (name, src, terrain) => {
                            const fn = (0, eval)(src);
                            Object.getPrototypeOf(r)[name] = fn;
                            const aus = { getauscht: name };
                            if (terrain) {
                                const alt = r.state.voxelChunkMaterial;
                                r.state.voxelChunkMaterial = null;
                                const neu = r._getVoxelChunkMaterial();
                                let n = 0;
                                r.state.scene.traverse((m) => {
                                    if (m.material === alt) {
                                        m.material = neu;
                                        n++;
                                    }
                                });
                                aus.chunksNeu = n;
                            }
                            return aus;
                        },
                        b.name,
                        src,
                        !!b.terrain
                    );
                    // eine Methode ist kein Buch am Kopf: sie steht ohne Prüfsumme in den Tauschen seit dem Laden — ungebucht
                    const quelleD = b.quelle ? path.relative(root, path.resolve(b.quelle)).replace(/\\/g, "/") : "(Baum)";
                    tauschSeitLaden.push({ nr: akt.nr, autor: akt.autor, datei: quelleD, methode: b.name, seit: Date.now(), kopf: gitKennung("HEAD"), blob: null, amKopf: "" }); // prettier-ignore
                    return send(o);
                }
                if (req.url === "/albedo" && b.nahFern) {
                    // DIE ALBEDO NAH GEGEN FERN: Boden-Satz gegen Fern-Ring an derselben Stelle, das Urteil in Node.
                    // Den Takt treibt die Route selbst wie `umstellen` (danach läuft kein
                    // Loop: einmal stand die Welt 120 s bei 9 Chunks und bereit 0). Steht sie am Deckel nicht, misst die Linse
                    // trotzdem und urteilt laut — mit dem Zustand der Welt (`welt`) beim Namen.
                    // DAS QUADRAT DER LINSE ist das 5 × 5 der Chunks um den Chunk des SPIELERS (die Linse wählt ihre Orte um
                    // ihn): jeder steht im Boden-Satz oder ist leer. `_builtRingRadius` misst um `lastPlayerVoxelChunk` — in
                    const welt = await page.evaluate(async () => {
                        const st = r.state;
                        const t0 = performance.now();
                        const quadrat = () => {
                            const satz = st.chunkSaetze?.get("boden");
                            const span = r._voxelChunkConfig().span;
                            const pp = st.playerMesh.position;
                            const cx = Math.floor(pp.x / span),
                                cz = Math.floor(pp.z / span);
                            const fehlt = [];
                            for (let dx = -2; dx <= 2; dx++)
                                for (let dz = -2; dz <= 2; dz++) {
                                    const key = `${cx + dx},${cz + dz}`;
                                    const e = st.voxelChunks ? st.voxelChunks.get(key) : null;
                                    if (!e?.empty && !satz?.bloecke.has(key)) fehlt.push(key);
                                }
                            return { chunk: `${cx},${cz}`, fehlt };
                        };
                        let q = quadrat(),
                            takte = 0;
                        // DIE KARTE GEHÖRT DIESEM ORT: ihr Anker ist die Chunk-Mitte des Spielers in der Größe des Rings
                        // (`_fernKroneNahTakt`) — bereit 1 ohne Job hiess nach dem Umstellen zweimal von acht: die Karte des alten
                        // Orts (Welt stand nach 2 Takten), dann füllte sie neu und der Boden mischte im Schuss nichts (ROT „Karte“).
                        const karteHier = (k) => {
                            const a = k?.anker;
                            const span = r._voxelChunkConfig().span;
                            const ring = Math.max(1, Math.min(12, st.chunkRingRadius || 4));
                            const p = st.playerMesh.position;
                            return (
                                !!a &&
                                k.U.bereit.value === 1 &&
                                !k.job &&
                                a.x === (Math.floor(p.x / span) + 0.5) * span &&
                                a.z === (Math.floor(p.z / span) + 0.5) * span &&
                                a.groesse === span * (2 * ring + 1 + r.constructor.FERN_KRONE_NAH.rand)
                            );
                        };
                        const zustand = (gestanden) => {
                            const k = st.fernKroneNah;
                            return {
                                gestanden,
                                ms: Math.round(performance.now() - t0),
                                takte,
                                chunk: q.chunk,
                                fehlt: q.fehlt,
                                gebaut: r._builtRingRadius(),
                                ring: st.chunkRingRadius,
                                imBau: st.voxelMeshPending ? st.voxelMeshPending.size : 0,
                                karte: k ? (karteHier(k) ? 1 : 0) : null,
                            };
                        };
                        const steht = () => {
                            if (!(st.chunkRingRadius >= 2)) st.chunkRingRadius = 2;
                            if (!(st._activeRingRadius >= 2)) st._activeRingRadius = 2;
                            const k = st.fernKroneNah;
                            const baut = st.voxelMeshPending?.size > 0;
                            q = quadrat();
                            return q.fehlt.length === 0 && !baut && (!k || karteHier(k));
                        };
                        const takt = async () => {
                            __werkTakt();
                            takte++;
                            await sleep(50);
                        };
                        return __gebautNach("das Quadrat der Linse", { fertig: steht, takt, max: 1800 }).then(
                            () => zustand(true),
                            () => (steht(), zustand(false))
                        );
                    });
                    // DER UPLOAD IM HAUPTBILD, VOR der Linse in der stehenden Welt: die Linse schießt in
                    // einem eigenen Pass — dort baut jedes Render-Objekt neu und lädt jede Textur frisch, das Hauptbild nicht
                    // (die Observer-Diät refresht nur, was sich ändert). Die Daten-Bilder des Boden-Stoffs (Fern-Krone,
                    // Wege-Karte, Kronen-Streu) heben ihre Version, dann laufen drei Takte der Welt: jede muss die GPU erreichen
                    // (r184 `_textures`), sonst zeichnet der Boden im Spiel ein altes Bild. Vor dem Textur-Wächter der Diät
                    // hielt die GPU 20 Takte lang die alte.
                    const upload = await page.evaluate(async () => {
                        const st = r.state;
                        const rend = st.renderer;
                        const texe = [];
                        if (st.fernKroneNah) texe.push(st.fernKroneNah.tex);
                        if (st.wegeKarte) texe.push(st.wegeKarte.stufen[0].tex, st.wegeKarte.stufen[0].kronen.tex); // je Art EINE Array-Textur
                        const gpu = (t) => {
                            const d = rend._textures.get(t);
                            return d && Number.isFinite(d.version) ? d.version : -1;
                        };
                        // DIE BILDER: ein Takt zeichnet nur, wenn die GPU-Leine frei ist (`_gpuLeineFrei`) — im Software-Holz
                        // zeichneten drei Takte hintereinander kein Bild (die Probe war blind). Gezählt wird `_loopRender`.
                        let gezeichnet = 0;
                        const eigen = Object.hasOwn(r, "_loopRender");
                        const altRender = r._loopRender;
                        r._loopRender = function (...a) {
                            gezeichnet++;
                            return altRender.apply(this, a);
                        };
                        // je Gang die Abgabe der GPU: danach ist die Leine frei, der nächste Takt zeichnet
                        const bilder = async (n) => {
                            const ziel = gezeichnet + n;
                            for (const weiter = __deckel("die Bilder der Linse", 120, false); gezeichnet < ziel && weiter(); ) {
                                try {
                                    if (window.__buehne) __buehne();
                                    r._gameLoopTick(performance.now());
                                } catch {}
                                await rend.backend.device.queue.onSubmittedWorkDone();
                            }
                            return n - Math.max(0, ziel - gezeichnet);
                        };
                        // DIE RUHE: jede Änderung am Boden-Satz (ein Chunk tritt ein, der Geomorph schreibt) refresht sein
                        // Render-Objekt und lädt dabei jede Textur mit — die Probe gilt nur in drei Bildern, in denen der Satz
                        // ruht (nach der Linse lud das Neu-Aufnehmen der Bündel jede Textur ohnehin: blind). Ruht er in fünf
                        // Versuchen nie, urteilt die Probe laut.
                        const satzV = () => {
                            const s = st.chunkSaetze?.get("boden");
                            const g = s?.geom;
                            if (!g) return "leer";
                            let v = g.id + ":" + (g.index ? g.index.version : -1);
                            for (const k in g.attributes) v += ":" + g.attributes[k].version;
                            return v;
                        };
                        let versuche = 0,
                            ruhig = false,
                            soll = null,
                            danach = 0;
                        try {
                            while (versuche < 5 && !ruhig) {
                                versuche++;
                                await bilder(versuche === 1 ? 10 : 5);
                                const v0 = satzV();
                                soll = texe.map((t) => {
                                    t.needsUpdate = true;
                                    return t.version;
                                });
                                danach = await bilder(3);
                                ruhig = satzV() === v0;
                            }
                        } finally {
                            if (eigen) r._loopRender = altRender;
                            else delete r._loopRender;
                        }
                        return {
                            ruhig,
                            versuche,
                            bilder: danach,
                            texe: texe.map((t, i) => ({ name: t.name, soll: soll[i], gpu: gpu(t) })),
                        };
                    });
                    const m = await seite("__nahFernSicht", {});
                    m.welt = welt;
                    m.upload = upload;
                    const u = LL.nahFernUrteil(m);
                    const aus = Object.assign({ messung: m }, u);
                    if (b.datei) jsonSchreiben(path.resolve(b.datei), aus);
                    return send(
                        Object.assign(aus, { datei: b.datei ? path.resolve(b.datei) : null })
                    );
                }
                if (req.url === "/albedo") {
                    // DIE WELT-SEITE DER ALBEDO-TAFEL: dieselbe Linse, je Tafel-Zeile Exemplar · Klasse · Stoff.
                    const t = AT.ladeTafel();
                    // DAS AUGE DER STUFE (`exemplar.stufe`, K63-n7, S8) wählt die Stufe JEDES Exemplars neu — jede solche Zeile misst in ihrem eigenen Gang NACH
                    // den übrigen, die Karte der Eichung liest der erste Gang — nur er schießt sie (`eichen`)
                    // DIE UHR-SPALTEN (`uhren`, material.K3 Staffel 2): jede Stufen-Zeile misst zu jeder Uhr der Tafel — die erste ist
                    // die Bühne (Mittag), jede weitere steht als `<id>@<uhr>`. Alle Uhren einer Zeile in IHREM Gang (w13-gtx-proben): die
                    // gestellte Stufe trägt jede Uhr — bis dahin je Uhr ein Gang, 21 statt 11, an der GTX die Tafel über ihrer Frist
                    const nahZ = t.zeilen.filter((z) => Number.isInteger(z.welt.exemplar.stufe)),
                        liste = [];
                    for (const zeilen of [t.zeilen.filter((z) => !nahZ.includes(z)), ...nahZ.map((z) => [z])])
                        liste.push(...(await seite("__albedoSicht", { zeilen, w: 640, h: 400, uhren: zeilen.length > 1 ? [0.5] : t.uhren, eichen: zeilen.length > 1 })));
                    const ordner = path.resolve(b.ordner || ablage("albedo-tafel"));
                    fs.mkdirSync(ordner, { recursive: true });
                    const welt = {};
                    let eichung = null;
                    for (const e of liste) {
                        if (e.png) {
                            pngDatei(path.join(
                                    ordner,
                                    "welt-" + String(e.id || e.name).replace(/[^a-z0-9_-]+/gi, "_") + ".png"
                                ), e.png);
                            delete e.png;
                        }
                        if (e.name === "graukarte") eichung = e.gesamt ? e.gesamt.Y : null;
                        else
                            welt[e.id] = e.gesamt
                                ? {
                                      Y: e.gesamt.Y,
                                      rgb: e.gesamt.rgb,
                                      pixel: e.pixel,
                                      zuege: e.zuege,
                                      stoffe: e.stoffe,
                                      gesetzt: e.gesetzt,
                                      stufen: e.stufen,
                                  }
                                : { Y: null, fehler: e.fehler || "kein Pixel" };
                    }
                    const geraet = await geraetInfo();
                    const spieler = await page.evaluate(() => {
                        const p = st.playerMesh.position;
                        return [p.x, p.z].map((v) => +v.toFixed(1));
                    });
                    const messung = {
                        datum: new Date().toISOString(),
                        // der Stand der Welt-Seite (abnahme-urteil `kernStand`): Version und Prüfsumme jedes Kerns
                        stand: kernStand(),
                        echt: ECHT,
                        geraet,
                        ort: aktOrt,
                        spieler,
                        eichung,
                        welt,
                    };
                    const datei = path.resolve(b.datei || path.join(ordner, `welt-${Date.now()}.json`));
                    jsonAb(datei, messung);
                    // Das Urteil gegen das LABOR-Ist der Tafel (die Labor-Seite misst diag-albedo-tafel.cjs --labor).
                    const g = { labor: {}, welt, karten: {}, eichung: { welt: eichung, labor: {} } };
                    for (const z of t.zeilen) if (z.ist) g.labor[z.id] = z.ist.labor;
                    for (const [sid, k] of Object.entries(t.karten)) {
                        if (k.ist) g.karten[sid] = k.ist;
                        g.eichung.labor[sid] = t.karte.albedo;
                    }
                    const u = AT.tafelUrteil(t, g);
                    return send({ urteil: u.urteil, tabelle: AT.tafelTabelle(u), datei, ordner });
                }
                // DIE SHADER-KOSTEN-LINSE (scripts/lib/shader-kosten.cjs): ein echter Frame (Bühne), je gezeichnetem Programm
                // die statischen Kosten seines erzeugten Fragments; `--ordner` legt je Programm das WGSL ab. `--stoff` hält die
                // Programme eines Stoffs (SK.STOFFE) gegen sein Budget (`--gegen` daneben, `--datei` sichert). `rot`
                // sammelt jeden Bruch beim Namen — der Befehl endet dann mit Exit 1.
                if (req.url === "/shader") {
                    const stoff = b.stoff ? SK.STOFFE[b.stoff] : null;
                    if (b.stoff && !stoff)
                        return send({
                            fehler: `unbekannter Stoff „${b.stoff}" (STOFFE: ${Object.keys(SK.STOFFE).join(", ")})`,
                        });
                    if ((b.gegen || b.datei) && !stoff)
                        return send({
                            fehler: "--gegen und --datei gelten den Programmen eines Stoffs (--stoff <name>)",
                        });
                    const rot = [];
                    const zustand = {};
                    for (const [n, s] of Object.entries(SK.STOFFE)) zustand[n] = s.zustand;
                    const liste = await page.evaluate(async (stoffe) => {
                        __buehne();
                        return __shaderKosten({ frames: 1, stoffe });
                    }, zustand);
                    if (!liste.length) rot.push("kein Programm im Frame (die Linse ist blind)");
                    const alle = liste
                        .map((p) =>
                            Object.assign(
                                {
                                    programm: p.programm,
                                    objekte: p.objekte,
                                    klassen: p.klassen,
                                    stoffe: p.stoffe,
                                    wgsl: p.fragment,
                                },
                                SK.wgslKosten(p.fragment)
                            )
                        )
                        .sort((x, y) => y.abtastungen.unbedingt - x.abtastungen.unbedingt || y.ops - x.ops);
                    const nur = b.nur ? new RegExp(b.nur) : null;
                    const zeilen = alle.filter(
                        (p) => !nur || nur.test(p.programm) || p.klassen.some(([k]) => nur.test(k))
                    );
                    if (b.ordner) {
                        const ordner = path.resolve(b.ordner);
                        fs.mkdirSync(ordner, { recursive: true });
                        zeilen.forEach((z, i) =>
                            fs.writeFileSync(
                                path.join(
                                    ordner,
                                    `${String(i).padStart(3, "0")}-${z.programm.replace(/[^a-z0-9._-]+/gi, "_")}.wgsl`
                                ),
                                z.wgsl
                            )
                        );
                    }
                    const top = Math.max(1, Number(b.top) || 30);
                    const pad = (x, n) => String(x).padStart(n);
                    const tabelle = [
                        `DIE SHADER-KOSTEN je Programm (statisch, erzeugtes Fragment-WGSL, je Fragment) · ${zeilen.length} Programme${nur ? " (" + b.nur + ")" : ""}`,
                        "Abtastungen: gesamt · unbedingt · im Zweig · in Schleife | Ladungen | Schleifen | Rauschen |   Ops | Objekte | Programm [Stoff] (Klassen)",
                        ...zeilen
                            .slice(0, top)
                            .map(
                                (z) =>
                                    `${pad(z.abtastungen.gesamt, 4)} ${pad(z.abtastungen.unbedingt, 4)} ${pad(z.abtastungen.zweig, 4)} ${pad(z.abtastungen.schleife, 4)} | ${pad(z.ladungen, 4)} | ${pad(z.schleifen, 3)} | ${pad(z.rauschen, 3)} | ${pad(z.ops, 5)} | ${pad(z.objekte, 4)} | ${z.programm}` +
                                    (z.stoffe.length ? " [" + z.stoffe.join(", ") + "]" : "") +
                                    (z.klassen.length > 1
                                        ? " (" + z.klassen.map(([k, n]) => k + " ×" + n).join(", ") + ")"
                                        : "")
                            ),
                    ].join("\n");
                    let stoffBericht = null;
                    if (stoff) {
                        const progs = alle.filter((z) => z.stoffe.includes(b.stoff));
                        if (!progs.length)
                            rot.push(
                                `der Stoff ${b.stoff} (state.${stoff.zustand}) zeichnet in diesem Frame kein Programm (die Linse ist blind)`
                            );
                        const vor = b.gegen ? SK.wgslKosten(ausDatei(path.resolve(b.gegen))) : null;
                        if (vor && !vor.einstieg)
                            rot.push(`--gegen ${b.gegen}: kein Fragment-Einstieg (die Linse ist blind)`);
                        if (b.datei)
                            progs.forEach((z, i) => {
                                const d = path.resolve(i ? b.datei.replace(/(\.wgsl)?$/, `-${i + 1}.wgsl`) : b.datei);
                                ordnerFuer(d);
                                fs.writeFileSync(d, z.wgsl);
                            });
                        for (const z of progs)
                            rot.push(...SK.kostenUrteil(z, stoff.budget, `${b.stoff} (${z.programm})`));
                        const namen = (z) =>
                            Object.keys(z.rauschNamen).length
                                ? "\nRausch-Aufrufe: " +
                                  Object.entries(z.rauschNamen)
                                      .map(([f, c]) => f + " ×" + c)
                                      .join(" · ")
                                : "";
                        stoffBericht = {
                            name: b.stoff,
                            budget: stoff.budget,
                            programme: progs.length,
                            tabelle: progs
                                .map(
                                    (z, i) =>
                                        `STOFF ${b.stoff} — Programm ${i + 1}/${progs.length}: ${z.programm} (${z.objekte} Objekte)\n` +
                                        SK.kostenTabelle(z, vor) +
                                        namen(z)
                                )
                                .join("\n\n"),
                        };
                    }
                    return send({
                        programme: zeilen.length,
                        tabelle,
                        stoff: stoffBericht,
                        rot,
                        ordner: b.ordner || null,
                    });
                }
                if (req.url === "/diaet") {
                    const o = await seite("__diaetLauf", b);
                    return send(Object.assign(o, { urteil: DIAET.diaetUrteil(o) }));
                }
                // DAS EINSCHWINGEN DES BANDS als eigener Ruf: der Pixel-Zensus schwingt mit derselben EINEN Funktion ein, die
                // Regler-Decke steht danach wieder
                if (req.url === "/einschwingen") {
                    const o = await page.evaluate(bandEinschwingen, { capMs: Number(b.capMs) || 240000, ruhig: Number(b.ruhig) || 30 });
                    await page.evaluate(() => {
                        if (window.__bandDecke != null) st.perfTargetMs = window.__bandDecke;
                        window.__bandDecke = null;
                    });
                    return send(o);
                }
                if (req.url === "/stand") {
                    const o = await seite("__standLauf", {
                        n: Number(b.n) || 120,
                        ein: b.ein != null ? Number(b.ein) : 5,
                        ruhe: b.ruhe != null ? Number(b.ruhe) : 120,
                        regler: b.regler || "voll",
                        tiere: b.tiere || "frei",
                        sim: b.sim != null ? Number(b.sim) : 60,
                    });
                    return send(
                        Object.assign(o, {
                            urteil: STAND.standUrteil(o),
                            fehler: fehler.slice(-5),
                        })
                    );
                }
                if (req.url === "/sicht") {
                    const o = await seite("__sichtLauf", {
                        ein: Number(b.ein) || 5,
                        ruhe: b.ruhe != null ? Number(b.ruhe) : 120,
                        sonne: b.sonne != null ? Number(b.sonne) : 0,
                        drehen: b.drehen != null ? Number(b.drehen) : 360,
                        drehGrad: b.drehGrad != null ? Number(b.drehGrad) : 1,
                        gehen: b.gehen != null ? Number(b.gehen) : 120,
                        tag: b.tag || "laeuft",
                        regler: b.regler || "voll",
                    });
                    return send(Object.assign(o, { urteil: SICHT.sichtUrteil(o) }));
                }
                if (req.url === "/fluss") {
                    const o = await page.evaluate(() => {
                        const i = __flussLinse();
                        return i?.installiert ? i : __flussBericht();
                    });
                    return send(o);
                }
                // DIE PUFFER-LINSE: nach erzwungenem GC jeder Geometrie-Puffer beim Halter (szene · bild · ruhend · verwaist,
                // `__pufferZensus`), der VRAM je Schlüssel, der Heap (JS + Typed-Arrays) und mit `halter` jeder Typed-Array-Pfad.
                const pufferStand = async (halter, top) => {
                    const cdp = await page.target().createCDPSession();
                    for (let i = 0; i < 2; i++) await cdp.send("HeapProfiler.collectGarbage");
                    const u = await cdp.send("Runtime.getHeapUsage");
                    await cdp.detach();
                    const o = await page.evaluate(
                        async (halter, top) => {
                            await __drawZensus({ top: 1 });
                            __kehrausJetzt();
                            // DER ZENSUS VOR DER LISTE: erst `__pufferZensus` bucht jeden Puffer auf seinen Halter (sonst `buf:?`)
                            const puffer = __pufferZensus(),
                                texturen = __texturZensus(),
                                v = window.__vram || {},
                                mb = (x) => +((x || 0) / 1048576).toFixed(1);
                            return {
                                texturen,
                                vram: !(v.nTexturen + v.nPuffer > 0) ? null : {
                                    mb: mb(v.puffer + v.texturen),
                                    puffer: mb(v.puffer),
                                    texturen: mb(v.texturen),
                                    spitze: mb(v.spitze),
                                    gc: mb(v.gc),
                                    liste: __vramBericht(top),
                                },
                                puffer,
                                halter: halter ? __heapHalter(r, 8) : null,
                            };
                        },
                        halter,
                        top
                    );
                    return Object.assign(o, { heapMB: +((u.usedSize + u.backingStorageSize) / 1048576).toFixed(1) });
                };
                if (req.url === "/puffer") {
                    const o = await pufferStand(false, Number(b.top) || 30);
                    // `stichprobe: "an"` setzt nach den GC das Sampling auf, `"lies"` nennt die seither lebenden Bytes beim Besteller
                    if (b.stichprobe) o.js = await heapStichprobe((stichCdp = stichCdp || (await page.target().createCDPSession())), b.stichprobe); // prettier-ignore
                    return send(o);
                }
                // DIE HALDE NACH HALTER (scripts/lib/halde-halter.cjs): nach zwei GC EIN Schnappschuss der V8-Halde als Datei, jede
                // Selbst-Größe auf dem Pfad ab r, über den sie zuerst erreicht wird — die Tafel der Halter über alle Bytes, nicht nur Typed-Arrays
                if (req.url === "/halde") {
                    const datei = path.resolve(b.datei || "halde.heapsnapshot");
                    // DIE HALDE EINES FADENS (takt 7; Meister 6.12.: der Feld-Faden hielt nach dem Collector 364 MB für ein Panorama von
                    // 9 216 Texeln, ohne Namen): `faden` (sein Name wie in `/akt` speicher.faeden) nimmt DIESEN Faden, die Wurzel ist sein
                    // globales Objekt — die Konstanten des Rumpfs und die Gedächtnisse der Kerne stehen beim Namen
                    const ws0 = b.faden ? page.workers() : null;
                    const fi = ws0 ? fadenNamen(ws0.map((f) => f.url()), ws0.map((f) => fadenSelbst.get(f))).indexOf(String(b.faden)) : -1; // prettier-ignore
                    if (ws0 && fi < 0) return send({ fehler: `halde: kein Faden „${b.faden}“ (${fadenNamen(ws0.map((f) => f.url()), ws0.map((f) => fadenSelbst.get(f))).join(", ")})` }); // prettier-ignore
                    const cdp = ws0 ? ws0[fi].client : await page.target().createCDPSession();
                    for (let i = 0; i < 2; i++) await cdp.send("HeapProfiler.collectGarbage");
                    const u = await cdp.send("Runtime.getHeapUsage");
                    const ws = fs.createWriteStream(datei);
                    const stueck = (e) => ws.write(e.chunk);
                    cdp.on("HeapProfiler.addHeapSnapshotChunk", stueck);
                    await cdp.send("HeapProfiler.takeHeapSnapshot", { reportProgress: false });
                    await new Promise((ok) => ws.end(ok));
                    cdp.off("HeapProfiler.addHeapSnapshotChunk", stueck);
                    if (!ws0) await cdp.detach();
                    const o = require("./halde-halter.cjs").halter(datei, { tiefe: Number(b.tiefe) || 3, top: Number(b.top) || 60, tief: b.tief || [], wurzel: ws0 ? null : "anazhRealm" }); // prettier-ignore
                    return send(Object.assign(o, { datei, faden: b.faden || null, heapMB: +((u.usedSize + (u.backingStorageSize || 0)) / 1048576).toFixed(1) })); // prettier-ignore
                }
                if (req.url === "/faeden") return send(await require("./speicher-proben.cjs").fadenHeap(page, !!b.gc));
                if (req.url === "/gang")
                    return send(await gangLauf(page, pufferStand, b));
                if (req.url === "/zaehlen") {
                    const o = await page.evaluate(async (k) => {
                        __buehne();
                        if (k.px != null) {
                            const boden = (x, z, v) =>
                                typeof v === "string" && v[0] === "+"
                                    ? r._voxelSurfaceY(x, z) + Number(v.slice(1))
                                    : Number(v);
                            const cam = r.state.camera;
                            cam.position.set(+k.px, boden(+k.px, +k.pz, k.py), +k.pz);
                            cam.lookAt(+k.lx, boden(+k.lx, +k.lz, k.ly), +k.lz + 1e-4);
                            cam.updateMatrixWorld(true);
                        }
                        try {
                            if (r.state.fernRing) r._tickFeldPass(r.state.fernRing);
                        } catch {}
                        return __drawZensus({ top: 16, alle: !!k.alle });
                    }, b);
                    return send(o);
                }
                // DIE BAND-LINSE: ein Zähl-Frame (alle Klassen) + der VRAM je Erzeuger + die Szenen-Puffer je Klasse +
                // die GPU-Bank (nur mit GPU-Device) + der Fluss — geurteilt gegen Haushalt und Ratsche (spec/profiband).
                if (req.url === "/band") {
                    // DIE BAND-MESSUNG: einschwingen (bis der Bau ruht), Proben (das Maximum je Klasse × Pass), dann der
                    // VRAM je Erzeuger, die Szenen-Puffer je Klasse, der Fluss und die GPU-Bank — geurteilt gegen Haushalt
                    // und Ratsche (spec/profiband).
                    // Ein Toggle-Ort (bank) trägt keine Ratsche: das Band bricht VOR dem Messen laut.
                    BAND.ratscheVon(BAND.ladeSpec(b.ort));
                    // DAS GERÄT und DIE SICHT: sie wählen die Ratsche — der Adapter-Text gegen die Muster des Haushalts, der
                    // Kamera-Modus des Stamms; ohne Schlüssel richtet keine Ratsche (das Urteil nennt es `ungemessen`).
                    const hh = BAND.ladeSpec(b.ort).haushalt;
                    const geraetText = await geraetInfo();
                    const kamera = await page.evaluate(() => st.cameraMode);
                    const geraet = { schluessel: BAND.geraetSchluessel(hh, geraetText), text: geraetText };
                    const sicht = BAND.sichtSchluessel(hh, kamera);
                    const bandSpec =
                        geraet.schluessel && sicht
                            ? BAND.ladeSpec(b.ort, { geraet: geraet.schluessel, sicht })
                            : BAND.ladeSpec(b.ort);
                    // DIE STEMPEL-WACHE je Phase: welche Frames den Pool füllen, ohne ihn aufzulösen, steht beim Namen.
                    const w0 = await stempel();
                    const messung = await page.evaluate(bandEinschwingen, {
                        capMs: Number(b.capMs) || 240000,
                        ruhig: Number(b.ruhig) || 30,
                    });
                    const w1 = await stempel();
                    const proben = await page.evaluate(bandProben, { n: Number(b.proben) || 6, zwischen: 20 });
                    const w2 = await stempel();
                    // DER SPEICHER NACH DEM COLLECTOR (`pufferStand`): gemessen wird das Lebende, nicht die Laune des GC.
                    const roh = Object.assign(await pufferStand(false, 1e5), await page.evaluate(() => {
                        // Die Regler-Decke zurück (bandEinschwingen hob sie für die volle Welt).
                        if (window.__bandDecke != null) st.perfTargetMs = window.__bandDecke;
                        window.__bandDecke = null;
                        const pm = st.playerMesh.position;
                        return { spieler: [pm.x, pm.z].map((x) => +x.toFixed(1)), fluss: window.__flussBericht ? __flussBericht() : null };
                    }));
                    const gpu = await page.evaluate(ZL.gpuBank, { n: 12, runden: 3 });
                    const w3 = await stempel();
                    const ue = (a, c) =>
                        a && c && Number.isFinite(c.ueberlauf) ? c.ueberlauf - (a.ueberlauf || 0) : null;
                    const stempelBand = w3
                        ? {
                              einschwingen: ue(w0, w1),
                              proben: ue(w1, w2),
                              bank: ue(w2, w3),
                              seitBoot: w3.ueberlauf,
                              warnung: w3.warnung,
                              spitze: w3.spitze,
                              pool: w3.pool,
                              taeter: w3.taeter,
                              urteil: w3.ueberlauf === 0 && w3.warnung === 0 ? "GRUEN" : "ROT",
                          }
                        : null;
                    const { haushalt, ort } = bandSpec;
                    const ratsche = BAND.ratscheVon(bandSpec);
                    const zensus = BAND.zensusMax(proben);
                    const u = BAND.bandUrteil({
                        zensus,
                        vram: roh.vram,
                        texturen: roh.texturen,
                        gpu: gpu && !gpu.fehler ? gpu : null,
                        haushalt,
                        ratsche,
                        ort,
                        ratscheDatei:
                            bandSpec.ratscheDatei ||
                            `(Gerät ${geraet.schluessel || "? — " + (geraetText || "kein Adapter")} × Sicht ${sicht || "? — " + kamera})`,
                    });
                    // Der Foundry-Kanal dieser Ladung über alle Antwort-Arten (asset · impostor · book …): Platte gegen
                    // Neubau — im Zweit-Boot der Serie die Neubau-Zahl, die der Spieler beim zweiten Start bezahlt.
                    let fl = null;
                    for (const k of Object.values(roh.fluss?.kanal || {})) {
                        fl = fl || { n: 0, platte: 0, mb: 0, platteMb: 0, neuMb: 0 };
                        for (const f of Object.keys(fl)) fl[f] += k[f] || 0;
                    }
                    if (fl) for (const f of ["mb", "platteMb", "neuMb"]) fl[f] = +fl[f].toFixed(1);
                    const am = ort.ortPose ? aktStand : ort.spieler;
                    const amMessort = !!am && Math.hypot(roh.spieler[0] - am[0], roh.spieler[1] - am[1]) <= 8;
                    // DER GESTELLTE ORT (die Orts-Wache, `BAND.ortGestellt`): was beim Zählen wirklich stand — der Ort der
                    // letzten Aufstellung, der Dorf-Zug, der Ort-Takt, die Gier —, nicht nur der Ort, den der Aufruf nennt.
                    const zustand = Object.assign(
                        { ort: aktOrt },
                        await page.evaluate(() => ({
                            dorfZug: window.__anazhAutoSettlement !== false,
                            ortTakt: window.__ortTakt || [],
                            gier: st.yaw,
                        })),
                        { sicht }
                    );
                    Object.assign(u, {
                        kamera: proben.length ? proben[proben.length - 1].kamera : null,
                        spieler: roh.spieler,
                        amMessort,
                        zustand,
                        ortGestellt: BAND.ortGestellt(ort, zustand, aktSicht),
                        geraet,
                        sicht,
                        version: await page.evaluate(() => r.constructor.VERSION),
                        ratscheDatei: bandSpec.ratscheDatei,
                        boot: bootZeile(),
                        messung: Object.assign({ proben: proben.length }, messung),
                        fluss: fl,
                        gpu,
                        stempel: stempelBand,
                        puffer: roh.puffer,
                        unbenannt: zensus.unbenannt,
                        frameMs: proben.map((z) => z.frameMs),
                        programme: proben.length ? proben[proben.length - 1].programme : null,
                        // je Probe die Summe je Pass: die Streuung, aus der die Toleranz der Ratsche kommt
                        proben: proben.map((z) => z.passe),
                    });
                    const datei = zeitAblage(b.datei, "band", "json");
                    ordnerFuer(datei);
                    // Das ROHE der Messung reist mit: `werkbank ratsche` urteilt eine Serie neu (gegen den Haushalt von
                    // heute) und nimmt ihre Hülle — nie einen einzelnen Lauf.
                    Object.assign(u, {
                        echt: ECHT,
                        roh: { zensus: zensus.klassen, vram: roh.vram, texturen: roh.texturen },
                    });
                    jsonSchreiben(datei, u);
                    const sb = stempelBand;
                    return send({
                        urteil: u.urteil,
                        linse: u.linse,
                        stempel: sb,
                        tabelle:
                            BAND.bandTabelle(u) +
                            (sb
                                ? `\nSTEMPEL-POOL ${sb.urteil}: ${sb.seitBoot} verweigerte Abfragen seit Boot (Einschwingen ` +
                                  `${sb.einschwingen} · Proben ${sb.proben} · Bank ${sb.bank}), Warnung ${sb.warnung}, Spitze ` +
                                  `${sb.spitze}${sb.pool ? "/" + sb.pool.max : ""}` +
                                  (sb.taeter && Object.keys(sb.taeter).length
                                      ? " — Täter: " +
                                        Object.entries(sb.taeter)
                                            .sort((x, y) => y[1] - x[1])
                                            .slice(0, 4)
                                            .map(([k, n]) => `${k} ${n}`)
                                            .join(" · ")
                                      : "")
                                : "\nSTEMPEL-POOL: kein Pool (kein timestamp-query)"),
                        datei,
                    });
                }
                // DER ZIEL-ZENSUS (scripts/lib/ziel-zensus.cjs `zensusDer`, EIN Leser mit gate:ziel-zensus): n Frames der Bank-Runde,
                // jede Textur mit Erzeuger, Schreibern und Lesern je Pass, der Inhalt der Farb-Texturen zurück → das Urteil über die
                // Täter-Klassen. Den Schmuggel (je Klasse ein Täter, beim Namen rot, danach restlos fort) trägt die EINE Wand
                // gate:ziel-zensus — bis 31.10. stand hier sein Zwilling mit 5 der 6 Täter, den kein Befehl rief.
                if (req.url === "/ziele") {
                    const { z, lesen, u } = await ZZ.zensusDer(page, Number(b.n) || 12);
                    if (!z || z.fehler) return send({ fehler: z?.fehler || "keine Antwort", rot: u.rot });
                    const datei = zeitAblage(b.json, "ziele", "json");
                    jsonAb(datei, { zensus: z, lesen, urteil: u });
                    return send({ ok: u.rot.length === 0, tabelle: ZZ.zielTabelle(u, z), rot: u.rot, datei });
                }
                // DIE GPU-ZERLEGUNG (scripts/lib/zerlege-linse.cjs): Inventur (ein Zähl-Frame + Pass-Baum + Frame-Anatomie) →
                // Schalter aus dem echten Weg → ABBA je Schalter mit der Bank-Runde → Beleg je Schalter → Tabelle.
                if (req.url === "/zerlegen") {
                    const n = Number(b.n) || 12;
                    const runden = Math.max(4, Number(b.runden) || 4);
                    const kette = ZL.KETTE.map((x) => x.uniform);
                    let last = null;
                    // der Pool beginnt leer: die Aufnahmen einer Linse davor ließen ihn voll (Radeon nach `licht --kontakt`: Spitze
                    // 2048/2048, die ersten Bank-Bilder der Zerlegung ohne Abfrage, STEMPEL-POOL ROT 30)
                    await page.evaluate(() => st.renderer.resolveTimestampsAsync("render"));
                    const zw0 = await stempel();
                    if (b.selbsttest) {
                        await page.evaluate(() => {
                            window.__zerlegeVorSelbst = __zerlegeZustand();
                        });
                        last = await seite("__zerlegeLast", {
                            an: true,
                            iter: Number(b.last) || 96,
                        });
                        if (!last || last.fehler) return send(Object.assign({ fehler: "Selbsttest-Last" }, last || {}));
                    }
                    try {
                        const inv = await seite("__zerlegeInventur", { n, kette });
                        if (inv.fehler) return send(inv);
                        const { haushalt } = BAND.ladeSpec();
                        const sch = ZL.zerlegeSchalter(inv, haushalt, {
                            nur: b.nur ? String(b.nur).split(",") : null,
                            unbekannteImmer: !!b.selbsttest,
                        });
                        const roh = await seite("__zerlegeMessen", {
                            schalter: sch.schalter,
                            n,
                            runden,
                            bilder: !!b.bilder,
                        });
                        if (roh.fehler) return send(roh);
                        // Die Bilder des Belegs (Ausgabe-Pfad, AN einmal, AUS je Schalter) in den Ordner, nie ins JSON.
                        let ordner = null;
                        if (b.bilder) {
                            ordner = path.resolve(
                                typeof b.bilder === "string"
                                    ? b.bilder
                                    : ablage(`zerlegen-${Date.now()}`)
                            );
                            fs.mkdirSync(ordner, { recursive: true });
                            const schreibe = (name, png) =>
                                pngDatei(path.join(ordner, name), png);
                            if (roh.bildAn) schreibe("00-an.png", roh.bildAn);
                            delete roh.bildAn;
                            roh.schalter.forEach((e, i) => {
                                if (e.beleg?.bild) {
                                    schreibe(
                                        `${String(i + 1).padStart(2, "0")}-${e.id.replace(/[^a-z0-9_-]+/gi, "_")}-aus.png`,
                                        e.beleg.bild
                                    );
                                    delete e.beleg.bild;
                                }
                            });
                        }
                        const a = ZL.zerlegeAuswerten(roh, sch.schalter);
                        // DIE KLASSEN DES SZENEN-PASSES BUCHEN (werk26; Fund diaet3 98cf89ffaf): die Zeilen der Zerlegung gehen in das Gedächtnis
                        // der Scheibe (stamm/dirigent-regler.js `_gpuKlasseBuchen`) — `/akt.leistung.bild_kosten.gpu` nennt bau · bewohner ·
                        // nahWiese · baum · boden mit ihrer ms je Bild und ihrem Alter statt „ungemessen“
                        a.gebucht = await page.evaluate((z) => (typeof anazhRealm._gpuKlasseBuchen === "function" ? anazhRealm._gpuKlasseBuchen(z) : null), a.zeilen.map((z) => ({ id: z.id, deltaMs: z.deltaMs }))).catch(() => null); // prettier-ignore
                        let selbst = null;
                        if (last) {
                            await seite("__zerlegeLast", { an: false });
                            last.weg = true;
                            const inv2 = await seite("__zerlegeInventur", { n: 3, kette });
                            const zurueck = await page.evaluate(() =>
                                __zerlegeVergleich(window.__zerlegeVorSelbst, __zerlegeZustand())
                            );
                            const z = a.zeilen.find((x) => x.id === "pass:zerlege-selbsttest");
                            const toleranzMs = +Math.max(1, 0.35 * last.alleinMs).toFixed(2);
                            selbst = {
                                iter: last.iter,
                                ziel: last.ziel,
                                alleinMs: last.alleinMs,
                                alleinWerte: last.alleinWerte,
                                deltaMs: z ? z.deltaMs : null,
                                streuungMs: z ? z.streuungMs : null,
                                // die Stempel-Probe: was der r184-Pass-Stempel von dieser bekannten Last sieht
                                stempelMs: a.stempelJePass ? a.stempelJePass["zerlege-selbsttest"] : null,
                                toleranzMs,
                                gefunden: !!z,
                                plausibel:
                                    !!z &&
                                    Math.abs(z.deltaMs - last.alleinMs) <= toleranzMs &&
                                    z.deltaMs > 2 * z.streuungMs,
                                verschwunden: !inv2.passe.some((p) => p.name === "zerlege-selbsttest"),
                                zurueck,
                            };
                            selbst.urteil =
                                selbst.gefunden && selbst.plausibel && selbst.verschwunden && !zurueck.length
                                    ? "GRUEN"
                                    : "ROT";
                        }
                        // Die Stempel der Zerlegung gelten nur ohne verweigerte Abfrage in ihrer Dauer (`__stempelWache`).
                        const zw1 = await stempel();
                        const stempelZ =
                            zw0 && zw1
                                ? {
                                      imZerlegen: zw1.ueberlauf - (zw0.ueberlauf || 0),
                                      seitBoot: zw1.ueberlauf,
                                      warnung: zw1.warnung,
                                      spitze: zw1.spitze,
                                      pool: zw1.pool,
                                  }
                                : null;
                        const datei = zeitAblage(b.json, "zerlegen", "json");
                        jsonAb(datei, {
                            echt: ECHT,
                            boot: bootZeile(),
                            inventur: inv,
                            schalter: sch,
                            auswertung: a,
                            roh,
                            selbsttest: selbst,
                            stempel: stempelZ,
                        });
                        let tabelle = ZL.zerlegeTabelle(a, inv, sch);
                        tabelle += `\n\nGEBUCHT in /akt.leistung.bild_kosten.gpu: ${a.gebucht == null ? "nichts — die Welt trägt `_gpuKlasseBuchen` nicht (Code vor bild-diaet 3)" : `${a.gebucht} Klasse(n) des Szenen-Passes`}`; // prettier-ignore
                        if (selbst)
                            tabelle +=
                                `\n\nSELBSTTEST ${selbst.urteil}: eingeschmuggelter Vollbild-Pass (${selbst.iter} Runden sin/cos, ` +
                                `${selbst.ziel.join("×")}) allein ${selbst.alleinMs} ms, als Posten pass:zerlege-selbsttest ` +
                                `${selbst.gefunden ? selbst.deltaMs + " ± " + selbst.streuungMs + " ms" : "NICHT GEFUNDEN"} ` +
                                `(Toleranz ± ${selbst.toleranzMs} ms: ${selbst.plausibel ? "plausibel" : "NICHT plausibel"}); ` +
                                `ohne ihn: Posten ${selbst.verschwunden ? "verschwunden" : "NOCH DA"}, Zustand ` +
                                `${selbst.zurueck.length ? "NICHT zurück (" + selbst.zurueck.join(" · ") + ")" : "zurück"}` +
                                `\nSTEMPEL-PROBE: der r184-Pass-Stempel derselben Last zeigt ${selbst.stempelMs} ms ` +
                                `(${selbst.stempelMs != null && selbst.alleinMs ? Math.round((100 * selbst.stempelMs) / selbst.alleinMs) : "–"} % ` +
                                "ihrer Kosten allein) — so viel Fragment-Arbeit sehen die Stempel dieses Geräts";
                        if (stempelZ)
                            tabelle +=
                                `\nSTEMPEL-POOL ${stempelZ.imZerlegen === 0 ? "GRUEN" : "ROT"}: ${stempelZ.imZerlegen} verweigerte ` +
                                `Abfragen in der Zerlegung (seit Boot ${stempelZ.seitBoot}, Warnung ${stempelZ.warnung}), Spitze ` +
                                `${stempelZ.spitze}${stempelZ.pool ? "/" + stempelZ.pool.max : ""}`;
                        const ok =
                            !a.zurueck.length &&
                            !a.fenster.some((e) => !e.geschluckt) &&
                            a.zeilen.every((z) => z.geschaltet !== false) &&
                            (!selbst || selbst.urteil === "GRUEN") &&
                            (!stempelZ || stempelZ.imZerlegen === 0);
                        return send({
                            tabelle,
                            ok,
                            datei,
                            ordner,
                            selbsttest: selbst,
                            stempel: stempelZ,
                        });
                    } finally {
                        if (last && !last.weg) await seite("__zerlegeLast", { an: false });
                    }
                }
                // DIE EINE SPUR (CDP-Trace) um den Lauf (`ZL.lauf`, scripts/lib/zerlege-linse.cjs), nur im Mess-Fenster: die Belegung liest den Faden (`BELEGUNG_SPUR`,
                // `belegungAuswerten`), Profil und Hänger-Linse lesen Stichproben aus derselben Spur (`HL.spurProfil`) — nie ein
                // zweites Instrument; ein langer Hänger-Lauf nimmt nur Marken, Stichproben und die Aufträge des GPU-Prozesses
                // (`gpu`: eine Leine ohne Auftrag der Seite heißt nach ihm) — der Faden voll sprengt den Puffer.
                const laufMitSpur = async (k, kategorien) => {
                    const cdp = await page.target().createCDPSession(), ev = [];
                    cdp.on("Tracing.dataCollected", (e) => e.value.forEach((x) => ev.push(x)));
                    let an = false, o;
                    spur.an = () => cdp.send("Tracing.start", { traceConfig: { includedCategories: kategorien } }).then(() => (an = true));
                    try {
                        o = await page.evaluate(ZL.lauf, Object.assign({ regler: b.regler || "voll", tiere: b.tiere || "halten", wetter: b.wetter, spur: true }, k));
                    } finally {
                        spur.an = null;
                        const komplett = an && new Promise((r) => cdp.once("Tracing.tracingComplete", r));
                        if (an) await cdp.send("Tracing.end").then(() => komplett);
                        await cdp.detach();
                    }
                    return { o, ev };
                };
                // DER BODEN DES GERÄTS (w27-belegung-boden, `ZL.bodenAuswerten`): vor dem Lauf die LEERE WebGPU-Leinwand in einer zweiten
                // Seite DESSELBEN Browsers (dieselben Schalter, derselbe Ursprung), so groß wie die Leinwand des Spiels, mit derselben Spur
                // — 2 s Anlauf, `sek` s gemessen. Scheitert sie, trägt der Boden den Grund beim Namen, und die Belegung steht UNGEMESSEN.
                const bodenMessen = async (sek = 6) => {
                    let p = null;
                    try {
                        const masse = await page.evaluate(() => ["width", "height"].map((k) => document.getElementById("world-canvas")[k]));
                        p = await browser.newPage();
                        if (page.viewport()) await p.setViewport(page.viewport());
                        await p.goto(`${ECHT ? echtSeite() : `http://127.0.0.1:${SEITEN_PORT}`}/cores.manifest.json`);
                        await p.bringToFront();
                        await p.evaluate(ZL.bodenLeinwand, masse);
                        await sleep(2000);
                        const cdp = await p.target().createCDPSession(), ev = [];
                        cdp.on("Tracing.dataCollected", (e) => ev.push(...e.value));
                        await cdp.send("Tracing.start", { traceConfig: { includedCategories: ZL.BELEGUNG_SPUR } });
                        await sleep(sek * 1000);
                        const komplett = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
                        await cdp.send("Tracing.end").then(() => komplett);
                        return Object.assign(ZL.bodenAuswerten(ev), { leinwand: masse, sek });
                    } catch (e) {
                        return { quelle: "leere WebGPU-Leinwand", fehler: fehlerText(e).split("\n")[0] };
                    } finally {
                        if (p) await p.close().catch(() => {});
                        await page.bringToFront();
                    }
                };
                const PROBEN = ["blink.user_timing", "disabled-by-default-v8.cpu_profiler", "gpu"];
                if (req.url === "/lauf") {
                    const boden = await bodenMessen();
                    const { o, ev } = await laufMitSpur(
                        { sek: Number(b.sek) || 20, ein: b.ein != null ? Number(b.ein) : 30, ruhe: Number(b.ruhe) || 0, regler: b.regler || "frei", wandern: b.wandern, luecke: Number(b.luecke) || 0 },
                        ZL.BELEGUNG_SPUR
                    );
                    o.belegung = ZL.belegungAuswerten(ev, { boden });
                    o.stempel.warnung = stempelWarnung.n;
                    if (o.wetterHalt) o.wetterHalt = wetterUrteil(o.wetterHalt);
                    return send(Object.assign(o, { fehler: fehler.slice(-5) }));
                }
                // DIE HÄNGER-LINSE (scripts/lib/haenger-linse.cjs): der echte Lauf (`ZL.lauf`, `k.haenger`) mit den Stichproben der
                // Spur (1 ms), je Frame über der Schwelle die Ursache beim Namen (TAKT · NEBEN · GC · GPU und die Engstelle);
                // `spitze` urteilt die Takt-Spitze (`takt`), `wandern: bahn` geht die Bahn der OMEN-Zellen „geht".
                if (req.url === "/haenger") {
                    const { o: l, ev } = await laufMitSpur({
                        sek: Number(b.sek) || 120,
                        ein: b.ein != null ? Number(b.ein) : 10,
                        tiere: b.tiere || "frei",
                        wandern: b.wandern || "aus",
                        probe: !!b.probe,
                        haenger: true,
                    }, PROBEN);
                    const roh = Object.assign(l.haenger, { bahnM: l.bahnM, wandern: b.wandern, wetterHalt: wetterUrteil(l.wetterHalt) });
                    const sp = HL.spurProfil(ev);
                    const a = HL.linseWerten(roh, sp, b);
                    const datei = zeitAblage(b.json, b.spitze ? "takt" : "haenger", "json");
                    jsonAb(datei, Object.assign({ echt: ECHT, boot: bootZeile() }, a));
                    // Das ROHE (Takte + Stichproben der Spur) daneben: `haenger --auswerten <roh>` urteilt es neu, ohne Welt
                    fs.writeFileSync(datei.replace(/\.json$/, "") + ".roh.json", JSON.stringify({ roh, spur: sp }));
                    const { tabelle, befunde, cpuMs, taeter } = a;
                    return send({ tabelle, befunde, cpuMs, taeter, wetterHalt: roh.wetterHalt, datei });
                }
                if (req.url === "/licht") {
                    // die Uhr der Zelle (`licht --uhr u`, die Zellen am Spawn mit `b.uhr`): die Bühne steht zu ihr, ohne Uhr Mittag
                    const o = await seite("__lichtBilanz", { uhr: b.uhr });
                    // DIE MESSUNG IN DIE SOLL-TAFEL (`licht --ist <id>`, als Block der Zellen am Spawn mit `b.messung`): E an der waagrechten
                    // Karte, alle Lichter und nur die Umgebung (der Himmel), unter der Uhr der Bühne (K5 liest das Soll ihrer Uhr)
                    const me = {
                        werkzeug: "licht",
                        datum: new Date().toISOString(),
                        stand: { sha: gitStand() },
                        geraet: { adapter: await page.evaluate(() => __abnahmeMessen({}).geraet.adapter) },
                        uhr: o.uhr,
                        E_alle: o.alle?.oben?.E,
                        E_umgebung: o.umgebung?.oben?.E,
                        // die senkrechten Karten im Himmel allein (D3): zum Körper des Richtlichts und von ihm weg (`umgebungAzimut`)
                        E_umgebung_zurSonne: o.umgebung?.zurSonne?.E,
                        E_umgebung_vonSonne: o.umgebung?.vonSonne?.E,
                        // je Licht-Art die waagrechte Karte mit der Umgebung (die Variante trägt sie, `scene.environmentNode`): der Täter
                        // der Nacht beim Namen — der Mond (Ambient und Hemi fielen in licht-eine-skala)
                        E_richt: o.DirectionalLight?.oben?.E,
                        // die Farbe an der waagrechten Karte (linear): das Richtlicht mit der Umgebung und die Umgebung allein (`mondTon`)
                        L_richt: o.DirectionalLight?.oben?.L,
                        L_umgebung: o.umgebung?.oben?.L,
                        // die Sonne (nachts unter dem Horizont: dann trägt der Mond das Richtlicht)
                        sonnenRichtung: o.sonnenRichtung,
                    };
                    if (b.ist) o.ist = sollIstSchreiben(b.ist, me);
                    if (b.messung) o.messung = me;
                    return send(o);
                }
                if (req.url === "/reload") {
                    await lade(b.grund && b.grund.klasse ? { ...b.grund, autor: akt && akt.autor } : { klasse: LADE_KLASSE_OHNE, text: "/reload ohne Grund", autor: akt && akt.autor });
                    await loopAus();
                    return send({ neu: true, ankunft: await ankunftLesen(), ...(akt && akt.raum ? { raum: akt.raum } : {}) });
                }
                // DIE TÜR ÜBERGIBT SICH (`start --uebergabe`, werk 7): ein Akt der Tür — was vor ihm in der Reihe stand, fuhr zu Ende; was
                // hinter ihm wartet, fällt LAUT mit der Nummer des neuen Prozesses (nie still). Die alte Tür gibt ihren Stand ab (der Kopf der
                // Welt, was sie trägt, die Tausche seit dem Laden, das Gedächtnis je Autor, die Heilungen, die Ladungen), schließt Tür und
                // Seiten-Server, nimmt die Hörer ihres Endes ab, löst den Browser und endet 0 — der neue lauscht im selben Augenblick
                if (req.url === "/uebergabe") {
                    // DIE EPOCHE (tuer10, scripts/lib/tuer-uebergabe.cjs `tuerAbgabeDarf`): die Tür gibt nur an das Kind ab, das für SIE kam —
                    // ein zweites Kind derselben Lage (Fall 8.12. 23:52) erhält ein Wort, die Tür bleibt, wie sie ist
                    const TUA = require("./tuer-uebergabe.cjs");
                    const epoche = TUA.tuerAbgabeDarf({ pid: process.pid, abgegeben: heil.abgegeben || null, von: (boot.uebernahme && boot.uebernahme.von) || null, wartend: tuer.reihe.length, wartendNr: tuer.reihe.map((a) => `${a.nr} ${a.autor || "?"}`) }, b); // prettier-ignore
                    if (!epoche.darf) return console.log(`[tür] ÜBERGABE ABGEWIESEN: ${epoche.wort}`), send({ fehler: `/uebergabe: ${epoche.wort}` });
                    // (platz8, A134) die Abgabe ohne Abnehmer (tuer-uebergabe.cjs `abgabeOhneAbnehmer`): starb das Kind in der Reihe, gibt die Tür nicht ab
                    const ohne = TUA.abgabeOhneAbnehmer({ pid: b.pid, leitung: !req.socket.destroyed });
                    if (ohne) return console.log(`[tür] ÜBERGABE ABGEWIESEN: ${ohne} — die Tür bleibt`), send({ fehler: `/uebergabe: ${ohne}` });
                    // (platz7, A151) der Stand steht, BEVOR die Tür sich abgibt: wirft sein Bau, bleibt sie ganz die alte (:4496 20:17 warf
                    // zwischen `heil.abgegeben = b.pid` und `send` die Reise der Wartenden, die Tür hing 40 min in „übergibt sich“)
                    const stand = { pid: process.pid, welt: { kopf: welt.kopf, ladeKopf: welt.ladeKopf, lebt: !!welt.lebt, geteilt: !!welt.geteilt, linie: welt.linie || null }, weltTraegt: [...weltTraegt], kaltFracht: [...kaltFracht], tauschSeitLaden, tuer: SCHRITT_LIB.tuerGedaechtnis(tuer, speicher.orte, tuerWiederkehr), heilN: heil.n, ort: heil.ort || null, adresse: heil.adresse || null, blick: heil.blick || null, ladungen: boot.ladungen, ladeBuch: boot.ladeBuch, schirmBuch: boot.schirmBuch, serieNeu: boot.serieNeu, abgewiesen: tuer.reihe.map((a) => a.nr), aufruf: boot.aufruf, kopf: boot.kopf || null, code: boot.code || null, wegeFremd: WERKBANK_NAMEN.TUER_WEGE ? WERKBANK_NAMEN.TUER_WEGE.buch() : [] }; // prettier-ignore
                    heil.ende = true; // die Heilung gehört jetzt dem neuen Prozess
                    heil.abgegeben = b.pid;
                    abgabeWacheStellen(b.pid);
                    try {
                        if (epoche.wort) console.log(`[tür] ÜBERGABE: ${epoche.wort}`);
                        // die wartenden Akte reisen (platz8, A134): jeder mit Leitung erhält die Zeile der Brücke, sein Rufer geht an den
                        // Nachfolger; der eigene Akt der Tür (Heilung, Werkzeuge) fällt nur aus der Reihe (`abgabeReisen`)
                        const ab = tuer.reihe.splice(0);
                        const laute = ab.map((a) => TUA.abgabeLaut(b.pid, akt.nr, a.nr));
                        TUA.abgabeReisen(ab, laute);
                        const abNerv = TUA.abgabeTraegtHaelt(laute);
                        if (abNerv) { const t = `NERV ${abNerv.ort}: ${abNerv.vorher} → ${abNerv.jetzt} (Schwelle ${abNerv.schwelle}) · Täter scripts/lib/tuer-uebergabe.cjs abgabeLaut`; tod(t); void page.evaluate((x) => r._bruchMelden(x), t).catch(() => {}); } // prettier-ignore
                        // die Tür nimmt sich zurück, wenn die Leitung des Kindes vor dem Stand schließt (sein Prozess starb oder gab auf)
                        res.on("close", () => {
                            const zurueck = res.writableFinished ? null : TUA.abgabeOhneAbnehmer({ pid: b.pid, leitung: false });
                            if (zurueck) abgabeZurueck(`${zurueck} — Übergabe-Akt ${akt.nr} fiel, ${ab.length} gereiste Akte rufen sie erneut`, b.pid);
                        });
                        res.on("finish", () => {
                            if (heil.abgegeben !== b.pid) return console.log(`[tür] der Stand ging an ${b.pid}, doch die Tür nahm sich vorher zurück — sie dient weiter`); // prettier-ignore
                            heil.geloest = true; // (platz5) die EINE gewollte Lösung des Browsers: erst jetzt heißt sein Riss „abgegeben“
                            clearInterval(heil.abgabeUhr);
                            if (tuerSchein) tuerSchein.ende(`Übergabe an den Prozess ${b.pid}`, { nachfolger: b.pid }); // der Schein endet sauber, erst wenn der Stand ging; der Nachfolger schreibt ihn weiter
                            seiten.close();
                            // (platz51 18.12., A239) DER DRAIN: die Tür lauscht nicht mehr (der Nachfolger bindet den Port), doch wer schon
                            // drin ist, bekommt seine Zeile der Brücke (`heil.abgegeben` → `abgabeLaut`), bevor die Leitungen fallen — vorher
                            // riss `closeAllConnections` sie im selben Takt (integriere fluss 09:27: `/fahrt` ECONNRESET nach 44 ms, drei
                            // Felder ROT). Band: Envoy hot restart (2024) — der alte Prozess leert seine Leitungen, statt sie zu kappen; ≤ 2 s
                            const leer = new Promise((ja) => steuer.close(() => ja()));
                            steuer.closeIdleConnections();
                            tod(`ÜBERGABE an den Prozess ${b.pid}: Tür und Seiten-Server zu, der Browser lebt bei ihm weiter`);
                            const drain = Promise.race([leer, new Promise((ja) => setTimeout(ja, 2000))]);
                            Promise.all([browserAbgeben(browser).catch(() => {}), drain]).finally(() => (steuer.closeAllConnections(), process.exit(0))); // prettier-ignore
                        });
                        return send({ uebergabe: stand });
                    } catch (e) {
                        abgabeZurueck(`die Abgabe an ${b.pid} warf vor dem Stand: ${String((e && e.message) || e).split("\n")[0]}`, b.pid);
                        throw e;
                    }
                }
                if (req.url === "/stop") {
                    heil.ende = true; // ein gewollter Tod heilt nie
                    send({ stop: true });
                    // Ports SOFORT frei geben (sonst fände ein Neustart :4489 noch belegt).
                    seiten.close();
                    steuer.close();
                    // Eine tote Seite lässt close() werfen — der catch unten sendete dann ein zweites Mal
                    // (ERR_HTTP_HEADERS_SENT) und riss den Prozess ohne Chrome-Abbau herunter.
                    // das Scratch-Profil stirbt mit dem Browser (welt-boot `startePuppeteer`), ein benanntes (`--serie`) bleibt
                    await browser.close().catch((e) => tod("close: " + (fehlerText(e))));
                    process.exit(0);
                }
                // DIE HEISSEN WEGE DER TÜR (reise1, `tuerWegeLader`): jeder Ruf liest die aktuelle Fassung — der Akt (eigener oder, im Akt
                // gerufen, der haltende) und die Werkzeuge der Tür reisen als Kontext mit; der Weg selbst hält keinen Zustand
                const W = tuerWege().wege();
                if (Object.prototype.hasOwnProperty.call(W, req.url)) {
                    const wa = akt || (imAkt ? tuer.halter : null);
                    if (!wa) return send({ fehler: `${req.url}: ein Weg der Tür läuft nur als Akt` });
                    const kontext = { page, akt: wa, port: PORT, root, innen: (weg, last) => imAktRuf(wa, weg, last), restMs: () => aktRestMs(wa, Date.now(), UMZUG_WEG.test(wa.weg || "") ? ZUG_HART_MS : TUER_HALT_MS), ablage, dingText: SCHAU_DING_TEXT, nahM: SCHAU_NAH_M, pngLesen: AU.pngLesen, abgebrochen: () => !!lauf.tot, log: (z) => console.log(`[tür] Akt ${wa.nr} (${wa.autor} · ${req.url.slice(1)}) ${z}`) }; // prettier-ignore
                    return send(Object.assign(await W[req.url](kontext, b), { tuerWege: tuerWege().bild() }));
                }
                send({ fehler: "unbekannter Weg " + req.url });
            } catch (e) {
                // der Zug, den die Tür frisch lud (`zugFrisch`): die Welt ist ganz, am Ziel des Baums — kein Fehler des Tauschs
                if (akt && akt.frisch) return send({ neuGeladen: true, neuLaden: akt.frisch, stehtMs: Date.now() - akt.seit });
                // der Fehler mit seinen ersten Rahmen (der Täter beim Namen, nicht nur die Meldung)
                send({
                    fehler: fehlerText(e).split("\n")[0],
                    stapel: String(e?.stack || "")
                        .split("\n")
                        .slice(1, 5)
                        .map((s) => s.trim()),
                    ...(akt && Array.isArray(akt.schritte) ? { schritte: akt.schritte } : {}),
                });
            } finally {
                lauf.fertig = true;
                lauf.endet();
                const haupt = lauf.wache ? lauf.wache.max : 0;
                wache.aus(lauf.wache);
                if (totArbeit.delete(lauf) && lauf.tot) console.log(`[abbruch] ${lauf.weg}${lauf.name ? " " + lauf.name : ""}: endete ${((Date.now() - lauf.tot) / 1000).toFixed(1)} s nach dem Tod des Rufers`);
                // DER AKT ENDET: die Seite trägt seinen Namen nicht weiter, der Nächste der Reihe tritt ein
                if (akt) {
                    if (akt.art === "aendert") (puls.aktEnde = Date.now()), (puls.letzterAkt = { nr: akt.nr, autor: akt.autor, was: akt.was, ende: puls.aktEnde }); // danach lädt die Seite: ihr Stau ist kein Tod (`bildUrteil`), ihr Ladeschirm trägt den Akt (`schirmBuchen`)
                    if (!akt.verwaist)
                        await page
                            .evaluate(() => {
                                window.__werkAkt = null;
                            try {
                                sessionStorage.removeItem("werkAkt");
                            } catch {}
                        })
                        .catch(() => {});
                    // DIE WELT LEBT ZWISCHEN DEN AKTEN (`welt.lebt`, die Folge sagt es): die Bühne des Akts geht (`__buehneAus`: der Tag
                    // geht, das Jahr läuft, das Wetter zieht) und der Loop läuft — bis hier stand die Meister-Welt nach dem ersten Bild
                    // für immer auf Mittag (4.12. 14:42: Uhr 0,5 über 37 s, Tag-Länge 1e12, Saison fest, Halt −1e9)
                    // — auch nach dem Umzug (`umstellen`, `reload`; koordinator 4.12.: nach `umstellen --ort` stand die Welt der Folge auf
                    // „Zeit 12:00“, die Uhr floss nicht): wer die Welt umzieht, gibt sie lebend zurück — an EINER Stelle, `tuerAus`
                    // (`loopGabe`, fluss 30: bis hier gab ein Akt, der an der Frist endete, den Loop nie zurück)
                    // DER SPEICHER LIEST NACH DER TÜR (fluss 24; Meister 5.12.: „Akt 449 endet nach 8,5 s“ — die Heap-Lesung je Isolat
                    // und ihr Aufräumen hielten die Tür bis 5 s nach dem Ende der Arbeit): der Nächste tritt ein, dann steht die Zeile
                    const dauer = ((Date.now() - akt.seit) / 1000).toFixed(1);
                    // DIE PACHT NACH DEM AKT (A48, `gliedNach`): Tausch, Sprung, `paar auf` öffnen sie, jeder eigene Akt verlängert, Zurück schließt
                    tuer.glied = tuerWege().modul().gliedNach(tuer.glied, { autor: akt.autor, weg: akt.weg, zurueck: !!(b && b.zurueck), zu: !!(b && b.zu), tuer: !!(b && b.tuer) }, Date.now()); // prettier-ignore
                    tuerAus(akt);
                    // DIE TÜR JE MACHER (fluss 39, scripts/lib/schritt.cjs `tuerAkt`): der Halt bucht sich am Eintrag des Autors — eine Reihe
                    // von Fragen ohne Tausch steht vorn in SEINER nächsten Antwort (`prozessWunden`), die Sekunden im Leitstand je Macher
                    if (SCHRITT_LIB.tuerAkt(tuer.schritte, akt.autor, akt.artAkt === "studio" ? "/studio" : akt.weg, Date.now() - akt.seit, Date.now())) prozessSchreiben(tuer); // prettier-ignore
                    const sz = await speicherZeile(akt);
                    console.log(`[tür] Akt ${akt.nr} endet nach ${dauer} s${lauf.tot ? " (der Rufer ging mitten im Akt)" : ""}${haupt >= WACHE.pingMs ? ` · Haupt-Faden ${(haupt / 1000).toFixed(2)} s` : ""}${sz}`); // prettier-ignore
                }
            }
        });
    });
    // DIE ÜBERGABE (werk 7): erst jetzt, da alles bereit steht, gibt die alte Tür ab — die Lücke ist ihr Schließen bis zu diesem Lauschen
    // (EADDRINUSE heißt: sie schließt noch, der Versuch kommt nach 5 ms wieder, höchstens 5 s)
    const lauscheBis = (srv, port) =>
        new Promise((ja, nein) => {
            const t0 = Date.now();
            const versuch = () => {
                srv.once("error", (e) => (e.code === "EADDRINUSE" && Date.now() - t0 < 5000 ? setTimeout(versuch, 5) : nein(e)));
                srv.listen(port, "127.0.0.1", () => (srv.removeAllListeners("error"), ja()));
            };
            versuch();
        });
    if (UEBERGABE) {
        // das Kind nennt die Tür, für die es kam (`von`, die Epoche: der Prozess, den sein Übergeber in `/status` sah) und den Kopf, den es trägt
        const von = Number(process.env.WERKBANK_UEBERGABE_VON) || null;
        delete process.env.WERKBANK_UEBERGABE_VON; // die Epoche gilt diesem einen Ruf, nie einem Kind dieses Prozesses
        // (A134) die Tür älteren Codes (tuer-uebergabe.cjs `abgabeAltWahl`): das Kind wartet verbunden, ruft im Blick der leeren Reihe und
        // nimmt eine Abweisung der Reihe als nächsten Versuch — gezählte Blicke à 250 ms bis UEBERGABE_ALT_MS, nie die Wanduhr
        const TU = require("./tuer-uebergabe.cjs");
        const abgeben = () => werkbankRuf(PORT, "/uebergabe", { pid: process.pid, von, kopf: boot.kopf || null });
        let u = null;
        for (let n = 0, versuche = 0; ; n++) {
            const a = await werkbankRuf(PORT, "/akt").catch(() => null);
            const wahl = TU.abgabeAltWahl(a);
            if (wahl === "neu" || wahl === "rufe" || n * 250 >= TU.UEBERGABE_ALT_MS) {
                u = await abgeben().catch((e) => ({ fehler: String((e && e.message) || e) }));
                versuche++;
                if (wahl !== "rufe" || !TU.abgabeAltNochmal(u) || n * 250 >= TU.UEBERGABE_ALT_MS) {
                    if (versuche > 1) console.log(`WERKBANK ÜBERGABE an der Tür älteren Codes nach ${versuche} Versuchen in ${Math.round((n * 250) / 1000)} s: ${u && u.uebergabe ? "sie gab ab" : "sie gab nicht ab"}`); // prettier-ignore
                    break;
                }
            }
            await sleep(250);
        }
        const tAb = Date.now();
        // die alte Tür gab nicht ab (eine zweite Übergabe zugleich, ein Akt hält sie): dieser Prozess löst nur seine Leitung und geht —
        // die Welt bleibt beim alten Halter, nie ein halber Zustand (welt-boot `anhaengen`: der Besitz beginnt erst mit der Abgabe)
        if (!u.uebergabe) {
            await browserAbgeben(browser).catch(() => {});
            throw new Absage(`start --uebergabe: die alte Tür gab nicht ab, die Welt bleibt bei ihr — ${String(u.fehler || JSON.stringify(u)).slice(0, 300)}`, { hilfe: "" }); // prettier-ignore
        }
        browser.besitzen(); // erst jetzt: der Chrome gehört diesem Prozess (Besitzer-Datei, Ende)
        if (!ECHT) await lauscheBis(seiten, SEITEN_PORT);
        await lauscheBis(steuer, PORT);
        const lueckeMs = Date.now() - tAb;
        const A = u.uebergabe;
        Object.assign(welt, A.welt);
        for (const [k, v] of A.weltTraegt) weltTraegt.set(k, v);
        // DIE WELT STEHT AUCH NACH DER ÜBERGABE (Koordinator 16.12., :4496 13:17: sieben Dateien getauscht, der Rand lieferte jedem Abruf die
        // Linie, die Entwurf-Seite blieb am alten sha, der Tausch meldete Erfolg): nur das Ende eines Ladens setzte `weltSteht`, eine
        // übernommene Seite lädt nie. Die Seite selbst sagt es; lädt sie gerade, setzt es ihr `load` oben
        weltSteht.ja = await page.evaluate(() => document.readyState === "complete").catch(() => false);
        tauschSeitLaden.splice(0, tauschSeitLaden.length, ...A.tauschSeitLaden);
        // EIN TAUSCH GEHÖRT DER WELT, NICHT DEM PROZESS DER TÜR (platz8, A134): die lebenden Texte der Wege reisen mit Autor und Baum
        if (A.wegeFremd && A.wegeFremd.length) console.log(`[tür] ${tuerWege().nimm(A.wegeFremd)}`);
        for (const [k, v] of A.kaltFracht || []) kaltFracht.set(k, v);
        // die kalte Fracht reist mit (werk29): der neue Server liefert sie weiter
        // DAS GEDÄCHTNIS IN EINEM GEFÄSS (werk10, schritt.cjs `tuerGedaechtnis`): Nummer, Autoren, IPERKA-Stände mit Blättern, Dauern, Orte,
        // Wiederkehren — dieselben Felder wie der Schein; die Tür vor werk10 reichte die Orte daneben (`speicherOrte`), ohne Wiederkehren
        const G = { orte: A.speicherOrte, ...A.tuer };
        const kamen = SCHRITT_LIB.gedaechtnisNimm(tuer, G, true);
        tuerWiederkehr = (G.wiederkehr || []).filter((t) => Date.now() - t < 600e3);
        heil.n = A.heilN;
        // der Ort des Spielers reist mit (werk9): die erste Ladung nach der Übergabe stellt ihn dorthin, nie an den Ursprung
        if (ladeOrtPaar(A.ort)) [heil.ort, heil.blick, heil.adresse] = [A.ort, ladeOrtPaar(A.blick) ? A.blick : null, A.adresse || null];
        heil.bereit = true; // erst jetzt hält kein Akt der alten Tür mehr die Seite
        [boot.ladungen, boot.serieNeu] = [A.ladungen, A.serieNeu];
        // DIE TÜR BEHÄLT IHR FENSTER (netz1; Radeon 8.12. 06:47: die Wiederkehr startete die Meister-Welt „mit ihrem Aufruf (start --port 4496)“
        // — ohne `--echt` und `--seite`, kopflos an der Seite der Tür, vier Stunden): die Übergabe übernimmt Browser, Seite UND Aufruf des
        // Vorgängers — nur der Baum des Codes ist der eigene. Jede spätere Stufe (Treppe 2, Wiederkehr, nächste Übergabe) liest diesen Aufruf
        const erbe = tuerAufrufErbe(boot.aufruf, A.aufruf);
        if (erbe.anders) console.log(`[tür] DER AUFRUF ERBT vom Prozess ${A.pid}: ${erbe.anders} — die Tür startet künftig so, wie die Welt lebt`); // prettier-ignore
        boot.aufruf = erbe.aufruf;
        if (A.ladeBuch && A.ladeBuch.je) boot.ladeBuch = A.ladeBuch; // das Buch der Ladungen reist mit der Tür
        if (A.schirmBuch && A.schirmBuch.je) boot.schirmBuch = A.schirmBuch; // das Buch der Ladeschirme ebenso
        // … und das Buch der Orte (takt 8; Meister 6.12.: die Übergabe 13:59 zwischen Hin- und Rückreise ließ es fallen, die Rückkehr zum
        // Markt fand ihren ersten Stand nicht — `rueckkehr: null`) — im Gefäß
        if (Array.isArray(G.orte)) speicher.orte = G.orte;
        // der Akt der Übergabe endet in der Seite (die alte Tür ging vor seinem Ende), die lebende Welt läuft weiter
        await page.evaluate((l) => { window.__werkAkt = null; try { sessionStorage.removeItem("werkAkt"); } catch {} if (l && window.__loop) (window.__buehneAus && __buehneAus(), __loop(true)); }, !!welt.lebt).catch(() => {}); // prettier-ignore
        console.log(`WERKBANK ÜBERNAHM die Tür :${PORT} vom Prozess ${A.pid} — Lücke ${lueckeMs} ms, Seiten-Ladungen ${boot.ladungen} (unverändert), abgewiesen ${A.abgewiesen.length ? A.abgewiesen.join(", ") : "keiner"} · Kopf ${A.kopf || (A.code ? `Code ${A.code}` : "?")} → ${boot.kopf || "?"} (Code ${boot.code})`); // prettier-ignore
        boot.uebernahme = { um: Date.now(), art: "Übergabe", von: A.pid, lueckeMs, vorKopf: A.kopf || null, kopf: boot.kopf || null, gedaechtnis: `${kamen} von ${SCHRITT_LIB.GEDAECHTNIS_FELDER.length} Feldern, ${tuer.je.size} Autoren, ${tuer.schritte.size} IPERKA-Stände (${[...tuer.schritte.values()].reduce((n, e) => n + Object.keys((e && e.blaetter) || {}).length, 0)} Blätter), Akt ab ${tuer.nr}` }; // prettier-ignore
    } else {
        // der Halter gibt den Port im selben Augenblick an die Steuer; verliert sie ihn doch, schließt sie ZUERST ihren Chrome und endet
        await portHalt.frei();
        await lauscheBis(steuer, PORT).catch(async (e) => {
            await browser.close().catch(() => {});
            throw new Absage(`start: die Steuer verlor den Port :${PORT} (${e.code || e.message}) — der eigene Chrome ist zu, dieser Start endet`, { hilfe: "" }); // prettier-ignore
        });
    }
    // DER SCHEIN DER TÜR (takt 10, `totenschein`): ab jetzt trägt jede Zeile des Logs den Zustand der Tür an EINEN Ort; ein Start ohne
    // Übergabe liest den Schein der vorigen — ihr Gedächtnis kommt wieder, ihr Tod steht beim Namen in `/akt` (`tuerTod`), im Log und
    // über den Wächter in der nächsten Antwort jedes Machers am Gerät
    // die Übergabe schreibt ihn erst jetzt (bis hier schrieb ihn die alte Tür), ihre Treppe erbt das Gedächtnis der Ankünfte
    if (!tuerSchein) (tuerSchein = totenschein(`tuer-${PORT}`, null, scheinZustand)), (treppe = treppeVomSchein(tuerSchein.vor, Date.now()));
    treppe.tuer = true; // ab jetzt kann die Treppe heilen (Stufe 1): die Tür lauscht, ihre Reihe steht
    if (!UEBERGABE) {
        const L = tuerScheinLesen(tuerSchein.vor, Date.now());
        const G = L.gedaechtnis;
        if (G) {
            SCHRITT_LIB.gedaechtnisNimm(tuer, G, false); // dasselbe Gefäß wie die Übergabe (werk10)
            if (Array.isArray(G.orte) && !(speicher.orte || []).length) speicher.orte = G.orte;
            tuerWiederkehr = G.wiederkehr;
        }
        boot.tuerTod = L.tod;
        boot.uebernahme = { um: Date.now(), art: L.tod ? "Wiederkehr nach dem Tod" : "Start", von: L.tod ? L.tod.pid : null, gedaechtnis: G ? `${G.je.length} Autoren, ${G.schritte.length} IPERKA-Stände, Akt ab ${G.nr}` : null }; // prettier-ignore
        if (L.tod) tod(`WIEDERKEHR DER TÜR: ${L.tod.text}`);
        // DIE WELT KEHRT WIEDER (werkzeug2 A83; Fall 4496 12.12.: die Tür starb in ort-4975s-9626w und kam als frische still-weiher am
        // Dorf -1168 -652 wieder): trug die sterbende Tür eine Reise-Welt, reist die neue in sie zurück, stellt den Spieler an seinen
        // Ort und Blick und urteilt (`weltErbeUrteil`) — trägt sie eine andere Welt, steht „WELT ROT …“ als TÜR-Banner vorn
        const E = LADE_ORT_ERBE && LADE_ORT_ERBE.reise ? LADE_ORT_ERBE : null;
        if (E) {
            const t0 = Date.now();
            let urteil = null;
            try {
                await reiseDesOrts({ id: "erbe", reise: E.reise });
                await loopAus();
                const lies = () => page.evaluate(() => { const p = window.st && st.playerMesh && st.playerMesh.position; return p && Number.isFinite(p.x) ? [Math.round(p.x), Math.round(p.z)] : null; }); // prettier-ignore
                const stellen = (v) => umstellen(v.ort[0], v.ort[1], { ort: `${v.ort[0]} ${v.ort[1]}`, dorfZug: false });
                const blicke = (b) => page.evaluate(([g, n]) => void ((st.yaw = g), (st.pitch = n)), b);
                const z = E.ort ? await ortNachLaden({ ort: E.ort, blick: E.blick, quelle: "das Erbe der Welt", dorfZug: false }, { lies, stellen, blicke }) : null; // prettier-ignore
                const g = await page.evaluate(() => { const p = st.playerMesh && st.playerMesh.position; return { welt: String(r.state.worldMeta.worldId), saat: r.state.worldMeta.seed, ort: p ? [p.x, p.z] : null }; }); // prettier-ignore
                urteil = WERKBANK_NAMEN.weltErbeUrteil(E, g);
                if (!urteil) [heil.ort, heil.blick, heil.welt] = [z ? z.nach : heil.ort, E.blick, E];
                if (!urteil) console.log(`[tür] WIEDERKEHR IN DER WELT ${E.welt} (${E.reise}, Saat ${g.saat}) am Ort ${g.ort ? g.ort.map(Math.round).join(" ") : "ohne Spieler"} nach ${((Date.now() - t0) / 1000).toFixed(1)} s`); // prettier-ignore
            } catch (e) {
                urteil = `WELT ROT: die Tür trägt die Welt des Starts, sie trug ${E.welt} (Reise ${E.reise}) — ${String((e && e.message) || e).split("\n")[0]}`; // prettier-ignore
            }
            if (urteil) {
                boot.tuerTod = { text: urteil + (L.tod ? ` · ${L.tod.text}` : ""), um: Date.now(), pid: L.tod ? L.tod.pid : process.pid };
                tod(urteil);
            }
        }
        if (G) console.log(`WERKBANK trägt das Gedächtnis der vorigen Tür weiter: ${boot.uebernahme.gedaechtnis}`);
    }
    console.log(`WERKBANK bereit: Steuer 127.0.0.1:${PORT} · Seite :${SEITEN_PORT} · Prozess ${process.pid}`); // die Nummer: das Log ist allen Starts der Tür gemein (Wiederkehr, Übergabe)
}

Object.assign(WERKBANK_NAMEN, { starte }); // prettier-ignore
module.exports = { binden: () => { ({ AA, ABRUF_MUSTER, ABRUF_VERZUG, AT, AU, AUSGABE_INSTALL, Absage, BAND, BELEG_INSTALL, BILD_ART, BILD_DES_AKTS, BILD_PULS, BILD_PULS_SEITE, BOE, BRUCH_STAND_JS, DIAET, DROSSEL, ECHT, FALTE_INSTALL, FLUSS_INSTALL, FOLGE_OHNE_WELT, GPU_BAND, GPU_DES_AKTS, GPU_FEHLER, GPU_FEHLER_INSTALL, GPU_FEHLER_OBJEKT, HL, HOLZ, KARTE_BUCHUNG, KARTE_STAND, LADE_KLASSE_OHNE, LADE_ORT_ERBE, LEER_SEITE, LESE_NEBEN_MS, LL, OHNE_WELT, PIPELINE_VERZUG, PORT, RAUM_LEER_MB, SCHAU_DING_TEXT, SCHAU_NAH_M, SCHAU_RUHE_MS, SCHAU_RUHT, SCHWARZ, SEITEN_PORT, SERIE, SICHT, SK, SP, SPEICHER_SEITE, STAMM_BUCH, STAND, START_MESSORT, START_ORT, SW_LIB, TAUSCH_ABLEITUNG, TAUSCH_BAND, TAUSCH_NAHT, TREPPE, TREPPE_NEU, TREPPE_UHR, TUER_HEISS, TUER_WERKZEUGE, UEBERGABE, WACHE, WARTEN_SEITE, WERKBANK, WERK_BRIEFE, WERK_HL, WERK_WUNDEN, WIESE_INSTALL, WIRKUNG_LESEN_MS, WL, WW, ZAEHLER_INSTALL, ZEUGEN_FALSCH, ZL, ZZ, ablage, ableitungFortschritt, ableitungOffenSeite, ankunftHeilNerv, ankunftStill, ausDatei, bandEinschwingen, bandProben, berichtEin, bildGriff, bildNachAbleitung, bildUhrSeite, bildUrteil, blickKlassen, boeUrteil, boeVarianz, briefAnnehmen, browserAbgeben, browserUebernehmen, buchNamen, buchZeile, echtSeite, evalName, fadenNamen, fehlerText, fremdLebt, fremdZeile, fs, gangLauf, geschichteWahl, gitBlob, gitKennung, gitRuf, gitStand, gliederDerSeite, gpuUrteil, griffZeilen, halteBis, halterGriff, halterSperre, halterSperreZeile, hat, heapBuecher, heapStichprobe, http, istWeltSeite, jsonAb, jsonLesen, jsonSchreiben, kaltBuecher, kaltFrachtLaden, kaltFrachtSetzen, kaltFrachtWandle, frachtRand, frachtRandMuster, zugUeberdeckt, kaltImAkt, kaltOhneWortNerv, kernStand, kleinStufe, ladeBild, ladeBuchNeu, ladeBuchen, ladeOrt, ladeOrtPaar, ladungAnkunft, ladungKurz, landungenBild, leinwandMitte, leserHoertUmzug, linieLesung, linieUebergang, loopGabe, streifenAbgleich, streifenNerv, tuerStreifenSoll, loopVorUrteil, luma709, mitte, mitteWert, mitteZeile, nachreichLauf, namenFehlen, namenLeser, ohneStand, ordnerFuer, ortNachLaden, ortZug, path, pngDatei, portVorWelt, profilVorStart, prozessSchreiben, pulsSeite, raumZeile, root, rufe, schauGlieder, schauOrt, schirmBild, schirmBuchNeu, schirmBuchen, schirmKurz, schnappWahl, schrittText, schubUrteil, schwarzUrteil, seitenAbbruch, seitenStimmeSeite, seitenTeile, selbstTaeter, spielRot, navigationsWurf, SELBST_EREIGNIS_MS, serieOhneWiederkehr, sleep, sollAblage, sollIstSchreiben, speicherFalte, heapJeTauschNerv, seiteJeTauschNerv, speicherOrte, speicherReise, stammLib, startFenster, startePuppeteer, statikServer, statusSeite, stichSeiteNerv, stichSeiteWahl, stoffBruchSeite, stoffBruchUrteil, aktRestMs, blobHaltUrteil, stromSeite, tauschAbsage, tauschArgs, tauschGebuchtJe, tauschLadungNerv, tauschRueckGrund, tauschRueckzug, tauschWacheBilder, tierZahl, totenschein, treppeBlind, treppeLadeS, treppeRuht, treppeSchritt, treppeStapel, treppeStieg, treppeVomSchein, treppeVon, treppeWortVon, tuerAufrufErbe, tuerCodeStand, tuerEinreihen, tuerScheinLesen, tuerWache, tuerWahl, tuerWege, umstellen, umzugEnde, umzugHalter, umzugLaeuftZeile, umzugStand, urteilLeitern, vorhangStill, vramAbgriff, wacheFrist, wacheGroesse, wacheNachAbleitung, wacheZeile, weltFassung, weltHeilen, weltStudioSeiten, werkJson, werkbankRuf, werkzeugStempel, werkzeugeFehlen, wetterUrteil, werkBuehneHaelt, schauDingHaelt, werkImRahmen, werkBildMitteHaelt, werkSpielerHaelt, poseGenommen, wirkungZeile, zeitAblage, zeugenBild, zugFrischNerv, zugHalbNerv, zugKaltText, zugKaltUrteil, zugOhneRufer, zugOrdnung, zugReihe, zurueckDateien, zurueckImBaum } = WERKBANK_NAMEN); } }; // prettier-ignore
