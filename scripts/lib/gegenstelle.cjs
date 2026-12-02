// gegenstelle.cjs — DIE ZWEITE GEGENSTELLE DER SITZUNG (Karte 2: erleben.spieler.gemeinsam#1, erleben.kopplung.geteilter-sinn#1,
// erleben.schoepfen.teilen#2). B ist ein zweiter echter Client mit FRISCHEM Profil (eigener Browser-Kontext: leerer Speicher), der
// über den Weg des Spiels in die Welt von A kommt: A teilt die Welt (`teileWelt`, stamm/netz-identitaet.js — Rolle host, die
// Adresse signiert), B gibt den Code in den Chat (`empfangeWerk` → `_empfangeWelt` → `_weltBeitritt`, stamm/netz-p2p.js:61 →
// world-snapshot → Gast im Raum von A, `_p2pMsgPeerJoin`). Der Broker ist der signaling-server des Spiels auf eigenem Port (nie
// 4313, der Server des Schöpfers). Kein zweiter Kanal: was zu B reist, reist über stamm/netz-p2p.js.
//
// Die Leser (je Sprosse, gelesen in den Seiten, nie gerechnet daneben):
//   oeffne      → B, die Zahl der Gegenstellen je Seite (`state.p2p.peers`) und die Geste → B steht im Raum (ms)
//   leibLatenz  → Taste an A (keydown im Fenster von A) → der erste Takt von B, in dem der Leib von A bewegt UND sichtbar steht
//                 (das Bild dieses Takts zeichnet ihn); Proben, p95. Band: ITU-T G.114 (2003), Einweg ≤ 150 ms für Interaktion.
//   tatSpur     → A gräbt im Gespräch („voxel carve“, der Weg des Spielers → dslRun → Netz); B trägt dieselbe Spur: die Edits
//                 (Art, Radius, Ort) und der Boden an jedem Edit (`_voxelSurfaceY`) — gleich = 1
//   werkBeiB    → A baut im Gespräch („bau mir ein haus“); die Sekunden, bis das Werk bei B in der Welt steht, und ob B es im
//                 Kegel seiner Kamera trägt
//   kundeTaten  → A tut n Taten am Ort mit Bewohnern, ehe B kommt (je ein Schlag des Spielers neben einem Bewohner im Freien,
//                 `damageCreature` Quelle "player"); die Tat als Wahrheit Wer · Was · Wo · Ort und die Pose von A am Ort
//   kundeBeiB   → B an dieser Pose: die Bewohner von B, die die Kunde im Gedächtnis tragen (Gedächtnis „gewalt“, der Leser der
//                 Station), und wie viele der Taten sie Wer · Was · Wo richtig nennen (kunde-core.js `nenntRichtig`); die Akten
//                 des Orts bei B mit Wer und Wo
//   bildPaar    → dieselbe Pose an A und B (der Spieler von B an die Pose von A, die Leiber verborgen), je Seite das Bild des
//                 Spiels (Canvas), Anteil der Pixel über der Schwelle; das Rauschen: zwei Bilder von A hintereinander
//
// Rufer: die Stationen (Zweig `punkte-maschine`, über den Browser der Sitzung, `H.verbinde`) und der Selbstlauf
// `node scripts/lib/gegenstelle.cjs [--selbsttest]` (eigener save-server, Null-Rezept: Mechanik, nie Bild oder Zeit eines Geräts).
"use strict";
const path = require("path");
const fs = require("fs");
const { startProc, eigenePorte, frageJa, sleep, halteBis, waitForFrist } = require("./welt-boot.cjs");
const { pngLesen } = require("./abnahme-urteil.cjs");

const SCHWELLE = 24; // die Pixel-Schwelle des Bildpaars (wie g4 PAAR_SOLL.schwelle, abnahme-urteil bildRauschen)
const LATENZ_PROBEN = 20;

// die Hauptschleife meldet sich selbst („Hauptschleife gestartet“, dirigent-ankunft.js) — erst danach hört der Chat
function schleifenMarke() {
    const log = console.log;
    console.log = function (...a) {
        if (a.some((x) => typeof x === "string" && x.includes("Hauptschleife gestartet"))) window.__gsSchleife = Date.now();
        return log.apply(this, a);
    };
}

// DIE PUMPE des Selbstlaufs (headless gibt nur der vorderen Seite rAF): ein Zeitgeber treibt den Takt jeder Seite — wie die
// Mehrspieler-Wand (`seitenPumpe`, scripts/diag-mp-sync.cjs); am Gerät der Station tickt jede Seite in ihrem eigenen Fenster
function pumpe() {
    setInterval(() => {
        const r = window.anazhRealm;
        if (!r || !r._gameLoopTick || !window.__gsSchleife) return;
        try {
            r._gameLoopTick(performance.now());
        } catch {
            /* der Loop trägt seine eigene Fehlerwand */
        }
    }, 16);
}

// DER DECKEL DES LAUFS (Koordinator 1.12. 21:41, GTX 1060: B trat an festen 60 s nicht bei, die Stationen fielen „Umfang nicht
// erzeugbar“): das Öffnen und die Kunde warten auf ihr Ereignis bis `bis` (die Uhr der Station: ihr Deckel abzüglich der Messung
// danach), nie auf feste Sekunden — die Frist eines Schritts ist der Rest bis dahin; ohne Deckel ROT beim Namen
const restBis = (bis, was) => {
    if (!Number.isFinite(bis)) throw new Error(was + " — ohne Deckel (`bis`: die Uhr der Station, Date.now() + Rest des Laufs)");
    const ms = bis - Date.now();
    if (!(ms > 0)) throw new Error(was + " — der Deckel des Laufs riss davor");
    return ms;
};
// Wirft die Bedingung selbst, meldet puppeteer nur „Waiting failed“ — der Grund steht in `cause` (e083a861, GTX 1050: „kein Bewohner
// im Freien bei A … (Waiting failed)“ nach 308 von 712 s); die Täter-Zeile trägt ihn und die Lage der Seite (das Spiel da? das Alter
// des Dokuments in s — jünger als der Lauf: die Seite lud neu)
const warte = async (page, fn, ms, was, ...arg) => {
    try {
        await page.waitForFunction(fn, { timeout: ms, polling: 100 }, ...arg);
    } catch (e) {
        const grund = String(e.message).split("\n")[0].slice(0, 120) + (e.cause ? ": " + String(e.cause.message || e.cause).split("\n")[0].slice(0, 160) : ""); // prettier-ignore
        const lage = await page.evaluate(() => ({ spiel: !!window.anazhRealm, dokumentS: Math.round(performance.now() / 1000) })).catch((x) => ({ fehlt: String(x.message).slice(0, 80) })); // prettier-ignore
        throw new Error(was + " — nicht binnen " + Math.round(ms / 1000) + " s (" + grund + ") · Seite " + JSON.stringify(lage));
    }
};

// der Satz eines Spielers im Gespräch (Feld leeren, tippen, Enter) — wie scripts/diag-mp-sync.cjs `sage`
async function sage(page, satz) {
    await page.focus("#chat-input");
    await page.evaluate(() => (document.getElementById("chat-input").value = ""));
    await page.keyboard.type(satz);
    await page.keyboard.press("Enter");
}

const netzZahl = (p) =>
    p.evaluate(() => {
        const s = window.anazhRealm.state, p2p = s.p2p, wm = s.worldMeta || {};
        return { peers: p2p.peers.size, verbunden: !!p2p.connected, raum: p2p.room, peerId: p2p.peerId, rolle: wm.role || null, welt: wm.worldId || null };
    });

// B ÖFFNEN: der Broker, die Geste des Senders an A, B frisch, die Geste des Empfängers an B. → { B, ctx, gesteMs, code, abbau }
async function oeffne(browser, A, { url = A.url(), nullRenderer = null, bis, viewport = { width: 1280, height: 720 }, vorSeite = [] } = {}) {
    restBis(bis, "B öffnen");
    const [SIG] = await eigenePorte("GEGENSTELLE_SIGNAL_PORT");
    const signal = await startProc(path.join(__dirname, "..", "..", "signaling-server.js"), /lauscht/, { ANAZH_SIGNALING_PORT: String(SIG) });
    const broker = "ws://127.0.0.1:" + SIG;
    // A: was die Probe an A ändert, nimmt der Abbau zurück (Adresse, Rolle, Absicht) — die Welt der Sitzung bleibt, wie sie war
    const vorA = await A.evaluate((b) => {
        const r = window.anazhRealm, s = r.state, wm = s.worldMeta || {};
        const vor = { url: s.p2p.url, rolle: wm.role || "solo", an: !!s.p2p.enabled };
        const e = document.getElementById("p2p-url");
        if (e) (e.value = b), e.dispatchEvent(new Event("change"));
        else s.p2p.url = b;
        return vor;
    }, broker);
    let ctx = null;
    // B bleibt bis browser.close offen: die Weiche von welt-boot zählt dort die Seiten, die zeichnen — B ist die eine (Probe ac8b05c7:
    // „keine seiner 1 Seiten arbeitet auf der GPU“, weil der Abbau B vorher schloss); nur ein gescheitertes Öffnen schließt B selbst
    const abbau = async () => {
        await A.evaluate((vor) => {
            const r = window.anazhRealm, s = r.state;
            if (s.p2p.enabled !== vor.an) document.getElementById("p2p-toggle").click();
            const e = document.getElementById("p2p-url");
            if (e) (e.value = vor.url), e.dispatchEvent(new Event("change"));
            if (s.worldMeta) s.worldMeta.role = vor.rolle;
            s.p2p.role = vor.rolle;
            r.saveState();
        }, vorA).catch(() => {});
        signal.kill();
    };
    try {
        const t = await A.evaluate(async () => {
            const h = await window.anazhRealm.teileWelt();
            return h && h.ok ? { code: h.code } : { grund: (h && h.grund) || "kein Code" };
        });
        if (!t.code) throw new Error("A teilt die Welt nicht (`teileWelt`: " + t.grund + ")");
        await warte(A, () => window.anazhRealm.state.p2p.connected === true, restBis(bis, "A am Broker"), "A verbunden am Broker " + broker);
        ctx = await browser.createBrowserContext();
        const B = await ctx.newPage();
        if (viewport) await B.setViewport(viewport);
        if (nullRenderer) await nullRenderer(B);
        await B.evaluateOnNewDocument(frageJa);
        await B.evaluateOnNewDocument(schleifenMarke);
        for (const f of vorSeite) await B.evaluateOnNewDocument(f);
        const tBoot = Date.now();
        await B.goto(url, { waitUntil: "domcontentloaded", timeout: restBis(bis, "B lädt") });
        const konsole = [];
        // die Zeilen des Beitritts beim Namen (e23cb408/3d6f8be0, GTX 1050: die letzten sechs Zeilen von B waren „FPS-Einbruch“, der
        // Grund des gescheiterten Beitritts fiel heraus): B ohne den Einbruch, A nur, was den Snapshot an den Joiner trägt
        // Fehler, Warnungen und die Zeilen der Welt bleiben (st19: der Tausch brach, B lud neu, und die acht Zeilen des neuen Boots
        // spülten den Bruch heraus; 0b5a594d: die Warnungen von TSL ebenso); die Neuladungen von B nach dem ersten Laden gezählt
        B.on("console", (m) => (m.type() === "error" || /WELT|Welt-|Tausch|Beitritt|Snapshot/.test(m.text())) && !/FPS-Einbruch|THREE\.TSL:/.test(m.text()) && (konsole.push(m.text().slice(0, 300)), konsole.length > 8 && konsole.shift())); // prettier-ignore
        // der Bruch des Tauschs vorn in der Täter-Zeile (d717a28a: die Probe kürzt jede Zeile bei 1 500 Zeichen — der Name des Knotens
        // fiel hinter zwei Zeilen des Wassers heraus)
        const bruchB = [];
        B.on("console", (m) => /WELT-WECHSEL|Tausch am Ort brach/.test(m.text()) && bruchB.length < 2 && bruchB.push(m.text().replace(/^.*?WELT-WECHSEL: /, "").replace(/ at AnazhRealm\._weltAbschied.*$/, "").slice(0, 400))); // prettier-ignore
        let ladungenB = 0;
        B.on("framenavigated", (f) => f === B.mainFrame() && ladungenB++);
        const konsoleA = [];
        const hoerA = (m) => /Snapshot|Joiner|world-request|verweigert|Erbgut/i.test(m.text()) && (konsoleA.push(m.text().slice(0, 200)), konsoleA.length > 6 && konsoleA.shift()); // prettier-ignore
        A.on("console", hoerA);
        await warte(B, () => !!window.__gsSchleife && !!window.anazhRealm && !!window.anazhRealm.state.playerMesh, restBis(bis, "B bootet"), "B bootet (frisches Profil)");
        // der Mensch tippt den Code, wenn die Welt zu sehen ist: B mit Bild wartet auf sein erstes Weltbild (`_weltbildDa`, der Ladeschirm weicht)
        if (!nullRenderer) await warte(B, () => !!window.anazhRealm.state._weltbildDa, restBis(bis, "B zeichnet"), "B zeichnet sein erstes Weltbild");
        const bootMs = Date.now() - tBoot; // B lädt, bootet und zeichnet (mit Bild) sein erstes Weltbild — der Boot des Geräts
        const leer = await B.evaluate(() => window.anazhRealm.state.p2p.peers.size);
        const t0 = Date.now();
        await B.evaluate((c) => (document.getElementById("chat-input").value = c), t.code);
        await B.focus("#chat-input");
        await B.keyboard.press("Enter");
        await warte(B, () => window.anazhRealm.state.p2p.peers.size >= 1 && window.anazhRealm.state.p2p.connected, restBis(bis, "B tritt bei"), "B tritt über den Code bei (empfangeWerk → _weltBeitritt)").catch(async (e) => {
            // der Täter beim Namen: was B in diesem Moment trägt (Netz, Feld, Fokus) und seine letzten Konsolen-Zeilen
            const z = await B.evaluate(() => {
                const s = window.anazhRealm.state, f = document.getElementById("chat-input");
                return { verbunden: s.p2p.connected, peers: s.p2p.peers.size, feld: f ? f.value.slice(0, 40) : "kein Feld", fokus: (document.activeElement || {}).id || "-", weltbild: !!s._weltbildDa };
            }).catch((x) => ({ fehlt: String(x.message).slice(0, 80) }));
            throw new Error(e.message + " · B lud " + ladungenB + "× neu" + (bruchB.length ? " · Bruch B: " + bruchB.join(" | ") : "") + " · B: " + JSON.stringify(z) + " · A zum Joiner: " + (konsoleA.join(" | ") || "keine Zeile") + " · Konsole B: " + konsole.join(" | ")); // prettier-ignore
        });
        A.off("console", hoerA);
        const gesteMs = Date.now() - t0;
        // B SIEHT DIE WELT VON A: der Beitritt wechselt die Welt (`_weltWechsel`, stamm/speicher-laden.js) und zeigt den Ladeschirm,
        // bis die Ankunft am Ort steht — solange frisst das Spiel jede Taste (`_ladeschirmSteht`, stamm/dirigent-ankunft.js). Probe
        // 401d2a97 (Radeon): B stand im Ladeschirm „das Licht des Orts wird gemessen“, die Taste D trug ihn in 15 s keine 3 m
        await warte(B, () => !window.anazhRealm._ladeschirmSteht(), restBis(bis, "B sieht die Welt von A"), "B sieht die Welt von A (der Ladeschirm des Welt-Wechsels weicht)");
        const sichtMs = Date.now() - t0;
        await warte(A, () => window.anazhRealm.state.p2p.peers.size >= 1, restBis(bis, "A kennt B"), "A kennt B");
        return { B, ctx, broker, code: t.code, bootMs, gesteMs, sichtMs, leerVorher: leer, a: await netzZahl(A), b: await netzZahl(B), abbau };
    } catch (e) {
        if (ctx) await ctx.close().catch(() => {});
        await abbau();
        throw e;
    }
}

