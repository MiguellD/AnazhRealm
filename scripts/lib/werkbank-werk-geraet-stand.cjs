"use strict";
// werkbank-werk-geraet-stand.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): werkGeraetStand · verwaistHeilenSelbsttest · verwaistHeilen · bruchFallSelbsttest · werkSchlange · wacheNervSelbsttest
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { HALTER_FALLEN, KARTE_STAND, NERV_WACHE, WERK, WERK_HL, WL, arbeiterName, erdbauLebt, nervMacher, path, platzEnde, platzPuls, root, studioHalterFallen, werkArbeiterEnde, werkJson } = WERKBANK_NAMEN; // prettier-ignore

/// DER VERWAISTE FREMDE BLOB FÄLLT SELBST AUF DIE LINIE (tuer9, rein — die Entscheidung neben `weltHeilen`; wache1 ff60676f sprach ihn nur
// aus; OMEN 9.12.: 15 fremde Blobs lebten 129 min ohne lebenden Autor, der Koordinator tauschte sie um 01:22 von Hand zurück).
// NACH AUTOR UND BLOB, NIE NACH DATEINAME (platz1, Wort des Koordinators 9.12. 09:56: „Lebt der Autor an keinem Gerät, tauscht andon GENAU
// dessen Blobs … selbst zur Linie zurück, einmal je Fall“; der Fall 4496 9.12.: horizont1 09:48 „die Tür tauscht nichts zurück“ — drei
// Blobs hielt die bewegte Linie; umbau3 10:01 verlor tetrapoda-core.js, obwohl er um 09:48 quittierte; die Wache tauschte
// tetrapoda-core.js aus der Geschichte der Akte viermal zurück, Akt 3806 · 3807 · 3813 · 3814; die Hand des Koordinators nahm beim
// Rücktausch platz3s lebende Datei mit): der Kandidat ist der Blob, den die Tür JETZT je Datei trägt (`/akt` → `fremd`, `fremdLebt` —
// nie die Geschichte `tausch`), er lebt länger als NERV_WACHE.verwaistMs, und sein Autor lebt nicht (`wacheLebend`: Akt oder Schritt an
// der Tür, Arbeiter eines Geräts, Wort, Quittung oder Brief binnen BELEGT.lebenMs — dieselbe Funktion wie Zeile und Ort des Briefs) —
//   · lebt er → nur das Wort an ihn und den Koordinator;
//   · lebt er nirgends → die Tür tauscht GENAU seine Dateien in EINEM Zug zur Linie zurück (`zurueck`, der Weg `/tausch --zurueck` mit
//     `--auf <autor>`: die Sperre des einen Halters an der Tür, `halterSperre`, lässt nur seinen Blob fallen — hält inzwischen ein anderer
//     die Datei, fällt der Rücktausch beim Namen), wenn er heiß geht (`o.kalt(x)` → Grund | null); die bewegte Linie hält nicht mehr
//     (der Rücktausch nimmt den Kopf, dem die Welt folgt). Danach trägt die Tür den Blob nicht mehr — kein zweiter Rücktausch, auch
//     nach einer Ablösung der Wache mit leerem Gedächtnis.
// Einmal je Fall (Autor und Blob), das Wort an den Autor (ein toter Platz erbt an den lebenden Macher seines Buchs, scripts/lib/wort.cjs
// `wortErbe`) und den Koordinator. Band: Kubernetes Garbage Collection (ownerReferences: ein Objekt, dessen Besitzer fehlt, räumt der
// Sammler — beim Objekt und seiner uid, nie beim Namen; Vordergrund oder Hintergrund, nie die Hand); Erlang/OTP supervisor (der Aufseher
// räumt das Kind seines toten Elternteils). `v` der Zustand, `t` das `/akt`, `o` { tuer, geraet, lebend, lebendHier, kalt } →
// { zustand, worte, zurueck: [{ autor, nr: [Akte], dateien, wege, blobs }] }. Mutanten: „ohne Leben“ (der lebende Autor verliert seinen
// Blob) · „nach Dateiname“ (der Kandidat kommt aus der Geschichte der Akte)
function verwaistHeilen(v, t, o, mutante = null) {
    const gemeldet = new Set((v && v.gemeldet) || []);
    const hier = o.lebendHier || o.lebend;
    const k8 = (b) => String(b || "").slice(0, 8);
    const traegt = mutante === "nach Dateiname" ? (t && Array.isArray(t.tausch) ? t.tausch : []).filter((x) => x && x.gebucht === false) : t && Array.isArray(t.fremd) ? t.fremd : []; // prettier-ignore
    const je = new Map();
    for (const x of traegt.filter((x) => x && nervMacher(x.autor) && (1000 * x.seitS >= NERV_WACHE.verwaistMs || (o.rente && o.rente.has(x.autor))) && !hier.has(x.autor) && !gemeldet.has(`${x.autor}|${k8(x.blob)}`))) je.set(x.autor, [...(je.get(x.autor) || []), x]); // prettier-ignore
    const worte = [];
    const zurueck = [];
    for (const [autor, l] of je) {
        // DER FALL IST EIN FELD (bruch1, `fallSchluessel`): Klasse · Tür · Täter · Blobs je einmal — der Text nennt jede Datei mit ihrem Blob EINMAL,
        // höchstens sechs (die Nacht 9.12.: 15 Akte trugen 6 Paare, der Text riss die 900 Zeichen und mit ihnen den Fall)
        const paare = [...new Set(l.map((x) => `${x.datei} ${k8(x.blob)}`))];
        const fall = WL().fallSchluessel({ klasse: "verwaist", tuer: o.tuer, taeter: [autor], blobs: l.map((x) => k8(x.blob)) });
        const fallZ = `(Fall ${fall})`;
        const akte = [...new Set(l.map((x) => x.nr).filter((n) => n != null))];
        const kopf = `VERWAIST WELT :${o.tuer} — ${paare.length} fremde${paare.length === 1 ? "r Blob lebt" : " Blobs leben"} seit ${Math.round(Math.max(...l.map((x) => x.seitS)) / 60)} min ohne Akt seines Autors an dieser Tür: ${paare.slice(0, 6).join(", ")}${paare.length > 6 ? ` +${paare.length - 6}` : ""} von ${autor}${akte.length ? ` (Akt ${akte.join(", ")})` : ""}`; // prettier-ignore
        if (mutante !== "ohne Leben" && o.lebend.has(autor)) {
            worte.push({ an: [autor, `koordinator@${o.geraet}`], fall, stoss: true, text: `${kopf} — du lebst: \`tausch ${[...new Set(l.map((x) => x.datei))].join(" ")} --zurueck\` oder lande die Datei ${fallZ}` }); // prettier-ignore
            continue;
        }
        const bleibt = [];
        const nimm = [];
        for (const x of l) {
            const k = x.tuer ? null : o.kalt(x);
            if (k) bleibt.push(`${x.datei} (der Rücktausch ginge kalt — ${String(k).slice(0, 120)})`);
            else nimm.push(x);
        }
        const nimmD = [...new Set(nimm.map((x) => x.datei))];
        if (nimm.length) zurueck.push({ autor, nr: [...new Set(nimm.map((x) => x.nr).filter((n) => n != null))], dateien: nimmD.filter((d) => !nimm.some((x) => x.tuer && x.datei === d)), wege: nimmD.filter((d) => nimm.some((x) => x.tuer && x.datei === d)), blobs: Object.fromEntries(nimm.map((x) => [x.datei, k8(x.blob)])) }); // prettier-ignore
        const tat = nimm.length ? `die Tür tauscht GENAU seine Blobs ${nimm.map((x) => `${x.datei} ${k8(x.blob)}`).join(", ")} in einem Zug auf die Linie zurück` : "die Tür tauscht nichts zurück"; // prettier-ignore
        worte.push({ an: [autor, `koordinator@${o.geraet}`], fall, stoss: true, text: `${kopf} — ${autor} lebt an keinem Gerät: ${tat}${bleibt.length ? `; es bleibt ${bleibt.join(" · ")} — die Hand` : ""} ${fallZ}` }); // prettier-ignore
    }
    for (const l of je.values()) for (const x of l) gemeldet.add(`${x.autor}|${k8(x.blob)}`);
    return { zustand: { gemeldet: [...gemeldet].slice(-64) }, worte, zurueck };
}
// WER LEBT FÜR DIE WACHE (rein; `verwaistHeilen`, platz1 9.12.: umbau3 quittierte um 09:48, die Wache nannte ihn um 10:01 „lebt an keinem
// Gerät“ und nahm tetrapoda-core.js — sie las nur Akt, Schritt und Arbeiter): `hier` ein Akt (`/akt` → je) oder ein Schritt (nicht A) an
// DIESER Tür binnen NERV_WACHE.verwaistMs; `lebend` dazu die Arbeiter dieses und der gehörten Geräte und jedes Lebenszeichen des Stroms
// (Wort, Quittung, Brief — scripts/lib/brief.cjs `lebenszeichen`, binnen BELEGT.lebenMs, dieselbe Funktion wie Zeile und Ort des Briefs).
// Mutante „ohne Wort“: der Strom zählt nicht.
// DER MACHER IN RENTE (platz5, A5a; Koordinator 9.12.: „der Rufer, der fortgeht, und der Macher, der endet, sind ein Fall: ein Zug ohne
// Besitzer“): `beendet` die Enden der Agenten ohne Abschluss ([{ name, grund: „der Agent endete|schweigt …“, um }], `werkGeraetStand` dieses
// und der gehörten Geräte) — wer endete, lebt nur durch ein Zeichen NACH seinem Ende (der frische Platz desselben Namens: Brief, Akt,
// Schritt); sonst steht er in `rente`, und seine Blobs warten nicht die Frist der Waise ab. Mutante „Rente lebt“: das Ende zählt nicht
function wacheLebend({ t = null, jetzt = Date.now(), arbeiter = [], F = null, briefe = {}, beendet = [] } = {}, mutante = null) {
    const B = require("./brief.cjs");
    const ende = new Map();
    for (const b of beendet || []) if (b && typeof b.name === "string" && /^der Agent (endete|schweigt)/.test(String(b.grund || "")) && Number.isFinite(b.um) && !(ende.get(b.name) >= b.um)) ende.set(b.name, b.um); // prettier-ignore
    const nachEnde = (n, um) => mutante === "Rente lebt" || !ende.has(n) || um > ende.get(n);
    const lebendHier = new Set();
    for (const [n, a] of Object.entries((t && t.je) || {})) if (a && jetzt - a.seit < NERV_WACHE.verwaistMs && nachEnde(n, a.seit)) lebendHier.add(n);
    for (const [n, s] of Object.entries((t && t.schritte) || {})) {
        const um = Math.max(s ? s.kontakt || 0 : 0, s && Number.isFinite(s.seitSchritt) ? jetzt - 1000 * s.seitSchritt : 0);
        if (s && s.buchstabe && s.buchstabe !== "A" && jetzt - um < NERV_WACHE.verwaistMs && nachEnde(n, um)) lebendHier.add(n);
    }
    const lebend = new Set([...lebendHier, ...arbeiter]);
    if (mutante !== "ohne Wort") for (const [n, um] of B.lebenszeichen({ F, briefe }, jetzt)) if (B.lebtVon(new Map([[n, um]]), n, jetzt) && nachEnde(n, um)) lebend.add(n); // prettier-ignore
    return { lebend, lebendHier, rente: new Set([...ende.keys()].filter((n) => !lebend.has(n))) };
}
// DIE GERISSENE SCHEIBE (`scheibeRiss`, Koordinator 9.12.: „liest /akt.leistung.scheiben.reisst … in der Wache EIN Leser, kein zweiter Nerv“):
// ein Buch, das seine Scheibe des Bilds reißt (stamm/dirigent-regler.js BILD_SCHEIBE), und das in der Lesung davor noch hielt, wird nach
// NERV_WACHE.scheibeFolge Lesungen in Folge ein Wort an seine Halter (`o.halter`: der Autor eines fremden Tauschs der Datei, der Baum, der
// sie offen hält) — was schon beim ersten Blick der Wache riss, ist kein Ereignis; ohne Halter spricht niemand
function scheibeRiss(v, t, o) {
    const r = t && t.leistung && t.leistung.scheiben && Array.isArray(t.leistung.scheiben.reisst) ? t.leistung.scheiben.reisst : null;
    if (!r) return { zustand: v, worte: [] };
    const jetzt = new Map(r.filter((x) => Array.isArray(x) && typeof x[0] === "string").map((x) => [x[0], x]));
    if (!v) return { zustand: { folge: Object.fromEntries([...jetzt.keys()].map((b) => [b, -1])), gemeldet: [] }, worte: [] };
    const folge = {};
    const gemeldet = new Set(v.gemeldet);
    const worte = [];
    for (const [b, x] of jetzt) {
        const f = v.folge[b] === -1 ? -1 : (v.folge[b] || 0) + 1;
        folge[b] = f;
        if (f < NERV_WACHE.scheibeFolge) continue;
        const an = o.halter(b).filter((h) => nervMacher(h) && !gemeldet.has(`${b}|${h}`));
        if (!an.length) continue;
        an.forEach((h) => gemeldet.add(`${b}|${h}`));
        worte.push({ an, fall: WL().fallSchluessel({ klasse: "scheibe", tuer: o.tuer, taeter: [b] }), stoss: false, text: `SCHEIBE WELT :${o.tuer} — ${b} reißt seine Scheibe des Bilds: ${x[1]} ms je Bild über ${x[2]} ms in ${x[3]} % der Bilder, seit ${f} Lesungen der Wache — du hältst das Buch (Fall Scheibe ${o.tuer}·${b})` }); // prettier-ignore
    }
    return { zustand: { folge, gemeldet: [...gemeldet].slice(-64) }, worte };
}
// der Selbsttest der Entscheidung (`verwaistHeilen`, `wacheLebend`): die Nacht der OMEN 9.12. (15 Blobs, 129 min ohne Autor) und der Fall
// 4496 9.12. 09:48–10:01 (horizont1 tot, die bewegte Linie hielt seine drei Blobs; umbau3 quittierte und verlor tetrapoda-core.js; die
// Geschichte der Akte tauschte viermal zurück) — je Fall genau eine Tat, nach Autor und Blob, nie nach Dateiname
function verwaistHeilenSelbsttest(mutante = null) {
    const f = [];
    const o = { tuer: 4851, geraet: "OMEN", lebend: new Set(["baum3", "schnee8"]), lebendHier: new Set(["baum3"]), kalt: (x) => (x.datei === "foundry-core.js" ? "foundry-core.js: 22 Top-Level-Bindungen (const · let · class)" : null) }; // prettier-ignore
    const B = (nr, autor, datei, seitS, x = {}) => ({ nr, autor, datei, blob: `${nr}${datei.length}abcdef`.slice(0, 10), seitS, ...x });
    // (1) die Nacht der OMEN: was die Tür JETZT trägt (`fremd`) — licht6 tot, die bewegte Datei und sein Tür-Weg fallen mit, EIN Zug
    const fremd = [B(1032, "licht6", "welt-licht.js", 7740), B(1032, "licht6", "stamm/stoff-karte.js", 7740), B(1040, "licht6", "stamm/bewegt.js", 7000), B(null, "licht6", "scripts/lib/tuer-wege.cjs", 6950, { tuer: true }), B(1050, "fell2", "foundry-core.js", 7200), B(1060, "schnee8", "x.js", 3000), B(1070, "baum3", "stamm/studio-gestalt.js", 1300), B(1080, "kette1", "a.js", 120)]; // prettier-ignore
    const r1 = verwaistHeilen(null, { fremd }, o, mutante);
    const r2 = verwaistHeilen(r1.zustand, { fremd }, o, mutante);
    const zk = (r) => r.zurueck.map((z) => `${z.autor}:${z.dateien.join("+")}${z.wege.length ? `|${z.wege.join("+")}` : ""}`).join(" ");
    const an = (r) => r.worte.map((w) => w.an[0]).join(",");
    if (zk(r1) !== "licht6:welt-licht.js+stamm/stoff-karte.js+stamm/bewegt.js|scripts/lib/tuer-wege.cjs") f.push(`der Rücktausch der Nacht: ${zk(r1)} (Soll licht6 in EINEM Zug samt der bewegten Datei und dem Tür-Weg)`); // prettier-ignore
    const w = Object.fromEntries(r1.worte.map((x) => [x.an[0], x]));
    if (an(r1) !== "licht6,fell2,schnee8" || r1.worte.some((x) => x.an[1] !== "koordinator@OMEN" || !x.stoss)) f.push(`die Worte: ${an(r1)} (Soll licht6,fell2,schnee8, je mit koordinator@OMEN und Stoß)`); // prettier-ignore
    if (!w.licht6 || !/lebt an keinem Gerät: die Tür tauscht GENAU seine Blobs welt-licht\.js 103213ab, .* in einem Zug auf die Linie zurück \(Fall/.test(w.licht6.text)) f.push(`das Wort an licht6: ${w.licht6 && w.licht6.text}`); // prettier-ignore
    if (!w.fell2 || !/tauscht nichts zurück; es bleibt foundry-core\.js \(der Rücktausch ginge kalt/.test(w.fell2.text)) f.push(`der kalte Rücktausch: ${w.fell2 && w.fell2.text}`); // prettier-ignore
    if (!w.schnee8 || !/du lebst: `tausch x\.js --zurueck`/.test(w.schnee8.text)) f.push(`der lebende Autor: ${w.schnee8 && w.schnee8.text}`);
    if (r2.worte.length || r2.zurueck.length) f.push(`derselbe Fall zweimal: ${an(r2)} ${zk(r2)}`);
    if (/baum3|kette1/.test(an(r1) + zk(r1))) f.push("ein lebender oder junger Blob sprach");
    // (2) der Fall 4496 9.12.: 10:01:55, umbau3 quittierte 09:48:47 (Strom), horizont1 schwieg seit 08:51 — Akt 3733/3734 von umbau3 und
    // ein früher Tausch von vorlauf9 an stamm/siedlung-bewohner.js, den platz3 um 09:57 mit SEINEM Blob überschrieb
    const J = Date.UTC(2026, 11, 9, 9, 1, 55);
    const F = { worte: new Map([["a1", { von: "horizont1", um: J - 70 * 60e3 }]]), gelesen: new Map([["w1", new Map([["umbau3@MiguellD", J - 788e3]])]]) }; // prettier-ignore
    const L = wacheLebend({ t: { je: {}, schritte: { platz3: { buchstabe: "R", seitSchritt: 240 } } }, jetzt: J, arbeiter: [], F, briefe: {} }, mutante); // prettier-ignore
    const o2 = { tuer: 4496, geraet: "MiguellD", ...L, kalt: () => null };
    const G = (nr, autor, datei, blob, seitS) => ({ nr, autor, datei, blob, seitS });
    const tausch = [G(3692, "horizont1", "stamm/bild-himmel.js", "9f75f75b8a", 3420), G(3693, "horizont1", "welt-licht.js", "af1b2e8b11", 3410), G(3700, "horizont1", "planet-core.js", "9adc535422", 3300), G(3701, "vorlauf9", "stamm/siedlung-bewohner.js", "77aa00bb11", 3200), G(3733, "umbau3", "tetrapoda-core.js", "0496ba1300", 2640), G(3734, "umbau3", "tetrapoda-core.js", "0496ba1300", 2630), G(3799, "platz3", "stamm/siedlung-bewohner.js", "c2e6558e91", 240)].map((x) => ({ ...x, gebucht: false })); // prettier-ignore
    const traegt = (T) => [...new Map(T.map((x) => [x.datei, x])).values()]; // die Tür: je Datei der letzte Tausch (`fremdLebt`)
    const h1 = verwaistHeilen(null, { tausch, fremd: traegt(tausch) }, o2, mutante);
    if (zk(h1) !== "horizont1:stamm/bild-himmel.js+welt-licht.js+planet-core.js") f.push(`der Fall 4496: ${zk(h1) || "nichts zurück"} (Soll horizont1:stamm/bild-himmel.js+welt-licht.js+planet-core.js — umbau3 lebt, platz3s Datei bleibt)`); // prettier-ignore
    const wu = h1.worte.find((x) => x.an[0] === "umbau3");
    if (!wu || !/du lebst/.test(wu.text)) f.push(`umbau3 quittierte vor 13 min und hört nicht „du lebst“: ${wu && wu.text}`);
    // die Ablösung der Wache nach dem Rücktausch: die Tür trägt horizont1s Blobs nicht mehr — leeres Gedächtnis, kein zweiter Zug
    const nach = [...tausch, ...["stamm/bild-himmel.js", "welt-licht.js", "planet-core.js"].map((d, i) => ({ nr: 3810 + i, autor: "verwaist", datei: d, blob: "11", seitS: 60, gebucht: true }))]; // prettier-ignore
    const h2 = verwaistHeilen(null, { tausch: nach, fremd: traegt(nach).filter((x) => !x.gebucht) }, { ...o2, lebend: new Set([...o2.lebend, "umbau3"]) }, mutante); // prettier-ignore
    if (h2.zurueck.length) f.push(`nach der Ablösung noch einmal zurück: ${zk(h2)} (Soll nichts — die Tür trägt den Blob nicht mehr)`);
    // (3) DER MACHER IN RENTE (platz5): platz3 endete vor 2 min ohne Abschluss (sein letztes Wort vor 4 min, sein Schritt R vor 3 min), sein
    // Blob lebt seit 3 min an der OMEN — die Tür nimmt ihn sofort, ohne die Frist der Waise; platz4 lebt (Wort vor 1 min) und behält
    // seinen Blob; der frische Platz desselben Namens (platz7 endete, sein neuer Brief kam danach) lebt
    const R0 = J + 3 * 3600e3;
    const FR = { worte: new Map([["r1", { von: "platz3", um: R0 - 240e3 }], ["r2", { von: "platz4", um: R0 - 60e3 }], ["r3", { von: "platz7", um: R0 - 600e3 }]]), gelesen: new Map() }; // prettier-ignore
    const beendet = [{ name: "platz3", grund: "der Agent endete vor 0 min", um: R0 - 120e3 }, { name: "platz7", grund: "der Agent schweigt seit 12 min", um: R0 - 500e3 }]; // prettier-ignore
    const LR = wacheLebend({ t: { je: {}, schritte: { platz3: { buchstabe: "R", seitSchritt: 180 } } }, jetzt: R0, arbeiter: [], F: FR, briefe: { platz7: { um: R0 - 300e3 } }, beendet }, mutante); // prettier-ignore
    const o3 = { tuer: 4851, geraet: "LAPTOP-4BN3RL0L", ...LR, kalt: () => null };
    const rf = [G(5101, "platz3", "stamm/schnee.js", "3a3a3a3a3a", 180), G(5102, "platz4", "stamm/koerper-backen.js", "4b4b4b4b4b", 900), G(5103, "platz7", "stamm/tier-gang.js", "7c7c7c7c7c", 700)]; // prettier-ignore
    const h3 = verwaistHeilen(null, { tausch: rf, fremd: rf }, o3, mutante);
    if (zk(h3) !== "platz3:stamm/schnee.js") f.push(`die Rente: ${zk(h3) || "nichts zurück"} (Soll platz3:stamm/schnee.js — platz4 lebt, der frische platz7 lebt)`);
    return f.map((x) => `VERWAIST: ${x}`);
}
// die Mutanten der Waise werden rot: der lebende Autor verliert seinen Blob · die Geschichte statt des getragenen Blobs · der Strom zählt nicht
const verwaistMutanten = () => ["ohne Leben", "nach Dateiname", "ohne Wort", "Rente lebt"].filter((m) => !verwaistHeilenSelbsttest(m).length).map((m) => `VERWAIST: Mutante „${m}“ fuhr wie das Gesetz`); // prettier-ignore
// der Selbsttest der drei: je eine Provokation feuert genau ein Wort, dieselbe Lesung noch einmal nichts, das Normale schweigt
function wacheNervSelbsttest() {
    const f = [];
    const o = { tuer: 4851, geraet: "LAPTOP-4BN3RL0L", jetzt: 1e6, lebend: new Set(["baum3"]), halter: (b) => (b === "siedlung-verkehr" ? ["leistung4", "koordinator"] : []) };
    const zwei = (fn, a, b) => { const r1 = fn(null, a, o); const r2 = fn(r1.zustand, b, o); const r3 = fn(r2.zustand, b, o); return [r1.worte, r2.worte, r3.worte]; }; // prettier-ignore
    // der Boden: der Spieler (kein Akt) gräbt nichts ins Buch; ein eval von praesenz3 gräbt 3 Löcher am Markt → EIN Wort mit Stoß
    const grube = { nr: 712, autor: "praesenz3", was: "eval blick-spieler", um: 1e6 - 5000, vor: 40, nach: 43, neu: [{ x: -1168, z: -652, r: 3.5, mode: "carve", kennung: "6eaefe72", autor: "praesenz3", akt: 712 }, { x: -1168, z: -652, r: 3.5, mode: "carve", kennung: "07c723a7", autor: null, akt: null }] }; // prettier-ignore
    const eb = zwei(erdbauLebt, { erdbau: [] }, { erdbau: [grube, { nr: 700, autor: "koordinator", was: "eval", um: 1e6, vor: 39, nach: 40, neu: [] }] });
    if (eb.map((w) => w.length).join(" ") !== "0 1 0" || !eb[1][0].stoss || !/1 ohne Autor — zurück: `erdbau zurueck 6eaefe72` · `erdbau zurueck 07c723a7`/.test(eb[1][0].text) || eb[1][0].an[0] !== "praesenz3") f.push(`der Boden: ${JSON.stringify(eb)}`); // prettier-ignore
    const gewollt = erdbauLebt(null, { erdbau: [{ ...grube, was: "erdbau graben" }] }, o).worte;
    if (gewollt.length !== 1 || gewollt[0].stoss) f.push(`der gewollte Erdbau stößt: ${JSON.stringify(gewollt)}`);
    // der verwaiste Blob (`verwaistHeilen`, tuer9): die Nacht an der OMEN 9.12. — Rücktausch, Wort, Rauschen, Mutanten
    f.push(...verwaistHeilenSelbsttest(), ...verwaistMutanten());
    // die Scheibe: bild-kosten riss schon beim ersten Blick (kein Ereignis), siedlung-verkehr reißt neu → nach zwei Lesungen EIN Wort an leistung4
    const L = (r) => ({ leistung: { scheiben: { bild_ms: 33, reisst: r } } });
    let z = null;
    const sw = [L([["bild-kosten", 12, 9, 40]]), L([["bild-kosten", 12, 9, 40], ["siedlung-verkehr", 3.4, 1.5, 30]]), L([["bild-kosten", 12, 9, 40], ["siedlung-verkehr", 3.4, 1.5, 30]]), L([["bild-kosten", 12, 9, 40], ["siedlung-verkehr", 3.4, 1.5, 30]])].map((t) => { const r = scheibeRiss(z, t, o); z = r.zustand; return r.worte; }); // prettier-ignore
    if (sw.map((w) => w.length).join(" ") !== "0 0 1 0" || sw[2][0].an.join(",") !== "leistung4") f.push(`die Scheibe: ${JSON.stringify(sw)}`);
    f.push(...bruchFallSelbsttest(), ...["ohne Feld"].filter((m) => !bruchFallSelbsttest(m).length).map((m) => `BRUCH: Mutante „${m}“ blieb grün`));
    return f;
}
// DER BRUCH IST EIN EREIGNIS (bruch1): „VERWAIST WELT :4496 — 15 fremde Blobs“ über fünf Ablösungen des Wächters: EIN Wort, das Protokoll
// ist das Gedächtnis, nach FALL.wiederMs (4 h, Alertmanager repeat_interval) wieder eins; der Fall überlebt das Sieb auch an einem Text
// > 900 Zeichen. Mutante „ohne Feld“ (das Wort ohne Fall) wird rot. (platz5, A5a) der Fall der toten Stimme 02:24 fiel mit ihr: die Stimme
// aus Akt-Antworten heilte nie live, ihr Fall stand in keinem Log der Tür (`stimmeBuchen`, beim Namen gestrichen)
function bruchFallSelbsttest(mutante = null) {
    const f = [];
    const W = WL();
    const o = { tuer: 4496, geraet: "MiguellD" };
    const D = Date.UTC(2026, 11, 9, 1, 24);
    // (2) die Nacht der Wiederholungen: 15 Akte von scheibe1, 8 Dateien trägt die Tür mit seinem Blob, der Autor lebt an einem Gerät, nicht an dieser Tür
    const blobs = ["09cc0399", "bc544b44", "6e65780f", "bc544b44", "c49a299b", "bc544b44", "aa11bb22", "bc544b44", "cc33dd44", "bc544b44", "09cc0399", "6e65780f", "c49a299b", "aa11bb22", "cc33dd44"]; // prettier-ignore
    const fremd = [...new Map(blobs.map((b, i) => [`stamm/werkstatt-${i % 8}.js`, { nr: 3100 + i, autor: "scheibe1", datei: `stamm/werkstatt-${i % 8}.js`, blob: `${b}00`, seitS: 5160 + i }])).values()]; // prettier-ignore
    const ov = { ...o, lebend: new Set(["scheibe1"]), lebendHier: new Set(), kalt: () => null };
    const log = [];
    let gesprochen = 0;
    for (let a = 0; a < 5; a++) {
        const jetzt = D + 600e3 + a * 300e3;
        const r = verwaistHeilen(null, { fremd }, ov); // jede Ablösung beginnt mit leerem Gedächtnis
        const F = W.wortFalten(log, jetzt);
        for (const x of r.worte) {
            const an = mutante === "ohne Feld" ? x.an : W.fallOffen(F, x, jetzt);
            if (!an.length) continue;
            // (platz8, A15) wie die Wache (`.filter((e) => e.w)`): ein Wort, das das Sieb nicht gebiert (VERWAIST nur an den Koordinator), spricht nicht
            const w = W.wortNeu({ von: "andon", geraet: o.geraet, an, text: x.text, stoss: x.stoss, fall: mutante === "ohne Feld" ? null : x.fall }, jetzt); // prettier-ignore
            if (!w) continue;
            gesprochen++;
            log.push({ w });
        }
    }
    if (gesprochen !== 1) f.push(`VERWAIST 15 Blobs über 5 Ablösungen: ${gesprochen} Worte, Soll 1`);
    const r1 = verwaistHeilen(null, { fremd }, ov).worte[0];
    if (!r1 || r1.text.length > W.WORT.textMax || !/8 fremde Blobs leben .* \+2 von scheibe1/.test(r1.text)) f.push(`der Text des Falls: ${r1 ? `${r1.text.length} Zeichen` : "fehlt"} (Soll ≤ ${W.WORT.textMax}, 8 Paare je einmal, 6 genannt)`); // prettier-ignore
    const spaet = W.fallOffen(W.wortFalten(log, D + 600e3 + W.FALL.wiederMs + 1), r1, D + 600e3 + W.FALL.wiederMs + 1);
    if (mutante === null && spaet.length !== 2) f.push(`nach ${W.FALL.wiederMs / 3600e3} h steht der Fall wieder an: ${spaet.length} Empfänger, Soll 2`);
    // der Schlüssel: Reihenfolge und Doppel gleich, ein neuer Blob ein neuer Fall; das Sieb trägt ihn auch an einem Text über 900 Zeichen
    const k = (b) => W.fallSchluessel({ klasse: "verwaist", tuer: 4496, taeter: ["scheibe1"], blobs: b });
    if (k(["b", "a", "a"]) !== k(["a", "b"]) || k(["a", "b"]) === k(["a", "b", "c"])) f.push("fallSchluessel: Reihenfolge oder Doppel ändern den Fall, oder ein neuer Blob nicht");
    const lang = W.wortNeu({ von: "andon", geraet: "x", an: ["scheibe1", "koordinator@x"], text: "V".repeat(1500), fall: k(["a"]) }, D); // (platz8) an den Täter: VERWAIST ist keine Klasse des Koordinators
    if (!lang || lang.fall !== k(["a"]) || W.wortFalten([{ w: lang }], D + 1).worte.get(lang.id).fall !== k(["a"])) f.push("der Fall fiel im Sieb eines langen Texts");
    return f.map((x) => `BRUCH: ${x}`);
}
// STEHT DIESER WÄCHTER AM MEISTER? Sein Raum hängt am Signal-Dienst des eigenen Geräts (dieselbe Regel wie stamm/netz-p2p.js `_werkRaumHier`)
function werkMeister(broker) {
    const host = (/^wss?:\/\/([^:/]+)/.exec(broker || "") || [])[1] || "";
    return ["127.0.0.1", "localhost", ...Object.values(require("os").networkInterfaces()).flat().map((i) => i && i.address)].includes(host); // prettier-ignore
}
// DIE GERÄTE-KACHELN AM MEISTER (werk 16, scripts/lib/schritt.cjs `geraetKachel`): je gehörtem Gerät aus dem, was sein Stand trug
// (`zeug`, `geraetAusStand`) und seit wann es unter seinem Deckel steht (`unterSeit`, am Eintrag — überlebt die Ablösung des Wächters)
// (Koordinator 22:26) dazu je Gerät die DROSSEL des Haushalts (Geld-Platz 0 im Blatt aller Geräte — Prozent · Reset) und ob sein
// Koordinator TAUB ist (scripts/lib/wort.cjs `wortTaub`: ein STOSS an `koordinator@<gerät>` der letzten 3 h, den dort kein Name ohne
// Ziffer quittierte)
function werkGeraeteKacheln(fremd, jetzt) {
    const S = require("./schritt.cjs");
    const HB = werkJson(WERK_HL().HAUSHALT_BLATT) || {};
    const HR = require("./haushalt.cjs").haushaltRechnung;
    const WF = WL().wortLesen(jetzt);
    const drossel = (name) => {
        if (!HB.geraete || !HB.geraete[name]) return null;
        const R = HR(HB.geraete, name, HB.eiche || null, jetzt);
        const ende = HB.geraete[name].ende;
        return R.platzGeld === 0 ? `Haushalt ${R.prozent != null ? Math.round(R.prozent) : "?"} %${Number.isFinite(ende) ? ` · Reset ${new Date(ende).toTimeString().slice(0, 5)}` : ""}` : null; // prettier-ignore
    };
    const taub = (name) => WL().wortTaub(WF, name, jetzt); // nur der ungehörte Stoß (werk 18), nie die Post
    return [...fremd].map(([name, F]) => {
        const z = F.zeug || {};
        // der Deckel LIEST die Tafel im Baum (werk 18, `DECKEL`), nie die Zahl, die der Stand des Geräts trägt
        const dk = WERK_HL().deckelVon(name);
        const haushalt = { laufend: (z.haushalt || F.haushalt || {}).laufend, ...(dk != null ? { deckel: dk } : {}) };
        const arbeiter = z.arbeiter || (F.arbeiter || []).map((a) => ({ name: a.name, stufe: null, um: F.gehoert }));
        // (A47) gehört = die Stimme des Wächters (jede seiner Nachrichten), der Stand mit seiner Zeit und seinem Grund daneben
        return S.geraetKachel({ name, gehoert: F.gehoert, standUm: Number.isFinite(F.standUm) ? F.standUm : F.gehoert, standGrund: F.standGrund || null, tod: z.tod || null, haushalt, welt: z.welt || null, arbeiter, ...(Number.isFinite(z.plaetze) ? { plaetze: z.plaetze } : {}), landung: z.landung || null, drossel: drossel(name), taub: taub(name), mass: z.mass, last: z.last || null }, { deckel: F.unterSeit || null }, jetzt); // prettier-ignore
    });
}
// DIE SCHLANGE IM STAND DES GERÄTS (tuer4, scripts/lib/brief.cjs `schlangeLesen`): A · B · C mit Halter je Zeile — die Werkstatt zeigt sie
// unter der Macher-Liste (stamm/werkstatt-hud.js); gelesen höchstens je WERK_SCHLANGE_MS (zwei `git show` und die Plätze des Geräts)
const WERK_SCHLANGE_MS = 60e3;
WERKBANK_NAMEN.werkSchlangeGemerkt = { um: 0, s: null };
// (platz7, A20a) `schritte` die Einträge der eigenen Tür (`/akt` schritte): Schritt A beendet, ein Griff nach dem Ende weckt (brief.cjs
// `endeVon` · `wiederVon`) — ohne sie zählte die Ansicht einen geweckten Platz als beendet
function werkSchlange(jetzt = Date.now(), schritte = null) {
    if (jetzt - WERKBANK_NAMEN.werkSchlangeGemerkt.um < WERK_SCHLANGE_MS) return WERKBANK_NAMEN.werkSchlangeGemerkt.s;
    let s = null;
    try {
        // DIE ANTWORT HEREIN (recherche1, scripts/lib/referenz.cjs `einholenAnstossen`): ein neuer Ordner in Groks Eingang oder eine neue
        // Fassung seines WORT.md startet EIN Kind, das ohne Hand brückt und EINEN Kopf an welt schiebt — die Wache wartet nie darauf
        let einFehler = null;
        try {
            require("./referenz.cjs").einholenAnstossen(root);
        } catch (e) {
            einFehler = String((e && e.message) || e).split("\n")[0].slice(0, 160); // der Block Grok nennt ihn rot, nie still
        }
        const S = require("./brief.cjs").schlangeHier(root, schritte ? { gefragt: [{ akt: { schritte } }] } : {});
        const k = (x) => ({ id: x.id, buch: x.buch, titel: x.titel, ort: x.ort, sprosse: x.sprosse, geraet: x.geraet, halter: x.halter, ...(x.ortHalter ? { ortHalter: x.ortHalter } : {}), ref: x.ref || null, ...(x.familie ? { familie: x.familie } : {}), ...(x.laeufe ? { laeufe: x.laeufe.n, soll: x.laeufe.hindernis || null } : {}) }); // prettier-ignore
        // (platz8, A20a (6)(7)) die EINE Zahl „offen n“ und die lebenden Plätze dieses Geräts (Brief, Leben, Landung, Heim-Ende) — die
        // Ansicht zählte „A 7 frei von 7“ mit ruhenden Zeilen und „1/4 Arbeiter“ bei fünf lebenden
        const WLs = require("./wort.cjs");
        const hierG = String(WLs.GERAETE[WLs.geraetHier()] || WLs.geraetHier() || "").toLowerCase();
        // (platz7, A20a (3)) die Zahl ist EINE Funktion (scripts/lib/brief.cjs `schlangeZahl`): hier wird nichts gezählt, nur getragen
        const BRs = require("./brief.cjs");
        const pl = ((S.quellen && S.quellen.plaetze) || []).filter((p) => !p.geraet || !hierG || p.geraet === hierG).map((p) => ({ macher: p.macher, zeilen: p.zeilen })); // prettier-ignore
        s = { A: S.A.map(k), B: S.B.map(k), C: S.C.map(k), vor: S.vor ? S.vor.id : null, zahl: BRs.schlangeZahl(S, hierG), plaetze: pl, fehlt: S.fehlt.slice(0, 3), grok: S.grok ? { ...S.grok, fehler: einFehler || S.grok.fehler } : null }; // prettier-ignore
        // DIE KARTE IM KOPF DER SCHLANGE (tuer4; buch8 8.12.: `/akt` → karte.stand.heute trug 208, kein Leser in stamm/ zeigte es): was die
        // Schlange abarbeitet und was gebucht ist, in EINEM Bild — der Stand, den die Folge dieses Geräts schreibt (KARTE_STAND)
        const K = werkJson(KARTE_STAND);
        if (K && Number.isFinite(K.heute)) s.karte = { heute: K.heute, sprossen: K.sprossen, wer: K.wer || null, um: K.um || null };
    } catch {}
    WERKBANK_NAMEN.werkSchlangeGemerkt = { um: jetzt, s };
    return s;
}
// DER STAND DES GERÄTS aus den Bäumen und der Tür (`/akt`: je Autor der letzte Akt — der Autor heißt wie sein Zweig oder sein Baum)
function werkGeraetStand(staende, je, broker, seit, ort) {
    const arbeiter = [];
    const beendet = [];
    const fern = []; // Bäume dieses Geräts, deren Kachel an einem anderen Gerät steht → { name, geraet, bild } (nur ihr Bild reist von hier)
    for (const [pfad, s] of staende) {
        if (!s.stand) continue;
        const baum = path.basename(pfad);
        if (/^land-/.test(baum)) continue; // ein Landebaum des Zugs ist kein Macher (fluss 31, der Deckel zählt Macher, nie Bäume)
        // DER PLATZ DES BAUMS (tuer3, scripts/lib/brief.cjs PLATZ): ist sein Agent tot, endet der Platz hier (die Heim-Datei fällt, die
        // Heim-Tür trägt A) und der Baum steht beendet; arbeitet er an einem anderen Gerät, steht er dort als Gast — nie an zwei Türen
        const platz = require("./welt-boot.cjs").heimLesen(pfad);
        // ein geschlossener Platz (`heimSchliessen`) steht beendet, nie als Kachel dieses Geräts ohne Buchstaben (Radeon 18:45: patina7 nach
        // seinem A, schnee8 nach dem falschen Tod) — ruft sein Macher wieder, öffnet er sich an seiner Heim-Tür (`heimWieder`)
        const zu = require("./welt-boot.cjs").heimEndeLesen(pfad);
        if (zu && Date.now() - zu.ende.um < require("./welt-boot.cjs").HEIM_WIEDER_MS) {
            beendet.push({ name: arbeiterName(zu, s.stand.zweig, baum), baum, grund: zu.ende.grund, um: zu.ende.um });
            continue;
        }
        if (platz) {
            const P = require("./brief.cjs");
            const wer = arbeiterName(platz, s.stand.zweig, baum);
            const urteil = P.platzLebt(P.platzVon(wer), Date.now(), ((ort && ort.schritte) || {})[wer]);
            if (!urteil.lebt) {
                platzEnde(pfad, urteil.grund, wer).then((z) => z && console.log(`[wache] PLATZ · ${z}`), (e) => console.log(`[wache] PLATZ · ${wer}: das Ende fiel — ${e.message}`)); // prettier-ignore
                beendet.push({ name: wer, baum, grund: urteil.grund, um: Date.now() });
                continue;
            }
            // ein Platz an einem anderen Gerät steht dort als Gast, nie hier — die Heim-Datei ist die EINE Quelle von Kachel und Last (Radeon
            // 19:16: patina7 stand an beiden Türen, sein alter Schritt K aus der Zeit ohne Heim-Datei hielt ihn an der Radeon)
            const host = WL().geraetAufloesen(platz.geraet);
            if (host) {
                platzPuls(host, platz.macher, pfad);
                // (platz6 A124) SEIN BILD REIST UNTER DEM GERÄT SEINER KACHEL: der Baum liegt hier, die Kachel steht als Gast an der Heim-Tür —
                // bis hier verkleinerte kein Wächter sein Studio-Bild (hier fiel er, dort fehlt der Baum), die Kachel sagte „R ohne Bild“
                if (s.stand.bild) fern.push({ name: wer, geraet: host.replace(/[^\w.-]/g, "-").slice(0, 40), bild: s.stand.bild });
                continue;
            }
        }
        const name = arbeiterName(platz, s.stand.zweig, baum, je);
        // EIN ARBEITER HAT EINEN PLATZ ODER EINEN MACHER-NAMEN (tuer3; Koordinator 18:01: die Kachel „main“ trug die ungetrackten Dateien des
        // Haupt-Klons als Bücher): der Klon des Koordinators, der Baum der Folge, ein Landebaum sind kein Macher
        if (!platz && !/\d$/.test(name)) continue;
        // DIESELBE QUELLE WIE DIE LAST (tuer3; Koordinator 19:00: licht1, gelandet und beendet, zählte in der Last und stand als Kachel): auch
        // ein Baum ohne Heim-Datei lebt nur mit seinem Agenten — endete sein Transkript an diesem Gerät, steht er beendet (brief.cjs `platzLebt`)
        if (!platz) {
            const P = require("./brief.cjs");
            const u = P.platzLebt(P.platzVon(name), Date.now(), ((ort && ort.schritte) || {})[name]);
            if (!u.lebt) {
                beendet.push({ name, baum, grund: u.grund, um: Date.now() });
                continue;
            }
        }
        const a = je[name] ? { was: String(je[name].was || ""), um: je[name].seit } : null;
        // DER SCHRITT IN IPERKA reist AM ARBEITER (brief2 6.12.: als eigenes Feld `schritte` neben den Arbeitern fiel er im Sieb der Welt,
        // stamm/netz-p2p.js `_werkStandSieben` — kein Arbeiter keines Geräts trug ihn im Leitstand): der Eintrag der Tür unter seinem
        // Namen, seinem Zweig oder seinem Baum (der Autor heißt wie einer davon); nur ein lebender Arbeiter trägt einen Schritt. Sein
        // Kontakt ist eine Regung (studio2 6.12.: am OMEN liefen 3 Macher, 0 Kacheln — wer liest oder plant, hat kein Buch offen)
        // … oder der Eintrag, dessen Rufer aus DIESEM Baum sprach (`x-baum`, studio3 6.12.: der Macher heißt nicht wie sein Zweig)
        const schritt = [name, s.stand.zweig, baum].map((n) => n && (ort.schritte || {})[n]).find(Boolean) || Object.values(ort.schritte || {}).find((x) => x && x.baum === baum) || null; // prettier-ignore
        const aktivUm = Math.max(s.regung || 0, ...s.stand.buecher.map((b) => b.um || 0), a ? a.um : 0, s.stand.reiter ? s.stand.reiter.um : 0, (schritt && schritt.kontakt) || 0); // prettier-ignore
        if (Date.now() - aktivUm > WERK.arbeitMs) continue;
        // STILL HEISST ROT, NIE UNSICHTBAR (werk 14; Koordinator 6.12.: genau der Macher, der Augen braucht, verschwand nach 10 min in
        // „+ 1 beendet oder still“): ein Stiller, dessen Eintrag der Tür nicht gelandet ist, bleibt Arbeiter — seine Kachel steht rot
        const tot = werkArbeiterEnde(aktivUm, s.stand.ende);
        if (tot && !(tot.grund === "still" && schritt && schritt.kachel && schritt.kachel.stufe === "rot")) {
            beendet.push({ name, baum, ...tot, um: Math.round(aktivUm) });
            if (Date.now() - (HALTER_FALLEN.get(baum) || 0) > WERK.arbeitMs) {
                HALTER_FALLEN.set(baum, Date.now());
                studioHalterFallen(new Set([baum]), `${name} ist ${tot.grund}`).then((z) => z.length && console.log(`[wache] HALTER · ${name} ${tot.grund}: ${z.join(", ")} geschlossen`), () => {}); // prettier-ignore
            }
            continue;
        }
        const A = { name, baum, zweig: s.stand.zweig, aktivUm: Math.round(aktivUm), akt: a, reiter: s.stand.reiter, buecher: s.stand.buecher.slice(0, 48), ...(s.stand.dateien ? { basis: s.stand.basis, dateien: s.stand.dateien, voll: s.stand.voll === true } : {}), ...(schritt ? { schritt } : {}) }; // prettier-ignore
        // ohne Bild im Baum: sein letzter `schirm`/`bild` an der Tür (abgelegt im Baum der Tür als `<art>-<ms>.png`, ohne Namen — der
        // Akt des Autors nennt die Zeit: das erste Bild bis 120 s nach seinem Akt)
        const anTuer = !s.stand.bild && a && /^(schirm|bild)\b/.test(a.was) ? (ort.bilder || []).find((b) => b.um >= a.um - 2000 && b.um <= a.um + 120e3) : null; // prettier-ignore
        Object.defineProperty(A, "bild", { value: s.stand.bild || anTuer || null, enumerable: false }); // der Pfad bleibt am Gerät, nur die Vorschau reist
        arbeiter.push(A);
    }
    // DER GAST AN DER TÜR (tuer1): ein Macher eines anderen Geräts, dessen Heim-Tür hier steht (sein Eintrag trägt `x-baum` <baum>@<gerät>,
    // die Kachel „← <gerät>“) — er arbeitet an DIESER Welt, die Kachel des Geräts zählt ihn (Macher, Deckel); bis hier stand die OMEN mit
    // „Macher 0/3 · unter Deckel“, während ein Macher der Radeon an ihrer Welt tauschte
    for (const [autor, e] of Object.entries(ort.schritte || {})) {
        // (tuer3; Koordinator 18:01: die OMEN zählte „4/3 Arbeiter“ — schnee7 tot, patina5 gelandet, `koordinator`, patina6): ein Gast ist ein
        // Macher (Name mit Ziffer), und er schweigt nie länger als WERK.stillMs — sein Agent lebt an einem anderen Gerät, hier zählt sein Laut
        if (!e || !/\d$/.test(autor) || !/@/.test(e.baum || "") || e.buchstabe === "A" || arbeiter.some((x) => x.name === autor)) continue;
        const aktivUm = Math.max(e.kontakt || 0, Date.now() - 1000 * (Number(e.seitSchritt) || 0));
        if (Date.now() - aktivUm > WERK.stillMs) continue;
        arbeiter.push({ name: autor, baum: e.baum, gast: true, aktivUm: Math.round(aktivUm), akt: je[autor] ? { was: String(je[autor].was || ""), um: je[autor].seit } : null, buecher: [], schritt: e }); // prettier-ignore
    }
    arbeiter.sort((x, y) => y.aktivUm - x.aktivUm);
    const lokal = werkMeister(broker);
    return Object.defineProperty({ type: "werk-stand", pv: WERK.pv, geraet: require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40), rolle: lokal ? "meister" : "slave", tuer: ort.tuer, kopf: ort.kopf, welt: ort.welt || null, broker, seit, voll: !!ort.bereit, ...(Number.isFinite(ort.mass) ? { mass: ort.mass } : {}), haushalt: ort.haushalt || null, ...(ort.last ? { last: ort.last } : {}), ...(WERKBANK_NAMEN.wacheTod() ? { tod: WERKBANK_NAMEN.wacheTod() } : {}), akt: ort.akt || null, eiche: ort.eiche || null, wunden: (ort.wunden || []).slice(0, 8), arbeiter: arbeiter.slice(0, 16), beendet: beendet.sort((x, y) => y.um - x.um).slice(0, 8), ...(lokal && ort.geraete && ort.geraete.length ? { geraete: ort.geraete.slice(0, 6) } : {}), ...(werkSchlange(Date.now(), ort.schritte || null) ? { schlange: werkSchlange() } : {}) }, "fern", { value: fern, enumerable: false }); // prettier-ignore
}
// DIE VERKLEINERTE VORSCHAU (Schöpfer 5.12.: „zwei spalten ganz rechts alle vorschau“): das Bild eines Arbeiters reist als JPEG
// ≤ WERK.vorschauB im eigenen Umschlag `werk-blatt` (EIN Bild je Nachricht — der Signal-Dienst trägt ≤ 64 KiB) und NUR, wenn sich
// das Bild änderte (Pfad · Zeit · Größe), nie im Takt; ein Stand bleibt ≈ 2 KB. Verkleinert wie das Blatt zusammengesetzt wird: auf
// der Leinwand der Seite (`/lesen` an der Tür des Geräts, OffscreenCanvas — Node trägt keinen Kodierer). Band (Ross MultiViewer:
// eine Quelle je Box, ≈ 480 px Breite für ein Viertel eines 1080p-Rasters)
const WERK_VORSCHAU = `const t = atob(B64), u = new Uint8Array(t.length); for (let k = 0; k < t.length; k++) u[k] = t.charCodeAt(k); const i = await createImageBitmap(new Blob([u])); let aus = null; for (const w of [480, 360, 280]) for (const q of [0.7, 0.55, 0.4]) { if (aus && aus.bytes <= GRENZE) break; const h = Math.round((i.height * Math.min(w, i.width)) / i.width), c = new OffscreenCanvas(Math.min(w, i.width), h); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); const b = new Uint8Array(await (await c.convertToBlob({ type: "image/jpeg", quality: q })).arrayBuffer()); let s = ""; for (let k = 0; k < b.length; k += 32768) s += String.fromCharCode.apply(null, b.subarray(k, k + 32768)); aus = { b64: btoa(s), bytes: b.length, w: c.width, h: c.height }; } const k = new OffscreenCanvas(64, 36), kx = k.getContext("2d"); kx.drawImage(i, 0, 0, 64, 36); const px = kx.getImageData(0, 0, 64, 36).data; let dunkel = 0; for (let k2 = 0; k2 < px.length; k2 += 4) if (0.2126 * px[k2] + 0.7152 * px[k2 + 1] + 0.0722 * px[k2 + 2] < BLICK_MAX) dunkel++; aus.schwarz = dunkel / (px.length / 4) >= SCHWARZ_ANTEIL; return aus;`; // prettier-ignore

Object.assign(WERKBANK_NAMEN, { verwaistHeilen, wacheLebend, scheibeRiss, verwaistHeilenSelbsttest, verwaistMutanten, wacheNervSelbsttest, bruchFallSelbsttest, werkMeister, werkGeraeteKacheln, WERK_SCHLANGE_MS, werkSchlange, werkGeraetStand, WERK_VORSCHAU }); // prettier-ignore
module.exports = { binden: () => { ({ HALTER_FALLEN, KARTE_STAND, NERV_WACHE, WERK, WERK_HL, WL, arbeiterName, erdbauLebt, nervMacher, path, platzEnde, platzPuls, root, studioHalterFallen, werkArbeiterEnde, werkJson } = WERKBANK_NAMEN); } }; // prettier-ignore
