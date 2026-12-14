"use strict";
// werkbank-welt-heilen-selbsttest.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): weltHeilenSelbsttest · folgeKonflikt · folgeWip · weltZustand · LANDE_UMZUG · LANDE
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { BILD_PULS, GIT_OHNE_HOLEN, STROM, WERK, ablage, befehlArgv, fs, gitKennung, gitZeile, leseRuf, path, sleep, weltHeilen } = WERKBANK_NAMEN; // prettier-ignore

// der Selbsttest der Entscheidung (`start --selbsttest`): je Herzschlag (10 s) eine Lesung; `tot(s, taten)` sagt, ob die Welt nicht antwortet
function weltHeilenSelbsttest() {
    const f = [];
    const D = 1.8e12;
    const tot = "das Bild ist schwarz bei 1880229 Zeichen-Rufen (Luma 0 auf 100 % der Mitte, 2 Bilder in Folge)";
    const nacht = [{ datei: "welt-licht.js", autor: "licht6", nr: 3211 }, { datei: "stamm/dirigent-kern.js", autor: "leistung4", nr: 3240 }, { datei: "stamm/dirigent-takt.js", autor: "leistung4", nr: 3240 }]; // prettier-ignore
    const lauf = (schwarz, fremd0, { mutante = null, f0 = null, ab = 0, bis = 200, haelt = false, taeter = 3240 } = {}) => {
        let fr = fremd0.slice();
        let g = f0;
        let seit = null;
        const z = [];
        for (let s = ab; s <= bis; s += 10) {
            seit = schwarz(s, z) ? (seit == null ? s : seit) : null;
            const r = weltHeilen(seit == null ? null : { tot, seit: D + seit * 1000, um: D + s * 1000, art: "schwarz", taeter }, fr, g, D + s * 1000, mutante);
            g = r.f;
            if (!r.tat) continue;
            z.push({ tat: r.tat, s, r });
            if (r.tat === "zurueck" && !haelt) fr = fr.filter((x) => !r.akte.some((a) => a.nr === x.nr));
        }
        return { z, g, kurz: z.map((x) => `${x.tat}@${x.s}`).join() };
    };
    // (1) SCHWARZ + FREMD: der Rücktausch des jüngsten Akts (beide Dateien von leistung4) über die Stimme heilt — kein Neu-Lauf
    const a = lauf((s, z) => !z.length, nacht);
    if (a.kurz !== "zurueck@20" || a.z[0].r.akte.length !== 1 || a.z[0].r.akte[0].nr !== 3240 || a.z[0].r.akte[0].dateien.length !== 2) f.push(`(1) schwarz + fremd: ${a.kurz} ${JSON.stringify(a.z[0] && a.z[0].r.akte)} (Soll zurueck@20 über die Stimme, Akt 3240 mit 2 Dateien)`); // prettier-ignore
    // (1b) RADEON 20:22: der erste schwarze Akt war kein Tausch (der Griff `probe -- bild`) — kein Tausch fällt, die Seite läuft am Ort neu
    const a1 = lauf((s, z) => !z.length, nacht, { taeter: null });
    if (a1.kurz !== "heilen@20") f.push(`(1b) der erste schwarze Akt ohne Tausch: ${a1.kurz} (Soll heilen@20 — platz7 und platz2 bleiben)`);
    const a2 = lauf((s, z) => !z.length, nacht, { taeter: 3211 });
    if (a2.kurz !== "zurueck@20" || a2.z[0].r.akte[0].autor !== "licht6") f.push(`(1b) der Tausch vor dem Fall ist der ältere: ${a2.kurz} (Soll zurueck@20, licht6)`); // prettier-ignore
    // (2) DIE NACHT 00:50: schwarz, der Rücktausch heilt nichts (der Zustand überlebt ihn) → weiter schwarz → EIN Neu-Lauf
    const b = lauf((s, z) => !z.some((x) => x.tat === "heilen"), nacht);
    if (b.kurz !== "zurueck@20,heilen@30") f.push(`(2) die Nacht 9.12.: ${b.kurz} (Soll zurueck@20,heilen@30 — 25 min → 30 s bis zum Neu-Lauf)`); // prettier-ignore
    const b0 = lauf((s, z) => !z.length, []);
    if (b0.kurz !== "heilen@20") f.push(`(2) schwarz auf der Linie ohne fremden Tausch: ${b0.kurz} (Soll heilen@20)`);
    // (3) SCHON GEHEILT: ein zweiter Fall 5 min nach dem Neu-Lauf ist EIN Wort, kein zweiter Neu-Lauf; nach 11 min wieder ein Neu-Lauf
    const c = lauf((s) => s >= 300, [], { f0: b.g, ab: 50, bis: 500 });
    if (c.kurz !== "wort@320" || !/SCHWARZ KREIST/.test(c.z[0].r.text)) f.push(`(3) zweiter Fall binnen 10 min: ${c.kurz} (Soll wort@320, EINMAL)`);
    const c2 = lauf((s, z) => s >= 700 && !z.length, [], { f0: b.g, ab: 50, bis: 800 });
    if (c2.kurz !== "heilen@720") f.push(`(3) ein Fall nach 11 min: ${c2.kurz} (Soll heilen@720)`);
    // das Rauschen schweigt: eine schwarze Lesung, eine lebende Welt, eine alte Lesung
    if (lauf((s) => s === 10, nacht).kurz) f.push(`eine schwarze Lesung: ${lauf((s) => s === 10, nacht).kurz} (Soll still)`);
    if (lauf(() => false, nacht).kurz) f.push("die lebende Welt sprach");
    if (weltHeilen({ tot, seit: D, um: D }, [], null, D + 60e3).tat) f.push("eine Lesung von vor 60 s entschied");
    // die Mutanten werden rot: eine Lesung genügt · Neu-Lauf über fremdem Stand · die Heilung kreist
    if (lauf((s) => s === 10, nacht, { mutante: "eine Lesung" }).kurz === "") f.push("Mutante „eine Lesung“ blieb still — das Rauschen prüft nichts");
    if (lauf((s, z) => !z.some((x) => x.tat === "heilen"), nacht, { mutante: "ohne Rücktausch" }).kurz === b.kurz) f.push("Mutante „ohne Rücktausch“ fuhr wie das Gesetz");
    if (lauf((s) => s >= 300, [], { f0: b.g, ab: 50, bis: 500, mutante: "ohne Kreis" }).kurz === c.kurz) f.push("Mutante „ohne Kreis“ fuhr wie das Gesetz");
    if (lauf((s, z) => !z.length, nacht, { taeter: null, mutante: "jüngster fremder" }).kurz === a1.kurz) f.push("Mutante „jüngster fremder“ fuhr wie das Gesetz");
    // (4) DIE OMEN 14.12. ab 22:00 (platz8, A134): fünf Macher in der Reihe, die Tür ist in jedem Herzschlag gehalten (frei nie), die Akte
    // lesen Schwarz an ihrem Ende — bis hier urteilte das Heilen nur an freier Tür (15 min schwarz); jetzt öffnet das stehende Urteil den
    // Fall vor der Reihe, die Macher warten mit dem Grund, die Seite lädt am Ort (≈ 60 s) → Soll ≤ 2 min schwarz
    const N = WERKBANK_NAMEN;
    const macher = ["platz4", "platz5", "platz6", "platz7", "platz9"];
    const omen = (mutante) => {
        let g = null, fall = null, hell = null, schwarzS = 0, grund = null; // prettier-ignore
        for (let s = 0; s < 900; s += 10) {
            const su = hell == null || s < hell ? { tot, seit: D, um: D + s * 1000, art: "schwarz", taeter: null } : null;
            if (su) schwarzS += 10;
            if (N.heilUrteilt(false, false, su, mutante)) {
                const r = weltHeilen(su, [], g, D + s * 1000);
                g = r.f;
                if (r.tat === "heilen" && hell == null) (fall = { text: r.text }), (hell = s + 60);
            }
            if (fall && s >= hell) fall = null;
            const reihe = macher.map((autor) => ({ autor }));
            for (const a of reihe) a.wartet = N.heilWartet(fall, a);
            if (fall && !grund) grund = { reihe: reihe.map((a) => (a.wartet ? 1 : 0)).join(""), text: reihe[0].wartet.grund, tuer: N.heilWartet(fall, { autor: "werkbank" }), ruht: N.tuerRuht(null, reihe), heilt: N.tuerRuht(null, [...reihe, { autor: "werkbank" }]) }; // prettier-ignore
        }
        return { min: schwarzS / 60, grund };
    };
    const o = omen();
    if (!(o.min <= 2)) f.push(`(4) OMEN 14.12.: ${o.min.toFixed(1)} min schwarz bei gehaltener Tür (Soll ≤ 2 — das Urteil geht vor die Reihe)`);
    if (!o.grund || o.grund.reihe !== "11111" || !/^der Heilung der Welt \(SCHWARZ HEILT 2/.test(o.grund.text) || o.grund.tuer || o.grund.ruht || !o.grund.heilt) f.push(`(4) die Reihe im Heil-Fall: ${JSON.stringify(o.grund)} (Soll fünf Macher warten mit „der Heilung der Welt“, der Akt der Tür tritt ein, Wartende halten die Tür nicht)`); // prettier-ignore
    const o0 = omen("nur frei");
    if (o0.min < 15) f.push(`Mutante „nur frei“ (das Urteil nur an freier Tür, bis A134): ${o0.min} min schwarz (Soll 15 — der Fall misst nichts)`);
    console.log(`  OMEN 14.12. (fünf Macher, die Tür nie frei): Minuten schwarzes Bild ${o0.min.toFixed(1)} → ${o.min.toFixed(1)} (Soll ≤ 2), die Reihe wartet mit „${o.grund ? o.grund.text.slice(0, 40) : "—"}…“`); // prettier-ignore
    return f.map((x) => `WELT HEILT: ${x}`);
}
// DIE ZEILE DER FOLGE ZU DEN WERKZEUGEN (rein, fluss 33): `/akt` → `werkzeuge` (das letzte Einrichten der Tür) → EINE Zeile je neuem
// Mal; der erste Blick einer Folge nennt nur, was eben (≤ 10 min) geschah — eine Tür vor fluss 33 trägt das Feld nicht und sagt nichts
function werkzeugZeile(vorN, akt, jetzt = Date.now()) {
    const w = akt && akt.werkzeuge;
    if (!w) return { n: vorN, zeile: null };
    if (w.n === vorN || (vorN == null && jetzt - Date.parse(w.um) > 600000)) return { n: w.n, zeile: null };
    return { n: w.n, zeile: `WERKZEUGE FEHLTEN der Seite (${(w.fehlten || []).join(", ") || "ohne Stempel der Tür"}) — ${w.wo}: die Tür richtete sie in ${w.ms} ms neu ein (${w.n}. Mal, ${String(w.um).slice(11, 19)} UTC)` }; // prettier-ignore
}
// DIE ZEILE DER FOLGE ZUM BILD (rein): `/akt` → das Wort des Bilds (lebt · tot · heilt); je Wechsel EINE Zeile — tot und heilt ROT,
// danach GEHEILT; eine Tür ohne `bild` (vor dem Neustart der Werkbank) sagt nichts
function bildZeile(vorWort, akt) {
    const b = akt && akt.bild;
    const wort = akt && akt.heilt ? `heilt: ${akt.heilt.grund}` : b && b.tot ? `tot: ${b.tot}` : "lebt";
    if (wort === (vorWort || "lebt")) return { wort, zeile: null };
    if (wort === "lebt") return { wort, zeile: `GEHEILT: das Bild lebt wieder (${b ? `${b.bilder} Bilder, ${b.rufe == null ? "?" : b.rufe} Zeichen-Rufe` : "die Tür nennt keinen Zähler"})` }; // prettier-ignore
    if (akt.heilt) return { wort, zeile: `ROT: DIE WELT HEILT seit ${akt.heilt.seitS} s — ${String(akt.heilt.grund).slice(0, 220)}` };
    return { wort, zeile: `ROT: DAS BILD IST TOT — ${b.tot} (die Tür heilt am Ort)` };
}
// DER ZUSTAND DER WELT EINES GERÄTS (rein, fluss 38; die Meister-Welt las 6.12. 18:57 im Hauptbuch der GTX nur `{p95: 517, folge: "ROT"}`
// — kein Grund, zwei Ladeschirme ohne Namen, die Koordinatoren fragten von Hand): `/akt` der Tür → { wort, grund } — heilt · tot ·
// lädt (Ladeschirm oder Wechsel am Ort, mit der jüngsten Ladung der Tür, wenn sie in dieses Laden fällt, sonst beim Namen „ohne Ladung
// der Tür“) · ruht (ein Akt hält die Tür) · steht; `null` (die Tür schweigt) → schweigt. Der Wächter des Geräts trägt ihn je Abgleich
// ins Hauptbuch (`ort.welt.zustand`), der Leitstand jeder Welt nennt ihn in der Zeile des Geräts
function weltZustand(akt, jetzt = Date.now()) {
    if (!akt || typeof akt !== "object") return { wort: "schweigt", grund: "die Tür antwortet nicht" };
    if (akt.heilt) return { wort: "heilt", grund: `seit ${akt.heilt.seitS} s — ${String(akt.heilt.grund).slice(0, 160)}` };
    const b = akt.bild || null;
    const tot = akt.tot || (b && b.tot);
    if (tot) return { wort: "tot", grund: String(tot).slice(0, 200) };
    if (!b) return { wort: "schweigt", grund: "die Tür trägt kein Bild (die Welt kam seit dem Start der Tür nie an)" };
    if (b.lade != null) {
        const l = ((akt.ladungen && akt.ladungen.letzte) || []).slice(-1)[0];
        const dabei = l && jetzt - Date.parse(l.um) <= (b.lade + BILD_PULS.alleMs / 1000 + 5) * 1000;
        return { wort: "lädt", grund: `der Ladeschirm steht seit ${b.lade} s — ${dabei ? `${l.klasse}${l.text ? `: ${String(l.text).slice(0, 120)}` : ""}${l.autor ? ` (${l.autor})` : ""}` : "ohne Ladung der Tür (die Seite lud selbst oder wechselt am Ort)"}` }; // prettier-ignore
    }
    if (b.ruht) return { wort: "ruht", grund: String(b.ruht).slice(0, 120) };
    return { wort: "steht", grund: null };
}
// DIE GLIEDER IM STAND DES GERÄTS (rein, fluss 38): `/akt` glieder ({ buch: [[glied, ms]] }, die STROM.glieder teuersten je Buch) →
// [[buch, [[glied, ms]]]] — die GLIEDER_STAND.buecher teuersten Bücher (Summe ihrer Glieder), je Buch nur Glieder ab STROM.gliedMs
const GLIEDER_STAND = Object.freeze({ buecher: 8 });
function gliederStand(je) {
    if (!je || typeof je !== "object") return [];
    return Object.entries(je)
        .map(([b, l]) => [b, (Array.isArray(l) ? l : []).filter((x) => Array.isArray(x) && x[1] >= STROM.gliedMs).sort((x, y) => y[1] - x[1]).slice(0, STROM.glieder)]) // prettier-ignore
        .filter(([, l]) => l.length)
        .sort((x, y) => y[1].reduce((s, g) => s + g[1], 0) - x[1].reduce((s, g) => s + g[1], 0))
        .slice(0, GLIEDER_STAND.buecher);
}
// DIE WELT IST BEREIT FÜR DEN STAND (Koordinator 4.12. 17:17: nach dem Neu-Laden von phyto hielt der Stand-Akt der Folge — Akt 38,
// ein eval — die Tür 60 s und fiel an ihrer Frist, die Welt stand ab 17:18; der Streifen „DIE WELT STEHT NICHT MEHR“ blieb stehen und
// ein Macher hielt ihn für wahr): die Folge wartet VOR dem Akt in Lese-Rufen im Takt (`/lesen`, an der Tür vorbei), bis der Stamm
// lebt, das Buch da ist und ein Bild der lebenden Welt unter FOLGE_BEREIT.bildMs dauert — 45 Mess-Takte passen dann in die Frist der
// Tür. Wer länger als `sagMs` wartet, steht EINMAL im Log; nach `maxMs` gibt die Welt keinen Stand (beim Grund), ohne einen Halter
const FOLGE_BEREIT = Object.freeze({ bildMs: 900, alleMs: 2000, sagMs: 60000, maxMs: 600000, haengtMs: 30000 });
const FOLGE_BEREIT_SEITE = `const r = window.anazhRealm;
if (!r || typeof r._gameLoopTick !== "function" || !r.state || !r.state.renderer) return { nein: "der Stamm lebt nicht" };
if (r._bepflanzungWartet && r._bepflanzungWartet()) return { nein: "das Buch fehlt" };
if (r._ladeschirmSteht()) return { nein: "der Ladeschirm steht" };
if (!window.__weltLebt) return { ms: 0 };
const a = performance.now(); await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
const ms = Math.round((performance.now() - a) / 2);
return ms > ${FOLGE_BEREIT.bildMs} ? { nein: "ein Bild der lebenden Welt dauert " + ms + " ms" } : { ms };`;
async function folgeBereit(lies = (code) => leseRuf(code), uhr = () => Date.now(), warte = sleep, sag = console.log, bereit = WELT_BEREIT, maxMs = FOLGE_BEREIT.maxMs) { // prettier-ignore
    const t0 = uhr();
    let grund = "keine Antwort", gesagt = false; // prettier-ignore
    for (;;) {
        const a = await lies(FOLGE_WELT_SEITE).catch((e) => ({ fehler: String((e && e.message) || e) }));
        const e = a && a.ergebnis;
        weltSteht(bereit, e, uhr(), (z) => sag(`FOLGE ${new Date().toTimeString().slice(0, 5)}: ${z}`));
        if (e && !e.nein) return { wartMs: uhr() - t0, bildMs: e.ms };
        grund = (e && e.nein) || (a && a.fehler) || grund;
        if (!gesagt && uhr() - t0 >= FOLGE_BEREIT.sagMs) (gesagt = true), sag(`FOLGE ${new Date().toTimeString().slice(0, 5)}: der Stand wartet auf die Welt seit ${Math.round((uhr() - t0) / 1000)} s — ${grund} (Lese-Rufe, keine Tür)`); // prettier-ignore
        if (uhr() - t0 >= maxMs) throw new Error(`folge: die Welt wird binnen ${maxMs / 1000} s nicht bereit für den Stand — ${grund}`); // prettier-ignore
        await warte(FOLGE_BEREIT.alleMs);
    }
}
// DIE WELT TRÄGT IHREN RING (Koordinator 4.12. (8b)): eine Welt ist JUNG, bis sie bereit ist (FOLGE_BEREIT_SEITE) und danach
// `ringMs` lebte — so lange sammelt die Folge neu ladende Köpfe; ab `maxMs` nach ihrem Laden ist keine Welt mehr jung (keine Landung
// wartet ewig auf eine Welt, die nie bereit wird). `folgeJung(bereit, sag, lies, jetzt)` → null (sie trug ihn, oder ihr Alter ist
// unbekannt — nie hält ein Lese-Fehler eine Landung) oder der Satz, bis wann sie sammelt (stabil je Welt: die Zeile steht EINMAL)
const FOLGE_SAMMEL = Object.freeze({ ringMs: 60000, maxMs: 600000 });
const FOLGE_WELT_SEITE = `const g = await (async () => { ${FOLGE_BEREIT_SEITE} })(); const l = window.__ladeGrund; return { herkunft: Math.round(performance.timeOrigin), grund: l ? l.klasse + (l.text ? " — " + l.text.slice(0, 160) : "") + (l.autor ? " (" + l.autor + ")" : "") : null, ...g };`; // prettier-ignore
// DER AUGENBLICK, IN DEM DIE WELT STEHT (auge 11, same.preis S1): JEDER Blick der Folge auf die Bereitschaft (`folgeBereit` vor
// jedem Stand, `folgeJung` am Kopf des Takts) trägt ihn in EINE Tafel je Laden (`herkunft` → Zeit; null: sie stand noch nicht).
// Bis hier fragte nur der Kopf des Takts — nach Tausch, Neu-Laden, bis zu 24 Fenstern des Nachher, dem Urteil und allen
// Tafel-Akten: „die Welt steht nach 106 s“ (Laden 22:16:52) stand, als die Folge ihren eigenen Takt beendete; der Ladeschirm war
// nach 25,1 s gefallen, das Nachher maß die stehende Welt schon vor 22:17:59. Die Zeile steht nur, wo die Folge die Welt noch
// NICHT stehen sah (sie sah das Laden): eine Folge, die neu anfängt, kennt den Augenblick einer alten Welt nicht — und der Stempel
// der Welt (`_weltbildDa`) trägt ihn nicht: eine Probe nullt ihn, das nächste Bild schreibt ihn neu (Meister-Welt 22:52: 1 119 s).
// Quelle: web.dev „Time to Interactive“ (Walton) — der Stempel ist das Ende der letzten langen Aufgabe vor dem ruhigen Fenster von 5 s, nie der Augenblick der Messung; gut < 5 s
const WELT_BEREIT = new Map();
function weltSteht(bereit, e, jetzt, sag) {
    if (!e || !Number.isFinite(e.herkunft) || bereit.get(e.herkunft)) return;
    if (e.nein) return void bereit.set(e.herkunft, null);
    const gesehen = bereit.has(e.herkunft);
    bereit.set(e.herkunft, jetzt);
    if (gesehen) sag(`die Welt steht nach ${Math.round((jetzt - e.herkunft) / 1000)} s (Laden ${new Date(e.herkunft).toTimeString().slice(0, 8)} → bereit: Buch da, Ladeschirm weg, ein Bild ≤ ${FOLGE_BEREIT.bildMs} ms) · Grund: ${e.grund || "OHNE NAMEN — die Seite trägt keinen (`/akt ladungen`)"}`); // prettier-ignore
}
async function folgeJung(bereit, sag, lies = (code) => leseRuf(code), jetzt = () => Date.now()) {
    const a = await lies(FOLGE_WELT_SEITE).catch(() => null);
    const e = a && a.ergebnis;
    if (!e || !Number.isFinite(e.herkunft)) return null;
    const um = (t) => new Date(t).toTimeString().slice(0, 8);
    weltSteht(bereit, e, jetzt(), sag);
    const b = bereit.get(e.herkunft);
    // DIE UHR DES HÄNGENS REIST ÜBER JEDES LADEN (fluss 42; GTX 4490 6.12. 22:13–22:45: die Heilung der Tür lud die hängende Welt alle
    // 300 s neu, jedes Laden war „jung“, der heilende Kopf sammelte 988 s und kam nie hinein): eine Welt, die seit `maxMs` nie bereit
    // stand — über wie viele Ladungen auch immer —, sammelt nicht mehr, sie nimmt den Kopf. Band: Kubernetes (kubernetes.io, Probes) —
    // eine Pod, die nicht bereit ist, wird nicht verworfen, sie bekommt die neue Fassung; die Frist des Starts ist 30 × 10 s = 300 s
    if (b) bereit.nieSeit = null;
    else bereit.nieSeit = Math.min(bereit.nieSeit ?? e.herkunft, e.herkunft);
    if (jetzt() - (b ? e.herkunft : bereit.nieSeit) >= FOLGE_SAMMEL.maxMs) return null;
    if (!b) return `die Welt (geladen ${um(e.herkunft)}) ist noch nicht bereit — sie lädt neu, sobald sie ihren Ring trug, spätestens ${um(e.herkunft + FOLGE_SAMMEL.maxMs)}`; // prettier-ignore
    return jetzt() - b >= FOLGE_SAMMEL.ringMs ? null : `die Welt trägt ihren Ring für die Tafel bis ${um(b + FOLGE_SAMMEL.ringMs)}`;
}
// EINE WELT OHNE STAND (rein): der Wurf des Stands als Wert, und das Wort der Folge dazu — nach der Landung kein Stand: ROT beim
// Namen (neu gebrochen oder weiter gebrochen); vorher keiner, jetzt einer: GEHEILT (kein Vergleich von Zeit und Arbeit — es gibt
// kein Vorher); beide stehen: null, das Urteil an Zeit und Arbeit fährt
// DIE RUHE DES NACHHER (rein, fluss 37): die Seite sagt das Ende ihrer Ableitung (`folgeStand(true)`: `gewartetMs`, `baut`) — geschlossen,
// mit der Wartezeit, oder nach ANKUNFT_FRIST_S noch offen beim Namen: dann steht der Vergleich an einer Welt im Bau
const folgeRuheZeile = (s) => (s.baut && s.baut.length ? `nachher baut die Welt nach ${Math.round((s.gewartetMs || 0) / 1000)} s noch (${s.baut.slice(0, 4).join(", ")}) — der Vergleich steht an einer Welt im Bau` : `nachher geschlossen${s.gewartetMs >= 1000 ? ` nach ${Math.round(s.gewartetMs / 1000)} s` : ""} (die Seite sagt es, ${s.bilder || "?"} Bilder gelesen)`); // prettier-ignore
const folgeOhneStand = (e) => ({ fehlt: String((e && e.message) || e).replace(/^folge: /, "").slice(0, 260) });
// EIN LESEN, DAS SEINE EIGENE GRENZE RISS, IST KEIN BEFUND DER WELT (fluss 47; GTX 1050 7.12. 01:17: „DIE WELT STEHT NICHT MEHR — …
// der Lese-Ruf hielt den Haupt-Faden 1.8 s — abgebrochen an der Grenze 1.75 s“ an einer Welt mit 36 Bildern/s): schnitt die Wache den
// Stand-Akt der Folge, sagt die Zeile, dass die Lesung zu schwer war, und urteilt nicht — die Welt lebt (die Wache sagt es selbst)
const LESEN_ZU_SCHWER = /abgebrochen an der Grenze [\d.]+ s, die Welt lebt weiter/;
const folgeSteht = (vorFehlt, nachFehlt) =>
    nachFehlt && LESEN_ZU_SCHWER.test(nachFehlt)
        ? { tat: `kein Urteil: die Lesung der Folge riss ihre eigene Grenze (${nachFehlt.slice(0, 140)}) — die Welt lebt` }
        : nachFehlt
          ? { rot: `${vorFehlt && !LESEN_ZU_SCHWER.test(vorFehlt) ? "die Welt steht weiter nicht" : "DIE WELT STEHT NICHT MEHR"} — ${nachFehlt}` } // prettier-ignore
          : vorFehlt && LESEN_ZU_SCHWER.test(vorFehlt)
            ? { tat: `kein Vergleich: die Lesung vorher riss ihre eigene Grenze — die Welt lebte (${vorFehlt.slice(0, 90)})` }
            : vorFehlt
              ? { tat: `GEHEILT: die Welt steht wieder (vorher: ${vorFehlt.slice(0, 90)})` }
              : null;
// DER TÄTER EINES ROTS DES STANDS ist der Stand-Akt der Folge selbst, nie der jüngste gezogene Kopf (17:17: der Streifen nannte
// „49ff06e4db wetter“, die Wahrheit war Akt 38 der Folge an der Frist der Tür)
const FOLGE_STAND_ROT = /^(DIE WELT STEHT NICHT MEHR|die Welt steht weiter nicht) — /;
const FOLGE_STAND_TAETER = "der Stand-Akt der Folge, nicht die Landung";
// DER STREIFEN EINES SCHRITTS (rein): ROT mit seinem Täter vorn — beim Rot des Stands der Akt (FOLGE_STAND_TAETER), sonst der jüngste
// Täter-Kopf, der die Seite berührte, sonst die jüngste Landung —, dann die Zeile ohne ihren Kopf-Anhang; null nimmt ihn ab (eine
// Landung an der Seite ohne Rot); undefined lässt ihn stehen (keine Landung an der Seite). Ein gefallener Tausch (`o.tauschFiel`)
// IST ein Streifen (fluss 20): kein Neu-Laden heilt ihn mehr — er steht, bis die nächste Landung das Buch vorwärts tauscht
// DAS DELTA EINES KOPFS (rein): ROT nur mit neuem Rot, dazu neu grün, offen und stehend als Zahl
const folgeDelta = (o) => `${o.rot.length ? "ROT" : "GRÜN"} · Delta: neu rot ${o.rot.length}, neu grün ${(o.gruen || []).length}${o.offen && o.offen.length ? ` · offen ${o.offen.length}` : ""}${o.steht && o.steht.length ? ` · steht ${o.steht.length}` : ""}`; // prettier-ignore
// DER KREIS STEHT IM ROTEN STREIFEN (bruch1; FUND 4ced956eaf von kette1: „das rote Banner der Meister-Ansicht nennt KREIS noch nicht“ — der
// Kreis stand nur im Brief, den der nächste Macher liest, nie dort, wo der Koordinator zuerst hinsieht): landet ein Kopf, der in einem KREIS
// der Linie steht (scripts/lib/kette.cjs `kreiseAus`: ≥ 3 Köpfe an Welt-Datei und Glied binnen 72 h ohne neue Kern-Funktion), trägt der
// Streifen der Folge ihn beim Namen — ohne anderes Rot als eigenen Satz, mit Rot hinter ihm. (rein) die Kreise, die diese Landung trägt
const kreisDerLandung = (kreise, koepfe) => (kreise || []).filter((k) => k.koepfe.some((h) => (koepfe || []).includes(h)));
const kreisSatz = (k) => `KREIS ${k.datei} · Glied ${k.glied} · ${k.koepfe.length} Köpfe ohne Kern-Funktion`;
const folgeStreifen = (o) => {
    const kreis = (o.kreis || [])[0] || null;
    if (!o.rot.length && kreis) {
        const l = (o.landungen || []).find((z) => kreis.koepfe.some((h) => h.startsWith(z.split(" ")[0])));
        return `FOLGE ROT · ${(l || o.ziel.slice(0, 8)).split(" ").slice(0, 2).join(" ").replace(/:$/, "")} · ${kreisSatz(kreis)} — der nächste Kopf schneidet das Glied im Kern`; // prettier-ignore
    }
    if (!o.rot.length) return o.tat.length > 1 ? null : undefined;
    const stand = o.rot.find((x) => FOLGE_STAND_ROT.test(x));
    // EIN SATZ (fluss 25; Meister 5.12.: die Leiste stand zweizeilig mit Betreff und Gruppen-Liste): der Täter als Hash und Autor, die
    // erste rote Zeile bis zu ihrem ersten Glied — die ganze Zeile steht im Log der Folge
    const wer = stand ? `${FOLGE_STAND_TAETER} (Zug auf ${o.ziel.slice(0, 8)})` : ((o.taeter || [])[0] || o.landungen[0] || o.ziel.slice(0, 8)).split(" ").slice(0, 2).join(" ").replace(/:$/, ""); // prettier-ignore
    const satz = (stand || o.rot[0]).replace(/ · Täter-Kopf .*$/, "").replace(/^Bruch-Buch: /, "").split(" · ")[0];
    return `FOLGE ROT · ${wer} · ${satz.length > 120 ? satz.slice(0, 119) + "…" : satz}${kreis ? ` · ${kreisSatz(kreis)}` : ""}`;
};
// DER HALT STEHT IM BANNER (platz3 10.12., Schlange A22b, Rot zuerst; der Fall 10.12.: die Folge an :4496 hielt von 00:49 bis 01:26 vor
// neun Köpfen an referenz/REIHE.csv, „WIP ohne Autor“ — die Zeile stand nur im Log, das rote Banner der Meister-Ansicht schwieg 37 min).
// Band: Google SRE Book (2016) Kap. 6 — ein Alarm, den niemand sieht, ist keiner; Soll 0 min stumm hinter der Linie. (rein) Schritt mit
// `haelt`, die Linie, der Beginn des Halts (ms) → der Streifen: ROT, die Datei des Grunds, Köpfe hinter der Linie, seit wann
const folgeHaeltStreifen = (o, von, seit) => {
    const n = (o.koepfe || o.landungen || []).length;
    const satz = String(o.haelt || "").replace(/ — nichts angefasst.*$/, "");
    return `FOLGE ROT · HÄLT vor ${von} ${String(o.ziel || "").slice(0, 8)} · ${n} Köpfe hinter der Linie seit ${new Date(seit).toTimeString().slice(0, 5)} · ${satz.length > 160 ? satz.slice(0, 159) + "…" : satz}`; // prettier-ignore
};
// DIE WUNDE REIST ZUM TÄTER (fluss 26; Koordinator 6.12.: fünf Köpfe der Radeon landeten mit einem Rot, das erst ein anderes Gerät beim
// Namen nannte, und der Koordinator trug die Zeilen zwischen den Geräten): jedes Rot eines Schritts mit einem Täter-Kopf steht als
// Wunde im Blatt der Folge (`FOLGE_WUNDEN`, je Gerät die jüngsten FOLGE_WUNDEN_N) — der Wächter des Geräts trägt es im Stand durch den
// Raum, das Gerät, dessen Baum den Kopf landete, nennt es vor jeder Antwort seiner Macher. Rein: Schritt → Wunde oder null (kein Rot,
// das Rot des Stands, kein Täter-Kopf)
const FOLGE_WUNDEN = () => ablage("folge-wunden.json");
const FOLGE_WUNDEN_N = 12;
function folgeWunde(o, um, geraet, port) {
    if (!o || !o.rot || !o.rot.length || o.rot.some((x) => FOLGE_STAND_ROT.test(x))) return null;
    const kopf = ((o.taeter || [])[0] || "").split(" ")[0];
    if (!/^[0-9a-f]{7,40}$/.test(kopf)) return null;
    const zeile = o.rot.map((x) => x.replace(/ · Täter-Kopf .*$/, "").replace(/^Bruch-Buch: /, "")).join(" | ").slice(0, 400);
    // der Täter ein fremder Tausch (`bruchFremdTausch`): die Wunde reist zum AUTOR des Akts, nie zu einem Kopf, der zufällig passt
    const ft = / ([\w-]+): tausch \S+ steht fremd /.exec(String((o.taeter || [])[0] || ""));
    return { kopf, zeile, um, geraet, port, ...(ft ? { autor: ft[1] } : {}) };
}
// das Blatt fortschreiben (die jüngste zuerst, je Kopf und Zeile einmal), ersetzt im Ganzen
function folgeWundeAblegen(w, lesen = () => JSON.parse(fs.readFileSync(FOLGE_WUNDEN(), "utf8")), schreiben = (o) => (fs.mkdirSync(path.dirname(FOLGE_WUNDEN()), { recursive: true }), fs.writeFileSync(FOLGE_WUNDEN() + ".neu", JSON.stringify(o)), fs.renameSync(FOLGE_WUNDEN() + ".neu", FOLGE_WUNDEN()))) { // prettier-ignore
    if (!w) return null;
    let alt = [];
    try {
        alt = lesen().wunden || [];
    } catch {}
    const o = { um: w.um, wunden: [w, ...alt.filter((x) => !(x.kopf === w.kopf && x.zeile === w.zeile))].slice(0, FOLGE_WUNDEN_N) };
    schreiben(o);
    return o;
}
// DER RÜCKWEG DER WUNDE (fluss 27; die drei Zeilen aus dem Blatt von fluss 26): die Wunden der Folge reisen im Stand des Wächters
// (`werkGeraetStand` → `wunden`), jedes Gerät nimmt die fremden auf (gesiebt: Form und Länge, jünger als WERK.arbeitMs), und das
// Gerät, dessen Baum den Täter-Kopf landete, trägt sie vor jeder Antwort seiner Macher (`wundenZeilen`) und im `brief`. Der
// Kennwert: Sekunden vom Nennen der Folge (`um`) bis zum ersten Tragen an diesem Gerät (`getragen`) — in `/akt` als `wunden`.
// Bis hier trug der Koordinator solche Zeilen von Hand zwischen drei Geräten
function folgeWundenSieben(w, jetzt = Date.now()) {
    return (Array.isArray(w) ? w : [])
        .filter((x) => x && /^[0-9a-f]{7,40}$/.test(String(x.kopf)) && Number.isFinite(x.um) && jetzt - x.um < WERK.arbeitMs)
        .slice(0, 8)
        .map((x) => ({ kopf: String(x.kopf), zeile: String(x.zeile || "").slice(0, 200), um: x.um, geraet: String(x.geraet || "?").slice(0, 40), port: Number(x.port) || null, ...(/^[\w-]{1,40}$/.test(String(x.autor || "")) ? { autor: String(x.autor) } : {}) })); // prettier-ignore
}
// rein: Wunden (eigene und fremde) × die Bäume des Blatts (je Baum `gelandet` [{ h }]) → die Wunden an einem Kopf eines Baums dieses
// Geräts, je mit `baum`, `h` und `getragen` (das erste Tragen, nachgeführt in `getragen`: Map Schlüssel → ms)
function wundenAmTaeter(wunden, baeume, getragen, jetzt) {
    const aus = [];
    for (const w of wunden)
        for (const [baum, B] of Object.entries(baeume || {})) {
            // die Wunde eines fremden Tauschs gehört dem Baum ihres Autors (sein Zweig trägt den Namen des Machers), nie einem Kopf
            const k = w.autor ? (B.name === w.autor ? { h: w.kopf } : null) : (B.gelandet || []).find((g) => g.h.startsWith(w.kopf) || w.kopf.startsWith(g.h)); // prettier-ignore
            if (!k) continue;
            const sk = `${w.kopf}\0${w.zeile}`;
            if (!getragen.has(sk)) getragen.set(sk, jetzt);
            if (!aus.some((x) => x.sk === sk && x.baum === baum)) aus.push({ ...w, baum, h: k.h.slice(0, 10), getragen: getragen.get(sk), s: Math.max(0, Math.round((getragen.get(sk) - w.um) / 1000)), sk }); // prettier-ignore
        }
    return aus.map(({ sk, ...x }) => x);
}
// DIE STREIFEN DER WELT (gelesen an der Tür vorbei): je Streifen der Säule (`_kernBanner`) sein Name und Text, ohne den der Folge
const FOLGE_STREIFEN_SEITE = `const s = document.getElementById("kern-banner-saeule"); return s ? [...s.children].filter((b) => b.id !== "folge-banner").map((b) => [b.id, b.textContent]) : [];`; // prettier-ignore
// DER WECHSEL DER STREIFEN (rein, `gesehen` wird nachgeführt): je Streifen, der erschien oder seinen Text wechselte, EINE Zeile, je
// gefallenem EINE
function streifenWechsel(gesehen, jetzt) {
    const z = [];
    const da = new Map(jetzt);
    for (const [id, text] of da) if (gesehen.get(id) !== text) z.push(`STREIFEN ${id}: ${String(text).slice(0, 300)}`), gesehen.set(id, text); // prettier-ignore
    for (const id of [...gesehen.keys()]) if (!da.has(id)) z.push(`STREIFEN ${id} FÄLLT`), gesehen.delete(id);
    return z;
}
// GIT IN EINEM BAUM (die Probe der Folge und ihr Selbsttest): `git(arg, env)` → { status, stdout, stderr }, ohne Shell
const folgeGit = (cwd) => (arg, env) =>
    require("child_process").spawnSync("git", arg, {
        cwd,
        encoding: "utf8",
        maxBuffer: 1 << 28,
        env: env ? { ...process.env, ...env } : process.env,
    });
// DIE PROBE DER LANDUNG AN JEDER git-FASSUNG (3.12., OMEN git 2.30.1: `merge-tree --write-tree` gibt es erst ab 2.38 — die Folge
// hielt an jeder Landung mit einem „Konflikt“, der ein `usage:` war): null — die Landung mischt sich sauber; { an: [Pfade] } — ein
// Konflikt beim Namen; { werkzeug } — git selbst warf (nie als Konflikt verkleidet, mit seiner Fassung). Ist HEAD Vorfahr des Ziels
// (die Folge-Welt ohne eigene Commits), ist kein Konflikt möglich: keine Probe. Sonst der Dreiweg in einem WEGWERF-Index
// (`read-tree -m --aggressive`, der Arbeitsbaum bleibt unberührt): je ungemischtem Pfad die drei Fassungen durch `merge-file` —
// ein Rest oder eine fehlende Fassung (gelöscht ↔ geändert) ist ein Konflikt an diesem Pfad
function folgeKonflikt(git, basis, ziel) {
    if (git(["merge-base", "--is-ancestor", "HEAD", ziel], GIT_OHNE_HOLEN).status === 0) return null;
    const fs = require("fs");
    const os = require("os");
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "folge-probe-"));
    const werkzeug = (g, was) => {
        const v = git(["--version"]).stdout.trim();
        return { werkzeug: `git ${was} (${v}): ${String(g.stderr || g.stdout || "").trim().split("\n")[0]}` };
    };
    try {
        const env = { GIT_INDEX_FILE: path.join(tmp, "index") };
        const lesen = git(["read-tree", "-m", "--aggressive", basis, "HEAD", ziel], env);
        if (lesen.status !== 0) return werkzeug(lesen, "read-tree");
        const offen = git(["ls-files", "-u", "-z"], env);
        if (offen.status !== 0) return werkzeug(offen, "ls-files");
        const je = new Map();
        for (const z of offen.stdout.split("\0").filter(Boolean)) {
            const [kopf, pfad] = z.split("\t");
            const [, sha, stufe] = kopf.split(" ");
            (je.get(pfad) || je.set(pfad, {}).get(pfad))[stufe] = sha;
        }
        const an = [];
        for (const [pfad, s] of je) {
            if (!s[1] && s[2] && s[2] === s[3]) continue; // beide fügten dieselbe Datei hinzu
            if (!s[1] || !s[2] || !s[3]) {
                an.push(pfad);
                continue;
            }
            const f = ["1", "2", "3"].map((n) => {
                const blob = git(["cat-file", "blob", s[n]]);
                const d = path.join(tmp, "stufe" + n);
                fs.writeFileSync(d, blob.stdout);
                return d;
            });
            // DER TREIBER DES PFADS RICHTET, WIE git SELBST (3.12. 23:37–23:56: die Versions-Stufe des main und eine neue
            // script-Zeile daneben — `merge=register` mischt sie sauber, die Probe mit blankem `merge-file` hielt die Folge des
            // Meisters 19 min vor drei Macher-Schnitten): trägt der Pfad einen Treiber (.gitattributes `merge=<name>`,
            // `merge.<name>.driver`), läuft DIESER über die drei Fassungen; sonst der Dreiweg der Zeilen
            const attr = (git(["check-attr", "merge", "--", pfad]).stdout.trim().split(": ").pop() || "").trim();
            const treiber = /^(|unspecified|set|unset|text|binary|union)$/.test(attr) ? "" : git(["config", "--get", `merge.${attr}.driver`]).stdout.trim(); // prettier-ignore
            // (platz1 9.12., A21) der Treiber läuft als Prozess, nie über eine Shell: seine Worte getrennt, die Platzhalter je Wort ersetzt
            const tv = befehlArgv(treiber, (w) => w.replace(/%([OABPL])/g, (_, c) => ({ O: f[0], A: f[1], B: f[2], P: pfad, L: "7" })[c]));
            const m = !treiber
                ? git(["merge-file", "-p", "--quiet", f[1], f[0], f[2]])
                : tv
                  ? require("child_process").spawnSync(tv[0], tv[1], { cwd: git(["rev-parse", "--show-toplevel"]).stdout.trim(), encoding: "utf8", windowsHide: true }) // prettier-ignore
                  : { status: 1, stderr: `der Treiber „${treiber}“ trägt Zeichen einer Shell — als Prozess nicht zu starten` };
            if (m.status !== 0) an.push(pfad);
        }
        return an.length ? { an } : null;
    } finally {
        fs.rmSync(tmp, { recursive: true, force: true });
    }
}
// DIE FOLGE MIT UNGEBUCHTER ARBEIT (koordinator 4.12.: die Meister-Welt stand dreimal 27, 17, 16 Köpfe hinter der Linie — `git merge`
// verweigert jede Landung, die eine Datei mit WIP berührt, und die Folge hielt still): je Datei mit WIP, die die Linie berührt, die
// drei Fassungen WIP · HEAD · Linie, und EIN Fall: GLEICH — das WIP ist byte-gleich die Linie (der Welt-Macher schob genau seine
// Datei); GEMISCHT — der Dreiweg der Zeilen geht sauber; FORTSETZUNG — der Dreiweg hält, aber jede Landung an der Datei trägt den
// Autor des WIP (der Betreff `<autor>: …`; er baut auf seinem eigenen Schub weiter): das WIP bleibt, wie es ist; FREMD — ein anderer
// änderte die Datei auf der Linie und der Dreiweg hält: der echte Konflikt (nichts wird angefasst, er steht beim Autor).
// `autorVon(datei)` nennt den Autor des WIP (der letzte Tausch der Welt) oder null. → { faelle: [{ d, fall, wip, neu }], konflikt: [{ d, autor, linie }] }
function folgeWip(git, cwd, ziel, autorVon) {
    const fs = require("fs");
    const os = require("os");
    const zeilen = (g) => g.stdout.split("\n").filter(Boolean);
    const schmutz = zeilen(git(["status", "--porcelain", "--untracked-files=no"])).map((z) => z.slice(3).trim().replace(/^.* -> /, ""));
    const linie = new Set(zeilen(git(["diff", "--name-only", "HEAD", ziel])));
    const faelle = [];
    const konflikt = [];
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "folge-wip-"));
    try {
        for (const d of schmutz.filter((x) => linie.has(x))) {
            const datei = path.join(cwd, d);
            const autor = autorVon(d);
            const an = [...new Set(zeilen(git(["log", "--no-merges", "--format=%s", `HEAD..${ziel}`, "--", d])).map((s) => (/^([\w-]+):/.exec(s) || [, "?"])[1]))]; // prettier-ignore
            if (!fs.existsSync(datei)) {
                konflikt.push({ d, autor, linie: an, grund: "im Baum gelöscht" });
                continue;
            }
            const wip = fs.readFileSync(datei);
            const blobZiel = gitKennung(`${ziel}:${d}`, cwd);
            if (!blobZiel) {
                konflikt.push({ d, autor, linie: an, grund: "auf der Linie gelöscht" });
                continue;
            }
            if (git(["hash-object", "--", d]).stdout.trim() === blobZiel) {
                faelle.push({ d, fall: "gleich", wip, neu: null });
                continue;
            }
            const f = ["wip", "basis", "linie"].map((n, i) => path.join(tmp, `${faelle.length + konflikt.length}.${n}`));
            fs.writeFileSync(f[0], wip);
            fs.writeFileSync(f[1], git(["show", `HEAD:${d}`]).stdout);
            fs.writeFileSync(f[2], git(["show", `${ziel}:${d}`]).stdout);
            const m = git(["merge-file", "-p", "--quiet", f[0], f[1], f[2]]);
            if (m.status === 0) faelle.push({ d, fall: "gemischt", wip, neu: m.stdout });
            else if (autor && an.length && an.every((a) => a === autor)) faelle.push({ d, fall: "fortsetzung", wip, neu: wip });
            else konflikt.push({ d, autor, linie: an, grund: `${m.status} Konflikt(e) im Dreiweg` });
        }
    } finally {
        fs.rmSync(tmp, { recursive: true, force: true });
    }
    return { faelle, konflikt };
}
// DER ZUG DES BAUMS MIT WIP (die Fälle aus `folgeWip`): das Fenster (keine Datei wurde seit der Kopie gespeichert), die Dateien auf
// HEAD, der Merge, dann jede Datei ihr Fall zurück — fällt der Merge, liegt das WIP wieder, wie es war. → null oder der Grund des Halts
function folgeZug(git, cwd, ziel, faelle) {
    const fs = require("fs");
    const inzwischen = faelle.filter((x) => !fs.readFileSync(path.join(cwd, x.d)).equals(x.wip)).map((x) => x.d);
    if (inzwischen.length) return `inzwischen gespeichert: ${inzwischen.join(", ")} — der nächste Takt mischt neu`;
    if (faelle.length) git(["checkout", "-q", "HEAD", "--", ...faelle.map((x) => x.d)]);
    const m = git(["merge", "--no-edit", "-q", ziel]);
    if (m.status !== 0) {
        for (const x of faelle) fs.writeFileSync(path.join(cwd, x.d), x.wip);
        return "git hält den Baum (das WIP liegt wieder, wie es war): " + gitZeile(m);
    }
    for (const x of faelle) if (x.neu) fs.writeFileSync(path.join(cwd, x.d), x.neu);
    return null;
}
// DIE TÜR ANTWORTETE NICHT (rein): ihre Frist endete den Akt (`laut`) oder die Verbindung riss (`riss`) — der Tausch kann längst in
// der Seite liegen; nie dasselbe wie ein Tausch, der beim Namen fiel
const folgeOhneAntwort = (t) => !!t && !!t.fehler && (t.laut === true || t.riss === true);
// DAS VERLORENE SCHLOSS (fluss 21; Folge 4496 hielt fünfmal an „cannot lock ref 'refs/remotes/origin/welt': is at … but expected …“,
// 4.12. 17:32 bis 5.12. 18:44): alle Bäume des Geräts sind Worktrees EINES Repos und teilen `refs/remotes/origin/*` — holt ein
// anderer Baum im selben Augenblick, verliert einer das Schloss, und der Ref steht da schon am neueren Kopf. Ein Fetch, der scheitert,
// während der Ref vorwärts lief (`vorher` Vorfahr von `nachher`), ist kein Bruch: die Folge liest den Ref und fährt weiter. Nur ein
// Fetch, der scheitert und den Ref NICHT bewegte (das Netz, der Server), hält (rein) → true = hält
const folgeHolHaelt = (status, vorher, nachher, vorn) =>
    status !== 0 && !(nachher && nachher !== vorher && (!vorher || vorn(vorher, nachher)));
