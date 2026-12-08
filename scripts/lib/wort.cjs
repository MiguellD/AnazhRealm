"use strict";
// DAS WORT REIST ALS ZUSTAND (fluss 31; Koordinator 6.12. 11:06: „Kommunikation ist Zustand, nicht Post — WUNDE, FUND, WORT“): ein
// Wort (`werkbank.cjs wort "…" [--an alle|<gerät>|<macher>|<buch>] [--gesetz]`), ein Fund an einer Datei (`werkbank.cjs fund <datei>
// "…"` — an den, der sie hält) und das Wort des Schöpfers aus dem Eingabefeld des Leitstands sind EIN Ding: ein Ereignis in EINEM
// Protokoll je Gerät (`anazh-werk-worte.log`, nur angehängt — Griff, Wunden-Kopf und Wächter schreiben nebeneinander, keiner
// überschreibt den anderen). Der Wächter trägt die Faltung als `werk-wort` durch den Raum der Werkstatt (jedes Gerät mischt sie in
// sein Protokoll, die Vereinigung ist gleich gleich, in welcher Ordnung sie kommt), der Wunden-Kopf legt das Wort vor die nächste
// Antwort des Empfängers und quittiert es im selben Zug (`gelesen`, reist zurück) — der Leitstand zeigt, wer las. Ein `--gesetz`-Wort
// bleibt angeheftet, bis `wort --los <id>` es löst, und steht im Brief unter „Das Gesetz“. Band: Yjs/CRDT (Shapiro et al. 2011,
// „Conflict-free Replicated Data Types“: eine Menge, die nur wächst, konvergiert ohne Koordination); IETF RFC 3798 (Message
// Disposition Notification: die Quittung „displayed“ entsteht beim Anzeigen, nie beim Zustellen)
const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");

// textMax 400 → 900 (werk 16): die Zwischenpräsentation trägt Ort, Forderungen, Pfad und Sieger in EINEM Wort (scripts/lib/schritt.cjs
// `praesentWort`, PRAESENT.textMax) — ein A3 in einer Zeile, nie ein Anhang
const WORT = Object.freeze({ lebenMs: 3 * 24 * 3600e3, max: 120, textMax: 900, gesetzMax: 24, logMax: 512 * 1024, sendeB: 56000 });
const WORT_LOG = path.join(os.tmpdir(), "anazh-werk-worte.log");
const geraetHier = () => os.hostname().replace(/[^\w.-]/g, "-").slice(0, 40);
const buchVon = (autor) => String(autor || "").replace(/\d+$/, "");
// eslint-disable-next-line no-control-regex
const T = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, n) : "");

// DAS SIEB (rein): ein Wort aus dem Raum oder vom Rand des Protokolls — Kennung, Text, Zeit Pflicht; Adressen gedeckelt
function wortSieben(w) {
    if (!w || typeof w !== "object") return null;
    const id = typeof w.id === "string" && /^[0-9a-f]{10}$/.test(w.id) ? w.id : null;
    const text = T(w.text, WORT.textMax);
    const um = Number(w.um);
    if (!id || !text || !Number.isFinite(um)) return null;
    const an = (Array.isArray(w.an) ? w.an : [w.an]).map((x) => T(x, 100)).filter(Boolean).slice(0, 8);
    const datei = T(w.datei, 160);
    return { id, von: T(w.von, 40) || "?", geraet: T(w.geraet, 40) || "?", an: an.length ? an : ["alle"], text, um, ...(w.gesetz === true ? { gesetz: true } : {}), ...(w.stoss === true ? { stoss: true } : {}), ...(datei ? { datei } : {}) }; // prettier-ignore
}
const wer = (autor, geraet) => `${T(autor, 40) || "?"}@${T(geraet, 40) || "?"}`;

// EIN NEUES WORT (rein bis auf die Kennung): die Kennung trägt Gerät, Sender, Zeit und Text
// `stoss`: das Wort weckt den wartenden Lese-Ruf (`werkbank.cjs wort --warte`) — nur seltene, wahre Anlässe (die rote Kachel)
function wortNeu({ von, geraet, an, text, gesetz, datei, stoss }, jetzt) {
    const id = crypto.createHash("sha1").update(`${geraet}\0${von}\0${jetzt}\0${text}`).digest("hex").slice(0, 10);
    return wortSieben({ id, von, geraet, an, text, um: jetzt, gesetz: gesetz === true, stoss: stoss === true, datei });
}

// DIE FALTUNG (rein): Ereignis-Zeilen → { worte: Map id → Wort, gelesen: Map id → Map wer → um, los: Set }. Abgelaufen fällt ein
// Wort nach WORT.lebenMs (ein Gesetz nie), gelöst fällt es ganz; bleiben höchstens WORT.max Worte und WORT.gesetzMax Gesetze (die jüngsten)
function wortFalten(ereignisse, jetzt) {
    const F = { worte: new Map(), gelesen: new Map(), los: new Set() };
    for (const e of ereignisse) wortEinlegen(F, e);
    for (const id of F.los) F.worte.delete(id);
    const alle = [...F.worte.values()].sort((a, b) => b.um - a.um);
    const bleibt = new Set([
        ...alle.filter((w) => w.gesetz).slice(0, WORT.gesetzMax),
        ...alle.filter((w) => !w.gesetz && jetzt - w.um < WORT.lebenMs).slice(0, WORT.max),
    ].map((w) => w.id)); // prettier-ignore
    for (const id of [...F.worte.keys()]) if (!bleibt.has(id)) F.worte.delete(id);
    for (const id of [...F.gelesen.keys()]) if (!F.worte.has(id)) F.gelesen.delete(id);
    return F;
}
function wortEinlegen(F, e) {
    if (!e || typeof e !== "object") return false;
    if (e.w) {
        const w = wortSieben(e.w);
        if (!w || F.worte.has(w.id)) return false;
        F.worte.set(w.id, w);
        return true;
    }
    if (typeof e.g === "string" && /^[0-9a-f]{10}$/.test(e.g) && typeof e.wer === "string" && Number.isFinite(Number(e.um))) {
        const g = F.gelesen.get(e.g) || F.gelesen.set(e.g, new Map()).get(e.g);
        const k = T(e.wer, 82);
        if (!k || g.has(k)) return false;
        g.set(k, Number(e.um));
        return true;
    }
    if (typeof e.los === "string" && /^[0-9a-f]{10}$/.test(e.los) && !F.los.has(e.los)) return F.los.add(e.los), true;
    return false;
}

