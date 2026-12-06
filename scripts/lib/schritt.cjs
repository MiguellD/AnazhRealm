"use strict";
// DER IPERKA-STAND JE MACHER AN DER TÜR (brief1, 5.12.; Schöpfer ≈ 23:33: „wir sehen direkt in welchem buchstaben von IPERKA er ist, wie
// lange an seinem projektschritt, und gesamtaufgabe? dann merken wir auch wen ein schritt länger als üblich“): reine Funktionen über dem
// Gedächtnis der Tür (`tuer.schritte`: Autor → Eintrag). I · P · E · A nennt der Macher mit EINEM Ruf (`werkbank.cjs schritt <B> "…"`);
// R und K liest die Tür ohne Ruf aus seinen Tausch-Akten (der erste Zug nach E ist R, jeder weitere ein Versuch in K mit seinem Urteil);
// `lande` ist A. Drei Züge in Folge ohne Ziel stellen den Stand auf „A?“ und legen EINE Zeile vor seine nächste Antwort — keine Wand,
// der Macher arbeitet weiter. Ein fehlender Ruf bleibt „?“, nie ein geratener Buchstabe. „Länger als üblich“ ist ein Feld, kein Alarm:
// über dem Doppelten des Tages-Medians dieses Buchstabens (für I zusätzlich über einem Zehntel des Tages-Medians einer ganzen Aufgabe,
// champion.md IPERKA). Band: Haynes et al., NEJM 2009 — die Checkliste an den Übergängen (sign in · time out · sign out): Tod 1,5 → 0,8 %;
// Ericsson & Simon 1993 (Protokoll-Analyse: das Wort beim Übergang, nicht im Nachhinein)
// EIN BEENDETER MACHER VERLÄSST DAS FELD (brief2 6.12.: `brief1` stand 6 248 s in „K“, `takt1` 3 630 s — beide lange beendet): ohne
// Kontakt (Ruf, Zug, Akt an der Tür) seit `fortMs` fällt der Eintrag; nach „A“ (gelandet) steht er noch `aMs` — dieselben Schranken wie
// der Wächter für den Arbeiter (scripts/werkbank.cjs WERK.arbeitMs = 1 h, WERK.landeMs = 5 min)
const SCHRITT = Object.freeze({ buchstaben: "IPERKA", versucheMax: 3, langFaktor: 2, langMinN: 3, iAnteil: 0.1, anMax: 8, zeileMax: 240, fortMs: 3600e3, aMs: 5 * 60e3 }); // prettier-ignore
// der letzte Kontakt eines Autors (rein): sein Eintrag oder sein letzter Akt an der Tür (`je`: Autor → { seit })
const kontaktVon = (e, je, autor) => Math.max(e.kontakt || e.seit || 0, (je && je[autor] && je[autor].seit) || 0);
// fällt der Eintrag aus dem Feld? „weg“ (aus dem Gedächtnis), „still“ (gelandet, nur nicht mehr im Bild) oder null
function schrittAus(e, je, autor, jetzt) {
    const k = kontaktVon(e, je, autor);
    if (jetzt - k > SCHRITT.fortMs) return "weg";
    if (e.buchstabe === "A" && jetzt - k > SCHRITT.aMs) return "still";
    return null;
}
// räumt das Gedächtnis der Tür (die Karte der Einträge): was „weg“ ist, fällt — eine Zeile des Koordinators an ihn mit
function schrittAltern(map, je, jetzt) {
    for (const [autor, e] of map) if (schrittAus(e, je, autor, jetzt) === "weg" && !(e.an && e.an.length)) map.delete(autor);
}
const tagVon = (ms) => new Date(ms).toISOString().slice(0, 10);
const median = (a) => {
    if (!a || !a.length) return null;
    const s = [...a].sort((x, y) => x - y);
    return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
// die Dauern des Tages je Buchstabe (und `aufgabe`, ganze Aufgaben): ein neuer Tag beginnt leer
function dauerMerken(dauern, b, ms, jetzt) {
    if (dauern.tag !== tagVon(jetzt)) {
        for (const k of Object.keys(dauern)) delete dauern[k];
        dauern.tag = tagVon(jetzt);
    }
    if (ms > 0 && b && b !== "?") (dauern[b] || (dauern[b] = [])).push(ms);
}
// der nächste Eintrag (rein bis auf `dauern`): `ev` ist { buchstabe, zeile } (der Ruf des Machers), { zug: true|false } (ein Tausch-Akt
// mit seinem Urteil) oder { lande: "<Betreff>" }. Rückgabe { e, zeile? } — `zeile` geht vor seine nächste Antwort
function schrittFort(e, ev, jetzt, dauern) {
    const r = schrittFortRoh(e, ev, jetzt, dauern);
    if (r.e) r.e = { ...r.e, kontakt: jetzt }; // jeder Ruf, Zug, jede Landung ist Kontakt (`schrittAus`)
    return r;
}
function schrittFortRoh(e, ev, jetzt, dauern) {
    const neu = (buchstabe, zeile, aufgabe) => {
        if (e && e.buchstabe !== buchstabe) dauerMerken(dauern, e.buchstabe.replace("?", ""), jetzt - e.seit, jetzt);
        return { buchstabe, zeile: String(zeile || "").slice(0, SCHRITT.zeileMax), seit: jetzt, aufgabe, versuche: 0, an: e ? e.an || [] : [] }; // prettier-ignore
    };
    if (ev.buchstabe) {
        const b = String(ev.buchstabe).toUpperCase();
        if (b.length !== 1 || !SCHRITT.buchstaben.includes(b)) return { fehler: `schritt: „${ev.buchstabe}“ ist kein Buchstabe von IPERKA` };
        // eine neue Aufgabe beginnt mit I nach einem A (oder beim ersten Ruf); die Dauer der alten Aufgabe geht in den Tag
        const frisch = !e || (b === "I" && /^A/.test(e.buchstabe));
        if (frisch && e) dauerMerken(dauern, "aufgabe", jetzt - e.aufgabe, jetzt);
        const x = neu(b, ev.zeile, frisch ? jetzt : e.aufgabe);
        if (e && b === e.buchstabe) Object.assign(x, { seit: e.seit, versuche: e.versuche }); // derselbe Buchstabe: nur die Zeile
        return { e: x };
    }
    if (ev.lande !== undefined) return { e: neu("A", `gelandet: ${ev.lande}`, e ? e.aufgabe : jetzt) };
    if (ev.zug !== undefined) {
        if (!e) return { e: { buchstabe: "?", zeile: "", seit: jetzt, aufgabe: jetzt, versuche: ev.zug ? 0 : 1, an: [] } };
        if (e.buchstabe === "E") return { e: { ...neu("R", e.zeile, e.aufgabe), versuche: ev.zug ? 0 : 1 } };
        if (e.buchstabe === "R" || e.buchstabe === "K") {
            const x = e.buchstabe === "R" ? neu("K", e.zeile, e.aufgabe) : { ...e };
            x.versuche = ev.zug ? 0 : (e.versuche || 0) + 1;
            if (x.versuche >= SCHRITT.versucheMax) {
                const y = { ...neu("A?", e.zeile, e.aufgabe), versuche: x.versuche };
                return { e: y, zeile: `drei Züge ohne Ziel — schreib \`schritt A "<der Grund>"\` und entscheide neu (der Koordinator sieht „A?“)` }; // prettier-ignore
            }
            return { e: x };
        }
        return { e }; // in I, P, ?, A: ein Zug ändert den Buchstaben nicht (nie geraten)
    }
    return { fehler: "schritt: weder Buchstabe noch Zug noch Landung" };
}
// eine Zeile des Koordinators an einen Macher: sie wartet am Eintrag, bis seine nächste Antwort sie trägt
function schrittAn(map, autor, zeile, von, jetzt) {
    const e = map.get(autor) || { buchstabe: "?", zeile: "", seit: jetzt, aufgabe: jetzt, versuche: 0, an: [] };
    e.an = [...(e.an || []), `${von}: ${String(zeile).slice(0, SCHRITT.zeileMax)}`].slice(-SCHRITT.anMax);
    map.set(autor, e);
}
// was vor der nächsten Antwort an `autor` steht (und damit abgeholt ist)
function schrittAbholen(map, autor) {
    const e = map.get(autor);
    if (!e || !e.an || !e.an.length) return [];
    const z = e.an;
    e.an = [];
    return z;
}
// das Feld `/akt` → `schritte`: { autor: { buchstabe, zeile, seitSchritt, seitAufgabe, versuche, lang } } (Sekunden) — ohne die
// beendeten (`schrittAus`; `je` die Akte der Tür je Autor)
function schrittBild(map, dauern, jetzt, je = {}) {
    const heute = dauern.tag === tagVon(jetzt);
    const o = {};
    for (const [autor, e] of map) {
        if (schrittAus(e, je, autor, jetzt)) continue;
        const im = jetzt - e.seit;
        const b = e.buchstabe.replace("?", "");
        const m = heute && dauern[b] && dauern[b].length >= SCHRITT.langMinN ? median(dauern[b]) : null;
        const ma = heute && dauern.aufgabe && dauern.aufgabe.length >= 1 ? median(dauern.aufgabe) : null;
        const lang = (m !== null && im > SCHRITT.langFaktor * m) || (b === "I" && ma !== null && im > SCHRITT.iAnteil * ma);
        o[autor] = { buchstabe: e.buchstabe, zeile: e.zeile, seitSchritt: Math.round(im / 1000), seitAufgabe: Math.round((jetzt - e.aufgabe) / 1000), versuche: e.versuche || 0, lang }; // prettier-ignore
    }
    return o;
}
// die Tafel `werkbank.cjs schritte` (rein): eine Zeile je Macher, der längste Schritt zuerst
function schritteTafel(s) {
    const t = (x) => (x < 90 ? `${x} s` : x < 5400 ? `${Math.round(x / 60)} min` : `${(x / 3600).toFixed(1)} h`);
    const z = Object.entries(s || {}).sort((a, b) => b[1].seitSchritt - a[1].seitSchritt);
    if (!z.length) return "SCHRITTE: kein Macher nannte der Tür einen Schritt (`werkbank.cjs schritt <I|P|E|R|K|A> \"…\"`)";
    return [`SCHRITTE ${z.length}`, ...z.map(([a, e]) => `  ${e.buchstabe.padEnd(2)} ${a.padEnd(14)} im Schritt ${t(e.seitSchritt).padEnd(7)} gesamt ${t(e.seitAufgabe).padEnd(7)} Versuche ${e.versuche}${e.lang ? " · LANG" : ""} · ${e.zeile || "—"}`)].join("\n"); // prettier-ignore
}
function schrittSelbsttest() {
    const f = [];
    const d = {};
    const m = new Map();
    let t = Date.parse("2026-12-05T10:00:00Z");
    const fort = (a, ev) => {
        const r = schrittFort(m.get(a), ev, t, d);
        if (r.e) m.set(a, r.e);
        return r;
    };
    fort("x", { buchstabe: "I", zeile: "Quelle" });
    t += 60e3;
    fort("x", { buchstabe: "E", zeile: "der Schnitt" });
    t += 1e3;
    if (fort("x", { zug: false }).e.buchstabe !== "R") f.push("der erste Zug nach E ist nicht R");
    t += 1e3;
    fort("x", { zug: false });
    t += 1e3;
    const drei = fort("x", { zug: false });
    if (drei.e.buchstabe !== "A?" || !drei.zeile) f.push(`drei Züge ohne Ziel: ${drei.e.buchstabe}, Zeile ${!!drei.zeile}`);
    if (fort("y", { zug: true }).e.buchstabe !== "?") f.push("ein Zug ohne Ruf rät einen Buchstaben");
    if (!fort("x", { buchstabe: "Q" }).fehler) f.push("Q gilt als Buchstabe");
    schrittAn(m, "x", "nimm die Kehle mit", "radeon", t);
    if (schrittAbholen(m, "x").length !== 1 || schrittAbholen(m, "x").length !== 0) f.push("die Zeile des Koordinators kommt nicht genau einmal");
    for (const ms of [10e3, 10e3, 10e3]) dauerMerken(d, "P", ms, t);
    fort("z", { buchstabe: "P", zeile: "Chokepoint" });
    t += 25e3;
    if (!schrittBild(m, d, t).z.lang) f.push("P 25 s über dem Median 10 s trägt kein lang");
    if (schrittBild(m, d, t).x.lang) f.push("A? ohne Tagesdauer trägt lang");
    // der beendete Macher verlässt das Feld (brief1 „K“ 6 248 s ohne Kontakt), der gelandete nach aMs, ein Akt an der Tür hält ihn
    fort("k", { buchstabe: "K", zeile: "Abnahme" });
    fort("a", { lande: "Kopf" });
    t += 6248e3;
    if (schrittBild(m, d, t).k) f.push("ein Macher 6 248 s ohne Kontakt steht noch im Feld");
    if (!schrittBild(m, d, t, { k: { seit: t - 60e3 } }).k) f.push("ein Akt an der Tür vor 60 s hält den Macher nicht im Feld");
    fort("a2", { lande: "Kopf" });
    if (!schrittBild(m, d, t + 120e3).a2 || schrittBild(m, d, t + SCHRITT.aMs + 1e3).a2) f.push("„A“ steht nicht genau aMs nach der Landung");
    schrittAltern(m, {}, t);
    if (m.has("k") || !m.has("a2")) f.push("das Altern räumt den Beendeten nicht oder den Frischen");
    return f;
}

module.exports = { SCHRITT, schrittFort, schrittAltern, schrittAn, schrittAbholen, schrittBild, schritteTafel, schrittSelbsttest };
