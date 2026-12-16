"use strict";
// werkbank-buch-wache.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): buchWache
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { BLICK_BILDER, BLICK_SPIELER, GL, GL_FRAGE, HALTER_LIB, PORT, RAUM_SEITE, TEILEN_LIB, WACHE_HERZ, WERK, WERK_BRIEFE, WERK_CODE, WERK_HL, WERK_LIB, WERK_VORSCHAU, WERK_WUNDEN, WERK_ZEICHEN, STUDIO_TUEREN, studioAkt, WL, WUNDE_STILL_MS, andonWorte, arbeiterName, bildLebt, bildLesung, erdbauLebt, folgeWundenSieben, fremdAusBlatt, fs, gitDa, gitKennung, gitRuf, gliederStand, kaltVorab, klonWert, linieStossLesen, linieStossen, mappeSeiteFern, nervGlied, path, raumUrteil, root, rotWunde, scheibeRiss, verwaistHeilen, wacheBefehl, wacheGesund, wacheLebend, wacheTod, weltZustand, werkBaeume, werkBaum, werkBlob, werkBroker, werkGeraetStand, werkGeraeteKacheln, werkHaushaltStand, werkJson, werkMeister, werkSpuer, werkWacheStarte, werkbankRuf, wundenAmTaeter } = WERKBANK_NAMEN; // prettier-ignore

