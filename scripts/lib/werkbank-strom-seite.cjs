"use strict";
// werkbank-strom-seite.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): stromSeite · unterStimme · ableitungUrteil · stromUrteil · STROM · nachreichImpuls
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { ANKUNFT_FRIST_S, BRUCH_STAND_JS, ankunftEnde, PORT, SCHWUND, SPROSSE_BRUCH, WL, attrappeAn, autorName, blickKlassen, folgeUrteil, kopfKann, masseWechsel, nebenRuf, reflexEnde, rufGlied, rufTuer, rufe, selbsttestTuer, sleep, sprossenWechsel, stimmeNeu, werkbankRuf, zeugenBuchen } = WERKBANK_NAMEN; // prettier-ignore

// je Grund EINE Zeile (rein): die Zahl der Meldungen und die erste
const bruchFremdZeilen = (l) => { const je = new Map(); for (const [g, z] of l) (je.get(g) || je.set(g, []).get(g)).push(z); return [...je].map(([g, zs]) => `der Betrieb (${g}), nicht der Kopf: ${zs.length} Meldung${zs.length > 1 ? "en" : ""} — ${zs[0].replace(/^Bruch-Buch: /, "").slice(0, 160)}`); }; // prettier-ignore
// die Sprossen, die reißen (rein): je Sprosse EINE Zeile mit der Zahl ihrer Orte — OFFEN, nie ROT
function stimmeOffen(nach) {
    const je = new Map();
    for (const b of nach.bruch) {
        const m = SPROSSE_BRUCH.exec(b);
        if (!m) continue;
        const o = /· am Ort (\S+)/.exec(b);
        const e = je.get(m[1]) || je.set(m[1], { wort: b.slice(m[0].length).replace(/ · am Ort .*$/, "").replace(/ \[Akt .*$/, ""), orte: new Set() }).get(m[1]); // prettier-ignore
        if (o) e.orte.add(o[1]);
    }
    return [...je].map(([id, e]) => `Sprosse ${id} reißt${e.orte.size ? ` an ${e.orte.size} Ort${e.orte.size > 1 ? "en" : ""}` : ""}: ${e.wort.slice(0, 140)}`); // prettier-ignore
}
// DIE STRÖMUNG BEIM TAUSCH (fluss 32, Wort des Schöpfers 6.12.: „wie eine dynamische strömungsanalyse, die mir beim verändern der
// geometrie direkt jede turbulenz, änderung aufzeigt“; gemessen 6.12.: der Sprung von 8356b048 „162 → 297 Zeichen-Aufrufe, 233 529 →
// 597 865 Dreiecke“ stand erst in der Folge NACH der Landung, main stand 22,5 h und 337 Köpfe hinter der Linie, sein Richter fuhr
// nicht). Band: Ananthanarayanan et al., EuroSys 2019 („Keeping master green at scale“) — ein Stamm, der erst nach dem Einlass
// urteilt, stand an Ubers iOS-Linie 52 % der Zeit grün; das Urteil VOR dem Einlass hielt ihn 100 % grün. Darum misst JEDER Tausch die
// Strömung selbst, vorher ↔ nachher in derselben Welt, und seine Antwort nennt das Delta der Datei zu: Zeichen-Aufrufe und Dreiecke
// je Bild (Mittel der Bilder des Fensters — die Kaskaden des Schattens wechseln je Bild), die Bildzeit (Median), ms je Buch (die
// Buch-Uhr `_leistung().buecher`), die Stocker mit ihren Tätern (die Zeilen „STOCKER …“ des Logbuchs), das Leben des Bilds (Bilder im
// Fenster), Neu-Laden mit Grund — dieselbe Messung, die bis hier nur die Folge nach der Landung fuhr.
// Die Seite (`(${stromSeite})(n, ms, klassen, takt)`): `takt` (die Tür im Akt, der Loop ruht) treibt n Takte der Werkbank; ohne ihn
// (der Ruf neben dem Akt, `/lesen`) zählt sie die Bilder des lebenden Loops, höchstens `ms` lang. Vorversuch an der Meister-Welt
// 6.12. 13:20: drei Lesungen je 1,0–1,1 s, Aufrufe 124 · 129 · 125, Dreiecke 428 910 · 450 232 · 442 170 (± 5 %, die Schwelle der
// Arbeit steht bei + 10 %, FOLGE_BILDZEIT.arbeit)
// DIE GLIEDER DES BUCHS (fluss 37; OMEN 6.12.: zweimal bat sein Macher die Meister-Welt um eine Lesung von Hand — `perfSense.teil` des
// Verkehrs 4,77 → 2,19 ms): die Welt führt je Glied ihre ms je Bild (`perfSense.teil`, das Mittel der letzten Sekunde, `_uhrFalten`)
// und je Glied sein Buch (`_buchVon`); die Lesung trägt sie je Buch (`glieder`), die Antwort des Tauschs nennt die STROM.glieder
// teuersten jedes eigenen und jedes gewanderten Buchs vorher → nachher. Band: OPC UA Part 4 §5.13 — der Server tastet seine Werte
// selbst ab (samplingInterval), der Leser bekommt sie gemeldet, statt sie je Zyklus abzufragen
const STROM = Object.freeze({ bilder: 20, fensterMs: 2500, buchMs: 0.5, buecher: 4, stocker: 3, glieder: 5, gliedMs: 0.05 });
// DIE GLIEDER DER SEITE JE BUCH (fluss 38; die EINE Lesung, in der Seite gerechnet — die Strömung des Tauschs und der Folge nimmt alle,
// der Herzschlag der Tür (`BILD_PULS_SEITE` → `/akt` glieder → der Stand des Geräts im Hauptbuch) die `n` teuersten je Buch):
// `perfSense.teil` (ms je Bild, das Mittel der letzten Sekunde) × `_buchVon` → { buch: [[glied, ms]] } oder null
function gliederDerSeite(r, n) {
    const T = r && r.state && r.state.perfSense && r.state.perfSense.teil;
    if (!T || typeof r._buchVon !== "function") return null;
    const je = {};
    for (const g in T) (je[r._buchVon(g)] || (je[r._buchVon(g)] = [])).push([g, Math.round(T[g] * 100) / 100]);
    if (n) for (const b in je) je[b] = je[b].sort((x, y) => y[1] - x[1]).slice(0, n);
    return je;
}
async function stromSeite(n, fensterMs, klassen, takt, gl) {
    const st = r.state;
    const q = st.renderer && st.renderer.info && st.renderer.info.render;
    if (!q) return { fehlt: "die Seite trägt keinen Renderer" };
    const t = [], dc = [], dr = []; // prettier-ignore
    const a0 = performance.now();
    // DAS ERSTE BILD DES FENSTERS (werk25, `rauschUrteil`): die Glieder am Anfang — das zweite steht am Ende, mindestens RAUSCH.fensterMs
    // später (`perfSense.teil` ist das Mittel einer Sekunde: zwei Lesungen, zwei Sekunden)
    const glieder0 = gl ? gl(r) : null;
    let c0 = q.calls, letzt = null; // prettier-ignore
    while ((t.length < n || performance.now() - a0 < 1000) && performance.now() - a0 < fensterMs) {
        const a = performance.now();
        if (takt) await takt();
        else await new Promise((f) => requestAnimationFrame(f));
        const j = performance.now();
        if (takt) t.push(j - a);
        else if (q.calls !== c0 && letzt != null) t.push(j - letzt);
        if (takt || q.calls !== c0) (dc.push(q.drawCalls), dr.push(q.triangles), (letzt = j));
        c0 = q.calls;
    }
    const bilder = dc.length;
    if (!bilder) dc.push(q.drawCalls), dr.push(q.triangles); // das Bild steht: das letzte ganze Bild, beim Namen (`bilder` 0)
    const mittel = (l) => Math.round(l.reduce((s, x) => s + x, 0) / l.length);
    // die zwei Hälften des Fensters (werk25): steht ein Sprung in beiden, steht er im nächsten Bild noch — ein Ausschlag steht in einer
    const median = (l) => (l.length ? +l.slice().sort((x, y) => x - y)[l.length >> 1].toFixed(1) : null);
    const h = (l, f) => (l.length >= 4 ? [f(l.slice(0, l.length >> 1)), f(l.slice(l.length >> 1))] : null);
    const haelften = { ms: h(t, median), dc: h(dc, mittel), dreiecke: h(dr, mittel) };
    // DAS RAUSCHBAND JEDES ZEUGEN (werk25): was die Wache der Seite ohnehin hält (scripts/lib/strom-wache.cjs, je Größe Mittel, mittlere
    // Abweichung und die Spanne der letzten Minuten) — gelesen, nie gemessen: [m, d, lo, hi, n]
    const W = window.__stromWache && window.__stromWache.Z ? window.__stromWache.Z.g || {} : {};
    const rausch = {};
    for (const k in W) {
        const g = W[k];
        const E = g.eimer || [];
        rausch[k] = [g.m, g.d, E.length ? Math.min(...E.map((e) => e.lo)) : null, E.length ? Math.max(...E.map((e) => e.hi)) : null, g.n].map((x) => (x == null ? null : +(+x).toFixed(3))); // prettier-ignore
    }
    t.sort((x, y) => x - y);
    const L = typeof r._leistung === "function" ? r._leistung() : null;
    const S = st.perfSense || {};
    const c = st.camera;
    return {
        glieder: gl ? gl(r) : null,
        glieder0,
        haelften,
        rausch,
        dc: mittel(dc),
        dreiecke: mittel(dr),
        ms: t.length ? +t[t.length >> 1].toFixed(1) : null,
        bilder,
        fensterMs: Math.round(performance.now() - a0),
        buecher: L && L.buecher ? L.buecher : [],
        stocker: S.stocker | 0,
        stockerZeilen: (st.logBuffer || []).filter((z) => z.includes("] STOCKER ")).slice(-8).map((z) => z.replace(/^\[[^\]]*\] \[\w+\] /, "")),
        klassen: klassen ? await klassen() : null,
        blick: c ? [...c.position.toArray(), ...c.quaternion.toArray()].map((v) => +v.toFixed(3)) : null,
        geladen: Math.round(performance.timeOrigin),
        // DER ANSTOSS DER NACHARBEIT DER LEUTE (bewohner24, `_leuteKennwert` anstoss): wer die Wache der Wege neu rechnen ließ
        anstoss: L && L.leute && L.leute.anstoss ? L.leute.anstoss.zeile : null,
        // DER WECKER DER WAHL (takt31, `_wahlZensusStand`): gerechnete Arenen je Bild und der Eingang, der sie weckte
        wahl: typeof r._wahlZensusStand === "function" && r._wahlZensusStand() ? r._wahlZensusStand().zeile : null,
        // DIE NEURECHNUNGEN DER FRAGE NACH DEM STAND (ankunft5, `_standFrageZeile`): je Bild, mit ms, Gegangenen und der Regung, die sie weckte
        frage: typeof r._standFrageZeile === "function" ? r._standFrageZeile() : null,
        // DER INHALT DES BILDS (werk19, `inhaltZeile`): was `/akt` schon führt — die wartenden Programme des Umbaus (`_ansichtUmbauStand`),
        // die Leute im Schirm und ihre Leiber, die Offenen im Blick (`_bewohnerBlickOffen`), Sitzende von Soll und Tafeln je Platz
        inhalt: (() => {
            const U = typeof AnazhRealm._ansichtUmbauStand === "function" ? AnazhRealm._ansichtUmbauStand() : null;
            const P = (L && L.leute && L.leute.platz) || [];
            const sum = (k) => P.reduce((s, p) => s + (p[k] || 0), 0);
            return { programme: U ? U.wartend + U.synchron : null, leute: L && L.leute ? L.leute.schirm : null, leiber: L && L.leute ? L.leute.leiber : null, offen: typeof r._bewohnerBlickOffen === "function" ? r._bewohnerBlickOffen() : null, sitzt: P.length ? sum("sitzt") : null, soll: P.length ? sum("soll") : null, tafeln: P.length ? sum("tafeln") : null }; // prettier-ignore
        })(),
    };
}
// DIE ZEILE DES INHALTS (rein, werk19; Wort des Schöpfers 7.12. ≈ 12:20: „das bild auf der omen und gtx1050 schwarz … zeigt das kein
// hotswap mit passivem nerv eines machers durchgeflossen“): die Antwort jedes Tauschs nennt, was im Bild steht, vorher → nachher — eine
// Größe, die die Seite nicht führt, steht als „–“, nie still. Band: Flutter Hot Reload (docs.flutter.dev/tools/hot-reload) antwortet in
// derselben Zeile mit dem Befund („Reloaded 1 of 448 libraries in 978ms“ oder „Hot reload was rejected“ mit Datei:Zeile)
const inhaltZeile = (v, n) => {
    if (!n) return null;
    const a = v || {};
    const w = (x) => (x == null ? "–" : x);
    const p = (k) => (a[k] === n[k] ? w(n[k]) : `${w(a[k])} → ${w(n[k])}`);
    const sitz = n.soll != null || a.soll != null ? ` · sitzend ${a.sitzt === n.sitzt && a.soll === n.soll ? `${w(n.sitzt)}/${w(n.soll)}` : `${w(a.sitzt)}/${w(a.soll)} → ${w(n.sitzt)}/${w(n.soll)}`} · Tafeln ${p("tafeln")}` : ""; // prettier-ignore
    return `  INHALT · Programme wartend ${n.programme == null && a.programme == null ? "ungeführt (die Seite zählt sie nicht)" : p("programme")} · Leute im Schirm ${p("leute")} (Leiber ${p("leiber")}, offen im Blick ${p("offen")})${sitz}`;
};
// DIE STIMME IM AKT (Seite, die Tür der Probe vorher und nachher, `seitenStimme`): 15 Takte der Werkbank tragen die Strömung (ihr
// Median ist die Bildzeit), dazu der Wurf und je Sprosse ihr Rot, je Sprosse der schlechteste Wert je Wort und ihre Orte mit den
// Wörtern, die dort reißen (`schubUrteil`: neu rot oder schlechter)
async function seitenStimmeSeite(strom, klassen, gl) {
    const s0 = await strom(15, 600000, klassen, __werkTakt, gl).catch((e) => ({ fehlt: "die Lesung warf: " + String((e && e.message) || e).slice(0, 160) })); // prettier-ignore
    const haelt = (m) => m.wert !== null && (m.richtung === "≤" ? m.wert <= m.soll : m.richtung === "<" ? m.wert < m.soll : m.richtung === ">" ? m.wert > m.soll : m.wert >= m.soll); // prettier-ignore
    const S = [...(r._sprossenStand || new Map())];
    const je = S.map(([id, s]) => [id, { masse: (s.masse || []).map((m) => [m.wort, m.wert, m.richtung, m.soll]), orte: (s.jeOrt || []).map((o) => [o.ort, o.masse.filter((m) => !haelt(m)).map((m) => m.wort).join(", ")]) }]); // prettier-ignore
    return { wurf: window.__werkWurf || null, sprossen: S.map(([id, s]) => [id, s.schweigt ? "STILL: " + s.schweigt : s.rot.join(", ")]), sprossenJe: je, ms: s0.ms, strom: s0 }; // prettier-ignore
}
// die Stimme der offenen Welt JETZT, ohne Takt (der Tausch geht seine Takte selbst): das Bruch-Buch und der Wurf
// und je Sprosse ihr Urteil (`_sprossenStand`: die Wörter, die reißen; leer heißt GRÜN) — der Reflex nennt, welche Leiter am Tausch kippte —
// und die Strömung (`stromSeite`, ≈ 1 s neben dem Akt)
// (die Lesung der Strömung bricht die Stimme nie: ihr Wurf — eine Welt mitten im Wechsel des Orts — steht als `fehlt` beim Namen);
// gibt die Welt gar keine Stimme, steht ihr Fehler beim Namen, nie ein Absturz an `undefined`
// DER LESER NACH DEM TAUSCH WARTET SEIN ENDE AB (fluss 32, 6.12. 13:40 an der Meister-Welt: die Lesung nach dem eigenen Tausch kam,
// während die Tür den Akt noch abschloss — „Tausch läuft seit 6 s (Akt 2902 · fluss32)“, die Tür nimmt keinen Leser hinter einen Umzug):
// sagt die Tür `tauschLaeuft`, fragt die Stimme nach STIMME_BLICK.ms neu, höchstens STIMME_BLICK.n gezählte Blicke, dann beim Namen
const STIMME_BLICK = Object.freeze({ ms: 250, n: 240 });
// DAS ENDE DER ABLEITUNG (Seite; fluss 37 für die Folge, fluss 38 die EINE Funktion auch für die Antwort des Tauschs — der Vorversuch
// fluss 37 an der Meister-Welt: tausch stamm/siedlung-verkehr.js antwortete „Dreiecke 649 556 → 383 962“, gelesen, während die Welt
// nach dem Tausch noch baute, eine falsche Zahl beim Macher): wartet je Bild (`takt` im Akt, sonst das Bild des lebenden Loops), bis
// die Stufen `felder` der Ankunft nichts mehr IM BLICK offen halten (`_ankunftOffen`, einheit13: der Schwund urteilt am Blick, so wartet
// er auf den Blick — bis hier auf jedes Feld von `_weltOffen` der ganzen Welt), höchstens `frist` ms → { gewartetMs, baut }
// (`baut` leer: geschlossen). Band: Kubernetes `kubectl rollout status` — die Antwort kommt erst, wenn der Rollout seinen Fortschritt
// abschließt (oder `progressDeadlineSeconds` reißt), nie mitten im Wechsel. Die Ankunft am Ort (`_kernWeltAmOrt`, A2b) ist ein
// Wechsel, bis ihr Urteil fällt (`_ankunftSoll` leer: der erste ruhige Takt, die Leute leben wieder) — so lange baut sie
async function ableitungZu(frist, felder, takt) {
    const baut = () => {
        const o = r._ankunftOffen();
        const b = felder.filter((k) => o[k]).map((k) => k + " " + o[k]);
        // (die Leute trägt erst die Ankunft des Stamms mit A2b — eine Seite mit älterem Stamm, Folge schon neu, wartet wie vorher)
        // (ein `tausch --zurueck` des Stamms lässt die Schuld der neuen Fassung als Stand liegen, ohne ihre Methode: die Stimme bleibt)
        if (r._ankunftSoll && r._ankunftSoll.leute && r._ankunftLeuteSchuld) b.push("ankunft " + r._ankunftSoll.id + " (Leute-Schuld " + r._ankunftLeuteSchuld() + ")");
        return b;
    };
    const w0 = performance.now();
    while (frist && baut().length && performance.now() - w0 < frist) await (takt ? takt() : new Promise(requestAnimationFrame));
    return { gewartetMs: Math.round(performance.now() - w0), baut: baut() };
}
// DAS ENDE DER ABLEITUNG ABWARTEN (das Nachreichen in der Tür, `nachreichLauf` — nie mehr die Antwort des Tauschs, fluss 40): höchstens
// ANKUNFT_FRIST_S je Wartendem, dann steht das offene Feld beim Namen. WARTEN MEHRERE (vier Macher, vier Bäume), blickt EINE Schleife
// für alle bis zur spätesten Frist (fluss 41) — die Tür fragt die Seite einmal je Sekunde, nie einmal je Wartendem.
// DER WARTENDE FRAGT IN KURZEN BLICKEN, NIE IN EINEM LANGEN RUF
// (fluss 38, Vorversuch an der Meister-Welt 6.12. 19:24: schon die Stimme vorher fiel an der Wache des Haupt-Fadens — „der Lese-Ruf
// (fluss38 · lesen) hielt den Haupt-Faden 1.8 s“: ein Bild der WELT stand 1,8 s, und die Wache schneidet jeden Ruf eines Machers, der
// dann offen ist; `WACHE.frei` nimmt nur die Folge aus, darum wartet sie IN der Seite): je ABLEITUNG_BLICK.ms EIN Blick
// `ableitungZu(0)` (ein Wert, kein Warten in der Seite); ein Blick, den die Wache schnitt, zählt als „baut noch“. Ebenso die Lesung:
// schneidet die Wache sie an einem stehenden Bild der Welt, liest die Stimme neu, höchstens ABLEITUNG_BLICK.schnitte Mal, dann beim Namen
const ABLEITUNG_BLICK = Object.freeze({ ms: 1000, schnitte: 3 });
const WACHE_SCHNITT = /^TÜR: .*hielt den Haupt-Faden/;
const ableitungWarten = { bis: 0, lauf: null };
async function ableitungAbwarten() {
    const t0 = Date.now();
    ableitungWarten.bis = Math.max(ableitungWarten.bis, t0 + ANKUNFT_FRIST_S * 1000);
    ableitungWarten.lauf ||= (async () => {
        try {
            while (Date.now() < ableitungWarten.bis) {
                const a = await nebenRuf(`return (await (${ableitungZu})(0, ${JSON.stringify(SCHWUND.baut)})).baut;`).catch(() => null);
                if (a && Array.isArray(a.ergebnis) && !a.ergebnis.length) break;
                await sleep(ABLEITUNG_BLICK.ms);
            }
        } finally {
            Object.assign(ableitungWarten, { bis: 0, lauf: null });
        }
    })();
    await ableitungWarten.lauf;
    return Date.now() - t0;
}
// die Stimme liest SOFORT (fluss 40): ihr Ende der Ableitung ist ein Blick (`ableitungZu(0)`, die offenen Felder beim Namen), nie ein
// Warten — `gewartetMs` bringt der Nachreicher, der gewartet hat
const weltStimme = async (gewartetMs = 0) => {
    let a = null;
    let blickWarten = 0;
    for (let i = 0, cut = 0; i < STIMME_BLICK.n; i++) {
        a = await weltStimmeLesen();
        if (a && !a.ergebnis && WACHE_SCHNITT.test(String(a.fehler || "")) && ++cut <= ABLEITUNG_BLICK.schnitte) {
            console.log(`  STIMME: die Wache schnitt die Lesung an einem stehenden Bild der Welt (${String(a.fehler).slice(5, 90)}) — sie liest neu (${cut}/${ABLEITUNG_BLICK.schnitte})`); // prettier-ignore
            continue;
        }
        if (!(a && a.tauschLaeuft)) break;
        await sleep(STIMME_BLICK.ms);
        blickWarten += STIMME_BLICK.ms;
    }
    if (!a || !a.ergebnis) throw new Error(`die Welt an Port ${PORT} gab keine Stimme — ${String((a && (a.fehler || JSON.stringify(a))) || "leere Antwort").slice(0, 240)}`); // prettier-ignore
    if (a.ergebnis.ableitung) a.ergebnis.ableitung.gewartetMs = gewartetMs;
    if (blickWarten) a.ergebnis.blickWarten = blickWarten;
    return a.ergebnis;
};
const weltStimmeLesen = async () => {
    const a = await nebenRuf(`const ableitung = await (${ableitungZu})(0, ${JSON.stringify(SCHWUND.baut)}); return { ...${BRUCH_STAND_JS}, ableitung, ankunft: r._ankunftZuletzt || null, wurf: window.__werkWurf || null, sprossen: [...(r._sprossenStand || new Map())].map(([id, s]) => [id, s.schweigt ? 'STILL: ' + s.schweigt : s.rot.join(', ')]), masse: [...(r._sprossenStand || new Map())].map(([id, s]) => [id, (s.masse || []).map((m) => [m.wort, m.wert, m.einheit || ''])]), strom: await (${stromSeite})(${STROM.bilder}, ${STROM.fensterMs}, ${blickKlassen}, null, ${gliederDerSeite}).catch((e) => ({ fehlt: 'die Lesung warf: ' + String(e && e.message || e).slice(0, 160) })) };`); // prettier-ignore
    return a;
};
// DAS DELTA DER STRÖMUNG (rein): zwei Lesungen `stromSeite` (vor, nach) und der Tausch (`o`: `neuGeladen`, `neuLaden` der Grund) →
// { zeilen, rot } — die Kopfzeile mit Aufrufen, Dreiecken, Bildzeit, Leben und Neu-Laden; die Bücher, deren ms je Bild um mehr als
// STROM.buchMs wanderten; die Stocker seit vorher mit ihren Tätern; ROT ist der Sprung der Arbeit (`folgeUrteil`, derselbe Richter wie
// die Folge, mit den Gruppen, die im Blick stiegen) und ein Bild, das nach dem Tausch steht
// die Strömung einer Probe (rein): die Stimme der Tür vorher ↔ nachher trägt sie (`seitenStimme`); eine Tür vor fluss 32 trägt sie
// nicht — das steht beim Namen, nie ein stilles Nichts
const stromDerTuer = (v, n, kann = null) => (v.strom && n.strom ? stromUrteil(v.strom, n.strom, {}, kann) : { zeilen:["STROM ungemessen — die Tür fährt Code vor fluss 32 (ihre Stimme trägt keine Strömung; sie misst sie nach ihrer Übergabe `start --uebergabe`)"], rot: [] }); // prettier-ignore
// DER TAUSCH TRÄGT NUR, WAS ER BERÜHREN KANN (dieselbe Regel wie die Folge, `kopfKann`; Vorversuch 6.12. 13:31 an der Meister-Welt:
// der Tausch von stamm/siedlung-menge.js mit DEMSELBEN Inhalt stand ROT „101 → 116 Aufrufe … gestiegen im Blick: nahWiese:Lf
// +26 620“ — die lebende Welt wuchs in den 17 s des Akts, kein Buchstabe änderte sich): `kann` über den Diff der getauschten
// Dateien gegen die Fassung, die die Welt vorher trug; steigt nur, was keine Zeile nennt, steht der Sprung OFFEN ohne Täter
const stromKann = (diff) => kopfKann(String(diff || ""));
// die Glieder je Buch (rein): je genanntem Buch EINE Zeile mit seinen STROM.glieder teuersten Gliedern (am Nachher, dann am Vorher),
// je Glied vorher → nachher in ms je Bild; ein Buch ohne Glied über STROM.gliedMs im Bild schweigt (ein Kern rechnet im Glied eines Buchs)
function stromGlieder(gv, gn, buecher) {
    const z = [];
    for (const b of buecher) {
        const v = new Map((gv && gv[b]) || []), n = new Map((gn && gn[b]) || []); // prettier-ignore
        const je = [...new Set([...v.keys(), ...n.keys()])].map((g) => [g, v.get(g), n.get(g)]).filter((e) => Math.max(e[1] || 0, e[2] || 0) >= STROM.gliedMs); // prettier-ignore
        if (!je.length) continue;
        je.sort((x, y) => (y[2] ?? -1) - (x[2] ?? -1) || (y[1] || 0) - (x[1] || 0));
        const ms = (x) => (x == null ? "–" : x.toFixed(2));
        z.push(`  Glieder ${b}: ${je.slice(0, STROM.glieder).map(([g, a, c]) => `${g} ${ms(a)} → ${ms(c)}`).join(" · ")}${je.length > STROM.glieder ? ` (+${je.length - STROM.glieder})` : ""}`); // prettier-ignore
    }
    return z;
}
function stromUrteil(vor, nach, o = {}, kann = null, eigen = []) {
    if (!vor || !nach || vor.fehlt || nach.fehlt) return { zeilen: [`STROM ungemessen — ${(vor && vor.fehlt) || (nach && nach.fehlt) || "die Welt gab keine Lesung"}`], rot: [] }; // prettier-ignore
    const z = (x) => Number(x).toLocaleString("de-DE");
    const pz = (a, b) => (a > 0 ? ` (${b >= a ? "+" : ""}${Math.round(((b - a) / a) * 100)} %)` : "");
    const laden = o.neuGeladen ? `ja — ${o.neuLaden || "ohne Grund"}` : vor.geladen && nach.geladen && vor.geladen !== nach.geladen ? "ja — die Seite lud zwischen vorher und nachher (nicht durch diesen Tausch)" : "nein"; // prettier-ignore
    const leben = nach.bilder ? `${nach.bilder} Bilder in ${(nach.fensterMs / 1000).toFixed(1)} s` : `das Bild STEHT (0 Bilder in ${(nach.fensterMs / 1000).toFixed(1)} s)`; // prettier-ignore
    const zeilen = [`STROM · Aufrufe ${z(vor.dc)} → ${z(nach.dc)}${pz(vor.dc, nach.dc)} · Dreiecke ${z(vor.dreiecke)} → ${z(nach.dreiecke)}${pz(vor.dreiecke, nach.dreiecke)} · Bildzeit ${vor.ms ?? "?"} → ${nach.ms ?? "?"} ms · Leben ${leben} · Neu-Laden ${laden}`]; // prettier-ignore
    const bv = new Map(vor.buecher || []), bn = new Map(nach.buecher || []); // prettier-ignore
    const buch = [...new Set([...bv.keys(), ...bn.keys()])].map((b) => [b, bv.get(b) || 0, bn.get(b) || 0]).filter(([, a, b]) => Math.abs(b - a) >= STROM.buchMs).sort((x, y) => Math.abs(y[2] - y[1]) - Math.abs(x[2] - x[1])).slice(0, STROM.buecher); // prettier-ignore
    if (buch.length) zeilen.push(`  ms je Buch: ${buch.map(([b, a, n]) => `${b} ${a} → ${n} (${n >= a ? "+" : ""}${(n - a).toFixed(1)})`).join(" · ")}`); // prettier-ignore
    zeilen.push(...stromGlieder(vor.glieder, nach.glieder, [...new Set([...eigen, ...buch.map((x) => x[0])])]));
    if (nach.wahl) zeilen.push(`  ${nach.wahl}${vor.wahl && vor.wahl !== nach.wahl ? ` (vorher: ${vor.wahl.replace(/^WAHL je Bild · /, "")})` : ""}`); // prettier-ignore
    if (nach.anstoss) zeilen.push(`  ${nach.anstoss}${vor.anstoss && vor.anstoss !== nach.anstoss ? ` (vorher: ${vor.anstoss.replace(/^Anstoß der Leute /, "")})` : ""}`); // prettier-ignore
    if (nach.frage) zeilen.push(`  ${nach.frage}${vor.frage && vor.frage !== nach.frage ? ` (vorher: ${vor.frage.replace(/^FRAGE je Bild · /, "")})` : ""}`); // prettier-ignore
    const iz = inhaltZeile(vor.inhalt, nach.inhalt);
    if (iz) zeilen.push(iz);
    const dn =(nach.stocker || 0) - (vor.stocker || 0);
    const alt = new Set(vor.stockerZeilen || []);
    const neu = (nach.stockerZeilen || []).filter((s) => !alt.has(s)).slice(-STROM.stocker);
    if (dn > 0) zeilen.push(`  Stocker +${dn}${neu.length ? ": " + neu.join(" | ") : ""}`);
    const rot = [];
    if (vor.bilder && !nach.bilder) rot.push(leben.replace(/^das Bild/, "das Bild nach dem Tausch"));
    const u = folgeUrteil(vor, nach, [], kann);
    if (!o.neuGeladen) rot.push(...u.rot);
    if (!o.neuGeladen) zeilen.push(...u.offen.map((x) => "  OFFEN " + x));
    const still = / · kein Urteil an Zeit und Arbeit: .*$/.exec(u.tat);
    if (still) zeilen.push("  " + still[0].slice(3));
    return { zeilen, rot };
}
// der Tausch des Machers unter der Stimme der Welt: `tat` tauscht oder lädt; ein neuer Bruch steht ROT in der Konsole UND als
// Streifen über dem Spiel (`_kernBanner`), der Ausgang ist 1 — eine Kette `tausch && bild` hält am Bruch
// `eigen`: die Bücher des Tauschs (Dateinamen ohne Endung) — ihre Glieder stehen in der Antwort, auch wenn ihr Buch nicht wanderte
// DIE ANTWORT KOMMT IN SEKUNDEN, DAS URTEIL AN DER GESCHLOSSENEN WELT WIRD NACHGEREICHT (rein, fluss 40; Wort des Schöpfers 6.12.
// ≈ 20:14: „die werkstatt startet noch zu oft neu, nicht mit hotswaps, wir iterieren noch nicht in echtzeit … bei kontrolle teils
// mehrere minuten stehen“; Log der Folge an der Meister-Welt 19:05–20:20: die Welt baute nach dem Tausch noch 8 · 34 · 48 · 50 · 81 ·
// 89 · 113 s und viermal 240 s — 20:15 auch nach EINER Studio-Datei, 396 ms Tausch; bis fluss 40 wartete die Antwort jedes Machers
// darauf, vorher UND nachher): die Ableitung ist ein Blick (`ableitungZu(0)`) → { zeile, rot, imBau, nachreichen } — beide
// geschlossen: das Urteil steht an der ganzen Welt; vorher offen: es steht an einer Welt im Bau; nachher offen (`spaet` falsch, die
// Antwort): die Zahl steht mitten im Bau, OFFEN statt ROT, und die Tür (`nachreichLauf`, fluss 41) wartet das Ende ab;
// nachher offen nach seiner Frist (`spaet`): ROT, der Tausch hinterlässt eine Welt, die nach ANKUNFT_FRIST_S nicht schließt.
// Band: Vite-Leitfaden „Why Vite“ (2022): HMR macht nur die Kette vom geänderten Modul bis zur nächsten Grenze ungültig und bleibt
// „consistently fast regardless of app size“; Nielsen 1993: über 10 s verlässt die Aufmerksamkeit den Dialog — Soll ≤ 10 s
function ableitungUrteil(v, n, spaet = false) {
    const offen = (a) => (a && Array.isArray(a.baut) ? a.baut : []);
    const s = (a) => `${Math.round(((a && a.gewartetMs) || 0) / 1000)} s`;
    const felder = (a) => offen(a).slice(0, 4).join(", ");
    if (!v || !n) return { zeile: "Ableitung ungemessen — die Welt fährt Code vor fluss 38 (ihre Stimme trägt kein Ende der Ableitung)", rot: null, imBau: false, nachreichen: false }; // prettier-ignore
    const nachreichen = !spaet && offen(n).length > 0;
    const nachher = spaet ? ` · nachher ${offen(n).length ? `nach ${s(n)} noch offen (${felder(n)})` : `geschlossen nach ${s(n)}`}` : "";
    if (offen(v).length) return { zeile: `Ableitung: vorher baute die Welt noch (${felder(v)})${nachher} — das Urteil an Arbeit und Zeit steht an einer Welt im Bau`, rot: null, imBau: true, nachreichen }; // prettier-ignore
    if (nachreichen) return { zeile: `Ableitung: nachher baut die Welt noch (${felder(n)}) — die Zahl darüber steht mitten im Bau; das Urteil an der geschlossenen Welt reicht der Nachreicher nach (ein Wort an dich, nur bei ROT, höchstens ${ANKUNFT_FRIST_S} s)`, rot: null, imBau: true, nachreichen }; // prettier-ignore
    if (offen(n).length) return { zeile: `Ableitung: nachher nach ${s(n)} offen`, rot: `die Ableitung schließt nach dem Tausch nicht: nach ${s(n)} offen (${felder(n)}) — vorher geschlossen`, imBau: true, nachreichen: false }; // prettier-ignore
    return { zeile: spaet ? `Ableitung geschlossen nach ${s(n)} (die Zahl darüber steht an der ganzen Welt)` : "Ableitung geschlossen (die Zahl darüber steht an der ganzen Welt)", rot: null, imBau: false, nachreichen: false }; // prettier-ignore
}
// DAS URTEIL DES TAUSCHS (rein; die Antwort und der Nachreicher lesen DASSELBE): die Stimmen vorher ↔ nachher, der Tausch `o`, was
// er berühren kann (`kann`), seine Bücher (`eigen`), der Autor (`ich`) → { strom, ab, rot, fremd }. DER SCHADEN DES AUTORS (fluss 1):
// zwischen vorher und nachher stehen auch die Akte der anderen, die an der Tür vor ihm dran waren (4.12.: sechs Brüche aus „Akt 1155 ·
// auge · eval“ standen als Bruch eines Tauschs von fluss) — ein Bruch, der einen fremden Akt trägt, steht beim Namen dieses Akts, ROT
// ist nur der eigene (ohne Akt oder im Akt des Autors). Die Strömung (`stromUrteil`): ein Sprung der Arbeit ist ROT wie ein neuer
// Bruch, an einer Welt im Bau OFFEN; ein stehendes Bild ist ROT, auch an einer Welt im Bau
function tauschUrteil(vor, nach, o, kann, eigen, ich, spaet = false) {
    const fremdAkt = (z) => ((m) => m && m[1] !== ich)(/\[Akt \d+ · ([^·\]]+?) · [^\]]*\]\s*$/.exec(z));
    // der Nerv spricht selbst (sein Streifen, sein Log, `reflexEnde`): seine Zeilen im Bruch-Buch sind nie der Bruch dieses Tauschs —
    // der Nachreicher (fluss 40) las sonst das Rot des eigenen Reflexes, das in den Sekunden nach der Antwort ins Bruch-Buch fiel, als Riss
    const alle = stimmeNeu(vor, nach).filter((z) => !/^Bruch-Buch: NERV /.test(z));
    const strom = stromUrteil(vor.strom, nach.strom, o || {}, kann, eigen);
    const ab = ableitungUrteil(vor.ableitung, nach.ableitung, spaet);
    strom.zeilen.splice(1, 0, "  " + ab.zeile);
    const steht = (x) => x.startsWith("das Bild nach dem Tausch");
    if (ab.imBau) (strom.zeilen.push(...strom.rot.filter((x) => !steht(x)).map((x) => "  OFFEN (an einer Welt im Bau) " + x)), (strom.rot = strom.rot.filter(steht))); // prettier-ignore
    if (ab.rot) strom.rot.push(ab.rot);
    // (platz9, A2b) das Ende der Ankunft am Ort steht in der Antwort des Tauschs, mit Leuten im Blick vorher → am Urteil; weniger ist ROT
    const an = ankunftEnde(vor, nach);
    if (an.zeile) strom.zeilen.splice(2, 0, "  " + an.zeile);
    if (an.rot) strom.rot.push(an.rot);
    return { strom, ab, rot: [...alle.filter((z) => !fremdAkt(z)), ...strom.rot], fremd: alle.filter(fremdAkt) };
}
// (ankunft2, A23) vor dem Rot-Ende der Strömung: das Rot steht am Zug (`stimmeRot`), und `vorEnde` (der Beleg des Rufers) läuft, bevor der
// Prozess endet. Mutante „exit vor Beleg“: die Reihe bis A23 (der Rufer endete, das Abnahme-Buch blieb leer)
function stimmeRotEnde(o, rot, vorEnde, mutante = null) {
    if (mutante === "exit vor Beleg") return;
    if (o && typeof o === "object") o.stimmeRot = (rot || []).map((x) => String(x).slice(0, 200));
    if (typeof vorEnde === "function") vorEnde(o);
}
async function unterStimme(was, tat, reflex = null, kann = null, eigen = [], leitern = null, vorEnde = null) {
    const t0 = Date.now(); // vom Speichern (dem Ruf) bis zur Zeile der Strömung
    const vor = await weltStimme();
    rufGlied("Stimme vorher", vor.blickWarten ? `davon ${(vor.blickWarten / 1000).toFixed(1)} s hinter einem fremden Tausch` : "");
    const tv = Date.now();
    const o = await tat();
    rufTuer(o, tv);
    // DAS BILD VOR DER PRÜFUNG (A31b; Band vite-plugin-checker: die Prüfung läuft neben dem HMR und hält ihn nie): `reflex` als
    // Starter beginnt erst, wenn die Tür das Bild gab — seine 2,7 s (Akt 4743) stehen nie mehr zwischen Speichern und Bild
    const starte = () => (typeof reflex === "function" ? (reflex = reflex()) : reflex);
    if (o && (o.fehler || (o.alt && o.alt.length))) {
        if (starte()) await reflexEnde(was, reflex, vor, null);
        rufGlied("Reflex-Ende");
        return o;
    }
    const tt = Date.now();
    const nach = await weltStimme();
    rufGlied("Stimme nachher", nach.blickWarten ? `davon ${(nach.blickWarten / 1000).toFixed(1)} s hinter einem fremden Tausch` : "");
    if (starte()) rufGlied("Reflex-Plan");
    const ich = autorName();
    const { strom, ab, rot, fremd } = tauschUrteil(vor, nach, o, kann, eigen, ich);
    strom.s = +((Date.now() - t0) / 1000).toFixed(1);
    // wohin die Sekunden gingen (fluss 40): die Stimme vorher, die Tür samt Tausch (ein fremder Akt vor dir steht in ihr), die Stimme nachher
    const sek = (a, b) => ((b - a) / 1000).toFixed(1);
    if (o && typeof o === "object") o.strom = strom;
    console.log(`${strom.zeilen[0].replace(/^STROM/, `STROM ${was} · ${strom.s} s (Stimme vorher ${sek(t0, tv)} · Tür und Tausch ${sek(tv, tt)} · Stimme nachher ${sek(tt, Date.now())})`)}${strom.rot.length ? " · ROT" : ""}`); // prettier-ignore
    for (const z of strom.zeilen.slice(1)) console.log(z);
    // DIE ZAHL, BEVOR EINER FRAGT (fluss 39; die Reihen von heute fragten mit `eval`/`probe` die Zähler ihres Buchs — Bewohner, Werke,
    // Gruppen): jedes Maß einer Sprosse, das der Tausch bewegte, und jeder Kipp einer Sprosse steht in der Antwort, vorher → nachher
    for (const z of [...sprossenWechsel(vor.sprossen, nach.sprossen), ...masseWechsel(vor.masse, nach.masse, leitern)]) console.log("  " + z);
    if (o && o.speicher && o.speicher.zeile) console.log("  " + o.speicher.zeile);
    for (const z of fremd) console.log("  fremd (nicht dein Akt): " + z.split("\n")[0].slice(0, 240));
    await nebenRuf(`r._kernBanner("tausch-banner", ${JSON.stringify(rot.length ? `${was} ROT · ${rot[0].slice(0, 160)}` : null)}); return true;`);
    rufGlied("Urteil und Streifen");
    if (ab.nachreichen) console.log("  " + (await nachreichImpuls({ was, ich, t0, vor, o: { neuGeladen: !!(o && o.neuGeladen), neuLaden: (o && o.neuLaden) || null }, diff: (kann && kann.diff) || "", eigen }))); // prettier-ignore
    if (ab.nachreichen) rufGlied("Nachreichen");
    if (reflex) await reflexEnde(was, reflex, vor, nach);
    if (reflex) rufGlied("Reflex-Ende");
    // DIE FALSCHEN ROT DER ZEUGEN (werk26, `zeugenBuchen`): die OFFEN-Zeilen „Rot des Zeugen“ dieses Tauschs ins Gedächtnis des Geräts, und
    // jeder stehende Bruch geht hier einmal je Tag an den Halter seiner Datei (A54)
    for (const z of zeugenBuchen(strom.zeilen, "tausch", true)) console.log("  " + z);
    if (rot.length) {
        // (ankunft2, A23) DER BELEG VOR DEM ROT-ENDE (platz4 9.12., Akte 4458 und 4487: koerper-core.js + stamm/stoff-gang.js kamen an,
        // die Strömung nannte 5 Brüche der Ankunft, der Rufer endete hier — das Abnahme-Buch trug keinen Tausch, die Welt trug den Zug,
        // `lande` fand keinen Beweis): die Welt trägt den Zug, also steht sein Beleg, mit dem Rot darin, bevor der Rufer endet
        stimmeRotEnde(o, rot, vorEnde);
        console.log(JSON.stringify(o, null, 1));
        for (const x of rot) console.log("  ROT: " + x);
        console.log(`${was}: die Welt meldet ${rot.length} neuen Bruch — sie steht, aber sie ist nicht heil`);
        process.exit(1);
    }
    return o;
}
// DER NACHREICHER LEBT IN DER TÜR (fluss 41; Wort des Schöpfers 6.12. ≈ 19:00: „ihr habt das system wieder umgangen statt es robuster
// zu machen, dadurch wieder parallelprozesse“ — bis hier startete JEDER Tausch an einer Welt im Bau einen losgelösten node
// `werkbank.cjs nachreich`, der bis 271 s neben der Tür lebte): die Antwort des Tauschs fiel nachher an einer Welt im Bau — sie legt
// ihr Vorher in die Tür (`/nachreich`, ein freier Ruf, kein Akt), und die Tür, der EINE Prozess, der ohnehin wartet, wartet das Ende
// der Ableitung ab (`ableitungAbwarten`, Blicke über ihr eigenes `/lesen`, höchstens ANKUNFT_FRIST_S), liest die Stimme an der
// geschlossenen Welt und urteilt mit DEMSELBEN `tauschUrteil` gegen das Vorher. Reißt dort ein Maß, steht es als WORT an den Macher
// (vorn in seiner nächsten Antwort, an jedem Gerät) und als Streifen des Tauschs über dem Spiel; grün steht es im Log der Tür. EIN
// Nachreichen je Baum: der jüngste Tausch gilt, ein älterer endet beim Namen. `/akt` trägt die wartenden (`nachreich`) — jeder Griff
// (Schau, Studio-Zug, Landung) legt sein Vorher an dieselbe Stelle, nie in einen eigenen Prozess.
// Band: Language Server Protocol 3.17 (Microsoft, 2022): Diagnosen gehören dem EINEN Server und kommen per Push
// (`textDocument/publishDiagnostics`) zum Klienten, wann immer sie fertig sind — der Klient startet keinen Prozess je Änderung
async function nachreichImpuls(blatt) {
    const akt = await rufe("/akt").catch(() => null);
    if (!akt || !Array.isArray(akt.nachreich)) return `NACHREICHEN aus: die Tür an Port ${PORT} fährt Code vor fluss 41 (ihr \`/akt\` trägt kein \`nachreich\`) — das Urteil an der geschlossenen Welt fällt bis zu ihrer Übergabe (\`start --uebergabe\`) aus, kein Prozess startet`; // prettier-ignore
    const r = await rufe("/nachreich", blatt).catch((e) => ({ fehler: e.message }));
    return r && r.nachreich ? `NACHREICHEN in der Tür (${r.nachreich}): sie urteilt an der geschlossenen Welt und legt dir ein Wort nur bei ROT` : `NACHREICHEN fiel: ${String((r && r.fehler) || "keine Antwort").slice(0, 200)}`; // prettier-ignore
}
// die Zeile des Nachreichers (rein): das Urteil `u` (`tauschUrteil`) des Tauschs `was` nach `s` Sekunden → { log, wort } — `wort` nur bei ROT
function nachreichZeilen(was, s, u) {
    const kopf = `NACHGEREICHT ${was} · ${s} s nach dem Tausch`;
    const log = [`${kopf} · ${u.rot.length ? "ROT" : "GRÜN"} · ${u.strom.zeilen[0]}`, ...u.strom.zeilen.slice(1), ...u.rot.map((x) => "  ROT: " + x)]; // prettier-ignore
    const wort = u.rot.length ? `${kopf}, an der geschlossenen Welt ROT: ${u.rot[0].slice(0, 240)}${u.rot.length > 1 ? ` (+${u.rot.length - 1})` : ""} — ${u.strom.zeilen[0].slice(0, 120)}` : null; // prettier-ignore
    return { log, wort };
}
// das Nachreichen in der Tür (`/nachreich`): `je` die Map Baum → { id, …Blatt } der Tür; läuft, bis die Ableitung schließt oder ihre
// Frist reißt, und räumt seinen Eintrag, wenn er noch seiner ist
async function nachreichLauf(je, baum, id) {
    const uhr = () => new Date().toTimeString().slice(0, 8);
    const B = je.get(baum);
    if (!B || B.id !== id) return;
    try {
        const gewartetMs = await ableitungAbwarten();
        if (!je.get(baum) || je.get(baum).id !== id) return console.log(`${uhr()} [nachreich] ${B.was} (${baum}): abgelöst nach ${Math.round(gewartetMs / 1000)} s — ein jüngerer Tausch dieses Baums gilt`); // prettier-ignore
        const spaet = await weltStimme(gewartetMs);
        const u = tauschUrteil(B.vor, spaet, B.o, kopfKann(B.diff || ""), B.eigen || [], B.ich, true);
        zeugenBuchen(u.strom.zeilen, "nachreich"); // die stehenden Brüche (A54) — gemeldet erst in der Antwort eines Tauschs
        const z = nachreichZeilen(B.was, Math.round((Date.now() - B.t0) / 1000), u);
        console.log(`${uhr()} [nachreich] ${baum} · ${z.log.join("\n")}`);
        if (z.wort) await nachreichRot(B, u, z);
    } finally {
        if (je.get(baum) && je.get(baum).id === id) je.delete(baum);
    }
}
async function nachreichRot(B, u, z) {
    await nebenRuf(`r._kernBanner("tausch-banner", ${JSON.stringify(`${B.was} ROT (nachgereicht) · ${u.rot[0].slice(0, 160)}`)}); return true;`).catch(() => null); // prettier-ignore
    if (!B.ich) return; // ein Tausch ohne Autor hat keinen, dem das Wort gehört — sein Rot steht im Log und im Streifen
    const W = WL();
    W.wortAnhaengen([{ w: W.wortNeu({ von: "nachreicher", geraet: W.geraetHier(), an: [B.ich], text: z.wort }, Date.now()) }]); // prettier-ignore
}
// DER NERV (welt-nerv 1; Wort des Schöpfers 2.12.: „nervenströme, die schmerzen erzeugen, der riss der haut, des gliedes
// erkennbar“): Format, Lint, Namen, Verträge sind Glieder EINER Kette (package.json `nerv:glieder`). Seit werk20 gibt KEIN Tausch und kein
// Neuladen mehr einen Impuls (kein Prozess je Tausch, die Seite stößt ihre Strömung selbst) — `nerv` ist der Griff von Hand. Er feuert über den Glieder-Läufer
// (`glieder-lauf.cjs --nerv`) nur die Glieder, deren gelerntes Empfangsfeld eine bewegte Datei berührt, und jede offene Wunde;
// jedes Rot spricht in der OFFENEN WELT: als Zeile `NERV <glied>: <seine rote Zeile>` im Bruch-Buch (`_bruchMelden`, der EINE
// Melder) und als Streifen über dem Spiel, bis das Glied wieder grün feuert.
const nervGlied = (cmd) => {
    const [kopf, zweit] = cmd.replace(/^node (scripts\/)?/, "").replace(/^npm run /, "").split(" ");
    return kopf.replace(/\.(cjs|js|mjs)$/, "") + (zweit && zweit.startsWith("--") ? " " + zweit : "");
};
// die Schmerz-Zeilen eines Nerv-Urteils (rein): je rotem Glied EINE, mit dem Namen des Glieds und seinem letzten roten Wort
// DAS GLIED, DAS AN DER GRENZE FIEL, IST EINE WUNDE (fluss 23; diag-wetter-wache --quelle erreichte die 50 s nie, und die Wunde kam nie
// beim Macher an — der Läufer schrieb `ende`, die Zeilen lasen nur `rot`): EINE Zeile für alle Grenz-Glieder, die ersten vier beim Namen
// (am Meister fielen 41 auf einmal — je Glied eine Zeile war eine Flut; `node --check x.js` heißt x.js, nicht --check)
const grenzName = (c) => (/^node -(-check|c) /.test(c) ? c.split(" ").pop() : nervGlied(c));
const nervZeilen = (u) => {
    const g = u.grenze || [];
    const zahl = g.length > 1 ? `en ${g.length} Glieder` : " 1 Glied";
    const namen = g.slice(0, 4).map(grenzName).join(", ") + (g.length > 4 ? " …" : "");
    return [
        ...u.rot.map((x) => `NERV ${nervGlied(x.cmd)}: ${(x.worte[x.worte.length - 1] || "Ausgang " + x.ausgang).slice(0, 300)}`),
        ...(g.length ? [`NERV an der ${u.ende || "Lebensgrenze"} fiel${zahl} ungeurteilt (${namen}) — sie feuern im nächsten Impuls vorn (sofort: der Griff \`nerv ganz\`)`] : []), // prettier-ignore
    ];
};
// WER DER NERV IST (rein): der Autor des Rufers und sein Baum — der Text für Zeile und Streifen, der Name seines Streifens
const nervWo = (autor, kopf, wip) => {
    const a = String(autor || "ohne Autor");
    return { text: `${a} · Baum ${kopf || "?"}${wip ? "+WIP" : ""}`, id: "nerv-banner-" + a.replace(/[^\w-]/g, "_") };
};
// DER STREIFEN GEHÖRT DEM, DER DIE DATEI BERÜHRTE (Koordinator 4.12. 19:39: drei rote NERV-Streifen über einem Sechstel der
// Meister-Welt — wetter mit diag-studio-vertrag an gelaende-core §9, tag und form mit „die Instanz-Wand feuert nicht“, keiner davon
// ein Buch dessen, der tauschte; dieselbe Klasse wie der Haken, b34d8ff9): die Dateien, die eine rote Zeile nennt (`pfad.js` oder
// `buch:zeile`), als Namen ohne Endung — rein
const nervDateien = (z) => [...new Set([...String(z).matchAll(/\b((?:[\w-]+\/)*[\w.-]+?)(?:\.(?:c?js|mjs|json|md|html)\b|:\d+)/g)].map((m) => m[1].split("/").pop().replace(/\.(c?js|mjs|json|md|html)$/, "")).filter((n) => !/^\d|^https?$/.test(n)))]; // prettier-ignore
// eigen: die Zeile nennt eine Datei, die der Autor berührte (`eigen`: Pfade seines Baums seit der Linie und sein WIP) — rein
const nervEigen = (z, eigen) => { const n = new Set(eigen.map((d) => d.split("/").pop().replace(/\.(c?js|mjs|json|md|html)$/, ""))); return nervDateien(z).some((d) => n.has(d)); }; // prettier-ignore
// die Befehlszeile eines Prozesses (Windows: Win32_Process) — die Ablösung beendet nur den Nerv DIESES Baums, nie eine fremde PID,
// die das Schloss nach einem Absturz zufällig wieder trägt
function nervBefehlszeile(pid) {
    const cp = require("child_process");
    if (process.platform !== "win32") return cp.spawnSync("ps", ["-o", "args=", "-p", String(pid)], { encoding: "utf8" }).stdout || "";
    return cp.spawnSync("powershell", ["-NoProfile", "-NonInteractive", "-Command", `(Get-CimInstance Win32_Process -Filter 'ProcessId=${Number(pid)}').CommandLine`], { encoding: "utf8", windowsHide: true }).stdout || "";
}
async function nervSelbsttest() {
    const f = [];
    const z = "NERV diag-wetter-wache --quelle: ❌ ROT — stamm/gelaende-fern.js:12 liest die Wanduhr";
    if (!nervEigen(z, ["stamm/gelaende-fern.js"]) || nervEigen(z, ["stamm/dienst.js"])) f.push("nervEigen: der Streifen gehört dem Buch, das das Glied nennt");
    if (nervWo("fluss24", "1a2b3c4d", false).text !== "fluss24 · Baum 1a2b3c4d") f.push(`nervWo: ${nervWo("fluss24", "1a2b3c4d", false).text}`);
    // die Schranke: die lebende Tür des Geräts (oder 4496) fällt vor dem ersten Byte, die eigene Attrappe antwortet
    let getroffen = 0;
    const lebend = require("http").createServer((q, a) => (getroffen++, a.end("{}")));
    await new Promise((ja) => lebend.listen(0, "127.0.0.1", ja));
    const fiel = await werkbankRuf(lebend.address().port, "/lesen", { code: "return 1" }).then(() => null, (e) => e.message);
    if (!fiel || !/ein Selbsttest ruft nie eine lebende Tür/.test(fiel) || getroffen) f.push(`die lebende Tür hörte den Selbsttest (${getroffen} Rufe, ${fiel})`);
    attrappeAn(lebend.address().port);
    const da = await werkbankRuf(lebend.address().port, "/akt", {}).then(() => "Antwort", (e) => e.message);
    if (da !== "Antwort" || getroffen !== 1) f.push(`die eigene Attrappe antwortet nicht: ${da}`);
    lebend.close();
    if (selbsttestTuer(4496, true, true) !== null || selbsttestTuer(4496, false, false) !== null || !selbsttestTuer(4496, true, false)) f.push("selbsttestTuer: frei in der CI und ohne Selbsttest, sonst fällt der Ruf");
    return f;
}

