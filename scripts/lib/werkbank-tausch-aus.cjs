"use strict";
// werkbank-tausch-aus.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): tauschAus · tauschAusSelbsttest · kaltTauschSelbsttest · geschichteWahl · horizontZeile · zugGanz
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { AU, Absage, BILD_ART, GL, HL, PORT, STUDIO_TUEREN, TAUSCH_BAND, TAUSCH_NAHT, ableitungFortschritt, ableitungOffenSeite, ableitungZeile, bildNachAbleitung, wacheNachAbleitung, wacheFrist, abnahmeBuchLesen, abnahmeBuchen, abnahmePatchGetauscht, argv, ausDatei, autorName, baumAnders, fremdLebt, fremdZeile, fs, gitKennung, halterGriff, halterSperre, halterSperreZeile, hat, http, jsonLesen, kaltBuecher, kaltFrachtLaden, kaltFrachtSetzen, kaltNein, kaltVorab, landeAbnahme, opt, path, reflexStart, root, rotBildAus, rufGlied, rufe, schrittText, seitenTeile, stromKann, studioAkt, studioRuf, studioZugZeilen, tauschArgs, tauschAusBaum, tauschDiff, tauschRueckGrund, traegtVon, tuerOrt, unterStimme, urteilLeitern, weltStudioSeiten, werkBlob, zugGliedLesen, zugGliedNerv, zugGliedText, zugGliedUrteil, zugKaltText, zugKaltUrteil, zugMischstand, zugOrdnung } = WERKBANK_NAMEN; // prettier-ignore

// DIE GESCHICHTE GEHORCHT DER REGEL DER FRACHT (tuer4; OMEN 8.12. 18:53 nach 658ae726: die Folge tauschte bild-himmel heiß, welt-licht.js
// sagte neuLaden, die Seite lud GANZ — und die Geschichte spielte danach einen fremden welt-licht-Blob mit den Exporten von 658ae726^
// heiß über die neue Seite; `_wurzelTausch` setzt den Namensraum, BEVOR es neuLaden sagt, und der Rücktausch ließ das Buch aus:
// `__weltLicht` alt (94 Exporte), bild-himmel neu, `belichtungDerStunde is not a function` in jedem Bild, das Banner „KERN-TAUSCH
// welt-licht.js lädt die Welt neu“ über dem Ladeschirm der NEUEN Seite (schirm-omen-1908), 46 min ohne Ankunft): ein fremder Blob
// spielt nach dem Laden nur nach, solange die Linie seine Datei seit dem Tausch nicht bewegte (`amKopf` = der Blob der Linie damals);
// bewegte sie sie, gewinnt die Linie und der Macher tauscht neu — nie trägt eine Welt Dateien zweier Köpfe. Band: Vite HMR — ein Modul
// lebt in der Fassung des letzten Updates, ein volles Laden nimmt den Stand des Servers, nie einen älteren Patch darüber.
// (rein) `G` die Geschichte, `linie(d)` der Blob der Linie jetzt, `heilung`, `imAkt` die Nummer des Akts, in dem die Seite sich selbst
// lud → { spielen, faellt: [{ g, warum }] } — was die Linie schon trägt, steht in keinem von beiden. `mutante` „ohne Linie“: die alte Regel
// (ankunft2, A23) DER ZUG FÄLLT GANZ, NIE EINE DATEI (OMEN 9.12. 17:10: platz5s Zug vehicle-core.js + stamm/siedlung-verkehr.js kam
// nach dem Laden ohne den Kern an — `leibAusscheren is not a function`, 1036 Würfe; :4496 15:35Z: die Geschichte spielte
// stamm/vegetation-streu.js von ankunft2 ohne phyto): die Wahl urteilte je DATEI, ein Zug ist aber eine Transaktion — `gefallen` die Akte,
// die vor dem Laden fielen (`kaltFrachtLaden`, `zugGanz`), und jeder Akt, von dem hier eine Datei fällt, nimmt alle seine Dateien mit.
// `mutante` „je Datei“: die Regel bis A23
function geschichteWahl(G, { linie, heilung = false, imAkt = null, gefallen = null, mutante = null }) {
    const spielen = [];
    const faellt = [];
    for (const g of G) {
        const l = linie(g.datei) || "";
        if (imAkt != null && g.nr === imAkt) faellt.push({ g, warum: `der Akt ${imAkt}, in dem die Seite sich selbst lud` });
        else if (l === g.blob) continue; // die Linie trägt ihn: die Welt trägt ihn schon
        else if (heilung) faellt.push({ g, warum: "die Heilung (ein fremder Blob kann der Täter sein)" });
        else if (mutante !== "ohne Linie" && l !== (g.amKopf || "")) faellt.push({ g, warum: `die Linie bewegte ${g.datei} seit dem Tausch (${String(g.amKopf || "keine Datei").slice(0, 8)} → ${String(l || "keine Datei").slice(0, 8)})` }); // prettier-ignore
        else spielen.push(g);
    }
    if (mutante === "je Datei") return { spielen, faellt };
    const ganz = zugGanz(spielen, faellt, gefallen);
    return { spielen: ganz.bleibt, faellt: [...faellt, ...ganz.faellt] };
}
// (rein, ankunft2 A23) DIE EINHEIT IST DER AKT: aus den Einträgen `bleibt` ([{ nr, datei, … }]) fällt jeder, dessen Akt in `faellt`
// ([{ g, warum }]) eine Datei verlor oder in `gefallen` (Set der Akte, die schon vor dem Laden fielen) steht — beim Namen der Datei,
// die ihn fallen ließ. Ein Eintrag ohne Akt (`nr` null: das Laden selbst) ist sein eigener Zug. Band: Gray & Reuter 1993 (Transaction
// Processing, Atomarität: N von N oder 0 von N); Erlang/OTP appup — eine Release-Änderung lädt ganz oder gar nicht
// → { bleibt, faellt: [{ g, warum }], akte: Set }
function zugGanz(bleibt, faellt = [], gefallen = null) {
    const grund = new Map();
    for (const x of faellt) if (x && x.g && x.g.nr != null && !grund.has(x.g.nr)) grund.set(x.g.nr, `${x.g.datei}: ${x.warum}`);
    for (const nr of gefallen || []) if (!grund.has(nr)) grund.set(nr, "fiel vor dem Laden");
    const aus = { bleibt: [], faellt: [], akte: new Set(grund.keys()) };
    for (const g of bleibt) {
        if (g.nr != null && grund.has(g.nr)) aus.faellt.push({ g, warum: `der Zug Akt ${g.nr} fällt ganz (${String(grund.get(g.nr)).slice(0, 160)})` });
        else aus.bleibt.push(g);
    }
    return aus;
}
// (platz8, A134; OMEN 15.12. 05:01–05:15: platz4s kalter Zug trug gelaende-core.js über platz5s heißen Zug aus Akt 10367, die Geschichte
// nach dem Laden ließ dessen gelaende-core.js still aus — die kalte Fracht lädt es schon — und spielte feld-leben.js ohne ihn) DER
// ÜBERDECKTE ZUG VOR DEM LADEN (rein): ein Akt, von dem eine Datei jetzt ein ANDERER Autor trägt (ein späterer Tausch, die kalte Fracht),
// steht nach dem Laden nie halb — sein Zug (alles, was sein Autor an der Tür hält, wie `zugSperre`) fällt ganz (`zugGanz` … `gefallen`),
// sein Macher tauscht neu. Der eigene zweite Tausch überdeckt nie. Band: Gray & Reuter 1993 (N von N oder 0 von N). `tausch` die Liste
// der Tausche, `fracht` die kalte Fracht → Map nr → Grund · Mutante „je Datei“: der Stand bis hier
function zugUeberdeckt(tausch, fracht, mutante = null) {
    const aus = new Map();
    if (mutante === "je Datei") return aus;
    const klein = (x) => String(x || "").toLowerCase();
    const T = (tausch || []).filter((t) => t && t.nr != null);
    const letzt = new Map((tausch || []).map((t) => [t.datei, t]));
    const wer = new Map();
    for (const t of T) {
        const k = fracht && fracht.get(t.datei);
        const l = letzt.get(t.datei);
        const ueber = k && k.nr !== t.nr && klein(k.autor) !== klein(t.autor) ? `${k.autor} (kalte Fracht, Akt ${k.nr})` : l && l.nr != null && l.nr !== t.nr && klein(l.autor) !== klein(t.autor) ? `${l.autor} (Akt ${l.nr})` : null; // prettier-ignore
        if (ueber && !wer.has(klein(t.autor))) wer.set(klein(t.autor), `${t.datei} aus Akt ${t.nr} von ${t.autor} trägt jetzt ${ueber}`);
    }
    for (const t of T) if (wer.has(klein(t.autor)) && !aus.has(t.nr)) aus.set(t.nr, wer.get(klein(t.autor)));
    return aus;
}
// DER NERV DES HALBEN ZUGS (ankunft2 A23, still bis zum Bruch; O(n) auf der Wahl, die die Geschichte ohnehin rechnet): spielt ein Akt,
// von dem eine Datei fiel, steht die Welt nach dem Laden in zwei Ständen eines Zugs — Schwelle 0 Dateien (Gray & Reuter 1993: eine
// Transaktion ist N von N oder 0 von N). → null | Text mit Akt, Dateien und Täter
function zugHalbNerv(spielen, faellt) {
    const fiel = new Map();
    for (const x of faellt || []) if (x && x.g && x.g.nr != null && !fiel.has(x.g.nr)) fiel.set(x.g.nr, x.g.datei);
    const halb = (spielen || []).filter((g) => g && g.nr != null && fiel.has(g.nr));
    if (!halb.length) return null;
    return `NERV ZUG HALB (ankunft2, A23): ${halb.map((g) => `Akt ${g.nr} spielt ${g.datei}, aber ${fiel.get(g.nr)} fiel`).join(" · ")} — Schwelle 0 Dateien je Zug (N von N oder 0 von N) — Täter scripts/werkbank.cjs geschichteWahl`; // prettier-ignore
}
// DER NERV DES HALBEN FREMDEN ZUGS IN DER LEBENDEN WELT (platz1 A63, still bis zum Bruch; O(n) auf der Liste der Tausche, die die Tür ohnehin
// führt): ein Akt eines Autors trug n fremde Dateien — lebt davon noch mindestens eine von ihm, während ein ANDERER Autor eine andere zuletzt
// tauschte, steht die Welt in zwei Ständen eines Zugs (die Nacht an der :4851: 1 von 3 getauscht, 2 standen). Schwelle 0 halbe Züge (Gray &
// Reuter 1993: N von N oder 0 von N) → null | Text mit Akt, Halter, Dateien und Täter
// (platz3, A63 Lauf 2) lebt heißt: die Datei trägt zuletzt DERSELBE Autor, aus welchem seiner Akte auch immer — sein eigener zweiter Tausch
// (Akt 9060 über Akt 9053 an :4851) ließ den alten Nerv blind; halb ist nur, was ein Anderer NACH dem Lebenden tauschte (wer den Zug ganz
// nahm und den der Halter danach neu tauschte, ist kein Bruch)
function zugHalbLebtNerv(liste) {
    const letzt = new Map();
    (liste || []).forEach((t, i) => letzt.set(t.datei, { ...t, i }));
    const akte = new Map();
    for (const t of liste || []) if (t.fremd && t.nr != null) akte.set(`${t.autor}#${t.nr}`, [...new Set([...(akte.get(`${t.autor}#${t.nr}`) || []), t.datei])]); // prettier-ignore
    const halb = [];
    for (const [k, D] of akte) {
        const [autor, nr] = [k.slice(0, k.lastIndexOf("#")), k.slice(k.lastIndexOf("#") + 1)];
        const lebt = D.filter((d) => letzt.get(d).autor === autor && letzt.get(d).fremd);
        const ab = Math.min(...lebt.map((d) => letzt.get(d).i));
        const fremdDrueber = D.filter((d) => letzt.get(d).autor !== autor && letzt.get(d).i > ab);
        if (lebt.length && fremdDrueber.length) halb.push(`Akt ${nr} von ${autor}: ${lebt.join(", ")} lebt, ${fremdDrueber.map((d) => `${d} tauschte ${letzt.get(d).autor} (Akt ${letzt.get(d).nr})`).join(", ")}`); // prettier-ignore
    }
    return halb.length ? `NERV ZUG HALB LEBT (platz1, A63): ${halb.join(" · ")} — Schwelle 0 halbe fremde Züge (N von N oder 0 von N) — Täter scripts/lib/werkbank-tausch-aus.cjs zugSperre` : null; // prettier-ignore
}
// der Haken des Seiten-Servers (`statikServer({ wandle })`): je Pfad die Fracht, solange die Linie die Datei nicht bewegte, sonst der Text
// des Baums. `mutante` „ohne Fracht“: der Server liefert immer den Baum (der Selbsttest fällt an ihr)
// (platz8, A134; OMEN 15.12. Akt 10367 → 10372: platz5 trug gelaende-core.js mit `lavaStrom` heiß, nach der Schau trug
// `globalThis.__gelaendeCore` wieder den Kern der Linie, feld-leben.js rief `G.lavaStrom` — 2 417 Würfe, ein Neu-Laden) DIE STEHENDE WELT
// LIEFERT, WAS SIE TRÄGT: bis hier lieferte der Server jedem frischen Abruf eines heiß getauschten Moduls (ein Faden, ein `?v=`-Import,
// ein Pfad nach Schau oder Uhr-Sprung) die Linie oder eine alte Fracht. `heiss()` → die Map datei → Text der stehenden Welt (`weltTraegt`),
// null, solange die Seite lädt — dann gilt die Fracht. Band: Vite/webpack HMR (nach einem Update liefert der Dev-Server jedem Abruf das
// neue Modul, 0 alte Antworten) · RFC 9111 §4 (eine gespeicherte Antwort gilt nur, solange sie der Quelle gleicht). Mutante „Linie im
// Fenster“: der Stand bis hier
const kaltFrachtWandle = (fracht, linie, mutante = null, heiss = null) => (p, roh) => {
    const d = String(p).replace(/^\/+/, "");
    const h = heiss && mutante !== "Linie im Fenster" ? heiss() : null;
    if (h && h.has(d)) return Buffer.from(h.get(d), "utf8");
    const e = mutante === "ohne Fracht" ? null : fracht.get(d);
    return e && (linie(d) || null) === e.amKopf ? Buffer.from(e.text, "utf8") : roh;
};
// DER RAND DER SEITE (A103): liefert eine fremde Seite (ECHT, save-server) die Welt, hört der Server der Tür keine Anfrage — die Fracht
// steht dann am Netz-Rand der Seite (CDP Fetch.requestPaused → fulfillRequest, wie Chrome „Local Overrides“), dieselbe EINE Quelle
// `kaltFrachtWandle`. Muster: je Fracht-Datei `*/<datei>*`; die Antwort: der Text oder null (die Anfrage läuft weiter). `mutante`
// „ohne Rand“: der Rand liefert nie (der 404 des Bauers an der OMEN, 13.12.)
const frachtRandMuster = (fracht, traegt = null) => [...new Set([...fracht.keys(), ...(traegt ? traegt.keys() : [])])].map((d) => ({ urlPattern: `*/${d}*`, requestStage: "Request" })); // prettier-ignore
const frachtRand = (fracht, linie, url, mutante = null, heiss = null) => {
    if (mutante === "ohne Rand") return null;
    let p = "";
    try { p = decodeURIComponent(new URL(url).pathname); } catch { return null; } // prettier-ignore
    const h = heiss ? heiss() : null;
    const d = [...fracht.keys(), ...(h ? h.keys() : [])].find((k) => p === `/${k}` || p.endsWith(`/${k}`));
    return d ? kaltFrachtWandle(fracht, linie, mutante, heiss)(d, null) : null;
};
// DER LAUFENDE TAUSCH GILT AM RAND (platz4, Koordinator 16.12.: f484a831 meldete an :4496 „stamm/wasser-hydro.js heiß getauscht
// (41 ms)“, die Seite trug den Text von 62dddb32 — der zweite Tausch derselben Datei holte am Rand `weltTraegt`, und das trug noch den
// ersten, gesetzt erst NACH dem Abruf). Band: HTTP/1.1 RFC 9111 §4 — ein Cache liefert nie eine Fassung, die der Ursprung gerade
// ersetzt; die Werkbank ist hier Ursprung UND Cache, also setzt sie VOR dem Abruf. `tauschVorAn(traegt, texte, dateien)` legt die Texte
// DIESES Griffs vor seinem Abruf in die EINE Quelle des Rands und gibt `{ zurueck, davor }`: `zurueck()` stellt den vorigen Stand her
// (fällt der Griff), `davor` liest den Stand vor ihm (der geladene Text, `getragenFuer`). Mutante „nach dem Abruf“: nichts vorher
function tauschVorAn(traegt, texte, dateien, mutante = null) {
    const vor = new Map();
    if (mutante !== "nach dem Abruf")
        for (const d of dateien || []) {
            const t = texte ? texte[d] : undefined;
            if (typeof t !== "string" || traegt.get(d) === t) continue;
            vor.set(d, traegt.has(d) ? traegt.get(d) : undefined);
            traegt.set(d, t);
        }
    const davor = { has: (d) => (vor.has(d) ? vor.get(d) !== undefined : traegt.has(d)), get: (d) => (vor.has(d) ? vor.get(d) : traegt.get(d)) }; // prettier-ignore
    return { zurueck: () => vor.forEach((t, d) => (t === undefined ? traegt.delete(d) : traegt.set(d, t))), davor };
}
// DER TAUSCH BEWEIST SICH SELBST: je Datei des Griffs, die die Seite in ihm holte (`seite`: der Abruf, wie er ankam — aus den Texten
// des Akts oder vorbei an ihnen vom Rand), muss es der Text sein, den er brachte — sonst die Dateien beim Namen (ROT statt „heiß
// getauscht“). Mutante „blind“: still
const tauschTraegtNicht = (seite, texte, dateien, mutante = null) =>
    mutante === "blind" || !seite || !texte ? [] : (dateien || []).filter((d) => typeof texte[d] === "string" && typeof seite[d] === "string" && seite[d] !== texte[d]); // prettier-ignore
const tauschTraegtNichtZeile = (falsch, seite, texte) =>
    `DER TAUSCH TRÄGT NICHT, WAS ER BRACHTE: ${falsch.map((d) => `${d} — die Seite trägt ${werkBlob(Buffer.from(seite[d], "utf8")).slice(0, 8)} (${seite[d].length} Zeichen), der Tausch brachte ${werkBlob(Buffer.from(texte[d], "utf8")).slice(0, 8)} (${texte[d].length} Zeichen)`).join(" · ")}`; // prettier-ignore