// DER WÄCHTER DES GERÄTS (`buch --wache`): Teilnehmer im Raum der Werkstatt, Leser der Bäume — Kosten an der Änderung
async function buchWache() {
    // DER WÄCHTER LIEST NUR (relief 1, 5.12.: nach `checkout -b` im Baum des Wächters stand der Index für fünf fremde Dateien vor deren
    // Landung): jeder git-Ruf dieses Prozesses und seiner Kinder ohne optionale Sperren — kein `status`/`diff` schreibt je einen
    // aufgefrischten Index zurück (git: GIT_OPTIONAL_LOCKS=0 ist der Schalter für Hintergrund-Prozesse)
    process.env.GIT_OPTIONAL_LOCKS = "0";
    WERK_LIB(); // der Stand der Bibliothek beim Start (werk 18): rückt die Linie unter scripts/lib, löst er sich ab
    const broker = werkBroker();
    const seit = Date.now();
    const manifest = JSON.parse(fs.readFileSync(path.join(root, "cores.manifest.json"), "utf8"));
    const baeume = new Map(); // pfad → { regung, stand, wacht, frist }
    let ws = null, offen = false, gesendet = "", je = {}, gehoert = false, raumUm = null; // prettier-ignore
    // die Teilnehmer des Raums, wie der Dienst sie DIESEM Wächter nennt (welcome · peer-join · peer-leave), und die letzte Wunde des Raums
    const imRaum = new Set();
    let raumWunde = null;
    const sag = (t) => console.log(`[buch ${new Date().toLocaleTimeString("de-DE")}] ${t}`);
    const ort = { tuer: +(klonWert("werkbank.welt") || PORT), kopf: "" };
    const blaetter = new Map(); // Arbeiter → { key, data }: die letzte Vorschau je Arbeiter, gesendet bei Änderung und beim Beitritt
    let malt = Promise.resolve();
    const verkleinere = async (name, bild, key, geraet) => {
        const t0 = Date.now();
        // die Platzhalter vor den Bytes (ein Base64 kann „GRENZE“ tragen). SCHWARZ heißt: ≥ WERK.schwarz.anteil der Fläche dunkler als
        // WERK.schwarz.luma — ein Blatt trägt Kopf- und Fußzeilen in Schrift, und die leere Leinwand eines Studios ist dunkelgrau (Luma ≈ 20),
        // nie schwarz: das Maß des Blicks (hellstes Pixel < 12) sah die Kachel nie. Gemessen an den 15 Blättern des Leitstands 5.12. 22:02:
        // leer 94–97 % (einheit5, omen-netz-4/5/6, omen-d-kirche …), die Figur auf dunkler Bühne (stadt3) 84 %, Welt-Bilder 4–38 %
        const code = WERK_VORSCHAU.replace("GRENZE", String(WERK.vorschauB)).replace("BLICK_MAX", String(WERK.schwarz.luma)).replace("SCHWARZ_ANTEIL", String(WERK.schwarz.anteil)).replace("B64", JSON.stringify(fs.readFileSync(bild.pfad).toString("base64"))); // prettier-ignore
        const v = (await werkbankRuf(ort.tuer, "/lesen", { code, name: "werk-vorschau" })).ergebnis;
        if (!v || typeof v.b64 !== "string") throw new Error("die Seite kodierte keine Vorschau");
        const data = JSON.stringify({ type: "werk-blatt", pv: WERK.pv, geraet: geraet || require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40), name, sum: require("crypto").createHash("sha1").update(key).digest("hex").slice(0, 12), um: bild.um, w: v.w, h: v.h, schwarz: v.schwarz === true, b64: v.b64 }); // prettier-ignore
        if (data.length > WERK.groesse) return sag(`Vorschau ${name}: ${data.length} B über dem Umschlag — sie bleibt am Gerät`);
        const B = blaetter.get(name);
        if (!B || B.key !== key) return;
        B.data = data;
        if (offen) ws.send(JSON.stringify({ type: "subworld-net", worldId: WERK.raum, an: "nah", data }));
        sag(`Vorschau ${name}: ${(v.bytes / 1024).toFixed(1)} KiB · ${v.w}×${v.h} · ${Date.now() - t0} ms vom Bild bis zum Raum`);
    };
    const vorschauen = (S) => {
        // (platz6 A124) dazu die Bäume dieses Geräts, deren Kachel als Gast an einer anderen Heim-Tür steht (`S.fern`): ihr Bild reist
        // unter dem Gerät der Kachel — die Kachel sucht es unter `<gerät>/<name>` (stamm/netz-p2p.js `_werkBlatt`)
        for (const a of [...S.arbeiter, ...(S.fern || [])]) {
            if (!a.bild) continue;
            const key = `${a.bild.pfad}|${a.bild.um}|${a.bild.groesse}`;
            if (blaetter.has(a.name) && blaetter.get(a.name).key === key) continue;
            blaetter.set(a.name, { key, data: null });
            malt = malt.then(() => verkleinere(a.name, a.bild, key, a.geraet)).catch((e) => sag(`Vorschau ${a.name}: ${e.message}`)); // prettier-ignore
        }
    };
    const sendeBlaetter = () => {
        // DAS BILD REIST NUR, WO ES GESEHEN WIRD (werk11): `an: "nah"` — der Signal-Dienst reicht es an den Meister (die Teilnehmer an
        // seinem Gerät) und an das eigene Gerät, nie an einen fremden Slave (signaling-server.js `nahAn`); ein Dienst älteren Codes
        // überliest das Feld und reicht es allen (der Slave verwirft es dann, stamm/netz-p2p.js `_p2pMsgWerkBlatt`)
        for (const B of blaetter.values()) if (B.data && offen) ws.send(JSON.stringify({ type: "subworld-net", worldId: WERK.raum, an: "nah", data: B.data })); // prettier-ignore
    };
    // DAS URTEIL REIST DURCH DEN RAUM (fluss 28; Koordinator 6.12.: `lande` an der Radeon 223–546 s je Satz, an der GTX ≈ 697 s
    // Glied-Zeit an einem Tier-Kopf — jedes Gerät urteilte dieselben Glieder am selben Inhalt neu): jedes Urteil, das ein Glied an
    // diesem Gerät ablegt (glieder-lauf `urteilFinder`, die Spur des Lesens unter `URTEIL_STAMM`), reist binnen 2 s als `werk-urteil`
    // in den Raum (gepackt, ≤ WERK_URTEIL.zB je Nachricht); der Wächter jedes anderen Geräts legt es in SEINE Ablage, und sein
    // nächstes `lande` liest es wie ein eigenes — gilt es dort nur, wenn jede gelesene Datei denselben Blob trägt UND Node, Plattform,
    // Läufer und Lockfile gleich sind (das Fest im Fach). Ein Gerät mit anderer Node-Fassung legt nichts ab und sagt es einmal beim
    // Namen; ein Glied, das einen Browser lud, reist nie (glieder-lauf `urteilEintrag`). Tritt ein Wächter bei, hört er die Urteile der
    // letzten WERK_URTEIL.nachMs. Band: Bazel Remote Caching (bazel.build: „the action cache … maps action hashes to action result
    // metadata“, geteilt von jedem Bau, der denselben Schlüssel rechnet); Mokhov et al. 2018 (constructive traces reisen, verifying
    // traces prüfen am Ort) — hier beides: die Spur reist, der Leser prüft sie an seinem Stand
    const WERK_URTEIL = Object.freeze({ zB: 45000, ruheMs: 2000, nachMs: 2 * 3600e3 });
    const urteilWarte = new Set(); // rel-Pfade unter URTEIL_STAMM, die seit dem letzten Senden entstanden
    let urteilFrist = null;
    const urteilUmwelt = new Set(); // je Gerät + Node-Fassung einmal gesagt
    const sendeUrteile = (liste) => {
        if (!offen || !liste.length) return;
        const zlib = require("zlib");
        const ich = require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40);
        const pack = (teil) => zlib.deflateRawSync(Buffer.from(JSON.stringify(teil))).toString("base64");
        const reihe = [liste];
        let n = 0, msg = 0; // prettier-ignore
        while (reihe.length) {
            const teil = reihe.shift();
            const z = pack(teil);
            if (z.length > WERK_URTEIL.zB && teil.length > 1) {
                reihe.unshift(teil.slice(0, teil.length >> 1), teil.slice(teil.length >> 1));
                continue;
            }
            if (z.length > WERK_URTEIL.zB) continue; // ein einzelnes Urteil über dem Umschlag bleibt am Gerät
            ws.send(JSON.stringify({ type: "subworld-net", worldId: WERK.raum, data: JSON.stringify({ type: "werk-urteil", pv: WERK.pv, geraet: ich, node: process.version, umgebung: GL().urteilUmgebung(), fassung: GL().URTEIL_FASSUNG, z }) })); // prettier-ignore
            n += teil.length;
            msg++;
        }
        sag(`Urteile in den Raum: ${n} in ${msg} Nachricht${msg === 1 ? "" : "en"}`);
    };
    const urteilWache = () => {
        try {
            fs.mkdirSync(GL().URTEIL_STAMM, { recursive: true });
            fs.watch(GL().URTEIL_STAMM, { recursive: true }, (_, f) => {
                const rel = String(f || "").replace(/\\/g, "/");
                if (!/\.json$/.test(rel)) return;
                urteilWarte.add(rel);
                clearTimeout(urteilFrist);
                urteilFrist = setTimeout(() => {
                    const liste = [...urteilWarte].map((r) => GL().urteilEintrag(r)).filter(Boolean);
                    urteilWarte.clear();
                    sendeUrteile(liste);
                }, WERK_URTEIL.ruheMs);
            });
        } catch (e) {
            sag(`die Urteile reisen nicht (${e.message})`);
        }
    };
    const empfangeUrteile = (s) => {
        if (typeof s.z !== "string" || s.z.length > 2 * WERK.groesse) return;
        // gleich ist, was ein Urteil kippen kann (`urteilUmgebung`: Node-Major · V8 major.minor · ICU-Major), nie die ganze Node-Fassung (fluss 29)
        if (s.umgebung !== GL().urteilUmgebung() || s.fassung !== GL().URTEIL_FASSUNG) {
            const k = `${s.geraet}|${s.node}|${s.fassung}`;
            if (!urteilUmwelt.has(k)) (urteilUmwelt.add(k), sag(`Urteile von ${s.geraet} gelten hier nicht: Node ${s.node} (${s.umgebung || "ohne Umgebung — alter Wächter"}) / Fassung ${s.fassung}, dieses Gerät Node ${process.version} (${GL().urteilUmgebung()}) / Fassung ${GL().URTEIL_FASSUNG} — jedes Gerät urteilt selbst`)); // prettier-ignore
            return;
        }
        let liste = [];
        try {
            liste = JSON.parse(require("zlib").inflateRawSync(Buffer.from(s.z, "base64"), { maxOutputLength: 1 << 24 }).toString("utf8"));
        } catch {
            return sag(`Urteile von ${s.geraet}: unlesbar`);
        }
        const je = {};
        for (const e of Array.isArray(liste) ? liste.slice(0, 2000) : []) {
            const w = GL().urteilEinlegen(e, s.geraet);
            je[w] = (je[w] || 0) + 1;
        }
        sag(`Urteile von ${s.geraet}: ${Object.entries(je).map(([w, n]) => `${n} ${w}`).join(", ") || "keine"}`);
    };
    // das Wunden-Blatt des Geräts (`WERK_WUNDEN`, gelesen von `wundenKopf`): geschrieben bei jedem Stand und jedem fremden Stand,
    // ersetzt im Ganzen (umbenannt, nie halb gelesen)
    // Gerät → { gehoert, haushalt, arbeiter: [{ name, buecher: [buch] }] } aus dem Raum — ÜBERLEBT DIE ABLÖSUNG (takt 10; Koordinator 6.12.:
    // nach jeder Übernahme nannte `brief` minutenlang nur die Radeon, „Gerät 100 % · Platz 0“): der neue Wächter beginnt mit dem, was
    // der alte gehört hatte (sein Wunden-Blatt, je Gerät mit der Zeit des Hörens) — bis hier schrieb sein erster Abgleich das Blatt
    // des Haushalts mit EINEM Gerät, bis 60 s später der zweite die gehörten nachtrug (≈ 30 Ablösungen am 6.12.)
    const fremd = fremdAusBlatt(werkJson(WERK_WUNDEN), Date.now());
    let haushaltLeser = null; // scripts/lib/haushalt.cjs: liest jede Transkript-Datei ab ihrem letzten Byte
    const getragen = new Map(); // Wunde (Kopf + Zeile) → wann DIESES Gerät sie zuerst an einem eigenen Kopf trug
    // `welt` im Blatt: Tür und Zustand der Welt des Geräts — jeder schwere Griff wartet daran (welt-boot `griffAufWelt`, fluss 39)
    const schreibeWunden = () => {
        // (tuer8) nur ein Wächter, der seine Bäume ganz sah und nicht abgelöst ist, schreibt das Blatt — bis hier schrieben bei jeder Übergabe
        // zwei Prozesse dieselbe Datei (ENOENT/EPERM beim Umbenennen), der Verlierer zweier Starts schrieb es mit 0 Bäumen
        if (!ort.bereit || ort.abloesung || ort.geht) return;
        const o = { um: Date.now(), geraet: require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40), linie: ort.linie || null, baeume: {}, fremd: Object.fromEntries(fremd), raum: raumWunde, tuer: ort.tuerTod || null, welt: { tuer: ort.tuer || null, zustand: ort.zustand || null, akt: ort.akt || null } }; // prettier-ignore
        // (A25) `welt.akt`: das Gedächtnis der EIGENEN Tür (dasselbe `/akt` des Abgleichs) — die Wahl des Studio-Geräts liest es statt eines Rufs
        for (const [p, s] of baeume) if (s.stand && s.stand.lokal) o.baeume[path.resolve(p)] = { name: arbeiterName(require("./welt-boot.cjs").heimLesen(p), s.stand.zweig, path.basename(p)), ...s.stand.lokal }; // prettier-ignore
        o.taeter = wundenAmTaeter([...(ort.wunden || []), ...[...fremd.values()].flatMap((F) => F.wunden || [])], o.baeume, getragen, Date.now());
        try {
            fs.writeFileSync(WERK_WUNDEN + ".neu", JSON.stringify(o));
            fs.renameSync(WERK_WUNDEN + ".neu", WERK_WUNDEN);
        } catch (e) {
            sag(`Wunden-Blatt: ${e.message}`);
        }
    };
    // DIE WORTE DES GERÄTS (scripts/lib/wort.cjs, fluss 31): die Faltung seines Protokolls als `werk-wort` — gesendet, wenn sie sich
    // änderte, und beim Beitritt eines Teilnehmers; ein fremder Stand (ein Wächter, die Seite eines Leitstands) mischt nur Neues ins
    // Protokoll; die Seite der Tür liest die Worte mit ihren Lesern (`state.werkstatt.worte`, stamm/werkstatt-hud.js `_werkstattLeitstand`)
    let wortGesendet = "";
    const worteZurSeite = () => werkbankRuf(ort.tuer, "/lesen", { code: `(r.state.werkstatt || (r.state.werkstatt = {})).worte = ${JSON.stringify(WL().wortLeitstand(WL().wortLesen()))}; return true;`, name: "werk-worte" }).catch(() => null); // prettier-ignore
    const sendeWorte = (immer = false) => {
        if (!offen) return;
        let data;
        try {
            WL().wortVerdichten();
            data = JSON.stringify({ type: "werk-wort", pv: WERK.pv, geraet: require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40), ...WL().wortStand(WL().wortLesen()) }); // prettier-ignore
        } catch (e) {
            return sag(`Worte: ${e.message}`);
        }
        const neu = data !== wortGesendet;
        if (!immer && !neu) return;
        wortGesendet = data;
        ws.send(JSON.stringify({ type: "subworld-net", worldId: WERK.raum, data }));
        if (neu) (sag(`Worte gesendet: ${(JSON.parse(data).worte || []).length}`), worteZurSeite());
    };
    const empfangeWorte = (s) => {
        const neu = WL().wortMischen(WL().wortLesen(), s);
        if (!neu.length) return;
        WL().wortAnhaengen(neu);
        sag(`Worte von ${String(s.geraet).slice(0, 40)}: ${neu.length} Ereignisse neu`);
        sendeWorte();
    };
    // DER STOSS DER LINIE (fluss 33): rückt origin/welt in diesem Klon (ein Schub von hier, ein Holen der Folge), weckt der Wächter die
    // Folge des Geräts und stößt jedes andere Gerät im Raum — je Kopf EINMAL (`linieStossKopf`); der Empfänger stößt nur, was er nicht kennt
    let linieStossKopf = (linieStossLesen() || {}).kopf || null;
    const linieStossGeben = () => {
        const kopf = gitKennung("origin/welt");
        if (!/^[0-9a-f]{40}$/.test(kopf) || kopf === linieStossKopf) return;
        linieStossKopf = kopf;
        const geraet = require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40);
        try {
            linieStossen(kopf, geraet);
        } catch (e) {
            sag(`Stoß: ${e.message}`);
        }
        if (offen) ws.send(JSON.stringify({ type: "subworld-net", worldId: WERK.raum, data: JSON.stringify({ type: "werk-linie", pv: WERK.pv, geraet, kopf }) })); // prettier-ignore
    };
    // NUR AUS DEM VOLLEN BLICK (tuer8; Schöpfer 8.12.: die Kacheln des anderen Geräts verschwanden beim Wechsel — buch-wache.log 22:13:04
    // „Stand gesendet: 0 Arbeiter“ von pid 384640, ebenso 13:51 · 13:59 · 19:13: der Verlierer zweier Starts endete per Zeitgeber, trat aber
    // davor noch bei und ersetzte den Stand seines Geräts durch einen leeren): ein Wächter spricht erst nach seinem ersten vollen Abgleich
    // (`ort.bereit`) und nie mehr, sobald er geht (`ort.geht`). Band: Kubernetes readiness — ein Endpunkt zählt erst, wenn die Probe ihn beweist
    // (platz1, A47) DIE STIMME IM TAKT: sendet der Wächter keinen Stand, sagt er im selben Takt WARUM (`werk-stimme`, < 300 B) — der Empfänger
    // hört ihn (gehört = jede Nachricht, Chandra/Toueg 1996) und trägt den Grund in die Kachel „stand“, nie „offline“
    const stimme = (grund) => {
        if (offen) ws.send(JSON.stringify({ type: "subworld-net", worldId: WERK.raum, data: JSON.stringify({ type: "werk-stimme", pv: WERK.pv, geraet: require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40), grund: String(grund).slice(0, 160) }) })); // prettier-ignore
    };
    const sende = (immer = false) => {
        if (!ort.bereit || ort.geht) return void (immer && stimme(ort.geht ? "der Wächter geht (Ablösung)" : "der Wächter sah seine Bäume noch nicht ganz"));
        schreibeWunden();
        sendeWorte();
        let S;
        try {
            S = werkGeraetStand(baeume, je, broker, seit, ort);
        } catch (e) {
            return void (sag(`Stand bricht: ${e.message}`), immer && stimme(`Stand bricht: ${e.message}`));
        }
        ort.beendet = S.beendet; // (platz8, A15) wessen Agent endete — die Wache liest es (`wacheLebend`: die Rente gibt seine Blobs frei)
        ort.arbeiterNamen = S.arbeiter.map((a) => a.name); // (wache1) wer an diesem Gerät lebt — der Nerv des verwaisten Blobs liest es
        vorschauen(S);
        let data = JSON.stringify(S);
        while (data.length > WERK.groesse && S.arbeiter.some((a) => a.buecher.length > 4)) {
            for (const a of S.arbeiter) a.buecher = a.buecher.slice(0, Math.max(4, a.buecher.length >> 1));
            data = JSON.stringify(S);
        }
        // (A47) DER UMSCHLAG HÄLT, TIEF (scripts/lib/schritt.cjs `standUmschlag`): reichen die Bücher nicht, kürzt der Wächter Texte, dann
        // Listen in der Tiefe, zuletzt ein entbehrliches Feld — nie ein Feld der Ansicht (die Schlange mit Karte 2, die Welt, die Reihen);
        // der Nerv des Umschlags spricht einmal je Bruch
        if (data.length > WERK.groesse) {
            const SL = require("./schritt.cjs");
            const u = SL.standUmschlag(S, WERK.groesse);
            const nerv = SL.standUmschlagHaelt(S, u.data);
            if (nerv !== (ort.nervUmschlag || "")) (ort.nervUmschlag = nerv), nerv && sag(nerv);
            const sig = u.gekuerzt.join(", ");
            if (sig !== ort.umschlagSig) (ort.umschlagSig = sig), sag(`Stand gekürzt ${data.length} → ${u.data.length} Zeichen (Umschlag ${WERK.groesse}): ${sig}`); // prettier-ignore
            data = u.data;
        }
        // über WERK.groesse verwirft ihn der Signal-Dienst (≤ 65 536) still — der Wächter sendet ihn nicht und nennt den Grund
        if (data.length > WERK.groesse) return void (immer && stimme(`Stand ${data.length} Zeichen über dem Umschlag ${WERK.groesse} — ${S.arbeiter.length} Arbeiter`)); // prettier-ignore
        const neu = data.replace(/"seit":\d+,/, "") !== gesendet;
        if (!offen || (!immer && !neu)) return;
        gesendet = data.replace(/"seit":\d+,/, "");
        ws.send(JSON.stringify({ type: "subworld-net", worldId: WERK.raum, data }));
        // „gesendet“ sagt nur, was der Dienst nahm; ob die Seite der Tür ihn LIEST, sagt der letzte Abgleich (`raumUrteil`) im selben Satz
        if (neu) sag(`Stand gesendet: ${S.arbeiter.length} Arbeiter, ${S.arbeiter.reduce((n, a) => n + a.buecher.length, 0)} Bücher · ${ort.raumHaelt === false ? "die Seite der Tür hielt den Raum NICHT (Wunde, neu beigetreten)" : ort.raumHaelt ? "die Seite der Tür hält den Raum" : "die Seite der Tür noch ungeprüft"}`); // prettier-ignore
    };
    // EIN Baum spürt eine gespeicherte Datei (`fs.watch`): nach WERK.ruheMs Ruhe urteilt er über genau diese Dateien, ohne git
    // GIT SCHREIBT NICHT FÜR DEN MACHER (brief2 6.12.; Falsch-Rot 02:04:26: ein `checkout` in AnazhRealm-licht schrieb die Dateien von
    // 1,5 h Landungen, jede stand gegen die alte Basis „offen“ — 48 Bücher, 50 s lang, bis zum nächsten Abgleich): regte sich git im
    // Baum (Ref-Log, Index, HEAD — `werkRegung`), sind die gespürten Dateien die von checkout · rebase · pull, und der volle Blick
    // gegen die neue Basis urteilt; nur ein Speichern ohne git-Regung urteilt Datei für Datei
    const gespuert = (pfad) => async () => {
        const b = baeume.get(pfad);
        if (!b || !b.stand) return;
        const dateien = [...b.dateien];
        b.dateien.clear();
        b.stand = await werkSpuer(b, dateien);
        sende();
    };
    const AUSSEN = /^(\.git|node_modules|artifacts|test-results|\.claude)(\/|$)/;
    // die jüngste Regung je Baum (werk 6) — unter seinem Ordner-Namen und seinem Zweig: git (Commit, Index, Zweig), die Wache über den
    // Ordner (`fremd`: eine gespeicherte Datei außerhalb von AUSSEN), die offenen Bücher
    const baumRegung = () => {
        const o = {};
        for (const [p, b] of baeume) {
            const u = Math.max(b.regung > 0 ? b.regung : 0, b.fremd || 0, ...((b.stand && b.stand.buecher) || []).map((x) => x.um || 0));
            for (const n of [path.basename(p), b.stand && b.stand.zweig]) if (n && u > (o[n] || 0)) o[n] = u;
        }
        return o;
    };
    let rotGang = null; // der laufende Gang der Roten der Linie (`linieRote` im Kind)
    let rotWunden = []; // seine Wunden am sicheren Täter
    // MAKE BEFORE BREAK (tuer5; Koordinator 8.12. ≈ 21:55, signal-4313.log: die Wache beider Geräte verließ den Raum zweimal zugleich,
    // 20:10:40Z/20:11:12Z und 20:21:48Z/20:22:10Z, je direkt nach einer Werkbank-Landung — der alte Wächter schloss seinen Sockel, bevor der
    // neue nach seinem ersten Abgleich beitrat, 7–40 s, und in der Lücke fielen die Macher des Geräts aus der Werkstatt): wer abgelöst wird,
    // bleibt im Raum, bis sein Nachfolger (`wache-<Gerät>-<pid>`, die pid ist die Generation) beitritt — dann erst geht er; höchstens
    // WACHE_UEBERGABE_MS, dann geht er ohnehin. Bis dahin gleicht er nicht mehr ab (zwei Wächter schrieben dasselbe Blatt)
    const WACHE_UEBERGABE_MS = 90e3;
    // DER ALTE LEERT SEINE RUFE (platz8, RAUM HÄLT; Envoy hot restart: --drain-time-s 600 s — laufende Arbeit endet im alten Prozess): wer
    // geht, bekommt keinen neuen Ruf mehr (der Halter des Raums gibt ihn dem Nachfolger, scripts/lib/raum-halter.cjs), schließt seinen
    // Sockel aber erst, wenn jeder laufende Ruf seine Antwort sandte — gezählte Blicke à 250 ms, höchstens WACHE_LEEREN_MS
    const WACHE_LEEREN_MS = 600e3;
    const gehe = (grund) => {
        if (ort.geht) return;
        ort.geht = true;
        sag(grund);
        if (ort.hand) ort.hand.zu(); // (platz6) wer geht, nimmt keinen Griff der Hand mehr — der Nachfolger lauscht am selben Port
        // (platz9, A21a) die laufenden Griffe der Hand zählen mit — `lande` im Faden des Wächters endet samt main und Mappe, bevor er geht
        const laufen = () => ort.rufe + ((ort.hand && ort.hand.stand().rufe) || 0);
        const zu = (n) => {
            if (laufen() > 0 && n * 250 < WACHE_LEEREN_MS) return void setTimeout(() => zu(n + 1), 250);
            if (n) sag(laufen() > 0 ? `${laufen()} Rufe liefen nach ${WACHE_LEEREN_MS / 1000} s noch — dieser geht ohne sie` : `die laufenden Rufe sind beantwortet nach ${((n * 250) / 1000).toFixed(1)} s — dieser geht`); // prettier-ignore
            try {
                if (ws) ws.close();
            } catch {
                /* schon zu */
            }
            setTimeout(() => process.exit(0), 300);
        };
        zu(0);
    };
    const uebergib = (pid, grund) => {
        if (ort.abloesung) return;
        ort.abloesung = { pid, um: Date.now() };
        sag(`${grund} — dieser bleibt im Raum, bis wache-…-${pid} beitritt (höchstens ${WACHE_UEBERGABE_MS / 1000} s)`);
        if (!offen) return gehe("kein Sockel offen — dieser endet sofort");
        // (tuer8; 23:28:25 trat pid 379768 bei, sein Vorgänger merkte die Übergabe erst 23:28:33 und wartete 90 s, beide sprachen): steht der
        // Nachfolger schon im Raum, geht dieser jetzt
        if (imRaum.has(`wache-${require("os").hostname().slice(0, 20)}-${pid}`)) return gehe(`der Nachfolger pid ${pid} steht schon im Raum — dieser geht, der Raum blieb ohne Lücke`); // prettier-ignore
        setTimeout(() => gehe(`der Nachfolger pid ${pid} trat binnen ${WACHE_UEBERGABE_MS / 1000} s nicht bei — dieser endet`), WACHE_UEBERGABE_MS).unref(); // prettier-ignore
    };
    const abgleich = async () => {
        if (ort.abloesung) return; // abgelöst: der Nachfolger gleicht ab, dieser wartet nur noch auf seinen Beitritt
        // (A25) DIE HALTER DIESES GERÄTS: seine Studio-Türen neben dem `/akt` (≤ 600 ms, nie die Welt) — die Zahl reist im Gedächtnis der
        // Tür zum anderen Gerät, dessen Studio-Wahl sie liest statt der Tausch-Gäste (Mitzenmacher 2000: alte Last ohne Deutung = Herde)
        const studioPoll = Promise.all(Array.from({ length: STUDIO_TUEREN.bis - STUDIO_TUEREN.von + 1 }, (_, k) => STUDIO_TUEREN.von + k).filter((p) => p !== ort.tuer).map((p) => studioAkt(p, 600))); // prettier-ignore
        try {
            const a = await fetch(`http://127.0.0.1:${ort.tuer}/akt`, { signal: AbortSignal.timeout(5000) });
            const t = await a.json();
            je = t.je || {};
            // der IPERKA-Stand je Autor reist am Arbeiter im Stand des Geräts (`A.schritt`, stamm/werkstatt-hud.js liest ihn); seine Kachel zählt
            // die Regung im Baum (werk 6, scripts/lib/schritt.cjs `kachelImBaum`: Commit, Index, gespeicherte Datei — die Tür sieht nur ihre Akte)
            ort.schritte = require("./schritt.cjs").kachelImBaum(t.schritte || {}, baumRegung(), Date.now());
            ort.mass = Number.isFinite(t.mass) ? t.mass : null; // das Maß des Geräts (werk 6, `geraetMass`) reist im Stand
            // am Meister: die Kachel je gehörtem Gerät (werk 16) — sie reist im eigenen Stand zum Leitstand, ein rotes Gerät spricht hier
            ort.geraete = werkMeister(broker) ? werkGeraeteKacheln(fremd, Date.now()) : [];
            // (A47) der Nerv STAND-SCHWEIGT der Kachel spricht einmal je Bruch ins Log, nie in jedem Takt
            const nervStand = ort.nervStand || (ort.nervStand = {});
            for (const k of ort.geraete) if ((k.nerv || "") !== (nervStand[k.name] || "")) (k.nerv && sag(k.nerv), (nervStand[k.name] = k.nerv || "")); // prettier-ignore
            andonWorte(ort.schritte, Date.now(), ort.geraete);
            ort.tuerTod = t.tuerTod || null; // der Tod der vorigen Tür (takt 10, `tuerScheinLesen`): vorn in jeder Antwort am Gerät, eine Stunde lang
            // DER ZUSTAND UND DIE GLIEDER DER WELT (fluss 38) aus demselben `/akt` — auch, wenn die Seite lädt und keinen Lese-Ruf nimmt
            ort.zustand = weltZustand(t);
            ort.glieder = gliederStand(t.glieder);
            // DAS GEDÄCHTNIS DER TÜR (A21, Satz 8): dasselbe `/akt` klein mit Zeit im werk-stand — der Brief am anderen Gerät liest es statt eines Rufs
            const studios = (await studioPoll).filter((h) => h && h.studio).map((h) => path.basename(String(h.baum || "")));
            ort.akt = require("./brief.cjs").tuerGedaechtnis({ ...t, studios }, Date.now());
        } catch {
            je = {}; // die Tür schweigt: kein Akt, die Bäume bleiben die Tatsache
            ort.zustand = weltZustand(null);
            ort.glieder = [];
        }
        // DER BAUM DER TÜR IST DIE LINIE, kein Arbeiter (die Folge zieht ihn; mitten in ihrem Zug stünden seine Dateien „offen“): sein
        // Pfad ist der Baum des Programms der Tür (`/status` boot.aufruf.datei = <baum>/scripts/werkbank.cjs). Bis 6.12. las der
        // Wächter den Ursprung des PROFILS — ein Profil außerhalb des Baums (GTX: „himmel2“, Tür 4490; OMEN: „offen“) ließ den Baum
        // der Tür als ewig lebenden Arbeiter stehen. Gelesen, bis die Tür ihn nennt, dann EINMAL
        if (!ort.linie)
            try {
                const st = await (await fetch(`http://127.0.0.1:${ort.tuer}/status`, { signal: AbortSignal.timeout(20000) })).json();
                const datei = st.boot && st.boot.aufruf && st.boot.aufruf.datei;
                ort.linie = datei ? path.resolve(path.dirname(String(datei)), "..") : null;
                if (ort.linie) sag(`die Linie steht im Baum ${path.basename(ort.linie)} (der Baum der Tür) — kein Arbeiter`);
            } catch {
                /* die Tür schweigt: der nächste Abgleich fragt neu */
            }
        // DAS AUGE DES WÄCHTERS (werk 4): Kopf und Code der Linie fragt EIN langlebiger Prozess (`gitFrage`, scripts/lib/git-frage.cjs) —
        // bis hier je Takt ein `rev-parse` (≈ 1,2 s an der GTX); ms je Takt im Log, wenn sie sich um mehr als die Hälfte ändern
        const tAuge = Date.now();
        const GF = GL_FRAGE();
        const [kopf, linieBlob] = await Promise.all([GF.kennung("origin/welt"), GF.kennung("origin/welt:scripts/werkbank.cjs")]).catch((e) => (sag(`Auge: ${e.message}`), [null, null])); // prettier-ignore
        const msAuge = Date.now() - tAuge;
        if (!ort.msAuge || msAuge > 1.5 * ort.msAuge || msAuge < ort.msAuge / 1.5) sag(`Auge: Kopf und Code der Linie in ${msAuge} ms (ein Prozess, ${GF.stats.prozesse} gestartet, ${GF.stats.fragen} Fragen)`); // prettier-ignore
        ort.msAuge = msAuge;
        // DIE BASIS FOLGT DER LINIE (Falsch-Rot 5.12.: tag24 schob 18:03:45 auf die Linie, sein Baum regte sich danach nicht, seine drei
        // gelandeten Bücher standen 474 s „offen“ gegen die alte Basis): rückt die Linie, schaut jeder Baum neu (merge-base HEAD origin/welt)
        const linieNeu = !!kopf && ort.kopf !== kopf.slice(0, 10);
        ort.kopf = (kopf || "").slice(0, 10);
        if (linieNeu) for (const b of baeume.values()) b.regung = -1;
        // DER WÄCHTER TRÄGT DEN CODE DER LINIE (wie die Folge, `FOLGE_NEU`): landet scripts/werkbank.cjs, löst ihn ein Wächter aus einem
        // Baum ab, der diesen Stand trägt (zuerst der Baum der Tür) — er übernimmt Zeichen und Log, dieser endet
        // (nur der Wächter des Zeichens — ein zweiter Prozess löst nie den des Geräts ab)
        const imZeichen = (() => { try { return JSON.parse(fs.readFileSync(WERK_ZEICHEN, "utf8")).pid === process.pid; } catch { return false; } })(); // prettier-ignore
        // EIN WÄCHTER JE GERÄT: nennt das Zeichen einen anderen lebenden Wächter (zwei Weckrufe zugleich, `werkWacheWecken`), endet dieser
        // (tuer5) … nach seinem Beitritt: dieser bleibt im Raum, bis der Andere beigetreten ist (`uebergib`)
        const anderer = (() => { try { const p = JSON.parse(fs.readFileSync(WERK_ZEICHEN, "utf8")).pid; return p !== process.pid && (process.kill(p, 0), p); } catch { return false; } })(); // prettier-ignore
        if (anderer) return void uebergib(anderer, `das Zeichen nennt einen anderen lebenden Wächter (pid ${anderer})`);
        // DER CODE DES WÄCHTERS IST AUCH SEINE BIBLIOTHEK (werk 18): Kachel, Wort, Deckel und Präsentation leben in scripts/lib (schritt ·
        // wort · haushalt …) — bis 7.12. verglich der Wächter nur den Blob von werkbank.cjs, ein Kopf allein an scripts/lib erreichte keinen
        // laufenden Wächter. Rückt die Linie, liest er EINMAL ihre Blobs unter scripts/lib (`ls-tree`) und vergleicht sie mit dem, was er
        // beim Start las (`WERK_LIB`)
        if (linieNeu || !ort.linieLib) ort.linieLib = kopf ? await new Promise((ja) => require("child_process").execFile("git", ["ls-tree", "-r", kopf, "--", "scripts/lib"], { cwd: root, windowsHide: true, maxBuffer: 1 << 22 }, (e, o) => ja(e ? null : new Map(String(o).split("\n").map((z) => /^\d+ blob ([0-9a-f]{40})\t(.+)$/.exec(z)).filter(Boolean).map((m) => [m[2], m[1]]))))) : null; // prettier-ignore
        const libTraegt = (stamm) => !ort.linieLib || [...ort.linieLib].every(([p, b]) => { try { return werkBlob(fs.readFileSync(path.join(stamm, p))) === b; } catch { return false; } }); // prettier-ignore
        const libAlt = !!ort.linieLib && [...ort.linieLib].some(([p, b]) => WERK_LIB().get(p) !== b);
        if (imZeichen && linieBlob && /^[0-9a-f]{40}$/.test(linieBlob) && (linieBlob !== WERK_CODE || libAlt)) {
            // NUR AUS DEM BAUM DER LINIE (werk11, 5.12.: 20:09:48 löste ein Wächter aus dem Macher-Baum AnazhRealm-licht ab — der Baum
            // trug den Code, weil sein Macher eben landete; der Nachfolger starb binnen 1 s stumm, das Wunden-Blatt schwieg 23 min): ein
            // Macher-Baum trägt WIP und wechselt unter dem Wächter; der Baum der Tür folgt nur der Linie — trägt er den Code noch nicht,
            // wartet der Wächter auf den nächsten Abgleich (die Folge zieht binnen 15 s)
            const neu = [ort.linie].filter(Boolean).filter((p) => libTraegt(p)).map((p) => path.join(p, "scripts", "werkbank.cjs")).find((d) => { try { return werkBlob(fs.readFileSync(d)) === linieBlob; } catch { return false; } }); // prettier-ignore
            if (neu) {
                const kind = werkWacheStarte(neu, broker);
                return void uebergib(kind.pid, `die Linie trägt neuen Code des Wächters (${linieBlob.slice(0, 10)}): abgelöst von pid ${kind.pid} aus ${path.basename(path.resolve(path.dirname(neu), ".."))}`); // prettier-ignore
            }
        }
        // die Bilder der Tür (`schirm`/`bild` ohne `--datei`): Name trägt die Zeit
        try {
            const ab = path.join(ort.linie || root, "artifacts", "werkbank");
            ort.bilder = fs.readdirSync(ab).map((f) => [f, /^(?:schirm|bild)-(\d{13})\.png$/.exec(f)]).filter(([, m]) => m && Date.now() - +m[1] < WERK.arbeitMs).map(([f, m]) => ({ pfad: path.join(ab, f), um: +m[1], groesse: fs.statSync(path.join(ab, f)).size })).sort((x, y) => x.um - y.um); // prettier-ignore
        } catch {
            ort.bilder = [];
        }
        // DIE WELT DES GERÄTS in einer Zeile (der Kopf der Werkstatt je Gerät): das p95 ihrer Leiste (`_leistung`, stamm/werkstatt-hud.js
        // — dieselbe Quelle wie die Leiste oben, nie ein Augenblick der Bildzeit: werk11, der Kopf trug 208,8 ms bei 114 ms in der Leiste)
        // und ob ihre Folge rot steht (das rote Band der Folge an ihr)
        try {
            const w = (await werkbankRuf(ort.tuer, "/lesen", { code: `(r.state.werkstatt || (r.state.werkstatt = {})).hier = ${JSON.stringify(require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40))}; const L = typeof r._leistung === "function" ? r._leistung() : null, b = document.getElementById("kern-banner-saeule"); return { p95: L && Number.isFinite(L.p95) ? Math.round(L.p95) : null, ms: L && Number.isFinite(L.ms) ? L.ms : null, tris: r.state.perfSense && Number.isFinite(r.state.perfSense.renderTris) ? Math.round(r.state.perfSense.renderTris) : null, folge: b && /FOLGE ROT/.test(b.textContent || "") ? "ROT" : "GRÜN", seite: ${RAUM_SEITE}, zeitTafel: typeof r._zeitTafel === "function" ? r._zeitTafel() : null };`, name: "werk-welt" })).ergebnis; // prettier-ignore
            const wo = w && typeof w === "object" ? w : {};
            // (platz5, A207) DIE ZEIT-TAFEL der Welt (stamm/dirigent-regler.js `zeitTafel`): je Spalte die drei größten Zeilen und der Text für den Titel
            const zt = wo.zeitTafel && wo.zeitTafel.grafik ? { n: wo.zeitTafel.n, grafik: { ms: wo.zeitTafel.grafik.ms, benannt: wo.zeitTafel.grafik.benannt, zeilen: wo.zeitTafel.grafik.zeilen.slice(0, 3) }, prozessor: { ms: wo.zeitTafel.prozessor.ms, benannt: wo.zeitTafel.prozessor.benannt, zeilen: wo.zeitTafel.prozessor.zeilen.slice(0, 3) }, text: wo.zeitTafel.text } : null; // prettier-ignore
            ort.welt = { p95: wo.p95 ?? null, ms: wo.ms ?? null, tris: wo.tris ?? null, ungenannt: zt ? wo.zeitTafel.prozessor.unbenannt_ms : null, zeitTafel: zt, folge: w && typeof w === "object" ? (w.folge === "ROT" ? "ROT" : "GRÜN") : null, zustand: ort.zustand, glieder: ort.glieder }; // prettier-ignore
            // (platz3, A101) DIE LAST DES GERÄTS: Speicher und GPU-Last je Prozess, je RAM.wacheMs EINE Lesung im Hintergrund (ein PowerShell,
            // ≈ 1 s, nie je Kopf) — sie reist als `last` im Stand; der Nerv der GPU-Last nennt den Täter, wenn die Welt hier über 50 ms braucht
            const RH = require("./raum-halter.cjs");
            if (!(Date.now() - (ort.lastUm || 0) < RH.RAM.wacheMs)) {
                ort.lastUm = Date.now();
                RH.ramLesen().then((r) => {
                    ort.last = RH.ramKurz(r.bild);
                    const nv = RH.gpuNerv(ort.welt, ort.last);
                    if (nv && !ort.gpuNerv) sag(nv);
                    ort.gpuNerv = nv;
                }, () => {});
            }
            // DER WÄCHTER PRÜFT, OB SEINE SEITE DEN RAUM HÄLT (fluss 24; Fund der GTX 5.12.: `anazh.werkstatt.raum` null, `state.werkstatt.buch`
            // fehlte, der Schöpfer sah keine Kacheln, und jeder Takt sagte „Stand gesendet“): je Abgleich das Urteil `raumUrteil` über die
            // Seite (ihr Sockel, ihr Wunsch im Profil) gegen die Teilnehmer, die der Dienst DIESEM Wächter nannte — fehlt sie, tritt der
            // Wächter für sie neu bei (`_werkRaumAuf`, derselbe Griff wie der Knopf) und sagt es als Wunde vorn. Band: Kubernetes readiness ≠
            // liveness — ein Dienst gilt erst als bereit, wenn die Probe ihn BEWEIST, nie weil sein Prozess lebt
            const u = raumUrteil(w && w.seite, offen ? imRaum : null, { tuer: ort.tuer, broker });
            ort.raumHaelt = !u || !u.neu;
            if (u && u.neu) {
                const auf = (await werkbankRuf(ort.tuer, "/lesen", { code: `return typeof r._werkRaumAuf === "function" ? r._werkRaumAuf(${JSON.stringify(broker)}) : { ok: false, grund: "die Welt trägt _werkRaumAuf nicht" };`, name: "werk-raum" })).ergebnis; // prettier-ignore
                raumWunde = { text: `${u.text} — ${auf && auf.ok ? `neu beigetreten an ${broker}` : `der Beitritt fiel: ${(auf && auf.grund) || "keine Antwort"}`}`, um: Date.now() }; // prettier-ignore
                sag(`WUNDE: ${raumWunde.text}`);
                schreibeWunden();
            } else if (u) sag(`Raum: ${u.text}`);
            // DER NERV DES HALTERS (platz8): sein Bruch (fremder Name, Heilung über 10 s) steht in seiner Datei — der Wächter trägt ihn als Wunde vorn
            const hn = HALTER_LIB().halterLesen(HALTER_LIB().halterDatei(broker));
            if (hn && hn.nerv && hn.nerv.um > (ort.halterNervUm || 0)) (ort.halterNervUm = hn.nerv.um), (raumWunde = { text: hn.nerv.text, um: hn.nerv.um }), sag(`WUNDE: ${hn.nerv.text}`), schreibeWunden(); // prettier-ignore
        } catch {
            ort.welt = { p95: null, folge: null, zustand: ort.zustand, glieder: ort.glieder }; // die Seite nimmt keinen Lese-Ruf: der Zustand aus `/akt` reist trotzdem
        }
        // DIE WUNDEN DER FOLGE DIESES GERÄTS (ihr Blatt im Baum der Linie, `folgeWundeAblegen`) reisen im Stand zu jedem Gerät
        // DAZU DIE ROTEN DER LINIE AM TÄTER (fluss 29, `linieRote`): je neuer Linie EIN Gang im Kind (`werkbank taeter --json`, kein
        // Lauf, die Urteile nach Inhalt) — nur der sichere Täter (davor grün geurteilt) reist als Wunde
        if (linieNeu && !rotGang) {
            const geraet = require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40);
            rotGang = new Promise((ja) => require("child_process").execFile(process.execPath, [path.join(root, "scripts", "werkbank.cjs"), "taeter", "--json"], { cwd: root, windowsHide: true, maxBuffer: 1 << 24, timeout: 300000 }, (e, o) => ja(o || ""))) // prettier-ignore
                .then((o) => {
                    const r = JSON.parse(String(o).trim().split("\n").pop() || "[]");
                    const alt = new Map(rotWunden.map((w) => [`${w.kopf}\0${w.zeile}`, w.um]));
                    rotWunden = r.map((x) => rotWunde(x, Date.now(), geraet)).filter(Boolean).map((w) => ({ ...w, um: alt.get(`${w.kopf}\0${w.zeile}`) || w.um })); // prettier-ignore
                    sag(`Rote der Linie ${ort.kopf}: ${r.length}, mit sicherem Täter ${rotWunden.length}${r.length ? ` — ${r.map((x) => `${nervGlied(x.cmd)} → ${x.taeter.kopf ? x.taeter.kopf.slice(0, 10) + (x.taeter.sicher ? "" : "?") : "ohne"}`).join(", ")}` : ""}`); // prettier-ignore
                })
                .catch((e) => sag(`der Gang der Roten fiel — ${String((e && e.message) || e).slice(0, 160)}`))
                .finally(() => (rotGang = null));
        }
        ort.wunden = [...rotWunden, ...(ort.linie ? folgeWundenSieben((werkJson(path.join(ort.linie, "artifacts", "werkbank", "folge-wunden.json")) || {}).wunden) : [])].slice(0, 8); // prettier-ignore
        // DER HAUSHALT: die eigene Eichung (jünger als die gehörte gilt), die Transkripte ab ihrem letzten Byte, das Blatt aller Geräte
        const eiche = werkJson(WERK_HL().HAUSHALT_EICHE);
        if (eiche && Number.isFinite(eiche.um) && (!ort.eiche || eiche.um > ort.eiche.um)) ort.eiche = eiche;
        try {
            ort.haushalt = werkHaushaltStand((haushaltLeser || (haushaltLeser = require("./haushalt.cjs").haushaltLeser())).lies(Date.now(), ort.eiche)); // prettier-ignore
            // der Deckel des Geräts reist im Stand — auch, wenn das Konto ruht; er kommt aus der Tafel im Baum (werk 18, scripts/lib/haushalt.cjs
            // `DECKEL`), für jedes Gerät des Blatts, auch wenn sein Wächter noch den alten Wert trägt
            const ich = require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40);
            const mitDeckel = (g, H) => { const n = WERK_HL().deckelVon(g); const { deckel: _alt, ...rest } = H || { usd: 0, usdH: 0, laufend: 0 }; return n == null ? rest : { ...rest, deckel: n }; }; // prettier-ignore
            ort.haushalt = mitDeckel(ich, ort.haushalt);
            const geraete = { [ich]: ort.haushalt, ...Object.fromEntries([...fremd].filter(([, F]) => F.haushalt && Date.now() - F.gehoert < WUNDE_STILL_MS).map(([g, F]) => [g, mitDeckel(g, F.haushalt)])) }; // prettier-ignore
            fs.writeFileSync(WERK_HL().HAUSHALT_BLATT + ".neu", JSON.stringify({ um: Date.now(), ich, eiche: ort.eiche || null, geraete }));
            fs.renameSync(WERK_HL().HAUSHALT_BLATT + ".neu", WERK_HL().HAUSHALT_BLATT);
        } catch (e) {
            sag(`Haushalt: ${e.message}`);
        }
        const regsam = new Set();
        const voll = [];
        for (const t of werkBaeume()) {
            if (ort.linie && t.pfad.toLowerCase() === ort.linie.toLowerCase()) continue;
            const name = path.basename(t.pfad);
            const alt = baeume.get(t.pfad);
            const akt = Object.entries(je).some(([n, v]) => (n === name || (alt && alt.stand && alt.stand.zweig === n)) && Date.now() - v.seit < WERK.arbeitMs); // prettier-ignore
            if (Date.now() - t.regung > WERK.arbeitMs && !akt && !(alt && Date.now() - alt.fremd < WERK.arbeitMs)) continue;
            regsam.add(t.pfad);
            let b = alt;
            if (!b) {
                // der Augenblick des Öffnens überlebt die Ablösung des Wächters (netz1): aus dem Wunden-Blatt des vorigen
                const vorher = (((werkJson(WERK_WUNDEN) || {}).baeume || {})[path.resolve(t.pfad)] || {}).offen || [];
                b = { regung: -1, admin: t.admin, baum: werkBaum(t.pfad, manifest, t.admin, vorher.filter((o) => Number.isFinite(o.seit)).map((o) => [o.d, o.seit])), stand: null, wacht: null, frist: null, fremd: 0, dateien: new Set() }; // prettier-ignore
                baeume.set(t.pfad, b);
                try {
                    b.wacht = fs.watch(t.pfad, { recursive: true }, (_, f) => {
                        const d = String(f || "").replace(/\\/g, "/");
                        if (!d || AUSSEN.test(d)) return;
                        b.fremd = Date.now();
                        b.dateien.add(d);
                        clearTimeout(b.frist);
                        b.frist = setTimeout(gespuert(t.pfad), WERK.ruheMs);
                    });
                } catch (e) {
                    sag(`${name}: keine Wache über den Baum (${e.message}) — er folgt dem Abgleich`);
                }
            }
            // git regte sich im Baum (Zweig, Commit, Index): der volle Blick, sonst nichts
            if (b.regung !== t.regung)
                voll.push(
                    (async () => {
                        const t0 = Date.now();
                        b.regung = t.regung;
                        if (await b.baum.voll()) b.stand = b.baum.stand();
                        sag(`${name}: voller Blick in ${Date.now() - t0} ms · ${b.stand ? b.stand.buecher.length : "—"} Bücher offen`);
                    })()
                );
        }
        await Promise.all(voll);
        await worteZurSeite(); // eine neu geladene Seite trägt die Worte nach dem nächsten Abgleich
        for (const [p, b] of baeume)
            if (!regsam.has(p)) {
                if (b.wacht) b.wacht.close();
                baeume.delete(p);
            }
        ort.bereit = true; // (tuer8) der erste volle Blick steht: ab hier spricht dieser Wächter (`sende`, `schreibeWunden`)
        sende();
    };
    // DER WÄCHTER IST DIE TÜR DES GERÄTS IM RAUM (netz1): ein `werk-ruf` von fern — quittiert sofort, dann der Griff an der eigenen Tür
    // unter dem Namen des Rufers (`x-autor`, `x-baum` = <baum>@<gerät>), die Antwort samt der Datei des Akts in Stücken zurück an den Rufer
    const rufKoerbe = new Map();
    // (tuer1) ein Tausch, der als Änderung reist, setzt sich aus dem Blob dieses Klons zusammen (`blobeLesen`, alle Blobe eines Zugs in EINER Frage, A22c); ein `/eval` reist nur als
    // Blick (`blick-spieler`) und ohne Code — den Code baut DIESER Wächter (BLICK_SPIELER), nie der Rufer
    // (platz6) `werk-empfang` trägt einen Werk-Code als DATEN — der Code des Empfangs entsteht HIER aus ihm (scripts/lib/teilen.cjs `teilenCodeB`)
    const fernLast = (weg, last) => (weg === "/eval" ? { ...last, code: last.name === "werk-empfang" ? TEILEN_LIB().teilenCodeB(last.werkCode, Number.isFinite(last.gier) ? last.gier : null, null, last.grund === true) : BLICK_SPIELER(Number.isFinite(last.gier) ? last.gier : null, Number.isFinite(last.nick) ? last.nick : null, BLICK_BILDER, true, Number.isFinite(last.fov) ? last.fov : null) } : last); // prettier-ignore
    // ohne Holen (`gitDa`, werk 1): die Kennung kommt aus einer Nachricht — fehlt der Blob, sagt der Wächter es, der Rufer schickt ganz
    const blobeLesen = (ks) => { const k = ks.filter((x) => /^[0-9a-f]{40}$/.test(x)); const t = WL().gitBlobe(root, k); return Object.fromEntries(k.map((x, i) => [x, t[i]])); }; // prettier-ignore
    // (tuer2) EIN BEFEHL AM GERÄT (scripts/lib/wort.cjs `RAUM_RUF.befehl`): `/befehl` geht nie an die Tür — DIESER Wächter führt
    // `werkbank.cjs <argv>` an seinem Gerät aus (`wacheBefehl`, der Code seines Baums, außerhalb jeder Sitzung); jeder andere Weg an seine Tür
    // (platz8) jede Antwort trägt den Halter des Raums (Name, seit wann, die wievielte Generation des Wächters, Abbrüche) — die FERN-Zeile des
    // Rufers zeigt, dass der Sockel über Landungen hinweg derselbe blieb
    const halterKurz = () => { const h = HALTER_LIB().halterLesen(HALTER_LIB().halterDatei(broker)); return h && h.name ? { name: h.name, seit: h.seit, waechter: Number.isInteger(h.waechter) ? h.waechter : null, abbrueche: (h.abbrueche || []).length, code: h.code, ...(wacheTod() ? { tod: wacheTod() } : {}) } : null; }; // prettier-ignore
    const tuerRufFern = (weg, last, wer) => Promise.resolve(weg === WL().RAUM_RUF.befehl ? wacheBefehl({ last: last || {}, wer, port: ort.tuer, sag }) : werkbankRuf(ort.tuer, weg, mappeSeiteFern(weg, last, wer, path.join(root, "artifacts", "werkbank", "mappe-fern")) || fernLast(weg, last), undefined, wer)).then((o) => (o && typeof o === "object" && !Array.isArray(o) ? Object.assign(o, { halter: halterKurz() }) : o)); // prettier-ignore
    // (platz8) jeder laufende Ruf zählt, bis seine Antwort ging — `gehe` wartet auf null
    const rufVonFern = (s, von) => {
        ort.rufe = (ort.rufe || 0) + 1;
        return WL()
            .rufBedienen(rufKoerbe, s, von, tuerRufFern, (data) => offen && ws.send(JSON.stringify({ type: "subworld-net", worldId: WERK.raum, an: von, data: JSON.stringify({ type: "werk-antwort", pv: WERK.pv, id: s.id, ...data }) })), blobeLesen) // prettier-ignore
            .then((z) => z && sag(`${z} an :${ort.tuer}`), (e) => sag(`RUF von ${von}: ${e.message}`))
            .finally(() => ort.rufe--);
    };
    const verbinde = () => {
        if (ort.geht) return; // wer geht, tritt nie mehr bei (der Verlierer zweier Starts kam nach seinem `gehe` noch in den Raum)
        // DER SOCKEL GEHT ÜBER DEN HALTER DES RAUMS (platz8, RAUM HÄLT): EIN Prozess je Gerät hält ihn unter dem Namen seines ersten Wächters;
        // dieser Wächter wechselt seinen Code, ohne dass der Raum ihn gehen sieht (vorher 39 Wechsel der OMEN an einem Tag, je Landung einer)
        ws = HALTER_LIB().raumSockel(broker, { sag });
        ws.addEventListener("open", () => {
            (offen = true), (gehoert = false);
            ws.send(JSON.stringify({ type: "join", room: WERK.raum, peerId: `wache-${require("os").hostname().slice(0, 20)}-${process.pid}` })); // prettier-ignore
            sag(`im Raum ${WERK.raum} am ${broker}`);
            sende(true);
            sendeBlaetter();
            sendeWorte(true);
            sendeUrteile(GL().urteilJuengste(WERK_URTEIL.nachMs)); // was dieses Gerät urteilte, während sein Wächter fort war
        });
        ws.addEventListener("message", (ev) => {
            let m = null;
            try {
                m = JSON.parse(String(ev.data));
            } catch {
                /* Daten, keine Befehle */
            }
            if (m) (gehoert = true), (raumUm = Date.now()); // der Raum antwortet (A38: das Herz des Wächters, `wacheGesund`)
            if (m && m.type === "welcome" && Array.isArray(m.peers)) (imRaum.clear(), m.peers.slice(0, 64).forEach((p) => typeof p === "string" && imRaum.add(p))); // prettier-ignore
            if (m && m.type === "peer-join" && typeof m.peerId === "string") imRaum.add(m.peerId);
            // (tuer5) der Nachfolger ist im Raum (sein Stand kommt nach seinem ersten Abgleich, mit dem Beitritt): jetzt erst geht dieser
            if (m && m.type === "peer-join" && ort.abloesung && m.peerId === `wache-${require("os").hostname().slice(0, 20)}-${ort.abloesung.pid}`) return void gehe(`der Nachfolger ${m.peerId} trat bei nach ${Math.round((Date.now() - ort.abloesung.um) / 1000)} s — dieser geht, der Raum blieb ohne Lücke`); // prettier-ignore
            if (m && m.type === "peer-leave" && typeof m.peerId === "string") imRaum.delete(m.peerId);
            // beim Beitritt: der Neue sieht Stand, Bilder und Worte sofort — ein Rufer einer fremden Tür (`ruf-…`, netz1) braucht nichts davon
            if (m && m.type === "peer-join" && !String(m.peerId || "").startsWith("ruf-")) sende(true), sendeBlaetter(), sendeWorte(true);
            // ein neuer WÄCHTER hört die Urteile der letzten Stunden (eine Seite, die beitritt, liest sie nie — sie bekommt keine)
            if (m && m.type === "peer-join" && typeof m.peerId === "string" && m.peerId.startsWith("wache-")) sendeUrteile(GL().urteilJuengste(WERK_URTEIL.nachMs)); // prettier-ignore
            // der Stand eines ANDEREN Geräts: seine Bücher gehen ins Wunden-Blatt (der Konflikt an einem eigenen Buch)
            const ich = require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40);
            // (platz1, A47) JEDE NACHRICHT EINES WÄCHTERS IST SEINE STIMME (Chandra/Toueg 1996): `gehoert` rückt bei jeder, `standUm` nur beim
            // Stand; der übergroße Stand fällt nie mehr still — sein Gerät (aus dem Kopf der Daten) trägt den Grund in die Kachel „stand“
            const hoeren = (g, grund) => {
                if (!g || g === ich) return;
                const F = fremd.get(g) || (fremd.set(g, { zeug: {}, gehoert: 0, standUm: 0, arbeiter: [] }), fremd.get(g));
                const neu = !!grund && F.standGrund !== grund;
                (F.gehoert = Date.now()), grund && (F.standGrund = grund);
                return neu;
            };
            if (m && m.type === "subworld-net" && m.worldId === WERK.raum && typeof m.data === "string" && m.data.length >= 2 * WERK.groesse) { // prettier-ignore
                const g = (m.data.slice(0, 400).match(/"geraet":"([\w.-]{1,40})"/) || [])[1];
                const grund = `Stand ${Math.round(m.data.length / 1e3)} k Zeichen verworfen (Umschlag ${2 * WERK.groesse})`;
                if (hoeren(g, grund)) sag(`${grund} von ${g}`);
            }
            if (m && m.type === "subworld-net" && m.worldId === WERK.raum && typeof m.data === "string" && m.data.length < 2 * WERK.groesse) { // prettier-ignore
                let s = null;
                try {
                    s = JSON.parse(m.data);
                } catch {
                    /* kein Stand */
                }
                if (s && typeof s.geraet === "string" && s.type !== "werk-stand") hoeren(s.geraet.slice(0, 40), s.type === "werk-stimme" ? String(s.grund || "").slice(0, 160) : null); // prettier-ignore
                if (s && s.type === "werk-urteil" && typeof s.geraet === "string" && s.geraet !== ich) empfangeUrteile(s);
                // DER RUF EINES ANDEREN GERÄTS AN DIESE TÜR (netz1, scripts/lib/wort.cjs `raumRuf`): nur an diesen Wächter adressiert (`an`)
                if (s && s.type === "werk-ruf" && typeof s.id === "string" && typeof m.peerId === "string") rufVonFern(s, m.peerId);
                if (s && s.type === "werk-wort" && s.pv === WERK.pv) empfangeWorte(s); // auch vom eigenen Gerät: das Eingabefeld des Leitstands
                // der Stoß eines anderen Geräts: ein Kopf, den dieser Klon nicht kennt, weckt die Folge hier (ein Echo kennt er schon)
                // (werk 4: die Frage läuft am Glied des Wächters, nie als spawnSync im Takt der Nachrichten — bis hier stand der Wächter ≈ 1,2 s je Stoß)
                if (s && s.type === "werk-linie" && typeof s.kopf === "string" && /^[0-9a-f]{40}$/.test(s.kopf) && s.geraet !== ich && s.kopf !== linieStossKopf) // prettier-ignore
                    GL_FRAGE().kennung(`${s.kopf}^{commit}`).then((da) => {
                        if (da || s.kopf === linieStossKopf) return;
                        (linieStossKopf = s.kopf), linieStossen(s.kopf, String(s.geraet).slice(0, 40)), sag(`STOSS der Linie von ${String(s.geraet).slice(0, 40)}: ${s.kopf.slice(0, 10)} — die Folge holt jetzt`); // prettier-ignore
                    }, (e) => sag(`Stoß ${s.kopf.slice(0, 10)}: ${e.message}`)); // prettier-ignore
                if (s && s.type === "werk-stand" && typeof s.geraet === "string" && s.geraet !== ich && Array.isArray(s.arbeiter)) {
                    if (s.eiche && Number.isFinite(s.eiche.um) && (!ort.eiche || s.eiche.um > ort.eiche.um)) ort.eiche = s.eiche; // die jüngste Eichung gilt an jedem Gerät
                    // was die Geräte-Kachel braucht (werk 16, `geraetAusStand`) und seit wann das Gerät unter seinem Deckel steht
                    const zeug = require("./schritt.cjs").geraetAusStand(s);
                    const vorher = fremd.get(s.geraet.slice(0, 40));
                    // (platz7, A20a (3)) unter dem Deckel zählen die lebenden Plätze der Schlange (`schlangeZahl` → `zeug.plaetze`), nie die
                    // Bäume des Wächters — dieselbe Zahl wie Kachel und Ansicht; ohne Zahl im Stand steht es nicht unter dem Deckel
                    const unter = zeug.haushalt && Number.isInteger(zeug.haushalt.deckel) && Number.isFinite(zeug.plaetze) && zeug.plaetze < zeug.haushalt.deckel; // prettier-ignore
                    fremd.set(s.geraet.slice(0, 40), { zeug, akt: s.akt && typeof s.akt === "object" && Number.isFinite(s.akt.um) ? s.akt : null, unterSeit: unter ? (vorher && vorher.unterSeit) || Date.now() : null, gehoert: Date.now(), standUm: Date.now(), standGrund: null, haushalt: s.haushalt && typeof s.haushalt === "object" && Number.isFinite(s.haushalt.usd) ? s.haushalt : null, wunden: folgeWundenSieben(s.wunden), beendet: (Array.isArray(s.beendet) ? s.beendet : []).slice(0, 8).filter((b) => b && typeof b.name === "string" && Number.isFinite(b.um)).map((b) => ({ name: b.name.slice(0, 40), grund: String(b.grund || "").slice(0, 80), um: b.um })), arbeiter: s.arbeiter.slice(0, 16).map((a) => { const bs = (Array.isArray(a.buecher) ? a.buecher : []).slice(0, 48).filter((b) => b && typeof b.buch === "string"); return { name: String(a.name || "?").slice(0, 40), baum: typeof a.baum === "string" ? a.baum.slice(0, 60) : null, buecher: bs.map((b) => b.buch.slice(0, 100)).filter(Boolean), seit: Object.fromEntries(bs.filter((b) => Number.isFinite(b.seit)).map((b) => [b.buch.slice(0, 100), b.seit])), ...(typeof a.basis === "string" && /^[0-9a-f]{40}$/.test(a.basis) && a.dateien && typeof a.dateien === "object" ? { basis: a.basis, dateien: Object.fromEntries(Object.entries(a.dateien).slice(0, 40).filter(([d, hs]) => d.length <= 200 && Array.isArray(hs)).map(([d, hs]) => [d, hs.slice(0, 24).filter((h) => Array.isArray(h) && Number.isFinite(h[0]) && Number.isFinite(h[1])).map((h) => [h[0], h[1]])])), ...(typeof a.voll === "boolean" ? { voll: a.voll && Object.keys(a.dateien).length <= 40 } : {}) } : {}) }; }) }); // prettier-ignore
                    schreibeWunden();
                    // (A38) Nygard 2007: ein neuer Tod eines Wächters wartet nicht auf den 60-s-Takt — Kachel und Stoß gleich beim Hören
                    if (zeug.tod && (!vorher || !vorher.zeug.tod || vorher.zeug.tod.um !== zeug.tod.um)) Promise.resolve(laeuft).then(gleicheAb); // prettier-ignore
                }
            }
        });
        ws.addEventListener("close", () => {
            (offen = false), (gehoert = false);
            imRaum.clear();
            setTimeout(verbinde, 1000); // der Halter lebt weiter oder startet neu — 1 s genügt
        });
        ws.addEventListener("error", () => {});
    };
    // EIN Abgleich zugleich; rückt die Linie (ihr Ref-Log im gemeinsamen git-Verzeichnis), gleicht er nach 2 s Ruhe sofort ab
    let laeuft = null;
    const gleicheAb = () => laeuft || (laeuft = abgleich().catch((e) => sag(`Abgleich: ${e.message}`)).finally(() => (laeuft = null))); // prettier-ignore
    await gleicheAb();
    verbinde();
    // DIE HAND (platz6, A22, scripts/lib/raum-halter.cjs `handTuer`): der Griff eines Machers mit Heim an einem anderen Gerät rechnet dort —
    // `scripts/hand.ps1` spricht aus der PowerShell des Agenten mit dieser Tür, sie reicht ihn als `/befehl` an den Wächter des Heims
    // (Lauf 2) in ihrem eigenen Faden: was der Wächter synchron rechnet (Blick, Vorschau, Stand), hält sie nicht mehr
    ort.hand = HALTER_LIB().handTuerFaden({ broker, sag });
    urteilWache();
    setInterval(gleicheAb, WERK.abgleichMs);
    try {
        let frist = null;
        const gemein = path.resolve(root, gitRuf("rev-parse", "--git-common-dir").stdout.trim());
        fs.watch(path.join(gemein, "logs", "refs", "remotes", "origin"), (_, f) => {
            if (String(f || "") !== "welt") return;
            linieStossGeben();
            clearTimeout(frist);
            frist = setTimeout(gleicheAb, 2000);
        });
    } catch (e) {
        sag(`die Linie ohne Wache (${e.message}) — sie folgt dem Abgleich`);
    }
    // DAS HERZ (A38): im Takt der Erneuerung, nur der Wächter des Zeichens — raumUm rückt, solange der Sockel offen ist und der Raum ihm seit
    // dem Öffnen antwortete; die Folge (`wacheDa` → `wacheGesund`) hebt ihn, wenn es 45 s steht, obwohl sein Prozess lebt
    const herzSchlag = () => {
        if (offen && gehoert) raumUm = Date.now();
        try {
            if (JSON.parse(fs.readFileSync(WERK_ZEICHEN, "utf8")).pid === process.pid) fs.writeFileSync(WACHE_HERZ, JSON.stringify({ pid: process.pid, um: Date.now(), raumUm }));
        } catch {}
    };
    setInterval(() => (sende(true), herzSchlag()), WERK.erneuernMs);
    // DER NERV DES BILDS (wache1, `bildLebt`): im Takt der Erneuerung EIN `/akt` der eigenen Tür — nur der sprechende Wächter, nie der
    // abgelöste; das Wort reist mit den Worten des Geräts (`sendeWorte`), der Koordinator wacht an `wort --warte` nur bei Rot auf
    let nerven = { bild: null, erdbau: null, verwaist: null, scheibe: null }, nervLaeuft = false; // prettier-ignore
    const nervTakt = async () => {
        if (!ort.bereit || ort.geht || ort.abloesung || nervLaeuft) return;
        nervLaeuft = true;
        try {
            const t = await fetch(`http://127.0.0.1:${ort.tuer}/akt`, { signal: AbortSignal.timeout(5000) }).then((r) => r.json()).catch(() => null);
            const geraet = WL().geraetHier();
            const jetzt = Date.now();
            // wer lebt (`wacheLebend`): Akt oder Schritt an dieser Tür (`hier`), dazu die Arbeiter dieses und der gehörten Geräte und jedes
            // Lebenszeichen des Stroms (Wort, Quittung, Brief)
            const arbeiter = [...(ort.arbeiterNamen || [])];
            const beendet = [...(ort.beendet || [])];
            for (const F of fremd.values()) if (jetzt - F.gehoert < WUNDE_STILL_MS) for (const a of F.arbeiter || []) arbeiter.push(a.name);
            for (const F of fremd.values()) if (jetzt - F.gehoert < WUNDE_STILL_MS) beendet.push(...(F.beendet || [])); // (platz5) die Rente an BEIDEN Türen
            const { lebend, lebendHier, rente } = wacheLebend({ t, jetzt, arbeiter, F: WL().wortLesen(), briefe: werkJson(WERK_BRIEFE) || {}, beendet }); // prettier-ignore
            // ob der Rücktausch eines verwaisten Blobs heiß geht (`verwaistHeilen`, nur für Kandidaten gefragt): `kaltVorab` über dem Text der Linie
            const kalt = (x) => {
                const g = gitRuf("show", `HEAD:${x.datei}`);
                const m = gitRuf("show", "HEAD:cores.manifest.json");
                return g.status === 0 && m.status === 0 ? kaltVorab({ [x.datei]: g.stdout }, JSON.parse(m.stdout)) : `${x.datei} steht nicht an der Linie`; // prettier-ignore
            };
            // wer ein Buch hält (`scheibeRiss`): der Autor eines fremden Tauschs seiner Datei, der Baum, der sie offen hält
            const blatt = werkJson(WERK_WUNDEN) || {};
            const halter = (b) => [...new Set([...((t && t.tausch) || []).filter((x) => x.gebucht === false && path.basename(String(x.datei), ".js") === b).map((x) => x.autor), ...Object.values(blatt.baeume || {}).filter((B) => (B.offen || []).some((x) => path.basename(String(x.d), ".js") === b)).map((B) => B.name)])]; // prettier-ignore
            const o = { tuer: ort.tuer, geraet, jetzt, lebend, lebendHier, rente, kalt, halter };
            const rb = bildLebt(nerven.bild, bildLesung(t, jetzt), o);
            const re = t ? erdbauLebt(nerven.erdbau, t, o) : { zustand: nerven.erdbau, worte: [] };
            const rv = t ? verwaistHeilen(nerven.verwaist, t, o) : { zustand: nerven.verwaist, worte: [], zurueck: [] };
            // DER VERWAISTE BLOB FÄLLT SELBST (tuer9, platz1): je toter Autor EIN Rücktausch als Akt der Tür (Autor „verwaist“, `--auf <autor>`:
            // die Sperre des einen Halters lässt nur SEINEN Blob fallen) — die Tür tauscht, die Wache entschied
            for (const z of rv.zurueck) {
                const zug = [...(z.dateien.length ? [{ datei: z.dateien[0], mit: z.dateien.slice(1), zurueck: true, auf: z.autor }] : []), ...(z.wege.length ? [{ tuer: Object.fromEntries(z.wege.map((d) => [d, null])), zurueck: true, auf: z.autor }] : [])]; // prettier-ignore
                const was = `${z.autor} (${[...z.dateien, ...z.wege].map((d) => `${d} ${z.blobs[d]}`).join(", ")}${z.nr.length ? `, Akt ${z.nr.join(", ")}` : ""})`;
                for (const b of zug)
                    void werkbankRuf(ort.tuer, "/tausch", b, undefined, { autor: "verwaist", baum: "verwaist" }) // prettier-ignore
                        .then((a) => sag(`VERWAIST: ${was} ${a && a.fehler ? `— der Rücktausch fiel: ${String(a.fehler).slice(0, 200)}` : a && a.kalt ? `ging kalt (${String(a.kalt).slice(0, 120)})` : "liegt auf der Linie"}`)) // prettier-ignore
                        .catch((e) => sag(`VERWAIST: der Rücktausch von ${was} warf: ${String(e.message || e).slice(0, 200)}`));
            }
            const rs = t ? scheibeRiss(nerven.scheibe, t, o) : { zustand: nerven.scheibe, worte: [] };
            nerven = { bild: rb.zustand, erdbau: re.zustand, verwaist: rv.zustand, scheibe: rs.zustand };
            const r = { worte: [...rb.worte, ...re.worte, ...rv.worte, ...rs.worte] };
            if (!r.worte.length) return;
            const F = WL().wortLesen();
            // derselbe Fall an denselben Empfänger steht schon im Protokoll (ein Vorgänger dieses Wächters sprach ihn): kein zweites Wort binnen
            // FALL.wiederMs — der Fall ist das FELD des Worts (bruch1, `fallOffen`), nie ein Rest des gekürzten Texts
            const neu = r.worte.map((x) => ({ ...x, an: WL().fallOffen(F, x, jetzt) })).filter((x) => x.an.length);
            const ws = neu.map((x) => ({ w: WL().wortNeu({ von: "andon", geraet, an: x.an, text: x.text, stoss: x.stoss, fall: x.fall }, Date.now()) })).filter((e) => e.w); // prettier-ignore
            if (!ws.length) return;
            WL().wortAnhaengen(ws);
            for (const e of ws) sag(`NERV → ${e.w.an.join(", ")}: „${e.w.text.slice(0, 200).replace(/[„“]/g, "")}“`); // das Wort als Zitat: ein Vermerk der Wache, nie ihr eigenes Urteil (scripts/lib/urteil-zeile.cjs)
            sendeWorte();
        } finally {
            nervLaeuft = false;
        }
    };
    setInterval(() => void nervTakt().catch((e) => sag(`Nerv des Bilds: ${e.message}`)), WERK.erneuernMs);
    sag(`wacht über ${baeume.size} regsame Bäume (pid ${process.pid})`);
    await new Promise(() => {});
}

