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

const HALTER = Object.freeze({ raum: "werkstatt", wiederMs: Object.freeze([250, 500, 1000, 2000]), heilMs: 10e3, leerMs: 120e3, ersterMs: 30e3, reiheMax: 4000, idMs: 15 * 60e3, sucheBlicke: 40, blickMs: 125 }); // prettier-ignore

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
function halterLauf({ broker, datei = halterDatei(broker), sag = (z) => console.log(`[halter ${new Date().toLocaleTimeString("de-DE")}] ${z}`), ende = (c) => process.exit(c), WS = globalThis.WebSocket }) { // prettier-ignore
    const klienten = new Set(); // { sock, peerId, nr }
    let nr = 0, bediener = null, name = null, ws = null, offen = false, welcome = null, abbruchUm = null, versuch = 0, gestoppt = false; // prettier-ignore
    const peers = new Set();
    const reihe = []; // was die Wächter senden, während der Broker fort ist
    const idZu = new Map(); // Kennung eines Rufs → { k, um }: die Wiederholung desselben Rufs geht an denselben Wächter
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
                if (!k) return; // kein Wächter verbunden: der Rufer wiederholt, sobald einer da ist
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
            sag(`Wächter ${k.peerId || "?"} (#${k.nr}) getrennt — ${klienten.size} verbunden`);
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
    const H = halterLauf({ broker, datei, sag: (z) => log.push(z), ende: () => {} });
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
        B3.ws.close();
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
const HAND = Object.freeze({ port: 4312, griffe: Object.freeze(["akt", "lies", "blick", "bild", "schau", "tausch", "reise", "fahrt", "probe"]), dateiMax: 4 << 20, koerperMax: 64 << 10, wiederMs: 1000, wegMs: 500 }); // prettier-ignore

// (rein) die Zeile eines Griffs der Hand: der Körper { argv, autor, baum } und `heim` (die Heim-Datei des Baums, { geraet } | null),
// `hier` der Rechnername dieses Geräts, `aufloesen` Name → Rechnername, `istDatei(rel)` → { argv (ohne --geraet, ohne --datei), host,
// ziel (die --datei des Rufers, an DIESEM Gerät), dateien (die der Griff nennt, relativ zum Baum) } | { fehler }
function handZeile({ argv, autor, baum } = {}, { heim = null, hier = null, aufloesen = (g) => g, istDatei = () => false } = {}) {
    if (!Array.isArray(argv) || !argv.length || argv.some((x) => typeof x !== "string" || x.length > 4000)) return { fehler: "die Hand: `argv` ist eine Liste von Texten, der Griff zuerst" }; // prettier-ignore
    const griff = argv[0];
    if (!HAND.griffe.includes(griff)) return { fehler: `die Hand trägt nur die Griffe der Welt (${HAND.griffe.join(" · ")}) — \`${griff.slice(0, 40)}\` liest den Stand deines Agenten an seinem Gerät: \`node scripts/werkbank.cjs ${griff.slice(0, 40)} …\`` }; // prettier-ignore
    if (!/^[\w.-]{1,40}$/.test(String(autor || ""))) return { fehler: "die Hand: der Autor fehlt oder taugt nicht als Name (WERKBANK_AUTOR)" };
    if (typeof baum !== "string" || !path.isAbsolute(baum)) return { fehler: "die Hand: der Baum ist ein absoluter Pfad (der Baum, aus dem du rufst)" };
    const ig = argv.indexOf("--geraet");
    const id = argv.indexOf("--datei");
    const name = ig > 0 ? argv[ig + 1] : heim && heim.geraet;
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
    const ziel = id > 0 && argv[id + 1] ? path.resolve(baum, argv[id + 1]) : null;
    const dateien = new Set();
    for (const a of rein.slice(1)) {
        if (a.startsWith("-")) continue;
        const rel = path.relative(baum, path.resolve(baum, a)).replace(/\\/g, "/");
        if (rel && !rel.startsWith("..") && !path.isAbsolute(rel) && istDatei(rel)) dateien.add(rel);
    }
    return { argv: rein, host, ziel, dateien: [...dateien] };
}

// der Kopf eines Baums aus seinen Dateien (kein git-Prozess): HEAD, dann der Ref im Baum, im gemeinsamen Verzeichnis, in packed-refs → Kennung | null
function kopfVonBaum(baum) {
    try {
        const g = path.join(baum, ".git");
        const gd = fs.statSync(g).isDirectory() ? g : path.resolve(baum, /^gitdir:\s*(.+)$/m.exec(fs.readFileSync(g, "utf8"))[1].trim());
        const head = fs.readFileSync(path.join(gd, "HEAD"), "utf8").trim();
        if (/^[0-9a-f]{40}$/.test(head)) return head;
        const ref = (/^ref:\s*(\S+)$/.exec(head) || [])[1];
        if (!ref) return null;
        let gemein = gd;
        try {
            gemein = path.resolve(gd, fs.readFileSync(path.join(gd, "commondir"), "utf8").trim());
        } catch {
            /* ein Haupt-Baum: sein Verzeichnis ist das gemeinsame */
        }
        for (const b of [gd, gemein])
            try {
                const k = fs.readFileSync(path.join(b, ref), "utf8").trim();
                if (/^[0-9a-f]{40}$/.test(k)) return k;
            } catch {
                /* der Ref liegt gepackt */
            }
        const z = fs.readFileSync(path.join(gemein, "packed-refs"), "utf8").split("\n").find((l) => l.endsWith(` ${ref}`));
        return z && /^[0-9a-f]{40} /.test(z) ? z.slice(0, 40) : null;
    } catch {
        return null;
    }
}

// DER NERV DER HAND (rein; an der Stelle, wo die Tür die Antwort setzt, auf den zwei Zahlen, die sie ohnehin trägt): der Weg kostet
// höchstens HAND.wegMs über dem Rechnen dort — die Schwelle ist das Soll der Zeile A22 (ein Griff über den Raum ≤ derselbe Griff am Gerät
// seines Heims + 0,5 s); still bis zum Bruch → Text | null
function handNerv({ griff, ms, dortMs }) {
    const weg = ms - dortMs;
    return Number.isFinite(weg) && weg > HAND.wegMs ? `NERV hand: der Weg des Griffs ${griff} kostete ${weg} ms über dem Rechnen dort (${dortMs} → ${ms} ms, Schwelle ${HAND.wegMs} ms) — Täter scripts/lib/raum-halter.cjs` : null; // prettier-ignore
}

// DIE TÜR DER HAND (im stehenden Wächter, werkbank.cjs `buchWache`): POST /hand { argv, autor, baum } → { code, aus, err, ms, dortMs, host,
// datei (das Bild an DIESEM Gerät), texte, ohne }. `ruf(host, nutzlast, wer, ablage)` ist der Raum-Ruf `/befehl` (wort.cjs `raumRuf`),
// `heim(baum)` die Heim-Datei, `kopf(baum)` der Kopf. Hält ein anderer Prozess den Port (der Vorgänger im Wechsel des Wächters), lauscht
// sie nach HAND.wiederMs erneut; `zu()` schließt sie (wer geht, nimmt keinen Griff mehr)
function handTuer({ port = HAND.port, ruf, heim = () => null, kopf = kopfVonBaum, hier = os.hostname(), aufloesen = (g) => g, sag = () => {} }) {
    const http = require("http");
    const st = { port: null, rufe: 0, n: 0, nerv: null };
    let server = null, geschlossen = false; // prettier-ignore
    const antworte = (res, code, o) => (res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" }), res.end(JSON.stringify(o)));
    const bediene = async (req, res) => {
        if (req.method !== "POST" || req.url !== "/hand") return antworte(res, 404, { fehler: "die Hand kennt nur POST /hand" });
        let roh = "";
        for await (const c of req) if ((roh += c).length > HAND.koerperMax) return antworte(res, 413, { fehler: `die Hand: der Körper ist größer als ${HAND.koerperMax} B` }); // prettier-ignore
        let r = null;
        try {
            r = JSON.parse(roh);
        } catch {
            return antworte(res, 400, { fehler: "die Hand: der Körper ist kein JSON" });
        }
        const t0 = Date.now();
        const baum = r && typeof r.baum === "string" ? path.resolve(r.baum) : null;
        const istDatei = (rel) => { try { return fs.statSync(path.join(baum, rel)).isFile(); } catch { return false; } }; // prettier-ignore
        const z = handZeile({ ...r, baum }, { heim: baum ? heim(baum) : null, hier, aufloesen, istDatei });
        if (z.fehler) return antworte(res, 400, z);
        const texte = {};
        const ohne = [];
        for (const rel of z.dateien) {
            const b = fs.readFileSync(path.join(baum, rel));
            const t = b.toString("utf8");
            if (b.length > HAND.dateiMax || !Buffer.from(t, "utf8").equals(b)) ohne.push(rel);
            else texte[rel] = t;
        }
        // trägt der Griff Dateien, rechnet er im Gast-Baum des Machers am Stand seines Baums — dort liegen seine Texte auf der Linie
        const stand = Object.keys(texte).length ? kopf(baum) : null;
        if (Object.keys(texte).length && !stand) return antworte(res, 400, { fehler: `die Hand: der Kopf des Baums ${baum} ist nicht lesbar — ohne Stand kein Gast-Baum` }); // prettier-ignore
        const argv = stand ? [...z.argv, "--gast", path.basename(baum), "--stand", stand] : z.argv;
        st.rufe++;
        st.n++;
        try {
            const o = await ruf(z.host, { argv, texte, ...(z.ziel ? { datei: z.ziel } : {}) }, { autor: r.autor, baum: path.basename(baum) }, path.join(baum, "artifacts", "werkbank")); // prettier-ignore
            const b = o && o.befehl;
            if (!b) return antworte(res, 502, { fehler: `die Hand: ${z.host} führte ${z.argv[0]} nicht aus — ${String((o && (o.fehler || JSON.stringify(o))) || "keine Antwort").slice(0, 300)}` }); // prettier-ignore
            const ms = Date.now() - t0;
            // DER NERV an der Stelle, wo die Antwort steht: der Weg über dem Rechnen dort
            const nerv = handNerv({ griff: z.argv[0], ms, dortMs: b.ms });
            if (nerv) (st.nerv = { text: nerv, um: Date.now() }), sag(nerv);
            return antworte(res, 200, { code: b.code, aus: b.aus || "", err: b.err || "", ms, dortMs: b.ms, host: z.host, gast: b.gast || null, datei: o.fernDatei ? o.fernDatei.hier : null, texte: Object.keys(texte).length, ohne, ...(nerv ? { nerv } : {}) }); // prettier-ignore
        } catch (e) {
            return antworte(res, 502, { fehler: `die Hand: ${e.message}` });
        } finally {
            st.rufe--;
        }
    };
    const lausche = () => {
        if (geschlossen) return;
        const s = http.createServer((q, a) => bediene(q, a).catch((e) => antworte(a, 500, { fehler: `die Hand warf: ${e.message}` })));
        s.once("error", (e) => {
            if (e && e.code === "EADDRINUSE") return void setTimeout(lausche, HAND.wiederMs).unref();
            sag(`die Hand lauscht nicht an ${port} — ${e.message}`);
        });
        s.listen(port, "127.0.0.1", () => {
            if (geschlossen) return void s.close();
            server = s;
            st.port = s.address().port;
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
    for (const x of [["lande"], ["schritt", "K"], ["start", "--echt"], ["-e", "x"], [], "akt"]) if (!z(x).fehler) f.push(`die Hand nahm ${JSON.stringify(x)}`);
    if (!z(["akt"], { heim: null }).fehler) f.push("ein Baum ohne Heim ging über die Hand");
    if (handNerv({ griff: "akt", ms: 760, dortMs: 453 }) !== null || !/kostete 900 ms/.test(handNerv({ griff: "akt", ms: 1353, dortMs: 453 }) || "")) f.push("der Nerv der Hand feuert falsch (still bei 307 ms Weg, laut bei 900 ms)"); // prettier-ignore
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
    fs.writeFileSync(path.join(baum, ".git"), `gitdir: ${path.join(tmp, "gd")}\n`);
    fs.mkdirSync(path.join(tmp, "gd"));
    fs.writeFileSync(path.join(tmp, "gd", "HEAD"), `${"c".repeat(40)}\n`);
    const bildDort = path.join(tmp, "dort.png");
    fs.writeFileSync(bildDort, Buffer.alloc(2048, 7));
    const gefahren = [];
    const w = new WebSocket(broker);
    const koerbe = new Map();
    let T = null;
    try {
        await new Promise((ja) => w.addEventListener("open", () => (w.send(JSON.stringify({ type: "join", room: "werkstatt", peerId: "wache-TESTGERAET-1" })), setTimeout(ja, 50)))); // prettier-ignore
        w.addEventListener("message", (ev) => {
            const m = JSON.parse(String(ev.data));
            if (m.type !== "subworld-net") return;
            const s = JSON.parse(m.data);
            if (s.type !== "werk-ruf") return;
            WL.rufBedienen(koerbe, s, m.peerId, async (weg, last, wer) => (gefahren.push({ weg, last, wer }), { befehl: { argv: last.argv, code: 0, ms: 5, aus: `BLICK OMEN :4851 ${bildDort} (2 KB)\n`, err: "" }, datei: bildDort }), (d) => w.send(JSON.stringify({ type: "subworld-net", worldId: "werkstatt", an: m.peerId, data: JSON.stringify({ type: "werk-antwort", pv: 1, id: s.id, ...d }) }))); // prettier-ignore
        });
        const handPort = await frei();
        T = handTuer({ port: handPort, hier: "RADEON", heim: () => ({ geraet: "TESTGERAET" }), ruf: (host, nutzlast, wer, ablage) => WL.raumRuf({ broker, host, weg: WL.RAUM_RUF.befehl, nutzlast, autor: wer.autor, baum: wer.baum, ablage }) }); // prettier-ignore
        for (let n = 0; n < 40 && !T.stand().port; n++) await new Promise((ja) => setTimeout(ja, 25));
        const post = (k) => fetch(`http://127.0.0.1:${handPort}/hand`, { method: "POST", body: JSON.stringify(k) }).then(async (r) => ({ status: r.status, o: await r.json() })); // prettier-ignore
        const t0 = Date.now();
        const r1 = await post({ argv: ["tausch", "stamm/x.js"], autor: "platz6", baum });
        handSelbsttest.zahl = { ms: Date.now() - t0 };
        const g = gefahren[0];
        if (r1.status !== 200 || r1.o.code !== 0) f.push(`der Tausch über die Hand: ${JSON.stringify(r1)}`);
        else if (!g || g.weg !== "/befehl" || g.last.texte["stamm/x.js"] !== "// Text des Machers\n" || g.last.argv.join(" ") !== `tausch stamm/x.js --gast AnazhRealm-test --stand ${"c".repeat(40)}` || g.wer.autor !== "platz6") f.push(`dort kam an: ${JSON.stringify(g)}`); // prettier-ignore
        else if (!r1.o.datei || !fs.existsSync(r1.o.datei) || fs.statSync(r1.o.datei).size !== 2048 || !r1.o.datei.startsWith(baum)) f.push(`das Bild kam nicht in den Baum: ${r1.o.datei}`); // prettier-ignore
        const r2 = await post({ argv: ["blick", "--datei", "b.png"], autor: "platz6", baum });
        if (r2.status !== 200 || gefahren[1].last.argv.join(" ") !== "blick" || Object.keys(gefahren[1].last.texte).length || r2.o.datei !== path.join(baum, "b.png")) f.push(`der Blick über die Hand: ${JSON.stringify(r2)} · dort ${JSON.stringify(gefahren[1] && gefahren[1].last.argv)}`); // prettier-ignore
        const r3 = await post({ argv: ["start", "--echt"], autor: "platz6", baum });
        if (r3.status !== 400 || gefahren.length !== 2) f.push(`ein Dienst reiste über die Hand: ${JSON.stringify(r3)}`);
        if (T.stand().nerv) f.push(`der Nerv der Hand feuerte ohne Bruch: ${T.stand().nerv.text}`);
    } catch (e) {
        f.push(`die Hand am echten Dienst warf: ${e.message}`);
    } finally {
        if (T) T.zu();
        try {
            w.close();
        } catch {}
        S.server.close();
        if (S.server.closeAllConnections) S.server.closeAllConnections();
        fs.rmSync(tmp, { recursive: true, force: true });
    }
    return f;
}

module.exports = { HALTER, halterDatei, halterLesen, halterNerv, rufKennung, halterLauf, raumSockel, halterStarten, halterSelbsttest, HAND, handZeile, kopfVonBaum, handNerv, handTuer, handSelbsttest }; // prettier-ignore

if (require.main === module) {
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