// DER RÜCKTAUSCH JE DATEI (werk29; Akt 2153 an der 4496: `tausch phyto-wald.js --zurueck` nahm das ganze Buch phyto samt dem fremden
// foundry-core.js von fell2 zurück): eine genannte Datei → nur sie (und ihre Mitreisenden); ein genannter Kern → nur seine Dateien, deren
// letzter Tausch an der Welt DEINER ist (`traegtVon`) — jede andere Datei bleibt, wie die Welt sie trägt. `mutante` „je Buch“: der Kern
// nimmt alle seine Dateien zurück → { dateien } | { fehler }
function zurueckDateien({ wort, zeile = null, mit = [], tausch = [], autor, mutante = null }) {
    if (!zeile || (wort !== zeile.id && zeile.scripts.includes(path.basename(String(wort))))) return { dateien: [String(wort).replace(/\\/g, "/"), ...mit] };
    const meine = Object.keys(traegtVon(tausch, autor));
    const d = mutante === "je Buch" ? zeile.scripts.slice() : zeile.scripts.filter((x) => meine.includes(x));
    return d.length ? { dateien: d } : { fehler: `zurück: an ${zeile.id} trägt die Welt keinen Tausch von ${autor} — nichts zurückzunehmen (eine Datei beim Namen nimmt nur sie zurück)` }; // prettier-ignore
}
// (platz7, A134; Koordinator 14.12.: die OMEN hielt seit 16:53 hinter der Linie am WIP von phyto-wald.js, drei Rücknahmen 9274/9276/9294
// änderten ihren Baum nicht) DER RÜCKTAUSCH ERREICHT DEN BAUM DER TÜR: die Folge hält, solange eine Datei ihres Baums gegen HEAD
// schmutzig ist und die Linie sie anders bewegt (`folgeWip` konflikt) — bis hier nahm `--zurueck` nur die Seite an den Kopf. Jetzt geht
// jede genannte Datei, die im Baum gegen HEAD schmutzig ist, auf HEAD; ihr WIP liegt vorher als Flicken in `<git-dir>/werkbank-wip/`
// (nie stash, nie verloren). Band: git-checkout(1) `git checkout <tree-ish> -- <pathspec>` setzt Index und Arbeitsbaum der Datei auf den
// Baum — 1 Ruf je Datei, Soll Halt der Folge an WIP nach dem Griff 0. git(...arg) → { status, stdout }, ablegen(name, text) → Pfad ·
// → { zurueck: [{ datei, wip }], fehler: [] }; Mutante „nur Seite“: der Stand bis hier, der Baum bleibt
function zurueckImBaum(dateien, { git, ablegen, autor = "?", jetzt = Date.now(), mutante = null }) {
    const o = { zurueck: [], fehler: [] };
    if (mutante === "nur Seite" || !Array.isArray(dateien) || !dateien.length) return o;
    const st = git("status", "--porcelain", "--untracked-files=no", "--", ...dateien);
    const schmutz = new Set(String(st.stdout || "").split("\n").filter((z) => z.length > 3).map((z) => z.slice(3).trim().replace(/^"|"$/g, ""))); // prettier-ignore
    for (const d of dateien.filter((x) => schmutz.has(x))) {
        const diff = git("diff", "HEAD", "--", d);
        if (diff.status !== 0) { o.fehler.push(`${d}: git diff HEAD fiel — der Baum bleibt`); continue; } // prettier-ignore
        const wip = ablegen(`${new Date(jetzt).toISOString().replace(/[:.]/g, "-")}-${String(autor).replace(/[^\w.-]/g, "-")}-${path.basename(d)}.patch`, diff.stdout); // prettier-ignore
        const co = git("checkout", "HEAD", "--", d);
        if (co.status !== 0) o.fehler.push(`${d}: git checkout HEAD fiel (${String(co.stderr || "").trim().slice(0, 120)}) — WIP liegt in ${wip}`);
        else o.zurueck.push({ datei: d, wip });
    }
    return o;
}
// DER BELEG EINES TAUSCHS (rein; das Abnahme-Buch, `landeAbnahme`): heiß oder kalt, dieselbe Zeile — `traegt` die Blobs der Antwort; kalt
// trägt den Grund und die Blobs, die die neu geladene Seite an ihrer Adresse las (`seite`), und kein `lebt` (das Bild danach urteilt)
function tauschBeleg(o, { zurueck = false, port, weltKopf, baum }) {
    const traegt = Object.fromEntries((o.bauten || []).map((x) => [x.datei, x.blob]));
    const naht = o.naht || [];
    const von = (o.bauten || []).filter((x) => x.von !== undefined);
    return { art: zurueck ? "zurueck" : "tausch", tuer: port, welt: weltKopf, aus: baum, traegt, ...(von.length ? { von: Object.fromEntries(von.map((x) => [x.datei, x.von])) } : {}), ...(o.kalt ? { kalt: o.kalt, seite: o.seite || {} } : { lebt: naht.length > 0 && naht.every((u) => u.urteil === "zeichnet") }), ...(o.stimmeRot && o.stimmeRot.length ? { rot: o.stimmeRot } : {}) }; // prettier-ignore
}
// DER SELBSTTEST DES KALTEN TAUSCHS (`tausch --aus --selbsttest`, ohne Welt, Millisekunden): der Seiten-Server der Tür liefert nach einem
// kalten Tausch von foundry-core.js genau dessen Blob (über http, wie die Seite lädt), die Linie bewegt die Datei → die Linie gewinnt, die
// Heilung nimmt alles; der Beleg steht im Abnahme-Buch und `lande` nimmt die Datei mit dem Bild danach; `--zurueck` einer Datei lässt jede
// andere stehen
async function kaltTauschSelbsttest(mutante = null) {
    const f = [];
    const WB = require("./welt-boot.cjs");
    const fracht = new Map();
    const kopf = { "foundry-core.js": "a0", "phyto-wald.js": "w0" };
    const linie = (d) => kopf[d] || null;
    const blob = (d, t) => werkBlob(Buffer.from(t, "utf8"));
    const neu = "var __foundryCore = 1;\nconst ZEHE = 2; // die Zehe neben der Haut\n";
    const s = kaltFrachtSetzen(fracht, { "foundry-core.js": neu }, { autor: "fell2", nr: 2158, baum: "AnazhRealm-nerv", grund: "phyto: sein Zustand reist nicht", linie, blob }); // prettier-ignore
    if (s.gesetzt.join() !== "foundry-core.js") f.push(`die Fracht: ${JSON.stringify(s)}`);
    const heiss = { an: null };
    const server = WB.statikServer({ root, wandle: kaltFrachtWandle(fracht, linie, mutante, () => heiss.an) });
    await server.lausche(0);
    const hol = (p) => new Promise((ja) => http.get(`http://127.0.0.1:${server.address().port}/${p}`, (res) => { const t = []; res.on("data", (c) => t.push(c)); res.on("end", () => ja(Buffer.concat(t))); }).on("error", () => ja(Buffer.alloc(0)))); // prettier-ignore
    try {
        const b1 = werkBlob(await hol("foundry-core.js?v=1"));
        if (b1 !== blob("foundry-core.js", neu)) f.push(`die Seite lädt foundry-core.js als ${b1.slice(0, 8)}, der Tausch trug ${blob("foundry-core.js", neu).slice(0, 8)}`); // prettier-ignore
        const w = await hol("index.html");
        if (!w.length || werkBlob(w) === b1) f.push("eine Datei ohne Fracht kommt nicht aus dem Baum");
        // (platz8, A134) die stehende Welt liefert, was sie trägt: ein frischer Abruf eines heiß getauschten Moduls (`?v=`) kommt aus
        // `weltTraegt`, nie aus der Linie — am Server der Tür und am Rand der ECHT-Seite; solange die Seite lädt, gilt der Baum
        const HT = "<!-- die Welt trägt mich heiß -->\n";
        heiss.an = new Map([["index.html", HT]]);
        const hh = await hol("index.html?v=2");
        if (hh.toString("utf8") !== HT) f.push(`ein frischer Abruf des heiß getauschten index.html liefert ${werkBlob(hh).slice(0, 8)}, die Welt trägt ${blob("index.html", HT).slice(0, 8)}`); // prettier-ignore
        const rh = frachtRand(fracht, linie, "http://localhost:4312/index.html?v=3", mutante, () => heiss.an);
        if (!rh || rh.toString("utf8") !== HT) f.push("der Rand der ECHT-Seite liefert das heiß getauschte Modul nicht");
        if (!frachtRandMuster(fracht, heiss.an).some((m) => m.urlPattern === "*/index.html*")) f.push("das Muster des Rands fehlt dem heiß getauschten Modul");
        // (platz4) ZWEIMAL DIESELBE DATEI: während des zweiten Tauschs liefert der Rand SEINEN Text, der Stand davor bleibt lesbar, fällt
        // der Griff, liefert er wieder den ersten; trägt die Seite danach den ersten, steht der Tausch ROT beim Namen
        const WH = "stamm/wasser-hydro.js", T1 = "/* erster Tausch */\n", T2 = "/* zweiter Tausch */\n";
        const tr = new Map(), leer = new Map(), am = (u) => String(frachtRand(leer, () => null, `http://127.0.0.1:4396/${WH}?v=${u}`, null, () => tr) || ""); // prettier-ignore
        tauschVorAn(tr, { [WH]: T1 }, [WH], mutante);
        tr.set(WH, T1); // der erste Tausch stand (die Liste der Tausche setzt ihn nach der Wache)
        const zw = tauschVorAn(tr, { [WH]: T2 }, [WH], mutante);
        if (am(2) !== T2) f.push(`der zweite Tausch derselben Datei holt am Rand ${am(2) === T1 ? "den Text des ersten" : `„${am(2).trim()}“`}`); // prettier-ignore
        if (zw.davor.get(WH) !== T1) f.push("der Stand vor dem zweiten Tausch ist nicht der erste Text");
        if (tauschTraegtNicht({ [WH]: T1 }, { [WH]: T2 }, [WH], mutante).join() !== WH) f.push("die Seite trägt den ersten Text, der Tausch meldet trotzdem Erfolg"); // prettier-ignore
        if (tauschTraegtNicht({ [WH]: T2 }, { [WH]: T2 }, [WH], mutante).length) f.push("der Beweis des Tauschs feuert, wo die Seite den neuen Text trägt");
        zw.zurueck();
        if (am(3) !== T1) f.push("fällt der zweite Griff, liefert der Rand nicht wieder den ersten Text");
        heiss.an = null;
        if (werkBlob(await hol("index.html")) !== werkBlob(w)) f.push("solange die Seite lädt, liefert der Server nicht den Baum");
        // (platz8, A134) der überdeckte Zug: platz4s kalte Fracht trägt gelaende-core.js aus platz5s Akt 10367 → platz5s ganzer Zug (auch
        // sein eigener zweiter Tausch 10368) fällt vor dem Laden, platz7 bleibt; die Wahl spielt feld-leben.js nie ohne den Kern
        const U = [{ nr: 10367, autor: "platz5", datei: "gelaende-core.js" }, { nr: 10367, autor: "platz5", datei: "stamm/feld-leben.js" }, { nr: 10368, autor: "platz5", datei: "stamm/feld-leben.js" }, { nr: 10369, autor: "platz7", datei: "x.js" }, { nr: null, autor: "laden", datei: "x.js" }]; // prettier-ignore
        const ue = zugUeberdeckt(U, new Map([["gelaende-core.js", { autor: "platz4", nr: 10371 }]]), mutante);
        if ([...ue.keys()].join() !== "10367,10368" || !/platz4/.test(ue.get(10368) || "")) f.push(`der überdeckte Zug: ${JSON.stringify([...ue])}`);
        const G = [{ nr: 10368, autor: "platz5", datei: "stamm/feld-leben.js", blob: "f6", amKopf: "f0" }, { nr: 10369, autor: "platz7", datei: "x.js", blob: "x7", amKopf: "x0" }]; // prettier-ignore
        const wg = geschichteWahl(G, { linie: (d) => (d === "x.js" ? "x0" : "f0"), gefallen: new Set(ue.keys()) });
        if (wg.spielen.map((g) => g.datei).join() !== "x.js") f.push(`die Geschichte spielt den überdeckten Zug halb: ${wg.spielen.map((g) => g.datei).join()}`);
        // (A103) ein Modul, das der Baum der Tür nicht trägt, kommt unter jeder Adresse (die Brücke holt es mit ?v=) aus der Fracht
        const BA = "worlds/tetrapoda/a103-bauer-probe.js";
        kaltFrachtSetzen(fracht, { [BA]: "export const z = 1;\n" }, { autor: "platz7", nr: 1, grund: "Bauer", linie, blob });
        const bb = await hol(`${BA}?v=abcdef01`);
        if (bb.toString("utf8") !== "export const z = 1;\n") f.push(`der Bauer unter neuer Adresse: ${bb.length} Bytes statt seines Texts`);
        // (A103) dieselbe Fracht am Rand einer fremden Seite (ECHT): der Bauer kommt, ein Buch ohne Fracht läuft weiter
        const rb = frachtRand(fracht, linie, `http://localhost:4312/${BA}?v=abcdef01`, mutante);
        if (!rb || rb.toString("utf8") !== "export const z = 1;\n") f.push(`der Rand der ECHT-Seite liefert den Bauer nicht (${rb ? rb.length : 0} Bytes)`);
        if (frachtRand(fracht, linie, "http://localhost:4312/worlds/tetrapoda/anderes.js", mutante)) f.push("der Rand liefert eine Datei ohne Fracht");
        if (!frachtRandMuster(fracht).some((m) => m.urlPattern === `*/${BA}*`)) f.push("das Muster des Rands fehlt dem Bauer");
        fracht.delete(BA);
        kopf["foundry-core.js"] = "a1"; // die Linie landet einen anderen Blob: sie gewinnt, schon an der Adresse
        if (werkBlob(await hol("foundry-core.js")) === blob("foundry-core.js", neu)) f.push("die Linie bewegte foundry-core.js, die Fracht liefert weiter");
    } finally {
        server.close();
    }
    const fiel = kaltFrachtLaden(fracht, { linie });
    if (fiel.length !== 1 || !/die Linie trägt jetzt a1/.test(fiel[0].warum) || fracht.size) f.push(`das Laden nach der Linie: ${JSON.stringify(fiel)}`);
    kaltFrachtSetzen(fracht, { "foundry-core.js": neu }, { autor: "fell2", nr: 2159, grund: "x", linie, blob });
    if (kaltFrachtLaden(fracht, { heilung: true, linie }).length !== 1 || fracht.size) f.push("die Heilung ließ die Fracht stehen");
    // derselbe Blob wie die Linie (der Rücktausch) löst die Fracht, setzt nichts
    kaltFrachtSetzen(fracht, { "foundry-core.js": neu }, { autor: "fell2", nr: 2160, grund: "x", linie, blob });
    kopf["foundry-core.js"] = blob("foundry-core.js", "alt\n");
    const z = kaltFrachtSetzen(fracht, { "foundry-core.js": "alt\n" }, { autor: "fell2", nr: 2161, grund: "zurück", linie, blob });
    if (z.geloest.join() !== "foundry-core.js" || z.gesetzt.length || fracht.size) f.push(`der Rücktausch löst die Fracht nicht: ${JSON.stringify(z)}`);
    // der Beleg: kalt mit Grund und den Blobs der Seite; `lande` nimmt die Datei (heiß als Kern) mit dem Bild danach
    const bn = blob("foundry-core.js", neu);
    const zeile = tauschBeleg({ kalt: "phyto: sein Zustand reist nicht", bauten: [{ datei: "foundry-core.js", blob: bn, fremd: true }], seite: { "foundry-core.js": bn } }, { port: 4496, weltKopf: "k", baum: "AnazhRealm-nerv" }); // prettier-ignore
    if (zeile.art !== "tausch" || zeile.traegt["foundry-core.js"] !== bn || !zeile.kalt || "lebt" in zeile) f.push(`der Beleg: ${JSON.stringify(zeile)}`);
    const J = 1e12;
    const buch = [{ um: J - 2e5, autor: "fell2", ...zeile }, { um: J - 1e5, autor: "fell2", art: "bild", traegt: { "foundry-core.js": bn }, bild: "b.png", abnahme: "b.abnahme.json" }]; // prettier-ignore
    const wand = landeAbnahme([{ d: "foundry-core.js", blob: bn, art: "heiss" }], abnahmeBuchLesen("fell2", J, buch.map((x) => JSON.stringify(x)).join("\n")), J); // prettier-ignore
    if (wand.length) f.push(`lande nimmt den kalten Tausch nicht: ${wand.join(" | ")}`);
    // eine kalte Datei des Stamms (stammKopfUrteil) ist mit kaltem Tausch und Bild danach belegt, ohne beides nie
    const ws = (b) => landeAbnahme([{ d: "foundry-core.js", blob: bn, art: "kalt", grund: "Bauer ohne Faden" }], abnahmeBuchLesen("fell2", J, b.map((x) => JSON.stringify(x)).join("\n")), J); // prettier-ignore
    if (ws(buch).length || !/der kalte Weg/.test(ws([]).join()) || !/kein Bild nach dem kalten Tausch/.test(ws(buch.slice(0, 1)).join())) f.push(`die Wand der kalten Datei: ${ws(buch).join(" | ")} / ${ws([]).join()} / ${ws(buch.slice(0, 1)).join()}`); // prettier-ignore
    // der kalte Weg vorab (Akt 2169): ein Kern mit Top-Level-Bindungen versucht den heißen Weg nie; ein Buch des Stamms und ein Kern ohne sie schon
    const MV = [{ id: "phyto", scripts: ["phyto-wald.js", "foundry-core.js"] }];
    if (!/^foundry-core\.js: 1 Top-Level-Bindungen/.test(kaltVorab({ "foundry-core.js": neu, "phyto-wald.js": "var __p = 1;\n" }, MV) || "")) f.push(`der kalte Weg vorab nennt foundry-core.js nicht: ${kaltVorab({ "foundry-core.js": neu }, MV)}`); // prettier-ignore
    if (kaltVorab({ "stamm/x.js": "const A = 1;\nclass B {}\n", "phyto-wald.js": "var __p = 1;\n" }, MV) !== null) f.push("ein Buch des Stamms oder ein Kern ohne Bindungen geht vorab kalt");
    // `--zurueck` je Datei: phyto-wald.js nimmt foundry-core.js von fell2 nie mit; der Kern beim Namen nur die eigenen Dateien
    const Z = { id: "phyto", scripts: ["phyto-wald.js", "foundry-core.js", "phyto-core.js"] };
    const T = [{ datei: "foundry-core.js", autor: "fell2", blob: "f2" }, { datei: "phyto-wald.js", autor: "fell1", blob: "w1" }];
    const r1 = zurueckDateien({ wort: "phyto-wald.js", zeile: Z, tausch: T, autor: "fell1", mutante });
    if (JSON.stringify(r1.dateien) !== '["phyto-wald.js"]') f.push(`zurück phyto-wald.js nimmt mit: ${JSON.stringify(r1)}`);
    const r2 = zurueckDateien({ wort: "phyto", zeile: Z, tausch: T, autor: "fell1", mutante });
    if (JSON.stringify(r2.dateien) !== '["phyto-wald.js"]') f.push(`zurück phyto (fell1) nimmt fremde Dateien mit: ${JSON.stringify(r2)}`);
    if (!zurueckDateien({ wort: "phyto", zeile: Z, tausch: T, autor: "werk29", mutante }).fehler) f.push("zurück eines Kerns ohne eigenen Tausch nahm etwas zurück");
    // (A134) `--zurueck` erreicht den Baum der Tür: die schmutzige phyto-wald.js geht auf HEAD, ihr WIP liegt als Flicken; die saubere bleibt
    const ruf = [], lage = {};
    const git = (...a) => (ruf.push(a.join(" ")), a[0] === "status" ? { status: 0, stdout: " M worlds/phyto/phyto-wald.js\n" } : a[0] === "diff" ? { status: 0, stdout: "@@ wip @@\n" } : { status: 0, stdout: "" }); // prettier-ignore
    const zb = zurueckImBaum(["worlds/phyto/phyto-wald.js", "worlds/phyto/phyto-core.js"], { git, ablegen: (n, t) => ((lage[n] = t), `wip/${n}`), autor: "platz7", jetzt: J, mutante }); // prettier-ignore
    if (zb.zurueck.map((x) => x.datei).join() !== "worlds/phyto/phyto-wald.js" || !ruf.includes("checkout HEAD -- worlds/phyto/phyto-wald.js") || ruf.some((r) => /checkout.*phyto-core/.test(r)) || Object.values(lage).join() !== "@@ wip @@\n") f.push(`zurück erreicht den Baum der Tür nicht: ${JSON.stringify({ zb, ruf, lage })}`); // prettier-ignore
    return f;
}
// ═══ EIN TAUSCH IST EIN ZUG (platz1, A63; die Nacht am 12.12.: werkzeug2 hielt an der OMEN :4851 den Zug B21 aus gelaende-core.js,
// voxel-worker.js und stamm/gelaende-fern.js, werkzeug1 tauschte nur gelaende-core.js darüber — die zwei anderen blieben, `_stromSprung`
// rief einen Kern ohne `netzLassen`: 3 300 Würfe, ein Neu-Laden) ═══ Bis hier kannte die Sperre (`halterSperre`) die DATEI, nie den Zug:
// `--auf` oder ein toter Halter gab genau die eine getroffene Datei frei. Jetzt sind alle lebenden fremden Dateien EINES Akts EINES Autors
// (`nr` in `tauschSeitLaden`) eine Einheit: trifft ein Griff eine davon, fällt er beim lebenden Halter mit Halter, Akt und ALLEN Dateien des
// Zugs; ist der Halter übernommen (`auf`) oder beendet (`tot`), fällt der GANZE Zug — der Rest, den der Griff nicht trägt, geht im selben
// Akt zur Linie (`rest`), oder, wo der Akt keinen Text tragen kann (`kannFallen` falsch: Probe, Linie eines Kerns), verweigert beim Namen.
// Der eigene zweite Tausch und die Folge gehen durch. Band: Gray 1981 / Gray & Reuter 1993 (die Transaktion ist atomar — alle Schritte
// oder keiner; 0 halbe Zustände nach dem Commit), Eswaran et al. 1976 (zwei Phasen: die Sperre gilt für die Einheit, nie für ihr Stück).
// `lebend` (fremdLebt + Tür-Wege) · `griff` (halterGriff) · `autor` der Rufer · `auf` übernommene · `tot` beendete Halter →
// { verweigert: [Zug], faellt: [Zug] }, Zug = { autor, nr, baum, seitS, dateien, getroffen, rest }. Mutante „eine Datei“: der Zug ist die Datei
function zugSperre(lebend, griff, autor, auf = [], tot = [], kannFallen = true, mutante = null) {
    const L = lebend || [];
    const klein = (x) => String(x || "").toLowerCase();
    // tot heißt: sein Ende kam NACH seinem letzten Akt an dieser Tür (`vorS` ≤ jüngstes `seitS`) — wer geweckt wieder tauschte, lebt
    // (Koordinator 12.12.: werkzeug2 endete 05:32 am Ruf-Budget, tauschte ab 05:42 wieder an :4851); ein Name ohne Zeit ist ein Urteil
    const juengst = (a) => Math.min(...L.filter((x) => klein(x.autor) === klein(a)).map((x) => Number(x.seitS) || 0));
    const beendet = (tot || []).filter((t) => typeof t === "string" || Number(t.vorS) <= juengst(t.autor)).map((t) => (typeof t === "string" ? t : t.autor)); // prettier-ignore
    const frei = new Set([...(auf || []), ...beendet].map(klein));
    const getroffen = halterSperre(L, griff, autor, []);
    const zuege = new Map();
    // (platz3, A63 Lauf 2; :4851 14.12., Akt 9053 → 9060) der Zug ist ALLES, was ein Autor lebend an der Tür hält, nie nur ein Akt: sein
    // eigener zweiter Tausch (der durchgeht) verteilt den Zug auf zwei Akte — `--auf` nahm Akt 9053 (siedlung-zug.js) ganz und ließ seine
    // kreatur-gehege.js aus Akt 9060 stehen, die Welt stand halb. Die Sperre hält bis zur Landung (Gray & Reuter 1993, strenges 2PL:
    // jede Sperre der Transaktion bis zum Commit). Mutante „je Akt“: der Zug ist ein Akt
    for (const h of getroffen) {
        const k = `${klein(h.autor)}#${mutante === "eine Datei" || h.nr == null || h.tuer ? `datei:${h.datei}` : mutante === "je Akt" ? h.nr : "lebend"}`; // prettier-ignore
        if (!zuege.has(k)) {
            const glieder = mutante === "eine Datei" || h.nr == null || h.tuer ? [h] : L.filter((x) => !x.tuer && x.nr != null && klein(x.autor) === klein(h.autor) && (mutante !== "je Akt" || x.nr === h.nr)); // prettier-ignore
            const akte = [...new Set(glieder.map((x) => x.nr))].sort((a, b) => a - b);
            zuege.set(k, { autor: h.autor, nr: h.nr, akte, baum: h.baum || null, seitS: Math.max(...glieder.map((x) => Number(x.seitS) || 0)), dateien: glieder.map((x) => x.datei), getroffen: [] }); // prettier-ignore
        }
        zuege.get(k).getroffen.push(h.datei);
    }
    const imGriff = new Set((griff || []).map((g) => g.datei));
    const verweigert = [];
    const faellt = [];
    for (const z of zuege.values()) {
        z.rest = z.dateien.filter((d) => !imGriff.has(d));
        if (!frei.has(klein(z.autor))) verweigert.push(z);
        else if (z.rest.length && !kannFallen) verweigert.push({ ...z, ganz: true });
        else faellt.push(z);
    }
    return { verweigert, faellt };
}
const zugSperreAkt = (z) => (z.nr == null ? "ein Tür-Weg" : z.akte && z.akte.length > 1 ? `Akte ${z.akte.join(" + ")}` : `Akt ${z.nr}`);
// die Absage (rein): Halter, Akt, alle Dateien seines Zugs, der Griff an ihn — ein ganzer Zug, der hier nicht fallen kann, sagt warum
const zugSperreZeile = (V, port) =>
    `HALTER: ${V.map((z) => `${z.autor}${z.baum ? ` (Baum ${z.baum})` : ""} hält an :${port} seit ${z.seitS >= 120 ? `${Math.round(z.seitS / 60)} min` : `${z.seitS} s`} den Zug ${zugSperreAkt(z)} aus ${z.dateien.join(", ")} — dein Griff träfe ${z.getroffen.join(", ")}${z.rest.length ? ` und ließe ${z.rest.join(", ")} halb stehen` : ""}${z.ganz ? `; sein ganzer Zug fällt nur in einem Tausch mit Text (\`tausch ${z.dateien.join(" ")} --zurueck --auf ${z.autor}\`)` : ""}`).join(" · ")} — die Tür tauschte nichts; frag ihn: \`wort --an ${[...new Set(V.map((z) => z.autor))].join(",")} "…"\`, oder übernimm den ganzen Zug: \`--auf ${[...new Set(V.map((z) => z.autor))].join(",")}\``; // prettier-ignore