// TASTE AN A → LEIB IM BILD VON B: je Probe hält A die Taste, B wartet auf den ersten Takt (rAF), in dem der Leib von A
// sichtbar und ≥ 2 cm vom Stand vor der Taste steht. Die Uhr ist die Wanduhr der Seiten (performance.timeOrigin + now, dieselbe
// Maschine); die Taste zählt ab ihrem Eingang im Fenster von A (keydown, Capture).
async function leibLatenz(A, B, { proben = LATENZ_PROBEN, taste = "KeyW", frist = 4000 } = {}) {
    const idA = (await netzZahl(A)).peerId;
    await A.evaluate((taste) => {
        if (window.__gsTaste) return;
        window.__gsTaste = [];
        window.addEventListener("keydown", (e) => e.code === taste && !e.repeat && window.__gsTaste.push(performance.timeOrigin + performance.now()), true);
    }, taste);
    // A TAKTET: ruht sein Loop (die Werkbank ruht ihn zwischen ihren Befehlen, `_loopRuht`), läuft er für die Probe am Renderer
    // und ruht danach wieder — ohne Takt sendet A keinen Ort, B sähe nie einen Leib
    const ruhte = await A.evaluate(() => {
        const r = window.anazhRealm;
        const ruht = !!(r._loopRuht && r._loopRuht());
        if (ruht) r.state.renderer.setAnimationLoop(r._takt);
        return ruht;
    });
    try {
        // B kennt A mit Ort und sichtbarem Leib (die erste Position kam), ehe eine Probe ihren Stand nimmt
        await warte(B, (id) => { const e = window.anazhRealm.state.p2p.peers.get(id); return !!e && Number.isFinite(e.x) && !!e.mesh && e.mesh.visible; }, 20000, "B kennt den Leib von A nicht mit Ort (kein pos/Lockstep-Schritt von A)", idA);
        return await latenzProben(A, B, idA, { proben, taste, frist });
    } finally {
        if (ruhte) await A.evaluate(() => window.anazhRealm.state.renderer.setAnimationLoop(null)).catch(() => {});
    }
}

async function latenzProben(A, B, idA, { proben, taste, frist }) {
    const ms = [];
    const fehl = [];
    for (let i = 0; i < proben; i++) {
        await B.evaluate((id) => {
            const e = window.anazhRealm.state.p2p.peers.get(id);
            const p = e && e.mesh ? e.mesh.position.clone() : null;
            window.__gsLeib = { t: null, basis: p };
            const takt = () => {
                const g = window.__gsLeib;
                if (!g || g.t) return;
                const m = e && e.mesh;
                if (m && g.basis && m.visible && m.position.distanceTo(g.basis) >= 0.02) g.t = performance.timeOrigin + performance.now();
                else requestAnimationFrame(takt);
            };
            requestAnimationFrame(takt);
        }, idA);
        const nA = await A.evaluate(() => window.__gsTaste.length);
        // die Taste an A gehalten, bis ihr Ereignis bei B eintritt (der Leib von A bewegt sich dort) — nie nach der Wanduhr (halteBis)
        const h = await halteBis(B, { druck: () => A.keyboard.down(taste), los: () => A.keyboard.up(taste), ziel: () => window.__gsLeib.t, frist });
        const tB = h.erreicht ? h.wert : null;
        const tA = await A.evaluate((n) => window.__gsTaste[n] || null, nA);
        if (tA && tB) ms.push(Math.max(0, tB - tA));
        else fehl.push(i + ": " + (tA ? "der Leib bei B bewegte sich nicht binnen " + frist + " ms" : "die Taste kam bei A nicht an"));
        await B.evaluate(() => (window.__gsLeib = null));
        await sleep(700); // der Leib kommt bei B zur Ruhe (Lockstep-Reserve), ehe die nächste Probe ihren Stand nimmt
    }
    const s = ms.slice().sort((a, b) => a - b);
    const p95 = s.length ? rang(s, 0.95) : null;
    return { proben: ms.map((x) => Math.round(x)), p95: p95 === null ? null : Math.round(p95), median: s.length ? Math.round(rang(s)) : null, fehl };
}

// die Spur der Welt aus den Schreib-Akten: je Edit Art, Radius, Ort und der Boden dort (wie diag-mp-sync `abdruck` (e))
function spurDerSeite() {
    const r = window.anazhRealm, st = r.state;
    const edits = (st.worldMeta.voxelEdits || []).map((e) => [e.mode, e.r, e.x, e.y, e.z]);
    return { edits, boden: edits.map(([, , x, y, z]) => [r._terrainDensityAt(x, y, z), r._voxelSurfaceY(x, z)].map((v) => Math.round(v * 1000) / 1000)) };
}

// TAT VON A → DIESELBE SPUR BEI B: A gräbt im Gespräch; B trägt dieselben Edits und denselben Boden an ihnen
async function tatSpur(A, B, { satz = "voxel carve", frist = 8000 } = {}) {
    const n0 = (await A.evaluate(spurDerSeite)).edits.length;
    const t0 = Date.now();
    await sage(A, satz);
    await warte(A, (n) => (window.anazhRealm.state.worldMeta.voxelEdits || []).length > n, frist, "A gräbt nicht („" + satz + "“)", n0);
    const nA = (await A.evaluate(spurDerSeite)).edits.length;
    await warte(B, (n) => (window.anazhRealm.state.worldMeta.voxelEdits || []).length >= n, frist, "die Tat von A steht nicht bei B", nA);
    const ms = Date.now() - t0;
    await sleep(300); // eine zweite Anwendung landete danach
    const [a, b] = [await A.evaluate(spurDerSeite), await B.evaluate(spurDerSeite)];
    const gleich = JSON.stringify(a) === JSON.stringify(b) ? 1 : 0;
    return { gleich, taten: nA - n0, edits: [a.edits.length, b.edits.length], ms, ort: a.edits[a.edits.length - 1] || null, a: gleich ? null : a, b: gleich ? null : b };
}

// WERK VON A → BILD BEI B: B tritt an die Pose von A (Spieler, Blick), A baut im Gespräch; die Sekunden von der Geste bis zum
// ersten Takt von B, in dem das neue Werk (dieselbe Kennung) in seiner Welt UND im Kegel seiner Kamera steht
async function werkBeiB(A, B, { satz = "bau mir ein haus", frist = 15000 } = {}) {
    // das Werk des Satzes ist ein Werk AUS EINEM AKT: seine Kennung ist eine Funktion des Akts (`_werkKennung`, ein String,
    // stamm/siedlung-satz.js — jeder Peer nennt es gleich); was Saat und Gesetz daneben setzen (die lebende Siedlung,
    // `_genesisWerkSetzen`), trägt `_ausGesetz` — jeder Peer setzt es selbst, wenn er dort ist
    const ids = (p) => p.evaluate(() => (window.anazhRealm.state.architectures || []).filter((e) => typeof e.id === "string" && e.werk === true && !e._ausGesetz).map((e) => e.id));
    const pose = await poseVon(A);
    await stellePose(B, pose);
    const vorA = await ids(A);
    await B.evaluate(() => (window.__gsWerk = null));
    const t0 = Date.now();
    await sage(A, satz);
    const ausAkt = (vor) => (window.anazhRealm.state.architectures || []).some((e) => typeof e.id === "string" && e.werk === true && !e._ausGesetz && !vor.includes(e.id));
    await warte(A, ausAkt, frist, "A baut nicht („" + satz + "“)", vorA);
    const neu = (await ids(A)).filter((id) => !vorA.includes(id));
    await B.evaluate((neu) => {
        const takt = () => {
            const r = window.anazhRealm, s = r.state, T = window.THREE;
            const e = (s.architectures || []).find((x) => neu.includes(String(x.id)));
            if (e && e.position && s.camera) {
                // der Kegel der Kamera von B über den EINEN Bau (`_frustumVon`, stamm/dirigent-takt.js), nie ein eigenes Frustum
                const f = r._frustumVon(s.camera);
                if (f.containsPoint(new T.Vector3(e.position.x, e.position.y + 1, e.position.z))) return (window.__gsWerk = Date.now());
            }
            requestAnimationFrame(takt);
        };
        requestAnimationFrame(takt);
    }, neu);
    const steht = await B.waitForFunction(() => window.__gsWerk, { timeout: frist, polling: 50 }).then((h) => h.jsonValue()).catch(() => null);
    const da = await B.evaluate((neu) => neu.every((id) => (window.anazhRealm.state.architectures || []).some((e) => String(e.id) === id)), neu);
    return { neu, s: steht ? +((steht - t0) / 1000).toFixed(2) : null, beiB: da, imKegel: !!steht };
}

// DIE KUNDE (geteilter-sinn#2, kunde-core.js): A tut n Taten am Ort mit Bewohnern, ehe B kommt — der Ort legt die Akte ab
// (`_kundeAkte`), der Augenzeuge erinnert sie (`_kundeGesehen`); die Taten sind die Wahrheit, gegen die B urteilt
async function kundeTaten(A, { n = 10, bis } = {}) {
    const draussen = () => [...(window.anazhRealm._bewohnerSiedlungen || new Map()).values()].some((S) => (S.liste || []).some((b) => b.leib && !b.drinnen));
    await warte(A, draussen, restBis(bis, "die Taten"), "kein Bewohner im Freien bei A (der Ort der Taten)");
    const lebt = () => (window.anazhRealm.state.creatures || []).some((c) => c && c.position && !(c.hp <= 0));
    await warte(A, lebt, restBis(bis, "die Taten"), "keine Kreatur für die Tat bei A");
    const k = await A.evaluate((n) => {
        const r = window.anazhRealm, s = r.state;
        const S = [...r._bewohnerSiedlungen.values()].find((S) => (S.liste || []).some((b) => b.leib && !b.drinnen));
        const b = S.liste.find((b) => b.leib && !b.drinnen), p = b.leib.position;
        const c = (s.creatures || []).find((c) => c && c.position && !(c.hp <= 0));
        if (!c) return { fehlt: "keine Kreatur für die Tat bei A" };
        const wer = (s.player && typeof s.player.name === "string" && s.player.name.trim()) || ["ui.schoepfer-2"];
        // die Begegnung VOR den Taten am selben Ort (S4 `rufPunkte`): der Anteil der Bewohner, deren Raum zum Spieler die
        // erinnerte Furcht weitet (`_bewohnerSpielerAbstand`)
        const L = S.liste.filter((x) => x.leib);
        const furchtVorher = L.length ? L.filter((x) => r._kreaturFurchtErinnert(x.leib) > 0).length / L.length : 0;
        const taten = [];
        for (let i = 0; i < n; i++) {
            c.position.set(p.x + 2 + i, p.y, p.z + 2);
            taten.push({ wer, was: "gewalt", x: c.position.x, z: c.position.z, ort: S.key });
            r.damageCreature(c, 0.01, { source: "player" });
        }
        s.playerMesh.position.set(p.x + 6, r._voxelSurfaceY(p.x + 6, p.z + 6) + 1, p.z + 6);
        return { taten, ort: S.key, furchtVorher };
    }, n);
    if (k.fehlt) throw new Error(k.fehlt);
    k.pose = await poseVon(A);
    return k;
}

