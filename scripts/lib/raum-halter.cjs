"use strict";
// DER HALTER DES RAUMS (platz8 9.12., Zeile RAUM HÄLT; Wort des Schöpfers 9.12.: „p2p verbindung zum omen scheint immernoch zu oft
// neugestartet … die macher, die über die omen arbeiten, verlieren regelmässig ihren studiozugriff, iterierungsfähigkeit“). Gemessen
// (signal-4313.log, 9.12. 00:00–10:30Z): 39 Wechsel des Wächters der OMEN im Raum, jeder ≤ 5 min nach einer Landung an scripts/werkbank.cjs
// oder scripts/lib — der Prozess, der seinen Code wechselte, hielt auch den Sockel; vier Rufe über den Raum starben genau beim Gehen des
// alten („der Wächter … verließ den Raum mitten im Ruf“, /befehl ×2, /fahrt, /latenz). Das Gesetz: die Verbindung ist ein Ort, der nie
// neu startet — EIN Prozess je Gerät und Broker hält den Sockel unter festem Namen (der Name des ersten Wächters, der ihn rief); der
// Wächter dahinter wechselt seinen Code, wie er will (er verbindet sich hier wie mit dem Broker, `raumSockel`), der alte leert seine
// laufenden Rufe, der neue nimmt die neuen. Ein echter Abbruch zum Broker heilt der Halter selbst (HALTER.wiederMs), was die Wächter in
// der Lücke senden, wartet in seiner Reihe.
// Band: Poettering 2010 (systemd, Fedora devel 7/2010: „kill a daemon but you won't lose a single connection“ — der Sockel lebt außerhalb
// des Dienstes); Envoy hot restart (envoyproxy.io operations/cli: --drain-time-s 600 s, --parent-shutdown-time-s 900 s — laufende Arbeit
// endet im alten Prozess, nie abgeschnitten); heilen ≤ 10 s (Kubernetes Probes 2024: periodSeconds 10 s)
const fs = require("fs");
const os = require("os");
const net = require("net");
const path = require("path");
const crypto = require("crypto");

const HALTER = Object.freeze({ raum: "werkstatt", wiederMs: Object.freeze([250, 500, 1000, 2000]), heilMs: 10e3, gnadeMs: 10e3, leerMs: 120e3, ersterMs: 30e3, reiheMax: 4000, idMs: 15 * 60e3, sucheBlicke: 40, blickMs: 125 }); // prettier-ignore

// die Datei des Halters je Broker (rein bis auf os): `anazh-raum-halter-<host>-<port>.json` im Temp des Geräts
function halterDatei(broker, tmp = os.tmpdir()) {
    const m = /^wss?:\/\/([^/]+)/.exec(String(broker || ""));
    return path.join(tmp, `anazh-raum-halter-${(m ? m[1] : "ohne").replace(/[^\w.-]/g, "-")}.json`);
}
const halterLesen = (datei) => {
    try {
        return JSON.parse(fs.readFileSync(datei, "utf8"));
    } catch {
        return null;
    }
};
const lebt = (pid) => {
    try {
        return process.kill(pid, 0), true;
    } catch (e) {
        return e.code === "EPERM";
    }
};
const codeVon = () => crypto.createHash("sha1").update(fs.readFileSync(__filename)).digest("hex").slice(0, 10);

// DER NERV DES HALTERS (rein; die Stelle, wo er den Teilnehmer setzt — jeder Beitritt zum Broker): der Name im Raum ist der erste, solange
// der Halter lebt, und ein Abbruch heilt binnen HALTER.heilMs (die Schwelle aus der Quelle, Kubernetes 10 s) → der Text des Bruchs oder null
function halterNerv({ erster, name, abbruchUm = null, jetzt = Date.now(), heilMs = HALTER.heilMs }) {
    if (erster && name !== erster) return `NERV raum-halter: der Teilnehmer des Geräts wechselte ${erster} → ${name} (Schwelle: kein Wechsel, solange der Halter lebt) — Täter scripts/lib/raum-halter.cjs`; // prettier-ignore
    if (abbruchUm != null && jetzt - abbruchUm > heilMs) return `NERV raum-halter: der Abbruch zum Broker heilte erst nach ${((jetzt - abbruchUm) / 1000).toFixed(1)} s (Schwelle ${heilMs / 1000} s) — Täter scripts/lib/raum-halter.cjs`; // prettier-ignore
    return null;
}

// (rein) der Ruf eines Fremden an den Wächter: `{ type: "subworld-net", data }` mit `werk-ruf` → seine Kennung, sonst null
// (rein) ein Ruf an einen Halter OHNE Wächter: binnen `gnadeMs` nach dem Abgang null (er wartet auf den Nachfolger — ein Neustart bleibt
// durchsichtig), danach die Absage, die der Halter selbst an den Rufer sendet: Nygard 2007 (Release It!, Circuit Breaker: absagen statt
// bis zur Frist warten — vorher 15–37 s still bis `quittungMs`, Soll ≤ 2 s) · `m.peerId` ist der Rufer, wie der Broker ihn stempelt
function halterStumm(m, id, ohneSeit, jetzt, gnadeMs, name) {
    if (!id || ohneSeit == null || jetzt - ohneSeit < gnadeMs || !m || typeof m.peerId !== "string") return null;
    return JSON.stringify({ type: "subworld-net", worldId: m.worldId || HALTER.raum, an: m.peerId, data: JSON.stringify({ type: "werk-antwort", pv: 1, id, stumm: { seit: ohneSeit, name } }) }); // prettier-ignore
}
function rufKennung(m) {
    if (!m || m.type !== "subworld-net" || typeof m.data !== "string" || m.data.indexOf('"werk-ruf"') < 0) return null;
    try {
        const s = JSON.parse(m.data);
        return s && s.type === "werk-ruf" && typeof s.id === "string" ? s.id : null;
    } catch {
        return null;
    }
}

// DER LAUF DES HALTERS (der Prozess `node scripts/lib/raum-halter.cjs --broker <url> --datei <json>`, oder im Selbsttest in diesem Prozess)
// → { stand(), stop() }. `sag` schreibt ins Log; `ende` endet den Prozess (im Selbsttest nichts)
function halterLauf({ broker, datei = halterDatei(broker), sag = (z) => console.log(`[halter ${new Date().toLocaleTimeString("de-DE")}] ${z}`), ende = (c) => process.exit(c), WS = globalThis.WebSocket, gnadeMs = HALTER.gnadeMs }) { // prettier-ignore
    const klienten = new Set(); // { sock, peerId, nr }
    let nr = 0, bediener = null, name = null, ws = null, offen = false, welcome = null, abbruchUm = null, versuch = 0, gestoppt = false; // prettier-ignore
    const peers = new Set();
    const reihe = []; // was die Wächter senden, während der Broker fort ist
    const idZu = new Map(); // Kennung eines Rufs → { k, um }: die Wiederholung desselben Rufs geht an denselben Wächter
    const gehalten = []; // Rufe ohne Wächter binnen der Gnade: der Nachfolger bekommt sie, nach der Gnade sagt der Halter sie ab
    let ohneSeit = null, gnadeUhr = null; // prettier-ignore
    const gnadeTakt = () => {
        if (gnadeUhr || ohneSeit == null) return;
        gnadeUhr = setTimeout(() => {
            gnadeUhr = null;
            for (const g of gehalten.splice(0)) { const st = halterStumm(JSON.parse(g.text), g.id, ohneSeit, Date.now(), gnadeMs, name); if (st) zumBroker(st); } // prettier-ignore
        }, Math.max(0, ohneSeit + gnadeMs - Date.now()));
        gnadeUhr.unref && gnadeUhr.unref();
    };
    const stand = { pid: process.pid, broker, code: codeVon(), seit: Date.now(), name: null, port: null, abbrueche: [], nerv: null, klienten: 0, waechter: 0 }; // prettier-ignore
    const schreib = () => {
        if (gestoppt) return;
        stand.klienten = klienten.size;
        try {
            fs.writeFileSync(datei + ".neu", JSON.stringify(stand));
            fs.renameSync(datei + ".neu", datei);
        } catch (e) {
            sag(`die Datei ${datei} ist nicht schreibbar — ${e.message}`);
        }
    };
    const an = (k, text) => {
        if (!k.sock.destroyed) k.sock.write(text + "\n");
    };
    const anAlle = (text, ausser = null) => {
        for (const k of klienten) if (k !== ausser) an(k, text);
    };
    const zumBroker = (text) => {
        if (offen) return ws.send(text);
        reihe.push(text);
        if (reihe.length > HALTER.reiheMax) reihe.shift();
    };
    const verbinde = () => {
        if (gestoppt) return;
        let w;
        try {
            w = new WS(broker);
        } catch (e) {
            sag(`der Broker ${broker} nimmt keinen Sockel — ${e.message}`);
            return void setTimeout(verbinde, HALTER.wiederMs[Math.min(versuch++, HALTER.wiederMs.length - 1)]);
        }
        ws = w;
        w.addEventListener("open", () => {
            if (w !== ws) return;
            offen = true;
            versuch = 0;
            // DER NERV an der Stelle, wo der Halter den Teilnehmer setzt: derselbe Name, geheilt in der Frist
            const nerv = halterNerv({ erster: stand.name, name, abbruchUm });
            if (nerv) (stand.nerv = { text: nerv, um: Date.now() }), sag(nerv);
            stand.name = name;
            w.send(JSON.stringify({ type: "join", room: HALTER.raum, peerId: name }));
            if (abbruchUm != null) stand.abbrueche = [...stand.abbrueche, { um: abbruchUm, ms: Date.now() - abbruchUm }].slice(-20), sag(`der Broker ist wieder da nach ${((Date.now() - abbruchUm) / 1000).toFixed(1)} s — ${name} steht wieder im Raum, ${reihe.length} Nachrichten der Reihe gehen nach`); // prettier-ignore
            else sag(`im Raum ${HALTER.raum} am ${broker} als ${name}`);
            abbruchUm = null;
            for (const t of reihe.splice(0)) w.send(t);
            schreib();
        });
        w.addEventListener("message", (ev) => {
            if (w !== ws) return;
            const text = String(ev.data);
            let m = null;
            try {
                m = JSON.parse(text);
            } catch {
                return void anAlle(text);
            }
            if (m.type === "welcome" && Array.isArray(m.peers)) (peers.clear(), m.peers.forEach((p) => typeof p === "string" && peers.add(p)), (welcome = m)); // prettier-ignore
            if (m.type === "peer-join" && typeof m.peerId === "string") peers.add(m.peerId);
            if (m.type === "peer-leave" && typeof m.peerId === "string") peers.delete(m.peerId);
            // ein Ruf geht an GENAU einen Wächter: den, der ihn schon bedient (die Wiederholung), sonst den jüngsten
            const id = rufKennung(m);
            if (id) {
                const alt = idZu.get(id);
                const k = alt && klienten.has(alt.k) ? alt.k : bediener;
                if (!k) {
                    // kein Wächter verbunden: binnen der Gnade wartet der Ruf auf den Nachfolger, danach sagt der Halter selbst ab (A35)
                    const st = halterStumm(m, id, ohneSeit, Date.now(), gnadeMs, name);
                    if (st) return void zumBroker(st);
                    if (!gehalten.some((g) => g.id === id)) gehalten.push({ id, text, um: Date.now() }), gehalten.length > HALTER.reiheMax && gehalten.shift(); // prettier-ignore
                    return void gnadeTakt();
                }
                idZu.set(id, { k, um: Date.now() });
                return void an(k, text);
            }
            anAlle(text);
        });
        const zu = () => {
            if (w !== ws) return;
            ws = null;
            if (offen) (abbruchUm = Date.now()), sag(`der Broker ${broker} schloss den Sockel — der Halter tritt in ≤ ${HALTER.wiederMs[0]} ms wieder bei`); // prettier-ignore
            offen = false;
            if (abbruchUm == null) abbruchUm = Date.now();
            setTimeout(verbinde, HALTER.wiederMs[Math.min(versuch++, HALTER.wiederMs.length - 1)]);
        };
        w.addEventListener("close", zu);
        w.addEventListener("error", () => {
            try {
                w.close();
            } catch {
                /* schon zu */
            }
            zu();
        });
    };
    let leer = null;
    const leerPruefen = () => {
        clearTimeout(leer);
        if (klienten.size) return;
        leer = setTimeout(() => (sag(`kein Wächter seit ${HALTER.leerMs / 1000} s — der Halter verlässt den Raum`), stop(), ende(0)), name ? HALTER.leerMs : HALTER.ersterMs); // prettier-ignore
        leer.unref && leer.unref();
    };
    const server = net.createServer((sock) => {
        const k = { sock, peerId: null, nr: ++nr };
        klienten.add(k);
        leerPruefen();
        let rest = "";
        sock.setEncoding("utf8");
        sock.on("data", (d) => {
            rest += d;
            let i;
            while ((i = rest.indexOf("\n")) >= 0) {
                const z = rest.slice(0, i);
                rest = rest.slice(i + 1);
                if (!z) continue;
                let m = null;
                try {
                    m = JSON.parse(z);
                } catch {
                    continue;
                }
                if (m && m.type === "join") {
                    // DER BEITRITT EINES WÄCHTERS: der erste gibt dem Halter den Namen; jeder spätere ist sein Nachfolger — die anderen hören
                    // ihn als `peer-join` (so geht der abgelöste, `uebergib`), der Broker hört nichts
                    k.peerId = String(m.peerId || "").slice(0, 64);
                    if (!name) (name = k.peerId), verbinde();
                    for (const x of klienten) if (x !== k && k.peerId !== name) an(x, JSON.stringify({ type: "peer-join", peerId: k.peerId }));
                    bediener = k;
                    ohneSeit = stand.ohneSeit = null; // der Nachfolger kam: die gehaltenen Rufe gehen an ihn, der Neustart bleibt durchsichtig
                    for (const g of gehalten.splice(0)) (idZu.set(g.id, { k, um: Date.now() }), an(k, g.text));
                    stand.waechter++; // die Generationen des Wächters hinter diesem Sockel (die FERN-Zeile nennt sie)
                    if (welcome) an(k, JSON.stringify({ ...welcome, peers: [...peers] }));
                    sag(`Wächter ${k.peerId} (#${k.nr}) verbunden — er bedient die neuen Rufe${klienten.size > 1 ? `, ${klienten.size - 1} andere leeren ihre` : ""}`); // prettier-ignore
                    schreib();
                    continue;
                }
                zumBroker(z);
            }
        });
        const weg = () => {
            if (!klienten.delete(k)) return;
            if (bediener === k) bediener = [...klienten].filter((x) => x.peerId).pop() || null;
            if (!bediener && ohneSeit == null) ohneSeit = stand.ohneSeit = Date.now();
            sag(`Wächter ${k.peerId || "?"} (#${k.nr}) getrennt — ${klienten.size} verbunden${bediener ? "" : `, Gnade ${gnadeMs / 1000} s, dann sagt der Halter jeden Ruf ab`}`); // prettier-ignore
            schreib();
            leerPruefen();
        };
        sock.on("close", weg);
        sock.on("error", weg);
    });
    const sieb = setInterval(() => {
        for (const [id, x] of idZu) if (Date.now() - x.um > HALTER.idMs) idZu.delete(id);
    }, 60e3);
    sieb.unref && sieb.unref();
    const stop = () => {
        gestoppt = true;
        clearInterval(sieb);
        clearTimeout(leer);
        try {
            server.close();
        } catch {}
        for (const k of klienten) k.sock.destroy();
        try {
            if (ws) ws.close();
        } catch {}
        try {
            const d = halterLesen(datei);
            if (d && d.pid === process.pid && d.port === stand.port) fs.unlinkSync(datei);
        } catch {}
    };
    const bereit = new Promise((ja, nein) => {
        server.on("error", nein);
        server.listen(0, "127.0.0.1", () => {
            stand.port = server.address().port;
            schreib();
            sag(`lauscht an 127.0.0.1:${stand.port} für den Broker ${broker} (Code ${stand.code})`);
            leerPruefen();
            ja(stand.port);
        });
    });
    return { bereit, stand: () => ({ ...stand, klienten: klienten.size, offen, reihe: reihe.length }), stop, broker: () => (ws ? ws : null) };
}

// DER SOCKEL DES WÄCHTERS ZUM HALTER (dieselbe Gestalt wie ein WebSocket: `send` · `close` · `addEventListener(open|message|close|error)`):
// lebt kein Halter für diesen Broker, startet `starte()` ihn (losgelöst, außerhalb jeder Sitzung) und der Sockel wartet in gezählten
// Blicken auf seine Datei. Bricht etwas, kommt `close` — der Wächter verbindet neu, wie mit dem Broker
function raumSockel(broker, { datei = halterDatei(broker), starte = () => halterStarten(broker, { datei }), sag = () => {} } = {}) {
    const hoerer = { open: [], message: [], close: [], error: [] };
    const feuer = (t, ev) => hoerer[t].forEach((f) => f(ev));
    let sock = null, zu = false, rest = ""; // prettier-ignore
    const reihe = [];
    const o = {
        addEventListener: (t, f) => hoerer[t] && hoerer[t].push(f),
        send: (text) => (sock && !sock.connecting && !sock.destroyed ? sock.write(String(text) + "\n") : reihe.push(String(text))),
        close: () => {
            zu = true;
            if (sock) sock.end();
            else feuer("close", {});
        },
    };
    (async () => {
        let h = null;
        for (let n = 0; n < HALTER.sucheBlicke && !zu; n++) {
            h = halterLesen(datei);
            if (h && h.broker === broker && h.port && lebt(h.pid)) break;
            h = null;
            if (n === 0)
                try {
                    const pid = starte();
                    sag(`kein Halter des Raums für ${broker} — gestartet (Prozess ${pid})`);
                } catch (e) {
                    sag(`der Halter des Raums startet nicht — ${e.message}`);
                    break;
                }
            await new Promise((ja) => setTimeout(ja, HALTER.blickMs));
        }
        if (zu) return;
        if (!h) return feuer("error", {}), feuer("close", {});
        sock = net.connect(h.port, "127.0.0.1");
        sock.setEncoding("utf8");
        sock.on("connect", () => {
            for (const t of reihe.splice(0)) sock.write(t + "\n");
            feuer("open", {});
        });
        sock.on("data", (d) => {
            rest += d;
            let i;
            while ((i = rest.indexOf("\n")) >= 0) {
                const z = rest.slice(0, i);
                rest = rest.slice(i + 1);
                if (z) feuer("message", { data: z });
            }
        });
        let geschlossen = false;
        const schliess = () => geschlossen || ((geschlossen = true), feuer("close", {}));
        // eine Datei, deren Port niemand hält (die pid gehört inzwischen einem anderen Prozess), fällt — der nächste Versuch startet den Halter
        sock.on("error", (e) => {
            if (e && e.code === "ECONNREFUSED")
                try {
                    if ((halterLesen(datei) || {}).port === h.port) fs.unlinkSync(datei);
                } catch {}
            feuer("error", {}), schliess();
        });
        sock.on("close", schliess);
    })();
    return o;
}

// DER START DES HALTERS (losgelöst, `erwachen.cjs dienstStarten`): eine Sperre je Datei, damit zwei Wächter zugleich nur EINEN starten → pid
function halterStarten(broker, { datei = halterDatei(broker), baum = path.resolve(__dirname, "..", "..") } = {}) {
    const sperre = datei + ".sperre";
    try {
        const s = JSON.parse(fs.readFileSync(sperre, "utf8"));
        if (Date.now() - s.um < 15e3 && lebt(s.pid)) return s.kind || s.pid; // ein anderer startet ihn eben
    } catch {
        /* keine Sperre */
    }
    fs.writeFileSync(sperre, JSON.stringify({ pid: process.pid, um: Date.now() }));
    const kind = require("./erwachen.cjs").dienstStarten({ datei: __filename, argv: ["--broker", broker, "--datei", datei], cwd: baum, log: path.join(baum, "artifacts", "werkbank", "raum-halter.log") }); // prettier-ignore
    fs.writeFileSync(sperre, JSON.stringify({ pid: process.pid, kind: kind.pid, um: Date.now() }));
    return kind.pid;
}

// DER SELBSTTEST AM ECHTEN DIENST (async, ≈ 3 s): signaling-server.js an einem freien Port, ein Halter in diesem Prozess, zwei Generationen
// eines Wächters dahinter, ein Rufer (scripts/lib/wort.cjs `raumRuf`) und ein Spion im Raum, der jeden Beitritt und Abschied der Wächter
// zählt. (1) ein langsamer Ruf läuft, der Wächter wechselt seinen Code → die Antwort kommt vom alten, der Raum sah 0 Wechsel; (2) der
// nächste Ruf geht an den neuen; (3) der Broker stirbt mitten im Ruf und kommt wieder → der Rufer wiederholt, die Tür fährt den Ruf
// EINMAL, der Abbruch heilt ≤ 10 s; (4) der Nerv feuert bei fremdem Namen und zu langer Heilung, still sonst → [Fehler]
async function halterSelbsttest() {
    const f = [];
    if (halterNerv({ erster: "wache-A-1", name: "wache-A-1", abbruchUm: 0, jetzt: 4000 }) !== null) f.push("der Nerv feuert ohne Bruch");
    if (!/wechselte/.test(halterNerv({ erster: "wache-A-1", name: "wache-A-2" }) || "")) f.push("der Nerv schweigt beim Wechsel des Namens");
    if (!/heilte erst nach 12\.0 s/.test(halterNerv({ erster: "wache-A-1", name: "wache-A-1", abbruchUm: 0, jetzt: 12000 }) || "")) f.push("der Nerv schweigt bei 12 s Heilung"); // prettier-ignore
    // die Absage ohne Wächter (rein): binnen der Gnade still (Mutante Gnade 0 → der Neustart verlöre seinen Ruf), danach an den Rufer
    const ruf0 = { type: "subworld-net", worldId: "werkstatt", peerId: "w-rufer", data: "{}" };
    if (halterStumm(ruf0, "id1", 1000, 1500, 700, "wache-A-1") !== null) f.push("der Halter sagt binnen der Gnade ab");
    if (halterStumm(ruf0, "id1", null, 99e3, 700, "wache-A-1") !== null) f.push("der Halter sagt ab, während ein Wächter da ist");
    const st0 = JSON.parse(halterStumm(ruf0, "id1", 1000, 1800, 700, "wache-A-1") || "{}");
    if (st0.an !== "w-rufer" || !/"stumm":\{"seit":1000/.test(st0.data || "")) f.push(`der Halter sagt nach der Gnade nicht ab: ${JSON.stringify(st0).slice(0, 160)}`); // prettier-ignore
    const WL = require("./wort.cjs");
    const port = 47000 + (process.pid % 2000);
    process.env.ANAZH_SIGNALING_PORT = String(port);
    const sig = path.join(__dirname, "..", "..", "signaling-server.js");
    const dienst = () => (delete require.cache[require.resolve(sig)], require(sig));
    let S = dienst();
    const broker = `ws://127.0.0.1:${port}`;
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "raum-halter-"));
    const datei = path.join(tmp, "halter.json");
    const log = [];
    const GNADE = 700; // die Gnade des Selbsttests (der Dienst: HALTER.gnadeMs)
    const H = halterLauf({ broker, datei, sag: (z) => log.push(z), ende: () => {}, gnadeMs: GNADE });
    const raum = []; // was der Spion vom Raum hört: [join|leave, peerId]
    let spion = null;
    const spionAuf = () =>
        new Promise((ja) => {
            spion = new WebSocket(broker);
            spion.addEventListener("open", () => (spion.send(JSON.stringify({ type: "join", room: "werkstatt", peerId: "w-p-spion" })), setTimeout(ja, 50)));
            spion.addEventListener("message", (ev) => {
                const m = JSON.parse(String(ev.data));
                if ((m.type === "peer-join" || m.type === "peer-leave") && /^wache-/.test(m.peerId)) raum.push([m.type, m.peerId]);
            });
        });
    const gefahren = new Map(); // Kennung → wie oft die Tür ihn fuhr
    const waechter = (gen, { langsamMs }) => {
        const w = { gen, geht: false, rufe: 0, ws: raumSockel(broker, { datei, starte: () => { throw new Error("kein Start im Selbsttest"); } }) }; // prettier-ignore
        const koerbe = new Map();
        w.ws.addEventListener("open", () => w.ws.send(JSON.stringify({ type: "join", room: "werkstatt", peerId: `wache-TESTGERAET-${gen}` })));
        w.ws.addEventListener("message", (ev) => {
            const m = JSON.parse(String(ev.data));
            if (m.type === "peer-join" && m.peerId !== `wache-TESTGERAET-${gen}` && /^wache-TESTGERAET-/.test(m.peerId)) w.geht = true; // der Nachfolger
            if (m.type !== "subworld-net") return;
            const s = JSON.parse(m.data);
            if (s.type !== "werk-ruf") return;
            w.rufe++;
            WL.rufBedienen(koerbe, s, m.peerId, async (weg, last) => (gefahren.set(last.k, (gefahren.get(last.k) || 0) + 1), await new Promise((ja) => setTimeout(ja, langsamMs)), { gen, k: last.k, ms: langsamMs }), (d) => w.ws.send(JSON.stringify({ type: "subworld-net", worldId: "werkstatt", an: m.peerId, data: JSON.stringify({ type: "werk-antwort", pv: 1, id: s.id, ...d }) }))).finally(() => w.rufe--); // prettier-ignore
        });
        return w;
    };
    const ruf = (k) => WL.raumRuf({ broker, host: "TESTGERAET", weg: "/akt", nutzlast: { k }, autor: "platz8", baum: "x", ablage: tmp });
    const warte = (ms) => new Promise((ja) => setTimeout(ja, ms));
    let A = null, B = null; // prettier-ignore
    try {
        await H.bereit;
        await spionAuf();
        A = waechter(1, { langsamMs: 900 });
        await warte(300);
        const raum0 = raum.length; // der erste Beitritt des Halters (unter dem Namen des ersten Wächters) — ab hier zählt jeder Wechsel
        // (1) der Ruf läuft am Wächter 1, Wächter 2 (neuer Code) tritt bei: die Antwort kommt vom alten, der Raum sieht keinen Wechsel
        const r1 = ruf("eins");
        await warte(300);
        B = waechter(2, { langsamMs: 50 });
        const o1 = await r1.catch((e) => ({ fehler: e.message }));
        if (o1.fehler || o1.gen !== 1) f.push(`der laufende Ruf überlebte den Wechsel des Wächters nicht: ${JSON.stringify(o1).slice(0, 200)}`);
        if (!A.geht) f.push("der alte Wächter hörte seinen Nachfolger nicht (peer-join des Halters fehlt)");
        A.ws.close();
        await warte(150);
        // (2) der nächste Ruf geht an den neuen
        const o2 = await ruf("zwei").catch((e) => ({ fehler: e.message }));
        if (o2.fehler || o2.gen !== 2) f.push(`der Ruf nach dem Wechsel kam nicht vom neuen Wächter: ${JSON.stringify(o2).slice(0, 200)}`);
        if (H.stand().waechter !== 2) f.push(`der Halter zählt ${H.stand().waechter} Generationen des Wächters (Soll 2)`);
        const vorAbbruch = raum.slice(raum0).length;
        if (raum0 !== 1 || vorAbbruch !== 0) f.push(`der Raum sah ${vorAbbruch} Beitritte/Abschiede eines Wächters beim Wechsel des Codes (Soll 0, erster Beitritt ${raum0}): ${JSON.stringify(raum)}`); // prettier-ignore
        // (3) der Broker stirbt mitten im Ruf und kommt nach 600 ms wieder: der Rufer wiederholt, die Tür fährt EINMAL
        const B3 = waechter(3, { langsamMs: 1500 });
        await warte(200);
        const r3 = ruf("drei");
        await warte(400);
        spion.close();
        S.server.close();
        if (S.server.closeAllConnections) S.server.closeAllConnections();
        for (const set of S.rooms.values()) for (const p of set) p.destroy && p.destroy();
        await warte(600);
        S = dienst();
        await warte(100);
        const o3 = await r3.catch((e) => ({ fehler: e.message }));
        if (o3.fehler || o3.gen !== 3 || o3.k !== "drei") f.push(`der Ruf über den Abbruch des Brokers kam nicht an: ${JSON.stringify(o3).slice(0, 240)}`);
        if (gefahren.get("drei") !== 1) f.push(`die Tür fuhr den wiederholten Ruf ${gefahren.get("drei") || 0}-mal (Soll 1)`);
        const ab = H.stand().abbrueche;
        halterSelbsttest.zahl = { heilMs: ab.length ? ab[ab.length - 1].ms : null, wechsel: raum.slice(raum0).length, gefahren: gefahren.get("drei") || 0 }; // die Zahlen des letzten Laufs (K der Mappe)
        if (!ab.length || ab[ab.length - 1].ms > HALTER.heilMs) f.push(`der Abbruch heilte nicht in ${HALTER.heilMs / 1000} s: ${JSON.stringify(ab)}`);
        if (H.stand().nerv) f.push(`der Nerv feuerte ohne Bruch: ${H.stand().nerv.text}`);
        // (5) A35: alle Wächter gehen, ein Ruf binnen der Gnade, dann tritt der Nachfolger bei → die Antwort kommt von ihm (0 Rufe verloren)
        for (const w of [B, B3]) w.ws.close();
        await warte(150);
        const r5 = ruf("fuenf");
        await warte(250);
        const W4 = waechter(4, { langsamMs: 50 });
        const o5 = await r5.catch((e) => ({ fehler: e.message }));
        if (o5.fehler || o5.gen !== 4) f.push(`der Ruf binnen der Gnade kam nicht vom Nachfolger: ${JSON.stringify(o5).slice(0, 200)}`);
        // (4) A35: der letzte Wächter geht, die Gnade verstreicht → der Halter sagt den Ruf selbst ab, ≤ 2 s, mit der Minute des Abgangs
        W4.ws.close();
        await warte(GNADE + 200);
        const t4 = Date.now();
        const o4 = await ruf("vier").then((o) => ({ fehler: `kam an: ${JSON.stringify(o).slice(0, 80)}` }), (e) => ({ stumm: e.message })); // prettier-ignore
        const absageMs = Date.now() - t4;
        if (!/HEIM STUMM seit \d\d:\d\d/.test(o4.stumm || "") || absageMs > 2000) f.push(`der Ruf ohne Wächter wurde nicht in ≤ 2 s abgesagt (${absageMs} ms): ${o4.fehler || o4.stumm}`); // prettier-ignore
        halterSelbsttest.zahl.absageMs = absageMs;
        console.log(`HALTER-ZAHL: Absage ohne Wächter nach der Gnade ${absageMs} ms (Soll ≤ 2000, vorher still bis zur Frist 15 s) · Ruf binnen der Gnade beim Nachfolger ${o5.gen === 4 ? 1 : 0}/1`); // prettier-ignore
    } catch (e) {
        f.push(`der Halter am echten Dienst warf: ${e.message}`);
    } finally {
        for (const w of [A, B]) if (w) w.ws.close();
        try {
            spion.close();
        } catch {}
        H.stop();
        S.server.close();
        if (S.server.closeAllConnections) S.server.closeAllConnections();
        fs.rmSync(tmp, { recursive: true, force: true });
    }
    if (f.length) f.push(`Log des Halters: ${log.join(" | ").slice(0, 600)}`);
    return f;
}