// das Protokoll des Geräts lesen (eine Datei, kein git) und falten
function wortLesen(jetzt = Date.now(), datei = WORT_LOG) {
    let t = "";
    try {
        t = fs.readFileSync(datei, "utf8");
    } catch {
        /* noch kein Wort an diesem Gerät */
    }
    const ev = [];
    for (const z of t.split("\n"))
        if (z)
            try {
                ev.push(JSON.parse(z));
            } catch {
                /* eine halb geschriebene Zeile zählt nicht */
            }
    return wortFalten(ev, jetzt);
}
// Ereignisse anhängen (nie ersetzen: jeder Schreiber hängt nur an)
function wortAnhaengen(ereignisse, datei = WORT_LOG) {
    if (!ereignisse.length) return 0;
    fs.appendFileSync(datei, ereignisse.map((e) => JSON.stringify(e)).join("\n") + "\n");
    return ereignisse.length;
}
// DER WÄCHTER VERDICHTET das Protokoll, wenn es WORT.logMax überschreitet: die Faltung als Ereignisse, umbenannt (nie halb gelesen)
function wortVerdichten(jetzt = Date.now(), datei = WORT_LOG) {
    let st = null;
    try {
        st = fs.statSync(datei);
    } catch {
        return false;
    }
    if (st.size <= WORT.logMax) return false;
    const F = wortLesen(jetzt, datei);
    const S = wortStand(F);
    const ev = [...S.worte.map((w) => ({ w })), ...Object.entries(S.gelesen).flatMap(([g, m]) => Object.entries(m).map(([k, um]) => ({ g, wer: k, um }))), ...S.los.map((id) => ({ los: id }))]; // prettier-ignore
    fs.writeFileSync(datei + ".neu", ev.map((e) => JSON.stringify(e)).join("\n") + (ev.length ? "\n" : ""));
    fs.renameSync(datei + ".neu", datei);
    return true;
}

// DER STAND ZUM REISEN (rein): die Faltung als Daten, gedeckelt auf WORT.sendeB (die ältesten Worte ohne Gesetz fallen zuerst)
function wortStand(F) {
    const worte = [...F.worte.values()].sort((a, b) => (b.gesetz ? 1 : 0) - (a.gesetz ? 1 : 0) || b.um - a.um);
    const S = () => ({ worte, gelesen: Object.fromEntries(worte.filter((w) => F.gelesen.has(w.id)).map((w) => [w.id, Object.fromEntries(F.gelesen.get(w.id))])), los: [...F.los].slice(-200) }); // prettier-ignore
    let s = S();
    while (worte.length && JSON.stringify(s).length > WORT.sendeB) (worte.pop(), (s = S()));
    return s;
}
// EIN FREMDER STAND (rein): die Ereignisse, die dieses Gerät noch nicht trägt — der Rufer hängt sie an
function wortMischen(F, s) {
    const neu = [];
    const probe = { worte: new Map(F.worte), gelesen: new Map([...F.gelesen].map(([k, m]) => [k, new Map(m)])), los: new Set(F.los) };
    const lege = (e) => wortEinlegen(probe, e) && neu.push(e);
    if (!s || typeof s !== "object") return neu;
    for (const w of Array.isArray(s.worte) ? s.worte.slice(0, 2 * WORT.max) : []) lege({ w });
    for (const [g, m] of Object.entries(s.gelesen && typeof s.gelesen === "object" ? s.gelesen : {}).slice(0, 2 * WORT.max))
        for (const [k, um] of Object.entries(m && typeof m === "object" ? m : {}).slice(0, 64)) lege({ g, wer: k, um });
    for (const id of Array.isArray(s.los) ? s.los.slice(0, 400) : []) lege({ los: id });
    return neu.filter((e) => !e.w || !probe.los.has(e.w.id));
}

// AN WEN (rein): `ich` = { autor, geraet, namen: [Zweig, Baum], dateien: [offen und gelandet im eigenen Baum] } — ein Wort an „alle“,
// an das Gerät, an den Macher, an sein Buch (der Name ohne Ziffer) oder an einen seiner Namen; ein Fund zudem an jeden, dessen Baum
// die Datei offen hält oder zuletzt landete. Das eigene Wort kommt nie zum Sender zurück. `koordinator@<gerät>` (werk 14, die rote
// Kachel): der Koordinator DIESES Geräts — wer `wort --warte` hängt (`ich.koordinator`), oder ein Name aus EINEM Wort ohne Ziffer und
// Strich („koordinator“, „omen“, „gtx“, „meister“; ein Macher trägt eine Ziffer, die Studios des OMEN einen Strich), nie ein Werkzeug
const WERKZEUG_NAMEN = new Set(["folge", "buch", "nachreicher", "andon", "schoepfer", "studio", "unbenannt", "halter"]);
const istKoordinator = (ich) => ich.koordinator === true || (/^[a-z]+$/.test(String(ich.autor)) && !WERKZEUG_NAMEN.has(ich.autor));
function wortAnMich(w, ich) {
    if (w.von === ich.autor && w.geraet === ich.geraet) return false;
    const koord = istKoordinator(ich) && w.an.some((a) => a.toLowerCase() === `koordinator@${ich.geraet}`.toLowerCase()); // prettier-ignore
    if (koord) return true;
    const adr = new Set(["alle", ich.geraet, ich.autor, buchVon(ich.autor), ...(ich.namen || [])].filter(Boolean).map((x) => String(x).toLowerCase())); // prettier-ignore
    if (w.an.some((a) => adr.has(a.toLowerCase()))) return true;
    return !!(w.datei && (ich.dateien || []).includes(w.datei));
}
// die ungelesenen Worte an mich, älteste zuerst
function wortFuer(F, ich) {
    const k = wer(ich.autor, ich.geraet);
    return [...F.worte.values()].filter((w) => wortAnMich(w, ich) && !(F.gelesen.get(w.id) || new Map()).has(k)).sort((a, b) => a.um - b.um); // prettier-ignore
}
// die angehefteten Gesetze an mich (gelesen oder nicht) — der Brief druckt sie unter „Das Gesetz“
function wortGesetze(F, ich) {
    return [...F.worte.values()].filter((w) => w.gesetz && (w.von !== ich.autor || w.geraet !== ich.geraet ? wortAnMich(w, ich) : true)).sort((a, b) => a.um - b.um); // prettier-ignore
}
// TAUB MISST DEN STOSS, NIE DIE POST (werk 18; die Tafel der Nacht 7.12.: „GERÄT DESKTOP-23QVBVH ROT — taub — 1 Worte ungelesen“ für
// [0b29ace94b], ein Wort ohne Stoß — „einheit17 gelandet …“ —, das weder `wort` noch `wort --warte` je quittierte; das „Doppel“
// [58144d2234] ging an den OMEN, nicht an die GTX: 0 Doppel in 120 Worten des Protokolls): taub ist ein Koordinator, den der Stoß nicht
// erreicht — das älteste Wort MIT Stoß an `koordinator@<gerät>` der letzten 3 h, das dort kein Name ohne Ziffer quittierte. Ein Wort ohne
// Stoß ist Post, kein Alarm: es steht vorn in seiner nächsten Antwort. Es fiel die Regel, die taub an der Zahl ungelesener Kennungen
// jeder Art maß. Band: Beyer et al. 2016 (Google SRE, Kap. 6: jeder Ruf muss eine Handlung verlangen — sonst wird er gestrichen);
// Sendelbach & Funk 2013 (AACN Adv Crit Care 24(4):378–86, Alarm-Müdigkeit: wer falsch gerufen wird, hört nicht mehr hin; Drew et al.
// 2014: 89,5 % der Arrhythmie-Alarme einer Intensivstation falsch). → { n, um } des ältesten ungehörten Stoßes oder null
function wortTaub(F, geraet, jetzt) {
    const an = `koordinator@${geraet}`.toLowerCase();
    const hier = `@${geraet}`.toLowerCase();
    const offen = [...F.worte.values()].filter((w) => w.stoss && jetzt - w.um < 3 * 3600e3 && w.an.some((x) => x.toLowerCase() === an) && ![...(F.gelesen.get(w.id) || new Map()).keys()].some((k) => k.toLowerCase().endsWith(hier) && !/\d@/.test(k))); // prettier-ignore
    return offen.length ? { n: offen.length, um: Math.min(...offen.map((w) => w.um)) } : null;
}
const vor = (um, jetzt) => {
    const s = Math.max(0, Math.round((jetzt - um) / 1000));
    return s < 60 ? "eben" : s < 3600 ? `vor ${Math.round(s / 60)} min` : `vor ${Math.round(s / 360) / 10} h`;
};
// EINE ZEILE vor der Antwort: Art · Sender · Alter · Text — die Kennung, damit `wort --los` ein Gesetz lösen kann
function wortZeile(w, jetzt) {
    const art = w.gesetz ? "GESETZ" : w.datei ? `FUND ${w.datei}` : "WORT";
    return `${art} von ${w.von}@${w.geraet} ${vor(w.um, jetzt)} [${w.id}]: ${w.text}`;
}
// FÜR DEN LEITSTAND (rein): die jüngsten Worte mit ihren Lesern — Gesetze zuerst
function wortLeitstand(F, n = 12) {
    const alle = [...F.worte.values()].sort((a, b) => (b.gesetz ? 1 : 0) - (a.gesetz ? 1 : 0) || b.um - a.um).slice(0, n);
    return alle.map((w) => ({ id: w.id, von: w.von, geraet: w.geraet, an: w.an, text: w.text, um: w.um, gesetz: !!w.gesetz, datei: w.datei || null, gelesen: [...(F.gelesen.get(w.id) || new Map()).keys()].slice(0, 12) })); // prettier-ignore
}