// B kommt an den Ort der Taten (die Pose von A dort); gelesen in B: die Zeugen (Bewohner mit Gedächtnis „gewalt“), was sie
// nennen, und die Akten des Orts mit Wer und Wo — richtigAnteil = Anteil der Taten, die ein Zeuge bei B Wer · Was · Wo richtig nennt
async function kundeBeiB(B, kunde, { bis } = {}) {
    await stellePose(B, kunde.pose);
    const geboren = () => [...(window.anazhRealm._bewohnerSiedlungen || new Map()).values()].some((S) => (S.liste || []).some((b) => b.leib));
    await warte(B, geboren, restBis(bis, "die Kunde bei B"), "kein Bewohner mit Leib bei B am Ort der Taten");
    const KB = await B.evaluate(({ taten, ort, furchtVorher }) => {
        const r = window.anazhRealm, K = window.__kundeCore;
        if (!K) return { fehlt: "B trägt das Buch der Kunde nicht (kunde-core.js)" };
        const bew = [...r._bewohnerSiedlungen.values()].flatMap((x) => x.liste || []);
        const mem = (b) => ((b.leib && b.leib.userData && b.leib.userData.memory) || []).filter((m) => m && m.type === "gewalt");
        const zeugen = bew.filter((b) => mem(b).length);
        const kunden = zeugen.flatMap((b) => mem(b).map((m) => m.content)).filter((c) => c && c.was);
        const richtig = taten.filter((t) => kunden.some((k) => K.nenntRichtig(k, t).kern)).length;
        const akten = Object.values((r.state.worldMeta || {}).settlementCells || {}).flatMap((c) => (c && c.akten) || []);
        return {
            taten: taten.length,
            richtig,
            richtigAnteil: taten.length ? richtig / taten.length : 0,
            bewohner: bew.filter((b) => b.leib).length,
            zeugen: zeugen.length,
            akten: akten.length,
            aktenMitWer: akten.filter((a) => a && a.wer && Number.isFinite(a.x)).length,
            // DIE BEGEGNUNG (mensch.K5, `_bewohnerSpielerAbstand`): der persönliche Raum eines Bewohners zum Spieler weitet sich um die
            // erinnerte Furcht seines Leibs (`_kreaturFurchtErinnert`) — die gehörte Kunde der Gewalt weitet ihn auch vor B
            furchtAnteil: bew.filter((b) => b.leib).length ? bew.filter((b) => b.leib && r._kreaturFurchtErinnert(b.leib) > 0).length / bew.filter((b) => b.leib).length : 0,
            // der Raum, den das Spiel selbst liest (`_bewohnerSpielerAbstand`, sein EINER Leser): geweitet nur, solange der Spieler geht
            // (`_bewohnerSpieler.weg`) — B steht hier, also tragen alle die Kapseln; die Weitung trägt `furchtAnteil`
            raumM: (() => {
                const L = bew.filter((b) => b.leib);
                return L.length ? +(L.reduce((s, b) => s + r._bewohnerSpielerAbstand(b), 0) / L.length).toFixed(2) : null;
            })(),
            raumRuheM: r.constructor.BEWOHNER.spielerRaumM,
            furchtVorher: Number.isFinite(furchtVorher) ? furchtVorher : null,
            ort,
        };
    }, kunde);
    // S4 (rufPunkte): wie viele Prozentpunkte der Bewohner am Ort B weiter meiden als vor den Taten von A
    if (Number.isFinite(KB.furchtVorher)) KB.rufPunkte = Math.round(100 * (KB.furchtAnteil - KB.furchtVorher));
    return KB;
}

// DER BLICK DER KUNDE (der Dreier): B an der Pose von A, Mittag, 2,5 m vor dem nächsten Bewohner draußen, das Gesicht zu ihm — das
// Bild von B nach `aus`, dazu die Furcht seines Leibs und sein Raum zum Spieler (`_bewohnerSpielerAbstand`). Der Raum wirkt in der
// LENKUNG der Gehenden (ein Stehender weicht nicht, Dorf am Mittag: 0 von 16 gehen); das Standbild zeigt Ort und Leib, die Zahl den Raum
// A geht 300 m fort, ehe B zielt: das Spiel zeigt den Mitspieler je Takt an seinem Ort (netz-p2p `_p2pUpdatePeer`), ein einmaliges
// Verbergen hält nicht — in Probe ac8b05c7 stand A mit Schild im Bild, wo der Bewohner stehen sollte
async function kundeBlick(B, pose, aus, A) {
    await stellePose(B, pose);
    await A.evaluate(() => {
        const r = window.anazhRealm, p = r.state.playerMesh.position;
        p.set(p.x + 300, r._voxelSurfaceY(p.x + 300, p.z) + 2, p.z);
    });
    const ziel = await B.evaluate(() => {
        const r = window.anazhRealm, s = r.state, p = s.playerMesh.position;
        r.setTimeOfDay(0.5, "spieler");
        const bew = [...r._bewohnerSiedlungen.values()].flatMap((x) => x.liste || []).filter((b) => b.leib && !b.drinnen);
        const d = (b) => Math.hypot(b.leib.position.x - p.x, b.leib.position.z - p.z);
        const o = bew.sort((a, b) => d(a) - d(b))[0];
        if (!o) return null;
        const z = o.leib.position, startM = d(o), n = startM || 1;
        const x = z.x + ((p.x - z.x) / n) * 2.5, zz = z.z + ((p.z - z.z) / n) * 2.5;
        p.set(x, r._voxelSurfaceY(x, zz) + 1, zz);
        window.__kundeZiel = o;
        return { startM: +startM.toFixed(2), furcht: +Math.max(0, r._kreaturFurchtErinnert(o.leib)).toFixed(3), raumM: +r._bewohnerSpielerAbstand(o).toFixed(2) };
    });
    // das Gesicht zum Bewohner: die EINE Blick-Wahrheit des Spiels (`state.yaw`/`state.pitch`, `_blickGierZu`, koerper-bewegung) —
    // bis Probe ac8b05c7 schrieb die Linse `cameraYaw`, ein Feld, das kein Leser liest (der Bewohner lag 135° neben der Blickachse)
    const zielen = async () => {
        const dm = await B.evaluate(() => {
            const s = window.anazhRealm.state, p = s.playerMesh.position, b = window.__kundeZiel;
            if (!b || !b.leib) return null;
            const z = b.leib.position;
            s.yaw = window.anazhRealm._blickGierZu(z.x - p.x, z.z - p.z);
            s.pitch = -0.12;
            return +Math.hypot(z.x - p.x, z.z - p.z).toFixed(2);
        });
        return dm;
    };
    await B.bringToFront();
    await zielen();
    await fremdeSchritte(B, 60, "der Blick der Kunde: B trägt A fort (60 Schritte)");
    const abstandM = await zielen();
    await sleep(300);
    const buf = await ((await B.$("canvas")) || B).screenshot({ type: "png" });
    fs.mkdirSync(path.dirname(aus), { recursive: true });
    fs.writeFileSync(aus, buf);
    return { bild: path.basename(aus), bytes: buf.length, ziel, abstandM };
}

// DIE SCHRITTE DER GEGENSTELLE (gate:apparat Klinge 5: nie nach der Wanduhr): wartet, bis `P` n weitere Lockstep-Schritte des
// Peers empfangen hat (die Folge `bufStart + buf.length`, netz-p2p `_p2pMsgInput`) — 60 Schritte tragen einen Anker (≈ 1 s des
// Senders). So hängt, was die Linse danach liest, an der Zeit der Gegenstelle, nie an der Last des Geräts; an der Frist ROT beim Namen
async function fremdeSchritte(P, n, label) {
    const s0 = await P.evaluate(() => {
        const e = [...window.anazhRealm.state.p2p.peers.values()][0], ls = e && e.lockstep;
        return ls ? ls.bufStart + ls.buf.length : -1;
    });
    const da = (s0, n) => {
        const e = [...window.anazhRealm.state.p2p.peers.values()][0], ls = e && e.lockstep;
        return !!ls && ls.bufStart + ls.buf.length >= s0 + n;
    };
    await waitForFrist(30000)(P, da, label, s0, n);
}

// was eine Seite von sich und vom fremden Leib trägt (sichtPaar, stehProben): der eigene Ort samt Boden des Felds, das Mesh des Peers
const sichtLies = () => {
    const r = window.anazhRealm, s = r.state, p = s.playerMesh.position;
    const e = [...s.p2p.peers.values()][0];
    const m = e && e.mesh;
    return {
        selbst: { x: p.x, y: p.y, z: p.z, boden: r._voxelSurfaceY(p.x, p.z) },
        // der Ort, an dem das Spiel den fremden Leib zeichnet: das Mesh steht bei (entry.x, entry.y + Gestalt-Versatz, entry.z)
        fremd: m ? { x: e.x, y: e.y, z: e.z, sichtbar: !!m.visible } : null,
        uhr: +s.timeOfDay.toFixed(3),
        leib: 2 * r.constructor.PLAYER_WALL_RADIUS,
    };
};

// DER BLICK AUF DEN FREMDEN LEIB (Probe 5cb89d48, eigenes Auge): beide Seiten waren einmal waagrecht zueinander gerichtet — dann ging
// B 3 m quer, A stand tiefer am Hang: im Bild von B stand nur das Schild von A, der Leib darunter außerhalb des Bilds, die Linse
// GRÜN. Vor jedem Schuss richtet jede Seite Gier und Neigung von IHRER Kamera auf die Mitte des gezeichneten fremden LEIBS — ohne sein
// Schild (`p2p-namensschild`, ein Sprite ohne Tiefentest: es steht immer im Bild, auch wenn der Leib verdeckt ist) — die EINE
// Blick-Wahrheit des Spiels (`state.yaw`/`state.pitch`, `_blickGierZu`, `_blickVorn`: Neigung = Höhe über der Waagrechten).
// `leibSeite` legt in jeder Seite `window.__gsLeibBox(m)` an: die Teile des Leibs (Mesh mit Stoff, kein Sprite) und ihre Box in der Welt.
const leibSeite = () => {
    window.__gsLeibBox = (m) => {
        const teile = [];
        m.traverse((o) => o.isMesh && !o.isSprite && o.material && o.geometry && teile.push(o));
        if (!teile.length) return null;
        const box = new THREE.Box3(), b = new THREE.Box3();
        for (const o of teile) {
            if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
            box.union(b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld));
        }
        return { teile, box };
    };
};
const zielen = (P) =>
    P.evaluate(() => {
        const r = window.anazhRealm, s = r.state, e = [...s.p2p.peers.values()][0], L = e && e.mesh && window.__gsLeibBox(e.mesh);
        if (!L || !s.camera) return false;
        const t = L.box.getCenter(new THREE.Vector3()), c = s.camera.position;
        s.yaw = r._blickGierZu(t.x - c.x, t.z - c.z);
        s.pitch = Math.atan2(t.y - c.y, Math.hypot(t.x - c.x, t.z - c.z));
        return true;
    });