// DIE HAND (platz6 9.12., Schlange A22; Schöpfer 9.12. ≈ 17:45: „Die macher die über die omen laufen dürfen hier kaum last erzeugen“).
// Gemessen 9.12. 18:1x an der Radeon: `akt --geraet omen` 1 165 ms, davon Raum 275 ms und Tür dort 12 ms — ≈ 890 ms startete node die
// Werkbank an der Radeon (je Griff 1 node 80–170 MB + 2 git ≈ 18 MB, aus der Git-Bash dazu 3 bash); derselbe Griff an der OMEN gerechnet
// (`dort`) 453 ms. Das Gesetz: der Griff eines Machers, dessen Heim an einem anderen Gerät liegt, rechnet DORT — an seinem Gerät hält er
// keinen Prozess: die PowerShell des Agenten spricht im eigenen Prozess (`scripts/hand.ps1`) mit der Tür am stehenden Wächter (HAND.port),
// der Wächter reicht den Griff als `/befehl` an den Wächter des Heims, und der rechnet ihn im Gast-Baum des Machers (werkbank.cjs
// `wacheBefehl`, `studioGastBaum`) am Stand seiner Linie. Es reisen nur der Befehl und die Texte der Dateien, die er nennt; zurück kommen
// Ausgabe, Ausgang und das Bild. Der Raum trägt nur die Griffe der Welt (HAND.griffe), nie eine Shell; was den Stand des Agenten an
// seinem Gerät liest (schritt, mappe, lande, brief, studio), bleibt dort, beim Namen.
// Band: Bazel Blog 2019-05-07 („Builds without the Bytes“): der Klient lädt nur, was er braucht, die Ausführung bleibt am Werker — 2× Bauzeit
// DER STAND (platz3 9.12., Schlange A22b): `stand` sind die Griffe, die den Stand des Agenten lesen — sie rechnen im Faden des stehenden
// Wächters HIER (`handStandFaden`), `env` die Namen, die der Körper aus der Shell des Agenten mitbringt (das Transkript findet seine Sitzung)
// (platz3, A22b) `referenz` rechnet im Faden wie jeder Griff des Stands: bis hier ging `referenz suche` eines Machers mit Heim OMEN als node an
// der Radeon (1 Prozess je Lauf im Journal), der Index liegt im Baum
const HAND = Object.freeze({ port: 4312, griffe: Object.freeze(["akt", "lies", "blick", "bild", "schau", "tausch", "reise", "fahrt", "probe", "dsl", "satz", "paar"]), stand: Object.freeze(["schritt", "mappe", "lande", "wort", "fund", "brief", "referenz", "studio"]), env: Object.freeze(["CLAUDE_CODE_SESSION_ID", "WERKBANK_GANZ", "WERKBANK_GESAGT", "WERKBANK_LANDE_NEU"]), heimFrei: Object.freeze(["brief"]), beleg: Object.freeze(["tausch", "probe", "bild", "blick", "fahrt", "reise", "dsl"]), linie: Object.freeze(["origin/welt"]), dateiMax: 4 << 20, koerperMax: 64 << 10, wiederMs: 1000, wegMs: 500, frachtMax: 6 << 20, daten: /\.(png|jpe?g|json|html|txt)$/i, innen: Object.freeze(["bild", "schirm", "karte", "dsl"]) }); // prettier-ignore

// (rein) die Zeile eines Griffs der Hand: der Körper { argv, autor, baum } und `heim` (die Heim-Datei des Baums, { geraet } | null),
// `hier` der Rechnername dieses Geräts, `aufloesen` Name → Rechnername, `istDatei(rel)` → { argv (ohne --geraet, ohne --datei), host,
// ziel (die --datei des Rufers, an DIESEM Gerät), dateien (die der Griff nennt, relativ zum Baum) } | { fehler }
// `vorher(argv, autor, baum)` → { argv } setzt dem Nachher eines Laufs das Vorher seines E (scripts/lib/mappe.cjs `blickMitVorher`, platz1 A45)
function handZeile({ argv: roh, autor, baum } = {}, { heim = null, hier = null, aufloesen = (g) => g, istDatei = () => false, vorher = null, folgt = () => null } = {}) {
    if (!Array.isArray(roh) || !roh.length || roh.some((x) => typeof x !== "string" || x.length > 4000)) return { fehler: "die Hand: `argv` ist eine Liste von Texten, der Griff zuerst" }; // prettier-ignore
    const argv = vorher && roh[0] === "blick" && typeof baum === "string" ? vorher(roh, autor, baum).argv : roh;
    const griff = argv[0];
    const stand = HAND.stand.includes(griff);
    if (!HAND.griffe.includes(griff) && !stand) return { fehler: `die Hand trägt die Griffe der Welt (${HAND.griffe.join(" · ")}) und des Stands (${HAND.stand.join(" · ")}) — \`${griff.slice(0, 40)}\` ist keiner (Dienste nie)` }; // prettier-ignore
    if (!/^[\w.-]{1,40}$/.test(String(autor || ""))) return { fehler: "die Hand: der Autor fehlt oder taugt nicht als Name (WERKBANK_AUTOR)" };
    if (typeof baum !== "string" || !path.isAbsolute(baum)) return { fehler: "die Hand: der Baum ist ein absoluter Pfad (der Baum, aus dem du rufst)" };
    // ein Griff des Stands rechnet HIER im Faden des Wächters (sein Stand, sein Transkript, sein git liegen an diesem Gerät), nie dort —
    // (A22c) auch `studio`: er wählt sein Gerät selbst (werkbank-studio-befehl.cjs studioGeraetWaehlen) und reist mit der Änderung des Baums
    // über den Raum; bis hier startete jeder Studio-Ruf eines Machers mit Heim OMEN node an der Radeon (≈ 0,4 s, 80–170 MB), 0 Bilder über die Hand
    if (stand) return { argv: [...argv], stand: true, host: hier, ziel: null, dateien: [] };
    const ig = argv.indexOf("--geraet");
    const id = argv.indexOf("--datei");
    // (A39) ein Griff der Welt geht an die TAUSCH-Tür des Heims: am Meister-Heim die Tausch-Welt, nie die Meister-Welt (wort.cjs heimTausch)
    const heimName = ig > 0 ? null : heim && (require("./wort.cjs").heimTausch(heim) || {}).geraet;
    // (platz6 A138, Koordinator 14.12.: Studio-Zug und Probe gingen an die GTX :4490, 46 Köpfe hinter welt, lebt false) das Heim nimmt die
    // Hand nur, wenn seine Tür der Linie folgt — aus ihrem Zustand gerechnet (brief.cjs heimFolgtHand), nie per Name; fällt es heraus,
    // nennt EINE Zeile den Grund und die gewählte Tür. Band: Kubernetes Node-Lifecycle (2024) — NotReady-Knoten erhalten den Taint
    // NoSchedule, kein neuer Pod geht dorthin; Soll Züge an einer Tür hinter der Linie 0. Ein --geraet ist die Wahl des Rufers.
    // (A134) ein Rücktausch geht immer an sein Heim: er löst dort den Halt der Folge (`zurueckImBaum`), die Umleitung nähme ihm den Baum
    // (platz5 A134, Koordinator 14.12. 21:28: nach jeder Landung wies die Hand jeden Griff ab, während die Folge hinter eben diesen Griffen in
    // der Reihe stand) eine Tür, die nur hinter der Linie steht und deren Folge liest (`wartet`, brief.cjs heimFolgtHand), ist keine tote
    // Tür: die Folge fährt vor jedem Griff (tuer-wege.cjs GLIED_IMMER), der Griff WARTET dort in der Reihe und nennt den Grund
    const frage = heimName && !argv.includes("--zurueck") ? folgt(heimName) : null;
    const wartet = frage && frage.wartet ? `${frage.grund} — der Griff wartet in der Reihe der Tür, ihre Folge fährt vor ihm` : null;
    const raus = wartet ? null : frage;
    if (raus && !raus.geraet) return { fehler: `die Hand: ${raus.grund} — und keine andere Tür folgt der Linie; ${heimName} startet seine Folge, oder ruf mit --geraet <Gerät>` }; // prettier-ignore
    const name = ig > 0 ? argv[ig + 1] : raus ? raus.geraet : heimName;
    const umzug = raus ? `${raus.grund} — fällt aus der Wahl, gewählt ${raus.geraet}` : null;
    let host = null;
    try {
        host = name ? aufloesen(name) : null;
    } catch (e) {
        return { fehler: `die Hand: ${e.message}` };
    }
    const hierText = `sein Griff rechnet an diesem Gerät: \`node scripts/werkbank.cjs ${griff} …\``;
    if (!host) return { fehler: `die Hand: der Baum ${path.basename(baum)} nennt kein Heim an einem anderen Gerät und kein --geraet — ${hierText}` }; // prettier-ignore
    if (host === hier) return { fehler: `die Hand: das Heim des Baums ${path.basename(baum)} ist dieses Gerät — ${hierText}` };
    const weg = new Set([ig, ig + 1, id, id + 1].filter((k) => k > 0));
    const rein = argv.filter((_, k) => !weg.has(k));
    // DER DOPPELSTRICH (Lauf 2): PowerShell 5.1 verschluckt ein alleinstehendes `--` vor dem Skript — `probe x.js -- bild …` kam als
    // `probe x.js bild …` an; der innere Akt der Probe (HAND.innen) ist nie eine Datei, also steht der Strich vor seinem Namen wieder
    const innen = griff === "probe" && !rein.includes("--") ? rein.findIndex((x, k) => k > 1 && HAND.innen.includes(x)) : -1;
    if (innen > 0) rein.splice(innen, 0, "--");
    const ziel = id > 0 && argv[id + 1] ? path.resolve(baum, argv[id + 1]) : null;
    const dateien = new Set();
    for (const a of rein.slice(1)) {
        if (a === "--") break;
        if (a.startsWith("-")) continue;
        const rel = path.relative(baum, path.resolve(baum, a)).replace(/\\/g, "/");
        if (!rel || rel.startsWith("..") || path.isAbsolute(rel) || !istDatei(rel)) continue;
        dateien.add(rel);
        // (werkzeug1 A45; 11.12. B16 an der OMEN: `blick --wie <vorher.jpg>` fand `<vorher>.abnahme.json` im Gast-Baum nicht, denn nur
        // das genannte Bild reiste, sein Beleg nie) ein Bild reist mit seinem Beleg — der Beleg IST das Vorher (werkbank-blick-befehl.cjs blickWieLies)
        const beleg = /\.(jpe?g|png)$/i.test(rel) ? rel.replace(/\.(jpe?g|png)$/i, ".abnahme.json") : null;
        if (beleg && istDatei(beleg)) dateien.add(beleg);
    }
    return { argv: rein, host, ziel, dateien: [...dateien], ...(umzug ? { umzug } : {}), ...(wartet ? { wartet } : {}) };
}

// DER BAUM DES WÄCHTERS IST KEIN WERKTISCH (platz3 10.12., Schlange A22b, Rot zuerst; der Fall 10.12. 00:34–01:26: platz7 rief
// `referenz bestelle` über die Hand aus AnazhRealm-mp — der Kreis lässt die Shell dort nach `brief` stehen —, der Faden schrieb zwei Zeilen in
// SEIN referenz/REIHE.csv, die Linie änderte dieselbe Datei, und die Folge des Wächters stand 37 min neun Köpfe dahinter). Das Gesetz: ein
// Griff schreibt nur in den Baum seines Rufers. Kommt der Körper aus dem Heim des Wächters (`eigen`), rechnet er im Baum, dessen Heim-Datei
// (`werkbank-heim.json`, von `brief --baum` gelegt) den Autor nennt — der jüngste; nur `brief` (HAND.heimFrei: er nennt den Baum selbst
// mit --baum und schreibt nie in den Rufer-Baum) bleibt dort; ohne Baum des Autors verweigert die Tür beim Namen, mit dem Griff aus dem
// eigenen Baum. Band: Bazel Remote Execution API v2 (2019) — die Ausführung schreibt nur in den Ausgabe-Baum der Aktion, Soll 0 Dateien
// im Baum des Werkers. (rein) { baum, eigen, autor, griff, heime: [{ macher, baum, um }] } → { baum, umgeleitet? } | { fehler }
function handBaumWahl({ baum, eigen, autor, griff, heime = [] }) {
    const gleich = (a, b) => !!a && !!b && path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();
    if (!gleich(baum, eigen) || HAND.heimFrei.includes(griff)) return { baum };
    const h = heime.filter((x) => x && x.macher === autor && typeof x.baum === "string" && !gleich(x.baum, eigen)).sort((a, b) => (b.um || 0) - (a.um || 0))[0]; // prettier-ignore
    if (h) return { baum: path.resolve(h.baum), umgeleitet: true };
    return { fehler: `die Hand: ${path.basename(baum)} ist das Heim des Wächters — \`${griff}\` schreibt nie dorthin, und ${autor || "der Autor"} hält keinen Baum mit Heim (\`brief … --baum <pfad>\` legt ihn): ruf ihn aus deinem Baum — \`Set-Location <dein Baum>; & scripts/hand.ps1 ${griff} …\`` }; // prettier-ignore
}
// (liest) die Heime der Bäume des Klons: je Arbeitsbaum mit `werkbank-heim.json` { macher, baum (aus `gitdir`), um } — ohne Prozess
function heimeDerBaeume(eigen) {
    const o = [];
    const klon = require("./welt-boot.cjs").klonOrt(eigen);
    if (!klon) return o;
    let namen = [];
    try {
        namen = fs.readdirSync(path.join(klon, "worktrees"));
    } catch {
        return o;
    }
    for (const n of namen)
        try {
            const d = path.join(klon, "worktrees", n);
            const h = JSON.parse(fs.readFileSync(path.join(d, "werkbank-heim.json"), "utf8"));
            if (h && h.macher) o.push({ macher: String(h.macher), baum: path.dirname(path.resolve(fs.readFileSync(path.join(d, "gitdir"), "utf8").trim())), um: Number(h.um) || 0 }); // prettier-ignore
        } catch {
            /* ein Baum ohne Heim oder ohne gitdir trägt keinen Macher */
        }
    return o;
}

// DIE HAND IST DER EINE WEG (platz6 9.12., Schlange A22 Lauf 3; gemessen 20:1x an der Radeon aus dem Baum eines Machers mit Heim OMEN:
// `node scripts/werkbank.cjs akt` 1 212 ms mit einem node hier, `scripts/hand.ps1 akt` 888 ms ohne Prozess — solange beide Wege offen
// standen, nahm 1 von 5 Machern an der OMEN die Hand, die übrigen riefen die Welt mit node von hier). Das Gesetz: ein Griff der Welt
// (HAND.griffe) aus dem Baum eines MACHERS (der Name endet auf eine Ziffer), dessen Heim an einem anderen Gerät liegt, rechnet nie über node
// an diesem Gerät — der Eingang der Werkbank verweigert ihn, bevor er etwas lädt, und nennt den Griff der Hand wörtlich; kein lokaler
// Rückfall, auch nicht mit `--port` oder `--geraet`. Band: Bazel-Commit 4cc7b77 (2017, „Disable local fallback by default“,
// --remote_local_fallback=false: 0 stille lokale Rückfälle)
// (rein) `argv` (ohne node und Skript) · `autor` · `fern` der Name des Heim-Geräts, wenn es ein anderes ist, sonst null → Text | null
function handPflicht({ argv = [], autor = "", fern = null } = {}) {
    const griff = argv[0];
    const stand = HAND.stand.includes(griff);
    // (A22c) der Halter des Studios (`studio --halter`) ist ein Dienst, den der Studio-Griff selbst startet, kein Griff eines Machers
    if (!fern || !(HAND.griffe.includes(griff) || stand) || !/^[a-z][\w-]*\d$/i.test(String(autor || "")) || argv.includes("--selbsttest") || argv.includes("--halter")) return null; // prettier-ignore
    // die Tür und das Gerät nennt das Heim selbst: `--port`/`--geraet` mit ihrem Wert fallen aus dem genannten Griff
    const weg = new Set();
    argv.forEach((x, k) => (x === "--port" || x === "--geraet") && (weg.add(k), weg.add(k + 1)));
    const rest = argv.slice(1).filter((_, k) => !weg.has(k + 1)).map((x) => (/^[\w./:=,@-]+$/.test(x) ? x : `'${x.replace(/'/g, "''")}'`)).join(" "); // prettier-ignore
    return `die Hand ist dein Weg an die Welt — das Heim deines Baums liegt an ${fern}: \`${griff}\` über node startete an diesem Gerät einen Prozess (≈ 0,9 s, 80–170 MB) ${stand ? "für einen Griff, den der stehende Wächter hier in seinem Faden rechnet" : "für eine Welt, die dort steht"}. Derselbe Griff ohne Prozess hier: \`$env:WERKBANK_AUTOR='${autor}'; & scripts/hand.ps1 ${griff}${rest ? ` ${rest}` : ""}\` (scripts/lib/raum-halter.cjs handPflicht; die Welt rechnet an ${fern}, der Stand — ${HAND.stand.join(" · ")} — im Faden des Wächters hier)`; // prettier-ignore
}

// (liest) die Pflicht am Eingang der Werkbank, VOR jedem anderen require (gemessen 20:3x: hinter den Modulen der Werkbank kostete die
// Absage 837 ms, das Parsen allein 434): das Heim aus der Datei im git-Verzeichnis des Baums (welt-boot.cjs HEIM_DATEI, ohne welt-boot),
// das Gerät über wort.cjs `geraetAufloesen` — erst, wenn ein Macher einen Griff der Welt ruft → Text | null
function handPflichtAmEingang(baum, argv = [], env = process.env, jetzt = Date.now()) {
    const autor = String(env.WERKBANK_AUTOR || "");
    // WERKBANK_HAND_FADEN: der Griff läuft schon im Faden der Hand (`handStandFaden`) — die Pflicht verwiese ihn an sich selbst und er
    // startete keinen Prozess; der Name ohne Ziffer (Koordinator, Wächter) ist kein Macher
    if (env.CI || env.WERKBANK_HAND_FADEN || !/\d$/.test(autor)) return null;
    // (platz6, A22b Lauf 2) `brief --baum <pfad>` ruft der Start aus dem Baum mp — das Heim ist das des genannten Baums (sein voriger Platz
    // oder die Wahl des Briefs), nie das des rufenden: so ging der Start eines Machers mit Heim OMEN still über node (2 Prozesse je Lauf)
    const ib = argv[0] === "brief" ? argv.indexOf("--baum") : -1;
    const ort = ib > 0 && argv[ib + 1] ? path.resolve(baum, argv[ib + 1]) : baum;
    let heim = null, gd = null; // prettier-ignore
    try {
        const g = path.join(ort, ".git");
        gd = fs.statSync(g).isDirectory() ? g : path.resolve(ort, /^gitdir:\s*(.+)$/m.exec(fs.readFileSync(g, "utf8"))[1].trim());
        heim = JSON.parse(fs.readFileSync(path.join(gd, "werkbank-heim.json"), "utf8"));
    } catch {
        return null; // ohne Heim rechnet der Griff an diesem Gerät
    }
    let host = null;
    try {
        host = heim && typeof heim.geraet === "string" ? require("./wort.cjs").geraetAufloesen(heim.geraet) : null;
    } catch {
        return null;
    }
    if (!host) return null;
    const nein = handPflicht({ argv, autor, fern: heim.geraet });
    prozessSchreiben(gd, { um: jetzt, griff: String(argv[0] || "?").slice(0, 40), autor, pid: process.pid, nein: !!nein });
    return nein;
}

// DER EINGANG ZÄHLT SICH SELBST (platz6 9.12., Schlange A22b Lauf 3; gemessen: die Zahl „Werkbank-Prozesse an der Radeon im Lauf mit Heim
// OMEN“ zählte bis hier ein Macher von Hand aus seinem Transkript — 2 → 1 in 70bc93df3a, ohne Leser in der Werkbank): jeder Prozess der
// Werkbank, den ein Macher mit fernem Heim an diesem Gerät startet — auch der abgewiesene, er kostete ≈ 0,9 s und 80–170 MB —, schreibt am
// Eingang EINEN Satz in das Journal seines Baums (git-Verzeichnis, `werkbank-prozesse.jsonl`); `lande` rechnet daraus die Zahl des Laufs
// (seit der Marke der letzten Landung) und setzt sie mit dem Nerv in den Rumpf. Eine GESCHICHTE: jeder Satz ein Ereignis mit Zeit.
// Band: Bazel spawn.proto (execution log, 2018): jeder Spawn schreibt am Ort seines Starts einen Satz mit `runner` — 100 % der Spawns, keiner geschätzt
const PROZESS_JOURNAL = Object.freeze({ datei: "werkbank-prozesse.jsonl", max: 64 << 10 });
function prozessSchreiben(gd, satz) {
    try {
        const d = path.join(gd, PROZESS_JOURNAL.datei);
        // ein Journal über 64 KB behält seine zweite Hälfte (≈ 500 Sätze) — der Lauf liest nur seit der letzten Landung
        try {
            if (fs.statSync(d).size > PROZESS_JOURNAL.max) fs.writeFileSync(d, fs.readFileSync(d, "utf8").slice(-(PROZESS_JOURNAL.max >> 1)).replace(/^[^\n]*\n/, "")); // prettier-ignore
        } catch {
            /* das erste Mal: kein Journal */
        }
        fs.appendFileSync(d, JSON.stringify(satz) + "\n");
    } catch (e) {
        console.error(`HAND · das Journal der Prozesse schreibt nicht (${e.message}) — lande zählt diesen Prozess nicht`);
    }
}
// (rein) die Prozesse des Laufs aus dem Text des Journals: die Sätze nach der letzten Marke `{ lande }` → { n, griffe { name: n }, nein, seit }
function prozesseDesLaufs(text) {
    const saetze = String(text || "").split("\n").filter(Boolean).map((z) => { try { return JSON.parse(z); } catch { return null; } }).filter(Boolean); // prettier-ignore
    let k = saetze.length - 1;
    while (k >= 0 && !saetze[k].lande) k--;
    const lauf = saetze.slice(k + 1).filter((s) => typeof s.griff === "string");
    const griffe = {};
    for (const s of lauf) griffe[s.griff] = (griffe[s.griff] || 0) + 1;
    return { n: lauf.length, griffe, nein: lauf.filter((s) => s.nein).length, seit: k >= 0 ? saetze[k].um : lauf.length ? lauf[0].um : null };
}
// (rein) die Zeile des Rumpfs, die `lande` schreibt, und der Nerv: Schwelle 0 Prozesse je Lauf (Bazel-Commit 4cc7b77, 2017: 0 lokale Rückfälle)
const PROZESSE_RUMPF = /^PROZESSE (\S+): (.+)$/m;
const prozesseZeile = (autor, L, hier, fern) => `PROZESSE ${autor}: ${L.n} Werkbank-Prozesse an ${hier} in diesem Lauf (Heim ${fern}, gerechnet aus dem Journal des Baums)${L.n ? ` — ${Object.entries(L.griffe).map(([g, n]) => `${g} ×${n}`).join(" · ")}${L.nein ? `, davon ${L.nein} abgewiesen` : ""}` : ""}`; // prettier-ignore
const prozessNerv = (autor, L, hier) => (L.n > 0 ? `NERV hand-prozess: ${autor} startete in diesem Lauf ${L.n} Werkbank-Prozesse an ${hier} (${Object.keys(L.griffe).join(" · ")}) — Schwelle 0 (Bazel-Commit 4cc7b77, 2017) · Täter ${autor}, der Weg: \`& scripts/hand.ps1 <griff>\`` : null); // prettier-ignore
// (liest, schreibt die Marke) das Journal eines Baums für `lande`: null ohne fernes Heim, sonst { zeile, nerv, L } — `marke` setzt das Ende des Laufs
function prozesseLande(baum, autor, { marke = false, jetzt = Date.now() } = {}) {
    let gd = null, heim = null; // prettier-ignore
    try {
        const g = path.join(baum, ".git");
        gd = fs.statSync(g).isDirectory() ? g : path.resolve(baum, /^gitdir:\s*(.+)$/m.exec(fs.readFileSync(g, "utf8"))[1].trim());
        heim = JSON.parse(fs.readFileSync(path.join(gd, "werkbank-heim.json"), "utf8"));
    } catch {
        return null;
    }
    const W = require("./wort.cjs");
    const fern = heim && typeof heim.geraet === "string" && W.geraetAufloesen(heim.geraet) ? heim.geraet : null;
    if (!fern) return null;
    let text = "";
    try {
        text = fs.readFileSync(path.join(gd, PROZESS_JOURNAL.datei), "utf8");
    } catch {
        /* kein Journal: kein Prozess dieses Baums an diesem Gerät */
    }
    const L = prozesseDesLaufs(text);
    const hier = W.GERAETE[W.geraetHier()] || W.geraetHier();
    if (marke) prozessSchreiben(gd, { um: jetzt, lande: autor });
    return { L, zeile: prozesseZeile(autor, L, hier, fern), nerv: prozessNerv(autor, L, hier) };
}