// DER GRIFF `lande` (fluss 21; Schöpfer 5.12.: „wir wollen ihre arbeit vereinfachen und reibung reduzieren … werkzeuge um besser zu
// werden“): EIN Akt des Machers in seinem Baum statt acht Zeilen Git-Ritual im Brief — `WERKBANK_AUTOR=<name> node scripts/werkbank.cjs
// lande -m "<Betreff>"` (a) zeigt und sichert den Index als Kopf, holt die Linie in den EIGENEN FETCH_HEAD (nie das geteilte Schloss
// refs/remotes/origin/welt, siehe `folgeHolHaelt`) und stellt den Stand auf sie; (b) nimmt der Unterschied Linie → Kopf Zeilen einer
// FREMDEN Landung zurück, die seit der Basis des Machers kam, fällt er ROT mit Datei · Kopf · Autor und landet nichts (`--nimmt
// <kopf>` sagt: ich nehme sie bewusst); (c) die Glieder fährt der EINE Takt des Schubs (scripts/hooks/pre-push: Prettier, node
// --check, Lint, Atlas, Quelltext-Proben) — kein zweiter Prüfer; (d) jeder Betreff trägt eine Zahl, kein Siegel-Wort
// (`siegelBefund` aus gate:betriebsgesetz) und keine Marke der vollen Batterie; (e) schiebt auf welt und nennt Hash und Dauer.
// `--trocken` endet vor dem Schub. Band: Sadowski et al., ICSE 2015 (Tricorder) / CACM 2018 — der Befund beim Autor im Fluss, unter
// 10 % effektiv falsch positiv; Memon et al., ICSE-SEIP 2017 (TAP) — vor dem Einreichen nur das Schnelle.
// die Basis des Machers (rein): der älteste Stand seines Zweigs im Fenster der Sitzung (`fensterMs`) — auch über ein `reset`, das den
// Kopf bewegte, ohne die Dateien zu bewegen. `eintraege`: der Reflog des Zweigs, neuester zuerst, je { sha, msg, ms }
const LANDE = Object.freeze({ fensterMs: 12 * 3600e3, marke: /\[(ci voll|gpu-probe)\]/i });
function landeBasis(eintraege, jetzt, fensterMs = LANDE.fensterMs) {
    const im = eintraege.filter((e) => jetzt - e.ms <= fensterMs);
    return im.length ? im[im.length - 1].sha : null;
}
// die eigenen Köpfe (rein): je Betreff, den der Reflog des Zweigs als Commit, Pick oder Amend nennt
const landeEigen = (eintraege) =>
    new Set(eintraege.map((e) => /^(?:commit(?: \([\w-]+\))?|rebase(?: -i)? \((?:pick|reword|squash|fixup)\)|cherry-pick): (.*)$/.exec(e.msg)).filter(Boolean).map((m) => m[1])); // prettier-ignore