// die Kamera folgt dem Blick erst im nächsten Bild der Seite (eine Seite im Hintergrund zeichnet nicht): vor Schuss und Lage nach vorn
// holen und warten, bis ihre Richtung die des Blicks ist (`_blickVorn`, Skalarprodukt ≥ 0,999 ≈ 2,6°) — das Ereignis, keine feste Frist
async function kameraFolgt(P, was) {
    await P.bringToFront();
    const folgt = () => {
        const r = window.anazhRealm, s = r.state, c = s.camera;
        if (!c) return false;
        const d = c.getWorldDirection(new THREE.Vector3()), v = r._blickVorn(s.yaw, s.pitch);
        return d.x * v.x + d.y * v.y + d.z * v.z >= 0.999;
    };
    await waitForFrist(10000)(P, folgt, was + ": die Kamera folgt dem Blick (Richtung · _blickVorn ≥ 0,999)");
}
// WO DER FREMDE LEIB IM BILD STEHT, an der Kamera des Schusses: die Mitte seines Leibs und sein Rahmen in Bild-Koordinaten (NDC, −1…1);
// der Strahl des Fadenkreuzes (`_raycastWorldHit`, das Feld) steht daneben als Zahl — er sieht kein Gras und trifft Kuppen, die das Bild
// nicht verdecken (f3ec2679, Radeon: „verdeckt in 5,79 m“, im Bild steht B ganz) —, das Urteil über das Verdecken fällt an den Pixeln
const MITTE_NDC = 0.2; // der Leib steht im mittleren Fünftel je Achse — weit weg von Konsole (x < −0,26) und Leiste (y < −0,6)
const bildLage = (P) =>
    P.evaluate(() => {
        const r = window.anazhRealm, s = r.state, e = [...s.p2p.peers.values()][0], L = e && e.mesh && window.__gsLeibBox(e.mesh);
        if (!L || !s.camera) return null;
        const t = L.box.getCenter(new THREE.Vector3()), c = s.camera.position;
        const dist = t.distanceTo(c);
        const h = r._raycastWorldHit(dist + 2);
        const vor = h && h.hit ? Math.hypot(h.x - c.x, h.y - c.y, h.z - c.z) : Infinity;
        const n = t.clone().project(s.camera);
        const R = { x0: 1, x1: -1, y0: 1, y1: -1 }, q = new THREE.Vector3();
        for (let i = 0; i < 8; i++) {
            q.set(i & 1 ? L.box.max.x : L.box.min.x, i & 2 ? L.box.max.y : L.box.min.y, i & 4 ? L.box.max.z : L.box.min.z).project(s.camera);
            [R.x0, R.x1, R.y0, R.y1] = [Math.min(R.x0, q.x), Math.max(R.x1, q.x), Math.min(R.y0, q.y), Math.max(R.y1, q.y)];
        }
        const p = s.playerMesh.position, cw = s.camera.getWorldPosition(new THREE.Vector3());
        // WAS DIE KAMERA VOM LEIB ZEICHNEN DARF (Probe f4d584a7: im Bild von B das Schild von A, der Leib fehlt — 2 % der Pixel): je Teil
        // die Kette der Sichtbarkeit bis zur Szene, die Ebene der Kamera, der Stoff; dazu die Stufe der Gestalt (`_gelenkStufe`) und
        // wo die Füße zum Feld der Seite stehen (der Leib unter dem Boden)
        const kette = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return q.name || q.type; return null; }; // prettier-ignore
        let zeichnet = 0;
        const fehlt = {};
        for (const o of L.teile) {
            const grund = kette(o) ? "unsichtbar an " + kette(o) : !o.layers.test(s.camera.layers) ? "Ebene " + o.layers.mask : !o.material.visible ? "Stoff aus" : null; // prettier-ignore
            if (grund) fehlt[grund] = (fehlt[grund] || 0) + 1;
            else zeichnet++;
        }
        // der gehäutete Leib zeichnet an seinen Knochen, nicht an seiner Matrix: der größte Abstand eines Knochens von der Mitte des Rahmens
        let knochenM = 0;
        const kp = new THREE.Vector3();
        for (const o of L.teile) if (o.isSkinnedMesh && o.skeleton) for (const k of o.skeleton.bones) knochenM = Math.max(knochenM, k.getWorldPosition(kp).distanceTo(t)); // prettier-ignore
        // je Teil kurz: gehäutet?, Ebene, sichtbar in der Kette, Höhe der Mitte über den Füßen und Größe (m) — der Leib in einer Zeile
        // DIE HAUT (79f12b10, Radeon: ohne jede der 38 Gruppen zeichnet der Leib 7 % seines Rahmens): je gehäutetem Teil der Ebene 0
        // die Haut, wie die CPU sie an den Knochen rechnet (`getVertexPosition`, bis 64 Ecken) — ihre Größe und ihre Mitte über den
        // Füßen — und wie viele Meshes der Szene dasselbe Skelett tragen (die Vorlage `_ofenVorlage` teilt die Geometrie, nie die Knochen)
        const skelette = new Map();
        s.scene.traverse((o) => o.isSkinnedMesh && o.skeleton && skelette.set(o.skeleton, (skelette.get(o.skeleton) || 0) + 1));
        const haut = L.teile.filter((o) => o.isSkinnedMesh && o.layers.mask & 1).map((o) => {
            const P = o.geometry.attributes.position, b = new THREE.Box3(), v = new THREE.Vector3(), schritt = Math.max(1, Math.floor(P.count / 64)); // prettier-ignore
            for (let i = 0; i < P.count; i += schritt) b.expandByPoint(o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld));
            const z = b.getSize(new THREE.Vector3());
            return +(b.getCenter(v).y - (e.y - r.constructor.PLAYER_FOOT_OFFSET)).toFixed(1) + "/" + Math.max(z.x, z.y, z.z).toFixed(1) + "×" + (skelette.get(o.skeleton) || 0); // prettier-ignore
        });
        const schirm = r._schirm ? r._schirm() : null;
        const halmPixel = [r._halmFernePixel ? +r._halmFernePixel.value.toPrecision(3) : null, schirm ? +(+schirm.pxJeM).toPrecision(4) : null, r._szeneSkalaWirk ? +r._szeneSkalaWirk().toPrecision(3) : null]; // prettier-ignore
        const teilListe = L.teile.map((o) => {
            const b = new THREE.Box3().copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld), z = b.getSize(new THREE.Vector3());
            return (o.isSkinnedMesh ? "s" : "m") + o.layers.mask + (kette(o) ? "u" : "") + ":" + (b.getCenter(new THREE.Vector3()).y - (e.y - r.constructor.PLAYER_FOOT_OFFSET)).toFixed(1) + "/" + Math.max(z.x, z.y, z.z).toFixed(1); // prettier-ignore
        });
        const gl = e.mesh.userData && e.mesh.userData._gelenk;
        const fussY = e.y - r.constructor.PLAYER_FOOT_OFFSET, feldY = r._voxelSurfaceY(e.x, e.z);
        return { x: +n.x.toFixed(3), y: +n.y.toFixed(3), vorn: n.z < 1, distM: +dist.toFixed(2), rahmen: R, feldVorM: +Math.min(vor, 999).toFixed(2), modus: s.cameraMode, kamUeberLeibM: +(c.y - p.y).toFixed(2), augeSoll: +(r.constructor.PLAYER_FOOT_OFFSET + r.constructor.EGO_AUGE_M).toFixed(2), auge: [+(cw.y - (p.y - r.constructor.PLAYER_FOOT_OFFSET)).toFixed(2), +(cw.y - r._voxelSurfaceY(cw.x, cw.z)).toFixed(2), +Math.min(r._ceilingHeadroom(), 99).toFixed(2)], wieseAuge: r._halmFerneAuge ? [+Math.hypot(r._halmFerneAuge.value.x - cw.x, r._halmFerneAuge.value.y - cw.y, r._halmFerneAuge.value.z - cw.z).toFixed(2), +r._halmFerneAuge.value.w.toFixed(2)] : null, teile: L.teile.length, zeichnet, fehlt, teilListe, haut, halmPixel, knochenM: +knochenM.toFixed(2), gestalt: e.meshKind + (gl ? (gl.istFern ? "/fern" : "/nah") : ""), fussUeberFeldM: Number.isFinite(feldY) ? +(fussY - feldY).toFixed(2) : null }; // prettier-ignore
    });
// DER LEIB IM BODEN (Null-Rezept nach f4d584a7: B frisch im Dorf zeichnet den stehenden A mit den Füßen 2,92 m unter seinem Feld, Sekunden
// später 0 m — A rührte sich nicht, das Feld von B an seinem Ort stand 2,9 m höher): ROT, wenn die Füße mehr als 0,3 m unter dem Feld der Seite stehen
const IM_BODEN_M = 0.3;
const imBoden = (l) => !!l && Number.isFinite(l.fussUeberFeldM) && l.fussUeberFeldM < -IM_BODEN_M;
// DAS AUGE DES SEHERS (97255ba3, GTX: B sah A hinter Gras-Blättern, die vor seiner Kamera groß wie Türen standen — die Schwellen der
// Häuser auf der Höhe des Horizonts): die Ego-Kamera steht auf ihrer Höhe über den eigenen Füßen (PLAYER_FOOT_OFFSET + EGO_AUGE_M,
// koerper-bewegung), nicht mehr als AUGE_TIEF_M darunter — ein tieferes Auge (die Decken-Probe `_ceilingHeadroom` klemmt es unter
// jede Decke der Physik) ist ROT beim Namen, die Decke steht als Zeuge daneben
const AUGE_TIEF_M = 0.3;
const augeTief = (l) => !!l && Array.isArray(l.auge) && l.auge[0] < l.augeSoll - AUGE_TIEF_M;
const inMitte = (l, mitte = MITTE_NDC) => !!l && l.vorn && Math.abs(l.x) <= mitte && Math.abs(l.y) <= mitte;
// DER LEIB IN DEN PIXELN (f3ec2679, eigenes Auge: B stand auf der Kuppe, ein Grasbüschel vor dem Auge, von A nur das Schild): derselbe
// Blick ein zweites Mal ohne den fremden Leib (sein Stoff unsichtbar — `mesh.visible` setzt das Spiel je Bild neu), gezählt die Pixel im
// Rahmen des Leibs, die sich ändern (Σ|ΔRGB| > 60). Sichtbar ist er, wenn sie ≥ 15 % des Rahmens decken. Nur auf der echten GPU (das
// Null-Rezept zeichnet nichts); die stehende Kamera trägt das Urteil, die gehende verschiebt den Grund zwischen den zwei Schüssen.
const LEIB_PIXEL_ANTEIL = 0.15;
function leibPixel(mit, ohne, rahmen) {
    const { W, H } = mit;
    const x0 = Math.max(0, Math.floor(((rahmen.x0 + 1) / 2) * W)), x1 = Math.min(W - 1, Math.ceil(((rahmen.x1 + 1) / 2) * W));
    const y0 = Math.max(0, Math.floor(((1 - rahmen.y1) / 2) * H)), y1 = Math.min(H - 1, Math.ceil(((1 - rahmen.y0) / 2) * H));
    let n = 0, anders = 0;
    for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
            const i = (y * W + x) * 4;
            n++;
            if (Math.abs(mit.u8[i] - ohne.u8[i]) + Math.abs(mit.u8[i + 1] - ohne.u8[i + 1]) + Math.abs(mit.u8[i + 2] - ohne.u8[i + 2]) > 60) anders++;
        }
    return { px: anders, rahmenPx: n, anteil: n ? +(anders / n).toFixed(3) : 0 };
}
// WO DER LEIB ÜBERHAUPT ZEICHNET (dc881f22, GTX: kein Verdecker am Strahl — ohne jede Gruppe blieb A bei 0 %): dieselben zwei Bilder, gezählt
// im GANZEN Bild, die Box der geänderten Pixel (Bild-Pixel) — zeichnet der Leib woanders als in seinem Rahmen (an der Kamera, verzerrt), steht
// es hier; 0 Pixel heißt: der abgeschickte Leib färbt kein Pixel
function leibGanz(mit, ohne) {
    const { W, H } = mit;
    let n = 0, x0 = W, y0 = H, x1 = -1, y1 = -1; // prettier-ignore
    for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            if (Math.abs(mit.u8[i] - ohne.u8[i]) + Math.abs(mit.u8[i + 1] - ohne.u8[i + 1]) + Math.abs(mit.u8[i + 2] - ohne.u8[i + 2]) <= 60) continue; // prettier-ignore
            n++;
            [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
        }
    return { px: n, box: n ? [x0, y0, x1, y1] : null, bildPx: W * H };
}
// ob die Haupt-Kamera den Leib überhaupt abschickt (f4432134, GTX: B sah A in 1 % der Pixel — gezeichnet hinter etwas oder nie
// gezeichnet?): zwei Bilder lang zählt `onBeforeRender` (der Renderer ruft ihn je Objekt mit der Kamera des Passes) die Teile, die die
// Kamera des Spiels abschickt, und die anderer Pässe (Schatten); danach dasselbe Bild ohne den Stoff des Leibs
async function ohneLeib(P) {
    const zug = await P.evaluate(async () => {
        const s = window.anazhRealm.state, e = [...s.p2p.peers.values()][0], L = window.__gsLeibBox(e.mesh);
        const haupt = new Set(), andere = new Set(), alt = L.teile.map((o) => [o, o.onBeforeRender]);
        for (const [o, f] of alt)
            o.onBeforeRender = function (r, sc, cam) {
                (cam === s.camera ? haupt : andere).add(o);
                return f.apply(this, arguments);
            };
        const zwei = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
        await zwei();
        for (const [o, f] of alt) o.onBeforeRender = f;
        window.__gsVerborgen = L.teile.flatMap((o) => [].concat(o.material)).map((m) => [m, m.visible]);
        for (const [m] of window.__gsVerborgen) m.visible = false;
        await zwei();
        return { haupt: haupt.size, andere: andere.size };
    });
    const buf = await ((await P.$("canvas")) || P).screenshot({ type: "png" });
    await P.evaluate(() => {
        for (const [m, v] of window.__gsVerborgen) m.visible = v;
    });
    return { buf, zug };
}

// DER VERDECKER BEIM NAMEN (97255ba3, 1f6f7716: B zeichnet 6 von 12 Teilen von A mittig in 7 m, das Auge 2,1 m über den Füßen, die Decke
// frei, Feld, Gitter und Wiese gleich — und doch 0–1 % der Pixel): fällt der Leib in den Pixeln, sucht die Seite den Verdecker über JEDE
// gezeichnete Gruppe (der Name `_taeterName` des Regler-Spiegels; der Boden aus den Einträgen von `state.voxelChunks`, die ohne Eltern
// zeichnen) durch HALBIEREN: erst alle aus — erscheint der Leib nicht, zeichnet er selbst nichts (der Täter ist der Leib) —, dann je
// Schritt die Hälfte, ohne die er erscheint, bis eine Gruppe steht (oder ein Paar, das nur gemeinsam deckt). Je Schritt zwei Bilder (mit ↔
// ohne Leib, `leibPixel`). Bis 0abc3843 wählte die Linse die Gruppen an der Box nahe am Strahl — die Wiese der GPU (Wahl und Streckung
// im Stoff) trägt keine Box, an der die CPU sie fände: geprüft 13 Gruppen, der Verdecker nicht darunter.
async function verdecker(P, rahmen) {
    const namen = await P.evaluate(() => {
        const r = window.anazhRealm, s = r.state, e = [...s.p2p.peers.values()][0], leib = new Set(window.__gsLeibBox(e.mesh).teile); // prettier-ignore
        const nameVon = (o) => { for (let x = o; x; x = x.parent) { const n = r.constructor._taeterName(x); if (n) return n; } return o.type; }; // prettier-ignore
        const G = new Map();
        const nimm = (o) => {
            if (!o.material || leib.has(o) || !o.visible) return;
            for (let x = o; x; x = x.parent) if (x === e.mesh) return; // der Leib selbst (Schild, Teile ohne Stoff-Box)
            const n = nameVon(o);
            (G.get(n) || G.set(n, []).get(n)).push(o);
        };
        s.scene.traverse((o) => (o.isMesh || o.isPoints || o.isLine || o.isSprite) && nimm(o));
        for (const x of (s.voxelChunks || new Map()).values()) if (x && x.mesh) nimm(x.mesh);
        window.__gsGruppen = G;
        return [...G.keys()];
    });
    const bild = async () => pngLesen(await ((await P.$("canvas")) || P).screenshot({ type: "png" }));
    const schalte = (liste, leibAus) =>
        P.evaluate(
            async ({ liste, leibAus }) => {
                const s = window.anazhRealm.state, e = [...s.p2p.peers.values()][0], L = window.__gsLeibBox(e.mesh);
                window.__gsAus = liste.flatMap((n) => window.__gsGruppen.get(n) || []).map((o) => [o, o.visible]);
                for (const [o] of window.__gsAus) o.visible = false;
                window.__gsStoffe = L.teile.flatMap((o) => [].concat(o.material)).map((m) => [m, m.visible]);
                if (leibAus) for (const [m] of window.__gsStoffe) m.visible = false;
                await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
            },
            { liste, leibAus }
        );
    const zurueck = () =>
        P.evaluate(() => {
            for (const [o, v] of window.__gsAus || []) o.visible = v;
            for (const [m, v] of window.__gsStoffe || []) m.visible = v;
        });
    const probe = async (liste) => {
        await schalte(liste, false);
        const mit = await bild();
        await zurueck();
        await schalte(liste, true);
        const ohne = await bild();
        await zurueck();
        return leibPixel(mit, ohne, rahmen).anteil;
    };
    const schritte = [];
    let rest = namen;
    const alle = await probe(rest);
    schritte.push({ aus: rest.length, anteil: alle });
    if (alle < LEIB_PIXEL_ANTEIL) return { gruppen: namen.length, schritte, taeter: "der Leib selbst (ohne jede Gruppe " + Math.round(100 * alle) + " %)" }; // prettier-ignore
    while (rest.length > 1) {
        const [a, b] = [rest.slice(0, rest.length >> 1), rest.slice(rest.length >> 1)];
        const pa = await probe(a);
        schritte.push({ aus: a.length, anteil: pa });
        if (pa >= LEIB_PIXEL_ANTEIL) {
            rest = a;
            continue;
        }
        const pb = await probe(b);
        schritte.push({ aus: b.length, anteil: pb });
        if (pb >= LEIB_PIXEL_ANTEIL) {
            rest = b;
            continue;
        }
        return { gruppen: namen.length, schritte, taeter: "nur gemeinsam: " + rest.slice(0, 12).join(", ") + (rest.length > 12 ? " …" : "") }; // prettier-ignore
    }
    return { gruppen: namen.length, schritte, taeter: rest[0] };
}