// DIE HERMETISCHE HAND (platz7 10.12., Schlange A24a; der Fall 10.12. 13:04–13:09: platz8 mit Heim OMEN — `blick` über die Hand trug im
// Beleg 0 von 3 Nicht-Skript-Dateien seines Kopfs, denn der Blick nennt keine Datei, also reiste keine, und der rohe Kopf seines Baums,
// ein lokaler Commit, war dort unbekannt; die Lande-Wand sagte „kein Bild nach dem Kopf“). Das Gesetz: ein Griff, der Dateien trägt
// oder einen Beleg schreibt (HAND.beleg), trägt die EIGENE Änderung des Rufer-Baums — die Basis an der Linie (merge-base mit
// HAND.linie, dort bekannt oder geholt) und jede Datei des Diffs gegen sie (gelöscht: null); der Gast steht an der Basis, der Diff liegt
// darauf, und was der Gast belegt, ist, was der Rufer landet. Band: Bazel Remote Execution API v2 (2019) — die Aktion trägt ihren ganzen
// Input-Baum (input_root_digest), ihr Schlüssel jede Eingabe; eine fehlende Eingabe ist ein anderer Schlüssel.
// (rein bis auf `git(args)` → stdout | null) → { basis, dateien: [rel] } | null (keine Linie im Baum)
function handEigenes(git) {
    for (const linie of HAND.linie) {
        const basis = String(git(["merge-base", "HEAD", linie]) || "").trim();
        if (!/^[0-9a-f]{40}$/.test(basis)) continue;
        const d = git(["diff", "--name-only", "-z", "--no-renames", basis]);
        return d === null ? null : { basis, dateien: d.split("\0").filter(Boolean) };
    }
    return null;
}
// der git eines Baums für `handEigenes` (zwei Prozesse je Griff mit Beleg, nie aus dem Netz)
const handGitIn = (baum) => (args) => {
    const r = require("child_process").spawnSync("git", args, { cwd: baum, encoding: "utf8", windowsHide: true, maxBuffer: 1 << 24, env: { ...process.env, GIT_NO_LAZY_FETCH: "1" } }); // prettier-ignore
    return r.status === 0 ? r.stdout : null;
};

// DER NERV DER HAND (rein; an der Stelle, wo die Tür die Antwort setzt, auf den zwei Zahlen, die sie ohnehin trägt): der Weg kostet
// höchstens HAND.wegMs über dem Rechnen dort — die Schwelle ist das Soll der Zeile A22 (ein Griff über den Raum ≤ derselbe Griff am Gerät
// seines Heims + 0,5 s); still bis zum Bruch → Text | null
function handNerv({ griff, ms, dortMs }) {
    const weg = ms - dortMs;
    return Number.isFinite(weg) && weg > HAND.wegMs ? `NERV hand: der Weg des Griffs ${griff} kostete ${weg} ms über dem Rechnen dort (${dortMs} → ${ms} ms, Schwelle ${HAND.wegMs} ms) — Täter scripts/lib/raum-halter.cjs` : null; // prettier-ignore
}

// DIE FRACHT DER HAND (platz6 9.12., Schlange A22 Lauf 2; Befund: ein Griff, der an der OMEN rechnete, buchte seinen Tausch und sein Bild
// ins Abnahme-Buch des Baums DORT und legte Streifen der Fahrt und Reise in den Blatt-Ort DORT — `lande` und `mappe` an der Radeon sahen
// keins davon, der Koordinator viermal in einer Stunde): was der Griff am Gerät seines Heims schrieb, reist in der Antwort zurück an den
// Ort, an dem es gelesen wird — die Zeilen des Buchs ins Buch des Rufers, die Blätter in den Blatt-Ort seines Geräts. Band: Bazel REAPI
// (remote_execution.proto, ActionResult: die Ausgaben einer Aktion reisen in der Antwort des Execute, der Klient legt sie in seinen Baum)
// der Blatt-Ort eines Baums aus seinen git-Dateien (kein Prozess; dieselbe Vorlage wie scripts/lib/mappe.cjs `mappeOrdner`: `werkbank.blaetter`
// der Konfiguration, sonst <Hauptbaum>/artifacts/meister-{tag}) → der Ordner von heute | null
function blattOrtVon(baum, jetzt = Date.now()) {
    let gemein = path.join(baum, ".git");
    try {
        if (!fs.statSync(gemein).isDirectory()) {
            const gd = path.resolve(baum, /^gitdir:\s*(.+)$/m.exec(fs.readFileSync(gemein, "utf8"))[1].trim());
            gemein = gd;
            try {
                gemein = path.resolve(gd, fs.readFileSync(path.join(gd, "commondir"), "utf8").trim());
            } catch {
                /* kein Arbeitsbaum eines Klons: sein Verzeichnis ist das gemeinsame */
            }
        }
    } catch {
        return null;
    }
    let vorlage = null;
    try {
        let teil = "";
        for (const z of fs.readFileSync(path.join(gemein, "config"), "utf8").split(/\r?\n/)) {
            const k = /^\s*\[([^\]]+)\]/.exec(z);
            if (k) teil = k[1].trim().toLowerCase();
            const w = teil === "werkbank" && /^\s*blaetter\s*=\s*(.+?)\s*$/i.exec(z);
            if (w) vorlage = w[1].replace(/^"(.*)"$/, "$1");
        }
    } catch {
        /* ohne Konfiguration gilt der Hauptbaum */
    }
    const d = new Date(jetzt);
    const tag = String(d.getDate()).padStart(2, "0") + String(d.getMonth() + 1).padStart(2, "0");
    return path.resolve((vorlage || `${path.dirname(gemein).replace(/\\/g, "/")}/artifacts/meister-{tag}`).replace("{tag}", tag));
}
// (A68) HIER, vor dem ersten tausch/probe des Laufs (mappe.cjs `vorherSelbst`): die Hand fährt den Blick an derselben Tür, legt seine
// Fracht ab und schreibt `<autor>.vorher.json` — das Nachher erbt es als --wie (`blickMitVorher`), `lande` findet das Paar. Ein Vorher,
// das nicht kam, steht als VORHER ROT beim Namen in der Antwort des Zugs; der Zug geht (das Vorher ist Beleg, nie Tor des Werks)
async function handVorherNehmen({ ruf, host, argv, autor, baum, id = null, schreibe = (p, t) => fs.writeFileSync(p, t), jetzt = Date.now }) {
    try {
        const o = await ruf(host, { argv, texte: {}, binaer: {} }, { autor, baum: path.basename(baum), ...(id ? { id } : {}) }, path.join(baum, "artifacts", "werkbank")); // prettier-ignore
        const b = (o && o.befehl) || {};
        if (b.fracht) handFrachtAblegen({ baum, fracht: b.fracht, host, fern: o.fernDatei || null });
        const hier = o && o.fernDatei && o.fernDatei.hier;
        const beleg = hier ? require("./wort.cjs").bildBelegPfad(hier) : null;
        if (b.code !== 0 || !hier || !beleg || !fs.existsSync(beleg)) return `VORHER ROT: der Blick vor dem ersten Zug kam ohne Bild mit Abnahme (Code ${b.code}${hier ? `, Bild ${hier}` : ""}) — ${String(b.aus || b.err || (o && o.fehler) || "").split("\n").filter(Boolean).slice(-1)[0] || "keine Zeile"}`.slice(0, 400); // prettier-ignore
        const M = require("./mappe.cjs");
        const rel = path.relative(baum, hier).replace(/\\/g, "/");
        schreibe(M.vorherDatei(baum, autor), JSON.stringify({ bild: rel, um: jetzt(), selbst: true }));
        return `VORHER genommen von der Hand vor dem ersten Zug: ${rel} (Abnahme daneben) — das Nachher-blick erbt es als --wie`;
    } catch (e) {
        return `VORHER ROT: ${e.message}`.slice(0, 400);
    }
}
// DORT, vor dem Griff (der Wächter des Heims, werkbank.cjs `wacheBefehl`): wo der Griff schreiben wird — das Buch des Baums, in dem er
// rechnet (Gast-Baum oder Baum des Wächters), mit seiner Länge, und der Blatt-Ort dieses Geräts
function handFrachtVor(cwd, jetzt = Date.now()) {
    const buch = path.join(cwd, "artifacts", "werkbank", "abnahme-buch.jsonl");
    let buchVor = 0;
    try {
        buchVor = fs.statSync(buch).size;
    } catch {
        /* das Buch entsteht erst mit dem Griff */
    }
    return { cwd, buch, buchVor, blattOrt: blattOrtVon(cwd, jetzt), t0: jetzt };
}
// DORT, nach dem Griff: die Zeilen, die er unter dem Namen des Rufers ins Buch schrieb (Pfade absolut), die Blätter des Rufers im Blatt-Ort,
// die er schrieb (`<autor>-*`), und die Bilder und Belege, die seine Zeilen nennen — ohne `ohne` (das Bild, das als Datei der Antwort reist)
// → { abnahmen, dateien: [{ dort, name, rolle: blatt|beleg, b64 }], zuGross? }
function handFracht(vor, { autor, ohne = [] } = {}) {
    const abnahmen = [];
    try {
        const n = fs.statSync(vor.buch).size - vor.buchVor;
        if (n > 0) {
            const fd = fs.openSync(vor.buch, "r");
            const b = Buffer.alloc(n);
            fs.readSync(fd, b, 0, n, vor.buchVor);
            fs.closeSync(fd);
            for (const z of b.toString("utf8").split("\n"))
                try {
                    const o = JSON.parse(z);
                    if (o && o.autor === autor) abnahmen.push(o);
                } catch {
                    /* eine halbe Zeile eines anderen Schreibers */
                }
        }
    } catch {
        /* der Griff schrieb kein Buch */
    }
    for (const z of abnahmen) for (const k of ["bild", "abnahme", "rotBild"]) if (typeof z[k] === "string" && z[k]) z[k] = path.resolve(vor.cwd, z[k]);
    // (werkzeug1 A43) das Bild der Antwort reist samt Beleg in der Antwort des Raums (wort.cjs `bildBelegPfad`) — die Fracht trägt keins von beiden
    const B = require("./wort.cjs").bildBelegPfad;
    const weg = new Set((ohne || []).filter(Boolean).flatMap((p) => [p, B(p)]).filter(Boolean).map((p) => path.resolve(p).toLowerCase()));
    const dateien = [];
    const zuGross = [];
    let summe = 0;
    const nimm = (p, rolle) => {
        const k = path.resolve(p).toLowerCase();
        // ein Blatt reist immer (auch wenn es zugleich das Bild der Antwort ist): sein Ort hier ist der Blatt-Ort, nie die Ablage — ebenso
        // ein Bild des Paars (platz8 A159, Fund platz7 Akt 11649/11652: das Nachher war das Bild der Antwort, kam als `fern-omen-…` und
        // fehlte unter seinem Namen — Nachher je Probe beim Rufer 0 von 2)
        if ((rolle !== "blatt" && rolle !== "paar" && weg.has(k)) || dateien.some((d) => path.resolve(d.dort).toLowerCase() === k)) return;
        try {
            const b = fs.readFileSync(p);
            if (summe + b.length > HAND.frachtMax) return void zuGross.push(path.basename(p));
            summe += b.length;
            dateien.push({ dort: p, name: path.basename(p), rolle, b64: b.toString("base64") });
        } catch {
            /* die Zeile nennt eine Datei, die dort nicht liegt: sie reist nicht */
        }
    };
    try {
        for (const n of fs.readdirSync(vor.blattOrt)) {
            const p = path.join(vor.blattOrt, n);
            if (n.startsWith(`${autor}-`) && fs.statSync(p).isFile() && fs.statSync(p).mtimeMs >= vor.t0 - 1000) nimm(p, "blatt");
        }
    } catch {
        /* kein Blatt-Ort dort */
    }
    // (platz8 A159) DAS PAAR: Bilder, die der Griff unter dem Namen des Rufers in die Ablage schrieb (`probe -- bild`: `<autor>-probe-<t>-vorher.png`,
    // `-nachher.png`, bei ABNAHME ROT `-rot.png`), reisen unter IHREM Namen — der Pfad, den der Griff nennt, gilt am Rufer ebenso
    try {
        const ab = path.join(vor.cwd, "artifacts", "werkbank");
        for (const n of fs.readdirSync(ab)) {
            const p = path.join(ab, n);
            if (n.startsWith(`${autor}-`) && /\.png$/i.test(n) && fs.statSync(p).isFile() && fs.statSync(p).mtimeMs >= vor.t0 - 1000) nimm(p, "paar");
        }
    } catch {
        /* keine Ablage dort */
    }
    const ort = vor.blattOrt ? path.resolve(vor.blattOrt).toLowerCase() : null;
    for (const z of abnahmen) for (const k of ["bild", "abnahme", "rotBild"]) if (z[k]) nimm(z[k], ort && path.dirname(path.resolve(z[k])).toLowerCase() === ort ? "blatt" : "beleg"); // prettier-ignore
    return { abnahmen, dateien, ...(zuGross.length ? { zuGross } : {}) };
}
// HIER, an der Tür der Hand: die Fracht an ihren Ort — Blätter in den Blatt-Ort des Baums, Belege neben die Ablage (`fern-<gerät>-<name>`,
// wie wort.cjs `raumRuf`), jede Zeile ins Buch des Baums mit den Pfaden HIER (was nicht kam, steht null) und dem Gerät, an dem sie rechnete.
// `fern` die Datei der Antwort ({ dort, hier }) → { zeilen, blaetter, zeile }
function handFrachtAblegen({ baum, fracht, host, fern = null, jetzt = Date.now() }) {
    const ablage = path.join(baum, "artifacts", "werkbank");
    const ort = blattOrtVon(baum, jetzt);
    const norm = (p) => path.resolve(String(p)).toLowerCase();
    const karte = new Map();
    if (fern && fern.dort && fern.hier) {
        karte.set(norm(fern.dort), fern.hier);
        const B = require("./wort.cjs").bildBelegPfad;
        if (B(fern.dort) && B(fern.hier)) karte.set(norm(B(fern.dort)), fern.beleg === null ? null : B(fern.hier));
    }
    const blaetter = [];
    const paar = [];
    const verweigert = [];
    for (const d of (fracht && fracht.dateien) || []) {
        // DIE FRACHT SCHREIBT NUR DATEN (Koordinator, Tor 2): Dateien eines anderen Geräts landen nur als blanker Name mit einer Daten-Endung
        // (HAND.daten) im Blatt-Ort oder neben der Ablage — ein Pfad, ein `..` oder eine ausführbare Endung wird beim Namen verweigert
        const roh = String(d.name || "");
        const name = path.basename(roh.replace(/\\/g, "/"));
        if (!name || name !== roh || name.startsWith(".") || !/^[\w.-]+$/.test(name) || !HAND.daten.test(name) || typeof d.b64 !== "string") {
            verweigert.push(roh.slice(0, 80) || "(ohne Namen)");
            continue;
        }
        const hier = d.rolle === "blatt" && ort ? path.join(ort, name) : d.rolle === "paar" ? path.join(ablage, name) : path.join(ablage, `fern-${String(host).toLowerCase()}-${name}`); // prettier-ignore
        fs.mkdirSync(path.dirname(hier), { recursive: true });
        fs.writeFileSync(hier, Buffer.from(d.b64, "base64"));
        karte.set(norm(d.dort), hier);
        if (d.rolle === "blatt") blaetter.push(hier);
        if (d.rolle === "paar") paar.push(name);
    }
    const zeilen = ((fracht && fracht.abnahmen) || []).map((z) => {
        const o = { ...z, geraet: String(host), hand: true };
        for (const k of ["bild", "abnahme", "rotBild"]) if (typeof o[k] === "string" && o[k]) o[k] = karte.get(norm(o[k])) || null;
        return o;
    });
    if (zeilen.length) {
        fs.mkdirSync(ablage, { recursive: true });
        fs.appendFileSync(path.join(ablage, "abnahme-buch.jsonl"), zeilen.map((o) => JSON.stringify(o)).join("\n") + "\n");
    }
    const ohneBild = zeilen.filter((o) => o.bild === null).length;
    // (platz8 A159) DAS HALBE PAAR IST ROT: kam von einem Paar der Probe nur eine Hälfte, nennt die Antwort die fehlende beim Namen
    const haelfte = (n) => /^(.+-probe-\d+)-(vorher|nachher)(?:-rot)?\.png$/i.exec(n);
    const seiten = new Map();
    for (const n of [...paar, ...((fracht && fracht.zuGross) || [])]) { const m = haelfte(n); if (m) seiten.set(m[1], [...(seiten.get(m[1]) || []), paar.includes(n) ? m[2] : null]); } // prettier-ignore
    const paarRot = [...seiten].flatMap(([s, je]) => ["vorher", "nachher"].filter((x) => !je.includes(x)).map((x) => `${s}-${x}.png`));
    const teile = [paarRot.length ? `PAAR ROT: ${paarRot.join(", ")} fehlt hier` : "",zeilen.length ? `${zeilen.length} Abnahme-Zeile${zeilen.length === 1 ? "" : "n"} (${[...new Set(zeilen.map((o) => o.art))].join(" · ")}) ins Buch dieses Baums${ohneBild ? `, ${ohneBild} ohne Bild hier` : ""}` : "", blaetter.length ? `${blaetter.length} Blatt/Blätter in ${ort}` : "", paar.length ? `${paar.length} Bild${paar.length === 1 ? "" : "er"} des Paars in artifacts/werkbank (${paar.join(", ")})` : "", fracht && fracht.zuGross ? `zu groß für den Raum: ${fracht.zuGross.join(", ")}` : "", verweigert.length ? `VERWEIGERT (nur blanke Namen mit ${HAND.daten.source}): ${verweigert.join(", ")}` : ""].filter(Boolean); // prettier-ignore
    return { zeilen: zeilen.length, blaetter, paar, paarRot, verweigert, zeile: teile.length ? `FRACHT ${teile.join(" · ")}` : "" };
}

// (rein bis auf `steht`, werkzeug1 A43) DER ZEUGE DES BELEGS: ein Bild von `blick` oder `bild` kam hier ohne `<bild>.abnahme.json`
// daneben → die Zeile BELEG FEHLT in DERSELBEN Antwort des Griffs, nie erst bei `lande` (heute 0 von 2); mit Beleg oder ohne Bild still.
// Gray & Reuter 1993 (Transaction Processing): ein Ergebnis ohne seinen Beleg ist nicht übergeben.
function handBelegZeile({ griff, host, hier, steht = fs.existsSync }) {
    if (!["blick", "bild"].includes(griff) || typeof hier !== "string") return "";
    const b = require("./wort.cjs").bildBelegPfad(hier);
    if (!b || steht(b)) return "";
    return `BELEG FEHLT: ${path.basename(hier)} kam von ${host} ohne ${path.basename(b)} — der Griff ${griff} schrieb dort keine Abnahme, \`lande\` und die Mappe tragen dieses Bild nicht (Täter: ${griff === "blick" ? "scripts/lib/werkbank-blick-befehl.cjs" : "scripts/werkbank.cjs bildBeleg"} an ${host} oder wort.cjs rufAntwort)`; // prettier-ignore
}

// DER STAND IM FADEN (platz3 9.12., Schlange A22b; Journal 9.12. 23:0x: `schritt`, `mappe`, `lande` eines Machers mit Heim OMEN liefen als
// node an der Radeon, je ≈ 0,9 s Start und 80–170 MB): ein Griff des Stands (HAND.stand) rechnet in einem Faden (worker_threads) des
// stehenden Wächters — die werkbank.cjs SEINES Baums, sein argv, sein Name, die Sitzung seiner Shell (HAND.env), der Baum als cwd jedes
// Kinds (`handStandVorspann`); `process.exit` endet nur den Faden. Band: Node v20, Worker 6,8 ms und 4–8 MB gegen Prozess 32,4 ms und
// 31–36 MB (javascript.plainenglish.io 2025); Bazel-Commit 4cc7b77 (2017): kein lokaler Rückfall → Promise { code, aus, err, ms, pid }
// DER WARME FADEN (platz7 10.12., Schlange A21; PEP 690, Meyer/Bravo/Ravier 2022: Start −40 bis −70 %, wenn die Arbeit des Ladens vor
// dem Griff liegt statt in ihm): je Baum steht EIN Faden bereit, dessen Bootstrap gelaufen ist und der jede Datei, die der letzte Griff
// des Baums lud, schon übersetzt hält (`vm.compileFunction`) — AUSGEWERTET wird erst im Griff, mit dessen argv, env und Uhr; ein
// Gedächtnis, nie ein gehaltener Wert: sein Schlüssel ist der Stempel (mtime, Größe) jeder Datei, eine geänderte lädt frisch. Bis hier
// lud jeder Griff kalt: vor der Werkbank 84–143 ms, die Teile 180–400 ms (Glied Laden 0,31–0,58 s bei Griffen von 0,9–2,1 s)
const WARM = { faeden: new Map(), dateien: new Map(), code: new Map(), pfade: new Map(), max: 8, ruheMs: 15 * 60 * 1000, dateienMax: 600 };
const handUmgebung = (env, autor) => {
    // die Umgebung des Wächters ohne seine eigenen Namen der Werkbank (Tür, Übergabe, Hüter) — dazu, was die Shell des Rufers mitgab
    const basis = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^WERKBANK_/.test(k) && k !== "CLAUDE_CODE_SESSION_ID"));
    const mit = {};
    for (const k of HAND.env) if (env && typeof env[k] === "string" && env[k] && env[k].length <= 400) mit[k] = env[k];
    return { ...basis, ...mit, WERKBANK_AUTOR: autor, WERKBANK_HAND_FADEN: "1" };
};
// der Faden mit seinen Strömen: was er schreibt, sammelt `o`, bis ein Griff ihn nimmt (`nimm(t0)` → Promise wie `handStandFaden`)
function handFadenStarten(baum, datei, workerData, opt = {}) {
    const { Worker } = require("worker_threads");
    const w = new Worker(__filename, { workerData, stdout: true, stderr: true, ...opt });
    const o = { code: null, aus: "", err: "", ms: 0, pid: null };
    let ja = null, t0 = Date.now(), offen = 3, ende = null; // prettier-ignore
    const fertig = () => --offen === 0 && ja && ja({ ...o, ms: ende - t0 });
    w.stdout.setEncoding("utf8").on("data", (c) => (o.aus += c)).on("end", fertig);
    w.stderr.setEncoding("utf8").on("data", (c) => (o.err += c)).on("end", fertig);
    let bereit = null;
    const istBereit = new Promise((r) => (bereit = r));
    w.on("message", (m) => {
        if (m && m.pid) o.pid = m.pid;
        if (m && m.bereit) bereit(true);
        // die Dateien, die der Griff lud: der nächste warme Faden des Baums übersetzt sie vorab (höchstens WARM.dateienMax)
        if (m && Array.isArray(m.dateien)) WARM.dateien.set(baum, [...new Set([...(WARM.dateien.get(baum) || []), ...m.dateien])].slice(-WARM.dateienMax));
        if (m && Array.isArray(m.code)) WARM.code.set(baum, new Map([...(WARM.code.get(baum) || []), ...m.code]));
        if (m && Array.isArray(m.pfade)) WARM.pfade.set(baum, new Map([...(WARM.pfade.get(baum) || []), ...m.pfade].slice(-4 * WARM.dateienMax)));
    });
    w.on("error", (e) => ((o.err += `${(e && e.stack) || e}\n`), bereit(false)));
    w.on("exit", (code) => ((o.code = code), (ende = Date.now()), bereit(false), setTimeout(() => offen > 0 && ((offen = 0), ja && ja({ ...o, ms: ende - t0 })), 250).unref(), fertig())); // prettier-ignore
    const nimm = (t) => new Promise((r) => ((ja = r), (t0 = t), ende != null && offen <= 0 && r({ ...o, ms: ende - t0 })));
    return { w, o, istBereit, nimm };
}
// einen warmen Faden für den Baum stellen (nach jedem Griff, still im Hintergrund; der Wächter hält höchstens WARM.max, jeder ruht ≤ ruheMs)
function handWarmStellen(baum) {
    // (A22c) nur der Wächter hält warme Fäden: ein Griff-Faden, der selbst Griffe stellt (der Selbsttest), hielte sonst seine eigenen
    // warmen Fäden (`ruheMs` 900 s) und endete erst mit ihnen — Selbsttest über die Hand 888 s gegen 15 s lokal
    if (!require("worker_threads").isMainThread) return;
    const datei = path.join(baum, "scripts", "werkbank.cjs");
    if (WARM.faeden.has(baum) || !fs.existsSync(datei)) return;
    if (WARM.faeden.size >= WARM.max) {
        const [alt, f] = WARM.faeden.entries().next().value;
        WARM.faeden.delete(alt);
        f.w.terminate();
    }
    const f = handFadenStarten(baum, datei, { handWarm: { baum, datei, dateien: [datei, ...(WARM.dateien.get(baum) || [])], code: [...(WARM.code.get(baum) || [])], pfade: [...(WARM.pfade.get(baum) || [])] } });
    f.w.unref();
    f.ruhe = setTimeout(() => WARM.faeden.get(baum) === f && (WARM.faeden.delete(baum), f.w.terminate()), WARM.ruheMs).unref();
    f.istBereit.then((ok) => !ok && WARM.faeden.get(baum) === f && WARM.faeden.delete(baum));
    WARM.faeden.set(baum, f);
}
async function handStandFaden({ baum, argv, autor, env = {} }) {
    const datei = path.join(baum, "scripts", "werkbank.cjs");
    if (!fs.existsSync(datei)) throw new Error(`im Baum ${baum} steht keine scripts/werkbank.cjs`);
    const umgebung = handUmgebung(env, autor);
    const t0 = Date.now(); // auch die Null der Uhr im Faden (werkbank.cjs `rufNull`)
    const warm = WARM.faeden.get(baum);
    let f;
    if (warm && (await Promise.race([warm.istBereit, false]))) {
        WARM.faeden.delete(baum);
        clearTimeout(warm.ruhe);
        warm.w.ref();
        warm.w.postMessage({ griff: { argv, env: umgebung, t0 } });
        f = warm;
    } else f = handFadenStarten(baum, datei, { handStand: { baum, datei, t0 } }, { argv, env: umgebung });
    try {
        return { ...(await f.nimm(t0)), warm: f === warm };
    } finally {
        handWarmStellen(baum);
    }
}

// DER NERV DES STANDS (rein, O(1), an der Stelle, wo die Antwort des Fadens steht): ein Griff des Stands rechnete in einem ANDEREN Prozess
// als dem Wächter (oder sein Faden nannte keinen) — Schwelle 0 neue Prozesse je Griff (Bazel-Commit 4cc7b77, 2017: 0 lokale Rückfälle)
function handStandNerv({ griff, pid, hier }) {
    return pid === hier ? null : `NERV hand-stand: \`${griff}\` rechnete nicht im Wächter ${hier} (Prozess ${pid == null ? "ungenannt" : pid}) — Schwelle 0 neue Prozesse je Griff des Stands · Täter raum (scripts/lib/raum-halter.cjs handStandFaden)`; // prettier-ignore
}