// das Urteil über fremde Zeilen (rein): je zurückgenommener Zeile ihr Kopf am Stand der Linie (`blame`) — liegt er unter den
// fremden Landungen seit der Basis (`fremd`: sha → { autor, betreff }) und nimmt der Macher ihn nicht bewusst (`nimmt`), steht
// er beim Namen. `zeilen`: [{ datei, kopf }] → ["datei · Kopf k · Autor a · n Zeilen"]
function landeFremd(zeilen, fremd, nimmt = []) {
    const je = new Map();
    for (const { datei, kopf, schluessel } of zeilen) {
        if (!fremd.has(kopf) || nimmt.some((n) => n && kopf.startsWith(n))) continue;
        const k = `${datei}\0${kopf}`;
        const s = je.get(k) || je.set(k, Object.assign([], { zeilen: 0 })).get(k);
        if (schluessel) s.push(schluessel);
        else s.zeilen++;
    }
    return [...je].map(([k, s]) => {
        const [datei, kopf] = k.split("\0");
        const n = s.zeilen || 0;
        const was = s.length ? `${s.length} Schlüssel (${s.slice(0, 3).join(", ")}${s.length > 3 ? " …" : ""})` : `${n} Zeile${n > 1 ? "n" : ""}`;
        return `${datei} · Kopf ${kopf.slice(0, 10)} · Autor ${fremd.get(kopf).autor} („${fremd.get(kopf).betreff.slice(0, 60)}“) · ${was}`; // prettier-ignore
    });
}
// DER UMZUG IST KEIN RÜCKBAU (fluss 28; Fund der GTX 6.12.: der Kopf 9aac2471 schnitt phyto-core.js — 10 006 Zeilen — in acht
// Familien-Dateien, API-Diff 0, und stand ROT als „nimmt ed7fdddf und 97b099c5 zurück“: die Zeilen von ed7fdddf standen wortgleich
// in phyto-wald.js u. a., 97b099c5 war verwandelt). Die Wand verglich je Datei. Die Wurzel: eine fremde Zeile, die der Kopf an
// ihrer Stelle wegnimmt, ist zurückgenommen nur, wenn (a) ihr Inhalt im Kopf NIRGENDS neu steht (gleich welche Datei, gleich welche
// Einrückung — der Umzug), (b) von ihrem Hunk der fremden Landung keine lange Zeile im Kopf weiterlebt (ein Abbild von früher nimmt
// den ganzen Hunk), (c) hatte die Landung dort Zeilen ersetzt, der Kopf ihr Vorbild wieder einsetzt (sonst setzt er die Stelle
// ANDERS — seine Entscheidung, wie an JSON `landeJsonZurueck`), und (d) keine Plus-Zeile desselben Hunks des Kopfs sie verwandelt
// (ähnlich, aber nicht ihr Vorbild). Eine kurze Zeile (`}`, `return;`) trägt kein Urteil allein, sie folgt den langen ihres Hunks.
// Rein: `zeilen` [{ datei, kopf, text, hunk }] · `plusAlle` Set der Plus-Zeilen Linie → Kopf über ALLE Dateien (getrimmt) ·
// `hunkPlus` hunk → [Plus-Zeilen] · `fremdHunks` "kopf\0datei" → [{ plus, minus }] der fremden Landung · `kopfText` datei → Set der
// Zeilen am Kopf → die Zeilen, die zurückfallen.
// Band: git diff --color-moved (eine bewegte Zeile trägt ≥ 20 alphanumerische Zeichen); Ähnlichkeit als Sørensen-Dice auf
// Zeichen-Bigrammen, Schwelle 0,75 (Kondrak 2005, „N-gram similarity and distance“, SPIRE)
const LANDE_UMZUG = Object.freeze({ lang: 20, aehnlich: 0.75 });
const landeLang = (t) => (t.match(/[A-Za-z0-9_ÄÖÜäöüß]/g) || []).length >= LANDE_UMZUG.lang;
function landeDice(a, b) {
    if (a === b) return 1;
    if (a.length < 2 || b.length < 2) return 0;
    const m = new Map();
    for (let i = 0; i < a.length - 1; i++) m.set(a.slice(i, i + 2), (m.get(a.slice(i, i + 2)) || 0) + 1);
    let z = 0;
    for (let i = 0; i < b.length - 1; i++) {
        const k = b.slice(i, i + 2);
        const n = m.get(k) || 0;
        if (n) (z++, m.set(k, n - 1));
    }
    return (2 * z) / (a.length + b.length - 2);
}
function landeUmzug(zeilen, plusAlle, hunkPlus, fremdHunks, kopfText) {
    const frei = (z) => {
        const t = z.text.trim();
        if (plusAlle.has(t)) return true; // (a) umgezogen
        const xh = (fremdHunks.get(`${z.kopf}\0${z.datei}`) || []).find((h) => h.plus.includes(t)) || { plus: [], minus: [] };
        const amKopf = kopfText.get(z.datei) || new Set();
        if (xh.plus.some((p) => p !== t && landeLang(p) && (amKopf.has(p) || plusAlle.has(p)))) return true; // (b) der Hunk lebt
        const vorbild = xh.minus.filter(landeLang);
        if (vorbild.length && !vorbild.some((m) => plusAlle.has(m))) return true; // (c) anders gesetzt, das Vorbild kehrt nicht zurück
        return (hunkPlus.get(z.hunk) || []).some((p) => !xh.minus.includes(p) && landeLang(p) && landeDice(p, t) >= LANDE_UMZUG.aehnlich); // (d) verwandelt
    };
    const hunkUrteil = new Map(); // hunk → alle langen fremden Zeilen frei?
    for (const z of zeilen) if (landeLang(z.text.trim())) hunkUrteil.set(z.hunk, (hunkUrteil.get(z.hunk) ?? true) && frei(z));
    return zeilen.filter((z) => (landeLang(z.text.trim()) || !hunkUrteil.has(z.hunk) ? !frei(z) : !hunkUrteil.get(z.hunk)));
}