// EIN GESETZ GILT ERST VERKÜNDET (werk 16; Schöpfer 6.12. ≈ 22:10: „werden wir driften durch die änderung der champion.md oder robuster
// dadurch?“ — 15 Köpfe änderten champion.md in 14 Tagen, 124 → 167 Zeilen, kein Koordinator las eine Änderung, bevor sie galt): landet ein
// Kopf eine Änderung am Gesetz der Macher (`.claude/agents/champion.md`, CLAUDE.md), legt `lande` EIN Wort mit Stoß an die Koordinatoren
// aller gehörten Geräte — Datei, Zeilen +/−, die neuen Zeilen selbst. Band: Art. 82 GG (ein Gesetz tritt erst mit der Verkündung in
// Kraft — niemand ist an eine Regel gebunden, die keiner bekanntgab); Readback in der Luftfahrt (ICAO Doc 4444 §4.5.7.5: die Anweisung
// gilt erst, wenn sie zurückgelesen ist) — hier ist das Zurücklesen die Quittung `g` im Protokoll. `d` = [{ datei, plus, minus, neu: [Zeile],
// kopf }] — `kopf` ist der Kopf, der DIESE Datei zuletzt änderte (nie die Spitze der Linie: am 6.12. nannte das erste Wort de674e9aff, den
// Kopf der Quelltext-Wand, statt 6ac941d1 — wer dem Griff folgte, las das falsche Diff); `kopf` am Ruf ist nur der Ersatz
const GESETZ_DATEIEN = Object.freeze([".claude/agents/champion.md", "CLAUDE.md"]);
function verkuendung(autor, kopf, d, geraete) {
    if (!d.length) return null;
    const z = (s) => String(s).replace(/\s+/g, " ").trim();
    const k = (x) => String(x.kopf || kopf).slice(0, 10);
    const koepfe = [...new Set(d.map(k))];
    const teile = d.map((x) => `${x.datei} +${x.plus} −${x.minus}${x.neu.length ? `: ${x.neu.map((l) => `„${z(l).slice(0, 140)}“`).join(" ")}` : ""}`); // prettier-ignore
    const text = `GESETZ GEÄNDERT — ${autor} landete ${koepfe.join(" · ")}: ${teile.join(" · ")} — es gilt ab dem nächsten Brief; lies es, ehe ein Macher danach arbeitet (${koepfe.map((h) => `\`git show ${h} -- ${d.filter((x) => k(x) === h).map((x) => x.datei).join(" ")}\``).join(" · ")})`; // prettier-ignore
    return { an: [...new Set(geraete)].slice(0, 8).map((g) => `koordinator@${g}`), text: T(text, WORT.textMax), stoss: true };
}

// ═══ EINE WERKBANK ÜBER ALLE GERÄTE (netz1, 8.12.; Schöpfer: „die macher können die sitzung, die werkbank über p2p nutzen … wir brauchen ja
// eine stabile und geniale p2p sitzung“ · „konflikte bei parallelen arbeiter, noch nicht wie die profis sauber … mit auschecken“) ═══
// (a) DER RUF AN EINE FREMDE TÜR: `werkbank.cjs <griff> --geraet <name>` fährt den Ruf über den Raum der Werkstatt an den Wächter jenes
// Geräts (`an: <peerId>`, signaling-server.js), der Wächter ruft SEINE Tür und schickt die Antwort zurück — samt der Datei, die der Akt
// schrieb (das Bild), gepackt in Stücken; keine Claude-Sitzung am fremden Gerät. Band: Unreal Multi-User Editing (Concert: EINE Sitzung
// auf einem Server, jeder Client tritt bei, Transaktionen reisen über den Server); RFC 6455 trägt jede Länge, der Dienst deckelt
// `data` auf 65 536 Zeichen → ein Stück ≤ RAUM_RUF.stueckZ
const RAUM_RUF = Object.freeze({ stueckZ: 48000, quittungMs: 15000, dateiMax: 12 * 1024 * 1024, wege: Object.freeze(["/akt", "/status", "/bild", "/schau", "/tausch", "/schirm", "/lesen"]) }); // prettier-ignore
// die Namen der Geräte (dieselbe Tafel wie scripts/lib/brief.cjs GERAET_NAME): der Rufer nennt „omen“, „gtx“, „radeon“ oder den Rechnernamen
const GERAETE = Object.freeze({ MiguellD: "Radeon", "LAPTOP-4BN3RL0L": "OMEN", "DESKTOP-23QVBVH": "GTX" });
// (rein) `--geraet <name>` → der Rechnername, oder null für DIESES Gerät; ein unbekannter Name wirft beim Namen
function geraetAufloesen(name, hier = geraetHier()) {
    const n = String(name || "").trim().toLowerCase();
    if (!n) return null;
    const host = Object.keys(GERAETE).find((h) => h.toLowerCase() === n || GERAETE[h].toLowerCase() === n) || (/^[\w.-]{1,40}$/.test(String(name)) ? String(name) : null); // prettier-ignore
    if (!host) throw new Error(`--geraet „${name}“: kein Gerät (${Object.entries(GERAETE).map(([h, g]) => `${g.toLowerCase()} = ${h}`).join(", ")})`); // prettier-ignore
    return host.toLowerCase() === String(hier).toLowerCase() ? null : host;
}
// (rein) der Wächter jenes Geräts unter den Teilnehmern des Raums (`wache-<Rechner 20>-<pid>`, buchWache): der jüngste (zuletzt beigetreten)
const wacheVon = (host, peers) => [...peers].reverse().find((p) => typeof p === "string" && p.startsWith(`wache-${String(host).slice(0, 20)}-`)) || null; // prettier-ignore
// (rein) PACKEN: ein Wert → Stücke { i, n, z } (deflateRaw · base64), jedes ≤ RAUM_RUF.stueckZ; SAMMELN: die Stücke einer Kennung → der Wert
function rufPacken(wert) {
    const z = require("zlib").deflateRawSync(Buffer.from(JSON.stringify(wert))).toString("base64");
    const n = Math.max(1, Math.ceil(z.length / RAUM_RUF.stueckZ));
    return Array.from({ length: n }, (_, i) => ({ i, n, z: z.slice(i * RAUM_RUF.stueckZ, (i + 1) * RAUM_RUF.stueckZ) }));
}
function rufSammeln(korb, s) {
    if (!s || !Number.isInteger(s.i) || !Number.isInteger(s.n) || s.n < 1 || s.n > 4096 || s.i < 0 || s.i >= s.n || typeof s.z !== "string") return undefined; // prettier-ignore
    const k = korb.n === s.n ? korb : Object.assign(korb, { n: s.n, teile: new Array(s.n), da: 0 });
    if (k.teile[s.i] == null) (k.teile[s.i] = s.z), k.da++;
    if (k.da < k.n) return undefined;
    return JSON.parse(require("zlib").inflateRawSync(Buffer.from(k.teile.join(""), "base64"), { maxOutputLength: 1 << 26 }).toString("utf8"));
}
// (rein) die Datei, die ein Akt schrieb (`datei` oben oder im Ergebnis) — nur ein Bild oder JSON dieses Akts reist mit
const rufDatei = (o) => { const d = o && (typeof o.datei === "string" ? o.datei : o.ergebnis && typeof o.ergebnis.datei === "string" ? o.ergebnis.datei : null); return d && /\.(png|jpe?g|json)$/i.test(d) ? d : null; }; // prettier-ignore

// DER RUFER (`werkbankRuf` mit `--geraet`, scripts/lib/welt-boot.cjs): tritt dem Raum bei, findet den Wächter, schickt den Ruf, wartet auf
// die Quittung (RAUM_RUF.quittungMs — sonst lebt dort kein Wächter, beim Namen) und dann ohne Frist auf die Antwort; geht der Wächter
// fort, fällt der Ruf beim Namen. Die mitgereiste Datei liegt danach am Gerät des Rufers (`ablage`), `datei` nennt sie
function raumRuf({ broker, host, weg, nutzlast, autor, baum, ablage }) {
    if (!RAUM_RUF.wege.includes(weg)) return Promise.reject(new Error(`--geraet ${host}: der Griff ${weg} reist nicht über den Raum (nur ${RAUM_RUF.wege.join(" ")})`)); // prettier-ignore
    const id = crypto.randomBytes(6).toString("hex");
    const ich = `ruf-${geraetHier().slice(0, 20)}-${process.pid}-${id.slice(0, 4)}`;
    const ziel = nutzlast && typeof nutzlast.datei === "string" ? nutzlast.datei : null; // der Ort am Gerät des RUFERS — die fremde Tür wählt ihren
    const last = ziel ? { ...nutzlast, datei: undefined } : nutzlast || {};
    return new Promise((ja, nein) => {
        const ws = new WebSocket(broker);
        let wache = null, quittiert = false, korb = {}, frist = null; // prettier-ignore
        const ende = (fehler, wert) => {
            clearTimeout(frist);
            try {
                ws.close();
            } catch {}
            return fehler ? nein(fehler) : ja(wert);
        };
        frist = setTimeout(() => ende(new Error(`--geraet ${host}: ${wache ? `der Wächter ${wache} quittierte den Ruf ${weg} nicht in ${RAUM_RUF.quittungMs / 1000} s (sein Code trägt den Raum-Ruf noch nicht?)` : `kein Wächter von ${host} im Raum am ${broker} binnen ${RAUM_RUF.quittungMs / 1000} s`}`)), RAUM_RUF.quittungMs); // prettier-ignore
        ws.addEventListener("open", () => ws.send(JSON.stringify({ type: "join", room: "werkstatt", peerId: ich })));
        ws.addEventListener("error", () => ende(new Error(`--geraet ${host}: der Raum am ${broker} antwortet nicht`)));
        ws.addEventListener("message", (ev) => {
            let m = null;
            try {
                m = JSON.parse(String(ev.data));
            } catch {
                return;
            }
            if (m.type === "welcome" && Array.isArray(m.peers)) {
                wache = wacheVon(host, m.peers);
                if (!wache) return ende(new Error(`--geraet ${host}: kein Wächter dieses Geräts im Raum am ${broker} (Teilnehmer: ${m.peers.filter((p) => String(p).startsWith("wache-")).join(", ") || "keine Wächter"})`)); // prettier-ignore
                const teile = rufPacken({ weg, last, autor, baum });
                if (teile.length > 1) return ende(new Error(`--geraet ${host}: der Ruf ${weg} ist größer als ein Stück (${RAUM_RUF.stueckZ} Zeichen)`)); // prettier-ignore
                return ws.send(JSON.stringify({ type: "subworld-net", worldId: "werkstatt", an: wache, data: JSON.stringify({ type: "werk-ruf", pv: 1, id, von: geraetHier(), ...teile[0] }) })); // prettier-ignore
            }
            if (m.type === "peer-leave" && m.peerId === wache) return ende(new Error(`--geraet ${host}: der Wächter ${wache} verließ den Raum mitten im Ruf ${weg}`)); // prettier-ignore
            if (m.type !== "subworld-net" || m.peerId !== wache || typeof m.data !== "string") return;
            let s = null;
            try {
                s = JSON.parse(m.data);
            } catch {
                return;
            }
            if (!s || s.type !== "werk-antwort" || s.id !== id) return;
            if (s.quittung) return (quittiert = true), clearTimeout(frist);
            let w;
            try {
                w = rufSammeln(korb, s);
            } catch (e) {
                return ende(new Error(`--geraet ${host}: die Antwort ließ sich nicht entpacken — ${e.message}`));
            }
            if (w === undefined) return;
            if (w.fehler && !w.o) return ende(new Error(`--geraet ${host}: ${w.fehler}`));
            const o = w.o;
            if (w.datei && typeof w.datei.b64 === "string") {
                const aus = ziel ? path.resolve(ziel) : path.join(ablage, `fern-${String(host).toLowerCase()}-${path.basename(w.datei.name).replace(/[^\w.-]/g, "_")}`); // prettier-ignore
                fs.mkdirSync(path.dirname(aus), { recursive: true });
                fs.writeFileSync(aus, Buffer.from(w.datei.b64, "base64"));
                if (typeof o.datei === "string") o.datei = aus;
                else if (o.ergebnis && typeof o.ergebnis.datei === "string") o.ergebnis.datei = aus;
                o.fernDatei = { dort: w.datei.name, hier: aus, bytes: w.datei.bytes };
            }
            o.fern = { geraet: host, wache, quittiert, ms: w.ms };
            return ende(null, o);
        });
    });
}

// DER WÄCHTER ANTWORTET (rein bis auf das Lesen der Datei): die Antwort der eigenen Tür → die Stücke zurück; `fehler` ohne Antwort
function rufAntwort(o, fehler, ms) {
    const w = { o: o || null, ...(fehler ? { fehler: String(fehler).slice(0, 600) } : {}), ms };
    const d = rufDatei(o);
    if (d)
        try {
            const st = fs.statSync(d);
            if (st.size <= RAUM_RUF.dateiMax) w.datei = { name: d, bytes: st.size, b64: fs.readFileSync(d).toString("base64") };
            else w.o.fernDateiZuGross = `${d}: ${st.size} B über ${RAUM_RUF.dateiMax} B — sie bleibt am Gerät`;
        } catch {
            /* der Akt nannte eine Datei, die nicht da ist: die Antwort reist ohne sie */
        }
    return rufPacken(w);
}

// DER WÄCHTER BEDIENT DEN RUF (`buchWache`, und der Selbsttest am echten Dienst): `koerbe` Map id → Korb, `s` das Stück, `von` der Rufer,
// `tuerRuf(weg, last, { autor, baum })` die eigene Tür, `zurueck(daten)` sendet an den Rufer → die Zeile fürs Log, oder null (Stück fehlt noch)
async function rufBedienen(koerbe, s, von, tuerRuf, zurueck) {
    const k = koerbe.get(s.id) || koerbe.set(s.id, {}).get(s.id);
    let r;
    try {
        r = rufSammeln(k, s);
    } catch (e) {
        koerbe.delete(s.id);
        for (const t of rufAntwort(null, `der Ruf ließ sich nicht entpacken: ${e.message}`, 0)) zurueck(t);
        return `RUF von ${von}: unlesbar`;
    }
    if (r === undefined) return null;
    koerbe.delete(s.id);
    zurueck({ quittung: true });
    const t0 = Date.now();
    const autor = String(r.autor || "fern").replace(/[^\w.-]/g, "").slice(0, 40) || "fern";
    let o = null, fehler = null; // prettier-ignore
    if (!RAUM_RUF.wege.includes(r.weg)) fehler = `der Griff ${r.weg} reist nicht über den Raum`;
    else
        try {
            o = await tuerRuf(r.weg, r.last || {}, { autor, baum: `${String(r.baum || "?").slice(0, 30)}@${String(s.von || "?").slice(0, 20)}` });
        } catch (e) {
            fehler = `die Tür an ${geraetHier()}: ${e.message}`;
        }
    const teile = rufAntwort(o, fehler, Date.now() - t0);
    for (const t of teile) zurueck(t);
    return `RUF von ${autor}@${String(s.von || "?").slice(0, 40)}: ${r.weg} · ${Date.now() - t0} ms · ${teile.length} Stück${teile.length === 1 ? "" : "e"}${fehler ? ` · FEHLER ${fehler.slice(0, 160)}` : ""}`; // prettier-ignore
}
// DER SELBSTTEST AM ECHTEN DIENST (async): signaling-server.js an einem freien Port in diesem Prozess, ein Wächter `wache-<Gerät>-…` mit einer
// Attrappe der Tür, die ein Bild von 1,3 MB schreibt — `raumRuf` holt Antwort und Bild ganz; ein Gerät ohne Wächter fällt beim Namen in der
// Frist; ein Griff außerhalb der Liste (`/eval`) reist nie
async function raumRufSelbsttest() {
    const f = [];
    const port = 45000 + (process.pid % 2000);
    process.env.ANAZH_SIGNALING_PORT = String(port);
    const S = require(path.join(__dirname, "..", "..", "signaling-server.js"));
    const broker = `ws://127.0.0.1:${port}`;
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "raum-ruf-"));
    const bild = path.join(tmp, "bild-1.png");
    const bytes = crypto.randomBytes(1300000);
    fs.writeFileSync(bild, bytes);
    const W = new WebSocket(broker);
    const koerbe = new Map();
    const gerufen = [];
    try {
        await new Promise((ja, nein) => (W.addEventListener("open", ja), W.addEventListener("error", () => nein(new Error(`kein Dienst an ${broker}`))))); // prettier-ignore
        W.send(JSON.stringify({ type: "join", room: "werkstatt", peerId: "wache-TESTGERAET-1" }));
        W.addEventListener("message", (ev) => {
            const m = JSON.parse(String(ev.data));
            if (m.type !== "subworld-net") return;
            const s = JSON.parse(m.data);
            if (s.type === "werk-ruf") rufBedienen(koerbe, s, m.peerId, async (weg, last, wer) => (gerufen.push([weg, last, wer]), { datei: bild, ms: 7 }), (d) => W.send(JSON.stringify({ type: "subworld-net", worldId: "werkstatt", an: m.peerId, data: JSON.stringify({ type: "werk-antwort", pv: 1, id: s.id, ...d }) }))); // prettier-ignore
        });
        await new Promise((ja) => setTimeout(ja, 150));
        const o = await raumRuf({ broker, host: "TESTGERAET", weg: "/bild", nutzlast: { px: 1 }, autor: "netz1", baum: "AnazhRealm-diaet", ablage: tmp }); // prettier-ignore
        const hier = o.fernDatei && o.fernDatei.hier;
        if (!hier || !fs.readFileSync(hier).equals(bytes) || o.datei !== hier || o.ms !== 7 || !o.fern.quittiert) f.push(`das Bild kam nicht ganz über den Raum: ${JSON.stringify({ ...o, fern: o.fern })}`); // prettier-ignore
        if (!gerufen.length || gerufen[0][0] !== "/bild" || gerufen[0][1].px !== 1 || gerufen[0][2].autor !== "netz1" || !/^AnazhRealm-diaet@/.test(gerufen[0][2].baum)) f.push(`die Tür dort hörte den Rufer nicht beim Namen: ${JSON.stringify(gerufen)}`); // prettier-ignore
        const ohne = await raumRuf({ broker, host: "KEINGERAET", weg: "/akt", nutzlast: {}, autor: "netz1", baum: "x", ablage: tmp }).then(() => "kam an", (e) => e.message); // prettier-ignore
        if (!/kein Wächter dieses Geräts im Raum/.test(ohne)) f.push(`ein Gerät ohne Wächter: ${ohne}`);
        const ev = await raumRuf({ broker, host: "TESTGERAET", weg: "/eval", nutzlast: {}, autor: "netz1", baum: "x", ablage: tmp }).then(() => "kam an", (e) => e.message); // prettier-ignore
        if (!/reist nicht über den Raum/.test(ev) || gerufen.length !== 1) f.push(`ein /eval reiste: ${ev}`);
    } catch (e) {
        f.push(`der Raum-Ruf am echten Dienst warf: ${e.message}`);
    } finally {
        try {
            W.close();
        } catch {}
        S.server.close();
        if (S.server.closeAllConnections) S.server.closeAllConnections();
        fs.rmSync(tmp, { recursive: true, force: true });
    }
    return f;
}

