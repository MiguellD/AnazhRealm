"use strict";
// werkbank-tuer-wache.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): tuerWache · schrittNervSelbsttest · ladeOrtSelbsttest · nebenProzesse · schirmBuchen · NERV_DIENST
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { RAUM_LEER_MB, STAND, WACHE, WACHE_WECHSEL, argv, fs, path, raumGehen, raumProzess, raumUhr, stichSeiteZeile, werkbankRuf } = WERKBANK_NAMEN; // prettier-ignore

const raumZeile = (r) =>
    `${r.leerMb == null ? "lud in einen Raum, dessen Haufen ungelesen blieb" : r.leerMb <= RAUM_LEER_MB && (!r.prozess || r.prozess.ging.length) && !(r.gehen && r.gehen.lebt) ? "lud in einen leeren Raum" : "LUD IN EINEN RAUM, DER NICHT LEER WURDE"}: Haufen vor dem Boot ${r.leerMb == null ? "?" : r.leerMb} MB (der alte Reiter trug ${r.vorMb == null ? "?" : r.vorMb} MB in ${r.isolateVor == null ? "?" : r.isolateVor} Isolaten, die Schleuse ${r.ms} ms)${raumGehen(r.gehen)} · ${raumProzess(r.prozess)}${raumUhr(r.uhr)}${r.bereitS != null ? ` · bereit nach ${r.bereitS} s` : ""}${r.stehtS != null ? ` · der Blick ganz nach ${r.stehtS} s bei ${r.nachMb ?? "?"} MB${r.lebtMb != null ? ` (lebend ${r.lebtMb})` : ""}` : ""}${r.abgeloest ? ` · ABGELÖST nach ${r.abgeloest.s} s von ${r.abgeloest.durch} — die Zahl der Ankunft gilt nicht` : ""}`; // prettier-ignore
