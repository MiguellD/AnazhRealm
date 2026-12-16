"use strict";
// werkbank-treppe-schritt.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): treppeSchritt · wacheGleichesSelbsttest · taktVorZeile · treppeVon · treppeVomSchein · tuerAufrufErbe
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { AA, BILD_ART, TAUSCH_BAND, TREPPE, TREPPE_UHR, ankunftHaengtZeile, ankunftTaeter, bildNachAbleitung, bildZeitUrteil, codeDerZeile, tauschRueckGrund, treppeAngekommen, treppeFrist, treppeLadeS, wacheGroesse } = WERKBANK_NAMEN; // prettier-ignore

// DIE TREPPE ALS FUNKTION (treppe1, Schlange A2 „halbe Welt nach kaltem Kopf und Treppe zur ganzen Seite“; DENKWEISE Satz 8: nach dem
// Sprung steht die Welt im ersten Bild so, wie sie kalt geladen stünde): EINE Treppe von der halben Welt (die Linie + kalte Fracht oder
// nachgespielte Geschichte, `halb`) zur ganzen Seite (Stufe 1, die Heilung: Fracht und Geschichte fallen) und weiter (2 der Neustart
// der Tür · 3 die Sperre). Die Stufe, auf der die Welt zur Zeit t stehen muss, ist eine Funktion aus Ladestufe und Zeit — kein Zähler,
// den ein Takt fortschreibt (bis hier `wurfTakte`, je Takt +1 oder 0), keine Frist, die neben der Ladung gehalten wird:
//   stufe  die Ladestufe, die die Seite trägt (0 die Welt wie geladen, halb oder ganz · 1 die ganze Seite · 2 die neue Tür · 3 gesperrt)
//   t      { ladeS: s seit dem Beginn der offenen Ladung | null · wurfS: s, seit denen der Takt ohne Abriss wirft | null (GESCHICHTE: der
//           erste werfende Takt deckt seinen Takt) · dauern: die letzten Ankünfte des Geräts in s · halb · kann: die Tür kann heilen }
//   →      { tat: null | "heilen" | "neustart" | "sperre", ziel: die Stufe danach, fristMs, bisS: die Sekunde der Ladung, an der die
//           nächste Stufe fällig ist (null: keine), halb, warum }
// Die halbe Welt ist ein Kalt-Laden mit Fracht: sie steht im Band der Ankünfte dieses Geräts, oder die Fracht ist der Verdacht — ihre
// Frist ist 1 × die langsamste der letzten Ankünfte (≥ minMs); die ganze Seite trägt keinen Verdacht mehr und wartet 2 × (`treppeFrist`).
// Der Wurf zählt in Zeit: wirft der Takt TREPPE.wurfTakte Takte lang ohne Abriss, steigt Stufe 0 (ein halber Takt trägt das Zittern des
// Intervalls). Band: Kubernetes Deployment und Probes (kubernetes.io 2024) — progressDeadlineSeconds 600 s ohne Wissen, Liveness
// failureThreshold 3 × periodSeconds 10 s = 30 s, dann der Neustart. Rein
function treppeVon(stufe, t, mutante = null) {
    const D = (t.dauern || []).filter(Number.isFinite);
    const halb = !!t.halb && stufe === 0;
    const fristMs = halb && D.length && mutante !== "halb wie ganz" ? Math.min(TREPPE.maxMs, Math.max(TREPPE.minMs, 1000 * Math.max(...D))) : treppeFrist(D); // prettier-ignore
    const r = (tat, ziel, warum) => ({ tat, ziel, fristMs, bisS: null, halb, warum });
    const wirft = mutante !== "ohne Wurf" && t.wurfS != null && t.wurfS * 1000 >= (TREPPE.wurfTakte - 0.5) * TREPPE.taktMs;
    if (wirft && stufe === 0 && t.kann) return r("heilen", 1, "wurf");
    if (t.ladeS == null || stufe >= 3) return r(null, stufe, null);
    // NACH DER HEILUNG KEIN KREIS (platz2): die geheilte Seite antwortet und wirft wieder — der Fehler steht im Code der Welt, kein
    // zweites Laden heilt ihn; die Treppe sperrt laut, ohne die Frist abzuwarten (Erlang/OTP: intensity 1, darüber nach oben)
    if (wirft && stufe >= 1 && t.antwortet && mutante !== "im Kreis") return r("sperre", 3, "wurf");
    if (t.ladeS * 1000 < fristMs) return { ...r(null, stufe, null), bisS: fristMs / 1000 };
    if (stufe === 0 && t.kann) return r("heilen", 1, "frist");
    // der Neustart der Tür heilt eine STUMME Seite (Haupt-Faden, Browser, Tür) — über einer antwortenden, die nach der Heilung wieder
    // hängt, wäre er das zweite Laden desselben Falls (OMEN 9.12.: Heilung → Neustart → Wiederkehr → …, über eine Stunde)
    if (stufe === 0 || (stufe === 1 && !(t.antwortet && mutante !== "im Kreis"))) return r("neustart", 2, "frist");
    return r("sperre", 3, "frist");
}
// DER NERV DER TREPPE (still bis zum Bruch, O(1) auf den Werten, die der Schritt ohnehin setzt): die Stufe steigt nur mit einer Tat und
// genau auf deren Ziel (heilen 1 · neustart 2 · sperre 3), sie fällt nur mit der Ankunft auf 0 — sonst der Text des Bruchs. Rein
const TREPPE_ZIEL = Object.freeze({ heilen: 1, neustart: 2, sperre: 3, angekommen: 0 });
function treppeStieg(vor, nach, tat) {
    const soll = tat in TREPPE_ZIEL ? TREPPE_ZIEL[tat] : vor;
    if (nach === soll || (tat === "neustart" && nach === Math.max(vor, 2))) return null;
    return `NERV DER TREPPE (treppe1): die Stufe ging ${vor} → ${nach} mit der Tat ${tat || "keiner"} (Soll ${soll}: sie steigt nur mit einer Tat auf deren Ziel und fällt nur mit der Ankunft) — Täter scripts/werkbank.cjs treppeSchritt`;
}
// DER SCHRITT DER TREPPE (rein): `t` der Stand { stufe, ab, nav, frist, dauern, herkunft, halb, wurfAb }, `s` die Seite, `kannHeilen` (die Tür lauscht,
// keine Heilung läuft) → { tat: null | "angekommen" | "heilen" | "neustart" | "sperre", text } — `t` wird fortgeschrieben
// DER ZEUGE JEDER STUFE (platz8, A134; Meister-Welt 15.12. 02:58: „DIE TREPPE 1: die angekommene Welt warf in 3 Takten …“ ohne Wurf und
// ohne Akt — der Koordinator riet auf den Zug der Folge, die Welt warf unter seiner eigenen Schau +10 J): jede Zeile nennt den ersten Wurf
// wörtlich (`wurfWas` aus dem Bruch-Buch, sonst `_loopWurfZuletzt` der Fehler-Grenze) und den Akt, der lief oder zuletzt ging. Rein
function treppeZeuge(s, akt, jetzt) {
    const was = String((s && ((s.wurfWas && s.wurfWas[0]) || s.wurfZuletzt)) || "(ohne Text)").split(/\r?\n/)[0].replace(/^Loop-Frame-Fehler abgefangen \(die Welt läuft weiter\): /, "").slice(0, 160); // prettier-ignore
    const wo = String((s && s.wurfWo && s.wurfWo[0]) || "(ohne Ort)").slice(0, 120);
    const a = akt && Number.isFinite(akt.nr) ? `Akt ${akt.nr} (${akt.autor} · ${akt.was}, ${akt.laeuft ? `läuft seit ${Math.round((jetzt - akt.seit) / 1000)} s` : `endete vor ${Math.round((jetzt - akt.ende) / 1000)} s`})` : "keiner seit der Ladung"; // prettier-ignore
    return ` · der erste Wurf wörtlich: ${was} @ ${wo} · der Akt davor: ${a}`;
}
// DER AKT, DER UHR UND ORT ZURÜCKBRINGT (platz8, A134; 15.12. 02:58: die Schau +10 J des Koordinators warf 1 031-mal, die Treppe 1 lud
// die Seite MITTEN in seinem Akt neu — 23 s Heilung, die Schau verlor ihr Bild, die Uhr stand danach wieder dort): eine Schau oder Fahrt
// ist GESCHICHTE mit Ende, ihr Wurf gilt der Zeit, die sie besucht, nicht der Welt, die bleibt. Die Treppe nennt ihn ihrem Halter und
// zählt nach ihrem Ende neu; wirft die Welt dann weiter, lädt die Treppe 1. Band: Kubernetes Liveness-Probe — die Probe ruht, solange
// der Container im Wartungs-Zustand steht (initialDelay/terminationGrace), sie startet nie mitten in einem gewollten Übergang neu
const AKT_KEHRT = /^\/(schau|fahrt)\b/;
function treppeSchritt(t, s, jetzt, kannHeilen, mutante = null, fremd = [], akt = null) {
    const zeuge = treppeZeuge(s, akt, jetzt);
    // eine neue Seite, die keine Ladung der Tür trug (sie lud selbst): ihre Uhr läuft ab ihrer Herkunft
    if (s && s.herkunft && s.herkunft !== t.herkunft) {
        t.herkunft = s.herkunft;
        Object.assign(t, { wurf: 0, wurfAb: null, wurfRuhig: 0 }); // die Würfe zählt jede Seite ab 0
        // (platz2) `fremd`: die Tür sah diese Seite nicht laden (eine Übergabe, eine Wiederkehr) — ihre Uhr ab der Herkunft ist ihr ALTER,
        // nie die Dauer ihrer Ankunft
        // (A17) `seite`: die Herkunft der Seite DIESER Ladung — der Nerv `treppeBlind` liest sie; die Ruhe beginnt mit jeder Ladung bei 0
        // (A17) `wechsel`: die Herkunft ist ein Welt-Wechsel am Ort (`_weltAnfang` > 0) — er trägt die Frist der kalten Ladung, schreibt sie
        // aber nie: seine Dauer (OMEN 9.12.: 41 s) ist keine kalte Ankunft und drückte die Frist der nächsten kalten Ladung auf 120–134 s
        // Eine Ladung der Tür (`tuerLadung`, `lade`) bleibt dieselbe, wenn ihre Seite am Ort wechselt (die Geschichte spielt einen
        // Kern-Tausch nach, OMEN 9.12. 19:01: 13 s nach der Navigation) — sie ist kalt, ihr Beginn bleibt der des Ladens
        const eigen = t.ab && t.tuerLadung && s.wechsel && mutante !== "Wechsel als Ladung";
        if (!eigen && (!t.ab || s.herkunft > t.ab + 5000)) Object.assign(t, { fremd: !t.ab, ab: s.herkunft, ruhtMs: 0, seite: s.herkunft, wechsel: !!s.wechsel, tuerLadung: false, nav: true, frist: treppeVon(t.stufe, t).fristMs }); // prettier-ignore
        else if (s.herkunft >= t.ab - 2000) t.seite = s.herkunft;
    }
    // DIE WÜRFE ZÄHLEN IN JEDEM TAKT (tuer4): auch an einer angekommenen Welt — ein heißer Tausch, der den Takt werfen lässt, kommt nach
    // der Ankunft (leib1 8.12. `leibStetig is not a function`); bis hier zählte die Treppe nur, solange eine Ladung offen stand
    // (treppe1) kein Zähler: `wurfAb` ist die Zeit des ersten werfenden Takts ohne Abriss (GESCHICHTE), die Dauer rechnet `treppeVon`
    if (s && Number.isFinite(s.wurf)) {
        t.wurfAb = s.wurf - (t.wurf || 0) >= TREPPE.wurfMin ? (t.wurfAb ?? jetzt) : null;
        t.wurf = s.wurf;
        if (t.wurfAb == null) t.wurfRuhig = s.wurf; // der Zähler im letzten ruhigen Takt: wer danach mehr trug, kam nach dem ersten Wurf
    }
    if (t.wurfAb == null) t.nullNr = null; // die Folge der Würfe riss ab: ein neuer Wurf ist eine neue Geschichte
    const lage = (ladeS) => ({ ladeS, wurfS: t.wurfAb == null ? null : (jetzt - t.wurfAb + TREPPE.taktMs) / 1000, dauern: t.dauern, halb: t.halb, kann: kannHeilen, antwortet: !!s }); // prettier-ignore
    // DIE TREPPE 0 — DER LETZTE STABILE STAND (tuer4; Schöpfer 8.12. 20:30: „beim Fehler wird nicht automatisch auf den letzten stabilen
    // Stand, oder?“ — leib1 `leibStetig is not a function`, ferne1 der rote Horizont: zweimal trug die Meister-Welt einen fremden Tausch,
    // bis sein Macher selbst zurücktauschte): wirft der Takt (≥ TREPPE.wurfMin je Takt) und trägt die Welt fremde Tausche, nimmt die Tür
    // im selben Takt GENAU den jüngsten (alle Dateien seines Akts) auf die Linie zurück und sagt es seinem Macher — die Seite bleibt, nur
    // das fremde Buch fällt. Wirft sie danach weiter, steigt die Treppe nach TREPPE.wurfTakte auf 1 (die ganze Seite). Der Bruch bleibt
    // ROT beim Macher, nie still: das ist kein fail-soft, die Welt trägt nur sofort wieder, was gelandet ist. Band: Kubernetes Deployment
    // `rollout undo` (die vorige Revision, nicht der Neustart des Knotens); Erlang/OTP release_handler (eine fehlgeschlagene Installation
    // fällt auf die alte Version, das System läuft weiter)
    // (platz8, A134; OMEN-Nacht 14./15.12.: sechs Seiten-Neuladungen, zwei fremde Züge verloren) der Täter ist ein Zug VOR dem ersten Wurf:
    // wer kam, als die Seite schon warf (`wurfVor` ≥ der ruhige Zähler + wurfMin, oder getauscht nach dem ersten werfenden Takt), fällt nie —
    // sonst fiel der Unschuldige, die Würfe blieben und die Treppe 1 lud die ganze Seite. Band: git bisect (Torvalds/Hamano 2005) — der
    // Schuldige ist der erste Stand, an dem der Fehler steht, nie ein späterer
    const vorWurf = (x) => !(mutante !== "Zug nach dem Wurf" && ((Number.isFinite(x.wurfVor) && Number.isFinite(t.wurfRuhig) && x.wurfVor >= t.wurfRuhig + TREPPE.wurfMin) || (t.wurfAb != null && Number.isFinite(x.seitS) && x.seitS * 1000 < jetzt - t.wurfAb))); // prettier-ignore
    const F = (fremd || []).filter((x) => x && x.datei && Number.isFinite(x.nr) && vorWurf(x));
    if (mutante !== "ohne Null" && t.wurfAb != null && kannHeilen && F.length && t.nullNr == null) {
        // der Täter aus dem Stapel (`treppeStapel`: die innerste Funktion, die ein fremder Text definiert), sonst der jüngste
        const S = mutante === "ohne Stapel" ? [] : F.filter((x) => Number.isFinite(x.stapel));
        const jung = (S.length ? S : F).reduce((a, x) => ((x.stapel ?? 0) < (a.stapel ?? 0) || ((x.stapel ?? 0) === (a.stapel ?? 0) && x.seitS < a.seitS) ? x : a)); // prettier-ignore
        const wer = F.filter((x) => x.nr === jung.nr);
        t.nullNr = jung.nr;
        return { tat: "zurueck", nr: jung.nr, autor: jung.autor, dateien: wer.map((x) => x.datei), text: `DIE TREPPE 0: der Takt der Welt wirft (${s.wurf} Würfe der Fehler-Grenze des Loops, ≥ ${TREPPE.wurfMin} je Takt) — ${Number.isFinite(jung.stapel) ? "der fremde Tausch, dessen Text die werfende Funktion trägt," : "der jüngste fremde Tausch"} fällt auf die Linie: Akt ${jung.nr} von ${jung.autor} (${wer.map((x) => x.datei).join(", ")}, seit ${jung.seitS} s) — die Seite bleibt stehen${zeuge}` }; // prettier-ignore
    }
    if (!t.ab) {
        // die angekommene Welt, die weiter wirft (ohne fremden Tausch, oder nach der Treppe 0): die ganze Seite, wie an der offenen Ladung
        if (treppeVon(t.stufe, lage(null), mutante).tat === "heilen") {
            // unter einer Schau oder Fahrt (`AKT_KEHRT`): einmal je Akt das Wort an ihren Halter, die Würfe zählen nach ihrem Ende neu
            if (akt && akt.laeuft && AKT_KEHRT.test(akt.weg || "") && mutante !== "Wurf im Akt lädt") {
                t.wurfAb = null;
                if (t.aktWurf === akt.nr) return { tat: null };
                t.aktWurf = akt.nr;
                return { tat: "aktwurf", autor: akt.autor, text: `DIE TREPPE WARTET: die Welt warf in ${TREPPE.wurfTakte} Takten in Folge (${s.wurf} Würfe der Fehler-Grenze des Loops) unter einem Akt, der Uhr und Ort zurückbringt — die Seite bleibt, der Wurf gehört der besuchten Zeit, nach dem Ende des Akts zählt die Treppe neu${zeuge}` }; // prettier-ignore
            }
            return (t.stufe = 1), (t.wurfAb = null), { tat: "heilen", text: `DIE TREPPE 1: die angekommene Welt warf in ${TREPPE.wurfTakte} Takten in Folge (${s.wurf} Würfe der Fehler-Grenze des Loops)${t.nullNr != null ? ` auch nach der Treppe 0 (Akt ${t.nullNr} zurück auf der Linie)` : ""} — die ganze Seite lädt neu${zeuge}` }; // prettier-ignore
        }
        return { tat: null };
    }
    const seitS = Math.round(treppeLadeS(t, jetzt)); // (A17) ohne die Ruhe unter den Akten — der Beginn selbst bewegt sich nie
    if (treppeAngekommen(t, s)) {
        const war = t.stufe;
        // DIE DAUER IST DIE DER SEITE (platz2): ihr erstes Weltbild ab der Navigation (`weltbild`); ohne sie die Uhr der Ladung — nie das
        // Alter einer Seite, die die Tür nicht laden sah (`fremd`: an der OMEN 9.12. stand so 18 223 … 25 543 s im Gedächtnis, die Frist am
        // Deckel 1 800 s). Mutante „Alter als Dauer“: die Regel bis platz2
        // (A17) die Ladung der Tür, deren Seite am Ort wechselte: ihr Weltbild zählt ab dem Wechsel — die kalte Dauer ist die Uhr der Ladung
        const dauer = t.tuerLadung && s.wechsel ? seitS : Number.isFinite(s.weltbild) && mutante !== "Alter als Dauer" ? Math.round(s.weltbild) : t.fremd && mutante !== "Alter als Dauer" ? null : seitS; // prettier-ignore
        if (dauer != null && !(t.wechsel && mutante !== "Wechsel als Ladung") && (dauer * 1000 <= TREPPE.maxMs || mutante === "Alter als Dauer")) t.dauern = [...t.dauern, dauer].slice(-TREPPE.ankuenfte); // prettier-ignore
        Object.assign(t, { ab: null, ruhtMs: 0, seite: null, wechsel: false, tuerLadung: false, stufe: 0, frist: treppeFrist(t.dauern), wurfAb: null, fremd: false, tatAb: null });
        return { tat: "angekommen", text: war ? `DIE TREPPE: die Welt kam auf Stufe ${war} an — nach ${seitS} s, die Treppe steht wieder auf 0` : null }; // prettier-ignore
    }
    // EINE ANKUNFT, DIE IN JEDEM TAKT WIRFT, SCHLIESST NIE (tuer4; OMEN 8.12. 18:53: `belichtungDerStunde is not a function` in jedem Bild
    // einer halben Seite, die Treppe wartete ihre Frist — bis 1 800 s —, 46 min ohne Ankunft): steigt der Zähler der Fehler-Grenze des
    // Loops (`_loopErrorCount`, dirigent-takt `_loopErrorBoundary`) in TREPPE.wurfTakte Takten in Folge um mindestens TREPPE.wurfMin
    // (≥ 1 Wurf je Sekunde: der Takt der Welt wirft, nicht ein Glied einmal — die Radeon trug 0, die OMEN 110 in 30 min), wartet Stufe 0
    // keine Frist — die GANZE Seite lädt neu (die Heilung: kalte Fracht und Geschichte fallen mit ihr). Band: Kubernetes Liveness-Probe —
    // periodSeconds 10, failureThreshold 3: drei Fehlschläge in Folge, dann der Neustart, nie die Frist des Starts abwarten
    const V = treppeVon(t.stufe, lage(seitS), mutante);
    t.frist = V.fristMs;
    if (!V.tat) return { tat: null };
    const vor = t.stufe;
    const zeile = ankunftHaengtZeile(s, seitS, V.warum === "wurf");
    const wurf = `warf in ${TREPPE.wurfTakte} Takten in Folge (${s && s.wurf} Würfe der Fehler-Grenze des Loops)`;
    if (V.tat === "heilen" && V.warum === "wurf")
        return (t.stufe = 1), (t.wurfAb = null), tatUhr(t, jetzt, mutante), { tat: "heilen", taeter: ankunftTaeter(s, true), text: `DIE TREPPE 1: ${zeile} — die Welt kam ${seitS} s nach ihrer Ladung nicht an und ${wurf}, sie schließt nie: die ganze Seite lädt am Ort neu, ohne die Frist abzuwarten, Fracht und Geschichte fallen — einmal je Fall${zeuge}` }; // prettier-ignore
    if (V.tat === "sperre" && V.warum === "wurf")
        return (t.stufe = 3), (t.wurfAb = null), { tat: "sperre", taeter: ankunftTaeter(s, true), text: `DIE TREPPE 3 — GESPERRT: ${zeile} — die geheilte Seite antwortet und ${wurf}: der Fehler steht im Code der Welt, kein zweites Laden desselben Falls (Stufe ${vor} → 3), der Täter ist dran${zeuge}` }; // prettier-ignore
    const kopf = `${zeile} — die ${V.halb ? "halbe " : ""}Welt kam ${seitS} s nach ihrer Ladung nicht an (Frist dieses Geräts ${Math.round(t.frist / 1000)} s${t.dauern.length ? ` = ${V.halb ? 1 : TREPPE.faktor} × ${Math.max(...t.dauern)} s, die langsamste der letzten ${t.dauern.length} Ankünfte${V.halb ? " — sie trägt fremde Fracht oder Geschichte, steht sie nicht im Band des Geräts, ist die Fracht der Verdacht" : ""}` : `, ohne Ankunft im Gedächtnis: ${TREPPE.ohneMs / 1000} s = 3 × die langsamste kalte Ankunft der Linie`})`; // prettier-ignore
    const taeter = ankunftTaeter(s, false);
    // (A2) der Nerv liest die Uhr der Stufe, bevor die Tat sie neu stellt: stieg sie vor ihrer eigenen Frist ab der Tat, ist das der Bruch
    const eile = V.tat !== "heilen" ? treppeEile(t, V.tat, jetzt) : null;
    const nerv = (x) => (eile ? `${eile} · ${x}` : x);
    if (V.tat === "heilen") return (t.stufe = 1), tatUhr(t, jetzt, mutante), { tat: "heilen", taeter, text: `DIE TREPPE 1: ${kopf} — ${V.halb ? "die ganze Seite lädt am Ort neu, Fracht und Geschichte fallen" : "die Welt lädt am Ort neu, Fracht und Geschichte fallen"} — einmal je Fall${zeuge}` }; // prettier-ignore
    if (V.tat === "neustart") return (t.stufe = 2), tatUhr(t, jetzt, mutante), { tat: "neustart", taeter, eile, text: nerv(`DIE TREPPE 2: ${kopf} — ${s ? "" : "die Seite ist stumm: "}die Tür startet neu mit dem Code ihres Baums${zeuge}`) }; // prettier-ignore
    return (t.stufe = 3), { tat: "sperre", taeter, eile, text: nerv(`DIE TREPPE 3 — GESPERRT: ${kopf} — auch nach ${vor >= 2 ? "dem Neustart der Tür" : "der Heilung"}; sie lädt nicht wieder, die Welt hängt an diesem Term (Buch der Terme: stamm/dirigent-ankunft.js), der Täter ist dran${zeuge}`) }; // prettier-ignore
}
// DIE UHR DER STUFE BEGINNT MIT IHRER TAT (A2; tuer-4496 9.12. 15:35: die Heilung der halben Welt wartete 56 s hinter einem Akt, die
// Frist der Stufe 1 zählte ab der alten Ladung — 13 s blieben, die Treppe 3 sperrte 20 s nach der Tat). Band: Kubernetes Deployment,
// progressDeadlineSeconds 600 s, zählt ab dem Beginn des Rollouts, ein pausierter Rollout prüft keine Frist. `tatAb` ist GESCHICHTE
// (die Zeit der Tat), `ab` der Beginn der Uhr; die Ladung der Tat (`lade`) stellt `ab` erneut, wenn sie wirklich beginnt. Rein
function tatUhr(t, jetzt, mutante = null) {
    t.tatAb = jetzt;
    if (mutante !== "Frist ab der alten Ladung") Object.assign(t, { ab: jetzt, ruhtMs: 0 });
}
// DER NERV DER EILENDEN TREPPE (A2, O(1) auf den Werten des Schritts): steigt die Treppe nach einer Tat durch die FRIST weiter, bevor
// seit dieser Tat die Frist ihrer Stufe verging, zählte die Uhr ab etwas anderem als der Tat — der Text des Bruchs, sonst null. Rein
function treppeEile(t, tat, jetzt) {
    if (!(tat === "neustart" || tat === "sperre") || !Number.isFinite(t.tatAb) || !Number.isFinite(t.frist)) return null;
    const seit = jetzt - t.tatAb;
    if (seit >= t.frist) return null;
    return `NERV DER EILENDEN TREPPE (A2): Stufe ${t.stufe} → ${tat} ${Math.round(seit / 1000)} s nach ihrer Tat, die Frist der Stufe ist ${Math.round(t.frist / 1000)} s (Kubernetes progressDeadlineSeconds zählt ab dem Beginn des Rollouts) — die Uhr lief ab der alten Ladung · Täter scripts/lib/werkbank-treppe-schritt.cjs tatUhr`; // prettier-ignore
}
// DER AUFRUF ERBT (rein, netz1): `eigen` der Aufruf des Nachfolgers, `vor` der des Vorgängers aus der Übergabe → { aufruf, anders } — die
// Schalter (`--echt`, `--seite`, `--ort`, `--serie` …) sind die des Vorgängers, nur die Datei (der Baum des neuen Codes) die eigene;
// `--uebergabe` gehört keinem Aufruf. Ein Vorgänger älteren Codes reicht keinen Aufruf: dann der eigene, wie er kam
function tuerAufrufErbe(eigen, vor) {
    const ohne = (a) => (Array.isArray(a) ? a.filter((x) => x !== "--uebergabe").map(String) : null);
    const v = vor && ohne(vor.argv);
    if (!v || v[0] !== "start") return { aufruf: { datei: eigen.datei, argv: ohne(eigen.argv) }, anders: null };
    const e = ohne(eigen.argv);
    const anders = e.join(" ") === v.join(" ") ? null : `„${e.join(" ")}“ → „${v.join(" ")}“`;
    return { aufruf: { datei: eigen.datei, argv: v }, anders };
}
// der Stand des Vorgängers (rein): Gedächtnis der Ankünfte (≤ merkMs) und die Stufe 2, die er eben nahm (≤ seine Frist + gnadeMs)
function treppeVomSchein(v, jetzt, mutante = null) {
    const T = v && v.treppe;
    const t = { stufe: 0, ab: null, nav: true, frist: TREPPE.ohneMs, dauern: [], herkunft: null };
    if (!T || !Number.isFinite(T.um) || jetzt - T.um > TREPPE.merkMs) return t;
    // (platz2) keine Dauer über maxMs ist je eine Ankunft — die Treppe hätte an ihrer Frist gehandelt; was dort steht, ist das Alter einer
    // adoptierten Seite (der Schein der OMEN 9.12.: 18 223 … 25 543 s; der Radeon 10 538, 13 993, 1 261, 1 361, 2 796, 4 190 s). Ein
    // Gedächtnis, das EIN Alter trägt, trägt auch die kleineren (1 261 s an einer Radeon mit 46–133 s): es ist wegwerfbar und nie falsch
    // (DENKWEISE Satz 8) — es fällt beim Lesen ganz, die nächsten Ankünfte messen die Seite selbst (`weltbild`)
    const D0 = (T.dauern || []).filter(Number.isFinite);
    t.dauern = T.uhr !== TREPPE_UHR || D0.some((x) => x * 1000 > TREPPE.maxMs) ? [] : D0.slice(-TREPPE.ankuenfte);
    t.frist = treppeFrist(t.dauern);
    if (T.stufe === 2 && jetzt - T.um < t.frist + TREPPE.gnadeMs) t.stufe = 2;
    // DIE STUFE EINES OFFENEN FALLS REIST MIT (platz2): stand die Ladung des Vorgängers noch offen (`ab`), erbt der Nachfolger ihre Stufe —
    // eine Übergabe oder Wiederkehr ist kein neuer Fall (OMEN 9.12.: jede Wiederkehr fing bei 0 an und lud dieselbe hängende Welt neu)
    if (Number.isFinite(T.ab) && T.stufe >= 1 && T.stufe <= 3 && jetzt - T.um < TREPPE.merkMs) t.stufe = Math.max(t.stufe, T.stufe);
    // DIE SEITE REIST MIT IHRER HERKUNFT (platz4, A157; Meister-Welt 16.12. 05:48: Akt 14263 übergab die Tür, die Seite von 05:46:31 stand
    // „nach 22,5 s“ gebucht — der Nachfolger kannte ihre Herkunft nicht, öffnete eine fremde Ladung ab ihr, zählte ihr ALTER 145 s gegen
    // die Frist und lud unter der Schau 14264 die stehende Welt neu): die Übergabe ist kein neuer Fall — der Nachfolger erbt die Herkunft
    // der zuletzt gesehenen Seite und, stand ihre Ladung offen, deren Beginn, Ruhe und Art; eine NEUE Herkunft (Neu-Laden, Ortswechsel
    // der Seite) öffnet ihre Ladung ab sich selbst, nie ab der alten. Band: Kubernetes progressDeadlineSeconds zählt ab dem Beginn des
    // Rollouts (ein Neustart des Controllers setzt ihn nicht zurück, er steht im Status); Erlang/OTP takeover übergibt den Zustand.
    // Mutante „Übergabe ohne Herkunft“: der Stand bis 16.12.
    if (mutante !== "Übergabe ohne Herkunft" && Number.isFinite(T.herkunft)) {
        t.herkunft = T.herkunft;
        if (Number.isFinite(T.ab)) Object.assign(t, { ab: T.ab, ruhtMs: (Number(T.ruhtS) || 0) * 1000, seite: Number.isFinite(T.seite) ? T.seite : null, wechsel: !!T.wechsel, tuerLadung: !!T.tuerLadung, fremd: !!T.fremd, nav: T.nav !== false, tatAb: Number.isFinite(T.tatAb) ? T.tatAb : null }); // prettier-ignore
    }
    return t;
}
// DER WÄCHTER DER TÜR LIEST IHRE FRIST (rein, die Folge): eine Tür, die lebt und nicht lauscht, hat ihre Treppe — vorbei ist sie
// erst, wenn ihr Schein eine Ladung ohne Ankunft über Frist + gnadeMs nennt (dann tat die Tür ihre Stufe selbst nicht)
const tuerFristVorbei = (v, jetzt) => !!(v && v.treppe && Number.isFinite(v.treppe.bis) && jetzt > v.treppe.bis + TREPPE.gnadeMs);
// DER TAKT VOR SEINER ZEILE (rein; zug1, Fund 30f954aaf8 von bruch1: der treppeTakt startet in `starte` mit `setInterval` VOR dem ersten
// `await lade(...)` und las `lebendeHalter` — eine Bindung, die erst Tausende Zeilen später entsteht: „Cannot access 'lebendeHalter' before
// initialization“ in jedem Takt, bis die Ladung stand, die Treppe 0 war blind). Der Nerv liest den Text: jede Bindung (const · let) im
// Gültigkeitsbereich des Takts, die sein Rumpf — und transitiv jeder Rumpf, den er beim Namen ruft — liest und die erst NACH dem Start
// des Takts entsteht, steht beim Namen mit beiden Zeilen. Funktions-Deklarationen sind gehoben (nur ihr Rumpf zählt). Band: ECMAScript
// 2015 §13.3.1 (die zeitliche Todeszone: let/const sind bis zu ihrer Auswertung unlesbar — 0 Lesungen davor). → [Zeile] (leer: still)
function taktVorZeile(text, takt = "treppeTakt") {
    const z = String(text).split("\n");
    const start = z.findIndex((l) => new RegExp(`^ {4}const ${takt} = async \\(`).test(l));
    if (start < 0) return [`${takt}: der Takt steht nicht im Text`];
    let von = start;
    while (von > 0 && !/^(async )?function /.test(z[von])) von--;
    let bis = start;
    while (bis < z.length - 1 && !/^\}/.test(z[bis])) bis++;
    const an = z.findIndex((l, i) => i > start && i < bis && /setInterval\(/.test(l) && l.includes(`${takt}()`));
    if (an < 0) return [`${takt}: kein setInterval startet ihn`];
    // die Bindungen der Ebene (4 Leerzeichen) mit Zeile und Rumpf
    const ende = (i) => {
        if (!/[{(\[]\s*(\/\/.*)?$/.test(z[i])) return i;
        let j = i + 1;
        while (j < bis && !/^ {4}[}\])]/.test(z[j])) j++;
        return j;
    };
    const bind = new Map();
    for (let i = von + 1; i < bis; i++) {
        const m = /^ {4}(const|let|(?:async )?function\*?) (?:([A-Za-z_$][\w$]*)|[[{]([^\]}=]+)[\]}])/.exec(z[i]);
        if (!m) continue;
        const namen = m[2] ? [m[2]] : m[3].split(",").map((x) => x.trim().split(/[:=\s]/).pop()).filter((x) => /^[A-Za-z_$][\w$]*$/.test(x));
        for (const n of namen) if (!bind.has(n)) bind.set(n, { zeile: i, gehoben: /function/.test(m[1]), bis: ende(i) });
    }
    const aus = [];
    const gesehen = new Set([takt]);
    const offen = [[start, ende(start), takt]];
    while (offen.length) {
        const [a, e, wer] = offen.pop();
        // ein Lesen im `try { … } catch` ist gefangen (tuerNeustart: `steuer.close()` vor dem Lauschen) — es zählt nicht
        const L = z.slice(a, e + 1);
        const weg = new Set();
        L.forEach((l, i) => {
            const m = /^(\s*)(?:.*\s)?try \{\s*$/.exec(l);
            if (!m) return;
            const j = L.findIndex((x, k) => k > i && new RegExp(`^${m[1]}\\} (catch|finally)\\b`).test(x));
            if (j > i && /\} catch\b/.test(L[j])) for (let k = i; k < j; k++) weg.add(k);
        });
        const code = L.filter((_, i) => !weg.has(i)).map(codeDerZeile).join("\n");
        for (const n of new Set(code.match(/(?<![\w$.])[A-Za-z_$][\w$]*(?![\w$:])/g) || [])) {
            const b = bind.get(n);
            if (!b || gesehen.has(n)) continue;
            gesehen.add(n);
            if (!b.gehoben && b.zeile > an) aus.push(`${n} (Zeile ${b.zeile + 1}) liest ${wer === takt ? "der Takt" : `${wer}, den der Takt ruft,`} vor ihrer Zeile — der Takt startet in Zeile ${an + 1}`); // prettier-ignore
            // weiter nur durch die Helfer, die VOR dem Start entstanden (ihr Rumpf läuft im Takt); eine gehobene Funktion ruft der Takt erst,
            // wenn die Tür lauscht (`treppe.tuer`: Heilen kann nur sie) — ihr Rumpf ist nicht der Takt der Ladung
            if (!b.gehoben && b.zeile < an) offen.push([b.zeile, b.bis, n]);
        }
    }
    return aus;
}
// (l) DIE WACHE MISST GLEICHES (platz5 9.12., FUND 674c122562): je Fall die Takte der Welt — [ms, zeichnet] je Takt (unter gespannter
// GPU-Leine rechnet ein Takt ohne Bild, `_gpuLeineFrei`) — gelesen mit der alten Größe (die rAF-Abstände: Median der Takte 2–6 davor,
// ab dem vierten danach, Band ×2 und 50 ms) und mit der neuen (die Abstände gezeichneter Bilder, `bildZeitUrteil` über
// `tauschRueckGrund`). Die Takte setzen die Zahlen der Fälle wieder zusammen: die alte Größe trifft jede Zahl des Logs genau
//  F1 platz6 · koerper-core an der OMEN (Wort des Koordinators 9.12.): rAF 8,4 → 50; die Welt zeichnete davor ≈ 80 ms je Bild
//     (platz4, FUND 674c122562: „die Welt läuft 80 ms“) — ein Bild-Takt 13,4 ms, acht Takte à 8,4 ms an der Leine; danach jeder Takt ein Bild
//  F2 umbau3 · tetrapoda, :4496 Akt 3747 (08:26:07): rAF 16,4 → 117,1; die Welt davor ≈ 133 ms je Bild (der STROM 13 s davor: werkbank
//     13,6 → 170,7 ms je Bild, die Nacht-Reise der Uhr) — ein Bild-Takt 100,3 ms und zwei Takte à 16,4 an der Leine
//  F3 karte2 · stoff-karte, :4496 Akt 3834 (09:14:23): 41,6 → 117,4, die Ableitung schloss in 20 s nicht (41 Karten neu, GPU bis 1,7 s,
//     0,45 Karten/s — uebergabe-karte2.md): jeder Takt ein Bild davor und danach — der ECHTE Rückschritt
//  M  der Mutant des Koordinators: ein Tausch, der jedes gezeichnete Bild um 50 ms verlängert (an F1 und an F3)
//  AA zwei Lesungen der Welt :4496 ohne Tausch (platz5 9.12. ≈ 12:25, `lies`, dasselbe Fenster wie die Wache): die neue Größe bleibt;
//     die alte Größe derselben Welt ≈ 12:20 (ein Fenster ohne Tausch: rAF 25,2 → 75,4 ms) zog zurück
// Mutante „rAF“: die neue Wache mit der alten Größe — die falschen Rückzüge F1, F2 kommen zurück. Der Nerv WACHE-GRÖSSE feuert, wenn
// vorher und nachher verschiedene Arten tragen, und das Urteil der Bildzeit schweigt dann
function wacheGleichesSelbsttest() {
    const f = [];
    const takte = (n, ...muster) => Array.from({ length: n }, () => muster).flat();
    const bilder = (T) => {
        const o = [];
        let [t, an] = [0, null];
        for (const [ms, zeichnet] of T) {
            t += ms;
            if (!zeichnet) continue;
            if (an != null) o.push(+(t - an).toFixed(2));
            an = t;
        }
        return o;
    };
    const median = (l) => l.slice().sort((a, b) => a - b)[l.length >> 1];
    const alt = (v, n) => {
        const [a, b] = [median(v.map((x) => x[0]).slice(1, 6)), median(n.map((x) => x[0]).slice(3))];
        return { a, b, zurueck: b > 2 * a && b > 50 };
    };
    // die neue Wache (rein wie in der Tür): 12 Bilder davor, danach ab Ende der Ableitung + 3 (`bildNachAbleitung`)
    const neu = (v, n, ende = 0, art = "gezeichnet") => {
        const gross = art === "rAF" ? (T) => T.map((x) => x[0]) : bilder;
        const dv = gross(v).slice(-TAUSCH_BAND.vor);
        const dn = gross(n);
        const u = bildNachAbleitung(dn, ende);
        const vor = { bildMs: median(dv), reihe: dv, art: BILD_ART };
        const w = { wurf: 0, naht: [], rufe: 0, bildMs: u.ms, bilder: dn.length, urteilAb: u.ab, reihe: dn.slice(u.ab), art: BILD_ART, ableitung: { ende, endeMs: ende == null ? null : 20000, ms: 20000, offen: ende == null ? "wald 41" : "" } }; // prettier-ignore
        return tauschRueckGrund(vor, w, null);
    };
    const leine = (bildMs) => [[bildMs, true], ...Array(8).fill([8.4, false])];
    const F = {
        F1: { v: takte(12, ...leine(13.4)), n: takte(40, [50.1, true]), alt: [8.4, 50.1], echt: false },
        F2: { v: takte(12, [100.3, true], [16.4, false], [16.4, false]), n: takte(40, [117.1, true]), alt: [16.4, 117.1], echt: false },
        // A31b: die offene Ableitung urteilt nicht mehr die Wache, sondern der Nachreicher an der geschlossenen Welt — F3 steht dort (ende 0)
        F3: { v: takte(30, [41.6, true]), n: takte(200, [117.4, true]), alt: [41.6, 117.4], echt: true, ende: 0 },
        M1: { v: takte(12, ...leine(13.4)), n: takte(40, ...leine(63.4)), echt: true },
        M3: { v: takte(30, [41.6, true]), n: takte(40, [91.6, true]), echt: true },
    };
    for (const [id, x] of Object.entries(F)) {
        const a = alt(x.v, x.n);
        if (x.alt && (Math.abs(a.a - x.alt[0]) > 0.05 || Math.abs(a.b - x.alt[1]) > 0.05 || !a.zurueck)) f.push(`(l) ${id}: die alte Größe trifft das Log nicht: ${a.a} → ${a.b} ${a.zurueck ? "zurück" : "bleibt"} (Log ${x.alt.join(" → ")} zurück)`); // prettier-ignore
        const g = neu(x.v, x.n, x.ende === undefined ? 0 : x.ende);
        if (!!g !== x.echt) f.push(`(l) ${id}: ${x.echt ? "der echte Rückschritt blieb" : `der falsche Rückzug kam: ${g}`}`);
    }
    // die alte Größe übersah den Mutanten unter der Leine (8,4 → 8,4)
    if (alt(F.M1.v, F.M1.n).zurueck) f.push("(l) M1: die alte Größe sah den Mutanten — der Fall misst nichts");
    // Mutante „rAF“: die alten Größen in der neuen Wache — F1 und F2 ziehen wieder zurück
    if (!neu(F.F1.v, F.F1.n, 0, "rAF") || !neu(F.F2.v, F.F2.n, 0, "rAF")) f.push("(l) die Mutante „rAF“ blieb grün — der Fall misst nichts");
    // AA: die Welt :4496 ohne Tausch, zwei Lesungen (gezeichnete Bilder davor 12, danach 23, ab dem vierten geurteilt)
    const AA = [
        [[75.98, 102, 74.34, 54.41, 77.36, 66.37, 150.76, 67.68, 69.3, 66.16, 53.17, 66.07], [65.54, 68.35, 55.4, 80.39, 78.3, 75.75, 77.71, 88.13, 62.25, 56.89, 93.84, 83.28, 83.9, 76.75, 78.62, 57.68, 60.93, 67.31, 55.87, 64.71, 70.53, 64.17, 71.95]], // prettier-ignore
        [[74.15, 41.59, 63.64, 49.81, 53.69, 47.88, 64.19, 52.35, 44.88, 40.3, 55.81, 47.65], [71.65, 39.18, 62.99, 48.57, 50.54, 50, 67.26, 51.73, 63.3, 67.94, 46.61, 64.6, 69.61, 67.45, 73.18, 48.05, 59.69, 61.59, 47.88, 54.16, 43.98, 57.25, 42.21]], // prettier-ignore
    ];
    AA.forEach(([v, n], i) => {
        const u = bildZeitUrteil(v, n.slice(3));
        if (!u || u.schlechter) f.push(`(l) AA${i + 1}: die Welt ohne Tausch ${u ? `zog zurück (${u.vorMs} → ${u.nachMs}, Schritt ${u.schritt})` : "urteilte nicht"}`); // prettier-ignore
    });
    // die alte Größe derselben Welt ≈ 12:20 ohne Tausch (davor Takte 2–6, danach ab dem vierten)
    const [rafAlt, rafNach] = [[100.32, 25.16, 8.39, 8.38, 41.87], [66.96, 75.38, 92.07, 66.94, 133.92]];
    if (!(median(rafNach) > 2 * median(rafAlt) && median(rafNach) > 50)) f.push("(l) AA alt: die alte Größe ohne Tausch blieb — der Fall misst nichts");
    // der Nerv WACHE-GRÖSSE: provoziert (vorher rAF, nachher gezeichnet) feuert er und das Urteil schweigt, am Gesetz still
    const vRaf = { bildMs: 8.4, reihe: Array(12).fill(8.4), art: "rAF" };
    const w117 = { wurf: 0, naht: [], rufe: 0, bildMs: 117, reihe: Array(20).fill(117), art: BILD_ART };
    if (!wacheGroesse(vRaf, w117)) f.push("(l) der Nerv WACHE-GRÖSSE schwieg an rAF → gezeichnet");
    if (tauschRueckGrund(vRaf, w117, null)) f.push("(l) die Bildzeit urteilte über verschiedene Größen");
    if (wacheGroesse({ ...vRaf, art: BILD_ART }, w117)) f.push("(l) der Nerv WACHE-GRÖSSE feuerte am Gesetz");
    // das Intervall: zu wenige Bilder davor urteilen nie (zwei Bilder, K < 1), drei schon
    const drei = bildZeitUrteil([40, 40, 40], Array(20).fill(200));
    if (bildZeitUrteil([40, 40], Array(20).fill(200)) !== null || !drei || !drei.schlechter) f.push("(l) die Grenze des Intervalls (2 Bilder nie, 3 schon)"); // prettier-ignore
    return f;
}

Object.assign(WERKBANK_NAMEN, { treppeVon, TREPPE_ZIEL, treppeStieg, treppeSchritt, tatUhr, treppeEile, tuerAufrufErbe, treppeVomSchein, tuerFristVorbei, taktVorZeile, wacheGleichesSelbsttest }); // prettier-ignore
module.exports = { binden: () => { ({ AA, BILD_ART, TAUSCH_BAND, TREPPE, TREPPE_UHR, ankunftHaengtZeile, ankunftTaeter, bildNachAbleitung, bildZeitUrteil, codeDerZeile, tauschRueckGrund, treppeAngekommen, treppeFrist, treppeLadeS, wacheGroesse } = WERKBANK_NAMEN); } }; // prettier-ignore