// die Zeile der Antwort, wenn ein Zug fiel (rein): wessen, welcher Akt, welche Dateien gingen mit zur Linie
// DIE ABSAGE DER TÜR BEIM RUFER (platz3, A63 Lauf 2; :4851 14.12. 14:2x, Akt 9053): verweigerte die Tür den Griff am lebenden Zug, druckte der
// Rufer die ganze Antwort (117 Zeilen JSON, 6 379 Zeichen) und endete „ohne Grund-Zeile“ — die Sperre stand nur im Feld `fehler`. Jetzt (rein):
// der verweigerte Griff ist EINE Zeile (Halter, Akt, Dateien, Griff); ein anderer Fehler behält die Antwort und endet mit seinem Grund
const tuerAbsage = (o) => ({ json: !(o && o.verweigert), grund: o && o.fehler ? `${o.verweigert ? "tausch verweigert: " : "tausch bricht: "}${String(o.fehler)}` : null }); // prettier-ignore
const zugFaelltZeile = (F, port) => `ZUG FÄLLT GANZ an :${port}: ${F.map((z) => `${zugSperreAkt(z)} von ${z.autor} (${z.dateien.join(", ")})${z.rest.length ? ` — ${z.rest.join(", ")} zur Linie im selben Akt` : ""}`).join(" · ")}`; // prettier-ignore
// ═══ DER GRIFF WARTET HINTER DEM HALTER (platz8, A134; Koordinator 14.12. 22:02: an der OMEN :4851 endeten heute vier Läufe an „HALTER“
// oder „FREMD LEBT“ — platz4 13 min an stamm/vegetation-wiese.js, die platz7 mit Akt 9660 hielt; der Macher gab nach zwei Absagen auf und
// ließ gebautes Werk ungelandet) ═══ Bis hier sagte die Sperre am lebenden Zug NEIN. Jetzt (rein) WARTET der Griff in der Reihe der Tür
// hinter dem Halter mit dessen Grund und fährt, sobald der Halter zurücktauscht, landet oder endet (dieselbe `zugSperre`, nie ein zweiter
// Weg an ihr vorbei). Band: Gray & Reuter 1993 (strenges 2PL: wer eine gehaltene Sperre will, reiht sich hinter den Halter, bis dieser
// committet oder abbricht; die Verklemmung im Warte-Graphen fällt am jüngsten Wartenden), Eswaran et al. 1976. Nur ein lebender, nicht
// ganzer Zug lässt warten — ein ganzer Zug, der im Akt nicht fallen kann, bleibt die Absage beim Namen. Mutante „absage“: nie warten
function zugWartet(Z, mutante = null) {
    const alle = (Z && Z.verweigert) || [];
    const V = alle.filter((z) => !z.ganz);
    if (mutante === "absage" || !V.length || V.length !== alle.length) return null;
    return { grund: V.map((z) => `${z.autor} hält ${z.getroffen.join(", ")} (${zugSperreAkt(z)})`).join(" · "), auf: [...new Set(V.map((z) => z.autor))] }; // prettier-ignore
}
// die Verklemmung (rein; Gray & Reuter 1993, Warte-Graph): [{ autor, ankunft, auf }] → der JÜNGSTE Wartende, dessen Halter (transitiv)
// auf ihn selbst wartet — er tritt ein und hört die Absage beim Namen; ohne Kreis null
function sperrKreis(warten) {
    const klein = (x) => String(x || "").toLowerCase();
    const kante = new Map();
    for (const w of warten || []) kante.set(klein(w.autor), [...(kante.get(klein(w.autor)) || []), ...(w.auf || []).map(klein)]);
    const erreicht = (von, ziel, sah = new Set()) => von === ziel || (!sah.has(von) && (sah.add(von), (kante.get(von) || []).some((n) => erreicht(n, ziel, sah)))); // prettier-ignore
    const kreis = (warten || []).filter((w) => (w.auf || []).some((h) => erreicht(klein(h), klein(w.autor))));
    return kreis.length ? kreis.reduce((a, b) => (b.ankunft > a.ankunft ? b : a)) : null;
}
// ═══ DER ZUG IST EIN GANZES (platz8, A134; Koordinator 15.12. 00:13: „ein Kern, zwei Macher an einer Tür“ fiel zum vierten und fünften
// Mal — Akt 9912 an der :4851: platz6 tauschte gelaende-core.js, während stoff-material.js von platz4 lebte, dessen gelaende-core sein
// eigener Rückzug zur Linie gestellt hatte; „GK.moosPolsterDichteO is not a function“, 2430 Würfe, TREPPE 1) ═══ `fremdLebt` sah nur die
// Dateien, deren Blob NICHT die Linie ist: die Datei, die ein lebender Zug zur Linie zurückgab, fiel aus seiner Sperre, und ein fremder
// Tausch riss den Zug, der von ihr lebt. Jetzt (rein) trägt der lebende Zug jede Datei, die sein Autor seit dem Laden schrieb und seither
// kein anderer (`mit`), bis er landet oder ganz zurücktauscht. Band: Gray & Reuter 1993 (strenges 2PL: auch die Lesesperren der
// Transaktion halten bis zum Commit — 0 zerrissene Transaktionen). `liste` (tauschSeitLaden) · `lebend` (lebendeHalter) → lebend +
// [{ datei, autor, blob, seitS, nr, mit: true }]. Mutante „eine Datei“: der Zug ist nur, was fremd lebt
function zugGlieder(liste, lebend, jetzt = Date.now(), mutante = null) {
    const L = lebend || [];
    if (mutante === "eine Datei") return L;
    const klein = (x) => String(x || "").toLowerCase();
    const halter = new Map(L.filter((x) => !x.tuer && x.nr != null).map((x) => [klein(x.autor), x]));
    const hat = new Set(L.map((x) => x.datei));
    const letzt = new Map();
    for (const t of liste || []) if (t && t.datei && !t.methode) letzt.set(t.datei, t);
    const mit = [];
    for (const [d, t] of letzt) {
        const h = halter.get(klein(t.autor));
        if (h && !hat.has(d)) mit.push({ datei: d, autor: h.autor, baum: h.baum || null, blob: String(t.blob || "").slice(0, 10), seitS: Math.round((jetzt - t.seit) / 1000), nr: t.nr == null ? h.nr : t.nr, mit: true }); // prettier-ignore
    }
    return [...L, ...mit];
}
// DER RISS AM BILD (rein): die Dateien, die `autor` fremd tauschte und deren letzten Eintrag seither ein anderer mit anderem Blob schrieb —
// das Bild des Rufers zeigt dann nicht sein Werk; gelandet (sein Blob ist die Linie) reißt nichts → [{ datei, blob, jetzt, von }].
// (A239, Koordinator 18.12. 04:07) Wer die Datei auf die LINIE zurückschrieb (die Treppe nach ihrem Rückzug), schrieb nichts Fremdes:
// die Welt trägt dort die Linie, das sagt `fremdLebt` — kein Riss (bis hier „2e922b81 von treppe“ bei jedem Zug, obwohl das die Linie war).
// Blobe vergleichen nach Präfix (die Liste trägt 10 Zeichen, git 40). Mutante „Linie reißt“: der Rückschrieb auf die Linie zählt
function zugGerissen(liste, autor, linie = () => null, mutante = null) {
    const klein = (x) => String(x || "").toLowerCase();
    const gleich = (a, b) => !!a && !!b && (String(a).startsWith(String(b)) || String(b).startsWith(String(a)));
    const aufLinie = (d, b) => mutante !== "Linie reißt" && gleich(linie(d), b);
    const eigen = new Map();
    const letzt = new Map();
    for (const t of liste || []) {
        if (!t || !t.datei || t.methode) continue;
        letzt.set(t.datei, t);
        if (klein(t.autor) === klein(autor)) eigen.set(t.datei, t);
    }
    return [...eigen]
        .filter(([d, e]) => e.fremd && e.blob && klein(letzt.get(d).autor) !== klein(autor) && !gleich(letzt.get(d).blob, e.blob) && !gleich(linie(d), e.blob) && !aufLinie(d, letzt.get(d).blob)) // prettier-ignore
        .map(([d, e]) => ({ datei: d, blob: String(e.blob).slice(0, 8), jetzt: String(letzt.get(d).blob || "—").slice(0, 8), von: letzt.get(d).autor }));
}
// (A134, Koordinator 15.12. 00:29) DIE FRACHT KOMMT BYTE-GLEICH AN (Felswand C14 und Vulkan C8 hielten an `lande` „getauscht als
// 741da1db, dein Kopf trägt 1650b6d5“, obwohl keiner etwas änderte: der Leser des Körpers an der Tür hängte jedes Stück als Text an
// (`d += c`), ein Zeichen an der Stückgrenze zerfiel zu U+FFFD — 741da1db ist gelaende-core.js mit Byte 965105 zerschnitten). Band:
// RFC 3629 (Yergeau 2003) — ein Zeichen sind 1–4 Bytes, ein Schnitt in seiner Mitte ist kein UTF-8; der StringDecoder hält den Rest bis
// zum nächsten Stück. `koerperText` ist der EINE Leser des Körpers der Tür; Mutante „Stück-Text“: der alte Leser
function koerperText(stuecke, mutante = null) {
    let d = "";
    if (mutante === "Stück-Text") {
        for (const c of stuecke) d += c;
        return d;
    }
    const sd = new (require("string_decoder").StringDecoder)("utf8");
    for (const c of stuecke) d += typeof c === "string" ? c : sd.write(c);
    return d + sd.end();
}
// der Blob eines Texts (git hash-object ohne Filter: sha1 über `blob <n>\0` + UTF-8) — der Rufer schickt ihn mit (`blobe`), die Tür
// rechnet ihn über das, was ankam; NERV frachtBricht (O(Texte), still bis zum Bruch): weicht einer ab, fällt der Tausch SOFORT rot mit
// beiden Blobs, nie Minuten später an `lande`. Mutante „Fracht blind“: die Tür prüft nicht
const frachtBlob = (t) => { const b = Buffer.from(String(t), "utf8"); return require("crypto").createHash("sha1").update(`blob ${b.length}\0`).update(b).digest("hex"); }; // prettier-ignore
const frachtBlobe = (texte) => Object.fromEntries(Object.entries(texte || {}).filter(([, t]) => typeof t === "string").map(([d, t]) => [d, frachtBlob(t)])); // prettier-ignore
function frachtBricht(texte, blobe, mutante = null) {
    if (!blobe || typeof blobe !== "object" || mutante === "Fracht blind") return [];
    const T = texte || {};
    return Object.entries(blobe)
        .map(([d, g]) => ({ datei: d, gesendet: String(g).slice(0, 8), kam: typeof T[d] === "string" ? frachtBlob(T[d]).slice(0, 8) : "fehlt" }))
        .filter((x) => !String(blobe[x.datei]).startsWith(x.kam));
}
const frachtBrichtZeile = (L, port) => `FRACHT BRACH an :${port}: ${L.map((x) => `${x.datei} gesendet ${x.gesendet}, kam ${x.kam}`).join(" · ")} — der Körper kam nicht byte-gleich an, nichts getauscht (Täter: der Leser des Körpers, scripts/lib/werkbank-tausch-aus.cjs koerperText)`; // prettier-ignore
// (A134, Koordinator 15.12. 00:21) DER RÜCKZUG IST DER GANZE ZUG (heute zweimal halb: platz4 nahm `gelaende-core.js --zurueck`, sein
// stoff-material.js las weiter `GK.moosPolsterDichteO` und riss Akt 9912; platz5 sah nur das Blatt der Tür, seine Dateien blieben): wer
// eine Datei seines Zugs zurücknimmt, nimmt jede Datei zurück, deren letzter Tausch an der Tür SEIN fremder Blob ist — wie `zugGlieder`
// den Zug hält, gibt `rueckZug` ihn zurück. Band: strikte Zwei-Phasen-Sperre (Gray & Reuter 1993) — eine Transaktion gibt ihre Sperren
// nur ganz frei. `dateien` die genannten · → { dateien, mit }; Mutante „Rückzug je Datei“: nur die genannte (der Stand bis hier)
function rueckZug(dateien, tausch, autor, mutante = null) {
    const gegeben = [...(dateien || [])];
    if (mutante === "Rückzug je Datei") return { dateien: gegeben, mit: [] };
    const letzt = new Map();
    for (const t of tausch || []) if (t && t.datei && !t.methode) letzt.set(t.datei, t);
    const mit = [...letzt.values()].filter((t) => t.autor === autor && t.fremd && t.blob && !gegeben.includes(t.datei)).map((t) => t.datei); // prettier-ignore
    return { dateien: [...gegeben, ...mit], mit };
}
// DER AUSGANG EINES GEFALLENEN RÜCKZUGS (rein; die Tür fragt ihn, wenn ein heißer Rückgriff wirft — ein Seiten-Gedächtnis, ein Wurf im Bau):
// „kalt“, wo die Seite die Fracht trägt (die Welt lädt EINMAL mit der Linie des GANZEN Zugs); sonst „vor“ — derselbe Akt tauscht das schon
// Zurückgenommene wieder auf den Stand davor, der Zug steht GANZ und die Antwort nennt ihn rot. Mutante „Rückzug kalt“: immer kalt (bis hier kehrte
// `kaltTauschen` an einer --echt-Tür leer zurück, das heiß Zurückgenommene blieb an der Linie, der Rest fremd — halb)
const rueckFaellt = ({ kaltGeht = true } = {}, mutante = null) => (mutante === "Rückzug kalt" || kaltGeht ? "kalt" : "vor");
// WAS NACH DEM RÜCKZUG LIEGT (rein): je Datei des Zugs, deren letzter Eintrag an der Tür noch der fremde Blob des Autors ist
function rueckLiegt(tausch, autor, dateien) {
    const letzt = new Map();
    for (const t of tausch || []) if (t && t.datei && !t.methode) letzt.set(t.datei, t);
    return [...new Set(dateien || [])].filter((d) => { const t = letzt.get(d); return t && t.autor === autor && t.fremd && t.blob; }).map((d) => ({ datei: d, blob: String(letzt.get(d).blob).slice(0, 8) })); // prettier-ignore
}
const rueckLiegtZeile = (L, port, grund) => `RÜCKZUG LIEGT an :${port}: ${L.map((x) => `${x.datei} ${x.blob}`).join(" · ")} — der Zug steht ganz auf deinem Stand, nicht auf der Linie: ${String(grund || "").slice(0, 240)}`; // prettier-ignore
const zugGerissenZeile = (G, port) => `GERISSEN an :${port}: ${G.map((g) => `${g.datei} trägt nicht deinen Blob ${g.blob}, sondern ${g.jetzt} von ${g.von}`).join(" · ")} — dein Zug steht halb, dieses Bild zeigt nicht dein Werk; tausch ihn ganz neu oder frag ${[...new Set(G.map((g) => g.von))].join(", ")}`; // prettier-ignore
function tauschAusSelbsttest(mutante = null) {
    const f = [];
    const M = [{ id: "fachwerk", scripts: ["fachwerk-core.js"] }, { id: "gelaende", scripts: ["gelaende-core.js", "gelaende-fern.js"] }];
    const A = tauschArgs({ "fachwerk-core.js": "a", "stamm/x.js": "b", "gelaende-fern.js": "c", "gelaende-core.js": "d", "cores.manifest.json": "[]" }, M); // prettier-ignore
    if (JSON.stringify(A.map((x) => x.kern || x.datei)) !== '["fachwerk","stamm/x.js","gelaende"]' || A[2].dateien.length !== 3) f.push(`die Griffe der Texte: ${JSON.stringify(A)}`); // prettier-ignore
    // der Lauf eines Tags: laden → huelle tauscht fachwerk aus seinem Baum → eine fremde Probe tauscht stamm/x.js → huelle zurück
    const J = 1e9;
    const L = [{ nr: null, autor: "laden", datei: "stamm/y.js", seit: J - 9e5, blob: "y0" }, { nr: 7, autor: "huelle1", datei: "fachwerk-core.js", seit: J - 18e4, blob: "f1abcdef99", fremd: { baum: "d-huelle" } }]; // prettier-ignore
    const a = fremdLebt(L, J, mutante);
    if (a.length !== 1 || a[0].datei !== "fachwerk-core.js" || a[0].baum !== "d-huelle" || a[0].seitS !== 180) f.push(`der lebende fremde Blob: ${JSON.stringify(a)}`); // prettier-ignore
    if (!/^FREMD LEBT an :4851: fachwerk-core\.js f1abcdef von huelle1 \(Baum d-huelle\) seit 3 min/.test(fremdZeile(a, 4851))) f.push(`die Zeile: ${fremdZeile(a, 4851)}`); // prettier-ignore
    // der Blob landet (c165e3456c): die Linie trägt ihn, die Folge tauscht nicht — er ist nicht mehr fremd; ein anderer Blob am Kopf lässt ihn fremd
    if (fremdLebt(L, J, mutante, (d) => (d === "fachwerk-core.js" ? "f1abcdef99" : null)).length) f.push("ein gelandeter Blob bleibt fremd");
    if (fremdLebt(L, J, mutante, () => "anders").length !== 1) f.push("ein Blob, der nicht gelandet ist, fiel aus der Liste");
    L.push({ nr: 8, autor: "fernost1", datei: "stamm/x.js", seit: J - 6e4, blob: "x1", fremd: { baum: "d-fernost" } });
    if (fremdLebt(L, J, mutante).length !== 2) f.push("zwei Macher, zwei fremde Blobs: einer fiel");
    // (A134, Akt 10237) das Bild von huelle1, während fernost1 stamm/x.js hält: rot beim Namen; das eigene Halten und die Folge nie
    const U = WERKBANK_NAMEN.bildUnterFremd(fremdLebt(L, J), "huelle1", mutante);
    if (U.length !== 1 || U[0].autor !== "fernost1" || !/^ROT: BILD WÄHREND TAUSCH VON fernost1 an :4496 \(stamm\/x\.js x1\)/.test(WERKBANK_NAMEN.bildUnterFremdZeile(U, 4496))) f.push(`das Bild unter fremdem Tausch: ${JSON.stringify(U)}`); // prettier-ignore
    if (WERKBANK_NAMEN.bildUnterFremd([{ autor: "Huelle1", datei: "a" }, { autor: "folge", datei: "b" }], "huelle1", mutante).length) f.push("das eigene Halten oder die Folge macht das Bild rot"); // prettier-ignore
    // (A134, Akt 7622) Kern alt, Stamm neu: der Kern warf NACH dem Namensraum (`genommen`) — er geht mit zurück; ein Wurf davor nicht
    const wurf = { fehler: "Cannot read properties of undefined (reading 'zelle')", genommen: ["gelaende-core.js"] };
    if (!WERKBANK_NAMEN.tauschNahm(wurf, mutante)) f.push("Kern alt, Stamm neu: der Kern warf nach dem Namensraum und fällt aus dem Rücktausch — die Welt steht halb"); // prettier-ignore
    if (WERKBANK_NAMEN.tauschNahm({ fehler: "Pflicht-Schlüssel fehlen" }, mutante) || WERKBANK_NAMEN.tauschNahm({ ok: {} }, mutante)) f.push("ein Wurf vor dem Namensraum geht in den Rücktausch"); // prettier-ignore
    // der Zeuge danach: die Seite trägt gelaende-core mit 9 statt 12 Zeichen — rot beim Namen; derselbe Stand und ein nie getauschtes Buch still
    const halb = WERKBANK_NAMEN.rueckHalb({ "gelaende-core.js": 12, "gelaende-fern.js": 5 }, { "gelaende-core.js": 9, "gelaende-fern.js": null }, mutante); // prettier-ignore
    if (halb.join() !== "gelaende-core.js" || !/^NERV HALBER ZUG: .*gelaende-core\.js .*Linie 2d9370d7/.test(WERKBANK_NAMEN.rueckHalbZeile(halb, "2d9370d70a"))) f.push(`der Zeuge des halben Zugs: ${JSON.stringify(halb)}`); // prettier-ignore
    if (WERKBANK_NAMEN.rueckHalb({ "gelaende-core.js": 12 }, { "gelaende-core.js": 12 }, mutante).length) f.push("der Zeuge feuert am ganzen Zug");
    if (JSON.stringify(traegtVon(L, "huelle1")) !== '{"fachwerk-core.js":"f1abcdef99"}') f.push(`der Beleg des Bilds: ${JSON.stringify(traegtVon(L, "huelle1"))}`); // prettier-ignore
    // der Rücktausch (der Kopf der Welt, ohne `fremd`) beendet ihn — und nimmt ihn aus dem Beleg des Bilds
    L.push({ nr: 9, autor: "huelle1", datei: "fachwerk-core.js", seit: J - 1e4, blob: "kopf0" });
    const b = fremdLebt(L, J, mutante);
    if (b.length !== 1 || b[0].autor !== "fernost1") f.push(`nach dem Rücktausch lebt noch: ${JSON.stringify(b)}`);
    if (traegtVon(L, "huelle1")["fachwerk-core.js"] !== "kopf0") f.push("der Beleg nach dem Rücktausch trägt den alten Blob");
    // die Folge tauscht die Linie über eine fremde Datei: der fremde Blob endet, der Beleg gehört nicht mehr dem Macher
    L.push({ nr: 10, autor: "folge", datei: "stamm/x.js", seit: J, blob: "x2" });
    if (fremdLebt(L, J, mutante).length || traegtVon(L, "fernost1")["stamm/x.js"]) f.push(`nach der Folge lebt noch ein fremder Blob: ${JSON.stringify(fremdLebt(L, J, mutante))}`); // prettier-ignore
    if (fremdLebt([], J, mutante).length) f.push("nach dem Laden lebt ein fremder Blob");
    // DER EINE LEBENDE HALTER (schloss1, der Fall 14:08): schnee3 hält stamm/stoff-material.js 55213231 an der 4496 — patina2 tauscht dieselbe
    // Datei mit einem anderen Blob: verweigert beim Namen; mit `--auf schnee3` geht er; derselbe Blob, der eigene, die Folge, der eigene
    // Rücktausch und eine andere Datei überschreiben nichts; der Tür-Weg ebenso, sein fremdes `--zurueck` auch
    const HM = mutante;
    const HL = [{ datei: "stamm/stoff-material.js", autor: "schnee3", baum: "AnazhRealm-diaet", blob: "55213231ab", seitS: 840 }, { datei: "scripts/lib/tuer-wege.cjs", autor: "reise1", blob: "0a1b2c3d4e", seitS: 60, tuer: true }]; // prettier-ignore
    const hb = (d) => HL.some((x) => x.datei === d);
    const G = (b, weg = "/tausch") => halterGriff(weg, b, [{ id: "stoff", scripts: ["stamm/stoff-material.js", "stoff-core.js"] }], hb, (d, t) => (t === "gleich" ? "55213231ab99" : "ffff0000aa"), HM); // prettier-ignore
    const hz = halterSperre(HL, G({ datei: "stamm/stoff-material.js", texte: { "stamm/stoff-material.js": "anders" } }), "patina2", [], HM);
    if (hz.length !== 1 || hz[0].autor !== "schnee3" || !/^HALTER: stamm\/stoff-material\.js 55213231 lebt an :4496 von schnee3 \(Baum AnazhRealm-diaet\) seit 14 min — .*`--auf schnee3`/.test(halterSperreZeile(hz, 4496))) f.push(`der fremde lebende Blob fällt nicht beim Namen: ${JSON.stringify(hz)} · ${hz.length ? halterSperreZeile(hz, 4496) : ""}`); // prettier-ignore
    const frei = [
        ["--auf schnee3", halterSperre(HL, G({ texte: { "stamm/stoff-material.js": "anders" } }), "patina2", ["schnee3"], HM)],
        ["derselbe Blob", halterSperre(HL, G({ texte: { "stamm/stoff-material.js": "gleich" } }), "patina2", [], HM)],
        ["der eigene", halterSperre(HL, G({ texte: { "stamm/stoff-material.js": "anders" } }), "schnee3", [], HM)],
        ["die Folge", halterSperre(HL, G({ kern: "stoff" }), "folge", [], HM)],
        ["der eigene Rücktausch", halterSperre(HL, G({ datei: "stamm/stoff-material.js", zurueck: true }), "schnee3", [], HM)],
        ["der Rücktausch des toten Halters mit --auf", halterSperre(HL, G({ datei: "stamm/stoff-material.js", zurueck: true }), "verwaist", ["schnee3"], HM)],
        ["der Rücktausch eines Kerns", halterSperre(HL, G({ kern: "stoff", zurueck: true }), "patina2", [], HM)],
        ["eine andere Datei", halterSperre(HL, G({ texte: { "stamm/anders.js": "x" } }), "patina2", [], HM)],
    ].filter(([, x]) => x.length);
    if (frei.length) f.push(`die Sperre hält, wo nichts überschrieben wird: ${frei.map(([n]) => n).join(", ")}`);
    const zu = [
        ["die Linie eines Kerns", G({ kern: "stoff" })],
        ["eine Probe", G({ texte: { "stamm/stoff-material.js": "anders" } }, "/probe")],
        ["der Tür-Weg", G({ tuer: { "scripts/lib/tuer-wege.cjs": "neu" } })],
        ["das fremde --zurueck eines Tür-Wegs", G({ tuer: { "scripts/lib/tuer-wege.cjs": null }, zurueck: true })],
        // die Hand am 9.12.: `tausch … --zurueck` beim Namen nahm platz3s lebende Datei mit (`halterGriff` gab dem Rücktausch keinen Griff)
        ["das fremde --zurueck einer Datei beim Namen", G({ datei: "stamm/anders.js", mit: ["stamm\\stoff-material.js"], zurueck: true })],
    ].filter(([, g]) => halterSperre(HL, g, "patina2", [], HM).length !== 1);
    if (zu.length) f.push(`die Sperre lässt überschreiben: ${zu.map(([n]) => n).join(", ")}`);
    // EIN TAUSCH IST EIN ZUG (A63, die Nacht an der :4851): werkzeug2 hält B21 aus drei Dateien in Akt 5031, werkzeug1 tauscht nur gelaende-core.js
    const ZL = ["gelaende-core.js", "voxel-worker.js", "stamm/gelaende-fern.js"].map((d) => ({ datei: d, autor: "werkzeug2", baum: "AnazhRealm-blitz", blob: "b21b21b21b", seitS: 1500, nr: 5031 })); // prettier-ignore
    ZL.push({ datei: "stamm/anders.js", autor: "werkzeug2", baum: "AnazhRealm-blitz", blob: "c0c0c0c0c0", seitS: 300, nr: 5040 });
    const ZG = [{ datei: "gelaende-core.js", blob: "5037503750" }];
    const zl = zugSperre(ZL, ZG, "werkzeug1", [], [], true, HM);
    const zlz = zl.verweigert.length ? zugSperreZeile(zl.verweigert, 4851) : "";
    if (zl.verweigert.length !== 1 || zl.faellt.length || !/^HALTER: werkzeug2 \(Baum AnazhRealm-blitz\) hält an :4851 seit 25 min den Zug Akte 5031 \+ 5040 aus gelaende-core\.js, voxel-worker\.js, stamm\/gelaende-fern\.js, stamm\/anders\.js — dein Griff träfe gelaende-core\.js und ließe voxel-worker\.js, stamm\/gelaende-fern\.js, stamm\/anders\.js halb stehen — .*`wort --an werkzeug2/.test(zlz)) f.push(`der lebende Zug fällt nicht als Zug beim Namen: ${JSON.stringify(zl)} · ${zlz}`); // prettier-ignore
    // beim Rufer ist die Verweigerung EINE Grund-Zeile ohne JSON (Akt 9053 an :4851: 117 Zeilen, „ohne Grund-Zeile“); ein anderer Fehler behält die Antwort
    const ta = tuerAbsage({ fehler: zlz, halter: [], zuege: zl.verweigert, verweigert: true });
    if (ta.json || !/^tausch verweigert: HALTER: werkzeug2 .* Akte 5031 \+ 5040 aus gelaende-core\.js, voxel-worker\.js, stamm\/gelaende-fern\.js, stamm\/anders\.js .*`wort --an werkzeug2/.test(ta.grund || "") || /\n/.test(ta.grund)) f.push(`die Verweigerung steht beim Rufer nicht als EINE Grund-Zeile: ${JSON.stringify(ta).slice(0, 200)}`); // prettier-ignore
    if (!tuerAbsage({ fehler: "kernTausch warf" }).json || tuerAbsage({ alt: ["x"] }).grund !== null) f.push("ein Fehler ohne Verweigerung verlor seine Antwort");
    // (Koordinator 12.12.) das Ende mit Zeit: endete er NACH seinem letzten Akt (vor 200 s, getauscht vor 300 s), ist er tot; endete er
    // davor (vor 900 s) und tauschte geweckt wieder, lebt er — sein Zug fällt keinem Zweiten zum Opfer
    if (zugSperre(ZL, ZG, "werkzeug1", [], [{ autor: "werkzeug2", vorS: 900 }], true, HM).verweigert.length !== 1) f.push("ein geweckter Halter (Ende vor seinem letzten Akt) galt als tot — sein Zug fiel einem Zweiten zum Opfer"); // prettier-ignore
    // der Rücktausch eines Zweiten über einen fremden lebenden Zug steht in derselben Sperre (keine Hintertür)
    const zr = zugSperre(ZL, halterGriff("/tausch", { zurueck: true, datei: "voxel-worker.js" }, [], (d) => ZL.some((x) => x.datei === d), () => null), "werkzeug1", [], [], true, HM); // prettier-ignore
    if (zr.verweigert.length !== 1 || zr.verweigert[0].nr !== 5031) f.push(`der Rücktausch eines Zweiten ging am lebenden Zug vorbei: ${JSON.stringify(zr)}`);
    for (const [n, a, t] of [["--auf werkzeug2", ["werkzeug2"], []], ["der tote Halter", [], ["werkzeug2"]], ["der Halter, der nach seinem letzten Akt endete", [], [{ autor: "werkzeug2", vorS: 200 }]]]) { // prettier-ignore
        const zt = zugSperre(ZL, ZG, "werkzeug1", a, t, true, HM);
        const zf = zt.faellt[0];
        if (zt.verweigert.length || zt.faellt.length !== 1 || JSON.stringify(zf.rest) !== '["voxel-worker.js","stamm/gelaende-fern.js","stamm/anders.js"]' || !/^ZUG FÄLLT GANZ an :4851: Akte 5031 \+ 5040 von werkzeug2 \(gelaende-core\.js, voxel-worker\.js, stamm\/gelaende-fern\.js, stamm\/anders\.js\) — voxel-worker\.js, stamm\/gelaende-fern\.js, stamm\/anders\.js zur Linie/.test(zugFaelltZeile(zt.faellt, 4851))) f.push(`${n}: der Zug fällt nicht ganz: ${JSON.stringify(zt)}`); // prettier-ignore
    }
    // (platz3, :4851 Akt 9053 → 9060) der Halter tauschte eine Datei seines Zugs in einem neueren Akt nach; `--auf` an einer Datei des alten
    // Akts nimmt ALLES, was er hält — nie nur den alten Akt (dort blieb kreatur-gehege.js aus Akt 9060 halb stehen)
    const ZN = ZL.map((x) => (x.datei === "gelaende-core.js" ? Object.assign({}, x, { nr: 5041, blob: "e1e1e1e1e1", seitS: 100 }) : x));
    const zn = zugSperre(ZN, [{ datei: "voxel-worker.js", blob: "5050505050" }], "werkzeug1", ["werkzeug2"], [], true, HM);
    if (zn.faellt.length !== 1 || JSON.stringify(zn.faellt[0].rest) !== '["gelaende-core.js","stamm/gelaende-fern.js","stamm/anders.js"]') f.push(`der nachgetauschte Akt des Halters blieb halb stehen: ${JSON.stringify(zn)}`); // prettier-ignore
    if (zugSperre(ZL, ZG, "werkzeug1", [], ["werkzeug2"], false, HM).verweigert[0]?.ganz !== true) f.push("ein toter Zug, der im Akt nicht fallen kann, ging halb durch");
    const ze = zugSperre(ZL, [{ datei: "gelaende-core.js", blob: "e1e1e1e1e1" }], "werkzeug2", [], [], true, HM);
    if (ze.verweigert.length || ze.faellt.length) f.push(`der eigene zweite Tausch desselben Autors fällt: ${JSON.stringify(ze)}`);
    if (zugSperre(ZL, [{ datei: "gelaende-core.js", blob: "b21b21b2ff" }], "werkzeug1", [], [], true, HM).verweigert.length) f.push("derselbe Blob des Zugs wurde verweigert");
    if (zugSperre(ZL, ZG, "folge", [], [], true, HM).verweigert.length) f.push("die Folge wurde vom Zug verweigert");
    // (platz8, A134) DER HEUTIGE FALL an der :4851: platz7 hält stamm/vegetation-wiese.js (Akt 9660), platz4 ruft tausch — er WARTET mit
    // dem Grund des Halters; nach dem --zurueck von platz7 fährt er; ein beendeter platz7 gibt frei; ein ganzer Zug bleibt die Absage
    const WS = [{ datei: "stamm/vegetation-wiese.js", autor: "platz7", fremd: { baum: "AnazhRealm-pm-platz7" }, blob: "9660966096", seit: 0, nr: 9660 }]; // prettier-ignore
    const WG = [{ datei: "stamm/vegetation-wiese.js", blob: "4444444444" }];
    const ww = zugWartet(zugSperre(fremdLebt(WS, 60000), WG, "platz4", [], [], true, HM), mutante);
    if (!ww || !/^platz7 hält stamm\/vegetation-wiese\.js \(Akt 9660\)$/.test(ww.grund) || JSON.stringify(ww.auf) !== '["platz7"]') f.push(`platz4 wartet nicht hinter platz7: ${JSON.stringify(ww)}`); // prettier-ignore
    WS.push({ datei: "stamm/vegetation-wiese.js", autor: "platz7", blob: "linie00000", seit: 90000, nr: 9671 });
    if (fremdLebt(WS, 120000).length || zugWartet(zugSperre(fremdLebt(WS, 120000), WG, "platz4", [], [], true, HM), mutante)) f.push("platz4 wartet noch nach dem --zurueck von platz7"); // prettier-ignore
    const wt = zugSperre(fremdLebt(WS.slice(0, 1), 60000), WG, "platz4", [], [{ autor: "platz7", vorS: 10 }], true, HM);
    if (zugWartet(wt, mutante) || wt.faellt.length !== 1) f.push(`ein beendeter platz7 hält seine Datei weiter: ${JSON.stringify(wt)}`);
    if (zugWartet(zugSperre(ZL, ZG, "werkzeug1", [], ["werkzeug2"], false, HM), mutante)) f.push("ein ganzer Zug, der im Akt nicht fallen kann, wartet statt der Absage");
    if (zugWartet(zl, "absage") !== null || !zugWartet(zl, mutante)) f.push("der lebende Zug A63 wartet nicht");
    const kr = sperrKreis([{ autor: "platz4", ankunft: 100, auf: ["platz7"] }, { autor: "platz7", ankunft: 200, auf: ["platz4"] }, { autor: "platz5", ankunft: 300, auf: ["platz7"] }]); // prettier-ignore
    if (!kr || kr.autor !== "platz7" || sperrKreis([{ autor: "platz4", ankunft: 100, auf: ["platz7"] }, { autor: "platz5", ankunft: 300, auf: ["platz4"] }])) f.push(`die Verklemmung fällt nicht am jüngsten im Kreis: ${JSON.stringify(kr)}`); // prettier-ignore
    // (platz8, A134) AKT 9912 an der :4851: platz4 tauschte gelaende-core.js und stoff-material.js (ein Zug), sein Rückzug stellte
    // gelaende-core zur Linie, stoff-material lebte — platz6 greift gelaende-core.js: er WARTET hinter dem ganzen Zug von platz4
    const RL = { "gelaende-core.js": "linie9900g", "stamm/stoff-material.js": "linie9900s" };
    const RS = [
        { nr: 9900, autor: "platz4", datei: "gelaende-core.js", seit: 0, blob: "4444g44444", fremd: { baum: "AnazhRealm-pm-platz4" } },
        { nr: 9900, autor: "platz4", datei: "stamm/stoff-material.js", seit: 0, blob: "4444s44444", fremd: { baum: "AnazhRealm-pm-platz4" } },
        { nr: 9905, autor: "platz4", datei: "gelaende-core.js", seit: 30000, blob: "linie9900g" },
    ];
    const RG = [{ datei: "gelaende-core.js", blob: "6666g66666" }];
    const rw = zugWartet(zugSperre(zugGlieder(RS, fremdLebt(RS, 60000, null, (d) => RL[d]), 60000, HM), RG, "platz6", [], [], true, HM), mutante); // prettier-ignore
    if (!rw || !/^platz4 hält gelaende-core\.js \(Akte? 99/.test(rw.grund)) f.push(`platz6 riss den halben Zug von platz4 (Akt 9912): ${JSON.stringify(rw)}`); // prettier-ignore
    const rf = zugSperre(zugGlieder(RS, fremdLebt(RS, 60000, null, (d) => RL[d]), 60000, HM), RG, "platz6", ["platz4"], [], true, HM);
    if (rf.faellt.length !== 1 || JSON.stringify(rf.faellt[0].rest) !== '["stamm/stoff-material.js"]') f.push(`--auf platz4 nimmt den Zug nicht ganz (stoff-material.js zur Linie): ${JSON.stringify(rf.faellt)}`); // prettier-ignore
    if (zugGlieder([...RS, { nr: 9910, autor: "platz4", datei: "stamm/stoff-material.js", seit: 40000, blob: "linie9900s" }], fremdLebt([...RS, { nr: 9910, autor: "platz4", datei: "stamm/stoff-material.js", seit: 40000, blob: "linie9900s" }], 60000, null, (d) => RL[d]), 60000, HM).length) f.push("der ganz zurückgetauschte Zug von platz4 hält weiter"); // prettier-ignore
    // der Riss am Bild: tauscht platz6 doch (`--auf`), nennt das Bild von platz4 gelaende-core rot; gelandet reißt nichts
    const RR = [RS[0], RS[1], { nr: 9912, autor: "platz6", datei: "gelaende-core.js", seit: 50000, blob: "6666g66666", fremd: { baum: "AnazhRealm-pm-platz6" } }]; // prettier-ignore
    // (A134) DER RÜCKZUG, DER NICHT ZURÜCKNIMMT — die zwei Nächte als Lauf der Tür: je Datei des genannten (gewachsenen) Zugs ein heißer
    // Rückgriff, die Mutante „ein Seiten-Gedächtnis, das wirft“ an einer Datei; fällt er, kalt (wo die Fracht reist) oder vor. Zahl: halb
    const RZ4 = RS.slice(0, 2);
    const rueckLauf = (gegeben, wirft, kaltGeht, m) => {
        const R = rueckZug(gegeben, RZ4, "platz4", m);
        const seite = new Map(RZ4.map((t) => [t.datei, "fremd"]));
        const getauscht = [];
        let faellt = false;
        for (const d of R.dateien) {
            if (d === wirft) { faellt = true; break; } // prettier-ignore
            seite.set(d, "linie"), getauscht.push(d);
        }
        const w = faellt ? rueckFaellt({ kaltGeht }, m) : null;
        if (w === "kalt" && kaltGeht) for (const d of R.dateien) seite.set(d, "linie");
        if (w === "vor") for (const d of getauscht) seite.set(d, "fremd");
        return new Set(seite.values()).size > 1 ? "halb" : [...seite.values()][0];
    };
    const rueckFaelle = (m) => [rueckLauf(["gelaende-core.js"], null, true, m), rueckLauf(["gelaende-core.js", "stamm/stoff-material.js"], "stamm/stoff-material.js", false, m)]; // prettier-ignore
    const halbAlt = rueckFaelle(mutante || "Rückzug je Datei").filter((x) => x === "halb").length + rueckFaelle(mutante || "Rückzug kalt").filter((x) => x === "halb").length; // prettier-ignore
    const halbNeu = rueckFaelle(mutante).filter((x) => x === "halb").length;
    if (halbNeu) f.push(`Rückzüge, die einen Zug halb liegen ließen: ${halbAlt} -> ${halbNeu}`);
    if (!mutante && halbAlt !== 2) f.push(`die Mutanten treffen die zwei Nächte nicht: ${halbAlt} halb statt 2`);
    if (JSON.stringify(rueckZug(["gelaende-core.js"], RZ4, "platz4").mit) !== '["stamm/stoff-material.js"]' || rueckZug(["gelaende-core.js"], RZ4, "platz6").mit.length) f.push("der Rückzug wächst nicht zum Zug seines Autors"); // prettier-ignore
    const RLg = rueckLiegt(RZ4, "platz4", ["gelaende-core.js", "stamm/stoff-material.js"]);
    if (RLg.length !== 2 || !/^RÜCKZUG LIEGT an :4851: gelaende-core\.js 4444g444 · stamm\/stoff-material\.js 4444s444/.test(rueckLiegtZeile(RLg, 4851, "x")) || rueckLiegt(RS, "platz4", ["gelaende-core.js"]).length) f.push(`was liegt, nennt die Antwort nicht: ${JSON.stringify(RLg)}`); // prettier-ignore
    // DIE FRACHT (00:29): zwei Körper, je ein Zeichen an der Stückgrenze zerschnitten — platz6 gelaende-core.js (ü, 2 Bytes), platz5
    // phyto-wald-core.js (—, 3 Bytes); „hält an lande“ = die Tür bucht einen Blob, den keiner schrieb, und schweigt
    const FR = [["gelaende-core.js", "// Höhe der Wand\nconst h = 1;\n"], ["phyto-wald-core.js", "// Asche — Deckung\nconst d = 0;\n"]];
    const frachtLauf = (leserM, wandM) => FR.map(([d, t]) => {
        const buf = Buffer.from(JSON.stringify({ texte: { [d]: t }, blobe: frachtBlobe({ [d]: t }) }), "utf8");
        const k = buf.findIndex((x) => x >= 0xc0) + 1; // mitten ins erste Mehrbyte-Zeichen
        const r = JSON.parse(koerperText([buf.subarray(0, k), buf.subarray(k)], leserM));
        const rot = frachtBricht(r.texte, r.blobe, wandM);
        return rot.length ? "rot" : frachtBlob(r.texte[d]) !== frachtBlob(t) ? "hält an lande" : "gleich";
    }); // prettier-ignore
    const fA = frachtLauf(mutante === "Fracht blind" ? null : "Stück-Text", "Fracht blind").filter((x) => x === "hält an lande").length;
    const fN = frachtLauf(mutante === "Stück-Text" ? "Stück-Text" : null, mutante).filter((x) => x !== "gleich").length;
    if (fN) f.push(`Landungen, die an einem Blob hielten, den keiner schrieb: ${fA} -> ${fN}`);
    if (!mutante && fA !== 2) f.push(`die Mutanten treffen die zwei Landungen nicht: ${fA} statt 2`);
    const fW = frachtLauf("Stück-Text", mutante);
    if (fW.some((x) => x !== "rot")) f.push(`der Nerv frachtBricht schweigt bei zerfallener Fracht: ${fW.join(", ")}`);
    if (!/^FRACHT BRACH an :4851: gelaende-core\.js gesendet [0-9a-f]{8}, kam [0-9a-f]{8} —/.test(frachtBrichtZeile(frachtBricht({ "gelaende-core.js": "x" }, { "gelaende-core.js": frachtBlob("y") }), 4851)) || frachtBricht({ a: "x" }, frachtBlobe({ a: "x" })).length) f.push("frachtBricht nennt nicht beide Blobs oder feuert ohne Bruch"); // prettier-ignore
    const gr = zugGerissen(RR, "platz4", (d) => RL[d]);
    if (gr.length !== 1 || gr[0].datei !== "gelaende-core.js" || gr[0].von !== "platz6" || !/^GERISSEN an :4851: gelaende-core\.js trägt nicht deinen Blob 4444g444, sondern 6666g666 von platz6/.test(zugGerissenZeile(gr, 4851))) f.push(`der Riss am Bild schweigt: ${JSON.stringify(gr)}`); // prettier-ignore
    if (zugGerissen(RR, "platz4", (d) => (d === "gelaende-core.js" ? "4444g44444" : RL[d])).length || zugGerissen(RR, "platz6", (d) => RL[d]).length) f.push("der Riss am Bild nennt einen gelandeten oder den eigenen Blob");
    // (Fall 04:07) die Treppe schrieb nach ihrem Rückzug die Linie zurück: kein Riss; die Mutante „Linie reißt“ nennt ihn wieder
    const RT = [RS[0], { nr: 9920, autor: "treppe", datei: "gelaende-core.js", seit: 60000, blob: "linie9900g" }];
    const rtL = (d) => RL[d] + "0123456789abcdef0123456789abcdef"; // git nennt 40 Zeichen, die Liste 10
    if (zugGerissen(RT, "platz4", rtL, mutante).length) f.push(`der Rückschrieb auf die Linie reißt: ${zugGerissenZeile(zugGerissen(RT, "platz4", rtL, mutante), 4851)}`); // prettier-ignore
    if (!mutante && zugGerissen(RT, "platz4", rtL, "Linie reißt").length !== 1) f.push("die Mutante „Linie reißt“ trifft den Fall 04:07 nicht");
    // der Nerv an der Liste der Tür: die Nacht (1 von 3 überschrieben) feuert, der ganz gefallene Zug und der eigene zweite Tausch schweigen
    const NL = ["gelaende-core.js", "voxel-worker.js", "stamm/gelaende-fern.js"].map((d) => ({ nr: 5031, autor: "werkzeug2", datei: d, fremd: { baum: "AnazhRealm-blitz" } })); // prettier-ignore
    const nacht = [...NL, { nr: 5037, autor: "werkzeug1", datei: "gelaende-core.js", fremd: { baum: "AnazhRealm-werkzeug" } }];
    if (!/^NERV ZUG HALB LEBT .*Akt 5031 von werkzeug2: voxel-worker\.js, stamm\/gelaende-fern\.js lebt, gelaende-core\.js tauschte werkzeug1/.test(zugHalbLebtNerv(nacht) || "")) f.push(`der Nerv schweigt an der Nacht: ${zugHalbLebtNerv(nacht)}`); // prettier-ignore
    const ganz = [...nacht, { nr: 5037, autor: "werkzeug1", datei: "voxel-worker.js" }, { nr: 5037, autor: "werkzeug1", datei: "stamm/gelaende-fern.js" }];
    if (zugHalbLebtNerv(ganz)) f.push(`der Nerv feuert am ganz gefallenen Zug: ${zugHalbLebtNerv(ganz)}`);
    const zweit = [...NL, { nr: 5040, autor: "werkzeug2", datei: "gelaende-core.js", fremd: { baum: "AnazhRealm-blitz" } }];
    if (zugHalbLebtNerv(zweit)) f.push("der Nerv feuert am eigenen zweiten Tausch");
    // :4851 Akt 9053/9060: nach dem eigenen zweiten Tausch nahm ein Zweiter eine Datei des alten Akts — der Nerv schwieg, jetzt feuert er
    if (!/Akt 5031 von werkzeug2: .*voxel-worker\.js tauschte werkzeug1/.test(zugHalbLebtNerv([...zweit, { nr: 5050, autor: "werkzeug1", datei: "voxel-worker.js", fremd: { baum: "AnazhRealm-werkzeug" } }]) || "")) f.push("der Nerv schweigt, wenn der halbe Zug über zwei Akte des Halters steht"); // prettier-ignore
    // fiel der Zug ganz und tauschte der alte Halter danach eine Datei neu, steht nichts halb
    if (zugHalbLebtNerv([...ganz, { nr: 5060, autor: "werkzeug2", datei: "voxel-worker.js", fremd: { baum: "AnazhRealm-blitz" } }])) f.push("der Nerv feuert am neu getauschten Zug nach dem ganzen Fall"); // prettier-ignore
    // der Baum der Quelle
    const hier = path.join(path.sep, "omen", "wt", "d-huelle");
    if (tauschAusBaum(".", hier) !== hier || tauschAusBaum("d-huelle", hier) !== hier) f.push("der eigene Baum");
    if (tauschAusBaum("d-fernost", hier, () => true) !== path.join(path.sep, "omen", "wt", "d-fernost")) f.push("der Nachbar-Baum beim Namen");
    const gastHier = path.join(path.sep, "omen", "wt", "gast-AnazhRealm-bewohner");
    if (tauschAusBaum("C:/Users/x/AnazhRealm-bewohner", gastHier, () => false) !== gastHier) f.push("der Pfad des Rufers fand seinen Gast-Baum nicht (FUND 845aecb8a5)"); // prettier-ignore
    try {
        tauschAusBaum("C:/Users/x/AnazhRealm-fremd", gastHier, () => false);
        f.push("ein fremder Pfad ging als Gast-Baum durch");
    } catch {}
    try {
        tauschAusBaum("kein-baum", hier, () => false);
        f.push("ein Ordner ohne .git ging als Baum durch");
    } catch {}
    // DER GRUND DES RÜCKZUGS (werk23, `tauschRueckGrund`): der Wurf (der Fall fa097082 — „this._geraeteMessungAblage is not a function“
    // in jedem Bild), die Naht HALB, die schwarze Mitte bei Rufen und die Bildzeit über dem Band tauschen zurück; eine langsame Welt, die
    // langsam bleibt, ein ruhender Loop und ein gesunder Tausch bleiben
    const reihe = (ms, n) => ({ bildMs: ms, reihe: Array.from({ length: n }, (_, i) => ms + (i % 3) - 1), art: BILD_ART }); // ± 1 ms Rauschen
    const vor = reihe(40, 12);
    const gut = { wurf: 0, naht: [{ was: "stamm/x.js", urteil: "zeichnet", rufe: 30, bilder: 30 }], ...reihe(42, 20), rufe: 140 };
    const hell = [{ mittel: 110, n: 100, nullN: 0 }];
    const schwarz = [{ mittel: 0, n: 100, nullN: 100 }, { mittel: 0, n: 100, nullN: 100 }];
    const R = (w, hs = hell) => tauschRueckGrund(vor, Object.assign({}, gut, w), hs);
    if (R({}) !== null) f.push(`ein gesunder Tausch tauschte zurück: ${R({})}`);
    if (!/warf 3-mal.*_geraeteMessungAblage/.test(R({ wurf: 3, wurfZeile: "Loop-Frame-Fehler abgefangen: TypeError: this._geraeteMessungAblage is not a function" }) || "")) f.push("der Wurf nach dem Tausch blieb"); // prettier-ignore
    if (!/Naht HALB/.test(R({ naht: [{ was: "stamm/x.js", urteil: "HALB", rufe: 0, bilder: 30, bodenVor: 40, boden: 40 }] }) || "")) f.push("die Naht HALB blieb");
    if (!/schwarz/.test(R({}, schwarz) || "")) f.push("die schwarze Mitte bei Rufen blieb");
    if (!/Bildzeit stieg.*40\.0 → 95\.0/.test(R(reihe(95, 20)) || "")) f.push("die Bildzeit 40 → 95 ms blieb");
    if (R(reihe(48, 20)) !== null) f.push("40 → 48 ms tauschte zurück (Toleranz 0,25 × 40 = 10 ms)");
    if (tauschRueckGrund(reihe(20, 12), Object.assign({}, gut, reihe(45, 20)), hell) !== null) f.push("20 → 45 ms unter 50 ms tauschte zurück");
    if (tauschRueckGrund(vor, { ruht: true }, null) !== null) f.push("ein ruhender Loop urteilte");
    // DAS KRANKE VORHER (A160, `vorherKrank`; der Fall 16.12.: die Heilung der leeren Welt fiel an 31,3 → 85,5 ms, das Vorher trug in
    // jedem Bild „Destroyed texture used in a submit“): krank bleibt, gesund tauscht zurück, Wurf und Stoff bleiben scharf
    const { vorherKrank: VK } = WERKBANK_NAMEN;
    const v31 = Object.assign(reihe(31.3, 12), { rufe: 412, dreiecke: 9000 });
    const w85 = Object.assign({}, gut, reihe(85.5, 20), { dreiecke: 607000 });
    const krank = Object.assign({}, v31, { gpu: 12 });
    if (tauschRueckGrund(krank, w85, hell) !== null) f.push(`31,3 → 85,5 ms am kranken Vorher (12 GPU-Fehler) tauschte zurück: ${tauschRueckGrund(krank, w85, hell)}`); // prettier-ignore
    if (tauschRueckGrund(Object.assign({}, v31, { rufe: 0 }), w85, hell) !== null) f.push("31,3 → 85,5 ms an einem Vorher ohne Zeichen-Rufe tauschte zurück");
    if (!/31\.3 → 85\.5 ms je gezeichnetes Bild bei 9 k → 607 k Dreiecken/.test(tauschRueckGrund(Object.assign({}, v31, { gpu: 0 }), w85, hell) || "")) f.push(`31,3 → 85,5 ms am gesunden Vorher blieb oder nannte die Dreiecke nicht: ${tauschRueckGrund(Object.assign({}, v31, { gpu: 0 }), w85, hell)}`); // prettier-ignore
    if (!/warf 1-mal/.test(tauschRueckGrund(krank, Object.assign({}, w85, { wurf: 1 }), hell) || "")) f.push("ein Wurf nach dem Tausch am kranken Vorher blieb");
    if (!/1 Stoff zeichnet nicht/.test(tauschRueckGrund(krank, Object.assign({}, w85, { stoff: { n: 1, stoffe: [{ stoff: "bodenStoff", objekt: "chunk#7" }], kopf: "Binding" } }), hell) || "")) f.push("ein neuer Stoff-Bruch am kranken Vorher blieb"); // prettier-ignore
    if (!VK(krank) || VK(krank, "Vorher blind") !== null || VK(v31) !== null) f.push("vorherKrank sieht das kranke Vorher nicht (Mutante „Vorher blind“)");
    // DER STOFF, DER NICHT ZEICHNET (platz8, `stoffBruchUrteil`; der schwarze Hang 15.12.): eine Pipeline im Fehler nach dem Tausch
    // tauscht zurück und nennt Stoff, Objekt und den Kopf der GPU-Wache; derselbe Bruch, der vorher stand, und kein Bruch bleiben still
    const bruch = { n: 1, stoffe: [{ stoff: "bodenStoff", objekt: "chunk#7" }], kopf: "Binding size is smaller than the minimum binding size" };
    if (!/1 Stoff zeichnet nicht.*bodenStoff an chunk#7.*GPU-Wache: Binding size/.test(R({ stoff: bruch }) || "")) f.push(`der gebrochene Stoff nach dem Tausch blieb: ${R({ stoff: bruch })}`); // prettier-ignore
    if (!WERKBANK_NAMEN.stoffBruchUrteil(bruch, null, mutante)) f.push("der gebrochene Stoff im Bild blieb grün (der schwarze Hang 15.12.)");
    if (tauschRueckGrund(Object.assign({}, vor, { stoff: bruch }), Object.assign({}, gut, { stoff: bruch }), hell) !== null) f.push("ein Stoff, der schon vorher nicht zeichnete, tauschte zurück"); // prettier-ignore
    if (R({ stoff: { n: 0, stoffe: [], kopf: null } }) !== null || WERKBANK_NAMEN.stoffBruchUrteil(null, null) !== null) f.push("ohne gebrochenen Stoff urteilte der Stoff-Bruch");
    // die Probe am Stück (15.12.): der innere Akt zählt seine Frist ab seinem Beginn, nicht ab dem Beginn der Probe
    const { aktRestMs: AR, blobHaltUrteil: BH } = WERKBANK_NAMEN;
    if (AR({ seit: 0, innenAb: 100000 }, 101000, 60000, mutante) !== 59000) f.push(`der Schuss nach Hin und Boden bekam ${AR({ seit: 0, innenAb: 100000 }, 101000, 60000, mutante)} ms statt 59000 (der Rest ab Probe 15.12.)`); // prettier-ignore
    if (AR({ seit: 0 }, 1000, 60000) !== 59000 || AR(null, 1000, 60000) !== null) f.push("der Akt ohne inneren Beginn zählte nicht ab seinem Halt");
    // der Blob, der die geteilte Tür hält: Ankunft + ein Bild, dann ein Stoß mit dem Halter
    const blob = (w) => Object.assign({ nr: 7, autor: "platzX", datei: "stamm/x.js", seit: 0, fremd: { baum: "b" }, angekommen: 20000 }, w);
    const halt = BH([blob()], 300000, { bildMs: 30000, deckelMs: 120000, andere: [["platzY", 100000]] }, mutante);
    if (halt.length !== 1 || !/BLOB HÄLT DIE TÜR: Akt 7 \(platzX\).*platzY/.test(halt[0].zeile)) f.push(`der Blob, der 300 s die Tür hielt, nannte seinen Halter nicht: ${JSON.stringify(halt)}`); // prettier-ignore
    if (BH([blob()], 40000, { bildMs: 30000, deckelMs: 120000, andere: [["platzY", 100]] }).length) f.push("ein Blob innerhalb Ankunft + Bild meldete sich");
    if (BH([blob()], 300000, { bildMs: 30000, deckelMs: 120000, andere: [["platzX", 100000]] }).length) f.push("ein Blob ohne fremden Macher an der Tür meldete sich");
    // die Welt sieht ihre Grenze kommen: über 85 % EINE Zeile mit dem Halter, darunter still
    const HG = WERKBANK_NAMEN.heapGrenzeUrteil;
    const spur = [{ autor: "laden", was: "-", mb: 900 }, { autor: "platzX", was: "stamm/x.js", mb: 1080 }, { autor: "platzY", was: "stamm/y.js", mb: 1100 }, { autor: "platzX", was: "stamm/x.js", mb: 3600 }]; // prettier-ignore
    const hg = HG({ mb: 3600, limitMb: 4192 }, spur, mutante);
    if (!hg || hg.stufe !== 17 || !/HEAP AN DER GRENZE: 3600 von 4192 MB \(86 %.*stamm\/x\.js \(platzX\) \+2680 MB × 2/.test(hg.zeile)) f.push(`die Welt bei 86 % ihrer Grenze nannte ihren Halter nicht: ${hg && hg.zeile}`); // prettier-ignore
    if (HG({ mb: 3336, limitMb: 4192 }, spur) !== null || HG(null, spur) !== null) f.push("die Welt unter 85 % ihrer Grenze meldete sich");
    // der Käfig, nicht die Seite (A250): die Seite 1 100 MB, die Fäden 2 600 MB — die Summe steht über 85 % des Käfigs, die Seite allein nie
    const HK = WERKBANK_NAMEN.heapLesungKaefig({ mb: 3700, seiteMb: { belegtMb: 1100 } }, 4096, 4192, mutante);
    const hk = HG(HK, spur);
    if (!hk || !/HEAP AN DER GRENZE: 3700 von 4096 MB \(90 %.*Seite 1100 MB, Fäden 2600 MB/.test(hk.zeile)) f.push(`die Fäden füllten den Käfig (3 700 von 4 096 MB), die Wache las die Seite allein und schwieg: ${hk && hk.zeile}`); // prettier-ignore
    // die Fäden beim Namen (A250): je Name MB und Zahl, die größten zuerst; ein Faden ohne `name` trägt OHNE NAMEN
    const iso = [{ name: "seite", mb: 1100 }, { name: "voxel", mb: 1400 }, { name: "gau", mb: 400 }, { name: "gau #2", mb: 300 }, { name: "blob", mb: 500 }]; // prettier-ignore
    const hn = HG(WERKBANK_NAMEN.heapLesungKaefig({ mb: 3700, seiteMb: { belegtMb: 1100 }, isolate: iso }, 4096, 4192, mutante), spur);
    if (!hn || !/Fäden 2600 MB \(voxel 1400 · gau 700 × 2 · blob 500 OHNE NAMEN\)/.test(hn.zeile)) f.push(`die Fäden füllten den Käfig, die Zeile nannte sie nicht beim Namen: ${hn && hn.zeile}`); // prettier-ignore
    if (BH([blob(), blob({ nr: 8, fremd: null })], 300000, { bildMs: 30000, deckelMs: 120000, andere: [["platzY", 100000]] }).length) f.push("ein zurückgetauschter Blob meldete sich"); // prettier-ignore
    // gelandet = gefahren (A250): den Blob trägt die Linie — er hält die Tür nicht, ein anderer Blob derselben Datei schon
    const aufLinie = BH([blob({ blob: "abc1234567" })], 300000, { bildMs: 30000, deckelMs: 120000, andere: [["platzY", 100000]], linie: () => "abc1234567890def" }, mutante); // prettier-ignore
    if (aufLinie.length) f.push(`der Blob, den die Linie trägt, hielt die Tür: ${aufLinie[0].zeile}`);
    if (BH([blob({ blob: "fff1234567" })], 300000, { bildMs: 30000, deckelMs: 120000, andere: [["platzY", 100000]], linie: () => "abc1234567890def" }).length !== 1) f.push("ein Blob quer zur Linie hielt die Tür still"); // prettier-ignore
    // die Ankunft am Ort (werk24): der Boden baut neu und das Bild ist langsam — kein Rückzug; ein Wurf bleibt ein Grund
    const anOrt = (w) => tauschRueckGrund(vor, Object.assign({}, gut, w), hell, TAUSCH_BAND, true);
    if (anOrt({ naht: [{ was: "stamm/speicher-laden.js", urteil: "HALB", rufe: 1, bilder: 1, bodenVor: 81, boden: 0 }], ...reihe(120, 20) }) !== null) f.push("die Ankunft am Ort (Boden 81 → 0, Bildzeit 120 ms) tauschte zurück"); // prettier-ignore
    if (!/warf 2-mal/.test(anOrt({ wurf: 2 }) || "")) f.push("ein Wurf nach der Ankunft am Ort blieb");
    // DER BODEN IST ABLEITUNG (A48b, FUND 2c748c56ab: origin/platz6-B17 planet-core.js — ein Bild 12,8 s, Bildzeit 29,6 → 65,9 ms, SELBST-
    // RÜCKZUG): die Seite sieht die Chunks im Bau und den Fern-Ring über dem Stand davor; der Mutant „bodenblind“ (die Felder vor A48b) nicht
    const welt = { _weltOffen: () => ({ foundry: 0, chunks: 40, horizont: 2, stau: 0, wald: 3 }) };
    const offen = new Function("anazhRealm", "r", `return (${String(ableitungOffenSeite)})`)({ state: {} }, welt);
    const felder = mutante === "bodenblind" ? ["foundry", "alter", "karten"] : undefined;
    const ob = offen({ wald: 3 }, felder);
    if (JSON.stringify(ob) !== '{"chunks":40,"horizont":2}') f.push(`die kalte Neu-Ableitung des Bodens (chunks 40, horizont 2 über dem Stand davor) blieb ungesehen: ${JSON.stringify(ob)}`); // prettier-ignore
    if (JSON.stringify(offen({ chunks: 40, horizont: 2, wald: 3 }, felder)) !== "{}") f.push("was vor dem Tausch schon baute, hielt die Ableitung offen");
    // DER NEUE FADEN (A239 Griff, SELBST-RÜCKZUG 37,5 → 85,9 ms 0,3 s nach dem Faden-Tausch): nach dem Wechsel (Nummer 1 → 2) zählt der
    // Boden ganz, auch wo das Vorher schon so viel baute, und der Faden steht im Grund; der werdende Faden hält offen; ohne Wechsel schweigt er
    const fw = (w) => new Function("anazhRealm", "r", `return (${String(ableitungOffenSeite)})`)({ state: {} }, Object.assign({}, welt, w));
    const fadenNeu = JSON.stringify(fw({ _fadenTauschNr: 2 })({ chunks: 40, horizont: 2, wald: 3, fadenNr: 1 }));
    if (fadenNeu !== '{"chunks":40,"horizont":2,"faden":1}') f.push(`der Boden des neuen Fadens blieb unter dem Vorher verborgen: ${fadenNeu}`);
    if (JSON.stringify(fw({ _fadenTauschNr: 2 })({ chunks: 40, horizont: 2, wald: 3, fadenNr: 2 })) !== "{}") f.push("ohne Faden-Wechsel hielt der Faden die Ableitung offen"); // prettier-ignore
    if (fw({ _voxelWerdend: {} })({ chunks: 40, horizont: 2, wald: 3 }).faden !== 1) f.push("der werdende Faden hielt die Ableitung nicht offen");
    if (fw({ _fadenTauschNr: 3 })(null).fadenNr !== 3) f.push("das Vorher trug die Nummer des Fadens nicht");
    // … und die Wache urteilt danach: die Bilder der Ableitung (12,8 s, 30 × 65,9 ms) zählen nie, die 20 Bilder der stehenden Welt (31 ms) urteilen
    const d = [12800, ...Array(30).fill(65.9), ...reihe(31, 20).reihe];
    const ende = mutante === "bodenblind" && !Object.keys(ob).length ? 0 : 31;
    const nb = bildNachAbleitung(d, ende);
    const kern = tauschRueckGrund(reihe(29.6, 12), Object.assign({}, gut, { bildMs: nb.ms, reihe: d.slice(nb.ab), ableitung: { ende, endeMs: 14000, ms: 15000, offen: "chunks 40" } }), hell); // prettier-ignore
    if (kern !== null) f.push(`der Kern-Tausch des Bodens (29,6 → 65,9 ms nur während der Ableitung) zog sich zurück: ${kern}`);
    // DIE FRIST AB DEM LETZTEN FORTSCHRITT (A48c, 11.12. 20:05 OMEN: der B17-Zug zog sich zweimal SELBST zurück, 28,8 → 60,6 ms, Boden 15
    // und Wald 488 offen, der Gelände-Arbeiter startete neu; Kubernetes progressDeadlineSeconds). Die Uhr des Fortschritts je Blick:
    // ein Feld sinkt → ein Stück fertig; Wachsen allein (die Mutante „wachsen zählt“ nennt jede Änderung Fortschritt) ist keiner
    const fort = mutante === "wachsen zählt" ? (a, b) => JSON.stringify(a) !== JSON.stringify(b) : ableitungFortschritt;
    const uhrFort = (blicke) => blicke.reduce((s, o, i) => (i && fort(blicke[i - 1], o) ? [i, s[1] + 1] : s), [0, 0]);
    const b17 = Array.from({ length: 80 }, (_, i) => ({ chunks: Math.max(0, 60 - i), wald: 900 - 5 * i })); // 80 Blicke à 250 ms = 20 s
    const stumm = Array.from({ length: 80 }, (_, i) => ({ chunks: 15, wald: 488 + (i >> 3) })); // der Arbeiter antwortet nie, Aufträge wachsen
    const [[b17Letzt, b17N], [, stummN]] = [uhrFort(b17), uhrFort(stumm)];
    if (!(b17N > 0 && b17Letzt === 79)) f.push(`die sinkende Ableitung des B17-Zugs zählte ${b17N} Fortschritte, der letzte in Blick ${b17Letzt} (Soll 79)`);
    if (stummN !== 0) f.push(`der stumme Arbeiter (chunks 15 stehen, Wald wächst) zählte ${stummN} Fortschritte (Soll 0)`);
    // DIE TÜR HÄLT NIE LÄNGER ALS DER FLUSS (A31b): nach TAUSCH_ABLEITUNG.ms (2 s) gibt die Wache die Tür frei; die offene Ableitung
    // urteilt sie nie (der Nachreicher urteilt an der geschlossenen Welt). Die Mutante „urteilt offen“ (die Wache bis A31b: 20 s halten,
    // dann über die Bilder der offenen Ableitung urteilen) zählt die offene Ableitung als Welt — der B17-Zug zieht sich SELBST zurück
    const abl = (n, offen) => (mutante === "urteilt offen" ? { ende: 0, endeMs: 0, ms: 20000, offen } : { ende: null, endeMs: null, ms: 2000, offen, zuletzt: offen, schritte: n }); // prettier-ignore
    const aB17 = abl(b17N, "chunks 15, wald 488");
    // (1) der B17-Zug und der stumme Arbeiter: die Bilder der offenen Ableitung kosten 60,6 ms — kein Rückzug, die Antwort nennt das Offene
    const wB17 = Object.assign({}, gut, reihe(60.6, 20), { ableitung: aB17 });
    const gB17 = tauschRueckGrund(reihe(28.8, 12), wB17, hell);
    if (gB17 !== null) f.push(`der B17-Zug (28,8 → 60,6 ms, die Ableitung offen) zog sich SELBST zurück: ${gB17}`);
    const zB17 = ableitungZeile(wB17.ableitung);
    if (!/war nach 2\.0 s offen/.test(zB17) || !/wald 488/.test(zB17) || !/Nachreicher/.test(zB17)) f.push(`die Antwort nennt nicht, was offen war und wer urteilt: „${zB17}“`); // prettier-ignore
    const gStumm = tauschRueckGrund(reihe(28.8, 12), Object.assign({}, gut, reihe(60.6, 20), { ableitung: abl(stummN, "chunks 15, wald 488") }), hell); // prettier-ignore
    if (gStumm !== null) f.push(`der stumme Arbeiter (die Ableitung offen, 28,8 → 60,6 ms) zog sich an der Wache zurück statt am Nachreicher: ${gStumm}`); // prettier-ignore
    // (3) die geschlossene Ableitung urteilt wie bisher: gesund bleibt, teuer zieht zurück; ein Wurf zieht auch während des Wartens zurück
    if (tauschRueckGrund(reihe(28.8, 12), Object.assign({}, gut, reihe(29.5, 20), { ableitung: { ende: 10, endeMs: 3000, ms: 9000, offen: "chunks 4" } }), hell) !== null) f.push("die geschlossene gesunde Ableitung zog sich zurück"); // prettier-ignore
    if (!/warf 1-mal/.test(tauschRueckGrund(reihe(28.8, 12), Object.assign({}, wB17, { wurf: 1 }), hell) || "")) f.push("ein Wurf während der fortschreitenden Ableitung blieb stehen"); // prettier-ignore
    // (4) die Nerven: wache-ableitung und wache-frist still am B17-Zug nach 2 s; wache-frist feuert an der Wache von Akt 4743 (20 156 ms)
    const nB17 = wacheNachAbleitung(Object.assign({ urteilAb: 40 }, wB17)) || wacheFrist(wB17, 5000);
    if (nB17) f.push(`ein Nerv der Wache feuerte am B17-Zug nach 2 s: ${nB17}`);
    if (!/NERV wache-frist/.test(wacheFrist({ ableitung: { ende: null, ms: 20156, offen: "wald 35, foundry 72, karten 44" } }, 5000) || "")) f.push("der Nerv wache-frist schwieg an 20 s gehaltener Tür"); // prettier-ignore
    return f;
}
// `tausch <datei|kern> --aus <baum>` · `tausch <datei|kern> --zurueck` (der Rufer, `/tausch` mit `texte` bzw. `zurueck`): der Inhalt aus
// dem Baum geht heiß in die Welt der Tür und bleibt; danach dasselbe im Studio dieses Baums (seine Tür STUDIO_TUEREN, `studio … tausch`:
// der Halter liest den Baum selbst), und das Abnahme-Buch trägt den Tausch — das Bild danach (`blick`, `bild`, `schau -- bild`) belegt
// ihn für `lande` (`traegtVon`), aus dem laufenden Spiel statt aus der Probe
// DIE ÜBERNAHME BEIM NAMEN (schloss1, `halterSperre`): `--auf <halter>[,<halter>]` — der Griff überschreibt den lebenden Blob dieses Halters
// ausdrücklich (die Tür sagt es ihm als Wort); ohne ihn verweigert die Tür jeden fremden lebenden Blob
const aufWort = () => (opt("--auf") ? { auf: String(opt("--auf")) } : {});
// das Wort des Rufers für den kalten Weg (ankunft2, A23 Lauf 2): ohne `--kalt` lädt kein Tausch die geteilte Welt (`zugKaltUrteil`, die Tür)
const kaltWort = () => (hat("kalt") ? { kaltWort: true } : {});
// die BEENDETEN Halter, die dieses Gerät kennt (A63, `zugSperre`): je fremdem Halter der Tür sein Transkript (`platzTot`) oder seine Marke
// `werkbank-heim-ende.json` nach seinem Tausch (`endeVon`) — die Tür kennt nur die ihres Geräts, der Rufer bringt die seines mit
function totWort(akt0, jetzt = Date.now()) {
    const L = (akt0 && akt0.fremd) || [];
    if (!L.length) return {};
    let E = new Map();
    try {
        // (platz8, A134 (1)+(4)) die Marke eines FORTGESETZTEN Platzes ist kein Ende: arbeitet sein Transkript (`transkriptWach`), weckt es
        // ihn — bis hier fiel sein Zug über die alte Marke, und ein Nachbar überlagerte seine Datei (stamm/stoff-material.js, 15.12.)
        const B = require("./brief.cjs");
        E = B.endeVon(root, [], jetzt, B.transkriptWach(L.map((h) => h.autor), jetzt));
    } catch {
        /* ohne Marken zählt das Transkript allein */
    }
    // je Halter sein Ende mit Zeit (`vorS`): das Transkript, das endete oder schweigt (sein letzter Satz), sonst die Heim-Ende-Marke —
    // ob es nach seinem letzten Akt kam, entscheidet `zugSperre` an der Tür (wer geweckt wieder tauschte, lebt)
    const tot = [...new Set(L.filter((h) => !h.tuer).map((h) => h.autor))].map((a) => ({ autor: a, um: platzEndeUm(a, jetzt) || E.get(a) || 0 })).filter((t) => t.um > 0).map((t) => ({ autor: t.autor, vorS: Math.max(0, Math.round((jetzt - t.um) / 1000)) })); // prettier-ignore
    return tot.length ? { tot } : {};
}
// (rein bis auf das Transkript) wann und warum der Platz eines Machers endete → { um, grund } | null (lebt er, null); `e` der Stand der
// Tür (wer auf seine Landung wartet, lebt) — die Pacht der Tür fällt mit diesem Grund (`gliedEndet`, scripts/lib/tuer-wege.cjs)
function platzEndeGrund(a, jetzt = Date.now(), e = null) {
    try {
        const P = require("./platz-leben.cjs");
        const t = P.platzVon(a, jetzt);
        const u = t && P.platzLebt(t, jetzt, e);
        return u && !u.lebt ? { um: t.ms, grund: u.grund } : null;
    } catch {
        return null;
    }
}
const platzEndeUm = (a, jetzt = Date.now()) => (platzEndeGrund(a, jetzt) || { um: null }).um;
async function tauschAus({ buch, zeile, akt0, weltKopf, mit = [], wort = null, zugDateien = null }) {
    const zurueck = hat("zurueck");
    if (zurueck && opt("--aus") != null) throw new Absage("tausch: --aus und --zurueck schließen einander aus");
    // JE DATEI (werk29): eine Datei eines Kerns beim Namen reist allein (der Rest des Kerns bleibt, wie die Welt ihn trägt); der Kern beim
    // Namen trägt seine Dateien — bis hier trug `tausch foundry-core.js --aus .` die ganze Zeile phyto aus dem Baum, samt fremder Fassungen
    const datei = !buch && zeile && wort && wort !== zeile.id ? zeile.scripts.find((x) => x === path.basename(String(wort))) || null : null;
    // DER ZUG AUS KERN UND BUCH (zug1): `zugDateien` trägt jede Datei des Zugs — die Tür reiht sie (`zugOrdnung`) und tauscht sie in EINEM Akt
    const dateien = [...(zugDateien || (buch ? [buch, ...mit] : datei ? [datei] : zeile.scripts))];
    const M0 = jsonLesen("cores.manifest.json");
    const mitKern = dateien.some((d) => M0.some((c) => c.scripts.includes(d)));
    // DIE NAHT DES TAUSCHS SELBST (`kaltBuecher`) geht nie heiß — der Rufer sagt es, die Tür lädt kalt mit der Fracht (`kaltTauschen`)
    const kaltD = dateien.filter((d) => kaltBuecher().includes(d));
    const quelle = zurueck ? null : tauschAusBaum(opt("--aus"), root);
    const baum = quelle ? path.basename(quelle) : null;
    const texte = {};
    for (const d of quelle ? dateien : []) {
        const p = path.join(quelle, d);
        if (!fs.existsSync(p)) throw new Absage(`tausch --aus: ${d} fehlt im Baum ${baum} — eine neue Datei lädt kalt, kein heißer Tausch`);
        texte[d] = fs.readFileSync(p, "utf8");
    }
    // trägt der Baum ein anderes Manifest als die Welt, reist es mit (ein Kern, der eine Datei mehr nennt, braucht es)
    if (quelle && (zeile || mitKern)) {
        const m = fs.readFileSync(path.join(quelle, "cores.manifest.json"), "utf8");
        if (werkBlob(Buffer.from(m, "utf8")) !== gitKennung(`${weltKopf}:cores.manifest.json`)) texte["cores.manifest.json"] = m; // prettier-ignore
    }
    const was = `tausch ${zugDateien ? dateien.join(" ") : buch || datei || zeile.id} ${zurueck ? "--zurueck" : `--aus ${baum}`}`;
    // DER KALTE WEG STEHT VOR DER TÜR (ankunft2, A23 Lauf 2, `zugKaltUrteil`; OMEN 9.12. 18:56): eine Studio-Seite, die die Welt nicht lädt,
    // reist nie im Zug der Welt; ein Zug, der kalt lädt, nennt jede Datei mit ihrem Grund und geht nur mit dem Wort `--kalt` — sonst nimmt
    // er keine Tür. Die Tür urteilt mit derselben Funktion noch einmal (ein Rufer älteren Codes)
    // (A136) das Urteil reist mit dem Zug zur Tür (`kalt` im Akt): eine Tür älteren Codes, die den Grund nicht selbst fände, lädt mit ihm
    // kalt, statt den Zug heiß zu tauschen (Akt 8652 an :4851: `--kalt` gesagt, die Tür tauschte heiß, der Leib blieb der des Boots)
    let kaltZug = null;
    if (!zurueck) {
        const K = require("./git-frage.cjs").gitFrageSync(root);
        const lies = (d) => (K.inhalt(`${weltKopf}:${d}`) || K.inhalt(`HEAD:${d}`) || "").toString("utf8");
        const html = lies("index.html");
        const nahtW = lies(TAUSCH_NAHT);
        // (A120) die Seite der Welt samt ihren Modulen (`weltStudioSeiten(html, lies)`): ein Bauer unter worlds/, den ein Buch der Welt beim
        // Pfad lädt, tauscht die Brücke als Modul (`_seitenModul`) — kein Buch reist mit, keine Adresse wird umgeschrieben
        const KU = zugKaltUrteil({ dateien: Object.keys(texte), texte, manifest: texte["cores.manifest.json"] ? JSON.parse(texte["cores.manifest.json"]) : M0, naht: kaltBuecher(null, nahtW), seite: weltStudioSeiten(html, (d) => (texte[d] !== undefined ? texte[d] : lies(d))), teil: seitenTeile(null, nahtW) }); // prettier-ignore
        const ohne = (l) => [...new Set(dateien)].filter((d) => !l.some((x) => x.datei === d));
        if (KU.fremd.length) throw new Absage(`tausch: ${zugKaltText(KU.fremd)} — keine Tür genommen; der Zug der Welt ohne sie: \`tausch ${ohne(KU.fremd).join(" ")} --aus ${baum}\``, { hilfe: "" }); // prettier-ignore
        if (KU.kalt.length && !hat("kalt")) kaltNein(`${was}: die Welt lüde KALT — ${zugKaltText(KU.kalt)} — keine Tür genommen; das Wort, das sie lädt: \`${was} --kalt\` (die Welt der Tür lädt EINMAL mit genau deinen Blobs, jede Ankunft dort beginnt neu)`); // prettier-ignore
        if (KU.kalt.length) console.log(`KALT MIT WORT (--kalt): ${zugKaltText(KU.kalt)} — die Welt der Tür lädt EINMAL mit genau diesen Blobs`);
        if (KU.kalt.length) kaltZug = zugKaltText(KU.kalt);
    }
    // die Reihe des Zugs VOR der Tür (dieselbe Funktion, die die Tür fährt): Kerne → Pflicht → Bücher; ein Kern, der nur kalt reist, steht beim
    // Namen; der Rückweg (A23) geht sie rückwärts — Bücher, Kerne, Naht
    if (zugDateien) {
        const O = zugOrdnung(dateien, M0, { texte, zurueck });
        console.log(`ZUG${zurueck ? " ZURÜCK" : ""} ${O.reihe.map((d, i) => (i === O.pflicht && O.kerne.length && O.buecher.length ? `PFLICHT → ${d}` : d)).join(" → ")} — EIN Akt${O.kalt.length && !zurueck ? ` · ${O.kalt.join(", ")} reist nur kalt (Bindungen auf oberster Ebene): die Welt lädt EINMAL mit dem ganzen Zug` : ""}`); // prettier-ignore
    }
    // DER MISCHSTAND VOR DEM RUF (ankunft2, A23; :4496 9.12. ≈ 18:18 — phyto-wald.js und phyto-core.js aus einem Baum, stamm/vegetation-streu.js
    // von der Linie, die Ankunft hing 127 s): was der Zug NICHT trägt, aber mit ihm lebt, steht beim Namen, bevor er wirkt
    if (!zurueck) {
        const anders = quelle ? baumAnders(quelle, weltKopf, M0) : [];
        for (const z of zugMischstand({ dateien: Object.keys(texte), manifest: M0, baumAnders: anders, lebend: akt0.fremd || [], ich: autorName() })) console.log(z);
    }
    // DAS GLIED VOR DER TÜR (platz7, A23 Lauf 3, `zugGliedUrteil`; OMEN 9.12. 17:10): liest eine Datei des Zugs eine Funktion eines Kerns, die die
    // Welt nicht trägt, oder nimmt ein Kern des Zugs eine, die die Welt noch liest, nimmt der Zug keine Tür — Glied, Leser:Zeile, Träger, Griff
    if (!zurueck && quelle) {
        const GL = zugGliedLesen({ texte, weltKopf, manifest: texte["cores.manifest.json"] ? JSON.parse(texte["cores.manifest.json"]) : M0, quelle, tausch: akt0.tausch || [] }); // prettier-ignore
        const G = zugGliedUrteil(GL);
        if (G.length) {
            const mit = [...new Set([...Object.keys(texte).filter((d) => d !== "cores.manifest.json"), ...G.filter((g) => g.art === "fehlt").map((g) => g.traeger)])]; // prettier-ignore
            throw new Absage(`tausch: ${zugGliedText(G)} — keine Tür genommen (${GL.ms} ms)${G.some((g) => g.art === "fehlt") ? `; der Zug mit seinem Glied: \`tausch ${mit.join(" ")} --aus ${hat("gast") ? "." : baum}\`` : "; trag den Leser mit, der es nicht mehr liest, oder lass das Glied im Kern"}`, { hilfe: "" }); // prettier-ignore
        }
        const nerv = zugGliedNerv({ glied: G, frei: true, autor: autorName() });
        if (nerv) throw new Absage(nerv, { hilfe: "" });
        console.log(`GLIED: ${GL.namen} neue Lesungen und genommene Funktionen gegen ${Object.keys(GL.welt).length} Dateien der Welt geprüft, keines reißt (${GL.ms} ms)`); // prettier-ignore
    }
    // der Reflex und das Delta der Strömung urteilen über DIESEN Baum (sein Feld ist der Baum des Rufers); aus einem fremden Baum schweigen sie
    const eigen = quelle === root;
    rufGlied("Texte");
    // der Reflex beginnt nach dem Bild (A31b, `unterStimme` startet ihn nach der Stimme nachher) — `gestartet` hält ihn für den Fehlerweg
    let gestartet = null;
    const reflex = eigen ? () => (gestartet = Object.assign(reflexStart(dateien), { was })) : null;
    const getragen = (d) => [...(akt0.tausch || [])].reverse().find((t) => t.datei === d)?.blob || gitKennung(`${weltKopf}:${d}`); // prettier-ignore
    const kann = eigen ? stromKann(dateien.map((d) => tauschDiff(getragen(d), d)).join("\n")) : null;
    const namen = dateien.map((d) => path.basename(d).replace(/\.js$/, ""));
    const leitern = eigen ? urteilLeitern(dateien.map((d) => ausDatei(path.join(root, d)))) : null;
    rufGlied("Diff und Leitern");
    const last = { ...(zugDateien ? { datei: dateien[0], mit: dateien.slice(1) } : buch ? { datei: buch, ...(mit.length ? { mit } : {}) } : datei ? { kern: zeile.id, datei } : { kern: zeile.id }), ...(zurueck ? { zurueck: true } : { texte, blobe: frachtBlobe(texte), aus: { baum } }), ...aufWort(), ...totWort(akt0), ...kaltWort(), ...(kaltD.length ?{ kalt: `${kaltD.join(", ")}: die Naht des Tauschs selbst (stamm/studio-bruecke.js stammTausch)` } : kaltZug ? { kalt: kaltZug } : {}) }; // prettier-ignore
    // DER BELEG IM ABNAHME-BUCH (A23: EINMAL, sobald die Welt den Zug trägt — auch wenn die Strömung danach ROT endet, `unterStimme` vorEnde):
    // der Tausch selbst (ohne Bild — `lande` will das Bild danach, `blick`/`bild`/`schau -- bild`)
    let gebucht = false;
    const belegBuchen = (o) => {
        if (gebucht || !o || o.fehler) return;
        gebucht = true;
        // die Kennung der getauschten Änderung (werk 5) trägt den Tausch über ein Umsetzen auf eine weitergelaufene Linie
        // `lebt` (werk20): lebte das Bild nach dem Tausch — jede Naht sagt „zeichnet“ (stamm/studio-bruecke.js), sonst nein; kalt (werk29)
        // trägt die Zeile den Grund und die Blobs der neuen Seite, das Bild danach urteilt (`tauschBeleg`)
        const z = tauschBeleg(o, { zurueck, port: PORT, weltKopf, baum });
        abnahmeBuchen({ ...z, ...(!zurueck && { patch: abnahmePatchGetauscht(z.traegt, weltKopf) }) });
        if (o.kalt) console.log(`  ABNAHME-BUCH: kalter Tausch ${Object.entries(z.traegt).map(([d, b]) => `${d} ${String(b).slice(0, 8)}`).join(", ")} — \`lande\` nimmt ihn mit dem Bild danach`); // prettier-ignore
        if (o.stimmeRot) console.log(`  ABNAHME-BUCH: der Zug steht in der Welt, mit ${o.stimmeRot.length} Rot der Strömung im Beleg — \`lande\` sieht beides`); // prettier-ignore
    };
    const o = await unterStimme(was, () => rufe("/tausch", last), reflex, kann, namen, leitern, belegBuchen).catch(async (e) => {
        if (gestartet) await gestartet.bericht;
        throw e;
    });
    if (o.fehler || (o.alt && o.alt.length)) {
        const ab = tuerAbsage(o);
        if (ab.json) console.log(JSON.stringify(o, null, 1));
        if (ab.grund) throw new Absage(ab.grund);
        process.exit(1);
    }
    belegBuchen(o);
    // (Koordinator 14.12., A134 Lauf 3: die OMEN stand 6 Köpfe hinter der Linie, 2629d7de28 lag schon auf ihr) DIE TÜR ÄLTEREN CODES: das
    // Zurückstellen im Baum der Tür sitzt im Prozess der Tür (werkbank-starte.cjs) — eine Tür, deren Folge AM WIP hält, zieht den Kopf nie,
    // der es ihr brächte. Antwortet sie ohne `baum`, stellt der RUFER die genannten Dateien zurück, wenn der Baum der Tür an seinem Gerät
    // liegt: der EINE Arbeitsbaum des Klons, der kein Gast und kein Werktisch eines Machers ist (kein Heim mit `macher`) und eine genannte
    // Datei schmutzig trägt. Zwei Kandidaten = keiner (die Zeile nennt sie). Band: git-worktree(1) `list --porcelain` nennt jeden
    // Arbeitsbaum mit Pfad; Soll Köpfe der Tür hinter der Linie nach dem Griff 0.
    if (zurueck && !o.baum) {
        const fsR = require("fs");
        const cp = require("child_process");
        const g = (cwd, ...a) => { const r = cp.spawnSync("git", a, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, windowsHide: true }); return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" }; }; // prettier-ignore
        const namen = [...new Set(dateien.filter((x) => typeof x === "string" && x))];
        const hier = path.resolve(root).toLowerCase();
        const gitDir = (b) => path.resolve(b, g(b, "rev-parse", "--git-dir").stdout.trim());
        const werktisch = (b) => { try { return !!JSON.parse(fsR.readFileSync(path.join(gitDir(b), "werkbank-heim.json"), "utf8")).macher; } catch { return false; } }; // prettier-ignore
        const kandidaten = !namen.length || !/^:\d+$/.test(String(tuerOrt("/tausch"))) ? [] : g(root, "worktree", "list", "--porcelain").stdout.split("\n").filter((z) => z.startsWith("worktree ")).map((z) => path.resolve(z.slice(9).trim())).filter((b) => b.toLowerCase() !== hier && !/^gast-/i.test(path.basename(b)) && !werktisch(b)); // prettier-ignore
        // der Baum der Tür trägt ihr Tagebuch (`artifacts/werkbank/tuer-<port>-letzte.json`, die Tür schreibt es je Akt): unter mehreren
        // Bäumen ist es der EINE, dessen Tagebuch dieser Akt eben schrieb (jünger als 5 min) — OMEN 14.12.: sechs Bäume, einer die Tür
        const tagebuch = (b) => { try { return fsR.statSync(path.join(b, "artifacts", "werkbank", `tuer-${String(tuerOrt("/tausch")).slice(1)}-letzte.json`)).mtimeMs; } catch { return 0; } }; // prettier-ignore
        const frisch = kandidaten.filter((b) => Date.now() - tagebuch(b) < 300000);
        if (frisch.length === 1) {
            const b = frisch[0];
            const ort = path.join(gitDir(b), "werkbank-wip");
            const bz = zurueckImBaum(namen, { git: (...a) => g(b, ...a), autor: process.env.WERKBANK_AUTOR || "?", ablegen: (n, t) => (fsR.mkdirSync(ort, { recursive: true }), fsR.writeFileSync(path.join(ort, n), t), path.join(ort, n)) }); // prettier-ignore
            for (const x of bz.zurueck) console.log(`BAUM DER TÜR ${b}: ${x.datei} auf HEAD (der Rufer, die Tür fährt älteren Code), WIP in ${x.wip}`);
            for (const x of bz.fehler) console.log(`BAUM DER TÜR ${b}: ${x}`);
            // DIE LOSE DATEI (OMEN 14.12. 18:17: nach dem WIP hielt git selbst — „untracked working tree files would be overwritten by merge“):
            // eine unverfolgte Datei, die die Linie NEU bringt, hält jeden Zug der Folge; sie geht beiseite (nie gelöscht) nach
            // <git-dir>/werkbank-wip/lose-<zeit>/<pfad>. Band: git-merge(1) bricht vor dem Zug ab, solange eine solche Datei liegt.
            const bringt = new Set(g(b, "diff", "--name-only", "--diff-filter=A", "HEAD", "origin/welt").stdout.split("\n").map((d) => d.trim()).filter(Boolean)); // prettier-ignore
            const lose = g(b, "ls-files", "-o", "--exclude-standard").stdout.split("\n").map((d) => d.trim()).filter((d) => bringt.has(d));
            const lager = path.join(ort, `lose-${new Date().toISOString().replace(/[:.]/g, "-")}`);
            for (const d of lose) {
                try {
                    fsR.mkdirSync(path.dirname(path.join(lager, d)), { recursive: true });
                    // kopieren, dann lösen: Baum und git-dir liegen an der OMEN auf zwei Laufwerken (rename → EXDEV)
                    fsR.copyFileSync(path.join(b, d), path.join(lager, d));
                    fsR.unlinkSync(path.join(b, d));
                } catch (e) {
                    console.log(`BAUM DER TÜR ${b}: ${d} ließ sich nicht beiseitelegen (${String(e.message).slice(0, 120)})`);
                }
            }
            if (lose.length) console.log(`BAUM DER TÜR ${b}: ${lose.length} lose Datei(en), die die Linie neu bringt, beiseite nach ${lager} (${lose.slice(0, 6).join(", ")})`);
        } else if (kandidaten.length) console.log(`BAUM DER TÜR offen: ${frisch.length} von ${kandidaten.length} Arbeitsbäumen tragen ein frisches Tagebuch der Tür (${kandidaten.map((b) => path.basename(b)).join(" · ")}) — keiner angefasst`); // prettier-ignore
    }
    const fremd = (o.bauten || []).filter((x) => x.fremd);
    // KALT (werk29, `kaltTauschen`): der Grund, das EINE Laden mit den Blobs des Tauschs und was die neue Seite an ihrer Adresse liest
    if (o.kalt) console.log(`TAUSCH KALT: ${o.kalt} — die Welt lud EINMAL neu mit genau diesen Blobs (die kalte Fracht der Tür); die Seite liest ${Object.entries(o.seite || {}).map(([d, b]) => `${d} ${String(b).slice(0, 8)}`).join(" · ") || "nichts"}${o.ankunft ? ` · Ankunft ${JSON.stringify(o.ankunft).slice(0, 160)}` : ""} — ein \`bild\` belegt sie für \`lande\``); // prettier-ignore
    console.log(`TAUSCH ${o.kalt ? "KALT " : "HEISS "}${zurueck ? "ZURÜCK auf den Kopf der Welt" : `AUS ${baum}`} an ${tuerOrt("/tausch")}:${(o.bauten || []).map((x) => `${x.datei} ${String(x.blob).slice(0, 8)}${x.fremd ? " (fremd)" : ""}`).join(" · ")} · ${(o.stehtMs / 1000).toFixed(1)} s`); // prettier-ignore
    if (o.zugFiel) console.log(`  ${o.zugFiel}`);
    if (o.zugNerv) console.log(`  ${o.zugNerv}`);
    if (o.schritte) console.log(`  SCHRITTE ${o.schritte.map(schrittText).join(" · ")}`);
    // WAS DER TAUSCH NEU ABLEITETE (umbau2 9.12.): je Kern die Zeile seiner Leser (`abgeleitet` aus kernTausch — „Gestalt gleich“, „n Leiber
    // stehen, m neu gebaut“) in der Antwort des Machers; bis hier stand sie nur im Puffer der Seite (50 Zeilen, binnen Sekunden verdrängt)
    for (const z of (o.zug || []).filter((z) => z.abgeleitet && z.abgeleitet.length)) console.log(`  ABGELEITET ${z.kern}: ${z.abgeleitet.join(" · ")}`); // prettier-ignore
    const naht = o.naht || [];
    console.log(`  NAHT ${naht.length ? naht.map((u) => `${u.was || "?"}: ${u.urteil}${u.bilder != null ? ` (${u.rufe}/${u.bilder} Bilder mit Rufen, Boden ${u.bodenVor} → ${u.boden})` : u.grund ? ` (${u.grund})` : ""}`).join(" · ") : "ohne Urteil (die Welt zeichnete in der Frist kein Bild)"}`); // prettier-ignore
    if (o.bild && o.bild.nachMs != null) console.log(`  BILD ${o.bild.vorMs != null ? `${o.bild.vorMs.toFixed(1)} → ` : ""}${o.bild.nachMs.toFixed(1)} ms je Bild (Median, ${o.bild.bilder} Bilder nach dem Tausch${ableitungZeile(o.bild.ableitung)}) — die Wache blieb unter dem Band (Schritt der gezeichneten Bilder über ${TAUSCH_BAND.toleranz} × davor, 98 %, und über ${TAUSCH_BAND.ms} ms)`); // prettier-ignore
    if (fremd.length) console.log(`  BLEIBT: die Welt läuft mit ${fremd.map((x) => x.datei).join(", ")} aus ${baum}, bis du \`tausch ${buch || zeile.id} --zurueck\` rufst oder landest — ein Neu-Laden spielt ihn wieder ein (die Geschichte der Tür); jede Antwort der Tür nennt es`); // prettier-ignore
    rufGlied("Antwort");
    // DAS STUDIO DIESES BAUMS tauscht mit (sein Halter liest den Baum selbst; ein Rücktausch der Welt lässt es beim Baum)
    if (quelle && !zurueck) {
        let studio = null;
        for (let t = STUDIO_TUEREN.von; t <= STUDIO_TUEREN.bis && !studio; t++) {
            const s = await studioAkt(t, 1500);
            if (s && s.baum === baum && s.studio) studio = { tuer: t, name: s.studio };
        }
        if (!studio) console.log(`  STUDIO: kein Studio des Baums ${baum} an den Türen ${STUDIO_TUEREN.von}–${STUDIO_TUEREN.bis} — die Welt allein trägt den Tausch`);
        else {
            const so = await studioRuf(studio.tuer, "/studio", { name: studio.name, verb: "tausch" }).catch((e) => ({ fehler: e.message }));
            if (typeof so.fehler === "string") console.log(`  STUDIO :${studio.tuer} ${studio.name}: der Tausch fiel — ${so.fehler}`);
            else console.log(`  STUDIO :${studio.tuer} ${studio.name}: ${studioZugZeilen(so.zug).join(" | ").slice(0, 400)}`);
        }
    }
    rufGlied("Studio");
    if (naht.some((u) => u.urteil === "HALB")) process.exitCode = 1;
}
// DER BELEG EINES BILDS AUS DEM LAUFENDEN SPIEL (huelle 7.12., Abnahme-Buch `landeAbnahme`): ein grünes Bild (`bild`, `schau -- bild`)
// mit seinem `*.abnahme.json`, während die Welt Blobs DIESES Autors trägt (`traegtVon`: je Datei sein Tausch als letzter) — die Zeile
// belegt sie für `lande` wie die Probe mit Bild, nur aus dem Spiel, das weiterläuft. Ohne eigenen Tausch schreibt es nichts
// DIE NAHT AM HORIZONT (ferne2 8.12., `bild … --naht x0,x1,y0,y1` und `probe … -- bild … --naht …`, Anteile des Bilds): der Rufer liest
// das gespeicherte Bild und nennt den größten Luma-Sprung je Zeile im Fenster (abnahme-urteil `nahtLuma`) — ein Himmel aus EINER Luft
// steigt glatt, ein Balken springt (Markt Daetert 8.12.: 61,6 %)
function nahtZeile(datei) {
    const f = opt("--naht");
    if (!f || typeof f !== "string" || !datei || !fs.existsSync(datei)) return;
    const px = AU.pngLesen(fs.readFileSync(datei));
    const n = AU.nahtLuma(px.u8, px.W, px.H, f.split(",").map(Number));
    if (n) console.log(`  NAHT ${f}: Luma-Sprung ${n.sprung} % in Zeile ${n.zeile} · Knick ${n.knick} % in Zeile ${n.knickZeile} (Mittel ${n.mittel}, Profil ${n.profil.join(" ")})`);
}
// DER FARBTON DER FLECKEN (licht4 8.12., `bild … --fleck "gras=0.3,0.9,0.03;saeule=0.43,0.5,0.02"`): je Fleck Oklab L · C · h am
// gespeicherten Bild (abnahme-urteil `fleckOklab`) — die Buntheit, mit der eine Farbe kippt, als Zahl statt als Wort
function fleckZeile(datei) {
    const f = opt("--fleck");
    if (!f || typeof f !== "string" || !datei || !fs.existsSync(datei)) return;
    const px = AU.pngLesen(fs.readFileSync(datei));
    const je = f.split(";").map((t) => {
        const [name, w] = t.includes("=") ? t.split("=") : ["", t];
        const o = AU.fleckOklab(px.u8, px.W, px.H, w.split(",").map(Number));
        return o ? `${name || w}: L ${o.L} · C ${o.C} · h ${o.h}° · sRGB ${o.srgb.join(",")}` : `${name || w}: kein Pixel`;
    });
    console.log(`  FLECK (Oklab): ${je.join(" | ")}`);
}
// DIE SENKUNG DES HORIZONTS (horizont1 9.12., Karte 2 planet.geologie.platten#3: `bild px py pz lx ly lz --fov f --horizont`, die Achse
// waagrecht): der Leser des Kerns (planet-core `horizontImBild`) liest die Linie im gespeicherten Bild, das Gesetz ist die Tangente aus dem
// EINEN Radius des Planeten der Welt (`_sonnenAnker.koerper.radiusKm`) bei der Augenhöhe über ihrem Meer (py − waterLevel). Dazu die
// Probe des Kerns: der Leser an gemalten Bildern, der flache Mutant, der Nerv `horizontHaelt` gereizt und still
// DER BILDWINKEL STEHT NEBEN DEM BILD (platz6 B14a; Hartley & Zisserman 2004: f = (H/2)/tan(fov/2) — die Kimm 3,209° aus 10 km,
// gelesen mit einem Hand-fov 34,2 statt der 30 der Kamera, gab 3,683°): die abnahme.json des Bildes trägt pose.fov, ohne sie keine Zahl
function bildPoseLesen(datei) {
    const f = String(datei).replace(/\.png$/i, "") + ".abnahme.json";
    const j = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null;
    const p = j && (j.pose || j.kamera);
    const fov = Number(p && p.fov);
    if (!(fov > 0 && fov < 180)) throw new Absage(`--horizont: ${path.basename(String(datei))} trägt keine abnahme.json mit pose.fov — der Bildwinkel steht neben dem Bild, nie in der Hand`); // prettier-ignore
    return { fov, ort: Array.isArray(p.ort) ? p.ort.map(Number) : null, blick: Array.isArray(p.blick) ? p.blick.map(Number) : null };
}
// DIE KANTE AM BODEN (rein, werkzeug2 11.12., B14a): ein Strahl `grad` unter der Waagrechten aus h km über der Kugel R trifft sie in
// t = (R+h)·k/(sin a + √(sin² a − k)), k = 1 − (R/(R+h))² (Strahl-Kugel-Schnitt wie feldPanorama), die Kimm liegt √((R+h)² − R²) fern
// (Bowditch 2002: 10 km → 357 km). Liegt die Kante im Bild VOR der Kimm, zeigt das Bild den Boden dahinter nicht — das misst
// die Luft (Extinktion), nicht den Bildwinkel (Vorversuch Studio kimm: fov 30 / 34,2 → 0,009 / 0,013°).
function horizontKanteKm(R, hKm, grad) {
    const Rh = R + hKm;
    const k = 1 - (R / Rh) ** 2;
    const s = Math.sin((grad * Math.PI) / 180);
    const kimmKm = Math.sqrt(Rh * Rh - R * R);
    if (!(hKm > 0)) return null;
    if (!(s * s >= k)) return { kanteKm: kimmKm, kimmKm }; // der Strahl streift über die Kugel: die Kante IST die Kimm
    return { kanteKm: (Rh * k) / (s + Math.sqrt(s * s - k)), kimmKm };
}
// DIE FARBE AN DER KIMM (rein, werkzeug2 11.12., B14c; Hoffman & Preetham 2002: L = L0·F_ex + L_in(∞)·(1 − F_ex) — bei τ ≥ 5 trägt der
// Boden e^−5 = 0,7 %, der Boden an der Kimm IST die Luft der Richtung, er steht ohne Kante unter dem Himmel; CIEDE2000, Sharma 2005: ≤ 2
// kaum sichtbar): je Bildzeile im Band ± 1° um die Kimm des Gesetzes (`zeile`, `pxGrad` Pixel je Grad) die Lab-Mitte über die inneren
// 80 % der Breite. Kimm-Farbe = ΔE00 der Zeile 2 px unter der Kimm gegen die Zeile 0,5° über ihr · Sprung = größter ΔL* zweier
// Nachbarzeilen · Streifen = Zeilen, deren p95 des ΔL* zweier Nachbar-Pixel über 3 liegt (dieselbe Schwelle wie der Sprung) ·
// `nah` = die Lab-Mitte der Zeilen 85–95 % (der Boden mit dem kürzesten Weg im Bild), für den Vergleich gegen ein Vorher.
// Endet der gezeichnete Boden VOR der Kimm (`kante`, die Linie des Lesers unter der des Gesetzes: 10 km, Tag, 0,45° = 145 km), liest
// der Boden die Zeile 2 px unter der Kante — der Boden am Ende der Sicht, nicht der Himmel zwischen Kante und Kimm.
function kimmFarbe(u8, W, H, zeile, pxGrad, K, kante = null) {
    const [x0, x1] = [Math.floor(W * 0.1), Math.ceil(W * 0.9)];
    const zeileLab = (y) => {
        const s = [0, 0, 0];
        let streu = [], vorL = null; // prettier-ignore
        for (let x = x0; x < x1; x++) {
            const i = 4 * (y * W + x);
            const l = K.lab(u8[i], u8[i + 1], u8[i + 2]);
            for (let k = 0; k < 3; k++) s[k] += l[k];
            if (vorL != null) streu.push(Math.abs(l[0] - vorL));
            vorL = l[0];
        }
        streu = streu.sort((a, b) => a - b);
        return { lab: s.map((v) => v / (x1 - x0)), p95: streu[Math.floor(streu.length * 0.95)] || 0 };
    };
    const band = Math.max(2, Math.round(pxGrad));
    const zk = Math.round(zeile);
    const zeilen = [];
    const zu = Math.max(zk, kante != null ? Math.round(kante) : zk) + band;
    for (let y = Math.max(0, zk - band); y <= Math.min(H - 1, zu); y++) zeilen.push(zeileLab(y));
    let sprung = 0;
    for (let i = 1; i < zeilen.length; i++) sprung = Math.max(sprung, Math.abs(zeilen[i].lab[0] - zeilen[i - 1].lab[0]));
    const mitte = (ys) => ys.map(zeileLab).reduce((s, z) => s.map((v, k) => v + z.lab[k] / ys.length), [0, 0, 0]);
    const boden = zeileLab(Math.min(H - 1, Math.round(kante != null && kante > zeile ? kante : zeile) + 2)).lab;
    const himmel = zeileLab(Math.max(0, zk - Math.round(0.5 * pxGrad))).lab;
    const nahYs = [];
    for (let y = Math.floor(H * 0.85); y < Math.floor(H * 0.95); y += 4) nahYs.push(y);
    return { dE00: K.de00(boden, himmel), sprung, streifen: zeilen.filter((z) => z.p95 > 3).length, n: zeilen.length, boden, himmel, nah: mitte(nahYs) };
}
async function horizontZeile(datei, pose) {
    if (!(argv.includes("--horizont") || argv.includes("--kimm")) || !datei || !fs.existsSync(datei)) return;
    const P = require("../../planet-core.js");
    const [py, ly] = [Number(pose[1]), Number(pose[4])];
    const dx = Math.hypot(Number(pose[3]) - Number(pose[0]), Number(pose[5]) - Number(pose[2]));
    const nick = (Math.atan2(ly - py, dx) * 180) / Math.PI;
    const { fov } = bildPoseLesen(datei);
    const w = await rufe("/lesen", { code: "return { R: r._sonnenAnker ? r._sonnenAnker.koerper.radiusKm : null, meer: r.state.waterLevel }" }); // prettier-ignore
    const welt = (w && (w.ergebnis || w.wert || w)) || {};
    if (!(welt.R > 0)) throw new Absage(`bild --horizont: der Planet der Welt nennt keinen Radius (${JSON.stringify(welt).slice(0, 120)})`);
    const px = AU.pngLesen(fs.readFileSync(datei));
    const Y = new Float32Array(px.W * px.H);
    for (let i = 0; i < Y.length; i++) Y[i] = 0.2126 * px.u8[4 * i] + 0.7152 * px.u8[4 * i + 1] + 0.0722 * px.u8[4 * i + 2];
    const L = P.horizontImBild(Y, px.W, px.H, fov, nick);
    const hKm = (py - welt.meer) / 1000;
    const soll = (-P.horizontSenkung(welt.R, hKm) * 180) / Math.PI;
    const pr = P.horizontProbe(welt.R);
    const g = (x, n = 3) => (x == null ? "—" : x.toFixed(n).replace(".", ","));
    console.log(`  HORIZONT bei Auge ${g(hKm, 3)} km über dem Meer (R ${welt.R} km, Sichtfeld ${fov}°, Achse ${g(nick, 2)}°): im Bild ${L ? g(L.grad) : "—"}° (Zeile ${L ? g(L.zeile, 1) : "—"}, Streuung ${L ? g(L.streuungGrad, 3) : "—"}° über ${L ? L.baender : 0} Bänder) · Gesetz acos(R/(R+h)) ${g(soll)}° · horizont_senkung_bild_abw_grad ${L ? g(Math.abs(L.grad - soll)) : "—"} (Soll ≤ 0,1)`); // prettier-ignore
    const kd = L ? horizontKanteKm(welt.R, hKm, -L.grad) : null;
    if (argv.includes("--kimm")) {
        const K = require("./referenz-bogen.cjs").KERN();
        const f = px.H / 2 / Math.tan((fov * Math.PI) / 360);
        const k = kimmFarbe(px.u8, px.W, px.H, px.H / 2 - f * Math.tan(((soll - nick) * Math.PI) / 180), (f * Math.PI) / 180, K, L ? L.zeile : null);
        const vor = opt("--kimm-vor");
        const nahDe = typeof vor === "string" && fs.existsSync(vor) ? (() => { const q = AU.pngLesen(fs.readFileSync(vor)); return q.W === px.W && q.H === px.H ? K.de00(kimmFarbe(q.u8, q.W, q.H, px.H / 2, 2, K).nah, k.nah) : null; })() : null; // prettier-ignore
        const lab = (v) => v.map((x) => g(x, 1)).join("/");
        console.log(`  KIMM-FARBE an der Kimm des Gesetzes: Boden 2 px unter ihr Lab ${lab(k.boden)} gegen Himmel 0,5° über ihr ${lab(k.himmel)} — kimm_farbe_de00 ${g(k.dE00, 2)} (Soll ≤ 5) · kimm_sprung_dl ${g(k.sprung, 2)} (Soll ≤ 3) · kimm_streifen_zeilen ${k.streifen} von ${k.n} (Soll 0) · naher Boden Lab ${lab(k.nah)}${nahDe == null ? "" : ` · nah_de00_gegen_vorher ${g(nahDe, 2)} (Soll ≤ 1)`}`); // prettier-ignore
    }
    if (kd) console.log(`  HORIZONT-KANTE: der Strahl der Kante im Bild trifft die Kugel in ${g(kd.kanteKm, 0)} km, die Kimm des Gesetzes liegt ${g(kd.kimmKm, 0)} km fern — horizont_kante_vor_kimm_km ${g(kd.kimmKm - kd.kanteKm, 0)} (die Luft deckt den Boden dahinter: Glied Licht/Luft, nie der Bildwinkel)`); // prettier-ignore
    console.log(`  HORIZONT-PROBE des Kerns: Leser ±${g(pr.abwGrad, 4)}° · flacher Mutant ${g(pr.mutantAbwGrad, 2)}° ${pr.mutantAbwGrad > 0.1 ? "ROT (wie er soll)" : "GRÜN (der Leser sieht den flachen Boden nicht!)"} · Nerv horizontHaelt ${pr.nervFeuert && pr.nervStill ? "feuert gereizt, still am Planeten" : "TAUB"}`); // prettier-ignore
}
async function bildBeleg(o, pose = null) {
    const datei = o && (o.datei || (o.ergebnis && o.ergebnis.datei));
    // (A134, Akt 10237) ein Bild unter dem Tausch eines anderen zeigt fremden Code: es bucht rot, nie als Beleg
    const rot = (o && typeof o.unterFremdZeile === "string" && { rotBild: datei || null, rot: o.unterFremdZeile }) || (!datei && o && rotBildAus(o.fehler)); // prettier-ignore
    if (rot && o.unterFremdZeile) console.error(o.unterFremdZeile);
    if (rot) {
        // DAS ROTE BILD IN DAS BUCH (platz8 A134): ohne `abnahme` — es belegt nie, `lande` nennt „Bild rot: <Grund>“ statt „kein Bild“
        const akt = await rufe("/akt").catch(() => null);
        const traegt = traegtVon(akt && akt.tausch, autorName());
        if (!Object.keys(traegt).length) return;
        abnahmeBuchen({ art: "bild-rot", tuer: PORT, welt: akt.welt, rotBild: rot.rotBild, rot: rot.rot, rotTraegt: traegt });
        console.log(`  ABNAHME-BUCH ROT: ${Object.keys(traegt).join(", ")} — Bild rot: ${rot.rot} — \`lande\` nennt diesen Grund, bis ein grünes Bild denselben Blob trägt`); // prettier-ignore
        return;
    }
    if (!datei || typeof datei !== "string") return;
    // die Zeile, an der die Hand das Bild in den Baum des Rufers trägt (A60, werkbank-tuer-uebergeben.cjs wacheBefehl: BILD|BLICK <pfad>)
    console.log(`BILD ${require("path").resolve(datei)}`);
    nahtZeile(datei);
    fleckZeile(datei);
    if (pose) await horizontZeile(datei, pose);
    const abnahme = datei.replace(/\.png$/i, "") + ".abnahme.json";
    if (!fs.existsSync(abnahme)) return;
    const akt = await rufe("/akt").catch(() => null);
    const traegt = traegtVon(akt && akt.tausch, autorName());
    if (!Object.keys(traegt).length) return;
    abnahmeBuchen({ art: "bild", tuer: PORT, welt: akt.welt, bild: datei, abnahme, traegt });
    console.log(`  ABNAHME-BUCH: ${Object.entries(traegt).map(([d, b]) => `${d} ${String(b).slice(0, 8)}`).join(", ")} im laufenden Spiel, Bild ${datei}`);
}

Object.assign(WERKBANK_NAMEN, { tauschVorAn, tauschTraegtNicht, tauschTraegtNichtZeile, geschichteWahl, zugGanz, zugUeberdeckt, zugHalbNerv, kaltFrachtWandle, frachtRand, frachtRandMuster, zurueckDateien, zurueckImBaum, zugSperre, zugSperreZeile, zugFaelltZeile, zugWartet, sperrKreis, zugGlieder, zugGerissen, zugGerissenZeile, koerperText, frachtBlob, frachtBlobe, frachtBricht, frachtBrichtZeile, rueckZug, rueckFaellt, rueckLiegt, rueckLiegtZeile, tuerAbsage, zugHalbLebtNerv, platzEndeUm, platzEndeGrund,tauschBeleg, kaltTauschSelbsttest, tauschAusSelbsttest, aufWort, kaltWort, tauschAus, nahtZeile, fleckZeile, bildPoseLesen, horizontZeile, horizontKanteKm, kimmFarbe, bildBeleg }); // prettier-ignore
module.exports = { binden: () => { ({ AU, Absage, BILD_ART, GL, HL, PORT, STUDIO_TUEREN, TAUSCH_BAND, TAUSCH_NAHT, ableitungFortschritt, ableitungOffenSeite, ableitungZeile, bildNachAbleitung, wacheNachAbleitung, wacheFrist, abnahmeBuchLesen, abnahmeBuchen, abnahmePatchGetauscht, argv, ausDatei, autorName, baumAnders, fremdLebt, fremdZeile, fs, gitKennung, halterGriff, halterSperre, halterSperreZeile, hat, http, jsonLesen, kaltBuecher, kaltFrachtLaden, kaltFrachtSetzen, kaltNein, kaltVorab, landeAbnahme, opt, path, reflexStart, root, rotBildAus, rufGlied, rufe, schrittText, seitenTeile, stromKann, studioAkt, studioRuf, studioZugZeilen, tauschArgs, tauschAusBaum, tauschDiff, tauschRueckGrund, traegtVon, tuerOrt, unterStimme, urteilLeitern, weltStudioSeiten, werkBlob, zugGliedLesen, zugGliedNerv, zugGliedText, zugGliedUrteil, zugKaltText, zugKaltUrteil, zugMischstand, zugOrdnung } = WERKBANK_NAMEN); } }; // prettier-ignore