// DIE ANKUNFT DER LADUNG (ankunftg4, same.massstab.sprung#1; GTX 4490 7.12. 10:00Z: die Ankunft „laden“ wurde bei 63,3 s von einem
// fremden Tausch abgelöst, die Tausch-Ankunft stand nach 224,9 s — und keine Zeile sagte, dass die Zahl des Ladens nicht gilt): was die
// Seite über das Laden dieser Ladung sagt — die Uhr der Seite (`glieder.uhr` der Ankunft „laden“) und ob eine spätere Ankunft (ein
// Tausch, ein Sprung) sie ablöste, bevor sie stand; dann gilt ihre Zahl nicht. (rein) `r` der Raum der Ladung, `a` die jüngste Ankunft
// der Seite (`/akt.ankunft`, mit `letzte`), `um` der Beginn der Ladung → { uhr?, abgeloest: { s, durch }? } | null
function ladungAnkunft(r, a, um) {
    if (!r || !a) return null;
    const ab = Date.parse(um) - 5000;
    const neu = {};
    if (a.art === "laden" && Date.parse(a.um) >= ab && !r.uhr && a.glieder && a.glieder.uhr) neu.uhr = a.glieder.uhr;
    const l = a.art !== "laden" && r.stehtS == null && !r.abgeloest ? (a.letzte || []).find((x) => x.art === "laden" && Date.parse(x.um) >= ab && x.abgeloest != null && x.steht == null) : null; // prettier-ignore
    if (l) neu.abgeloest = { s: l.abgeloest, durch: `${a.art}${a.was ? ` ${a.was}` : ""}` };
    return Object.keys(neu).length ? neu : null;
}
// die jüngste Ladung durch die Schleuse für `/akt.ankunft.ladung`: ihr Steht ab der Navigation, ob die Zahl gilt, die Uhr der Seite, das Gehen
const ladungKurz = (buch) => {
    const L = buch.letzte.at(-1);
    if (!L || !L.raum) return null;
    const r = L.raum;
    return { n: buch.n, um: L.um, autor: L.autor, stehtS: r.stehtS ?? null, gilt: !r.abgeloest, abgeloest: r.abgeloest || null, uhr: r.uhr || null, gehen: r.gehen || null }; // prettier-ignore
};
// WAS DER AKT LIEGEN LIESS, BEIM MACHER (fluss 49; Meister 4496 7.12.: zwei V8-OOM in einer Nacht, die Zahl je Akt stand nur im Log
// der Tür und in `/akt.speicher.je` — kein Macher las sie): die lebenden Bytes je Buch seit dem Akt davor (`stichLesen`, die
// Stichprobe von V8 in jedem Isolat), gerundet, die drei größten Bücher beim Namen. Band: Chrome DevTools „Fix memory problems“
// (developer.chrome.com/docs/devtools/memory-problems): was nach einem Akt zusätzlich LEBT, ist der Kandidat des Lecks, nie der
// Hub des belegten Heaps. (rein) → „ · ließ +12 MB (gelaende-core +9 · …)“ | „ · Speicher ungelesen“ | ""
const liegenZeile = (l) => {
    if (l === undefined) return "";
    if (!l) return " · Speicher ungelesen";
    const mb = Math.round(l.mb);
    return ` · ließ ${mb > 0 ? "+" : ""}${mb} MB${l.buecher ? ` (${l.buecher})` : ""}${stichSeiteZeile(l.seite)}`;
};
const WIRKUNG_DURCH_MS = 100; // RAIL: Antwort binnen 100 ms — darüber sieht der Spieler das Bild stehen
// DAS BUCH DER LADUNGEN (takt 6; Schöpfer 6.12.: „ist der neustart der grund …“; Meister-Welt 6.12. 04:13 → 12:37: 33 Ladungen der
// Seite, je 65–70 s bis „steht“, die Folge nannte 6 beim Grund): jede Ladung der Seite geht durch `lade(grund)` der Tür und steht hier
// mit Klasse, Wort und Rufer — `/akt ladungen` zählt je Klasse, je Stunde und ohne Namen; die Seite trägt ihren Grund (`__ladeGrund`),
// die Folge nennt ihn an „die Welt steht nach …“. Eine Ladung, die die Seite selbst nahm (keine `lade` der Tür), steht als „selbst“.
// Band: webpack HMR — `module.hot.decline`/ein Update ohne accept-Grenze fällt auf `location.reload()` zurück und NENNT das Modul
// (`[HMR] Cannot apply update … – Full reload needed`, webpack 5 HotModuleReplacement.runtime); Vite meldet `[vite] page reload <datei>`
const LADE_KLASSE_OHNE = "ohne Grund";
const ladeBuchNeu = (jetzt = Date.now()) => ({ seit: jetzt, n: 0, je: {}, ohne: 0, letzte: [] });
function ladeBuchen(buch, grund, jetzt = Date.now()) {
    const g = grund && grund.klasse ? grund : { klasse: LADE_KLASSE_OHNE, text: String((grund && grund.text) || "") };
    const z = { um: new Date(jetzt).toISOString(), klasse: String(g.klasse).slice(0, 60), text: String(g.text || "").slice(0, 300), autor: g.autor || null };
    buch.n++;
    buch.je[z.klasse] = (buch.je[z.klasse] || 0) + 1;
    if (z.klasse === LADE_KLASSE_OHNE) buch.ohne++;
    buch.letzte.push(z);
    buch.letzte.splice(0, Math.max(0, buch.letzte.length - 12));
    return z;
}
// DER AUSLÖSER EINES LADENS AN DER TÜR VORBEI (werk28, rein): `halter` der Akt, der die Tür hält ({ nr, autor, was, seit }), `zuvor`
// der zuletzt geendete ändernde Akt ({ nr, autor, was, ende }), `bruch` die letzte rote Zeile der alten Seite ({ um, text }), `art` die
// Navigation des neuen Dokuments (reload · navigate), `verworfen` (Chrome verwarf den Reiter) → { text, autor, aktNr }
const SELBST_FENSTER_MS = 15000; // so nah liegt ein Akt oder eine rote Zeile am Laden, um sein Täter zu heißen
function selbstTaeter({ halter, zuvor, bruch, jetzt, art = null, verworfen = false }) {
    const teile = [verworfen ? "Chrome verwarf den Reiter und lud ihn neu (wasDiscarded)" : `die Seite lud sich selbst${art ? ` (${art})` : ""}`];
    const akt = halter || (zuvor && jetzt - zuvor.ende < SELBST_FENSTER_MS ? zuvor : null);
    if (akt) teile.push(halter ? `im Akt ${akt.nr} (${akt.autor} · ${akt.was}${Number.isFinite(akt.seit) ? `, seit ${Math.round((jetzt - akt.seit) / 1000)} s` : ""})` : `${Math.round((jetzt - akt.ende) / 1000)} s nach Akt ${akt.nr} (${akt.autor} · ${akt.was})`); // prettier-ignore
    if (bruch && bruch.um && jetzt - bruch.um < SELBST_FENSTER_MS) teile.push(`zuletzt rot vor ${((jetzt - bruch.um) / 1000).toFixed(1)} s: ${String(bruch.text).slice(0, SPIEL_ROT_ZEICHEN)}`); // prettier-ignore
    if (teile.length === 1) teile.push(`kein Akt und keine rote Zeile der Seite in den ${SELBST_FENSTER_MS / 1000} s davor`);
    return { text: teile.join(" · "), autor: akt ? akt.autor : null, aktNr: akt ? akt.nr : null };
}
// DIE ROTE ZEILE DES SPIELS (platz3 A128, rein; OMEN 14.12. Akt 8399 · 8401 · 8403 · 8405: vier Züge luden die geteilte Welt selbst, jeder
// BRUCH DER TÜR nannte „seit 29–43 s“ und KEINEN Grund): der EINE Melder des Spiels (`_bruchMelden` → `log(…, "ERROR")`, stamm/dienst.js)
// schreibt mit console.log — die Tür las als rot nur console.error und WebGPU-Zeilen, also ging „WELT-WECHSEL: der Tausch am Ort brach
// (<Wurf>) — die Seite lädt neu“ mit der Seite verloren, obwohl `selbstTaeter` genau diese Zeile erwartet. → der Satz ohne Kopf | null.
// Band: Erlang/OTP (Armstrong 2003) — ein Prozess, der fällt, hinterlässt seinem Wächter IMMER den Grund (exit reason, 1 von 1);
// 200 Zeichen tragen den Satz des Melders (39) samt Wurf und erster Stapelzeile und bleiben in der Zeile des Lade-Buchs (300)
const SPIEL_ROT_ZEICHEN = 200;
const spielRot = (text) => {
    const m = /^\[[^\]\n]{1,60}\] \[ERROR\]\s+(\S[^\n]*)/.exec(String(text == null ? "" : text));
    return m ? m[1].slice(0, SPIEL_ROT_ZEICHEN) : null;
};
// DER WURF EINER NAVIGATION (rein): so nennt puppeteer den Griff, unter dem die Seite ihr Dokument wechselte — der Wurf kommt VOR dem
// Ereignis `framenavigated`, das den Täter setzt (beide gehören zu EINEM Commit der Navigation, CDP Runtime.executionContextsCleared →
// Page.frameNavigated); der Zug wartet das Ereignis höchstens SELBST_EREIGNIS_MS ab, statt am rohen Wurf zu enden
const SELBST_EREIGNIS_MS = 3000;
const navigationsWurf = (text) => /Execution context was destroyed|Cannot find context with specified id|frame (?:was|got) detached|Inspected target navigated or closed/i.test(String(text == null ? "" : text)); // prettier-ignore
// das Bild für `/akt`: je Klasse (die häufigste zuerst), je Stunde seit dem Beginn des Buchs, ohne Namen und die letzten Ladungen
const ladeBild = (buch, jetzt = Date.now()) => ({
    seit: new Date(buch.seit).toISOString(),
    n: buch.n,
    jeStunde: +((buch.n * 3600000) / Math.max(3600000, jetzt - buch.seit)).toFixed(2),
    ohne: buch.ohne,
    je: Object.fromEntries(Object.entries(buch.je).sort((a, b) => b[1] - a[1])),
    letzte: buch.letzte.slice(-6),
});
// DER ORT JEDES LADENS (werk9; GTX 4490 7.12. 06:46:15 UTC: der kalte Weg der Folge — stamm/bild-himmel.js — setzte den Spieler vom
// Markt Daetert auf die wache-halde 0 90,8 0, die Tür war mit `start --ort dorf` gestartet): den Ort stellte bis hier NUR die Heilung
// zurück; der Weg von Hand, der kalte Weg, der Zug ohne Ankunft, die Treppe und der Start luden, wohin die Seite fiel. Jetzt fragt
// jede Ladung der Tür (`lade`) EIN Glied: der Ort ist der des Spielers vor dem Laden (gelesen aus einer STEHENDEN Welt am Ende jedes
// Akts, `speicherLesen`; er reist mit der Übergabe und zur Treppe), sonst der Start-Ort der Tür (`start --ort`). Der Ursprung 0 0 ist
// nie ein Stand — er ist die Spur einer Seite, die ihren Ort verlor (OMEN 7.12. 00:22:57 „am Ort 0 0“, GTX 06:46). Eine Ladung, die
// die Seite selbst nahm (`nav`: der Wechsel der Welt am Ort), wechselt den Ort gewollt und fragt nie. Band: Bukkit/Minecraft sichert
// den Spieler alle 6 000 Ticks (300 s) — ein Neu-Laden dort verliert höchstens den Weg seit dem letzten Sichern; hier liegt der Ort
// höchstens einen Akt zurück und steht nach dem Laden auf LADE_ORT_M genau, sonst bricht die Ladung laut
const LADE_ORT_M = 2;
const ladeOrtPaar = (o) => Array.isArray(o) && o.length >= 2 && Number.isFinite(o[0]) && Number.isFinite(o[1]);
// DAS ERBE DER WELT (werkzeug2 A83; Kubernetes StatefulSet 2024: ein Pod kehrt mit derselben Identität wieder — Name, Netz, Speicher,
// 3 von 3 gleich; systemd 2024: Restart= hebt höchstens StartLimitBurst 5 je 10 s): die sterbende Tür reicht ihrem Nachfolger (die
// Treppe, Stufe 2, und die Wiederkehr in `tuerDa`) `WERKBANK_LADE_ORT` = { reise, welt, saat, ort, blick } — der Reise-Satz der Welt,
// die sie trug, ihre Kennung und Saat, der Ort und der Blick des Spielers; ohne Reise-Satz ist es die Welt des Starts
function weltErbe(o) {
    if (!o || typeof o !== "object") return null;
    const reise = typeof o.reise === "string" && /^reise\s+-?\d/.test(o.reise) ? o.reise.trim() : null;
    if (!reise && !ladeOrtPaar(o.ort)) return null;
    return { reise, welt: o.welt != null ? String(o.welt) : null, saat: o.saat != null ? o.saat : null, ort: ladeOrtPaar(o.ort) ? [o.ort[0], o.ort[1]] : null, blick: ladeOrtPaar(o.blick) ? [o.blick[0], o.blick[1]] : null }; // prettier-ignore
}
// das Urteil der Wiederkehr: `geboren` = { welt, saat, ort } der Seite nach dem Erwachen → null (sie trägt die Welt des Erbes, der
// Spieler steht auf LADE_ORT_M an seinem Ort) | der Satz „WELT ROT …“, der als Banner vorn steht
function weltErbeUrteil(erbe, geboren) {
    if (!erbe) return null;
    const g = geboren || {};
    const r = erbe.reise ? ` (Reise ${erbe.reise})` : "";
    if (erbe.welt != null && String(g.welt) !== erbe.welt) return `WELT ROT: die Tür trägt ${g.welt == null ? "keine Welt" : g.welt}, sie trug ${erbe.welt}${r}`; // prettier-ignore
    if (erbe.saat != null && String(g.saat) !== String(erbe.saat)) return `WELT ROT: die Tür trägt die Saat ${g.saat}, sie trug ${erbe.saat} in ${erbe.welt}${r}`; // prettier-ignore
    if (erbe.ort && (!ladeOrtPaar(g.ort) || Math.hypot(g.ort[0] - erbe.ort[0], g.ort[1] - erbe.ort[1]) > LADE_ORT_M)) return `WELT ROT: der Spieler steht ${ladeOrtPaar(g.ort) ? g.ort.map(Math.round).join(" ") : "ohne Ort"}, er stand ${erbe.ort.map(Math.round).join(" ")} in ${erbe.welt || "der Welt des Starts"}${r}`; // prettier-ignore
    return null;
}
const LADE_ORT_ERBE = (() => {
    try {
        return weltErbe(JSON.parse(process.env.WERKBANK_LADE_ORT || "null"));
    } catch {
        return null;
    }
})();
// DER SELBSTTEST DES ERBES (`start --selbsttest`): die Reise-Welt kehrt am Ort wieder (grün), die Dorf-Welt am Dorf statt der Reise
// steht ROT, die richtige Welt mit dem Spieler am Dorf steht ROT, ein Erbe ohne Reise bleibt die Welt des Starts, ein leeres Erbe
// urteilt nie; `urteil` ersetzt die Mutante
function weltErbeSelbsttest(urteil = weltErbeUrteil) {
    const f = [];
    const E = weltErbe({ reise: "reise -49.75 -96.26", welt: "ort-4975s-9626w", saat: 4975, ort: [12.4, -30.1], blick: [0.4, -0.1] });
    const fall = (name, soll, erbe, geboren) => {
        const u = urteil(erbe, geboren);
        if (soll ? !u || !u.startsWith(soll) : u) f.push(`ERBE ${name}: ${u || "still"}`);
    };
    if (!E || E.reise !== "reise -49.75 -96.26" || E.welt !== "ort-4975s-9626w") f.push(`ERBE gelesen: ${JSON.stringify(E)}`);
    fall("die Reise-Welt kehrt am Ort wieder", null, E, { welt: "ort-4975s-9626w", saat: 4975, ort: [13, -30] });
    fall("die Dorf-Welt am Dorf statt der Reise", "WELT ROT: die Tür trägt still-weiher", E, { welt: "still-weiher", saat: 1, ort: [-1168, -652] }); // prettier-ignore
    fall("die Reise-Welt, der Spieler am Dorf", "WELT ROT: der Spieler steht -1168 -652", E, { welt: "ort-4975s-9626w", saat: 4975, ort: [-1168, -652] }); // prettier-ignore
    fall("die Saat der Welt wechselte", "WELT ROT: die Tür trägt die Saat 7", E, { welt: "ort-4975s-9626w", saat: 7, ort: [13, -30] }); // prettier-ignore
    fall("ein Erbe ohne Reise am Ort", null, weltErbe({ ort: [-1290, -1307] }), { welt: "still-weiher", saat: 1, ort: [-1290, -1307] }); // prettier-ignore
    fall("kein Erbe urteilt nie", null, weltErbe(null), { welt: "still-weiher", ort: [0, 0] });
    return f;
}
// `stand` = { ort: [x, z], blick: [gier, nick] | null } (der zuletzt gelesene Ort), `start` = der Messort der Tür ({ id, x, z, dorfZug }
// aus scripts/lib/welt-orte.cjs `messort`) | null, `nav` = die Seite lud sich selbst → { ort, blick, quelle, dorfZug } | null
function ladeOrt(stand, start, nav = null) {
    if (nav) return null;
    if (stand && ladeOrtPaar(stand.ort) && !(stand.ort[0] === 0 && stand.ort[1] === 0))
        return { ort: [stand.ort[0], stand.ort[1]], blick: ladeOrtPaar(stand.blick) ? [stand.blick[0], stand.blick[1]] : null, quelle: "stand", dorfZug: true, adresse: stand.adresse || null }; // prettier-ignore
    if (start && ladeOrtPaar([start.x, start.z])) return { ort: [start.x, start.z], blick: null, quelle: `start --ort ${start.id}`, dorfZug: start.dorfZug !== false }; // prettier-ignore
    return null;
}
// nach der Ladung (die Seite steht, `einrichten` lief): `lies` → [x, z] des Spielers | null, `stellen(vor)` stellt ihn an den Ort,
// `blicke([gier, nick])` gibt ihm den Blick → die Zeile des Buchs { vor, quelle, kam, nach, gestellt } | null; steht er danach nicht
// am Ort, wirft das Glied beim Namen (nie still am Ursprung)
// DER STAND IST (ADRESSE, x, z) (A162, :4496 16.12. 05:55: „vor -1168 -652 (stand) → kam 9 -7 → nach -1168 -652 (gestellt)“ — die
// Welt stand am Vulkan, die Tür hatte x/z der Heimat ohne Adresse gemerkt, stellte den Spieler darauf, und das Verlassen speicherte
// ihn): trägt die Seite nach dem Laden eine andere Adresse als der Stand, gilt, wo sie ankam — kein Stellen, kein Blick
async function ortNachLaden(vor, { lies, stellen, blicke, adresse = null }) {
    if (!vor) return null;
    const weit = (p) => !ladeOrtPaar(p) || Math.hypot(p[0] - vor.ort[0], p[1] - vor.ort[1]) > LADE_ORT_M;
    const kam = await lies();
    const da = vor.adresse && adresse ? await adresse() : null;
    if (da && da !== vor.adresse) return { vor: vor.ort, quelle: vor.quelle, kam: ladeOrtPaar(kam) ? kam : null, nach: kam, gestellt: false, fremd: `${vor.adresse} → ${da}` }; // prettier-ignore
    const gestellt = weit(kam);
    if (gestellt) await stellen(vor);
    if (vor.blick) await blicke(vor.blick);
    const nach = gestellt ? await lies() : kam;
    if (weit(nach)) throw new Error(`DER ORT KAM NICHT AN: vor dem Laden ${vor.ort.join(" ")} (${vor.quelle}), die Seite kam bei ${ladeOrtPaar(kam) ? kam.join(" ") : "ohne Spieler"} an, nach dem Stellen ${ladeOrtPaar(nach) ? nach.join(" ") : "ohne Spieler"}`); // prettier-ignore
    return { vor: vor.ort, quelle: vor.quelle, kam: ladeOrtPaar(kam) ? kam : null, nach, gestellt };
}
// DER SELBSTTEST DES ORTS (`start --selbsttest`): je Lade-Weg der Tür eine Seite, die am Ursprung ankommt (wie 06:46) — der kalte Weg
// der Folge und der Weg von Hand behalten den Ort des Spielers, der Ursprung als Stand fällt auf den Start-Ort, die Welt des Orts
// (`nav`) fragt nie, eine Seite, die der Stellung nicht folgt, bricht laut. `glied` ersetzt die Mutante: „nur die Heilung“ (der Stand
// vor dem Schnitt) und „der Ursprung gilt“ müssen ROT stehen
async function ladeOrtSelbsttest(glied = ladeOrt) {
    const f = [];
    const DORF = { id: "dorf", x: -1168, z: -652, dorfZug: true };
    const weg = async (klasse, stand, start, ankunft, { nav = null, folgt = true, da = null } = {}) => {
        let p = ankunft;
        let b = null;
        const vor = glied(stand, start, nav, klasse);
        const z = await ortNachLaden(vor, { lies: async () => p, stellen: async (v) => void (folgt && (p = [...v.ort])), blicke: async (x) => void (b = x), adresse: da && (async () => da) }); // prettier-ignore
        return { z, p, b };
    };
    const fall = async (name, soll, ...a) => {
        try {
            const { z, p, b } = await weg(...a);
            const fehl = soll({ z, p, b });
            if (fehl) f.push(`${name}: ${fehl} (Buch ${JSON.stringify(z)})`);
        } catch (e) {
            f.push(`${name} warf: ${e.message}`);
        }
    };
    const am = (p, o) => ladeOrtPaar(p) && Math.hypot(p[0] - o[0], p[1] - o[1]) <= LADE_ORT_M;
    const STAND = { ort: [-1290, -1307], blick: [1.2, -0.1] };
    await fall("kalter Weg der Folge behält den Ort", ({ z, p }) => (!am(p, STAND.ort) ? `der Spieler steht bei ${p}` : !z || !z.gestellt || z.quelle !== "stand" ? "das Buch nennt den Ort nicht" : null), "kalt: Buch ohne heißen Weg", STAND, DORF, [0, 0]); // prettier-ignore
    await fall("Weg von Hand behält den Ort und Blick", ({ z, p, b }) => (!am(p, STAND.ort) ? `der Spieler steht bei ${p}` : !b || b[0] !== 1.2 ? "der Blick kam nicht zurück" : !z ? "kein Buch" : null), "von Hand", STAND, DORF, [0, 0]); // prettier-ignore
    await fall("Heilung behält den Ort", ({ p }) => (!am(p, STAND.ort) ? `der Spieler steht bei ${p}` : null), "Heilung", STAND, null, [0, 0]); // prettier-ignore
    await fall("der Ursprung ist kein Stand — der Start-Ort der Tür gilt", ({ z, p }) => (!am(p, [DORF.x, DORF.z]) ? `der Spieler steht bei ${p}` : z.quelle !== "start --ort dorf" ? `Quelle ${z.quelle}` : null), "kalt: Buch ohne heißen Weg", { ort: [0, 0], blick: null }, DORF, [0, 0]); // prettier-ignore
    await fall("die Seite kam am Ort an — keine Stellung", ({ z }) => (!z || z.gestellt ? "die Tür stellte ohne Not" : null), "von Hand", STAND, DORF, [-1289, -1306]); // prettier-ignore
    const HEIM = { ort: [-1168, -652], blick: [0.3, 0], adresse: "w@heim" };
    await fall("der Stand einer anderen Adresse stellt nicht", ({ z, p }) => (!am(p, [9, -7]) ? `der Spieler steht bei ${p}` : !z || z.gestellt || !z.fremd ? "das Buch nennt die fremde Adresse nicht" : null), "Heilung", HEIM, DORF, [9, -7], { da: "w@ort_76daf61a" }); // prettier-ignore
    await fall("der Stand derselben Adresse stellt", ({ p }) => (!am(p, HEIM.ort) ? `der Spieler steht bei ${p}` : null), "Heilung", HEIM, DORF, [9, -7], { da: "w@heim" }); // prettier-ignore
    await fall("die Welt des Orts (nav) fragt nie",({ z, p }) => (z !== null || p[0] !== 5 ? "die Tür griff in den Wechsel ein" : null), "die Welt des Orts", STAND, DORF, [5, 5], { nav: Promise.resolve() }); // prettier-ignore
    let laut = null;
    try {
        await weg("von Hand", STAND, DORF, [0, 0], { folgt: false });
    } catch (e) {
        laut = e.message;
    }
    if (!laut || !/DER ORT KAM NICHT AN/.test(laut)) f.push("eine Seite, die der Stellung nicht folgt, bricht nicht laut");
    return f;
}
const ladeOrtMutanten = async () => {
    const M = [
        ["nur die Heilung stellt den Ort zurück (vor werk9)", (s, st, nav, klasse) => (klasse === "Heilung" ? ladeOrt(s, st, nav) : null), /kalter Weg der Folge behält den Ort.*Weg von Hand behält den Ort/s], // prettier-ignore
        ["der Ursprung gilt als Stand", (s, st, nav) => (nav ? null : s && ladeOrtPaar(s.ort) ? { ort: s.ort, blick: s.blick, quelle: "stand" } : ladeOrt(s, st, nav)), /der Ursprung ist kein Stand/], // prettier-ignore
        ["der Stand ohne Adresse (vor A162)", (s, st, nav) => { const v = ladeOrt(s, st, nav); if (v) v.adresse = null; return v; }, /der Stand einer anderen Adresse stellt nicht/], // prettier-ignore
    ];
    const f = [];
    for (const [name, glied, rot] of M) {
        const r = await ladeOrtSelbsttest(glied);
        if (!rot.test(r.join(" | "))) f.push(`die Mutante „${name}“ steht nicht ROT am Fall (${r.join(" | ") || "grün"})`);
        else console.log(`  ORT (Mutante „${name}“): ROT an ${r.length} von 9 Prüfungen — ${r.map((x) => x.split(":")[0]).join(" · ")}`);
    }
    // das Erbe der Welt (A83): grün an 7 von 7, die Mutante „nur der Ort zählt“ (der Stand vor A83: die Wiederkehr am Dorf in
    // still-weiher war still) steht ROT
    f.push(...weltErbeSelbsttest());
    const nurOrt = (e, g) => weltErbeUrteil(e && { ...e, welt: null, saat: null }, g);
    const rotE = weltErbeSelbsttest(nurOrt);
    if (!rotE.some((x) => /Dorf-Welt am Dorf/.test(x))) f.push(`die Mutante „nur der Ort zählt“ steht nicht ROT am Erbe (${rotE.join(" | ") || "grün"})`); // prettier-ignore
    else console.log(`  ERBE (Mutante „nur der Ort zählt“): ROT an ${rotE.length} von 7 Prüfungen — ${rotE.map((x) => x.split(":")[0]).join(" · ")}`); // prettier-ignore
    return f;
};
// DER LADESCHIRM HAT EINEN NAMEN (werkbank1; GTX 4490 6.12. 17:40 und 17:52 UTC: zwei Ladeschirme ohne Seiten-Ladung — `/akt` kannte
// die Ladungen, nie den Schirm): je Schlag, der die Seite laden sieht (Ladeschirm, Welt-Wechsel am Ort, Stamm noch nicht da), steht
// EIN Abschnitt mit Klasse und Ursache — die erste Ankunft einer Seite trägt ihre Ladung aus dem Buch (dieselbe Herkunft binnen 60 s),
// ein Schirm in der lebenden Seite den Welt-Wechsel, die Ankunft (welt, sprung) oder den Akt, der die Welt eben änderte; was keiner
// davon trägt, zählt `ohne`. Gelesen am Schlag, der ohnehin liest — kein Ruf, keine Schleife.
const SCHIRM_OHNE = "ohne Namen";
const schirmBuchNeu = (jetzt = Date.now()) => ({ seit: jetzt, n: 0, ohne: 0, je: {}, letzte: [], jetzt: null, bereit: null });
const schirmSteht = (s) => !!(s && (s.lade || s.tausch || s.nein || s.gebrochen || s.bereit === false));
// der Schirm in einer Absage (werk28): ein Laden an der Tür vorbei trägt seinen Auslöser, nie nur „Ladung: selbst“
const schirmKurz = (J) => (J.klasse === "Ladung: selbst" && J.ursache ? `${J.klasse} — ${String(J.ursache).slice(0, 160)}` : J.klasse);
// `s` die Antwort des Schlags (nach `pulsSeite`, null: stumm oder ruhend), `k` = { jetzt, ladeBuch, akt: { nr, autor, was, ende } | null }
function schirmBuchen(buch, s, k) {
    if (!s) return buch.jetzt;
    const J = buch.jetzt;
    if (!schirmSteht(s)) {
        if (J) J.dauerS = Math.round((k.jetzt - J.ab) / 1000);
        buch.bereit = s.herkunft;
        return (buch.jetzt = null);
    }
    if (J && J.herkunft === s.herkunft && J.tausch === !!s.tausch) return J;
    const akt = k.akt && k.jetzt - k.akt.ende < 120000 ? `Akt ${k.akt.nr} (${k.akt.autor} · ${k.akt.was})` : null;
    const neuSeite = buch.bereit !== s.herkunft && !(J && J.herkunft === s.herkunft);
    const ladung = neuSeite ? ((k.ladeBuch && k.ladeBuch.letzte) || []).filter((z) => Math.abs(Date.parse(z.um) - s.herkunft) < 60000).pop() : null; // prettier-ignore
    const art = s.ankunft && /^(welt|sprung|tausch)$/.test(s.ankunft.art) ? s.ankunft.art : null;
    const [klasse, ursache] = ladung
        ? [`Ladung: ${ladung.klasse}`, `${ladung.text}${ladung.autor ? ` (${ladung.autor})` : ""}`]
        : neuSeite
          ? ["Ladung: selbst", k.selbst && Math.abs(k.selbst.um - s.herkunft) < 60000 ? k.selbst.text : "die Seite lud ohne die Tür (keine Ladung im Buch trägt ihre Herkunft)"] // prettier-ignore
          : s.tausch
            ? ["Welt-Wechsel am Ort", akt || "die Seite wechselte die Welt selbst (Tor, Beitritt, Wechsel)"]
            : art
              ? [`Ankunft: ${art}`, akt || "die Seite reiste selbst"]
              : akt
                ? ["nach einem Akt", akt]
                : [SCHIRM_OHNE, s.nein || "der Ladeschirm steht"];
    const z = { um: new Date(k.jetzt).toISOString(), ab: k.jetzt, herkunft: s.herkunft, tausch: !!s.tausch, klasse: klasse.slice(0, 60), ursache: String(ursache).slice(0, 300), dauerS: null }; // prettier-ignore
    buch.n++;
    buch.je[z.klasse] = (buch.je[z.klasse] || 0) + 1;
    if (z.klasse === SCHIRM_OHNE) buch.ohne++;
    buch.letzte.push(z);
    buch.letzte.splice(0, Math.max(0, buch.letzte.length - 12));
    return (buch.jetzt = z);
}
// das Bild für `/akt` (`ladeschirm`): der stehende Abschnitt mit Sekunden und Fortschritt (die letzte Regung, der Grund der Ankunft)
const schirmBild = (buch, puls, jetzt = Date.now()) => {
    const J = buch.jetzt, st = puls && puls.stand, a = puls && puls.ankunft; // prettier-ignore
    const fort = J ? { regungVorS: st && st.regung != null ? Math.round((jetzt - st.regung) / 1000) : null, grund: a && a.steht == null ? a.grund || null : null } : null; // prettier-ignore
    return { jetzt: J ? { klasse: J.klasse, ursache: J.ursache, seitS: Math.round((jetzt - J.ab) / 1000), ...fort } : null, n: buch.n, ohne: buch.ohne, je: buch.je, letzte: buch.letzte.slice(-6).map(({ ab, herkunft, tausch, ...z }) => z) }; // prettier-ignore
};
// DER ZUSTAND DER WELT IN EINER ZEILE (rein, werkbank1, Wort des Koordinators 6.12. 19:08 — der Nerv im Macher-Schritt): aus `/akt`
// steht · lädt seit n s mit Fortschritt · Ladeschirm mit Namen · heilt · tot — `schritt` und `lande` tragen sie
function weltZeile(akt) {
    if (!akt) return "WELT: die Tür antwortet nicht";
    const L = akt.ladeschirm && akt.ladeschirm.jetzt, a = akt.ankunft; // prettier-ignore
    const fort = (g, r) => [r != null ? `letzte Regung vor ${r} s` : null, g ? `offen: ${g}` : null].filter(Boolean).join(" · ");
    if (akt.heilt) return `WELT HEILT seit ${akt.heilt.seitS} s: ${String(akt.heilt.grund).slice(0, 160)}`;
    if (akt.tot) return `WELT TOT: ${String(akt.tot).slice(0, 200)}`;
    // (platz2) die Sperre, die ein Nachfolger mit der offenen Ladung erbte: der Fall steht, das Wort ging schon
    if (akt.treppe && akt.treppe.stufe >= 3 && !akt.treppe.steht) return `WELT GESPERRT (Treppe 3, die Ankunft hängt seit ${akt.treppe.ab ? Math.round((Date.now() - akt.treppe.ab) / 1000) : "?"} s) — die Tür lädt nicht wieder, der Täter ist dran`; // prettier-ignore
    if (L) return `WELT LADESCHIRM seit ${L.seitS} s — ${L.klasse}: ${L.ursache}${fort(L.grund, L.regungVorS) ? ` · ${fort(L.grund, L.regungVorS)}` : ""}`; // prettier-ignore
    if (a && a.steht == null) return `WELT LÄDT seit ${Math.round(a.seitS)} s (${a.art}) — Stufen ${Object.entries(a.stufen || {}).map(([k, v]) => `${k} ${v == null ? "offen" : `${Math.round(v)} s`}`).join(" · ")}${a.grund ? ` · offen: ${a.grund}` : ""}`; // prettier-ignore
    return `WELT STEHT${a ? ` (Ankunft ${a.art} stand nach ${Math.round(a.steht)} s)` : ""}`;
}
// DIE PROZESSE NEBEN DER TÜR (rein, werkbank1, Wort des Koordinators 6.12. 19:08 — „Prozesse neben der Tür suchen“ war Handarbeit):
// jeder node eines Baums und jeder Automations-Chrome (der Haupt-Prozess, nie seine `--type=`-Kinder), der nicht die Dienste des Geräts
// (Tür, Folge, Wache, Nerv, Nachreicher, Übergabe, Signal-Dienst) oder ihr Nachfahr ist, nicht der eigene Ruf, seine Ahnen oder Nachfahren und
// nicht der Chrome im Profil der Tür — beim Namen: pid, Befehl, Baum, Macher (aus den Kacheln `/akt schritte`, Baum → Autor).
// Ein node ohne Baum (Werkzeuge des Rechners, die Sitzung selbst) gehört nicht zur Welt und steht nie.
// EIN BAUM IST EIN ORDNER, DER DIE WERKBANK TRÄGT (fluss 41; bis hier kannte der Nerv nur `X:\mess\<baum>` und `X:\AnazhRealm` — an
// der Radeon heißen die Bäume `C:\Users\…\AnazhRealm-<name>`, kein Prozess eines Machers trug dort je einen Baum): je absoluter Pfad
// im Befehl der nächste Ahnen-Ordner, für den `o.istBaum(ordner)` gilt (an der Tür: `scripts/werkbank.cjs` liegt darin)
// `liste` [{ pid, ppid, name, cmd }], `o` = { pid, profil, schritte, istBaum } → [{ pid, autor, baum, zeile }]
// DER HALTER EINES STUDIOS IST EIN DIENST DER TÜR (studio 6, 6.12.; Koordinator: die Kachel jedes Studio-Machers trug „Prozess neben
// der Tür — node werkbank.cjs studio --halter …“): die Werkbank startet ihn (`studioBefehl`), er hält den Reiter in der Werkstatt der
// Welt, schließt nach STUDIO_RUHE_MS ohne Ruf selbst und auf `studio <name> ende` — er steht nie als Wunde eines Machers
const NERV_DIENST = /werkbank\.cjs"?\s+(?:start|folge|wache|nerv|uebergabe|buch\s+--wache|studio\s+--halter)\b|signaling-server\.js|save-server\.js/i; // (tuer3) der save-server ist ein Dienst der Tür, nie ein Prozess des Koordinators
const istWerkbankBaum = (d) => fs.existsSync(path.join(d, "scripts", "werkbank.cjs"));
function nebenProzesse(liste, o) {
    const by = new Map(liste.map((p) => [p.pid, p]));
    const kette = (p, set) => { for (let q = p, i = 0; q && i < 40; q = by.get(q.ppid), i++) if (set.has(q.pid)) return true; return false; }; // prettier-ignore
    const eigen = new Set([o.pid]);
    for (let q = by.get(o.pid), i = 0; q && i < 40; q = by.get(q.ppid), i++) eigen.add(q.pid);
    const dienst = new Set(liste.filter((p) => /^node/i.test(p.name) && NERV_DIENST.test(p.cmd || "")).map((p) => p.pid));
    const istBaum = o.istBaum || istWerkbankBaum, gesehen = new Map(); // prettier-ignore
    const baumAus = (d) => { for (let x = d, i = 0; i < 12; i++) { if (!gesehen.has(x)) gesehen.set(x, istBaum(x)); if (gesehen.get(x)) return path.win32.basename(x); const h = path.win32.dirname(x); if (h === x) return null; x = h; } return null; }; // prettier-ignore
    const baumVon = (cmd) => { for (const m of String(cmd || "").matchAll(/[A-Za-z]:[\\/][^\s"]*/g)) { const b = baumAus(path.win32.dirname(m[0].replace(/\//g, "\\"))); if (b) return b; } return null; }; // prettier-ignore
    const wer = new Map(Object.entries(o.schritte || {}).filter(([, e]) => e && e.baum).map(([a, e]) => [path.basename(String(e.baum)), a]));
    const aus = [];
    for (const p of liste) {
        if (eigen.has(p.pid) || kette(p, new Set([o.pid])) || kette(p, dienst)) continue;
        const node = /^node/i.test(p.name), chrome = /^chrome/i.test(p.name); // prettier-ignore
        if (chrome && (/--type=/.test(p.cmd || "") || !/--enable-automation|--remote-debugging/.test(p.cmd || "") || (o.profil && (p.cmd || "").includes(o.profil)))) continue; // prettier-ignore
        if (!node && !chrome) continue;
        let baum = baumVon(p.cmd);
        for (let q = by.get(p.ppid), i = 0; !baum && q && i < 40; q = by.get(q.ppid), i++) baum = /^node/i.test(q.name) ? baumVon(q.cmd) : null; // prettier-ignore
        if (node && !baum) continue;
        const autor = (baum && wer.get(baum)) || null;
        const befehl = String(p.cmd || p.name).replace(/^("[^"]*"|\S+)\s*/, "").replace(/[A-Za-z]:[\\/][^\s"]*[\\/](scripts[\\/])?/g, "").slice(0, 120); // prettier-ignore
        aus.push({ pid: p.pid, autor, baum, zeile: `pid ${p.pid} ${chrome ? "chrome" : "node"} ${befehl} · Baum ${baum || "?"} · Macher ${autor || "unbekannt"}` }); // prettier-ignore
    }
    return aus;
}
// die Prozesse des Rechners (EIN Ruf, nur an `schritt` und `lande` — Kosten an der Änderung, kein Lauf, keine Schleife)
function prozessListe() {
    if (process.platform !== "win32") {
        const r = require("child_process").spawnSync("ps", ["-eo", "pid=,ppid=,comm=,args="], { encoding: "utf8" });
        return String(r.stdout || "").split("\n").map((z) => /^\s*(\d+)\s+(\d+)\s+(\S+)\s+(.*)$/.exec(z)).filter(Boolean).map((m) => ({ pid: +m[1], ppid: +m[2], name: path.basename(m[3]), cmd: m[4] })); // prettier-ignore
    }
    // WMI IN DER POWERSHELL, DIE JEDES WINDOWS TRÄGT (fluss 41): Microsoft KB5067470 (2025/2026): `wmic` ist aus Windows 11 24H2 und
    // 25H2 entfernt (Vorschau-Update August 2026, kein Feature on Demand mehr), WMI selbst bleibt — die Radeon (Build 26300) wirft
    // spawnSync ENOENT, jeder `schritt` setzte jedem Macher „Prozess neben der Tür“, OMEN und GTX folgen mit dem Update. Die Abfrage
    // fragt WQL mit Filter am Namen und nur vier Feldern über `[wmisearcher]` (lädt kein CimCmdlets-Modul): Radeon 6.12. bei offener
    // Welt 2,2–2,4 s (Get-CimInstance gefiltert 2,7–3,3 s; leere PowerShell 0,7 s); eine Zeile je Prozess, Tab-getrennt, UTF-8
    const r = require("child_process").spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-NoLogo", "-Command", PROZESS_WQL], { encoding: "utf8", windowsHide: true, maxBuffer: 1 << 26, input: "", timeout: PROZESS_LESEN_MS }); // prettier-ignore
    if (r.error || r.status !== 0) throw new Error(`Win32_Process über PowerShell: ${r.error ? r.error.message : String(r.stderr || r.status).trim().slice(0, 120)}`); // prettier-ignore
    return prozessZeilen(r.stdout);
}
const PROZESS_WQL = "[Console]::OutputEncoding=[Text.Encoding]::UTF8; foreach($p in ([wmisearcher]\"SELECT ProcessId,ParentProcessId,Name,CommandLine FROM Win32_Process WHERE Name='node.exe' OR Name='chrome.exe'\").Get()){ \"$($p.ProcessId)`t$($p.ParentProcessId)`t$($p.Name)`t$($p.CommandLine)\" }"; // prettier-ignore
// DIESELBE ABFRAGE OHNE DEN FADEN ZU HALTEN (platz6 9.12., Schlange A21): der Nerv des `schritt` las erst die Tür, dann die Prozesse, und
// stand dazwischen still (spawnSync, 0,3–2,4 s) — jetzt läuft die PowerShell, während der Griff Journal, Brief und Tür liest
function prozessListeLos() {
    if (process.platform !== "win32") return Promise.resolve().then(prozessListe);
    return new Promise((ok, nein) => {
        const k = require("child_process").spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-NoLogo", "-Command", PROZESS_WQL], { windowsHide: true, stdio: ["ignore", "pipe", "pipe"] }); // prettier-ignore
        const aus = [], err = []; // prettier-ignore
        const frist = setTimeout(() => k.kill(), PROZESS_LESEN_MS);
        k.stdout.on("data", (d) => aus.push(d));
        k.stderr.on("data", (d) => err.push(d));
        k.on("error", (e) => (clearTimeout(frist), nein(new Error(`Win32_Process über PowerShell: ${e.message}`))));
        k.on("close", (code) => {
            clearTimeout(frist);
            if (code !== 0) return nein(new Error(`Win32_Process über PowerShell: ${String(Buffer.concat(err) || code).trim().slice(0, 120)}`)); // prettier-ignore
            ok(prozessZeilen(Buffer.concat(aus).toString("utf8")));
        });
    });
}
const PROZESS_LESEN_MS = 30000;
// die Zeilen der Abfrage (rein): „pid<Tab>ppid<Tab>Name<Tab>Befehl“ → [{ pid, ppid, name, cmd }]; der Befehl darf selbst Tabs tragen
const prozessZeilen = (t) => String(t || "").split(/\r?\n/).map((z) => z.split("\t")).filter((f) => f.length >= 4 && /^\d+$/.test(f[0]) && /^\d+$/.test(f[1])).map((f) => ({ pid: +f[0], ppid: +f[1], name: f[2], cmd: f.slice(3).join("\t").trim() })); // prettier-ignore
// DIE PROZESSE VORAB (platz3, A22b; gemessen 10.12. über die Hand: `schritt P` 1 779 ms, davon „Nerv 0,6 s“ — die Abfrage über PowerShell
// braucht ≈ 0,7 s und startete erst nach Laden und Worten): der Griff, der den Nerv liest, startet sie, sobald diese Datei steht — sie
// läuft neben dem Rest des Griffs, `nervLesen` nimmt sie EINMAL (ein zweiter Leser fragt neu) → Promise { l } | { e }
WERKBANK_NAMEN.prozessVorab = argv[0] === "schritt" && !argv.includes("--selbsttest") ? prozessListeLos().then((l) => ({ l }), (e) => ({ e })) : null;
const prozessListeVorab = (p = WERKBANK_NAMEN.prozessVorab) => ((WERKBANK_NAMEN.prozessVorab = null), p || prozessListeLos().then((l) => ({ l }), (e) => ({ e }))); // prettier-ignore
// DER NERV DES MACHER-SCHRITTS: die Zeile der Welt und die Prozesse neben der Tür — `schritt` und `lande` drucken ihn, die Kachel trägt ihn
// EIN FEHLENDES WERKZEUG IST KEIN VORWURF (fluss 41): lesen sich die Prozesse nicht, steht „ungelesen“ mit Grund beim Rufer, und
// `schritt` schickt der Tür keinen Nerv — keine Kachel wird rot, weil der Rechner schwieg
// der Grund einer Absage der Hand am stummen Heim (heimStumm, schritt.cjs) — ein anderer Fehler ist kein stummes Heim → null
const nervStummesHeim = (e) => require("./schritt.cjs").heimStumm(e && (e.message || e));
async function nervLesen(tuer) {
    const t0 = Date.now();
    // Tür und Prozesse zugleich (platz6, A21): beide warten nur auf andere Prozesse
    let stumm = null;
    const [akt, liste] = await Promise.all([
        werkbankRuf(tuer, "/akt").catch((e) => ((stumm = nervStummesHeim(e)), null)),
        prozessListeVorab(),
    ]);
    // A35 (Nygard 2007, Circuit Breaker: die Absage trägt ihren Grund in ≤ 2 s): schweigt das Heim, liegt keine Tür
    // auf DIESEM Gerät — die Prozesse hier stehen nicht „neben der Tür“ (am stummen Heim 3 falsch rot → 0)
    if (stumm) return { welt: `WELT: ${stumm} — die Welt des Heims steht still`, fremd: [], ungelesen: stumm, ms: Date.now() - t0 }; // prettier-ignore
    let fremd = [], ungelesen = null; // prettier-ignore
    try {
        if (liste.e) throw liste.e;
        fremd = nebenProzesse(liste.l, { pid: process.pid, profil: akt && akt.profil, schritte: akt && akt.schritte });
    } catch (e) {
        ungelesen = String(e.message).slice(0, 160);
    }
    return { welt: weltZeile(akt), fremd, ungelesen, ms: Date.now() - t0 };
}
// (platz6, Schlange A24) die Prozesse neben der Tür stehen EINMAL ganz, wenn sich einer änderte — sonst eine Zeile „unverändert“
const nervDrucken = (n) => {
    console.log(n.welt);
    if (n.ungelesen || !n.fremd.length) return console.log(n.ungelesen ? `NEBEN DER TÜR ungelesen (${n.ms} ms): ${n.ungelesen} — keine Kachel ändert sich` : `NEBEN DER TÜR: keiner (nur Tür, Folge, Wache, Nerv und dieser Ruf; gelesen in ${n.ms} ms)`); // prettier-ignore
    // (platz1 A99) gleiche Prozesse (Befehl · Baum · Macher) stehen in EINER Zeile mit allen pid — vier Chrome waren vier Zeilen à 200 Zeichen
    const G = new Map();
    for (const p of n.fremd) {
        const rest = String(p.zeile).replace(/^pid \d+ /, "");
        G.set(rest, [...(G.get(rest) || []), p.pid]);
    }
    const Z = [...G].map(([rest, pids]) => `NEBEN DER TÜR (die Kachel seines Machers trägt ihn rot): pid ${pids.join(", ")} ${rest}`);
    const b = require("./haushalt.cjs").gesagtBlock(`NEBEN DER TÜR ${Z.length}:`, Z);
    if (b === false) console.log(`NEBEN DER TÜR ${Z.length} unverändert`);
    else if (b === null) Z.forEach((z) => console.log(z));
};
// die Linse des Nervs (Mutante „der Fremde bleibt ungenannt“): ein node aus einem anderen Baum und ein verwaister Automations-Chrome
// stehen beim Namen mit ihrem Macher; Tür, Folge, der Chrome der Tür, der eigene Ruf mit seinen Kindern, ein node ohne Baum nie
function schrittNervSelbsttest(mutante = false) {
    const f = [];
    const L = [
        { pid: 1, ppid: 0, name: "node.exe", cmd: 'node "C:\\mess\\himmel2\\scripts\\werkbank.cjs" start --port 4490 --echt' },
        { pid: 2, ppid: 1, name: "chrome.exe", cmd: "chrome.exe --enable-automation --user-data-dir=C:\\T\\anazh-1-profil" },
        { pid: 3, ppid: 2, name: "chrome.exe", cmd: "chrome.exe --type=renderer" },
        { pid: 4, ppid: 0, name: "node.exe", cmd: "node C:\\mess\\himmel2\\scripts\\werkbank.cjs folge --port 4490 --lebt" },
        { pid: 5, ppid: 50, name: "node.exe", cmd: "node C:\\mess\\himmel0\\scripts\\werkbank.cjs schritt R x" },
        { pid: 6, ppid: 5, name: "node.exe", cmd: "node C:\\mess\\himmel0\\scripts\\diag-x.cjs" },
        { pid: 7, ppid: 0, name: "node.exe", cmd: "node C:\\mess\\himmel7\\scripts\\werkbank.cjs studio phyto --halter --meister 4490" },
        { pid: 8, ppid: 0, name: "chrome.exe", cmd: "chrome.exe --enable-automation --remote-debugging-pipe --user-data-dir=C:\\T\\anazh-9-profil" },
        { pid: 9, ppid: 0, name: "node.exe", cmd: "node C:\\Users\\U\\AppData\\mcp-server.js" },
        { pid: 10, ppid: 0, name: "chrome.exe", cmd: "chrome.exe --profile-directory=Default" },
        // die Radeon (fluss 41): ein Baum heißt `C:\Users\…\AnazhRealm-<name>`; ein Werkzeug mit `node_modules` im Pfad ist nie ein Baum
        { pid: 11, ppid: 0, name: "node.exe", cmd: 'node "C:\\Users\\U\\AnazhRealm-leib\\scripts\\werkbank.cjs" nachreich 77-1 --port 4496' },
        { pid: 12, ppid: 0, name: "node.exe", cmd: "node C:\\Users\\U\\AppData\\npm\\node_modules\\x\\cli.js --scripts C:\\Users\\U\\scripts\\a.js" },
    ];
    const baeume = new Set(["C:\\mess\\himmel0", "C:\\mess\\himmel2", "C:\\mess\\himmel7", "C:\\Users\\U\\AnazhRealm-leib"]);
    const n = (mutante ? (l, o) => nebenProzesse(l, o).filter((p) => p.pid !== 7) : nebenProzesse)(L, { pid: 5, profil: "anazh-1-profil", schritte: { phyto1: { baum: "C:\\mess\\himmel7" } }, istBaum: (d) => baeume.has(d) }); // prettier-ignore
    if (n.map((p) => p.pid).join() !== "7,8,11") f.push(`nebenProzesse nennt ${n.map((p) => p.pid).join() || "keinen"}, Soll 7,8,11 (der Studio-Halter aus himmel7, der verwaiste Automations-Chrome, der liegengebliebene Ruf aus AnazhRealm-leib)`); // prettier-ignore
    const p7 = n.find((p) => p.pid === 7);
    if (p7 && (p7.autor !== "phyto1" || !/^pid 7 node werkbank\.cjs studio phyto --halter --meister 4490 · Baum himmel7 · Macher phyto1$/.test(p7.zeile))) f.push(`die Zeile des Fremden: ${JSON.stringify(p7)}`); // prettier-ignore
    const p11 = n.find((p) => p.pid === 11);
    if (p11 && p11.baum !== "AnazhRealm-leib") f.push(`der Baum der Radeon: ${JSON.stringify(p11)}`);
    // die Zeilen der PowerShell-Abfrage: ein Befehl mit Tab bleibt ganz, eine Kopf- oder Leerzeile fällt
    const pz = prozessZeilen("\r\n12\t4\tnode.exe\tnode a.js\tb\r\nFehler\r\n7\t1\tchrome.exe\t\r\n");
    if (JSON.stringify(pz) !== JSON.stringify([{ pid: 12, ppid: 4, name: "node.exe", cmd: "node a.js\tb" }, { pid: 7, ppid: 1, name: "chrome.exe", cmd: "" }])) f.push(`prozessZeilen: ${JSON.stringify(pz)}`); // prettier-ignore
    const map = new Map([["werkbank1", { buchstabe: "R" }], ["phyto1", { buchstabe: "R" }]]);
    require("./schritt.cjs").nervSetzen(map, "werkbank1", [{ autor: "phyto1", zeile: "pid 7 node x" }, { autor: null, zeile: "pid 8 chrome y" }, { autor: null, zeile: "die Prozesse des Rechners lesen sich nicht (wmic: spawnSync wmic ENOENT)" }], 1000); // prettier-ignore
    const st = [nervStummesHeim(new Error("HEIM STUMM — kein Wächter dieses Geräts im Raum")), nervStummesHeim(new Error("ECONNREFUSED 127.0.0.1:4496"))]; // prettier-ignore
    if (!st[0] || st[1]) f.push(`nervStummesHeim (A35): die Absage am stummen Heim ${JSON.stringify(st[0])} (Soll ihr Grund), die tote Tür hier ${JSON.stringify(st[1])} (Soll null)`); // prettier-ignore
    if (map.get("phyto1").nerv.zeilen.join() !== "pid 7 node x" || map.get("werkbank1").nerv) f.push(`nervSetzen (eine Zeile ohne pid ist kein Prozess, einer ohne Macher färbt keine Kachel — tuer3): ${JSON.stringify([...map])}`); // prettier-ignore
    return f;
}
function tuerWache(o) {
    const jetzt = o.jetzt || Date.now;
    const z = { rufer: new Set(), ping: null, uhr: null, letzter: null };
    const an = ({ autor, was, akt, schneidet }) => {
        const w = { autor, was, akt, schneidet: !!schneidet && !WACHE.frei.test(autor), seit: jetzt(), max: 0, geschnitten: 0 };
        w.schnitt = new Promise((_, nein) => (w.nein = nein));
        w.schnitt.catch(() => {}); // gelesen nur, wo die Arbeit des Rufers mit ihm rennt (`rennen`)
        z.rufer.add(w);
        if (!z.uhr && o.takt !== false) z.uhr = setInterval(takt, WACHE.pingMs);
        return w;
    };
    const aus = (w) => {
        if (!w || !z.rufer.delete(w)) return;
        if (!WACHE.frei.test(w.autor)) z.letzter = { autor: w.autor, was: w.was, akt: w.akt, ende: jetzt() };
        else if (WACHE_WECHSEL.test(w.was || "")) z.wechsel = { autor: w.autor, was: w.was, akt: w.akt, seit: w.seit, ende: jetzt() };
        if (!z.rufer.size) (clearInterval(z.uhr), (z.uhr = null), (z.ping = null));
    };
    // die Arbeit des Rufers rennt mit seinem Schnitt: schneidet die Wache, endet das Warten auf die Seite sofort (die beendete Arbeit
    // in der Seite erreicht ihr Ende nie — ein beendetes async-Versprechen bleibt offen)
    const rennen = (w, p) => (w ? Promise.race([p, w.schnitt]) : p);
    const takt = () => {
        const cdp = o.cdp();
        if (!z.rufer.size || !cdp) return null;
        const t = jetzt();
        if (!z.ping) {
            const p = (z.ping = { seit: t });
            cdp.send("Runtime.evaluate", { expression: "0", returnByValue: true }).catch(() => {}).finally(() => z.ping === p && (z.ping = null)); // prettier-ignore
            return null;
        }
        const ziel = [];
        for (const w of z.rufer) {
            const h = t - Math.max(z.ping.seit, w.seit);
            w.max = Math.max(w.max, h);
            w.stueck = Math.max(w.stueck || 0, h); // das längste Stück seit dem letzten Schritt (`stueck`)
            if (h < WACHE.grenzeMs || !w.schneidet || w.geschnitten) continue;
            const v = o.schonen === false ? null : fremdeArbeit(w);
            if (!v) ziel.push([w, h]);
            else if (!w.geschont) {
                w.geschont = `${v.akt ? `Akt ${v.akt.nr} ` : ""}(${v.autor} · ${v.was})`;
                o.log(`[tür] die Wache schont ${w.akt ? `Akt ${w.akt.nr}` : "den Lese-Ruf"} (${w.autor} · ${w.was}, ${(h / 1000).toFixed(1)} s): neben ihm rechnet ${w.geschont} in der Seite — der Abbruch träfe, was dort rechnet, mitten im Zug`); // prettier-ignore
            }
        }
        return ziel.length ? schneide(cdp, ziel) : null;
    };
    // DER WARTENDE HÄLT NICHTS (Hülle 25; Meister-Welt 4851 7.12., Akte 979 · 1068 · 1099 · 1114: in jeder Probe von fachwerk stand ein
    // freier Lese-Ruf eines anderen Machers — netz, fernost — 1,8–2,0 s hinter dem synchronen Zug des Rücktauschs, die Wache schnitt
    // „ihn“, und `terminateExecution` beendete, was im Haupt-Faden RECHNETE: den Tausch. Ohne finally verwaiste seine Kette, der
    // Sammler nahm sie nach 23–26 s („Promise was collected“), die Welt trug die Probe — 4 von 4 Proben mit einem Schnitt, 0 von 3
    // ohne): CDP beendet „die laufende Ausführung“, nie einen Rufer. Läuft neben dem Rufer die Arbeit eines Rufers, den die Wache nie
    // schneidet (ein Tausch, eine Probe, ein Bild, die Folge) aus einem ANDEREN Akt, kann sie den Faden halten — der Rufer wartet dann
    // nur hinter ihr: geschont, beim Namen im Log. Der innere Akt einer Probe (derselbe Akt) bleibt schneidbar. Band: Erlang/OTP —
    // `exit(Pid, kill)` trifft genau den Prozess, den es nennt; CDP `Runtime.terminateExecution` kennt keinen Prozess, also nur die
    // Arbeit, die allein in der Seite rechnet
    const fremdeArbeit = (w) => [...z.rufer].find((v) => v !== w && !v.schneidet && (v.akt == null || v.akt !== w.akt));
    const schneide = async (cdp, ziel) => {
        for (const [w, h] of ziel) w.geschnitten = h;
        await cdp.send("Runtime.terminateExecution").catch(() => {});
        for (const [w, h] of ziel) {
            const text = `TÜR: ${w.akt ? `Akt ${w.akt.nr}` : "der Lese-Ruf"} (${w.autor} · ${w.was}) hielt den Haupt-Faden ${(h / 1000).toFixed(1)} s — abgebrochen an der Grenze ${WACHE.grenzeMs / 1000} s, die Welt lebt weiter (teile die Arbeit in Scheiben: je Einheit \`await __scheibe()\` — der EINE Griff der Tür in der Seite, ≤ 40 ms)`; // prettier-ignore
            o.log(`[tür] ${text}`);
            o.laut({ nr: w.akt ? w.akt.nr : null, autor: w.autor, was: w.was, s: +(h / 1000).toFixed(1), um: new Date(jetzt()).toISOString(), wache: true }); // prettier-ignore
            w.nein(new Error(text));
        }
        // was nach dem Abbruch lebt: die Epoche (die Arbeit, die eben wartete, endet an ihrem nächsten Schlaf) und der Schuss
        const n = await Promise.resolve().then(o.abbrechen).catch(() => -1);
        await Promise.resolve().then(o.heile).catch(() => {});
        if (n < 0) o.log(`[tür] die Wache: die Seite antwortet nach dem Abbruch nicht — der Schlag des Bilds urteilt`);
        return ziel.map(([w]) => w);
    };
    // DIE WUNDE AM TÄTER: heilt die Welt doch (der Schlag, der Speicher, der Tod des Browsers), steht der Macher, dessen Arbeit eben in
    // der Seite lief oder binnen nachMs endete, mit Akt und Dauer vorn in SEINER nächsten Antwort der Tür (`koordinator`)
    // DIE HEILUNG GEHÖRT DEM, DER DIE WELT WECHSELTE (fluss 29; Tür 4496 06:19: der Tausch der Folge für 66c5583f kam 120 s nicht an, die
    // Seite heilte, und drei `schirm`-Akte von bewohner 5 — Haupt-Faden je 0,77 s, sie warteten auf ihre Bilder hinter dem Tausch —
    // lasen „WUNDE … teile die Arbeit in Scheiben“): läuft ein Welt-Wechsel eines freien Rufers (Tausch, Neu-Laden, Probe der Folge)
    // oder endete er binnen nachMs, gehört ihm die Heilung — ein Macher daneben liest „du wartest hinter …“, nie eine Wunde
    const taeter = (grund) => {
        const t = jetzt();
        // ein beendeter Wechsel trägt sie nur, wenn kein Macher-Akt läuft und keiner nach ihm endete (der jüngere Halter zuerst)
        const nachIhm = [...z.rufer].some((w) => !WACHE.frei.test(w.autor)) || (z.letzter && z.wechsel && z.letzter.ende > z.wechsel.ende);
        const wechsel = [...z.rufer].find((w) => WACHE.frei.test(w.autor) && WACHE_WECHSEL.test(w.was || "")) || (z.wechsel && t - z.wechsel.ende < WACHE.nachMs && !nachIhm ? z.wechsel : null); // prettier-ignore
        if (wechsel) {
            const wer = `${wechsel.akt ? `Akt ${wechsel.akt.nr} ` : ""}(${wechsel.autor} · ${wechsel.was}, seit ${Math.round((t - wechsel.seit) / 1000)} s)`;
            o.log(`[tür] die Welt heilte („${String(grund).slice(0, 160)}“) — sie gehört dem Welt-Wechsel ${wer}, keinem Macher`);
            for (const w of [...z.rufer].filter((x) => !WACHE.frei.test(x.autor)))
                o.schritt(w.autor, `WARTEN: die Welt heilte („${String(grund).slice(0, 120)}“) — dein ${w.akt ? `Akt ${w.akt.nr}` : "Lese-Ruf"} (${w.was}) lief seit ${Math.round((t - w.seit) / 1000)} s neben ${wer}; die Heilung gehört dem Wechsel, nicht dir`); // prettier-ignore
            return [wechsel.autor];
        }
        const je = [...z.rufer].filter((w) => !WACHE.frei.test(w.autor));
        if (!je.length && z.letzter && t - z.letzter.ende < WACHE.nachMs) je.push(z.letzter);
        for (const w of je) {
            const text = `WUNDE: die Welt heilte („${String(grund).slice(0, 160)}“) — ${w.ende ? `${Math.round((t - w.ende) / 1000)} s nach` : "während"} deines ${w.akt ? `Akts ${w.akt.nr}` : "Lese-Rufs"} (${w.was})${w.seit ? `, ${Math.round((t - w.seit) / 1000)} s nach seinem Beginn` : ""} — teile die Arbeit in Scheiben unter ${WACHE.grenzeMs / 1000} s`; // prettier-ignore
            o.schritt(w.autor, text);
            o.log(`[tür] ${w.autor}: ${text}`);
        }
        return je.map((w) => w.autor);
    };
    // DER BLOCK JE SCHRITT (huelle 7.12.; Koordinator zu Akt 1189: „Haupt-Faden 49,31 s“ war das längste Stück des ganzen Akts, kein
    // Schritt trug es — Bau, Rücktausch oder GPU blieb Vermutung): das längste Stück seit dem letzten Lesen, das noch offene Warten
    // auf den Ping eingerechnet; das Lesen setzt es zurück
    const stueck = (w) => {
        if (!w) return null;
        const offen = z.ping ? jetzt() - Math.max(z.ping.seit, w.seit) : 0;
        const s = Math.max(w.stueck || 0, offen > WACHE.pingMs ? offen : 0);
        w.stueck = 0;
        return s;
    };
    return { an, aus, rennen, takt, taeter, stueck, z };
}

Object.assign(WERKBANK_NAMEN, { raumZeile, ladungAnkunft, ladungKurz, liegenZeile, WIRKUNG_DURCH_MS, LADE_KLASSE_OHNE, ladeBuchNeu, ladeBuchen, SELBST_FENSTER_MS, selbstTaeter, SPIEL_ROT_ZEICHEN, spielRot, SELBST_EREIGNIS_MS, navigationsWurf, ladeBild, LADE_ORT_M, ladeOrtPaar, LADE_ORT_ERBE, weltErbe, weltErbeUrteil, weltErbeSelbsttest, ladeOrt, ortNachLaden, ladeOrtSelbsttest, ladeOrtMutanten, SCHIRM_OHNE, schirmBuchNeu, schirmSteht, schirmKurz, schirmBuchen, schirmBild, weltZeile, NERV_DIENST, istWerkbankBaum, nebenProzesse, prozessListe, PROZESS_WQL, prozessListeLos, PROZESS_LESEN_MS, prozessZeilen, prozessListeVorab, nervLesen, nervDrucken, schrittNervSelbsttest, tuerWache }); // prettier-ignore
module.exports = { binden: () => { ({ RAUM_LEER_MB, STAND, WACHE, WACHE_WECHSEL, argv, fs, path, raumGehen, raumProzess, raumUhr, stichSeiteZeile, werkbankRuf } = WERKBANK_NAMEN); } }; // prettier-ignore