// DER STOFF ODER DIE GESTALT (18b02ecc, Radeon: ohne jede der 38 Gruppen zeichnet der Leib von A bei B 4 % seines Rahmens, sein Schatten
// liegt auf dem Hang — die Zwillinge der Ebene 2 werfen, die sechs Teile der Ebene 0 färben kein Pixel): ist der Leib selbst der Täter,
// tragen seine Teile der Kamera-Ebene je Bild einen rohen Grund-Stoff (MeshBasicNodeMaterial, die Haut bleibt am Mesh) — zeichnet er
// (mit ↔ ohne, `leibPixel`), ist der Stoff der Täter, und die Linse nennt seine Art je Teil (Typ, Deckung, Schwelle, Tiefe, Seite, Knoten);
// zeichnet auch er nicht, steht die Gestalt auf der GPU nicht, wo die CPU sie rechnet (Haut, Knochen).
// 8f4910fb (GTX 1060): der Grund-Stoff zeichnet 34 % — der STOFF ist der Täter. Ein Zug, den WebGPU verwirft, färbt kein Pixel, der
// Schatten-Pass (sein eigener Stoff) zeichnet weiter: die Linse fängt den Fehler des Geräts im Bild mit den eigenen Stoffen
// (`pushErrorScope` validation, das Wort des Geräts) und zeichnet die Teile mit dem KLON ihres Stoffs (dieselben Knoten, neue
// Render-Objekte): zeichnet der Klon, hält der Renderer am alten Stoff einen alten Stand, sonst trägt der Graph des Stoffs den Bruch.
const geraetFehler = (P) =>
    P.evaluate(async () => {
        const r = window.anazhRealm.state.renderer, d = r && r.backend && r.backend.device;
        if (!d || typeof d.pushErrorScope !== "function") return "kein WebGPU-Gerät";
        d.pushErrorScope("validation");
        await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
        const e = await d.popErrorScope();
        return e ? String(e.message).replace(/\s+/g, " ").slice(0, 260) : "keiner";
    });
async function stoffOderGestalt(P, rahmen) {
    const fehler = await geraetFehler(P);
    const bild = async () => pngLesen(await ((await P.$("canvas")) || P).screenshot({ type: "png" }));
    // der Klon: dieselben Knoten an neuen Stoffen (der Leib mit ↔ ohne Klon)
    await P.evaluate(async () => {
        const s = window.anazhRealm.state, e = [...s.p2p.peers.values()][0], teile = window.__gsLeibBox(e.mesh).teile.filter((o) => o.layers.test(s.camera.layers)); // prettier-ignore
        const klon = new Map();
        const von = (m) => klon.get(m) || klon.set(m, m.clone()).get(m);
        window.__gsKlon = teile.map((o) => [o, o.material, Array.isArray(o.material) ? o.material.map(von) : von(o.material)]);
        for (const [o, , k] of window.__gsKlon) o.material = k;
        for (let i = 0; i < 4; i++) await new Promise((ok) => requestAnimationFrame(ok));
    });
    const klonFehler = await geraetFehler(P);
    const kMit = await bild();
    await P.evaluate(async () => {
        for (const [, , k] of window.__gsKlon) for (const m of [].concat(k)) m.visible = false;
        await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
    });
    const kOhne = await bild();
    await P.evaluate(() => {
        for (const [o, m, k] of window.__gsKlon) (o.material = m), [].concat(k).forEach((x) => x.dispose());
    });
    const klon = leibPixel(kMit, kOhne, rahmen).anteil;
    const arten = await P.evaluate(async () => {
        const s = window.anazhRealm.state, e = [...s.p2p.peers.values()][0], teile = window.__gsLeibBox(e.mesh).teile.filter((o) => o.layers.test(s.camera.layers)); // prettier-ignore
        const art = (m) => m.type.replace(/Material$/, "") + (m.transparent ? "/t" + (+m.opacity).toFixed(2) : "") + (m.alphaTest ? "/a" + +(+m.alphaTest).toFixed(3) : "") + (m.depthTest ? "" : "/ohneTiefe") + (m.depthWrite ? "" : "/ohneSchreib") + (m.colorWrite === false ? "/ohneFarbe" : "") + (m.visible ? "" : "/aus") + "/s" + m.side + "/" + Object.keys(m).filter((k) => /Node$/.test(k) && m[k]).map((k) => k.slice(0, -4)).join("+"); // prettier-ignore
        const arten = [...new Set(teile.map((o) => [].concat(o.material).map(art).join(",")))];
        window.__gsGrund = teile.map((o) => [o, o.material, new THREE.MeshBasicNodeMaterial({ color: 0xff00ff })]);
        for (const [o, , g] of window.__gsGrund) o.material = g;
        for (let i = 0; i < 4; i++) await new Promise((ok) => requestAnimationFrame(ok));
        return arten;
    });
    const mit = await bild();
    await P.evaluate(async () => {
        for (const [, , g] of window.__gsGrund) g.visible = false;
        await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
    });
    const ohne = await bild();
    await P.evaluate(() => {
        for (const [o, m, g] of window.__gsGrund) (o.material = m), g.dispose();
    });
    return { grund: leibPixel(mit, ohne, rahmen).anteil, klon, fehler, klonFehler, arten };
}

// DIE SZENE AUF DER FREIEN SICHTLINIE: von A aus 16 Richtungen zu 14 m, je 0,5 m das Feld (`_voxelSurfaceY`), der Bestand
// (`_blockerNahe`: Haus, Baum, Fels) und die Wiese (`_wieseGrund` mit dem Grün des Gesetzes `_bodenGruenAt` — dasselbe Urteil, an dem die
// Nähe ihre Büschel wirft: Pfad, Pflaster, Wasser tragen keinen Halm) — gewählt die Linie ohne Hülle mit dem kleinsten Wert aus Buckel über
// der Geraden zwischen den Füßen, halbem Höhenunterschied und dem Mittel der Wiese (× 2 m). Fest „10 m östlich“ trug B auf eine Kuppe hinter
// ein Grasbüschel (f3ec2679), quer gegen das Fachwerkhaus (5cb89d48); die Linie ohne Wiese 292,5° bergab in die Wiese, ein Büschel vor dem
// Auge von B, von A 2 % der Pixel (22f6e398).
const SZENE_M = 14; // B schießt gehend bei ≈ 12 m, A mit Pixel-Schuss bis 5,1 s danach (Radeon) bei ≈ 7–3 m
const szeneLinie = (A) =>
    A.evaluate((L) => {
        const r = window.anazhRealm, p = r.state.playerMesh.position, g0 = r._voxelSurfaceY(p.x, p.z);
        const wiese = (x, z, g) => r._wieseGrund(x, z, g, r._bodenGruenAt(x, g, z, r._slopeAt(x, z)));
        let best = null, frei = 0;
        for (let k = 0; k < 16; k++) {
            const th = (k * Math.PI) / 8, dx = Math.sin(th), dz = Math.cos(th), gE = r._voxelSurfaceY(p.x + dx * L, p.z + dz * L);
            let buckel = 0, gras = 0, n = 0, ok = Number.isFinite(g0) && Number.isFinite(gE);
            for (let d = 0.5; ok && d <= L + 1e-6; d += 0.5) {
                const x = p.x + dx * d, z = p.z + dz * d, g = r._voxelSurfaceY(x, z);
                if (!Number.isFinite(g) || (d >= 1 && r._blockerNahe(x, z, 0.6, -1, []).length)) ok = false;
                else (buckel = Math.max(buckel, g - (g0 + ((gE - g0) * d) / L))), (gras += wiese(x, z, g)), n++;
            }
            if (!ok) continue;
            frei++;
            const wieseM = gras / n, wert = buckel + 0.5 * Math.abs(gE - g0) + 2 * wieseM;
            if (!best || wert < best.wert) best = { k, x: p.x + dx * L, z: p.z + dz * L, wert: +wert.toFixed(2), buckelM: +buckel.toFixed(2), hubM: +(gE - g0).toFixed(2), wiese: +wieseM.toFixed(2) }; // prettier-ignore
        }
        return best && Object.assign(best, { frei });
    }, SZENE_M);

// IM STEHEN: n Proben je 100 ms, wo X den Leib von Y zeichnet ↔ wo Y steht (im Raum: ein Geist, den der Boden hebt, springt auch
// senkrecht); das Größte samt Boden unter dem Leib auf beiden
// Seiten — der Leser der Sicht (sichtPaar) und ihres Selbsttests
async function stehProben(X, Y, n = 20) {
    let max = { m: 0 };
    for (let i = 0; i < n; i++) {
        const [lx, ly] = await Promise.all([X.evaluate(sichtLies), Y.evaluate(sichtLies)]);
        const m = lx.fremd ? Math.hypot(lx.fremd.x - ly.selbst.x, lx.fremd.y - ly.selbst.y, lx.fremd.z - ly.selbst.z) : Infinity;
        if (!(m <= max.m)) {
            const beimSeher = await X.evaluate((o) => +window.anazhRealm._voxelSurfaceY(o.x, o.z).toFixed(3), ly.selbst);
            max = { m, boden: { beimLeib: +ly.selbst.boden.toFixed(3), beimSeher } };
        }
        await sleep(100);
    }
    return { maxM: +max.m.toFixed(3), boden: max.boden || null };
}

// DER BODEN DER SZENE STEHT AUF BEIDEN SEITEN (f4d584a7 + Null-Rezept: B frisch im Dorf trug an A's Ort 8,5 s lang ein Feld 2,91 m über dem
// von A — ohne einen Edit; der Erdbau des Orts reist nicht, jede Seite legt ihn aus dem Gesetz im Ort-Faden, speicher-welten `worldMeta`,
// Gebot 7 —, der stehende A steckte im Hügel von B, im Bild nur sein Schild). Die Szene beginnt am Ereignis: an jedem Punkt gleicht das
// Feld von B dem von A (≤ 0,3 m), und wo B ein Gitter des Bodens zeichnet (`voxelChunk:*`, nur auf dem Gerät), steht es dort (≤ 0,5 m).
// Die Zeit bis dahin ist die Zahl der Ankunft im Bericht; der Deckel 30 s ist ROT beim Namen.
const BODEN_FRIST_MS = 30000;
async function bodenGleich(A, B, punkte, frist = BODEN_FRIST_MS) {
    const t0 = Date.now();
    // die Wiese des Gesetzes je Kachel unter dem Punkt (`_nahWieseKachelBueschel`, Zahl der Büschel) und, was die Seite dort zeichnet
    // (`nahWiese.kacheln`, null: keine Kachel) — 448b3661 (GTX): B sah Büschel vor der Kamera, wo A kahlen Platz zeichnet
    const wiese = (P) => {
        const r = window.anazhRealm, K = r.constructor.NAH_WIESE.kachel, nw = r.state.nahWiese;
        return P.map((p) => {
            const [tx, tz] = [Math.floor(p.x / K), Math.floor(p.z / K)], k = nw && nw.kacheln.get(tx + "," + tz), g = r._nahWieseKachelBueschel(tx, tz); // prettier-ignore
            const S = r.constructor.NAH_STREU.kachel, ns = r.state.nahStreu, ks = ns && ns.kacheln.get(Math.floor(p.x / S) + "," + Math.floor(p.z / S)); // prettier-ignore
            return { gesetz: g ? g.length : null, zeichnet: k && !k.satzAlt ? k.bueschel.length : null, streu: ks && ks.items ? ks.items.length : null }; // prettier-ignore
        });
    };
    // A steht: sein Feld und das Gesetz seiner Wiese einmal gelesen; B wartet am Ereignis (`waitForFunction`, das EINE Warten der
    // Seite, Warte-Wand) — jede Lesung legt ihr Δ in `__gsBodenAb`, der Deckel nennt das letzte beim Namen
    const soll = await A.evaluate((P) => P.map((p) => window.anazhRealm._voxelSurfaceY(p.x, p.z)), punkte);
    const wa = await A.evaluate(wiese, punkte);
    await B.evaluate((src) => (window.__gsWiese = (0, eval)(src)), "(" + wiese.toString() + ")");
    const gleich = (P, soll, wa) => {
        // das gezeichnete Gitter: die Chunk-Meshes leben als Einträge von `state.voxelChunks` (ohne Eltern in der Szene)
        const r = window.anazhRealm, ms = [...(r.state.voxelChunks || new Map()).values()].map((e) => e && e.mesh).filter((m) => m && m.visible); // prettier-ignore
        ms.forEach((m) => m.updateMatrixWorld(true));
        const wb = window.__gsWiese(P);
        const ab = P.map((p, i) => {
            const h = ms.length ? new THREE.Raycaster(new THREE.Vector3(p.x, 1000, p.z), new THREE.Vector3(0, -1, 0)).intersectObjects(ms, false)[0] : null; // prettier-ignore
            return { feld: +(r._voxelSurfaceY(p.x, p.z) - soll[i]).toFixed(2), gitter: h ? +(h.point.y - soll[i]).toFixed(2) : null, wiese: [wa[i].gesetz, wb[i].gesetz, wb[i].zeichnet], streu: [wa[i].streu, wb[i].streu] }; // prettier-ignore
        });
        window.__gsBodenAb = ab;
        const wieseGleich = (d) => d.wiese[0] !== null && d.wiese[0] === d.wiese[1] && (d.wiese[2] === null || d.wiese[2] === d.wiese[1]);
        return ab.every((d) => Math.abs(d.feld) <= 0.3 && d.gitter !== null && Math.abs(d.gitter) <= 0.5 && wieseGleich(d));
    };
    await B.waitForFunction(gleich, { timeout: frist, polling: 200 }, punkte, soll, wa).catch(async () => {
        const ab = await B.evaluate(() => window.__gsBodenAb);
        throw new Error("die Szene: der Boden von B gleicht dem von A nach " + frist / 1000 + " s nicht — Feld/Gitter Δ, Wiese [Gesetz A, Gesetz B, B zeichnet] " + JSON.stringify(ab) + " an " + JSON.stringify(punkte)); // prettier-ignore
    });
    return { ms: Date.now() - t0, ab: await B.evaluate(() => window.__gsBodenAb) };
}