// (b) AUSGECHECKT IST, WAS IM BAUM EINES LEBENDEN MACHERS GEGEN DIE LINIE GEÄNDERT IST (eine Tatsache im Raum, kein Schloss von Hand): das
// Wunden-Blatt des Wächters trägt je Baum des Geräts seine offenen Dateien mit dem Augenblick, seit dem sie offen sind (`seit`), und je
// fremdem Gerät die Bücher seiner Arbeiter mit demselben Augenblick. Halter einer Datei ist, wer sie FRÜHER öffnete; `tausch` und `lande`
// eines anderen nennen ihn im Moment der Tat und verweigern. Band: Perforce `+l` (p4 edit: „can't edit exclusive file already opened for
// edit — also opened by user@workspace“; classmethod 2025: der Block endet dort mit Exit 0 — hier Exit 1); `p4 lock` (öffnen dürfen alle,
// einreichen nur der Halter) — genau das Maß hier: ändern darf jeder, tauschen und landen nur der Halter
// `blatt` das Wunden-Blatt, `baum` der Pfad des Rufers, `buecher` [{ d, buch }] die Dateien der Tat → [{ d, buch, wer, geraet, baum, seit, meinSeit }]
function halterVon(blatt, baum, buecher, jetzt, stillMs = 120e3) {
    if (!blatt || !buecher.length) return [];
    const norm = (p) => String(p).replace(/\\/g, "/").toLowerCase();
    const ich = blatt.baeume && Object.entries(blatt.baeume).find(([p]) => norm(p) === norm(baum));
    const mein = new Map(((ich && ich[1].offen) || []).map((o) => [o.d, o.seit]));
    const meinBuch = new Map(((ich && ich[1].offen) || []).map((o) => [o.buch, o.seit]));
    const aus = [];
    for (const { d, buch } of buecher) {
        // nie gegen eine eigene Datei ohne Augenblick: wer nicht weiß, seit wann er hält, gilt als JETZT geöffnet (der Spätere)
        const meinSeit = mein.get(d) ?? meinBuch.get(buch) ?? null;
        const vor = meinSeit ?? jetzt;
        for (const [p, B] of Object.entries(blatt.baeume || {})) {
            if (norm(p) === norm(baum)) continue;
            const o = (B.offen || []).find((x) => x.d === d || x.buch === buch);
            if (o && Number.isFinite(o.seit) && o.seit < vor) aus.push({ d, buch, wer: B.name, geraet: blatt.geraet, baum: path.basename(p), seit: o.seit, meinSeit }); // prettier-ignore
        }
        for (const [g, F] of Object.entries(blatt.fremd || {})) {
            if (!F || jetzt - F.gehoert >= stillMs) continue;
            for (const a of F.arbeiter || []) {
                const s = a.seit && a.seit[buch];
                if ((a.buecher || []).includes(buch) && Number.isFinite(s) && s < vor) aus.push({ d, buch, wer: a.name, geraet: g, baum: a.baum || null, seit: s, meinSeit }); // prettier-ignore
            }
        }
    }
    return aus;
}
// (rein) die Zeile der Verweigerung — Datei, Halter, seit wann, was frei macht
function halterZeile(tat, h) {
    const t = (um) => new Date(um).toTimeString().slice(0, 5);
    const je = new Map();
    for (const x of h) je.set(x.d, [...(je.get(x.d) || []), x]);
    return `AUSGECHECKT — ${tat} verweigert: ${[...je].map(([d, l]) => `${d} hält ${[...new Set(l.map((x) => `${x.wer}@${x.geraet}${x.baum ? ` (Baum ${x.baum})` : ""} seit ${t(x.seit)}`))].join(" · ")}`).join(" · ")} — ${h.some((x) => Number.isFinite(x.meinSeit)) ? `dein Baum öffnete sie ${t(Math.min(...h.filter((x) => Number.isFinite(x.meinSeit)).map((x) => x.meinSeit)))}` : "dein Baum hält sie nicht offen"}; frei wird sie, wenn der Halter landet oder seine Änderung zurücknimmt (\`git checkout -- <datei>\` in seinem Baum)`; // prettier-ignore
}