// (rein) die Argumente eines Rufs an child_process mit dem Baum als cwd, wo der Rufer keinen nennt — die Gestalten der Node-API:
// (cmd), (cmd, opts), (cmd, args, opts), (cmd, cb), (cmd, args, cb); ein leerer Platz (undefined) an der Stelle der Optionen wird sie
function handMitCwd(n, a, baum) {
    const k = a.findIndex((x, i) => i > 0 && x && typeof x === "object" && !Array.isArray(x));
    if (k > 0) return a[k].cwd == null ? a.map((x, i) => (i === k ? { ...x, cwd: baum } : x)) : a;
    const pos = /^exec(Sync)?$/.test(n) || !Array.isArray(a[1]) ? 1 : 2;
    return a.length > pos && a[pos] == null ? a.map((x, i) => (i === pos ? { cwd: baum } : x)) : [...a.slice(0, pos), { cwd: baum }, ...a.slice(pos)]; // prettier-ignore
}

// der Vorspann im Faden: ein Faden hat kein eigenes cwd (`process.chdir` fehlt dort) — `process.cwd()` und jedes Kind nennen den Baum
function handStandVorspann(baum, cp = require("child_process"), proc = process) {
    const util = require("util");
    proc.cwd = () => baum;
    for (const n of ["spawn", "spawnSync", "exec", "execSync", "execFile", "execFileSync", "fork"]) {
        const alt = cp[n];
        if (typeof alt !== "function" || alt.handCwd) continue;
        const neu = function (...a) {
            return alt.apply(this, handMitCwd(n, a, baum));
        };
        if (alt[util.promisify.custom]) neu[util.promisify.custom] = (...a) => alt[util.promisify.custom](...handMitCwd(n, a, baum));
        neu.handCwd = true;
        cp[n] = neu;
    }
}

// DIE TÜR DER HAND (im stehenden Wächter, werkbank.cjs `buchWache`): POST /hand { argv, autor, baum } → { code, aus, err, ms, dortMs, host,
// datei (das Bild an DIESEM Gerät), texte, ohne }. `ruf(host, nutzlast, wer, ablage)` ist der Raum-Ruf `/befehl` (wort.cjs `raumRuf`),
// `heim(baum)` die Heim-Datei, `eigenes(baum)` die eigene Änderung des Baums (`handEigenes`). Hält ein anderer Prozess den Port (der Vorgänger im Wechsel des Wächters), lauscht
// sie nach HAND.wiederMs erneut; `zu()` schließt sie (wer geht, nimmt keinen Griff mehr)
// `eigen` ist der Baum des Wächters (`handBaumWahl`), `heime()` die Heime der Bäume des Klons
// DER GRIFF LÄUFT EINMAL (werkzeug1 11.12., Schlange A50; 11.12. abends rissen 8 Griffe mit ConnectionClosed an 3 Übergaben, und
// hand.ps1 sandte nach einem Riss nie zweimal): jeder Griff trägt eine Kennung, sein Lauf steht im Journal des Geräts (Beginn, Herz
// alle 5 s, Antwort) — dieselbe Kennung antwortet aus dem Gedächtnis, nie mit einem zweiten Lauf (Stripe 2024, Idempotent Requests:
// 24 h je Kennung; RFC 9110 9.2.2). Die neue Hand nach der Übergabe wartet auf den Lauf der alten, die bis 600 s leert.
const GRIFF = { dir: path.join(os.tmpdir(), "anazh-hand-journal"), herzMs: 5000, totMs: 20000, haltMs: 24 * 3600 * 1000, blickMs: 250, fernMs: 600000, zweimal: ["akt", "lies", "blick", "bild", "schau", "schirm", "lande"] }; // prettier-ignore
const griffDatei = (dir, id) => path.join(dir, `${id}.json`);
function griffLies(dir, id) {
    try {
        return JSON.parse(fs.readFileSync(griffDatei(dir, id), "utf8"));
    } catch {
        return null;
    }
}
function griffSchreib(dir, id, e) {
    fs.mkdirSync(dir, { recursive: true });
    const f = griffDatei(dir, id);
    const tmp = `${f}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(e));
    try {
        fs.renameSync(tmp, f);
    } catch {
        fs.writeFileSync(f, JSON.stringify(e)), fs.rmSync(tmp, { force: true }); // ein Leser hielt sie (Windows EPERM): dann direkt
    }
}
// die reine Wahl: was eine Kennung, die erneut kommt, bekommt — neu · antwort (aus dem Journal) · warte (der alte Lauf schlägt) · verloren
function griffWiederWahl({ eintrag, jetzt = Date.now(), lebt: pidLebt = lebt, griff = "", ich = process.pid }) {
    if (!eintrag) return { art: "neu" };
    if (eintrag.antwort) return { art: "antwort", eintrag, wieder: { alt: eintrag.pid, neu: ich, lueckeMs: Math.max(0, jetzt - eintrag.ende), laufMs: eintrag.ende - eintrag.um } }; // prettier-ignore
    const still = jetzt - (eintrag.herz || eintrag.um);
    const tot = !pidLebt(eintrag.pid);
    if (!tot && still < GRIFF.totMs) return { art: "warte" };
    const grund = `der Griff ${eintrag.id} (${eintrag.griff}) begann ${new Date(eintrag.um).toLocaleTimeString("de-CH")} im Prozess ${eintrag.pid}, ${tot ? "der starb" : `dessen Herz seit ${Math.round(still / 1000)} s schweigt`} — er lief NICHT ganz (keine Antwort im Journal ${griffDatei(GRIFF.dir, eintrag.id)})`; // prettier-ignore
    const wieder = { alt: eintrag.pid, neu: ich, lueckeMs: Math.max(0, jetzt - (eintrag.herz || eintrag.um)), laufMs: null };
    if (GRIFF.zweimal.includes(griff || eintrag.griff)) return { art: "neu", wieder, grund: `${grund}; ${griff || eintrag.griff} ist sicher zweimal und geht neu` }; // prettier-ignore
    // (platz2 A50) EIN FERNGRIFF GEHT MIT SEINER RAUM-KENNUNG NEU: der Lauf geschah dort, nie hier — derselbe Ruf trägt dieselbe Kennung
    // (`raumKennung`), der Wächter dort fährt ihn nie zweimal: er antwortet aus seinem Gedächtnis oder hängt den Rufer an den laufenden
    // (wort.cjs rufBedienen, RAUM_RUF.gedaechtnisMs 600 s; Envoy 2024 --drain-time-s 600 s). Älter als das Gedächtnis bleibt er verloren
    if (eintrag.fern && jetzt - eintrag.um < GRIFF.fernMs) return { art: "neu", wieder, fern: eintrag.fern, grund: `${grund}; er ging über den Raum an ${eintrag.fern} und geht mit derselben Raum-Kennung erneut — der Wächter dort antwortet aus seinem Gedächtnis oder fährt ihn, wenn er nie ankam` }; // prettier-ignore
    return { art: "verloren", grund: `${grund}; ${eintrag.fern ? `sein Ruf an ${eintrag.fern} ist älter als das Gedächtnis dort (${GRIFF.fernMs / 1000} s)` : "er lief hier im Faden"} — lies den Stand (\`git log -1 origin/welt\`, \`schritt\`), bevor du ihn neu rufst` }; // prettier-ignore
}
// (platz2 A50) die Raum-Kennung eines Ferngriffs aus der Kennung der Hand (rein): derselbe Griff trägt sie in jedem Prozess, der ihn
// fährt — `g` der Griff, `v` sein Vorher-Blick; ohne Kennung der Hand null (dann zieht raumRufEinmal eine zufällige)
const raumKennung = (id, teil) => (id ? `h${String(id).slice(0, 32)}${teil}` : null);
// DER NERV griffEinmalHaelt: wo ein Lauf beginnt, darf seine Kennung weder eine Antwort noch einen schlagenden Lauf tragen — O(1), ein
// Blick ins Journal, still bis zum Bruch (Schwelle: 1 Lauf je Kennung, Stripe 2024)
function griffEinmalHaelt({ eintrag, jetzt = Date.now(), lebt: pidLebt = lebt, ich = null }) {
    if (!eintrag) return null;
    if (eintrag.antwort) return `NERV griffEinmalHaelt: die Kennung ${eintrag.id} (${eintrag.griff}) trägt schon die Antwort von ${new Date(eintrag.ende).toLocaleTimeString("de-CH")} und lief doch ein zweites Mal — 1 Lauf → 2 · Täter werkzeug1 (scripts/lib/raum-halter.cjs griffWiederWahl)`; // prettier-ignore
    if (eintrag.lauf !== ich && pidLebt(eintrag.pid) && jetzt - (eintrag.herz || eintrag.um) < GRIFF.totMs) return `NERV griffEinmalHaelt: die Kennung ${eintrag.id} (${eintrag.griff}) schlägt noch im Prozess ${eintrag.pid} und begann doch ein zweites Mal — 1 Lauf → 2 · Täter werkzeug1 (scripts/lib/raum-halter.cjs griffWiederWahl)`; // prettier-ignore
    return null;
}

function handTuer({ port = HAND.port, ruf, heim = () => null, eigenes = (b) => handEigenes(handGitIn(b)), hier = os.hostname(), aufloesen = (g) => g, sag = () => {}, melde = null, eigen = path.resolve(__dirname, "..", ".."), heime = () => heimeDerBaeume(eigen), journal = GRIFF.dir }) { // prettier-ignore
    const http = require("http");
    const st = { port: null, rufe: 0, n: 0, nerv: null };
    let server = null, geschlossen = false; // prettier-ignore
    // jede Antwort eines Griffs mit Kennung steht zuerst im Journal — reißt die Verbindung, holt dieselbe Kennung sie dort
    const antworte = (res, code, o) => {
        if (res.griff) {
            clearInterval(res.griff.herz);
            const e = { ...res.griff.e, ende: Date.now(), antwort: true, code, o };
            res.griff = null;
            try {
                griffSchreib(journal, e.id, e);
            } catch (x) {
                sag(`die Hand: das Journal nahm die Antwort von ${e.id} nicht — ${x.message}`);
            }
        }
        if (res.destroyed || (res.socket && res.socket.destroyed)) return;
        res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(o));
    };
    const ausJournal = async (res, id, griff) => {
        for (;;) {
            const w = griffWiederWahl({ eintrag: griffLies(journal, id), griff });
            if (w.art !== "warte") return w;
            if (res.destroyed || (res.socket && res.socket.destroyed)) return null;
            await new Promise((ja) => setTimeout(ja, GRIFF.blickMs));
        }
    };
    const bediene = async (req, res) => {
        if (req.method !== "POST" || req.url !== "/hand") return antworte(res, 404, { fehler: "die Hand kennt nur POST /hand" });
        let roh = "";
        req.setEncoding("utf8"); // ein Zeichen an der Stückgrenze bleibt ganz (A134, werkbank-tausch-aus.cjs koerperText)
        for await (const c of req) if ((roh += c).length > HAND.koerperMax) return antworte(res, 413, { fehler: `die Hand: der Körper ist größer als ${HAND.koerperMax} B` }); // prettier-ignore
        let r = null;
        try {
            r = JSON.parse(roh);
        } catch {
            return antworte(res, 400, { fehler: "die Hand: der Körper ist kein JSON" });
        }
        const t0 = Date.now();
        const roh0 = r && typeof r.baum === "string" ? path.resolve(r.baum) : null;
        const griff0 = r && Array.isArray(r.argv) ? String(r.argv[0]) : "";
        const id = r && typeof r.id === "string" && /^[\w-]{8,64}$/.test(r.id) ? r.id : null;
        let wiederGrund = null, wieder = null; // prettier-ignore
        if (id) {
            const w = await ausJournal(res, id, griff0);
            if (!w) return;
            if (w.art === "antwort") return antworte(res, w.eintrag.code, { ...w.eintrag.o, wieder: w.wieder });
            if (w.art === "verloren") return antworte(res, 410, { fehler: `die Hand: ${w.grund}`, verloren: true });
            wiederGrund = w.grund || null;
            wieder = w.wieder || null;
            const lauf = `${process.pid}-${Math.random().toString(36).slice(2, 10)}`;
            const e = { id, griff: griff0, autor: r.autor || null, pid: process.pid, lauf, um: Date.now(), herz: Date.now() };
            const nerv = griffEinmalHaelt({ eintrag: wiederGrund ? null : griffLies(journal, id), ich: lauf });
            if (nerv) (st.nerv = { text: nerv, um: Date.now() }), sag(nerv);
            griffSchreib(journal, id, e);
            const herz = setInterval(() => {
                try {
                    griffSchreib(journal, id, { ...e, herz: Date.now() });
                } catch {}
            }, GRIFF.herzMs);
            herz.unref();
            res.griff = { e, herz };
        }
        const wahl = roh0 ? handBaumWahl({ baum: roh0, eigen, autor: r.autor, griff: griff0, heime: roh0.toLowerCase() === path.resolve(eigen).toLowerCase() ? heime() : [] }) : { baum: null }; // prettier-ignore
        if (wahl.fehler) return antworte(res, 400, { fehler: wahl.fehler });
        const baum = wahl.baum;
        const umgeleitet = wahl.umgeleitet ? `umgeleitet aus dem Heim des Wächters ${path.basename(eigen)} in den Baum des Rufers ${path.basename(baum)}` : null; // prettier-ignore
        const istDatei = (rel) => { try { return fs.statSync(path.join(baum, rel)).isFile(); } catch { return false; } }; // prettier-ignore
        const vorher = (x, autor, b) => { const M = require("./mappe.cjs"); return M.blickMitVorher(x, { autor, baum: b, seit: M.laufSeit(autor, null) }); }; // prettier-ignore
        const folgt = (n) => require("./brief.cjs").heimFolgtHand(n);
        const z = handZeile({ ...r, baum }, { heim: baum ? heim(baum) : null, hier, aufloesen, istDatei, vorher, folgt });
        if (z.umzug || z.wartet) sag(`die Hand: ${z.umzug || z.wartet}`);
        if (z.fehler) return antworte(res, 400, z);
        if (z.stand) {
            try {
                const o = await handStandFaden({ baum, argv: z.argv, autor: r.autor, env: r.env });
                const nerv = handStandNerv({ griff: z.argv[0], pid: o.pid, hier: process.pid });
                if (nerv) (st.nerv = { text: nerv, um: Date.now() }), sag(nerv);
                if (melde) melde({ ...st });
                return antworte(res, 200, { code: o.code, aus: o.aus, err: o.err, ms: Date.now() - t0, dortMs: o.ms, host: hier, gast: `im Faden des Wächters (Prozess ${process.pid}, ${o.pid === process.pid ? "kein neuer" : `NEUER ${o.pid}`})${umgeleitet ? ` · ${umgeleitet}` : ""}`, datei: null, texte: 0, ohne: [], ...(nerv ? { nerv } : {}) }); // prettier-ignore
            } catch (e) {
                return antworte(res, 502, { fehler: `die Hand: ${e.message}` });
            }
        }
        // (platz2 A50) ein Ferngriff trägt sein Ziel im Journal: stirbt dieser Prozess, geht derselbe Ruf mit derselben Raum-Kennung neu
        if (res.griff) griffSchreib(journal, id, Object.assign(res.griff.e, { fern: z.host }));
        // DIE HERMETISCHE HAND (`handEigenes`): ein Griff mit Beleg oder mit Dateien trägt Basis und Diff seines Baums, nie nur, was er nennt
        const eig = HAND.beleg.includes(z.argv[0]) || z.dateien.length ? eigenes(baum) : null;
        if (!eig && z.dateien.length) return antworte(res, 400, { fehler: `die Hand: der Baum ${baum} hat keine Basis an der Linie (${HAND.linie.join(" · ")}) — ohne Basis kein Gast-Baum; \`git fetch origin welt\` in deinem Baum` }); // prettier-ignore
        const texte = {};
        // (platz6, A21a; Koordinator 10.12.: die Hand trug keine Binärdateien — ein Bild des Zugs fiel in `ohne`, der Gast-Baum dort rechnete
        // ohne es) ein Binärer bis HAND.dateiMax reist als base64 im Feld `binaer`, wie `studio` ihn trägt (werkbank-studio-befehl.cjs
        // studioAenderung) und der Gast ihn schreibt (werkbank-reflex-start.cjs studioGastBaum); nur Übergroßes bleibt in `ohne`
        const binaer = {};
        const ohne = [];
        for (const rel of new Set([...z.dateien, ...(eig ? eig.dateien : [])])) {
            let b = null;
            try {
                b = fs.readFileSync(path.join(baum, rel));
            } catch {
                texte[rel] = null; // der Diff löscht sie: im Gast fällt sie (werkbank-reflex-start.cjs `studioGastBaum`)
                continue;
            }
            const t = b.toString("utf8");
            if (b.length > HAND.dateiMax) ohne.push(rel);
            else if (!Buffer.from(t, "utf8").equals(b)) binaer[rel] = b.toString("base64");
            else texte[rel] = t;
        }
        // trägt der Griff Dateien, rechnet er im Gast-Baum des Machers an der Basis seines Baums — darauf liegt sein ganzer Diff
        const reist = Object.keys(texte).length + Object.keys(binaer).length;
        const stand = reist ? eig.basis : null;
        const argv = stand ? [...z.argv, "--gast", path.basename(baum), "--stand", stand] : z.argv;
        const M = require("./mappe.cjs");
        const vs = baum ? M.vorherSelbst(z.argv, { autor: r.autor, baum, seit: M.laufSeit(r.autor, null) }) : { argv: null };
        const vorherZ = vs.argv ? await handVorherNehmen({ ruf, host: z.host, argv: vs.argv, autor: r.autor, baum, id: raumKennung(id, "v") }) : ""; // prettier-ignore
        if (vorherZ) sag(vorherZ);
        try {
            const o = await ruf(z.host, { argv, texte, binaer, ...(z.ziel ? { datei: z.ziel } : {}) }, { autor: r.autor, baum: path.basename(baum), id: raumKennung(id, "g") }, path.join(baum, "artifacts", "werkbank")); // prettier-ignore
            const b = o && o.befehl;
            if (!b) return antworte(res, 502, { fehler: `die Hand: ${z.host} führte ${z.argv[0]} nicht aus — ${String((o && (o.fehler || JSON.stringify(o))) || "keine Antwort").slice(0, 300)}` }); // prettier-ignore
            const ms = Date.now() - t0;
            // DER NERV an der Stelle, wo die Antwort steht: der Weg über dem Rechnen dort
            const nerv = [handNerv({ griff: z.argv[0], ms, dortMs: b.ms }), o.reiseNerv].filter(Boolean).join(" · ") || null; // (A60) wort.cjs reiseHaelt
            if (nerv) (st.nerv = { text: nerv, um: Date.now() }), sag(nerv);
            // die Fracht an ihren Ort (nach der Zahl des Wegs: das Ablegen ist Arbeit hier, nie Weg); ein Wächter dort ohne Fracht sagt es
            let fracht = "";
            try {
                fracht = b.fracht ? handFrachtAblegen({ baum, fracht: b.fracht, host: z.host, fern: o.fernDatei || null }).zeile : HAND.beleg.includes(z.argv[0]) ? `FRACHT ROT: der Wächter an ${z.host} gab keine Fracht zurück (älterer Code) — Abnahme und Blätter dieses Griffs liegen dort` : ""; // prettier-ignore
            } catch (e) {
                fracht = `FRACHT ROT: ${e.message}`;
            }
            const belegZ = handBelegZeile({ griff: z.argv[0], host: z.host, hier: o.fernDatei ? o.fernDatei.hier : null });
            if (belegZ) (fracht = [fracht, belegZ].filter(Boolean).join("\n")), sag(belegZ);
            if (vorherZ) fracht = [vorherZ, fracht].filter(Boolean).join("\n");
            if (melde) melde({ ...st });
            return antworte(res, 200, { code: b.code, aus: b.aus || "", err: b.err || "", ms, dortMs: b.ms, host: z.host, gast: [b.gast, umgeleitet, z.umzug, z.wartet].filter(Boolean).join(" · ") || null, datei: o.fernDatei ? o.fernDatei.hier : null, texte: reist, ohne, ...(fracht ? { fracht } : {}), ...(nerv ? { nerv } : {}), ...(wiederGrund ? { wiederGrund } : {}), ...(wieder ? { wieder } : {}) }); // prettier-ignore
        } catch (e) {
            return antworte(res, 502, { fehler: `die Hand: ${e.message}` });
        }
    };
    // (platz2 A50) DER GRIFF ZÄHLT AB DEM ANNEHMEN: vorher zählte er erst nach Journal, git-Diff und Vorher-Blick — fiel die Übergabe in
    // dieses Fenster, sah der Wächter 0 Griffe und ging (13.12. 04:29 probe … -- bild: ConnectionClosed nach 4 s). Envoy 2024 Hot Restart:
    // der alte Prozess beendet jede ANGENOMMENE Anfrage (--drain-time-s 600 s); hier zählt jeder Griff vom ersten Byte bis zur Antwort
    const gezaehlt = (q, a) => {
        st.rufe++;
        st.n++;
        if (melde) melde({ ...st });
        return bediene(q, a).finally(() => {
            st.rufe--;
            if (melde) melde({ ...st });
        });
    };
    const lausche = () => {
        if (geschlossen) return;
        // das Journal hält 24 h (Stripe 2024), danach fällt die Kennung
        try {
            for (const f of fs.readdirSync(journal)) if (Date.now() - fs.statSync(path.join(journal, f)).mtimeMs > GRIFF.haltMs) fs.rmSync(path.join(journal, f), { force: true }); // prettier-ignore
        } catch {}
        // wer geht, nimmt keinen Griff mehr — auch nicht auf einer offen gehaltenen Verbindung (keep-alive), beim Namen statt still
        const s = http.createServer((q, a) => (geschlossen ? Promise.resolve(antworte(a, 503, { fehler: "die Hand geht (der Wächter übergibt) — ruf in einigen Sekunden erneut" })) : gezaehlt(q, a)).catch((e) => antworte(a, 500, { fehler: `die Hand warf: ${e.message}` })));
        s.once("error", (e) => {
            if (e && e.code === "EADDRINUSE") return void setTimeout(lausche, HAND.wiederMs).unref();
            sag(`die Hand lauscht nicht an ${port} — ${e.message}`);
        });
        s.listen(port, "127.0.0.1", () => {
            if (geschlossen) return void s.close();
            server = s;
            st.port = s.address().port;
            if (melde) melde({ ...st });
            sag(`die Hand lauscht an 127.0.0.1:${st.port} (scripts/hand.ps1)`);
        });
    };
    lausche();
    return {
        stand: () => ({ ...st }),
        zu: () => {
            geschlossen = true;
            if (server) server.close();
        },
    };
}

// DER SELBSTTEST DES EINMAL-GRIFFS (werkzeug1, A50): die Wahl rein, der Nerv provoziert und still, die Brücke der Tür samt Mutante,
// und zwei Hände an EINEM Journal — die erste reißt mitten im Griff, dieselbe Kennung an der zweiten holt die Antwort, gerechnet 1-mal
async function griffSelbsttest() {
    const f = [];
    const TU = require("./tuer-uebergabe.cjs");
    const jetzt = 1e6, tot = () => false, an = () => true; // prettier-ignore
    const e = { id: "kennung01", griff: "tausch", pid: 4242, lauf: "a", um: jetzt - 9000, herz: jetzt - 1000 };
    if (griffWiederWahl({ eintrag: null }).art !== "neu") f.push("ohne Eintrag geht der Griff nicht neu");
    const wa = griffWiederWahl({ eintrag: { ...e, antwort: true, ende: jetzt - 300, code: 0, o: {} }, jetzt, ich: 77 });
    if (wa.art !== "antwort" || wa.wieder.alt !== 4242 || wa.wieder.neu !== 77 || wa.wieder.lueckeMs !== 300) f.push(`die Antwort aus dem Journal nennt alt/neu/Lücke nicht: ${JSON.stringify(wa.wieder)}`); // prettier-ignore
    if (griffWiederWahl({ eintrag: e, jetzt, lebt: an }).art !== "warte") f.push("ein schlagender Lauf wird nicht abgewartet");
    const wv = griffWiederWahl({ eintrag: e, jetzt, lebt: tot });
    if (wv.art !== "verloren" || !/NICHT ganz/.test(wv.grund)) f.push(`ein toter Lauf (tausch) endet nicht mit Grund: ${JSON.stringify(wv)}`);
    if (griffWiederWahl({ eintrag: { ...e, griff: "lande" }, jetzt, lebt: tot }).art !== "neu") f.push("ein toter lande geht nicht sicher neu");
    if (griffWiederWahl({ eintrag: e, jetzt: jetzt + GRIFF.totMs, lebt: an }).art !== "verloren") f.push("ein Herz, das 20 s schweigt, gilt als lebend"); // prettier-ignore
    // (platz2 A50) der Ferngriff überlebt den Tod seiner Hand: dieselbe Raum-Kennung geht neu, alt/neu/Lücke stehen in der Antwort
    const wf = griffWiederWahl({ eintrag: { ...e, fern: "OMEN" }, jetzt, lebt: tot, ich: 78 });
    if (wf.art !== "neu" || wf.fern !== "OMEN" || !wf.wieder || wf.wieder.alt !== 4242 || wf.wieder.neu !== 78 || wf.wieder.lueckeMs !== 1000) f.push(`ein toter Ferngriff geht nicht mit seiner Kennung neu: ${JSON.stringify(wf)}`); // prettier-ignore
    const wfa = griffWiederWahl({ eintrag: { ...e, fern: "OMEN", um: jetzt - GRIFF.fernMs - 1 }, jetzt, lebt: tot });
    if (wfa.art !== "verloren" || !/älter als das Gedächtnis/.test(wfa.grund)) f.push(`ein Ferngriff jenseits des Gedächtnisses dort geht neu: ${JSON.stringify(wfa)}`); // prettier-ignore
    if (!/lief hier im Faden/.test(wv.grund)) f.push(`der verlorene Griff im Faden nennt nicht, wo er lief: ${wv.grund}`);
    if (raumKennung("griffselbst01", "g") !== raumKennung("griffselbst01", "g") || raumKennung("griffselbst01", "g") === raumKennung("griffselbst01", "v") || raumKennung(null, "g") !== null || !/^[\w-]{6,48}$/.test(raumKennung("x".repeat(64), "g"))) f.push("die Raum-Kennung ist nicht stabil, nicht je Teil getrennt oder passt nicht in den Raum"); // prettier-ignore
    // der Nerv: provoziert feuert er, ohne Bruch schweigt er
    if (!griffEinmalHaelt({ eintrag: { ...e, antwort: true, ende: jetzt }, jetzt })) f.push("NERV griffEinmalHaelt schweigt über einer Antwort");
    if (!griffEinmalHaelt({ eintrag: e, jetzt, lebt: an, ich: "b" })) f.push("NERV griffEinmalHaelt schweigt über einem schlagenden Lauf");
    if (griffEinmalHaelt({ eintrag: null }) || griffEinmalHaelt({ eintrag: e, jetzt, lebt: tot, ich: "b" })) f.push("NERV griffEinmalHaelt feuert ohne Bruch");
    // die Tür: Brücke über die Übergabe, die Mutante ohne Nachfolger endet beim Namen
    const L = { pid: 1, wer: "x" };
    if (TU.tuerRissWahl({ code: "ECONNREFUSED", weg: "/tausch", laeuft: L }).art !== "bruecke") f.push("ECONNREFUSED während der Übergabe brückt nicht");
    if (TU.tuerRissWahl({ laut: "DIE TÜR ÜBERGIBT SICH an den Prozess 9 (Akt 3) — dein Akt 4 lief nicht", weg: "/tausch", laeuft: null }).art !== "bruecke") f.push("der laute Akt der Übergabe brückt nicht"); // prettier-ignore
    if (TU.tuerRissWahl({ code: "ECONNRESET", weg: "/lesen", laeuft: L }).art !== "bruecke") f.push("ein gerissener Lese-Weg brückt nicht");
    if (TU.tuerRissWahl({ code: "ECONNRESET", weg: "/tausch", laeuft: L }).art !== "ende") f.push("ein gerissener Akt geht zweimal");
    const mu = TU.tuerRissWahl({ code: "ECONNREFUSED", weg: "/tausch", laeuft: null });
    if (mu.art !== "ende" || !/ohne Nachfolger/.test(mu.grund || "")) f.push(`MUTANTE: die Tür stirbt ohne Nachfolger und der Ruf endet ohne Grund: ${JSON.stringify(mu)}`); // prettier-ignore
    // zwei Hände, ein Journal
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "griff-journal-"));
    const baum = fs.mkdtempSync(path.join(os.tmpdir(), "griff-baum-"));
    let gerechnet = 0, kennung = null, C = null, imFenster = null; // prettier-ignore
    const ruf = async (h, n, wer) => (gerechnet++, (kennung = wer && wer.id), await new Promise((ja) => setTimeout(ja, 400)), { befehl: { code: 0, aus: "GERECHNET", ms: 400 } });
    const mach = () => handTuer({ port: 0, ruf, journal: dir, hier: "RADEON", eigen: os.tmpdir(), heime: () => [], heim: () => ({ geraet: "TESTGERAET" }), eigenes: () => null }); // prettier-ignore
    const A = mach(), B = mach(); // prettier-ignore
    try {
        for (let n = 0; n < 40 && !(A.stand().port && B.stand().port); n++) await new Promise((ja) => setTimeout(ja, 25));
        const k = { argv: ["akt"], autor: "werkzeug1", baum, id: "griffselbst01" };
        const http = require("http");
        await new Promise((ja) => {
            const q = http.request({ host: "127.0.0.1", port: A.stand().port, path: "/hand", method: "POST" });
            q.on("error", () => ja());
            q.end(JSON.stringify(k));
            setTimeout(() => (q.destroy(), ja()), 100); // der Riss mitten im Griff
        });
        const post = (p, b) => fetch(`http://127.0.0.1:${p}/hand`, { method: "POST", body: JSON.stringify(b) }).then(async (r) => ({ status: r.status, o: await r.json() })); // prettier-ignore
        const t0 = Date.now();
        const r2 = await post(B.stand().port, k);
        griffSelbsttest.zahl = { lueckeMs: r2.o.wieder ? r2.o.wieder.lueckeMs : null, wartMs: Date.now() - t0, gerechnet };
        if (r2.status !== 200 || r2.o.aus !== "GERECHNET" || !r2.o.wieder || r2.o.wieder.alt !== process.pid) f.push(`dieselbe Kennung an der zweiten Hand holte die Antwort nicht: ${r2.status} ${JSON.stringify(r2.o).slice(0, 200)}`); // prettier-ignore
        if (gerechnet !== 1) f.push(`der Griff lief ${gerechnet}-mal statt 1-mal`);
        griffSchreib(dir, "griffselbst02", { id: "griffselbst02", griff: "tausch", pid: 999999, lauf: "x", um: Date.now() - 60000, herz: Date.now() - 60000 }); // prettier-ignore
        const r3 = await post(B.stand().port, { ...k, argv: ["tausch", "stamm/x.js"], id: "griffselbst02" });
        if (r3.status !== 410 || !/NICHT ganz/.test(r3.o.fehler || "")) f.push(`der verlorene Griff endet nicht mit Grund: ${r3.status} ${JSON.stringify(r3.o).slice(0, 200)}`); // prettier-ignore
        if (gerechnet !== 1) f.push(`der verlorene tausch lief neu (${gerechnet})`);
        // (platz2 A50) das Journal trägt das Ziel, der Raum die Kennung des Griffs; gezählt wird ab dem Annehmen, nie erst vor dem Ruf
        const j1 = griffLies(dir, "griffselbst01");
        if (!j1 || j1.fern !== "TESTGERAET" || kennung !== raumKennung("griffselbst01", "g")) f.push(`der Ferngriff trägt Ziel oder Raum-Kennung nicht: fern ${j1 && j1.fern}, Kennung ${kennung}`); // prettier-ignore
        C = handTuer({ port: 0, ruf, journal: dir, hier: "RADEON", eigen: os.tmpdir(), heime: () => [], heim: () => ((imFenster = C.stand().rufe), { geraet: "TESTGERAET" }), eigenes: () => null }); // prettier-ignore
        for (let n = 0; n < 40 && !C.stand().port; n++) await new Promise((ja) => setTimeout(ja, 25));
        await post(C.stand().port, { ...k, id: "griffselbst03" });
        if (!(imFenster >= 1)) f.push(`ein angenommener Griff zählt vor seinem Ruf ${imFenster} — eine Übergabe in diesem Fenster reißt ihn`);
        if (C.stand().rufe !== 0) f.push(`nach der Antwort zählt die Tür ${C.stand().rufe} Griffe`);
    } finally {
        A.zu(), B.zu(), C && C.zu(); // prettier-ignore
        fs.rmSync(dir, { recursive: true, force: true }), fs.rmSync(baum, { recursive: true, force: true }); // prettier-ignore
    }
    if (!f.length) console.log(`GRIFF-ZAHL: Riss mitten im Griff → dieselbe Kennung an der zweiten Hand: Antwort nach ${griffSelbsttest.zahl.wartMs} ms, Lücke ${griffSelbsttest.zahl.lueckeMs} ms, gerechnet ${griffSelbsttest.zahl.gerechnet}-mal · Fenster vor dem Ruf ${imFenster} Griff gezählt (vorher 0) · 23 Fälle`); // prettier-ignore
    return f;
}