// DIE SZENE DES AUGES (Koordinator 1.12. 20:13): A und B im Dorf, Uhr 0,5, je auf der echten GPU, einander zugewandt, B 14 m vor A auf
// der freien Sichtlinie (`szeneLinie`). Zwei Momente — B GEHT (auf A zu, die Taste W gehalten) und B STEHT —, je das Bild BEIDER Seiten
// und, aus demselben Promise.all gelesen, die Orts-Abweichung des fremden Leibs im Raum: wo A den Leib von B zeichnet (das Mesh des Peers,
// netz-p2p `_p2pUpdatePeer`) ↔ wo B steht, und umgekehrt. ROT, wenn ein Leib im Stehen um mehr als eine Leibesbreite
// (2 × PLAYER_WALL_RADIUS) neben seinem Ort gezeichnet wird oder unsichtbar bleibt — im Stehen 20 Proben je 100 ms, geurteilt am Größten,
// beim Namen der Boden des Felds unter dem Leib auf beiden Seiten (das Springen des Geists auf fremdem Boden, netz-p2p
// `_lockstepBodenGleich`) —, wenn der Leib nicht in der Mitte des Bilds steht, und mit `pixel` (echte GPU), wenn er dort in den Pixeln
// fehlt (`leibPixel`; an jeder stehenden Kamera: A in beiden Momenten, B im Stehen).
async function sichtPaar(A, B, aus, { pixel = false } = {}) {
    const lies = sichtLies;
    await Promise.all([A.evaluate(leibSeite), B.evaluate(leibSeite)]);
    const a0 = await A.evaluate(() => {
        const r = window.anazhRealm, p = r.state.playerMesh.position;
        r.setTimeOfDay(0.5, "spieler");
        return { x: p.x, z: p.z };
    });
    const boden0 = await bodenGleich(A, B, [a0]);
    const linie = await szeneLinie(A);
    if (!linie) throw new Error("die Szene: keine freie Sichtlinie zu " + SZENE_M + " m um A (16 Richtungen, Feld und Bestand)");
    // die Linie selbst: ihre Viertel und ihr Ende stehen auf beiden Seiten (B steht und geht dort), Boden, Gitter und Wiese
    const boden1 = await bodenGleich(A, B, [0.25, 0.5, 0.75, 1].map((t) => ({ x: a0.x + (linie.x - a0.x) * t, z: a0.z + (linie.z - a0.z) * t })));
    const boden = { ms: boden0.ms + boden1.ms, ab: boden0.ab.concat(boden1.ab) };
    await B.evaluate((a, b) => {
        const r = window.anazhRealm, s = r.state;
        r.setTimeOfDay(0.5, "spieler");
        s.playerMesh.position.set(b.x, r._voxelSurfaceY(b.x, b.z) + 1, b.z);
        s.yaw = r._blickGierZu(a.x - b.x, a.z - b.z);
        s.pitch = -0.05;
    }, a0, linie);
    // B kommt an seinem Ort an, beide Seiten tragen den fremden Leib: 150 Schritte der Gegenstelle je Seite (2½ Anker)
    await Promise.all([fremdeSchritte(A, 150, "die Szene: A trägt B"), fremdeSchritte(B, 150, "die Szene: B trägt A")]);
    const schuss = async (P, datei, pixelHier) => {
        // zweimal: der erste Blick zielt von der Kamera, die die Seite zuletzt zeichnete (im Hintergrund: vor dem Versetzen), der zweite
        // von der Kamera am Ort — B geht dabei weiter, das Bild fällt am Blick des Schusses
        for (let i = 0; i < 2; i++) {
            await zielen(P);
            await kameraFolgt(P, "die Szene: " + path.basename(datei));
        }
        await sleep(150);
        // die Lage am Moment des Bilds: VOR dem Schuss gelesen (der Schuss des Null-Rezepts dauert über 1 s, B geht weiter — danach
        // gelesen stand A gehend bei (0,35 | 0,69), an derselben Stelle stehend bei (0 | 0))
        const lage = await bildLage(P);
        const buf = await ((await P.$("canvas")) || P).screenshot({ type: "png" });
        const t = Date.now();
        if (lage && pixel && pixelHier) {
            const o = await ohneLeib(P);
            const [pm, po] = [pngLesen(buf), pngLesen(o.buf)];
            lage.pixel = Object.assign(leibPixel(pm, po, lage.rahmen), { zug: o.zug, ganz: leibGanz(pm, po) });
            // das Bild ohne den Leib daneben (der Blick des Auges vergleicht beide)
            if (lage.pixel.anteil < LEIB_PIXEL_ANTEIL) fs.mkdirSync(path.dirname(datei), { recursive: true }), fs.writeFileSync(datei.replace(/\.png$/, "-ohne.png"), o.buf);
            if (lage.pixel.anteil < LEIB_PIXEL_ANTEIL) lage.verdecker = await verdecker(P, lage.rahmen);
            if (lage.verdecker && /^der Leib selbst/.test(lage.verdecker.taeter)) lage.stoff = await stoffOderGestalt(P, lage.rahmen);
        }
        fs.mkdirSync(path.dirname(datei), { recursive: true });
        fs.writeFileSync(datei, buf);
        return { bild: path.basename(datei), bytes: buf.length, t, lage };
    };
    const moment = async (name) => {
        const [la, lb] = await Promise.all([A.evaluate(lies), B.evaluate(lies)]);
        const ab = (x, y) => (x && y ? +Math.hypot(x.x - y.x, x.y - y.y, x.z - y.z).toFixed(3) : null);
        // die gehende Seite zuerst (f4d584a7, Radeon: A schoss zuerst, mit dem Pixel-Schuss 5,1 s bis zum Bild von B — B ging bis 1,47 m
        // vor A, sein Blick fiel auf A unterhalb des Bilds): B schießt bei ≈ 12 m, A danach mit stehender Kamera
        const bb = await schuss(B, aus.replace("%s", name + "-B"), name === "steht");
        const ba = await schuss(A, aus.replace("%s", name + "-A"), true);
        return {
            name,
            aSiehtB: { abweichungM: ab(la.fremd, lb.selbst), sichtbar: !!(la.fremd && la.fremd.sichtbar), imBild: ba.lage },
            bSiehtA: { abweichungM: ab(lb.fremd, la.selbst), sichtbar: !!(lb.fremd && lb.fremd.sichtbar), imBild: bb.lage },
            uhr: [la.uhr, lb.uhr],
            leibM: la.leib,
            linie,
            boden,
            pixel,
            bilder: [ba.bild, bb.bild],
            schussAbstandMs: ba.t - bb.t,
        };
    };
    // B GEHT: die Taste W, gehalten, bis B 1 m auf A zu gegangen ist (halteBis) — das Bildpaar fällt, ehe sie losgelassen wird. Auf der
    // Sichtlinie, nicht quer: die Taste D trug B gegen das Fachwerkhaus, er stieg an ihm (bei A auf y 51,1) und fiel 1,9 m in 0,3 s —
    // jeder Blick zielte von einer Stelle, die gleich danach tiefer lag. Gehen 2,1 m/s (koerper-core `leibVerben().gehen` + leicht),
    // B schießt zuerst bei ≈ 12 m, A 1,8–5,1 s danach (GTX ↔ Radeon mit Pixel-Schuss) bei ≈ 7–3 m
    let geht = null;
    const gang = await halteBis(B, {
        druck: () => B.keyboard.down("KeyW"),
        los: async () => {
            geht = await moment("geht");
            await B.keyboard.up("KeyW");
        },
        ziel: (x0, z0) => {
            const p = window.anazhRealm.state.playerMesh.position;
            return Math.hypot(p.x - x0, p.z - z0) >= 1;
        },
        args: [linie.x, linie.z],
        frist: 15000,
    });
    if (!gang.erreicht) throw new Error("die Szene: B ging in 15 s keinen 1 m");
    // B STEHT: 90 Schritte der Gegenstelle je Seite nach dem Loslassen (1½ Anker)
    await Promise.all([fremdeSchritte(A, 90, "die Szene: A trägt den stehenden B"), fremdeSchritte(B, 90, "die Szene: B trägt A")]);
    const steht = await moment("steht");
    for (const [wer, X, Y] of [["aSiehtB", A, B], ["bSiehtA", B, A]]) Object.assign(steht[wer], await stehProben(X, Y));
    return { geht, steht };
}

const poseVon = (A) =>
    A.evaluate(() => {
        const s = window.anazhRealm.state, p = s.playerMesh.position;
        return { x: p.x, y: p.y, z: p.z, yaw: s.yaw, pitch: s.pitch, rot: s.playerMesh.rotation.y };
    });
// den Spieler einer Seite an eine Pose stellen (null: wo er steht), die Leiber der Peers verborgen, drei Takte
const stellePose = (p, pose) =>
    p.evaluate(async (pose) => {
        const s = window.anazhRealm.state;
        if (pose) {
            s.playerMesh.position.set(pose.x, pose.y, pose.z);
            s.playerMesh.rotation.y = pose.rot;
            if (Number.isFinite(pose.yaw)) s.yaw = pose.yaw;
            if (Number.isFinite(pose.pitch)) s.pitch = pose.pitch;
        }
        for (const e of s.p2p.peers.values()) for (const o of [e.mesh, e.nameLabel]) if (o) o.visible = false;
        for (let i = 0; i < 3; i++) await new Promise((w) => requestAnimationFrame(w));
    }, pose);

// DAS BILDPAAR an derselben Pose: B tritt an die Pose von A (Spieler, Blick), die Leiber verborgen, je Seite das Bild des Spiels
// (Canvas-Schuss nach drei Takten); Anteil der Pixel über SCHWELLE. Das Rauschen: zwei Bilder von A hintereinander.
async function bildPaar(A, B) {
    const pose = await poseVon(A);
    const stelle = stellePose;
    const schuss = async (p) => {
        const el = await p.$("canvas");
        const buf = await (el || p).screenshot({ type: "png" });
        return require("./abnahme-urteil.cjs").pngLesen(buf);
    };
    const AU = require("./abnahme-urteil.cjs");
    await stelle(B, pose);
    await stelle(A, null);
    const [a1, b1] = await Promise.all([schuss(A), schuss(B)]);
    const a2 = await schuss(A);
    if (a1.W !== b1.W || a1.H !== b1.H) return { fehler: "verschiedene Bildgrößen A " + a1.W + "×" + a1.H + " ↔ B " + b1.W + "×" + b1.H };
    const pct = (x, y) => +(100 * AU.bildRauschen(x.u8, y.u8, x.W, x.H, SCHWELLE).anteil).toFixed(3);
    return { abweichungPct: pct(a1, b1), rauschenPct: pct(a1, a2), w: a1.W, h: a1.H, pose };
}

