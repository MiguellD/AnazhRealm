"use strict";
// werkbank-tuer-wache-selbsttest.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): tuerWacheSelbsttest · portVorWeltSelbsttest · portVorWelt
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { Absage, WACHE, http, tuerWache } = WERKBANK_NAMEN; // prettier-ignore

// der Selbsttest der Wache (`eval --selbsttest`, ohne Welt): eine falsche Sitzung, deren Lebenszeichen ausbleibt, solange ein Akt „hält“
// → der haltende Macher-Akt endet an der Grenze, sein Warten rennt in den Fehler, die Tür nennt ihn laut; die Folge (frei) hält und wird
// nie geschnitten; ein Akt mit Lebenszeichen bleibt; die Wunde der Heilung steht beim Täter. Die Mutante „schneidet nie“ hielte die
// Seite (die Welt von 04:31), die Mutante „Grenze an der Dauer des Akts statt am Lebenszeichen“ schnitte den atmenden Akt
async function tuerWacheSelbsttest(mutante = null) {
    const f = [];
    let t = 0;
    let haelt = false;
    let wartend = [];
    const ruf = [];
    const cdp = {
        send(m) {
            ruf.push(m);
            if (m === "Runtime.terminateExecution") return (haelt = false), wartend.splice(0).forEach((ja) => ja()), Promise.resolve();
            return haelt ? new Promise((ja) => wartend.push(ja)) : Promise.resolve({});
        },
    };
    const laut = [];
    const schritte = [];
    const W = tuerWache({ cdp: () => cdp, abbrechen: () => 1, heile: () => {}, laut: (e) => laut.push(e), schritt: (a, x) => schritte.push([a, x]), log: () => {}, jetzt: () => t, takt: false, schonen: mutante !== "schneidet den Wartenden" }); // prettier-ignore
    if (mutante === "schneidet nie") W.an = ((an) => (x) => an({ ...x, schneidet: false }))(W.an);
    const lauf = async (w, schritte_) => {
        for (let i = 0; i < schritte_; i++) {
            t += WACHE.pingMs;
            const s = W.takt();
            if (s) await s;
            await new Promise((ja) => setImmediate(ja));
            if (mutante === "Dauer statt Lebenszeichen" && t - w.seit >= WACHE.grenzeMs && w.schneidet && !w.geschnitten) await (w.geschnitten = 1, w.nein(new Error("Dauer")), null); // prettier-ignore
        }
    };
    // (1) der Macher-Akt hält den Haupt-Faden (eine Schleife über 40 000 Teile): geschnitten an der Grenze, sein Warten endet im Fehler
    const a = W.an({ autor: "himmel1", was: "eval", akt: { nr: 1580 }, schneidet: true });
    haelt = true;
    const warten = W.rennen(a, new Promise(() => {})).then(() => "lief", (e) => e.message);
    await lauf(a, 12);
    const was = await Promise.race([warten, new Promise((ja) => setTimeout(() => ja("hält"), 50))]);
    if (!/hielt den Haupt-Faden \d/.test(was) || !ruf.includes("Runtime.terminateExecution") || !laut.some((e) => e.nr === 1580 && e.wache)) f.push(`(1) der haltende Akt: „${String(was).slice(0, 80)}“, Abbruch ${ruf.includes("Runtime.terminateExecution")}, laut ${laut.length}`); // prettier-ignore
    if (a.geschnitten && a.geschnitten > WACHE.grenzeMs + WACHE.pingMs) f.push(`(1) geschnitten erst nach ${a.geschnitten} ms (Soll ≤ ${WACHE.grenzeMs + WACHE.pingMs})`);
    W.aus(a);
    // (2) die Folge hält ebenso lang: gemessen, nie geschnitten (ihr Tausch ist das Gesetz der Linie)
    const fo = W.an({ autor: "folge", was: "tausch", akt: { nr: 1581 }, schneidet: true });
    haelt = true;
    ruf.length = 0;
    await lauf(fo, 12);
    if (ruf.includes("Runtime.terminateExecution") || fo.max < WACHE.grenzeMs) f.push(`(2) die Folge: geschnitten ${ruf.includes("Runtime.terminateExecution")}, Halt ${fo.max} ms`); // prettier-ignore
    haelt = false;
    wartend.splice(0).forEach((ja) => ja());
    await new Promise((ja) => setImmediate(ja));
    // der Block je Schritt (`stueck`): das lange Stück steht beim ersten Lesen, das Lesen setzt es zurück
    const st1 = W.stueck(fo), st2 = W.stueck(fo); // prettier-ignore
    if (!(st1 >= WACHE.grenzeMs) || st2 !== 0) f.push(`(2) der Block je Schritt: ${st1} ms, danach ${st2} ms (Soll ≥ ${WACHE.grenzeMs}, danach 0)`);
    W.aus(fo);
    // (3) ein langer Akt, dessen Haupt-Faden atmet (jedes Lebenszeichen kommt): bleibt, wie lange er auch dauert
    const b = W.an({ autor: "nexus3", was: "eval", akt: { nr: 1582 }, schneidet: true });
    await lauf(b, 40);
    if (b.geschnitten || b.max >= WACHE.grenzeMs) f.push(`(3) der atmende Akt: geschnitten ${b.geschnitten}, Halt ${b.max} ms`);
    // (4) die Welt heilt kurz nach dem Ende eines Akts: der Täter liest es vorn in seiner nächsten Antwort, die Folge nie
    W.aus(b);
    t += 5000;
    const tt = W.taeter("DAS BILD IST TOT");
    if (tt.join() !== "nexus3" || !/WUNDE: .*5 s nach deines Akts 1582/.test((schritte[0] || [])[1] || "")) f.push(`(4) die Wunde am Täter: ${tt.join()} · ${(schritte[0] || [])[1]}`);
    // (5) die Welt heilt, während der Tausch der Folge läuft und ein schirm-Akt daneben auf seine Bilder wartet (Tür 4496 06:19):
    // die Heilung gehört dem Tausch, der Macher liest WARTEN, nie WUNDE
    t += WACHE.nachMs + 1000;
    const tausch = W.an({ autor: "folge", was: mutante === "Heilung dem Leser" ? "eval" : "tausch", akt: { nr: 1866 }, schneidet: false }); // die Mutante: der Wechsel wird nicht erkannt
    const schirm = W.an({ autor: "bewohner5", was: "schirm", akt: { nr: 1867 }, schneidet: false });
    t += 330000;
    const n0 = schritte.length;
    const t5 = W.taeter("HEILUNG 22");
    const z5 = schritte.slice(n0).map((x) => x.join(": ")).join(" | ");
    if (t5.join() !== "folge" || !/^bewohner5: WARTEN: .*neben Akt 1866 \(folge · tausch/.test(z5) || /WUNDE/.test(z5)) f.push(`(5) die Heilung am Wechsel: ${t5.join()} · ${z5}`); // prettier-ignore
    W.aus(schirm), W.aus(tausch);
    // (6) der Rücktausch einer Probe rechnet synchron, ein freier Lese-Ruf eines anderen Machers wartet hinter ihm (Akt 1114): die Wache
    // schont den Wartenden — kein Abbruch, der den Tausch träfe —, der innere eval-Akt DERSELBEN Probe bleibt schneidbar
    const probeAkt = { nr: 1114 };
    const probe = W.an({ autor: "huelle1", was: "probe", akt: probeAkt, schneidet: false });
    const leser = W.an({ autor: "fernost", was: "lesen", akt: null, schneidet: true });
    haelt = true;
    ruf.length = 0;
    await lauf(leser, 12);
    if (ruf.includes("Runtime.terminateExecution") || leser.geschnitten || !/Akt 1114 \(huelle1 · probe\)/.test(leser.geschont || "")) f.push(`(6) der wartende Leser neben dem Rücktausch: Abbruch ${ruf.includes("Runtime.terminateExecution")}, geschnitten ${leser.geschnitten}, geschont ${leser.geschont}`); // prettier-ignore
    W.aus(leser);
    const innen = W.an({ autor: "huelle1", was: "eval", akt: probeAkt, schneidet: true });
    ruf.length = 0;
    await lauf(innen, 12);
    if (!ruf.includes("Runtime.terminateExecution") || !innen.geschnitten) f.push(`(6) der innere Akt derselben Probe: Abbruch ${ruf.includes("Runtime.terminateExecution")}, geschnitten ${innen.geschnitten}`); // prettier-ignore
    haelt = false;
    wartend.splice(0).forEach((ja) => ja());
    await new Promise((ja) => setImmediate(ja));
    W.aus(innen), W.aus(probe);
    if (!mutante && !(await tuerWacheSelbsttest("Heilung dem Leser")).length) f.push("Mutante (der Wechsel der Folge wird nicht erkannt, der wartende Leser trägt die Heilung) blieb grün"); // prettier-ignore
    return f;
}
// DER PORT VOR DER WELT (tuer3 8.12.; Radeon 18:24: die Wiederkehr 361208 der Folge öffnete erst ihren Chrome mit einer ganzen Welt und
// fand dann den Port beim Übergabe-Kind 384328 — EADDRINUSE im Log, ein zweites Fenster der Werkstatt, das erst nach Minuten fiel): ein
// Start ohne Übergabe HÄLT seinen Port, bevor er einen Browser, ein Profil oder einen Schein berührt — ist er belegt, endet der Start
// ohne Chrome. Bis die Steuer lauscht, schließt der Halter jede Verbindung sofort (ECONNRESET: „die Tür steht noch nicht“ wie bei jedem
// Start — der Rauch und jeder Wartende fragen weiter; nie ein ECONNREFUSED, das die Folge als Tod läse und neben ihr wiederbelebte). Band:
// systemd socket activation (freedesktop.org, sd_listen_fds) — der Sockel ist gebunden, bevor der Dienst startet; ein zweiter Start findet
// ihn in 0 Schritten belegt statt nach seinem Aufbau. → { frei() } oder wirft beim Namen
function portVorWelt(port, host = "127.0.0.1") {
    return new Promise((ja, nein) => {
        const offen = new Set();
        const srv = require("net").createServer((s) => s.destroy());
        srv.on("connection", (s) => (offen.add(s), s.on("close", () => offen.delete(s))));
        srv.once("error", (e) => nein(e && e.code === "EADDRINUSE" ? new Absage(`start: der Port :${port} gehört schon einer Tür — dieser Start (Prozess ${process.pid}) endet, bevor ein Chrome entsteht`, { hilfe: "" }) : e)); // prettier-ignore
        srv.listen(port, host, () => ja({ frei: () => new Promise((r) => (srv.close(() => r()), offen.forEach((s) => s.destroy()))) }));
    });
}
// der Selbsttest am Täter (Millisekunden, ohne Chrome): ein gehaltener Port weist den zweiten Start ab, bevor er etwas baut; der Halter
// schließt jede Verbindung (ECONNRESET); frei gegeben, lauscht die Steuer am selben Port → [Fehler]
async function portVorWeltSelbsttest() {
    const f = [];
    const p = await new Promise((r) => { const s = require("net").createServer().listen(0, "127.0.0.1", () => { const n = s.address().port; s.close(() => r(n)); }); }); // prettier-ignore
    let halt = null;
    try {
        halt = await portVorWelt(p);
        const zweit = await portVorWelt(p).then((h) => (h.frei(), null), (e) => e);
        if (!zweit || !/bevor ein Chrome entsteht/.test(zweit.message)) f.push(`der zweite Start am gehaltenen Port :${p} lief weiter: ${zweit && zweit.message}`);
        const a = await new Promise((r) => http.get({ host: "127.0.0.1", port: p, path: "/akt", agent: false }, (res) => (res.resume(), r({ code: res.statusCode }))).on("error", (e) => r({ code: e.code }))); // prettier-ignore
        if (a.code !== "ECONNRESET") f.push(`der Halter antwortet ${a.code} statt ECONNRESET — ein Wartender (Rauch, Folge) liest es als Antwort oder als Tod`); // prettier-ignore
        await halt.frei();
        halt = null;
        const s = http.createServer();
        await new Promise((ja, nein) => (s.once("error", nein), s.listen(p, "127.0.0.1", ja))).catch((e) => f.push(`nach frei() lauscht die Steuer nicht: ${e.code}`)); // prettier-ignore
        await new Promise((r) => s.close(() => r()));
    } catch (e) {
        f.push(`portVorWelt warf: ${e.message}`);
    } finally {
        if (halt) await halt.frei();
    }
    return f;
}

Object.assign(WERKBANK_NAMEN, { tuerWacheSelbsttest, portVorWelt, portVorWeltSelbsttest }); // prettier-ignore
module.exports = { binden: () => { ({ Absage, WACHE, http, tuerWache } = WERKBANK_NAMEN); } }; // prettier-ignore
