"use strict";
// ═══ DER PLATZ LEBT NUR MIT SEINEM MACHER (tuer3 8.12.; Schöpfer ≈ 16:45: „in der masteransicht scheinen dinge aktiv zu bleiben obwohl
// fertig, einige macher auf beiden werkbänke gleichzeitig angezeigt“) ═══ Bis hier lebte ein Platz eine Stunde nach dem letzten Kontakt
// (HEIM.lebtS) — raum1 (gestoppt), tuer2 (gelandet) und patina4 (beendet) zählten in der Last, schnee6 nach seiner Landung, weil A an der
// Runde scheiterte. Jetzt ist der Agent selbst das Lebenszeichen: sein Transkript (scripts/lib/haushalt.cjs `transkriptSuche`) — endet es
// mit einer Antwort ohne Werkzeug (`stop_reason` end_turn), ist der Agent fertig; schweigt es länger als PLATZ.stillMs, ist er tot. Band:
// Kubernetes Node Lease (kubernetes.io, Leases / Node Status): die Erneuerung alle 10 s, NotReady nach 40–50 s ohne sie = das 4- bis
// 5-Fache; die längste Erneuerung eines Agenten ist EIN Werkzeug-Ruf (Deckel 600 s) → 600 s + 2 min. Landung und `schritt A` schließen
// den Platz ohne Warten (werkbank.cjs `platzEnde`).
// DER KOPF LÄDT NUR, WAS ER LIEST (platz7 10.12., Schlange A21; Nielsen 1993: 0,1 s gilt als sofort): das Urteil tot/lebt ist ein eigenes
// Blatt ohne das Brief-Buch — der Kopf JEDER Antwort (scripts/lib/werkbank-wort-griff.cjs `worteKopf`) fragt es je Wort an einen
// fremden Macher; bis hier lud er dafür brief.cjs mit schritt.cjs (≈ 0,1 s kalt im Faden der Hand, je Griff). brief.cjs reicht es weiter.
const fs = require("fs");
const PLATZ = Object.freeze({ stillMs: 12 * 60e3, schwanzB: 256 * 1024, merkeMs: 20e3, fensterMs: 24 * 3600e3 }); // ohne Transkript binnen 24 h urteilt der Kontakt der Tür (≤ 1 h, HEIM.lebtS)
// (rein) das Ende eines Transkripts: die letzten Zeilen → true, wenn die jüngste Antwort des Agenten ohne Werkzeug endete
function transkriptEndet(zeilen) {
    for (let i = zeilen.length - 1; i >= 0; i--) {
        let o = null;
        try {
            o = JSON.parse(zeilen[i]);
        } catch {
            continue;
        }
        if (o && o.type === "assistant" && o.message) return o.message.stop_reason === "end_turn";
        // DER GESTOPPTE AGENT (tuer4; Koordinator 20:40: rad1 stand nach seinem Stopp 20:22 als lebend an der OMEN — sein Transkript endet
        // mit dem Wort der Hülle „[Request interrupted by user…]“, nie mit end_turn, und galt bis PLATZ.stillMs als arbeitend): die
        // Unterbrechung ist das Ende; weckt ihn sein Koordinator, steht danach ein neues Wort an ihn und er lebt wieder
        if (o && o.type === "user" && o.message && Array.isArray(o.message.content) && o.message.content.some((c) => c && c.type === "text" && /^\[Request interrupted by user/.test(String(c.text || "")))) return true; // prettier-ignore
        if (o && o.type === "user") return false; // eine Antwort eines Werkzeugs oder ein Wort an ihn: er arbeitet
    }
    return false;
}
// (rein) `t` { ms, ende } das Transkript oder null (der Macher lebt nicht an diesem Gerät) → { lebt, grund } — ohne Transkript urteilt
// der Kontakt der Tür wie bis hier
function platzLebt(t, jetzt, e = null) {
    if (!t) return { lebt: true, grund: "kein Transkript an diesem Gerät" };
    // (A18) `e` der Stand der Tür: wer auf seine eigene Landung wartet, lebt, auch wenn sein Transkript endete (`landeLaeuft`); ohne
    // Stand (der Kopf der Worte) braucht das Urteil das Schritt-Buch nicht
    if (e && require("./schritt.cjs").landeLaeuft(e, jetzt)) return { lebt: true, grund: `seine Landung läuft seit ${Math.round((jetzt - e.letzt.landet) / 1000)} s` }; // prettier-ignore
    // ein end_turn ist das Ende der Arbeit — ein Unter-Agent, der antwortet, ist fertig oder ruht, bis sein Koordinator ihn weckt (Koordinator
    // 19:00: licht1, gelandet, zählte 12 min weiter in der Last der Radeon). Weckt er ihn, öffnet sein erster Ruf den Platz an derselben Tür
    // wieder (welt-boot `heimWieder`, tuer3) — der falsche Tod von schnee8 18:2x kostete die Heim-Datei, nie mehr den Platz
    if (t.ende) return { lebt: false, grund: `der Agent endete vor ${Math.round((jetzt - t.ms) / 60e3)} min` };
    if (jetzt - t.ms > PLATZ.stillMs) return { lebt: false, grund: `der Agent schweigt seit ${Math.round((jetzt - t.ms) / 60e3)} min (Grenze ${PLATZ.stillMs / 60e3})` }; // prettier-ignore
    return { lebt: true, grund: "" };
}
// (liest) das Transkript eines Machers → { ms, ende } | null, gemerkt PLATZ.merkeMs je Name (der Wächter fragt in jedem Takt); gefunden
// über die EINE Suche (scripts/lib/haushalt.cjs `transkriptSuche`, platz6 A21 — der Gang über alle 4 474 Transkripte der Radeon kostete
// jeden Griff mit einem Wort an einen fremden Macher 0,7 s im Kopf der Worte)
const platzGemerkt = new Map();
function platzVon(name, jetzt = Date.now()) {
    const m = platzGemerkt.get(name);
    // (platz8, A134) der Schlüssel des Gemerkten trägt die Zeit seines Transkripts: schrieb der Agent seit dem Merken (sein Ende), liest
    // EIN stat + der Schwanz derselben Datei neu — so fällt die Pacht eines Geendeten im nächsten Takt der Tür, nicht 20 s später
    if (m && jetzt - m.um < PLATZ.merkeMs && !(m.v && m.v.datei && mtimeVon(m.v.datei) !== m.v.ms)) return m.v;
    if (m && m.v && m.v.datei && jetzt - m.um < PLATZ.merkeMs) return platzMerken(name, { f: m.v.datei }, jetzt);
    return platzMerken(name, require("./haushalt.cjs").transkriptSuche(name, { fensterMs: PLATZ.fensterMs, jetzt }), jetzt);
}
// (platz7, A21) die Transkripte vieler Macher in EINEM Gang (`transkriptSuche` mit Liste) — danach antwortet `platzVon` aus dem Gemerkten
function platzeVorab(namen, jetzt = Date.now()) {
    const offen = namen.filter((n) => { const m = platzGemerkt.get(n); return !(m && jetzt - m.um < PLATZ.merkeMs); }); // prettier-ignore
    if (!offen.length) return;
    const karte = require("./haushalt.cjs").transkriptSuche(offen, { fensterMs: PLATZ.fensterMs, jetzt });
    for (const n of offen) platzMerken(n, karte.get(String(n).toLowerCase()) || null, jetzt);
}
function mtimeVon(f) {
    try {
        return fs.statSync(f).mtimeMs;
    } catch {
        return -1;
    }
}
function platzMerken(name, t, jetzt) {
    let v = null;
    try {
        const f = t && t.f;
        if (f) {
            const st = fs.statSync(f);
            const fd = fs.openSync(f, "r");
            const n = Math.min(st.size, PLATZ.schwanzB);
            const b = Buffer.alloc(n);
            fs.readSync(fd, b, 0, n, st.size - n);
            fs.closeSync(fd);
            v = { ms: st.mtimeMs, ende: transkriptEndet(b.toString("utf8").split("\n")), datei: f };
        }
    } catch {
        v = null;
    }
    platzGemerkt.set(name, { um: jetzt, v });
    return v;
}
const platzTot = (name, jetzt = Date.now()) => !platzLebt(platzVon(name, jetzt), jetzt).lebt;
// die Briefe JETZT: das Brief-Buch des Geräts und die Briefe des Wort-Stroms (das Protokoll hängt nur an — ein Brief, den ein gleichzeitiges
// Schreiben des Buchs überschrieb, steht dort noch), der jüngste je Macher → { briefe, F }; (platz7 A21) `F` der eben gelesene Strom
// (der Kopf der Worte las ihn schon — bis hier las das Erbe ihn ein zweites Mal, 9 ms je Griff)
function briefeJetzt(jetzt = Date.now(), F = null) {
    const WL = require("./wort.cjs");
    let alle = {};
    try {
        alle = JSON.parse(fs.readFileSync(WL.BRIEFE_ORT, "utf8")) || {};
    } catch {
        /* das erste Blatt */
    }
    if (!F) {
        try {
            F = WL.wortLesen(jetzt);
        } catch {}
    }
    return { briefe: (F && F.briefe && WL.briefeLegen(alle, [...F.briefe.values()])) || alle, F };
}
// rein: die Zeilen, die ein Brief NENNT — Zeile 1 der fünf (das Gesetz) mit „A10 der Schlange“, „Schlange A9“, „Schlangen-Zeile B8“,
// „Schlange A3 + A8“; jede andere Kennung im Text (A3-Bericht, B1 als Wort) belegt nichts. `mutante` „jede Kennung“ nimmt jedes [AB]\d+
// → [id] in der Reihenfolge des Texts, ohne Doppel
function zeileVon(gesetz, mutante = null) {
    const t = String(gesetz || "");
    const ids = [];
    // (platz6) die Teilzeile von ZERLEGEN trägt einen Buchstaben hinter der Zahl (A5a) — bis hier las sich ihre eigene Zeile nicht
    const re = mutante === "jede Kennung" ? /\b([ABC]\d{1,4}[a-z]?)\b()/g : /\b([ABC]\d{1,4}[a-z]?)\s+der\s+Schlange\b|\bSchlangen?(?:-Zeile)?\s+([ABC]\d{1,4}[a-z]?(?:\s*(?:\+|,|und)\s*[ABC]\d{1,4}[a-z]?)*)(?![\w-])/g; // prettier-ignore
    for (const m of t.matchAll(re)) for (const id of String(m[1] || m[2]).match(/[ABC]\d{1,4}[a-z]?/g) || []) if (!ids.includes(id)) ids.push(id);
    return ids;
}
module.exports = { PLATZ, transkriptEndet, platzLebt, platzVon, platzeVorab, platzTot, briefeJetzt, zeileVon };