// DAS URTEIL DER SICHT (eine Zeile je Moment): im Gehen sichtbar, im Stehen dazu am Größten der Proben ≤ eine Leibesbreite
function sichtUrteil(m, wo) {
    const stehtGut = (x) => Math.max(x.abweichungM, Number.isFinite(x.maxM) ? x.maxM : 0) <= m.leibM; // der Moment des Bilds UND die Proben
    // das Bild ist der Beweis: der fremde Leib steht in der Mitte des Bilds jeder Seite (bildLage, an der Kamera des Schusses) und, wo die
    // Pixel gezählt sind (echte GPU, stehende Kamera), deckt er ≥ 15 % seines Rahmens
    const imBildGut = (l) => inMitte(l) && !imBoden(l) && !augeTief(l) && (!l.pixel || l.pixel.anteil >= LEIB_PIXEL_ANTEIL);
    const gut = m.aSiehtB.sichtbar && m.bSiehtA.sichtbar && imBildGut(m.aSiehtB.imBild) && imBildGut(m.bSiehtA.imBild) && (m.name === "geht" || (stehtGut(m.aSiehtB) && stehtGut(m.bSiehtA))); // prettier-ignore
    const pix = (l) => (!l.pixel ? (m.pixel ? ", Pixel nicht gezählt (die Kamera geht)" : "") : ", Leib in " + l.pixel.px + " von " + l.pixel.rahmenPx + " Pixeln (" + Math.round(100 * l.pixel.anteil) + " %" + (l.pixel.anteil >= LEIB_PIXEL_ANTEIL ? ")" : " — VERDECKT)") + ", die Kamera schickt " + l.pixel.zug.haupt + " Teile ab, andere Pässe " + l.pixel.zug.andere); // prettier-ignore
    const lage = (l) => (!l ? "ohne Leib im Bild" : (inMitte(l) ? "" : "NICHT IN DER MITTE ") + "im Bild bei (" + l.x + ", " + l.y + ") in " + l.distM + " m" + pix(l) + (l.vorn ? "" : ", HINTER DER KAMERA") + " [" + l.modus + ", Feld-Strahl " + l.feldVorM + " m, " + l.gestalt + " zeichnet " + l.zeichnet + " von " + l.teile + " Teilen, Knochen bis " + l.knochenM + " m von der Mitte" + (Object.keys(l.fehlt).length ? " " + JSON.stringify(l.fehlt) : "") + ", Füße " + l.fussUeberFeldM + " m über dem Feld" + (imBoden(l) ? " — IM BODEN" : "") + ", Auge des Sehers " + l.auge.slice(0, 2).join(" m über den Füßen / ") + " m über dem Feld, Decke " + l.auge[2] + " m" + (augeTief(l) ? " — AUGE ZU TIEF (Soll " + l.augeSoll + " m)" : "") + ", Halm-Pixel " + l.halmPixel.join("/") + ", Haut " + JSON.stringify(l.haut) + "]"); // prettier-ignore
    const seite = (x) => (x.sichtbar ? "" : "NICHT ") + "— " + x.abweichungM + " m, " + lage(x.imBild) + (Number.isFinite(x.maxM) ? " (in 20 Proben bis " + x.maxM + " m" + (x.boden ? ", Boden unter dem Leib " + x.boden.beimLeib + " ↔ beim Seher " + x.boden.beimSeher : "") + ")" : ""); // prettier-ignore
    // die Täter-Zeile je Seite, die durchfällt: kurz und zuerst (der Post des Dienstes kappt die lange Zeile)
    for (const [wer, x] of [["A sieht B", m.aSiehtB], ["B sieht A", m.bSiehtA]]) {
        const l = x.imBild;
        if (!l || imBildGut(l)) continue;
        console.log("❌ GEGENSTELLE Täter " + wer + " (B " + m.name + "): " + (l.stoff ? "das Gerät im Bild: " + l.stoff.fehler + " · der Grund-Stoff zeichnet " + Math.round(100 * l.stoff.grund) + " %, der Klon des Stoffs " + Math.round(100 * l.stoff.klon) + " % (Gerät: " + l.stoff.klonFehler + ") → " + (l.stoff.grund < LEIB_PIXEL_ANTEIL ? "die GESTALT steht auf der GPU nicht, wo die CPU sie rechnet " : l.stoff.klon >= LEIB_PIXEL_ANTEIL ? "der Renderer hält am STOFF einen alten Stand " : "der GRAPH des Stoffs trägt den Bruch ") + JSON.stringify(l.stoff.arten) + " · " : "") + (l.pixel ? Math.round(100 * l.pixel.anteil) + " % Pixel, Kamera schickt " + l.pixel.zug.haupt + "/" + l.teile + " Teile, andere Pässe " + l.pixel.zug.andere + ", im ganzen Bild " + l.pixel.ganz.px + " Pixel" + (l.pixel.ganz.box ? " in " + JSON.stringify(l.pixel.ganz.box) : "") + "; " : "") + l.gestalt + ", zeichenbar " + l.zeichnet + "/" + l.teile + " " + JSON.stringify(l.fehlt) + ", Füße " + l.fussUeberFeldM + " m, Auge des Sehers " + l.auge.join("/") + " m über Füßen/Feld/Decke, " + (l.wieseAuge ? "das Auge der Ferne der Wiese " + l.wieseAuge[0] + " m vom Auge, " + l.wieseAuge[1] + " m über dem Boden" : "ohne Stoff der Ferne") + ", der Pixel des Halms " + l.halmPixel.join("/") + " (m je m, px je m, Szenen-Skala), die Haut " + JSON.stringify(l.haut) + " (Mitte/Größe×Skelett-Träger)" + (l.verdecker ? " · Verdecker (halbiert über " + l.verdecker.gruppen + " Gruppen, " + l.verdecker.schritte.map((x) => x.aus + " aus → " + Math.round(100 * x.anteil) + " %").join(", ") + "): " + l.verdecker.taeter + " · " : " · ") + "Mitte (" + l.x + ", " + l.y + ") in " + l.distM + " m, Teile " + JSON.stringify(l.teilListe)); // prettier-ignore
    }
    const L = m.linie;
    console.log((gut ? "✅" : "❌") + " GEGENSTELLE Sicht " + wo + " (Uhr " + m.uhr.join("/") + ", Sichtlinie " + (L.k * 22.5) + "° — Buckel " + L.buckelM + " m, Hub " + L.hubM + " m, Wiese " + L.wiese + ", frei " + L.frei + " von 16; der Boden von B gleicht A nach " + m.boden.ms + " ms, Gitter Δ bis " + Math.max(...m.boden.ab.map((d) => Math.abs(d.gitter))).toFixed(2) + " m, Wiese A/B/B zeichnet " + m.boden.ab.map((d) => d.wiese.join("/")).join(" ") + ", Streu A/B " + m.boden.ab.map((d) => d.streu.join("/")).join(" ") + "), B " + m.name + ": A sieht B " + seite(m.aSiehtB) + " · B sieht A " + seite(m.bSiehtA) + " (Leibesbreite " + m.leibM + " m) · Bilder " + m.bilder.join(" ↔ ") + " im Abstand " + m.schussAbstandMs + " ms"); // prettier-ignore
    return gut;
}

module.exports = { oeffne, leibLatenz, tatSpur, werkBeiB, kundeTaten, kundeBeiB, kundeBlick, sichtPaar, sichtUrteil, bildPaar, netzZahl, sage, SCHWELLE, LATENZ_PROBEN };