Object.assign(WERKBANK_NAMEN, { buchWache }); // prettier-ignore
module.exports = { binden: () => { ({ BLICK_BILDER, BLICK_SPIELER, GL, GL_FRAGE, HALTER_LIB, PORT, RAUM_SEITE, TEILEN_LIB, WACHE_HERZ, WERK, WERK_BRIEFE, WERK_CODE, WERK_HL, WERK_LIB, WERK_VORSCHAU, WERK_WUNDEN, WERK_ZEICHEN, STUDIO_TUEREN, studioAkt, WL, WUNDE_STILL_MS, andonWorte, arbeiterName, bildLebt, bildLesung, erdbauLebt, folgeWundenSieben, fremdAusBlatt, fs, gitDa, gitKennung, gitRuf, gliederStand, kaltVorab, klonWert, linieStossLesen, linieStossen, mappeSeiteFern, nervGlied, path, raumUrteil, root, rotWunde, scheibeRiss, verwaistHeilen, wacheBefehl, wacheGesund, wacheLebend, wacheTod, weltZustand, werkBaeume, werkBaum, werkBlob, werkBroker, werkGeraetStand, werkGeraeteKacheln, werkHaushaltStand, werkJson, werkMeister, werkSpuer, werkWacheStarte, werkbankRuf, wundenAmTaeter } = WERKBANK_NAMEN); } }; // prettier-ignore