Object.assign(WERKBANK_NAMEN, { weltHeilenSelbsttest, werkzeugZeile, bildZeile, weltZustand, GLIEDER_STAND, gliederStand, FOLGE_BEREIT, FOLGE_BEREIT_SEITE, folgeBereit, FOLGE_SAMMEL, FOLGE_WELT_SEITE, WELT_BEREIT, weltSteht, folgeJung, folgeRuheZeile, folgeOhneStand, LESEN_ZU_SCHWER, folgeSteht, FOLGE_STAND_ROT, FOLGE_STAND_TAETER, folgeDelta, kreisDerLandung, kreisSatz, folgeStreifen, folgeHaeltStreifen, FOLGE_WUNDEN, FOLGE_WUNDEN_N, folgeWunde, folgeWundeAblegen, folgeWundenSieben, wundenAmTaeter, FOLGE_STREIFEN_SEITE, streifenWechsel, folgeGit, folgeKonflikt, folgeWip, folgeZug, folgeOhneAntwort, folgeHolHaelt, LANDE, landeBasis, landeEigen, landeFremd, LANDE_UMZUG, landeLang, landeDice, landeUmzug }); // prettier-ignore
module.exports = { binden: () => { ({ BILD_PULS, GIT_OHNE_HOLEN, STROM, WERK, ablage, befehlArgv, fs, gitKennung, gitZeile, leseRuf, path, sleep, weltHeilen } = WERKBANK_NAMEN); } }; // prettier-ignore