// ── DER SELBSTLAUF: eigener save-server, Null-Rezept (die Mechanik des Wegs; Bild und Zeit misst nur das Gerät) ──
if (require.main === module) {
    const { starteBrowser, nullRenderer, hauptLauf } = require("./welt-boot.cjs");
    hauptLauf(async () => {
        const t0 = Date.now();
        const [PORT] = await eigenePorte("GEGENSTELLE_PORT");
        // `--bild` (gate:gegenstelle-bild:echt, nur im GPU-Probe-Dienst): derselbe Weg der Kunde, B zeichnet auf der echten GPU — das Bild
        // des Dreiers (Post 13:03/15:52) unter artifacts/, der Post des Dienstes nimmt es auf; ohne `--bild` das Null-Rezept
        const BILD = process.argv.includes("--bild");
        // der Deckel des Selbstlaufs (die Uhr, an der Öffnen und Kunde enden): das Null-Rezept 6 min; das Bild auf dem Gerät liest den EINEN
        // Deckel je Probe (gpu-probe.yml env PROBE_DECKEL_S, der dritte Läufer am Doppelten, wie das Bein ihn hält) abzüglich der Szene
        // danach (BILD_NACHLAUF_S: Sicht, Kunde, Bilder — 137–190 s auf GTX und Radeon). Bis 045b9f65 hielt das Bild 15 min fest: B trat auf
        // der GTX 1050 nicht bei, das Warten lief 648 s über den Deckel der Probe hinaus
        const BILD_NACHLAUF_S = 200;
        const deckelS = Number(process.env.PROBE_DECKEL_S) * (/gtx1050/i.test(process.env.RUNNER_NAME || "") ? 2 : 1);
        if (BILD && !(deckelS > BILD_NACHLAUF_S)) throw new Error("das Bild ohne den Deckel je Probe (env PROBE_DECKEL_S " + process.env.PROBE_DECKEL_S + ") — es läuft nur im GPU-Probe-Dienst"); // prettier-ignore
        const bis = t0 + (BILD ? (deckelS - BILD_NACHLAUF_S) * 1000 : 6 * 60000);
        const save = await startProc(path.join(__dirname, "..", "..", "save-server.js"), /läuft/, { PORT: String(PORT) });
        // zwei Seiten in einem sichtbaren Browser (das Gerät): A liegt hinter B — seine Uhren dürfen nicht gedrosselt werden, A antwortet B
        const browser = await starteBrowser({ art: BILD ? "linse" : "null", frist: 180000, zusatz: BILD ? ["--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows"] : [] }); // prettier-ignore
        let G = null;
        const rot = [];
        try {
            const url = "http://127.0.0.1:" + PORT + "/index.html";
            const A = await browser.newPage();
            await A.setViewport(BILD ? { width: 960, height: 540 } : { width: 640, height: 400 });
            if (!BILD) await nullRenderer(A); // im Bild-Lauf zeichnet auch A: die Szene sind zwei Seiten, die einander sehen
            await A.evaluateOnNewDocument(frageJa);
            await A.evaluateOnNewDocument(schleifenMarke);
            await A.evaluateOnNewDocument(pumpe);
            await A.goto(url, { waitUntil: "domcontentloaded", timeout: restBis(bis, "A lädt") });
            await warte(A, () => !!window.__gsSchleife && !!window.anazhRealm && !!window.anazhRealm.state.playerMesh, restBis(bis, "A bootet"), "A bootet");
            const allein = await netzZahl(A);
            console.log("GEGENSTELLE A allein: " + allein.peers + " Peers (die Lage der Station ohne B)");
            // DIE KUNDE (geteilter-sinn#2): A tut am Messort dorf (scripts/lib/welt-orte.cjs) 10 Taten, ehe B kommt — die Kunde
            // reist im Stand der Welt; danach steht A wieder am Ort der Ankunft (der Messort der übrigen Leser)
            const start = await poseVon(A);
            const dorf = require("./welt-orte.cjs").messort("dorf");
            await A.evaluate((o) => window.anazhRealm.state.playerMesh.position.set(o.x, window.anazhRealm._voxelSurfaceY(o.x, o.z) + 2, o.z), dorf);
            const kunde = await kundeTaten(A, { bis });
            console.log("GEGENSTELLE A tut " + kunde.taten.length + " Taten am Ort " + kunde.ort + ", ehe B kommt");
            G = await oeffne(browser, A, { url, nullRenderer: BILD ? null : nullRenderer, viewport: BILD ? { width: 960, height: 540 } : { width: 640, height: 400 }, vorSeite: [pumpe], bis }); // prettier-ignore
            if (BILD) {
                const SP = await sichtPaar(A, G.B, path.join(__dirname, "..", "..", "artifacts", "gegenstelle-sicht-%s.png"), { pixel: true });
                for (const m of [SP.geht, SP.steht]) {
                    if (!sichtUrteil(m, "im Dorf")) rot.push("Sicht " + m.name);
                }
                const KB = await kundeBeiB(G.B, kunde, { bis });
                const blick = await kundeBlick(G.B, kunde.pose, path.join(__dirname, "..", "..", "artifacts", "gegenstelle-kunde-dorf.png"), A);
                const gut = KB.richtigAnteil >= 1 && KB.zeugen >= 1 && blick.bytes > 0 && Number.isFinite(blick.abstandM);
                console.log((gut ? "✅" : "❌") + " GEGENSTELLE Kunde-Bild bei B (dorf, Mittag, 2,5 m vor dem nächsten Bewohner): " + JSON.stringify(blick) + " · Zeugen " + KB.zeugen + " von " + KB.bewohner + " · Taten richtig " + KB.richtig + " von " + KB.taten + (KB.fehlt ? " · " + KB.fehlt : "")); // prettier-ignore
                if (!(KB.richtigAnteil >= 1 && KB.zeugen >= 1)) rot.push("Kunde" + (KB.fehlt ? " (" + KB.fehlt + ")" : ""));
                if (!(blick.bytes > 0 && Number.isFinite(blick.abstandM))) rot.push("Bild");
            } else {
            // DIE SICHT (Koordinator 20:13) im Null-Rezept: dieselbe Szene, B frisch im Dorf — die Zahl ohne Bild
            const SP = await sichtPaar(A, G.B, path.join(__dirname, "..", "..", "artifacts", "gegenstelle-sicht-null-%s.png"));
            for (const m of [SP.geht, SP.steht]) if (!sichtUrteil(m, "im Dorf")) rot.push("Sicht " + m.name);
            if (process.argv.includes("--selbsttest")) {
                // DER BLICK NEBEN DEM LEIB (Probe 5cb89d48: das Schild von A im Bild von B, der Leib hinter der Konsole): B wendet sich um
                // 0,6 rad ab — die Lage im Bild muss aus der Mitte fallen; nach `zielen` steht der Leib wieder in ihr
                await G.B.evaluate(() => (window.anazhRealm.state.yaw += 0.6));
                await kameraFolgt(G.B, "der abgewandte Blick");
                const weg = await bildLage(G.B);
                await zielen(G.B);
                await kameraFolgt(G.B, "der gerichtete Blick");
                const hin = await bildLage(G.B);
                const sb = !inMitte(weg) && inMitte(hin);
                console.log("GEGENSTELLE Selbsttest Blick: abgewandt (" + (weg ? weg.x + ", " + weg.y : "—") + ") " + (inMitte(weg) ? "galt als Mitte ✗" : "→ ROT beim Namen") + " · gerichtet (" + (hin ? hin.x + ", " + hin.y : "—") + ") " + (inMitte(hin) ? "in der Mitte" : "NICHT in der Mitte ✗") + (sb ? " ✅" : "")); // prettier-ignore
                if (!sb) rot.push("Selbsttest Blick");
                // DER VERDECKER BEIM NAMEN im Null-Rezept: die Gruppen am Strahl vom Auge von B zum Leib von A — der Boden unter dem Strahl
                // (die Einträge von `state.voxelChunks`) muss unter ihnen stehen, je Gruppe zwei Bilder
                // im Null-Rezept zeichnet die Seite nichts: der Leib erscheint auch ohne jede Gruppe nicht — die Linse nennt ihn selbst
                const vd = await verdecker(G.B, hin.rahmen);
                const vg = vd.gruppen > 10 && /^der Leib selbst/.test(vd.taeter);
                console.log("GEGENSTELLE Selbsttest Verdecker: " + vd.gruppen + " Gruppen, " + vd.schritte.length + " Schritt(e) → " + vd.taeter + (vg ? " ✅" : " ✗")); // prettier-ignore
                if (!vg) rot.push("Selbsttest Verdecker");
                // DER STOFF ODER DIE GESTALT im Null-Rezept: auch der Grund-Stoff färbt kein Pixel — die Linse nennt die Gestalt und je Teil die Art
                const sg = await stoffOderGestalt(G.B, hin.rahmen);
                const sgg = sg.grund < LEIB_PIXEL_ANTEIL && sg.klon < LEIB_PIXEL_ANTEIL && /^kein WebGPU/.test(sg.fehler) && sg.arten.length > 0 && sg.arten.every((a) => /^\w+Node\//.test(a));
                console.log("GEGENSTELLE Selbsttest Stoff: der Grund-Stoff zeichnet " + Math.round(100 * sg.grund) + " % (die Seite zeichnet nichts) → die GESTALT beim Namen · Arten " + JSON.stringify(sg.arten).slice(0, 300) + (sgg ? " ✅" : " ✗")); // prettier-ignore
                if (!sgg) rot.push("Selbsttest Stoff");
                // DAS VERDECKTE PIXEL (f3ec2679: Gras vor dem Auge von B, im Bild nur das Schild von A): ein Rahmen, in dem mit und ohne Leib
                // dieselben Pixel stehen, fällt beim Namen; ein Leib, der die Hälfte des Rahmens deckt, trägt
                const bild = (W, H, f) => { const u8 = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) u8.set(f(x, y), (y * W + x) * 4); return { W, H, u8 }; }; // prettier-ignore
                const gras = bild(64, 64, (x, y) => [40 + ((x * 7 + y * 3) % 30), 110, 40, 255]);
                const leib = bild(64, 64, (x, y) => (x >= 24 && x < 40 && y >= 16 && y < 56 ? [200, 170, 140, 255] : gras.u8.subarray((y * 64 + x) * 4, (y * 64 + x) * 4 + 4))); // prettier-ignore
                const R = { x0: -0.5, x1: 0.5, y0: -0.8, y1: 0.6 };
                const zu = leibPixel(gras, gras, R), da = leibPixel(leib, gras, R);
                const sp = zu.anteil < LEIB_PIXEL_ANTEIL && da.anteil >= LEIB_PIXEL_ANTEIL && leibGanz(gras, gras).px === 0 && leibGanz(leib, gras).px > 0; // prettier-ignore
                console.log("GEGENSTELLE Selbsttest Pixel: Leib verdeckt " + Math.round(100 * zu.anteil) + " % " + (zu.anteil < LEIB_PIXEL_ANTEIL ? "→ ROT beim Namen" : "galt als sichtbar ✗") + " · Leib im Rahmen " + Math.round(100 * da.anteil) + " % " + (da.anteil >= LEIB_PIXEL_ANTEIL ? "trägt" : "galt als verdeckt ✗") + (sp ? " ✅" : "")); // prettier-ignore
                if (!sp) rot.push("Selbsttest Pixel");
                const ib = imBoden({ fussUeberFeldM: -2.92 }) && !imBoden({ fussUeberFeldM: -0.01 });
                console.log("GEGENSTELLE Selbsttest Im Boden: Füße 2,92 m unter dem Feld (f4d584a7) " + (imBoden({ fussUeberFeldM: -2.92 }) ? "→ ROT beim Namen" : "galt als stehend ✗") + " · 0,01 m " + (imBoden({ fussUeberFeldM: -0.01 }) ? "galt als im Boden ✗" : "steht") + (ib ? " ✅" : "")); // prettier-ignore
                if (!ib) rot.push("Selbsttest Im Boden");
                const [tief, recht] = [augeTief({ auge: [0.62, 0.6, 0.07], augeSoll: 2.1 }), augeTief({ auge: [2.08, 2.07, 99], augeSoll: 2.1 })];
                console.log("GEGENSTELLE Selbsttest Auge: 0,62 m über den Füßen " + (tief ? "→ ROT beim Namen" : "galt als recht ✗") + " · 2,08 m " + (recht ? "galt als zu tief ✗" : "steht") + (tief && !recht ? " ✅" : "")); // prettier-ignore
                if (!tief || recht) rot.push("Selbsttest Auge");
            }
            console.log("GEGENSTELLE B frisch (" + G.leerVorher + " Peers vor der Geste) bootet in " + G.bootMs + " ms → Geste → Gast in " + G.gesteMs + " ms, sieht nach " + G.sichtMs + " ms · A " + G.a.peers + " Peers (" + G.a.rolle + ") · B " + G.b.peers + " Peers (" + G.b.rolle + ", Welt " + (G.a.welt === G.b.welt ? "gleich" : "VERSCHIEDEN") + ")");
            if (!(G.a.peers >= 1 && G.b.peers >= 1 && G.a.welt === G.b.welt)) rot.push("Gegenstelle");
            const L = await leibLatenz(A, G.B, { proben: Number(process.env.GEGENSTELLE_PROBEN) || LATENZ_PROBEN });
            console.log("GEGENSTELLE Taste an A → Leib bei B: p95 " + L.p95 + " ms · Median " + L.median + " ms · " + L.proben.length + " Proben" + (L.fehl.length ? " · fehlt " + L.fehl.join(" | ") : "") + " (Null-Rezept: Takt der Seite, nicht des Geräts)");
            if (!(L.proben.length && !L.fehl.length)) rot.push("Leib-Latenz");
            const S = await tatSpur(A, G.B);
            console.log("GEGENSTELLE Tat von A („voxel carve“) → Spur bei B: gleich " + S.gleich + " · " + S.taten + " Taten · Edits A " + S.edits[0] + " / B " + S.edits[1] + " · " + S.ms + " ms");
            if (!S.gleich) rot.push("Spur");
            const KB = await kundeBeiB(G.B, kunde, { bis });
            console.log("GEGENSTELLE Kunde bei B: " + KB.zeugen + " Zeugen von " + KB.bewohner + " Bewohnern · nennen " + KB.richtig + " von " + KB.taten + " Taten Wer · Was · Wo richtig · Akten " + KB.akten + " (mit Wer und Wo " + KB.aktenMitWer + ")" + " · Begegnung: " + Math.round(100 * KB.furchtAnteil) + " % der Bewohner weiten den Raum zu B (vor den Taten " + Math.round(100 * KB.furchtVorher) + " %, rufPunkte " + KB.rufPunkte + " pp), im Mittel " + KB.raumM + " m (ohne Furcht " + KB.raumRuheM + " m)" + (KB.fehlt ? " · " + KB.fehlt : ""));
            if (!(KB.richtigAnteil >= 1 && KB.zeugen >= 1 && KB.aktenMitWer >= 1)) rot.push("Kunde");
            await stellePose(A, start);
            const W = await werkBeiB(A, G.B);
            console.log("GEGENSTELLE Werk von A („bau mir ein haus“) → im Bild bei B: " + W.s + " s · " + W.neu.length + " Werke · bei B " + W.beiB + " · im Kegel " + W.imKegel);
            if (!(W.neu.length && W.beiB && W.imKegel)) rot.push("Werk");
            if (process.argv.includes("--selbsttest")) {
                // die Mutante: B ohne Broker (der alte Lauf der Station, ein Gerät) — oeffne muss beim Namen fallen
                const st = await oeffne(browser, A, { url: "http://127.0.0.1:1/index.html", bis: Date.now() + 5000 }).then(
                    () => "GEGENSTELLE Selbsttest: B ohne Seite öffnete — die Linse sieht B nicht ✗",
                    (e) => "GEGENSTELLE Selbsttest: B ohne erreichbare Seite → ROT beim Namen ✅ (" + e.message.slice(0, 100) + ")"
                );
                console.log(st);
                if (st.includes("✗")) rot.push("Selbsttest");
                // die Mutante der festen Frist: oeffne ohne Deckel (der alte Aufruf `oeffne(browser, page)` der Stationen) fällt beim Namen
                const ohne = await oeffne(browser, A, { url }).then(
                    () => "GEGENSTELLE Selbsttest: oeffne ohne Deckel lief — eine feste Frist trüge wieder ✗",
                    (e) => (/ohne Deckel/.test(e.message) ? "GEGENSTELLE Selbsttest: oeffne ohne Deckel → ROT beim Namen ✅ (" + e.message.slice(0, 90) + ")" : "GEGENSTELLE Selbsttest: oeffne ohne Deckel fiel am falschen Namen ✗ (" + e.message.slice(0, 90) + ")") // prettier-ignore
                );
                console.log(ohne);
                if (ohne.includes("✗")) rot.push("Selbsttest Deckel");
                // die Mutante der Kunde: dieselben Taten, ein anderer Täter — kein Zeuge bei B darf ihn nennen
                const falsch = await kundeBeiB(G.B, Object.assign({}, kunde, { taten: kunde.taten.map((t) => Object.assign({}, t, { wer: "Niemand" })) }), { bis });
                const sk = falsch.richtig === 0 ? "GEGENSTELLE Selbsttest Kunde: ein anderer Täter → 0 von " + falsch.taten + " genannt ✅" : "GEGENSTELLE Selbsttest Kunde: der falsche Täter wurde " + falsch.richtig + "× genannt ✗";
                console.log(sk);
                if (sk.includes("✗")) rot.push("Selbsttest Kunde");
                // DIE SICHT AUF FREMDEM BODEN, deterministisch: B trägt unter dem stehenden A ein Aufschütten, das A nicht hat (wie der Erdbau
                // eines Orts, der B noch fehlt). Mit dem Schnitt zeichnet B den Leib an seinem Ort (der Geist wartet auf gleichen Boden); die
                // Mutante (die alte Saat auf jedem Boden) muss ihn springen lassen und beim Namen fallen
                await stellePose(A, null);
                const boden0 = await G.B.evaluate(() => {
                    const r = window.anazhRealm, e = [...r.state.p2p.peers.values()][0], y = r._voxelSurfaceY(e.x, e.z);
                    return { y, ok: r._addVoxelEdit(e.x, y + 1, e.z, 3, "fill"), x: e.x, z: e.z };
                });
                await fremdeSchritte(G.B, 150, "der fremde Boden: B trägt A (2½ Anker)");
                const boden1 = await G.B.evaluate((o) => window.anazhRealm._voxelSurfaceY(o.x, o.z), boden0);
                console.log("GEGENSTELLE der fremde Boden bei B unter A: Aufschütten " + (boden0.ok ? "eingereiht" : "VERWORFEN") + ", " + boden0.y.toFixed(2) + " → " + boden1.toFixed(2) + " m"); // prettier-ignore
                // der Boden der Szene auf fremdem Boden: das Warten auf gleichen Boden fällt beim Namen (Deckel 2 s statt 30 s)
                const bg = await bodenGleich(A, G.B, [{ x: boden0.x, z: boden0.z }], 2000).then(
                    (r) => "GEGENSTELLE Selbsttest Boden: der fremde Boden galt nach " + r.ms + " ms als gleich ✗",
                    (e) => (/gleicht dem von A/.test(e.message) ? "GEGENSTELLE Selbsttest Boden: das Aufschütten bei B → ROT beim Namen ✅ (" + e.message.slice(12, 110) + ")" : "GEGENSTELLE Selbsttest Boden: fiel am falschen Namen ✗ (" + e.message.slice(0, 90) + ")") // prettier-ignore
                );
                console.log(bg);
                if (bg.includes("✗")) rot.push("Selbsttest Boden");
                const neu = await stehProben(G.B, A, 30);
                await G.B.evaluate(() => (window.anazhRealm._lockstepBodenGleich = () => true));
                await fremdeSchritte(G.B, 90, "die alte Saat: B trägt A (1½ Anker)");
                const alt = await stehProben(G.B, A, 80); // 8 s, 8 Anker: der Geist sät je Anker neu und springt
                const leib = await A.evaluate(() => 2 * window.anazhRealm.constructor.PLAYER_WALL_RADIUS);
                const satz = (x) => "bis " + x.maxM + " m" + (x.boden ? " (Boden unter A " + x.boden.beimLeib + " ↔ bei B " + x.boden.beimSeher + ")" : "");
                const sw = neu.maxM <= leib ? "✅" : "❌";
                console.log(sw + " GEGENSTELLE Sicht auf fremdem Boden (B trägt unter A ein Aufschütten, A nicht): B zeichnet den stehenden A " + satz(neu) + " neben seinem Ort (Leibesbreite " + leib + " m)" + (sw === "❌" ? " — Täter: der Geist rechnet auf fremdem Boden (netz-p2p `_lockstepBodenGleich`)" : "")); // prettier-ignore
                if (sw === "❌") rot.push("Sicht auf fremdem Boden");
                const fiel = alt.maxM > leib;
                console.log("GEGENSTELLE Selbsttest Sicht: die alte Saat (der Geist auf jedem Boden) " + (fiel ? "→ der Leib springt " + satz(alt) + ", ROT beim Namen ✅" : "blieb bei " + satz(alt) + " ✗ — die Linse sieht den springenden Geist nicht")); // prettier-ignore
                if (!fiel) rot.push("Selbsttest Sicht");
            }
            }
        } finally {
            if (G) await G.abbau();
            await browser.close().catch(() => {});
            save.kill();
        }
        console.log("GEGENSTELLE " + (rot.length ? "ROT: " + rot.join(", ") : "GRÜN") + " · " + ((Date.now() - t0) / 1000).toFixed(1) + " s");
        process.exit(rot.length ? 1 : 0);
    });
}