// DER SELBSTTEST (rein, und ein Protokoll im Temp): zwei Geräte konvergieren, ein Fund findet den Halter, die Quittung reist, das
// Gesetz bleibt, das Gelöste fällt, das Eigene kommt nicht zurück, ein Bruchstück im Protokoll bricht nichts
function wortSelbsttest() {
    const f = [];
    const t = 1.8e12;
    const a = wortNeu({ von: "koordinator", geraet: "RADEON", an: ["fluss"], text: "lies zuerst die Quelle" }, t);
    const g = wortNeu({ von: "schoepfer", geraet: "RADEON", an: ["alle"], text: "die Welt ist Abnahme, nie Werktisch", gesetz: true }, t + 1); // prettier-ignore
    const d = wortNeu({ von: "holz3", geraet: "GTX", an: ["leib4"], text: "die Kehle trägt kein Band", datei: "stamm/leib.js" }, t + 2); // prettier-ignore
    // zwei Geräte, jedes mit einem Teil — nach je einem Austausch tragen beide dasselbe (die Ordnung zählt nicht)
    const R = wortFalten([{ w: a }, { w: g }], t + 10);
    const G = wortFalten([{ w: d }], t + 10);
    const zuG = wortMischen(G, wortStand(R));
    const zuR = wortMischen(R, wortStand(G));
    const R2 = wortFalten([{ w: a }, { w: g }, ...zuR], t + 10);
    const G2 = wortFalten([{ w: d }, ...zuG], t + 10);
    if ([...R2.worte.keys()].sort().join() !== [...G2.worte.keys()].sort().join() || R2.worte.size !== 3) f.push(`zwei Geräte konvergieren nicht: ${[...R2.worte.keys()]} gegen ${[...G2.worte.keys()]}`); // prettier-ignore
    if (wortMischen(R2, wortStand(G2)).length) f.push("ein zweiter Austausch trägt noch Neues (die Vereinigung ist nicht fest)");
    // an wen: fluss31 hört „fluss“ (sein Buch) und das Gesetz an alle; leib4 hört den Fund über die Adresse UND über die Datei
    const fluss = { autor: "fluss31", geraet: "RADEON", namen: ["fluss31"], dateien: [] };
    const ids = (x) => x.map((w) => w.id).join();
    if (ids(wortFuer(R2, fluss)) !== [a.id, g.id].join()) f.push(`fluss31 hört ${ids(wortFuer(R2, fluss))} statt Wort und Gesetz`);
    if (!wortFuer(G2, { autor: "relief7", geraet: "OMEN", namen: [], dateien: ["stamm/leib.js"] }).some((w) => w.id === d.id)) f.push("der Fund findet den Baum, der die Datei offen hält, nicht"); // prettier-ignore
    if (wortFuer(G2, { autor: "holz3", geraet: "GTX", namen: [], dateien: ["stamm/leib.js"] }).some((w) => w.id === d.id)) f.push("der eigene Fund kam zum Sender zurück"); // prettier-ignore
    if (wortFuer(R2, { autor: "verkehr2", geraet: "OMEN", namen: [], dateien: [] }).some((w) => w.id === a.id)) f.push("ein Wort an „fluss“ erreichte verkehr2");
    // die Quittung: gelesen an RADEON reist zu GTX, dort ist es für fluss31 gelesen, für einen anderen nicht
    const R3 = wortFalten([{ w: a }, { w: g }, ...zuR, { g: a.id, wer: "fluss31@RADEON", um: t + 20 }], t + 30);
    const G3 = wortFalten([{ w: d }, ...zuG, ...wortMischen(G2, wortStand(R3))], t + 30);
    if (wortFuer(G3, fluss).some((w) => w.id === a.id)) f.push("die Quittung reiste nicht: fluss31 hört das gelesene Wort erneut");
    if (!wortLeitstand(G3).find((w) => w.id === a.id).gelesen.includes("fluss31@RADEON")) f.push("der Leitstand nennt den Leser nicht");
    // das Gesetz bleibt nach der Lebenszeit, das Wort fällt; gelöst fällt auch das Gesetz
    const spaet = wortFalten([{ w: a }, { w: g }], t + WORT.lebenMs + 1);
    if (spaet.worte.has(a.id) || !spaet.worte.has(g.id)) f.push("nach der Lebenszeit: das Wort blieb oder das Gesetz fiel");
    if (wortFalten([{ w: g }, { los: g.id }], t).worte.has(g.id)) f.push("ein gelöstes Gesetz steht noch");
    if (ids(wortGesetze(R2, fluss)) !== g.id) f.push("der Brief findet das angeheftete Gesetz nicht");
    if (wortMischen(wortFalten([{ los: d.id }], t), { worte: [d] }).length) f.push("ein gelöstes Wort kam über den Raum zurück");
    // das Sieb: ohne Kennung, ohne Text, mit Winkeln
    if (wortSieben({ id: "zz", text: "x", um: 1 }) || wortSieben({ id: a.id, text: "", um: 1 })) f.push("das Sieb nahm ein Wort ohne Kennung oder Text");
    if (/[<>]/.test(wortSieben({ ...a, text: "<b>x</b>" }).text)) f.push("das Sieb ließ Winkel durch");
    // das Protokoll: zwei Schreiber hängen an, ein Bruchstück am Ende zählt nicht
    const datei = path.join(os.tmpdir(), `anazh-wort-selbsttest-${process.pid}.log`);
    try {
        wortAnhaengen([{ w: a }], datei);
        wortAnhaengen([{ g: a.id, wer: "x@y", um: t }], datei);
        fs.appendFileSync(datei, '{"w":{"id":"');
        const P = wortLesen(t + 5, datei);
        if (P.worte.size !== 1 || !P.gelesen.get(a.id) || !P.gelesen.get(a.id).has("x@y")) f.push("das Protokoll faltet zwei Schreiber nicht");
    } finally {
        fs.rmSync(datei, { force: true });
    }
    // die rote Kachel: an den Koordinator DIESES Geräts (nicht den eines anderen, nicht einen Macher daneben) und an den Macher selbst
    const k = wortNeu({ von: "andon", geraet: "RADEON", an: ["koordinator@RADEON", "fluss40"], text: "ROT fluss40 — 10 min", stoss: true }, t); // prettier-ignore
    const K = wortFalten([{ w: k }], t + 1);
    const hoert = (autor, geraet) => wortFuer(K, { autor, geraet, namen: [], dateien: [] }).length;
    const hoerer = [["koordinator", "RADEON"], ["omen", "RADEON"], ["omen", "OMEN"], ["takt14", "RADEON"], ["fluss40", "OMEN"], ["folge", "RADEON"], ["buch", "RADEON"], ["omen-fernost", "RADEON"]].map(([a, g]) => hoert(a, g)).join(); // prettier-ignore
    if (hoerer !== "1,1,0,0,1,0,0,0" || !K.worte.get(k.id).stoss) f.push(`das Wort der roten Kachel erreicht nicht genau den Koordinator des Geräts und den Macher, oder verliert den Stoß: ${hoerer}`); // prettier-ignore
    if (wortFuer(K, { autor: "omen-netz", geraet: "RADEON", namen: [], dateien: [], koordinator: true }).length !== 1) f.push("wer `wort --warte` hängt, hört das Wort an den Koordinator seines Geräts nicht"); // prettier-ignore
    if (!/^FUND stamm\/leib\.js von holz3@GTX eben \[[0-9a-f]{10}\]: /.test(wortZeile(d, t + 5))) f.push(`die Zeile des Funds: ${wortZeile(d, t + 5)}`); // prettier-ignore
    // die Verkündung: an den Koordinator jedes Geräts (nie an einen Macher), mit Datei, Zahl und neuer Zeile — der Koordinator der GTX hört sie
    const v = verkuendung("werk16", "abcdef12345", [{ datei: ".claude/agents/champion.md", plus: 2, minus: 1, neu: ["**E — ENTSCHEIDEN:** der Nutzwert"] }], ["RADEON", "GTX", "RADEON"]); // prettier-ignore
    const V = wortFalten([{ w: wortNeu({ von: "werk16", geraet: "RADEON", ...v }, t) }], t + 1);
    if (v.an.join() !== "koordinator@RADEON,koordinator@GTX" || !/^GESETZ GEÄNDERT — werk16 landete abcdef1234: \.claude\/agents\/champion\.md \+2 −1: „\*\*E — ENTSCHEIDEN:\*\* der Nutzwert“/.test(v.text) || wortFuer(V, { autor: "gtx", geraet: "GTX", namen: [], dateien: [] }).length !== 1 || wortFuer(V, { autor: "takt3", geraet: "GTX", namen: [], dateien: [] }).length || verkuendung("a", "b", [], ["X"]) !== null) f.push(`die Verkündung: ${JSON.stringify(v)}`); // prettier-ignore
    // TAUB (werk 18) — der Fall der GTX 7.12.: zwei Kennungen, gleicher Text, ohne Stoß, eines an den OMEN, eines an die GTX: Post, nie taub;
    // zwei gleiche Stöße an die GTX, EIN Lesen quittiert beide; der Gegenfall: ein ungehörter Stoß nach seiner Frist bleibt taub
    const txt = "einheit17 gelandet 19089461";
    const p1 = wortNeu({ von: "einheit17", geraet: "RADEON", an: ["koordinator@OMEN"], text: txt }, t);
    const p2 = wortNeu({ von: "einheit17", geraet: "RADEON", an: ["koordinator@GTX"], text: txt }, t + 1);
    const s1 = wortNeu({ von: "andon", geraet: "RADEON", an: ["koordinator@GTX"], text: "GERÄT GTX — x", stoss: true }, t + 2);
    const s2 = wortNeu({ von: "andon", geraet: "RADEON", an: ["koordinator@GTX"], text: "GERÄT GTX — x", stoss: true }, t + 3);
    const P2 = wortFalten([{ w: p1 }, { w: p2 }], t + 11 * 60e3);
    const gtx = { autor: "gtx", geraet: "GTX", namen: [], dateien: [] };
    const S2 = wortFalten([{ w: p1 }, { w: p2 }, { w: s1 }, { w: s2 }], t + 11 * 60e3);
    const gelesenS = wortFalten([{ w: s1 }, { w: s2 }, ...wortFuer(S2, gtx).map((w) => ({ g: w.id, wer: wer("gtx", "GTX"), um: t + 5 })) ], t + 11 * 60e3); // prettier-ignore
    const tb = [wortTaub(P2, "GTX", t + 11 * 60e3), wortTaub(gelesenS, "GTX", t + 11 * 60e3), wortTaub(S2, "GTX", t + 11 * 60e3)];
    if (tb[0] || tb[1] || !tb[2] || tb[2].n !== 2 || tb[2].um !== t + 2 || wortFuer(S2, gtx).length !== 3) f.push(`taub: Post ${JSON.stringify(tb[0])} · nach EINEM Lesen ${JSON.stringify(tb[1])} · Gegenfall ${JSON.stringify(tb[2])}`); // prettier-ignore
    const v2 = verkuendung("werk16", "de674e9aff00", [{ datei: ".claude/agents/champion.md", plus: 3, minus: 0, neu: [], kopf: "6ac941d1157a" }], ["RADEON"]); // prettier-ignore
    if (!/landete 6ac941d115:/.test(v2.text) || !v2.text.includes("`git show 6ac941d115 -- .claude/agents/champion.md`") || v2.text.includes("de674e9aff")) f.push(`die Verkündung nennt den Kopf der Spitze statt den der Datei: ${v2.text}`); // prettier-ignore
    // (a) DER RUF AN EINE FREMDE TÜR: der Name findet das Gerät (Name der Tafel, Rechnername, dieses Gerät → null), der Wächter den jüngsten
    // Teilnehmer seines Rechners; ein Bild von 1,3 MB reist in Stücken ≤ RAUM_RUF.stueckZ und kommt in jeder Ordnung ganz an
    if (geraetAufloesen("omen", "MiguellD") !== "LAPTOP-4BN3RL0L" || geraetAufloesen("Radeon", "MiguellD") !== null || geraetAufloesen("DESKTOP-23QVBVH", "MiguellD") !== "DESKTOP-23QVBVH") f.push("geraetAufloesen nennt das Gerät nicht"); // prettier-ignore
    if (wacheVon("LAPTOP-4BN3RL0L", ["wache-MiguellD-1", "wache-LAPTOP-4BN3RL0L-7", "w-x", "wache-LAPTOP-4BN3RL0L-9"]) !== "wache-LAPTOP-4BN3RL0L-9" || wacheVon("DESKTOP-23QVBVH", ["wache-MiguellD-1"]) !== null) f.push("wacheVon findet den jüngsten Wächter des Geräts nicht"); // prettier-ignore
    const bildB = crypto.randomBytes(1300000).toString("base64");
    const st = rufPacken({ o: { datei: "C:/x/bild-1.png", ms: 4 }, datei: { name: "bild-1.png", b64: bildB } });
    const korb = {};
    let zurueck;
    for (const s of [...st].reverse()) zurueck = rufSammeln(korb, s) ?? zurueck;
    if (st.length < 2 || st.some((s) => s.z.length > RAUM_RUF.stueckZ) || !zurueck || zurueck.datei.b64 !== bildB || zurueck.o.ms !== 4) f.push(`die Stücke des Bilds kommen nicht ganz an (${st.length} Stücke)`); // prettier-ignore
    if (rufSammeln({}, { i: 5, n: 2, z: "x" }) !== undefined || rufDatei({ ergebnis: { datei: "a/b.png" } }) !== "a/b.png" || rufDatei({ datei: "a.exe" }) !== null) f.push("das Sieb der Stücke oder der Datei"); // prettier-ignore
    // (b) AUSGECHECKT: jung1 öffnete stamm/kreatur-leib.js 10:00 am selben Gerät, netz1 11:00 → netz1 verweigert, jung1 frei; dazu ein Kern am
    // OMEN (still ≥ 120 s fällt er); ohne Augenblick gilt die eigene Datei als jetzt geöffnet
    const T0 = Date.parse("2026-12-08T10:00:00");
    const blatt = { geraet: "MiguellD", baeume: { "C:/b/jung": { name: "jung1", offen: [{ d: "stamm/kreatur-leib.js", buch: "stamm/kreatur-leib.js", seit: T0 }] }, "C:/b/netz": { name: "netz1", offen: [{ d: "stamm/kreatur-leib.js", buch: "stamm/kreatur-leib.js", seit: T0 + 3600e3 }, { d: "worlds/x/a.js", buch: "worlds/x", seit: T0 + 3600e3 }] } }, fremd: { "LAPTOP-4BN3RL0L": { gehoert: T0 + 7200e3 - 5e3, arbeiter: [{ name: "omen-tier", baum: "AnazhRealm-t", buecher: ["worlds/x"], seit: { "worlds/x": T0 + 1800e3 } }] }, "DESKTOP-23QVBVH": { gehoert: T0, arbeiter: [{ name: "gtx1", buecher: ["worlds/x"], seit: { "worlds/x": T0 } }] } } }; // prettier-ignore
    const J = T0 + 7200e3;
    const hn = halterVon(blatt, "C:\\b\\netz", [{ d: "stamm/kreatur-leib.js", buch: "stamm/kreatur-leib.js" }, { d: "worlds/x/a.js", buch: "worlds/x" }], J);
    const hj = halterVon(blatt, "C:/b/jung", [{ d: "stamm/kreatur-leib.js", buch: "stamm/kreatur-leib.js" }], J);
    const zn = halterZeile("tausch", hn);
    if (hn.map((x) => `${x.wer}@${x.geraet}`).join() !== "jung1@MiguellD,omen-tier@LAPTOP-4BN3RL0L" || hj.length || !/^AUSGECHECKT — tausch verweigert: stamm\/kreatur-leib\.js hält jung1@MiguellD \(Baum jung\) seit 10:00 · worlds\/x\/a\.js hält omen-tier@LAPTOP-4BN3RL0L \(Baum AnazhRealm-t\) seit 10:30 — dein Baum öffnete sie 11:00/.test(zn)) f.push(`der Halter: netz1 ${JSON.stringify(hn.map((x) => x.wer))}, jung1 ${hj.length} · ${zn}`); // prettier-ignore
    if (halterVon(blatt, "C:/b/neu", [{ d: "stamm/kreatur-leib.js", buch: "stamm/kreatur-leib.js" }], J).length !== 2) f.push("ein Baum ohne Augenblick gilt nicht als der Spätere"); // prettier-ignore
    if (!/ — dein Baum hält sie nicht offen;/.test(halterZeile("tausch", halterVon(blatt, "C:/b/neu", [{ d: "stamm/kreatur-leib.js", buch: "stamm/kreatur-leib.js" }], J)))) f.push("wer die Datei nicht hält, liest keinen eigenen Augenblick"); // prettier-ignore
    return f;
}

module.exports = { RAUM_RUF, GERAETE, geraetAufloesen, wacheVon, rufPacken, rufSammeln, rufDatei, raumRuf, rufAntwort, rufBedienen, raumRufSelbsttest, halterVon, halterZeile, GESETZ_DATEIEN, verkuendung, WORT, WORT_LOG, geraetHier, wortTaub, wortNeu, wortSieben, wortFalten, wortLesen, wortAnhaengen, wortVerdichten, wortStand, wortMischen, wortFuer, wortGesetze, wortZeile, wortLeitstand, wortSelbsttest, wer }; // prettier-ignore