Object.assign(WERKBANK_NAMEN, { bruchFremdZeilen, stimmeOffen, STROM, gliederDerSeite, stromSeite, inhaltZeile, seitenStimmeSeite, STIMME_BLICK, ableitungZu, ABLEITUNG_BLICK, WACHE_SCHNITT, ableitungWarten, ableitungAbwarten, weltStimme, weltStimmeLesen, stromDerTuer, stromKann, stromGlieder, stromUrteil, ableitungUrteil, tauschUrteil, stimmeRotEnde, unterStimme, nachreichImpuls, nachreichZeilen, nachreichLauf, nachreichRot, nervGlied, grenzName, nervZeilen, nervWo, nervDateien, nervEigen, nervBefehlszeile, nervSelbsttest }); // prettier-ignore
module.exports = { binden: () => { ({ ANKUNFT_FRIST_S, BRUCH_STAND_JS, ankunftEnde, PORT, SCHWUND, SPROSSE_BRUCH, WL, attrappeAn, autorName, blickKlassen, folgeUrteil, kopfKann, masseWechsel, nebenRuf, reflexEnde, rufGlied, rufTuer, rufe, selbsttestTuer, sleep, sprossenWechsel, stimmeNeu, werkbankRuf, zeugenBuchen } = WERKBANK_NAMEN); } }; // prettier-ignore
