"use strict";
// werkbank-tausch-wache-bilder.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): tauschWacheBilder · gpuUrteil · gpuSelbsttest · ableitungOffenSeite · stichSeiteSelbsttest · GPU_BAND
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { WIRKUNG_DURCH_MS, fs, gitRuf, liegenZeile, path, raumZeile, root, rufe, stichSeiteNerv, stichSeiteWahl, stichSeiteZeile } = WERKBANK_NAMEN; // prettier-ignore

// der Selbsttest (rein, ms): ein stehender Haufen liest nicht, ein wachsender liest und hebt das Hochwasser, ein ungelesener liest, der
// Nerv feuert an einem Sammler ohne Wachsen und schweigt am Wachsen; die Mutante „jeder Akt liest“ (der Stand bis A21) besteht nicht
function stichSeiteSelbsttest(wahl = stichSeiteWahl) {
    const f = [];
    const M = 1048576;
    const a = wahl(900 * M, 900 * M), b = wahl(910 * M, 900 * M), c = wahl(930 * M, 900 * M), d = wahl(null, 900 * M), e = wahl(800 * M, 900 * M); // prettier-ignore
    if (a.lesen || b.lesen) f.push(`der stehende Haufen (0 und 10 MB) liest: ${a.lesen} ${b.lesen}`);
    if (!c.lesen || c.hoch !== 930 * M) f.push(`der wachsende Haufen (30 MB) liest nicht oder hebt das Hochwasser nicht: ${JSON.stringify(c)}`);
    if (!d.lesen) f.push("der ungelesene Haufen liest nicht");
    if (e.lesen || e.hoch !== 900 * M) f.push(`der geschrumpfte Haufen liest oder senkt das Hochwasser: ${JSON.stringify(e)}`);
    if (!wahl(900 * M, undefined).lesen) f.push("die erste Lesung fällt aus");
    if (!stichSeiteNerv({ wahl: { lesen: true, wuchs: 2 * M }, ms: 412 })) f.push("der Nerv schweigt an 412 ms Sammler bei 2 MB Wachsen");
    if (stichSeiteNerv({ wahl: { lesen: true, wuchs: 30 * M }, ms: 412 }) || stichSeiteNerv({ wahl: { lesen: true, wuchs: 2 * M }, ms: 12 }) || stichSeiteNerv({ wahl: { lesen: false, wuchs: 0 }, ms: 0 }) || stichSeiteNerv()) f.push("der Nerv feuert ohne Bruch"); // prettier-ignore
    const z1 = stichSeiteZeile({ gelesen: false, wuchs: 3 * M, akte: 2 }), z2 = stichSeiteZeile({ gelesen: true, wuchs: 17 * M, akte: 4 }); // prettier-ignore
    if (!/nicht gelesen \(Haufen wuchs \+3\.0 MB seit der Lesung, Band 16 MB, 2 Akte ausgelassen\)/.test(z1) || /ließ/.test(z1)) f.push(`der ausgelassene Akt sagt nicht, was ist: „${z1}“`); // prettier-ignore
    if (!/über 4 Akte/.test(z2) || stichSeiteZeile({ gelesen: true, wuchs: 17 * M, akte: 1 }) || stichSeiteZeile(null)) f.push(`die Lesung nach ausgelassenen Akten nennt ihre Akte nicht (oder spricht ohne Grund): „${z2}“`); // prettier-ignore
    if (!/Buch der Seite nicht gelesen/.test(liegenZeile({ mb: 0, buecher: "", seite: { gelesen: false, wuchs: 0, akte: 1 } }))) f.push("die WIRKUNG des Akts trägt die Zeile der Seite nicht");
    if (wahl === stichSeiteWahl && !stichSeiteSelbsttest(() => ({ lesen: true, hoch: 0, wuchs: 0 })).length) f.push("die Mutante „jeder Akt liest“ besteht");
    return f;
}
// DIE GPU DES AKTS (treiber 1; OMEN 7.12. 03:38 · 04:27 · 04:36: drei „[Device] is lost“ an der 4851, je mit einem Fehler von nvlddmkm
// „Error occurred on GPUID: 100“ 12 s bis 153 s VOR der Meldung der Seite, nie ein TDR 4101 — eine leichte Probe von 1,55 s Haupt-Faden
// war grün, der Tod kam nach ihrem Ende, und kein Akt nannte die Arbeit, die die GPU hielt): am Ende jedes Akts fragt die Tür die
// Schlange der GPU, ob sie binnen GPU_BAND.schlangeMs leer läuft (onSubmittedWorkDone; Band: Microsoft Learn „Timeout Detection and
// Recovery“, TdrDelay 2 s je Paket), liest das verlorene Gerät (`_deviceLost`, der Wächter der Ankunft; WebGPU §„Device loss“:
// danach löst jede Abfrage, keine zeichnet) und die Meldungen „Device is lost“ im Bruch-Buch, die die Seite erst im Akt sah, und aus
// dem Buch der GPU-Aufträge (dirigent-takt `_gpuBuchLesen`) die längste Arbeit mit ihrem Inhalt. (Seite) (seit Date.now des Akts,
// fristMs) → { leer, buch, verloren, verlorenBruch }
// DAS BAND IST EHRLICH (treiber 3; OMEN 7.12.: sechs ROT „die GPU rechnet 2006–2017 ms nach dem Akt noch“ im Log der 4851 — jede war
// die abgelaufene Frist von 2000 ms, nie eine gemessene Dauer, bei 0 neuen Pipelines und an einem Tausch ohne Shader, ohne Ereignis
// 4101 und ohne device lost): TdrDelay gilt je PAKET (Microsoft Learn „Timeout Detection and Recovery“, 2 s), eine Schlange aus vielen
// kurzen Paketen über 2 s ist keine Gefahr. Das Maß gegen TdrDelay ist die längste Arbeit EINES Auftrags im Buch (`paketMs`, seine
// Quittung ab dem Ende des Auftrags davor — die obere Schranke seiner Pakete); die Schlange gesamt steht als Zeile mit echter Dauer
// in der Frist `schlangeMs` (W3C WebGPU §„onSubmittedWorkDone“: löst, wenn alles davor Abgeschickte fertig ist)
// DER AUFTRAG GEHÖRT DER GPU NUR, SOWEIT SIE IHN HIELT (treiber 3, 06:10 an der 4851: Akt 71 stand ROT mit „2329 ms, 1 Takt
// ausgesetzt“ — die Quittung lief ab dem Ende des Auftrags davor, der Akt hielt den Loop, und die Leine zählte nur EINEN Takt, an dem
// die GPU nicht nachkam): bei freiem Haupt-Faden setzt die Leine je Bild der Anzeige einen Takt aus, solange die GPU hält — die
// gehaltene Zeit ist ≈ gehalten × `taktMs` (60 Hz). Rot ist ein Auftrag ≥ paketMs nur, wenn die GPU davon mindestens die Hälfte hielt
const GPU_BAND = Object.freeze({ auftragMs: 500, paketMs: 2000, schlangeMs: 8000, taktMs: 1000 / 60 });
const GPU_DES_AKTS = async (seit, fristMs) => {
    const w = window.anazhRealm, st = w && w.state, R = st && st.renderer; // prettier-ignore
    const q = R && !R._isHeadlessNull && R.backend && R.backend.device ? R.backend.device.queue : null;
    const t = performance.now();
    const fertig = (o) => Object.assign(o, { ms: Math.round(performance.now() - t) });
    const leer = !q ? null : await Promise.race([q.onSubmittedWorkDone().then(() => fertig({ leer: true }), (e) => fertig({ leer: false, fehler: String((e && e.message) || e) })), new Promise((ja) => setTimeout(() => ja(fertig({ leer: false })), fristMs))]); // prettier-ignore
    const buch = w && typeof w._gpuBuchLesen === "function" ? w._gpuBuchLesen(seit) : null;
    const G = window.__bruchGesehen;
    const form = (z) => String(z).replace(/ \[Akt \d+ · [^\]]*\]\s*$/, "").replace(/-?\d+(?:[.,]\d+)?/g, "#");
    const verlorenBruch = (window.__bruchZeilen ? __bruchZeilen() : []).filter((z) => /device\]? is lost|device lost|DEVICE VERLOREN/i.test(z) && !((G && G.get(form(z))) < seit)).slice(0, 3); // prettier-ignore
    // die Klassen des Szenen-Passes (stamm/dirigent-regler.js `_gpuKlassenTafel`, dieselbe Tafel wie /akt.leistung.bild_kosten.gpu.klassen)
    let klassen = null;
    try { klassen = w && typeof w._gpuScheibeStand === "function" ? (w._gpuScheibeStand() || {}).klassen || null : null; } catch (e) { klassen = { fehler: String((e && e.message) || e).slice(0, 120) }; } // prettier-ignore
    return { leer, buch, klassen, verloren: st && st._deviceLost ? { grund: String(st._deviceLost), um: (buch && buch.verlorenUm) || null } : null, verlorenBruch }; // prettier-ignore
};
// die Tafel der Klassen als EINE Zeile (rein): Szene ms · benannt % · je Klasse ms (Anteil, Striche, Dreiecke), die drei Stoffe des Rests, der Preis des Bruchs
const klassenZeile = (k) => {
    if (!k) return "";
    if (k.fehler) return ` · SZENE-KLASSEN ungelesen (${k.fehler})`;
    const je = (k.je || []).map((z) => `${z.klasse} ${z.ms} ms (${Math.round(100 * z.anteil)} %, ${z.striche == null ? "?" : z.striche} Striche, ${z.dreiecke == null ? "?" : Math.round(z.dreiecke / 1000)} k Dr.)`).join(" · "); // prettier-ignore
    const rest = (k.rest_stoffe || []).map((r) => (Array.isArray(r) ? `${r[0]} ${Math.round(r[1] / 1000)} k` : String(r))).join(", ");
    return `\nSZENE-KLASSEN ${k.szene_ms} ms, benannt ${Math.round(100 * k.benannt)} % (Σ ${k.summe_ms} ms), Bruch ${k.bruch_ms == null ? "?" : k.bruch_ms} ms je Bild, ${k.laeufe_je_reihe} Läufe: ${je}${rest ? ` · Rest-Stoffe ${rest}` : ""}`; // prettier-ignore
};
// das Urteil (rein): die Zeile der Wirkung und das Rot — NUR was die Karte tötet: ein verlorenes Gerät, eine Meldung des Verlusts im
// Akt, ein einzelner Auftrag, der die GPU `paketMs` (TdrDelay) und länger hielt (die Leine setzte Takte aus); ein Auftrag über
// `auftragMs` steht ÜBER DEM BAND beim Namen (das Soll der Teilung in Scheiben); hielt er keinen Takt der Leine, wartete seine Quittung
// auf den Haupt-Faden oder den ruhenden Loop, nicht auf die GPU — so steht er da, ohne Band und ohne Rot. Die Schlange gesamt ist eine
// Zeile mit ihrer echten Dauer („leer in X ms“, oder „nach X ms noch nicht leer“ an der Frist), nie Rot
const gpuUrteil = (g, B = GPU_BAND) => {
    if (!g || g.ungelesen) return { zeile: `GPU ungelesen (${(g && g.ungelesen) || "keine Antwort"})`, rot: [] };
    const rot = [];
    const uhr = (ms) => new Date(ms).toTimeString().slice(0, 8);
    if (g.verloren) rot.push(`das GPU-Gerät ist verloren (${g.verloren.grund}${g.verloren.um ? `, seit ${uhr(g.verloren.um)}` : ""}) — die Welt zeichnet nicht mehr`); // prettier-ignore
    for (const z of g.verlorenBruch || []) rot.push(`Bruch-Buch im Akt: ${String(z).slice(0, 200)}`);
    const inhalt = (x) => `${x.dc} Aufrufe, ${(x.dreiecke / 1e6).toFixed(2)} M Dreiecke, ${x.hochMb} MB hoch, ${x.pipesNeu} neue Pipelines${x.namen && x.namen.length ? ` (${x.namen.join(", ")})` : ""}${x.neubau > 0 ? `, ${x.neubau} Neubauten im Bild (synchron)` : ""}`;
    const a = g.buch && g.buch.lang && g.buch.lang[0];
    const gpuHielt = a && a.gehalten > 0;
    const gpuMs = a ? Math.round(a.gehalten * B.taktMs) : 0;
    if (gpuHielt && a.ms >= B.paketMs && 2 * gpuMs >= a.ms) rot.push(`ein Auftrag hielt die GPU ${a.ms} ms (${a.art} #${a.nr}, ${a.gehalten} Takte ausgesetzt) — über TdrDelay ${B.paketMs} ms je Paket: ${inhalt(a)}`); // prettier-ignore
    let z =!g.buch ? "das Buch der GPU-Aufträge fehlt der Welt (ihr Stand liegt vor treiber 1)" : a ? `längste Arbeit ${a.art} #${a.nr} ${a.ms} ms${a.ms >= B.auftragMs ? (gpuHielt ? ` (die GPU hielt ${a.gehalten} Takte)` : " (kein Takt wartete auf die GPU: der Haupt-Faden oder der ruhende Loop hielt die Quittung)") : ""} — ${inhalt(a)}${gpuHielt && a.ms > B.auftragMs ? ` · ÜBER DEM BAND ${B.auftragMs} ms` : ""}${gpuHielt && a.ms >= B.paketMs && 2 * gpuMs < a.ms ? ` (die GPU hielt davon ≈ ${gpuMs} ms, den Rest der Haupt-Faden oder der gehaltene Loop — kein Paket über TdrDelay)` : ""}` : `keine Arbeit über ${g.buch.abMs || 30} ms im Akt`; // prettier-ignore
    const off = ((g.buch && g.buch.offen) || []).slice().sort((x, y) => y.altMs - x.altMs)[0];
    if (off && off.altMs > B.auftragMs) z += ` · offen ${off.art} #${off.nr} seit ${off.altMs} ms (${inhalt(off)})`;
    const viele = ` (TdrDelay gilt je Paket, das Maß ist die längste Arbeit je Auftrag)`;
    if (g.leer && g.leer.leer) z += ` · Schlange leer in ${g.leer.ms} ms${g.leer.ms >= B.paketMs ? viele : ""}`;
    else if (g.leer) z += ` · Schlange nach ${g.leer.ms} ms noch nicht leer${g.leer.fehler ? ` (${g.leer.fehler})` : ""}, Frist ${B.schlangeMs} ms${viele}`; // prettier-ignore
    return { zeile: "GPU: " + z + klassenZeile(g.klassen), rot };
};
// der Selbsttest (rein, ms): die gesunde GPU ist grün und nennt ihre längste Arbeit beim Namen, der Verlust (Gerät, Bruch-Buch) und
// ein Auftrag, der die GPU über TdrDelay hielt, sind ROT, die Schlange über 2 s (leer oder an der Frist) ist eine Zeile ohne Rot, die
// Arbeit über dem Band steht beim Namen ohne Rot, der Faden, der hielt, heißt so; zwei Mutanten bestehen nicht: die Tür ohne Gerät und
// Schlange (der Stand vor treiber 1) und das Rot der Schlange (der Stand vor treiber 3: die Frist als Dauer gelesen)
function gpuSelbsttestAlle() {
    const ohneVerlust = (g) => gpuUrteil({ ...g, verloren: null, verlorenBruch: [], leer: g.leer && { leer: true, ms: g.leer.ms } });
    const schlangeRot = (g) => {
        const u = gpuUrteil(g);
        if (g.leer && !g.leer.leer) u.rot.push(`die GPU rechnet ${g.leer.ms} ms nach dem Akt noch — über TdrDelay`);
        return u;
    };
    const m = [
        ["die Tür ohne Gerät und Schlange, der Stand vor treiber 1", ohneVerlust],
        ["das Rot der Schlange, der Stand vor treiber 3", schlangeRot],
        ["jeder lange Auftrag mit einem gehaltenen Takt ist rot, Akt 71", (g) => gpuUrteil(g, { ...GPU_BAND, taktMs: 1e9 })],
    ];
    return [...gpuSelbsttest(), ...m.filter(([, u]) => !gpuSelbsttest(u).length).map(([n]) => `die Mutante (${n}) besteht`)];
}
function gpuSelbsttest(urteil = gpuUrteil) {
    const f = [];
    const A = (o) => ({ nr: 7, art: "bild", ms: 40, gehalten: 0, dc: 1250, dreiecke: 4.1e6, hochMb: 38, pipesNeu: 12, ...o });
    const G = (o) => ({ leer: { leer: true, ms: 3 }, buch: { lang: [A()], offen: [], n: 9, abMs: 30 }, verloren: null, verlorenBruch: [], ...o }); // prettier-ignore
    const fall = (name, g, rotN, re) => {
        const u = urteil(g);
        if (u.rot.length !== rotN || (re && !re.test(u.zeile + " | " + u.rot.join(" | ")))) f.push(`${name}: ${u.rot.length} rot, Soll ${rotN} — ${u.zeile} | ${u.rot.join(" | ")}`); // prettier-ignore
    };
    fall("gesund", G(), 0, /längste Arbeit bild #7 40 ms — 1250 Aufrufe, 4\.10 M Dreiecke, 38 MB hoch, 12 neue Pipelines · Schlange leer in 3 ms/);
    fall("Gerät verloren", G({ verloren: { grund: "unknown", um: null } }), 1, /GPU-Gerät ist verloren \(unknown\)/);
    fall("Bruch im Akt", G({ verlorenBruch: ["STOFF: die Bestrahlungs-Tafel kam nicht zurück — der Himmel des Orts fehlt ([Device] is lost)"] }), 1, /Bruch-Buch im Akt: .*Device\] is lost/); // prettier-ignore
    fall("Schlange an der Frist", G({ leer: { leer: false, ms: 8004 } }), 0, /· Schlange nach 8004 ms noch nicht leer, Frist 8000 ms \(TdrDelay gilt je Paket/); // prettier-ignore
    fall("Schlange leer nach 2 s", G({ leer: { leer: true, ms: 2600 } }), 0, /· Schlange leer in 2600 ms \(TdrDelay gilt je Paket/);
    fall("Auftrag über TdrDelay", G({ buch: { lang: [A({ ms: 2100, gehalten: 130 })], offen: [], abMs: 30 } }), 1, /ein Auftrag hielt die GPU 2100 ms \(bild #7, 130 Takte ausgesetzt\) — über TdrDelay 2000 ms je Paket/); // prettier-ignore
    fall("Akt 71: lang, die GPU hielt 1 Takt", G({ buch: { lang: [A({ ms: 2329, gehalten: 1 })], offen: [], abMs: 30 } }), 0, /2329 ms \(die GPU hielt 1 Takte\) .* \(die GPU hielt davon ≈ 17 ms, den Rest der Haupt-Faden/); // prettier-ignore
    fall("langer Auftrag, der Faden hielt", G({ buch: { lang: [A({ ms: 2100 })], offen: [], abMs: 30 } }), 0, /2100 ms \(kein Takt wartete auf die GPU/); // prettier-ignore
    fall("über dem Band", G({ buch: { lang: [A({ ms: 900, gehalten: 40 })], offen: [], abMs: 30 } }), 0, /900 ms \(die GPU hielt 40 Takte\) — .* · ÜBER DEM BAND 500 ms/); // prettier-ignore
    fall("der Faden hielt", G({ buch: { lang: [A({ ms: 900 })], offen: [], abMs: 30 } }), 0, /900 ms \(kein Takt wartete auf die GPU: der Haupt-Faden oder der ruhende Loop hielt die Quittung\) — [^·]*· Schlange/); // prettier-ignore
    fall("offen", G({ buch: { lang: [], offen: [A({ ms: null, altMs: 1800 })], abMs: 30 } }), 0, /keine Arbeit über 30 ms im Akt · offen bild #7 seit 1800 ms/); // prettier-ignore
    fall("Welt vor dem Buch", G({ buch: null }), 0, /fehlt der Welt/);
    fall("Neubau beim Namen", G({ buch: { lang: [A({ ms: 1400, gehalten: 120, pipesNeu: 2, namen: ["kuppel", "sonne"], neubau: 5 })], offen: [], abMs: 30 } }), 0, /2 neue Pipelines \(kuppel, sonne\), 5 Neubauten im Bild \(synchron\) · ÜBER DEM BAND/); // prettier-ignore
    return f;
}
// DER TOD DER KARTE (treiber 3; OMEN 7.12. 03:38 · 04:27 · 04:36: drei „[Device] is lost“ an der 4851, je mit einem Fehler von
// nvlddmkm Id 0 „Error occurred on GPUID: 100“ VOR der Meldung der Seite und nie einem TDR 4101 — eine andere Klasse als das Band der
// Schlange, und kein Griff stellte die Ereignisse der Karte neben die Akte der Tür): `gpu-tod [--stunden 12]` liest die Ereignisse der
// Karte im System-Log (nvlddmkm; Display 4101 ist der TDR, Microsoft Learn „Timeout Detection and Recovery“: der Treiber wurde nach
// einem Paket über TdrDelay zurückgesetzt) und stellt jedes neben die Zeilen mit Zeit im Log der Tür — die Seite (device lost,
// Heilung) und die Tür (der Akt, der lief; seit treiber 3 trägt „Akt N beginnt“ seine Zeit) — im Fenster GPU_TOD.fensterS davor und
// danach. (rein) `ev` [{ t: ms, quelle, id, text }], `log` die Zeilen → [{ ev, art, akt, nah: [zeilen mit Abstand s] }]
const GPU_TOD = Object.freeze({ fensterS: 180, nahN: 6, lesenMs: 10000 });
const gpuTodZeit = (z) => {
    const m = /(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z)/.exec(z);
    return m ? Date.parse(m[1]) : null;
};
const gpuTodArt = (e) =>
    e.quelle === "Display" && e.id === 4101 ? "TDR (ein Paket über TdrDelay, der Treiber setzte zurück)" : /GPUID/i.test(e.text) ? `nvlddmkm Id ${e.id} „${(/Error occurred on GPUID:\s*\w+/i.exec(e.text) || [e.text])[0]}“ (kein TDR)` : `${e.quelle} Id ${e.id}`; // prettier-ignore
const gpuTodZuordnen = (ev, log, T = GPU_TOD) => {
    const zeilen = log.map((z) => ({ z, t: gpuTodZeit(z) })).filter((x) => x.t != null);
    return ev.map((e) => {
        const vor = zeilen.filter((x) => x.t <= e.t && /\bAkt \d+ beginnt\b/.test(x.z)).pop();
        const nah = zeilen.filter((x) => Math.abs(x.t - e.t) <= T.fensterS * 1000 && !/\bAkt \d+ (beginnt|endet)\b/.test(x.z)).slice(0, T.nahN).map((x) => `${x.t >= e.t ? "+" : ""}${Math.round((x.t - e.t) / 1000)} s ${x.z.slice(0, 220)}`); // prettier-ignore
        return { ev: e, art: gpuTodArt(e), akt: vor ? `${vor.z.replace(/\s*·\s*\d{4}-\d\d-\d\dT[\d:.]+Z\s*$/, "").slice(0, 160)} (${Math.round((e.t - vor.t) / 1000)} s davor)` : null, nah }; // prettier-ignore
    });
};
// der Selbsttest (rein, ms): der Fehler von nvlddmkm steht mit seiner Klasse, dem Akt, der lief, und der Meldung der Seite 12 s danach;
// der TDR heißt TDR; eine Zeile außerhalb des Fensters steht nicht. Mutante (die Zuordnung ohne Zeit: jede Zeile ist nah) besteht nicht
function gpuTodSelbsttest(zuordnen = gpuTodZuordnen) {
    const f = [];
    const T = Date.parse("2026-12-07T02:38:13.000Z");
    const log = ["[tür] Akt 1200 beginnt: fernost2 · tausch · 2026-12-07T02:37:50.000Z", "[seite] 2026-12-07T02:38:25.498Z DAS BILD IST TOT: das Gerät der GPU ist verloren (device lost)", "[seite] 2026-12-07T01:10:00.000Z DIE WELT HEILTE nach 4 s", "[tür] Akt 1199 endet nach 1.2 s"]; // prettier-ignore
    const r = zuordnen([{ t: T, quelle: "nvlddmkm", id: 0, text: "\Device\Video3 | Error occurred on GPUID: 100" }, { t: T + 60000, quelle: "Display", id: 4101, text: "nvlddmkm" }], log); // prettier-ignore
    const a = r[0] || {};
    if (!/nvlddmkm Id 0 „Error occurred on GPUID: 100“ \(kein TDR\)/.test(a.art)) f.push(`Klasse: ${a.art}`);
    if (!/^\[tür\] Akt 1200 beginnt: fernost2 · tausch \(23 s davor\)$/.test(a.akt || "")) f.push(`Akt: ${a.akt}`);
    if (!(a.nah || []).some((z) => /^\+12 s .*device lost/.test(z))) f.push(`nah: ${(a.nah || []).join(" / ")}`);
    if ((a.nah || []).some((z) => /HEILTE/.test(z))) f.push(`außerhalb des Fensters steht: ${a.nah.join(" / ")}`);
    if (!/^TDR/.test((r[1] || {}).art)) f.push(`TDR: ${(r[1] || {}).art}`);
    return f;
}
// die Lesung (PowerShell, die jedes Windows trägt; FilterHashtable am Anbieter, ≈ 1 s): die Ereignisse der Karte seit `stunden`
function gpuTodLesen(stunden) {
    const q = `[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-WinEvent -FilterHashtable @{LogName='System'; ProviderName=@('nvlddmkm','Display'); StartTime=(Get-Date).AddHours(-${Number(stunden)})} -ErrorAction SilentlyContinue | ForEach-Object { "$($_.TimeCreated.ToUniversalTime().ToString('o'))\`t$($_.ProviderName)\`t$($_.Id)\`t$((@($_.Properties | ForEach-Object { if ($_.Value -is [byte[]]) { 'bytes ' + (($_.Value | Select-Object -First 24 | ForEach-Object { $_.ToString('x2') }) -join '') } else { [string]$_.Value } }) -join ' | ') -replace '[\r\n\t]+',' ')" }; exit 0`; // prettier-ignore — „keine Ereignisse“ ist kein Fehler (Get-WinEvent setzt dann den Ausgang 1)
    const r = require("child_process").spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-NoLogo", "-Command", q], { encoding: "utf8", windowsHide: true, maxBuffer: 1 << 24, input: "", timeout: GPU_TOD.lesenMs }); // prettier-ignore
    if (r.error || r.status !== 0) throw new Error(`gpu-tod: das System-Log las sich nicht (${r.error ? r.error.message : String(r.stderr || r.status).trim().slice(0, 160)})`); // prettier-ignore
    return String(r.stdout || "").split(/\r?\n/).map((z) => z.split("\t")).filter((x) => x.length >= 4 && Date.parse(x[0])).map((x) => ({ t: Date.parse(x[0]), quelle: x[1], id: +x[2], text: x.slice(3).join(" ").trim() })).sort((p, q2) => p.t - q2.t); // prettier-ignore
}
// das Log der Tür an `port`: im Baum, der die Tür hält — der Baum des Geräts, dessen tuer-<port>.log zuletzt schrieb
function gpuTodLog(port) {
    const baeume = gitRuf("worktree", "list", "--porcelain").stdout.split(/\r?\n/).filter((z) => z.startsWith("worktree ")).map((z) => z.slice(9).trim()); // prettier-ignore
    const da = [root, ...baeume].map((b) => path.join(b, "artifacts", "werkbank", `tuer-${port}.log`)).filter((p) => fs.existsSync(p)).map((p) => ({ p, m: fs.statSync(p).mtimeMs })).sort((x, y) => y.m - x.m)[0]; // prettier-ignore
    return da ? { datei: da.p, zeilen: fs.readFileSync(da.p, "utf8").split(/\r?\n/) } : { datei: null, zeilen: [] };
}
// DAS SCHWARZE BILD BEI VOLLEN ZEICHEN-RUFEN IST TOT (netz 7.12., Koordinator: 4851 Proben 1068 und 1095, Radeon 4496 02:48–02:51 bei
// 41 Bildern/s Luma 0 — der Herzschlag kennt nur „0 Zeichen-Rufe“ als schwarz, die Tür sah kein TOT): am Ende jedes Akts EIN kleiner
// Schnappschuss der Mitte der Leinwand (die Hälfte je Achse, ohne Bänder und Leiste; `breite` px breit, `schwarzLesen`); ist er
// schwarz, ein zweiter — erst `folge` Bilder in Folge mit Luma 0 auf mindestens `anteil` der Pixel bei Zeichen-Rufen > 0 sind TOT.
// Luma 0 heißt jedes Pixel des Bilds, das die Mitte auf `breite` px mittelt, ist schwarz. Kein Neuladen, kein stiller Griff: die Zeile
// steht ROT in der Wirkung, im Log und im Bruch-Buch der Seite, mit dem Akt und dem letzten Tausch als Täter-Kandidat.
// DAS URTEIL LIEST DAS GESETZ DER UHR (platz6 A158; OMEN 15.12. 23:40–23:44: Welt-Uhr 20:32, Regen, Sterne am Himmel, Luma 0 auf
// 95–99 % der Mitte — die Tür rief „DAS BILD IST TOT“ und lud eine gesunde Welt neu): die bedeckte Nacht IST zu 95–99 % schwarz, die
// Annahme „die dunkelste Nacht hebt jedes Pixel über 0,5“ hielt nicht. Die Seite gibt mit dem Schnappschuss die Höhe der Sonne mit
// (`schwarzLesen` → `h.sonne`, der Sinus aus `_sonnenRichtung`, der EINEN Bahn von Licht und Himmel); steht sie unter `nachtSin`, darf
// das Bild dunkel sein, und tot ist nur ein Bild, in dem NICHTS lebt (kein Pixel über Luma 0 — kein Stern, kein Licht, kein Auge):
// das NaN-Bild und das leere Ziel sind es, die Nacht mit einem Stern nicht. Darüber (und ohne gelesene Sonne) bleibt das Urteil so
// scharf wie zuvor. AMS Glossary of Meteorology „Civil twilight“: die bürgerliche Dämmerung endet bei −6° Sonnenhöhe, die
// Beleuchtung dort ≈ 3,5–2 lx (gegen ≥ 10³ lx am Tag) — darüber kann kein Bild der Welt von Natur schwarz stehen.
// (rein) `hs` die Helligkeiten (`pngHelle`, je Bild `sonne` = sin Höhe | undefined), `rufe` die Zeichen-Rufe des letzten Bilds → die
// Zeile | null
const SCHWARZ = Object.freeze({ breite: 32, anteil: 0.95, folge: 2, fristMs: 500, heilPx: 200, heilMs: 8000, ungelesen: 3, nachtSin: Math.sin((-6 * Math.PI) / 180) }); // prettier-ignore
// DIE KLEINE SEITE (treiber 3 → treiber 4; OMEN 7.12. 05:04–05:20 Z: die Seite der 4851 stand auf 32 × 18 px — innerWidth 32 bei
// Fenster 1940 × 1200, jeder Blick 1 KB —, genau das Maß des früheren Schnappschusses mit `clip`): die Wurzel und ihr Schnitt stehen bei
// `mitteWeg` — kein Weg der Werkbank fragt mehr einen Ausschnitt. Die Tür nimmt kein zweites kleines Bild, solange eins läuft, und eine
// Leinwand unter `heilPx` (eine Seite, die ein Fremder klein ließ) heilt sie in Stufen (`kleinStufe`), statt sie zu lesen. (rein) `l` die
// Leinwand [x, y, w, h] in CSS-Pixeln, `laeuft` ein Bild ist offen → "warten" | "heilen" | "nehmen"
const schnappWahl = (l, laeuft, S = SCHWARZ) => (laeuft ? "warten" : l && l[2] > 1 && l[2] < S.heilPx ? "heilen" : "nehmen");
// DIE STUFEN DER HEILUNG (Radeon 7.12.: an der 4496 heilte erst ein neuer Browser, an der 4851 `werkbank fenster 1920 1080` ohne Neuladen;
// die Räumung der Emulation über die Sitzung wirkte nie — sie erreicht die Größe der Ansicht nicht): beim n-ten Mal in Folge klein
// 1 → "fenster" (der Weg von `werkbank fenster`, `fensterStellen`: Emulation.setDeviceMetricsOverride MIT Maß setzt die Ansicht neu),
// 2 → "browser" (die Heilung nach einem Tod: Browser und Seite neu, der Spieler am Ort), danach → "rot" (EINMAL laut; ein neuer Browser,
// dessen Seite klein bleibt, ist ein neuer Fall, kein Warten auf die Hand) und still. (rein) `n` ≥ 1 → "fenster" | "browser" | "rot" | null
const kleinStufe = (n) => (n === 1 ? "fenster" : n === 2 ? "browser" : n === 3 ? "rot" : null);
const schwarzUrteil = (hs, rufe, S = SCHWARZ) => {
    if (!(rufe > 0) || !Array.isArray(hs) || hs.length < S.folge) return null;
    if (hs.some((h) => h && h.vorhang)) return null; // (platz1) unter dem Ladeschirm liest die Mitte den Schirm, nie die Welt (`vorhangStill`)
    const nacht = hs.every((h) => h && Number.isFinite(h.sonne) && h.sonne < S.nachtSin);
    if (!hs.every((h) => h && h.n > 0 && (nacht ? h.nullN === h.n : h.nullN / h.n >= S.anteil))) return null;
    // die Höhe der Sonne steht in JEDER Zeile (die Fälle eines Tags lassen sich danach als Tag und Nacht zählen; ungelesen: „Sonne ?“)
    const ys = hs.map((h) => h.sonne).filter(Number.isFinite);
    const grad = ys.length === hs.length ? `${Math.round((Math.asin(Math.max(-1, Math.min(1, ...ys))) * 180) / Math.PI)}°` : "?";
    return `das Bild ist schwarz bei ${rufe} Zeichen-Rufen (Luma 0 auf ${Math.round((100 * Math.min(...hs.map((h) => h.nullN / h.n))))} % der Mitte, ${hs.length} Bilder in Folge, Sonne ${grad}${nacht ? " — Nacht, und kein Pixel lebt" : ""})`; // prettier-ignore
};
// DER GRUND DES RÜCKZUGS (rein, werk23; der Tausch ist eine Transaktion, Teil 2): `vor` die Wache vor dem Tausch ({ bildMs }), `w` die
// Wache danach (`tauschWache`: { wurf, wurfZeile, naht, bildMs, rufe } | { ruht }), `hs` der Schnappschuss der Mitte (`schwarzLesen`)
// → die Zeile, warum derselbe Akt zurücktauscht, oder null (der Tausch bleibt). Ein ruhender Loop urteilt nie (kein Bild, kein Grund).
// Das Band der Bildzeit (`bildZeitUrteil`): der Schritt der gezeichneten Bilder davor → danach, über der Toleranz und danach über `ms`
// (20 Bilder/s) — eine langsame Welt, die gleich langsam bleibt, und ein Ruck beim Bauen der Programme (die ersten 3 Bilder zählen
// nie) tauschen nicht zurück. Band: Argo Rollouts (die Analyse misst nach dem Schritt, ein Fehlschlag bricht ab und die stabile
// Revision dient weiter)
// VORHER UND NACHHER SIND DIESELBE GRÖSSE (platz5 9.12., FUND 674c122562 von platz4): bis hier maß die Wache vor dem Tausch die
// Abstände der Browser-Bilder (rAF, 8,4 ms an 120 Hz — die GPU-Leine hält die Zwischen-Takte ohne Bild, `_gpuLeineFrei`) und danach
// dieselben Abstände, wenn jeder Takt zeichnet (50–117 ms): an :4496 zog sich so Akt 3747 (16,4 → 117,1) und an der OMEN koerper-core
// (8,4 → 50) zurück, obwohl die Welt vorher wie nachher ≈ 80–170 ms je Bild zeichnete — und ein Tausch, der jedes gezeichnete Bild
// um 50 ms verlängert, blieb unter der Leine bei 8,4 → 8,4. Beide Seiten zählen nun die gezeichneten Bilder der Welt mit EINER Uhr
// (`bildUhrSeite`, `art`), das Urteil ist der Schritt zweier Reihen, nie zweier Mediane.
// Kayenta NetflixACAJudge (Netflix/Google 2018, spinnaker.io „How canary judgment works“): Mann-Whitney U mit 98 % Konfidenz, eine
// Größe ist höher erst, wenn das Intervall ganz außerhalb der Toleranz 0,25 liegt — `z` 2,326 (98 % zweiseitig), `toleranz` 0,25 ×
// der Median davor, `vor` höchstens 12 Bilder in `vorMs`
const TAUSCH_BAND = Object.freeze({ toleranz: 0.25, z: 2.326, ms: 50, vor: 12, vorMs: 1500, nach: 20, bis: 40 });
// DIE UHR DER GEZEICHNETEN BILDER (Seite; vor und nach dem Tausch DIESELBE, als Text in beide Wachen gereicht): je Blick die Abstände
// der Bilder, die die Welt seit dem letzten Blick zeichnete — der Zähler und der Stempel der GPU-Leine (`_gpuLeineAnlegen`: `gerendert`
// je Bild, `anMs` das Ende seines Abschickens), nie der Abstand der rAF (ein Takt unter gespannter Leine zeichnet nicht). `z` ihr
// Gedächtnis { g, an }; der erste Blick setzt es nur. Zwei Bilder zwischen zwei Blicken (das Bild am freien Platz) teilen ihre Zeit
function bildUhrSeite(z) {
    const L = anazhRealm._gpuLeine;
    if (!L || !(L.gerendert >= 0)) return [];
    const k = L.gerendert - z.g;
    if (z.g == null || !(k >= 0)) return void ([z.g, z.an] = [L.gerendert, L.anMs]), [];
    if (!k || !Number.isFinite(L.anMs - z.an)) return [];
    const ms = +((L.anMs - z.an) / k).toFixed(2);
    [z.g, z.an] = [L.gerendert, L.anMs];
    return Array(k).fill(ms);
}
// die Art der Größe, die beide Wachen tragen (der Nerv WACHE-GRÖSSE vergleicht sie)
const BILD_ART = "gezeichnet";
// DAS URTEIL DER BILDZEIT (rein): `v`, `n` die Abstände gezeichneter Bilder davor und danach → { vorMs, nachMs, schritt, unten,
// oben, toleranz, schlechter } | null (zu wenige Bilder für das Intervall). Der Schritt ist der Hodges-Lehmann-Schätzer (der Median
// aller Paar-Differenzen danach − davor), sein 98-%-Intervall die K-te Differenz von unten und oben, K = n₁n₂/2 − z·√(n₁n₂(n₁+n₂+1)/12)
// (Mann-Whitney, Normal-Näherung); schlechter, wenn die untere Grenze über der Toleranz liegt UND der Median danach über `ms`
const mitte = (l) => (l.length ? l.slice().sort((x, y) => x - y)[l.length >> 1] : null);
const bildZeitUrteil = (v, n, B = TAUSCH_BAND) => {
    if (!Array.isArray(v) || !Array.isArray(n) || !v.length || !n.length) return null;
    const K = Math.floor((v.length * n.length) / 2 - B.z * Math.sqrt((v.length * n.length * (v.length + n.length + 1)) / 12));
    if (K < 1) return null;
    const d = [];
    for (const b of n) for (const a of v) d.push(b - a);
    d.sort((x, y) => x - y);
    const [vorMs, nachMs] = [mitte(v), mitte(n)];
    const r = (x) => +x.toFixed(1);
    const u = { vorMs: r(vorMs), nachMs: r(nachMs), schritt: r(mitte(d)), unten: r(d[K - 1]), oben: r(d[d.length - K]), toleranz: r(B.toleranz * vorMs) };
    return { ...u, schlechter: d[K - 1] > B.toleranz * vorMs && nachMs > B.ms };
};
// DER NERV DER UHR DES SCHWARZ-URTEILS (platz6 A158, die Ratsche): ein dunkles Bild (Luma 0 auf ≥ `anteil` der Mitte, die Werte,
// die `schwarzLesen` ohnehin rechnet) ohne gelesene Sonne urteilt nach dem Tag — benennt sich `_sonnenRichtung` um oder wirft sie,
// kehrt der Fehlalarm der Nacht still zurück. Schwelle: die Sonne endlich in jedem Bild (AMS: Nacht ab −6°). → null | Zeile.
// Mutante „taub“: wie bis hier (kein Nerv, das Urteil ohne Sonne schweigt über sich)
const schwarzUhr = (hs, rufe, S = SCHWARZ, mutante = null) => {
    if (mutante === "taub" || !(rufe > 0) || !Array.isArray(hs) || !hs.length || hs.some((h) => !h || h.vorhang)) return null;
    if (!hs.every((h) => h.n > 0 && h.nullN / h.n >= S.anteil) || hs.every((h) => Number.isFinite(h.sonne))) return null;
    return `NERV schwarz-uhr: ${hs.filter((h) => !Number.isFinite(h.sonne)).length} von ${hs.length} dunklen Bildern ohne gelesene Sonne (Soll: die Sonne in jedem) — das Schwarz-Urteil kennt die Nacht nicht und urteilt nach dem Tag · Täter: stamm/bild-himmel.js _sonnenRichtung oder scripts/lib/werkbank-starte.cjs schwarzLesen`; // prettier-ignore
};
// DER NERV DER WACHE-GRÖSSE (die Ratsche, platz5): vorher und nachher tragen dieselbe Art (`BILD_ART` aus `bildUhrSeite`) — sonst
// vergleicht die Wache Ungleiches, und ihr Schritt ist ein Messfehler, kein Rückschritt. Schwelle: Gleichheit (Gebot 6). → null | Zeile
const wacheGroesse = (vor, w) => {
    if (!vor || !w || w.ruht || vor.art === w.art) return null;
    return `NERV wache-größe: vorher ${vor.art || "ohne Art"} (${vor.bildMs ?? "?"} ms), nachher ${w.art || "ohne Art"} (${w.bildMs ?? "?"} ms) — die Wache vergleicht Ungleiches, die Bildzeit urteilt nicht`; // prettier-ignore
};
// DIE ANKUNFT AM ORT IST KEIN HALBES BILD (werk24, Akt an 4496 7.12.: der Tausch von speicher-laden.js mit geändertem `_weltAbschied`
// kam am Ort an — die Welt baute neu, „Naht HALB · Boden 81 → 0“, und derselbe Akt tauschte zurück): kam der Tausch am Ort an (`amOrt`),
// baut die Welt ihren Boden neu wie nach dem Laden — die Ankunft hat ihre eigene Frist und ihr eigenes Urteil (`ankunftOffen`), die
// Naht urteilt erst danach. Ein Wurf, ein schwarzes Bild bei Zeichen-Rufen und die Bildzeit bleiben Gründe
// DER WEG ZUR LINIE WIRD NIE ZURÜCKGENOMMEN (tuer4, rein; ferne1 Akt 2881 an der 4496 und schnee8 an der OMEN 8.12.: `tausch --zurueck`
// zog sich SELBST zurück — Bildzeit 25 → 215,6 ms und 8,4 → 205 ms, das Gesetz der Linie backt einmal alle Karten neu —, die Welt blieb
// auf dem fremden Stand, eine fertige Landung hing): der Grund der Wache (`tauschRueckGrund`) gilt nur für einen Tausch WEG von der
// Linie; ihre Kosten an der Linie sind die Kosten der Linie, die Strömung nennt sie — sonst steht die Welt neben der Linie, die halbe
// Welt. `zurueck` der Rücktausch auf den Kopf (auch der der Treppe 0) → der Grund des Rückzugs oder null. Mutante „kostet“: wie bis hier
const tauschRueckzug = (grund, zurueck, mutante = null) => (grund && (!zurueck || mutante === "kostet") ? grund : null);
// DIE WACHE URTEILT NACH DER ABLEITUNG (tuer6; FUND 24d3603afd — praesenz1 Akt 2984 an der 4496: der Tausch des Kerns koerper zog sich
// SELBST zurück, Bildzeit 33,5 → 117,1 ms, ebenso leib1 Akt 2885 41,8 → 117,1 und der Zug der Folge in 2948–3018 achtmal 8,4–58,5 →
// 109–207 ms; gemessen in den Bildern 4–40 direkt nach dem Tausch, während das neue Buch die Leiber goss — die Linie 8708f56f stand nie
// in der Welt): die einmalige Neu-Ableitung (Leute, Leib des Spielers, Tiere, Boden, Bauten) ist GESCHICHTE, keine Bildkosten. Die
// Seite nennt, was der Tausch offen hält (`ableitungOffenSeite`, eine Funktion des Zustands, gemessen über den Stand davor), die Wache
// zählt die Bilder bis zum Ende — das Ereignis mit Zeit (`ableitung.ende` Bild, `endeMs`) — und urteilt über die Bilder DANACH
// (`bildNachAbleitung`). Schließt die Ableitung in `ableitungMs` nicht, IST sie das Bild: es urteilen die letzten `nach` Bilder; nur
// die Ankunft am Ort (`amOrt`, ihre eigene Frist ANKUNFT_FRIST_S, der Nachreicher urteilt sie) bleibt dann ohne Urteil der Bildzeit.
// Band: Kubernetes startupProbe (kubernetes.io, „Liveness, Readiness and Startup Probes“) — Liveness urteilt erst, wenn der Start
// gelang; das Budget des Starts ist failureThreshold × periodSeconds (das Beispiel 30 × 10 s), reißt es, greift der Neustart
// DIE FRIST LÄUFT AB DEM LETZTEN FORTSCHRITT (A48c, platz6; 11.12. 20:05 zog die OMEN den B17-Zug — planet-core, voxel-worker,
// feld-leben, daten — zweimal SELBST zurück, 28,8 → 60,6 und 37,4 → 58,1 ms, Boden 15 und Wald 488 offen: der Gelände-Arbeiter
// startete neu und leitete noch ab). DIE TÜR HÄLT NIE LÄNGER ALS DER FLUSS (A31b, platz1 12.12.: Akt 4743 hielt die Wache 20,2 s an
// einer Ableitung — Wald 35, Foundry 72, Karten 44 —, die in der Frist nicht schloss; das Bild stand nach 7,8 s, die Antwort nach 34 s):
// `ms` ist die Frist, in der die Wache die Bilder der Ableitung zählt; schloss die Ableitung nicht, urteilt sie die Bildzeit nie —
// das Urteil an der geschlossenen Welt reicht der Nachreicher nach (`nachreichLauf`, dasselbe `tauschUrteil`, ein Wort bei ROT).
// Band: Nielsen 1993 (1 s hält den Fluss, 10 s die Aufmerksamkeit), React Fast Refresh 2019 (1–2 s), vite-plugin-checker (die
// Prüfung läuft neben dem HMR und hält ihn nie) — die Wache hält die Tür ≤ 2 s
const TAUSCH_ABLEITUNG = Object.freeze({ ms: 2000, blickMs: 250, ruhig: 2, zaehltNie: 3 });
// (rein) ein Fortschritt zwischen zwei Blicken: ein Feld sank (oder fiel unter den Stand davor und verschwand) — ein Stück wurde
// fertig; Wachsen allein (neue Aufträge) ist keiner
const ableitungFortschritt = (alt, neu) => Object.keys(alt || {}).some((k) => ((neu || {})[k] | 0) < (alt[k] | 0));
// (rein) urteilt die Wache die Bildzeit nicht? — die Ableitung schloss in der Frist nicht: ihre Bilder sind ihre, nie der Tausch
const ableitungWartet = (A) => !!A && A.ende == null;
// (rein) `d` die Bildzeiten ab dem Tausch, `ende` das Bild, in dem die Ableitung schloss (null: nicht in der Frist) → { ab, ms, n }:
// der Median der Bilder ab `ende` + zaehltNie (ohne Ableitung ist `ende` 0 — genau das Urteil bis hier: Bilder ab dem vierten)
const bildNachAbleitung = (d, ende, B = TAUSCH_BAND, A = TAUSCH_ABLEITUNG) => {
    const ab = ende == null ? Math.max(A.zaehltNie, d.length - B.nach) : ende + A.zaehltNie;
    const s = d.slice(ab).sort((a, b) => a - b);
    return { ab, ms: s.length ? s[s.length >> 1] : null, n: s.length };
};
// DER NERV DER WACHE (tuer6, die Ratsche): das Urteil der Bildzeit steht nie an einem Bild der offenen Ableitung — `w.urteilAb` (das
// erste geurteilte Bild) liegt hinter `w.ableitung.ende` + zaehltNie, oder die Ableitung schloss nicht und es urteilen die letzten
// Bilder. Die Schwelle ist das Band selbst (die ersten 3 Bilder nach einem Wechsel zählen nie). → null (still) | die Zeile des Bruchs
const wacheNachAbleitung = (w, A = TAUSCH_ABLEITUNG) => {
    if (!w || w.ruht || !w.ableitung || w.urteilAb == null) return null;
    const e = w.ableitung.ende;
    if (e != null && w.urteilAb < e + A.zaehltNie) return `NERV wache-ableitung: die Bildzeit ${w.bildMs} ms urteilt ab Bild ${w.urteilAb}, die Ableitung schloss erst in Bild ${e} (Schwelle Ende + ${A.zaehltNie}) — die Wache misst die Ableitung als Rückschritt`; // prettier-ignore
    return null;
};
// NERV wache-frist (A31b, die Ratsche): die Wache hält die Tür nie länger als ihre Frist und die Naht der Bilder — `w.ableitung.ms`
// (gemessen ab dem Tausch) über `ms` + `fristMs` + einem Blick hält die Tür, während das Bild schon steht. Schwelle: Nielsen 1993
// (10 s verliert die Aufmerksamkeit) mit der Frist der Bilder. → null (still) | die Zeile des Bruchs
const wacheFrist = (w, fristMs, A = TAUSCH_ABLEITUNG) => {
    const L = w && !w.ruht && w.ableitung;
    const grenze = A.ms + (fristMs | 0) + A.blickMs;
    if (!L || !(L.ms > grenze)) return null;
    return `NERV wache-frist: die Wache hielt die Tür ${L.ms} ms nach dem Tausch (Schwelle ${grenze} ms = Frist ${A.ms} + Naht ${fristMs | 0} + Blick ${A.blickMs}; Nielsen 1993: 10 s) an der Ableitung ${L.offen || "–"} — Täter tauschWacheBilder (scripts/lib/werkbank-tausch-wache-bilder.cjs, fertig())`; // prettier-ignore
};
// DIE BILDER DER WACHE (Seite, `tauschWache` nach dem ersten Takt — beschrieben dort; auf Modul-Ebene, damit `lies` sie am stehenden Bild liest)
async function tauschWacheBilder(vor, n, B, fristMs, A, offenQuelle, uhrQuelle, art, fortQuelle) {
    const st = anazhRealm.state;
    if (!__loopLaeuft()) return { ruht: true };
    const neben = (ms) => new Promise((ja) => setTimeout(ja, ms));
    const wurf = () => (st._loopErrorCount | 0) + ((st._ketteWurf && st._ketteWurf.gesamt) | 0) - vor.wurf;
    const naht = () => {
        const U = r._tauschZeichnet || [], v = window.__tauschNahtVor; // prettier-ignore
        return v && U.includes(v) ? U.slice(U.indexOf(v) + 1) : U.slice();
    };
    const offenJetzt = new Function(`return (${offenQuelle})`)();
    // die Bilder der Welt (`bildUhrSeite`, dieselbe Uhr wie vor dem Tausch): je Blick die Abstände der seither gezeichneten Bilder
    const uhr = new Function(`return (${uhrQuelle})`)();
    const z = {};
    uhr(z);
    const d = [];
    const t0 = performance.now();
    // ihr Ende ist das Bild des ersten von `ruhig` geschlossenen Blicken in Folge; `meist` ihr Meistes je Feld
    // `fortMs` die Uhr des letzten Fortschritts (A48c: ein Feld sank zwischen zwei Blicken — `ableitungFortschritt`), `schritte` wie oft
    let [ende, endeMs, kandidat, ruhig, blickAb, letzt, fortMs, schritte] = [null, null, null, 0, -Infinity, null, 0, 0];
    const meist = {};
    const fort = new Function(`return (${fortQuelle})`)(); // `ableitungFortschritt`, dieselbe reine Funktion wie in der Tür
    const blick = () => {
        const jetzt = performance.now();
        if (ende != null || jetzt - blickAb < A.blickMs) return;
        blickAb = jetzt;
        const o = offenJetzt(vor.ableitungVor || {});
        if (letzt && fort(letzt, o)) [fortMs, schritte] = [jetzt - t0, schritte + 1];
        letzt = o;
        for (const k in o) meist[k] = Math.max(meist[k] | 0, o[k]);
        if (Object.keys(o).length) return void ([kandidat, ruhig] = [null, 0]);
        if (kandidat == null) kandidat = { bild: d.length, ms: jetzt - t0 };
        if (++ruhig >= A.ruhig) [ende, endeMs] = [kandidat.bild, kandidat.ms];
    };
    const fertig = () => {
        if (wurf() > 0) return true;
        const jetzt = performance.now() - t0;
        if (ende == null) return jetzt >= A.ms && (d.length >= B.nach || jetzt >= A.ms + fristMs); // schließt sie nicht, urteilen die letzten Bilder
        const nach = d.length - ende;
        return jetzt - endeMs >= fristMs || nach >= B.bis || (naht().length >= Math.min(n, 8) && nach >= B.nach);
    };
    for (blick(); !fertig(); blick()) {
        await Promise.race([new Promise(requestAnimationFrame), neben(200)]);
        d.push(...uhr(z));
    }
    const neu = [...(r._bruchBuch || new Map()).keys()].slice(vor.bruch);
    const zeile = neu.find((k) => /Loop-Frame-Fehler|Kette|STOFF/.test(k)) || neu[0] || [...(r._bruchBuch || new Map()).keys()].filter((k) => /Loop-Frame-Fehler/.test(k)).pop() || null; // prettier-ignore
    const R = st.renderer, cv = R && R.domElement, q = cv && cv.getBoundingClientRect ? cv.getBoundingClientRect() : null; // prettier-ignore
    const felder = (o) => Object.entries(o || {}).map(([k, v]) => `${k} ${v}`).join(", ");
    const [offen, ms] = [felder(meist), Math.round(performance.now() - t0)];
    return { wurf: wurf(), wurfZeile: zeile && String(zeile).split("\n")[0].slice(0, 240), naht: naht(), d, art, ableitung: { ende, endeMs: endeMs == null ? null : Math.round(endeMs), ms, offen, zuletzt: felder(letzt), stillMs: Math.round(ms - fortMs), schritte }, leinwand: q ? [q.x, q.y, q.width, q.height] : null, rufe: R && R.info && R.info.render ? R.info.render.drawCalls | 0 : 0, dreiecke: R && R.info && R.info.render ? R.info.render.triangles | 0 : 0 }; // prettier-ignore
}
// WAS DER TAUSCH OFFEN HÄLT (Seite, die Wache vorher und je Blick danach): die Stufen der Ankunft im Blick (`_ankunftOffen`: Boden,
// Bauten, Wald, Leute, Wagen), die Orte, deren Leiber das neue Körper-Buch noch gießt (`S.koerperNeu`, `_bewohnerKoerperNeu`), der Leib
// des Spielers (`_deferredAvatarSoul`, `_spielerLeibNeu`) und die Tiere der Wiederkehr (`_pendingCreatureSnapshots`, `_tiereNeu`) — mit
// `vor` (derselbe Blick vor dem Tausch) nur, was darüber liegt: was schon vorher offen stand, ist nicht die Ableitung dieses Tauschs
// DER BODEN IST ABLEITUNG (A48b, platz6; FUND 2c748c56ab — origin/platz6-B17 tauschte planet-core.js, die Welt leitete den Boden
// kalt neu ab: ein Bild 12,8 s, Bildzeit 29,6 → 65,9 ms, die Wache sah `ende 0` und der Tausch zog sich SELBST zurück): die Chunks im
// Bau (`_weltOffen` chunks: schmutzig, im Netz-Faden, im Flug), der Fern-Ring (horizont) und der Stau im Faden halten die Ableitung
// offen wie der Gießer — dieselben Felder, die das Wort „die Welt steht“ fragt (stamm/dirigent-takt.js `_weltStandTakt`). `felder` die
// Felder aus `_weltOffen` (die Mutante „bodenblind“ ist die Liste vor A48b: foundry, alter, karten)
function ableitungOffenSeite(vor, felder = ["foundry", "alter", "karten", "chunks", "horizont", "stau"]) {
    const st = anazhRealm.state;
    const z = {};
    const o = typeof r._ankunftOffen === "function" ? r._ankunftOffen() : null;
    for (const k of ["boden", "bauten", "wald", "leute", "wagen"]) if (o && o[k] > 0) z[k] = o[k];
    let leiber = 0;
    if (r._bewohnerSiedlungen) for (const S of r._bewohnerSiedlungen.values()) if (S && S.koerperNeu && S.liste) leiber++;
    if (leiber) z.leiber = leiber;
    // DIE ABLEITUNG DES GIESSERS (platz8 10.12., Fund platz7 Wort 5d360e02aa: fachwerk-core.js mit neuer Farbe in `fragFuer` zog
    // zweimal zurück, 38,8 → 74,1 ms bei `ende 0`): die Schlange des Gießers (`_weltOffen` foundry: Aufträge, Antworten, die
    // verdeckte `_foundryIngestQueue` — an der OMEN zog der Tausch mit `_werkeImSchirm` 0 zurück, während sie noch einspeiste), die
    // Werke, deren Körper der Guss noch liefert (alter = `_werkeImSchirm`), die Karten, die er neu backt, und jedes Abgeleitete
    // einer alten Fassung (`_abgeleitete` zaehle: alt + offen) halten die Ableitung offen — gemessen wird erst an der fertig
    // abgeleiteten Welt (Shipilëv 2013, JMH: 5 × 10 s Aufwärmen vor der Messung; Kubernetes startupProbe: 30 × 10 s)
    const wo = typeof r._weltOffen === "function" ? r._weltOffen() : null;
    if (wo) for (const k of felder) if (wo[k] > 0) z[k] = wo[k];
    let fassung = 0;
    if (r._abgeleitete) for (const e of r._abgeleitete.values()) if (e && typeof e.zaehle === "function") { const q = e.zaehle(); if (q) fassung += (q.alt | 0) + (q.offen | 0); } // prettier-ignore
    if (fassung > 0) z.fassung = fassung;
    if (st._deferredAvatarSoul) z.spieler = 1;
    if (st._pendingCreatureSnapshots && st._pendingCreatureSnapshots.length) z.tiere = st._pendingCreatureSnapshots.length;
    // DER NEUE FADEN LEITET DEN BODEN NEU AB (platz51, A239 Griff: der Zug mit voxel-worker.js zog sich 0,3 s nach dem Faden-Tausch
    // SELBST zurück, 37,5 → 85,9 ms): solange er geboren wird (`_voxelWerdend`), ist der Faden offen, und nach einem Wechsel
    // (`_fadenTauschNr` über der Nummer des Vorher) zählt jedes Feld des Bodens ganz — was der alte Faden vorher baute, baut der
    // neue noch einmal (`_fadenTausch`: jede Chunk-Bestellung neu, der Fern-Ring neu bestellt), der Stand davor ist kein Boden mehr
    const nr = r._fadenTauschNr | 0;
    if (r._voxelWerdend) z.faden = 1;
    if (!vor) return nr ? Object.assign(z, { fadenNr: nr }) : z;
    const frisch = nr > (vor.fadenNr | 0) ? ["chunks", "horizont", "stau"] : [];
    const neu = {};
    for (const k in z) if (z[k] > (frisch.includes(k) ? 0 : vor[k] | 0)) neu[k] = z[k];
    if (frisch.some((k) => k in neu)) neu.faden = nr - (vor.fadenNr | 0);
    return neu;
}
// die Zeile der Ableitung in der Antwort des Tauschs (rein): „, geurteilt nach dem Ende der Ableitung in Bild e (s, Median ihrer Bilder m ms: …)“
// A48c: schritt die offene Ableitung noch fort (`ableitungWartet`), nennt sie, worauf die Wache wartete und wie lange, statt zu urteilen
const ableitungWarteZeile = (A, K = TAUSCH_ABLEITUNG) => `die Ableitung war nach ${(A.ms / 1000).toFixed(1)} s offen (offen ${A.zuletzt || A.offen || "?"}, im Meisten ${A.offen || "?"}; ${A.schritte | 0} Fortschritte) — die Bildzeit ist ihre, die Wache gab die Tür nach ihrer Frist ${K.ms / 1000} s frei, das Urteil an der geschlossenen Welt reicht der Nachreicher nach`; // prettier-ignore
const ableitungZeile = (A) => (!A || !(A.ende > 0) && A.ende != null ? "" : ableitungWartet(A) ? `, ${ableitungWarteZeile(A)}` : `, geurteilt nach dem Ende der Ableitung in Bild ${A.ende} nach ${(A.endeMs / 1000).toFixed(1)} s (ihr Median ${A.mitteMs} ms: ${A.offen || "–"})`); // prettier-ignore
// DER STOFF, DER NICHT ZEICHNET (Seite; Koordinator 15.12.: „ein Stoff, der nicht kompiliert, ist ein stiller Bruch“): three r184
// markiert eine Pipeline, deren Bau scheiterte (WebGPU popErrorScope, W3C WebGPU §22 GPUError), mit `backend.get(pipeline).error` und
// überspringt ihren Draw ohne Wurf (WebGPUBackend.draw) — der Boden steht schwarz, das Bild zählt grün. Je sichtbares Objekt mit
// Render-Objekten (`__renderObjekte`, stoff-instanz) die gebrochenen Stoffe, höchstens 6 beim Namen, dazu der letzte Kopf der GPU-Wache
// → { n, stoffe: [{ stoff, objekt }], kopf } | null (kein WebGPU-Backend: ungelesen)
function stoffBruchSeite() {
    const st = anazhRealm.state;
    const be = st.renderer && st.renderer.backend;
    if (!be || typeof be.has !== "function" || !st.scene) return null;
    const stoffe = new Map();
    let n = 0;
    const sieh = (o) => {
        for (const ro of o.__renderObjekte || []) {
            const p = ro && ro.pipeline;
            if (!p || !be.has(p) || be.get(p).error !== true) continue;
            const m = ro.material || {};
            const k = m.name || `${m.type || "Stoff"}#${m.id}`;
            if (!stoffe.has(k)) n++, stoffe.size < 6 && stoffe.set(k, o.name || `${o.type}#${o.id}`);
        }
    };
    st.scene.traverseVisible(sieh);
    for (const s of r._buehnenBild || []) if (s && s.traverseVisible) s.traverseVisible(sieh);
    const ms = (r._gpuWache && r._gpuWache.meldungen) || [];
    return { n, stoffe: [...stoffe].map(([stoff, objekt]) => ({ stoff, objekt })), kopf: ms.length ? ms[ms.length - 1].kopf : null };
}
// das Urteil (rein): nur Stoffe, die vorher (`vor`, derselbe Leser) noch zeichneten — ein Bruch, der schon stand, ist nicht des Tauschs
// (Mutante „Stoff blind“: das Urteil vor dem Leser der Pipeline — der schwarze Hang stand grün)
const stoffBruchUrteil = (nach, vor, mutante = null) => {
    if (!nach || !(nach.n > 0) || mutante === "Stoff blind") return null;
    const alt = new Set(((vor && vor.stoffe) || []).map((s) => s.stoff));
    const neu = (nach.stoffe || []).filter((s) => !alt.has(s.stoff));
    if (!neu.length && !(nach.n > ((vor && vor.n) | 0))) return null;
    const namen = neu.map((s) => `${s.stoff} an ${s.objekt}`).join(", ") || `${nach.n - ((vor && vor.n) | 0)} weitere`;
    return `${nach.n} Stoff${nach.n > 1 ? "e zeichnen" : " zeichnet"} nicht (die Pipeline steht im Fehler, three überspringt ihren Draw still): ${namen}${nach.kopf ? ` — GPU-Wache: ${nach.kopf}` : ""}`; // prettier-ignore
};
// DER REST DES AKTS (platz8 A134, Koordinator 15.12. 09:00: „probe scheitert an seinen Fristen“): das Bild im Akt der Probe las
// seinen Rest ab dem ANFANG der Probe (`fh.seit`) — nach Urteil, Hin und dem Warten des Bodens (bis 120 s) blieb ihm max(1 s, Rest −
// Reserve) = 1 s, der Schuss riss. Der innere Akt rechnet ab SEINEM Anfang (`innenAb`), seine Frist leitet `bildFrist` aus dem Gerät ab
// (Takte, Ankunft); die Schritte davor tragen je ihre eigene Bedingung (Wache, Quittung, `bodenWeiter`). Band: Gray & Cheriton 1989 —
// eine Frist gehört dem, der wartet, nie dem Weg davor. Mutante „Rest ab Probe“: der alte Rest
const aktRestMs = (fh, jetzt, haltMs, mutante = null) => (fh && Number.isFinite(fh.seit) ? haltMs - (jetzt - (mutante !== "Rest ab Probe" && Number.isFinite(fh.innenAb) ? fh.innenAb : fh.seit)) : null); // prettier-ignore
// DER BLOB, DER DIE TÜR HÄLT (platz8 A134, Koordinator 15.12. 09:00: an der OMEN lebte ein fremder Blob 5 min, zwei Blobs entwerteten
// je das Bild des anderen): rein über die Liste der Tausche — je Datei ihr letzter Eintrag; ein fremder Blob eines Machers lebt über
// seiner Ankunft (der erste Takt mit Boden 0 nach ihm, `angekommen`; ohne sie der Deckel des Bodens) plus EIN Bild (`bildMs`), und ein
// anderer Macher wirkte seitdem an der Tür oder steht in ihrer Reihe (`andere`: [autor, ms]) → je Akt eine Zeile mit dem Halter.
// Band: Erlang/OTP release_handler — eine Installation zur Zeit; Mutante „Blob ewig“: das Urteil sieht die Lebenszeit nicht.
// Ein Blob, den die Linie trägt (`linie(datei)`, platz54 A250, Koordinator 18.12.: Akt 1458 und 1497 hielten 3 196–4 499 s „die Tür“,
// beide Blobs längst gelandet), hält nichts: gelandet = gefahren. Mutante „Linie hält“: das Urteil sieht die Linie nicht
const blobHaltUrteil = (liste, jetzt, { bildMs, deckelMs, andere = [], linie = () => null }, mutante = null) => {
    if (mutante === "Blob ewig") return [];
    const letzt = new Map();
    for (const t of liste || []) letzt.set(t.datei, t);
    const je = new Map();
    const traegtLinie = (t) => {
        const l = mutante === "Linie hält" || !t.blob ? null : linie(t.datei);
        return !!l && (String(l).startsWith(String(t.blob)) || String(t.blob).startsWith(String(l)));
    };
    for (const t of letzt.values()) {
        if (!t.fremd || !(t.nr > 0) || ["folge", "laden"].includes(t.autor) || traegtLinie(t)) continue;
        const grenzeMs = (t.angekommen ? t.angekommen - t.seit : deckelMs) + bildMs;
        if (jetzt - t.seit <= grenzeMs) continue;
        const wer = [...new Set(andere.filter(([a, ms]) => a !== t.autor && !["folge", "laden"].includes(a) && ms >= t.seit).map(([a]) => a))];
        if (!wer.length) continue;
        const e = je.get(t.nr) || { nr: t.nr, autor: t.autor, dateien: [], lebtS: Math.round((jetzt - t.seit) / 1000), grenzeS: Math.round(grenzeMs / 1000), andere: wer }; // prettier-ignore
        e.dateien.push(t.datei);
        je.set(t.nr, e);
    }
    return [...je.values()].map((e) => Object.assign(e, { zeile: `BLOB HÄLT DIE TÜR: Akt ${e.nr} (${e.autor}) trägt ${e.dateien.slice(0, 4).join(", ")} seit ${e.lebtS} s — Ankunft + ein Bild sind ${e.grenzeS} s; seitdem an der Tür: ${e.andere.join(", ")} — der Zug ist \`probe <datei> -- bild …\` (hin, Boden, Bild, zurück am Stück), sonst \`tausch … --zurueck\`` })); // prettier-ignore
};
// DIE WELT SIEHT IHRE GRENZE KOMMEN (platz8 A134, Koordinator 15.12. 09:11: :4496 bei 3 336 von 4 192 MB, ≈ 180 MB je Tausch-Paar,
// die Meister-Welt starb 07:30 stumm am V8-OOM): rein über die Lesung des Heaps und die Tausche seit dem Laden mit ihrem Heap danach
// (`liste`: {autor, was, mb}) — über 85 % der Grenze EINE Zeile je 5-%-Stufe mit den Haltern (die Akte, nach denen der Heap am
// meisten stieg). Band: V8 `AddNearHeapLimitCallback` / node `--heapsnapshot-near-heap-limit` (2020) — der Ruf VOR der Grenze, nie danach;
// Mutante „Heap stumm“: das Urteil sieht die Grenze nicht. A148 (platz5): `lesung.mb` ist der V8-Heap der Seite (CDP `usedSize`), die
// Spur je Tausch die Seite NACH dem Collector desselben Tauschs — `performance.memory` trug die Puffer außerhalb und den Müll davor
// (Chromium memory_info.cc 2024: usedJSHeapSize = used_heap_size + external_memory; OMEN :4851 4 476 „von 4 192“, ≈ +400 je Tausch)
const heapGrenzeUrteil = (lesung, liste, mutante = null) => {
    if (mutante === "Heap stumm" || !lesung || !(lesung.limitMb > 0) || !(lesung.mb > 0)) return null;
    const anteil = lesung.mb / lesung.limitMb;
    if (anteil <= 0.85) return null;
    const je = new Map();
    let vor = null;
    for (const t of liste || []) {
        if (vor != null && t.mb > vor) {
            const k = `${t.was} (${t.autor})`;
            const e = je.get(k) || { k, mb: 0, n: 0 };
            [e.mb, e.n] = [e.mb + (t.mb - vor), e.n + 1];
            je.set(k, e);
        }
        vor = t.mb;
    }
    const halter = [...je.values()].sort((a, b) => b.mb - a.mb).slice(0, 3);
    const stufe = Math.floor(anteil * 20);
    return { stufe, zeile: `HEAP AN DER GRENZE: ${lesung.mb} von ${lesung.limitMb} MB (${Math.round(anteil * 100)} %, Schwelle 85 % — V8 near-heap-limit)${lesung.seiteMb != null ? ` — Seite ${lesung.seiteMb} MB, Fäden ${lesung.mb - lesung.seiteMb} MB${lesung.faeden && lesung.faeden.length ? ` (${heapFaedenZeile(lesung.faeden)})` : ""}` : ""} — ${halter.length ? `der Heap stieg seit dem Laden nach ${halter.map((e) => `${e.k} +${e.mb} MB × ${e.n}`).join(" · ")}` : "kein Tausch seit dem Laden trug ihn"} — ein Gedächtnis hält alte Fassungen; die Welt stirbt am nächsten Paar, wenn es nicht fällt` }; // prettier-ignore
};
// DER KÄFIG, NICHT DIE SEITE (platz54 A250, Koordinator 18.12. 18:55: zwei V8-OOM an :4496 ohne Stoß davor, `CALL_AND_RETRY_LAST`
// im Abbild): die Lesung der Grenze ist die Summe der Heaps ALLER Isolate (Seite und jeder Faden — EIN Käfig von 4 GiB, V8 9.2
// pointer-compression cage) gegen das Kleinere aus Käfig und `jsHeapSizeLimit`; die Seite allein (`usedSize`) sah die Fäden nie, in
// denen die Gelände-Bücher ihren Guss neu bauen. `H` aus `heapLesen` ({ mb, seiteMb: { belegtMb } }), `kaefigMb` die Decke, `limitMb`
// die Grenze der Seite oder 0 (ungelesen). (rein) → { mb, limitMb, seiteMb } | null. Mutante „Seite allein“: die Lesung vor A250
const heapLesungKaefig = (H, kaefigMb, limitMb, mutante = null) => {
    if (!H || !(H.mb > 0) || !(kaefigMb > 0)) return null;
    const seiteMb = H.seiteMb && H.seiteMb.belegtMb > 0 ? Math.round(H.seiteMb.belegtMb) : null;
    const grenze = Math.round(Math.min(kaefigMb, limitMb > 0 ? limitMb : kaefigMb));
    if (mutante === "Seite allein") return seiteMb ? { mb: seiteMb, limitMb: grenze } : null;
    return { mb: Math.round(H.mb), limitMb: grenze, seiteMb, faeden: heapFaedenJe(H.isolate, mutante) };
};
// DIE FÄDEN BEIM NAMEN (platz54 A250, Koordinator 18.12.: am Reise-Ort 2,9 × des Heims, das Gedächtnis eines Fadens nur 1,07 × — der
// Rest hängt an der Zahl der Fäden oder am Bau-Stoß; die Zeile nannte die Summe der Fäden, nie wer sie hält): die Isolate aus `heapLesen`
// ([{ name: "seite" | "voxel" | "gau #2" | "blob", mb }]) → je Name (ohne „#k“) MB und Zahl, die größten zuerst; ein Faden ohne
// `new Worker(url, { name })` heißt „blob“ (`fadenNamen`) und trägt `ohneName`. Band: Chromium `Runtime.getHeapUsage` je Ziel (CDP 2024,
// je Worker ein eigenes Isolat im selben Käfig). (rein) → [{ name, mb, n, ohneName }] | null. Mutante „Fäden namenlos“: die Summe allein
const heapFaedenJe = (isolate, mutante = null) => {
    if (mutante === "Fäden namenlos" || !Array.isArray(isolate)) return null;
    const je = new Map();
    for (const x of isolate) {
        if (!x || x.name === "seite" || !(x.mb >= 0)) continue;
        const name = String(x.name || "blob").replace(/ #\d+$/, "");
        const e = je.get(name) || { name, mb: 0, n: 0, ohneName: /^(blob|faden)$/.test(name) };
        [e.mb, e.n] = [e.mb + x.mb, e.n + 1];
        je.set(name, e);
    }
    return [...je.values()].map((e) => ({ ...e, mb: Math.round(e.mb) })).sort((a, b) => b.mb - a.mb);
};
// die Fäden in einer Zeile (rein, Leser die Grenz-Zeile und `akt` HEAP): „voxel 1400 · gau 700 × 2 · blob 300 OHNE NAMEN“
const heapFaedenZeile = (faeden) => (faeden || []).map((e) => `${e.name} ${e.mb}${e.n > 1 ? ` × ${e.n}` : ""}${e.ohneName ? " OHNE NAMEN" : ""}`).join(" · "); // prettier-ignore
// DAS KRANKE VORHER (A160, Koordinator 16.12.: die Heilung der leeren Welt fiel am eigenen Rückzug, 31,3 → 85,5 ms bei 607 000 Dreiecken
// danach): die Bildzeit vergleicht nur zwei gesunde Bilder — trug das Vorher GPU-Fehler in seinen Bildern (`gpu`, die Meldungen der
// GPU-Wache, `_gpuWache.n` über dem Fenster) oder zeichnete es nichts (`rufe` 0), verwarf die GPU seine Befehlspuffer (W3C WebGPU
// §queue.submit: ein ungültiger Puffer wird ganz verworfen) und seine Bildzeit misst Leere. (rein) → der Grund oder null
const vorherKrank = (vor, mutante = null) => {
    if (mutante === "Vorher blind" || !vor) return null;
    if (vor.gpu > 0) return `das Vorher trug ${vor.gpu} GPU-Fehler in ${(vor.reihe || []).length} Bildern`;
    if (vor.rufe === 0) return "das Vorher zeichnete nichts ins Bild (0 Zeichen-Rufe)";
    return null;
};
const dreieckeZeile = (vor, w) => (vor && w && (vor.dreiecke > 0 || w.dreiecke > 0) ? ` bei ${Math.round((vor.dreiecke || 0) / 1000)} k → ${Math.round((w.dreiecke || 0) / 1000)} k Dreiecken` : ""); // prettier-ignore
const tauschRueckGrund = (vor, w, hs, B = TAUSCH_BAND, amOrt = false) => {
    if (!w || w.ruht) return null;
    if (w.wurf > 0) return `das Bild warf ${w.wurf}-mal nach dem Tausch${w.wurfZeile ? ` (${w.wurfZeile})` : ""}`;
    const stoff = stoffBruchUrteil(w.stoff, vor && vor.stoff);
    if (stoff) return stoff;
    const halb = !amOrt && (w.naht || []).find((u) => u && u.urteil === "HALB");
    if (halb) return `die Welt zeichnet nach dem Tausch nicht (Naht HALB · ${halb.was}: ${halb.rufe} Zeichen-Rufe in ${halb.bilder} Bildern, Boden ${halb.bodenVor} → ${halb.boden})`; // prettier-ignore
    const schwarz = hs ? schwarzUrteil(hs, w.rufe) : null;
    if (schwarz) return schwarz;
    const A = w.ableitung || null;
    const nach = A && A.ende > 0 ? ` (nach dem Ende der Ableitung in Bild ${A.ende}, ${(A.endeMs / 1000).toFixed(1)} s)` : ""; // prettier-ignore
    // dieselbe Größe (`wacheGroesse` still) und der Schritt der Reihen über der Toleranz (`bildZeitUrteil`) — nie zwei Mediane; schloss
    // die Ableitung in der Frist nicht (A31b, `ableitungWartet`), urteilt die Bildzeit der Nachreicher an der geschlossenen Welt
    // … und nur an einem gesunden Vorher (`vorherKrank`): Wurf, Stoff, Naht und schwarze Mitte oben bleiben scharf
    const u = !ableitungWartet(A) && !(amOrt && !A) && vor && !vorherKrank(vor) && !wacheGroesse(vor, w) ? bildZeitUrteil(vor.reihe, w.reihe, B) : null; // prettier-ignore
    if (u && u.schlechter) return `die Bildzeit stieg über das Band: ${u.vorMs.toFixed(1)} → ${u.nachMs.toFixed(1)} ms je gezeichnetes Bild${dreieckeZeile(vor, w)}, Schritt +${u.schritt} ms (98 %: ${u.unten} … ${u.oben})${nach} (Band: Schritt über ${u.toleranz} ms = ${B.toleranz} × davor und über ${B.ms} ms)`; // prettier-ignore
    return null;
};
// die Zeile (rein): `ms` wie lange der Akt die Tür hielt, `b` die Uhr des Bilds (oder null/ungelesen), `welt` steht · heilt · ist tot,
// `liegen` was der Akt am Speicher liegen ließ ({ mb, buecher } aus `aktLiegen`, oder null: ungelesen), `tot` die Zeile des schwarzen
// Bilds (`schwarzUrteil` mit Akt und Täter-Kandidat) oder null, `raum` der Raum der Ladung (`raumZeile`) oder null
// DAS BILD DER MITTE (rein, werk19): Luma und Schwarz-Anteil des letzten Schnappschusses eines Akts (`schwarzLesen` → `pngHelle`
// { mittel, n, nullN }) → { luma, schwarz } | null; die Zeile vorher (der Akt davor) → nachher, oder die Zeichen-Rufe, wenn keiner kam
const mitteWert = (hs) => {
    const h = Array.isArray(hs) && hs.length ? hs[hs.length - 1] : null;
    return h && h.n > 0 ? { luma: Math.round(h.mittel), schwarz: Math.round((100 * h.nullN) / h.n) } : null;
};
const mitteZeile = (v, n, rufe) => (!n ? (rufe === 0 ? "Bild der Mitte: 0 Zeichen-Rufe" : null) : `Bild der Mitte Luma ${v && v.luma !== n.luma ? `${v.luma} → ` : ""}${n.luma}, schwarz ${v && v.schwarz !== n.schwarz ? `${v.schwarz} → ` : ""}${n.schwarz} %`); // prettier-ignore
// DER PREIS DER WACHE IN JEDER ANTWORT (Koordinator 14:30: „steht er nirgends, ist rot über 0,05 ms nicht prüfbar“): Fassung, Takte,
// gestoßene Zeilen, ms je Takt und je Bild — dieselben Zahlen wie `/akt.leistung.wache`, aus dem Schlag der Tür (kein Akt)
const wacheZeile = (w) => (!w ? " · WACHE fehlt in der Seite" : ` · WACHE v${w.v} · ${w.takte} Takte · ${w.zeilen} Zeilen · ${w.msTakt ?? "?"} ms je Takt · ${w.msJeBild ?? "?"} ms je Bild${w.rot ? " ROT" : ""}`); // prettier-ignore
const wirkungZeile = (ms, b, welt, liegen, tot = null, raum = null, mitte = null) => {
    const s = `hielt die Tür ${(ms / 1000).toFixed(1)} s`;
    const bild = !b ? "" : b.ungelesen ? ` · längstes Bild ungelesen (${b.ungelesen})` : ` · längstes Bild ${b.maxMs} ms (${b.ueber100} über 100 ms von ${b.bilder} Bildern) — die Welt ${b.maxMs <= WIRKUNG_DURCH_MS ? "zeichnete durch" : `stand ${b.maxMs} ms`}`; // prettier-ignore
    const verdeckt = b && b.verdeckt ? ` · VERDECKT auf der Welt (ein eigenes Feld der Instanz, kein Tausch erreicht sie): ${b.verdeckt.slice(0, 8).join(", ")}${b.verdeckt.length > 8 ? ` … ${b.verdeckt.length}` : ""}` : ""; // prettier-ignore
    return `${s}${bild}${verdeckt}${liegenZeile(liegen)}${raum ? ` · ${raumZeile(raum)}` : ""}${mitte ? ` · ${mitte}` : ""} · die Welt ${welt}${tot ? ` · ${tot}` : ""}`;
};
// DER RAUM DER LADUNG BEIM MACHER (fluss 50, `raumLeeren` in der Tür): ob die neue Welt in einen leeren Raum bootete — der Haufen
// der neuen Seite vor dem Boot gegen die Grenze (100 MB), der alte Reiter mit seinem Haufen. (rein) → „lud in einen leeren Raum: …“
// Der Prozess (fluss 51): `prozess` { ging, neu } die Renderer des Browsers, die mit der Ladung gingen und kamen (CDP
// SystemInfo.getProcessInfo vor dem neuen Reiter und nach der Navigation) — ging keiner, bootete die Welt in einen Prozess, der
// schon lebte (Chrome teilt gleiche Orte über der weichen Grenze, docs/process_model_and_site_isolation.md, und im Versuch
// ProcessPerSiteMainFrameThreshold); `bereitS` die Sekunde, in der die Treppe sie bereit sah (Renderer bereit, Ladeschirm weg); `stehtS` das Steht
// der Ankunft (jede Stufe im Blick zu, `ankunft.steht`) mit `nachMb`/`lebtMb`, den Seiten der Isolate und was davon lebt (belegt + Puffer,
// ohne Collector) — an der 4496 7.12. 03:53: bereit nach 82 s bei 2 683 Seiten, der Blick ganz erst nach 275,7 s; 947 MB zwei Akte
// nach dem Bereit: der Hub des Boots ist Müll, den der Collector binnen Sekunden findet
const RAUM_LEER_MB = 100;
const raumProzess = (p) => (!p ? "Renderer ungelesen" : !p.ging.length ? `KEIN RENDERER GING (neu ${p.neu.join(", ") || "keiner"}) — die Welt bootete in einen Prozess, der schon lebte` : `Renderer ${p.ging.join(", ")} → ${p.neu.join(", ") || "ein wartender"}`); // prettier-ignore
// DAS GEHEN DER ALTEN WELT (ankunftg4, `weltGehen`/`prozessEnde` in der Tür): ihr Gerät, ihr Renderer, ob er vor dem neuen Dokument
// endete. (rein) → „ · die alte Welt ging: …“ | „ · DER RENDERER DER ALTEN WELT … LEBTE …“ | ""
const raumGehen = (g) =>
    !g ? "" : g.lebt ? ` · DER RENDERER DER ALTEN WELT ${g.pid} LEBTE ${Math.round(g.endeMs / 1000)} s NACH DEM SCHLIESSEN NOCH — die neue Seite parst neben ihm (Gerät ${g.geraet}, ${g.geraetMs} ms)` : ` · die alte Welt ging: Gerät ${g.geraet} in ${g.geraetMs} ms, ${g.pid == null ? "ihr Renderer ungelesen" : `ihr Renderer ${g.pid} endete ${g.endeMs} ms nach dem Schließen`}`; // prettier-ignore
// DIE UHR DER SEITE (ankunftg4, `_ladeUhr` in stamm/dirigent-ankunft.js, `/akt.ankunft.glieder.uhr`): HTML → erster Skript-Abruf, das
// Bild, das den Parser hielt, der Draht je Skript bis `quelle`. (rein) → „ · Uhr der Seite: …“ | ""
const raumUhr = (u) => {
    if (!u) return "";
    const h = u.hielt && typeof u.hielt === "object" ? ` (das Bild hielt den Parser ${u.hielt.dauer} s ab ${u.hielt.ab} s${u.hielt.stil != null ? `, Stil und Layout ab ${u.hielt.stil} s` : ""}${u.hielt.wer !== "das Bild der Seite" ? `, ${u.hielt.wer}` : ""})` : typeof u.hielt === "string" ? ` (${u.hielt})` : ""; // prettier-ignore
    return ` · Uhr der Seite: HTML ${u.html} → erster Skript-Abruf ${u.skript} s${h} · Stau ${u.stau[0]} ${u.stau[1]} s · zuletzt da ${u.da[0]} ${u.da[1]} s (zuletzt angefragt ${u.spaet[0]} ${u.spaet[1]} s) · quelle ${u.quelle} s`; // prettier-ignore
};

Object.assign(WERKBANK_NAMEN, { stichSeiteSelbsttest, GPU_BAND, GPU_DES_AKTS, gpuUrteil, gpuSelbsttestAlle, gpuSelbsttest, GPU_TOD, gpuTodZeit, gpuTodArt, gpuTodZuordnen, gpuTodSelbsttest, gpuTodLesen, gpuTodLog, SCHWARZ, schnappWahl, kleinStufe, schwarzUrteil, schwarzUhr, TAUSCH_BAND, bildUhrSeite, BILD_ART, mitte, bildZeitUrteil, wacheGroesse, tauschRueckzug, TAUSCH_ABLEITUNG, bildNachAbleitung, wacheNachAbleitung, wacheFrist, tauschWacheBilder, ableitungOffenSeite, ableitungFortschritt, ableitungWartet, ableitungZeile, stoffBruchSeite, stoffBruchUrteil, aktRestMs, blobHaltUrteil, heapGrenzeUrteil, heapLesungKaefig, heapFaedenZeile, vorherKrank, dreieckeZeile, tauschRueckGrund,mitteWert, mitteZeile, wacheZeile, wirkungZeile, RAUM_LEER_MB, raumProzess, raumGehen, raumUhr }); // prettier-ignore
module.exports = { binden: () => { ({ WIRKUNG_DURCH_MS, fs, gitRuf, liegenZeile, path, raumZeile, root, rufe, stichSeiteNerv, stichSeiteWahl, stichSeiteZeile } = WERKBANK_NAMEN); } }; // prettier-ignore