// DIE TÜR IN IHREM FADEN (platz6 9.12., Lauf 2; gemessen 18:52 an der Radeon: `hand.ps1 akt` 2 933 ms, dort 384 ms — 1 267 ms lag der Ruf
// vor der Tür, 1 282 ms im Weg, der zweite Ruf gleich danach 473 ms: die Schleife des Wächters hielt, wo er Blick, Vorschau und Stand
// synchron rechnet, „voller Blick in 2514 ms“ im Log). Die Tür der Hand läuft in einem eigenen Faden (worker_threads) des Wächters: eigene
// Schleife, eigene Sockel, derselbe Prozess — was der Wächter synchron rechnet, hält sie nie. Fällt der Faden, steht er nach HAND.wiederMs
// neu. Band: Node.js Guide „Don't Block the Event Loop“ (je Worker eine eigene Schleife); encore.dev 2026: p99-Verzug der Schleife über
// einige 10 ms heißt, etwas Synchrones hält sie → `{ stand, zu }` wie `handTuer`
function handTuerFaden({ broker, port = HAND.port, sag = () => {} }) {
    const { Worker } = require("worker_threads");
    let st = { port: null, rufe: 0, n: 0, nerv: null, faden: 0 };
    let w = null, zu = false; // prettier-ignore
    const starte = () => {
        if (zu) return;
        st.faden++;
        w = new Worker(__filename, { workerData: { handFaden: { broker, port } } });
        w.on("message", (m) => {
            if (m && m.sag) sag(m.sag);
            if (m && m.stand) st = { ...m.stand, faden: st.faden, ...(zu && !m.zuGesehen && st.zuWarte ? { rufe: Math.max(1, m.stand.rufe), zuWarte: true } : {}) }; // prettier-ignore
        });
        w.on("error", (e) => sag(`die Hand fiel in ihrem Faden — ${e.message}`));
        w.on("exit", (code) => (zu ? (st = { ...st, rufe: 0, zuWarte: false }) : null) || (sag(`der Faden der Hand endete (${code}) — er steht in ${HAND.wiederMs} ms neu`), setTimeout(starte, HAND.wiederMs).unref())); // prettier-ignore
        w.unref();
    };
    starte();
    return {
        stand: () => ({ ...st }),
        // (platz9, A21a; LANDE ROT nach Erfolg: der Wächter ging mitten in `lande` und riss den Faden samt Griff — welt stand, main nicht,
        // die Hand sagte Ausgang 2) wer geht, schließt nur das Ohr; der Faden lebt, bis `stand().rufe` 0 ist (der Wächter wartet, `gehe`)
        // (platz2 A50) der Stand des Fadens reist als Nachricht: wer geht, zählt mindestens einen Griff, bis der Faden NACH dem Schließen
        // seinen Stand bestätigt (`zuGesehen`) — ein Griff, den der Faden schon annahm, dessen Zählung aber noch unterwegs war, reißt nie
        zu: () => {
            zu = true;
            if (w) (st = { ...st, rufe: Math.max(1, st.rufe), zuWarte: true }), w.postMessage({ zu: true });
        },
    };
}

