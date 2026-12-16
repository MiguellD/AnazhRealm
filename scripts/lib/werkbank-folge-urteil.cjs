"use strict";
// werkbank-folge-urteil.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): folgeUrteil · zeugenSelbsttest · rauschSelbsttest · abdruckBefehl · RAUSCH · gliedRiss
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { SELBST, SW_LIB, WL, autorName, endeMit, fs, halterVon, hat, jsonLesen, opt, path, root, selbsttestEnde, werkJson } = WERKBANK_NAMEN; // prettier-ignore

// DER ABDRUCK DER WELT (`abdruck`, scripts/lib/abdruck.cjs): schreiben (`--datei`), vergleichen (`--gegen <datei|sha>`, je Domäne
// beim Namen), die Linse „A gegen A = 0 anders" (`--a-gegen-a`, Exit 1 beim Namen) und ihr Selbsttest (`--selbsttest`, ohne Welt)
async function abdruckBefehl() {
    const AB = require("./abdruck.cjs");
    if (SELBST)
        return selbsttestEnde(
            await AB.abdruckSelbsttest(),
            "dieselbe Welt mit anderen Erzeugungs-ids und anderer Folge ist 0 anders, ebenso ein Einschwingen, das 800 Takte länger baut, und ein Bau, der später ankommt; die Erzeugungs-ID im Schlüssel, die Wanduhr im Pool, der Zeit-Takt im Einschwingen und das Leben neben dem Bau fallen ROT beim Namen ihres Dings"
        );
    const kopf = () => require("child_process").execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, windowsHide: true }).toString().trim();
    const lauf = { orte: String(opt("--orte", "genesis,wiese,dorf")).split(","), takte: Number(opt("--takte", 240)) };
    const eigen = async (n) => {
        console.log(`ABDRUCK ${n} · kopf ${kopf()}`);
        return AB.abdruckLauf(Object.assign({ baum: root }, lauf));
    };
    const zeile = (fp) => `  ${fp.kopf.slice(0, 10)}: ${fp.zeiten.gesamt_s.toFixed(1)} s (Boot ${fp.zeiten.boot_s.toFixed(1)} s)`;
    if (hat("a-gegen-a")) {
        // die zwei Abdrücke ZUGLEICH (zwei Browser, freie Ports): unter der Last des anderen läuft jeder seine eigene Folge von
        // Takten bis „die Welt steht" — die Welt hängt nie an ihr; die Linse hält ≤ 3 min
        const [A, B] = await Promise.all([eigen("A"), eigen("B")]);
        const v = AB.vergleiche(A, B);
        console.log(AB.vergleichText(v, 200));
        console.log(`ZEIT je Abdruck\n${zeile(A)}\n${zeile(B)}`);
        console.log(`KEIN WELT-ZUSTAND (feste Liste, ${AB.KEIN_WELT_ZUSTAND.length} Zeilen): ` + AB.KEIN_WELT_ZUSTAND.map((z) => `${z.klasse} ${z.muster.source}`).join(" · ")); // prettier-ignore
        return endeMit(`A GEGEN A ${v.anders.length ? "ROT" : "GRÜN"}: ${v.anders.length} anders · kopf ${A.kopf}`, !v.anders.length); // prettier-ignore
    }
    const gegen = opt("--gegen", null);
    if (gegen) {
        const mit = opt("--mit", null);
        const A = mit ? jsonLesen(mit) : await eigen("dieser Kopf");
        const B = fs.existsSync(gegen) ? jsonLesen(gegen) : await AB.abdruckAmKopf(root, gegen, lauf);
        console.log(AB.vergleichText(AB.vergleiche(B, A), 200));
        return endeMit(`ABDRUCK ${B.kopf.slice(0, 10)} → ${A.kopf.slice(0, 10)}`, true);
    }
    const fp = await eigen("");
    const datei = opt("--datei", path.join(require("os").tmpdir(), `abdruck-${fp.kopf.slice(0, 8)}.json`));
    fs.writeFileSync(datei, JSON.stringify(fp));
    endeMit(`ABDRUCK geschrieben: ${datei}\n${zeile(fp)}`, true);
}

