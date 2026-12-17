"use strict";
// DER BRIEF IST EIN GRIFF DER WERKBANK (brief1, 5.12.; Schöpfer ≈ 23:20: „wie wir aufgaben lösen, briefe, aufträge erstellen, ändert das in
// jedem account oder ist das im system selbst … dadurch würden wir nicht immer in alte fallen treten“): `werkbank.cjs brief <buch>
// [--baum <pfad>] [--blaetter <vorlage>]` druckt den STEHENDEN Teil eines Briefs aus den Quellen — (a) der Baum, (b) der Vorgänger (sein
// Übergabe-Blatt, die Köpfe des Buchs an der Linie), (c) die Sprossen des Buchs mit ihrem Wort, (d) die Wunden des Buchs JETZT, (e) die
// Nachbarn an seinen Dateien mit Zeilen — und lässt (f) die fünf Fächer leer, die nur der Koordinator füllt. Ein Buch ist der Name seiner
// Zweige (relief1 … relief4): seine Dateien sind, was seine Köpfe an der Linie trugen und was seine Bäume offen halten (die Tatsache,
// keine Tafel). Reine Lese-Funktion: git in drei parallelen Runden, das Wunden-Blatt des Wächters, höchstens EIN Lese-Ruf an die Tür. Die
// Regeln des Betriebs druckt er selbst (`BETRIEB`, werk 3); das Gesetz des Machers steht in .claude/agents/champion.md. Band: Haynes et al., NEJM 2009 (die Checkliste am Ort der
// Handlung: Tod 1,5 → 0,8 %, Komplikationen 11,0 → 7,0 %) · GitHub CODEOWNERS (Datei → Besitzer aus EINER Quelle, die Anfrage von selbst)
const fs = require("fs");
const path = require("path");
const { Absage } = require("./absage.cjs"); // die EINE Art des Bedienfehlers (werk 8): eine Zeile, die Hilfe, Exit 1
const { execFile } = require("child_process");
const BLATT_ZEILEN = require("./schritt.cjs").BLATT.zeilenMax; // die Kachel trägt so viele Zeilen je Blatt
// DIE LEHREN ALLER GERÄTE (werk20): die Worte, deren Text mit „LEHRE “ beginnt — jede Karte legt ihre Lehre als Wort ins Protokoll des
// Geräts (werkbank.cjs `schritt A`), der Wächter trägt es zu allen Geräten, die Koordinatoren legen sie auch von Hand —, die jüngsten
// LEHRE_N zuerst; rein über `worte` (Worte der Faltung von scripts/lib/wort.cjs), sonst aus dem Protokoll dieses Geräts
// (tuer5) DIE LEHREN AM ORT ZUERST: `amOrt` (aus `ortWissen`) sind die LEHRE-Zeilen der Köpfe, die dieselben Dateien berührten — sie stehen
// vor den jüngsten, zusammen höchstens LEHRE_N, jeder Satz einmal (bis hier lagen nur die fünf jüngsten aller Geräte im Brief: „ein Wert ist
// erst Gesetz, wenn ein Leser ihn liest“ fand sich 6-mal neu, „der Schlüssel trägt jede Eingabe“ 3-mal im selben Buch)
// (platz8, A24a) 5 → 3 Lehren zu je ≤ 200 Zeichen: jede steht im Kontext jedes folgenden Rufs (5 Lehren am Ort ≈ 1,2 k Zeichen)
const LEHRE_N = 3;
const LEHRE_ZEICHEN = 200;
function lehrenZeilen(worte = null, amOrt = []) {
    let w = worte;
    // (werk21) aus dem PROTOKOLL selbst, nie aus der Faltung: sie trägt nur die jüngsten WORT.max Worte — um 15:00 lag keine der Lehren
    // von 12:39–13:22 mehr in ihr, jeder Brief schrieb „noch keine“
    if (!w)
        try {
            const W = require("./wort.cjs");
            const je = new Map();
            for (const z of require("fs").readFileSync(W.WORT_LOG, "utf8").split("\n"))
                if (z.indexOf('"LEHRE ') >= 0)
                    try {
                        const e = JSON.parse(z).w;
                        if (e && e.id && /^LEHRE /.test(e.text)) je.set(e.id, e);
                    } catch {}
            w = [...je.values()];
        } catch {
            return ["Die Lehren der anderen: das Protokoll der Worte las sich nicht"];
        }
    const satz = (t) => String(t).replace(/^LEHRE [\w-]+:\s*/, "").toLowerCase().replace(/\s+/g, " ").trim();
    const schon = new Set();
    const neu = (x) => !schon.has(satz(x.text)) && !!schon.add(satz(x.text));
    const ort = (amOrt || []).filter(neu).slice(0, LEHRE_N);
    const l = w.filter((x) => /^LEHRE /.test(x.text)).sort((a, b) => b.um - a.um).filter(neu).slice(0, LEHRE_N - ort.length);
    if (!l.length && !ort.length) return ["Die Lehren der anderen: noch keine (jede Karte legt ihre Zeile LEHRE als Wort)"];
    const um = (ms) => new Date(ms).toISOString().slice(5, 16).replace("T", " ");
    return [
        ort.length ? `Die Lehren am Ort (${ort.length} aus Köpfen an deinen Dateien) und die jüngsten (${l.length}, alle Geräte):` : `Die Lehren der anderen (die letzten ${l.length}, alle Geräte):`, // prettier-ignore
        ...ort.map((x) => `- AM ORT ${x.text.slice(0, LEHRE_ZEICHEN)} (Kopf ${String(x.kopf).slice(0, 8)}, ${um(x.um)} UTC)`),
        ...l.map((x) => `- ${x.text.slice(0, LEHRE_ZEICHEN)} (${x.von}@${x.geraet}, ${um(x.um)} UTC)`),
    ];
}
// DAS WISSEN AM ORT LESEN (tuer5; zwei git-Rufe): die Köpfe der Linie an den Dateien des Orts (ORT.tage), ihre LEHRE-Zeilen, die
// Sprossen, die der Ort berührt (scripts/lib/schritt.cjs `sprossenAmOrt`) — derselbe Leser für den Brief (I) und `schritt K`.
// (platz3, A22b) ASYNC und GLEICHZEITIG: die zwei git-Rufe laufen nebeneinander und halten den Faden nie — bis hier standen sie sync
// hintereinander im `schritt K` (0,9–1,4 s), und der Sockel des Nervs, der daneben öffnen sollte, wartete mit (Sockel 1 011 statt 56 ms)
// (platz3, A22b; Git commit-graph, Stolee/Singh 2020: was die Linie schon beantwortet hat, fragt sie nie wieder — `git log -- pfad` 2–5×)
// DAS GEDÄCHTNIS AM ORT: die Köpfe je Datei und die Wortliste sind eine FUNKTION der Spitze ihres Zweigs (origin/welt, origin/punkte-maschine,
// gelesen ohne Prozess: `refOhneProzess`); das Gedächtnis trägt die Spitze im Schlüssel, eine neue Spitze fragt nur `alt..neu` (die Linie
// geht nur vorwärts — `lande` schiebt sie), eine Datei ohne Gedächtnis das ganze Fenster. Gemessen 10.12. (Radeon, 1 744 Packs): git log
// über 4 Dateien 0,4–0,9 s, git show der Wortliste 0,2 s — je K, je Brief, an jedem Platz neu
// → Promise { dateien, koepfe: [{ h, ms, rumpf, dateien }], sprossen, lehren: [{ text, von, um, kopf, datei }] }
const gitLos = (root, args) => new Promise((ja) => require("child_process").execFile("git", ["-C", root, ...args], { encoding: "utf8", windowsHide: true, maxBuffer: 1 << 27 }, (e, out) => ja(e ? null : String(out)))); // prettier-ignore
const ORT_GEDAECHTNIS = { koepfe: "anazh-ort-koepfe.json", worte: "anazh-ort-worte.json" };
function refOhneProzess(root, name) {
    const klon = require("./welt-boot.cjs").klonOrt(root);
    if (!klon) return null;
    try {
        const t = fs.readFileSync(path.join(klon, name), "utf8").trim();
        if (/^[0-9a-f]{40}$/.test(t)) return t;
    } catch {}
    try {
        const z = fs.readFileSync(path.join(klon, "packed-refs"), "utf8").split("\n").find((x) => x.trim().endsWith(` ${name}`));
        return z && /^[0-9a-f]{40} /.test(z) ? z.slice(0, 40) : null;
    } catch {
        return null;
    }
}
const ortGedaechtnis = (art) => path.join(require("os").tmpdir(), ORT_GEDAECHTNIS[art]);
const gedaechtnisLesen = (art) => { try { return JSON.parse(fs.readFileSync(ortGedaechtnis(art), "utf8")) || {}; } catch { return {}; } }; // prettier-ignore
// ein Gedächtnis, das nicht liegt, rechnet beim nächsten Mal neu (der Wert dieses Rufs ist richtig, er wird nur nicht gemerkt)
const gedaechtnisLegen = (art, g) => { try { const p = ortGedaechtnis(art); const n = `${p}.${process.pid}.${require("worker_threads").threadId}`; fs.writeFileSync(n, JSON.stringify(g)); fs.renameSync(n, p); } catch {} }; // prettier-ignore
const kopfBloecke = (text) => String(text || "").split("\x01").filter(Boolean).map((blk) => { const [h, t, b, rest] = blk.split("\x02"); return { h: h.trim(), ms: Number(t) * 1000, rumpf: b || "", dateien: (rest || "").split("\n").map((x) => x.trim()).filter(Boolean) }; }); // prettier-ignore
async function ortKoepfe(root, D, tage) {
    const spitze = refOhneProzess(root, "refs/remotes/origin/welt");
    const grenze = Date.now() - tage * 864e5;
    const G = gedaechtnisLesen("koepfe");
    const je = G.klon === require("./welt-boot.cjs").klonOrt(root) && G.je ? G.je : {};
    const log = (bereich, dd) => gitLos(root, ["log", bereich, "--no-merges", `--since=${tage} days ago`, "--format=%x01%H%x02%ct%x02%B%x02", "--name-only", "--", ...dd]); // prettier-ignore
    const neu = new Map(); // datei → koepfe
    const voll = D.filter((d) => !(spitze && je[d] && je[d].spitze && Array.isArray(je[d].koepfe)));
    const fort = new Map(); // alte Spitze → Dateien
    for (const d of D.filter((x) => !voll.includes(x))) {
        if (je[d].spitze === spitze) neu.set(d, je[d].koepfe);
        else fort.set(je[d].spitze, [...(fort.get(je[d].spitze) || []), d]);
    }
    const auf = (text, dd, alt = new Map()) => { for (const d of dd) neu.set(d, [...kopfBloecke(text).filter((k) => k.dateien.includes(d)), ...(alt.get(d) || [])]); }; // prettier-ignore
    const nochmal = [];
    await Promise.all([
        ...(voll.length ? [log(spitze || "origin/welt", voll).then((t) => auf(t, voll))] : []),
        ...[...fort].map(([alt, dd]) => log(`${alt}..${spitze}`, dd).then((t) => (t === null ? nochmal.push(...dd) : auf(t, dd, new Map(dd.map((d) => [d, je[d].koepfe])))))), // prettier-ignore
    ]);
    if (nochmal.length) auf(await log(spitze, nochmal), nochmal); // die alte Spitze kennt der Klon nicht mehr: das ganze Fenster
    if (spitze) {
        for (const [d, kk] of neu) je[d] = { spitze, seit: Date.now(), koepfe: kk.filter((k) => k.ms >= grenze) };
        gedaechtnisLegen("koepfe", { klon: require("./welt-boot.cjs").klonOrt(root), je });
    }
    const alle = new Map();
    for (const [d, kk] of neu) for (const k of kk) if (k.ms >= grenze) alle.set(k.h, { ...k, dateien: [...new Set([...((alle.get(k.h) || {}).dateien || []), d])] }); // prettier-ignore
    return [...alle.values()].sort((a, b) => b.ms - a.ms);
}
async function ortWorte(root) {
    const sha = refOhneProzess(root, "refs/remotes/origin/punkte-maschine");
    const G = sha ? gedaechtnisLesen("worte") : {};
    if (sha && G.sha === sha && G.W) return G.W;
    let W = null;
    try {
        W = JSON.parse((await gitLos(root, ["show", `${sha || "origin/punkte-maschine"}:plan/worte.json`])) || "null");
    } catch {}
    if (sha && W) gedaechtnisLegen("worte", { sha, W });
    return W;
}
async function ortWissen(root, dateien, worte = undefined, zeile = null) {
    const S = require("./schritt.cjs");
    const D = [...new Set(dateien || [])].filter(Boolean);
    // (werkzeug2, A1) die Sprosse der eigenen Zeile steht VOR dem Ort (Stufe 0) — auch an einem Ort unter scripts/ oder ohne Datei
    if (zeile) {
        const W = worte === undefined ? await ortWorte(root) : worte;
        const aus = await ortWissen(root, D, W);
        const z = S.sprosseDerZeile(zeile, (W && W.sprossen) || []);
        return z ? { ...aus, sprossen: [z, ...aus.sprossen.filter((x) => x.leiter !== z.leiter)] } : aus;
    }
    if (!D.length) return { dateien: [], koepfe: [], sprossen: [], lehren: [] };
    const [koepfe, W] = await Promise.all([ortKoepfe(root, D, S.ORT.tage), worte === undefined ? ortWorte(root) : worte]);
    const texte = new Map();
    for (const d of D.filter((x) => !S.ORT.nie.test(x)))
        try {
            texte.set(d, fs.readFileSync(path.join(root, d), "utf8"));
        } catch {}
    const rumpfe = koepfe.filter((k) => k.dateien.some((d) => !S.ORT.nie.test(d))).map((k) => k.rumpf);
    const sprossen = S.sprossenAmOrt({ dateien: D, texte, rumpfe, sprossen: (W && W.sprossen) || [] });
    const lehren = [];
    for (const k of koepfe) for (const m of k.rumpf.matchAll(/^LEHRE ([\w-]+):\s*(\S.*)$/gm)) lehren.push({ text: `LEHRE ${m[1]}: ${m[2].trim()}`, von: m[1], um: k.ms, kopf: k.h, datei: k.dateien[0] || D[0] }); // prettier-ignore
    return { dateien: D, koepfe, sprossen, lehren };
}

// DAS JOURNAL EINES MACHERS ALS ZEILEN (werk21): seine Stufen (haushalt.cjs `journalVon`) und seine Reflexion aus dem Commit-Rumpf seiner
// gelandeten Köpfe (`koepfe` mit `rumpf`, neueste zuerst; scripts/lib/mappe.cjs `rumpfFelder` — EIN Fach, mappe2) — der Leser ist der
// nächste Macher desselben Buchs und der Koordinator
function journalBlock(name, koepfe = []) {
    if (!name) return ["**Das Journal des Vorgängers:** kein Vorgänger in diesem Buch"];
    const H = require("./haushalt.cjs");
    const J = H.journalVon(name);
    const z = [`**Das Journal des Vorgängers** (${name}, je IPERKA-Stufe aus seinem Transkript):`];
    if (J.fehlt) z.push(`- ${J.fehlt}`);
    else for (const s of J.stufen) z.push(`- ${H.journalZeile(s)}`);
    const R = {};
    for (const k of koepfe || []) for (const [f, v] of Object.entries(require("./mappe.cjs").rumpfFelder(k.rumpf))) if (!R[f]) R[f] = v;
    for (const k of ["glied", "quelle", "griff"]) if (R[k]) z.push(`- ${k.toUpperCase()}: ${R[k]}`);
    return z;
}
const BRIEF = Object.freeze({ koepfe: 6, linieTage: 4, zweigH: 24, zweigeMax: 12, tuerMs: 2500, offenZeilen: 10, bereiche: 8 });
const NIE_BUCH = /^(package(-lock)?\.json|index\.html)$/; // jede Versions-Stufe trägt sie — kein Buch hält sie
const STAMM_ZWEIGE = /^(welt|main|koordination|punkte-maschine|integ-probe|HEAD|w28-.*)$/;
// die Taten im Ref-Log eines ZWEIGS: Commit und Amend, dazu das Ende eines Rebase (`lande` rebased und schiebt genau diesen Kopf) — der
// Ref-Log des Zweigs kennt die einzelnen Picks nicht (sie stehen nur im HEAD-Log des Baums, den der nächste Macher wiederverwendet)
const BUCH_TAT = /^(commit( \(amend\))?|rebase( -i)? \(finish\)|(rebase|pull --rebase) \((pick|continue|reword|squash|fixup)\)):/;
// der Teil einer Bruch-Zeile, der nur den Akt nennt, der gerade die Tür hielt, oder den Rufer des Nervs — keine Zuschreibung
const NUR_UMSTAND = /\[Akt \d+ · [^\]]*\]|gerufen von [\w-]+|Baum [0-9a-f]{6,}(\+WIP)?/g;

// DIE BAUM-ZEILE WIDERSPRICHT SICH NIE (werk 3; Fund der Radeon 7.12. an brief-takt, brief-fluss, brief-werk: „TRÄGT DIE ARBEIT von …
// nicht wechseln“ und in derselben Zeile „git switch -c … origin/welt“): ein Baum trägt Arbeit, wenn er Ungesichertes hält, Köpfe über
// der Linie oder offene Dateien im Wunden-Blatt — dann nennt die Zeile die Arbeit beim Namen und den Weg, der sie nicht verliert, und
// NIE den Wechsel; nur ein Baum ohne Arbeit bekommt ihn. Rein (der Selbsttest liest sie) → die Zeile
// DER GRIFF IN NATIVER FORM (platz1 9.12., Schlange A21): derselbe Griff kostete an der Radeon aus der Git-Bash 13,8 s, aus PowerShell
// 1,4 s (jede Bash startet 2–4 s, jedes Kind darin ≈ 2,5 s) — der Brief nennt jeden Griff so, wie das PowerShell-Werkzeug ihn ruft:
// der Name als `$env:`, kein `&&` (PowerShell 5.1 kennt es nicht), kein Präfix `NAME=wert befehl` (nur die Bash kennt ihn)
// DER WEG IST EINE FUNKTION DES HEIMS (platz6 9.12., Schlange A22b; Bazel-Commit 4cc7b77, 2017: 0 stille lokale Rückfälle): bis hier
// nannte der Brief eines Machers mit fernem Heim `schritt` und `lande` als node (je Lauf 7 + 1 Prozesse hier, die Wand verwies jeden an
// die Hand) — `fern` nennt jeden Griff so, wie er für diesen Baum geht: über die Hand, im Faden des Wächters, ohne Prozess
const griffNativ = (neu, rest, fern = false) => `$env:WERKBANK_AUTOR='${neu}'; ${fern ? "& scripts/hand.ps1" : "node scripts/werkbank.cjs"} ${rest}`;
// DEIN WEG (platz6, A21; Koordinator 10.12.: 14 Läufe, 0 Rufe `werkbank studio`, ≈ 15 % der Rufe suchen im Apparat): die fertigen Griffe
// einer Zeile von I bis A in EINEM Block — Studio, Referenz, Tür, Zeile und Baum stehen eingesetzt, nichts ist im Quelltext zu suchen
// (Hick 1952 / Hyman 1953: T = b·log2(n+1) — 89 gleichrangige Befehle 6,5 bit, ein fertiger Weg ≈ 0); eine reine Funktion
const deinWeg = ({ neu, zeile, studio, ohneStudio, ref, baum, fern, entwurf, ohneWelt }) => {
    const tuer = /(\d)$/.test(String(neu)) ? `447${/(\d)$/.exec(neu)[1]}` : "<frei>";
    const s = studio || "<name>";
    const st = (r) => `\`node scripts/werkbank.cjs studio ${s} ${r}\``;
    const g = (r) => `\`${griffNativ(neu, r, fern).replace(/^\$env:WERKBANK_AUTOR='[^']*'; /, "")}\``;
    return [
        `**DEIN WEG** (Zeile ${zeile || "<zeile>"}; jeder Griff fertig, vor jedem Ruf \`$env:WERKBANK_AUTOR='${neu}'\` — \`werkbank.cjs hilfe\` nennt die acht Griffe vorn, die Linsen darunter, nie Grep im Quelltext)`, // prettier-ignore
        // (platz5, A51) das Zielbild des freien Entwurfs steht vor I — Bild und Rezept lesen, das Pflichtenheft misst gegen beide
        ...(entwurf ? [`- ZIELBILD (der freie Entwurf „${entwurf.gegenstand}“, vor I lesen): \`${entwurf.bild}\` · Rezept \`${entwurf.rezept}\``] : []), // prettier-ignore
        // (A87) das Feld „ohne Welt“ der Zeile: Karte, Vorher, Paar und Motiv der Mappe lesen es, `tausch` und `blick` sagen es in der Antwort
        ...(ohneWelt ? [`- diese Zeile landet ohne Bild der Welt: ${ohneWelt}`] : []),
        `- I: ${g(`referenz suche "<wort>"`)}${ref ? ` → REF \`${ref}\`` : ""} · ${g('schritt I "<zeile>" --blatt "…"')}`,
        ohneStudio
            ? `- R (ohne Studio): Edit → der Selbsttest deines Buchs → der echte Griff; ${g('schritt R "<zeile>"')}`
            : `- R im Werktisch \`worlds/${s}\`: ${st("hilfe")} (was es kann, wo du baust, was fehlt) → EINMAL ${st(`reihe --tuer ${tuer}${ref ? ` --neben ${ref}` : " --neben <ordner>/<datei>"} --mass "@kasten"`)} (die Sicht der Referenz sucht sich) → nur speichern, ${st("sieh")}, lies \`artifacts/werkbank/studio-${tuer}.jpg\``,
        `- A: ${g(`tausch <dateien> --aus ${String(baum || "<baum>").replace(/\\/g, "/")}`)} → ${g("blick --serie")} → ${g(`lande -m "<Klasse · Zahl vorher → nachher> · SCHLANGE ${zeile || "<zeile>"} zu|stufe"`)} (das Wort setzt \`lande\` aus dem Urteil: zu nur bei GRÜN) · nicht besser: ${g("tausch <dateien> --zurueck")}`,
    ];
};
// DIE HAND (platz6 9.12., Schlange A22): ein Baum mit Heim an einem anderen Gerät ruft jeden Griff der Welt ohne Prozess an diesem Gerät
// (scripts/hand.ps1 → die Tür am Wächter → /befehl an den Wächter dort; je Griff 0 statt 1 node + 2 git, `akt` 2 130 → 983 ms) — rein
const handGriffZeile = (neu) => `**DIE HAND — dein Griff an die Welt** (deine Tür liegt an einem anderen Gerät): \`$env:WERKBANK_AUTOR='${neu}'; & scripts/hand.ps1 <griff …>\` für ${require("./raum-halter.cjs").HAND.griffe.join(" · ")} — der Griff rechnet am Gerät deiner Tür (Gast-Baum mit deinen Texten), an diesem Gerät startet kein Prozess; Abnahme-Zeilen und Blätter (Fahrt, Reise, Bild) kommen von selbst in dein Buch und deinen Blatt-Ort, \`lande\` und \`mappe\` sehen sie. Derselbe Griff über \`node scripts/werkbank.cjs\` verweigert in deinem Baum beim Namen (er startete hier node, ≈ 0,9 s, 80–170 MB). Auch ${require("./raum-halter.cjs").HAND.stand.map((g) => `\`${g}\``).join(" · ")} gehen über \`& scripts/hand.ps1\` — sie rechnen im Faden des Wächters an diesem Gerät, ohne Prozess (\`studio\` wählt sein Gerät selbst, A22c).`; // prettier-ignore
// (platz5, A134 Kopf 6) DER BRIEF STELLT DEN ZWEIG: vier Läufe (platz2/5/6/7, 13.–14.12.) brauchten vor dem ersten Edit je 2–4 Rufe für
// `git status`, `fetch`, `switch` aus dem Satz unten — ein Baum ohne Arbeit und ohne ungelandeten Zweig der Zeile wechselt im Brief selbst,
// sonst nennt die Baum-Zeile den Weg wie bisher (rein: die Entscheidung; der git-Ruf steht am Ort des Briefs)
function baumWechsel({ zweig, wip = 0, vorn = NaN, offen = 0, neu, zeile, eigenVorn = 0, verbunden = false }) {
    if (!neu || !zeile || neu === "koordinator" || !verbunden) return null;
    if (wip || !Number.isFinite(vorn) || vorn > 0 || offen || eigenVorn > 0) return null;
    const z = `${neu}-${zeile}`;
    return /^[\w.-]+$/.test(z) ? z : null;
}
function baumZeile({ baum, zweig, wip = 0, neuDat = 0, vorn = NaN, hinten = NaN, offen = 0, neu, fern = false, gestellt = null }, mutante = null) {
    const abstand = Number.isFinite(vorn) ? `${vorn} vor · ${hinten} hinter origin/welt` : "Abstand zu origin/welt unbekannt";
    const kopf = `**Dein Baum:** \`${baum}\` — Zweig ${zweig}, ${wip ? `${wip} Dateien ungesichert` : "ohne Ungesichertes"}${neuDat ? ` (${neuDat} ungeführt)` : ""}, ${abstand}`; // prettier-ignore
    const landen = `Landen (PowerShell-Werkzeug, nie über die Git-Bash): \`${griffNativ(neu, 'lande -m "<Klasse · Zahl vorher → nachher>"', fern)}\`.`;
    if (gestellt && mutante !== "gestellt-taub") return `${kopf} · der Brief stellte den Zweig ${gestellt} auf origin/welt (kein \`git status\`, kein \`fetch\`, kein \`switch\` von dir) — dein erster Ruf ist der erste Edit. ${landen}`; // prettier-ignore
    const arbeit = [wip ? `${wip} Dateien ungesichert` : "", vorn > 0 ? `${vorn} ${vorn === 1 ? "Kopf" : "Köpfe"} über der Linie, ungelandet` : "", !wip && !(vorn > 0) && offen ? `${offen} Dateien offen im Wunden-Blatt` : ""].filter(Boolean); // prettier-ignore
    const wechsel = `Zuerst \`git status\`, dann \`git fetch origin; git switch -c ${neu} origin/welt\`.`;
    if (arbeit.length && mutante !== "wechsel-immer") return `${kopf} · TRÄGT DIE ARBEIT von ${zweig} (${arbeit.join(", ")}) — kein Wechsel in diesem Baum: zuerst \`git status\`; entweder landet ${zweig} hier (Tausch und Bild, dann \`lande\`), oder du arbeitest in einem anderen Baum (\`brief … --baum <pfad>\`). ${landen}`; // prettier-ignore
    return `${kopf}${arbeit.length ? ` · TRÄGT DIE ARBEIT von ${zweig}` : ""}. ${wechsel} ${landen}`;
}
// DER BETRIEB (werk 3; bis hier nur in Briefen von Hand und im Gedächtnis zweier Geräte — Übergaben RADEON.md §5 Nr. 1 und OMEN.md
// Nr. 1–7, Zweig koordination, 7.12.): die EINE Quelle der Betriebs-Regeln, der Brief druckt sie jedem Macher
const BETRIEB = Object.freeze([
    // (platz8, A24a) knapp: jede Regel steht im Kontext jedes folgenden Rufs (9 Regeln 2 214 → ≈ 1 100 Zeichen, die Wände unten gelten unverändert)
    "Abnahme = der eigene heiße Tausch in die Welt deiner Tür und ein stehendes Bild danach, ERST dann `lande`; Linse, Reload, ein Lauf in Node sind nie die Abnahme.",
    "Ein riskanter Vorversuch läuft zuerst im Studio, nie an der geteilten Welt.",
    "Kein schreibendes eval, kein Neubau per eval; Akte ≤ 30 s, nie `timeout` um einen Werkbank-Ruf; Spieler und Reload nur der Koordinator (Käfig ≥ 75 % oder kaputte Welt).",
    "Führende Zahlen, die nicht schwanken, je Akt MB vor ↔ nach — wird die Welt schlechter, nimmst du zurück.",
    "Bilder vorher ↔ nachher an GLEICHER Pose, dazu eines aus der Sicht der Referenz.",
    "Engine-Gesetz: fern gilt f(saat, t) auf der GPU, nur die Blase um den Spieler greift ein; die CPU schreibt nur Änderungen.",
    "Nur Werkbank-Wege: kein eigenes Mess-Skript, kein `node -e`, kein curl an die Seite — was fehlt, wird ein Griff oder ein `fund`.",
    "Vor jedem Befund: wer hat zuletzt umgestellt, getauscht, geladen?",
    "Die Abgabe ist EINE Mappe (`lande` legt sie zum Kopf), der Bericht ihr Pfad und drei Sätze; im Commit-Rumpf EINMAL `LEHRE <macher>: …` · `GLIED <macher>: <Domäne>/<Glied>` · `Quelle: …` (Zahl, Jahr) · `GRIFF <macher>: …`.",
]);
// je git-Ruf seine Dauer (die langsamsten stehen in der letzten Zeile des Briefs — die Kosten beim Namen)
const RUFE = [];
const git = (cwd, ...a) => {
    const t = Date.now();
    return new Promise((ja) =>
        execFile("git", ["--no-optional-locks", "-C", cwd, ...a], { encoding: "utf8", maxBuffer: 1 << 27, windowsHide: true }, (e, out, err) => (RUFE.push({ was: a.slice(0, 2).join(" "), ms: Date.now() - t }), ja({ ok: !e, out: out || "", err: String(err || (e && e.message) || "").trim().split("\n")[0] }))) // prettier-ignore
    );
};

// die eigenen Taten eines Zweigs aus seinem Ref-Log (Datei, kein git): je Commit, Amend, Pick der neue Kopf mit Zeit
function reflogTaten(datei, tat = BUCH_TAT) {
    let t = "";
    try {
        t = fs.readFileSync(datei, "utf8");
    } catch {
        return [];
    }
    const out = [];
    for (const z of t.split("\n")) {
        const tab = z.indexOf("\t");
        if (tab < 0 || !tat.test(z.slice(tab + 1))) continue;
        const k = z.slice(0, tab).split(" ");
        out.push({ h: k[1], ms: Number(k[k.length - 2]) * 1000 });
    }
    return out;
}
// die Zeilen-Bereiche eines `diff -U0` je Datei (rein): die Zeilen im NEUEN Stand, eine reine Löschung an ihrer Stelle
function diffBereiche(diff) {
    const m = new Map();
    let d = null;
    let alt = null;
    for (const z of diff.split("\n")) {
        if (z.startsWith("--- ")) alt = z === "--- /dev/null" ? null : z.slice(6);
        else if (z.startsWith("+++ ")) {
            d = z === "+++ /dev/null" ? alt : z.slice(6);
            if (d && !m.has(d)) m.set(d, []);
        } else {
            const h = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/.exec(z);
            if (h && d) {
                const a = Number(h[1]);
                const n = h[2] === undefined ? 1 : Number(h[2]);
                m.get(d).push(n ? [a, a + n - 1] : [a, a]);
            }
        }
    }
    return m;
}
const bereichText = (b) => {
    const t = b.slice(0, BRIEF.bereiche).map(([a, e]) => (a === e ? `${a}` : `${a}-${e}`));
    return t.join(",") + (b.length > BRIEF.bereiche ? ` +${b.length - BRIEF.bereiche}` : "");
};
// die Vorlage des Blatt-Orts: `{tag}` steht für den Tag (TTMM); gelesen wird jeder Ordner, auf den sie passt
function blattOrdner(vorlage) {
    const v = vorlage.replace(/\\/g, "/");
    const i = v.indexOf("{tag}");
    if (i < 0) return [v];
    const eltern = v.slice(0, v.lastIndexOf("/", i));
    const glied = v.slice(eltern.length + 1).split("/")[0];
    const rest = v.slice(eltern.length + 1 + glied.length);
    const re = new RegExp("^" + glied.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace("\\{tag\\}", "\\d{4}").replace("{tag}", "\\d{4}") + "$"); // prettier-ignore
    let namen = [];
    try {
        namen = fs.readdirSync(eltern).filter((n) => re.test(n));
    } catch {}
    return namen.map((n) => eltern + "/" + n + rest);
}
const heuteTag = (d = new Date()) => String(d.getDate()).padStart(2, "0") + String(d.getMonth() + 1).padStart(2, "0");

// der gemeinsame Klon eines Baums ohne git: `.git` ist der Klon selbst oder eine Datei „gitdir: <klon>/worktrees/<id>“ mit `commondir`
function gemeinsamerKlon(root) {
    const g = path.join(root, ".git");
    if (fs.statSync(g).isDirectory()) return path.resolve(g);
    const dir = path.resolve(root, /^gitdir:\s*(.+)$/m.exec(fs.readFileSync(g, "utf8"))[1].trim());
    try {
        return path.resolve(dir, fs.readFileSync(path.join(dir, "commondir"), "utf8").trim());
    } catch {
        return dir;
    }
}
// der Abschnitt [werkbank] der Konfiguration des Klons (welt, broker, blaetter) ohne git
function werkKonfig(gemein) {
    const m = new Map();
    let t = "";
    try {
        t = fs.readFileSync(path.join(gemein, "config"), "utf8");
    } catch {}
    let drin = false;
    for (const z of t.split(/\r?\n/)) {
        if (/^\s*\[/.test(z)) drin = /^\s*\[werkbank\]\s*$/.test(z);
        else if (drin) {
            const k = /^\s*([\w-]+)\s*=\s*(.*?)\s*$/.exec(z);
            if (k) m.set(k[1].toLowerCase(), k[2].replace(/^"(.*)"$/, "$1"));
        }
    }
    return m;
}
// welcher Baum welchen Zweig trägt: `worktrees/<id>/HEAD` je Baum (der Hauptbaum aus `HEAD` des Klons); `gitdir` und das Dasein des
// Baums nur, wo HEAD einen Zweig nach `muster` trägt. (platz7, A21) Die Griffe laufen im Threadpool neben git — bis hier 534 Bäume × 3
// Griffe im Faden (10.12.: 347 ms), jetzt 534 Lesungen nebeneinander + 3 Griffe je Buch-Zweig
async function zweigBaeume(gemein, muster = null) {
    const m = new Map();
    const fsp = fs.promises;
    const lies = async (dir, gitdir) => {
        try {
            const r = /^ref: refs\/heads\/(.+)$/m.exec(await fsp.readFile(path.join(dir, "HEAD"), "utf8"));
            if (!r || (muster && !muster.test(r[1].trim()))) return;
            const pfad = gitdir === null ? path.dirname(gemein) : path.dirname((await fsp.readFile(path.join(dir, "gitdir"), "utf8")).trim());
            await fsp.access(pfad);
            m.set(r[1].trim(), path.resolve(pfad));
        } catch {}
    };
    let ids = [];
    try {
        ids = fs.readdirSync(path.join(gemein, "worktrees"));
    } catch {}
    await Promise.all([lies(gemein, null), ...ids.map((id) => lies(path.join(gemein, "worktrees", id), true))]);
    return m;
}
// die Zweige unter einem Ref-Log-Ordner mit ihrem Kopf (die letzte Zeile) und der Zeit ihrer letzten Regung: `muster` wählt nach Namen,
// `seit` nach Zeit (dann nur `stat`, gelesen wird nur, was sich regte). (platz7, A21) `lose` = der Ref-Ordner derselben Zweige: git bewegt
// jede Ref als lose Datei (Sperrdatei + Umbenennen), gepackt wird nur in `packed-refs` — ist `packed-refs` älter als `seit`, regte sich seither
// nur, was lose liegt; nur sein Log wird befragt (10.12.: 2 852 → 1 175 stat), alle Griffe im Threadpool neben git (Hostetler 2022, FSMonitor
// + untracked-cache: git status 17,6 s → 0,83 s, nur befragen, was sich regen konnte)
// (rein, O(1)) NERV zweigeWarten (nach platz8, A21 zweige-pool.patch): wartet der Faden länger als die Schwelle auf Bäume und Buch-Zweige,
// fragt er wieder mehr Dateien als sich regen konnten (10.12.: 0,2 s im Median unter Last, vorher 0,8 s) → Text | null
const ZWEIGE_WARTEN_S = 0.5;
const zweigeWartenNerv = (wartS, schwelle = ZWEIGE_WARTEN_S) => (Number.isFinite(wartS) && wartS > schwelle ? `NERV zweigeWarten: der Faden wartete ${wartS.toFixed(2)} s auf Bäume und Buch-Zweige (Schwelle ${schwelle} s, libuv 2024: 4 Fäden im Pool) — Täter scripts/lib/brief.cjs refLogs/zweigBaeume` : null); // prettier-ignore
async function refLogs(ordner, muster, seit = 0, lose = null) {
    const namen = [];
    const geh = (dir, pre, aus) => {
        let e = [];
        try {
            e = fs.readdirSync(dir, { withFileTypes: true });
        } catch {
            return;
        }
        for (const x of e) {
            const name = pre + x.name;
            if (x.isDirectory()) geh(path.join(dir, x.name), name + "/", aus);
            else if (!muster || muster.test(name)) aus.push(name);
        }
    };
    geh(ordner, "", namen);
    let wahl = namen;
    if (lose) {
        let packMs = 0;
        try {
            packMs = fs.statSync(lose.packed).mtimeMs;
        } catch {}
        if (packMs < seit) {
            const l = [];
            geh(lose.refs, "", l);
            const ls = new Set(l);
            wahl = namen.filter((n) => ls.has(n));
        }
    }
    const fsp = fs.promises;
    const out = await Promise.all(
        wahl.map(async (name) => {
            const p = path.join(ordner, name);
            try {
                const ms = (await fsp.stat(p)).mtimeMs;
                if (ms < seit) return null;
                const z = (await fsp.readFile(p, "utf8")).trimEnd().split("\n").pop() || "";
                const h = z.split(" ")[1];
                return h && !/^0+$/.test(h) ? { name, h, ms } : null;
            } catch {
                return null;
            }
        }),
    );
    return out.filter(Boolean);
}

// ═══ DIE HEIM-TÜR (tuer1 8.12.; Schöpfer: „verteilt die queue über die beiden geräte falls mehrere macher die gesamtwelt nutzen“) ═══
// Die Welt-Geräte mit ihrer Tür (der Wächter dort ruft seine eigene, der Port steht hier nur zum Nennen) — die EINE Tafel der Wahl; die
// Muster des Orts (`tuerVomOrt`) und die andere Tür eines stummen Heims (`tuerDaneben`) leiten sich aus ihr ab. (platz1, A135; 14.12.:
// alle vier Plätze tauschten an :4851, die GTX-Tür :4490 folgte der Linie leer) die GTX wählt wie die OMEN nach Last und Deckel (1, haushalt.cjs
// DECKEL); schweigt ihr Wächter, ist ihr Gedächtnis alt und ihre Last ∞ — sie wählt nicht. `lebtS`: ein Buchstabe außer A, jünger als eine Stunde, ist ein
// lebender Macher; `briefMs`: ein Brief der letzten 30 min zählt an seiner Heim-Tür, ehe sie ihn sieht. Band: Unreal Horde / Incredibuild
// (Arbeit an den Agenten mit der kürzesten Schlange); gemessen 8.12. 12:47: 4 Macher in EINER Schlange an 4496, „/mappe wartet auf Akt
// 2553 seit 36 s“, die OMEN-Welt 4851 leer
// `meister` (platz6 10.12., Schlange A21; Fund des Koordinators: ankunft2 und platz5 tauschten an :4496, die Wahl nannte „Radeon :4496 2 ↔
// OMEN :4851 2“): die Tür der Meister-Welt ist NIE ein Heim — sie wird gefragt und genannt, nie gewählt; schweigt die OMEN, wählt keine
// Tür, beim Namen, ohne Rückfall. Band: Kubernetes 2018 (Taints and Tolerations: der Steuer-Knoten trägt NoSchedule, 0 Arbeit dort);
// Zaharia et al. 2010 (Delay Scheduling: 99 % der Aufgaben am Knoten ihrer Daten, der Master nimmt keine)
const HEIM = Object.freeze({ geraete: Object.freeze({ Radeon: 4496, OMEN: 4851, GTX: 4490 }), meister: "Radeon", aktMs: 20000, lebtS: 3600, briefMs: 30 * 60e3, p95Max: 100 });
// DAS GEDÄCHTNIS DER FREMDEN TÜR (Satz 8, A21) — Band: Kubernetes Informer/List-Watch (2016): jeder Leser liest den lokalen Cache, 0 Rufe
// an den Server je Frage; Lamport 1978: ein fremder Stand ist nur mit seiner Zeit wahr. Der Wächter eines Geräts legt das `/akt` seiner
// Tür klein mit `um` in seinen werk-stand (`abgleich` ≤ 60 s, ≈ 2 s nach jeder Regung), der Wächter hier hält es im Wunden-Blatt, der
// Brief liest es und altert `seitSchritt` um (jetzt − um); älter als `altMs` (3 Abgleiche) schweigt die Tür beim Namen (der NERV)
const TUER_GED = Object.freeze({ schritte: 48, reihe: 32, fremd: 64, text: 160, altMs: 3 * 60e3, blatt: "anazh-werk-wunden.json" });
// (rein) das `/akt` einer Tür → ihr Gedächtnis { um, schritte, reihe, halter, leistung, haushalt, fremd } (nur Felder, die der Brief liest)
function tuerGedaechtnis(t, um) {
    if (!t || typeof t !== "object" || !Number.isFinite(um)) return null;
    const G = TUER_GED, txt = (v) => (typeof v === "string" ? v.slice(0, G.text) : v); // prettier-ignore
    const flach = (o) => (o && typeof o === "object" ? Object.fromEntries(Object.entries(o).filter(([, v]) => v == null || typeof v !== "object").slice(0, 24).map(([k, v]) => [k, txt(v)])) : null); // prettier-ignore
    const geraete = t.haushalt && t.haushalt.geraete && typeof t.haushalt.geraete === "object" ? Object.fromEntries(Object.entries(t.haushalt.geraete).slice(0, 8).map(([h, g]) => [h, { deckel: g && Number.isInteger(g.deckel) ? g.deckel : null }])) : null; // prettier-ignore
    return {
        um,
        schritte: Object.fromEntries(Object.entries(t.schritte && typeof t.schritte === "object" ? t.schritte : {}).slice(0, G.schritte).map(([a, s]) => [a, flach(s)])), // prettier-ignore
        reihe: (Array.isArray(t.reihe) ? t.reihe : []).slice(0, G.reihe).map(flach),
        halter: flach(t.halter),
        leistung: t.leistung && Number.isFinite(t.leistung.p95) ? { p95: t.leistung.p95 } : null,
        haushalt: geraete ? { ich: txt(t.haushalt.ich || null), geraete } : null,
        fremd: (Array.isArray(t.fremd) ? t.fremd : []).slice(0, G.fremd).filter((h) => h && typeof h === "object").map((h) => ({ autor: txt(h.autor), datei: txt(h.datei), baum: txt(h.baum) })), // prettier-ignore
        // (A25) die Bäume der lebenden Studio-Halter des Geräts (der Wächter zählt seine Studio-Türen) | null = ein Wächter ohne Zählung
        studios: Array.isArray(t.studios) ? t.studios.slice(0, 20).map((s) => txt(String(s))) : null,
        // (A138 platz6) der Weltkopf und das Leben der Tür: die Wahl nimmt nur eine Tür, die der Linie folgt (`tuerFolgtNicht`)
        welt: typeof t.welt === "string" ? t.welt.slice(0, 40) : null,
        lebt: typeof t.lebt === "boolean" ? t.lebt : null,
        // (A134) der Halt der Folge mit Datei (der Wächter, /weltkopf) — die ferne Tür, die hält, folgt nicht
        folgeHaelt: flach(t.folgeHaelt),
        // (A134 platz5) liest die Folge der Tür (die Lesung der Linie, werkbank-starte.cjs `tuerCode`)? false = sie liest, true = sie steht
        folgeStill: t.tuer && t.tuer.linie && t.tuer.linie.lesung && typeof t.tuer.linie.lesung.still === "boolean" ? t.tuer.linie.lesung.still : null, // prettier-ignore
    };
}
// DIE TÜR, DIE DER LINIE FOLGT (platz6 A138, 14.12.; Koordinator 14.12.: Studio-Zug und Probe gingen an die GTX :4490, 46 Köpfe hinter
// welt, lebt false, „folgt nie“ — der Gast-Baum dort fiel mit „could not fetch … from promisor“) — (rein) das `akt` einer Tür (live oder
// ihr Gedächtnis), `wo`, die Linie des Rufers für ihren Weltkopf { linie, zeiten } (welt-boot.cjs linieDesRufers) → null (sie folgt) |
// der Grund in einer Zeile. Eine Tür, die ihren Kopf nicht nennt, beweist das Folgen nicht. Band: Kubernetes 2024 (Node-Lifecycle: ein
// Knoten ohne Ready bekommt den Taint NoSchedule, 0 neue Pods; node-monitor-grace-period 40 s) — die Schwelle trägt `linieVoraus` (≥ 60 s)
function tuerFolgtNicht(akt, wo, linie = null) {
    if (!akt) return null; // eine schweigende Tür zählt schon als Last ∞
    // (platz7, A134; OMEN 14.12. 16:53: die Folge hielt am WIP von phyto-wald.js, `akt` sagte „folgt ja“) eine Folge, die hält, folgt nicht —
    // der Satz nennt die Datei und den Griff, der sie löst
    const H = akt.folgeHaelt;
    if (H && (H.datei || H.grund)) return `${wo} folgt der Linie nicht: ihre Folge hält${H.datei ? ` an ${H.datei}` : ""}${Number.isFinite(H.seit) ? ` seit ${new Date(H.seit).toTimeString().slice(0, 5)}` : ""} (${String(H.grund || "").split(" — ")[0].slice(0, 160)})${H.datei ? ` — \`tausch ${String(H.datei).split(", ")[0]} --zurueck\` stellt sie im Baum der Tür auf HEAD` : ""}`; // prettier-ignore
    if (akt.lebt === false) return `${wo} folgt der Linie nicht: ihre Welt lebt nicht${akt.welt ? ` (Kopf ${String(akt.welt).slice(0, 10)})` : ""}`; // prettier-ignore
    if (typeof akt.welt !== "string") return `${wo} folgt der Linie nicht beweisbar: ihr Stand nennt keinen Weltkopf (ihr Wächter trägt Code vor A138)`; // prettier-ignore
    if (!linie || !Array.isArray(linie.zeiten)) return null;
    const V = require("./welt-boot.cjs").linieVoraus({ welt: akt.welt, linie: linie.linie, zeiten: linie.zeiten, wo, jetzt: Number.isFinite(akt.um) ? akt.um : Date.now() }); // prettier-ignore
    return V.spaet ? `${wo} folgt der Linie nicht: Kopf ${akt.welt.slice(0, 10)}, ${V.hinter} Köpfe hinter ${String(linie.linie).slice(0, 10)}, der älteste seit ${Math.round(V.alterS / 60)} min (Schwelle ${V.schwelleS} s)` : null; // prettier-ignore
}
// die Linie des Rufers für das `akt` einer Tür (EIN git-Ruf je Weltkopf, welt-boot.cjs) → der Grund | null
const tuerFolgtLinie = (k) => (k && k.akt ? tuerFolgtNicht(k.akt, `${k.geraet} :${k.port}`, typeof k.akt.welt === "string" ? require("./welt-boot.cjs").linieDesRufers(k.akt.welt) : null) : null); // prettier-ignore
// (rein) das Gedächtnis zur Stunde `jetzt` → das `akt` des Briefs (seitSchritt gealtert) | { fehler } — der NERV: fehlt es oder ist es
// älter als `altMs`, nennt der Fehler Gerät, Alter und Schwelle (die Wahl zählt die Tür dann wie eine schweigende: Last ∞)
function tuerAusGedaechtnis(g, jetzt, geraet = "?") {
    if (!g || !Number.isFinite(g.um)) return { fehler: `kein Gedächtnis der Tür ${geraet} im Wunden-Blatt (ihr Wächter trägt kein akt im werk-stand)` }; // prettier-ignore
    const alt = jetzt - g.um;
    if (alt > TUER_GED.altMs) return { fehler: `Gedächtnis der Tür ${geraet} ist ${Math.round(alt / 1000)} s alt (Schwelle ${TUER_GED.altMs / 1000} s: 3 Abgleiche ihres Wächters)` }; // prettier-ignore
    const dt = Math.max(0, alt / 1000);
    const schritte = Object.fromEntries(Object.entries(g.schritte || {}).map(([a, s]) => [a, s && Number.isFinite(s.seitSchritt) ? { ...s, seitSchritt: s.seitSchritt + dt } : s])); // prettier-ignore
    return { akt: { ...g, schritte, alterS: Math.round(dt) } };
}
// das Wunden-Blatt dieses Geräts → { <rechner>: { akt, … } } (die Gedächtnisse der fremden Türen) | {} ohne Blatt
const fremdGedaechtnis = () => { try { return JSON.parse(fs.readFileSync(path.join(require("os").tmpdir(), TUER_GED.blatt), "utf8")).fremd || {}; } catch { return {}; } }; // prettier-ignore
// DIE ANDERE TÜR EINES STUMMEN HEIMS (platz1, A135; Koordinator 14.12.: „die GTX war heute Nacht fünfmal offline“) — (rein) das Gerät,
// das schwieg (Anzeige- oder Rechnername), das Wunden-Gedächtnis `fremd`, die Stunde → der Satz mit der ersten Tür der Tafel außer Meister
// und Stummem, deren Wächter jünger als `altMs` sprach, sonst „keine“ mit dem Grund je Tür. Der Griff an das stumme Heim nennt ihn
// (wort.cjs `fern`), der Platz zieht um mit `--geraet <Name>` oder einem neuen Brief. Band: Gray & Cheriton 1989 (Leases: ein Halter, der
// schweigt, verliert sein Recht binnen der Frist — hier 3 Abgleiche, 180 s)
// (A138) `folgt(k)` → Grund | null: eine Tür hinter der Linie ist keine andere Tür (`tuerFolgtLinie`)
function tuerDaneben(stumm, fremd, jetzt, folgt = () => null) {
    const WL = require("./wort.cjs");
    const s = String(WL.GERAETE[stumm] || stumm || "").toLowerCase();
    const zu = Object.entries(HEIM.geraete).filter(([g]) => g.toLowerCase() !== s && g.toLowerCase() !== String(HEIM.meister).toLowerCase());
    const je = zu.map(([g, p]) => ({ g, p, m: tuerAusGedaechtnis(((fremd || {})[Object.keys(WL.GERAETE).find((h) => WL.GERAETE[h] === g)] || {}).akt, jetzt, g) })); // prettier-ignore
    for (const t of je) if (t.m.akt && (t.nicht = folgt({ akt: t.m.akt, geraet: t.g, port: t.p }))) t.m = { fehler: t.nicht };
    const lebt = je.find((t) => t.m.akt);
    if (lebt) return { geraet: lebt.g, port: lebt.p, text: `die andere Tür: ${lebt.g} :${lebt.p} (ihr Wächter sprach vor ${lebt.m.akt.alterS} s) — \`--geraet ${lebt.g}\` am Griff oder ein neuer Brief` }; // prettier-ignore
    return { geraet: null, port: null, text: `keine andere Tür lebt (${je.map((t) => t.m.fehler).join(" · ") || "die Tafel trägt keine"})` };
}
// (A138) DIE HAND AN EINER HEIM-TÜR HINTER DER LINIE: das Gedächtnis der Heim-Tür `geraet` (Anzeige- oder Rechnername) → null (sie folgt
// oder schweigt — das Schweigen nennt A135) | { grund, geraet (die folgende Tür daneben | null) }; der Wächter leitet den Griff dorthin um
function heimFolgtHand(geraet, jetzt = Date.now(), fremd = fremdGedaechtnis(), folgt = tuerFolgtLinie) {
    const WL = require("./wort.cjs");
    const name = WL.GERAETE[geraet] || geraet;
    const host = Object.keys(WL.GERAETE).find((h) => WL.GERAETE[h] === name);
    const m = host ? tuerAusGedaechtnis(((fremd || {})[host] || {}).akt, jetzt, name) : {};
    const grund = m.akt ? folgt({ akt: m.akt, geraet: name, port: HEIM.geraete[name] }) : null;
    if (!grund) return null;
    // (A134 platz5; Koordinator 14.12. 21:28: nach jeder Landung wies die Hand drei Griffe ab, „OMEN :4851 folgt der Linie nicht … seit 4 min“,
    // während die Folge hinter eben diesen Griffen in der Reihe stand) eine Tür, die nur SPÄT ist — sie lebt, hält nicht, nennt ihren Kopf —
    // und deren Folge liest (die Lesung geht, oder ihr Akt steht in Reihe oder Glied), holt die Linie gleich ein: der Griff WARTET dort,
    // hinter der Folge, die vor jedem Griff fährt (tuer-wege.cjs GLIED_IMMER) — nie umgeleitet, nie abgewiesen
    if (heimWartet(m.akt)) return { grund, wartet: true, geraet: null };
    return { grund, geraet: tuerDaneben(name, fremd, jetzt, folgt).geraet };
}
// (rein) das Gedächtnis einer Tür hinter der Linie → true, wenn sie nur spät ist und ihre Folge liest
function heimWartet(akt) {
    if (!akt || akt.lebt === false || typeof akt.welt !== "string" || (akt.folgeHaelt && (akt.folgeHaelt.datei || akt.folgeHaelt.grund))) return false; // prettier-ignore
    const folgeImGlied = [akt.halter, ...(Array.isArray(akt.reihe) ? akt.reihe : [])].some((a) => a && a.autor === "folge");
    return akt.folgeStill === false || folgeImGlied;
}
// der Selbsttest des Nervs: frisch → akt mit gealtertem seitSchritt · alt → feuert · fehlt → feuert
function tuerGedaechtnisSelbsttest() {
    const g = tuerGedaechtnis({ schritte: { a: { buchstabe: "R", seitSchritt: 10, blatt: { x: 1 } } }, fremd: [{ autor: "a", datei: "d", baum: "b", text: "x" }], leistung: { p95: 20 } }, 1000); // prettier-ignore
    const frisch = tuerAusGedaechtnis(g, 6000, "T"), alt = tuerAusGedaechtnis(g, 1000 + TUER_GED.altMs + 1, "T"), leer = tuerAusGedaechtnis(null, 0, "T"); // prettier-ignore
    const ok = frisch.akt && frisch.akt.schritte.a.seitSchritt === 15 && !("blatt" in frisch.akt.schritte.a) && !("text" in frisch.akt.fremd[0]) && /alt/.test(alt.fehler || "") && /kein Gedächtnis/.test(leer.fehler || ""); // prettier-ignore
    if (!ok) throw new Error("tuerGedaechtnisSelbsttest: der Nerv der fremden Tür schweigt oder lügt");
    // (A134) die ferne Tür, deren Folge am WIP hält, folgt nicht — der Satz nennt die Datei; ohne Halt bleibt er still
    const h = tuerGedaechtnis({ welt: "0a83d49f91", lebt: true, folgeHaelt: { datei: "worlds/phyto/phyto-wald.js", grund: "Konflikt des WIP mit origin/welt an worlds/phyto/phyto-wald.js — nichts angefasst", seit: 1000 } }, 1000); // prettier-ignore
    const satz = tuerFolgtNicht(tuerAusGedaechtnis(h, 2000, "OMEN").akt, "OMEN :4851");
    if (!/^OMEN :4851 folgt der Linie nicht: ihre Folge hält an worlds\/phyto\/phyto-wald\.js .*tausch worlds\/phyto\/phyto-wald\.js --zurueck/.test(satz || "") || tuerFolgtNicht({ ...h, folgeHaelt: null }, "OMEN :4851") !== null) throw new Error(`tuerGedaechtnisSelbsttest: der Halt der Folge heißt „folgt“ (${satz})`); // prettier-ignore
    // (A134 platz5) die späte Tür, deren Folge liest, lässt den Griff warten · steht die Folge, hält sie oder lebt die Welt nicht → umleiten/abweisen
    const spaet = (x) => tuerGedaechtnis({ welt: "1b5e28d13a", lebt: true, reihe: [], ...x }, 1000);
    const liest = spaet({ tuer: { linie: { lesung: { still: false } } } }), imGlied = spaet({ halter: { autor: "folge", was: "eval" } });
    const steht = spaet({ tuer: { linie: { lesung: { still: true } } } }), haelt = { ...liest, folgeHaelt: h.folgeHaelt }, tot = { ...liest, lebt: false }; // prettier-ignore
    if (liest.folgeStill !== false || !heimWartet(liest) || !heimWartet(imGlied) || heimWartet(steht) || heimWartet(haelt) || heimWartet(tot)) throw new Error("tuerGedaechtnisSelbsttest: der Griff hinter einer lesenden Folge wird abgewiesen, oder eine stehende Folge lässt warten"); // prettier-ignore
    return true;
}
// (rein) der Deckel eines Geräts aus dem Haushalt, den seine Tür (oder die Tür dieses Geräts) nennt — `haushalt.geraete[<rechner>].deckel`,
// der Rechner ist `host`, für dieses Gerät `haushalt.ich` → Zahl | null (kein Haushalt: kein Deckel, die Zeile der Last nennt „Deckel ?“)
function heimDeckel(k, kand = []) {
    for (const a of [k.akt, ...kand.map((x) => x && x.akt)]) {
        const H = a && a.haushalt;
        const g = H && H.geraete && H.geraete[k.host || (a === k.akt ? H.ich : null) || ""];
        if (g && Number.isInteger(g.deckel)) return g.deckel;
    }
    return null;
}
// (rein) `kand` [{ geraet, host, port, akt | fehler }] · `briefe` (anazh-werk-briefe.json) · `neu` der Macher → { wahl, lasten, schloss }
// je Tür: die lebenden Macher (Schritte der Tür, ohne die, deren Heim anderswo liegt, plus die jungen Briefe mit Heim hier) und die Reihe
// (wartende Akte + Halter); die Wahl ist die kleinste Last, bei Gleichstand dieses Gerät (das erste). `schloss`: ein anderer lebender
// Macher, dessen Schritte aus DEMSELBEN Baum kommen (`baum` der Name, wie ihn `x-baum` trägt)
// ═══ DER PLATZ LEBT NUR MIT SEINEM MACHER ═══ das Urteil tot/lebt steht in scripts/lib/platz-leben.cjs (platz7 A21: der Kopf jeder Antwort
// fragt es ohne dieses Buch); hier reicht es weiter, mit den Briefen JETZT (`briefeJetzt`) und den Zeilen eines Briefs (`zeileVon`)
const { PLATZ, transkriptEndet, platzLebt, platzVon, platzeVorab, platzTot, briefeJetzt, zeileVon } = require("./platz-leben.cjs");
// (liest) die Plätze des Geräts in der Form, die `heimWahl` liest ({ macher: { um, heim } }): `um` ist das jüngere aus Brief und letzter
// Zeile des Agenten — ein Platz, dessen Agent arbeitet, ist jung; der tote fällt an `tot`
const plaetzeBriefe = (jetzt, P = require("./welt-boot.cjs").plaetzeLesen()) => (platzeVorab(P.map((h) => h.macher), jetzt), Object.fromEntries(P.map((h) => [h.macher, { um: Math.max(h.um || 0, (platzVon(h.macher, jetzt) || {}).ms || 0), heim: { geraet: h.geraet, port: h.port } }]))); // prettier-ignore
// ═══ DIE TÜR IST EINE FUNKTION DES ORTS (brief1 8.12.; Koordinator 23:1x, Nachtrag zu bf613b43b3: leistung2/3 — Markt Daetert an 4496 —
// bekamen die OMEN, baum2 — Eiche am OMEN-Markt — die Radeon; Schritte an der einen Tür, Tausch und Bild an der anderen, die Mappe an
// keinem Gerät ganz, die Kachel wanderte) ═══ Die Fächer des Briefs nennen die Tür der Arbeit: zuerst ein Gerät MIT seiner Tür („Abnahme
// an EINEM Ort der Welt: Radeon :4496“, „OMEN-Welt 4851“), dann eine Tür allein („Bildzeit 4496“), dann der Baum, der einen heißen Tausch
// an einer Tür trägt (`/akt` → `fremd`), zuletzt der bloße Name des Geräts — je Stufe die Mehrheit, ein Gleichstand fällt zur nächsten.
// Die Last entscheidet nur, wo keine Stufe eine Tür nennt (der bloße Name ist die schwächste: „schnee7 hält an der OMEN …“ nennt einen
// Nachbarn, nie den Ort). Band: Zaharia et al. 2010 (EuroSys, „Delay Scheduling“): die Arbeit läuft am Knoten ihrer Daten — Lokalität
// ≈ 100 %, Durchsatz bis 2× —, die Last wählt nur ohne Lokalität; Kubernetes Pod-Affinität (2016) desgleichen
// (rein) `fuenf` { ort, werktisch, … } | null · `kand` die Türen [{ geraet, port, akt }] · `baum` der Name des Baums → { geraet, grund } | null
// die Muster aus der EINEN Tafel `HEIM.geraete` (A135: bis hier standen Radeon|OMEN und 4496|4851 hier ein zweites Mal)
const TUER_G = Object.keys(HEIM.geraete).join("|"), TUER_P = Object.values(HEIM.geraete).join("|"); // prettier-ignore
const TUER_PAAR = new RegExp(`\\b(${TUER_G})\\b[\\s\\w-]{0,8}?:?\\s?(${TUER_P})(?!\\d)`, "gi");
const TUER_NUR = new RegExp(`(?<![\\d.,])(${TUER_P})(?![\\d.,]\\d)`, "g");
const TUER_NAME = new RegExp(`\\b(${TUER_G})\\b`, "gi");
function tuerVomOrt(fuenf, kand = [], baum = null) {
    const kanon = (g) => Object.keys(HEIM.geraete).find((k) => k.toLowerCase() === String(g).toLowerCase()) || null;
    const vonPort = (p) => Object.keys(HEIM.geraete).find((k) => HEIM.geraete[k] === Number(p)) || null;
    const text = ["ort", "werktisch"].map((k) => String((fuenf && fuenf[k]) || "")).join("\n");
    const mehrheit = (namen, wie) => {
        const n = new Map();
        for (const g of namen.filter(Boolean)) n.set(g, (n.get(g) || 0) + 1);
        const z = [...n].sort((a, b) => b[1] - a[1]);
        return z.length && (z.length === 1 || z[0][1] > z[1][1]) ? { geraet: z[0][0], grund: `${wie} nennt ${z[0][0]} ${z[0][1]}×${z.length > 1 ? ` (${z.slice(1).map(([g, k]) => `${g} ${k}×`).join(", ")})` : ""}` } : null; // prettier-ignore
    };
    const paare = [...text.matchAll(TUER_PAAR)].map((m) => (kanon(m[1]) === vonPort(m[2]) ? kanon(m[1]) : null));
    const ohnePaar = text.replace(TUER_PAAR, " ");
    // (platz6, A22 Lauf 3) der lebende Blob des Baums zuerst: er ist die einzige Lokalität mit Daten (`blob`), der Text nennt nur eine Gewohnheit
    const stufen = [
        () => ((r) => r && { ...r, blob: true })(mehrheit(kand.filter((k) => k.akt && baum && (k.akt.fremd || []).some((h) => h && h.baum === baum)).map((k) => kanon(k.geraet)), `der heiße Tausch des Baums ${baum}`)), // prettier-ignore
        () => mehrheit(paare, "der Ort (Gerät mit Tür)"),
        () => mehrheit([...ohnePaar.matchAll(TUER_NUR)].map((m) => vonPort(m[1])), "der Ort (Tür)"),
        () => mehrheit([...ohnePaar.matchAll(TUER_NAME)].map((m) => kanon(m[1])), "der Ort (Name)"),
    ];
    for (const s of stufen) {
        const r = s();
        if (r) return r;
    }
    return null;
}
function heimWahl(kand, briefe, neu, baum, jetzt, tot = () => false, ortTuer = null, meister = HEIM.meister, folgt = () => null) {
    const istMacher = (a) => /\d$/.test(a) && a !== neu && !tot(a);
    const heimVon = (a) => briefe && briefe[a] && briefe[a].heim && typeof briefe[a].heim.geraet === "string" ? briefe[a].heim.geraet : null; // prettier-ignore
    const lasten = kand.map((k, i) => {
        if (!k.akt) return { ...k, last: Infinity };
        const lebt = Object.entries(k.akt.schritte || {}).filter(([a, s]) => istMacher(a) && s && s.buchstabe !== "A" && !(s.seitSchritt > HEIM.lebtS)); // prettier-ignore
        const m = new Set(lebt.filter(([a]) => (heimVon(a) || (i === 0 ? k.geraet : null)) === k.geraet || (i > 0 && !heimVon(a))).map(([a]) => a)); // prettier-ignore
        for (const [a, v] of Object.entries(briefe || {})) if (istMacher(a) && heimVon(a) === k.geraet && jetzt - ((v && v.um) || 0) < HEIM.briefMs) m.add(a);
        const reihe = (Array.isArray(k.akt.reihe) ? k.akt.reihe.length : 0) + (k.akt.halter ? 1 : 0);
        const deckel = heimDeckel(k, kand);
        const p95 = k.akt.leistung && Number.isFinite(k.akt.leistung.p95) ? k.akt.leistung.p95 : null;
        // VOLL: ein weiterer Macher ginge über den Deckel des Geräts, oder seine Welt zeichnet über HEIM.p95Max
        const voll = (deckel != null && m.size >= deckel) || (p95 != null && p95 > HEIM.p95Max);
        return { ...k, macher: [...m].sort(), reihe, last: m.size + reihe, deckel, p95, voll, folgtNicht: folgt(k) || null };
    });
    // DER DECKEL UND DIE BILDZEIT DES GERÄTS (platz6 9.12., Schlange A22a; Koordinator 21:0x, Meister-Ansicht 21:00: alle vier frischen
    // Plätze des Abends — platz7, platz8, ankunft2, platz5 — bekamen Heim OMEN, dort 5 Macher bei Deckel 3 und p95 425–1554 ms, die Radeon
    // 2 von 4 bei p95 76 ms; drei Macher „warten: welt lädt“): die Last zählte Köpfe, nie das, was das Gerät trägt. Ein Gerät, das voll ist
    // (Deckel aus dem Haushalt, `/akt` → haushalt.geraete[<gerät>].deckel; die Bildzeit `/akt` → leistung.p95 über HEIM.p95Max), wählt nur,
    // wenn alle voll sind; der Gleichstand fällt an die kürzere Bildzeit. Band: Nielsen 1993 (Usability Engineering, Kap. 5): 0,1 s ist die
    // Grenze, unter der eine Antwort sofort wirkt — eine Welt über ihr trägt keinen weiteren Macher; Kanban (Anderson 2010): das WIP-Limit
    // gilt vor der Zuteilung, nie danach
    // sind alle voll, wählt zuerst ein Gerät, dessen Welt noch in der Bildzeit zeichnet (über dem Deckel wartet ein Macher, über der
    // Bildzeit warten alle — die vier Plätze des Abends fielen an die OMEN bei p95 425–1554 ms, die Radeon zeichnete 76 ms)
    // (A39) die Meister-Tür wählt wie jede nach Last, Deckel und Bildzeit: ihr Heim trägt Stand und Studio, getauscht wird an ihrer Tausch-Tür (wort.cjs heimTausch)
    // (A138) eine Tür, die der Linie nicht folgt, wählt nie — auch nicht nach Ort oder Blob; folgt keine, wählt keine, beim Namen
    const alle = lasten.filter((k) => Number.isFinite(k.last) && !k.folgtNicht);
    const bildOk = alle.filter((k) => !(k.p95 != null && k.p95 > HEIM.p95Max));
    const offen = alle.some((k) => !k.voll) ? alle.filter((k) => !k.voll) : bildOk.length ? bildOk : alle;
    // DIE LAST VOR DEM TEXT DES ORTS (platz6 9.12., Schlange A22 Lauf 3; gemessen an den Heim-Dateien der Radeon 9.12.: 4 von 11 Plätzen
    // wählte der Text des Orts gegen die Last — karte4 und platz8 „Radeon :4496“ bei Last 3 ↔ 2, platz1 und platz6 „OMEN“ bei 4 ↔ 5 und
    // 2 ↔ 4; beide Welten tragen dieselbe Linie und Saat, `reise` bringt den Spieler an jeden Ort). Der lebende Blob des Baums an einer Tür
    // wählt immer (Daten-Lokalität, `ortTuer.blob`); der Text des Orts nur im Gleichstand; im Gleichstand ohne Ort das Gerät OHNE die
    // Agenten (`host`, Schöpfer 9.12.: „Die macher die über die omen laufen dürfen hier kaum last erzeugen“). Band: Zaharia et al. 2010
    // (EuroSys, Delay Scheduling): Lokalität nur, solange sie kein Warten kostet — eine Lokalität ohne Daten kostet Warten und bringt nichts
    const min = offen.length ? Math.min(...offen.map((k) => k.last)) : Infinity;
    const amOrt = ortTuer ? offen.find((k) => String(k.geraet).toLowerCase() === String(ortTuer.geraet).toLowerCase() && (ortTuer.blob || k.last <= min)) : null; // prettier-ignore
    const wahl = amOrt || offen.filter((k) => k.last === min).sort((a, b) => (a.p95 != null && b.p95 != null ? a.p95 - b.p95 : 0) || (a.host ? 0 : 1) - (b.host ? 0 : 1))[0] || null; // prettier-ignore
    const hier = kand[0] && kand[0].akt ? kand[0].akt : null;
    const schloss = hier ? Object.entries(hier.schritte || {}).filter(([a, s]) => istMacher(a) && s && s.baum === baum && s.buchstabe !== "A" && !(s.seitSchritt > HEIM.lebtS)).map(([a, s]) => ({ autor: a, buchstabe: s.buchstabe, seitS: s.seitSchritt })) : []; // prettier-ignore
    return { wahl, lasten, schloss, amOrt: !!amOrt, meister };
}
// (brief1) der Grund der Wahl in EINER Zeile: der Ort, wenn er wählte (die Last dahinter), sonst die Last — und ein Ort, dessen Tür schwieg
const heimGrund = (r, ortTuer) => heimFolgtText(r) + heimGrundLast(r, ortTuer);
// (A138) EINE Zeile je Tür, die aus der Wahl fiel, und die gewählte Tür
const heimFolgtText = (r) => ((r.lasten || []).some((k) => k.folgtNicht) ? `${r.lasten.filter((k) => k.folgtNicht).map((k) => k.folgtNicht).join(" · ")} — fällt aus der Wahl, gewählt ${r.wahl ? `${r.wahl.geraet} :${r.wahl.port}` : "keine Tür"} · ` : ""); // prettier-ignore
const heimGrundLast = (r, ortTuer) => (r.amOrt ? `nach dem Ort: ${ortTuer.grund} · Last ${heimLastText(r.lasten)}` : `nach Last${ortTuer ? ` (der Ort nannte ${ortTuer.geraet}${(r.lasten.find((k) => String(k.geraet).toLowerCase() === String(ortTuer.geraet).toLowerCase()) || {}).fehler ? ", die Tür schwieg" : " — der Text des Orts bricht nur den Gleichstand, dieselbe Welt steht an beiden Türen"})` : ""}: ${heimLastText(r.lasten)}`); // prettier-ignore
// DER NERV DER WAHL (platz6, A22 Lauf 3; rein, auf den Zahlen, die `heimWahl` ohnehin trägt): die gewählte Tür trägt höchstens die kleinste
// Last — außer ein lebender Blob des Baums hält sie (`ortTuer.blob`). Still bis zum Bruch → Text | null
function heimNerv(r, ortTuer = null) {
    // (A39) die Tausch-Tür der Wahl ist nie die Meister-Tür — tauscht ein Heim an der Meister-Welt, bricht ihr Schott (Nygard 2007, Bulkhead)
    // (A138) die gewählte Tür folgt der Linie — sonst trägt jeder Studio-Zug und jede Probe dort einen Stand, den die Linie längst verließ
    if (r && r.wahl && r.wahl.folgtNicht) return `NERV heim: die Wahl ${r.wahl.geraet} :${r.wahl.port} — ${r.wahl.folgtNicht}; folgend: ${(r.lasten || []).filter((k) => Number.isFinite(k.last) && !k.folgtNicht).map((k) => `${k.geraet} :${k.port}`).join(" · ") || "keine"} — Täter scripts/lib/brief.cjs heimWahl`; // prettier-ignore
    const tausch = r && r.wahl ? require("./wort.cjs").heimTausch(r.wahl) : null;
    if (tausch && heimMeister(tausch, r.meister)) return `NERV heim: die Tausch-Tür der Wahl ${r.wahl.geraet} :${r.wahl.port} ist die Meister-Tür ${tausch.geraet} :${tausch.port} — die Meister-Welt tauscht nie (HEIM.meister; ${heimLastText(r.lasten)}) — Täter scripts/lib/wort.cjs heimTausch`; // prettier-ignore
    const alle = ((r && r.lasten) || []).filter((k) => Number.isFinite(k.last) && !k.folgtNicht);
    if (!r || !r.wahl || !alle.length) return null;
    // (A22a) über dem Deckel oder der Bildzeit wählt nie ein Gerät, solange ein anderes Platz hat — auch kein Blob (Lokalität kostet dort Warten)
    const frei = alle.filter((k) => !k.voll);
    const bildOk = alle.filter((k) => !(k.p95 != null && k.p95 > HEIM.p95Max));
    const offen = frei.length ? frei : bildOk.length ? bildOk : alle;
    const warum = (k) => [k.deckel != null && k.macher.length >= k.deckel ? `${k.macher.length} Macher bei Deckel ${k.deckel}` : null, k.p95 != null && k.p95 > HEIM.p95Max ? `p95 ${Math.round(k.p95)} ms über ${HEIM.p95Max}` : null].filter(Boolean).join(", "); // prettier-ignore
    if (!offen.some((k) => k.geraet === r.wahl.geraet)) return `NERV heim: die Wahl ${r.wahl.geraet} ist voll (${warum(r.wahl)}), ${frei.length ? "frei" : "in der Bildzeit"} ist ${offen.map((k) => k.geraet).join(" · ")} (${heimLastText(r.lasten)}) — Täter scripts/lib/brief.cjs heimWahl`; // prettier-ignore
    if (ortTuer && ortTuer.blob && r.amOrt) return null;
    const min = Math.min(...offen.map((k) => k.last));
    return r.wahl.last > min ? `NERV heim: die Wahl ${r.wahl.geraet} trägt Last ${r.wahl.last}, die kleinste ist ${min} (${heimLastText(r.lasten)}) — ohne lebenden Blob wählt die Last; Täter scripts/lib/brief.cjs heimWahl` : null; // prettier-ignore
}
const heimMeister = (k, m = HEIM.meister) => !!k && !!m && String(k.geraet).toLowerCase() === String(m).toLowerCase();
const heimLastText = (L) => L.map((k) => `${k.geraet} :${k.port}${heimMeister(k) ? ` (Meister, Tausch an ${require("./wort.cjs").heimTausch(k).geraet} :${require("./wort.cjs").heimTausch(k).port})` : ""} ${k.fehler ? `stumm (${String(k.fehler).slice(0, 80)})` : `${k.last} (${k.macher.length} Macher${k.macher.length ? ` ${k.macher.join(" · ")}` : ""} · Reihe ${k.reihe}${k.deckel !== undefined ? ` · Deckel ${k.deckel ?? "?"}` : ""}${k.p95 != null ? ` · p95 ${Math.round(k.p95)} ms` : ""}${k.voll ? " · VOLL" : ""}${k.folgtNicht ? " · FOLGT NICHT" : ""})`}`).join(" · "); // prettier-ignore
// DIE HALTER AM ORT (schloss1 8.12., rein; der Fall 14:08: der Brief von patina2 nannte in Zeile 5 stamm/stoff-material.js, während der
// Blob 55213231 von schnee3 an der 4496 lebte — die „Nachbarn“ prüften nur die Dateien des Buchs, nie den Ort): jede Datei, die Zeile 5
// nennt, gegen (1) die lebenden fremden Blobs beider Türen (`fremd` jeder Antwort von `/akt`, werkbank.cjs `lebendeHalter`), (2) die Bäume
// des Geräts, die sie offen halten (Wunden-Blatt, ohne den eigenen Baum), (3) die Arbeiter der anderen Geräte mit ihrem Buch. Ein Halter
// steht IM Brief, bevor der Macher greift (Perforce `p4 opened -a`: wer eine Datei offen hat, sieht jeder vor dem Öffnen).
// → [{ datei, wer, zeile }]
const ORT_DATEI = /(?:[\w.-]+\/)*[\w.-]+\.(?:c?js|json|html|wgsl|css|md)\b/g;
function ortHalter({ ort, neu, baum, gefragt = [], lebend = [], fremd = {}, kernVon = () => null }, jetzt = Date.now()) {
    const dateien = [...new Set(String(ort || "").match(ORT_DATEI) || [])];
    const o = [];
    const min = (s) => (s >= 120 ? `${Math.round(s / 60)} min` : `${s} s`);
    for (const d of dateien) {
        for (const k of gefragt)
            for (const h of (k.akt && k.akt.fremd) || [])
                if (h.datei === d && h.autor !== neu) o.push({ datei: d, wer: h.autor, art: "blob", zeile: `${d} — Blob ${String(h.blob).slice(0, 8)} LEBT an ${k.geraet} :${k.port} von ${h.autor}${h.baum ? ` (Baum ${h.baum})` : ""} seit ${min(h.seitS)}: die Tür verweigert jeden Tausch darüber, bis ${h.autor} landet oder zurücktauscht — oder \`--auf ${h.autor}\`` }); // prettier-ignore
        for (const B of lebend)
            if (path.resolve(B.pfad) !== path.resolve(baum) && (B.offen || []).some((x) => x.d === d)) o.push({ datei: d, wer: B.name, art: "baum", zeile: `${d} — offen im Baum ${path.basename(B.pfad)} (${B.name || "?"}): \`tausch\` und \`lande\` verweigern beim Namen, bis er landet` }); // prettier-ignore
        for (const [g, F] of Object.entries(fremd || {}))
            for (const a of (F && F.arbeiter) || [])
                if (a.name !== neu && (a.buecher || []).some((x) => x === d || (kernVon(d) && x === kernVon(d)))) o.push({ datei: d, wer: `${a.name}@${g}`, art: "buch", zeile: `${d} — ${a.name}@${g} hält das Buch (gehört vor ${min(Math.round((jetzt - (F.gehoert || jetzt)) / 1000))})` }); // prettier-ignore
    }
    return o;
}
// ═══ DIE ZEILE IST ATOMAR, DER ORT AUCH (platz1 9.12.; Schöpfer 9.12.: „die Maschine selbst verhindert die zwei Fehler von heute, nicht
// eine Regel im Prompt“) ═══ Bis hier nannte `brief` den Halter einer Zeile nur aus den Heim-Dateien DIESES Geräts und den Halter am Ort
// nur als Zeile: B8 zogen kosten2 (06:09), menge3 (06:35) und vorlauf1 (07:20) nacheinander, während der vorige noch arbeitete; stoff2 zog
// A8 (Ort stamm/studio-bruecke.js, 09:15), während umbau3 dieselbe Datei im Baum AnazhRealm-teile und als Blob an der 4496 hielt — die
// Meister-Welt warf bei jedem Kern-Tausch. Jetzt verweigert `brief` vor jedem Satz und vor der Heim-Datei: eine Zeile, die der Brief eines
// LEBENDEN Machers nennt, und den Ort der Zeile, dessen Datei ein lebender Macher offen hält; der Platz zieht dann die nächste freie
// (`--auf <halter>` übernimmt beim Namen). Band: Maddila et al. 2021 (ConE, Microsoft: 775 Warnungen über gleichzeitige Änderungen auf
// 26 000 Pull-Requests, > 70 % nützlich — die Warnung VOR dem Griff); Anderson 2010 (Kanban: eine Karte hat EINEN Halter, gezogen wird oben)
const BELEGT = Object.freeze({ lebenMs: 30 * 60e3 });
const macherVon = (n) => (/^([a-z][a-z-]*?\d+)(?![\d])/.exec(String(n || "").split("@")[0]) || [])[1] || null;
// (rein) DIE LEBENSZEICHEN je Macher → Map name → jüngstes um: ein Wort, das er schrieb, und eine Quittung, die er las (der Wort-Strom
// `F`, wort.cjs `wortFalten`), sein Brief (`briefe`, ein frischer Platz hat noch kein Wort), sein Schritt an einer Tür (`gefragt` → `/akt`
// schritte, „A“ zählt nicht: der Platz endete)
function lebenszeichen({ F = null, briefe = {}, gefragt = [], wach = null } = {}, jetzt = Date.now()) {
    const L = new Map();
    const setz = (n, um) => {
        const k = macherVon(n);
        if (k && Number.isFinite(um) && um <= jetzt + 60e3 && !(L.get(k) >= um)) L.set(k, um);
    };
    for (const [m, um] of wach || []) setz(m, um); // (platz8, A134 (4)) das Transkript, das arbeitet (`transkriptWach`)
    if (F && F.worte) for (const w of F.worte.values()) setz(w.von, w.um);
    if (F && F.gelesen) for (const m of F.gelesen.values()) for (const [wer, um] of m) setz(wer, um);
    for (const [m, b] of Object.entries(briefe || {})) setz(m, Number(b && b.um));
    for (const k of gefragt || []) for (const [a, s] of Object.entries((k.akt && k.akt.schritte) || {})) if (s && s.buchstabe !== "A" && Number.isFinite(s.seitSchritt)) setz(a, jetzt - s.seitSchritt * 1000); // prettier-ignore
    return L;
}
const lebtVon = (L, name, jetzt) => !!macherVon(name) && jetzt - (L.get(macherVon(name)) ?? -Infinity) < BELEGT.lebenMs;
// (platz8, A134 (4); Koordinator 15.12. 04:55: „`brief koordinator` liest fortgesetzte Plätze als lebend — ‚Die Plätze 0 lebend‘ und drei
// ‚frei geworden‘, während sieben laufen“) DAS TRANSKRIPT WECKT: bis hier weckte ein Platz nach seinem Ende (Landung, Marke, Schritt A)
// nur ein Schritt an einer Tür, der nicht A ist — ein Macher, den sein Koordinator per Wort FORTSETZT, liest, spricht und baut im Studio
// ohne neuen Schritt, und der Brief zählte ihn tot und seinen Baum frei. Jetzt ist der Agent selbst das Zeichen wie in `platzLebt`: sein
// Transkript an diesem Gerät arbeitet (kein end_turn, jünger als PLATZ.stillMs) → Map Name → ms seiner jüngsten Zeile; sie ist ein
// Lebenszeichen und ein Griff nach dem Ende (`endeVon`). Ohne Transkript (ein Platz am anderen Gerät) urteilt die Tür wie bis hier.
// Band: Kubernetes Node Lease (die Erneuerung ist das Lebenszeichen, NotReady erst nach dem 4- bis 5-Fachen); Gray & Cheriton 1989
// (Leases: wer erneuert, hält). `von` (Name → { ms, ende } | null) für den Selbsttest; Mutante „Transkript schweigt“
function transkriptWach(namen = [], jetzt = Date.now(), von = null, mutante = null) {
    const W = new Map();
    if (mutante === "Transkript schweigt") return W;
    const N = [...new Set((namen || []).map(macherVon).filter(Boolean))];
    if (!von && N.length) platzeVorab(N, jetzt);
    for (const n of N) {
        const t = (von || platzVon)(n, jetzt);
        if (t && Number.isFinite(t.ms) && !t.ende && jetzt - t.ms <= PLATZ.stillMs) W.set(n, Math.min(t.ms, jetzt));
    }
    return W;
}
// (liest) die wachen Transkripte der Macher, deren Brief binnen PLATZ.fensterMs steht (der Gang über die Transkripte ist EINER, `platzeVorab`)
const briefeWach = (briefe, jetzt = Date.now()) => transkriptWach(Object.entries(briefe || {}).filter(([m, b]) => /\d$/.test(m) && b && jetzt - Number(b.um) < PLATZ.fensterMs).map(([m]) => m), jetzt); // prettier-ignore
// der Kopf der Linie, den Macher `m` nach `um` landete (die Landung gibt seine Zeile frei) | undefined
const kopfNach = (koepfe, m, um) => (koepfe || []).find((k) => k.ms > um && new RegExp(`^(?:SCHLANGE|LEHRE|GLIED|HALB|URTEIL|NUTZWERT|GRIFF) ${m}: `, "m").test(k.rumpf || "")); // prettier-ignore
// (rein) WER EINE ZEILE HÄLT: der Brief eines anderen Machers nennt sie (`zeileVon`, Zeile 1 der fünf), er lebt (`lebenszeichen` binnen
// BELEGT.lebenMs) und landete nach diesem Brief keinen Kopf (die Landung gibt frei — ganz ist die Zeile zu, halb zieht sie der nächste
// Brief). `ids` null: jede Zeile → [{ id, wer, um }]. Mutanten: „ohne Leben“ (ein toter Brief hält) · „Landung hält“ (der Kopf gibt nicht frei)
// (platz6) DER FRÜHERE ZUG GEWINNT: nennt der lebende Brief des Fragenden (`neu`) dieselbe Zeile FRÜHER (um, bei gleicher Zeit der Name),
// hält der spätere fremde sie nie — zwei Geräte, die in derselben Sekunde ziehen, sehen einander erst nach ≤ 15 s (der Wächter trägt den
// Brief), und beide urteilen gleich: genau einer hält (Lamport 1978, totale Ordnung aus Zeit und Name). Mutante „später gewinnt“
// (platz8, A20a (4)) DER BEENDETE HÄLT NICHTS: `ende` (Map Name → ms, `endeVon`) — ein Macher, dessen Platz NACH seinem Brief schloss (die
// Marke `werkbank-heim-ende.json`, die Wache legt sie, sobald sein Agent endete, `lande` und `schritt A` ebenso; oder sein Schritt A an
// einer Tür), hält keine Zeile, auch wenn sein letztes Wort jünger als BELEGT.lebenMs ist (9.12. 19:50: B3b hielt karte4, der 19:3x
// endete). Mutante „Tote halten“
// (platz6, 11.12.; Koordinator: „der Brief hat B2 ZWEIMAL vergeben“ — platz6 zog B2 03:03:39, platz5 03:04:16) DER FRÜHERE ZUG EINES
// BEENDETEN ZÄHLT AUCH FÜR SEINEN ERBEN NICHT: der neue Macher am selben Platz trägt denselben Namen — bis hier gewann sein toter Brief
// (02:44, Platz schloss danach) als „früherer Zug“ gegen den lebenden Zug des Nachbarn, und beide hielten B2. Jetzt zählt der eigene Brief
// nur, solange sein Platz nach ihm nicht schloss (geweckt hebt das Ende auf). Band: Gray & Cheriton 1989 (Leases, SOSP: nach Ablauf
// trägt ein Lease kein Recht mehr, der Server vergibt neu); Kleppmann 2016 (Fencing: Token 33 nach Token 34 wird abgewiesen) — Soll
// Doppelbelegung 0 von 2 Reihenfolgen. Mutante „Erbe gewinnt“
const meinLebt = (ende, neu, b, mutante = null) => mutante === "Erbe gewinnt" || !endete(ende, neu, b.um);
const endete = (ende, m, um) => !!ende && (ende.get(m) ?? -Infinity) >= um;
// (platz7, A20a; Koordinator 9.12. 20:40: „ein Macher, den ich nach seinem Ende mit seinem Wissen WECKE, zählt im Brief nicht als lebend —
// platz1, platz6, platz3, karte4, platz2, platz4 arbeiten, der Brief zeigt 4 lebend und nennt B3b ‚oberste freie‘“) DER GEWECKTE HÄLT
// WIEDER: der erste Griff eines Platzes NACH seinem Ende — ein Schritt an einer Tür, der nicht „A“ ist (ein Tausch nach A setzt R, jeder
// Buchstabe) — hebt das Ende auf, und eine Landung vor diesem Griff gibt seine Zeile nicht frei. Ein Wort allein weckt nie (die drei Sätze
// der Rente folgen dem A). Band: Anderson 2010 (Kanban: eine Karte hat EINEN Halter; wer sie wieder in Arbeit nimmt, hält sie). `ende.wieder`
// (Map Name → ms des jüngsten Griffs) trägt `endeVon`. Mutante „Geweckte ruhen“
const geweckt = (ende, m, um, mutante = null) => mutante !== "Geweckte ruhen" && !!ende && !!ende.wieder && (ende.wieder.get(m) ?? -Infinity) > um; // prettier-ignore
// die Landung, die die Zeile von `m` seit seinem Brief `um` freigab — null, wenn er danach wieder griff (rein)
const kopfFrei = (koepfe, m, um, ende, mutante = null) => {
    const k = kopfNach(koepfe, m, um);
    return k && !geweckt(ende, m, k.ms, mutante) ? k : null;
};
// (rein) die Griffe nach dem Ende aus den Türen: je Macher der jüngste Schritt, der nicht „A“ ist → Map Name → ms
function wiederVon(gefragt = [], jetzt = Date.now()) {
    const W = new Map();
    for (const k of gefragt || [])
        for (const [a, s] of Object.entries((k && k.akt && k.akt.schritte) || {})) {
            const m = macherVon(a);
            const um = s && s.buchstabe && s.buchstabe !== "A" && Number.isFinite(s.seitSchritt) ? jetzt - s.seitSchritt * 1000 : NaN;
            if (m && Number.isFinite(um) && !(W.get(m) >= um)) W.set(m, um);
        }
    return W;
}
// (rein) das Ende `E` mit den Griffen `W` danach: wer nach seinem Ende griff, steht nicht mehr darin; `E.wieder` trägt W weiter
function endeGeweckt(E, W, mutante = null) {
    const alt = E.wieder || new Map();
    for (const [m, um] of W || []) if (!(alt.get(m) >= um)) alt.set(m, um);
    if (mutante !== "Geweckte ruhen") for (const [m, um] of alt) if ((E.get(m) ?? Infinity) < um) E.delete(m);
    E.wieder = alt;
    return E;
}
function zeileBelegt({ ids = null, neu = null, briefe = {}, leben = new Map(), koepfe = [], auf = [], ende = null }, jetzt = Date.now(), mutante = null) {
    const o = [];
    const mein = neu && briefe && briefe[neu] && briefe[neu].fuenf && briefe[neu].um <= jetzt && jetzt - briefe[neu].um < BELEGT.lebenMs && !kopfNach(koepfe, neu, briefe[neu].um) && meinLebt(ende, neu, briefe[neu], mutante) ? briefe[neu] : null; // prettier-ignore
    const meins = mein && mutante !== "später gewinnt" ? zeileVon(mein.fuenf.gesetz) : [];
    for (const [m, b] of Object.entries(briefe || {})) {
        if (!/\d$/.test(m) || m === neu || auf.includes(m) || !b || !b.fuenf || !(b.um <= jetzt)) continue;
        const nennt = zeileVon(b.fuenf.gesetz).filter((id) => !ids || ids.includes(id));
        if (!nennt.length || (mutante !== "ohne Leben" && !lebtVon(leben, m, jetzt))) continue;
        if (mutante !== "Tote halten" && endete(ende, m, b.um)) continue;
        if (kopfFrei(koepfe, m, b.um, ende, mutante) && mutante !== "Landung hält") continue;
        for (const id of nennt) if (!(meins.includes(id) && (mein.um < b.um || (mein.um === b.um && neu < m)))) o.push({ id, wer: m, um: b.um });
    }
    return o;
}
// (rein) WER DEN ORT HÄLT: die Halter am Ort (`ortHalter`) an den Dateien `dateien`, die ein LEBENDER Macher als Blob an einer Tür oder
// offen in seinem Baum trägt — das Buch eines fremden Geräts (nur der Name des Buchs) hält nie allein. Mutante „ohne Leben“
function ortBelegt({ dateien = [], neu, baum, gefragt = [], lebend = [], leben = new Map(), auf = [] }, jetzt = Date.now(), mutante = null) {
    const ort = [...new Set(dateien)].join(" ");
    return ortHalter({ ort, neu, baum, gefragt, lebend }, jetzt).filter((h) => h.art !== "buch" && !auf.includes(macherVon(h.wer)) && (mutante === "ohne Leben" || lebtVon(leben, h.wer, jetzt))); // prettier-ignore
}
// (rein) das Gerät eines Platzes: wo sein Brief entstand (`geraet`, ab A20a im Brief und im Zug), sonst seine Heim-Tür → Name | null
const platzGeraet = (b) => String((b && (b.geraet || (b.heim && b.heim.geraet))) || "").toLowerCase() || null;
// (liest) DAS ENDE DER PLÄTZE (A20a (4)): die Marken `werkbank-heim-ende.json` aller Bäume des Klons (welt-boot `heimSchliessen`) und der
// Schritt A an jeder gefragten Tür → Map Name → ms des Endes (das jüngste)
function endeVon(root, gefragt = [], jetzt = Date.now(), wach = null) {
    const E = new Map();
    const setz = (m, um) => m && Number.isFinite(um) && !(E.get(m) >= um) && E.set(m, um);
    try {
        const WB = require("./welt-boot.cjs");
        const g = gemeinsamerKlon(root);
        const orte = [g, ...(() => { try { return fs.readdirSync(path.join(g, "worktrees")).map((x) => path.join(g, "worktrees", x)); } catch { return []; } })()]; // prettier-ignore
        for (const o of orte)
            try {
                const h = JSON.parse(fs.readFileSync(path.join(o, WB.HEIM_ENDE), "utf8"));
                if (h && h.ende) setz(h.macher, Number(h.ende.um));
            } catch {}
    } catch {}
    for (const k of gefragt || []) for (const [a, s] of Object.entries((k.akt && k.akt.schritte) || {})) if (s && s.buchstabe === "A" && Number.isFinite(s.seitSchritt)) setz(macherVon(a), jetzt - s.seitSchritt * 1000); // prettier-ignore
    const W = wiederVon(gefragt, jetzt);
    for (const [m, um] of wach || []) if (!(W.get(m) >= um)) W.set(m, um); // (A134 (4)) das arbeitende Transkript ist ein Griff nach dem Ende
    return endeGeweckt(E, W);
}
// ═══ DIE START-ZEILE EINES FREI GEWORDENEN PLATZES (platz8, A20a; Koordinator Tor 1, 9.12. 20:2x: „ein Macher kann keinen Macher starten —
// das Nachbesetzen bleibt EIN Ruf des Koordinators. Mach ihn zur Kopie“) ═══ Bis hier schrieb der Koordinator je Start NAME · BAUM · ZEILE
// und einen Absatz (Erbe, offener Rest, Stand der Türen, 669–4 000 Zeichen). Jetzt rechnet der Brief je Platz, dessen Macher endete und
// der noch nicht wieder belegt ist (die Marke `werkbank-heim-ende.json` liegt, `heimSchreiben` löscht sie beim nächsten Brief), die EINE
// Zeile zum Kopieren — ohne Zeile der Schlange (der Zug zieht sie) und ohne Absatz (Erbe, Lauf, Plätze rechnet der Brief des Machers).
// Der Stoß des Koordinators (scripts/lib/wort.cjs) spricht genau sie. Band: Shingo 1985 (SMED) — was vor dem Start feststeht, liegt fertig.
const PLATZ_FREI = Object.freeze({ fensterMs: 2 * 3600e3, kreis: "artifacts/meister-0812/platz-kreis.md" });
// (liest) die frei gewordenen Plätze des Klons: je Baum mit Marke → { macher, baum, um, grund }
function freiePlaetzeLesen(root) {
    const o = [];
    try {
        const WB = require("./welt-boot.cjs");
        const g = gemeinsamerKlon(root);
        for (const x of fs.readdirSync(path.join(g, "worktrees")))
            try {
                const d = path.join(g, "worktrees", x);
                const h = JSON.parse(fs.readFileSync(path.join(d, WB.HEIM_ENDE), "utf8"));
                const baum = path.dirname(fs.readFileSync(path.join(d, "gitdir"), "utf8").trim()).replace(/\\/g, "/");
                if (h && h.ende && h.macher) o.push({ macher: h.macher, baum, um: Number(h.ende.um), grund: String(h.ende.grund || "") });
            } catch {}
    } catch {}
    return o;
}
// (rein) `frei` aus freiePlaetzeLesen, `lebend` die Namen lebender Plätze, `kreis` der Pfad des Platz-Kreises → [Zeile] — eine je Platz,
// der jüngste zuerst; wer wieder lebt oder vor dem Fenster endete, steht nicht da. Mutante „Absatz“ (die Hand: Zeile und Erbe im Prompt)
function startZeilen(frei, lebend = [], kreis = PLATZ_FREI.kreis, jetzt = Date.now(), mutante = null) {
    const L = (frei || []).filter((p) => p.macher && p.baum && !lebend.includes(p.macher) && jetzt - p.um < PLATZ_FREI.fensterMs).sort((a, b) => b.um - a.um); // prettier-ignore
    return L.map((p) => `Lies zuerst DIE GOLDENE DEFINITION in CLAUDE.md — sie ist bindend. Dann lies ${kreis} GANZ und folge ihm von Schritt 1 an. NAME ${p.macher} · BAUM ${p.baum}${mutante === "Absatz" ? ` · ZEILE ? · ERBE ${p.grund}` : ""}`); // prettier-ignore
}
// (rein) der Satz der Verweigerung — Zeile und Ort beim Namen, was frei macht → Text | null
function belegtNein({ zeilen = [], orte = [] }, jetzt = Date.now()) {
    if (!zeilen.length && !orte.length) return null;
    const t = (um) => new Date(um).toTimeString().slice(0, 5);
    const z = zeilen.map((x) => `${x.id} hält ${x.wer} (Brief ${t(x.um)}, lebt)`);
    const o = [...new Map(orte.map((h) => [`${h.datei} ${h.wer} ${h.art}`, h])).values()].map((h) => `Ort ${h.datei} hält ${macherVon(h.wer) || h.wer} (${h.art === "blob" ? "Blob an einer Tür" : "offen im Baum"}, lebt)`); // prettier-ignore
    return `brief verweigert — ${[...z, ...o].join(" · ")}: zwei Plätze an derselben Zeile oder Datei tauschen einander fremde Blobs. Zieh die nächste freie Zeile (\`brief\` ohne Buch nennt sie), oder übernimm beim Namen mit \`--auf ${[...new Set([...zeilen.map((x) => x.wer), ...orte.map((h) => macherVon(h.wer) || h.wer)])].join(",")}\``; // prettier-ignore
}
// ═══ DER ZUG IST ATOMAR (platz6 9.12., Schlange A13; der Lauf, Schritt 1: „ZIEHEN … die OBERSTE FREIE Zeile der Schlange“) ═══ Bis hier
// NANNTE `brief` ohne Buch die oberste freie Zeile nur: vier Plätze, die in derselben Minute zogen, lasen alle dieselbe (9.12. 13:2x:
// A13 an platz4 · platz5 · platz6 · platz8), und belegt war sie erst, wenn der Brief am Ende seines Laufs (≈ 25 s später) das Brief-Buch
// schrieb — `pruef` sah den Nachbarn nie. Jetzt zieht `brief` ohne Buch mit dem Namen des Platzes (WERKBANK_AUTOR) im SCHLOSS des Geräts:
// die Briefe frisch gelesen (Brief-Buch und Wort-Strom), die oberste Zeile, die kein lebender Brief hält, und sofort ein vorläufiger Brief
// „<id> der Schlange“ im Wort-Strom — der nächste im Schloss sieht ihn und zieht die nächste; dasselbe Schloss um `pruef` und das Schreiben
// des Brief-Buchs im Brief. Zwischen zwei Geräten entscheidet `zeileBelegt` (der frühere Zug gewinnt), der Wächter trägt den Brief in
// ≤ 15 s. Band: POSIX open(2) (IEEE 1003.1-2017): O_CREAT|O_EXCL prüft und legt in EINEM Schritt an — von n Anlegern gewinnt genau 1
// (Windows CREATE_NEW, dasselbe Gesetz); git legt so `index.lock` an
const ZUG = Object.freeze({ schloss: path.join(require("os").tmpdir(), "anazh-schlange-zug.lock"), warteMs: 5000, altMs: 15000, schlafMs: 15 }); // prettier-ignore
// das Schloss des Geräts um `fn` (synchron): O_EXCL, wer verliert, schläft `schlafMs` und versucht es bis `warteMs`; ein Schloss älter als
// `altMs` hinterließ ein toter Halter (der Zug im Schloss dauert ms) — es fällt beim Namen umbenannt, nie fremd gelöscht
function zugSchloss(fn, ort = ZUG.schloss) {
    const bis = Date.now() + ZUG.warteMs;
    for (;;) {
        try {
            fs.closeSync(fs.openSync(ort, "wx"));
            break;
        } catch (e) {
            if (e.code !== "EEXIST") throw e;
            let alt = 0;
            try {
                alt = Date.now() - fs.statSync(ort).mtimeMs;
            } catch {
                continue; // eben frei geworden
            }
            if (alt > ZUG.altMs) {
                try {
                    fs.renameSync(ort, `${ort}.${process.pid}.tot`);
                    fs.unlinkSync(`${ort}.${process.pid}.tot`);
                } catch {
                    /* ein anderer räumte es */
                }
                continue;
            }
            if (Date.now() > bis) throw new Absage(`brief: das Schloss der Schlange (${ort}) hält seit ${alt} ms ein anderer Zug — noch einmal rufen`); // prettier-ignore
            Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ZUG.schlafMs);
        }
    }
    try {
        return fn();
    } finally {
        try {
            fs.unlinkSync(ort);
        } catch {
            /* schon fort */
        }
    }
}
// (rein) DIE WAHL DES ZUGS: in der Schlange `S` (Ort und Ruhe zur Zeit ihres Lesens) die Zeile für `neu` — die, die sein lebender Brief schon
// nennt (derselbe Zug zweimal ist dieselbe Zeile), sonst die oberste, die kein lebender Brief JETZT hält (`zeileBelegt` mit den Briefen aus
// dem Schloss), am Gerät `hier` → { x, schon } | null (trocken)
// (platz8, A20) `zeile` — DIE ZEILE BEIM NAMEN (`brief --zeile <id>`): genau sie oder eine Absage mit dem Grund (zu · unbekannt · gehalten),
// nie die oberste freie und nie eine andere; der WIP-Deckel trennt nur, was die Tafel zeigt (`S.jenseits`) → { x, schon } | { nein }
// ═══ DIE REIHE DER WAHL (platz8, A20a (1); Schöpfer 9.12. 19:5x: „statt automatisieren hängen all diese macher in der schlange und du
// wirfst manuell immer vorweg“ · 20:0x: „jetzt willst du max, 1 apperatemacher definieren und wir werden wieder driften weil die schlange
// nicht durchkommt“) ═══ EINE Reihe für den Zug, den Vorschlag und die Ansicht: A vor B vor C (die Karte), die A-Zeilen laufen PARALLEL —
// ein freier Platz zieht ohne Zeile im Prompt die oberste freie, die kein LEBENDER Platz hält; ist A leer oder gehalten, B, dann C. Bis
// hier zog der Zug nie C, und der Koordinator wählte und setzte von Hand. Band: Anderson 2010 (Kanban): gezogen wird die oberste Karte
// nach Klasse, nie geschoben. (rein) → [Zeile] in der Reihe der Wahl. Mutanten „ohne C“ · „B zuerst“ · „Apparat zuerst“
// (platz7, A21; Koordinator 10.12.: „zwölf Köpfe gelandet, und Karte 2 steht trotzdem bei 214 — die Schlange trägt fast nur noch
// Apparat-Zeilen, und die buchen keine Sprosse“) WELT VOR APPARAT: eine Zeile, die eine Sprosse der Karte 2 bucht (A/B mit `Sprosse`,
// jede C aus plan/worte.json mit Ort aus `_sprosse` und Gesetz aus Richter und Wort), steht vor jeder Zeile ohne Sprosse; eine
// Apparat-Zeile zieht der Platz ohne Zeile nur, wenn keine Welt-Zeile frei ist — beim Namen (`--zeile`) zieht sie immer. Bis hier
// zog jeder freie Platz zuerst A16/A21 (Apparat), C nie. Reinertsen 2009 (WSJF = Kosten der Verzögerung / Dauer): eine Zeile mit
// 0 Sprossen Verzögerung steht hinter jeder mit ≥ 1
const istWelt = (x) => !!(x && x.sprosse && !/^[—-]$/.test(String(x.sprosse).trim()));
function wahlReihe(S, mutante = null) {
    const [A, B, C] = [(S && S.A) || [], (S && S.B) || [], [...((S && S.C) || []), ...((S && S.cWeiter) || [])]];
    if (mutante === "ohne C") return [...A, ...B];
    if (mutante === "B zuerst") return [...B, ...A, ...C];
    if (mutante === "Apparat zuerst") return [...A, ...B, ...C];
    const AB = [...A, ...B];
    if (mutante === "halb über Klasse") return halbVorn([...AB, ...C]); // (A56) WELT VOR APPARAT fiele: die halbe ohne Sprosse vor der freien mit
    const o = mutante === "halb hinten" ? (L) => L : halbVorn;
    return [...o(AB.filter(istWelt)), ...o(C), ...o(AB.filter((x) => !istWelt(x)))];
}
// (platz1, A56) ERST FERTIG MACHEN, DANN ANFANGEN: in jeder Klasse (Welt, C, Apparat) steht eine halbe Zeile (gelandet STUFE, offen) vor
// jeder freien, eine ruhende (`ruhtVon`) hinter allen; sonst gilt die Reihe von PLAN.md. Bis hier wusste die Wahl nichts von halb: am
// 11.12. standen 94 Stufen offen bei 2 gebuchten Sprossen, die halben hinter dem Deckel zog nur noch ihr Name. Anderson 2010 (Kanban:
// „stop starting, start finishing“), Little 1961 (W = L / λ: halbe Ware im Lauf verlängert jede Durchlaufzeit). (rein, stabil)
const halbRang = (x) => (x.ruht ? 2 : x.halb ? 0 : 1);
const halbVorn = (L) => L.map((x, i) => [x, i]).sort(([a, i], [b, j]) => halbRang(a) - halbRang(b) || i - j).map(([x]) => x);
function zugWahl(S, { neu, briefe = {}, leben = new Map(), koepfe = [], hier = null, zeile = null, auf = [], ende = null }, jetzt = Date.now(), mutante = null) {
    // (platz7, A20a) eine Familie ist EINE Zeile: ein Platz, der irgendeine ihrer Kennungen nennt, hält sie
    const ids = (x) => x.familie || [x.id];
    const frei = (x) => !zeileBelegt({ ids: ids(x), neu, briefe, leben, koepfe, ende }, jetzt, mutante).length;
    const offen = wahlReihe(S, mutante);
    if (zeile && mutante !== "Name überhört") {
        const zu = ((S && S.zu) || []).find((y) => y.id === zeile);
        const x = zeilenAlle(S, mutante).find((y) => y.id === zeile || (!zu && ids(y).includes(zeile)));
        if (!x) return { nein: zu ? `${zeile} ist ZU (Kopf ${String(zu.kopf).slice(0, 10)}, ${zu.macher})` : `${zeile} steht nicht in der SCHLANGE von PLAN.md${((S && S.fehlt) || []).filter((t) => new RegExp(`„-\\s*${zeile}\\s*·`).test(t)).map((t) => ` — ${t}`).join("")}` }; // prettier-ignore
        const h = zeileBelegt({ ids: ids(x), neu, briefe, leben, koepfe, auf: auf || [], ende }, jetzt, mutante)[0]; // `auf` wirkt nur am Namen
        if (h) return { nein: `${zeile} hält ${h.wer} (Brief ${new Date(h.um).toTimeString().slice(0, 5)}, lebt) — übernimm beim Namen mit \`--auf ${h.wer}\`` }; // prettier-ignore
        const mein = briefe[neu];
        const schon = !!(mein && mein.fuenf && jetzt - mein.um < BELEGT.lebenMs && meinLebt(ende, neu, mein, mutante) && zeileVon(mein.fuenf.gesetz).some((id) => ids(x).includes(id)));
        // (platz7, A20a) der Zähler der Läufe sperrt nie: die Zeile kommt mit ihrem Soll heute (`laeufe.hindernis`); Mutante „Zähler sperrt“
        if (mutante === "Zähler sperrt" && x.laeufe && !schon) return { nein: `${zeile} ruht` };
        // (platz1, A56) DER VIERTE LAUF BRAUCHT EINEN NEUEN AUFTRAG: eine ruhende Zeile zieht auch ihr Name nicht — bis der Koordinator sie
        // neu fasst (ein Wort mit ihrer Kennung oder ein freier Entwurf im INDEX); Mutante „Ruhe überhört“
        if (x.ruht && !schon && mutante !== "Ruhe überhört") return { nein: `${zeile} ruht: ${x.ruht.n} Läufe ohne Werk in Folge (keiner landete GRÜN oder eine Zahl vorher -> nachher) (jüngster ${x.ruht.kopf || "verworfen"}) — neu fassen: ein freier Entwurf, dessen ${ENTWURF.ordner}/${ENTWURF.index} ${zeile} nennt, oder der Koordinator \`node scripts/werkbank.cjs wort "${zeile} neu: <Hindernis>" --an alle\`` }; // prettier-ignore
        return { x, schon };
    }
    const mein = briefe[neu];
    if (mein && mein.fuenf && jetzt - mein.um < BELEGT.lebenMs && !kopfNach(koepfe, neu, mein.um) && meinLebt(ende, neu, mein, mutante))
        for (const id of zeileVon(mein.fuenf.gesetz)) {
            const x = offen.find((y) => ids(y).includes(id));
            if (x && frei(x)) return { x, schon: true };
        }
    const ok = (y) => !y.ortHalter && !(mutante === "Zähler sperrt" && y.laeufe) && !(y.ruht && mutante !== "Ruhe überhört") && (!hier || y.geraet === "beide" || y.geraet === hier) && (mutante === "blind ziehen" ? !y.halter : frei(y)); // prettier-ignore
    const x = offen.find(ok);
    if (!x) return null;
    // der Zeuge des Nervs `wahlReihe`, am Wert, den der Zug setzt: ruht x, hält sie ein lebender Platz (ohne Mutante gefragt), oder steht
    // in der Reihe A → B → C eine freie Zeile vor ihr — es fragt nur die Zeilen VOR x, ohne Bruch kostet es nichts als diesen Gang
    const freiRein = (y) => !zeileBelegt({ ids: ids(y), neu, briefe, leben, koepfe, ende }, jetzt).length;
    const okRein = (y) => !y.ortHalter && !y.ruht && (!hier || y.geraet === "beide" || y.geraet === hier) && freiRein(y);
    const R = wahlReihe(S, mutante === "halb hinten" ? null : mutante); // (A56) der Zeuge fragt die reine Reihe: halb vor frei
    const vorher = R.slice(0, Math.max(0, R.indexOf(x))).find(okRein);
    const h = freiRein(x) ? null : zeileBelegt({ ids: ids(x), neu, briefe, leben, koepfe, ende }, jetzt)[0];
    const bruch = h ?`${h.wer} hält sie lebend` : x.ruht ? `sie ruht (${x.ruht.n} Läufe ohne Werk, jüngster ${x.ruht.kopf || "verworfen"})` : vorher ? `die Reihe A → B → C gibt ${vorher.id}${vorher.halb ? " (halb)" : ""} vor ihr frei` : R.includes(x) ? null : "sie steht nicht in der Reihe"; // prettier-ignore
    return { x, schon: false, ...(bruch ? { bruch } : {}) };
}
// der vorläufige Brief des Zugs: EIN Ereignis im Wort-Strom (es legt sich ins Brief-Buch und reist mit dem Wächter) — die fünf Zeilen folgen
// NERV wahlReihe (platz8, A20a (1)(4); Anderson 2010: gezogen wird die oberste freie Karte nach Klasse): zieht der Zug eine Zeile, die ruht,
// die ein lebender Platz hält oder vor der in der Reihe A → B → C eine freie steht, bricht er — vor dem Wort-Strom, am Wert, den der Zug
// ohnehin setzt; still, solange der Zug die oberste freie nimmt. (rein) `w` aus zugWahl → Text | null
const wahlNerv = (w, neu) => (w && w.x && w.bruch ? `NERV wahlReihe: ${neu} zog ${w.x.id} — ${w.bruch} (Täter scripts/lib/brief.cjs zugWahl)` : null);
// (platz1 A99) DER BRIEF IST EIN RUF: die Sprosse, Welt und Pose der Zeile reisen schon mit dem Zug (bis hier erst mit dem zweiten Brief
// `--fuenf`) — das Gesetz der fünf trägt danach der Stempel `schritt E` (schritt.cjs stempelAus), der fünf-Brief ist nie mehr Pflicht
// (platz2, A60) DER ZUG TRÄGT, WAS DER FÜNF-BRIEF TRUG: den Ort der Zeile, ihr Feld „ohne Welt“ (A87) und an einer Zeile des Buchs werkbank
// Zeile 2 „ohne Studio: die Werkbank selbst“ — bis hier fehlten alle drei, jede Werkbank-Zeile forderte Studio-Bild und Welt-Paar (ZU 2 → STUFE)
const zugBrief = (neu, x, um) => ({ b: { macher: neu, um, studio: null, ...(x.ort ? { ort: String(x.ort) } : {}), ...(x.ohneWelt ? { ohneWelt: String(x.ohneWelt) } : {}), fuenf: { gesetz: `${x.id} der Schlange (${x.schluessel}) — gezogen ${new Date(um).toTimeString().slice(0, 8)}`, ...(x.buch === "werkbank" ? { werktisch: "ohne Studio: die Werkbank selbst" } : {}), sprosse: zeileSprosse({ A: [x] }, x.id), ...zeileOrt({ A: [x] }, x.id) } } }); // prettier-ignore
// (rein; platz2, A60) DAS HEIM DES LEBENS: das Heim `h0` des Baums (Gerät und Tür bleiben) mit Macher, Buch, Zeile, Schlüssel und Soll der
// gezogenen Zeile `x` — bis hier schrieb nur der Fünf-Brief das Heim, der Zug (A99) nie: `lande` las das Heim des vorigen Lebens und buchte
// dessen Zeile gegen dessen Soll (d0cb28b041: A60 gelandet als „SCHLANGE C225 stufe“). Ohne Heim null (die Tür wählt der nächste Fünf-Brief)
// Gray & Cheriton 1989 (Leases): ein Zustand gilt nur für seinen Halter und seine Frist — nach dem Wechsel des Halters nie vertrauen
const zugHeim = (h0, neu, x, jetzt) => (h0 && x ? { geraet: h0.geraet, port: h0.port, um: jetzt, macher: neu, buch: x.buch, zeile: x.id, zeilen: [x.id], schluessel: [x.schluessel], soll: sollDerZeilen([x]), grund: `der Zug ${x.id} für ${neu} (Tür des Heims davor)` } : null); // prettier-ignore
// (rein) NERV heimZug (platz2, A60): das Heim `h` des Baums gilt für `autor`, sein Brief `b` ist jünger und nennt einen Schlüssel der Schlange,
// den das Heim nicht trägt — `lande` rechnete die Zeile des vorigen Lebens. O(1) am Wert, den `lande` ohnehin liest; still bei Einklang
function heimZugNerv(h, b, autor, mutante = null) {
    if (!h || !b || !b.fuenf || h.macher !== autor || !Array.isArray(h.schluessel)) return null;
    const k = String(b.fuenf.gesetz || "").match(/\bS-[ABC]\d+[a-z]?-[0-9a-f]{6}\b/g) || [];
    const trifft = mutante === "Heim blind" || k.some((s) => h.schluessel.includes(s));
    return k.length && !trifft && (b.um || 0) > (h.um || 0) ? `NERV heimZug: der Brief von ${autor} nennt ${k.join(", ")}, das Heim des Baums ${(h.zeilen || [h.zeile]).join(", ")} (${h.schluessel.join(", ")}) — lande rechnete die Zeile des vorigen Lebens (Täter scripts/lib/brief.cjs zugZiehen)` : null; // prettier-ignore
}
// DER ZUG (liest und schreibt): die Schlange `S` dieses Geräts, die Türen `gefragt` → { macher, x, schon, um } | { macher, trocken, … }
function zugZiehen(S, { neu, gefragt = [], hier = null, schloss = ZUG.schloss, zeile = null, auf = [], baum = null }, mutante = null) {
    const WL = require("./wort.cjs");
    const koepfe = (S.quellen && S.quellen.koepfe) || [];
    return zugSchloss(() => {
        const jetzt = Date.now();
        const { briefe, F } = briefeJetzt(jetzt);
        const wach = briefeWach(briefe, jetzt);
        const leben = lebenszeichen({ F, briefe, gefragt, wach }, jetzt);
        // das Ende der Plätze: die Marken der Bäume (beim Lesen der Schlange) und der Schritt A an den Türen, die der Zug fragte
        const Q0 = (S.quellen && S.quellen.ende) || null;
        const ende = new Map(Q0 || []);
        const E2 = endeVon(null, gefragt, jetzt, wach);
        for (const [m, um] of E2) if (!(ende.get(m) >= um)) ende.set(m, um);
        // (platz7) ein Griff nach dem Ende, den die Schlange oder diese Türen sahen, hebt es auch hier auf
        if (Q0 && Q0.wieder) endeGeweckt(ende, Q0.wieder);
        endeGeweckt(ende, E2.wieder);
        const w = zugWahl(S, { neu, briefe, leben, koepfe, hier, zeile, auf, ende }, jetzt, mutante);
        if (w && w.nein) return { macher: neu, zeile, nein: w.nein };
        // NERV zugBeimNamen (platz8, A20; Anderson 2010: gezogen wird die Karte beim Namen): ein Zug beim Namen, der eine andere Zeile hält,
        // bricht hier, bevor sein Brief in den Wort-Strom geht — O(1) am Wert, den der Zug ohnehin setzt; still, solange x.id === zeile
        if (zeile && w && w.x && !(w.x.familie || [w.x.id]).includes(zeile)) throw new Absage(`NERV zugBeimNamen: --zeile ${zeile} zog ${w.x.id} für ${neu} — der Brief zieht nie eine andere Zeile (Täter scripts/lib/brief.cjs zugWahl)`); // prettier-ignore
        const nerv = zeile ? null : wahlNerv(w, neu);
        if (nerv) throw new Absage(nerv);
        const alle = zeilenAlle(S);
        if (!w) return { macher: neu, trocken: true, gehalten: alle.filter((y) => y.halter).length, ort: alle.filter((y) => y.ortHalter).length, fremd: alle.filter((y) => hier && y.geraet !== "beide" && y.geraet !== hier).length }; // prettier-ignore
        // ein Brief, der schon steht, bleibt: ein jüngerer begänne ein neues Leben (die Tür verwirft dann jedes Blatt des Laufs)
        if (!w.schon) WL.wortAnhaengen([zugBrief(neu, w.x, jetzt)]);
        // (platz2, A60) das Heim des Baums trägt das Leben, das der Zug beginnt — gezogen wie beim Namen erneut bestätigt
        if (baum && mutante !== "Heim bleibt") {
            const WB = require("./welt-boot.cjs");
            const h0 = WB.heimLesen(baum);
            const traegt = h0 && h0.macher === neu && Array.isArray(h0.schluessel) && h0.schluessel.includes(w.x.schluessel); // ein Fünf-Brief legte es schon (auch für die Familie)
            const h1 = traegt ? null : zugHeim(h0, neu, w.x, w.schon ? briefe[neu].um : jetzt);
            if (h1) WB.heimSchreiben(baum, h1);
        }
        // (platz8, A20) was der Koordinator bei jedem Start von Hand tippte, rechnet der Zug: das Erbe des Platzes und die Plätze daneben
        const lebend = (S.quellen && S.quellen.lebend) || [];
        const ortD = String(w.x.ort || "").match(ORT_DATEI) || [];
        return { macher: neu, x: w.x, schon: w.schon, um: w.schon ? briefe[neu].um : jetzt, beimNamen: !!zeile, baum, erbe: platzErbe(koepfe, neu), plaetze: plaetzeJetzt({ briefe, leben, koepfe, lebend, gefragt, ende }, neu, ortD, jetzt) }; // prettier-ignore
    }, schloss);
}
const zugText = (z) =>
    z.nein
        ? `DEIN ZUG BEIM NAMEN ${z.zeile} VERWEIGERT für ${z.macher}: ${z.nein} — der Brief zieht nie eine andere Zeile; sag es dem Koordinator mit \`wort --an koordinator "${z.zeile}: ${String(z.nein).slice(0, 80)}"\`` // prettier-ignore
        : z.trocken
          ? `DIE SCHLANGE IST TROCKEN für ${z.macher}: keine Zeile zu ziehen (gehalten ${z.gehalten} · Ort gehalten ${z.ort} · anderes Gerät ${z.fremd}) — es gibt nichts zu bauen: \`wort --an koordinator "trocken"\`, dann endest du` // prettier-ignore
          : [
                `DEIN ZUG${z.beimNamen ? " BEIM NAMEN" : ""}${z.schon ? " (schon gezogen)" : ""}: ${z.x.id} · ${z.x.buch} · ${z.x.titel}${z.x.ort ? ` · Ort ${z.x.ort}` : ""}${z.x.welt ? ` · Welt ${z.x.welt}` : ""}${z.x.pose ? ` · Pose ${z.x.pose} (\`bild\` ohne Pose und \`blick\` reisen selbst dorthin)` : ""} — belegt für ${z.macher} seit ${new Date(z.um).toTimeString().slice(0, 8)} (vorläufiger Brief im Wort-Strom, reist ≤ 15 s an jedes Gerät; ein späterer Zug derselben Zeile verweigert beim Namen). Werk, Welt und Pose trägt die Zeile in jeden Griff; die Landung verlangt das Bild-Paar gleicher Pose und die EINE Zahl „<Größe> <vorher> -> <nachher>“ im Betreff — kein Blatt ist Pflicht (platz5 A134)`, // prettier-ignore
                ...((z.x.erbe || []).length ? [`DAS ERBE DER ZEILE ${z.x.id} (${z.x.erbe.length} Läufe, der jüngste zuerst — sein Nachher ist dein Vorher, ein verworfener Pfad ist im E rot):`, ...z.x.erbe.slice(0, 4).map((l) => `- ${l.urteil} · ${l.macher}${l.kopf ? ` · Kopf ${l.kopf}` : ""} · ${l.zeile.slice(0, 300)}`)] : [`DAS ERBE DER ZEILE ${z.x.id}: kein früherer Lauf`]), // prettier-ignore
                ...(z.ratsche && z.ratsche.zeilen.length ? [`DIE RATSCHE DER ZEILE ${z.x.id} (der Stand des Vorgängers vom Ursprung, mit seinen Blättern):`, ...z.ratsche.zeilen] : (z.zweige || []).length ? [`DIE ZWEIGE DER ZEILE ${z.x.id} (ungelandeter Stand früherer Plätze — übernimm ihn, statt ihn neu zu bauen):`, ...zweigErbeZeilen(z.zweige, z.x.id, z.neu)] : []), // prettier-ignore
                ...ortZeilen(z.ort),
                ...laufAuftrag(z.x.erbe, z.x.id),
                // derselbe Kopf wie der jüngste Lauf der Zeile: DEIN LAUF trägt sein Offen schon — das Erbe des Platzes nennt nur Kopf und Lehre
                ...erbeZeilen(z.erbe && (z.x.erbe || []).some((l) => l.kopf && l.kopf === z.erbe.kopf) ? { ...z.erbe, offen: "", urteil: "" } : z.erbe, z.macher),
                ...plaetzeZeilen(z.plaetze, z.macher),
            ].join("\n");
// rein: DAS ERBE DES PLATZES (platz8, A20; bis hier tippte der Koordinator es in jeden Start: „ERBE dieses Platzes: <kopf> (…)“) — der jüngste
// Kopf der Linie, dessen Rumpf den Macher-Namen trägt (`<KLASSE> <macher>:` oder `SCHLANGE <macher>:`; ein frischer Platz trägt den Namen
// des alten), mit Betreff, Urteil, Offen, Lehre und Zeile → { kopf, ms, betreff, urteil, offen, lehre, zeilen } | null
const ERBE_PLATZ = Object.freeze({ zeichen: 360 });
function platzErbe(koepfe, macher, mutante = null) {
    if (!macher || mutante === "ohne Erbe") return null;
    const re = new RegExp(`^(?:SCHLANGE|LEHRE|GLIED|HALB|URTEIL|NUTZWERT|GRIFF) ${String(macher).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}: `, "m"); // prettier-ignore
    const k = [...(koepfe || [])].sort((a, b) => b.ms - a.ms).find((x) => re.test(String(x.rumpf || "")));
    if (!k) return null;
    const r = String(k.rumpf || "");
    const zeile = (kl) => ((new RegExp(`^${kl} ${macher}: (.*)$`, "m").exec(r) || [])[1] || "").slice(0, ERBE_PLATZ.zeichen);
    const offen = ((/^Offen:\s*(.*)$/m.exec(r) || [])[1] || "").slice(0, ERBE_PLATZ.zeichen);
    const schl = (SCHLANGE_RUMPF.exec(r) || [])[2] || "";
    return { kopf: String(k.h || "").slice(0, 10), ms: k.ms, betreff: r.split("\n")[0].slice(0, ERBE_PLATZ.zeichen), urteil: zeile("URTEIL").split(" · ").slice(0, 2).join(" · "), offen, lehre: zeile("LEHRE"), zeilen: schl.match(/[ABC]\d{1,4}[a-z]?(?=-[0-9a-f]{6})/g) || [] }; // prettier-ignore
}
const erbeZeilen = (e, macher) =>
    e
        ? [
              `DAS ERBE DES PLATZES ${macher} (sein letzter Kopf ${e.kopf}, ${new Date(e.ms).toTimeString().slice(0, 5)}${e.zeilen.length ? `, Zeile ${e.zeilen.join(" + ")}` : ""}): ${e.betreff}`,
              ...(e.urteil ? [`- Urteil: ${e.urteil}`] : []),
              ...(e.offen ? [`- Offen: ${e.offen}`] : []),
              ...(e.lehre ? [`- Lehre: ${e.lehre}`] : []),
          ]
        : [`DAS ERBE DES PLATZES ${macher}: kein Kopf der Linie binnen ${SCHLANGE_TAGE} Tagen trägt den Namen`];
// rein: DIE PLÄTZE JETZT (platz8, A20; bis hier tippte der Koordinator „NACHBARN: platz1 baut …, platz7 hält …“ aus dem STAND von Hand) — je
// lebendem Macher mit Brief (`zeileBelegt`-Regel: lebt binnen BELEGT.lebenMs, kein Kopf nach dem Brief) seine Zeilen, sein Baum und was er
// offen hält (Wunden-Blatt `lebend`) oder als Blob an einer Tür trägt (`gefragt` → akt.fremd); wer eine Datei des Orts `ortD` hält, TEILT
// DEINEN ORT und steht zuerst → [{ macher, zeilen, baum, offen, teilt }]
function plaetzeJetzt({ briefe = {}, leben = new Map(), koepfe = [], lebend = [], gefragt = [], ende = null }, neu, ortD = [], jetzt = Date.now(), mutante = null) {
    const o = [];
    for (const [m, b] of Object.entries(briefe || {})) {
        if (!/\d$/.test(m) || m === neu || !b || !b.fuenf || !(b.um <= jetzt)) continue;
        if (mutante !== "ohne Leben" && !lebtVon(leben, m, jetzt)) continue;
        if (endete(ende, m, b.um)) continue;
        if (kopfFrei(koepfe, m, b.um, ende, mutante)) continue;
        const B = (lebend || []).find((x) => x.name === m);
        const blobs = (gefragt || []).flatMap((k) => ((k.akt && k.akt.fremd) || []).filter((h) => macherVon(h.autor) === m).map((h) => h.datei));
        const offen = [...new Set([...((B && B.offen) || []).map((x) => x.d), ...blobs])].filter((d) => !/^[\w.-]+\.(?:txt|json)$/.test(d)); // die Ablage im Wurzelordner (<name>-msg.txt) ist kein Ort
        o.push({ macher: m, zeilen: zeileVon(b.fuenf.gesetz), baum: B ? path.basename(B.pfad) : null, offen, teilt: offen.filter((d) => ortD.includes(d)), geraet: platzGeraet(b), heim: (b.heim && b.heim.port) || null }); // prettier-ignore
    }
    return o.sort((a, b) => b.teilt.length - a.teilt.length || a.macher.localeCompare(b.macher));
}
const plaetzeZeilen = (L, neu) => [
    `DIE PLÄTZE JETZT (${L.length} lebende Macher mit Brief neben ${neu}; ein Platz, der deinen Ort teilt, steht zuerst — sprich ihn per \`wort --an <macher>\` an, bevor du dort schneidest):`, // prettier-ignore
    ...L.map((x) => `- ${x.teilt.length ? `TEILT DEINEN ORT ${x.teilt.join(", ")} · ` : ""}${x.macher}${x.zeilen.length ? ` · ${x.zeilen.join(" + ")}` : ""}${x.baum ? ` · Baum ${x.baum}` : ""}${x.offen.length ? ` · hält ${x.offen.slice(0, 5).join(", ")}${x.offen.length > 5 ? ` (+${x.offen.length - 5})` : ""}` : ""}`), // prettier-ignore
    // DIE REIHENFOLGE AN DER DATEI (platz6 10.12., A21; wait-die, Rosenkrantz 1978): AUSGECHECKT ordnet die Bäume nach ihrer ersten
    // Änderung — wer deinen Ort schon offen hält, begann vor dir und landet zuerst; der Wartende liest die Linie, nie ein Wort
    ...(L.some((x) => x.teilt.length) ? [`  REIHENFOLGE an deinem Ort: ${L.filter((x) => x.teilt.length).map((x) => `${x.macher} (${x.teilt.join(", ")})`).join(" · ")} begann vor dir — berühren sich eure Zeilen, landet er zuerst und du setzt danach vorwärts auf (\`git fetch origin; git rebase origin/welt\`) und rufst erneut; seine Landung steht auf der Linie, warte auf kein Wort`] : []), // prettier-ignore
];
// `--zeile <id>` (platz8, A20): aus `ctx.zeile` oder der Zeile des Rufs — scripts/werkbank.cjs reicht dem Brief nur benannte Flags weiter
// (ctx ≈ :23216), und die Datei hielt platz7 offen; die Kennung so, wie die Schlange sie schreibt (A20, B3c) oder eine Absage beim Namen
function zeileArg(ctx = {}, argv = process.argv) {
    const i = argv.indexOf("--zeile");
    const z = String(ctx.zeile || (i >= 0 ? argv[i + 1] || "" : "")).trim();
    if (!z && i < 0) return null;
    if (!/^[ABC]\d{1,4}[a-z]?$/.test(z)) throw new Absage(`brief --zeile: „${z}“ ist keine Kennung der Schlange (A20, B3c, C417 …)`);
    return z;
}
// rein: jede Zeile der Schlange, die nicht zu ist — die unter dem WIP-Deckel (A, B), die jenseits (`S.jenseits`) und jede offene Sprosse
// der Karte (C, die Tafel und `S.cWeiter`); Mutante „Deckel schneidet“
const zeilenAlle = (S, mutante = null) => [...((S && S.A) || []), ...((S && S.B) || []), ...(mutante === "Deckel schneidet" ? [] : (S && S.jenseits) || []), ...(mutante === "ohne C" ? [] : [...((S && S.C) || []), ...((S && S.cWeiter) || [])])]; // prettier-ignore
// die Ein- und Ausgabe um `heimWahl`: beide Türen fragen (`aktVon`, welt-boot.cjs), das Schloss als Absage, die Wahl in den Baum
// (platz1) `pruef(gefragt)` läuft mit den Antworten der Türen VOR der Heim-Datei — wirft sie, belegt der Platz nichts
// (platz7, A21) `gefragtVorab`: die Frage an beide Türen (`tuerenFragen`), die der Brief neben der Linie stellt
async function heimBestimmen({ aktVon, port, baum, neu, jetzt, ohneOrt = false, buch = null, belegt = null, fuenf = null, pruef = null, gefragtVorab = null, glied = () => {} }) {
    if (!port) return null;
    const gefragt = await (gefragtVorab || tuerenFragen({ aktVon, port }));
    glied("Heim-Frage");
    if (pruef) pruef(gefragt);
    const briefe = plaetzeBriefe(jetzt);
    glied("Heim-Briefe");
    const ortTuer = tuerVomOrt(fuenf, gefragt, path.basename(baum)); // (brief1) die Tür des Orts vor der Last
    const r = heimWahl(gefragt, briefe, neu, path.basename(baum), jetzt, (a) => platzTot(a, jetzt), ortTuer, HEIM.meister, tuerFolgtLinie);
    glied("Heim-Wahl");
    if (r.schloss.length) {
        const s = r.schloss[0];
        throw new Absage(`brief: den Baum ${path.basename(baum)} hält ${s.autor} (${s.buchstabe}, seit ${Math.round(s.seitS / 60)} min) — zwei Macher in einem Baum tauschen und landen einander fremde Blobs; ein freier Baum mit \`--baum <pfad>\`, oder ${s.autor} endet erst (\`schritt A\`)`); // prettier-ignore
    }
    if (!r.wahl) return { wahl: null, gefragt, text: `keine Tür antwortet und folgt der Linie — ${heimFolgtText(r)}${heimLastText(r.lasten)}` }; // prettier-ignore
    const wahl = { geraet: r.wahl.geraet, port: r.wahl.port, um: jetzt, macher: neu, ...(buch ? { buch } : {}), ...(belegt && belegt.zeilen.length ? { zeile: belegt.zeilen[0], zeilen: belegt.zeilen, schluessel: belegt.schluessel, ...(Array.isArray(belegt.soll) ? { soll: belegt.soll } : {}) } : {}), grund: heimGrund(r, ortTuer).slice(0, 400) }; // `buch` (tuer4): der Halter einer Zeile der Schlange
    // (tuer3) ein Brief ohne `--baum` aus dem Baum des Koordinators legt keinen Platz: dort arbeitet kein Macher (der Test-Brief des
    // Koordinators 8.12. stand als „Macher ohne Brief“ an der Tür, seine Heim-Datei im Folge-Baum AnazhRealm-mp)
    const ort = ohneOrt ? null : require("./welt-boot.cjs").heimSchreiben(baum, wahl);
    const nerv = heimNerv(r, ortTuer);
    // (A39) fern heißt: die Griffe der Welt gehen über die Hand — an ein anderes Gerät oder an die Tausch-Tür des Meister-Heims
    return { wahl, ort, gefragt, fern: !!r.wahl.host || require("./wort.cjs").heimTausch(r.wahl).geraet !== r.wahl.geraet, text: heimGrund(r, ortTuer) + (nerv ? ` · ${nerv}` : ""), amOrt: r.amOrt };
}

// DIE LAST OHNE BRIEF (tuer3; `werkbank.cjs brief last`): dieselbe Frage an beide Türen wie der Brief, ohne Platz und ohne Eintrag —
// je Tür die lebenden Macher und die Reihe, darunter beim Namen, wen erst der Platz (sein Agent) aus der Last nimmt
// beide Türen fragen (`aktVon`, welt-boot.cjs): die Kandidaten des Heims, je { geraet, host, port, akt | fehler } — EIN Griff für die Last-Tafel
// und die Schlange (platz1: ihr Halter einer Zeile und ihres Orts liest dieselben Antworten wie der Brief). Die Tür DIESES Geräts antwortet
// live; eine FREMDE Tür ist ihr Gedächtnis im Wunden-Blatt (A21, `tuerAusGedaechtnis`) — kein Ruf über den Raum, keine Wartezeit
async function tuerenFragen({ aktVon, port, jetzt = Date.now(), fremd }) {
    const WL = require("./wort.cjs");
    const hierName = WL.GERAETE[WL.geraetHier()] || WL.geraetHier();
    const kand = [{ geraet: hierName, host: null, port }, ...Object.entries(HEIM.geraete).filter(([g]) => g !== hierName && HEIM.geraete[hierName]).map(([g, p]) => ({ geraet: g, host: Object.keys(WL.GERAETE).find((h) => WL.GERAETE[h] === g), port: p }))]; // prettier-ignore
    const F = fremd || (kand.some((k) => k.host) ? fremdGedaechtnis() : {});
    return Promise.all(kand.map((k) => (k.host ? { ...k, ...tuerAusGedaechtnis(F[k.host] && F[k.host].akt, jetzt, k.geraet) } : aktVon(null, k.port, HEIM.aktMs).then((akt) => ({ ...k, akt }), (e) => ({ ...k, fehler: e.message }))))); // prettier-ignore
}
async function lastTafel({ aktVon, port, jetzt = Date.now() }) {
    const gefragt = await tuerenFragen({ aktVon, port });
    const briefe = plaetzeBriefe(jetzt);
    const tot = (a) => platzTot(a, jetzt);
    const mit = heimWahl(gefragt, briefe, "—", "—", jetzt, tot, null, HEIM.meister, tuerFolgtLinie);
    const ohne = heimWahl(gefragt, briefe, "—", "—", jetzt);
    const z = [`LAST ${heimLastText(mit.lasten)} → die Wahl ${mit.wahl ? `${mit.wahl.geraet} :${mit.wahl.port}` : "keine"}`];
    for (const k of ohne.lasten) {
        const weg = (k.macher || []).filter((a) => tot(a));
        z.push(`  ${k.geraet} :${k.port} — ${weg.length} tote Macher fallen aus der Last${weg.length ? ": " + weg.map((a) => `${a} (${platzLebt(platzVon(a, jetzt), jetzt).grund})`).join(" · ") : ""}`); // prettier-ignore
    }
    let alle = {};
    try {
        alle = JSON.parse(fs.readFileSync(WL.BRIEFE_ORT, "utf8")) || {};
    } catch {
        /* kein Brief an diesem Gerät */
    }
    z.push(ortTuerZeile(alle, jetzt));
    return z.join("\n");
}
// (brief1, rein) ORT ↔ TÜR: die Briefe des Brief-Buchs binnen `ORT_TUER_H` Stunden, deren Fächer eine Tür nennen (`tuerVomOrt`) — wie
// viele ihr Heim an einer anderen Tür haben, beim Namen: der Koordinator sieht den Platz am falschen Gerät, bevor die Mappe zerfällt
const ORT_TUER_H = 12;
function ortTuerZeile(alle, jetzt) {
    // (brief1) alle Briefe des Buchs — auch die, die der Wort-Strom von einem anderen Gerät brachte; der jüngste beim Namen zeigt, dass er reist
    const je = Object.entries(alle || {}).filter(([k, v]) => /\d$/.test(k) && v && v.fuenf && jetzt - (v.um || 0) < ORT_TUER_H * 3600e3); // prettier-ignore
    const mit = je.filter(([, v]) => v.heim && v.heim.geraet).map(([k, v]) => ({ k, heim: String(v.heim.geraet), t: tuerVomOrt(v.fuenf) })).filter((x) => x.t); // prettier-ignore
    const falsch = mit.filter((x) => x.heim.toLowerCase() !== x.t.geraet.toLowerCase());
    const j = je.sort((a, b) => b[1].um - a[1].um)[0];
    return `ORT ↔ TÜR · ${je.length} Briefe binnen ${ORT_TUER_H} h${j ? ` (der jüngste ${j[0]} vor ${Math.round((jetzt - j[1].um) / 60e3)} min)` : ""}, ${mit.length} mit Heim nennen eine Tür, ${falsch.length} mit Heim an einer anderen${falsch.length ? ": " + falsch.map((x) => `${x.k} (Heim ${x.heim}, ${x.t.grund})`).join(" · ") : ""}`; // prettier-ignore
}
// DIE SCHLANGE ZIEHT SICH SELBST (tuer4; Radeon-Schlange 8.12. Zeile 1: „heute zieht sie nur der Koordinator von Hand, und das kann
// vergessen gehen — Belichtung k stand am 7.12. als ‚kommt nach‘ und ist am 8.12. noch offen“): der Abschnitt `## SCHLANGE` des EINEN
// Plan-Blatts (origin/koordination:PLAN.md) trägt je Zeile `- A3 · <buch> · <titel> · Ort <datei> · Sprosse <leiter> S<n> | — · Gerät
// radeon|omen|beide` — A die Aufträge, B die nie eingefädelten Themen; C ist nie von Hand: die nächsten ungebuchten Sprossen der Wortliste
// (origin/punkte-maschine:plan/worte.json, `naechste` und nicht `gebucht`, die mit Maß-Wort zuerst). Halter einer Zeile ist der lebende
// Platz desselben Buchs an ihrem Gerät (die Heim-Datei trägt `buch`, welt-boot `plaetzeLesen` — dieselbe Quelle wie die Kacheln), sonst
// frei. Band: Kanban (Anderson 2010) — eine Spalte trägt ein WIP-Limit, gezogen wird oben, nie geschoben. (rein) → { A, B, C, fehlt, vor }
const SCHLANGE = Object.freeze({ A: 10, B: 10, C: 5 });
const SCHLANGE_TAGE = 14; // so weit zurück liest die Schlange die Köpfe der Linie, die eine Zeile schließen
// (brief2) hinter „Ort <datei>“ stehen Felder, getrennt mit „·“: `Sprosse <leiter> S<n>`, `Gerät radeon|omen|beide` (Pflicht), „—“ — und
// was die Hand des Koordinators dazuschrieb (`notiz`: „halb 40cff2c0 …“, „erfüllt …“, ein Halter-Name), vor oder nach „Gerät“. Die Notiz
// wird nie als Stand gelesen: Belegung und Schluss rechnen `zeileVon` und `schliesseZeile`. Bis hier fiel jede Zeile mit Notiz als „liest
// sich nicht“ (9.12. 03:2x: A0–A10 und B8, 12 von 23 — die ganze A-Spalte war unsichtbar, A11 stand als einzige). Der Titel läuft bis
// zum ersten „· Ort“ (B8 trägt „BILD_SCHEIBE · GPU_SCHEIBE“ im Titel)
// (platz8, A20; Fund des Koordinators 9.12.: A23 und B13 lasen sich nicht — „Ort  pfad   mehr Worte“ ohne „·“ — und `brief --zeile` sagte nur
// „steht nicht in der SCHLANGE“): Worte hinter dem Pfad ohne „·“ sind Notiz; was dann noch bricht, nennt `schlangeBruch` beim Feld
const SCHLANGE_ZEILE = /^-\s*([AB])(\d+[a-z]?)\s*·\s*([a-z][\w-]*)\s*·\s*(.+?)\s*·\s*Ort\s+(\S+)\s*(?:·?\s*(.*))?$/i; // prettier-ignore
// rein: die Stelle der Form, an der eine Zeile der Schlange bricht → Text
function schlangeBruch(z) {
    if (!/^-\s*[AB]\d+[a-z]?\s*·/i.test(z)) return "die Kennung A<n>/B<n> mit „·“ fehlt am Anfang";
    if (!/^-\s*[AB]\d+[a-z]?\s*·\s*[a-z][\w-]*\s*·/i.test(z)) return "das Buch hinter der Kennung fehlt — ein Wort in Kleinbuchstaben, dann „·“";
    if (!/·\s*Ort\s+\S/i.test(z)) return "das Feld „· Ort <datei>“ hinter dem Titel fehlt";
    return "die Form „- A1 · <buch> · <titel> · Ort <datei> · Gerät radeon|omen|beide“ trägt sie nicht";
}
// DIE ZEILE, WIE DER KOORDINATOR SIE SCHREIBT (platz5, A134 Kopf 7; Koordinator 14.12.: A140 las sich zweimal nicht — erst
// „· **kern (Uhr) ·“, dann „…fallen.) ORT stamm/dirigent-takt.js“ ohne „·“): rein, die Zeile → die Form der Schlange. Fett fällt,
// eine Klammer hinter dem Buch fällt (ein einzelnes „**“ wie im Glob „scripts/**“ bleibt), „Ort“/„ORT“ vor einem Pfad (mit „/“ oder „.“) ist das Feld auch ohne „·“. Was einen Sinn
// trägt (das Gerät), errät sie nie: es fehlt beim Namen, und der Schub des PLAN nennt die Zeile (scripts/hooks/pre-push.cjs planBruch).
// Eine gestrichene Zeile („- ~~A17~~ GEFALLEN …“) ist gefallen, kein Bruch → null. Mutante „Form streng“: die Zeile bleibt roh.
function schlangeNorm(z, mutante = null) {
    if (/^-\s*~~[AB]\d+[a-z]?~~/i.test(z)) return mutante === "Form streng" ? z : null;
    if (mutante === "Form streng") return z;
    let s = z.replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, "$1").replace(/^(-\s*[AB]\d+[a-z]?\s*·\s*[a-z][\w-]*)\s*\([^)·]*\)\s*·/i, "$1 ·");
    if (!/·\s*Ort\s+\S/i.test(s)) s = s.replace(/\s+Ort\s+(?=[\w.-]*\/[\w./-]*|[\w/-]+\.[a-z]{1,5}\b)/i, " · Ort ");
    return s;
}
// rein: die Felder hinter „Ort“ → { sprosse, geraet (null: die Zeile liest sich nicht), notiz }
function schlangeFelder(rest) {
    // A53: der Welt-Ort einer Zeile ist ein Feld (Welt <seed>, Pose px,py,pz>lx,ly,lz), nie Notiz — blick/bild stellen ihn selbst.
    // A133: das Werk der Zeile ist ein Feld (Werk <entwurf>, artifacts/entwurf/<g>) — studio/reihe stellen es neben seine Referenz
    const o = { sprosse: null, geraet: null, welt: null, pose: null, werk: null, notiz: [] };
    for (const f of String(rest || "").split(/\s*·\s*/).map((x) => x.trim()).filter(Boolean)) {
        const g = /^Gerät\s+(radeon|omen|beide)\b\s*(.*)$/i.exec(f);
        const s = /^Sprosse\s+(.+)$/.exec(f);
        const w = /^Welt\s+(\S+)$/.exec(f);
        const p = /^Pose\s+(-?[\d.]+(?:,-?[\d.]+){2}>-?[\d.]+(?:,-?[\d.]+){2})$/.exec(f);
        const k = /^Werk\s+([a-z0-9][\w-]*)$/.exec(f);
        if (k && !o.werk) o.werk = k[1];
        else if (w && !o.welt) o.welt = w[1];
        else if (p && !o.pose) o.pose = p[1];
        else if (g && !o.geraet) (o.geraet = g[1].toLowerCase()), g[2] && o.notiz.push(g[2]);
        else if (s && !o.sprosse && !o.geraet) o.sprosse = s[1].trim();
        else if (!/^[—-]$/.test(f)) o.notiz.push(f);
    }
    return { ...o, notiz: o.notiz.join(" · ") || null };
}
// DAS FELD „OHNE WELT“ DER ZEILE (werkzeug2 13.12., Schlange A87; Shingo 1986, Zero Quality Control: Quell-Prüfung an 100 % der Stücke
// an der Station, wo der Fehler entsteht — hier der Brief, nicht erst `lande`): ein Feld ist ein Stück zwischen „ · “ (Weißraum beidseits,
// vor oder hinter „Ort“), das mit „ohne Welt“ / „keine Welt“ BEGINNT, dahinter „:“, „(“, „—“ oder nichts → der Text des Felds, sonst null.
// „ohne Weltbild-Zwang“, „ohne Welt-Feld“, „…, ohne Welt: …“ mitten im Stück und das zitierte „„· ohne Welt…“ sind kein Feld — rein
function zeileOhneWelt(...teile) {
    for (const f of teile.map((t) => String(t || "")).join(" · ").split(/\s+·\s+/)) {
        const m = /^(?:ohne|keine) Welt(?![\wäöüß-])\s*(.*)$/i.exec(f.trim());
        const t = m && (/^\(.*\)$/.test(m[1].trim()) ? m[1].trim().slice(1, -1) : m[1].replace(/^[:—–-]\s*/, "")).trim();
        if (m) return t || "ohne Welt";
    }
    return null;
}
// rein: das Feld der Zeile, die der Brief belegt (`--zeile` zuerst, sonst die erste belegte) — die Mutante „Feld überhört“ trägt es nicht
const briefOhneWeltZeile = (S, zeile, belegt, mutante = null) => {
    if (mutante === "Feld überhört") return null;
    const id = zeile || ((belegt && belegt.zeilen) || [])[0];
    const x = id ? zeilenAlle(S).find((z) => z.id === id) : null;
    return (x && x.ohneWelt) || null;
};
// DIE ZEILE FOLGT AUS DEM BRIEF, DER SCHLUSS AUS DER LANDUNG (brief2 9.12., Schlange A10; Gesetz: „Belegung und Schluss einer Zeile sind
// eine Funktion aus Brief (nennt Zeile) und Landung (Kopf auf welt), kein Eintrag von Hand“). Bis hier hielt jeder lebende Platz eines
// Buchs die oberste freie Zeile seines Buchs, auch wenn sein Brief eine andere nannte (falsch belegt A1/A2), und geschlossen hat nur die
// Hand des Koordinators per Plumbing-Commit an PLAN.md. Band: GitHub Docs „Linking a pull request to an issue“ (2024) — das Ticket
// schließt beim Merge in den Standard-Zweig, nur wenn der Text es mit einem von 9 Schlüsselwörtern NENNT; Anderson 2010 (Kanban): eine
// Karte ist belegt, solange ein Ticket sie trägt.
// Der Schlüssel einer Zeile ist `S-<id>-<sha1(titel)[0,6]>` — derselbe Name wie Groks Punkt (scripts/lib/referenz.cjs `reiheAusBacklog`):
// wird eine Kennung mit neuem Titel wieder vergeben, schließt kein alter Kopf die neue Zeile.
const schlangeSchluessel = (x) => `S-${x.id}-${require("crypto").createHash("sha1").update(String(x.titel)).digest("hex").slice(0, 6)}`; // prettier-ignore
// `zeileVon` (rein, die Zeilen, die ein Brief NENNT) steht in scripts/lib/platz-leben.cjs neben `briefeJetzt` — der Kopf der Worte liest sie
// rein: die Zeile des Rumpfs, die `lande` schreibt — `SCHLANGE <macher>: S-A10-1a2b3c · …` (die Schlüssel aus der Heim-Datei des Platzes)
// DIE KARTE DES ORTS (platz7 10.12., Schlange A24a; Koordinator, Tor 1: „der Brief nennt je Datei Zeile und Spanne“): an 6 Läufen trug
// der Read 23–41 % des Wuchses des Kontexts, davon „Read lang“ (ein Stück über 60 Zeilen, scripts/lib/haushalt.cjs kontextLast) 8–20 % —
// der Macher las seinen Ort ganz, um ihn zu finden, und jeder folgende Ruf las es neu. Die Karte nennt je Datei der Zeile 5 die
// Deklarationen der obersten Ebene (Überschriften in .md) mit Spanne von–bis, die Namen der fünf zuerst, dann die größten: der Read trifft
// mit offset/limit. Quelle: Anthropic 2025, Context management — 84 % weniger Tokens in 100 Zügen ohne alte Antworten der Werkzeuge.
// Rein: (Text, Worte der fünf) → { zeilen, text, weg, brach } · der Nerv: jede Spanne liegt in der Datei und überlappt die nächste nicht
const KARTE = Object.freeze({ max: 6, dateien: 3, minZeilen: 5, konstanten: 4 }); // je Datei ≈ 170 Zeichen: der Brief bleibt ≤ BRIEF_MAX
// (platz8, A24a) DIE SPANNEN EINES TEXTS (rein): bis hier sah die Karte nur Spalte 0 — in stamm/dirigent-ankunft.js (eine Klasse, 2 Deklarationen
// auf 2 000 Zeilen) suchte der Macher seine Methoden mit `Grep "^    _[A-Za-z]+\("` und las sie in Stücken (A17 und B9 10.12.: 87 Rufe bis zum I,
// dieselbe Datei 5- bis 9-mal). Jetzt: Spalte 0 (function, class, const/let/var, # Überschrift) UND Einrückung 4 (function, Methode); eine Deklaration
// der Spalte 0 reicht bis zur nächsten der Spalte 0 (sie umschließt ihre Methoden), eine der Einrückung 4 bis zur nächsten überhaupt.
// Quelle: Yang et al. 2024, SWE-agent (NeurIPS) Tab. 3 — Fenster 30 Z. löst 14,3 %, 100 Z. 18,0 %, die ganze Datei 12,7 %: der Ort als EIN Stück
const DEKL0 = /^(?:(?:export\s+)?(?:async\s+)?function\*?\s+([\w$]+)|(?:export\s+)?class\s+([\w$]+)|(?:export\s+)?(?:const|let|var)\s+([\w$]+)\s*=|#{1,3}\s+(.{1,40}))/; // prettier-ignore
const DEKL4 = /^ {4}(?:(?:async\s+)?function\*?\s+([\w$]+)\s*\(|(?:(?:static|async|get|set)\s+)*\*?([\w$]+)\s*\([^)]*\)\s*\{\s*$)/;
const DEKL_NICHT = /^(?:if|for|while|switch|catch|return|function|else|do|try|with|typeof|new|await|super)$/;
function deklSpannen(text, mutante = null) {
    const z = String(text || "").split("\n");
    const d = [];
    z.forEach((l, i) => {
        const m = DEKL0.exec(l) || DEKL4.exec(l);
        const name = m ? String(m[1] || m[2] || m[3] || m[4] || "").trim() : "";
        if (name && !DEKL_NICHT.test(name)) d.push({ name, von: i + 1, tief: l.startsWith(" ") });
    });
    d.forEach((x, i) => {
        const n = d.slice(i + 1).find((y) => x.tief || !y.tief);
        x.bis = mutante === "Spanne kippt" && i === 0 ? z.length + 1 : n ? n.von - 1 : z.length;
        x.huelle = !x.tief && d.some((y) => y.tief && y.von > x.von && y.von <= x.bis);
    });
    return { zeilen: z.length, d };
}
// rein: die innerste Spanne um Zeile n (eine Methode vor ihrer Klasse) | null
const spanneUm = (d, n) => d.filter((x) => x.von <= n && n <= x.bis).sort((a, b) => b.von - a.von)[0] || null;
// rein: (Text, Worte der fünf, Treffer „name@von“→n) → { zeilen, text, weg, brach } — gewählt werden die Treffer des Erbes, dann die genannten
// Namen, dann die größten Blätter (eine Hülle nur, wenn sie getroffen oder genannt ist) · der Nerv: jede Spanne liegt in der Datei, keine
// überlappt die nächste derselben Tiefe
// (ankunft2, A24a) DER ORT IN BLÖCKEN (rein): der Zug nannte je Funktion eine Spanne, und der Macher las jede für sich — B3d 10.12. las
// koerper-leib 613–1107 in 8 Reads (12 Nachbar-Funktionen), A16 _bewohnerKoerperAlle zweimal; eine Spanne über 2 000 Zeilen (hilfeBefehl)
// las niemand ganz. Jetzt: Spannen, die ≤ luecke auseinander liegen und zusammen ≤ max bleiben, sind EIN Block = EIN Read; eine Spanne über
// max trägt nur die Fenster um ihre Zeilen des Erbes (stellen). Quelle: Yang et al. 2024, SWE-agent Tab. 3 — Fenster 100 Z. 18,0 %, 30 Z.
// 14,3 %, die ganze Datei 12,7 %: das Band EIN Read 30–300 Zeilen. Rein: (Spannen {name, von, bis, n?, ruft?}, stellen?) → [{ von, bis, namen }]
// luecke = ein Fenster (100 Z. ≈ 1,5 k Tokens): eine Lücke darunter mitzulesen kostet weniger als ein Ruf mehr, der den ganzen Kontext neu liest
const BLOCK = Object.freeze({ max: 300, luecke: 100, vor: 20, nach: 80 });
function ortBloecke(spannen, stellen = null) {
    const s = [];
    for (const x of spannen) {
        const at = x.bis - x.von + 1 > BLOCK.max && stellen ? stellen.get(`${x.name}@${x.von}`) || [] : [];
        if (at.length) for (const n of at) s.push({ ...x, von: Math.max(x.von, n - BLOCK.vor), bis: Math.min(x.bis, n + BLOCK.nach) });
        else s.push(x);
    }
    const B = [];
    for (const x of s.sort((a, b) => a.von - b.von || b.bis - a.bis)) {
        const b = B[B.length - 1];
        const name = `${x.ruft ? "→" : ""}${x.name}${x.n ? ` (${x.n})` : ""}`;
        if (b && (x.von <= b.bis || (x.von - b.bis - 1 <= BLOCK.luecke && Math.max(b.bis, x.bis) - b.von + 1 <= BLOCK.max))) {
            b.bis = Math.max(b.bis, x.bis);
            if (!b.namen.includes(name)) b.namen.push(name);
        } else B.push({ von: x.von, bis: x.bis, namen: [name] });
    }
    return B;
}
const blockText = (B) => B.map((b) => `${b.von}–${b.bis}${b.bis - b.von + 1 > BLOCK.max ? ` (${b.bis - b.von + 1} Z.: wo <wort>)` : ""}: ${b.namen.join(" · ")}`).join(" | "); // prettier-ignore
// (ankunft2, A24a) WO STEHT EIN WORT (rein): außerhalb des Orts fand der Macher eine Stelle per Grep (eine Zeile), riet ein limit von 12–40
// und las nach (A21: werkbank 18600 zweimal, git-frage in 4 Stücken; 30 von 46 Reads vor dem I). (Text, Wort) → die Blöcke der innersten
// Spannen um jeden wörtlichen Treffer (über max: das Fenster um ihn) — der Griff `werkbank.cjs wo <wort> [datei]` druckt sie
function woSpannen(text, wort) {
    const { zeilen, d } = deklSpannen(text);
    const w = String(wort || "");
    const sp = [];
    if (w)
        String(text || "")
            .split("\n")
            .forEach((l, i) => {
                if (!l.includes(w)) return;
                const s = spanneUm(d, i + 1);
                const lang = !s || s.bis - s.von + 1 > BLOCK.max;
                sp.push(lang ? { name: s ? s.name : `Z.${i + 1}`, von: Math.max(s ? s.von : 1, i + 1 - BLOCK.vor), bis: Math.min(s ? s.bis : zeilen, i + 1 + BLOCK.nach) } : { name: s.name, von: s.von, bis: s.bis }); // prettier-ignore
            });
    return { zeilen, treffer: sp.length, bloecke: ortBloecke(sp) };
}
// der Griff `werkbank.cjs wo <wort> [datei …]` (liest git): ohne Datei die Code-Dateien, die das Wort wörtlich tragen (höchstens 6) → je Datei die Blöcke
function woBefehl(root, args) {
    const [wort, ...dateien] = (args || []).filter((a) => !String(a).startsWith("--"));
    if (!wort) return console.log("wo <wort> [datei …] — je Datei die Blöcke (von–bis: Funktionen) der Spannen um jeden wörtlichen Treffer: EIN Read je Block"); // prettier-ignore
    let D = dateien.map((d) => String(d).replace(/\\/g, "/"));
    if (!D.length) {
        try {
            D = require("child_process").execFileSync("git", ["-C", root, "grep", "-l", "-F", "-e", wort, "--", "*.js", "*.cjs", "*.mjs", "*.ts", "*.ps1"], { encoding: "utf8", windowsHide: true, stdio: ["ignore", "pipe", "ignore"] }).split("\n").filter((d) => d && !ORT_ERBE.nie.test(d)); // prettier-ignore
        } catch {
            D = [];
        }
    }
    if (!D.length) return console.log(`wo: „${wort}“ steht in keiner Code-Datei`);
    for (const d of D.slice(0, 6)) {
        const p = path.join(root, d);
        if (!fs.existsSync(p)) { console.log(`- \`${d}\` fehlt`); continue; } // prettier-ignore
        const w = woSpannen(fs.readFileSync(p, "utf8"), wort);
        if (w.treffer) console.log(`- \`${d}\` ${w.zeilen} Z., ${w.treffer} Treffer, ${w.bloecke.length} Read${w.bloecke.length === 1 ? "" : "s"}: ${blockText(w.bloecke.slice(0, 8))}${w.bloecke.length > 8 ? ` · +${w.bloecke.length - 8}` : ""}`); // prettier-ignore
    }
    if (D.length > 6) console.log(`· +${D.length - 6} Dateien: ${D.slice(6, 12).join(" · ")}`);
}
function ortKarte(text, worte = "", mutante = null, treffer = null, stellen = null) {
    const { zeilen, d } = deklSpannen(text, mutante);
    const gross = d.filter((x) => x.bis - x.von + 1 >= KARTE.minZeilen);
    const w = String(worte || "");
    const T = treffer || new Map();
    const t = (x) => T.get(`${x.name}@${x.von}`) || 0;
    const getroffen = gross.filter((x) => t(x) > 0).sort((a, b) => t(b) - t(a));
    const wort = (n) => new RegExp(`(?:^|[^\\w$])${n.replace(/[$]/g, "\\$")}(?![\\w$])`).test(w); // als ganzes Wort: „a“ steht in jedem Titel
    const genannt = gross.filter((x) => !getroffen.includes(x) && /^[\w$]+$/.test(x.name) && wort(x.name));
    // mit Treffern (der Zug) nur, was das Erbe oder die Zeile nennt: ein Füller von 2 000 Zeilen lädt zum Lesen ein, nicht zum Finden
    const rest = treffer ? [] : gross.filter((x) => !getroffen.includes(x) && !genannt.includes(x) && !x.huelle && !/selbsttest/i.test(x.name)).sort((a, b) => b.bis - b.von - (a.bis - a.von)); // prettier-ignore
    const wahl = [...getroffen, ...genannt, ...rest].slice(0, KARTE.max).sort((a, b) => a.von - b.von);
    // mit Treffern auch die Nachbarn: was die gewählten Spannen rufen (B9 10.12.: 12 von 16 Reads neben dem Erbe lagen in sichtTon, sollTon,
    // _verbandSicht — gerufen aus tonUebertrag; der Macher fand sie per Grep, je eine Runde)
    const zl = treffer ? String(text || "").split("\n") : [];
    const namen = new Map(gross.filter((x) => !wahl.includes(x) && !x.huelle).map((x) => [x.name, x]));
    const ruf = new Map();
    for (const x of treffer ? wahl : []) for (const m of zl.slice(x.von - 1, x.bis).join("\n").matchAll(/([\w$]+)\s*\(/g)) { const y = namen.get(m[1]); if (y) ruf.set(y, (ruf.get(y) || 0) + 1); } // prettier-ignore
    const nachbarn = [...ruf].sort((a, b) => b[1] - a[1]).slice(0, KARTE.max).map(([y]) => y).sort((a, b) => a.von - b.von);
    const brach = wahl.find((x, i) => { const n = wahl.slice(i + 1).find((y) => y.tief === x.tief); return x.von > x.bis || x.bis > zeilen || (n && x.bis >= n.von); }); // prettier-ignore
    const B = ortBloecke([...wahl.map((x) => ({ name: x.name, von: x.von, bis: x.bis, n: t(x) })), ...nachbarn.map((x) => ({ name: x.name, von: x.von, bis: x.bis, ruft: true }))], stellen); // prettier-ignore
    // ein Block nur aus Gerufenen ist Nachschlagen, kein Read des Orts: er steht hinter „ruft“, ein Name je Spanne
    const kern = B.filter((b) => b.namen.some((n) => !n.startsWith("→")));
    const nur = B.filter((b) => !kern.includes(b)).map((b) => `${b.namen.map((n) => n.slice(1)).join(" · ")} ${b.von}–${b.bis}`);
    // (platz5, A134 Kopf 6) die Konstanten am Ort: vier Läufe suchten vor dem ersten Edit 51-mal im Code, das häufigste Ziel war die Zeile
    // einer GROSS geschriebenen Konstante, die der Ort liest und anderswo setzt (KRUME_…, BAUER_BLICK, …) — die Karte nennt sie mit Zeile
    const defs = new Map();
    zl.forEach((z, i) => { const m = /^\s*(?:export\s+)?(?:const|let|var)\s+([A-Z][A-Z0-9_]{2,})\s*=/.exec(z); if (m && !defs.has(m[1])) defs.set(m[1], i + 1); }); // prettier-ignore
    const drin = (n) => kern.some((b) => n >= b.von && n <= b.bis);
    const kon = new Map();
    // gezählt nur in den Spannen des Werks (ein Selbsttest liest jede Konstante der Datei), die meist gelesenen zuerst
    const werkSp = wahl.filter((x) => !/selbsttest/i.test(x.name));
    for (const b of mutante === "ohne-konstanten" ? [] : werkSp) for (const m of zl.slice(b.von - 1, b.bis).join("\n").matchAll(/\b([A-Z][A-Z0-9_]{2,})\b/g)) { const z = defs.get(m[1]); if (z && !drin(z)) kon.set(m[1], [z, ((kon.get(m[1]) || [])[1] || 0) + 1]); } // prettier-ignore
    const konst = [...kon].sort((a, b) => b[1][1] - a[1][1] || a[1][0] - b[1][0]).slice(0, KARTE.konstanten).sort((a, b) => a[1][0] - b[1][0]).map(([n, [z]]) => `${n} ${z}`); // prettier-ignore
    return { zeilen, reads: kern.length, konst: konst.join(" · "), text: blockText(kern) + (nur.length ? `${kern.length ? " · " : ""}ruft ${nur.join(" · ")}` : ""), weg: gross.length - wahl.length - nachbarn.length, brach: brach ? `ortKarteHaelt: ${brach.name} ${brach.von}–${brach.bis} bei ${zeilen} Zeilen` : null }; // prettier-ignore
}
// (platz8, A24a) DER ORT AUS DEM ERBE (rein): die Zeile der Schlange nennt ihren Ort von Hand, und an A17 wie B9 lag er daneben — der Macher
// suchte. Das Erbe der Zeile kennt ihn: die Zeilen, die ihre Köpfe schrieben. (`git show -U0` der Köpfe, Texte an origin/welt) → je Datei die
// Spannen, in denen die hinzugefügten Zeilen HEUTE stehen (wörtlich gesucht: eine Zeile über 12 Zeichen, die höchstens 3-mal vorkommt)
const ORT_ERBE = Object.freeze({ zeichen: 12, mehrfach: 3, dateien: 3, koepfe: 4, nie: /(?:^|\/)(?:artifacts|referenz|vendor|docs)\/|\.(?:md|json|txt|csv)$/ }); // prettier-ignore
function ortAusErbe(diff, texte) {
    const plus = new Map();
    let d = null;
    for (const z of String(diff || "").split("\n")) {
        if (z.startsWith("+++ ")) d = z.startsWith("+++ b/") && !ORT_ERBE.nie.test(z.slice(6)) ? z.slice(6) : null;
        else if (d && z.startsWith("+") && z.trim().length > ORT_ERBE.zeichen) (plus.get(d) || plus.set(d, []).get(d)).push(z.slice(1).trim()); // prettier-ignore
    }
    const aus = [];
    for (const [datei, zeilen] of plus) {
        const t = texte.get(datei);
        if (t == null) continue;
        const wo = new Map();
        String(t).split("\n").forEach((l, i) => { const k = l.trim(); if (k.length > ORT_ERBE.zeichen) (wo.get(k) || wo.set(k, []).get(k)).push(i + 1); }); // prettier-ignore
        const { d: D } = deklSpannen(t);
        const treffer = new Map();
        const stellen = new Map(); // die Zeilen des Erbes je Spanne: eine Spanne über BLOCK.max wird nur um sie gelesen
        let n = 0;
        for (const k of new Set(zeilen)) {
            const at = wo.get(k);
            if (!at || at.length > ORT_ERBE.mehrfach) continue;
            n++;
            const s = spanneUm(D, at[0]);
            if (!s) continue;
            const key = `${s.name}@${s.von}`;
            treffer.set(key, (treffer.get(key) || 0) + 1);
            (stellen.get(key) || stellen.set(key, []).get(key)).push(at[0]);
        }
        if (n) aus.push({ datei, text: t, n, treffer, stellen });
    }
    return aus.sort((a, b) => b.n - a.n).slice(0, ORT_ERBE.dateien);
}
// (platz7, A28) DIE ZWEIGE DER ZEILE: ein Platz, der endet, lässt seinen Stand auf `<platz>-<zeile>` stehen; endet seine Pacht, übernimmt der
// Nächste den Stand statt ihn neu zu bauen (Gray & Cheriton 1989, SOSP: Pacht 10 s, nach Ablauf erbt der nächste Halter) — bis hier las der
// Brief nur die Linie, fünf Zeilen liefen doppelt (10.12.). Rein: `text` = for-each-ref (Name · Baum · Zeit · Betreff),
// `plusVon(zweig)` = Köpfe des Zweigs, deren Betreff nicht auf der Linie steht; ein gelandeter Zweig (0) schweigt, ein Zweig älter als
// ZWEIG_TAGE ist Geschichte (die Pacht der Zeile lief längst ab, ihr Erbe trägt die Schlange)
const ZWEIG_TAGE = 4;
function zweigeAus(text, id, plusVon, jetzt = Date.now(), baumVon = () => null) {
    const m = new RegExp(`^([a-z][a-z-]{0,38}\\d+)-${String(id).replace(/[^A-Za-z0-9]/g, "")}$`, "i");
    const aus = [];
    for (const z of String(text || "").split("\n")) {
        const [zweig, um, ...betreff] = z.split("\t");
        const t = m.exec(zweig || "");
        if (!t || !(jetzt - Number(um) * 1000 < ZWEIG_TAGE * 864e5)) continue;
        const vor = plusVon(zweig);
        if (vor > 0) aus.push({ zweig, platz: t[1], vor, baum: baumVon(zweig) || null, um: Number(um) * 1000 || 0, betreff: betreff.join("\t").slice(0, 120) });
    }
    return aus.sort((a, b) => b.um - a.um).slice(0, 4);
}
function zweigeDerZeile(root, id, spitze = "origin/welt") {
    if (!/^[A-Za-z]\d+[a-z]?$/.test(String(id || ""))) return [];
    const git = (a) => { try { return require("child_process").execFileSync("git", ["-C", root, ...a], { encoding: "utf8", windowsHide: true, maxBuffer: 1 << 24, stdio: ["ignore", "pipe", "ignore"] }); } catch { return ""; } }; // prettier-ignore
    const muster = [...new Set([id, id.toUpperCase(), id.toLowerCase()])].map((v) => `refs/heads/*-${v}`);
    // ohne %(ahead-behind) (0,9 s je Ruf auch ohne Treffer), ohne %(worktreepath) (0,75 s) und ohne `git cherry` (rechnet jeden Patch der
    // Linie seit der Gabel: 19 s an C51, 10.12.) — die Landung trägt den Betreff des Kopfs unverändert, EIN Log der Linie seit der Pacht
    // entscheidet für alle Zweige; ohne Namens-Treffer kostet die Zeile einen Ruf (0,3 s)
    // erst die Namen (0,24 s), Datum und Betreff nur an Treffern (das Datum-Atom kostet 0,5 s auch ohne Treffer, 10.12.)
    const namen = git(["for-each-ref", "--format=%(refname)", ...muster]).split("\n").filter(Boolean);
    if (!namen.length) return [];
    const kurz = namen.map((n) => n.replace(/^refs\/heads\//, ""));
    const kopf = git(["show", "-s", "--format=%ct%x09%s", ...namen]).split("\n");
    const text = kurz.map((z, i) => `${z}\t${kopf[i] || ""}`).join("\n");
    // die Köpfe aller Treffer vor der Linie in EINEM Log (%S nennt den Zweig), der Betreff der Linie seit der Pacht nur, wenn einer vorn liegt
    const vorn = new Map();
    for (const l of git(["log", "--no-merges", "--source", "--format=%S%x09%s", "-n", "200", ...namen, `^${spitze}`]).split("\n")) { const [q, ...s] = l.split("\t"); const z = String(q || "").replace(/^refs\/heads\//, ""); if (z) vorn.set(z, [...(vorn.get(z) || []), s.join("\t")]); } // prettier-ignore
    let linie = null, baeume = null; // prettier-ignore
    const betreffe = () => linie || (linie = new Set(git(["log", "--no-merges", "--format=%s", `--since=${ZWEIG_TAGE + 2} days ago`, spitze]).split("\n"))); // prettier-ignore
    const baumVon = (zweig) => (baeume || (baeume = new Map([...git(["worktree", "list", "--porcelain"]).matchAll(/^worktree (.+)\n(?:[^\n]+\n)*?branch refs\/heads\/(.+)$/gm)].map((t) => [t[2], t[1]]))), baeume.get(zweig) || null); // prettier-ignore
    return zweigeAus(text, id, (zweig) => (vorn.get(zweig) || []).filter((s) => s && !betreffe().has(s)).length, Date.now(), baumVon); // prettier-ignore
}
// die Zeilen im Brief: je Zweig der Platz, die Köpfe ohne Landung, der Baum und der Start für den nächsten Macher
function zweigErbeZeilen(zweige, id, neu = "<name>") {
    return (zweige || []).map((z) => `- UNGELANDET · ${z.platz} · Zweig ${z.zweig} (${z.vor} Köpfe nicht auf der Linie: ${z.betreff}) · Baum ${z.baum || "keiner"} · Start: \`git switch -C ${neu}-${id} ${z.zweig}; git rebase origin/welt\``); // prettier-ignore
}
// der Ort des Zugs (liest git): die Köpfe des Erbes der Zeile (höchstens 4) → ihre Spannen an `spitze`; ohne Erbe die Dateien der Zeile
function ortDesZugs(root, x, spitze = "origin/welt") {
    const git = (a) => require("child_process").execFileSync("git", ["-C", root, ...a], { encoding: "utf8", windowsHide: true, maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }); // prettier-ignore
    const welt = (D) => { const o = D.length ? catFileBatch(root, D.map((d) => `${spitze}:${d}`)) : {}; return new Map(D.filter((d) => o[`${spitze}:${d}`]).map((d) => [d, o[`${spitze}:${d}`].inhalt])); }; // prettier-ignore
    const koepfe = [...new Set((x.erbe || []).map((l) => String(l.kopf || "")).filter((k) => /^[0-9a-f]{7,40}$/.test(k)))].slice(0, ORT_ERBE.koepfe); // prettier-ignore
    const worte = [x.titel, x.ort, ...(x.erbe || []).slice(0, ORT_ERBE.koepfe).map((l) => l.zeile)].filter(Boolean).join(" "); // die Namen, die das Erbe nennt
    try {
        const diff = koepfe.length ? git(["show", "-U0", "--no-color", "--format=", ...koepfe]) : "";
        // die Dateien, die die Zeile selbst nennt (Titel, Ort), stehen mit ihren genannten Funktionen daneben
        const genannt = (worte.match(ORT_DATEI) || []).filter((d) => !ORT_ERBE.nie.test(d));
        const D = [...new Set([...[...diff.matchAll(/^\+\+\+ b\/(.+)$/gm)].map((m) => m[1]), ...genannt].filter((d) => !ORT_ERBE.nie.test(d)))];
        const T = welt(D);
        const aus = ortAusErbe(diff, T);
        const karten = aus.map((a) => ({ datei: a.datei, ...ortKarte(a.text, worte, null, a.treffer, a.stellen) }));
        for (const d of genannt) if (T.has(d) && !karten.some((k) => k.datei === d)) karten.push({ datei: d, ...ortKarte(T.get(d), worte, null, new Map()) }); // prettier-ignore
        return { koepfe: aus.length ? koepfe.length : 0, karten: karten.filter((k) => k.text).slice(0, ORT_ERBE.dateien + 1) };
    } catch (e) {
        return { koepfe: koepfe.length, karten: [], fehler: String((e && e.message) || e).split("\n")[0].slice(0, 160) };
    }
}
const ortZeilen = (o) =>
    o && o.fehler
        ? [`DEIN ORT: git las ihn nicht (${o.fehler}) — Täter scripts/lib/brief.cjs ortDesZugs`]
        : o && o.karten.length
        ? [`DEIN ORT ${o.koepfe ? `AUS DEM ERBE (die Zeilen seiner ${o.koepfe} Köpfe, wie sie an origin/welt stehen; (n) = Zeilen des Erbes darin)` : "DER ZEILE (an origin/welt)"} — EIN Block von–bis = EIN Read (offset=von, limit=bis−von+1), er trägt die genannten Funktionen (→ = gerufen); ein Wort anderswo: \`werkbank.cjs wo <wort> [datei]\` nennt seinen Block:`, ...o.karten.map((k) => `- \`${k.datei}\` ${k.zeilen} Z., ${k.reads} Read${k.reads === 1 ? "" : "s"}: ${k.text}${k.weg ? ` · +${k.weg}` : ""}${k.konst ? ` · Konstanten ${k.konst}` : ""}${k.brach ? ` · NERV ${k.brach}` : ""}`)] // prettier-ignore
        : [];
const SCHLANGE_RUMPF = /^SCHLANGE (\S+): (.+)$/m;
// (platz2, A56) „· Leben <um des Briefs>“: der Schlüssel des Lebens, das landet — die Ruhe zählt Leben, nie Köpfe (`laeufeAusKoepfen`)
const LEBEN_RUMPF = /^SCHLANGE \S+: .*· Leben (\d{10,})$/m;
const schlangeRumpfZeile = (macher, schluessel, leben = null) => ((schluessel || []).length ? `SCHLANGE ${macher}: ${schluessel.join(" · ")}${Number(leben) > 0 ? ` · Leben ${Number(leben)}` : ""}` : null); // prettier-ignore
const rumpfMitSchlange = (text, zeile) => require("./schritt.cjs").rumpfMit(text, zeile, SCHLANGE_RUMPF);
// rein: was ein gelandeter Kopf (`kopf` { h, ms, rumpf }) schließt — mit der Zeile HALB (`lande`, tuer7) ist die Zeile nur halb und bleibt
// in der Schlange, sonst ist sie zu. Zwei Wege, beide Brief + Landung: (1) der Rumpf trägt `SCHLANGE <macher>: <schlüssel>` (ab brief2,
// an den Titel gebunden); (2) DAS ERBE — Köpfe davor: der Rumpf nennt seinen Macher (`LEHRE|GLIED|HALB|NUTZWERT|GRIFF <macher>:`), und
// dessen Brief (`briefe`, der Wort-Strom der Briefe, wort.cjs BRIEFE_ORT: { <macher>: { um, fuenf: { gesetz } } }), älter als der Kopf,
// nennt die Zeile (`zeileVon`) — an die Kennung gebunden, `schluessel` null. `mutante` „halb schließt“ schließt auch halb
// → [{ schluessel, id, macher, kopf, halb }]
const RUMPF_MACHER = /^(?:LEHRE|GLIED|HALB|URTEIL|NUTZWERT|GRIFF) ([\w-]+\d): /gm;
// (platz1, A1) DIE ZEILE SCHLIESST MIT IHRER SPROSSE (Cooper 1990, Stage-Gate: ein Muss-Kriterium ist ein Knock-out, Hold ist kein Go):
// nennt der Rumpf `BUCHUNG … · PLAN-SPROSSE <p>` und bucht <p> darin nicht GRÜN (blind → nur die Prüfer-Akte, R11), wartet die Zeile —
// bis hier schloss ein grünes K über vulkan#1 und gebirge#1, und die Sprossen warteten ohne Leser. (rein) → Grund | null
function planWartet(rumpf) {
    const b = /^BUCHUNG (.*?) · PLAN-SPROSSE (\S+)\s*$/m.exec(String(rumpf || ""));
    if (!b || b[2] === "keine" || new RegExp(`(?:^|[\\s·])${b[2].replace(/[.#]/g, "\\$&")} GRÜN\\b`).test(b[1])) return null;
    return `BUCHUNG wartet: ${b[2]} bucht nicht GRÜN (blind → Prüfer-Akte R11: faecher → paare → pruefer, Prüfer ≠ Bauer)`;
}
// (platz3, A62, rein) die Zeile URTEIL STUFE, deren EINZIGER Grund das ungemessene Soll der Zeile war: jede K-Zeile gezählt und im Soll
// („n von n“, jedes Stück der Tafel im Soll, so viele Stücke wie gezählt — oder die Tafel war voll, BLATT.kZeilenMax, und die Kappe nahm
// ihr Ende: dann bleibt keine ungezählte Zeile), kein ZU OFFEN, kein Hold, kein ROT ZUERST — sonst null
function stufeAmSoll(rumpf, mutante = null) {
    if (mutante === "Soll gehalten") return null;
    const u = /^URTEIL \S+: STUFE · (\d+) von (\d+) im Soll\b.*$/m.exec(String(rumpf || ""));
    if (!u || u[1] !== u[2] || !/ · SOLL DER ZEILE ohne K-Zeile /.test(u[0]) || / · ZU OFFEN | · OFFEN \(Hold| · ROT ZUERST: /.test(u[0])) return null; // prettier-ignore
    const S = require("./schritt.cjs");
    const ab = u[0].search(/ · K /);
    const n = S.kAusUrteil(u[0]).length;
    return ab >= 0 && S.kStuecke(u[0].slice(ab + 3)).every((k) => k.imSoll) && (n === Number(u[2]) || (n < Number(u[2]) && Number(u[2]) >= S.BLATT.kZeilenMax)) ? u[0] : null; // prettier-ignore
}
function schliesseZeile(kopf, briefe = null, mutante = null) {
    const rumpf = String((kopf && kopf.rumpf) || "");
    const h = String((kopf && kopf.h) || "");
    // (lauf1) URTEIL STUFE hält die Zeile oben offen wie das alte HALB — sein Nachher ist das Vorher des nächsten Laufs; GRÜN schließt
    // (platz1, A1) und ebenso eine Plan-Sprosse, die im Rumpf nicht GRÜN bucht (`planWartet`). Mutante „Sprosse blind“
    const halb = mutante !== "halb schließt" && (/^(?:HALB \S+: |URTEIL \S+: STUFE\b)/m.test(rumpf) || (mutante !== "Sprosse blind" && !!planWartet(rumpf))); // prettier-ignore
    const m = SCHLANGE_RUMPF.exec(rumpf);
    // (platz8, A20a (5)) DER BETREFF IST DIE BEHAUPTUNG: „SCHLANGE <id> zu|stufe“ in der ersten Zeile schließt die KENNUNG (zu) oder hält sie
    // halb (stufe), gleich wie ihr Titel heute lautet — bis hier band nur der Schlüssel am Titel, und A12 stand „frei“, nachdem edd4af5a89
    // sie mit „SCHLANGE A12 zu“ schloss und die Hand den Titel umschrieb. Mutante „Betreff blind“
    const wer = (m && m[1]) || (/^(?:LEHRE|GLIED|HALB|URTEIL|NUTZWERT|GRIFF) ([\w-]+\d): /m.exec(rumpf) || [])[1] || "?";
    // (platz7, A20a) jeder Schluss trägt die Zeit seines Kopfs (`ms`): ab ihr zählt eine Mutter, deren Teilzeile er schloss, ihre Läufe neu
    const ms = Number((kopf && kopf.ms) || 0);
    // (platz8, A24a) auch umgekehrt gilt die strengere Behauptung: ein Betreff „zu“ neben URTEIL STUFE (das Soll der Zeile ungemessen,
    // scripts/lib/schritt.cjs `sollOhneK`) hält die Kennung halb
    const betreff = mutante === "Betreff blind" ? [] : [...rumpf.split("\n")[0].matchAll(/\bSCHLANGE ([ABC]\d{1,4}[a-z]?) (zu|stufe)\b/g)].map((b) => ({ schluessel: null, id: b[1], macher: wer, kopf: h, halb: b[2] === "stufe" || halb, ms })); // prettier-ignore
    // (platz6, A24a; Koordinator 9.12. 22:3x: „vier Zeilen schlossen heute trotz ‚stufe‘ im Betreff“ — d983c2adfa A22 · db533eaabd A24 ·
    // 24746460d3 B5a: Betreff „stufe“, URTEIL GRÜN, der Schlüssel schloss) DIE STRENGERE BEHAUPTUNG GILT: nennt der Betreff eine Kennung
    // „stufe“, hält jeder Schluss derselben Kennung halb, gleich was URTEIL sagt (Cooper 1990, Stage-Gate: Hold ist kein Go). Mutante „stufe überstimmt“
    const stufe = new Set(betreff.filter((b) => b.halb && mutante !== "stufe überstimmt").map((b) => b.id));
    // (platz8, A24a dritter Lauf) die Zeile URTEIL GRÜN reist mit dem Schluss: `schlussAmSoll` urteilt aus ihrer K-Tafel und dem Titel
    const gruen = (/^URTEIL \S+: GRÜN\b.*$/m.exec(rumpf) || [])[0];
    if (gruen) for (const b of betreff) b.urteil = gruen;
    // (platz3, A62) die Zeile URTEIL STUFE reist mit, wenn ihr EINZIGER Grund das Soll der Zeile war (`stufeAmSoll`) — kein HALB, keine wartende Sprosse
    const amSoll = !/^HALB \S+: /m.test(rumpf) && !planWartet(rumpf) ? stufeAmSoll(rumpf, mutante) : null;
    if (amSoll) for (const b of betreff) b.stufeSoll = amSoll;
    if (m) return [...(m[2].match(/S-[ABC]\d{1,4}[a-z]?-[0-9a-f]{6}/g) || []).map((s) => ({ schluessel: s, id: s.split("-")[1], macher: m[1], kopf: h, halb: halb || stufe.has(s.split("-")[1]), ms, ...(gruen ? { urteil: gruen } : {}), ...(amSoll ? { stufeSoll: amSoll } : {}) })), ...betreff]; // prettier-ignore
    const o = [...betreff];
    for (const macher of new Set([...rumpf.matchAll(RUMPF_MACHER)].map((x) => x[1]))) {
        const b = briefe && briefe[macher];
        if (!b || !b.fuenf || !(Number(b.um) <= Number(kopf.ms))) continue;
        for (const id of zeileVon(b.fuenf.gesetz)) if (!o.some((x) => x.id === id)) o.push({ schluessel: null, id, macher, kopf: h, halb: halb || stufe.has(id), ms, ...(gruen ? { urteil: gruen } : {}), ...(amSoll ? { stufeSoll: amSoll } : {}) }); // prettier-ignore
    }
    return o;
}
// DAS ERBE DER ZEILE (lauf1 9.12.; der Lauf, Schritt 1: „Lies im Erbe der Zeile frühere Läufe, ihre verworfenen Pfade und ihren Stand“ —
// bis hier kannte der Nachfolger nur die Notiz der Hand in PLAN.md): je Zeile ihre Läufe aus den Köpfen der Linie (`schliesseZeile`, mit
// ihrer Zeile URTEIL oder HALB) und den Worten VERWORFEN (`lande`, mit dem Schlüssel der Zeile), der jüngste zuerst. Eine Funktion der
// Linie und des Wort-Stroms, kein Eintrag. (rein) → [{ kopf, macher, urteil: GRÜN | STUFE | HALB | VERWORFEN, zeile, ms }]
const VERWORFEN_WORT = /^VERWORFEN ([\w-]+\d)((?:\s+S-[ABC]\d{1,4}[a-z]?-[0-9a-f]{6}(?:\s+·)?)*):\s+(verworfen: [^]*)$/;
// (A20a) der Index des Erbes: je Schlüssel und Kennung die Köpfe, die sie tragen, und nur die Worte VERWORFEN — EIN Gang über die Linie
// für alle Zeilen (die Karte bringt ≈ 250 offene Sprossen als C; je Zeile ein Gang über alle Köpfe kostete ≈ 0,5 s) → { K, worte }
function erbeIndex(koepfe = [], briefe = null, worte = []) {
    const K = new Map();
    for (const k of koepfe || []) for (const y of schliesseZeile(k, briefe)) for (const s of [y.schluessel, `id:${y.id}`].filter(Boolean)) (K.get(s) || K.set(s, new Set()).get(s)).add(k); // prettier-ignore
    return { K, worte: (worte || []).filter((w) => /^VERWORFEN /.test(String((w && w.text) || ""))) };
}
function erbeVon(x, koepfe = [], briefe = null, worte = []) {
    if (koepfe && koepfe.K) [koepfe, worte] = [[...new Set([...(koepfe.K.get(x.schluessel) || []), ...(koepfe.K.get(`id:${x.id}`) || [])])], koepfe.worte]; // prettier-ignore
    const L = [];
    for (const k of koepfe || []) {
        if (!schliesseZeile(k, briefe).some((y) => (y.schluessel ? y.schluessel === x.schluessel : y.id === x.id))) continue;
        const z = /^(URTEIL|HALB) (\S+): (.*)$/m.exec(String(k.rumpf || ""));
        const imBetreff = new RegExp(`\\bSCHLANGE ${x.id} stufe\\b`).test(String(k.rumpf || "").split("\n")[0]); // (A24a) „stufe“ im Betreff überstimmt GRÜN
        const warte = planWartet(k.rumpf); // (platz1, A1) die Plan-Sprosse bucht nicht GRÜN → STUFE, der Grund geht ins Offen
        const urteil = z ? (z[1] === "HALB" ? "HALB" : /^GRÜN\b/.test(z[3]) && !imBetreff && !warte ? "GRÜN" : "STUFE") : imBetreff || warte ? "STUFE" : "GRÜN"; // (A20a) der Betreff „stufe“ ohne URTEIL
        // (platz8, A20 zweiter Lauf) das Offen des Laufs ganz — DEIN LAUF liest es (`laufAuftrag`), bis hier tippte es der Koordinator
        const offen = [warte, (/^Offen:\s*(.*)$/m.exec(String(k.rumpf || "")) || [])[1]].filter(Boolean).join(" · ").slice(0, LAUF.offenMax);
        const leben = (LEBEN_RUMPF.exec(String(k.rumpf || "")) || [])[1] || null; // (platz2, A56) der Schlüssel des Lebens (`laeufeAusKoepfen`)
        const werk = werkImBetreff(String(k.rumpf || "").split("\n")[0]); // (platz7, A134) der Kopf trägt eine Zahl vorher -> nachher (`ruhtVon`)
        L.push({ kopf: String(k.h || "").slice(0, 10), macher: z ? z[2] : (RUMPF_MACHER.exec(k.rumpf || "") || [])[1] || "?", urteil, zeile: z ? z[3].slice(0, 600) : "", offen, ms: k.ms || 0, leben, ...(werk ? { werk } : {}) }); // prettier-ignore
        RUMPF_MACHER.lastIndex = 0;
    }
    for (const w of worte || []) {
        const m = VERWORFEN_WORT.exec(String((w && w.text) || ""));
        if (!m) continue;
        const ids = (m[2].match(/S-[ABC]\d{1,4}[a-z]?-[0-9a-f]{6}/g) || []);
        const b = briefe && briefe[m[1]];
        const trifft = ids.length ? ids.includes(x.schluessel) : !!(b && b.fuenf && zeileVon(b.fuenf.gesetz).includes(x.id));
        if (trifft) L.push({ kopf: null, macher: m[1], urteil: "VERWORFEN", zeile: m[3].slice(0, 600), ms: w.um || 0 });
    }
    return L.sort((a, b) => b.ms - a.ms);
}
// (rein) DAS GRÖSSTE GEMESSENE HINDERNIS aus den Läufen (die Zeilen URTEIL · HALB · VERWORFEN): die Größe außer Soll, die am wenigsten Weg
// ging (schlechter zählt 0 %) → „<Größe> <vorher> → <nachher> (Soll …)“ | null
// (werkzeug2 B10c) die K-Stücke liest EIN Leser (scripts/lib/schritt.cjs `kStuecke`) — der eigene Regex hier verlor jedes Soll mit
// Dezimal-Komma und jedes Nachher als Reihe; der Name beginnt nach dem letzten „: “ (VERWORFEN … weil keine Zahl besser: <Größe>)
const kName = (k) => k.roh.replace(/^.*:\s+/, "").replace(/^(?:K|offen)\s+/, "").trim();
const kStuecke = (t) => require("./schritt.cjs").kStuecke(t);
function hindernisVon(laeufe) {
    let best = null;
    for (const l of laeufe || [])
        for (const k of kStuecke(l.zeile)) {
            if (k.imSoll) continue;
            const weg = k.weg != null ? k.weg : k.desWegs != null ? k.desWegs : 0;
            if (!best || weg < best.weg) best = { weg, text: `${kName(k)} ${k.vorher} → ${k.nachher} (Soll ${k.soll})` };
        }
    return best ? best.text : null;
}
// DEIN LAUF — DER AUFTRAG IST EINE FUNKTION DES ERBES (platz8, A20 zweiter Lauf; Schöpfer 9.12. 17:3x: „wo hebeln wir noch manuel“ — der
// Start von A20 trug nach dem ersten Lauf noch 669 Zeichen von Hand: die offenen Punkte des Vorgängers, seine Zahlen außer Soll, das Tempo;
// das ERBE DER ZEILE kappte beide bei 300 Zeichen). Gerechnet aus dem jüngsten Lauf der Zeile: sein Offen ganz, jede K-Zahl außer Soll mit
// ihrem Nachher als neuem Vorher, dazu das Tempo des Kreises. Band: Shingo 1985 (SMED) — was vor dem Start feststeht, ist externes Rüsten
// und liegt beim Start bereit (Rüstzeit < 10 min). (rein) → [Zeile]
const LAUF = Object.freeze({ offenMax: 1200, erstKopfMin: 60 });
function laufAuftrag(erbe, id, mutante = null) {
    const l = (erbe || []).find((x) => x.urteil !== "VERWORFEN");
    const tempo = `- TEMPO: lande in Stufen, den ersten Kopf nach spätestens ${LAUF.erstKopfMin} min; fehlt dir im Brief etwas, das du brauchst, ist genau das dein Fund — bau es in den Brief oder \`fund scripts/lib/brief.cjs "…"\`, nie eine Frage an den Koordinator`; // prettier-ignore
    if (!l || mutante === "Auftrag von Hand") return [`DEIN LAUF ${id}: der erste — das Gesetz der Zeile steht oben`, tempo];
    const aus = kStuecke(l.zeile).filter((k) => !k.imSoll).map((k) => `${kName(k)} ${k.nachher} (Soll ${k.soll}, vorher ${k.vorher})`); // prettier-ignore
    return [
        `DEIN LAUF ${id} (der Auftrag, gerechnet aus dem jüngsten Lauf ${l.kopf || "?"} von ${l.macher} · ${l.urteil} — sein Nachher ist dein Vorher):`,
        ...(aus.length ? [`- die Zahlen außer Soll: ${aus.join(" · ")}`] : []),
        ...(l.offen ? [`- offen: ${l.offen}`] : []),
        tempo,
    ];
}
// KEINE ENDLOSSCHLEIFE (lauf1; der Auftrag 9.12.: „Nach ZWEI Läufen an einer Zeile ohne GRÜN schreibt die Schlange diese Zeile als
// ‚zerlegen‘ aus und lässt sie für den Kreis ruhen … Kein dritter blinder Lauf“). Band: Russell & Norvig 2010 (Hill-Climbing mit Neustart:
// nach dem Plateau ein neuer Start, nicht ein dritter Schritt am selben Hang). (rein) → { n, hindernis } | null
// (platz7, A20a; Koordinator 9.12. 21:3x: „ZERLEGEN erzeugt NIE eine neue Kennung. Eine Zeile bleibt EINE Zeile: ihr gemessenes Hindernis
// mit Zahl wird ihr heutiges Soll, sie bleibt ziehbar, der Läufe-Zähler informiert und sperrt nie — auch nicht am Zug“) DIE LÄUFE EINER
// ZEILE: nach zwei Läufen ohne GRÜN nennt die Zeile ihr Hindernis (die Größe mit dem kleinsten Weg) als SOLL HEUTE — sie ruht nie, keine
// Teilzeile wird gerechnet, kein Tor und kein Zug fragt den Zähler. Band: Russell & Norvig 2010 (Hill-Climbing mit Neustart: nach dem
// Plateau ein neuer Start am selben Gegenstand mit neuem Ziel); Anderson 2010 (Kanban: eine blockierte Karte bleibt EINE Karte auf der
// Tafel, ihr Blocker steht an ihr). (rein) → { n, hindernis } | null; Mutante „blind zerlegen“: der Zähler schweigt
const LAEUFE = Object.freeze({ soll: 2 });
function laeufeVon(laeufe, mutante = null) {
    if (mutante === "blind zerlegen") return null;
    const ohne = (laeufe || []).filter((l) => l.urteil !== "GRÜN");
    return ohne.length >= LAEUFE.soll && !(laeufe || []).some((l) => l.urteil === "GRÜN") ? { n: ohne.length, hindernis: hindernisVon(ohne.slice(0, LAEUFE.soll)) } : null; // prettier-ignore
}
// (platz1, A56) DIE RUHE NACH DEM DRITTEN LAUF: sind die jüngsten RUHE.laeufe Läufe einer Zeile alle ohne GRÜN und fasste sie seither
// niemand neu, ruht sie — die Wahl zieht sie nicht, ihr Name auch nicht. Neu fasst sie ein WECKER, jünger als ihr jüngster Lauf: ein Wort
// des Koordinators mit dem Griff „<id> neu“ (`wort "<id> neu: <Hindernis>"` — ein Wächter, der eine Zwischenpräsentation mit Kennungen
// trägt, weckt nie) oder ein freier Entwurf (INDEX-Zeile mit bild.jpg), der ihre Kennung nennt. Bis hier lief B1d achtmal und B17 fünfmal
// ohne GRÜN am selben Hang (11.12.). Band: Russell & Norvig 2010 (Neustart nach dem Plateau), Geduld 3 Läufe ≈ 3 Stunden. Funktion der
// Linie (Erbe der SCHLANGE-Köpfe, Worte, Datum des Entwurfs), kein Zähler. (rein) `weck` [{ ms, text, griff }] → { n, kopf, seit } | null
const RUHE = Object.freeze({ laeufe: 3 });
const ruhendeVon = (S) => [...((S && S.A) || []), ...((S && S.B) || []), ...((S && S.jenseits) || [])].filter((x) => x.ruht);
// (platz2, A56) EIN LAUF IST EIN LEBEN, NICHT EIN KOPF: „lande in Stufen“ (`laufAuftrag` TEMPO) legt in EINEM Leben mehrere Köpfe — bis
// hier zählte die Ruhe jeden Kopf als Lauf (A97: ein Leben platz1 mit zwei Köpfen, dazu zwei Köpfe anderer Leben, die A97 nur im Betreff
// mittrugen → „ruht nach drei Läufen“). Das Leben trägt seinen Schlüssel in den Rumpf: die Zeile SCHLANGE nennt „Leben <um des Briefs>“
// (`schlangeRumpfZeile`, `landeSchluessel`); aufeinanderfolgende Köpfe desselben Lebens falten zu EINEM Lauf (GRÜN, wenn einer GRÜN
// schloss). Ein Kopf ohne Schlüssel (vor diesem Schnitt) bleibt ein Lauf — dieselbe Platz-Kennung lebt viele Leben (B12: sieben Köpfe
// platz5 in fünf Stunden), sie trennt nichts. Band: Anderson 2010 (Kanban: die Karte zählt einmal, wie viele Teil-Lieferungen sie
// trägt); Mutante „Kopf ist Lauf“. (rein) erbe (jüngste zuerst) → Läufe
function laeufeAusKoepfen(erbe, mutante = null) {
    if (mutante === "Kopf ist Lauf") return [...(erbe || [])];
    const o = [];
    for (const l of erbe || []) {
        const p = o[o.length - 1];
        if (p && l.leben && l.leben === p.leben && l.macher === p.macher) {
            if (l.urteil === "GRÜN") p.urteil = "GRÜN";
            if (l.werk) p.werk = true;
            p.koepfe = (p.koepfe || 1) + 1;
            p.ab = Number(l.ms);
            continue;
        }
        o.push({ ...l, ab: Number(l.ms) });
    }
    return o;
}
// (platz7, A134; Koordinator 14.12. 19:5x: „ein Lauf, der eine STUFE mit Zahl vorher -> nachher landet, ist Werk und zählt nicht als Lauf
// ohne GRÜN“) DIE RUHE TRIFFT NUR LÄUFE OHNE WERK: sie schützt vor drei Läufen am selben Hindernis ohne Fortschritt (Russell & Norvig 2010,
// Neustart am Plateau) — ein gelandeter Kopf, dessen Betreff eine Zahl vorher -> nachher mit zwei VERSCHIEDENEN Werten trägt, ist kein
// Plateau. Bis hier ruhten A134 nach vier gelandeten Stufen und B15a 40 s nach der Stufe 06442f80b2; fünf Starts hielten erst beim Macher.
// Ein verworfener Pfad (kein Kopf), ein Kopf ohne Zahl oder mit gleicher Zahl bleibt ohne Werk. Mutante „Stufe ohne Werk“
const WERK_ZAHL = /(-?\d+(?:[.,]\d+)?)\s*(?:->|→)\s*(-?\d+(?:[.,]\d+)?)/g;
const werkImBetreff = (b) => [...String(b || "").matchAll(WERK_ZAHL)].some((m) => Number(m[1].replace(",", ".")) !== Number(m[2].replace(",", "."))); // prettier-ignore
function ruhtVon(erbe, weck = [], ids = [], mutante = null) {
    if (mutante === "ruht nie") return null;
    const L = laeufeAusKoepfen(erbe, mutante).slice(0, RUHE.laeufe);
    if (L.length < RUHE.laeufe || L.some((l) => l.urteil === "GRÜN" || (l.werk && l.kopf && mutante !== "Stufe ohne Werk"))) return null;
    const seit = Number(L[0].ms) || 0;
    const re = (griff) => new RegExp(`(?:^|[^\\w])(?:${ids.map((i) => String(i).replace(/[^\w]/g, "")).join("|")})(?!\\w)${griff ? "\\s+neu\\b" : ""}`); // prettier-ignore
    // (platz7, A134) der Entwurf weckt die FAMILIE (A70 `entwurfDerZeile`: B15a erbt den Entwurf von B15 und umgekehrt) — bis hier
    // weckte ein INDEX „B15“ die Zeile B15a nie, der Brief des Machers gab ihr den Entwurf und die Ruhe hielt sie (14.12.: A16b, B15, B15a)
    const fam = new Set(ids.map(entwurfFamilie));
    const trifft = (w) => re(w.griff).test(String(w.text || "")) || (!w.griff && mutante !== "Entwurf weckt nur die Kennung" && String(w.text || "").split(/\s+/).some((t) => t && fam.has(entwurfFamilie(t)))); // prettier-ignore
    return (weck || []).some((w) => Number(w.ms) > seit && trifft(w)) ? null : { n: L.length, kopf: L[0].kopf, seit };
}
// (platz2, A56) DER VIERTE LAUF OHNE NEUEN AUFTRAG, gerechnet aus dem Erbe: jeder Lauf, vor dem die RUHE.laeufe Läufe derselben Zeile alle
// ohne GRÜN standen und kein Wecker (`ruhtVon`) zwischen dem dritten und ihm lag — gezählt ab dem Gesetz der Ruhe (1a0c7d572e, 11.12.
// 23:02, `RUHE_SEIT`). Eine Funktion der Linie, kein Zähler; die Tafel nennt jeden beim Namen. Band: Russell & Norvig 2010 (kein dritter
// Schritt am selben Plateau ohne Neustart). (rein) → [{ kopf, macher, ms }]
const RUHE_SEIT = 1797026539000;
function vierteLaeufe(erbe, weck = [], ids = [], ab = RUHE_SEIT, mutante = null) {
    const L = laeufeAusKoepfen([...(erbe || [])].sort((a, b) => Number(b.ms) - Number(a.ms)), mutante).reverse();
    const o = [];
    for (let i = RUHE.laeufe; i < L.length; i++) {
        if (!(Number(L[i].ab) >= ab)) continue; // der Lauf BEGANN nach dem Gesetz und nach dem dritten
        const vor = L.slice(i - RUHE.laeufe, i).reverse();
        if (Number(L[i].ab) > Number(vor[0].ms) && ruhtVon(vor, (weck || []).filter((w) => Number(w.ms) < Number(L[i].ab)), ids, "Kopf ist Lauf")) o.push({ kopf: L[i].kopf || "verworfen", macher: L[i].macher, ms: L[i].ms }); // prettier-ignore
    }
    return o;
}
// (platz2, A56) DIE STUFE OHNE FOLGE-LAUF: eine halbe Zeile (gelandet STUFE, offen), die nicht ruht und doch jenseits des Deckels liegt — die
// Wahl sieht sie nie, nur ihr Name zieht sie. Der Deckel (`schlangeLesen`) legt jede halbe auf die Tafel; reißt das, nennt der Nerv sie
// beim Namen (O(jenseits), am Wert, den der Deckel ohnehin setzt). Anderson 2010 (Kanban: das WIP-Limit stoppt das Anfangen, nie das
// Fertigmachen). (rein) → [id]
const stufenOhneFolge = (S) => ((S && S.jenseits) || []).filter((x) => x.halb && !x.ruht).map((x) => x.id);
const ZERLEGT_AUS = /\b(?:zerlegt )?aus ([AB]\d{1,4}[a-z]?)\b/;
// (platz7, A20a; Koordinator 9.12. 21:3x: „Mutter und Teilzeilen fallen in der Liste zu EINER zusammen (A22/A22a, A20/A20a/A20b, B3/B3a/B3b
// …): die jüngste offene trägt das Soll“) DIE FAMILIE EINER ZEILE: die Kennung ohne Buchstaben (A20b → A20), eine Zeile der Hand „zerlegt aus
// <id>“/„aus <id>“ gehört zur Familie dieser Kennung. `familieRang`: die Mutter 0, a 1, b 2 …, eine fremde Kennung der Hand 100 — die
// höchste offene trägt das Soll. Die Familie ist ZU, wenn jedes ihrer Glieder zu ist (ein Betreff mit zwei Marken schließt zwei). (rein)
function familieWurzel(x) {
    const mu = (ZERLEGT_AUS.exec(`${x.titel || ""} ${x.notiz || ""}`) || [])[1];
    return String(mu && mu !== x.id ? mu : x.id).replace(/[a-z]$/, "");
}
const familieRang = (x, w) => (x.id.replace(/[a-z]$/, "") === w ? (/[a-z]$/.test(x.id) ? x.id.charCodeAt(x.id.length - 1) - 96 : 0) : 100);
// rein: der Schluss aus den Köpfen der Linie (`koepfe` [{ h, ms, rumpf }], der jüngste zuerst): zu, sobald EIN Kopf ganz landete, sonst
// halb mit dem jüngsten → Map (schlüssel | „id:<id>“ fürs Erbe) → { id, kopf, macher, halb }
function schlussVon(koepfe, briefe = null, mutante = null) {
    const S = new Map();
    for (const k of koepfe || [])
        for (const x of schliesseZeile(k, briefe, mutante)) {
            const s = x.schluessel || `id:${x.id}`;
            const v = S.get(s);
            if (!v || (v.halb && !x.halb) || (v.halb && x.halb && Number(x.ms) > Number(v.ms))) S.set(s, x); // halb: der jüngste halbe Kopf (seine Zeit urteilt die Familie)
        }
    return S;
}
// (platz1) `ortHalt(x)` → der Name des lebenden Machers, der eine Datei des Orts der Zeile hält (`ortBelegt`), oder null — eine solche
// Zeile ist nicht frei: der Vorschlag überspringt sie, der Platz zieht die nächste
// (A20a) `cOrte` Map Leiter → [Datei, die `_sprosse("<leiter>", …)` ruft] — der Ort einer Zeile C (schlangeHier liest ihn aus der Linie)
// (platz8, A24a dritter Lauf; Koordinator 10.12.: „eine Zeile schließt nur, wenn JEDE Zahl ihres eigenen Solls als K-Zeile gemessen im Soll
// steht“ — 1364f3189f schloss A24a und mit ihr die Familie A24 aus dem Wort GRÜN, seine K-Tafel maß das Soll am eigenen Lauf statt an zwei
// fremden nach dem Kopf) DER SCHLUSS IST EINE FUNKTION DES KOPFS UND DES SOLLS, kein gehaltenes Wort: ein GRÜN-Schluss (`urteil`, die
// Zeile URTEIL des Kopfs) gilt nur, wenn jeder Posten des Titels (scripts/lib/schritt.cjs `sollPosten`, mit Prüfstand) eine K-Zeile seiner
// Tafel trägt (`sollOhneK` · `kAusUrteil`) — sonst ist er halb (STUFE) und nennt die Posten in `falsch`. Rückwirkend für jeden Kopf der
// Linie, ohne Eintrag. Band: Cooper 1990 (Must-meet = Knockout vor dem Go). Mutante „Schluss blind“ (der Stand bis hier). (rein)
// (platz3, A62; 2140132ff2 landete STUFE, weil der Leser von damals einen Posten des Titels nicht fand — der Leser ist geheilt, die Zeile
// stand halb weiter, der Schluss stufte nur ab) DER SCHLUSS GILT IN BEIDE RICHTUNGEN: ein STUFE-Kopf, dessen einziger Grund das Soll der
// Zeile war (`stufeSoll`), schließt, sobald der Leser von heute jeden Posten in seiner K-Tafel im Soll findet. Band: Cooper 1990 (Go, wenn
// jedes Must-meet erfüllt ist). Mutante „Soll gehalten“ (der Stand bis hier)
function schlussAmSoll(x, s, mutante = null) {
    if (s && s.halb && s.stufeSoll && mutante !== "Soll gehalten" && mutante !== "Schluss blind") {
        const S = require("./schritt.cjs");
        const offen = S.sollOhneK(postenDerZeile(x, mutante), S.kAusUrteil(s.stufeSoll), null, s.macher);
        return offen.length ? s : { ...s, halb: false, urteil: s.stufeSoll, geheilt: true };
    }
    if (!s || s.halb || !s.urteil || mutante === "Schluss blind") return s;
    const S = require("./schritt.cjs");
    const offen = S.sollOhneK(postenDerZeile(x, mutante), S.kAusUrteil(s.urteil), null, s.macher);
    return offen.length ? { ...s, halb: true, falsch: offen } : s;
}
// (platz9, A44; Koordinator 11.12.: „jedes `blind` der Sprosse ist ein Posten“ — b446baea3c schloss C83 „zu“, der Richter von planet.wasser.eis
// S3 trägt „Blindpaar Scholle (2AFC ≤ 75 %)“, nie gemessen) DIE POSTEN EINER ZEILE: die Zahlen ihres Titels (`sollPosten`) und jedes `blind`
// ihrer Sprosse (`cZeile` trägt es) — ein Blindpaar ohne K-Zeile hält den Schluss wie eine ungemessene Zahl. Band: Cooper 1990 (Must-meet
// = Knockout). Mutante „Blind blind“ (der Stand bis hier). (rein)
function postenDerZeile(x, mutante = null) {
    const S = require("./schritt.cjs");
    const blind = mutante === "Blind blind" ? [] : ((x && x.blind) || []).map((b) => ({ ...(S.postenAus(b) || { name: String(b), soll: "gemessen" }), blind: true })); // prettier-ignore
    return [...S.sollPosten(x && x.titel), ...blind];
}
// (platz9, A44) DAS WORT IM BETREFF RECHNET DAS URTEIL: „SCHLANGE <id> zu“ nur bei GRÜN, sonst „stufe“ — der Macher wählt es nicht (b446baea3c
// und a2841fcc66 schrieben „zu“ gegen das Wort „lande als STUFE“); fehlt eine gehaltene Zeile, hängt sie an. Mutante „Betreff frei“ (der Stand
// bis hier: der Betreff, wie der Macher ihn schrieb). (rein)
function betreffAmUrteil(betreff, urteil, ids = [], mutante = null) {
    const b = String(betreff || "");
    if (mutante === "Betreff frei") return b;
    const wort = urteil === "GRÜN" ? "zu" : "stufe";
    let neu = b.replace(/\bSCHLANGE ([ABC]\d{1,4}[a-z]?) (?:zu\|stufe|stufe\|zu|zu|stufe)\b/g, (_, id) => `SCHLANGE ${id} ${wort}`);
    const fehlt = (ids || []).filter((id) => !new RegExp(`SCHLANGE\\s+${id}\\b`).test(neu));
    if (fehlt.length) neu += fehlt.map((id) => ` · SCHLANGE ${id} ${wort}`).join("");
    return neu;
}
// (platz8, A134; Koordinator 14.12. 22:51) DER BETREFF UND DAS HEIM NENNEN DIESELBE ZEILE: platz6 (Baum teile) landete 21:38 A134 und
// rief danach `lande -m "… · SCHLANGE C14 stufe"` — das Heim des Baums trug noch S-A134-b83665, `lande` urteilte C14 mit dem Soll von
// A134 („Rufe vom Bild bis in die Kachel 6 → 7 (Soll ≤ 0)“), VERWORFEN, und das Wort 6b469f7381 ging ins Erbe von A134 (ebenso platz3,
// Heim S-B1d-ea992b, Arbeit an C294). Nennt der Betreff eine Zeile, die das Heim nicht trägt, hält `lande` VOR dem Urteil und vor jedem
// Wort mit dem Griff, der das Heim an die Zeile bindet; ein Betreff ohne SCHLANGE bleibt frei (`betreffAmUrteil` hängt die des Heims an).
// Band: Poka-Yoke (Shingo 1986) — der Fehler hält an seiner Quelle. (rein) → null | die Zeile des Halts
// (platz49, Paket 7) EIN PAKET, EIN BETREFF: das Ketten-Blatt (PLAN.md 17.12. 10:49) verlangt „jede Zeile, deren Soll danach steht, landet
// zu im selben Zug“ — bis hier nahm die Wand nur die Zeilen des Heims, platz50 konnte A173 nicht neben A210 nennen. Eine Zeile desselben
// `### PAKET` (`paketJe`) wie eine des Heims ist nicht fremd; Mutante „Heim eins“ ist die alte Wand (eine Zeile je Heim)
function betreffHeimFremd(betreff, ids = [], schluessel = [], mutante = null, paket = null) {
    if (mutante === "Heim blind") return null;
    const imB = [...new Set([...String(betreff || "").matchAll(/\bSCHLANGE ([ABC]\d{1,4}[a-z]?) (?:zu\|stufe|stufe\|zu|zu|stufe)\b/g)].map((m) => m[1]))]; // prettier-ignore
    const heimP = new Set((ids || []).map((h) => paket && paket.get(h)).filter(Boolean));
    const fremd = imB.filter((id) => !(ids || []).includes(id) && !(mutante !== "Heim eins" && paket && heimP.has(paket.get(id))));
    if (!fremd.length) return null;
    const heim = (schluessel || []).length ? `das Heim des Baums trägt ${schluessel.join(" · ")}` : "das Heim des Baums trägt keine Zeile";
    return `der Betreff nennt SCHLANGE ${fremd.join(", ")}, ${heim}${heimP.size ? ` (${[...heimP].join(", ")}; dessen Zeilen darf der Betreff nennen)` : ""} — das Urteil rechnete mit dem Soll einer fremden Zeile und das Wort ginge in ihr Erbe. Binde das Heim an deine Zeile (\`brief --zeile ${fremd[0]}\`), dann derselbe Ruf \`lande\``; // prettier-ignore
}
// je Zeile der SCHLANGE ihr Paket (die Überschrift `### PAKET <n>` über ihr in PLAN.md) — (rein) Text → Map id → „PAKET n“
function paketJe(plan) {
    const M = new Map();
    let p = null;
    let drin = false;
    for (const z of String(plan || "").split(/\r?\n/)) {
        if (/^## /.test(z)) drin = /^## SCHLANGE\b/.test(z);
        if (!drin) continue;
        const k = /^###\s+(PAKET\s+\d+)/.exec(z);
        if (k) p = k[1].replace(/\s+/, " ");
        else if (/^###? /.test(z)) p = null;
        const m = /^\s*-\s*([ABC]\d{1,4}[a-z]?)\s*·/.exec(z);
        if (m && p) M.set(m[1], p);
    }
    return M;
}
// (werkzeug1, A4; die Zeile „Übergabe der OMEN-Tür stürzt ab“ stand seit 63af7dd5 (9.12.) erfüllt und wurde am 11.12. trotzdem als freie
// Zeile vergeben — die Hand schrieb „erfüllt <kopf>“, die Schlange las die Notiz nie, und der Kopf kam vor dem Wort SCHLANGE; ebenso A6 A8
// A9) DIE NOTIZ IST EIN VERWEIS, NIE EIN STAND: „erfüllt <hex>“ schließt die Zeile nur, wenn ein Kopf der Linie (binnen SCHLANGE_TAGE) mit
// dem Hex beginnt — der Kopf ist die Landung, die Notiz nur ihr Zeiger. Die strengere Behauptung gilt: „offen“ in der Notiz oder HALB /
// URTEIL STUFE am Kopf hält halb. Nennt die Notiz „erfüllt“ ohne Kopf der Linie, sagt `bruch` es beim Namen (S.fehlt) — der Nerv.
// Band: GitHub Docs 2024 „Linking a pull request to an issue“ (von Hand verknüpft, bis 10 Issues je PR; zu erst beim Merge in den
// Standard-Zweig). Mutante „Notiz blind“ (der Stand bis hier). (rein) → { schluss: { schluessel, id, macher, kopf, halb, ms, notiz } | null, bruch }
function notizSchluss(x, koepfe = [], mutante = null) {
    const n = String((x && x.notiz) || "");
    if (mutante === "Notiz blind" || !/(?:^|\s)erfüllt(?=[\s:—-]|$)/.test(n)) return { schluss: null, bruch: null };
    const hexe = [...new Set(n.match(/\b[0-9a-f]{7,40}\b/g) || [])].filter((h) => /[a-f]/.test(h));
    const treffer = (koepfe || []).filter((k) => k && k.h && hexe.some((h) => String(k.h).startsWith(h)));
    if (!treffer.length) return { schluss: null, bruch: `${x.id}: die Notiz „erfüllt${hexe.length ? ` ${hexe.join(" + ")}` : ""}“ nennt keinen Kopf der Linie (${SCHLANGE_TAGE} Tage) — schließe die Zeile mit einer Landung „SCHLANGE ${x.id} zu“ oder nenne ihren Kopf` }; // prettier-ignore
    const k = [...treffer].sort((a, b) => Number(b.ms) - Number(a.ms))[0];
    const halb = /\boffen\b/i.test(n) || treffer.some((t) => /^(?:HALB \S+: |URTEIL \S+: STUFE\b)/m.test(String(t.rumpf || "")));
    const macher = (/^(?:LEHRE|GLIED|HALB|URTEIL|NUTZWERT|GRIFF) ([\w-]+\d): /m.exec(String(k.rumpf || "")) || [])[1] || "?";
    return { schluss: { schluessel: null, id: x.id, macher, kopf: k.h, halb, ms: Number(k.ms) || 0, notiz: true }, bruch: null };
}
function schlangeLesen(plan, worte, plaetze = [], geraet = null, koepfe = [], briefe = null, mutante = null, ortHalt = null, strom = [], cOrte = null, entwurf = []) {
    const S = { A: [], B: [], C: [], jenseits: [], zu: [], fehlt: [], vor: null };
    const zeilen = String(plan || "").split(/\r?\n/);
    const ab = zeilen.findIndex((z) => /^## SCHLANGE\b/.test(z));
    if (ab < 0) S.fehlt.push("PLAN.md trägt keinen Abschnitt `## SCHLANGE`");
    const geraetVon = (g) => String(g || "").toLowerCase();
    const schluss = schlussVon(koepfe, briefe, mutante);
    // (brief2) ein Platz hält nur die Zeile, die sein Brief NANNTE (die Heim-Datei trägt `zeilen` aus `zeileVon`, alte Heime `zeile`) —
    // kein lebender Platz desselben Buchs hält eine Zeile, die er nie nannte; ein Brief, der zwei nennt (schlange1: „A3 + A8“), hält beide,
    // gleich an welchem Gerät
    const nennt = (p, id) => (Array.isArray(p.zeilen) ? p.zeilen : p.zeile ? [p.zeile] : []).includes(id);
    const halter = (id) => (plaetze.find((p) => nennt(p, id)) || {}).macher || null;
    const schlussVonX = (x) => {
        const s1 = mutante === "ohne Titel" ? [...schluss.values()].find((v) => v.id === x.id && v.schluessel) : schluss.get(x.schluessel);
        const s2 = schluss.get(`id:${x.id}`); // das Erbe: an die Kennung gebunden
        const { schluss: s3, bruch } = notizSchluss(x, koepfe, mutante); // der Verweis der Hand auf einen Kopf der Linie
        if (bruch) S.fehlt.push(bruch);
        return [s1, s2, s3].filter(Boolean).sort((a, b) => a.halb - b.halb || Number(b.ms) - Number(a.ms))[0] || null; // zu vor halb, dann der jüngste
    };
    const EI = erbeIndex(koepfe, briefe, strom);
    // (A56) die Wecker einer ruhenden Zeile: Worte des Koordinators mit dem Griff „<id> neu“ und freie Entwürfe mit Bild (`entwurfIndexLesen`)
    const weck = [...(strom || []).filter((w) => w && String(w.von || "") === "koordinator").map((w) => ({ ms: Number(w.um) || 0, text: String(w.text || ""), griff: true })), ...(entwurf || []).filter((e) => e.bild).map((e) => ({ ms: Number(e.ms) || 0, text: (e.zeilen || []).join(" ") }))]; // prettier-ignore
    // `basis` (C): eine Sprosse der Karte — sie trägt ihr Erbe, nie eine Familie, und liegt in der Tafel (S.C) oder dahinter (S.cWeiter)
    // (platz7, A20a) `M` die Glieder EINER Familie (Mutter und Zeilen der Hand, `familieWurzel`): je Glied der Schluss; die Familie liegt
    // als EINE Zeile — das jüngste offene Glied (`familieRang`) mit Kennung, Titel und Schlüssel, `familie` nennt alle Kennungen; ein Platz,
    // der irgendeine davon nennt, hält sie. Schließt ihr jüngstes Glied, ist die Familie zu; die Läufe (`laeufeVon`) nennen das Soll heute
    // und sperren nie
    const lege = (M, blk) => {
        const st = M.map((x) => [x, schlussAmSoll(x, schlussVonX(x), mutante)]);
        for (const [x, s] of st) if (s && s.falsch) S.zuFalsch.push({ id: x.id, kopf: s.kopf, macher: s.macher, offen: s.falsch });
        const zuM = st.filter(([, s]) => s && !s.halb);
        // zu: ein Kopf der Linie schloss das Glied — es zählt nicht ins WIP-Limit und zieht keinen Platz mehr (Kanban: Done)
        for (const [x, s] of zuM) S.zu.push({ ...x, kopf: s.kopf, macher: s.macher });
        const w = familieWurzel(M[0]);
        // (platz7, A20a; Koordinator 9.12. 21:5x: „schließt sie GRÜN und steht das Soll der Mutter, ist die Familie zu“) DIE FAMILIE
        // SCHLIESST MIT IHREM JÜNGSTEN GLIED: es trug das Soll der Familie (das gemessene Hindernis der Mutter), `lande` schloss es nur
        // GRÜN — jede Forderung (M) seines I gemessen im Soll. Bis hier stand A5 nach A5a zu (9b6676df32) als freie Zeile, die der nächste
        // Platz zöge. Eine neue Zeile der Hand darüber öffnet die Familie wieder; Mutante „Familie bleibt offen“
        const jung = ([a], [b]) => familieRang(b, w) - familieRang(a, w) || M.indexOf(b) - M.indexOf(a); // gleicher Rang: die spätere Zeile der Hand ist jünger
        const juengst = [...st].sort(jung)[0];
        // nennt ein Kopf, nicht älter als dieser Schluss, ein anderes Glied ausdrücklich halb („· SCHLANGE A22a zu · SCHLANGE A22 stufe“,
        // f124adc5f0), steht das Soll der Mutter NICHT — die Familie bleibt offen und dieses Glied trägt sie
        const mutterHalb = (z) => st.some(([x, s]) => x !== juengst[0] && s && s.halb && Number(s.ms) >= Number(z.ms));
        const famZu = M.length > 1 && juengst[1] && !juengst[1].halb && !mutterHalb(juengst[1]) && mutante !== "Familie bleibt offen";
        if (famZu) for (const [x, s] of st) if (!(s && !s.halb)) S.zu.push({ ...x, kopf: juengst[1].kopf, macher: juengst[1].macher, mit: juengst[0].id }); // prettier-ignore
        const offenM = famZu ? [] : st.filter(([, s]) => !(s && !s.halb)).sort(jung);
        const ids = M.map((m) => m.id);
        // (platz2, A56) der vierte Lauf ohne neuen Auftrag zählt an jeder Familie, auch an einer geschlossenen
        const vierte = (z, erbe = erbeVon(z, EI, briefe)) => (blk === "C" ? [] : vierteLaeufe(erbe, weck, ids, RUHE_SEIT, mutante).map((v) => ({ id: z.id, ...v }))); // prettier-ignore
        if (!offenM.length) return void S.vierte.push(...vierte(juengst[0]));
        const [x, s] = offenM[0];
        const h = ids.map((id) => halter(id)).find(Boolean) || null;
        const oh = !h && ortHalt && x.ort ? ortHalt(x) : null;
        const erbe = erbeVon(x, EI, briefe);
        const lf = blk !== "C" ? laeufeVon(erbe, mutante) : null;
        const ru = ruhtVon(erbe, weck, ids, mutante);
        S.vierte.push(...vierte(x, erbe));
        const y = { ...x, halter: h, ...(ids.length > 1 ? { familie: ids } : {}), ...(oh ? { ortHalter: oh } : {}), ...(s ? { halb: { kopf: s.kopf, macher: s.macher } } : {}), ...(erbe.length ? { erbe } : {}), ...(lf ? { laeufe: lf } : {}), ...(ru ? { ruht: ru } : {}) }; // prettier-ignore
        if (blk === "C") return void (S.C.length < SCHLANGE.C ? S.C : S.cWeiter).push(y);
        S[blk].push(y); // der Deckel fällt nach der Ordnung (unten)
    };
    Object.defineProperty(S, "cWeiter", { enumerable: false, writable: true, value: [] });
    Object.defineProperty(S, "zuFalsch", { enumerable: false, writable: true, value: [] }); // (platz8, A24a) GRÜN ohne gemessenes Soll der Zeile
    Object.defineProperty(S, "vierte", { enumerable: false, writable: true, value: [] }); // (platz2, A56) `vierteLaeufe` je Familie
    const gelesen = [];
    for (let i = ab + 1; ab >= 0 && i < zeilen.length && !/^## /.test(zeilen[i]); i++) {
        const z = zeilen[i].trim().startsWith("-") ? schlangeNorm(zeilen[i].trim(), mutante) : null;
        if (!z) continue;
        const m = SCHLANGE_ZEILE.exec(z);
        const F = m ? schlangeFelder(m[6]) : null;
        if (!m || !F.geraet) {
            S.fehlt.push(`Zeile ${i + 1} liest sich nicht (${m ? "kein Feld „Gerät radeon|omen|beide“" : schlangeBruch(z)}): „${z.slice(0, 80)}“`);
            continue;
        }
        const [, blk, n, buch, titel, ort] = m;
        const x = { id: `${blk}${n}`, buch, titel, ort, sprosse: F.sprosse, geraet: F.geraet, welt: F.welt, pose: F.pose, werk: F.werk, notiz: F.notiz }; // prettier-ignore
        x.schluessel = schlangeSchluessel(x);
        x.ohneWelt = zeileOhneWelt(titel, m[6]); // A87: das Feld reist in den Brief (alle[macher].ohneWelt), DEIN WEG und die Karte lesen es
        gelesen.push([x, blk]);
    }
    // (platz7, A20a) die Familien, bevor die erste Zeile liegt (an der Stelle ihres ersten Glieds in PLAN.md); Mutante „Familie zerfällt“
    const fam = new Map();
    for (const [x, blk] of gelesen) {
        const w = mutante === "Familie zerfällt" ? x.id : familieWurzel(x);
        if (!fam.has(w)) fam.set(w, { blk, M: [] });
        fam.get(w).M.push(x);
    }
    for (const { M, blk } of fam.values()) lege(M, blk);
    // (platz8, Schlange A20) DER DECKEL GILT DER WAHL, NIE DEM NAMEN: eine Zeile jenseits des WIP-Limits liegt in `S.jenseits` — die
    // oberste freie und die Tafel sehen sie nicht, `brief --zeile <id>` nimmt sie beim Namen. (platz1, A56) Er fällt NACH der Ordnung
    // halb → frei → ruht (`halbVorn`): bis hier fiel er in der Reihe von PLAN.md, und eine halbe Zeile spät im Plan lag jenseits — offen,
    // von keiner Wahl gesehen; Mutante „halb hinten“
    // (platz2, A56) DAS WIP-LIMIT STOPPT DAS ANFANGEN, NIE DAS FERTIGMACHEN (Anderson 2010, Kanban): jede halbe Zeile, die nicht ruht,
    // bleibt auf der Tafel, auch über dem Deckel — er begrenzt nur die freien; eine ruhende liegt nie auf der Tafel (die Zeile RUHT nennt
    // sie). Bis hier fielen fünf halbe Zeilen (A84 · A91 · A100 · A101 · A83) jenseits, weil zehn halbe A füllten, und ruhende B-Zeilen
    // hielten Plätze der Tafel als „frei“. Der Nerv `stufenOhneFolge` nennt jede halbe jenseits; Mutante „halb hinten“ (die Reihe von
    // PLAN.md, der alte Schnitt)
    for (const blk of ["A", "B"]) {
        const hinten = mutante === "halb hinten";
        const L = hinten ? S[blk] : halbVorn(S[blk]);
        const halbN = hinten ? 0 : L.filter((x) => x.halb && !x.ruht).length;
        const tafel = hinten ? L.slice(0, SCHLANGE[blk]) : L.filter((x) => !x.ruht || mutante === "Ruhe überhört").slice(0, Math.max(SCHLANGE[blk], halbN)); // prettier-ignore
        S[blk] = tafel;
        if (mutante !== "Deckel schneidet") S.jenseits.push(...L.filter((x) => !tafel.includes(x)));
    }
    for (const id of stufenOhneFolge(S)) S.fehlt.push(`NERV Deckel: die halbe Zeile ${id} liegt jenseits des Deckels — keine Wahl sieht sie (Anderson 2010: das WIP-Limit stoppt das Anfangen, nie das Fertigmachen; Täter scripts/lib/brief.cjs schlangeLesen)`); // prettier-ignore
    // (platz8, A20a (2)) C IST ZIEHBAR: jede nächste ungebuchte Sprosse der Wortliste (die mit Maß-Wort zuerst) ist eine Zeile mit fester
    // Kennung (`cZeile`: C<Stelle in plan/worte.json>), Buch, Wort und Ort — als oberste freie und beim Namen. Bis hier trug C weder Buch
    // noch Ort, und `--zeile C1` wurde abgewiesen: kein freier Platz buchte je eine Sprosse aus der Schlange
    const buchJe = new Map();
    for (const x of [...S.A, ...S.B, ...S.jenseits]) if (x.sprosse && !buchJe.has(leiterVon(x.sprosse))) buchJe.set(leiterVon(x.sprosse), x.buch);
    // eine Sprosse, die schon eine Zeile A oder B trägt, ist keine zweite Zeile C (zwei Plätze an EINER Sprosse)
    const getragen = new Set([...S.A, ...S.B, ...S.jenseits, ...S.zu].map((x) => x.sprosse).filter(Boolean));
    const sp = ((worte && worte.sprossen) || []).map((s, i) => ({ s, i })).filter(({ s }) => s.naechste && !s.gebucht && !getragen.has(`${s.leiter} S${s.n}`));
    for (const { s, i } of [...sp.filter(({ s }) => (s.woerter || []).length), ...sp.filter(({ s }) => !(s.woerter || []).length)]) lege([cZeile(s, i, buchJe, cOrte)], "C"); // prettier-ignore
    const hier = geraetVon(geraet);
    // (A20a (1)) der Vorschlag ist der Zug ohne Namen: dieselbe Reihe A → B → C, die oberste, die kein lebender Platz hält
    S.vor = wahlReihe(S, mutante).find((x) => !x.halter && !x.ortHalter && !x.ruht && (!hier || x.geraet === "beide" || x.geraet === hier)) || null; // prettier-ignore
    // (A20a (7)) EINE Zahl: offen sind die Zeilen A und B (unter dem Deckel und jenseits), je Familie eine, ohne geschlossene
    S.offen = schlangeZahl(S).offen;
    return S;
}
// (platz7, A20a (3); Koordinator 9.12. 21:0x: „die Zählung offen · ruhen · zu · Plätze ist EINE reine Funktion an einem Ort, Ansicht, Sieb
// und Kachel lesen sie — nichts zählt im HUD“; 21:3x: „„ruhen“ als Zustand → 0“) DIE ZAHL DER SCHLANGE: offen sind die Zeilen A und B
// (unter dem Deckel und jenseits) — je Familie EINE —, zu die geschlossenen Kennungen (jede einmal), Plätze die lebenden aus Brief, Leben,
// Landung und Heim-Ende (`schlangeHier` → `quellen.plaetze`), `hier` die am Gerät `geraet`. Der Wächter trägt sie im Stand
// (scripts/werkbank.cjs `werkSchlange`), das Sieb (stamm/netz-p2p.js) lässt sie ganz durch, die Ansicht, die Kachel des Geräts
// (scripts/lib/schritt.cjs `geraetKachel`) und der Deckel des Wächters lesen sie. Anderson & Bozheva 2018 (KMM LW 4.1): das Board zählt
// WIP je Klasse, EINE Karte je Arbeit. (rein) → { offen, zu, plaetze, hier }
function schlangeZahl(S, geraet = null) {
    const Z = [...((S && S.A) || []), ...((S && S.B) || []), ...((S && S.jenseits) || [])];
    const pl = (S && S.quellen && S.quellen.plaetze) || [];
    const g = String(geraet || "").toLowerCase();
    return { offen: Z.length, zu: new Set(((S && S.zu) || []).map((x) => x.id)).size, plaetze: pl.length, hier: g ? pl.filter((p) => !p.geraet || p.geraet === g).length : pl.length }; // prettier-ignore
}
// rein: die Leiter einer Sprosse („erleben.spieler.praesenz S1“, „same.preis.ankunft#2“) → „erleben.spieler.praesenz“
const leiterVon = (sp) => String(sp || "").split(/[\s#]/)[0];
// (rein, werkzeug2 A1) die Sprosse der Zeile `id` der Schlange S als „leiter#n“ | null — das Feld der Zeile „<leiter> S<n>“ (A/B, cZeile)
function zeileSprosse(S, id) {
    const x = S && id ? [...(S.A || []), ...(S.B || []), ...(S.C || []), ...(S.jenseits || [])].find((z) => z.id === id) : null;
    const m = /^\s*([a-z]+(?:\.[a-z-]+)+)\s*(?:S|#)(\d+)\s*$/.exec(String((x && x.sprosse) || ""));
    return m ? `${m[1]}#${m[2]}` : null;
}
// (rein, werkzeug1 A53) der Welt-Ort der Zeile `id` → {welt, pose} (die Felder „Welt <seed>“, „Pose px,py,pz>lx,ly,lz“; fehlt eines: null)
function zeileOrt(S, id) {
    const x = S && id ? [...(S.A || []), ...(S.B || []), ...(S.C || []), ...(S.jenseits || [])].find((z) => z.id === id) : null;
    return { welt: (x && x.welt) || null, pose: (x && x.pose) || null, werk: (x && x.werk) || null };
}
// (rein) DIE ZEILE C EINER SPROSSE (A20a (2)): `s` aus plan/worte.json an der Stelle `i` — Kennung C<i+1> (fest, solange die Fassung der
// Wortliste steht; ein Zug kennt sie beim Namen), Buch aus der Zeile A/B derselben Leiter (die Hand nannte es) sonst das letzte Glied
// des Leiter-Namens, Ort aus den Büchern, die `_sprosse("<leiter>", …)` rufen (`cOrte`), der Titel mit dem Wort der Liste; der Schlüssel
// hängt an Leiter, Sprosse und Richter, nie an der Schreibweise des Worts
function cZeile(s, i, buchJe = new Map(), cOrte = null) {
    const w = (s.woerter || []).map((w) => (typeof w === "string" ? w : `${w.wort} ${w.richtung} ${w.soll}${w.einheit && w.einheit !== "zahl" ? " " + w.einheit : ""}`)); // prettier-ignore
    const buch = buchJe.get(s.leiter) || String(s.leiter || "").split(".").pop().toLowerCase().replace(/[^a-z-]/g, "") || "karte";
    const x = { id: `C${i + 1}`, buch, titel: `${String(s.richter || "").slice(0, 160)}${w.length ? ` · Wort ${w.join(" · ")}` : ""}`, ort: ((cOrte && cOrte.get(s.leiter)) || []).slice(0, 2).join(" ") || null, sprosse: `${s.leiter} S${s.n}`, geraet: "beide", notiz: null }; // prettier-ignore
    x.schluessel = schlangeSchluessel({ id: x.id, titel: `${s.leiter} S${s.n} ${s.richter || ""}` });
    // (platz9, A44) das `blind` der Sprosse („Blindpaar Scholle (2AFC ≤ 75 %)“) reist mit der Zeile — es ist ein Posten ihres Solls
    if (Array.isArray(s.blind) && s.blind.length) x.blind = s.blind.map(String);
    return x;
}
// rein: DIE LEISTUNGS-ZEILE des K-Blatts (brief2, Schlange A10; scheibe1 3be45d42 `AnazhRealm.buchScheibeVon`): außerhalb des Buchs
// leistung hält jedes Buch seine Scheibe als Funktion der Änderung — gemessen an den Rissen, die `/akt` → leistung.scheiben je Buch nennt;
// das Profi-Band „Bildzeit ≤ 33 ms“ gehört allein dem Buch leistung (die Summe aller Scheiben, BILD_SCHEIBE.bild)
const leistungsZeile = (buch) => (/^leistung$/.test(String(buch || "")) ? "Bildzeit p95 | ≤ 33 ms | <vorher> | <nachher>" : "dein Buch hält buchScheibeVon(Änderung): Risse in /akt leistung.scheiben | = 0 % der Bilder | <vorher> | <nachher>"); // prettier-ignore
// rein: die Zeilen, die ein neuer Platz belegt — die, die Zeile 1 seiner fünf NENNT (`zeileVon`) und die in der Schlange offen stehen;
// ohne Nennung keine. `mutante` „erste des Buchs“ ist die Wahl bis brief2: die oberste freie Zeile des Buchs, gleich, was der Brief nennt
// → { zeilen: [id], schluessel: [S-…], fremd: [id, die der Brief nennt, die Schlange aber nicht offen trägt] }
// (platz8, A20) `zeile` — die Zeile, die `--zeile <id>` beim Namen nennt: sie gilt, auch wenn Zeile 1 sie nicht nennt; nennt Zeile 1 eine
// andere, ist das ein Widerspruch (`widerspruch`), den der Brief verweigert — er zieht nie eine andere als die genannte
function briefZeilen(gesetz, S, buch, mutante = null, zeile = null) {
    const offen = zeilenAlle(S, mutante);
    if (mutante === "erste des Buchs") {
        const x = offen.find((y) => y.buch === buch && !y.halter);
        return { zeilen: x ? [x.id] : [], schluessel: x ? [x.schluessel] : [], fremd: [] };
    }
    const genannt = zeileVon(gesetz);
    if (zeile && genannt.some((id) => id !== zeile)) return { zeilen: [], schluessel: [], fremd: [], widerspruch: genannt.filter((id) => id !== zeile) };
    const ids = zeile ? [zeile] : genannt;
    // (platz7, A20a) eine Kennung der Familie belegt die Familie — ihre Zeile mit dem Soll heute
    const da = [...new Set(ids.map((id) => offen.find((y) => y.id === id) || offen.find((y) => (y.familie || []).includes(id))).filter(Boolean))]; // prettier-ignore
    return { zeilen: da.map((x) => x.id), schluessel: da.map((x) => x.schluessel), fremd: ids.filter((id) => !da.some((x) => x.id === id)), soll: sollDerZeilen(da) }; // prettier-ignore
}
// (platz8, A24a) das Soll der Zeilen als Posten (scripts/lib/schritt.cjs `sollPosten`) — der Brief nennt sie, `lande` urteilt an ihnen (rein)
const sollDerZeilen = (zeilen) => (zeilen || []).flatMap((x) => postenDerZeile(x).map((p) => ({ ...p, id: x.id })));
// (liest) das Soll der Zeilen, die der Platz hält — `lande` (scripts/werkbank.cjs `urteilVon`) gibt es dem Urteil
// (platz3, A22b) DAS SOLL IST DAS DES LAUFS: der Brief legt es mit den Schlüsseln in die Heim-Datei (`heimBestimmen`), `schritt K` und
// `lande` lesen es dort — ein Gedächtnis, dessen Schlüssel der Lauf ist (ein Brief, ein Leben, eine Zeile); bis hier rechnete jedes K die
// ganze Schlange neu (cat-file, git log, Wort-Strom, Enden: das Glied Ende 1,3–2,0 s). Eine Heim-Datei ohne Soll (ein Brief vor diesem
// Code) rechnet es EINMAL und legt es dazu
// (platz2, A60) das Heim, das `lande` liest — mit dem Nerv heimZug gegen den Brief des Lebens (ein Heim des vorigen Lebens hält die Landung)
function heimDesLaufs(root, autor) {
    const h = require("./welt-boot.cjs").heimLesen(root);
    let b = null;
    try {
        b = JSON.parse(fs.readFileSync(require("./wort.cjs").BRIEFE_ORT, "utf8"))[autor];
    } catch {}
    const nerv = heimZugNerv(h, b, autor);
    if (nerv) throw new Absage(nerv);
    return h;
}
const SOLL_FASSUNG = 2; // die Fassung des Soll-Lesers (schritt.cjs sollPosten); 2 = der ASCII-Pfeil „->“ ist ein Pfeil (platz5 A134)
function landeSoll(root, autor) {
    const WB = require("./welt-boot.cjs");
    const h = heimDesLaufs(root, autor);
    const lauf = !!(h && h.macher === autor && Array.isArray(h.schluessel) && h.schluessel.length);
    // (platz5 A134) das Gedächtnis des Solls trägt die Fassung seines Lesers im Schlüssel — ein Heim mit dem Soll des alten Lesers („2 -> 0“
    // als „> 0“) urteilte nach dem Schnitt weiter falsch (Satz 8: ein Gedächtnis ist wegwerfbar und nie falsch)
    if (lauf && Array.isArray(h.soll) && h.sollFassung === SOLL_FASSUNG) return h.soll;
    const L = landeSchluessel(root, autor);
    if (!L.schluessel.length) return [];
    const soll = sollDerZeilen(zeilenAlle(schlangeHier(root, { ohneGrok: true })).filter((x) => L.schluessel.includes(x.schluessel)));
    if (lauf) WB.heimSchreiben(root, { ...h, soll, sollFassung: SOLL_FASSUNG });
    return soll;
}
// (platz8, A24a) wie viele Zeilen A · B · C ihr Soll als Posten tragen — die ohne beim Namen (die Hand schreibt sie als „<Name> ≤ x“)
const sollLesbar = (S) => {
    const z = ["A", "B", "C"].flatMap((b) => (S && S[b]) || []);
    const ohne = z.filter((x) => !postenDerZeile(x).length).map((x) => x.id);
    return z.length ? ` · Soll als Posten ${z.length - ohne.length} von ${z.length}${ohne.length ? ` (ohne: ${ohne.join(" ")})` : ""}` : "";
};
// die Schlange als Text (`brief` ohne Buch, jedes Ende eines Platzes): je Block die Zeilen mit Halter oder „frei“, vorn die oberste freie
const schlangeText = (S) =>
    [
        S.zug ? zugText(S.zug) : S.vor ? `DIE SCHLANGE schlägt vor: ${S.vor.id} · ${S.vor.buch} · ${S.vor.titel}${S.vor.sprosse ? ` · Sprosse ${S.vor.sprosse}` : ""} — \`brief\` ohne Buch mit WERKBANK_AUTOR zieht sie` : "DIE SCHLANGE: keine freie Zeile für dieses Gerät", // prettier-ignore
        // (A20a (7)) EINE Zahl vorn: offen n (A und B je Familie eine, ohne geschlossene), dazu die Reihe, nach der gezogen wird
        `  OFFEN ${S.offen ?? "?"} (zu ${(S.zu || []).length} · Karte ${((S.C || []).length + ((S.cWeiter || []).length))} Sprossen ziehbar) · Reihe A → B → C, die oberste, die kein lebender Platz hält${sollLesbar(S)}`, // prettier-ignore
        ...["A", "B", "C"].flatMap((b) => [`  ${b} (${S[b].length}/${SCHLANGE[b]})`, ...S[b].map((x) => `    ${x.ref ? x.ref + " " : ""}${x.id} · ${x.halter || (x.ortHalter ? `Ort hält ${x.ortHalter}` : "frei")}${x.halb ? ` · halb ${String(x.halb.kopf).slice(0, 8)} (${x.halb.macher})` : ""}${x.familie ? ` · Familie ${x.familie.join("/")}` : ""}${x.laeufe ? ` · ${x.laeufe.n} Läufe ohne GRÜN — SOLL HEUTE ${x.laeufe.hindernis || "ohne Zahl (das K des jüngsten Laufs)"}` : ""} ·${x.buch ? x.buch + " · " : ""}${x.titel}${x.ort ? ` · Ort ${x.ort}` : ""}${x.sprosse ? ` · Sprosse ${x.sprosse}` : ""} · ${x.geraet}`)]), // prettier-ignore
        ...((S.jenseits || []).some((x) => !x.ruht) ? [`  JENSEITS DES DECKELS (${S.jenseits.filter((x) => !x.ruht).length}, nie die oberste freie, nur beim Namen \`brief --zeile <id> --name <macher>\`): ${S.jenseits.filter((x) => !x.ruht).map((x) => `${x.id}${x.halter ? ` (${x.halter})` : ""}`).join(" · ")}`] : []), // prettier-ignore
        // (A56) eine ruhende Zeile verschwindet nie: sie steht beim Namen mit ihren Läufen und dem EINEN Weck-Griff — Ruhe ist eine Funktion der Linie, kein Streichen
        ...(ruhendeVon(S).length ? [`  RUHT (${ruhendeVon(S).length}, ${RUHE.laeufe} Läufe ohne Werk; wecken: \`node scripts/werkbank.cjs wort "<id> neu: <Hindernis>" --an alle\` als Koordinator oder ein freier Entwurf, dessen ${ENTWURF.ordner}/${ENTWURF.index} sie nennt): ${ruhendeVon(S).map((x) => `${x.id} (${x.ruht.n} Läufe, jüngster ${String(x.ruht.kopf || "verworfen").slice(0, 10)})`).join(" · ")}`] : []), // prettier-ignore
        // (platz2, A56) die zwei Zahlen der Ruhe beim Namen — still bei 0
        ...(stufenOhneFolge(S).length ? [`  STUFE OHNE FOLGE-LAUF (${stufenOhneFolge(S).length}, halb und nicht ruhend jenseits des Deckels — die Wahl sieht sie nie): ${stufenOhneFolge(S).join(" · ")}`] : []), // prettier-ignore
        ...((S.vierte || []).length ? [`  VIERTER LAUF OHNE NEUEN AUFTRAG (${S.vierte.length}, seit dem Gesetz der Ruhe 1a0c7d572e): ${S.vierte.map((v) => `${v.id} ${String(v.kopf).slice(0, 10)} (${v.macher})`).join(" · ")}`] : []), // prettier-ignore
        ...(S.grok ? [`  GROK: offen ${S.grok.offen} · geliefert ${S.grok.geliefert} · letzte Lieferung ${S.grok.letzte || "–"} · ohne Bestellung an der Linie ${S.grok.fehlen}${S.grok.wort ? ` · Wort: ${S.grok.wort.text.slice(0, 100)}` : ""} · nächste: ${(S.grok.naechste || []).map((n) => n.punkt).join(", ")}`] : []), // prettier-ignore
        ...((S.zu || []).length ? [`  ZU (${S.zu.length}, geschlossen von der Landung): ${S.zu.map((x) => `${x.id} ${String(x.kopf).slice(0, 8)} (${x.macher})`).join(" · ")}`] : []), // prettier-ignore
        ...((S.zuFalsch || []).length ? [`  GRÜN OHNE SOLL DER ZEILE (${S.zuFalsch.length}, offen, halb): ${S.zuFalsch.map((x) => `${x.id} ${String(x.kopf).slice(0, 8)} (${x.macher}) fehlt ${x.offen.length}: ${x.offen[0].slice(0, 70)}`).join(" · ")}`] : []), // prettier-ignore
        ...S.fehlt.map((f) => `  FEHLT: ${f}`),
    ].join("\n");
// (platz8, A24a) die Schlange für den Platz, der zog: sein Zug ganz, jeder Block EINE Zeile aus Kennung und Halter — den Titel einer
// fremden Zeile liest kein Lauf, jeder folgende Ruf zahlt ihn (Anthropic 2025, Prompt Caching: Cache-Lesen 0,1 × Eingabe je Token und Ruf;
// gemessen 9.12.: der ziehende Brief 18 619 Zeichen, davon die Tafel mit vollen Titeln ≈ 15 k)
const schlangeKurz = (S) =>
    [
        `  OFFEN ${S.offen ?? "?"} · zu ${(S.zu || []).length} · Reihe A → B → C (die Titel: \`brief\` ohne Namen)`,
        ...["A", "B", "C"].filter((b) => (S[b] || []).length).map((b) => `  ${b}: ${S[b].map((x) => `${x.id} ${x.halter || (x.ortHalter ? `Ort ${x.ortHalter}` : "frei")}${x.halb ? " halb" : ""}`).join(" · ")}`), // prettier-ignore
    ].join("\n");
const macherText = (S) => [S.zug ? zugText(S.zug) : "DIE SCHLANGE: kein Zug", schlangeKurz(S)].join("\n");
// (liest) die Schlange dieses Geräts aus den zwei Quellen des Klons
// (recherche1) dazu der Block „Grok“ (scripts/lib/referenz.cjs `grokBlock`): die Reihe ist eine Funktion DIESER Schlange — je Zeile ein
// Zeichen `ref` (● liegt · ○ bestellt · ✕ frei ohne Bestellung an der Linie · – gehalten), dazu offen, geliefert, letzte Lieferung, Wort
// (liest) `git cat-file --batch` über die Namen `refs` (je Zeile „<rev>:<pfad>“ oder ein Zweig) → { ref: { sha, art, inhalt } } — fehlt
// einer, fehlt sein Eintrag
function catFileBatch(root, refs) {
    const buf = require("child_process").execFileSync("git", ["-C", root, "cat-file", "--batch"], { input: refs.join("\n") + "\n", windowsHide: true, maxBuffer: 1 << 27, stdio: ["pipe", "pipe", "ignore"] }); // prettier-ignore
    const o = {};
    let i = 0;
    for (const ref of refs) {
        const nl = buf.indexOf(10, i);
        if (nl < 0) break;
        const kopf = buf.slice(i, nl).toString("utf8").split(" ");
        i = nl + 1;
        if (kopf[1] === "missing" || kopf.length < 3) continue;
        const n = Number(kopf[2]);
        o[ref] = { sha: kopf[0], art: kopf[1], inhalt: buf.slice(i, i + n).toString("utf8") };
        i += n + 1;
    }
    return o;
}
// (platz7 10.12., A21) DAS GEDÄCHTNIS DER SCHLANGE IST EINE FUNKTION DER SPITZE (Satz 8): die Köpfe der Linie, die eine Zeile tragen, und
// die Orte der Sprossen (`_sprosse("<leiter>", n)` in stamm/, Kernen, Studios) liegen je Spitzen-sha im gemeinsamen git-Verzeichnis — jeder
// Prozess liest sie (Hand, Wächter, node-Ruf); eine neue Spitze rechnet nur den Schritt alt...neu (EIN git log mit Dateien, git grep nur der
// geänderten Bücher), ein Kopf links der neuen Spitze (die Linie sprang zurück) rechnet ganz neu. Band: Stolee 2019 (git commit-graph:
// log -10 6 s → 9 ms, gelaufen wird nur, was der Ausgabe fehlt). Bis hier lebte das Gedächtnis nur im Prozess: jeder Brief der Hand lud
// die Bücher frisch und rechnete git log + git grep der ganzen Linie (Glied Daneben 2,9 s, brief werkbank 5,8 s)
const SCHLANGE_GREP = /^(SCHLANGE|LEHRE|GLIED|HALB|URTEIL|NUTZWERT|GRIFF) [^ ]+: /m;
const SPROSSE_ORT = (d) => d.startsWith("stamm/") || d.startsWith("worlds/") || /-core\.js$/.test(d);
let schlangeGemerkt = { spitze: null, koepfe: [], dateien: {} };
function schlangeGedaechtnis(root, spitze) {
    if (schlangeGemerkt.spitze === spitze) return schlangeGemerkt;
    const cp = require("child_process");
    const git = (...a) => cp.execFileSync("git", ["-C", root, ...a], { encoding: "utf8", windowsHide: true, maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }); // prettier-ignore
    const datei = path.join(gemeinsamerKlon(root), "anazh-schlange-gedaechtnis.json");
    const seit = Date.now() - SCHLANGE_TAGE * 864e5;
    const koepfeVon = (out) => out.split("\x01").filter(Boolean).map((b) => { const [m, h, ct, rumpf, rest] = b.split("\x02"); return { m: m.trim(), h: h.trim(), ms: Number(ct) * 1000, rumpf, pfade: String(rest || "").split("\n").map((x) => x.trim()).filter(Boolean) }; }); // prettier-ignore
    // die Orte: `git grep -o` → { datei: [leiter] }; ohne Treffer endet git mit 1 (kein Fehler), jeder andere Ausgang wirft
    const orteVon = (pfade) => {
        const o = {};
        let out = "";
        try {
            out = git("grep", "-o", "-E", '_sprosse\\(\\s*"[a-z]+(\\.[a-z-]+)+"', spitze, "--", ...pfade);
        } catch (e) {
            if (e.status !== 1) throw e;
        }
        for (const z of out.split("\n")) {
            const r = /^[^:]+:([^:]+):_sprosse\(\s*"([^"]+)"/.exec(z);
            if (r && !(o[r[1]] || []).includes(r[2])) (o[r[1]] = o[r[1]] || []).push(r[2]);
        }
        return o;
    };
    // (A70) DIE ENTWÜRFE AN DER LINIE: { gegenstand: ms } je bild.jpg der Spitze (ls-tree), ms die Zeit des jüngsten Kopfs, der es
    // änderte (0 = älter als SCHLANGE_TAGE) — vorher las der Brief den Ordner des Haupt-Baums (der Stand des Koordinators, nicht der Linie)
    const BILD = /^artifacts\/entwurf\/([^/]+)\/bild\.jpg$/;
    const entwurfDa = () => Object.fromEntries(git("ls-tree", "-r", "--name-only", spitze, "--", "artifacts/entwurf").split("\n").map((d) => BILD.exec(d.trim())).filter(Boolean).map((r) => [r[1], 0])); // prettier-ignore
    let alt = null;
    try {
        alt = JSON.parse(fs.readFileSync(datei, "utf8"));
    } catch {}
    let G = null;
    if (alt && alt.spitze === spitze && alt.tage === SCHLANGE_TAGE) G = alt;
    else if (alt && alt.spitze && alt.tage === SCHLANGE_TAGE) {
        // der Schritt alt...neu: links (<) = die Linie sprang zurück → ganz neu; rechts (>) die neuen Köpfe mit ihren Dateien
        let schritt = null;
        try {
            schritt = koepfeVon(git("log", "--no-merges", "--left-right", `${alt.spitze}...${spitze}`, "--format=%x01%m%x02%H%x02%ct%x02%B%x02", "--name-only")); // prettier-ignore
        } catch {}
        if (schritt && !schritt.some((k) => k.m === "<")) {
            const neu = schritt.filter((k) => SCHLANGE_GREP.test(k.rumpf || "")).map(({ h, ms, rumpf }) => ({ h, ms, rumpf: `${rumpf}\n` })); // prettier-ignore
            G ={ spitze, tage: SCHLANGE_TAGE, koepfe: [...neu, ...alt.koepfe].filter((k) => k.ms >= seit), dateien: { ...alt.dateien } };
            // (A70) die Entwürfe gehen mit: berührt der Schritt artifacts/entwurf/, liest ls-tree neu, die Zeit trägt der Kopf des Schritts
            const ent = schritt.filter((k) => k.pfade.some((d) => d.startsWith("artifacts/entwurf/")));
            if (alt.entwurf && !ent.length) G.entwurf = alt.entwurf;
            else if (alt.entwurf) {
                try {
                    const da = entwurfDa();
                    for (const g of Object.keys(da)) da[g] = alt.entwurf[g] || 0;
                    for (const k of [...ent].reverse()) for (const d of k.pfade) { const r = BILD.exec(d); if (r && r[1] in da) da[r[1]] = k.ms; } // prettier-ignore
                    G.entwurf = da;
                } catch {}
            }
            const pfade = [...new Set(schritt.flatMap((k) => k.pfade))].filter(SPROSSE_ORT);
            if (pfade.length) {
                const o = orteVon(pfade);
                for (const p of pfade) delete G.dateien[p];
                Object.assign(G.dateien, o);
            }
        }
    }
    if (!G) {
        const out = git("log", spitze, "--no-merges", `--since=${SCHLANGE_TAGE} days ago`, "-E", "--grep=^(SCHLANGE|LEHRE|GLIED|HALB|URTEIL|NUTZWERT|GRIFF) [^ ]+: ", "--format=%x01%H%x02%ct%x02%B"); // prettier-ignore
        const koepfe = out.split("\x01").filter(Boolean).map((b) => { const [h, ct, rumpf] = b.split("\x02"); return { h: h.trim(), ms: Number(ct) * 1000, rumpf }; }); // prettier-ignore
        G = { spitze, tage: SCHLANGE_TAGE, koepfe, dateien: orteVon(["stamm/", "*-core.js", "worlds/"]) };
    }
    if (!G.entwurf) {
        try {
            G = { ...G, entwurf: entwurfDa() };
            for (const k of koepfeVon(git("log", spitze, `--since=${SCHLANGE_TAGE} days ago`, "--format=%x01 %x02%H%x02%ct%x02%x02", "--name-only", "--", "artifacts/entwurf")).reverse()) for (const d of k.pfade) { const r = BILD.exec(d); if (r && r[1] in G.entwurf) G.entwurf[r[1]] = k.ms; } // prettier-ignore
        } catch {}
    }
    if (G !== alt) {
        try {
            const tmp = `${datei}.${process.pid}.tmp`;
            fs.writeFileSync(tmp, JSON.stringify(G));
            fs.renameSync(tmp, datei);
        } catch {}
    }
    schlangeGemerkt = G;
    return G;
}
// (liest, A20a (2)) DER ORT EINER SPROSSE: die Bücher der Linie, die `_sprosse("<leiter>", n)` rufen → Map Leiter → [Datei] (in der
// Reihenfolge von git grep: die Pfade sortiert)
function cOrteVon(G) {
    const m = new Map();
    for (const d of Object.keys(G.dateien || {}).sort()) for (const l of G.dateien[d]) m.set(l, [...(m.get(l) || []), d]);
    return m;
}
function schlangeHier(root, o = {}) {
    // (platz6) EIN git-Ruf für Plan-Blatt, Wortliste und Spitze der Linie (`git cat-file --batch`): unter Last kostet jeder Prozess-Start
    // an der Radeon 4 s (9.12. 13:5x: rev-parse 4,0 s, show 8,2 s) — drei Rufe wurden einer, die trockene Schlange sagt sich um so früher
    const batch = (() => { try { return catFileBatch(root, ["origin/koordination:PLAN.md", "origin/punkte-maschine:plan/worte.json", "origin/welt", "origin/welt:artifacts/entwurf/INDEX.txt"]); } catch { return {}; } })(); // prettier-ignore
    const zeig = (ref) => (batch[ref] && batch[ref].inhalt) || "";
    let worte = null;
    try {
        worte = JSON.parse(zeig("origin/punkte-maschine:plan/worte.json"));
    } catch {}
    const WL = require("./wort.cjs");
    // (brief2) die Köpfe der Linie, die eine Zeile tragen (`SCHLANGE <macher>: …` im Rumpf, `schliesseZeile`) — EIN git-Ruf, gefiltert
    // und fürs Erbe die Köpfe, die ihren Macher nennen, mit den Briefen des Wort-Stroms (wort.cjs BRIEFE_ORT)
    // das Gedächtnis trägt die Spitze der Linie im Schlüssel (die Wache fragt jede Minute, `werkSchlange`): steht sie, kein zweiter git log
    let koepfe = [];
    let G = { koepfe: [], dateien: {} };
    let briefe = null;
    try {
        const spitze = (batch["origin/welt"] && batch["origin/welt"].sha) || require("child_process").execFileSync("git", ["-C", root, "rev-parse", "origin/welt"], { encoding: "utf8", windowsHide: true, stdio: ["ignore", "pipe", "ignore"] }).trim(); // prettier-ignore
        G = schlangeGedaechtnis(root, spitze);
        koepfe = G.koepfe;
    } catch {}
    try {
        briefe = JSON.parse(fs.readFileSync(WL.BRIEFE_ORT, "utf8"));
    } catch {}
    // (platz1) DER HALTER EINER ZEILE IST EINE FUNKTION aus Brief, Lebenszeichen und Landung (`zeileBelegt`) — an jedem Gerät dieselbe; die
    // Heim-Dateien dieses Geräts (welt-boot `plaetzeLesen`, ein Platz ohne Ende-Marke hielt seine Zeile auch tot) fallen als Halter
    const gefragt = o.gefragt || [];
    const FW = (() => { try { return WL.wortLesen(); } catch { return null; } })(); // prettier-ignore
    const wach = briefeWach(briefe);
    const leben = lebenszeichen({ F: FW, briefe, gefragt, wach });
    // (A20a (4)) wessen Platz nach seinem Brief schloss, hält nichts; (1) jeder Halter trägt das Gerät seines Briefs
    const ende = endeVon(root, gefragt, Date.now(), wach);
    const plaetze = [...zeileBelegt({ briefe: briefe || {}, leben, koepfe, ende }).reduce((m, x) => m.set(x.wer, [...(m.get(x.wer) || []), x.id]), new Map())].map(([macher, zeilen]) => ({ macher, zeilen, geraet: platzGeraet((briefe || {})[macher]) })); // prettier-ignore
    // (platz1) der Ort der Zeile gegen die Bäume des Geräts (das Wunden-Blatt des Wächters): hält ein lebender Macher eine Datei offen, ist
    // die Zeile nicht frei — der Brief verweigerte sie ohnehin (`ortBelegt` mit den Blobs der Türen)
    let lebend = [];
    try {
        const wb = JSON.parse(fs.readFileSync(o.wundenBlatt || path.join(require("os").tmpdir(), "anazh-werk-wunden.json"), "utf8"));
        lebend = Object.entries((wb && wb.baeume) || {}).map(([p, B]) => ({ pfad: path.resolve(p), ...B }));
    } catch {}
    const ortHalt = (x) => (ortBelegt({ dateien: String(x.ort || "").match(ORT_DATEI) || [], neu: null, baum: "\0", gefragt, lebend, leben }).map((h) => macherVon(h.wer))[0] || null); // prettier-ignore
    // (A70) der INDEX und die Bilder der Entwürfe an der Linie (cat-file oben, ls-tree im Gedächtnis der Spitze), nie der Haupt-Baum
    const entwurf = entwurfIndexLesen(zeig("origin/welt:artifacts/entwurf/INDEX.txt"), G.entwurf || {});
    const S = schlangeLesen(zeig("origin/koordination:PLAN.md"), worte, plaetze, WL.GERAETE[WL.geraetHier()] || WL.geraetHier(), koepfe, briefe, null, ortHalt, FW ? [...FW.worte.values()] : [], cOrteVon(G), entwurf); // prettier-ignore
    Object.defineProperty(S, "quellen", { enumerable: false, value: { koepfe, briefe: briefe || {}, leben, lebend, ende, F: FW, plaetze, entwurf } });
    if (o.ohneGrok) return S;
    try {
        S.grok = require("./referenz.cjs").grokBlock(root, S, worte);
        for (const x of [...S.A, ...S.B]) x.ref = S.grok.je[x.id] || null;
        for (const x of S.C) x.ref = S.grok.je[String(x.sprosse).replace(/\s+S(\d+)$/, "#$1")] || null;
        delete S.grok.je;
    } catch (e) {
        S.fehlt.push(`der Block Grok rechnet nicht: ${String((e && e.message) || e).slice(0, 120)}`);
    }
    return S;
}
// (liest) die Schlüssel, die `lande` in den Rumpf schreibt: die Heim-Datei des Platzes (`schluessel`, gelegt von `brief`), sonst der Brief
// des Machers im Wort-Strom (Zeile 1 der fünf, `briefZeilen` gegen die Schlange von jetzt) — nie die oberste freie Zeile des Buchs → { schluessel, fremd }
// die fünf Zeilen des Briefs dieses Machers (A42: Zeile 1 → GLIED, Zeile 4 → GRIFF im Rumpf) — aus dem Wort-Strom, sonst null
function briefFuenf(autor) {
    try {
        const b = JSON.parse(fs.readFileSync(require("./wort.cjs").BRIEFE_ORT, "utf8"))[autor];
        return (b && b.fuenf) || null;
    } catch {
        return null;
    }
}
// (platz5 A134, Koordinator 14.12. 10:12: platz7 an A129 „· Werk zerfall“ sah wieder den stehenden Wolf, 42 % gedeckt) DAS WERK DES LAUFS
// kommt aus EINER Quelle — der Zeile, die das Heim (oder der Brief) des Laufs nennt; bis hier fragte der Griff `briefFuenf().werk`, das der
// Zug nie schrieb (zugBrief trägt nur `gesetz`), und ein `catch` machte daraus null: die Wand `werkDerZeileWahl` schwieg. (rein) L aus
// landeSchluessel · zeilen der Schlange → { werk } | { absage }; Mutante „Brief allein“ (der Stand bis hier: das Feld des Briefs)
function werkDesLaufs(L, zeilen, mutante = null) {
    if (mutante === "Brief allein") return { werk: (L && L.briefWerk) || null };
    const k = (L && L.schluessel) || [];
    if (!k.length) return { werk: null, welt: null, pose: null }; // kein Lauf, keine Zeile — kein Werk
    const z = (zeilen || []).filter((x) => x && k.includes(x.schluessel));
    if (!z.length) return { absage: `das Werk des Laufs: die Zeile ${k.join(", ")} steht nicht in der Schlange — ohne sie weiß der Griff nicht, ob sie ein Werk trägt (Täter scripts/lib/brief.cjs werkDerZeile)` }; // prettier-ignore
    const je = (f) => z.map((x) => x[f]).find(Boolean) || null;
    return { werk: je("werk"), welt: je("welt"), pose: je("pose") };
}
// Werk, Welt und Pose des Laufs aus seiner Zeile (Absage, wenn die Zeile fehlt) — die Leser: studio reihe|sieh, mappe, blick
// (platz7 A150) auch die Zeile, die eine Landung DIESES Laufs schloss (`S.zu` trägt sie ganz): bis hier las nach der ersten Landung „… zu“
// weder `mappe` noch das Urteil der nächsten Stufe das Werk („die Zeile steht nicht in der Schlange“), die Mappe fiel aus
function ortDesLaufs(root, autor) {
    const S = schlangeHier(root, { ohneGrok: true });
    const W = werkDesLaufs(landeSchluessel(root, autor), [...zeilenAlle(S), ...(S.zu || [])]);
    if (W.absage) throw new Absage(W.absage);
    return W;
}
const werkDerZeile = (root, autor) => ortDesLaufs(root, autor).werk;
function landeSchluessel(root, autor) {
    const h = heimDesLaufs(root, autor);
    let b = null;
    try {
        b = JSON.parse(fs.readFileSync(require("./wort.cjs").BRIEFE_ORT, "utf8"))[autor];
    } catch {}
    const leben = Number((b && b.um) || 0) || null; // (platz2, A56) der Schlüssel des Lebens: das um seines Briefs
    if (h && h.macher === autor && Array.isArray(h.schluessel) && h.schluessel.length) return { schluessel: h.schluessel, fremd: [], leben };
    if (!b || !b.fuenf) return { schluessel: [], fremd: [] };
    return { ...briefZeilen(b.fuenf.gesetz, schlangeHier(root, { ohneGrok: true }), (h && h.buch) || null), leben };
}
async function brief(buch, ctx) {
    const t0 = Date.now();
    const { root, leiterWort } = ctx;
    // (platz7, A21) die Glieder des Briefs in der Zeile ZEIT (werkbank-band-einschwingen.cjs `rufGlied`) — bis hier hieß alles „Ende“
    const glied = typeof ctx.glied === "function" ? ctx.glied : () => {};
    glied("Vorlauf");
    // (platz1) die Schlange ohne Buch fragt die Türen wie der Brief: wer nur über seinen Schritt an einer Tür lebt oder dort einen Blob
    // hält, hält seine Zeile und ihren Ort — bis hier zeigte die Schlange „frei“, wo der Brief verweigerte (A9 9.12., karte2)
    // (platz6) DER ZUG: mit dem Namen eines Platzes (`ctx.autor`, WERKBANK_AUTOR) zieht `brief` ohne Buch atomar (`zugZiehen`); die trockene
    // Schlange sagt er, bevor er eine Tür fragt (bis hier 25,8 s, 9.12.: die Türen antworten unter Last in 6–20 s) — ohne Namen nur die Tafel
    const zeile = zeileArg(ctx);
    if (buch == null || buch === "") {
        const neu = /^[a-z][a-z-]{0,38}\d+$/.test(String(ctx.name || ctx.autor || process.env.WERKBANK_AUTOR || "")) ? String(ctx.name || ctx.autor || process.env.WERKBANK_AUTOR) : null; // prettier-ignore
        if (zeile && !neu) throw new Absage(`brief --zeile ${zeile}: der Name des Platzes fehlt — \`--name <macher>\` oder WERKBANK_AUTOR`);
        const portZ = ctx.port || Number(werkKonfig(gemeinsamerKlon(root)).get("welt")) || 0;
        const WL = require("./wort.cjs");
        const hier = String(WL.GERAETE[WL.geraetHier()] || WL.geraetHier() || "").toLowerCase();
        const auf = String(ctx.auf || "").split(",").map((x) => x.trim()).filter(Boolean);
        const baumZ = ctx.baum ? path.resolve(ctx.baum).replace(/\\/g, "/") : null;
        if (neu && !zeile) {
            const S1 = schlangeHier(root, { ohneGrok: true, wundenBlatt: ctx.wundenBlatt });
            const kann = wahlReihe(S1).some((y) => !y.halter && (y.geraet === "beide" || y.geraet === hier));
            if (!kann) return macherText(Object.assign(S1, { zug: zugZiehen(S1, { neu, hier, baum: baumZ }) }));
        }
        const gefragt = ctx.aktVon ? await tuerenFragen({ ...ctx, port: portZ }).catch(() => []) : [];
        glied("Türen");
        const S = schlangeHier(root, { ohneGrok: !!neu, wundenBlatt: ctx.wundenBlatt, gefragt });
        glied("Schlange");
        if (neu) S.zug = zugZiehen(S, { neu, gefragt, hier, zeile, auf, baum: baumZ });
        glied("Zug");
        // (platz8, A24a) nach dem Schloss: der Ort aus dem Erbe der Zeile (zwei git-Rufe), damit EIN Read je Spanne reicht
        if (S.zug && S.zug.x) (S.zug.ort = ortDesZugs(root, S.zug.x)), (S.zug.zweige = zweigeDerZeile(root, S.zug.x.id)), (S.zug.neu = neu);
        // (platz5, A32) DIE RATSCHE: der jüngste ungelandete Kopf der Zeile am Ursprung liegt dem Nachfolger gestaged im Baum, gleich welcher Platz zieht
        // (platz5, A35) nur in den GENANNTEN Baum des Machers, nie in den Baum, aus dem der Brief läuft (der Wächter fährt dort seinen Code:
        // ein Wechsel des Zweigs unter ihm reißt ihn beim nächsten Neustart — der Verdacht zum Abgang der OMEN 11.12. 09:51)
        if (S.zug && S.zug.x && neu && baumZ && path.resolve(baumZ) !== path.resolve(root)) (S.zug.ratsche = await require("./schritt.cjs").ratscheAuflegen(baumZ, S.zug.x.id, neu)), glied("Ratsche"); // prettier-ignore
        // (platz8, A20) beim Namen zählt nur der Zug: die Tafel der Schlange las der Platz nie (17 Zeilen, ≈ 6 k Zeichen vor dem I)
        // (platz8, A24a) der Platz, der ohne Namen zieht, liest seinen Zug und die Schlange als Kennungen — die vollen Titel nur ohne Namen
        return zeile ? zugText(S.zug) : neu ? macherText(S) : schlangeText(S);
    }
    if (!/^[a-z][a-z0-9-]*[a-z-]$|^[a-z]$/.test(String(buch || "")))
        throw new Absage("brief <buch>: der Name des Buchs, wie seine Zweige heißen (relief für relief1 … relief4; wuchs, flur, fluss …)");
    const jetzt = Date.now();
    const vorT = (ms) => ctx.werkVor(Math.min(ms, jetzt), jetzt);
    const zweigRe = new RegExp(`^${buch}(\\d*)$`);
    const baumArg = ctx.baum ? path.resolve(ctx.baum) : null;
    const tuerCode = "return __bruchZeilen();";
    // DIE FÜNF ZEILEN IM SYSTEM (werk 15, scripts/lib/schritt.cjs `fuenfLesen`): `--fuenf <datei>` füllt die fünf Fächer und legt sie am
    // Buch ab — vor allem anderen gelesen, eine fehlende Zeile bricht beim Namen, bevor der Brief entsteht
    let fuenf = null;
    if (ctx.fuenf) {
        const roh = fs.readFileSync(path.resolve(ctx.fuenf), "utf8");
        const r = require("./schritt.cjs").fuenfLesen(roh);
        if (r.fehler) throw new Absage(r.fehler);
        // (kette1) ZEILE 1 NENNT DAS GLIED (scripts/lib/kette.cjs `gliedAusZeile1`; Schöpfer 9.12.: „machen wir einige dinge im kreis …“): wie
        // Zeile 2 ohne Studio wird Zeile 1 ohne „GLIED: <Domäne>/<Glied>“ abgewiesen — der Kopf schneidet ein Glied der Kette, nie ein Symptom
        const KT = require("./kette.cjs");
        const gl = KT.gliedAusZeile1(roh);
        const d0 = KT.domaeneVon({ buch });
        const kette0 = d0 ? `die Kette ${KT.kettenText(d0)}` : `die Ketten ${KT.DOMAENEN.map((d) => `${d} ${KT.KETTE[d].name.split(" · ")[0]}`).join(" · ")}`;
        if (gl.fehlt) throw new Absage(`brief --fuenf: Zeile 1 (gesetz) nennt kein Glied — „GLIED: <Domäne>/<Glied>“ (${kette0}); der Kopf schneidet ein Glied als reine Funktion im Kern, nie ein Symptom im Bild`); // prettier-ignore
        if (gl.fehler) throw new Absage(`brief --fuenf: Zeile 1 (gesetz) nennt „GLIED: ${gl.roh}“ — ${gl.fehler} (${kette0})`);
        // „1. GLIED: …“ verlor sein Wort an den Kopf-Schnitt von `fuenfLesen` — es kommt zurück, das Glied steht vorn im Gesetz
        if (!/\bGLIED:/.test(r.fuenf.gesetz)) r.fuenf.gesetz = r.fuenf.gesetz.startsWith(gl.roh) ? `GLIED: ${r.fuenf.gesetz}` : `GLIED: ${gl.glied.name} · ${r.fuenf.gesetz}`; // prettier-ignore
        r.glied = gl.glied;
        fuenf = r;
    }

    // ── ohne git (jeder git-Ruf kostet an der Radeon unter Last ≈ 1,2 s): der gemeinsame Klon, seine Konfiguration, die Zweige des
    // Buchs und ihre Bäume, die fremden Zweige an origin — alles aus den Dateien des Klons ──
    const gemein = gemeinsamerKlon(root);
    const konf = werkKonfig(gemein);
    const port = ctx.port || Number(konf.get("welt")) || 0;
    const heimFrage = ctx.aktVon && port ? tuerenFragen({ aktVon: ctx.aktVon, port }) : null; // läuft neben Runde 1
    glied("Fuenf");

    // ── Runde 1: die Linie mit Betreff, Rumpf und Dateien · die Wortliste und der Stand der Karte · das Bruch-Buch der Welt ──
    // (platz7, A21) DIE RUNDE RECHNET, DER FADEN LIEST DANEBEN: was nicht aus ihr folgt (Ref-Logs, Wunden-Blatt, Übergabe-Blätter, die
    // Schlange, der Vorrat der Referenz), liest der Faden, während git rechnet; die Linie (2,4 MB, 10.12.) schreibt git in eine Datei, damit
    // keine Röhre vollläuft, solange der Faden liest — bis hier standen Vorgänger 0,7 s und Referenz 0,8 s NACH der Runde im Faden
    const linieDatei = path.join(require("os").tmpdir(), `anazh-brief-linie-${process.pid}-${jetzt}-${Math.random().toString(36).slice(2, 8)}.txt`); // prettier-ignore
    const runde1 = Promise.all([
        git(root, "log", "origin/welt", "--no-merges", `--since=${BRIEF.linieTage} days ago`, "--format=%x01%H%x02%ct%x02%s%x02%b%x02", "--name-only", `--output=${linieDatei}`).then((r) => { try { return { ...r, out: r.ok ? fs.readFileSync(linieDatei, "utf8") : "" }; } catch (e) { return { ok: false, out: "", err: e.message }; } finally { fs.rmSync(linieDatei, { force: true }); } }), // prettier-ignore
        git(root, "show", "origin/punkte-maschine:plan/worte.json"),
        git(root, "show", "origin/punkte-maschine:vision/karte-2-stand.json"),
        port ? ctx.lies(port, tuerCode, BRIEF.tuerMs).then((r) => (r && r.ergebnis ? { zeilen: r.ergebnis } : { fehler: (r && r.fehler) || "leer" }), (e) => ({ fehler: e.message })) : Promise.resolve({ fehler: "kein Port (git config werkbank.welt)" }), // prettier-ignore
        // (platz7, A21) das Gesetz der Macher an der Linie und sein letzter Kopf in derselben Runde — bis hier zwei sync Prozesse im Druck (0,5 s)
        git(root, "show", "origin/welt:.claude/agents/champion.md"),
        git(root, "log", "-1", "--date=format:%d.%m. %H:%M", "--format=%h · %ad · %s", "origin/welt", "--", ".claude/agents/champion.md"),
    ]);
    glied("Runde-Start");
    // (platz7, A21) die Ref-Logs der Zweige (≈ 4 500 Dateien, 534 Bäume, 10.12.: 0,9 s im Faden) liest der Faden NACH dem Start der Runde,
    // während git rechnet — bis hier standen sie davor und die Runde wartete auf sie
    const hauptBaum = path.dirname(gemein);
    const vorlage = ctx.blaetter || konf.get("blaetter") || `${hauptBaum.replace(/\\/g, "/")}/artifacts/meister-{tag}`;
    const vorlageQuelle = ctx.blaetter ? "--blaetter (gesetzt in git config werkbank.blaetter)" : konf.has("blaetter") ? "git config werkbank.blaetter" : "ohne Wort: <Hauptbaum>/artifacts/meister-{tag} — ein Gerät mit anderem Ort setzt einmal `--blaetter <ordner mit {tag}>`"; // prettier-ignore
    // (platz7, A21) Bäume und Buch-Zweige wartet der Faden ab (≈ 120 Griffe); erst danach füllen die Ref-Logs an origin (≈ 1 175 stat) den
    // Threadpool (libuv: 4 Fäden) bis zur Runde — vorn in der Reihe hielten sie das Glied Zweige 0,2–0,6 s an
    const wartZ = Date.now();
    const [baumVon, zweigeRoh] = await Promise.all([zweigBaeume(gemein, zweigRe), refLogs(path.join(gemein, "logs", "refs", "heads"), zweigRe)]); // prettier-ignore
    const nervZweige = zweigeWartenNerv((Date.now() - wartZ) / 1000);
    const fernP = refLogs(path.join(gemein, "logs", "refs", "remotes", "origin"), null, jetzt - BRIEF.zweigH * 3600e3, { refs: path.join(gemein, "refs", "remotes", "origin"), packed: path.join(gemein, "packed-refs") }); // prettier-ignore
    const zweige = zweigeRoh.map((z) => ({ ...z, n: Number(zweigRe.exec(z.name)[1] || 0), baum: baumVon.get(z.name) || null })); // prettier-ignore
    zweige.sort((a, b) => b.n - a.n || b.ms - a.ms);
    glied("Zweige");
    const reflogRoh =zweige.map((zw) => ({ zw, taten: reflogTaten(path.join(gemein, "logs", "refs", "heads", zw.name)) }));
    const buchBaeume = [...new Set(zweige.filter((z) => z.baum).map((z) => z.baum))];
    const baum = baumArg || buchBaeume[0] || path.resolve(root);
    // (platz7, A21) Stand und Abstand des Baums folgen nicht aus der Linie: git rechnet sie ab hier neben der Runde, statt nach ihr in
    // Runde 2 (Glied Baum 0,4 s, 10.12.) — kein Schritt bis dorthin schreibt in den Baum
    const baumP = Promise.all([git(baum, "status", "--porcelain=v1", "-b"), git(baum, "rev-list", "--left-right", "--count", "HEAD...origin/welt")]); // prettier-ignore

    // das Wunden-Blatt des Wächters (EINE Datei, dieselbe, die der Wunden-Kopf jeder Antwort liest)
    let blatt = null;
    try {
        blatt = JSON.parse(fs.readFileSync(ctx.wundenBlatt, "utf8"));
    } catch {}
    const lebend = Object.entries((blatt && blatt.baeume) || {}).map(([p, B]) => ({ pfad: path.resolve(p), ...B }));
    for (const B of lebend) if (zweigRe.test(B.name) && !buchBaeume.includes(B.pfad)) buchBaeume.push(B.pfad);

    // der Vorgänger: das jüngste Übergabe-Blatt des Buchs in jedem Ordner der Vorlage
    const blaetter = [];
    for (const o of blattOrdner(vorlage)) {
        let namen = [];
        try {
            namen = fs.readdirSync(o);
        } catch {}
        for (const n of namen) {
            const m = new RegExp(`^uebergabe-${buch}(\\d*)\\.md$`).exec(n);
            if (m) blaetter.push({ pfad: path.join(o, n), n: m[1] ? Number(m[1]) : 0, ms: fs.statSync(path.join(o, n)).mtimeMs });
        }
    }
    blaetter.sort((a, b) => b.n - a.n || b.ms - a.ms);
    const vorgaenger = blaetter[0] || null;
    const blattText = vorgaenger ? fs.readFileSync(vorgaenger.pfad, "utf8") : "";
    glied("Blaetter");
    const nr = Math.max(0, ...zweige.map((z) => z.n), ...blaetter.map((b) => b.n)) + 1;
    // DER NAME DES MACHERS IST EINGABE (werk19; Wort des Koordinators 7.12.: „`brief` nimmt den Namen des Machers als Eingabe statt
    // max + 1 aus dem Zweig“): der Koordinator nennt ihn (`--name`), der Brief zählt nur vor, welcher frei wäre — nie still gezählt
    if (!ctx.name) throw new (require("./absage.cjs").Absage)(`brief ${buch}: der Name des Machers fehlt — \`--name <macher>\` (frei nach Zweigen und Blättern: ${buch}${nr})`); // prettier-ignore
    const neu = String(ctx.name);
    const ordnerHeute = vorlage.replace("{tag}", heuteTag());
    // DIE HEIM-TÜR UND DAS SCHLOSS DES BAUMS (tuer1): beide Türen nach Last gefragt, der Baum eines lebenden Machers verweigert — vor
    // jedem Satz des Briefs; die Wahl liegt danach im git-Verzeichnis des Baums (welt-boot.cjs `heimSchreiben`)
    // die Zeile der Schlange, die dieser Platz zieht (tuer4): die oberste freie seines Buchs — die Werkstatt nennt ihn dort als Halter
    // (brief2) die Zeilen, die Zeile 1 der fünf NENNT (`briefZeilen`) — nie die oberste freie des Buchs; ohne Nennung belegt der Platz nichts
    let S0 = null;
    // (platz8, A20) `--zeile <id>` nimmt die Zeile beim Namen, auch jenseits des WIP-Deckels — nennt Zeile 1 eine andere, oder steht sie nicht
    // offen, endet der Brief beim Namen; nennt Zeile 1 sie nicht, schreibt der Brief „<id> der Schlange“ vor das Gesetz (der Brief im Wort-Strom
    // trägt sie so an jedes Gerät, `zeileVon`)
    const zeileF = fuenf ? zeile : null;
    glied("Daneben");
    const belegt =(() => { try { S0 = schlangeHier(root, { ohneGrok: true, wundenBlatt: ctx.wundenBlatt }); return briefZeilen(fuenf && fuenf.fuenf && fuenf.fuenf.gesetz, S0, buch, null, zeileF); } catch { return { zeilen: [], schluessel: [], fremd: [] }; } })(); // prettier-ignore
    if (belegt.widerspruch) throw new Absage(`brief --zeile ${zeileF}: Zeile 1 der fünf nennt ${belegt.widerspruch.join(", ")} — der Brief zieht nie eine andere Zeile als die genannte; schreibe „${zeileF} der Schlange“ in Zeile 1`); // prettier-ignore
    if (zeileF && !belegt.zeilen.includes(zeileF)) throw new Absage(`brief --zeile ${zeileF}: die Zeile steht nicht offen in der SCHLANGE (zu, oder nicht in PLAN.md) — \`brief --zeile ${zeileF} --name ${ctx.name || "<macher>"}\` nennt den Grund`); // prettier-ignore
    if (zeileF && !zeileVon(fuenf.fuenf.gesetz).includes(zeileF)) fuenf.fuenf.gesetz = `${zeileF} der Schlange · ${fuenf.fuenf.gesetz}`;
    // (werkzeug2, A1) DIE SPROSSE DER ZEILE reist mit dem Brief: das Feld „Sprosse <leiter> S<n>“ der belegten Zeile wird `fuenf.sprosse`
    // („leiter#n“) — das K-Tor (schritt.cjs kOhneSprosse) bietet sie als ERSTES an, vor jedem Ort (vorher erreichte sie es nie: 0 von 4)
    if (fuenf && fuenf.fuenf) fuenf.fuenf.sprosse = zeileSprosse(S0, zeileF || belegt.zeilen[0]);
    if (fuenf && fuenf.fuenf) Object.assign(fuenf.fuenf, zeileOrt(S0, zeileF || belegt.zeilen[0])); // A53: blick/bild lesen welt/pose
    glied("Schlange");
    const refVorrat = await require("./referenz.cjs").briefVorrat(root); // die Stempel im Pool, während runde1 in git rechnet
    glied("Vorrat");
    const [linie, worte, stand, tuer, gesetzLinie, gesetzZuletzt] = await runde1;
    glied("Linie");
    const gelandet = new Map();
    for (const blk of linie.out.split("\x01").filter(Boolean)) {
        const [h, t, s, b, rest] = blk.split("\x02");
        gelandet.set(h.trim(), { ms: Number(t) * 1000, betreff: s, rumpf: b, dateien: (rest || "").split("\n").map((x) => x.trim()).filter(Boolean) }); // prettier-ignore
    }
    const W = worte.ok ? JSON.parse(worte.out) : null;
    const S = stand.ok ? JSON.parse(stand.out) : null;
    const fern = (await fernP).filter((z) => !STAMM_ZWEIGE.test(z.name) && !gelandet.has(z.h));
    const taten = new Map();
    for (const { zw, taten: tz } of reflogRoh) for (const x of tz) if (gelandet.has(x.h)) taten.set(x.h, { ...gelandet.get(x.h), h: x.h, zweig: zw.name }); // prettier-ignore
    const koepfe = [...taten.values()].sort((a, b) => b.ms - a.ms);
    // (platz1) DIE ZEILE ATOMAR, DER ORT FREI (`zeileBelegt`, `ortBelegt`): mit den Antworten der Türen, vor der Heim-Datei und vor jedem Satz —
    // hält ein lebender Macher die Zeile oder eine Datei ihres Orts, endet der Brief beim Namen und belegt nichts
    const auf = String(ctx.auf || "").split(",").map((x) => x.trim()).filter(Boolean);
    const orteDerZeilen = belegt.zeilen.flatMap((id) => String((zeilenAlle(S0).find((x) => x.id === id) || {}).ort || "").match(ORT_DATEI) || []); // prettier-ignore
    let geprueft = false;
    const pruef = (gefragt) => {
        geprueft = true;
        if (!belegt.zeilen.length) return;
        const Q = (S0 && S0.quellen) || { koepfe: [], briefe: {} };
        // (platz6) im Schloss der Schlange mit den Briefen JETZT, und wer besteht, legt seinen Brief im selben Schloss — zwei Briefe derselben
        // Zeile in derselben Sekunde: der zweite sieht den ersten (bis hier lasen beide das Brief-Buch vor den Türen, ≈ 20 s vor dem Schreiben)
        zugSchloss(() => {
            const j = Date.now();
            const { briefe, F } = briefeJetzt(j);
            const leben = lebenszeichen({ F, briefe, gefragt, wach: briefeWach(briefe, j) }, j);
            const zeilen = zeileBelegt({ ids: belegt.zeilen, neu, briefe, leben, koepfe: Q.koepfe, auf, ende: Q.ende }, j);
            const orte = ortBelegt({ dateien: orteDerZeilen, neu, baum, gefragt, lebend, leben, auf }, j);
            const nein = belegtNein({ zeilen, orte }, j);
            if (nein) throw new Absage(nein);
            if (!(briefe[neu] && zeileVon(briefe[neu].fuenf && briefe[neu].fuenf.gesetz).join() === belegt.zeilen.join() && j - briefe[neu].um < BELEGT.lebenMs)) require("./wort.cjs").wortAnhaengen([{ b: { macher: neu, um: j, studio: null, fuenf: fuenf.fuenf } }]); // prettier-ignore
        });
    };
    glied("Vorgänger");
    const heim = ctx.aktVon ? await heimBestimmen({ aktVon: ctx.aktVon, port, baum, neu, jetzt, buch, belegt, fuenf: fuenf && fuenf.fuenf, ohneOrt: !baumArg && path.resolve(baum) === path.resolve(root), pruef, gefragtVorab: heimFrage, glied }) : null; // prettier-ignore
    if (!geprueft) pruef([]);
    glied("Heim");

    // die Dateien des Buchs: was seine Köpfe an der Linie trugen und was seine Bäume offen halten
    const dateien = new Map(); // Datei → Zahl der Köpfe des Buchs, die sie trugen
    for (const k of koepfe) for (const d of k.dateien) if (!NIE_BUCH.test(d)) dateien.set(d, (dateien.get(d) || 0) + 1);
    for (const B of lebend.filter((B) => buchBaeume.includes(B.pfad))) for (const o of B.offen) if (!NIE_BUCH.test(o.d)) dateien.set(o.d, Math.max(2, dateien.get(o.d) || 0)); // prettier-ignore
    let manifest = [];
    try {
        manifest = JSON.parse(fs.readFileSync(path.join(root, "cores.manifest.json"), "utf8"));
    } catch {}
    const kernVon = (d) => (manifest.find((c) => (c.scripts || []).includes(d)) || {}).id || null;
    const kerne = new Set([...dateien.keys()].map(kernVon).filter(Boolean));
    const trifft = (d, b) => dateien.has(d) || (b && kerne.has(b)) || kerne.has(kernVon(d));

    // die Nachbarn: (1) die Bäume des Geräts (Wunden-Blatt) mit offenen Dateien des Buchs, (2) die Arbeiter der anderen Geräte
    // (Hauptbuch, im Wunden-Blatt), (3) die fremden Zweige an origin
    const nachbarn = [];
    for (const B of lebend) {
        const offen = B.offen.filter((o) => trifft(o.d, o.buch));
        const eigen = buchBaeume.includes(B.pfad);
        if (offen.length || eigen) nachbarn.push({ art: eigen ? "buch" : "baum", name: B.name, wo: B.pfad, offen: offen.map((o) => o.d), gelandet: B.gelandet && B.gelandet[0] }); // prettier-ignore
    }
    for (const p of buchBaeume) if (!nachbarn.some((x) => x.wo === p)) nachbarn.push({ art: "buch", name: (zweige.find((z) => z.baum === p) || {}).name || "?", wo: p, offen: [], still: true }); // prettier-ignore
    const fremd = [];
    for (const [g, F] of Object.entries((blatt && blatt.fremd) || {}))
        for (const a of F.arbeiter || []) {
            const b = (a.buecher || []).filter((x) => kerne.has(x) || dateien.has(x));
            if (b.length) fremd.push({ name: a.name, geraet: g, buecher: b, gehoert: F.gehoert });
        }

    // ── Runde 2: der Baum · die Zeilen der Nachbarn (diff -U0 gegen die Basis mit der Linie) · die fremden Zweige an origin ──
    const mitOffen = nachbarn.filter((x) => x.offen.length);
    const fernLies = fern.slice(0, BRIEF.zweigeMax);
    const [[baumStatus, baumAbstand], ...zeilen] = await Promise.all([
        baumP,
        ...mitOffen.map((x) => git(x.wo, "diff", "-U0", "--merge-base", "origin/welt", "--", ...x.offen)),
        ...fernLies.map((z) => git(root, "diff", "-U0", `origin/welt...${z.h}`)),
    ]);
    glied("Baum", `${2 + mitOffen.length + fernLies.length} git`);
    mitOffen.forEach((x, i) => (x.bereiche = diffBereiche(zeilen[i].out)));
    const fernTreffer = [];
    fernLies.forEach((z, i) => {
        const b = diffBereiche(zeilen[mitOffen.length + i].out);
        const d = [...b.keys()].filter((x) => trifft(x));
        if (d.length) fernTreffer.push({ ...z, dateien: d, bereiche: b });
    });

    // die Sprossen: die Leitern, die Köpfe und Blatt des Buchs beim Namen nennen, und die Gesetz-Zeilen `_sprosse` seiner Dateien
    const jeSprosse = new Map((W ? W.sprossen : []).map((s) => [`${s.leiter}#${s.n}`, s]));
    const leitern = new Set((W ? W.sprossen : []).map((s) => s.leiter));
    const genannt = new Map(); // leiter → Set(n | 0) · wo
    const nenne = (l, n, wo) => {
        if (!leitern.has(l)) return;
        const e = genannt.get(l) || genannt.set(l, { n: new Set(), wo: new Set() }).get(l);
        e.n.add(n || 0);
        e.wo.add(wo);
    };
    for (const k of koepfe) for (const m of `${k.betreff || ""}\n${k.rumpf || ""}`.matchAll(leiterWort)) nenne(m[1], m[2] && Number(m[2]), `Kopf ${k.h.slice(0, 8)}`); // prettier-ignore
    for (const m of blattText.matchAll(leiterWort)) nenne(m[1], m[2] && Number(m[2]), "Blatt");
    // die Gesetz-Zeilen `_sprosse` in den EIGENEN Dateien des Buchs (getragen von ≥ 2 seiner Köpfe oder offen in seinem Baum — die Regel
    // von `frontBereich`): sie nennen, WO eine genannte Leiter schon spricht; eine neue Leiter bringen sie nur, wenn Köpfe und Blatt
    // keine nennen (ein Kern wie vegetation-streu.js trägt die Gesetze vieler Bücher)
    const schonGenannt = genannt.size > 0;
    // nur Bücher der Welt: ein Werkzeug unter scripts/ trägt `_sprosse` in Selbsttest-Attrappen (studio3 6.12.: der Brief des Buchs
    // studio nannte `mensch.nahrung.flur S2` aus scripts/werkbank.cjs:9118, einer Attrappe der Leiter)
    for (const d of [...dateien].filter(([d, n]) => n >= 2 && !/^scripts\//.test(d)).map(([d]) => d)) {
        let t = "";
        try {
            t = fs.readFileSync(path.join(root, d), "utf8");
        } catch {}
        for (const m of t.matchAll(/_sprosse\(\s*"([a-z]+(?:\.[a-z]+)+)",\s*(\d+)/g)) if (!schonGenannt || genannt.has(m[1])) nenne(m[1], Number(m[2]), `${d}:${t.slice(0, m.index).split("\n").length}`); // prettier-ignore
    }
    const sprossen = [];
    for (const [l, e] of genannt) {
        const alle = (W ? W.sprossen : []).filter((s) => s.leiter === l).sort((a, b) => a.n - b.n);
        const gebucht = (s) => s.gebucht === true || s.n <= (s.heute || 0);
        const ns = [...e.n].filter(Boolean);
        // eine Leiter ohne Nummer: ihre nächste offene Sprosse
        if (e.n.has(0)) {
            const nx = alle.find((s) => s.naechste) || alle.find((s) => !gebucht(s));
            if (nx && !ns.includes(nx.n)) ns.push(nx.n);
        }
        for (const n of ns.sort((a, b) => a - b)) sprossen.push({ l, n, s: jeSprosse.get(`${l}#${n}`), wo: [...e.wo], gebucht });
    }

    // die Wunden des Buchs JETZT: der Wunden-Kopf jedes Baums des Buchs (dieselbe Quelle wie jede Werkbank-Antwort) und die Zeilen des
    // Bruch-Buchs der Welt, die eine Datei, einen Zweig oder eine Sprosse des Buchs nennen
    const nervJson = (p) => {
        try {
            return { u: JSON.parse(fs.readFileSync(p, "utf8")), um: fs.statSync(p).mtimeMs };
        } catch {
            return null;
        }
    };
    const folgeDatei = blatt && blatt.linie ? path.join(blatt.linie, "artifacts", "glieder-lauf", "nerv-letzt.json") : null;
    const folge = folgeDatei ? Object.assign(nervJson(folgeDatei) || {}, { datei: folgeDatei }) : null;
    const wunden = [];
    for (const p of buchBaeume) for (const z of ctx.wundenZeilen(blatt, p, nervJson(path.join(p, "artifacts", "glieder-lauf", "nerv-letzt.json")), folge, jetzt)) wunden.push(`${path.basename(p)} · ${z}`); // prettier-ignore
    const namen = [...new Set([...zweige.map((z) => z.name), ...nachbarn.filter((x) => x.art === "buch").map((x) => x.name)])];
    const leiterNamen = sprossen.map((x) => `${x.l} S${x.n}`);
    const bruch = Array.isArray(tuer.zeilen)
        ? [...new Set(tuer.zeilen.filter((roh) => { const z = String(roh).replace(NUR_UMSTAND, ""); return namen.some((n) => new RegExp(`(^|[^\\w-])${n}([^\\w-]|$)`).test(z)) || ctx.nervEigen(z, [...dateien.keys()]) || leiterNamen.some((x) => z.includes(x)); }))] // prettier-ignore
        : null;
    // DAS WISSEN AM ORT (tuer5, `ortWissen`): die Dateien aus Zeile 5 und die des Buchs → die Sprossen, die der Ort berührt (das K muss eine
    // nennen, sonst weigert sich `schritt K`), die Lehren der Köpfe an diesen Dateien zuerst (die Median-Gewichte der E-Blätter des
    // Buchs fielen mit A14: jedes E steht auf der Basis, scripts/lib/schritt.cjs NUTZWERT_BASIS)
    const ortDateien = [...new Set([...((fuenf && String(fuenf.fuenf.ort || "").match(ORT_DATEI)) || []), ...dateien.keys()])].filter((d) => fs.existsSync(path.join(root, d))); // prettier-ignore
    const ow = await ortWissen(root, ortDateien, W);
    glied("Ort");

    // ── der Druck ──
    const leise = (z) => String(z).replace(/[❌⛔]\s*/g, "").replace(/(?<![A-Za-zÄÖÜäöüß])ROT(?![A-Za-zÄÖÜäöüß])/g, "rot"); // ein Vermerk heißt nie ROT (urteil-zeile)
    const o = [];
    const p = (z = "") => o.push(z);
    if (nervZweige) p(nervZweige);
    p(`Lies zuerst DIE GOLDENE DEFINITION in CLAUDE.md — sie ist bindend. Du bist der Macher „${buch} ${nr}“. Arbeite nach \`.claude/agents/champion.md\` (IPERKA).`); // prettier-ignore
    // DAS GESETZ DER MACHER IST DAS DER LINIE (werk 15; Vorversuch 6.12.: die Sitzung des Koordinators lädt `champion.md` aus dem
    // Hauptbaum — dort stand es seit dem 4.12., ohne die Methode, und 36 von 36 Machern der Radeon bekamen kein Pflichtenheft ins Gesetz):
    // der Brief trägt das Gesetz der Linie (origin/welt, nie WIP eines Baums) in den Hauptbaum, bevor der Macher startet — und sagt es
    {
        const ziel = path.join(hauptBaum, ".claude", "agents", "champion.md");
        try {
            if (!gesetzLinie.ok) throw new Error("git show origin/welt:.claude/agents/champion.md scheiterte");
            const linie = gesetzLinie.out;
            const da = fs.existsSync(ziel) ? fs.readFileSync(ziel, "utf8") : "";
            if (linie && linie.replace(/\r\n/g, "\n") !== da.replace(/\r\n/g, "\n")) {
                const alt = da ? fs.statSync(ziel).mtime : null;
                fs.writeFileSync(ziel, da.includes("\r\n") ? linie.replace(/\r?\n/g, "\r\n") : linie);
                p(`**Das Gesetz der Macher erneuert:** \`${ziel.replace(/\\/g, "/")}\` (aus ihm lädt die Sitzung den Macher) stand ${alt ? `seit ${alt.toISOString().slice(0, 10)}` : "nicht"} — jetzt das der Linie (origin/welt).`); // prettier-ignore
            }
            // EIN GESETZ GILT ERST VERKÜNDET (werk 16): der Brief nennt den Kopf, der das Gesetz zuletzt änderte — der Macher weiß, wessen
            // Regel er liest, der Koordinator, welche Verkündung (`lande` → `wort`, scripts/lib/wort.cjs `verkuendung`) er gelesen haben muss
            const zuletzt = gesetzZuletzt.ok ? gesetzZuletzt.out.trim() : "";
            if (zuletzt) p(`**Dein Gesetz zuletzt geändert:** ${zuletzt.slice(0, 200)}`);
        } catch (e) {
            p(`**Das Gesetz der Macher ist alt:** \`${ziel.replace(/\\/g, "/")}\` ließ sich nicht erneuern (${e.message.slice(0, 120)}) — der Macher lädt ein anderes Gesetz als die Linie.`); // prettier-ignore
        }
    }
    glied("Gesetz");
    // (kette1) DIE KETTE OBEN (scripts/lib/kette.cjs): die Domäne des Buchs (das Glied aus Zeile 1, sonst sein Name, sonst die Betreffe
    // seiner Köpfe) mit jedem Glied und seinem Stand aus Kern, Welt-Dateien und Linie — und der KREIS-Nerv über dieselbe Linie, die der Brief
    // schon las (kein zweiter git-log); ein Kreis der Kette steht beim Namen, die übrigen gezählt
    {
        const KT = require("./kette.cjs");
        const L = [...gelandet].map(([h, k]) => ({ h, ms: k.ms, betreff: k.betreff, dateien: k.dateien }));
        const d = KT.domaeneVon({ buch, glied: fuenf && fuenf.glied, betreffe: koepfe.map((k) => k.betreff) });
        const tK = Date.now();
        const kreise = KT.kreiseLesen(root, jetzt, L);
        const tS = Date.now();
        const stand = d ? KT.ketteStand(root, d, L.filter((k) => k.ms >= jetzt - KT.KREIS.stunden * 3600e3)) : null;
        const nervStand = KT.standNerv(stand && stand.gedaechtnis);
        for (const z of KT.ketteZeilen(d, stand, { glied: fuenf && fuenf.glied, kreise })) p(z);
        const fremdK = kreise.filter((k) => k.d !== d);
        // (platz8, A24a) die Kreise anderer Ketten gezählt, nie beim Namen — sie liest ihr eigener Macher (≈ 200 Zeichen in jedem Ruf)
        p(`- die Linie trägt ${kreise.length} KREIS${kreise.length === 1 ? "" : "E"}${fremdK.length ? ` (${fremdK.length} in anderen Ketten)` : ""} · Kette und Nerv ${Date.now() - tK} ms (Kreise ${tS - tK} · Stand ${Date.now() - tS}${stand && stand.gedaechtnis ? (stand.gedaechtnis.treffer ? " aus dem Gedächtnis" : " gelesen") : ""})`); // prettier-ignore
        if (nervStand) p(nervStand);
    }
    glied("Kette");
    p();
    // (a) der Baum
    const st = baumStatus.out.split("\n").filter(Boolean);
    const zweigIst = (/^## ([^.\s]+)/.exec(st[0] || "") || [])[1] || "?";
    const wip = st.slice(1).filter((z) => !/^\?\? /.test(z)).length;
    const neuDat = st.slice(1).length - wip;
    const [vorn, hinten] = baumAbstand.out.trim().split(/\s+/).map(Number);
    const B0 = lebend.find((B) => B.pfad === baum);
    const offenB = B0 ? B0.offen.length : 0;
    // der Zweig der Zeile: nur in einem verbundenen Baum (.git ist eine Datei — nie der Haupt-Baum des Koordinators), ohne Arbeit, und
    // nur wenn der Zweig der Zeile nichts Ungelandetes trägt
    let verbunden = false;
    try { verbunden = fs.statSync(path.join(baum, ".git")).isFile(); } catch {} // prettier-ignore
    const zielW = baumWechsel({ zweig: zweigIst, wip, vorn, offen: offenB, neu, zeile, verbunden });
    let gestellt = null;
    if (zielW) {
        const eigen = zielW === zweigIst ? { out: "0" } : await git(baum, "rev-list", "--count", `origin/welt..refs/heads/${zielW}`);
        if (baumWechsel({ zweig: zweigIst, wip, vorn, offen: offenB, neu, zeile, verbunden, eigenVorn: Number(eigen.out.trim()) || 0 })) {
            await git(baum, "fetch", "-q", "origin", "welt");
            const sw = await git(baum, "switch", "-q", "-C", zielW, "origin/welt");
            if (sw.ok) gestellt = zielW;
            else p(`- der Brief konnte den Zweig ${zielW} nicht stellen: ${sw.err}`);
        }
    }
    p(baumZeile({ baum, zweig: gestellt || zweigIst, wip, neuDat, vorn: gestellt ? 0 : vorn, hinten: gestellt ? 0 : hinten, offen: offenB, neu, fern: !!(heim && heim.wahl && heim.fern), gestellt })); // prettier-ignore
    // die Heim-Tür (tuer1): wohin jeder Griff dieses Baums ohne Flag geht, und warum — die Lasten beider Türen beim Namen
    // DIE HAND IM BRIEF (platz6 9.12., Schlange A22 Lauf 2; gemessen: 0 von 4 Machern an der OMEN-Welt riefen `scripts/hand.ps1`, je Lauf
    // 38–150 Griffe der Welt über `node` an der Radeon — der Brief nannte sie nie): liegt die Tür an einem anderen Gerät, ist die Hand DER Griff
    if (heim && heim.wahl && heim.fern) p(handGriffZeile(neu));
    // (platz6, A22 Lauf 3) die Zeile der fernen Tür nennt die Griffe der Welt nur als Hand — node verweigert sie dort (raum-halter.cjs `handPflicht`)
    if (heim && heim.wahl)
        p(`**Deine Tür:** ${heim.wahl.geraet} :${heim.wahl.port}${((tt) => (tt.geraet !== heim.wahl.geraet ? ` trägt Stand und Studio, die Griffe der Welt tauschen an ${tt.geraet} :${tt.port} (A39: die Meister-Welt tauscht nie)` : ""))(require("./wort.cjs").heimTausch(heim.wahl))}${heim.fern ? " über den Raum (der Wächter dort ruft sie; ein Tausch reist als Änderung gegen den Blob der Linie)" : " an diesem Gerät"} — gewählt ${heim.text}. ${heim.fern ? `Die Griffe der Welt gehen über die Hand (oben) an diese Tür, \`studio\` öffnet seine Seite dort.` : `Jeder Griff aus deinem Baum ohne Flag geht dorthin (jeder Weg der Welt: \`akt\` · \`tausch\` · \`bild\` · \`schau\` · \`blick\` · \`lies\` · \`reise\` · \`fahrt\` · \`probe\` — und \`studio\` öffnet seine Seite dort), \`schritt\` und \`lande\` bleiben am Gerät; \`--port\`/\`--geraet\` übersteuern.`} ${heim.ort ? `Liegt in \`${String(heim.ort).replace(/\\/g, "/")}\`; der Platz endet mit \`lande\`, \`schritt A\` oder dem Ende deines Agenten.` : "KEIN PLATZ: der Brief nannte keinen Baum (`--baum <pfad>`), die Wahl liegt nirgends."}`); // prettier-ignore
    else if (heim) p(`**Deine Tür:** ${heim.text} — die Griffe gehen an die Welt des Geräts (\`git config werkbank.welt\`)`);
    // (brief2) DIE ZEILE DER SCHLANGE: belegt, weil Zeile 1 sie nennt (`briefZeilen`) — `lande` schreibt ihre Schlüssel in den Rumpf und
    // schließt sie damit (`schliesseZeile`); PLAN.md führt dabei niemand von Hand
    p(belegt.zeilen.length ? `**Deine Zeile der Schlange:** ${belegt.zeilen.join(" + ")} (${belegt.schluessel.join(" · ")}) — belegt, weil Zeile 1 der fünf sie nennt; \`lande\` schreibt \`SCHLANGE ${neu}: …\` in den Rumpf und schließt sie mit deinem Kopf (mit der Zeile HALB bleibt sie halb offen)${(belegt.soll || []).length ? ` · DAS SOLL DER ZEILE — jeder Posten eine K-Zeile, sonst bleibt sie offen (STUFE): ${belegt.soll.map((p) => `${require("./schritt.cjs").postenK(p)} | ${p.soll}`).join(" ; ")}` : " · DAS SOLL DER ZEILE liest sich nicht als Posten (<Name> ≤ x · a → b) — dein Urteil prüft nur dein Pflichtenheft"}${belegt.fremd.length ? ` · genannt, aber nicht offen in der Schlange: ${belegt.fremd.join(", ")}` : ""}` : `**Deine Zeile der Schlange:** keine — Zeile 1 der fünf nennt keine offene („<id> der Schlange“)${belegt.fremd.length ? `; genannt, aber nicht offen: ${belegt.fremd.join(", ")}` : ""}`); // prettier-ignore
    // (lauf1) DAS ERBE DER ZEILE: die früheren Läufe (Kopf, Urteil, Stand), die verworfenen Pfade — dein E wählt keinen davon (`schritt E`
    // verweigert ihn beim Namen); trägt die Zeile zwei Läufe ohne GRÜN, steht ihr Hindernis als SOLL HEUTE da
    for (const id of belegt.zeilen) {
        const x = S0 && zeilenAlle(S0).find((y) => y.id === id);
        // (platz7, A28) der ungelandete Stand eines früheren Platzes steht vor seinem Erbe: übernehmen statt neu bauen
        const zw = zweigErbeZeilen(zweigeDerZeile(root, id), id, neu || "<name>");
        if (zw.length) p(`**Die Zweige der Zeile ${id}** (ungelandeter Stand früherer Plätze — übernimm ihn, statt ihn neu zu bauen):`), zw.forEach((l) => p(l)); // prettier-ignore
        if (!x || !(x.erbe || []).length) continue;
        p(`**Das Erbe der Zeile ${id}** (${x.erbe.length} Läufe, der jüngste zuerst: sein Nachher ist dein Vorher)${x.laeufe ? ` · ${x.laeufe.n} ohne GRÜN — DEIN SOLL HEUTE, als M im Pflichtenheft: ${x.laeufe.hindernis || "die Zahl außer Soll des jüngsten Laufs"}` : ""}:`); // prettier-ignore
        // (platz8, A24a) die drei jüngsten Läufe zu je ≤ 300 Zeichen (bis hier sechs zu 400): der jüngste trägt das Vorher, `schritt E`
        // verweigert einen verworfenen Pfad selbst beim Namen — jedes Zeichen zahlt jeder folgende Ruf
        for (const l of x.erbe.slice(0, 3)) p(`- ${l.urteil} · ${l.macher}${l.kopf ? ` · Kopf ${l.kopf}` : ""} · ${l.zeile.slice(0, 300)}`);
    }
    // (platz8, A20) DAS ERBE DES PLATZES und DIE PLÄTZE JETZT — gerechnet aus der Linie, dem Wort-Strom, dem Wunden-Blatt und den Türen; bis
    // hier tippte der Koordinator beides in jeden Start (≈ 3 000 Zeichen je Start, 9.12.)
    if (S0 && S0.quellen) {
        const Q = S0.quellen;
        for (const z of erbeZeilen(platzErbe(Q.koepfe, neu), neu)) p(z);
        const ortD = [...new Set([...orteDerZeilen, ...(String((fuenf && fuenf.fuenf && fuenf.fuenf.ort) || "").match(ORT_DATEI) || [])])];
        for (const z of plaetzeZeilen(plaetzeJetzt({ briefe: Q.briefe, leben: Q.leben, koepfe: Q.koepfe, lebend, gefragt: (heim && heim.gefragt) || [] }, neu, ortD, jetzt), neu)) p(z); // prettier-ignore
    }
    // DER BETRIEB STEHT IM BRIEF (werk 3): die Regeln der Geräte, die bis hier nur in Briefen von Hand und in Gedächtnissen lagen
    p(`**Der Betrieb** (bindend, an jedem Gerät gleich):`);
    for (const [i, z] of BETRIEB.entries()) p(`${i + 1}. ${z}`);
    p(`**Blatt** bei ≈ 70 % Kontext: \`${ordnerHeute}/uebergabe-${neu}.md\` · **Bilder:** \`${ordnerHeute}/${neu}-<was>.png\`${ctx.blaetter || konf.has("blaetter") ? ` (Ort: ${vorlageQuelle})` : ""}.`); // prettier-ignore
    p();
    // DAS JOURNAL DES VORGÄNGERS (werk21; Wort des Schöpfers 7.12. 14:46 „damit wir wissen wohin die zeit und tokenkosten gehen“): je
    // IPERKA-Stufe Minuten, Züge, Tokens und die teuersten Dinge, aus SEINEM Transkript gerechnet (scripts/lib/haushalt.cjs `journalVon`),
    // dazu seine Reflexion aus der Karte. Dafür fiel hier der HAUSHALT-Block (Woche in %, „Platz 0“): für einen Macher keine Handlung
    const still = [];
    {
        const vorName = [...zweige.map((z) => z.name), ...blaetter.map((b) => `${buch}${b.n || ""}`)].find((x) => x !== String(ctx.name || "")); // prettier-ignore
        if (!vorName) still.push("Journal des Vorgängers");
        else for (const z of journalBlock(vorName, koepfe.filter((k) => k.zweig === vorName))) p(z);
    }
    // (b) der Vorgänger
    if (!vorgaenger && !koepfe.length) still.push(`Vorgänger (kein Blatt \`uebergabe-${buch}<n>.md\`, keine Köpfe binnen ${BRIEF.linieTage} Tagen)`);
    else p(`**Der Vorgänger** (${zweige.length ? `Zweige ${zweige.map((z) => z.name).join(" · ")}` : "kein Zweig dieses Namens"}):`);
    if (vorgaenger) {
        const zl = blattText.split("\n");
        p(`- Blatt \`${vorgaenger.pfad}\` (${vorT(vorgaenger.ms)}): ${(zl[0] || "").replace(/^#+\s*/, "")}`);
        const i = zl.findIndex((z) => /^#+\s*Offen/i.test(z));
        if (i >= 0) {
            const offen = [];
            for (const z of zl.slice(i + 1)) {
                if (/^#+\s/.test(z)) break;
                if (z.trim()) offen.push(z);
            }
            p(`- sein Offen (${offen.length} Zeilen${offen.length > BRIEF.offenZeilen ? `, die ersten ${BRIEF.offenZeilen}` : ""}):`);
            for (const z of offen.slice(0, BRIEF.offenZeilen)) p(`    ${z.trim().slice(0, 260)}`);
        } else p("- sein Blatt trägt keinen Block „Offen“");
    } else if (koepfe.length) p(`- kein Übergabe-Blatt \`uebergabe-${buch}<n>.md\` in ${blattOrdner(vorlage).length} Ordnern von \`${vorlage}\``); // prettier-ignore
    if (koepfe.length) {
        p(`- seine Köpfe an der Linie (${koepfe.length} binnen ${BRIEF.linieTage} Tagen, die jüngsten ${Math.min(koepfe.length, BRIEF.koepfe)}):`); // prettier-ignore
        for (const k of koepfe.slice(0, BRIEF.koepfe)) p(`    ${k.h.slice(0, 11)} ${vorT(k.ms)} · ${k.zweig} · ${String(k.betreff || "?").slice(0, 170)} · ${(k.dateien || []).length} Dateien`); // prettier-ignore
    } else if (vorgaenger) p(`- keine Köpfe des Buchs an der Linie binnen ${BRIEF.linieTage} Tagen`);
    // (c) die Sprossen
    const karte = S ? `Karte 2: ${S.heute} von ${S.sprossen} gebucht` : "Karte 2: Stand nicht lesbar";
    if (!sprossen.length) still.push(`Sprossen des Buchs (${karte})`);
    else p(`**Die Sprossen des Buchs** (Wort aus origin/punkte-maschine:plan/worte.json · ${karte}):`);
    for (const x of sprossen) {
        if (!x.s) {
            p(`- ${x.l} S${x.n} — nicht in der Wortliste (Leiter ohne Wort für diese Sprosse) · genannt: ${x.wo.join(", ")}`);
            continue;
        }
        const w = x.s.woerter.length
            ? x.s.woerter.map((v) => `${v.wort} ${v.richtung} ${v.soll}${v.einheit && v.einheit !== "zahl" ? " " + v.einheit : ""}`).join(" · ") // prettier-ignore
            : `kein eindeutiges Maß (${x.s.grund || "der Richter nennt keins"})`;
        p(`- ${x.l} S${x.n} — ${x.gebucht(x.s) ? "gebucht" : x.s.naechste ? "OFFEN, die nächste" : "offen"} (Leiter heute ${x.s.heute}) · „${x.s.richter}“ · Wort: ${w}${x.s.blind && x.s.blind.length ? ` · Blind: ${x.s.blind.join("; ")} — bucht NUR die Prüfer-Akte (R11), nie die Mappe (tafel-akte.cjs mappeAkten)` : ""} · genannt: ${x.wo.slice(0, 3).join(", ")}`); // prettier-ignore
    }
    // (tuer5) die Sprossen, die der Ort berührt — dasselbe Angebot, mit dem `schritt K` ein Soll-Ist ohne Sprosse verweigert
    if (!ow.sprossen.length) still.push("Sprossen am Ort — dein K trägt `ohne Sprosse | <Grund>`");
    else p(`**Die Sprossen am Ort** (${ow.dateien.length} Dateien, Köpfe an ihnen binnen ${require("./schritt.cjs").ORT.tage} Tagen ${ow.koepfe.length}; dein K nennt eine als \`<leiter>#<n> <wort> | <Soll> | <vorher> | <nachher>\`, sonst weigert sich \`schritt K\` — misst dein Kopf keine: die Zeile \`ohne Sprosse | <Grund>\`):`); // prettier-ignore
    for (const a of ow.sprossen) p(`- ${require("./schritt.cjs").sprosseText(a)} · „${a.richter.slice(0, 160)}“`);
    // (d) die Wunden
    if (!wunden.length && bruch && !bruch.length) still.push("Wunden des Buchs (Bäume, Bruch-Buch)");
    else p("**Die Wunden des Buchs jetzt:**");
    for (const z of wunden) p(`- ${leise(z).slice(0, 300)}`);
    if (bruch) for (const z of bruch.slice(-12)) p(`- Bruch-Buch :${port} · ${leise(z).slice(0, 280)}`);
    else p(`- ohne die Welt: ${leise(tuer.fehler).slice(0, 160)} — das Bruch-Buch fehlt in diesem Brief`);
    // (e) die Nachbarn
    const nachbarLeer = !nachbarn.some((x) => x.art === "buch" || x.art === "baum") && !fremd.length && !fernTreffer.length;
    if (nachbarLeer) still.push("Nachbarn an den Dateien des Buchs");
    else p(`**Die Nachbarn an den Dateien des Buchs** (${dateien.size} Dateien${kerne.size ? `, Kerne ${[...kerne].join(" · ")}` : ""}; Wunden-Blatt ${blatt ? vorT(blatt.um) : "fehlt — `node scripts/werkbank.cjs buch` startet den Wächter"}):`); // prettier-ignore
    const dz = (x) => x.offen.map((d) => `${d}:${x.bereiche && x.bereiche.get(d) ? bereichText(x.bereiche.get(d)) : "?"}`).join(" · ");
    for (const x of nachbarn.filter((x) => x.art === "buch"))
        p(`- DAS BUCH SELBST: ${x.name} im Baum ${path.basename(x.wo)}${x.offen.length ? ` hält ${dz(x)}` : " hält nichts offen"}${x.gelandet ? ` · letzter Kopf ${x.gelandet.h}` : ""}${x.still ? " (regte sich nicht in der letzten Stunde)" : ""} — ein Macher daneben im selben Buch kollidiert`); // prettier-ignore
    for (const x of nachbarn.filter((x) => x.art === "baum")) p(`- ${x.name} im Baum ${path.basename(x.wo)}: ${dz(x)}`);
    for (const f of fremd) p(`- ${f.name}@${f.geraet}: Bücher ${f.buecher.join(" · ")} (Hauptbuch, gehört ${vorT(f.gehoert)}; Zeilen kennt nur sein Gerät)`); // prettier-ignore
    for (const z of fernTreffer) p(`- Zweig origin/${z.name} (${vorT(z.ms)}): ${z.dateien.map((d) => `${d}:${z.bereiche.get(d) ? bereichText(z.bereiche.get(d)) : "?"}`).join(" · ")}`); // prettier-ignore
    // DIE HALTER AM ORT (schloss1, `ortHalter`): jede Datei aus Zeile 5 gegen die lebenden Blobs beider Türen, die Bäume und die Bücher der Geräte
    if (fuenf && fuenf.fuenf && fuenf.fuenf.ort) {
        const am = ortHalter({ ort: fuenf.fuenf.ort, neu, baum, gefragt: (heim && heim.gefragt) || [], lebend, fremd: (blatt && blatt.fremd) || {}, kernVon }, jetzt); // prettier-ignore
        for (const h of am) p(`- AM ORT (Zeile 5): ${h.zeile}`);
        if (!am.length) still.push(`fremde Halter am Ort (${(String(fuenf.fuenf.ort).match(ORT_DATEI) || []).length} Dateien, Türen ${((heim && heim.gefragt) || []).filter((k) => k.akt).map((k) => `${k.geraet} :${k.port}`).join(" · ") || "keine gefragt"})`); // prettier-ignore
    }
    // (platz8, A24a) DAS STILLE IN EINER ZEILE: ein leerer Block trug Kopf und „keine …“ (≈ 1,1 k Zeichen, sechs Blöcke) — jedes Zeichen
    // zahlt jeder folgende Ruf; was nichts trägt, steht beim Namen in einer Zeile
    if (still.length) p(`**Still** (nichts zu lesen): ${still.join(" · ")}`);
    p();
    // (f) die fünf Fächer — nur der Koordinator füllt sie
    // die fünf Fächer aus `--fuenf` (werk 15) — ohne sie stehen sie leer, mit dem Griff, der sie füllt
    const fach = (k) => (fuenf ? fuenf.fuenf[k] : "…");
    // (platz8, A24a) die fünf, die der Macher selbst schrieb (`fuenf-<name>-…`), stehen schon in seinem Kontext — das Echo zahlte jeder
    // folgende Ruf ein zweites Mal (≈ 1,3 k Zeichen); der Koordinator-Brief (fremde Datei) trägt sie weiter wörtlich
    const selbst = !!(fuenf && ctx.fuenf && ctx.name && path.basename(String(ctx.fuenf)).startsWith(`fuenf-${ctx.name}-`));
    const fachP = (k) => (selbst ? null : p(FACH_KOPF[k] + fach(k)));
    if (selbst) p(`**Deine fünf** stehen in \`${path.basename(String(ctx.fuenf))}\` (von dir geschrieben, hier nicht wiederholt)`);
    // (platz7, A24a) die Karte des Orts: je Datei der Zeile 5 Symbol und Spanne — der Read trifft mit offset/limit statt die Datei ganz
    const karteD = ((fuenf && String(fuenf.fuenf.ort || "").match(ORT_DATEI)) || []).filter((d) => fs.existsSync(path.join(root, d))).slice(0, KARTE.dateien); // prettier-ignore
    for (const d of karteD) {
        const k = ortKarte(fs.readFileSync(path.join(root, d), "utf8"), JSON.stringify(fuenf.fuenf));
        if (k.text) p(`**Karte** \`${path.basename(d)}\` ${k.zeilen} Z. (EIN Read je Block, offset=von): ${k.text}${k.weg ? ` · +${k.weg}` : ""}${k.konst ? ` · Konstanten ${k.konst}` : ""}${k.brach ? ` · NERV ${k.brach}` : ""}`); // prettier-ignore
    }
    fachP("gesetz");
    // DAS ANGEHEFTETE GESETZ (fluss 31, scripts/lib/wort.cjs): jedes `wort --gesetz` an alle, an das Buch oder sein Gerät steht hier wörtlich
    const WL = require("./wort.cjs");
    for (const w of WL.wortGesetze(WL.wortLesen(), { autor: neu, geraet: WL.geraetHier(), namen: [buch], dateien: [] }))
        p(`- „${w.text}“ (${w.von}@${w.geraet}, ${new Date(w.um).toTimeString().slice(0, 5)} am ${new Date(w.um).toISOString().slice(5, 10)} · lösen: \`werkbank.cjs wort --los ${w.id}\`)`); // prettier-ignore
    // DER WERKTISCH ALS GRIFF (fluss 31; Koordinator 6.12.: „niemand nutzt mehr ein studio, recherchiert, oder meldet seinen iperka stand“):
    // das Studio des Buchs (das meistberührte `worlds/<x>/` seiner Dateien) steht eingesetzt; der Brief ist die Tat, die die Tür liest
    // (`anazh-werk-briefe.json`: Buch → { studio, um }, scripts/lib/schritt.cjs `prozessWunden` „ohne Brief gestartet“)
    const studioJe = new Map();
    for (const d of dateien.keys()) {
        const m = /^worlds\/([\w-]+)\//.exec(d);
        if (m) studioJe.set(m[1], (studioJe.get(m[1]) || 0) + 1);
    }
    const studio = [...studioJe].sort((x, y) => y[1] - x[1]).map((x) => x[0])[0] || null;
    const ohneWeltZeile = briefOhneWeltZeile(S0, zeile, belegt);
    try {
        const ort = WL.BRIEFE_ORT;
        // (platz6) im Schloss der Schlange, frisch gelesen (Brief-Buch + Wort-Strom) und umbenannt geschrieben: bis hier las jeder Brief das
        // Buch ≈ 25 s vor dem Schreiben — ein Zug dazwischen fiel, und ein halb geschriebenes Buch las sich als leer (alle Briefe fort)
        zugSchloss(() => {
            const { briefe: alle } = briefeJetzt(Date.now());
            // DER ORT GEHÖRT DEM MACHER (werk 18; 7.12.: fluss 44 und fluss 45 im selben Buch — die Präsentation des einen trug den Ort des
            // anderen, der Brief des zweiten überschrieb `alle[buch]`): das Buch trägt Studio und Zeit, der Macher (`neu`) seine fünf Zeilen
            // (scripts/lib/schritt.cjs `briefVon`); Macher-Blätter älter als 2 Tage fallen
            for (const [k, v] of Object.entries(alle)) if (/\d$/.test(k) && !(Date.now() - ((v && v.um) || 0) < 2 * 24 * 3600e3)) delete alle[k];
            alle[buch] = { studio, um: Date.now(), macher: neu };
            // Zeile 5 liest die Tür als Ort (werk 15), die Heim-Tür die Kachel und die nächste Wahl (tuer1)
            // (A87) das Feld „ohne Welt“ der Zeile reist mit: Karte, Vorher, Paar und Motiv (scripts/lib/schritt.cjs briefSicht) lesen es
            alle[neu] = { studio, um: Date.now(), ...(fuenf ? { fuenf: fuenf.fuenf, ort: fuenf.ort } : {}), ...(heim && heim.wahl && heim.ort ? { heim: { geraet: heim.wahl.geraet, port: heim.wahl.port } } : {}), ...(ohneWeltZeile ? { ohneWelt: ohneWeltZeile } : {}) }; // prettier-ignore
            fs.writeFileSync(`${ort}.${process.pid}.neu`, JSON.stringify(alle));
            fs.renameSync(`${ort}.${process.pid}.neu`, ort);
            // (brief1) DER BRIEF REIST IM WORT-STROM (scripts/lib/wort.cjs `briefSieben`): ein Ereignis im Protokoll des Geräts, der Wächter
            // trägt es binnen ≤ 15 s an jede Tür — die Tür der Arbeit kennt Ort und Zeile 5, bevor der Macher dort ruft
            WL.wortAnhaengen([{ b: { macher: neu, ...alle[neu] } }]);
        });
    } catch {
        /* der Brief steht trotzdem */
    }
    // DER WERKTISCH OHNE ZUG (werk20; Wort des Schöpfers 7.12. 13:3x „keine züge, ci's oder messkarten“): der Satz „der erste Bau-Schritt:
    // studio <name> reihe --neben <referenz>“ fiel — das Studio öffnet EINMAL und folgt dem Speichern heiß, seine Wache stößt jede Turbulenz
    // (platz8, A24a) „ohne Studio: <Grund>“ öffnet keins — der Griff zum Öffnen stünde nur als Last im Kontext jedes Rufs
    // (platz6, A21) die Griffe stehen in DEIN WEG unter der Referenz, die Zeile hier trägt nur das Wort der fünf
    const ohneStudio = /^\s*ohne Studio\b/i.test(fach("werktisch"));
    fachP("werktisch");
    // DIE LEHREN DER ANDEREN (werk20, Koordinator 12:5x): die letzten LEHRE_N Lehren aller Geräte (`lehrenZeilen`)
    glied("Fächer");
    for (const z of lehrenZeilen(null, ow.lehren)) p(z);
    glied("Lehren");
    fachP("referenz");
    // DIE REFERENZ AUS DEM SYSTEM (fluss 34, scripts/lib/referenz.cjs; Schöpfer 6.12. ≈ 15:07 „briefe aus dem system“): die Ordner und
    // Wissens-Tafeln zum Buch, jede ungebrückte Lieferung des Eingangs mit Alter, Offenes und Gebrücktes des Buchs in der Reihe bei Grok
    // (referenz/REIHE.csv) — kein Koordinator schreibt das von Hand, keine Lieferung liegt ungelesen
    // (recherche1) dazu die Sprossen am Ort: je Sprosse die gebrückten Zeilen (der Ordner, der sie richtet, seine Zeilen mit MASS) und ihre
    // Lieferung in der Reihe — vorher nannte der Brief nur Leitern des Buchs (Buch referenz: „kein Ordner“, obwohl der Ort leben.pflanzen.dichte S1 trug)
    let refErst = null;
    for (const z of require("./referenz.cjs").briefZeilen(root, { leitern: [...new Set([...sprossen.map((x) => x.l), ...ow.sprossen.map((a) => a.leiter)])], buch, sprossen: [...sprossen.map((x) => ({ leiter: x.l, n: x.n })), ...ow.sprossen.map((a) => ({ leiter: a.leiter, n: a.n }))], text: [...belegt.zeilen.map((id) => (zeilenAlle(S0).find((x) => x.id === id) || {}).titel || ""), String((fuenf && fuenf.fuenf && fuenf.fuenf.gesetz) || "").slice(0, 400)].join(" "), vorrat: refVorrat })) { p(z); refErst = refErst || ((/`referenz\/anker\/([^`/]+\/[^`/]+)`/.exec(z) || [])[1]) || null; } // prettier-ignore
    glied("Referenz");
    fachP("werkzeug");
    fachP("ort");
    p();
    const studioFuenf = (/\bworlds\/([\w-]+)|\bstudio ([a-z][\w-]*)/i.exec(fach("werktisch")) || []).slice(1).find(Boolean);
    // (A70) der Entwurf an der Linie (die Schlange des Briefs), seine Pfade im Baum des Machers, der von ihr zweigt
    const entwurf = entwurfDerZeile(baum || path.dirname(gemeinsamerKlon(root)), [zeile, ...belegt.zeilen].filter(Boolean), (S0 && S0.quellen && S0.quellen.entwurf) || undefined); // prettier-ignore
    for (const z of deinWeg({ neu, zeile: zeile || belegt.zeilen[0], studio: studioFuenf || studio, ohneStudio, ref: refErst, baum, fern: !!(heim && heim.wahl && heim.fern), entwurf, ohneWelt: ohneWeltZeile })) p(z); // prettier-ignore
    p();
    p(`**Die Hand:** jeden Ruf von node und git mit dem PowerShell-Werkzeug, nie über die Git-Bash (dort kostet ein Griff 13,8 statt 1,4 s); setze deinen IPERKA-Buchstaben bei jedem Wechsel (\`schritt <I|P|E|R|K|A>\` wie in DEIN WEG; älter als 30 min heißt ALT) · nie \`timeout\`/kill um einen werkbank-Ruf; \`lande\` im Hintergrund, ende nicht, solange es läuft · deine Prozess-Wunden: \`werkbank.cjs prozess ${neu}\` · ein Fund an fremder Datei: \`werkbank.cjs fund <datei> "…"\` (an den, der sie hält — nie eine Zeile an den Koordinator)`); // prettier-ignore
    // DIE BLÄTTER DER METHODE (Schöpfer 6.12. ≈ 13:46; scripts/lib/schritt.cjs BLATT): an I · P · E · K reist das Blatt mit dem Schritt
    // und steht in der Kachel des Machers an jedem Gerät — R zeigt das Bild des Studio-Auges, A das Bild im Spiel
    // (werk 15) das Blatt in EINER Zeile am Ruf — Zeilen mit „;“, Zellen mit „|“; (platz5 A134) jedes Blatt ist
    // freiwillig, die Kachel nennt kein fehlendes; nachreichen ohne Zeile, der Stand bleibt
    p(`**Die Blätter** (\`schritt <B> "<zeile>" --blatt "<Zeilen mit ; · Zellen mit |>"\`, freiwillig — kein Blatt ist Pflicht, das Urteil liest Bild-Paar und Betreff): I Pflichtenheft \`--blatt "M <Forderung> | <Soll mit Zahl> ; W <Wunsch> | <Soll> ; Q <Autor Jahr> | <Zahl mit Einheit> ; PROFI | <wie löst Weltklasse es> | <Quelle mit Jahr> ; REF | <ordner>/<datei>"\` (Q Pflicht, ohne PROFI gilt Q) · P Morphkasten \`--blatt "<Teilfunktion> | <Lösung 1> | *<gewählt> ; … ; Vorversuch | <riskanteste Teilfunktion> | <kleinster Ort, der sie zeigt>"\` (je Teilfunktion 2–5 Lösungen, eine mit *; dein erstes \`schritt R "<Ergebnis mit Zahl>"\` nach E ist das Ergebnis des Vorversuchs, erst damit geht die Zwischenpräsentation; im I ist jede Q-Zeile eine Quelle) · E Nutzwert (unten) · R das Bild der Reihe im Studio · K Soll-Ist \`--blatt "<leiter>#<n> <wort der Liste> | <Soll> | <vorher> | <nachher> ; ${leistungsZeile(buch)}"\` (steht die Sprosse mit ihrem Wort aus plan/worte.json im Soll, bucht \`lande\` die Karte 2; ohne Namen bucht nichts; eine Zeile mit Streuung heißt \`<a> rück <b> | <c> rück <d>\`, ${require("./schritt.cjs").RUECKFAHRT}; eine Unveränderliche (byte-gleich, bleibt gleich) heißt \`${require("./schritt.cjs").UNVERAENDERLICH_FORM}\`, nie „9 | 9 | 9“; mehrere Werte einer Zelle mit „ / “, \`schritt K\` liest jede Zelle wie \`lande\` und nennt jede Zeile, die es nicht zählt, mit Grund) · A das Bild im Spiel — je ≤ ${BLATT_ZEILEN} Zeilen, das Soll-Ist ≤ ${require("./schritt.cjs").BLATT.kZeilenMax}; nachreichen: \`schritt <B> --blatt "…"\` ohne Zeile`); // prettier-ignore
    // (A14) DAS E STEHT AUF DER BASIS (Wort des Schöpfers 9.12., sein ALGEA-Blatt; bis hier legte der Brief die Median-Gewichte früherer
    // Köpfe vor, `eStartzeilen`, gefallen): die sieben Kriterien mit Gewicht aus dem paarweisen Vergleich, je ihre Zahl X und Kurve — der
    // Macher nennt je Entwurf die Zahl, dazu 3 bis 5 eigene Kriterien; die Tür rechnet (scripts/lib/schritt.cjs `nutzwertRechnen`)
    {
        const S = require("./schritt.cjs");
        const B = S.NUTZWERT_BASIS;
        const G = (i) => String(Math.round(S.BASIS_G[i] * 10) / 10).replace(".", ",");
        // (platz8, A24a) die Form statt des ganzen Beispiels (≈ 370 Zeichen in jedem Ruf), dazu die Regel der Siege, die die Tür sonst erst
        // in einer Absage nennt (gemessen A24a Lauf 4: ein Ruf verloren)
        p(`**Dein E steht auf der Basis** (Anteil ${Math.round(B.anteil * 100)} %, NUTZWERT_BASIS): ${B.kriterien.map((k, i) => `${k.k} ${k.name} G ${G(i)} (X ${k.k === "T1" ? "n/m — n deiner m Forderungen (M) im Bild, keine %" : k.groesse}, ${k.kurve[0]} ${k.kurve.slice(1).join("/")})`).join(" · ")}; dazu ${B.eigenMin}–${B.eigenMax} eigene (Anteil ${Math.round((1 - B.anteil) * 100)} %) mit Kurve zu · ab · opt und Siegen P im Paar (n Kriterien: Summe n·(n−1)/2); MUSS ${B.muss.join(" · ")}; Vorsprung < ${Math.round(B.vorsprung * 100)} % → der umkehrbarere Entwurf. Form (dieselbe, die \`schritt E\` prüft): \`--blatt "${require("./schritt.cjs").BLATT_FORM.E}"\``); // prettier-ignore
    }
    if (refVorrat.nerv) p(refVorrat.nerv);
    const text = o.join("\n");
    const nerv = briefUeber(text);
    return nerv ? `${text}\n${nerv}` : text;
}
// (platz8, A24a) DER NERV DES BRIEFS: ein Brief über BRIEF_MAX Zeichen nennt seine drei größten Blöcke beim Namen — jedes Zeichen zahlt
// jeder folgende Ruf des Laufs (Anthropic 2025, Effective context engineering: das kleinste Set hoch-signaliger Tokens; Soll A24a ≤ 12 000
// Zeichen --fuenf). Rein, eine Zählung über den Text, still bis zum Bruch → Text | null
const BRIEF_MAX = 12000;
function briefUeber(text, max = BRIEF_MAX) {
    const t = String(text || "");
    if (t.length <= max) return null;
    const bloecke = [];
    for (const z of t.split("\n")) {
        // ein Block beginnt mit jeder Zeile, die keine Liste fortsetzt („- “, Einzug, „· “); sein Name bis „ (“ oder „:“
        const k = z.trim() && !/^(-|\s|·|\d+\.)/.test(z) ? z.replace(/\*\*/g, "").split(/ \(|:/)[0].slice(0, 40) : null;
        if (k || !bloecke.length) bloecke.push({ name: k || "Kopf", n: 0 });
        bloecke[bloecke.length - 1].n += z.length + 1;
    }
    const gross = bloecke.sort((a, b) => b.n - a.n).slice(0, 3);
    return `NERV brief: ${t.length} Zeichen > ${max} — die größten Blöcke: ${gross.map((b) => `${b.name} ${b.n}`).join(" · ")} (scripts/lib/brief.cjs, A24a)`; // prettier-ignore
}

// ── DAS AUFWACH-BLATT DES KOORDINATORS (werk21; Wort des Schöpfers 7.12.: „für die macher ist es klar … gerätekoordinator und
// masterkoordinator noch nicht“) ── `werkbank.cjs brief koordinator`: das Blatt ist eine FUNKTION des Stands, nie ein gepflegter Text —
// die Plätze und die Schlange (gerechnet, A20a), die acht Punkte aus DENKWEISE.md „Der Koordinator“ (beide origin/koordination), der Kopf der Linie, die
// Macher mit Buchstabe und das rote Banner jeder Welt-Tür (`/akt`, `/lesen`), fünf LEHRE-Zeilen, die jüngste Übergabe des Geräts, das
// Journal der jüngsten Macher. Gleiche Eingabe, gleiches Blatt (keine relative Zeit); eine Tür, die nicht binnen KOORD.tuerMs antwortet,
// steht beim Namen, der Rest kommt ohne sie. Band: Google SRE Book, Kap. „Being On-Call“ (sre.google/sre-book/being-on-call): höchstens
// 25 % der Zeit On-Call, ≤ 2 Ereignisse je 12-h-Schicht — der Einstieg steht im System (Playbook), nie im Kopf eines Menschen
const KOORD = Object.freeze({ tuerMs: 1500, zeileMax: 300, journale: 6 });
const GERAET_NAME = Object.freeze({ MiguellD: "Radeon", "LAPTOP-4BN3RL0L": "OMEN", "DESKTOP-23QVBVH": "GTX" });
// die acht Punkte (rein): der Abschnitt „## Der Koordinator“ in DENKWEISE.md → ["1. **Sehen.** …", …] (je Punkt sein erster Satz)
function koordinatorPunkte(md) {
    const a = String(md || "").split(/\n(?=## )/).find((s) => /^## Der Koordinator\b/.test(s));
    if (!a) return [];
    return a.split("\n").filter((z) => /^\d+\.\s/.test(z)).map((z) => z.replace(/^(\d+\.\s+\*\*[^*]+\*\*\s*.*?\.)(\s.*)?$/, "$1").slice(0, KOORD.zeileMax)); // prettier-ignore
}
// ═══ DIE PLÄTZE UND DER STAND SIND GERECHNET (platz8, A20a (6)) ═══ Bis hier las `brief koordinator` Rolle und Bücher aus dem jüngsten
// Hand-Block `## STAND` in PLAN.md (9.12. 19:50: alt seit 18:51, die Ansicht zählte 1/4 Arbeiter bei zwei lebenden) — `planGeraet` und
// `planZuMarken` fielen mit ihm. Jetzt: die lebenden Plätze aus Brief, Lebenszeichen, Landung und Heim-Ende (`plaetzeJetzt`, dieselbe
// Funktion wie DIE PLÄTZE JETZT im Brief jedes Machers), ihr IPERKA-Buchstabe von der Tür, und die Schlange in EINER Zeile (offen n, die
// Reihe, die oberste freie). (rein) `S` die Schlange mit `quellen`, `schritte` { name: { buchstabe } } → [Zeile]
// `frei` (freiePlaetzeLesen): je frei gewordenem Platz die EINE Start-Zeile zum Kopieren (`startZeilen`)
// (platz5, A51; Schöpfer 11.12. 20:30) DER FREIE ENTWURF VOR DEM KREIS: jede freie Zeile der Welt, deren Soll ein Blindpaar gegen ein Foto
// trägt (2AFC), bekommt Zielbild und Rezept, BEVOR ein Macher sie zieht — fehlt sie in artifacts/entwurf/INDEX.txt (und hat ihr Gegenstand
// keinen Ordner mit bild.jpg), nennt `brief koordinator` die fertige Start-Zeile des Entwurfs; der Brief des Machers nennt bild.jpg und
// rezept.md, die Mappe legt das Zielbild neben die Referenz. Band: Shingo 1985 (SMED — äußeres Rüsten vor dem Lauf, Rüstzeit < 10 min statt
// Stunden). Mutante „Entwurf ohne Foto“ (jede Zeile der Welt bekäme einen Entwurf). EIN Entwurf zur Zeit (Koordinator 11.12.: er rechnet im
// Browser auf der Karte der Meister-Welt, sechs zugleich brachen sie ein) — der Brief nennt die nächsten DREI (start: 3, A75), der
// Koordinator wählt den engsten Gegenstand. (rein bis auf entwurfIndexLesen)
const ENTWURF = Object.freeze({ ordner: "artifacts/entwurf", index: "INDEX.txt", blatt: "artifacts/meister-0812/freier-entwurf.md", start: 3, foto: /2AFC|Blindpaar/i, spiel: /Vergleichs?titel|Vergleichsspiel|gegen (?:ein|das|den) (?:anderes? )?(?:Spiel|Titel)\b/i }); // prettier-ignore
const entwurfFoto = (x, mutante = null) => istWelt(x) && (mutante === "Entwurf ohne Foto" || postenDerZeile(x).some((p) => ENTWURF.foto.test(JSON.stringify(p)))); // prettier-ignore
// (platz5, A70 Soll „ihr Gegenstand ist ein Ding“) ein Blindpaar gegen ein ANDERES SPIEL (C508: „dieselbe Kameralage im Vergleichstitel“)
// hat kein Foto der Welt zum Ziel: kein Entwurf, keine Bestellung „Foto mit Motiv messlatte“ — der Stand nennt es beim Namen. Mutante „Spiel als Foto“
const entwurfSpiel = (x, mutante = null) => mutante !== "Spiel als Foto" && postenDerZeile(x).map((p) => JSON.stringify(p)).filter((t) => ENTWURF.foto.test(t)).every((t) => ENTWURF.spiel.test(t)); // prettier-ignore
const entwurfName = (s) => faltName(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
const faltName = (s) => String(s || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
// (rein, A70) `text` der INDEX, `bilder` { gegenstand: ms } die bild.jpg → [{ gegenstand, zeilen: [id], datum, bild, ms }] — jede Zeile des
// INDEX und jeder Ordner mit bild.jpg ohne INDEX-Zeile. (A56) `ms` die Zeit des Bilds: ein Entwurf, jünger als der jüngste Lauf einer
// ruhenden Zeile, weckt sie (`ruhtVon`). Die Linie liest schlangeHier (cat-file + ls-tree), den Baum eines Machers `entwurfAmBaum`
function entwurfIndexLesen(text = "", bilder = {}) {
    const aus = String(text || "").split(/\r?\n/).map((z) => z.split(" · ").map((s) => s.trim())).filter((s) => s.length >= 2 && /^[a-z0-9][\w-]*$/.test(s[0]) && /\b[ABC]\d+/.test(s[1])).map((s) => ({ gegenstand: s[0], zeilen: s[1].split(/\s+/).filter((w) => /^[ABC]\d+[a-z]?$/.test(w)), datum: s[2] || null, bild: s[0] in bilder, ms: bilder[s[0]] || 0 })); // prettier-ignore
    for (const g of Object.keys(bilder)) if (!aus.some((e) => e.gegenstand === g)) aus.push({ gegenstand: g, zeilen: [], datum: null, bild: true, ms: bilder[g] || 0 }); // prettier-ignore
    return aus;
}
// (liest) der Stand eines Baums auf der Platte (die Mappe des Machers: sein Baum zweigte von der Linie)
function entwurfAmBaum(baum) {
    const o = path.join(baum, ENTWURF.ordner);
    let t = "";
    try { t = fs.readFileSync(path.join(o, ENTWURF.index), "utf8"); } catch { /* kein INDEX: nur die Ordner */ } // prettier-ignore
    const bilder = {};
    try { for (const d of fs.readdirSync(o, { withFileTypes: true })) if (d.isDirectory()) try { bilder[d.name] = fs.statSync(path.join(o, d.name, "bild.jpg")).mtimeMs; } catch { /* kein Bild */ } } catch { /* kein Ordner */ } // prettier-ignore
    return entwurfIndexLesen(t, bilder);
}
// (platz8, A134) DIE NAHT GLIED 1 → LINIE: der freie Entwerfer landet nichts (Gesetz), sein fertiger Ordner lag im Heim, bis eine Hand ihn
// hob (archiv 175 min, maschinenwesen 134 min) — und der Brief nannte beide „ohne Entwurf · startbar“, ein Duplikat je Start. FERTIG heißt
// bild.jpg + index.html + rezept.md + INDEX-Zeile; (rein) `heim` aus entwurfHeimLesen, `linie` aus entwurfIndexLesen der Linie →
// [{ gegenstand, zeilen, zeile }] je fertigem Ordner, den die Linie nicht als Ordner mit Bild UND INDEX-Zeile kennt. Mutante „Heim gilt als Linie“
const ENTWURF_FERTIG = ["bild.jpg", "index.html", "rezept.md"];
function entwurfUngehoben(heim = [], linie = [], mutante = null) {
    const L = new Map(linie.map((e) => [e.gegenstand, e]));
    return heim.filter((e) => e.fertig && e.zeilen.length && (mutante === "Heim gilt als Linie" ? false : !(L.get(e.gegenstand) || {}).bild || !(L.get(e.gegenstand) || {}).zeilen?.length)).map((e) => ({ gegenstand: e.gegenstand, zeilen: e.zeilen, zeile: e.zeile })); // prettier-ignore
}
// (liest) die Ordner des Heims mit ihren drei Blättern und der INDEX-Zeile seines Arbeitsbaums (nie geschrieben)
function entwurfHeimLesen(heim) {
    const o = path.join(heim, ENTWURF.ordner);
    let t = "";
    try { t = fs.readFileSync(path.join(o, ENTWURF.index), "utf8"); } catch { /* kein INDEX */ } // prettier-ignore
    const zeile = new Map(t.split(/\r?\n/).map((z) => [z.split(" · ")[0].trim(), z.trim()]));
    return entwurfAmBaum(heim).map((e) => ({ ...e, zeile: zeile.get(e.gegenstand) || null, fertig: ENTWURF_FERTIG.every((d) => fs.existsSync(path.join(o, e.gegenstand, d))) })); // prettier-ignore
}
// (A70) die Familie einer Zeile: B23a erbt den Entwurf von B23 und umgekehrt (dieselbe Nummer, der Buchstabe ist die Stufe)
const entwurfFamilie = (id) => String(id || "").replace(/[a-z]+$/, "");
// (A70) der Gegenstand: das letzte Glied der Sprosse (mensch.fahrzeug.gestalt S1 → gestalt), sonst das des Anker-Ordners
// (sprosse-mensch.zeit.erde.1 → erde, moos-deckung → moos-deckung) — nie ein Wort des Titels oder das Buch
function entwurfGegenstand(x, a = null) {
    const s = /^[a-z]+(?:\.[a-z-]+)+/.exec(String((x && x.sprosse) || "").trim());
    if (s) return entwurfName(s[0].split(".").pop());
    const o = a && a.ordner ? [0, a.ordner] : /^referenz\/anker\/([^/]+)\//.exec(String((a && a.foto) || ""));
    return o ? entwurfName(o[1].replace(/^sprosse-/, "").replace(/\.\d+$/, "").split(".").pop()) : null;
}
// (rein) `S` die Schlange, `index` aus entwurfIndexLesen, `anker(x)` → { foto, liegt } | null (liegt: die Datei steht auf der Platte des
// Klons), `klon` der Haupt-Klon, `gehalten` Set der Ids lebender Plätze → { ohne: [id] je beim Namen, start: [Start-Zeile] je Gegenstand
// mit liegendem Foto (die nächsten ENTWURF.start in der Reihe der Wahl), fehlt: [{ id, pfad }] die Bestellung — keine Zeile fällt still.
// Fail fast (Shore 2004, IEEE Software 21(5):21–25): ein Start ohne Foto bräche erst im Entwurf; hier steht er als Bestellung beim Namen
function entwurfZeilen(S, index = [], anker = () => null, klon = "<klon>", mutante = null, gehalten = new Set()) {
    const da = new Set(index.flatMap((e) => e.zeilen.map(entwurfFamilie)));
    const hat = new Set(index.filter((e) => e.bild).map((e) => e.gegenstand));
    const je = new Map();
    const ohne = [];
    const fehlt = [];
    const spiel = [];
    for (const x of wahlReihe(S)) {
        if (!x || gehalten.has(x.id) || x.halter || da.has(entwurfFamilie(x.id)) || !entwurfFoto(x, mutante)) continue;
        if (mutante !== "Entwurf ohne Foto" && entwurfSpiel(x, mutante)) { spiel.push(x.id); continue; } // prettier-ignore
        const a = anker(x);
        const g = entwurfGegenstand(x, a);
        if (g && hat.has(g)) continue;
        ohne.push(x.id);
        if (!g || !a || !a.foto || !a.liegt) { fehlt.push({ id: x.id, pfad: (a && a.foto) || null, ...(a && a.grund ? { grund: a.grund } : {}), ...(a && a.bestellung ? { bestellung: a.bestellung } : {}) }); continue; } // prettier-ignore
        if (!je.has(g)) je.set(g, { foto: a.foto, motiv: a.motiv || null, ids: [] });
        je.get(g).ids.push(x.id);
    }
    const k = String(klon).replace(/\\/g, "/");
    const start = [...je].slice(0, ENTWURF.start).map(([g, v]) => `(Agent general-purpose, model opus, kein champion) Lies ${k}/${ENTWURF.blatt} GANZ und folge ihm. GEGENSTAND ${g} · ORDNER ${k}/${ENTWURF.ordner}/${g} · FOTO ${path.isAbsolute(v.foto) || /^[A-Za-z]:\//.test(v.foto) ? v.foto : `${k}/${v.foto}`}${v.motiv ? ` (MOTIV ${v.motiv})` : ""} — danach die Zeile \`${g} · ${v.ids.join(" ")} · <Datum>\` in ${ENTWURF.ordner}/${ENTWURF.index}`); // prettier-ignore
    return { ohne, start, fehlt, spiel, startbar: je.size };
}
// (rein) die Ids der Zeile → { gegenstand, bild, rezept } aus dem INDEX (die Familie erbt), sonst null; `klon` der Ort der Pfade
function entwurfDerZeile(klon, ids = [], index = entwurfAmBaum(klon)) {
    const fam = new Set(ids.map(entwurfFamilie));
    const e = index.find((q) => q.bild && q.zeilen.some((z) => fam.has(entwurfFamilie(z))));
    if (!e) return null;
    const d = `${String(klon).replace(/\\/g, "/")}/${ENTWURF.ordner}/${e.gegenstand}`;
    return { gegenstand: e.gegenstand, bild: `${d}/bild.jpg`, rezept: `${d}/rezept.md` };
}
// (platz7, A134) DER STAND JE ENTWURF DES INDEX: heute hielten drei Starts erst beim Macher (A16b, B15, B15a) — der INDEX nannte die
// Zeile, ihr Entwurf war älter als ihr jüngster Lauf, sie ruhte, und der Koordinator sah es nicht. Die Tafel nennt je Gegenstand jede
// Zeile mit Stand (wach · ruht seit Kopf · zu) und den Satz, der sie weckt. Fail fast (Shore 2004, IEEE Software 21(5):21–25).
// (rein) S die Schlange, index aus entwurfIndexLesen → [Zeile]; Mutante „Entwurf ohne Stand“
// (platz7, A134) DER STAND EINER ZEILE, EIN Leser für die Entwürfe und die Zeilen der Plätze und Worte (`zeilenStand`): zu · ruht seit Kopf
// mit dem Satz zum Wecken · wach mit Halter. (rein) `e` der Entwurf (oder null) → Text
function standDerZeile(S, id, e = null) {
    const reihe = ["A", "B", "C", "cWeiter", "jenseits"].flatMap((b) => (S && S[b]) || []);
    const z = ((S && S.zu) || []).find((q) => q.id === id);
    if (z) return `${id} zu ${String(z.kopf || "").slice(0, 8)} (${z.macher || "?"})`;
    const x = reihe.find((q) => q.id === id || (q.familie || []).includes(id)) || reihe.find((q) => entwurfFamilie(q.id) === entwurfFamilie(id)); // prettier-ignore
    if (!x) return `${id} nicht in der Schlange`;
    const als = x.id !== id ? ` (als ${x.id})` : "";
    const alt = !e ? "" : !e.bild ? ", ohne bild.jpg" : Number(e.ms) && Number(x.ruht && x.ruht.seit) >= Number(e.ms) ? ", der Entwurf ist älter als der jüngste Lauf" : ""; // prettier-ignore
    if (x.ruht) return `${id}${als} ruht seit ${String(x.ruht.kopf || "verworfen").slice(0, 10)} (${x.ruht.n} Läufe ohne Werk${alt}) — wecken: \`node scripts/werkbank.cjs wort "${x.id} neu: <Hindernis>" --an alle\`${e ? ` oder ein neues bild.jpg in ${ENTWURF.ordner}/${e.gegenstand}` : ""}`; // prettier-ignore
    return `${id}${als} wach · ${x.halter || (x.ortHalter ? `Ort hält ${x.ortHalter}` : "frei")}`;
}
function entwurfStand(S, index = [], mutante = null) {
    if (mutante === "Entwurf ohne Stand") return [];
    const o = [];
    for (const e of index || []) {
        if (!e || !(e.zeilen || []).length) continue;
        o.push(`- ${e.gegenstand}${e.datum ? ` (${e.datum})` : ""}: ${e.zeilen.map((id) => standDerZeile(S, id, e)).join(" · ")}`);
    }
    return o.length ? [`**Die Entwürfe des INDEX** (${o.length}, ${ENTWURF.ordner}/${ENTWURF.index} — je Zeile ihr Stand; eine ruhende weckt nur das Wort oder ein jüngeres Bild):`, ...o] : []; // prettier-ignore
}
// (platz7, A134; Koordinator 14.12. 19:5x: „damit kein Start mehr erst beim Macher hält“) DER STAND JEDER ZEILE, DIE EIN PLATZ HÄLT ODER EIN
// WORT DER LETZTEN STUNDE NENNT: bis hier nannte der Brief des Koordinators den Stand nur je Entwurf (9542f3ae37) — B15a, A134, A16b, B15
// ruhten, der Start ging, der Macher hielt nach 30–70 s ohne Werk. Fail fast (Shore 2004, IEEE Software 21(5):21–25): der Halt steht
// beim Koordinator, VOR dem Start. Eine ruhende steht vorn. (rein) `ids` der Plätze, `worte` [{ um, text }] → [Zeile]; Mutante „Stand nur je Entwurf“
const STAND_WORT_MS = 3600e3;
function zeilenStand(S, ids = [], worte = [], jetzt = Date.now(), mutante = null) {
    if (mutante === "Stand nur je Entwurf") return [];
    const bekannt = new Set(["A", "B", "C", "cWeiter", "jenseits", "zu"].flatMap((b) => ((S && S[b]) || []).flatMap((q) => [q.id, ...(q.familie || [])]))); // prettier-ignore
    const genannt = (worte || []).filter((w) => w && jetzt - Number(w.um) <= STAND_WORT_MS).flatMap((w) => String(w.text || "").match(/\b[ABC]\d{1,4}[a-z]?\b/g) || []); // prettier-ignore
    const alle = [...new Set([...(ids || []), ...genannt])].filter((id) => bekannt.has(id));
    const je = alle.map((id) => standDerZeile(S, id)).sort((a, b) => / ruht seit /.test(b) - / ruht seit /.test(a));
    return je.length ? [`**Der Stand der Zeilen** (${je.length} — je Zeile, die ein Platz hält oder ein Wort der letzten Stunde nennt; eine ruhende startet nur nach dem Wecken):`, ...je.map((z) => `- ${z}`)] : []; // prettier-ignore
}
function standZeilen(S, schritte = {}, jetzt = Date.now(), mutante = null, frei = [], kreis = PLATZ_FREI.kreis, entwurf = null) {
    const Q = (S && S.quellen) || {};
    const L = mutante === "Hand-STAND" ? [] : plaetzeJetzt({ briefe: Q.briefe || {}, leben: Q.leben || new Map(), koepfe: Q.koepfe || [], lebend: Q.lebend || [], ende: Q.ende || null }, null, [], jetzt); // prettier-ignore
    const alle = zeilenAlle(S);
    const SZ = startZeilen(frei, L.map((x) => x.macher), kreis, jetzt, mutante);
    // (platz8, A134) ein fertiger Ordner im Heim deckt seine Zeilen (kein zweiter Entwurf) und steht mit dem EINEN Griff, der ihn hebt
    const heb = (entwurf && entwurf.ungehoben) || [];
    const E = entwurf ? entwurfZeilen(S, [...entwurf.index, ...heb.map((e) => ({ ...e, bild: true }))], entwurf.anker, entwurf.klon, mutante, new Set(L.flatMap((x) => x.zeilen))) : null; // prettier-ignore
    // (platz5, A134 Kopf 7) DIE ZEILE, DIE KEIN BRIEF SIEHT, ZUERST UND BEIM NAMEN: bis hier stand sie als „FEHLT“ am Ende der Tafel
    // des Platzes, der Koordinator erfuhr sie erst vom gestarteten Macher (A140 14.12., zweimal). Mutante „Bruch still“
    const bricht = mutante === "Bruch still" ? [] : ((S && S.fehlt) || []).filter((t) => /liest sich nicht/.test(t));
    return [
        ...(bricht.length ? [`**Die Schlange bricht** (${bricht.length} — kein Brief sieht diese Zeile, bis sie die Form trägt: \`- A1 · <buch> · <titel> · Ort <datei> · Gerät radeon|omen|beide\`):`, ...bricht.map((t) => `- ${t}`)] : []), // prettier-ignore
        ...(heb.length ? [`**Fertig im Heim, nicht auf der Linie** (${heb.length} — bild.jpg, index.html, rezept.md und INDEX-Zeile liegen in ${entwurf.klon}; EIN Griff hebt Ordner und Zeile als Kopf auf die Linie):`, ...heb.map((e) => `- ${e.gegenstand} (${e.zeilen.join(" ")}) — \`node scripts/werkbank.cjs entwurf hebe ${e.gegenstand}\``)] : []), // prettier-ignore
        ...(E && E.ohne.length ? [`**Der freie Entwurf zuerst** (${E.ohne.length} freie Zeilen mit Foto-Soll ohne Entwurf: ${E.ohne.join(" ")} · ${E.startbar} startbar${E.start.length ? ` — die nächsten ${E.start.length}; vor der Start-Zeile des Machers startet der Koordinator EINE, den engsten Gegenstand, EIN Entwurf zur Zeit, er rechnet auf der Karte der Meister-Welt; die Ausnahme: kein champion, keine Goldene Definition, er landet nichts):` : " — keine Start-Zeile, erst die Bestellung):"}`, ...E.start.map((z) => `- ${z}`), ...(E.fehlt.length ? [`- Foto fehlt (die Bestellung, ${E.fehlt.length}): ${E.fehlt.map((f) => `${f.id} ${f.pfad || "kein Anker"}${f.grund ? ` (${f.grund})` : ""}${f.bestellung ? ` — Bestellung: „${f.bestellung}“` : ""}`).join(" · ")}`] : [])] : []), // prettier-ignore
        ...(E && E.spiel.length ? [`- kein Entwurf (Blindpaar gegen ein anderes Spiel, kein Foto der Welt, ${E.spiel.length}): ${E.spiel.join(" ")}`] : []), // prettier-ignore
        ...(entwurf ? entwurfStand(S, entwurf.index, mutante) : []),
        ...zeilenStand(S, L.flatMap((x) => x.zeilen), Q.F && Q.F.worte ? [...Q.F.worte.values()] : [], jetzt, mutante),
        ...(SZ.length ? [`**Frei geworden** (${SZ.length} — je Platz EINE Zeile, kopiert als Start-Prompt; die Zeile der Schlange zieht der Zug, Erbe und Plätze rechnet der Brief):`, ...SZ.map((z) => `- ${z}`)] : []), // prettier-ignore
        `**Die Plätze** (${L.length} lebend — gerechnet aus Brief, Lebenszeichen, Landung und Heim-Ende, kein Hand-Block):`,
        ...L.map((x) => { const s = (schritte || {})[x.macher]; const z = x.zeilen.map((id) => { const y = alle.find((q) => q.id === id); return y ? `${id} ${y.buch}${y.sprosse ? ` (${y.sprosse})` : ""}` : `${id} (zu)`; }); return `- ${x.macher}${s && s.buchstabe ? ` · ${s.buchstabe}` : ""} · ${z.join(" + ") || "keine Zeile"}${x.baum ? ` · Baum ${x.baum}` : ""}${x.geraet ? ` · ${x.geraet}${x.heim ? ` :${x.heim}` : ""}` : ""}`; }), // prettier-ignore
        `**Die Schlange:** offen ${S && S.offen != null ? S.offen : "?"} (zu ${((S && S.zu) || []).length}) · Reihe A → B → C · die oberste freie ${S && S.vor ? `${S.vor.id} · ${S.vor.buch}${S.vor.sprosse ? ` · ${S.vor.sprosse}` : ""}` : "keine"} — ein frei werdender Platz zieht sie mit \`brief\` ohne Buch`, // prettier-ignore
    ];
}
async function briefKoordinator(ctx) {
    const t0 = Date.now();
    const { root } = ctx;
    const hier = require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40);
    const geraet = GERAET_NAME[hier] || hier;
    const gemein = gemeinsamerKlon(root);
    const konf = werkKonfig(gemein);
    const tueren = [...new Set([ctx.port, Number(konf.get("welt"))].filter((x) => Number.isFinite(x) && x > 0))];
    const BANNER = "const s = document.getElementById('kern-banner-saeule'); return { banner: s ? [...s.children].map((b) => b.id + ': ' + b.textContent) : [], uhr: r.state && typeof r.state.timeOfDay === 'number' ? r.state.timeOfDay : null };"; // prettier-ignore
    const tuerLies = (port) =>
        Promise.all([
            ctx.ruf(port, "/akt", {}, KOORD.tuerMs).catch((e) => ({ fehler: e.message })),
            ctx.lies(port, BANNER, KOORD.tuerMs).catch((e) => ({ fehler: e.message })),
        ]).then(([akt, b]) => ({ port, akt, b }));
    // (platz3, A22 Lauf 5) der RAM dieses Geräts beim Namen — gelesen, wo der Koordinator über Macher entscheidet, nie im Takt
    const ramZug = require("./raum-halter.cjs").ramLesen();
    const [denk, kopf, baum, rumpfe, ...T] = await Promise.all([
        git(root, "show", "origin/koordination:DENKWEISE.md"),
        git(root, "log", "-1", "--format=%h · %cd · %an · %s", "--date=format:%d.%m. %H:%M", "origin/welt"),
        git(root, "ls-tree", "--name-only", "-r", "origin/koordination", "bericht"),
        git(root, "log", "origin/welt", "--no-merges", "--since=2 days ago", "--format=%x01%b"),
        ...tueren.map(tuerLies),
    ]);
    const o = [];
    const p = (z = "") => o.push(z);
    const meister = geraet === "Radeon";
    p(`Lies zuerst DIE GOLDENE DEFINITION in CLAUDE.md — sie ist bindend. Du bist der ${meister ? "Meister-Koordinator" : "Geräte-Koordinator"} der ${geraet} (${hier}). Du arbeitest nach dem Blatt „Der Koordinator“ in DENKWEISE.md, wie der Macher nach champion.md.`); // prettier-ignore
    p();
    // (1) die Plätze und die Schlange, gerechnet (A20a (6)) — PLAN.md trägt nur noch die Schlange, kein STAND liest sich als Stand
    const schritte = Object.assign({}, ...T.map((t) => (t.akt && !t.akt.fehler && t.akt.schritte) || {}));
    const SK = (() => { try { return schlangeHier(root, { ohneGrok: true, gefragt: T.map((t) => ({ akt: t.akt && !t.akt.fehler ? t.akt : null })) }); } catch { return null; } })(); // prettier-ignore
    const klon = path.dirname(gemein);
    const R = require("./referenz.cjs");
    const ankerZ = (() => { try { return R.indexLesen(root); } catch { return []; } })(); // prettier-ignore
    // (A70) der INDEX der Linie (schlangeHier); das Foto liegt im Speicher des Geräts (referenz ort: <ort>/<ordner>/<datei>), der
    // Anker-Ordner im Baum trägt nur INDEX.csv — der EINE Leser ist R.fotoOrt (Speicher, dann Eingang, ohne Kopie), erst für die Besten
    // der Reihe gefragt; als FOTO nur eine Zeile, die ein Foto der Welt trägt (R.zielbildNein)
    const orte = R.fotoOrte();
    const fotoNerven = [];
    // (werkzeug1, A75) das Foto kommt aus dem MOTIV-Ordner der Sprosse (R.motivOrdner), der Titel wählt darin das Bild (R.reiheWahl) — die
    // Methoden-Worte des Titels wählten bis hier den Anker (6 von 6 Starts mit fremdem Motiv); ohne Motiv-Ordner die Bestellung des Motivs
    const ankerNamen = [...new Set(ankerZ.map((z) => z && z.ordner))];
    const entwurfLinie = (SK && SK.quellen && SK.quellen.entwurf) || [];
    const entwurf = { index: entwurfLinie, ungehoben: entwurfUngehoben(entwurfHeimLesen(klon), entwurfLinie), klon, anker: (x) => { const mo = R.motivOrdner(x.sprosse, ankerNamen); const g = entwurfGegenstand(x); if (!mo.length) return { foto: null, liegt: false, bestellung: `Foto mit Motiv ${g || x.sprosse || "—"} (kein Anker-Ordner der Sprosse ${x.sprosse || "—"}) — ${R.bestellWas(x)}` }; const w = R.reiheWahl(ankerZ.filter((z) => z && mo.includes(z.ordner)), x.titel, (z) => R.fotoOrt(z.name, { orte })); if (!w) return { foto: null, liegt: false, grund: `${mo.join(" / ")} trägt kein Foto (nur Schema)` }; const motiv = String(w.zeile.wahrheit || w.zeile.datei).slice(0, 70); if (!w.ort) return { foto: `referenz/anker/${w.zeile.name}`, ordner: w.zeile.ordner, liegt: false, grund: `liegt nicht — \`referenz hole ${w.zeile.name}\` (${motiv})` }; const nv = R.fotoNerv(x.id, w.ort, w.zeile, fs.existsSync, mo); if (nv) fotoNerven.push(nv); return { foto: w.ort, ordner: w.zeile.ordner, liegt: true, motiv }; } }; // prettier-ignore
    for (const z of SK ? standZeilen(SK, schritte, Date.now(), null, freiePlaetzeLesen(root), path.join(klon, PLATZ_FREI.kreis).replace(/\\/g, "/"), entwurf) : ["**Die Plätze:** die Schlange liest sich nicht (origin/koordination:PLAN.md, origin/punkte-maschine)"]) p(z); // prettier-ignore
    for (const nv of fotoNerven) p(nv);
    p();
    // (2) die acht Punkte
    const punkte = koordinatorPunkte(denk.ok ? denk.out : "");
    p(`**Die acht Punkte** (origin/koordination:DENKWEISE.md „Der Koordinator“${punkte.length === 8 ? "" : ` — ${punkte.length} statt 8 gelesen`}):`);
    for (const z of punkte) p(z);
    p();
    // (3) die Linie, die Türen, ihre Macher und ihr rotes Banner
    p(`**Die Linie:** origin/welt = ${kopf.ok ? kopf.out.trim().slice(0, 200) : "nicht lesbar (" + kopf.err + ")"}`);
    // (platz8, A134 15.12.) DER HAUPT-KLON, nur gelesen: aus ihm lädt jede Sitzung CLAUDE.md und champion.md — hält sein Vorlauf (fremde
    // Dateien, eigener Zweig), ist das ROT des Koordinators, nicht ein Satz der Folge einmal je Wortlaut (erwachen.cjs hauptKlonZeile)
    const hk = (() => { try { const E = require("./erwachen.cjs"); return E.hauptKlonZeile(E.hauptKlonLesen((cwd, ...a) => require("child_process").spawnSync("git", a, { cwd, encoding: "utf8", windowsHide: true }), root)); } catch (e) { return { zeile: `nicht lesbar (${e.message})`, rot: true }; } })(); // prettier-ignore
    p(`**Der Haupt-Klon:** ${hk.rot ? "ROT — " : ""}${hk.zeile}${hk.rot ? " — die Hand des Koordinators: dort sichten, zurück auf main, `merge --ff-only origin/main`" : ""}`); // prettier-ignore
    const S = require("./schritt.cjs");
    for (const t of T) {
        const akt = t.akt && !t.akt.fehler ? t.akt : null;
        const B = t.b && t.b.ergebnis ? t.b.ergebnis : null;
        if (!akt) {
            p(`**Tür :${t.port}** antwortet nicht binnen ${KOORD.tuerMs} ms (${String((t.akt && t.akt.fehler) || "?").slice(0, 120)}) — Macher und Banner fehlen beim Namen`); // prettier-ignore
            continue;
        }
        const ban = B ? B.banner : null;
        p(`**Tür :${t.port}** · Welt ${String(akt.welt || "?").slice(0, 10)} · ${ban ? (ban.length ? `ROTES BANNER ×${ban.length}: ${ban.join(" | ").slice(0, KOORD.zeileMax)}` : "kein rotes Banner") : "Banner nicht lesbar"}`); // prettier-ignore
        const tafel = akt.schritte && Object.keys(akt.schritte).length ? S.schritteTafel(akt.schritte).split("\n").slice(1).filter(Boolean) : [];
        p(tafel.length ? `- Macher mit Buchstabe (${tafel.length}):` : "- kein Macher trägt einen Buchstaben");
        for (const z of tafel) p(`  ${z.replace(/\s+/g, " ").replace(/im Schritt [\d.,]+ \w+\s+gesamt [\d.,]+ \w+\s+/, "").slice(0, 200)}`);
    }
    if (!T.length) p("**Türen:** keine (weder `--port` noch git config werkbank.welt)");
    // (platz3, A22 Lauf 5) der RAM des Geräts: Kern-Pool je Tag, Prozesse je Rolle, der Nerv beim Namen (scripts/lib/raum-halter.cjs ramBild)
    const ram = await ramZug;
    p(require("./raum-halter.cjs").ramZeile(ram.bild, geraet, ram.ms));
    // (platz3, A101) DIE LAST JEDES GEHÖRTEN GERÄTS — Speicher, GPU je Prozess mit Täter und der Nerv der GPU-Last, wie sein Wächter sie im
    // Stand trägt (scripts/lib/werkbank-buch-wache.cjs ort.last → werk-stand → Wunden-Blatt `fremd`); kein Blatt, keine Zeile
    let fremdLast = {};
    try {
        fremdLast = JSON.parse(fs.readFileSync(path.join(require("os").tmpdir(), TUER_GED.blatt), "utf8")).fremd || {};
    } catch {}
    for (const [g, F] of Object.entries(fremdLast)) p(require("./raum-halter.cjs").ramKurzZeile(F && F.zeug && F.zeug.last, GERAET_NAME[g] || g, F && F.zeug && F.zeug.welt)); // prettier-ignore
    p();
    // (4) die Lehren
    for (const z of lehrenZeilen()) p(z.replace(/^Die Lehren der anderen/, "Die Lehren der Macher"));
    p();
    // (5) die jüngste Übergabe des Geräts (bericht/<tag>-uebergabe/<GERÄT>.md)
    const ueb = (baum.ok ? baum.out.split("\n") : []).filter((d) => new RegExp(`^bericht/\\d{4}-uebergabe/${geraet}\\.md$`, "i").test(d)); // prettier-ignore
    const tagWert = (d) => { const m = /bericht\/(\d\d)(\d\d)-/.exec(d); return m ? Number(m[2]) * 100 + Number(m[1]) : 0; }; // prettier-ignore
    ueb.sort((a, b) => tagWert(b) - tagWert(a));
    p(`**Die jüngste Übergabe:** ${ueb[0] ? `\`git show origin/koordination:${ueb[0]}\`` : `keine unter bericht/<tag>-uebergabe/${geraet}.md`}`);
    p();
    // (6) das Journal der jüngsten Macher dieses Geräts (Wort des Schöpfers 7.12. 14:46: „damit die koordinatoren optimieren können“)
    const H = require("./haushalt.cjs");
    const J = H.journaleJuengste(KOORD.journale);
    const Su = H.journalSumme(J);
    p(`**Das Journal der jüngsten ${J.length} Macher** (${J.map((j) => j.name).join(" · ") || "keiner"}; aus ihren Transkripten, scripts/lib/haushalt.cjs):`);
    if (J.length) {
        p(`- Anteil je Stufe: ${Su.anteil.join(" · ")} (zusammen ${Math.round(Su.ms / 60000)} min, ${H.usdText(Su.usd)})`);
        p(`- die längsten Wartezeiten: ${Su.warten.join(" · ") || "keine über " + H.JOURNAL.warteMs / 1000 + " s"}`);
        p(`- der Blick je Macher (Soll A55: erstes eigenes Bild bis Ruf 25, Sieger 8–11 % Blicke, arXiv 2611.24073): ${Su.blicke || "kein Lauf"} · Rufe aufgebraucht ohne Landung ${Su.aufgebraucht.length} von ${J.length} · ohne Versuch eines Bilds ${Su.ohneVersuch.length} (die Zeile an den Macher) · Bild VERWEHRT ${Su.verwehrt.length}${Su.verwehrt.length ? ` (${Su.verwehrt.join(" · ")} — heile die Tür)` : ""}`); // prettier-ignore
        // DER KONTEXT JE MACHER (platz6, Schlange A24): ein Lauf kostet mit dem QUADRAT seiner Rufe — Soll Ruf 40 ≤ 110 k, Ruf 80 ≤ 150 k, Rufe ≤ 100
        p(`- der Kontext je Macher (Soll A24: Rufe ≤ ${H.LAST_SOLL.rufe} · Sockel ≤ 36 k · Ruf 40 ≤ 110 k · Ruf 80 ≤ 150 k): ${J.map((j) => H.lastZeile(j.name, j.last)).join(" | ")}`); // prettier-ignore
        p(`- ${Su.hand} (\`scripts/hand.ps1\`: ein Griff an die Welt eines anderen Geräts ohne Prozess hier; Soll A22: ≥ 3 von 5 Machern an einer fremden Welt)`); // prettier-ignore
    }
    // die fehlenden Griffe: die Zeile GRIFF im Commit-Rumpf der jüngsten Köpfe der Linie (mappe2: EIN Fach, scripts/lib/mappe.cjs `rumpfFelder`)
    const M = require("./mappe.cjs");
    const griffe = (rumpfe.ok ? rumpfe.out.split("\x01") : []).map((b) => M.rumpfFelder(b).griff).filter(Boolean).slice(0, 5);
    p(griffe.length ? `- fehlende Griffe (${griffe.length}, aus dem Rumpf der Köpfe): ${griffe.join(" · ").slice(0, 2 * KOORD.zeileMax)}` : "- fehlende Griffe: kein Kopf der Linie binnen 2 Tagen trägt `GRIFF <macher>: …` im Rumpf"); // prettier-ignore
    p();
    p(`**Der erste Griff:** \`node scripts/werkbank.cjs schirm --port ${tueren[0] || "<tür>"} --datei <bild>\` (das rote Banner zuerst), dann \`wort --warte\` (der Stoß hängt immer), Macher nur mit der Start-Zeile des Briefs (der Zug trägt Zeile, Sprosse und Ort, A99).`); // prettier-ignore
    console.error(`(brief koordinator gerechnet in ${Date.now() - t0} ms)`); // die Dauer an stderr: gleiche Eingabe, gleiches Blatt
    return o.join("\n");
}

// DIE KÖPFE DER FÜNF FACH-ZEILEN des Briefs (eine Quelle für `brief` und `briefSelbsttest`: die Zeile, die der Macher liest, ist die
// Zeile, die die Urteils-Wache liest)
const FACH_KOPF = Object.freeze({ gesetz: "**Das Gesetz** (Wort des Schöpfers, wörtlich): ", werktisch: "**Werktisch** (welches Studio, `worlds/<name>`): ", referenz: "**Referenz mit Zahl** (äußere Quelle, IPERKA 4 — Autor, Jahr, Zahl): ", werkzeug: "**Das Werkzeug, das bleibt:** ", ort: "**Der EINE Ort der Einfädelung:** " }); // prettier-ignore
// DIE ROLLE, NIE DAS WORT (werk 11; Gebot 10, Schöpfer 6.12. „System statt Hand“): die echten Fünfzeiler, an denen zwei Wände am WORT
// urteilten — werk9 (Urfassung 7.12. 08:3x: `brief --fuenf` wies Zeile 2 und 3 ab, die Lade-Wege waren der Gegenstand, die Abnahme stand
// als `blick`), werk10 (Urfassung 08:5x: die Urteils-Wache las „macht ihn ROT“ in Zeile 4 als Urteil, Exit 1) und werk11 (drei Fach-Zeilen
// mit „ROT“ im Zitat) — beide Male schrieb der Koordinator von Hand um. Dazu die echten Abnahmen mit Neu-Laden (Koordinator-Brief
// himmel1/himmel2) und die echten ROT-Urteile (die Wirkung eines Akts, die Welt zu einem Zug, die Verletzungs-Liste einer Linse)
const ROLLE_FAELLE = Object.freeze({
    gelten: {
        werk9: [
            "1. GESETZ: Schöpfer 7.12. 01:13 „nicht in die alten Gewohnheiten, messen oder ausweichen“ und die Ziellinie „ankommen · laufen+sehen“ — ein Neu-Laden der Welt (von Hand, durch die Folge kalt, durch die Heilung) setzt den Spieler an DENSELBEN Ort, an dem er stand bzw. den die Tür beim Start trug (`start --ort dorf`); kein Laden fällt still auf den Ursprung zurück.",
            "2. WERKTISCH: ohne Studio: die Werkbank selbst — das Laden der Seite in scripts/werkbank.cjs — `reload` (von Hand), das kalte Laden der Folge („kalt: Buch ohne heißen Weg“), die Heilung (neuer Browser) und die Übergabe — und wie jeder Weg die URL/den Ort baut (`--ort`, Spieler-Position, `/akt.ladungen`), im Baum C:\\mess\\himmel7; die stehende Welt 4490 nimmt ab über `blick` aus dem Baum.",
            "3. REFERENZ: Befund GTX 7.12.: die Tür 4490 startete 03:29 mit `--ort dorf` (Markt Daetert), Bilder 04:04 und 06:00 zeigen das Dorf an der Kirche; nach dem kalten Laden der Folge 07:46:15 (`/akt.ladungen.letzte`: „kalt: Buch ohne heißen Weg“ stamm/bild-himmel.js, autor folge) steht die Welt auf „wache-halde“, Position 0.0 90.8 0.0 (Bild `C:\\mess\\himmel2\\artifacts\\werkbank\\schirm-1796626416040.png`, 07:53); das Laden von Hand 03:55 behielt den Ort. Miss zuerst, welcher Weg den Ort verliert, ehe du schneidest.",
            "4. WERKZEUG: EIN Glied, das den Ort für jedes Laden baut (der Ort des Spielers vor dem Laden, sonst der Start-Ort der Tür), und alle Lade-Wege rufen es — kein Weg baut seine URL selbst; `/akt.ladungen` nennt je Laden den Ort vorher → nachher; Selbsttest mit „kaltes Laden der Folge behält den Ort“, „Laden von Hand behält den Ort“, je mit Mutante; Probe an der stehenden Welt: ein Laden, das Bild danach am selben Ort.",
            "5. DER EINE ORT: das Glied des Orts in scripts/werkbank.cjs und seine Rufer — gezählt an `/akt.ladungen` der 4490 (Ladungen, die den Ort verloren: heute 1 → 0) und am Bild nach dem nächsten kalten Laden der Folge (Dorf statt wache-halde).",
        ].join("\n"),
        werk10: [
            "1. GESETZ: Schöpfer 6.12. 19:08 „System statt Hand“ — die Übergabe der Tür (`start --uebergabe`, die Folge übergibt bei jeder Landung an werkbank.cjs) trägt den GANZEN Stand der Tür in den neuen Prozess: die IPERKA-Stände und Blätter aller Macher, das Abnahme-Buch, die Ladungen, den Ort; kein Macher reicht nach einer Übergabe etwas von Hand nach.",
            "2. WERKTISCH: ohne Studio: die Werkbank selbst — die Übergabe in scripts/werkbank.cjs (`UEBERGABE`, `boot.uebernahme`, was der alte Prozess dem neuen reicht) und der Stand von `schritt` in scripts/lib/schritt.cjs (wo die Blätter je Macher leben), im Baum C:/mess/himmel7; Selbsttest in node an einer Wegwerf-Tür (`start --ohne-welt`), nie an der stehenden Welt 4490.",
            "3. REFERENZ: werk9 7.12. 08:4x: „die Übergabe der Tür verlor meine IPERKA-Blätter, ich reichte sie nach“ — seit f3e7624ffe weigert sich `schritt R/K/A` ohne P-/E-/K-Blatt, also blockiert jede Übergabe (heute 07:53, 08:04, 08:05, 08:4x — eine je Landung an werkbank.cjs) jeden laufenden Macher an allen drei Geräten, bis er seine Blätter von Hand nachreicht; Radeon 4496 übergab 08:04:23 mit drei Machern bei R.",
            "4. WERKZEUG: EIN Gefäß für den Stand der Tür, das die Übergabe als Ganzes reicht (oder das auf der Platte liegt und der neue Prozess liest) — Blätter, Buchstaben, Abnahme-Buch, Ladungen; Selbsttest „Macher mit P/E-Blatt → Übergabe → schritt R gilt ohne Nachreichen“ und „Abnahme-Buch überlebt die Übergabe“, je mit Mutante (die Mutante „Übergabe ohne Stand“ macht ihn ROT); eine Probe zählt die Felder des Stands vor ↔ nach der Übergabe.",
            "5. DER EINE ORT: die Übergabe in scripts/werkbank.cjs — gezählt an den Blättern, die nach einer Übergabe fehlen (heute ≥ 1 Macher, werk9 → 0) und an den Weigerungen von `schritt` direkt nach einer Übergabe an der Radeon (n → 0).",
        ].join("\n"),
        werk11: [
            "1. GESETZ: Schöpfer 6.12. 19:08 „System statt Hand“ und Gebot 10 (die Linse nennt den Täter beim NAMEN) — eine Wand urteilt über die ROLLE eines Worts, nie über das Wort: `brief --fuenf` weist ein Neu-Laden nur ab, wo es als ABNAHME steht, nie wo es der Gegenstand des Buchs ist; die Urteils-Wache liest „ROT“ nur als Urteil einer Zeile (Kopf oder Feld), nie in der Prosa eines Fachs.",
            "2. WERKTISCH: ohne Studio: die Werkbank selbst — die Prüfung der fünf Fächer in scripts/lib/brief.cjs (die Abweisung „Zeile n macht ein Neu-Laden zur Abnahme“) und die URTEILS-WACHE (die Zählung „ROTE Zeile(n) bei Exit 0“) in scripts/werkbank.cjs, im Baum C:/mess/himmel7; Selbsttest in node.",
            "3. REFERENZ: GTX-Koordinator 7.12. 08:3x: `brief werk --fuenf fuenf-werk9.txt` endete Exit 1, weil Zeile 2 die Lade-Wege als WERKTISCH und Zeile 3 die Klasse des kalten Wegs als REFERENZ nannte — der Gegenstand des Buchs, die Abnahme stand als `blick`; 08:5x: `brief werk --fuenf fuenf-werk10.txt` endete Exit 1 durch die URTEILS-WACHE, weil Zeile 4 „die Mutante … macht ihn ROT“ sagte (Prosa, kein Urteil). Beide Male schrieb der Koordinator von Hand um — die Hand, die das System tragen soll.",
            "4. WERKZEUG: die Abweisung des Neu-Ladens liest nur das Fach, das die Abnahme trägt (bzw. den Satz, der „Abnahme“ nennt), und lässt Lade-Wörter als Gegenstand in GESETZ/WERKTISCH/REFERENZ/WERKZEUG stehen; die Urteils-Wache zählt „ROT“ nur am Zeilenkopf/in einem Urteilsfeld (eine Quelle mit den Lesern, die das Urteil schreiben), nicht in zitierter Prosa; Selbsttest mit den echten Zeilen von werk9 und werk10 (gelten) und einer echten Abnahme mit Neu-Laden (wird abgewiesen) und einem echten ROT-Urteil (zählt), je mit Mutante.",
            "5. DER EINE ORT: die Prüfung in scripts/lib/brief.cjs und die URTEILS-WACHE in scripts/werkbank.cjs — gezählt an den falschen Abweisungen der echten Fünfzeiler werk9/werk10 (2 → 0) bei gleicher Abweisung echter Neu-Lade-Abnahmen und echter Rot-Urteile (1 → 1).",
        ].join("\n"),
    },
    abnahmen: [
        ["werktisch", "die Welt an der Tür 4490 — der Koordinator lädt neu, dann zeigt `blick` das Bild"],
        ["ort", "Abnahme: ein Neu-Laden der Welt, dann das Bild am selben Ort"],
    ],
    urteile: [
        "WIRKUNG · Akt 6 · hielt die Tür 1.1 s · längstes Bild 584 ms (1 über 100 ms von 5 Bildern) — die Welt stand 584 ms · ließ +8 MB (faden:seite +4 · leben-core +4) · die Welt steht · ROT: DAS BILD IST TOT — das Bild ist schwarz bei 223480 Zeichen-Rufen",
        "[studio] 2026-12-06T13:23:56.086Z Welt zu Zug 42: WELT :4490 ROT · Kopf 1d56ee9387 · getauscht nichts · zurück nichts · 38641 ms im Akt",
        "❌ ROT — 3 Verletzung(en):",
        "lod.K2#1 ROT 0.0673 %",
        "gate:source-probes ROT (3)",
    ],
    prosa: [
        "Ableitung: nachher baut die Welt noch (boden 8, bauten 2, wald 14) — die Zahl darüber steht mitten im Bau; das Urteil an der geschlossenen Welt reicht der Nachreicher nach (ein Wort an dich, nur bei ROT, höchstens 240 s)",
        "E  werk11         im Schritt 0 s     gesamt 10 min  Versuche 0 · Rolle am Satz (Abnahme-Wort/Werkzeug) und am Ort des ROT (Kopf/Feld, Zitat nie)",
        // die Zählung vorher → nachher im Betreff eines Kopfs ist ein Maß (a37d77df36, a8d50c91de: gelandet, Exit 1)
        "    a37d77df36 MiguellD: werkbank: die Folge tauscht eine Welt neben der Linie · Selbsttest 0 -> 8, Mutante nur-vorfahr ROT 0 -> 1 · Band: Argo CD",
        "tuer: die Wiederkehr reist in die Welt, die die Tote trug · Erbe-Pruefungen 0 -> 7, Mutante nur-der-Ort ROT 0 -> 2, Glied der Schau im Schein 0 -> 2",
    ],
});
// der Selbsttest der Rolle (rein): `mf` die Mutante der Fünf-Prüfung (scripts/lib/schritt.cjs `fuenfLesen`), `mu` die des Urteils
// (scripts/lib/urteil-zeile.cjs `istRotZeile`) → die Fälle, die ihr Soll verfehlen
function rolleSelbsttest(mf = null, mu = null) {
    const { fuenfLesen, FUENF } = require("./schritt.cjs");
    const { istRotZeile } = require("./urteil-zeile.cjs");
    const f = [];
    for (const [name, text] of Object.entries(ROLLE_FAELLE.gelten)) {
        const r = fuenfLesen(text, mf);
        if (r.fehler) {
            f.push(`${name} gilt nicht: ${r.fehler.slice(0, 160)}`);
            continue;
        }
        const rot = FUENF.namen.flatMap((k) => (FACH_KOPF[k] + r.fuenf[k]).split("\n")).filter((z) => istRotZeile(z, mu));
        if (rot.length) f.push(`${name}: ${rot.length} Fach-Zeile(n) urteilen ROT: ${rot[0].slice(0, 120)}`);
    }
    for (const [fach, satz] of ROLLE_FAELLE.abnahmen) {
        const fb = { gesetz: "Konsum, nie Existenz", werktisch: "die Tür 4490", referenz: "a 1 → 2", werkzeug: "der Griff", ort: "stamm/x.js", [fach]: satz }; // prettier-ignore
        if (!/macht ein Neu-Laden zur Abnahme/.test(fuenfLesen(JSON.stringify(fb), mf).fehler || "")) f.push(`die Abnahme mit Neu-Laden ging durch: ${satz}`); // prettier-ignore
    }
    for (const z of ROLLE_FAELLE.urteile) if (!istRotZeile(z, mu)) f.push(`das ROT-Urteil zählt nicht: ${z.slice(0, 120)}`);
    for (const z of ROLLE_FAELLE.prosa) if (istRotZeile(z, mu)) f.push(`die Prosa urteilt ROT: ${z.slice(0, 120)}`);
    return f;
}
const ROLLE_MUTANTEN = [["rolle-blind", null], ["abnahme-blind", null], [null, "rolle-blind"], [null, "feld-blind"]];
// (werkzeug2 A87) rein: fünf Fälle — Feld vor Ort · Feld hinter Ort · ohne Feld · „ohne Weltbild-Zwang“ · das zitierte „„· ohne Welt…“
// und „…, ohne Welt:“ mitten im Stück; dazu die belegte Zeile ohne --zeile und DEIN WEG. Die Mutante „Feld überhört“ muss ROT werden
function ohneWeltSelbsttest(mutante) {
    const f = [];
    const plan = ["## SCHLANGE", "- A20 · brief · Feld davor · ohne Welt: Blatt der Werkbank · Ort scripts/lib/brief.cjs · — · Gerät beide", "- A21 · brief · Feld dahinter · Ort x.js · — · Gerät beide · ohne Welt (ein Griff der Werkbank)", "- A22 · brief · ohne Feld · Ort x.js · — · Gerät beide", "- A23 · brief · Soll ohne Weltbild-Zwang · keine Welt-Instanz · Ort x.js · — · Gerät beide", "- A24 · brief · das Feld „· ohne Welt: <was>“ reist, ohne Welt: mitten · Ort x.js · — · Gerät beide", "## STAND"].join("\n"); // prettier-ignore
    const S = schlangeLesen(plan, null, [], "Radeon");
    const soll = { A20: "Blatt der Werkbank", A21: "ein Griff der Werkbank", A22: null, A23: null, A24: null };
    for (const [id, w] of Object.entries(soll)) {
        const ist = briefOhneWeltZeile(S, id, null, mutante);
        if (ist !== w) f.push(`ohne Welt ${id}: der Brief trägt ${JSON.stringify(ist)} statt ${JSON.stringify(w)}`);
    }
    if (briefOhneWeltZeile(S, null, { zeilen: ["A21"] }, mutante) !== "ein Griff der Werkbank") f.push("ohne Welt: die belegte Zeile ohne --zeile trägt das Feld nicht"); // prettier-ignore
    const weg = deinWeg({ neu: "werkzeug2", zeile: "A20", ohneWelt: briefOhneWeltZeile(S, "A20", null, mutante) }).join("\n");
    if (!weg.includes("diese Zeile landet ohne Bild der Welt: Blatt der Werkbank")) f.push("ohne Welt: DEIN WEG nennt das Feld nicht");
    if (deinWeg({ neu: "werkzeug2", zeile: "A22", ohneWelt: null }).some((z) => /ohne Bild der Welt/.test(z))) f.push("ohne Welt: DEIN WEG nennt ein Feld, das die Zeile nicht trägt"); // prettier-ignore
    return f;
}

// DER SELBSTTEST DES GESETZES DER SCHLANGE (brief2, A10): die Nacht 9.12. — die Zeilen tragen die Notiz der Hand nach „Gerät“, treppe1
// nannte A2, brief2 A10, tuer9 kam ohne fünf; treppe1 landete ganz, brief2 halb. Soll: jede Zeile liest sich, A1 bleibt frei (bis hier
// hielt der erste werkbank-Platz sie), A2 ist zu, A10 halb und gehalten, A11 frei; die vier Mutanten (jede Kennung · erste des
// Buchs · halb schließt · ohne Titel) fallen
function schlangeGesetzSelbsttest(worte = null) {
    const f = [];
    const plan = ["## SCHLANGE", "- A1 · werkbank · Buchung aus der Mappe · Ort scripts/werkbank.cjs · — · Gerät beide · halb 40cff2c0 (buchung1): offen Fund be2b6c2062", "- A2 · werkbank · halbe Welt nach kaltem Kopf · Ort scripts/werkbank.cjs · halb 29bf41b5 (treppe1) · Gerät beide", "- A2x · kaputt", "- A12 · werkbank · ohne Gerät · Ort x.js · halb 1234abcd", "- A10 · brief · die Leistungs-Zeile jedes Briefs · Ort scripts/lib/brief.cjs · — · Gerät beide · brief2", "- A11 · werkbank · ein Bruch meldet sich selbst (TOT · Scheibe) · Ort scripts/werkbank.cjs · — · Gerät beide", "## STAND"].join("\n"); // prettier-ignore
    const S0 = schlangeLesen(plan, worte, [], "Radeon");
    const key = (id) => ([...S0.A, ...S0.B].find((x) => x.id === id) || {}).schluessel;
    if (S0.A.map((x) => x.id).join() !== "A1,A2,A10,A11" || S0.fehlt.length !== 2 || !/kein Feld „Gerät/.test(S0.fehlt.join()) || !(S0.A[0].notiz || "").startsWith("halb 40cff2c0") || S0.A[1].notiz !== "halb 29bf41b5 (treppe1)" || S0.A[1].sprosse !== null || S0.A[1].geraet !== "beide" || S0.A[3].titel !== "ein Bruch meldet sich selbst (TOT · Scheibe)") f.push(`Schlange A10: die Zeilen mit Notiz lesen sich nicht — A ${S0.A.map((x) => x.id)} · fehlt ${S0.fehlt.join(" | ")}`); // prettier-ignore
    // (werkzeug2 A1) die Sprosse der Zeile reist im fünf-Eintrag zum K-Tor: „e.f S3“ und „e.f#3“ → e.f#3, ohne Sprosse → null
    const SZ = { A: [{ id: "A5", sprosse: "vulkan.glut S3" }, { id: "A6", sprosse: "vulkan.glut#4" }, { id: "A7", sprosse: null }] };
    if (zeileSprosse(SZ, "A5") !== "vulkan.glut#3" || zeileSprosse(SZ, "A6") !== "vulkan.glut#4" || zeileSprosse(SZ, "A7") !== null || zeileSprosse(SZ, "A9") !== null) f.push(`zeileSprosse: ${["A5", "A6", "A7", "A9"].map((i) => zeileSprosse(SZ, i)).join()}`); // prettier-ignore
    // (werkzeug1 A53) Welt und Pose sind Felder der Zeile, nie Notiz; ohne Feld null (die Mutante blickt an der stehenden Welt)
    const FW = schlangeFelder("Gerät omen · Welt anazh-realm-seed@22.49_-139.20_0 · Pose 1,40,2>10,38,-5 · rest");
    if (FW.welt !== "anazh-realm-seed@22.49_-139.20_0" || FW.pose !== "1,40,2>10,38,-5" || FW.notiz !== "rest" || schlangeFelder("Gerät omen").welt !== null) f.push(`schlangeFelder Welt/Pose: ${JSON.stringify(FW)}`); // prettier-ignore
    // (werkzeug2 A87) das Feld „ohne Welt“ reist in den Brief; die Mutante „Feld überhört“ muss ROT werden
    f.push(...ohneWeltSelbsttest(null));
    if (!ohneWeltSelbsttest("Feld überhört").length) f.push("ohne Welt: die Mutante „Feld überhört“ bleibt still");
    // (A133) das Werk der Zeile ist ein Feld; die Mutante (Werk als Notiz) muss ROT werden
    const FK = schlangeFelder("Gerät omen · Ort worlds/tetrapoda · Werk zerfall");
    if (FK.werk !== "zerfall" || /Werk/.test(FK.notiz || "") || zeileOrt({ A: [{ id: "A1", werk: FK.werk }] }, "A1").werk !== "zerfall" || schlangeFelder("Gerät omen").werk !== null) f.push(`schlangeFelder Werk: ${JSON.stringify(FK)}`); // prettier-ignore
    // (platz5 A134 Kopf 7) DIE FORMEN DES KOORDINATORS: fett mit Klammer hinter dem Buch (A140 9c848298d3), „ORT pfad“ ohne „·“
    // (A140 fee6bd7386), „am Ort steht.“ bleibt Titel, ohne Gerät beim Namen, gestrichen gefallen, der Glob „scripts/**“ unberührt
    const planK = ["## SCHLANGE", "- A140 · **kern (Uhr) · ROT ZUERST: keine nicht endliche Zahl** · Ort stamm/dirigent-takt.js · Gerät beide", "- A141 · kern · am Ort steht. ROT ZUERST (Koordinator 14.12.) ORT stamm/dirigent-takt.js (`_loopLeib`), dazu mehr · Gerät omen", "- A142 · kern · ohne Gerät ORT stamm/x.js", "- ~~A17~~ GEFALLEN 10.12.", "- A90 · werkbank · nur scripts/** · Ort scripts/werkbank.cjs · Gerät beide", "## STAND"].join("\n"); // prettier-ignore
    const kIst = (m) => { const S = schlangeLesen(planK, null, [], "Radeon", [], null, m); return `${[...S.A, ...(S.jenseits || [])].map((x) => `${x.id}:${x.buch}:${x.ort}:${x.titel}`).join("|")} # ${S.fehlt.map((t) => t.replace(/:.*/s, "")).join("|")}`; }; // prettier-ignore
    const kSoll = "A140:kern:stamm/dirigent-takt.js:ROT ZUERST: keine nicht endliche Zahl|A141:kern:stamm/dirigent-takt.js:am Ort steht. ROT ZUERST (Koordinator 14.12.)|A90:werkbank:scripts/werkbank.cjs:nur scripts/** # Zeile 4 liest sich nicht (kein Feld „Gerät radeon|omen|beide“)"; // prettier-ignore
    if (kIst(null) !== kSoll) f.push(`Kopf 7: die Formen des Koordinators lesen sich ${kIst(null)} (Soll ${kSoll})`);
    if (!/Zeile 2 liest sich nicht.*Zeile 3 liest sich nicht.*Zeile 5 liest sich nicht/.test(kIst("Form streng"))) f.push(`Kopf 7: die Mutante „Form streng“ blieb grün — ${kIst("Form streng")}`); // prettier-ignore
    const stK = (m) => standZeilen(schlangeLesen(planK, null, [], "Radeon"), {}, Date.now(), m).slice(0, 2).join(" | ");
    if (!/^\*\*Die Schlange bricht\*\* \(1 — .* \| - Zeile 4 liest sich nicht \(kein Feld „Gerät/.test(stK(null)) || /bricht/.test(stK("Bruch still"))) f.push(`Kopf 7: der Stand nennt die Zeile ohne Gerät nicht zuerst — ${stK(null).slice(0, 160)}`); // prettier-ignore
    // (platz5 A134) das Werk des Laufs aus der Zeile; Mutante „Brief allein“ (Zeile mit Werk, Brief ohne) muss den Wolf durchlassen
    const LW = { schluessel: ["S-A129-abcdef"] }, ZW = [{ schluessel: "S-A129-abcdef", werk: "zerfall" }, { schluessel: "S-A1-000000", werk: null }]; // prettier-ignore
    const WL = [werkDesLaufs(LW, ZW).werk, werkDesLaufs(LW, ZW, "Brief allein").werk, !!werkDesLaufs(LW, []).absage, werkDesLaufs({ schluessel: [] }, ZW).werk].join(); // prettier-ignore
    if (WL !== "zerfall,,true,") f.push(`werkDesLaufs: ${WL} (Soll zerfall,,true, — die Zeile trägt das Werk, ohne Zeile Absage, ohne Lauf kein Werk)`); // prettier-ignore
    const OZ = zeileOrt({ A: [{ id: "A53", welt: FW.welt, pose: FW.pose }] }, "A53");
    if (OZ.welt !== FW.welt || OZ.pose !== FW.pose || zeileOrt({ A: [] }, "A53").welt !== null) f.push(`zeileOrt: ${JSON.stringify(OZ)}`); // prettier-ignore
    // A2 trägt die Notiz VOR „Gerät“ (die Hand schrieb sie dorthin), A12 kein Gerät — sie steht beim Namen wie „A2x“
    // zeileVon: die Formen der fünf (Zeile 1) vom 8./9.12.
    const nennt = (t, m) => zeileVon(t, m).join("+");
    const faelle = [["GLIED: D9/Bild. A2 der Schlange: Nach einem kalten Kopf", "A2"], ["GLIED: der Tausch (Schlange A3 + A8, EINE Klasse)", "A3+A8"], ["… Selbsttest feuert. Schlangen-Zeile B8 (neu gefasst).", "B8"], ["Band: Toyota Kata / A3-Bericht (Rother 2009)", ""], ["Schlange A9: „Gedächtnis von _karteRechner“", "A9"]]; // prettier-ignore
    for (const [t, soll] of faelle) if (nennt(t) !== soll) f.push(`Schlange A10: zeileVon(„${t.slice(0, 40)}“) = ${nennt(t) || "—"} (Soll ${soll || "—"})`);
    const mJede = faelle.some(([t, soll]) => nennt(t, "jede Kennung") !== soll);
    if (!mJede) f.push("Schlange A10: die Mutante „jede Kennung“ blieb grün — der A3-Bericht hätte A3 belegt");
    // die Belegung: der Brief von treppe1 nennt A2 — die Wahl bis brief2 nahm die oberste freie des Buchs (A1)
    const p2 = "- A2 · werkbank · halbe Welt nach kaltem Kopf · Ort scripts/werkbank.cjs · — · Gerät beide · halb 29bf41b5 (treppe1)";
    const planH = plan.replace(/^- A2 · .*$/m, p2);
    const SH = schlangeLesen(planH, worte, [], "Radeon");
    const bz = (m) => briefZeilen("GLIED: D9/Bild. A2 der Schlange: Nach einem kalten Kopf", SH, "werkbank", m);
    if (bz().zeilen.join() !== "A2" || bz().schluessel[0] !== schlangeSchluessel({ id: "A2", titel: "halbe Welt nach kaltem Kopf" })) f.push(`Schlange A10: briefZeilen(treppe1) = ${bz().zeilen} (Soll A2)`); // prettier-ignore
    if (bz("erste des Buchs").zeilen.join() === "A2") f.push("Schlange A10: die Mutante „erste des Buchs“ blieb grün — sie hätte A1 statt A2 belegt");
    if (briefZeilen("GLIED: D9/Bild. ohne Zeile", SH, "werkbank").zeilen.length || briefZeilen("A7 der Schlange", SH, "werkbank").fremd.join() !== "A7") f.push("Schlange A10: ein Brief ohne Nennung belegt, oder die fremde Nennung fehlt"); // prettier-ignore
    // die Halter: treppe1 nannte A2, brief2 A10, tuer9 (Buch werkbank) nannte keine — er hält nichts, A1 und A11 bleiben frei
    const pl = [{ macher: "tuer9", buch: "werkbank", geraet: "Radeon" }, { macher: "treppe1", buch: "werkbank", geraet: "Radeon", zeilen: ["A2"] }, { macher: "brief2", buch: "brief", geraet: "Radeon", zeile: "A10" }]; // prettier-ignore
    const SP = schlangeLesen(planH, worte, pl, "Radeon");
    const hz = (S) => S.A.map((x) => `${x.id}:${x.halter || "frei"}`).join();
    if (hz(SP) !== "A1:frei,A2:treppe1,A10:brief2,A11:frei") f.push(`Schlange A10: Halter ${hz(SP)} (Soll A1:frei,A2:treppe1,A10:brief2,A11:frei)`);
    // der Schluss: treppe1 landete ganz (A2 zu), brief2 halb (A10 bleibt, halb); ein Kopf mit dem Schlüssel des alten Titels schließt nichts
    const kA2 = schlangeSchluessel({ id: "A2", titel: "halbe Welt nach kaltem Kopf" });
    const kA10 = key("A10");
    const koepfe = [{ h: "b2b2b2b2c3", rumpf: `brief: …\n\nHALB brief2: 2 von 3 im Soll · offen: …\nSCHLANGE brief2: ${kA10}\n\nCo-Authored-By: x` }, { h: "29bf41b5dd", rumpf: `werkbank: Treppe\n\nSCHLANGE treppe1: ${kA2}` }, { h: "0ld0ld0ld0", rumpf: "alt\n\nSCHLANGE tuer4: S-A11-000000" }]; // prettier-ignore
    const SK = (m) => schlangeLesen(planH, worte, pl, "Radeon", koepfe, null, m);
    const sk = SK();
    if (sk.zu.map((x) => `${x.id}:${x.kopf}`).join() !== "A2:29bf41b5dd" || sk.A.map((x) => x.id).join() !== "A10,A1,A11" || !sk.A[0].halb || sk.A[0].halb.kopf !== "b2b2b2b2c3" || !/ZU \(1, geschlossen von der Landung\): A2 29bf41b5 \(treppe1\)/.test(schlangeText(sk)) || !/A10 · brief2 · halb b2b2b2b2 \(brief2\)/.test(schlangeText(sk))) f.push(`Schlange A10: Schluss zu ${sk.zu.map((x) => x.id)} · offen ${sk.A.map((x) => x.id)} (Soll zu A2 · offen A10 halb,A1,A11 — A56: halb vor frei)`); // prettier-ignore
    // (platz8, A24a, Rot zuerst) DER SCHLUSS AM SOLL: 1364f3189f schloss A24a GRÜN mit acht K-Zeilen der vierten Wand und keiner zum
    // Soll der Zeile (Rufe ≤ 100 · Ruf 40 ≤ 110 k · Ruf 80 ≤ 150 k an zwei Läufen anderer Plätze) — die Zeile bleibt offen, halb;
    // Mutante „Schluss blind“ schließt sie wie vorher
    const x24 = { id: "A24a", titel: "der Kontext eines Laufs bleibt klein · Soll an zwei echten Läufen anderer Plätze nach dem Kopf: Ruf 40 ≤ 110 k · Ruf 80 ≤ 150 k · Rufe ≤ 100" }; // prettier-ignore
    const s1364 = { kopf: "1364f3189f", macher: "platz8", halb: false, urteil: "URTEIL platz8: GRÜN · K Buchungen auf halbem Richter-Satz 1 → 0 (Soll 0) · Ruf 40 – → 82 (Soll ≤ 110 k) · Rufe – → 64 (Soll ≤ 100)" }; // prettier-ignore
    const a1364 = schlussAmSoll(x24, s1364);
    if (!a1364.halb || !a1364.falsch || a1364.falsch.length !== 3 || schlussAmSoll(x24, s1364, "Schluss blind").halb) f.push(`Schlange A24a: der Schluss von 1364f3189f ohne Soll der Zeile hält ${a1364.halb ? "halb" : "zu"} · offen ${(a1364.falsch || []).length} (Soll halb · 3, Mutante zu)`); // prettier-ignore
    // (platz9, A44) DAS BLIND IST EIN POSTEN: b446baea3c schloss C83 (planet.wasser.eis S3, `blind` „Blindpaar Scholle (2AFC ≤ 75 %)“) GRÜN
    // ohne K-Zeile zum Blindpaar — halb; Mutante „Blind blind“ schließt wie vorher. Das Wort im Betreff rechnet das Urteil
    const x83 = cZeile({ leiter: "planet.wasser.eis", n: 3, richter: "Meereis-Dicke und -Fläche im Jahresgang am Band NSIDC/SHEBA", blind: ["Blindpaar Scholle (2AFC ≤ 75 %)"] }, 82); // prettier-ignore
    const s83 = { kopf: "b446baea3c", macher: "platz5", halb: false, urteil: "URTEIL platz5: GRÜN · 8 von 8 im Soll · K verhaeltnis_winter_sommer_arktis_abw_pct 23,6 → 22,4 (Soll ≤ 30, im Soll) · Sommer-Schmelze Zentral-Arktis Abw zu SH 79,4 → 20,0 (Soll ≤ 30, im Soll) · Zeit-Sprung 0 → 0 (Soll 0, im Soll)" }; // prettier-ignore
    const a83 = schlussAmSoll(x83, s83);
    const a83b = schlussAmSoll(x83, { ...s83, urteil: `${s83.urteil} · Blindpaar Scholle 2AFC Treffer – → 61 % (Soll ≤ 75 %, im Soll)` });
    if (x83.id !== "C83" || !a83.halb || !/Blindpaar Scholle/.test((a83.falsch || []).join()) || schlussAmSoll(x83, s83, "Blind blind").halb || a83b.halb || !/Blindpaar/.test(sollLesbar({ C: [x83] }) + JSON.stringify(sollDerZeilen([x83])))) f.push(`Schlange C83: das Blindpaar der Sprosse ohne K-Zeile hält ${a83.halb ? "halb" : "zu"} ${JSON.stringify(a83.falsch)} (Soll halb, Blindpaar) · Mutante „Blind blind“ ${schlussAmSoll(x83, s83, "Blind blind").halb ? "halb" : "zu"} (Soll zu) · gemessen ${a83b.halb ? "halb" : "zu"} (Soll zu)`); // prettier-ignore
    // (platz3, A62) DER SCHLUSS IN BEIDE RICHTUNGEN: 2140132ff2 landete STUFE nur am Soll der Zeile (der Leser von damals fand die Klammer
    // nicht, sein letztes K-Stück gekappt) — heute trägt die Tafel jeden Posten: zu; Mutante „Soll gehalten“ hält halb wie vorher. Ein STUFE mit
    // ZU OFFEN oder einer K-Zeile außer Soll bleibt halb
    const x62 = { id: "A62", titel: "Befund. Soll: die vier Fälle der Nacht als Selbsttest, von `schritt K` angenommen und von `lande` verweigert 4 → 0; Landeversuche, die an der Form des K scheitern, an einem echten Blatt (das K von B14e, artifacts/meister-1212) 2 → 0; Mappe-Zeilen mit falschem Wert 2 → 0; die Form im Brief nennt die Reihenfolge der Rückfahrt 0 → 1. Kein neuer Prüfer" }; // prettier-ignore
    const r62 = "werkbank: x · SOLL DER ZEILE ohne K-Zeile 1 -> 0 · SCHLANGE A62 stufe\n\nURTEIL platz1: STUFE · 9 von 9 im Soll, 3 besser · SOLL DER ZEILE ohne K-Zeile (1 von 4, die Zeile bleibt offen): A62: artifacts/meister-1212) ≤ 0 · Pfad Sieger I · K SOLL DER ZEILE ohne K-Zeile am A62-Titel 1 → 0 (Soll ≤ 0, im Soll) · Selbsttest angenommen lande verweigert 0 → 0 (Soll ≤ 0, im Soll) · Landeversuche scheitern echten Blatt 0 → 0 (Soll ≤ 0, im Soll) · Mappe-Zeilen mit falschem Wert 0 → 0 (Soll ≤ 0, im Soll) · Brief nennt Reihenfolge der Rueckfahrt 1 → 1 (Soll ≥ 1,\nSCHLANGE platz1: S-A62-030df0"; // prettier-ignore
    const s62 = (r, m) => schlussAmSoll(x62, [...schlussVon([{ h: "2140132ff2", ms: 1, rumpf: r }], null, m).values()].find((v) => v.id === "A62"), m); // prettier-ignore
    const [a62, a62m, a62z, a62r, a62n] = [s62(r62), s62(r62, "Soll gehalten"), s62(r62.replace(" · Pfad", " · ZU OFFEN (bucht nicht): Tausch · Pfad")), s62(r62.replace("Mappe-Zeilen mit falschem Wert 0 → 0 (Soll ≤ 0, im Soll)", "Mappe-Zeilen mit falschem Wert 2 → 1 (Soll ≤ 0, besser 50 %)")), s62(r62.replace("9 von 9", "6 von 6"))]; // prettier-ignore
    if (!a62 || a62.halb || !a62.geheilt || !a62m || !a62m.halb || !a62z || !a62z.halb || !a62r || !a62r.halb || !a62n || !a62n.halb) f.push(`Schlange A62: der STUFE-Kopf 2140132ff2 nur am Soll der Zeile ${a62 && a62.halb ? "halb" : "zu"} (Soll zu) · Mutante „Soll gehalten“ ${a62m && a62m.halb ? "halb" : "zu"} (Soll halb) · mit ZU OFFEN ${a62z && a62z.halb ? "halb" : "zu"} · K außer Soll ${a62r && a62r.halb ? "halb" : "zu"} (Soll halb)`); // prettier-ignore
    const bU = (u, m) => betreffAmUrteil("brief: x · 2 -> 0 · SCHLANGE A44 zu|stufe", u, ["A44", "B9"], m);
    // (platz8, A134) der Fall platz6 21:38 → C14: Betreff C14, Heim A134 hält; Heim und Betreff gleich, ein Betreff ohne SCHLANGE und ein Teil des Heims gehen
    const bH = (b, ids, m) => betreffHeimFremd(b, ids, ids.map((i) => `S-${i}-b83665`), m);
    if (!/SCHLANGE C14, das Heim des Baums trägt S-A134-b83665 .*brief --zeile C14/.test(bH("felswand · 0 -> 27 · SCHLANGE C14 stufe", ["A134"]) || "") || bH("x · SCHLANGE A134 stufe", ["A134"]) || bH("x · 2 -> 0", ["A134"]) || bH("x · SCHLANGE A134 zu", ["A134", "A134b"]) || !bH("x · SCHLANGE C14 zu", [])) f.push(`der Betreff einer fremden Zeile hält nicht vor dem Urteil: ${bH("felswand · 0 -> 27 · SCHLANGE C14 stufe", ["A134"])}`); // prettier-ignore
    if (bH("felswand · 0 -> 27 · SCHLANGE C14 stufe", ["A134"], "Heim blind")) f.push("die Mutante „Heim blind“ hält noch — der Fall misst nichts"); // prettier-ignore
    // (platz49, Paket 7) der Fall platz50 17.12.: Heim A210, der Betreff nennt A173 desselben Pakets — geht; C14 aus Paket 8 hält; „Heim eins“ hält wie bis hier
    const pJ = paketJe("## SCHLANGE\n### PAKET 7 · DER TAUSCH · Wurzel A210\n- A210 · x · y\n- A173 · x · y\n### PAKET 8 · Z\n- C14 · x · y\n## DANACH\n### PAKET 7\n- C15 · x"); // prettier-ignore
    const bP = (b, m) => betreffHeimFremd(b, ["A210"], ["S-A210-b83665"], m, pJ);
    if (pJ.get("A173") !== "PAKET 7" || pJ.has("C15") || bP("x · 1 -> 0 · SCHLANGE A210 zu · SCHLANGE A173 zu") || !bP("x · 1 -> 0 · SCHLANGE A210 zu · SCHLANGE C14 zu") || !bP("x · 1 -> 0 · SCHLANGE A210 zu · SCHLANGE A173 zu", "Heim eins")) f.push(`ein Betreff nennt die Zeilen seines Pakets nicht: A173 neben A210 „${bP("x · 1 -> 0 · SCHLANGE A210 zu · SCHLANGE A173 zu")}“ · Paket von A173 ${pJ.get("A173")}`); // prettier-ignore
    if (bU("GRÜN") !== "brief: x · 2 -> 0 · SCHLANGE A44 zu · SCHLANGE B9 zu" || bU("STUFE") !== "brief: x · 2 -> 0 · SCHLANGE A44 stufe · SCHLANGE B9 stufe" || betreffAmUrteil("x · SCHLANGE C83 zu", "STUFE") !== "x · SCHLANGE C83 stufe" || bU("STUFE", "Betreff frei") !== "brief: x · 2 -> 0 · SCHLANGE A44 zu|stufe") f.push(`das Wort im Betreff rechnet das Urteil nicht: GRÜN „${bU("GRÜN")}“ · STUFE „${bU("STUFE")}“ · Mutante „Betreff frei“ „${bU("STUFE", "Betreff frei")}“`); // prettier-ignore
    // (platz8, A24a) der ziehende Platz liest die Schlange als Kennungen: A10 mit Halter und halb, kein Titel, kürzer als die Tafel
    const mk = macherText(sk);
    if (!/^ {2}A: .*A10 brief2 halb/m.test(mk) || sk.A.some((x) => x.titel && mk.includes(x.titel)) || mk.length >= schlangeText(sk).length) f.push(`A24a: die Schlange des ziehenden Platzes trägt Titel oder keine Kennung — ${mk.slice(0, 160)}`); // prettier-ignore
    if (SK("halb schließt").zu.map((x) => x.id).join() === "A2") f.push("Schlange A10: die Mutante „halb schließt“ blieb grün — A10 wäre mit dem halben Kopf zu");
    // (lauf1) das Urteil im Rumpf: STUFE hält die Zeile offen, GRÜN schließt sie
    {
        const u = (w) => schliesseZeile({ h: "u", rumpf: `x\n\nURTEIL p1: ${w} · 1 von 2 im Soll\nSCHLANGE p1: ${kA10}` });
        if (!u("STUFE")[0] || !u("STUFE")[0].halb || !u("GRÜN")[0] || u("GRÜN")[0].halb) f.push(`Schlange: URTEIL STUFE hält die Zeile nicht offen oder GRÜN schließt sie nicht: ${JSON.stringify([u("STUFE"), u("GRÜN")])}`); // prettier-ignore
        // (platz1, A1) URTEIL GRÜN über einer Plan-Sprosse, die im Rumpf WARTET (blind → Prüfer-Akte), hält die Zeile offen; bucht sie GRÜN
        // oder nennt der Rumpf keine Plan-Sprosse, schließt GRÜN; die Mutante „Sprosse blind“ schlösse über der wartenden
        const b = (w, p = "e.f#1", mu = null) => schliesseZeile({ h: "b", rumpf: `x · SCHLANGE A1 zu\n\nURTEIL p1: GRÜN · 2 von 2 im Soll\nBUCHUNG e.f#1 ${w} — 2 von 2 · PLAN-SPROSSE ${p}\nSCHLANGE p1: ${kA10}` }, null, mu); // prettier-ignore
        const bw = b("WARTET");
        if (!bw.length || !bw.every((x) => x.halb) || b("GRÜN").some((x) => x.halb) || b("WARTET", "keine").some((x) => x.halb) || !b("WARTET", "e.f#1", "Sprosse blind").some((x) => !x.halb)) f.push(`Schlange A1: die Zeile schließt über einer wartenden Plan-Sprosse oder hält eine gebuchte offen: ${JSON.stringify([bw, b("GRÜN")])}`); // prettier-ignore
        const e = erbeVon({ id: "A1", schluessel: null }, [{ h: "b", ms: 1, rumpf: `x · SCHLANGE A1 zu\n\nURTEIL p1: GRÜN · 2 von 2\nBUCHUNG e.f#1 WARTET — blind · PLAN-SPROSSE e.f#1` }]); // prettier-ignore
        if (!e[0] || e[0].urteil !== "STUFE" || !/Prüfer-Akte/.test(e[0].offen)) f.push(`Schlange A1: das Erbe nennt die wartende Sprosse nicht STUFE mit dem Weg der Prüfer-Akte: ${JSON.stringify(e[0])}`); // prettier-ignore
    }
    // (lauf1) DAS ERBE UND ZERLEGEN: A10 lief zweimal ohne GRÜN (ein STUFE-Kopf, ein Wort VERWORFEN mit ihrem Schlüssel) — sie ruht, der
    // Vorschlag überspringt sie, das Hindernis ist die Größe mit dem kleinsten Weg (der jüngste Lauf zuerst); ein GRÜN-Kopf schließt; die Mutante „blind zerlegen“ fällt
    {
        const kE = [{ h: "e1e1e1e1e1", ms: 300, rumpf: `menge: Leiber\n\nURTEIL menge4: STUFE · 1 von 3 im Soll, 1 besser · Pfad Sieger I · Leib: Hülle · K Leiber im Schirm 120 → 90 (Soll ≤ 40, besser 37 %) · Bildzeit 41 → 41 (Soll ≤ 33 ms, gleich 0 %) · Nerv 0 → 0 (Soll = 0, im Soll)\nSCHLANGE menge4: ${kA10}` }]; // prettier-ignore
        const strom = [{ von: "menge5", um: 400, text: `VERWORFEN menge5 ${kA10}: verworfen: Sieger II · Leib: Takt weil keine Zahl besser: Leiber im Schirm 90 → 90 (Soll ≤ 40) 0 % des Wegs` }]; // prettier-ignore
        const SE = (m, s = strom) => schlangeLesen(planH, worte, [], "Radeon", kE, null, m, null, s);
        const a10 = SE().A.find((x) => x.id === "A10");
        // (platz7, A20a) die Läufe nennen das SOLL HEUTE an der Zeile selbst — keine neue Kennung (keine gerechnete A10a), sie bleibt ziehbar
        const ids = (S) => S.A.map((x) => x.id).join();
        if (!a10 || (a10.erbe || []).map((l) => `${l.macher}:${l.urteil}`).join() !== "menge5:VERWORFEN,menge4:STUFE" || !a10.laeufe || a10.laeufe.hindernis !== "Leiber im Schirm 90 → 90 (Soll ≤ 40)" || SE().A.some((x) => x.id === "A10a") || !/A10 · frei · halb e1e1e1e1 \(menge4\) · 2 Läufe ohne GRÜN — SOLL HEUTE Leiber im Schirm 90 → 90/.test(schlangeText(SE()))) f.push(`Schlange: Erbe und Soll heute an A10: ${ids(SE())} · ${JSON.stringify(a10)}`); // prettier-ignore
        if (SE(null, []).A.find((x) => x.id === "A10").laeufe || SE("blind zerlegen").A.find((x) => x.id === "A10").laeufe) f.push("Schlange: ein Lauf nennt schon ein Soll heute, oder die Mutante „blind zerlegen“ blieb ohne Wirkung"); // prettier-ignore
        // (platz7, A20a) DIE FAMILIE: die Hand setzte A10a über A10 — EINE Zeile mit der Kennung der jüngsten (A10a, ihr Titel), `familie`
        // nennt beide; schließt ein GRÜN-Kopf A10a, ist die Familie zu (A10 mit ihr); Mutanten „Familie zerfällt“ · „Familie bleibt offen“
        const planT = planH.replace(/^(- A10 .*)$/m, "- A10a · menge · Leib der Hand · Ort stamm/siedlung-menge.js · Gerät beide\n$1");
        const ST = (m = null, k = kE) => schlangeLesen(planT, worte, [], "Radeon", k, null, m, null, strom);
        const t = ST().A.find((x) => x.id === "A10a");
        if (!t || t.titel !== "Leib der Hand" || (t.familie || []).join() !== "A10a,A10" || ST().A.some((x) => x.id === "A10") || ST().fehlt.some((x) => /A10a/.test(x))) f.push(`Schlange A20a: die Familie A10/A10a ist nicht EINE Zeile: ${ids(ST())} · ${JSON.stringify(t)}`); // prettier-ignore
        if (!ST("Familie zerfällt").A.some((x) => x.id === "A10")) f.push("Schlange A20a: die Mutante „Familie zerfällt“ blieb grün");
        const kT = [{ h: "f1f1f1f1f1", ms: 500, rumpf: `menge: Teil\n\nURTEIL menge6: GRÜN · 1 von 1 im Soll\nSCHLANGE menge6: ${t ? t.schluessel : "-"}` }, ...kE];
        const SG = ST(null, kT);
        if ([...SG.A, ...SG.jenseits].some((x) => (x.familie || [x.id]).includes("A10")) || !["A10a", "A10"].every((id) => SG.zu.some((x) => x.id === id)) || SG.zu.find((x) => x.id === "A10").mit !== "A10a") f.push(`Schlange A20a: die geschlossene A10a schließt die Familie nicht — ${ids(SG)} · zu ${SG.zu.map((x) => x.id)}`); // prettier-ignore
        if (!ST("Familie bleibt offen", kT).A.some((x) => x.id === "A10")) f.push("Schlange A20a: die Mutante „Familie bleibt offen“ blieb grün");
        if (zeileVon("A10a der Schlange: Leib").join() !== "A10a" || schliesseZeile({ h: "s", rumpf: "x\n\nSCHLANGE p1: S-A10a-abcdef" })[0].id !== "A10a") f.push("Schlange A13: Kennung oder Schlüssel einer Teilzeile liest sich nicht");
    }
    // „ohne Titel“: der Schlüssel nur aus der Kennung — die neue A2 mit anderem Titel fiele an den alten Kopf
    const planN = planH.replace("halbe Welt nach kaltem Kopf", "neue Aufgabe unter alter Kennung");
    const sN = schlangeLesen(planN, worte, pl, "Radeon", koepfe);
    if (sN.zu.length || !sN.A.some((x) => x.id === "A2")) f.push(`Schlange A10: ein Kopf des alten Titels schloss die neue Zeile A2 (zu ${sN.zu.map((x) => x.id)})`);
    if (!schlangeLesen(planN, worte, pl, "Radeon", koepfe, null, "ohne Titel").zu.some((x) => x.id === "A2")) f.push("Schlange A10: die Mutante „ohne Titel“ blieb grün — die neue A2 fiele nie an den alten Kopf");
    // DAS ERBE: Köpfe vor brief2 tragen keine Zeile SCHLANGE — tuer10 nannte A4 im Brief (um 100) und landete ganz (ms 200): A4 zu;
    // spur2 nannte A0 und landete halb: A0 halb; menge2 nannte B2, sein Kopf (ms 50) ist älter als der Brief (um 90): B2 bleibt offen
    const planE = ["## SCHLANGE", "- A0 · studio · die SPUR · Ort worlds/skeleton/ · halb 8c802ef7 · Gerät beide", "- A4 · werkbank · Übergabe der OMEN-Tür · Ort scripts/lib/welt-boot.cjs · erfüllt 63af7dd5 (tuer10) · Gerät omen", "- B2 · menge · Leiber stetig · Ort stamm/siedlung-menge.js · Sprosse mensch.menge.dichte S3 · Gerät radeon"].join("\n"); // prettier-ignore
    const briefe = { tuer10: { um: 100, fuenf: { gesetz: "GLIED: D9/Bild. A4 der Schlange: Die Übergabe" } }, spur2: { um: 100, fuenf: { gesetz: "GLIED: D8/Stufe. A0 der Schlange: die SPUR" } }, menge2: { um: 90, fuenf: { gesetz: "B2 der Schlange" } } }; // prettier-ignore
    const kE = [{ h: "63af7dd5aa", ms: 200, rumpf: "tuer: Übergabe\n\nLEHRE tuer10: …\nGLIED tuer10: D9/Bild" }, { h: "8c802ef7aa", ms: 200, rumpf: "huelle: Spur\n\nHALB spur2: 3 von 4 im Soll\nLEHRE spur2: …" }, { h: "32a1c763aa", ms: 50, rumpf: "menge\n\nLEHRE menge2: …" }]; // prettier-ignore
    const sE = schlangeLesen(planE, worte, [], "Radeon", kE, briefe);
    if (sE.zu.map((x) => `${x.id}:${x.macher}`).join() !== "A4:tuer10" || sE.A.map((x) => `${x.id}:${x.halb ? x.halb.macher : "-"}`).join() !== "A0:spur2" || sE.B.map((x) => x.id).join() !== "B2" || schlangeLesen(planE, worte, [], "Radeon", kE, null, "Notiz blind").zu.length) f.push(`Schlange A10: das Erbe — zu ${sE.zu.map((x) => x.id)} · A ${sE.A.map((x) => x.id + (x.halb ? " halb" : ""))} · B ${sE.B.map((x) => x.id)} (Soll zu A4 · A0 halb · B2 offen; ohne Briefe nichts zu)`); // prettier-ignore
    // (werkzeug1, A4) DIE NOTIZ VERWEIST AUF DEN KOPF — die vier Zeilen der Linie vom 11.12. ohne Briefe: A4 und A8 zu (ihr Kopf steht),
    // A6 halb („offen nur …“), A9 halb (ihr Kopf trägt HALB), A7 nennt keinen Kopf → der Nerv in S.fehlt, A3 ohne Notiz frei; „Notiz blind“ schließt keine
    const planV = ["## SCHLANGE", "- A3 · werkbank · ohne Notiz · Ort scripts/werkbank.cjs · Gerät beide", "- A4 · werkbank · Übergabe der OMEN-Tür stürzt ab · Ort scripts/lib/welt-boot.cjs · erfüllt 63af7dd5 (tuer10): Sperre je Tür · Gerät omen", "- A6 · werkbank · reise an fremder Tür · Ort scripts/werkbank.cjs · erfüllt e46069d4 + e03cc04d (reise1): bildVon; offen nur: bild/schirm nennen die Tür nicht · Gerät omen", "- A7 · werkbank · ein Hex ohne Landung · Ort scripts/werkbank.cjs · erfüllt deadbeef0 (niemand) · Gerät beide", "- A8 · stoff · stoff tauscht heiß · Ort stamm/studio-bruecke.js · erfüllt — stoff-gang tauscht heiß (Akt 3254, 6ffd80d3) · Gerät beide", "- A9 · stoff · Gedächtnis von _karteRechner · Ort stamm/stoff-karte.js · erfüllt — die feste Scheibe, Konto 0c28c7fd (karte1) · Gerät beide"].join("\n"); // prettier-ignore
    const kV = [{ h: "63af7dd59b11", ms: 100, rumpf: "uebergabe\n\nGLIED tuer10: Ankunft/Bild" }, { h: "e46069d48a11", ms: 110, rumpf: "werkbank\n\nLEHRE reise1: …" }, { h: "e03cc04dbf11", ms: 120, rumpf: "werkbank\n\nLEHRE reise1: …" }, { h: "6ffd80d36511", ms: 90, rumpf: "stoff\n\nLEHRE stoff1: …" }, { h: "0c28c7fd1711", ms: 95, rumpf: "stoff-karte\n\nLEHRE karte1: …\nHALB karte1: 4 von 5 Zeilen im Soll" }]; // prettier-ignore
    const sV = schlangeLesen(planV, worte, [], "Radeon", kV);
    const sVB = schlangeLesen(planV, worte, [], "Radeon", kV, null, "Notiz blind");
    const zuV = sV.zu.map((x) => `${x.id}:${x.macher}`).sort().join();
    const halbV = sV.A.filter((x) => x.halb).map((x) => `${x.id}:${x.halb.macher}:${String(x.halb.kopf).slice(0, 8)}`).join();
    if (zuV !== "A4:tuer10,A8:stoff1" || halbV !== "A6:reise1:e03cc04d,A9:karte1:0c28c7fd" || !sV.A.some((x) => x.id === "A3" && !x.halb) || sV.fehlt.filter((t) => /^A7: die Notiz „erfüllt deadbeef0“ nennt keinen Kopf/.test(t)).length !== 1 || sV.fehlt.length !== 1) f.push(`Schlange A4: die Notiz „erfüllt <kopf>“ — zu ${zuV} · halb ${halbV} · fehlt ${sV.fehlt.join(" | ")} (Soll zu A4 A8 · halb A6 A9 · A7 im Nerv)`); // prettier-ignore
    if (sVB.zu.length || sVB.fehlt.length) f.push(`Schlange A4: die Mutante „Notiz blind“ blieb grün — zu ${sVB.zu.map((x) => x.id)} · fehlt ${sVB.fehlt.length}`); // prettier-ignore
    // der Rumpf: lande setzt die Zeile vor die Fußzeile, einmal
    const r1 =rumpfMitSchlange("Betreff\n\nRumpf\n\nCo-Authored-By: C", schlangeRumpfZeile("brief2", [kA10]));
    if (!new RegExp(`Rumpf\\nSCHLANGE brief2: ${kA10}\\n\\nCo-Authored-By: C$`).test(r1) || rumpfMitSchlange(r1, "SCHLANGE x: S-A1-aaaaaa") !== r1 || schlangeRumpfZeile("x", []) !== null) f.push(`Schlange A10: der Rumpf trägt die Zeile SCHLANGE nicht einmal vor der Fußzeile: ${JSON.stringify(r1)}`); // prettier-ignore
    // (platz6) DER ZUG IST ATOMAR (Schlange A13): (1) die Wahl — p1 zieht A1, sein vorläufiger Brief hält sie, p2 zieht A2, p1 noch einmal
    // dieselbe A1; Mutante „blind ziehen“ (die Halter vom Lesen der Schlange) gibt p2 die A1. (2) zwei Geräte in derselben Sekunde: der
    // frühere Zug gewinnt, bei gleicher Zeit der Name — genau einer hält; Mutante „später gewinnt“ sperrt beide. (3) trocken beim Namen.
    // (4) das Schloss in echten Prozessen: vier Kinder ziehen zur selben ms aus einem Buch — mit Schloss vier Zeilen, ohne ein Doppel
    {
        const zx = (id) => ({ id, buch: "werkbank", titel: `t${id}`, ort: "scripts/werkbank.cjs", geraet: "beide", schluessel: `S-${id}-aaaaaa` });
        const SZ = { A: [zx("A1"), zx("A2")], B: [] };
        const J = 1e6;
        const legeB = (br, ev) => ({ ...br, [ev.b.macher]: { um: ev.b.um, fuenf: ev.b.fuenf } });
        const wahl = (neu, br, m = null) => zugWahl(SZ, { neu, briefe: br, leben: lebenszeichen({ briefe: br }, J + 10), hier: "radeon" }, J + 10, m);
        const w1 = wahl("p1", {});
        const b1 = legeB({}, zugBrief("p1", w1.x, J));
        const w2 = wahl("p2", b1);
        if (w1.x.id !== "A1" || w2.x.id !== "A2" || !wahl("p1", b1).schon || wahl("p1", b1).x.id !== "A1" || !/^A1 der Schlange \(S-A1-aaaaaa\)/.test(zugBrief("p1", w1.x, J).b.fuenf.gesetz)) f.push(`Zug A13: p1 ${w1 && w1.x.id} · p2 ${w2 && w2.x.id} · p1 erneut ${JSON.stringify(wahl("p1", b1))} (Soll A1 · A2 · A1 schon)`); // prettier-ignore
        if (wahl("p2", b1, "blind ziehen").x.id !== "A1") f.push("Zug A13: die Mutante „blind ziehen“ blieb grün — p2 zöge die A1 neben p1");
        // (platz1 A99) der Brief in EINEM Ruf: Sprosse und Pose der Zeile reisen mit dem Zug, ohne `--fuenf`
        const zS = zugBrief("p1", { ...w1.x, sprosse: "vulkan.glut S3", pose: "1,40,2>10,38,-5" }, J).b.fuenf;
        if (zS.sprosse !== "vulkan.glut#3" || zS.pose !== "1,40,2>10,38,-5" || zS.welt !== null) f.push(`A99: der Zug trägt Sprosse/Pose nicht: ${JSON.stringify(zS)}`); // prettier-ignore
        const g = (u1, u2) => ({ p1: { um: u1, fuenf: { gesetz: "A1 der Schlange" } }, p2: { um: u2, fuenf: { gesetz: "A1 der Schlange" } } });
        const zb = (neu, br, m) => zeileBelegt({ ids: ["A1"], neu, briefe: br, leben: lebenszeichen({ briefe: br }, J + 10) }, J + 10, m).map((x) => x.wer).join();
        if (zb("p1", g(J, J)) !== "" || zb("p2", g(J, J)) !== "p1" || zb("p1", g(J + 5, J)) !== "p2" || zb("p2", g(J + 5, J)) !== "") f.push(`Zug A13: zwei Geräte — p1 sieht ${zb("p1", g(J, J)) || "frei"}, p2 sieht ${zb("p2", g(J, J)) || "frei"} (Soll frei · p1; mit p2 früher umgekehrt)`); // prettier-ignore
        if (zb("p1", g(J, J), "später gewinnt") !== "p2") f.push("Zug A13: die Mutante „später gewinnt“ blieb grün — beide Geräte hielten die Zeile für fremd");
        const bVoll = legeB(b1, zugBrief("p2", w2.x, J + 1));
        if (wahl("p3", bVoll) !== null || !/^DIE SCHLANGE IST TROCKEN für p3: .*gehalten 0 · Ort gehalten 0/.test(zugText({ macher: "p3", trocken: true, gehalten: 0, ort: 0, fremd: 0 }))) f.push(`Zug A13: die trockene Schlange — p3 zieht ${JSON.stringify(wahl("p3", bVoll))}`); // prettier-ignore
        const probe = (ohne) => {
            const dir = fs.mkdtempSync(path.join(require("os").tmpdir(), "anazh-zug-"));
            const start = Date.now() + 1500;
            for (let i = 0; i < 4; i++) require("child_process").spawn(process.execPath, [__filename], { env: { ...process.env, ANAZH_ZUG_PROBE: JSON.stringify({ schloss: path.join(dir, "z.lock"), buch: path.join(dir, "b.json"), ids: ["A1", "A2", "A3", "A4", "A5"], neu: `p${i}1`, ohne, start, aus: path.join(dir, `aus${i}`) }) }, stdio: "ignore", windowsHide: true }); // prettier-ignore
            const aus = () => [0, 1, 2, 3].map((i) => { try { return fs.readFileSync(path.join(dir, `aus${i}`), "utf8"); } catch { return null; } }); // prettier-ignore
            for (const bis = Date.now() + 12000; aus().includes(null) && Date.now() < bis; ) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
            const r = aus();
            fs.rmSync(dir, { recursive: true, force: true });
            return r;
        };
        const mit = probe(false);
        const ohne = probe(true);
        if (mit.includes(null) || new Set(mit).size !== 4) f.push(`Zug A13: vier Prozesse im Schloss zogen ${mit.join(",")} (Soll vier verschiedene)`);
        if (!ohne.includes(null) && new Set(ohne).size === 4) f.push(`Zug A13: ohne Schloss zogen vier Prozesse ${ohne.join(",")} — die Probe trennt nicht (Soll ein Doppel)`);
    }
    // (platz8, A20) DIE ZEILE BEIM NAMEN, DAS ERBE DES PLATZES, DIE PLÄTZE JETZT — der Fall 9.12.: zwölf offene A-Zeilen, die gesetzte A12 steht
    // jenseits des Deckels (10); `brief` zog vier frischen Plätzen die oberste freie (A5a · A9a · A13 · A15 statt der gesetzten). Mutanten:
    // „Deckel schneidet“ (A12 ist nicht offen, der Platz belegt nichts) · „Name überhört“ (der Zug nimmt die oberste) · „ohne Erbe“
    {
        const planD = ["## SCHLANGE", ...Array.from({ length: 12 }, (_, i) => `- A${i + 1} · werkbank · Zeile ${i + 1} · Ort scripts/lib/brief.cjs · Gerät beide`)].join("\n"); // prettier-ignore
        const SD = (m) => schlangeLesen(planD, worte, [], "Radeon", [], null, m);
        if (SD().A.length !== 10 || SD().jenseits.map((x) => x.id).join() !== "A11,A12" || /^ {4}(?:\S+ )?A12 · /m.test(schlangeText(SD())) || !/JENSEITS DES DECKELS \(2, .*\): A11 · A12$/m.test(schlangeText(SD()))) f.push(`Zeile A20: der Deckel — A ${SD().A.length} · jenseits ${SD().jenseits.map((x) => x.id)} (Soll 10 · A11,A12, die Tafel ohne A12)`); // prettier-ignore
        const bzD = (m, z = "A12") => briefZeilen("GLIED: D9/Schlange. ohne Nennung", SD(m), "werkbank", m, z);
        if (bzD().zeilen.join() !== "A12" || briefZeilen("A12 der Schlange", SD(), "werkbank").zeilen.join() !== "A12") f.push(`Zeile A20: --zeile A12 jenseits des Deckels belegt ${bzD().zeilen.join() || "nichts"} (Soll A12)`); // prettier-ignore
        if (bzD("Deckel schneidet").zeilen.length) f.push("Zeile A20: die Mutante „Deckel schneidet“ blieb grün — A12 hätte auch mit dem Deckel belegt");
        if (!(briefZeilen("A3 der Schlange", SD(), "werkbank", null, "A12").widerspruch || []).includes("A3")) f.push("Zeile A20: Zeile 1 nennt A3, --zeile A12 — der Widerspruch fiel nicht");
        const J = 2e6;
        const wD = (neu, br, z, m = null) => zugWahl(SD(), { neu, briefe: br, leben: lebenszeichen({ briefe: br }, J + 10), hier: "radeon", zeile: z }, J + 10, m); // prettier-ignore
        const vier = ["A5", "A9", "A11", "A12"].map((z) => (wD("p9", {}, z) || {}).x).map((x) => (x ? x.id : "-")).join();
        if (vier !== "A5,A9,A11,A12") f.push(`Zeile A20: vier Züge beim Namen nahmen ${vier} (Soll A5,A9,A11,A12 — falsch gezogen 0)`);
        const falsch = ["A5", "A9", "A11", "A12"].filter((z) => ((wD("p9", {}, z, "Name überhört") || {}).x || {}).id !== z).length;
        if (falsch !== 4) f.push(`Zeile A20: die Mutante „Name überhört“ zog ${4 - falsch} von 4 richtig — die Probe trennt nicht`);
        const brH = { p7: { um: J, fuenf: { gesetz: "A12 der Schlange" } } };
        const zuS = Object.assign(SD(), { zu: [{ id: "A13", kopf: "abcdef1234", macher: "p6" }] });
        if (!/A12 hält p7/.test((wD("p9", brH, "A12") || {}).nein || "") || !/ZU \(Kopf abcdef1234, p6\)/.test((zugWahl(zuS, { neu: "p9", zeile: "A13" }) || {}).nein || "") || !/nicht in der SCHLANGE/.test((wD("p9", {}, "A99") || {}).nein || "")) f.push("Zeile A20: eine gehaltene, geschlossene oder fremde Zeile beim Namen verweigert nicht mit Grund"); // prettier-ignore
        // der Nerv: provoziert (Mutante „Name überhört“ im echten Zug) feuert er vor dem Wort-Strom, ohne Bruch schweigt er
        const nerv = (m) => { try { zugZiehen(SD(), { neu: "p9", zeile: "A12", schloss: path.join(require("os").tmpdir(), `anazh-a20-nerv-${process.pid}.lock`) }, m); return ""; } catch (e) { return String(e.message); } }; // prettier-ignore
        if (!/^NERV zugBeimNamen: --zeile A12 zog (?!A12 )[ABC]\d+[a-z]? für p9/.test(nerv("Name überhört"))) f.push(`Zeile A20: der Nerv zugBeimNamen feuert nicht am provozierten Bruch: ${nerv("Name überhört") || "still"}`); // prettier-ignore
        if (!/VERWEIGERT für p9: A12 hält p7/.test(zugText({ macher: "p9", zeile: "A12", nein: "A12 hält p7" }))) f.push("Zeile A20: zugText nennt die Absage nicht beim Namen");
        // (platz2, A60) DER ZUG IST EIN LEBEN: sein Brief trägt Ort, „ohne Welt“ und Zeile 2 der Werkbank, sein Heim die gezogene Zeile
        const WS = require("./wort.cjs");
        const SC = require("./schritt.cjs");
        const x60 = { id: "A60", buch: "werkbank", schluessel: "S-A60-0a0b0c", ort: "scripts/lib/wort.cjs", titel: "Reihe der Tür" };
        const sicht = (x) => SC.briefSicht(WS.briefSieben(zugBrief("p2", x, J).b));
        if (SC.karteBilder(sicht(x60)) !== 0 || !/ohne Studio: die Werkbank selbst/.test(sicht(x60).werktisch) || sicht(x60).ort !== "scripts/lib/wort.cjs") f.push(`Zeile A60: der Zug einer Werkbank-Zeile fordert Bilder der Welt oder verliert den Ort: ${JSON.stringify(sicht(x60))}`); // prettier-ignore
        const xW = { ...x60, buch: "licht", ohneWelt: "das Studio allein" };
        if (sicht(xW).ohneWelt !== "das Studio allein" || sicht(xW).werktisch || SC.karteBilder(sicht({ ...xW, ohneWelt: null })) !== 4) f.push(`Zeile A60: „ohne Welt“ reist nicht mit dem Zug oder eine Welt-Zeile verliert ihre Bilder: ${JSON.stringify(sicht(xW))}`); // prettier-ignore
        const h225 = { geraet: "OMEN", port: 4851, um: J - 9e6, macher: "p2", buch: "dichte", zeile: "C225", zeilen: ["C225"], schluessel: ["S-C225-ec9ea6"], soll: [{ name: "Ring", soll: "≤ 85 %", id: "C225" }] }; // prettier-ignore
        const h60 = zugHeim(h225, "p2", x60, J);
        if (!h60 || h60.zeile !== "A60" || h60.buch !== "werkbank" || h60.port !== 4851 || h60.geraet !== "OMEN" || h60.schluessel.join() !== "S-A60-0a0b0c" || h60.soll.some((p) => p.id !== "A60") || zugHeim(null, "p2", x60, J) !== null) f.push(`Zeile A60: das Heim des Zugs trägt nicht die gezogene Zeile an der alten Tür: ${JSON.stringify(h60)}`); // prettier-ignore
        // der Nerv heimZug: provoziert (Heim C225, Brief A60 jünger) feuert er mit Täter, am Heim des Zugs schweigt er, Mutante „Heim blind“ schweigt
        const b60 = WS.briefSieben(zugBrief("p2", x60, J).b);
        if (!/^NERV heimZug: .*S-A60-0a0b0c.*C225.*Täter scripts\/lib\/brief\.cjs zugZiehen/.test(heimZugNerv(h225, b60, "p2") || "") || heimZugNerv(h60, b60, "p2") !== null || heimZugNerv(h225, b60, "p2", "Heim blind") !== null || heimZugNerv(h225, b60, "p7") !== null) f.push(`Zeile A60: der Nerv heimZug feuert nicht am Heim des vorigen Lebens oder spricht im Einklang: ${heimZugNerv(h225, b60, "p2")}`); // prettier-ignore
        // (platz7, A21) NERV zweigeWarten: provoziert (1,2 s Warten) feuert er mit Wert und Täter, im Soll (0,05 s) schweigt er
        if (!/^NERV zweigeWarten: .*1\.20 s .*Täter scripts\/lib\/brief\.cjs/.test(zweigeWartenNerv(1.2) || "") || zweigeWartenNerv(0.05) !== null) f.push(`Zeile A21: der Nerv zweigeWarten feuert nicht am Bruch oder spricht im Soll: ${zweigeWartenNerv(1.2)} · ${zweigeWartenNerv(0.05)}`); // prettier-ignore
        let wirft = 0;
        for (const a of [["--zeile", "A20"], ["--zeile", "x"], []]) try { zeileArg({}, ["node", "w", "brief", ...a]); } catch { wirft++; } // prettier-ignore
        if (zeileArg({}, ["node", "w", "brief", "--zeile", "B3c"]) !== "B3c" || wirft !== 1 || zeileArg({}, ["node", "w"]) !== null) f.push("Zeile A20: zeileArg liest --zeile nicht oder nimmt eine falsche Kennung");
        // das Erbe des Platzes: der jüngste Kopf mit dem Namen (nicht der des Nachbarn p81), Betreff · Urteil · Offen · Lehre · Zeile
        const kP = [{ h: "aaaa111122", ms: 10, rumpf: "alt\n\nLEHRE p8: alt" }, { h: "bbbb222233", ms: 30, rumpf: "werkbank: REF aus INDEX · 1 → 0 · SCHLANGE A18 stufe\n\nOffen: Punkt 8 — Zeile A18\nLEHRE p8: Foto neben Nachher\nURTEIL p8: STUFE · 6 von 6 im Soll · Pfad II\nSCHLANGE p8: S-A18-a2569e" }, { h: "cccc333344", ms: 40, rumpf: "x\n\nLEHRE p81: fremd" }]; // prettier-ignore
        const e = platzErbe(kP, "p8");
        const et = erbeZeilen(e, "p8").join("\n");
        if (!e || e.kopf !== "bbbb222233" || e.zeilen.join() !== "A18" || e.urteil !== "STUFE · 6 von 6 im Soll" || !/Offen: Punkt 8/.test(et) || !/Lehre: Foto neben Nachher/.test(et) || platzErbe(kP, "p9") !== null) f.push(`Zeile A20: das Erbe des Platzes — ${JSON.stringify(e)}`); // prettier-ignore
        if (platzErbe(kP, "p8", "ohne Erbe") !== null || !/kein Kopf der Linie/.test(erbeZeilen(null, "p8").join())) f.push("Zeile A20: die Mutante „ohne Erbe“ oder der leere Platz liest sich nicht");
        // die Plätze jetzt: p1 hält brief.cjs offen (teilt den Ort, steht zuerst), p7 lebt mit einem Blob an der Tür, p5 ist tot, p6 landete nach dem Brief
        const brP = { p1: { um: J, fuenf: { gesetz: "A21 der Schlange" } }, p7: { um: J, fuenf: { gesetz: "B6a der Schlange" } }, p5: { um: J - 4e6, fuenf: { gesetz: "B7 der Schlange" } }, p6: { um: J, fuenf: { gesetz: "A22 der Schlange" } }, p8: { um: J, fuenf: { gesetz: "A20 der Schlange" } } }; // prettier-ignore
        const lebendP = [{ pfad: "C:/x/AnazhRealm-platz1", name: "p1", offen: [{ d: "scripts/lib/brief.cjs" }, { d: "p1-msg.txt" }] }];
        const gefragtP = [{ akt: { fremd: [{ datei: "stamm/bild-himmel.js", autor: "p7" }] } }];
        const PJ = plaetzeJetzt({ briefe: brP, leben: lebenszeichen({ briefe: brP }, J + 10), koepfe: [{ h: "k", ms: J + 5, rumpf: "x\n\nLEHRE p6: y" }], lebend: lebendP, gefragt: gefragtP }, "p8", ["scripts/lib/brief.cjs"], J + 10); // prettier-ignore
        const pt = plaetzeZeilen(PJ, "p8").join("\n");
        // (A134 (4)) der fortgesetzte Platz: p3 landete nach seinem Brief, seine Marke liegt, sein Brief ist 2 h alt — sein Transkript arbeitet
        // (vor 1 min, kein end_turn) → er lebt; p4 endete (end_turn), p5 schweigt über PLATZ.stillMs, p6 hat kein Transkript → keiner wacht
        const JW = J + 2 * 3600e3;
        const brW = { p3: { um: J, fuenf: { gesetz: "A30 der Schlange" } } };
        const vonW = (n) => ({ p3: { ms: JW - 60e3, ende: false }, p4: { ms: JW - 60e3, ende: true }, p5: { ms: JW - PLATZ.stillMs - 1, ende: false } })[n] || null; // prettier-ignore
        const jw = (W) => plaetzeJetzt({ briefe: brW, leben: lebenszeichen({ briefe: brW, wach: W }, JW), koepfe: [{ h: "k3", ms: J + 5, rumpf: "x\n\nLEHRE p3: y" }], ende: endeGeweckt(new Map([["p3", J + 10]]), W) }, null, [], JW).map((x) => x.macher).join(); // prettier-ignore
        const Ww = transkriptWach(["p3", "p4", "p5", "p6"], JW, vonW);
        if ([...Ww.keys()].join() !== "p3" || jw(Ww) !== "p3") f.push(`A134 (4): der fortgesetzte Platz — wach ${[...Ww.keys()].join() || "keiner"}, lebend ${jw(Ww) || "keiner"} (Soll p3 · p3)`); // prettier-ignore
        if (jw(transkriptWach(["p3"], JW, vonW, "Transkript schweigt")) !== "") f.push("A134 (4): die Mutante „Transkript schweigt“ blieb grün — der fortgesetzte Platz lebt ohne sein Transkript");
        // (A20 zweiter Lauf) die Zeile mit Worten hinter dem Pfad liest sich, die ohne „· Ort“ nennt ihre Stelle, und der Zug beim Namen sagt sie
        const SB = schlangeLesen("## SCHLANGE\n\n- A23 · werkbank · Titel · Ort  scripts/lib/a.cjs   mehr Worte · Gerät radeon\n- B13 · werkbank · Titel ohne Ort · Gerät radeon", {}); // prettier-ignore
        const nB = (zugWahl(SB, { neu: "p9", zeile: "B13" }) || {}).nein || "";
        if (SB.A.map((x) => x.id).join() !== "A23" || SB.A[0].notiz !== "mehr Worte" || !/B13 steht nicht in der SCHLANGE von PLAN\.md — Zeile 4 liest sich nicht \(das Feld „· Ort <datei>“ hinter dem Titel fehlt\)/.test(nB)) f.push(`Zeile A20: die Schlange liest A23 nicht oder nennt die Stelle von B13 nicht: ${SB.A.map((x) => x.id)} · ${nB}`); // prettier-ignore
        // (A20 zweiter Lauf) DEIN LAUF: Offen ganz, die Zahl außer Soll mit ihrem Nachher als Vorher, die im Soll fehlt; Mutante „Auftrag von Hand“ druckt nichts davon
        const offenLang = "Punkte 4–6 " + "x".repeat(500) + " ENDE";
        const eL = erbeVon({ id: "A20", schluessel: "S-A20-da6ce0" }, [{ h: "5b4af2a4fb00", ms: 9, rumpf: `brief: …\n\nOffen: ${offenLang}\nURTEIL p8: STUFE · 4 von 5 im Soll · K Hand-Zeichen je Start 2802 → 669 (Soll ≤ 300, besser 85 %) · falsch gezogen 4 → 0 (Soll ≤ 0, im Soll)\nSCHLANGE p8: S-A20-da6ce0` }]); // prettier-ignore
        const la = laufAuftrag(eL, "A20").join("\n");
        if (!/die Zahlen außer Soll: Hand-Zeichen je Start 669 \(Soll ≤ 300, vorher 2802\)$/m.test(la) || /falsch gezogen/.test(la) || !/x ENDE$/m.test(la) || !/TEMPO: lande in Stufen, den ersten Kopf nach spätestens 60 min/.test(la)) f.push(`Zeile A20: DEIN LAUF — ${la.slice(0, 300)}`); // prettier-ignore
        if (/offen: |außer Soll/.test(laufAuftrag(eL, "A20", "Auftrag von Hand").join("\n"))) f.push("Zeile A20: die Mutante „Auftrag von Hand“ blieb grün");
        if (PJ.map((x) => x.macher).join() !== "p1,p7" || !/^- TEILT DEINEN ORT scripts\/lib\/brief\.cjs · p1 · A21 · Baum AnazhRealm-platz1 · hält scripts\/lib\/brief\.cjs$/m.test(pt) || !/^- p7 · B6a · hält stamm\/bild-himmel\.js$/m.test(pt) || !/^ {2}REIHENFOLGE an deinem Ort: p1 \(scripts\/lib\/brief\.cjs\) begann vor dir — .*`git fetch origin; git rebase origin\/welt`/m.test(pt) || /p7 \(/.test(pt)) f.push(`Zeile A20/A21: die Plätze jetzt und die Reihenfolge an deinem Ort — ${pt}`); // prettier-ignore
    }
    // die Leistungs-Zeile: außerhalb leistung die Scheibe, nie das Profi-Band
    if (/33 ms/.test(leistungsZeile("licht")) || !/buchScheibeVon\(Änderung\)/.test(leistungsZeile("brief")) || !/≤ 33 ms/.test(leistungsZeile("leistung"))) f.push(`Schlange A10: die Leistungs-Zeile außerhalb leistung: ${leistungsZeile("licht")}`); // prettier-ignore
    return f;
}
// DER SELBSTTEST DES BRIEFS (werk 3): die drei Fälle der Radeon (brief-takt: Ungesichertes · brief-werk: sauber, ein Kopf über der Linie,
// zwei Dateien offen · brief-fluss: nur offen im Wunden-Blatt) tragen nie den Wechsel, der leere Baum trägt ihn; die Mutante
// „wechsel-immer“ (die Zeile bis werk 3) fällt. Der Betrieb trägt jede der 13 Regeln der beiden Übergaben (RADEON §5 Nr. 1: 6, OMEN: 7)
// DIE WAHL DER NÄCHSTEN ZEILE (platz8, A20a): je Punkt (1)–(7) des Gesetzes ein Fall, jede Mutante fällt ROT. Der Fall 9.12. 19:50: fünf
// Plätze an A-Zeilen, die Radeon schlug A vor, C war nicht ziehbar, B3b hielt ein Toter, A 10/10 mit drei ruhenden Zeilen im Deckel
function wahlSelbsttest(worte) {
    const f = [];
    const J = 3e6;
    const P = ["## SCHLANGE", "- A1 · werkbank · Apparat eins · Ort scripts/a.cjs · Gerät radeon", "- A2 · werkbank · Apparat zwei · Ort scripts/b.cjs · Gerät beide", "- B1 · referenz · ohne Sprosse · Ort scripts/c.cjs · Gerät beide", "- B2 · licht · mit Sprosse · Ort stamm/d.js · Sprosse g.h S7 · Gerät beide"].join("\n"); // prettier-ignore
    const ohneB2 = P.split("\n").filter((z) => !/B2/.test(z)).join("\n");
    const br = { tuer4: { um: J, geraet: "radeon", fuenf: { gesetz: "A1 der Schlange" } } };
    const lb = (b) => lebenszeichen({ briefe: b }, J + 10);
    const zw = (S, o = {}, m = null) => zugWahl(S, { neu: "p9", briefe: br, leben: lb(br), hier: "radeon", ...o }, J + 10, m) || {};
    // (1) A vor B vor C, die A-Zeilen PARALLEL: tuer4 hält A1 → der nächste zieht A2; hält tuer5 A2 dazu → B1 (die oberste B, gleich ob mit
    // Sprosse); ohne B → C3 (die Karte, Maß-Wort zuerst); an der OMEN (A1 nur Radeon) → A2. Der Vorschlag ist derselbe Zug
    const br2 = { ...br, tuer5: { um: J, fuenf: { gesetz: "A2 der Schlange" } } };
    const ohneB = P.split("\n").filter((z) => !/^- B/.test(z)).join("\n");
    // (platz7, A21) die Reihe der Klassen A → B → C gilt unter Apparat wie unter Welt — hier geprüft in der Reihe vor „Welt vor Apparat“
    const AZ = "Apparat zuerst";
    const S1 = schlangeLesen(P, worte, [{ macher: "tuer4", zeilen: ["A1"] }], "Radeon", [], null, AZ);
    const z1 = zw(schlangeLesen(P, worte, [], "Radeon"), {}, AZ);
    const z1b = zw(schlangeLesen(P, worte, [], "Radeon"), { briefe: br2, leben: lb(br2) }, AZ);
    const z1c = zw(schlangeLesen(ohneB, worte, [], "Radeon"), { briefe: br2, leben: lb(br2) }, AZ);
    const z1o = zw(schlangeLesen(P, worte, [], "OMEN"), { hier: "omen" }, AZ);
    // (platz7, A21) WELT VOR APPARAT: ohne Zeile zieht der Platz B2 (Sprosse g.h S7) vor A2/B1 (Apparat), ohne B2 die C der Karte, ohne
    // jede Welt-Zeile wieder A2; beim Namen bleibt A2 ziehbar; die Mutante „Apparat zuerst“ zieht A2 — sie muss rot werden
    const SW = schlangeLesen(P, worte, [], "Radeon");
    const wW = [zw(SW).x, zw(schlangeLesen(ohneB2, worte, [], "Radeon")).x, zw(schlangeLesen(ohneB2, { sprossen: [] }, [], "Radeon")).x, zw(SW, { zeile: "A2" }).x, SW.vor].map((x) => (x || {}).id); // prettier-ignore
    if (wW.join(" ") !== "B2 C3 A2 A2 B2" || !/^C/.test(wW[1] || "")) f.push(`A21: Welt vor Apparat — ohne Zeile ${wW[0]}, ohne B2 ${wW[1]}, ohne Welt ${wW[2]}, beim Namen A2 ${wW[3]}, Vorschlag ${wW[4]} (Soll B2 · C3 · A2 · A2 · B2)`); // prettier-ignore
    if ((zw(SW, {}, AZ).x || {}).id === "B2") f.push("A21: die Mutante „Apparat zuerst“ blieb grün");
    if ((S1.vor || {}).id !== "A2" || (z1.x || {}).id !== "A2" || (z1b.x || {}).id !== "B1" || (z1c.x || {}).id !== "C3" || (z1o.x || {}).id !== "A2") f.push(`A20a (1): tuer4 hält A1 — Vorschlag ${(S1.vor || {}).id}, Zug ${(z1.x || {}).id}, mit tuer5 an A2 ${(z1b.x || {}).id}, ohne B ${(z1c.x || {}).id}, OMEN ${(z1o.x || {}).id} (Soll A2 · A2 · B1 · C3 · A2)`); // prettier-ignore
    if ((zw(schlangeLesen(P, worte, [], "Radeon"), {}, "B zuerst").x || {}).id !== "B1") f.push("A20a (1): die Mutante „B zuerst“ blieb grün");
    // der Nerv wahlReihe: provoziert (Mutante „blind ziehen“ nimmt A1, die tuer4 lebend hält) feuert er beim Namen, ohne Bruch schweigt er
    const zB = zw(schlangeLesen(ohneB2, { sprossen: [] }, [], "Radeon"), {}, "blind ziehen"); // ohne Welt-Zeile (A21) steht A1 oben
    if (!/^NERV wahlReihe: p9 zog A1 — tuer4 hält sie lebend/.test(wahlNerv(zB, "p9") || "") || wahlNerv(z1, "p9") || wahlNerv(z1c, "p9")) f.push(`A20a (1): der Nerv wahlReihe — provoziert ${wahlNerv(zB, "p9") || "still"} · ohne Bruch ${wahlNerv(z1, "p9") || "still"}`); // prettier-ignore
    // (2) C ist ziehbar: als oberste freie (oben) und beim Namen, mit Buch, Ort und Wort; eine Sprosse einer Zeile B ist kein zweites C
    const cO = new Map([["e.f", ["stamm/ef.js"]]]);
    const S2 = schlangeLesen(ohneB2, worte, [], "Radeon", [], null, null, null, [], cO);
    const c3 = S2.C.find((x) => x.id === "C3") || {};
    const n2 = zw(S2, { zeile: "C2" });
    const S2g = schlangeLesen(ohneB2.replace("· Ort scripts/c.cjs ·", "· Ort scripts/c.cjs · Sprosse e.f S3 ·"), worte, [], "Radeon");
    if ((n2.x || {}).id !== "C2" || c3.buch !== "f" || c3.ort !== "stamm/ef.js" || !/Wort x/.test(c3.titel || "") || S2g.C.some((x) => x.sprosse === "e.f S3") || zeileArg({}, ["node", "w", "brief", "--zeile", "C417"]) !== "C417") f.push(`A20a (2): C beim Namen ${(n2.x || {}).id || n2.nein} · C3 ${JSON.stringify(c3)} · doppelt ${S2g.C.map((x) => x.sprosse)}`); // prettier-ignore
    if (!/nicht in der SCHLANGE/.test(zw(S2, { zeile: "C2" }, "ohne C").nein || "") || zw(schlangeLesen(ohneB, worte, [], "Radeon"), { briefe: br2, leben: lb(br2) }, "ohne C").x) f.push("A20a (2): die Mutante „ohne C“ blieb grün");
    // (3, platz7) A3 lief zweimal STUFE: sie ruht NIE — sie zählt im Deckel wie jede Zeile (A11 jenseits, die Tafel nennt 10/10) und trägt
    // ihre Läufe als Auskunft
    const P3 = ["## SCHLANGE", ...Array.from({ length: 11 }, (_, i) => `- A${i + 1} · werkbank · Zeile ${i + 1} · Ort scripts/z${i + 1}.cjs · Gerät beide`)].join("\n"); // prettier-ignore
    const k3 = [1, 2].map((i) => ({ h: `ruh${i}00000000`, ms: J - i, rumpf: `werkbank: Lauf ${i} · SCHLANGE A3 stufe\n\nURTEIL p${i}: STUFE · 1 von 2 im Soll` })); // prettier-ignore
    const S3 = (m) => schlangeLesen(P3, worte, [], "Radeon", k3, null, m);
    if (!((S3().A.find((x) => x.id === "A3") || {}).laeufe || {}).n || S3().A.map((x) => x.id).join() !== "A3,A1,A2,A4,A5,A6,A7,A8,A9,A10" || S3().jenseits.map((x) => x.id).join() !== "A11" || !/^ {2}A \(10\/10\)$/m.test(schlangeText(S3()))) f.push(`A20a (3): A3 mit zwei Läufen — A ${S3().A.map((x) => x.id)} · jenseits ${S3().jenseits.map((x) => x.id)}`); // prettier-ignore
    // (3b, platz1 A56) ERST FERTIG MACHEN: A11 landete STUFE (halb) — sie steht unter dem Deckel vor jeder freien, A10 rückt jenseits;
    // die Wahl ohne Namen zieht A11, die Mutante „halb hinten“ legt sie jenseits und zieht A1 — der Zeuge nennt A11 (halb) vor ihr
    const k3b = [{ h: "halb1100000", ms: J - 1, rumpf: "werkbank: Lauf · SCHLANGE A11 stufe\n\nURTEIL p1: STUFE · 1 von 2 im Soll" }];
    const S3b = (m) => schlangeLesen(P3, { sprossen: [] }, [], "Radeon", k3b, null, m); // ohne C: die Apparat-Zeilen stehen oben (A21)
    const z3b = zw(S3b()), z3h = zw(S3b("halb hinten"), {}, "halb hinten");
    if (S3b().A[0].id !== "A11" || S3b().jenseits.map((x) => x.id).join() !== "A10" || (z3b.x || {}).id !== "A11" || wahlNerv(z3b, "p9")) f.push(`A56: halb vor frei — A ${S3b().A.map((x) => x.id)} · jenseits ${S3b().jenseits.map((x) => x.id)} · Zug ${(z3b.x || {}).id} · Nerv ${wahlNerv(z3b, "p9") || "still"}`); // prettier-ignore
    if ((z3h.x || {}).id === "A11" || !S3b("halb hinten").jenseits.some((x) => x.id === "A11")) f.push("A56: die Mutante „halb hinten“ blieb grün"); // prettier-ignore
    // (3c, A56) A3 lief DREIMAL ohne GRÜN: sie ruht (jenseits) — die Wahl zieht A2 (tuer4 hält A1), ihr Name wird abgewiesen; ein Wort des Koordinators oder ein
    // freier Entwurf mit A3, jünger als ihr Lauf, weckt sie; ein Wort eines Machers weckt nicht; Mutante „ruht nie“
    const k3c = [1, 2, 3].map((i) => ({ h: `ruh${i}00000000`, ms: J - i, rumpf: `werkbank: Lauf ${i} · SCHLANGE A3 stufe\n\nURTEIL p${i}: STUFE · 1 von 2 im Soll` })); // prettier-ignore
    const S3c = (m, strom = [], ent = []) => schlangeLesen(P3, { sprossen: [] }, [], "Radeon", k3c, null, m, null, strom, null, ent);
    const nein3 = zw(S3c(), { zeile: "A3" }).nein || "";
    const wach = [S3c(null, [{ von: "koordinator", um: J, text: "A3 neu fassen: das Hindernis ist die Kante" }]), S3c(null, [], [{ gegenstand: "kante", zeilen: ["A3"], bild: true, ms: J }])].map((S) => (S.A.find((x) => x.id === "A3") || {}).ruht); // prettier-ignore
    const schlaf = [S3c(null, [{ von: "p7", um: J, text: "A3 lief" }]), S3c(null, [{ von: "koordinator", um: J - 5, text: "A3 alt" }]), S3c(null, [{ von: "koordinator", um: J, text: "A33 neu" }]), S3c(null, [{ von: "koordinator", um: J, text: "Tor 1: A3 steht hinter A2" }]), S3c(null, [{ von: "andon", um: J, text: "ZWISCHENPRÄSENTATION p9: A3 neu" }])].map((S) => !!S.jenseits.concat(S.A).find((x) => x.id === "A3").ruht); // prettier-ignore
    const t3c = schlangeText(S3c());
    if (!/^ {2}RUHT \(1, .*wort "<id> neu: <Hindernis>".*\): A3 \(3 Läufe, jüngster /m.test(t3c) || /JENSEITS DES DECKELS[^\n]*A3/.test(t3c)) f.push(`A56: die ruhende A3 verschwand aus der Tafel oder steht ohne Weck-Griff: ${t3c.split("\n").filter((l) => /A3\b|RUHT|JENSEITS/.test(l)).join(" | ")}`); // prettier-ignore
    if (!/^A3 ruht: 3 Läufe ohne Werk/.test(nein3) || (zw(S3c()).x || {}).id !== "A2" || S3c().vor.id !== "A1" || S3c().jenseits.map((x) => x.id).join() !== "A3" || wach.some(Boolean) || schlaf.join() !== "true,true,true,true,true") f.push(`A56: A3 ruht nach drei Läufen — Name ${nein3 || "gezogen"} · Zug ${(zw(S3c()).x || {}).id} · jenseits ${S3c().jenseits.map((x) => x.id)} · geweckt ${wach} · schläft ${schlaf}`); // prettier-ignore
    if ((zw(S3c("ruht nie"), { zeile: "A3" }, "ruht nie").x || {}).id !== "A3" || (zw(S3c(), { zeile: "A3" }, "Ruhe überhört").x || {}).id !== "A3") f.push("A56: die Mutante „ruht nie“ oder „Ruhe überhört“ blieb grün"); // prettier-ignore
    // der Nerv wahlReihe: zieht die Mutante „Ruhe überhört“ die ruhende A3 (allein in der Schlange, ohne C), feuert er; ohne Mutante zieht
    // der Platz nichts
    const S3m = (m = null) => schlangeLesen(["## SCHLANGE", "- A3 · werkbank · Zeile 3 · Ort scripts/z3.cjs · Gerät beide"].join("\n"), { sprossen: [] }, [], "Radeon", k3c, null, m); // prettier-ignore
    const S3s = S3m();
    const n3s = wahlNerv(zw(S3m("Ruhe überhört"), {}, "Ruhe überhört"), "p9") || "";
    if (S3s.A.length || !/^NERV wahlReihe: p9 zog A3 — sie ruht/.test(n3s) || zugWahl(S3s, { neu: "p9", briefe: br, leben: lb(br), hier: "radeon" }, J + 10)) f.push(`A56: der Nerv wahlReihe an der ruhenden A3 — provoziert ${n3s || "still"}`); // prettier-ignore
    // (3d, platz2 A56) DER DECKEL BEGRENZT NUR DIE FREIEN: alle elf A landeten STUFE — alle elf stehen auf der Tafel, keine halbe jenseits,
    // der Nerv Deckel still; die Mutante „halb hinten“ legt A11 jenseits, der Nerv nennt sie
    const k3d = Array.from({ length: 11 }, (_, i) => ({ h: `deck${i + 1}0000000`, ms: J - 20 + i, rumpf: `werkbank: Lauf · SCHLANGE A${i + 1} stufe\n\nURTEIL p${i + 1}: STUFE · 1 von 2 im Soll` })); // prettier-ignore
    const S3d = (m = null) => schlangeLesen(P3, { sprossen: [] }, [], "Radeon", k3d, null, m);
    const nd = (S) => S.fehlt.filter((t) => /^NERV Deckel/.test(t));
    if (S3d().A.length !== 11 || S3d().jenseits.length || stufenOhneFolge(S3d()).length || nd(S3d()).length) f.push(`A56: elf halbe — Tafel ${S3d().A.length} · jenseits ${S3d().jenseits.map((x) => x.id)} · Nerv ${nd(S3d()).length}`); // prettier-ignore
    if (stufenOhneFolge(S3d("halb hinten")).join() !== "A11" || !/A11 liegt jenseits/.test(nd(S3d("halb hinten")).join())) f.push("A56: der Nerv Deckel schwieg unter der Mutante „halb hinten“"); // prettier-ignore
    // (3e) EIN LAUF IST EIN LEBEN, KEIN KOPF: drei Köpfe desselben Lebens (Rumpf „· Leben <um>“) sind EIN Lauf — A3 ruht nicht, kein
    // vierter Lauf; drei Leben ohne GRÜN, dann ein viertes ohne Wecker: A3 ruht, der vierte steht beim Namen; Mutante „Kopf ist Lauf“
    const LB = 1797000000000;
    const rz = schlangeRumpfZeile("p4", ["A3 stufe"], LB - 9);
    const kl = (h, ms, macher, leben, urteil = "STUFE") => ({ kopf: h, ms, macher, urteil, leben: (LEBEN_RUMPF.exec(String(schlangeRumpfZeile(macher, ["A3 stufe"], leben))) || [])[1] || null }); // prettier-ignore
    const ein = [kl("e3", J - 1, "p4", LB - 9), kl("e2", J - 2, "p4", LB - 9), kl("e1", J - 3, "p4", LB - 9)];
    const vier = [kl("v4", J - 1, "p4", LB - 4), kl("v3", J - 2, "p3", LB - 5), kl("v2", J - 3, "p2", LB - 6), kl("v1", J - 4, "p1", LB - 7)];
    if (rz !== `SCHLANGE p4: A3 stufe · Leben ${LB - 9}` || laeufeAusKoepfen(ein).length !== 1 || ruhtVon(ein, [], ["A3"]) || vierteLaeufe(ein, [], ["A3"], 0).length || !ruhtVon(vier, [], ["A3"]) || vierteLaeufe(vier, [], ["A3"], 0).map((v) => v.kopf).join() !== "v4") f.push(`A56: Lauf = Leben — Rumpf ${rz} · Läufe ${laeufeAusKoepfen(ein).length} · vierte ${vierteLaeufe(vier, [], ["A3"], 0).map((v) => v.kopf)}`); // prettier-ignore
    if (!ruhtVon(ein, [], ["A3"], "Kopf ist Lauf") || vierteLaeufe(vier, [{ ms: J - 1.5, text: "A3 neu", griff: true }], ["A3"], 0).length) f.push("A56: die Mutante „Kopf ist Lauf“ blieb grün oder ein Wecker vor dem vierten Lauf zählte nicht"); // prettier-ignore
    // (3f) WELT VOR APPARAT BLEIBT: eine freie Zeile mit Sprosse zieht weiter vor einer halben ohne; Mutante „halb über Klasse“
    const Sw = { A: [{ id: "A1", sprosse: "—", halb: true }, { id: "A2", sprosse: "Licht 3" }], B: [], C: [] };
    if (wahlReihe(Sw)[0].id !== "A2" || wahlReihe(Sw, "halb über Klasse")[0].id !== "A1") f.push(`A56: Welt vor Apparat — Reihe ${wahlReihe(Sw).map((x) => x.id)}`); // prettier-ignore
    // (4) p5 hält B1, lebt nach dem Wort, aber sein Platz schloss nach dem Brief (Heim-Ende J+5): er hält nichts; ein Ende vor dem Brief zählt nicht
    const b4 = { p5: { um: J, fuenf: { gesetz: "B1 der Schlange" } } };
    const zb = (ende, m = null) => zeileBelegt({ briefe: b4, leben: lb(b4), ende }, J + 10, m).map((x) => x.id).join();
    if (zb(new Map([["p5", J + 5]])) !== "" || zb(new Map([["p5", J - 5]])) !== "B1" || plaetzeJetzt({ briefe: b4, leben: lb(b4), ende: new Map([["p5", J + 5]]) }, null, [], J + 10).length) f.push("A20a (4): ein beendeter Platz hält oder ein altes Ende löscht einen neuen Brief"); // prettier-ignore
    if (zb(new Map([["p5", J + 5]]), "Tote halten") !== "B1") f.push("A20a (4): die Mutante „Tote halten“ blieb grün");
    // (4b, platz7; Koordinator 20:40) p5 endete (J+5) und landete (J+6), dann WECKT ihn der Koordinator: sein Tausch setzt R an der Tür (J+8)
    // — er hält B1 wieder, steht unter den Plätzen; bleibt die Tür bei A (nur das Wort der Rente), hält er nichts; Mutante „Geweckte ruhen“
    const k4 = [{ h: "weck400000", ms: J + 6, rumpf: "werkbank: x · SCHLANGE B1 stufe\n\nSCHLANGE p5: S-B1-x" }];
    const tuer4 = (b) => [{ akt: { schritte: { p5: { buchstabe: b, seitSchritt: 0.002 } } } }];
    const E4 = (b, m = null) => endeGeweckt(new Map([["p5", J + 5]]), wiederVon(tuer4(b), J + 10), m);
    const zw4 = (b, m = null) => zeileBelegt({ briefe: b4, leben: lb(b4), koepfe: k4, ende: E4(b, m) }, J + 10, m).map((x) => x.id).join();
    if (zw4("R") !== "B1" || plaetzeJetzt({ briefe: b4, leben: lb(b4), koepfe: k4, ende: E4("R") }, null, [], J + 10).length !== 1) f.push(`A20a (4b): der geweckte Platz hält seine Zeile nicht (${zw4("R") || "nichts"}) oder fehlt unter den Plätzen`); // prettier-ignore
    if (zw4("A") !== "") f.push("A20a (4b): ein Platz, dessen Tür bei A blieb, hält nach Ende und Landung wieder");
    if (zw4("R", "Geweckte ruhen") !== "") f.push("A20a (4b): die Mutante „Geweckte ruhen“ blieb grün");
    // (4c, platz6 11.12.) ZWEI ZÜGE IN DERSELBEN MS, EINER AM PLATZ EINES BEENDETEN: der Vorgänger von p5 nannte B2 (J−1000), sein Platz
    // schloss (J−500); p6 und der neue p5 ziehen zur Zeit J — in beiden Reihenfolgen zwei verschiedene Zeilen; Mutante „Erbe gewinnt“
    {
        const zc = (id) => ({ id, buch: "menge", titel: `t${id}`, ort: "scripts/c.cjs", geraet: "beide", schluessel: `S-${id}-cccccc` });
        const S4c = { A: [], B: [zc("B2"), zc("B3")] };
        const alt = { p5: { um: J - 1000, fuenf: { gesetz: "B2 der Schlange (S-B2-cccccc) — gezogen" } } };
        const zug = (neu, br, m) => zugWahl(S4c, { neu, briefe: br, leben: lb(br), ende: new Map([["p5", J - 500]]), hier: "radeon" }, J, m);
        const paar = (a, b, m = null) => {
            const w1 = zug(a, alt, m);
            const w2 = w1 && w1.x ? zug(b, { ...alt, [a]: { um: J, fuenf: zugBrief(a, w1.x, J).b.fuenf } }, m) : null;
            return [w1, w2].map((w) => (w && w.x ? w.x.id : "-")).join();
        };
        if (paar("p6", "p5") !== "B2,B3" || paar("p5", "p6") !== "B2,B3") f.push(`A20a (4c): zwei Züge derselben ms ziehen ${paar("p6", "p5")} · ${paar("p5", "p6")} (Soll B2,B3 in beiden Reihenfolgen — der tote Brief des Vorgängers gewann als früherer Zug)`); // prettier-ignore
        if (paar("p6", "p5", "Erbe gewinnt") !== "B2,B2") f.push("A20a (4c): die Mutante „Erbe gewinnt“ blieb grün");
    }
    // (5) „SCHLANGE A2 zu“ im Betreff schließt A2, gleich wie ihr Titel lautet (kein Schlüssel im Rumpf); „stufe“ hält sie offen
    const k5 = (w) => [{ h: "betreff5000", ms: J, rumpf: `werkbank: neuer Titel · 3 → 0 · SCHLANGE A2 ${w}\n\nLEHRE p3: y` }];
    const S5 = (w, m = null) => schlangeLesen(P, worte, [], "Radeon", k5(w), null, m);
    if (!S5("zu").zu.some((x) => x.id === "A2") || S5("zu").A.some((x) => x.id === "A2") || !(S5("stufe").A.find((x) => x.id === "A2") || {}).halb) f.push("A20a (5): der Betreff schließt die Kennung nicht oder „stufe“ schließt");
    if (!S5("zu", "Betreff blind").A.some((x) => x.id === "A2")) f.push("A20a (5): die Mutante „Betreff blind“ blieb grün");
    // (A24a) „stufe“ im Betreff hält die Zeile halb, auch wenn URTEIL GRÜN sagt und der Schlüssel im Rumpf steht (d983c2adfa · db533eaabd · 24746460d3)
    const k5b = { h: "stufe5b", ms: J, rumpf: "﻿werkbank: x · 1 → 0 · SCHLANGE A2 stufe\n\nURTEIL p3: GRÜN · 5 von 5 im Soll\nSCHLANGE p3: S-A2-abcdef" };
    if (!schliesseZeile(k5b).every((y) => y.halb) || schliesseZeile(k5b).length !== 2) f.push(`A24a: „stufe“ im Betreff schließt neben URTEIL GRÜN: ${JSON.stringify(schliesseZeile(k5b))}`); // prettier-ignore
    if (schliesseZeile(k5b, null, "stufe überstimmt").every((y) => y.halb)) f.push("A24a: die Mutante „stufe überstimmt“ blieb grün");
    // (6) die Plätze im Brief des Koordinators sind gerechnet: tuer4 lebt mit A1 und Buchstabe R; der Hand-Block fällt
    const S6 = schlangeLesen(P, worte, [{ macher: "tuer4", geraet: "radeon", zeilen: ["A1"] }], "Radeon");
    Object.defineProperty(S6, "quellen", { value: { briefe: br, leben: lb(br), koepfe: [], lebend: [], ende: null } });
    const st = standZeilen(S6, { tuer4: { buchstabe: "R" } }, J + 10).join("\n");
    if (!/^- tuer4 · R · A1 werkbank · radeon$/m.test(st) || !/^\*\*Die Plätze\*\* \(1 lebend/m.test(st) || !/offen 4 .*die oberste freie B2/.test(st)) f.push(`A20a (6): die Plätze — ${st}`); // prettier-ignore
    if (/^- tuer4/m.test(standZeilen(S6, {}, J + 10, "Hand-STAND").join("\n"))) f.push("A20a (6): die Mutante „Hand-STAND“ blieb grün");
    // (6, Tor 1) je frei gewordenem Platz EINE Start-Zeile: p7 endete vor 10 min → NAME · BAUM ohne Zeile; tuer4 lebt (seine Marke ist alt),
    // p2 endete vor dem Fenster — beide stehen nicht da. Mutante „Absatz“ schreibt Zeile und Erbe in den Prompt
    const fr = [{ macher: "p7", baum: "C:/x/AnazhRealm-p7", um: J + 10 - 600e3, grund: "A: gelandet" }, { macher: "tuer4", baum: "C:/x/t4", um: J - 1, grund: "x" }, { macher: "p2", baum: "C:/x/p2", um: J + 10 - 3 * 3600e3, grund: "y" }]; // prettier-ignore
    const sz = standZeilen(S6, {}, J + 10, null, fr, "k.md").filter((z) => /NAME /.test(z));
    if (sz.length !== 1 || !/^- Lies zuerst DIE GOLDENE DEFINITION in CLAUDE\.md — sie ist bindend\. Dann lies k\.md GANZ und folge ihm von Schritt 1 an\. NAME p7 · BAUM C:\/x\/AnazhRealm-p7$/.test(sz[0])) f.push(`A20a (6): die Start-Zeile — ${sz.join(" | ") || "keine"}`); // prettier-ignore
    if (!/ZEILE/.test(startZeilen(fr, [], "k.md", J + 10, "Absatz").join())) f.push("A20a (6): die Mutante „Absatz“ blieb grün");
    // (platz5, A51) der freie Entwurf: Foto-Zeile ohne Entwurf → Start-Zeile mit FOTO; im INDEX → keine; ohne Foto-Soll → keine; gehalten →
    // keine; zwei Zeilen eines Gegenstands → EINE Start-Zeile; Mutante „Entwurf ohne Foto“ gäbe der Zeile ohne Foto-Soll einen Entwurf
    const SE = { A: [], B: [{ id: "B7", buch: "pflanze", titel: "Moos am Stein · Soll: Blindpaar gegen das Foto 2AFC ≤ 75 %", sprosse: "planet.moos" }, { id: "B8", buch: "pflanze", titel: "Moos im Schatten", sprosse: "planet.moos", blind: ["Blindpaar Moos (2AFC ≤ 75 %)"] }, { id: "B9", buch: "gras", titel: "Gras · Soll: Halme je m² ≥ 4000", sprosse: "planet.gras" }, { id: "B10", buch: "eis", titel: "Scholle · Soll: Blindpaar 2AFC ≤ 75 %", sprosse: "planet.eis" }, { id: "B11", buch: "werkbank", titel: "Apparat · Soll: Blindpaar 2AFC ≤ 75 %", sprosse: "—" }], C: [{ id: "C1", buch: "fels", titel: "Fels · Soll: Blindpaar gegen Foto 2AFC ≤ 75 %", sprosse: "planet.fels" }] }; // prettier-ignore
    const ankE = (x) => (/Moos/.test(x.titel) ? { foto: "referenz/anker/moos-deckung/a.webp", liegt: true } : null);
    const ixE = [{ gegenstand: "fels", zeilen: ["C1"], datum: "11.12.", bild: true }];
    const EZ = entwurfZeilen(SE, ixE, ankE, "C:\\k", null, new Set(["B10"]));
    if (EZ.ohne.join() !== "B7,B8" || EZ.start.length !== 1 || !/^\(Agent general-purpose, model opus, kein champion\) Lies C:\/k\/artifacts\/meister-0812\/freier-entwurf\.md GANZ und folge ihm\. GEGENSTAND moos · ORDNER C:\/k\/artifacts\/entwurf\/moos · FOTO C:\/k\/referenz\/anker\/moos-deckung\/a\.webp — danach die Zeile `moos · B7 B8 · <Datum>`/.test(EZ.start[0]) || /GOLDENE/.test(EZ.start[0])) f.push(`A51: der freie Entwurf — ${EZ.ohne.join()} | ${EZ.start.join(" | ")}`); // prettier-ignore
    if (!entwurfZeilen(SE, ixE, ankE, "k", "Entwurf ohne Foto").ohne.includes("B9")) f.push("A51: die Mutante „Entwurf ohne Foto“ blieb grün");
    if (entwurfZeilen(SE, [...ixE, { gegenstand: "moos", zeilen: [], datum: null, bild: true }], ankE, "k").ohne.join() !== "B10") f.push("A51: ein Ordner mit bild.jpg deckt seinen Gegenstand nicht"); // prettier-ignore
    // (platz7, A134) der Stand je Entwurf des INDEX (wach · ruht seit Kopf · zu) und der Entwurf, der die Familie weckt
    const SR = { A: [], B: [{ id: "B15a", buch: "b", titel: "t", ruht: { n: 3, kopf: "abcdef1234567", seit: 500 } }, { id: "B16", buch: "b", titel: "t", halter: "platz3" }], C: [], zu: [{ id: "A16b", kopf: "12345678x", macher: "platz1" }], fehlt: [] }; // prettier-ignore
    const ixR = [{ gegenstand: "moos", zeilen: ["B15", "B16"], datum: "14.12.", bild: true, ms: 400 }, { gegenstand: "gras", zeilen: ["A16b", "C9"], datum: null, bild: true, ms: 1 }]; // prettier-ignore
    const stR = entwurfStand(SR, ixR).join("\n");
    if (!stR.includes("- moos (14.12.): B15 (als B15a) ruht seit abcdef1234 (3 Läufe ohne Werk, der Entwurf ist älter als der jüngste Lauf) — wecken: `node scripts/werkbank.cjs wort \"B15a neu: <Hindernis>\" --an alle`") || !stR.includes("B16 wach · platz3") || !stR.includes("- gras: A16b zu 12345678 (platz1) · C9 nicht in der Schlange") || !standZeilen(SR, {}, J + 10, null, [], "k.md", { index: ixR, anker: () => null, klon: "k" }).some((z) => /^\*\*Die Entwürfe des INDEX\*\* \(2,/.test(z)) || entwurfStand(SR, ixR, "Entwurf ohne Stand").length) f.push(`A134: der Stand je Entwurf — ${stR}`); // prettier-ignore
    const erR = [300, 200, 100].map((ms) => ({ ms, kopf: `k${ms}`, macher: "p", urteil: "STUFE" }));
    if (!ruhtVon(erR, [], ["B15a"]) || ruhtVon(erR, [{ ms: 400, text: "B15" }], ["B15a"]) || !ruhtVon(erR, [{ ms: 400, text: "B15" }], ["B15a"], "Entwurf weckt nur die Kennung") || !ruhtVon(erR, [{ ms: 400, text: "B15 neu", griff: true }], ["B15a"])) f.push("A134: der Entwurf weckt die Familie nicht, oder ein Wort ohne die Kennung weckt"); // prettier-ignore
    // (platz7, A134) drei STUFEN mit Zahl vorher -> nachher ruhen nicht, drei ohne Werk (verworfen, ohne Zahl, gleiche Zahl) ruhen weiter;
    // Mutante „Stufe ohne Werk“. Der Stand je Zeile der Plätze und der Worte der letzten Stunde, die ruhende vorn; Mutante „Stand nur je Entwurf“
    const erW = erR.map((l) => ({ ...l, werk: true }));
    const erV = erR.map((l) => ({ ...l, kopf: null, urteil: "VERWORFEN", werk: true }));
    const wB = ["Moos-Triebe 0 -> 1698 · SCHLANGE B15a stufe", "Gras 5933 -> 5933", "werkbank: Lauf · SCHLANGE A3 stufe", "Halbwert 0,73 -> 0,52 J."].map(werkImBetreff).join(); // prettier-ignore
    if (ruhtVon(erW, [], ["B15a"]) || !ruhtVon(erW, [], ["B15a"], "Stufe ohne Werk") || !ruhtVon(erV, [], ["B15a"]) || wB !== "true,false,false,true") f.push(`A134: die Ruhe an Stufen mit Werk — ${wB}`); // prettier-ignore
    const zS = zeilenStand(SR, ["B16"], [{ um: J, text: "B15a neu: Moos" }, { um: J - 4e6, text: "A16b alt" }, { um: J, text: "A999 fremd" }], J + 10);
    if (zS.length !== 3 || !/^- B15a ruht seit abcdef1234 \(3 Läufe ohne Werk\) — wecken: `node scripts\/werkbank\.cjs wort "B15a neu/.test(zS[1]) || zS[2] !== "- B16 wach · platz3" || zeilenStand(SR, ["B16"], [], J, "Stand nur je Entwurf").length) f.push(`A134: der Stand der Zeilen — ${zS.join(" | ")}`); // prettier-ignore
    const stE = standZeilen(S6, {}, J + 10, null, [], "k.md", { index: [], anker: () => null, klon: "k" }).join("\n");
    const dE = deinWeg({ neu: "p", zeile: "B7", ohneStudio: true, entwurf: { gegenstand: "moos", bild: "k/b.jpg", rezept: "k/r.md" } }).join("\n");
    const stSE = standZeilen(SE, {}, J + 10, null, [], "k.md", { index: [], anker: ankE, klon: "k" });
    if (!/ZIELBILD .*`k\/b\.jpg` · Rezept `k\/r\.md`/.test(dE) || /ZIELBILD/.test(deinWeg({ neu: "p", zeile: "B9", ohneStudio: true }).join()) || /Der freie Entwurf/.test(stE) || !/^\*\*Der freie Entwurf zuerst\*\* \(4 freie Zeilen .*B7 B8 B10 C1 · 1 startbar/.test(stSE[0]) || !/^- \(Agent general-purpose/.test(stSE[1]) || stSE[2] !== "- Foto fehlt (die Bestellung, 2): B10 kein Anker · C1 kein Anker") f.push(`A51: Brief des Machers oder Stand — ${dE.split("\n")[1]} | ${stSE.slice(0, 3).join(" | ")}`); // prettier-ignore
    // (A70) startbar oder benannt: (1) B23a erbt den Entwurf der Familie B23 (Stand und Brief des Machers); (2) das Foto des Ankers liegt
    // nicht im Klon → keine Start-Zeile, die Bestellung nennt Kennung und Pfad, der Kopf verspricht keine Start-Zeile; (3) der Gegenstand
    // kommt aus der Sprosse, sonst aus dem Anker-Ordner, nie aus dem Buch; (4) der INDEX der Linie liest sich rein (Text + ls-tree)
    const SF = { A: [], B: [{ id: "B23a", buch: "fahrzeug", titel: "Motorrad · Soll: Blindpaar 2AFC ≤ 75 %", sprosse: "mensch.fahrzeug.gestalt S1" }], C: [{ id: "C755", buch: "pflanze", titel: "Erde der Urzeit · Soll: Blindpaar gegen Foto 2AFC ≤ 75 %", sprosse: "Urzeit" }] }; // prettier-ignore
    const ixF = [{ gegenstand: "motorrad", zeilen: ["B23"], datum: "11.12.", bild: true }];
    const ankF = (x) => (x.id === "C755" ? { foto: "referenz/anker/sprosse-mensch.zeit.erde.1/010.jpg", liegt: false } : { foto: "referenz/anker/m/a.jpg", liegt: true }); // prettier-ignore
    const EF = entwurfZeilen(SF, ixF, ankF, "k");
    if (EF.ohne.join() !== "C755") f.push(`A70 (1): B23a erbte den Entwurf von B23 nicht — ohne ${EF.ohne.join()}`);
    if (EF.start.length || EF.fehlt.length !== 1 || EF.fehlt[0].pfad !== "referenz/anker/sprosse-mensch.zeit.erde.1/010.jpg") f.push(`A70 (2): ein Foto, das nicht liegt, startete oder fiel still — ${EF.start.join(" | ")} | ${JSON.stringify(EF.fehlt)}`); // prettier-ignore
    const stF = standZeilen(SF, {}, J + 10, null, [], "k.md", { index: ixF, anker: ankF, klon: "k" });
    if (!/· 0 startbar — keine Start-Zeile, erst die Bestellung\):$/.test(stF[0]) || stF[1] !== "- Foto fehlt (die Bestellung, 1): C755 referenz/anker/sprosse-mensch.zeit.erde.1/010.jpg" || /Agent general-purpose/.test(stF.join())) f.push(`A70 (2): der Stand ohne startbaren Entwurf — ${stF.slice(0, 2).join(" | ")}`); // prettier-ignore
    // (werkzeug1 A75) der Anker, der kein Zielbild ist, steht mit Grund; ohne Anker steht die Bestellung — nie still „kein Anker“
    const ankG = (x) => (x.id === "C755" ? { foto: "referenz/anker/h/001_merge.png", liegt: false, grund: "kein Zielbild: Schema (Vektor-Zeichnung)" } : { foto: null, liegt: false, bestellung: "Quelle mit Zahl für: B" }); // prettier-ignore
    const stG = standZeilen(SF, {}, J + 10, null, [], "k.md", { index: [], anker: ankG, klon: "k" }).join("\n");
    if (!stG.includes("C755 referenz/anker/h/001_merge.png (kein Zielbild: Schema (Vektor-Zeichnung))") || !/kein Anker — Bestellung: „Quelle mit Zahl für: B“/.test(stG)) f.push(`A75: Grund oder Bestellung fehlt im Stand — ${stG.slice(0, 300)}`); // prettier-ignore
    if ((entwurfDerZeile("k", ["B23a"], ixF) || {}).gegenstand !== "motorrad" || entwurfDerZeile("k", ["B24a"], ixF)) f.push("A70 (1): entwurfDerZeile erbt die Familie nicht oder erbt fremd");
    if (entwurfGegenstand(SF.B[0], null) !== "gestalt" || entwurfGegenstand(SF.C[0], ankF(SF.C[0])) !== "erde" || entwurfGegenstand({ sprosse: "—", buch: "fahrzeug" }, null) !== null) f.push("A70 (3): der Gegenstand kommt nicht aus Sprosse oder Anker-Ordner"); // prettier-ignore
    const EF0 = entwurfZeilen({ A: [], B: [], C: [{ ...SF.C[0], id: "C756" }] }, [], () => null, "k");
    if (EF0.start.length || EF0.fehlt.map((q) => `${q.id} ${q.pfad}`).join() !== "C756 null") f.push(`A70 (3): eine Zeile ohne Anker und ohne Sprosse — ${JSON.stringify(EF0)}`); // prettier-ignore
    // (5) das Foto im Speicher des Geräts: der Gegenstand aus dem Anker-Ordner, FOTO der absolute Pfad, nie <klon>/<absolut>
    const EFs = entwurfZeilen({ A: [], B: [], C: [{ ...SF.C[0], id: "C757" }] }, [], () => ({ foto: "D:/lager/sprosse-mensch.zeit.erde.1/010.jpg", ordner: "sprosse-mensch.zeit.erde.1", liegt: true }), "k"); // prettier-ignore
    if (EFs.startbar !== 1 || !/GEGENSTAND erde · .* · FOTO D:\/lager\/sprosse-mensch\.zeit\.erde\.1\/010\.jpg — /.test(EFs.start[0] || "")) f.push(`A70 (5): das Foto im Speicher startet nicht — ${JSON.stringify(EFs)}`); // prettier-ignore
    // (6) ein Blindpaar gegen ein anderes Spiel ist kein Foto-Soll: kein Entwurf, keine Bestellung, im Stand beim Namen; Mutante „Spiel als Foto“
    const SP = { A: [], B: [], C: [{ id: "C508", buch: "messlatte", titel: "Messlatte · Soll: Blindpaar gegen dieselbe Kameralage im Vergleichstitel ≥ 20 %", sprosse: "mensch.stadt.messlatte S1" }, { id: "C139", buch: "archiv", titel: "Archiv · Soll: Bildvergleich gegen Fotos des Colorado-Plateaus (2AFC ≤ 80 %)", sprosse: "planet.zeit.archiv S2" }] }; // prettier-ignore
    const EP = entwurfZeilen(SP, [], () => null, "k");
    const stP = standZeilen(SP, {}, J + 10, null, [], "k.md", { index: [], anker: () => null, klon: "k" }).join("\n");
    if (EP.spiel.join() !== "C508" || EP.ohne.join() !== "C139" || EP.fehlt.map((q) => q.id).join() !== "C139" || !stP.includes("- kein Entwurf (Blindpaar gegen ein anderes Spiel, kein Foto der Welt, 1): C508") || !entwurfZeilen(SP, [], () => null, "k", "Spiel als Foto").fehlt.some((q) => q.id === "C508")) f.push(`A70 (6): das Blindpaar gegen ein Spiel — ${JSON.stringify(EP)}`); // prettier-ignore
    // (platz8, A134) der fertige Ordner im Heim, den die Linie nicht kennt: beim Namen mit `entwurf hebe`, seine Zeile startet keinen
    // zweiten Entwurf; halb (ohne rezept.md) oder schon auf der Linie → keine Zeile; Mutante „Heim gilt als Linie“
    const hH = [{ gegenstand: "archiv", zeilen: ["C139"], fertig: true, zeile: "archiv · C139 · 15.12." }, { gegenstand: "moos", zeilen: ["B15"], fertig: true }, { gegenstand: "halb", zeilen: ["C9"], fertig: false }]; // prettier-ignore
    const uH = entwurfUngehoben(hH, [{ gegenstand: "moos", zeilen: ["B15"], bild: true }]);
    const stH = standZeilen(SP, {}, J + 10, null, [], "k.md", { index: [], ungehoben: uH, anker: () => null, klon: "k" }).join("\n");
    if (uH.map((e) => e.gegenstand).join() !== "archiv" || entwurfUngehoben(hH, [], "Heim gilt als Linie").length || !stH.includes("- archiv (C139) — `node scripts/werkbank.cjs entwurf hebe archiv`") || /Der freie Entwurf zuerst/.test(stH)) f.push(`A134: der fertige Ordner im Heim — ${JSON.stringify(uH)} | ${stH.slice(0, 200)}`); // prettier-ignore
    const ixL = entwurfIndexLesen("motorrad · B23 B23a · 11.12.\nkein Eintrag\n", { motorrad: 5, moos: 7 });
    if (ixL.length !== 2 || !ixL[0].bild || ixL[0].ms !== 5 || ixL[0].zeilen.join() !== "B23,B23a" || ixL[1].gegenstand !== "moos" || ixL[1].zeilen.length || entwurfIndexLesen("eis · B18 · x", {})[0].bild) f.push(`A70 (4): der INDEX der Linie liest sich falsch — ${JSON.stringify(ixL)}`); // prettier-ignore
    // (7) EINE Zahl: offen je Familie eine (unter dem Deckel und jenseits), ohne geschlossene
    if (S3().offen !== 11 || S5("zu").offen !== 3 || !/^ {2}OFFEN 11 \(zu 0 /m.test(schlangeText(S3()))) f.push(`A20a (7): offen ${S3().offen} · nach Betreff zu ${S5("zu").offen} (Soll 11 · 3)`); // prettier-ignore
    // (8, platz7; Koordinator 21:3x: „der Läufe-Zähler informiert und sperrt nie — auch nicht am Zug“) A3 mit zwei Läufen kommt beim Namen und
    // als oberste freie (A1, A2 gehalten) — mit ihrem Soll heute; Mutante „Zähler sperrt“ fällt
    const br8 = { ...br, tuer5: { um: J, geraet: "radeon", fuenf: { gesetz: "A2 der Schlange" } } };
    const n8 = zw(S3(), { zeile: "A3" });
    const o8 = (m = null) => zw(schlangeLesen(P3, { sprossen: [] }, [], "Radeon", k3), { briefe: br8, leben: lb(br8) }, m); // ohne Welt-Zeile (A21) — nur Apparat
    if ((n8.x || {}).id !== "A3" || n8.nein || (o8().x || {}).id !== "A3" || !((o8().x || {}).laeufe || {}).n) f.push(`A20a (8): der Zähler sperrt — beim Namen ${n8.nein || (n8.x || {}).id} · oberste freie ${(o8().x || {}).id}`); // prettier-ignore
    if (!zw(S3(), { zeile: "A3" }, "Zähler sperrt").nein || (o8("Zähler sperrt").x || {}).id === "A3") f.push("A20a (8): die Mutante „Zähler sperrt“ blieb grün");
    // (9) DIE FAMILIE: A12 „zerlegt aus A3“ (Hand) und A3 sind EINE Zeile (A12 trägt das Soll, `familie` A3,A12 — offen 11, nicht 12); der
    // Zug beim Namen A3 gibt sie; A12 schließt bei J — die Familie ist zu (A3 mit A12, offen 10, beim Namen A3 nie mehr frei); eine neue
    // Zeile der Hand A13 „aus A3“ öffnet sie wieder; Mutanten „Familie zerfällt“ · „Familie bleibt offen“
    const P9 = `${P3}\n- A12 · werkbank · zerlegt aus A3: das Hindernis · Ort scripts/h.cjs · Gerät beide`;
    const zu12 = { h: "zu12000000", ms: J, rumpf: "werkbank: Hindernis fällt · SCHLANGE A12 zu\n\nLEHRE p8: x" };
    const S9 = (k, m = null) => schlangeLesen(P9, worte, [], "Radeon", k, null, m);
    const fam3 = (S, id = "A3") => [...S.A, ...S.jenseits].find((x) => (x.familie || [x.id]).includes(id)) || {};
    const v9 = S9(k3);
    if (fam3(v9).id !== "A12" || (fam3(v9).familie || []).join() !== "A3,A12" || v9.offen !== 11 || (zw(v9, { zeile: "A3" }).x || {}).id !== "A12") f.push(`A20a (9): die Familie A3/A12 — ${JSON.stringify(fam3(v9))} · offen ${v9.offen} · beim Namen A3 ${(zw(v9, { zeile: "A3" }).x || {}).id || zw(v9, { zeile: "A3" }).nein}`); // prettier-ignore
    if (S9(k3, "Familie zerfällt").offen !== 12) f.push("A20a (9): die Mutante „Familie zerfällt“ blieb grün");
    const n9 = S9([zu12, ...k3]);
    const n13 = schlangeLesen(`${P9}\n- A13 · werkbank · aus A3: der Rest · Ort scripts/h.cjs · Gerät beide`, worte, [], "Radeon", [zu12, ...k3]); // prettier-ignore
    if (fam3(n9).id || !["A12", "A3"].every((id) => n9.zu.some((x) => x.id === id)) || n9.offen !== 10 || !zw(n9, { zeile: "A3" }).nein || fam3(n13).id !== "A13" || n13.offen !== 11) f.push(`A20a (9): nach dem Schluss von A12 — ${JSON.stringify(fam3(n9))} · zu ${n9.zu.map((x) => x.id)} · offen ${n9.offen} · mit A13 ${fam3(n13).id} ${n13.offen}`); // prettier-ignore
    if (S9([zu12, ...k3], "Familie bleibt offen").offen !== 11) f.push("A20a (9): die Mutante „Familie bleibt offen“ blieb grün");
    // (10) ein Betreff mit beiden Marken schließt beide — die Familie ist zu
    const S10 = S9([{ h: "beide00000", ms: J, rumpf: "werkbank: x · SCHLANGE A12 zu · SCHLANGE A3 zu\n\nLEHRE p8: x" }, ...k3]);
    if (!["A12", "A3"].every((id) => S10.zu.some((x) => x.id === id)) || fam3(S10).id || S10.offen !== 10) f.push(`A20a (10): zwei Marken schließen die Familie nicht — zu ${S10.zu.map((x) => x.id)} · offen ${S10.offen}`); // prettier-ignore
    // (10b) ein Kopf schließt das jüngste Glied und nennt die Mutter halb (f124adc5f0: „A22a zu · A22 stufe“) — das Soll der Mutter steht
    // nicht, die Familie bleibt offen und A3 trägt sie; ein älterer halber Kopf an A3 hält sie nicht offen
    const S10b = S9([{ h: "halb000000", ms: J, rumpf: "werkbank: x · SCHLANGE A12 zu · SCHLANGE A3 stufe\n\nLEHRE p8: x" }, ...k3]);
    const S10c = S9([zu12, { h: "alt0000000", ms: J - 5, rumpf: "werkbank: x · SCHLANGE A3 stufe\n\nLEHRE p8: x" }, ...k3]);
    if (fam3(S10b).id !== "A3" || S10b.offen !== 11 || fam3(S10c).id || S10c.offen !== 10) f.push(`A20a (10b): die halbe Mutter — mit ${fam3(S10b).id} ${S10b.offen} · älter ${fam3(S10c).id} ${S10c.offen}`); // prettier-ignore
    // (11) DIE ZAHL IST EINE FUNKTION (`schlangeZahl`): je Zeile eine, jede geschlossene Kennung einmal, Plätze gesamt und am Gerät
    const Z11 = schlangeZahl({ A: [{ id: "A1" }, { id: "A2", familie: ["A2", "A2a"] }], B: [], jenseits: [{ id: "A3" }], zu: [{ id: "A5a" }, { id: "A5a" }, { id: "A9" }], quellen: { plaetze: [{ geraet: "omen" }, { geraet: "radeon" }, { geraet: "omen" }] } }, "OMEN"); // prettier-ignore
    if (JSON.stringify(Z11) !== JSON.stringify({ offen: 3, zu: 2, plaetze: 3, hier: 2 })) f.push(`A20a (11): die Zahl der Schlange ${JSON.stringify(Z11)} (Soll offen 3 · zu 2 · Plätze 3 · hier 2)`); // prettier-ignore
    return f;
}
function briefSelbsttest() {
    const f = [];
    try {
        tuerGedaechtnisSelbsttest();
    } catch (e) {
        f.push(e.message);
    }
    // DIE SCHLANGE (tuer4): A1 hält tuer4 (Buch werkbank, Radeon), A2 ist OMEN, B1 beide und frei → die Radeon zieht B1, die OMEN A2;
    // eine Zeile ohne Form steht beim Namen; C trägt die nächste ungebuchte Sprosse mit Maß-Wort zuerst, nie eine gebuchte
    const plan = ["# PLAN", "## SCHLANGE", "- A1 · werkbank · Schlange in der Werkstatt · Ort scripts/werkbank.cjs · — · Gerät radeon", "- A2 · licht · Belichtung k als f(t) · Ort welt-licht.js · Sprosse planet.kosmos.himmelsmechanik S1 · Gerät omen", "- B1 · referenz · Klassen-Statistik · Ort scripts/lib/referenz-bogen.cjs · — · Gerät beide", "- A9 kaputt", "## STAND", "- A3 · x · y · Ort z · Sprosse — · Gerät radeon"].join("\n"); // prettier-ignore
    const worte = { sprossen: [{ leiter: "a.b", n: 1, naechste: true, gebucht: true, woerter: ["w"] }, { leiter: "c.d", n: 2, naechste: true, gebucht: false, woerter: [], richter: "ohne Wort" }, { leiter: "e.f", n: 3, naechste: true, gebucht: false, woerter: ["x"], richter: "mit Wort" }] }; // prettier-ignore
    const pl = [{ macher: "tuer4", buch: "werkbank", geraet: "Radeon", zeilen: ["A1"] }];
    const sr = schlangeLesen(plan, worte, pl, "Radeon");
    const so = schlangeLesen(plan, worte, pl, "OMEN");
    // (A20a (1)) tuer4 hält an der Radeon A1, A2 ist OMEN → die Radeon zieht die Welt-Zeile C3 vor dem Apparat B1 (A21); die OMEN A2
    if (sr.A.map((x) => `${x.id}:${x.halter || "frei"}`).join() !== "A1:tuer4,A2:frei" || (sr.vor && sr.vor.id) !== "C3" || (so.vor && so.vor.id) !== "A2") f.push(`Schlange: A ${sr.A.map((x) => `${x.id}:${x.halter}`)} · Radeon zieht ${sr.vor && sr.vor.id} · OMEN zieht ${so.vor && so.vor.id} (Soll A1:tuer4,A2:frei · C3 · A2)`); // prettier-ignore
    if (sr.C.map((x) => x.sprosse).join() !== "e.f S3,c.d S2" || !sr.fehlt.some((x) => /A9 kaputt/.test(x)) || sr.A.some((x) => x.id === "A3")) f.push(`Schlange: C ${sr.C.map((x) => x.sprosse)} · fehlt ${sr.fehlt.join(" | ")}`); // prettier-ignore
    if (!/keinen Abschnitt/.test(schlangeLesen("# PLAN", worte).fehlt.join()) || !/schlägt vor: C3/.test(schlangeText(sr)) || !/OFFEN 3 /.test(schlangeText(sr))) f.push(`Schlange: ohne Abschnitt oder Text — ${schlangeText(sr).split("\n").slice(0, 2).join(" | ")}`); // prettier-ignore
    f.push(...wahlSelbsttest(worte));
    f.push(...schlangeGesetzSelbsttest(worte));
    // DEIN WEG (platz6, A21): Studio, Tür, Referenz, Zeile und Baum stehen eingesetzt, fern geht über die Hand; ohne Studio kein Werktisch
    const dw = deinWeg({ neu: "platz6", zeile: "A21", studio: "gelaende", ref: "x/y.png", baum: "C:\\b", fern: true }).join("\n");
    const dwo = deinWeg({ neu: "koordinator", zeile: "B2", ohneStudio: true }).join("\n");
    if (!/studio gelaende reihe --tuer 4476 --neben x\/y\.png/.test(dw) || !/studio gelaende hilfe/.test(dw) || !/& scripts\/hand\.ps1 tausch <dateien> --aus C:\/b/.test(dw) || !/SCHLANGE A21 zu\|stufe/.test(dw) || /studio/.test(dwo) || !/--tuer|SCHLANGE B2/.test(dwo)) f.push(`DEIN WEG: ${dw.split("\n")[2]} | ${dwo.split("\n")[2]}`); // prettier-ignore
    // die Heim-Tür (tuer1): 4 lebende Macher + Reihe an der Radeon, die OMEN leer → OMEN; Gleichstand → dieses Gerät; eine stumme Tür
    // wählt nie; ein Brief der letzten 30 min mit Heim OMEN zählt dort; ein anderer lebender Macher im selben Baum ist das Schloss
    const J = 1e12;
    const s = (b, baum, sek = 60) => ({ buchstabe: b, seitSchritt: sek, ...(baum ? { baum } : {}) });
    const radeon = { geraet: "Radeon", host: null, port: 4496, akt: { schritte: { nah1: s("R", "AnazhRealm-a"), schnee1: s("K", "AnazhRealm-b"), huelle12: s("R", "AnazhRealm-objekt"), fahrt1: s("E"), meister: s("R"), alt3: s("A") }, reihe: [{ nr: 1 }], halter: { nr: 2 } } }; // prettier-ignore
    const omen = { geraet: "OMEN", host: "LAPTOP-4BN3RL0L", port: 4851, akt: { schritte: {}, reihe: [] } };
    // (werkzeug1 11.12., A39) DAS HEIM TRÄGT ZWEI TÜREN: die Meister-Radeon wählt nach Last wie jede (leer gegen eine volle, langsame
    // OMEN → Radeon; die OMEN stumm → Radeon, der Platz arbeitet weiter); ihre Tausch-Tür ist die OMEN :4851 (wort.cjs heimTausch). Fünf
    // Plätze nacheinander an zwei leeren Türen verteilen sich (Mitzenmacher 2001: zwei Wahlen), ohne Radeon fielen alle fünf an die OMEN
    // (vorher 0 ↔ 5, 5 über Deckel 3). Die Mutante „Heim = Tausch-Tür“ lässt den Nerv feuern. Die Fälle der Last darunter rechnen ohne
    // Meister (`heimWahlB`, `meister` = null), damit ihr Gesetz für jedes Gerät der Tafel geprüft bleibt
    const heimWahlB = (k, b, n, bm, j, t = () => false, o = null) => heimWahl(k, b, n, bm, j, t, o, null);
    {
        const WT = require("./wort.cjs");
        const leerR = { ...radeon, akt: { schritte: {}, reihe: [] } };
        const omenSchwer = { ...omen, akt: { schritte: { b1: s("R"), b2: s("K"), b3: s("E"), b4: s("I") }, reihe: [{ nr: 1 }], leistung: { p95: 425 } } }; // prettier-ignore
        const m1 = heimWahl([leerR, omenSchwer], {}, "neu9", "x", J);
        const m2 = heimWahl([leerR, { ...omen, akt: undefined, fehler: "stumm" }], {}, "neu9", "x", J);
        const mo = heimWahl([leerR, omen], {}, "leistung3", "x", J, () => false, { geraet: "Radeon", grund: "Text", blob: true });
        const t1 = m1.wahl && WT.heimTausch(m1.wahl);
        if (!m1.wahl || m1.wahl.geraet !== "Radeon" || !m2.wahl || m2.wahl.geraet !== "Radeon" || !mo.wahl || mo.wahl.geraet !== "Radeon" || heimNerv(m1) || heimNerv(m2)) f.push(`Meister: Radeon leer gegen OMEN 4/Reihe/p95 425 → ${m1.wahl && m1.wahl.geraet}, OMEN stumm → ${m2.wahl && m2.wahl.geraet}, Blob an der Radeon → ${mo.wahl && mo.wahl.geraet} (Soll Radeon · Radeon · Radeon), Nerv ${heimNerv(m1)}`); // prettier-ignore
        if (!t1 || t1.geraet !== "OMEN" || t1.port !== 4851 || !/Radeon :4496 \(Meister, Tausch an OMEN :4851\)/.test(heimLastText(m1.lasten))) f.push(`Tausch-Tür: das Heim Radeon :4496 tauscht an ${t1 && `${t1.geraet} :${t1.port}`} (Soll OMEN :4851), Tafel ${heimLastText(m1.lasten)}`); // prettier-ignore
        const tO = WT.heimTausch({ geraet: "OMEN", port: 4851 });
        const tH = WT.heimTausch({ geraet: "MiguellD", port: 4496 });
        if (!tO || tO.geraet !== "OMEN" || tO.port !== 4851 || !tH || tH.geraet !== "OMEN" || WT.heimTausch(null) !== null || WT.wegTauscht("/schritt") || !WT.wegTauscht("/tausch") || WT.wegTauscht("/studio")) f.push(`Tausch-Tür: OMEN → ${tO && tO.geraet}, MiguellD → ${tH && tH.geraet}, ohne Heim → ${WT.heimTausch(null)}, /schritt tauscht ${WT.wegTauscht("/schritt")} (Soll OMEN · OMEN · null · false)`); // prettier-ignore
        // der Weg an der Radeon (welt-boot.cjs heimZiel): `tausch` reist an die OMEN :4851, `schritt` bleibt an der Stand-Tür dieses Geräts
        const WB = require("./welt-boot.cjs");
        const hz = WB.heimZiel([], {}, { geraet: "Radeon", port: 4496 }, "MiguellD");
        const zT = WB.zielDesWegs(hz, "/tausch");
        const zS = WB.zielDesWegs(hz, "/schritt");
        if (zT.host !== "LAPTOP-4BN3RL0L" || zT.port !== 4851 || zS.host !== null || zS.port !== 4496) f.push(`Weg am Meister-Heim: tausch → ${zT.host} :${zT.port}, schritt → ${zS.host} :${zS.port} (Soll LAPTOP-4BN3RL0L :4851 · null :4496)`); // prettier-ignore
        // die Mutante „Heim = Tausch-Tür“: die Tausch-Tür der Meister-Radeon ist sie selbst → der Nerv feuert beim Namen
        const echt = WT.heimTausch;
        WT.heimTausch = (h) => (h && h.geraet ? { geraet: h.geraet, port: h.port } : null);
        const mut = heimNerv(m1);
        WT.heimTausch = echt;
        if (!/^NERV heim: die Tausch-Tür der Wahl Radeon :4496 ist die Meister-Tür Radeon :4496/.test(mut || "")) f.push(`Mutante „Heim = Tausch-Tür“: der Nerv schwieg (${mut})`); // prettier-ignore
        // fünf Plätze nacheinander, Deckel Radeon 4 · OMEN 3 aus dem Haushalt der Radeon
        const haushalt = { ich: "MiguellD", geraete: { MiguellD: { deckel: 4 }, "LAPTOP-4BN3RL0L": { deckel: 3 } } };
        const fuenfPlaetze = (kand) => {
            const br = {};
            for (const p of ["p1", "p2", "p3", "p4", "p5"]) {
                const w = heimWahl(kand, br, p, "x", J).wahl;
                br[p] = { heim: { geraet: w ? w.geraet : "-" }, um: J };
            }
            const n = (g) => Object.values(br).filter((v) => v.heim.geraet === g).length;
            return { R: n("Radeon"), O: n("OMEN") };
        };
        const zwei = fuenfPlaetze([{ ...leerR, akt: { ...leerR.akt, haushalt } }, omen]);
        const ohne = fuenfPlaetze([omen, { ...leerR, akt: { ...leerR.akt, haushalt } }].slice(0, 1));
        if (Math.abs(zwei.R - zwei.O) > 1 || zwei.R < 2 || zwei.R > 4 || zwei.O > 3 || ohne.O !== 5) f.push(`fünf Plätze: Radeon ${zwei.R} ↔ OMEN ${zwei.O} (Soll Differenz ≤ 1, Radeon ≥ 2, keiner über dem Deckel), nur OMEN ${ohne.O} (Soll 5)`); // prettier-ignore
        // (platz1, A135) DIE GTX IN DER WAHL: Türen außer der Meister 1 → 2; die GTX leer gegen eine OMEN mit einem Macher → GTX, ihr Tausch
        // an ihr selbst (:4490, der Weg reist an DESKTOP-23QVBVH); ihr Wächter stumm (Gedächtnis älter als 3 Abgleiche) → die Wahl nennt OMEN
        const tueren = Object.keys(HEIM.geraete).filter((g) => g !== HEIM.meister);
        const radeonVoll = { ...radeon, akt: { ...radeon.akt, schritte: { ...radeon.akt.schritte } } };
        const omen1 = { ...omen, akt: { schritte: { o1: s("R") }, reihe: [] } };
        const gHost = Object.keys(WT.GERAETE).find((h) => WT.GERAETE[h] === "GTX");
        const gtxGed = tuerGedaechtnis({ schritte: {}, reihe: [] }, J - 20e3);
        const fremdFrisch = { [omen.host]: { akt: tuerGedaechtnis({ schritte: {} }, J - 10e3) }, [gHost]: { akt: gtxGed } };
        const fremdStumm = { ...fremdFrisch, [gHost]: { akt: { ...gtxGed, um: J - TUER_GED.altMs - 1 } } };
        const gtx = (F) => ({ geraet: "GTX", host: gHost, port: HEIM.geraete.GTX, ...tuerAusGedaechtnis(F[gHost].akt, J, "GTX") });
        const g1 = heimWahl([radeonVoll, omen1, gtx(fremdFrisch)], {}, "neu9", "x", J);
        const g2 = heimWahl([radeonVoll, omen1, gtx(fremdStumm)], {}, "neu9", "x", J);
        const tG = g1.wahl && WT.heimTausch(g1.wahl);
        const zG = WB.zielDesWegs(WB.heimZiel([], {}, { geraet: "GTX", port: 4490 }, "MiguellD"), "/tausch");
        if (tueren.length !== 2 || !g1.wahl || g1.wahl.geraet !== "GTX" || heimNerv(g1) || !tG || tG.geraet !== "GTX" || tG.port !== 4490 || zG.host !== gHost || zG.port !== 4490 || WT.platzEndeTueren(g1.wahl).length !== 1) f.push(`GTX in der Wahl: Türen ${tueren.join("/")} (Soll 2), Wahl ${g1.wahl && g1.wahl.geraet} (Soll GTX, ${heimLastText(g1.lasten)}), Tausch ${tG && `${tG.geraet} :${tG.port}`}, Weg ${zG.host} :${zG.port}, Nerv ${heimNerv(g1)}`); // prettier-ignore
        if (!g2.wahl || g2.wahl.geraet !== "OMEN" || !/GTX/.test(String((g2.lasten.find((k) => k.geraet === "GTX") || {}).fehler))) f.push(`Mutante GTX stumm: die Wahl nennt ${g2.wahl && g2.wahl.geraet} (Soll OMEN, ${heimLastText(g2.lasten)})`); // prettier-ignore
        // die Absage am stummen Heim nennt die andere Tür; beide stumm → keine, beim Grund; der Ort „GTX :4490“ wählt die GTX
        const d1 = tuerDaneben(gHost, fremdStumm, J), d2 = tuerDaneben("OMEN", fremdStumm, J), d3 = tuerDaneben("omen", fremdFrisch, J); // prettier-ignore
        const vo = tuerVomOrt({ ort: "am Turm, GTX :4490" }, [], null);
        if (d1.geraet !== "OMEN" || !/die andere Tür: OMEN :4851 .*--geraet OMEN/.test(d1.text) || d2.geraet !== null || !/keine andere Tür lebt \(Gedächtnis der Tür GTX ist \d+ s alt/.test(d2.text) || d3.geraet !== "GTX" || !vo || vo.geraet !== "GTX") f.push(`die andere Tür: GTX stumm → ${d1.text} · OMEN stumm, GTX alt → ${d2.text} · OMEN stumm, GTX frisch → ${d3.text} · Ort „GTX :4490“ → ${vo && vo.geraet}`); // prettier-ignore
    }
    const w1 = heimWahlB([radeon, omen], {}, "tuer1", "AnazhRealm-nerv", J);
    if (!w1.wahl || w1.wahl.geraet !== "OMEN" || w1.lasten[0].last !== 6 || w1.schloss.length) f.push(`Heim: 4 Macher + Reihe 2 an der Radeon, OMEN leer → ${w1.wahl && w1.wahl.geraet} (Last ${w1.lasten.map((k) => k.last).join("/")})`); // prettier-ignore
    const leer = { ...radeon, akt: { schritte: {}, reihe: [] } };
    // (platz6, A22 Lauf 3) der Gleichstand ohne Ort wählt das Gerät ohne die Agenten (`host`) — die Mutante „dieses Gerät“ fällt
    if (heimWahlB([leer, omen], {}, "tuer1", "x", J).wahl.geraet !== "OMEN") f.push("Heim: Gleichstand wählte das Gerät der Agenten statt der fernen Tür");
    if (heimWahlB([radeon, { ...omen, akt: undefined, fehler: "stumm" }], {}, "tuer1", "x", J).wahl.geraet !== "Radeon") f.push("Heim: eine stumme Tür wurde gewählt");
    const briefe = { a1: { um: J - 60e3, heim: { geraet: "OMEN", port: 4851 } }, a2: { um: J - 60e3, heim: { geraet: "OMEN", port: 4851 } }, a3: { um: J - 3600e3, heim: { geraet: "OMEN", port: 4851 } } }; // prettier-ignore
    const w2 = heimWahlB([leer, omen], briefe, "tuer1", "x", J);
    if (w2.wahl.geraet !== "Radeon" || w2.lasten[1].last !== 2) f.push(`Heim: zwei junge Briefe an die OMEN zählten dort nicht (${w2.lasten[1].last})`);
    // wer sein Heim an der OMEN hat, zählt an der Radeon nicht, auch wenn sein `schritt` dort steht
    const w3 = heimWahlB([radeon, omen], { nah1: { um: J - 3 * 3600e3, heim: { geraet: "OMEN", port: 4851 } } }, "tuer1", "x", J);
    if (w3.lasten[0].macher.includes("nah1") || w3.lasten[0].last !== 5) f.push(`Heim: ein Macher mit Heim OMEN zählte an der Radeon (${w3.lasten[0].macher.join(",")})`); // prettier-ignore
    const w4 = heimWahlB([radeon, omen], {}, "patina1", "AnazhRealm-objekt", J);
    if (!w4.schloss.length || w4.schloss[0].autor !== "huelle12") f.push("Schloss: der Baum eines lebenden Machers (huelle12) ging an patina1");
    if (heimWahlB([radeon, omen], {}, "huelle12", "AnazhRealm-objekt", J).schloss.length) f.push("Schloss: der eigene Baum desselben Machers wurde verweigert");
    if (heimWahlB([{ ...radeon, akt: { schritte: { huelle12: s("A", "AnazhRealm-objekt") } } }, omen], {}, "patina1", "AnazhRealm-objekt", J).schloss.length) f.push("Schloss: ein Macher in A hält den Baum"); // prettier-ignore
    // (tuer3) DER PLATZ LEBT NUR MIT SEINEM MACHER: drei tote Agenten (beendet, still, gelandet ohne A) zählen in keiner Last, halten kein
    // Schloss; ein Gast an der OMEN (Eintrag <baum>@<gerät>) zählt dort, solange er lebt
    const toteN = new Set(["nah1", "schnee1", "huelle12"]);
    const omenGast = { ...omen, akt: { schritte: { schnee6: s("K", "AnazhRealm-kopf@MiguellD") }, reihe: [] } };
    const w5 = heimWahlB([radeon, omenGast], {}, "tuer3", "AnazhRealm-objekt", J, (a) => toteN.has(a) || a === "schnee6");
    if (w5.lasten[0].last !== 3 || w5.lasten[1].last !== 0 || w5.schloss.length) f.push(`Platz: tote Macher zählten (Last ${w5.lasten.map((k) => k.last).join("/")}, Schloss ${w5.schloss.length})`); // prettier-ignore
    if (heimWahlB([radeon, omenGast], {}, "tuer3", "x", J).lasten[1].last !== 1) f.push("Platz: ein lebender Gast an der OMEN zählte dort nicht");
    // (brief1) DIE TÜR DES ORTS: die Fälle des 8.12. (leistung3 Markt Daetert an 4496 bekam die OMEN, baum2 Eiche am OMEN-Markt die
    // Radeon) wählen die Tür ihres Orts gegen die Last; der bloße Name eines Nachbarn wählt nie gegen eine Tür; ein Gleichstand und ein
    // Ort ohne Tür fallen zur Last; die Tür des Orts, die schweigt, wählt nie; der heiße Tausch des Baums nennt die Tür ohne Ort
    {
        const fL3 = { ort: "ERBE + RUNDE 2: zwei ungelandete Köpfe (Nerv v3; 16,8 → 11,8 ms). Beide leben heiß an 4496. Eine Tür: 4496", werktisch: "ohne Studio: das Kosten-Buch. Abnahme an EINEM Ort der Welt: Radeon :4496, der Markt von Daetert (−1168 134 −652), Uhr 12" }; // prettier-ignore
        const fB2 = { ort: "ERBE + WURZEL: baum1 maß an der OMEN-Eiche in 25,1 m Abstand", werktisch: "worlds/phyto. Abnahme an EINEM Ort der Welt: OMEN :4851, der Markt" }; // prettier-ignore
        const fNb = { ort: "schmiede-core.js; schnee7 hält an der OMEN stoff-material.js, licht1 an der OMEN", werktisch: "Bildzeit 4496 ≤ 33 ms" };
        const fGl = { ort: "K: Mappe eines OMEN-Machers mit PNG an der Radeon 0 → 1" };
        const t = (x, k = [], b = null) => (tuerVomOrt(x, k, b) || {}).geraet || null;
        if (t(fL3) !== "Radeon" || t(fB2) !== "OMEN" || t(fNb) !== "Radeon" || t(fGl) !== null || t({ ort: "scripts/lib/brief.cjs" }) !== null || t(null) !== null) f.push(`Ort: leistung3 → ${t(fL3)} · baum2 → ${t(fB2)} · Nachbar-Name gegen Tür → ${t(fNb)} · Gleichstand → ${t(fGl)} (Soll Radeon · OMEN · Radeon · null)`); // prettier-ignore
        const omenTausch = { ...omen, akt: { schritte: {}, reihe: [], fremd: [{ datei: "stamm/bild-kosten.js", autor: "leistung3", baum: "AnazhRealm-linse", blob: "005f03e7", seitS: 60 }] } }; // prettier-ignore
        if (t({ ort: "stamm/bild-kosten.js" }, [leer, omenTausch], "AnazhRealm-linse") !== "OMEN" || t({ ort: "stamm/bild-kosten.js" }, [leer, omenTausch], "AnazhRealm-b") !== null) f.push("Ort: der heiße Tausch des Baums nennt seine Tür nicht (oder ein fremder Baum nennt sie)"); // prettier-ignore
        // (platz6, A22 Lauf 3) DIE LAST VOR DEM TEXT: gegen die Last wählt der Text des Orts nie (baum2 Ort OMEN bei Last 0/3 → Radeon,
        // leistung3 Ort Radeon bei 6/0 → OMEN), im Gleichstand wählt er (gegen die ferne Tür des Gleichstands), der lebende Blob wählt immer
        const omenVoll = { ...omen, akt: { schritte: { a1: s("R"), a2: s("K"), a3: s("E") }, reihe: [] } };
        const wo = heimWahlB([leer, omenVoll], {}, "baum2", "x", J, () => false, tuerVomOrt(fB2));
        const wl = heimWahlB([radeon, omen], {}, "leistung3", "x", J, () => false, tuerVomOrt(fL3));
        if (!wo.wahl || wo.wahl.geraet !== "Radeon" || wo.amOrt || !wl.wahl || wl.wahl.geraet !== "OMEN" || !/bricht nur den Gleichstand/.test(heimGrund(wo, tuerVomOrt(fB2)))) f.push(`Ort gegen Last: baum2 (Ort OMEN, Last Radeon 0/OMEN 3) → ${wo.wahl && wo.wahl.geraet} · leistung3 (Ort Radeon, Last Radeon 6/OMEN 0) → ${wl.wahl && wl.wahl.geraet} (Soll Radeon · OMEN)`); // prettier-ignore
        const wg = heimWahlB([leer, omen], {}, "leistung3", "x", J, () => false, tuerVomOrt(fL3));
        if (!wg.wahl || wg.wahl.geraet !== "Radeon" || !wg.amOrt) f.push(`Ort im Gleichstand: leistung3 (Ort Radeon, Last 0/0) → ${wg.wahl && wg.wahl.geraet} (Soll Radeon nach dem Ort)`); // prettier-ignore
        const omenBlob = { ...omenVoll, akt: { ...omenVoll.akt, fremd: omenTausch.akt.fremd } };
        const ob = tuerVomOrt(fL3, [leer, omenBlob], "AnazhRealm-linse");
        const wb = heimWahlB([leer, omenBlob], {}, "leistung3", "AnazhRealm-linse", J, () => false, ob);
        if (!ob || !ob.blob || !wb.wahl || wb.wahl.geraet !== "OMEN" || heimNerv(wb, ob)) f.push(`Ort mit lebendem Blob: der Blob an der OMEN (Last 3) gegen den Text Radeon (Last 0) → ${wb.wahl && wb.wahl.geraet}, Nerv ${heimNerv(wb, ob)}`); // prettier-ignore
        // DER NERV DER WAHL: still bei jeder Wahl oben, laut, wenn die Wahl über der kleinsten Last liegt (die Mutante: der Ort vor der Last)
        if ([wo, wl, wg, w1].some((r) => heimNerv(r))) f.push(`Nerv heim feuerte ohne Bruch: ${[wo, wl, wg, w1].map((r) => heimNerv(r)).filter(Boolean).join(" | ")}`); // prettier-ignore
        if (!/^NERV heim: die Wahl OMEN trägt Last 3, die kleinste ist 0/.test(heimNerv({ ...wo, wahl: wo.lasten[1] }) || "")) f.push("Nerv heim schwieg, als die Wahl (OMEN, Last 3) über der kleinsten (0) lag"); // prettier-ignore
        if (heimWahlB([leer, omenVoll], {}, "baum2", "x", J).wahl.geraet === "OMEN") f.push("Ort: die Mutante (Wahl nach Last ohne Ort) wählte trotzdem den Ort — der Fall unterscheidet nicht");
        // (platz6, A22a) DER DECKEL UND DIE BILDZEIT: die OMEN mit 3 Machern bei Deckel 3 ist voll — die Radeon (3 Macher + Reihe 1, Deckel 4)
        // wählt, obwohl ihre Last größer ist; eine Welt über p95 100 ms ist voll; sind alle voll, wählt die Last; der Nerv feuert, wenn die
        // Wahl voll ist und ein anderes Gerät Platz hat (der Fall des Abends: Heim OMEN bei 5/3); Mutante „ohne Haushalt“ wählt die OMEN
        const hh = { ich: "MiguellD", geraete: { MiguellD: { deckel: 4 }, "LAPTOP-4BN3RL0L": { deckel: 3 } } };
        const rD = { ...radeon, akt: { schritte: { a1: s("R"), a2: s("K"), a3: s("E") }, reihe: [{ nr: 1 }], haushalt: hh, leistung: { p95: 76 } } }; // prettier-ignore
        const oD = { ...omen, akt: { schritte: { b1: s("R"), b2: s("K"), b3: s("E") }, reihe: [], leistung: { p95: 60 } } };
        const wd = heimWahlB([rD, oD], {}, "neu9", "x", J);
        if (!wd.wahl || wd.wahl.geraet !== "Radeon" || wd.lasten[1].deckel !== 3 || !wd.lasten[1].voll || wd.lasten[0].voll || heimNerv(wd)) f.push(`Deckel: OMEN 3 Macher bei Deckel 3 gegen Radeon 3 + Reihe 1 bei Deckel 4 → ${wd.wahl && wd.wahl.geraet} (Soll Radeon; ${heimLastText(wd.lasten)}), Nerv ${heimNerv(wd)}`); // prettier-ignore
        if (heimWahlB([{ ...rD, akt: { ...rD.akt, haushalt: undefined } }, oD], {}, "neu9", "x", J).wahl.geraet !== "OMEN") f.push("Deckel: die Mutante „ohne Haushalt“ wählte nicht die OMEN — der Fall unterscheidet nicht"); // prettier-ignore
        const oP = { ...omen, akt: { schritte: { b1: s("R") }, reihe: [], leistung: { p95: 425 } } };
        const wp = heimWahlB([rD, oP], {}, "neu9", "x", J);
        if (!wp.wahl || wp.wahl.geraet !== "Radeon" || !wp.lasten[1].voll) f.push(`Bildzeit: die OMEN mit p95 425 ms (1 Macher) gegen die Radeon (4, p95 76) → ${wp.wahl && wp.wahl.geraet} (Soll Radeon)`); // prettier-ignore
        const rV = { ...rD, akt: { ...rD.akt, schritte: { ...rD.akt.schritte, a4: s("R") } } };
        const wv = heimWahlB([rV, oD], {}, "neu9", "x", J);
        if (!wv.wahl || wv.wahl.geraet !== "OMEN" || heimNerv(wv)) f.push(`Deckel: beide voll (Radeon 4/4 + Reihe, OMEN 3/3) → ${wv.wahl && wv.wahl.geraet} (Soll OMEN nach Last), Nerv ${heimNerv(wv)}`); // prettier-ignore
        // der Fall des Abends: beide über dem Deckel (Radeon 4/4, OMEN 5/3), die OMEN zeichnet p95 425 ms — die Radeon zeichnet noch in der
        // Bildzeit und wählt, obwohl ihre Last größer ist; der Nerv feuert an der Wahl OMEN
        const oA = { ...omen, akt: { schritte: { b1: s("R"), b2: s("K"), b3: s("E"), b4: s("I"), b5: s("P") }, reihe: [], leistung: { p95: 425 } } }; // prettier-ignore
        const wa = heimWahlB([rV, oA], {}, "neu9", "x", J);
        if (!wa.wahl || wa.wahl.geraet !== "Radeon" || heimNerv(wa) || !/^NERV heim: die Wahl OMEN ist voll \(5 Macher bei Deckel 3, p95 425 ms über 100\), in der Bildzeit ist Radeon/.test(heimNerv({ ...wa, wahl: wa.lasten[1] }) || "")) f.push(`Deckel und Bildzeit: Radeon 4/4 (p95 76) gegen OMEN 5/3 (p95 425) → ${wa.wahl && wa.wahl.geraet} (Soll Radeon), Nerv still ${heimNerv(wa)}, Nerv an OMEN ${heimNerv({ ...wa, wahl: wa.lasten[1] })}`); // prettier-ignore
        if (!/^NERV heim: die Wahl OMEN ist voll \(3 Macher bei Deckel 3\), frei ist Radeon/.test(heimNerv({ ...wd, wahl: wd.lasten[1] }) || "")) f.push(`Nerv heim schwieg, als die Wahl (OMEN 3/3) voll war und die Radeon Platz hatte: ${heimNerv({ ...wd, wahl: wd.lasten[1] })}`); // prettier-ignore
        if (heimWahlB([leer, { ...omenVoll, akt: undefined, fehler: "stumm" }], {}, "baum2", "x", J, () => false, tuerVomOrt(fB2)).wahl.geraet !== "Radeon") f.push("Ort: die schweigende Tür des Orts wurde gewählt"); // prettier-ignore
        const zl = ortTuerZeile({ leistung3: { um: J - 60e3, fuenf: fL3, heim: { geraet: "OMEN", port: 4851 } }, baum2: { um: J - 60e3, fuenf: fB2, heim: { geraet: "OMEN", port: 4851 } }, alt9: { um: J - 13 * 3600e3, fuenf: fL3, heim: { geraet: "OMEN" } } }, J); // prettier-ignore
        if (!/^ORT ↔ TÜR · 2 Briefe binnen 12 h \(der jüngste leistung3 vor 1 min\), 2 mit Heim nennen eine Tür, 1 mit Heim an einer anderen: leistung3 \(Heim OMEN, der Ort \(Gerät mit Tür\) nennt Radeon/.test(zl)) f.push(`Ort: die Zeile ORT ↔ TÜR: ${zl}`); // prettier-ignore
    }
    const z = (o) => JSON.stringify(o);
    if (!transkriptEndet([z({ type: "user" }), z({ type: "assistant", message: { stop_reason: "end_turn" } }), "kaputt"])) f.push("Platz: ein Transkript mit end_turn endete nicht");
    if (transkriptEndet([z({ type: "assistant", message: { stop_reason: "tool_use" } })]) || transkriptEndet([z({ type: "assistant", message: { stop_reason: "end_turn" } }), z({ type: "user" })])) f.push("Platz: ein arbeitender Agent endete"); // prettier-ignore
    const halt = (t) => z({ type: "user", message: { role: "user", content: [{ type: "text", text: t }] } });
    if (!transkriptEndet([z({ type: "assistant", message: { stop_reason: "tool_use" } }), halt("[Request interrupted by user for tool use]")])) f.push("Platz: ein gestoppter Agent (rad1 20:22) lebte weiter"); // prettier-ignore
    if (transkriptEndet([halt("[Request interrupted by user]"), z({ type: "assistant", message: { stop_reason: "end_turn" } }), halt("weiter, bitte")])) f.push("Platz: ein geweckter Agent blieb tot"); // prettier-ignore
    // (A138) die Tür hinter der Linie wählt nie (Koordinator 14.12.: GTX :4490 46 Köpfe hinter welt, lebt false) — Mutante „tote Tür gewählt“
    {
        const ged = (welt, lebt) => tuerAusGedaechtnis(tuerGedaechtnis({ schritte: {}, reihe: [], welt, lebt }, J - 20e3), J, "GTX").akt;
        const alt = { linie: "b862efc7ab00", zeiten: Array.from({ length: 46 }, (_, i) => J - 3600e3 + i * 1000) };
        const folgt = (k) => tuerFolgtNicht(k.akt, `${k.geraet} :${k.port}`, k.akt && k.akt.welt === "f2f4af7f6d" ? alt : { linie: "b862efc7ab00", zeiten: [] }); // prettier-ignore
        const rad = { geraet: "Radeon", port: 4496, akt: { welt: "b862efc7ab00", lebt: true, schritte: { r1: { buchstabe: "R", seitSchritt: 60 }, r2: { buchstabe: "E", seitSchritt: 60 } }, reihe: [] } }; // prettier-ignore
        const gtxT = (welt, lebt) => ({ geraet: "GTX", host: "g", port: 4490, akt: ged(welt, lebt) });
        const tot = heimWahl([rad, gtxT("f2f4af7f6d", false)], {}, "neu9", "x", J, () => false, null, HEIM.meister, folgt);
        const hinter = heimWahl([rad, gtxT("f2f4af7f6d", true)], {}, "neu9", "x", J, () => false, null, HEIM.meister, folgt);
        const stumm = heimWahl([rad, gtxT(undefined, undefined)], {}, "neu9", "x", J, () => false, null, HEIM.meister, folgt);
        const folgend = heimWahl([rad, gtxT("b862efc7ab00", true)], {}, "neu9", "x", J, () => false, null, HEIM.meister, folgt);
        const mutante = heimWahl([rad, gtxT("f2f4af7f6d", false)], {}, "neu9", "x", J); // die Wahl ohne die Regel: die tote Tür
        for (const [was, r] of [["lebt false", tot], ["46 Köpfe hinter", hinter], ["ohne Weltkopf", stumm]]) if (!r.wahl || r.wahl.geraet !== "Radeon" || heimNerv(r) || !/^GTX :4490 folgt der Linie nicht.* — fällt aus der Wahl, gewählt Radeon :4496/.test(heimGrund(r))) f.push(`Linie: GTX ${was} (Last 0 gegen Radeon 2) → ${r.wahl && r.wahl.geraet} (Soll Radeon), Grund „${heimGrund(r).slice(0, 160)}“, Nerv ${heimNerv(r)}`); // prettier-ignore
        if (!folgend.wahl || folgend.wahl.geraet !== "GTX" || /folgt der Linie/.test(heimGrund(folgend))) f.push(`Linie: eine folgende GTX (Last 0) fiel aus der Wahl → ${folgend.wahl && folgend.wahl.geraet}`); // prettier-ignore
        if (!mutante.wahl || mutante.wahl.geraet !== "GTX" || !/^NERV heim: die Wahl GTX :4490 — GTX :4490 folgt der Linie nicht: ihre Welt lebt nicht/.test(heimNerv({ ...tot, wahl: tot.lasten[1] }) || "")) f.push(`Nerv heim schwieg, als die tote Tür gewählt war (Mutante: ${mutante.wahl && mutante.wahl.geraet}): ${heimNerv({ ...tot, wahl: tot.lasten[1] })}`); // prettier-ignore
        if (heimWahl([{ ...rad, akt: { ...rad.akt, lebt: false } }], {}, "neu9", "x", J, () => false, null, HEIM.meister, folgt).wahl) f.push("Linie: folgt keine Tür, wählte die Wahl doch eine");
    }
    if (heimWahl([{ geraet: "Radeon", port: 1, akt: { schritte: { buch8: { buchstabe: "K", seitSchritt: 60 } } } }], { buch8: { um: 0, heim: { geraet: require("./welt-boot.cjs").geraetKanon("radeon") } } }, "neu9", "b", 1e9).lasten[0].macher.join() !== "buch8") f.push("Last: ein Heim „radeon“ fehlte an der Radeon (buch8 20:2x)"); // prettier-ignore
    if (platzLebt({ ms: J - PLATZ.stillMs - 1, ende: false }, J).lebt || !platzLebt({ ms: J - 60e3, ende: false }, J).lebt || !platzLebt(null, J).lebt || platzLebt({ ms: J - 60e3, ende: true }, J).lebt) f.push("Platz: die Grenze des Schweigens urteilt falsch"); // prettier-ignore
    // (A18) der Fall B2 (9.12. 16:13:58 endete das Transkript, 16:14:31 der Schub): eine laufende Landung lebt; nach ihrem A oder 15 min nicht mehr
    const lb = (ms, b = "K") => platzLebt({ ms: J - 60e3, ende: true }, J, { buchstabe: b, letzt: { landet: J - ms } }).lebt;
    if (!lb(33e3) || lb(33e3, "A") || lb(16 * 60e3)) f.push(`Platz: eine laufende Landung urteilt falsch (33 s ${lb(33e3)} · nach A ${lb(33e3, "A")} · 16 min ${lb(16 * 60e3)})`);
    // (tuer3) der Platz schließt und öffnet sich für SEINEN Macher wieder (patina7 18:45: nach `schritt A` arbeitete er weiter, sein Schritt fiel an die Radeon)
    {
        const WB = require("./welt-boot.cjs");
        const b = fs.mkdtempSync(path.join(require("os").tmpdir(), "platz-"));
        try {
            fs.mkdirSync(path.join(b, ".git"));
            WB.heimSchreiben(b, { geraet: "OMEN", port: 4851, um: J, macher: "patina7" });
            WB.heimSchliessen(b, "A: x", J);
            // (19:35) das Heim bleibt nach A: der nächste Griff ohne Flag geht an die OMEN, nie an die Tür dieses Geräts; Last und Kachel zählen ihn nicht
            if ((WB.heimLesen(b) || {}).port !== 4851 || !WB.heimEndeLesen(b)) f.push("Platz: das Ende nahm dem Baum sein Heim (der nächste Griff ohne Flag fiel an dieses Gerät) oder legte kein Ende ab"); // prettier-ignore
            if (WB.plaetzeLesen(b).length) f.push("Platz: ein geschlossener Platz zählt in Last und Kachel");
            if (WB.heimSchliessen(b, "A: y", J + 1)) f.push("Platz: ein geschlossener Platz endete zweimal");
            if (WB.heimWieder(b, "koordinator", J + 60e3) || !WB.heimEndeLesen(b)) f.push("Platz: ein fremder Name öffnete den Platz wieder");
            if (WB.heimWieder(b, "patina7", J + WB.HEIM_WIEDER_MS + 1)) f.push("Platz: ein Ende älter als 3 h öffnete sich wieder");
            const w = WB.heimWieder(b, "patina7", J + 60e3);
            if (!w || (WB.heimLesen(b) || {}).port !== 4851 || WB.heimEndeLesen(b) || WB.plaetzeLesen(b).length !== 1) f.push(`Platz: sein Macher öffnete ihn nicht an derselben Tür: ${JSON.stringify(WB.heimLesen(b))}`); // prettier-ignore
        } finally {
            fs.rmSync(b, { recursive: true, force: true });
        }
    }
    // die Lehren der anderen: die jüngsten fünf mit „LEHRE “, älteste fallen, ein anderes Wort nie
    const lw = [1, 2, 3, 4, 5, 6].map((i) => ({ text: `LEHRE m${i}: Satz ${i}`, um: i * 1e6, von: `m${i}`, geraet: "G" })).concat([{ text: "STROM :4496 · Aufrufe", um: 9e6, von: "strom", geraet: "G" }]); // prettier-ignore
    const lz = lehrenZeilen(lw);
    if (lz.length !== LEHRE_N + 1 || !/^- LEHRE m6/.test(lz[1]) || lz.some((z) => /m3:|STROM/.test(z))) f.push(`lehrenZeilen: ${JSON.stringify(lz)}`);
    // (platz8, A24a) der Nerv des Briefs: still unter der Schwelle, über ihr nennt er den größten Block beim Namen
    const bu = `**A** kurz\n**Blätter** (x) ${"y".repeat(17)}\n- ${"z".repeat(10)}`;
    {
        // (platz7, A24a) die Karte des Orts: Spannen von–bis, der genannte Name trägt auch als kleiner, die Mutante bricht den Nerv
        const t = ["// kopf", "function a() {", ...Array(9).fill("  x;"), "}", "const B = 1;", "function klein() {", "  y;", "  y;", "  y;", "}"].join("\n"); // prettier-ignore
        const k = ortKarte(t, "klein"), m = ortKarte(t, "", "Spanne kippt");
        if (k.text !== "2–18: a · klein" || k.reads !== 1 || k.brach || !m.brach) f.push(`ortKarte: ${JSON.stringify(k)} · Mutante ${m.brach}`); // prettier-ignore
        // (ankunft2, A24a) die Blöcke: Nachbarn ≤ luecke sind EIN Read, ein Abstand über luecke trennt, eine Spanne über max zeigt nur ihr Fenster
        const bl = ortBloecke([{ name: "a", von: 10, bis: 50 }, { name: "b", von: 60, bis: 90, ruft: true }, { name: "c", von: 300, bis: 320, n: 2 }, { name: "riese", von: 500, bis: 3000 }], new Map([["riese@500", [1000]]])); // prettier-ignore
        if (blockText(bl) !== "10–90: a · →b | 300–320: c (2) | 980–1080: riese") f.push(`ortBloecke: ${blockText(bl)}`);
        const wt = ["function f() {", "  g();", "}", ...Array(3).fill(""), "function g() {", "  return 1;", "}"].join("\n");
        const ws = woSpannen(wt, "g(");
        if (blockText(ws.bloecke) !== "1–9: f · g" || ws.treffer !== 2 || woSpannen(wt, "fehlt").bloecke.length) f.push(`woSpannen: ${JSON.stringify(ws)}`); // prettier-ignore
        // (platz8, A24a) die Methoden einer Klasse und der Ort aus dem Erbe: die Zeile des Kopfs steht heute in _stufeOffen, die Hülle K fällt
        const tk = ["class K {", "    _stufeOffen(x) {", "        if (x) {", "            return this.zeileDesErbes;", "        }", "        return this._hilf(x);", "    }", "    _hilf(x) {", "        const a = 1;", "        const b = 2;", "        return a + b + x;", "    }", "    _fremd() {", "        return 1;", "        //", "        //", "    }", "}"].join("\n"); // prettier-ignore
        const [e] = ortAusErbe("+++ b/k.js\n@@ -0,0 +4 @@\n+            return this.zeileDesErbes;\n+++ b/notiz.md\n+ eine Zeile, die nie zählt", new Map([["k.js", tk], ["notiz.md", "x"]])); // prettier-ignore
        const ke = e && ortKarte(e.text, "", null, e.treffer);
        if (!ke || ke.text !== "2–12: _stufeOffen (1) · →_hilf" || ke.brach || !ortKarte(tk, "K", "Spanne kippt", e.treffer).brach) f.push(`ortAusErbe: ${JSON.stringify(ke)}`); // prettier-ignore
        // (platz5, A134 Kopf 6) die Konstante, die der Ort liest und vor ihm setzt, steht mit ihrer Zeile in der Karte
        const tc = ["const KRUME_DICKE = 3;", ...tk.split("\n").map((z) => z.replace("this.zeileDesErbes", "this.zeileDesErbes + KRUME_DICKE"))].join("\n"); // prettier-ignore
        const kc = (m) => ortKarte(tc, "", m, new Map([["_stufeOffen@3", 1]])).konst;
        if (kc(null) !== "KRUME_DICKE 1" || kc("ohne-konstanten")) f.push(`ortKarte Konstanten: ${kc(null)} | Mutante ${kc("ohne-konstanten")}`); // prettier-ignore
    }
    if (briefUeber("**A** kurz\nx") !== null || !/die größten Blöcke: Blätter 47 · A kurz 11/.test(briefUeber(bu, 20) || "")) f.push(`briefUeber: ${briefUeber(bu, 20)}`); // prettier-ignore
    // (platz8, A24a) eine lange Lehre steht gekürzt — jedes Zeichen zahlt jeder folgende Ruf
    if (lehrenZeilen([{ text: `LEHRE m7: ${"x".repeat(500)}`, um: 1, von: "m7", geraet: "G" }])[1].length > LEHRE_ZEICHEN + 40) f.push("lehrenZeilen: eine lange Lehre stand ungekürzt"); // prettier-ignore
    // (tuer5) die Lehre am Ort steht vor den jüngsten — auch die älteste (1e5), jeder Satz einmal (m6 am Ort und im Protokoll), zusammen höchstens fünf
    const lo = lehrenZeilen(lw, [{ text: "LEHRE m9: ein Wert ist erst Gesetz, wenn ein Leser ihn liest", um: 1e5, kopf: "abcdef1234", datei: "schmiede-core.js" }, { text: "LEHRE m6: Satz 6", um: 6e6, kopf: "1234567890", datei: "schmiede-core.js" }]); // prettier-ignore
    if (lo.length !== LEHRE_N + 1 || !/^- AM ORT LEHRE m9: .*\(Kopf abcdef12,/.test(lo[1]) || !/^- AM ORT LEHRE m6/.test(lo[2]) || lo.filter((z) => /Satz 6/.test(z)).length !== 1 || !/^- LEHRE m5/.test(lo[3])) f.push(`die Lehren am Ort zuerst: ${JSON.stringify(lo)}`); // prettier-ignore
    const o = { baum: "C:/mess/himmel7", zweig: "werk2", neu: "werk3" };
    const faelle = [["brief-takt", { wip: 2, vorn: 0, hinten: 5 }, true], ["brief-werk", { wip: 0, vorn: 1, hinten: 3, offen: 2 }, true], ["brief-fluss", { wip: 0, vorn: 0, hinten: 9, offen: 3 }, true], ["leer", { wip: 0, vorn: 0, hinten: 4 }, false], ["ohne Abstand", { wip: 0, offen: 0 }, false]]; // prettier-ignore
    const urteil = (mut) => faelle.filter(([n, x, arbeit]) => { const z = baumZeile({ ...o, ...x }, mut); const w = /git switch -c/.test(z), a = /TRÄGT DIE ARBEIT/.test(z); return arbeit ? w || !a : !w || a; }).map(([n]) => n); // prettier-ignore
    const rot = urteil(null);
    if (rot.length) f.push(`die Baum-Zeile widerspricht sich oder verliert die Arbeit: ${rot.join(", ")}`);
    // (platz6, A22b) der Weg des Landens ist eine Funktion des Heims: fern → die Hand, sonst node — nie node für einen fernen Macher
    if (!/& scripts\/hand\.ps1 lande -m/.test(baumZeile({ ...o, fern: true })) || /node scripts\/werkbank\.cjs lande/.test(baumZeile({ ...o, fern: true })) || !/node scripts\/werkbank\.cjs lande/.test(baumZeile(o))) f.push("die Baum-Zeile nennt das Landen nicht nach dem Heim (fern → & scripts/hand.ps1, hier → node)"); // prettier-ignore
    if (/bleiben `node/.test(handGriffZeile("platz6")) || !/`lande`/.test(handGriffZeile("platz6"))) f.push("die Zeile der Hand nennt Griffe des Stands noch als node");
    // (platz5, A134 Kopf 6) der Brief stellt den Zweig nur im leeren verbundenen Baum; gestellt nennt die Zeile keinen Wechsel mehr
    const bw = { zweig: "werk2", wip: 0, vorn: 0, offen: 0, neu: "werk3", zeile: "A1", verbunden: true };
    const bwRot = [["leer", {}, "werk3-A1"], ["wip", { wip: 1 }, null], ["vorn", { vorn: 2 }, null], ["Abstand unbekannt", { vorn: NaN }, null], ["offen", { offen: 1 }, null], ["Zweig der Zeile trägt Köpfe", { eigenVorn: 1 }, null], ["Haupt-Baum", { verbunden: false }, null], ["Koordinator", { neu: "koordinator" }, null], ["ohne Zeile", { zeile: null }, null]].filter(([, x, soll]) => baumWechsel({ ...bw, ...x }) !== soll).map(([n]) => n); // prettier-ignore
    if (bwRot.length) f.push(`der Brief stellt den Zweig falsch: ${bwRot.join(", ")}`);
    const gz = (m) => baumZeile({ ...o, gestellt: "werk3-A1" }, m);
    if (!/stellte den Zweig werk3-A1/.test(gz(null)) || /git switch/.test(gz(null))) f.push("die Baum-Zeile nennt den gestellten Zweig nicht oder schickt den Macher doch zum Wechsel");
    if (!/git switch -c/.test(gz("gestellt-taub"))) f.push("Mutante „gestellt-taub“ fiel nicht");
    if (urteil("wechsel-immer").length !== 3) f.push(`Mutante „wechsel-immer“ fiel nicht an genau den drei Fällen der Radeon (${urteil("wechsel-immer").join(", ")})`);
    const B = BETRIEB.join(" ");
    const regeln = [["R1 Tausch + Bild", /heiße Tausch.*Bild/], ["R2 Studio zuerst", /zuerst im Studio/], ["R3 kein schreibendes eval", /kein schreibendes eval, kein Neubau per eval/i], ["R4 Zahlen ohne Schwanken", /nicht schwanken/], ["R5 MB vor ↔ nach", /MB vor ↔ nach/], ["R6 Abnahme vor lande", /ERST dann `lande`/], ["O1 kein Reload/Linse/Node", /Linse, Reload, ein Lauf in Node/], ["O2 gleiche Pose", /GLEICHER Pose.*Referenz/], ["O3 Engine-Gesetz", /f\(saat, t\).*Blase/], ["O4 nur Werkbank-Wege", /Nur Werkbank-Wege/], ["O5 geteilte Welt", /Akte ≤ 30 s.*timeout.*Käfig ≥ 75 %/], ["O7 wer zuletzt", /wer hat zuletzt umgestellt, getauscht, geladen/]]; // prettier-ignore
    const fehlt = regeln.filter(([, re]) => !re.test(B)).map(([n]) => n);
    if (fehlt.length) f.push(`der Betrieb trägt ${regeln.length - fehlt.length} von ${regeln.length} Regeln — es fehlt ${fehlt.join(", ")}`);
    // DIE ROLLE, NIE DAS WORT (werk 11): die Fälle gelten, jede Mutante beider Wände fällt
    f.push(...rolleSelbsttest());
    for (const [mf, mu] of ROLLE_MUTANTEN) if (!rolleSelbsttest(mf, mu).length) f.push(`Mutante „${mf || mu}“ (${mf ? "fünf" : "urteil"}) blieb grün — der Selbsttest der Rolle sieht sie nicht`); // prettier-ignore
    // DIE HALTER AM ORT (schloss1, der Fall 14:08): Zeile 5 nennt stamm/stoff-material.js, schnee3 trägt dort 55213231 an der Radeon — der Brief
    // von patina2 nennt ihn; der eigene Blob, der eigene Baum und eine Datei außerhalb des Orts nie
    const ort = "`stamm/stoff-material.js` (`stoffMaterial` :120), dazu fachwerk-core.js";
    const radeonF = { geraet: "Radeon", port: 4496, akt: { fremd: [{ datei: "stamm/stoff-material.js", autor: "schnee3", baum: "AnazhRealm-diaet", blob: "55213231ab", seitS: 840 }, { datei: "stamm/x.js", autor: "fell1", blob: "1", seitS: 1 }] } }; // prettier-ignore
    const lebendT = [{ pfad: "/t/AnazhRealm-teile", name: "patina2", offen: [{ d: "fachwerk-core.js" }] }, { pfad: "/t/AnazhRealm-b", name: "huelle3", offen: [{ d: "fachwerk-core.js" }] }]; // prettier-ignore
    const oh = ortHalter({ ort, neu: "patina2", baum: "/t/AnazhRealm-teile", gefragt: [radeonF], lebend: lebendT, fremd: { OMEN: { gehoert: J - 6e4, arbeiter: [{ name: "fell4", buecher: ["fachwerk"] }] } }, kernVon: (d) => (d === "fachwerk-core.js" ? "fachwerk" : null) }, J); // prettier-ignore
    const ohText = oh.map((x) => x.zeile).join(" | ");
    if (oh.length !== 3 || !/^stamm\/stoff-material\.js — Blob 55213231 LEBT an Radeon :4496 von schnee3 \(Baum AnazhRealm-diaet\) seit 14 min/.test(oh[0].zeile) || !/offen im Baum AnazhRealm-b \(huelle3\)/.test(ohText) || !/fell4@OMEN hält das Buch/.test(ohText) || /patina2|fell1/.test(oh.map((x) => x.wer).join())) f.push(`die Halter am Ort: ${ohText}`); // prettier-ignore
    if (ortHalter({ ort, neu: "schnee3", baum: "/t/AnazhRealm-diaet", gefragt: [radeonF] }, J).length) f.push("der eigene lebende Blob steht als fremder Halter am Ort");
    // (platz1) DIE ZEILE ATOMAR am Fall 9.12. (B8): kosten1 briefte 05:26 und landete halb 06:05 (e3da1703) — kosten2 zieht B8 um 06:09 frei;
    // menge3 zieht B8 um 06:35, kosten2 schrieb 06:30 sein letztes Wort → verweigert; eine Stunde später ohne Zeichen → frei; `--auf kosten2`
    // übernimmt; ein frischer Platz ohne Wort lebt durch seinen Brief. Mutanten „ohne Leben“ und „Landung hält“ fallen
    {
        const h = (s) => Date.parse(`2026-12-09T${s}:00Z`);
        const gB8 = "GLIED: D9/Bild. B8 der Schlange: jedes Buch hält scheibe(Änderung)";
        const briefeB8 = { kosten1: { um: h("05:26"), fuenf: { gesetz: gB8 } }, kosten2: { um: h("06:09"), fuenf: { gesetz: gB8 } }, menge3: { um: h("06:35"), fuenf: { gesetz: gB8 } }, koordinator: { um: h("06:00"), fuenf: { gesetz: gB8 } } }; // prettier-ignore
        const koepfeB8 = [{ h: "e3da1703", ms: h("06:05"), rumpf: "bild-kosten: die Wahl zahlt ihr Buch\n\nHALB kosten1: 2 von 3 Zeilen im Soll\nLEHRE kosten1: …" }]; // prettier-ignore
        const FB8 = { worte: new Map([["a", { von: "kosten2", um: h("06:30") }], ["b", { von: "kosten1", um: h("06:07") }]]), gelesen: new Map([["a", new Map([["menge3@MiguellD", h("06:34")]])]]) }; // prettier-ignore
        const L = lebenszeichen({ F: FB8, briefe: briefeB8 }, h("06:35"));
        const zb = (neu, um, m, o = {}) => zeileBelegt({ ids: ["B8"], neu, briefe: briefeB8, leben: o.leben || L, koepfe: koepfeB8, auf: o.auf || [] }, h(um), m).map((x) => x.wer).join(); // prettier-ignore
        if (L.get("kosten2") !== h("06:30") || L.get("menge3") !== h("06:35") || L.has("koordinator")) f.push(`die Lebenszeichen: ${JSON.stringify([...L])}`); // prettier-ignore
        if (zb("menge3", "06:35") !== "kosten2") f.push(`Zeile atomar: menge3 zieht B8 um 06:35 neben kosten2 (lebt, Wort 06:30) — Halter „${zb("menge3", "06:35")}“, Soll kosten2`); // prettier-ignore
        if (zb("kosten2", "06:09") !== "") f.push(`Zeile atomar: kosten1 landete 06:05 nach seinem Brief, B8 ist frei für kosten2 — Halter „${zb("kosten2", "06:09")}“`); // prettier-ignore
        if (zb("vorlauf1", "07:35", null, { leben: lebenszeichen({ F: FB8, briefe: { kosten2: briefeB8.kosten2 } }, h("07:35")) }) !== "") f.push("Zeile atomar: ein Halter ohne Zeichen seit 65 min hält B8 noch"); // prettier-ignore
        if (zb("menge3", "06:35", null, { auf: ["kosten2"] }) !== "") f.push("Zeile atomar: `--auf kosten2` übernimmt B8 nicht");
        if (zeileBelegt({ ids: ["B8"], neu: "x9", briefe: { neu5: { um: h("06:33"), fuenf: { gesetz: gB8 } } }, leben: lebenszeichen({ briefe: { neu5: { um: h("06:33") } } }, h("06:35")) }, h("06:35")).length !== 1) f.push("Zeile atomar: ein frischer Platz ohne Wort lebt nicht durch seinen Brief"); // prettier-ignore
        if (zb("vorlauf1", "07:35", "ohne Leben", { leben: new Map() }) === "") f.push("Mutante „ohne Leben“ blieb grün — die Zeile atomar sieht den toten Halter nicht");
        if (zb("kosten2", "06:09", "Landung hält") === "") f.push("Mutante „Landung hält“ blieb grün — die Landung gibt die Zeile nicht frei");
        if (!/^brief verweigert — B8 hält kosten2 \(Brief 06:09, lebt\).*--auf kosten2/.test(belegtNein({ zeilen: zeileBelegt({ ids: ["B8"], neu: "menge3", briefe: briefeB8, leben: L, koepfe: koepfeB8 }, h("06:35")) }, h("06:35")).replace(/\(Brief \d\d:\d\d/, "(Brief 06:09"))) f.push("Zeile atomar: der Satz der Verweigerung nennt Zeile, Halter und `--auf` nicht"); // prettier-ignore
        // (platz1) DER ORT FREI am Fall 9.12. 09:15: stoff2 zieht A8 (Ort stamm/studio-bruecke.js), umbau3 hält die Datei im Baum AnazhRealm-teile
        // und als Blob dada924d an der 4496, sein Schritt vor 60 s → verweigert beim Namen; ohne Zeichen, im eigenen Baum, mit `--auf` → frei
        const rad = { geraet: "Radeon", port: 4496, akt: { fremd: [{ datei: "stamm/studio-bruecke.js", autor: "umbau3", baum: "AnazhRealm-teile", blob: "dada924d00", seitS: 540 }], schritte: { umbau3: { buchstabe: "R", seitSchritt: 60 }, alt7: { buchstabe: "A", seitSchritt: 5 } } } }; // prettier-ignore
        const lebT = [{ pfad: "/t/AnazhRealm-teile", name: "umbau3", offen: [{ d: "scripts/werkbank.cjs" }, { d: "stamm/studio-bruecke.js" }] }, { pfad: "/t/AnazhRealm-buendel", name: "stoff2", offen: [] }]; // prettier-ignore
        const Lo = lebenszeichen({ gefragt: [rad] }, h("09:15"));
        const ob = (neu, baum, m, o = {}) => ortBelegt({ dateien: ["stamm/studio-bruecke.js"], neu, baum, gefragt: [rad], lebend: lebT, leben: o.leben || Lo, auf: o.auf || [] }, h("09:15"), m); // prettier-ignore
        const oS = ob("stoff2", "/t/AnazhRealm-buendel");
        if (oS.map((x) => `${x.art}:${x.wer}`).join() !== "blob:umbau3,baum:umbau3" || Lo.has("alt7")) f.push(`Ort frei: stoff2 an A8 neben umbau3 — ${oS.map((x) => `${x.art}:${x.wer}`).join() || "kein Halter"} (Soll blob:umbau3,baum:umbau3)`); // prettier-ignore
        if (!/Ort stamm\/studio-bruecke\.js hält umbau3 \(Blob an einer Tür, lebt\) · Ort stamm\/studio-bruecke\.js hält umbau3 \(offen im Baum, lebt\)/.test(belegtNein({ orte: oS }, h("09:15")) || "")) f.push(`Ort frei: der Satz nennt den Halter nicht: ${belegtNein({ orte: oS }, h("09:15"))}`); // prettier-ignore
        if (ob("stoff2", "/t/AnazhRealm-buendel", null, { leben: new Map() }).length || ob("umbau3", "/t/AnazhRealm-teile").length || ob("stoff2", "/t/AnazhRealm-buendel", null, { auf: ["umbau3"] }).length) f.push("Ort frei: ein toter Halter, der eigene Baum oder `--auf` hält noch"); // prettier-ignore
        if (!ob("stoff2", "/t/AnazhRealm-buendel", "ohne Leben", { leben: new Map() }).length) f.push("Mutante „ohne Leben“ (Ort) blieb grün — der tote Halter am Ort fällt nicht auf");
        if (belegtNein({}, h("09:15")) !== null) f.push("ohne Halter verweigert der Brief");
    }
    // (platz7, A28) DIE ZWEIGE DER ZEILE: ein ungelandeter Zweig `<platz>-<zeile>` steht im Brief mit Start, ein gelandeter (cherry 0), ein
    // Zweig ohne Vorsprung, ein fremder Name und eine fremde Zeile schweigen; die Mutante „plus immer 0“ lässt das Erbe still fallen
    {
        const T = ["ankunft2-C34\t1765400000\tbrief: ...", "platz6-c34\t1765300000\tgelandet per cherry-pick", "platz5-C34\t1765200000\talt", "platz6-C34b\t1765100000\tandere Zeile", "C34\t1765000000\tkein Platz"].join("\n"); // prettier-ignore
        const plus = (z) => (z === "ankunft2-C34" ? 6 : /^platz[56]-c34$/i.test(z) ? 0 : 1);
        const J = 1765400000e3 + 3600e3;
        const Z = zweigeAus(T, "C34", plus, J, (z) => (z === "ankunft2-C34" ? "/t/AnazhRealm-mp" : null));
        if (zweigeAus(T, "C34", plus, J + 5 * 864e5).length) f.push("Zweige der Zeile: ein Zweig älter als ZWEIG_TAGE spricht");
        if (Z.map((z) => `${z.platz}:${z.vor}`).join() !== "ankunft2:6") f.push(`Zweige der Zeile: ${Z.map((z) => `${z.platz}:${z.vor}`).join() || "keiner"} (Soll ankunft2:6)`); // prettier-ignore
        const L = zweigErbeZeilen(Z, "C34", "platz9").join("\n");
        if (!/UNGELANDET · ankunft2 · Zweig ankunft2-C34 \(6 Köpfe.*Baum \/t\/AnazhRealm-mp · Start: `git switch -C platz9-C34 ankunft2-C34; git rebase origin\/welt`/.test(L)) f.push(`Zweige der Zeile: die Zeile trägt keinen Start: ${L}`); // prettier-ignore
        if (zweigeAus(T, "C34", () => 0, J).length !== 0) f.push("Zweige der Zeile: ein gelandeter Zweig (Betreff auf der Linie) spricht");
        if (zweigeAus(T, "C34", () => 0, J).length === Z.length) f.push("Mutante „plus immer 0“ (Zweige) blieb grün — das Erbe fällt nicht auf");
    }
    // (kette1) DIE KETTE UND DER KREIS-NERV (scripts/lib/kette.cjs): der Kreis der Blende feuert, eine Kern-Funktion am Glied heilt ihn, Zeile
    // 1 ohne Glied wird erkannt — und der Betrieb nennt GLIED statt UMWEG im Rumpf
    for (const x of require("./kette.cjs").ketteSelbsttest()) f.push(`die Kette: ${x}`);
    if (!/GLIED <macher>: <Domäne>\/<Glied>/.test(BETRIEB.join(" ")) || /UMWEG/.test(BETRIEB.join(" "))) f.push("der Betrieb nennt nicht GLIED statt UMWEG im Rumpf");
    return f;
}

module.exports = { ENTWURF, ENTWURF_FERTIG, entwurfUngehoben, entwurfHeimLesen, entwurfZeilen, entwurfDerZeile, entwurfIndexLesen, entwurfAmBaum, entwurfGegenstand,postenDerZeile,betreffAmUrteil, betreffHeimFremd, paketJe,schlussAmSoll, zweigeDerZeile,zweigErbeZeilen, deklSpannen, ortBloecke, woSpannen, woBefehl, BLOCK, ortKarte, ortAusErbe, ortDesZugs, ortZeilen, wahlReihe, familieWurzel, schlangeZahl, cZeile, standZeilen, startZeilen, freiePlaetzeLesen, endeVon, transkriptWach, brief, briefeJetzt, laufAuftrag, ortWissen, gitLos, ORT_DATEI, schlangeLesen, zeileOhneWelt, briefOhneWeltZeile, ohneWeltSelbsttest, schlangeHier, schlangeText, SCHLANGE, zeileVon, schliesseZeile, schlussVon, briefZeilen, schlangeSchluessel, schlangeRumpfZeile, rumpfMitSchlange, leistungsZeile, landeSchluessel, briefFuenf, werkDesLaufs, ortDesLaufs, werkDerZeile, landeSoll, lastTafel, heimWahl, HEIM, PLATZ, platzLebt, platzVon, platzTot, transkriptEndet, briefKoordinator, koordinatorPunkte, journalBlock, lehrenZeilen, baumZeile, BETRIEB, FACH_KOPF, briefSelbsttest, rolleSelbsttest, ROLLE_MUTANTEN, diffBereiche, blattOrdner, reflogTaten, BRIEF, lebenszeichen, lebtVon, BELEGT, TUER_GED, tuerGedaechtnis, tuerFolgtNicht, tuerFolgtLinie, heimFolgtHand,tuerAusGedaechtnis, tuerGedaechtnisSelbsttest, fremdGedaechtnis, tuerDaneben };
// (platz6) DIE PROBE DES SCHLOSSES (Selbsttest „Zug A13“ (4)): ein Kind wartet bis zur gemeinsamen ms, zieht aus dem Buch die erste freie
// Zeile, hält sie 150 ms zwischen Lesen und Schreiben (das Fenster des Briefs, gestaucht) und nennt sie — mit `ohne` am Schloss vorbei
if (require.main === module && process.env.ANAZH_ZUG_PROBE) {
    const o = JSON.parse(process.env.ANAZH_ZUG_PROBE);
    const schlaf = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Math.max(0, ms));
    schlaf(o.start - Date.now());
    const zieh = () => {
        let b = {};
        try {
            b = JSON.parse(fs.readFileSync(o.buch, "utf8"));
        } catch {}
        const id = o.ids.find((i) => !Object.values(b).includes(i)) || "";
        schlaf(150);
        fs.writeFileSync(o.buch, JSON.stringify({ ...b, [o.neu]: id }));
        return id;
    };
    fs.writeFileSync(o.aus, o.ohne ? zieh() : zugSchloss(zieh, o.schloss));
}