// DER SELBSTTEST DER HAND (async, ≈ 1 s): die Zeile (rein) für jeden Fall, dann am echten Dienst — signaling-server.js an einem freien Port,
// ein Wächter `wache-TESTGERAET-…` mit einer Attrappe des Befehls, die Tür der Hand an einem freien Port, ein Ruf über HTTP wie
// `scripts/hand.ps1`: der Befehl kommt mit Gast-Baum und Text dort an, die Antwort samt Bild kommt zurück; Shell und Dienst reisen nie
async function handSelbsttest() {
    const f = [];
    const B = path.resolve(os.tmpdir(), "hand-baum");
    const z = (argv, o = {}) => handZeile({ argv, autor: "platz6", baum: B }, { heim: { geraet: "OMEN" }, hier: "RADEON", aufloesen: (g) => (g === "OMEN" ? "LAPTOP" : g), istDatei: (r) => r === "stamm/x.js", ...o }); // prettier-ignore
    const a = z(["tausch", "stamm/x.js", "--aus", "baum"]);
    if (a.fehler || a.host !== "LAPTOP" || JSON.stringify(a.dateien) !== '["stamm/x.js"]') f.push(`tausch: ${JSON.stringify(a)}`);
    const bl = z(["blick", "--gier", "30", "--datei", "x/b.jpg"]);
    if (bl.fehler || bl.ziel !== path.join(B, "x", "b.jpg") || bl.argv.includes("--datei") || bl.dateien.length) f.push(`blick --datei: ${JSON.stringify(bl)}`);
    if (z(["akt", "--geraet", "RADEON"]).fehler == null) f.push("ein Griff an dieses Gerät ging über die Hand");
    // (A45) das Vorher des Paars reist mit seinem Beleg (B16 an der OMEN: der Beleg fehlte im Gast-Baum)
    const wi = z(["blick", "--wie", "x/v.jpg"], { istDatei: (r) => r === "x/v.jpg" || r === "x/v.abnahme.json" });
    if (wi.fehler || wi.dateien.join("|") !== "x/v.jpg|x/v.abnahme.json") f.push(`blick --wie trug den Beleg des Vorher nicht: ${JSON.stringify(wi.dateien)}`); // prettier-ignore
    // (platz1 A45 Punkt 2) das Nachher nach E erbt das Vorher des Laufs als --wie, mit Bild und Beleg; eine eigene Pose nicht
    const vh = (x, autor, b) => require("./mappe.cjs").blickMitVorher(x, { autor, baum: b, seit: 1, lies: () => ({ bild: "x/v.jpg", um: 2 }) });
    const nv = z(["blick", "--port", "4851"], { istDatei: (r) => r === "x/v.jpg" || r === "x/v.abnahme.json", vorher: vh });
    if (nv.fehler || nv.argv.join(" ") !== "blick --port 4851 --wie x/v.jpg" || nv.dateien.join("|") !== "x/v.jpg|x/v.abnahme.json") f.push(`blick nach E erbte das Vorher nicht: ${JSON.stringify(nv)}`); // prettier-ignore
    if (z(["blick", "--uhr", "12"], { vorher: vh }).argv.includes("--wie")) f.push("blick mit eigener Uhr erbte das Vorher");
    // (A68) die Hand nimmt das Vorher selbst: ein Bild mit Abnahme → `<autor>.vorher.json` · ein Blick ohne Bild → VORHER ROT, nichts geschrieben
    {
        const tb = fs.mkdtempSync(path.join(require("os").tmpdir(), "hand-vorher-"));
        const hier = path.join(tb, "artifacts", "werkbank", "blick-1.jpg");
        fs.mkdirSync(path.dirname(hier), { recursive: true });
        fs.writeFileSync(hier, "x");
        fs.writeFileSync(require("./wort.cjs").bildBelegPfad(hier), "{}");
        const geschrieben = [];
        const nimm = (code, h) => handVorherNehmen({ ruf: async () => ({ befehl: { code, aus: "BLICK x" }, fernDatei: h ? { dort: h, hier: h } : null }), host: "H", argv: ["blick", "--einzeln"], autor: "pX", baum: tb, schreibe: (p, t) => geschrieben.push([p, JSON.parse(t)]), jetzt: () => 7 }); // prettier-ignore
        const gut = await nimm(0, hier);
        if (!/^VORHER genommen/.test(gut) || geschrieben.length !== 1 || geschrieben[0][1].bild !== "artifacts/werkbank/blick-1.jpg" || geschrieben[0][1].um !== 7) f.push(`handVorherNehmen: das Bild mit Abnahme wurde nicht das Vorher des Laufs: ${gut} ${JSON.stringify(geschrieben)}`); // prettier-ignore
        const rot = await nimm(2, null);
        if (!/^VORHER ROT/.test(rot) || geschrieben.length !== 1) f.push(`handVorherNehmen: ein Blick ohne Bild schrieb ein Vorher oder schwieg: ${rot}`);
        fs.rmSync(tb, { recursive: true, force: true });
    }
    // (A39) ein Baum mit Heim an der Meister-Radeon tauscht über die Hand an der OMEN, nie an der Meister-Welt
    const mr = z(["tausch", "stamm/x.js"], { heim: { geraet: "Radeon", port: 4496 } });
    if (mr.fehler || mr.host !== "LAPTOP") f.push(`tausch am Meister-Heim: ${JSON.stringify(mr).slice(0, 200)} (Soll an LAPTOP)`);
    // (A138) ein Heim, dessen Tür der Linie nicht folgt, fällt aus der Wahl: EINE Zeile nennt Grund und gewählte Tür; folgt keine, Fehler
    // beim Namen; --geraet bleibt die Wahl des Rufers. Mutante „tote Tür gewählt“: ohne `folgt` geht der Zug an die tote Tür
    {
        const tot = (n) => (n === "OMEN" ? { grund: "OMEN :4851 folgt der Linie nicht: ihre Welt lebt nicht", geraet: "GTX" } : null);
        const um = z(["probe", "stamm/x.js"], { folgt: tot, aufloesen: (g) => ({ OMEN: "LAPTOP", GTX: "DESKTOP" })[g] || g });
        if (um.fehler || um.host !== "DESKTOP" || !/^OMEN :4851 folgt der Linie nicht: .* — fällt aus der Wahl, gewählt GTX$/.test(um.umzug || "")) f.push(`die Hand nahm die tote Heim-Tür: ${JSON.stringify(um).slice(0, 240)}`); // prettier-ignore
        if (z(["probe", "stamm/x.js"]).host !== "LAPTOP") f.push("Mutante tote Tür gewählt: der Zug ohne Regel ging nicht an das Heim — der Test misst nichts");
        const keine = z(["probe", "stamm/x.js"], { folgt: (n) => ({ grund: `${n} folgt der Linie nicht`, geraet: null }) });
        if (!/folgt der Linie nicht — und keine andere Tür folgt/.test(keine.fehler || "")) f.push(`die Hand ging ohne folgende Tür: ${JSON.stringify(keine).slice(0, 200)}`); // prettier-ignore
        const ger = z(["probe", "stamm/x.js", "--geraet", "OMEN"], { folgt: tot });
        if (ger.host !== "LAPTOP" || ger.umzug) f.push("--geraet des Rufers wurde umgeleitet");
        const zr = z(["tausch", "stamm/x.js", "--zurueck"], { folgt: tot }); // (A134) der Rücktausch löst den Halt an seinem Heim
        if (zr.fehler || zr.host !== "LAPTOP" || zr.umzug) f.push(`der Rücktausch wurde vom haltenden Heim umgeleitet: ${JSON.stringify(zr).slice(0, 200)}`); // prettier-ignore
        // (A134) nur hinter der Linie, die Folge liest: der Griff geht an sein Heim und wartet dort, kein Fehler, kein Umzug
        const spaet = z(["tausch", "stamm/x.js"], { folgt: (n) => ({ grund: `${n} :4851 folgt der Linie nicht: Kopf 1b5e28d13a, 1 Köpfe hinter fe85748a0d`, wartet: true, geraet: null }) }); // prettier-ignore
        if (spaet.fehler || spaet.host !== "LAPTOP" || spaet.umzug || !/ — der Griff wartet in der Reihe der Tür/.test(spaet.wartet || "")) f.push(`die Hand wies den Griff ab, der nur auf die Folge wartet: ${JSON.stringify(spaet).slice(0, 240)}`); // prettier-ignore
    }
    for (const x of [["start", "--echt"], ["-e", "x"], [], "akt"]) if (!z(x).fehler) f.push(`die Hand nahm ${JSON.stringify(x)}`);
    // (A22b) ein Griff des Stands bleibt an diesem Gerät, reist nie und trägt keine Datei — auch ohne fernes Heim; (A22c) auch `studio`
    for (const x of [["lande", "-m", "x"], ["schritt", "K", "stamm/x.js"], ["studio", "garage", "sieh"]]) { const s = z(x); if (!s.stand || s.host !== "RADEON" || s.dateien.length || s.argv.join(" ") !== x.join(" ")) f.push(`der Stand-Griff ${x[0]} über die Hand: ${JSON.stringify(s)}`); } // prettier-ignore
    // (A22b, Rot zuerst) der Baum des Wächters: der Griff aus ihm rechnet im jüngsten Baum des Autors, `brief` bleibt, ohne Baum verweigert er
    const W = path.resolve(os.tmpdir(), "AnazhRealm-mp");
    const hm = [{ macher: "platz7", baum: path.resolve(os.tmpdir(), "alt"), um: 1 }, { macher: "platz7", baum: path.resolve(os.tmpdir(), "buendel"), um: 2 }, { macher: "platz7", baum: W, um: 3 }]; // prettier-ignore
    const bw = (griff, autor = "platz7", baum = W) => handBaumWahl({ baum, eigen: W.toUpperCase(), autor, griff, heime: hm });
    if (bw("referenz").baum !== path.resolve(os.tmpdir(), "buendel") || !bw("referenz").umgeleitet) f.push(`der Griff aus dem Baum des Wächters fiel nicht in den Baum des Rufers: ${JSON.stringify(bw("referenz"))}`); // prettier-ignore
    if (bw("brief").baum !== W || bw("brief").umgeleitet) f.push("brief aus dem Baum des Wächters wurde umgeleitet");
    if (!/ist das Heim des Wächters — `lande` schreibt nie dorthin.*Set-Location <dein Baum>; & scripts\/hand\.ps1 lande/.test(bw("lande", "platz9").fehler || "")) f.push(`ohne Baum des Autors: ${JSON.stringify(bw("lande", "platz9"))}`); // prettier-ignore
    if (bw("referenz", "platz7", B).baum !== B || bw("referenz", "platz7", B).umgeleitet) f.push("ein Griff aus dem eigenen Baum des Machers wurde umgeleitet");
    if (!z(["akt"], { heim: null }).fehler) f.push("ein Baum ohne Heim ging über die Hand");
    // DIE HAND IST DER EINE WEG (Lauf 3): der Griff der Welt eines fernen Machers über node verweigert und nennt die Hand ohne --port/--geraet;
    // ein Heim hier, ein Name ohne Ziffer (Koordinator, Folge), ein Griff des Stands (schritt, lande) und ein Selbsttest gehen durch
    const hp = handPflicht({ argv: ["blick", "--port", "4496", "--gier", "30", "--geraet", "omen"], autor: "platz6", fern: "OMEN" });
    if (!hp || !hp.includes("& scripts/hand.ps1 blick --gier 30`") || !hp.includes("an OMEN")) f.push(`handPflicht nannte die Hand nicht wörtlich: ${hp}`);
    if (!/hand\.ps1 tausch stamm\/x\.js --aus 'C:\\b aum'/.test(handPflicht({ argv: ["tausch", "stamm/x.js", "--aus", "C:\\b aum"], autor: "platz6", fern: "OMEN" }) || "")) f.push("handPflicht zitierte einen Pfad mit Leerzeichen nicht"); // prettier-ignore
    // (A22b) der Stand eines fernen Machers geht nie mehr über node — die Pflicht nennt die Hand wie für jeden Weltgriff; `studio` bleibt node
    for (const a of [["schritt", "K", "a b"], ["lande", "-m", "x"], ["mappe"], ["wort", "--an", "koordinator", "t"], ["studio", "garage", "sieh"]]) if (!(handPflicht({ argv: a, autor: "platz6", fern: "OMEN" }) || "").includes(`& scripts/hand.ps1 ${a[0]}`)) f.push(`handPflicht ließ den Stand-Griff ${a[0]} über node`); // prettier-ignore
    for (const [a, au, fe] of [[["akt"], "platz6", null], [["akt"], "koordinator", "OMEN"], [["studio", "--halter", "--tuer", "4477"], "platz6", "OMEN"], [["schritt", "K"], "platz6", null], [["akt", "--selbsttest"], "platz6", "OMEN"], [[], "platz6", "OMEN"]]) if (handPflicht({ argv: a, autor: au, fern: fe })) f.push(`handPflicht verweigerte ${JSON.stringify([a, au, fe])}`); // prettier-ignore
    // am Eingang: das Heim aus dem git-Verzeichnis eines Baums (ein Gerät, das nicht dieses ist), ohne Heim und für den Koordinator nie
    {
        const eb = fs.mkdtempSync(path.join(os.tmpdir(), "hand-eingang-"));
        try {
            fs.mkdirSync(path.join(eb, ".git"));
            const env = { WERKBANK_AUTOR: "platz6" };
            if (handPflichtAmEingang(eb, ["akt"], env)) f.push("handPflichtAmEingang verweigerte einen Baum ohne Heim");
            fs.writeFileSync(path.join(eb, ".git", "werkbank-heim.json"), JSON.stringify({ geraet: "TESTGERAET", port: 4851 }));
            if (!/hand\.ps1 akt`/.test(handPflichtAmEingang(eb, ["akt"], env) || "")) f.push("handPflichtAmEingang ließ den Griff eines fernen Machers durch");
            if (handPflichtAmEingang(eb, ["akt"], { WERKBANK_AUTOR: "koordinator" }) || handPflichtAmEingang(eb, ["akt"], { ...env, CI: "1" }) || handPflichtAmEingang(eb, ["schritt", "R"], { ...env, WERKBANK_HAND_FADEN: "1" })) f.push("handPflichtAmEingang verweigerte Koordinator, CI oder einen Griff im Faden der Hand"); // prettier-ignore
            if (!/hand\.ps1 schritt R`/.test(handPflichtAmEingang(eb, ["schritt", "R"], env) || "")) f.push("handPflichtAmEingang ließ einen Griff des Stands eines fernen Machers über node");
            // (A22b Lauf 2) der Start aus einem Baum ohne Heim (mp) mit `--baum` eines fernen Baums fällt wie jeder Stand-Griff; ohne --baum nie
            const mp = fs.mkdtempSync(path.join(os.tmpdir(), "hand-mp-"));
            fs.mkdirSync(path.join(mp, ".git"));
            if (!/hand\.ps1 brief raum --baum /.test(handPflichtAmEingang(mp, ["brief", "raum", "--baum", eb], env) || "")) f.push("handPflichtAmEingang ließ den Start eines Machers mit fernem Heim (brief --baum) über node");
            if (handPflichtAmEingang(mp, ["brief", "raum"], env)) f.push("handPflichtAmEingang verweigerte einen brief ohne --baum aus einem Baum ohne Heim");
            fs.rmSync(mp, { recursive: true, force: true });
            // (A22b Lauf 3) DER EINGANG ZÄHLT SICH SELBST: akt · schritt · brief --baum des fernen Machers stehen im Journal seines Baums (je
            // abgewiesen), Koordinator, CI und der Faden der Hand nie; lande liest 3, setzt die Marke, danach 0 und der Nerv still; ein
            // Griff, den die Pflicht durchlässt (der Halter des Studios), startete doch einen Prozess und zählt
            const L1 = prozesseLande(eb, "platz6", { marke: true });
            if (!L1 || L1.L.n !== 3 || L1.L.nein !== 3 || JSON.stringify(L1.L.griffe) !== '{"akt":1,"schritt":1,"brief":1}' || !/^NERV hand-prozess: platz6 startete in diesem Lauf 3 /.test(L1.nerv || "") || !PROZESSE_RUMPF.test(L1.zeile)) f.push(`das Journal der Prozesse zählt falsch: ${JSON.stringify(L1 && L1.L)} (Soll 3 · akt schritt brief · 3 abgewiesen, Nerv laut)`); // prettier-ignore
            const L2 = prozesseLande(eb, "platz6");
            if (!L2 || L2.L.n !== 0 || L2.nerv !== null || !/: 0 Werkbank-Prozesse an /.test(L2.zeile)) f.push(`nach der Marke der Landung zählt das Journal weiter: ${JSON.stringify(L2 && L2.L)} (Soll 0, Nerv still)`); // prettier-ignore
            if (!/hand\.ps1 studio garage sieh`/.test(handPflichtAmEingang(eb, ["studio", "garage", "sieh"], env) || "")) f.push("handPflichtAmEingang ließ studio eines fernen Machers über node (A22c)");
            handPflichtAmEingang(eb, ["studio", "--halter", "--tuer", "4477"], env);
            const L3 = prozesseDesLaufs(fs.readFileSync(path.join(eb, ".git", PROZESS_JOURNAL.datei), "utf8"));
            if (L3.n !== 2 || L3.griffe.studio !== 2 || L3.nein !== 1) f.push(`studio abgewiesen und sein Halter durchgelassen zählen nicht (Soll 2 · studio 2 · 1 abgewiesen): ${JSON.stringify(L3)}`); // prettier-ignore
            // (Koordinator 9.12., Tor 1: „ein Radeon-Platz, der als Gast `--geraet omen` ruft, geht unverändert durch“) — das Heim an DIESEM
            // Gerät lenkt nie, auch nicht mit dem Flag eines fremden Geräts; Mutante „das Flag lenkt“ (verweigert, weil --geraet fern ist) fällt hier
            fs.writeFileSync(path.join(eb, ".git", "werkbank-heim.json"), JSON.stringify({ geraet: require("./wort.cjs").geraetHier(), port: 4496 }));
            for (const a of [["akt", "--geraet", "omen"], ["blick", "--geraet", "TESTGERAET", "--port", "4851"], ["tausch", "stamm/x.js"]]) if (handPflichtAmEingang(eb, a, env)) f.push(`handPflichtAmEingang lenkte einen Platz mit Heim an diesem Gerät: ${a.join(" ")}`); // prettier-ignore
            if (prozesseDesLaufs(fs.readFileSync(path.join(eb, ".git", PROZESS_JOURNAL.datei), "utf8")).n !== 2 || prozesseLande(eb, "platz6") !== null) f.push("ein Platz mit Heim an diesem Gerät schreibt ins Journal der fernen Prozesse oder lande liest es"); // prettier-ignore
        } finally {
            fs.rmSync(eb, { recursive: true, force: true });
        }
    }
    if (handNerv({ griff: "akt", ms: 760, dortMs: 453 }) !== null || !/kostete 900 ms/.test(handNerv({ griff: "akt", ms: 1353, dortMs: 453 }) || "")) f.push("der Nerv der Hand feuert falsch (still bei 307 ms Weg, laut bei 900 ms)"); // prettier-ignore
    // der Doppelstrich, den PowerShell schluckte, steht vor dem inneren Akt wieder — nie vor einer Datei, nie ein zweites Mal
    const pr = z(["probe", "stamm/x.js", "bild", "1", "2"]);
    if (pr.argv.join(" ") !== "probe stamm/x.js -- bild 1 2" || JSON.stringify(pr.dateien) !== '["stamm/x.js"]') f.push(`probe ohne Doppelstrich: ${JSON.stringify(pr)}`); // prettier-ignore
    if (z(["probe", "stamm/x.js", "--", "bild"]).argv.join(" ") !== "probe stamm/x.js -- bild" || z(["tausch", "stamm/x.js"]).argv.includes("--")) f.push("der Doppelstrich kam doppelt oder an einen anderen Griff"); // prettier-ignore
    // DIE FRACHT (rein bis auf Dateien im Temp): dort die neuen Zeilen des Rufers, seine Blätter, die Belege seiner Zeilen — hier an ihrem Ort
    const fr = fs.mkdtempSync(path.join(os.tmpdir(), "hand-fracht-"));
    try {
        const T0 = Date.UTC(2026, 11, 9, 12);
        fs.mkdirSync(path.join(fr, "dort", "artifacts", "werkbank"), { recursive: true });
        fs.mkdirSync(path.join(fr, "dort", ".git"));
        fs.writeFileSync(path.join(fr, "dort", ".git", "config"), "[core]\n\tbare = false\n[werkbank]\n\tblaetter = " + path.join(fr, "blatt-{tag}").replace(/\\/g, "/") + "\n"); // prettier-ignore
        if (blattOrtVon(path.join(fr, "dort"), T0) !== path.resolve(fr, "blatt-0912")) f.push(`der Blatt-Ort aus der Konfiguration: ${blattOrtVon(path.join(fr, "dort"), T0)}`); // prettier-ignore
        const buch = path.join(fr, "dort", "artifacts", "werkbank", "abnahme-buch.jsonl");
        fs.writeFileSync(buch, JSON.stringify({ autor: "platz6", art: "tausch", alt: true }) + "\n");
        const vor = { ...handFrachtVor(path.join(fr, "dort"), T0), t0: Date.now() };
        const bp = path.join(fr, "dort", "artifacts", "werkbank", "bild-1.png");
        fs.writeFileSync(bp, "PNG"), fs.writeFileSync(bp.replace(/\.png$/, ".abnahme.json"), "{}"); // prettier-ignore
        fs.mkdirSync(vor.blattOrt, { recursive: true });
        fs.writeFileSync(path.join(vor.blattOrt, "platz6-fahrt-welt-uhr.png"), "STREIFEN"), fs.writeFileSync(path.join(vor.blattOrt, "platz9-x.png"), "fremd"); // prettier-ignore
        fs.appendFileSync(buch, [{ autor: "platz6", art: "probe", traegt: { "stamm/x.js": "a".repeat(40) }, bild: bp, abnahme: bp.replace(/\.png$/, ".abnahme.json") }, { autor: "platz9", art: "tausch" }].map((o) => JSON.stringify(o)).join("\n") + "\n"); // prettier-ignore
        const F = handFracht(vor, { autor: "platz6" });
        const namen = F.dateien.map((d) => `${d.rolle}:${d.name}`).sort().join(" ");
        if (F.abnahmen.length !== 1 || F.abnahmen[0].art !== "probe" || namen !== "beleg:bild-1.abnahme.json beleg:bild-1.png blatt:platz6-fahrt-welt-uhr.png") f.push(`die Fracht dort: ${F.abnahmen.length} Zeilen · ${namen}`); // prettier-ignore
        const hb = path.join(fr, "hier");
        fs.mkdirSync(path.join(hb, ".git"), { recursive: true });
        const A = handFrachtAblegen({ baum: hb, fracht: F, host: "LAPTOP", jetzt: T0 });
        const zb = JSON.parse(fs.readFileSync(path.join(hb, "artifacts", "werkbank", "abnahme-buch.jsonl"), "utf8").trim());
        const blattHier = path.join(hb, "artifacts", "meister-0912", "platz6-fahrt-welt-uhr.png");
        const lies = (p) => { try { return fs.readFileSync(p, "utf8"); } catch { return null; } }; // prettier-ignore
        if (A.zeilen !== 1 || zb.geraet !== "LAPTOP" || !zb.bild || lies(zb.bild) !== "PNG" || !zb.abnahme || !fs.existsSync(zb.abnahme) || lies(blattHier) !== "STREIFEN" || !/FRACHT 1 Abnahme-Zeile \(probe\)/.test(A.zeile)) f.push(`die Fracht hier: ${JSON.stringify({ A, zb })}`); // prettier-ignore
        // (platz8 A159) DAS PAAR von `probe -- bild`: vorher und nachher (auch `-rot.png`) des Rufers reisen unter ihrem Namen, ein fremdes nicht
        const ab = path.join(fr, "dort", "artifacts", "werkbank");
        for (const n of ["platz6-probe-1-vorher.png", "platz6-probe-1-nachher-rot.png", "platz9-probe-2-vorher.png"]) fs.writeFileSync(path.join(ab, n), n);
        // das Nachher ist zugleich das Bild der Antwort (`ohne`, wie die Probe es nennt) — es reist trotzdem unter seinem Namen (Fund platz7)
        const P = handFrachtAblegen({ baum: path.join(fr, "paar"), fracht: handFracht(vor, { autor: "platz6", ohne: [path.join(ab, "platz6-probe-1-nachher-rot.png")] }), host: "OMEN", jetzt: T0 }); // prettier-ignore
        const paarHier = ["platz6-probe-1-vorher.png", "platz6-probe-1-nachher-rot.png"].filter((n) => lies(path.join(fr, "paar", "artifacts", "werkbank", n)) === n);
        if (paarHier.length !== 2 || P.paar.length !== 2 || !/2 Bilder des Paars/.test(P.zeile) || P.paarRot.length) f.push(`das Paar kam nicht unter seinem Namen: ${paarHier.length} von 2 · ${P.zeile}`); // prettier-ignore
        // die halbe Fracht (die Mutante vor dem Fund: das Nachher fehlte) → PAAR ROT beim Namen der fehlenden Hälfte
        const halb = handFrachtAblegen({ baum: path.join(fr, "halb"), fracht: { dateien: [{ dort: "x", name: "platz6-probe-1-vorher.png", rolle: "paar", b64: "UA==" }] }, host: "OMEN", jetzt: T0 }); // prettier-ignore
        if (!/PAAR ROT: platz6-probe-1-nachher\.png fehlt hier/.test(halb.zeile)) f.push(`das halbe Paar schweigt: ${halb.zeile}`);
        console.log(`PAAR-ZAHL: Nachher je Probe beim Rufer unter seinem Namen ${paarHier.includes("platz6-probe-1-nachher-rot.png") ? 1 : 0} von 1 (vorher 0, das Bild der Antwort fiel aus der Fracht) · das halbe Paar ${halb.paarRot.length ? "ROT beim Namen" : "still"}`); // prettier-ignore
        // die Mutante: ohne Fracht steht nichts im Buch hier (der Stand vor Lauf 2) — der Selbsttest sieht den Unterschied
        if (handFrachtAblegen({ baum: path.join(fr, "leer"), fracht: null, host: "LAPTOP" }).zeilen !== 0) f.push("ohne Fracht entstand eine Zeile");
        // die Fracht eines fremden Geräts schreibt nur Daten: ein Pfad mit `..`, ein Skript, eine versteckte Datei werden beim Namen verweigert
        const boese = ["..\\..\\scripts\\x.cjs", "x.ps1", "../x.png", ".x.json", "x.cjs"];
        const V = handFrachtAblegen({ baum: path.join(fr, "boese"), fracht: { dateien: boese.map((name) => ({ dort: name, name, rolle: "blatt", b64: Buffer.from("X").toString("base64") })) }, host: "LAPTOP", jetzt: T0 }); // prettier-ignore
        const geschrieben = boese.filter((n) => [path.join(fr, "scripts", "x.cjs"), path.join(fr, "boese", "artifacts", "meister-0912", path.basename(n.replace(/\\/g, "/"))), path.join(fr, "boese", "artifacts", "werkbank", `fern-laptop-${path.basename(n.replace(/\\/g, "/"))}`)].some((p) => fs.existsSync(p))); // prettier-ignore
        if (V.verweigert.length !== boese.length || geschrieben.length || !/VERWEIGERT .*x\.ps1/.test(V.zeile)) f.push(`die Fracht schrieb Fremdes: verweigert ${V.verweigert.length} von ${boese.length}, geschrieben ${geschrieben.join(", ")} · ${V.zeile}`); // prettier-ignore
        // (werkzeug1 A43) EIN WEG: das Bild der Antwort reist samt Beleg im Raum — die Fracht trägt keins von beiden (vorher den Beleg doppelt)
        const ohneBild = handFracht({ ...vor, buchVor: 0 }, { autor: "platz6", ohne: [bp] }).dateien.filter((d) => d.rolle === "beleg").map((d) => d.name); // prettier-ignore
        if (ohneBild.length) f.push(`die Fracht trägt Bild oder Beleg der Antwort ein zweites Mal: ${ohneBild.join(", ")}`);
        // DER ZEUGE DES BELEGS: provoziert (Blick-jpg ohne Abnahme) → BELEG FEHLT; mit Abnahme, an einem anderen Griff, ohne Bild → still
        const bz = (griff, hier, da) => handBelegZeile({ griff, host: "OMEN", hier, steht: () => da });
        if (!/^BELEG FEHLT: fern-omen-blick-1\.jpg .*fern-omen-blick-1\.abnahme\.json/.test(bz("blick", "C:/w/fern-omen-blick-1.jpg", false))) f.push(`der Zeuge schweigt beim Blick ohne Beleg: ${bz("blick", "C:/w/fern-omen-blick-1.jpg", false)}`); // prettier-ignore
        if (bz("blick", "C:/w/b.jpg", true) || bz("akt", "C:/w/b.jpg", false) || bz("bild", null, false) || bz("bild", "C:/w/r.json", false)) f.push("der Zeuge des Belegs feuert ohne Bruch");
    } finally {
        fs.rmSync(fr, { recursive: true, force: true });
    }
    const BB = require("./wort.cjs").bildBelegPfad;
    if (BB("a/b.jpg") !== "a/b.abnahme.json" || BB("a/b.JPEG") !== "a/b.abnahme.json" || BB("a/b.png") !== "a/b.abnahme.json" || BB("a/b.json") !== null) f.push("bildBelegPfad: jpg und png tragen ihren Beleg nebenan, json keinen"); // prettier-ignore
    // (A24a) DIE EIGENE ÄNDERUNG (rein): die Basis an der Linie und jeder Pfad des Diffs gegen sie (auch mit Leerzeichen); ohne Linie null
    const gitFalsch = (linie) => (a) => (a[0] === "merge-base" ? (linie ? `${"e".repeat(40)}\n` : null) : a[0] === "diff" && a.includes("e".repeat(40)) ? "worlds/a b.js\0stamm/x.js\0" : null); // prettier-ignore
    const e1 = handEigenes(gitFalsch(true));
    if (!e1 || e1.basis !== "e".repeat(40) || e1.dateien.join("|") !== "worlds/a b.js|stamm/x.js") f.push(`handEigenes: ${JSON.stringify(e1)}`);
    if (handEigenes(gitFalsch(false)) !== null) f.push("handEigenes ohne Linie gab eine Basis");
    // am echten Dienst
    const WL = require("./wort.cjs");
    const frei = () => new Promise((ja) => { const s = net.createServer().listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => ja(p)); }); }); // prettier-ignore
    const port = await frei();
    process.env.ANAZH_SIGNALING_PORT = String(port);
    const sig = path.join(__dirname, "..", "..", "signaling-server.js");
    delete require.cache[require.resolve(sig)];
    const S = require(sig);
    const broker = `ws://127.0.0.1:${port}`;
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "hand-"));
    const baum = path.join(tmp, "AnazhRealm-test");
    fs.mkdirSync(path.join(baum, "stamm"), { recursive: true });
    fs.writeFileSync(path.join(baum, "stamm", "x.js"), "// Text des Machers\n");
    // (A68) der Lauf hat sein Vorher schon: die Fälle dieses Dienstes prüfen den Zug, den Vorher-Blick prüft der Fall „hand-vorher“
    fs.mkdirSync(path.join(baum, "artifacts", "werkbank"), { recursive: true });
    fs.writeFileSync(path.join(baum, "artifacts", "werkbank", "platz6.vorher.json"), JSON.stringify({ bild: "artifacts/werkbank/v.jpg", um: Date.now() })); // prettier-ignore
    fs.writeFileSync(path.join(baum, ".git"), `gitdir: ${path.join(tmp, "gd")}\n`);
    fs.mkdirSync(path.join(tmp, "gd"));
    fs.writeFileSync(path.join(tmp, "gd", "HEAD"), `${"c".repeat(40)}\n`);
    const bildDort = path.join(tmp, "dort.png");
    fs.writeFileSync(bildDort, Buffer.alloc(2048, 7));
    const gefahren = [];
    const w = new WebSocket(broker);
    const koerbe = new Map();
    let T = null;
    let Faden = null;
    try {
        await new Promise((ja) => w.addEventListener("open", () => (w.send(JSON.stringify({ type: "join", room: "werkstatt", peerId: "wache-TESTGERAET-1" })), setTimeout(ja, 50)))); // prettier-ignore
        w.addEventListener("message", (ev) => {
            const m = JSON.parse(String(ev.data));
            if (m.type !== "subworld-net") return;
            const s = JSON.parse(m.data);
            if (s.type !== "werk-ruf") return;
            const fracht = { abnahmen: [{ autor: "platz6", art: "tausch", traegt: { "stamm/x.js": "b".repeat(40) }, bild: bildDort }], dateien: [{ dort: path.join(tmp, "meister-0912", "platz6-reise-1-2.png"), name: "platz6-reise-1-2.png", rolle: "blatt", b64: Buffer.from("REISE").toString("base64") }] }; // prettier-ignore
            WL.rufBedienen(koerbe, s, m.peerId, async (weg, last, wer) => (gefahren.push({ weg, last, wer }), { befehl: { argv: last.argv, code: 0, ms: 5, aus: `BLICK OMEN :4851 ${bildDort} (2 KB)\n`, err: "", fracht }, datei: bildDort }), (d) => w.send(JSON.stringify({ type: "subworld-net", worldId: "werkstatt", an: m.peerId, data: JSON.stringify({ type: "werk-antwort", pv: 1, id: s.id, ...d }) }))); // prettier-ignore
        });
        const handPort = await frei();
        const waechter = path.join(tmp, "AnazhRealm-mp");
        let EIG = { basis: "c".repeat(40), dateien: [] }; // die eigene Änderung des Baums (`handEigenes`, hier ohne git)
        T = handTuer({ port: handPort, hier: "RADEON", eigen: waechter, heime: () => [{ macher: "platz6", baum, um: 1 }], heim: () => ({ geraet: "TESTGERAET" }), eigenes: (b) => (path.resolve(b) === path.resolve(baum) ? EIG : null), ruf: (host, nutzlast, wer, ablage) => WL.raumRuf({ broker, host, weg: WL.RAUM_RUF.befehl, nutzlast, autor: wer.autor, baum: wer.baum, ablage, id: wer.id }) }); // prettier-ignore
        for (let n = 0; n < 40 && !T.stand().port; n++) await new Promise((ja) => setTimeout(ja, 25));
        const post = (k) => fetch(`http://127.0.0.1:${handPort}/hand`, { method: "POST", body: JSON.stringify(k) }).then(async (r) => ({ status: r.status, o: await r.json() })); // prettier-ignore
        const t0 = Date.now();
        const r1 = await post({ argv: ["tausch", "stamm/x.js"], autor: "platz6", baum });
        handSelbsttest.zahl = { ms: Date.now() - t0 };
        const g = gefahren[0];
        if (r1.status !== 200 || r1.o.code !== 0) f.push(`der Tausch über die Hand: ${JSON.stringify(r1)}`);
        else if (!g || g.weg !== "/befehl" || g.last.texte["stamm/x.js"] !== "// Text des Machers\n" || g.last.argv.join(" ") !== `tausch stamm/x.js --gast AnazhRealm-test --stand ${"c".repeat(40)}` || g.wer.autor !== "platz6") f.push(`dort kam an: ${JSON.stringify(g)}`); // prettier-ignore
        else if (!r1.o.datei || !fs.existsSync(r1.o.datei) || fs.statSync(r1.o.datei).size !== 2048 || !r1.o.datei.startsWith(baum)) f.push(`das Bild kam nicht in den Baum: ${r1.o.datei}`); // prettier-ignore
        // die Fracht kam an: die Zeile im Buch des Baums mit dem Bild HIER, das Blatt im Blatt-Ort dieses Geräts
        const zeile = (() => { try { return JSON.parse(fs.readFileSync(path.join(baum, "artifacts", "werkbank", "abnahme-buch.jsonl"), "utf8").trim().split("\n")[0]); } catch { return null; } })(); // prettier-ignore
        const blattR = path.join(blattOrtVon(baum), "platz6-reise-1-2.png");
        if (!zeile || zeile.bild !== r1.o.datei || zeile.hand !== true || !fs.existsSync(blattR) || !/^FRACHT 1 Abnahme-Zeile \(tausch\)/.test(r1.o.fracht || "")) f.push(`die Fracht am echten Dienst: ${JSON.stringify({ zeile, fracht: r1.o.fracht, blatt: fs.existsSync(blattR) })}`); // prettier-ignore
        // DER FADEN: dieselbe Tür in ihrem eigenen Faden nimmt einen Griff an — der Wächter dahinter hält sie nie
        const fadenPort = await frei();
        Faden = handTuerFaden({ broker, port: fadenPort });
        for (let n = 0; n < 200 && !Faden.stand().port; n++) await new Promise((ja) => setTimeout(ja, 25));
        const rf = await fetch(`http://127.0.0.1:${fadenPort}/hand`, { method: "POST", body: JSON.stringify({ argv: ["akt", "--geraet", "TESTGERAET"], autor: "platz6", baum }) }).then(async (r) => ({ status: r.status, o: await r.json() })).catch((e) => ({ fehler: e.message })); // prettier-ignore
        if (rf.status !== 200 || rf.o.code !== 0 || gefahren[gefahren.length - 1].last.argv.join(" ") !== "akt") f.push(`die Tür im Faden: ${JSON.stringify(rf).slice(0, 300)}`); // prettier-ignore
        // (A24a) DIE HERMETISCHE HAND: der Blick nennt keine Datei und trägt doch den ganzen Diff des Baums (Werk, Skript, Löschung) an seiner
        // Basis — die Mutante „der rohe Blick“ (keine eigene Änderung, wie bis 10.12.) trägt nichts, und dieselbe Prüfung feuert
        fs.rmSync(path.join(baum, "artifacts", "werkbank", "platz6.vorher.json"), { force: true }); // (A68) der Blick ohne geerbtes --wie
        fs.mkdirSync(path.join(baum, "worlds", "w"), { recursive: true });
        fs.writeFileSync(path.join(baum, "worlds", "w", "w.js"), "// Werk\n");
        // (platz6, A21a) und ein Binärer des Zugs (die Referenz eines Studios, kein UTF-8) reist als base64 im Feld `binaer`, nie in `ohne`
        const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
        fs.writeFileSync(path.join(baum, "worlds", "w", "r.jpg"), jpg);
        const blickTraegt = (g) => (g && g.last.argv.join(" ") === `blick --gast AnazhRealm-test --stand ${"d".repeat(40)}` && g.last.texte["worlds/w/w.js"] === "// Werk\n" && g.last.texte["weg.js"] === null && g.last.texte["stamm/x.js"] === "// Text des Machers\n" && (g.last.binaer || {})["worlds/w/r.jpg"] === jpg.toString("base64") ? null : JSON.stringify(g && { argv: g.last.argv, texte: g.last.texte, binaer: g.last.binaer })); // prettier-ignore
        EIG = { basis: "d".repeat(40), dateien: ["worlds/w/w.js", "weg.js", "stamm/x.js", "worlds/w/r.jpg"] };
        const r2 = await post({ argv: ["blick", "--datei", "b.png"], autor: "platz6", baum });
        if (r2.status !== 200 || blickTraegt(gefahren[2]) || r2.o.texte !== 4 || r2.o.ohne.length || r2.o.datei !== path.join(baum, "b.png")) f.push(`der Blick über die Hand trägt den Diff seines Baums nicht: ${JSON.stringify(r2).slice(0, 300)} · dort ${blickTraegt(gefahren[2])}`); // prettier-ignore
        EIG = null;
        const r2m = await post({ argv: ["blick", "--datei", "b.png"], autor: "platz6", baum });
        if (r2m.status !== 200 || !blickTraegt(gefahren[3])) f.push(`die Mutante „der rohe Blick“ blieb still: ${JSON.stringify(r2m).slice(0, 200)}`); // prettier-ignore
        // ohne Basis an der Linie trägt kein Griff Dateien — beim Namen, nie ein Gast am rohen Kopf
        const r2b = await post({ argv: ["tausch", "stamm/x.js"], autor: "platz6", baum });
        if (r2b.status !== 400 || !/keine Basis an der Linie/.test(r2b.o.fehler || "") || gefahren.length !== 4) f.push(`ein Tausch ohne Basis reiste: ${JSON.stringify(r2b).slice(0, 200)}`); // prettier-ignore
        const r3 = await post({ argv: ["start", "--echt"], autor: "platz6", baum });
        if (r3.status !== 400 || gefahren.length !== 4) f.push(`ein Dienst reiste über die Hand: ${JSON.stringify(r3)}`);
        // (A22b) DER STAND IM FADEN: die Werkbank des Baums rechnet in diesem Prozess — argv, Name, Sitzung, cwd des Kinds, Ausgang; nichts reist
        fs.mkdirSync(path.join(baum, "scripts"), { recursive: true });
        fs.writeFileSync(path.join(baum, "scripts", "werkbank.cjs"), 'if (process.argv.includes("langsam")) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 600);\nconst k = require("child_process").execSync(process.platform === "win32" ? "cd" : "pwd", { encoding: "utf8" }).trim();\nconsole.log([...process.argv.slice(2), process.env.WERKBANK_AUTOR, process.env.CLAUDE_CODE_SESSION_ID, process.env.WERKBANK_PORT || "-", process.pid, process.cwd(), k].join("|"));\nconsole.error("rot");\nprocess.exitCode = 4;\n'); // prettier-ignore
        const vorPort = process.env.WERKBANK_PORT;
        process.env.WERKBANK_PORT = "4496"; // der Name des Wächters reist nie in den Faden
        const ts = Date.now();
        const rs = await post({ argv: ["schritt", "K", "a b"], autor: "platz6", baum, env: { CLAUDE_CODE_SESSION_ID: "sitzung-1", PATH: "nie" } });
        handSelbsttest.zahl.standMs = Date.now() - ts;
        if (vorPort === undefined) delete process.env.WERKBANK_PORT;
        else process.env.WERKBANK_PORT = vorPort;
        const soll = ["schritt", "K", "a b", "platz6", "sitzung-1", "-", String(process.pid), baum, baum].join("|");
        if (rs.status !== 200 || rs.o.code !== 4 || rs.o.aus.trim().toLowerCase() !== soll.toLowerCase() || rs.o.err.trim() !== "rot" || gefahren.length !== 4 || !/kein neuer/.test(rs.o.gast || "")) f.push(`der Stand im Faden: ${JSON.stringify(rs).slice(0, 400)} · Soll ${soll}`); // prettier-ignore
        // (A22b, Rot zuerst) derselbe Griff aus dem Baum des Wächters rechnet im Baum des Rufers (cwd = sein Baum), nie im Wächter-Baum
        const ru = await post({ argv: ["referenz", "bestelle", "x"], autor: "platz6", baum: waechter });
        if (ru.status !== 200 || !ru.o.aus.toLowerCase().includes(`|${baum.toLowerCase()}|`) || !/umgeleitet aus dem Heim des Wächters AnazhRealm-mp in den Baum des Rufers AnazhRealm-test/.test(ru.o.gast || "")) f.push(`der Griff aus dem Baum des Wächters: ${JSON.stringify(ru).slice(0, 400)}`); // prettier-ignore
        const rn = await post({ argv: ["referenz", "bestelle", "x"], autor: "platz9", baum: waechter });
        if (rn.status !== 400 || !/ist das Heim des Wächters/.test(rn.o.fehler || "")) f.push(`ohne Baum des Autors nahm die Tür den Griff aus dem Baum des Wächters: ${JSON.stringify(rn).slice(0, 300)}`); // prettier-ignore
        // die ECHTE Werkbank dieses Baums lädt und rechnet im Faden (ein Griff ohne Wirkung: der falsche Buchstabe endet vor jedem Schreiben)
        const te = Date.now();
        const re = await post({ argv: ["schritt", "Q"], autor: "hand-probe", baum: path.resolve(__dirname, "..", "..") });
        handSelbsttest.zahl.echtMs = Date.now() - te;
        if (re.status !== 200 || re.o.code !== 1 || !/„Q“ ist kein Buchstabe/.test(`${re.o.aus}${re.o.err}`) || !/kein neuer/.test(re.o.gast || "")) f.push(`die echte Werkbank im Faden: ${JSON.stringify(re).slice(0, 300)}`); // prettier-ignore
        else console.log(`HAND-ZAHL: \`schritt Q\` der echten Werkbank im Faden ${handSelbsttest.zahl.echtMs} ms ohne neuen Prozess · der Stand-Griff der Attrappe ${handSelbsttest.zahl.standMs} ms`); // prettier-ignore
        // (platz9, A21a) WER GEHT, LÄSST DEN LAUFENDEN GRIFF ZU ENDE: der Faden schließt mitten in einem Griff (600 ms) — die Antwort kommt
        // ganz (Ausgang 4, nie die gerissene Verbindung), `stand().rufe` zählt ihn, bis er endet, und ein neuer Griff findet kein Ohr mehr.
        // Mutante wie bis 11.12. (`zu` = terminate): die Antwort reißt, hand.ps1 sagte Ausgang 2, main blieb stehen
        const rl = fetch(`http://127.0.0.1:${fadenPort}/hand`, { method: "POST", body: JSON.stringify({ argv: ["schritt", "K", "langsam"], autor: "platz6", baum }) }).then(async (r) => ({ status: r.status, o: await r.json() })).catch((e) => ({ fehler: e.message })); // prettier-ignore
        for (let n = 0; n < 80 && !Faden.stand().rufe; n++) await new Promise((ja) => setTimeout(ja, 25));
        const rufeLauf = Faden.stand().rufe;
        Faden.zu();
        const rlo = await rl;
        for (let n = 0; n < 80 && Faden.stand().rufe; n++) await new Promise((ja) => setTimeout(ja, 25));
        const nachZu = await fetch(`http://127.0.0.1:${fadenPort}/hand`, { method: "POST", body: "{}" }).then((r) => (r.status === 503 ? "zu" : "offen")).catch(() => "zu");
        if (rufeLauf !== 1 || rlo.status !== 200 || rlo.o.code !== 4 || !/langsam/.test(rlo.o.aus || "") || Faden.stand().rufe !== 0 || nachZu !== "zu") f.push(`der gehende Faden riss den laufenden Griff: ${JSON.stringify({ rufeLauf, rufe: Faden.stand().rufe, nachZu, status: rlo.status, code: rlo.o && rlo.o.code, fehler: rlo.fehler })}`); // prettier-ignore
        if (handStandNerv({ griff: "schritt", pid: 7, hier: 7 }) !== null || !/NERV hand-stand/.test(handStandNerv({ griff: "schritt", pid: 8, hier: 7 }) || "") || !handStandNerv({ griff: "lande", pid: null, hier: 7 })) f.push("der Nerv des Stands feuert falsch (still im Wächter, laut bei fremdem oder ungenanntem Prozess)"); // prettier-ignore
        const a1 = handMitCwd("execFile", ["git", ["status"], () => {}], "B");
        const a2 = handMitCwd("exec", ["dir", undefined, () => {}], "B");
        const a3 = handMitCwd("spawnSync", ["git", ["log"], { cwd: "C" }], "B");
        if (a1[2].cwd !== "B" || typeof a1[3] !== "function" || a2[1].cwd !== "B" || a2.length !== 3 || a3[2].cwd !== "C") f.push(`handMitCwd: ${JSON.stringify([a1, a2, a3])}`); // prettier-ignore
        if (T.stand().nerv) f.push(`der Nerv der Hand feuerte ohne Bruch: ${T.stand().nerv.text}`);
    } catch (e) {
        f.push(`die Hand am echten Dienst warf: ${e.message}`);
    } finally {
        if (T) T.zu();
        if (Faden) Faden.zu();
        // (A22c) die warmen Fäden, die die Probe-Griffe stellten, enden mit der Probe — sonst ruhte der Lauf ihre `ruheMs` (900 s) mit
        for (const x of WARM.faeden.values()) (clearTimeout(x.ruhe), x.w.terminate());
        WARM.faeden.clear();
        try {
            w.close();
        } catch {}
        S.server.close();
        if (S.server.closeAllConnections) S.server.closeAllConnections();
        fs.rmSync(tmp, { recursive: true, force: true });
    }
    return f;
}

// ═══ DER RAM DES GERÄTS BEIM NAMEN (platz3 9.12., Schlange A22 Lauf 5; Schöpfer 9.12. 17:4x: „Die macher die über die omen laufen
// dürfen hier kaum last erzeugen“) ═══ Die Zeile A22 nahm an, die 2 GB freien RAM der Radeon seien die Last der Macher. Gemessen 9.12.
// 22:12 an der Radeon (31,9 GB, sieben Tage seit dem Start): frei 2,2 GB; node 0,69 · git 0,07 · bash 0,03 GB zusammen; der Kern-Pool
// 29,4 GB zugesagt (FMfn 9,2 · File 5,1 · Toke 2,1 · IoFE 1,4 GB — 13,5 Mio. Datei-Objekte bei 207 000 offenen Handles): ein Treiber
// gibt Kern-Objekte nie frei, und kein Verlegen eines Machers gibt sie zurück. Das Gesetz: der RAM eines Geräts ist EINE Zuordnung —
// Kern-Pool je Tag (wie PoolMon), Prozesse je Rolle (Agenten · Welt · Dienste · Rufe der Macher · übrige), der Rest ohne Namen steht
// als Zahl —, gerechnet, wo einer über Macher entscheidet, nie im Takt. Band: Microsoft Q&A 2024 (Frage 2006884, 16-GB-Rechner im
// sauberen Start: Paged 240 MB + Nonpaged 347 MB = 3,7 % des RAM); die Schwelle des Nervs ist das Vierfache (15 %)
// DAS WACHSTUM (platz3 9.12. 23:1x, A22 Lauf 6, an der Radeon 6 min nach dem Neustart): der Stand allein meldet ein Leck erst nach
// Tagen (am 9.12. 29,4 GB nach sieben). PoolMon (Microsoft Learn 2024: ein Leck ist ein Tag, der unter gleicher Last STETIG wächst) liest
// die Rate — das Bild trägt sie aus dem GEDÄCHTNIS der ersten Lesung je Start (Schlüssel: die Startzeit; wegwerfbar, nie falsch) und
// rechnet hoch, wann die Schwelle fällt; binnen `horizontH` feuert der Nerv. Vorversuch derselben Stunde: 500 neue Dateien lesen →
// FMfn +1 517 · File +334 · MmSt +332 (≈ `jeDatei` 3,6 KB Kern-Pool je NEU berührter Datei), dieselbe Datei 500 × → 0 — der Pool
// wächst je neu berührter Datei, nie je Griff (Microsoft Learn „Managing File Names“: ein Name bleibt im Cache, bis jede Referenz frei ist)
const RAM = Object.freeze({ sauber: 0.037, schwelle: 0.15, jungS: 600, top: 4, tagMin: 16 << 20, leseMs: 8000, horizontH: 24, rateMinH: 0.5, ruhigH: 1, jeDatei: 3.6 * 1024, gpuMs: 500, gpuTop: 3, bildMs: 50, trisMax: 1e6, wacheMs: 60e3 }); // prettier-ignore
// (rein) die Rolle eines Prozesses aus Name, Alter in s (`s` null: geschützt, kein Alter lesbar) und — bei node — seiner Befehlszeile `c`:
// die Dienste des Geräts (Welt-Start, Wächter, Folge, Signal, Ablage, Halter, das Ohr des Koordinators) starten mit jeder Landung neu und
// wären nach dem Alter allein „Rufe“ (gemessen 22:4x: der Wächter 270 MB, 4 min alt, zählte als Ruf eines Machers)
const RAM_DIENST = /werkbank\.cjs"?\s+(start|buch|folge|wort\s+--warte)\b|signaling-server|save-server|raum-halter/i;
function ramRolle(p) {
    const n = String((p && p.n) || "").toLowerCase();
    const jung = p && Number.isFinite(p.s) && p.s < RAM.jungS;
    if (n === "claude") return "agenten";
    if (n === "chrome") return "welt";
    if (n === "node") return p.c && RAM_DIENST.test(p.c) ? "dienste" : p.c || jung ? "rufe" : "dienste";
    if (n === "powershell" || n === "pwsh") return jung ? "rufe" : "agenten";
    if (/^(git|git-remote-https|bash|sh|cmd|conhost|prettier|eslint)$/.test(n)) return jung ? "rufe" : "uebrige";
    return "uebrige";
}
// (rein) `gesamt` · `frei` (verfügbar) in B · `pool` { tag: [paged, nonpaged] } (Tags ab RAM.tagMin) · `summe` [paged, nonpaged] aller Tags ·
// `pagedFest` (Pool Paged Resident Bytes) · `prozesse` [{ n, ws, s }] → { belegt, kern { zugesagt, fest, anteil, top }, rollen, ohneName,
// zugeordnet, nerv }
// `start` { t, zugesagt, pool { tag: [p, n] } } die erste Lesung seit dem Start des Geräts (Gedächtnis), `jetzt` ms → dazu `wachstum`
function ramBild({ gesamt, frei, pool = {}, summe = null, pagedFest = null, gpuGeteilt = null, gpuLast = null, prozesse = [], start = null, jetzt = null } = {}) { // prettier-ignore
    if (!(gesamt > 0) || !Number.isFinite(frei)) return { fehler: "ram: ohne Gesamt und Frei kein Bild" };
    const [paged, nonpaged] = Array.isArray(summe) ? summe : Object.values(pool).reduce((a, [p, n]) => [a[0] + p, a[1] + n], [0, 0]);
    const fest = nonpaged + (Number.isFinite(pagedFest) ? pagedFest : 0);
    const top = Object.entries(pool).map(([t, [p, n]]) => [t.trim() || "?", p + n]).sort((a, b) => b[1] - a[1]).slice(0, RAM.top);
    const rollen = { agenten: 0, welt: 0, dienste: 0, rufe: 0, uebrige: 0 };
    const anzahl = { agenten: 0, welt: 0, dienste: 0, rufe: 0, uebrige: 0 };
    for (const p of prozesse) if (p && Number.isFinite(p.ws)) (rollen[ramRolle(p)] += p.ws), anzahl[ramRolle(p)]++;
    const belegt = gesamt - frei;
    const prozSumme = Object.values(rollen).reduce((a, b) => a + b, 0);
    // der geteilte Speicher der GPU (Treiber-gesperrte Seiten im RAM, in keinem Arbeitssatz) — fehlt die Zahl, steht er unter „ohne Namen“
    const gpu = Number.isFinite(gpuGeteilt) ? gpuGeteilt : 0;
    const ohneName = Math.max(0, belegt - fest - prozSumme - gpu);
    const b = { gesamt, frei, belegt, kern: { paged, nonpaged, zugesagt: paged + nonpaged, fest, anteil: (paged + nonpaged) / gesamt, top }, rollen, anzahl, gpu: Number.isFinite(gpuGeteilt) ? gpuGeteilt : null, ohneName, zugeordnet: belegt > 0 ? Math.min(1, (fest + prozSumme + gpu) / belegt) : 1 }; // prettier-ignore
    b.wachstum = ramWachstum(b, pool, start, jetzt);
    b.gpuLast = gpuLastBild(gpuLast, prozesse);
    // DER NERV an der Stelle, wo das Bild den Kern-Pool setzt
    b.nerv = ramNerv(b);
    return b;
}
// (rein) das Wachstum des Kern-Pools seit der ersten Lesung nach dem Start: B je Stunde, der Tag, der am meisten wuchs, neu berührte
// Dateien je Stunde (÷ RAM.jeDatei) und die Stunden, bis die Schwelle fällt (0: sie steht schon) — null, solange keine RAM.rateMinH vergingen
function ramWachstum(b, pool, start, jetzt) {
    if (!start || !Number.isFinite(start.t) || !Number.isFinite(start.zugesagt) || !Number.isFinite(jetzt)) return null;
    const h = (jetzt - start.t) / 3.6e6;
    if (!(h >= RAM.rateMinH)) return null;
    const proH = (b.kern.zugesagt - start.zugesagt) / h;
    const sp = start.pool || {};
    const tags = Object.keys(pool || {}).map((t) => [t.trim() || "?", ((pool[t][0] + pool[t][1]) - ((sp[t] || [0, 0])[0] + (sp[t] || [0, 0])[1])) / h]).sort((x, y) => y[1] - x[1]); // prettier-ignore
    const rest = RAM.schwelle * b.gesamt - b.kern.zugesagt;
    return { seitH: h, proH, tag: tags[0] || null, dateienProH: proH > 0 ? proH / RAM.jeDatei : 0, bisSchwelleH: rest <= 0 ? 0 : proH > 0 ? rest / proH : Infinity }; // prettier-ignore
}
// DER NERV DES RAMS (rein, auf der Zahl, die das Bild ohnehin trägt): der Kern-Pool trägt höchstens RAM.schwelle des RAM — darüber hält ein
// Treiber Kern-Objekte, die nur ein Neustart des Geräts freigibt (eine Handlung am Betriebssystem: das Wort des Schöpfers, nie ein Macher)
// — und VORHER, wenn das Wachstum seit dem Start die Schwelle binnen RAM.horizontH hochrechnet (der Tag, der wächst, und die neu berührten
// Dateien je Stunde beim Namen: wer an diesem Gerät neue Dateien anfasst — Bäume, Ablagen, Caches —, füllt den Pool)
function ramNerv(b) {
    if (!b || !b.kern) return null;
    const gb = (x) => (x / 2 ** 30).toFixed(1).replace(".", ",");
    const w = b.wachstum;
    if (!(b.kern.anteil > RAM.schwelle) && w && w.bisSchwelleH <= RAM.horizontH) return `NERV ram: der Kern-Pool wächst seit dem Start ${(w.proH / 2 ** 20).toFixed(0)} MB/h (${w.tag ? `am meisten ${w.tag[0]} ${(w.tag[1] / 2 ** 20).toFixed(0)} MB/h · ` : ""}≈ ${Math.round(w.dateienProH).toLocaleString("de-DE")} neu berührte Dateien je Stunde zu ${(RAM.jeDatei / 1024).toFixed(1).replace(".", ",")} KB) — bei ${gb(b.kern.zugesagt)} GB fällt die Schwelle ${Math.round(RAM.schwelle * 100)} % in ${w.bisSchwelleH.toFixed(1).replace(".", ",")} h (Horizont ${RAM.horizontH} h; PoolMon, Microsoft Learn 2024: ein Leck wächst stetig): wer an diesem Gerät neue Dateien anfasst, füllt ihn — Täter die Last neuer Dateien, nie der Stand`; // prettier-ignore
    if (!(b.kern.anteil > RAM.schwelle)) return null;
    return `NERV ram: der Kern-Pool hält ${gb(b.kern.zugesagt)} GB = ${Math.round(b.kern.anteil * 100)} % des RAM (Schwelle ${Math.round(RAM.schwelle * 100)} %, sauberer Start ${(RAM.sauber * 100).toFixed(1).replace(".", ",")} % — Microsoft Q&A 2024, Frage 2006884; ${b.kern.top.map(([t, v]) => `${t} ${gb(v)}`).join(" · ")}): ein Treiber gibt Kern-Objekte nie frei — kein Macher und kein Verlegen gibt sie zurück, nur ein Neustart des Geräts (Wort des Schöpfers); Täter der Treiber, nie das Buch eines Machers`; // prettier-ignore
}
// (rein) das Bild in EINER Zeile (GB mit Komma), der Nerv dahinter
function ramZeile(b, geraet = "", ms = null) {
    if (!b || b.fehler) return `**Der RAM${geraet ? ` der ${geraet}` : ""}:** nicht lesbar — ${(b && b.fehler) || "?"}`;
    const gb = (x) => (x / 2 ** 30).toFixed(1).replace(".", ",");
    const R = b.rollen;
    const N = b.anzahl || {};
    return `**Der RAM${geraet ? ` der ${geraet}` : ""}:** frei ${gb(b.frei)} von ${gb(b.gesamt)} GB · Kern-Pool ${gb(b.kern.zugesagt)} GB zugesagt, ${gb(b.kern.fest)} im RAM (${b.kern.top.map(([t, v]) => `${t} ${gb(v)}`).join(" · ")}) · Agenten ${gb(R.agenten)} (${N.agenten || 0}) · Welt ${gb(R.welt)} · Dienste ${gb(R.dienste)} · Rufe der Macher ${gb(R.rufe)} (${N.rufe || 0} Prozesse) · übrige ${gb(R.uebrige)}${b.gpu != null ? ` · GPU geteilt ${gb(b.gpu)}` : ""} · ohne Namen ${gb(b.ohneName)} GB — zugeordnet ${Math.round(b.zugeordnet * 100)} %${b.wachstum ? ` · Wachstum seit dem Start ${(b.wachstum.proH / 2 ** 20).toFixed(0)} MB/h über ${b.wachstum.seitH.toFixed(1).replace(".", ",")} h${b.wachstum.tag ? ` (${b.wachstum.tag[0]} ${(b.wachstum.tag[1] / 2 ** 20).toFixed(0)} MB/h)` : ""}, Schwelle in ${Number.isFinite(b.wachstum.bisSchwelleH) ? `${b.wachstum.bisSchwelleH.toFixed(1).replace(".", ",")} h` : "nie"}` : ""}${b.gpuLast ? ` · ${gpuLastText(b.gpuLast)}` : ""}${ms != null ? ` · gelesen in ${ms} ms` : ""}${b.nerv ? `\n- ${b.nerv}` : ""}`; // prettier-ignore
}
// (rein) DIE GPU-LAST JE PROZESS (platz3, A101): `g` { proz [[pid, %, engtype]], gesamt } aus PDH „GPU Engine(*)\Utilization Percentage“
// (zwei Lesungen RAM.gpuMs auseinander; je Prozess die Summe seiner Engines je Art, davon die vollste — dieselbe Regel wie der Task-Manager,
// Microsoft DirectX-Blog 2017 „GPUs in the Task Manager“), dazu Name und Kennung (Chrome: --type und der Blattname von --user-data-dir,
// so steht die Welt an :4851 neben der Meister-Welt beim Namen) → { gesamt, top [{ n, pid, anteil, art, k, rolle }] } | null
function gpuLastBild(g, prozesse = []) {
    if (!g || !(g.gesamt >= 0) || !Array.isArray(g.proz)) return null;
    const je = new Map((prozesse || []).filter((p) => p && Number.isFinite(p.id)).map((p) => [p.id, p]));
    const top = g.proz.filter((x) => Array.isArray(x) && Number.isFinite(x[1])).sort((a, b) => b[1] - a[1]).slice(0, RAM.gpuTop).map(([pid, anteil, art]) => { const p = je.get(pid) || {}; return { n: String(p.n || `pid ${pid}`), pid, anteil, art: String(art || ""), k: p.k ? String(p.k).slice(0, 60) : "", rolle: p.n ? ramRolle(p) : "uebrige" }; }); // prettier-ignore
    return { gesamt: g.gesamt, top };
}
const gpuName = (t) => `${t.n}${t.k ? ` ${t.k}` : ""}`;
const gpuLastText = (g) => `GPU ${Math.round(g.gesamt)} %${g.top.length ? `: ${g.top.map((t) => `${gpuName(t)} ${Math.round(t.anteil)} %${t.art ? ` ${t.art}` : ""}`).join(" · ")}` : " (kein Prozess ≥ 0,5 %)"}`; // prettier-ignore
// (rein) DIE LAST EINES GERÄTS FÜR SEINEN STAND (der Wächter liest sie je RAM.wacheMs, sie reist im werk-stand zu jedem Gerät): Speicher in MB
// und die GPU-Last je Prozess, kurz — der Meister sieht OMEN wie Radeon mit Speicher, GPU und Täter
function ramKurz(b, jetzt = Date.now()) {
    if (!b || b.fehler) return { um: jetzt, fehler: String((b && b.fehler) || "?").slice(0, 120) };
    const mb = (x) => (Number.isFinite(x) ? Math.round(x / 2 ** 20) : null);
    return { um: jetzt, frei: mb(b.frei), gesamt: mb(b.gesamt), kern: mb(b.kern.zugesagt), welt: mb(b.rollen.welt), agenten: mb(b.rollen.agenten), geteilt: mb(b.gpu), gpu: b.gpuLast ? Math.round(b.gpuLast.gesamt) : null, top: b.gpuLast ? b.gpuLast.top.map((t) => [gpuName(t).slice(0, 70), Math.round(t.anteil), t.art.slice(0, 12)]) : [] }; // prettier-ignore
}
// (rein) die kurze Last in EINER Zeile (Brief und Kachel): `k` aus ramKurz, `welt` { ms, tris, ungenannt } der Tür des Geräts
function ramKurzZeile(k, geraet = "", welt = null) {
    if (!k || typeof k !== "object") return `**Die Last der ${geraet}:** ihr Wächter trägt keine (vor platz3 A101 oder ohne Lesung)`;
    if (k.fehler) return `**Die Last der ${geraet}:** nicht lesbar — ${k.fehler}`;
    const gb = (x) => (Number.isFinite(x) ? (x / 1024).toFixed(1).replace(".", ",") : "?");
    const top = Array.isArray(k.top) ? k.top : [];
    const nerv = gpuNerv(welt, k, geraet);
    return `**Die Last der ${geraet}:** frei ${gb(k.frei)} von ${gb(k.gesamt)} GB · Kern-Pool ${gb(k.kern)} · Welt ${gb(k.welt)} · Agenten ${gb(k.agenten)}${k.geteilt != null ? ` · GPU geteilt ${gb(k.geteilt)}` : ""} · GPU ${k.gpu != null ? `${k.gpu} %${top.length ? `: ${top.map(([n, a, art]) => `${n} ${a} %${art ? ` ${art}` : ""}`).join(" · ")}` : ""}` : "nicht gelesen"}${welt && Number.isFinite(welt.ms) ? ` · Welt ${Math.round(welt.ms)} ms je Bild${Number.isFinite(welt.tris) ? ` bei ${(welt.tris / 1e6).toFixed(2).replace(".", ",")} M Dreiecken` : ""}${Number.isFinite(welt.ungenannt) ? `, davon browser:ungenannt ${welt.ungenannt.toFixed(1).replace(".", ",")} ms` : ""}` : ""} · gelesen vor ${Math.max(0, Math.round((Date.now() - (k.um || 0)) / 1000))} s${nerv ? `\n- ${nerv}` : ""}`; // prettier-ignore
}
// DER NERV DER GPU-LAST (rein, O(1) auf den Zahlen, die Wächter und Welt ohnehin lesen): eine Welt unter RAM.trisMax Dreiecken braucht über
// RAM.bildMs je Bild (web.dev RAIL 2020: Eingabe in ≤ 50 ms verarbeiten — ein Bild darüber verschluckt sie) — dann nennt er den Prozess, der
// die GPU hält (Täter beim Namen: die Welt selbst, die Meister-Welt mit ihren Studios oder ein Fremder), still ohne Bruch
function gpuNerv(welt, k, geraet = "") {
    if (!welt || !k || typeof k !== "object") return null;
    const ms = Number.isFinite(welt.ms) ? welt.ms : welt.p95;
    if (!(ms > RAM.bildMs) || !(welt.tris > 0) || !(welt.tris < RAM.trisMax)) return null;
    const top = Array.isArray(k.top) ? k.top : [];
    const t = top[0];
    return `NERV gpu-last: die Welt${geraet ? ` der ${geraet}` : ""} braucht ${Math.round(ms)} ms je Bild bei ${(welt.tris / 1e6).toFixed(2).replace(".", ",")} M Dreiecken (Schwelle ${RAM.bildMs} ms unter ${RAM.trisMax / 1e6} M, web.dev RAIL 2020: Eingabe in ≤ 50 ms)${Number.isFinite(welt.ungenannt) ? `, browser:ungenannt ${welt.ungenannt.toFixed(1).replace(".", ",")} ms` : ""} — ${t ? `die GPU hält ${t[0]} mit ${t[1]} %${t[2] ? ` ${t[2]}` : ""} (GPU gesamt ${k.gpu} %${top[1] ? `, danach ${top[1][0]} ${top[1][1]} %` : ""}); Täter ${t[0]}` : `die GPU-Last je Prozess ist nicht gelesen (GPU ${k.gpu ?? "?"} %) — Täter ungenannt`}`; // prettier-ignore
}
// (liest, nur Windows) EIN PowerShell-Prozess: der Kern-Pool je Tag (NtQuerySystemInformation, Klasse 22 SystemPoolTagInformation — dieselbe
// Quelle wie PoolMon), Pool Paged Resident Bytes und der geteilte Speicher der GPU (PDH, englische Namen: „GPU Adapter Memory(*)\Shared
// Usage“ — was die Welt auf der GPU hält, liegt bei einer geteilten Karte im RAM; gemessen 22:3x: 7,0 GB, der Rest „ohne Namen“ 7,9 GB) und
// die Prozesse mit Arbeitssatz und Alter; Gesamt und Frei aus node. Die Bibliothek übersetzt EINMAL je Fassung (`anazh-ram-<sha>.dll` im
// Temp; gemessen 22:3x: mit Übersetzen 3 054 ms) → Promise<{ bild, ms }>
const RAM_CS = `using System; using System.Runtime.InteropServices; using System.Text;
public static class AnazhRam {
  [DllImport("ntdll.dll")] static extern int NtQuerySystemInformation(int c, IntPtr b, int l, out int r);
  [DllImport("pdh.dll", CharSet = CharSet.Unicode)] static extern int PdhOpenQuery(string s, IntPtr u, out IntPtr q);
  [DllImport("pdh.dll", CharSet = CharSet.Unicode)] static extern int PdhAddEnglishCounter(IntPtr q, string p, IntPtr u, out IntPtr c);
  [DllImport("pdh.dll")] static extern int PdhCollectQueryData(IntPtr q);
  [DllImport("pdh.dll")] static extern int PdhGetFormattedCounterValue(IntPtr c, uint f, IntPtr t, out Wert v);
  [DllImport("pdh.dll")] static extern int PdhCloseQuery(IntPtr q);
  [DllImport("pdh.dll", CharSet = CharSet.Unicode)] static extern int PdhGetFormattedCounterArray(IntPtr c, uint f, ref uint size, out uint n, IntPtr buf);
  [DllImport("kernel32.dll")] static extern IntPtr OpenProcess(uint a, bool i, int pid);
  [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);
  [DllImport("ntdll.dll")] static extern int NtQueryInformationProcess(IntPtr h, int c, IntPtr b, int l, out int r);
  public static string Cmd(int pid) {
    IntPtr h = OpenProcess(0x1000, false, pid); if (h == IntPtr.Zero) return "";
    int len = 1 << 16; IntPtr b = Marshal.AllocHGlobal(len); int r; string s = "";
    if (NtQueryInformationProcess(h, 60, b, len, out r) == 0) { int l = Marshal.ReadInt16(b) & 0xffff; IntPtr p = Marshal.ReadIntPtr(b, 8); if (p != IntPtr.Zero && l > 0) s = Marshal.PtrToStringUni(p, l / 2); }
    Marshal.FreeHGlobal(b); CloseHandle(h); return s.Length > 200 ? s.Substring(0, 200) : s; }
  public static string Lang(int pid) {
    IntPtr h = OpenProcess(0x1000, false, pid); if (h == IntPtr.Zero) return "";
    int len = 1 << 16; IntPtr b = Marshal.AllocHGlobal(len); int r; string s = "";
    if (NtQueryInformationProcess(h, 60, b, len, out r) == 0) { int l = Marshal.ReadInt16(b) & 0xffff; IntPtr p = Marshal.ReadIntPtr(b, 8); if (p != IntPtr.Zero && l > 0) s = Marshal.PtrToStringUni(p, l / 2); }
    Marshal.FreeHGlobal(b); CloseHandle(h); return s; }
  public static string Gpu(int ms) {
    var sb = new StringBuilder("{\\"proz\\":["); double gesamt = -1; IntPtr q, g;
    if (PdhOpenQuery(null, IntPtr.Zero, out q) != 0) return "{\\"proz\\":[],\\"gesamt\\":-1}";
    if (PdhAddEnglishCounter(q, "\\\\GPU Engine(*)\\\\Utilization Percentage", IntPtr.Zero, out g) == 0 && PdhCollectQueryData(q) == 0) {
      System.Threading.Thread.Sleep(ms);
      uint size = 0, n = 0;
      if (PdhCollectQueryData(q) == 0) { PdhGetFormattedCounterArray(g, 0x8200, ref size, out n, IntPtr.Zero); }
      if (size > 0) { IntPtr buf = Marshal.AllocHGlobal((int)size);
        if (PdhGetFormattedCounterArray(g, 0x8200, ref size, out n, buf) == 0) {
          var je = new System.Collections.Generic.Dictionary<string, double>(); var typ = new System.Collections.Generic.Dictionary<string, double>(); double alt;
          for (int i = 0; i < n; i++) { IntPtr e = buf + i * 24; if ((uint)Marshal.ReadInt32(e + 8) > 1) continue;
            double w = BitConverter.Int64BitsToDouble(Marshal.ReadInt64(e + 16)); string name = Marshal.PtrToStringUni(Marshal.ReadIntPtr(e));
            int a = name.IndexOf("pid_"), z = a < 0 ? -1 : name.IndexOf("_", a + 4), t = name.LastIndexOf("engtype_"); if (a < 0 || z < 0 || t < 0) continue;
            string et = new string(Array.FindAll(name.Substring(t + 8).ToCharArray(), Char.IsLetterOrDigit)); string k = name.Substring(a + 4, z - a - 4) + "|" + et;
            je[k] = (je.TryGetValue(k, out alt) ? alt : 0) + w; typ[et] = (typ.TryGetValue(et, out alt) ? alt : 0) + w; }
          gesamt = 0; foreach (var kv in typ) gesamt = Math.Max(gesamt, kv.Value);
          var pid = new System.Collections.Generic.Dictionary<string, double>(); var art = new System.Collections.Generic.Dictionary<string, string>();
          foreach (var kv in je) { string[] s = kv.Key.Split('|'); if (!pid.TryGetValue(s[0], out alt) || kv.Value > alt) { pid[s[0]] = kv.Value; art[s[0]] = s[1]; } }
          bool erst = true; var ci = System.Globalization.CultureInfo.InvariantCulture;
          foreach (var kv in pid) { if (kv.Value < 0.5) continue; sb.Append(erst ? "" : ",").Append("[").Append(kv.Key).Append(",").Append(Math.Round(kv.Value, 1).ToString(ci)).Append(",\\"").Append(art[kv.Key]).Append("\\"]"); erst = false; } }
        Marshal.FreeHGlobal(buf); } }
    PdhCloseQuery(q);
    return sb.Append("],\\"gesamt\\":").Append(Math.Round(gesamt, 1).ToString(System.Globalization.CultureInfo.InvariantCulture)).Append("}").ToString(); }
  [StructLayout(LayoutKind.Explicit)] public struct Wert { [FieldOffset(0)] public uint S; [FieldOffset(8)] public long L; }
  public static string Json(long min) {
    int len = 1 << 20; IntPtr b; int r; int st;
    while (true) { b = Marshal.AllocHGlobal(len); st = NtQuerySystemInformation(22, b, len, out r); if (st == unchecked((int)0xC0000004)) { Marshal.FreeHGlobal(b); len = Math.Max(len * 2, r + 4096); continue; } break; }
    var sb = new StringBuilder("{\\"pool\\":{"); long sp = 0, sn = 0;
    if (st == 0) { int n = Marshal.ReadInt32(b); bool erst = true;
      for (int i = 0; i < n; i++) { IntPtr e = b + 8 + i * 40; long pu = Marshal.ReadInt64(e + 16), nu = Marshal.ReadInt64(e + 32); sp += pu; sn += nu;
        if (pu + nu < min) continue; byte[] t = new byte[4]; Marshal.Copy(e, t, 0, 4);
        string tag = Encoding.ASCII.GetString(t).Replace("\\\\", "_").Replace("\\"", "_");
        sb.Append(erst ? "" : ",").Append("\\"").Append(tag).Append("\\":[").Append(pu).Append(",").Append(nu).Append("]"); erst = false; } }
    Marshal.FreeHGlobal(b);
    long fest = -1, gpu = -1; IntPtr q, c, g; Wert v;
    if (PdhOpenQuery(null, IntPtr.Zero, out q) == 0) {
      bool a = PdhAddEnglishCounter(q, "\\\\Memory\\\\Pool Paged Resident Bytes", IntPtr.Zero, out c) == 0;
      bool ag = PdhAddEnglishCounter(q, "\\\\GPU Adapter Memory(*)\\\\Shared Usage", IntPtr.Zero, out g) == 0;
      if (PdhCollectQueryData(q) == 0) {
        if (a && PdhGetFormattedCounterValue(c, 0x400, IntPtr.Zero, out v) == 0) fest = v.L;
        if (ag) { uint size = 0, n2 = 0; PdhGetFormattedCounterArray(g, 0x400, ref size, out n2, IntPtr.Zero);
          if (size > 0) { IntPtr buf = Marshal.AllocHGlobal((int)size);
            if (PdhGetFormattedCounterArray(g, 0x400, ref size, out n2, buf) == 0) { gpu = 0; for (int i = 0; i < n2; i++) gpu += Marshal.ReadInt64(buf + i * 24 + 16); }
            Marshal.FreeHGlobal(buf); } } }
      PdhCloseQuery(q); }
    return sb.Append("},\\"status\\":").Append(st).Append(",\\"summe\\":[").Append(sp).Append(",").Append(sn).Append("],\\"pagedFest\\":").Append(fest).Append(",\\"gpuGeteilt\\":").Append(gpu).Append("}").ToString(); } }`;
const RAM_DLL = () => path.join(os.tmpdir(), `anazh-ram-${crypto.createHash("sha1").update(RAM_CS).digest("hex").slice(0, 10)}.dll`);
const RAM_PS = (dll) => `$ErrorActionPreference='Stop'
$dll = '${dll.replace(/'/g, "''")}'
if (-not (Test-Path $dll)) {
$neu = "$dll.$PID.dll"
Add-Type -OutputType Library -OutputAssembly $neu -TypeDefinition @'
${RAM_CS}
'@
try { Move-Item -Force $neu $dll } catch { $dll = $neu }
}
Add-Type -Path $dll
$jetzt = Get-Date
$gs = [AnazhRam]::Gpu(${RAM.gpuMs}); $ids = @{}; foreach ($x in ($gs | ConvertFrom-Json).proz) { $ids[[int]$x[0]] = 1 }
$p = @(Get-Process | ForEach-Object { $s = $null; try { $s = [int]($jetzt - $_.StartTime).TotalSeconds } catch { }; $c = $null; $k = $null; if ($_.ProcessName -eq 'node') { $c = [AnazhRam]::Cmd($_.Id) }; if ($ids.ContainsKey($_.Id)) { $z = [AnazhRam]::Lang($_.Id); $t = ''; if ($z -match '--type=([\\w-]+)') { $t = $matches[1] }; $u = ''; if ($z -match '--user-data-dir="?([^"]+?)"?(\\s--|\\s*$)') { $u = Split-Path -Leaf $matches[1] }; $k = ($t + ' ' + $u).Trim() }; [pscustomobject]@{ n = $_.ProcessName; id = $_.Id; ws = $_.WorkingSet64; s = $s; c = $c; k = $k } })
[Console]::Out.Write('{"kern":' + [AnazhRam]::Json(${RAM.tagMin}) + ',"gpu":' + $gs + ',"prozesse":' + ($p | ConvertTo-Json -Compress) + '}')`;
// (liest/schreibt) DAS GEDÄCHTNIS der ersten Lesung seit dem Start des Geräts: Schlüssel die Startminute (aus os.uptime, ±1 min gegen das
// Runden), im Temp; fehlt es, ist diese Lesung die erste → { t, zugesagt, pool } | null (ohne Summe kein Gedächtnis)
// Die erste Stunde nach dem Start zählt nicht (RAM.ruhigH; gemessen 9.12. 23:09–23:19 an der Radeon: Defender, Kompatibilitäts-Inventar und
// Suchindex berühren nach dem Start jede Datei einmal — Kern-Pool 2,0 → 2,4 GB in 10 min = 2,4 GB/h, FMfn +68 600 in 30 s): sonst läse
// der Nerv das Einschwingen als Leck
function ramStart(jetzt, zugesagt, pool, ort = os.tmpdir(), uptimeS = os.uptime()) {
    if (!Number.isFinite(zugesagt) || uptimeS < RAM.ruhigH * 3600) return null;
    const min = Math.round((jetzt - uptimeS * 1000) / 60000);
    for (const m of [min, min - 1, min + 1]) {
        try {
            return JSON.parse(fs.readFileSync(path.join(ort, `anazh-ram-start-${m}.json`), "utf8"));
        } catch {}
    }
    const s = { t: jetzt, zugesagt, pool };
    try {
        fs.writeFileSync(path.join(ort, `anazh-ram-start-${min}.json`), JSON.stringify(s));
    } catch {}
    return s;
}
function ramLesen({ ps = null } = {}) {
    const t0 = Date.now();
    if (process.platform !== "win32") return Promise.resolve({ bild: { fehler: `ram: nur Windows liest den Kern-Pool (${process.platform})` }, ms: 0 });
    if (!ps) ps = RAM_PS(RAM_DLL());
    const { execFile } = require("child_process");
    return new Promise((ok) => {
        execFile("powershell", ["-NoProfile", "-NonInteractive", "-EncodedCommand", Buffer.from(ps, "utf16le").toString("base64")], { timeout: RAM.leseMs, windowsHide: true, maxBuffer: 8 << 20 }, (e, aus) => { // prettier-ignore
            const ms = Date.now() - t0;
            if (e) return ok({ bild: { fehler: `ram: PowerShell ${e.killed ? `nach ${RAM.leseMs} ms beendet` : e.message.split("\n")[0].slice(0, 160)}` }, ms }); // prettier-ignore
            try {
                const o = JSON.parse(String(aus));
                const K = o.kern || {};
                const pool = K.pool || {};
                const summe = K.status === 0 ? K.summe : null;
                const jetzt = Date.now();
                const start = ramStart(jetzt, summe ? summe[0] + summe[1] : null, pool);
                ok({ bild: ramBild({ gesamt: os.totalmem(), frei: os.freemem(), pool, summe, pagedFest: K.pagedFest >= 0 ? K.pagedFest : null, gpuGeteilt: K.gpuGeteilt >= 0 ? K.gpuGeteilt : null, gpuLast: o.gpu || null, prozesse: Array.isArray(o.prozesse) ? o.prozesse : [o.prozesse].filter(Boolean), start, jetzt }), ms }); // prettier-ignore
            } catch (x) {
                ok({ bild: { fehler: `ram: die Antwort ist kein JSON — ${x.message.slice(0, 120)}` }, ms });
            }
        });
    });
}
// DER SELBSTTEST DES RAMS (rein): das Bild der Radeon vom 9.12. 22:12 → Nerv feuert mit Tags und Täter; ein sauberer Start → still;
// die Rollen und die Zuordnung; Mutante „Schwelle aus“ (der Nerv liest die Zahl nicht)
function ramSelbsttest() {
    const f = [];
    const G = 2 ** 30;
    const pool = { FMfn: [9.2 * G, 0], File: [0, 5.1 * G], Toke: [2.1 * G, 0], IoFE: [0, 1.4 * G], Ntfc: [1.0 * G, 0] };
    const prozesse = [{ n: "claude", ws: 2.1 * G, s: 9000 }, { n: "chrome", ws: 2.5 * G, s: 40000 }, { n: "node", ws: 0.6 * G, s: 30000 }, { n: "node", ws: 0.09 * G, s: 3 }, { n: "git", ws: 0.07 * G, s: 1 }, { n: "bash", ws: 0.03 * G, s: 2000 }, { n: "MsMpEng", ws: 0.33 * G, s: null }]; // prettier-ignore
    const leck = ramBild({ gesamt: 31.9 * G, frei: 2.2 * G, pool, summe: [19.7 * G, 9.7 * G], pagedFest: 3.9 * G, gpuGeteilt: 7 * G, prozesse });
    if (!leck.nerv || !/NERV ram: der Kern-Pool hält 29,4 GB = 92 %/.test(leck.nerv) || !/sauberer Start 3,7 %/.test(leck.nerv) || !/FMfn 9,2/.test(leck.nerv) || !/Täter der Treiber/.test(leck.nerv)) f.push(`Leck der Radeon 9.12.: der Nerv feuerte nicht beim Namen — ${leck.nerv}`); // prettier-ignore
    if (Math.abs(leck.rollen.rufe - 0.16 * G) > 1e6 || Math.abs(leck.rollen.dienste - 0.6 * G) > 1e6 || Math.abs(leck.rollen.agenten - 2.1 * G) > 1e6) f.push(`Rollen: ${JSON.stringify(leck.rollen)}`); // prettier-ignore
    if (Math.abs(leck.zugeordnet - (13.6 + 5.72 + 7) / 29.7) > 1e-3 || Math.abs(leck.ohneName - (29.7 - 13.6 - 5.72 - 7) * G) > 1e6) f.push(`Zuordnung ${leck.zugeordnet} · ohne Namen ${leck.ohneName}`); // prettier-ignore
    if (ramRolle({ n: "node", s: 240, c: '"C:\\nodejs\\node.exe" C:\\AnazhRealm-mp\\scripts\\werkbank.cjs buch --wache --port 4496' }) !== "dienste" || ramRolle({ n: "node", s: 9000, c: "node scripts/werkbank.cjs tausch stamm/x.js" }) !== "rufe") f.push("Rolle: der junge Wächter ist kein Dienst oder der alte Tausch eines Machers kein Ruf"); // prettier-ignore
    const sauber = ramBild({ gesamt: 16 * G, frei: 11.5 * G, pool: { Cont: [0, 0.13 * G] }, summe: [0.24 * G, 0.35 * G], pagedFest: 0.2 * G, prozesse });
    if (sauber.nerv) f.push(`sauberer Start (Paged 240 + Nonpaged 347 MB von 16 GB): der Nerv feuerte ohne Bruch — ${sauber.nerv}`);
    const z = ramZeile(leck, "Radeon", 1400);
    if (!/frei 2,2 von 31,9 GB/.test(z) || !/Rufe der Macher 0,2/.test(z) || !/GPU geteilt 7,0/.test(z) || !/zugeordnet 89 %/.test(z) || !/\n- NERV ram/.test(z)) f.push(`Zeile: ${z.slice(0, 260)}`); // prettier-ignore
    if (!ramBild({}).fehler || !/nicht lesbar/.test(ramZeile(ramBild({}), "OMEN"))) f.push("ohne Gesamt: kein Fehler beim Namen");
    // DAS WACHSTUM: die Radeon vom 9.12. hochgerechnet — 1,78 GB 6 min nach dem Start (gemessen 23:08), 29,4 GB nach sieben Tagen =
    // ≈ 164 MB/h; nach einer Stunde 1,94 GB, FMfn der größte Wachser → der Nerv feuert ≈ 17,8 h vor der Schwelle (der Stand allein: 0 h)
    const t0 = Date.UTC(2026, 11, 9, 22, 8);
    const start = { t: t0, zugesagt: 1.78 * G, pool: { FMfn: [0.21 * G, 0], File: [0, 0.034 * G] } };
    const frueh = ramBild({ gesamt: 31.9 * G, frei: 12.2 * G, pool: { FMfn: [0.3 * G, 0], File: [0, 0.06 * G] }, summe: [1.24 * G, 0.70 * G], prozesse, start, jetzt: t0 + 3.6e6 }); // prettier-ignore
    if (!frueh.wachstum || Math.abs(frueh.wachstum.proH - 0.16 * G) > 1e6 || frueh.wachstum.tag[0] !== "FMfn" || !(frueh.wachstum.bisSchwelleH > 12 && frueh.wachstum.bisSchwelleH < 24)) f.push(`Wachstum der Radeon: ${JSON.stringify(frueh.wachstum)}`); // prettier-ignore
    if (!frueh.nerv || !/wächst seit dem Start 164 MB\/h/.test(frueh.nerv) || !/am meisten FMfn 92 MB\/h/.test(frueh.nerv) || !/Schwelle 15 % in 17,8 h/.test(frueh.nerv)) f.push(`Nerv am Wachstum feuerte nicht beim Namen — ${frueh.nerv}`); // prettier-ignore
    if (!/Wachstum seit dem Start 164 MB\/h über 1,0 h \(FMfn 92 MB\/h\), Schwelle in 17,8 h/.test(ramZeile(frueh, "Radeon"))) f.push(`Zeile ohne Wachstum: ${ramZeile(frueh, "Radeon").slice(-200)}`); // prettier-ignore
    const ruhig = ramBild({ gesamt: 31.9 * G, frei: 12.2 * G, pool: {}, summe: [1.10 * G, 0.70 * G], prozesse, start, jetzt: t0 + 3.6e6 });
    if (ruhig.nerv) f.push(`ruhiges Gerät (20 MB/h, Schwelle in 150 h): der Nerv feuerte ohne Bruch — ${ruhig.nerv}`);
    if (ramBild({ gesamt: 31.9 * G, frei: 12.2 * G, pool: {}, summe: [1.24 * G, 0.70 * G], prozesse, start, jetzt: t0 + 60000 }).wachstum) f.push("Wachstum nach 1 min: die Rate rauscht vor RAM.rateMinH"); // prettier-ignore
    // das Gedächtnis: in der ersten Stunde nach dem Start keines (Einschwingen), danach die erste Lesung, eine spätere liest sie wieder
    const ort = fs.mkdtempSync(path.join(os.tmpdir(), "anazh-ram-probe-"));
    const jung = ramStart(t0, 2.4 * G, {}, ort, 600);
    const erst = ramStart(t0 + 4e6, 2.5 * G, {}, ort, 4000);
    const wieder = ramStart(t0 + 9e6, 2.9 * G, {}, ort, 9000);
    fs.rmSync(ort, { recursive: true, force: true });
    if (jung || !erst || !wieder || wieder.t !== erst.t || wieder.zugesagt !== 2.5 * G) f.push(`Gedächtnis: jung ${JSON.stringify(jung)} · erst ${JSON.stringify(erst)} · wieder ${JSON.stringify(wieder)}`); // prettier-ignore
    // Mutante: der Nerv am Stand allein (die Fassung vor dem Wachstum) bleibt am frühen Bild still — der Fall unterscheidet
    if (((b) => (b.kern.anteil > RAM.schwelle ? "NERV" : null))(frueh) === frueh.nerv) f.push("Mutante „Stand allein“ blieb grün — der Fall frühes Wachstum unterscheidet nicht"); // prettier-ignore
    // Mutante: ein Nerv, der die Schwelle nicht liest, feuert auch im sauberen Start — der Fall unterscheidet
    const mutNerv = (b) => (b && b.kern ? "NERV ram" : null);
    if (mutNerv(sauber) === ramNerv(sauber)) f.push("Mutante „Schwelle aus“ blieb grün — der Fall sauberer Start unterscheidet nicht");
    // DIE GPU-LAST (platz3, A101): der Fund des Koordinators 13.12. — die OMEN-Welt 84 ms je Bild bei 0,63 M Dreiecken, browser:ungenannt
    // 28,9 ms, ein GPU-Prozess (die Meister-Welt mit zwei Studios) hält 73 % → der Nerv nennt ihn; 30 ms oder 1,5 M Dreiecke → still
    const gp = [...prozesse, { n: "chrome", id: 4711, ws: 0.4 * G, s: 9000, k: "gpu-process anazh-9-meister-ab" }, { n: "dwm", id: 900, ws: 0.1 * G, s: null }]; // prettier-ignore
    const gl = ramBild({ gesamt: 31.9 * G, frei: 12.2 * G, pool: {}, summe: [1.1 * G, 0.7 * G], gpuLast: { proz: [[900, 6.2, "3D"], [4711, 73.2, "3D"], [12, 0.6, "Copy"]], gesamt: 79.4 }, prozesse: gp }); // prettier-ignore
    if (!/GPU 79 %: chrome gpu-process anazh-9-meister-ab 73 % 3D · dwm 6 % 3D · pid 12 1 % Copy/.test(ramZeile(gl, "Radeon"))) f.push(`GPU-Zeile: ${ramZeile(gl, "Radeon").slice(-200)}`); // prettier-ignore
    const kurz = ramKurz(gl, Date.now());
    const omen = ramKurzZeile(kurz, "OMEN", { ms: 84, tris: 0.63e6, ungenannt: 28.9 });
    if (!/frei 12,2 von 31,9 GB/.test(omen) || !/NERV gpu-last: die Welt der OMEN braucht 84 ms je Bild bei 0,63 M Dreiecken/.test(omen) || !/browser:ungenannt 28,9 ms/.test(omen) || !/Täter chrome gpu-process anazh-9-meister-ab$/.test(omen)) f.push(`Last der OMEN: ${omen}`); // prettier-ignore
    if (gpuNerv({ ms: 30, tris: 0.63e6 }, kurz) || gpuNerv({ ms: 84, tris: 1.5e6 }, kurz) || gpuNerv({ ms: 84, tris: 0 }, kurz)) f.push("GPU-Nerv feuerte ohne Bruch (30 ms, 1,5 M Dreiecke oder ohne Zahl)"); // prettier-ignore
    if (!/Täter ungenannt/.test(gpuNerv({ ms: 84, tris: 0.63e6 }, { gpu: null, top: [] }) || "")) f.push("GPU-Nerv ohne Lesung: kein „ungenannt“ beim Namen");
    if (!/trägt keine/.test(ramKurzZeile(null, "OMEN")) || !/nicht lesbar/.test(ramKurzZeile(ramKurz(ramBild({})), "OMEN"))) f.push("Last ohne Lesung: kein Grund beim Namen"); // prettier-ignore
    // Mutante: ein Nerv ohne die Grenze der Dreiecke feuert bei 1,5 M — der Fall unterscheidet
    if (((w) => (w.ms > RAM.bildMs ? "NERV" : null))({ ms: 84, tris: 1.5e6 }) === gpuNerv({ ms: 84, tris: 1.5e6 }, kurz)) f.push("Mutante „Dreiecke aus“ blieb grün"); // prettier-ignore
    return f;
}

module.exports = { HALTER, halterDatei, halterLesen, halterNerv, rufKennung, halterLauf, raumSockel, halterStarten, halterSelbsttest, HAND, handZeile, handBaumWahl, heimeDerBaeume, handPflicht, handPflichtAmEingang, PROZESS_JOURNAL, prozesseDesLaufs, PROZESSE_RUMPF, prozesseZeile, prozessNerv, prozesseLande, handEigenes, handNerv, handTuer, handTuerFaden, handStandFaden, handMitCwd, handStandVorspann, blattOrtVon, handFrachtVor, handFracht, handFrachtAblegen, handSelbsttest, GRIFF, griffLies, griffSchreib, griffWiederWahl, griffEinmalHaelt, griffSelbsttest, RAM, ramRolle, ramBild, ramWachstum, ramNerv, ramZeile, ramStart, ramLesen, ramSelbsttest, gpuLastBild, ramKurz, ramKurzZeile, gpuNerv }; // prettier-ignore

// DER FADEN DER HAND (`handTuerFaden`): dieselbe Tür mit dem Raum-Ruf, dem Heim und den Namen der Geräte — geladen nur in ihm
const WT = require("worker_threads");
if (!WT.isMainThread && WT.workerData && WT.workerData.handFaden) {
    const { broker, port } = WT.workerData.handFaden;
    const WL = require("./wort.cjs");
    const WB = require("./welt-boot.cjs");
    // (platz9, A21a) wer geht, schließt nur das Ohr (`zu`): der laufende Griff endet im alten Faden und sendet seine Antwort
    const T = handTuer({ port, ruf: (host, nutzlast, wer, ablage) => WL.raumRuf({ broker, host, weg: WL.RAUM_RUF.befehl, nutzlast, autor: wer.autor, baum: wer.baum, ablage, id: wer.id }), heim: (b) => WB.heimLesen(b), hier: WL.geraetHier(), aufloesen: (g) => WL.geraetAufloesen(g), sag: (t) => WT.parentPort.postMessage({ sag: t }), melde: (s) => WT.parentPort.postMessage({ stand: s }) }); // prettier-ignore
    WT.parentPort.on("message", (m) => m && m.zu && (T.zu(), WT.parentPort.postMessage({ stand: T.stand(), zuGesehen: true })));
}

// (die raum-halter.cjs des Baums, die seine Werkbank lädt, sieht denselben workerData — sie läuft den Vorspann nie ein zweites Mal)
if (!WT.isMainThread && WT.workerData && WT.workerData.handStand && !globalThis.handStandLaeuft) {
    globalThis.handStandLaeuft = true;
    const { baum, datei } = WT.workerData.handStand;
    handStandVorspann(baum);
    WT.parentPort.postMessage({ pid: process.pid });
    require("module").enableCompileCache?.(); // die Werkbank (2,4 MB) aus dem Bytecode-Cache, nie je Griff neu kompiliert (werkbank.cjs Kopf)
    handGeladenMelden(datei);
}

// was der Griff lud, meldet er dem Wächter — der nächste warme Faden des Baums übersetzt genau das vorab
function handGeladenMelden(datei) {
    const M = require("module");
    const melde = () => WT.parentPort.postMessage({ dateien: Object.keys(require.cache).filter((d) => /\.c?js$/.test(d)), pfade: Object.entries(M._pathCache || {}) }); // prettier-ignore
    process.once("exit", melde);
    require(datei);
    melde();
}

// DER WARME FADEN (`handWarmStellen`): Vorspann und Übersetzen jetzt, Auswerten erst im Griff — der Schlüssel ist der Inhalt der Datei
if (!WT.isMainThread && WT.workerData && WT.workerData.handWarm && !globalThis.handWarmLaeuft) {
    globalThis.handWarmLaeuft = true;
    const { baum, datei, dateien, code = [], pfade = [] } = WT.workerData.handWarm;
    const Module = require("module");
    const vm = require("vm");
    handStandVorspann(baum);
    // der Bytecode des letzten warmen Griffs (V8 `createCachedData` NACH dem Laden: er trägt auch die Funktionen, die das Laden rief) —
    // V8 prüft ihn gegen die Quelle und verwirft ihn, wenn sie sich änderte (`cachedDataRejected`), dann übersetzt die Quelle
    const BC = new Map(code);
    const VOR = new Map();
    for (const d of new Set(dateien)) {
        try {
            const inhalt = fs.readFileSync(d, "utf8");
            const quelle = `(function (exports, require, module, __filename, __dirname) { ${inhalt.replace(/^#!/, "//")}\n})`;
            const script = new vm.Script(quelle, { filename: d, cachedData: BC.get(d) });
            const s = fs.statSync(d);
            VOR.set(d, { inhalt, script, fn: script.runInThisContext(), alt: !BC.has(d) || script.cachedDataRejected, stempel: `${s.mtimeMs}:${s.size}` }); // prettier-ignore
        } catch {} // eine Datei, die sich nicht übersetzen lässt (ESM, Syntax), lädt im Griff auf dem gewöhnlichen Weg und nennt dort ihren Fehler
    }
    // die Auflösung der Namen (`require("./lib/x.cjs")` → Pfad) aus dem letzten Griff — nur, was noch steht
    for (const [k, d] of pfade) if (fs.existsSync(d)) Module._pathCache[k] = d;
    const GENUTZT = [];
    // die Datei lesen nur, wenn ihr Stempel (mtime, Größe) sich seit dem Übersetzen änderte — sonst trägt der Faden ihren Inhalt schon
    for (const ext of [".js", ".cjs"].filter((e) => Module._extensions[e])) {
        const lade = Module._extensions[ext]; // (ohne eigenes `.cjs` lädt node es über `.js`)
        Module._extensions[ext] = function (mod, d) {
            const v = VOR.get(d);
            if (!v) return lade.apply(this, arguments);
            const s = fs.statSync(d, { throwIfNoEntry: false });
            return s && `${s.mtimeMs}:${s.size}` === v.stempel ? mod._compile(v.inhalt, d) : lade.apply(this, arguments);
        };
    }
    const alt = Module.prototype._compile;
    Module.prototype._compile = function (inhalt, d, format) {
        const v = VOR.get(d);
        if (!v || v.inhalt !== inhalt || (format && format !== "commonjs")) return alt.apply(this, arguments);
        VOR.delete(d);
        GENUTZT.push([d, v]);
        const mod = this;
        const r = (id) => mod.require(id);
        r.resolve = (q, o) => Module._resolveFilename(q, mod, false, o);
        r.resolve.paths = (q) => Module._resolveLookupPaths(q, mod);
        r.main = process.mainModule;
        r.extensions = Module._extensions;
        r.cache = Module._cache;
        return v.fn.call(mod.exports, mod.exports, r, mod, d, path.dirname(d));
    };
    WT.parentPort.once("message", ({ griff }) => {
        process.argv = [process.argv[0], process.argv[1], ...griff.argv];
        for (const k of Object.keys(process.env)) delete process.env[k];
        Object.assign(process.env, griff.env);
        WT.workerData.handStand = { baum, datei, t0: griff.t0, warm: true, vorab: VOR.size };
        globalThis.handStandLaeuft = true;
        WT.parentPort.postMessage({ pid: process.pid });
        Module.enableCompileCache?.();
        handGeladenMelden(datei);
        // nur was neu übersetzt wurde, gibt seinen Bytecode an den Wächter — im ruhigen Gang kostet das nichts
        const neu = GENUTZT.filter(([, v]) => v.alt).map(([d, v]) => [d, v.script.createCachedData()]);
        if (neu.length) WT.parentPort.postMessage({ code: neu });
    });
    WT.parentPort.postMessage({ bereit: true });
}

if (require.main === module && WT.isMainThread) {
    const arg = (n) => {
        const i = process.argv.indexOf(n);
        return i >= 0 ? process.argv[i + 1] : null;
    };
    const broker = arg("--broker");
    const datei = arg("--datei") || halterDatei(broker);
    if (!broker) (console.error("raum-halter: --broker <ws://…> fehlt"), process.exit(2));
    // EIN HALTER JE BROKER: lebt schon einer, endet dieser sofort
    const alt = halterLesen(datei);
    if (alt && alt.pid !== process.pid && alt.broker === broker && lebt(alt.pid)) (console.log(`[halter] ein Halter lebt schon (Prozess ${alt.pid}, Port ${alt.port}) — dieser endet`), process.exit(0)); // prettier-ignore
    const H = halterLauf({ broker, datei });
    H.bereit.catch((e) => (console.error(`[halter] lauscht nicht — ${e.message}`), process.exit(1)));
    try {
        fs.unlinkSync(datei + ".sperre");
    } catch {}
}