// ── DIE OFFENE WELT FOLGT DEM MAIN (welt-folgt-main-1; der Schöpfer 2.12.: „auf jedem Gerät die Welt offen … binnen Minuten
// iterieren … und wir merken automatisch im System, wenn etwas bricht“; Profi-Band: Forsgren · Humble · Kim 2018, „Accelerate“ —
// die schnellen Teams führen fortlaufend in EINEN Stamm, kein Zweig lebt einen Tag) ──────────────────────────────────────────
// Bis hier erreichte die Arbeit eines Geräts die offene Welt der anderen erst über Kopf → Puls → Zug → main → von Hand holen → neu
// laden, und den Bruch einer Landung nannte die CI Minuten bis Stunden später. `folge` holt main im Takt und führt ihn in den
// Arbeitsbaum — FAIL-CLOSED: ein Konflikt mit dem eigenen Zweig hält VOR dem ersten Griff (`folgeKonflikt`), eigene ungebuchte
// Arbeit an derselben Datei hält git selbst, der Baum bleibt ganz, der Grund steht beim Namen. Die offene Welt nimmt die Landung
// in derselben Sitzung: das Buch eines Kerns und des Stamms tauscht heiß (`/tausch`: `kernTausch`, `stammTausch`), eine andere Datei der Seite
// lädt sie neu (`/reload`), alles Übrige berührt sie nicht. Davor und danach liest `folge` die Stimme der Welt selbst — das
// Bruch-Buch, den Wurf des Loops (`__werkWurf`), die Arbeit am Schirm, die Bildzeit: ein neuer Bruch, ein Wurf oder ein Sprung
// der Arbeit steht ROT beim Namen der Landungen, in der Konsole UND als Streifen über dem Spiel (`_kernBanner`).
// WAS DIE WELT NICHT LÄDT: Werkzeug, Soll, Blätter, Referenz und Text-Tafeln — eine Landung nur dort berührt die offene Welt nicht
// (fluss 34; Meister-Folge 6.12. 15:45:25 an 41a99eea lud KALT 57 s für „referenz/LIEFERUNGEN.csv … kein heißer Weg“: keine Seite holt
// referenz/ noch eine .csv/.txt/.tsv — `git grep` über stamm, worlds und die Kerne: 0 Abrufe, nur Kommentare)
const FOLGE_OHNE_WELT = /^(scripts|spec|docs|spike|cloud-post|referenz|node_modules|\.github|\.claude)\/|\.(md|csv|txt|tsv)$|^package(-lock)?\.json$|^\.[^/]+$/; // prettier-ignore
// DIE BILDZEIT WANDERT MIT DER MITLAST (2.12., Radeon, vier Landungen: 45,4 → 45,5 · 31,7 → 37,5 · 27,5 → 43,8 · 33,8 → 47,3 ms —
// das „vor“ der nächsten lag jedes Mal unter dem „nach“ der vorigen; daneben liefen zwei Macher und der Puls): ihr Sprung allein
// nannte viermal ROT und keinen Täter. Was die Mitlast NICHT bewegt, ist die Arbeit, die das Bild verlangt — Zeichen-Aufrufe und
// Dreiecke je Bild (der Zähler des Renderers, gemittelt über dieselben 45 Takte; an der stehenden Welt 24 Takte lang ± 2 %).
// ROT ist darum der Sprung der ARBEIT (`arbeit`); die Bildzeit urteilt nur noch MIT ihr oder über dem Doppelten (`allein`),
// darunter steht sie als Zahl in der Zeile der Folge, beim Namen als Mitlast.
const FOLGE_BILDZEIT = Object.freeze({ faktor: 1.25, ms: 3, allein: 2, arbeit: 1.1, budget: 33.3 }); // +25 % UND +3 ms (ein Takt Rauschen ist kein Sprung)
// WELCHES BUCH STIEG (rein): das Buch, dessen Glieder (`perfSense.teil`, { buch: [[glied, ms], …] }) am meisten Zeit zulegten
const buchSprung = (gv, gn) => {
    const s = (G, b) => (G && Array.isArray(G[b]) ? G[b].reduce((a, e) => a + (e[1] || 0), 0) : 0);
    const d = Object.keys(gn || {}).map((b) => [b, s(gn, b) - s(gv, b)]).sort((a, b) => b[1] - a[1])[0]; // prettier-ignore
    return d && d[1] > 0 ? ` · Täter-Buch ${d[0]} +${d[1].toFixed(1)} ms` : " · kein Buch nennt den Zuwachs (die Glieder fehlen)";
};
// WER STIEG (rein, Koordinator 4.12. Kopf 11: „389 796 → 501 891 — ich musste raten, wer“): je Täter-Klasse des Stamms
// (`_taeterKlasse`: `<familie>:<preset>:L<stufe>` · `tier:<seele>` · der Erzeuger, `blickKlassen`) ihre im Blick angelegten Dreiecke
// und Objekte vorher ↔ nachher; die `n` größten Anstiege der Dreiecke (danach der Objekte)
function klassenSprung(vor, nach, n = 3) {
    if (!vor || !nach) return [];
    return [...new Set([...Object.keys(vor), ...Object.keys(nach)])]
        .map((k) => ({ klasse: k, dTris: (nach[k] || [0, 0])[1] - (vor[k] || [0, 0])[1], dObj: (nach[k] || [0, 0])[0] - (vor[k] || [0, 0])[0], neu: !vor[k] })) // prettier-ignore
        .filter((x) => x.dTris > 0 || x.dObj > 0)
        .sort((a, b) => b.dTris - a.dTris || b.dObj - a.dObj)
        .slice(0, n);
}
// DAS URTEIL EINER FOLGE AN ZEIT UND ARBEIT (rein): { rot[], offen[], tat } aus zwei Ständen { ms, dc, dreiecke, klassen, blick } —
// springt die Arbeit, nennt die Zeile die Gruppen, die stiegen (`klassenSprung`), und die Täter-Köpfe (`taeter`: die Landungen des
// Schritts, die eine Datei der Seite berührten, die jüngste zuerst).
// DER KOPF TRÄGT NUR, WAS ER BERÜHREN KANN (fluss 25; Meister 5.12.: e724f1f3 verkehr — er stellt nur das Bild ferner Wagen früher —
// bekam „nahWiese:L1 +283 Tsd., bauSatz +65 Tsd., vogel +35 Tsd. · Täter-Kopf e724f1f3“, a1b64a38 flur „bewohner-satz (neu) +316 Tsd.“;
// beide gießen nichts davon, die Welt lebte zwischen vorher und nachher; Band: Chromium-Sheriff und Bazel „culprit finding“ — ein
// Kopf ist Täter, wenn seine Änderung den Befund erreichen KANN, sonst steht der Befund im Blame-Fenster ohne Täter, „pre-existing“):
// `kann(klasse)` (`kopfKann`: der Name der Gruppe steht im Diff des Kopfs) — steigt nur, was keine Zeile des Kopfs nennt, steht der
// Sprung OFFEN ohne Täter („die Welt ist seit dem Kopf anders“), nie ROT. UNTER GLEICHEM BLICK: wanderte die Kamera zwischen vorher
// und nachher (ein Akt eines Machers führte sie, `blickWandert`), urteilen Zeit und Arbeit nicht
// DAS RAUSCHBAND DES ZEUGEN (rein, werk25; Wort des Schöpfers 7.12. ≈ 18:30: „sofern ein Nerv falsch feuert iteriert er dem Nerv
// zuliebe … immer wieder deckel oder falsche banden“ — gemessen 7.12. 18:55 an 4496: die Wache der Seite hielt dirigent-kern in den
// letzten 5 min zwischen 0,39 und 9,78 ms je Bild, bild-himmel zwischen 1,99 und 5,87, die Bildrate zwischen 5 und 28; ROT standen an
// fremden Tauschen „GLIED _leuchtTakt (dirigent-kern) 0,56 → 5,06“ und „tickDayNight (bild-himmel) 2,95 → 4,62“, beide im eigenen
// Rauschen). Band: Mozilla Perfherder (arXiv 2503.16332, 2025) vergleicht ~12 Punkte vor mit ~12 nach dem Kopf gegen das Rauschen der
// eigenen Reihe, unter 1,5 % kein Alarm (Bug 1160613). Jeder Zeuge trägt sein Band aus der Wache der Seite (`stromSeite` → `rausch`:
// [Mittel m, mittlere Abweichung d, Spanne lo, hi der letzten Minuten, Lesungen n]) — ROT DES BUCHS ist nur, was über
// max(hi, m + k·d, m + abs) liegt UND in beiden Hälften des Fensters steht (`haelften`, ≥ 1 s: im nächsten Bild noch); sonst ROT DES
// ZEUGEN beim Namen, OFFEN, nie Exit 1. Ohne Geschichte (n < RAUSCH.n) gilt der feste Richter als Untergrenze, beim Namen
const RAUSCH = Object.freeze({ k: 4, n: 8 });
// → { grenze, satz } oder null (keine Geschichte); `unten`: die Größe fällt im Bruch (die Bildrate)
function rauschBand(r, abs, unten = false) {
    if (!Array.isArray(r) || !(r[4] >= RAUSCH.n)) return null;
    const [m, d, lo, hi] = r;
    const f = (x) => Number(x).toLocaleString("de-DE", { maximumFractionDigits: 2 });
    const spanne = lo != null && hi != null ? `, Spanne ${f(lo)}–${f(hi)} der letzten Minuten` : "";
    // nach unten zählt nur, was der Zeuge wirklich tat (die Spanne): m − k·d einer schiefen Größe fällt unter null (R1 an 4496: die
    // Bildrate 14,65 ± 4·5,35 hieß „≥ −6,73“, die Bildzeit war bis 1 000 ms blind — ein Zeuge, der Kälte nicht mehr fühlt)
    const grenze = unten ? Math.max(0.5, Math.min(lo ?? m - RAUSCH.k * d, m - abs)) : Math.max(hi ?? m, m + RAUSCH.k * d, m + abs);
    return { grenze, satz: `Band ${unten ? "≥" : "≤"} ${f(grenze)} (Mittel ${f(m)} ± ${RAUSCH.k}·${f(d)}${spanne}, ${r[4]} Lesungen der Wache)` };
}
// das Urteil eines Zeugen (rein): sein Wert nachher `x`, die Hälften `h` ([erste, zweite] oder null), die Grenze `o` →
// "buch" (darüber, in beiden Hälften) · "rauschen" (im Band) · "einzeln" (nur in einer Hälfte: ein Ausschlag)
const zeugeUeber = (x, h, o) => (!(x > o) ? "rauschen" : Array.isArray(h) && h.every((v) => v != null) && !h.every((v) => v > o) ? "einzeln" : "buch"); // prettier-ignore
// WO EIN BAND URTEILT, SCHWEIGT DER ZEUGE (A54; Sendelbach & Funk 2013: 72–99 % der Alarme eines Monitors sind falsch, der Mensch
// hört auf zu hören): im Rauschen oder in einer Hälfte schreibt das Urteil keine Zeile — nur ein Rot des Buchs spricht, die feste
// Wand urteilt allein, wo die Wache noch keine Geschichte hat
function folgeUrteil(vor, nach, taeter = [], kann = null) {
    const B = FOLGE_BILDZEIT;
    const rot = [];
    const offen = [];
    const G = SW_LIB().STROM_BAND.groessen;
    const R = vor.rausch || null;
    const H = nach.haelften || {};
    const tat = `Bildzeit ${vor.ms} → ${nach.ms} ms · ${vor.dc} → ${nach.dc} Zeichen-Aufrufe, ${vor.dreiecke} → ${nach.dreiecke} Dreiecke`;
    const wander = blickWandert(vor.blick, nach.blick);
    if (wander) return { rot, offen, tat: `${tat} · kein Urteil an Zeit und Arbeit: ${wander}` };
    // DIE WELT LUD ZWISCHEN VORHER UND NACHHER NEU (fluss 30; Meister 6.12. 07:27: „springt 213 → 277 Aufrufe … tier:? (neu) +66 918“
    // ging als ROT an 50179cbc — es war die Welt, die nach dem Neu-Laden einer Probe wieder ankam): der Ursprung der Seite
    // (`performance.timeOrigin`) wechselt mit jedem Laden; ein Vergleich über ihn hinweg trägt keinen Täter
    if (vor.geladen && nach.geladen && vor.geladen !== nach.geladen) return { rot, offen, tat: `${tat} · kein Urteil an Zeit und Arbeit: die Seite lud zwischen vorher und nachher neu (${new Date(nach.geladen).toLocaleTimeString("de-DE")}) — ein frisch angekommener Stand ist kein Befund des Kopfs` }; // prettier-ignore
    const arbeitFest = nach.dc > vor.dc * B.arbeit || nach.dreiecke > vor.dreiecke * B.arbeit;
    const bDc = R && rauschBand(R.dc, G.dc.abs), bDr = R && rauschBand(R.dreiecke, G.dreiecke.abs); // prettier-ignore
    const uDc = bDc && zeugeUeber(nach.dc, H.dc, bDc.grenze), uDr = bDr && zeugeUeber(nach.dreiecke, H.dreiecke, bDr.grenze); // prettier-ignore
    const arbeit = bDc || bDr ? uDc === "buch" || uDr === "buch" : arbeitFest;
    const arbeitBand = arbeit && (bDc || bDr) ? ` · Rot des Buchs (${uDc === "buch" ? `Aufrufe über ${bDc.satz}` : `Dreiecke über ${bDr.satz}`}, in beiden Hälften des Fensters)` : ""; // prettier-ignore
    const wer = !arbeit ? [] : klassenSprung(vor.klassen, nach.klassen);
    const eigen = kann ? wer.filter((x) => kann(x.klasse)) : wer;
    const fremd = !!kann && wer.length > 0 && !eigen.length; // keine Gruppe, die stieg, steht in einer Zeile des Kopfs
    const nenn = (l) => l.map((x) => `${x.klasse}${x.neu ? " (neu)" : ""} +${x.dTris} Dreiecke${x.dObj ? ` ${x.dObj > 0 ? "+" : ""}${x.dObj} Objekte` : ""}`).join(", "); // prettier-ignore
    const gruppen = !wer.length ? (vor.klassen && nach.klassen ? " · keine Gruppe stieg im Blick" : " · die Gruppen fehlen (die Welt gab keine)") : ` · gestiegen im Blick: ${nenn([...eigen, ...wer.filter((x) => !eigen.includes(x))])}`; // prettier-ignore
    const koepfe = !taeter.length ? "" : ` · Täter-Kopf ${taeter[0]}${taeter.length > 1 ? ` (+${taeter.length - 1} weitere an der Seite: ${taeter.slice(1, 3).map((t) => t.split(" ")[0]).join(", ")})` : ""}`; // prettier-ignore
    const sprung = `die Arbeit am Schirm springt: ${vor.dc} → ${nach.dc} Zeichen-Aufrufe, ${vor.dreiecke} → ${nach.dreiecke} Dreiecke je Bild`;
    if (arbeit && fremd) offen.push(`${sprung} — die Welt ist seit dem Kopf anders, keine Zeile des Kopfs nennt die Gruppe: ${nenn(wer)} (ohne Täter)`); // prettier-ignore
    else if (arbeit) rot.push(`${sprung}${gruppen}${koepfe}${arbeitBand}`);
    const zeitFest = nach.ms > vor.ms * B.faktor && nach.ms - vor.ms > B.ms;
    // die Bildzeit am Band der Bildrate (die Wache hält `state.fps`, dieselbe Zahl wie die Leiste): ms über 1000 ÷ die untere Grenze
    const bFps = R && rauschBand(R.bildrate, G.bildrate.abs, true);
    const msOben = bFps ? Math.max(1000 / Math.max(1, bFps.grenze), vor.ms + B.ms) : null;
    const uMs = msOben != null && nach.ms != null ? zeugeUeber(nach.ms, H.ms, msOben) : null;
    // DER EINGESCHWUNGENE SPRUNG (Koordinator 16.12.: platz5 8,1 → 109,1 ms blieb grün — die Bildrate der letzten Minuten trug Ladezeiten
    // mit 5 fps, das Band hob die Decke auf 1000 ÷ 5 = 200 ms): die zweite Hälfte des Fensters (nach dem Einschwingen) gegen das Vorher,
    // über dem Budget eines Bilds (Unity 2023, 33,33 ms bei 30 fps) UND um B.allein gestiegen, ist ein Rot, das kein Band leiser macht
    const ms2 = Array.isArray(H.ms) && H.ms[1] != null ? H.ms[1] : nach.ms;
    const eingeschwungen = nach.ms != null && vor.ms != null && ms2 > B.budget && ms2 > vor.ms * B.allein && nach.ms > vor.ms * B.allein;
    const zeit = eingeschwungen || (msOben != null ? uMs === "buch" : zeitFest);
    const zeitRot = zeit && (arbeit ? !fremd : nach.ms > vor.ms * B.allein); // Arbeit, die keine Zeile des Kopfs nennt, bleibt OFFEN
    const msSatz = bFps ? `Bildzeit-Band ≤ ${msOben.toFixed(1)} ms aus der Bildrate, ${bFps.satz}` : "";
    const fest = eingeschwungen ? ` · eingeschwungen ${ms2} ms über ${B.budget} ms Budget und × ${B.allein}${buchSprung(vor.glieder, nach.glieder)}` : "";
    if (zeitRot) rot.push(`die Bildzeit springt: ${vor.ms} → ${nach.ms} ms${fest}${bFps && !eingeschwungen ? ` · Rot des Buchs (${msSatz}, in beiden Hälften)` : ""}`); // prettier-ignore
    else if (zeit && arbeit && fremd) offen.push(`die Bildzeit springt mit der Arbeit, die der Kopf nicht trägt: ${vor.ms} → ${nach.ms} ms`);
    const mitlast = zeit && !arbeit && !zeitRot ? " (bei gleicher Arbeit am Schirm: die Mitlast des Geräts, kein Befund)" : "";
    const g = gliedRiss(vor.glieder, nach.glieder, kann && kann.wort, taeter, R, nach.glieder0);
    rot.push(...g.rot);
    offen.push(...g.offen);
    return { rot, offen, tat: `Bildzeit ${vor.ms} → ${nach.ms} ms${mitlast} · ${vor.dc} → ${nach.dc} Zeichen-Aufrufe, ${vor.dreiecke} → ${nach.dreiecke} Dreiecke` }; // prettier-ignore
}
// DAS MASS EINES GLIEDS (rein, fluss 38; OMEN 6.12.: zweimal las sein Macher `perfSense.teil` des Verkehrs von Hand, 4,77 → 2,19 ms):
// kein benanntes Glied des Takts trägt mehr als GLIED_MASS.ms je Bild — ein Zehntel des Bild-Budgets 33,3 ms (Unity, „Best practices
// for profiling game performance“: 33,33 ms je Bild bei 30 fps, auf Mobilgeräten × 0,65 = 21,7 ms; Valve Developer Wiki „Budget“: jedes
// Teilsystem steht gegen sein eigenes Budget). Die Dauer ist das Mittel der letzten Sekunde (`perfSense.teil`, ≈ 30 Bilder, nie ein
// Einzelbild). ROT ist der KIPP: vorher im Maß, nachher darüber und um FOLGE_BILDZEIT.faktor gestiegen (Rauschen am Rand ist kein
// Riss) — mit dem Namen des Glieds, seinem Buch und dem Täter-Kopf, wenn dessen Diff das Glied nennt (`kannWort`); nennt es keine
// Zeile, steht es OFFEN ohne Täter. Ein Glied, das schon vorher riss, ist kein Befund dieses Kopfs. `schirm` und `rest` sind keine
// Glieder des Takts (das Warten auf den Schirm, das Unbenannte)
const GLIED_MASS = Object.freeze({ ms: 3.3, ohne: ["schirm", "rest"] });
// DAS GLIED AM RAUSCHEN SEINES BUCHS (werk25): GLIED_MASS ist die Untergrenze (ein Glied darunter reißt nie), der Richter ist das Band
// seines Buchs in der Wache (`rausch`, „buch <name>“: die Summe seiner Glieder, wie `perfSense.teil` sie führt) — das Buch muss am Ende
// des Fensters UND an seinem Anfang (`gn0`, eine Sekunde früher) über dem Band stehen. Das Buch `werkbank` ist der Akt des Lesers
// selbst (`akt:<autor>`, `akt:folge`): sein Glied ist nie das Rot eines Kopfs (18:34 „GLIED akt:werk24 2,96 → 7,66“ war die Lesung)
const GLIED_LESER = "werkbank";
function gliedRiss(gv, gn, kannWort = null, taeter = [], rausch = null, gn0 = null) {
    const flach = (G) => new Map(Object.entries(G || {}).flatMap(([b, l]) => (Array.isArray(l) ? l : []).map(([g, ms]) => [g, [ms, b]])));
    const summe = (G, b) => (G && Array.isArray(G[b]) ? G[b].reduce((s, e) => s + (e[1] || 0), 0) : null);
    const v = flach(gv), n = flach(gn); // prettier-ignore
    const rot = [], offen = []; // prettier-ignore
    if (!v.size || !n.size) return { rot, offen };
    for (const [g, [ms, buch]] of n) {
        const a = v.has(g) ? v.get(g)[0] : 0;
        // das Buch des Lesers ist der Akt selbst, nie ein Kopf: still (A54, 109 Zeilen in 14 Tagen)
        if (buch === GLIED_LESER || GLIED_MASS.ohne.includes(g) || ms <= GLIED_MASS.ms || a > GLIED_MASS.ms || ms < a * FOLGE_BILDZEIT.faktor) continue; // prettier-ignore
        const satz = `GLIED ${g} (${buch}) reißt sein Maß: ${a.toFixed(2)} → ${ms.toFixed(2)} ms je Bild im Mittel der Sekunde (Maß ${GLIED_MASS.ms} ms, ein Zehntel des Bild-Budgets 33,3 ms)`; // prettier-ignore
        const band = rauschBand(rausch && rausch["buch " + buch], SW_LIB().STROM_BAND.groessen.buch.abs);
        const s1 = summe(gn, buch), s0 = summe(gn0, buch); // prettier-ignore
        const u = band && s1 != null ? zeugeUeber(s1, s0 != null ? [s0, s1] : null, band.grenze) : null;
        if (u && u !== "buch") continue; // im Rauschen des Buchs oder ein Ausschlag in einer Hälfte: das Band urteilt still
        const urteil = band ? ` · Rot des Buchs (${buch} ${s0 != null ? `${s0.toFixed(2)} · ` : ""}${s1.toFixed(2)} ms über ${band.satz}, in beiden Hälften)` : " · ohne Geschichte des Buchs in der Wache: die feste Untergrenze urteilt"; // prettier-ignore
        if (!kannWort || kannWort(g)) rot.push(`${satz}${urteil}${taeter.length ? ` · Täter-Kopf ${taeter[0]}` : ""}`);
        else offen.push(`${satz} — keine Zeile des Kopfs nennt das Glied (ohne Täter)`);
    }
    return { rot, offen };
}
// die gespielten Reihen vom 7.12. (rein, `tausch --rausch --selbsttest`): die Bänder, wie die Wache an 4496 sie um 18:55 hielt
// (`rausch` [m, d, lo, hi, n]), die Paare vorher → nachher aus dem Log der Folge; Mutante „fest“: ohne Band, „eine Hälfte“: ohne Hälften
function rauschSelbsttest(mutante = null) {
    const f = [];
    const R = mutante === "fest" ? null : { dc: [178.08, 0.53, 109, 339, 2942], dreiecke: [342429, 40044, 297683, 569340, 2942], bildrate: [19.4, 2.2, 5, 28, 2942], "buch dirigent-kern": [5.61, 1.07, 0.39, 9.78, 2942], "buch bild-himmel": [3.06, 0.73, 1.99, 5.87, 2942], "buch werkbank": [4.21, 0.73, 0.12, 40.5, 474], "buch bild-kosten": [0.5, 0.05, 0.4, 0.7, 2942] }; // prettier-ignore
    const halb = (a, b) => (mutante === "eine Hälfte" ? null : [a, b]);
    const st = (x) => Object.assign({ ms: 36, dc: 178, dreiecke: 340000, glieder: { "dirigent-kern": [["_leuchtTakt", 0.56]], "bild-himmel": [["tickDayNight", 2.95]], werkbank: [["akt:werk24", 2.96]], "bild-kosten": [["kosten", 0.5]] } }, x); // prettier-ignore
    const vor = st({ rausch: R });
    const fall = (name, nach, sollRot, muster) => {
        const u = folgeUrteil(vor, st(nach));
        const alle = [...u.rot.map((x) => "ROT " + x), ...u.offen.map((x) => "OFFEN " + x)];
        if (sollRot !== u.rot.length > 0) f.push(`${name}: ${sollRot ? "bleibt ohne Rot" : "steht ROT"} — ${alle.join(" | ").slice(0, 300)}`);
        else if (muster && !alle.some((x) => muster.test(x))) f.push(`${name}: die Zeile nennt das Urteil nicht — ${alle.join(" | ").slice(0, 300)}`);
        else if (!muster && alle.length) f.push(`${name}: das Band urteilt nicht still — ${alle.join(" | ").slice(0, 300)}`);
    };
    // fünf falsche Rot (die Glieder 12:33, 18:39, 18:34; die Bildzeit 16:03; die Aufrufe +12 %): im Band kein Rot und keine Zeile
    fall("_leuchtTakt 0,56 → 5,06 im Rauschen von dirigent-kern", { glieder: { "dirigent-kern": [["_leuchtTakt", 5.06]] }, glieder0: { "dirigent-kern": [["_leuchtTakt", 5.06]] } }, false); // prettier-ignore
    fall("tickDayNight 2,95 → 4,62 in bild-himmel", { glieder: { "bild-himmel": [["tickDayNight", 4.62]] }, glieder0: { "bild-himmel": [["tickDayNight", 4.6]] } }, false); // prettier-ignore
    fall("das Glied des Lesers akt:werk24 2,96 → 7,66", { glieder: { werkbank: [["akt:werk24", 7.66]] } }, false);
    fall("die Bildzeit 36 → 93 ms in der Spanne der Bildrate (5–28 je s)", { ms: 93, haelften: { ms: halb(91, 95) } }, false);
    fall("die Aufrufe 178 → 200 (+12 %) im Band", { dc: 200, haelften: { dc: halb(199, 201) } }, false);
    // das echte Rot bleibt: ein Buch 0,5 → 8 ms in beiden Hälften, die Aufrufe 178 → 420
    fall("ein Buch 0,5 → 8 ms in beiden Hälften", { glieder: { "bild-kosten": [["kosten", 8]] }, glieder0: { "bild-kosten": [["kosten", 7.9]] } }, true, /ROT GLIED kosten .*(Rot des Buchs \(bild-kosten 7.90 · 8.00 ms über Band ≤ 1,5|ohne Geschichte)/); // prettier-ignore
    fall("die Aufrufe 178 → 420 in beiden Hälften", { dc: 420, haelften: { dc: halb(418, 422) } }, true, /ROT die Arbeit am Schirm springt: 178 → 420/);
    // ein Ausschlag: das Buch nur am Ende des Fensters über dem Band, eine Sekunde früher im Band
    fall("ein Ausschlag in einer Hälfte", { glieder: { "bild-kosten": [["kosten", 8]] }, glieder0: mutante === "eine Hälfte" ? null : { "bild-kosten": [["kosten", 0.5]] } }, false); // prettier-ignore
    // ohne Geschichte (die Wache lernt noch): die feste Untergrenze urteilt, beim Namen
    const jung = folgeUrteil(st({ rausch: { "buch bild-kosten": [0.5, 0.05, 0.4, 0.7, 3] } }), st({ glieder: { "bild-kosten": [["kosten", 8]] } }));
    if (!jung.rot.some((x) => /ohne Geschichte des Buchs/.test(x))) f.push(`ohne Geschichte: ${JSON.stringify(jung).slice(0, 300)}`);
    return f;
}
// DER STEHENDE BRUCH AN SEINEM HALTER (A54; werk26 zählte hier „falsche Rot je Zeuge“ — 400 in 14 Tagen, 109 davon das Lese-Buch, und
// schickte „Gebot 10: die Wand fällt“ an die Bücher, deren Glied im Band lag). Seit das Band still urteilt (folgeUrteil, gliedRiss),
// bleibt nur EINE Art Zeile: der Bruch, der vor dem Kopf schon stand (`stimmeSteht` „steht seit …“, der Reflex „stand schon vorher“) —
// er ist kein Rot eines Kopfs und nie falsches Rot, er ist ein offener Bruch seines Buchs und geht mit seiner Datei an dessen Halter.
// Band: Sendelbach & Funk 2013 (AACN Adv Crit Care 24:378): 72–99 % der Alarme am Monitor sind falsch, die Antwort sinkt mit der Flut —
// der Zeuge schweigt im Band; Henderson et al., ICST 2023 (Google): wer flaky Rot ignoriert, verliert 76 % der echten Regressionen —
// der stehende Bruch verstummt nie, er wechselt nur den Leser (vom Kopf zum Halter). Gedächtnis je Gerät (GESCHICHTE, 14 Tage)
const ZEUGEN_FALSCH = path.join(require("os").tmpdir(), "anazh-brueche-stehend.json"); // je Gerät; das Gedächtnis falscher Rot fiel (A54)
const ZEUGE = Object.freeze({ fensterMs: 14 * 864e5, gleichMs: 10 * 60e3, fundAb: 1, fundMs: 864e5, max: 400 });
// DIE DATEI EINES BRUCHS (rein bis auf das einmal gelesene Stamm-Verzeichnis): der Pfad, den die Zeile selbst nennt, sonst die Datei im
// Stamm, deren Quelle das Präfix der Zeile („BANK: …“, „VERKEHR: …“) als Anfang eines Satzes am häufigsten schreibt → Pfad oder null
let BRUCH_PRAEFIX = null;
function bruchDatei(zeile) {
    const s = String(zeile);
    const p = /\b((?:stamm|worlds|scripts)\/[\w./-]+\.(?:c|m)?js)\b/.exec(s);
    if (p && fs.existsSync(path.join(root, p[1]))) return p[1];
    const m = /^(?:NERV )?([A-ZÄÖÜ][A-ZÄÖÜ-]{2,}(?: [A-ZÄÖÜ-]{3,})*):/.exec(s.trim());
    if (!m) return null;
    if (!BRUCH_PRAEFIX) {
        BRUCH_PRAEFIX = new Map();
        const dir = path.join(root, "stamm");
        for (const d of fs.readdirSync(dir, { recursive: true })) {
            if (!/\.(c|m)?js$/.test(d)) continue;
            const t = fs.readFileSync(path.join(dir, d), "utf8");
            for (const [, w] of t.matchAll(/[`"']([A-ZÄÖÜ][A-ZÄÖÜ-]{2,}(?: [A-ZÄÖÜ-]{3,})*): /g)) {
                const j = BRUCH_PRAEFIX.get(w) || BRUCH_PRAEFIX.set(w, new Map()).get(w);
                const rel = "stamm/" + String(d).replace(/\\/g, "/");
                j.set(rel, (j.get(rel) || 0) + 1);
            }
        }
    }
    const j = BRUCH_PRAEFIX.get(m[1]);
    return j ? [...j].sort((a, b) => b[1] - a[1])[0][0] : null;
}
// der stehende Bruch einer Zeile (rein): → { id, datei, wand } oder null. Die Zeile kommt aus der Antwort (`  OFFEN …`), der Folge
// (`o.offen`, `o.steht`) oder dem Reflex (`NERV <glied>: … — stand schon vorher`); ohne Datei (die Welt im Betrieb, `bruchFremd`) null
function zeugeVon(z) {
    const s = String(z).trim().replace(/^OFFEN:?\s+/, "").replace(/^\(an einer Welt im Bau\)\s+/, "").replace(/^Bruch-Buch: /, "");
    if (bruchFremd(s)) return null;
    let m, datei; // prettier-ignore
    if ((m = /^NERV ([\w./-]+)[: ].* — (steht seit \d\d:\d\d:\d\d, nicht mit diesem Kopf|stand schon vorher)/.exec(s))) {
        datei = /^[\w-]+$/.test(m[1]) && fs.existsSync(path.join(root, "scripts", m[1] + ".cjs")) ? `scripts/${m[1]}.cjs` : bruchDatei(s);
        return datei ? { id: `nerv ${m[1]}`, datei, wand: `NERV ${m[1]}` } : null;
    }
    if ((m = /^([A-ZÄÖÜ][A-ZÄÖÜ-]{2,}(?: [A-ZÄÖÜ-]{3,})*)\b.* — steht seit \d\d:\d\d:\d\d, nicht mit diesem Kopf/.exec(s))) {
        datei = bruchDatei(s);
        return datei ? { id: m[1].toLowerCase(), datei, wand: m[1] } : null;
    }
    return null;
}
// das Gedächtnis fortschreiben (rein): `alt` { e: [Ereignis], funde: { id: ms } }, die Zeilen eines Lesers `quelle` → { e, funde, neu }.
// Dieselbe Form desselben Zeugen binnen ZEUGE.gleichMs ist EIN Ereignis (Antwort, Nachreicher und Folge lesen denselben Augenblick)
function zeugenFort(alt, zeilen, quelle, jetzt, gleichMs = ZEUGE.gleichMs) {
    const e = (alt && Array.isArray(alt.e) ? alt.e : []).filter((x) => x && jetzt - x.um < ZEUGE.fensterMs);
    let neu = 0;
    for (const z of zeilen || []) {
        const w = zeugeVon(z);
        if (!w) continue;
        // ein stehendes Rot ist EIN Ereignis, solange es steht (seine Zeit „seit“ gehört zur Form), jedes andere eines je Augenblick
        const seit = / — steht seit (\d\d:\d\d:\d\d), nicht mit diesem Kopf/.exec(z);
        const form = bruchForm(String(z).trim().replace(/ — steht seit .*$/, "")).slice(0, 200) + (seit ? ` @${seit[1]}` : "");
        if (e.some((x) => x.id === w.id && x.form === form && (seit || jetzt - x.um < gleichMs))) continue;
        e.push({ ...w, form, satz: String(z).trim().slice(0, 240), um: jetzt, quelle });
        neu++;
    }
    const funde = Object.fromEntries(Object.entries((alt && alt.funde) || {}).filter(([, um]) => jetzt - um < ZEUGE.fensterMs));
    return { e: e.slice(-ZEUGE.max), funde, neu };
}
// das Bild je Zeuge (rein, `/akt` → `zeugen`): die meisten stehenden Brüche zuerst — [Zeuge, Zahl in 14 Tagen, Wand, Datei, vor s, Leser, der
// jüngste Satz, Fund gesandt vor s oder null]
function zeugenBild(g, jetzt) {
    const je = new Map();
    for (const x of (g && g.e) || []) {
        if (jetzt - x.um >= ZEUGE.fensterMs) continue;
        const b = je.get(x.id) || je.set(x.id, { n: 0, x, quellen: new Set() }).get(x.id);
        b.n++;
        b.quellen.add(x.quelle);
        if (x.um >= b.x.um) b.x = x;
    }
    const s = (ms) => Math.round((jetzt - ms) / 1000);
    return [...je].sort((a, b) => b[1].n - a[1].n || b[1].x.um - a[1].x.um).map(([id, b]) => [id, b.n, b.x.wand, b.x.datei, s(b.x.um), [...b.quellen].join("+"), b.x.satz.slice(0, 160), g.funde && g.funde[id] ? s(g.funde[id]) : null]); // prettier-ignore
}
// die Funde (rein): je stehendem Bruch (ab ZEUGE.fundAb in 14 Tagen), dessen Fund älter als ZEUGE.fundMs ist → [{ id, n, wand, datei, satz }]
const zeugenFunde = (g, jetzt) => zeugenBild(g, jetzt).filter((z) => z[1] >= ZEUGE.fundAb && (z[7] == null || z[7] * 1000 >= ZEUGE.fundMs)).map(([id, n, wand, datei, , , satz]) => ({ id, n, wand, datei, satz })); // prettier-ignore
// das Gedächtnis buchen und die Funde melden (die eine Stelle mit Platte und Wort): → die Zeilen der Antwort, je fälligem Fund eine; der
// Fund geht als Wort an den Halter seiner Datei (`halterVon`, derselbe Weg wie `werkbank.cjs fund`), einmal je ZEUGE.fundMs
function zeugenBuchen(zeilen, quelle, melden = false, jetzt = Date.now()) {
    let g = {};
    try {
        g = JSON.parse(fs.readFileSync(ZEUGEN_FALSCH, "utf8"));
    } catch {}
    const n = zeugenFort(g, zeilen, quelle, jetzt);
    const aus = [];
    if (melden)
        for (const f of zeugenFunde(n, jetzt)) {
            const text = `OFFENER BRUCH ${f.wand} in deinem Buch ${f.datei}, ${f.n}× gelesen in 14 Tagen, er stand schon vor dem Kopf (kein Rot eines Kopfs): ${f.satz.slice(0, 180)}`; // prettier-ignore
            let an = ["halter"];
            try {
                an = halterVon(f.datei);
                const W = WL();
                W.wortAnhaengen([{ w: W.wortNeu({ von: autorName() || "zeugen", geraet: W.geraetHier(), an, text, datei: f.datei }, jetzt) }]); // prettier-ignore
                n.funde[f.id] = jetzt;
                aus.push(`FUND an ${an.join(" · ")} (${f.datei}): ${text}`);
            } catch (e) {
                aus.push(`FUND ${f.id} fiel: ${String((e && e.message) || e).slice(0, 120)}`);
            }
        }
    if (n.neu || aus.length) {
        const w = zeugenSchreiben(n);
        if (w) aus.push(w);
    }
    return aus;
}
// das Gedächtnis ersetzen (im Ganzen, wie die Wunden) → null oder die Zeile des Fehlers
function zeugenSchreiben(n) {
    try {
        fs.writeFileSync(ZEUGEN_FALSCH + ".neu", JSON.stringify({ e: n.e, funde: n.funde || {} }));
        fs.renameSync(ZEUGEN_FALSCH + ".neu", ZEUGEN_FALSCH);
        return null;
    } catch (e) {
        return `ZEUGEN: das Gedächtnis schreibt nicht — ${String((e && e.message) || e).slice(0, 120)}`;
    }
}
// `werkbank.cjs zeugen [--aus <folge-*.log>[,…]]`: die Tafel der stehenden Brüche je Buch (dieselbe wie `/akt` → zeugen); `--aus` legt die
// Geschichte, die die Folge schon schrieb, ins Gedächtnis — ein Gerät beginnt nie bei null
function zeugenGriff() {
    let g = werkJson(ZEUGEN_FALSCH) || {};
    const jetzt = Date.now();
    if (opt("--aus", null)) {
        let n = 0;
        for (const d of String(opt("--aus")).split(",")) {
            const reihe = zeugenAusLog(fs.readFileSync(path.resolve(d), "utf8"), fs.statSync(path.resolve(d)).mtimeMs);
            for (const [z, um] of reihe) if (jetzt - um < ZEUGE.fensterMs) (g = zeugenFort(g, [z], "folge-log", um)), (n += g.neu);
            console.log(`ZEUGEN aus ${d}: ${reihe.length} Zeilen der Folge gelesen`);
        }
        const w = zeugenSchreiben(g);
        console.log(w || `ZEUGEN: ${n} stehende Brüche neu im Gedächtnis (${ZEUGEN_FALSCH})`);
    }
    const b = zeugenBild(g, jetzt);
    if (!b.length) return console.log("ZEUGEN: kein stehender Bruch in 14 Tagen an diesem Gerät");
    console.log(`ZEUGEN · stehende Brüche je Buch in 14 Tagen (je Tag einmal an den Halter der Datei; das Band urteilt still)`);
    for (const [id, n, wand, datei, s, quellen, satz, fund] of b) console.log(`  ${String(n).padStart(3)}  ${id} · Bruch ${wand} (${datei}) · zuletzt vor ${Math.round(s / 60)} min, gelesen von ${quellen}${fund != null ? ` · Fund vor ${Math.round(fund / 60)} min` : ""}\n       ${satz}`); // prettier-ignore
}
// DIE GESCHICHTE AUS DEM LOG DER FOLGE (rein, `zeugen --aus <folge-*.log>`): was die Folge schon schrieb, mit seiner Uhr — je Zeile
// „  OFFEN: …“ und je Teil von „  STEHT (färbt den Kopf nicht): a | b“ ihr Augenblick aus der letzten „FOLGE hh:mm“; der Tag aus der Zeit
// der Datei (`bisMs`), eine Uhr nach ihr gehört dem Tag davor → [[Zeile, ms]]
function zeugenAusLog(text, bisMs) {
    const aus = [];
    const bis = new Date(bisMs);
    let um = null;
    for (const l of String(text).split(/\r?\n/)) {
        const u = /^FOLGE (\d\d):(\d\d)/.exec(l);
        if (u) {
            const d = new Date(bis.getFullYear(), bis.getMonth(), bis.getDate(), +u[1], +u[2]).getTime();
            um = d > bisMs ? d - 864e5 : d;
            continue;
        }
        if (um == null) continue;
        if (l.startsWith("  OFFEN: ")) aus.push([l.slice(9), um]);
        else if (l.startsWith("  STEHT (färbt den Kopf nicht): ")) for (const t of l.slice(32).replace(/ … \d+$/, "").split(" | ")) aus.push([t, um]);
    }
    return aus;
}
// der Selbsttest (rein, `tausch --rausch --selbsttest`): die Zeilen, wie die Richter sie am 7.12. schrieben
function zeugenSelbsttest(mutante = null) {
    const f = [];
    const T = 1796666546332;
    // die Zeilen des Bands (früher „Rot des Zeugen“) zählen nie, die drei stehenden Brüche der 14 Tage tragen ihr Buch
    const glied = "OFFEN GLIED _leuchtTakt (dirigent-kern) reißt sein Maß: 0.56 → 5.06 ms je Bild im Mittel der Sekunde (Maß 3.3 ms) — Rot des Zeugen: das Buch dirigent-kern 5.06 ms je Bild im eigenen Rauschen (Band ≤ 9,89)"; // prettier-ignore
    const zeit = "  OFFEN die Bildzeit 36 → 93 ms — Rot des Zeugen: im eigenen Rauschen (Bildzeit-Band ≤ 200 ms)";
    const nerv = "NERV diag-sprache: rot — 2 Verletzung(en) — stand schon vorher (im Bruch-Buch vor dem Tausch)";
    const bank = "BANK: _bodenFarbeAt liest an der Kachel 12,-7 ohne ihre Hydrosphäre [Akt 4 · folge · lesen] — steht seit 07:55:57, nicht mit diesem Kopf"; // prettier-ignore
    const feuchte = "FEUCHTE: _feuchteAt liest an der Kachel 3,9 ohne ihre Hydrosphäre — steht seit 08:12:40, nicht mit diesem Kopf";
    const verkehr = "VERKEHR: die Spur 274938 bricht am Knoten — steht seit 18:31:02, nicht mit diesem Kopf";
    const echt = "ROT GLIED kosten (bild-kosten) reißt sein Maß: 0.50 → 8.00 ms · Rot des Buchs";
    const tuer = "TÜR: Akt 785 (wuchs3 · bild) hielt die Welt 60 s — steht seit 09:01:02, nicht mit diesem Kopf";
    const baum = "NERV ankunft3 · Baum 9611434c+WIP: der Glieder-Läufer endete (Ausgang 1) [Akt 900560 · ankunft3 · lesen] — steht seit 07:55:57, nicht mit diesem Kopf"; // prettier-ignore
    const wo = (z) => { const w = zeugeVon(z); return w ? `${w.id}@${w.datei}` : null; }; // prettier-ignore
    const ids = [glied, zeit, nerv, bank, feuchte, verkehr, echt, tuer, baum, "  OFFEN Sprosse a.b reißt an 2 Orten: x"].map(wo);
    if (JSON.stringify(ids) !== '[null,null,"nerv diag-sprache@scripts/diag-sprache.cjs","bank@stamm/gelaende-boden.js","feuchte@stamm/gelaende-boden.js","verkehr@stamm/siedlung-verkehr.js",null,null,null,null]') f.push(`die Brüche der Zeilen: ${JSON.stringify(ids)}`); // prettier-ignore
    // ein stehender Bruch ist EIN Ereignis, solange er steht (die Folge liest ihn an jedem Kopf neu)
    const s2 = zeugenFort(zeugenFort({}, [verkehr], "folge", T), [verkehr.replace("274938", "275001")], "folge", T + 3600e3);
    if (s2.e.length !== 1) f.push(`ein stehender Bruch an zwei Köpfen: ${s2.e.length} Ereignisse statt 1`);
    // das Log der Folge: die Uhr der letzten Zeile „FOLGE hh:mm“, eine Uhr nach der Datei gehört dem Tag davor
    const bis = new Date(2026, 11, 7, 19, 30).getTime();
    const lg = zeugenAusLog(`FOLGE 23:50 → origin/welt a: x\n  OFFEN: ${zeit.trim().replace(/^OFFEN /, "")}\nFOLGE 19:05 → origin/welt b: y\n  OFFEN: Sprosse a.b reißt\n  STEHT (färbt den Kopf nicht): ${verkehr} | ${bank} … 4`, bis); // prettier-ignore
    if (lg.length !== 4 || lg[0][1] !== new Date(2026, 11, 6, 23, 50).getTime() || lg[3][1] !== new Date(2026, 11, 7, 19, 5).getTime() || lg.map((x) => (zeugeVon(x[0]) || {}).id || "-").join() !== "-,-,verkehr,bank") f.push(`das Log der Folge: ${JSON.stringify(lg.map((x) => [x[0].slice(0, 30), x[1]]))}`); // prettier-ignore
    // dieselbe Form binnen 10 min ist ein Ereignis (Antwort, Nachreicher, Folge), eine Stunde später ein zweites
    let g = zeugenFort({}, [glied, zeit, nerv, echt], "tausch", T);
    g = zeugenFort(g, [nerv.replace("2 Verletzung", "3 Verletzung")], "nachreich", T + 60e3, mutante === "jede Lesung" ? 0 : ZEUGE.gleichMs); // prettier-ignore
    if (g.e.length !== 1) f.push(`ein Augenblick, zwei Leser: ${g.e.length} Ereignisse statt 1`);
    g = zeugenFort(g, [nerv], "folge", T + 3600e3);
    let b = zeugenBild(g, T + 3600e3);
    if (!b.length || b[0][0] !== "nerv diag-sprache" || b[0][1] !== 2 || b[0][5] !== "tausch+folge") f.push(`das Bild je Bruch: ${JSON.stringify(b[0])}`); // prettier-ignore
    const fu = zeugenFunde(g, T + 3600e3);
    if (fu.length !== 1 || fu[0].id !== "nerv diag-sprache" || fu[0].datei !== "scripts/diag-sprache.cjs") f.push(`der Bruch an seinen Halter: ${JSON.stringify(fu)}`); // prettier-ignore
    // gesandt heißt still für einen Tag; nach 14 Tagen fällt das Ereignis aus dem Fenster
    g.funde["nerv diag-sprache"] = T + 3600e3;
    if (zeugenFunde(g, T + 7200e3).length) f.push("ein gesandter Bruch kehrt binnen eines Tages wieder");
    if (zeugenBild(zeugenFort(g, [], "folge", T + 15 * 864e5), T + 15 * 864e5).length) f.push("ein Ereignis älter als 14 Tage zählt noch");
    return f;
}
// DER BLICK WANDERTE (rein): zwei Posen der Kamera [x, y, z, qx, qy, qz, qw] — mehr als FOLGE_BLICK.m Meter oder FOLGE_BLICK.grad Grad
// auseinander → der Satz, sonst null (ohne Pose: null — ein alter Stand trägt keine)
const FOLGE_BLICK = Object.freeze({ m: 2, grad: 5 });
function blickWandert(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length < 7 || b.length < 7) return null;
    const m = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const dot = Math.min(1, Math.abs(a[3] * b[3] + a[4] * b[4] + a[5] * b[5] + a[6] * b[6]));
    const grad = (2 * Math.acos(dot) * 180) / Math.PI;
    if (m <= FOLGE_BLICK.m && grad <= FOLGE_BLICK.grad) return null;
    return `der Blick wanderte ${m.toFixed(1)} m und ${grad.toFixed(0)}° zwischen vorher und nachher (ein Akt führte die Kamera) — sie stehen nicht unter gleichem Blick`; // prettier-ignore
}
// KANN DER KOPF DIE GRUPPE BERÜHREN (rein): der Name der Gruppe (`_taeterKlasse`: `nahWiese:L1` → nahWiese, `f:kompakt_fwd:L0` →
// kompakt_fwd, `tier:reh` → reh; `UNBENANNT:*` trägt keinen) steht als Wort im Diff des Kopfs (`git diff -U3` über seine Dateien der
// Seite) — die EINE Frage, die der Kopf selbst beantworten kann, ohne Lauf. → (klasse) → bool
const KLASSE_FAMILIE = new Set(["f", "fimp", "fscatter", "g", "tier", "leer"]);
function klasseName(k) {
    const t = String(k).split(":").filter((x) => x && !/^L[\d?]$/.test(x));
    while (t.length && KLASSE_FAMILIE.has(t[0])) t.shift();
    return t[0] && t[0] !== "UNBENANNT" ? t[0] : null;
}
// `kann.wort(name)`: derselbe Blick für einen Namen ohne Familie (ein Glied des Takts, `gliedRiss`)
const wortImDiff = (diff, n) => !!n && new RegExp(`(^|[^\\w-])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^\\w-]|$)`, "m").test(diff);
const kopfKann = (diff) => Object.assign((klasse) => wortImDiff(diff, klasseName(klasse)), { wort: (n) => wortImDiff(diff, n), diff }); // prettier-ignore
// WAS DIE WELT NEU MELDET (rein): die Zeilen des Bruch-Buchs, die `vor` nicht trug, und ein neuer Wurf des Loops — die EINE Quelle
// für die Folge (je Landung) UND für den heißen Tausch des Machers (je Iteration): der Macher liest den Bruch seines Schnitts in
// Sekunden an seiner eigenen offenen Welt, nicht Minuten später aus der CI (2.12.: menge-voll-3 und haus-huelle-1 landeten bzw.
// warteten mit Brüchen, die keine offene Welt je gefragt wurde)
// NEU HEISST ZUM ERSTEN MAL GESEHEN (fluss 4, die Tür sagt die Wahrheit): das Bruch-Buch der Seite hält die jüngsten BRUCH_BUCH_MAX (64)
// Meldungen — ein alter Bruch, der hinausfiel und wiederkam, stand in `vor` nicht und galt als neu: das Banner der Folge schrieb
// „BEWOHNER: Marktstand 0 in ‚Miwert‘ — kein Händler“, das lange vorher stand, dem jüngsten Kopf zu (9ee62210 flur). Jede Stimme trägt
// darum je Zeile den Augenblick, an dem eine Stimme sie ZUERST sah (`bruchSeit`, das Gedächtnis `__bruchGesehen` in der Seite, ohne
// den Akt der Zeile — er wechselt mit dem Wiederkommen), und ihre eigene Uhr `t`: neu ist, was `vor` nicht trug UND erst nach `vor.t`
// zum ersten Mal gesehen wurde; das Stehende nennt `stimmeSteht` beim Namen „steht seit“
// NEU HEISST NEUE FORM (fluss 25; Meister 5.12. seit 18:39: 42 Köpfe, 19 grün — 129 Zeilen „SPROSSE … ROT … am Ort x,z“ mit Wert und
// Ort je Lesung, 248 BEWOHNER mit Koordinaten, 81 NERV mit Zählern färbten jeden Kopf): eine Zeile ist ihre FORM — ohne Akt, jede Zahl
// `#` (`bruchForm`, dieselbe im Gedächtnis der Seite, BRUCH_STAND_JS); dieselbe Form mit neuem Ort oder Wert ist kein neuer Bruch. Eine
// Sprosse, die reißt, ist OFFEN, nie ROT (`stimmeOffen`) — ROT ist nur ihr Kipp GRÜN → ROT (`sprossenWechsel`)
const bruchForm = (z) => String(z).replace(/ \[Akt \d+ · [^\]]*\]\s*$/, "").replace(/-?\d+(?:[.,]\d+)?/g, "#");
const SPROSSE_BRUCH = /^SPROSSE (\S+ \S+) ROT: /;
const BRUCH_STAND_JS = "(() => { const G = window.__bruchGesehen || (window.__bruchGesehen = new Map()); const t = Date.now(); const bruch = __bruchZeilen(); const bruchSeit = bruch.map((z) => { const k = String(z).replace(/ \\[Akt \\d+ · [^\\]]*\\]\\s*$/, '').replace(/-?\\d+(?:[.,]\\d+)?/g, '#'); if (!G.has(k)) { G.set(k, t); if (G.size > 4096) G.delete(G.keys().next().value); } return G.get(k); }); return { bruch, bruchSeit, t }; })()"; // prettier-ignore
const bruchAlt = (vor, nach, i) => vor.t != null && Array.isArray(nach.bruchSeit) && nach.bruchSeit[i] != null && nach.bruchSeit[i] < vor.t;
// je Form EINE Zeile (die erste) mit der Zahl ihrer Lesungen
function bruchFormen(nach, nimm) {
    const je = new Map();
    nach.bruch.forEach((b, i) => {
        if (!nimm(b, i)) return;
        const k = bruchForm(b);
        const e = je.get(k);
        if (e) e.n++;
        else je.set(k, { b, i, n: 1 });
    });
    return [...je.values()];
}
// `sprossen`: auch die Zeilen „SPROSSE … ROT“ (der Schub urteilt sie selbst je Wert, `schubUrteil`)
function stimmeNeu(vor, nach, sprossen = false) {
    const vorForm = new Set(vor.bruch.map(bruchForm));
    const rot = bruchFormen(nach, (b, i) => (sprossen || !SPROSSE_BRUCH.test(b)) && !vorForm.has(bruchForm(b)) && !bruchAlt(vor, nach, i)).map((e) => "Bruch-Buch: " + e.b + (e.n > 1 ? ` (×${e.n})` : "")); // prettier-ignore
    if (nach.wurf && nach.wurf !== vor.wurf) rot.push("der Loop wirft: " + nach.wurf);
    return rot;
}
// das Stehende, das wiederkam (rein): je Form, die `vor` nicht trug, die eine Stimme aber schon vor `vor.t` sah — „steht seit hh:mm:ss“
function stimmeSteht(vor, nach) {
    const uhr = (ms) => new Date(ms).toTimeString().slice(0, 8);
    const vorForm = new Set(vor.bruch.map(bruchForm));
    return bruchFormen(nach, (b, i) => !SPROSSE_BRUCH.test(b) && !vorForm.has(bruchForm(b)) && bruchAlt(vor, nach, i)).map((e) => `${e.b}${e.n > 1 ? ` (×${e.n})` : ""} — steht seit ${uhr(nach.bruchSeit[e.i])}, nicht mit diesem Kopf`); // prettier-ignore
}
// WAS DER BETRIEB MELDET, IST NICHT DER KOPF (rein, fluss 25; Meister 5.12.: „werkstatt: das Buch X ist 3× offen“, „NERV … gerufen von
// stadt3 · Baum …+WIP“, „TÜR: Akt 785 (wuchs3 · bild) hielt die Welt 60 s“ färbten die Köpfe 2a34c955 … a1b64a38): eine Zeile, die der
// Akt eines Machers schrieb (`[Akt n · <autor> · …]`, nicht die Folge), der Nerv eines Baums, die Werkstatt oder die Tür, ist die Welt im
// Betrieb — ihr Grund, sonst null (dann kann der Kopf sie tragen)
function bruchFremd(b) {
    const z = String(b).replace(/^Bruch-Buch: /, "");
    const a = / \[Akt \d+ · ([^·\]]+?) · [^\]]*\]\s*(?:\(×\d+\))?$/.exec(z);
    if (a && a[1].trim() !== "folge") return `aus dem Akt von ${a[1].trim()}`;
    if (/^NERV .*(gerufen von|· Baum [0-9a-f]+)/.test(z)) return "der Nerv eines Baums";
    if (/^werkstatt: /.test(z)) return "die Werkstatt";
    if (/^(TÜR|DIE WELT HEILTE|SPEICHER)/.test(z)) return "die Tür";
    // DIE HAND, DIE GRUB (fluss 29; Folge 06:40 an fbdbbd1a „neu rot 4“: „k0 1>3@-51/-182 92.02→88.52 edit (Plan 92.02)“ war die Grube
    // von nexus 4, „k1 … 90.22→86.84 edit (Plan 90.25)“ die Grab-Edit von relief 5): springt der Boden in JEDER genannten Stufe in der
    // Schicht `edit` (siedlung-verkehr.js `was`, BODEN „die Schicht edit“), trägt die Edit den Bruch, nie der gelandete Kopf
    const schichten = [...z.matchAll(/\d→-?\d+(?:\.\d+)? (\w+) \(Plan /g), ...z.matchAll(/die Schicht (\w+)/g)].map((m) => m[1]);
    if (schichten.length && schichten.every((s) => s === "edit")) return "eine Edit der Welt (die Hand, die grub)";
    return null;
}

Object.assign(WERKBANK_NAMEN, { abdruckBefehl, FOLGE_OHNE_WELT, FOLGE_BILDZEIT, klassenSprung, RAUSCH, rauschBand, zeugeUeber, folgeUrteil, GLIED_MASS, GLIED_LESER, gliedRiss, rauschSelbsttest, ZEUGEN_FALSCH, ZEUGE, bruchDatei, zeugeVon, zeugenFort, zeugenBild, zeugenFunde, zeugenBuchen, zeugenSchreiben, zeugenGriff, zeugenAusLog, zeugenSelbsttest, FOLGE_BLICK, blickWandert, KLASSE_FAMILIE, klasseName, wortImDiff, kopfKann, bruchForm, SPROSSE_BRUCH, BRUCH_STAND_JS, bruchAlt, bruchFormen, stimmeNeu, stimmeSteht, bruchFremd }); // prettier-ignore
module.exports = { binden: () => { ({ SELBST, SW_LIB, WL, autorName, endeMit, fs, halterVon, hat, jsonLesen, opt, path, root, selbsttestEnde, werkJson } = WERKBANK_NAMEN); } }; // prettier-ignore
