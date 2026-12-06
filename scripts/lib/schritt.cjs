"use strict";
// DER IPERKA-STAND JE MACHER AN DER TÜR (brief1, 5.12.; Schöpfer ≈ 23:33: „wir sehen direkt in welchem buchstaben von IPERKA er ist, wie
// lange an seinem projektschritt, und gesamtaufgabe? dann merken wir auch wen ein schritt länger als üblich“): reine Funktionen über dem
// Gedächtnis der Tür (`tuer.schritte`: Autor → Eintrag). I · P · E · A nennt der Macher mit EINEM Ruf (`werkbank.cjs schritt <B> "…"`);
// R und K liest die Tür ohne Ruf aus seinen Akten (SCHRITT.abgeleitet: Tausch R, Bild K; jeder rote Zug ein Versuch mit seinem Urteil);
// `lande` ist A. Drei Züge in Folge ohne Ziel stellen den Stand auf „A?“ und legen EINE Zeile vor seine nächste Antwort — keine Wand,
// der Macher arbeitet weiter. Ein fehlender Ruf bleibt „?“, nie ein geratener Buchstabe. „Länger als üblich“ ist ein Feld, kein Alarm:
// über dem Doppelten des Tages-Medians dieses Buchstabens (für I zusätzlich über einem Zehntel des Tages-Medians einer ganzen Aufgabe,
// champion.md IPERKA). Band: Haynes et al., NEJM 2009 — die Checkliste an den Übergängen (sign in · time out · sign out): Tod 1,5 → 0,8 %;
// Ericsson & Simon 1993 (Protokoll-Analyse: das Wort beim Übergang, nicht im Nachhinein)
// EIN BEENDETER MACHER VERLÄSST DAS FELD (brief2 6.12.: `brief1` stand 6 248 s in „K“, `takt1` 3 630 s — beide lange beendet): ohne
// Kontakt (Ruf, Zug, Akt an der Tür) seit `fortMs` fällt der Eintrag; nach „A“ (gelandet) steht er noch `aMs` — dieselben Schranken wie
// der Wächter für den Arbeiter (scripts/werkbank.cjs WERK.arbeitMs = 1 h, WERK.landeMs = 5 min)
// (fluss 31) „länger als üblich“ über dem Doppelten des Tages-Medians fiel: der Median eines Tages mit wenigen Schritten trug nie (verkehr 2
// stand 50 min auf „I“ ohne Zeichen) — `lang` heißt jetzt ALT, älter als PROZESS.altMs (30 min), und das Gedächtnis der Dauern fiel mit
// (fluss 31; Koordinator 6.12. 11:06: „der Schritt wird ABGELEITET, nie gemeldet“ — OMEN und GTX trugen nie einen Buchstaben, weil kein
// Macher `schritt` rief): die Art jedes Akts setzt ihn — Tausch und Studio-Zug R, Bild · Schirm · Probe · Blick · Studio-Sicht K, ein
// Lese-Akt I (nur am Anfang einer Aufgabe), `lande` A; P und E bleiben das Wort des Machers. Band: Ericsson & Simon 1993 (der Bericht
// im Nachhinein verfälscht, die Spur der Handlung nicht); van der Aalst 2016, „Process Mining“ (der Prozess aus dem Ereignis-Protokoll)
const SCHRITT = Object.freeze({ buchstaben: "IPERKA", versucheMax: 3, anMax: 8, zeileMax: 240, fortMs: 3600e3, aMs: 5 * 60e3, abgeleitet: { tausch: "R", studio: "R", bild: "K", sieh: "K", lesen: "I" } }); // prettier-ignore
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
// der nächste Eintrag (rein bis auf `dauern`): `ev` ist { buchstabe, zeile } (der Ruf des Machers), { zug: true|false } (ein Tausch-Akt
// mit seinem Urteil) oder { lande: "<Betreff>" }. Rückgabe { e, zeile? } — `zeile` geht vor seine nächste Antwort
function schrittFort(e, ev, jetzt, dauern) {
    const r = schrittFortRoh(e, ev, jetzt, dauern);
    if (r.e) r.e = { ...r.e, kontakt: jetzt }; // jeder Ruf, Zug, jede Landung ist Kontakt (`schrittAus`)
    return r;
}
function schrittFortRoh(e, ev, jetzt, dauern) {
    const neu = (buchstabe, zeile, aufgabe) => {
        return { buchstabe, zeile: String(zeile || "").slice(0, SCHRITT.zeileMax), seit: jetzt, aufgabe, versuche: 0, an: e ? e.an || [] : [], ...(e && e.letzt ? { letzt: e.letzt } : {}) }; // prettier-ignore
    };
    if (ev.buchstabe) {
        const b = String(ev.buchstabe).toUpperCase();
        if (b.length !== 1 || !SCHRITT.buchstaben.includes(b)) return { fehler: `schritt: „${ev.buchstabe}“ ist kein Buchstabe von IPERKA` };
        // eine neue Aufgabe beginnt mit I nach einem A (oder beim ersten Ruf); die Dauer der alten Aufgabe geht in den Tag
        const frisch = !e || (b === "I" && /^A/.test(e.buchstabe));
        const x = neu(b, ev.zeile, frisch ? jetzt : e.aufgabe);
        if (e && b === e.buchstabe) Object.assign(x, { seit: e.seit, versuche: e.versuche }); // derselbe Buchstabe: nur die Zeile
        return { e: x };
    }
    // die Art eines Akts (fluss 31): ihre Zeit steht (`letzt`, PROZESS) und sie SETZT den Buchstaben (SCHRITT.abgeleitet) — I nur in „?“
    // oder nach „A“ (ein Lese-Akt mitten in der Arbeit ist Teil von R oder K), nie über „A?“ (das verlangt das Wort des Machers)
    if (ev.art) {
        const basis = e || { buchstabe: "?", zeile: "", seit: jetzt, aufgabe: jetzt, versuche: 0, an: [] };
        const letzt = { ...(basis.letzt || {}), [ev.art === "sieh" ? "studio" : ev.art]: jetzt };
        const b = SCHRITT.abgeleitet[ev.art];
        const setzt = b && b !== basis.buchstabe && basis.buchstabe !== "A?" && (b !== "I" || basis.buchstabe === "?" || basis.buchstabe === "A"); // prettier-ignore
        if (!setzt) return { e: { ...basis, letzt } };
        const frisch = !e || basis.buchstabe === "A";
        return { e: { ...neu(b, frisch ? "" : basis.zeile, frisch ? jetzt : basis.aufgabe), versuche: b === "I" ? 0 : basis.versuche || 0, letzt } }; // prettier-ignore
    }
    if (ev.lande !== undefined) return { e: neu("A", `gelandet: ${ev.lande}`, e ? e.aufgabe : jetzt) };
    if (ev.zug !== undefined) {
        if (!e) return { e: { buchstabe: "R", zeile: "", seit: jetzt, aufgabe: jetzt, versuche: ev.zug ? 0 : 1, an: [] } }; // abgeleitet: ein Zug ist R
        if (e.buchstabe !== "R" && e.buchstabe !== "K" && e.buchstabe !== "A?") return { e: { ...neu("R", e.zeile, /^A/.test(e.buchstabe) ? jetzt : e.aufgabe), versuche: ev.zug ? 0 : 1 } }; // prettier-ignore
        if (e.buchstabe === "R" || e.buchstabe === "K") {
            const x = { ...e }; // ein Zug bleibt im Buchstaben (abgeleitet: der Tausch ist R, das Bild K — die Versuche zählen weiter)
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
// DER PROZESS HAT NERVEN (fluss 31; Schöpfer 6.12. 10:13: „das system euch korrigieren, wen ihr von den bewährten arbeitsmethode
// abweicht, langsamer oder ineffizient werdet, passive nerven auch für das prozessvorgehen?“): die Abweichung vom Arbeitsweg ist eine
// Wunde wie ein rotes Glied — rein aus dem, was die Tür schon weiß (Buchstabe, Kontakt, die Zeit je Art des Akts) und dem Brief des
// Buchs (`briefe`: Buch → { studio, um }, geschrieben von `werkbank.cjs brief`). Ein Macher heißt mit Ziffer am Ende, er läuft,
// solange sein letzter Kontakt jünger als `laeuftMs` ist; nach „A“ trägt er keine. Die Schwellen: CLAUDE.md „Rückfall heißt: eine
// Stunde ohne Tausch in der stehenden Welt und ohne eigenes Bild“; der Werktisch 30 min (die Welt ist Abnahme, nie Werktisch); der
// Buchstabe 30 min (der Koordinator 6.12.: verkehr 2 stand 50 min auf „I“, während er baute). Band: Ericsson & Simon 1993 (das Wort am
// Übergang, nicht im Nachhinein); ISA-101 (nur das Abnormale spricht) — die Zeile steht, solange die Abweichung steht
const PROZESS = Object.freeze({ studioMs: 30 * 60e3, rueckfallMs: 60 * 60e3, altMs: 30 * 60e3, laeuftMs: 10 * 60e3 });
const buchVon = (autor) => String(autor).replace(/\d+$/, "");
function prozessWunden(autor, e, je, jetzt, briefe = {}) {
    if (!e || !/\d$/.test(autor) || /^A/.test(e.buchstabe) || jetzt - kontaktVon(e, je, autor) > PROZESS.laeuftMs) return [];
    const z = [];
    const L = e.letzt || {};
    const beginn = e.aufgabe || e.seit;
    const min = (ms) => Math.round(ms / 60e3);
    const br = briefe && briefe[buchVon(autor)];
    if (br && br.studio) {
        const s = Math.max(L.studio || 0, beginn);
        if (jetzt - s > PROZESS.studioMs) z.push(`baut an der Welt statt am Werktisch — kein Studio-Zug (worlds/${br.studio}) seit ${min(jetzt - s)} min: \`werkbank.cjs studio ${br.studio} reihe --neben <referenz>\``); // prettier-ignore
    }
    const t = Math.max(L.tausch || 0, L.bild || 0, L.studio || 0, beginn);
    if (jetzt - t >= PROZESS.rueckfallMs) z.push(`Rückfall — ${min(jetzt - t)} min ohne Tausch und ohne eigenes Bild (CLAUDE.md „Rückfall heißt“)`);
    if (jetzt - e.seit > PROZESS.altMs) z.push(`IPERKA „${e.buchstabe}“ ALT seit ${min(jetzt - e.seit)} min — \`werkbank.cjs schritt <I|P|E|R|K|A> "<zeile>"\` bei jedem Wechsel`); // prettier-ignore
    if (!br || br.um > beginn) z.push(`ohne Brief gestartet — kein \`werkbank.cjs brief ${buchVon(autor)}\` vor seinem ersten Akt`);
    return z;
}
// das Feld `/akt` → `schritte`: { autor: { buchstabe, zeile, seitSchritt, seitAufgabe, versuche, lang } } (Sekunden) — ohne die
// beendeten (`schrittAus`; `je` die Akte der Tür je Autor)
function schrittBild(map, dauern, jetzt, je = {}, briefe = {}) {
    const o = {};
    for (const [autor, e] of map) {
        if (schrittAus(e, je, autor, jetzt)) continue;
        const im = jetzt - e.seit;
        const lang = im > PROZESS.altMs; // ALT: der Leitstand (werkstatt-hud `.iperka.lang`) zeichnet ihn hell
        const prozess = prozessWunden(autor, e, je, jetzt, briefe);
        const zeile = prozess.length ? `${prozess.map((x) => x.split(" — ")[0]).join(" · ")} · ${e.zeile || ""}`.slice(0, SCHRITT.zeileMax) : e.zeile; // prettier-ignore
        o[autor] = { buchstabe: e.buchstabe, zeile, seitSchritt: Math.round(im / 1000), seitAufgabe: Math.round((jetzt - e.aufgabe) / 1000), versuche: e.versuche || 0, lang, alt: lang, prozess }; // prettier-ignore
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
    if (fort("y", { zug: true }).e.buchstabe !== "R") f.push("ein Zug ohne Ruf ist nicht R (abgeleitet)");
    // DER ABGELEITETE SCHRITT: ein Lese-Akt beginnt mit I, ein Tausch ist R, ein Bild K, ein Lese-Akt mitten in K bleibt K, „A?“ bleibt
    const ab = ["lesen", "tausch", "bild", "lesen", "studio", "sieh"].map((art) => fort("o", { art }).e.buchstabe).join("");
    if (ab !== "IRKKRK") f.push(`die Arten lesen · tausch · bild · lesen · studio · sieh setzen ${ab} statt IRKKRK`);
    fort("o", { lande: "Kopf" });
    if (fort("o", { art: "lesen" }).e.buchstabe !== "I" || fort("o", { art: "tausch" }).e.aufgabe !== t) f.push("nach A beginnt ein Lese-Akt keine neue Aufgabe mit I");
    m.set("q", { ...m.get("o"), buchstabe: "A?" });
    if (fort("q", { art: "tausch" }).e.buchstabe !== "A?") f.push("ein Tausch überschreibt „A?“ (das Wort des Machers)");
    if (!fort("x", { buchstabe: "Q" }).fehler) f.push("Q gilt als Buchstabe");
    schrittAn(m, "x", "nimm die Kehle mit", "radeon", t);
    if (schrittAbholen(m, "x").length !== 1 || schrittAbholen(m, "x").length !== 0) f.push("die Zeile des Koordinators kommt nicht genau einmal");
    fort("z", { buchstabe: "P", zeile: "Chokepoint" });
    t += 25e3;
    if (schrittBild(m, d, t).z.lang) f.push("P nach 25 s trägt schon ALT");
    if (!schrittBild(m, d, t + PROZESS.altMs, { z: { seit: t + PROZESS.altMs } }).z.lang) f.push("P nach 30 min trägt kein ALT");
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
    // DER PROZESS HAT NERVEN: der Werktisch, der Rückfall, der alte Buchstabe, der Brief — jede Wunde steht genau über ihrer Schwelle
    const p = new Map();
    const T0 = t;
    const pf = (a, ev, um) => p.set(a, schrittFort(p.get(a), ev, um, {}).e);
    const briefe = { holz: { studio: "fachwerk", um: T0 - 60e3 } };
    pf("holz3", { buchstabe: "R", zeile: "der Schnitt" }, T0);
    pf("holz3", { art: "tausch" }, T0 + 25 * 60e3);
    const W = (a, um, je = {}) => prozessWunden(a, p.get(a), je, um, briefe).join(" | ");
    const w29 = W("holz3", T0 + 29 * 60e3);
    const w31 = W("holz3", T0 + 31 * 60e3);
    if (/Werktisch|ALT/.test(w29) || !/Werktisch/.test(w31) || !/ALT/.test(w31)) f.push(`Werktisch und ALT an der Schwelle 30 min: 29 → ${w29 || "—"} · 31 → ${w31 || "—"}`);
    pf("holz3", { art: "studio" }, T0 + 40 * 60e3);
    pf("holz3", { buchstabe: "K", zeile: "Abnahme" }, T0 + 41 * 60e3);
    if (W("holz3", T0 + 50 * 60e3)) f.push(`nach Studio-Zug und neuem Buchstaben steht noch: ${W("holz3", T0 + 50 * 60e3)}`);
    const r84 = W("holz3", T0 + 84 * 60e3, { holz3: { seit: T0 + 83 * 60e3 } });
    const r101 = W("holz3", T0 + 101 * 60e3, { holz3: { seit: T0 + 100 * 60e3 } });
    if (/Rückfall/.test(r84) || !/Rückfall/.test(r101)) f.push(`Rückfall an der Schwelle 60 min ohne Tausch und Bild: 84 → ${r84 || "—"} · 101 → ${r101 || "—"}`);
    if (W("holz3", T0 + 120 * 60e3)) f.push("ein Macher ohne Kontakt seit 20 min trägt noch Wunden");
    pf("leib4", { buchstabe: "I", zeile: "Quelle" }, T0);
    if (!/ohne Brief/.test(W("leib4", T0 + 60e3)) || /ohne Brief/.test(W("holz3", T0 + 31 * 60e3))) f.push("ohne Brief: nicht beim Buch ohne Brief, oder beim Buch mit Brief");
    pf("folge", { buchstabe: "I", zeile: "" }, T0);
    if (W("folge", T0 + 90 * 60e3, { folge: { seit: T0 + 90 * 60e3 } })) f.push("ein Name ohne Ziffer (Folge, Meister) trägt Prozess-Wunden");
    return f;
}

module.exports = { SCHRITT, PROZESS, schrittFort, schrittAltern, schrittAn, schrittAbholen, schrittBild, schritteTafel, schrittSelbsttest, prozessWunden };
